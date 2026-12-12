'use strict';
// LOCATE-FIRST-1: a stubbed GRADING-reply harness; the locate step is tested in locate.test.cjs, so it is switched OFF
// here explicitly (also when this suite is run on its own rather than through core.test.cjs).
process.env.GRADING_LOCATE_DISABLED = '1';
// server/grading/halfmark.surfaces.suite.cjs — GRADER-HALFMARK-1 (owner rulings, 9 Dec 2026), proven on EVERY grading
// surface (CLAUDE.md §4a): the nine surface rows of rulings.surfaces.suite.cjs, each driven with ITS OWN live request shape
// through the REAL handlers (/api/check-solution → handleCheckSolution; /api/grade-worksheet → gradeStructuredSet), only
// the model stubbed. Both paths meet in core.gradeSet → postprocess.normaliseQuestionResult, and the prompt is built once
// by prompt.cjs rulesText.
//
// R1. "MCQs are always given either 1 or 0" — extended by the owner to ANY WHOLE question worth 1 mark: 0 or FULL, never
//     ½. Deterministic (postprocess snapOneMarkQuestion): FULL only when the answer's verdict is right (and no server
//     finding stands against it); otherwise 0. A slip keeps its type (Mistake Intelligence).
// R2. "State symbol still counts for higher marks questions": missing state symbols cost ½ ONCE, typed presentation, on
//     a SCIENCE question worth 2 marks or more; never on a 1-mark question. Prompt rule (Science / mixed requests), plus
//     the deterministic "charged once per question" class (postprocess FORMAT_ONCE_STATESYM).
//
// EACH TEST TELLS THE READINGS APART:
//   "0 or 1" vs "round ½ up" / "round ½ down"         → R1-WRONG (½ → 0) and R1-RIGHT (½ → 1) on the same shape
//   "the verdict decides" vs "the step sum decides"   → R1-CLEAN-STEP (a right step's ½ is withheld on a wrong answer)
//   "a whole question" vs "any 1-mark value point"    → R1-TWO-MARK (a 2-mark question's ½ steps are untouched)
//   "type kept" vs "type dropped with the mark"       → mistakeType / marksLostByType asserted on every R1 case
//   "½ once" vs "½ per equation"                      → R2-ONCE (two equations without state symbols: ½ in all)
//   "Science ≥ 2 marks" vs "every chemistry answer"   → R2 prompt text names both limits; Maths keeps trunk's sentences
//
// Run: node --test server/grading/halfmark.surfaces.suite.cjs (it is also required by core.test.cjs, so it runs in CI
// under test:server:grading-core).

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const R = require('./rules.cjs');
const { normaliseQuestionResult } = require('./postprocess.cjs');
const { rulesText } = require('./prompt.cjs');
const { SURFACES, drive, withEnv } = require('./rulings.surfaces.suite.cjs');

const clone = (x) => JSON.parse(JSON.stringify(x));
const typesOf = (out) => out.annotatedSteps.map((st) => [st.status, st.marksAwarded, st.mistakeType]);
const lostSum = (out) => Object.values(out.marksLostByType).reduce((a, b) => a + b, 0);

/** The surface's target question: its marks, text and subject; the stored key taken out of play. */
const target = (marks, text, subject) => (view, req) => {
  view.marks = marks;
  view.questionText = text;
  if (req.questions) { view.subject = subject; if ('finalAnswer' in view) view.finalAnswer = null; } else { req.subject = subject; if ('finalAnswer' in req) req.finalAnswer = null; }
};
const run = (s, { marks, text, subject = 'Maths', steps, verdict, acceptsV2 = true }) => drive(s, {
  mutateTarget: target(marks, text, subject), targetSteps: () => clone(steps), acceptsV2,
  targetExtra: { finalAnswerCorrect: verdict, teacherNote: 'You lose ½ mark here. Good attempt.' },
});

const ZEROES_Q = 'Write the zeroes of the polynomial x² + x − 20.';
const R1_CASES = [
  { id: 'R1-WRONG', reading: 'a ½ on a WRONG 1-mark answer (one of two zeroes) is 0, typed — never ½', marks: 1, text: ZEROES_Q, verdict: false,
    steps: [{ description: 'Zeroes', studentWork: 'x = 4, 5', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: '½ 4 is right; the other zero is −5.', mistakeType: 'calculation' }],
    want: { steps: [['incorrect', 0, 'calculation']], lost: { calculation: 1 } }, trunk: 0.5 },
  { id: 'R1-CLEAN-STEP', reading: 'the verdict decides, not the step sum: a right first step\'s ½ is withheld when the answer is wrong; the loss goes to the wrong step\'s type', marks: 1, text: ZEROES_Q, verdict: false,
    steps: [
      { description: 'Factorise', studentWork: '(x + 5)(x − 4) = 0', status: 'correct', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '✓ Correct factors.', mistakeType: null },
      { description: 'Zeroes', studentWork: 'x = 5, −4', status: 'incorrect', marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, teacherAnnotation: '× The signs are swapped: −5 and 4.', mistakeType: 'silly' }],
    want: { steps: [['partial', 0, null], ['incorrect', 0, 'silly']], lost: { silly: 1 } }, trunk: 0.5 },
  { id: 'R1-RIGHT', reading: 'a ½ lost only to a format slip on a RIGHT 1-mark answer is 1; the slip stays typed for Mistake Intelligence', marks: 1,
    text: 'A cube has edge 3 cm. Find its volume.', verdict: true,
    steps: [{ description: 'Volume', studentWork: 'V = 3³ = 27', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: '½ Correct value, but the unit (cm³) is missing.', mistakeType: 'presentation' }],
    want: { steps: [['partial', 1, 'presentation']], lost: {} }, trunk: 0.5 },
];

for (const s of SURFACES) {
  for (const c of R1_CASES) {
    test('GRADER-HALFMARK-1 R1 — ' + s.id + ': ' + c.id + ' — ' + c.reading, async () => {
      for (const acceptsV2 of [false, true]) {
        const r = await run(s, { ...c, acceptsV2 });
        const want = c.verdict ? 1 : 0;
        assert.equal(r.result.marksAwarded, want, s.id + ' v2=' + acceptsV2 + ': 0 or 1');
        assert.ok(r.result.marksAwarded === 0 || r.result.marksAwarded === 1, 'never ½');
        assert.deepEqual(typesOf(r.result), c.want.steps, s.id + ' v2=' + acceptsV2 + ': steps');
        const stepSum = r.result.annotatedSteps.reduce((a, st) => a + st.marksAwarded, 0);
        assert.equal(stepSum, r.result.marksAwarded, s.id + ': the steps sum to the mark');
        assert.ok(r.result.teacherNote.endsWith(R.ONE_MARK_NOTE) && !r.result.teacherNote.includes('½ mark'), s.id + ': the note says why, and claims no ½');
        if (acceptsV2) {
          assert.equal(lostSum(r.result), 1 - want, s.id + ': marksLostByType sums to the loss');
          for (const [k, v] of Object.entries(c.want.lost)) assert.equal(r.result.marksLostByType[k], v, s.id + ': lost to ' + k);
          assert.equal(r.result.marksLostByType.untyped, 0, s.id + ': no untyped loss');
        }
        assert.ok(r.result.mistakeSummary[c.want.steps.find((x) => x[2])[2]] >= 1, s.id + ': the slip is counted (Mistake Intelligence)');
      }
    });
  }

  test('GRADER-HALFMARK-1 R1 review B1+B2 — ' + s.id + ': the LOSS TYPES decide — a ½ lost to a CONCEPTUAL slip is 0 even when the model says "right" (AgCl); a right value with only a unit slip is 1 even when the model states NO verdict (V = 20); an UNTYPED ½ is 0', async () => {
    const agcl = await run(s, { marks: 1, subject: 'Science', verdict: true, text: 'Why is silver chloride stored in dark-coloured bottles?',
      steps: [{ description: 'Reason', studentWork: 'Because silver chloride reacts with air and turns grey.', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5,
        teacherAnnotation: '½ It decomposes in SUNLIGHT (photolytic decomposition), not by reacting with air.', mistakeType: 'conceptual' }] });
    assert.equal(agcl.result.marksAwarded, 0, s.id + ': B1 — a conceptual ½ is never given back');
    assert.equal(agcl.result.annotatedSteps[0].mistakeType, 'conceptual', s.id);
    assert.equal(agcl.result.marksLostByType.conceptual, 1, s.id);
    for (const verdict of [null, undefined]) {
      const v20 = await run(s, { marks: 1, subject: 'Science', verdict, text: 'A current of 2 A flows through a resistor of 10 Ω. Find the potential difference across it.',
        steps: [{ description: 'Potential difference', studentWork: 'V = IR = 2 × 10 = 20', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5,
          teacherAnnotation: '½ Correct value, but the unit (V) is missing.', mistakeType: 'presentation' }] });
      assert.equal(v20.result.marksAwarded, 1, s.id + ': B2 — verdict ' + verdict + ': a unit slip on a right value is 1');
      assert.equal(v20.result.annotatedSteps[0].mistakeType, 'presentation', s.id + ': the slip stays typed');
    }
    const untyped = await run(s, { marks: 1, subject: 'Maths', verdict: true, text: ZEROES_Q,
      steps: [{ description: 'Zeroes', studentWork: 'x = 4, −5', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: '½', mistakeType: null }] });
    assert.equal(untyped.result.marksAwarded, 0, s.id + ': an untyped ½ is never given back');
    const stated = await run(s, { ...R1_CASES[2], verdict: false });
    assert.equal(stated.result.marksAwarded, 0, s.id + ': a STATED wrong answer is 0 even with only a format loss');
  });

  test('GRADER-HALFMARK-1 owner clarification 07:53 — ' + s.id + ': an UPLOADED MCQ not flagged objective (options printed, the answer picks one) is scored on the OPTION only: right → 1, wrong → 0, never ½, no presentation loss', async () => {
    const MCQ = 'Which of the following is a prime number?\n(a) 4\n(b) 6\n(c) 7\n(d) 9';
    const mcqTarget = (withOptionsField) => (view, req) => {
      const q = req.questions ? view : req;
      view.marks = 1;
      view.questionText = MCQ;
      for (const k of ['section', 'format', 'qType', 'correctOption', 'answer', 'finalAnswer']) if (k in q) delete q[k];
      q.objective = false; // what DesktopCheckImprovePage sends when detect did not flag it
      if (withOptionsField) q.options = ['4', '6', '7', '9'];
      if ('textAnswer' in q) q.textAnswer = 'Ans: (c) 7';
      if (req.questions) view.subject = 'Maths'; else req.subject = 'Maths';
    };
    const pickStep = (pick) => () => [{ description: 'Answer', studentWork: 'Ans: ' + pick, status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5,
      teacherAnnotation: '½ Right option, but no justification is written.', mistakeType: 'presentation' }];
    for (const [pick, verdict, want] of [['(c) 7', true, 1], ['(b) 6', false, 0]]) {
      const r = await drive(s, { mutateTarget: mcqTarget(false), targetSteps: pickStep(pick), targetExtra: { finalAnswerCorrect: verdict }, acceptsV2: true });
      assert.equal(r.result.marksAwarded, want, s.id + ' ' + pick);
      assert.equal(r.result.objective, true, s.id + ': scored as the objective question it is');
      assert.equal(r.result.marksLostByType.presentation, 0, s.id + ': never a presentation loss on an MCQ');
    }
    // review N1: an options[] list is bank identity (as routes/checkSolution.cjs hasBankObjectiveMeta) — never upgraded
    // here; R1 still keeps it 0 or 1
    for (const [pick, verdict, want] of [['(c) 7', true, 1], ['(b) 6', false, 0]]) {
      const r = await drive(s, { mutateTarget: mcqTarget(true), targetSteps: pickStep(pick), targetExtra: { finalAnswerCorrect: verdict }, acceptsV2: true });
      assert.equal(r.result.marksAwarded, want, s.id + ' options[] ' + pick + ': never ½');
      assert.ok(!r.result.objective, s.id + ': options[] is not upgraded');
    }
  });

  test('GRADER-HALFMARK-1 R1 kill switch — ' + s.id + ': GRADER_HALFMARK_1M_DISABLED=1 keeps every 1-mark ½ exactly as trunk', async () => {
    for (const c of R1_CASES) {
      const r = await withEnv('GRADER_HALFMARK_1M_DISABLED', '1', () => run(s, c));
      assert.equal(r.result.marksAwarded, c.trunk, s.id + ' ' + c.id);
      assert.ok(!r.result.teacherNote.includes(R.ONE_MARK_NOTE), s.id + ': no R1 sentence');
    }
  });

  test('GRADER-HALFMARK-1 R1 control — ' + s.id + ': a WHOLE question worth 2 marks keeps its ½ steps (1.5), and a 1-mark 0 or 1 is not touched', async () => {
    const two = await run(s, { ...R1_CASES[0], marks: 2, steps: [
      { description: 'Factorise', studentWork: '(x + 5)(x − 4) = 0', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
      ...R1_CASES[0].steps] });
    assert.equal(two.result.marksAwarded, 1.5, s.id + ': 2-mark question unchanged');
    assert.ok(!two.result.teacherNote.includes(R.ONE_MARK_NOTE));
    const full = await run(s, { ...R1_CASES[2], steps: [{ ...R1_CASES[2].steps[0], status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null, studentWork: 'V = 27 cm³' }] });
    assert.equal(full.result.marksAwarded, 1);
    assert.ok(!full.result.teacherNote.includes(R.ONE_MARK_NOTE), s.id + ': a 1 is left alone');
  });

  test('GRADER-HALFMARK-1 R1+R2 prompt — ' + s.id + ': the 1-mark sentences reach THIS surface\'s prompt; the state-symbol rule reaches a SCIENCE request and NOT a Maths one', async () => {
    const sci = (await run(s, { marks: 2, text: 'Write the balanced chemical equation for the reaction of zinc with dilute sulphuric acid.', subject: 'Science',
      steps: [{ description: 'Equation', studentWork: 'Zn + H2SO4 → ZnSO4 + H2', status: 'correct', marksAvailable: 2, marksAwarded: 2, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }], verdict: true })).calls[0].prompt;
    assert.ok(sci.includes(R.FINAL_ANSWER_PROMPT_R1) && sci.includes(R.SEPARATE_VALUES_PROMPT_R1), s.id + ': R1 sentences');
    for (const k of Object.keys(R.STATESYM_TEXT)) assert.ok(sci.includes(R.STATESYM_TEXT[k]), s.id + ': R2 ' + k);
    assert.ok(sci.includes('only on a question worth 2 MARKS OR MORE') && sci.includes('Never on a 1-mark question') && sci.includes(R.STATE_SYMBOLS_COMMENT), s.id + ': both limits and the one comment');
    assert.ok(!sci.includes('STATE SYMBOLS (s/l/g/aq): NEVER deduct for their absence'), s.id + ': the superseded sentence is gone on Science');
    const maths = (await run(s, { ...R1_CASES[0], marks: 2 })).calls[0].prompt;
    assert.ok(maths.includes('STATE SYMBOLS (s/l/g/aq): NEVER deduct for their absence') && !maths.includes(R.STATE_SYMBOLS_COMMENT), s.id + ': a Maths request keeps trunk\'s sentences');
    assert.ok(maths.includes(R.FINAL_ANSWER_PROMPT_R1), s.id + ': R1 is every subject');
  });

  test('GRADER-HALFMARK-1 R2 — ' + s.id + ': a 3-mark Science answer with TWO equations lacking state symbols loses ½ ONCE (2.5), typed presentation; the same answer WITH them is 3', async () => {
    const text = 'Write balanced chemical equations, with state symbols, for (i) zinc with dilute sulphuric acid and (ii) iron with copper sulphate solution, and name the type of reaction.';
    const eq = (w, ann) => ({ description: 'Equation', studentWork: w, status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: ann, mistakeType: 'presentation' });
    const without = await run(s, { marks: 3, text, subject: 'Science', verdict: true, steps: [
      eq('Zn + H2SO4 → ZnSO4 + H2', R.STATE_SYMBOLS_COMMENT),
      eq('Fe + CuSO4 → FeSO4 + Cu', '½ State symbols are missing.'),
      { description: 'Type', studentWork: 'Displacement reaction', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] });
    assert.equal(without.result.marksAwarded, 2.5, s.id + ': ½ once, not 1');
    assert.equal(without.result.marksLostByType.presentation, 0.5, s.id + ': presentation (exam technique)');
    const withSym = await run(s, { marks: 3, text, subject: 'Science', verdict: true, steps: [
      { description: 'Equation', studentWork: 'Zn(s) + H2SO4(aq) → ZnSO4(aq) + H2(g)', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
      { description: 'Equation', studentWork: 'Fe(s) + CuSO4(aq) → FeSO4(aq) + Cu(s)', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
      { description: 'Type', studentWork: 'Displacement reaction', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] });
    assert.equal(withSym.result.marksAwarded, 3, s.id + ': with state symbols, full');
  });

  test('GRADER-HALFMARK-1 R2 review should-fix 5 — ' + s.id + ': a state-symbol ½ the model typed CONCEPTUAL / CALCULATION is exam technique, and charged ONCE; a bigger loss on the same step keeps its type', async () => {
    const text = 'Write balanced chemical equations for (i) zinc with dilute sulphuric acid and (ii) iron with copper sulphate solution, and name the type of reaction.';
    const eq = (w, ann, ty, aw = 0.5) => ({ description: 'Equation', studentWork: w, status: 'partial', marksAvailable: 1, marksAwarded: aw, marksDeducted: 1 - aw, teacherAnnotation: ann, mistakeType: ty });
    const r = await run(s, { marks: 3, text, subject: 'Science', verdict: true, steps: [
      eq('Zn + H2SO4 → ZnSO4 + H2', '½ State symbols are missing.', 'conceptual'),
      eq('Fe + CuSO4 → FeSO4 + Cu', '½ Missing state symbols.', 'calculation'),
      { description: 'Type', studentWork: 'Displacement reaction', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] });
    assert.equal(r.result.marksAwarded, 2.5, s.id + ': ½ once');
    assert.equal(r.result.marksLostByType.presentation, 0.5, s.id + ': presentation');
    assert.equal(r.result.marksLostByType.conceptual + r.result.marksLostByType.calculation, 0, s.id);
    const big = await run(s, { marks: 3, text, subject: 'Science', verdict: false, steps: [
      { ...eq('Zn + HCl → ZnCl + H2', '× Wrong reactant and formula; state symbols missing.', 'conceptual', 0), marksDeducted: 1 },
      eq('Fe(s) + CuSO4(aq) → FeSO4(aq) + Cu(s)', '✓', null, 1),
      { description: 'Type', studentWork: 'Displacement reaction', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] });
    assert.equal(big.result.annotatedSteps[0].mistakeType, 'conceptual', s.id + ': a 1-mark loss is not a state-symbol ½');
  });

  test('GRADER-HALFMARK-1 review B3 — ' + s.id + ': a CONCEPTUAL step that ALSO mentions state symbols is never retyped or refunded (ZnSO3 probe: 2.0, as trunk); a state-symbol ½ that is the sole fault is', async () => {
    const text = 'Write the balanced chemical equation for the reaction of zinc with dilute sulphuric acid, and name the type of reaction.';
    const steps = (ann0) => [
      { description: 'Equation', studentWork: 'Zn + H2SO4 → ZnSO3 + H2', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: ann0, mistakeType: 'conceptual' },
      { description: 'State symbols', studentWork: 'Zn + H2SO4 → ZnSO3 + H2', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: R.STATE_SYMBOLS_COMMENT, mistakeType: 'presentation' },
      { description: 'Type', studentWork: 'Displacement reaction', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }];
    const probe = await run(s, { marks: 3, text, subject: 'Science', verdict: false, steps: steps('½ ZnSO3 is the wrong formula for zinc sulphate, and no state symbols.') });
    assert.equal(probe.result.marksAwarded, 2, s.id + ': the wrong formula is never refunded');
    assert.equal(probe.result.annotatedSteps[0].mistakeType, 'conceptual', s.id + ': and stays in Mistake Intelligence');
    assert.equal(probe.result.marksLostByType.conceptual, 0.5, s.id);
    const sole = await run(s, { marks: 3, text, subject: 'Science', verdict: true, steps: steps('½ State symbols are missing.').map((st) => ({ ...st, studentWork: st.studentWork.replace('ZnSO3', 'ZnSO4') })) });
    assert.equal(sole.result.annotatedSteps[0].mistakeType, 'presentation', s.id + ': sole fault — retyped');
    assert.equal(sole.result.marksAwarded, 2.5, s.id + ': and charged once');
  });

  test('GRADER-HALFMARK-1 review N3 — ' + s.id + ': on a 1-mark Science question a state-symbol-only ½ (even typed conceptual, or a blank step) rounds to 1, the slip typed presentation', async () => {
    const text = 'Write the chemical equation for the reaction of zinc with dilute sulphuric acid.';
    for (const [steps, label] of [
      [[{ description: 'Equation', studentWork: 'Zn + H2SO4 → ZnSO4 + H2', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: '½ State symbols are missing.', mistakeType: 'conceptual' }], 'typed conceptual'],
      [[{ description: 'Equation', studentWork: 'Zn + H2SO4 → ZnSO4 + H2', status: 'correct', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
        { description: 'State symbols', studentWork: '', status: 'unattempted', marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, teacherAnnotation: R.STATE_SYMBOLS_COMMENT, mistakeType: null }], 'blank step']]) {
      const r = await run(s, { marks: 1, text, subject: 'Science', verdict: null, steps });
      assert.equal(r.result.marksAwarded, 1, s.id + ' ' + label + ': never a cost at 1 mark');
      assert.ok(r.result.annotatedSteps.some((st) => st.mistakeType === 'presentation'), s.id + ' ' + label + ': typed presentation');
    }
  });

  test('GRADER-HALFMARK-1 R2 — ' + s.id + ': the scheme\'s own "State symbols" point reported as a BLANK step ("unattempted", untyped — 5 of 12 live results, this exact shape) is "missing", typed presentation; the same reply on a Maths request is left as trunk leaves it', async () => {
    const text = 'An iron nail is dipped in copper sulphate solution for 30 minutes. (a) Write the balanced chemical equation for the reaction. (b) Name the type of reaction. (c) State the colour change observed in the solution.';
    const steps = [
      { description: 'Balanced equation', studentWork: '(a) Fe + CuSO4 → FeSO4 + Cu', status: 'correct', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '✓ Correct balanced equation.', mistakeType: null },
      { description: 'State symbols', studentWork: '', status: 'unattempted', marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, teacherAnnotation: R.STATE_SYMBOLS_COMMENT, mistakeType: null },
      { description: 'Type of reaction', studentWork: '(b) It is a displacement reaction.', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
      { description: 'Colour change', studentWork: '(c) The blue colour fades and becomes pale green.', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }];
    const r = await run(s, { marks: 3, text, subject: 'Science', verdict: true, steps });
    assert.equal(r.result.marksAwarded, 2.5, s.id);
    assert.equal(r.result.annotatedSteps[1].status + '/' + r.result.annotatedSteps[1].mistakeType, 'missing/presentation', s.id);
    assert.equal(r.result.marksLostByType.presentation, 0.5, s.id + ': exam technique, never "not attempted"');
    assert.equal(r.result.marksLostByType.unattempted, 0, s.id);
    // live variant (B2X eval, 9 Dec 2026): the blank step's description names the EQUATION the question asks for — the
    // knowledge-evidence pass must not send it back to "unattempted"
    const named = await run(s, { marks: 3, text, subject: 'Science', verdict: true, steps: steps.map((st, i) => (i === 1 ? { ...st, description: 'State symbols in the balanced chemical equation' } : st)) });
    assert.equal(named.result.annotatedSteps[1].status + '/' + named.result.annotatedSteps[1].mistakeType, 'missing/presentation', s.id + ': description names the equation');
    assert.equal(named.result.marksLostByType.presentation, 0.5, s.id);
    // live variant (B3X eval): the blank step carries NO marksAvailable and NO marksDeducted — the ledger charges it later
    const bare = await run(s, { marks: 3, text, subject: 'Science', verdict: true, steps: steps.map((st, i) => (i === 1 ? { ...st, description: 'State symbols in the chemical equation', marksAvailable: undefined, marksDeducted: 0 } : st)) });
    assert.equal(bare.result.marksAwarded, 2.5, s.id);
    assert.equal(bare.result.annotatedSteps[1].status + '/' + bare.result.annotatedSteps[1].mistakeType, 'missing/presentation', s.id + ': no marksAvailable / marksDeducted');
    assert.equal(bare.result.marksLostByType.presentation, 0.5, s.id);
    // live variant (follow-up A/B, raw reply captured): the model already reported the blank step "missing" + presentation,
    // studentWork null — the knowledge-evidence pass must not send it to "unattempted"
    const already = await run(s, { marks: 3, text, subject: 'Science', verdict: true, steps: steps.map((st, i) => (i === 1 ? { ...st, description: 'state symbols in the chemical equation', studentWork: null, status: 'missing', mistakeType: 'presentation' } : st)) });
    assert.equal(already.result.annotatedSteps[1].status + '/' + already.result.annotatedSteps[1].mistakeType, 'missing/presentation', s.id + ': the model\'s own missing/presentation stands');
    assert.equal(already.result.marksLostByType.presentation, 0.5, s.id);
    const maths = await run(s, { marks: 3, text, subject: 'Maths', verdict: true, steps });
    assert.equal(maths.result.marksAwarded, 2.5, s.id + ': no mark moves');
    assert.equal(maths.result.marksLostByType.presentation + maths.result.marksLostByType.unattempted, 0.5, s.id);
  });
}

test('GRADER-HALFMARK-1 R1 — the OBJECTIVE invariant is untouched: a 1-mark MCQ is 0 or full on the option alone; uploaded working changes nothing', () => {
  const mcq = { qNumber: 1, marks: 1, objective: true, questionText: 'The zeroes of x² + x − 20 are (a) 4, 5 (b) 4, −5 (c) −4, 5 (d) −4, −5', options: ['4, 5', '4, −5', '−4, 5', '−4, −5'], correctOption: 'b' };
  const raw = (pick, verdict) => ({ addressesQuestion: 'yes', finalAnswerCorrect: verdict, annotatedSteps: [
    { description: 'Working', studentWork: 'x² + x − 20 = (x + 5)(x − 4)', status: 'partial', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '½', mistakeType: 'silly' },
    { description: 'Option', studentWork: pick, status: 'partial', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '½', mistakeType: null }] });
  for (const off of [false, true]) {
    const old = process.env.GRADER_HALFMARK_1M_DISABLED;
    if (off) process.env.GRADER_HALFMARK_1M_DISABLED = '1'; else delete process.env.GRADER_HALFMARK_1M_DISABLED;
    try {
      const right = normaliseQuestionResult(mcq, raw('(b)', true), { acceptsV2: true });
      const wrong = normaliseQuestionResult(mcq, raw('(a)', false), { acceptsV2: true });
      assert.equal(right.marksAwarded, 1);
      assert.equal(wrong.marksAwarded, 0);
      assert.ok(right.objective && !right.teacherNote.includes(R.ONE_MARK_NOTE), 'the objective clamp decides; R1 adds nothing');
    } finally { if (old === undefined) delete process.env.GRADER_HALFMARK_1M_DISABLED; else process.env.GRADER_HALFMARK_1M_DISABLED = old; }
  }
});

test('GRADER-HALFMARK-1 R1 — an accepted departure / arithmetic finding blocks FULL on a 1-mark answer even when the model says "right"', () => {
  const q = { qNumber: 1, marks: 1, questionText: 'Find 12 × 13.' };
  const r = normaliseQuestionResult(q, { addressesQuestion: 'yes', finalAnswerCorrect: true, annotatedSteps: [
    { description: 'Product', studentWork: '12 × 13 = 146', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] }, { acceptsV2: true });
  assert.equal(r.marksAwarded, 0, 'a false equality the server found: 0, not ½ and not 1');
});

/* ── R2 deterministic: "½ once" is a FORMAT_ONCE class, and it is the PROMPT that scopes it (Science, ≥ 2 marks) ───── */
test('GRADER-HALFMARK-1 R2 — the state-symbol class matches the one comment and the model\'s ways of saying it; never a balancing comment', () => {
  const { FORMAT_ONCE_STATESYM } = require('./postprocess.cjs');
  for (const t of [R.STATE_SYMBOLS_COMMENT, '½ State symbols are missing.', '½ Missing state symbols.', '½ Equation written without state symbols (s), (aq).', '½ state-symbols not given']) assert.ok(FORMAT_ONCE_STATESYM.re.test(t), t);
  for (const t of ['✓ State symbols correct.', R.BALANCING_CHARGE_ANNOTATION, '½ Write the unit (cm³).']) assert.ok(!FORMAT_ONCE_STATESYM.re.test(t), t);
});

/* ── Kill switches, byte-for-byte against trunk c701fd66 ─────────────────────────────────────────────────────────────
   The rulebook (prompt.cjs rulesText) sha256 on trunk c701fd66832b8d9aba68e96e8f93c9476a845c06, measured 9 Dec 2026 by
   rendering trunk's own prompt.cjs (git archive c701fd66 lazytopper/server) with these exact arguments. With BOTH switches
   set the rulebook is byte-identical to trunk for every transport and subject mode; the Maths pinned REQUEST is checked by
   routes/checkSolution.test.cjs §7.1 (spawned below). */
const TRUNK_C701_RULEBOOK = {
  'typedOnly/science': '29992c7e24f9172638ac2de923dea2af546189c0ce343ea7abbd125f15db0533',
  'typedOnly/auto': '80a548c764571cdcb5ca47dc195493605a29c15973e5eed51daeb522f4239dcf',
  'typedOnly/maths': 'b05f7ce34c6383da54bbab7fde643210980174dfd54695e1b81846c469245d88',
  'perQuestionParts/science': '6bfbfdd0c2fb6eb9f6e66d7292e7002cfd2b38264ca674e924cf7c3b93af638d',
  'perQuestionParts/auto': '0c85141a5ccd8cbd320f252947ee948ba33472641c5a001fefabb14f3e5ce543',
  'perQuestionParts/maths': 'e9ae7f406bdf57d85266115b4c6a246f0ea47103cafb965579f79489ca9aae72',
  'document/science': 'bfb90bc790511b5c86b8077e1f84d3a7d67f0ca425f8a7393611edd4dea2abbd',
  'document/auto': '5d3a1714379923a135aa07fced01427e16ef737f7d60786c6ffe288bb639c736',
  'document/maths': 'b2904a15be9e4d2200ba6719ab8675c9d1b04b17f0ea8889ee2567a52ba6d936',
};
const RULEBOOK_SHAS = `
  const crypto = require('crypto');
  const P = require(${JSON.stringify(path.join(__dirname, 'prompt.cjs'))});
  const out = {};
  for (const transport of ['typedOnly', 'perQuestionParts', 'document']) for (const subjectMode of ['science', 'auto', 'maths']) {
    out[transport + '/' + subjectMode] = crypto.createHash('sha256').update(P.rulesText({ transport, hasAnyTyped: true, anyScheme: false, subjectMode, docMime: 'application/pdf' })).digest('hex');
  }
  process.stdout.write(JSON.stringify(out));`;
const shasUnder = (extraEnv) => {
  const env = { ...process.env, ...extraEnv };
  delete env.GRADER_SCIFACT_1_DISABLED; delete env.GRADER_TYPE_1_DISABLED; delete env.GRADING_SECOND_LOOK_DISABLED;
  const out = spawnSync(process.execPath, ['-e', RULEBOOK_SHAS], { encoding: 'utf8', env });
  assert.equal(out.status, 0, out.stderr);
  return JSON.parse(out.stdout);
};

// GRADER-SETUP-B-1 (12 Dec 2026): c701fd66 predates the SETUP-B rulebook text, so a comparison with c701fd66 also sets
// GRADER_SETUP_B_DISABLED=1 (that switch's own byte-identity is pinned in core.test.cjs §SB.0).
test('GRADER-HALFMARK-1 kill switches — BOTH set: the rulebook is BYTE-IDENTICAL to trunk c701fd66 on every transport and subject', () => {
  assert.deepEqual(shasUnder({ GRADER_HALFMARK_1M_DISABLED: '1', GRADER_STATESYM_DISABLED: '1', GRADER_SETUP_B_DISABLED: '1' }), TRUNK_C701_RULEBOOK);
});

test('GRADER-HALFMARK-1 kill switches — each alone restores ITS OWN sentences: R1 off leaves only Science/mixed moved (R2); R2 off moves every subject (R1)', () => {
  const r1Off = shasUnder({ GRADER_HALFMARK_1M_DISABLED: '1', GRADER_SETUP_B_DISABLED: '1' }); // compared with c701fd66 below
  const r2Off = shasUnder({ GRADER_STATESYM_DISABLED: '1' });
  const on = shasUnder({});
  for (const k of Object.keys(TRUNK_C701_RULEBOOK)) {
    const maths = k.endsWith('/maths');
    assert.equal(r1Off[k] === TRUNK_C701_RULEBOOK[k], maths, k + ': with R1 off only Maths is trunk (R2 is Science/mixed only)');
    assert.notEqual(r2Off[k], TRUNK_C701_RULEBOOK[k], k + ': R1 is every subject');
    assert.notEqual(on[k], TRUNK_C701_RULEBOOK[k], k + ': the default moved');
    if (maths) assert.equal(r2Off[k], on[k], k + ': R2 never reaches a Maths rulebook');
  }
  // the default rulebook is this process's (switches unset in CI)
  assert.equal(crypto.createHash('sha256').update(rulesText({ transport: 'typedOnly', hasAnyTyped: true, anyScheme: false, subjectMode: 'science', docMime: 'application/pdf' })).digest('hex'), on['typedOnly/science']);
});

test('GRADER-HALFMARK-1 kill switches — the pinned Maths REQUEST (routes/checkSolution.test.cjs §7.1) is trunk\'s sha under GRADER_HALFMARK_1M_DISABLED=1', () => {
  const env = { ...process.env, GRADER_HALFMARK_1M_DISABLED: '1', GRADER_STATESYM_DISABLED: '1', GRADER_SETUP_B_DISABLED: '1' };
  delete env.NODE_TEST_CONTEXT;
  delete env.GRADER_SCIFACT_1_DISABLED; delete env.GRADER_TYPE_1_DISABLED; delete env.GRADING_SECOND_LOOK_DISABLED;
  const out = spawnSync(process.execPath, ['--test', '--test-name-pattern=§7.1 ★★ ACCEPTANCE', path.join(__dirname, '..', 'routes', 'checkSolution.test.cjs')], { encoding: 'utf8', env });
  assert.equal(out.status, 0, out.stdout.slice(-1500));
  assert.match(out.stdout, /# pass [1-9]/, 'the pinned-prompt test actually RAN');
  assert.match(out.stdout, /# fail 0/);
  const src = require('fs').readFileSync(path.join(__dirname, '..', 'routes', 'checkSolution.test.cjs'), 'utf8');
  assert.ok(src.includes('b62ba756a93bf7197c9f2467a93151186f96113e901a201358ef34abfe26bf52'), 'trunk c701fd66\'s default sha stays pinned');
});

test('GRADER-HALFMARK-1 R2 kill switch — GRADER_STATESYM_DISABLED=1 drops the "½ once" state-symbol class (two deductions stand, as trunk)', () => {
  const script = `
    const { normaliseQuestionResult } = require(${JSON.stringify(path.join(__dirname, 'postprocess.cjs'))});
    const R = require(${JSON.stringify(path.join(__dirname, 'rules.cjs'))});
    const eq = (w, ann) => ({ description: 'Equation', studentWork: w, status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: ann, mistakeType: 'presentation' });
    const r = normaliseQuestionResult({ qNumber: 1, marks: 3, subject: 'Science', questionText: 'Write the two equations.' }, { addressesQuestion: 'yes', finalAnswerCorrect: true, annotatedSteps: [
      eq('Zn + H2SO4 → ZnSO4 + H2', R.STATE_SYMBOLS_COMMENT), eq('Fe + CuSO4 → FeSO4 + Cu', '½ State symbols are missing.'),
      { description: 'Type', studentWork: 'Displacement', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] }, { acceptsV2: true });
    process.stdout.write(String(r.marksAwarded));`;
  const marksUnder = (env) => spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', env: { ...process.env, ...env } }).stdout;
  assert.equal(marksUnder({ GRADER_STATESYM_DISABLED: '1' }), '2', 'trunk: each deduction stands');
  assert.equal(marksUnder({ GRADER_STATESYM_DISABLED: '' }), '2.5', 'R2: ½ once');
});

test('GRADER-HALFMARK-1 review should-fix 1 — a trunk sentence that has MOVED never throws: the rule keeps its trunk text and the miss is recorded', () => {
  const misses = [];
  assert.equal(R.swapExact('abc trunk text', 'not here', 'NEW', 'X', (l) => misses.push(l)), 'abc trunk text');
  assert.equal(R.swapExact('a b a', 'a', 'NEW', 'Y', (l) => misses.push(l)), 'a b a', 'twice is a miss too');
  assert.deepEqual(misses, ['X', 'Y']);
  assert.equal(R.swapExact('one sentence here', 'sentence', 'rule', 'Z', () => assert.fail('no miss')), 'one rule here');
  // the default recorder never throws and does not record anything for this process's real rulebook
  assert.deepEqual(R.SWAP_MISSES, [], 'every R1 / R2 trunk sentence was found exactly once at load');
  assert.doesNotThrow(() => R.swapExact('x', 'y', 'z', 'TEST_LABEL'));
  R.SWAP_MISSES.length = 0;
});

test('GRADER-HALFMARK-1 review should-fix 8 — GRADER_HALFMARK_1M_DISABLED=1 at PROCESS START turns the snap off too (not only the prompt)', () => {
  const script = `
    const { normaliseQuestionResult } = require(${JSON.stringify(path.join(__dirname, 'postprocess.cjs'))});
    const r = normaliseQuestionResult({ qNumber: 1, marks: 1, questionText: 'Write the zeroes of x² + x − 20.' }, { addressesQuestion: 'yes', finalAnswerCorrect: false, annotatedSteps: [
      { description: 'Zeroes', studentWork: 'x = 4, 5', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: '½', mistakeType: 'calculation' }] }, { acceptsV2: true });
    process.stdout.write(String(r.marksAwarded));`;
  const env = { ...process.env, GRADER_HALFMARK_1M_DISABLED: '1' };
  assert.equal(spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', env }).stdout, '0.5');
  delete env.GRADER_HALFMARK_1M_DISABLED;
  assert.equal(spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', env }).stdout, '0');
});

test('GRADER-HALFMARK-1 review N1 — "Simplify: (a)…(d)" sub-parts in options[] with "Ans: (d)" are never upgraded to objective', () => {
  const r = normaliseQuestionResult({ qNumber: 1, marks: 1, objective: false, questionText: 'Simplify: (a) (3+√3)(2+√2) (b) (√5+√2)² (c) (√11+√7)(√11−√7) (d) (3+√3)(3−√3)', options: ['(3+√3)(2+√2)', '(√5+√2)²', '(√11+√7)(√11−√7)', '(3+√3)(3−√3)'] },
    { addressesQuestion: 'yes', finalAnswerCorrect: true, annotatedSteps: [{ description: 'Answer', studentWork: 'Ans: (d) 6', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] }, { acceptsV2: true });
  assert.ok(!r.objective);
  const t = normaliseQuestionResult({ qNumber: 1, marks: 1, objective: false, questionText: 'Simplify: (a) (3+√3)(2+√2) (b) (√5+√2)² (c) (√11+√7)(√11−√7) (d) (3+√3)(3−√3)' },
    { addressesQuestion: 'yes', finalAnswerCorrect: true, annotatedSteps: [{ description: 'Answer', studentWork: 'Ans: (d) 6', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] }, { acceptsV2: true });
  assert.ok(!t.objective, 'the text shape detect rejects is not upgraded either');
});

test('GRADER-HALFMARK-1 review N2 — an upgraded MCQ whose pick was read but whose right option no one stated says so honestly (not "we could not read your option")', () => {
  const r = normaliseQuestionResult({ qNumber: 1, marks: 1, objective: false, questionText: 'Which of the following is a prime number?\n(a) 4\n(b) 6\n(c) 7\n(d) 9', textAnswer: 'Ans: (c) 7' },
    { addressesQuestion: 'yes', annotatedSteps: [{ description: 'Answer', studentWork: 'Ans: (c) 7', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null }] }, { acceptsV2: true });
  assert.equal(r.objective, true);
  assert.equal(r.objectiveResolved, false);
  assert.equal(r.teacherNote, R.OPTION_UNCONFIRMED_NOTE);
});
