/**
 * geminiClient.cjs — the single gateway every server-side Gemini call goes through.
 *
 * TOKEN TELEMETRY (added by PR-H1 — PURELY ADDITIVE)
 * --------------------------------------------------
 * Every cost figure the pricing decision rests on used to be an ESTIMATE derived
 * from prompt structure. Gemini returns `usageMetadata` on every non-streaming
 * response, so this file now turns that estimate into a MEASUREMENT.
 *
 * Four hard rules govern the instrumentation. Each is pinned by a test in
 * `geminiClient.test.cjs`:
 *
 *  1. REQUEST BEHAVIOUR IS UNCHANGED. Nothing here touches the outgoing body, the
 *     URL, the retry policy, the fallback ladder, or the return value of
 *     `callGemini`. `buildBody` reads a closed set of `config` keys, so the new
 *     `config.callClass` hint can never reach the wire.
 *  2. A TELEMETRY FAILURE MUST NEVER FAIL A GEMINI CALL. The whole emission path
 *     sits inside one try/catch that swallows everything. A student losing their
 *     graded answer because a counter threw would be a far worse bug than having
 *     no cost data at all.
 *  3. NO PROMPT OR RESPONSE CONTENT IS EVER RECORDED. `buildTokenTelemetryRecord`
 *     copies an EXPLICIT allowlist of numeric fields plus the model name and a
 *     call-class label from a closed set. It is never handed `finalContents`, the
 *     candidate text, or the raw response — see the call site, which passes only
 *     `data.usageMetadata`.
 *  4. THE CALL-CLASS LABELS MATCH THE RATE LIMITER'S. `vision` / `tutor` /
 *     `practice` are the exact strings `rateLimiter.cjs` keys its
 *     `rate_limit.call.<class>` counters on, so the two datasets join on class:
 *     "how many calls" (rate limiter) against "how many tokens per call" (here).
 */

/* ─────────────────────────────────────────────────────────────────────────────
   CALL-CLASS LABELS — must stay identical to the VALUES of rateLimiter.cjs's
   PAID_ENDPOINTS, or the two datasets stop joining. `geminiClient.test.cjs`
   requires that module and asserts the two vocabularies are equal, so drift
   turns the suite red rather than silently splitting the cost data.

   The rate limiter classifies by REQUEST PATH; it sits in the request pipeline
   and has `reqPath` in hand. This gateway does not: `callGemini(model, contents,
   config)` carries no route information. So the class is resolved in two steps:

     1. `config.callClass`, when a caller supplies it. Explicit always wins, and
        this is the path route modules should migrate to.
     2. otherwise, the nearest ROUTE-HANDLER FUNCTION on a stack captured at
        entry, mapped 1:1 onto PAID_ENDPOINTS.

   ★ WHY FUNCTION NAMES AND NOT FILE NAMES. The first draft of this mapped
   MODULES, which is wrong and wrong in the direction that corrupts the number
   this instrumentation exists to produce. `routes/checkSolution.cjs` contains
   THREE endpoints and they are NOT one class on trunk:

       handleCheckSolution   (:311)  -> /api/check-solution   -> vision
       handleDetectQuestion  (:585)  -> /api/detect-question  -> practice
       gradeStructuredSet    (:1006) -> /api/grade-worksheet  -> vision

   detect-question is deliberately NOT vision: rateLimiter.cjs re-classified it
   because it runs at thinkingBudget 0 for roughly a tenth of a grading call's
   cost, and one advertised "solution check" fires detect-question AND
   check-solution. A module-level map would have charged every detect call to
   `vision`, inflating measured cost-per-vision-call and deflating
   cost-per-practice-call — in the exact pricing input this lane was built to
   measure. File-level granularity was simply too coarse for the question.

   ★ WHY SOME SHARED FUNCTIONS ARE DELIBERATELY ABSENT. `generateModelSolution`
   and `getOrCreateModelSolution` (stepSolution.cjs) are called from
   /api/step-solution, from the grader's scheme-first hook, and from the admin
   regenerate path — their class depends on their CALLER. Mapping them would
   pin one class onto three. They are left out so the scan walks PAST them to the
   route handler that actually owns the request. Do not add them.

   Anything else — the warm question pool, the grader eval harness, the offline
   backfill scripts — is labelled `unclassified` rather than guessed at. Those
   calls are real spend but they are not request-scoped, so the rate limiter has
   no class for them and inventing one would produce a column joining to nothing.
   `unclassified` is also the honest failure mode if a stack is ever unreadable:
   an unattributed call costs the analysis one row, a MISattributed one corrupts
   two classes at once.
   ──────────────────────────────────────────────────────────────────────────── */
// 2026-10-11 HARDEN-1 PR-2: 'visual' removed with /api/generate-diagram + /api/generate-visual
// (D8/D75) — it was the rate limiter's class for those two routes only.
const CALL_CLASSES = Object.freeze(['vision', 'tutor', 'practice']);
const UNCLASSIFIED_CALL_CLASS = 'unclassified';

const CALL_CLASS_BY_HANDLER = Object.freeze({
  // routes/checkSolution.cjs — three endpoints, two classes.
  handleCheckSolution: 'vision',
  handleGradeWorksheet: 'vision',
  gradeStructuredSet: 'vision', // handleGradeWorksheet's only delegate
  handleDetectQuestion: 'practice',
  // routes/tutor.cjs
  handleTutorRequest: 'tutor',
  // routes/stepSolution.cjs (MLT-RETIRE-1: handleMoreLikeThis gone — /api/more-like-this answers 410)
  handleStepSolution: 'practice',
});

/* ─────────────────────────────────────────────────────────────────────────────
   WORKLOAD CLASSES — a SECOND, ORTHOGONAL dimension (TELEMETRY-1).

   ★★ WHY THIS IS NOT A WIDENING OF `CALL_CLASSES`. The obvious implementation —
   add `grade-single`, `warm-pool` etc. to CALL_CLASSES — is WRONG, and wrong in a
   way that destroys an existing guarantee. `CALL_CLASSES` is pinned by
   `geminiClient.test.cjs` to be EXACTLY the set of values in rateLimiter.cjs's
   PAID_ENDPOINTS, because the two datasets are meant to JOIN on that segment:
   "how many calls" (rate limiter) against "how many tokens per call" (here).
   Widening it turns that anti-drift test red and silently splits the cost data.

   So the two questions get two axes, and both survive:

     callClass      — WHICH BILLING BUCKET does this consume? Follows the CALLER,
                      joins to the rate limiter. Unchanged by this lane.
     workloadClass  — WHAT DID THE MODEL ACTUALLY DO? Follows the FUNCTION.

   ★ THE DIVERGENCE IS DELIBERATE AND IS THE WHOLE POINT. `generateModelSolution`
   (stepSolution.cjs) is deliberately ABSENT from CALL_CLASS_BY_HANDLER because its
   BUCKET depends on who asked — /api/step-solution, the grader's scheme-first
   hook, or the admin regenerate path. Its WORKLOAD does not: it is a step-solution
   generation whoever asked for it, and charging it to `grade-single` because a
   grade happened to trigger it would corrupt the exact per-grade thinking figure
   this lane exists to produce. It is therefore mapped HERE and not there.

   ★ THE THREE checkSolution ENDPOINTS ARE TAGGED AT THEIR CALL SITES, not mapped
   here, and that omission is load-bearing. `handleCheckSolution` also appears on
   the stack of the scheme-first model-solution generation it triggers; a handler
   entry for it would relabel that generation as a grade. Explicit
   `config.workloadClass` at the three call sites cannot make that mistake, and it
   means a dropped tag falls to `unclassified` (visible) rather than to a
   plausible-but-wrong neighbour (invisible).
   ──────────────────────────────────────────────────────────────────────────── */
const WORKLOAD_CLASSES = Object.freeze([
  'grade-single',
  'grade-batch',
  'worksheet',
  'detect-question',
  'tutor',
  'step-solution',
  'more-like-this',
  'warm-pool',
  // C12-GRADER-CONSENSUS-1: the extra grading of a Class 12 4/5-marker (grading/c12Consensus.cjs) — its own label so its cost is
  // visible apart from the grade it checks (token telemetry and the global aiCostDaily ledger split by this axis).
  'grade-consensus',
]);
const UNCLASSIFIED_WORKLOAD = 'unclassified';

const WORKLOAD_BY_HANDLER = Object.freeze({
  // routes/tutor.cjs
  handleTutorRequest: 'tutor',
  // MLT-RETIRE-1: handleMoreLikeThis removed with the route. 'more-like-this' stays in
  // WORKLOAD_CLASSES so stored telemetry rows that carry it remain a member of the closed set.
  // routes/stepSolution.cjs — mapped by FUNCTION, see the note above. Innermost
  // frame wins, so this beats whichever route handler is further out.
  generateModelSolution: 'step-solution',
  handleStepSolution: 'step-solution',
  // services/warmQuestionPool.cjs
  //
  // ★ HOW A PRE-WARM IS DISTINGUISHED FROM A STUDENT-TRIGGERED CALL: by
  // CONSTRUCTION, not by heuristic. `generateVariants` has exactly one caller
  // (`warmOne`), which has exactly one caller (`runWarmPool`), which is reachable
  // from exactly three places, ALL in index.cjs: the startup pre-warm timer, the
  // recurring top-up interval, and POST /api/admin/warm-question-pool. There is no
  // student-reachable path into it, so a frame naming `generateVariants` is a
  // warm-pool call and cannot be anything else.
  //
  // ⚠ WHAT IT STILL CANNOT TELL YOU: which of those THREE triggers fired. They
  // differ only by which index.cjs timer or handler invoked `runWarmPool`, and a
  // setTimeout/setInterval callback leaves no frame to stitch to its scheduler.
  // Separating them needs a tag passed from index.cjs — owned by WARM-GATE-1 this
  // wave. See [FU-TELEMETRY1-WARM-TRIGGER-UNSPLIT].
  generateVariants: 'warm-pool',
});

/**
 * Marks band for a graded question.
 *
 * ★ ONE BAND PER MARK VALUE — deliberately NOT the product's coarse
 * "1"/"23"/"5"/"4" buckets, which FUSE 2- and 3-mark questions (CLAUDE.md §7).
 * A budget banded on a fused 2-and-3 bucket is banded on a number that describes
 * neither.
 *
 * ★ RETURNS null, NEVER 0 OR A DEFAULT, when marks are unknown. Absence is the
 * honest answer and it is what keeps a fabricated band out of a budgeting input.
 */
function toMarksBand(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  const m = Math.floor(n);
  if (m > 5) return '6+';
  return String(m);
}

function classifyWorkload(config, callerStack) {
  const explicit =
    config && typeof config.workloadClass === 'string' ? config.workloadClass.trim() : '';
  if (explicit && WORKLOAD_CLASSES.includes(explicit)) return explicit;

  // Innermost frame first, so the NEAREST mapped function wins — that is what puts
  // `generateModelSolution` ahead of the route handler that triggered it.
  const frames = String(callerStack || '').split('\n');
  const handlers = Object.keys(WORKLOAD_BY_HANDLER);
  for (const frame of frames) {
    for (const handler of handlers) {
      const at = frame.indexOf(handler);
      if (at === -1) continue;
      const before = at === 0 ? '' : frame[at - 1];
      const after = frame[at + handler.length] || '';
      if (/[A-Za-z0-9_$]/.test(before) || /[A-Za-z0-9_$]/.test(after)) continue;
      return WORKLOAD_BY_HANDLER[handler];
    }
  }
  return UNCLASSIFIED_WORKLOAD;
}

// Keep the last N records so per-call granularity (model, latency, retry) survives
// beyond the aggregate counters. Bounded so a long-lived process cannot grow it
// without limit; records hold only numbers and labels, never text.
const TOKEN_TELEMETRY_RING_LIMIT = 200;


// Captured synchronously at the top of callGemini. Node stitches `await` chains
// into the trace, so a handler several awaits above still appears as
// "at async handleX".
//
// The default Error.stackTraceLimit is 10. MEASURED, not assumed: the deepest
// live chain today (handleStepSolution -> getOrCreateModelSolution ->
// generateModelSolution -> the index.cjs wrapper -> here) puts the handler at
// roughly frame 4, so 10 is currently SUFFICIENT and this raise is HEADROOM, not
// a fix. It is kept because truncation drops the outermost frames — the handler
// is the last thing to survive — so one extra layer of indirection between a
// route and this gateway would silently start costing classified rows. The
// accompanying test pads the chain until the default limit really does lose the
// handler, so the raise is pinned rather than decorative.
//
// The limit is restored immediately. Never throws — an unreadable stack degrades
// to `unclassified`.
//
// ★ VERIFIED LIMIT (measured, not assumed): stitching happens across `await`.
// The live callers all use `const x = await f()`, which stitches. A bare
// tail-call (`return f()`, no await) leaves no frame to stitch and hides the
// callers above it — the call then reads `unclassified`, never a WRONG class.
// Both shapes are pinned by tests. If a route ever needs to be certain, it
// should pass `config.callClass` rather than rely on the stack.
const STACK_FRAMES_TO_CAPTURE = 40;

function captureCallerStack() {
  const previousLimit = Error.stackTraceLimit;
  try {
    Error.stackTraceLimit = STACK_FRAMES_TO_CAPTURE;
    const holder = {};
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(holder, captureCallerStack);
      return String(holder.stack || '');
    }
    return String(new Error().stack || '');
  } catch {
    return '';
  } finally {
    Error.stackTraceLimit = previousLimit;
  }
}

function classifyCall(config, callerStack) {
  const explicit =
    config && typeof config.callClass === 'string' ? config.callClass.trim() : '';
  if (explicit && CALL_CLASSES.includes(explicit)) return explicit;

  // Innermost frame first, so the NEAREST route handler wins. A frame reads
  // "    at async handleStepSolution (/app/.../stepSolution.cjs:514:9)", so the
  // handler name is matched on a word boundary to keep a longer identifier that
  // merely contains it from matching.
  const frames = String(callerStack || '').split('\n');
  const handlers = Object.keys(CALL_CLASS_BY_HANDLER);
  for (const frame of frames) {
    for (const handler of handlers) {
      const at = frame.indexOf(handler);
      if (at === -1) continue;
      const before = at === 0 ? '' : frame[at - 1];
      const after = frame[at + handler.length] || '';
      if (/[A-Za-z0-9_$]/.test(before) || /[A-Za-z0-9_$]/.test(after)) continue;
      return CALL_CLASS_BY_HANDLER[handler];
    }
  }
  return UNCLASSIFIED_CALL_CLASS;
}

function toCount(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

// The model id is the ONE free-text field in a record, so it is clamped to the
// character class and length a model id actually uses (`gemini-2.5-flash` and
// friends). Defence in depth: even a caller that passed student text as the model
// argument could not turn that field into a content channel.
const MODEL_LABEL_MAX_LENGTH = 64;

function sanitiseModelLabel(value) {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, MODEL_LABEL_MAX_LENGTH);
}

/**
 * Build the telemetry record.
 *
 * ★ THIS IS THE CONTENT FIREWALL. Every field below is either a number read from
 * an EXPLICITLY NAMED key of `usageMetadata`, the model name, or a label from a
 * closed set. There is no spread, no Object.assign, no key iteration — so a field
 * Google adds to `usageMetadata` tomorrow cannot appear here, and neither the
 * prompt nor the response is in scope at this point in the code.
 */
function buildTokenTelemetryRecord(input) {
  const usage =
    input && input.usageMetadata && typeof input.usageMetadata === 'object'
      ? input.usageMetadata
      : {};
  const attempts = toCount(input && input.attempts) || 1;
  // ★ ABSENT, NOT ZERO. `marksBand` is omitted from the record entirely when the
  // call site had no marks in hand. A `marksBand: 0` (or '0', or 'unknown') would
  // become a band in every downstream aggregate and would look exactly like a
  // measurement — the failure mode this lane's whole brief is written against.
  const marksBand = toMarksBand(input && input.marks);
  const record = {
    model: sanitiseModelLabel(input && input.model),
    callClass:
      input && CALL_CLASSES.includes(input.callClass)
        ? input.callClass
        : UNCLASSIFIED_CALL_CLASS,
    // The workload axis. Same closed-set discipline as callClass: an unrecognised
    // label degrades to `unclassified` rather than becoming a new column.
    workloadClass:
      input && WORKLOAD_CLASSES.includes(input.workloadClass)
        ? input.workloadClass
        : UNCLASSIFIED_WORKLOAD,
    promptTokenCount: toCount(usage.promptTokenCount),
    candidatesTokenCount: toCount(usage.candidatesTokenCount),
    // The critical one: thinking bills at OUTPUT rates, and it is invisible in
    // every estimate derived from prompt structure.
    thoughtsTokenCount: toCount(usage.thoughtsTokenCount),
    // METER-AUDIT-1: the share of the prompt served from the provider's cache (a number from a
    // NAMED key, like the three above). The ledger prices it at the cached-input rate.
    cachedContentTokenCount: toCount(usage.cachedContentTokenCount),
    totalTokenCount: toCount(usage.totalTokenCount),
    latencyMs: toCount(input && input.latencyMs),
    attempts,
    retry: attempts > 1,
    usedFallback: Boolean(input && input.usedFallback),
  };
  if (marksBand !== null) record.marksBand = marksBand;
  // UPLOAD-READ-1 PR-A2 (D136 b): present ONLY when the usage numbers are an ESTIMATE (a stream that carried
  // no usageMetadata). Absent on every measured record, so nothing existing changes shape.
  if (input && input.estimated === true) record.estimated = true;
  return record;
}

/** A rough per-attachment prompt cost (a PDF / image part has no countable text). Deliberately a round
 *  number, flagged as an estimate wherever it is used. */
const ESTIMATED_TOKENS_PER_INLINE_PART = 1000;

/**
 * UPLOAD-READ-1 PR-A2 (D136 b) · an HONEST ESTIMATE of a call's token usage, for a STREAMED reply whose
 * stream carried no `usageMetadata` (e.g. one stopped at its deadline before the final chunk). A gap is
 * not acceptable for a metered AI call; a flagged estimate is. input = prompt text chars / 4 plus a
 * fixed cost per inline PDF/image part; output = the received chars / 4; thinking = 0 (the detect call
 * disables it). Never used when real usageMetadata is present.
 */
function estimateStreamUsage(contents, outputText) {
  let promptChars = 0;
  let inlineParts = 0;
  for (const c of Array.isArray(contents) ? contents : []) {
    for (const p of c && Array.isArray(c.parts) ? c.parts : []) {
      if (p && typeof p.text === 'string') promptChars += p.text.length;
      else if (p && (p.inlineData || p.inline_data)) inlineParts += 1;
    }
  }
  const promptTokenCount = Math.ceil(promptChars / 4) + inlineParts * ESTIMATED_TOKENS_PER_INLINE_PART;
  const candidatesTokenCount = Math.ceil(String(outputText || '').length / 4);
  return {
    promptTokenCount,
    candidatesTokenCount,
    thoughtsTokenCount: 0,
    totalTokenCount: promptTokenCount + candidatesTokenCount,
  };
}

/**
 * UPLOAD-READ-1 PR-A2 · the streaming URL for a `…:generateContent` URL. Only reached when a caller opts
 * in with `config.streamDeadlineMs`; every other call keeps its URL byte-identical.
 */
function toStreamUrl(url) {
  return String(url).replace(/:generateContent$/, ':streamGenerateContent') + '?alt=sse';
}

/**
 * UPLOAD-READ-1 PR-A2 · read a Gemini `alt=sse` response body to its end, or to `deadlineMs`, whichever
 * comes first, and return what arrived. Text parts are concatenated in order; the LAST `usageMetadata`
 * and the last `finishReason` seen are kept (usage is cumulative per chunk, so the last chunk is the
 * best count even on a stream that was stopped early). At the deadline the reader is cancelled (the
 * connection is released) and `deadlineHit` is true. A malformed chunk is skipped, never thrown on.
 * An abort of the surrounding request (the attempt timeout) rejects out of `reader.read()` and is the
 * caller's to map, exactly as for a non-streaming call.
 *
 * @returns {Promise<{ text: string, usageMetadata: object|null, finishReason: string|null, deadlineHit: boolean }>}
 */
async function readGeminiSseUntilDeadline(body, deadlineMs) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let text = '';
  let usageMetadata = null;
  let finishReason = null;
  let deadlineHit = false;
  const timer = setTimeout(() => {
    deadlineHit = true;
    // Resolves the pending read() with done:true; never throws into this timer.
    reader.cancel().catch(() => {});
  }, deadlineMs);
  const take = (line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) return;
    const jsonStr = trimmed.slice(5).trim();
    if (!jsonStr || jsonStr === '[DONE]') return;
    let chunk;
    try {
      chunk = JSON.parse(jsonStr);
    } catch {
      return; // a malformed chunk is skipped
    }
    const cand = chunk && chunk.candidates && chunk.candidates[0];
    const parts = cand && cand.content && Array.isArray(cand.content.parts) ? cand.content.parts : [];
    for (const part of parts) {
      if (part && part.text) text += String(part.text);
    }
    if (cand && cand.finishReason) finishReason = String(cand.finishReason);
    if (chunk && chunk.usageMetadata && typeof chunk.usageMetadata === 'object') usageMetadata = chunk.usageMetadata;
  };
  try {
    while (true) {
      let chunk;
      try {
        chunk = await reader.read();
      } catch (err) {
        // The surrounding request was ABORTED mid-stream (the attempt timeout). If text already arrived it
        // is NOT thrown away: it is returned as a deadline read, so a slow start can never cost the student
        // the questions that were already read. With no text, the error propagates as a timeout, as before.
        if (err && err.name === 'AbortError' && text) {
          deadlineHit = true;
          break;
        }
        throw err;
      }
      const { done, value } = chunk;
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) take(line);
    }
    // A final line with no trailing newline (a stream that ends mid-event, or a deadline cancel).
    if (buffer) take(buffer);
  } finally {
    clearTimeout(timer);
    try { reader.releaseLock(); } catch { /* ignore */ }
  }
  return { text, usageMetadata, finishReason, deadlineHit };
}

function createGeminiClient(cfg) {
  const {
    GEMINI_API_KEY,
    HAS_REPLIT_PROXY,
    REPLIT_GEMINI_BASE_URL,
    REPLIT_GEMINI_API_KEY,
    DIRECT_GEMINI_API_KEY,
    GEMINI_TUTOR_MODEL,
    GEMINI_TIMEOUT_MS,
  } = cfg;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /* ──────────────────────────────────────────────────────────────────────────
     Token telemetry sink.

     `cfg.telemetry` is honoured when supplied (tests inject a recorder; the
     rate limiter takes its sink the same way). Otherwise the real
     `server/telemetry.cjs` is required LAZILY, once, inside a try/catch — the
     gateway is imported by vitest and by offline scripts as well as by the
     server, and a resolution failure in any of those must degrade to "no
     telemetry", never to a broken Gemini client.
     ────────────────────────────────────────────────────────────────────────── */
  let telemetrySink = cfg && cfg.telemetry ? cfg.telemetry : undefined;
  let telemetryResolved = telemetrySink !== undefined;

  function resolveTelemetry() {
    if (telemetryResolved) return telemetrySink;
    telemetryResolved = true;
    try {
      telemetrySink = require('../telemetry.cjs');
    } catch {
      telemetrySink = null;
    }
    return telemetrySink;
  }

  const tokenTelemetryRing = [];

  /* ──────────────────────────────────────────────────────────────────────────
     METER-1 · per-student usage ledger (usageLedger.cjs).

     Same injection shape as the telemetry sink: `cfg.usageLedger` wins (tests),
     otherwise the real module is required LAZILY, once, inside a try/catch, so a
     resolution failure degrades to "no ledger", never to a broken client.

     ★ The ledger decides WHO to charge from the request context index.cjs binds;
     outside a bound request (warm pool, scripts, evals, anonymous callers) it
     writes nothing. ★ FIRE-AND-FORGET: the returned write promise is NOT awaited,
     so a slow or failing ledger write never delays or fails the student's call.
     ────────────────────────────────────────────────────────────────────────── */
  let usageLedger = cfg && cfg.usageLedger ? cfg.usageLedger : undefined;
  let usageLedgerResolved = usageLedger !== undefined;

  function recordLedgerUsage(record) {
    try {
      if (!usageLedgerResolved) {
        usageLedgerResolved = true;
        try {
          usageLedger = require('./usageLedger.cjs').createUsageLedger();
        } catch {
          usageLedger = null;
        }
      }
      if (usageLedger && typeof usageLedger.recordUsage === 'function') {
        return usageLedger.recordUsage(record);
      }
    } catch {
      /* A ledger failure must NEVER fail a Gemini call. */
    }
    return null;
  }


  /* COST-TRUTH-1 · the GLOBAL daily cost ledger (aiCostDaily.cjs). Same injection shape as the
     usage ledger: `cfg.aiCostDaily` wins (tests), else required LAZILY inside a try/catch. One
     fire-and-forget write per Gemini call, independent of uid and of the meter fraction; never
     awaited, never throws. AI_COST_DAILY_DISABLED=1 turns it off (the module checks it). */
  let aiCostDaily = cfg && cfg.aiCostDaily ? cfg.aiCostDaily : undefined;
  let aiCostDailyResolved = aiCostDaily !== undefined;

  function recordDailyCost(record, usageKnown) {
    try {
      if (!aiCostDailyResolved) {
        aiCostDailyResolved = true;
        try {
          aiCostDaily = require('./aiCostDaily.cjs').createAiCostDaily();
        } catch {
          aiCostDaily = null;
        }
      }
      if (aiCostDaily && typeof aiCostDaily.recordCall === 'function') {
        aiCostDaily.recordCall(record, usageKnown);
      }
    } catch {
      /* A cost-ledger failure must NEVER fail a Gemini call. */
    }
  }

  /** A failed/aborted call. If the error body still carries usageMetadata the call is costed from it;
   *  otherwise it is COUNT ONLY (billed-unknown). A call never sent (grading deadline) is not counted. */
  function recordDailyCostFailure(err, model, config, callerStack) {
    try {
      if (err && err.gradingDeadline) return;
      let usage = null;
      if (err && typeof err.body === 'string' && err.body.indexOf('usageMetadata') !== -1) {
        try {
          const parsed = JSON.parse(err.body);
          if (parsed && parsed.usageMetadata && typeof parsed.usageMetadata === 'object') usage = parsed.usageMetadata;
        } catch {
          /* body is not JSON: count only */
        }
      }
      const record = buildTokenTelemetryRecord({
        usageMetadata: usage || undefined,
        model,
        callClass: classifyCall(config, callerStack),
        workloadClass: classifyWorkload(config, callerStack),
      });
      recordDailyCost(record, Boolean(usage));
    } catch {
      /* never fail a call */
    }
  }

  /**
   * Emit one token-usage record.
   *
   * HARD CONSTRAINT: this function cannot throw. Everything — sink resolution,
   * every increment, the ring push — is inside one try/catch with an empty
   * handler. Removing that try/catch is the mutation the "telemetry failure does
   * not fail the call" test is written against.
   *
   * Counter keys are `gemini_tokens.<metric>.<class>`, deliberately parallel to
   * the rate limiter's `rate_limit.<metric>.<class>`, so a snapshot can be
   * pivoted on the shared class segment.
   */
  function emitTokenTelemetry(record) {
    try {
      const sink = resolveTelemetry();
      if (sink && typeof sink.increment === 'function') {
        const klass = record.callClass;
        sink.increment(`gemini_tokens.call.${klass}`, 1);
        sink.increment(`gemini_tokens.prompt.${klass}`, record.promptTokenCount);
        sink.increment(`gemini_tokens.candidates.${klass}`, record.candidatesTokenCount);
        sink.increment(`gemini_tokens.thoughts.${klass}`, record.thoughtsTokenCount);
        sink.increment(`gemini_tokens.total.${klass}`, record.totalTokenCount);
        sink.increment(`gemini_tokens.latency_ms.${klass}`, record.latencyMs);
        sink.increment(`gemini_tokens.model.${record.model}`, 1);
        if (record.retry) sink.increment(`gemini_tokens.retry.${klass}`, 1);
        if (record.usedFallback) sink.increment(`gemini_tokens.fallback.${klass}`, 1);
        // UPLOAD-READ-1 PR-A2: how many calls were metered from an ESTIMATE (a stream with no usage).
        if (record.estimated) sink.increment(`gemini_tokens.estimated.${klass}`, 1);

        // The workload axis, keyed `gemini_workload.<metric>.<workload>` so it
        // sits alongside the transport axis without colliding with it.
        const work = record.workloadClass;
        sink.increment(`gemini_workload.call.${work}`, 1);
        sink.increment(`gemini_workload.prompt.${work}`, record.promptTokenCount);
        sink.increment(`gemini_workload.candidates.${work}`, record.candidatesTokenCount);
        sink.increment(`gemini_workload.thoughts.${work}`, record.thoughtsTokenCount);
        sink.increment(`gemini_workload.total.${work}`, record.totalTokenCount);
        sink.increment(`gemini_workload.latency_ms.${work}`, record.latencyMs);
        if (record.retry) sink.increment(`gemini_workload.retry.${work}`, 1);
        if (record.usedFallback) sink.increment(`gemini_workload.fallback.${work}`, 1);
        // The distribution side. The sink owns the per-(workload, marks-band)
        // sample store because it is the singleton the READ endpoint already
        // holds; guarded by typeof so an injected test recorder that does not
        // implement it still works.
        if (typeof sink.recordWorkloadSample === 'function') {
          sink.recordWorkloadSample(record);
        }
      }
      tokenTelemetryRing.push(record);
      while (tokenTelemetryRing.length > TOKEN_TELEMETRY_RING_LIMIT) {
        tokenTelemetryRing.shift();
      }
    } catch {
      /* A telemetry failure must NEVER fail a Gemini call. */
    }
  }

  /* ──────────────────────────────────────────────────────────────────────────
     AI-BILLING-ALERT-1 · owner email when Gemini fails on the KEY or BILLING.

     Same injection shape as the telemetry sink and the ledger: `cfg.billingAlert`
     wins (tests), otherwise `./aiBillingAlert.cjs` is required LAZILY, once,
     inside a try/catch. Both hooks are SYNCHRONOUS, never awaited, and wrapped in
     an empty catch: the alert's email is fire-and-forget inside the module, so
     neither a slow nor a throwing alert can delay, fail or change a call. The
     classification (which statuses / bodies count) lives in the module.
     ────────────────────────────────────────────────────────────────────────── */
  let billingAlert = cfg && cfg.billingAlert ? cfg.billingAlert : undefined;
  let billingAlertResolved = billingAlert !== undefined;

  function resolveBillingAlert() {
    if (!billingAlertResolved) {
      billingAlertResolved = true;
      try {
        billingAlert = require('./aiBillingAlert.cjs');
      } catch {
        billingAlert = null;
      }
    }
    return billingAlert;
  }

  // `call` is the calling request's { noted } flag: a call is counted ONCE however many 429 retries / fallbacks it made
  // (review N6), so the alert's numbers are failed AI calls, not attempts.
  function observeGeminiFailure(status, body, call) {
    try {
      if (call && call.noted) return;
      const alert = resolveBillingAlert();
      if (!alert || typeof alert.note !== 'function') return;
      const classify =
        typeof alert.classifyGeminiFailure === 'function'
          ? alert.classifyGeminiFailure
          : require('./aiBillingAlert.cjs').classifyGeminiFailure;
      const kind = classify(status, body);
      if (!kind) return;
      if (call) call.noted = true;
      const snippet =
        typeof alert.snippetOf === 'function' ? alert.snippetOf(body) : require('./aiBillingAlert.cjs').snippetOf(body);
      alert.note(status, snippet, kind);
    } catch {
      /* An alert failure must NEVER fail a Gemini call. */
    }
  }

  function observeGeminiSuccess() {
    try {
      const alert = resolveBillingAlert();
      if (alert && typeof alert.noteOk === 'function') alert.noteOk();
    } catch {
      /* An alert failure must NEVER fail a Gemini call. */
    }
  }

  // The most recent records, newest last. Numbers and labels only — safe to
  // serialise anywhere, because nothing student-written ever enters a record.
  function getTokenTelemetry() {
    return tokenTelemetryRing.slice();
  }

  async function withRetry(fn, maxAttempts = 5) {
    const baseDelayMs = 1000;
    let lastErr;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (err) {
        const status = err && (err.status || err.statusCode);
        if (status === 429) {
          lastErr = err;
          if (attempt < maxAttempts - 1) {
            let delayMs = baseDelayMs * Math.pow(2, attempt);
            const retryAfter = err.retryAfter;
            if (retryAfter) {
              const parsed = parseInt(retryAfter, 10);
              if (!isNaN(parsed)) delayMs = parsed * 1000;
            }
            await sleep(delayMs);
            continue;
          }
        }
        throw err;
      }
    }
    throw lastErr;
  }

  // GRADER-CORE-1 PR-3 (C8): the SAME 429 back-off, bounded by an absolute deadline — used only
  // when the caller passes `deadlineAt` (the grading core does; nothing else does, so every
  // other caller keeps `withRetry` above byte-for-byte). A back-off sleep (Retry-After
  // included — capped here, never honoured past the deadline) that would leave less than
  // MIN_ATTEMPT_MS for the next attempt is not taken: the 429 is returned to the caller,
  // whose own retry policy decides inside the same budget.
  const MIN_ATTEMPT_MS = 1000;
  async function withRetryBefore(fn, deadlineAt, maxAttempts = 5) {
    const baseDelayMs = 1000;
    let lastErr;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (err) {
        const status = err && (err.status || err.statusCode);
        if (status === 429) {
          lastErr = err;
          if (attempt < maxAttempts - 1) {
            let delayMs = baseDelayMs * Math.pow(2, attempt);
            const retryAfter = err.retryAfter;
            if (retryAfter) {
              const parsed = parseInt(retryAfter, 10);
              if (!isNaN(parsed)) delayMs = parsed * 1000;
            }
            if (Date.now() + delayMs + MIN_ATTEMPT_MS > deadlineAt) throw err;
            await sleep(delayMs);
            continue;
          }
        }
        throw err;
      }
    }
    throw lastErr;
  }

  async function callGemini(model, finalContents, config) {
    // Telemetry bookkeeping. Captured before anything else so the stack still
    // holds the calling route's frame, and so latency covers the whole ladder
    // (retries, mime-retry and proxy fallback included).
    const telemetryCallerStack = captureCallerStack();
    const telemetryStartedAt = Date.now();
    let telemetryAttempts = 0;
    const billingCall = { noted: false }; // AI-BILLING-ALERT-1: count this call once

    if (!GEMINI_API_KEY) {
      throw new Error(
        'No Gemini auth available. Set AI_INTEGRATIONS_GEMINI_BASE_URL + AI_INTEGRATIONS_GEMINI_API_KEY (Replit proxy), or AI_PROVIDER=gemini and API_KEY in server/.env.'
      );
    }

    // ── GRADER-CORE-1 PR-3 (C8): the per-call time budget. ─────────────────────────────
    // `config.timeoutMs` (per HTTP attempt) and `config.deadlineAt` (absolute epoch ms) are
    // passed by the GRADING core only; like `workloadClass`/`marks` they are read here and
    // never reach the wire (buildBody reads a closed key set). Absent — every non-grading
    // call: detect, the tutor, step solution, more-like-this, the warm pool — each
    // HTTP attempt keeps GEMINI_TIMEOUT_MS exactly as before (controller decision D15: that
    // env var stays an emergency override for non-grading calls). Present, every attempt
    // (429 back-off, the structured-output retry and the proxy hop included) is clamped to
    // min(timeoutMs, deadlineAt − now), and an attempt with no time left is not sent.
    const perCallTimeoutMs =
      config && Number.isFinite(config.timeoutMs) && config.timeoutMs > 0 ? Math.floor(config.timeoutMs) : GEMINI_TIMEOUT_MS;
    const callDeadlineAt = config && Number.isFinite(config.deadlineAt) ? config.deadlineAt : null;
    const attemptTimeoutMs = () =>
      callDeadlineAt === null ? perCallTimeoutMs : Math.min(perCallTimeoutMs, callDeadlineAt - Date.now());
    const retry429 = (fn) => (callDeadlineAt === null ? withRetry(fn) : withRetryBefore(fn, callDeadlineAt));

    // ── UPLOAD-READ-1 PR-A2 · OPT-IN STREAMING WITH A READ DEADLINE ────────────────────
    // `config.streamDeadlineMs` (detect only today) reads the reply as a server-sent-event STREAM and,
    // at the deadline, stops reading and returns what has arrived (`deadlineHit: true`) instead of
    // letting the whole non-streaming call time out with NOTHING. Like `workloadClass`, `marks` and
    // `timeoutMs` it is read here and never reaches the wire (buildBody reads a closed key set), and
    // when it is absent — every other caller — the request, the URL and the body are byte-identical to
    // before. The SAME buildBody is used (responseMimeType / responseSchema / thinkingConfig all hold),
    // the same 429 / structured-output / proxy-fallback ladder runs, and the stream is folded back into
    // the SAME response envelope below, so token telemetry and the usage ledger see it exactly as a
    // non-streaming call. The attempt timeout (GEMINI_TIMEOUT_MS) stays the outer bound.
    const streamDeadlineMs =
      config && Number.isFinite(config.streamDeadlineMs) && config.streamDeadlineMs > 0
        ? Math.floor(config.streamDeadlineMs)
        : 0;
    let streamDeadlineHit = false;

    const buildBody = (includeStructuredOutput) => {
      const body = {
        contents: finalContents,
        generationConfig: {
          temperature:
            config && typeof config.temperature === 'number'
              ? config.temperature
              : 0.6,
          maxOutputTokens:
            config && typeof config.maxOutputTokens === 'number'
              ? config.maxOutputTokens
              : 900,
        },
      };
      if (
        includeStructuredOutput &&
        config &&
        typeof config.responseMimeType === 'string' &&
        config.responseMimeType.trim()
      ) {
        body.generationConfig.responseMimeType = config.responseMimeType.trim();
      }
      // Constrained decoding (additive, opt-in — PR-C2). Forwarded ONLY when the
      // caller passes a responseSchema object. INVARIANT, identical to the
      // thinkingConfig one above: when no responseSchema is supplied (the tutor,
      // the warm pool — every caller but the three grading paths) the body
      // is byte-identical to before; this only ever ADDS the key.
      //
      // ★ WHY IT SHARES THE `includeStructuredOutput` GATE WITH responseMimeType, AND
      // IS NOT A SECOND INDEPENDENT FLAG. Two reasons, both load-bearing:
      //
      //   1. The API requires responseMimeType 'application/json' FOR a responseSchema.
      //      Sending a schema on the retry that just stripped the mime type would be a
      //      request that cannot succeed — it would turn today's WORKING recovery into a
      //      guaranteed second failure.
      //   2. That retry (see retryStructuredOutputRegex below) is the ladder that keeps
      //      this project working across TWO backends — the direct Google endpoint and
      //      the Replit proxy. When one of them rejects a structured-output field, the
      //      call is re-issued WITHOUT it. Dropping both together means a
      //      schema-hostile backend degrades to EXACTLY the pre-PR-C2 request, which is
      //      known-good, rather than failing every grading call with no recovery.
      if (
        includeStructuredOutput &&
        config &&
        config.responseSchema &&
        typeof config.responseSchema === 'object'
      ) {
        body.generationConfig.responseSchema = config.responseSchema;
      }
      // Thinking control (additive, opt-in). Forwarded ONLY when the caller passes
      // a thinkingConfig object — e.g. the detect-question call sets
      // { thinkingBudget: 0 } to stop gemini-2.5-flash's thinking tokens from
      // eating its tiny maxOutputTokens budget. INVARIANT: when no thinkingConfig
      // is supplied (grade, tutor, warm-pool — every other call) the body
      // is byte-identical to before; this only ever ADDS the key.
      if (config && config.thinkingConfig && typeof config.thinkingConfig === 'object') {
        body.generationConfig.thinkingConfig = config.thinkingConfig;
      }
      // C12-GRADER-RULES-1 (coordinator, 12 Dec 2026): a fixed sampling seed, forwarded ONLY when the caller sets an integer `seed`
      // (today: Class 12 grading calls, server/grading/core.cjs). Same invariant as thinkingConfig: every other call's body is
      // byte-identical to before; this only ever ADDS the key.
      if (config && Number.isInteger(config.seed)) {
        body.generationConfig.seed = config.seed;
      }
      // GRADING-COST-1 (owner, 12 Dec 2026): a reference to an EXPLICIT context cache (createCachedContent below) that
      // holds the request's shared prefix. Forwarded ONLY when the caller passes a non-empty string — every other call
      // (no `cachedContent`) is byte-identical to before; this only ever ADDS the key.
      if (config && typeof config.cachedContent === 'string' && config.cachedContent.trim()) {
        body.cachedContent = config.cachedContent.trim();
      }
      return body;
    };

    const doRequest = async (includeStructuredOutput, reqUrl, apiKey) => {
      // One increment per HTTP request actually issued for this logical call.
      // >1 means the call was retried (429 backoff, a structured-output retry, or a
      // proxy fallback) — that is what `record.retry` reports.
      //
      // ★ NOTE FOR ANYONE READING `retryCount` IN THE TELEMETRY: this counter does NOT
      // see the GRADER's parse-miss retry. That retry is a second, separate
      // `callGemini` invocation (checkSolution.cjs `gradeOnce()`), so it emits a
      // SECOND record with attempts:1 / retry:false rather than incrementing this one.
      // See [FU-C2-PARSE-MISS-NOT-COUNTED].
      // PR-3 (C8): an attempt with no time left before the caller's deadline is not sent.
      const thisAttemptMs = attemptTimeoutMs();
      if (!(thisAttemptMs > 0)) {
        const deadlineErr = new Error('Gemini request not sent: the grading deadline has passed');
        deadlineErr.status = 504;
        deadlineErr.gradingDeadline = true;
        throw deadlineErr;
      }
      telemetryAttempts += 1;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), thisAttemptMs);
      // UPLOAD-READ-1 PR-A2: the read deadline is counted from the START of the attempt, the same clock
      // as the attempt abort above. Counting it from when the headers arrive let a slow start push the
      // deadline past the abort, which then threw every received character away.
      const attemptStartedAt = Date.now();
      try {
        const response = await fetch(
          streamDeadlineMs > 0 ? toStreamUrl(reqUrl) : reqUrl,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify(buildBody(includeStructuredOutput)),
            signal: controller.signal,
          },
        );
        let rawText;
        if (streamDeadlineMs > 0 && response.ok && response.body) {
          // A good streaming response: read it to the end or to the deadline, then fold it into the
          // single-response envelope the rest of callGemini already understands.
          const sse = await readGeminiSseUntilDeadline(
            response.body,
            Math.max(0, streamDeadlineMs - (Date.now() - attemptStartedAt)),
          );
          if (sse.deadlineHit) {
            if (!sse.text) {
              // Nothing arrived: the same 504 a timed-out call gives today. No ledger record is written for
              // this path (it throws before the tail of callGemini), exactly as for any timed-out call.
              console.warn(`[callGemini] stream deadline hit after ${streamDeadlineMs}ms with no text read`);
              const noText = new Error(`Gemini stream timed out after ${streamDeadlineMs}ms with no text`);
              noText.status = 504;
              throw noText;
            }
            streamDeadlineHit = true;
            // Names the fact, never the content. `usage` says whether the ledger got real token counts.
            console.warn(
              `[callGemini] stream deadline hit after ${streamDeadlineMs}ms: ${sse.text.length} chars read, usage ${sse.usageMetadata ? 'present' : 'ABSENT (metered from a flagged ESTIMATE)'}`
            );
          }
          rawText = JSON.stringify({
            candidates: [
              {
                content: { parts: [{ text: sse.text }] },
                finishReason: sse.finishReason || (sse.deadlineHit ? 'STREAM_DEADLINE' : null),
              },
            ],
            usageMetadata: sse.usageMetadata || undefined,
          });
        } else {
          rawText = await response.text();
        }
        if (response.status === 429) {
          // AI-BILLING-ALERT-1: a 429 whose body says the credits / day's quota are gone (NOT a per-minute limit).
          observeGeminiFailure(429, rawText, billingCall);
          const err = new Error(`Gemini rate limited (429): ${rawText}`);
          err.status = 429;
          err.retryAfter = response.headers.get('Retry-After');
          err.body = rawText;
          throw err;
        }
        return { response, rawText };
      } catch (err) {
        if (err && err.name === 'AbortError') {
          const timeoutErr = new Error(
            `Gemini request timed out after ${thisAttemptMs}ms`
          );
          timeoutErr.status = 504;
          throw timeoutErr;
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }
    };

    const proxyUrl = HAS_REPLIT_PROXY
      ? `${REPLIT_GEMINI_BASE_URL}/models/${encodeURIComponent(model)}:generateContent`
      : null;
    const directUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const primaryUrl = DIRECT_GEMINI_API_KEY ? directUrl : proxyUrl;
    const primaryKey = DIRECT_GEMINI_API_KEY ? DIRECT_GEMINI_API_KEY : REPLIT_GEMINI_API_KEY;
    // GRADING-COST-1: a call that references an explicit cache never hops to the Replit proxy — the cache lives on the
    // direct key's project, so the proxy could only fail it (the grading core re-sends such a call inline instead).
    const usesCache = Boolean(config && typeof config.cachedContent === 'string' && config.cachedContent.trim());
    const fallbackUrl = DIRECT_GEMINI_API_KEY && HAS_REPLIT_PROXY && !usesCache ? proxyUrl : null;
    const fallbackKey = DIRECT_GEMINI_API_KEY && HAS_REPLIT_PROXY && !usesCache ? REPLIT_GEMINI_API_KEY : null;

    // ★ WIDENED BY PR-C2 to cover responseSchema as well as responseMimeType. Both are
    // `generationConfig` structured-output fields, both are stripped together by the
    // same retry, and both can be rejected by a backend that does not implement them.
    // Before this widened, a backend replying `Unknown name "responseSchema"` would
    // have matched NOTHING here: the retry would never fire, and every grading call
    // would fail with no recovery. The retry re-sends the same body, so an
    // unrecognised field is not self-healing — it has to be named here to be dropped.
    const retryStructuredOutputRegex =
      /responseMimeType|response_mime_type|responseSchema|response_schema|Unknown name.*response(MimeType|Schema)/i;

    // Was any structured-output field actually sent? The retry is only meaningful if
    // there is something for the second attempt to strip. Reads BOTH fields, so a
    // future caller that passes a schema without a mime type still gets the recovery.
    const sentStructuredOutput = Boolean(
      config &&
        ((typeof config.responseMimeType === 'string' && config.responseMimeType.trim()) ||
          (config.responseSchema && typeof config.responseSchema === 'object'))
    );

    const runWithFallback = async (includeStructuredOutput) => {
      let response, rawText;

      try {
        ({ response, rawText } = await retry429(() =>
          doRequest(includeStructuredOutput, primaryUrl, primaryKey)
        ));
      } catch (primaryErr) {
        if (primaryErr.status === 429 || !fallbackUrl) {
          throw primaryErr;
        }
        console.warn(
          `[callGemini] Primary threw (${primaryErr.status || primaryErr.message}), falling back to proxy`
        );
        ({ response, rawText } = await doRequest(includeStructuredOutput, fallbackUrl, fallbackKey));
        return { response, rawText, usedFallback: true };
      }

      return { response, rawText, usedFallback: false };
    };

    // COST-TRUTH-1: any failure from here to a parsed reply is recorded ONCE (count-only unless the error
    // body carries usageMetadata) and re-thrown untouched. Inline, not a wrapper function, so the caller
    // stack captured above (which classifies the call) is unchanged.
    let response, rawText, usedFallback, data;
    try {
    ({ response, rawText, usedFallback } = await runWithFallback(true));

    if (
      !response.ok &&
      sentStructuredOutput &&
      retryStructuredOutputRegex.test(rawText)
    ) {
      const activeUrl = usedFallback ? fallbackUrl : primaryUrl;
      const activeKey = usedFallback ? fallbackKey : primaryKey;
      if (usedFallback) {
        ({ response, rawText } = await doRequest(false, activeUrl, activeKey));
      } else {
        try {
          ({ response, rawText } = await retry429(() => doRequest(false, primaryUrl, primaryKey)));
        } catch (retryErr) {
          if (retryErr.status === 429 || !fallbackUrl) throw retryErr;
          console.warn(
            `[callGemini] Primary mime-retry threw, falling back to proxy`
          );
          ({ response, rawText } = await doRequest(false, fallbackUrl, fallbackKey));
          usedFallback = true;
        }
      }
    }

    if (!response.ok && !usedFallback && fallbackUrl) {
      console.warn(
        `[callGemini] Primary returned (${response.status}), falling back to proxy`
      );
      ({ response, rawText } = await doRequest(true, fallbackUrl, fallbackKey));
      if (
        !response.ok &&
        sentStructuredOutput &&
        retryStructuredOutputRegex.test(rawText)
      ) {
        ({ response, rawText } = await doRequest(false, fallbackUrl, fallbackKey));
      }
    }

    if (!response.ok) {
      // AI-BILLING-ALERT-1: 401 / 402 / 403 (or a bad-key 400) after every retry and fallback.
      // GRADING-COST-1: an expired / deleted explicit cache answers 403 "CachedContent not found" — a cache miss the
      // grading core recovers from inline, never a key or billing failure, so it raises no alert.
      if (!(usesCache && isCachedContentMiss(response.status, rawText))) observeGeminiFailure(response.status, rawText, billingCall);
      const err = new Error(
        `Gemini request failed: ${response.status} ${response.statusText} - ${rawText}`
      );
      err.status = response.status;
      err.body = rawText;
      throw err;
    }

    data = JSON.parse(rawText || '{}');
    } catch (costErr) {
      recordDailyCostFailure(costErr, model, config, telemetryCallerStack);
      throw costErr;
    }

    const parts =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      Array.isArray(data.candidates[0].content.parts)
        ? data.candidates[0].content.parts
        : [];

    const text = parts
      .map((p) => (p && p.text ? String(p.text) : ''))
      .filter(Boolean)
      .join('\n')
      .trim();

    // ── Token telemetry ──────────────────────────────────────────────────────
    // NOTE THE ARGUMENTS: `data.usageMetadata` and nothing else from the
    // response. `finalContents`, `parts`, `text`, `rawText` and `data` itself are
    // all in scope right here and NONE of them is passed. That is the content
    // firewall, and the "no prompt or response content is logged" test asserts it
    // against a payload whose prompt and candidate text are unique sentinels.
    // UPLOAD-READ-1 PR-A2 (D136 b): a STREAMED reply whose stream carried no usageMetadata is metered from an
    // ESTIMATE (numbers only: char counts, never content), flagged `estimated`. A non-streaming call, and a
    // stream WITH usage, pass `data.usageMetadata` exactly as before.
    // PER FIELD, not all-or-nothing (verifier M2): a stream's intermediate chunks may carry the prompt count
    // and a total but NO candidate count, so "any count > 0" would meter 0 output tokens for a reply that
    // streamed for up to 50 s. A measured count is always kept; only a missing/zero prompt count, or a
    // missing/zero candidate count when text was received, is filled from the estimate, and the record is
    // flagged `estimated`.
    let usageForRecord = data && data.usageMetadata;
    let usageEstimated = false;
    if (streamDeadlineMs > 0) {
      const measured = usageForRecord && typeof usageForRecord === 'object' ? usageForRecord : {};
      const est = estimateStreamUsage(finalContents, text);
      const merged = { ...measured };
      if (!(Number(measured.promptTokenCount) > 0)) {
        merged.promptTokenCount = est.promptTokenCount;
        usageEstimated = true;
      }
      if (!(Number(measured.candidatesTokenCount) > 0) && text) {
        merged.candidatesTokenCount = est.candidatesTokenCount;
        usageEstimated = true;
      }
      if (usageEstimated) {
        merged.totalTokenCount =
          (Number(merged.promptTokenCount) || 0) +
          (Number(merged.candidatesTokenCount) || 0) +
          (Number(merged.thoughtsTokenCount) || 0);
        usageForRecord = merged;
      }
    }
    const tokenRecord = buildTokenTelemetryRecord({
        usageMetadata: usageForRecord,
        estimated: usageEstimated,
        model,
        callClass: classifyCall(config, telemetryCallerStack),
        workloadClass: classifyWorkload(config, telemetryCallerStack),
        // `config.marks` is a TELEMETRY-ONLY hint, exactly like `callClass`.
        // `buildBody` reads a closed set of config keys (temperature,
        // maxOutputTokens, responseMimeType, responseSchema, thinkingConfig, seed), so
        // neither this nor `workloadClass` can reach the wire. That invariant is
        // what makes #578's sha256(contents) pin unmovable by this lane.
        marks: config && config.marks,
        latencyMs: Date.now() - telemetryStartedAt,
        attempts: telemetryAttempts,
        usedFallback,
      });
    emitTokenTelemetry(tokenRecord);
    // METER-1 (M3): the SAME firewalled record, handed to the ledger. NOT awaited.
    recordLedgerUsage(tokenRecord);
    // COST-TRUTH-1: the same record into the global daily cost ledger (every call with usage, any uid).
    recordDailyCost(tokenRecord, true);

    // TUTOR-FIX-1: ADDITIVE — the candidate's finish reason ('STOP', 'MAX_TOKENS', …) or null,
    // so a caller can tell a complete reply from one the token budget cut off.
    const finishReason =
      (data && data.candidates && data.candidates[0] && data.candidates[0].finishReason) || null;

    // AI-BILLING-ALERT-1: a good answer ends an outage (one "recovered" email if an alert went out).
    observeGeminiSuccess();

    // UPLOAD-READ-1 PR-A2: ADDITIVE and present ONLY on a streaming read that was stopped at its deadline.
    return { text, raw: data, finishReason, ...(streamDeadlineHit ? { deadlineHit: true } : {}) };
  }

  async function* callGeminiStream(model, finalContents, config) {
    if (!GEMINI_API_KEY) {
      throw new Error('No Gemini auth available for streaming.');
    }

    const generationConfig = {
      temperature: config && typeof config.temperature === 'number' ? config.temperature : 0.7,
      maxOutputTokens: config && typeof config.maxOutputTokens === 'number' ? config.maxOutputTokens : 4096,
    };
    // Thinking control (additive, opt-in) — same invariant as callGemini's buildBody:
    // forwarded ONLY when the caller supplies thinkingConfig, so a caller that passes
    // none gets a byte-identical body (temperature + maxOutputTokens, same order).
    if (config && config.thinkingConfig && typeof config.thinkingConfig === 'object') {
      generationConfig.thinkingConfig = config.thinkingConfig;
    }
    const body = {
      contents: finalContents,
      generationConfig,
    };

    const proxyStreamUrl = HAS_REPLIT_PROXY
      ? `${REPLIT_GEMINI_BASE_URL}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`
      : null;
    const directStreamUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;

    const primaryStreamUrl = DIRECT_GEMINI_API_KEY ? directStreamUrl : proxyStreamUrl;
    const primaryStreamKey = DIRECT_GEMINI_API_KEY ? DIRECT_GEMINI_API_KEY : REPLIT_GEMINI_API_KEY;
    const fallbackStreamUrl = DIRECT_GEMINI_API_KEY && HAS_REPLIT_PROXY ? proxyStreamUrl : null;
    const fallbackStreamKey = DIRECT_GEMINI_API_KEY && HAS_REPLIT_PROXY ? REPLIT_GEMINI_API_KEY : null;

    const doStreamFetch = async (url, key) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
      let response;
      try {
        response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
      } catch (err) {
        clearTimeout(timeoutId);
        if (err && err.name === 'AbortError') {
          const e = new Error(`Gemini stream timed out after ${GEMINI_TIMEOUT_MS}ms`);
          e.status = 504;
          throw e;
        }
        throw err;
      }
      return { response, controller, timeoutId };
    };

    let primaryResult;
    const billingCall = { noted: false }; // AI-BILLING-ALERT-1: count this call once
    let usedFallback = false;

    try {
      primaryResult = await withRetry(async () => {
        const result = await doStreamFetch(primaryStreamUrl, primaryStreamKey);
        if (result.response.status === 429) {
          clearTimeout(result.timeoutId);
          const errText = await result.response.text().catch(() => '');
          observeGeminiFailure(429, errText, billingCall); // AI-BILLING-ALERT-1
          const err = new Error(`Gemini stream rate limited (429): ${errText}`);
          err.status = 429;
          err.retryAfter = result.response.headers.get('Retry-After');
          throw err;
        }
        return result;
      });
    } catch (primaryErr) {
      if (primaryErr.status === 429 || !fallbackStreamUrl) {
        throw primaryErr;
      }
      console.warn(
        `[callGeminiStream] Primary threw (${primaryErr.status || primaryErr.message}), falling back to proxy`
      );
      primaryResult = await doStreamFetch(fallbackStreamUrl, fallbackStreamKey);
      usedFallback = true;
    }

    let { response, controller, timeoutId } = primaryResult;

    if (!response.ok) {
      clearTimeout(timeoutId);
      const errText = await response.text().catch(() => '');
      if (!usedFallback && fallbackStreamUrl) {
        console.warn(`[callGeminiStream] Primary returned (${response.status}), falling back to proxy`);
        const fallbackResult = await doStreamFetch(fallbackStreamUrl, fallbackStreamKey);
        if (!fallbackResult.response.ok) {
          clearTimeout(fallbackResult.timeoutId);
          const fallbackErrText = await fallbackResult.response.text().catch(() => '');
          observeGeminiFailure(fallbackResult.response.status, fallbackErrText, billingCall); // AI-BILLING-ALERT-1
          const e = new Error(`Gemini stream failed: ${fallbackResult.response.status} - ${fallbackErrText}`);
          e.status = fallbackResult.response.status;
          throw e;
        }
        observeGeminiSuccess(); // AI-BILLING-ALERT-1
        yield* _drainGeminiSSE(fallbackResult.response.body, fallbackResult.controller, fallbackResult.timeoutId);
        return;
      }
      observeGeminiFailure(response.status, errText, billingCall); // AI-BILLING-ALERT-1
      const e = new Error(`Gemini stream failed: ${response.status} - ${errText}`);
      e.status = response.status;
      throw e;
    }

    observeGeminiSuccess(); // AI-BILLING-ALERT-1
    yield* _drainGeminiSSE(response.body, controller, timeoutId);
  }

  async function* _drainGeminiSSE(body, controller, timeoutId) {
    const decoder = new TextDecoder();
    const reader = body.getReader();
    let buffer = '';
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(':')) continue;
          if (trimmed.startsWith('data: ')) {
            const jsonStr = trimmed.slice(6).trim();
            if (jsonStr === '[DONE]') return;
            try {
              const parsed = JSON.parse(jsonStr);
              const parts =
                parsed &&
                parsed.candidates &&
                parsed.candidates[0] &&
                parsed.candidates[0].content &&
                Array.isArray(parsed.candidates[0].content.parts)
                  ? parsed.candidates[0].content.parts
                  : [];
              for (const part of parts) {
                if (part && part.text) {
                  yield String(part.text);
                }
              }
            } catch {
              /* skip malformed chunks */
            }
          }
        }
      }
    } finally {
      clearTimeout(timeoutId);
      try { reader.releaseLock(); } catch { /* ignore */ }
    }
  }

  // `getTokenTelemetry` is ADDITIVE — existing callers destructure `callGemini`
  // (and `callGeminiStream`) and are unaffected.
  //
  // NOT INSTRUMENTED: `callGeminiStream`. usageMetadata arrives only in the final
  // SSE chunk, so measuring it means changing the drain loop, and the streaming
  // path currently has NO consumer — index.cjs wraps it and nothing calls the
  // wrapper. Instrumenting a dead path was not worth the risk to a live one.
  /**
   * GRADING-COST-1 (owner, 12 Dec 2026) — an EXPLICIT context cache of a request prefix (the grading rulebook + one
   * answer-sheet document), so every chunk / retry / rescue / second look of ONE paper reads that prefix at the cached
   * input rate instead of resending it. Direct key only (the Replit proxy has no cachedContents endpoint): without one
   * it throws { code: 'NO_DIRECT_KEY' } and the caller grades inline. Measured 12 Dec on the eval key: a 13-page PDF
   * cache is created in ~1.2 s; a generateContent naming it accepts responseSchema + thinkingConfig.
   *
   * METERED like a call: the cached tokens are written to the usage ledger and the daily cost ledger ONCE, at the
   * FULL input rate (conservative: the cache write is never under-counted); reads are metered by the calls that use
   * it (usageMetadata.cachedContentTokenCount, priced at the cached rate). Storage ($/1M tokens/hour, modelPrices)
   * is not metered: a paper's cache lives ~2-4 min and is deleted by the caller (~Rs 0.01).
   * @returns {Promise<{ name: string, tokens: number, expireTime: string|null }>}
   */
  async function createCachedContent(model, contents, config) {
    if (!DIRECT_GEMINI_API_KEY) {
      const e = new Error('explicit context cache needs a direct Gemini key');
      e.code = 'NO_DIRECT_KEY';
      throw e;
    }
    const telemetryCallerStack = captureCallerStack();
    const startedAt = Date.now();
    const ttlSeconds = Math.max(60, Math.floor(Number(config && config.ttlSeconds) || 900));
    const timeoutMs = Math.max(1000, Math.floor(Number(config && config.timeoutMs) || 20000));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    let rawText;
    try {
      response = await fetch('https://generativelanguage.googleapis.com/v1beta/cachedContents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': DIRECT_GEMINI_API_KEY },
        body: JSON.stringify({ model: 'models/' + String(model), contents, ttl: ttlSeconds + 's' }),
        signal: controller.signal,
      });
      rawText = await response.text();
    } catch (err) {
      if (err && err.name === 'AbortError') {
        const t = new Error('cache create timed out after ' + timeoutMs + 'ms');
        t.status = 504;
        throw t;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok) {
      const e = new Error('cache create failed: ' + response.status);
      e.status = response.status;
      throw e;
    }
    const data = JSON.parse(rawText || '{}');
    const tokens = toCount(data && data.usageMetadata && data.usageMetadata.totalTokenCount);
    if (!data || typeof data.name !== 'string' || !data.name) throw new Error('cache create: no name in the reply');
    // The cache write, metered once at the full input rate (see above). Numbers only — the content firewall holds.
    try {
      const record = buildTokenTelemetryRecord({
        usageMetadata: { promptTokenCount: tokens, candidatesTokenCount: 0, thoughtsTokenCount: 0, totalTokenCount: tokens },
        model,
        callClass: classifyCall(config, telemetryCallerStack),
        workloadClass: classifyWorkload(config, telemetryCallerStack),
        latencyMs: Date.now() - startedAt,
        attempts: 1,
      });
      emitTokenTelemetry(record);
      recordLedgerUsage(record);
      recordDailyCost(record, true);
    } catch {
      /* metering never fails the cache */
    }
    return { name: data.name, tokens, expireTime: typeof data.expireTime === 'string' ? data.expireTime : null };
  }

  /** GRADING-COST-1: delete an explicit cache (ends its storage charge). Best effort: never throws. */
  async function deleteCachedContent(name) {
    try {
      if (!DIRECT_GEMINI_API_KEY || typeof name !== 'string' || !/^cachedContents\/[A-Za-z0-9_-]+$/.test(name)) return false;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/' + name, {
          method: 'DELETE', headers: { 'x-goog-api-key': DIRECT_GEMINI_API_KEY }, signal: controller.signal,
        });
        return r.ok;
      } finally {
        clearTimeout(timer);
      }
    } catch {
      return false;
    }
  }

  return { callGemini, callGeminiStream, getTokenTelemetry, createCachedContent, deleteCachedContent };
}

/** GRADING-COST-1: is this failed reply an explicit-cache MISS (expired / deleted / unknown cache)? */
function isCachedContentMiss(status, body) {
  const s = Number(status);
  return (s === 403 || s === 404 || s === 400) && /cached ?content/i.test(String(body || ''));
}

module.exports = {
  createGeminiClient,
  // GRADING-COST-1
  isCachedContentMiss,
  // UPLOAD-READ-1 PR-A2 — exported for the stream tests.
  toStreamUrl,
  readGeminiSseUntilDeadline,
  estimateStreamUsage,
  // Exported for the token-instrumentation tests, and for any future reader that
  // needs the label vocabulary without re-declaring it.
  CALL_CLASSES,
  UNCLASSIFIED_CALL_CLASS,
  buildTokenTelemetryRecord,
  classifyCall,
  // TELEMETRY-1 · the workload axis.
  WORKLOAD_CLASSES,
  UNCLASSIFIED_WORKLOAD,
  WORKLOAD_BY_HANDLER,
  classifyWorkload,
  toMarksBand,
};
