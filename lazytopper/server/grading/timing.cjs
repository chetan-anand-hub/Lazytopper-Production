'use strict';
// server/grading/timing.cjs — THE GRADING TIME BUDGET (GRADER-CORE-1 PR-3, C8).
//
// WHY. Before PR-3 every grading call inherited GEMINI_TIMEOUT_MS (55 s code default; the
// owner's Railway stopgap sets 80 s) PER HTTP ATTEMPT, a timeout was never retried, and the
// parse-miss retry was a second full attempt. A 10-question paper was ONE call that took
// 61–66 s and timed out at 55 s on every run; at 80 s the server's worst case (attempt +
// retry) was ~160 s, past the client's per-attempt budget of 90 s
// (src/ai/gradingTransport.ts `GRADING_TIMEOUT_MS = 90_000`, which the client then RE-SENDS
// on 502/503/504, up to 2 times).
//
// WHAT. Grading is now INDEPENDENT of GEMINI_TIMEOUT_MS (controller decision D15): one
// request deadline, measured from handler entry BEFORE the body is read, and a first-attempt
// cap per chunk. Every grading model call passes an explicit per-call timeout and the
// absolute deadline (services/geminiClient.cjs clamps each HTTP attempt, its 429 back-off and
// its proxy hop to it), and the core races every call against the same deadline, so the
// server answers by the deadline whatever GEMINI_TIMEOUT_MS is (unset, 55000 or 80000).
// GEMINI_TIMEOUT_MS still governs every NON-grading call (detect, the tutor, step solution,
// more-like-this, diagrams, the warm pool) as before — an emergency override we keep.
//
//   GRADING_DEADLINE_MS       request budget, code default 80 000, clamped to [20 000, 80 000]
//                             (controller decision D43): the value that served the owner's
//                             27-question paper live in 61–75 s. 80 s plus the response stays
//                             under the client's 90 s per attempt, and the client re-sends only
//                             at 90 s — after this request has answered and its 2xx is stored
//                             for the idempotent replay. (A CONCURRENT duplicate press waits at
//                             most 75 s for the in-flight one — FU-IDEMPOTENCY-WAIT-75-VS-80; GRADE-SPEED-1 re-sized the
//                             /api/check-solution wait to 105 s for its 118 s client budget.)
//   GRADING_SINGLE_CALL_MAX   (D43, HYBRID) a paper of at most 10 questions is graded in ONE
//                             call, as PR-2 shipped (live: controller papers p50/p95 42.8/52.2 s,
//                             no timeouts) — chunking a small paper re-sends the whole document
//                             and the rulebook per chunk and roughly doubles its cost and
//                             thinking without cutting its latency. A larger paper is chunked
//                             (≤ 3 questions per chunk, in parallel), so a slow part costs only
//                             its own questions ("not graded") instead of the whole paper.
//                             Two questions printed with the SAME number never share a call, so
//                             such a paper splits at the duplicate even when small.
//   GRADING_CHUNK_TIMEOUT_MS  first attempt of a MULTI-question chunk, code default 45 000,
//                             clamped to [10 000, deadline]. A one-question chunk's first
//                             attempt gets the whole remaining budget instead: its retry is
//                             the same size, so cutting it early cannot make it faster.
//   GRADING_CACHE_BUDGET_MS   the scheme-first solution-cache pre-phase, code default 10 000,
//                             clamped to [0, 20 000], from handler entry. A cache generation
//                             still running then is abandoned FOR THIS REQUEST (it finishes in
//                             the background and fills the cache for the next one); the
//                             question is graded without a stored scheme, as with no cache.
// Anything unfinished at the deadline is "not graded" for THAT question (honest pending, never
// charged — C9) inside an HTTP 200, never a 502/503/504 the client would re-send.

const DEFAULT_GRADING_DEADLINE_MS = 80000;
const MIN_GRADING_DEADLINE_MS = 20000;
const MAX_GRADING_DEADLINE_MS = 80000;
// GRADE-SPEED-1 S3 (owner ruling 22 Nov 2026, "single-question checks may wait up to ~110 s"): a
// request that grades exactly ONE question synchronously has its OWN, longer deadline. Everything
// else (multi-question sync papers, jobs) keeps the numbers above, number for number.
//   SINGLE_GRADE_DEADLINE_MS   env, code default 110 000, clamped to [the request deadline, 112 000].
//                              Setting it to 80 000 restores today's behaviour exactly.
//   Why 112 s at most: Vercel's CDN waits up to 120 s for the first byte of an external origin
//   (vercel.json rewrites /api/* to Railway), the client's per-attempt budget for these calls is
//   118 s (src/ai/gradingTransport.ts GRADING_SINGLE_TIMEOUT_MS), and the response needs a margin.
const DEFAULT_SINGLE_QUESTION_DEADLINE_MS = 110000;
const MAX_SINGLE_QUESTION_DEADLINE_MS = 112000;
const DEFAULT_GRADING_CHUNK_TIMEOUT_MS = 45000;
const MIN_GRADING_CHUNK_TIMEOUT_MS = 10000;
const DEFAULT_GRADING_CACHE_BUDGET_MS = 10000;
const MAX_GRADING_CACHE_BUDGET_MS = 20000;
// Kept back from the deadline for post-processing and serialising the response.
const GRADING_MARGIN_MS = 2000;
// A retry with less time left than this cannot usefully finish (single-question p50 ≈ 14 s).
const GRADING_MIN_RETRY_MS = 10000;
// C8: a CHUNKED paper is graded in chunks of at most this many questions, in parallel.
const MAX_CHUNK_QUESTIONS = 3;
// D43 (hybrid): a paper of at most this many questions is graded in ONE call (no chunks).
const SINGLE_CALL_MAX_QUESTIONS = 10;
// The client's per-attempt budget, for the worst-case arithmetic below (read-only mirror of
// src/ai/gradingTransport.ts; the client is Controller B's file).
const CLIENT_PER_ATTEMPT_BUDGET_MS = 90000;
// GRADE-SPEED-1 S3: the client's per-attempt budget for a ONE-question grade (read-only mirror of
// src/ai/gradingTransport.ts GRADING_SINGLE_TIMEOUT_MS). Must stay above MAX_SINGLE_QUESTION_DEADLINE_MS
// plus pre-handler time (p50 1.8 s) and the response.
const CLIENT_SINGLE_QUESTION_BUDGET_MS = 118000;

/* ── GRADING-JOBS-1 J1 (owner ruling 7) · THE BACKGROUND-JOB BUDGET ──────────────────────────
   A grading JOB (POST /api/grade-worksheet with `Prefer: respond-async`, behind GRADING_JOBS) holds
   no web request open, so none of the request numbers above apply to it. It has its OWN budget,
   deliberately NOT read from the environment and NOT passed through normaliseTiming (whose deadline
   clamp is 80 000): the synchronous path's timing above is unchanged, number for number.
     JOB_WALL_MS          180 000 — from the moment the job starts RUNNING (queue time excluded). A
                          question unfinished then is "not graded" (timeout) and never charged.
     JOB_PER_CALL_MS      120 000 — every model call's cap (first attempt AND retry, except the J3 abort retry below). Above the
                          highest grading call ever observed: 77.1 s server time for a 4-question
                          single-call paper (OR-LIVE TRUNK-FINAL on e2c5bb46, WAVE_STATE_A15 l.295) and
                          67 s for the slowest 8-question chunk (HOTFIX-2 run b, review §3.4 —
                          agent-reported). No 45 s first-attempt kill: a killed chunk throws its work away.
     JOB_CHUNK_QUESTIONS  8 — a cost choice, not a timeout choice (review §7: ~₹29–33 for a 38-Q paper
                          at 8–10 per chunk vs ~₹51 at 3 — agent-reported); rows still arrive per chunk.
     JOB_HEARTBEAT_MS     10 000 — a live job writes heartbeatAtMs at least this often.
     JOB_STALE_MS         30 000 — a queued/running job whose heartbeat is older is INTERRUPTED (decided
                          on read: a restart or redeploy killed the process that ran it). */
const JOB_WALL_MS = 180000;
const JOB_PER_CALL_MS = 120000;
const JOB_CHUNK_QUESTIONS = 8;
/* J3 round 6 (FU-GRADING-ABORTS; cofounder ruling "split retry on the extended budget"): a job chunk
   whose FIRST call is aborted is split, as before, into one-question calls (attempt 2), and those calls
   get this larger budget: a per-call cap of JOB_ABORT_RETRY_PER_CALL_MS inside a job wall of
   JOB_ABORT_RETRY_WALL_MS (from the same start). Every chunk that did not abort keeps the J1 numbers
   above exactly (same request, same timing). Measured: #1009. */
const JOB_ABORT_RETRY_PER_CALL_MS = 180000;
const JOB_ABORT_RETRY_WALL_MS = 270000;
/* LONG-PAPER-TIME-1 (12 Dec 2026) — a job question must not end "not marked in time" while the client is still polling.
   Long-sheet eval (gemini-3.8-flash, 16 job runs, ~90 grading calls): a call's time is ~4 s + its GENERATED tokens (thinking +
   output) at 130–200 tok/s; the prompt (18–28k tokens for 6–21 pages) adds only that intercept. A 6-question chunk on a long
   sheet generates 5–18k tokens (25–118 s) and in 6 of 16 runs one chunk ran into the 120 s cap; its one-question split calls
   then took 13–115 s each (one question alone: 15.6k thinking tokens, 115 s). Before this, a split call that ran into ITS cap
   ended the question "not marked in time" (Class 12 Q29: 139 s, job at 268 s) — while the client polls for 20 minutes
   (src/ai/gradingJobs.ts MAX_POLL_WINDOW_MS) and a job holds no web request (no proxy or Railway request limit applies).
     JOB_RESCUE_PER_CALL_MS   180 000 — the cap of ONE rescue call (attempt 3): above the slowest one-question call measured
                              (115 s) with room, as the abort retry's 180 s.
     JOB_RESCUE_WALL_MS       450 000 — from the same start. A question still without a grade after its retry gets ONE more
                              one-question call if it can start with at least GRADING_MIN_RETRY_MS before it. Worst case:
                              locate 15 s + first call 120 s + abort retry ≤ 135 s (inside 270 s) + rescue ≤ 180 s. The
                              heartbeat keeps the job live meanwhile; a job whose calls finish in time never reaches it.
   (A thinking cap on the retry was measured and dropped: with thinkingBudget 8192 a one-question retry still thought 15,583
   tokens — gemini-3.8-flash does not hold to it — so it bounds nothing and would only change the retry's request.) */
/*   JOB_RESCUE_MAX_IN_FLIGHT 3 — at most this many rescue calls of ONE job at once (each re-sends the whole document), so
                              a 5xx storm never fans out into N parallel full-document calls. */
const JOB_RESCUE_PER_CALL_MS = 180000;
const JOB_RESCUE_MAX_IN_FLIGHT = 3;
const JOB_RESCUE_WALL_MS = 450000;
/* LOCATE-FIRST-1 (owner, 25 Nov 2026): the cap of the ONE locate call (locate.cjs) made before grading a one-document
   paper — measured 2.8–6 s with no thinking (one 20 s outlier in 20 runs). A locate that has not answered by then is
   abandoned and the paper is graded exactly as before (fail-open). Not env-driven. */
const LOCATE_TIMEOUT_MS = 15000;
/* Review S3: on the SYNCHRONOUS path the locate call never delays grading past the scheme pre-phase window: its cap is
   min(LOCATE_TIMEOUT_MS, max(time left in the pre-phase window, LOCATE_SYNC_MIN_MS)). A background job keeps 15 s. */
const LOCATE_SYNC_MIN_MS = 6000;
const JOB_HEARTBEAT_MS = 10000;
const JOB_STALE_MS = 30000;

/** The job budget the grading core takes as `jobTiming` (a fresh object; never env-driven). */
function jobTiming() {
  return { wallMs: JOB_WALL_MS, perCallMs: JOB_PER_CALL_MS, chunkQuestions: JOB_CHUNK_QUESTIONS,
    abortRetry: { perCallMs: JOB_ABORT_RETRY_PER_CALL_MS, wallMs: JOB_ABORT_RETRY_WALL_MS },
    // LONG-PAPER-TIME-1: absent (an eval/test plan built without it) → no rescue call, exactly as before.
    rescue: { perCallMs: JOB_RESCUE_PER_CALL_MS, wallMs: JOB_RESCUE_WALL_MS, maxInFlight: JOB_RESCUE_MAX_IN_FLIGHT } };
}

function clampInt(raw, lo, hi, dflt) {
  if (raw === null || raw === undefined || String(raw).trim() === '') return dflt;
  const n = Number(raw);
  if (!Number.isFinite(n)) return dflt;
  return Math.min(hi, Math.max(lo, Math.floor(n)));
}

/** The grading time budget from explicit values (deps / env strings), with the clamps above. */
function normaliseTiming({ deadlineMs, chunkTimeoutMs, cacheBudgetMs } = {}) {
  const deadline = clampInt(deadlineMs, MIN_GRADING_DEADLINE_MS, MAX_GRADING_DEADLINE_MS, DEFAULT_GRADING_DEADLINE_MS);
  const chunk = clampInt(chunkTimeoutMs, MIN_GRADING_CHUNK_TIMEOUT_MS, deadline, Math.min(DEFAULT_GRADING_CHUNK_TIMEOUT_MS, deadline));
  const cache = clampInt(cacheBudgetMs, 0, MAX_GRADING_CACHE_BUDGET_MS, DEFAULT_GRADING_CACHE_BUDGET_MS);
  return { deadlineMs: deadline, chunkTimeoutMs: chunk, cacheBudgetMs: cache, singleCallMaxQuestions: SINGLE_CALL_MAX_QUESTIONS };
}

/**
 * GRADE-SPEED-1 S3: the request deadline for a ONE-question synchronous grade. `deadlineMs` is the
 * (already clamped) ordinary request deadline: the single-question deadline is never below it, so a
 * deployment that lowers GRADING_DEADLINE_MS is never made SLOWER for one question than for ten.
 * Pure: separate from normaliseTiming so that function's shape is unchanged.
 */
function resolveSingleQuestionDeadlineMs(raw, deadlineMs = DEFAULT_GRADING_DEADLINE_MS) {
  const floor = Number.isFinite(deadlineMs) ? deadlineMs : DEFAULT_GRADING_DEADLINE_MS;
  return clampInt(raw, floor, MAX_SINGLE_QUESTION_DEADLINE_MS, Math.max(floor, DEFAULT_SINGLE_QUESTION_DEADLINE_MS));
}

/**
 * The request deadline that applies to THIS request: the single-question deadline for a
 * synchronous request of exactly one question, otherwise the ordinary one. A background job has its
 * own wall (jobTiming) and never asks.
 */
function requestDeadlineMs(timing, questionCount) {
  const t = timing || {};
  const base = Number.isFinite(t.deadlineMs) ? t.deadlineMs : DEFAULT_GRADING_DEADLINE_MS;
  if (questionCount === 1 && Number.isFinite(t.singleDeadlineMs)) return Math.max(base, t.singleDeadlineMs);
  return base;
}

/** Read the grading time budget from the environment. Never reads GEMINI_TIMEOUT_MS (D15). */
function resolveGradingTiming(env = process.env) {
  return normaliseTiming({
    deadlineMs: env.GRADING_DEADLINE_MS,
    chunkTimeoutMs: env.GRADING_CHUNK_TIMEOUT_MS,
    cacheBudgetMs: env.GRADING_CACHE_BUDGET_MS,
  });
}

/**
 * The server's worst case for one grading request, in ms from handler entry: every model
 * attempt ends by (deadline − margin) and the response follows. It does not depend on
 * GEMINI_TIMEOUT_MS — that is the point (the argument is accepted only so a test can show it).
 */
function serverWorstCaseMs(timing /* , geminiTimeoutMs */) {
  const t = normaliseTiming(timing || {});
  return t.deadlineMs;
}

/** A provider error that is worth ONE retry inside the budget: a timeout, a 5xx ("overloaded"
 *  included), a 429 the client's own back-off could not clear, or a network failure with no
 *  status. Never another 4xx (a bad request stays bad). */
function isRetryableError(err) {
  const status = Number(err && (err.status || err.statusCode));
  if (!Number.isFinite(status) || status === 0) return true;
  return status === 429 || status >= 500;
}

/** A timeout (the per-call abort, the deadline, or the core's own race). */
function isTimeoutError(err) {
  if (!err) return false;
  if (err.gradingDeadline === true || err.timedOut === true) return true;
  const status = Number(err.status || err.statusCode);
  return status === 504 || /timed out/i.test(String(err.message || ''));
}

module.exports = {
  DEFAULT_GRADING_DEADLINE_MS,
  MIN_GRADING_DEADLINE_MS,
  MAX_GRADING_DEADLINE_MS,
  DEFAULT_SINGLE_QUESTION_DEADLINE_MS,
  MAX_SINGLE_QUESTION_DEADLINE_MS,
  DEFAULT_GRADING_CHUNK_TIMEOUT_MS,
  MIN_GRADING_CHUNK_TIMEOUT_MS,
  DEFAULT_GRADING_CACHE_BUDGET_MS,
  MAX_GRADING_CACHE_BUDGET_MS,
  GRADING_MARGIN_MS,
  GRADING_MIN_RETRY_MS,
  MAX_CHUNK_QUESTIONS,
  SINGLE_CALL_MAX_QUESTIONS,
  CLIENT_PER_ATTEMPT_BUDGET_MS,
  CLIENT_SINGLE_QUESTION_BUDGET_MS,
  JOB_WALL_MS,
  JOB_PER_CALL_MS,
  JOB_CHUNK_QUESTIONS,
  JOB_ABORT_RETRY_PER_CALL_MS,
  JOB_ABORT_RETRY_WALL_MS,
  JOB_RESCUE_PER_CALL_MS,
  JOB_RESCUE_MAX_IN_FLIGHT,
  JOB_RESCUE_WALL_MS,
  JOB_HEARTBEAT_MS,
  JOB_STALE_MS,
  LOCATE_TIMEOUT_MS,
  LOCATE_SYNC_MIN_MS,
  jobTiming,
  normaliseTiming,
  resolveGradingTiming,
  resolveSingleQuestionDeadlineMs,
  requestDeadlineMs,
  serverWorstCaseMs,
  isRetryableError,
  isTimeoutError,
};
