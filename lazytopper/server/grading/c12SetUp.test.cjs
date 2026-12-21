'use strict';
// C12-GRADER-RULES-1 · owner rulings 12 Dec 2026 (Class 12 only): a wrong set-up earns nothing for the later steps that use it, a check
// applied to a carried wrong value earns nothing, no ✓ beside a comment that says the work is wrong, and a wrong final answer from a
// wrong method does not lose only ½. Includes the offline replay of live eval r9 Q4 (2.5 / 3.5 / 4 against ~2).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const P = require('./postprocess.cjs');
const F = require('./c12Format.cjs');
const { compareFinalAnswer } = require('./verify.cjs');

const FX = require(path.join(__dirname, 'c12Replay.r9-q4.fixture.json'));
const clone = (o) => JSON.parse(JSON.stringify(o));
const run = (q, raw, ec) => P.normaliseQuestionResult({ ...q, ...(ec ? { examClass: ec } : {}) }, clone(raw), { acceptsV2: true });
const sum = (out, k) => out.annotatedSteps.reduce((a, s) => a + (Number(s[k]) || 0), 0);

test('replay r9 Q4: all three recorded runs land in the expected range 1.5–2.5 (was 2.5 / 3.5 / 4)', () => {
  const got = FX.runs.map((r) => run(FX.question, r.raw, 12));
  assert.deepEqual(FX.runs.map((r) => r.recordedAwarded), [2.5, 3.5, 4]);
  for (const out of got) {
    assert.ok(out.marksAwarded >= FX.expected.range[0] && out.marksAwarded <= FX.expected.range[1], 'awarded ' + out.marksAwarded);
    assert.equal(sum(out, 'marksAwarded'), out.marksAwarded, 'steps sum to the mark');
    const last = out.annotatedSteps[out.annotatedSteps.length - 1];
    assert.equal(last.marksAwarded, 0, 'the x, y, z step from the wrong set-up earns nothing');
    assert.ok(!/^\s*[✓✔]/.test(last.teacherAnnotation), 'no ✓ on a step with no marks');
    const lostByType = Object.values(out.marksLostByType || {}).reduce((a, b) => a + b, 0);
    assert.equal(Math.round(lostByType * 2) / 2, 5 - out.marksAwarded, 'loss ledger sums');
  }
  const spread = Math.max(...got.map((o) => o.marksAwarded)) - Math.min(...got.map((o) => o.marksAwarded));
  assert.ok(spread <= 0.5, 'spread ' + spread);
});

test('replay r9 Q4: the solving step is zeroed even when its comment says nothing wrong (the key comparison carries it)', () => {
  for (const r of FX.runs) {
    const raw = clone(r.raw);
    const last = raw.annotatedSteps[raw.annotatedSteps.length - 1];
    Object.assign(last, { status: 'correct', marksAwarded: last.marksAvailable, marksDeducted: 0, mistakeType: null, teacherAnnotation: '✓ Correct matrix multiplication' });
    raw.finalAnswerCorrect = null;
    const out = run(FX.question, raw, 12);
    const o = out.annotatedSteps[out.annotatedSteps.length - 1];
    assert.equal(o.marksAwarded, 0);
    assert.match(o.teacherAnnotation, /^× Uses the wrong set-up from step \d/);
    assert.ok(out.marksAwarded <= 2.5, 'awarded ' + out.marksAwarded);
  }
});

test('Class 12 key comparison reads named values (x = …, y = …) when the key has more numbers than the numeric read takes', () => {
  const key = FX.question.finalAnswer;
  assert.equal(compareFinalAnswer('x = 24, y = 44, z = −77', key, { examClass: 12 }), 'mismatch');
  assert.equal(compareFinalAnswer('x = 24\ny = 44\nz = -77', key, { examClass: 12 }), 'mismatch');
  assert.equal(compareFinalAnswer('x = 0, y = -5, z = -3', key, { examClass: 12 }), 'match');
  assert.equal(compareFinalAnswer('x = 0, y = -5', key, { examClass: 12 }), 'skip', 'a variable missing: no verdict');
  assert.equal(compareFinalAnswer('X = [24, 44, -77]', key, { examClass: 12 }), 'skip', 'unnamed values: no verdict');
  assert.equal(compareFinalAnswer('x = 2y + 1, y = -5, z = -3', key, { examClass: 12 }), 'skip', 'an expression: no verdict');
  assert.equal(compareFinalAnswer('x = 0.5, y = 2', 'x = \\frac{1}{2}, y = 2', { examClass: 12 }), 'match');
  // Class 10 unchanged
  assert.equal(compareFinalAnswer('x = 24, y = 44, z = −77', key), 'skip');
  assert.equal(compareFinalAnswer('x = 24, y = 44, z = −77', key, {}), 'skip');
});

test('Class 12 status contradiction: a ✓ whose comment says the work is wrong is caught (positive phrases)', () => {
  const sc = (a) => F.statusContradiction({ status: 'correct', marksAwarded: 1, teacherAnnotation: a });
  for (const a of [
    '✓ Calculated from wrong matrix formula, with an additional arithmetic slip (-14-8-20 = -42, not -44)',
    '✓ Solved using the incorrect method',
    '✓ Used the wrong formula for the area',
    '✓ Integrated over an invalid region',
    '✓ Worked correctly from the wrong system you set up',
    '✓ Final values follow from a flawed set-up',
    '✓ Arithmetic slip in the last line',
  ]) {
    const c = sc(a);
    assert.ok(c && c.verdict && !c.ecf, a);
  }
  assert.ok(sc('✓ Calculated from wrong matrix formula').setUp, 'a wrong set-up is not an ECF tick');
});

test('Class 12 status contradiction: genuine ticks are not caught (negative phrases)', () => {
  const sc = (a) => F.statusContradiction({ status: 'correct', marksAwarded: 1, teacherAnnotation: a });
  for (const a of [
    '✓ Correctly corrected the wrong sign from the previous line',
    '✓ Spotted the error in line 2 and fixed it',
    '✓ Identified the mistake and rectified it',
    '✓ Correctly identified that the system is AᵀX = B, avoiding the common wrong set-up',
    '✓ No error in the matrix product',
    '✓ Correct',
  ]) assert.equal(sc(a), null, a);
  // a genuine ECF tick from a wrong VALUE stays an ECF tick (flagged, marks kept)
  const ecf = sc('✓ Correct working from your wrong value of |A| (ECF)');
  assert.ok(ecf && ecf.ecf && !ecf.setUp);
});

const st = (n, av, aw, status, ann, extra = {}) => ({ stepNumber: n, description: 'd' + n, studentWork: 'w' + n, status, marksAvailable: av, marksAwarded: aw, marksDeducted: Math.max(0, av - aw), teacherAnnotation: ann, mistakeType: null, correctedWorking: null, ...extra });
const Q = (marks, finalAnswer) => ({ qNumber: 1, marks, questionText: 'Solve the system using matrices.', textAnswer: 'typed', ...(finalAnswer ? { finalAnswer } : {}) });

test('Class 12: after a wrong set-up, a later ECF-ticked step earns 0, charged once on the set-up; an independent statement step keeps its mark', () => {
  const raw = { qNumber: 1, addressesQuestion: 'yes', teacherNote: 'n', annotatedSteps: [
    st(1, 1, 1, 'correct', '✓ |A| found'),
    st(2, 1, 0, 'incorrect', '× The system is AᵀX = B, not AX = B', { mistakeType: 'conceptual' }),
    st(3, 1, 1, 'correct', '✓ Product worked correctly from the student\'s set-up (ECF)'),
    st(4, 1, 1, 'correct', '✓ Verification by substitution', { description: 'Checking the values' }),
    st(5, 0.5, 0.5, 'correct', '✓ States that A is non-singular', { description: 'Statement that A⁻¹ exists' }),
  ] };
  const o12 = run(Q(4.5), raw, 12);
  assert.deepEqual(o12.annotatedSteps.map((s) => s.marksAwarded), [1, 0, 0, 0, 0.5]);
  assert.equal(o12.marksAwarded, 1.5);
  assert.equal(o12.annotatedSteps[1].marksDeducted, 3, 'charged once, on the set-up step');
  assert.equal(o12.annotatedSteps[2].marksDeducted, 0);
  assert.equal(o12.marksLostByType.conceptual, 3);
  const o10 = run(Q(4.5), raw, null);
  assert.deepEqual(o10.annotatedSteps.map((s) => s.marksAwarded), [1, 0, 1, 1, 0.5], 'Class 10 unchanged');
});

test('Class 12: a step after a wrong set-up with no dependency signal keeps its marks (no blanket zeroing)', () => {
  const raw = { qNumber: 1, addressesQuestion: 'yes', teacherNote: 'n', annotatedSteps: [
    st(1, 1, 0, 'incorrect', '× Wrong formula for the area', { mistakeType: 'conceptual' }),
    st(2, 1, 1, 'correct', '✓ Correct sketch of the region'),
    st(3, 1, 1, 'correct', '✓ Correct intersection points'),
  ] };
  assert.deepEqual(run(Q(3), raw, 12).annotatedSteps.map((s) => s.marksAwarded), [0, 1, 1]);
});

test('Class 12: copied / performed slips still carry forward (ECF) — no set-up error, the later untyped step is restored', () => {
  const raw = { qNumber: 1, addressesQuestion: 'yes', teacherNote: 'n', annotatedSteps: [
    st(1, 1, 0.5, 'partial', '½ 3 × 4 written as 11', { mistakeType: 'calculation' }),
    st(2, 2, 1, 'partial', '½ solved from the value above'),
  ] };
  assert.equal(run(Q(3), raw, 12).annotatedSteps[1].marksAwarded, 2);
});

test('Class 12 (ruling 3): a check step applied to a carried wrong value is not restored by follow-through', () => {
  const raw = { qNumber: 1, addressesQuestion: 'yes', teacherNote: 'n', annotatedSteps: [
    st(1, 1, 0.5, 'partial', '½ 3 × 4 written as 11', { mistakeType: 'calculation' }),
    st(2, 1, 0, 'incorrect', '× the values do not satisfy the equations', { description: 'Verification of the solution' }),
  ] };
  assert.equal(run(Q(2), raw, 12).annotatedSteps[1].marksAwarded, 0);
  // SYNC-TRUNK-2: Class 10 now follows trunk's GRADER-SETUP-B-1 B3 (#2089) — a verification step on a carried wrong value is not
  // restored either; GRADER_SETUP_B_DISABLED=1 (read per grade) restores Class 10's previous ECF restore exactly.
  assert.equal(run(Q(2), raw, null).annotatedSteps[1].marksAwarded, 0, 'Class 10: trunk SETUP-B B3');
  const prev = process.env.GRADER_SETUP_B_DISABLED;
  process.env.GRADER_SETUP_B_DISABLED = '1';
  try {
    assert.equal(run(Q(2), raw, null).annotatedSteps[1].marksAwarded, 1, 'Class 10 with SETUP-B off: ECF restores, as before');
  } finally {
    if (prev === undefined) delete process.env.GRADER_SETUP_B_DISABLED; else process.env.GRADER_SETUP_B_DISABLED = prev;
  }
});

test('Class 12 final-answer guard: without a set-up error, a full-mark answer step whose values the key rejects loses ½; an earlier value slip (ECF) keeps it', () => {
  const key = 'x = 1, y = 2, z = 3';
  const mk = (slip) => ({ qNumber: 1, addressesQuestion: 'yes', teacherNote: 'n', studentFinalAnswer: 'x = 1, y = 2, z = 4', annotatedSteps: [
    slip ? st(1, 2, 1.5, 'partial', '½ a cofactor sign slip', { mistakeType: 'calculation' }) : st(1, 2, 2, 'correct', '✓ adj A correct'),
    st(2, 1.5, 1.5, 'correct', '✓ x, y, z found', { studentWork: 'x = 1, y = 2, z = 4' }),
  ] });
  const a = run(Q(3.5, key), mk(false), 12);
  assert.equal(a.annotatedSteps[1].marksAwarded, 1);
  assert.match(a.annotatedSteps[1].teacherAnnotation, /^½ Your final values do not match/);
  assert.equal(run(Q(3.5, key), mk(true), 12).annotatedSteps[1].marksAwarded, 1.5, 'ECF from a performed slip keeps the answer step');
  const c10 = run(Q(3.5, key), mk(false), null);
  assert.equal(c10.annotatedSteps[1].marksAwarded, 1.5, 'Class 10 unchanged');
});

/* ── PHYS-GRADER-2 (golden eval 21 Dec 2026, cases 19 and 20): a separate worded point after a wrong set-up ─────────────────────── */
const PHYS_Q = { qNumber: 1, marks: 2, section: 'B', questionText: 'Give the magnitude and direction of B at a point 2.5 m east of the wire.', finalAnswer: '4 × 10⁻⁶ T, vertically upward',
  solutionSteps: ['[1 mark] B = μ₀I/(2πr) = 4 × 10⁻⁶ T.', '[1 mark] By the right-hand rule the field is vertically upward.'] };
const twoSteps = (second) => ({ status: 'partial', marksAwarded: 1, marksAvailable: 2, studentFinalAnswer: '', finalAnswerCorrect: false, annotatedSteps: [
  { stepNumber: 1, description: 'Formula and calculation for the magnitude', studentWork: 'B = μ₀I/(2πr²) = 1.6 × 10⁻⁶ T', status: 'incorrect', marksAvailable: 1, marksAwarded: 0, marksDeducted: 1,
    mistakeType: 'conceptual', teacherAnnotation: '× Incorrect formula: the field varies inversely with r, not r²' },
  { stepNumber: 2, description: 'Direction of the field', studentWork: 'By the right-hand thumb rule the field is vertically upward.', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0,
    mistakeType: null, teacherAnnotation: '✓ Correct direction', ...second }] });
const last2 = (o) => o.annotatedSteps[o.annotatedSteps.length - 1];

test('PHYS-GRADER-2: Physics and Chemistry keep a correct separate worded point after a wrong set-up; the set-up step still earns nothing', () => {
  for (const examSubject of ['physics', 'chemistry']) {
    const o = run({ ...PHYS_Q, examSubject }, twoSteps({}), 12);
    assert.equal(o.marksAwarded, 1, examSubject);
    assert.equal(o.annotatedSteps[0].marksAwarded, 0);
    assert.equal(last2(o).marksAwarded, 1);
    assert.doesNotMatch(last2(o).teacherAnnotation, /Uses the wrong set-up/);
  }
});

test('PHYS-GRADER-2: the last step is still zeroed when it holds a value or an equation, says it depends on the set-up, or is not a full correct point', () => {
  const physics = { ...PHYS_Q, examSubject: 'physics' };
  for (const [name, second] of Object.entries({
    value: { studentWork: 'The field is 1.6 × 10⁻⁶ T, vertically upward.' },
    equation: { studentWork: 'So F = BIl acts upward.' },
    dependsComment: { teacherAnnotation: '✓ Follows from your earlier value' },
    partial: { status: 'partial', marksAwarded: 0.5 },
    gluedUnit: { studentWork: 'The image is 11cm behind the mirror.' },
    hence: { studentWork: 'Hence the reaction is spontaneous.' },
    so: { studentWork: 'So the force becomes one fourth.' },
    since: { studentWork: 'Since v is positive, the image is virtual.' },
    fromMyValue: { studentWork: 'From my value of v the image is virtual.' },
  })) {
    const o = run(physics, twoSteps(second), 12);
    assert.equal(last2(o).marksAwarded, 0, name);
    assert.match(last2(o).teacherAnnotation, /Uses the wrong set-up from step 1/, name);
  }
});

test('PHYS-GRADER-2: Class 12 Maths (and an unstamped Class 12 paper) is unchanged: the last step of a wrong set-up is zeroed', () => {
  for (const q of [PHYS_Q, { ...PHYS_Q, examSubject: 'maths' }]) {
    const o = run(q, twoSteps({ studentWork: 'Hence the function is increasing.' }), 12);
    assert.equal(last2(o).marksAwarded, 0);
  }
});

test('PHYS-GRADER-2: a worded end after a step already zeroed as dependent is not its own point', () => {
  const raw = twoSteps({});
  raw.annotatedSteps.splice(1, 0, { stepNumber: 2, description: 'Substitution', studentWork: 'B = 1.6 × 10⁻⁶ T', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, mistakeType: null,
    teacherAnnotation: '✓ Follows from your earlier value' });
  Object.assign(raw.annotatedSteps[2], { stepNumber: 3, studentWork: 'The image is real.' });
  const o = run({ ...PHYS_Q, marks: 3, examSubject: 'physics' }, { ...raw, marksAvailable: 3, marksAwarded: 2 }, 12);
  assert.equal(o.marksAwarded, 0);
});

test('PHYS-GRADER-2: an unsigned distance on a fully ticked mirror answer keeps its ½ (P6); a wrong value, a lost mark or another subject does not', () => {
  const q = { qNumber: 1, marks: 2, section: 'B', questionText: 'An object is 27 cm from a concave mirror of focal length 18 cm. Find the image distance.', finalAnswer: 'v = −54 cm', solutionSteps: ['[1 mark] f', '[1 mark] v = −54 cm'] };
  const raw = (v, over = {}) => ({ status: 'correct', marksAwarded: 2, marksAvailable: 2, studentFinalAnswer: v, finalAnswerCorrect: true, ...over, annotatedSteps: [
    { stepNumber: 1, description: 'Formula', studentWork: '1/v + 1/u = 1/f', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, mistakeType: null, teacherAnnotation: '✓ Correct' },
    { stepNumber: 2, description: 'Image distance', studentWork: v, status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, mistakeType: null, teacherAnnotation: '✓ Correct' }] });
  assert.equal(run({ ...q, examSubject: 'physics' }, raw('v = 54 cm'), 12).marksAwarded, 2);
  assert.equal(run({ ...q, examSubject: 'physics' }, raw('v = 45 cm'), 12).marksAwarded, 1.5, 'a wrong value still loses the ½');
  assert.equal(run({ ...q, examSubject: 'physics' }, raw('v = 54 cm', { finalAnswerCorrect: false }), 12).marksAwarded, 1.5, 'the model said wrong');
  assert.equal(run({ ...q, examSubject: 'chemistry' }, raw('v = 54 cm'), 12).marksAwarded, 1.5);
});

test('PHYS-GRADER-2: what counts as a conclusion from the wrong working, and what is its own point', () => {
  const mark = (w) => run({ ...PHYS_Q, examSubject: 'physics' }, twoSteps({ studentWork: w }), 12).marksAwarded;
  const own = mark('The field at each point is perpendicular to the current element.');
  assert.ok(own > 0);
  for (const w of ['ΔG is negative so the reaction is spontaneous.', 'v is positive, so the image is virtual.', 'The negative sign shows the image is real and inverted.',
    'Since the calculated value is negative, it is real.', 'Since image distance is positive, it is virtual.', '∴the image is virtual', 'Ans: Hence the image is virtual.', 'HENCE the image is virtual', 'v comes out to be negative so it is real']) assert.equal(mark(w), 0, w);
  for (const w of ['Electrons diffuse from n side to p side.', 'Current flows from B to A in the loop.', 'The field lines go from N to S outside the magnet.', 'As V increases the depletion layer narrows.',
    'It is so because F is the most electronegative element.', 'Then the compass needle turns to the east.', 'This gives a compact coil.', 'The electron leaves the 3s orbital.', 'Since the charge is positive, the force is outward.']) assert.equal(mark(w), own, w);
});

test('PHYS-GRADER-2: the sign-only rule never covers a ratio, a coordinate or an opposite nature', () => {
  const go = (finalAnswer, said) => run({ qNumber: 1, marks: 2, section: 'B', examSubject: 'physics', questionText: 'Two lenses are placed in contact.', finalAnswer, solutionSteps: ['[1 mark] a', '[1 mark] b'] },
    { status: 'correct', marksAwarded: 2, marksAvailable: 2, studentFinalAnswer: said, finalAnswerCorrect: true, annotatedSteps: ['Lens formula used', said].map((w, i) => (
      { stepNumber: i + 1, description: 'Step', studentWork: w, status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, mistakeType: null, teacherAnnotation: '✓ Correct' })) }, 12).marksAwarded;
  assert.equal(go('v = −30 cm, virtual', 'v = 30 cm, virtual'), 2);
  assert.equal(go('f = −7 cm (concave, focal length 7 cm)', 'f = 7 cm'), 2);
  assert.equal(go('v = −30 cm, virtual', 'v = 30 cm, real'), 1.5);
  assert.equal(go('(50 cm, −1 cm)', '(50 cm, 1 cm)'), 1.5);
});

test('PHYS-GRADER-2: a separate worded point that is right but incomplete keeps the part the model paid; a named fault or a dependence does not', () => {
  const half = (ann, over = {}) => run({ ...PHYS_Q, examSubject: 'physics' }, twoSteps({ studentWork: 'The screen has to be moved farther away.', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: ann, ...over }), 12).marksAwarded;
  assert.equal(half('Correct direction; missing that inside F no screen can catch the image.'), 0.5);
  assert.equal(half('Correctly stated, but you should also mention the case u < f.'), 0.5);
  assert.equal(half('Correct direction but wrong reason; missing the limit.'), 0);
  assert.equal(half('Correct only as it depends on the earlier value; missing the limit.'), 0);
  assert.equal(half('Correct direction; missing the limit.', { mistakeType: 'conceptual' }), 0);
  assert.equal(half('½ awarded.'), 0);
  for (const ann of ['Direction is not correct; missing the reason.', 'Not quite right; the limit is missing.', 'Right idea, but it moves the opposite way; reason missing.', 'Correct for u > f; this is false for u < f; explanation incomplete.',
    'Correct for your value of v; missing the limit.']) assert.equal(half(ann), 0, ann);
});

/* ── C12-INDEPENDENT-PART-1 (live Physics FM-01 Q31, 21 Dec 2026): a right sub-part (ii) after a wrong sub-part (i) ─────────────── */
const DRIFT_Q = { qNumber: 31, marks: 2, section: 'E', finalAnswer: '(i) about 10⁻⁵ times the thermal speed (ii) about 10⁻¹¹ times the speed of the electric field (≈ 3 × 10⁸ m s⁻¹)',
  questionText: '(b) Compare the drift speed obtained above with, (i) thermal speeds of copper atoms at ordinary temperatures, (ii) speed of propagation of electric field along the conductor which causes the drift motion.',
  solutionSteps: ['[1 mark] (b)(i) Thermal speeds ≈ 2 × 10² m s⁻¹, so about 10⁻⁵ times it.', '[1 mark] (ii) The field travels at about 3 × 10⁸ m s⁻¹, so about 10⁻¹¹ times it.'] };
const driftRaw = (first, second) => ({ status: 'partial', marksAwarded: 0.5, marksAvailable: 2, studentFinalAnswer: '', finalAnswerCorrect: false, annotatedSteps: [
  { stepNumber: 1, part: '(b)', description: 'Comparison with thermal speed', studentWork: '(b)(i) thermal speed is about 10² m/s , drift speed is very much larger.', status: 'incorrect', marksAvailable: 1, marksAwarded: 0,
    marksDeducted: 1, mistakeType: 'conceptual', teacherAnnotation: '× Drift speed is much smaller than thermal speed', ...first },
  { stepNumber: 2, part: '(b)', description: 'Comparison with speed of propagation of electric field', studentWork: '(ii) electric field travels with speed of light 3 × 10⁸ m/s', status: 'partial', marksAvailable: 1,
    marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', teacherAnnotation: '½ Correct speed of the field; the ratio is not written', ...second }] });

const PHYS_DRIFT = { ...DRIFT_Q, examSubject: 'physics' };

test('C12-INDEPENDENT-PART-1: a right sub-part (ii) keeps its marks after a wrong sub-part (i) (Physics, Chemistry); (i) still earns nothing', () => {
  for (const examSubject of ['physics', 'chemistry']) {
    const o = run({ ...DRIFT_Q, examSubject }, driftRaw(), 12);
    assert.equal(o.annotatedSteps[0].marksAwarded, 0, examSubject);
    assert.equal(last2(o).marksAwarded, 0.5, examSubject);
    assert.equal(o.marksAwarded, 0.5, examSubject);
    assert.doesNotMatch(last2(o).teacherAnnotation, /Uses the wrong set-up/);
  }
  // the full answer, in any way of writing a power of ten: 10² in (i) is not the 10 of 10⁻¹¹ in (ii)
  for (const [one, two] of [['10² m/s', '3 × 10⁸ m/s, so about 10⁻¹¹ times it'], ['10^2 m/s', '3 x 10^8 m/s, about 10^-11 times'], ['$10^{2}$ m/s', '$3 \\times 10^{8}$ m/s, about $10^{-11}$ times']]) {
    const o = run(PHYS_DRIFT, driftRaw({ studentWork: '(b)(i) thermal speed is about ' + one + ', drift speed is very much larger.' },
      { studentWork: '(ii) the field travels with ' + two, status: 'correct', marksAwarded: 1, marksDeducted: 0, mistakeType: null, teacherAnnotation: '✓ Correct comparison' }), 12);
    assert.equal(last2(o).marksAwarded, 1, two);
  }
});

test('C12-INDEPENDENT-PART-1: the last step is still zeroed when it is not a separate, stated sub-part of the question', () => {
  const zeroed = (name, q, first, second) => {
    const o = run({ ...PHYS_DRIFT, ...q }, driftRaw(first, second), 12);
    assert.equal(last2(o).marksAwarded, 0, name);
  };
  zeroed('Maths', { examSubject: 'maths' });
  zeroed('says it depends', {}, {}, { teacherAnnotation: '½ Follows from your earlier value' });
  zeroed('same sub-part', {}, {}, { studentWork: '(i) so it is 3 × 10⁸ m/s' });
  zeroed('no label', {}, {}, { studentWork: 'speed is 3 × 10⁸ m/s' });
  zeroed('no lettered part', {}, { part: null }, { part: null });
  zeroed('labels are the student\'s own', { questionText: '(b) Compare the drift speed with the thermal speed and the speed of the field.' });
  zeroed('labels belong to another letter', { questionText: '(b) Compare the speeds. (c) Find (i) the current, (ii) the power.' });
  zeroed('two groups of labels under one letter', { questionText: '(b) Find (i) x, (ii) y. Also find (i) p, (ii) q.' });
  zeroed('asks for a follow-on', { questionText: '(b) (i) Find the speed. (ii) Hence find the kinetic energy.' });
  zeroed('asks for a follow-on, later group is another letter\'s', { questionText: '(b) (i) Find the current. (ii) Hence find the power. (c) (i) State X. (ii) State Y.' });
  // carried results (review of #2232): a calculation, whatever the number looks like
  zeroed('mirror, value kept elsewhere', {}, { studentWork: '(b)(i) v = 12 cm = 0.12 m' }, { studentWork: '(ii) m = 12/30 = 0.4' });
  zeroed('single digit', {}, { studentWork: '(b)(i) I = 6 A' }, { studentWork: '(ii) P = 6² × 2 = 72 W' });
  zeroed('stated, repeats the wrong value in another format', {}, { studentWork: '(b)(i) K = 4 × 10⁻⁴⁸' }, { studentWork: '(ii) the constant is 4 x 10^-48 also here' });
  zeroed('stated, repeats a wrong single digit', {}, { studentWork: '(b)(i) I = 6 A' }, { studentWork: '(ii) 6 A flows in the other wire' });
  // a conclusion drawn from the wrong (i) (second review of #2232; the first is C12P-PYQ-2026-55-2-1-32A)
  zeroed('hence', {}, { studentWork: '(b)(i) battery is removed so charge stays the same' }, { studentWork: '(ii) Hence the energy stored decreases' });
  zeroed('since', {}, { studentWork: '(b)(i) v = 12 cm' }, { studentWork: '(ii) since v is positive the image is virtual' });
  zeroed('therefore', {}, { studentWork: '(b)(i) ΔG° = nFE° = 212 kJ' }, { studentWork: '(ii) Therefore the reaction is not spontaneous' });
  zeroed('sign read as evidence', {}, { studentWork: '(b)(i) ΔG° = nFE° = 212 kJ' }, { studentWork: '(ii) ΔG > 0, not spontaneous' });
  // its own sub-part holds a wrong set-up
  const raw = driftRaw();
  raw.annotatedSteps.splice(1, 0, { ...raw.annotatedSteps[0], stepNumber: 2, studentWork: '(ii) field speed is drift speed times n' });
  raw.annotatedSteps[2] = { ...raw.annotatedSteps[2], stepNumber: 3, studentWork: 'it is 3 × 10⁸ m/s' };
  assert.equal(last2(run({ ...PHYS_DRIFT, marks: 3 }, { ...raw, marksAvailable: 3 }, 12)).marksAwarded, 0, 'own set-up');
});
