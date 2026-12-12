'use strict';
// C12-GRADER-RULES-1 follow-up (coordinator, live eval 12 Dec 2026): Class 12 maths delimiting + the status/comment contradiction.
// Class 12 results only; a Class 10 result is byte-identical. Zero model calls.
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./c12Format.cjs');
const P = require('./postprocess.cjs');
const R = require('./rules.cjs');

test('delimitLatex: the live raw-LaTeX texts are wrapped; prose stays outside; delimited / plain-unicode / prose text is untouched', () => {
  const cases = [
    ['y = x^{\\log x} + (\\log x)^x', '\\(y = x^{\\log x} + (\\log x)^x\\)'],
    ['\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}', '\\(\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}\\)'],
    ['The system is A^T X = B \\implies X = (A^T)^{-1} B, so the values follow.', 'The system is \\(A^T X = B \\implies X = (A^T)^{-1} B\\), so the values follow.'],
    ['Use A^T, not A.', 'Use \\(A^T\\), not A.'],
    ['Integrate by parts: \\int x \\tan^{-1} x\\,dx = \\frac{x^2}{2}', 'Integrate by parts: \\(\\int x \\tan^{-1} x\\,dx = \\frac{x^2}{2}\\)'],
    ['A11 should be -2, not 2; adj(A) = \\begin{bmatrix} -2 \\end{bmatrix}', 'A11 should be -2, not 2; \\(adj(A) = \\begin{bmatrix} -2 \\end{bmatrix}\\)'],
    ['dy/dx = (x^2 + y^2)/(2xy) and hence', '\\(dy/dx = (x^2 + y^2)/(2xy)\\) and hence'],
    ['line one x^2\nline two plain', '\\(x^2\\)\nline two plain'.replace(/^/, 'line one ')],
  ];
  for (const [inp, want] of cases) assert.equal(F.delimitLatex(inp), want, inp);
  for (const same of ['Already \\(x^2\\) here', 'x = 24, y = 44, z = −77', 'tan⁻¹(y/x) = ln x + C', '✓ Correct use of the product rule.', '', null, undefined, '$x^2$ done'])
    assert.equal(F.delimitLatex(same), same, String(same));
});

test('undelimitRaw / display: the model\'s own \\( \\) are removed for the checks and restored for unchanged text; changed text is re-wrapped', () => {
  const { raw, restore } = F.undelimitRaw({ teacherNote: 'Use \\(A^{T}\\) here.', studentFinalAnswer: '\\(x = 2\\)',
    annotatedSteps: [{ studentWork: '\\(\\begin{bmatrix}1&2\\\\[2pt]3&4\\end{bmatrix}\\)', correctedWorking: null, teacherAnnotation: '✓' }] });
  assert.equal(raw.teacherNote, 'Use A^{T} here.');
  assert.equal(raw.studentFinalAnswer, 'x = 2');
  assert.equal(raw.annotatedSteps[0].studentWork, '\\begin{bmatrix}1&2\\\\[2pt]3&4\\end{bmatrix}', 'a matrix row break \\\\[2pt] is not a delimiter');
  assert.equal(F.display(raw.teacherNote, restore), 'Use \\(A^{T}\\) here.');
  assert.equal(F.display('Server wrote A^T', restore), 'Server wrote \\(A^T\\)');
});

test('statusContradiction: a verdict word about THIS step, a weak implication, a correction; ECF ticks and negations are recognised', () => {
  const st = (a, c, status = 'correct', m = 1) => ({ status, marksAwarded: m, teacherAnnotation: a, correctedWorking: c });
  const LIVE = '✓ Incorrect final values due to solving AX = B instead of \\(A^T X = B\\), along with an arithmetic slip in y';
  assert.deepEqual(F.statusContradiction(st(LIVE, null)), { verdict: true, explicit: true, weak: false, ecf: false, setUp: false, corrected: false, saysWrong: true });
  assert.deepEqual(F.statusContradiction(st('✓ Incorrect final values', 'x = 0')), { verdict: true, explicit: true, weak: false, ecf: false, setUp: false, corrected: true, saysWrong: true });
  assert.deepEqual(F.statusContradiction(st('✓ fine', 'x = 0')), { verdict: false, explicit: false, weak: false, ecf: false, setUp: false, corrected: true, saysWrong: false });
  assert.deepEqual(F.statusContradiction(st('✓ the value should be 3', null)), { verdict: false, explicit: false, weak: true, ecf: false, setUp: false, corrected: false, saysWrong: true });
  for (const ecf of ['✓ Correct working from your earlier value (ECF); the error in step 2 is not charged again.', '✓ Carried forward correctly from the wrong determinant.', '✓ Correct method; the slip in the previous step is carried forward.'])
    assert.equal(F.statusContradiction(st(ecf, null)).ecf, true, ecf);
  for (const ok of [st('✓ No error here', null), st('✓ not wrong: equal form', null), st('✓ Correct', null), st('✓ Correct — you avoided the common mistake of forgetting the transpose.', null),
    st('✓ Error-free working.', null), st('× Incorrect', 'x', 'incorrect', 0), st('✓ wrong', 'x', 'correct', 0)])
    assert.equal(F.statusContradiction(ok), null, ok.teacherAnnotation);
});
const Q = (ec) => ({ qNumber: 1, marks: 3, questionText: 'Solve the system x + 2y = 5, 3x + 4y = 6 using matrices.', textAnswer: 'typed', ...(ec ? { examClass: ec } : {}) });
const RAW = () => ({
  qNumber: 1, addressesQuestion: 'yes', finalAnswerCorrect: false, studentFinalAnswer: 'x = 24', teacherNote: 'The system is A^T X = B, not AX = B.',
  annotatedSteps: [
    { stepNumber: 1, description: 'Determinant', studentWork: '|A| = -1', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓ Correct determinant', mistakeType: null, correctedWorking: null },
    { stepNumber: 2, description: 'Adjoint', studentWork: 'adj A = \\begin{bmatrix} 2 & 1 \\\\ 0 & 3 \\end{bmatrix}', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0,
      teacherAnnotation: '✓ Incorrect final values', mistakeType: null, correctedWorking: 'adj A = \\begin{bmatrix} -2 & 1 \\\\ 0 & 3 \\end{bmatrix}' },
    { stepNumber: 3, description: 'Solve', studentWork: 'X = A^{-1}B', status: 'incorrect', marksAvailable: 1, marksAwarded: 0, marksDeducted: 1, teacherAnnotation: '× wrong system', mistakeType: 'conceptual', correctedWorking: 'X = (A^T)^{-1} B' },
  ],
});
const run = (ec, raw = RAW()) => P.normaliseQuestionResult(Q(ec), raw, { acceptsV2: true });

test('postprocess, Class 12: maths delimited in studentWork / correctedWorking / teacherNote; "✓ Incorrect …" earns 0 and loses its tick', () => {
  const o = run(12);
  const s2 = o.annotatedSteps[1];
  assert.equal(o.marksAwarded, 1);
  assert.equal(s2.status, 'incorrect');
  assert.equal(s2.marksAwarded, 0);
  assert.match(s2.teacherAnnotation, /^× Incorrect final values/);
  assert.equal(s2.statusContradiction, 'downgraded');
  assert.equal(s2.studentWork, '\\(adj A = \\begin{bmatrix} 2 & 1 \\\\ 0 & 3 \\end{bmatrix}\\)');
  assert.equal(o.annotatedSteps[2].correctedWorking, '\\(X = (A^T)^{-1} B\\)');
  assert.equal(o.teacherNote.startsWith('The system is \\(A^T X = B\\), not AX = B.'), true);
});
test('postprocess, Class 12: the live Q4 step 5 (✓ 1.5/1.5, verdict, no correction) earns 0; a genuine ECF tick keeps full marks; a correction alone is dropped', () => {
  const live = RAW();
  Object.assign(live.annotatedSteps[1], { description: 'Matrix multiplication and values of x, y, z', marksAvailable: 1, correctedWorking: null,
    teacherAnnotation: '✓ Incorrect final values due to solving AX = B instead of \\(A^T X = B\\), along with an arithmetic slip in y' });
  const ol = run(12, live).annotatedSteps[1];
  assert.equal(ol.marksAwarded, 0); assert.equal(ol.status, 'incorrect'); assert.equal(ol.statusContradiction, 'downgraded');
  assert.match(ol.teacherAnnotation, /^× Incorrect final values due to solving AX = B instead of \\\(A\^T X = B\\\)/);
  const ecf = RAW();
  Object.assign(ecf.annotatedSteps[1], { correctedWorking: null, teacherAnnotation: '✓ Correct working from your earlier value (ECF); the error in step 1 is not charged again.' });
  const oe = run(12, ecf).annotatedSteps[1];
  assert.equal(oe.marksAwarded, 1); assert.equal(oe.status, 'correct'); assert.equal(oe.statusContradiction, 'ecf-tick');
  const a = RAW(); a.annotatedSteps[1].teacherAnnotation = '✓ Correct adjoint';
  const oa = run(12, a).annotatedSteps[1];
  assert.equal(oa.marksAwarded, 1); assert.equal(oa.correctedWorking, null); assert.equal(oa.statusContradiction, undefined);
  const w = RAW(); w.annotatedSteps[1].teacherAnnotation = '✓ Here x should be 3';
  const ow = run(12, w).annotatedSteps[1];
  assert.equal(ow.marksAwarded, 0.5, 'weak implication + correction: −½ as before'); assert.equal(ow.statusContradiction, 'downgraded');
  const w2 = RAW(); w2.annotatedSteps[1].teacherAnnotation = '✓ Here x should be 3'; w2.annotatedSteps[1].correctedWorking = null;
  assert.equal(run(12, w2).annotatedSteps[1].statusContradiction, 'comment-says-wrong', 'weak implication alone: flag only');
});
test('postprocess, Class 12: text the model already delimited comes back exactly as it wrote it (and the checks saw it undelimited)', () => {
  const raw = RAW();
  raw.annotatedSteps[0].studentWork = '\\(|A| = -1\\)';
  raw.annotatedSteps[2].correctedWorking = 'Write \\(X = (A^{T})^{-1}B\\).';
  const o = run(12, raw);
  assert.equal(o.annotatedSteps[0].studentWork, '\\(|A| = -1\\)');
  assert.equal(o.annotatedSteps[2].correctedWorking, 'Write \\(X = (A^{T})^{-1}B\\).');
  assert.ok(!/\\\(\\\(/.test(JSON.stringify(o)), 'never double-wrapped');
});

test('postprocess, Class 10 (no examClass, or 10): byte-identical — no delimiting, no downgrade, no new field', () => {
  const plain = run(undefined);
  assert.deepEqual(run(10), plain);
  const s2 = plain.annotatedSteps[1];
  assert.equal(s2.status, 'correct'); assert.equal(s2.marksAwarded, 1);
  assert.equal(s2.studentWork, RAW().annotatedSteps[1].studentWork);
  assert.equal(plain.teacherNote.includes('\\('), false);
  assert.ok(plain.annotatedSteps.every((s) => !('statusContradiction' in s)));
});

test('the Class 12 block does NOT ask the model to delimit maths (latency: the server does it, c12Format.cjs)', () => {
  assert.doesNotMatch(R.CLASS12_MATHS_RULES, /MATHS IN YOUR REPLY|wrap EVERY mathematical expression/);
});

test('inline ^ / _ tokens inside prose are wrapped, with signed / multi-digit scripts braced (live: "A^-1", "(A^-1)^T")', () => {
  const cases = [
    ['You found A^-1 instead of (A^-1)^T, so X is wrong.', 'You found \\(A^{-1}\\) instead of \\((A^{-1})^T\\), so X is wrong.'],
    ['The answer 2^10 = 1024 is right.', 'The answer \\(2^{10} = 1024\\) is right.'],
    ['Use x_1 and x_12 as roots.', 'Use \\(x_1\\) and \\(x_{12}\\) as roots.'],
    ['Write A^T, not A.', 'Write \\(A^T\\), not A.'],
  ];
  for (const [inp, want] of cases) assert.equal(F.delimitLatex(inp), want, inp);
});

test('partly delimited text: existing \\( \\) / $ $ spans stay exactly as written; raw LaTeX between them is wrapped (also via display)', () => {
  const t = '× You wrote \\(X = A^{-1}B\\), but the system needs (A^-1)^T B.';
  const want = '× You wrote \\(X = A^{-1}B\\), but the system needs \\((A^{-1})^T B\\).';
  assert.equal(F.delimitLatex(t), want);
  assert.equal(F.delimitLatex('\\(a\\) and $b^2$ then c^-1'), '\\(a\\) and $b^2$ then \\(c^{-1}\\)');
  const { raw, restore } = F.undelimitRaw({ teacherNote: t });
  assert.equal(F.display(raw.teacherNote, restore), want, 'the model\'s own spans are restored and the gap is wrapped');
  assert.equal(F.delimitLatex(want), want, 'idempotent');
});

// Live r7 (12 Dec 2026, 5c23b053) Q4: a cofactor slip (calculation), then the system solved with A instead of Aᵀ (conceptual).
// The model ticked two dependent steps whose own comments say they are wrong; the CBSE 11 follow-through restore gave them back.
test('Class 12: a downgraded step is not restored by follow-through, and a conceptual set-up error closes follow-through (MS instruction 6: no tick without marks)', () => {
  const st = (n, av, aw, status, ann, mt = null) => ({ stepNumber: n, description: 'd' + n, studentWork: 'w' + n, status, marksAvailable: av, marksAwarded: aw, marksDeducted: av - aw, teacherAnnotation: ann, mistakeType: mt, correctedWorking: null });
  const raw = () => ({ qNumber: 4, addressesQuestion: 'yes', finalAnswerCorrect: false, studentFinalAnswer: 'x = 24', teacherNote: 'n', annotatedSteps: [
    st(1, 1, 1, 'correct', '✓ |A| = -1 correctly evaluated'),
    st(2, 1.5, 0.5, 'partial', '½ A11 sign is wrong', 'calculation'),
    st(3, 0.5, 0.5, 'correct', '✓ Did not write A⁻¹ explicitly, and used incorrect adj A'),
    st(4, 0.5, 0, 'incorrect', '× The coefficient matrix is Aᵀ, not A', 'conceptual'),
    st(5, 1.5, 1.5, 'correct', '✓ Incorrect values for x, y, z resulting from using A⁻¹ instead of (A⁻¹)ᵀ and wrong cofactors'),
  ] });
  const q = (ec) => ({ qNumber: 4, marks: 5, questionText: 'Find A^{-1} and use it to solve the system.', textAnswer: 'typed', ...(ec ? { examClass: ec } : {}) });
  const o12 = P.normaliseQuestionResult(q(12), raw(), { acceptsV2: true });
  // re-review of #2101: step 3's "used incorrect adj A" has no second signal (no mistake type, no correction, not the answer step, does not
  // open with the verdict), so it is flagged and keeps its ½ — 2, not 1.5. Step 5 opens with "Incorrect" and is still downgraded.
  assert.equal(o12.marksAwarded, 2);
  assert.equal(o12.annotatedSteps[2].statusContradiction, 'comment-says-wrong');
  assert.equal(o12.annotatedSteps[4].marksAwarded, 0);
  assert.equal(o12.annotatedSteps[4].statusContradiction, 'downgraded');
  const o10 = P.normaliseQuestionResult(q(null), raw(), { acceptsV2: true });
  assert.equal(o10.annotatedSteps[4].statusContradiction, undefined, 'Class 10 path unchanged');
});

// Owner ruling 12 Dec 2026 (option B), Class 12 only: a wrong set-up ("conceptual") after a value slip closes follow-through,
// so a later partial step is not topped up by the CBSE 11 ECF restore. Class 10 keeps its ruling (3) behaviour.
test('Class 12: a conceptual set-up error closes follow-through; Class 10 still restores (ruling 3)', () => {
  const st = (n, av, aw, status, ann, mt = null) => ({ stepNumber: n, description: 'd' + n, studentWork: 'w' + n, status, marksAvailable: av, marksAwarded: aw, marksDeducted: av - aw, teacherAnnotation: ann, mistakeType: mt, correctedWorking: null });
  const raw = () => ({ qNumber: 2, addressesQuestion: 'yes', finalAnswerCorrect: false, studentFinalAnswer: 'x = 9', teacherNote: 'n', annotatedSteps: [
    st(1, 1, 0.5, 'partial', '½ 3 × 4 written as 11', 'calculation'),
    st(2, 1, 0, 'incorrect', '× The system set up is the wrong one', 'conceptual'),
    st(3, 2, 1, 'partial', '½ solved from the set-up above'),
  ] });
  const q = (ec) => ({ qNumber: 2, marks: 4, questionText: 'Solve the system using matrices.', textAnswer: 'typed', ...(ec ? { examClass: ec } : {}) });
  // the later step says it was solved from the wrong set-up: owner ruling 12 Dec (1) — it earns nothing (c12SetUpDependents), not merely no restore
  assert.equal(P.normaliseQuestionResult(q(12), raw(), { acceptsV2: true }).annotatedSteps[2].marksAwarded, 0);
  assert.equal(P.normaliseQuestionResult(q(null), raw(), { acceptsV2: true }).annotatedSteps[2].marksAwarded, 2);
});
