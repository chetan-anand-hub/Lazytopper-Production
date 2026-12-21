const http = require('http');
const path = require('path');
const fs = require('fs');
const ts = require('typescript');

let firebaseAdmin = null;
let adminFirestore = null;
try {
  const admin = require('firebase-admin');
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  if (projectId) {
    const hasCredentials = !!(
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
      process.env.GCLOUD_PROJECT
    );
    const initConfig = { projectId };
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      try {
        initConfig.credential = admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY));
      } catch {}
    }
    if (!admin.apps.length) {
      admin.initializeApp(initConfig);
    }
    firebaseAdmin = admin;
    adminFirestore = admin.firestore();
    console.log(`[share] Firebase Admin initialized (projectId=${projectId}, credentials=${hasCredentials ? 'explicit' : 'default/ADC'})`);
  } else {
    console.warn('[share] Firebase Admin not initialized: VITE_FIREBASE_PROJECT_ID not set. Share features disabled.');
  }
} catch (e) {
  console.warn('[share] firebase-admin not available:', e.message);
}

const vm = require('vm');
const { createRequire } = require('module');

require.extensions['.ts'] = (module, filename) => {
  const rawSource = fs.readFileSync(filename, 'utf8');
  // `import.meta` is ESM-only and cannot be used in vm.runInThisContext (plain
  // JS). In the server context, Vite env vars aren't available anyway, so we
  // substitute a process.env-backed object — callers that depend on these vars
  // gracefully fall back to sensible defaults when they are undefined.
  const source = rawSource.replace(/\bimport\.meta\b/g, '({ env: process.env })');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: 'CommonJS',
      target: 'ES2020',
      esModuleInterop: true,
    },
    fileName: path.basename(filename),
  });
  // Node v24 routes require() calls to ESM-type-package files through
  // loadESMFromCJS → importSyncForRequire, which runs the code as an ES module.
  // In that context `module`, `exports`, `require`, `__filename`, and
  // `__dirname` are all undefined, so module._compile() fails.
  //
  // vm.runInThisContext() evaluates code in the V8 context directly and never
  // triggers the ESM loader, so the standard CJS variables are always present.
  // createRequire(filename) gives a per-file require whose relative-path
  // resolution is anchored to the loaded file's directory.
  const fn = vm.runInThisContext(
    '(function(exports, require, module, __filename, __dirname) {\n' +
    transpiled.outputText + '\n})',
    { filename, lineOffset: 0, displayErrors: true }
  );
  fn(module.exports, createRequire(filename), module, filename, path.dirname(filename));
};

const { resolveConfig } = require('./services/serverConfig.cjs');
const config = resolveConfig();

const {
  tryParseJsonStrict, normalizeLines, mergeLines,
  isObjectiveType, persistTutorFeedback, isNoProviderEnabled,
  loadTrianglesMentorSeed,
} = require('./services/serverUtils.cjs');

const { buildTrianglesGrindContractPrompt } = require(
  path.join(__dirname, '../src/prompts/grind/trianglesGrindContract.ts')
);

const telemetry = require('./telemetry.cjs');
const { buildGeminiImagePart, validateMentorImagePayload } = require('./mentorImageSupport.cjs');
const trianglesRubricsData = require(
  path.join(__dirname, '../src/data/bsre/triangles_bsre_rubrics_v1.json')
);
const trianglesRubricMap = new Map(
  (Array.isArray(trianglesRubricsData?.rubrics) ? trianglesRubricsData.rubrics : [])
    .map((rubric) => [String(rubric?.id || ''), rubric])
    .filter(([id]) => Boolean(id))
);
const { validateTutorStructured, buildTutorFallback, validateAttemptLoop } = require(
  path.join(__dirname, '../src/contracts/tutorContracts.ts')
);
const { initHintState, computeNextHint } = require(
  path.join(__dirname, '../src/tutor/hintLadder.ts')
);
const { scoreRubric } = require(
  path.join(__dirname, '../src/tutor/rubricScore.ts')
);
const { retrieveTrianglesSources } = require(
  path.join(__dirname, '../src/tutor/retrieval/trianglesRetriever.ts')
);
const { getDiagramTemplate } = require(
  path.join(__dirname, '../src/tutor/diagram/diagramTemplates.ts')
);
const { resolveTopicTeachContract } = require(
  path.join(__dirname, '../src/tutor/topicTeachContracts.ts')
);
const { orchestrateTutorResponse } = require('./tutorOrchestrator.cjs');
const {
  startSessionHandler, getSessionHandler, submitSessionHandler,
} = require("./sessionHandlers.cjs");
const { createGeminiClient } = require('./services/geminiClient.cjs');
const { createClaudeClient } = require('./services/claudeClient.cjs');
const { createHttpUtils, readJson, extractJsonObjectFromText } = require('./services/httpUtils.cjs');
const { createStubHandlers } = require('./services/stubHandlers.cjs');
const { getCbseExamDateInfo } = require('./services/cbseExamDate.cjs');
const { createShareRoutes } = require('./routes/share.cjs');
const { createQuestionRoutes } = require('./routes/questions.cjs');
// RETIREMENT PR-2: /api/mentor is deleted. Its route module also re-exported two
// helpers used by LIVE surfaces, so they are now required from where they are
// actually defined instead of being passed through the retired mentor route.
const { ensureDiagramFields } = require('./prompts/promptDiagram.cjs');
const { createAiQuestionsRoute } = require('./routes/aiQuestions.cjs');
// MLT-RETIRE-1: POST /api/more-like-this is retired (410), like /api/ai-questions.
const { createMoreLikeThisRoute } = require('./routes/moreLikeThis.cjs');
const { createTutorCache } = require('./services/tutorCache.cjs');
const { saveToPool } = require('./services/generatedQuestionPool.cjs');
const {
  createWarmPoolRunner,
  resolveWarmPoolGates,
  scheduleWarmPool,
} = require('./services/warmQuestionPool.cjs');
const { ensureGeneratedQuestionsTable } = require('./db/ensureGeneratedQuestionsTable.cjs');
const { ensureStepSolutionsTable } = require('./db/ensureStepSolutionsTable.cjs');
const { createQuestionReportRoutes } = require('./routes/questionReport.cjs');
const { createAdminSolutionCacheRoutes } = require('./routes/adminSolutionCache.cjs');
// Admin-gated READ path for the token + rate-limit telemetry. #540 wired the
// counters and the ring buffer and NOTHING ever served them — the instrumentation
// measured into a void from the day it merged, so every thinking-budget decision
// and the subscription price were being modelled from estimates while the real
// figures sat in memory on Railway. Read-only: computes nothing, stores nothing,
// changes no limit.
const { createAdminTelemetryRoutes } = require('./routes/adminTelemetry.cjs');
// QR answer handoff — carries ONE photo from the student's phone into the desktop
// session they are already in. DELIVERY ONLY: the image lands in the existing answer
// box and grades exactly as today; nothing here touches the grader.
const { createQrUploadChannel } = require('./services/qrUploadChannel.cjs');
const { createQrUploadRoutes } = require('./routes/qrUpload.cjs');
// Tutor surface (Stage 1) — FRESH engine (D-TUT-12), NOT mentor.cjs. Stateless
// conversation endpoint; writes nothing to Firestore (honesty guard, D-TUT-8).
const { createTutorRoute } = require('./routes/tutor.cjs');
// Anti-catastrophe daily caps on the LLM-backed endpoints. TIER-BLIND by design:
// the client gates enforce the product rule, this enforces the bill. Soft
// thresholds alert the owner and let the request through; only the hard ceilings
// and the global circuit breaker return 429.
const { createRateLimiter } = require('./services/rateLimiter.cjs');
const internalWarmupLib = require('./services/internalWarmup.cjs');
// Turns those caps from ADVISORY into ENFORCED. The limiter keyed its buckets on
// the spoofable X-Lazytopper-Uid header; since #552 every paid client call also
// carries `Authorization: Bearer <id token>`, so the uid can come from a
// credential firebase-admin actually verified. Closes the server half of
// [FU-VERIFY-UID-ON-AI-ENDPOINTS].
// ★ It NEVER decides a caller is anonymous — see verifiedCaller.cjs for why that
// would re-create #552's launch blocker through the back door.
const { createVerifiedCaller } = require('./services/verifiedCaller.cjs');
// GATE-1 — the paid endpoints check rate limits and NOTHING checked PLAN. The
// entitlement RECORD was already secure (firestore.rules stops a free student
// writing tier:"premium"); its ENFORCEMENT did not exist, so every paid feature
// was reachable by any signed-in free account past day 7. featureGates.ts holds
// the right model and runs in the BROWSER.
// ★ Gated at the ROUTE BOUNDARY, not inside the handlers — see the module header
// and applyToRequest for why (64 existing grader tests call the handlers directly).
// ★ Fails OPEN with a warning AND a counter: a student who paid must never be
// locked out by an infrastructure blip. Watch `entitlement.fail_open`.
// ★ A bearer token that did not verify is NOT an infrastructure blip: it gets 401
// `reauth_required` and the client refreshes and retries (AUTHGATE-FIX-1).
const { createEntitlementGate } = require('./services/entitlement.cjs');
// FREE-CHECK-1a: one free marked upload for a signed-out visitor. DARK unless the
// server env FREE_CHECK_ENABLED is on. Fails CLOSED (the opposite of entitlement):
// there is no paying student to protect on this path, only a budget.
const { createFreeCheckGate } = require('./services/freeCheck.cjs');
const freeCheckOneQuestion = require('./services/freeCheckOneQuestion.cjs'); // FREECHECK-ONEQ-1
// DPDP account erasure (ERASE-1). Owner-scoped: a student erases their OWN account,
// uid taken from the verified token and from nowhere else. Walks STUDENT_DATA_MAP —
// the map is the spec, so a collection added there is erased without touching this
// file. ★ Subcollections are deleted EXPLICITLY (Firestore does not cascade) and a
// zero-match delete reports `notFound`, never success.
const { createAccountErasureService } = require('./services/accountErasure.cjs');
const { createAccountErasureRoutes, ACCOUNT_ERASE_PATH } = require('./routes/accountErasure.cjs');
// DPDP data export (EXPORT-1) — the read-side twin of the erasure above. Same map,
// same walker (planErasure/classifyLocation are consumed from accountErasure.cjs, not
// re-implemented), same owner-scoped identity. ★ The map's `exportable` flag decides
// what goes in; the one location it excludes is DISCLOSED in the file rather than
// silently omitted, because silence would tell a parent the location does not exist.
const { createAccountExportService } = require('./services/accountExport.cjs');
const { createAccountExportRoutes, ACCOUNT_EXPORT_PATH } = require('./routes/accountExport.cjs');
// METER-1 (M1): the per-request context the usage ledger charges. Each request runs
// inside an EMPTY AsyncLocalStorage store; bindRequestUid (below, after the gates)
// puts ONLY the verified uid into it, never for a free check, only on a paid path.
const { runWithRequestContext, bindRequestUid } = require('./services/usageLedger.cjs');
// RAZORPAY-1: a student buys a pass. DARK unless the server env PAYMENTS_ENABLED is on —
// off, all three routes answer this file's own 404. Keys only from env; see the module.
const { createPaymentRoutes, PAY_ORDER_PATH, PAY_VERIFY_PATH, PAY_WEBHOOK_PATH, PAY_STATUS_PATH } = require('./routes/payments.cjs');
const { createPackRoutes, PACKS_MINE_PATH, PACKS_FILE_LINK_PATH, PACKS_ZIP_LINK_PATH, PACKS_BONUS_LINK_PATH, PACKS_CC27_LINK_PATH } = require('./routes/packs.cjs'); // PACKS-SERVER-1
const { createPackPdfService } = require('./services/packPdfService.cjs'); // SERVER-PDF-1 PR-B
const { createFreeResourceRoutes, FREE_LIST_PATH, FREE_LINK_PATH } = require('./routes/freeResources.cjs'); // FREE-RES-1
const { __internals: { resolveBucketName } } = require('./services/qrUploadChannel.cjs');
// ASK-PARENTS-PAY-1: a parent pays for their child from a link the child sends. DARK unless
// BOTH PAYMENTS_ENABLED and PARENT_PAY_ENABLED are on; the uid comes only from the link.
const {
  createParentPayRoutes, PARENT_LINK_PATH, PARENT_VIEW_PATH, PARENT_ORDER_PATH, PARENT_VERIFY_PATH,
} = require('./routes/parentPay.cjs');
// PAY-PHONE-1 - "Pay now with your phone number": order/verify dark unless PAYMENTS_ENABLED + GUEST_PAY_ENABLED; the claim
// (auth required) reads the phone ONLY from the verified ID token.
const { createMoveToOtherRoutes, MOVE_TO_OTHER_PATH } = require('./routes/moveToOther.cjs');
const { createGuestPayRoutes, GUEST_ORDER_PATH, GUEST_VERIFY_PATH, GUEST_CLAIM_PATH, GUEST_ATTACH_PATH, GUEST_RECEIPT_PATH, GUEST_GST_DETAILS_PATH, GUEST_PROOF_CLAIM_PATH, GUEST_ZIP_LINK_PATH, GUEST_ORDER_STATUS_PATH } = require('./routes/guestPay.cjs');
// EMAIL-CODE-1 - sign in with a 6-digit code from email, on the spot. Dark unless EMAIL_CODE_SIGNIN_ENABLED; see the module.
const { createEmailCodeRoutes, EMAIL_CODE_SEND_PATH, EMAIL_CODE_VERIFY_PATH } = require('./routes/emailCode.cjs');
// PARENT-REPORT-1: a parent's read-only page for ONE result the student chose to share. The
// student mints (verified uid, own record only); the parent reads a stored snapshot by token.
const { createParentReportRoutes, PARENT_REPORT_LINK_PATH, PARENT_REPORT_VIEW_PATH } = require('./routes/parentReport.cjs');
const { createParentFullReportRoutes } = require('./routes/parentFullReport.cjs'); // PARENT-REPORT-LINK-1
// FAIR-USE-1: trial allowances + premium cost caps on the two grading endpoints, the
// premium exemption from the 80% vision shed (U4), and GET /api/usage/me. Refusals are
// DARK unless FAIR_USE_ENFORCE=1 (U8). cachedReadJson lets a grade-worksheet body that
// fair use had to read (to count its questions) reach the handler as the same parse.
const {
  createLimits,
  USAGE_LIMITS_PATH,
  USAGE_LIMITS_DOWNLOAD_PATH,
  USAGE_LIMITS_QP_PATH,
  USAGE_LIMITS_DETAIL_PATH,
  USAGE_LIMITS_OPEN_PATH,
} = require('./services/limits.cjs');
const { createFairUse, cachedReadJson, USAGE_ME_PATH, USAGE_PAPER_PATH, createGradingIdempotency, GRADING_IN_PROGRESS_BODY } = require('./services/fairUse.cjs');
const fairUseModule = require('./services/fairUse.cjs');

const { sendJson, sendJsonWithHeaders } = createHttpUtils(config.CORS_ORIGIN);

// GRADING-JOBS-1 J1 (owner ruling 7): background grading jobs on POST /api/grade-worksheet
// (`Prefer: respond-async`), polled at GET /api/grade-worksheet/jobs/:jobId. ON BY DEFAULT (J3 / D71):
// the kill switch is GRADING_JOBS=0 / off / false, and DELETING the variable turns jobs ON
// (services/serverConfig.cjs describeGradingJobsSwitch). Off, every submit is graded synchronously
// exactly as before. The deferred fair-use commit is resolved lazily — `fairUse` is constructed
// further down, long before any job ends.
const { createGradingJobs, JOB_POLL_PATH_RE } = require('./grading/jobs.cjs');
const { createGradingJobsRoutes } = require('./routes/gradingJobs.cjs');
const gradingJobs = createGradingJobs({
  telemetry,
  commitDeferred: (deferred, graded, detail) => {
    limits.settleDeferred(deferred, graded); // LIMITS-1: confirm or release the per-kind reservation
    // TS-PACK-JOBFIX: keep or release a Test Series Pack check's hold (testSeriesChecks is created below; this runs only when a job ends).
    if (deferred && deferred.testSeries) testSeriesChecks.settleDeferred(deferred, graded, detail);
    return fairUse.commitDeferred(deferred, graded);
  },
});

const geminiClientModule = createGeminiClient({
  GEMINI_API_KEY: config.GEMINI_API_KEY,
  HAS_REPLIT_PROXY: config.HAS_REPLIT_PROXY,
  REPLIT_GEMINI_BASE_URL: config.REPLIT_GEMINI_BASE_URL,
  REPLIT_GEMINI_API_KEY: config.REPLIT_GEMINI_API_KEY,
  DIRECT_GEMINI_API_KEY: config.DIRECT_GEMINI_API_KEY,
  GEMINI_TUTOR_MODEL: config.GEMINI_TUTOR_MODEL,
  GEMINI_TIMEOUT_MS: config.GEMINI_TIMEOUT_MS,
});
const claudeClientModule = createClaudeClient({
  HAS_ANTHROPIC_PROXY: config.HAS_ANTHROPIC_PROXY,
  REPLIT_ANTHROPIC_BASE_URL: config.REPLIT_ANTHROPIC_BASE_URL,
  REPLIT_ANTHROPIC_API_KEY: config.REPLIT_ANTHROPIC_API_KEY,
  ANTHROPIC_TIMEOUT_MS: config.ANTHROPIC_TIMEOUT_MS,
  CLAUDE_MODEL_SONNET: config.CLAUDE_MODEL_SONNET,
  CLAUDE_MODEL_HAIKU: config.CLAUDE_MODEL_HAIKU,
  HAS_REPLIT_PROXY: config.HAS_REPLIT_PROXY,
  GEMINI_MODEL: config.GEMINI_MODEL,
  MAX_HISTORY_TURNS: config.MAX_HISTORY_TURNS,
});

function callGemini(model, finalContents, cfg) {
  return geminiClientModule.callGemini(model, finalContents, cfg);
}
function callGeminiStream(model, finalContents, cfg) {
  return geminiClientModule.callGeminiStream(model, finalContents, cfg);
}
function callClaude(model, messages, systemPrompt, cfg) {
  return claudeClientModule.callClaude(model, messages, systemPrompt, cfg);
}
function toClaudeMessages(messages) {
  return claudeClientModule.toClaudeMessages(messages);
}
function selectModelForRequest(mode, userQuery) {
  return claudeClientModule.selectModelForRequest(mode, userQuery);
}

const warmPoolRunner = createWarmPoolRunner({
  callGemini,
  saveToPool,
  GEMINI_MODEL: config.GEMINI_MODEL,
});
let _warmPoolRunning = false;

const {
  buildStubTutorStructured, buildStubText,
  buildFallbackSteps, buildStubStepSolution, isStubMode,
} = createStubHandlers({
  STUB_MODE: config.STUB_MODE,
  isObjectiveType,
  isNoProviderEnabled,
  buildTutorFallback,
  loadTrianglesMentorSeed,
  normalizeLines,
  mergeLines,
  getEnsureDiagramFields: () => ensureDiagramFields,
});

const tutorCache = createTutorCache({
  HAS_REPLIT_PROXY: config.HAS_REPLIT_PROXY,
  REPLIT_GEMINI_BASE_URL: config.REPLIT_GEMINI_BASE_URL,
  REPLIT_GEMINI_API_KEY: config.REPLIT_GEMINI_API_KEY,
  DIRECT_GEMINI_API_KEY: config.DIRECT_GEMINI_API_KEY,
});


// REVEAL-ANSWER-1 (owner ruling 9 Dec 2026): the revealed-answer store — the route and the grade routes' lookup.
const revealedAnswersLib = require('./services/revealedAnswers.cjs');
const revealedAnswers = revealedAnswersLib.createRevealedAnswers({ sendJson, verifiedCaller: () => verifiedCaller, adminFirestore: () => adminFirestore, telemetry });
const routeDeps = {
  revealedAnswers,
  sendJson, sendJsonWithHeaders, readJson: cachedReadJson(readJson),
  callGemini, callClaude,
  // GRADING-COST-1 (owner, 12 Dec 2026): the explicit context cache the grading core keeps a paper's shared prefix in
  // (server/grading/core.cjs). Kill switch: GRADING_DOC_CACHE_DISABLED=1.
  geminiCache: {
    create: (model, contents, cfg) => geminiClientModule.createCachedContent(model, contents, cfg),
    remove: (name) => geminiClientModule.deleteCachedContent(name),
  },
  GEMINI_MODEL: config.GEMINI_MODEL,
  GEMINI_TUTOR_MODEL: config.GEMINI_TUTOR_MODEL,
  // GRADER-CORE-1 PR-2 (D17): the grading-only model reaches the two grading routes
  // (routes/checkSolution.cjs → server/grading/core.cjs); detect and the tutor keep GEMINI_MODEL.
  GRADING_MODEL: config.GRADING_MODEL,
  GRADING_THINKING_BUDGET: config.GRADING_THINKING_BUDGET,
  GRADING_MODE: config.GRADING_MODE,
  GRADING_LIGHT_MODEL: config.GRADING_LIGHT_MODEL,
  // GRADER-CORE-1 PR-3 (C8, D15): grading's own time budget — independent of GEMINI_TIMEOUT_MS.
  GRADING_DEADLINE_MS: config.GRADING_DEADLINE_MS,
  GRADING_CHUNK_TIMEOUT_MS: config.GRADING_CHUNK_TIMEOUT_MS,
  GRADING_CACHE_BUDGET_MS: config.GRADING_CACHE_BUDGET_MS,
  // GRADING-JOBS-1 J1: the switch and the job runner reach the grade-worksheet handler.
  GRADING_JOBS: config.GRADING_JOBS,
  // GRADE-SINGLE-JOB-1: one-question checks (/api/check-solution) as jobs too — off unless GRADING_SINGLE_JOBS=1.
  GRADING_SINGLE_JOBS: config.GRADING_SINGLE_JOBS,
  gradingJobs,
  CLAUDE_MODEL_SONNET: config.CLAUDE_MODEL_SONNET,
  ACTIVE_PROVIDER: config.ACTIVE_PROVIDER,
  STUB_MODE: config.STUB_MODE,
  HAS_ANTHROPIC_PROXY: config.HAS_ANTHROPIC_PROXY,
  VISUALS_DIR: config.VISUALS_DIR,
  MANIFEST_PATH: config.MANIFEST_PATH,
  isStubMode,
  buildFallbackSteps, buildStubStepSolution,
  isObjectiveType, extractJsonObjectFromText,
  buildGeminiImagePart, validateMentorImagePayload,
  firebaseAdmin, adminFirestore,
};
const shareRoutes = createShareRoutes(routeDeps);
const aiQuestionsRoute = createAiQuestionsRoute(routeDeps);
const moreLikeThisRoute = createMoreLikeThisRoute(routeDeps);
const questionRoutes = createQuestionRoutes(routeDeps);
const questionReportRoutes = createQuestionReportRoutes({ sendJson, readJson });
// C&I PR-3 (Gate 2b): admin-gated eviction/regeneration for the model-solution
// cache — ADMIN_FIREBASE_UIDS Bearer-token identity, fail-closed (see the route).
const adminSolutionCacheRoutes = createAdminSolutionCacheRoutes(routeDeps);
// Same ADMIN_FIREBASE_UIDS Bearer identity, same fail-closed posture. Reads the
// counters written by #540 (telemetry.snapshot) and the ring buffer's SIZE only.
const adminTelemetryRoutes = createAdminTelemetryRoutes({
  sendJson,
  firebaseAdmin,
  telemetry,
  getTokenTelemetry: geminiClientModule.getTokenTelemetry,
});
// QR answer handoff. Firestore coordination doc + Storage blob, both written
// server-side via firebase-admin — no client ever touches either, which is why the
// deny-all rules on both are correct and unchanged.
const qrUploadChannel = createQrUploadChannel(routeDeps);
const qrUploadRoutes = createQrUploadRoutes({ ...routeDeps, qrUploadChannel });
// TUTOR-KEY-TRUST-1: the tutor learns the caller's uid (verified token, may be '') only to log a key dispute once per day.
const tutorRoute = createTutorRoute({ ...routeDeps, resolveVerifiedUid: (req) => verifiedCaller.resolveVerifiedUid(req) });
const rateLimiter = createRateLimiter({ telemetry });
const verifiedCaller = createVerifiedCaller({ firebaseAdmin, telemetry });
// AUTHGATE-2: firebaseAdmin is passed for appCheck() only (requireVerifiedCallerOrAppCheck).
// CBQ-TUTOR-TASTE-1: 3 lifetime tutor questions for a student who has PAID for a CBQ Pack (not Premium).
const { createCbqTutorTaste } = require('./services/cbqTutorTaste.cjs');
const { createTestSeriesChecks } = require('./services/testSeriesChecks.cjs');
const cbqTutorTaste = createCbqTutorTaste({ adminFirestore, telemetry });
// TS-PACK-1: written-answer checking on the Test Series papers for Test Series Pack owners (manifest-verified, 2 per paper).
// The body it must read is read ONCE (fairUse.preReadGradingBody) and handed to the handler as the same parse.
const testSeriesChecks = createTestSeriesChecks({
  adminFirestore,
  telemetry,
  readBody: (r) => fairUseModule.preReadGradingBody(r, readJson),
});
const entitlementGate = createEntitlementGate({ adminFirestore, firebaseAdmin, telemetry, sendJson, cbqTutorTaste, testSeriesChecks });
// CHECKS-POLICY-1: marking reports (see services/markingReports.cjs). The paper key comes from testSeriesChecks.paperCheckState.
const markingReportsLib = require('./services/markingReports.cjs');
const markingReports = markingReportsLib.createMarkingReports({
  sendJson,
  sendJsonWithHeaders: (...a) => sendJsonWithHeaders(...a),
  readJson,
  adminFirestore,
  firebaseAdmin,
  telemetry,
  verifiedCaller,
  requireAdmin: (req) => adminTelemetryRoutes.requireFirebaseAdmin(req),
  paperCheckState: (uid, worksheetId, premium) => testSeriesChecks.paperCheckState(uid, worksheetId, premium),
  isPremium: async (uid) => {
    const snap = await adminFirestore.collection('subscriptions').doc(uid).get();
    return require('./services/entitlement.cjs').deriveEffectiveTier(snap && snap.exists ? snap.data() || {} : {}, Date.now()).tier === 'premium';
  },
});
// FAIRUSE-TS-OWNER-1: a trial Test Series owner's series paper is minted without the trial paper limit (kill switch
// FAIRUSE_TS_OWNER_EXEMPT_DISABLED). The same server-truth helper LIMITS-1 uses below.
const fairUse = createFairUse({
  adminFirestore, telemetry, sendJson, verifiedCaller, readJson,
  seriesOwnerPaper: (uid, surface, paperKey) => testSeriesChecks.ownerSeriesPaper(uid, surface, paperKey),
  // FM-CUSTOM-1: a pack-only owner's "Choose chapters" paper gets the same fair-use ceiling as a series paper.
  customOwnerPaper: (uid, surface, paperKey) => testSeriesChecks.ownerCustomPaper(uid, surface, paperKey),
  // REVEAL-ANSWER-1 (review nit): a revealed question is never graded, so it never counts against the allowance either.
  revealedCount: (req, body) => revealedAnswers.countRevealed(req, body),
});
// LIMITS-1: download limits (dark until LIMITS_ENFORCE=1). See services/limits.cjs.
// TS-PACK-JOBFIX (review P0 #1): a Test Series Pack owner's series paper is not metered by LIMITS-1 (testSeriesChecks is created below;
// this is called per request, long after both exist).
// TS-FREE-CHECK-1: a NON-owner's pinned free-test paper keeps its scorecard breakdown (downloads are not widened).
const limits = createLimits({
  adminFirestore, telemetry, sendJson, verifiedCaller, readJson,
  seriesOwnerPaper: (uid, kind, worksheetId) => testSeriesChecks.ownerSeriesPaper(uid, kind, worksheetId),
  seriesFreeTestPaper: (uid, kind, worksheetId) => testSeriesChecks.freeTestPaper(uid, kind, worksheetId),
  // FREE-TS-WEEKLY: weekly Test Series opens + view-only downloads for Basic / trial.
  isSeriesPaperId: (kind, worksheetId) => testSeriesChecks.isSeriesPaperId(kind, worksheetId),
  ownsSeriesPack: (uid) => testSeriesChecks.ownsActive(uid),
  // FM-CUSTOM-1: a pack owner's custom paper keeps its scorecard breakdown (downloads are not widened).
  customOwnerPaper: (uid, kind, worksheetId) => testSeriesChecks.ownerCustomPaper(uid, kind, worksheetId),
});
// LOW-END-1 R4: a retried grade (same verified uid + Idempotency-Key, 24 h) is answered
// from its stored result — never graded or charged twice. See fairUse.cjs.
const gradingIdempotency = createGradingIdempotency({ telemetry, corsOrigin: config.CORS_ORIGIN });
// R5 reads the limiter's all-class global:<day> count against 60% of limits.global.hard
// through these two accessors (OR-4a) — threaded from THIS limiter instance, no new counter.
const freeCheckGate = createFreeCheckGate({
  firebaseAdmin,
  adminFirestore,
  telemetry,
  globalCountToday: () => rateLimiter.globalCountToday(),
  globalHardLimit: () => rateLimiter.limits.global.hard,
});
// DPDP erasure. The service loads STUDENT_DATA_MAP through the require.extensions
// ['.ts'] hook installed at the top of this file — the same mechanism that already
// loads trianglesGrindContract.ts at boot. A map that fails to load does NOT kill the
// gateway: isAvailable() goes false and the route answers 503 with the reason.
const accountErasure = createAccountErasureService(routeDeps);
const accountErasureRoutes = createAccountErasureRoutes({
  ...routeDeps,
  telemetry,
  verifiedCaller,
  accountErasure,
});
// DPDP export. Constructed exactly like its erasure twin, and just as defensively: a
// map that fails to load does NOT kill the gateway — isAvailable() goes false and the
// route answers 503 with the reason.
// ★ corsOrigin is passed because the export payload is written directly rather than
// through sendJson, whose error-redaction would rewrite a student's own field values.
const accountExport = createAccountExportService(routeDeps);
const accountExportRoutes = createAccountExportRoutes({
  ...routeDeps,
  telemetry,
  verifiedCaller,
  accountExport,
  corsOrigin: config.CORS_ORIGIN,
});

// PAY-PHONE-1 (A): one receipt email per verified payment. OFF unless PAYMENT_EMAIL_ENABLED + RESEND_API_KEY.
// PAY-ACCOUNT-1: firebase-admin's own records for "pay first, the account is made for them" (dark behind
// PAY_AUTO_ACCOUNT_ENABLED). Lookups answer a record or null (ANY account); createUser throws firebase-admin's error.
const authRecordOrNull = async (fn) => {
  if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
  try {
    return await fn(firebaseAdmin.auth());
  } catch (e) {
    if (e && e.code === 'auth/user-not-found') return null;
    throw e;
  }
};
const payAuthAccounts = {
  createUser: async (input) => {
    if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
    return firebaseAdmin.auth().createUser(input);
  },
  getUser: (uid) => authRecordOrNull((a) => a.getUser(uid)),
  getUserByPhone: (e164) => authRecordOrNull((a) => a.getUserByPhoneNumber(e164)),
  getUserByEmail: (email) => authRecordOrNull((a) => a.getUserByEmail(email)),
};
// PAY-ACCOUNT-1: the one-tap passwordless sign-in link in the "account is ready" email (continue URL: our own app only).
const payEmailSignInLink = async (email, continueUrl) => {
  if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
  return firebaseAdmin.auth().generateSignInWithEmailLink(email, { url: continueUrl, handleCodeInApp: true });
};
const paymentReceiptEmailer = require('./services/paymentReceiptEmail.cjs').createPaymentReceiptEmailer({
  adminFirestore,
  telemetry,
  emailSignInLink: payEmailSignInLink,
  // RECEIPT-EMAIL-1: the recipient account's own record (masked sign-ins + its email), and Razorpay's payment record (the
  // PAYER's checkout email when the caller has none, e.g. after an attach choice).
  getAuthUser: async (uid) => {
    if (!firebaseAdmin) return null;
    const r = await authRecordOrNull((a) => a.getUser(uid));
    return r ? { email: r.email || '', phoneNumber: r.phoneNumber || '', providerIds: (r.providerData || []).map((x) => x.providerId) } : null;
  },
  fetchPayment: require('./services/gstInvoice.cjs').createRazorpayPaymentFetcher(),
});
// GST-INVOICE-1 (DARK behind GST_INVOICE_ENABLED): the tax invoice, issued after a verified capture on every pay path.
const gstInvoicer = require('./services/gstInvoice.cjs').createGstInvoicer({
  adminFirestore,
  telemetry,
  // GST-INVOICE-2a: "Issue now" reads the payer's contact from Razorpay's payment record (admin path only).
  fetchPayment: require('./services/gstInvoice.cjs').createRazorpayPaymentFetcher(),
  getDisplayName: async (uid) => {
    if (!firebaseAdmin) return '';
    const record = await firebaseAdmin.auth().getUser(uid);
    return (record && record.displayName) || '';
  },
});
// SERVER-EVENTS-1: Meta Conversions API + GA4 Measurement Protocol, fired (never awaited) from the verified-paid points. All-optional env; absent -> no-op.
const serverEvents = require('./services/serverEvents.cjs').createServerEvents({ firestore: adminFirestore, telemetry });
serverEvents.bootLine();
const paymentRoutes = createPaymentRoutes({
  sendJson,
  serverEvents,
  verifiedCaller,
  adminFirestore,
  telemetry,
  receiptEmailer: paymentReceiptEmailer,
  invoicer: gstInvoicer,
  // CHECKOUT-WHO-2: the webhook runs the guest routes' recipient delivery too (late-bound: guestPayRoutes is built below).
  afterGuestPaid: (input) => guestPayRoutes.afterRecipientPaid(input),
  // CHECKS-POLICY-1: which per-paper key a Rs 29 re-check order is for (server truth; the order never trusts the body's paper).
  paperCheckState: (uid, worksheetId, premium) => testSeriesChecks.paperCheckState(uid, worksheetId, premium),
});
// PACKS-SERVER-1: the packs a verified student owns. Not behind PACKS_ENABLED (owned packs stay downloadable).
const packPdfService = createPackPdfService({
  // The private bucket the CI-made templates live in (packs/) and the stamped copies are kept in (stamped/): admin credentials only.
  bucket: () => (firebaseAdmin && resolveBucketName() ? firebaseAdmin.storage().bucket(resolveBucketName()) : null),
  telemetry,
  firestore: adminFirestore,
  firestoreApi: firebaseAdmin && firebaseAdmin.firestore,
});
// FREE-RES-1: the free chapter downloads under free/ (same private bucket; the list is public, a link needs a verified uid).
const freeResourceRoutes = createFreeResourceRoutes({
  sendJson,
  verifiedCaller,
  telemetry,
  bucket: () => (firebaseAdmin && resolveBucketName() ? firebaseAdmin.storage().bucket(resolveBucketName()) : null),
});
const packRoutes = createPackRoutes({
  packPdf: packPdfService,
  sendJson,
  verifiedCaller,
  adminFirestore,
  telemetry,
  cbqTutorTaste,
  // TS-PACK-1: the per-paper Test Series check counts on GET /api/packs/mine (read only).
  testSeriesChecks,
  // The licensee printed on every page: the server's own auth record for the VERIFIED uid - never a request value.
  getLicensee: async (uid) => {
    if (!firebaseAdmin) return { name: '', email: '' };
    const record = await firebaseAdmin.auth().getUser(uid);
    // PAY-PHONE-1: the VERIFIED phone (Firebase Auth's own record) for a phone-only account; packs.cjs masks it.
    return { name: (record && record.displayName) || '', email: (record && record.email) || '', phone: (record && record.phoneNumber) || '' };
  },
});
const parentPayRoutes = createParentPayRoutes({
  sendJson,
  serverEvents,
  verifiedCaller,
  adminFirestore,
  telemetry,
  receiptEmailer: paymentReceiptEmailer,
  invoicer: gstInvoicer,
  // The child's display name from the server's own auth record — never from a request.
  getDisplayName: async (uid) => {
    if (!firebaseAdmin) return '';
    const record = await firebaseAdmin.auth().getUser(uid);
    return (record && record.displayName) || '';
  },
});
const guestPayRoutes = createGuestPayRoutes({
  sendJson,
  serverEvents,
  verifiedCaller,
  adminFirestore,
  telemetry,
  packPdf: packPdfService, // GUEST-ZIP-1
  receiptEmailer: paymentReceiptEmailer,
  invoicer: gstInvoicer,
  // Owner ruling 2 Nov 2026: a number that already has an account signs in instead of paying as a guest.
  accountExistsForPhone: async (e164) => {
    if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
    try {
      await firebaseAdmin.auth().getUserByPhoneNumber(e164);
      return true;
    } catch (e) {
      if (e && e.code === 'auth/user-not-found') return false;
      throw e;
    }
  },
  // CHECKOUT-WHO-1 (dark behind CHECKOUT_WHO_ENABLED): the account that already uses a recipient's phone / email, if any.
  uidForPhone: async (e164) => {
    if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
    try {
      const record = await firebaseAdmin.auth().getUserByPhoneNumber(e164);
      return (record && record.uid) || null;
    } catch (e) {
      if (e && e.code === 'auth/user-not-found') return null;
      throw e;
    }
  },
  uidForEmail: async (email) => {
    if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
    try {
      const record = await firebaseAdmin.auth().getUserByEmail(email);
      // Only an account whose email Firebase has VERIFIED (the claim's own rule): an unconfirmed address could be anyone's.
      return record && record.emailVerified === true ? record.uid || null : null;
    } catch (e) {
      if (e && e.code === 'auth/user-not-found') return null;
      throw e;
    }
  },
  authAccounts: payAuthAccounts,
});
// EMAIL-CODE-1: the uid of a custom token comes ONLY from firebase-admin's own getUserByEmail (never from a request).
const emailCodeRoutes = createEmailCodeRoutes({
  sendJson,
  sendJsonWithHeaders,
  adminFirestore,
  telemetry,
  mailer: require('./services/emailCodeEmail.cjs').createEmailCodeMailer(),
  authAccounts: {
    getUserByEmail: payAuthAccounts.getUserByEmail,
    updateUser: async (uid, props) => {
      if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
      return firebaseAdmin.auth().updateUser(uid, props);
    },
    createCustomToken: async (uid) => {
      if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
      return firebaseAdmin.auth().createCustomToken(uid);
    },
    revokeRefreshTokens: async (uid) => {
      if (!firebaseAdmin) throw new Error('firebase-admin is unavailable');
      return firebaseAdmin.auth().revokeRefreshTokens(uid);
    },
  },
  // A pay-first order waiting for this email: the EXISTING delivery (findOrCreate + the same take + grant).
  deliverWaitingOrder: (input) => guestPayRoutes.afterRecipientPaid(input),
  payAutoAccountEnabled: () => require('./routes/guestPay.cjs').isPayAutoAccountEnabled(process.env),
});
// SIGNED-IN-MOVE-1 - a signed-in buyer moves what they just paid for to the person who will use it (once, within 24 h, unused). Self-gating
// (404 under PAY_MOVE_TO_OTHER_DISABLED). The target account is found / made by the "someone else" checkout's own rules.
const moveToOtherRoutes = createMoveToOtherRoutes({
  sendJson,
  verifiedCaller,
  adminFirestore,
  telemetry,
  receiptEmailer: paymentReceiptEmailer,
  authAccounts: payAuthAccounts,
  findOrCreateAccount: (orderId, input) => guestPayRoutes.findOrCreateAccount(orderId, input),
});
const parentReportRoutes = createParentReportRoutes({
  sendJson,
  verifiedCaller,
  adminFirestore,
  telemetry,
  // The student's display name from the server's own auth record — never from a request.
  getDisplayName: async (uid) => {
    if (!firebaseAdmin) return '';
    const record = await firebaseAdmin.auth().getUser(uid);
    return (record && record.displayName) || '';
  },
});
// PARENT-REPORT-LINK-1: the FULL-report link (create / list / public view / revoke). Self-gating.
const parentFullReportRoutes = createParentFullReportRoutes({ sendJson, verifiedCaller, adminFirestore, telemetry });
// J1: the job poll — self-gating (verified uid, owner-scoped path, its own per-uid cap).
const gradingJobsRoutes = createGradingJobsRoutes({ sendJson, verifiedCaller, gradingJobs, telemetry, corsOrigin: config.CORS_ORIGIN });
// TRIAL-END-1: the one trial-ending email. OFF unless TRIAL_EMAIL_ENABLED; a DRY RUN until
// TRIAL_EMAIL_DRY_RUN=0 and the Resend key/sender/unsubscribe secret are all set. Armed in
// server.listen below; its unsubscribe route is matched in handleRequest. See the module.
const { createTrialEndingEmailer, TRIAL_EMAIL_UNSUBSCRIBE_PATH } = require('./services/trialEndingEmail.cjs');
const trialEndingEmailer = createTrialEndingEmailer({ adminFirestore, firebaseAdmin, telemetry });
// EMAIL-NUDGE-1: the study-led nudge sequence (first check / come back / founding price) on the
// same rails and the same unsubscribe. OFF unless NUDGE_EMAIL_ENABLED; a DRY RUN until
// NUDGE_EMAIL_DRY_RUN=0 and the Resend key/sender/unsubscribe secret are all set. Armed below.
const { createNudgeEmailer } = require('./services/nudgeEmail.cjs');
const nudgeEmailer = createNudgeEmailer({ adminFirestore, firebaseAdmin, telemetry });
const { GUEST_EMAIL_UNSUBSCRIBE_PATH } = require('./services/guestAbandonEmail.cjs'); // GUEST-ABANDON-1
// OPS-REPORT-1: the owner's daily health email at 08:00 IST. OFF unless OPS_REPORT_ENABLED; a DRY
// RUN until OPS_REPORT_DRY_RUN=0 with RESEND_API_KEY + sender + OPS_REPORT_TO. Armed in
// server.listen below; its admin send-now route is matched in handleRequest. See the module.
const { createOpsReporter, OPS_REPORT_SEND_NOW_PATH } = require('./services/opsReport.cjs');
const opsReporter = createOpsReporter({ adminFirestore, firebaseAdmin, telemetry });

// GST-INVOICE-1 - the read-only invoice routes (built on first use: they need the admin gate defined above).
const {
  createGstInvoiceRoutes,
  GST_CHECKOUT_CONTEXT_PATH,
  GST_INVOICES_PATH,
  GST_INVOICE_PDF_PATH,
  GST_ADMIN_STATUS_PATH,
  GST_ADMIN_EXPORT_PATH,
  GST_ADMIN_ISSUE_PATH,
  GST_INVOICE_DETAILS_PATH,
  GST_ORDER_DETAILS_PATH,
  GST_ADMIN_PAST_SALES_PATH,
  GST_ADMIN_PAST_SALES_SEND_PATH,
} = require('./routes/gstInvoice.cjs');
// GST-INVOICE-BACKDATE-1: invoices for the past sales (16 Sep - 6 Nov 2026), after the buyer confirms state + PIN.
const gstBackdate = require('./services/gstBackdate.cjs').createGstBackdate({
  adminFirestore,
  telemetry,
  invoicer: gstInvoicer,
  mailer: paymentReceiptEmailer,
  fetchPayment: require('./services/gstInvoice.cjs').createRazorpayPaymentFetcher(),
  // The fallback address: the PAYING account's own auth email (never a request value).
  getAccountEmail: async (uid) => {
    if (!firebaseAdmin) return '';
    const record = await firebaseAdmin.auth().getUser(uid);
    return (record && record.email) || '';
  },
});
let gstInvoiceRoutesMemo = null;
function gstInvoiceRoutes() {
  if (!gstInvoiceRoutesMemo) {
    gstInvoiceRoutesMemo = createGstInvoiceRoutes({
      sendJson,
      sendJsonWithHeaders,
      verifiedCaller,
      adminFirestore,
      requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin,
      invoicer: gstInvoicer,
      invoiceMailer: paymentReceiptEmailer,
      backdate: gstBackdate,
      readJson,
    });
  }
  return gstInvoiceRoutesMemo;
}

async function handleRequest(req, res) {
  const reqUrlRaw = String(req.url || "");
  const reqPath = reqUrlRaw.split("?")[0];

  if (
    req.method === 'OPTIONS' &&
    (
      reqPath === '/api/tutor' ||
      reqPath === '/api/more-like-this' ||
      reqPath === '/api/step-solution' ||
      reqPath === '/api/check-solution' ||
      reqPath === '/api/detect-question' ||
      reqPath === '/api/grade-worksheet' ||
      reqPath === '/api/tutor-feedback' ||
      reqPath === '/api/session/start' ||
      reqPath === '/api/share-token' ||
      reqPath === '/api/admin/warm-question-pool' ||
      reqPath === '/api/admin/question-reports' ||
      /^\/api\/admin\/question-reports\/\d+\/resolve$/.test(reqPath) ||
      reqPath === '/api/ai-questions' ||
      reqPath === '/api/qr-upload/new' ||
      // REVEAL-ANSWER-1: a credentialed POST (the student's own reveal), preflighted like the others.
      reqPath === revealedAnswersLib.REVEAL_ANSWER_PATH ||
      // CHECKS-POLICY-1: the student's marking report (credentialed POST) and their own list (credentialed GET).
      reqPath === markingReportsLib.PATHS.create ||
      reqPath === markingReportsLib.PATHS.mine ||
      // ★ MOUNT IS NOT REACH. The browser sends Authorization on this POST, so
      // without a preflight entry the student's request never leaves the browser.
      reqPath === ACCOUNT_ERASE_PATH ||
      // ★ SAME REASON, ON A GET. Authorization is not a CORS-safelisted header, so a
      // credentialed GET is preflighted exactly like the POST above. Without this
      // entry the download request never leaves the browser.
      reqPath === ACCOUNT_EXPORT_PATH ||
      // PACKS-SERVER-1: a credentialed GET, preflighted for the same reason.
      reqPath === PACKS_MINE_PATH ||
      // SERVER-PDF-1 PR-B: credentialed POSTs - without these entries the preflight fails and the link never leaves the browser.
      reqPath === PACKS_FILE_LINK_PATH ||
      reqPath === PACKS_ZIP_LINK_PATH ||
      // BONUS-BOOK-1: the CBQ Pack's complete-book link, a credentialed POST.
      reqPath === PACKS_BONUS_LINK_PATH ||
      // CC27-SITE-1: the Crash Course 2027 bonus link, a credentialed POST.
      reqPath === PACKS_CC27_LINK_PATH ||
      // FREE-RES-1: the credentialed POST for a free download link, preflighted for the same reason.
      reqPath === FREE_LINK_PATH ||
      // GST-INVOICE-1: credentialed GETs, preflighted for the same reason.
      reqPath === GST_CHECKOUT_CONTEXT_PATH ||
      reqPath === GST_INVOICES_PATH ||
      reqPath === GST_INVOICE_PDF_PATH ||
      // GST-AFTER-PAY-1: a credentialed POST (the signed-in buyer's state + PIN), preflighted for the same reason.
      reqPath === GST_ORDER_DETAILS_PATH ||
      // FAIR-USE-1 (U5): a credentialed GET, preflighted for the same reason.
      reqPath === USAGE_ME_PATH ||
      // FAIR-USE-2 (F1): the paper-pass mint — a credentialed POST.
      reqPath === USAGE_PAPER_PATH ||
      // LIMITS-1: the counters (credentialed GET) and the download mint (credentialed POST).
      reqPath === USAGE_LIMITS_PATH ||
      reqPath === USAGE_LIMITS_DOWNLOAD_PATH ||
      reqPath === USAGE_LIMITS_QP_PATH ||
      reqPath === USAGE_LIMITS_DETAIL_PATH ||
      reqPath === USAGE_LIMITS_OPEN_PATH ||
      // GRADING-JOBS-1 J1: the job poll — a credentialed GET, preflighted like the export.
      JOB_POLL_PATH_RE.test(reqPath) ||
      /^\/api\/qr-upload\/pickup\/[^/]+$/.test(reqPath) ||
      /^\/api\/qr-upload\/[^/]+\/status$/.test(reqPath) ||
      /^\/api\/qr-upload\/[^/]+$/.test(reqPath) ||
      /^\/api\/session\/[^/]+$/.test(reqPath) ||
      /^\/api\/session\/[^/]+\/submit$/.test(reqPath)
    )
  ) {
    // GRADING-JOBS-1 J1: `Prefer` (the background-job opt-in, RFC 7240) is not a CORS-safelisted
    // header, so a cross-origin submit carrying it is preflighted and must be allowed here — else the
    // browser drops the request instead of getting the synchronous 200 fallback.
    res.writeHead(204, {
      'Access-Control-Allow-Origin': config.CORS_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Lazytopper-Uid, X-Admin-Key, X-User-ID, X-Firebase-AppCheck, X-Lazytopper-Free-Check, X-Lazytopper-Surface, X-Lazytopper-Paper, X-Lazytopper-Mark-Pass, X-Lazytopper-Mark-Q, Idempotency-Key, Prefer',
      'Access-Control-Max-Age': '86400',
    });
    return res.end();
  }

  // ── Daily caps ───────────────────────────────────────────────────────────────
  // Placed AFTER the CORS preflight (a 429'd OPTIONS would break the browser
  // before it ever sent the real request) and BEFORE every route dispatch.
  //
  // Scoped to POST because all six paid endpoints are POST-only (eight until 2026-10-11 HARDEN-1 PR-2) — a stray GET
  // 404s without reaching a model, and must not burn a student's allowance.
  //
  // `check` returns allowed:true for every non-paid path, so progress sync,
  // share tokens, the QR handoff and /health are untouched at any volume.
  if (req.method === 'POST') {
    // GRADE-SPEED-1: when the server pipeline began (the grade-timing line's preMs is measured from it).
    req.__ltEnteredAtMs = Date.now();
    // The ID token is verified HERE, at the edge, rather than inside check():
    // verification is async and network-adjacent, while the limiter is a
    // synchronous pure function with 27 tests calling check() directly. Keeping
    // check() synchronous confines the async concern to the one place already
    // inside an async handler, and leaves every existing caller and test
    // untouched. Never throws, never blocks. `verification.reason` says why there is
    // no uid ("no-token" | "invalid" | "unavailable") so the steps below can tell a
    // server fault from a credential that is simply wrong.
    const verification = await verifiedCaller.resolveVerifiedCaller(req);
    const verifiedUid = verification.uid;
    // REVEAL-ANSWER-1: the grade routes look up the questions THIS verified student revealed on the paper (never a body field).
    if (verifiedUid) Object.defineProperty(req, revealedAnswersLib.VERIFIED_UID, { value: verifiedUid, enumerable: false, configurable: true });
    const tokenRejected = verification.reason === 'invalid';

    // ── A token that did not verify (AUTHGATE-FIX-1) ─────────────────────────
    // On an entitlement route it is answered 401 `reauth_required` HERE, before
    // idempotency, the free check and the limiter, so it spends nothing; the client
    // refreshes its token and retries once. Other paid routes carry on, keyed on IP.
    if (entitlementGate.rejectUnverifiedToken(req, res, reqPath, verification)) return;

    // ── A verified caller, or App Check (AUTHGATE-2, HARDEN-1 PR-1) ─────────────
    // detect-question: a token that
    // did not verify is 401, and a signed-out caller needs a valid App Check token
    // (401 missing / 403 invalid). Refused HERE, before idempotency, the free check,
    // the limiter and dispatch, so a refused call reaches no model and spends nothing.
    // A marked free check is left to freeCheckGate below, exactly as before.
    const aiCaller = await entitlementGate.requireVerifiedCallerOrAppCheck(req, res, reqPath, verification, {
      freeCheckRequest: freeCheckGate.isFreeCheckRequest(req, reqPath, verifiedUid),
    });
    if (aiCaller.refused) return;

    // ── Idempotent grading (LOW-END-1 R4) ─────────────────────────────────────
    // FIRST, before the free check, the limiter, entitlement and fair use: a retry of a
    // grade that already happened is answered from its stored result, so it can neither
    // spend a cap nor be charged again. A duplicate of a grade still IN FLIGHT waits for
    // it (bounded) instead of grading a second time. No Idempotency-Key, no verified uid
    // or a non-grading path -> null, and everything below runs exactly as before.
    const idempotent = await gradingIdempotency.begin(req, res, reqPath, verifiedUid);
    if (idempotent && idempotent.replay) return gradingIdempotency.replay(res, idempotent.replay);
    if (idempotent && idempotent.busy) return sendJson(res, 503, GRADING_IN_PROGRESS_BODY);

    // GRADE-SPEED-1 (4): the deploy-time cache warm-up (services/internalWarmup.cjs) proves itself with a
    // per-process secret over loopback and skips ONLY the HTTP limiter below (counted against nobody).
    const internalWarmup = internalWarmupLib.isInternalWarmupRequest(req, reqPath);

    // GRADE-SPEED-1 (2): start the fair-use TIER read now (read-only). It runs while the strictly ordered
    // steps below (free check, limiter, limits reservation, entitlement) proceed, and fairUse awaits the same
    // promise later. No refusal, counter or reservation moves; the order of refusals is untouched.
    fairUse.warmTier(verifiedUid, req, reqPath);
    // REVEAL-ANSWER-1 (review nit): the student's revealed-answer document, read early too (one doc per student; read-only).
    revealedAnswers.warm(req, verifiedUid, reqPath);

    // ── Free check (FREE-CHECK-1a) ───────────────────────────────────────────
    // Decided HERE, between verification and the limiter, because R6 must reach
    // the limiter: an admitted free check must not charge the shared per-IP
    // bucket, and entitlement (below) runs too late to prevent that. With
    // FREE_CHECK_ENABLED off, isFreeCheckRequest is false and this block is inert:
    // the limiter call and the entitlement gate below are exactly as before.
    let freeCheckAdmitted = false;
    if (freeCheckGate.isFreeCheckRequest(req, reqPath, verifiedUid)) {
      const admission = await freeCheckGate.admit(req, reqPath);
      if (!admission.admitted) return sendJson(res, admission.status, admission.body);
      freeCheckAdmitted = true;
      // GRADE-SPEED-1: carry the ADMITTED flag (never the raw marker header) to the handlers, which key the early scheme prepare on it.
      Object.defineProperty(req, '__ltFreeCheckAdmitted', { value: true, enumerable: false, configurable: true });
    }

    // FAIR-USE-1 (U4): a PREMIUM caller is never paused by the day's budget. The tier
    // is read ONLY when the 80% vision shed is about to fire, so every other request
    // pays nothing for it; a non-premium caller gets exactly the previous call.
    // FU-GLOBAL-SHED: the tier is now read for EVERY paid class at or past the 80% line (was
    // vision-only), because a verified premium caller also rides the margin above the hard ceiling.
    const premiumShedExempt = !internalWarmup && !freeCheckAdmitted && rateLimiter.needsTierRead(reqPath)
      && await fairUse.isPremium(verifiedUid, req);

    const verdict = internalWarmupLib.verdictFor(internalWarmup, () => (freeCheckAdmitted
      ? rateLimiter.check(req, reqPath, verifiedUid, { freeCheck: true })
      : premiumShedExempt
        ? rateLimiter.check(req, reqPath, verifiedUid, { premium: true })
        : rateLimiter.check(req, reqPath, verifiedUid, { tokenRejected, signedOut: aiCaller.signedOut })));
    if (!verdict.allowed) {
      return sendJson(res, verdict.status, verdict.body);
    }

    // ── Entitlement (GATE-1) ─────────────────────────────────────────────────
    // AFTER the caps (a request over its cap costs nothing and must not spend a
    // Firestore read) and BEFORE every route dispatch. Returns true only when it
    // has already sent a 402. For /api/step-solution it gates nothing here and
    // instead attaches a LAZY resolver the handler consults at its generation
    // branch, so bank-backed and cache-backed steps stay free AND pay for no read.
    //
    // An ADMITTED free check bypasses this gate and only it; entitlement.cjs is
    // byte-identical, so every non-free-check caller is decided exactly as before.
    // LIMITS-1 PR-2: the per-kind graded limits. A no-op unless LIMITS_ENFORCE=1. It may refuse a
    // trial student over a kind's weekly cap (409), or let a Basic student's first free grade of a
    // kind past the 402 ONCE (BASIC-CTFM-FREE-1, 26 Nov 2026: not chapter-test / full-mock - Basic's one free
    // marked test is the Test Series free test). Everyone else is decided exactly as before.
    const limitsVerdict = freeCheckAdmitted || !verifiedUid
      ? {}
      : await limits.gradingGate(req, res, reqPath, verifiedUid, {
          // TS-PACK-JOBFIX (review P0 #1): an owner's series-paper grade skips LIMITS-1 (the pack's 2-per-paper rule caps it).
          // TS-FREE-CHECK-1: so does a NON-owner's free-test grade (its own 2-per-paper rule caps it; no trial / Basic grade spent).
          seriesOwnerGrade: async (r) => (await testSeriesChecks.ownerSeriesGrade(r, verifiedUid)) === true
            || (await testSeriesChecks.freeTestGrade(r, verifiedUid)) === true,
          paperKeyOf: (r, surface) => {
            const pass = fairUseModule.verifyPaperPass(r.headers[fairUseModule.PAPER_HEADER], {
              uid: verifiedUid, surface, nowMs: Date.now(), secret: process.env[fairUseModule.PAPER_SECRET_ENV],
            });
            return pass ? pass.paperKey : null;
          },
        });
    if (limitsVerdict.refused) return;
    // TS-PACK-1: a LIMITS-1 bypass still passes through the gate, which then looks ONLY at a grade-worksheet request, ONLY
    // to keep a Test Series paper off the "first paper of each kind" allowance; everything else it serves as before.
    if (!freeCheckAdmitted && await entitlementGate.applyToRequest(req, res, reqPath, verifiedUid, verification, { limitsBypass: !!limitsVerdict.bypassEntitlement })) return;

    // METER-1 (M1): charge this request's model calls to the VERIFIED uid — the one the
    // limiter was handed above — and to nobody for a free check. Records only.
    bindRequestUid(verifiedUid, reqPath, { freeCheck: freeCheckAdmitted });

    // FAIR-USE-1 (U2/U3): grading endpoints only, verified trial/premium callers only.
    // Returns true only when FAIR_USE_ENFORCE=1 and it has already sent the 409/429.
    if (await fairUse.applyToRequest(req, res, reqPath, verifiedUid, { freeCheck: freeCheckAdmitted })) return;

    // FREECHECK-ONEQ-1: an ADMITTED free check on grade-worksheet grades ONLY the first question (kill switch
    // FREE_CHECK_ONE_QUESTION_DISABLED=1). Truncates the pre-read body; the handler and its grading are untouched.
    if (freeCheckAdmitted && reqPath === '/api/grade-worksheet') await freeCheckOneQuestion.apply(req, (r) => fairUseModule.preReadGradingBody(r, readJson));
  }

  // GRADING-JOBS-1 J1: a background grading job's status. A GET, so none of the POST pipeline
  // above ran: the route verifies the uid, scopes the read to it and caps itself.
  if (req.method === 'GET') {
    const jobPoll = reqPath.match(JOB_POLL_PATH_RE);
    if (jobPoll) return gradingJobsRoutes.handlePoll(req, res, jobPoll[1]);
  }

  // FAIR-USE-1 (U5): the verified caller's own allowances — percentages, never rupees.
  if (req.method === 'GET' && reqPath === USAGE_ME_PATH) {
    return fairUse.handleUsageMe(req, res);
  }

  // FAIR-USE-2 (F1): mint the verified caller's pass for one paper. 503 while
  // FAIR_USE_PAPER_SECRET is unset — the client then grades without a pass.
  if (req.method === 'POST' && reqPath === USAGE_PAPER_PATH) {
    return fairUse.handlePaperPass(req, res);
  }

  // LIMITS-1: the caller's own download counters, and the download mint.
  if (req.method === 'GET' && reqPath === USAGE_LIMITS_PATH) {
    return limits.handleLimitsMe(req, res);
  }
  if (req.method === 'POST' && reqPath === USAGE_LIMITS_DOWNLOAD_PATH) {
    return limits.handleDownloadMint(req, res);
  }
  if (req.method === 'POST' && reqPath === USAGE_LIMITS_QP_PATH) {
    return limits.handleQpMint(req, res);
  }
  if (req.method === 'POST' && reqPath === USAGE_LIMITS_DETAIL_PATH) {
    return limits.handleDetailClaim(req, res);
  }
  // FREE-TS-WEEKLY: the weekly Test Series open count for Basic / trial (a no-op when FREE_TS_WEEKLY_DISABLED=1).
  if (req.method === 'POST' && reqPath === USAGE_LIMITS_OPEN_PATH) {
    return limits.handleOpenMint(req, res);
  }

  const SHARE_SECRET = process.env.SESSION_SECRET;
  if (!SHARE_SECRET && (
    (req.method === 'POST' && req.url === '/api/share-token') ||
    (req.method === 'GET' && String(req.url || '').startsWith('/api/verify-share-token')) ||
    (req.method === 'GET' && String(req.url || '').startsWith('/api/shared-report'))
  )) {
    return sendJson(res, 503, { ok: false, error: 'Share feature unavailable: SESSION_SECRET not configured' });
  }

  if (req.method === 'POST' && req.url === '/api/share-token') {
    return shareRoutes.handleShareToken(req, res, SHARE_SECRET);
  }
  if (req.method === 'GET' && String(req.url || '').startsWith('/api/verify-share-token')) {
    return shareRoutes.handleVerifyShareToken(req, res, SHARE_SECRET);
  }
  if (req.method === 'GET' && String(req.url || '').startsWith('/api/shared-report')) {
    return shareRoutes.handleSharedReport(req, res, SHARE_SECRET);
  }

  // ── DPDP account erasure ─────────────────────────────────────────────────────
  // Owner-scoped and self-gating: the handler resolves the uid from the verified
  // token and 401s on empty BEFORE it does anything else. Nothing is passed in from
  // here — there is no uid parameter on this route by design.
  if (req.method === 'POST' && reqPath === ACCOUNT_ERASE_PATH) {
    return accountErasureRoutes.handleErase(req, res);
  }

  // ── DPDP data export ─────────────────────────────────────────────────────────
  // Owner-scoped and self-gating, exactly as the erasure above: the handler resolves
  // the uid from the verified token and 401s on empty before it reads anything. GET,
  // because reading your own data has no side effects — which also means the global
  // POST-only limiter at the top of this function never sees it, so the route carries
  // its own cap.
  if (req.method === 'GET' && reqPath === ACCOUNT_EXPORT_PATH) {
    return accountExportRoutes.handleExport(req, res);
  }
  if (req.method === 'POST' && reqPath === '/api/activity') return require('./routes/studentActivity.cjs').handleStudentActivity(req, res, { sendJson, firebaseAdmin, adminFirestore }); // STUDENT-ACTIVITY-1: signed-in students' section/event counts (first-party, admin-only; see the module)
  if (req.method === 'POST' && reqPath === '/api/trial/ensure-signup') return require('./routes/trialEnsure.cjs').handleEnsureSignupTrialRequest(req, res, { sendJson, verifiedCaller, firebaseAdmin, adminFirestore }); // TRIAL-SAVE-1: restores a NEW (<24h) account's sign-up trial whose browser write was lost; create-only transaction, verified uid, never for an older account (see the module)
  if (req.method === 'POST' && reqPath === '/api/signup-source') return require('./routes/signupSource.cjs').handleSignupSourceRequest(req, res, { sendJson, verifiedCaller, firebaseAdmin, adminFirestore, serverEvents }); // SOURCE-1: a NEW account's one-visit source, once, create-only, server-only (see the module)
  if ((req.method === 'GET' || req.method === 'POST') && reqPath === '/api/student-class') return require('./routes/studentClass.cjs').handleStudentClassRequest(req, res, { sendJson, verifiedCaller, firebaseAdmin, adminFirestore }); // C12-SIGNUP-FLOW-1: the student's class (10/12), set once at sign-up (create-only, <=15 min account) or by an explicit switch; studentClasses/{uid}, Admin SDK only (see the module)
  if (req.method === 'POST' && reqPath === '/api/signup-landing') return require('./routes/signupSource.cjs').handleSignupLandingRequest(req, res, { sendJson, verifiedCaller, firebaseAdmin, adminFirestore, serverEvents }); // C12-SIGNUP-FLOW-1: the first page a NEW account landed on after sign-up, once, onto its existing signupSources/{uid} (see the module)
  if (req.method === 'POST' && reqPath === '/api/whatsapp/optin') return require('./routes/whatsappOptIn.cjs').handleWhatsappOptInRequest(req, res, { sendJson, adminFirestore, telemetry }); // WHATSAPP-OPTIN-1: a visitor's WhatsApp number + consent tick on a free sample - waOptIns/{sha256(phone)}, Admin SDK only, per-IP limited, number never logged
  if (req.method === 'POST' && reqPath === '/api/metrics/visit') return require('./routes/visitMetrics.cjs').handleVisitMetricsRequest(req, res, { sendJson, firebaseAdmin, adminFirestore }); // QUICK-LEAVE-1: one anonymous visit beacon -> daily counters only (visitDaily); bots 204, per-IP cap, VISIT_METRICS_DISABLED=1 -> 204 (see the module)
  if (req.method === 'POST' && reqPath === '/api/metrics/geo') return require('./routes/visitorGeo.cjs').handleVisitorGeoRequest(req, res, { sendJson, firebaseAdmin, adminFirestore, verifiedCaller }); // VISITOR-GEO-1: approximate city (city/state/country from our Vercel edge, never the IP) -> daily counters (geoDaily) + signed-in student's approxCities/{uid}; bots 204, per-IP cap, VISITOR_GEO_DISABLED=1 -> 204 (see the module)
  if (req.method === 'POST' && reqPath === '/api/pay/checkout-outcome') return require('./routes/checkoutOutcome.cjs').handleCheckoutOutcomeRequest(req, res, { sendJson, adminFirestore, telemetry }); // CHECKOUT-LEAK-1: the Razorpay sheet's outcome + coarse browser family, merged onto an EXISTING recent payOrders record (analytics only, decides nothing; see the module)
  if (req.method === 'POST' && reqPath === '/api/pay/order-open') return require('./routes/checkoutOutcome.cjs').handleOrderOpenRequest(req, res, { sendJson, adminFirestore, telemetry }); // CHECKOUT-LEAK-1: is a recent order still unpaid? one boolean, for the next-visit parent hand-off
  // REVEAL-ANSWER-1: "I didn't answer this — show the answer" — recorded for the VERIFIED student; never a paid call.
  if (req.method === 'POST' && reqPath === revealedAnswersLib.REVEAL_ANSWER_PATH) return revealedAnswers.handleReveal(req, res);
  if (req.method === 'POST' && reqPath === '/api/pack-sample-seen') return require('./routes/packSampleSeen.cjs').handlePackSampleSeenRequest(req, res, { sendJson, verifiedCaller, firebaseAdmin, adminFirestore }); // SAMPLE-FOLLOWUP-1: a SIGNED-IN student saved a pack's free sample - first save per pack, in their own nudgeEmails row (see the module)
  if ((req.method === 'GET' || req.method === 'POST') && reqPath === GUEST_EMAIL_UNSUBSCRIBE_PATH) return nudgeEmailer.handleGuestUnsubscribe(req, res, reqUrlRaw); // GUEST-ABANDON-1: the guest checkout email's stop link (HMAC over the email key; GET confirms, POST records emailSuppression/{key})
  if ((req.method === 'GET' || req.method === 'POST') && reqPath === TRIAL_EMAIL_UNSUBSCRIBE_PATH) return trialEndingEmailer.handleUnsubscribe(req, res, reqUrlRaw); // TRIAL-END-1: the trial email's unsubscribe link (HMAC token; GET confirms, POST records; see services/trialEndingEmail.cjs)

  // ── Payments (RAZORPAY-1) ────────────────────────────────────────────────────
  // Self-gating: each handler answers 404 while PAYMENTS_ENABLED is off, resolves the
  // verified uid itself (order/verify) or checks the Razorpay signature over the RAW
  // body (webhook). Nothing above this point reads a request body.
  if (req.method === 'POST' && reqPath === PAY_ORDER_PATH) return paymentRoutes.handleOrder(req, res);
  if (req.method === 'POST' && reqPath === PAY_VERIFY_PATH) return paymentRoutes.handleVerify(req, res);
  if (req.method === 'POST' && reqPath === PAY_WEBHOOK_PATH) return paymentRoutes.handleWebhook(req, res);
  if (req.method === 'POST' && reqPath === PAY_STATUS_PATH) return paymentRoutes.handleStatus(req, res); // PAY-STATUS-1
  if (req.method === 'GET' && reqPath === PACKS_MINE_PATH) return packRoutes.handleMine(req, res); // PACKS-SERVER-1
  if (req.method === 'POST' && reqPath === PACKS_FILE_LINK_PATH) return packRoutes.handleFileLink(req, res); // SERVER-PDF-1 PR-B: one stamped file, 15-minute link (404 while PACK_SERVER_PDF_DISABLED)
  if (req.method === 'POST' && reqPath === PACKS_ZIP_LINK_PATH) return packRoutes.handleZipLink(req, res); // SERVER-PDF-1 PR-B: one group as a ZIP
  if (req.method === 'POST' && reqPath === PACKS_CC27_LINK_PATH) return packRoutes.handleCc27Link(req, res); // CC27-SITE-1
  if (req.method === 'POST' && reqPath === PACKS_BONUS_LINK_PATH) return packRoutes.handleBonusLink(req, res); // BONUS-BOOK-1: CBQ Pack complete book (hidden until uploaded)
  if (req.method === 'GET' && reqPath === FREE_LIST_PATH) return freeResourceRoutes.handleList(req, res); // FREE-RES-1: public list, no storage paths
  if (req.method === 'POST' && reqPath === FREE_LINK_PATH) return freeResourceRoutes.handleLink(req, res); // FREE-RES-1: signed-in only, 15-minute signed link
  // GST-INVOICE-1 - read-only. checkout-context is behind PAYMENTS_ENABLED, the invoice list behind GST_INVOICE_ENABLED;
  // a PDF is served only for an invoice already issued (buyer's uid, or the signed guest link). Admin: ADMIN_FIREBASE_UIDS.
  if (req.method === 'GET' && reqPath === GST_CHECKOUT_CONTEXT_PATH) return gstInvoiceRoutes().handleCheckoutContext(req, res);
  if (req.method === 'GET' && reqPath === GST_INVOICES_PATH) return gstInvoiceRoutes().handleMyInvoices(req, res);
  if (req.method === 'GET' && reqPath === GST_INVOICE_PDF_PATH) return gstInvoiceRoutes().handleInvoicePdf(req, res, reqUrlRaw);
  if (req.method === 'GET' && reqPath === GST_ADMIN_STATUS_PATH) return gstInvoiceRoutes().handleAdminStatus(req, res, reqUrlRaw);
  if (req.method === 'GET' && reqPath === GST_ADMIN_EXPORT_PATH) return gstInvoiceRoutes().handleAdminExport(req, res, reqUrlRaw);
  if (req.method === 'POST' && reqPath === GST_ADMIN_ISSUE_PATH) return gstInvoiceRoutes().handleAdminIssue(req, res); // "Issue now", same ADMIN_FIREBASE_UIDS gate, same-origin
  // GST-INVOICE-BACKDATE-1: the signed-out state form (signed, expiring link) and the admin past-sales list / send.
  if (req.method === 'GET' && reqPath === GST_INVOICE_DETAILS_PATH) return gstInvoiceRoutes().handleInvoiceDetailsGet(req, res, reqUrlRaw);
  if (req.method === 'POST' && reqPath === GST_INVOICE_DETAILS_PATH) return gstInvoiceRoutes().handleInvoiceDetailsPost(req, res);
  if (req.method === 'POST' && reqPath === GST_ORDER_DETAILS_PATH) return gstInvoiceRoutes().handleOrderDetailsPost(req, res); // GST-AFTER-PAY-1
  if (req.method === 'GET' && reqPath === GST_ADMIN_PAST_SALES_PATH) return gstInvoiceRoutes().handleAdminPastSales(req, res);
  if (req.method === 'POST' && reqPath === GST_ADMIN_PAST_SALES_SEND_PATH) return gstInvoiceRoutes().handleAdminSendForms(req, res);
  // ASK-PARENTS-PAY-1 — self-gating exactly like the three above (404 while dark).
  if (req.method === 'POST' && reqPath === PARENT_LINK_PATH) return parentPayRoutes.handleMintLink(req, res);
  if (req.method === 'POST' && reqPath === PARENT_VIEW_PATH) return parentPayRoutes.handleView(req, res);
  if (req.method === 'POST' && reqPath === PARENT_ORDER_PATH) return parentPayRoutes.handleOrder(req, res);
  if (req.method === 'POST' && reqPath === PARENT_VERIFY_PATH) return parentPayRoutes.handleVerify(req, res);
  // PAY-PHONE-1 — self-gating (404 while dark); the claim resolves the verified uid + phone itself (401 on none).
  if (req.method === 'POST' && reqPath === GUEST_ORDER_PATH) return guestPayRoutes.handleOrder(req, res);
  if (req.method === 'POST' && reqPath === GUEST_VERIFY_PATH) return guestPayRoutes.handleVerify(req, res);
  if (req.method === 'POST' && reqPath === GUEST_ORDER_STATUS_PATH) return guestPayRoutes.handleOrderStatus(req, res); // PAY-RETURN-1
  if (req.method === 'POST' && reqPath === GUEST_CLAIM_PATH) return guestPayRoutes.handleClaim(req, res);
  // SELFPAY-ATTACH-1 - self-gating (404 while CHECKOUT_SELF_ATTACH_DISABLED or checkout-who is dark); signed out, Razorpay's signature is the proof.
  if (req.method === 'POST' && reqPath === GUEST_ATTACH_PATH) return guestPayRoutes.handleAttach(req, res);
  if (req.method === 'POST' && reqPath === GUEST_RECEIPT_PATH) return guestPayRoutes.handleReceipt(req, res);
  if (req.method === 'POST' && reqPath === GUEST_GST_DETAILS_PATH) return guestPayRoutes.handleGstDetails(req, res); // GST-AFTER-PAY-1
  if (req.method === 'POST' && reqPath === GUEST_PROOF_CLAIM_PATH) return guestPayRoutes.handleClaimWithProof(req, res); // PUT-ON-THIS-ACCOUNT-1
  if (req.method === 'POST' && reqPath === GUEST_ZIP_LINK_PATH) return guestPayRoutes.handleZipLink(req, res); // GUEST-ZIP-1
  if (req.method === 'POST' && reqPath === MOVE_TO_OTHER_PATH) return moveToOtherRoutes.handleMoveToOther(req, res);
  // EMAIL-CODE-1 - self-gating (404 while dark); no auth (the code is the proof), per-IP and per-email limits inside.
  if (req.method === 'POST' && reqPath === EMAIL_CODE_SEND_PATH) return emailCodeRoutes.handleSend(req, res);
  if (req.method === 'POST' && reqPath === EMAIL_CODE_VERIFY_PATH) return emailCodeRoutes.handleVerify(req, res);
  // PARENT-REPORT-1 - self-gating: the link route resolves the verified uid itself (401 on
  // none); the view route reads only the stored snapshot its token names.
  if (req.method === 'POST' && reqPath === PARENT_REPORT_LINK_PATH) return parentReportRoutes.handleMintLink(req, res);
  if (req.method === 'POST' && reqPath === PARENT_REPORT_VIEW_PATH) return parentReportRoutes.handleView(req, res);

  // PARENT-REPORT-LINK-1 - POST|GET /api/parent-report, GET /api/parent-report/:token (public), POST .../:token/revoke.
  // The dispatcher never claims the existing POST /link and /view paths above.
  {
    const handled = parentFullReportRoutes.route(req, res, reqPath);
    if (handled) return handled;
  }

  // ── QR answer handoff ────────────────────────────────────────────────────────
  // ORDER IS LOAD-BEARING: '/api/qr-upload/new' must be matched BEFORE the
  // POST token pattern, or the literal "new" would be parsed as an upload token.
  if (req.method === 'POST' && reqPath === '/api/qr-upload/new') {
    return qrUploadRoutes.handleMint(req, res);
  }
  {
    const qrPickupMatch = reqPath.match(/^\/api\/qr-upload\/pickup\/([^/]+)$/);
    if (req.method === 'GET' && qrPickupMatch) {
      return qrUploadRoutes.handlePickup(req, res, qrPickupMatch[1]);
    }
    const qrStatusMatch = reqPath.match(/^\/api\/qr-upload\/([^/]+)\/status$/);
    if (req.method === 'GET' && qrStatusMatch) {
      return qrUploadRoutes.handleStatus(req, res, qrStatusMatch[1]);
    }
    const qrUploadMatch = reqPath.match(/^\/api\/qr-upload\/([^/]+)$/);
    if (req.method === 'POST' && qrUploadMatch) {
      return qrUploadRoutes.handleUpload(req, res, qrUploadMatch[1]);
    }
  }

  if (req.method === 'GET' && (req.url === '/health' || req.url === '/api/health')) {
    return sendJson(res, 200, {
      ok: true,
      service: 'lazytopper-ai-server',
      ...(require('./services/stagingMode.cjs').isStaging() ? { staging: true } : {}), // STAGING-SWITCH-1
      providers: {
        gemini: {
          active: !config.STUB_MODE,
          model: config.GEMINI_MODEL,
          auth: config.HAS_DIRECT_KEY ? 'direct-key' : (config.HAS_REPLIT_PROXY ? 'replit-proxy' : 'none'),
          routes: ['tutoring_chat', 'step_solution'],
        },
        anthropic: {
          active: config.HAS_ANTHROPIC_PROXY,
          modelSonnet: config.CLAUDE_MODEL_SONNET,
          modelHaiku: config.CLAUDE_MODEL_HAIKU,
          auth: config.HAS_ANTHROPIC_PROXY ? 'replit-proxy' : 'none',
          routes: ['visual_generation', 'factual_queries'],
        },
      },
      routing: {
        visual: config.HAS_ANTHROPIC_PROXY ? `claude:${config.CLAUDE_MODEL_SONNET}` : `gemini:${config.GEMINI_MODEL}`,
        factual: config.HAS_ANTHROPIC_PROXY ? `claude:${config.CLAUDE_MODEL_HAIKU}` : `gemini:${config.GEMINI_MODEL}`,
        chat: `gemini:${config.GEMINI_MODEL}`,
      },
      maxHistoryTurns: config.MAX_HISTORY_TURNS,
      stub: config.STUB_MODE,
      node: process.version,
    });
  }

  if (req.method === 'GET' && String(req.url || '').startsWith('/api/cbse-exam-date')) {
    try {
      const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const studentClass = String(reqUrl.searchParams.get('class') || '10');
      const result = await getCbseExamDateInfo(studentClass);
      return sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: 'Failed to resolve CBSE exam date', details: err?.message || String(err) });
    }
  }

  // 2026-10-11 HARDEN-1 PR-2 (D8/D75): /api/generate-diagram and /api/generate-visual are
  // REMOVED — freehand AI SVG/HTML is banned and the last student caller went in #1077. Both
  // paths now fall through to the 404 below and never reach a model.

  if (req.method === "POST" && reqPath === "/api/session/start") {
    let reqJson;
    try { reqJson = await readJson(req); } catch { return sendJson(res, 400, { ok: false, error: "Invalid JSON" }); }
    const result = startSessionHandler(req, reqJson || {});
    return sendJson(res, result.status, result.body);
  }

  if (req.method === "GET" && /^\/api\/session\/[^/]+$/.test(reqPath)) {
    const sessionId = decodeURIComponent(reqPath.split("/")[3] || "");
    const result = getSessionHandler(req, sessionId);
    return sendJson(res, result.status, result.body);
  }

  if (req.method === "POST" && /^\/api\/session\/[^/]+\/submit$/.test(reqPath)) {
    let reqJson;
    try { reqJson = await readJson(req); } catch { return sendJson(res, 400, { ok: false, error: "Invalid JSON" }); }
    const sessionId = decodeURIComponent(reqPath.split("/")[3] || "");
    const result = submitSessionHandler(req, sessionId, reqJson || {});
    return sendJson(res, result.status, result.body);
  }

  if (req.method === 'POST' && req.url === '/api/tutor-feedback') {
    let reqJson;
    try { reqJson = await readJson(req); } catch { return sendJson(res, 400, { error: 'Invalid JSON' }); }
    try {
      const record = persistTutorFeedback(reqJson, config.FEEDBACK_DIR, config.FEEDBACK_FILE);
      return sendJson(res, 200, { ok: true, record });
    } catch (e) {
      return sendJson(res, 400, { error: e?.message || 'Failed to store feedback' });
    }
  }

  // Tutor surface (Stage 1) — fresh /api/tutor, NOT /api/mentor (D-TUT-12).
  if (req.method === 'POST' && req.url === '/api/tutor') {
    return tutorRoute.handleTutorRequest(req, res);
  }
  // MLT-RETIRE-1: retired — 410, no body read, no model, no pool, no meter (routes/moreLikeThis.cjs).
  if (req.method === 'POST' && reqPath === '/api/more-like-this') {
    return moreLikeThisRoute.handlePost(req, res);
  }
  if (req.method === 'POST' && req.url === '/api/step-solution') {
    return questionRoutes.handleStepSolution(req, res);
  }
  if (req.method === 'POST' && req.url === '/api/check-solution') {
    return questionRoutes.handleCheckSolution(req, res);
  }
  if (req.method === 'POST' && req.url === '/api/detect-question') {
    return questionRoutes.handleDetectQuestion(req, res);
  }
  if (req.method === 'POST' && req.url === '/api/grade-worksheet') {
    return questionRoutes.handleGradeWorksheet(req, res);
  }

  // The seven /api/user/progress/* routes (get, sync, xp, streak, focus, mastery,
  // mission) were REMOVED with routes/userProgress.cjs — XP, streaks, Focus Mix,
  // Study Plan, Daily Mission and Dashboard are retired design, and the endpoints
  // had been returning 503 in production because DATABASE_URL is unset. They now
  // fall through to the 404 below. The client-side dbSyncService callers still
  // fire at these paths and still swallow the failure silently
  // ([FU-DBSYNC-CLIENT-CALLERS-DEAD]) — a 404 and a 503 are indistinguishable to
  // them, because every write is `(async()=>{...})().catch(()=>{})` and the only
  // read does `if (!res.ok) return;`.
  //
  // ★ This removal is what makes provisioning DATABASE_URL SAFE: it now powers
  // only the stepSolution.cjs model-solution cache, and can no longer silently
  // create and populate a user_progress table for retired features.

  if (req.method === 'GET' && reqPath === '/api/ai-questions') {
    return aiQuestionsRoute.handleGet(req, res);
  }
  if (req.method === 'POST' && reqPath === '/api/ai-questions') {
    return aiQuestionsRoute.handlePost(req, res);
  }

  if (req.method === 'POST' && reqPath === '/api/questions/report') {
    return questionReportRoutes.handlePostReport(req, res);
  }
  if (req.method === 'GET' && reqPath === '/api/admin/question-reports') {
    return questionReportRoutes.handleGetReports(req, res);
  }
  {
    const resolveMatch = reqPath.match(/^\/api\/admin\/question-reports\/(\d+)\/resolve$/);
    if (req.method === 'PATCH' && resolveMatch) {
      return questionReportRoutes.handleResolveReport(req, res, resolveMatch[1]);
    }
  }

  // C&I PR-3 (Gate 2b): admin-gated model-solution cache eviction/regeneration
  // (ADMIN_FIREBASE_UIDS Bearer identity, fail-closed inside the route). Owner
  // tooling only (curl/Postman) — deliberately NOT in the browser CORS preflight
  // list above.
  if (req.method === 'POST' && reqPath === '/api/admin/solution-cache/evict') {
    return adminSolutionCacheRoutes.handleEvict(req, res);
  }
  if (req.method === 'POST' && reqPath === '/api/admin/solution-cache/regenerate') {
    return adminSolutionCacheRoutes.handleRegenerate(req, res);
  }

  // Token + rate-limit telemetry read-out (ADMIN_FIREBASE_UIDS Bearer identity,
  // fail-closed inside the route). Owner tooling only — deliberately NOT in the
  // browser CORS preflight list above, exactly like the solution-cache admin
  // routes: it is read with curl, never from the app.
  if (req.method === 'GET' && reqPath === '/api/admin/token-telemetry') {
    return adminTelemetryRoutes.handleGetTokenTelemetry(req, res);
  }
  if (req.method === 'GET' && (reqPath === '/api/admin/students' || reqPath.startsWith('/api/admin/students/'))) return require('./routes/adminStudents.cjs').handleAdminStudents(req, res, { sendJson, sendJsonWithHeaders, firebaseAdmin, adminFirestore, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // STUDENT-ACTIVITY-1 PR-2: admin "Students" page, READ-ONLY, behind the shared ADMIN_FIREBASE_UIDS gate (see the module)
  // CHECKS-POLICY-1: "Report a marking issue" (student: create + own list, verified uid) and the admin review list + resolve (SAME
  // ADMIN_FIREBASE_UIDS gate). A free re-mark adds one check to the paper's per-paper key, decided by the server.
  if (markingReportsLib.isMarkingReportsPath(req.method, reqPath)) return markingReports.handle(req, res, reqPath);
  if ((req.method === 'GET' && reqPath === '/api/admin/key-disputes') || (req.method === 'POST' && reqPath === '/api/admin/key-disputes/resolve')) return require('./routes/adminKeyDisputes.cjs').handleAdminKeyDisputes(req, res, { sendJson, sendJsonWithHeaders, readJson, adminFirestore, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // TUTOR-KEY-TRUST-1: disputed answer keys queue, behind the SAME ADMIN_FIREBASE_UIDS gate; same-origin from /admin/students
  if (req.method === 'GET' && reqPath === '/api/admin/ai-cost-daily') return require('./routes/adminAiCostDaily.cjs').handleAdminAiCostDaily(req, res, { sendJson, sendJsonWithHeaders, adminFirestore, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // COST-TRUTH-1: true daily AI cost (every Gemini call), read-only, SAME ADMIN_FIREBASE_UIDS gate; same-origin from /admin/students
  if (req.method === 'GET' && reqPath === '/api/admin/visit-quality') return require('./routes/adminVisitQuality.cjs').handleAdminVisitQuality(req, res, { sendJson, sendJsonWithHeaders, adminFirestore, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // QUICK-LEAVE-1: quick-leave rate by source x landing page, read-only, SAME ADMIN_FIREBASE_UIDS gate; same-origin from /admin/students
  if (req.method === 'GET' && reqPath === '/api/admin/visitors-by-city') return require('./routes/adminVisitorsByCity.cjs').handleAdminVisitorsByCity(req, res, { sendJson, sendJsonWithHeaders, adminFirestore, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // VISITOR-GEO-1: visits / sign-ups / checkouts / buyers / revenue by approximate city, read-only, counts only, SAME ADMIN_FIREBASE_UIDS gate
  if (req.method === 'GET' && reqPath === '/api/admin/mistake-split') return require('./routes/adminMistakeSplit.cjs').handleAdminMistakeSplit(req, res, { sendJson, sendJsonWithHeaders, adminFirestore, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // MISTAKE-SPLIT-1: mistake-type totals across all students, read-only, counts only, SAME ADMIN_FIREBASE_UIDS gate
  if (req.method === 'GET' && reqPath === '/api/admin/purchases/buyer-areas') return require('./routes/adminBuyerAreas.cjs').handleAdminBuyerAreas(req, res, { sendJson, sendJsonWithHeaders, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // BUYER-GEO-1: paying buyers by state / PIN area (counts + revenue only, k>=3 per full PIN), read-only, SAME ADMIN_FIREBASE_UIDS gate
  if (req.method === 'GET' && reqPath === '/api/admin/purchases') return require('./routes/adminPurchases.cjs').handleAdminPurchases(req, res, { sendJson, sendJsonWithHeaders, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // ADMIN-PURCHASES-1: who bought what, read-only, SAME ADMIN_FIREBASE_UIDS gate
  if (req.method === 'GET' && reqPath === '/api/admin/purchases/click-conversions') return require('./routes/adminPurchases.cjs').handleAdminClickConversions(req, res, { sendJson, sendJsonWithHeaders, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // CLICKID-1: Google Ads offline click-conversion CSV, read-only, SAME ADMIN_FIREBASE_UIDS gate
  if (req.method === 'GET' && reqPath === '/api/admin/unpaid-orders') return require('./routes/adminUnpaidOrders.cjs').handleAdminUnpaidOrders(req, res, { sendJson, sendJsonWithHeaders, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // UNPAID-ORDERS-LIST-1: ordered-not-paid list, read-only, SAME ADMIN_FIREBASE_UIDS gate; contact masked unless the order carries the WhatsApp consent tick
  if (req.method === 'POST' && reqPath === '/api/admin/purchases/move') return require('./routes/adminPurchases.cjs').handleAdminMovePurchase(req, res, { sendJson, sendJsonWithHeaders, readJson, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // ADMIN-MOVE-1: admin moves one paid pack order to another account, SAME ADMIN_FIREBASE_UIDS gate; same-origin from /admin/students
  if (req.method === 'POST' && reqPath === '/api/admin/accounts/merge-real') return require('./routes/adminPurchases.cjs').handleAdminMergeReal(req, res, { sendJson, sendJsonWithHeaders, readJson, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // ADMIN-MERGE-REAL-1: admin merges two REAL accounts, SAME admin gate
  if (req.method === 'POST' && reqPath === '/api/admin/accounts/merge') return require('./routes/adminPurchases.cjs').handleAdminMergeAccount(req, res, { sendJson, sendJsonWithHeaders, readJson, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // ADMIN-MOVE-1: admin merges an account created at payment into the student's real account, SAME admin gate
  if (req.method === 'POST' && reqPath === '/api/admin/students/set-class') return require('./routes/adminSetStudentClass.cjs').handleAdminSetStudentClass(req, res, { sendJson, sendJsonWithHeaders, readJson, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // ADMIN-SET-CLASS-1: admin sets a student's class (10/12) in studentClasses/{uid} with an adminMoves audit entry, SAME ADMIN_FIREBASE_UIDS gate; same-origin from /admin/students
  if (req.method === 'POST' && reqPath === '/api/admin/extend-premium') return require('./routes/adminExtendPremium.cjs').handleAdminExtendPremium(req, res, { sendJson, sendJsonWithHeaders, readJson, adminFirestore, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // ADMIN-EXTEND-1: extend Premium by N days at price 0 (feedback-call reward), behind the SAME ADMIN_FIREBASE_UIDS gate as the Students page; same-origin from /admin/students, so no CORS preflight entry
  if (req.method === 'POST' && reqPath === '/api/admin/grant-series') return require('./routes/adminGrantSeries.cjs').handleAdminGrantSeries(req, res, { sendJson, sendJsonWithHeaders, readJson, adminFirestore, firebaseAdmin, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // ADMIN-GRANT-SERIES-1: give one Test Series free (price 0, no order, not a sale), SAME ADMIN_FIREBASE_UIDS gate; same-origin from /admin/students

  if (req.method === 'POST' && reqPath === OPS_REPORT_SEND_NOW_PATH) return opsReporter.handleSendNow(req, res, { sendJson, requireAdmin: adminTelemetryRoutes.requireFirebaseAdmin }); // OPS-REPORT-1: send the daily report now to OPS_REPORT_TO, behind the SAME ADMIN_FIREBASE_UIDS gate; owner tooling (curl), so no CORS preflight entry

  if (req.method === 'POST' && reqPath === '/api/admin/warm-question-pool') {
    const adminSecret = process.env.WARM_POOL_ADMIN_SECRET;
    if (!adminSecret) {
      return sendJson(res, 503, { ok: false, error: 'Endpoint disabled: WARM_POOL_ADMIN_SECRET env var is not configured' });
    }
    const providedKey = req.headers['x-admin-key'] || '';
    if (providedKey !== adminSecret) {
      return sendJson(res, 401, { ok: false, error: 'Unauthorized: valid X-Admin-Key header required' });
    }
    if (_warmPoolRunning) {
      return sendJson(res, 409, { ok: false, error: 'A warm-pool run is already in progress. Check server logs for progress.' });
    }
    let reqJson = {};
    try { reqJson = await readJson(req); } catch (_) {}
    const delayMs = Number(reqJson.delayMs ?? 300);
    sendJson(res, 202, { ok: true, message: 'Pool warm run started in background. Check server logs for progress.' });
    _warmPoolRunning = true;
    warmPoolRunner.runWarmPool({ delayMs }).catch(
      (e) => console.error('[warm] runWarmPool error:', e.message)
    ).finally(() => { _warmPoolRunning = false; });
    return;
  }

  // STORED-RATE-1 R4 — the owner's manual pass grant until Razorpay (which will call
  // grantPass directly). Guarded EXACTLY like warm-question-pool above: fail-closed
  // 503 when PASS_ADMIN_SECRET is unset, 401 on a mismatched X-Admin-Key, same compare.
  // Owner tooling only (curl) — deliberately NOT in the browser CORS preflight list.
  // Only {uid, passType, paymentRef} are read from the body; price, offer and dates
  // are computed server-side in passGrant.cjs and any other body field is ignored.
  if (req.method === 'POST' && reqPath === '/api/admin/grant-pass') {
    const adminSecret = process.env.PASS_ADMIN_SECRET;
    if (!adminSecret) {
      return sendJson(res, 503, { ok: false, error: 'Endpoint disabled: PASS_ADMIN_SECRET env var is not configured' });
    }
    const providedKey = req.headers['x-admin-key'] || '';
    if (providedKey !== adminSecret) {
      return sendJson(res, 401, { ok: false, error: 'Unauthorized: valid X-Admin-Key header required' });
    }
    let reqJson;
    try { reqJson = await readJson(req); } catch (_) { return sendJson(res, 400, { ok: false, error: 'Invalid JSON' }); }
    const { grantPass, PassGrantInputError } = require('./services/passGrant.cjs');
    if (!adminFirestore) {
      return sendJson(res, 503, { ok: false, error: 'firebase-admin Firestore is not initialised on this deploy' });
    }
    try {
      const body = reqJson && typeof reqJson === 'object' ? reqJson : {};
      const result = await grantPass(
        { uid: body.uid, passType: body.passType, paymentRef: body.paymentRef },
        { firestore: adminFirestore },
      );
      return sendJson(res, 200, { ok: true, replayed: result.replayed, pass: result.pass });
    } catch (e) {
      if (e instanceof PassGrantInputError) return sendJson(res, 400, { ok: false, error: e.message });
      console.error('[grant-pass] grant failed:', e && e.message);
      return sendJson(res, 500, { ok: false, error: 'Pass grant failed' });
    }
  }

  return sendJson(res, 404, { error: 'Not Found' });
}

// GRACEFUL-DEPLOY (owner 2026-10-07): a redeploy loses no grading work. On SIGTERM (forwarded by the
// parent, artifacts/api-server) new requests get an honest retryable 503, requests in flight and
// background grading jobs run to the end, then the process exits; at the deadline, jobs still live end
// `interrupted` exactly as before. Installed whatever the GRADING_JOBS switch says (off, there are
// simply no jobs to wait for). See services/gracefulDrain.cjs.
const { createGracefulDrain } = require('./services/gracefulDrain.cjs');
const gracefulDrain = createGracefulDrain({
  jobs: gradingJobs,
  corsOrigin: config.CORS_ORIGIN,
  log: (line) => console.warn(line),
});

const server = gracefulDrain.attach(http.createServer(gracefulDrain.wrap((req, res) => {
  return runWithRequestContext(() => handleRequest(req, res)).catch((e) => {
    console.error(e);
    sendJson(res, 500, { error: 'Unhandled server error', details: e.message });
  });
})));

process.once('SIGTERM', () => { void gracefulDrain.begin('SIGTERM'); });

server.listen(config.PORT, () => {
  console.log(`LazyTopper AI server running on port ${config.PORT}`);
  const envUsedLabel = config.ENV_USED.length ? config.ENV_USED.join(',') : '';
  const tutorModelLabel = config.GEMINI_TUTOR_MODEL !== config.GEMINI_MODEL
    ? `base=${config.GEMINI_MODEL}, tutor=${config.GEMINI_TUTOR_MODEL}`
    : config.GEMINI_MODEL;
  console.log(
    `Gemini: ${config.STUB_MODE ? 'OFF' : 'ON'} (${tutorModelLabel}) | Auth: ${config.HAS_DIRECT_KEY ? 'direct-key' : (config.HAS_REPLIT_PROXY ? 'replit-proxy' : 'none')}`
  );
  console.log(
    `Claude: ${config.HAS_ANTHROPIC_PROXY ? 'ON' : 'OFF'} (sonnet=${config.CLAUDE_MODEL_SONNET}, haiku=${config.CLAUDE_MODEL_HAIKU}) | Auth: ${config.HAS_ANTHROPIC_PROXY ? 'replit-proxy' : 'none'}`
  );
  console.log(
    `Routing: visual→${config.HAS_ANTHROPIC_PROXY ? 'claude-sonnet' : 'gemini'} | chat→gemini | MaxHistory: ${config.MAX_HISTORY_TURNS} turns`
  );
  if (envUsedLabel) console.log(`EnvUsed: ${envUsedLabel}`);
  // STAGING-SWITCH-1 — prints what LT_STAGING suppresses (nothing when it is off). Each scheduler/sender also checks the switch itself.
  require('./services/stagingMode.cjs').bootLines().forEach((line) => console.log(line));

  // TRIAL-END-1 — prints its mode (OFF / DRY RUN / SENDING) and arms nothing when OFF.
  trialEndingEmailer.schedule();
  // EMAIL-NUDGE-1 — prints its mode and arms nothing when OFF.
  nudgeEmailer.schedule();
  // OPS-REPORT-1 — prints its mode and arms nothing when OFF.
  opsReporter.schedule();
  // GST-INVOICE-2a — the hourly drain of queued invoice emails; armed ONLY while invoicing AND payment email are on.
  if (gstInvoicer.config.enabled && paymentReceiptEmailer.config.mode === 'send') paymentReceiptEmailer.startInvoiceEmailRunner();
  // RECEIPT-EMAIL-1 — the hourly sweep of attach-order receipts the hold deferred; its own timer, whatever invoicing says.
  paymentReceiptEmailer.startHeldReceiptRunner();
  // UNCLAIMED-ALERT-1 — hold-end delivery sweep + one owner alert per paid order on no account. Own switches; restart-safe.
  require('./services/unclaimedOrders.cjs')
    .createUnclaimedSweeper({
      db: adminFirestore,
      telemetry,
      deliver: (input) => guestPayRoutes.afterRecipientPaid(input),
      send: (mail) => paymentReceiptEmailer.rails.send(mail),
      canSend: () => paymentReceiptEmailer.rails.canSend(),
      maskPhone: require('./services/guestPay.cjs').maskIndianMobile,
      maskMail: require('./services/guestPay.cjs').maskEmail,
      log: (line) => console.log(line),
    })
    .start();
  // AI-BILLING-ALERT-1 — owner email (AI_ALERT_TO, else OPS_REPORT_TO) + WhatsApp (OWNER_ALERT_WHATSAPP + CALLMEBOT_APIKEY)
  // + Telegram (TELEGRAM_ALERT_BOT_TOKEN + TELEGRAM_ALERT_CHAT_ID; AI-ALERT-TELEGRAM-1)
  // when Gemini fails on the key / billing; email uses the SAME
  // Resend rails as the unclaimed alert. The gateway reports to this instance fire-and-forget. This configure() call is
  // what ARMS it: until here (and in every script / eval that never calls it) it logs only, whatever the env says.
  {
    const aiBillingAlert = require('./services/aiBillingAlert.cjs');
    aiBillingAlert.configure({
      send: (mail) => paymentReceiptEmailer.rails.send(mail),
      canSend: () => paymentReceiptEmailer.rails.canSend(),
      log: (line) => console.warn(line),
    });
    console.log(aiBillingAlert.describe());
    // AI-ALERT-TELEGRAM-1: token set but no TELEGRAM_ALERT_CHAT_ID -> read getUpdates ONCE and LOG the latest PRIVATE chat
    // id to copy into the env. Never sends, never adopts it, never a group/channel, never logs the token. Not awaited.
    void aiBillingAlert.bootTelegramHelp();
  }
  // CLICKID-1 — the daily sweep that nulls ad click ids 90 days after the order (AD_CLICK_SWEEP_DISABLED=1 arms nothing).
  require('./services/adClick.cjs').createAdClickSweeper({ db: adminFirestore, log: (line) => console.log(line) }).start();
  // VISITOR-GEO-1 — the daily sweep that deletes approxCities rows not seen for 365 days (APPROX_CITY_SWEEP_DISABLED=1 arms nothing).
  require('./routes/visitorGeo.cjs').createApproxCitySweeper({ db: adminFirestore, log: (line) => console.log(line) }).start();
  // GST-INVOICE-BACKDATE-1 — the hourly drain of state forms + reminders; armed only with invoicing, email and the link secret.
  gstBackdate.startRunner();

  // ── Unattended question generation ────────────────────────────────────────
  // ★ GATE FIRST, SCHEMA SECOND. Resolve and PRINT the state of every path
  // that can reach Gemini without a student before anything is armed and
  // before the table exists. The 2026-08-05 log announced the recurring job
  // as disabled and then started a full generation run anyway; these lines
  // name each path individually so that cannot recur silently.
  const warmGates = resolveWarmPoolGates({
    env: process.env,
    stubMode: config.STUB_MODE,
    topUpIntervalMs: config.WARM_POOL_TOP_UP_INTERVAL_MS,
  });
  warmGates.logLines.forEach((line) => console.log(line));

  scheduleWarmPool({
    gates: warmGates,
    runWarmPool: (opts) => warmPoolRunner.runWarmPool(opts),
    isRunning: () => _warmPoolRunning,
    setRunning: (v) => { _warmPoolRunning = v; },
  });

  // Schema, AFTER the gate. DDL only — no Gemini call, nothing scheduled.
  // The table is ensured whenever a database is configured, independently of whether the
  // warm pool is armed. (MLT-RETIRE-1: the student-triggered "More like this" pool reader and
  // writer are gone; the warm pool's saveToPool is the remaining writer.)
  if (!config.STUB_MODE && process.env.DATABASE_URL) {
    ensureGeneratedQuestionsTable().catch(
      (e) => console.warn('[gen-q-schema] ensure failed:', e.message)
    );
    // FU-STEP-SOLUTION-CACHE-TABLE: the "Show steps" cache table was never created,
    // so every read/write 42P01'd into a miss and every request regenerated via AI.
    // DDL only, fail-open: a DB error logs and the server keeps serving.
    ensureStepSolutionsTable().catch(
      (e) => console.warn('[step-solutions-schema] ensure failed:', e.message)
    );
  } else {
    console.log('[gen-q-schema] skipped — STUB_MODE or no DATABASE_URL.');
    console.info('[step-solutions-schema] skipped — STUB_MODE or no DATABASE_URL.');
  }
});
