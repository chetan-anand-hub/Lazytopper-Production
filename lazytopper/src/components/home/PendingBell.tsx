import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isClass12Route } from "../../lib/nav/class12Route";
import { useAuth, type AuthUser } from "../../context/AuthContext";
import { PendingPapersList } from "./PendingPapersList";
import { PENDING_CSS, papersWaitingLabel } from "./pendingPapersUi";
import { trackPendingShown, usePendingPapers } from "./usePendingPapers";

/**
 * PendingBell — HOME-PENDING-1 (owner ruling 17 Oct 2026): the header bell (desktop shell header
 * and mobile Home's brand bar) carries a badge with the number of papers waiting for answers and
 * opens a small popover listing them (the same list as the Home strip, through the same
 * `usePendingPapers` read — no extra network read).
 *
 *   • Signed out / local session: no badge, no popover. PREEXIST-FIX-1 (7 Nov 2026): a tap used to do nothing (a dead
 *     button on desktop); it now opens sign-in and comes back here. The markup is unchanged, so the prerendered desktop
 *     header (and island pages, which upgrade-and-replay a tap on it) need no re-capture.
 *     GST-FU-1 F3 (8 Nov 2026): while auth is still LOADING there is no uid yet, so a signed-in student's tap used to go
 *     to /login and bounce back. Until auth has resolved a tap does nothing (same markup, no visual jump).
 *   • Signed in, nothing waiting: no badge; the popover says so honestly.
 *   • Accessible: a real button with aria-expanded / aria-controls; Escape, an outside click or
 *     focus leaving the bell + popover closes it, and Escape returns focus to the bell.
 */
export default function PendingBell({ user }: { user: Pick<AuthUser, "uid" | "isLocalSession"> | null | undefined }) {
  const { uid, papers } = usePendingPapers(user);
  // GST-FU-1 F3: the provider's own "auth not resolved yet" flag (every mount of the bell is inside AuthProvider).
  const { loading: authLoading } = useAuth();
  const [openState, setOpen] = useState(false);
  // Derived, not synced by an effect: signed out (no uid) the popover is simply never open.
  const open = openState && !!uid;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const popId = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const count = papers.length;

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) btnRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close(true);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, close]);

  useEffect(() => {
    if (open && count > 0) trackPendingShown("bell", count);
  }, [open, count]);

  const label = uid && count > 0 ? `Notifications: ${papersWaitingLabel(count)}` : "Notifications";

  // C12 review: the bell lists Class 10 papers waiting to be graded; it has nothing to say on a Class 12 page.
  if (isClass12Route(location.pathname)) return null;

  return (
    <div
      className="lt-pbell"
      ref={wrapRef}
      // Focus leaving the bell + popover (Tab past the last link, or into the page) closes it.
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null;
        if (open && next && wrapRef.current && !wrapRef.current.contains(next)) close(false);
      }}
    >
      <style>{PENDING_CSS}</style>
      <button
        ref={btnRef}
        type="button"
        className="lt-pbell-btn"
        title="Notifications"
        aria-label={label}
        data-testid="pending-bell"
        {...(uid ? { "aria-expanded": open, "aria-controls": popId, "aria-haspopup": "dialog" as const } : {})}
        onClick={() => {
          if (uid) setOpen((v) => !v);
          // GST-FU-1 F3: auth not resolved yet - a signed-in student may be seconds away from a uid. Do nothing.
          else if (authLoading) return;
          // PREEXIST-FIX-1: signed out, the bell is the sign-in door (back to this page afterwards). Same URL shape as
          // withSigninRedirect; the path is this page's own, so it is always internal.
          else navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search + location.hash)}`);
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {uid && count > 0 ? (
          <span className="lt-pbell-badge" data-testid="pending-bell-badge" aria-hidden="true">
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="lt-pbell-pop" id={popId} role="dialog" aria-label="Papers waiting for your answers" data-testid="pending-bell-popover">
          <p className="lt-pbell-h">{count > 0 ? papersWaitingLabel(count) : "Notifications"}</p>
          {count > 0 ? (
            <PendingPapersList papers={papers} placement="bell" onNavigate={() => close(false)} />
          ) : (
            <p className="lt-pbell-empty" data-testid="pending-bell-empty">
              No papers are waiting for your answers.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
