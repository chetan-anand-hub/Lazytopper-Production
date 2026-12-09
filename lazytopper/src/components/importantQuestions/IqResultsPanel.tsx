// IQ-RESULTS-1 - the Important Questions "My results" panel (a lazy chunk; the page only holds the
// button). Portalled to <body> like every other "My results" panel (SESSIONS-PICKER-2: a fixed box
// inside the app's transformed <main> would open below the fold on a phone); focus moves to the
// heading on open; Escape / dim / ✕ close.
//
// IQ-RESULTS-2 (owner ruling 9 Dec 2026: open the full scorecard and its graded sheet, under the
// UNCHANGED PERF-3 budget - "free up space first", done by ENTRY-SLIM-1; then "yes but make it good
// UI": a per-chapter summary on top).
//
// TOP: one card per chapter checked (newest-active first) - questions checked, marks scored/available
// with a bar, and the mistake type that cost the most marks when the saved grades carry the per-type
// split (omitted otherwise). Tapping a card filters the list to that chapter ("All chapters" resets).
// Built ONLY from the saved checks and this device's older attempts (iqResultsModel.ts).
//
// ROWS, honest by construction:
//   - a SAVED check (importantQuestionsResults): question, date, marks. Tapping it opens the Answer
//     Checker's STORED scorecard (SurfaceHistoryReopen, its existing lazy chunk, in its Important
//     Questions mode: `storedCheckImproveScorecardVariant`, no detail lock) from the stored grade, and
//     "Download graded sheet" prints the Answer Checker's stored graded sheet
//     (`storedCheckImprovePrintProps` + `exportGradedCheckImprovePdf`, worksheetPdfExport, loaded on the
//     tap). No new renderer: both are the ones the Answer Checker's re-opened card uses;
//   - an OLDER check (made before results were kept): its attempt on this device only - question,
//     date, marks, labelled "marks only"; it opens nothing;
//   - nothing at all -> an honest empty line.
// Quick Practice sets started here ("practise more like this") are tagged on their own record; when
// this device has any, one line links to Quick Practice's "My results" (where each opens in full).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getAttempts } from "../../services/practiceInsights";
import { loadLocalSessionRecords } from "../../services/sessionRecords";
import {
  iqDateLabel,
  iqRowTitle,
  loadIqChecks,
  loadLocalIqChecks,
  olderIqAttemptRows,
  type IqCheckRecord,
} from "../../services/importantQuestionsResults";
import { isGradedQuestion } from "../../lib/mistakeDisplay";
import { lazySheet } from "../../lib/lazySheet";
import { PDF_EXPORT_FAILED_LINE, PDF_EXPORT_FAILED_LINE_DESKTOP, usePdfDownload } from "../worksheet/pdfExportStatus";
import { usePdfPreload } from "../worksheet/pdfPreload";
import type { SurfaceHistoryReopenProps } from "../results/SurfaceHistoryReopen";
import {
  IQ_NO_CHAPTER,
  IQ_PRODUCT_LABEL,
  checkedLine,
  iqCardSubtitle,
  iqScorecardRecord,
  iqSheetName,
  marksPair,
  summariseIqChapters,
  topLossLine,
} from "./iqResultsModel";

// PERF-3 - this chunk statically imports React, modules that live in the app's entry chunk
// (practiceInsights, sessionRecords, the IQ store, mistakeDisplay, lazySheet) and two tiny shared
// modules (pdfExportStatus, iqResultsModel). The scorecard is the EXISTING SurfaceHistoryReopen lazy
// entry and the PDF engine the EXISTING worksheetPdfExport one, both loaded on a tap - no new chunk
// statically pulls the scorecard or the print doc, so the shared chunks are not regrouped.

const ReopenedScorecard = lazySheet<SurfaceHistoryReopenProps>(() => import("../results/SurfaceHistoryReopen"));

export interface IqResultsPanelProps {
  uid: string;
  /** The page's subject ("Maths" | "Science"): the list shows this subject's checks. */
  subjectLabel: string;
  /** This page's questions (id -> text, and the chapter the page lists it under): names an older
   *  check's question and places it in the chapter summary. */
  questions: ReadonlyArray<{ id: string; text: string; topic?: string }>;
  /** Quick Practice's "My results" for this subject. */
  practiceHistoryHref: string;
  onNavigate: (href: string) => void;
  onClose: () => void;
}

function chapterKey(label: string | null | undefined): string {
  const t = String(label ?? "").replace(/\s+/g, " ").trim();
  return t || IQ_NO_CHAPTER;
}

/** A coarse pointer (phone / tablet) keeps the "or use a laptop" failure line; a desktop does not. */
function failedLineForDevice(): string {
  try {
    return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches ? PDF_EXPORT_FAILED_LINE : PDF_EXPORT_FAILED_LINE_DESKTOP;
  } catch {
    return PDF_EXPORT_FAILED_LINE;
  }
}

/** Something on the stored grade was graded: there is a graded sheet to print. */
function hasGradedSheet(r: IqCheckRecord): boolean {
  return Array.isArray(r.response?.results) && r.response.results.some(isGradedQuestion);
}

export default function IqResultsPanel({ uid, subjectLabel, questions, practiceHistoryHref, onNavigate, onClose }: IqResultsPanelProps) {
  const subject = /sci/i.test(subjectLabel) ? "science" : "maths";
  const [records, setRecords] = useState<IqCheckRecord[]>(() => loadLocalIqChecks(uid));
  const [loading, setLoading] = useState(true);
  const [chapter, setChapter] = useState<string | null>(null);
  const [reopen, setReopen] = useState<IqCheckRecord | null>(null);
  const [dlRowId, setDlRowId] = useState<string | null>(null);
  const [failedLine] = useState(failedLineForDevice);
  const pdf = usePdfDownload(failedLine);
  // PDF-LIGHT-1: an opened saved check on screen -> fetch the PDF engine when idle on a fast connection.
  usePdfPreload(reopen !== null);
  const pdfRun = pdf.run;
  const pdfClearError = pdf.clearError;
  const reopenRef = useRef<IqCheckRecord | null>(null);
  reopenRef.current = reopen;

  useEffect(() => {
    let cancelled = false;
    void loadIqChecks(uid)
      .then((rows) => {
        if (!cancelled) setRecords(rows);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // An open scorecard closes itself on Escape; the panel stays under it. CAPTURE phase, so this
      // reads `reopen` BEFORE the card's own (bubble) listener closes it: in a real browser React
      // re-renders between the two listeners, so a bubble listener here would see the card already
      // gone and close the panel too (caught by signed-in.iq-results.spec.ts, not by jsdom).
      if (e.key === "Escape" && !reopenRef.current) onCloseRef.current();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  const headingRef = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const textById = useMemo(() => new Map(questions.map((q) => [q.id, q.text])), [questions]);
  const topicById = useMemo(() => new Map(questions.map((q) => [q.id, q.topic ?? ""])), [questions]);
  const mine = useMemo(() => records.filter((r) => r.subject === subject), [records, subject]);
  const older = useMemo(() => {
    try {
      return olderIqAttemptRows(getAttempts(), new Set(textById.keys()), records);
    } catch {
      return [];
    }
  }, [textById, records]);
  const practiceSets = useMemo(() => {
    try {
      return loadLocalSessionRecords(uid).filter(
        (r) => r.surface === "quick-practice" && r.practiceSource === "important-questions" && r.subject === subject,
      ).length;
    } catch {
      return 0;
    }
  }, [uid, subject]);

  const chapters = useMemo(
    () => summariseIqChapters(mine, older, (id) => topicById.get(id) || null),
    [mine, older, topicById],
  );
  // A filter whose chapter has gone (another subject's data, a refresh) falls back to all.
  const activeChapter = chapter && chapters.some((c) => c.chapter === chapter) ? chapter : null;
  const shownMine = activeChapter ? mine.filter((r) => chapterKey(r.topic) === activeChapter) : mine;
  const shownOlder = activeChapter ? older.filter((o) => chapterKey(topicById.get(o.questionId)) === activeChapter) : older;

  const openCheck = useCallback(
    (r: IqCheckRecord) => {
      pdfClearError();
      setDlRowId(r.id);
      setReopen(r);
    },
    [pdfClearError],
  );
  const closeCheck = useCallback(() => {
    pdfClearError();
    setReopen(null);
  }, [pdfClearError]);

  /** The Answer Checker's stored graded sheet for a saved check (the PDF engine loads on the tap). */
  const downloadSheet = useCallback(
    (r: IqCheckRecord) => {
      setDlRowId(r.id);
      void pdfRun(async (onProgress) => {
        const mod = await import("../worksheet/worksheetPdfExport");
        const props = mod.storedCheckImprovePrintProps({
          code: r.id,
          name: iqSheetName(r),
          response: r.response,
          questionTexts: [r.questionText],
          // IQ-RESULTS-3 - an Important Questions sheet: its own product name, no internal id.
          productLabel: IQ_PRODUCT_LABEL,
          showCode: false,
        });
        if (!props) throw new Error("nothing graded on this check");
        await mod.exportGradedCheckImprovePdf(props, { onProgress });
      });
    },
    [pdfRun],
  );

  const empty = !loading && mine.length === 0 && older.length === 0;
  const scorecardRecord = useMemo(() => (reopen ? iqScorecardRecord(reopen) : null), [reopen]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="lt-iqr__dim" role="dialog" aria-modal="true" aria-label="My results · Important Questions" data-testid="iq-history-panel" onClick={onClose}>
      <style>{IQR_CSS}</style>
      <div className="lt-iqr__panel" onClick={(e) => e.stopPropagation()}>
        <div className="lt-iqr__head">
          <div className="lt-iqr__ht">
            <span className="lt-iqr__title" ref={headingRef} tabIndex={-1}>
              My results
            </span>
            <span className="lt-iqr__sub">Important Questions · {subjectLabel} · newest first</span>
          </div>
          <button type="button" className="lt-iqr__x" onClick={onClose} aria-label="Close" data-testid="iq-history-close">
            ✕
          </button>
        </div>
        <div className="lt-iqr__body">
          {chapters.length > 0 ? (
            <section className="lt-iqr__sum" aria-label="Your chapters" data-testid="iq-chapter-summary">
              <div className="lt-iqr__sumhead">
                <span className="lt-iqr__sect lt-iqr__sect--flat">By chapter</span>
                {chapters.length > 1 || activeChapter ? (
                  <button
                    type="button"
                    className="lt-iqr__all"
                    aria-pressed={activeChapter === null}
                    data-testid="iq-chapter-all"
                    onClick={() => setChapter(null)}
                  >
                    All chapters
                  </button>
                ) : null}
              </div>
              <div className="lt-iqr__chs">
                {chapters.map((c) => {
                  const on = activeChapter === c.chapter;
                  return (
                    <button
                      key={c.chapter}
                      type="button"
                      className={`lt-iqr__ch${on ? " lt-iqr__ch--on" : ""}`}
                      aria-pressed={on}
                      data-testid="iq-chapter-card"
                      onClick={() => setChapter(on ? null : c.chapter)}
                    >
                      <span className="lt-iqr__chtop">
                        <span className="lt-iqr__chname">{c.chapter}</span>
                        <span className="lt-iqr__chmarks" data-testid="iq-chapter-marks">
                          {marksPair(c.marksAwarded, c.marksTotal)}
                        </span>
                      </span>
                      <progress
                        className="lt-iqr__bar"
                        value={c.marksAwarded}
                        max={c.marksTotal > 0 ? c.marksTotal : 1}
                        aria-label={`${c.chapter}: ${marksPair(c.marksAwarded, c.marksTotal)} marks`}
                      />
                      <span className="lt-iqr__chmeta">
                        {checkedLine(c.checkedCount)}
                        {c.olderCount > 0 ? ` · ${c.olderCount} earlier, marks only` : ""}
                      </span>
                      {c.topLoss ? (
                        <span className="lt-iqr__chloss" data-testid="iq-chapter-loss">
                          {topLossLine(c.topLoss)}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              {activeChapter ? (
                <p className="lt-iqr__note lt-iqr__note--filter" role="status" data-testid="iq-chapter-filter-note">
                  Showing {activeChapter} only.
                </p>
              ) : null}
            </section>
          ) : null}
          {shownMine.map((r) => {
            const sheet = hasGradedSheet(r);
            const busyHere = pdf.busy && dlRowId === r.id && !reopen;
            return (
              <div key={r.id} className="lt-iqr__row lt-iqr__row--saved" data-testid="iq-result-row">
                <button
                  type="button"
                  className="lt-iqr__open"
                  data-testid="iq-result-open"
                  onClick={() => openCheck(r)}
                  aria-label={`Open the scorecard: ${iqRowTitle(r.questionText)}`}
                >
                  <span className="lt-iqr__q">{iqRowTitle(r.questionText)}</span>
                  <span className="lt-iqr__meta">
                    {iqDateLabel(r.gradedAt)}
                    {r.topic ? ` · ${r.topic}` : ""}
                  </span>
                  <span className="lt-iqr__marks">{marksLabel(r.marksAwarded, r.marksTotal)}</span>
                </button>
                <div className="lt-iqr__acts">
                  <button type="button" className="lt-iqr__act lt-iqr__act--open" data-testid="iq-result-open-btn" onClick={() => openCheck(r)}>
                    Open scorecard
                  </button>
                  {sheet ? (
                    <button
                      type="button"
                      className="lt-iqr__act"
                      data-testid="iq-result-download"
                      disabled={pdf.busy}
                      onClick={() => downloadSheet(r)}
                    >
                      {busyHere ? pdf.progress || "Making your PDF…" : "Download graded sheet"}
                    </button>
                  ) : null}
                </div>
                {!pdf.busy && pdf.error && dlRowId === r.id && !reopen ? (
                  <span className="lt-iqr__err" role="alert">
                    {pdf.error}
                  </span>
                ) : null}
              </div>
            );
          })}
          {loading && mine.length === 0 ? <p className="lt-iqr__note">Loading your checks…</p> : null}
          {shownOlder.length > 0 ? (
            <>
              <div className="lt-iqr__sect" data-testid="iq-older-head">
                Earlier checks on this device · marks only
              </div>
              {shownOlder.map((o) => (
                <div key={o.attemptId} className="lt-iqr__row lt-iqr__row--old" data-testid="iq-older-row">
                  <span className="lt-iqr__q">{iqRowTitle(textById.get(o.questionId) ?? "")}</span>
                  <span className="lt-iqr__meta">{iqDateLabel(o.at)} · checked before results were saved</span>
                  <span className="lt-iqr__marks">{marksLabel(o.marksAwarded, o.marksTotal)}</span>
                </div>
              ))}
            </>
          ) : null}
          {empty ? (
            <p className="lt-iqr__empty" data-testid="iq-history-empty">
              No checked answers yet. Check an answer to any important question and it will show here with its marks.
            </p>
          ) : null}
          {practiceSets > 0 ? (
            <button type="button" className="lt-iqr__link" data-testid="iq-practice-sets-link" onClick={() => onNavigate(practiceHistoryHref)}>
              {practiceSets} practice set{practiceSets === 1 ? "" : "s"} started here {practiceSets === 1 ? "is" : "are"} in Quick Practice → My results
            </button>
          ) : null}
        </div>
        {reopen && scorecardRecord ? (
          <ReopenedScorecard
            importantQuestion
            record={scorecardRecord}
            gradedDateLabel={iqDateLabel(reopen.gradedAt)}
            subtitle={iqCardSubtitle(reopen, iqDateLabel(reopen.gradedAt))}
            onClose={closeCheck}
            onDownload={hasGradedSheet(reopen) ? () => downloadSheet(reopen) : undefined}
            downloading={pdf.busy}
            pdfProgress={pdf.progress}
            pdfError={pdf.error}
            response={reopen.response}
            questions={undefined}
            onUploadSheet={undefined}
            onFailed={closeCheck}
          />
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

function marksLabel(a: number, t: number): string {
  return `${Math.round(a * 2) / 2}/${Math.round(t * 2) / 2}`;
}

const IQR_CSS = `
.lt-iqr__dim {
  position: fixed; inset: 0; z-index: 900;
  background: rgba(20, 35, 58, 0.42);
  -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
  font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.lt-iqr__panel {
  background: #fff; border-radius: 20px; width: 100%; max-width: 560px;
  max-height: 82vh; display: flex; flex-direction: column; overflow: hidden;
  box-shadow: 0 30px 80px rgba(20, 35, 58, 0.42);
}
.lt-iqr__head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 18px 22px 14px; border-bottom: 1px solid hsl(220, 18%, 92%);
}
.lt-iqr__ht { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lt-iqr__title { font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 19px; color: #15233a; }
.lt-iqr__title:focus { outline: none; }
.lt-iqr__sub { font-size: 12px; color: hsl(220, 15%, 42%); }
.lt-iqr__x {
  flex-shrink: 0; background: none; border: none; color: hsl(220, 12%, 45%);
  font-size: 17px; cursor: pointer; padding: 8px 10px; line-height: 1; min-width: 44px; min-height: 44px; border-radius: 10px;
}
.lt-iqr__x:hover { color: #15233a; background: hsl(220, 20%, 96%); }
.lt-iqr__body { overflow-y: auto; padding: 14px 18px 22px; display: flex; flex-direction: column; gap: 10px; }
.lt-iqr__row {
  display: grid; grid-template-columns: 1fr auto; grid-template-areas: "q marks" "meta marks";
  gap: 4px 12px; align-items: center; width: 100%; text-align: left; font: inherit; color: #15233a;
  background: #fff; border: 1px solid hsl(220, 18%, 88%); border-radius: 13px; padding: 12px 14px;
}
.lt-iqr__row--old { background: hsl(210, 33%, 98%); }
.lt-iqr__row, .lt-iqr__sum { flex-shrink: 0; }
.lt-iqr__row--saved { display: flex; flex-direction: column; align-items: stretch; gap: 0; padding: 0; }
.lt-iqr__open {
  display: grid; grid-template-columns: 1fr auto; grid-template-areas: "q marks" "meta marks";
  gap: 4px 12px; align-items: center; width: 100%; min-height: 44px; text-align: left; font: inherit; color: #15233a;
  background: none; border: none; padding: 12px 14px 8px; cursor: pointer; border-radius: 13px 13px 0 0;
}
.lt-iqr__open:hover { background: hsl(210, 40%, 98%); }
.lt-iqr__open:focus-visible, .lt-iqr__act:focus-visible, .lt-iqr__ch:focus-visible, .lt-iqr__all:focus-visible {
  outline: 3px solid hsl(222, 52%, 20%); outline-offset: 2px;
}
.lt-iqr__acts { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px 14px 12px; }
.lt-iqr__acts > .lt-iqr__act { flex: 1 1 150px; }
.lt-iqr__act {
  min-height: 44px; padding: 8px 14px; border-radius: 11px; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
  color: hsl(156, 64%, 24%); background: hsl(152, 55%, 96%); border: 1px solid hsl(152, 40%, 80%);
}
.lt-iqr__act:hover:not(:disabled) { background: hsl(152, 55%, 92%); }
.lt-iqr__act:disabled { cursor: progress; opacity: 0.75; }
.lt-iqr__act--open { color: #fff; background: hsl(222, 52%, 20%); border-color: hsl(222, 52%, 20%); }
.lt-iqr__act--open:hover:not(:disabled) { background: hsl(222, 52%, 26%); }
.lt-iqr__err { padding: 0 14px 12px; font-size: 12.5px; color: hsl(0, 62%, 38%); }
.lt-iqr__sum { display: flex; flex-direction: column; gap: 8px; margin-bottom: 4px; }
.lt-iqr__sumhead { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.lt-iqr__sect--flat { margin: 0 2px; }
.lt-iqr__all {
  min-height: 44px; padding: 6px 12px; border-radius: 999px; font: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer;
  color: hsl(222, 52%, 20%); background: #fff; border: 1px solid hsl(220, 18%, 84%);
}
.lt-iqr__all[aria-pressed="true"] { color: #fff; background: hsl(222, 52%, 20%); border-color: hsl(222, 52%, 20%); }
.lt-iqr__chs { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
.lt-iqr__ch {
  display: flex; flex-direction: column; gap: 7px; min-height: 44px; width: 100%; text-align: left; font: inherit;
  color: #15233a; background: linear-gradient(180deg, #fff 0%, hsl(210, 33%, 98%) 100%);
  border: 1px solid hsl(220, 18%, 86%); border-radius: 14px; padding: 12px 14px; cursor: pointer;
  box-shadow: 0 1px 2px rgba(20, 35, 58, 0.06);
  transition: border-color 0.12s ease, box-shadow 0.12s ease;
}
.lt-iqr__ch:hover { border-color: hsl(152, 40%, 70%); box-shadow: 0 4px 12px rgba(20, 35, 58, 0.08); }
.lt-iqr__ch--on { border-color: hsl(156, 64%, 30%); box-shadow: 0 0 0 2px hsl(152, 55%, 85%); background: hsl(152, 55%, 97%); }
.lt-iqr__chtop { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.lt-iqr__chname { font-size: 14px; font-weight: 700; line-height: 1.3; min-width: 0; overflow-wrap: anywhere; }
.lt-iqr__chmarks { font-size: 15px; font-weight: 800; color: hsl(156, 64%, 24%); white-space: nowrap; }
.lt-iqr__bar {
  -webkit-appearance: none; appearance: none; width: 100%; height: 7px; border: none; border-radius: 99px; overflow: hidden;
  background: hsl(220, 20%, 92%); color: hsl(152, 55%, 36%);
}
.lt-iqr__bar::-webkit-progress-bar { background: hsl(220, 20%, 92%); border-radius: 99px; }
.lt-iqr__bar::-webkit-progress-value { background: linear-gradient(90deg, hsl(152, 55%, 38%), hsl(156, 64%, 28%)); border-radius: 99px; }
.lt-iqr__bar::-moz-progress-bar { background: linear-gradient(90deg, hsl(152, 55%, 38%), hsl(156, 64%, 28%)); border-radius: 99px; }
.lt-iqr__chmeta { font-size: 12px; color: hsl(220, 15%, 40%); }
.lt-iqr__chloss {
  align-self: flex-start; font-size: 11.5px; font-weight: 700; color: hsl(28, 70%, 30%);
  background: hsl(38, 90%, 94%); border-radius: 8px; padding: 4px 8px;
}
.lt-iqr__note--filter { margin: 0 2px; font-size: 12px; }
.lt-iqr__q { grid-area: q; font-size: 14px; font-weight: 600; line-height: 1.4; }
.lt-iqr__meta { grid-area: meta; font-size: 12px; color: hsl(220, 15%, 40%); }
.lt-iqr__marks {
  grid-area: marks; font-size: 13px; font-weight: 800; color: hsl(156, 64%, 24%);
  background: hsl(152, 55%, 95%); border-radius: 9px; padding: 6px 9px; white-space: nowrap;
}
.lt-iqr__sect { margin: 8px 2px 0; font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: hsl(220, 12%, 42%); }
.lt-iqr__empty, .lt-iqr__note { margin: 4px 2px; font-size: 13px; color: hsl(220, 15%, 38%); line-height: 1.5; }
.lt-iqr__empty { border: 1px dashed hsl(220, 18%, 86%); border-radius: 13px; padding: 18px 16px; text-align: center; }
.lt-iqr__link {
  align-self: flex-start; background: none; border: none; padding: 8px 2px; min-height: 44px; font: inherit;
  font-size: 13px; font-weight: 700; color: hsl(156, 64%, 26%); text-decoration: underline; cursor: pointer;
}
@media (max-width: 640px) {
  .lt-iqr__dim { align-items: flex-end; padding: 0; }
  .lt-iqr__panel { max-width: 100%; max-height: 90vh; border-radius: 22px 22px 0 0; }
  .lt-iqr__head { padding: 16px 16px 12px; }
  .lt-iqr__body { padding: 14px 14px 22px; }
  .lt-iqr__chs { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .lt-iqr__ch { transition: none; }
}
`;
