// SESSIONS-PICKER-2 (owner, 9 Dec 2026: "every surface should have its own 'My results' button and
// records") - Chapter Test's "My results · N" control and the panel it opens.
//
// Until now Chapter Test was the one surface WITHOUT the control: its history was an always-visible
// rail beside the setup card - and at phone width that rail sat BELOW the card, so a student had to
// scroll to find it (the very complaint this lane fixes on the other surfaces). The rail moves into
// this panel UNCHANGED: <ChapterTestHistoryRail> renders inside it with the same records, the same
// loading / honest-empty states, the same Test Series paper tags and the same tap (`onOpen` ->
// the page's openStored: a graded card reopens its scorecard, a pending one opens its upload).
// Nothing is lost; the setup becomes one column, like Full Mock.
//
// The panel renders IN PLACE (not portalled): Chapter Test is a bare full-screen route (no
// transformed <main> above it), so a fixed overlay is already a viewport overlay - a bottom sheet at
// 360px, pinned by tests/e2e/signed-in.sessions-picker.spec.ts - and it keeps the page's --ct-* tokens.
import { useEffect, useRef } from "react";
import ChapterTestHistoryRail from "./ChapterTestHistoryRail";
import { isGradedPaperRecord, type SessionRecord } from "../../services/sessionRecords";

// SESSIONS-PICKER-1 - a VERBATIM copy of SESSIONS_BTN_CSS (components/results/sessionsButtonStyle.ts),
// pinned byte-for-byte by sessionsButtonStyle.test.tsx. Copied, not imported: a module shared by
// several route chunks becomes its own chunk, whose name lands in the entry's preload map (PERF-3).
const SESSIONS_BTN = "lt-sesbtn";
const SESSIONS_BTN_CSS = `
.lt-sesbtn {
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  min-height: 44px; padding: 10px 15px 10px 13px; margin: 0 0 4px;
  border: 1px solid hsl(156, 68%, 21%); border-radius: 13px;
  background: linear-gradient(180deg, hsl(152, 55%, 33%) 0%, hsl(155, 64%, 26%) 100%);
  color: #fff; font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 13.5px; font-weight: 700; line-height: 1.1; letter-spacing: 0.005em; white-space: nowrap;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.18); cursor: pointer;
  -webkit-tap-highlight-color: transparent; user-select: none;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 4px 0 hsl(157, 70%, 18%),
    0 7px 14px rgba(14, 48, 34, 0.28);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.lt-sesbtn::before {
  content: ""; flex: none; width: 16px; height: 16px; background: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center / contain no-repeat;
}
.lt-sesbtn:hover {
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 5px 0 hsl(157, 70%, 18%),
    0 10px 18px rgba(14, 48, 34, 0.3);
}
.lt-sesbtn:active {
  transform: translateY(4px);
  box-shadow:
    inset 0 2px 3px rgba(0, 0, 0, 0.22),
    0 0 0 hsl(157, 70%, 18%),
    0 2px 4px rgba(14, 48, 34, 0.22);
}
.lt-sesbtn:focus { outline: none; }
.lt-sesbtn:focus-visible { outline: 3px solid hsl(222, 52%, 20%); outline-offset: 3px; }
.lt-sesbtn .lt-sesbtn__cnt { color: rgba(255, 255, 255, 0.9); font-weight: 600; }
.lt-sesbtn .lt-sesbtn__await {
  font-size: 11px; font-weight: 800; color: hsl(222, 58%, 26%); background: #fff;
  padding: 3px 7px; border-radius: 7px; text-shadow: none; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.18);
}
.lt-sesbtn .lt-sesbtn__caret { color: rgba(255, 255, 255, 0.9); font-size: 12px; }
@media (prefers-reduced-motion: reduce) {
  .lt-sesbtn { transition: none; }
  .lt-sesbtn:hover, .lt-sesbtn:active { transform: none; }
}
`;

/** The header control: "My results · N" + "K awaiting" (K = this chapter's papers still waiting for a sheet). */
export function ChapterTestResultsButton({ records, loading, onOpen }: { records: SessionRecord[]; loading: boolean; onOpen: () => void }) {
  const awaiting = records.filter((r) => !isGradedPaperRecord(r)).length;
  return (
    <div className="lt-ctr__row">
      <style>{CTR_CSS}</style>
      <button type="button" className={`lt-ctr__btn ${SESSIONS_BTN}`} data-testid="ct-history-button" onClick={onOpen}>
        <span>My results</span>{" "}
        <span className="lt-sesbtn__cnt">· {loading ? "…" : records.length}</span>
        {!loading && awaiting > 0 && (
          <>
            {" "}
            <span className="lt-sesbtn__cnt">·</span>{" "}
            <span className="lt-sesbtn__await">{awaiting} awaiting</span>
          </>
        )}
        <span className="lt-sesbtn__caret" aria-hidden="true">⌄</span>
      </button>
    </div>
  );
}

export default function ChapterTestResultsPanel({
  topicLabel,
  records,
  loading,
  paperTag,
  onOpen,
  onClose,
}: {
  topicLabel: string;
  records: SessionRecord[];
  loading: boolean;
  paperTag?: (r: SessionRecord) => string | null;
  /** A card's tap (the page closes the panel and runs its openStored). */
  onOpen: (record: SessionRecord) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const headingRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div
      className="lt-ctr__dim"
      role="dialog"
      aria-modal="true"
      aria-label="My results · Chapter tests"
      data-testid="ct-history-panel"
      onClick={onClose}
    >
      <div className="lt-ctr__panel" onClick={(e) => e.stopPropagation()}>
        <div className="lt-ctr__head">
          <div className="lt-ctr__ht">
            <div className="lt-ctr__title" ref={headingRef} tabIndex={-1}>
              My results
            </div>
            <div className="lt-ctr__sub">Chapter tests · {topicLabel} · newest first</div>
          </div>
          <button type="button" className="lt-ctr__x" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="lt-ctr__body">
          <ChapterTestHistoryRail topicLabel={topicLabel} records={records} paperTag={paperTag} loading={loading} onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

const CTR_CSS = `
.lt-ct__setup--one { max-width: 760px; }
.lt-ctr__row { display: flex; justify-content: flex-end; margin: 0 0 12px; }
@media (max-width: 640px) { .lt-ctr__row > .lt-ctr__btn { flex: 1; } }
${SESSIONS_BTN_CSS}
.lt-ctr__dim {
  position: fixed; inset: 0; z-index: 900;
  background: rgba(20, 35, 58, 0.42);
  -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
}
.lt-ctr__panel {
  background: var(--ct-bg, #f6f8fb); border-radius: 20px; width: 100%; max-width: 520px;
  max-height: 84vh; display: flex; flex-direction: column; overflow: hidden;
  box-shadow: 0 30px 80px rgba(20, 35, 58, 0.42);
}
.lt-ctr__head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 18px 20px 12px; background: #fff; border-bottom: 1px solid var(--ct-line, hsl(220, 18%, 90%));
}
.lt-ctr__ht { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lt-ctr__title { font-family: var(--ct-fd, "Fraunces", Georgia, serif); font-weight: 700; font-size: 19px; color: #15233a; }
.lt-ctr__title:focus { outline: none; }
.lt-ctr__sub { font-size: 12px; color: hsl(220, 15%, 40%); }
.lt-ctr__x {
  flex-shrink: 0; background: none; border: none; color: hsl(220, 12%, 45%);
  font-size: 17px; cursor: pointer; padding: 8px 10px; line-height: 1; min-width: 44px; min-height: 44px; border-radius: 10px;
}
.lt-ctr__x:hover { color: #15233a; background: hsl(220, 20%, 96%); }
.lt-ctr__body { overflow-y: auto; padding: 14px 16px 22px; }
.lt-ctr__body .lt-ct__histrail { width: auto; }
.lt-ctr__body .lt-ct__histrail-h { display: none; }
@media (max-width: 640px) {
  .lt-ctr__dim { align-items: flex-end; padding: 0; }
  .lt-ctr__panel { max-width: 100%; max-height: 90vh; border-radius: 22px 22px 0 0; }
}
`;
