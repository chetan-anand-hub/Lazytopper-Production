/**
 * freeCheckClient — FREE-CHECK-1b: the client half of "one free marked upload for a
 * signed-out visitor". The server half is `server/services/freeCheck.cjs` (1a, #821).
 *
 * ★ DARK BY DEFAULT. Nothing here changes what a student sees unless the client flag
 * `VITE_FREE_CHECK_ENABLED` is on (R11). The server flag `FREE_CHECK_ENABLED` is the
 * authoritative switch; this one only decides whether the page OFFERS a free check.
 *
 * WIRE CONTRACT (1a, unchanged):
 *   request — `X-Lazytopper-Free-Check: 1` + `X-Firebase-AppCheck: <limited-use token>`,
 *             and NO `Authorization` / `X-Lazytopper-Uid` (the P2 anonymous shape).
 *   refusal — HTTP 403 `{ error: "free_check_refused", reason, message, resetAt? }`,
 *             reason ∈ FREE_CHECK_REFUSAL_REASONS.
 *
 * ★ A FRESH LIMITED-USE TOKEN ON EVERY CALL (owner ruling OR-13). The server verifies
 * with `{ consume: true }`, so a token it has seen before is refused as
 * `app_check_invalid`. `freeCheckJsonHeaders()` therefore calls `getLimitedUseToken()`
 * every time it runs — once per request, the per-question detects included — and never
 * the cached `getToken()`, which would hand the SAME token to every call.
 *
 * ★ OPT-IN, NEVER AMBIENT. These headers are attached only when a C&I call site passes
 * `{ freeCheck: true }` to aiClient. `paidCallHeaders()` is untouched: a signed-out
 * caller still gets `{}` on every other call (N13).
 *
 * ★ NODE-SAFE MODULE SCOPE. `aiClient` imports this module, and `aiClient` is reachable
 * from guards the root matrix runs under plain Node, where `import.meta.env` is
 * undefined (see paidCallHeaders.ts). So nothing here reads `import.meta.env` or
 * touches Firebase at module scope: the env is read inside functions, and
 * `firebaseClient` + `firebase/app-check` are imported LAZILY, inside the call.
 */
import type {
  CheckSolutionResponse,
  WorksheetGradeResponse,
} from "../ai/aiClient";
import type { DetectionOverrideLog } from "./practiceInsights";
// TRIAL-ON-SIGNUP-1b — the shared after-trial wording lives in a ZERO-IMPORT module (it
// imports only config/pricing, itself import-free), so this file stays node-safe.
import { TRIAL_WORDING } from "../components/pricing/BasicFreeList";
import { addCounts, effectiveTypeCounts, groupRows, zeroCounts } from "../lib/mistakeDisplay";

/* ─────────────────────────── flag + env ─────────────────────────── */

type FreeCheckEnvName =
  | "VITE_FREE_CHECK_ENABLED"
  | "VITE_FREE_CHECK_ONE_QUESTION_DISABLED"
  | "VITE_APPCHECK_DEBUG_TOKEN"
  | "VITE_APPCHECK_RECAPTCHA_SITE_KEY";

/**
 * ⚠ Each key is read as a LITERAL `import.meta.env.VITE_…` expression, on purpose: Vite
 * (build) and Vitest (stubEnv) both rewrite that exact text. An aliased or casted access
 * such as `(import.meta as X).env` is NOT rewritten, and would read `undefined` in the
 * production bundle — a flag that could never switch on. Under plain Node (the root
 * guard matrix) `import.meta.env` is undefined; the try/catch makes that read "".
 */
function readEnv(name: FreeCheckEnvName): string {
  try {
    let raw: unknown;
    if (name === "VITE_FREE_CHECK_ENABLED") raw = import.meta.env.VITE_FREE_CHECK_ENABLED;
    else if (name === "VITE_FREE_CHECK_ONE_QUESTION_DISABLED") raw = import.meta.env.VITE_FREE_CHECK_ONE_QUESTION_DISABLED;
    else if (name === "VITE_APPCHECK_DEBUG_TOKEN") raw = import.meta.env.VITE_APPCHECK_DEBUG_TOKEN;
    else raw = import.meta.env.VITE_APPCHECK_RECAPTCHA_SITE_KEY;
    return raw === undefined || raw === null ? "" : String(raw).trim();
  } catch {
    return "";
  }
}

/** R11 — the CLIENT flag. Same truthy grammar as the server's `FREE_CHECK_ENABLED`. */
export function isFreeCheckClientEnabled(): boolean {
  return /^(1|true|on|yes)$/i.test(readEnv("VITE_FREE_CHECK_ENABLED"));
}

/**
 * FREECHECK-ONEQ-1 - the free check grades ONLY the first question of a multi-question upload.
 * ON unless the kill switch VITE_FREE_CHECK_ONE_QUESTION_DISABLED is truthy (then the client sends every
 * question, exactly as before this lane). The server enforces the same rule on its own
 * (FREE_CHECK_ONE_QUESTION_DISABLED) - this flag only decides what THIS client sends and shows.
 */
export function isFreeCheckOneQuestionEnabled(): boolean {
  return !/^(1|true|on|yes)$/i.test(readEnv("VITE_FREE_CHECK_ONE_QUESTION_DISABLED"));
}

/**
 * FREECHECK-ONEQ-1 - the rows the server would keep: a question number above 0 and some question text. Mirrors
 * the server's `firstGradableIndex` (services/freeCheckOneQuestion.cjs) so client and server pick the SAME first question.
 */
export function isGradableQuestionRow(q: { questionNumber?: number; questionText?: string; outOfScope?: boolean } | null | undefined): boolean {
  // SUBJECT-SCOPE-1 — a question from another subject is never the one the free check grades (server: same rule).
  return Boolean(q && Number(q.questionNumber) > 0 && String(q.questionText ?? "").trim() && q.outOfScope !== true);
}

/** Index of the first gradable row, falling back to 0 exactly like the server. */
export function firstGradableQuestionIndex(questions: Array<{ questionNumber?: number; questionText?: string; outOfScope?: boolean }>): number {
  const i = questions.findIndex((q) => isGradableQuestionRow(q));
  return i < 0 ? 0 : i;
}

/** "2", "2–5" (a run), or "2, 4 and 5" (a gap): the question numbers a sentence names. Pure. */
export function freeCheckQuestionRange(numbers: number[]): string {
  const n = [...new Set(numbers.filter((x) => Number.isFinite(x)))].sort((a, b) => a - b);
  if (n.length === 0) return "";
  if (n.length === 1) return String(n[0]);
  const isRun = n.every((x, i) => i === 0 || x === n[i - 1] + 1);
  if (isRun) return `${n[0]}\u2013${n[n.length - 1]}`;
  return `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}

/* ─────────────────────────── wire names ─────────────────────────── */

/** The marker header the server's free-check admission reads (1a). */
export const FREE_CHECK_MARKER_HEADER = "X-Lazytopper-Free-Check";
export const FREE_CHECK_MARKER_VALUE = "1";
/** The App Check header name the Firebase Web SDK convention uses (1a). */
export const APP_CHECK_HEADER = "X-Firebase-AppCheck";

/**
 * R4 — the reCAPTCHA Enterprise SITE key. PUBLIC by design (it ships in every page that
 * uses it); committed as a config constant, per the ruling. An env override exists for a
 * preview project only. The App Check DEBUG token is a different thing and is NEVER
 * committed: it is read from `VITE_APPCHECK_DEBUG_TOKEN` at init, for previews/local.
 */
export const FREE_CHECK_RECAPTCHA_SITE_KEY = "6LduD84tAAAAALrC9M8KlfaSX8VlGZEP3PTZDBcs";

function recaptchaSiteKey(): string {
  return readEnv("VITE_APPCHECK_RECAPTCHA_SITE_KEY") || FREE_CHECK_RECAPTCHA_SITE_KEY;
}

/**
 * OR-8 — EVERY free-check sign-in prompt points here: the save prompt, the "used" line
 * and all three refusal lines. `/login` is the one door that serves new AND returning
 * students (its new/returning toggle), so nobody who used the free check is stranded on
 * a create-only form. The redirect value `/check-improve` is internal, carries no
 * letter-led `x:` token (Login.tsx's guard) and no `/app/` (the router basename adds it).
 */
export const FREE_CHECK_SIGNIN_PATH = "/login?redirect=%2Fcheck-improve";

/**
 * FREECHECK-2 · F3 (FU-SIGNIN-REDIRECT-EXITS) — the sign-in door's `?redirect=` must
 * survive a detour to /pricing and back. The login page's offer links carry it to
 * /pricing, and /pricing hands it back to /login; neither ever navigates TO it.
 *
 * A value is passed on only if it is a safe INTERNAL path — the same rule Login.tsx's
 * `isSafeInternalPath` applies (a leading "/", no "//" or backslash, no `scheme:`
 * token). Anything else is dropped, so a crafted link cannot smuggle an external
 * target through /pricing. Login re-checks it on arrival regardless.
 */
export function safeSigninRedirect(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\")) return null;
  if (/[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return null;
  return trimmed;
}

/** `base` with `redirect=<safe path>` appended (or `base` unchanged when there is none). */
export function withSigninRedirect(base: string, redirect: string | null): string {
  if (!redirect) return base;
  return `${base}${base.includes("?") ? "&" : "?"}redirect=${encodeURIComponent(redirect)}`;
}

/* ─────────────────────────── refusals ─────────────────────────── */

export const FREE_CHECK_REFUSAL_REASONS = [
  "ceiling_reached",
  "budget",
  "app_check_missing",
  "app_check_invalid",
  "unavailable",
] as const;
export type FreeCheckRefusalReason = (typeof FREE_CHECK_REFUSAL_REASONS)[number];

/** Narrow a wire value to a known reason. Anything unrecognised is `unavailable`. */
export function toRefusalReason(raw: unknown): FreeCheckRefusalReason {
  const s = String(raw ?? "");
  return (FREE_CHECK_REFUSAL_REASONS as readonly string[]).includes(s)
    ? (s as FreeCheckRefusalReason)
    : "unavailable";
}

/**
 * The server refused a free check (403 `free_check_refused`), or this browser could not
 * produce an App Check token to ask with. Distinct from DailyLimitError (429) and
 * PremiumRequiredError (402) so a caller can map it to its own copy — and so aiClient
 * never `console.error`s an expected refusal.
 */
export class FreeCheckRefusedError extends Error {
  readonly reason: FreeCheckRefusalReason;
  readonly resetAt: string | null;

  constructor(reason: FreeCheckRefusalReason, resetAt: string | null = null) {
    super(refusalCopy(reason));
    this.name = "FreeCheckRefusedError";
    this.reason = reason;
    this.resetAt = resetAt;
  }
}

export function isFreeCheckRefusedError(err: unknown): err is FreeCheckRefusedError {
  return err instanceof FreeCheckRefusedError;
}

/* ─────────────────────────── student copy (spec §2, as amended) ─────────────────────────── */

export const FREE_CHECK_COPY = {
  /** CI-UPLOAD-Q-1 — the Upload-question hint for a signed-out free check (marks question 1 only). */
  uploadHintFree:
    "Upload a photo or PDF of your question paper. Your free check marks question 1 \u2014 sign up for a 3-day free trial to mark every question.",
  /** After a free result. */
  afterResult: "Sign up free to save this and build your mistake pattern.",
  /**
   * R1 — the browser has already used its free check. SIGNUP-NUDGE-1 (owner spec §2 S1,
   * word for word): a headline, then either the waiting result's summary line or
   * `usedChecked`, then the body and the trial line. TRIAL-ON-SIGNUP-1b: the trial line is
   * the shared general line (`TRIAL_WORDING`).
   */
  usedTitle: "Your free check is done ✅",
  /** S1b — shown when no result is waiting on this device (none, expired, or unreadable). */
  usedChecked: "Your answer was checked like a CBSE examiner.",
  usedBody: "Sign up in one tap to keep this result and keep checking answers.",
  get usedTrial(): string {
    return TRIAL_WORDING.generalLine;
  },
  /** S2 — the sign-in link label on the free result's top bar. */
  keepThis: "Sign up free to keep this",
  /** R3 / R5 — `ceiling_reached` and `budget`. */
  quota:
    "Today's free checks are all used up. Come back tomorrow — or sign up free now and start your 3-day trial to check today.",
  /** `app_check_missing` / `app_check_invalid` ONLY (OR-14). */
  browser: "We couldn't start a free check in this browser. Sign up free and your 3-day trial covers it.",
  /**
   * OR-14 — `unavailable` gets its own line. It is also what a plain 402 in free mode maps
   * to (the client flag on, the server's free check off), so it must not blame the browser.
   */
  unavailable: "Free checks aren't available right now. Sign up free and your 3-day trial covers it.",
  /**
   * R9 — the trial offer after a saved free result. TRIAL-ON-SIGNUP-1b: the general line's
   * two sentences, with the trial's end date between them (the T2 confirmation's order).
   */
  offerTitle: "Your answer is saved.",
  offerBody: (endsOn: string) =>
    `${TRIAL_WORDING.tryLine} Ends ${endsOn}. ${TRIAL_WORDING.afterLine}`,
  /** OR-7 — replaces the "<3 − n> more checks…" line. Promises no threshold. */
  offerPattern: "Every answer you check helps build your mistake pattern.",
  offerStart: "Start my free trial",
  offerLater: "Maybe later",
  /**
   * TRIAL-ON-SIGNUP-1 · T2 — a NEW account's trial already started at sign-up, so the
   * offer is replaced by this confirmation. Owner copy, word for word (TRIAL-ON-SIGNUP-1b
   * addendum): "Your 3-day trial is on ✅ Ends <date>. No card, nothing to cancel. After
   * that, keep free Basic or upgrade to Premium at {MONTHLY_INLINE}." — <date> is the
   * trial's real end date ("8 October 2026").
   */
  confirmTitle: "Your 3-day trial is on ✅",
  confirmBody: (endsOn: string) =>
    `Ends ${endsOn}. No card, nothing to cancel. ${TRIAL_WORDING.afterLine}`,
  confirmCta: "Check my next answer",
  /** The one sign-in link label every free-check prompt uses. */
  signUpCta: "Sign up free",
  /** FREECHECK-ONEQ-1 - before grading, a signed-out visitor with more than one question on the page. */
  oneQuestionPreGrade: (n: number) =>
    `Your free check marks question ${n}. Sign up for a 3-day free trial to mark the whole page.`,
  /** FREECHECK-ONEQ-1 - the scorecard line, from the question that was actually marked. */
  oneQuestionMarked: (n: number) => `Your free check marked question ${n}.`,
  /** FREECHECK-ONEQ-1 - the locked rows' heading and the line under them. `range` from freeCheckQuestionRange. */
  lockedTitle: "Not marked yet",
  lockedLine: (range: string, plural: boolean) =>
    `Start your 3-day free trial to get marks for question${plural ? "s" : ""} ${range}.`,
  lockedChip: "Locked",
  /** FREECHECK-ONEQ-1 - the restored (signed-up) card: the rest is not marked yet and the page is not kept. */
  restoredLockedLine: (range: string, plural: boolean) =>
    `Question${plural ? "s" : ""} ${range} ${plural ? "are" : "is"} not marked yet. Open the Answer Checker, add this page again, and your 3-day free trial marks the rest.`,
  markRest: "Mark the rest now",
  /** FREECHECK-2 · F2 — the save could not reach the network. Retried on `online`. */
  saveOffline: "You're offline — we'll save your answer as soon as you're back.",
  /** FREECHECK-2 · F2 — any other failed save. Never an endless "Saving…". */
  saveFailed: "We couldn't save your answer. Try again.",
  saveRetry: "Try again",
} as const;

export function refusalCopy(reason: FreeCheckRefusalReason): string {
  if (reason === "ceiling_reached" || reason === "budget") return FREE_CHECK_COPY.quota;
  if (reason === "unavailable") return FREE_CHECK_COPY.unavailable;
  return FREE_CHECK_COPY.browser;
}

/* ─────────────────────────── App Check (R4) ─────────────────────────── */

type AppCheckModule = typeof import("firebase/app-check");

/**
 * The initialised instance TOGETHER WITH the module it came from. The token path uses
 * this module's own `getLimitedUseToken` instead of importing `firebase/app-check` a
 * second time: one dynamic import, resolved once, shared by every concurrent caller
 * (the N per-question detects fire together).
 */
interface AppCheckHandle {
  appCheck: import("firebase/app-check").AppCheck;
  getLimitedUseToken: AppCheckModule["getLimitedUseToken"];
}

let appCheckInit: Promise<AppCheckHandle | null> | null = null;

async function initAppCheck(): Promise<AppCheckHandle | null> {
  const { app } = await import("./firebaseClient");
  // Firebase is unconfigured (no VITE_FIREBASE_* env): there is no app to attest.
  if (!app) return null;
  const mod = await import("firebase/app-check");
  const debugToken = readEnv("VITE_APPCHECK_DEBUG_TOKEN");
  if (debugToken) {
    // Previews / local only. Read from env at init time, never committed; the SDK reads
    // this global inside initializeAppCheck().
    (globalThis as { FIREBASE_APPCHECK_DEBUG_TOKEN?: string }).FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken;
  }
  const appCheck = mod.initializeAppCheck(app, {
    provider: new mod.ReCaptchaEnterpriseProvider(recaptchaSiteKey()),
    // Only limited-use tokens are ever sent, so there is nothing to keep refreshed.
    isTokenAutoRefreshEnabled: false,
  });
  return { appCheck, getLimitedUseToken: mod.getLimitedUseToken };
}

/**
 * The App Check MODULE SINGLETON. A second `initializeAppCheck()` on the same app with
 * different options throws `appCheck/already-initialized` (U2, measured), so it is
 * initialised exactly once and every caller shares the promise. A failed or impossible
 * init is not cached, so a later call can try again.
 *
 * Called lazily — by the free-check page for a signed-out visitor, never from main.tsx.
 */
export function ensureFreeCheckAppCheck(): Promise<AppCheckHandle | null> {
  if (!appCheckInit) {
    appCheckInit = initAppCheck().then(
      (instance) => {
        if (!instance) appCheckInit = null;
        return instance;
      },
      () => {
        appCheckInit = null;
        return null;
      },
    );
  }
  return appCheckInit;
}

/**
 * A FRESH limited-use App Check token — one per request (OR-13 item 4). Never the
 * cached `getToken()`: the server consumes every token it verifies.
 */
export async function freshLimitedUseToken(): Promise<string> {
  const handle = await ensureFreeCheckAppCheck();
  if (!handle) throw new FreeCheckRefusedError("app_check_missing");
  let token = "";
  try {
    token = (await handle.getLimitedUseToken(handle.appCheck)).token;
  } catch {
    token = "";
  }
  if (!token) throw new FreeCheckRefusedError("app_check_missing");
  return token;
}

/**
 * The headers of ONE free-check request. JSON content type, the marker, and a token
 * minted for this request alone. Deliberately no identity headers of any kind.
 */
export async function freeCheckJsonHeaders(): Promise<Record<string, string>> {
  const token = await freshLimitedUseToken();
  return {
    "Content-Type": "application/json",
    [FREE_CHECK_MARKER_HEADER]: FREE_CHECK_MARKER_VALUE,
    [APP_CHECK_HEADER]: token,
  };
}

/** Test seam: forget the singleton so each test starts from an uninitialised module. */
export function __resetFreeCheckAppCheckForTests(): void {
  appCheckInit = null;
}

/* ─────────────────────────── R1 — one free check per browser, ever ─────────────────────────── */

/**
 * ★ THE KEY MUST NOT START WITH `lazytopper.` (N14). The DPDP erasure sweep removes every
 * key with that prefix (accountDataService.ts), so a prefixed mark would be RE-ARMED by
 * erasing an account — a free check per erasure. This key survives it by construction.
 */
export const FREE_CHECK_USED_KEY = "ltFreeCheck.used.v1";

export function hasUsedFreeCheck(): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(FREE_CHECK_USED_KEY) !== null;
  } catch {
    return false;
  }
}

function markFreeCheckUsed(): void {
  try {
    window.localStorage.setItem(FREE_CHECK_USED_KEY, "1");
  } catch {
    /* storage refused: the server's ceiling + App Check still bound it */
  }
}

/* ─────────────────────────── R8 — the result waits on the device ─────────────────────────── */

/** Where the free result waits for sign-in. Text only (no image ever stored). */
export const FREE_CHECK_PENDING_KEY = "ltFreeCheck.pending.v1";

interface PendingBase {
  v: 1;
  /** Grade time (ms). recordAttempt keeps it as the attempt's timestamp (N14). */
  gradedAt: number;
  /** DesktopSubject ("Maths" | "Science"). */
  subject: string;
  topicName: string;
  topicSlug: string;
  /** Whether the student touched the topic correction (drives topicSource). */
  topicTouched: boolean;
}

export interface PendingSingleFreeCheck extends PendingBase {
  kind: "single";
  question: string;
  marksSource: "stated" | "inferred" | "fallback" | "user" | null;
  detectionOverride: DetectionOverrideLog | null;
  graded: CheckSolutionResponse;
}

export interface PendingMultiFreeCheck extends PendingBase {
  kind: "multi";
  questions: Array<{ questionNumber: number; questionText: string }>;
  response: WorksheetGradeResponse;
}

export type PendingFreeCheck = PendingSingleFreeCheck | PendingMultiFreeCheck;

/** Drop any key that could carry an image, at any depth. The shapes carry none today. */
function textOnly<T>(value: T): T {
  return JSON.parse(
    JSON.stringify(value, (key, v) => (/^image(Base64|MimeType)$/.test(key) ? undefined : v)),
  ) as T;
}

function isPending(v: unknown): v is PendingFreeCheck {
  const p = v as Partial<PendingFreeCheck> | null;
  if (!p || p.v !== 1) return false;
  if (p.kind === "single") return Boolean((p as PendingSingleFreeCheck).graded);
  if (p.kind === "multi") return Boolean((p as PendingMultiFreeCheck).response?.results);
  return false;
}

/* ─────────── OR-18 — a waiting result expires, and replays only with sign-in intent ─────────── */

/**
 * OR-18 — a waiting result older than TWO HOURS (by `gradedAt`) is treated as absent and
 * deleted the moment it is peeked. A result nobody claimed on a shared device must not
 * sit there for the next person who signs in.
 */
export const FREE_CHECK_PENDING_MAX_AGE_MS = 2 * 60 * 60 * 1000;

/**
 * OR-18 — the SIGN-IN INTENT marker. Written to `sessionStorage` (this tab only) when a
 * free-check sign-in link is clicked, holding the waiting result's `gradedAt`. The R8
 * replay runs only if it is present AND equals the waiting result's `gradedAt`, so a
 * different person who signs in on the same device (another tab, a later visit, the
 * navbar's own "Log in") saves nothing. sessionStorage survives same-tab navigation —
 * the /login round trip, the Google popup, the phone OTP — so OR-8's flow is unchanged.
 * Like the R1 key, it does NOT start with `lazytopper.` (N14).
 */
export const FREE_CHECK_SIGNIN_INTENT_KEY = "ltFreeCheck.signinIntent.v1";

let freeCheckClock: () => number = () => Date.now();

/** The clock the expiry reads. Injectable in tests only. */
export function freeCheckNow(): number {
  return freeCheckClock();
}

/** Test seam: pin the expiry clock (null restores `Date.now`). */
export function __setFreeCheckClockForTests(clock: (() => number) | null): void {
  freeCheckClock = clock ?? (() => Date.now());
}

/** Older than two hours — or with no usable grade time, which can never be aged. */
function isExpired(p: PendingFreeCheck, nowMs: number): boolean {
  const gradedAt = Number(p.gradedAt);
  if (!Number.isFinite(gradedAt)) return true;
  return nowMs - gradedAt > FREE_CHECK_PENDING_MAX_AGE_MS;
}

function removePendingFreeCheck(): void {
  try {
    window.localStorage.removeItem(FREE_CHECK_PENDING_KEY);
  } catch {
    /* ignore */
  }
}

export function peekPendingFreeCheck(): PendingFreeCheck | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(FREE_CHECK_PENDING_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPending(parsed)) return null;
    // OR-18 — expired: absent, and deleted here, when peeked.
    if (isExpired(parsed, freeCheckNow())) {
      removePendingFreeCheck();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * FREECHECK-2 · F1 (FU-FREECHECK-SHARED-TAB) — "this result was PRODUCED in this tab".
 * Written to `sessionStorage` (this tab only) at the same moment the result is stored
 * (recordFreeCheckSuccess), holding its `gradedAt`. The OR-18 sign-in marker is written
 * ONLY if this flag matches the waiting result, so a second person in a DIFFERENT tab —
 * who can see the waiting result in shared localStorage but never produced it — can no
 * longer claim it by clicking a sign-in link. Same tab: unchanged.
 * Like the other keys, it does NOT start with `lazytopper.` (N14).
 */
export const FREE_CHECK_PRODUCED_HERE_KEY = "ltFreeCheck.producedHere.v1";

function markFreeCheckProducedHere(gradedAt: number): void {
  try {
    window.sessionStorage.setItem(FREE_CHECK_PRODUCED_HERE_KEY, String(gradedAt));
  } catch {
    /* no sessionStorage → no flag → no marker → no save (fail closed) */
  }
}

/** F1 — was the result graded at `gradedAt` produced in THIS tab? */
export function wasFreeCheckProducedHere(gradedAt: number): boolean {
  try {
    const flag = window.sessionStorage.getItem(FREE_CHECK_PRODUCED_HERE_KEY);
    return flag !== null && flag === String(gradedAt);
  } catch {
    return false; // unreadable → not provably this tab's → fail closed
  }
}

/**
 * OR-18 — called on the click of EVERY free-check sign-in link (FREE_CHECK_SIGNIN_PATH):
 * the panels' link and the scorecard's "Sign up free" row. Records that THIS tab is
 * going to sign in to save THIS waiting result. With nothing waiting there is nothing to
 * intend, so any old marker is cleared instead. If sessionStorage is unavailable no
 * marker is written, and so nothing is ever saved: fail closed.
 *
 * FREECHECK-2 · F1 — and only if THIS tab produced the waiting result (the
 * `producedHere` flag matches its `gradedAt`). Otherwise any old marker is cleared too.
 * F3 — the /pricing → /login links that carry the door's `?redirect=` call this as well.
 */
export function markFreeCheckSigninIntent(): void {
  const pending = peekPendingFreeCheck();
  try {
    if (pending && wasFreeCheckProducedHere(pending.gradedAt)) {
      window.sessionStorage.setItem(FREE_CHECK_SIGNIN_INTENT_KEY, String(pending.gradedAt));
    } else {
      window.sessionStorage.removeItem(FREE_CHECK_SIGNIN_INTENT_KEY);
    }
  } catch {
    /* no sessionStorage → no marker → no save (fail closed) */
  }
}

/** OR-18 — does this tab hold a sign-in marker for exactly this `gradedAt`? */
export function hasFreeCheckSigninIntentFor(gradedAt: number): boolean {
  try {
    const marker = window.sessionStorage.getItem(FREE_CHECK_SIGNIN_INTENT_KEY);
    return marker !== null && marker === String(gradedAt);
  } catch {
    return false; // unreadable → no marker → no save (fail closed)
  }
}

/** OR-18 — cleared after every replay, whether it saved or failed. */
export function clearFreeCheckSigninIntent(): void {
  try {
    window.sessionStorage.removeItem(FREE_CHECK_SIGNIN_INTENT_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * OR-18 — a waiting, unexpired result that THIS tab signed in to save (the marker
 * matches). Anything else is not replayable: it is left on the device to expire.
 */
export function hasReplayablePendingFreeCheck(): boolean {
  const pending = peekPendingFreeCheck();
  return pending !== null && hasFreeCheckSigninIntentFor(pending.gradedAt);
}

export function hasPendingFreeCheck(): boolean {
  return peekPendingFreeCheck() !== null;
}

/* ─────────── SIGNUP-NUDGE-1 — what the waiting result says, for the student only ─────────── */

/** S1b / S2 — at most this many mistake tags are shown. */
export const FREE_CHECK_SUMMARY_MAX_TAGS = 3;

/* The tag vocabulary is the owner's three groups from lib/mistakeDisplay (SCORECARD-MI-1):
 * Knowledge gap (conceptual) · Exam technique (presentation) · Careless (calculation + silly),
 * in that order when counts tie. The cap of 3 can bind now that there are three groups. */

export interface FreeCheckSummaryTag {
  label: string;
  count: number;
}

export interface FreeCheckResultSummary {
  /** Null when the waiting result has no usable score / max — never a made-up number. */
  marks: { score: number; max: number } | null;
  /** Largest count first, at most FREE_CHECK_SUMMARY_MAX_TAGS, only counts > 0. */
  tags: FreeCheckSummaryTag[];
}

function wholeCount(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function usableMarks(score: unknown, max: unknown): { score: number; max: number } | null {
  const s = Number(score);
  const m = Number(max);
  if (!Number.isFinite(s) || !Number.isFinite(m) || m <= 0 || s < 0 || s > m) return null;
  return { score: s, max: m };
}

/**
 * SIGNUP-NUDGE-1 — a READ-ONLY summary of the result waiting on this device, for the
 * used block and the free result's top bar (spec §2 S1b / S2). It reads ONLY
 * `peekPendingFreeCheck()` — so an expired result (OR-18, two hours) is absent here too —
 * and writes nothing of its own. Nothing it returns is sent anywhere (S3).
 *
 *   single  → `graded.marksAwarded` / `graded.totalMarks`, tags from `graded.mistakeSummary`
 *   multi   → `response.gradedMarksAwarded` / `response.gradedMarksTotal` (the honest graded
 *             subtotal, pending pages excluded), tags summed over the READ questions only
 *
 * Null when nothing is waiting, or when the waiting result has neither a usable score nor
 * a single tag (the caller then shows its plain line).
 */
export function summarizePendingFreeCheck(): FreeCheckResultSummary | null {
  const pending = peekPendingFreeCheck();
  if (!pending) return null;

  let marks: FreeCheckResultSummary["marks"];
  // SCORECARD-MI-1 — the ONE count function: no type on a question that lost no mark.
  let counts = zeroCounts();
  if (pending.kind === "single") {
    marks = usableMarks(pending.graded.marksAwarded, pending.graded.totalMarks);
    counts = effectiveTypeCounts(pending.graded);
  } else {
    marks = usableMarks(pending.response.gradedMarksAwarded, pending.response.gradedMarksTotal);
    for (const g of pending.response.results ?? []) {
      if (!g.couldNotRead) counts = addCounts(counts, effectiveTypeCounts(g));
    }
  }

  const tags = groupRows(counts).map(({ group, count }) => ({
    label: group.label,
    count: wholeCount(count),
  }))
    .filter((t) => t.count > 0)
    // Array.prototype.sort is stable: equal counts keep the group order above.
    .sort((a, b) => b.count - a.count)
    .slice(0, FREE_CHECK_SUMMARY_MAX_TAGS);

  if (!marks && tags.length === 0) return null;
  return { marks, tags };
}

/**
 * Read AND remove, synchronously — the replay's exactly-once guarantee. A second caller
 * (a StrictMode re-run, a second tab) finds nothing to replay.
 */
export function claimPendingFreeCheck(): PendingFreeCheck | null {
  const pending = peekPendingFreeCheck();
  removePendingFreeCheck();
  return pending;
}

/** Put a claimed result back (the replay threw before it could be written). */
export function restorePendingFreeCheck(pending: PendingFreeCheck): void {
  try {
    window.localStorage.setItem(FREE_CHECK_PENDING_KEY, JSON.stringify(textOnly(pending)));
  } catch {
    /* ignore */
  }
}

/**
 * ★ THE ONLY PLACE THE R1 MARK IS SET — called from a SUCCESSFUL free grade only, after
 * the grader answered `ok`. The result is written first (R8: it must be on the device
 * before the student can navigate to sign in), then the mark.
 *
 * FREECHECK-2 · F1 — and the `producedHere` flag for THIS tab. Only here: a replay that
 * puts a claimed result back (restorePendingFreeCheck) is not a new production.
 */
export function recordFreeCheckSuccess(pending: PendingFreeCheck): void {
  restorePendingFreeCheck(pending);
  markFreeCheckProducedHere(pending.gradedAt);
  markFreeCheckUsed();
}
