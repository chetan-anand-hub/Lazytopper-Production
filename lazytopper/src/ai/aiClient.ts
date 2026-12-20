// src/ai/aiClient.ts
// Thin client for talking to LazyTopper AI gateway (mentor, step solution, grading, detection).
// MLT-RETIRE-1: generateMoreLikeThis was deleted - POST /api/more-like-this now answers 410.
// Uses relative /api/* calls so it works in dev (Vite proxy) and prod.

import type {
  MentorImageMimeType,
  MentorMode as MentorModeCore,
  MentorGatewayData,
} from "../types/mentor";

/**
 * Supported mentor modes.  In addition to the original modes (plan, solve, explain,
 * coach and mindset) we define topic‑level modes for TopicHub/Trends flows.
 *
 * - `topic_explain`: Explain a topic from basics for a Class 10 CBSE student.
 * - `topic_exam_tips`: Provide exam strategy and high‑yield tips on how to
 *   score 95+ in a given topic or unit.  These extended modes allow
 *   downstream pages (TopicHub and Trends) to route to the mentor
 *   service without overloading the regular explain/solve flows.
 */
export type MentorMode = MentorModeCore;

export interface MentorPayload {
  subject: string;              // "Maths" | "Science" | etc.
  topicKey?: string;            // e.g. "MATH-REAL-NUMBERS"
  conceptKey?: string;
  questionText?: string;        // for explain/solve modes
  studentQuestion?: string;     // for chat-style followups
  marks?: number;
  daysLeft?: number;
  hoursPerDayTotal?: number;
  targetPercent?: number;
  extraNotes?: string;
  imageBase64?: string;
  imageMimeType?: MentorImageMimeType;
  imageName?: string;
}

export interface MentorPersona {
  id: string;
  coreRules?: string[];
  description?: string;
}

export interface MentorResponse {
  mode: MentorMode;
  data: MentorGatewayData;
  meta?: {
    systemPromptUsed?: string;
    personaId?: string;
    model?: string;
  };
}

import { paidJsonHeaders, UID_HEADER, SignInAgainError, REAUTH_MESSAGE } from "./paidCallHeaders";
import type { GradingHttpResponse, GradingStageListener } from "./gradingTransport";
import type { GradingJobOptions } from "./gradingJobs";

/* ── AUTHGATE-FIX-1: one silent token refresh ─────────────────────────────────
   The server answers 401 `reauth_required` when the ID token a call carried did not
   verify (most often: it had just expired). The student did nothing wrong, so the call
   forces a fresh Firebase ID token and is sent ONCE more, automatically. Only a second
   refusal reaches the student, as SignInAgainError("Please sign in again to continue.").
   A call that carried no token (signed out, or a free check) is never retried. */

/** The server's status and code for a token that did not verify (entitlement.cjs). */
const REAUTH_STATUS = 401;
const REAUTH_ERROR = "reauth_required";

type HttpLike = Pick<Response, "ok" | "status" | "text">;

/** True when this response is the server asking for a fresh token. Reads the body once
 *  and returns a re-readable copy, because a fetch body can be read only once. */
async function readReauth(res: HttpLike): Promise<{ res: HttpLike; reauth: boolean }> {
  if (res.status !== REAUTH_STATUS) return { res, reauth: false };
  const text = await res.text();
  let reauth = false;
  try {
    reauth = (JSON.parse(text) as { error?: unknown })?.error === REAUTH_ERROR;
  } catch {
    reauth = false;
  }
  return { res: { ok: res.ok, status: res.status, text: async () => text }, reauth };
}

/**
 * Send with `headers`; on a 401 `reauth_required` for a call that carried a token, build
 * fresh headers (forced token refresh) and send exactly once more. The second answer is
 * final — handleJsonResponse turns a second refusal into SignInAgainError(REAUTH_MESSAGE).
 */
async function sendWithTokenRefresh(
  headers: Record<string, string>,
  send: (headers: Record<string, string>) => Promise<HttpLike>,
  refreshedHeaders: () => Promise<Record<string, string>>,
): Promise<HttpLike> {
  const first = await readReauth(await send(headers));
  if (!first.reauth || !headers.Authorization) return first.res;
  let retryHeaders: Record<string, string>;
  try {
    retryHeaders = await refreshedHeaders();
  } catch (err) {
    if (err instanceof Error && err.name === "SignInAgainError") throw new SignInAgainError(REAUTH_MESSAGE);
    throw err;
  }
  return send(retryHeaders);
}

/** The paid JSON headers again, with a FORCED token refresh, plus any extra headers. */
function refreshedPaidHeaders(extra: Record<string, string> = {}): () => Promise<Record<string, string>> {
  return async () => ({ ...(await paidJsonHeaders({ forceRefresh: true })), ...extra });
}

/**
 * FREE-CHECK-1b — per-call options for the three Check & Improve endpoints.
 *
 * `freeCheck: true` sends the free-check marker + a FRESH limited-use App Check token
 * INSTEAD of the paid identity headers (never both: a free check is the P2 anonymous
 * shape). OPT-IN and per call: omitted — as every existing caller omits it — the
 * request is byte-identical to before, and no other endpoint in this file accepts it.
 *
 * ★ `freeCheckClient` is imported LAZILY, only on a free-check path, and that is
 * load-bearing: `server/services/entitlement.test.cjs` (A11) transpiles THIS file and
 * runs it under plain Node with only `./paidCallHeaders` stubbed. A new STATIC import
 * here fails that server suite with MODULE_NOT_FOUND; a deferred one is never reached.
 */
export interface PaidCallOptions {
  freeCheck?: boolean;
  /** FAIR-USE-1 (U1): the grading surface, sent as X-Lazytopper-Surface. Omitted -> the server counts check-improve. */
  surface?: "quick-practice" | "check-improve" | "chapter-test" | "full-mock" | "worksheet";
  /** FAIR-USE-2 (F3): the paper's EXISTING id (its worksheetId). With a paper surface
   *  (chapter-test / full-mock / worksheet) the grade call mints a server-issued pass for
   *  this paper — once, cached in memory — and sends it as X-Lazytopper-Paper. Without a
   *  pass the server counts the grade per question as check-improve. */
  paperKey?: string;
  /** LOW-END-1 R2: stage updates for THIS grade (Uploading NN% -> Sent ✓ -> Grading… ->
   *  Done, or offline). Grading calls only (check-solution, grade-worksheet). Passing it
   *  sends the request by XHR so upload progress can be reported; omitted, the request
   *  goes by fetch. Either way R1's timeout / retry / idempotency key apply. */
  onStage?: GradingStageListener;
  /** GRADING-JOBS-1 J2 — opt this ONE grade-worksheet call into a background job (contract
   *  v1.0 §2: `Prefer: respond-async`). Only the multi-question paid surfaces pass it (C&I
   *  paper, Worksheets, Chapter Test, Full Mock, Quick Practice batch > 1). Ignored on a free
   *  check and by every other endpoint. Omitted, the request is byte-identical to before. */
  job?: GradingJobOptions;
  /** GRADE-SINGLE-JOB-1 — opt this ONE check-solution call into a one-question background job (the same
   *  `Prefer: respond-async` contract). The SERVER decides (switch GRADING_SINGLE_JOBS): off, it answers today's
   *  200 and the call behaves exactly as before. Only the signed-in Answer Checker single check passes it.
   *  Ignored on a free check and by every other endpoint. */
  singleJob?: boolean;
  /** MARK-ON-PHOTO-1: the server-signed mark pass of the Answer Checker paper this ONE answer belongs to
   *  (WorksheetGradeResponse.markPass), sent as X-Lazytopper-Mark-Pass so the mark rides that paper's slot. */
  markPass?: string;
  /** MARK-ON-PHOTO-1: the ONE question number this mark is for (X-Lazytopper-Mark-Q); sent with markPass, or (MARK-ON-PHOTO-2)
   *  with a bank paper's own paper pass (surface + paperKey) on a Chapter Test / Full Mock / Worksheet mark. */
  markQ?: number;
}

/**
 * LOW-END-1 R1/R3 — every grading POST goes through gradingTransport: a 90 s timeout,
 * up to 2 retries on a network failure / timeout / 502-504, and ONE idempotency key per
 * call (= per check attempt), the same on every retry, so the server grades and charges
 * once. Imported LAZILY for the same reason freeCheckClient is (entitlement.test.cjs A11
 * runs this file under plain Node with only ./paidCallHeaders stubbed).
 */
async function postGrading(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  opts: PaidCallOptions | undefined,
  refreshedHeaders: () => Promise<Record<string, string>>,
  /** J2: the job client picks the key (it stores it before polling). Absent → minted here. */
  keyOverride?: string,
  /** GRADE-SPEED-1 S3: this call grades exactly ONE question (check-solution; a one-question grade-worksheet,
   *  incl. the signed-out free check, which the server cuts to question 1) -> the longer per-attempt budget. */
  singleQuestion?: boolean,
): Promise<GradingHttpResponse> {
  const { sendGradingRequest, newIdempotencyKey } = await import("./gradingTransport");
  // Loaded here, not at the top: the server suites transpile this file standalone (entitlement.test.cjs A11), where a
  // top-level relative import of a sibling module cannot resolve.
  const { requestBodyTooLarge, FILES_TOO_LARGE_TOGETHER_MESSAGE } = await import("../services/uploadLimits");
  // ONE key for this check attempt — made once, here, so the token-refresh re-send
  // (AUTHGATE-FIX-1) carries the SAME key as the first send and as every network retry.
  const idempotencyKey = keyOverride ?? newIdempotencyKey();
  const payload = JSON.stringify(body);
  // UPLOAD-READ-1 PR-B (D141 F1): the TOTAL body is checked here, before any send, so an oversized batch is a
  // friendly sentence and never the edge's bare 413 (a single file is already capped by checkUploadFile).
  if (requestBodyTooLarge(payload)) {
    const err = new Error(FILES_TOO_LARGE_TOGETHER_MESSAGE);
    err.name = "UploadTooLargeError";
    throw err;
  }
  const sendOpts = {
    idempotencyKey,
    // ★ A FREE CHECK IS NOT RE-SENT AFTER A LOST REPLY OR A BARE 504. Its App Check token is LIMITED-USE
    // (minted for one request — the server refuses a replayed one), and with no uid the
    // server cannot recognise the retry. The ONE exception lives in gradingTransport
    // (GRADE-TIMEOUT-RETRY-1): a 504 whose JSON body says `retryable: true` (our grading time-out) is
    // re-sent once, with a FRESH token and the same idempotency key, overriding `maxRetries: 0` for
    // that case only. It keeps the timeout, stages and offline wait.
    ...(opts?.freeCheck ? { maxRetries: 0 } : {}),
    ...(opts?.onStage ? { onStage: opts.onStage } : {}),
    ...(singleQuestion === true ? { singleQuestion: true } : {}),
  };
  // A free check carries no token, so sendWithTokenRefresh never re-sends it.
  return sendWithTokenRefresh(
    headers,
    (h) => sendGradingRequest(url, h, payload, sendOpts),
    refreshedHeaders,
  );
}

async function freeCheckJsonHeaders(): Promise<Record<string, string>> {
  const { freeCheckJsonHeaders: headers } = await import("../services/freeCheckClient");
  return headers();
}

const API_BASE = "/api"; // Vite dev proxy or same origin in production

/* ── FAIR-USE-2 (F3): server-issued paper passes ─────────────────────────────── */

/** The header a paper grade carries its pass in (server/services/fairUse.cjs PAPER_HEADER). */
export const PAPER_PASS_HEADER = "X-Lazytopper-Paper";
/** MARK-ON-PHOTO-1 — the server's own sentence for the 4th mark of one question (server/services/markPass.cjs). */
export const MARK_LIMIT_COPY = "You've already marked this answer 3 times. To mark it again, check the whole paper again.";
export const PAPER_PASS_ENDPOINT = `${API_BASE}/usage/paper`;
const PAPER_SURFACES: ReadonlySet<string> = new Set(["chapter-test", "full-mock", "worksheet"]);
/** The server honours a pass for 24 h; the client re-mints an hour early (a re-mint of the
 *  same paper inside the server's 24 h hands back the same pass and spends nothing). */
const PAPER_PASS_CLIENT_TTL_MS = 23 * 60 * 60 * 1000;
/** After a 503 (FAIR_USE_PAPER_SECRET unset — the dark state) the client stops asking for
 *  a while: one mint attempt per 10 minutes, never one per grade, never a retry loop. */
const PAPER_PASS_UNAVAILABLE_BACKOFF_MS = 10 * 60 * 1000;

const paperPassCache = new Map<string, { token: string; mintedAt: number }>();
let paperPassUnavailableUntil = 0;

/** Test seam: forget every cached pass and the 503 back-off. */
export function resetPaperPassCacheForTests(): void {
  paperPassCache.clear();
  paperPassUnavailableUntil = 0;
}

/**
 * Mint (or reuse) the server's pass for ONE paper. Returns the pass, or null when there is
 * none to send — signed out, a 503 (passes not configured), a network fault, any other
 * failure. Null is NOT an error: the grade goes ahead without a pass, exactly as before,
 * and the server counts it per question. The ONE thing that throws is a fair-use limit
 * (409 trial_limit / 429 usage_limit, enforcement on): that is the student's answer.
 *
 * Cached per (signed-in uid, surface, paperKey), so one paper is minted once however many
 * times it is graded, and a different account in the same tab never reuses another's pass.
 */
async function paperPassFor(
  identity: Record<string, string>,
  surface: string,
  paperKey: string,
): Promise<string | null> {
  const uid = identity[UID_HEADER];
  if (!uid) return null;
  const cacheKey = `${uid}|${surface}|${paperKey}`;
  const now = Date.now();
  const cached = paperPassCache.get(cacheKey);
  if (cached && now - cached.mintedAt < PAPER_PASS_CLIENT_TTL_MS) return cached.token;
  if (now < paperPassUnavailableUntil) return null;

  let res: Response;
  try {
    res = await fetch(PAPER_PASS_ENDPOINT, {
      method: "POST",
      headers: identity,
      body: JSON.stringify({ surface, paperKey }),
    });
  } catch {
    return null;
  }
  if (res.status === 503) {
    paperPassUnavailableUntil = now + PAPER_PASS_UNAVAILABLE_BACKOFF_MS;
    return null;
  }
  if (!res.ok) {
    if (res.status === 409 || res.status === 429) {
      // Throws FairUseLimitError for a fair-use body; any other 409/429 falls through.
      try {
        await handleJsonResponse<unknown>(res);
      } catch (err) {
        if (isFairUseLimitError(err)) throw err;
      }
    }
    return null;
  }
  try {
    const body = JSON.parse(await res.text()) as { token?: unknown };
    if (typeof body?.token !== "string" || !body.token) return null;
    paperPassCache.set(cacheKey, { token: body.token, mintedAt: now });
    return body.token;
  } catch {
    return null;
  }
}

/** The X-Lazytopper-Paper header for this grade call, or {} (not a paper / no pass). */
async function paperPassHeaders(
  identity: Record<string, string>,
  opts?: PaidCallOptions,
): Promise<Record<string, string>> {
  if (!opts || opts.freeCheck || !opts.surface || !PAPER_SURFACES.has(opts.surface)) return {};
  const paperKey = typeof opts.paperKey === "string" ? opts.paperKey.trim() : "";
  if (!paperKey) return {};
  const token = await paperPassFor(identity, opts.surface, paperKey);
  return token ? { [PAPER_PASS_HEADER]: token } : {};
}
export const MENTOR_ENDPOINT = `${API_BASE}/mentor`;

/**
 * A daily cap was reached. NOT a failure — the request was well-formed, the
 * student did nothing wrong, and there is a specific time at which it works
 * again. It is a distinct type so callers can render the server's own copy
 * instead of a generic "something went wrong", which is what every AI call in
 * this file did before the rate limiter shipped (PR #537).
 *
 * `resetAt` is the next IST midnight, chosen server-side: the message says "it
 * resets tomorrow", and for an Indian student that is only true on an IST
 * boundary.
 */
const BUSY_TODAY_FALLBACK = "LazyTopper is very busy today. Come back after midnight.";

export class DailyLimitError extends Error {
  readonly limitClass: string;
  readonly resetAt: string | null;

  constructor(message: string, limitClass: string, resetAt: string | null) {
    super(message);
    this.name = "DailyLimitError";
    this.limitClass = limitClass;
    this.resetAt = resetAt;
    // NOTE: no Object.setPrototypeOf here. It is the standard guard for TS's ES5
    // class-extends-Error downlevel, but tsconfig.app.json targets ES2022, so
    // classes are native and `instanceof` already works. Adding it would be a line
    // no test can redden — verified: removing it left the suite green — and an
    // unpinnable safeguard reads as protection while proving nothing. If the
    // target is ever lowered, the instanceof test below is what will catch it.
  }
}

/** Narrow an unknown caught value to a limit response. */
export function isDailyLimitError(err: unknown): err is DailyLimitError {
  return err instanceof DailyLimitError;
}

/**
 * A paid feature the student's plan does not include (server 402, GATE-1).
 *
 * ★ WHY THIS TYPE EXISTS AT ALL. Without it the generic branch below throws
 * `new Error(details.error)` — which for a 402 is the literal string
 * `premium_required`, shown to a fifteen-year-old. Shipping the server gate
 * without this branch would ship that defect.
 *
 * ★ `message` IS ALWAYS THE SERVER'S STUDENT-FACING COPY, never the `error` code.
 * A locked feature is not a mistake the student made and must not read as one:
 * no "denied", no "unauthorised", no error code, nothing red. The `feature` and
 * `tier` fields are for callers to branch on; only `message` is ever rendered.
 *
 * Deliberately NO upgrade sheet, pricing copy, component or routing here — that
 * is GATE-2. This type is the whole client surface of GATE-1.
 *
 * (No Object.setPrototypeOf, for the same reason DailyLimitError omits it:
 * tsconfig.app.json targets ES2022, so `instanceof` already works.)
 */
/** PAPER-UPLOAD-24-1 - the words when the server's 409 check_in_progress carries none. */
export const CHECK_IN_PROGRESS_FALLBACK = "Your last upload of this paper is still being checked. Your result will appear on this paper's page — you don't need to upload again.";

/** REVEAL-ANSWER-1 - the server refused to mark a question the student revealed on this paper (409 `answer_revealed`). */
export class AnswerRevealedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AnswerRevealedError";
  }
}

export class PremiumRequiredError extends Error {
  readonly feature: string;
  readonly tier: string;
  readonly trialEndedAt: string | null;

  constructor(message: string, feature: string, tier: string, trialEndedAt: string | null) {
    super(message);
    this.name = "PremiumRequiredError";
    this.feature = feature;
    this.tier = tier;
    this.trialEndedAt = trialEndedAt;
  }
}

/** Narrow an unknown caught value to a premium-required response. */
export function isPremiumRequiredError(err: unknown): err is PremiumRequiredError {
  return err instanceof PremiumRequiredError;
}

/** FAIR-USE-2 (F4): which fair-use refusal this is. */
export type FairUseLimitKind = "trial_limit" | "usage_limit";
/** The premium cost window that was reached (usage_limit only). */
export type FairUseLimitWindow = "fiveHour" | "day" | "week" | "thirtyDay";

/**
 * A fair-use limit was reached (server fairUse.cjs, only when FAIR_USE_ENFORCE=1):
 *   409 { error: "trial_limit", remaining, resetAt }  -> kind "trial_limit", window null
 *   429 { error: "usage_limit", window, resetAt }     -> kind "usage_limit", remaining null
 * NOT a fault — nothing was graded and nothing was charged. The fields are the contract
 * FAIR-USE-UI-1 renders; `message` is plain English, never the error code.
 * (No Object.setPrototypeOf — ES2022 target, see DailyLimitError.)
 */
export class FairUseLimitError extends Error {
  readonly kind: FairUseLimitKind;
  readonly remaining: number | null;
  readonly resetAt: string | null;
  readonly window: FairUseLimitWindow | null;

  constructor(
    kind: FairUseLimitKind,
    remaining: number | null,
    resetAt: string | null,
    window: FairUseLimitWindow | null,
  ) {
    super(
      kind === "trial_limit"
        ? "You've used this part of your trial for now. It opens again soon."
        : "You've reached your fair-use limit for now. It opens again soon.",
    );
    this.name = "FairUseLimitError";
    this.kind = kind;
    this.remaining = remaining;
    this.resetAt = resetAt;
    this.window = window;
  }
}

/** Narrow an unknown caught value to a fair-use limit. */
export function isFairUseLimitError(err: unknown): err is FairUseLimitError {
  return err instanceof FairUseLimitError;
}

const FAIR_USE_WINDOWS: ReadonlySet<string> = new Set(["fiveHour", "day", "week", "thirtyDay"]);

async function handleJsonResponse<T>(res: Pick<Response, "ok" | "status" | "text">): Promise<T> {
  const text = await res.text();

  if (!res.ok) {
    let details: {
      error?: string; message?: string; raw?: string; class?: string; resetAt?: string;
      feature?: string; tier?: string; trialEndedAt?: string; reason?: string;
      remaining?: unknown; window?: unknown; code?: string;
    };
    try {
      details = JSON.parse(text);
    } catch {
      details = { raw: text };
    }

    // ── Daily cap (PR #537). Handled BEFORE the generic branch so a limit never
    //    reaches a caller as an error: no console.error (a cap is expected
    //    operation, not a fault worth alarming the console over) and a typed
    //    throw carrying the server's own message and reset time.
    if (res.status === 429 && details?.error === "daily_limit") {
      throw new DailyLimitError(
        details.message || "You've hit today's limit for this. It resets tomorrow.",
        details.class || "unknown",
        details.resetAt || null,
      );
    }

    // ── Site-wide ceiling (FU-GLOBAL-SHED). A 429 whose body says `busy_today` is NOT a fault and not the
    //    student's doing: it becomes the SAME typed limit error every surface already renders (name
    //    "DailyLimitError", so gradingErrorMessage keeps the server's own words), with the owner's
    //    sentence + the one call to action the server chose. Never the generic "Couldn't reach the marking service".
    if (res.status === 429 && details?.error === "busy_today") {
      const rawCta = (details as { cta?: unknown }).cta;
      const cta = rawCta === "plans" ? " See plans." : "";
      throw new DailyLimitError(
        `${details.message || BUSY_TODAY_FALLBACK}${cta}`,
        details.class || "global",
        details.resetAt || null,
      );
    }

    // ── Fair use (FAIR-USE-2 F4). Beside the daily cap, for the same reason: an expected
    //    refusal, not a fault — no console.error, a typed throw carrying the server's
    //    numbers. The daily_limit branch above is untouched: a 429 is a fair-use limit
    //    only when its body says `usage_limit`.
    // REVEAL-ANSWER-1 - a question the student chose to see the answer to is never marked on that paper again: the server's
    //    own sentence ("You chose to see the answer to Q7, so it can't be marked now ..."), typed so every surface shows it as is.
    if (res.status === 409 && (details as { code?: unknown })?.code === "answer_revealed") {
      throw new AnswerRevealedError(details.error || "You chose to see the answer to this question, so it can't be marked now.");
    }

    // CHECKS-POLICY-1: a paper whose included checks are used (a NEW Board Pass buyer's full paper / chapter test). Expected
    // operation, not a fault: the server's own plain sentence, no console.error, never the upgrade sheet (the student has the pass).
    if (res.status === 409 && details?.code === "paper_checks_used") {
      throw new Error(typeof details.error === "string" && details.error ? details.error : "You've used the checks on this paper.");
    }
    // PAPER-UPLOAD-24-1: this paper's own last upload is still being checked (server 'settling'): a plain retry sentence, never
    //    "checks used" and never the upgrade sheet.
    if (res.status === 409 && (details as { code?: unknown })?.code === "check_in_progress") {
      throw new Error(typeof details?.error === "string" && details.error ? details.error : CHECK_IN_PROGRESS_FALLBACK);
    }
    if (res.status === 409 && details?.error === "trial_limit") {
      throw new FairUseLimitError(
        "trial_limit",
        typeof details.remaining === "number" && Number.isFinite(details.remaining) ? details.remaining : null,
        details.resetAt || null,
        // PAPER-WALLS-1: keep the window when the server names one (a 7-day trial limit says "this week").
        typeof details.window === "string" && FAIR_USE_WINDOWS.has(details.window)
          ? (details.window as FairUseLimitWindow)
          : null,
      );
    }
    if (res.status === 429 && details?.error === "usage_limit") {
      throw new FairUseLimitError(
        "usage_limit",
        null,
        details.resetAt || null,
        typeof details.window === "string" && FAIR_USE_WINDOWS.has(details.window)
          ? (details.window as FairUseLimitWindow)
          : null,
      );
    }

    // ── Premium-gated feature (GATE-1). Handled BEFORE the generic branch for the
    //    same reason the cap above is: this is expected operation, not a fault, so
    //    no console.error, and a typed throw carrying the SERVER'S OWN student-facing
    //    copy. Falling through to the generic branch would surface the raw
    //    `premium_required` code to a student — the exact defect this branch exists
    //    to prevent, so the fallback string below is plain English too.
    if (res.status === 402 && details?.error === "premium_required") {
      throw new PremiumRequiredError(
        details.message || "This is a Premium feature. You can unlock it whenever you're ready.",
        details.feature || "unknown",
        details.tier || "free",
        details.trialEndedAt || null,
      );
    }

    // ── Token refused AGAIN after the silent refresh (AUTHGATE-FIX-1). The first 401
    //    never reaches here — sendWithTokenRefresh re-sent the call with a fresh token —
    //    so this is the one case a student is asked to sign in again. Plain English.
    if (res.status === REAUTH_STATUS && details?.error === REAUTH_ERROR) {
      throw new SignInAgainError(REAUTH_MESSAGE);
    }

    // ── Free-check refusal (FREE-CHECK-1a wire contract). Expected operation for a
    //    signed-out visitor, not a fault: a typed throw carrying the machine reason the
    //    page maps to its own copy, and no console.error.
    if (res.status === 403 && details?.error === "free_check_refused") {
      const { FreeCheckRefusedError, toRefusalReason } = await import("../services/freeCheckClient");
      throw new FreeCheckRefusedError(toRefusalReason(details.reason), details.resetAt || null);
    }

    console.error("AI API error:", res.status, details);
    throw new Error(details?.error || details?.message || "Couldn't reach the marking service. Please try again.");
  }

  try {
    return JSON.parse(text) as T;
  } catch (err) {
    console.error("Failed to parse AI API JSON:", text);
    throw err;
  }
}

/**
 * Call the mentor endpoint for any persona mode (plan / explain / solve / coach / mindset).
 */
export async function callMentor(
  mode: MentorMode,
  payload: MentorPayload,
  persona?: MentorPersona
): Promise<MentorResponse> {
  const res = await fetch(MENTOR_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      mode,
      payload,
      persona,
    }),
  });

  return handleJsonResponse<MentorResponse>(res);
}

export interface StepSolutionStep {
  stepNumber: number;
  description: string;
  working: string;
  marks: number;
}

export interface StepSolutionResponse {
  totalMarks: number;
  steps: StepSolutionStep[];
  commonMistakes?: string[];
  examTip?: string;
}

function buildLocalSolution(
  stepsArr: string[],
  finalAnswer: string | undefined,
  totalMarks: number,
  isObjective: boolean,
): StepSolutionResponse {
  const n = stepsArr.length;
  const rawMarks = stepsArr.map((_, i) => {
    if (n === 1) return totalMarks;
    if (totalMarks < 2) return totalMarks / n;
    if (i === 0 || i === n - 1) return 0.5;
    const middleCount = Math.max(1, n - 2);
    return (totalMarks - 1) / middleCount;
  }).map((m) => Math.round(m * 2) / 2);

  const currentSum = rawMarks.reduce((a, b) => a + b, 0);
  const diff = Math.round((totalMarks - currentSum) * 2) / 2;
  if (diff !== 0 && rawMarks.length > 0) {
    rawMarks[rawMarks.length - 1] = Math.max(0.5, rawMarks[rawMarks.length - 1] + diff);
  }

  const steps: StepSolutionStep[] = stepsArr.map((working, i) => {
    let description: string;
    if (i === 0) {
      description = isObjective ? "Correct answer" : "Approach and setup";
    } else if (i === n - 1 && finalAnswer) {
      description = "\u2234 " + finalAnswer;
    } else if (i === n - 1) {
      description = "Final answer";
    } else {
      description = "Step " + (i + 1);
    }
    return { stepNumber: i + 1, description, working, marks: rawMarks[i] };
  });

  return {
    totalMarks,
    steps,
  };
}

export async function fetchStepSolution(req: {
  subject: string;
  topic: string;
  question: string;
  marks: number;
  type?: string;
  section?: string;
  answer?: string;
  explanation?: string;
  solutionSteps?: string[];
  finalAnswer?: string;
}): Promise<StepSolutionResponse> {
  // Client-side fast path: use pre-written steps directly — no network call needed.
  if (req.solutionSteps && req.solutionSteps.length > 0) {
    const isObjective = /^(MCQ|Objective|Section A)$/i.test(req.type ?? "") ||
      /^A$/i.test(req.section ?? "");
    return buildLocalSolution(req.solutionSteps, req.finalAnswer, req.marks, isObjective);
  }

  const res = await sendWithTokenRefresh(
    await paidJsonHeaders(),
    (headers) => fetch(`${API_BASE}/step-solution`, { method: "POST", headers, body: JSON.stringify(req) }),
    refreshedPaidHeaders(),
  );
  return handleJsonResponse<StepSolutionResponse>(res);
}

export type MistakeType = "conceptual" | "calculation" | "silly" | "presentation";

/** A step's status. The first four are what every grader response carries. SCORECARD-MI-1
 *  PR-2: a request that sends `acceptsV2: true` may also receive
 *    - `"unattempted"` — not attempted (no type; its marks are `marksLostByType.unattempted`);
 *    - `"withdrawn"`   — ONE crossed-out attempt as its own step: `studentWork` is only the
 *      struck text, marks 0/0, no type, never in `marksLostByType`, never part of the answer.
 *  Without the flag the server never sends either (it maps unattempted to "missing"). */
export type CheckSolutionStepStatus = "correct" | "partial" | "incorrect" | "missing" | "unattempted" | "withdrawn";

export interface CheckSolutionAnnotatedStep {
  stepNumber: number;
  description: string;
  studentWork: string;
  status: CheckSolutionStepStatus;
  marksAwarded: number;
  marksDeducted: number;
  teacherAnnotation: string;
  mistakeType: MistakeType | null;
  correctedWorking: string | null;
  /** v2 · the sub-part this step belongs to ("i", "b") when known. */
  part?: string | null;
  /** v2 · what this step could earn (0 on a withdrawn step). */
  marksAvailable?: number;
  /** v2 · GRADER-CONSEQUENTIAL-1: the 1-based `stepNumber` of the earlier typed error this step's lost marks
   *  follow from. Present only on a step that lost marks with no type of its own; the loss is counted under
   *  that error's type in `marksLostByType`, and this step's own `mistakeType` stays null. */
  consequentialOf?: number;
}

/** v2 (`acceptsV2: true`) · every lost mark of one question, in exactly one bucket; the six sum
 *  to totalMarks − marksAwarded on a graded question, and are all 0 on a question that was not
 *  graded (couldNotRead / answerMismatch). Validated by lib/mistakeDisplay before any use. */
export interface GradeMarksLostByType {
  conceptual: number;
  calculation: number;
  silly: number;
  presentation: number;
  unattempted: number;
  untyped: number;
}

/** v2 · one validated value point of the marking (marks on the ½ grid, summing to the total). */
export interface GradeRubricPoint {
  point: string;
  marks: number;
}

/** v2 · the fields GRADER-CORE-1 adds, per question, for a request that sent `acceptsV2: true`
 *  (top level of /api/check-solution; each `results[]` entry of /api/grade-worksheet). All
 *  optional: a legacy response, a stored record and the signed-out free check lack them. */
export interface GradeV2Fields {
  /** true = NOT graded (unreadable page, unread MCQ option, or a withheld grade). */
  couldNotRead?: boolean;
  /** true = NOT graded: the answer does not address the question (marksAwarded is 0 — branch on
   *  this flag, never on the marks). false = graded. null = undecided → graded, no message. */
  answerMismatch?: boolean | null;
  departureKind?: "different-problem" | "invalid-method" | null;
  marksLostByType?: GradeMarksLostByType;
  rubric?: GradeRubricPoint[] | null;
  /** AC-SOLUTION-1 · DISPLAY ONLY: the complete step-marked correct solution the server already had for this
   *  question. Absent when unavailable (never an empty placeholder). Never read by grading, MI or marks. */
  modelSolution?: { steps: Array<{ description: string; working: string; marks: number }>; totalMarks: number };
  /** On an objective question: false = the chosen option could not be read. When `couldNotRead`
   *  is also true, the client shows "couldn't read this answer" (it always wins — R3). */
  objectiveResolved?: boolean | null;
  /** GRADER-SPEED-1 (Controller A's PR-3) · non-null = NOT graded and NOT charged, with the
   *  reason. Absent / null = graded normally. Read only through lib/mistakeDisplay
   *  (`gradeStateOf`), which tolerates its absence and any reason it does not know yet. */
  notGraded?: "unreadable" | "withheld" | "timeout" | "error" | "outOfScope" | null;
}

export interface CheckSolutionMistakeSummary {
  conceptual: number;
  calculation: number;
  silly: number;
  presentation: number;
}

/** Where the grading mark scale came from when `detectMarks` was requested:
 *  `stated` = printed on the question; `inferred` = AI judged from type/depth;
 *  `fallback` = AI gave no usable value (neutral default, surfaced honestly). */
export type CheckSolutionMarksSource = "stated" | "inferred" | "fallback";

/** Canonical topic vocabulary entry passed to the grader so the AI's detected
 *  topic is constrained to a real `topics.ts` key (never free text). */
export interface CheckSolutionTopicVocab {
  slug: string;
  name: string;
  subject: string;
}

export interface CheckSolutionResponse extends GradeV2Fields {
  ok: boolean;
  totalMarks: number;
  marksAwarded: number;
  percentage: number;
  annotatedSteps: CheckSolutionAnnotatedStep[];
  mistakeSummary: CheckSolutionMistakeSummary;
  teacherNote: string;
  /** MCQ-KEY-TRUST-1 — admin observability only, present only when true: a derived key disagreed
   *  with the grader's stated verdict (which decided the mark). Never rendered. */
  derivedKeyDisagreed?: boolean;
  /** The grader's objective verdict for this question (additive echo of
   *  `bankObjective || flaggedObjective`). When true, the clamp intentionally zeroed
   *  every per-step mark — the whole mark lives at answer level (PR-348) — so a step's
   *  "0 marks" is by design, not a student who scored nothing. Views read this to
   *  suppress the misleading per-step mark chip while keeping the annotations. Absent
   *  on a pre-this-change stored scorecard (falsy → old chip shown, honestly stale). */
  objective?: boolean;
  // Auto-detect echo (present only when the request set `detectMarks`).
  detectedSubject?: "Maths" | "Science" | null;
  detectedTopic?: string | null;
  marksSource?: CheckSolutionMarksSource | null;
  error?: string;
}

/**
 * SCORECARD-MI-1 PR-2 · every grading request the app makes sends `acceptsV2: true`, so the
 * grader returns the v2 fields (`marksLostByType`, `couldNotRead`, `answerMismatch`, the
 * `unattempted` / `withdrawn` step states, `rubric`, `objectiveResolved`). Without the flag the
 * server keeps today's shape exactly.
 *
 * ★ THE SIGNED-OUT FREE CHECK IS THE ONE EXCEPTION: its request shape is fixed (spec §1 —
 * `freeCheckClient.ts` request shape forbidden), so a `freeCheck` call is sent byte-unchanged
 * and its legacy answer is rendered honestly in counts. [FU-B15-FREECHECK-V2]
 */
function withAcceptsV2<T extends object>(req: T, opts?: PaidCallOptions): T | (T & { acceptsV2: true }) {
  return opts?.freeCheck ? req : { ...req, acceptsV2: true as const };
}

export async function checkSolutionImage(req: {
  subject?: string;
  topic?: string;
  question: string;
  marks?: number;
  /** Opt-in: the AI determines marks/subject/topic from the question (Check &
   *  Improve). When false/absent, the caller-supplied marks stay authoritative
   *  (Quick Practice / SolutionChecker — unchanged). */
  detectMarks?: boolean;
  /** Canonical topics the AI may choose `detectedTopic` from (auto-detect only). */
  topicVocabulary?: CheckSolutionTopicVocab[];
  imageBase64?: string;
  imageMimeType?: string;
  textAnswer?: string;
  solutionSteps?: string[];
  finalAnswer?: string;
  /** Objective signals (ALL optional, ADDITIVE). Bank-sourced Check & Improve forwards
   *  `section`/`format`/`answer`/`options` so the grader scores the MCQ deterministically
   *  (0 or full); a keyless upload forwards `objective` (from the detect step) so the
   *  grader clamps a ≤1-mark objective question off the model's binary verdict. When
   *  none are sent, grading is byte-identical to before. */
  section?: string;
  format?: string;
  answer?: string;
  /** MCQ-KEY-TRUST-1 — Answer Checker only (the server drops it on any other surface). */
  answerSource?: "printed" | "derived";
  options?: string[];
  objective?: boolean;
  /** DURABLE-CI-1 — the Answer Checker single check's record plan (text only): when its background job ends, the server saves the
   *  check into the student's account even if the page was closed. Ignored by the synchronous path. */
  recordPlan?: unknown;
}, opts?: PaidCallOptions): Promise<CheckSolutionResponse> {
  const surface: Record<string, string> = opts?.surface ? { "X-Lazytopper-Surface": opts.surface } : {};
  // GRADE-SINGLE-JOB-1: a background job ONLY when the caller opted in — never a free check (no uid: the server
  // could never make it a job). The request body and headers are today's, plus `Prefer: respond-async`.
  if (opts?.singleJob && !opts.freeCheck) {
    const { gradeSingleJob, PREFER_HEADER, PREFER_ASYNC_VALUE } = await import("./gradingJobs");
    const identity = await paidJsonHeaders();
    const userStage = opts.onStage;
    // The transport says "Done" on any 2xx — a 202 too. On this path "Done" is said when the RESULT arrives.
    const submitOpts: PaidCallOptions = userStage
      ? { ...opts, onStage: (stage) => { if (stage.kind !== "done") userStage(stage); } }
      : opts;
    return gradeSingleJob<CheckSolutionResponse>(withAcceptsV2(req, opts), {
      submit: (payload, sendOpts) => {
        const sendExtra = sendOpts.preferAsync ? { ...surface, [PREFER_HEADER]: PREFER_ASYNC_VALUE } : surface;
        return postGrading(
          `${API_BASE}/check-solution`,
          { ...identity, ...sendExtra },
          payload,
          submitOpts,
          refreshedPaidHeaders(sendExtra),
          sendOpts.idempotencyKey,
          true,
        );
      },
      poll: pollGradingJob,
      parse: <T,>(res: Pick<Response, "ok" | "status" | "text">) => handleJsonResponse<T>(res),
    }, userStage ? { onStage: userStage } : {});
  }
  const res = await postGrading(
    `${API_BASE}/check-solution`,
    { ...(opts?.freeCheck ? await freeCheckJsonHeaders() : await paidJsonHeaders()), ...surface },
    withAcceptsV2(req, opts),
    opts,
    refreshedPaidHeaders(surface),
    undefined,
    true, // GRADE-SPEED-1 S3: /api/check-solution always grades exactly one question
  );
  return handleJsonResponse<CheckSolutionResponse>(res);
}

/** Detect-then-confirm (Claim 2 UX): read marks/subject/topic from the QUESTION
 *  alone (text or an uploaded photo), before the student commits an answer. A
 *  focused, cheap call — no grading. The grade then runs on the confirmed values. */
/** One detected question from a (possibly multi-question) upload. Additive — the
 *  single-question Check & Improve flow ignores this and reads the top-level
 *  detected* fields; the multi-question flow grades the whole array via
 *  `gradeWorksheet`. */
export interface DetectedQuestion {
  questionNumber: number;
  questionText: string;
  marks: number;
  /** "stated"/"inferred" on a legacy read. GRADE-MARKS-1 — a read sent with `sectionMarks: true`
   *  reports how the mark was set: "printed" (on the question), "section" (its section header,
   *  or the CBSE section map), or "inferred" (a guess the student is asked to check). "user" =
   *  the student corrected it on the confirm step (client-side only). */
  marksSource: "stated" | "inferred" | "printed" | "section" | "fallback" | "user";
  /** SCORECARD-SECTION-TYPE-1 — the source the READ reported, kept when the student edits the marks (which
   *  overwrites `marksSource` with "user"). Client-side only; never sent. Absent until an edit. */
  readMarksSource?: "stated" | "inferred" | "printed" | "section" | "fallback" | "user";
  /** GRADE-MARKS-1 — the section letter ("A"–"E") detect placed the question in (opt-in read only). */
  section?: string | null;
  /** GRADE-MARKS-1 (S1) — an objective question whose text prints an option list (MCQ) or is an
   *  Assertion-Reason item, by the server's own test (opt-in read only). Only such a question is
   *  locked at 1 mark; the grade routes force exactly these to 1 (§13). */
  offersOptions?: boolean;
  /** True for a multiple-choice / assertion-reason question. Forwarded to the grade
   *  call so a keyless objective question is clamped to 0/full (≤1-mark rail). */
  objective?: boolean;
  /** The correct option detect read for an objective question (#704), or null when it could
   *  not be determined (never a guess). SCORECARD-MI-1 PR-2 (B9) forwards it to the grade call
   *  as the answer key, so the MCQ is scored on the option alone. */
  answer?: string | null;
  /** MCQ-KEY-TRUST-1 — where `answer` came from: "printed" in the document, or "derived" (worked
   *  out by the detect step). Present only on a read that sent `keySource: true` (paid Answer
   *  Checker); absent = treat the key as "derived". */
  answerSource?: "printed" | "derived" | null;
  /** SUBJECT-SCOPE-1 — true when the read placed this question in a subject LazyTopper does not check
   *  (config/subjectScope.ts). Such a question is never graded: a whole read of them sends no grade; on a
   *  mixed paper it is sent with `outOfScope: true` and comes back notGraded "outOfScope", uncharged. */
  outOfScope?: boolean;
  /** SUBJECT-SCOPE-1 — the subject the read named for an out-of-scope question ("History"), when clear. */
  otherSubject?: string;
}

export interface DetectQuestionResponse {
  ok: boolean;
  detectedMarks?: number;
  detectedSubject?: "Maths" | "Science" | null;
  detectedTopic?: string | null;
  marksSource?: CheckSolutionMarksSource | null;
  /** First question's objective flag (backward-compat mirror of questions[0].objective). */
  detectedObjective?: boolean;
  /** First question's detected answer key (mirror of questions[0].answer; #704). */
  detectedAnswer?: string | null;
  /** SUBJECT-SCOPE-1 — present (true) only when the read's first question is from another subject. */
  detectedOutOfScope?: boolean;
  detectedOtherSubject?: string;
  /** Every question read from the upload. A single-question read yields a
   *  single-item array; `length > 1` drives the multi-question grade path. */
  questions?: DetectedQuestion[];
  /** UPLOAD-READ-1 — true when the model's reply was CUT OFF and `questions` holds only the complete
   *  questions before the cut (absent on a complete read). `readCount` is how many. */
  partial?: boolean;
  readCount?: number;
  /** TOPIC-BATCH-1 — purpose "topics" only: one entry per question the server tagged (absent entries = not tagged). */
  topics?: Array<{ questionNumber: number; detectedSubject?: "Maths" | "Science" | null; detectedTopic?: string | null }>;
  error?: string;
}

export async function detectQuestion(req: {
  question?: string;
  imageBase64?: string;
  imageMimeType?: string;
  topicVocabulary?: CheckSolutionTopicVocab[];
  /** MCQ-KEY-TRUST-1 — paid Answer Checker read only: label each key "printed" | "derived". */
  keySource?: boolean;
  /** GRADE-MARKS-1 — paid Answer Checker read only: marks by section header before any guess. */
  sectionMarks?: boolean;
  /** GRADE-SPEED-1 — "topic": a per-question TOPIC-ONLY re-detect of an already-read paper (resolvePerQuestionGradeTopics).
   *  The server never prepares a grading scheme for it. Absent = the ordinary question-reading detect. */
  purpose?: "topic" | "topics";
  /** TOPIC-BATCH-1 — with purpose "topics": the already-read questions to tag in ONE call. */
  questions?: Array<{ questionNumber: number; questionText: string }>;
}, opts?: PaidCallOptions): Promise<DetectQuestionResponse> {
  const res = await sendWithTokenRefresh(
    opts?.freeCheck ? await freeCheckJsonHeaders() : await paidJsonHeaders(),
    (headers) => fetch(`${API_BASE}/detect-question`, { method: "POST", headers, body: JSON.stringify(req) }),
    refreshedPaidHeaders(),
  );
  return handleJsonResponse<DetectQuestionResponse>(res);
}

// ─── Worksheet structured grading (PR-E2b — one-PDF grade loop) ────────────────

/** One known worksheet question + its scheme, sent to the structured grader. The
 *  caller fetches this from the persisted worksheet (getWorksheetSession) and
 *  passes it in — the grader is surface-agnostic and grades against this set. */
export interface WorksheetGradeQuestionInput {
  qNumber: number;
  /** TS-PACK-1 — the BANK question id (Chapter Test / Full Mock). A Test Series paper is checked on the Test Series Pack only
   *  when every question's id (and its exact text) is one of that paper's written questions in the server manifest
   *  (server/services/testSeriesChecks.cjs). Ignored by the grader itself. */
  questionId?: string;
  marks: number;
  topic?: string;
  topicLabel?: string;
  questionText: string;
  /** Section letter ("A" for MCQ/AR). Carried so the server honesty guard can
   *  classify an objective question and never fabricate a mistake type for a bare
   *  wrong MCQ pick. */
  section?: string;
  /** The canonical bank answer key — the correct OPTION TEXT (e.g. "7", "Acidic
   *  solution"), matching one entry of `options`. When present (with `options`) the
   *  grader scores the MCQ deterministically (0 or full) instead of relying on model
   *  judgment. Absent for subjective questions. */
  answer?: string;
  /** MCQ-KEY-TRUST-1 — Answer Checker only: "derived" = a key the detect step worked out. The
   *  server drops it unless the request carries the check-improve surface. */
  answerSource?: "printed" | "derived";
  /** The MCQ option list, so the grader can bridge a letter pick ("(b)") to the
   *  option text `answer` compares against. */
  options?: string[];
  /** Optional legacy correct-option LETTER (e.g. "(a)"). Accepted as a fallback answer
   *  key; canonical banks carry `answer` (option text) instead. */
  correctOption?: string;
  /** Objective flag from a keyless Check & Improve detect step. When true the grader
   *  clamps a ≤1-mark question to 0/full off the model's binary verdict. */
  objective?: boolean;
  solutionSteps?: string[];
  finalAnswer?: string;
  /** TYPED-1 — the student's TYPED working for THIS question, for a student who
   *  typed instead of photographing (the free-tier path: no camera to hand, or on a
   *  laptop). Optional and additive: every existing caller omits it and the server
   *  emits nothing for an absent/empty value, so the prompt the worksheet, chapter
   *  test, full mock and multi-question Check & Improve surfaces send is unchanged.
   *
   *  ★ SAME NAME, SAME MEANING as `CheckSolutionRequest.textAnswer` on the
   *  single-question path — one convention for one thing, not two.
   *
   *  ★ TYPED AND PHOTOGRAPHED ARE NOT EXCLUSIVE: a question may carry this AND an
   *  entry in `uploads`. The server emits both and the model grades what it is given.
   *
   *  ⚠ THIS IS A TYPE, ERASED AT RUNTIME. An interface field is safe to add to this
   *  module; a VALUE export would not be — three suites `vi.mock` this module with a
   *  partial factory, so a new runtime export they do not list throws. That is why
   *  MAX_BATCH_UPLOADS lives in `src/config/gradingLimits.ts` and not here. */
  textAnswer?: string;
  /** OBJECTIVE-ANSWER-NOT-SENT — the OPTION THE STUDENT CHOSE, for a surface that
   *  recorded the pick in its own UI (Quick Practice today, and only it).
   *
   *  ★ THIS IS THE STUDENT'S ANSWER. It is NOT `answer` and NOT `correctOption`,
   *  both of which carry the CORRECT key from the bank. Before this field the grader
   *  received the question, the scheme and the working — and never what the student
   *  actually picked — so the model's verdict on an MCQ judged the WORKING, because
   *  the working was all it was given. A correct pick with one flawed working line
   *  scored 0 / 1 on Quick Practice.
   *
   *  ★ ADDITIVE AND OPTIONAL. Every existing caller omits it and `blockFor()` emits
   *  nothing for an absent/empty value, so the prompt the worksheet, chapter test,
   *  full mock and multi-question Check & Improve surfaces send is BYTE-IDENTICAL —
   *  which is what keeps #578's sha256 pin intact (checkSolution.test.cjs §7.1).
   *
   *  ⚠ DIAGNOSIS ONLY. Forwarding this does NOT make the grader authoritative on an
   *  objective mark. The mark comes from the LOCAL compare against the stored answer
   *  key (`quickPracticeSessionService.applyLocalObjectiveMark`); this field exists so
   *  the model can explain the gap, never so it can score it.
   *
   *  ⚠ THIS IS A TYPE, ERASED AT RUNTIME — the same constraint the field above
   *  carries. An interface field is safe here; a VALUE export would not be. */
  pickedOption?: string;
  /** SUBJECT-SCOPE-1 — Answer Checker paper only: the read placed this question in another subject. The
   *  server does not send it to the grader and returns it notGraded "outOfScope" (never charged). Absent
   *  on every bank surface (Worksheet / Chapter Test / Full Mock / Quick Practice). */
  outOfScope?: boolean;
}

/** A single per-question grade result, keyed to its worksheet question number.
 *  When `couldNotRead` is true the answer was illegible/absent — it carries NO
 *  grade and is NEVER counted as 0 (honest-failure contract). When false, the
 *  graded fields form a CheckSolutionResponse-compatible result that can be fed
 *  straight into the Mistake-Intelligence front door. */
export interface WorksheetQuestionGrade extends GradeV2Fields {
  qNumber: number;
  couldNotRead: boolean;
  totalMarks: number;
  /** Present only when couldNotRead is false. */
  ok?: boolean;
  marksAwarded?: number;
  percentage?: number;
  annotatedSteps?: CheckSolutionAnnotatedStep[];
  mistakeSummary?: CheckSolutionMistakeSummary;
  teacherNote?: string;
  /** MCQ-KEY-TRUST-1 — admin observability only, present only when true (see CheckSolutionResponse). */
  derivedKeyDisagreed?: boolean;
  /** The grader's objective verdict (additive echo — same field the single-question
   *  CheckSolutionResponse carries). True → per-step marks were zeroed by design; the
   *  worksheet / C&I views suppress the misleading per-step chip. Flows through the
   *  generic passthrough parse; no grade-service mapping needed. */
  objective?: boolean;
  /** Present only when couldNotRead is true. */
  note?: string;
  /** LIVE-FIX-1 (owner ruling 23 Nov 2026, 23:05 IST) - CLIENT-SET on a Chapter Test / Full Mock only: the grader found NO answer
   *  to this question on the uploaded pages, and the paper counts it as "Not attempted · 0" (like a CBSE board paper) instead of
   *  "not marked yet". The row is GRADED (0, its whole loss not attempted - never a mistake). Never set by the grader. */
  notFoundOnPages?: true;
  /** REVEAL-ANSWER-1 - the student chose "I didn't answer this — show the answer": Not attempted · 0, final, never a mistake,
   *  and the server will not mark this question of this paper again. Set by the page (lib/revealAnswer.ts) and by the server
   *  on a later grade of the paper (server/services/revealedAnswers.cjs). */
  revealedAnswer?: true;
  /** REVEAL-ANSWER-1 - the answer shown for that question, saved with the row (lib/revealAnswerCopy.ts RevealedModel). */
  revealedModel?: {
    steps: string[];
    finalAnswer?: string | null;
    options?: Array<{ letter: string; text: string; correct: boolean }> | null;
    generated?: boolean;
  };
  /** Check & Improve PR-2 per-question topic (client-populated AFTER grading — the
   *  grader NEVER emits these). Resolved by re-running the existing /detect-question
   *  read per question against the topics.ts vocabulary (A2), canonicalised through
   *  the shared resolver. Empty/absent = unresolved (honest — never guessed). Drives
   *  the C&I by-topic scorecard lens + the counted "N topics" chip. Other surfaces
   *  never set them; every existing reader ignores them. */
  topicSlug?: string | null;
  topicLabel?: string | null;
  /** SCORECARD-MI-1 (B2) — the SUBJECT of this question's resolved topic, client-populated
   *  with topicSlug from the same per-question read. Absent = unresolved (honest unknown).
   *  Lets a mixed Maths + Science paper be titled and filed per question, never under the
   *  first question's subject. Additive; every existing reader ignores it. */
  topicSubject?: "Maths" | "Science" | null;
  /** SCORECARD-SECTION-TYPE-1 — CLIENT-STAMPED after grading (the grader NEVER emits these; presentation
   *  only, no mark and no mistake type reads them). `section` is the CBSE section letter ("A"-"E"): the
   *  bank row's own section on a bank surface, or the section the paid read found on the student's paper
   *  (Answer Checker). `sectionBasis` says which: "bank" | "read" (as read from the paper) | "check"
   *  (the read inferred it; the student is asked to check). `format` is the bank's question format
   *  (MCQ / Assertion-Reasoning / Case-Based / Short / Long / VSA) or, on the Answer Checker, only
   *  "objective" / "written" as the read reported it. Absent = unknown, never guessed. */
  section?: string | null;
  sectionBasis?: "bank" | "read" | "check" | null;
  format?: string | null;
}

export interface WorksheetGradeResponse {
  ok: boolean;
  worksheetId?: string;
  results: WorksheetQuestionGrade[];
  totalQuestions: number;
  gradedCount: number;
  pendingCount: number;
  /** Honest, SEPARATE totals — the graded subtotal excludes pending questions so
   *  unreadable pages never deflate a final mark presented as complete. */
  gradedMarksAwarded: number;
  gradedMarksTotal: number;
  worksheetTotalMarks: number;
  summary?: string;
  error?: string;
  /** FREECHECK-ONEQ-1: present ONLY when an admitted signed-out free check carried more questions than it was
   *  allowed to grade; the server marked `graded` of the `total` it received. */
  freeCheckGradedOf?: { graded: number; total: number };
  /** MARK-ON-PHOTO-1: present on an Answer Checker whole paper that left questions unmarked — the server-signed
   *  pass a later "Mark it on your photo" of one of them carries (24 h). Opaque to the client. */
  markPass?: string;
}

/** BATCH-1 (additive, absent by default) — ONE answer photo for ONE question, for a
 *  surface where the student photographs each answer separately instead of scanning
 *  a single labelled worksheet PDF. The server sends each image as its own part
 *  IMMEDIATELY after that question's block, so the model never has to FIND a
 *  question number inside a document.
 *
 *  ★ INCLUSION IS BY EVIDENCE, NEVER BY TYPE. A caller builds this list from
 *  "is there written working saved for this question?" — never from the question's
 *  type. An objective question the student showed working for belongs here; a
 *  subjective one with nothing saved does not. */
export interface WorksheetGradeUpload {
  qNumber: number;
  imageBase64: string;
  imageMimeType?: string;
}

/** C12-GRADER-CONSENSUS-1 — one flagged page of the upload (PHOTO-QUALITY-1's verdict, no measurement, no image). */
export interface PageQualityFlag {
  page: number;
  small: boolean;
  blurry: boolean;
}

/** An answer-sheet upload as a grade service receives it. `pageQuality` only from a Class 12 tray with a flagged page. */
export interface AnswerSheetUpload {
  imageBase64: string;
  imageMimeType: string;
  pageQuality?: PageQualityFlag[];
}

/** Grade a whole worksheet from ONE uploaded PDF against its known question set,
 *  in a single structured call (spec §6).
 *
 *  `uploads` is the per-question alternative (BATCH-1). Omit it — as all four
 *  existing callers do — and both this request and the prompt the server builds
 *  from it are byte-identical to the single-PDF path. `imageBase64` is optional
 *  ONLY so an uploads-only caller is expressible; the server still rejects a
 *  request carrying neither. */
export async function gradeWorksheet(req: {
  worksheetId: string;
  subject?: string;
  questions: WorksheetGradeQuestionInput[];
  imageBase64?: string;
  imageMimeType?: string;
  uploads?: WorksheetGradeUpload[];
  /** DURABLE-RESULTS-1 — sent only with a background job (opts.job): the server saves the paper when the job ends. */
  recordPlan?: import("../services/durableRecordPlan").RecordPlan;
  /** C12-GRADER-CONSENSUS-1 — the Class 12 tray's FLAGGED pages (photo-quality check), 1-based in the sent PDF's page order.
   *  Set only on Class 12 surfaces; the server reads it only on a Class 12 series paper (to grade a 4/5-marker twice). */
  pageQuality?: PageQualityFlag[];
}, opts?: PaidCallOptions): Promise<WorksheetGradeResponse> {
  const identity = opts?.freeCheck ? await freeCheckJsonHeaders() : await paidJsonHeaders();
  // FAIR-USE-2 (F3): a paper (surface + paperKey) carries its server-issued pass. No pass
  // (signed out, passes not configured, mint failed) -> sent without one, graded as before.
  const paperPass = await paperPassHeaders(identity, opts);
  const extra: Record<string, string> = {
    ...(opts?.surface ? { "X-Lazytopper-Surface": opts.surface } : {}),
    ...paperPass,
    ...(opts?.markPass && !opts.freeCheck ? { "X-Lazytopper-Mark-Pass": opts.markPass, "X-Lazytopper-Mark-Q": String(opts.markQ ?? "") } : {}),
    // MARK-ON-PHOTO-2: a Chapter Test / Full Mock / Worksheet mark has no mark pass - it carries the paper's OWN paper pass
    // (above) and names its ONE question, so the server counts it toward the cap of 3 for that question of that paper.
    ...(!opts?.markPass && !opts?.freeCheck && opts?.markQ !== undefined && Object.keys(paperPass).length > 0 ? { "X-Lazytopper-Mark-Q": String(opts.markQ) } : {}),
  };
  // GRADING-JOBS-1 J2: a background job ONLY when the caller opted in — never a free check.
  if (opts?.job && !opts.freeCheck) {
    const { gradeWorksheetJob, PREFER_HEADER, PREFER_ASYNC_VALUE } = await import("./gradingJobs");
    return gradeWorksheetJob(req, opts.job, {
      submit: (payload, sendOpts) => {
        const sendExtra = sendOpts.preferAsync ? { ...extra, [PREFER_HEADER]: PREFER_ASYNC_VALUE } : extra;
        return postGrading(
          `${API_BASE}/grade-worksheet`,
          { ...identity, ...sendExtra },
          withAcceptsV2(payload as typeof req, opts),
          opts,
          refreshedPaidHeaders(sendExtra),
          sendOpts.idempotencyKey,
        );
      },
      poll: pollGradingJob,
      parse: <T,>(res: Pick<Response, "ok" | "status" | "text">) => handleJsonResponse<T>(res),
      ...(opts.onStage ? { onStage: opts.onStage } : {}),
    });
  }
  const res = await postGrading(
    `${API_BASE}/grade-worksheet`,
    { ...identity, ...extra },
    withAcceptsV2(req, opts),
    opts,
    refreshedPaidHeaders(extra),
    undefined,
    // GRADE-SPEED-1 S3: exactly one question (the server's deadline for it is the longer one). A signed-out free
    // check is always graded on ONE question (FREECHECK-ONEQ-1 cuts the body to question 1), whatever it sends.
    req.questions.length === 1 || opts?.freeCheck === true,
  );
  return handleJsonResponse<WorksheetGradeResponse>(res);
}

/**
 * J2 — GET one job's status (contract §3) with the Bearer token. A 401 is retried ONCE with a
 * forced token refresh; a second 401 is SignInAgainError, as on a grade. Every other status is
 * returned for the job client to read.
 */
async function pollGradingJob(pollPath: string): Promise<Pick<Response, "ok" | "status" | "text">> {
  const authOnly = (h: Record<string, string>) => {
    const out = { ...h };
    delete out["Content-Type"];
    return out;
  };
  const send = (headers: Record<string, string>) => fetch(pollPath, { method: "GET", headers, cache: "no-store" });
  const first = authOnly(await paidJsonHeaders());
  const res = await send(first);
  if (res.status !== REAUTH_STATUS || !first.Authorization) return res;
  let fresh: Record<string, string>;
  try {
    fresh = authOnly(await paidJsonHeaders({ forceRefresh: true }));
  } catch {
    throw new SignInAgainError(REAUTH_MESSAGE);
  }
  const again = await send(fresh);
  if (again.status === REAUTH_STATUS) throw new SignInAgainError(REAUTH_MESSAGE);
  return again;
}

// MLT-MUTE-1 (2026-10-22): fetchCachedAiQuestions() / saveAiGeneratedQuestions() and the
// CachedAiQuestion type are removed with the AI top-up they served. /api/ai-questions now answers
// 410 for both methods (server/routes/aiQuestions.cjs); nothing in the client calls it.

// 2026-10-11 HARDEN-1 PR-2 (D8/D75): generateVisual() and its request/response types are
// removed — /api/generate-visual no longer exists on the server, and nothing called them.
