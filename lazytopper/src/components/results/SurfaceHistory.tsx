import { useCallback, useEffect, useMemo, useState } from "react";
import { paperNameWithoutCode } from "../../lib/paperName";
import { withPaperSubjects } from "../../lib/paperSubject";
import {
  getSurfaceHistory,
  getSubjectProgress,
  type ProgressTrend,
} from "../../services/progressStore";
import {
  getSessionRecordsFromCloud,
  getSessionPerQuestion,
  type SessionRecord,
  type SessionSurface,
  type SessionSubject,
} from "../../services/sessionRecords";
import { getWorksheetSession, getWorksheetGrade } from "../../services/worksheetSessionStore";
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import { lazySheet } from "../../lib/lazySheet";
import type { SurfaceHistoryReopenProps } from "./SurfaceHistoryReopen";
import { usePdfDownload } from "../worksheet/pdfExportStatus";
import { usePdfPreload } from "../worksheet/pdfPreload";
import {
  MISTAKES_BY_KIND_HEADING,
  STORED_MISTAKE_TYPES,
  coachingLine,
  countWithUnit,
  gradeStateOf,
  pendingBreakdown,
  mistakeGroupOf,
  mistakeTypeLabel,
  paperMarksLost,
  toCounts,
} from "../../lib/mistakeDisplay";
import { coachingLineWithIncomplete } from "../../lib/notAttemptedSplit";

/**
 * SurfaceHistory — Progress-Journey ARC · PR-3 (§3a): the per-surface HISTORY section.
 * It RENDERS the durable session records the store already writes (PR-1/#338) — this
 * component CONSUMES `progressStore`, it does not compute or persist anything.
 *
 * Each row: `code` + `title` + `date` + a score chip (or an honest "awaiting your answer
 * sheet" pill when nothing is graded yet) + a compact four-type dot-strip. Tapping a row
 * re-opens that STORED record as a READ-ONLY <ResultsScorecard> (score + four-type + code,
 * all from the record — invent nothing); a "Download graded sheet" affordance appears ONLY
 * when the original worksheet + its grade response are still cached locally (else absent —
 * it never promises a sheet it can't produce). An honest "vs last time" trend chip rides
 * the newest row of each subject, from `getSubjectProgress` (honest-or-silent — nothing
 * when the data is thin).
 *
 * ONE responsive component (desktop + mobile via CSS reflow, no useIsDesktop twin).
 * Mounted for Worksheet (WorksheetHistoryPanel) and, since QP-SCORECARD-2 B, Quick Practice
 * (its history panel on the Quick Practice page, host-owned reopen via `onOpen`).
 * Every other entry below is a DEFINED-BUT-UNMOUNTED seam: SURFACE_COPY is an
 * exhaustive Record<SessionSurface, …>, so each new surface is FORCED to declare its
 * copy here even when its live history lives elsewhere.
 */

const SURFACE_COPY: Record<SessionSurface, { heading: string; empty: string }> = {
  worksheet: { heading: "Your worksheets", empty: "Your graded worksheets will appear here." },
  // Defined-but-unmounted: Chapter Test (#374/#380) and Full Mock (#387) SHIPPED, but
  // each hosts its own bespoke history on its own page (ChapterTestHistoryRail /
  // FullMockHistoryPanel) rather than adopting this container. Kept for parity.
  "chapter-test": { heading: "Your chapter tests", empty: "Your graded chapter tests will appear here." },
  "full-mock": { heading: "Your mock tests", empty: "Your graded mock tests will appear here." },
  // Defined-but-unmounted (C&I PR-1): C&I's live history is its own overlay panel
  // (CheckImproveHistoryPanel) — this component is never mounted with "check-improve".
  "check-improve": { heading: "Your checked papers", empty: "Your checked papers will appear here." },
  // QP-SCORECARD-2 B — MOUNTED (the Practice hub + the Quick Practice page). The old design
  // question ([FU-QP-HISTORY-RAIL]: "X of N attempted, never marks/total") is gone: since
  // PRACTICE-HONESTY-1 a graded QP scorecard shows MARKS, so the marks chip fits. The host
  // owns the reopen (`onOpen`): a QP reopen needs the bank rows, tutor buttons and the menu.
  "quick-practice": { heading: "Your past sessions", empty: "Your finished practice sessions will appear here." },
};

const SUBJECTS: Array<"maths" | "science"> = ["maths", "science"]; // Class 10 only (CHEM-PRODUCT-1: Chemistry records never list here)

interface SurfaceHistoryProps {
  surface: SessionSurface;
  uid: string | null | undefined;
  /** Rendered inside the worksheet history OVERLAY panel (FIX B): the panel supplies
   *  the heading + padding, so drop this component's own header and top margin. The
   *  rows, dot-strip, pill, trend chip and read-only scorecard re-open are unchanged. */
  embedded?: boolean;
  /** Show only ungraded rows (status ≠ graded) — the pending banner's "See all N →". */
  pendingOnly?: boolean;
  /** PENDING-UPLOAD-1: when given, tapping an ungraded row opens its upload step instead of
   *  the read-only card. Absent -> every surface using this component is unchanged. */
  onUpload?: (record: SessionRecord) => boolean | Promise<boolean>;
  /** QP-SCORECARD-2 B: when given, tapping a GRADED row hands the record to the host, which
   *  owns the reopen (Quick Practice rebuilds its rows from the bank). Absent -> the built-in
   *  read-only worksheet card, so every existing mount is unchanged. */
  onOpen?: (record: SessionRecord) => void;
  /** QP-SCORECARD-2 B: also read the durable cross-device records once on mount (local-first,
   *  then the cloud merged in — `getSessionRecordsFromCloud`), so a session saved on another
   *  device is listed. Absent -> the local mirror only, exactly as before. */
  cloud?: boolean;
  /** QP-HISTORY-1: host-owned "Download graded sheet" on each GRADED row (Quick Practice builds its
   *  sheet from the stored payload + the bank). Absent -> no per-row action, every other mount unchanged.
   *  `busy` / `progress` / `error` are the host's usePdfDownload lines. */
  download?: {
    onDownload: (record: SessionRecord) => void;
    busy: boolean;
    progress: string | null;
    error: string | null;
  };
  /** ME-RESULTS-1: host-supplied rows - every surface's graded results in ONE list (Me / Progress "My results").
   *  When given: the per-surface read (and `cloud`) is skipped and these records are listed as they are; every
   *  row's tap goes to `onOpen` whatever its status (the host sends it to that surface's own saved-result entry);
   *  `codeLine` is the small line above the title (the surface name, then the code); `label` names the list.
   *  The host owns the loading / failed / empty states. Absent -> every existing mount is unchanged. */
  rows?: {
    records: SessionRecord[];
    codeLine: (record: SessionRecord) => string;
    label: string;
  };
}

function formatDate(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

function scoreTone(awarded: number, total: number): "good" | "mid" | "low" {
  if (total <= 0) return "mid";
  const pct = (awarded / total) * 100;
  return pct >= 75 ? "good" : pct >= 45 ? "mid" : "low";
}

/** A minimal honest coaching footer for a re-downloaded graded sheet, from the stored
 *  record only (never fabricated) — SCORECARD-MI-1: the ONE coaching function, so it never
 *  says "Clean" while the record shows marks lost (GA-24).
 *
 *  PR-2 (B7): when the locally cached grade response for this sheet carries GRADER-CORE-1 v2
 *  `marksLostByType` (`paperMarksLost` non-null), the line speaks in MARKS — the same numbers
 *  the graded sheet prints — with its pending / not-matched questions named. Without it (an
 *  old cached grade, or none) the line is exactly today's: the record's COUNTS, never
 *  converted. The record's DotStrip stays counts (the SessionRecord shape is gate-frozen). */
export function storedCoaching(record: SessionRecord, grade?: WorksheetGradeResponse | null): string {
  const pm = grade && grade.ok ? paperMarksLost(grade.results) : null;
  if (grade && pm) {
    return coachingLineWithIncomplete({
      marksAwarded: record.marksAwarded,
      marksTotal: record.marksTotal,
      counts: record.fourType,
      marks: pm.byType,
      pendingCount: Number(grade.pendingCount) || 0,
      mismatchCount: grade.results.filter((r) => gradeStateOf(r) === "answer-mismatch").length,
      notGradedCount: pendingBreakdown(grade.results, Number(grade.pendingCount) || 0).notGraded,
    }, pm);
  }
  return coachingLine({
    marksAwarded: record.marksAwarded,
    marksTotal: record.marksTotal,
    counts: record.fourType,
  });
}

/** The compact four-type dot-strip for a row. Names and grouping from lib/mistakeDisplay;
 *  every number is a COUNT of mistakes. "Full marks" only when the record lost nothing. */
function DotStrip({ record }: { record: SessionRecord }) {
  const ft = toCounts(record.fourType);
  const dots = STORED_MISTAKE_TYPES.map((t) => ({
    cls: t,
    n: ft[t],
    label: `${mistakeGroupOf(t)?.label ?? ""} · ${mistakeTypeLabel(t) ?? t}`,
  })).filter((d) => d.n > 0);
  if (dots.length === 0) {
    // SCORECARD-HONEST-1 R1 - "full marks" is a claim about the WHOLE set. A Quick Practice record written before the set was
    // finalised totals only the marks attempted (1 / 1 of an 8-question set), so it says it only when its total is the whole set's.
    const wholeTotal = record.surface !== "quick-practice" || record.wholeSet === true;
    const lostNothing = wholeTotal && (Number(record.marksTotal) || 0) > 0 && (Number(record.marksAwarded) || 0) >= (Number(record.marksTotal) || 0);
    return lostNothing ? (
      <span className="lt-sh__d lt-sh__d--clean" title="Full marks on the graded questions">✓ full marks</span>
    ) : null;
  }
  return (
    <span className="lt-sh__dots" title={MISTAKES_BY_KIND_HEADING}>
      {dots.map((d) => (
        <span key={d.cls} className={`lt-sh__d lt-sh__d--${d.cls}`} title={`${d.label}: ${countWithUnit(d.n)}`}>
          {d.n}
        </span>
      ))}
    </span>
  );
}

/** The honest "vs last time" chip — subject marks trend over the last month, silent when
 *  the trend reader has too little data (honest-or-silent). */
function TrendChip({ subject, trend }: { subject: SessionSubject; trend: ProgressTrend }) {
  const dir = trend.delta > 0 ? "up" : trend.delta < 0 ? "down" : "flat";
  const arrow = dir === "up" ? "↑" : dir === "down" ? "↓" : "→";
  const mag = Math.abs(trend.delta);
  const subjectLabel = subject === "science" ? "Science" : "Maths";
  const text = dir === "flat" ? "steady this month" : `${arrow} ${mag}% this month`;
  return (
    <span
      className={`lt-sh__trend lt-sh__trend--${dir}`}
      title={`${subjectLabel} marks ${dir === "up" ? "up" : dir === "down" ? "down" : "steady"} ${dir === "flat" ? "" : mag + "% "}vs earlier this month (${trend.before}% → ${trend.now}%)`}
    >
      {text}
    </span>
  );
}

/** Tab-session memory for the `cloud` refresh (module-level, shared by every mount):
 *  uids whose one cloud read has completed, and the read in flight per uid. */
const cloudRefreshedUids = new Set<string>();
const cloudRefreshInFlight = new Map<string, Promise<void>>();

export default function SurfaceHistory({ surface, uid, embedded, pendingOnly, onUpload, onOpen, cloud, download, rows }: SurfaceHistoryProps) {
  // ME-RESULTS-1: the host's list, when it supplies one (it has already read, filtered and ordered it).
  const hostRecords = rows?.records;
  const [reopen, setReopen] = useState<SessionRecord | null>(null);
  // QP-HISTORY-1: which row's download the host's progress / failure line belongs to.
  const [dlRowId, setDlRowId] = useState<string | null>(null);
  // PDF-FEEDBACK-1: busy + "page X of N" + the honest failure line (was a silent catch).
  const pdf = usePdfDownload();
  // PDF-LIGHT-1: a re-opened result on screen -> fetch the PDF engine when idle on a fast connection.
  usePdfPreload(reopen !== null);
  const downloading = pdf.busy;
  const pdfRun = pdf.run;
  const pdfClearError = pdf.clearError;
  // PDF-FEEDBACK-2: a failure line belongs to the card it happened on - closing (or opening another) clears it.
  const closeReopen = useCallback(() => {
    pdfClearError();
    setReopen(null);
  }, [pdfClearError]);
  const openReopen = useCallback((r: SessionRecord) => {
    pdfClearError();
    setReopen(r);
  }, [pdfClearError]);
  // SCORECARD-SECTION-TYPE-1 - the re-opened record's stored per-question grade, so the restored card
  // shows the SAME section / type lenses the live card showed. The device's cached grade answers at once;
  // the durable payload (cross-device) fills in after. Absent -> no lens, as before.
  const [reopenGrade, setReopenGrade] = useState<{ id: string; response: WorksheetGradeResponse } | null>(null);
  useEffect(() => {
    if (!reopen || reopen.status === "pending-upload") return;
    let live = true;
    const cached = getWorksheetGrade<WorksheetGradeResponse>(reopen.worksheetId);
    // The device cache is keyed by worksheet id, so it can hold a DIFFERENT (older / re-graded) grade than this
    // record: use it only when its totals match the record's.
    if (cached && cached.ok && cached.gradedMarksAwarded === reopen.marksAwarded && cached.gradedMarksTotal === reopen.marksTotal) {
      setReopenGrade({ id: reopen.id, response: cached });
    }
    void getSessionPerQuestion(uid, reopen.perQuestionRef)
      .then((p) => {
        if (live && p?.response?.ok) setReopenGrade({ id: reopen.id, response: p.response });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [reopen, uid]);
  // Bumped once the cloud read has refreshed the local mirror (`cloud` only).
  const [cloudNonce, setCloudNonce] = useState(0);
  useEffect(() => {
    if (!cloud || !uid || hostRecords) return;
    // At most ONE cloud refresh per uid per tab session, across every SurfaceHistory mount:
    // later mounts skip the read and list from the local mirror that read already refreshed;
    // a mount that lands while the read is in flight waits on it instead of starting another.
    if (cloudRefreshedUids.has(uid)) return;
    let refresh = cloudRefreshInFlight.get(uid);
    if (!refresh) {
      refresh = getSessionRecordsFromCloud(uid)
        .catch(() => [])
        .then(() => {
          cloudRefreshedUids.add(uid);
          cloudRefreshInFlight.delete(uid);
        });
      cloudRefreshInFlight.set(uid, refresh);
    }
    let live = true;
    void refresh.then(() => {
      if (live) setCloudNonce((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, [cloud, uid, hostRecords]);

  const records = useMemo(() => {
    if (hostRecords) return hostRecords;
    // uid-scoped: no uid (or the cloud mode's signed-in-only contract) lists nothing.
    if (cloud && !uid) return [];
    // REVEAL-SUBJECT-1: listed / grouped by the subject each paper's own code encodes (display only).
    const all = withPaperSubjects(getSurfaceHistory(surface, uid));
    return pendingOnly ? all.filter((r) => r.status !== "graded") : all;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surface, uid, pendingOnly, cloud, cloudNonce, hostRecords]);

  // C2 — honest "vs last time": one subject-level trend, attached to the newest row of
  // each subject (the freshest, peak-motivation moment). Honest-or-silent.
  const trendBySubject = useMemo(() => {
    const map: Partial<Record<SessionSubject, ProgressTrend | null>> = {};
    for (const subj of SUBJECTS) {
      if (records.some((r) => r.subject === subj)) map[subj] = getSubjectProgress(subj, "month", uid);
    }
    return map;
  }, [records, uid]);

  // records are newest-first → the first record seen per subject is that subject's newest.
  const newestIdBySubject = useMemo(() => {
    const m: Partial<Record<SessionSubject, string>> = {};
    for (const r of records) if (!m[r.subject]) m[r.subject] = r.id;
    return m;
  }, [records]);



  // C3 — a "Download graded sheet" closure ONLY when the local caches resolve (honest).
  const gradedSheetHandler = useCallback(
    (record: SessionRecord): (() => void) | undefined => {
      // A pending-upload record graded zero questions → there is no graded sheet to
      // produce (the cached grade response is `ok` but all-unreadable). Never offer it.
      if (record.status === "pending-upload") return undefined;
      const ws = getWorksheetSession(record.worksheetId);
      const grade = getWorksheetGrade<WorksheetGradeResponse>(record.worksheetId);
      if (!ws || !grade || !grade.ok) return undefined;
      return () => {
        // SPEED-PH-1 - the PDF engine loads on the tap (the scorecard shows the progress while
        // `downloading`), not with the page. PDF-FEEDBACK-1: a failed chunk or export shows the honest line.
        void pdfRun(async (onProgress) => {
          const [mod, doc] = await Promise.all([import("../worksheet/worksheetPdfExport"), import("../worksheet/WorksheetGradedPrintDoc")]);
          await mod.exportGradedWorksheetPdf({
            ws,
            response: grade,
            // Owner ruling (9 Dec 2026): the paper code is the sheet's Ref line only, never in its title or running header.
            name: paperNameWithoutCode(record.title, record.id),
            code: record.id,
            coaching: storedCoaching(record, grade),
            kindLabel: doc.gradedSheetKindFor(record.surface),
            gradedAt: record.gradedAt,
            onProgress,
          });
        });
      };
    },
    [pdfRun],
  );

  const copy = SURFACE_COPY[surface];
  const emptyText = pendingOnly ? "No worksheets are awaiting your answer sheet." : copy.empty;

  return (
    <section className={`lt-sh${embedded ? " lt-sh--embedded" : ""}`} aria-label={rows ? rows.label : copy.heading}>
      <style>{SH_CSS}</style>
      {!embedded && (
        <div className="lt-sh__head">
          <h2 className="lt-sh__h">{copy.heading}</h2>
          {records.length > 0 && <span className="lt-sh__count">{records.length}</span>}
        </div>
      )}

      {records.length === 0 ? (
        <div className="lt-sh__empty">{emptyText}</div>
      ) : (
        <ul className="lt-sh__list">
          {records.map((r) => {
            const pending = r.status === "pending-upload";
            const partial = r.status === "partial";
            const tone = scoreTone(r.marksAwarded, r.marksTotal);
            const trend = newestIdBySubject[r.subject] === r.id ? trendBySubject[r.subject] : null;
            return (
              <li key={r.id}>
                <button
                  type="button"
                  className="lt-sh__row"
                  onClick={() => {
                    if (rows && onOpen) return onOpen(r);
                    if (r.status === "graded" && onOpen) return onOpen(r);
                    if (r.status === "graded" || !onUpload) return openReopen(r);
                    // The host returns false when it has no paper to upload against: the row then
                    // keeps its read-only stored scorecard (a partial grade's marks stay reachable).
                    void Promise.resolve(onUpload(r)).then((handled) => {
                      if (!handled) openReopen(r);
                    });
                  }}
                  aria-label={`Re-open the ${r.title} scorecard`}
                >
                  <span className="lt-sh__rmain">
                    <span className="lt-sh__rcode">{rows ? rows.codeLine(r) : r.id}</span>
                    <span className="lt-sh__rtitle">{r.title}</span>
                    <span className="lt-sh__rdate">{formatDate(r.gradedAt)}</span>
                  </span>
                  <span className="lt-sh__rmeta">
                    {trend && <TrendChip subject={r.subject} trend={trend} />}
                    {pending ? (
                      <span className="lt-sh__pill">Awaiting your answer sheet</span>
                    ) : (
                      <span className={`lt-sh__chip lt-sh__chip--${tone}`}>
                        {r.marksAwarded}/{r.marksTotal}
                        {partial && <em className="lt-sh__partial"> partial</em>}
                      </span>
                    )}
                    {!pending && <DotStrip record={r} />}
                  </span>
                </button>
                {download && r.status === "graded" && (
                  <div className="lt-sh__ract">
                    <button
                      type="button"
                      className="lt-sh__dl"
                      data-testid="sh-row-download"
                      disabled={download.busy}
                      onClick={() => {
                        setDlRowId(r.id);
                        download.onDownload(r);
                      }}
                    >
                      {download.busy && dlRowId === r.id ? download.progress || "Making your PDF…" : "Download graded sheet"}
                    </button>
                    {!download.busy && download.error && dlRowId === r.id && (
                      <span className="lt-sh__dlerr" role="alert">{download.error}</span>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {reopen && (
        <ReopenedScorecard
          record={reopen}
          gradedDateLabel={formatDate(reopen.gradedAt)}
          onClose={closeReopen}
          onDownload={gradedSheetHandler(reopen)}
          downloading={downloading}
          pdfProgress={pdf.progress}
          pdfError={pdf.error}
          response={reopenGrade && reopenGrade.id === reopen.id ? reopenGrade.response : null}
          questions={getWorksheetSession(reopen.worksheetId)?.questions}
          onUploadSheet={
            onUpload && reopen.status !== "graded"
              ? () => {
                  closeReopen();
                  void onUpload(reopen);
                }
              : undefined
          }
          onFailed={closeReopen}
        />
      )}
    </section>
  );
}

const ReopenedScorecard = lazySheet<SurfaceHistoryReopenProps>(() => import("./SurfaceHistoryReopen"));

const SH_CSS = `
.lt-sh {
  --sh-navy: #15233a;
  --sh-green: hsl(152, 55%, 45%);
  --sh-fg: hsl(220, 25%, 12%);
  --sh-muted: hsl(220, 15%, 42%);
  --sh-hint: hsl(220, 12%, 58%);
  --sh-line: hsl(220, 18%, 90%);
  --sh-surface: #ffffff;
  --sh-surface-2: hsl(210, 33%, 97%);
  --sh-fd: "Fraunces", Georgia, serif;
  --sh-fb: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-family: var(--sh-fb);
  color: var(--sh-fg);
  margin-top: 28px;
}
/* FIX B — inside the overlay panel the container supplies the header + padding. */
.lt-sh--embedded { margin-top: 0; }
.lt-sh__head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 14px; }
.lt-sh__h { font-family: var(--sh-fd); font-weight: 700; font-size: 19px; margin: 0; color: var(--sh-navy); }
.lt-sh__count {
  font-size: 12px; font-weight: 700; color: var(--sh-muted);
  background: var(--sh-surface-2); border: 1px solid var(--sh-line);
  border-radius: 99px; padding: 1px 9px;
}
.lt-sh__empty {
  border: 1px dashed var(--sh-line); border-radius: 14px; padding: 22px 18px;
  color: var(--sh-muted); font-size: 14px; text-align: center; background: var(--sh-surface-2);
}

.lt-sh__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
.lt-sh__row {
  display: flex; align-items: center; justify-content: space-between; gap: 14px; width: 100%;
  background: var(--sh-surface); border: 1px solid var(--sh-line); border-radius: 13px;
  padding: 13px 16px; cursor: pointer; text-align: left;
  font-family: var(--sh-fb); color: var(--sh-fg);
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.lt-sh__row:hover { border-color: var(--sh-green); box-shadow: 0 2px 10px rgba(20, 35, 58, 0.07); }
.lt-sh__rmain { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lt-sh__rcode { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; color: var(--sh-hint); text-transform: uppercase; }
.lt-sh__rtitle { font-size: 14.5px; font-weight: 600; color: var(--sh-fg); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lt-sh__rdate { font-size: 12px; color: var(--sh-muted); }
.lt-sh__rmeta { display: flex; align-items: center; gap: 10px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end; }

.lt-sh__chip {
  font-size: 14px; font-weight: 700; border-radius: 9px; padding: 5px 11px; white-space: nowrap;
}
.lt-sh__chip--good { background: hsl(152, 55%, 95%); color: hsl(152, 55%, 26%); }
.lt-sh__chip--mid { background: hsl(38, 92%, 94%); color: hsl(33, 70%, 32%); }
.lt-sh__chip--low { background: hsl(0, 80%, 96%); color: hsl(0, 65%, 42%); }
.lt-sh__partial { font-style: normal; font-weight: 600; font-size: 11px; opacity: 0.75; }
.lt-sh__pill {
  font-size: 12px; font-weight: 600; border-radius: 99px; padding: 5px 12px; white-space: nowrap;
  background: hsl(38, 92%, 94%); color: hsl(33, 70%, 32%); border: 1px solid hsl(38, 60%, 82%);
}

.lt-sh__ract { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 6px 4px 0; }
.lt-sh__dl {
  font-family: var(--sh-fb); font-size: 12.5px; font-weight: 700; cursor: pointer;
  color: hsl(152, 55%, 26%); background: var(--sh-surface); border: 1px solid hsl(152, 40%, 78%);
  border-radius: 9px; padding: 7px 12px; min-height: 36px;
}
.lt-sh__dl:hover:not(:disabled) { border-color: var(--sh-green); }
.lt-sh__dl:disabled { opacity: 0.7; cursor: progress; }
.lt-sh__dlerr { font-size: 12px; color: hsl(0, 65%, 42%); }

.lt-sh__dots { display: inline-flex; align-items: center; gap: 5px; }
.lt-sh__d {
  font-size: 11px; font-weight: 700; min-width: 20px; text-align: center;
  border-radius: 6px; padding: 2px 5px; color: #fff;
}
.lt-sh__d--conceptual { background: #ef4444; }
.lt-sh__d--calculation { background: #e8930c; }
.lt-sh__d--silly { background: #f97316; }
.lt-sh__d--presentation { background: #3b82f6; }
.lt-sh__d--clean { background: transparent; color: hsl(152, 55%, 32%); font-weight: 600; padding: 2px 4px; }

.lt-sh__trend {
  font-size: 11.5px; font-weight: 700; border-radius: 99px; padding: 3px 9px; white-space: nowrap;
}
.lt-sh__trend--up { background: hsl(152, 55%, 95%); color: hsl(152, 55%, 26%); }
.lt-sh__trend--down { background: hsl(210, 30%, 95%); color: hsl(220, 15%, 40%); }
.lt-sh__trend--flat { background: var(--sh-surface-2); color: var(--sh-muted); }

@media (max-width: 640px) {
  .lt-sh__row { flex-direction: column; align-items: stretch; gap: 10px; }
  .lt-sh__rmeta { justify-content: flex-start; }
  .lt-sh__rtitle { white-space: normal; }
}
`;
