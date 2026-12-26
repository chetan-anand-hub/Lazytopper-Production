#!/usr/bin/env node
// scripts/grading/c12Eval.mjs — the Class 12 grader eval harness (C12-GRADER-RULES-1). MANUAL ONLY: a live run calls the
// real model and spends quota, so it is wired into no chain, workflow or hook. The coordinator runs it.
//
// It grades through the REAL paper path — by default the BACKGROUND-JOB path the Test Series runner uses (`Prefer: respond-async`,
// GRADING_JOBS on, production's job budget from grading/timing.cjs; the job record lives in an in-memory Firestore, as in the golden
// job replay); `--path sync` uses the synchronous handler instead. Per model call it prints latency and tokens (thinking included).
// Both run routes/checkSolution.cjs handleGradeWorksheet, with the Test Series admission that
// production's entitlement middleware sets (req.lazytopperTestSeriesCheck = { paperKey, examClass: 12 }). The handler stamps
// examClass 12 on the questions itself, so the model gets the Class 12 rulebook (role line and CLASS12_MATHS_RULES), and the
// Class 12 key comparison runs in postprocess. Nothing here copies a grading rule.
//
// Two input shapes (one JSON file per run):
//   kind "typed": items[], each with its own answer (typed `studentAnswer`, or `answerImage` = one photo for that question).
//                 Every item is graded as its own paper of one question (so each result is attributable to one answer).
//   kind "paper": ONE handwritten answer sheet. `pages` (photos, in order) are prepared and assembled into ONE PDF the way
//                 the app's page tray does (src/services/preparePhoto.ts → src/services/assemblePagesPdf.ts), and the whole
//                 paper (items[] = its questions) is graded in ONE request, as the Test Series runner sends it.
// Each item: { questionId, qNumber?, question: {bank fields}, studentAnswer?, answerImage?, expected: { marks, range?, steps? }, note? }
//
// Usage (from lazytopper/):
//   node scripts/grading/c12Eval.mjs <input.json> --dry-run [--out-pdf /tmp/paper.pdf] [--full] [--path job|sync]   # exact requests, 0 calls
//   node scripts/grading/c12Eval.mjs --plan-manifest [server/data/testSeriesPapersC12.json] [--paper TS12S-FM-01]   # Full Mock chunk plan, 0 calls
//   set -a; . ~/.lazytopper-eval.env; set +a; node scripts/grading/c12Eval.mjs <input.json> [--json out.json] [--pages-dir DIR] [--repeat N]
// The key is read from API_KEY in the environment (AI_PROVIDER is forced to gemini). It is never printed or written.

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname, join, isAbsolute } from 'node:path';
import { createHash } from 'node:crypto';

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(new URL(import.meta.url).pathname), '..', '..');

// ── the app's upload constants (src/services/preparePhoto.ts, assemblePagesPdf.ts, uploadLimits.ts) ───────────────────────
// Kept in step by test (scripts/grading/c12Eval.test.cjs reads the TS sources and compares).
export const APP_UPLOAD = Object.freeze({
  PHOTO_MAX_LONG_EDGE: 2000,
  PHOTO_MIN_LONG_EDGE: 1600,
  PHOTO_QUALITY_LADDER: [0.85, 0.75, 0.65, 0.55, 0.45],
  PHOTO_TARGET_BYTES: 2.5 * 1024 * 1024,
  MAX_UPLOAD_IMAGE_BYTES: 3 * 1024 * 1024,
  PAGES_PDF_TARGET_BYTES: 3.2 * 1024 * 1024,
  MAX_UPLOAD_PAGES: 8,
  PDF_PAGE_WIDTH_PT: 595.28,
  PER_PAGE_OVERHEAD: 1024,
  PDF_RUNGS: [[2000, 0.85], [2000, 0.75], [2000, 0.65], [2000, 0.55], [1600, 0.65], [1600, 0.55], [1600, 0.45], [1600, 0.4]],
});

function parseArgs(argv) {
  const a = { input: null, dryRun: false, full: false, outPdf: null, json: null, pagesDir: null, model: null, path: 'job', planManifest: null, paper: null, repeat: 1 };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    if (v === '--dry-run') a.dryRun = true;
    else if (v === '--full') a.full = true;
    else if (v === '--out-pdf') a.outPdf = argv[++i];
    else if (v === '--json') a.json = argv[++i];
    else if (v === '--raw') a.raw = true;
    else if (v === '--no-page-quality') a.noPageQuality = true;
    else if (v === '--pages-dir') a.pagesDir = argv[++i];
    else if (v === '--model') a.model = argv[++i];
    else if (v === '--plan-manifest') { a.planManifest = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : DEFAULT_C12_MANIFEST; }
    else if (v === '--paper') a.paper = argv[++i];
    else if (v === '--repeat') { a.repeat = Number(argv[++i]); if (!Number.isInteger(a.repeat) || a.repeat < 1 || a.repeat > 10) throw new Error('--repeat N (1..10)'); }
    else if (v === '--path') { a.path = argv[++i]; if (a.path !== 'job' && a.path !== 'sync') throw new Error('--path job|sync'); }
    else if (!a.input) a.input = v;
    else throw new Error('unknown argument: ' + v);
  }
  if (!a.input && !a.planManifest) throw new Error('usage: node scripts/grading/c12Eval.mjs --plan-manifest [manifest.json] [--paper KEY]  |  usage: node scripts/grading/c12Eval.mjs <input.json> [--dry-run] [--out-pdf F] [--json F] [--pages-dir D] [--model M] [--path job|sync] [--repeat N] [--full] [--no-page-quality]');
  return a;
}

/** Validate the input file; returns it normalised (qNumber defaulted to position). Throws on a malformed file. */
/**
 * PHYS-GRADER-1: the Class 12 Physics bank rows by id, read from the bank's JSON-literal files
 * (src/data/questionBanks/class12/physics/<chapter>.<source>.ts, `export const … = [ … ];`). A fixture that names
 * `"bank": "c12-physics"` carries only each item's `questionId`; its question is filled from here at load, so the fixture
 * always grades the CURRENT bank text (a later symbol or scheme fix to a row needs no fixture edit).
 */
export function physicsBankRows() { return bankRows('physics'); }
/** BIO-GRADER-1: the Class 12 Biology bank rows by id (`"bank": "c12-biology"`), read the same way. */
export function biologyBankRows() { return bankRows('biology'); }
function bankRows(subject) {
  const dir = join(ROOT, 'src', 'data', 'questionBanks', 'class12', subject);
  const rows = new Map();
  for (const f of readdirSync(dir).filter((x) => /\.(?:pyq|sqp|ncert|exemplar|cbq|authored)\.ts$/.test(x))) {
    const m = readFileSync(join(dir, f), 'utf8').match(/=\s*(\[[\s\S]*\])\s*(?:as const)?\s*;?\s*$/);
    if (!m) throw new Error(subject + ' bank file is not a JSON literal: ' + f);
    for (const r of JSON.parse(m[1])) rows.set(r.id, r);
  }
  return rows;
}
/** The question fields a fixture item takes from a bank row (what chapterTestQuestionInput sends, plus labels). */
export const BANK_QUESTION_FIELDS = Object.freeze(['topicKey', 'subtopic', 'section', 'marks', 'format', 'questionText', 'options', 'solutionSteps', 'finalAnswer', 'answer', 'solutionFigureSpec']);
const FIXTURE_BANKS = Object.freeze({ 'c12-physics': { subject: 'Physics', rows: physicsBankRows }, 'c12-biology': { subject: 'Biology', rows: biologyBankRows } });
function questionFromBank(row, subject) {
  const q = { subject };
  for (const k of BANK_QUESTION_FIELDS) if (row[k] !== undefined && row[k] !== null) q[k] = row[k];
  return q;
}

export function loadInput(file) {
  const spec = JSON.parse(readFileSync(file, 'utf8'));
  if (spec.kind !== 'typed' && spec.kind !== 'paper') throw new Error('input.kind must be "typed" or "paper"');
  if (!Array.isArray(spec.items) || spec.items.length === 0) throw new Error('input.items must be a non-empty array');
  const source = spec.bank === undefined ? null : Object.prototype.hasOwnProperty.call(FIXTURE_BANKS, spec.bank) ? FIXTURE_BANKS[spec.bank] : undefined;
  if (source === undefined) throw new Error('input.bank must be "c12-physics" or "c12-biology" when given');
  const bank = source ? source.rows() : null;
  spec.items = spec.items.map((it, i) => {
    if (bank) {
      if (it.question) throw new Error('item ' + (i + 1) + ': a "bank" fixture takes its question from the bank — remove item.question');
      const row = bank.get(String(it.questionId || ''));
      if (!row) throw new Error('item ' + (i + 1) + ': ' + it.questionId + ' is not a Class 12 ' + source.subject + ' bank row');
      it = { ...it, question: questionFromBank(row, source.subject) };
    }
    const q = it.question || {};
    for (const f of ['questionText', 'marks']) if (q[f] === undefined) throw new Error('item ' + (i + 1) + ': question.' + f + ' missing');
    if (!it.expected || typeof it.expected.marks !== 'number') throw new Error('item ' + (i + 1) + ': expected.marks (number) missing');
    if (spec.kind === 'typed' && !String(it.studentAnswer || '').trim() && !it.answerImage) throw new Error('item ' + (i + 1) + ': studentAnswer or answerImage required');
    return { ...it, qNumber: Number(it.qNumber) || i + 1 };
  });
  if (spec.kind === 'paper' && (!Array.isArray(spec.pages) || spec.pages.length === 0)) throw new Error('paper: pages[] required');
  if (spec.kind === 'paper' && spec.pages.length > APP_UPLOAD.MAX_UPLOAD_PAGES) throw new Error('paper: at most ' + APP_UPLOAD.MAX_UPLOAD_PAGES + ' pages (the app\'s limit)');
  return spec;
}

/** The question as the app sends it (src/services/chapterTestGradeService.ts chapterTestQuestionInput). */
export function questionInput(it) {
  const q = it.question;
  const label = q.topicLabel || String(q.topicKey || '').replace(/^c12-a?math-/, '').split('-').map((w) => (w === 'and' || w === 'of' ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
  return {
    qNumber: it.qNumber,
    ...(it.questionId ? { questionId: String(it.questionId) } : {}),
    marks: q.marks, topic: label, topicLabel: label, questionText: q.questionText,
    section: q.section, answer: q.answer ?? null, options: q.options ?? null,
    solutionSteps: q.solutionSteps, finalAnswer: q.finalAnswer,
    // PHYS-GRADER-1: a Physics row's model-answer figure spec, as the app sends it (chapterTestQuestionInput).
    ...(typeof q.solutionFigureSpec === 'string' && q.solutionFigureSpec.trim() ? { solutionFigureSpec: q.solutionFigureSpec } : {}),
  };
}

// ── pages → ONE PDF, as the page tray does ─────────────────────────────────────────────────────────────────────────────────
function loadCanvas() {
  // @napi-rs/canvas is pdfjs-dist's Node canvas (a dependency of lazytopper); it stands in for the browser canvas the app uses.
  const r = createRequire(require.resolve('pdfjs-dist/package.json'));
  return r('@napi-rs/canvas');
}

/** preparePhoto (full frame, no crop): long edge ≤ 2,000 px, first JPEG quality under the per-photo target. */
// C12-GRADER-CONSENSUS-1: the page tray's photo-quality check (src/services/photoQuality.ts, PHOTO-QUALITY-1 #2096), mirrored so the
// eval sends the same `pageQuality` the Class 12 runner sends: SMALL = original long side < 1500 or short side < 900; BLURRY =
// variance of the 4-neighbour Laplacian on a ≤ 768 px grey copy < 60. Keep these numbers equal to photoQuality.ts.
export const PAGE_QUALITY = Object.freeze({ MIN_LONG_SIDE: 1500, MIN_SHORT_SIDE: 900, MIN_BLUR_SCORE: 60, ANALYSIS_LONG_EDGE: 768 });
export function assessPage({ width, height, blurScore }) {
  const long = Math.max(width, height); const short = Math.min(width, height);
  const small = long < PAGE_QUALITY.MIN_LONG_SIDE || short < PAGE_QUALITY.MIN_SHORT_SIDE;
  const blurry = blurScore !== null && blurScore < PAGE_QUALITY.MIN_BLUR_SCORE;
  return { small, blurry, blurScore };
}
function blurScoreOf(img, canvasLib) {
  try {
    const scale = Math.min(1, PAGE_QUALITY.ANALYSIS_LONG_EDGE / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale)); const h = Math.max(1, Math.round(img.height * scale));
    const cv = canvasLib.createCanvas(w, h); const ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    const g = new Float32Array(w * h);
    for (let i = 0, j = 0; i < w * h; i += 1, j += 4) g[i] = 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
    if (w < 3 || h < 3) return 0;
    let sum = 0; let sq = 0; let n = 0;
    for (let y = 1; y < h - 1; y += 1) for (let x = 1; x < w - 1; x += 1) {
      const i = y * w + x; const lap = g[i - 1] + g[i + 1] + g[i - w] + g[i + w] - 4 * g[i];
      sum += lap; sq += lap * lap; n += 1;
    }
    const mean = sum / n; return Math.max(0, sq / n - mean * mean);
  } catch { return null; }
}

export async function preparePage(file, canvasLib) {
  const img = await canvasLib.loadImage(readFileSync(file));
  const pageQuality = assessPage({ width: img.width, height: img.height, blurScore: blurScoreOf(img, canvasLib) });
  const long = Math.max(img.width, img.height);
  const edges = long <= APP_UPLOAD.PHOTO_MIN_LONG_EDGE ? [long] : [Math.min(APP_UPLOAD.PHOTO_MAX_LONG_EDGE, long), APP_UPLOAD.PHOTO_MIN_LONG_EDGE];
  const cap = Math.min(APP_UPLOAD.PHOTO_TARGET_BYTES, APP_UPLOAD.MAX_UPLOAD_IMAGE_BYTES);
  for (const edge of edges) {
    for (const quality of APP_UPLOAD.PHOTO_QUALITY_LADDER) {
      const out = await encodeAt(img, edge, quality, canvasLib);
      if (out.bytes.length <= cap) return { ...out, source: { width: img.width, height: img.height }, quality, pageQuality };
    }
  }
  throw new Error('page too large even at the floor: ' + file);
}
async function encodeAt(img, longEdge, quality, canvasLib) {
  const scale = Math.min(1, longEdge / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale)); const h = Math.max(1, Math.round(img.height * scale));
  const cv = canvasLib.createCanvas(w, h); const ctx = cv.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
  return { bytes: await cv.encode('jpeg', Math.round(quality * 100)), width: w, height: h };
}

/** assemblePagesPdf: rung 0 = every page as prepared; else every page steps down one rung together. */
export async function assemblePdf(pages, canvasLib, jsPDF) {
  const build = (encoded) => {
    let doc = null;
    for (const p of encoded) {
      const w = APP_UPLOAD.PDF_PAGE_WIDTH_PT; const h = (w * p.height) / Math.max(1, p.width);
      const orientation = w > h ? 'landscape' : 'portrait';
      if (!doc) doc = new jsPDF({ unit: 'pt', format: [w, h], orientation, compress: true }); else doc.addPage([w, h], orientation);
      doc.addImage(new Uint8Array(p.bytes), 'JPEG', 0, 0, w, h, undefined, 'NONE');
    }
    return Buffer.from(doc.output('arraybuffer'));
  };
  const fits = (encoded) => encoded.reduce((s, e) => s + e.bytes.length, 0) + APP_UPLOAD.PER_PAGE_OVERHEAD * encoded.length <= APP_UPLOAD.PAGES_PDF_TARGET_BYTES;
  const candidates = [{ quality: null, get: async () => pages }];
  for (const [edge, quality] of APP_UPLOAD.PDF_RUNGS) {
    candidates.push({ quality, get: async () => { const out = []; for (const p of pages) out.push(await encodeAt(await canvasLib.loadImage(p.bytes), Math.min(edge, Math.max(p.width, p.height)), quality, canvasLib)); return out; } });
  }
  for (const c of candidates) {
    const encoded = await c.get();
    if (!fits(encoded)) continue;
    const pdf = build(encoded);
    if (pdf.length > APP_UPLOAD.PAGES_PDF_TARGET_BYTES) continue;
    return { pdf, pages: encoded.map((e) => ({ width: e.width, height: e.height, quality: c.quality })) };
  }
  throw new Error('These pages are too much to send in one go (the app would refuse them too).');
}

// ── the real handler ────────────────────────────────────────────────────────────────────────────────────────────────────────
function fakeRes() {
  let done; const p = new Promise((r) => { done = r; });
  return { statusCode: 0, body: null, writeHead(s) { this.statusCode = s; }, setHeader() {}, end(b) { this.body = b; done(); }, once() {}, on() {}, done: p };
}

/** The route as production wires it. With `jobs` (default): GRADING_JOBS on + a job runner over an in-memory Firestore — the path the
 *  Test Series runner takes (`Prefer: respond-async`), with production's job budget (timing.cjs jobTiming: chunks, per-call and wall
 *  deadlines, abort retry). Without: the synchronous handler (`--path sync`). */
export function makeRoute(callGemini, model, { jobs = false } = {}) {
  const { createCheckSolutionRoute } = require(join(ROOT, 'server', 'routes', 'checkSolution.cjs'));
  const { createHttpUtils, extractJsonObjectFromText } = require(join(ROOT, 'server', 'services', 'httpUtils.cjs'));
  const { buildGeminiImagePart, validateMentorImagePayload } = require(join(ROOT, 'server', 'mentorImageSupport.cjs'));
  const { sendJson } = createHttpUtils('*');
  let jobCtx = null;
  if (jobs) {
    const { memoryFirestore } = require(join(ROOT, 'server', 'eval', 'golden', 'lib', 'jobReplay.cjs'));
    const jobsLib = require(join(ROOT, 'server', 'grading', 'jobs.cjs'));
    const fs = memoryFirestore();
    jobCtx = { fs, runner: jobsLib.createGradingJobs({ resolveFirestore: () => ({ db: fs.db }), commitDeferred: () => null }) };
  }
  const route = createCheckSolutionRoute({
    sendJson, readJson: async (req) => req.__payload, callGemini,
    GEMINI_MODEL: model.gemini, ...(model.grading ? { GRADING_MODEL: model.grading, GRADING_THINKING_BUDGET: model.thinking ?? null } : {}),
    ACTIVE_PROVIDER: 'gemini', isStubMode: () => false, extractJsonObjectFromText, buildGeminiImagePart, validateMentorImagePayload,
    solutionCache: { getOrCreateModelSolution: async () => null },
    ...(jobs ? { GRADING_JOBS: true, gradingJobs: jobCtx.runner } : {}),
  });
  return { route, jobCtx };
}

/** One request: the payload the app sends + the admission the server's middleware sets (never client-sent). */
export function buildRequest(spec, items, doc, { pageQuality = null } = {}) {
  const payload = {
    worksheetId: spec.worksheetId || 'fm-tsc12s-eval--' + (spec.name || 'run'),
    subject: spec.subject || 'Maths',
    acceptsV2: true,
    questions: items.map((it) => ({ ...questionInput(it), ...(spec.kind === 'typed' && it.studentAnswer ? { textAnswer: String(it.studentAnswer) } : {}) })),
    ...(doc ? { imageBase64: doc.base64, imageMimeType: doc.mime } : {}),
    ...(items.some((it) => it.upload) ? { uploads: items.filter((it) => it.upload).map((it) => ({ qNumber: it.qNumber, imageBase64: it.upload.base64, imageMimeType: it.upload.mime })) } : {}),
    // C12-GRADER-CONSENSUS-1: the tray's flagged pages ([{ page, small, blurry }]), as the Class 12 runner sends them.
    ...(Array.isArray(pageQuality) && pageQuality.length ? { pageQuality } : {}),
  };
  // PHYS-GRADER-1: `examSubject` ('chemistry' | 'physics' | 'biology') stands for the subject the admission carries for that family's paper.
  const examSubject = spec.examClass !== 10 && ['chemistry', 'physics', 'biology'].includes(spec.examSubject) ? { examSubject: spec.examSubject } : {};
  return { __payload: payload, lazytopperTestSeriesCheck: { paperKey: spec.paperKey || 'TS-C12S-FM1', examClass: spec.examClass === 10 ? undefined : 12, ...examSubject } };
}

let jobSeq = 0;
export async function runOne({ route, jobCtx }, req0, { pollMs = 250, maxWaitMs = 15 * 60 * 1000 } = {}) {
  const req = JSON.parse(JSON.stringify(req0));
  if (!jobCtx) {
    const res = fakeRes();
    await route.handleGradeWorksheet(req, res);
    await res.done;
    try { return { status: res.statusCode, body: JSON.parse(res.body), path: 'sync' }; } catch { return { status: res.statusCode, body: res.body, path: 'sync' }; }
  }
  // The job path exactly as production reaches it: an idempotency-claimed attempt + `Prefer: respond-async` (golden lib/jobReplay.cjs).
  const { GRADING_ATTEMPT, idempotencyAttemptId } = require(join(ROOT, 'server', 'services', 'fairUse.cjs'));
  const uid = 'c12-eval';
  const attemptId = idempotencyAttemptId('/api/grade-worksheet', 'c12-eval-' + process.pid + '-' + (jobSeq += 1));
  const claimId = 'claim-' + attemptId.slice(0, 8);
  const recPath = 'gradingResults/' + uid + '/attempts/' + attemptId;
  jobCtx.fs.docs.set(recPath, { state: 'pending', claimId, claimedAtMs: Date.now(), expiresAtMs: Date.now() + 86400000 });
  req.headers = { prefer: 'respond-async' };
  Object.defineProperty(req, GRADING_ATTEMPT, { value: { uid, attemptId, path: '/api/grade-worksheet', claimId } });
  const res = fakeRes();
  await route.handleGradeWorksheet(req, res);
  await res.done;
  if (res.statusCode !== 202) {
    try { return { status: res.statusCode, body: JSON.parse(res.body), path: 'sync-fallback' }; } catch { return { status: res.statusCode, body: res.body, path: 'sync-fallback' }; }
  }
  const t0 = Date.now();
  let job = null;
  for (;;) {
    job = (jobCtx.fs.docs.get(recPath) || {}).job;
    if (job && (job.state === 'done' || job.state === 'interrupted')) break;
    if (Date.now() - t0 > maxWaitMs) return { status: 504, body: { ok: false, error: 'job did not finish within ' + maxWaitMs + ' ms' }, path: 'job' };
    await new Promise((r) => setTimeout(r, pollMs));
  }
  let body = null;
  try { body = job.final ? JSON.parse(job.final) : null; } catch { body = null; }
  if (!body) {
    const rows = Object.entries(job.rows || {}).sort(([a], [b]) => Number(a.slice(1)) - Number(b.slice(1))).map(([, r]) => { try { return JSON.parse(r.json); } catch { return null; } });
    body = { ok: false, error: 'job ' + job.state + ' without a final body', results: rows.filter(Boolean) };
  }
  return { status: 200, body, path: 'job', jobState: job.state };
}

/** Wraps the model client: one line per model call — kind, chunk, attempt, latency, tokens (thinking included), finish reason. */
export function meteredCall(callGemini, log, { raw = false } = {}) {
  return async (m, contents, cfg) => {
    const parts = (contents && contents[0] && contents[0].parts) || [];
    const text = parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
    // C12-GRADER-CONSENSUS-1: a consensus re-grade (chunkKey c12cons2:/c12cons3:) is its own kind, so its calls and tokens are counted apart.
    const row = { kind: /Only find the answers\./.test(text) ? 'locate' : /^c12cons\d:/.test(String((cfg && cfg.chunkKey) || '')) ? 'consensus' : 'grade', chunk: (cfg && cfg.chunkKey) || null, attempt: (cfg && cfg.attempt) || 1,
      promptChars: text.length, timeoutMs: (cfg && cfg.timeoutMs) || null, ms: null, ok: false, promptTokens: null, outputTokens: null, thinkingTokens: null, finish: null, error: null };
    const t0 = Date.now();
    try {
      const out = await callGemini(m, contents, cfg);
      const u = (out && out.raw && out.raw.usageMetadata) || (out && out.usageMetadata) || {};
      Object.assign(row, { ok: true, promptTokens: u.promptTokenCount ?? null, outputTokens: u.candidatesTokenCount ?? null, thinkingTokens: u.thoughtsTokenCount ?? null,
        finish: (out && out.finishReason) || (out && out.raw && out.raw.candidates && out.raw.candidates[0] && out.raw.candidates[0].finishReason) || null });
      if (raw && row.kind !== 'locate' && out && typeof out.text === 'string') row.rawText = out.text; // --raw: the model's reply, for offline replay fixtures
      return out;
    } catch (e) {
      row.error = (e && (e.status ? 'HTTP ' + e.status + ' ' : '') + (e.gradingDeadline ? 'deadline ' : '') + String(e.message || e).slice(0, 120)) || 'error';
      throw e;
    } finally {
      row.ms = Date.now() - t0;
      log.push(row);
    }
  };
}

export function printCalls(calls) {
  console.log('   model calls (kind · chunk · attempt · ms · thinking/output/prompt tokens · prompt chars · finish):');
  for (const c of calls) {
    console.log(`   - ${c.kind} · ${c.chunk || '—'} · #${c.attempt} · ${c.ms} ms${c.timeoutMs ? ' (cap ' + c.timeoutMs + ')' : ''} · ${c.thinkingTokens ?? '?'}/${c.outputTokens ?? '?'}/${c.promptTokens ?? '?'} · ${c.promptChars} chars · ${c.ok ? c.finish || 'ok' : 'FAILED ' + c.error}`);
  }
}

// ── report ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const fmt = (n) => (n === null || n === undefined ? '—' : String(Math.round(Number(n) * 100) / 100));

/** Compare one graded result with its expectation. Exported for the offline test. */
export function compare(it, r) {
  const exp = it.expected;
  if (!r) return { qNumber: it.qNumber, questionId: it.questionId, missing: true, expected: exp.marks };
  const awarded = r.couldNotRead ? null : Number(r.marksAwarded);
  const delta = awarded === null ? null : awarded - exp.marks;
  const inRange = awarded !== null && Array.isArray(exp.range) ? awarded >= exp.range[0] && awarded <= exp.range[1] : null;
  const steps = Array.isArray(r.annotatedSteps) ? r.annotatedSteps : [];
  let stepAgreement = null;
  if (Array.isArray(exp.steps)) {
    const got = steps.filter((s) => s.status !== 'withdrawn').map((s) => Number(s.marksAwarded) || 0);
    stepAgreement = got.length === exp.steps.length
      ? { comparable: true, agree: got.filter((g, i) => Math.abs(g - exp.steps[i]) < 1e-9).length, of: exp.steps.length }
      : { comparable: false, got: got.length, expected: exp.steps.length };
  }
  const types = {};
  for (const s of steps) if (s.mistakeType) types[s.mistakeType] = (types[s.mistakeType] || 0) + 1;
  return { qNumber: it.qNumber, questionId: it.questionId, total: r.totalMarks ?? it.question.marks, awarded, expected: exp.marks, delta, inRange, stepAgreement, types,
    couldNotRead: !!r.couldNotRead, note: r.teacherNote || r.note || '', steps };
}

export function summarise(rows) {
  const graded = rows.filter((x) => x.delta !== null && x.delta !== undefined);
  const abs = graded.map((x) => Math.abs(x.delta));
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const types = {};
  for (const x of rows) for (const [k, v] of Object.entries(x.types || {})) types[k] = (types[k] || 0) + v;
  const sa = rows.map((x) => x.stepAgreement).filter((s) => s && s.comparable);
  return {
    questions: rows.length, graded: graded.length, notGraded: rows.length - graded.length,
    awardedTotal: sum(graded.map((x) => x.awarded)), expectedTotal: sum(rows.map((x) => x.expected)),
    meanAbsDelta: abs.length ? sum(abs) / abs.length : null, maxAbsDelta: abs.length ? Math.max(...abs) : null,
    exact: abs.filter((d) => d < 1e-9).length, withinHalf: abs.filter((d) => d <= 0.5 + 1e-9).length,
    inRange: rows.filter((x) => x.inRange === true).length, withRange: rows.filter((x) => x.inRange !== null && x.inRange !== undefined).length,
    stepAgreement: sa.length ? { agree: sum(sa.map((s) => s.agree)), of: sum(sa.map((s) => s.of)), questions: sa.length } : null,
    mistakeTypes: types,
  };
}

function printRow(x) {
  if (x.missing) { console.log(`Q${x.qNumber} ${x.questionId || ''}: NO RESULT (expected ${fmt(x.expected)})`); return; }
  const range = x.inRange === null ? '' : x.inRange ? ' [in range]' : ' [OUT OF RANGE]';
  console.log(`Q${x.qNumber} ${x.questionId || ''}: awarded ${fmt(x.awarded)}/${fmt(x.total)} · expected ${fmt(x.expected)} · Δ ${x.delta === null ? '—' : (x.delta > 0 ? '+' : '') + fmt(x.delta)}${range}${x.couldNotRead ? ' · COULD NOT READ' : ''}`);
  for (const s of x.steps) {
    console.log(`   ${String(s.stepNumber ?? '').padStart(2)} ${s.part ? s.part + ' ' : ''}[${fmt(s.marksAwarded)}/${fmt(s.marksAvailable)}] ${s.status}${s.mistakeType ? ' · ' + s.mistakeType : ''} — ${s.description || ''}`);
    if (s.teacherAnnotation) console.log('        ' + String(s.teacherAnnotation).replace(/\s+/g, ' '));
  }
  if (x.stepAgreement) console.log('   steps vs expected: ' + (x.stepAgreement.comparable ? `${x.stepAgreement.agree}/${x.stepAgreement.of} agree` : `not comparable (${x.stepAgreement.got} steps vs ${x.stepAgreement.expected})`));
  if (x.note) console.log('   note: ' + String(x.note).replace(/\s+/g, ' '));
}

// ── key ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
export function keyLooksUnset(v) {
  const k = String(v || '').trim();
  return k.length < 20 || /^(x+|changeme|your|todo|test|dummy|placeholder)/i.test(k) || /\s/.test(k) || /^\$\{?API_KEY/.test(k);
}

function liveClient(cli) {
  if (keyLooksUnset(process.env.API_KEY)) {
    console.error('API_KEY is not set (or looks like a placeholder). Load the eval key in the SAME command: set -a; . ~/.lazytopper-eval.env; set +a; node scripts/grading/c12Eval.mjs …  Refusing to run.');
    process.exit(2);
  }
  process.env.AI_PROVIDER = 'gemini';
  const { resolveConfig } = require(join(ROOT, 'server', 'services', 'serverConfig.cjs'));
  const { createGeminiClient } = require(join(ROOT, 'server', 'services', 'geminiClient.cjs'));
  const config = resolveConfig();
  if (!config.DIRECT_GEMINI_API_KEY && !config.GEMINI_API_KEY) { console.error('No Gemini key resolved from API_KEY. Refusing to run.'); process.exit(2); }
  const gem = createGeminiClient({
    GEMINI_API_KEY: config.GEMINI_API_KEY, HAS_REPLIT_PROXY: config.HAS_REPLIT_PROXY, REPLIT_GEMINI_BASE_URL: config.REPLIT_GEMINI_BASE_URL,
    REPLIT_GEMINI_API_KEY: config.REPLIT_GEMINI_API_KEY, DIRECT_GEMINI_API_KEY: config.DIRECT_GEMINI_API_KEY,
    GEMINI_TUTOR_MODEL: config.GEMINI_TUTOR_MODEL, GEMINI_TIMEOUT_MS: config.GEMINI_TIMEOUT_MS,
  });
  const model = { gemini: cli.model || config.GEMINI_MODEL, grading: cli.model || config.GRADING_MODEL, thinking: config.GRADING_THINKING_BUDGET };
  console.log('model: ' + (model.grading || model.gemini) + ' · key: PRESENT (not shown)');
  return { callGemini: (m, c, cfg) => gem.callGemini(m, c, cfg), model };
}

// ── dry run ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const sha = (b) => createHash('sha256').update(b).digest('hex').slice(0, 16);
function redactPayload(req) {
  const p = JSON.parse(JSON.stringify(req.__payload));
  if (p.imageBase64) p.imageBase64 = `<${p.imageMimeType} · ${Buffer.from(p.imageBase64, 'base64').length} bytes · sha256 ${sha(Buffer.from(p.imageBase64, 'base64'))}>`;
  for (const u of p.uploads || []) u.imageBase64 = `<${u.imageMimeType} · ${Buffer.from(u.imageBase64, 'base64').length} bytes>`;
  return { lazytopperTestSeriesCheck: req.lazytopperTestSeriesCheck, payload: p };
}
function printContents(i, contents, full) {
  const parts = (contents && contents[0] && contents[0].parts) || [];
  const text = parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
  const kind = /Do NOT grade anything\. Only find the answers\./.test(text) ? 'LOCATE (finds each answer on the pages)' : 'GRADE';
  console.log(`── model call ${i}: ${kind} · ${parts.length} part(s)` + (kind === 'GRADE' ? ` · Class 12 role line: ${/CBSE Class 12 board examiner/.test(text) ? 'yes' : 'NO'} · Class 12 conventions block: ${/CLASS 12 (?:CHEMISTRY |PHYSICS |BIOLOGY )?PAPER — CBSE CLASS XII (?:CHEMISTRY \(043\) |PHYSICS \(042\) |BIOLOGY \(044\) )?MARKING-SCHEME CONVENTIONS/.test(text) ? 'yes' : 'NO'}` : ''));
  for (const p of parts) {
    if (typeof p.text === 'string') console.log(full ? p.text : p.text.length > 4000 ? p.text.slice(0, 1500) + `\n   … [${p.text.length - 3000} chars omitted; --full prints all] …\n` + p.text.slice(-1500) : p.text);
    else if (p.inlineData || p.inline_data) { const d = p.inlineData || p.inline_data; console.log(`<inline image/document part ${d.mimeType || d.mime_type} · ${Buffer.from(String(d.data || ''), 'base64').length} bytes>`); }
    else console.log('<' + Object.keys(p).join(',') + '>');
  }
}

// ── main ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// ── chunk plan of a real Class 12 Full Mock (dry: no model, no key) ────────────────────────────────────────────────────────────
const DEFAULT_C12_MANIFEST = join(ROOT, 'server', 'data', 'testSeriesPapersC12.json');

/** The Class 12 banks (TS), loaded through tsx — the same rows the Test Series papers are built from. */
export async function loadC12Bank() {
  const { tsImport } = await import(require.resolve('tsx/esm/api'));
  const M = await tsImport(join(ROOT, 'src', 'data', 'questionBanks', 'class12', 'maths', 'index.ts'), import.meta.url);
  const A = await tsImport(join(ROOT, 'src', 'data', 'questionBanks', 'class12', 'applied-maths', 'index.ts'), import.meta.url);
  return new Map([...M.class12MathsBank, ...A.class12AppliedMathsBank].map((q) => [q.id, q]));
}

/**
 * The chunks production would grade a Full Mock manifest paper in. The Full Mock sends ONLY its subjective questions (sections B–E,
 * `sectionBEQuestionIds`; src/services/fullMockGradeService.ts), numbered by their place in the paper; they are stamped examClass 12
 * as the server does, and planned by core.cjs's Class 12 rule (c12Chunks.planChunksByMarks) at the job's chunk size. Throws when a
 * chunk breaks the cap, so the plan is an assertion, not just a print.
 */
export function planManifestPaper(manifest, bank, paperKey = null) {
  const C = require(join(ROOT, 'server', 'grading', 'c12Chunks.cjs'));
  const timing = require(join(ROOT, 'server', 'grading', 'timing.cjs'));
  const paper = paperKey ? manifest.find((p) => p.key === paperKey) : manifest.find((p) => p.kind === 'mock' && p.questionIds.length === 38);
  if (!paper) throw new Error('no such Full Mock paper in the manifest: ' + (paperKey || '(first 38-question mock)'));
  const missing = paper.questionIds.filter((id) => !bank.has(id));
  if (missing.length) throw new Error(paper.key + ': ' + missing.length + ' question id(s) not in the Class 12 banks: ' + missing.slice(0, 3).join(', '));
  const all = paper.questionIds.map((id, i) => ({ qNumber: i + 1, questionId: id, marks: bank.get(id).marks, section: bank.get(id).section, examClass: 12 }));
  const sent = new Set(paper.sectionBEQuestionIds);
  const graded = all.filter((q) => sent.has(q.questionId));
  const chunkQuestions = timing.jobTiming().chunkQuestions;
  const chunks = C.planChunksByMarks(graded, { maxQuestions: chunkQuestions });
  const marks = (c) => c.reduce((s, q) => s + q.marks, 0);
  for (const c of chunks) {
    if (c.length > 1 && marks(c) > C.C12_CHUNK_MAX_MARKS) throw new Error(paper.key + ': a chunk of ' + marks(c) + ' marks exceeds ' + C.C12_CHUNK_MAX_MARKS);
    if (c.length > chunkQuestions) throw new Error(paper.key + ': a chunk of ' + c.length + ' questions exceeds the job chunk size');
  }
  if (chunks.flat().length !== graded.length) throw new Error(paper.key + ': the plan does not cover every graded question exactly once');
  return { paper: paper.key, family: paper.family, questions: all.length, paperMarks: marks(all), graded: graded.length, gradedMarks: marks(graded),
    capMarks: C.C12_CHUNK_MAX_MARKS, chunkQuestions, chunks: chunks.map((c) => ({ qNumbers: c.map((q) => q.qNumber), marks: marks(c), questions: c.length, ids: c.map((q) => q.questionId) })) };
}

async function planMain(cli) {
  if (!existsSync(cli.planManifest)) throw new Error('manifest not found: ' + cli.planManifest + ' (it is on dev/class12: server/data/testSeriesPapersC12.json; pass its path)');
  const manifest = JSON.parse(readFileSync(cli.planManifest, 'utf8'));
  const bank = await loadC12Bank();
  const keys = cli.paper ? [cli.paper] : [...new Set(['c12-std', 'c12-app'].map((f) => (manifest.find((p) => p.kind === 'mock' && p.family === f && p.questionIds.length === 38) || {}).key).filter(Boolean))];
  for (const key of keys) {
    const plan = planManifestPaper(manifest, bank, key);
    console.log(`${plan.paper} (${plan.family}): ${plan.questions} questions / ${plan.paperMarks} marks; graded by the model: ${plan.graded} subjective questions / ${plan.gradedMarks} marks`);
    console.log(`  plan: ${plan.chunks.length} parallel call(s), each ≤ ${plan.capMarks} marks and ≤ ${plan.chunkQuestions} questions — OK`);
    plan.chunks.forEach((c, i) => console.log(`  chunk ${i + 1}: Q${c.qNumbers.join(', Q')} · ${c.questions} question(s) · ${c.marks} marks`));
  }
}

/** --repeat: per question, the awarded marks of every run, their range, and whether a 5-mark question moved by more than 1 mark. */
export function stability(entries) {
  const questions = entries.map(({ it, awarded }) => {
    const got = awarded.filter((x) => x !== null && x !== undefined);
    const min = got.length ? Math.min(...got) : null; const max = got.length ? Math.max(...got) : null;
    const spread = got.length ? max - min : null;
    const marks = it.question.marks;
    return { qNumber: it.qNumber, questionId: it.questionId, marks, awarded, min, max, spread, notGradedRuns: awarded.length - got.length, unstable: marks >= 5 && spread !== null && spread > 1 };
  });
  const runs = Math.max(0, ...entries.map((e) => e.awarded.length));
  const totals = Array.from({ length: runs }, (_, r) => entries.reduce((s, e) => s + (Number(e.awarded[r]) || 0), 0));
  return { questions, maxSpread: Math.max(0, ...questions.map((q) => q.spread || 0)), totals, unstable: questions.filter((q) => q.unstable) };
}

async function main() {
  const cli = parseArgs(process.argv.slice(2));
  if (cli.planManifest) { await planMain(cli); return; }
  const spec = loadInput(cli.input);
  const baseDir = cli.pagesDir || spec.pagesDir || dirname(resolve(cli.input));
  const at = (f) => (isAbsolute(f) ? f : join(baseDir, f));

  // Build every request first (identical for dry and live runs).
  const requests = [];
  if (spec.kind === 'paper') {
    const canvasLib = loadCanvas();
    const { jsPDF } = require('jspdf');
    const prepared = [];
    for (const f of spec.pages) {
      if (!existsSync(at(f))) throw new Error('page not found: ' + at(f));
      const p = await preparePage(at(f), canvasLib);
      prepared.push(p);
      console.log(`page ${prepared.length}: ${f} · ${p.source.width}x${p.source.height} → ${p.width}x${p.height} JPEG q${p.quality} · ${p.bytes.length} bytes · quality ${p.pageQuality.small ? 'SMALL' : 'ok-size'} blur ${p.pageQuality.blurScore === null ? '?' : Math.round(p.pageQuality.blurScore)}${p.pageQuality.blurry ? ' BLURRY' : ''}`);
    }
    // C12-GRADER-CONSENSUS-1: the flagged pages, as the Class 12 tray sends them (--no-page-quality: none, as an unflagged tray).
    const pageQuality = cli.noPageQuality ? null : prepared.map((p, i) => ({ page: i + 1, small: p.pageQuality.small, blurry: p.pageQuality.blurry })).filter((e) => e.small || e.blurry);
    console.log('pageQuality sent: ' + (pageQuality && pageQuality.length ? JSON.stringify(pageQuality) : 'none'));
    const { pdf, pages } = await assemblePdf(prepared, canvasLib, jsPDF);
    console.log(`assembled PDF: ${pages.length} page(s) · ${pdf.length} bytes · page rung ${pages[0].quality === null ? '0 (as prepared)' : 'q' + pages[0].quality}`);
    if (cli.outPdf) { writeFileSync(cli.outPdf, pdf); console.log('wrote ' + cli.outPdf); }
    requests.push({ items: spec.items, req: buildRequest(spec, spec.items, { base64: pdf.toString('base64'), mime: 'application/pdf' }, { pageQuality }) });
  } else {
    const canvasLib = spec.items.some((it) => it.answerImage) ? loadCanvas() : null;
    for (const it of spec.items) {
      let item = it;
      if (it.answerImage) { const p = await preparePage(at(it.answerImage), canvasLib); item = { ...it, upload: { base64: p.bytes.toString('base64'), mime: 'image/jpeg' } }; }
      requests.push({ items: [item], req: buildRequest(spec, [{ ...item, qNumber: 1 }], null), qMap: { 1: it.qNumber } });
    }
  }

  {
    const R = require(join(ROOT, 'server', 'grading', 'rules.cjs'));
    console.log(`Class 12 rules block: ${R.CLASS12_MATHS_RULES.length} chars (cap ${R.C12_RULES_MAX_CHARS})${R.CLASS12_RULES_ENABLED ? '' : ' — DISABLED by GRADER_C12_RULES_DISABLED'}`);
  }
  if (cli.dryRun) {
    console.log(`DRY RUN — ${requests.length} request(s) via the ${cli.path === 'job' ? 'JOB path (production Test Series path: Prefer: respond-async, job budget)' : 'SYNC handler'}; no model is called and no key is read.\n`);
    for (const [n, r] of requests.entries()) {
      console.log(`════ request ${n + 1}/${requests.length} (POST /api/grade-worksheet, Test Series admission set server-side)`);
      console.log(JSON.stringify(redactPayload(r.req), null, 1));
      const calls = [];
      const metered = [];
      const stub = async (_m, contents) => { calls.push(contents); return { text: JSON.stringify({ answers: [], results: r.items.map((_, i) => ({ qNumber: i + 1, couldNotRead: true, note: 'dry run' })) }), raw: {} }; };
      const out = await runOne(makeRoute(meteredCall(stub, metered), { gemini: 'dry-run-model' }, { jobs: cli.path === 'job' }), r.req, { pollMs: 20 });
      calls.forEach((c, i) => printContents(i + 1, c, cli.full));
      console.log(`── path: ${out.path}${out.jobState ? ' (' + out.jobState + ')' : ''}`);
      printCalls(metered);
      console.log('');
    }
    return;
  }

  const { callGemini, model } = liveClient(cli);
  const calls = [];
  const wired = makeRoute(meteredCall(callGemini, calls, { raw: !!cli.raw }), model, { jobs: cli.path === 'job' });
  const timing = require(join(ROOT, 'server', 'grading', 'timing.cjs'));
  if (cli.path === 'job') { const jt = timing.jobTiming(); console.log(`path: JOB (as the Test Series runner) · chunks of ${jt.chunkQuestions} · per call ${jt.perCallMs} ms · wall ${jt.wallMs} ms`); } else console.log('path: SYNC handler');
  const rows = [];
  const callLog = [];
  // C12-GRADER-CONSENSUS-1: the core's numbers-only "[c12-consensus]" line (per question: run marks > chosen run, reason) is kept per run.
  const consensusLines = [];
  const log0 = console.log;
  console.log = (...a) => { const t = a.map(String).join(' '); if (t.includes('[c12-consensus]')) consensusLines.push(t); log0(...a); };
  const runsByQuestion = new Map(); // `${request}:${qNumber}` -> { it, awarded: [] } (--repeat)
  for (const [n, r] of requests.entries()) {
    for (let rep = 1; rep <= cli.repeat; rep += 1) {
      const t0 = Date.now();
      calls.length = 0;
      consensusLines.length = 0;
      const out = await runOne(wired, r.req);
      const body = out.body || {};
      console.log(`\n════ request ${n + 1}/${requests.length}${cli.repeat > 1 ? ' · run ' + rep + '/' + cli.repeat : ''} · ${out.path}${out.jobState ? ' (' + out.jobState + ')' : ''} · HTTP ${out.status} · ${Math.round((Date.now() - t0) / 100) / 10}s${body.ok === false ? ' · ' + (body.error || 'not ok') : ''}`);
      printCalls(calls);
      callLog.push({ request: n + 1, run: rep, path: out.path, jobState: out.jobState || null, wallMs: Date.now() - t0, calls: calls.map((c) => ({ ...c })), consensus: [...consensusLines] });
      const results = Array.isArray(body.results) ? body.results : [];
      for (const it of r.items) {
        const qn = r.qMap ? 1 : it.qNumber;
        const row = compare(it, results.find((x) => Number(x.qNumber) === qn));
        if (rep === 1) rows.push(row); // the summary below is run 1's; --repeat adds the stability table
        else (callLog[callLog.length - 1].rows ||= []).push(row); // later runs' rows kept in the JSON (replay fixtures)
        printRow(row);
        const k = (n + 1) + ':' + it.qNumber;
        if (!runsByQuestion.has(k)) runsByQuestion.set(k, { it, awarded: [] });
        runsByQuestion.get(k).awarded.push(row.awarded ?? null);
      }
    }
  }
  if (cli.repeat > 1) {
    const st = stability([...runsByQuestion.values()]);
    console.log(`\n════ STABILITY over ${cli.repeat} runs (awarded per run · min–max · spread)`);
    for (const q of st.questions) console.log(`Q${q.qNumber} ${q.questionId || ''} [${q.marks}m]: ${q.awarded.map(fmt).join(' / ')} · ${fmt(q.min)}–${fmt(q.max)} · spread ${fmt(q.spread)}${q.unstable ? '  ⚠ > 1 mark on a 5-marker' : ''}`);
    console.log(`max spread ${fmt(st.maxSpread)} · paper totals per run ${st.totals.map(fmt).join(' / ')}`);
    if (st.unstable.length) console.log('⚠ ' + st.unstable.length + ' five-mark question(s) moved by more than 1 mark between runs. Cheapest stabiliser to consider (NOT built): pin a `seed` in the grading generationConfig (temperature is already 0; geminiClient buildBody reads a closed key set, so `seed` must be added there) — then, only if spread persists, a second look limited to Class 12 5-markers whose steps contradict. Ask before building either.');
    if (cli.json) callLog.push({ stability: st });
  }
  const s = summarise(rows);
  console.log('\n════ SUMMARY');
  console.log(`awarded ${fmt(s.awardedTotal)} / expected ${fmt(s.expectedTotal)} · graded ${s.graded}/${s.questions}`);
  console.log(`|Δ| mean ${fmt(s.meanAbsDelta)} · max ${fmt(s.maxAbsDelta)} · exact ${s.exact} · within ½ ${s.withinHalf}` + (s.withRange ? ` · in expected range ${s.inRange}/${s.withRange}` : ''));
  if (s.stepAgreement) console.log(`step agreement ${s.stepAgreement.agree}/${s.stepAgreement.of} (over ${s.stepAgreement.questions} question(s) with comparable steps)`);
  console.log('mistake types ' + JSON.stringify(s.mistakeTypes));
  if (cli.json) { writeFileSync(cli.json, JSON.stringify({ input: cli.input, path: cli.path, model: model.grading || model.gemini, rows, summary: s, calls: callLog }, null, 1) + '\n'); console.log('wrote ' + cli.json); }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  main().then(() => process.exit(0), (e) => { console.error('c12Eval: ' + (e && e.message ? e.message : e)); process.exit(1); });
}
