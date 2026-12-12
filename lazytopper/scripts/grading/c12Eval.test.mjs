// C12-GRADER-RULES-1: offline checks of the Class 12 eval harness (zero model calls, no key read).
// Run: pnpm --filter lazytopper run test:server:c12-grader-rules
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { APP_UPLOAD, loadInput, buildRequest, questionInput, compare, summarise, keyLooksUnset, makeRoute, runOne, meteredCall, planManifestPaper, loadC12Bank, stability } from './c12Eval.mjs';
import { existsSync } from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const require = createRequire(import.meta.url);
const TYPED = join(HERE, 'c12Eval.typed.json');
const PAPER = join(HERE, 'c12Eval.paper-2026-12-12.json');

test('the harness assembles pages with the app\'s own constants (preparePhoto / assemblePagesPdf / uploadLimits)', () => {
  const src = (f) => readFileSync(join(ROOT, 'src', 'services', f), 'utf8');
  const num = (s, name) => { const m = s.match(new RegExp('export const ' + name + '\\s*=\\s*([^;]+);')); assert.ok(m, name); return Function('return (' + m[1] + ')')(); };
  const photo = src('preparePhoto.ts'); const limits = src('uploadLimits.ts'); const pdf = src('assemblePagesPdf.ts');
  assert.equal(num(photo, 'PHOTO_MAX_LONG_EDGE'), APP_UPLOAD.PHOTO_MAX_LONG_EDGE);
  assert.equal(num(photo, 'PHOTO_MIN_LONG_EDGE'), APP_UPLOAD.PHOTO_MIN_LONG_EDGE);
  assert.deepEqual(num(photo.replace(/: readonly number\[\]/, ''), 'PHOTO_QUALITY_LADDER'), APP_UPLOAD.PHOTO_QUALITY_LADDER);
  for (const k of ['PHOTO_TARGET_BYTES', 'MAX_UPLOAD_IMAGE_BYTES', 'PAGES_PDF_TARGET_BYTES', 'MAX_UPLOAD_PAGES']) assert.equal(num(limits, k), APP_UPLOAD[k], k);
  assert.match(pdf, new RegExp('PAGE_WIDTH_PT = ' + APP_UPLOAD.PDF_PAGE_WIDTH_PT.toString().replace('.', '\\.')));
  assert.match(pdf, new RegExp('PER_PAGE_OVERHEAD = ' + APP_UPLOAD.PER_PAGE_OVERHEAD));
  const rungs = [...pdf.slice(pdf.indexOf('PDF_RUNGS'), pdf.indexOf('];', pdf.indexOf('PDF_RUNGS'))).matchAll(/\[(PHOTO_(MAX|MIN)_LONG_EDGE), ([\d.]+)\]/g)]
    .map((m) => [m[2] === 'MAX' ? APP_UPLOAD.PHOTO_MAX_LONG_EDGE : APP_UPLOAD.PHOTO_MIN_LONG_EDGE, Number(m[3])]);
  assert.deepEqual(rungs, APP_UPLOAD.PDF_RUNGS);
});

test('fixtures load; every expected per-step list sums to its expected mark and matches the stored scheme\'s step count and weights', () => {
  const typed = loadInput(TYPED);
  assert.equal(typed.kind, 'typed');
  assert.equal(typed.items.length, 10);
  for (const it of typed.items) {
    const w = it.question.solutionSteps.map((s) => Number((String(s).match(/^\[(\d+(?:\.\d+)?) marks?\]/) || [])[1]));
    assert.ok(w.every((x) => x > 0), it.questionId + ': every stored step carries a [n mark] weight');
    assert.equal(w.reduce((a, b) => a + b, 0), it.question.marks, it.questionId + ': weights sum to the marks');
    assert.equal(it.expected.steps.length, w.length, it.questionId + ': one expected mark per stored step');
    it.expected.steps.forEach((e, i) => assert.ok(e >= 0 && e <= w[i] && (e * 2) % 1 === 0, it.questionId + ' step ' + (i + 1)));
    assert.equal(it.expected.steps.reduce((a, b) => a + b, 0), it.expected.marks, it.questionId);
    assert.ok(it.expected.marks < it.question.marks || /full marks/.test(it.note), it.questionId + ': wrong/partial unless the note says full marks');
    assert.ok(String(it.studentAnswer).trim() && it.note);
  }
  const paper = loadInput(PAPER);
  assert.equal(paper.kind, 'paper');
  assert.equal(paper.pages.length, 5);
  assert.equal(paper.items.reduce((a, it) => a + it.question.marks, 0), 19);
  assert.equal(paper.items.reduce((a, it) => a + it.expected.marks, 0), paper.expectedTotal.marks);
});

test('the request is the app\'s payload plus the server-side Class 12 admission; typed answers ride as textAnswer', () => {
  const typed = loadInput(TYPED);
  const req = buildRequest(typed, [{ ...typed.items[0], qNumber: 1 }], null);
  assert.deepEqual(req.lazytopperTestSeriesCheck, { paperKey: 'TS-C12S-FM1', examClass: 12 });
  assert.equal(req.__payload.acceptsV2, true);
  assert.equal(req.__payload.questions[0].textAnswer, typed.items[0].studentAnswer);
  assert.equal(req.__payload.questions[0].questionId, typed.items[0].questionId);
  assert.deepEqual(Object.keys(questionInput(typed.items[0])), ['qNumber', 'questionId', 'marks', 'topic', 'topicLabel', 'questionText', 'section', 'answer', 'options', 'solutionSteps', 'finalAnswer']);
  const paper = loadInput(PAPER);
  const preq = buildRequest(paper, paper.items, { base64: 'JVBERi0=', mime: 'application/pdf' });
  assert.equal(preq.__payload.imageMimeType, 'application/pdf');
  assert.ok(preq.__payload.questions.every((q) => !('textAnswer' in q)));
});

test('through the REAL handler with a stub model (0 calls): the typed request carries the Class 12 role line and conventions block', async () => {
  const { createCheckSolutionRoute } = require(join(ROOT, 'server', 'routes', 'checkSolution.cjs'));
  const typed = loadInput(TYPED);
  const seen = [];
  const route = createCheckSolutionRoute({
    sendJson: () => {}, readJson: async (r) => r.__payload, GEMINI_MODEL: 'stub', ACTIVE_PROVIDER: 'test', isStubMode: () => false,
    callGemini: async (_m, c) => { seen.push(JSON.stringify(c)); return { text: '{"results":[{"qNumber":1,"couldNotRead":true}]}', raw: {} }; },
    extractJsonObjectFromText: (t) => JSON.parse(t), buildGeminiImagePart: () => ({}), validateMentorImagePayload: () => ({ ok: true }), makeFenceNonce: () => 'n',
  });
  await route.handleGradeWorksheet(buildRequest(typed, [{ ...typed.items[0], qNumber: 1 }], null), { writeHead() {}, setHeader() {}, end() {}, once() {}, on() {} });
  assert.equal(seen.length, 1);
  assert.match(seen[0], /CBSE Class 12 board examiner/);
  assert.ok(seen[0].includes('CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS'));
});

test('compare / summarise: Δ, range, step agreement, mistake types', () => {
  const it = { qNumber: 1, questionId: 'X', question: { marks: 3 }, expected: { marks: 2, range: [1.5, 2.5], steps: [1, 1, 0] } };
  const r = { qNumber: 1, marksAwarded: 1.5, totalMarks: 3, annotatedSteps: [
    { marksAwarded: 1, status: 'correct', mistakeType: null }, { marksAwarded: 0.5, status: 'partial', mistakeType: 'calculation' },
    { marksAwarded: 0, status: 'withdrawn' }, { marksAwarded: 0, status: 'incorrect', mistakeType: 'conceptual' }] };
  const row = compare(it, r);
  assert.equal(row.delta, -0.5); assert.equal(row.inRange, true);
  assert.deepEqual(row.stepAgreement, { comparable: true, agree: 2, of: 3 });
  assert.deepEqual(row.types, { calculation: 1, conceptual: 1 });
  const s = summarise([row, compare({ ...it, qNumber: 2 }, { qNumber: 2, couldNotRead: true }), compare({ ...it, qNumber: 3 }, undefined)]);
  assert.equal(s.graded, 1); assert.equal(s.notGraded, 2); assert.equal(s.meanAbsDelta, 0.5); assert.equal(s.withinHalf, 1);
});

test('the key guard refuses unset and placeholder keys', () => {
  for (const v of [undefined, '', 'xxxx', 'your-key-here-please-123456', '${API_KEY}', 'changeme-changeme-changeme']) assert.equal(keyLooksUnset(v), true, String(v));
  assert.equal(keyLooksUnset('AIzaSyA1b2C3d4E5f6G7h8I9j0KlMnOpQrStU'), false);
});

test('the default eval path is the production JOB path (Prefer: respond-async, job budget): a job runs to done; every call is metered', async () => {
  const timing = require(join(ROOT, 'server', 'grading', 'timing.cjs'));
  const paper = loadInput(PAPER);
  const log = [];
  const seen = [];
  const stub = async (_m, c) => { seen.push(JSON.stringify(c)); return { text: JSON.stringify({ answers: [], results: paper.items.map((it) => ({ qNumber: it.qNumber, couldNotRead: true, note: 'stub' })) }), raw: { usageMetadata: { thoughtsTokenCount: 7, candidatesTokenCount: 3, promptTokenCount: 11 } } }; };
  const out = await runOne(makeRoute(meteredCall(stub, log), { gemini: 'stub' }, { jobs: true }), buildRequest(paper, paper.items, { base64: 'JVBERi0xLjQK', mime: 'application/pdf' }), { pollMs: 10 });
  assert.equal(out.path, 'job');
  assert.equal(out.jobState, 'done');
  const grade = log.filter((c) => c.kind === 'grade');
  assert.ok(grade.length >= 1);
  assert.equal(grade[0].timeoutMs, timing.jobTiming().perCallMs, 'the job per-call budget, not the synchronous deadline');
  assert.equal(grade[0].thinkingTokens, 7);
  assert.ok(seen.some((t) => t.includes('CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS')));
  const sync = await runOne(makeRoute(stub, { gemini: 'stub' }), buildRequest(paper, paper.items, { base64: 'JVBERi0xLjQK', mime: 'application/pdf' }));
  assert.equal(sync.path, 'sync');
});

test('Full Mock chunk plan: every chunk ≤ 15 marks and ≤ the job chunk size, covering each graded question once (real manifest when present)', async () => {
  const bank = await loadC12Bank();
  const typed = loadInput(TYPED); const paper = loadInput(PAPER);
  const ids = [...typed.items, ...paper.items].map((it) => it.questionId);
  const synthetic = [{ key: 'SYN-FM', kind: 'mock', family: 'c12-std', questionIds: ids, sectionBEQuestionIds: ids }];
  const syn = planManifestPaper(synthetic, bank, 'SYN-FM');
  assert.equal(syn.graded, ids.length);
  assert.ok(syn.chunks.every((c) => c.marks <= 15 || c.questions === 1));
  const file = join(ROOT, 'server', 'data', 'testSeriesPapersC12.json');
  if (!existsSync(file)) return; // the manifest lives on dev/class12; CI runs this PR merged with it
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  const mocks = manifest.filter((p) => p.kind === 'mock');
  assert.ok(mocks.length > 0);
  for (const p of mocks) {
    const plan = planManifestPaper(manifest, bank, p.key); // throws on any breach
    assert.equal(plan.questions, 38, p.key);
  }
});

test('--repeat stability: per-question min / max / spread, run totals, and a 5-marker moving by more than 1 mark is flagged', () => {
  const q = (n, marks) => ({ qNumber: n, questionId: 'Q' + n, question: { marks } });
  const st = stability([{ it: q(1, 3), awarded: [3, 3, 2.5] }, { it: q(4, 5), awarded: [3.5, 2, 2] }, { it: q(5, 5), awarded: [4, null, 4] }]);
  assert.deepEqual(st.questions.map((x) => [x.min, x.max, x.spread, x.unstable]), [[2.5, 3, 0.5, false], [2, 3.5, 1.5, true], [4, 4, 0, false]]);
  assert.equal(st.questions[2].notGradedRuns, 1);
  assert.deepEqual(st.totals, [10.5, 5, 8.5]);
  assert.equal(st.maxSpread, 1.5);
  assert.equal(st.unstable.length, 1);
});

test('C12-GRADER-CONSENSUS-1 through the REAL job path (stub model): the median run is used whole; scorecard, sheet and charge agree; consensus calls metered apart', async () => {
  const MARKS = { 1: 2, 2: 3, 3: 4, 4: 5 };
  // Only when needed: verify.cjs's key check triggers Q3 (3/4 but its final answer 'x = 9' mismatches) and Q4 (2/5 but 'x = 7' matches).
  // run 1 / run 2 / run 3 marks: Q3 3/1/2 → 2 (run 3); Q4 2/5/2.5 → 2.5 (run 3); Q1, Q2 graded once.
  const PLAN = { 1: { 1: 2, 2: 3, 3: 3, 4: 2 }, 2: { 3: 1, 4: 5 }, 3: { 3: 2, 4: 2.5 } };
  const SFA = { 3: 'x = 9', 4: 'x = 7' };
  const spec = { kind: 'typed', name: 'e2e', paperKey: 'TS-C12S-FM1', subject: 'Maths' };
  const items = [1, 2, 3, 4].map((n) => ({ qNumber: n, questionId: 'C12-CONS-' + n, question: { questionText: 'Question ' + n + ' text', marks: MARKS[n], section: 'C', finalAnswer: 'x = 7' }, studentAnswer: 'typed answer ' + n, expected: { marks: 0 } }));
  const steps = (m, total, tag) => Array.from({ length: total }, (_, i) => {
    const got = Math.max(0, Math.min(1, m - i));
    return { description: 'Step ' + (i + 1), studentWork: 'line ' + (i + 1), status: got === 1 ? 'correct' : got > 0 ? 'partial' : 'incorrect', marksAwarded: got, marksDeducted: 1 - got,
      teacherAnnotation: tag + ' step ' + (i + 1), mistakeType: got === 1 ? null : 'conceptual', correctedWorking: null };
  });
  const stub = async (_m, contents, cfg) => {
    const nums = [...JSON.stringify(contents).matchAll(/ {2}Q(\d+)\. \[/g)].map((x) => Number(x[1]));
    const run = /^c12cons3:/.test(cfg.chunkKey) ? 3 : /^c12cons2:/.test(cfg.chunkKey) ? 2 : 1;
    const results = nums.map((n) => ({ qNumber: n, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: steps(PLAN[run][n], MARKS[n], 'run' + run), teacherNote: 'run' + run,
      ...(run === 1 && n in SFA ? { studentFinalAnswer: SFA[n] } : {}) }));
    return { text: JSON.stringify({ results, summary: 'ok' }), raw: { usageMetadata: { thoughtsTokenCount: 7, candidatesTokenCount: 3, promptTokenCount: 11 } } };
  };
  const log = [];
  const wired = makeRoute(meteredCall(stub, log), { gemini: 'stub' }, { jobs: true });
  const out = await runOne(wired, buildRequest(spec, items, null), { pollMs: 10 });
  assert.equal(out.jobState, 'done');
  const body = out.body;
  assert.deepEqual(body.results.map((r) => r.marksAwarded), [2, 3, 2, 2.5]);
  assert.deepEqual(body.results.map((r) => r.annotatedSteps[0].teacherAnnotation.split(' ')[0]), ['run1', 'run1', 'run3', 'run3']);
  for (const r of body.results) assert.equal(r.annotatedSteps.reduce((s, x) => s + x.marksAwarded, 0), r.marksAwarded, 'sheet = question marks');
  assert.equal(body.gradedMarksAwarded, 9.5, 'scorecard = sum of the chosen runs');
  assert.equal(body.gradedCount, 4);
  assert.equal(/consensus|"chosen"/.test(JSON.stringify(body)), false, 'the consensus record is internal');
  const job = [...wired.jobCtx.fs.docs.values()].map((d) => d && d.job).find(Boolean);
  assert.equal(job.chargedCount, 4, 'charged per graded question, exactly as without the consensus');
  assert.deepEqual(log.map((c) => c.kind).sort(), ['consensus', 'consensus', 'consensus', 'consensus', 'grade'], 'runs 2 and 3: one call per question (≤ 5 marks per call)');
});

test('C12-GRADER-CONSENSUS-1 ROUTE: the request body\'s pageQuality reaches the page trigger on the Class 12 job path (sanitised); without it, a clean paper makes no extra call', async () => {
  const MARKS = { 1: 2, 2: 5 };
  const spec = { kind: 'typed', name: 'pq', paperKey: 'TS-C12S-FM1', subject: 'Maths' };
  const items = [1, 2].map((n) => ({ qNumber: n, questionId: 'C12-PQ-' + n, question: { questionText: 'Question ' + n + ' text', marks: MARKS[n], section: 'D' }, studentAnswer: 'typed answer ' + n, expected: { marks: 0 } }));
  const steps = (m, total) => Array.from({ length: total }, (_, i) => {
    const got = Math.max(0, Math.min(1, m - i));
    return { description: 'Step ' + (i + 1), studentWork: 'line ' + (i + 1), status: got === 1 ? 'correct' : got > 0 ? 'partial' : 'incorrect', marksAwarded: got, marksDeducted: 1 - got,
      teacherAnnotation: 's', mistakeType: got === 1 ? null : 'conceptual', correctedWorking: null };
  });
  const stub = async (_m, contents) => {
    const nums = [...JSON.stringify(contents).matchAll(/ {2}Q(\d+)\. \[/g)].map((x) => Number(x[1]));
    const results = nums.map((n) => ({ qNumber: n, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: steps(n === 2 ? 5 : 2, MARKS[n]), teacherNote: 'ok' }));
    return { text: JSON.stringify({ results, summary: 'ok' }), raw: { usageMetadata: {} } };
  };
  const FLAG = [{ page: 3, small: true, blurry: false, junk: 1 }];
  for (const [sp, pageQuality, want] of [[spec, FLAG, ['consensus', 'grade']], [spec, null, ['grade']], [spec, [{ page: 3, small: false, blurry: false }], ['grade']],
    [{ ...spec, examClass: 10 }, FLAG, ['grade']]]) {
    const log = [];
    const wired = makeRoute(meteredCall(stub, log), { gemini: 'stub' }, { jobs: true });
    const req = buildRequest(sp, items, null, { pageQuality });
    const out = await runOne(wired, req, { pollMs: 10 });
    assert.equal(out.jobState, 'done');
    assert.deepEqual(out.body.results.map((r) => r.marksAwarded), [2, 5]);
    assert.deepEqual(log.map((c) => c.kind).sort(), want, JSON.stringify([sp.examClass, pageQuality]));
  }
});
