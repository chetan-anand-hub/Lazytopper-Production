'use strict';
// C12-GRADER-RULES-2 · independent review of #2083 (12 Dec 2026). Principle: when a signal is ambiguous, leave the model's marks and flag —
// a false penalty on correct work is worse than a missed deduction. Each case below was a false penalty / false restore / false mismatch
// at 06f7ca38 (adversarial scripts adv.cjs, adv2.cjs, verifyAdv.cjs); Class 10 is the control (never changed).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./postprocess.cjs');
const V = require('./verify.cjs');

const clone = (o) => JSON.parse(JSON.stringify(o));
const step = (n, avail, got, status, ann, x = {}) => ({ stepNumber: n, marksAvailable: avail, marksAwarded: got, marksDeducted: Math.max(0, avail - got), status, teacherAnnotation: ann,
  description: x.description || ('Step ' + n), studentWork: x.studentWork || ('working ' + n + ' = ' + (n * 3)), mistakeType: x.mistakeType || null, correctedWorking: x.correctedWorking || null, part: x.part || null, isDeparture: false, isReturn: false });
const Q = (marks, finalAnswer, questionText) => ({ qNumber: 7, marks, questionText: questionText || 'Class 12 question text for testing purposes', finalAnswer: finalAnswer || null, solutionSteps: null, examClass: 12 });
const grade = (q, steps, x = {}) => {
  const raw = { qNumber: 7, addressesQuestion: 'yes', finalAnswerCorrect: x.fac === undefined ? true : x.fac, studentFinalAnswer: x.sfa || '', teacherNote: 'note', annotatedSteps: steps };
  const q10 = { ...q }; delete q10.examClass;
  return { c12: P.normaliseQuestionResult(q, clone(raw), { acceptsV2: true }), c10: P.normaliseQuestionResult(q10, clone(raw), { acceptsV2: true }), model: steps.reduce((a, s) => a + s.marksAwarded, 0) };
};
const tick = (ann) => [step(1, 1, 1, 'correct', '✓ Correct set-up'), step(2, 2, 2, 'correct', ann), step(3, 1, 1, 'correct', '✓ Correct final answer')];
const cross = (ann) => [step(1, 1, 1, 'correct', '✓ Correct set-up'), step(2, 2, 0, 'incorrect', ann), step(3, 1, 1, 'correct', '✓ Correct final answer')];

test('review 1: a ✓ step is never zeroed for a topical error word — only flagged (marks kept)', () => {
  for (const ann of ['✓ Correctly differentiated; no arithmetic errors', '✓ Correct; the student rightly rejects the incorrect root x = −2 as it is negative',
    '✓ Correctly shows the given statement is wrong with a counter-example', '✓ Correctly identified that assertion R is incorrect', '✓ Correctly computed the standard error s/√n = 2',
    '✓ Correct normal equations minimising the sum of squared errors', '✓ Correct; a copying slip was crossed out and fixed by the student', '✓ Correct conclusion; the probability of a Type I error is 0.05',
    '✓ Correct: avoided the error of dividing by zero', '✓ Correctly found the percentage error in the area as 2%', '✓ Correct; the invalid case x = 0 is correctly excluded from the domain', '✓ Correct, with no mistakes',
    '✓ Correctly approximated the error using differentials: dy = 0.06', '✓ Correct - unlike the common incorrect sign, the student used −', '✓ Correct; the earlier sign error does not affect this step',
    '✓ Correctly rejected the extraneous root since log is invalid for x < 0', '✓ Correct, H₀ rejected; the error probability is within 5%', '✓ Correct; error of 0.5 is within tolerance',
    '✓ Correct: the given claim is false, shown correctly', '✓ Correctly concluded the function is not continuous (the mistake in the claim identified)']) {
    const r = grade(Q(4), tick(ann));
    assert.equal(r.c12.marksAwarded, 4, ann);
    assert.notEqual(r.c12.annotatedSteps[1].statusContradiction, 'downgraded', ann);
    assert.equal(r.c10.marksAwarded, 4);
  }
});

test('review 1 (re-review of #2101): an explicit verdict downgrades a ✓ step only with a SECOND signal; without one it is flagged', () => {
  // opens with the verdict on the step itself
  for (const ann of ['✓ Incorrect final values due to solving AX = B instead of A^T X = B', '✓ Wrong value of t: 2.1']) {
    const r = grade(Q(4), tick(ann));
    assert.equal(r.c12.annotatedSteps[1].statusContradiction, 'downgraded', ann);
    assert.equal(r.c12.annotatedSteps[1].marksAwarded, 0, ann);
    assert.equal(r.c10.annotatedSteps[1].marksAwarded, 2, 'Class 10 unchanged');
  }
  const noSignal = ['✓ Calculated from wrong matrix formula', '✓ Correct method, but the answer is wrong', '✓ Sign error in expanding the determinant', '✓ The value obtained is wrong',
    '✓ Did not write A⁻¹ explicitly, and used incorrect adj A', '✓ Explained, but made an error', '✓ Z evaluated correctly for listed points (ECF), but the resulting maximum is incorrect',
    '✓ Wrong options eliminated correctly; correct option (b) chosen', '✓ Correctly found the probability that the result is incorrect given a positive test, 0.32'];
  for (const ann of noSignal) {
    const r = grade(Q(4), tick(ann));
    assert.equal(r.c12.annotatedSteps[1].marksAwarded, 2, ann);
    assert.equal(r.c12.annotatedSteps[1].statusContradiction, 'comment-says-wrong', ann);
  }
  // the same comments WITH a second signal: a mistake type, a correction, or (answer step) the model's finalAnswerCorrect: false
  for (const ann of noSignal.slice(0, 7)) {
    const typed = tick(ann); typed[1].mistakeType = 'calculation';
    assert.equal(grade(Q(4), typed).c12.annotatedSteps[1].marksAwarded, 0, 'typed: ' + ann);
    const corr = tick(ann); corr[1].correctedWorking = 'x = 0';
    assert.equal(grade(Q(4), corr).c12.annotatedSteps[1].statusContradiction, 'downgraded', 'corrected: ' + ann);
    const last = [step(1, 1, 1, 'correct', '✓ Correct set-up'), step(2, 2, 2, 'correct', ann)];
    assert.equal(grade(Q(3), last, { fac: false }).c12.annotatedSteps[1].marksAwarded, 0, 'answer step, finalAnswerCorrect false: ' + ann);
  }
});

test('review 2: a × whose comment states a CORRECTION is never restored; an unambiguous judgement is', () => {
  for (const ann of ['× The correct value here is 12', '× Correct expression would be P(A|B) = 3/7', '× The correct integrating factor is e^{2x}', '× The right formula is (n−1) in the denominator',
    '× A complete justification is required here', '× Correct answer: x = 3', '× Correct value should be 4', '× Correct method']) {
    const r = grade(Q(4), cross(ann));
    assert.equal(r.c12.marksAwarded, 2, ann);
    assert.equal(r.c12.annotatedSteps[1].marksAwarded, 0, ann);
  }
  for (const ann of ['× Correctly copied the given data', '× Correctly stated the formula only']) {
    assert.equal(grade(Q(4), cross(ann)).c12.marksAwarded, 2, ann + ' (a sub-action, not the step\'s result)');
  }
  for (const ann of ['× Correct.', '× Correctly shown', '× Valid', '× Clearly explained the sign error and gave the correct answer', '× Correctly found the trend values.']) {
    const r = grade(Q(4), cross(ann));
    assert.equal(r.c12.annotatedSteps[1].statusContradiction, 'restored', ann);
    assert.equal(r.c12.marksAwarded, 4, ann);
    assert.equal(r.c10.marksAwarded, 2, 'Class 10 unchanged');
  }
});

test('review 3: an omission typed "conceptual" (a statement not written) is not a wrong set-up — the correct later steps keep their marks', () => {
  const r = grade(Q(6, 'x = 1, y = 2, z = 3'), [
    step(1, 1, 0, 'incorrect', '× Did not state that A⁻¹ exists since |A| ≠ 0', { mistakeType: 'conceptual', description: 'Existence of inverse' }),
    step(2, 2, 2, 'correct', '✓ Correct cofactors and adj A'),
    step(3, 1, 1, 'correct', '✓ A⁻¹ correctly found using your adj A'),
    step(4, 2, 2, 'correct', '✓ Correct values obtained from your A⁻¹', { studentWork: 'x = 1, y = 2, z = 3' })], { sfa: 'x = 1, y = 2, z = 3' });
  assert.equal(r.c12.marksAwarded, 5);
  for (const ann of ['× Reason missing', '× No justification given for |A| ≠ 0', '× Statement that A⁻¹ exists is missing', '× Forgot to state the condition']) {
    const o = grade(Q(3), [step(1, 1, 0, 'incorrect', ann, { mistakeType: 'conceptual' }), step(2, 2, 2, 'correct', '✓ Correct values from your set-up (ECF)')]);
    assert.equal(o.c12.marksAwarded, 2, ann);
  }
});

test('review 4: a later part using a "show that" / given result of an earlier part is never zeroed', () => {
  const steps = [step(1, 1, 0, 'incorrect', '× Wrong reason given for the identity', { part: '(i)', mistakeType: 'conceptual' }), step(2, 1, 1, 'correct', '✓ Result shown', { part: '(i)' }),
    step(3, 3, 3, 'correct', '✓ Correct, using the result of part (i)', { part: '(ii)' })];
  assert.equal(grade(Q(5, null, '(i) Show that sin 2x = 2 sin x cos x. (ii) Hence evaluate the integral.'), clone(steps)).c12.marksAwarded, 4);
  steps[2].teacherAnnotation = '✓ Correct, using the result of part (i) as given in the question';
  assert.equal(grade(Q(5), steps).c12.marksAwarded, 4);
});

test('review 5: a comment that names the technique only to say it was RIGHT keeps "calculation" and its ECF; a Z evaluation slip is not a wrong region', () => {
  const d1 = grade(Q(5, 'dy/dx = 12'), [
    step(1, 2, 1.5, 'partial', '½ Chain rule applied correctly, but 2·3 written as 5', { mistakeType: 'calculation' }),
    step(2, 2, 2, 'correct', '✓ Correct simplification, follows from your earlier value'),
    step(3, 1, 1, 'correct', '✓ Final answer follows from your value', { studentWork: 'dy/dx = 10' })], { sfa: 'dy/dx = 10', fac: false });
  assert.equal(d1.c12.annotatedSteps[0].mistakeType, 'calculation');
  assert.equal(d1.c12.marksAwarded, 4.5);
  const d2 = grade(Q(5, 'Max Z = 30 at (2, 4)'), [
    step(1, 2, 2, 'correct', '✓ Correct constraints and feasible region'),
    step(2, 2, 1.5, 'partial', '½ Corner point (2, 4) evaluated wrongly in Z: 22 instead of 30', { mistakeType: 'calculation' }),
    step(3, 1, 1, 'correct', '✓ Maximum correctly chosen from your table (ECF)', { studentWork: 'Max Z = 26 at (6, 0)' })], { sfa: 'Max Z = 26 at (6, 0)', fac: false });
  assert.equal(d2.c12.annotatedSteps[1].mistakeType, 'calculation');
  assert.equal(d2.c12.marksAwarded, 4.5);
});

test('review 6: a verification step after an UNRELATED wrong step keeps its marks; one verifying the carried wrong values does not', () => {
  const e1 = grade(Q(5), [step(1, 1, 0, 'incorrect', '× Wrong formula for the area element', { mistakeType: 'conceptual' }), step(2, 3, 3, 'correct', '✓ Correct solution of the second region'),
    step(3, 1, 1, 'correct', '✓ Verified the intersection points correctly')]);
  assert.equal(e1.c12.marksAwarded, 4);
  const e2 = grade(Q(4), [step(1, 1, 0, 'incorrect', '× The system is AᵀX = B, not AX = B', { mistakeType: 'conceptual' }), step(2, 2, 2, 'correct', '✓ Product worked from the student\'s set-up (ECF)'),
    step(3, 1, 1, 'correct', '✓ Verification by substitution', { description: 'Checking the values' })]);
  assert.deepEqual(e2.c12.annotatedSteps.map((s) => s.marksAwarded), [0, 0, 0]);
});

test('review 7: named values read a percent or a unit with the value; swapped coordinates, dy/dx and scaled bare values are caught', () => {
  const C = { examClass: 12 };
  // re-review of #2101: proportional forms of 3+ values or of a, b, c, d, l, m, n (incl. all signs flipped) are skip; lakh / crore;
  // years <-> months only when both sides name the unit
  for (const [a, b] of [['a = 2, b = 4, c = 6', 'a = 1, b = 2, c = 3'], ['l = 2, m = 4, n = 6', 'l = 1, m = 2, n = 3'], ['a = −1, b = −2, c = −3', 'a = 1, b = 2, c = 3'],
    ['a = 4, b = −2, c = 6, d = 10', 'a = 2, b = −1, c = 3, d = 5'], ['n = 5 years', 'n = 60']])
    assert.equal(V.compareFinalAnswer(a, b, C), 'skip', JSON.stringify([a, b]));
  for (const [a, b] of [['x = 1.5 lakh', 'x = 150000'], ['n = 5 years', 'n = 60 months'], ['x = 2 crore', 'x = 20000000']]) assert.equal(V.compareFinalAnswer(a, b, C), 'match', JSON.stringify([a, b]));
  assert.equal(V.compareFinalAnswer('n = 4 years', 'n = 60 months', C), 'mismatch');
  for (const [a, b] of [['i = 1%, n = 60', 'i = 0.01, n = 60'], ['r = 8% p.a.', 'r = 0.08'], ['x = 2.5 km', 'x = 2500 m'], ['P = 2,000', 'P = 2000'], ['A = 1,10,000', 'A = 110000']])
    assert.notEqual(V.compareFinalAnswer(a, b, C), 'mismatch', JSON.stringify([a, b]));
  assert.equal(V.compareFinalAnswer('x = 2.5 km', 'x = 2500 m', C), 'match');
  for (const [a, b] of [['x = 3 km', 'x = 2500 m'], ['x = 4, y = 6', 'x = 2, y = 3'], ['x = 20, y = 30', 'x = 2, y = 3'], ['dy/dx = 10 at x = 2', 'dy/dx = 12'],
    ['Z = 2300 at x = 40, y = 50', 'Max Z = 2300 at x = 50, y = 40'], ['x = 24, y = 44, z = −77', 'x = 0, y = −5, z = −3']])
    assert.equal(V.compareFinalAnswer(a, b, C), 'mismatch', JSON.stringify([a, b]));
  for (const [a, b] of [['minimum at x = 1, f = 3; maximum at x = −1', 'minimum at x = 1'], ['x = 3 or x = −2; x = −2 rejected as x > 0 ... hence x = 3', 'x = 3'], ['dy/dx = 12 at x = 2', 'dy/dx = 12']])
    assert.notEqual(V.compareFinalAnswer(a, b, C), 'mismatch', JSON.stringify([a, b]));
  assert.equal(V.compareFinalAnswer('x = 24, y = 44, z = −77', 'x = 0, y = −5, z = −3'), V.compareFinalAnswer('x = 24, y = 44, z = −77', 'x = 0, y = −5, z = −3', {}), 'Class 10 path is the base comparison');
});

test('re-review of #2101 (adv3): statistics / probability / finance comments where "wrong / incorrect / invalid" is the subject keep their marks', () => {
  for (const ann of ['✓ Correct conclusion in context: the claimed mean value is incorrect at the 5% level', '✓ Correctly rejects the incorrect flat-rate method and uses the reducing balance formula',
    '✓ Correct sinking fund deposit; the incorrect values in the question\'s table were not used', '✓ Correctly found the probability that the result is incorrect given a positive test, 0.32',
    '✓ Correct expected score: 3 correct and 2 wrong answers give 3(4) − 2(1) = 10', '✓ Correctly uses the incorrect-answer probability 3/4 in the distribution',
    '✓ Correctly picked the wrong envelopes case count as 2 for the derangement', '✓ Wrong options eliminated correctly; correct option (b) chosen',
    '✓ Correctly shows the system is inconsistent since |A| = 0 and (adj A)B ≠ 0; the claimed solution is invalid', '✓ Correct: H₀ is rejected, so the manufacturer\'s claim is wrong']) {
    assert.equal(grade(Q(4), tick(ann)).c12.marksAwarded, 4, ann);
  }
});

/* ── Owner, 12 Dec 18:55 IST: "MCQs are always given either 1 or 0, even if a student has written steps for it — as per CBSE" (GRADER-HALFMARK-1
   R1). Every Class 12 post-processing rule lives inside normaliseQuestionResult's `if (!questionIsObjective)` block, so it never runs on an
   objective question (bank MCQ / Assertion-Reason / section A, a 1-mark q.objective, an uploaded MCQ upgraded by uploadedMcqPicked) — the
   question's mark there is clampObjectiveResult's verdict. For a whole 1-mark NON-objective question the Class 12 rules run BEFORE the
   6b snap (snapOneMarkQuestion), so the snap has the last word: 0 or 1. A 1-mark PART of a longer question still shares (½). ────────── */
const mcq = (format, extra = {}) => ({ qNumber: 7, marks: 1, format, section: 'A', questionText: 'Class 12 objective question text for testing', options: ['(a) 1', '(b) 2', '(c) 3', '(d) 4'], answer: '(b)', examClass: 12, ...extra });
// Class 12 triggers in the working: an explicit verdict with a correction (downgrade), a wrong set-up with an ECF step after it,
// a × with a full positive comment (restore), a wrong technique typed "calculation" (retype)
const busyWorking = (pick, workStatus) => [
  step(1, 0.5, workStatus === 'correct' ? 0.5 : 0, workStatus, workStatus === 'correct' ? '✓ Incorrect working: the integral is wrong' : '× Wrong formula for the area element',
    { mistakeType: workStatus === 'correct' ? null : 'conceptual', correctedWorking: workStatus === 'correct' ? '∫ = 2' : null, studentWork: '∫ x dx = x' }),
  step(2, 0.25, 0, 'incorrect', '× Correct', { studentWork: 'so the value is 2' }),
  step(3, 0.25, 0.25, 'correct', '✓ Option worked from your earlier value (ECF)', { studentWork: pick }),
];

test('owner 18:55: a Class 12 MCQ / Assertion-Reason is 1 or 0 on the option alone, whatever the Class 12 rules would do to its steps', () => {
  for (const fmt of ['MCQ', 'Assertion-Reason']) {
    const right = grade(mcq(fmt), busyWorking('(b)', 'incorrect'), { fac: true, sfa: '(b)' });
    assert.equal(right.c12.marksAwarded, 1, fmt + ': correct option + wrong written steps -> full');
    assert.equal(right.c10.marksAwarded, 1);
    const wrong = grade(mcq(fmt), busyWorking('(c)', 'correct'), { fac: false, sfa: '(c)' });
    assert.equal(wrong.c12.marksAwarded, 0, fmt + ': wrong option + perfect steps -> 0');
    for (const o of [right.c12, wrong.c12]) {
      assert.ok(o.annotatedSteps.every((s) => !s.statusContradiction), 'no Class 12 step rule ran on an objective question');
      assert.ok(o.annotatedSteps.every((s) => !/Uses the wrong set-up|Built on the wrong result/.test(s.teacherAnnotation)));
    }
  }
  // a q.objective 1-mark question (uploaded paper) is objective too
  const flagged = grade({ ...mcq('VSA'), section: 'B', objective: true }, busyWorking('(b)', 'incorrect'), { fac: true, sfa: '(b)' });
  assert.equal(flagged.c12.marksAwarded, 1);
});

test('owner 18:55: a whole 1-mark NON-objective Class 12 question is 0 or 1 after every Class 12 rule (the snap runs last); a 1-mark PART still shares ½', () => {
  const one = (steps, x) => grade({ ...Q(1, 'x = 2'), format: 'VSA', section: 'B' }, steps, x);
  const cases = [
    [step(1, 0.5, 0.5, 'correct', '✓ Correct set-up'), step(2, 0.5, 0.5, 'correct', '✓ Incorrect final value', { studentWork: 'x = 3', correctedWorking: 'x = 2' })],
    [step(1, 0.5, 0, 'incorrect', '× Wrong formula used', { mistakeType: 'conceptual' }), step(2, 0.5, 0.5, 'correct', '✓ Worked from your set-up (ECF)', { studentWork: 'x = 2' })],
    [step(1, 0.5, 0.5, 'correct', '✓ Correct set-up'), step(2, 0.5, 0, 'incorrect', '× Correctly found', { studentWork: 'x = 2' })],
    [step(1, 0.5, 0, 'incorrect', '× Missed division by the coefficient of t when integrating', { mistakeType: 'calculation' }), step(2, 0.5, 0.5, 'correct', '✓ From your result (ECF)', { studentWork: 'x = 2' })],
  ];
  for (const st of cases) {
    const o = one(st, { sfa: st[st.length - 1].studentWork });
    assert.ok(o.c12.marksAwarded === 0 || o.c12.marksAwarded === 1, 'whole 1-mark question: ' + o.c12.marksAwarded);
  }
  // a case study whose part (ii) is worth 1 mark: the part shares — ½ stands (R1 is for a WHOLE 1-mark question)
  const cs = grade(Q(4), [step(1, 1, 1, 'correct', '✓ Part (i) correct', { part: '(i)' }), step(2, 1, 1, 'correct', '✓ Part (ii) correct', { part: '(ii)' }),
    step(3, 1, 0.5, 'partial', '½ Part (iii): 3 × 4 written as 11 in the last line', { part: '(iii)', mistakeType: 'calculation' }), step(4, 1, 1, 'correct', '✓ Part (iv) correct', { part: '(iv)' })]);
  assert.equal(cs.c12.marksAwarded, 3.5);
});

test('third review of #2101 (Note A): finalAnswerCorrect: false backs a downgrade only when the key does not MATCH; a key mismatch backs it by itself', () => {
  const last = (ann, work) => [step(1, 1, 1, 'correct', '✓ Correct set-up'), step(2, 3, 3, 'correct', ann, { studentWork: work })];
  const ann = '✓ Correct conclusion; the claimed value is wrong';
  // key matches: the model's false is not a second signal — marks kept, flagged (the separate pre-existing ½ cap on a false verdict is not this rule)
  const m = grade(Q(4, 'P = 0.4'), last(ann, 'P = 0.4'), { fac: false, sfa: 'P = 0.4' });
  assert.equal(m.c12.annotatedSteps[1].statusContradiction, 'comment-says-wrong');
  assert.ok(m.c12.annotatedSteps[1].marksAwarded > 0);
  // key mismatch: a second signal even when the model said true
  const x = grade(Q(4, 'P = 0.4'), last(ann, 'P = 0.7'), { fac: true, sfa: 'P = 0.7' });
  assert.equal(x.c12.annotatedSteps[1].statusContradiction, 'downgraded');
  // no key: the model's false is the signal
  const n = grade(Q(4), last(ann, 'P = 0.4'), { fac: false, sfa: 'P = 0.4' });
  assert.equal(n.c12.annotatedSteps[1].statusContradiction, 'downgraded');
});
