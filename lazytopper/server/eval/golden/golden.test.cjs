'use strict';
// golden.test.cjs — G1 (the zero-call golden gate) and the golden data, tested. Zero model calls.
//
// Pins DECISIONS, not framework behaviour: the network block fires on every outbound path
// (and a real geminiClient call is stopped by it), the stored baseline replays faithfully,
// the gate passes today and FAILS — naming the metric — when a floor or an owner-paper
// expectation is crossed, the owner rulings are applied exactly once with their guard, and
// the truth data is internally consistent.

const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const GOLDEN = __dirname;
const LAZY = path.join(GOLDEN, '..', '..', '..');
const GATE = path.join(GOLDEN, 'goldenGate.cjs');
const floor = JSON.parse(fs.readFileSync(path.join(GOLDEN, 'floor.json'), 'utf8'));

function node(args, opts = {}) {
  return spawnSync(process.execPath, args, { cwd: LAZY, encoding: 'utf8', timeout: 240000, env: { ...process.env, API_KEY: '', AI_PROVIDER: '' }, ...opts });
}

// ── §1 the network block ────────────────────────────────────────────────────
test('§1 NETWORK BLOCK — every outbound path throws, and a REAL geminiClient call is stopped by it', () => {
  const script = `
    const nb = require(${JSON.stringify(path.join(GOLDEN, 'lib', 'netblock.cjs'))});
    nb.install();
    const tries = [];
    const t = async (name, fn) => { try { await fn(); tries.push(name + ':NOT-BLOCKED'); } catch (e) { tries.push(name + ':' + (e && e.code)); } };
    (async () => {
      await t('fetch', () => fetch('https://generativelanguage.googleapis.com/v1beta/models/x:generateContent'));
      await t('http.get', () => require('http').get('http://example.com'));
      await t('https.request', () => require('https').request('https://example.com'));
      await t('net.connect', () => require('net').connect(443, 'example.com'));
      await t('socket.connect', () => new (require('net').Socket)().connect(443, 'example.com'));
      await t('tls.connect', () => require('tls').connect(443, 'example.com'));
      await t('dns.lookup', () => require('dns').lookup('example.com', () => {}));
      const { createGeminiClient } = require(${JSON.stringify(path.join(LAZY, 'server', 'services', 'geminiClient.cjs'))});
      const gem = createGeminiClient({ GEMINI_API_KEY: 'k', DIRECT_GEMINI_API_KEY: 'k', HAS_REPLIT_PROXY: false, GEMINI_TIMEOUT_MS: 5000,
        telemetry: { increment() {}, recordWorkloadSample() {} }, usageLedger: { recordUsage() { return null; } } });
      await t('geminiClient.callGemini', () => gem.callGemini('gemini-2.5-flash', [{ role: 'user', parts: [{ text: 'x' }] }], {}));
      console.log(JSON.stringify({ tries, attempts: nb.attempts() }));
    })();`;
  const r = node(['-e', script]);
  assert.strictEqual(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout.trim().split('\n').pop());
  for (const x of out.tries) assert.match(x, /:ENETBLOCKED$/, 'not blocked: ' + x);
  assert.strictEqual(out.tries.length, 8);
  assert.ok(out.attempts >= 8, 'every blocked attempt must be COUNTED (the gate prints this as calls=); got ' + out.attempts);
});

// ── §2 the gate on the committed baseline ───────────────────────────────────
test('§2 G1 GATE — replays the committed baseline with calls=0 and verdict=PASS', () => {
  const r = node([GATE]);
  const line = (r.stdout.split('\n').find((l) => l.startsWith('GOLDEN: ')) || '');
  assert.ok(line, 'no GOLDEN line; stdout: ' + r.stdout.slice(0, 500));
  assert.match(line, / calls=0 /, line);
  assert.match(line, / changed=0 /, 'the stored baseline must replay byte-identically through today\'s post-processing: ' + line);
  assert.match(line, / verdict=PASS$/, line + '\n' + r.stdout);
  assert.strictEqual(r.status, 0);
  for (const k of Object.keys(floor.metrics)) assert.match(line, new RegExp(' ' + k + '='), 'metric ' + k + ' missing from the GOLDEN line');
});

// ── §3 the floor can fail, and names the metric ─────────────────────────────
test('§3 CONTROL — a floor one notch above today fails the gate and NAMES the metric', () => {
  const tmp = path.join(os.tmpdir(), 'golden-floor-control-' + process.pid + '.json');
  // "Today" is what the gate MEASURES on the current code, read from its own --json output —
  // not the floor file's value, which equals today only until post-processing changes
  // (GRADER-CORE-1 PR-2 replays the PR-1 run through new post-processing; the floor becomes
  // the acceptance bar, above or below today's number).
  const today = path.join(os.tmpdir(), 'golden-today-' + process.pid + '.json');
  node([GATE, '--json', today]);
  const measured = JSON.parse(fs.readFileSync(today, 'utf8')).metrics;
  fs.unlinkSync(today);
  const raised = JSON.parse(JSON.stringify(floor));
  raised.metrics.total_exact = Math.round((Number(measured.total_exact) + 0.1) * 10) / 10;
  fs.writeFileSync(tmp, JSON.stringify(raised));
  try {
    const r = node([GATE, '--floor', tmp]);
    assert.strictEqual(r.status, 1, 'a raised floor must FAIL the gate');
    assert.match(r.stdout, /verdict=FAIL/);
    assert.match(r.stdout, /below floor: total_exact=/, 'the failing metric must be named: ' + r.stdout);
  } finally { fs.unlinkSync(tmp); }
});

// ── §4 replay fidelity + owner paper control, in-process ────────────────────
test('§4 replay fidelity, and the owner-paper within-1/2 check FAILS when an expected owner mark moves', async () => {
  const quiet = { warn: console.warn, error: console.error };
  console.warn = () => {}; console.error = () => {};
  try {
    const { evaluateRun } = require('./lib/evaluate.cjs');
    const runDir = path.join(GOLDEN, 'runs', floor.runId);
    const ev = await evaluateRun(runDir);
    assert.strictEqual(ev.integrity.requestDigestMismatch.length, 0, 'every stored request re-derives byte-for-byte');
    assert.strictEqual(ev.integrity.replayIncomplete.length, 0, 'every replay consumes exactly its stored responses');
    assert.strictEqual(ev.integrity.changed, 0, 'today\'s post-processing reproduces every stored live body');
    assert.ok(ev.res.owner.n >= 10, 'the owner paper is in the baseline');
    // The production-setting baseline may never GRADE the owner paper (55 s timeouts), so the
    // owner check is exercised on the committed owner DIAGNOSTIC run (floor.extraRuns), whose
    // outputs are graded. CONTROL (M6 in-suite): move the expected mark of a question the
    // grader got within 1/2 by 1.5 and the within-1/2 rate must drop.
    // GRADER-CORE-1 PR-2: the acceptance run grades the owner paper at PRODUCTION settings
    // (80 s), so the floor run itself carries the graded owner outputs; the PR-1 diagnostic
    // extra run is used only when the floor still names one.
    const diag = (floor.extraRuns || []).find((x) => /owner/.test(x.label));
    const diagDir = diag ? path.join(GOLDEN, 'runs', diag.runId) : runDir;
    const d1 = await evaluateRun(diagDir);
    assert.strictEqual(d1.integrity.changed, 0, 'the owner diagnostic replays byte-identically');
    const graded = d1.res.rows.filter((r) => r.kind === 'owner' && r.status === 'graded');
    assert.ok(graded.length >= 10, 'the owner diagnostic must contain graded owner questions (got ' + graded.length + ')');
    const hit = graded.find((r) => r.withinHalf === true);
    assert.ok(hit, 'no owner question within 1/2 to perturb');
    const before = d1.res.owner.pct;
    const G = require('./lib/data.cjs').load();
    const q = G.owner.questions.find((x) => x.qNumber === Number(hit.caseId.slice(7)));
    const saved = q.expected.totalMarks;
    q.expected.totalMarks = saved + 1.5;
    try {
      const d2 = await evaluateRun(diagDir);
      assert.ok(d2.res.owner.pct < before, 'owner within-1/2 did not drop (' + before + ' -> ' + d2.res.owner.pct + ') — the owner check cannot fail');
    } finally { q.expected.totalMarks = saved; }
  } finally { console.warn = quiet.warn; console.error = quiet.error; }
});

// ── §5 the golden data ──────────────────────────────────────────────────────
test('§5 golden data — counts, sums, labels, locators', () => {
  const G = require('./lib/data.cjs').load();
  assert.strictEqual(G.cases.length, 54, '51 verified + 3 supplement cases');
  for (const c of G.cases) {
    const e = c.expected;
    if (e.totalMarks !== null) {
      const s = e.perStep.reduce((a, p) => a + Number(p.awarded), 0);
      assert.ok(Math.abs(s - e.totalMarks) < 1e-9, c.caseId + ': perStep sums to ' + s + ' not ' + e.totalMarks);
      assert.ok(e.totalMarks >= 0 && e.totalMarks <= c.marks, c.caseId + ' expected out of range');
    }
    if (c.mode === 'image') assert.strictEqual(c.synthetic, true, c.caseId + ' image must be labelled SYNTHETIC');
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(GOLDEN, 'images', 'manifest.json'), 'utf8'));
  for (const [k, v] of Object.entries(manifest)) assert.strictEqual(v.synthetic, true, k + ' manifest entry not labelled synthetic');
  const loc = require('./truth/locators.json').locators;
  for (const c of G.cases) {
    if (c.expected.wrongStep != null && c.expected.totalMarks !== null && !c.objective) assert.ok(loc[c.caseId], c.caseId + ' has a wrong step but no locator');
  }
  const oa = G.owner;
  assert.strictEqual(oa.label, 'REAL');
  assert.strictEqual(oa.questions.length, 10);
  assert.strictEqual(oa.questions.reduce((a, q) => a + q.marks, 0), 24);
  assert.strictEqual(oa.questions.reduce((a, q) => a + q.expected.totalMarks, 0), oa.expectedTotal);
  assert.strictEqual(oa.expectedTotal, 15);
  assert.strictEqual(oa.questions.filter((q) => q.subject === 'Science').length, 4, 'the paper has 4 Science questions (Q5, Q7, Q8, Q10)');
  assert.strictEqual(new Set(oa.questions.map((q) => q.chapterKey)).size, 10, '10 chapters');
  assert.ok(oa.questions.find((q) => q.qNumber === 2).questionText.includes('− 7x'), 'Q2 keeps its minus sign');
  assert.ok(oa.questions.find((q) => q.qNumber === 6).questionText.includes('−3'), 'Q6 keeps its minus sign');
  for (const f of Object.values(oa.files)) assert.ok(fs.existsSync(path.join(GOLDEN, f)), 'missing owner file ' + f);
  for (const p of G.probes.probes) if (p.twin) assert.ok(G.probes.probes.some((x) => x.probeId === p.twin && x.isTwin), p.probeId + ' has no clean twin');
  const vocabSrc = fs.readFileSync(path.join(LAZY, 'src', 'lib', 'desktop', 'topics.ts'), 'utf8');
  for (const v of G.vocab) assert.ok(vocabSrc.includes('"' + v.slug + '"'), 'topic slug ' + v.slug + ' no longer in topics.ts');
});

test('§7 MISMATCH (owner addendum) — cases resolve, and the scorer\'s three checks can pass AND fail', () => {
  const G = require('./lib/data.cjs').load();
  const { buildPlan } = require('./lib/planner.cjs');
  const { score } = require('./lib/score.cjs');
  assert.deepStrictEqual(G.mismatch.map((m) => m.caseId), ['GS-MM-01', 'GS-MM-02', 'GS-MM-03', 'GS-MM-04', 'GS-MM-05', 'GS-MM-06']);
  for (const m of G.mismatch) assert.strictEqual(m.label, 'SYNTHETIC');
  const m5 = G.mismatch.find((m) => m.caseId === 'GS-MM-05');
  assert.strictEqual(m5.resolvedQuestions.filter((q) => q.expected.answerMismatch === true).length, 1, 'M5: exactly ONE mismatched question');
  assert.deepStrictEqual(m5.entries, ['set'], 'M5 is set only');
  assert.strictEqual(G.mismatch.find((m) => m.caseId === 'GS-MM-06').expected.answerMismatch, null, 'M6 is undecidable (null)');
  assert.strictEqual(G.mismatch.find((m) => m.caseId === 'GS-MM-04').expected.answerMismatch, false, 'M4 (partly relevant) is graded normally');
  const job = buildPlan({ filter: (k) => k === 'W.MM.GS-MM-05' })[0];
  assert.ok(job && job.caseIds.length === 4);
  const step = (aw, type) => ({ stepNumber: 1, description: 'd', studentWork: 'w', status: aw > 0 ? 'correct' : 'incorrect', marksAwarded: aw, marksDeducted: 0, teacherAnnotation: '', mistakeType: type, correctedWorking: null });
  const res = (q, aw, extra) => ({ qNumber: q, couldNotRead: false, totalMarks: 2, marksAwarded: aw, annotatedSteps: [step(aw, null)], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, ...extra });
  const run = (results) => score({ items: [{ job, run: 1, record: { calls: [], wallMs: 1 }, rep: { httpStatus: 200, body: { ok: true, results } } }], detectItems: [] }).mismatch;
  // Legacy-shaped response (no field): Q3 scored 0 with no step marks / types -> legacy OK, detect = "not detected".
  const legacy = run([res(1, 2), res(2, 1.5), res(3, 0), res(4, 2.5)]);
  assert.strictEqual(legacy.legacy.pass, 1, 'legacy check must PASS on a 0-mark, untyped Q3');
  assert.strictEqual(legacy.detect.pass, 0, 'no answerMismatch field = not detected');
  assert.strictEqual(legacy.noFalse.pct, 100);
  // Legacy FAIL: Q3 awarded marks.
  assert.strictEqual(run([res(1, 2), res(2, 1.5), res(3, 1), res(4, 2.5)]).legacy.pass, 0, 'legacy check must FAIL when the mismatched answer earns marks');
  // v2-shaped: Q3 flagged and ungraded -> detect PASS; Q1 wrongly flagged -> a FALSE mismatch.
  const v2 = run([res(1, 2, { answerMismatch: true }), res(2, 1.5, { answerMismatch: false }), res(3, 0, { answerMismatch: true }), res(4, 2.5, { answerMismatch: false })]);
  assert.strictEqual(v2.detect.pass, 1, 'a flagged, ungraded Q3 must count as detected');
  assert.ok(v2.noFalse.pct < 100, 'a mismatch flag on a matching answer must count as a FALSE mismatch');
  // Flagged but still given marks is NOT a correct mismatch verdict.
  assert.strictEqual(run([res(1, 2), res(2, 1.5), res(3, 1, { answerMismatch: true }), res(4, 2.5)]).detect.pass, 0, 'a mismatch that still awards marks is wrong');
});

test('§8 single vs set compares each side\'s MEDIAN — the verdict never depends on the order or spelling of labels (D37)', () => {
  const { sideValue, sidesAgree, legacyModal } = require('./lib/score.cjs');
  const perms = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
  // GS-M15-a on the stored run: single 2 / 2.5 / 2, set 2.5 / 1.5 / 2 — both medians 2, in every run order
  for (const p of perms([2.5, 1.5, 2])) {
    assert.strictEqual(sideValue(p), 2, JSON.stringify(p));
    assert.ok(sidesAgree(sideValue([2, 2.5, 2]), sideValue(p)), 'the medians agree whatever the order: ' + JSON.stringify(p));
  }
  // the legacy modal broke the same three-way tie by sorting the marks as STRINGS ("1.5" first)
  assert.strictEqual(legacyModal(['2.5', '1.5', '2']), '1.5');
  // an even count takes the mean of the two middle values (no choice between them); statuses are a SET
  assert.strictEqual(sideValue([2, 3]), 2.5);
  assert.strictEqual(sideValue(['timeout', 'declined', 'declined']), sideValue(['declined', 'declined', 'timeout']));
  assert.ok(sidesAgree(sideValue(['declined', 'declined', 'declined']), sideValue(['declined', 'declined', 2])), 'mostly declined = declined');
  // within-½ is a separate variant; a real disagreement still disagrees (CONTROL)
  assert.ok(!sidesAgree(sideValue([2, 2.5, 2.5]), sideValue([2, 2, 2.5])) && sidesAgree(2.5, 2, 0.5), 'GS-M12-a: 2.5 vs 2 is not exact, is within ½');
  assert.ok(!sidesAgree(sideValue([2, 2, 2]), sideValue([3, 3, 3]), 0.5), 'CONTROL: 2 vs 3 disagrees in both variants');
});

test('§6 owner rulings — applied once, guarded, and the contested cases they settle are settled', () => {
  const D = require('./lib/data.cjs');
  const G = D.load();
  assert.strictEqual(G.casesById['GS-M15-a'].expected.totalMarks, 2, 'ruling (3): GS-M15-a re-pinned 0.5 -> 2');
  assert.strictEqual(G.casesById['GS-M15-a'].expected.departureFlagRequired, false);
  // Controller decision D33 (PR-2b): the student ATTEMPTED (correct skeletal equations), so it is not
  // unattempted. SUPERSEDED in its type by owner ruling BAL-1 (5 Nov 2026, GRADER-BALANCE-1): skeletal with
  // correct species and no failed balancing attempt on the page = exam technique (presentation), ½ per equation.
  assert.strictEqual(G.casesById['GS-S12-a'].expected.mistakeType, 'presentation', 'BAL-1: a skeletal equation with no evidence of inability = presentation');
  assert.strictEqual(G.casesById['GS-S12-a'].expected.totalMarks, 1, 'BAL-1: marks unchanged, ½ per unbalanced equation');
  assert.strictEqual(G.casesById['GS-S13-a'].expected.mistakeType, 'presentation', 'BAL-1: (c)(i) balances correctly — evidence of ability, never of inability');
  assert.strictEqual(G.casesById['GS-S12-b'].expected.mistakeType, 'calculation', 'BAL-1: coefficients written but wrong = calculation (unchanged)');
  for (const id of ['GS-M07-a', 'GS-SUP-03', 'GS-SUP-02', 'GS-M22-a', 'GS-M04-b', 'GS-M09-b', 'GS-M15-a', 'GS-S12-a', 'GS-S13-a']) {
    assert.strictEqual(G.casesById[id].expected.contested, false, id + ' should be settled by a ruling');
  }
  assert.strictEqual(G.casesById['GS-M07-a'].expected.totalMarks, 1.5, 'ruling (2): miscopy penalised once');
  assert.strictEqual(G.casesById['GS-M07-a'].expected.mistakeType, 'silly');
  // GUARD: a re-pin whose recorded old value no longer matches must THROW, never overwrite.
  const fake = { 'GS-X': { expected: { totalMarks: 1, perStep: [] } } };
  assert.throws(() => D.applyRepins(fake, { repins: [{ caseId: 'GS-X', kind: 'changed', field: 'totalMarks', old: 0.5, new: 2, ruling: '3' }] }), /no longer equals the recorded old value/);
});

// ── §8 GRADER-CORE-1 PR-3 (C8): stored calls are matched by CHUNK IDENTITY, not by order ──
test('§8 replay keying — keyed records match model+chunkKey+attempt; legacy records serve the k-th attempt; nothing else', () => {
  const { pickStoredCall } = require('./lib/replay.cjs');
  const call = (model, extra = {}) => ({ ok: true, text: '{}', http: [{ model }], ...extra });
  // KEYED (a PR-3 live run): parallel chunks finish in any order; each gets its own stored call.
  const keyed = [call('m', { chunkKey: 'q2+q3', attempt: 1 }), call('m', { chunkKey: 'q0+q1', attempt: 1 }), call('m', { chunkKey: 'q0', attempt: 2 })];
  const used = new Set();
  assert.strictEqual(pickStoredCall(keyed, used, 'm', { chunkKey: 'q0+q1', attempt: 1 }), 1);
  assert.strictEqual(pickStoredCall(keyed, used, 'm', { chunkKey: 'q2+q3', attempt: 1 }), 0);
  assert.strictEqual(pickStoredCall(keyed, used, 'm', { chunkKey: 'q0', attempt: 2 }), 2);
  assert.strictEqual(pickStoredCall(keyed, used, 'm', { chunkKey: 'q1', attempt: 2 }), -1, 'a request the live run never made finds NOTHING (honest: a new run is needed)');
  assert.strictEqual(pickStoredCall(keyed, used, 'other-model', { chunkKey: 'q0+q1', attempt: 1 }), -1);
  // LEGACY (PR-1/PR-2 runs, one call per group + parse-miss retry): every chunk's attempt k reads stored call k.
  const legacy = [call('m'), call('m')];
  assert.deepStrictEqual([1, 1, 1, 2].map((a) => pickStoredCall(legacy, new Set(), 'm', { attempt: a, chunkKey: 'q' + a })), [0, 0, 0, 1]);
  assert.strictEqual(pickStoredCall([call('m')], new Set(), 'm', { attempt: 2 }), 0, 'fewer stored calls than attempts: the last one (a stored timeout replays as a timeout)');
  // No hint at all: first unconsumed for the model, as before.
  const u = new Set([0]);
  assert.strictEqual(pickStoredCall(legacy, u, 'm', {}), 1);
});

test('§9 CONTROL — chunking is result-neutral on a LEGACY whole-paper reply: the merged paper equals the one-call grade', async () => {
  const { replayJob } = require('./lib/replay.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const job = buildPlan({ includeDetect: false }).find((j) => j.entry === 'set' && (j.request.questions || []).length >= 4 && !('acceptsV2' in j.request));
  assert.ok(job, 'a stored-plan paper with ≥ 4 questions exists');
  const qs = job.request.questions;
  const text = JSON.stringify({ results: qs.map((q, i) => ({ qNumber: q.qNumber, couldNotRead: false, addressesQuestion: 'yes', marksAwarded: Math.min(1, q.marks),
    annotatedSteps: [{ description: 's', studentWork: 'answer ' + i, status: 'correct', marksAwarded: Math.min(1, q.marks), marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null }], teacherNote: 'n' + i })), summary: 's' });
  const record = { jobKey: job.jobKey, requestDigest: job.requestDigest, calls: [{ ok: true, text, http: [{ model: 'gemini-2.5-flash' }] }] };
  const quiet = console.warn; console.warn = () => {};
  let rep;
  try { rep = await replayJob(job, record, { model: 'gemini-2.5-flash' }); } finally { console.warn = quiet; }
  assert.strictEqual(rep.httpStatus, 200);
  assert.strictEqual(rep.body.results.length, qs.length);
  assert.ok(rep.body.results.every((r, i) => r.couldNotRead === false && r.teacherNote.startsWith('n' + i)), 'every chunk read ITS OWN questions from the one stored reply');
  assert.deepStrictEqual([rep.servedCalls, rep.unusedCalls], [1, 0], 'one stored call, counted once though it served every chunk');
});

test('§10 the DUPLICATE-NUMBER paper (B\'s T2) is planned and scored by POSITION; its files are the copied originals', () => {
  const { buildPlan } = require('./lib/planner.cjs');
  const { load } = require('./lib/data.cjs');
  const crypto = require('crypto');
  const G = load();
  assert.strictEqual(G.dupPaper.key.synthetic, true);
  const plan = buildPlan({ includeDetect: true });
  const job = plan.find((j) => j.jobKey === 'W.DUP.T2');
  assert.ok(job && plan.find((j) => j.jobKey === 'V2.W.DUP.T2') && plan.find((j) => j.jobKey === 'D.PAPER.T2') && plan.find((j) => j.jobKey === 'V2.D.PAPER.OA-01'));
  assert.deepStrictEqual(job.request.questions.map((q) => q.qNumber), [1, 2, 3, 4, 5, 5, 6, 7], 'two questions printed "Q5"');
  assert.deepStrictEqual(Object.values(job.qIndexes), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.ok(!('acceptsV2' in job.request), 'the legacy job is the client shape of today');
  // scorer: a body whose two Q5 results differ is read by position, not by number
  const { score } = require('./lib/score.cjs');
  const results = job.request.questions.map((q, i) => ({ qNumber: q.qNumber, couldNotRead: false, totalMarks: q.marks, marksAwarded: i === 5 ? 1 : i === 4 ? 1.5 : 0, annotatedSteps: [], mistakeSummary: {}, teacherNote: 'n' }));
  const res = score({ items: [{ job, run: 1, record: { wallMs: 1000, calls: [] }, rep: { httpStatus: 200, body: { ok: true, results } } }], detectItems: [] });
  assert.deepStrictEqual(res.dup.q5, { n: 2, graded: 2, pct: 100 });
  const q5 = res.dup.rows.filter((r) => /Q5/.test(r.id)).map((r) => [r.id, r.awarded, r.expected]);
  assert.deepStrictEqual(q5, [['DUP-T2-Q5a', 1.5, 1.5], ['DUP-T2-Q5b', 1, 1]], 'each Q5 is scored against ITS OWN key');
  // the copied files are byte-identical to the key's declared set (no edit in place)
  for (const f of ['T2_questions.pdf', 'T2_answers.pdf', 'expected-key.md']) assert.ok(fs.existsSync(path.join(GOLDEN, 'dup-number-T2', f)), f);
  assert.strictEqual(crypto.createHash('sha256').update(fs.readFileSync(path.join(GOLDEN, 'dup-number-T2', 'T2_answers.pdf'))).digest('hex').slice(0, 16), 'a5954695ad4a47cc');
});

test('§11 the RE-BASELINE (runs/<id>/rebaseline.json) is digest-pinned: a tampered entry counts as changed, an unused entry is stale', async () => {
  const quiet = { warn: console.warn, error: console.error };
  console.warn = () => {}; console.error = () => {};
  const rbFile = path.join(GOLDEN, 'runs', floor.runId, 'rebaseline.json');
  const original = fs.readFileSync(rbFile, 'utf8');
  try {
    const { evaluateRun } = require('./lib/evaluate.cjs');
    const runDir = path.join(GOLDEN, 'runs', floor.runId);
    const rb = JSON.parse(original);
    const keys = Object.keys(rb.entries);
    // A17 owner rulings 1 and 2 (GRADING-JOBS-1 J0) add two declared classes: the one fixed unit comment,
    // and a subjective non-attempt that is now NOT ATTEMPTED instead of a graded 0; ruling 3 as changed by the
    // owner 2026-10-06 adds the medium class (a Hinglish answer: ½ once, one fixed comment).
    const DECLARED = ['v2-notGraded-field', 'detect-symbols-restored', 'd38-not-found-pending', 'd38-blank-slot-unattempted', 'a17-r1-units', 'a17-r2-not-attempted', 'a17-r3-medium', 'a17-rb-cap', 'g-conseq-1', 'g-mcq-habit-1', 'g-knowledge-evidence-1', 'g-balancing-1', 'g-missing-type-1'];
    assert.ok(keys.length > 0 && keys.every((k) => rb.entries[k].class.split('+').every((c) => DECLARED.includes(c))), 'only the declared classes');
    // A LEGACY grading body may change only by controller decision D38 (not found → pending; a blank
    // slot → unattempted) or an A17 owner ruling (1: the unit comment; 2: not attempted); the v2 field
    // and the detect restore never touch one.
    // MCQ-TYPE-2 (owner ruling 2026-10-23) adds g-mcq-habit-1: a RIGHT MCQ with flawed working keeps its type at 0 marks.
    assert.ok(keys.filter((k) => !k.startsWith('detect:') && !/:V2\./.test(k)).every((k) => rb.entries[k].class.split('+').every((c) => /^(?:d38-|a17-|g-mcq-habit-1$|g-knowledge-evidence-1$|g-balancing-1$|g-missing-type-1$)/.test(c))), 'a legacy body changes only under D38, an A17 ruling, the MCQ-TYPE-2 ruling, the GRADER-QUALITY-1 knowledge-evidence ruling, the GRADER-BALANCE-1 balancing ruling or the MISSING-TYPE-1 ruling');
    const ok = await evaluateRun(runDir);
    assert.deepStrictEqual([ok.integrity.changed, ok.integrity.rebaselined, ok.integrity.rebaselineStale.length], [0, keys.length, 0]);
    // CONTROL 1: one tampered `to` → that body counts as changed again.
    const t = JSON.parse(original); t.entries[keys[0]].to = '0'.repeat(64);
    fs.writeFileSync(rbFile, JSON.stringify(t));
    const bad = await evaluateRun(runDir);
    assert.strictEqual(bad.integrity.changed, 1);
    assert.deepStrictEqual(bad.integrity.rebaselineStale, [keys[0]]);
    // CONTROL 2: an entry for a body that did not change is STALE (the gate names it).
    // (MCQ-TYPE-2: run1's GS-M01-a body now changes under g-mcq-habit-1; run2's — the model typed nothing — does not.)
    const s = JSON.parse(original); s.entries['run2:S.CI.GS-M01-a'] = { from: 'x', to: 'y', class: 'v2-notGraded-field' };
    fs.writeFileSync(rbFile, JSON.stringify(s));
    const stale = await evaluateRun(runDir);
    assert.deepStrictEqual(stale.integrity.rebaselineStale, ['run2:S.CI.GS-M01-a']);
  } finally {
    fs.writeFileSync(rbFile, original);
    console.warn = quiet.warn; console.error = quiet.error;
  }
});

test('§11b ★ J0-FIXUP — every A17 re-baseline entry is VERIFIED against its class: replaying the body and undoing its delta lands exactly on a17.base, and the delta obeys the class rules (lib/rebaselineClasses.cjs)', async () => {
  const quiet = { warn: console.warn, error: console.error };
  console.warn = () => {}; console.error = () => {};
  try {
    const { loadRun, replayJob } = require('./lib/replay.cjs');
    const { buildPlan, digest } = require('./lib/planner.cjs');
    const { undoDelta, classViolations, diffBodies } = require('./lib/rebaselineClasses.cjs');
    const runDir = path.join(GOLDEN, 'runs', floor.runId);
    const R = loadRun(runDir);
    const rb = R.rebaseline;
    const plan = Object.fromEntries(buildPlan({ includeDetect: true }).map((j) => [j.jobKey, j]));
    const keys = Object.keys(rb.entries).filter((k) => /(^|\+)a17-/.test(rb.entries[k].class) || rb.entries[k].conseq || rb.entries[k].habit || rb.entries[k].balance || rb.entries[k].mtype);
    assert.ok(keys.length > 0, 'CONTROL: there are A17 entries to verify');
    const byKey = {};
    for (const run of Object.keys(R.runs)) for (const rec of R.runs[run]) byKey['run' + run + ':' + rec.jobKey] = rec;
    let checked = 0;
    let sample = null;
    for (const k of keys) {
      const e = rb.entries[k];
      if (e.class === 'g-balancing-1') {
        // GRADER-BALANCE-1 (owner ruling 2026-11-05): a g-balancing-1-ONLY entry replays to the pinned digest, undoing the
        // delta lands on balance.base (the stored body), and the class rules hold (lib/rebaselineClasses.cjs balanceViolations)
        const repB = await replayJob(plan[byKey[k].jobKey], byKey[k], { config: R.manifest && R.manifest.config });
        assert.strictEqual(digest(repB.body), e.to, k + ': the replayed body is the pinned one');
        const priorB = undoDelta(repB.body, e.balance.delta);
        assert.ok(priorB && digest(priorB) === e.balance.base && e.balance.base === e.from, k + ': undoing the g-balancing-1 delta must land exactly on balance.base (the stored body)');
        assert.deepStrictEqual(require('./lib/rebaselineClasses.cjs').balanceViolations(e.balance.delta, repB.body, priorB), [], k + ' (g-balancing-1)');
        checked += 1;
        continue;
      }
      assert.ok(!e.balance, k + ': a g-balancing-1 change on top of another class needs its own peel here (none exists today)');
      if (e.class === 'g-missing-type-1') {
        // MISSING-TYPE-1 (owner ruling 2026-11-05 14:04): a g-missing-type-1-ONLY entry replays to the pinned digest,
        // undoing the delta lands on mtype.base (the stored body), and the rules hold
        const repM = await replayJob(plan[byKey[k].jobKey], byKey[k], { config: R.manifest && R.manifest.config });
        assert.strictEqual(digest(repM.body), e.to, k + ': the replayed body is the pinned one');
        const priorM = undoDelta(repM.body, e.mtype.delta);
        assert.ok(priorM && digest(priorM) === e.mtype.base && e.mtype.base === e.from, k + ': undoing the g-missing-type-1 delta must land exactly on mtype.base (the stored body)');
        assert.deepStrictEqual(require('./lib/rebaselineClasses.cjs').mtypeViolations(e.mtype.delta, repM.body), [], k + ' (g-missing-type-1)');
        checked += 1;
        continue;
      }
      if (!/(^|\+)a17-/.test(e.class) && e.habit && !e.conseq) {
        // MCQ-TYPE-2: a g-mcq-habit-1-ONLY entry replays to the pinned digest, undoing the delta lands on habit.base, the rules hold
        const repH = await replayJob(plan[byKey[k].jobKey], byKey[k], { config: R.manifest && R.manifest.config });
        assert.strictEqual(digest(repH.body), e.to, k + ': the replayed body is the pinned one');
        const priorH = undoDelta(repH.body, e.habit.delta);
        assert.ok(priorH && digest(priorH) === e.habit.base && e.habit.base === e.from, k + ': undoing the g-mcq-habit-1 delta must land exactly on habit.base (the stored body)');
        assert.deepStrictEqual(require('./lib/rebaselineClasses.cjs').habitViolations(e.habit.delta, repH.body), [], k + ' (g-mcq-habit-1)');
        checked += 1;
        continue;
      }
      if (!/(^|\+)a17-/.test(e.class)) {
        // a g-conseq-1-ONLY entry (no A17 part): it replays to the pinned digest, undoing the delta lands on conseq.base, the rules hold
        const rep0 = await replayJob(plan[byKey[k].jobKey], byKey[k], { config: R.manifest && R.manifest.config });
        assert.strictEqual(digest(rep0.body), e.to, k + ': the replayed body is the pinned one');
        const prior = undoDelta(rep0.body, e.conseq.delta);
        assert.ok(prior && digest(prior) === e.conseq.base, k + ': undoing the g-conseq-1 delta must land exactly on conseq.base');
        assert.deepStrictEqual(require('./lib/rebaselineClasses.cjs').conseqViolations(e.conseq.delta, rep0.body), [], k + ' (g-conseq-1)');
        checked += 1;
        continue;
      }
      assert.ok(e.a17 && Array.isArray(e.a17.delta) && e.a17.delta.length > 0, k + ': an A17 entry carries its base and delta');
      const classes = e.class.split('+').filter((c) => c.startsWith('a17-'));
      if (!e.class.split('+').some((c) => !c.startsWith('a17-'))) assert.strictEqual(e.a17.base, e.from, k + ': an A17-only entry starts from the stored body');
      const rep = await replayJob(plan[byKey[k].jobKey], byKey[k], { config: R.manifest && R.manifest.config });
      assert.strictEqual(digest(rep.body), e.to, k + ': the replayed body is the pinned one');
      // GRADER-QUALITY-1 (owner ruling 2026-11-05): an entry may carry a g-knowledge-evidence-1 change on top; peel it first.
      let a17Body = rep.body;
      if (e.knowl) {
        a17Body = undoDelta(rep.body, e.knowl.delta);
        assert.ok(a17Body && digest(a17Body) === e.knowl.base, k + ': undoing the g-knowledge-evidence-1 delta must land exactly on knowl.base');
        assert.deepStrictEqual(require('./lib/rebaselineClasses.cjs').knowlViolations(e.knowl.delta, rep.body), [], k + ' (g-knowledge-evidence-1)');
      }
      const knowlPeeled = a17Body;
      // GRADER-CONSEQUENTIAL-1: an entry may carry a g-conseq-1 change on top of its A17 one; peel it first.
      if (e.conseq) {
        a17Body = undoDelta(knowlPeeled, e.conseq.delta);
        assert.ok(a17Body && digest(a17Body) === e.conseq.base, k + ': undoing the g-conseq-1 delta must land exactly on conseq.base');
        assert.deepStrictEqual(require('./lib/rebaselineClasses.cjs').conseqViolations(e.conseq.delta, knowlPeeled), [], k + ' (g-conseq-1)');
      }
      const before = undoDelta(a17Body, e.a17.delta);
      assert.ok(before && digest(before) === e.a17.base, k + ': undoing the delta must land exactly on a17.base (nothing changed outside it)');
      assert.deepStrictEqual(classViolations(classes, e.a17.delta, knowlPeeled), [], k + ' (' + classes.join('+') + ')');
      if (!sample && classes.length === 1 && classes[0] === 'a17-r1-units' && Array.isArray(rep.body.results)) sample = { k, e, body: rep.body, before };
      checked += 1;
    }
    assert.strictEqual(checked, keys.length);
    // CONTROL 1 (the audit's relabel): a not-attempted body labelled "units" is REFUSED.
    const na = keys.find((k) => rb.entries[k].class.split('+').includes('a17-r2-not-attempted'));
    const naRec = byKey[na];
    const naRep = await replayJob(plan[naRec.jobKey], naRec, { config: R.manifest && R.manifest.config });
    assert.notDeepStrictEqual(classViolations(['a17-r1-units'], rb.entries[na].a17.delta, naRep.body), [], 'a not-attempted change is not a units change');
    // CONTROL 2 (the audit's mutation): the units change ALSO takes ½ from an UNRELATED step — the
    // delta a generator would record is REFUSED by the units rule.
    assert.ok(sample, 'CONTROL: a units entry on a paper body');
    const mutated = JSON.parse(JSON.stringify(sample.body));
    const r = mutated.results.find((x) => (x.annotatedSteps || []).some((st) => /write the unit/.test(st.teacherAnnotation)) && (x.annotatedSteps || []).some((st) => !/unit/.test(st.teacherAnnotation) && st.marksAwarded >= 0.5));
    const other = r.annotatedSteps.find((st) => !/unit/.test(st.teacherAnnotation) && st.marksAwarded >= 0.5);
    other.marksAwarded -= 0.5; other.marksDeducted += 0.5; r.marksAwarded -= 0.5;
    const v = classViolations(['a17-r1-units'], diffBodies(sample.before, mutated), mutated);
    assert.ok(v.some((x) => /a step that ends with no a17-r1-units text changed/.test(x)), 'an unrelated ½ under the units class is refused: ' + JSON.stringify(v));
  } finally { console.warn = quiet.warn; console.error = quiet.error; }
});

test('§12 replay of a PR-3 live run is faithful: a call still in flight at the request deadline replays as that TIMEOUT; detection replays on the run\'s own (proxy) detect model', async () => {
  const { replayJob } = require('./lib/replay.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const grading = require('../../grading/rules.cjs');
  const plan = buildPlan({ includeDetect: true });
  // D43: only a paper of MORE than 10 questions is chunked — the owner's 27-question paper (9 chunks of 3).
  const job = plan.find((j) => j.jobKey === 'W.OA2.MULTI');
  assert.ok(job && job.request.questions.length === 27, 'the 27-question owner paper is planned (chunks q0+q1+q2 … q24+q25+q26)');
  const qs = job.request.questions;
  const text = JSON.stringify({ results: qs.map((q, i) => ({ qNumber: q.qNumber, couldNotRead: false, addressesQuestion: 'yes', marksAwarded: Math.min(1, q.marks),
    annotatedSteps: [{ description: 's', studentWork: 'answer ' + i, status: 'correct', marksAwarded: Math.min(1, q.marks), marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null }], teacherNote: 'n' + i })), summary: 's' });
  const ok = (chunkKey, attempt) => ({ ok: true, text, chunkKey, attempt, http: [{ model: 'gemini-2.5-flash', httpStatus: 200 }] });
  // live 2026-10-06 (V2.W.OA2.MULTI): a chunk timed out at 45 s, its single-question retries ran,
  // and one retry was still in flight when the request deadline ended the job — stored with no
  // outcome and no HTTP record. Live, that question came back NOT GRADED as a timeout.
  const keys = Array.from({ length: 9 }, (_, k) => ['q' + 3 * k, 'q' + (3 * k + 1), 'q' + (3 * k + 2)].join('+'));
  const timedOut = { ok: false, chunkKey: 'q24+q25+q26', attempt: 1, error: { status: 504, message: 'Gemini request timed out after 45000ms' }, http: [{ model: 'gemini-2.5-flash', errClass: 'AbortError' }] };
  const inFlight = { ok: false, chunkKey: 'q26', attempt: 2, http: [] };
  const record = (last) => ({ jobKey: job.jobKey, requestDigest: job.requestDigest, calls: [...keys.slice(0, 8).map((k) => ok(k, 1)), timedOut, ok('q24', 2), ok('q25', 2), last] });
  const quiet = console.warn; console.warn = () => {};
  let rep; let ctl;
  try {
    rep = await replayJob(job, record(inFlight), { model: 'gemini-2.5-flash' });
    // CONTROL: the same retry stored as a real provider error replays as an ERROR, not a timeout
    ctl = await replayJob(job, record({ ok: false, chunkKey: 'q26', attempt: 2, error: { status: 500, message: 'internal' }, http: [{ model: 'gemini-2.5-flash', httpStatus: 500 }] }), { model: 'gemini-2.5-flash' });
  } finally { console.warn = quiet; }
  const r = rep.body.results;
  assert.strictEqual(r.length, 27);
  assert.strictEqual(r[26].note, grading.NOT_GRADED_TIMEOUT_NOTE, 'the in-flight retry replays as the deadline TIMEOUT it was live');
  assert.ok(r.slice(0, 26).every((x) => x.note !== grading.NOT_GRADED_TIMEOUT_NOTE && x.note !== grading.NOT_GRADED_ERROR_NOTE), 'every other question was graded');
  assert.deepStrictEqual([rep.servedCalls, rep.unusedCalls], [12, 0], 'every stored call consumed — the replay is complete');
  assert.strictEqual(ctl.body.results[26].note, grading.NOT_GRADED_ERROR_NOTE, 'CONTROL: a stored provider error stays an error');
  // Detection: the body names the model that detected, so a --detect-model (proxy) run replays on it.
  const dj = plan.find((j) => j.entry === 'detect' && j.jobKey.startsWith('D.ITEM.'));
  const dtext = JSON.stringify({ detectedMarks: 2, marksSource: 'inferred', detectedSubject: 'Maths', detectedTopic: 'polynomials', detectedObjective: false, detectedAnswer: null,
    questions: [{ questionNumber: null, questionText: 'Find the zeroes of the polynomial x² − 5x + 6.', marks: 2, marksSource: 'inferred', objective: false, answer: null }] });
  const drec = { jobKey: dj.jobKey, requestDigest: dj.requestDigest, calls: [{ ok: true, text: dtext, attempt: 1, http: [{ model: 'gemini-3.8-flash', httpStatus: 200 }] }] };
  const config = { core: true, model: 'gemini-3.8-flash', thinkingBudget: null, gradingMode: 'single' };
  console.warn = () => {};
  let proxy; let dflt;
  try {
    proxy = await replayJob(dj, drec, { config, detectModel: 'gemini-3.8-flash' });
    dflt = await replayJob(dj, drec, { config });
  } finally { console.warn = quiet; }
  assert.ok(JSON.stringify(proxy.body).includes('gemini-3.8-flash') && !JSON.stringify(proxy.body).includes('gemini-2.5-flash'), 'the proxy run replays on its own detect model');
  assert.ok(JSON.stringify(dflt.body).includes('gemini-2.5-flash'), 'CONTROL: without detectModel the production detect model is used (PR-1/PR-2 runs)');
});

// ── §J1 the 0-call JOB case (GRADING-JOBS-1 J1, controller decision D13) ─────
// The stored /api/grade-worksheet replies of the floor's runs, replayed through the background-job
// path AND the synchronous path (goldenJobs.cjs, network hard-blocked): every job's final body is
// byte-identical to the synchronous 200, and every row a job published as final while it ran equals
// its final entry.
test('§J1 GOLDEN JOB CASE — job final body == sync body for every stored paper (single-call AND multi-chunk), every final:true row == its final row, and a real flip stays provisional', () => {
  const r = node([path.join(GOLDEN, 'goldenJobs.cjs')]);
  const line = (r.stdout.split('\n').find((l) => l.startsWith('GOLDEN-JOBS: ')) || '');
  assert.ok(line, 'no GOLDEN-JOBS line; stdout: ' + r.stdout.slice(0, 500) + ' stderr: ' + String(r.stderr).slice(0, 500));
  assert.match(line, / calls=0 /, line);
  assert.match(line, / bodyDiffs=0 /, line + '\n' + r.stdout);
  assert.match(line, / finalRowDiffs=0 /, line + '\n' + r.stdout);
  assert.match(line, / errors=0 /, line + '\n' + r.stdout);
  const jobs = Number((line.match(/ jobs=(\d+)/) || [])[1]);
  const finals = Number((line.match(/ finalRows=(\d+)/) || [])[1]);
  assert.ok(jobs >= 100 && finals > 0, 'the case must actually compare papers and rows: ' + line);
  // J1 FIXUP (audit Q5): the case must contain the multi-chunk union, in stored data AND in a real flip.
  const n = (k) => Number((line.match(new RegExp(' ' + k + '=(\\d+)')) || [])[1]);
  assert.ok(n('multiChunkOneDocument') >= 1, 'stored replies must include a multi-chunk one-document paper: ' + line);
  assert.ok(n('flipParts') > 1 && n('flipProvisionalChanged') >= 1, 'the synthetic flip must be multi-chunk and really flip: ' + line);
  assert.match(line, / verdict=PASS$/, line);
  assert.strictEqual(r.status, 0);
});

// ── §11c GRADER-CONSEQUENTIAL-1: the g-conseq-1 class can FAIL ───────────────
test('§11c ★ g-conseq-1 accepts exactly the consequential change and REFUSES anything else (a mark moved, a total moved, a forward pointer, a rewritten type, a bucket that is not the pointed-to step type)', async () => {
  const { conseqViolations } = require('./lib/rebaselineClasses.cjs');
  const rb = JSON.parse(fs.readFileSync(path.join(GOLDEN, 'runs', floor.runId, 'rebaseline.json'), 'utf8'));
  const keys = Object.keys(rb.entries).filter((k) => rb.entries[k].conseq);
  assert.ok(keys.length > 0, 'CONTROL: the owner anomaly paper (V2.W.CIM.OA-01, Q4) is re-baselined under g-conseq-1');
  const delta = rb.entries[keys[0]].conseq.delta;
  const { loadRun, replayJob } = require('./lib/replay.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const R = loadRun(path.join(GOLDEN, 'runs', floor.runId));
  const plan = Object.fromEntries(buildPlan({ includeDetect: true }).map((j) => [j.jobKey, j]));
  const byKey = {};
  for (const run of Object.keys(R.runs)) for (const rec of R.runs[run]) byKey['run' + run + ':' + rec.jobKey] = rec;
  const body = (await replayJob(plan[byKey[keys[0]].jobKey], byKey[keys[0]], { config: R.manifest && R.manifest.config })).body;
  const stepIdx = delta.findIndex(([p]) => p.includes('annotatedSteps'));
  const bucketIdx = delta.findIndex(([p]) => p.includes('marksLostByType'));
  assert.ok(stepIdx >= 0 && bucketIdx >= 0);
  assert.deepStrictEqual(conseqViolations(delta, body), [], 'the real delta is accepted');
  const mut = (fn) => { const d = JSON.parse(JSON.stringify(delta)); fn(d); return conseqViolations(d, body); };
  assert.ok(mut((d) => { d[bucketIdx][2] = d[bucketIdx][2] + 0.5; }).some((v) => /total moved/.test(v)), 'a moved total is refused');
  assert.ok(mut((d) => { d[stepIdx][2].marksAwarded = (d[stepIdx][2].marksAwarded || 0) + 0.5; }).some((v) => /more than the new consequentialOf/.test(v)), 'a mark moved on a step is refused');
  assert.ok(mut((d) => { d[stepIdx][2].mistakeType = 'silly'; }).some((v) => /more than the new consequentialOf/.test(v)), 'a rewritten type is refused');
  assert.ok(mut((d) => { d[stepIdx][2].consequentialOf = 99; }).some((v) => /EARLIER step/.test(v)), 'a forward pointer is refused');
  assert.ok(mut((d) => { d.push([['results', 3, 'marksAwarded'], 2, 3]); }).some((v) => /outside the g-conseq-1 rules/.test(v)), 'any other node is refused');
  // D248: the bucket that gained must be the pointed-to step's type (here conceptual); moving the gain to silly is refused
  assert.ok(mut((d) => { d[bucketIdx][0] = d[bucketIdx][0].slice(0, -1).concat(['silly']); }).length > 0, 'a gain in a bucket other than the pointed-to step type is refused');
});

// ── §11e GRADER-BALANCE-1: the g-balancing-1 class can FAIL ─────────────────
test('§11e ★ g-balancing-1 accepts exactly the balancing ruling (type read from the page, ½ per equation) and REFUSES anything else', async () => {
  const { balanceViolations, undoDelta } = require('./lib/rebaselineClasses.cjs');
  const rb = JSON.parse(fs.readFileSync(path.join(GOLDEN, 'runs', floor.runId, 'rebaseline.json'), 'utf8'));
  const keys = Object.keys(rb.entries).filter((k) => rb.entries[k].balance);
  assert.ok(keys.length > 0, 'CONTROL: GS-S12-a / GS-S13-a (skeletal equations) are re-baselined under g-balancing-1');
  const { loadRun, replayJob } = require('./lib/replay.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const R = loadRun(path.join(GOLDEN, 'runs', floor.runId));
  const plan = Object.fromEntries(buildPlan({ includeDetect: true }).map((j) => [j.jobKey, j]));
  const k = keys.find((x) => /:S\.CI\.GS-S12-a$/.test(x));
  assert.ok(k, 'CONTROL: the GS-S12-a single-question entry');
  const rec = R.runs[k.match(/^run(\d+):/)[1]].find((r) => r.jobKey === k.replace(/^run\d+:/, ''));
  const quiet = { warn: console.warn, error: console.error };
  console.warn = () => {}; console.error = () => {};
  let body;
  try { body = (await replayJob(plan[rec.jobKey], rec, { config: R.manifest && R.manifest.config })).body; } finally { console.warn = quiet.warn; console.error = quiet.error; }
  const delta = rb.entries[k].balance.delta;
  const before = undoDelta(body, delta);
  assert.deepStrictEqual(balanceViolations(delta, body, before), [], 'the real delta is accepted');
  const typed = delta.find((d) => d[0][d[0].length - 1] === 'mistakeType');
  const at = typed[0].slice(0, -1);
  const withType = (t) => { const b = JSON.parse(JSON.stringify(body)); at.reduce((x, kk) => x[kk], b).mistakeType = t; return b; };
  // the old S4a reading (conceptual) is refused: a stored reply carries no evidence of inability
  assert.ok(balanceViolations(delta.map((d) => (d === typed ? [d[0], d[1], 'conceptual'] : d)), withType('conceptual'), before).some((v) => /the page says presentation/.test(v)), 'conceptual without evidence is refused');
  // calculation on a skeletal equation (no coefficients on the page) is refused
  assert.ok(balanceViolations(delta.map((d) => (d === typed ? [d[0], d[1], 'calculation'] : d)), withType('calculation'), before).some((v) => /the page says presentation/.test(v)), 'calculation on a skeletal equation is refused');
  // a type move on a step with no unbalanced equation on the page is refused
  const noEq = JSON.parse(JSON.stringify(body));
  for (const st of noEq.annotatedSteps) st.studentWork = 'The reaction is a double displacement.';
  assert.ok(balanceViolations(delta, noEq, before).some((v) => /no unbalanced equation/.test(v)), 'a step with no equation on the page is refused');
  // a mark moved without the cap sentence is refused, and a summary that does not follow the steps is refused
  assert.ok(balanceViolations(delta.concat([[['marksAwarded'], 1, 1.5]]), body, before).some((v) => /the mark moved/.test(v)), 'a mark moved by no step is refused');
  assert.ok(balanceViolations(delta.filter((d) => d[0][0] !== 'mistakeSummary'), body, before).some((v) => /summary moved 0/.test(v)), 'a step type with no summary move is refused');
  assert.ok(balanceViolations(delta.concat([[['teacherNote'], 'a', 'b']]), body, before).some((v) => /the note changed but the mark did not/.test(v)), 'a note change without a mark change is refused');
  assert.ok(balanceViolations(delta.concat([[['rubric'], null, []]]), body, before).some((v) => /outside the g-balancing-1 rules/.test(v)), 'any other field is refused');
  // strict review of #1584: "H20" (digit zero) gives NO verdict — a type move on it is refused
  const h20 = JSON.parse(JSON.stringify(body));
  for (const st of h20.annotatedSteps) st.studentWork = 'Al + H20 → Al2O3 + H2';
  assert.ok(balanceViolations(delta, h20, before).some((v) => /no unbalanced equation/.test(v)), 'an "H20" line is no verdict');
  // a skeletal line whose BALANCED version is elsewhere in the answer is working — a type move on it is refused
  const fixedLater = JSON.parse(JSON.stringify(body));
  fixedLater.annotatedSteps.push({ ...fixedLater.annotatedSteps[0], studentWork: '3BaCl₂ + Al₂(SO₄)₃ → 3BaSO₄ + 2AlCl₃' }, { ...fixedLater.annotatedSteps[0], studentWork: '2Al + 3H₂O → Al₂O₃ + 3H₂' });
  assert.ok(balanceViolations(delta, fixedLater, before).some((v) => /no unbalanced equation/.test(v)), 'balanced later: refused');
  // the cross-step DOUBLE CHARGE: two steps of the SAME reaction each left at ½ when marks were given back
  const dbl = JSON.parse(JSON.stringify(body));
  const R0 = require('../../grading/rules.cjs');
  dbl.annotatedSteps[0] = { ...dbl.annotatedSteps[0], studentWork: 'Al + H₂O → Al₂O₃ + H₂', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation' };
  dbl.annotatedSteps[1] = { ...dbl.annotatedSteps[1], studentWork: 'Al + H₂O → Al₂O₃ + H₂', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', status: 'partial', teacherAnnotation: '½ x. ' + R0.BALANCING_CAP_ANNOTATION };
  const dblDelta = [[['annotatedSteps', 1, 'marksAwarded'], 0, 0.5], [['marksAwarded'], 0.5, 1]];
  assert.ok(balanceViolations(dblDelta, dbl, before).some((v) => /½ per reaction/.test(v)), 'two ½ charges on ONE reaction are refused');
});

// ── §11d MCQ-TYPE-2: the g-mcq-habit-1 class can FAIL ─────────────────────────
test('§11d ★ g-mcq-habit-1 accepts exactly the 0-mark habit type on a RIGHT objective answer and REFUSES anything else', async () => {
  const { habitViolations, undoDelta } = require('./lib/rebaselineClasses.cjs');
  const rb = JSON.parse(fs.readFileSync(path.join(GOLDEN, 'runs', floor.runId, 'rebaseline.json'), 'utf8'));
  const keys = Object.keys(rb.entries).filter((k) => rb.entries[k].habit);
  assert.ok(keys.length > 0, 'CONTROL: GS-M01-a (right option, flawed working) is re-baselined under g-mcq-habit-1');
  const delta = rb.entries[keys[0]].habit.delta;
  // rebuild the new body from a minimal right-MCQ shape the delta applies to
  const body = { objective: true, totalMarks: 1, marksAwarded: 1, mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, annotatedSteps: [{ mistakeType: null }, { mistakeType: null }, { mistakeType: null }] };
  for (const [p, , to] of delta) { let o = body; for (const k of p.slice(0, -1)) o = o[k]; o[p[p.length - 1]] = to; }
  assert.deepStrictEqual(habitViolations(delta, body), [], 'the real delta is accepted');
  assert.ok(undoDelta(body, delta), 'CONTROL: the delta undoes cleanly');
  const wrong = { ...body, marksAwarded: 0 };
  assert.ok(habitViolations(delta, wrong).some((v) => /not a full-mark answer/.test(v)), 'a type on a question that lost its mark is refused');
  assert.ok(habitViolations(delta, { ...body, objective: false }).some((v) => /not an objective question/.test(v)), 'a subjective answer is refused');
  assert.ok(habitViolations(delta.concat([[['marksAwarded'], 0, 1]]), body).some((v) => /outside the g-mcq-habit-1 rules/.test(v)), 'a mark moved is refused');
  assert.ok(habitViolations(delta.concat([[['marksLostByType', 'conceptual'], 0, 1]]), body).some((v) => /outside/.test(v)), 'a marks-lost bucket moved is refused');
  assert.ok(habitViolations(delta.filter((d) => d[0][0] !== 'mistakeSummary'), body).some((v) => /summary moved 0 but steps gained 1/.test(v)), 'a step type with no summary count is refused');
  assert.ok(habitViolations(delta.concat([[['annotatedSteps', 2, 'mistakeType'], null, 'silly'], [['mistakeSummary', 'silly'], 0, 1]]), body).some((v) => /2 steps gained a type/.test(v)), 'two habit types on one question are refused');
});

// ── §12 GRADER-TYPE-1 E1 (owner ruling R3): the golden driver's REAL scheme step; the type probes are opt-in ──────────
test('§12a E1 — the driver\'s scheme step: OFF by default (null stub, zero model calls); ON = the production generator behind an in-memory cache, METERED, one generation per distinct question', async () => {
  const { createDriver } = require('./lib/driver.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const job = buildPlan({}).find((j) => j.jobKey === 'S.CI.GS-M04-a');
  assert.ok(job, 'CONTROL: the plan has a keyless subjective single job');
  const mk = (withScheme) => {
    const seen = [];
    const callGemini = async (_model, contents) => {
      const prompt = contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
      if (/authors the OFFICIAL marking scheme|marking scheme for/.test(prompt) && !/GRADING RULES/.test(prompt)) {
        seen.push('scheme');
        return { text: JSON.stringify({ steps: [{ stepNumber: 1, description: 'Formula', working: 'a = 1', marks: 1 }, { stepNumber: 2, description: 'Answer', working: 'x = 2', marks: 1 }], finalAnswer: 'x = 2' }), raw: {} };
      }
      seen.push('grade');
      return { text: JSON.stringify({ totalMarks: 1, marksAwarded: 1, annotatedSteps: [{ stepNumber: 1, description: 'd', studentWork: 'w', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null }], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, finalAnswerCorrect: true, teacherNote: 'ok' }), raw: {} };
    };
    return { seen, driver: createDriver({ callGemini, model: 'test-model', scheme: withScheme }) };
  };
  const off = mk(false);
  const r0 = await off.driver.run(job);
  assert.equal(off.seen.filter((x) => x === 'scheme').length, 0, 'default: no scheme generation (the historical null stub)');
  assert.ok(r0.cacheHookCalls >= 1, 'the hook is still invoked and counted');
  const on = mk(true);
  const r1 = await on.driver.run(job);
  const r2 = await on.driver.run(job);
  assert.equal(on.seen.filter((x) => x === 'scheme').length, 1, 'scheme ON: ONE generation for the question, the second job is a cache hit');
  assert.ok(on.seen.filter((x) => x === 'grade').length >= 2, 'the grader still runs for both jobs');
  assert.ok(r1.cacheHookCalls >= 1 && r2.cacheHookCalls >= 1);
  assert.equal(r1.meteredShare, 1, 'every model call (scheme + grade) is metered, exactly as production');
});

test('§12a2 E1/B3 — a TWO-job scheme-ON run REPLAYS faithfully: each job brings its own stored scheme, a FRESH driver per job (empty cache) serves it with no model call, and the scheme-generation call is never consumed as the grade reply', async () => {
  const os = require('os');
  const fs = require('fs');
  const { createDriver } = require('./lib/driver.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const { replayJob } = require('./lib/replay.cjs');
  const isSchemePrompt = (prompt) => /authors the OFFICIAL marking scheme|marking scheme for/.test(prompt) && !/GRADING RULES/.test(prompt);
  let cur = null;
  const models = [];
  const fake = async (model, contents) => {
    const prompt = contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
    const text = isSchemePrompt(prompt)
      ? JSON.stringify({ steps: [{ stepNumber: 1, description: 'Formula', working: 'a = 1', marks: 1 }, { stepNumber: 2, description: 'Answer', working: 'x = 2', marks: 1 }], finalAnswer: 'x = 2' })
      : JSON.stringify({ totalMarks: 1, marksAwarded: 1, annotatedSteps: [{ stepNumber: 1, description: 'd', studentWork: 'w', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null }], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, finalAnswerCorrect: true, teacherNote: 'ok' });
    models.push({ model, scheme: isSchemePrompt(prompt) });
    // lib/live.cjs tags the call record at call time from the job's async context (E-c); the fake client mirrors that.
    if (cur) cur.push({ text, scheme: require('./lib/schemeCallContext.cjs').schemeCallAls.getStore() === true });
    return { text, raw: { candidates: [{ finishReason: 'STOP' }] } };
  };
  const live = createDriver({ callGemini: fake, model: 'test-model', scheme: true });
  const records = []; const jobs = []; const seenHashes = new Set();
  for (const job of buildPlan({}).filter((j) => j.entry === 'single')) {
    if (jobs.length === 2) break;
    cur = [];
    const res = await live.run(job);
    const hashes = Object.keys(res.schemes || {});
    if (!hashes.length || hashes.some((h) => seenHashes.has(h))) continue;
    hashes.forEach((h) => seenHashes.add(h));
    jobs.push({ job, body: res.body });
    records.push({ jobKey: job.jobKey, requestDigest: job.requestDigest, model: 'test-model', schemes: res.schemes,
      calls: cur.map((c) => ({ ok: true, text: c.text, http: [], ...(c.scheme ? { scheme: true } : {}) })) });
  }
  cur = null;
  assert.equal(jobs.length, 2, 'CONTROL: two keyless jobs with DIFFERENT schemes were recorded');
  assert.ok(records[0].calls.some((c) => c.scheme), 'the generation call is tagged scheme:true in the record');
  const before = models.length;
  for (let i = 0; i < 2; i += 1) {
    const rep = await replayJob(jobs[i].job, records[i], { schemeStep: true, model: 'test-model' });
    assert.equal(rep.harnessError, null, 'job ' + i + ': the replay did not throw (the old replay consumed the grade reply as the scheme and ran dry)');
    assert.deepEqual(rep.body, jobs[i].body, 'job ' + i + ': the replayed body equals the live body');
    assert.equal(rep.servedCalls, records[i].calls.filter((c) => !c.scheme).length, 'job ' + i + ': every non-scheme stored call served');
    assert.equal(rep.unusedCalls, 0);
  }
  assert.equal(models.length, before, 'replay made ZERO model calls through the live client');
});

test('§12a3 E1/M1 — a frozen scheme FILE: the first run writes, a later run READS it (zero generation, hits counted); scheme generation runs on --scheme-model (default the grading model; a PROXY for production\'s GEMINI_MODEL), never the detect proxy; provenance is checked; not-frozen questions are counted', async () => {
  const os = require('os');
  const fs = require('fs');
  const path = require('path');
  const { createDriver } = require('./lib/driver.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const job = buildPlan({}).find((j) => j.jobKey === 'S.CI.GS-M04-a');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'schemefile-')), 'schemes.json');
  const calls = [];
  const fake = async (model, contents) => {
    const prompt = contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
    const scheme = /authors the OFFICIAL marking scheme|marking scheme for/.test(prompt) && !/GRADING RULES/.test(prompt);
    calls.push({ model, scheme });
    return { text: scheme
      ? JSON.stringify({ steps: [{ stepNumber: 1, description: 'Formula', working: 'a = 1', marks: 1 }, { stepNumber: 2, description: 'Answer', working: 'x = 2', marks: 1 }], finalAnswer: 'x = 2' })
      : JSON.stringify({ totalMarks: 1, marksAwarded: 1, annotatedSteps: [{ stepNumber: 1, description: 'd', studentWork: 'w', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null }], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, finalAnswerCorrect: true, teacherNote: 'ok' }), raw: {} };
  };
  const mk = () => createDriver({ callGemini: fake, model: 'detect-proxy', gradingModel: 'grading-model', gradingMode: 'single', scheme: true, schemeFile: file });
  const a = mk();
  await a.run(job);
  assert.ok(fs.existsSync(file), 'the first run WROTE the scheme file');
  assert.equal(a.schemeCounters.generated, 1);
  const gen = calls.filter((c) => c.scheme);
  assert.ok(gen.length >= 1 && gen.every((c) => c.model === 'grading-model'), 'scheme generation ran on the scheme model (default: the grading model, a proxy for production GEMINI_MODEL), not the detect proxy: ' + JSON.stringify(gen));
  calls.length = 0;
  const b = mk();
  await b.run(job);
  assert.equal(calls.filter((c) => c.scheme).length, 0, 'the second run READ the frozen file: no generation');
  assert.equal(b.schemeCounters.generated, 0);
  assert.ok(b.schemeCounters.hits >= 1, 'the hit is counted');
});

test('§12a4 E-b — the scheme file carries PROVENANCE: a different scheme model, a different generator sha or a headerless file is REFUSED unless --scheme-file-force; --scheme-model overrides the model', async () => {
  const os = require('os');
  const fs = require('fs');
  const path = require('path');
  const { createDriver } = require('./lib/driver.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const job = buildPlan({}).find((j) => j.jobKey === 'S.CI.GS-M04-a');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'schemeprov-'));
  const file = path.join(dir, 'schemes.json');
  const models = [];
  const fake = async (model, contents) => {
    const prompt = contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
    const scheme = /authors the OFFICIAL marking scheme|marking scheme for/.test(prompt) && !/GRADING RULES/.test(prompt);
    if (scheme) models.push(model);
    return { text: scheme
      ? JSON.stringify({ steps: [{ stepNumber: 1, description: 'Formula', working: 'a = 1', marks: 1 }, { stepNumber: 2, description: 'Answer', working: 'x = 2', marks: 1 }], finalAnswer: 'x = 2' })
      : JSON.stringify({ totalMarks: 1, marksAwarded: 1, annotatedSteps: [{ stepNumber: 1, description: 'd', studentWork: 'w', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null }], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, finalAnswerCorrect: true, teacherNote: 'ok' }), raw: {} };
  };
  const mk = (extra) => createDriver({ callGemini: fake, model: 'detect-proxy', gradingModel: 'grading-model', gradingMode: 'single', scheme: true, schemeFile: file, ...extra });
  const a = mk({ schemeModel: 'scheme-proxy' });
  await a.run(job);
  assert.ok(models.length >= 1 && models.every((m) => m === 'scheme-proxy'), '--scheme-model wins over the grading model: ' + models);
  const written = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(written.header.schemeModel, 'scheme-proxy');
  assert.match(written.header.stepSolutionSha256, /^[0-9a-f]{64}$/);
  assert.ok(written.header.createdAt && Object.keys(written.schemes).length === 1);
  assert.equal(a.schemeCounters.unfrozen, 0, 'a stored scheme is frozen');
  assert.throws(() => mk({}), /provenance mismatch/, 'another scheme model is refused');
  mk({ schemeModel: 'scheme-proxy' }); // same model + same generator: accepted
  assert.doesNotThrow(() => mk({ schemeFileForce: true }), 'forced');
  fs.writeFileSync(file, JSON.stringify({ header: { ...written.header, stepSolutionSha256: 'f'.repeat(64) }, schemes: written.schemes }));
  assert.throws(() => mk({ schemeModel: 'scheme-proxy' }), /provenance mismatch/, 'another generator sha is refused');
  fs.writeFileSync(file, JSON.stringify(written.schemes));
  assert.throws(() => mk({ schemeModel: 'scheme-proxy' }), /no provenance header/, 'a headerless file is refused');
});

test('§12a7 E-b — the scheme-file stepSolution hash is LF-ONLY: a CRLF checkout of the generator hashes the same as an LF one', () => {
  const os = require('os');
  const fs = require('fs');
  const path = require('path');
  const { createDriver } = require('./lib/driver.cjs');
  const d = createDriver({ callGemini: async () => ({ text: '{}', raw: {} }), model: 'm', scheme: true });
  const lf = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lfhash-')), 'a.cjs');
  const crlf = path.join(path.dirname(lf), 'b.cjs');
  fs.writeFileSync(lf, 'a\nb\nc\n');
  fs.writeFileSync(crlf, 'a\r\nb\r\nc\r\n');
  assert.equal(d.lfOnlyHash(crlf), d.lfOnlyHash(lf));
  assert.match(d.stepSolutionSha256, /^[0-9a-f]{64}$/);
  assert.equal(d.stepSolutionSha256, d.lfOnlyHash(path.join(__dirname, '..', '..', 'routes', 'stepSolution.cjs')), 'the provenance hash IS the LF-only hash of stepSolution.cjs');
});

test('§12a5 E-b — a scheme that fails the quality gate is NOT frozen: counted in schemeCounters.unfrozen (it regenerates every run)', async () => {
  const { createDriver } = require('./lib/driver.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const job = buildPlan({}).find((j) => j.jobKey === 'S.CI.GS-M04-a');
  const fake = async (_m, contents) => {
    const prompt = contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
    const scheme = /authors the OFFICIAL marking scheme|marking scheme for/.test(prompt) && !/GRADING RULES/.test(prompt);
    return { text: scheme ? JSON.stringify({ steps: [], finalAnswer: '' }) : JSON.stringify({ totalMarks: 1, marksAwarded: 1, annotatedSteps: [{ stepNumber: 1, description: 'd', studentWork: 'w', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null }], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, finalAnswerCorrect: true, teacherNote: 'ok' }), raw: {} };
  };
  const d = createDriver({ callGemini: fake, model: 'm', scheme: true });
  await d.run(job);
  assert.equal(d.schemeCounters.hits, 0);
  assert.ok(d.schemeCounters.unfrozen >= 1, 'the unfrozen question is counted: ' + JSON.stringify(d.schemeCounters));
});

test('§12a6 E-c — a scheme call is tagged AT CALL TIME in the live client record, FAILED calls too; a failed scheme call never reaches the grading pool, and replay does not feed it to the grader', async () => {
  const os = require('os');
  const fs = require('fs');
  const path = require('path');
  const { schemeCallAls } = require('./lib/schemeCallContext.cjs');
  const savedFetch = globalThis.fetch;
  const savedKey = process.env.API_KEY;
  const savedProv = process.env.AI_PROVIDER;
  process.env.API_KEY = 'AIzaSyTEST_TEST_TEST_TEST_TEST_TEST_TEST_';
  delete process.env.AI_PROVIDER;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { code: 400, message: 'synthetic scheme failure', status: 'INVALID_ARGUMENT' } }), { status: 400, headers: { 'content-type': 'application/json' } });
  try {
    const { createLiveClient } = require('./lib/live.cjs');
    const client = createLiveClient({ model: 'm', thinkingBudget: null, ledgerFile: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'liveled-')), 'l.jsonl'), cap: 50, configId: 't', pr: 'T' });
    const contents = [{ role: 'user', parts: [{ text: 'x' }] }];
    const { calls } = await client.runInContext({ fn: 'f', jobKey: 'J', run: 1 }, async () => {
      await schemeCallAls.run(true, () => client.callGemini('m', contents, {})).catch(() => null);
      await client.callGemini('m', contents, {}).catch(() => null);
    });
    assert.equal(calls.length, 2);
    assert.equal(calls[0].ok, false, 'the scheme call FAILED');
    assert.equal(calls[0].scheme, true, 'a FAILED scheme call is tagged scheme:true (the old text-match tagged successful calls only)');
    assert.notEqual(calls[1].scheme, true, 'a grading call is not tagged');
    // the replay pool: only the grading call remains, so the failed scheme call can never be served as a grade reply
    const { pickStoredCall } = require('./lib/replay.cjs');
    const pool = calls.filter((c) => !c.scheme);
    assert.equal(pool.length, 1);
    assert.equal(pickStoredCall(pool, new Set(), 'm', {}), 0);
  } finally {
    globalThis.fetch = savedFetch;
    if (savedKey === undefined) delete process.env.API_KEY; else process.env.API_KEY = savedKey;
    if (savedProv !== undefined) process.env.AI_PROVIDER = savedProv;
  }
});

test('§12b GRADER-TYPE-1 — the type probes are OPT-IN: the default plan is unchanged (no T1 job), the probe plan holds ONLY probes, both entry points, acceptsV2', () => {
  const { buildPlan } = require('./lib/planner.cjs');
  const def = buildPlan({ includeDetect: true });
  assert.ok(!def.some((j) => /\.T1\./.test(j.jobKey)), 'the default plan (G1, floor.json, stored runs) has no type probe');
  const probes = buildPlan({ typeProbes: true });
  assert.ok(probes.length >= 12 && probes.every((j) => /^[SW]\.T1\./.test(j.jobKey) && j.request.acceptsV2 === true));
  assert.deepEqual([...new Set(probes.map((j) => j.entry))].sort(), ['set', 'single']);
  for (const id of ['T1-Q25-REASON-BLANK', 'T1-LCM-DROP-NO-RULE', 'T1-LCM-DROP-RULE-SHOWN-ELSEWHERE', 'T1-LCM-LOWEST-POWERS-THROUGHOUT', 'T1-LCM-HIGHEST-POWERS-MULT-SLIP']) {
    assert.ok(probes.some((j) => j.jobKey === 'S.T1.' + id) && probes.some((j) => j.jobKey === 'W.T1.' + id), id);
  }
});

test('§12c GRADER-TYPE-1 — checkProbe reads ONLY the server ledger (marksLostByType) and the marks; a wrong bucket or a moved mark FAILS', () => {
  const { checkProbe } = require('./lib/typeProbes.cjs');
  const exp = { marksLostByType: { conceptual: 0.5, untyped: 'eq0', silly: 'eq0' }, marks: [1.5, 1.5] };
  const ok = { ok: true, marksAwarded: 1.5, marksLostByType: { conceptual: 0.5, untyped: 0, silly: 0 } };
  assert.equal(checkProbe(ok, 'single', exp).pass, true);
  assert.equal(checkProbe({ ok: true, results: [ok] }, 'set', exp).pass, true);
  assert.equal(checkProbe({ ...ok, marksLostByType: { conceptual: 0, untyped: 0.5, silly: 0 } }, 'single', exp).pass, false, 'untyped instead of conceptual');
  assert.equal(checkProbe({ ...ok, marksLostByType: { conceptual: 0.5, untyped: 0, silly: 0.5 } }, 'single', exp).pass, false, 'silly where the ruling says conceptual');
  assert.equal(checkProbe({ ...ok, marksAwarded: 1 }, 'single', exp).pass, false, 'a mark moved');
  assert.equal(checkProbe({ ok: true, couldNotRead: true }, 'single', exp).pass, false);
  assert.equal(checkProbe({ ok: false }, 'single', exp).pass, false);
});

test('§12d GRADER-TYPE-1 — the STORED paid type-probe run (2026-11-22, 3 runs x both entry points) scores 12/12 stable with zero model calls (T1-Q25-REASON-BLANK: a calculation repeating the result is not proof of the reason)', () => {
  const { spawnSync } = require('child_process');
  const r = spawnSync(process.execPath, [path.join(__dirname, 'goldenTypeProbes.cjs'), '--run', path.join(__dirname, 'runs', 't1-probes-2026-11-22'), '--runs', '3'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /TYPE-PROBES: probes=12 stable=12 calls=0 verdict=PASS/);
});

test('§12e GRADER-TYPE-1 — the STORED paid probe run on prompt 3c7f7797 (07a604d7, t1-probes4) replays zero-call under the round-3 reason-evidence rule at probes=12 stable=12', () => {
  const { spawnSync } = require('child_process');
  const r = spawnSync(process.execPath, [path.join(__dirname, 'goldenTypeProbes.cjs'), '--run', path.join(__dirname, 'runs', 't1-probes4-2026-11-22'), '--runs', '3'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /TYPE-PROBES: probes=12 stable=12 calls=0 verdict=PASS/);
});

test('§12f GRADER-TYPE-1 — the STORED full golden candidate (T1-cand2, paid on 07a604d7, prompt 3c7f7797) replayed with the CURRENT post-processing keeps its original headline: marks and mistake types did not move', async () => {
  const quiet = { warn: console.warn, error: console.error };
  console.warn = () => {}; console.error = () => {};
  try {
    const { evaluateRun } = require('./lib/evaluate.cjs');
    const ok = await evaluateRun(path.join(GOLDEN, 'runs', '2026-11-22.T1-cand2'));
    const m = ok.metrics;
    assert.deepEqual([m.mcq, m.total_exact, m.within_half, m.wrong_step, m.type, m.comments], [100, 92.7, 100, 94.7, 90.9, 100]);
    assert.deepEqual(ok.integrity.requestDigestMismatch, []);
    assert.deepEqual(ok.integrity.replayIncomplete, []);
  } finally { console.warn = quiet.warn; console.error = quiet.error; }
});

test('§12g GRADER-SETUP-B-1 — the STORED live replies of the five questions that moved (12 Dec 2026) replay zero-call: the two set-up moves still lose marks, CP04 is unchanged, and the post-processing never strips independent credit the model scored as its own step', async () => {
  const { replayJob } = require('./lib/replay.cjs');
  const { buildPlan } = require('./lib/planner.cjs');
  const fx = JSON.parse(fs.readFileSync(path.join(GOLDEN, 'fixtures', 'grader-setup-b-1.merge.json'), 'utf8'));
  const plan = Object.fromEntries(buildPlan({ includeDetect: true }).map((j) => [j.jobKey, j]));
  const quiet = { warn: console.warn, error: console.error };
  const replay = async (rec) => {
    console.warn = () => {}; console.error = () => {};
    let rep;
    try { rep = await replayJob(plan[rec.jobKey], rec, { config: fx.config, detectModel: fx.detectModel, schemeStep: fx.schemeStep }); } finally { console.warn = quiet.warn; console.error = quiet.error; }
    assert.equal(rep.harnessError, null, rec.jobKey);
    assert.ok(rep.requestDigestMatches, rec.jobKey + ': the stored record answers today\'s planned request');
    const r = Array.isArray(rep.body.results) ? rep.body.results[0] : rep.body;
    return { total: r.marksAwarded, steps: r.annotatedSteps.map((s) => s.marksAwarded) };
  };
  const on = {}; for (const rec of fx.on) on[rec.jobKey] = await replay(rec);
  const off = {}; for (const rec of fx.off) off[rec.jobKey] = await replay(rec);
  // CORRECT under the 12 Dec ruling — they must STILL lose marks: a wrong equation solved correctly earns nothing (old rules: 2, 4).
  assert.deepEqual(on['S.CI.GS-M15-a'], { total: 1, steps: [1, 0, 0, 0, 0] }, 'GS-M15-a: the wrong set-up\'s dependent steps earn nothing');
  assert.deepEqual(on['S.CP.CP01-Q08-a'], { total: 1.5, steps: [0.5, 0, 1, 0, 0, 0] }, 'CP01-Q08-a: the correctly formed OTHER equation keeps its 1; the solving of the wrong system earns nothing');
  // step-split noise — unchanged
  assert.deepEqual(on['S.CP.CP04-Q08-a'], { total: 4, steps: [1, 1, 0, 1, 1] }, 'CP04-Q08-a unchanged');
  // THE TWO FALSE PENALTIES are in the MODEL's reply (it merged correct independent work into the wrong step); the post-processing
  // neither causes them nor can safely undo them (the scheme bundles that work with the wrong part in ONE value point), so the fix is
  // the prompt (rules.cjs ERROR CARRIED FORWARD (c): independent correct work stays its OWN step). Pinned so a change is seen.
  assert.deepEqual(on['S.CI.GS-M12-a'], { total: 2, steps: [0.5, 1, 0, 0.5] }, 'GS-M12-a merged reply (identity step inside the slip step)');
  assert.deepEqual(on['S.OA2.OA2-Q23'], { total: 0.5, steps: [0, 0, 0, 0.5, 0] }, 'OA2-Q23 merged reply (signed givens inside the wrong-formula step)');
  // ... and when the model keeps that work as its OWN step, today's post-processing (SETUP-B on) keeps its credit.
  assert.deepEqual(off['S.CI.GS-M12-a'], { total: 2.5, steps: [0.5, 1, 0, 0.5, 0.5] }, 'GS-M12-a split reply: the R + r identity step keeps its ½ (ECF)');
  assert.deepEqual(off['S.OA2.OA2-Q23'], { total: 1, steps: [0.5, 0, 0, 0.5, 0] }, 'OA2-Q23 split reply: the correctly signed givens keep their ½');
  // the FIXED prompt (live re-check, 12 Dec 2026): the model now keeps that work as its own step, and both are back to the old-rules marks
  const fix = {}; for (const rec of fx.fix) fix[rec.jobKey] = await replay(rec);
  assert.deepEqual(fix['S.CI.GS-M12-a'], { total: 2.5, steps: [0.5, 1, 0, 0.5, 0.5] }, 'GS-M12-a fixed prompt: the identity step is its own ½ (ECF)');
  assert.deepEqual(fix['S.OA2.OA2-Q23'], { total: 1, steps: [0.5, 0, 0, 0, 0.5, 0] }, 'OA2-Q23 fixed prompt: the signed givens are their own ½; the mirror formula and its dependent work earn nothing');
});

test('§12h GRADER-SETUP-B-1 — the SYNTHETIC ruling cases (wrong set-up used by a later part, check on a carried wrong value, wrong method, and three controls) replay zero-call to their live marks under BOTH rule sets: the new rules take what the rulings take and never touch the controls', async () => {
  const { replayJob } = require('./lib/replay.cjs');
  const { digest } = require('./lib/planner.cjs');
  const fx = JSON.parse(fs.readFileSync(path.join(GOLDEN, 'fixtures', 'grader-setup-b-1.synthetic.json'), 'utf8'));
  const byId = Object.fromEntries(fx.cases.map((c) => [c.id, c]));
  const quiet = { warn: console.warn, error: console.error, log: console.log };
  const was = process.env.GRADER_SETUP_B_DISABLED;
  const got = {};
  try {
    for (const rec of fx.records) {
      const c = byId[rec.caseIds[0]];
      const job = { jobKey: rec.jobKey, entry: 'single', handler: 'handleCheckSolution', surface: 'CI-SINGLE', caseIds: rec.caseIds, qNumbers: rec.qNumbers, request: c.request, requestDigest: digest(c.request) };
      // the post-processing reads the kill switch per grade: each record replays under the rules it was graded with
      if (rec.rules === 'old') process.env.GRADER_SETUP_B_DISABLED = '1'; else delete process.env.GRADER_SETUP_B_DISABLED;
      console.warn = () => {}; console.error = () => {}; console.log = () => {};
      let rep;
      try { rep = await replayJob(job, rec, { model: fx.model, schemeStep: true }); } finally { console.warn = quiet.warn; console.error = quiet.error; console.log = quiet.log; }
      assert.ok(rep.requestDigestMatches, rec.jobKey + ': the stored record answers the fixture request');
      assert.equal(rep.body.ok, true, rec.jobKey + ' ' + rec.run);
      assert.equal(rep.body.marksAwarded, c.observed[rec.rules], rec.jobKey + ' ' + rec.rules + ' ' + rec.run);
      (got[c.id] = got[c.id] || {})[rec.rules] = rep.body.marksAwarded;
    }
  } finally { if (was === undefined) delete process.env.GRADER_SETUP_B_DISABLED; else process.env.GRADER_SETUP_B_DISABLED = was; }
  // the rulings: the new rules take marks the old ones gave on (a) and (b); the controls are equal on both
  assert.ok(got['SB-A-SETUP-LATER-PART'].new < got['SB-A-SETUP-LATER-PART'].old, '(a) a later part on a set-up-derived value loses its marks');
  assert.ok(got['SB-B-CHECK-ON-CARRIED'].new < got['SB-B-CHECK-ON-CARRIED'].old, '(b) a check on a carried wrong value earns nothing');
  assert.ok(got['SB-C-WRONG-METHOD-TICKED-ANSWER'].new <= 1, '(c) a wrong method loses more than ½ of 2');
  for (const id of ['SB-D-CONTROL-ARITH-ECF', 'SB-E-CONTROL-SIGNED-GIVENS', 'SB-F-CONTROL-INDEPENDENT-PART']) {
    assert.equal(got[id].new, got[id].old, id + ': a control is untouched by the new rules');
    assert.equal(got[id].new, byId[id].expected.new, id + ': at its expected marks');
  }
});
