// IQ-RESULTS-1 - the Important Questions "My results" panel (a lazy chunk; the page only holds the
// button). Portalled to <body> like every other "My results" panel (SESSIONS-PICKER-2: a fixed box
// inside the app's transformed <main> would open below the fold on a phone); focus moves to the
// heading on open; Escape / dim / ✕ close.
//
// ROWS, honest by construction:
//   - a SAVED check (importantQuestionsResults): question, date, marks. The full grade (steps, examiner
//     note, mistake types, the question text) is stored with it, ready for a stored scorecard and a
//     graded sheet. Those are NOT opened from here in this lane: reaching ResultsScorecard or the print
//     doc from a new lazy chunk re-groups their shared chunks and grows the app's entry chunk past the
//     PERF-3 budget (measured +156 B gz over a 30 B margin; see the IQ-RESULTS-1 report). A decision on
//     that budget unlocks it with no data change - every check saved from today carries what it needs;
//   - an OLDER check (made before results were kept): its attempt on this device only - question,
//     date, marks, labelled "marks only";
//   - nothing at all -> an honest empty line.
// Quick Practice sets started here ("practise more like this") are tagged on their own record; when
// this device has any, one line links to Quick Practice's "My results" (where each opens in full).
import { useEffect, useMemo, useRef, useState } from "react";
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

// PERF-3 - this chunk statically imports only React and modules that live in the app's entry chunk
// (practiceInsights, sessionRecords, the IQ store). See the header.

export interface IqResultsPanelProps {
  uid: string;
  /** The page's subject ("Maths" | "Science"): the list shows this subject's checks. */
  subjectLabel: string;
  /** This page's questions (id -> text): names an older check's question. */
  questions: ReadonlyArray<{ id: string; text: string }>;
  /** Quick Practice's "My results" for this subject. */
  practiceHistoryHref: string;
  onNavigate: (href: string) => void;
  onClose: () => void;
}

function marksLabel(a: number, t: number): string {
  return `${Math.round(a * 2) / 2}/${Math.round(t * 2) / 2}`;
}

export default function IqResultsPanel({ uid, subjectLabel, questions, practiceHistoryHref, onNavigate, onClose }: IqResultsPanelProps) {
  const subject = /sci/i.test(subjectLabel) ? "science" : "maths";
  const [records, setRecords] = useState<IqCheckRecord[]>(() => loadLocalIqChecks(uid));
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const headingRef = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const textById = useMemo(() => new Map(questions.map((q) => [q.id, q.text])), [questions]);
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

  const empty = !loading && mine.length === 0 && older.length === 0;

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
          {mine.map((r) => (
            <div key={r.id} className="lt-iqr__row" data-testid="iq-result-row">
              <span className="lt-iqr__q">{iqRowTitle(r.questionText)}</span>
              <span className="lt-iqr__meta">
                {iqDateLabel(r.gradedAt)}
                {r.topic ? ` · ${r.topic}` : ""}
              </span>
              <span className="lt-iqr__marks">{marksLabel(r.marksAwarded, r.marksTotal)}</span>
            </div>
          ))}
          {loading && mine.length === 0 ? <p className="lt-iqr__note">Loading your checks…</p> : null}
          {older.length > 0 ? (
            <>
              <div className="lt-iqr__sect" data-testid="iq-older-head">
                Earlier checks on this device · marks only
              </div>
              {older.map((o) => (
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
      </div>
    </div>,
    document.body,
  );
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
}
`;
