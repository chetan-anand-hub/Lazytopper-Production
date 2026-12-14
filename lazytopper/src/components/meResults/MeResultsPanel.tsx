// src/components/meResults/MeResultsPanel.tsx
//
// ME-RESULTS-1 - the Me / Progress "My results" panel (a lazy chunk; Me holds only the key). The SAME panel every surface's
// "My results" opens: portalled to <body> (inside the app's transformed <main> a fixed box would open below the fold on a
// phone - SESSIONS-PICKER-2), a bottom sheet at <=640px, focus on the heading, Escape / dim / ✕ close. Inside:
//   - the Full Mock panel's subject tabs ("All · N", "Maths · n", "Science · n");
//   - the rows are <SurfaceHistory> itself (the Worksheet / Quick Practice list: code line, title, date, marks chip, mistake
//     dot-strip, honest "vs last time" chip), fed every surface's results through its additive `rows` mode; the code line names
//     the surface ("Chapter Test · CT-M-…");
//   - a tap opens THAT surface's own saved result (its stored scorecard, with its "Download graded sheet") - the link is built
//     in meResultsModel from the surfaces' existing entries; no second scorecard or sheet renderer exists here.
// Honest states: reading -> "Reading your saved results…"; the account could not be read -> said plainly, with "Try again"
// (rows this device holds are still listed, marked as this device's); nothing at all -> one plain line pointing to where tests
// are taken. Never a "0 results" that is not known.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import SurfaceHistory from "../results/SurfaceHistory";
import type { SessionRecord } from "../../services/sessionRecords";
import { meResultCodeLine, rowsForTab, type MeResultRow, type MeResultsTab } from "./meResultsModel";
import type { MeResultsState } from "./MeResultsEntry";

export interface MeResultsPanelProps {
  uid: string;
  state: MeResultsState;
  onRetry: () => void;
  onClose: () => void;
  /** A row's link (the host navigates with Me's back-nav state). */
  onNavigate: (href: string) => void;
  /** ME-PROGRESS-3: when given, a row opens its graded sheet IN the host page (the host shows it); `onNavigate` then only serves
   *  "Go to Practice". Absent -> a row navigates to its surface's own saved-result entry, as before. */
  onOpenResult?: (row: MeResultRow) => void;
}

/** The empty line: where graded results come from (the student-facing surface names). */
export const ME_RESULTS_EMPTY_LINE =
  "No graded results yet. Take a Chapter Test, a Full Mock, a worksheet or Quick Practice, or check an answer in the Answer Checker — every graded result appears here.";
export const ME_RESULTS_UNREAD_LINE = "We couldn’t reach your saved results just now.";
export const ME_RESULTS_DEVICE_ONLY_LINE =
  "Showing the results saved on this device — we couldn’t reach your account just now, so results from another device may be missing.";

export default function MeResultsPanel({ uid, state, onRetry, onClose, onNavigate, onOpenResult }: MeResultsPanelProps) {
  const [tab, setTab] = useState<MeResultsTab>("all");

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

  const rows: MeResultRow[] = state.status === "ready" ? state.rows : [];
  const counts = useMemo(
    () => ({
      all: rows.length,
      maths: rows.filter((r) => r.subjects.includes("maths")).length,
      science: rows.filter((r) => r.subjects.includes("science")).length,
    }),
    [rows],
  );
  const visible = useMemo(() => rowsForTab(rows, tab), [rows, tab]);
  const byId = useMemo(() => new Map(visible.map((r) => [r.record.id, r])), [visible]);
  const records = useMemo(() => visible.map((r) => r.record), [visible]);

  const reading = state.status === "loading";
  const unread = state.status === "ready" && !state.accountRead;

  const tabs: Array<{ key: MeResultsTab; label: string }> = [
    { key: "all", label: `All · ${counts.all}` },
    { key: "maths", label: `Maths · ${counts.maths}` },
    { key: "science", label: `Science · ${counts.science}` },
  ];

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="lt-mer__dim" role="dialog" aria-modal="true" aria-label="My results · All results" data-testid="me-results-panel" onClick={onClose}>
      <style>{MER_CSS}</style>
      <div className="lt-mer__panel" onClick={(e) => e.stopPropagation()}>
        <div className="lt-mer__head">
          <div className="lt-mer__ht">
            <span className="lt-mer__htmain" ref={headingRef} tabIndex={-1}>
              My results
            </span>
            <span className="lt-mer__hsub">
              {reading
                ? "Every test, worksheet and answer check · newest first"
                : `Every graded result · ${rows.length} saved · newest first · open one for its scorecard and graded sheet`}
            </span>
          </div>
          <button type="button" className="lt-mer__x" onClick={onClose} aria-label="Close" data-testid="me-results-close">
            ✕
          </button>
        </div>
        {!reading && rows.length > 0 && (
          <div className="lt-mer__tabs" role="tablist" aria-label="Subject">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                className={`lt-mer__tab${tab === t.key ? " lt-mer__tab--on" : ""}`}
                data-testid={`me-results-tab-${t.key}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
        <div className="lt-mer__body">
          {reading ? (
            <p className="lt-mer__note" role="status" data-testid="me-results-reading">
              Reading your saved results…
            </p>
          ) : (
            <>
              {unread && (
                <div className="lt-mer__note lt-mer__note--warn" role="status" data-testid="me-results-unread">
                  <span>{rows.length > 0 ? ME_RESULTS_DEVICE_ONLY_LINE : ME_RESULTS_UNREAD_LINE}</span>
                  <button type="button" className="lt-mer__retry" onClick={onRetry} data-testid="me-results-retry">
                    Try again
                  </button>
                </div>
              )}
              {rows.length === 0 ? (
                unread ? null : (
                  <div className="lt-mer__empty" data-testid="me-results-empty">
                    <p>{ME_RESULTS_EMPTY_LINE}</p>
                    <button type="button" className="lt-mer__go" onClick={() => onNavigate("/practice-hub?source=me&returnTo=%2Fme")}>
                      Go to Practice
                    </button>
                  </div>
                )
              ) : visible.length === 0 ? (
                <p className="lt-mer__note" data-testid="me-results-tab-empty">
                  No graded {tab === "science" ? "Science" : "Maths"} results yet.
                </p>
              ) : (
                <SurfaceHistory
                  surface="worksheet"
                  uid={uid}
                  embedded
                  rows={{
                    records,
                    label: "My results · All results",
                    codeLine: (r: SessionRecord) => {
                      const row = byId.get(r.id);
                      return row ? meResultCodeLine(row) : r.id;
                    },
                  }}
                  onOpen={(r: SessionRecord) => {
                    const row = byId.get(r.id);
                    if (!row) return;
                    if (onOpenResult) onOpenResult(row);
                    else onNavigate(row.href);
                  }}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

// The panel shell is the Worksheet / Quick Practice "My results" panel's (WorksheetHistoryPanel WHP_CSS, QuickPracticeHistoryPanel
// QPHP_CSS) and the tabs the Full Mock panel's (fullMockStyles .lt-fm__tab), under this panel's own class names.
const MER_CSS = `
.lt-mer__dim {
  position: fixed; inset: 0; z-index: 900;
  background: rgba(20, 35, 58, 0.42);
  -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
  font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.lt-mer__panel {
  background: #fff; border-radius: 20px; width: 100%; max-width: 560px;
  max-height: 82vh; display: flex; flex-direction: column; overflow: hidden;
  box-shadow: 0 30px 80px rgba(20, 35, 58, 0.42);
}
.lt-mer__head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 18px 22px 14px; border-bottom: 1px solid hsl(220, 18%, 92%);
}
.lt-mer__ht { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lt-mer__htmain { font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 19px; color: #15233a; }
.lt-mer__htmain:focus { outline: none; }
.lt-mer__hsub { font-size: 12px; color: hsl(220, 15%, 42%); }
.lt-mer__x {
  flex-shrink: 0; background: none; border: none; color: hsl(220, 12%, 55%);
  font-size: 17px; cursor: pointer; padding: 8px 10px; line-height: 1; min-width: 40px; min-height: 40px;
}
.lt-mer__x:hover { color: #15233a; }
.lt-mer__tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 11px 22px 4px; }
.lt-mer__tab { font-size: 12px; font-weight: 600; padding: 6px 12px; min-height: 32px; border-radius: 18px; border: 1px solid hsl(220, 18%, 88%); background: #fff; color: hsl(220, 15%, 38%); cursor: pointer; font-family: inherit; }
.lt-mer__tab--on { background: #15233a; color: #fff; border-color: #15233a; }
.lt-mer__body { overflow-y: auto; padding: 16px 22px 22px; }
.lt-mer__note { margin: 0 0 12px; font-size: 13px; color: hsl(220, 15%, 38%); line-height: 1.5; }
.lt-mer__note--warn {
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  background: hsl(38, 92%, 95%); border: 1px solid hsl(38, 60%, 82%); color: hsl(33, 70%, 28%);
  border-radius: 12px; padding: 10px 12px;
}
.lt-mer__retry, .lt-mer__go {
  font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer; min-height: 36px;
  color: hsl(152, 55%, 26%); background: #fff; border: 1px solid hsl(152, 40%, 78%); border-radius: 9px; padding: 7px 12px;
}
.lt-mer__empty {
  border: 1px dashed hsl(220, 18%, 90%); border-radius: 14px; padding: 20px 18px; text-align: center;
  color: hsl(220, 15%, 42%); font-size: 14px; background: hsl(210, 33%, 97%);
}
.lt-mer__empty p { margin: 0 0 12px; line-height: 1.5; }
@media (max-width: 640px) {
  .lt-mer__dim { align-items: flex-end; padding: 0; }
  .lt-mer__panel { max-width: 100%; max-height: 90vh; border-radius: 22px 22px 0 0; }
  .lt-mer__head { padding: 16px 16px 12px; }
  .lt-mer__tabs { padding: 10px 14px 4px; }
  .lt-mer__body { padding: 14px 14px 22px; }
}
`;
