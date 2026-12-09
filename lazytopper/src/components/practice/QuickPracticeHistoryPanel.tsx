// QP-HISTORY-1 - the "My results" overlay on the Quick Practice page (SESSIONS-PICKER-2: renamed from
// "Your sessions", and PORTALLED to <body> - inside <main class="animate-float-up"> a fixed box is
// positioned against <main>, so at 360px the bottom sheet opened below the fold; focus moves to the heading): a placement wrapper that
// embeds <SurfaceHistory surface="quick-practice"> (rows, score chip, dot-strip, honest trend) in
// the same dim + panel (bottom sheet at <=640px) the Worksheet history uses. Lazy-loaded, so it
// adds nothing to the entry chunk. The host owns the reopen (`onOpen`), the upload-later hop
// (`onUpload`) and the graded-sheet download (`download`); this file only lays them out.
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import SurfaceHistory from "../results/SurfaceHistory";
import type { SessionRecord } from "../../services/sessionRecords";

interface QuickPracticeHistoryPanelProps {
  uid: string;
  onClose: () => void;
  /** A graded row: reopen its scorecard (the host closes this panel). */
  onOpen: (record: SessionRecord) => void;
  /** An ungraded / partial row: open its upload step; false -> the row's stored read-only card. */
  onUpload?: (record: SessionRecord) => boolean | Promise<boolean>;
  download: {
    onDownload: (record: SessionRecord) => void;
    busy: boolean;
    progress: string | null;
    error: string | null;
  };
}

export default function QuickPracticeHistoryPanel({ uid, onClose, onOpen, onUpload, download }: QuickPracticeHistoryPanelProps) {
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

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="lt-qphp__dim" role="dialog" aria-modal="true" aria-label="My results · Quick Practice" data-testid="qp-history-panel" onClick={onClose}>
      <style>{QPHP_CSS}</style>
      <div className="lt-qphp__panel" onClick={(e) => e.stopPropagation()}>
        <div className="lt-qphp__head">
          <div className="lt-qphp__ht">
            <span className="lt-qphp__htmain" ref={headingRef} tabIndex={-1}>
              My results
            </span>
            <span className="lt-qphp__hsub">Quick Practice · newest first · download a graded sheet any time</span>
          </div>
          <button type="button" className="lt-qphp__x" onClick={onClose} aria-label="Close" data-testid="qp-history-close">
            ✕
          </button>
        </div>
        <div className="lt-qphp__body" data-testid="qp-past-sessions">
          <SurfaceHistory surface="quick-practice" uid={uid} embedded cloud onOpen={onOpen} onUpload={onUpload} download={download} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

const QPHP_CSS = `
.lt-qphp__dim {
  position: fixed; inset: 0; z-index: 900;
  background: rgba(20, 35, 58, 0.42);
  -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
  font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.lt-qphp__panel {
  background: #fff; border-radius: 20px; width: 100%; max-width: 560px;
  max-height: 82vh; display: flex; flex-direction: column; overflow: hidden;
  box-shadow: 0 30px 80px rgba(20, 35, 58, 0.42);
}
.lt-qphp__head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  padding: 18px 22px 14px; border-bottom: 1px solid hsl(220, 18%, 92%);
}
.lt-qphp__ht { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lt-qphp__htmain { font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 19px; color: #15233a; }
.lt-qphp__htmain:focus { outline: none; }
.lt-qphp__hsub { font-size: 12px; color: hsl(220, 15%, 42%); }
.lt-qphp__x {
  flex-shrink: 0; background: none; border: none; color: hsl(220, 12%, 55%);
  font-size: 17px; cursor: pointer; padding: 8px 10px; line-height: 1; min-width: 40px; min-height: 40px;
}
.lt-qphp__x:hover { color: #15233a; }
.lt-qphp__body { overflow-y: auto; padding: 16px 22px 22px; }
@media (max-width: 640px) {
  .lt-qphp__dim { align-items: flex-end; padding: 0; }
  .lt-qphp__panel { max-width: 100%; max-height: 90vh; border-radius: 22px 22px 0 0; }
  .lt-qphp__head { padding: 16px 16px 12px; }
  .lt-qphp__body { padding: 14px 14px 22px; }
}
`;
