// QP-HISTORY-1 - the header control that opens "Your sessions" on the Quick Practice page, the
// twin of Worksheet's "Your worksheets" button. It is the only eager piece (a few hundred bytes);
// the panel it opens is a lazy chunk. Count = this device's saved Quick Practice sessions (the
// panel itself also merges the cloud); "K awaiting" = sets saved with "Upload later".
import { useEffect, useMemo, useState } from "react";
import type { AuthUser } from "../../context/AuthContext";
import { getSurfaceHistory } from "../../services/progressStore";
import { listQuickPracticePapers } from "../../services/quickPracticePaperStore";

export default function QuickPracticeHistoryButton({
  user,
  refreshKey,
  onOpen,
}: {
  user: AuthUser | null | undefined;
  /** Bump to re-read (after a save / a later grade on this mount). */
  refreshKey?: number;
  onOpen: () => void;
}) {
  const uid = user?.uid && !user.isLocalSession ? user.uid : null;
  const count = useMemo(
    () => (uid ? getSurfaceHistory("quick-practice", uid).length : 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uid, refreshKey],
  );
  const [awaiting, setAwaiting] = useState(0);
  useEffect(() => {
    if (!uid) {
      setAwaiting(0);
      return;
    }
    let cancelled = false;
    void listQuickPracticePapers(user)
      .then((list) => {
        if (!cancelled) setAwaiting(list.length);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [uid, user, refreshKey]);
  if (!uid) return null;
  return (
    <>
      <style>{QPHB_CSS}</style>
      <button type="button" className="lt-qphb" data-testid="qp-history-button" onClick={onOpen}>
        <span className="lt-qphb__main">Your sessions</span>
        {count > 0 && <span className="lt-qphb__cnt">· {count}</span>}
        {awaiting > 0 && <span className="lt-qphb__await">{awaiting} awaiting</span>}
        <span className="lt-qphb__caret" aria-hidden="true">⌄</span>
      </button>
    </>
  );
}

const QPHB_CSS = `
.lt-qphb {
  margin-left: auto; flex-shrink: 0; display: inline-flex; align-items: center; gap: 7px;
  background: #fff; border: 1px solid hsl(220, 18%, 90%); border-radius: 12px; min-height: 38px;
  padding: 8px 13px; font-size: 13px; font-weight: 600; cursor: pointer; color: hsl(220, 25%, 12%);
  font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  box-shadow: 0 1px 3px rgba(21, 35, 58, 0.05);
}
.lt-qphb:hover { border-color: hsl(152, 55%, 45%); }
.lt-qphb__cnt { color: hsl(220, 12%, 58%); font-weight: 500; }
.lt-qphb__await {
  font-size: 10.5px; font-weight: 700; color: hsl(222, 60%, 42%);
  background: hsl(222, 70%, 96%); padding: 3px 7px; border-radius: 6px;
}
.lt-qphb__caret { color: hsl(220, 12%, 58%); font-size: 11px; }
`;
