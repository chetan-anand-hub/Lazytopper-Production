'use strict';
// C12-GRADER-CONSENSUS-1 (owner approval 12 Dec 2026, 16:25 IST; ONLY-WHEN-NEEDED ruling ~17:15 IST): on a Class 12 BACKGROUND-JOB
// paper a question worth ≥ 4 marks is graded twice ONLY when a trigger holds — (a) a flagged page holds its answer, (b) the key check
// contradicts its marks, (c) run 1 says part of it was hard to read; a gap > 1 mark triggers a third grading and the median-total run
// is used WHOLE. Zero network: the model is stubbed.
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
 * A core whose model answers from `plan`: plan[run][qNumber] = marks, or { m, sfa, fac, note } (sfa = the reply's
 * studentFinalAnswer, checked by verify.cjs against the question's key 'x = 7'; fac = its finalAnswerCorrect; note = its teacherNote) (run 1 = an ordinary grading call; 2/3 = consensus calls by their chunkKey). A value 'hang' never answers;
 * 'unread' replies couldNotRead.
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
        const o = typeof v === 'object' ? v : { m: v };
        return { qNumber: n, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: steps(o.m, MARKS[n], 'run' + run), teacherNote: o.note || 'run' + run,
          ...(o.sfa !== undefined ? { studentFinalAnswer: o.sfa } : {}), ...(o.fac !== undefined ? { finalAnswerCorrect: o.fac } : {}) };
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
// Q1–Q4 form the usual paper; Q5–Q8 (5 marks each) are added only by the per-paper cap test (`n: 8`).
const MARKS = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 5, 6: 5, 7: 5, 8: 5 };
// Every question carries a key ('x = 7'): a reply without studentFinalAnswer compares its last line ('line N') → 'skip'.
const paper = (examClass = 12, count = 4) => Object.keys(MARKS).slice(0, count).map((n) => ({ qNumber: Number(n), marks: MARKS[n], questionText: 'Question ' + n + ' text',
  textAnswer: 'typed answer ' + n, finalAnswer: 'x = 7', ...(examClass ? { examClass } : {}) }));
// A clean run 1: no trigger (Q3 2/4 with a wrong last step = exactly half; Q4 5/5 right) — nothing is graded again.
const RUN1 = { 1: 2, 2: 3, 3: 2, 4: 5 };
// Run 1 with BOTH eligible questions triggered by verify.cjs's key check (b): Q3 3/4 but its final answer 'x = 9' mismatches the key
// (possible misread credit), Q4 2/5 but its final answer 'x = 7' matches (possible misread penalty).
const RUN1_KEY = { 1: 2, 2: 3, 3: { m: 3, sfa: 'x = 9' }, 4: { m: 2, sfa: 'x = 7' } };
// The same marks with ONLY the model's finalAnswerCorrect saying so (no comparable final answer → key check 'skip'): never a trigger.
const RUN1_FAC_ONLY = { 1: 2, 2: 3, 3: { m: 3, fac: false }, 4: { m: 2, fac: true } };
const FLAG_P2 = [{ page: 2, small: true, blurry: false }];

async function grade(h, { examClass = 12, job = JOB, onPartSettled = null, timingSink = null, pageQuality = null, n = 4 } = {}) {
  return h.core.gradeSet({ questions: paper(examClass, n), subject: 'Maths', acceptsV2: true, single: false, label: '[t]',
    ...(job ? { jobTiming: job } : {}), ...(onPartSettled ? { onPartSettled } : {}), ...(timingSink ? { timingSink } : {}),
    ...(pageQuality ? { pageQuality } : {}) });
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

test('TRIGGERS (pure): page flag by located page / unknown page → 5-markers only; key check vs half marks; legibility words', () => {
  const flagged = K.flaggedPagesOf([{ page: 2, small: true }, { page: 3, blurry: true }, { page: 4, small: false, blurry: false }, { page: 'x', small: true }, null]);
  assert.deepEqual([...flagged].sort(), [2, 3]);
  assert.deepEqual(K.sanitisePageQuality([{ page: 2, small: true, extra: 'drop' }, { page: 4 }, { page: 0, blurry: true }]), [{ page: 2, small: true, blurry: false }]);
  assert.equal(K.sanitisePageQuality([{ page: 4, small: false }]), null);
  assert.equal(K.sanitisePageQuality('nope'), null);
  const located = new Map([[3, [{ page: 1 }, { page: 2 }]], [4, [{ page: 5 }]], [5, null]]);
  assert.equal(K.pageTrigger({ qNumber: 3, marks: 4 }, located, flagged), true, 'its answer continues onto flagged page 2');
  assert.equal(K.pageTrigger({ qNumber: 4, marks: 5 }, located, flagged), false, 'its answer is on page 5 only (not flagged)');
  assert.equal(K.pageTrigger({ qNumber: 5, marks: 5 }, located, flagged), true, 'page unknown → a flagged page anywhere counts for a 5-marker');
  assert.equal(K.pageTrigger({ qNumber: 6, marks: 4 }, located, flagged), false, 'page unknown → a 4-marker is not triggered');
  assert.equal(K.pageTrigger({ qNumber: 6, marks: 5 }, null, flagged), true, 'no locate map at all → 5-markers');
  assert.equal(K.pageTrigger({ qNumber: 3, marks: 4 }, located, new Set()), false, 'no flagged page → never');
  const r = (m, total, extra = {}) => Object.defineProperties({ marksAwarded: m, totalMarks: total, teacherNote: '', annotatedSteps: [], ...extra }, {
    _reason: { value: extra.reason || 'graded' }, _keyCheck: { value: extra.kc || 'skip' }, _finalAnswerCorrect: { value: extra.fac } });
  assert.equal(K.keyTrigger({ marks: 5 }, r(3, 5, { kc: 'mismatch' })), true, 'mismatch, more than half → possible misread credit');
  assert.equal(K.keyTrigger({ marks: 5 }, r(2.5, 5, { kc: 'mismatch' })), false, 'mismatch at exactly half → no');
  assert.equal(K.keyTrigger({ marks: 4 }, r(3, 4, { fac: false })), false, 'finalAnswerCorrect false ALONE never triggers (key check skip)');
  assert.equal(K.keyTrigger({ marks: 5 }, r(2.5, 5, { kc: 'match' })), true, 'match, at most half → possible misread penalty');
  assert.equal(K.keyTrigger({ marks: 5 }, r(2, 5, { fac: true })), false, 'finalAnswerCorrect true ALONE never triggers');
  assert.equal(K.keyTrigger({ marks: 5 }, r(2, 5, { kc: 'mismatch', fac: true })), false, 'the key check decides, not the model');
  // verify.cjs 'skip' (no key, a value within rounding tolerance, a scaled / proportional form) NEVER triggers, at any marks.
  for (const m of [0, 1, 2.5, 3, 5]) assert.equal(K.keyTrigger({ marks: 5 }, r(m, 5, { kc: 'skip', fac: m > 2.5 })), false, 'skip at ' + m);
  assert.equal(K.keyTrigger({ marks: 5 }, r(4, 5, { kc: 'match', fac: true })), false, 'match and well marked → no');
  assert.equal(K.keyTrigger({ marks: 5 }, r(1, 5, { kc: 'mismatch', fac: false })), false, 'mismatch and low → no');
  assert.equal(K.keyTrigger({ marks: 5 }, r(4, 5, { kc: 'match', fac: true, reason: 'couldNotRead' })), false, 'not graded → no');
  assert.equal(K.legibilityTrigger(r(3, 5, { teacherNote: 'The sign in step 2 is hard to read.' })), true);
  assert.equal(K.legibilityTrigger(r(3, 5, { annotatedSteps: [{ studentWork: 'x = [illegible]', teacherAnnotation: '' }] })), true);
  assert.equal(K.legibilityTrigger(r(3, 5, { teacherNote: 'Your reasoning in step 2 is unclear; state the rule.' })), false, '"unclear reasoning" is not a legibility report');
  assert.equal(K.legibilityTrigger(r(3, 5, { teacherNote: 'Good work.' })), false);
});

test('NO TRIGGER: a clean Class 12 job paper (no flagged page, key and marks agree, nothing hard to read) → NO extra call', async () => {
  const h = harness({ 1: RUN1, 2: { 3: 0, 4: 0 } });
  const sink = gradeTiming.createTimingSink();
  const out = await grade(h, { timingSink: sink });
  assert.equal(out.ok, true);
  assert.equal(h.calls.filter((c) => c.run !== 1).length, 0);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
  assert.ok(out.results.every((r) => r._consensus === undefined && tagOf(r) === 'run1'));
  assert.deepEqual(sink.consensus, { eligible: 2, compared: 0, calls: 0, agreed: 0, third: 0, changed: 0, fallback: 0, page: 0, key: 0, legibility: 0, capped: 0 });
  // A flagged page with no locate map counts only for 5-markers; a 3-mark question is never eligible.
  const h2 = harness({ 1: RUN1, 2: { 3: 0, 4: 4 } });
  const out2 = await grade(h2, { pageQuality: FLAG_P2 });
  const cons = h2.calls.filter((c) => c.run !== 1);
  assert.equal(cons.length, 1);
  assert.deepEqual(cons[0].nums, [4], 'the 4-mark Q3 (page unknown) is not re-graded; the 5-mark Q4 is');
  assert.deepEqual(out2.results[3]._consensus, { runs: [5, 4], chosen: 1, reason: 'agree', triggers: ['page'] });
  assert.equal(out2.results[2]._consensus, undefined);
});

test('PAGE TRIGGER starts run 2 BESIDE run 1 (before run 1 answers); own seed and label', async () => {
  let run1Answered = false;
  let run2StartedBeforeRun1 = null;
  const core = createGradingCore({
    callGemini: async (m, contents, cfg) => {
      const key = String(cfg.chunkKey || '');
      if (key.startsWith('c12cons2:')) { if (run2StartedBeforeRun1 === null) run2StartedBeforeRun1 = !run1Answered; }
      else await new Promise((r) => setTimeout(r, 30));
      const nums = [...JSON.stringify(contents).matchAll(/ {2}Q(\d+)\. \[/g)].map((x) => Number(x[1]));
      const run = key.startsWith('c12cons2:') ? 2 : 1;
      const p = run === 2 ? { 4: 5 } : RUN1;
      const results = nums.map((n) => ({ qNumber: n, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: steps(p[n] ?? 0, MARKS[n], 'run' + run), teacherNote: 'x' }));
      if (run === 1) run1Answered = true;
      return { text: JSON.stringify({ results, summary: 's' }), raw: { usageMetadata: {} } };
    },
    GEMINI_MODEL: 'stub', extractJsonObjectFromText: (t) => JSON.parse(t), buildGeminiImagePart: () => ({}), makeFenceNonce: () => 'n',
    gradingTimingOverride: FAST, telemetry: { increment() {} },
  });
  const out = await core.gradeSet({ questions: paper(12), subject: 'Maths', acceptsV2: true, single: false, label: '[t]', jobTiming: JOB, pageQuality: FLAG_P2 });
  assert.equal(run2StartedBeforeRun1, true);
  assert.equal(out.results[3]._consensus.reason, 'agree');
});

test('KEY TRIGGER (b) → run 2 after run 1; AGREE keeps run 1 untouched; seed + label; consensus is internal', async () => {
  const h = harness({ 1: RUN1_KEY, 2: { 3: 3.5, 4: 2.5 } });
  const sink = gradeTiming.createTimingSink();
  const out = await grade(h, { timingSink: sink });
  assert.equal(out.ok, true);
  const cons = h.calls.filter((c) => c.run !== 1);
  assert.equal(cons.length, 2, 'Q3 (4 marks) and Q4 (5 marks): one consensus call EACH (≤ 5 marks per call), in parallel');
  assert.deepEqual(cons.map((c) => c.nums).sort(), [[3], [4]]);
  assert.ok(cons.every((c) => c.cfg.workloadClass === 'grade-consensus' && c.cfg.seed === C12.C12_GRADING_SEED + 1));
  assert.ok(h.calls.filter((c) => c.run === 1).every((c) => c.cfg.seed === C12.C12_GRADING_SEED && c.cfg.workloadClass !== 'grade-consensus'));
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 3, 2]);
  assert.ok(out.results.every((r) => tagOf(r) === 'run1'));
  assert.deepEqual(out.results[2]._consensus, { runs: [3, 3.5], chosen: 1, reason: 'agree', triggers: ['key'] });
  assert.deepEqual(out.results[3]._consensus, { runs: [2, 2.5], chosen: 1, reason: 'agree', triggers: ['key'] });
  assert.equal(out.results[0]._consensus, undefined, 'a 2-mark question is never compared');
  assert.equal(Object.keys(out.results[2]).includes('_consensus'), false, 'internal: never serialised');
  assert.equal(JSON.stringify(out.results[2]).includes('consensus'), false);
  assert.deepEqual(sink.consensus, { eligible: 2, compared: 2, calls: 2, agreed: 2, third: 0, changed: 0, fallback: 0, page: 0, key: 2, legibility: 0, capped: 0 });
  assert.match(gradeTiming.formatGradeTimingLine({ route: '/api/grade-worksheet', mode: 'job', sink, totalMs: 1 }),
    /"consensus":\{"eligible":2,"compared":2,"calls":2,"agreed":2,"third":0,"changed":0,"fallback":0,"page":0,"key":2,"legibility":0,"capped":0\}/);
});

test('KEY = verify.cjs ONLY: the model\'s finalAnswerCorrect alone (key check skip) never triggers a regrade', async () => {
  const h = harness({ 1: RUN1_FAC_ONLY, 2: { 3: 0, 4: 0 } });
  const sink = gradeTiming.createTimingSink();
  const out = await grade(h, { timingSink: sink });
  assert.equal(h.calls.filter((c) => c.run !== 1).length, 0);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 3, 2]);
  assert.equal(sink.consensus.key, 0);
});

test('LATE GATE 45 s: a key-triggered run 2 starts only with ≥ 45 s of the call budget left; below it run 1 stands, every question graded', async () => {
  assert.equal(K.LATE_MIN_MS, 45000);
  assert.equal(K.RUN3_MIN_MS, 45000);
  const tight = harness({ 1: RUN1_KEY, 2: { 3: 1, 4: 5 } });
  const out = await grade(tight, { job: { wallMs: 44000, perCallMs: 40000, chunkQuestions: 8 } });
  assert.equal(tight.calls.filter((c) => c.run !== 1).length, 0, '44 s wall: no late regrade');
  assert.ok(out.results.every((r) => r._reason === 'graded' && !r.notGraded && r.couldNotRead === false), 'nothing left "not marked in time"');
  assert.equal(out.results[2]._consensus.reason, 'second-unusable');
  const roomy = harness({ 1: RUN1_KEY, 2: { 3: 3, 4: 2 } });
  await grade(roomy, { job: { wallMs: 60000, perCallMs: 40000, chunkQuestions: 8 } });
  assert.equal(roomy.calls.filter((c) => c.run === 2).length, 2, '60 s wall: the late regrades run (one per question)');
});

test('LEGIBILITY TRIGGER (c): run 1 graded Q3 but says a line was hard to read → re-graded; Q4 (clean) is not', async () => {
  const h = harness({ 1: { ...RUN1, 3: { m: 2, note: 'The entry in row 2 of your matrix is hard to read.' } }, 2: { 3: 2.5 } });
  const out = await grade(h);
  const cons = h.calls.filter((c) => c.run !== 1);
  assert.equal(cons.length, 1);
  assert.deepEqual(cons[0].nums, [3]);
  assert.deepEqual(out.results[2]._consensus, { runs: [2, 2.5], chosen: 1, reason: 'agree', triggers: ['legibility'] });
  assert.equal(out.results[3]._consensus, undefined);
});

test('DISAGREE → MEDIAN: a third run decides; the median run\'s FULL step output is used (never stitched); sheet, scorecard and charge agree', async () => {
  // Q3: 3 / 1 / 2 → median 2 (run 3). Q4: 2 / 5 / 2.5 → median 2.5 (run 3).
  const h = harness({ 1: RUN1_KEY, 2: { 3: 1, 4: 5 }, 3: { 3: 2, 4: 2.5 } });
  const out = await grade(h);
  const cons = h.calls.filter((c) => c.run !== 1);
  assert.deepEqual(cons.map((c) => c.run), [2, 2, 3, 3]);
  assert.ok(cons.filter((c) => c.run === 3).every((c) => c.cfg.seed === C12.C12_GRADING_SEED + 2 && c.nums.length === 1));
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 2.5]);
  assert.deepEqual(out.results.map(tagOf), ['run1', 'run1', 'run3', 'run3']);
  for (const r of out.results) {
    assert.ok(r.annotatedSteps.every((s) => s.teacherAnnotation.startsWith(tagOf(r))), 'steps come from ONE run');
    assert.equal(stepSum(r), r.marksAwarded, 'sheet: the steps add up to the question\'s marks');
  }
  assert.deepEqual(out.results[2]._consensus, { runs: [3, 1, 2], chosen: 3, reason: 'median', triggers: ['key'] });
  assert.deepEqual(out.results[3]._consensus, { runs: [2, 5, 2.5], chosen: 3, reason: 'median', triggers: ['key'] });
  assert.equal(out.results.reduce((s, r) => s + r.marksAwarded, 0), 9.5);
  assert.equal(out.results.filter(isChargeable).length, 4);
});

test('LEDGER: every consensus call is metered in its own group settled at 0 (the student is charged nothing extra); run 1 as before', async () => {
  const h = harness({ 1: RUN1_KEY, 2: { 3: 1, 4: 5 }, 3: { 3: 2, 4: 2.5 } });
  await grade(h);
  const run1 = h.calls.filter((c) => c.run === 1);
  const cons = h.calls.filter((c) => c.run !== 1);
  assert.ok(cons.length === 4 && cons.every((c) => c.group && settledShare.get(c.group) === 0), 'consensus groups settled at 0');
  assert.ok(run1.length > 0 && run1.every((c) => c.group && settledShare.get(c.group) === 1), 'run 1 groups settled at the graded share (1)');
});

test('TIMEOUT: a run 2 that does not answer in time → run 1 kept (second-unusable); the paper never fails', async () => {
  const h = harness({ 1: RUN1, 2: { 4: 'hang' } });
  const out = await grade(h, { job: { wallMs: 60000, perCallMs: 150, chunkQuestions: 8 }, pageQuality: FLAG_P2 });
  assert.equal(out.ok, true);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
  assert.deepEqual(out.results[3]._consensus, { runs: [5, null], chosen: 1, reason: 'second-unusable', triggers: ['page'] });
});

test('TIMEOUT: a third run cut off by its per-call cap → run 1 kept (third-unusable)', async () => {
  const h = harness({ 1: RUN1, 2: { 4: 2 }, 3: { 4: 'hang' } });
  const out = await grade(h, { job: { wallMs: 60000, perCallMs: 150, chunkQuestions: 8 }, pageQuality: FLAG_P2 });
  assert.deepEqual(h.calls.map((c) => c.run).sort(), [1, 2, 3]);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
  assert.deepEqual(out.results[3]._consensus, { runs: [5, 2, null], chosen: 1, reason: 'third-unusable', triggers: ['page'] });
});

test('DEADLINE NEAR: with less than RUN3_MIN_MS of the job wall left, no late run 2 / no run 3 → run 1 kept', async () => {
  assert.equal(K.RUN3_MIN_MS, 45000);
  // Key triggers fire after run 1 — too late in a 20 s wall: no extra call at all.
  const h = harness({ 1: RUN1_KEY, 2: { 3: 1, 4: 5 }, 3: { 3: 2, 4: 2.5 } });
  const out = await grade(h, { job: { wallMs: 20000, perCallMs: 15000, chunkQuestions: 8 } });
  assert.equal(h.calls.filter((c) => c.run !== 1).length, 0);
  assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 3, 2]);
  assert.equal(out.results[3]._consensus.reason, 'second-unusable');
  assert.ok(out.results.every((r) => r._reason === 'graded' && !r.notGraded), 'the fallback leaves no question "not marked in time"');
  // A page trigger's run 2 starts early (≥ 30 s left of a 40 s wall), but run 3 needs 45 s: none.
  const h2 = harness({ 1: RUN1, 2: { 4: 2 }, 3: { 4: 2.5 } });
  const out2 = await grade(h2, { job: { wallMs: 40000, perCallMs: 15000, chunkQuestions: 8 }, pageQuality: FLAG_P2 });
  assert.equal(h2.calls.filter((c) => c.run === 3).length, 0);
  assert.equal(out2.results[3]._consensus.reason, 'third-unusable');
  assert.equal(out2.results[3].marksAwarded, 5);
});

test('AN UNGRADED run-1 question is not compared (honest re-upload kept); an unreadable run-2 reply keeps run 1', async () => {
  const h = harness({ 1: { ...RUN1_KEY, 4: 'unread' }, 2: { 3: 'unread', 4: 1 } });
  const out = await grade(h, { pageQuality: FLAG_P2 });
  assert.equal(out.results[3]._consensus, undefined, 'run 1 did not grade Q4: nothing to compare');
  assert.equal(out.results[3]._reason !== 'graded', true);
  assert.deepEqual(out.results[2]._consensus, { runs: [3, null], chosen: 1, reason: 'second-unusable', triggers: ['key'] });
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

test('CLASS 10 never enters: same paper (every trigger present) without examClass 12 → no consensus call, no seed, no _consensus', async () => {
  const h = harness({ 1: { ...RUN1_KEY, 3: { m: 3, sfa: 'x = 9', note: 'hard to read' } }, 2: { 3: 0, 4: 0 }, 3: { 3: 0, 4: 0 } });
  const out = await grade(h, { examClass: null, pageQuality: FLAG_P2 });
  assert.equal(h.calls.filter((c) => c.run !== 1).length, 0);
  assert.ok(h.calls.every((c) => !('seed' in c.cfg) && c.cfg.workloadClass !== 'grade-consensus'));
  assert.ok(out.results.every((r) => r._consensus === undefined));
  // Identical to the same Class 10 paper graded with no pageQuality at all (Class 10's own rules decide its marks).
  const plain = await grade(harness({ 1: { ...RUN1_KEY, 3: { m: 3, sfa: 'x = 9', note: 'hard to read' } } }), { examClass: null });
  assert.deepEqual(out.results.map((r) => r.marksAwarded), plain.results.map((r) => r.marksAwarded));
  const h10 = harness({ 1: RUN1_KEY, 2: { 3: 0, 4: 0 } });
  await grade(h10, { examClass: 10, pageQuality: FLAG_P2 });
  assert.equal(h10.calls.filter((c) => c.run !== 1).length, 0);
});

test('SYNC PATH unchanged: a triggered Class 12 paper graded without a job budget makes no consensus call', async () => {
  const h = harness({ 1: RUN1_KEY, 2: { 3: 0, 4: 0 } });
  const out = await grade(h, { job: null, pageQuality: FLAG_P2 });
  assert.equal(h.calls.filter((c) => c.run !== 1).length, 0);
  assert.ok(out.results.every((r) => r._consensus === undefined));
});

test('KILL SWITCH: C12_CONSENSUS_DISABLED=1 → a triggered Class 12 job paper is graded exactly as before (no extra call, same run-1 requests)', async () => {
  const base = harness({ 1: RUN1_KEY, 2: { 3: 0, 4: 0 } });
  process.env.C12_CONSENSUS_DISABLED = '1';
  try {
    const out = await grade(base, { pageQuality: FLAG_P2 });
    assert.equal(base.calls.filter((c) => c.run !== 1).length, 0);
    assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 3, 2]);
    assert.ok(out.results.every((r) => r._consensus === undefined));
  } finally {
    delete process.env.C12_CONSENSUS_DISABLED;
  }
  const on = harness({ 1: RUN1_KEY, 2: { 3: 3, 4: 2 } });
  await grade(on, { pageQuality: FLAG_P2 });
  assert.ok(on.calls.some((c) => c.run === 2));
  const strip = (c) => { const { deadlineAt, timeoutMs, ...rest } = c.cfg; return rest; };
  assert.deepEqual(on.calls.filter((c) => c.run === 1).map(strip), base.calls.map(strip));
});

// ── independent-review notes (12 Dec 2026) ───────────────────────────────────────────────────────────────────────────────────────

test('REVIEW i: the page trigger\'s concurrent run 2 starts only with ≥ 30 s of the call budget left (not the 10 s retry floor)', async () => {
  assert.equal(K.EARLY_MIN_MS, 30000);
  const tight = harness({ 1: RUN1, 2: { 4: 2 } });
  const out = await grade(tight, { job: { wallMs: 29000, perCallMs: 20000, chunkQuestions: 8 }, pageQuality: FLAG_P2 });
  assert.equal(tight.calls.filter((c) => c.run !== 1).length, 0, '29 s wall: no early regrade');
  assert.equal(out.results[3]._consensus.reason, 'second-unusable');
  assert.ok(out.results.every((r) => r._reason === 'graded'));
  const ok = harness({ 1: RUN1, 2: { 4: 4.5 } });
  await grade(ok, { job: { wallMs: 31000, perCallMs: 20000, chunkQuestions: 8 }, pageQuality: FLAG_P2 });
  assert.equal(ok.calls.filter((c) => c.run === 2).length, 1, '31 s wall: the early regrade runs');
});

test('REVIEW ii: a run 2 that REJECTS while run 1 fails outright is handled — no unhandled rejection; run 1\'s own error path is unchanged', async () => {
  const unhandled = [];
  const onUnhandled = (e) => unhandled.push(e);
  process.on('unhandledRejection', onUnhandled);
  const orig = C12.planChunksByMarks;
  // The consensus planner (≤ 5 marks per call) throws → runConsensusPass rejects; run 1's model call fails.
  C12.planChunksByMarks = (qs, opt) => { if (opt && opt.maxMarks === K.CONSENSUS_MAX_MARKS_PER_CALL) throw new Error('planner boom'); return orig(qs, opt); };
  try {
    const core = createGradingCore({
      callGemini: async () => { await new Promise((r) => setTimeout(r, 20)); const e = new Error('provider down'); e.status = 500; throw e; },
      GEMINI_MODEL: 'stub', extractJsonObjectFromText: (t) => JSON.parse(t), buildGeminiImagePart: () => ({}), makeFenceNonce: () => 'n',
      gradingTimingOverride: FAST, telemetry: { increment() {} },
    });
    await assert.rejects(core.gradeSet({ questions: paper(12), subject: 'Maths', acceptsV2: true, single: false, label: '[t]', jobTiming: JOB, pageQuality: FLAG_P2 }));
    // The same rejecting run 2 beside a run 1 that succeeds: run 1 stands.
    const h = harness({ 1: RUN1 });
    const out = await grade(h, { pageQuality: FLAG_P2 });
    assert.equal(out.ok, true);
    assert.deepEqual(out.results.map((r) => r.marksAwarded), [2, 3, 2, 5]);
    assert.equal(out.results[3]._consensus.reason, 'second-unusable');
    await new Promise((r) => setTimeout(r, 30));
    assert.deepEqual(unhandled, [], 'no unhandled rejection');
  } finally {
    C12.planChunksByMarks = orig;
    process.off('unhandledRejection', onUnhandled);
  }
});

test('REVIEW iii: per-paper cap — at most 4 run-2 and 2 run-3 consensus calls, whatever the (client-controlled) triggers say', async () => {
  assert.equal(K.MAX_RUN2_CALLS, 4);
  assert.equal(K.MAX_RUN3_CALLS, 2);
  // Six 5-markers (Q4–Q8 + the 4-mark Q3 is not page-triggered: page unknown), all flagged → 5 wanted, 4 made; every one disagrees
  // → 4 wanted at run 3, 2 made.
  const run2 = { 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 };
  const run3 = { 4: 3, 5: 3, 6: 3, 7: 3, 8: 3 };
  const h = harness({ 1: { ...RUN1, 5: 5, 6: 5, 7: 5, 8: 5 }, 2: run2, 3: run3 });
  const sink = gradeTiming.createTimingSink();
  const out = await grade(h, { n: 8, pageQuality: [{ page: 1, small: true }, { page: 2, blurry: true }], timingSink: sink });
  assert.equal(out.ok, true);
  assert.equal(h.calls.filter((c) => c.run === 2).length, 4);
  assert.equal(h.calls.filter((c) => c.run === 3).length, 2);
  assert.equal(sink.consensus.capped, 1 + 2, 'one run-2 call and two run-3 calls not made');
  const reasons = out.results.slice(3).map((r) => r._consensus.reason).sort();
  assert.deepEqual(reasons, ['median', 'median', 'second-unusable', 'third-unusable', 'third-unusable']);
  assert.ok(out.results.every((r) => r._reason === 'graded'), 'a capped question keeps run 1 (never ungraded)');
});

test('REVIEW iv: a consensus call carries at most 5 marks (one 4/5-marker) — the eligible questions are re-graded in parallel calls', async () => {
  assert.equal(K.CONSENSUS_MAX_MARKS_PER_CALL, 5);
  const h = harness({ 1: RUN1_KEY, 2: { 3: 3, 4: 2 } });
  await grade(h);
  const cons = h.calls.filter((c) => c.run === 2);
  assert.deepEqual(cons.map((c) => c.nums).sort(), [[3], [4]]);
  for (const c of cons) assert.ok(c.nums.reduce((t, n) => t + MARKS[n], 0) <= 5);
});

test('REVIEW v: when run 2 or 3 is used for any question, run 1\'s paper summary is dropped (it described run 1\'s marks); otherwise kept', async () => {
  const changed = await grade(harness({ 1: RUN1_KEY, 2: { 3: 1, 4: 5 }, 3: { 3: 2, 4: 2.5 } }));
  assert.deepEqual(changed.results.map(tagOf), ['run1', 'run1', 'run3', 'run3']);
  assert.equal(changed.summary, '');
  const agreed = await grade(harness({ 1: RUN1_KEY, 2: { 3: 3, 4: 2 } }));
  assert.equal(agreed.summary, 'run1', 'all agree → run 1 used everywhere → its summary stands');
  const tieKeepsRun1 = await grade(harness({ 1: RUN1_KEY, 2: { 3: 1, 4: 5 }, 3: { 3: 3, 4: 2 } }));
  assert.equal(tieKeepsRun1.summary, 'run1', 'median = run 1 everywhere → kept');
});

// ── rules-2 rebase (coordinator, 12 Dec 2026 evening) ─────────────────────────────────────────────────────────────────────────────

test('OBJECTIVE EXCLUSION (pure): an MCQ / Assertion-Reason / section-A / fill-blank / objective-flagged question is never eligible, whatever its marks', () => {
  const base = { examClass: 12, marks: 5, questionText: 'Q' };
  for (const extra of [{ qType: 'mcq' }, { qType: 'assertionreason' }, { qType: 'assertion-reason' }, { qType: 'ar' }, { format: 'objective' },
    { qType: 'fillblank' }, { section: 'A' }, { section: 'a' }, { objective: true }, { objective: 'true' }]) {
    assert.equal(K.isConsensusEligible({ ...base, ...extra }), false, JSON.stringify(extra));
    assert.equal(K.isObjectiveQuestion({ ...base, ...extra }), true, JSON.stringify(extra));
  }
  assert.equal(K.isConsensusEligible({ ...base, section: 'D' }), true, 'a section-D long answer stays eligible');
  assert.equal(K.isConsensusEligible({ ...base, section: 'E', objective: false }), true);
  assert.equal(K.objectiveResult({ objective: true, marksAwarded: 5 }), true, 'run 1 graded it as objective (the clamp) → excluded');
  assert.equal(K.objectiveResult({ objective: false }), false);
});

test('OBJECTIVE EXCLUSION (paper): a 5-mark question typed MCQ — flagged page + key trigger present — makes no consensus call', async () => {
  const core = createGradingCore({
    callGemini: async (_m, contents, cfg) => {
      calls.push(String(cfg.chunkKey || ''));
      const nums = [...JSON.stringify(contents).matchAll(/ {2}Q(\d+)\. \[/g)].map((x) => Number(x[1]));
      const results = nums.map((n) => ({ qNumber: n, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: steps(n === 4 ? 2 : MARKS[n], MARKS[n], 'run1'),
        teacherNote: 'x', ...(n === 4 ? { studentFinalAnswer: 'x = 7' } : {}) }));
      return { text: JSON.stringify({ results, summary: 's' }), raw: { usageMetadata: {} } };
    },
    GEMINI_MODEL: 'stub', extractJsonObjectFromText: (t) => JSON.parse(t), buildGeminiImagePart: () => ({}), makeFenceNonce: () => 'n',
    gradingTimingOverride: FAST, telemetry: { increment() {} },
  });
  const calls = [];
  for (const extra of [{ qType: 'mcq' }, { section: 'A' }, { objective: true }, { qType: 'assertionreason' }]) {
    calls.length = 0;
    const qs = paper(12).map((q) => (q.qNumber === 4 ? { ...q, ...extra } : q));
    const sink = gradeTiming.createTimingSink();
    const out = await core.gradeSet({ questions: qs, subject: 'Maths', acceptsV2: true, single: false, label: '[t]', jobTiming: JOB, pageQuality: FLAG_P2, timingSink: sink });
    assert.equal(out.ok, true);
    assert.equal(calls.filter((k) => k.startsWith('c12cons')).length, 0, JSON.stringify(extra));
    assert.equal(out.results[3]._consensus, undefined);
    assert.equal(sink.consensus.eligible, 1, 'only the 4-mark Q3 stays eligible ' + JSON.stringify(extra));
  }
});

test('KEY TRIGGER after verify.cjs 79559cb0: 3+ values scaled by one factor (incl. −1) and a,b,c,d / l,m,n proportional forms are skip → never trigger', () => {
  const { normaliseQuestionResult } = require('./postprocess.cjs');
  const q = (key) => ({ qNumber: 4, marks: 5, questionText: 'Q', textAnswer: 't', examClass: 12, finalAnswer: key });
  const raw = (m, sfa) => ({ qNumber: 4, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: steps(m, 5, 'r'), teacherNote: 'ok', studentFinalAnswer: sfa });
  for (const [key, sfa] of [['x = 1, y = 2, z = 3', 'x = 2, y = 4, z = 6'], ['a = -1, b = 2, c = -3', 'a = 2, b = -4, c = 6'], ['l = 1, m = 2, n = 3', 'l = 2, m = 4, n = 6']]) {
    for (const m of [1, 4]) {
      const r = normaliseQuestionResult(q(key), raw(m, sfa), { acceptsV2: true });
      assert.equal(r._keyCheck, 'skip', sfa);
      assert.equal(K.keyTrigger(q(key), r), false, sfa + ' at ' + m);
    }
  }
  // A genuine mismatch still triggers at > half.
  const r = normaliseQuestionResult(q('x = 1, y = 2, z = 3'), raw(4, 'x = 1, y = 2, z = 9'), { acceptsV2: true });
  assert.equal(r._keyCheck, 'mismatch');
  assert.equal(r.marksAwarded, 4);
  assert.equal(K.keyTrigger(q('x = 1, y = 2, z = 3'), r), true, 'a real mismatch at 4/5 triggers');
});
