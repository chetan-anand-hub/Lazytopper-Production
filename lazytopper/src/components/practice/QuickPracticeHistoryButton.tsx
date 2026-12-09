// QP-HISTORY-1 - the header control that opens "My results" (SESSIONS-PICKER-2; was "Your sessions") on
// the Quick Practice page, the twin of Worksheet's button. It is the only eager piece (a few hundred bytes);
// the panel it opens is a lazy chunk. Count = this device's saved Quick Practice sessions (the
// panel itself also merges the cloud); "K awaiting" = sets saved with "Upload later".
import { useEffect, useMemo, useState } from "react";
import type { AuthUser } from "../../context/AuthContext";
import { getSurfaceHistory } from "../../services/progressStore";
import { listQuickPracticePapers } from "../../services/quickPracticePaperStore";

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
      <button type="button" className={`lt-qphb ${SESSIONS_BTN}`} data-testid="qp-history-button" onClick={onOpen}>
        <span className="lt-qphb__main">My results</span>
        {/* SESSIONS-PICKER-2: spaces between the parts, so it reads "My results · 3 2 awaiting", never "· 32 awaiting". */}
        {count > 0 && <> <span className="lt-qphb__cnt lt-sesbtn__cnt">· {count}</span></>}
        {awaiting > 0 && <> <span className="lt-qphb__await lt-sesbtn__await">{awaiting} awaiting</span></>}
        <span className="lt-qphb__caret lt-sesbtn__caret" aria-hidden="true">⌄</span>
      </button>
    </>
  );
}

// SESSIONS-PICKER-1: the look is the shared raised green key (sessionsButtonStyle); only placement here.
const QPHB_CSS = `
.lt-qphb { margin-left: auto; flex-shrink: 0; }
${SESSIONS_BTN_CSS}`;
