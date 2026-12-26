'use strict';
// C12-SLIP-HALF-1 (26 Dec 2026, Class 12 only) - one arithmetic slip costs ½ whether the reply splits the scheme's 1-mark point or not.
// Replays both live gradings of ONE sheet (Physics CT-18 Q14, 21 Dec: 4.5/5 and 4/5). MUTATIONS: M1 drop the restore -> "same sheet" red;
// M2 drop the "wrong value used later" test -> "not used" red; M3 drop the class test -> "Class 10" red.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./postprocess.cjs');
const { slipThenCorrect } = require('./verify.cjs');

const Q14 = {
  qNumber: 14, marks: 5, subject: 'Physics', examClass: 12, examSubject: 'physics',
  questionText: 'A compound microscope consists of an objective lens of focal length 2.0 cm and an eyepiece of focal length 6.25 cm separated by a distance of 15 cm. How far from the objective should an object be placed in order to obtain the final image at (a) the least distance of distinct vision (25 cm), and (b) at infinity? What is the magnifying power of the microscope in each case?',
  finalAnswer: '(a) u₀ = −2.5 cm, magnifying power 20 (b) u₀ ≈ −2.59 cm, magnifying power 13.5',
};
const step = (n, part, avail, got, work, ann, type = null) => ({
  stepNumber: n, part, description: 'Step ' + n, studentWork: work, marksAvailable: avail, marksAwarded: got, marksDeducted: avail - got,
  status: got >= avail ? 'correct' : got > 0 ? 'partial' : 'incorrect', mistakeType: type, teacherAnnotation: ann, correctedWorking: null, isDeparture: false, isReturn: false,
});
const A = [
  step(1, '(a)', 1, 1, 'v_e = -25, f_e = 6.25 ; 1/u_e = -1/25 - 1/6.25 = -1/5, u_e = -5 cm\nv_o = 15 - 5 = 10 cm', '✓ correct u_e and v_o'),
  step(2, '(a)', 1, 1, '1/u_o = 1/10 - 1/2 = -0.4, u_o = -2.5 cm', '✓ correct u_o'),
  step(3, '(a)', 1, 1, 'M = (10/2.5)(1 + 25/6.25) = 4 x 5 = 20', '✓ correct magnifying power'),
];
const SLIP = 'image at infinity: u_e = 6.25 cm\nv_o = 15 - 6.25 = 9.75 cm';
const LENS = '1/u_o = 1/9.75 - 1/2 = -0.397, u_o = -2.52 cm';
const M = 'M = (9.75/2.52) x (25/6.25) = 3.87 x 4 = 15.5';
const WHOLE = [...A, step(4, '(b)', 1, 0, SLIP + '\n' + LENS, '× arithmetic slip: 15 - 6.25 is 8.75 cm, not 9.75 cm', 'calculation'), step(5, '(b)', 1, 1, M, '✓ correct formula, carried forward (ECF)')];
const SPLIT = [...A, step(4, '(b)', 0.5, 0, SLIP, '× Subtraction error: 15 - 6.25 = 8.75 cm, not 9.75 cm', 'calculation'),
  step(5, '(b)', 0.5, 0.5, LENS, '✓ Correct lens equation carried forward from v_o'), step(6, '(b)', 1, 1, M, '✓ Correct formula, carried forward')];
const run = (steps, q = {}) => P.normaliseQuestionResult({ ...Q14, ...q }, { qNumber: 14, marksAwarded: 0, annotatedSteps: JSON.parse(JSON.stringify(steps)), finalAnswerCorrect: false }, { acceptsV2: true });
const s4 = (over) => [...A, { ...WHOLE[3], ...over }, WHOLE[4]];

test('same sheet, both live replies: 4.5 / 5, whichever way the reply grouped the point', () => {
  const whole = run(WHOLE); const split = run(SPLIT);
  assert.equal(split.marksAwarded, 4.5);
  assert.equal(whole.marksAwarded, 4.5);
  const s = whole.annotatedSteps[3];
  assert.deepEqual([s.marksAwarded, s.marksDeducted, s.status, s.mistakeType], [0.5, 0.5, 'partial', 'calculation']);
  assert.match(s.teacherAnnotation, /^½ arithmetic slip: .*8\.75.*only ½ is lost\.$/);
  assert.equal(whole.marksLostByType.calculation, 0.5);
  assert.equal(whole.annotatedSteps.reduce((a, t) => a + t.marksAwarded, 0), 4.5);
});

test('Class 10 and unstamped papers are untouched; the kill switch restores the old mark', () => {
  assert.equal(run(WHOLE, { examClass: undefined, examSubject: undefined }).marksAwarded, 4);
  assert.equal(run(WHOLE, { examClass: 10, examSubject: undefined }).marksAwarded, 4);
  process.env.GRADER_C12_SLIP_HALF_DISABLED = '1';
  try { assert.equal(run(WHOLE).marksAwarded, 4); } finally { delete process.env.GRADER_C12_SLIP_HALF_DISABLED; }
});

test('the whole mark stays lost where the rest of the step is not shown right', () => {
  const lose = [
    ['the wrong value is never used', { studentWork: SLIP }],
    ['a second slip after it', { studentWork: SLIP + '\n1/u_o = 1/9.75 - 1/2 = -0.297' }],
    ['the later line uses another value', { studentWork: SLIP + '\n1/u_o = 1/8.5 - 1/2 = -0.382' }],
    ['a set-up error', { mistakeType: 'conceptual' }],
    ['the comment names a second fault', { teacherAnnotation: '× 15 - 6.25 is 8.75; also the lens formula is written with the wrong sign' }],
    ['a wrong formula named', { teacherAnnotation: '× Slip, and wrong formula for the objective' }],
  ];
  for (const [name, over] of lose) assert.equal(run(s4(over)).annotatedSteps[3].marksAwarded, 0, name);
});

// Independent review of #2251 (26 Dec 2026): each of these was given ½ by the first version of the rule.
const S = 'R = 4 + 8 = 13'; const L = 'V = 13 x 2 = 26'; const OK = '× 4 + 8 is 12, not 13';
const Q3 = { qNumber: 14, marks: 3, questionText: 'Find the potential difference.', finalAnswer: 'V = 24 V' };
const one = (work, ann = OK, { avail = 1, got = 0, before = [], q = {}, type = 'calculation' } = {}) => {
  const n = before.length + 1;
  const pad = 3 - avail - before.reduce((a, t) => a + t.marksAvailable, 0);
  const steps = [...before, step(n, '(a)', avail, got, work, ann, type)];
  if (pad > 0) steps.push(step(n + 1, '(c)', pad, pad, 'Kirchhoff loop rule stated', '✓ correct'));
  return run(steps, { ...Q3, ...q }).annotatedSteps[before.length];
};

test('the plain slip that is followed correctly is given ½, once', () => {
  const s = one(S + '\n' + L);
  assert.equal(s.marksAwarded, 0.5);
  assert.equal(s.teacherAnnotation, '½ 4 + 8 is 12, not 13. The rest of this step follows correctly from your value, so only ½ is lost.');
  assert.equal(one(S + '\n' + L + '\n' + L + '\n' + L).marksAwarded, 0.5, 'a repeated line earns nothing more');
  const tail = one(S + '\n' + L, '× 4 + 8 is 12, not 13, so no marks for this step.');
  assert.equal(tail.marksAwarded, 0.5);
  assert.doesNotMatch(tail.teacherAnnotation, /no marks/);
});

test('a wrong set-up earlier in the part keeps the 0 (owner ruling, 12 Dec 2026)', () => {
  const setUp = step(1, '(a)', 1, 0, 'R = R1 + R2', '× Wrong formula: the resistors are in parallel', 'conceptual');
  assert.equal(one(S + '\n' + L, OK, { before: [setUp] }).marksAwarded, 0);
  assert.equal(one(S + '\n' + L, '× built on the value of part (a); 4 + 8 is 12', { before: [setUp] }).marksAwarded, 0);
});

test('a comment that is about anything but this slip keeps the mark', () => {
  for (const ann of ['× The resistors are in parallel, not in series; 1/R = 1/4 + 1/8', '× Should use 1/R = 1/4 + 1/8 for a parallel combination',
    '× Applied series rule to parallel resistors', '× Method error: resistances added directly', '× 4+8 is 12; sign convention not followed for u',
    '× 4 + 8 is 12; the power was not calculated', '× 4 + 8 is 12; no unit', '× Calculation error', '']) assert.equal(one(S + '\n' + L, ann).marksAwarded, 0, ann);
});

test('any later line that is false, unreadable or not derived keeps the mark', () => {
  for (const work of [S + '\n1/u = 1/13 - 1/2 = -0.423\nu = -3.52 cm', S + '\n' + L + '\n1/u = 1/13 - 1/2 = -0.123', S + '\n' + L + '\nP = V^2 R = 676 W',
    'x = 3 + 4 = 8, y = 2 / R = 5 x 6 = 31 / V = 31 x 2 = 62', S + '\nR = 13 + 0 = 13', S + '\nR = 13 x 1 = 13', S + '\nR = 13/100 = 0.13 m',
    S + '\n(ii) W = 13 x 9.8 = 127.4', S + '\nV = 2^13 = 8192', S, S + '\nV = 26']) assert.equal(one(work).marksAwarded, 0, work);
  assert.equal(one('x = 2 - 9 = -8\ny = 8 x 3 = 24', '× 2 - 9 is -7, not -8').marksAwarded, 0, 'sign lost');
  assert.equal(one('R = 2 + 2 = 5\nI = 10/5 = 2', '× 2 + 2 is 4, not 5', { q: { questionText: 'A 5 V cell drives the circuit.' } }).marksAwarded, 0, 'the question prints 5');
});

test('only a loss of exactly 1: ½ comes back once, and what the comment says is true', () => {
  assert.equal(one(S + '\n' + L, OK, { avail: 2, got: 0 }).marksAwarded, 0);
  const big = one(S + '\n' + L, OK, { avail: 2, got: 1 });
  assert.equal(big.marksAwarded, 1.5);
  assert.doesNotMatch(big.teacherAnnotation, /^½/);
  assert.equal(one(S + '\n' + L, OK, { got: 0.5 }).marksAwarded, 0.5, 'a slip already at ½ is unchanged');
  const objective = run([step(1, '', 1, 0, S + '\n' + L, OK, 'calculation')], { ...Q3, marks: 1 });
  assert.equal(objective.marksAwarded, 0);
  assert.doesNotMatch(objective.annotatedSteps[0].teacherAnnotation, /only ½ is lost/);
});

test('a step zeroed below a departure, or itself a departure, is not given ½', () => {
  const dep = { ...step(1, '(a)', 1, 0, 'R = R1 - R2', '× departs here', 'calculation'), isDeparture: true };
  assert.equal(one(S + '\n' + L, OK, { before: [dep] }).marksAwarded, 0);
  const self = { ...step(1, '(a)', 1, 0, S + '\n' + L, OK, 'calculation'), isDeparture: true };
  assert.equal(run([self, step(2, '(c)', 2, 2, 'Kirchhoff loop rule stated', '✓ correct')], Q3).annotatedSteps[0].marksAwarded, 0);
});

// Second review of #2251 (27fa504c): each of these was still given ½.
test('second review: a later line must be proved right, not merely look close', () => {
  const v = '× 15 - 6.25 is 8.75, not 9.75';
  for (const [work, ann] of [[S + '\nv^2 = 13 x 2 = 26\nv = 26'], [S + '\n2x = 13 x 4 = 52\nx = 52'], [S + '\n' + L + '\nI = 26 A'],
    ['v = 15 - 6.25 = 9.75\n1/u = 1/9.75 - 1/2 = -0.397\nu = -0.397 cm', v], ['v = 15 - 6.25 = 9.75\n1/u = 1/9.75 - 1/2 = -0.397\nw = -2.52 cm', v],
    [S + '\nV = 13 x 0.5 = 7.1'], [S + '\nV = 13 x 0.02 = 0.32'], [S + '\nV = R/I = 13 x 2 = 26'], [S + '\nP = V^2 R = 13 x 2 = 26'],
    ['R = 4 + 8 = 13 = 14\n' + L], [S + '\n' + L + '\nV < E'], [S + '\n' + L + '\nso the lamp glows brighter'],
    ['u = 15 - 6 = 8\nv = -8 x 3 = -24', '× 15 - 6 is 9, not 8'], [S + '\nb. W = 13 x 9.8 = 127.4'], [S + '\nPart (b) W = 13 x 9.8 = 127.4'],
    [S + '\n(2) W = 13 x 9.8 = 127.4'], [S + '\n(f) W = 13 x 9.8 = 127.4'], [S + '\n13 - 9 = 4'], [S + '\nV = 13 x 2/2 = 13'], [S + '\nV = 13 + 5 - 5 = 13'],
    ['R = 6 + 3 = 6\nV = 6 x 2 = 12', '× 6 + 3 is 9, not 6']]) assert.equal(one(work, ann).marksAwarded, 0, work);
});

test('second review: the comment must be the slip and nothing beside it', () => {
  for (const ann of ['addition instead of multiplication; 4 + 8 is 12', 'product not sum; 4 + 8 is 12', '4 + 8 is 12 but should have been subtraction',
    'R_parallel not R_series; 4 + 8 is 12', '4 + 8 is 12 and V is IR not I/R', '4 + 8 is 12; r² not r', '4 + 8 is 12; u is -ve', '4 + 8 is 12 and V is wrong',
    '4 + 8 is 12; wrong value for I', '4 + 8 is 12; error in I', '4 + 8 is 12; सूत्र गलत है', '4 + 8 is 12; no marks for V', 'V should be 12, not 13',
    '4 x 8 is 32, not 13', '4 + 8 is 12 V, not 13 A']) assert.equal(one(S + '\n' + L, '× ' + ann).marksAwarded, 0, ann);
  for (const ann of ['4 + 8 is 12, not 13', 'arithmetic slip: 4 + 8 = 12 Ω, not 13 Ω', 'Addition error: 4 + 8 = 12', 'R should be 12, not 13', 'Calculation error: R = 4 + 8 = 12 Ω.',
    'should be 12, not 13']) assert.equal(one(S + '\n' + L, '× ' + ann).marksAwarded, 0.5, ann);
});

test('where the ledger lands another loss on the step, "only ½ is lost" is not said', () => {
  const r = run([step(1, '(a)', 1, 0, S + '\n' + L, OK, 'calculation'), step(2, '(c)', 1, 1, 'Kirchhoff loop rule stated', '✓ correct')], Q3);
  const s = r.annotatedSteps[0];
  assert.equal(/only ½ is lost/.test(s.teacherAnnotation), s.marksDeducted === 0.5);
});

test('a runaway comment is refused quickly', () => {
  const t0 = process.hrtime.bigint();
  for (const ann of ['× 4 + 8' + ' '.repeat(20000) + '!', '× ' + '1 '.repeat(5000) + '!', '× ' + '4 + '.repeat(5000)]) assert.equal(one(S + '\n' + L, ann).marksAwarded, 0);
  assert.ok(Number(process.hrtime.bigint() - t0) / 1e6 < 2000);
});

test('slipThenCorrect: one false equality, every later line shown right from it', () => {
  assert.ok(slipThenCorrect(SLIP + '\n' + LENS));
  assert.ok(slipThenCorrect('R = 4 + 8 = 13\nV = 13 * 2 = 26'));
  assert.equal(slipThenCorrect('R = 4 + 8 = 12\nV = 12 * 2 = 24'), null, 'no slip');
  assert.equal(slipThenCorrect('x = 5 - 4 = 2\ny = 2 * 3 = 6'), null, 'a wrong 2 is not evidence');
  assert.equal(slipThenCorrect(''), null);
});
