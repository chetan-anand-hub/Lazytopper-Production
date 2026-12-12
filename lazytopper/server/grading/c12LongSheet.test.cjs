'use strict';
// C12-GRADER-RULES-1 · long-sheet eval 12 Dec 2026 (synthetic Class 12 Full-Length Paper 1 TS12S-FM-01, 21 pages) — offline replays of
// the two failures, rebuilt from the logged steps (c12Replay.longsheet-fm01.fixture.json, see its _about):
//   Q35 — a wrong integration technique typed "calculation" and the later part (iii) credited by ECF (4 in all three runs, expected 2).
//         Owner ruling 12 Dec 2026: a later part using a wrong value from an earlier part loses marks; only copied/performed slips carry.
//   Q24 — a step at 0 / × whose own comment is a full positive judgement (1 in both heavy runs, expected 2).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const P = require('./postprocess.cjs');

const FX = require(path.join(__dirname, 'c12Replay.longsheet-fm01.fixture.json'));
const clone = (o) => JSON.parse(JSON.stringify(o));
const run = (q, raw, ec) => P.normaliseQuestionResult({ ...q, ...(ec ? { examClass: ec } : {}) }, clone(raw), { acceptsV2: true });
const sum = (out, k) => out.annotatedSteps.reduce((a, s) => a + (Number(s[k]) || 0), 0);
const lost = (out) => Math.round(Object.values(out.marksLostByType || {}).reduce((a, b) => a + b, 0) * 2) / 2;
const Q35 = FX.questions['35'];
const Q24 = FX.questions['24'];

/* ── Q35: wrong integration technique (∫ dt/(20 + 2t) = log(20 + 2t)) ─────────────────────────────────────────────────────────────── */
test('replay long-sheet Q35: all three recorded runs land on the expected 2 (were 4 / 4 / 4)', () => {
  assert.deepEqual(FX.runs['35'].map((r) => r.recordedAwarded), [4, 4, 4]);
  for (const r of FX.runs['35']) {
    const out = run(Q35, r.raw, 12);
    assert.equal(out.marksAwarded, FX.expected['35'].expected, r.run + ' awarded ' + out.marksAwarded);
    assert.equal(sum(out, 'marksAwarded'), out.marksAwarded, 'steps sum to the mark');
    assert.equal(lost(out), 5 - out.marksAwarded, 'loss ledger sums');
    const integ = out.annotatedSteps.find((s) => /Integrat/i.test(s.description) && s.marksAwarded === 0);
    assert.equal(integ.mistakeType, 'conceptual', 'a wrong integration technique is conceptual, not calculation');
    for (const s of out.annotatedSteps.filter((t) => t.part === '(iii)')) {
      assert.equal(s.marksAwarded, 0, r.run + ': part (iii) built on the wrong general solution earns nothing');
      assert.match(s.teacherAnnotation, /^× Built on the wrong result of step \d+ in an earlier part/);
      assert.equal(s.marksDeducted, 0, 'charged once, on the integration step');
    }
  }
});

test('long-sheet Q35: Class 10 (no examClass) is unchanged — the recorded 4 and the model\'s "calculation"', () => {
  for (const r of FX.runs['35']) {
    for (const ec of [undefined, 10]) {
      const out = run(Q35, r.raw, ec);
      assert.equal(out.marksAwarded, 4);
      assert.ok(out.annotatedSteps.some((s) => s.mistakeType === 'calculation'));
      assert.ok(!out.annotatedSteps.some((s) => /Built on the wrong result/.test(s.teacherAnnotation)));
    }
  }
});

const heavy1 = () => clone(FX.runs['35'][0].raw);
const integStep = (raw) => raw.annotatedSteps[2];

test('Q35 variant: a genuine performed slip in the earlier part still carries forward into the later part (ECF kept)', () => {
  const raw = heavy1();
  Object.assign(integStep(raw), { teacherAnnotation: '× Arithmetic slip: −3 × ½ written as −3', mistakeType: 'calculation' });
  const out = run(Q35, raw, 12);
  assert.equal(out.annotatedSteps[2].mistakeType, 'calculation');
  assert.equal(out.annotatedSteps[3].marksAwarded, 1);
  assert.equal(out.annotatedSteps[4].marksAwarded, 1);
  assert.equal(out.marksAwarded, 4);
});

test('Q35 variant: a slip while evaluating an integral (long-sheet Q34 kind) is not read as a wrong technique', () => {
  const raw = heavy1();
  Object.assign(integStep(raw), { teacherAnnotation: '× Calculation slip in evaluating the integral: should be 32/3, not 16/3', mistakeType: 'calculation' });
  const out = run(Q35, raw, 12);
  assert.equal(out.annotatedSteps[2].mistakeType, 'calculation');
  assert.equal(out.marksAwarded, 4);
});

test('Q35 variant: a copied value ("silly") in the earlier part carries forward', () => {
  const raw = heavy1();
  Object.assign(integStep(raw), { teacherAnnotation: '× Copied 20 + 2t as 20 + t from the line above', mistakeType: 'silly' });
  const out = run(Q35, raw, 12);
  assert.equal(out.annotatedSteps[2].mistakeType, 'silly');
  assert.equal(out.annotatedSteps[3].marksAwarded, 1);
  assert.equal(out.annotatedSteps[4].marksAwarded, 1);
  assert.ok(out.marksAwarded >= 4, 'a miscopy costs at most ½ + its step (PR-2b); got ' + out.marksAwarded);
});

test('Q35 variant: the model typing it "conceptual" itself zeroes the ECF steps of the later part the same way', () => {
  const raw = heavy1();
  Object.assign(integStep(raw), { teacherAnnotation: '× Integrated as log(20 + 2t)', mistakeType: 'conceptual' });
  const out = run(Q35, raw, 12);
  assert.equal(out.marksAwarded, 2);
});

test('Q35 variant: a later-part step with no carried-forward signal is marked on its own merits', () => {
  const raw = heavy1();
  Object.assign(raw.annotatedSteps[3], { teacherAnnotation: '✓ Initial condition Q(0) = 2000 stated' });
  Object.assign(raw.annotatedSteps[4], { teacherAnnotation: '✓ Units given' });
  const out = run(Q35, raw, 12);
  assert.equal(out.annotatedSteps[3].marksAwarded, 1);
  assert.equal(out.annotatedSteps[4].marksAwarded, 1);
});

test('Q35 variant: other technique wordings are conceptual (chain rule, wrong antiderivative, missing division by the coefficient)', () => {
  for (const ann of ['× Missing factor of 1/2 from chain rule', '× Wrong antiderivative of 1/(20 + 2t)', '× Did not divide by the coefficient of t when integrating', '× Wrong formula used for ∫ dx/(ax + b)']) {
    const raw = heavy1();
    Object.assign(integStep(raw), { teacherAnnotation: ann, mistakeType: 'calculation' });
    const out = run(Q35, raw, 12);
    assert.equal(out.annotatedSteps[2].mistakeType, 'conceptual', ann);
    assert.equal(out.marksAwarded, 2, ann);
  }
});

/* ── Q24: a step at 0 / × whose own comment says the explanation is correct ─────────────────────────────────────────────────────────── */
const F = require('./c12Format.cjs');

test('replay long-sheet Q24: all three recorded runs land on the expected 2 (were 1 / 1 / 2)', () => {
  assert.deepEqual(FX.runs['24'].map((r) => r.recordedAwarded), [1, 1, 2]);
  for (const r of FX.runs['24']) {
    const out = run(Q24, r.raw, 12);
    assert.equal(out.marksAwarded, 2, r.run);
    assert.ok(out.annotatedSteps.every((s) => s.statusContradiction !== 'downgraded'), r.run + ': "explained the sign error" is not a verdict on the step');
    assert.ok(out.annotatedSteps.every((s) => /^✓/.test(s.teacherAnnotation)));
  }
});

const xVariant = (r, patch = {}) => {
  const raw = clone(r.raw);
  const s = raw.annotatedSteps[1];
  Object.assign(s, { status: 'incorrect', marksAwarded: 0, marksDeducted: 1, teacherAnnotation: s.teacherAnnotation.replace(/^✓\s*/, '× ') }, patch);
  return raw;
};

test('Q24: the model\'s own × beside a full positive comment is restored (statusContradiction "restored"); Class 10 unchanged', () => {
  for (const r of FX.runs['24']) {
    const out = run(Q24, xVariant(r), 12);
    assert.equal(out.marksAwarded, 2, r.run);
    const s = out.annotatedSteps[1];
    assert.equal(s.statusContradiction, 'restored');
    assert.equal(s.status, 'correct');
    assert.match(s.teacherAnnotation, /^✓ /);
    assert.equal(s.marksDeducted, 0);
    for (const ec of [undefined, 10]) {
      const o10 = run(Q24, xVariant(r), ec);
      assert.equal(o10.marksAwarded, 1, 'Class 10 path keeps the model\'s ×');
      assert.ok(!('statusContradiction' in o10.annotatedSteps[1]));
    }
  }
});

test('Q24: false restores — a qualified or mixed comment, a mistake type, a correction, a wrong key never give marks back', () => {
  const r = FX.runs['24'][0];
  const cases = [
    [{ teacherAnnotation: '× correct idea but wrong value' }, null],
    [{ teacherAnnotation: '× Correct idea, but the sign is not fixed in the final answer' }, 'positive-comment'],
    [{ teacherAnnotation: '× Correct; missing the final answer' }, 'positive-comment'],
    [{ teacherAnnotation: '× Partially correct explanation' }, 'positive-comment'],
    [{ teacherAnnotation: '× Correct method' }, 'positive-comment'],
    [{ teacherAnnotation: '× Correctly identified the step but did not explain' }, 'positive-comment'],
    [{ teacherAnnotation: '× Not correct' }, null],
    [{ teacherAnnotation: '× Explained the error but made a sign error' }, null],
    [{ teacherAnnotation: '× Correct?' }, 'positive-comment'],
    [{ teacherAnnotation: '× Correct explanation', mistakeType: 'conceptual' }, 'positive-comment'],
    [{ teacherAnnotation: '× Correct explanation', correctedWorking: '∫ cosec θ cot θ dθ = −cosec θ + C' }, 'positive-comment'],
  ];
  for (const [patch, flag] of cases) {
    const out = run(Q24, xVariant(r, patch), 12);
    const s = out.annotatedSteps[1];
    assert.equal(s.marksAwarded, 0, patch.teacherAnnotation);
    assert.equal(out.marksAwarded, 1, patch.teacherAnnotation);
    assert.equal(s.statusContradiction, flag === null ? undefined : flag, patch.teacherAnnotation);
  }
});

test('Q24: the answer step is not restored when the key comparison finds it wrong, or the model said the final answer is wrong', () => {
  const q = { qNumber: 9, marks: 2, subject: 'Maths', questionText: 'Find x if 2x + 3 = 11.', finalAnswer: 'x = 4', solutionSteps: ['[1 mark] 2x = 8', '[1 mark] x = 4'] };
  const raw = (work, extra = {}) => ({ qNumber: 9, addressesQuestion: true, ...extra, annotatedSteps: [
    { description: 'Transpose', studentWork: '2x = 8', status: 'correct', marksAwarded: 1, marksDeducted: 0, marksAvailable: 1, teacherAnnotation: '✓ Correct', mistakeType: null, correctedWorking: null, part: null },
    { description: 'Solve', studentWork: work, status: 'incorrect', marksAwarded: 0, marksDeducted: 1, marksAvailable: 1, teacherAnnotation: '× Correct', mistakeType: null, correctedWorking: null, part: null },
  ] });
  const mism = run(q, raw('x = 5'), 12);
  assert.equal(mism.annotatedSteps[1].marksAwarded, 0);
  assert.equal(mism.annotatedSteps[1].statusContradiction, 'positive-comment');
  const said = run(q, raw('so the value of x is as found', { finalAnswerCorrect: false }), 12);
  assert.equal(said.annotatedSteps[1].marksAwarded, 0, 'finalAnswerCorrect: false with no key match');
  const ok = run(q, raw('x = 4'), 12);
  assert.equal(ok.annotatedSteps[1].marksAwarded, 1, 'key match: restored');
  assert.equal(ok.marksAwarded, 2);
});

test('c12Format: the student-finds-the-error phrases are not a verdict, a real verdict beside them still is', () => {
  const st = (a) => ({ status: 'correct', marksAwarded: 1, teacherAnnotation: a });
  for (const a of ['✓ Clearly explained the sign error and gave the correct answer', '✓ Complete and clear explanation of the sign error', '✓ Identified the sign error correctly', '✓ Pointed out the mistake in Step 4'])
    assert.equal(F.statusContradiction(st(a)), null, a);
  for (const a of ['✓ Explained, but made an error', '✓ Explained the method with an error', '✓ Explained the error and made another error', '✓ Incorrect explanation of the sign'])
    assert.equal(F.statusContradiction(st(a)).verdict, true, a);
});

/* ── ca7a83b7 regressions in c12TestSeries.test.cjs (27, 28, 31, 32): the named-value key comparison must keep the older invariants ─── */
test('named-value comparison: rounded routes, ratio sides and a wholly scaled equation form are never a mismatch; a wrong solution still is', () => {
  const { compareFinalAnswer: cmp } = require('./verify.cjs');
  const C = { examClass: 12 };
  for (const [a, b] of [['x = 100.5', 'x = 100'], ['(iii) x = 11.01', '(iii) x = 11'], ['x : y = 6 : 4', 'x : y = 3 : 2'],
    ['(i) 10x − 8y = 80, 10x − 16y = −160 (iii) x = 64, y = 60', '(i) 5x − 4y = 40, 5x − 8y = −80 (iii) x = 32, y = 30']])
    assert.notEqual(cmp(a, b, C), 'mismatch', JSON.stringify([a, b]));
  assert.equal(cmp('x = 105', 'x = 100', C), 'mismatch');
  assert.equal(cmp('x = 24, y = 44, z = −77', 'A⁻¹ = [2 1 3; 2 1 2; −3 −2 −4]; x = 0, y = −5, z = −3', C), 'mismatch', 'r9 Q4 still caught');
  assert.equal(cmp('(i) 5x − 4y = 40, 5x − 8y = −80 (iii) x = 30, y = 30', '(i) 5x − 4y = 40, 5x − 8y = −80 (iii) x = 32, y = 30', C), 'mismatch', 'one wrong named value');
  assert.equal(cmp('x = 0, y = -5, z = -3', 'x = 0, y = −5, z = −3', C), 'match');
});

/* ── Q29 (LPP): a wrong feasible region is a wrong set-up; a ✓ "(ECF)" step whose own result is called incorrect keeps nothing ────── */
const Q29 = FX.questions['29'];
const runOf = (tag) => FX.runs['29'].find((r) => r.run === tag);

test('replay long-sheet Q29: the live run that kept the (ECF) ✓ beside "the resulting maximum is incorrect" drops 2 -> 1; the others do not move up', () => {
  const want = { 'heavy-ca7a83b7-1': 0.5, 'light-ca7a83b7-1': 0, 'heavy-0c290fc9-1': 1.5, 'heavy-0c290fc9-2': 1 };
  for (const r of FX.runs['29']) {
    const out = run(Q29, r.raw, 12);
    assert.equal(out.marksAwarded, want[r.run], r.run);
    assert.equal(sum(out, 'marksAwarded'), out.marksAwarded);
    assert.equal(lost(out), 3 - out.marksAwarded, 'loss ledger sums');
  }
  const o2 = run(Q29, runOf('heavy-0c290fc9-2').raw, 12);
  // review of #2083: "corner point (5, 0) was wrongly replaced by (10, 0)" names no region, so it keeps the model's type (calculation)
  assert.deepEqual(o2.annotatedSteps.map((s) => s.mistakeType), ['conceptual', 'calculation', null], 'the wrong region is conceptual');
  assert.equal(o2.annotatedSteps[2].marksAwarded, 0);
  assert.ok(!/^\s*✓/.test(o2.annotatedSteps[2].teacherAnnotation));
  // Class 10: unchanged
  assert.equal(run(Q29, runOf('heavy-0c290fc9-2').raw).marksAwarded, 2);
});

const lpp = (ann1, ann3, extra3 = {}) => ({ qNumber: 29, addressesQuestion: true, annotatedSteps: [
  { description: 'Graph and feasible region', studentWork: 'lines x + 2y = 10, 3x + y = 15 drawn; region shaded', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, marksAvailable: 1, teacherAnnotation: ann1, mistakeType: 'calculation', correctedWorking: null, part: null },
  { description: 'Intersection point', studentWork: 'x + 2y = 10, 3x + y = 15 ⇒ (4, 3)', status: 'correct', marksAwarded: 1, marksDeducted: 0, marksAvailable: 1, teacherAnnotation: '✓ Intersection (4, 3)', mistakeType: null, correctedWorking: null, part: null },
  { description: 'Corner-point table', studentWork: 'Z(0,0) = 0, Z(4,3) = 18, Z(0,5) = 10', status: 'correct', marksAwarded: 1, marksDeducted: 0, marksAvailable: 1, teacherAnnotation: ann3, mistakeType: null, correctedWorking: null, part: null, ...extra3 },
] });

test('Q29 wordings: a wrong region / shading / inequality direction / outside-region corner is conceptual; correct-region comments are not', () => {
  for (const ann of ['½ Shaded the wrong side of 3x + y = 15', '½ Feasible region wrongly identified', '½ Inequality direction reversed for 3x + y ≤ 15', '½ Corner point (10, 0) is not in the feasible region', '½ Incorrect shading of the half-plane', '½ Corner points taken from a wrong region'])
    assert.equal(run(Q29, lpp(ann, '✓ Z table worked from the student\'s corner points (ECF)'), 12).annotatedSteps[0].mistakeType, 'conceptual', ann);
  for (const ann of ['½ Correct corner points but a slip in plotting the line x + 2y = 10', '½ Region correctly shaded, but an arithmetic slip in the intercept', '½ Correct feasible region; intercept 7.5 plotted as 7'])
    assert.equal(run(Q29, lpp(ann, '✓ Correct corner points and Z values'), 12).annotatedSteps[0].mistakeType, 'calculation', ann);
  const keep = run(Q29, lpp('½ Correct corner points but a slip in plotting the line x + 2y = 10', '✓ Correct corner points and Z values'), 12);
  assert.equal(keep.annotatedSteps[2].marksAwarded, 1, '"correct corner points" stays');
});

test('Q29 contradiction: ECF ticks that blame an EARLIER value keep their marks; one that calls its own result wrong does not', () => {
  const F2 = require('./c12Format.cjs');
  const st = (a) => ({ status: 'correct', marksAwarded: 1, teacherAnnotation: a });
  assert.equal(F2.statusContradiction(st('✓ Z evaluated correctly for listed points (ECF), but the resulting maximum is incorrect')).ecf, false);
  assert.equal(F2.statusContradiction(st('✓ ECF: correct, but the final answer is wrong')).ecf, false);
  assert.equal(F2.statusContradiction(st('✓ Correct working from your earlier value, but the value from step 2 is wrong')).ecf, true);
  assert.equal(F2.statusContradiction(st('✓ ECF: the maximum follows correctly, although the previous corner point was wrong')).ecf, true);
  assert.equal(F2.statusContradiction(st('✓ Correct corner points and Z values')), null);
});
