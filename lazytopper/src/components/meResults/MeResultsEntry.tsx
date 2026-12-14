// src/components/meResults/MeResultsEntry.tsx
//
// ME-RESULTS-1 (owner ruling 13 Dec 2026) - Me / Progress "My results · N": the SAME raised green key every surface's
// "My results" wears (SESSIONS-PICKER-1/2), near the top of the page so a parent finds it on a phone. N = every graded Class 10
// result of this student, from every surface. Tapping it opens <MeResultsPanel> (a lazy chunk): the list, newest first, with
// the per-surface panels' subject tabs, each row opening that surface's own saved scorecard and graded sheet.
//
// FIRST LOAD (PERF-3): this file is tiny and imports React only. The read (meResultsData) arrives by a dynamic import on mount and
// the panel by `lazySheet` on the first tap, so neither the list nor any scorecard code reaches Me's first load.
//
// HONEST COUNT: "…" while the read runs; the number once it is in; no number at all when the account could not be read and this
// device holds nothing (never a "0" that is not known to be true). Signed out / a local session: no button (nothing is saved).
import { useCallback, useEffect, useState } from "react";
import { lazySheet } from "../../lib/lazySheet";
import type { MeResultsRead } from "./meResultsData";
import type { MeResultsPanelProps } from "./MeResultsPanel";
import type { MeResultRow } from "./meResultsModel";

// SESSIONS-PICKER-1 - a VERBATIM copy of SESSIONS_BTN_CSS (components/results/sessionsButtonStyle.ts), pinned byte-for-byte by
// sessionsButtonStyle.test.tsx. Copied, not imported: a module shared by several route chunks becomes its own chunk, whose name
// lands in the entry's preload map (PERF-3).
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

const MeResultsPanel = lazySheet<MeResultsPanelProps>(() => import("./MeResultsPanel"));

export type MeResultsState = { status: "loading" } | ({ status: "ready" } & MeResultsRead);

/** The one read, on EVERY mount (so a test taken since the last visit is listed) and on `reload` (the panel's "Try again"). */
export function useMeResults(uid: string | null): { state: MeResultsState; reload: () => void } {
  const [state, setState] = useState<MeResultsState>({ status: "loading" });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!uid) return;
    let live = true;
    setState({ status: "loading" });
    import("./meResultsData")
      .then((m) => m.readMeResults(uid))
      .then((read) => {
        if (live) setState({ status: "ready", ...read });
      })
      .catch(() => {
        // The read's chunk could not load: nothing is known - say so, never "0".
        if (live) setState({ status: "ready", rows: [], accountRead: false });
      });
    return () => {
      live = false;
    };
  }, [uid, nonce]);
  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { state, reload };
}

/** The count the key shows: "…" while reading, the number once known, nothing when it is not known. */
export function meResultsCountLabel(state: MeResultsState): string | null {
  if (state.status === "loading") return "…";
  if (state.rows.length === 0 && !state.accountRead) return null;
  return String(state.rows.length);
}

export default function MeResultsEntry({
  uid,
  onNavigate,
  onOpenResult,
}: {
  uid: string | null;
  onNavigate: (href: string) => void;
  /** ME-PROGRESS-3: a row opens its graded sheet in the host page instead of navigating away. */
  onOpenResult?: (row: MeResultRow) => void;
}) {
  const { state, reload } = useMeResults(uid);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  if (!uid) return null;
  const count = meResultsCountLabel(state);
  return (
    <div className="lt-mer__row">
      <style>{SESSIONS_BTN_CSS}</style>
      <button type="button" className={`lt-mer__btn ${SESSIONS_BTN}`} data-testid="me-results-button" onClick={() => {
          // Opening the list reads again, so it is current even if the page has been open a while.
          reload();
          setOpen(true);
        }}>
        <span>My results</span>
        {count !== null && (
          <>
            {" "}
            <span className="lt-sesbtn__cnt">· {count}</span>
          </>
        )}
        <span className="lt-sesbtn__caret" aria-hidden="true">⌄</span>
      </button>
      {open && (
        <MeResultsPanel
          uid={uid}
          state={state}
          onRetry={reload}
          onClose={close}
          onNavigate={(href) => {
            setOpen(false);
            onNavigate(href);
          }}
          onOpenResult={onOpenResult ? (row) => {
            setOpen(false);
            onOpenResult(row);
          } : undefined}
          onFailed={close}
        />
      )}
    </div>
  );
}
