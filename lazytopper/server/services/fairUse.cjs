/**
 * fairUse.cjs — FAIR-USE-1. Fair limits on GRADING, decided on the server.
 *
 * WHAT IT DECIDES
 * ---------------
 * Only the two grading endpoints (/api/check-solution, /api/grade-worksheet), only for
 * a VERIFIED uid, only for an EFFECTIVE tier of `trial` or `premium`:
 *
 *   U2 trial   — per IST day: 5 answer checks (quick-practice + check-improve, counted
 *                PER QUESTION) and 1 chapter test; per rolling 7 IST days: 1 full mock
 *                and 1 worksheet grading. A request needing more than remain -> 409
 *                { error: "trial_limit", remaining, resetAt } and NOTHING is graded.
 *   U3 premium — real cost from the METER-1 ledger: ₹84 per rolling 7 IST days, ₹38
 *                per IST day, ₹25 per rolling 5 IST hours, and (CAP-30DAY) an OPTIONAL cap per
 *                rolling 30 IST days — OFF unless FAIR_USE_PREMIUM_30DAY_INR is set. At a cap -> 429
 *                { error: "usage_limit", window, resetAt }. Checked BEFORE the model
 *                call, so one request may overrun a cap by its own cost, never more.
 *   U5         — GET /api/usage/me: remaining allowances and PERCENTAGES. Never rupees.
 *   U8         — refusals happen ONLY when env FAIR_USE_ENFORCE=1. Otherwise the
 *                request is served, the counters still move, and the would-be refusal
 *                is counted as `fair_use.would_refuse.<rule>`.
 *
 * Everything else — free callers, the free check, anonymous callers, header-only
 * uids, the entitlement deny paths, and grading itself — is untouched (U6): this
 * module either lets the request through unchanged or, when enforcing, answers it
 * before any route handler runs.
 *
 * ★ EVERY NUMBER COMES FROM THE ENVIRONMENT, never from the request. The request
 * contributes exactly three things: the surface header (untrusted, see resolveSurface),
 * a paper pass (X-Lazytopper-Paper, believed only when it VERIFIES — see below) and,
 * for /api/grade-worksheet, the question count the grader will grade.
 *
 * FAIR-USE-2 — SERVER-ISSUED PAPER PASSES (closes FU-FAIR-USE-SURFACE-UNVERIFIABLE)
 * ---------------------------------------------------------------------------------
 *   F1  POST /api/usage/paper { surface, paperKey } — for the VERIFIED uid, a paper
 *       surface only — returns a pass signed with HMAC-SHA256 over
 *       `uid|surface|paperKey|issuedAt` (env FAIR_USE_PAPER_SECRET; unset -> 503, and
 *       every paper grade falls back to per-question counting). For a TRIAL caller the
 *       mint is what spends the paper allowance; re-minting the same paperKey within
 *       24 h hands back the SAME pass and spends nothing. Premium / free check: no spend.
 *   F2  A grading request is a paper ONLY with a pass that verifies (timing-safe),
 *       was minted for this caller's uid and the surface it claims, is < 24 h old and,
 *       where the body is read, names the same paper (paperKey === worksheetId).
 *       Anything else is counted per question as check-improve. The bare surface
 *       header no longer buys a paper allowance; it stays telemetry.
 *   The idempotency record lives on the EXISTING ledger day document
 *   (usageLedger/{uid}/days/{istDayKey}, field `paperPasses`, keyed by a HASHED id, never
 *   the paper id itself) — no new location for DPDP erasure / export to miss.
 *
 * FAIR-USE-3 — LAZY REFUND, ONE-TRANSACTION MINT, LIMITS FROM THE SERVER
 * ----------------------------------------------------------------------
 *   R1  A minted pass counts against its paper allowance ONLY while it is < 24 h old, or
 *       once a grade has landed on it. No refund job: an ungraded pass simply stops
 *       counting at issuedAt + 24 h. The allowance is COMPUTED FROM THE MAP, never from a
 *       counter bumped at mint. A mint now writes
 *           paperPasses.<id> = { issuedAtMs, surface }
 *       and the first 2xx grade that carries the verified pass adds `gradedAtMs` to it.
 *       ★ OLD DOCS KEEP WORKING: a legacy entry is a plain issuedAtMs NUMBER, and its
 *       mint bumped trialChapterTests / trialMocks / trialWorksheets at the time. Those
 *       counters are still read exactly as before (so a legacy spend still counts, as it
 *       did), and a legacy number is never counted from the map as well (no double count)
 *       and never rewritten by the graded mark.
 *   R2  The mint reads the window and writes today's entry in ONE Firestore transaction,
 *       so two tabs minting at once spend once (FU-FAIR-USE-MINT-RACE).
 *   R3  GET /api/usage/me carries trial.limits { checksPerDay, chapterTestsPerDay,
 *       mocksPerWeek, worksheetsPerWeek } — the env-resolved numbers, so the client's
 *       limit copy never hard-codes one.
 *
 * ★ FAILS OPEN. A tier that cannot be read, or a ledger that cannot be read, serves
 * the request (and is counted). A refusal needs a POSITIVE read — the same doctrine
 * as entitlement.cjs: a student who paid is never refused by an infrastructure blip.
 *
 * ★ THE TIER IS entitlement.cjs's, not a copy. The effective tier comes from
 * `createEntitlementGate(...).resolve` -> `deriveEffectiveTier` (STORED-RATE-1:
 * trial expiry, interrupted-trial repair, and pass expiry at `passEnd`). A SEPARATE,
 * silent gate instance is used so that reading the tier here never double-counts the
 * `entitlement.allow` / `entitlement.deny` counters the owner reads.
 */

const crypto = require('node:crypto');
const { istDayKey, nextIstMidnightIso } = require('./rateLimiter.cjs');
const {
  createUsageLedger,
  istHourKey,
  LEDGER_HOUR_FIELD,
  LEDGER_SEGMENTS,
  TRIAL_COUNTER_FIELDS,
  USAGE_LEDGER_COLLECTION,
  trackWrite,
  markCreditMode,
} = require('./usageLedger.cjs');
const { creditEstimateMicroInr } = require('./passPricing.cjs');
// GRADER-CORE-1 PR-3 (C9): the grading handler records how many questions it actually GRADED
// (a non-enumerable count on `res`, set before it sends). Absent → the requested count, as before.
const { chargeableCountOf } = require('../grading/charge.cjs');
// UPLOAD-READ-1 PR-B (D138): the grade-worksheet pre-read uses the same file-route cap as the handler.
const { FILE_ROUTE_MAX_BODY_BYTES } = require('../mentorImageSupport.cjs');

/**
 * C9 — the trial counters a SERVED (2xx) grading response actually spends. `charged` is the
 * handler's chargeable-question count (undefined when no grading handler recorded one: every
 * other route and every test rig keeps today's behaviour, the requested count). Nothing
 * graded → nothing spent; a partial paper on a per-question surface → only its graded
 * questions. The PRE-check (`decide`) still uses the requested count: nothing is known yet.
 */
function servedCommit(commit, charged) {
  if (charged === undefined) return commit;
  if (!commit || !(charged > 0)) return null;
  if (typeof commit.checks === 'number') return { ...commit, checks: Math.min(commit.checks, charged) };
  return commit;
}

/** C9 — whether a SERVED grading response delivered at least one grade (marks a paper pass graded). */
function deliveredAGrade(res) {
  const charged = chargeableCountOf(res);
  return charged === undefined || charged > 0;
}

/* ── GRADING-JOBS-1 J1 · DEFERRED COMMIT (controller decision D12; review C6/§3.7) ──────────────
   A background grading job answers 202 BEFORE anything is graded. The response-`finish` hooks
   below would then charge the REQUESTED count and mark the paper pass graded (a missing chargeable
   count means "the requested count" — servedCommit / deliveredAGrade). So a job's handler records a
   chargeable count of 0 on its 202 (the hooks commit NOTHING and mark NOTHING), and takes from `res`
   WHAT the hooks would have committed: `deferredCommitOf(res)` = { uid, tier, surface, commit?, pass? }
   — plain data, persisted in the job record at submit, so whichever reader ends the job (its own
   worker at `done`, or a later poll that finds it `interrupted`) can settle it with
   `commitDeferred(deferred, graded)`: the same servedCommit + recordTrialUse + markPaperGraded the
   synchronous path runs, for the questions actually graded. Exactly-once is the JOB's duty (one
   transaction flips the job's `charged` flag; only its winner calls commitDeferred). */
const DEFERRED_COMMIT = Symbol.for('lazytopper.fairUse.deferredCommit');

function setDeferredCommit(res, deferred) {
  if (!res || (typeof res !== 'object' && typeof res !== 'function')) return;
  try {
    Object.defineProperty(res, DEFERRED_COMMIT, { value: deferred, enumerable: false, configurable: true, writable: true });
  } catch { /* a frozen test double */ }
}

/** What this request's fair-use hooks would commit for a served grade (plain JSON), or null. */
function deferredCommitOf(res) {
  const d = res && (typeof res === 'object' || typeof res === 'function') ? res[DEFERRED_COMMIT] : undefined;
  return d && typeof d === 'object' ? JSON.parse(JSON.stringify(d)) : null;
}

/* ── GRADING-JOBS-1 J1 · THE CLAIMED ATTEMPT (controller decision D10) ───────────────────────────
   A job's id IS its idempotency attempt id, and its record IS that attempt's record. createGrading-
   Idempotency.begin marks the request it CLAIMED (verified uid + valid key + Firestore reachable)
   with { uid, attemptId, path } — the handler reads it with gradingAttemptOf(req). No mark (no key,
   a bad key, no verified uid, no Firestore, a Firestore error, a replay) → the request can never
   become a job: it runs synchronously, exactly as before. */
const GRADING_ATTEMPT = Symbol.for('lazytopper.fairUse.gradingAttempt');

function gradingAttemptOf(req) {
  const a = req && typeof req === 'object' ? req[GRADING_ATTEMPT] : undefined;
  return a && typeof a === 'object' ? a : null;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
/** Rolling windows, in whole IST buckets: today + the 6 days before it; this hour + the 4 before it. */
const WEEK_DAYS = 7;
const FIVE_HOURS = 5;
/**
 * CAP-30DAY — the rolling 30-IST-day premium window: today + the 29 days before it, the SAME
 * day-bucket mechanism as the week. Only a PREMIUM read covers it; a trial read stays 7 days.
 */
const THIRTY_DAYS = 30;

/* ── Surfaces (U1) ─────────────────────────────────────────────────────────── */

const SURFACE_HEADER = 'x-lazytopper-surface';
const SURFACES = Object.freeze({
  QUICK_PRACTICE: 'quick-practice',
  CHECK_IMPROVE: 'check-improve',
  CHAPTER_TEST: 'chapter-test',
  FULL_MOCK: 'full-mock',
  WORKSHEET: 'worksheet',
});
/** Missing / unknown / not-believed surface -> this, counted per question. */
const FALLBACK_SURFACE = SURFACES.CHECK_IMPROVE;
const PER_QUESTION_SURFACES = new Set([SURFACES.QUICK_PRACTICE, SURFACES.CHECK_IMPROVE]);
const ALL_SURFACES = new Set(Object.values(SURFACES));

const PAPER_SURFACES = new Set([SURFACES.CHAPTER_TEST, SURFACES.FULL_MOCK, SURFACES.WORKSHEET]);

const CHECK_SOLUTION_PATH = '/api/check-solution';
const GRADE_WORKSHEET_PATH = '/api/grade-worksheet';
const USAGE_ME_PATH = '/api/usage/me';
/** FAIR-USE-2 (F1): the paper-pass mint. */
const USAGE_PAPER_PATH = '/api/usage/paper';

/* ── Paper passes (FAIR-USE-2) ─────────────────────────────────────────────── */

/** F2: the header a paper grade carries its pass in. */
const PAPER_HEADER = 'x-lazytopper-paper';
/** F1: the HMAC key. Unset -> no pass is ever minted or believed. */
const PAPER_SECRET_ENV = 'FAIR_USE_PAPER_SECRET';
const PAPER_PASS_VERSION = 'v1';
/** A pass is good for 24 h from issue; a re-mint inside that window is free. */
const PAPER_PASS_TTL_MS = 24 * 60 * 60 * 1000;
/** Tolerated server clock skew for an issuedAt slightly in the future (multi-instance). */
const PAPER_PASS_SKEW_MS = 5 * 60 * 1000;
const PAPER_KEY_MAX = 200;
const PAPER_TOKEN_MAX = 1024;
const PAPER_MINT_MAX_BYTES = 4 * 1024;
/**
 * The ledger-day map of minted passes — the re-mint record AND (FAIR-USE-3 R1) the paper
 * allowance itself. An entry is `{ issuedAtMs, surface, gradedAtMs? }`, or, written before
 * FAIR-USE-3, a plain issuedAtMs number (a LEGACY entry — see readPassEntry).
 */
const PAPER_PASSES_FIELD = 'paperPasses';

/** The trial counter a legacy (pre-FAIR-USE-3) mint of each paper surface bumped. */
const PAPER_COUNTER_BY_SURFACE = Object.freeze({
  [SURFACES.CHAPTER_TEST]: TRIAL_COUNTER_FIELDS.chapterTests,
  [SURFACES.FULL_MOCK]: TRIAL_COUNTER_FIELDS.mocks,
  [SURFACES.WORKSHEET]: TRIAL_COUNTER_FIELDS.worksheets,
});

/**
 * Which surfaces each grading endpoint can really serve. /api/check-solution grades
 * ONE question, so only a per-question surface is believed there — a paper-shaped
 * value on it falls back to check-improve instead of spending a weekly allowance.
 */
const SURFACES_BY_PATH = Object.freeze({
  [CHECK_SOLUTION_PATH]: PER_QUESTION_SURFACES,
  [GRADE_WORKSHEET_PATH]: ALL_SURFACES,
});

/** Mirrors handleGradeWorksheet's own body cap (checkSolution.cjs), so the pre-read refuses nothing the handler would accept. */
const GRADE_WORKSHEET_MAX_BYTES = FILE_ROUTE_MAX_BODY_BYTES;

/* ── Limits (every one env-tunable; the spec's numbers are the defaults) ───── */

const DEFAULT_LIMITS = Object.freeze({
  trialChecksPerDay: 5,
  trialChapterTestsPerDay: 1,
  trialMocksPerWeek: 1,
  trialWorksheetsPerWeek: 1,
  premiumWeekInr: 84,
  premiumDayInr: 38,
  premiumFiveHourInr: 25,
  /**
   * CAP-30DAY — NO DEFAULT (owner + cofounder ruling 2026-10-07 19:17Z). FAIR_USE_PREMIUM_30DAY_INR
   * unset, empty or invalid means NO 30-day limit at all: no refusal is possible, /api/usage/me
   * omits thirtyDayPct / resets.thirtyDay (so no bar), and a premium read stays 7 day documents —
   * zero behaviour change. Only a positive value turns the window on.
   */
  premiumThirtyDayInr: null,
});

const LIMIT_ENV = Object.freeze({
  trialChecksPerDay: 'FAIR_USE_TRIAL_CHECKS_PER_DAY',
  trialChapterTestsPerDay: 'FAIR_USE_TRIAL_CHAPTER_TESTS_PER_DAY',
  trialMocksPerWeek: 'FAIR_USE_TRIAL_MOCKS_PER_WEEK',
  trialWorksheetsPerWeek: 'FAIR_USE_TRIAL_WORKSHEETS_PER_WEEK',
  premiumWeekInr: 'FAIR_USE_PREMIUM_WEEK_INR',
  premiumDayInr: 'FAIR_USE_PREMIUM_DAY_INR',
  premiumFiveHourInr: 'FAIR_USE_PREMIUM_FIVE_HOUR_INR',
  premiumThirtyDayInr: 'FAIR_USE_PREMIUM_30DAY_INR',
});

const ENFORCE_ENV = 'FAIR_USE_ENFORCE';

function envPositive(env, name, fallback, integer) {
  const raw = env ? env[name] : undefined;
  if (raw === undefined || raw === null || String(raw).trim() === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return integer ? Math.floor(n) : n;
}

/**
 * FAIRUSE-MONTHLY-1: a Premium rupee window that may be switched OFF by env. The value "off"
 * (any case) means NO such window: null limit, never refused, omitted from the view. Anything
 * else resolves exactly like envPositive (unset / empty / invalid -> the default).
 */
function envWindowInr(env, name, fallback) {
  const raw = env ? env[name] : undefined;
  if (raw !== undefined && raw !== null && String(raw).trim().toLowerCase() === 'off') return null;
  return envPositive(env, name, fallback, false);
}

/** CAP-30DAY: the 30-day cap in micro-rupees from env, or null (OFF) when unset / empty / not a positive number. */
function thirtyDayMicroInrFrom(env) {
  const v = envPositive(env, LIMIT_ENV.premiumThirtyDayInr, null, false);
  return v === null ? null : Math.round(v * 1e6);
}

/** CAP-30DAY: is the 30-day window ON for these limits? */
function thirtyDayOn(limits) {
  const cap = limits && limits.premium ? limits.premium.thirtyDayMicroInr : null;
  return typeof cap === 'number' && cap > 0;
}

let dayOffWarned = false;

/** The limits in force, from `env` ONLY. Rupee caps are returned in micro-rupees (the ledger's unit). */
function resolveLimits(env) {
  const e = env || {};
  const int = (key) => envPositive(e, LIMIT_ENV[key], DEFAULT_LIMITS[key], true);
  // FAIRUSE-MONTHLY-1: 5-hour / day / week may be "off" (null limit = no such window).
  const inrOrOff = (key) => {
    const v = envWindowInr(e, LIMIT_ENV[key], DEFAULT_LIMITS[key]);
    return v === null ? null : Math.round(v * 1e6);
  };
  // SAFETY NET: the DAY window may be "off" only while a valid 30-day cap is set. Otherwise Premium spend
  // would be uncapped, so DAY keeps its default and one boot warning says so.
  const dayMicro = inrOrOff('premiumDayInr');
  const monthlyOk = thirtyDayMicroInrFrom(e) !== null;
  let dayMicroInr = dayMicro;
  if (dayMicro === null && !monthlyOk) {
    dayMicroInr = Math.round(DEFAULT_LIMITS.premiumDayInr * 1e6);
    if (!dayOffWarned) {
      dayOffWarned = true;
      console.warn('[fairUse] FAIR_USE_PREMIUM_DAY_INR=off ignored: FAIR_USE_PREMIUM_30DAY_INR is unset or invalid, so the day cap stays at its default to keep Premium spend capped.');
    }
  }
  return {
    trial: {
      checksPerDay: int('trialChecksPerDay'),
      chapterTestsPerDay: int('trialChapterTestsPerDay'),
      mocksPerWeek: int('trialMocksPerWeek'),
      worksheetsPerWeek: int('trialWorksheetsPerWeek'),
    },
    premium: {
      weekMicroInr: inrOrOff('premiumWeekInr'),
      dayMicroInr,
      fiveHourMicroInr: inrOrOff('premiumFiveHourInr'),
      // CAP-30DAY: null = no 30-day limit (env unset / empty / invalid). Never a default.
      thirtyDayMicroInr: thirtyDayMicroInrFrom(e),
    },
  };
}

/** U8: refusals only when FAIR_USE_ENFORCE is exactly "1". Anything else is dark. */
function isEnforced(env) {
  return String((env && env[ENFORCE_ENV]) || '').trim() === '1';
}

/**
 * FAIRUSE-TS-OWNER-1 (Board Pass half) kill switch: FAIRUSE_BP_FRESH_TIER_DISABLED (1 / true / on / yes) -> a trial refusal is
 * never re-checked against an uncached tier read (exactly the behaviour before this lane). PURE.
 */
const BP_FRESH_TIER_DISABLED_ENV = 'FAIRUSE_BP_FRESH_TIER_DISABLED';
function bpFreshTierDisabled(env) {
  return /^(1|true|on|yes)$/i.test(String((env && env[BP_FRESH_TIER_DISABLED_ENV]) || '').trim());
}

/** FAIRUSE-TS-OWNER-1: does this trial state have a SPENT paper allowance (a paper wall could show)? PURE. */
function trialPaperSpent(st) {
  return !!st && (st.chapterTestsLeftToday < 1 || st.mocksLeft < 1 || st.worksheetsLeft < 1);
}

/** FAIRUSE-TS-OWNER-1 kill switch: FAIRUSE_TS_OWNER_EXEMPT_DISABLED (1 / true / on / yes) -> no Test Series owner exemption. PURE. */
const TS_OWNER_EXEMPT_DISABLED_ENV = 'FAIRUSE_TS_OWNER_EXEMPT_DISABLED';
function tsOwnerExemptDisabled(env) {
  return /^(1|true|on|yes)$/i.test(String((env && env[TS_OWNER_EXEMPT_DISABLED_ENV]) || '').trim());
}

/**
 * TS-FAIRUSE-1 kill switch: TS_FAIRUSE_CAP_DISABLED (1 / true / on / yes) -> a Test Series owner (tier "free" on the entitlement gate)
 * is NOT held to the Premium cost windows - trunk behaviour, byte for byte. PURE.
 */
const TS_FAIRUSE_CAP_DISABLED_ENV = 'TS_FAIRUSE_CAP_DISABLED';
function tsFairUseCapDisabled(env) {
  return /^(1|true|on|yes)$/i.test(String((env && env[TS_FAIRUSE_CAP_DISABLED_ENV]) || '').trim());
}

/* ── Paper-pass crypto (F1 / F2) ───────────────────────────────────────────── */

/** The pass secret from `env`, or '' (the dark / unconfigured state). */
function paperPassSecret(env) {
  return String((env && env[PAPER_SECRET_ENV]) || '').trim();
}

function toBase64Url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text) {
  const b64 = String(text).replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(b64 + '='.repeat((4 - (b64.length % 4)) % 4), 'base64');
}

/** F1: HMAC-SHA256 over `uid|surface|paperKey|issuedAt`, base64url. */
function signPaperPass(secret, uid, surface, paperKey, issuedAt) {
  return toBase64Url(
    crypto.createHmac('sha256', secret).update(`${uid}|${surface}|${paperKey}|${issuedAt}`).digest()
  );
}

/** The pass a client carries: `v1.<issuedAt>.<surface>.<base64url paperKey>.<sig>`. */
function encodePaperPass(secret, uid, surface, paperKey, issuedAt) {
  return [
    PAPER_PASS_VERSION,
    String(issuedAt),
    surface,
    toBase64Url(Buffer.from(paperKey, 'utf8')),
    signPaperPass(secret, uid, surface, paperKey, issuedAt),
  ].join('.');
}

/**
 * F2: the pass, if and only if it verifies for THIS uid and THIS claimed surface and is
 * under 24 h old. Returns { surface, paperKey, issuedAt } or null. NEVER THROWS — a
 * malformed pass is simply not a pass (per-question counting), never a 500.
 *
 * ★ The signature compare is crypto.timingSafeEqual, and nothing else. A `===` on the
 * signature would leak, byte by byte, how much of a forged signature is right.
 */
function verifyPaperPass(token, { uid, surface, nowMs, secret }) {
  try {
    if (!secret || typeof token !== 'string' || !uid) return null;
    const raw = token.trim();
    if (!raw || raw.length > PAPER_TOKEN_MAX) return null;
    const parts = raw.split('.');
    if (parts.length !== 5 || parts[0] !== PAPER_PASS_VERSION) return null;
    const [, issuedRaw, passSurface, keyB64, sig] = parts;
    if (!PAPER_SURFACES.has(passSurface) || passSurface !== surface) return null;
    if (!/^\d{1,16}$/.test(issuedRaw)) return null;
    const issuedAt = Number(issuedRaw);
    const age = nowMs - issuedAt;
    if (!(age >= -PAPER_PASS_SKEW_MS && age < PAPER_PASS_TTL_MS)) return null;
    if (!/^[A-Za-z0-9_-]+$/.test(keyB64) || !/^[A-Za-z0-9_-]+$/.test(sig)) return null;
    const paperKey = fromBase64Url(keyB64).toString('utf8');
    if (!paperKey || paperKey.length > PAPER_KEY_MAX) return null;
    const expected = Buffer.from(signPaperPass(secret, uid, passSurface, paperKey, issuedAt), 'utf8');
    const given = Buffer.from(sig, 'utf8');
    if (given.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(given, expected)) return null;
    return { surface: passSurface, paperKey, issuedAt };
  } catch {
    return null;
  }
}

/** The re-mint record key: a hash, so the ledger never holds the paper id itself. */
function paperPassId(surface, paperKey) {
  return crypto.createHash('sha256').update(`${surface}|${paperKey}`).digest('hex').slice(0, 32);
}

/**
 * One `paperPasses` entry, either shape, or null when it is not a usable entry.
 *   legacy (pre-FAIR-USE-3): a plain issuedAtMs number -> { legacy: true, issuedAtMs }
 *     Its spend lives in the trial counter its mint bumped; the map never counts it.
 *   current: { issuedAtMs, surface, gradedAtMs? } -> { legacy: false, issuedAtMs,
 *     surface (a paper surface, or null), gradedAtMs (a number, or null) }
 */
function readPassEntry(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && Number.isInteger(value) ? { legacy: true, issuedAtMs: value, surface: null, gradedAtMs: null } : null;
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const issuedAtMs = Number(value.issuedAtMs);
  if (!Number.isFinite(issuedAtMs) || !Number.isInteger(issuedAtMs)) return null;
  const graded = value.gradedAtMs === undefined || value.gradedAtMs === null ? NaN : Number(value.gradedAtMs);
  return {
    legacy: false,
    issuedAtMs,
    surface: PAPER_SURFACES.has(value.surface) ? value.surface : null,
    gradedAtMs: Number.isFinite(graded) ? graded : null,
  };
}

function passesOf(data) {
  const passes = data && data[PAPER_PASSES_FIELD];
  return passes && typeof passes === 'object' && !Array.isArray(passes) ? passes : null;
}

/**
 * R1 — does this (current-shape) pass still count against its allowance? Only if a grade
 * landed on it, or it is < 24 h old. A legacy entry is never counted HERE (its counter is).
 *
 * MUTATION FU3-MUT-1 target ("count ungraded passes forever" -> the R1 tests go RED).
 */
function passCounts(entry, nowMs) {
  if (!entry || entry.legacy) return false;
  if (entry.gradedAtMs !== null) return true;
  return nowMs - entry.issuedAtMs < PAPER_PASS_TTL_MS;
}

/** The issuedAt of this paper's pass if one was minted < 24 h ago (the latest), else null. Either entry shape. */
function priorPaperPassIssuedAt(days, passId, nowMs) {
  let best = null;
  for (const data of days.values()) {
    const passes = passesOf(data);
    if (!passes) continue;
    const entry = readPassEntry(passes[passId]);
    if (!entry) continue;
    const v = entry.issuedAtMs;
    const age = nowMs - v;
    if (age >= -PAPER_PASS_SKEW_MS && age < PAPER_PASS_TTL_MS && (best === null || v > best)) best = v;
  }
  return best;
}

/* ── Reading the request ───────────────────────────────────────────────────── */

/**
 * The surface this grading request is counted as.
 *
 * ★ THE HEADER IS UNTRUSTED INPUT. It can only choose among the surfaces the endpoint
 * really serves; anything else — missing, unknown, mis-cased junk, a paper surface on
 * the single-question endpoint — is `check-improve`, counted per question. And a
 * request carrying the C&I / Quick Practice worksheet id shape (`ci:` / `qp:`, minted
 * by those two surfaces only) is never believed to be a paper.
 *
 * ★★ FAIR-USE-2 (F2): a PAPER surface is believed ONLY when `pass` — a paper pass that
 * already VERIFIED for this uid (readPaperPass) — was minted for that same surface. A
 * header alone, however well-formed, is counted per question. This closed
 * [FU-FAIR-USE-SURFACE-UNVERIFIABLE]; `fair_use.surface.<surface>` still watches it.
 * Callers from before FAIR-USE-2 send the header and no pass: they are GRADED, as
 * check-improve (OR-LIVE: never a 4xx for a missing pass).
 */
function resolveSurface(req, reqPath, body, pass) {
  const allowed = SURFACES_BY_PATH[reqPath] || PER_QUESTION_SURFACES;
  const raw = String((req && req.headers && req.headers[SURFACE_HEADER]) || '').trim().toLowerCase();
  let surface = allowed.has(raw) ? raw : FALLBACK_SURFACE;
  if (!PER_QUESTION_SURFACES.has(surface) && !(pass && pass.surface === surface)) surface = FALLBACK_SURFACE;
  const worksheetId = body && typeof body === 'object' ? String(body.worksheetId || '').trim() : '';
  if (!PER_QUESTION_SURFACES.has(surface) && /^(ci|qp):/i.test(worksheetId)) surface = FALLBACK_SURFACE;
  return surface;
}

/**
 * How many questions this request asks the grader to grade.
 * /api/check-solution grades exactly one. /api/grade-worksheet grades every entry that
 * survives the handler's own filter (checkSolution.cjs handleGradeWorksheet:
 * `qNumber > 0 && questionText`) — mirrored here so the count is what gets graded.
 */
function countQuestions(reqPath, body) {
  if (reqPath === CHECK_SOLUTION_PATH) return 1;
  const list = body && typeof body === 'object' && Array.isArray(body.questions) ? body.questions : [];
  // SUBJECT-SCOPE-1: a question flagged `outOfScope` (another subject) is never graded nor charged
  // (checkSolution.cjs gradeStructuredSet), so it never counts against the allowance either.
  return list.filter((q) => (Number(q && q.qNumber) || 0) > 0 && String((q && q.questionText) || '').trim() && !(q && q.outOfScope === true)).length;
}

/* ── The body, read once ───────────────────────────────────────────────────── */

/**
 * To count a batch's questions BEFORE the grader runs, the body is read here; the route
 * handler must then get the SAME parse instead of waiting on a stream that has already
 * ended. `cachedReadJson` wraps the routes' readJson: when a pre-read happened it hands
 * back that promise (resolved OR rejected — a bad body still earns the handler's own
 * 400, word for word); otherwise it is the original readJson, untouched.
 */
const BODY_KEY = Symbol('lazytopper.fairUse.body');

function cachedReadJson(readJsonImpl) {
  return function readJsonOnce(req, maxBytes) {
    if (req && req[BODY_KEY]) return req[BODY_KEY];
    return readJsonImpl(req, maxBytes);
  };
}

/**
 * TS-PACK-1 - read a grade-worksheet body ONCE, before the handler, and leave it where `cachedReadJson` (the handler) and
 * fair use's own pre-read below find it. Returns the SAME promise to every caller; a rejected read stays rejected (the
 * handler then answers its own 400, word for word).
 */
function preReadGradingBody(req, readJsonImpl) {
  if (req && req[BODY_KEY]) return req[BODY_KEY];
  const pending = Promise.resolve().then(() => readJsonImpl(req, GRADE_WORKSHEET_MAX_BYTES));
  pending.catch(() => {});
  if (req) req[BODY_KEY] = pending;
  return pending;
}

function defaultReadJson() {
  return require('./httpUtils.cjs').readJson;
}

/* ── IST buckets ───────────────────────────────────────────────────────────── */

function istBucketStartMs(ms, sizeMs) {
  return Math.floor((ms + IST_OFFSET_MS) / sizeMs) * sizeMs - IST_OFFSET_MS;
}

/**
 * Today's IST day key and the `spanDays - 1` before it, oldest first. Default 7 (the trial
 * and paper-pass reads, unchanged); a PREMIUM read with the 30-day window ON passes THIRTY_DAYS.
 */
function windowDayKeys(nowMs, spanDays = WEEK_DAYS) {
  const keys = [];
  for (let k = spanDays - 1; k >= 0; k -= 1) keys.push(istDayKey(nowMs - k * DAY_MS));
  return keys;
}

/** CAP-30DAY: the day documents a decision needs — 30 for premium with the 30-day window ON, 7 otherwise. */
function windowDayKeysFor(tier, nowMs, limits) {
  return windowDayKeys(nowMs, tier === 'premium' && thirtyDayOn(limits) ? THIRTY_DAYS : WEEK_DAYS);
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Day buckets for a field over the last `spanDays` IST days (default 7), oldest first: { startMs, value }. */
function dayBuckets(days, nowMs, field, spanDays = WEEK_DAYS) {
  const out = [];
  for (let k = spanDays - 1; k >= 0; k -= 1) {
    const t = nowMs - k * DAY_MS;
    const data = days.get(istDayKey(t)) || {};
    out.push({ startMs: istBucketStartMs(t, DAY_MS), value: num(data[field]) });
  }
  return out;
}

/** The five IST hour buckets of cost, oldest first. The window may reach into yesterday's document. */
function hourBuckets(days, nowMs) {
  const out = [];
  for (let k = FIVE_HOURS - 1; k >= 0; k -= 1) {
    const t = nowMs - k * HOUR_MS;
    const data = days.get(istDayKey(t)) || {};
    const hours = data[LEDGER_HOUR_FIELD] && typeof data[LEDGER_HOUR_FIELD] === 'object' ? data[LEDGER_HOUR_FIELD] : {};
    out.push({ startMs: istBucketStartMs(t, HOUR_MS), value: num(hours[istHourKey(t)]) });
  }
  return out;
}

const sum = (buckets) => buckets.reduce((s, b) => s + b.value, 0);

/**
 * When a rolling window next frees room. At or over `limit`: the first instant the
 * total drops BELOW it, as the oldest buckets leave. Under it: when the oldest counted
 * use leaves. Nothing counted: null — there is nothing to reset, and inventing a time
 * would be a fake number.
 */
function rollingResetAt(buckets, limit, spanMs) {
  let total = sum(buckets);
  if (total <= 0) return null;
  const atLimit = total >= limit;
  for (const b of buckets) {
    if (b.value <= 0) continue;
    total -= b.value;
    if (!atLimit || total < limit) return new Date(b.startMs + spanMs).toISOString();
  }
  return null;
}

function pct(used, cap) {
  if (!(cap > 0)) return 0;
  return Math.min(100, Math.floor((used * 100) / cap));
}

/* ── State ─────────────────────────────────────────────────────────────────── */

/**
 * R1 — every use of one PAPER allowance still counting inside the last `spanDays` IST
 * days, as { n, expiresMs }: when that use stops counting.
 *   - a legacy counter on a day document (pre-FAIR-USE-3 mint, or FAIR-USE-1 grade):
 *     counts until its day leaves the window — exactly as before;
 *   - a GRADED pass: the same;
 *   - an UNGRADED pass < 24 h old: until issuedAt + 24 h (or the window edge, if sooner);
 *   - an ungraded pass >= 24 h old, or a legacy map number: nothing.
 */
function paperUses(days, nowMs, surface, spanDays) {
  const field = PAPER_COUNTER_BY_SURFACE[surface];
  const uses = [];
  for (let k = spanDays - 1; k >= 0; k -= 1) {
    const t = nowMs - k * DAY_MS;
    const data = days.get(istDayKey(t)) || {};
    const leavesWindowMs = istBucketStartMs(t, DAY_MS) + spanDays * DAY_MS;
    const legacy = num(data[field]);
    if (legacy > 0) uses.push({ n: legacy, expiresMs: leavesWindowMs });
    const passes = passesOf(data);
    if (!passes) continue;
    for (const value of Object.values(passes)) {
      const entry = readPassEntry(value);
      if (!entry || entry.legacy || entry.surface !== surface || !passCounts(entry, nowMs)) continue;
      const expiresMs = entry.gradedAtMs !== null
        ? leavesWindowMs
        : Math.min(leavesWindowMs, entry.issuedAtMs + PAPER_PASS_TTL_MS);
      uses.push({ n: 1, expiresMs });
    }
  }
  return uses;
}

/** When a rolling paper allowance next frees room — rollingResetAt's rule, over uses ordered by when each stops counting. */
function paperResetAt(uses, limit) {
  const ordered = [...uses].sort((a, b) => a.expiresMs - b.expiresMs);
  let total = ordered.reduce((s, u) => s + u.n, 0);
  if (total <= 0) return null;
  const atLimit = total >= limit;
  for (const u of ordered) {
    total -= u.n;
    if (!atLimit || total < limit) return new Date(u.expiresMs).toISOString();
  }
  return null;
}

function trialState(days, nowMs, limits) {
  const t = limits.trial;
  const today = days.get(istDayKey(nowMs)) || {};
  const checksUsed = num(today[TRIAL_COUNTER_FIELDS.checks]);
  const chapterTests = paperUses(days, nowMs, SURFACES.CHAPTER_TEST, 1);
  const mocks = paperUses(days, nowMs, SURFACES.FULL_MOCK, WEEK_DAYS);
  const worksheets = paperUses(days, nowMs, SURFACES.WORKSHEET, WEEK_DAYS);
  const used = (uses) => uses.reduce((s, u) => s + u.n, 0);
  const midnight = nextIstMidnightIso(nowMs);
  return {
    checksLeftToday: Math.max(0, t.checksPerDay - checksUsed),
    chapterTestsLeftToday: Math.max(0, t.chapterTestsPerDay - used(chapterTests)),
    mocksLeft: Math.max(0, t.mocksPerWeek - used(mocks)),
    worksheetsLeft: Math.max(0, t.worksheetsPerWeek - used(worksheets)),
    resets: {
      checks: midnight,
      chapterTests: midnight,
      mocks: paperResetAt(mocks, t.mocksPerWeek),
      worksheets: paperResetAt(worksheets, t.worksheetsPerWeek),
    },
    // R3: the limits in force, from env — so no client copy ever hard-codes a number.
    limits: {
      checksPerDay: t.checksPerDay,
      chapterTestsPerDay: t.chapterTestsPerDay,
      mocksPerWeek: t.mocksPerWeek,
      worksheetsPerWeek: t.worksheetsPerWeek,
    },
  };
}

function premiumState(days, nowMs, limits) {
  const p = limits.premium;
  // FAIRUSE-MONTHLY-1: a window whose limit is null is OFF — not enforced, not in the view.
  const fiveOn = typeof p.fiveHourMicroInr === 'number' && p.fiveHourMicroInr > 0;
  const dayOn = typeof p.dayMicroInr === 'number' && p.dayMicroInr > 0;
  const weekOn = typeof p.weekMicroInr === 'number' && p.weekMicroInr > 0;
  const five = fiveOn ? hourBuckets(days, nowMs) : [];
  const week = weekOn ? dayBuckets(days, nowMs, 'costMicroInr') : [];
  // CAP-30DAY: the same day buckets over 30 IST days — only when the window is ON (env set).
  const on = thirtyDayOn(limits);
  const thirty = on ? dayBuckets(days, nowMs, 'costMicroInr', THIRTY_DAYS) : [];
  const dayUsed = num((days.get(istDayKey(nowMs)) || {}).costMicroInr);
  const fiveUsed = sum(five);
  const weekUsed = sum(week);
  const thirtyUsed = sum(thirty);
  const resets = {};
  if (fiveOn) resets.fiveHour = rollingResetAt(five, p.fiveHourMicroInr, FIVE_HOURS * HOUR_MS);
  if (dayOn) resets.day = nextIstMidnightIso(nowMs);
  if (weekOn) resets.week = rollingResetAt(week, p.weekMicroInr, WEEK_DAYS * DAY_MS);
  if (on) resets.thirtyDay = rollingResetAt(thirty, p.thirtyDayMicroInr, THIRTY_DAYS * DAY_MS);
  // Longest window first: when more than one cap is reached, the one reported is the
  // one that actually decides when the student is served again.
  let atCap = null;
  if (on && thirtyUsed >= p.thirtyDayMicroInr) atCap = 'thirtyDay';
  else if (weekOn && weekUsed >= p.weekMicroInr) atCap = 'week';
  else if (dayOn && dayUsed >= p.dayMicroInr) atCap = 'day';
  else if (fiveOn && fiveUsed >= p.fiveHourMicroInr) atCap = 'fiveHour';
  const view = { resets };
  if (fiveOn) view.fiveHourPct = pct(fiveUsed, p.fiveHourMicroInr);
  if (dayOn) view.dayPct = pct(dayUsed, p.dayMicroInr);
  if (weekOn) view.weekPct = pct(weekUsed, p.weekMicroInr);
  // CAP-30DAY: additive and ONLY when ON (an old client ignores it); OFF -> no key at all, so no bar.
  if (on) view.thirtyDayPct = pct(thirtyUsed, p.thirtyDayMicroInr);
  return { view, atCap };
}

/** The trial counters one served grade adds: per QUESTION for a per-question surface, one paper otherwise. */
function trialCommitFor(surface, questionCount) {
  if (PER_QUESTION_SURFACES.has(surface)) return { checks: Math.max(0, Math.floor(questionCount) || 0) };
  if (surface === SURFACES.CHAPTER_TEST) return { chapterTests: 1 };
  if (surface === SURFACES.FULL_MOCK) return { mocks: 1 };
  if (surface === SURFACES.WORKSHEET) return { worksheets: 1 };
  return undefined;
}

const PREMIUM_RULE = Object.freeze({
  fiveHour: 'premium_five_hour',
  day: 'premium_day',
  week: 'premium_week',
  thirtyDay: 'premium_thirty_day',
});

/**
 * The pure decision. `days` is the ledger read (Map dayKey -> data); `limits` came from
 * the environment. Returns { allowed, rule?, status?, body?, commit? } where `commit`
 * is the trial counters to add once the grade is actually served (only ever reached for
 * a refusal when enforcement is dark and the request is served anyway).
 */
function decide({ tier, surface, questionCount, days, nowMs, limits }) {
  if (tier === 'trial') {
    const st = trialState(days, nowMs, limits);
    // A refusal still carries the use it WOULD have spent: while enforcement is dark
    // (U8) the request is served, and a served grade is counted like any other.
    const refuse = (rule, remaining, resetAt) => ({
      allowed: false,
      rule,
      status: 409,
      body: { error: 'trial_limit', remaining, resetAt },
      commit: trialCommitFor(surface, questionCount),
    });
    if (PER_QUESTION_SURFACES.has(surface)) {
      const need = Math.max(0, Math.floor(questionCount) || 0);
      if (need > st.checksLeftToday) return refuse('trial_checks', st.checksLeftToday, st.resets.checks);
      return { allowed: true, commit: { checks: need } };
    }
    if (surface === SURFACES.CHAPTER_TEST) {
      if (st.chapterTestsLeftToday < 1) return refuse('trial_chapter_test', 0, st.resets.chapterTests);
      return { allowed: true, commit: { chapterTests: 1 } };
    }
    if (surface === SURFACES.FULL_MOCK) {
      if (st.mocksLeft < 1) return refuse('trial_full_mock', 0, st.resets.mocks);
      return { allowed: true, commit: { mocks: 1 } };
    }
    if (surface === SURFACES.WORKSHEET) {
      if (st.worksheetsLeft < 1) return refuse('trial_worksheet', 0, st.resets.worksheets);
      return { allowed: true, commit: { worksheets: 1 } };
    }
    return { allowed: true };
  }
  if (tier === 'premium') {
    const ps = premiumState(days, nowMs, limits);
    if (ps.atCap) {
      return {
        allowed: false,
        rule: PREMIUM_RULE[ps.atCap],
        status: 429,
        body: { error: 'usage_limit', window: ps.atCap, resetAt: ps.view.resets[ps.atCap] },
      };
    }
    return { allowed: true };
  }
  return { allowed: true };
}

/* ══════════════════════════════════════════════════════════════════════════
   ALL-AI-METERING-1 · LIMITS FOR THE TUTOR, MORE-LIKE-THIS AND QUESTION DETECTION
   ══════════════════════════════════════════════════════════════════════════

   Every paid call was already COUNTED (usageLedger.cjs binds the verified uid on any
   PAID_ENDPOINTS path), but only the two grading endpoints were ever REFUSED. This block
   adds a decision for three more routes, for a VERIFIED uid only:

     trial    — per IST day: Tutor 15, More-like-this 5, detection 10 (env-tunable:
                FAIR_USE_TRIAL_TUTOR_PER_DAY / _MLT_PER_DAY / _DETECT_PER_DAY). Spent ->
                409 { error: "trial_limit", remaining: 0, resetAt } (next IST midnight).
     premium  — refused EXACTLY when grading would be: premiumState(...).atCap, the same
                429 { error: "usage_limit", window, resetAt }.
     free     — More-like-this and detection need trial or Premium: 402, the entitlement
                gate's own `premium_required` body (entitlement.cjs AI_TIER_GATED_ROUTES).
                The Tutor's free 402 stays entitlement.cjs's GATED_ROUTES, untouched.

   ★ ITS OWN SWITCH. A refusal is sent ONLY when FAIR_USE_ENFORCE_ALL_AI is exactly "1".
     Otherwise the call is served and counted as `fair_use.would_refuse.<rule>` — the same
     dark path grading has. FAIR_USE_ENFORCE still governs grading alone, either way.
   ★ A refused call reaches no model and charges nothing (it is answered before dispatch);
     a trial counter moves only once the call was SERVED (2xx), like grading's.
   ★ NOT HERE: /api/step-solution (Show steps — stored steps are free; never refused by
     this lane), and an admitted anonymous free check (no verified uid, `freeCheck`).
   ★ FAILS OPEN, like everything above: an unknown tier or an unreadable ledger serves.
   The counters live on the SAME ledger day document (usageLedger/{uid}/days/{istDayKey}),
   so DPDP erasure / export reach them with no new location. */

const TUTOR_PATH = '/api/tutor';
// MLT-RETIRE-1: POST /api/more-like-this answers 410 (routes/moreLikeThis.cjs), so it is no longer an
// AI_ROUTES entry — nothing there can be decided, refused or counted. The READ side is kept on purpose:
// the trialMoreLikeThis counter field, the moreLikeThisPerDay limit and GET /api/usage/me's
// moreLikeThisLeftToday stay, so that response is byte-identical and stored day documents still read.
const MORE_LIKE_THIS_PATH = '/api/more-like-this';
const DETECT_QUESTION_PATH = '/api/detect-question';

/** The trial counters this block writes, on the ledger day document (never by usageLedger.cjs). */
const AI_TRIAL_COUNTER_FIELDS = Object.freeze({
  tutor: 'trialTutor',
  moreLikeThis: 'trialMoreLikeThis',
  detect: 'trialDetect',
});

/** Per route: its counter key, its rule suffix, its limit, and whether the free tier is refused. */
const AI_ROUTES = Object.freeze({
  [TUTOR_PATH]: Object.freeze({ key: 'tutor', rule: 'tutor', limit: 'tutorPerDay', freeGated: false }),
  [DETECT_QUESTION_PATH]: Object.freeze({ key: 'detect', rule: 'detect', limit: 'detectPerDay', freeGated: true }),
});

/** Owner ruling (10 Oct): trial per IST day. Code defaults; env overrides. */
const AI_DEFAULT_LIMITS = Object.freeze({
  trialTutorPerDay: 15,
  trialMoreLikeThisPerDay: 5,
  trialDetectPerDay: 10,
});

const AI_LIMIT_ENV = Object.freeze({
  trialTutorPerDay: 'FAIR_USE_TRIAL_TUTOR_PER_DAY',
  trialMoreLikeThisPerDay: 'FAIR_USE_TRIAL_MLT_PER_DAY',
  trialDetectPerDay: 'FAIR_USE_TRIAL_DETECT_PER_DAY',
});

const AI_ENFORCE_ENV = 'FAIR_USE_ENFORCE_ALL_AI';

/** The three trial limits in force, from `env` ONLY. */
function resolveAiLimits(env) {
  const e = env || {};
  const int = (key) => envPositive(e, AI_LIMIT_ENV[key], AI_DEFAULT_LIMITS[key], true);
  return {
    tutorPerDay: int('trialTutorPerDay'),
    moreLikeThisPerDay: int('trialMoreLikeThisPerDay'),
    detectPerDay: int('trialDetectPerDay'),
  };
}

/** Refusals on the three AI routes only when FAIR_USE_ENFORCE_ALL_AI is exactly "1". */
function isAiEnforced(env) {
  return String((env && env[AI_ENFORCE_ENV]) || '').trim() === '1';
}

/** Today's three AI allowances for a trial caller (additive to trialState's view). */
function aiTrialState(days, nowMs, aiLimits) {
  const today = days.get(istDayKey(nowMs)) || {};
  const left = (key, limitKey) => Math.max(0, aiLimits[limitKey] - num(today[AI_TRIAL_COUNTER_FIELDS[key]]));
  const midnight = nextIstMidnightIso(nowMs);
  return {
    tutorLeftToday: left('tutor', 'tutorPerDay'),
    moreLikeThisLeftToday: left('moreLikeThis', 'moreLikeThisPerDay'),
    detectLeftToday: left('detect', 'detectPerDay'),
    resets: { tutor: midnight, moreLikeThis: midnight, detect: midnight },
    limits: {
      tutorPerDay: aiLimits.tutorPerDay,
      moreLikeThisPerDay: aiLimits.moreLikeThisPerDay,
      detectPerDay: aiLimits.detectPerDay,
    },
  };
}

/** GET /api/usage/me: the grading trial view with the three AI allowances ADDED (nothing renamed or removed). */
function withAiTrialState(trial, days, nowMs, env) {
  const ai = aiTrialState(days, nowMs, resolveAiLimits(env));
  return {
    ...trial,
    tutorLeftToday: ai.tutorLeftToday,
    moreLikeThisLeftToday: ai.moreLikeThisLeftToday,
    detectLeftToday: ai.detectLeftToday,
    resets: { ...trial.resets, ...ai.resets },
    limits: { ...trial.limits, ...ai.limits },
  };
}

/**
 * The pure AI decision. `reqPath` is one of AI_ROUTES. Returns { allowed, rule?, status?,
 * body?, commit? } like decide(): `commit` is the trial counter to add once SERVED.
 */
function decideAi({ tier, reqPath, days, nowMs, limits, aiLimits, trialEndsAtMs = null }) {
  const route = AI_ROUTES[reqPath];
  if (!route) return { allowed: true };
  if (tier === 'trial') {
    const st = aiTrialState(days, nowMs, aiLimits);
    const left = st[`${route.key}LeftToday`];
    const commit = { [route.key]: 1 };
    if (left < 1) {
      return {
        allowed: false,
        rule: `trial_${route.rule}`,
        status: 409,
        body: { error: 'trial_limit', remaining: 0, resetAt: st.resets[route.key] },
        commit,
      };
    }
    return { allowed: true, commit };
  }
  if (tier === 'premium') {
    const ps = premiumState(days, nowMs, limits);
    if (ps.atCap) {
      return {
        allowed: false,
        rule: `${PREMIUM_RULE[ps.atCap]}_${route.rule}`,
        status: 429,
        body: { error: 'usage_limit', window: ps.atCap, resetAt: ps.view.resets[ps.atCap] },
      };
    }
    return { allowed: true };
  }
  if (tier === 'free' && route.freeGated) {
    const { AI_TIER_GATED_ROUTES, premiumRequiredBody } = require('./entitlement.cjs');
    return {
      allowed: false,
      rule: `free_${route.rule}`,
      status: 402,
      body: premiumRequiredBody(AI_TIER_GATED_ROUTES[reqPath], { tier: 'free', trialEndsAtMs }),
    };
  }
  return { allowed: true };
}

/* ── The gate ──────────────────────────────────────────────────────────────── */

const SILENT_LOGGER = Object.freeze({ warn() {}, info() {}, log() {}, error() {} });

/** firebase-admin's Firestore + FieldValue, or null — the same resolution usageLedger.cjs uses. */
function defaultResolveFirestore() {
  try {
    const admin = require('firebase-admin');
    if (!admin || !Array.isArray(admin.apps) || admin.apps.length === 0) return null;
    const FieldValue = admin.firestore && admin.firestore.FieldValue;
    if (!FieldValue || typeof FieldValue.increment !== 'function') return null;
    return { db: admin.firestore(), FieldValue };
  } catch {
    return null;
  }
}

/** usageLedger/{uid}/days/{dayKey} — the SAME document METER-1 and FAIR-USE-1 write. */
function ledgerDayRef(db, uid, dayKey) {
  return db.collection(USAGE_LEDGER_COLLECTION).doc(uid).collection(LEDGER_SEGMENTS.days).doc(dayKey);
}

/** A snapshot's data, {} for a missing document. THROWS on something that is not a snapshot (-> fail open). */
function snapshotData(snap) {
  if (!snap || typeof snap.exists === 'undefined') throw new Error('fairUse: no snapshot');
  const data = snap.exists && typeof snap.data === 'function' ? snap.data() : null;
  return data && typeof data === 'object' ? data : {};
}

/**
 * @param deps.adminFirestore   firebase-admin Firestore (tier reads), or null.
 * @param deps.tierOf           (uid, req) => Promise<tier|null> — overrides the tier read (tests).
 * @param deps.ledger           { readDays, recordTrialUse } — defaults to METER-1's ledger.
 * @param deps.verifiedCaller   { resolveVerifiedUid(req) } — for GET /api/usage/me.
 * @param deps.readJson         the RAW readJson (httpUtils) used for the one pre-read.
 * @param deps.resolveFirestore () => ({ db } | null) — the ledger Firestore the F1 mint
 *                              transaction (R2) and the R1 graded mark run on; defaults to
 *                              firebase-admin, the same resolution usageLedger.cjs uses.
 * @param deps.seriesOwnerPaper (uid, surface, paperKey) => Promise<boolean> - FAIRUSE-TS-OWNER-1: true for a live Test Series
 *                              owner on a series paper of that kind (testSeriesChecks.ownerSeriesPaper). Absent -> today's rule.
 * @param deps.sendJson, deps.telemetry, deps.now, deps.env
 */
function createFairUse(deps = {}) {
  const {
    adminFirestore = null,
    telemetry = null,
    sendJson = null,
    verifiedCaller = null,
    now = () => Date.now(),
    env = process.env,
  } = deps;
  const ledger = deps.ledger || createUsageLedger();
  const readJson = deps.readJson || defaultReadJson();
  const resolveFirestore = typeof deps.resolveFirestore === 'function' ? deps.resolveFirestore : defaultResolveFirestore;

  function ledgerDb() {
    try {
      const fs = resolveFirestore();
      return fs && fs.db ? fs.db : null;
    } catch {
      return null;
    }
  }

  /**
   * TOPUP-1 - the ONE place credit is spent. A PREMIUM request that the plan's window would refuse
   * (usage_limit) is served from extra-usage credit instead, when BOTH dark switches are on and the live
   * (unexpired) balance covers the request's estimate. It never runs while the window still has allowance
   * (the caller reaches it only on a refusal), never for trial / free, and fails closed to the normal
   * refusal on any read problem. The request is then marked credit-mode: its ACTUAL metered cost is charged
   * to credit by the ledger, and the window bars are left as they are.
   *
   * ★★ FU-TOPUP-RACE. Admission is `reserveCredit` - a Firestore TRANSACTION that re-reads the balance, refuses
   * when the available credit (balance less the holds of requests already admitted) does not cover this
   * request's estimate (at the model price in force NOW), and otherwise holds the estimate. A plain read
   * followed by a decision (the PR #1086 shape) let two parallel requests both be served on the same credit.
   */
  async function creditServes(uid, tier, decision, activity, questionCount, nowMs) {
    try {
      if (tier !== 'premium' || !decision || decision.allowed) return false;
      if (!decision.body || decision.body.error !== 'usage_limit') return false;
      const credit = require('./usageCredit.cjs');
      if (!credit.isTopupLive(env)) return false;
      const db = ledgerDb();
      if (!db) return false;
      const amountMicroInr = creditEstimateMicroInr(activity, questionCount, nowMs);
      const held = await credit.reserveCredit({ uid, amountMicroInr, nowMs }, { firestore: db });
      if (!held || !held.reserved) {
        emit('fair_use.credit_short');
        return false;
      }
      if (!markCreditMode(held.holdId)) return false;
      emit('fair_use.credit_served');
      return true;
    } catch {
      return false;
    }
  }

  // FAIRUSE-TS-OWNER-1 (Board Pass half): an UNCACHED tier read, asked ONLY when a trial verdict is about to refuse or to
  // draw a spent paper allowance. The silent gate below caches a TRIAL verdict for up to its TTL (a trial is "entitled"),
  // so a student who has just bought the Board Pass could otherwise be refused as a trial for up to a minute.
  let freshTierOf = typeof deps.freshTierOf === 'function' ? deps.freshTierOf : null;
  let tierOf = deps.tierOf;
  // ALL-AI-METERING-1: the whole decision (tier + derived trial end, for the free 402's
  // `trialEndedAt`); null when the tier is injected (tests), which then gives the tier only.
  let tierDecisionOf = null;
  if (typeof tierOf !== 'function') {
    // A SEPARATE, SILENT entitlement gate: same derivation, same positive cache
    // behaviour, but its reads never touch the owner's entitlement counters.
    const { createEntitlementGate } = require('./entitlement.cjs');
    const tiers = createEntitlementGate({ adminFirestore, telemetry: null, sendJson: null, logger: SILENT_LOGGER });
    tierDecisionOf = (uid, req) => tiers.resolve(uid, req);
    tierOf = async (uid, req) => (await tiers.resolve(uid, req)).tier;
    if (!freshTierOf) {
      const fresh = createEntitlementGate({ adminFirestore, telemetry: null, sendJson: null, logger: SILENT_LOGGER, cacheTtlMs: 0 });
      freshTierOf = async (uid, req) => (await fresh.resolve(uid, req)).tier;
    }
  }

  /**
   * FAIRUSE-TS-OWNER-1 (Board Pass half): true ONLY when an uncached read says this uid is PAID Premium now (a Board Pass
   * bought during the trial, or as an upgrade from the Test Series, while the cached verdict still says trial). Any doubt -
   * no reader, a failed / fail-open read, any other tier, the kill switch - is false: the trial verdict stands.
   */
  async function nowPremium(uid, req) {
    if (!freshTierOf || bpFreshTierDisabled(env)) return false;
    try {
      const fresh = await freshTierOf(uid, req);
      if (fresh === 'premium') {
        emit('fair_use.fresh_tier.premium');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  function emit(event) {
    try {
      if (telemetry && typeof telemetry.increment === 'function') telemetry.increment(event, 1);
    } catch {
      /* a counter must never fail a request */
    }
  }

  /**
   * FAIRUSE-TS-OWNER-1 (owner ruling 23 Nov 2026, DECISION_LOG 16): a TRIAL student who OWNS the Test Series is not held to
   * the trial's paper limit on a SERIES paper (a manifest chapter test / full-length test / focus set) - exactly as a
   * non-trial tier is not. `deps.seriesOwnerPaper` is testSeriesChecks.ownerSeriesPaper (index.cjs): manifest paper of that
   * kind + a live Test Series Pack, false on any doubt. Worksheets are never exempt. A failed / thrown read, a missing dep
   * or FAIRUSE_TS_OWNER_EXEMPT_DISABLED (1 / true / on / yes) -> false: today's trial rule, byte for byte.
   */
  const seriesOwnerPaper = typeof deps.seriesOwnerPaper === 'function' ? deps.seriesOwnerPaper : null;
  async function tsOwnerExempt(uid, surface, paperKey) {
    if (!seriesOwnerPaper || tsOwnerExemptDisabled(env)) return false;
    if (surface !== SURFACES.CHAPTER_TEST && surface !== SURFACES.FULL_MOCK) return false;
    if (typeof paperKey !== 'string' || !paperKey) return false;
    try {
      return (await seriesOwnerPaper(uid, surface, paperKey)) === true;
    } catch {
      return false;
    }
  }

  /**
   * TS-FAIRUSE-1: is this grade-worksheet request a live Test Series owner's grade of a series paper? Reads the body through the
   * shared pre-read (never twice) and asks testSeriesChecks.ownerSeriesPaper for each paper kind. False on any doubt.
   */
  /** FM-CUSTOM-1: (uid, kind, worksheetId) -> true for a live pack owner's custom paper (testSeriesChecks.ownerCustomPaper). Absent -> unused. */
  const customOwnerPaper = typeof deps.customOwnerPaper === 'function' ? deps.customOwnerPaper : null;
  async function tsOwnerOnSeriesPaper(uid, req) {
    try {
      const pending = req[BODY_KEY] || readJson(req, GRADE_WORKSHEET_MAX_BYTES);
      pending.catch(() => {});
      req[BODY_KEY] = pending;
      const body = await pending;
      const paperKey = body && typeof body === 'object' ? String(body.worksheetId || '').trim() : '';
      if (!paperKey) return false;
      // FM-CUSTOM-1: a pack-only owner's custom paper is held to the same ceiling as a series paper.
      if (customOwnerPaper && (await customOwnerPaper(uid, SURFACES.FULL_MOCK, paperKey)) === true) return true;
      for (const surface of [SURFACES.CHAPTER_TEST, SURFACES.FULL_MOCK]) {
        if ((await seriesOwnerPaper(uid, surface, paperKey)) === true) return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async function readTier(uid, req) {
    try {
      const tier = await tierOf(uid, req);
      return typeof tier === 'string' ? tier : null;
    } catch {
      return null;
    }
  }

  /**
   * GRADE-SPEED-1 · the tier read, optionally STARTED EARLY. index.cjs calls warmTier() right after the
   * idempotency claim, so this read overlaps the limiter / limits reservation / entitlement reads that
   * must stay strictly in order; tierFor() below then awaits the SAME promise instead of starting a
   * second read. Read-only: no counter, reservation or response. The memo lives only as long as the
   * request object (WeakMap); a request nobody warmed reads exactly as before.
   */
  const warmedTier = new WeakMap();
  function warmTier(verifiedUid, req, reqPath) {
    try {
      const uid = typeof verifiedUid === 'string' ? verifiedUid.trim() : '';
      if (!uid || !req || typeof req !== 'object' || warmedTier.has(req)) return;
      const graded = Object.prototype.hasOwnProperty.call(SURFACES_BY_PATH, reqPath) || Object.prototype.hasOwnProperty.call(AI_ROUTES, reqPath);
      if (!graded) return;
      warmedTier.set(req, { uid, promise: readTier(uid, req) });
    } catch {
      /* a warm-up never fails a request */
    }
  }

  async function tierFor(uid, req) {
    const warm = req && typeof req === 'object' ? warmedTier.get(req) : undefined;
    if (warm && warm.uid === uid) return warm.promise;
    return readTier(uid, req);
  }

  /**
   * FU-GLOBAL-SHED (D58b-4): the tier is now read for EVERY paid class once the day is at 80%, so a busy day
   * would otherwise read one Firestore doc per free-student request (the entitlement gate caches only
   * ENTITLED answers, on purpose - nobody who just paid should wait out a TTL there). A NOT-premium verdict
   * (free or trial) is remembered here for 5 minutes, ONLY for this shed/overflow question, never for
   * entitlement itself. Cost of being wrong: a student who upgrades within 5 minutes of a busy-day refusal
   * is refused for up to 5 more minutes at the SITE-WIDE ceiling; every per-student limit is unaffected.
   * An unknown tier (null) is never cached. Bounded; a hit adds no read.
   */
  const NOT_PREMIUM_TTL_MS = 5 * 60 * 1000;
  const NOT_PREMIUM_MAX = 5000;
  const notPremiumUntil = new Map();

  /** U4: is this VERIFIED caller premium? Asked by index.cjs only when a tier read is needed (>= 80%). */
  async function isPremium(verifiedUid, req) {
    const uid = typeof verifiedUid === 'string' ? verifiedUid.trim() : '';
    if (!uid) return false;
    const nowMs = now();
    const until = notPremiumUntil.get(uid);
    if (until !== undefined) {
      if (until > nowMs) return false;
      notPremiumUntil.delete(uid);
    }
    const tier = await tierFor(uid, req);
    if (tier === 'premium') return true;
    if (tier === 'free' || tier === 'trial') {
      if (notPremiumUntil.size >= NOT_PREMIUM_MAX) notPremiumUntil.delete(notPremiumUntil.keys().next().value);
      notPremiumUntil.set(uid, nowMs + NOT_PREMIUM_TTL_MS);
    }
    return false;
  }

  /**
   * F2: the verified paper pass on this grading request, or null. Absent header -> null
   * silently (every per-question grade, and every pre-FAIR-USE-2 client). A header that
   * does not verify — wrong uid, wrong surface, expired, forged, malformed, secret unset,
   * or (where the body was read) a pass for a DIFFERENT paper — is counted, then ignored.
   */
  function readPaperPass(req, uid, body, nowMs) {
    const token = req && req.headers ? req.headers[PAPER_HEADER] : undefined;
    if (typeof token !== 'string' || !token.trim()) return null;
    const claimed = String((req.headers && req.headers[SURFACE_HEADER]) || '').trim().toLowerCase();
    const pass = verifyPaperPass(token, { uid, surface: claimed, nowMs, secret: paperPassSecret(env) });
    const worksheetId = body && typeof body === 'object' ? String(body.worksheetId || '').trim() : null;
    if (!pass || (worksheetId !== null && pass.paperKey !== worksheetId)) {
      emit('fair_use.paper_pass.rejected');
      return null;
    }
    emit('fair_use.paper_pass.accepted');
    return pass;
  }

  /**
   * The route-boundary check for the two grading endpoints. Call once per POST, after
   * entitlement. Returns true only when it has already answered (enforced refusal).
   */
  async function applyToRequest(req, res, reqPath, verifiedUid, options) {
    // ALL-AI-METERING-1: the Tutor, More-like-this and detection have their own decision.
    if (Object.prototype.hasOwnProperty.call(AI_ROUTES, reqPath)) return applyToAiRequest(req, res, reqPath, verifiedUid, options);
    if (!Object.prototype.hasOwnProperty.call(SURFACES_BY_PATH, reqPath)) return false;
    if (options && options.freeCheck === true) return false;
    const uid = typeof verifiedUid === 'string' ? verifiedUid.trim() : '';
    if (!uid) return false;

    let tier = await tierFor(uid, req);
    // TS-FAIRUSE-1 (owner ruling 26 Nov 2026): a live Test Series owner who is neither trial nor Premium (tier "free" on the gate)
    // is held to the SAME 30-day + day cost windows as a Board Pass holder on a series paper. Their 2 checks per paper are
    // unchanged; this is an additional ceiling. Any doubt (no dep, kill switch, unread body, not an owner) -> uncapped, as before.
    let tsOwnerCapped = false;
    if (tier === 'free' && !tsFairUseCapDisabled(env) && seriesOwnerPaper && reqPath === GRADE_WORKSHEET_PATH) {
      tsOwnerCapped = await tsOwnerOnSeriesPaper(uid, req);
      if (tsOwnerCapped) {
        tier = 'premium';
        emit('fair_use.ts_owner_capped');
      }
    }
    if (tier !== 'trial' && tier !== 'premium') {
      if (tier === null) emit('fair_use.tier_unknown');
      return false;
    }

    let body = null;
    if (tier === 'trial' && reqPath === GRADE_WORKSHEET_PATH) {
      // TS-PACK-1: the entitlement gate may already have read it (preReadGradingBody) - never read the stream twice.
      const pending = req[BODY_KEY] || readJson(req, GRADE_WORKSHEET_MAX_BYTES);
      pending.catch(() => {});
      req[BODY_KEY] = pending;
      try {
        body = await pending;
      } catch {
        // The handler answers its own 400 from the same rejected read. Nothing is graded,
        // so nothing is counted.
        return false;
      }
    }

    const nowMs = now();
    const pass = readPaperPass(req, uid, body, nowMs);
    const surface = resolveSurface(req, reqPath, body, pass);
    emit(`fair_use.surface.${surface}`);

    // F1/F2: a TRIAL paper with a verified pass was already counted when the pass was
    // minted. Grading it (or re-grading it inside the pass's 24 h) spends nothing more.
    // FAIR-USE-3 R1 (P7): this is where a grade lands ON a pass — the first 2xx marks the
    // pass graded, so it keeps counting after its 24 h instead of lapsing.
    if (tier === 'trial' && PAPER_SURFACES.has(surface)) {
      if (res && typeof res.once === 'function') {
        res.once('finish', () => {
          // C9: a 2xx that graded NOTHING (every question couldn't-read / timed out / failed /
          // mismatched / unattempted) does not make the paper allowance count permanently.
          if (res.statusCode >= 200 && res.statusCode < 300 && deliveredAGrade(res)) void trackWrite(markPaperGraded(uid, pass));
        });
      }
      // J1 (D12): what a background job settles at its end instead of this hook.
      setDeferredCommit(res, { uid, tier, surface, pass: pass ? { surface: pass.surface, paperKey: pass.paperKey, issuedAt: pass.issuedAt } : null });
      return false;
    }

    // REVEAL-ANSWER-1 (review nit): the questions this paper will actually grade — a question the student revealed is taken out
    // by the grade route before any model call, so counting it here could refuse a student at the limit for nothing.
    let revealedInBody = 0;
    if (typeof deps.revealedCount === 'function' && reqPath !== CHECK_SOLUTION_PATH) {
      try {
        revealedInBody = Math.max(0, Number(await deps.revealedCount(req, body)) || 0);
      } catch {
        revealedInBody = 0;
      }
    }
    const questionCount = Math.max(0, countQuestions(reqPath, body) - revealedInBody);

    const limitsNow = resolveLimits(env);
    let days;
    try {
      days = await ledger.readDays(uid, windowDayKeysFor(tier, nowMs, limitsNow));
    } catch {
      emit('fair_use.ledger_unreadable');
      days = null;
    }

    let decision;
    if (days) {
      decision = decide({
        tier,
        surface,
        questionCount,
        days,
        nowMs,
        limits: limitsNow,
      });
    } else {
      // Fail OPEN: an unreadable ledger is not a positive read of a spent allowance.
      // The trial use is still recorded, so the count stays honest once reads recover.
      decision = { allowed: true, commit: tier === 'trial' ? trialCommitFor(surface, questionCount) : undefined };
    }

    if (!decision.allowed) {
      // FAIRUSE-TS-OWNER-1: a trial refusal for a student who has just bought the Board Pass is not a refusal.
      if (tier === 'trial' && isEnforced(env) && (await nowPremium(uid, req))) return false;
      if (isEnforced(env)) {
        // TOPUP-1: a Premium request at cap is served from credit when it covers the call.
        if (await creditServes(uid, tier, decision, PER_QUESTION_SURFACES.has(surface) && questionCount <= 1 ? 'answer_check' : 'papers', questionCount, nowMs)) return false;
        emit(`fair_use.refused.${decision.rule}`);
        if (typeof sendJson === 'function') sendJson(res, decision.status, decision.body);
        return true;
      }
      emit(`fair_use.would_refuse.${decision.rule}`);
    }

    if (decision.commit && res && typeof res.once === 'function') {
      const commit = decision.commit;
      // Counted only once the grade was actually SERVED (2xx). A request that failed,
      // or was refused further down, costs the student nothing. C9 (GRADER-CORE-1 PR-3):
      // and a served response charges only the questions it actually GRADED.
      res.once('finish', () => {
        if (!(res.statusCode >= 200 && res.statusCode < 300)) return;
        const spent = servedCommit(commit, chargeableCountOf(res));
        if (spent) ledger.recordTrialUse(uid, spent);
      });
    }
    // J1 (D12): what a background job settles at its end instead of the hook above (a premium
    // caller has no commit: its cost is the meter, carried in the job's own async context).
    setDeferredCommit(res, { uid, tier, surface, commit: decision.commit || null });
    return false;
  }

  /** ALL-AI-METERING-1: { tier, trialEndsAtMs } for a verified uid. Never throws; an unknown tier is null. */
  async function aiTierFor(uid, req) {
    if (tierDecisionOf) {
      try {
        const d = await tierDecisionOf(uid, req);
        const tier = d && typeof d.tier === 'string' ? d.tier : null;
        return { tier, trialEndsAtMs: d && Number.isFinite(d.trialEndsAtMs) ? d.trialEndsAtMs : null };
      } catch {
        return { tier: null, trialEndsAtMs: null };
      }
    }
    return { tier: await tierFor(uid, req), trialEndsAtMs: null };
  }

  /**
   * ALL-AI-METERING-1: add a SERVED AI call to TODAY's ledger day document — the three
   * AI_TRIAL_COUNTER_FIELDS only, with FieldValue.increment (no read, no race). Same
   * contract as usageLedger.recordTrialUse: synchronous, never throws, never awaited by a
   * request; the write is TRACKED so a redeploy's drain waits for it.
   */
  function recordAiTrialUse(uid, counts) {
    try {
      const fs = resolveFirestore();
      if (!fs || !fs.db || !fs.FieldValue || typeof fs.FieldValue.increment !== 'function') {
        emit('fair_use.ai_count_unavailable');
        return null;
      }
      const data = {};
      for (const [key, field] of Object.entries(AI_TRIAL_COUNTER_FIELDS)) {
        const n = Math.floor(Number(counts && counts[key]) || 0);
        if (n > 0) data[field] = fs.FieldValue.increment(n);
      }
      if (Object.keys(data).length === 0) return null;
      const ref = ledgerDayRef(fs.db, uid, istDayKey(now()));
      return trackWrite(Promise.resolve()
        .then(() => ref.set(data, { merge: true }))
        .then(() => true, () => {
          emit('fair_use.ai_count_write_failed');
          return false;
        }));
    } catch {
      emit('fair_use.ai_count_write_failed');
      return null;
    }
  }

  /**
   * ALL-AI-METERING-1: the route-boundary check for /api/tutor and /api/detect-question
   * (/api/more-like-this until MLT-RETIRE-1). Returns true only when FAIR_USE_ENFORCE_ALL_AI=1 and it has
   * already answered (402 / 409 / 429). See the block above AI_ROUTES.
   */
  async function applyToAiRequest(req, res, reqPath, verifiedUid, options) {
    const route = AI_ROUTES[reqPath];
    if (options && options.freeCheck === true) return false;
    const uid = typeof verifiedUid === 'string' ? verifiedUid.trim() : '';
    if (!uid) return false;

    const { tier, trialEndsAtMs } = await aiTierFor(uid, req);
    if (tier === null) {
      emit('fair_use.tier_unknown');
      return false;
    }
    const metered = tier === 'trial' || tier === 'premium';
    if (!metered && !(tier === 'free' && route.freeGated)) return false;

    const nowMs = now();
    let days = new Map();
    let readable = true;
    if (metered) {
      try {
        // A trial allowance is per IST day: today's document is all it needs.
        // TOPUP-1 (owner 22 Oct: the 30-day Premium cap covers EVERY AI feature): a premium read spans 30
        // days when FAIR_USE_PREMIUM_30DAY_INR is set, exactly as the grading path's read does. Before this
        // the AI routes read 7 days, so their 30-day sum could never reach the cap. Unset -> 7 days, as before.
        days = await ledger.readDays(uid, tier === 'trial' ? [istDayKey(nowMs)] : windowDayKeysFor(tier, nowMs, resolveLimits(env)));
      } catch {
        emit('fair_use.ledger_unreadable');
        readable = false;
      }
    }

    const decision = readable
      ? decideAi({ tier, reqPath, days, nowMs, limits: resolveLimits(env), aiLimits: resolveAiLimits(env), trialEndsAtMs })
      // Fail OPEN; the served call is still counted, so the count stays honest.
      : { allowed: true, commit: tier === 'trial' ? { [route.key]: 1 } : undefined };

    if (!decision.allowed) {
      if (isAiEnforced(env)) {
        // TOPUP-1: a Premium request at cap is served from credit when it covers the call.
        const aiActivity = reqPath === '/api/tutor' ? 'tutor_message' : 'question_detection';
        if (await creditServes(uid, tier, decision, aiActivity, 1, nowMs)) return false;
        emit(`fair_use.refused.${decision.rule}`);
        if (typeof sendJson === 'function') sendJson(res, decision.status, decision.body);
        return true;
      }
      emit(`fair_use.would_refuse.${decision.rule}`);
    }

    if (decision.commit && res && typeof res.once === 'function') {
      const commit = decision.commit;
      // Counted only once the call was SERVED (2xx): a failed or refused-downstream call costs nothing.
      res.once('finish', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) recordAiTrialUse(uid, commit);
      });
    }
    return false;
  }

  /**
   * J1 (D12) — settle a background job's DEFERRED commit: exactly what the `finish` hooks above do
   * for a served synchronous grade with `graded` chargeable questions (servedCommit → recordTrialUse;
   * a verified paper pass marked graded when at least one question was). The caller guarantees it
   * runs ONCE per job (grading/jobs.cjs: the transaction that flips the job's `charged` flag).
   * Never throws. Returns what was spent.
   */
  function commitDeferred(deferred, graded) {
    try {
      const d = deferred && typeof deferred === 'object' ? deferred : null;
      const uid = d && typeof d.uid === 'string' ? d.uid.trim() : '';
      if (!uid) return { spent: null, paperGraded: false };
      const n = Math.max(0, Math.floor(Number(graded) || 0));
      const spent = d.commit ? servedCommit(d.commit, n) : null;
      if (spent) ledger.recordTrialUse(uid, spent);
      const paperGraded = Boolean(d.pass && n > 0);
      if (paperGraded) void trackWrite(markPaperGraded(uid, d.pass));
      return { spent, paperGraded };
    } catch {
      emit('fair_use.deferred_commit_failed');
      return { spent: null, paperGraded: false };
    }
  }

  /** U5: GET /api/usage/me — the VERIFIED caller's own allowances. Percentages only, never rupees. */
  async function handleUsageMe(req, res) {
    const uid = await verifiedUidOf(req);
    if (!uid) return sendJson(res, 401, { error: 'sign_in_required' });

    // F5: whether limits are actually refused right now — additive, so the UI stays
    // dark exactly as long as the server does.
    const enforced = isEnforced(env);
    let tier = await tierFor(uid, req);
    if (tier === null) return sendJson(res, 503, { error: 'usage_unavailable' });
    if (tier !== 'trial' && tier !== 'premium') return sendJson(res, 200, { tier, trial: null, premium: null, enforced });

    const nowMs = now();
    const limits = resolveLimits(env);
    let days;
    try {
      days = await ledger.readDays(uid, windowDayKeysFor(tier, nowMs, limits));
    } catch {
      emit('fair_use.ledger_unreadable');
      return sendJson(res, 503, { error: 'usage_unavailable' });
    }
    // FAIRUSE-TS-OWNER-1 (Board Pass half): a trial view with a SPENT paper allowance would draw the paper wall. Before it
    // goes out, an uncached read confirms the student is still on trial; a Board Pass bought moments ago answers as Premium.
    if (tier === 'trial' && enforced && trialPaperSpent(trialState(days, nowMs, limits)) && (await nowPremium(uid, req))) {
      tier = 'premium';
      try {
        days = await ledger.readDays(uid, windowDayKeysFor(tier, nowMs, limits));
      } catch {
        emit('fair_use.ledger_unreadable');
        return sendJson(res, 503, { error: 'usage_unavailable' });
      }
    }
    const body = {
      tier,
      // ALL-AI-METERING-1: + tutor / moreLikeThis / detect counts, resets and limits (additive).
      trial: tier === 'trial' ? withAiTrialState(trialState(days, nowMs, limits), days, nowMs, env) : null,
      premium: tier === 'premium' ? premiumState(days, nowMs, limits).view : null,
      enforced,
    };
    // TOPUP-1 (DARK): an additive `credit` view for Premium, present ONLY when payments AND top-ups are on
    // and something was bought. With either switch unset the body is byte-identical to before.
    if (tier === 'premium') {
      try {
        const credit = require('./usageCredit.cjs');
        const db = credit.isTopupLive(env) ? ledgerDb() : null;
        // The "about N" counts are priced at THIS instant (the model price in force when the student looks).
        const view = db ? credit.creditView(await credit.readCredit(db, uid, nowMs), nowMs) : null;
        if (view) body.credit = view;
      } catch {
        /* a credit read must never fail the usage view */
      }
    }
    return sendJson(res, 200, body);
  }

  async function verifiedUidOf(req) {
    return verifiedCaller && typeof verifiedCaller.resolveVerifiedUid === 'function'
      ? String((await verifiedCaller.resolveVerifiedUid(req)) || '').trim()
      : '';
  }

  /**
   * F1: POST /api/usage/paper { surface, paperKey } — mint (or re-issue) the VERIFIED
   * caller's pass for one paper.
   *
   *   secret unset            -> 503 paper_pass_unavailable (the client grades without
   *                              a pass: per-question counting, and dark refuses nothing)
   *   no verified uid         -> 401 sign_in_required (never a header uid)
   *   not a paper surface / bad paperKey / bad body -> 400 invalid_paper_pass_request
   *   TRIAL, same paperKey minted < 24 h ago -> that SAME pass again; nothing spent
   *   TRIAL, allowance left   -> pass; today's `paperPasses` entry is written, which
   *                              counts for 24 h, and for good once graded (R1)
   *   TRIAL, allowance spent  -> FAIR_USE_ENFORCE=1: 409 trial_limit, nothing written;
   *                              otherwise served + `fair_use.would_refuse.<rule>`, and
   *                              the honest count still moves (U8)
   *   (R2: the read, the decision and the write are ONE Firestore transaction)
   *   premium / free / unknown tier -> pass; nothing spent (premium is metered by cost)
   *   ledger / transaction error -> FAIL OPEN: pass, and the spend is still recorded
   */
  async function handlePaperPass(req, res) {
    const secret = paperPassSecret(env);
    if (!secret) {
      emit('fair_use.paper_pass.unavailable');
      return sendJson(res, 503, { error: 'paper_pass_unavailable' });
    }
    const uid = await verifiedUidOf(req);
    if (!uid) return sendJson(res, 401, { error: 'sign_in_required' });

    let body;
    try {
      body = await readJson(req, PAPER_MINT_MAX_BYTES);
    } catch {
      return sendJson(res, 400, { error: 'invalid_paper_pass_request' });
    }
    const surface = body && typeof body === 'object' && typeof body.surface === 'string'
      ? body.surface.trim().toLowerCase()
      : '';
    const paperKey = body && typeof body === 'object' && typeof body.paperKey === 'string'
      ? body.paperKey.trim()
      : '';
    if (!PAPER_SURFACES.has(surface) || !paperKey || paperKey.length > PAPER_KEY_MAX) {
      return sendJson(res, 400, { error: 'invalid_paper_pass_request' });
    }

    const nowMs = now();
    const issue = (issuedAt, reused) => sendJson(res, 200, {
      token: encodePaperPass(secret, uid, surface, paperKey, issuedAt),
      surface,
      issuedAt: new Date(issuedAt).toISOString(),
      expiresAt: new Date(issuedAt + PAPER_PASS_TTL_MS).toISOString(),
      reused,
    });

    const tier = await tierFor(uid, req);
    if (tier !== 'trial') {
      emit('fair_use.paper_pass.minted');
      return issue(nowMs, false);
    }
    // FAIRUSE-TS-OWNER-1: a trial Test Series owner on a series chapter test / full-length test / focus set is minted as a
    // non-trial tier is - no ledger read, no refusal, nothing spent. Any doubt (read failed, not a series paper) -> below.
    if (await tsOwnerExempt(uid, surface, paperKey)) {
      emit('fair_use.paper_pass.ts_owner');
      emit('fair_use.paper_pass.minted');
      return issue(nowMs, false);
    }

    const passId = paperPassId(surface, paperKey);
    const enforced = isEnforced(env);
    const limits = resolveLimits(env);
    const entry = { issuedAtMs: nowMs, surface };
    const db = ledgerDb();

    /**
     * R2 — the whole mint decision, run INSIDE one transaction: read the window, then
     * reuse / refuse / write today's entry. Pure apart from `tx`, so a transaction retry
     * re-runs it cleanly; telemetry is emitted once, after it settles.
     */
    async function mintBody(tx) {
      const refs = windowDayKeys(nowMs).map((key) => ledgerDayRef(db, uid, key));
      const snaps = typeof tx.getAll === 'function' ? await tx.getAll(...refs) : await Promise.all(refs.map((r) => tx.get(r)));
      const days = new Map();
      windowDayKeys(nowMs).forEach((key, i) => days.set(key, snapshotData(snaps[i])));
      const prior = priorPaperPassIssuedAt(days, passId, nowMs);
      if (prior !== null) return { kind: 'reused', issuedAt: prior };
      const decision = decide({ tier, surface, questionCount: 0, days, nowMs, limits });
      if (!decision.allowed && enforced) return { kind: 'refused', decision };
      tx.set(ledgerDayRef(db, uid, istDayKey(nowMs)), { [PAPER_PASSES_FIELD]: { [passId]: entry } }, { merge: true });
      return { kind: 'minted', wouldRefuse: decision.allowed ? null : decision.rule };
    }

    let outcome = null;
    if (db && typeof db.runTransaction === 'function') {
      try {
        // MUTATION FU3-MUT-2 target ("mint without the transaction" -> the race tests go RED).
        outcome = await db.runTransaction((tx) => mintBody(tx));
      } catch {
        outcome = null;
      }
    }

    if (outcome && outcome.kind === 'reused') {
      emit('fair_use.paper_pass.reused');
      return issue(outcome.issuedAt, true);
    }
    if (outcome && outcome.kind === 'refused') {
      // FAIRUSE-TS-OWNER-1: a Board Pass bought moments ago is minted as Premium (the refusal wrote nothing).
      if (await nowPremium(uid, req)) {
        emit('fair_use.paper_pass.minted');
        return issue(nowMs, false);
      }
      emit(`fair_use.refused.${outcome.decision.rule}`);
      return sendJson(res, outcome.decision.status, outcome.decision.body);
    }
    if (outcome) {
      if (outcome.wouldRefuse) emit(`fair_use.would_refuse.${outcome.wouldRefuse}`);
      emit('fair_use.paper_pass.minted');
      return issue(nowMs, false);
    }

    // FAIL OPEN — exactly today's (FAIR-USE-2) behaviour on a Firestore error: the ledger
    // could not be read, so nothing is refused; the pass is issued and the spend is still
    // recorded (one plain merge, outside any transaction). A write that fails too is
    // counted, and the pass is STILL issued — the graded mark records it if it is graded.
    emit('fair_use.ledger_unreadable');
    let recorded = false;
    try {
      if (db) {
        await ledgerDayRef(db, uid, istDayKey(nowMs)).set({ [PAPER_PASSES_FIELD]: { [passId]: entry } }, { merge: true });
        recorded = true;
      }
    } catch {
      recorded = false;
    }
    if (!recorded) emit('fair_use.paper_pass.record_failed');
    emit('fair_use.paper_pass.minted');
    return issue(nowMs, false);
  }

  /**
   * R1 (P7) — a 2xx grade landed on this VERIFIED trial pass: mark it graded, so it keeps
   * counting after its 24 h. One transaction on the pass's own day document:
   *   current entry, not yet graded -> gradedAtMs added (issuedAtMs / surface kept)
   *   already graded                 -> nothing (the FIRST grade is the one recorded)
   *   legacy number                  -> nothing: its mint bumped the counter, which still
   *                                     counts it; rewriting it would count it twice
   *   no entry (its mint's record failed) -> the whole entry, graded: a graded paper counts
   * Fire-and-forget from the response's `finish`: never awaited by a request, never rejects.
   * Both callers TRACK it (usageLedger.trackWrite), so a redeploy's drain waits for it to land.
   */
  async function markPaperGraded(uid, pass) {
    try {
      // FAIRUSE-TS-OWNER-1: a Test Series owner's series paper is never written to the trial ledger (its mint wrote nothing
      // either), so grading it does not spend the trial's paper allowance - as for a non-trial tier.
      if (pass && (await tsOwnerExempt(uid, pass.surface, pass.paperKey))) {
        emit('fair_use.paper_pass.graded_ts_owner');
        return 'ts_owner';
      }
      const db = ledgerDb();
      if (!db || typeof db.runTransaction !== 'function' || !pass) throw new Error('fairUse: ledger unavailable');
      const passId = paperPassId(pass.surface, pass.paperKey);
      const ref = ledgerDayRef(db, uid, istDayKey(pass.issuedAt));
      const gradedAtMs = now();
      const result = await db.runTransaction(async (tx) => {
        const data = snapshotData(await tx.get(ref));
        const passes = passesOf(data);
        const entry = readPassEntry(passes ? passes[passId] : undefined);
        if (entry && entry.legacy) return 'legacy';
        if (entry && entry.gradedAtMs !== null) return 'already';
        const issuedAtMs = entry ? entry.issuedAtMs : pass.issuedAt;
        tx.set(ref, { [PAPER_PASSES_FIELD]: { [passId]: { issuedAtMs, surface: pass.surface, gradedAtMs } } }, { merge: true });
        return 'graded';
      });
      emit(`fair_use.paper_pass.graded_${result}`);
      return result;
    } catch {
      emit('fair_use.paper_pass.graded_record_failed');
      return null;
    }
  }

  return { applyToRequest, handleUsageMe, handlePaperPass, isPremium, markPaperGraded, commitDeferred, warmTier };
}

/* ══════════════════════════════════════════════════════════════════════════
   LOW-END-1 R4 · IDEMPOTENT GRADING — a retried check is never graded or charged twice
   ══════════════════════════════════════════════════════════════════════════

   The client (src/ai/gradingTransport.ts) sends ONE `Idempotency-Key` per check attempt
   and the SAME key on every retry of it. For a VERIFIED uid on a grading endpoint:

     · same uid + same endpoint + same key within 24 h, result stored -> the stored
       status and body are returned, byte-for-byte. Nothing is graded, and nothing is
       charged: the replay is answered BEFORE the limiter, entitlement and fair use, so
       no allowance, cap or ledger hook ever sees it.
     · IN FLIGHT (the lost-reply case: the client gave up at 90 s and retried while the
       first attempt is still grading) -> a transactional PENDING marker. Exactly one
       request can create it (runTransaction re-runs on a concurrent write), so exactly
       one grades. A duplicate that finds it waits, re-reading every second, up to 75 s
       (inside the client's 90 s), and returns the first result the moment it is stored.
       Still grading at 75 s -> 503 `grading_in_progress`, which the client retries with
       the same key. A marker older than 5 min is a dead attempt and may be re-claimed.
     · STORED ONLY WHEN THE RESPONSE WAS SERVED: a 2xx. Any other status (a refusal, a 4xx,
       a 500, a 503) releases the marker: not stored, not charged, and a retry grades
       afresh. The body is captured when the handler calls res.end(), so a reply the
       network then loses is still stored.
       ★ GRADER-CORE-1 PR-3 (C9): STORED DOES NOT IMPLY CHARGED. A served 2xx charges only
       the questions it actually GRADED (applyToRequest's `finish` hooks read the handler's
       chargeable count) — a 2xx carrying nothing graded (couldn't read, timed out, failed,
       an answer that does not match, unattempted, or `{ ok:false }`) is stored AND costs
       nothing. Because a replay is answered here, before fair use, the stored result is
       never charged again either way: charged once for what was graded, or never.
     · No key, a malformed key, no verified uid (the free check, anonymous callers), a
       non-grading path or no Firestore -> null: the request runs EXACTLY as before.
       A Firestore error fails OPEN to that same path (no worse than before this lane).

   WHERE: gradingResults/{uid}/attempts/{sha256(path|key)} — uid-scoped, so DPDP erasure
   and export reach it (mapped in src/services/studentDataMap.ts). Each record carries
   `expiresAtMs` (checked by the read path ITSELF) and `expiresAt` (a Date, for a Firestore
   TTL policy to delete the document; enabling that policy is a platform action, not code).
*/

/** R3: the request header (Node lower-cases header names). */
const IDEMPOTENCY_HEADER = 'idempotency-key';
/** A UUID, or any similar opaque token: 16-64 of [A-Za-z0-9-]. Anything else is ignored. */
const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9-]{16,64}$/;
const GRADING_RESULTS_COLLECTION = 'gradingResults';
const GRADING_RESULTS_SEGMENTS = Object.freeze({ attempts: 'attempts' });
const IDEMPOTENT_PATHS = new Set([CHECK_SOLUTION_PATH, GRADE_WORKSHEET_PATH]);
/** R4: a stored result is returned for 24 h from the first attempt. */
const IDEMPOTENCY_TTL_MS = 24 * HOUR_MS;
/** A pending marker older than this belongs to an attempt that died; it may be re-claimed. */
const IDEMPOTENCY_PENDING_STALE_MS = 5 * 60 * 1000;
/** How long a duplicate waits for the first attempt — under the client's 90 s timeout. */
const IDEMPOTENCY_WAIT_MS = 75 * 1000;
/**
 * GRADE-SPEED-1 S3 (resolves FU-IDEMPOTENCY-WAIT-75-VS-80): /api/check-solution grades exactly ONE question, whose
 * server deadline is now up to 110 s (SINGLE_GRADE_DEADLINE_MS; clamp 112 s) and whose client budget is 118 s
 * (gradingTransport.ts GRADING_SINGLE_TIMEOUT_MS). A concurrent duplicate must be able to outwait the in-flight
 * grade yet still answer BEFORE the client gives up: 105 s < 118 s. /api/grade-worksheet keeps 75 s: it carries
 * papers (client budget 90 s, server deadline 80 s) and the 1-question Quick Practice batch shares the number.
 */
const IDEMPOTENCY_WAIT_SINGLE_MS = 105 * 1000;
const IDEMPOTENCY_POLL_MS = 1000;
/** Firestore's document cap is 1 MiB; a larger body is served but not stored. */
const IDEMPOTENCY_MAX_BODY_BYTES = 900 * 1024;
/** The 503 a duplicate gets when the first attempt is still grading at the end of its wait. */
const GRADING_IN_PROGRESS_BODY = Object.freeze({
  ok: false,
  code: 'grading_in_progress',
  error: 'Your answer is still being graded. Please wait a moment and try again.',
});

/** The idempotency key on this request: a valid string, null (absent) or false (malformed). */
function idempotencyKeyOf(req) {
  const raw = req && req.headers ? req.headers[IDEMPOTENCY_HEADER] : undefined;
  if (raw === undefined || raw === null) return null;
  const key = String(Array.isArray(raw) ? raw[0] : raw).trim();
  if (!key) return null;
  return IDEMPOTENCY_KEY_RE.test(key) ? key : false;
}

/** The document id: the key never sits in a path as itself, and the endpoint is part of it. */
function idempotencyAttemptId(reqPath, key) {
  return crypto.createHash('sha256').update(`${reqPath}|${key}`).digest('hex').slice(0, 40);
}

/**
 * What a stored record means at `nowMs`:
 *   'done'    — a live stored result (replay it)
 *   'pending' — a live, fresh marker (another attempt is grading: wait)
 *   'free'    — absent, expired, stale or malformed (this request may claim it)
 * ★ The expiry is checked HERE, on every read — never left to a TTL policy firing.
 */
function classifyIdempotencyRecord(data, nowMs, staleMs = IDEMPOTENCY_PENDING_STALE_MS) {
  if (!data || typeof data !== 'object') return 'free';
  const expiresAtMs = Number(data.expiresAtMs);
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs) return 'free';
  if (data.state === 'done' && Number.isInteger(data.status) && typeof data.body === 'string') return 'done';
  if (data.state === 'pending') {
    const claimedAtMs = Number(data.claimedAtMs);
    return Number.isFinite(claimedAtMs) && nowMs - claimedAtMs < staleMs ? 'pending' : 'free';
  }
  return 'free';
}

/**
 * @param deps.resolveFirestore () => ({ db } | null) — defaults to firebase-admin.
 * @param deps.corsOrigin       the Access-Control-Allow-Origin a replay carries (as sendJson's).
 * @param deps.telemetry, deps.now, deps.sleep, deps.waitMs, deps.pollMs, deps.staleMs
 */
function createGradingIdempotency(deps = {}) {
  const {
    telemetry = null,
    corsOrigin = '*',
    now = () => Date.now(),
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    waitMs = IDEMPOTENCY_WAIT_MS,
    // GRADE-SPEED-1 S3: the wait for /api/check-solution. An injected `waitMs` (a test) governs both paths.
    singleWaitMs = deps.waitMs !== undefined ? deps.waitMs : IDEMPOTENCY_WAIT_SINGLE_MS,
    pollMs = IDEMPOTENCY_POLL_MS,
    staleMs = IDEMPOTENCY_PENDING_STALE_MS,
  } = deps;
  const resolveFirestore = typeof deps.resolveFirestore === 'function' ? deps.resolveFirestore : defaultResolveFirestore;

  function emit(event) {
    try {
      if (telemetry && typeof telemetry.increment === 'function') telemetry.increment(event, 1);
    } catch {
      /* a counter must never fail a request */
    }
  }

  function database() {
    try {
      const fs = resolveFirestore();
      return fs && fs.db ? fs.db : null;
    } catch {
      return null;
    }
  }

  /** One transaction: replay a stored result, report a live marker, or claim the record. */
  function claimOrRead(db, ref, claimId) {
    return db.runTransaction(async (tx) => {
      const nowMs = now();
      const snap = await tx.get(ref);
      const data = snap && snap.exists && typeof snap.data === 'function' ? snap.data() : null;
      const kind = classifyIdempotencyRecord(data, nowMs, staleMs);
      if (kind === 'done') return { kind: 'replay', status: data.status, body: data.body };
      if (kind === 'pending') return { kind: 'wait' };
      const expiresAtMs = nowMs + IDEMPOTENCY_TTL_MS;
      tx.set(ref, { state: 'pending', claimId, claimedAtMs: nowMs, expiresAtMs, expiresAt: new Date(expiresAtMs) });
      return { kind: 'claimed' };
    });
  }

  /** Store a served (2xx) result, or release this attempt's marker. Never rejects. */
  async function settle(db, ref, claimId, status, body) {
    const served = status >= 200 && status < 300 && typeof body === 'string';
    const storable = served && Buffer.byteLength(body, 'utf8') <= IDEMPOTENCY_MAX_BODY_BYTES;
    if (served && !storable) emit('idempotency.too_large');
    try {
      const outcome = await db.runTransaction(async (tx) => {
        const nowMs = now();
        const snap = await tx.get(ref);
        const data = snap && snap.exists && typeof snap.data === 'function' ? snap.data() : null;
        // A result already stands (a stale-marker re-claim that finished first): keep it.
        if (classifyIdempotencyRecord(data, nowMs, staleMs) === 'done') return 'kept';
        const mine = !!data && data.claimId === claimId;
        if (storable) {
          const expiresAtMs = mine && Number.isFinite(Number(data.expiresAtMs))
            ? Number(data.expiresAtMs)
            : nowMs + IDEMPOTENCY_TTL_MS;
          // GRADING-JOBS-1 J1 (D10): a 202 that started a background job is stored here like any
          // 2xx (so a retried submit replays the same jobId), and the JOB written onto this same
          // record by this same claim is carried over — never wiped by the store. A record with no
          // `job` (every synchronous grade) is written exactly as before.
          const job = mine && data.job && typeof data.job === 'object' ? data.job : null;
          // GRADE-SPEED-1: keep the claim's start time on the finished record (never overwrite it) so the
          // duration completedAtMs - claimedAtMs is recoverable. Absent when the record is not ours.
          const claimedAtMs = mine && Number.isFinite(Number(data.claimedAtMs)) ? Number(data.claimedAtMs) : null;
          tx.set(ref, { state: 'done', claimId, status, body, ...(claimedAtMs !== null ? { claimedAtMs } : {}), completedAtMs: nowMs, expiresAtMs, expiresAt: new Date(expiresAtMs), ...(job ? { job } : {}) });
          return 'stored';
        }
        if (mine) {
          tx.delete(ref);
          return 'released';
        }
        return 'kept';
      });
      emit(`idempotency.${outcome}`);
    } catch {
      emit('idempotency.settle_failed');
    }
  }

  /** Capture what the handler sends; settle once, when it sends it (or when it never does). */
  function attach(res, db, ref, claimId) {
    let settled = false;
    const end = res.end;
    res.end = function idempotentEnd(chunk) {
      if (!settled) {
        settled = true;
        let body = null;
        if (typeof chunk === 'string') body = chunk;
        else if (Buffer.isBuffer(chunk)) body = chunk.toString('utf8');
        void settle(db, ref, claimId, Number(res.statusCode) || 0, body);
      }
      return end.apply(this, arguments);
    };
    if (typeof res.once === 'function') {
      res.once('close', () => {
        if (settled) return;
        settled = true;
        void settle(db, ref, claimId, 0, null); // the handler never answered: release
      });
    }
  }

  /**
   * The route-boundary step. Call once per POST, after the uid is verified and BEFORE the
   * limiter / entitlement / fair use. Returns:
   *   null                         — not idempotent: run the request exactly as before
   *   { replay: { status, body } } — answer with replay() and stop
   *   { busy: true }               — answer GRADING_IN_PROGRESS_BODY (503) and stop
   *   { claimed: true }            — this request grades; its response has been hooked
   */
  async function begin(req, res, reqPath, verifiedUid) {
    if (!IDEMPOTENT_PATHS.has(reqPath)) return null;
    const key = idempotencyKeyOf(req);
    if (key === null) return null;
    if (key === false) {
      emit('idempotency.key_invalid');
      return null;
    }
    const uid = typeof verifiedUid === 'string' ? verifiedUid.trim() : '';
    if (!uid) {
      emit('idempotency.no_uid');
      return null;
    }
    const db = database();
    if (!db) {
      emit('idempotency.unavailable');
      return null;
    }
    const ref = db
      .collection(GRADING_RESULTS_COLLECTION)
      .doc(uid)
      .collection(GRADING_RESULTS_SEGMENTS.attempts)
      .doc(idempotencyAttemptId(reqPath, key));
    const claimId = crypto.randomUUID();
    const deadline = now() + (reqPath === CHECK_SOLUTION_PATH ? singleWaitMs : waitMs);
    let waited = false;
    for (;;) {
      let step;
      try {
        step = await claimOrRead(db, ref, claimId);
      } catch {
        emit('idempotency.error');
        return null; // fail open: no worse than before this lane
      }
      if (step.kind === 'replay') {
        emit(waited ? 'idempotency.replay_after_wait' : 'idempotency.replay');
        return { replay: { status: step.status, body: step.body } };
      }
      if (step.kind === 'claimed') {
        emit('idempotency.claimed');
        attach(res, db, ref, claimId);
        // J1 (D10): the only requests that may become a background job (gradingAttemptOf).
        try {
          Object.defineProperty(req, GRADING_ATTEMPT, {
            value: Object.freeze({ uid, attemptId: idempotencyAttemptId(reqPath, key), path: reqPath, claimId }),
            enumerable: false, configurable: true,
          });
        } catch { /* a frozen test double: it simply never becomes a job */ }
        return { claimed: true };
      }
      waited = true;
      if (now() >= deadline) {
        emit('idempotency.busy');
        return { busy: true };
      }
      await sleep(pollMs);
    }
  }

  /** Send a stored result exactly as it was first sent (sendJson's headers, the same bytes). */
  function replay(res, stored) {
    res.writeHead(stored.status, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': corsOrigin,
      'Idempotent-Replayed': 'true',
    });
    res.end(stored.body);
  }

  return { begin, replay };
}

module.exports = {
  createFairUse,
  cachedReadJson,
  preReadGradingBody,
  decide,
  resolveSurface,
  verifyPaperPass,
  encodePaperPass,
  signPaperPass,
  paperPassId,
  countQuestions,
  resolveLimits,
  isEnforced,
  tsOwnerExemptDisabled,
  TS_OWNER_EXEMPT_DISABLED_ENV,
  TS_FAIRUSE_CAP_DISABLED_ENV,
  tsFairUseCapDisabled,
  bpFreshTierDisabled,
  BP_FRESH_TIER_DISABLED_ENV,
  trialState,
  premiumState,
  windowDayKeys,
  windowDayKeysFor,
  THIRTY_DAYS,
  readPassEntry,
  SURFACES,
  SURFACE_HEADER,
  FALLBACK_SURFACE,
  DEFAULT_LIMITS,
  LIMIT_ENV,
  ENFORCE_ENV,
  CHECK_SOLUTION_PATH,
  GRADE_WORKSHEET_PATH,
  GRADE_WORKSHEET_MAX_BYTES,
  USAGE_ME_PATH,
  USAGE_PAPER_PATH,
  PAPER_HEADER,
  PAPER_SECRET_ENV,
  PAPER_PASS_TTL_MS,
  PAPER_PASSES_FIELD,
  createGradingIdempotency,
  gradingAttemptOf,
  deferredCommitOf,
  setDeferredCommit,
  DEFERRED_COMMIT,
  GRADING_ATTEMPT,
  IDEMPOTENCY_MAX_BODY_BYTES,
  classifyIdempotencyRecord,
  idempotencyKeyOf,
  idempotencyAttemptId,
  IDEMPOTENCY_HEADER,
  IDEMPOTENCY_TTL_MS,
  IDEMPOTENCY_PENDING_STALE_MS,
  IDEMPOTENCY_WAIT_MS,
  IDEMPOTENCY_WAIT_SINGLE_MS,
  GRADING_RESULTS_COLLECTION,
  GRADING_RESULTS_SEGMENTS,
  GRADING_IN_PROGRESS_BODY,
  // ALL-AI-METERING-1
  decideAi,
  resolveAiLimits,
  isAiEnforced,
  aiTrialState,
  withAiTrialState,
  AI_ROUTES,
  AI_TRIAL_COUNTER_FIELDS,
  AI_DEFAULT_LIMITS,
  AI_LIMIT_ENV,
  AI_ENFORCE_ENV,
  TUTOR_PATH,
  MORE_LIKE_THIS_PATH,
  DETECT_QUESTION_PATH,
};
