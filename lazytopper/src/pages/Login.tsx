import { type CSSProperties, type FormEvent, lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth, type AuthUser } from "../context/AuthContext";
import { useSubscription } from "../hooks/useSubscription";
import { trackNamedEvent, trackPostSignupLanding } from "../analytics/analytics";
import {
  authErrorCode,
  describeAuthError,
  GOOGLE_POPUP_TIMEOUT_CODE,
  GOOGLE_REDIRECT_NO_RESULT_CODE,
  GOOGLE_POPUP_TIMEOUT_MS,
  trackLoginAttempt,
  trackLoginError,
  trackLoginSuccess,
  withTimeout,
  currentGooglePopupMayHang,
  currentIsAndroidInstalledApp,
  isPhoneClient,
  shouldRescueToPhone,
  describePhoneError,
  isGoogleCancel,
  type LoginMethod,
} from "../utils/authSignal";
import OfferStrip from "../components/auth/OfferStrip";
import SigningInScreen from "../components/auth/SigningInScreen";
import { isSafeInternalPath } from "../utils/safeInternalPath";
import { isClass12Route } from "../lib/nav/class12Route";
import { safeSigninRedirect, withSigninRedirect } from "../services/freeCheckClient";
import { chromeSigninHandoffUrl, currentIsAndroidInAppBrowser } from "../utils/inAppBrowserLinks";
import { handoffSourceParams } from "../analytics/visitSource";
import { createLoginAbandonTracker, type LoginAbandonTracker } from "../utils/loginAbandon";
import { isPayAutoAccountClientEnabled } from "../services/checkoutWhoFlag";
import { sendVerificationToCurrentUser } from "../components/auth/EmailVerifyReminder";
import { trackUxEvent } from "../services/uxTelemetry";
import { creditPendingReferral } from "../services/referralService";
import { prewarmPopupRedirectResolver } from "../services/firebaseClient";
import { NEW_ACCOUNT_LANDING_PATH, newAccountGoesHome, takeNewAccountLanding } from "../services/newAccountLanding";
import { CLASS12_HOME, class12HomeHints, currentLoginFraming, postAuthTargetFor, readCachedClass, recordPostSignupLandingLater } from "../services/studentClass"; // C12-SIGNUP-FLOW-1
import { BRAND_MARK_SRC } from "../config/brandMark";
import { inAppSigninNote } from "../components/auth/inAppSigninCopy";
import "../components/auth/inAppSigninBanner.css";
import { isEmailCodeSigninClientEnabled } from "../services/emailCodeFlag";
import { normaliseTypedIndianMobile, TYPED_MOBILE_MAX_LENGTH } from "../utils/indianMobileInput";
import {
  chooseGoogleFlow,
  clearSigninIntent,
  currentAuthDomainIsThisHost,
  currentGoogleSigninMode,
  hasRedirectOptIn,
  noteRedirectOptIn,
  readSigninIntent,
  peekRedirectOutcome,
  resetRedirectOutcome,
  saveSigninIntent,
  subscribeRedirectOutcome,
  type GoogleFlow,
  type SigninIntent,
} from "../services/signinIntent";
// PAPER-UPLOAD-24-1 (PERF-3 headroom, entry chunk): the verify-your-email gate shows only after an email sign-up, so it loads then,
// in its own chunk (as EmailLinkFinish does) - off the first load of every page.
const VerifyEmailGate = lazy(() => import("../components/auth/VerifyEmailGate"));

/** GOOGLE-REDIRECT-1 — how long the page waits for the redirect result before giving the buttons back. */
export const REDIRECT_RESULT_WAIT_MS = 20_000;
/** GOOGLE-NEW-ACCOUNT-1 — the longest a signed-in student waits for the redirect result (normally a few ms). */
export const REDIRECT_MARK_WAIT_MS = 1_500;
/**
 * GOOGLE-REDIRECT-1 — if the page is somehow still here this long after signInWithRedirect was
 * called, the buttons come back (the intent is kept: the navigation may still be on its way).
 */
export const REDIRECT_START_GUARD_MS = 10_000;

// INAPP-SIGNIN-1 — the note lives in this lazy chunk. SPEED-SITE-1-fu2: its words and CSS are also imported here,
// for the invisible slot that keeps its size while the chunk loads (CLS 0.062 in a WebView at 1280 px).
const InAppSignin = lazy(() => import("../components/auth/InAppSigninBanner"));

/** SPEED-SITE-1-fu2 — the in-app note's exact box, invisible and inert; null outside an in-app browser. */
function InAppSigninSlot() {
  const note = inAppSigninNote();
  if (!note) return null;
  return (
    <div className="lt-inapp lt-inapp-banner lt-inapp--slot" aria-hidden="true" data-testid="inapp-signin-slot">
      <p className="lt-inapp-text">{note.text}</p>
    </div>
  );
}

type LocationState = {
  from?: string;
  /** PAY-PHONE-1 - the 10 digits a guest just paid with (router state only, never a URL): open the phone step with them. */
  guestPayPhone?: string;
  /** PAY-PHONE-1 - "Sign in with phone first" from the pay sheet: open the phone step. */
  phoneFirst?: boolean;
  /** GUEST-SIGNIN-RETURNING-1 - "this number already has an account": open the phone step on "Already have an account". */
  guestPayExisting?: true;
};

/** PAY-PHONE-1 - a valid 10-digit Indian mobile from router state, else "". Never read from the URL. */
export function guestPayDigitsFrom(state: unknown): string {
  const v = state && typeof state === "object" ? (state as LocationState).guestPayPhone : undefined;
  return typeof v === "string" && /^[6-9][0-9]{9}$/.test(v) ? v : "";
}

/** PAY-ACCOUNT-1 - the passwordless email-link finish step (lazy: never in the entry chunk). */
const EmailLinkFinish = lazy(() => import("../components/checkoutWho/EmailLinkFinish"));
/** EMAIL-CODE-1 - "Sign in with email code" (lazy and self-gating on VITE_EMAIL_CODE_SIGNIN_ENABLED: renders nothing while off). */
const EmailCodeDoor = lazy(() => import("../components/auth/EmailCodeDoor"));

/** SPEED-SITE-1d — EmailCodeDoor's button, invisible and inert: the same box, so its arrival moves nothing. */
function EmailCodeDoorSlot() {
  return (
    <div className="lt-method lt-method--slot" aria-hidden="true" data-testid="lt-email-code-door-slot">
      <span className="lt-method-icon">
        <svg viewBox="0 0 24 24" width="18" height="18" />
      </span>
      Sign in with email code
    </div>
  );
}
/** CODE-WHERE-1 - "We've sent a code by SMS to +91 98•••••210. Wrong number? Change it" (lazy: kept out of the entry chunk). */
const CodeSentTo = lazy(() => import("../components/auth/CodeSentTo"));

/**
 * PAY-ACCOUNT-1 - this visit is the return from a passwordless sign-in link (`?finish=link` + Firebase's one-time code),
 * while the pay-first switch is on. Only markers are read from the URL; never an email.
 */
export function isEmailLinkFinish(search: URLSearchParams): boolean {
  return isPayAutoAccountClientEnabled() && search.get("finish") === "link" && search.get("mode") === "signIn" && search.has("oobCode");
}

/**
 * SIGNIN-FLASH-1 (review of #1521) — a post-sign-in target must be a safe internal path that is
 * NOT the door itself (`/login`, `/login/…`, `/login?…`). Navigating a signed-in student to /login
 * keeps this page mounted, which would strand the return-from-Google "Signing you in…" screen.
 */
export function isUsableSigninTarget(path: string | null | undefined): path is string {
  return isSafeInternalPath(path) && !/^\/login(?:[/?#]|$)/i.test(path.trim());
}

/** TRIAL-CTA-1 — how long the trial-intent step waits for hydration before moving on. */
export const TRIAL_INTENT_HYDRATION_WAIT_MS = 8000;

const LOGIN_CSS = `
  .lt-login-page,
  .lt-login-page * {
    box-sizing: border-box;
  }

  html:has(.lt-login-page),
  body:has(.lt-login-page),
  #root:has(.lt-login-page),
  #root > div:has(.lt-login-page) {
    background: var(--lt-login-bg);
  }

  #root > div:has(.lt-login-page) {
    padding-bottom: 0 !important;
  }

  #root:has(.lt-login-page) > div[style*="position: fixed"][style*="bottom: 0px"] {
    display: none !important;
  }

  .lt-login-page {
    --lt-navy: #071a3d;
    --lt-navy-2: #092858;
    --lt-green: #16b96a;
    --lt-green-dark: #0b8f50;
    --lt-ink: #071a3d;
    --lt-muted: #49627f;
    --lt-soft: #f6fbff;
    --lt-line: rgba(7, 26, 61, 0.12);
    --lt-card: rgba(255, 255, 255, 0.94);
    --lt-login-bg: #f7fbff;

    min-height: 100vh;
    width: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(460px, 0.95fr);
    overflow-x: hidden;
    color: var(--lt-ink);
    font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background:
      radial-gradient(circle at 71% 21%, rgba(22, 185, 106, 0.12) 0, rgba(22, 185, 106, 0) 24%),
      radial-gradient(circle at 18% 26%, rgba(125, 220, 255, 0.20) 0, rgba(125, 220, 255, 0) 23%),
      linear-gradient(180deg, #fbfdff 0%, #f6fbff 62%, #eef7ff 100%);
  }

  .lt-login-page[data-login-theme="dark"] {
    --lt-ink: #f8fafc;
    --lt-muted: #b8c6d8;
    --lt-soft: #0b203a;
    --lt-card: rgba(10, 31, 55, 0.92);
    --lt-line: rgba(255, 255, 255, 0.14);
    --lt-login-bg: #051733;
    background:
      radial-gradient(circle at 71% 21%, rgba(22, 185, 106, 0.12) 0, rgba(22, 185, 106, 0) 24%),
      linear-gradient(180deg, #071a3d 0%, #051733 100%);
  }

  .lt-login-brand-panel {
    position: relative;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 44px;
    padding: 42px 56px 36px;
    overflow: hidden;
    color: #f8fafc;
    background:
      radial-gradient(circle at 22% 24%, rgba(53, 242, 160, 0.18) 0, rgba(53, 242, 160, 0) 22%),
      radial-gradient(circle at 82% 33%, rgba(125, 220, 255, 0.18) 0, rgba(125, 220, 255, 0) 24%),
      linear-gradient(145deg, #082958 0%, #071a3d 54%, #051733 100%);
  }

  .lt-login-brand-panel:after {
    content: "";
    position: absolute;
    left: 56px;
    right: 56px;
    bottom: 118px;
    height: 1px;
    background: linear-gradient(90deg, rgba(53, 242, 160, 0), rgba(53, 242, 160, 0.55), rgba(125, 220, 255, 0));
    opacity: 0.72;
  }

  .lt-login-home-link,
  .lt-login-mobile-brand,
  .lt-login-back-link {
    text-decoration: none;
  }

  .lt-login-home-link {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 12px;
    align-self: flex-start;
    color: #f8fafc;
  }

  .lt-login-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border-radius: 12px;
    background: var(--lt-green);
    color: #06281b;
    font-weight: 900;
    box-shadow: 0 18px 38px rgba(22, 185, 106, 0.28);
  }

  .lt-login-wordmark {
    font-family: "Fraunces", "Fraunces Fallback", Georgia, serif;
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: 0;
  }

  .lt-login-promise {
    position: relative;
    z-index: 1;
    max-width: 610px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .lt-login-kicker {
    display: inline-flex;
    width: fit-content;
    align-items: center;
    gap: 8px;
    min-height: 30px;
    padding: 0 12px;
    border-radius: 999px;
    color: #dffff0;
    background: rgba(22, 185, 106, 0.13);
    border: 1px solid rgba(53, 242, 160, 0.24);
    font-size: 0.75rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .lt-login-title {
    margin: 0;
    color: #ffffff;
    font-family: "Fraunces", "Fraunces Fallback", Georgia, serif;
    font-size: 3.7rem;
    line-height: 1.02;
    font-weight: 700;
    letter-spacing: 0;
    max-width: 650px;
  }

  .lt-login-lede {
    max-width: 560px;
    margin: 0;
    color: #d8e4ef;
    font-size: 1.02rem;
    line-height: 1.6;
    font-weight: 500;
  }

  .lt-login-benefits {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    max-width: 580px;
    margin-top: 8px;
  }

  .lt-login-benefit {
    min-height: 54px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.13);
    background: rgba(255, 255, 255, 0.08);
    color: #edf7ff;
    font-size: 0.84rem;
    font-weight: 800;
    line-height: 1.25;
  }

  .lt-login-benefit-dot {
    width: 10px;
    height: 10px;
    flex: 0 0 auto;
    border-radius: 999px;
    background: var(--lt-green);
    box-shadow: 0 0 0 5px rgba(22, 185, 106, 0.14);
  }

  .lt-login-auth-panel {
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 34px 48px;
  }

  .lt-login-gate {
    width: 100%;
    max-width: 470px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .lt-login-mobile-brand {
    display: none;
    align-items: center;
    gap: 10px;
    align-self: flex-start;
    color: var(--lt-ink);
  }

  .lt-login-mobile-brand-sub {
    display: block;
    margin-top: 2px;
    color: var(--lt-muted);
    font-size: 0.78rem;
    font-weight: 700;
  }

  .lt-login-prompt {
    display: flex;
    flex-direction: column;
    gap: 9px;
  }

  .lt-login-reason-chip {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    min-height: 30px;
    padding: 0 11px;
    border-radius: 999px;
    color: var(--lt-green-dark);
    background: rgba(22, 185, 106, 0.12);
    border: 1px solid rgba(22, 185, 106, 0.24);
    font-size: 0.72rem;
    font-weight: 900;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .lt-login-heading {
    margin: 0;
    color: var(--lt-ink);
    font-family: "Fraunces", "Fraunces Fallback", Georgia, serif;
    font-size: 2rem;
    line-height: 1.15;
    font-weight: 800;
    letter-spacing: 0;
  }

  .lt-login-subcopy {
    margin: 0;
    color: var(--lt-muted);
    font-size: 0.96rem;
    line-height: 1.55;
    font-weight: 500;
  }

  .lt-login-frame {
    width: 100%;
    padding: 22px;
    border-radius: 18px;
    border: 1px solid var(--lt-line);
    background: var(--lt-card);
    box-shadow: 0 24px 80px rgba(7, 26, 61, 0.12);
    backdrop-filter: blur(18px);
  }

  /* ── ONE DOOR: the step heading inside the frame ───────────────────────
     Every step (choose / email / phone / verify) leads with the same two
     elements, so the frame's vertical rhythm never jumps as the student
     moves between them. */
  .lt-login-stephead {
    margin: 0 0 4px;
    color: var(--lt-ink);
    font-family: "Fraunces", "Fraunces Fallback", Georgia, serif;
    font-size: 1.32rem;
    line-height: 1.2;
    font-weight: 800;
  }

  .lt-login-stepsub {
    margin: 0 0 16px;
    color: var(--lt-muted);
    font-size: 0.87rem;
    line-height: 1.5;
    font-weight: 600;
  }

  /* ★ GOOGLE CARRIES PRIMARY WEIGHT among the three methods. It is the fastest
     path and most CBSE students already hold a Gmail account, so three visually
     identical outline buttons made every student choose where one choice is
     clearly better.

     ⚠ DELIBERATELY NOT A FILLED BUTTON. A filled control here would compete
     with the navy submit on the email step, and the page would then have two
     things claiming to be the primary action. A green-tinted border plus a
     stronger shadow is enough to lead without shouting — the background stays
     white, which Google's brand guidance requires anyway. */
  .lt-google {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 11px;
    background: #ffffff;
    border: 1.5px solid rgba(22, 185, 106, 0.55);
    border-radius: 12px;
    padding: 13px;
    box-shadow: 0 4px 14px rgba(22, 185, 106, 0.16);
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--lt-ink);
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s, box-shadow 0.15s;
  }

  .lt-google:hover {
    border-color: var(--lt-green);
    box-shadow: 0 6px 18px rgba(22, 185, 106, 0.24);
  }


  .lt-google:hover:not(:disabled) {
    border-color: #bcc9dc;
    background: #fafcff;
  }

  .lt-google:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  /* PRE-EXISTING dark-theme defect, same class as the .lt-field one below and
     worse, because this is the PRIMARY action: the button keeps a hard white
     background while its label inherits color: var(--lt-ink), which the dark
     block redefines to #f8fafc — white text on a white button. Measured at
     rgb(248,250,252) on rgb(255,255,255). The background STAYS white on
     purpose (Google's brand guidance for the sign-in button); it is the INK
     that has to be pinned dark rather than inherited. */
  /* ⚠ ONE RULE, BOTH CONCERNS — deliberately not a second block.
     A separate dark .lt-google rule added later in the file for the green lift
     SHADOWED this one for Login.oneDoor.test.tsx, whose ruleBody() helper
     resolves a selector with src.indexOf(...) and reads only the FIRST match.
     The suite went red naming the wrong cause: the pinned color #071a3d was
     still present, just no longer first. Source-scanning tests make duplicate
     selectors a correctness problem, not a style one.

     ⚠ AND NO BACKTICKS IN THIS BLOCK — the stylesheet is a template literal, so
     one ends the string. This comment contained three on its first draft and
     took the whole file down with a transform error. Second time this lane. */
  .lt-login-page[data-login-theme="dark"] .lt-google {
    color: #071a3d;
    border-color: rgba(53, 242, 160, 0.6);
    box-shadow: 0 4px 16px rgba(53, 242, 160, 0.2);
  }

  /* The phone and email doors. Now deliberately LIGHTER than the Google button
     — see the Google rule above: Google is the fastest path for this audience
     and three identical outlines made every student choose where one choice is
     clearly better. They keep the plain outline treatment they always had; it
     is Google that gained weight, not these that lost it. Formerly identical to
     them, because the student's right answer depends only on which account
     they already have. */
  .lt-method {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 11px;
    margin-top: 9px;
    background: #ffffff;
    border: 1px solid #dbe3ee;
    border-radius: 12px;
    padding: 13px;
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--lt-ink);
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
  }

  /* SPEED-SITE-1d - EmailCodeDoorSlot: holds the email-code door's place while its chunk loads. */
  .lt-method--slot {
    visibility: hidden;
    pointer-events: none;
  }

  .lt-method:hover:not(:disabled) {
    border-color: rgba(22, 185, 106, 0.45);
    background: rgba(22, 185, 106, 0.06);
  }

  .lt-method:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .lt-login-page[data-login-theme="dark"] .lt-method {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.16);
    color: #f8fafc;
  }

  /* SIGNIN-RESCUE-1 - on phones the phone-number door leads (filled) and Google is the secondary. */
  .lt-method--primary {
    margin-top: 0;
    background: var(--lt-green);
    border-color: var(--lt-green);
    color: #071a3d;
    box-shadow: 0 4px 14px rgba(22, 185, 106, 0.22);
  }

  .lt-method--primary:hover:not(:disabled) {
    background: var(--lt-green);
    border-color: var(--lt-green);
    filter: brightness(1.05);
  }

  .lt-method--primary .lt-method-icon {
    color: #071a3d;
  }

  .lt-login-page[data-login-theme="dark"] .lt-method--primary {
    background: var(--lt-green);
    border-color: var(--lt-green);
    color: #071a3d;
  }

  .lt-google--secondary {
    margin-top: 9px;
    border-width: 1px;
    border-color: #dbe3ee;
    box-shadow: none;
  }

  /* LOGIN-FIX-1 — the Android in-app "Open in Chrome to continue with Google" link wears the
     Google button's shape. A link, so the underline goes and the label may wrap at 360 px. */
  .lt-google--chrome {
    text-decoration: none;
    text-align: center;
    line-height: 1.3;
  }

  .lt-method-icon {
    display: inline-flex;
    width: 18px;
    height: 18px;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    color: var(--lt-muted);
  }

  .lt-gmark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    flex: 0 0 auto;
  }

  .lt-onetap {
    margin: 8px 0 0;
    font-size: 0.78rem;
    color: var(--lt-muted);
    text-align: center;
  }

  .lt-or {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 18px 0 16px;
    color: rgba(7, 26, 61, 0.4);
    font-size: 0.8rem;
    font-weight: 700;
  }

  .lt-or:before,
  .lt-or:after {
    content: "";
    height: 1px;
    flex: 1;
    background: var(--lt-line);
  }

  /* "<- All sign-in options" — the way back out of a chosen method. */
  .lt-login-backstep {
    display: inline-flex;
    align-items: center;
    border: 0;
    background: transparent;
    padding: 0;
    margin: 0 0 12px;
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--lt-muted);
    cursor: pointer;
  }

  .lt-login-backstep:hover:not(:disabled) {
    color: var(--lt-ink);
  }

  /* The linking warning. Deliberately NEUTRAL grey, not error-red and not the
     green notice treatment: it is neither a mistake the student has made nor
     good news, it is a fact about how accounts work that they need before
     choosing. Red here would read as "you have done something wrong" on a
     screen where they have not yet done anything. */
  /* ★ A FOOTNOTE, NOT A PANEL — and not one word of the copy changes.
     Filled, bordered and 600-weight, four dense lines of it OUTWEIGHED the
     three outline method buttons directly above it: guidance was louder than
     the actions. The copy is doing prevention work — until AUTH-1 ships the
     other link direction it is the only thing standing between a student and an
     unrecoverable split account — so the WEIGHT comes down, never the content.
     A green left rule on transparent ground keeps it findable without
     competing. */
  .lt-login-linkwarn {
    margin: 14px 0 0;
    padding: 1px 0 1px 12px;
    border: 0;
    border-left: 2px solid var(--lt-green);
    border-radius: 0;
    background: transparent;
    color: var(--lt-muted);
    font-size: 0.76rem;
    line-height: 1.55;
    font-weight: 500;
  }

  .lt-login-page[data-login-theme="dark"] .lt-login-linkwarn {
    background: transparent;
    border-left-color: #35f2a0;
    color: rgba(248, 250, 252, 0.72);
  }

  .lt-login-linkwarn b {
    color: var(--lt-ink);
    font-weight: 700;
  }

  .lt-login-page[data-login-theme="dark"] .lt-login-linkwarn b {
    color: #f8fafc;
  }

  .lt-field-label {
    display: block;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--lt-ink);
    margin: 0 0 7px;
  }

  .lt-field-label + .lt-field {
    margin-bottom: 12px;
  }

  /* Label row that carries a trailing action (e.g. "Forgot password?").
     Mirrors the plain-label spacing so the field below keeps its rhythm. */
  .lt-login-field-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
  }

  .lt-login-field-row + .lt-field {
    margin-bottom: 12px;
  }

  .lt-field {
    display: flex;
    align-items: center;
    border: 1px solid var(--lt-line);
    border-radius: 12px;
    background: #ffffff;
    overflow: hidden;
    transition: border-color 0.15s, box-shadow 0.15s;
  }

  .lt-field:focus-within {
    border-color: var(--lt-green);
    box-shadow: 0 0 0 3px rgba(22, 185, 106, 0.15);
  }

  .lt-prefix {
    padding: 0 12px;
    align-self: stretch;
    display: flex;
    align-items: center;
    font-size: 0.95rem;
    font-weight: 700;
    color: rgba(7, 26, 61, 0.6);
    background: #f6f9fd;
    border-right: 1px solid var(--lt-line);
  }

  .lt-field input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    padding: 13px 14px;
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 0.95rem;
    color: var(--lt-ink);
    background: transparent;
  }

  .lt-field input::placeholder {
    color: rgba(7, 26, 61, 0.35);
  }

  .lt-field input:disabled {
    color: rgba(7, 26, 61, 0.4);
    cursor: not-allowed;
  }

  /* ⚠ DARK-THEME LEGIBILITY — a PRE-EXISTING defect, found by screenshotting
     this page rather than by any assertion, and fixed here because this PR
     makes the email form a deliberate destination rather than a default pane.

     MEASURED, not guessed: with no dark override, .lt-field kept its hard
     background #ffffff while .lt-field input inherited color: var(--lt-ink),
     which the dark block redefines to #f8fafc. getComputedStyle reported
     rgb(248,250,252) text on rgb(255,255,255) — about 1.04:1, i.e. the student
     could not see what they were typing. The dark theme is what renders when no
     data-theme attribute is set, so this was the default. */
  .lt-login-page[data-login-theme="dark"] .lt-field {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.16);
  }

  .lt-login-page[data-login-theme="dark"] .lt-field input::placeholder {
    color: rgba(248, 250, 252, 0.42);
  }

  .lt-login-page[data-login-theme="dark"] .lt-field input:disabled {
    color: rgba(248, 250, 252, 0.45);
  }

  .lt-login-page[data-login-theme="dark"] .lt-prefix {
    background: rgba(255, 255, 255, 0.07);
    color: rgba(248, 250, 252, 0.72);
    border-right-color: rgba(255, 255, 255, 0.16);
  }

  .lt-login-error {
    margin: 2px 0 0;
    color: #c0362c;
    font-size: 0.82rem;
    font-weight: 600;
    line-height: 1.4;
  }

  .lt-login-note {
    margin: 2px 0 0;
    color: var(--lt-muted);
    font-size: 0.8rem;
    font-weight: 600;
    line-height: 1.4;
  }

  /* The self-declaration control. Two equal halves, no tab semantics — these
     change what the form DOES, they do not swap panels. */
  .lt-login-seg {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    padding: 5px;
    margin: 14px 0 4px;
    background: var(--lt-soft);
    border: 1px solid var(--lt-line);
    border-radius: 13px;
  }

  .lt-login-seg button {
    font: inherit;
    font-size: 0.9rem;
    font-weight: 700;
    padding: 11px 10px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--lt-muted);
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
  }

  /* ★★ PRODUCT GREEN, WITH NAVY INK — and the ink colour is the whole point.
     White on #16b96a measures 2.57:1. These labels are 0.9rem bold, which is
     nowhere near the 18.66px-bold large-text exemption, so 4.5:1 is the bar and
     white FAILS it. Navy #071a3d on the same green passes comfortably. Both
     figures were re-measured in a real browser by this lane's probe rather than
     taken on trust — see the report. */
  .lt-login-seg button[aria-pressed="true"] {
    background: var(--lt-green);
    border-color: var(--lt-green);
    color: var(--lt-ink);
    box-shadow: 0 2px 10px rgba(22, 185, 106, 0.28);
  }

  .lt-login-seg button:disabled {
    cursor: default;
  }

  /* Dark theme: the light-theme rule above hardcodes a white pill, and the ink
     that sits on it is near-white in dark — the 1.04:1 trap AUTH-3 fixed on the
     Google button and the input fields. Both halves are re-pinned here. */
  .lt-login-page[data-login-theme="dark"] .lt-login-seg {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.14);
  }

  .lt-login-page[data-login-theme="dark"] .lt-login-seg button {
    color: rgba(248, 250, 252, 0.72);
  }

  /* Dark pair — also green, not a grey pill. The brighter #35f2a0 is used
     because the dark ground makes the light-theme green read as muddy; navy ink
     still sits on it, so the same contrast argument holds. */
  .lt-login-page[data-login-theme="dark"] .lt-login-seg button[aria-pressed="true"] {
    background: #35f2a0;
    border-color: #35f2a0;
    color: #071a3d;
    box-shadow: 0 2px 10px rgba(53, 242, 160, 0.26);
  }

  /* A note that sits BETWEEN two fields has to carry the gap the form normally
     gets from the .lt-field-label + .lt-field margin-bottom. Plain
     .lt-login-note has no bottom margin and .lt-field-label has no top margin,
     so the next label renders butted straight against the note's last line — no
     breathing room at all, while every other label on the form has 12px.

     Found by a 390px screenshot in NAME-1 v1, where the name prompt's notice
     hit it; every assertion in the suite passed with it broken. v2 moved the
     name field but reintroduced the same adjacency (name hint, then the Email
     address label), so the rule is repurposed rather than deleted.

     Scoped to its own class rather than widening .lt-login-note, which the
     phone step also uses and whose rhythm is correct as it stands.

     ⚠ NO BACKTICKS IN THIS BLOCK. The whole stylesheet is a template literal,
     so a backtick in a CSS comment ends the string — it took the dev server
     down with a Babel parse error the moment it was introduced. */
  .lt-login-note.lt-login-note--between {
    margin: 4px 0 14px;
  }

  .lt-continue {
    width: 100%;
    margin-top: 16px;
    background: var(--lt-navy);
    color: #ffffff;
    border: 0;
    border-radius: 12px;
    padding: 14px;
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 0.98rem;
    font-weight: 800;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background 0.15s, transform 0.05s;
  }

  .lt-continue:hover:not(:disabled) {
    background: #0a2452;
  }

  .lt-continue:active:not(:disabled) {
    transform: scale(0.99);
  }

  .lt-continue:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  /* The CTA echoes the typed address, so it must survive a long one without
     pushing the arrow off the button. */
  .lt-continue-echo {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .lt-signup {
    text-align: center;
    margin: 14px 0 0;
    font-size: 0.86rem;
    color: var(--lt-muted);
  }

  .lt-signup a {
    color: var(--lt-ink);
    font-weight: 800;
    text-decoration: none;
  }

  .lt-signup a:hover {
    color: var(--lt-green-dark);
  }

  .lt-login-linkbtn {
    border: 0;
    background: transparent;
    padding: 0;
    font: inherit;
    color: var(--lt-ink);
    font-weight: 800;
    cursor: pointer;
  }

  .lt-login-linkbtn:hover:not(:disabled) {
    color: var(--lt-green-dark);
  }

  .lt-login-linkbtn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .lt-login-forgot {
    margin: 0 0 7px;
    font-size: 0.78rem;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 2px;
    white-space: nowrap;
  }

  /* "Reset my password", offered beside the wrong-password message. A
     SECONDARY button: the student's first instinct is usually to retype, so
     the primary action stays "try again". */
  .lt-login-reset-offer {
    width: 100%;
    margin-top: 10px;
    border: 1px solid var(--lt-line);
    border-radius: 12px;
    background: transparent;
    padding: 11px;
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 0.88rem;
    font-weight: 800;
    color: var(--lt-ink);
    cursor: pointer;
  }

  .lt-login-reset-offer:hover:not(:disabled) {
    border-color: rgba(22, 185, 106, 0.45);
    background: rgba(22, 185, 106, 0.06);
  }

  .lt-login-reset-lede {
    margin: 0 0 14px;
    color: var(--lt-muted);
    font-size: 0.86rem;
    line-height: 1.45;
    font-weight: 600;
  }

  .lt-login-reset-notice {
    display: flex;
    gap: 9px;
    align-items: flex-start;
    margin: 12px 0 0;
    padding: 11px 12px;
    border-radius: 12px;
    color: var(--lt-green-dark);
    background: rgba(22, 185, 106, 0.1);
    border: 1px solid rgba(22, 185, 106, 0.24);
    font-size: 0.84rem;
    line-height: 1.45;
    font-weight: 700;
  }

  .lt-login-page[data-login-theme="dark"] .lt-login-reset-notice {
    color: #b6f2d5;
  }

  .lt-login-reset-back {
    text-align: center;
    margin: 14px 0 0;
    font-size: 0.86rem;
    color: var(--lt-muted);
  }

  /* ── VERIFY-EMAIL GATE ─────────────────────────────────────────────────
     A neutral, expected step — NOT an error. It therefore borrows the offer
     strip's green-bordered treatment (the same one the reset confirmation
     uses) and leaves error-red for genuine input mistakes, which on this
     screen means only a bad address in "change it". */
  .lt-verify-heading {
    margin: 0 0 5px;
    color: var(--lt-ink);
    font-family: "Fraunces", "Fraunces Fallback", Georgia, serif;
    font-size: 1.32rem;
    line-height: 1.2;
    font-weight: 800;
  }

  .lt-verify-lede {
    margin: 0 0 12px;
    color: var(--lt-muted);
    font-size: 0.87rem;
    line-height: 1.5;
    font-weight: 600;
  }

  .lt-verify-address {
    margin: 0 0 12px;
    padding: 11px 12px;
    border-radius: 12px;
    border: 1px solid var(--lt-line);
    background: rgba(7, 26, 61, 0.04);
    color: var(--lt-ink);
    font-size: 0.92rem;
    font-weight: 800;
    overflow-wrap: anywhere;
  }

  .lt-login-page[data-login-theme="dark"] .lt-verify-address {
    background: rgba(255, 255, 255, 0.06);
  }

  .lt-verify-spam {
    display: flex;
    gap: 9px;
    align-items: flex-start;
    margin: 0;
    padding: 11px 12px;
    border-radius: 12px;
    color: var(--lt-green-dark);
    background: rgba(22, 185, 106, 0.1);
    border: 1px solid rgba(22, 185, 106, 0.24);
    font-size: 0.84rem;
    line-height: 1.45;
    font-weight: 700;
  }

  .lt-login-page[data-login-theme="dark"] .lt-verify-spam {
    color: #b6f2d5;
  }

  .lt-verify-notice {
    margin: 10px 0 0;
    color: var(--lt-muted);
    font-size: 0.82rem;
    line-height: 1.45;
    font-weight: 700;
  }

  .lt-verify-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 10px;
    margin-top: 14px;
    font-size: 0.82rem;
  }

  .lt-verify-change {
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid var(--lt-line);
  }

  .lt-verify-startover {
    text-align: center;
    margin: 14px 0 0;
    font-size: 0.82rem;
    color: var(--lt-muted);
  }

  /* ★ THE COLUMN NEEDS A FLOOR. Card, then guidance, then a lone back-link
     above dead space read as unfinished. With the consent line restored here
     (it belongs in the column the student is acting in), the two together
     compose a real footer — back-link left, consent right, one hairline rule
     above. That closes the void without adding ornament. */
  .lt-login-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-top: 4px;
    padding-top: 14px;
    border-top: 1px solid var(--lt-line);
    color: var(--lt-muted);
    font-size: 0.78rem;
    font-weight: 700;
  }

  .lt-login-page[data-login-theme="dark"] .lt-login-foot {
    border-top-color: rgba(255, 255, 255, 0.14);
  }

  .lt-login-back-link {
    color: var(--lt-muted);
    font-weight: 800;
    white-space: nowrap;
  }

  .lt-login-terms {
    text-align: right;
    line-height: 1.35;
  }

  .lt-login-terms a {
    color: var(--lt-ink);
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .lt-login-terms a:hover {
    color: var(--lt-green-dark);
  }

  @media (max-width: 1180px) {
    .lt-login-page {
      grid-template-columns: minmax(0, 0.95fr) minmax(430px, 1.05fr);
    }

    .lt-login-brand-panel {
      padding: 38px 40px 34px;
    }

    .lt-login-brand-panel:after {
      left: 40px;
      right: 40px;
    }

    .lt-login-title {
      font-size: 3.05rem;
    }

    .lt-login-auth-panel {
      padding: 36px 34px;
    }
  }

  @media (min-width: 1024px) and (max-height: 820px) {
    .lt-login-brand-panel {
      gap: 28px;
      padding-top: 30px;
      padding-bottom: 26px;
    }

    .lt-login-brand-panel:after {
      bottom: 92px;
    }

    .lt-login-promise {
      gap: 13px;
    }

    .lt-login-title {
      font-size: 3rem;
    }

    .lt-login-lede {
      font-size: 0.95rem;
      line-height: 1.48;
    }

    .lt-login-benefit {
      min-height: 44px;
      padding: 8px 11px;
      font-size: 0.8rem;
    }

    .lt-login-auth-panel {
      padding-top: 24px;
      padding-bottom: 24px;
    }

    .lt-login-gate {
      gap: 12px;
    }

    .lt-login-heading {
      font-size: 1.72rem;
    }

    .lt-login-subcopy {
      font-size: 0.9rem;
      line-height: 1.45;
    }

    .lt-login-frame {
      padding: 16px;
    }

  }

  @media (max-width: 1023px) {
    .lt-login-page {
      min-height: 100svh;
      display: flex;
      align-items: stretch;
      justify-content: center;
      padding: 20px;
      background:
        radial-gradient(circle at 18% 12%, rgba(125, 220, 255, 0.22) 0, rgba(125, 220, 255, 0) 28%),
        radial-gradient(circle at 86% 20%, rgba(22, 185, 106, 0.14) 0, rgba(22, 185, 106, 0) 28%),
        linear-gradient(180deg, #fbfdff 0%, #eef7ff 100%);
    }

    .lt-login-page[data-login-theme="dark"] {
      background: linear-gradient(180deg, #071a3d 0%, #051733 100%);
    }

    .lt-login-brand-panel {
      display: none;
    }

    .lt-login-auth-panel {
      width: 100%;
      padding: 0;
      align-items: center;
    }

    .lt-login-gate {
      max-width: 500px;
      gap: 16px;
      padding: 24px;
      border-radius: 20px;
      border: 1px solid var(--lt-line);
      background: var(--lt-card);
      box-shadow: 0 22px 70px rgba(7, 26, 61, 0.13);
      backdrop-filter: blur(18px);
    }

    .lt-login-mobile-brand {
      display: inline-flex;
    }

    .lt-login-heading {
      font-size: 1.55rem;
    }

    .lt-login-subcopy {
      font-size: 0.92rem;
    }

    .lt-login-frame {
      padding: 0;
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      backdrop-filter: none;
    }
  }

  @media (max-width: 520px) {
    .lt-login-page {
      padding: 14px;
    }

    .lt-login-gate {
      padding: 20px 16px;
      border-radius: 18px;
    }

    .lt-login-stephead {
      font-size: 1.2rem;
    }

    .lt-verify-heading {
      font-size: 1.2rem;
    }

    /* At 390px a wrapped two-line address inside a fixed-height button
       clipped the arrow. Let the row wrap instead of the label overflow. */
    .lt-continue {
      flex-wrap: wrap;
    }

    .lt-login-foot {
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 8px;
    }

    .lt-login-terms {
      text-align: center;
    }
  }
`;

/**
 * The ONE DOOR (`/login` and `/sign-up`).
 *
 * ── WHY ONE PAGE ──────────────────────────────────────────────────────────
 * Verified on trunk: for GOOGLE and PHONE, "sign in" and "sign up" already call
 * the identical function — `signInWithPopup` and `signInWithPhoneNumber` both
 * create the account when it does not exist. Only email/password had two
 * mutually exclusive halves. So the sign-in/sign-up tabs solved a
 * one-method-in-three problem by making EVERY student classify themselves, and
 * guessing wrong returned an error instead of the thing they came for.
 *
 * ── THE EMAIL FLOW IS INVERTED, AND THAT IS DELIBERATE ────────────────────
 * Firebase Email Enumeration Protection is ENABLED on this project:
 *   • `signInWithEmailAndPassword` returns the SAME error for wrong-password and
 *     no-such-account. Indistinguishable — sign-in cannot tell us which case we
 *     are in.
 *   • `createUserWithEmailAndPassword` still returns `auth/email-already-in-use`.
 *     Distinguishable — create CAN.
 * So we try sign-in, and on an ambiguous failure we try create. The create call
 * is the probe AND the commitment: there is no dry run.
 *
 * ⚠ There is deliberately NO "no account found — create one?" confirmation.
 * It would disclose non-existence and re-open by hand the exact leak the owner
 * enabled Enumeration Protection to close. Typos are mitigated instead by (a)
 * echoing the address in the CTA — "Continue as you@example.com" — and (b) the
 * blocking verification gate, which is the real protection.
 */

/**
 * The ONE neutral password-reset confirmation.
 *
 * ACCOUNT ENUMERATION: this exact string is rendered whether or not the address is
 * registered. Confirming that an account exists would let anyone probe the address of
 * a LazyTopper student, and these are minors' accounts. Never branch this copy on the
 * outcome of the reset call, and never add an "email not found" state.
 */
const RESET_NEUTRAL_NOTICE =
  "If an account exists for that email, we've sent a reset link. Check your inbox and spam.";

/**
 * Reset failures that may be shown as a DISTINCT message.
 *
 * Every one of these describes the REQUEST, not the account: a malformed address is a
 * property of the string the student typed, and a rate limit / network failure is a
 * property of the connection. None of them differ between a registered and an
 * unregistered address, so none of them leak existence.
 *
 * Everything else — `auth/user-not-found`, `auth/user-disabled`, the
 * `auth/invalid-credential` that Firebase's own email-enumeration protection returns,
 * and any code Firebase adds in future — falls through to RESET_NEUTRAL_NOTICE. The
 * fallback is deliberately the SAFE side: an unrecognised code can never become an
 * existence oracle.
 *
 * ⚠ THE SIGN-IN FORM NOW DISCLOSES MORE (it can say "that password doesn't match").
 * The RESET flow must NOT follow it. They are different trades: a login form has
 * always told you your password was wrong, and the student is holding the address
 * either way; a reset form is the one an outsider would use to probe a stranger.
 */
const RESET_SURFACEABLE_ERRORS: Record<string, string> = {
  "auth/invalid-email": "Enter a valid email address.",
  "auth/missing-email": "Enter your email address.",
  "auth/too-many-requests": "Too many requests. Please try again in a few minutes.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
};

/**
 * Sign-in failures that MAY fall through to a create attempt.
 *
 * ⚠ THIS SET IS LOAD-BEARING AND MUST STAY SMALL. Every code in it means "these
 * credentials did not match, and Enumeration Protection will not tell us why" —
 * the genuinely ambiguous case, and the only one where creating an account is
 * the right next move.
 *
 * Everything NOT in this set is a failure we can already explain: a malformed
 * address, a disabled account, a rate limit, a dead network. Falling through on
 * those would be actively harmful — `auth/too-many-requests` would answer a
 * throttle by firing a SECOND write call, and the others would replace an
 * accurate message with a confusing one.
 */
const AMBIGUOUS_SIGN_IN_CODES = new Set([
  // What Firebase returns for BOTH wrong-password and no-such-account once
  // Email Enumeration Protection is on. The REST API name is
  // INVALID_LOGIN_CREDENTIALS; the JS SDK surfaces it as invalid-credential.
  "auth/invalid-credential",
  "auth/invalid-login-credentials",
  // The pre-protection pair, still returned by older projects and the emulator.
  "auth/user-not-found",
  "auth/wrong-password",
]);

/**
 * The RETURNING path's failure message — and it must stay AMBIGUOUS.
 *
 * ⚠ IT DELIBERATELY DOES NOT SAY "that password is wrong". With Email
 * Enumeration Protection on, a wrong password and an address with no account
 * return the SAME code (see AMBIGUOUS_SIGN_IN_CODES), so naming the password as
 * the fault would assert that the account EXISTS — an existence oracle built by
 * hand out of copy, defeating the setting the project turned on.
 *
 * ★ It names the three things the student can actually do without claiming
 * which one applies: re-check, reset, or switch to creating an account. The
 * switch is the honest resolution of the ambiguity — if they are in fact new,
 * that is the tab that works, and nothing here had to tell them so.
 *
 * ⚠ ITS PREDECESSOR IS WORTH REMEMBERING. This replaces "That password doesn't
 * match. Try again, or reset it." — which was reachable ONLY after a create
 * attempt returned `email-already-in-use`, and that really did prove the account
 * existed. The returning branch no longer calls create, so the proof is gone.
 * Keeping the words while losing the proof is precisely the shape of defect this
 * repo has shipped before.
 */
const AMBIGUOUS_SIGN_IN_MESSAGE =
  "That email and password didn't match. Check them, reset your password, or " +
  'switch to "I\'m new here" to create an account.';

/**
 * The CREATE path's already-registered message.
 *
 * ⚠ THIS ONE DOES DISCLOSE, and it is inherent rather than chosen. Firebase
 * returns `auth/email-already-in-use` from `createUserWithEmailAndPassword`
 * whatever we do — Enumeration Protection covers sign-in, not create. EVERY
 * create path has this property, including the try-then-create this replaces,
 * so it is not a regression introduced by the redesign.
 *
 * ★ The copy therefore INVITES A SWITCH rather than announcing a finding: it
 * reports what the attempt did, hands over the two routes out, and never
 * phrases itself as an answer to "does this address have an account?".
 */
const EMAIL_TAKEN_MESSAGE =
  "That address is already registered here. Switch to \"Already have an " +
  'account" to sign in, or reset your password.';

/** C12-SIGNIN-1 - the same "already registered" outcome, in Class 12 context: says it plainly and hands over the sign-in action. */
const CLASS12_EXISTING_ACCOUNT_MESSAGE =
  "You already have a LazyTopper account \u2014 sign in to continue to Class 12.";

/** C12-SIGNIN-1 - how long the SMS code step waits before it offers the email route. */
const PHONE_CODE_STALL_MS = 30_000;

/** C12-SIGNIN-1 - reCAPTCHA failures (the puzzle stalling or erroring) count as a stalled code. */
function isRecaptchaFailure(err: unknown): boolean {
  const code = authErrorCode(err);
  const msg = err instanceof Error ? err.message : "";
  return /captcha/i.test(code) || /captcha/i.test(msg);
}

/**
 * Does this student have to verify their address before entering?
 *
 * ⚠ THE SCOPE IS NARROW ON PURPOSE — check each boundary, do not widen it:
 *   • GOOGLE — never blocked. Google has already proven the address, so the
 *     account arrives with `emailVerified: true`.
 *   • PHONE — never blocked. There is no email to verify and the OTP already
 *     proved possession. A phone account reports `emailVerified: false`, which
 *     is exactly why the presence of an ADDRESS and not the flag alone is half
 *     the test — keying on the flag by itself would strand every phone student
 *     on a screen asking them to check an inbox they never gave us.
 *   • RETURNING, ALREADY VERIFIED — never blocked; straight in, forever after.
 *   • NEW EMAIL/PASSWORD — blocked, once.
 *
 * ⚠⚠ WHY THIS READS `email` RATHER THAN `providerIds`, against the advice on
 * `AuthUser.providerIds` itself. Two reasons, and the first is binding:
 *
 *   1. A REPO-WIDE RULING FORBIDS IT. `LinkSignInMethodModal.test.tsx` scans
 *      every non-test file under `src/` and fails on ANY `providerIds` read
 *      outside the linking surfaces — the ruling being that linking is optional
 *      and must never gate a feature. `providerIds.includes("password")` here
 *      is not link-status gating in spirit, but the guard is textual and the
 *      ruling is the owner's. Weakening a doctrine guard to fit a feature is
 *      the wrong direction of fit.
 *   2. It is EQUIVALENT over every reachable state. The `providerIds` doc warns
 *      that `email`/`phoneNumber` describe the PROFILE rather than the
 *      credentials — true, and the case it has in mind is a phone account
 *      carrying a Google email. That account reports `emailVerified: true`, so
 *      the first clause already excludes it. The inverse — an address with no
 *      way to have verified it — needs an email credential added to a
 *      phone-first account, and NO SUCH PATH EXISTS: AuthContext imports
 *      `linkWithPhoneNumber` and nothing else, so linking runs one way only.
 *
 * → If an email-link path is ever built (the queued NAME+LINK lane), revisit
 *   this: a phone-first student who adds an unverified email would then start
 *   matching here, and would be right to.
 *
 * `emailVerified === false` (rather than `!== true`) is likewise deliberate: the
 * field is OPTIONAL on `AuthUser`, and an UNKNOWN value must not block. A local
 * session stored before the field existed, and every test factory that
 * hand-builds a user, both read `undefined` — neither should be stranded on a
 * verification screen for an account we know nothing about. The real path
 * always populates it, because `mapFirebaseUser` always does.
 */
export function needsEmailVerification(user: AuthUser | null | undefined): boolean {
  if (!user || user.isLocalSession) return false;
  return Boolean(user.email) && user.emailVerified === false;
}

type DoorStep = "choose" | "email" | "phone" | "verify";

export type AuthDoorProps = {
  /**
   * Which door the student came through. Both render the same three methods —
   * the intent only changes the framing copy and WHEN the email form collects
   * a name: `"create"` asks up front, `"signin"` asks only at the moment the
   * flow is about to create (see `nameRequested`).
   *
   * ⚠ `intent="create"` keeps the required name field, and that is not
   * cosmetic. `signUpWithEmailPassword` is the ONLY `updateProfile` call in
   * product code, so this form is one of only two places a `displayName` is
   * ever captured — `FirstSession` deliberately does not ask (it would need a
   * context key). Dropping it here would silently re-open the defect PR-B2
   * closed: every new account rendering its raw email address as the student's
   * name across the shell. See [FU-AUTH-NAME-PROMPT].
   *
   * ⚠ AND `intent="create"` IS UNREACHABLE FROM THE PRODUCT. Its only route is
   * `/sign-up`, and NAME-1 found zero links to it in `src/` against nine to
   * `/login` — App.tsx's two `<Route>` lines are the only references that
   * exist. So this prop's create branch fixes nothing on its own: every real
   * student arrives through `intent="signin"`. That is why the signin door now
   * captures a name of its own rather than relying on this one.
   */
  intent: "signin" | "create";
  /**
   * ⚠ MUST BE UNIQUE PER ROUTE. The reCAPTCHA verifier is bound to one DOM
   * element and `AuthContext.initPhoneRecaptcha` reuses it when the requested
   * container id matches AND that id is still in the document. Two routes
   * sharing an id would satisfy both checks after a navigation while the
   * verifier was actually bound to the OLD, now-detached element — reuse of a
   * dead widget, failing at send time pointing at the wrong thing.
   */
  recaptchaContainerId: string;
};

/** C12-SIGNIN-1 - the Class 12 stand-in for the Class 10 offer block: no price, no Class 10 plan. */
function Class12SigninNote() {
  return (
    <p className="lt-login-note" data-testid="c12-signin-note">
      One LazyTopper account works for Class 10 and Class 12.
    </p>
  );
}

export function AuthDoor({ intent, recaptchaContainerId }: AuthDoorProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const {
    user,
    signInWithGoogle,
    signInWithEmailPassword,
    signUpWithEmailPassword,
    sendPasswordReset,
    initPhoneRecaptcha,
    sendPhoneOtp,
    verifyPhoneOtp,
    logout,
  } = useAuth();

  const isCreate = intent === "create";


  const [isLight, setIsLight] = useState(
    () => document.documentElement.getAttribute("data-theme") === "light"
  );

  // LOW-END-1 (L5) — Auth start-up no longer loads the Google popup's sign-in iframe on
  // every page (firebaseClient.ts). Warm it here, where the Google button is, so the popup
  // opens as promptly as before. Best effort: it can never break this page.
  useEffect(() => {
    try {
      prewarmPopupRedirectResolver();
    } catch {
      /* the popup initialises itself on tap if the warm-up is unavailable */
    }
  }, []);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsLight(document.documentElement.getAttribute("data-theme") === "light");
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  // GOOGLE-REDIRECT-1 — `/login?gsignin=redirect` opts this tab into the redirect test (dark unless
  // VITE_GOOGLE_SIGNIN_MODE says so). Recorded once per mount; never throws.
  useEffect(() => {
    noteRedirectOptIn(location.search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // GOOGLE-REDIRECT-1 — the return trip from Google's page. The intent (written just before the
  // redirect, services/signinIntent.ts) restores what the full-page navigation threw away: the
  // target, the trial intent and the guest-pay flags (never a phone number). Null on every
  // ordinary visit, and after use it is cleared, so a reload reports nothing twice.
  const [returnIntent] = useState<SigninIntent | null>(() => readSigninIntent());
  const returnIntentUsedRef = useRef(false);

  const reason = searchParams.get("reason");
  const isStartTrial = reason === "start-trial" || returnIntent?.startTrial === true;

  const nextPath = useMemo(() => {
    if (searchParams.has("redirect")) {
      const explicitRedirect = searchParams.get("redirect");
      return isUsableSigninTarget(explicitRedirect) ? explicitRedirect : "/";
    }
    const st = (location.state || {}) as LocationState;
    if (st.from) return isUsableSigninTarget(st.from) ? st.from : "/";
    // GOOGLE-REDIRECT-1 — back from Google: router state is gone; the intent kept the target.
    if (returnIntent) return isUsableSigninTarget(returnIntent.target) ? returnIntent.target : "/";
    // RETIREMENT PR-1: the fallback is now unconditionally "/" (RootEntry routes to the
    // live home per viewport). The /onboarding page is retired — a new signup lands on
    // the homepage, not the dark onboarding screen.
    //
    // The `hasProfile ? "/" : "/onboarding"` gate this replaces was dead anyway: it read
    // the BARE key "lazytopper.profile.v2", but studentCloudStore only ever writes the
    // uid-suffixed "lazytopper.profile.v2:<uid>". So hasProfile was permanently false and
    // EVERY login — new and returning — was routed to /onboarding. Resolves
    // [FU-LOGIN-HASPROFILE-DEAD-KEY].
    //
    // ?redirect= / state.from remain isSafeInternalPath-guarded above; a stale severed
    // target still resolves via the catch-all to "/", never stranding the user.
    return "/";
  }, [location.state, searchParams, returnIntent]);

  // PAY-PHONE-1 - straight to the phone step (number prefilled) after paying with a phone number, after "Sign in with
  // phone first", or from the receipt email's `?method=phone` link. The number only ever comes from router state.
  const guestPayDigits = guestPayDigitsFrom(location.state);
  const opensOnPhone =
    guestPayDigits !== "" ||
    ((location.state || {}) as LocationState).phoneFirst === true ||
    searchParams.get("method") === "phone";
  const [step, setStep] = useState<DoorStep>(opensOnPhone ? "phone" : "choose");
  // PAY-ACCOUNT-1 - back from a passwordless sign-in link (signed out): confirm the email, then signed in.
  const [finishLink, setFinishLink] = useState<boolean>(() => isEmailLinkFinish(searchParams));
  // SIGNIN-RESCUE-1 - phones lead with the phone-number door (Google is the secondary there). Read once
  // on mount; the Login page is client-rendered (createRoot), so there is no hydration to mismatch.
  const [phoneFirstDoor] = useState<boolean>(() => isPhoneClient());
  // LOGIN-FIX-1 — an Android in-app browser / WebView: Google becomes "Open in Chrome". Read once.
  const [chromeHandoff] = useState<boolean>(() => currentIsAndroidInAppBrowser());
  const chromeHandoffHref = useMemo(
    () => (chromeHandoff ? chromeSigninHandoffUrl(window.location.href, nextPath, handoffSourceParams()) : null),
    [chromeHandoff, nextPath],
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState(guestPayDigits);
  const [phoneStep, setPhoneStep] = useState<"number" | "otp">("number");
  const [otp, setOtp] = useState("");
  /** CODE-WHERE-1: "Wrong number? Change it" returns to the number box (kept) and focuses it. */
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const focusPhoneNext = useRef(false);
  // GOOGLE-REDIRECT-1 — back from Google: the buttons wait (disabled) for the redirect result.
  const [busy, setBusy] = useState(() => returnIntent !== null);
  // SIGNIN-FLASH-1 — back from Google: the calm "Signing you in…" screen stands in for the door
  // until the student is navigated on, or the redirect result settles without a sign-in (the
  // release / fail path below gives the door back exactly as before, with the same timings).
  const [redirectPending, setRedirectPending] = useState(() => returnIntent !== null);
  // GOOGLE-NEW-ACCOUNT-1 — back from Google, auth state changes a moment BEFORE AuthContext has read the redirect
  // result (Firebase persists the user first), and it is that step which marks a NEW account and caches its class. The
  // successful-auth exit waits for it (bounded by REDIRECT_MARK_WAIT_MS), so the first page is chosen and recorded right.
  const [redirectSettled, setRedirectSettled] = useState(() => returnIntent === null);
  const userRef = useRef(user);
  userRef.current = user;
  // Which Google flow the attempt in flight used (telemetry `flow` only).
  const googleFlowRef = useRef<GoogleFlow>(returnIntent ? "redirect" : "popup");
  // AUTH-SIGNAL-1 — the method of the attempt in flight, so the one successful-auth exit below
  // can report login_success for it. Null when no attempt was made on this page (an already
  // signed-in visitor passing through /login reports nothing).
  const loginMethodRef = useRef<LoginMethod | null>(returnIntent ? "google" : null);
  // LOGIN-FIX-2 — the open attempt, reported as login_abandon if the page goes away before a
  // success or an error (utils/loginAbandon.ts). Ended by every login_error and by sign-in.
  const abandonRef = useRef<LoginAbandonTracker | null>(null);
  if (abandonRef.current === null) abandonRef.current = createLoginAbandonTracker();
  const abandon = abandonRef.current;
  const loginError = (...args: Parameters<typeof trackLoginError>) => {
    abandon.end();
    trackLoginError(...args);
  };
  // A Google attempt that timed out but may still finish. Kept apart from loginMethodRef so a
  // later email / phone attempt is never reported as Google (nor Google as email / phone).
  const lateGoogleRef = useRef(false);
  const mountedRef = useRef(true);
  const signedInRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  // LOGIN-FIX-2 — pagehide / freeze report an open attempt; leaving /login inside the app does too.
  useEffect(() => {
    const uninstall = abandon.install();
    return () => {
      uninstall();
      abandon.flush("route");
    };
  }, [abandon]);
  // Signed in: the attempt is over (login_success is reported below, possibly after the trial wait).
  useEffect(() => {
    if (user) abandon.end();
  }, [user, abandon]);
  const [error, setError] = useState<string | null>(null);
  const [offerReset, setOfferReset] = useState(false);
  // C12-SIGNIN-1 - the phone code never came (30 s) or reCAPTCHA failed: offer the email route.
  const [phoneStalled, setPhoneStalled] = useState(false);
  // C12-SIGNIN-1 - Class 12 framing from the safe ?redirect= param pointing under /class-12.
  // C12-SIGNUP-FLOW-1 (G) - ... or a /class-12 page this door sits on, and, when nothing points elsewhere, the class this
  // device last saw (a Class 12 student signing in again from plain /login). COPY ONLY: the device class is never written
  // to a new account (services/studentClass.ts signupClassFromContext uses the sign-up's own entry alone).
  const isClass12Login = useMemo(() => {
    const raw = searchParams.get("redirect");
    if (isUsableSigninTarget(raw) && isClass12Route(raw.split(/[?#]/)[0])) return true;
    return currentLoginFraming(returnIntent?.target ?? null) === "12";
  }, [searchParams, returnIntent]);
  // C12-LOGO-HOME-1 — "home" from the Class 12 sign-in page is the Class 12 home.
  const homeHref = isClass12Login ? CLASS12_HOME : "/";

  /**
   * ★★ THE UNLOCK — the page no longer GUESSES who is new. The student says so.
   *
   * Email Enumeration Protection means Firebase will not tell us whether an
   * address is registered, and the previous design worked around that by trying
   * sign-in first and creating on an ambiguous failure. It worked, but it cost
   * the returning student who mistyped a password an extra submit before they
   * could be told anything useful, because the only way to learn the account
   * existed was to attempt the create.
   *
   * A self-declared choice removes the guess entirely, and it is NOT an
   * enumeration disclosure: no branch depends on a server answer, and nothing
   * on screen asserts that an address does or does not exist. The student is
   * simply the other source of a fact Firebase declines to give.
   *
   * ⚠ "new" PRE-SELECTS, deliberately. Returning students overwhelmingly arrive
   * through Google; whoever reaches this email form is disproportionately new.
   *
   * ⚠ The three-method door above is UNTOUCHED by this. There are still no
   * new-vs-returning tabs at the entrance — this control lives one level in, on
   * the email sub-screen only, which is the one method where the distinction
   * changes what has to happen.
   */
  const [emailMode, setEmailMode] = useState<"new" | "returning">("new");

  /**
   * ★★ THE SAME SELF-DECLARATION, ON THE PHONE STEP — and phone needs it for a
   * DIFFERENT reason than email did.
   *
   * Email needed it because Enumeration Protection hides whether an account
   * exists. Phone never had that problem: OTP signs in and creates through one
   * identical call. What phone had instead is that Firebase supplies NO
   * `displayName` for a phone credential, and nothing in product code set one —
   * so every phone-first student was created nameless and their raw number
   * rendered wherever their name belonged, permanently.
   * [FU-AUTH-PHONE-DISPLAYNAME-NEVER-SET]
   *
   * Asking is the only repair, and it can only be asked of a student who is
   * NEW — which is a fact the phone flow, like the email flow, has no way to
   * learn except from the student. Hence the same control, deliberately the
   * same component and the same `.lt-login-seg` rules, so the two sub-screens
   * cannot drift apart visually.
   *
   * ⚠ "new" PRE-SELECTS, matching the email step.
   *
   * ⚠ Still NOT tabs at the door. The three methods above remain equal and
   * unclassified — AUTH-3's ruling is untouched; this lives one level in.
   */
  const [phoneMode, setPhoneMode] = useState<"new" | "returning">(
    ((location.state || {}) as LocationState).guestPayExisting === true || returnIntent?.guestPayExisting === true
      ? "returning"
      : "new",
  );

  // Set once the verify gate reports success. Without it the `user` effect,
  // which still sees a context user carrying the STALE `emailVerified: false`
  // (`reload()` mutates the Firebase user in place and re-emits nothing), would
  // put the student straight back on the gate it just let them off.
  const [verificationCleared, setVerificationCleared] = useState(false);

  // Password recovery lives INLINE in the email step — it is not a route (routes are
  // owned by App.tsx). Phone accounts have no password, so none of this renders in the
  // phone step.
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  useEffect(() => {
    trackUxEvent("login_start", "login", {
      reason: reason ?? "unspecified",
    });
  }, [reason]);

  // TRIAL-CTA-1 · T1 — the trial intent (`reason=start-trial`) is honoured ONCE, at the
  // one successful-auth exit below (Google, email sign-in and sign-up, phone OTP, the
  // /sign-up door and the post-verification re-run all land in that effect).
  //
  // ★ Eligibility is the EXISTING rule, guarded here (useSubscription.ts untouched):
  // activateTrial reads the LOCAL cache, so the step waits for this uid's cloud
  // hydration; then it starts only a status that is not premium and has no
  // trialStartDate.
  // An ineligible account is not changed and trial_start does not fire.
  //
  // ★ ONCE: the ref stops a re-run of the effect on this mount; the `replace`
  // navigation drops this /login entry from history, so Back cannot return to it;
  // and a refresh re-reads a status that now carries a trialStartDate, so it is no
  // longer eligible. The hydration wait is bounded — a cloud read that never
  // answers must not strand the student on the door.
  const subscription = useSubscription();
  const trialIntentConsumed = useRef(false);
  const verifyMailSent = useRef(false);
  const [trialWaitExpired, setTrialWaitExpired] = useState(false);
  const awaitingTrialHydration =
    isStartTrial && Boolean(user) && !subscription.hydrated && !trialWaitExpired;

  useEffect(() => {
    if (!awaitingTrialHydration) return;
    const timer = window.setTimeout(() => setTrialWaitExpired(true), TRIAL_INTENT_HYDRATION_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [awaitingTrialHydration]);

  // GOOGLE-NEW-ACCOUNT-1 — never strand a signed-in student: a result that does not settle stops holding the exit.
  useEffect(() => {
    if (!user || redirectSettled) return;
    const timer = window.setTimeout(() => setRedirectSettled(true), REDIRECT_MARK_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [user, redirectSettled]);

  useEffect(() => {
    if (!user) return;
    if (awaitingTrialHydration) return;
    if (!redirectSettled && !returnIntentUsedRef.current && peekRedirectOutcome()?.kind === "pending") return;
    trackUxEvent("login_complete", "login", {
      reason: reason ?? "unspecified",
    });
    signedInRef.current = true;
    // Exactly one method is reported. If a timed-out Google attempt and a newer email / phone
    // attempt are both open, which one finished is unknowable, so nothing is reported.
    const method = loginMethodRef.current;
    if (method && !lateGoogleRef.current) trackLoginSuccess(method, method === "google" ? googleFlowRef.current : undefined);
    else if (!method && lateGoogleRef.current) trackLoginSuccess("google", "popup");
    loginMethodRef.current = null;
    lateGoogleRef.current = false;
    // ACTIVATION-1 · L1 — verification no longer BLOCKS. The wall held a new email account
    // on this step and never navigated it (58 sign-ups, 2 graded checks). The verification
    // email is still sent, once, and the student goes on to `nextPath`; a dismissible
    // reminder (EmailVerifyReminder) on the page they land on asks them to verify. Nothing
    // server-side reads `emailVerified`, so no entitlement changes. A Google or phone
    // account never reaches this branch (`needsEmailVerification` is false for both).
    if (!verificationCleared && needsEmailVerification(user) && !verifyMailSent.current) {
      verifyMailSent.current = true;
      void sendVerificationToCurrentUser();
    }
    // Referral crediting — relocated here from the retired Onboarding page, which
    // was its only caller. Capture still happens at App.tsx (`?ref=` -> pending key);
    // this is the first authenticated moment on every door path (Google / email /
    // phone OTP all land in this one effect). Self-idempotent: creditPendingReferral
    // no-ops when there is no pending code and again once REFERRAL_CREDITED_KEY is
    // set, so it credits at most once ever. Keyed on the real Firebase uid — a
    // stable identifier the `addReferralToCode` dedup can actually match (the old
    // `user_${Date.now()}` was fresh on every call and defeated that dedup).
    creditPendingReferral(user.uid);
    // PAY-PHONE-1 - signed in right after paying with this number: attach the purchase now (AuthContext also does it
    // once per session; the claim is idempotent and de-duplicated while in flight).
    // Loaded on demand: the guest-pay client must stay out of the entry chunk (PERF-3 budget).
    if ((guestPayDigits || (returnIntent?.guestPayClaim === true && !returnIntentUsedRef.current)) && user.phoneNumber) {
      const uid = user.uid;
      void import("../services/guestPay").then((m) => m.claimOncePerSession(uid, { force: true })).catch(() => undefined);
    }
    // C12-SIGNUP-FLOW-1 - the student's class, as this device knows it for THIS uid (a new account cached it at sign-up;
    // a returning student, from an earlier lookup). Unknown -> null: "/" then asks the server (RootEntry).
    const studentClass = readCachedClass(user.uid);
    if (isStartTrial && !trialIntentConsumed.current) {
      trialIntentConsumed.current = true;
      const status = subscription.status;
      // C12-SIGNUP-FLOW-1 (owner ruling 19 Dec 2026 12:13): no trial of any kind for a Class 12 student.
      const eligible =
        studentClass !== "12" &&
        subscription.hydrated &&
        status.tier !== "premium" &&
        !status.trialStartDate;
      if (eligible) {
        subscription.startTrial();
        trackNamedEvent("trial_start");
      }
    }
    // LOGIN-HOME-1 — a NEW account (the sign_up signal, marked in AuthContext) whose target is
    // only the default Home (no target, or `?redirect=` / `state.from` of "/" or "/browse") or the
    // Me page lands on Home, where Byte offers "Check one answer" first. Any other target still
    // wins; a returning login is unchanged (it returns to where it came from, /me included). The
    // mark is taken (cleared) on every exit, so it never outlives this sign-in.
    const isNewAccount = takeNewAccountLanding();
    const explicitTarget = searchParams.has("redirect")
      ? searchParams.get("redirect")
      : (((location.state || {}) as LocationState).from ?? (returnIntent ? returnIntent.explicitTarget : null));
    // GOOGLE-REDIRECT-1 — the intent has done its job; a reload or a later visit must not reuse it.
    if (returnIntent && !returnIntentUsedRef.current) {
      returnIntentUsedRef.current = true;
      clearSigninIntent();
      resetRedirectOutcome();
    }
    const baseTarget = isNewAccount && newAccountGoesHome(explicitTarget) ? NEW_ACCOUNT_LANDING_PATH : nextPath;
    // C12-SIGNUP-FLOW-1 (B) - a Class 12 student never lands on a Class 10 home: a GENERAL target ("/", /browse, /me,
    // /pricing) becomes the Class 12 subject they came from (its page leads to Test Series and Exam Trends), else the
    // /class-12 picker. A specific page (a /class-12 paper, anything they asked for) is unchanged; Class 10 is unchanged.
    const finalTarget = postAuthTargetFor(baseTarget, studentClass, explicitTarget, ...class12HomeHints());
    // C12-SIGNUP-FLOW-1 (F) - where a brand-new account was sent first: GA4 event + its signupSources doc (path only).
    if (isNewAccount) {
      const landedClass = studentClass === "12" ? "12" : "10";
      trackPostSignupLanding(finalTarget, landedClass);
      recordPostSignupLandingLater(finalTarget);
    }
    navigate(finalTarget, { replace: true });
    // `subscription` is read when the effect runs; `awaitingTrialHydration` flipping
    // is what re-runs it once this uid's record has hydrated.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, nextPath, navigate, reason, verificationCleared, awaitingTrialHydration, redirectSettled]);

  /**
   * True whenever this submit will CREATE. The `/sign-up` door forces it; the
   * one door reads the student's own declaration.
   *
   * ★ One derived value, read by the handler, the field set, the labels and the
   * CTA alike — so what the button says and what the submit does cannot drift.
   */
  const creatingAccount = isCreate || emailMode === "new";

  /**
   * The phone twin of `creatingAccount`. One derived value read by the field
   * set, the copy and the submit handler alike, so what the step shows and what
   * it sends cannot drift.
   *
   * ⚠ Deliberately SEPARATE from `creatingAccount`. The two sub-screens are
   * never on screen together, and fusing them would let a student who declared
   * "returning" on email be silently treated as new after switching to phone.
   */
  const creatingPhoneAccount = isCreate || phoneMode === "new";

  /**
   * Switching modes clears the error and the reset offer, because both describe
   * the OTHER branch's attempt. Leaving "that address is already registered"
   * on screen after the student has switched to signing in would be reporting a
   * failure they have already acted on.
   *
   * The typed email and password are deliberately KEPT — the student re-submits
   * the same credentials down the other path, and clearing them would punish
   * the correction this control exists to make cheap.
   */
  const switchEmailMode = (next: "new" | "returning") => {
    if (busy) return;
    setError(null);
    setOfferReset(false);
    setEmailMode(next);
  };

  /**
   * Phone twin of `switchEmailMode`. Clears the error only — the typed NUMBER
   * is kept, exactly as the email step keeps the typed address, because the
   * student re-submits the same number down the other branch and clearing it
   * would punish the correction this control exists to make cheap.
   *
   * The typed NAME is kept too: switching to "returning" only stops it being
   * sent, and a student who switches back should not have to type it twice.
   */
  const switchPhoneMode = (next: "new" | "returning") => {
    if (busy) return;
    setError(null);
    setPhoneMode(next);
  };

  const goToStep = (next: DoorStep) => {
    setError(null);
    setPhoneStalled(false);
    setOfferReset(false);
    setPhoneStep("number");
    setOtp("");
    closeReset();
    setStep(next);
  };

  // GOOGLE-REDIRECT-1 — the redirect result, as AuthContext read it (getRedirectResult runs there,
  // once, only when an intent exists). Success needs nothing here: auth state changes and the `user`
  // effect above navigates, reports login_success { flow: "redirect" } and clears the intent.
  //   none  — a FRESH intent but no result: Back on Google's page (without bfcache) or a result lost
  //           to storage partitioning. They cannot be told apart, so it is the safer of the two:
  //           login_error "redirect-no-result" (once — the intent is then cleared) + the phone step.
  //           (A bfcache Back never reaches here: the pageshow handler below releases that page.)
  //   error — login_error with the code, the usual message, and SIGNIN-RESCUE-1's phone step.
  // A result that never arrives (Firebase unconfigured, a hung read) gives the buttons back.
  useEffect(() => {
    if (!returnIntent) return;
    let settled = false;
    const release = () => {
      // `userRef`: signed in while the exit waits for the result (GOOGLE-NEW-ACCOUNT-1) - never a failure on screen.
      if (settled || !mountedRef.current || signedInRef.current || userRef.current) return;
      settled = true;
      if (loginMethodRef.current === "google") loginMethodRef.current = null;
      returnIntentUsedRef.current = true;
      clearSigninIntent();
      resetRedirectOutcome();
      setBusy(false);
      setRedirectPending(false);
    };
    const fail = (err: unknown) => {
      // `userRef`: signed in while the exit waits for the result (GOOGLE-NEW-ACCOUNT-1) - never a failure on screen.
      if (settled || !mountedRef.current || signedInRef.current || userRef.current) return;
      loginError("google", err, "redirect");
      release();
      if (isGoogleCancel(err)) return; // LOGIN-FIX-1 — a cancel: the door, buttons ready, no message
      goToStep("phone");
      setError(describeAuthError(err) || describeAuthError(null));
    };
    const unsubscribe = subscribeRedirectOutcome((o) => {
      if (o.kind !== "pending") setRedirectSettled(true);
      if (o.kind === "none") fail({ code: GOOGLE_REDIRECT_NO_RESULT_CODE });
      else if (o.kind === "error") fail(o.error);
    });
    const timer = window.setTimeout(release, REDIRECT_RESULT_WAIT_MS);
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
    // Mount-only: the intent is read once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // GOOGLE-REDIRECT-1 — Back from Google's page restored from the back/forward cache: no reload, no
  // redirect result, and the page is exactly as it was when it left (buttons disabled). Give the
  // buttons back and drop the intent, so a later reload does not read a sign-in that never happened.
  const redirectGuardRef = useRef<number | null>(null);
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted || signedInRef.current) return;
      if (redirectGuardRef.current !== null) {
        window.clearTimeout(redirectGuardRef.current);
        redirectGuardRef.current = null;
      }
      if (googleFlowRef.current !== "redirect") return;
      clearSigninIntent();
      if (loginMethodRef.current === "google") loginMethodRef.current = null;
      setBusy(false);
      setRedirectPending(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      if (redirectGuardRef.current !== null) window.clearTimeout(redirectGuardRef.current);
    };
  }, []);

  /**
   * GOOGLE-REDIRECT-1 — the full-page redirect. Returns true if the page is leaving for Google
   * (the caller does nothing more), false if the redirect could not start: no intent could be
   * written, or signInWithRedirect threw before navigating. The caller then uses the popup, once.
   */
  const startGoogleRedirect = async (): Promise<boolean> => {
    const st = (location.state || {}) as LocationState;
    const explicit = searchParams.has("redirect") ? searchParams.get("redirect") : (st.from ?? null);
    const saved = saveSigninIntent({
      target: nextPath,
      explicitTarget: explicit,
      from: st.from ?? null,
      startTrial: isStartTrial,
      // A FLAG only — the number stays in router state and is never written (guestPay.ts privacy note).
      guestPayClaim: guestPayDigits !== "",
      guestPayExisting: st.guestPayExisting === true,
    });
    if (!saved) return false;
    googleFlowRef.current = "redirect";
    trackLoginAttempt("google", "redirect");
    abandon.start("google", "google_redirect_started");
    try {
      // The guard is armed before the call: in the browser signInWithRedirect never settles.
      if (redirectGuardRef.current !== null) window.clearTimeout(redirectGuardRef.current);
      redirectGuardRef.current = window.setTimeout(() => {
        redirectGuardRef.current = null;
        if (!mountedRef.current || signedInRef.current) return;
        setBusy(false);
      }, REDIRECT_START_GUARD_MS);
      await signInWithGoogle({ flow: "redirect" });
      return true;
    } catch (err) {
      if (redirectGuardRef.current !== null) {
        window.clearTimeout(redirectGuardRef.current);
        redirectGuardRef.current = null;
      }
      clearSigninIntent();
      loginError("google", err, "redirect");
      return false;
    }
  };

  const handleGoogle = async () => {
    if (busy) return;
    setError(null);
    setBusy(true);
    loginMethodRef.current = "google";
    lateGoogleRef.current = false;
    const flow = chooseGoogleFlow({
      mode: currentGoogleSigninMode(),
      optedIn: hasRedirectOptIn(),
      inApp: currentGooglePopupMayHang(),
      // Review of #1505: a redirect only survives storage partitioning when the authDomain IS this
      // host (the /__/auth proxy). Until VITE_FIREBASE_AUTH_DOMAIN is switched, everyone keeps the popup.
      sameHost: currentAuthDomainIsThisHost(),
      // GOOGLE-PWA-POPUP-1 — the installed app on Android: Google's return lands in another tab.
      installedApp: currentIsAndroidInstalledApp(),
    });
    if (flow === "redirect" && (await startGoogleRedirect())) return;
    const popupMayHang = currentGooglePopupMayHang() || currentIsAndroidInstalledApp();
    // The popup — today's path. Also the one-time fallback when the redirect could not start.
    googleFlowRef.current = "popup";
    trackLoginAttempt("google", "popup");
    abandon.start("google", "google_popup_open");
    // AUTH-SIGNAL-1 — a popup that never reports back (some in-app browsers and custom tabs)
    // must not leave every button disabled. After GOOGLE_POPUP_TIMEOUT_MS the buttons come back
    // with a message pointing at phone / email. If the popup does finish later, auth state still
    // changes and the `user` effect navigates as usual; a late rejection finds the race already lost.
    try {
      // SIGNIN-RESCUE-1 - the cap is armed ONLY where a popup can truly hang (in-app browsers / webviews).
      // Desktop and normal mobile browsers await the popup with no timeout, as before AUTH-SIGNAL-1.
      // GOOGLE-PWA-POPUP-1 — the installed app on Android is capped and rescued like an in-app browser.
      await (popupMayHang
        ? withTimeout(signInWithGoogle(), GOOGLE_POPUP_TIMEOUT_MS)
        : signInWithGoogle());
      // Navigation is handled by the `user` effect once auth state updates.
    } catch (err) {
      // Already signed in, or this page is gone: a timeout / late rejection must not set state
      // or report an error for a sign-in that has since worked.
      if (!mountedRef.current || signedInRef.current) return;
      if (authErrorCode(err) === GOOGLE_POPUP_TIMEOUT_CODE) {
        // A late success is still a Google success, whatever the student tries meanwhile.
        if (loginMethodRef.current === "google") loginMethodRef.current = null;
        lateGoogleRef.current = true;
      } else if (loginMethodRef.current === "google") {
        loginMethodRef.current = null;
      }
      loginError("google", err, "popup");
      setBusy(false);
      // LOGIN-FIX-1 — the student closed the Google window: a cancel. No message, no phone jump;
      // the buttons are simply ready again (the error above still counts it). EXCEPT in an in-app
      // browser (iOS Instagram / Facebook / YouTube): there Google shows disallowed_useragent and
      // closing that window is how the student gives up, so they still get the message + phone step.
      const inAppClose = isGoogleCancel(err) && popupMayHang;
      if (isGoogleCancel(err) && !inAppClose) return;
      const message = describeAuthError(err);
      if (shouldRescueToPhone(err) || inAppClose) {
        // SIGNIN-RESCUE-1 - open the phone step as if "Continue with phone number" was tapped, keeping the
        // message visible (goToStep clears the error, so it is set after). Back link still works.
        goToStep("phone");
      }
      setError(message);
    }
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setOfferReset(false);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    // The student has declared which they are, so each branch runs ONE call and
    // reports its own outcome. No probing, no fallthrough between them.
    const creating = isCreate || emailMode === "new";

    if (creating && !trimmedName) {
      // The name is REQUIRED, not optional, and that is a deliberate call: it is
      // a ONE-WAY DOOR. An account created without a name cannot be backfilled
      // without asking the student again, so an OPTIONAL field would close the
      // defect only for students who happened to fill it in and permanently
      // re-create it for everyone who skipped.
      setError("Enter your name.");
      return;
    }
    if (!trimmedEmail || !password) {
      setError(creating ? "Enter an email and a password." : "Enter your email and password.");
      return;
    }
    if (password.length < 6) {
      // Checked BEFORE any network call. Firebase has always required six
      // characters, so no existing account can have fewer — which makes this
      // honest for a returning student and stops the create branch below from
      // ever being reached with a password Firebase would reject anyway.
      setError("Choose a password with at least 6 characters.");
      return;
    }

    setBusy(true);
    loginMethodRef.current = "email";
    trackLoginAttempt("email");
    abandon.start("email", "email_entered");

    if (creating) {
      // ── CREATE, DIRECTLY ────────────────────────────────────────────────
      // One call. The name is already in hand because the field is above the
      // submit and required, which is what makes this possible at all:
      // `signUpWithEmailPassword` is the only `updateProfile` in product code,
      // so a name that is not held HERE can never be set afterwards.
      try {
        await signUpWithEmailPassword(trimmedEmail, password, trimmedName);
        // Navigation (or the verify gate) is handled by the `user` effect.
      } catch (err) {
        if (authErrorCode(err) === "auth/email-already-in-use") {
          // ⚠ Enumeration Protection does NOT suppress this code on create —
          // it covers sign-in only. Every create path in every product can
          // reach here, including the try-then-create this replaces, so it is
          // inherent rather than introduced. The copy invites a switch instead
          // of announcing a finding.
          setError(isClass12Login ? CLASS12_EXISTING_ACCOUNT_MESSAGE : EMAIL_TAKEN_MESSAGE);
          setOfferReset(true);
        } else {
          setError(describeAuthError(err));
        }
        loginMethodRef.current = null;
        loginError("email", err);
        setBusy(false);
      }
      return;
    }

    // ── SIGN IN, DIRECTLY ──────────────────────────────────────────────────
    // ★ ONE call, and its failure is reported on THIS submit. That is the whole
    // gain of the self-declared control: the previous design had to attempt a
    // create before it could say anything useful to a student who mistyped a
    // password, which cost them a second submit. Nothing is probed here, so
    // nothing has to be inferred.
    try {
      await signInWithEmailPassword(trimmedEmail, password);
      // the `user` effect takes it from here
    } catch (signInErr) {
      if (AMBIGUOUS_SIGN_IN_CODES.has(authErrorCode(signInErr))) {
        // ⚠ AMBIGUOUS BY CONSTRUCTION — these codes cannot separate "wrong
        // password" from "no such account", so the message must not name either
        // as the cause. See AMBIGUOUS_SIGN_IN_MESSAGE.
        setError(AMBIGUOUS_SIGN_IN_MESSAGE);
        setOfferReset(true);
      } else {
        // Explainable failure — a rate limit, a disabled account, a dead
        // network — keeps its own accurate message.
        setError(describeAuthError(signInErr));
      }
      loginMethodRef.current = null;
      loginError("email", signInErr);
      setBusy(false);
    }
  };

  function closeReset() {
    setResetOpen(false);
    setResetEmail("");
    setResetBusy(false);
    setResetSent(false);
    setResetError(null);
  }

  const openReset = () => {
    if (busy) return;
    setError(null);
    setOfferReset(false);
    setResetSent(false);
    setResetError(null);
    setResetEmail(email.trim());
    setResetOpen(true);
  };

  const handleResetSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (resetBusy) return;
    setResetError(null);
    const trimmedEmail = resetEmail.trim();
    if (!trimmedEmail) {
      setResetError("Enter your email address.");
      return;
    }
    setResetBusy(true);
    try {
      await sendPasswordReset(trimmedEmail);
      setResetSent(true);
    } catch (err) {
      // ACCOUNT ENUMERATION — the load-bearing branch. Firebase rejects with
      // `auth/user-not-found` for an address it does not know, so surfacing that
      // rejection would turn this form into a "does this student have an account?"
      // oracle. Only request-shaped failures (see RESET_SURFACEABLE_ERRORS) get their
      // own message; every other outcome — success, unknown address, disabled account,
      // an unrecognised future code — renders the identical RESET_NEUTRAL_NOTICE.
      const surfaceable = RESET_SURFACEABLE_ERRORS[authErrorCode(err)];
      if (surfaceable) {
        setResetError(surfaceable);
      } else {
        setResetSent(true);
      }
    } finally {
      setResetBusy(false);
    }
  };

  const handlePhoneSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    if (phoneStep === "number") {
      // REQUIRED on the create branch, not optional — the same one-way-door
      // call the email step makes. An account created without a name cannot be
      // backfilled from anywhere in the product, so an optional field would
      // close this defect only for the students who happened to fill it in.
      if (creatingPhoneAccount && !name.trim()) {
        setError("Enter your name.");
        return;
      }
      if (phone.length !== 10) {
        setError("Enter your 10-digit mobile number.");
        return;
      }
      setBusy(true);
      loginMethodRef.current = "phone";
      trackLoginAttempt("phone");
      abandon.start("phone", "phone_entered_number");
      try {
        await sendPhoneOtp(`+91${phone}`, recaptchaContainerId);
        abandon.step("phone_otp_sent");
        setPhoneStep("otp");
      } catch (err) {
        if (isRecaptchaFailure(err)) setPhoneStalled(true);
        loginMethodRef.current = null;
        loginError("phone", err, undefined, "send");
        setError(describePhoneError(err));
      } finally {
        setBusy(false);
      }
      return;
    }
    // phoneStep === "otp"
    if (otp.length !== 6) {
      setError("Enter the 6-digit code from the SMS.");
      return;
    }
    setBusy(true);
    abandon.step("phone_otp_entered");
    try {
      // ★ The name is typed on the NUMBER step and spent HERE, at confirm —
      // the only moment a Firebase user exists to attach it to. It survives the
      // number -> otp transition because nothing on that path clears it:
      // `goToStep` resets `phoneStep`/`otp` but is not on this path at all, and
      // `handleChangeNumber` deliberately leaves the name alone.
      //
      // Sent only on the create branch; the returning branch passes nothing, so
      // there is no name to overwrite an existing one with.
      await verifyPhoneOtp(otp, creatingPhoneAccount ? name.trim() : undefined);
      // Navigation is handled by the `user` effect once auth state updates.
    } catch (err) {
      loginError("phone", err, undefined, "verify");
      setError(describePhoneError(err));
      setBusy(false);
    }
  };

  // Re-send: `initPhoneRecaptcha` REUSES the live verifier here rather than
  // rebuilding it. The rebuild is conditional — it happens only when the widget
  // is stale (a different container, or one no longer in the document). On this
  // path neither holds: the host element is always mounted and unchanged, so
  // reuse is not just an optimisation but required — rendering a second widget
  // into the same element throws "reCAPTCHA has already been rendered in this
  // element", and `clear()` does not free it. Reset the OTP field and re-request.
  const handleResendOtp = async () => {
    if (busy) return;
    setError(null);
    setOtp("");
    setBusy(true);
    try {
      await sendPhoneOtp(`+91${phone}`, recaptchaContainerId);
    } catch (err) {
      if (isRecaptchaFailure(err)) setPhoneStalled(true);
      loginError("phone", err, undefined, "resend");
      setError(describePhoneError(err));
    } finally {
      setBusy(false);
    }
  };

  // C12-SIGNIN-1 - no code after ~30 s on the code step: offer "Use email instead".
  useEffect(() => {
    if (phoneStep !== "otp") return;
    const t = window.setTimeout(() => setPhoneStalled(true), PHONE_CODE_STALL_MS);
    return () => window.clearTimeout(t);
  }, [phoneStep]);

  const handleChangeNumber = () => {
    if (busy) return;
    setError(null);
    setOtp("");
    focusPhoneNext.current = true;
    setPhoneStep("number");
  };

  useEffect(() => {
    if (phoneStep !== "number" || !focusPhoneNext.current) return;
    focusPhoneNext.current = false;
    phoneInputRef.current?.focus();
  }, [phoneStep]);

  // Warm the invisible reCAPTCHA when the phone step opens so the first "Send
  // OTP" doesn't pay the Google script-load latency. Warming is what makes the
  // later sends cheap: `initPhoneRecaptcha` reuses this widget for as long as it
  // stays valid (same container, still in the document) and rebuilds only once
  // it is stale, so the cost is paid here once rather than on every send. The
  // bottom-right badge is expected (left for launch).
  useEffect(() => {
    if (step !== "phone") return;
    void initPhoneRecaptcha(recaptchaContainerId).catch(() => {
      // Surfaced on the actual send attempt; no honest state to show pre-action.
    });
  }, [step, initPhoneRecaptcha, recaptchaContainerId]);

  const handleStartOver = async () => {
    try {
      await logout();
    } catch {
      // Even a failed sign-out should return the student to a usable door.
    }
    setVerificationCleared(false);
    setPassword("");
    goToStep("choose");
  };

  const themeVars = {
    "--lt-login-bg": isLight ? "#f7fbff" : "#051733",
  } as CSSProperties;

  const mark = (size: number) => (
    <img
      className="lt-login-mark"
      src={BRAND_MARK_SRC}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
    />
  );

  const trimmedEmail = email.trim();
  const continueLabel = busy
    ? creatingAccount
      ? "Creating account..."
      : "Signing in..."
    : creatingAccount
      ? "Create my account"
      : trimmedEmail
        ? `Sign in as ${trimmedEmail}`
        : "Sign in";

  const backToOptions = (
    <button
      type="button"
      className="lt-login-backstep"
      onClick={() => goToStep("choose")}
      disabled={busy}
    >
      {"<- All sign-in options"}
    </button>
  );

  // SIGNIN-FLASH-1 — the return trip from Google: no form flash while the result resolves.
  if (redirectPending) return <SigningInScreen />;

  const googleMark = (
    <span className="lt-gmark" aria-hidden="true">
      <svg viewBox="0 0 48 48" width="18" height="18">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
    </span>
  );
  // LOGIN-FIX-1 — inside an Android app's browser (YouTube, Instagram, Gmail, Google's own
  // search webviews) Google refuses sign-in, so the Google door hands the page to Chrome instead
  // of opening a popup that can only fail (network-request-failed / disallowed_useragent). Same
  // path, same ?redirect= (already checked by isUsableSigninTarget). Everywhere else: unchanged.
  const googleDoor = chromeHandoffHref ? (
    <a
      className="lt-google lt-google--secondary lt-google--chrome"
      href={chromeHandoffHref}
      data-testid="google-open-in-chrome"
      // The tap is the attempt: the sign-in itself then happens in Chrome (ua_class chrome_android).
      onClick={() => {
        trackLoginAttempt("google", "chrome_handoff");
        abandon.start("chrome_handoff", "chrome_handoff_tapped");
      }}
    >
      {googleMark}
      Open in Chrome to continue with Google
    </a>
  ) : (
    <button
      type="button"
      className={phoneFirstDoor ? "lt-google lt-google--secondary" : "lt-google"}
      onClick={handleGoogle}
      disabled={busy}
    >
      {googleMark}
      Continue with Google
    </button>
  );

  return (
    <main
      className="lt-login-page"
      data-login-theme={isLight ? "light" : "dark"}
      style={themeVars}
      aria-label="LazyTopper sign in"
    >
      <style dangerouslySetInnerHTML={{ __html: LOGIN_CSS }} />

      <section className="lt-login-brand-panel" aria-label="LazyTopper exam companion">
        <Link to={homeHref} aria-label="Back to LazyTopper home" className="lt-login-home-link">
          {mark(42)}
          <span className="lt-login-wordmark">LazyTopper</span>
        </Link>

        <div className="lt-login-promise">
          <span className="lt-login-kicker">{isClass12Login ? "CBSE Class 12 study cockpit" : "CBSE Class 10 study cockpit"}</span>
          <h1 className="lt-login-title">Sign in when your work needs saving.</h1>
          <p className="lt-login-lede">
            LazyTopper can keep attempts, checked answers, progress, and Mistake
            Intelligence evidence connected to your account only after real sign-in.
          </p>

          <div className="lt-login-benefits" aria-label="What sign-in protects">
            <div className="lt-login-benefit">
              <span className="lt-login-benefit-dot" />
              Saved practice attempts
            </div>
            <div className="lt-login-benefit">
              <span className="lt-login-benefit-dot" />
              Checked-answer history
            </div>
            <div className="lt-login-benefit">
              <span className="lt-login-benefit-dot" />
              Progress tied to account
            </div>
            <div className="lt-login-benefit">
              <span className="lt-login-benefit-dot" />
              Mistake Intelligence evidence
            </div>
          </div>

          {/* The offer, merged and moved here. It carries the after-trial line
              (the sentence that stops "free trial" reading as "a card gets
              charged in seven days") AND the founding rate, so the auth column
              is left for the act of signing in. A compact mirror without the
              price renders inside the gate below 1024px, where this whole panel
              is display:none — see OfferStrip's two variants. */}
          {isClass12Login ? <Class12SigninNote /> : <OfferStrip variant="panel" />}
        </div>

        {/*
          ⚠ THE BRAND COLUMN ENDS HERE, AND NOTHING REPLACES THE OFFER BLOCK.

          An earlier revision of this lane moved the consent line down here,
          replacing the product-loop strip. The owner's live-verify reversed it:
          on a real desktop the line sat BELOW THE FOLD, and a student has no
          reason to scroll a brand column they are not acting in. Consent has to
          be visible at the point of action, which is the auth panel — so it is
          worse than before the move, and the move is gone.

          Leaving this column short is the fix, not a gap to fill: adding
          anything here brings the scroll back.
        */}
      </section>

      <section className="lt-login-auth-panel" aria-label="Sign in">
        <div className="lt-login-gate">
          <Link to={homeHref} aria-label="Back to LazyTopper home" className="lt-login-mobile-brand">
            {mark(42)}
            <span>
              <span className="lt-login-wordmark">LazyTopper</span>
              <span className="lt-login-mobile-brand-sub">{isClass12Login ? "CBSE Class 12 Board Exam Prep" : "CBSE Class 10 Board Exam Prep"}</span>
            </span>
          </Link>

          <div className="lt-login-frame">
            {finishLink && !user ? (
              <Suspense fallback={null}>
                <EmailLinkFinish onCancel={() => setFinishLink(false)} />
              </Suspense>
            ) : step === "verify" ? (
              <Suspense fallback={null}>
                <VerifyEmailGate
                  email={user?.email ?? trimmedEmail}
                  knownPassword={password || undefined}
                  onVerified={() => setVerificationCleared(true)}
                  onStartOver={handleStartOver}
                />
              </Suspense>
            ) : step === "choose" ? (
              <>
                {/* ── STEP 1 · THE DOOR ────────────────────────────────────
                    Three equal methods and no tabs. The student is never
                    asked whether they are new — for Google and phone the
                    question was always meaningless, and for email the page
                    now works it out. */}
                <h2 className="lt-login-stephead">
                  {isCreate ? "Create your LazyTopper account" : "Sign in to LazyTopper"}
                </h2>
                <p className="lt-login-stepsub">
                  New here? Just continue — your account is created automatically.
                </p>

                <div className="lt-doors">
                {/* SPEED-SITE-1-fu2: in an in-app browser, an invisible copy of the note holds its place (and the
                    phone-first order its :has() rule gives) while the note's chunk loads; elsewhere nothing, as before. */}
                <Suspense fallback={<InAppSigninSlot />}>
                  <InAppSignin />
                </Suspense>

                {phoneFirstDoor ? (
                  <>
                <button
                  type="button"
                  className={phoneFirstDoor ? "lt-method lt-method--primary" : "lt-method"}
                  onClick={() => goToStep("phone")}
                  disabled={busy}
                >
                  <span className="lt-method-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="6" y="2" width="12" height="20" rx="2.5" />
                      <line x1="10.5" y1="18.5" x2="13.5" y2="18.5" />
                    </svg>
                  </span>
                  {phoneFirstDoor ? "Continue with phone number" : "Continue with phone"}
                </button>

                {googleDoor}

                  </>
                ) : (
                  <>
                {googleDoor}

                <button
                  type="button"
                  className={phoneFirstDoor ? "lt-method lt-method--primary" : "lt-method"}
                  onClick={() => goToStep("phone")}
                  disabled={busy}
                >
                  <span className="lt-method-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="6" y="2" width="12" height="20" rx="2.5" />
                      <line x1="10.5" y1="18.5" x2="13.5" y2="18.5" />
                    </svg>
                  </span>
                  {phoneFirstDoor ? "Continue with phone number" : "Continue with phone"}
                </button>

                  </>
                )}

                <button
                  type="button"
                  className="lt-method"
                  onClick={() => goToStep("email")}
                  disabled={busy}
                >
                  <span className="lt-method-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                      <path d="M3 7l9 6 9-6" />
                    </svg>
                  </span>
                  Continue with email
                </button>
                {/* SPEED-SITE-1d: while the door's chunk loads, an invisible copy holds its slot, so the
                    centred card does not grow by one row (and jump up 28 px) when it arrives. */}
                <Suspense fallback={isEmailCodeSigninClientEnabled() ? <EmailCodeDoorSlot /> : null}>
                  <EmailCodeDoor />
                </Suspense>
                </div>

                {error ? (
                  <p className="lt-login-error" role="alert">
                    {error}
                  </p>
                ) : null}

                {/*
                  ⚠ THE COPY STOPS WHERE THE CAPABILITY STOPS.
                  An earlier draft ended "— you can link both from your account
                  menu later." That is FALSE for a phone-first student:
                  AuthContext exposes `sendLinkPhoneOtp`/`confirmLinkPhoneOtp`
                  and imports `linkWithPhoneNumber` and nothing else, so the
                  link runs in ONE direction — an email or Google student can
                  ADD a phone; a phone-first student can never add an email.
                  This page makes phone prominent, so phone-first students
                  become common, and promising them a capability that does not
                  exist is worse than saying nothing.
                */}
                {/*
                  ★★ ONE BLOCK, MERGED FROM TWO — and the merge is a CORRECTNESS
                  fix, not a tidy-up. This replaced both the old link-warning and
                  the separate helper note at the foot of the gate, which said
                  overlapping things in two places.

                  ⚠ "until you link them" IS GONE, because it is FALSE for a
                  phone-first student. Only `linkWithPhoneNumber` exists, so an
                  email or Google account can ABSORB a phone while a phone-first
                  account can never absorb an email. The old copy promised a
                  capability to precisely the students who do not have it.

                  ★ So it now ADVISES A DIRECTION instead: start with email or
                  Google, because that is the direction that can absorb a phone
                  later. Until AUTH-1 builds the other direction, this sentence
                  is the only thing standing between a student and an
                  unrecoverable split account. Do not trim it for length.

                  It points at surfaces that ALREADY SHIP: LinkPhoneNudge on
                  both Homes, LinkSignInMethodModal from the account menus.
                */}
                <p className="lt-login-linkwarn" data-testid="lt-link-warning">
                  <b>Use the same method every time.</b> Your attempts, checked answers
                  and progress stay with that account. Start with email or Google and
                  you can add your phone later from Home — both then open the same
                  account. No email? Phone works on its own; just sign in with that
                  same number each time.
                </p>
              </>
            ) : step === "email" ? (
              <>
                {backToOptions}
                {resetOpen ? (
                  <form onSubmit={handleResetSubmit} noValidate aria-label="Reset your password">
                    <h2 className="lt-login-stephead">Reset your password</h2>
                    <p className="lt-login-reset-lede">
                      Enter the email you signed in with and we'll send you a link to set a
                      new password.
                    </p>
                    <label className="lt-field-label" htmlFor="lt-login-reset-email">
                      Email address
                    </label>
                    <div className="lt-field">
                      <input
                        id="lt-login-reset-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={resetEmail}
                        disabled={resetSent}
                        onChange={(e) => setResetEmail(e.target.value)}
                      />
                    </div>
                    {resetError ? (
                      <p className="lt-login-error" role="alert">
                        {resetError}
                      </p>
                    ) : null}
                    {resetSent ? (
                      <p className="lt-login-reset-notice" role="status">
                        <span aria-hidden="true">{"✓"}</span>
                        <span data-testid="lt-reset-notice">{RESET_NEUTRAL_NOTICE}</span>
                      </p>
                    ) : (
                      <button className="lt-continue" type="submit" disabled={resetBusy}>
                        {resetBusy ? "Sending link..." : "Send reset link"}{" "}
                        <span aria-hidden="true">{"→"}</span>
                      </button>
                    )}
                    <p className="lt-login-reset-back">
                      <button
                        type="button"
                        className="lt-login-linkbtn"
                        onClick={closeReset}
                        disabled={resetBusy}
                      >
                        {"<- Back to sign in"}
                      </button>
                    </p>
                  </form>
                ) : (
                  <form onSubmit={handleEmailSubmit} noValidate>
                    <h2 className="lt-login-stephead">Continue with email</h2>

                    {/*
                      ★★ THE SELF-DECLARATION. Not tabs at the door — the three
                      methods above are still equal and unclassified. This sits
                      one level in, on the only method where new and returning
                      genuinely need different work, and it replaces a guess the
                      server refuses to answer.

                      `role="group"` rather than `tablist`: these do not switch
                      between two panels of the same form, they change what the
                      form DOES. Login.oneDoor.test.tsx asserts zero elements
                      with role="tab" and that stays true.
                    */}
                    {!isCreate ? (
                      <div
                        className="lt-login-seg"
                        role="group"
                        aria-label="Do you already have an account?"
                        data-testid="lt-email-mode"
                      >
                        <button
                          type="button"
                          aria-pressed={emailMode === "new"}
                          onClick={() => switchEmailMode("new")}
                          disabled={busy}
                        >
                          I'm new here
                        </button>
                        <button
                          type="button"
                          aria-pressed={emailMode === "returning"}
                          onClick={() => switchEmailMode("returning")}
                          disabled={busy}
                        >
                          Already have an account
                        </button>
                      </div>
                    ) : null}

                    <p className="lt-login-stepsub">
                      {creatingAccount
                        ? "We'll create your account."
                        : "Welcome back — sign in to pick up where you left off."}
                    </p>

                    {/*
                      Name FIRST on the create path — before the email, before
                      the password. Required, never optional: an account created
                      without a name cannot be backfilled from this page, because
                      `signUpWithEmailPassword` is the only `updateProfile` in
                      product code.
                    */}
                    {creatingAccount ? (
                      <>
                        <label className="lt-field-label" htmlFor="lt-login-name">
                          Your name
                        </label>
                        <div className="lt-field">
                          <input
                            id="lt-login-name"
                            type="text"
                            autoComplete="name"
                            placeholder="What should we call you?"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                          />
                        </div>
                        <p className="lt-login-note lt-login-note--between">
                          This is what LazyTopper calls you on Progress and Mistake
                          Intelligence.
                        </p>
                      </>
                    ) : null}

                    <label className="lt-field-label" htmlFor="lt-login-email">
                      Email address
                    </label>
                    <div className="lt-field">
                      <input
                        id="lt-login-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div className="lt-login-field-row">
                      {/*
                        ★ THE LABEL NOW SPLITS, and it is the reset confinement
                        below that made it possible.

                        An earlier revision kept "Password" on both branches
                        because Login.forgotPassword.test.tsx resolves this field
                        by `getByLabelText("Password")` — and a label IS the
                        accessible name. With reset confined to the returning
                        branch, that suite always reaches this field on the
                        returning branch, where the label is still exactly
                        "Password". So the create branch is free to say what it
                        means.
                      */}
                      <label className="lt-field-label" htmlFor="lt-login-password">
                        {creatingAccount ? "Create a password" : "Password"}
                      </label>
                      {/*
                        ⚠ RETURNING BRANCH ONLY — a defect the owner caught on
                        the preview. Offering "Forgot password?" to a student who
                        has just declared themselves NEW is offering a reset for
                        an account that does not exist. It is noise at best, and
                        at worst it teaches them the flow is confused about who
                        they are.

                        ★ THE RESET FLOW IS NOT WEAKENED BY THIS. On the
                        returning branch the link is PERMANENT — on the field
                        itself, not behind a failed attempt and not in a menu —
                        and a student who lands on `email-already-in-use` while
                        creating gets `offerReset`, which renders a reachable
                        "Reset my password" button below the submit. Both routes
                        are pinned by tests.
                      */}
                      {!creatingAccount ? (
                        <button
                          type="button"
                          className="lt-login-linkbtn lt-login-forgot"
                          onClick={openReset}
                          disabled={busy}
                        >
                          Forgot password?
                        </button>
                      ) : null}
                    </div>
                    <div className="lt-field">
                      <input
                        id="lt-login-password"
                        type="password"
                        autoComplete={creatingAccount ? "new-password" : "current-password"}
                        placeholder={creatingAccount ? "At least 6 characters" : "Your password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>

                    {error ? (
                      <p className="lt-login-error" role="alert">
                        {error}
                      </p>
                    ) : null}
                    <button className="lt-continue" type="submit" disabled={busy}>
                      <span className="lt-continue-echo">{continueLabel}</span>
                      <span aria-hidden="true">{"→"}</span>
                    </button>
                    {error === CLASS12_EXISTING_ACCOUNT_MESSAGE && creatingAccount ? (
                      isCreate ? (
                        <Link
                          className="lt-continue"
                          data-testid="c12-existing-signin"
                          to={withSigninRedirect("/login", safeSigninRedirect(searchParams.get("redirect")))}
                        >
                          Sign in to continue
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="lt-continue"
                          data-testid="c12-existing-signin"
                          onClick={() => switchEmailMode("returning")}
                          disabled={busy}
                        >
                          Sign in to continue
                        </button>
                      )
                    ) : null}
                    {offerReset ? (
                      <button
                        type="button"
                        className="lt-login-reset-offer"
                        onClick={openReset}
                        disabled={busy}
                      >
                        Reset my password
                      </button>
                    ) : null}
                  </form>
                )}
              </>
            ) : (
              <>
                {backToOptions}
                <form onSubmit={handlePhoneSubmit} noValidate>
                  {phoneStep === "number" ? (
                    <>
                      <h2 className="lt-login-stephead">Continue with phone</h2>

                      {/*
                        ★★ Same control, same `.lt-login-seg` rules as the email
                        step — DELIBERATELY not a second set of styles, so the
                        two sub-screens cannot drift and the dark-theme pair is
                        maintained in one place.

                        `role="group"` with `aria-pressed`, NOT `role="tab"`:
                        these do not switch between two panels of one form, they
                        change what the form DOES. Login.oneDoor.test.tsx
                        asserts zero elements with role="tab" and that holds
                        with BOTH controls in the file.
                      */}
                      {!isCreate ? (
                        <div
                          className="lt-login-seg"
                          role="group"
                          aria-label="Do you already have an account?"
                          data-testid="lt-phone-mode"
                        >
                          <button
                            type="button"
                            aria-pressed={phoneMode === "new"}
                            onClick={() => switchPhoneMode("new")}
                            disabled={busy}
                          >
                            I'm new here
                          </button>
                          <button
                            type="button"
                            aria-pressed={phoneMode === "returning"}
                            onClick={() => switchPhoneMode("returning")}
                            disabled={busy}
                          >
                            Already have an account
                          </button>
                        </div>
                      ) : null}

                      {/*
                        ⚠ COPY CHANGE, and it is required rather than cosmetic.
                        This read "New or returning — phone works the same either
                        way. No password to remember." That stopped being true
                        the moment the step started asking which one you are.

                        Neither branch discloses whether an account exists: both
                        strings describe what THIS submit will do, and the
                        student chose the branch themselves.
                      */}
                      <p className="lt-login-stepsub">
                        {creatingPhoneAccount
                          ? "We'll create your account. No password to remember."
                          : "Welcome back — we'll text you a code. No password to remember."}
                      </p>

                      {/*
                        The name, on the create branch only, ABOVE the number —
                        the same order the email step uses. This is the only
                        moment a phone-first student can be asked: Firebase
                        supplies no displayName for a phone credential, and
                        nothing downstream backfills one.
                      */}
                      {creatingPhoneAccount ? (
                        <>
                          <label className="lt-field-label" htmlFor="lt-login-phone-name">
                            Your name
                          </label>
                          <div className="lt-field">
                            <input
                              id="lt-login-phone-name"
                              type="text"
                              autoComplete="name"
                              placeholder="What should we call you?"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                            />
                          </div>
                          <p className="lt-login-note lt-login-note--between">
                            This is what LazyTopper calls you on Progress and Mistake
                            Intelligence.
                          </p>
                        </>
                      ) : null}

                      <label className="lt-field-label" htmlFor="lt-login-phone">
                        Mobile number
                      </label>
                      <div className="lt-field">
                        <span className="lt-prefix">+91</span>
                        <input
                          ref={phoneInputRef}
                          id="lt-login-phone"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          maxLength={TYPED_MOBILE_MAX_LENGTH}
                          placeholder="10-digit mobile number"
                          value={phone}
                          onChange={(e) => setPhone(normaliseTypedIndianMobile(e.target.value))}
                        />
                      </div>
                      <p className="lt-login-note">
                        We'll text a 6-digit code to verify this number.
                      </p>
                      {error ? (
                        <p className="lt-login-error" role="alert">
                          {error}
                        </p>
                      ) : null}
{phoneStalled ? (
                        <button
                          type="button"
                          className="lt-login-linkbtn"
                          data-testid="phone-use-email"
                          onClick={() => goToStep("choose")}
                          disabled={busy}
                        >
                          Use email instead
                        </button>
                      ) : null}
                      <button className="lt-continue" type="submit" disabled={busy}>
                        {busy ? "Sending code..." : "Send OTP"}{" "}
                        <span aria-hidden="true">{"→"}</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <h2 className="lt-login-stephead">Enter the code</h2>
                      <label className="lt-field-label" htmlFor="lt-login-otp">
                        Enter the 6-digit code
                      </label>
                      <div className="lt-field">
                        <input
                          id="lt-login-otp"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          placeholder="6-digit code"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        />
                      </div>
                      <div className="lt-login-note">
                        <Suspense fallback={<span role="status">We've sent a code by SMS.</span>}>
                          <CodeSentTo
                            kind="phone"
                            to={`+91${phone}`}
                            onChange={handleChangeNumber}
                            changeDisabled={busy}
                          />
                        </Suspense>
                      </div>
                      {error ? (
                        <p className="lt-login-error" role="alert">
                          {error}
                        </p>
                      ) : null}
{phoneStalled ? (
                        <button
                          type="button"
                          className="lt-login-linkbtn"
                          data-testid="phone-use-email"
                          onClick={() => goToStep("choose")}
                          disabled={busy}
                        >
                          Use email instead
                        </button>
                      ) : null}
                      <button className="lt-continue" type="submit" disabled={busy}>
                        {busy ? "Verifying..." : "Verify & continue"}{" "}
                        <span aria-hidden="true">{"→"}</span>
                      </button>
                      <p className="lt-signup">
                        Didn't get it?{" "}
                        <button
                          type="button"
                          className="lt-login-linkbtn"
                          onClick={handleResendOtp}
                          disabled={busy}
                        >
                          Resend OTP
                        </button>
                      </p>
                    </>
                  )}
                </form>
              </>
            )}
          </div>

          {/* The compact offer — phones only, and WITHOUT the price. The full
              block with the founding rate lives in the brand panel, which does
              not exist at this width. Both variants read src/config/pricing.ts;
              neither ever renders a remaining-seats count. */}
          {isClass12Login ? <Class12SigninNote /> : <OfferStrip variant="mobile" />}

          {/*
            Invisible reCAPTCHA host — always mounted (NOT inside the phone
            step), so moving between steps never unmounts the container out
            from under a live verifier. The bottom-right badge is expected.
          */}
          <div id={recaptchaContainerId} />

          <div className="lt-login-foot">
            <Link to={homeHref} className="lt-login-back-link">
              {isStartTrial ? "<- Back to landing" : "<- Back to home"}
            </Link>
            {/*
              ★ ONE MOUNT, EVERY WIDTH — restored to trunk's behaviour after the
              owner's live-verify. Consent belongs in the column the student is
              acting in, at the point of action; a desktop mount in the brand
              column sat below the fold and was strictly worse.

              Unconditional, so there is no width at which a duplicate or an
              absence is possible — which is also why the tests can assert
              getAllByRole(...).toHaveLength(1) at BOTH 1440 and 390 with no
              matchMedia setup at all.
            */}
            <span className="lt-login-terms" data-testid="lt-legal-footer">
              By signing in, you agree to our <Link to="/legal/terms">Terms of Service</Link> and{" "}
              <Link to="/legal/privacy">Privacy Policy</Link>
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}

/**
 * `/login` — the sign-in door.
 *
 * Production responsibilities preserved:
 * - Native Firebase Auth drives sign-in: Google (popup), phone (SMS OTP) and
 *   email/password, all from ONE page with no sign-in/sign-up tabs.
 * - Redirect priority stays `?redirect`, `location.state.from`, then "/".
 * - The page stays standalone, without DesktopShell/sidebar chrome.
 * - No guest CTA or fake trial activation is exposed from the door.
 */
export default function Login() {
  return <AuthDoor intent="signin" recaptchaContainerId="lt-login-recaptcha" />;
}
