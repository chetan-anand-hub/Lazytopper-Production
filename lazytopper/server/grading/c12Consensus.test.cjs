'use strict';
// C12-GRADER-CONSENSUS-1 (owner approval 12 Dec 2026, 16:25 IST): on a Class 12 BACKGROUND-JOB paper every question worth ≥ 4 marks
// is graded twice; a gap > 1 mark triggers a third grading and the median-total run is used WHOLE. Zero network: the model is stubbed.
const test = require('node:test');
const assert = require('node:assert/strict');

// The meter seam: wrap the ledger's meter functions BEFORE core.cjs is loaded (it destructures them), so each model call can be tied to
// the meter group it ran in, and each group to the share it was settled with.
const ledger = require('../services/usageLedger.cjs');
const origRun = ledger.runInMeterGroup;
const origSettle = ledger.settleMeterGroup;
let currentGroup = null;
const settledShare = new Map();
ledger.runInMeterGroup = (group, fn) => { const prev = currentGroup; currentGroup = group; try { return origRun(group, fn); } finally { currentGroup = prev; } };
ledger.settleMeterGroup = (group, fraction) => { if (group && !settledShare.has(group)) settledShare.set(group, fraction); return origSettle(group, fraction); };

const { createGradingCore } = require('./core.cjs');
const C12 = require('./c12Chunks.cjs');
const K = require('./c12Consensus.cjs');
const { isChargeable } = require('./charge.cjs');
const { WORKLOAD_CLASSES } = require('../services/geminiClient.cjs');
const gradeTiming = require('./gradeTiming.cjs');

const JOB = Object.freeze({ wallMs: 180000, perCallMs: 120000, chunkQuestions: 8 });
const FAST = { marginMs: 5, minRetryMs: 1 }; // test seam: the job's own numbers are passed per test

/** A reply step list worth `m` marks out of `total` (1-mark steps; a ½ where needed), tagged with the run that wrote it. */
function steps(m, total, tag) {
  const out = [];
  let left = m;
  for (let i = 0; i < total; i += 1) {
    const got = Math.max(0, Math.min(1, left));
    left -= got;
    out.push({ description: 'Step ' + (i + 1), studentWork: 'line ' + (i + 1), status: got === 1 ? 'correct' : got > 0 ? 'partial' : 'incorrect',
      marksAwarded: got, marksDeducted: 1 - got, teacherAnnotation: tag + ' step ' + (i + 1), mistakeType: got === 1 ? null : 'conceptual', correctedWorking: null });
  }
  return out;
}

/**
 * A core whose model answers from `plan`: plan[run][qNumber] = marks (run 1 = an ordinary grading call; 2/3 = consensus calls by their
 * chunkKey). A value 'hang' never answers; 'unread' replies couldNotRead.
 */
function harness(plan, { deps = {} } = {}) {
  const calls = [];
  const core = createGradingCore({
    callGemini: async (_m, contents, cfg) => {
      const nums = [...JSON.stringify(contents).matchAll(/ {2}Q(\d+)\. \[/g)].map((x) => Number(x[1]));
      const key = String(cfg.chunkKey || '');
      const run = key.startsWith('c12cons3:') ? 3 : key.startsWith('c12cons2:') ? 2 : 1;
      calls.push({ run, nums, cfg, group: currentGroup });
      const p = plan[run] || {};
      if (nums.some((n) => p[n] === 'hang')) return new Promise((resolve) => { setTimeout(() => resolve({ text: '{}', raw: {} }), 400).unref(); });
      const results = nums.map((n) => {
        const v = p[n];
        if (v === 'unread' || v === undefined) return { qNumber: n, couldNotRead: true, note: 'unread' };
        return { qNumber: n, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: steps(v, MARKS[n], 'run' + run), teacherNote: 'run' + run };
      });
      return { text: JSON.stringify({ results, summary: 'run' + run }), raw: { usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 5, thoughtsTokenCount: 5 } } };
    },
    GEMINI_MODEL: 'stub', extractJsonObjectFromText: (t) => JSON.parse(t), buildGeminiImagePart: () => ({}), makeFenceNonce: () => 'n',
    gradingTimingOverride: FAST,
    telemetry: { increment() {} },
    ...deps,
  });
  return { core, calls };
}

// Q1 2 marks, Q2 3 marks, Q3 4 marks, Q4 5 marks — only Q3 and Q4 are eligible.
const MARKS = { 1: 2, 2: 3, 3: 4, 4: 5 };
const paper = (examClass = 12) => Object.keys(MARKS).map((n) => ({ qNumber: Number(n), marks: MARKS[n], questionText: 'Question ' + n + ' text',
  textAnswer: 'typed answer ' + n, ...(examClass ? { examClass } : {}) }));
const RUN1 = { 1: 2, 2: 3, 3: 2, 4: 5 };

async function grade(h, { examClass = 12, job = JOB, onPartSettled = null, timingSink = null } = {}) {
  return h.core.gradeSet({ questions: paper(examClass), subject: 'Maths', acceptsV2: true, single: false, label: '[t]',
    ...(job ? { jobTiming: job } : {}), ...(onPartSettled ? { onPartSettled } : {}), ...(timingSink ? { timingSink } : {}) });
}
const stepSum = (r) => r.annotatedSteps.reduce((s, x) => s + (Number(x.marksAwarded) || 0), 0);
const tagOf = (r) => r.annotatedSteps[0].teacherAnnotation.split(' ')[0];

test('decide(): agree within 1 mark keeps run 1; > 1 asks for a third; the median-total run wins (ties → the earliest run)', () => {
  assert.deepEqual(K.decide([3, 4]), { chosen: 1, reason: 'agree', needThird: false });
  assert.deepEqual(K.decide([3, 1.5]).needThird, true);
  assert.deepEqual(K.decide([5, 2, 3]), { chosen: 3, reason: 'median', needThird: false });
  assert.deepEqual(K.decide([2, 5, 2.5]), { chosen: 3, reason: 'median', needThird: false });
  assert.deepEqual(K.decide([2, 5, 2]), { chosen: 1, reason: 'median', needThird: false }, 'a tie on the median keeps run 1');
  assert.deepEqual(K.decide([2, 5, 5]), { chosen: 2, reason: 'median', needThird: false });
  assert.deepEqual(K.decide([2, null]), { chosen: 1, reason: 'second-unusable', needThird: false });
  assert.deepEqual(K.decide([2, 5, null]), { chosen: 1, reason: 'third-unusable', needThird: false });
  assert.equal(K.isConsensusEligible({ examClass: 12, marks: 4 }), true);
  assert.equal(K.isConsensusEligible({ examClass: 12, marks: 3 }), false);
  assert.equal(K.isConsensusEligible({ marks: 5 }), false, 'Class 10 (no examClass) is never eligible');
  assert.equal(K.isConsensusEligible({ examClass: 10, marks: 5 }), false);
  assert.ok(WORKLOAD_CLASSES.includes(K.C12_CONSENSUS_WORKLOAD), 'the consensus label is in the closed workload set (cost visible)');
});

test('AGREE: run 2 within 1 mark → run 1\'s results stand untouched; only the ≥ 4-mark questions are re-graded, with their own seed and label', async () => {
  const h = harness({ 1: RUN1, 2: { 3: 3, 4: 4 } });
  const sink = gradeTiming.createTimingSink();
  const out = await grade(h, { timingSink: sink });
  assert.equal(out.ok, true);
  const cons = h.calls.filter((c) => c.run !== 1);
  assert.equal(cons.length, 1, 'Q3 + Q4 (9 marks) → one consensus call');
  assert.deepEqual(cons[0].nums.sort(), [3, 4]);
  assert.equal(cons[0].cfg.workloadClass, 'grade-consensus');
  assert.equal(cons[0].cfg.seed, C12.C12_GRADING_SEED + 1);
  assert.ok(h.calls.filter((c) => c.run === 1).every((c) => c.cfg.seed === C12.C12_GRADING_SEED && c.cfg.workloadClass !== 'grade-consensus'));
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
  assert.ok(out.results.every((r) => tagOf(r) === 'run1'));
  assert.deepEqual(out.results[2]._consensus, { runs: [2, 3], chosen: 1, reason: 'agree' });
  assert.deepEqual(out.results[3]._consensus, { runs: [5, 4], chosen: 1, reason: 'agree' });
  assert.equal(out.results[0]._consensus, undefined, 'a 2-mark question is never compared');
  assert.equal(Object.keys(out.results[2]).includes('_consensus'), false, 'internal: never serialised');
  assert.equal(JSON.stringify(out.results[2]).includes('consensus'), false);
  assert.deepEqual(sink.consensus, { compared: 2, calls: 1, agreed: 2, third: 0, changed: 0, fallback: 0 });
  assert.match(gradeTiming.formatGradeTimingLine({ route: '/api/grade-worksheet', mode: 'job', sink, totalMs: 1 }), /"consensus":\{"compared":2,"calls":1,"agreed":2,"third":0,"changed":0,"fallback":0\}/);
});

test('DISAGREE → MEDIAN: a third run decides; the median run\'s FULL step output is used (never stitched); sheet, scorecard and charge agree', async () => {
  // Q3: 2 / 4 / 3 → median 3 (run 3). Q4: 5 / 2 / 2.5 → median 2.5 (run 3).
  const h = harness({ 1: RUN1, 2: { 3: 4, 4: 2 }, 3: { 3: 3, 4: 2.5 } });
  const out = await grade(h);
  const cons = h.calls.filter((c) => c.run !== 1);
  assert.deepEqual(cons.map((c) => c.run), [2, 3]);
  assert.equal(cons[1].cfg.seed, C12.C12_GRADING_SEED + 2);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 3, 2.5]);
  assert.deepEqual(out.results.map(tagOf), ['run1', 'run1', 'run3', 'run3']);
  for (const r of out.results) {
    assert.ok(r.annotatedSteps.every((s) => s.teacherAnnotation.startsWith(tagOf(r))), 'steps come from ONE run');
    assert.equal(stepSum(r), r.marksAwarded, 'sheet: the steps add up to the question\'s marks');
  }
  assert.deepEqual(out.results[2]._consensus, { runs: [2, 4, 3], chosen: 3, reason: 'median' });
  assert.deepEqual(out.results[3]._consensus, { runs: [5, 2, 2.5], chosen: 3, reason: 'median' });
  // Scorecard total = sum of the question marks; the charge counts graded questions exactly as without the consensus.
  assert.equal(out.results.reduce((s, r) => s + r.marksAwarded, 0), 10.5);
  assert.equal(out.results.filter(isChargeable).length, 4);
});

test('LEDGER: every consensus call is metered in its own group settled at 0 (the student is charged nothing extra); run 1 as before', async () => {
  const h = harness({ 1: RUN1, 2: { 3: 4, 4: 2 }, 3: { 3: 3, 4: 2.5 } });
  await grade(h);
  const run1 = h.calls.filter((c) => c.run === 1);
  const cons = h.calls.filter((c) => c.run !== 1);
  assert.ok(cons.length === 2 && cons.every((c) => c.group && settledShare.get(c.group) === 0), 'consensus groups settled at 0');
  assert.ok(run1.length > 0 && run1.every((c) => c.group && settledShare.get(c.group) === 1), 'run 1 groups settled at the graded share (1)');
});

test('TIMEOUT: a run 2 that does not answer in time → run 1 kept (second-unusable); the paper never fails', async () => {
  const h = harness({ 1: RUN1, 2: { 3: 'hang', 4: 'hang' } });
  const out = await grade(h, { job: { wallMs: 60000, perCallMs: 150, chunkQuestions: 8 } });
  assert.equal(out.ok, true);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
  assert.deepEqual(out.results[3]._consensus, { runs: [5, null], chosen: 1, reason: 'second-unusable' });
});

test('TIMEOUT: a third run cut off by its per-call cap → run 1 kept (third-unusable)', async () => {
  const h = harness({ 1: RUN1, 2: { 3: 4, 4: 2 }, 3: { 3: 'hang', 4: 'hang' } });
  const out = await grade(h, { job: { wallMs: 60000, perCallMs: 150, chunkQuestions: 8 } });
  assert.deepEqual(h.calls.map((c) => c.run).sort(), [1, 2, 3]);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
  assert.deepEqual(out.results[2]._consensus, { runs: [2, 4, null], chosen: 1, reason: 'third-unusable' });
});

test('DEADLINE NEAR: with less than RUN3_MIN_MS of the job wall left no third call is made → run 1 kept', async () => {
  assert.equal(K.RUN3_MIN_MS, 30000);
  const h = harness({ 1: RUN1, 2: { 3: 4, 4: 2 }, 3: { 3: 3, 4: 2.5 } });
  const out = await grade(h, { job: { wallMs: 20000, perCallMs: 15000, chunkQuestions: 8 } });
  assert.equal(h.calls.filter((c) => c.run === 3).length, 0);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
  assert.equal(out.results[3]._consensus.reason, 'third-unusable');
});

test('AN UNGRADED run-1 question is not compared; an unreadable run-2 reply keeps run 1', async () => {
  const h = harness({ 1: { ...RUN1, 4: 'unread' }, 2: { 3: 'unread', 4: 1 } });
  const out = await grade(h);
  assert.equal(out.results[3]._consensus, undefined, 'run 1 did not grade Q4: nothing to compare');
  assert.equal(out.results[3]._reason !== 'graded', true);
  assert.deepEqual(out.results[2]._consensus, { runs: [2, null], chosen: 1, reason: 'second-unusable' });
});

test('JOB ROWS: an eligible graded row is provisional (final:false) until the paper ends; every other row is final as before', async () => {
  const rows = [];
  const h = harness({ 1: RUN1, 2: { 3: 3, 4: 4 } });
  await grade(h, { onPartSettled: (r) => rows.push(...r) });
  const byIndex = new Map(rows.map((r) => [r.index, r.final]));
  assert.deepEqual([0, 1, 2, 3].map((i) => byIndex.get(i)), [true, true, false, false]);
  // Class 10: the same paper's rows are all final (unchanged).
  const rows10 = [];
  await grade(harness({ 1: RUN1 }), { examClass: null, onPartSettled: (r) => rows10.push(...r) });
  assert.ok(rows10.length === 4 && rows10.every((r) => r.final === true));
});

test('CLASS 10 never enters: same paper without examClass 12 → no consensus call, no seed, no _consensus, identical results', async () => {
  const h = harness({ 1: RUN1, 2: { 3: 0, 4: 0 }, 3: { 3: 0, 4: 0 } });
  const out = await grade(h, { examClass: null });
  assert.equal(h.calls.filter((c) => c.run !== 1).length, 0);
  assert.ok(h.calls.every((c) => !('seed' in c.cfg) && c.cfg.workloadClass !== 'grade-consensus'));
  assert.ok(out.results.every((r) => r._consensus === undefined));
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
  // examClass 10 explicitly: the same.
  const h10 = harness({ 1: RUN1, 2: { 3: 0, 4: 0 } });
  await grade(h10, { examClass: 10 });
  assert.equal(h10.calls.filter((c) => c.run !== 1).length, 0);
});

test('SYNC PATH unchanged: a Class 12 paper graded without a job budget makes no consensus call', async () => {
  const h = harness({ 1: RUN1, 2: { 3: 0, 4: 0 } });
  const out = await grade(h, { job: null });
  assert.equal(h.calls.filter((c) => c.run !== 1).length, 0);
  assert.ok(out.results.every((r) => r._consensus === undefined));
});

test('KILL SWITCH: C12_CONSENSUS_DISABLED=1 → the Class 12 job paper is graded exactly as before (no extra call, same run-1 requests)', async () => {
  const base = harness({ 1: RUN1, 2: { 3: 0, 4: 0 } });
  process.env.C12_CONSENSUS_DISABLED = '1';
  try {
    const out = await grade(base);
    assert.equal(base.calls.filter((c) => c.run !== 1).length, 0);
    assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
    assert.ok(out.results.every((r) => r._consensus === undefined));
  } finally {
    delete process.env.C12_CONSENSUS_DISABLED;
  }
  // With the switch off again, the run-1 calls are the same requests (only the extra calls are added).
  const on = harness({ 1: RUN1, 2: { 3: 2, 4: 5 } });
  await grade(on);
  const strip = (c) => { const { deadlineAt, timeoutMs, ...rest } = c.cfg; return rest; };
  assert.deepEqual(on.calls.filter((c) => c.run === 1).map(strip), base.calls.map(strip));
});
