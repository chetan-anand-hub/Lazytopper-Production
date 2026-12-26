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

test('never more than one ½ a later line, never above ½ short of the step', () => {
  const two = run([...A.slice(0, 1), step(2, '(b)', 2, 0, SLIP + '\n' + LENS, '× slip: 15 - 6.25 is 8.75', 'calculation')], { marks: 3 });
  assert.equal(two.annotatedSteps[1].marksAwarded, 0.5);
  const half = run(s4({ marksAwarded: 0.5, marksDeducted: 0.5, status: 'partial' }));
  assert.equal(half.annotatedSteps[3].marksAwarded, 0.5, 'a slip already at ½ is unchanged');
});

test('slipThenCorrect: one false equality, used later in a true line', () => {
  assert.equal(slipThenCorrect(SLIP + '\n' + LENS).follows, 1);
  assert.equal(slipThenCorrect('R = 4 + 8 = 13\nV = 13 * 2 = 26').follows, 1);
  assert.equal(slipThenCorrect('R = 4 + 8 = 12\nV = 12 * 2 = 24'), null, 'no slip');
  assert.equal(slipThenCorrect('x = 5 - 4 = 2\ny = 2 * 3 = 6'), null, 'a wrong 2 is not evidence');
  assert.equal(slipThenCorrect(''), null);
});
