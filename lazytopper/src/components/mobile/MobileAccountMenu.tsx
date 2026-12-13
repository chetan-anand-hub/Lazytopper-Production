import { useEffect, useRef, useState, type CSSProperties } from "react";
import LinkSignInMethodModal from "../auth/LinkSignInMethodModal";
// SETTINGS-1: lazy slot (retry + failure boundary) keeps the Settings window out of the entry chunk.
import SettingsModalSlot from "../account/SettingsModalSlot";
import { subscribeSettingsRequest, type SettingsSection } from "../account/settingsDoor";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSubscription } from "../../hooks/useSubscription";
import { deriveAccountStatus } from "../../utils/accountStatus";
import { PacksEntry } from "../../lib/packs/packEntryLazy";
import { hasUnseenGradedPaper, markMeSeen } from "../../lib/nav/meSeen";
import { isClass12Route } from "../../lib/nav/class12Route";


/**
 * MobileAccountMenu — the mobile responsive VIEW of the desktop account dropdown.
 *
 * Mirrors the DesktopShell dropdown exactly in content and behaviour: same
 * `useAuth` + `useSubscription` hooks (READ-ONLY — never activates a trial),
 * same identity/status derivation (via the shared `deriveAccountStatus`), same
 * `/pricing?source=account-menu&returnTo=…` manage-subscription URL, same logout
 * path, same click-/tap-outside-to-close. Rendered with the mobile `--mob-*`
 * theme vars so it belongs in the mobile header.
 *
 * When signed out it renders nothing (mobile auth entry lives elsewhere — this is
 * the account chrome for a signed-in session). The trial-EXPIRED state also
 * surfaces a header "Choose plan" chip so the call-to-action stays as discoverable
 * as the desktop status pill, not buried inside the dropdown.
 *
 * ── EXTRACTED in PR-A2 ────────────────────────────────────────────────────
 * This was module-private inside `MobileShell.tsx`. It is now its own component
 * so a SELF-CHROMED route can mount it without adopting MobileShell: mobile
 * `/browse` (MobileHome) owns its own brand bar and must not be wrapped in the
 * shell (it would stack two headers — see `isMobileSelfChromedRoute` in App.tsx).
 *
 * The move is behaviour-preserving: the component body is character-identical to
 * the MobileShell version, and MobileShell now imports it and renders it in the
 * exact same position in its right-hand cluster.
 *
 * The `--mob-*` custom properties it uses are declared on `:root` (styles.css),
 * not scoped to the shell, so it themes correctly on any mobile surface.
 */
export function MobileAccountMenu() {
  const { user, logout } = useAuth();
  const { tier, isTrialActive, isTrialExpired, daysLeftInTrial, status: subscription } = useSubscription();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  // ★★ EVERY HOOK IN THIS COMPONENT MUST SIT ABOVE `if (!user) return null`.
  //
  // `linkOpen` used to be declared BELOW that early return, which made the
  // signed-out render call one fewer hook than the signed-in one. That is only
  // safe if a mounted instance never crosses the boundary — and on `/browse` it
  // does, on every visit by a RETURNING student: Firebase restores a persisted
  // session from IndexedDB asynchronously, so the first paint has `user === null`
  // and a later render of the SAME instance has a user. React threw #310
  // ("Rendered more hooks than during the previous render") and the page
  // error-paged after rendering for a moment.
  //
  // A student with cleared site data never crossed it — they are signed out, and
  // after signing in they NAVIGATE here, mounting fresh with the user already
  // present. That is why clearing site data "fixed" it and why 1082 green tests
  // never saw it: every one of them starts from clean state.
  //
  // Pinned by MobileAccountMenu.persistedSession.test.tsx, which drives the
  // null → user transition through the real AuthProvider.
  const [linkOpen, setLinkOpen] = useState(false);
  // SETTINGS-1: hook sits ABOVE the early return for the same #310 reason as `linkOpen`.
  const [settingsOpen, setSettingsOpen] = useState(false);
  // SETTINGS-USAGE-1: which section a door request asked for, and where focus returns on close.
  const [settingsSection, setSettingsSection] = useState<SettingsSection | undefined>(undefined);
  const settingsOpenerRef = useRef<HTMLElement | null>(null);
  // Evaluated at CLOSE time: the element that asked if it is still on the page, else the avatar.
  const settingsReturnRef = useRef({
    get current(): HTMLElement | null {
      const el = settingsOpenerRef.current;
      return el && el.isConnected ? el : avatarRef.current;
    },
  }).current;
  const avatarRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // NAV-PRICING-1 — the "new" dot: a graded paper this student has not yet seen on Me (lib/nav/meSeen.ts: the newest
  // device-local graded record is later than their last visit to Me). Re-read on every route change; being on /me
  // marks everything seen. Sits ABOVE the early return (hook order, see the #310 note above).
  const [unseenGraded, setUnseenGraded] = useState(false);
  const uidForDot = user?.uid || "";
  const onMe = location.pathname === "/me";
  useEffect(() => {
    if (!uidForDot) {
      setUnseenGraded(false);
      return;
    }
    if (onMe) markMeSeen(uidForDot);
    setUnseenGraded(onMe ? false : hasUnseenGradedPaper(uidForDot));
  }, [uidForDot, onMe, location.pathname]);

  // SETTINGS-USAGE-1: a page asked for Settings ("See usage", an old /me#usage link) through the
  // eager door. Signed out there is no Settings window, so the request is ignored.
  const signedIn = !!user;
  useEffect(() => {
    if (!signedIn) return;
    return subscribeSettingsRequest((req) => {
      settingsOpenerRef.current = req.opener;
      setSettingsSection(req.section);
      setLinkOpen(false); // one modal at a time
      setOpen(false);
      setSettingsOpen(true);
    });
  }, [signedIn]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [open]);

  if (!user) return null;

  const initials = (user.displayName || user.email || "S").charAt(0).toUpperCase();
  const identityLabel = user.displayName || user.email || "Student";
  const identitySubLabel = user.email || user.phoneNumber || "Signed in account";
  const returnTo = `${location.pathname}${location.search}${location.hash}`;
  const manageSubscriptionUrl = `/pricing?source=account-menu&returnTo=${encodeURIComponent(returnTo)}`;
  const status = deriveAccountStatus({
    tier,
    isTrialActive,
    isTrialExpired,
    daysLeftInTrial,
    plan: subscription?.plan,
    passEnd: subscription?.passEnd,
  });

  const handleLogout = async () => {
    setOpen(false);
    navigate("/", { replace: true });
    await logout();
  };

  const goManage = () => {
    setOpen(false);
    navigate(manageSubscriptionUrl);
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      {/* Expired-trial CTA — kept in the header (not buried in the dropdown) so it
          stays as discoverable as the desktop status pill. */}
      {/* C12 review M2: no Class 10 "Choose plan" (-> /pricing) on Class 12 pages; Class 12 pricing is not set. */}
      {status.isActionable && !isClass12Route(location.pathname) && (
        <button
          type="button"
          onClick={goManage}
          style={{
            border: `1px solid ${status.border}`,
            background: status.bg,
            color: status.color,
            borderRadius: 999,
            padding: "5px 10px",
            fontWeight: 700,
            fontSize: "0.72rem",
            cursor: "pointer",
            whiteSpace: "nowrap",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          Choose plan
        </button>
      )}

      <div ref={menuRef} style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <button
          type="button"
          ref={avatarRef}
          onClick={() => setOpen((v) => !v)}
          title={identityLabel}
          aria-label="Open account menu"
          aria-haspopup="menu"
          aria-expanded={open}
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--lt-green-fill, #257e55), var(--lt-green-fill, #257e55))",
            display: "grid",
            placeItems: "center",
            color: "#fff",
            fontWeight: 700,
            fontSize: 14,
            border: "none",
            cursor: "pointer",
            padding: 0,
            flexShrink: 0,
            WebkitTapHighlightColor: "transparent",
          }}
        >
          {initials}
        </button>
        {unseenGraded && (
          <span
            data-testid="me-new-dot"
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -1,
              right: -1,
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "hsl(0, 78%, 55%)",
              border: "2px solid var(--mob-card)",
              pointerEvents: "none",
            }}
          />
        )}

        {open && (
          <div
            role="menu"
            aria-label="Account menu"
            style={{
              position: "absolute",
              right: 0,
              top: 42,
              width: 256,
              maxWidth: "calc(100vw - 32px)",
              background: "var(--mob-card)",
              border: "1px solid var(--mob-card-border)",
              borderRadius: 12,
              boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
              padding: 12,
              zIndex: 50,
            }}
          >
            {/* NAV-PRICING-1 — the phone bar's 5th slot is Pricing for most students, so Me / Progress is the FIRST
                row of this menu, clearly a destination (not buried under the identity block). */}
            <button
              type="button"
              role="menuitem"
              data-testid="menu-me-progress"
              onClick={() => {
                setOpen(false);
                navigate("/me");
              }}
              style={{
                ...menuItemStyle("var(--mob-fg)", 700),
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
                border: "1px solid var(--mob-card-border)",
              }}
            >
              <span>Progress & results</span>
              {unseenGraded && (
                <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: "hsl(0, 78%, 55%)", borderRadius: 999, padding: "2px 8px" }}>
                  New
                </span>
              )}
            </button>
            <div style={{ padding: "4px 4px 10px", borderBottom: "1px solid var(--mob-card-border)" }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "var(--mob-fg)", overflowWrap: "anywhere" }}>
                {identityLabel}
              </div>
              <div style={{ marginTop: 3, fontSize: 12, color: "var(--mob-fg-muted)", overflowWrap: "anywhere" }}>
                {identitySubLabel}
              </div>
              <button
                type="button"
                onClick={status.isActionable && !isClass12Route(location.pathname) ? goManage : undefined}
                aria-disabled={!status.isActionable || isClass12Route(location.pathname)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  marginTop: 10,
                  border: `1px solid ${status.border}`,
                  background: status.bg,
                  color: status.color,
                  borderRadius: 8,
                  padding: "8px 10px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: status.isActionable ? "pointer" : "default",
                }}
              >
                <div>{status.label}</div>
                <div style={{ marginTop: 2, fontWeight: 500, color: "var(--mob-fg-muted)" }}>
                  {status.detail}
                </div>
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingTop: 10 }}>
              {/* PACKS-ENTRY-1 (d) — only for a student who owns a pack. */}
              {open && (
                <PacksEntry kind="account-row" uid={user.uid} onDone={() => setOpen(false)} />
              )}
              {/* SETTINGS-1: pass, sign-in methods, mascots and "Your data" live in ONE
                  Settings window, identical on phone and desktop. Closes the dropdown
                  first so the modal is not rendered under an open menu. */}
              {/* C12-NAV-SWITCH-1: the Class 10 bottom bar is full, so the way over is here; on Class 12 pages the bar's own
                  "Class 10" tab does that job, so no row there. */}
              {!isClass12Route(location.pathname) && (
                <button
                  type="button"
                  role="menuitem"
                  data-testid="menu-switch-class-12"
                  onClick={() => {
                    setOpen(false);
                    navigate("/class-12");
                  }}
                  style={menuItemStyle("var(--mob-fg)", 600)}
                >
                  Switch to Class 12
                </button>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  settingsOpenerRef.current = null;
                  setSettingsSection(undefined);
                  setSettingsOpen(true);
                }}
                style={menuItemStyle("var(--mob-fg)", 600)}
              >
                Settings
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                style={menuItemStyle("hsl(0, 72%, 55%)", 700)}
              >
                Log out
              </button>
              {/* Quiet legal row — a secondary link row subordinate to Log out, not
                  menuitem buttons. Reachable policies for a data-collecting product. */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "2px 12px",
                  marginTop: 4,
                  paddingTop: 8,
                  borderTop: "1px dashed var(--mob-card-border)",
                }}
              >
                {LEGAL_LINKS.map(({ label, slug }) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(`/legal/${slug}`);
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.textDecoration = "underline";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.textDecoration = "none";
                    }}
                    style={legalLinkStyle}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {settingsOpen && (
        <SettingsModalSlot
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          onOpenSignInMethods={() => {
            setSettingsOpen(false);
            setLinkOpen(true);
          }}
          returnFocusRef={settingsReturnRef}
          section={settingsSection}
        />
      )}
      <LinkSignInMethodModal open={linkOpen} onClose={() => setLinkOpen(false)} />
    </div>
  );
}

const LEGAL_LINKS = [
  { label: "Privacy", slug: "privacy" },
  { label: "Terms", slug: "terms" },
  { label: "Cancellation Policy", slug: "refund" },
] as const;

const legalLinkStyle: CSSProperties = {
  background: "transparent",
  border: "none",
  padding: "2px 0",
  fontSize: 11.5,
  fontWeight: 500,
  color: "hsl(220,12%,58%)",
  cursor: "pointer",
  textDecoration: "none",
  WebkitTapHighlightColor: "transparent",
};

function menuItemStyle(color: string, fontWeight: number): CSSProperties {
  return {
    textAlign: "left",
    background: "transparent",
    border: "none",
    borderRadius: 6,
    padding: "9px 8px",
    minHeight: 44,
    display: "flex",
    alignItems: "center",
    boxSizing: "border-box",
    color,
    fontWeight,
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
  };
}
