// src/components/fullmock/FullMockHistoryPanel.tsx
//
// "My results" (was "Your mocks") — the SUBJECT-SCOPED history in an OVERLAY PANEL (spec §4, the
// locked WORKSHEET pattern: volume decides the container — mocks accumulate
// across two subjects, so a header control opens a scrollable panel, not a
// rail). Inside: subject filter tabs, then the LOCKED Chapter-Test card shape
// (ScoreRing + four-type DotStrip + "Last completed" + the "⏳ Awaiting sheet"
// pending card PINNED FIRST with its real objective score). A tapped card
// re-opens its stored scorecard read-only; a pending card deep-links to its
// upload. The in-progress mock (if any) shows a "⏸ Resume · 1:42 left" card at
// the very top — an abandoned mock is never silently lost (§8a).
//
// Presentational: every number comes from the stored SessionRecords / the
// persisted session state — nothing is invented. Dim + blur backdrop; ✕ /
// dim-click / Escape close (fixed inset — anchored by the viewport, it cannot
// drift with scroll).

import { deltaArrow, notAttemptedDeltaNote, recordNotAttemptedMarks } from "../results/scoreDelta";
import { useEffect, useMemo, useRef, useState } from "react";
import { isGradedPaperRecord, PAPER_NOT_GRADED_LINE, type SessionRecord, type SessionSubject } from "../../services/sessionRecords";
import { recordsForDisplay } from "../../services/recordsForDisplay";
import { ScoreRing, DotStrip } from "../chaptertest/ChapterTestHistoryRail";
import { customPaperOfWorksheetId } from "../../lib/fullmock/customPaper";
import { resolveTopicDisplayName } from "../../utils/topicResolver";

/** FM-CUSTOM-1: a chosen-chapters paper compares only with the SAME chapters; full-syllabus papers only with each other. */
const customCodeOf = (r: SessionRecord): string | null => customPaperOfWorksheetId(r.worksheetId)?.code ?? null;
/** FM-CUSTOM-1: "Polynomials · Triangles · Statistics" for a chosen-chapters record, else null. */
function customChaptersLine(r: SessionRecord): string | null {
  const c = customPaperOfWorksheetId(r.worksheetId);
  return c ? c.chapters.map((slug) => resolveTopicDisplayName(c.subject, slug)).join(" · ") : null;
}

type SubjectTab = SessionSubject | "all";

function pct(record: SessionRecord): number {
  return record.marksTotal > 0 ? Math.round((record.marksAwarded / record.marksTotal) * 100) : 0;
}

function relativeDate(ms: number): string {
  const diff = Date.now() - ms;
  const day = 24 * 60 * 60 * 1000;
  if (diff < day && new Date(ms).toDateString() === new Date().toDateString()) return "today";
  const days = Math.floor(diff / day);
  if (days <= 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 14) return "1 week ago";
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Honest mock-to-mock delta vs the PREVIOUS completed mock of the same subject —
 *  only when both are graded out of the same total (a fair comparison); else null. */
function deltaVsPrevious(record: SessionRecord, ordered: SessionRecord[]): string | null {
  const later = ordered.filter(
    (r) =>
      r.subject === record.subject && r.status === "graded" && r.gradedAt < record.gradedAt && customCodeOf(r) === customCodeOf(record),
  );
  const prev = later[0];
  if (!prev || prev.marksTotal !== record.marksTotal || record.marksTotal <= 0) return null;
  const d = record.marksAwarded - prev.marksAwarded;
  // DELTA-NA-1 R4b - ▼ always shows; a row whose paper has Not-attempted marks adds the note.
  const arrow = deltaArrow(d);
  if (!arrow) return null;
  const prevName = prev.title || prev.id;
  return `${arrow} ${Math.abs(d)} vs ${prevName}${notAttemptedDeltaNote(arrow, recordNotAttemptedMarks(record))}`;
}

export interface FullMockResumeInfo {
  code: string;
  name: string;
  /** Pre-formatted remaining clock ("1:42:10") — the host computes it from the
   *  persisted wall-clock deadline. */
  remainingLabel: string;
}

export default function FullMockHistoryPanel({
  records: storedRecords,
  loading,
  defaultSubject,
  pendingOnly = false,
  inProgress,
  latestWeakLine,
  latestNotAttemptedLine,
  latestWeakFor,
  onResume,
  onOpen,
  onUpload,
  onClose,
  singleSubject = false,
}: {
  /** ALL full-mock records (both subjects), newest first. */
  records: SessionRecord[];
  loading: boolean;
  defaultSubject: SessionSubject;
  /** Open filtered to the awaiting-sheet rows (the banner's "See all N →"). */
  pendingOnly?: boolean;
  /** The in-progress mock on THIS device, if any (§8a resume path). */
  inProgress?: FullMockResumeInfo | null;
  /** Honest weakest-chapter line for the latest completed mock, derived by the
   *  host from its stored per-question payload; null → silent. */
  latestWeakLine?: string | null;
  /** NOT-ATTEMPTED-LINE-1 — "Not attempted: Trigonometry (12 marks), Statistics (8)" for the same record as `latestWeakLine`. */
  latestNotAttemptedLine?: string | null;
  /** REVEAL-SUBJECT-1 — the id of the record `latestWeakLine` was derived from. When given, the line shows on THAT card only
   *  (the subject tabs each have their own "Last completed": a Maths mock's weakest chapter never sits on a Science card). */
  latestWeakFor?: string | null;
  onResume?: () => void;
  onOpen: (record: SessionRecord) => void;
  /** Deep-link a pending card to its upload (same-device; the host handles the
   *  honest cross-device case). */
  onUpload?: (record: SessionRecord) => void;
  onClose: () => void;
  /** C12-RESULTS-PANEL-1: a Class 12 paper's list holds ONE product's records, so the Class 10 Maths / Science tabs and the
   *  "filter by subject" line do not apply: no tabs, every record listed. Class 10 (default false) is unchanged. */
  singleSubject?: boolean;
}) {
  // STORED-NOT-FOUND-1: a paper saved before the not-found ruling reads as it would today (display only).
  const records = useMemo(() => recordsForDisplay(storedRecords), [storedRecords]);
  const [tab, setTab] = useState<SubjectTab>(singleSubject ? "all" : defaultSubject);
  const [showPendingOnly, setShowPendingOnly] = useState(pendingOnly);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ordered = useMemo(
    () => records.slice().sort((a, b) => b.gradedAt - a.gradedAt),
    [records],
  );
  const counts = useMemo(
    () => ({
      maths: ordered.filter((r) => r.subject === "maths").length,
      science: ordered.filter((r) => r.subject === "science").length,
    }),
    [ordered],
  );

  const visible = useMemo(() => {
    let rows = tab === "all" ? ordered : ordered.filter((r) => r.subject === tab);
    if (showPendingOnly) rows = rows.filter((r) => !isGradedPaperRecord(r));
    // Pending pinned first (spec §4), then newest first within each group.
    return [
      ...rows.filter((r) => !isGradedPaperRecord(r)),
      ...rows.filter((r) => isGradedPaperRecord(r)),
    ];
  }, [ordered, tab, showPendingOnly]);

  const latestCompletedId = useMemo(
    () => visible.find((r) => isGradedPaperRecord(r))?.id ?? null,
    [visible],
  );

  const tabs: Array<{ key: SubjectTab; label: string }> = [
    { key: "maths", label: `Maths · ${counts.maths}` },
    { key: "science", label: `Science · ${counts.science}` },
    { key: "all", label: "All" },
  ];

  // SESSIONS-PICKER-2 - focus moves to the "My results" heading on open. NOT portalled, unlike the
  // other surfaces' panels: Full Mock is a bare full-screen route (no transformed <main> above it), so
  // this fixed panel is already a viewport overlay (bottom sheet at 360px - the real-browser spec pins
  // that), and its styles read the page's --ct-* tokens, which a <body> portal would lose.
  const headingRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div
      className="lt-fm__dim"
      role="dialog"
      aria-modal="true"
      aria-label="My results · Full mocks"
      data-testid="fm-history-panel"
      onClick={onClose}
    >
      <div className="lt-fm__panel" onClick={(e) => e.stopPropagation()}>
        <div className="lt-fm__panel-h">
          <div>
            <div className="lt-fm__panel-t" ref={headingRef} tabIndex={-1}>
              My results
            </div>
            <div className="lt-fm__panel-sub">
              Full mocks · {ordered.length} saved · newest first
              {showPendingOnly ? " · showing awaiting-sheet only" : ""}
            </div>
          </div>
          <button type="button" className="lt-fm__panel-x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {!singleSubject && (
        <div className="lt-fm__tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`lt-fm__tab${tab === t.key ? " lt-fm__tab--on" : ""}`}
              onClick={() => {
                setTab(t.key);
                setShowPendingOnly(false);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        )}

        <div className="lt-fm__panel-b">
          {inProgress && onResume && (
            <button
              type="button"
              className="lt-ct__hcard lt-ct__hcard--latest"
              onClick={onResume}
            >
              <div className="lt-ct__lastlbl">In progress</div>
              <div className="lt-ct__hcard-top">
                <div>
                  <div className="lt-ct__hcard-name">⏸ Resume · {inProgress.remainingLabel} left</div>
                  <div className="lt-ct__hcard-code">
                    {inProgress.name} · {inProgress.code}
                  </div>
                </div>
              </div>
              <div className="lt-ct__vs">
                Your answers and timer are saved — reopen exactly where you left off.
              </div>
            </button>
          )}

          {loading ? (
            <div className="lt-ct__honest">
              <span>·</span>
              <span>Loading your mocks…</span>
            </div>
          ) : visible.length === 0 && !inProgress ? (
            <div className="lt-ct__honest">
              <span>·</span>
              <span>
                {showPendingOnly
                  ? "Nothing awaiting an answer sheet."
                  : "No full mocks yet — sit your first board-pattern mock and it will show here."}
              </span>
            </div>
          ) : (
            visible.map((r) => {
              const graded = isGradedPaperRecord(r);
              const notAllGraded = r.status === "partial" && graded;
              const latest = graded && r.id === latestCompletedId;
              const weakLine = latest && latestWeakLine && (latestWeakFor == null || latestWeakFor === r.id) ? latestWeakLine : null;
              const naLine = latest && latestNotAttemptedLine && (latestWeakFor == null || latestWeakFor === r.id) ? latestNotAttemptedLine : null;
              const delta = graded ? deltaVsPrevious(r, ordered) : null;
              const cls =
                "lt-ct__hcard" +
                (latest ? " lt-ct__hcard--latest" : "") +
                (!graded ? " lt-ct__hcard--pending" : "");
              return (
                <button
                  key={r.id}
                  type="button"
                  className={cls}
                  onClick={() => (!graded && onUpload ? onUpload(r) : onOpen(r))}
                >
                  {latest && <div className="lt-ct__lastlbl">Last completed</div>}
                  <div className="lt-ct__hcard-top">
                    <div>
                      <div className="lt-ct__hcard-name">{r.title}</div>
                      {customChaptersLine(r) && (
                        <div className="lt-ct__hcard-code" data-testid="fm-history-custom-chapters">
                          {customChaptersLine(r)}
                        </div>
                      )}
                      <div className="lt-ct__hcard-code">
                        {r.id} · {relativeDate(r.gradedAt)}
                      </div>
                    </div>
                    {graded ? (
                      <ScoreRing value={String(r.marksAwarded)} fillPct={pct(r)} />
                    ) : (
                      <span className="lt-ct__pending-pill">⏳ Awaiting sheet</span>
                    )}
                  </div>
                  {graded ? (
                    <>
                      <DotStrip record={r} />
                      {notAllGraded && <div className="lt-fm__objline">{PAPER_NOT_GRADED_LINE}</div>}
                      {(!notAllGraded && weakLine) || delta ? (
                        <div className="lt-ct__vs">
                          {!notAllGraded && weakLine ? <>{weakLine} </> : null}
                          {delta && <b>{delta}</b>}
                        </div>
                      ) : null}
                      {!notAllGraded && naLine ? (
                        <div className="lt-ct__vs" data-testid="fm-history-not-attempted">
                          {naLine}
                        </div>
                      ) : null}
                    </>
                  ) : r.status === "pending-upload" ? (
                    // AWAIT-1-PAPERS: a downloaded paper has nothing scored yet — never "0/0".
                    <div className="lt-fm__objline">Downloaded · nothing graded yet — upload your answers.</div>
                  ) : (
                    <div className="lt-fm__objline">
                      Objective scored <b>{r.marksAwarded}/{r.marksTotal}</b> — upload to complete.
                    </div>
                  )}
                </button>
              );
            })
          )}

          <div className="lt-ct__honest">
            <span>·</span>
            <span>
              {singleSubject
                ? "Scrolls to as many papers as you sit."
                : "Scrolls to as many mocks as you sit. Filter by subject above. Cross-subject trends live on Progress & results."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
