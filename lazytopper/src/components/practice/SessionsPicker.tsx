// SESSIONS-PICKER-1 (owner ask, 9 Dec 2026) - the Practice hub's "My results" PICKER (renamed from
// "Your sessions" by SESSIONS-PICKER-2, owner ruling 9 Dec 08:22; portalled to <body> like the panels).
//
// "on practice hub page also there should be a 'your sessions' button, but it should be a picker,
// which allows students to see the past session of a particular practice set (worksheet/quick
// practice/important questions) and once a student makes a choice, he should be taken to the
// respective page and its past session button".
//
// The picker lists the practice sets, and a choice opens THAT page with its own history panel
// already open (each page's existing one-shot `?history=1`):
//   - Worksheets          -> /practice/worksheets?subject=<S>&scope=full-subject&history=1
//                            (the builder needs a subject + scope in the URL or it sends the student
//                            back to the hub - the same shape as pendingPapers' worksheet link)
//   - Quick Practice      -> /practice/<grade>/<S>?history=1 (QP-HISTORY-1, #1984)
//   - Important Questions -> /highly-probable/<grade>/<S>?history=1 (IQ-RESULTS-1): the page's own
//                            "My results" - each saved answer check, with its scorecard and graded
//                            sheet. (Before IQ-RESULTS-1 this row opened Quick Practice's list,
//                            because no Important Questions check was kept.)
//
// Counts are this device's saved records (the same synchronous read the pages' own buttons use),
// so the line says "on this device". Zero -> an honest "None saved on this device yet", never a
// made-up number. Lazy-loaded by the hub: nothing here is in the entry chunk.
import { useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { getSurfaceHistory } from "../../services/progressStore";
import { loadLocalIqChecks } from "../../services/importantQuestionsResults";

export type SessionsPickerSet = "worksheet" | "quick-practice" | "important-questions";

/** The hub's subject segment ("Maths" | "Science"); anything else is treated as Maths. */
function subjectSegment(subject: string): "Maths" | "Science" {
  return /^science$/i.test(subject) ? "Science" : "Maths";
}

/** PURE. Where each choice goes: that page, with its history panel open on arrival. */
export function sessionsPickerHref(set: SessionsPickerSet, grade: string, subject: string): string {
  const s = subjectSegment(subject);
  if (set === "worksheet") return `/practice/worksheets?subject=${s}&scope=full-subject&history=1`;
  if (set === "important-questions") return `/highly-probable/${encodeURIComponent(grade || "10")}/${s}?history=1`;
  return `/practice/${encodeURIComponent(grade || "10")}/${s}?history=1`;
}

interface SessionsPickerProps {
  uid: string;
  grade: string;
  subject: string;
  onClose: () => void;
  /** The chosen page (the host closes the picker and navigates). */
  onChoose: (href: string) => void;
}

function countLine(n: number): string {
  if (n <= 0) return "None saved on this device yet";
  return `${n} saved on this device`;
}

export default function SessionsPicker({ uid, grade, subject, onClose, onChoose }: SessionsPickerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const firstRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    firstRef.current?.focus();
  }, []);

  const counts = useMemo(() => {
    try {
      return {
        worksheet: getSurfaceHistory("worksheet", uid).length,
        quickPractice: getSurfaceHistory("quick-practice", uid).length,
        importantQuestions: loadLocalIqChecks(uid).length,
      };
    } catch {
      return { worksheet: 0, quickPractice: 0, importantQuestions: 0 };
    }
  }, [uid]);

  const choose = (set: SessionsPickerSet) => onChoose(sessionsPickerHref(set, grade, subject));

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="lt-sesp__dim" data-testid="sessions-picker" onClick={onClose}>
      <style>{SESP_CSS}</style>
      <div
        className="lt-sesp__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lt-sesp-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lt-sesp__head">
          <div className="lt-sesp__ht">
            <span className="lt-sesp__title" id="lt-sesp-title">My results</span>
            <span className="lt-sesp__sub">Pick a practice set to see its scorecards and download graded sheets.</span>
          </div>
          <button type="button" className="lt-sesp__x" onClick={onClose} aria-label="Close" data-testid="sessions-picker-close">
            ✕
          </button>
        </div>
        <div className="lt-sesp__list">
          <button
            ref={firstRef}
            type="button"
            className="lt-sesp__opt lt-sesp__opt--ws"
            data-testid="sessions-pick-worksheet"
            onClick={() => choose("worksheet")}
          >
            <span className="lt-sesp__spine" aria-hidden="true" />
            <span className="lt-sesp__txt">
              <span className="lt-sesp__name">Worksheets</span>
              <span className="lt-sesp__meta" data-testid="sessions-count-worksheet">{countLine(counts.worksheet)}</span>
            </span>
            <span className="lt-sesp__go" aria-hidden="true">›</span>
          </button>
          <button
            type="button"
            className="lt-sesp__opt lt-sesp__opt--qp"
            data-testid="sessions-pick-quick-practice"
            onClick={() => choose("quick-practice")}
          >
            <span className="lt-sesp__spine" aria-hidden="true" />
            <span className="lt-sesp__txt">
              <span className="lt-sesp__name">Quick Practice</span>
              <span className="lt-sesp__meta" data-testid="sessions-count-quick-practice">{countLine(counts.quickPractice)}</span>
            </span>
            <span className="lt-sesp__go" aria-hidden="true">›</span>
          </button>
          <button
            type="button"
            className="lt-sesp__opt lt-sesp__opt--iq"
            data-testid="sessions-pick-important-questions"
            onClick={() => choose("important-questions")}
          >
            <span className="lt-sesp__spine" aria-hidden="true" />
            <span className="lt-sesp__txt">
              <span className="lt-sesp__name">Important Questions</span>
              <span className="lt-sesp__meta" data-testid="sessions-count-important-questions">
                {countLine(counts.importantQuestions)}
              </span>
            </span>
            <span className="lt-sesp__go" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const SESP_CSS = `
.lt-sesp__dim {
  position: fixed; inset: 0; z-index: 900;
  background: rgba(20, 35, 58, 0.42);
  -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
  font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.lt-sesp__panel {
  background: #fff; border-radius: 20px; width: 100%; max-width: 480px;
  max-height: 86vh; display: flex; flex-direction: column; overflow: hidden;
  box-shadow: 0 30px 80px rgba(20, 35, 58, 0.42);
}
.lt-sesp__head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 18px 20px 12px;
}
.lt-sesp__ht { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.lt-sesp__title { font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 20px; color: #15233a; }
.lt-sesp__sub { font-size: 12.5px; color: hsl(220, 15%, 40%); line-height: 1.45; }
.lt-sesp__x {
  flex-shrink: 0; background: none; border: none; color: hsl(220, 12%, 45%);
  font-size: 17px; cursor: pointer; padding: 8px 10px; line-height: 1; min-width: 44px; min-height: 44px;
  border-radius: 10px;
}
.lt-sesp__x:hover { color: #15233a; background: hsl(220, 20%, 96%); }
.lt-sesp__x:focus-visible { outline: 3px solid hsl(222, 52%, 20%); outline-offset: 1px; }
.lt-sesp__list { display: flex; flex-direction: column; gap: 10px; padding: 4px 20px 22px; overflow-y: auto; }
.lt-sesp__opt {
  position: relative; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 64px;
  text-align: left; font: inherit; color: #15233a; cursor: pointer; overflow: hidden;
  background: linear-gradient(180deg, #ffffff, hsl(220, 25%, 98.5%));
  border: 1px solid hsl(222, 30%, 86%); border-radius: 14px; padding: 12px 14px 12px 20px;
  box-shadow: 0 3px 0 hsl(222, 28%, 88%), 0 6px 14px -8px rgba(20, 40, 80, 0.25);
  transition: transform 0.12s ease, box-shadow 0.12s ease, border-color 0.12s ease;
}
.lt-sesp__opt:hover { border-color: hsl(152, 50%, 40%); transform: translateY(-1px); }
.lt-sesp__opt:active { transform: translateY(3px); box-shadow: 0 0 0 hsl(222, 28%, 88%), 0 2px 4px rgba(20, 40, 80, 0.15); }
.lt-sesp__opt:focus { outline: none; }
.lt-sesp__opt:focus-visible { outline: 3px solid hsl(222, 52%, 20%); outline-offset: 2px; }
.lt-sesp__spine { position: absolute; left: 0; top: 0; bottom: 0; width: 6px; }
.lt-sesp__opt--ws .lt-sesp__spine { background: hsl(152, 56%, 36%); }
.lt-sesp__opt--qp .lt-sesp__spine { background: hsl(222, 55%, 38%); }
.lt-sesp__opt--iq .lt-sesp__spine { background: hsl(262, 45%, 52%); }
.lt-sesp__txt { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }
.lt-sesp__name { font-size: 15px; font-weight: 700; }
.lt-sesp__meta { font-size: 12px; color: hsl(220, 15%, 38%); line-height: 1.4; }
.lt-sesp__go { flex: none; font-size: 22px; line-height: 1; color: hsl(152, 56%, 30%); font-weight: 700; }
@media (max-width: 640px) {
  .lt-sesp__dim { align-items: flex-end; padding: 0; }
  .lt-sesp__panel { max-width: 100%; max-height: 90vh; border-radius: 22px 22px 0 0; }
  .lt-sesp__head { padding: 16px 16px 10px; }
  .lt-sesp__list { padding: 4px 16px 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .lt-sesp__opt { transition: none; }
  .lt-sesp__opt:hover, .lt-sesp__opt:active { transform: none; }
}
`;
