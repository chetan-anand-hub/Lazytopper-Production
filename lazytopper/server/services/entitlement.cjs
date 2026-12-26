// Server-side entitlement enforcement for the paid AI endpoints (GATE-1).
//
// ────────────────────────────────────────────────────────────────────────────
// ★ THE DEFECT THIS CLOSES
// ────────────────────────────────────────────────────────────────────────────
// Every route under server/routes/ checked rate limits and NOTHING checked plan.
// `firestore.rules` already protects `subscriptions/{uid}` — a free student cannot
// WRITE `tier:"premium"` — so the RECORD of entitlement was secure while the
// ENFORCEMENT of it did not exist. A free account simply called the endpoint.
// `src/services/featureGates.ts` holds the right model and runs in the BROWSER.
//
// ────────────────────────────────────────────────────────────────────────────
// ★★ THE EFFECTIVE TIER IS NOT THE STORED `tier` FIELD. READ THIS BEFORE EDITING.
// ────────────────────────────────────────────────────────────────────────────
// It is tempting to read `subscriptions/{uid}.tier` and compare it to "premium".
// That is WRONG IN BOTH DIRECTIONS, and one of the two directions re-opens the
// exact hole this file exists to close:
//
//   1. A stored `tier:"trial"` whose window has ELAPSED is effectively `free`.
//      The client derives that in `subscriptionService.applyExpiry` — the trial
//      END is never stored, it is derived from `trialStartDate + TRIAL_DAYS`
//      (storing it is [FU-TRIAL-ENDDATE-CLIENT-FORGEABLE], closed by SEC-2).
//      → Trusting the raw field would serve every student whose trial ran out,
//        i.e. it would leave "free access past day 7" WIDE OPEN while this file
//        reported as installed. That is the whole P0.
//
//   2. A stored `{tier:"free", plan:"trial_7day", trialStartDate:<Timestamp>}`
//      with an UNELAPSED start is effectively `trial`, i.e. premium. That shape
//      is real and live — it is what the activation defect wrote for every new
//      signup, and `subscriptionService.repairInterruptedTrial` re-derives it on
//      every cloud read.
//      → Trusting the raw field would LOCK OUT students who are mid-trial.
//
// So the derivation below is a faithful port of the client's own composition,
// quoted verbatim from `hydrateSubscriptionFromCloud`:
//
//     applyExpiry(repairInterruptedTrial(cloud.data, cloud.startIsServerPinned))
//
// ORDER IS LOAD-BEARING — repair first, expiry second. Then, and only then, the
// premium test from `featureGates.canAccessFeature`:
//
//     tier === "premium" || tier === "trial"
//
// ★ WHY THIS IS A DUPLICATION AND NOT A SHARED IMPORT. The source of truth is
// TypeScript ESM (`src/services/subscriptionService.ts`) and this is CJS loaded
// by a plain `node` process. index.cjs does install a `require.extensions['.ts']`
// transpiler, but subscriptionService.ts imports `firebase/firestore` and
// `./firebaseClient` at module scope — the BROWSER SDK — which cannot be loaded
// server-side. Extracting the pure derivation into a shared module would be the
// real fix and it is a refactor of a file this lane is not scoped to touch.
// The duplication is therefore DELIBERATE and DOCUMENTED, which beats a silent
// one. → [FU-ENTITLEMENT-TIER-DERIVATION-DUPLICATED]
//
// ────────────────────────────────────────────────────────────────────────────
// ★★ FAIL-SAFE, AND IT HAS AN OBSERVABLE WITNESS
// ────────────────────────────────────────────────────────────────────────────
// If the entitlement read fails — network, Firestore outage, absent credentials —
// the request is SERVED. Denial requires a POSITIVE read of a non-entitled tier,
// never the absence of a successful read. This mirrors `verifiedCaller.cjs`,
// which degrades to the header rather than to the anonymous bucket: a student who
// paid must never be locked out by an infrastructure blip.
//
// TWO OTHER POSITIVE FACTS DENY, both observed about the request rather than
// failures to conclude something, so nothing about a broken deploy or an expired
// token can produce either:
//   • NO caller identity at all — no bearer token AND no uid header
//     (ENTITLEMENT-NO-CREDENTIAL-1).
//   • a uid header with NO bearer token (UID-HEADER-CLOSE-1). The header is a string
//     anyone can type; without a token there is nothing to verify it against. The
//     client no longer sends it alone — `paidCallHeaders.ts` retries the token and,
//     on exhaustion, refuses to make the call and asks the student to sign in again.
//
// ★ AND THE PART THAT MAKES IT MORE THAN A COMMENT. If firebase-admin credentials
// are absent on Railway, EVERY read fails, EVERY request is served, and this
// module reports as installed while enforcing nothing — green tests, green CI,
// open paywall. A fail-safe you cannot observe firing is indistinguishable from
// no gate at all. So every fail-open emits a console.warn AND increments a
// counter, and the counters are visible through /api/admin/token-telemetry.
// WATCH `entitlement.fail_open` IN PRODUCTION: a non-trivial rate there means the
// paywall is open, not that the fail-safe is working.

// Reused rather than re-implemented: the bearer-token shape must not drift between
// the module that verifies it and the module that reports why verification produced
// nothing. Same header, one definition.
const { readNoTrial } = require('./studentClassStore.cjs'); // C12-SIGNUP-FLOW-1: no trial for Class 12
const { extractBearerToken, REASON_INVALID, REASON_UNAVAILABLE, REASON_VERIFIED, REASON_NO_TOKEN } = require('./verifiedCaller.cjs');
// Reused for the same reason: whether a request carries a uid header is already
// decided by the rate limiter's trust order (verified uid -> X-Lazytopper-Uid ->
// anonymous IP bucket). Reading the header here would be a second definition.
const { resolveCaller } = require('./rateLimiter.cjs');
// VALIDITY-FEB27: the read-time rule that reads a 2026-27 `till_boards` pass as valid to 28 Feb 2027 (never lowers an end).
const { effectiveBoardPassEndMs } = require('./validityWindow.cjs');

/**
 * Mirror of subscriptionService.TRIAL_DAYS. A constant in code, never a stored field.
 *
 * TRIAL-3DAY-1 (owner ruling 28 Nov 2026): NEW trials last 3 days. The trial END is derived from the
 * server-pinned start (never stored), so lowering the constant alone would SHORTEN every running trial.
 * The length therefore depends on when the trial STARTED: a start before TRIAL_3DAY_CUTOVER_MS keeps
 * LEGACY_TRIAL_DAYS (7), exactly as before; a start at/after it gets TRIAL_DAYS (3). Mirror of
 * subscriptionService.trialDaysForStart (a parity test pins both). The cutover must be at/after the
 * moment this code is live in production.
 */
const TRIAL_DAYS = 3;
const LEGACY_TRIAL_DAYS = 7;
const TRIAL_3DAY_CUTOVER_MS = Date.parse('2026-11-30T00:00:00+05:30');
const DAY_MS = 24 * 60 * 60 * 1000;
/** The length in days of the trial that started at `startMs`. */
function trialDaysForStart(startMs) {
  return startMs < TRIAL_3DAY_CUTOVER_MS ? LEGACY_TRIAL_DAYS : TRIAL_DAYS;
}
/** The length in ms of the trial that started at `startMs`. */
function trialMsForStart(startMs) {
  return trialDaysForStart(startMs) * DAY_MS;
}
/** The length in ms of a NEW trial (the current constant). Kept for callers that need the current length only. */
const TRIAL_MS = TRIAL_DAYS * DAY_MS;

/**
 * Mirror of subscriptionService.CLOCK_SKEW_TOLERANCE_MS. A server-pinned start is
 * `request.time` from Google's clock and routinely sits slightly ahead of the
 * reader. Within the tolerance the start is CLAMPED to now rather than trusted
 * forward, so the loosened bound buys a forger exactly zero extra time.
 */
const CLOCK_SKEW_TOLERANCE_MS = 5 * 60 * 1000;

const FIRESTORE_COLLECTION = 'subscriptions';

/** Cache POSITIVES only — see createEntitlementGate for why that is the whole design. */
const DEFAULT_CACHE_TTL_MS = 60 * 1000;

/** Counter names. Read them at /api/admin/token-telemetry. */
const ALLOW_EVENT = 'entitlement.allow';
const DENY_EVENT = 'entitlement.deny';
const FAIL_OPEN_EVENT = 'entitlement.fail_open';
const FAIL_OPEN_NO_ADMIN = 'entitlement.fail_open.no_admin';
const FAIL_OPEN_READ_ERROR = 'entitlement.fail_open.read_error';
/**
 * resolve() was called with no request to read a credential from. Only a direct
 * (non-HTTP) caller can reach this; every route passes its request.
 *
 * AUTHGATE-FIX-1: a token that did not verify no longer lands here. It is a denial
 * (DENY_REAUTH_REQUIRED below), and the one remaining token fail-open, the verifier
 * itself being unavailable, has its own name (FAIL_OPEN_VERIFIER_UNAVAILABLE).
 */
const FAIL_OPEN_NO_UID = 'entitlement.fail_open.no_uid';
/**
 * A bearer token was offered and this deploy could not check it at all
 * (firebase-admin missing or unconfigured). A SERVER fault, so the request is served:
 * the only fail-open left for an offered token. Logged at ERROR level.
 */
const FAIL_OPEN_VERIFIER_UNAVAILABLE = 'entitlement.fail_open.verifier_unavailable';
/**
 * A bearer token was offered and did not verify (AUTHGATE-FIX-1). A DENIAL: the route
 * answers 401 `reauth_required`, and the client refreshes its token and retries once.
 */
const DENY_REAUTH_REQUIRED = 'entitlement.deny.reauth_required';

/** The 401 a token that did not verify receives. `error` is for the client to branch on. */
const REAUTH_STATUS = 401;
const REAUTH_ERROR = 'reauth_required';
const REAUTH_MESSAGE = 'Please sign in again to continue.';

/* ────────────────────────────────────────────────────────────────────────────
   AUTHGATE-2 (HARDEN-1 PR-1) — a verified caller, or App Check, on two AI routes.
   ────────────────────────────────────────────────────────────────────────────
   2026-10-11 HARDEN-1 PR-2: four routes until /api/generate-visual and
   /api/generate-diagram were removed from the server (D8/D75); they are now 404s.
   These routes call a model but are not premium features, so GATED_ROUTES does
   not decide them. Until AUTHGATE-2 they served whoever asked: a bearer token that did
   not verify was keyed on the IP, and a request with no token at all went to the
   anonymous bucket. Now, at the route boundary, BEFORE idempotency, the free check,
   the limiter and any model call:
     • a VERIFIED caller           → passes; today's behaviour and limits.
     • a token that did not verify → 401 `reauth_required` (the client refreshes once).
     • the verifier UNAVAILABLE    → passes, exactly as on the entitlement routes: a
       server fault, already counted as `auth.token.verifier_unavailable`.
     • NO token (signed out)       → passes ONLY with a valid App Check token in
       `X-Firebase-AppCheck`; missing → 401, invalid / unverifiable → 403. Admitted
       callers are keyed to the anonymous bucket (index.cjs passes `signedOut`).
   A refused call never reaches the limiter, the meter or a handler: it costs nothing.

   ★ detect-question verifies WITHOUT consuming the token (spec §2 PR-1), so a token
   verified here is still fresh for any later consuming check. (more-like-this, which consumed
   it, was retired by MLT-RETIRE-1: POST /api/more-like-this now answers 410 and is ungated.) A MARKED free-check request is not decided here at
   all — freeCheck.cjs already requires App Check for it, fail-closed and consuming,
   behind its own wire contract, which this lane must not change (P6).
   ──────────────────────────────────────────────────────────────────────────── */
const AI_CALLER_ROUTES = Object.freeze([
  '/api/detect-question',
]);
/** Routes whose App Check verify must not consume the token. */
const NON_CONSUMING_APP_CHECK_ROUTES = Object.freeze(['/api/detect-question']);
/** Same wire name as freeCheck.cjs / freeCheckClient.ts (pinned equal by a test). */
const AI_APP_CHECK_HEADER = 'X-Firebase-AppCheck';
const APP_CHECK_REQUIRED_ERROR = 'app_check_required';
const APP_CHECK_REASONS = Object.freeze({
  MISSING: 'app_check_missing',
  INVALID: 'app_check_invalid',
  UNAVAILABLE: 'app_check_unavailable',
});
const APP_CHECK_STATUS = Object.freeze({
  [APP_CHECK_REASONS.MISSING]: 401,
  [APP_CHECK_REASONS.INVALID]: 403,
  [APP_CHECK_REASONS.UNAVAILABLE]: 403,
});
const APP_CHECK_MESSAGE = 'Please sign in to use this.';
/** Counter names, readable at /api/admin/token-telemetry like every other counter. */
const AI_ROUTE_REFUSED_REAUTH = 'ai_route.refused.reauth_required';
const AI_ROUTE_REFUSED_PREFIX = 'ai_route.refused.';
const AI_ROUTE_ADMITTED_APP_CHECK = 'ai_route.admitted.app_check';
/**
 * A uid header with NO bearer token (UID-HEADER-CLOSE-1). A DENIAL, not a fail-open.
 *
 * Until UID-HEADER-CLOSE-1 this was served and counted under no_uid, which made it
 * indistinguishable from a token that failed to verify. It has its own name so the
 * owner can see how often somebody sends a uid with nothing behind it. Reported by
 * /api/admin/token-telemetry as `entitlement.denyUidHeaderNoToken`.
 */
const DENY_UID_HEADER_NO_TOKEN = 'entitlement.deny.uid_header_no_token';
/**
 * No caller identity at all — no bearer token and no uid header. A DENIAL, not a
 * fail-open, so it must never count toward `entitlement.fail_open`.
 *
 * ★ SPLIT FROM no_uid DELIBERATELY. Collapsing the two would bury the one signal
 * that matters (verification is failing, so the paywall is open) inside routine
 * signed-out traffic, and a witness you cannot read is not a witness.
 *
 * Replaces `entitlement.fail_open.no_credential`, retired because nothing can emit
 * it any more: signed-out callers now land here, identified ones on no_uid.
 */
const DENY_ANONYMOUS = 'entitlement.deny.anonymous';

/**
 * ★ COPY REGISTER — owner constraint. A locked feature is NOT a mistake the
 * student made. These strings land on fifteen-year-olds who liked the product
 * enough to keep using it past their trial, so nothing here may read as an error,
 * a fault, or a refusal: no "denied", no "unauthorised", no error code, no
 * jargon, nothing red. The register to aim at is plain product description —
 * "Check my answer is a Premium feature."
 *
 * The raw `error: "premium_required"` code is still sent for the CLIENT to branch
 * on; it is never what a student reads. See aiClient.ts's 402 branch.
 */
const TUTOR_PATH = '/api/tutor';
const CBQ_TUTOR_BONUS_EVENT = 'entitlement.cbq_tutor_bonus.admitted';

const GATED_ROUTES = {
  '/api/check-solution': {
    feature: 'check-solution',
    message: "Checking your answer is a Premium feature. You can unlock it whenever you're ready.",
  },
  '/api/grade-worksheet': {
    feature: 'grade-worksheet',
    message: "Grading a full worksheet is a Premium feature. You can unlock it whenever you're ready.",
  },
  '/api/tutor': {
    feature: 'tutor',
    message: "Your personal tutor is a Premium feature. You can unlock it whenever you're ready.",
  },
};

/**
 * ALL-AI-METERING-1 — question detection needs trial or Premium (More-like-this did too, until
 * MLT-RETIRE-1 retired its route).
 *
 * ★ NOT IN GATED_ROUTES, ON PURPOSE. This gate does NOT decide them: fairUse.cjs does, at
 * the same route boundary, behind its OWN switch (FAIR_USE_ENFORCE_ALL_AI === "1"). While
 * that switch is off a free caller is SERVED exactly as today (and counted as
 * `fair_use.would_refuse.free_<route>`), so adding them to GATED_ROUTES — an always-on 402 —
 * would refuse students the day this merges. Only the COPY lives here, in the register
 * above, and the 402 body is built by the same `premiumRequiredBody` every gated route uses.
 * An admitted anonymous free check never reaches that decision (no verified uid).
 */
// MLT-RETIRE-1: '/api/more-like-this' removed — the route answers 410 before any gate decides it.
const AI_TIER_GATED_ROUTES = Object.freeze({
  '/api/detect-question': Object.freeze({
    feature: 'detect-question',
    message: "Reading questions from your photo is a Premium feature. You can unlock it whenever you're ready.",
  }),
});

/* ── TS-PACK-1 · the Test Series Pack on /api/grade-worksheet ─────────────────────────────────────────────── */
const TEST_SERIES_GRADE_PATH = '/api/grade-worksheet';
const TEST_SERIES_CHECKS_PER_PAPER = require('./testSeriesChecks.cjs').CHECKS_PER_PAPER;
/** PAPER-UPLOAD-24-1: a paper whose only "used" check is this student's own upload still being finished (testSeriesChecks 'settling'). */
const CHECK_IN_PROGRESS_CODE = 'check_in_progress';
const CHECK_IN_PROGRESS_MESSAGE = "Your last upload of this paper is still being checked. Your result will appear on this paper's page — you don't need to upload again.";
const TEST_SERIES_ADMIT_EVENT = 'entitlement.test_series.admitted';
const TEST_SERIES_REFUSE_EVENT_PREFIX = 'entitlement.test_series.refused.';
const TEST_SERIES_FEATURE = Object.freeze({
  feature: 'test-series-check',
  message: 'Checking your written answers on Test Series papers comes with the Test Series Pack or the Board Pass.',
});
const TEST_SERIES_EXHAUSTED_FEATURE = Object.freeze({
  feature: 'test-series-check',
  message: `You've had this paper checked ${TEST_SERIES_CHECKS_PER_PAPER === 2 ? 'twice' : `${TEST_SERIES_CHECKS_PER_PAPER} times`} with your Test Series Pack. The Board Pass checks every paper, every time.`,
});
// TS-FREE-CHECK-1: the refusals a student WITHOUT the pack meets on the free test (same register: plain product description).
const TEST_SERIES_FREE_TEST_USED_FEATURE = Object.freeze({
  feature: 'test-series-check',
  message: 'Your free test has had its written answers checked. The Test Series and the Board Pass check your written answers on every other paper.',
});
// FM-CUSTOM-1: a pack-only owner's "Choose chapters" paper over the week's custom-paper allowance (fullMockCustom.cjs).
const TEST_SERIES_CUSTOM_WEEK_CAP_FEATURE = Object.freeze({
  feature: 'test-series-check',
  message: "You've had this week's chosen-chapter papers checked with your Test Series Pack. Your Test Series papers can still be checked, and the Board Pass checks every paper, every time.",
});
const TEST_SERIES_FREE_TEST_EXHAUSTED_FEATURE = Object.freeze({
  feature: 'test-series-check',
  message: `You've had your free test checked ${TEST_SERIES_CHECKS_PER_PAPER === 2 ? 'twice' : `${TEST_SERIES_CHECKS_PER_PAPER} times`}. The Test Series and the Board Pass check your written answers on every paper.`,
});
// CHECKS-POLICY-1 (owner rulings 12 Dec 2026): the words for a paper whose included checks are used, by version. Version 1 keeps the
// exact sentences above; version 2 (a new buyer) points at the Rs 29 + GST re-check on the paper's scorecard.
const { recheckOnSale, RECHECK_BASE_INR, VERSION_V2, paperClassOfSeriesKey } = require('./checksPolicy.cjs');
const PAPER_CHECKS_USED_CODE = 'paper_checks_used';
// Review N11: the house format "₹29 + GST (₹34 total)", from the server's pricing mirror (one GST computation, never typed).
const { formatInr: fmtInr, withGstInr: gstInr } = require('./passPricing.cjs');
const RECHECK_PRICE_LINE = `${fmtInr(RECHECK_BASE_INR)} + GST (${fmtInr(gstInr(RECHECK_BASE_INR))} total)`;
function paperChecksUsedMessage(allowed, cls) {
  const times = allowed === 1 ? 'once' : allowed === 2 ? 'twice' : `${allowed} times`;
  const what = cls === 'chapter' ? 'chapter test' : 'paper';
  return cls === 'full'
    ? `You've had this ${what} checked ${times}. To check it again after fixing your answers, use "Check again" on its scorecard (${RECHECK_PRICE_LINE}). Pages we couldn't read are re-uploaded free.`
    : `You've had this ${what} checked ${times}. Pages we couldn't read are re-uploaded free.`;
}
const TEST_SERIES_MISMATCH_MESSAGE =
  "This paper doesn't match the Test Series paper it names. Reload the test and try again.";
const TEST_SERIES_UNAVAILABLE_MESSAGE = "We couldn't check your Test Series Pack just now. Please try again in a minute.";

/**
 * TS-PACK-1 emergency switch: TS_CHECKS_DISABLED=1 turns the whole Test Series rule off - /api/grade-worksheet is then
 * decided exactly as before this lane (no body read, no count; a non-Premium owner meets the ordinary 402).
 */
// ONE switch function, shared with the LIMITS-1 exemption (testSeriesChecks.cjs).
const { testSeriesChecksDisabled } = require('./testSeriesChecks.cjs');

/** The 402 body. `error` is for the client to branch on; `message` is for the student. PURE. */
function premiumRequiredBody(featureSpec, decision) {
  const body = {
    error: 'premium_required',
    feature: featureSpec.feature,
    tier: (decision && decision.tier) || 'free',
    message: featureSpec.message,
  };
  if (decision && decision.trialEndsAtMs) {
    body.trialEndedAt = new Date(decision.trialEndsAtMs).toISOString();
  }
  return body;
}

/**
 * ★ /api/step-solution IS DELIBERATELY ABSENT FROM GATED_ROUTES.
 *
 * "Show steps" is mostly FREE and must stay free: `PracticeQuestionCard` renders
 * `q.solutionSteps` straight from the bank and `PracticePage` calls the API only
 * when the bank has none. Gating the endpoint would gate a feature students
 * rightly expect. Only the GENERATION branch — cache missed AND the bank had
 * nothing, so this request is about to spend money at Gemini — is gated, from
 * inside the handler. See stepSolution.cjs.
 */
const STEP_SOLUTION_PATH = '/api/step-solution';
const STEP_SOLUTION_FEATURE = {
  feature: 'step-solution-generation',
  message:
    "A worked solution for this particular question is a Premium feature. You can unlock it whenever you're ready.",
};

/* ────────────────────────────────────────────────────────────────────────────
   Pure derivation — no I/O, no clock of its own. `nowMs` is always injected so
   every boundary in here is directly testable.
   ──────────────────────────────────────────────────────────────────────────── */

/** Firestore Timestamp | ISO string | {seconds} -> epoch ms, or null. */
function toMillis(value) {
  if (!value) return null;
  if (typeof value === 'string') {
    const ms = new Date(value).getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === 'object') {
    if (typeof value.toDate === 'function') {
      try {
        const d = value.toDate();
        const ms = d && typeof d.getTime === 'function' ? d.getTime() : NaN;
        return Number.isFinite(ms) ? ms : null;
      } catch {
        return null;
      }
    }
    if (typeof value.seconds === 'number') return value.seconds * 1000;
  }
  return null;
}

/**
 * Mirror of subscriptionService.isFirestoreTimestamp.
 *
 * ★ THIS IS A SECURITY BOUNDARY, not a type check. firestore.rules pin
 * `trialStartDate` to `request.time` on first set, so a Timestamp in this
 * document is server-set BY CONSTRUCTION. A plain ISO *string* is the shape a
 * client could have written (and what a legacy pre-SEC-2 document carries), so it
 * never counts as proof and never triggers the repair below.
 */
function isServerPinnedStart(value) {
  if (!value || typeof value !== 'object') return false;
  return typeof value.toDate === 'function' || typeof value.seconds === 'number';
}

/**
 * Mirror of subscriptionService.trialStartMs. A start beyond the skew tolerance is
 * not a start — that is the shape a forged value takes — so it is treated as
 * unprovable, i.e. expired. Fails closed.
 */
function trialStartMs(rawStart, nowMs) {
  const ms = toMillis(rawStart);
  if (ms === null) return null;
  if (ms > nowMs + CLOCK_SKEW_TOLERANCE_MS) return null;
  return Math.min(ms, nowMs);
}

/**
 * The EFFECTIVE tier for a raw `subscriptions/{uid}` document.
 *
 * Faithful port of `applyExpiry(repairInterruptedTrial(data, startIsServerPinned))`.
 * Returns the derived tier plus the derived trial end (never a stored field).
 */
function deriveEffectiveTier(raw, nowMs) {
  const doc = raw && typeof raw === 'object' ? raw : {};
  const storedTier = typeof doc.tier === 'string' ? doc.tier : 'free';
  const plan = typeof doc.plan === 'string' ? doc.plan : null;
  const premiumSince = doc.premiumSince || null;
  const startRaw = doc.trialStartDate;

  const startPinned = isServerPinnedStart(startRaw);
  const start = trialStartMs(startRaw, nowMs);
  const trialEndsAtMs = start === null ? null : start + trialMsForStart(start);

  let tier = storedTier;

  // PAY-PHONE-1 (review fix 1) - A VALID PAID PASS OUTRANKS A TRIAL. A new phone account's sign-up trial is written by
  // the browser (merge of tier "trial") and can land AFTER a claimed Board Pass's grant wrote tier "premium"; the pass
  // fields survive that merge (firestore.rules refuse every client write of them, so a running `passEnd` with a pass
  // `passType` is always server-written). Such a document is premium until its `passEnd`, whatever `tier` says.
  // Deliberately narrow (defence in depth, R6 FORGED): only the race's exact shape - a stored TRIAL that also carries a
  // complete server grant record (pass type, running passEnd, the payment ref and the price paid). A free document with a
  // stray passEnd stays free.
  if (
    tier === 'trial' &&
    (doc.passType === 'month' || doc.passType === 'till_boards') &&
    hasPassEnd(doc) &&
    typeof doc.lastPaymentRef === 'string' &&
    doc.lastPaymentRef !== '' &&
    Number.isInteger(doc.pricePaidInr) &&
    doc.pricePaidInr > 0
  ) {
    const endMs = effectivePassEndMsOf(doc);
    if (endMs !== null && endMs > nowMs) tier = 'premium';
  }

  // repairInterruptedTrial — FIRST. Deliberately narrow: only free + trial_7day +
  // no premiumSince + a SERVER-PINNED, unelapsed start. It never invents a plan
  // and never touches premium.
  if (
    startPinned &&
    tier === 'free' &&
    plan === 'trial_7day' &&
    !premiumSince &&
    start !== null &&
    trialEndsAtMs >= nowMs
  ) {
    tier = 'trial';
  }

  // applyExpiry — SECOND. A `trial` that cannot prove when it began has not begun.
  if (tier === 'trial') {
    if (start === null || trialEndsAtMs < nowMs) tier = 'free';
  }

  // Pass expiry (STORED-RATE-1 R5) — mirror of subscriptionService.applyExpiry's
  // premium branch. A paid pass is premium only until its `passEnd`: AT or after that
  // instant it is free. A premium record with NO `passEnd` is a legacy, owner-granted
  // premium and stays premium (grandfathered). A `passEnd` that is present but cannot
  // be read as an instant fails CLOSED — it cannot prove the pass is still running.
  //
  // `passEnd` is only ever consulted on a stored PREMIUM record, and firestore.rules
  // refuse any client write of it, so a client-written far-future `passEnd` on a free
  // document buys nothing here.
  const passEndsAtMs = hasPassEnd(doc) ? effectivePassEndMsOf(doc) : null;
  if (tier === 'premium' && hasPassEnd(doc)) {
    if (passEndsAtMs === null || passEndsAtMs <= nowMs) tier = 'free';
  }

  return { tier, trialEndsAtMs, passEndsAtMs };
}

/**
 * VALIDITY-FEB27: the pass end a stored document is READ as - a `till_boards` pass of the 2026-27 session whose stored end is
 * before 28 Feb 2027 end-of-day IST reads as that instant; every other end is the stored one (validityWindow.cjs; never lowers).
 */
function effectivePassEndMsOf(doc) {
  const stored = toMillis(doc && doc.passEnd);
  if (stored === null) return null;
  return effectiveBoardPassEndMs(doc.passType, stored);
}

/** True when the document carries a pass end at all (absent or null = legacy premium). */
function hasPassEnd(doc) {
  return !!doc && doc.passEnd !== null && doc.passEnd !== undefined;
}

/**
 * The premium test, kept byte-aligned with featureGates.canAccessFeature's
 * `requiredTier === "premium"` clause: `tier === "premium" || tier === "trial"`.
 * A TRIAL STUDENT IS A PREMIUM STUDENT.
 */
function isEntitled(tier) {
  return tier === 'premium' || tier === 'trial';
}

/* ────────────────────────────────────────────────────────────────────────────
   The gate
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * @param deps.adminFirestore  firebase-admin Firestore, or null. Null is the
 *                             credentials-absent case and MUST fail open loudly.
 * @param deps.telemetry       counter sink (server/telemetry.cjs shape).
 * @param deps.sendJson        (res, status, body) => void.
 * @param deps.now             injectable clock.
 * @param deps.logger          injectable console.
 * @param deps.cacheTtlMs      0 disables the positive cache.
 */
function createEntitlementGate(deps = {}) {
  const {
    adminFirestore = null,
    // AUTHGATE-2: only appCheck() is read, by requireVerifiedCallerOrAppCheck. Null fails CLOSED there.
    firebaseAdmin = null,
    telemetry = null,
    sendJson = null,
    now = () => Date.now(),
    logger = console,
    cacheTtlMs = DEFAULT_CACHE_TTL_MS,
    // CBQ-TUTOR-TASTE-1: optional (services/cbqTutorTaste.cjs). Absent -> /api/tutor is decided exactly as before.
    cbqTutorTaste = null,
    // TS-PACK-1: optional (services/testSeriesChecks.cjs). Absent -> /api/grade-worksheet is decided exactly as before.
    testSeriesChecks = null,
    env = process.env,
  } = deps;

  /**
   * ★ POSITIVES ONLY, AND THAT IS THE WHOLE DESIGN — not an optimisation detail.
   *
   * The constraint is "a cache must not outlive an upgrade": a student who pays
   * must not wait out a TTL. There is no payment webhook to invalidate on
   * (payment is deferred), so a two-sided cache CANNOT honour that and would have
   * to be omitted entirely.
   *
   * Caching only ENTITLED decisions honours it exactly and provably: a DENIAL is
   * never stored, so the very next call after an upgrade reads Firestore fresh
   * and serves. An upgrade is never delayed by even one request. The only staleness
   * possible is in the harmless direction — a student who downgrades or whose trial
   * elapses keeps access for at most the TTL, which is a downgrade lag, not a
   * revenue hole.
   *
   * It also removes most of the reads, because entitled students make most of the
   * paid calls.
   */
  const positiveCache = new Map();

  function emit(event) {
    try {
      if (telemetry && typeof telemetry.increment === 'function') telemetry.increment(event, 1);
    } catch {
      /* a diagnostic must never fail a request */
    }
  }

  /**
   * Serve the request and SAY SO. Both halves are required: the counter is what
   * makes a silently-open paywall visible, the log is what makes it diagnosable.
   */
  function failOpen(reasonEvent, detail) {
    emit(FAIL_OPEN_EVENT);
    emit(reasonEvent);
    try {
      logger.warn(
        `[entitlement] FAIL-OPEN (${detail}) — request SERVED without an entitlement check. ` +
          'The paywall is not being enforced for this call. If this is frequent, firebase-admin ' +
          'credentials or Firestore access are missing on this deploy.',
      );
    } catch {
      /* logging must never fail a request */
    }
    return { entitled: true, tier: null, trialEndsAtMs: null, outcome: 'fail-open', reason: detail };
  }

  /**
   * Serve a request whose token this deploy could not check at all. A server fault,
   * not the caller's: ERROR level and its own counter, so it cannot pass unnoticed.
   */
  function failOpenVerifierUnavailable() {
    emit(FAIL_OPEN_EVENT);
    emit(FAIL_OPEN_VERIFIER_UNAVAILABLE);
    const line =
      '[entitlement] FAIL-OPEN (token verifier unavailable) — request SERVED without an ' +
      'entitlement check. The paywall is not being enforced for this call: firebase-admin is ' +
      'missing or not configured on this deploy.';
    try {
      if (typeof logger.error === 'function') logger.error(line);
      else if (typeof logger.warn === 'function') logger.warn(line);
    } catch {
      /* logging must never fail a request */
    }
    return {
      entitled: true, tier: null, trialEndsAtMs: null, outcome: 'fail-open', reason: 'token verifier unavailable',
    };
  }

  /**
   * Refuse a token that did not verify. INFO, like the other denials: an expired token
   * is routine, and the client recovers by refreshing it and retrying once.
   */
  function denyReauthRequired() {
    emit(DENY_EVENT);
    emit(DENY_REAUTH_REQUIRED);
    try {
      if (typeof logger.info === 'function') {
        logger.info('[entitlement] DENY (a bearer token was offered and did not verify) -> 401');
      }
    } catch {
      /* logging must never fail a request */
    }
    return { entitled: false, tier: null, trialEndsAtMs: null, outcome: 'reauth-required' };
  }

  /**
   * Refuse a request that carried no caller identity. Logged at INFO, never WARN:
   * signed-out traffic is routine, and routine lines in the warn channel would hide
   * the FAIL-OPEN warning that says the paywall is leaking.
   */
  function denyAnonymous() {
    emit(DENY_EVENT);
    emit(DENY_ANONYMOUS);
    try {
      if (typeof logger.info === 'function') {
        logger.info('[entitlement] DENY (no bearer token and no uid header on the request)');
      }
    } catch {
      /* logging must never fail a request */
    }
    return { entitled: false, tier: null, trialEndsAtMs: null, outcome: 'anonymous' };
  }

  /**
   * Refuse a uid header that arrived with no bearer token. INFO, not WARN, for the
   * same reason as denyAnonymous: it is not the paywall leaking, it is the paywall
   * holding. Its own counter is what makes it countable apart from no_uid.
   */
  function denyUidHeaderNoToken() {
    emit(DENY_EVENT);
    emit(DENY_UID_HEADER_NO_TOKEN);
    try {
      if (typeof logger.info === 'function') {
        logger.info('[entitlement] DENY (a uid header arrived without a bearer token)');
      }
    } catch {
      /* logging must never fail a request */
    }
    return { entitled: false, tier: null, trialEndsAtMs: null, outcome: 'uid-header-no-token' };
  }

  /**
   * Resolve entitlement for a verified uid. NEVER throws.
   *
   * Outcomes: 'cache' | 'read' (document found) | 'absent' (read succeeded, no
   * document -> free) | 'anonymous' (no caller identity on the request) |
   * 'uid-header-no-token' (a uid header with nothing to verify it) |
   * 'reauth-required' (a bearer token that did not verify) | 'fail-open'.
   *
   * `verification` is verifiedCaller.resolveVerifiedCaller's result for this request
   * ({ uid, reason }). Without it, an offered token that produced no uid is treated as
   * not verified, never as a server fault.
   */
  async function resolve(uid, req, verification) {
    const id = typeof uid === 'string' ? uid.trim() : '';

    // No verified uid.
    //
    // ★ A bearer token that did not verify is DENIED (AUTHGATE-FIX-1) and the route
    // answers 401, so the client refreshes its token and retries once. The ONLY
    // offered-token case still served is a deploy that cannot verify anything
    // (verifiedCaller reason "unavailable"): a server fault, logged at error level.
    //
    // ★ A uid header WITHOUT a token is DENIED (UID-HEADER-CLOSE-1). The client
    // retries the token and never sends the header alone.
    if (!id) {
      if (!req) return failOpen(FAIL_OPEN_NO_UID, 'no request to read a credential from');
      if (extractBearerToken(req)) {
        if (verification && verification.reason === REASON_UNAVAILABLE) return failOpenVerifierUnavailable();
        return denyReauthRequired();
      }
      if (!resolveCaller(req).anonymous) return denyUidHeaderNoToken();
      return denyAnonymous();
    }

    // Credentials absent. THE case §3C exists for.
    if (!adminFirestore || typeof adminFirestore.collection !== 'function') {
      return failOpen(FAIL_OPEN_NO_ADMIN, 'firebase-admin Firestore unavailable');
    }

    const nowMs = now();

    if (cacheTtlMs > 0) {
      const hit = positiveCache.get(id);
      if (hit && hit.expiresAt > nowMs) {
        emit(ALLOW_EVENT);
        return { entitled: true, tier: hit.tier, trialEndsAtMs: hit.trialEndsAtMs, outcome: 'cache' };
      }
      if (hit) positiveCache.delete(id);
    }

    let snap;
    try {
      snap = await adminFirestore.collection(FIRESTORE_COLLECTION).doc(id).get();
    } catch (e) {
      return failOpen(FAIL_OPEN_READ_ERROR, `Firestore read threw: ${(e && e.message) || e}`);
    }

    // A read that returned nothing at all is not a read.
    if (!snap || typeof snap.exists === 'undefined') {
      return failOpen(FAIL_OPEN_READ_ERROR, 'Firestore returned no snapshot');
    }

    // ABSENT is a SUCCESSFUL read: nobody issued this student anything -> free.
    // Distinct from a failed read, and the distinction is the difference between
    // a gate and an outage.
    if (!snap.exists) {
      emit(DENY_EVENT);
      return { entitled: false, tier: 'free', trialEndsAtMs: null, outcome: 'absent' };
    }

    let raw;
    try {
      raw = typeof snap.data === 'function' ? snap.data() : null;
    } catch (e) {
      return failOpen(FAIL_OPEN_READ_ERROR, `snapshot.data() threw: ${(e && e.message) || e}`);
    }

    let { tier, trialEndsAtMs, passEndsAtMs } = deriveEffectiveTier(raw, nowMs);
    // C12-SIGNUP-FLOW-1 (owner ruling 19 Dec 2026 12:13): Class 12 gets NO trial. SERVER-SIDE, whatever a device wrote: a
    // `trial` on an account whose stored class record says Class 12 (signed up as 12, or is 12 now - a switch never clears
    // it) is served as FREE. Read only for a trial (premium / free unchanged). A failed class read keeps today's behaviour
    // (fail-open, like every other read in this gate) - the trial was never startable from a Class 12 sign-up anyway.
    if (tier === 'trial') {
      let noTrial = false;
      try {
        noTrial = await readNoTrial(adminFirestore, id);
      } catch {
        noTrial = false;
      }
      if (noTrial) {
        tier = 'free';
        trialEndsAtMs = null;
      }
    }
    const entitled = isEntitled(tier);

    if (entitled) {
      emit(ALLOW_EVENT);
      // A cached ALLOW never outlives the pass it was read from: a pass that ends
      // inside the TTL is re-read at its end, not served for up to a TTL past it.
      const ttlEnd = nowMs + cacheTtlMs;
      const expiresAt = tier === 'premium' && passEndsAtMs !== null ? Math.min(ttlEnd, passEndsAtMs) : ttlEnd;
      if (cacheTtlMs > 0) positiveCache.set(id, { tier, trialEndsAtMs, expiresAt });
    } else {
      emit(DENY_EVENT);
    }

    return { entitled, tier, trialEndsAtMs, outcome: 'read' };
  }

  /** The 402 body. `error` is for the client to branch on; `message` is for the student. */
  function denialBody(featureSpec, decision) {
    return premiumRequiredBody(featureSpec, decision);
  }

  /** The 401 body for a token that did not verify. Plain English for any client that shows it. */
  function reauthBody() {
    return { error: REAUTH_ERROR, message: REAUTH_MESSAGE };
  }

  /** Every route whose entitlement this gate decides: the three gated routes and step-solution. */
  function isEntitlementRoute(reqPath) {
    return reqPath === STEP_SOLUTION_PATH || Object.prototype.hasOwnProperty.call(GATED_ROUTES, reqPath);
  }

  /**
   * AUTHGATE-FIX-1: refuse a bearer token that did not verify on an entitlement route,
   * with 401 `reauth_required`. Called by index.cjs straight after verification, BEFORE
   * idempotency, the free check and the rate limiter: a rejected token must not spend a
   * limiter slot, because a real student whose token simply expired retries at once
   * with a fresh one and must find their allowance untouched.
   *
   * @returns true when it has already responded (401) and the caller must return.
   */
  function rejectUnverifiedToken(req, res, reqPath, verification) {
    if (!isEntitlementRoute(reqPath)) return false;
    if (!verification || verification.reason !== REASON_INVALID) return false;
    denyReauthRequired();
    if (typeof sendJson === 'function') sendJson(res, REAUTH_STATUS, reauthBody());
    return true;
  }

  /** AUTHGATE-2: the refusal for a signed-out call without a usable App Check token. */
  function refuseAppCheck(res, reason) {
    emit(`${AI_ROUTE_REFUSED_PREFIX}${reason}`);
    if (typeof sendJson === 'function') {
      sendJson(res, APP_CHECK_STATUS[reason], { error: APP_CHECK_REQUIRED_ERROR, reason, message: APP_CHECK_MESSAGE });
    }
    return { refused: true, signedOut: true };
  }

  /**
   * AUTHGATE-2 (HARDEN-1 PR-1): on the AI_CALLER_ROUTES, require a verified caller
   * or, for a signed-out caller, a valid App Check token. See the block above
   * AI_CALLER_ROUTES. Called by index.cjs straight after rejectUnverifiedToken, before
   * idempotency, the free check, the limiter and dispatch.
   *
   * @param opts.freeCheckRequest  freeCheck.isFreeCheckRequest(...) for this request:
   *                               such a request is left to freeCheck.cjs, unchanged.
   * @returns {{ refused: boolean, signedOut: boolean }} — `refused` true when it has
   *          already responded; `signedOut` true when an admitted caller had no token
   *          and must be keyed to the anonymous bucket.
   */
  async function requireVerifiedCallerOrAppCheck(req, res, reqPath, verification, opts = {}) {
    const pass = { refused: false, signedOut: false };
    if (!AI_CALLER_ROUTES.includes(reqPath)) return pass;
    const reason = verification && verification.reason;
    if (reason === REASON_VERIFIED || reason === REASON_UNAVAILABLE) return pass;
    if (reason !== REASON_NO_TOKEN) {
      // A token was offered and did not verify (or the verdict is unknown): 401, so a
      // signed-in student whose token expired refreshes it and retries once.
      emit(AI_ROUTE_REFUSED_REAUTH);
      if (typeof sendJson === 'function') sendJson(res, REAUTH_STATUS, reauthBody());
      return { refused: true, signedOut: false };
    }
    // Signed out. A marked free check is decided by freeCheck.cjs, App Check included.
    if (opts.freeCheckRequest === true) return { refused: false, signedOut: true };

    const token = String((req && req.headers && req.headers[AI_APP_CHECK_HEADER.toLowerCase()]) || '').trim();
    if (!token) return refuseAppCheck(res, APP_CHECK_REASONS.MISSING);
    // FAIL CLOSED: there is no paying student to protect on this path, only a budget.
    if (!firebaseAdmin || typeof firebaseAdmin.appCheck !== 'function') {
      return refuseAppCheck(res, APP_CHECK_REASONS.UNAVAILABLE);
    }
    let verified = false;
    try {
      const consume = !NON_CONSUMING_APP_CHECK_ROUTES.includes(reqPath);
      const claims = await firebaseAdmin.appCheck().verifyToken(token, consume ? { consume: true } : undefined);
      verified = !!(claims && typeof claims.appId === 'string' && claims.appId) && claims.alreadyConsumed !== true;
    } catch {
      verified = false;
    }
    if (!verified) return refuseAppCheck(res, APP_CHECK_REASONS.INVALID);
    emit(AI_ROUTE_ADMITTED_APP_CHECK);
    return { refused: false, signedOut: true };
  }

  /**
   * The ROUTE-BOUNDARY gate. Call once per POST, before dispatch.
   *
   * ★ WHY THE BOUNDARY AND NOT THE HANDLERS. `routes/checkSolution.test.cjs` is 223
   * tests (2026-09-15, and growing), many invoking handleCheckSolution /
   * handleGradeWorksheet directly, none of which stubs a subscription document — an absent
   * document is `free`, so a check INSIDE the handlers would turn those tests red. The
   * handlers are reachable ONLY through the single dispatch in index.cjs
   * (verified: every other reference is the factory, a comment, or a test that
   * calls the handler directly and never traverses a route), so gating the
   * boundary is both complete and non-disruptive.
   *
   * @returns true when it has already responded (402) and the caller must return.
   */
  /**
   * TS-PACK-1 - the Test Series rule on /api/grade-worksheet (testSeriesChecks.decide does the work and the counting):
   *   Premium (and every fail-open)        -> never consulted: unchanged.
   *   Trial                                -> a Test Series paper is NOT checked on the trial (owner ruling 18 Nov 2026):
   *                                           only on the pack (an owner spends a check) - else the 402. TS-FREE-CHECK-1
   *                                           (owner ruling 23 Nov 2026): EXCEPT the ONE free-test paper (2 checks), pinned
   *                                           server-side by testSeriesChecks.hold; the same for a free (not entitled) account.
   *   Not entitled (free / expired trial)  -> a pack OWNER's series paper is checked on the pack; everything else is the
   *                                           402 exactly as before (a non-owner's body is never read for this).
   *   LIMITS-1 "first paper of each kind"  -> never a Test Series paper; any other paper exactly as before.
   * Returns 'admit' | 'not_series' | 'responded'.
   */
  function seriesRuleOn(reqPath, verifiedUid, decision) {
    return reqPath === TEST_SERIES_GRADE_PATH
      && !!testSeriesChecks && typeof testSeriesChecks.decide === 'function'
      && !testSeriesChecksDisabled(env)
      && typeof verifiedUid === 'string' && !!verifiedUid.trim()
      && !!decision && (decision.outcome === 'absent' || decision.outcome === 'read' || decision.outcome === 'cache');
  }

  async function applySeriesRule(req, res, verifiedUid, decision) {
    let verdict;
    try {
      // FM-CUSTOM-1: a custom ("Choose chapters") paper is admitted on the pack ONLY for a caller who is not entitled (a pack-only
      // owner). A trial caller's custom paper is an ordinary full-mock grade under the trial's limits (owner ruling 9 Dec 2026).
      verdict = await testSeriesChecks.decide(req, res, verifiedUid, { allowCustom: !(decision && decision.entitled) });
    } catch {
      verdict = { kind: 'refused', reason: 'unavailable' };
    }
    if (verdict.kind === 'admitted') {
      emit(TEST_SERIES_ADMIT_EVENT);
      req.lazytopperTestSeriesCheck = {
        paperKey: verdict.paperKey, used: verdict.used, left: verdict.left, checksPerPaper: Number.isInteger(verdict.allowed) ? verdict.allowed : TEST_SERIES_CHECKS_PER_PAPER,
        ...(verdict.freeTest ? { freeTest: true } : {}),
        // C12-TS-SERVER-1: the exam class comes from the MANIFEST family (never the client); only a Class 12 paper carries it.
        ...(verdict.examClass === 12 ? { examClass: 12 } : {}),
        // CHEM-GRADER-1: a Class 12 Chemistry paper (manifest family 'c12-chem') also carries its subject, for the grader's conventions block.
        ...(verdict.examClass === 12 && verdict.examSubject === 'chemistry' ? { examSubject: 'chemistry' } : {}),
        // PHYS-GRADER-1: likewise a Class 12 Physics paper (manifest family 'c12-phys'), for the grader's Physics conventions block.
        ...(verdict.examClass === 12 && verdict.examSubject === 'physics' ? { examSubject: 'physics' } : {}),
        // BIO-PRODUCT-1: likewise a Class 12 Biology paper (manifest family 'c12-bio').
        ...(verdict.examClass === 12 && verdict.examSubject === 'biology' ? { examSubject: 'biology' } : {}),
      };
      return 'admit';
    }
    if (verdict.kind === 'not_series') return 'not_series';
    emit(`${TEST_SERIES_REFUSE_EVENT_PREFIX}${verdict.reason}`);
    if (typeof sendJson === 'function') {
      if (verdict.reason === 'series_paper_mismatch') {
        sendJson(res, 409, { error: 'series_paper_mismatch', message: TEST_SERIES_MISMATCH_MESSAGE });
      } else if (verdict.reason === 'unavailable') {
        sendJson(res, 503, { error: 'test_series_unavailable', message: TEST_SERIES_UNAVAILABLE_MESSAGE });
      } else if (verdict.reason === 'settling') {
        // PAPER-UPLOAD-24-1: full only because this paper's own check is still in flight - never the "checks used up" paywall.
        sendJson(res, 409, { error: CHECK_IN_PROGRESS_MESSAGE, code: CHECK_IN_PROGRESS_CODE, message: CHECK_IN_PROGRESS_MESSAGE, testSeries: { reason: 'settling', paperKey: verdict.paperKey } });
      } else {
        const exhausted = verdict.reason === 'exhausted';
        const freeUsed = verdict.reason === 'free_test_used';
        const weekCap = verdict.reason === 'custom_week_cap';
        // CHECKS-POLICY-1: a v2 owner (or a free test pinned after the cutoff) is told about the re-check, not "2 checks".
        const v2Exhausted = exhausted && verdict.version === VERSION_V2;
        const spec = weekCap
          ? TEST_SERIES_CUSTOM_WEEK_CAP_FEATURE
          : freeUsed
          ? TEST_SERIES_FREE_TEST_USED_FEATURE
          : v2Exhausted
            ? Object.freeze({ feature: 'test-series-check', message: paperChecksUsedMessage(verdict.allowed, verdict.freeTest ? 'free' : paperClassOfSeriesKey(String(verdict.paperKey)) === 'full' ? 'full' : 'chapter') /* C12-CHECKS-1: TS12S-FM-… too */ })
          : exhausted
            ? (verdict.freeTest ? TEST_SERIES_FREE_TEST_EXHAUSTED_FEATURE : TEST_SERIES_EXHAUSTED_FEATURE)
            : TEST_SERIES_FEATURE;
        const body = premiumRequiredBody(spec, decision);
        sendJson(res, 402, {
          ...body,
          testSeries: {
            reason: verdict.reason,
            paperKey: verdict.paperKey,
            checksPerPaper: exhausted && Number.isInteger(verdict.allowed) ? verdict.allowed : TEST_SERIES_CHECKS_PER_PAPER,
            left: exhausted ? 0 : null,
            ...(v2Exhausted ? { policy: VERSION_V2 } : {}),
            ...(verdict.freeTest ? { freeTest: true } : {}),
            ...(freeUsed && typeof verdict.freePaperKey === 'string' ? { freePaperKey: verdict.freePaperKey } : {}),
            ...(verdict.custom ? { custom: true } : {}),
            ...(weekCap && Number.isInteger(verdict.perWeek) ? { customPerWeek: verdict.perWeek } : {}),
          },
        });
      }
    }
    return 'responded';
  }

  /** CHECKS-POLICY-1 - the Board Pass per-paper rule (testSeriesChecks.decideBoardPass). Returns 'admit' | 'responded'. */
  async function applyBoardPassRule(req, res, verifiedUid) {
    let verdict;
    try {
      verdict = await testSeriesChecks.decideBoardPass(req, res, verifiedUid);
    } catch {
      verdict = { kind: 'not_limited' };
    }
    if (verdict && verdict.kind === 'admitted') {
      emit('entitlement.board_pass_checks.admitted');
      req.lazytopperTestSeriesCheck = { paperKey: verdict.paperKey, used: verdict.used, left: verdict.left, checksPerPaper: verdict.allowed, boardPass: true };
      return 'admit';
    }
    if (!verdict || verdict.kind !== 'refused') return 'admit';
    emit('entitlement.board_pass_checks.refused');
    if (typeof sendJson === 'function' && verdict.reason === 'settling') {
      // PAPER-UPLOAD-24-1: the paper's own check is still being finished - a plain retry line, never "checks used".
      sendJson(res, 409, { error: CHECK_IN_PROGRESS_MESSAGE, code: CHECK_IN_PROGRESS_CODE, paperChecks: { product: 'board_pass', paperKey: verdict.paperKey, settling: true } });
      return 'responded';
    }
    if (typeof sendJson === 'function') {
      // A 409 the client shows as plain words (never the upgrade sheet: this student already has the Board Pass).
      sendJson(res, 409, {
        error: paperChecksUsedMessage(verdict.allowed, verdict.cls),
        code: PAPER_CHECKS_USED_CODE,
        paperChecks: { product: 'board_pass', paperKey: verdict.paperKey, allowed: verdict.allowed, left: 0, ...(recheckOnSale(env, now()) && verdict.cls === 'full' ? { recheckBaseInr: RECHECK_BASE_INR } : {}) },
      });
    }
    return 'responded';
  }

  async function applyToRequest(req, res, reqPath, verifiedUid, verification, opts = {}) {
    // TS-PACK-1: LIMITS-1 already let this request past the 402 ("first paper of each kind"). Only a grade-worksheet
    // request is looked at again, and only to keep a Test Series paper off that allowance; anything else is served.
    const limitsBypass = !!(opts && opts.limitsBypass === true);
    if (limitsBypass && reqPath !== TEST_SERIES_GRADE_PATH) return false;

    // /api/step-solution: attach a LAZY resolver and gate nothing here. Lazy is
    // load-bearing — the bank-backed and cache-backed paths must not pay for a
    // Firestore read they will never consult.
    if (reqPath === STEP_SOLUTION_PATH) {
      req.lazytopperEntitlement = {
        async requireForGeneration() {
          const decision = await resolve(verifiedUid, req, verification);
          return decision.entitled ? null : denialBody(STEP_SOLUTION_FEATURE, decision);
        },
      };
      return false;
    }

    const featureSpec = GATED_ROUTES[reqPath];
    if (!featureSpec) return false;

    const decision = await resolve(verifiedUid, req, verification);
    const series = seriesRuleOn(reqPath, verifiedUid, decision);
    if (decision.entitled) {
      if (series && decision.tier === 'trial') {
        return (await applySeriesRule(req, res, verifiedUid, decision)) === 'responded';
      }
      // C12-TS-SERVER-1 (owner ruling 12 Dec 2026): Premium / a Board Pass NEVER covers a Class 12 Maths series paper - it is checked only on
      // its own family's pack (or that family's free test). Class 10 papers, and every request while no Class 12 paper is loaded: unchanged.
      if (series && typeof testSeriesChecks.isC12Request === 'function' && (await testSeriesChecks.isC12Request(req)) === true) {
        return (await applySeriesRule(req, res, verifiedUid, decision)) === 'responded';
      }
      // CHECKS-POLICY-1: a NEW (v2) Board Pass buyer's full paper / chapter test is counted per paper (1 / 2 checks). Dormant until the
      // owner sets CHECKS_POLICY_CUTOFF_MS; a v1 buyer, any other paper, and any doubt are served exactly as before.
      if (series && decision.tier === 'premium' && typeof testSeriesChecks.decideBoardPass === 'function') {
        return (await applyBoardPassRule(req, res, verifiedUid)) === 'responded';
      }
      return false;
    }
    if (limitsBypass) {
      if (!series) return false;
      return (await applySeriesRule(req, res, verifiedUid, decision)) === 'responded';
    }

    if (decision.outcome === 'reauth-required') {
      // A credential that did not verify is not "you have not paid": 401, so the client
      // refreshes its token and retries instead of showing an upgrade prompt.
      if (typeof sendJson === 'function') sendJson(res, REAUTH_STATUS, reauthBody());
      return true;
    }

    // CBQ-TUTOR-TASTE-1: a NON-Premium student who has paid for a CBQ Pack gets 3 tutor questions in total.
    // Only a successful READ of a non-entitled account reaches here (never a reauth or a fail-open), the verified
    // uid is the only input, and the allowance is counted server-side in one transaction. It never grants Premium:
    // `entitled` stays false and no tier or pass document is touched.
    let bonusBody = null;
    if (reqPath === TUTOR_PATH && cbqTutorTaste && typeof cbqTutorTaste.tryConsume === 'function' && verifiedUid
      && (decision.outcome === 'absent' || decision.outcome === 'read')) {
      let taste = null;
      try {
        taste = await cbqTutorTaste.tryConsume(verifiedUid);
      } catch {
        taste = null;
      }
      if (taste && taste.allowed) {
        req.lazytopperCbqTutorBonus = { used: taste.used, left: taste.left, limit: taste.limit };
        // A question is only spent for an ANSWER: if the tutor ends non-2xx (400 bad body, 5xx / 504 model failure)
        // THIS request's one question is given back, once. It restores only what this request took.
        if (res && typeof res.once === 'function' && typeof cbqTutorTaste.refund === 'function') {
          let settled = false;
          res.once('finish', () => {
            if (settled) return;
            settled = true;
            if (res.statusCode >= 200 && res.statusCode < 300) return;
            void Promise.resolve(cbqTutorTaste.refund(verifiedUid)).catch(() => {});
          });
        }
        emit(CBQ_TUTOR_BONUS_EVENT);
        return false;
      }
      if (taste && taste.owned) bonusBody = { used: taste.used, left: 0, limit: taste.limit };
    }

    // TS-PACK-1: a NON-Premium Test Series Pack OWNER's series paper is checked on the pack.
    // TS-FREE-CHECK-1: so is a NON-owner's ONE free-test paper (testSeriesChecks.hold pins it server-side). With the free test
    // on, a non-owner's grade-worksheet body is read (the same pre-read the handler gets) to see whether it names a series paper;
    // anything that is not one is the 402 below exactly as before. TS_FREE_WRITTEN_CHECK_DISABLED=1: a non-owner never has the
    // body read for this - one document read, then the 402 below, exactly as before this lane.
    const freeTestOn = series && typeof testSeriesChecks.freeTestOn === 'function' && testSeriesChecks.freeTestOn() === true;
    if (series && (freeTestOn || (await testSeriesChecks.ownsActive(verifiedUid)) === true
      || (typeof testSeriesChecks.ownsC12ForRequest === 'function' && (await testSeriesChecks.ownsC12ForRequest(req, verifiedUid)) === true))) {
      const r = await applySeriesRule(req, res, verifiedUid, decision);
      if (r === 'admit') return false;
      if (r === 'responded') return true;
    }

    if (typeof sendJson === 'function') {
      // 402 Payment Required, NEVER 403. The client must be able to tell "you
      // cannot" from "you have not paid" — only 402 may surface an upgrade path.
      const body = denialBody(featureSpec, decision);
      sendJson(res, 402, bonusBody ? { ...body, cbqTutorBonus: bonusBody } : body);
    }
    return true;
  }

  return {
    resolve,
    applyToRequest,
    rejectUnverifiedToken,
    requireVerifiedCallerOrAppCheck,
    denialBody,
    /** test-only visibility into the positive cache */
    _cacheSize: () => positiveCache.size,
  };
}

module.exports = {
  createEntitlementGate,
  deriveEffectiveTier,
  isEntitled,
  trialStartMs,
  isServerPinnedStart,
  toMillis,
  GATED_ROUTES,
  AI_TIER_GATED_ROUTES,
  premiumRequiredBody,
  testSeriesChecksDisabled,
  CHECK_IN_PROGRESS_CODE,
  CHECK_IN_PROGRESS_MESSAGE,
  TEST_SERIES_FEATURE,
  TEST_SERIES_EXHAUSTED_FEATURE,
  TEST_SERIES_CUSTOM_WEEK_CAP_FEATURE,
  TEST_SERIES_FREE_TEST_USED_FEATURE,
  TEST_SERIES_FREE_TEST_EXHAUSTED_FEATURE,
  STEP_SOLUTION_PATH,
  STEP_SOLUTION_FEATURE,
  TRIAL_DAYS,
  TRIAL_MS,
  LEGACY_TRIAL_DAYS,
  TRIAL_3DAY_CUTOVER_MS,
  trialDaysForStart,
  trialMsForStart,
  CLOCK_SKEW_TOLERANCE_MS,
  ALLOW_EVENT,
  DENY_EVENT,
  FAIL_OPEN_EVENT,
  FAIL_OPEN_NO_ADMIN,
  FAIL_OPEN_NO_UID,
  FAIL_OPEN_READ_ERROR,
  FAIL_OPEN_VERIFIER_UNAVAILABLE,
  DENY_ANONYMOUS,
  DENY_UID_HEADER_NO_TOKEN,
  DENY_REAUTH_REQUIRED,
  REAUTH_STATUS,
  REAUTH_ERROR,
  REAUTH_MESSAGE,
  AI_CALLER_ROUTES,
  NON_CONSUMING_APP_CHECK_ROUTES,
  AI_APP_CHECK_HEADER,
  APP_CHECK_REQUIRED_ERROR,
  APP_CHECK_REASONS,
  APP_CHECK_STATUS,
  APP_CHECK_MESSAGE,
  AI_ROUTE_REFUSED_REAUTH,
  AI_ROUTE_REFUSED_PREFIX,
  AI_ROUTE_ADMITTED_APP_CHECK,
};
