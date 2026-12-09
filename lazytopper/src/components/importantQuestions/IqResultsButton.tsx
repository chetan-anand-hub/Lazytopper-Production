// IQ-RESULTS-1 - the Important Questions page's "My results · N" control (the shared raised key) and
// the ONE owner of its panel: a tap opens it, and `?history=1` (the Practice hub picker's link) opens
// it once on arrival and is then stripped. Signed-in students only (a signed-out visitor has no saved
// checks). This file is static on the page and stays small: the count, the panel and the store are
// all loaded on demand (PERF-3 - nothing reaches the entry chunk).
import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const IqResultsPanel = lazy(() => import("./IqResultsPanel"));

/** `?history=1` opens "My results" once on arrival (the Practice hub's picker). */
export const IQ_HISTORY_PARAM = "history";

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

export default function IqResultsButton({
  uid,
  subjectLabel,
  questions,
  practiceHistoryHref,
  refreshKey,
}: {
  /** The signed-in (cloud) student's uid; empty -> no control at all. */
  uid: string;
  subjectLabel: string;
  questions: ReadonlyArray<{ id: string; text: string; topic?: string }>;
  practiceHistoryHref: string;
  /** Bump after a fresh check on this page, to re-read the count. */
  refreshKey?: number;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const subject = /sci/i.test(subjectLabel) ? "science" : "maths";

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    void import("../../services/importantQuestionsResults")
      .then((m) => {
        if (!cancelled) setCount(m.loadLocalIqChecks(uid).filter((r) => r.subject === subject).length);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [uid, subject, refreshKey, open]);

  // `?history=1`: open once, strip only the flag (signed-out keeps it through login).
  const wantsHistory = new URLSearchParams(location.search).get(IQ_HISTORY_PARAM) === "1";
  useEffect(() => {
    if (!wantsHistory || !uid) return;
    const sp = new URLSearchParams(location.search);
    sp.delete(IQ_HISTORY_PARAM);
    const rest = sp.toString();
    navigate({ pathname: location.pathname, search: rest ? `?${rest}` : "", hash: location.hash }, { replace: true, state: location.state });
    setOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsHistory, uid]);

  if (!uid) return null;
  return (
    <>
      <style>{IQRB_CSS}</style>
      <button type="button" className={`lt-iqrb ${SESSIONS_BTN}`} data-testid="iq-history-button" onClick={() => setOpen(true)}>
        <span>My results</span>{" "}
        <span className="lt-sesbtn__cnt">· {count === null ? "…" : count}</span>
        <span className="lt-sesbtn__caret" aria-hidden="true">⌄</span>
      </button>
      {open ? (
        <Suspense fallback={null}>
          <IqResultsPanel
            uid={uid}
            subjectLabel={subjectLabel}
            questions={questions}
            practiceHistoryHref={practiceHistoryHref}
            onNavigate={(href) => {
              setOpen(false);
              navigate(href);
            }}
            onClose={() => setOpen(false)}
          />
        </Suspense>
      ) : null}
    </>
  );
}

const IQRB_CSS = `
.lt-iqrb { margin: 2px 0 12px; }
${SESSIONS_BTN_CSS}`;
