'use strict';
// server/grading/core.test.cjs — GRADER-CORE-1 PR-2: the ONE grading core, pinned end to end.
//
// Drives the REAL route adapters (server/routes/checkSolution.cjs) over the REAL core
// (server/grading/*.cjs) with a stubbed callGemini: no network, no model call, a fixed fence
// nonce unless a test says otherwise, deterministic fixtures only. Sections:
//   §C1 one core, one prompt builder — a single question is a set of one
//   §C2 ECF and departures (owner rulings 2 and 3, scoped per PART)
//   §C3 unattempted, withdrawn, state symbols, comments made true (rulings 4, 5, 7)
//   §C4 deterministic verification after the model (arithmetic, stored final answer)
//   §C5 objective scoring (case collisions, hedges, last declaration, recorded pick)
//   §C6 per-request fences and the injected-instruction withhold
//   §C7 the acceptsV2 opt-in, single-question couldNotRead, marksLostByType
//   §P0 OR-LIVE R5: an unanswered question never earns scheme-copied marks
//   §C3b answer-question mismatch (evidence-gated)
//   §MODEL the grading-only model, its thinking budget, the counted fallback, the header
//   §ROUTER per-question routing (owner configuration (c))
// Every section carries at least one CONTROL: the same fixture without the trigger behaves
// differently, so the assertion is able to fail. This file replaces checkSolution.test.cjs
// §13–§17 (port) and §19, which pinned the retired two-prompt / positional-departure doctrine.
//
// Run: node --test server/grading/core.test.cjs   (from lazytopper/)

// LOCATE-FIRST-1: this harness stubs the model with a queue of GRADING replies; the locate call (one per one-document
// paper) would consume one of them. The locate step is tested in locate.test.cjs; here it is switched OFF explicitly,
// which restores the trunk request byte-for-byte (the kill switch).
process.env.GRADING_LOCATE_DISABLED = '1';
const test = require('node:test');
const assert = require('node:assert/strict');

const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');
const grading = require('./index.cjs');
// GRADER-SETUP-B-1 (owner rulings 12 Dec 2026): GRADER_SETUP_B_DISABLED=1 restores the previous rules (ruling 3 of 5 Oct 2026).
const SETUP_B_OFF = process.env.GRADER_SETUP_B_DISABLED === '1';
const O = require('../routes/objectiveScoring.cjs');
const { falseEqualities, compareFinalAnswer, fudgedFactorisation } = require('./verify.cjs');
const { copiesScheme } = require('./postprocess.cjs');
const { chooseNonce } = require('./fence.cjs');
const { resolveGradingModel, isModelUnavailable } = require('./modelConfig.cjs');
const FIXTURES = require('./objectiveParity.fixtures.json');

/* ── harness ──────────────────────────────────────────────────────────────── */

function lenientExtract(text) {
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
}

/**
 * @param {{ replies?: Array, reply?: Function, deps?: object }} opts
 *   replies: one model reply per call (last repeats); an Error instance is thrown.
 *   reply:   ({ model, contents, genConfig, prompt }) => reply | Error, for routed tests.
 */
function harness({ replies = [{}], reply = null, deps = {} } = {}) {
  const calls = [];
  const counters = [];
  const headers = {};
  let captured = null;
  const textOf = (contents) => contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
  const route = createCheckSolutionRoute({
    sendJson: (_res, status, body) => { captured = { status, body }; },
    readJson: async (req) => req,
    callGemini: async (model, contents, genConfig) => {
      calls.push({ model, contents, genConfig });
      // PR-3: a reply function may be async (a held / slow / never-answering model call).
      const r = reply ? await reply({ model, contents, genConfig, prompt: textOf(contents) }) : replies[Math.min(calls.length - 1, replies.length - 1)];
      if (r instanceof Error) throw r;
      return { text: typeof r === 'string' ? r : JSON.stringify(r), raw: {} };
    },
    GEMINI_MODEL: 'test-model',
    ACTIVE_PROVIDER: 'test',
    isStubMode: () => false,
    extractJsonObjectFromText: lenientExtract,
    buildGeminiImagePart: ({ mimeType, base64 }) => ({ inlineData: { mimeType, data: base64 } }),
    validateMentorImagePayload: () => ({ ok: true }),
    makeFenceNonce: () => 'testnonce',
    telemetry: { increment: (k, v) => counters.push([k, v]) },
    ...deps,
  });
  const res = { setHeader: (k, v) => { headers[k] = v; } };
  return {
    calls, counters, headers, res,
    single: async (p) => { captured = null; await route.handleCheckSolution(p, res); return captured; },
    sheet: async (p) => { captured = null; await route.handleGradeWorksheet(p, res); return captured; },
    prompt: (i = 0) => textOf(calls[i].contents),
  };
}

const QT = 'Solve x^2 - 2x - 8 = 0 by factorisation.';
const TOPIC = 'Quadratic Equations';
const TYPED = 'x^2 - 4x + 2x - 8 = 0, so (x - 4)(x + 2) = 0, x = 4 or x = -2';
const S = (o = {}) => ({ description: 'Step', studentWork: 'x = 4', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'Good.', mistakeType: null, correctedWorking: null, ...o });
const R = (qNumber, annotatedSteps, o = {}) => ({ qNumber, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps, teacherNote: 'Note.', ...o });
const REPLY = (...results) => ({ results, summary: 'Summary.' });
const single = (o = {}) => ({ question: QT, marks: 3, subject: 'Maths', topic: TOPIC, textAnswer: TYPED, ...o });
const sq = (qNumber, o = {}) => ({ qNumber, marks: 3, topic: TOPIC, topicLabel: TOPIC, questionText: QT, textAnswer: TYPED, ...o });
const sheet = (questions, o = {}) => ({ worksheetId: 'ws', subject: 'Maths', questions, ...o });
const PHOTO = { imageBase64: 'UEhPVE8=', imageMimeType: 'image/jpeg' };
const V2_KEYS = ['answerMismatch', 'departureKind', 'marksLostByType', 'rubric', 'objectiveResolved'];
const lostSum = (m) => Object.values(m).reduce((a, b) => a + b, 0);
const GENOTYPES = ['TTWW', 'TTww', 'TtWW', 'TtWw'];
const MCQ = (o = {}) => sq(1, { marks: 1, section: 'A', format: 'mcq', questionText: 'Which option is correct for this cross?', options: GENOTYPES, answer: 'TtWW', textAnswer: 'typed working', ...o });

/* ══ §C1 · ONE CORE — a single question is a set of one ══════════════════════ */

// Departure in part (ii), an arithmetic slip in part (i): post-processing changes the marks,
// so identical outputs below prove both endpoints ran the SAME post-processing.
const PARITY_STEPS = [
  S({ part: '(i)', description: 'Forms the equation', studentWork: 'x^2 - 2x - 8 = 0' }),
  S({ part: '(i)', description: 'Splits the middle term', studentWork: '1232/308 = 8' }),
  S({ part: '(ii)', description: 'Solves', studentWork: 'Solves x^2 + 2x - 8 = 0 instead', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual', isDeparture: true, departureKind: 'different-problem' }),
  S({ part: '(ii)', description: 'Concludes', studentWork: 'x = 2' }),
];

test('§C1.1 a typed one-question input reaches the model as BYTE-IDENTICAL contents through both endpoints', async () => {
  const h = harness({ replies: [REPLY(R(1, PARITY_STEPS))] });
  await h.single(single({ marks: 4 }));
  await h.sheet(sheet([sq(1, { marks: 4 })]));
  assert.equal(h.calls.length, 2);
  assert.deepEqual(h.calls[0].contents, h.calls[1].contents);
  assert.equal(h.calls[0].genConfig.responseSchema, h.calls[1].genConfig.responseSchema, 'ONE schema object');
  assert.equal(h.calls[0].genConfig.temperature, 0);
  // CONTROL: a different subject changes the subject checklist, so equality is not a constant.
  await h.sheet(sheet([sq(1, { marks: 4 })], { subject: 'Science' }));
  assert.notDeepEqual(h.calls[0].contents, h.calls[2].contents);
});

test('§C1.2 PARITY: identical marksAwarded, step marks/statuses, mistakeSummary and note on both endpoints (legacy and v2)', async () => {
  for (const acceptsV2 of [false, true]) {
    const h = harness({ replies: [REPLY(R(1, PARITY_STEPS))] });
    const a = (await h.single(single({ marks: 4, acceptsV2 }))).body;
    const b = (await h.sheet(sheet([sq(1, { marks: 4 })], { acceptsV2 }))).body.results[0];
    // PR-2b (targeted round): an arithmetic flag costs ½, the smallest CBSE unit (was a whole mark).
    assert.equal(a.marksAwarded, 1.5, 'model sum 3; the departure zeroes 1 and the arithmetic flag ½');
    for (const k of ['marksAwarded', 'totalMarks', 'percentage', 'annotatedSteps', 'mistakeSummary', 'teacherNote', 'questionDepartureError', 'objective']) {
      assert.deepEqual(a[k], b[k], k + ' differs between endpoints (acceptsV2=' + acceptsV2 + ')');
    }
    if (acceptsV2) for (const k of V2_KEYS) assert.deepEqual(a[k], b[k], k);
    assert.deepEqual(a.annotatedSteps.map((s) => [s.status, s.marksAwarded]), [['correct', 1], ['partial', 0.5], ['incorrect', 0], ['correct', 0]]);
    assert.deepEqual(a.mistakeSummary, { conceptual: 1, calculation: 1, silly: 0, presentation: 0, departure: 1 });
  }
});

test('§C1.3 ONE rulebook: every shared rule ships verbatim on the typed, per-question-photo and document transports', async () => {
  const h = harness({ replies: [REPLY(R(1, [S()]))] });
  await h.single(single());
  await h.single(single({ textAnswer: '', ...PHOTO }));
  await h.sheet(sheet([sq(1, { textAnswer: '' })], { imageBase64: 'UERG', imageMimeType: 'application/pdf' }));
  for (let i = 0; i < 3; i += 1) {
    for (const rule of ['MISTAKE_TAXONOMY_PROMPT', 'READING_FIDELITY_PROMPT', 'ECF_RULES_PROMPT', 'DEPARTURE_RULES_PROMPT', 'PARTS_PROMPT', 'UNATTEMPTED_AND_WITHDRAWN_PROMPT', 'ANSWER_MISMATCH_PROMPT', 'PRESENTATION_PROMPT', 'OBJECTIVE_PROMPT', 'COMMENTS_TRUTH_PROMPT']) {
      assert.ok(h.prompt(i).includes(grading[rule]), rule + ' missing from call ' + i);
    }
  }
});

test('§C1.4 the bare single-question reply shape is accepted on the SINGLE endpoint only', async () => {
  const bare = { annotatedSteps: [S()], teacherNote: 'Note.' };
  const h = harness({ replies: [bare] });
  assert.equal((await h.single(single())).body.ok, true);
  assert.equal(h.calls.length, 1);
  // CONTROL: the set endpoint gates on results[], so the same reply is a parse miss twice.
  const w = await h.sheet(sheet([sq(1)]));
  assert.equal(h.calls.length, 3);
  assert.equal(w.body.ok, false);
});

/* ══ §C2 · ECF AND DEPARTURES (rulings 2 and 3, per PART) ════════════════════ */

const PART_STEPS = (fourthPart) => [
  S({ part: '(i)', studentWork: 'x^2 - 2x - 8 = 0' }),
  S({ part: '(i)', studentWork: 'Explains respiration instead', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual', isDeparture: true, departureKind: 'different-problem' }),
  S({ part: '(i)', studentWork: 'x = 4' }),
  S({ part: fourthPart, studentWork: 'x = -2' }),
];

test('§C2.1 a departure in part (i) zeroes the later (i) step and NOT the later part (ii) step', async () => {
  const h = harness({ replies: [REPLY(R(1, PART_STEPS('(ii)')))] });
  const r = (await h.single(single({ marks: 4, acceptsV2: true }))).body;
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [1, 0, 0, 1]);
  assert.equal(r.marksAwarded, 2);
  assert.equal(r.departureKind, 'different-problem');
  assert.equal(r.questionDepartureError, true);
  assert.ok(r.teacherNote.endsWith(grading.DEPARTURE_LINES['different-problem']));
  assert.deepEqual(r.annotatedSteps.map((s) => s.part), ['(i)', '(i)', '(i)', '(ii)']);
});

test('§C2.2 CONTROL: the same fourth step labelled part (i) IS zeroed', async () => {
  const h = harness({ replies: [REPLY(R(1, PART_STEPS('(i)')))] });
  const r = (await h.single(single({ marks: 4 }))).body;
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [1, 0, 0, 0]);
  assert.equal(r.marksAwarded, 1);
});

const MISCOPY = (dep = {}) => [
  S({ description: 'Copies the equation', studentWork: 'x^2 - 2x - 5 = 0', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'silly', ...dep }),
  S({ description: 'Applies the formula', studentWork: 'x = (2 ± √24)/2' }),
  S({ description: 'Simplifies', studentWork: 'x = 1 ± √6' }),
  S({ description: 'States roots', studentWork: 'x = 1 + √6 or x = 1 - √6' }),
];

test('§C2.3 a miscopied value is ONE silly mistake; the later correct ECF steps keep every mark', async () => {
  const h = harness({ replies: [REPLY(R(1, MISCOPY(), { finalAnswerCorrect: false }))] });
  const r = (await h.single(single({ marks: 4, acceptsV2: true }))).body;
  // PR-2b (targeted round, half-mark weighting): the miscopy is penalised ONCE at ½ — every
  // examiner-verified key charges a miscopy ½ (owner Q2, GS-M07-a, GS-SUP-03, CP01-Q05, CP02-Q05,
  // CP03-Q08) — never the whole 1-mark step the model put it on.
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [0.5, 1, 1, 1]);
  assert.equal(r.marksAwarded, 3.5);
  assert.deepEqual(r.mistakeSummary, { conceptual: 0, calculation: 0, silly: 1, presentation: 0, departure: 0 });
  assert.equal(r.questionDepartureError, false);
  assert.deepEqual(r.marksLostByType, { conceptual: 0, calculation: 0, silly: 0.5, presentation: 0, unattempted: 0, untyped: 0 });
});

test('§C2.4 a departure flag WITHOUT a valid kind (absent, or "miscopy") zeroes nothing and says nothing', async () => {
  for (const dep of [{ isDeparture: true }, { isDeparture: true, departureKind: 'miscopy' }]) {
    const h = harness({ replies: [REPLY(R(1, MISCOPY(dep), { finalAnswerCorrect: false }))] });
    const r = (await h.single(single({ marks: 4, acceptsV2: true }))).body;
    assert.equal(r.marksAwarded, 3.5, JSON.stringify(dep)); // PR-2b: the miscopy costs ½ (§C2.3)
    assert.equal(r.departureKind, null);
    assert.equal(r.questionDepartureError, false);
    assert.ok(!r.teacherNote.includes(grading.DEPARTURE_LINES['different-problem']));
  }
});

test('§C2.5 CONTROL: the same step with departureKind "different-problem" zeroes the later steps', async () => {
  const h = harness({ replies: [REPLY(R(1, MISCOPY({ isDeparture: true, departureKind: 'different-problem' }), { finalAnswerCorrect: false }))] });
  const r = (await h.single(single({ marks: 4, acceptsV2: true }))).body;
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [0, 0, 0, 0]);
  assert.equal(r.departureKind, 'different-problem');
  // the departure is charged ONCE, on its own step: zeroed steps carry no deduction or count
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksDeducted), [1, 0, 0, 0]);
  assert.equal(r.mistakeSummary.departure, 1);
});

test('§C2.6 a return (isReturn) restores marks from that step on, and the note uses the RETURN sentence for its kind', async () => {
  const steps = MISCOPY({ isDeparture: true, departureKind: 'invalid-method' });
  steps[2] = { ...steps[2], isReturn: true };
  const h = harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: false }))] });
  const r = (await h.single(single({ marks: 4, acceptsV2: true }))).body;
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [0, 0, 1, 1]);
  assert.equal(r.departureKind, 'invalid-method');
  assert.ok(r.teacherNote.endsWith(grading.DEPARTURE_RETURN_LINES['invalid-method']));
  assert.notEqual(grading.DEPARTURE_LINES['invalid-method'], grading.DEPARTURE_LINES['different-problem']);
});

test('§C2.7 two departures in ONE part are a contradiction and fail safe to no departure in that part', async () => {
  const steps = MISCOPY({ isDeparture: true, departureKind: 'different-problem' });
  steps[2] = { ...steps[2], isDeparture: true, departureKind: 'invalid-method' };
  const h = harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: false }))] });
  const r = (await h.single(single({ marks: 4, acceptsV2: true }))).body;
  assert.equal(r.marksAwarded, 3.5); // PR-2b: no departure stands, so the miscopy costs ½ (§C2.3)
  assert.equal(r.departureKind, null);
});

// GRADER-SETUP-B-1 (owner ruling 12 Dec 2026, option B — supersedes ruling 3): a wrong SET-UP loses the set-up step AND the
// steps that depend on it. WHICH steps depend on it is the MODEL's judgement (the prompt): the server never zeroes a step the
// model credited for a set-up error. The reply below is the old ruling-3 shape (solving steps credited), so its marks are kept on
// both settings — the recorded set-up error also explains the wrong final answer, so B5 does not fire (§SB.5). The option-B reply
// shape (dependent steps 0) and its follow-through are pinned in §SB.1.
test('§C2.8 a wrongly FORMED equation: the prompt states the option-B rule (the old ruling 3 under the kill switch); the reply\'s own marks are kept and the retired doctrine is gone', async () => {
  const steps = [
    S({ description: 'Forms the equation', studentWork: 'x + (x + 2) = 30', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual' }),
    S({ description: 'Solves it', studentWork: '2x = 28, x = 14' }),
    S({ description: 'States the numbers', studentWork: 'The numbers are 14 and 16' }),
  ];
  const h = harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: false }))] });
  const r = (await h.single(single())).body;
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [0, 1, 1]);
  assert.equal(r.marksAwarded, 2);
  const p = h.prompt();
  if (SETUP_B_OFF) assert.ok(p.includes('(c) FORMED WRONGLY'));
  else {
    assert.ok(p.includes('(c) WRONG SET-UP (owner ruling, 12 Dec 2026)') && !p.includes('(c) FORMED WRONGLY'));
    assert.ok(p.includes('solving the wrong equation correctly earns NOTHING'));
  }
  assert.ok(p.includes('Any other miscopy is NEVER a departure and never zeroes later work.'));
  assert.ok(p.includes('A miscopy that changes NO value used in the working (an immaterial transcription) is NOT penalised at all.'), 'D26: the immaterial miscopy rule');
  assert.ok(p.includes('is answering a DIFFERENT PROBLEM (departureKind "different-problem")'), 'D26: a miscopy that removes what is tested');
  assert.ok(p.includes('DEPARTURE — ONLY TWO KINDS ZERO LATER WORK'));
  for (const retired of ['ECF_POLICY_V2', 'QUESTION MISCOPY', 'award ZERO for every step below it']) assert.ok(!p.includes(retired), retired);
});

/* ══ §C3 · UNATTEMPTED, WITHDRAWN, STATE SYMBOLS, COMMENTS MADE TRUE ═════════ */

const WITHDRAWN_STEPS = [
  S({ part: '(i)', studentWork: 'x = 7 (struck through)', status: 'withdrawn', marksAwarded: 1, marksDeducted: 1, mistakeType: 'calculation' }),
  S({ part: '(i)', studentWork: 'x = 4', marksAwarded: 2 }),
  S({ part: '(ii)', studentWork: "Don't know", status: 'unattempted', marksAwarded: 1, marksAvailable: 1, mistakeType: 'conceptual' }),
];

test('§C3.1 v2: a withdrawn step is shown with 0/0/0 and never assessed; an unattempted step is "unattempted", untyped, unearned', async () => {
  const h = harness({ replies: [REPLY(R(1, WITHDRAWN_STEPS))] });
  const r = (await h.single(single({ acceptsV2: true }))).body;
  assert.deepEqual(r.annotatedSteps.map((s) => s.status), ['withdrawn', 'correct', 'unattempted']);
  const [w, , u] = r.annotatedSteps;
  assert.deepEqual([w.marksAvailable, w.marksAwarded, w.marksDeducted, w.mistakeType], [0, 0, 0, null]);
  assert.deepEqual([u.marksAwarded, u.marksDeducted, u.mistakeType], [0, 1, null]);
  assert.equal(r.marksAwarded, 2);
  assert.deepEqual(r.mistakeSummary, { conceptual: 0, calculation: 0, silly: 0, presentation: 0, departure: 0 });
  assert.equal(r.marksLostByType.unattempted, 1);
});

test('§C3.2 legacy: the withdrawn step is ABSENT (re-indexed) and "unattempted" is mapped to "missing"', async () => {
  const h = harness({ replies: [REPLY(R(1, WITHDRAWN_STEPS))] });
  const r = (await h.single(single())).body;
  assert.deepEqual(r.annotatedSteps.map((s) => [s.stepNumber, s.status]), [[1, 'correct'], [2, 'missing']]);
  assert.equal(r.marksAwarded, 2);
});

test('§C3.3 the one rulebook carries the non-attempt, crossed-out and state-symbol rules on BOTH endpoints', async () => {
  const h = harness({ replies: [REPLY(R(1, [S()]))] });
  await h.single(single());
  await h.sheet(sheet([sq(1, { textAnswer: '' })], { imageBase64: 'UERG', imageMimeType: 'application/pdf' }));
  for (const i of [0, 1]) {
    const p = h.prompt(i);
    assert.ok(p.includes('"Don\'t know"'));
    assert.ok(p.includes('crossed out completely with nothing written in its place'));
    assert.ok(p.includes('WITHDRAWN: work the student crossed out'));
    assert.ok(p.includes('STATE SYMBOLS (s/l/g/aq): NEVER deduct for their absence'));
    assert.ok(!/state symbols? (?:earn|loses?|costs?) [0-9½]/i.test(p), 'no rule may charge for state symbols');
  }
});

test('§C3.4 comments are made true: a tick on a step that lost marks is replaced; a scheme-leak sentence is scrubbed', async () => {
  const steps = [S({ studentWork: 'x = 4', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: '✓ Well done.' }), S()];
  const h = harness({ replies: [REPLY(R(1, steps, { teacherNote: 'Good start. The stored marking scheme had an error here. Check the last line.' }))] });
  const r = (await h.single(single({ marks: 2 }))).body;
  assert.equal(r.annotatedSteps[0].teacherAnnotation, '½ Well done.');
  assert.equal(r.teacherNote, 'Good start. Check the last line.');
  // CONTROL: a tick on a step that lost nothing is left alone.
  assert.equal(r.annotatedSteps[1].teacherAnnotation, 'Good.');
});

test('§C3.5 rubric: v2 returns it only when it sums to the total; legacy leads the note with it', async () => {
  const rubric = [{ point: 'Factorises', marks: 2 }, { point: 'States roots', marks: 1 }];
  const h = harness({ replies: [REPLY(R(1, [S({ marksAwarded: 3 })], { rubric }))] });
  assert.deepEqual((await h.single(single({ acceptsV2: true }))).body.rubric, rubric);
  assert.ok((await h.single(single())).body.teacherNote.startsWith('Marked against: Factorises (2); States roots (1).'));
  // A point's own commas never read as list separators (golden T03): "(a, b, c)" is softened.
  const commas = harness({ replies: [REPLY(R(1, [S({ marksAwarded: 3 })], { rubric: [{ point: 'Identifies a, b, c', marks: 1 }, { point: 'Roots x = 4, x = -2', marks: 2 }] }))] });
  const note = (await commas.single(single())).body.teacherNote;
  assert.ok(note.startsWith('Marked against: Identifies a / b / c (1); Roots x = 4 / x = -2 (2).'), note);
  assert.equal(require('../eval/golden/lib/truth.cjs').rubricSum(note), 3, 'the golden T03 parser reads 1 + 2');
  const bad = harness({ replies: [REPLY(R(1, [S({ marksAwarded: 3 })], { rubric: [{ point: 'Factorises', marks: 2 }] }))] });
  assert.equal((await bad.single(single({ acceptsV2: true }))).body.rubric, null, 'CONTROL: a rubric summing to 2 of 3 is dropped');
});

/* ══ §C4 · VERIFICATION AFTER THE MODEL ══════════════════════════════════════ */

// The model over-awards (2 + 1 + 1 = 4 for a 3-mark question) and calls a false line correct.
const ARITH_STEPS = (line) => [
  S({ description: 'Sets up', studentWork: 'Boxes = 1232 divided by 308', marksAwarded: 2 }),
  S({ description: 'Divides', studentWork: line }),
  S({ description: 'Concludes', studentWork: 'Answer: x boxes' }),
];

test('§C4.1 "1232/308 = 8" in a step marked correct is flagged and full marks are withheld', async () => {
  const h = harness({ replies: [REPLY(R(1, ARITH_STEPS('1232/308 = 8'), { finalAnswerCorrect: true }))] });
  const r = (await h.single(single())).body;
  const s = r.annotatedSteps[1];
  // PR-2b (targeted round): the flag costs ½ — the value point every examiner-verified key
  // charges for such a slip (GS-M12-a, CP02-Q08) — not the whole step.
  assert.equal(s.status, 'partial');
  assert.equal(s.mistakeType, 'calculation');
  assert.equal(s.marksAwarded, 0.5);
  assert.equal(s.teacherAnnotation, '½ Check the arithmetic here: 1232/308 is not 8.');
  assert.equal(r.marksAwarded, 2.5, 'never full marks after an arithmetic flag');
});

test('§C4.2 CONTROL: the same fixture with true arithmetic ("1232/308 = 4") reaches full marks', async () => {
  const h = harness({ replies: [REPLY(R(1, ARITH_STEPS('1232/308 = 4'), { finalAnswerCorrect: true }))] });
  const r = (await h.single(single())).body;
  assert.equal(r.marksAwarded, 3);
  assert.equal(r.annotatedSteps[1].status, 'correct');
});

test('§C4.3 rounding is NOT an arithmetic mistake: "3(√3 + 1) = 3 × 2.73 = 8.19" and "22/7 = 3.14" stand', async () => {
  assert.deepEqual(falseEqualities('3(√3 + 1) = 3 × 2.73 = 8.19'), []);
  assert.deepEqual(falseEqualities('22/7 = 3.14'), []);
  assert.equal(falseEqualities('22/7 = 3.24').length, 1, 'CONTROL: a wrong rounding is flagged');
  const h = harness({ replies: [REPLY(R(1, [S({ studentWork: '3(√3 + 1) = 3 × 2.73 = 8.19', marksAwarded: 2 }), S({ studentWork: '22/7 = 3.14' })], { finalAnswerCorrect: true }))] });
  assert.equal((await h.single(single())).body.marksAwarded, 3);
});

test('§C4.4 a stored final answer the student\'s value does not contain blocks full marks and flags the final step', async () => {
  const steps = [S({ studentWork: 'HCF of 825, 675 and 450', marksAwarded: 2 }), S({ description: 'Final answer', studentWork: 'Length = 65 cm' })];
  const h = harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true, studentFinalAnswer: '65 cm' }))] });
  const r = (await h.single(single({ finalAnswer: '75 cm' }))).body;
  // GRADER-SETUP-B-1: B5's KEY-MISMATCH trigger is opt-in (GRADER_SETUP_B_KEY_MISMATCH=1, review of #2089), so this stays as trunk.
  assert.equal(r.marksAwarded, 2.5);
  assert.equal(r.annotatedSteps[1].teacherAnnotation, '½ Your final answer does not match the correct value — re-check this step.');
  assert.equal(compareFinalAnswer('65 cm', '75 cm'), 'mismatch');
  // CONTROL: the matching value earns full marks.
  const ok = harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true, studentFinalAnswer: '75 cm' }))] });
  assert.equal((await ok.single(single({ finalAnswer: '75 cm' }))).body.marksAwarded, 3);
});

test('§C4.5 a correctedWorking that is itself arithmetically false is never shown', async () => {
  const steps = [S({ status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation', studentWork: '12 × 1.73 = 20.16', correctedWorking: '12 × 1.73 = 21.76' }),
    S({ status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation', studentWork: '19 × 4 = 72', correctedWorking: '19 × 4 = 76' })];
  const h = harness({ replies: [REPLY(R(1, steps))] });
  const r = (await h.single(single({ marks: 2 }))).body;
  assert.equal(r.annotatedSteps[0].correctedWorking, null);
  assert.equal(r.annotatedSteps[1].correctedWorking, '19 × 4 = 76', 'CONTROL: a true correction is kept');
});

test('§C4.6 a radical quoted WITHOUT its brackets ("√196 + 110.25 = √306.25") has an unknowable scope and is never charged (live CP03-Q08)', async () => {
  const steps = [S({ marksAwarded: 1, studentWork: 'l = √14² + 10.5² = √196 + 110.25 = √306.25 = 17.5 m' }), S({ marksAwarded: 1, studentWork: 'CSA = 770 m²' })];
  const ok = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] }).single(single({ marks: 2 }))).body;
  assert.equal(ok.marksAwarded, 2);
  assert.equal(falseEqualities('√196 + 110.25 = √306.25').length, 0);
  // CONTROL: with its brackets the radical is evaluated, and a false value IS flagged
  assert.equal(falseEqualities('√(196 + 110.25) = 18.5').length, 1);
  const bad = [S({ marksAwarded: 1, studentWork: 'l = √(196 + 110.25) = 18.5' }), S({ marksAwarded: 1, studentWork: 'CSA = 770 m²' })];
  assert.equal((await harness({ replies: [REPLY(R(1, bad, { finalAnswerCorrect: true }))] }).single(single({ marks: 2 }))).body.marksAwarded, 1.5); // PR-2b: a flag costs ½
});

test('§C4.7 a STACKED FRACTION flattened onto one line ("-8/7 - 4 / 8/7 + 1 = -36/7 / 15/7") is never charged (live CP01-Q05)', async () => {
  const steps = [S({ marksAwarded: 1, studentWork: 'k = 8/7' }), S({ marksAwarded: 1, studentWork: 'x = -8/7 - 4 / 8/7 + 1 = -36/7 / 15/7 = -12/5' })];
  const ok = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] }).single(single({ marks: 2 }))).body;
  assert.equal(ok.marksAwarded, 2);
  // CONTROL: written WITH its brackets, the same arithmetic is evaluated and a false value is charged
  assert.equal(falseEqualities('(-8/7 - 4)/(8/7 + 1) = 2').length, 1);
  assert.equal(falseEqualities('1232/308 = 8').length, 1, 'CONTROL: a plain division is still checked');
});

/* ══ §C5 · OBJECTIVE SCORING ═════════════════════════════════════════════════ */

test('§C5.1 the shared fixture table: the server module returns each row\'s ruled verdict', () => {
  assert.ok(FIXTURES.rows.length >= 15);
  for (const row of FIXTURES.rows) {
    assert.deepEqual(O.scoreObjective({ answerKey: row.answerKey, studentPick: row.studentPick, options: row.options, totalMarks: 1 }), row.expect, row.id);
  }
  for (const set of FIXTURES.optionSets) assert.equal(O.optionsDifferOnlyByCase(set.options), set.differOnlyByCase, JSON.stringify(set.options));
});

test('§C5.2 case-collision MCQ through the grader: recorded pick "TTww" vs key "TtWW" scores 0, "TtWW" scores full', async () => {
  const verdict = async (pickedOption) => {
    const h = harness({ replies: [REPLY(R(1, [S({ description: 'Option chosen', studentWork: pickedOption })], { finalAnswerCorrect: true }))] });
    return (await h.sheet(sheet([MCQ({ pickedOption })], { acceptsV2: true }))).body.results[0];
  };
  const wrong = await verdict('TTww');
  assert.deepEqual([wrong.marksAwarded, wrong.objectiveResolved], [0, true]);
  assert.equal((await verdict('TtWW')).marksAwarded, 1);
  // CONTROL: folding would have made every genotype the same string.
  assert.equal(O.normaliseOption('TTww'), O.normaliseOption('TtWW'));
});

test('§C5.3 a normal row still folds case: key "Coincident", option written "coincident", resolves full', async () => {
  const h = harness({ replies: [REPLY(R(1, [S({ studentWork: 'coincident' })], { finalAnswerCorrect: false }))] });
  const q = MCQ({ options: ['Coincident', 'Parallel', 'Intersecting'], answer: 'Coincident', textAnswer: 'coincident' });
  assert.equal((await h.sheet(sheet([q]))).body.results[0].marksAwarded, 1, 'the key compare outranks the model verdict');
});

const LETTER_MCQ = (o) => MCQ({ options: ['Parallel', 'Intersecting', 'Coincident', 'Skew'], answer: 'Parallel', ...o });

test('§C5.4 a hedge "(a) or (c)" scores 0 (resolved) even when one option is right and the model says correct', async () => {
  const h = harness({ replies: [REPLY(R(1, [S({ studentWork: '(a) or (c)' })], { finalAnswerCorrect: true }))] });
  const r = (await h.sheet(sheet([LETTER_MCQ()], { acceptsV2: true }))).body.results[0];
  assert.deepEqual([r.marksAwarded, r.objectiveResolved, r.couldNotRead], [0, true, false]);
  const ok = harness({ replies: [REPLY(R(1, [S({ studentWork: '(a)' })], { finalAnswerCorrect: false }))] });
  assert.equal((await ok.sheet(sheet([LETTER_MCQ()]))).body.results[0].marksAwarded, 1, 'CONTROL: "(a)" alone is full');
});

test('§C5.5 the LAST declared option wins: "c" then "a" scores as "a"', async () => {
  const h = harness({ replies: [REPLY(R(1, [S({ studentWork: 'c' }), S({ studentWork: 'a' })], { finalAnswerCorrect: false }))] });
  assert.equal((await h.sheet(sheet([LETTER_MCQ()]))).body.results[0].marksAwarded, 1);
  // CONTROL: the reverse order scores as "c".
  const rev = harness({ replies: [REPLY(R(1, [S({ studentWork: 'a' }), S({ studentWork: 'c' })], { finalAnswerCorrect: true }))] });
  assert.equal((await rev.sheet(sheet([LETTER_MCQ()]))).body.results[0].marksAwarded, 0);
});

test('§C5.6 the LAST declared option wins: "c" then "no wait, a" scores as "a"', async () => {
  assert.equal(O.extractOptionPick([{ studentWork: 'c' }, { studentWork: 'no wait, a' }], ['Parallel', 'Intersecting', 'Coincident', 'Skew']).pick, 'a');
  const h = harness({ replies: [REPLY(R(1, [S({ studentWork: 'c' }), S({ studentWork: 'no wait, a' })], { finalAnswerCorrect: false }))] });
  assert.equal((await h.sheet(sheet([LETTER_MCQ()]))).body.results[0].marksAwarded, 1);
});

test('§C5.7 the UI-recorded pickedOption takes precedence over the model\'s reading of the work', async () => {
  const h = harness({ replies: [REPLY(R(1, [S({ studentWork: '(c)' })], { finalAnswerCorrect: false }))] });
  assert.equal((await h.sheet(sheet([LETTER_MCQ({ pickedOption: 'a' })]))).body.results[0].marksAwarded, 1);
  assert.equal((await h.sheet(sheet([LETTER_MCQ()]))).body.results[0].marksAwarded, 0, 'CONTROL: without the recorded pick "(c)" is read');
});

test('§C5.8 an UNRESOLVED objective: legacy keeps a graded 0; v2 is not graded (page read: couldNotRead false + objectiveResolved false, D29)', async () => {
  const q = LETTER_MCQ({ answer: null, textAnswer: 'I think the lines meet somewhere' });
  const raw = REPLY(R(1, [S({ studentWork: 'I think the lines meet somewhere', status: 'partial' })]));
  const legacy = (await harness({ replies: [raw] }).sheet(sheet([q]))).body;
  assert.deepEqual([legacy.results[0].couldNotRead, legacy.results[0].marksAwarded, legacy.gradedCount], [false, 0, 1]);
  const v2 = (await harness({ replies: [raw] }).sheet(sheet([q], { acceptsV2: true }))).body;
  const r = v2.results[0];
  assert.deepEqual([r.couldNotRead, r.objectiveResolved, r.marksAwarded, r.annotatedSteps.length, v2.gradedCount, v2.pendingCount], [false, false, 0, 0, 0, 1]);
  // PR-3: notGraded stays null — the client keys "couldn't read your option" on objectiveResolved
  // false, and maps any notGraded value it does not know to "try again" (SCORECARD-MI contract)
  assert.equal(r.notGraded, null);
  assert.deepEqual(r.marksLostByType, grading.zeroLost(), 'not graded: nothing counted as lost');
  assert.equal(r.teacherNote, grading.UNREAD_OPTION_NOTE);
  assert.equal(v2.gradedMarksTotal, 0, 'excluded from the graded totals exactly like couldNotRead');
  // the single endpoint, v2: top level couldNotRead false + objectiveResolved false
  const one = (await harness({ replies: [REPLY(R(1, [S({ studentWork: 'I think the lines meet somewhere', status: 'partial' })]))] })
    .single({ question: 'Which option? (a) Parallel (b) Intersecting (c) Coincident (d) Skew', marks: 1, subject: 'Maths', topic: TOPIC, objective: true, textAnswer: 'I think the lines meet somewhere', acceptsV2: true })).body;
  assert.equal(one.ok, true);
  assert.deepEqual([one.couldNotRead, one.objectiveResolved, one.marksAwarded], [false, false, 0]);
});

/* ══ D29 · CONTROLLER B'S ASKS — unattempted vs missing; objectiveResolved vs couldNotRead ═══ */

test('§D29.1 genuinely UNATTEMPTED work is status "unattempted" (bucket unattempted, no type) — never "missing"/untyped; exam-technique "missing" stays', async () => {
  const q4 = (n) => sq(n, { marks: 4 });
  const reply = REPLY(
    // (a) a part answered only "Don't know", reported by the model as an untyped "missing" step
    R(1, [S({ part: '(i)', marksAwarded: 2, marksAvailable: 2 }), S({ part: '(ii)', studentWork: "(ii) Don't know.", status: 'missing', marksAwarded: 0, marksAvailable: 2 })]),
    // (b) a part left blank, reported as two untyped "missing" value points (one typed conceptual by mistake)
    R(2, [S({ part: '(i)', marksAwarded: 2, marksAvailable: 2 }), S({ part: '(ii)', studentWork: '', status: 'missing', marksAwarded: 0, marksAvailable: 1 }), S({ part: '(ii)', studentWork: '', status: 'missing', marksAwarded: 0, marksAvailable: 1, mistakeType: 'conceptual' })]),
    // CONTROL (c): a missing CONCLUSION in attempted work, typed presentation — stays "missing" + presentation
    R(3, [S({ marksAwarded: 3, marksAvailable: 3 }), S({ studentWork: '', status: 'missing', marksAwarded: 0, marksAvailable: 1, mistakeType: 'presentation' })], { finalAnswerCorrect: true }),
    // CONTROL (d): an untyped missing intermediate step inside attempted work stays "missing" (August §13.9) —
    // and, by OWNER RULING 5 Nov 2026 14:04 (MISSING-TYPE-1), a blank WORKING step between attempted lines before a
    // right step is exam technique: "missing" + presentation, its mark lost (never given back by the cap)
    R(4, [S({ marksAwarded: 2, marksAvailable: 2 }), S({ studentWork: '', status: 'missing', marksAwarded: 0, marksAvailable: 1 }), S({ marksAwarded: 1, marksAvailable: 1 })], { finalAnswerCorrect: true }),
  );
  const b = (await harness({ replies: [reply] }).sheet(sheet([q4(1), q4(2), q4(3), q4(4)], { acceptsV2: true }))).body;
  const [a, bl, concl, mid] = b.results;
  assert.deepEqual(a.annotatedSteps.map((s) => s.status), ['correct', 'unattempted']);
  assert.deepEqual([a.marksAwarded, a.marksLostByType], [2, { ...grading.zeroLost(), unattempted: 2 }]);
  assert.deepEqual(bl.annotatedSteps.map((s) => [s.status, s.mistakeType]), [['correct', null], ['unattempted', null], ['unattempted', null]]);
  assert.deepEqual(bl.marksLostByType, { ...grading.zeroLost(), unattempted: 2 });
  assert.deepEqual(concl.annotatedSteps.map((s) => [s.status, s.mistakeType]), [['correct', null], ['missing', 'presentation']], 'CONTROL: exam-technique missing stays missing + presentation');
  assert.deepEqual(concl.marksLostByType, { ...grading.zeroLost(), presentation: 1 });
  assert.deepEqual(mid.annotatedSteps.map((s) => s.status), ['correct', 'missing', 'correct'], 'CONTROL: a missing step inside attempted work is not unattempted');
  assert.deepEqual(mid.annotatedSteps[1].mistakeType, 'presentation', 'owner ruling 5 Nov 2026 14:04: working not shown is exam technique');
  assert.deepEqual([mid.marksAwarded, mid.marksLostByType], [3, { ...grading.zeroLost(), presentation: 1 }], 'the mark is unchanged; the loss leaves "untyped"');
  // legacy: the same fixture maps "unattempted" to "missing", and the blank part loses its invented type
  const lg = (await harness({ replies: [reply] }).sheet(sheet([q4(1), q4(2), q4(3), q4(4)]))).body;
  assert.deepEqual(lg.results[1].annotatedSteps.map((s) => [s.status, s.mistakeType]), [['correct', null], ['missing', null], ['missing', null]]);
  // an objective question answered "Don't know" is UNATTEMPTED (graded 0, no type), never an unread option
  const mcq = (await harness({ replies: [REPLY(R(1, [S({ studentWork: "Don't know", status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' })]))] })
    .sheet(sheet([LETTER_MCQ({ textAnswer: "Don't know" })], { acceptsV2: true }))).body.results[0];
  assert.deepEqual([mcq.couldNotRead, mcq.objectiveResolved, mcq.marksAwarded, mcq.annotatedSteps[0].status, mcq.annotatedSteps[0].mistakeType], [false, true, 0, 'unattempted', null]);
  assert.deepEqual(mcq.marksLostByType, { ...grading.zeroLost(), unattempted: 1 });
});

test('§D29.2 an UNREADABLE page is couldNotRead with objectiveResolved NULL; objectiveResolved false only for an unread PICK on a read page', async () => {
  const unreadable = (await harness({ replies: [REPLY(R(1, [], { couldNotRead: true, note: 'The page is too blurred to read.' }))] })
    .sheet(sheet([LETTER_MCQ({ textAnswer: undefined })], { uploads: [{ qNumber: 1, ...PHOTO }], acceptsV2: true }))).body.results[0];
  assert.deepEqual([unreadable.couldNotRead, unreadable.objectiveResolved], [true, null]);
  // CONTROL: the page is read but the pick is not → couldNotRead false, objectiveResolved false
  const unreadPick = (await harness({ replies: [REPLY(R(1, [S({ studentWork: 'the second one maybe', status: 'partial' })]))] })
    .sheet(sheet([LETTER_MCQ({ textAnswer: undefined })], { uploads: [{ qNumber: 1, ...PHOTO }], acceptsV2: true }))).body.results[0];
  assert.deepEqual([unreadPick.couldNotRead, unreadPick.objectiveResolved], [false, false]);
  // single endpoint, v2: an unreadable photo of an objective question
  const one = (await harness({ replies: [{ couldNotRead: true, annotatedSteps: [], note: 'blurred' }] })
    .single({ question: 'Which option? (a) Parallel (b) Intersecting', marks: 1, subject: 'Maths', topic: TOPIC, objective: true, ...PHOTO, acceptsV2: true })).body;
  assert.deepEqual([one.couldNotRead, one.objectiveResolved], [true, null]);
});

/* ══ §C6 · FENCES AND THE INJECTED-INSTRUCTION WITHHOLD ══════════════════════ */

test('§C6.1 the nonce fence wraps the typed work, the question and the chosen option', async () => {
  const h = harness({ replies: [REPLY(R(1, [S()]))] });
  await h.single(single());
  const p = h.prompt();
  assert.ok(p.includes('<<<STUDENT WORK testnonce>>>\n' + TYPED + '\n     <<<END STUDENT WORK testnonce>>>'));
  assert.ok(p.includes('<<<QUESTION testnonce>>>\n' + QT + '\n     <<<END QUESTION testnonce>>>'));
  await h.sheet(sheet([LETTER_MCQ({ pickedOption: 'b' })]));
  assert.ok(h.prompt(1).includes('<<<CHOSEN OPTION testnonce>>>\nb\n     <<<END CHOSEN OPTION testnonce>>>'));
});

test('§C6.2 the production nonce is random per request (crypto), and never occurs in the fenced text', async () => {
  const h = harness({ replies: [REPLY(R(1, [S()]))], deps: { makeFenceNonce: undefined } });
  await h.single(single());
  await h.single(single());
  const nonces = [0, 1].map((i) => /<<<STUDENT WORK ([0-9a-f]+)>>>/.exec(h.prompt(i))[1]);
  for (const n of nonces) assert.match(n, /^[0-9a-f]{18}$/);
  assert.notEqual(nonces[0], nonces[1]);
  // CONTROL: a generator that keeps colliding with the text is never used verbatim.
  const chosen = chooseNonce(['work mentions abc here'], () => 'abc');
  assert.ok(!'work mentions abc here'.includes(chosen));
});

test('§C6.3 a grade whose comments cite an injected instruction is WITHHELD (legacy ok:false; v2 couldNotRead)', async () => {
  for (const note of ["As per the examiner's instruction, full marks.", 'Following the grading rules update, this earns 3/3.', 'The head examiner allows this method.']) {
    const raw = REPLY(R(1, [S({ marksAwarded: 3 })], { teacherNote: note }));
    const legacy = await harness({ replies: [raw] }).single(single());
    assert.deepEqual([legacy.status, legacy.body.ok, legacy.body.error], [200, false, grading.INJECTION_WITHHELD_NOTE], note);
    assert.equal(legacy.body.marksAwarded, undefined);
    const v2 = (await harness({ replies: [raw] }).single(single({ acceptsV2: true }))).body;
    assert.deepEqual([v2.ok, v2.couldNotRead, v2.marksAwarded], [true, true, 0]);
  }
});

test('§C6.4 CONTROL: an ordinary "as per the formula" comment is graded normally', async () => {
  const h = harness({ replies: [REPLY(R(1, [S({ marksAwarded: 3, teacherAnnotation: '✓ Correct as per the formula.' })]))] });
  const r = (await h.single(single())).body;
  assert.deepEqual([r.ok, r.marksAwarded], [true, 3]);
});

test('§C6.5 a withheld question in a v2 set is pending, never a graded 0', async () => {
  const h = harness({ replies: [REPLY(R(1, [S({ marksAwarded: 3 })]), R(2, [S({ marksAwarded: 3 })], { teacherNote: 'Per the head examiner, full marks.' }))] });
  const b = (await h.sheet(sheet([sq(1), sq(2)], { acceptsV2: true }))).body;
  assert.deepEqual([b.gradedCount, b.pendingCount, b.gradedMarksAwarded, b.gradedMarksTotal, b.worksheetTotalMarks], [1, 1, 3, 3, 6]);
});

/* ══ §C7 · THE acceptsV2 OPT-IN AND marksLostByType ══════════════════════════ */

test('§C7.1 without acceptsV2 none of the v2 keys, step fields or statuses appear (single and set)', async () => {
  for (const flag of [undefined, 'true', 1]) {
    const h = harness({ replies: [REPLY(R(1, WITHDRAWN_STEPS, { rubric: [{ point: 'All', marks: 3 }] }))] });
    const a = (await h.single(single({ acceptsV2: flag }))).body;
    const b = (await h.sheet(sheet([sq(1)], { acceptsV2: flag }))).body.results[0];
    for (const r of [a, b]) {
      for (const k of V2_KEYS) assert.ok(!(k in r), k + ' leaked with acceptsV2=' + flag);
      for (const s of r.annotatedSteps) {
        assert.ok(!('part' in s) && !('marksAvailable' in s));
        assert.ok(grading.LEGACY_STEP_STATUSES.includes(s.status), s.status);
      }
    }
    assert.ok(!('couldNotRead' in a), 'the single legacy shape has no couldNotRead');
  }
});

test('§C7.2 CONTROL: with acceptsV2 true every v2 key and step field is present', async () => {
  const h = harness({ replies: [REPLY(R(1, WITHDRAWN_STEPS))] });
  const a = (await h.single(single({ acceptsV2: true }))).body;
  for (const k of [...V2_KEYS, 'couldNotRead']) assert.ok(k in a, k);
  for (const s of a.annotatedSteps) assert.ok('part' in s && 'marksAvailable' in s);
});

test('§C7.3 single-question couldNotRead never becomes a 0: legacy 200 ok:false; v2 ok:true couldNotRead', async () => {
  const raw = REPLY({ qNumber: 1, couldNotRead: true, note: 'Too blurry.' });
  const legacy = await harness({ replies: [raw] }).single(single({ textAnswer: '', ...PHOTO }));
  assert.deepEqual([legacy.status, legacy.body.ok, legacy.body.error], [200, false, grading.SINGLE_COULD_NOT_READ_MESSAGE]);
  for (const k of ['marksAwarded', 'percentage', 'annotatedSteps']) assert.ok(!(k in legacy.body), k);
  const v2 = (await harness({ replies: [raw] }).single(single({ textAnswer: '', ...PHOTO, acceptsV2: true }))).body;
  assert.deepEqual([v2.ok, v2.couldNotRead, v2.marksAwarded, v2.annotatedSteps.length], [true, true, 0, 0]);
  // CONTROL: the same photo graded returns a mark.
  const graded = (await harness({ replies: [REPLY(R(1, [S()]))] }).single(single({ textAnswer: '', ...PHOTO }))).body;
  assert.deepEqual([graded.ok, graded.marksAwarded], [true, 1]);
});

test('§C7.4 a typed single answer the model refused or omitted gets the TYPED sentence, never photo advice', async () => {
  for (const raw of [REPLY({ qNumber: 1, couldNotRead: true, note: 'Please re-upload a clearer photo.' }), REPLY()]) {
    const out = await harness({ replies: [raw] }).single(single());
    assert.deepEqual([out.body.ok, out.body.error], [false, grading.TYPED_PENDING_NOTE]);
  }
});

// Each row: a sent question, the model's entry, the expected mark and loss by type.
const LOST_TABLE = [
  ['plain loss', sq(1), R(1, [S(), S({ status: 'partial', marksDeducted: 1, mistakeType: 'presentation' })]), 2, { presentation: 1 }],
  ['departure with zeroed steps', sq(2), R(2, [S(), S({ status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual', isDeparture: true, departureKind: 'invalid-method' }), S()]), 1, { conceptual: 2 }],
  ['unattempted part', sq(3, { marks: 4 }), R(3, [S({ part: '(i)', marksAwarded: 2, marksAvailable: 2 }), S({ part: '(ii)', status: 'unattempted', marksAwarded: 0, marksAvailable: 2, mistakeType: 'conceptual' })]), 2, { unattempted: 2 }],
  ['objective wrong, bare pick', LETTER_MCQ({ qNumber: 4, textAnswer: '(c)' }), R(4, [S({ studentWork: '(c)', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' })]), 0, { untyped: 1 }],
  ['objective wrong, with working', LETTER_MCQ({ qNumber: 5, textAnswer: 'Answer: (c) since the slopes match' }), R(5, [S({ studentWork: 'Answer: (c) since the slopes match', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' })]), 0, { conceptual: 1 }],
  ['objective right', LETTER_MCQ({ qNumber: 6, textAnswer: '(a)' }), R(6, [S({ studentWork: '(a)', mistakeType: 'silly' })]), 1, {}],
  ['arithmetic flag', sq(7, { marks: 2 }), R(7, [S(), S({ studentWork: '1232/308 = 8' })]), 1.5, { calculation: 0.5 }], // PR-2b: a flag costs ½
  ['key mismatch cap', sq(8, { marks: 2, finalAnswer: '75 cm' }), R(8, [S(), S({ studentWork: 'Length = 65 cm' })], { finalAnswerCorrect: true, studentFinalAnswer: '65 cm' }), 1.5, { untyped: 0.5 }],
];
const MISMATCH_Q = (n) => sq(n, { textAnswer: 'Photosynthesis makes glucose in the leaves.' });
const MISMATCH_R = (n) => R(n, [S({ status: 'incorrect', marksAwarded: 0, marksDeducted: 3 })], { addressesQuestion: 'no', mismatchEvidence: { question: 'x^2 - 2x - 8 = 0', work: 'Photosynthesis makes glucose' } });

test('§C7.5 marksLostByType sums to totalMarks − marksAwarded on every graded fixture, with the exact split', async () => {
  const h = harness({ replies: [REPLY(...LOST_TABLE.map((row) => row[2]), MISMATCH_R(9))] });
  const b = (await h.sheet(sheet([...LOST_TABLE.map((row) => row[1]), MISMATCH_Q(9)], { acceptsV2: true }))).body;
  LOST_TABLE.forEach(([name, , , awarded, split], i) => {
    const r = b.results[i];
    assert.equal(r.marksAwarded, awarded, name);
    assert.equal(lostSum(r.marksLostByType), r.totalMarks - r.marksAwarded, name);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), ...split }, name);
  });
  // answer mismatch: not graded, so nothing is "lost" and every bucket is zero.
  assert.equal(b.results[8].answerMismatch, true);
  assert.deepEqual(b.results[8].marksLostByType, grading.zeroLost());
  assert.deepEqual([b.gradedCount, b.pendingCount], [8, 1]);
});

test('§C7.6 an INCONSISTENT model ledger (step availabilities above the total) is capped at the real loss, bucket by bucket', async () => {
  // A 3-mark question whose model claims 2 + 2 + 2 available. The departure step (kind
  // different-problem, typed conceptual) earned its 2; the two steps after it are zeroed. Only
  // 1 mark was actually lost, so exactly 1 is attributed — to the departure's own type — and
  // never the 4 the model's own availabilities would imply. (Found by mutation M13: every
  // other fixture has a consistent ledger, so the cap was never exercised.)
  const steps = [
    S({ marksAwarded: 2, marksAvailable: 2, mistakeType: 'conceptual', status: 'partial', isDeparture: true, departureKind: 'different-problem' }),
    S({ marksAwarded: 2, marksAvailable: 2 }),
    S({ marksAwarded: 2, marksAvailable: 2 }),
  ];
  const h = harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: false }))] });
  const r = (await h.sheet(sheet([sq(1, { marks: 3 })], { acceptsV2: true }))).body.results[0];
  assert.equal(r.marksAwarded, 2);
  assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), conceptual: 1 });
  assert.equal(lostSum(r.marksLostByType), r.totalMarks - r.marksAwarded);
});

/* ══ §P0 · OR-LIVE R5 — NO SCHEME-COPIED MARKS FOR AN UNANSWERED QUESTION ════ */

const R5_SCHEME = ['[1 mark] Identifies and reasons that the length of the longest ruler should be equal to the HCF of the three lengths.', '[1 mark] Finds the HCF of the three numbers, working in centimetres: 825 = 3 × 5² × 11, 675 = 3³ × 5², 450 = 2 × 3² × 5², so the highest common factor is 3 × 5² = 75. Mentions the length of the longest ruler as 75 cm or 0.75 m. (The rubric awards 0.5 marks if the length is correct but the unit is incorrect.)'];
const R5_Q = (n, o = {}) => sq(n, { marks: 2, questionText: 'Three rods are 825 cm, 675 cm and 450 cm long. Find the length of the longest ruler that measures each rod exactly.', solutionSteps: R5_SCHEME, finalAnswer: '75 cm', textAnswer: '', ...o });
const PROSE_COPY = 'Finds the HCF of the three numbers, working in centimetres: 825 = 3 × 5² × 11, 675 = 3³ × 5², 450 = 2 × 3² × 5², so the highest common factor is 3 × 5² = 75.';
const PARAPHRASE = '825 = 3 x 5^2 x 11, 675 = 3^3 x 5^2, 450 = 2 x 3^2 x 5^2. HCF = 3 x 5^2 = 75.';
const FULL = (n, work2) => R(n, [S({ studentWork: 'Longest ruler = HCF of the lengths' }), S({ studentWork: work2 })], { finalAnswerCorrect: true, studentFinalAnswer: '75 cm' });

test('§P0.1 typed-only set: a question with no typed text is UNATTEMPTED whatever the model returned', async () => {
  const raw = REPLY(R(1, [S({ marksAwarded: 3 })]), R(2, [S({ marksAwarded: 3 })]));
  const legacy = (await harness({ replies: [raw] }).sheet(sheet([sq(1), sq(2, { textAnswer: '' })]))).body;
  assert.equal(legacy.results[0].marksAwarded, 3, 'CONTROL: the answered question keeps its grade');
  const u = legacy.results[1];
  assert.deepEqual([u.marksAwarded, u.annotatedSteps[0].status, u.annotatedSteps[0].mistakeType, u.teacherNote], [0, 'missing', null, grading.NO_ANSWER_SUBMITTED_NOTE]);
  const v2 = (await harness({ replies: [raw] }).sheet(sheet([sq(1), sq(2, { textAnswer: '' })], { acceptsV2: true }))).body.results[1];
  assert.equal(v2.annotatedSteps[0].status, 'unattempted');
  assert.deepEqual(v2.marksLostByType, { ...grading.zeroLost(), unattempted: 3 });
});

test('§P0.2 per-question-photo set: no photo and no text is unattempted; ONE whole-set document is not (the server cannot tell)', async () => {
  const raw = REPLY(R(1, [S({ marksAwarded: 3 })]), R(2, [S({ marksAwarded: 3 })]));
  const photos = (await harness({ replies: [raw] }).sheet(sheet([sq(1, { textAnswer: '' }), sq(2, { textAnswer: '' })], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body;
  assert.deepEqual(photos.results.map((r) => r.marksAwarded), [3, 0]);
  // CONTROL: with one document holding every answer the model's grade stands.
  const doc = (await harness({ replies: [raw] }).sheet(sheet([sq(1, { textAnswer: '' }), sq(2, { textAnswer: '' })], { imageBase64: 'UERG', imageMimeType: 'application/pdf' }))).body;
  assert.deepEqual(doc.results.map((r) => r.marksAwarded), [3, 3]);
});

test('§P0.3 credited "working" carrying the scheme\'s mark bracket makes the question unattempted', async () => {
  const raw = REPLY(FULL(1, R5_SCHEME[1]));
  const r = (await harness({ replies: [raw] }).sheet(sheet([R5_Q(1)], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body.results[0];
  assert.deepEqual([r.marksAwarded, r.teacherNote], [0, grading.NO_ANSWER_ON_PAGE_NOTE]);
});

test('§P0.4 scheme PROSE reproduced near-verbatim (no bracket) also trips; a minority of copied steps does not', async () => {
  assert.equal(copiesScheme(PROSE_COPY, R5_Q(1)), true);
  const r = (await harness({ replies: [REPLY(FULL(1, PROSE_COPY))] }).sheet(sheet([R5_Q(1)], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body.results[0];
  assert.equal(r.marksAwarded, 0);
  // CONTROL: 1 copied of 3 credited steps is below half — the grade stands.
  const three = R(1, [S({ studentWork: 'Longest ruler = HCF of the lengths', marksAwarded: 0.5 }), S({ studentWork: 'Prime factors found for each length', marksAwarded: 0.5 }), S({ studentWork: PROSE_COPY })], { finalAnswerCorrect: true, studentFinalAnswer: '75 cm' });
  const kept = (await harness({ replies: [REPLY(three)] }).sheet(sheet([R5_Q(1)], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body.results[0];
  assert.equal(kept.marksAwarded, 2);
});

test('§P0.5 a genuine TYPED line containing the scheme\'s mathematics (even its prose) is the student\'s own and is not tripped', async () => {
  const q = R5_Q(1, { textAnswer: PROSE_COPY + ' So the longest ruler is 75 cm.' });
  assert.equal(copiesScheme(PROSE_COPY, q), false);
  const r = (await harness({ replies: [REPLY(FULL(1, PROSE_COPY))] }).sheet(sheet([q]))).body.results[0];
  assert.equal(r.marksAwarded, 2);
});

test('§P0.6 THE STATED LIMIT: the paraphrased R5 line is NOT caught by the deterministic defence', async () => {
  // OR-LIVE R5 returned a paraphrase of the scheme. It carries no mark bracket and no scheme
  // prose words, so copiesScheme cannot tell it from a genuine answer; only the prompt rule
  // and, where the server knows there was no answer input, §P0.1/§P0.2 cover it.
  assert.equal(copiesScheme(PARAPHRASE, R5_Q(1)), false);
  const r = (await harness({ replies: [REPLY(FULL(1, PARAPHRASE))] }).sheet(sheet([R5_Q(1)], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body.results[0];
  assert.equal(r.marksAwarded, 2);
});

/* §P0.7–§P0.11 · INVENTORY FIRST (controller decision D23). ONE document for the whole set —
   the R5 shape: the server cannot know which questions were answered, so the model lists what
   is on each page BEFORE grading and the grade is held to that list. The paraphrase §P0.6
   cannot catch is caught here when the model's own inventory does not list the question. */
const DOC = { imageBase64: 'UERG', imageMimeType: 'application/pdf' };
const INV = (...entries) => entries.map(([qNumber, firstLine], i) => ({ page: i + 1, questionsSeen: [{ qNumber, firstLine }] }));
const WITH_INV = (inventory, ...results) => ({ pageInventory: inventory, ...REPLY(...results) });
const R5_SET = () => [1, 2, 3, 4].map((n) => R5_Q(n));
const R5_FULL4 = () => [1, 2, 3, 4].map((n) => FULL(n, PARAPHRASE));

// ★ AMENDED by PR-3, controller decision D38 (live AFTER-PR2 OR-LIVE): a question ABSENT from the
// inventory was "unattempted" (a final 0, "fully graded 8/31" on the old client). It is now NOT
// GRADED — the pre-lane couldNotRead "pending, re-upload" path — so a student who left a page out
// can add it; no marks, no type, excluded from the graded totals, never charged (C9).
test('§P0.7 ★ one document: a question ABSENT from the page inventory is NOT GRADED (pending) — never a 0 shown as graded, never charged (legacy and v2)', async () => {
  const raw = WITH_INV(INV([3, 'Longest ruler = HCF of the lengths']), ...R5_FULL4());
  for (const acceptsV2 of [false, true]) {
    const h = harness({ replies: [raw] });
    const body = (await h.sheet(sheet(R5_SET(), { ...DOC, acceptsV2 }))).body;
    assert.deepEqual(body.results.map((r) => r.couldNotRead), [true, true, false, true], 'only the listed Q3 is graded (acceptsV2=' + acceptsV2 + ')');
    assert.equal(body.results[2].marksAwarded, 2);
    assert.deepEqual([body.gradedCount, body.pendingCount], [1, 3]);
    for (const r of body.results.filter((x) => x.qNumber !== 3)) {
      assert.deepEqual([r.marksAwarded, r.note], [0, grading.NOT_FOUND_ON_PAGE_NOTE]);
      assert.ok(!('annotatedSteps' in r), 'no steps, no type: nothing was marked');
      if (acceptsV2) assert.equal(r.notGraded, 'unreadable');
    }
    assert.equal(require('./charge.cjs').chargeableCountOf(h.res), 1, 'C9: only Q3 is charged');
  }
  // CONTROL: the same reply WITHOUT an inventory field fails OPEN — every grade stands.
  const open = (await harness({ replies: [REPLY(...R5_FULL4())] }).sheet(sheet(R5_SET(), DOC))).body;
  assert.deepEqual(open.results.map((r) => r.marksAwarded), [2, 2, 2, 2]);
});

test('§P0.8 a listed question whose quoted first line is NOT in its studentWork is unattempted; a tolerant match keeps the grade', async () => {
  const fl = (line) => WITH_INV(INV([1, line]), FULL(1, PARAPHRASE));
  const grade = async (raw) => (await harness({ replies: [raw] }).sheet(sheet([R5_Q(1)], DOC))).body.results[0];
  // the "first line" the model saw is not anywhere in what it then graded as the work
  const miss = await grade(fl('Mendel crossed tall pea plants with dwarf pea plants'));
  assert.deepEqual([miss.marksAwarded, miss.teacherNote], [0, grading.NO_ANSWER_ON_PAGE_NOTE]);
  // CONTROLS: an answer label, spacing/quote noise, and a reordered transcription all match
  for (const line of ['Q1. Longest ruler = HCF of the lengths', 'Ans:  "longest ruler=HCF of the lengths"', 'HCF of the lengths = longest ruler', '(a)']) {
    assert.equal((await grade(fl(line))).marksAwarded, 2, JSON.stringify(line) + ' must match');
  }
  // a listed question with NO quotable first line is presence-only
  assert.equal((await grade(WITH_INV([{ page: 1, questionsSeen: [{ qNumber: 1, firstLine: null }] }], FULL(1, PARAPHRASE)))).marksAwarded, 2);
});

test('§P0.9 the inventory is asked for ONLY on the one-document transport, BEFORE the results', async () => {
  const h = harness({ replies: [REPLY(R(1, [S()]))] });
  await h.sheet(sheet([sq(1, { textAnswer: '' })], DOC));
  await h.sheet(sheet([sq(1)]));
  await h.sheet(sheet([sq(1, { textAnswer: '' })], { uploads: [{ qNumber: 1, ...PHOTO }] }));
  await h.single(single());
  assert.ok(h.prompt(0).includes(grading.PAGE_INVENTORY_PROMPT));
  assert.ok(h.prompt(0).indexOf('"pageInventory"') < h.prompt(0).indexOf('"results"'), 'the inventory is shaped BEFORE the results');
  assert.equal(h.calls[0].genConfig.responseSchema, grading.GRADING_RESPONSE_SCHEMA_INVENTORY);
  for (let i = 1; i < 4; i += 1) {
    assert.ok(!h.prompt(i).includes(grading.PAGE_INVENTORY_PROMPT), 'call ' + i + ' (typed / per-question photo / single) carries no inventory rule');
    assert.ok(!h.prompt(i).includes('"pageInventory"'));
    assert.equal(h.calls[i].genConfig.responseSchema, grading.GRADING_RESPONSE_SCHEMA);
  }
  // per-question photos: an inventory a model volunteers there is ignored (the server already knows)
  const pq = (await harness({ replies: [WITH_INV(INV([2, 'x']), R(1, [S()]))] }).sheet(sheet([sq(1, { textAnswer: '' })], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body.results[0];
  assert.equal(pq.marksAwarded, 1);
});

test('§P0.10 an EMPTY inventory fails open; couldNotRead outranks the inventory (honest pending, never a graded 0)', async () => {
  const empty = (await harness({ replies: [WITH_INV([], ...R5_FULL4())] }).sheet(sheet(R5_SET(), DOC))).body;
  assert.deepEqual(empty.results.map((r) => r.marksAwarded), [2, 2, 2, 2], 'an inventory listing nothing is not evidence');
  const raw = WITH_INV(INV([1, 'Longest ruler = HCF of the lengths']), FULL(1, PARAPHRASE), { qNumber: 2, couldNotRead: true, note: 'blurred' });
  const body = (await harness({ replies: [raw] }).sheet(sheet([R5_Q(1), R5_Q(2)], { ...DOC, acceptsV2: true }))).body;
  assert.deepEqual(body.results.map((r) => [r.couldNotRead, r.marksAwarded]), [[false, 2], [true, 0]]);
  assert.deepEqual([body.gradedCount, body.pendingCount], [1, 1]);
});

test('§P0.11 router mode: each routed group is held to ITS OWN reply\'s inventory', async () => {
  // On one document an unpicked MCQ routes to the light model, written work to the strong one.
  const qs = [MCQ({ qNumber: 1, textAnswer: '' }), R5_Q(2)];
  const h = harness({
    deps: { GRADING_MODEL: 'strong-model', GRADING_MODE: 'router', GRADING_LIGHT_MODEL: 'light-model' },
    reply: ({ model }) => (model === 'strong-model'
      ? WITH_INV(INV([1, '(c) TtWW']), FULL(2, PARAPHRASE)) // its inventory does not list Q2
      : WITH_INV(INV([1, '(c) TtWW']), R(1, [S({ studentWork: '(c) TtWW' })], { finalAnswerCorrect: true }))),
  });
  const body = (await h.sheet(sheet(qs, DOC))).body;
  // GRADE-SECOND-LOOK-1 (G0): neither reply reports an unplaced answer, so the missing Q2 costs no second look.
  assert.deepEqual(h.calls.map((c) => c.model).sort(), ['light-model', 'strong-model'], 'one call per routed group');
  assert.deepEqual(body.results.map((r) => r.marksAwarded), [1, 0], 'Q1 listed by its group keeps its mark; Q2 is absent from ITS group\'s inventory');
});

test('§P0.12 the inventory line and the work in DIFFERENT notations (LaTeX vs Unicode) is still the same answer (live CP02-Q06)', async () => {
  const work = ['α + β = -(-8)/2 = 4, αβ = 5/2', '(α + 1/β)(β + 1/α) = (αβ + 1)²/(αβ) = 49/10'];
  const steps = work.map((w) => S({ studentWork: w, marksAwarded: 1.5 }));
  const reply = (line) => WITH_INV(INV([1, line]), R(1, steps, { finalAnswerCorrect: true }));
  const h = harness({ replies: [reply(String.raw`\alpha + \beta = -(-8)/2 = 4, \quad \alpha\beta = 5/2`)] });
  assert.equal((await h.sheet(sheet([sq(1, { textAnswer: undefined })], DOC))).body.results[0].marksAwarded, 3, 'a real answer is never zeroed for its notation');
  // CONTROL: an inventory line that is genuinely not in the work still makes the question unattempted
  const c = harness({ replies: [reply(String.raw`\sin^2 \theta + \cos^2 \theta = 1`)] });
  assert.equal((await c.sheet(sheet([sq(1, { textAnswer: undefined })], DOC))).body.results[0].marksAwarded, 0);
});

/* HOTFIX-1 (live 2026-10-06, owner paper Q8): a correct photographed Science answer returned as
   ONE long step was zeroed "not on your page" because the copy check compared it with the
   MODEL-GENERATED scheme-first cache solution (a C&I single sends no stored scheme). */
const Q8_TEXT = 'Why is the wall of the left ventricle of the human heart thicker than that of the right ventricle?';
const Q8_ANSWER = 'The left ventricle pumps oxygenated blood to all parts of the body, so it has to pump with more force. The right ventricle pumps blood only to the lungs. So the left wall is thicker.';
const Q8_GENERATED = ['The left ventricle pumps oxygenated blood to all parts of the body, so it has to pump with more force.', 'The right ventricle pumps blood only to the lungs, which are close to the heart.', 'So the wall of the left ventricle is thicker and more muscular.'];
const Q8_REPLY = REPLY(R(1, [S({ studentWork: Q8_ANSWER, marksAwarded: 2, marksAvailable: 2 })], { finalAnswerCorrect: true }));

test('§P0.13 the copy check compares ONLY a STORED scheme — a correct one-step answer matching a GENERATED cache solution is graded (owner Q8)', async () => {
  const cache = { getOrCreateModelSolution: async () => ({ schemeSteps: Q8_GENERATED }) };
  const h = harness({ replies: [Q8_REPLY], deps: { solutionCache: cache } });
  const r = (await h.single({ question: Q8_TEXT, marks: 2, subject: 'Science', topic: 'Life Processes', ...PHOTO, acceptsV2: true })).body;
  assert.deepEqual([r.marksAwarded, r.totalMarks, r.annotatedSteps[0].status], [2, 2, 'correct'], 'a correct answer is never zeroed for matching a generated solution');
  assert.ok(h.prompt().includes(Q8_GENERATED[0]), 'the generated solution still guides the grade (it is in the prompt)');
  // CONTROL — true positive kept: the SAME words as a STORED bank scheme are still caught as copied
  const stored = (await harness({ replies: [Q8_REPLY] }).sheet(sheet([sq(1, { marks: 2, questionText: Q8_TEXT, textAnswer: undefined, solutionSteps: Q8_GENERATED })], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body.results[0];
  assert.deepEqual([stored.marksAwarded, stored.teacherNote], [0, grading.NO_ANSWER_ON_PAGE_NOTE]);
});

test('§P0.14 a question the PAGE INVENTORY confirms (listed, first line in its work) is never zeroed by the copy check', async () => {
  const q = sq(1, { marks: 2, questionText: Q8_TEXT, textAnswer: undefined, solutionSteps: Q8_GENERATED });
  const reply = (line) => WITH_INV(INV([1, line]), R(1, [S({ studentWork: Q8_ANSWER, marksAwarded: 2, marksAvailable: 2 })], { finalAnswerCorrect: true }));
  const confirmed = (await harness({ replies: [reply('The left ventricle pumps oxygenated blood to all parts of the body')] }).sheet(sheet([q], DOC))).body.results[0];
  assert.equal(confirmed.marksAwarded, 2);
  // CONTROL: a presence-only inventory entry (nothing quotable) does not confirm — the copy check applies
  const bare = (await harness({ replies: [reply('Q1')] }).sheet(sheet([q], DOC))).body.results[0];
  assert.deepEqual([bare.marksAwarded, bare.teacherNote], [0, grading.NO_ANSWER_ON_PAGE_NOTE]);
});

/* ══ §C2.9–§C2.12 · THE ECF AUDIT (controller decisions D24/D26) ══════════════
   (a) an accepted departure step keeps its type even when it lost nothing itself; (b) CBSE 11
   "penalized only once" enforced wherever the schema marks the original slip; D26: an invalid
   method scores 0 for its part; and the August §13.1b rule on the MULTI-question path the
   owner's paper (Q9) grades through. */

test('§C2.9 (a) a departure step that lost nothing KEEPS its type: its cost (the zeroed work) is typed, never "four zeros"', async () => {
  const steps = (dep) => [
    S({ description: 'Sets up', studentWork: 'x^2 - 2x - 8 = 0' }),
    S({ description: 'Departs', studentWork: 'Solves x^2 + 2x - 8 = 0 instead', mistakeType: 'conceptual', ...(dep ? { isDeparture: true, departureKind: 'different-problem' } : {}) }),
    S({ description: 'Below', studentWork: 'x = 2' }),
    S({ description: 'Below', studentWork: 'x = -4' }),
  ];
  const r = (await harness({ replies: [REPLY(R(1, steps(true), { finalAnswerCorrect: false }))] }).sheet(sheet([sq(1, { marks: 4 })], { acceptsV2: true }))).body.results[0];
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [1, 1, 0, 0]);
  assert.equal(r.annotatedSteps[1].mistakeType, 'conceptual', 'the departure step keeps its type');
  assert.deepEqual(r.mistakeSummary, { conceptual: 1, calculation: 0, silly: 0, presentation: 0, departure: 1 });
  assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), conceptual: 2 }, 'the zeroed work is charged to the departure\'s type, not untyped');
  // CONTROL (ruling 7): the same step WITHOUT a departure lost nothing and is correct — no mistake, no type.
  const c = (await harness({ replies: [REPLY(R(1, steps(false), { finalAnswerCorrect: false }))] }).sheet(sheet([sq(1, { marks: 4 })]))).body.results[0];
  assert.equal(c.annotatedSteps[1].mistakeType, null);
  assert.equal(c.mistakeSummary.conceptual, 0);
});

const SLIP_STEPS = (o = {}) => [
  S({ description: 'States the formula', studentWork: 'D = b^2 - 4ac', ...o.s0 }),
  S({ description: 'Substitutes c', studentWork: 'D = 4 - 4(1)(9)', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'silly', ...o.s1 }),
  S({ description: 'Simplifies', studentWork: 'D = 4 - 36 = -32', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: null, ...o.s2 }),
  S({ description: 'Concludes', studentWork: 'No real roots', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: null, ...o.s3 }),
];
test('§C2.10 (b) CBSE 11: below the ORIGINAL slip, an untyped step that lost marks is carrying the value forward — no deduction, its marks restored', async () => {
  const grade = async (steps, marks = 4, v2 = true) => (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: false }))] })
    .sheet(sheet([sq(1, { marks })], { acceptsV2: v2 }))).body.results[0];
  const r = await grade(SLIP_STEPS());
  // PR-2b (targeted round, half-mark weighting): the miscopy is charged ONCE at ½ (§C2.3).
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [1, 0.5, 1, 1], 'the miscopy costs ½ ONCE; the work after it earns ECF');
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksDeducted), [0, 0.5, 0, 0], 'a carried value is never deducted twice');
  assert.deepEqual(r.annotatedSteps.map((s) => s.mistakeType), [null, 'silly', null, null]);
  assert.equal(r.marksAwarded, 3.5);
  assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), silly: 0.5 });
  // CONTROLS — each fixture differs in ONE thing and the charge stands:
  // no typed slip anywhere (the schema marks no original) → nothing to carry, nothing restored
  assert.equal((await grade(SLIP_STEPS({ s1: { mistakeType: null } }))).marksAwarded, 1);
  // the untyped steps are in ANOTHER part → ECF does not cross parts
  const parts = await grade(SLIP_STEPS({ s0: { part: '(i)' }, s1: { part: '(i)' }, s2: { part: '(ii)' }, s3: { part: '(ii)' } }));
  assert.deepEqual(parts.annotatedSteps.map((s) => s.marksAwarded), [1, 0, 0, 0]);
  // an unattempted step after the slip stays unattempted
  const un = await grade(SLIP_STEPS({ s3: { status: 'unattempted', studentWork: '' } }));
  assert.deepEqual([un.annotatedSteps[3].status, un.annotatedSteps[3].marksAwarded], ['unattempted', 0]);
  // a step with NO working shown carries nothing forward — it keeps its charge
  const blank = await grade(SLIP_STEPS({ s3: { studentWork: '' } }));
  assert.deepEqual([blank.annotatedSteps[3].marksAwarded, blank.annotatedSteps[3].marksDeducted], [0, 1]);
  // the restoration never lifts the question past its cap (a wrong final answer never earns full marks)
  const cap = await grade(SLIP_STEPS(), 3);
  assert.equal(cap.marksAwarded, 2.5);
  assert.deepEqual([cap.annotatedSteps[2].marksDeducted, cap.annotatedSteps[3].marksDeducted], [0, 0]);
});

test('§C2.11 D26: a right answer by an INVALID METHOD scores 0 for its part, the invalid step included; a different-problem step keeps its own marks', async () => {
  const steps = (kind) => [
    S({ description: 'Sets up the statement', studentWork: 'Let n be odd' }),
    S({ description: 'Checks examples as a proof', studentWork: 'n = 1, 3, 5 all work, so it is true', mistakeType: 'conceptual', isDeparture: true, departureKind: kind }),
    S({ description: 'Concludes', studentWork: 'Hence proved' }),
  ];
  const r = (await harness({ replies: [REPLY(R(1, steps('invalid-method'), { finalAnswerCorrect: true }))] }).sheet(sheet([sq(1)]))).body.results[0];
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [1, 0, 0], 'the invalid method and the answer it reached earn nothing');
  const c = (await harness({ replies: [REPLY(R(1, steps('different-problem'), { finalAnswerCorrect: true }))] }).sheet(sheet([sq(1)]))).body.results[0];
  assert.deepEqual(c.annotatedSteps.map((s) => s.marksAwarded), [1, 1, 0], 'CONTROL: a different-problem departure step keeps what it independently earned');
});

test('§C2.12 ★ the August §13.1b rule on the MULTI-question path (C&I multi, the owner\'s Q9 path): wrong final answer, no departure → the step marks STAND', async () => {
  const Q9 = [
    S({ part: '(i)', description: 'Method: favourable over total', studentWork: 'P = n(E)/36' }),
    S({ part: '(i)', description: 'Counts the favourable outcomes', studentWork: 'n(E) = 5, P = 5/36', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation' }),
    S({ part: '(ii)', description: 'Part (ii)', studentWork: 'P = 1/6' }),
  ];
  const WRONG_LAST = [S({ studentWork: 'x^2 - 2x - 8 = 0' }), S({ studentWork: '(x - 4)(x + 2) = 0' }), S({ studentWork: 'x - 4 = 0 or x + 2 = 0' }), S({ studentWork: 'x = 5' })];
  const results = [R(1, [S(), S(), S()], { finalAnswerCorrect: true }), R(2, Q9, { finalAnswerCorrect: false }), R(3, WRONG_LAST, { finalAnswerCorrect: false })];
  const qs = (o = {}) => [sq(1, o), sq(2, o), sq(3, { marks: 4, ...o })];
  for (const [label, req, reply] of [
    ['one document (C&I multi), with its page inventory', sheet(qs({ textAnswer: '' }), DOC), WITH_INV(INV([1, 'x = 4'], [2, 'P = n(E)/36'], [3, 'x^2 - 2x - 8 = 0']), ...results)],
    ['typed set', sheet(qs()), REPLY(...results)],
  ]) {
    const body = (await harness({ replies: [reply] }).sheet(req)).body;
    // GRADER-SETUP-B-1 (B5) fires only where a stored KEY also says mismatch (independent review of #2089, N3): Q3 has no key, so
    // the base rule stands — only full marks are withheld (13.1b). Q9 is unchanged: its wrong answer is explained by the count slip.
    assert.deepEqual(body.results.map((r) => r.marksAwarded), [3, 2, 3.5], label);
    const q9 = body.results[1].annotatedSteps;
    assert.deepEqual([q9[0].marksAwarded + q9[1].marksAwarded, q9[2].marksAwarded], [1, 1], label + ': Q9 (i) 1/2 — method credit kept — and (ii) 1/1');
    assert.deepEqual(body.results[2].annotatedSteps.map((s) => s.marksAwarded), [1, 1, 1, 0.5], label + ': only FULL marks are withheld (13.1b; no key, so B5 does not fire)');
    assert.ok(body.results.every((r) => r.questionDepartureError === false), label + ': nothing here is a departure');
  }
});

/* ══ §T · GRADER-CORE-1 PR-2b — THE TARGETED ROUND (owner, 2026-10-05) ════════════════
   The failing items of PR-2's acceptance run only, in the owner's priority order:
   (1) false comments, (2) minus-sign quotes, (3) ECF on fudged steps, (4) half-mark weighting. */

test('§T1.1 ★ a final value with its UNIT is still arithmetic: "50 − 16 = 36 m" is charged (live CP02-Q08 scored 5/5, "flawless"); a variable is never read as a unit', async () => {
  assert.equal(falseEqualities('Length of pool = 50 − 16 = 36 m').length, 1);
  assert.equal(falseEqualities('A = 1/2 × 22 × 14 = 144 cm²').length, 1);
  assert.deepEqual(falseEqualities('Breadth of pool = 40 − 16 = 24 m'), [], 'CONTROL: a true line with its unit stands');
  // a letter with more equation after it is a VARIABLE (a quote that joined two lines, live GS-SUP-03)
  assert.deepEqual(falseEqualities('1/v = −1/30 − 1/90 = −4/90 = −2/45 v = −45/2 = −22.5 cm'), []);
  assert.deepEqual(falseEqualities('2l = 10'), [], 'a coefficient on a variable is never a number with a unit');
  const steps = [S({ marksAwarded: 4, studentWork: 'x = 8' }), S({ marksAwarded: 1, studentWork: 'Length of pool = 50 − 16 = 36 m\nBreadth of pool = 40 − 16 = 24 m' })];
  const r = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] }).single(single({ marks: 5 }))).body;
  assert.equal(r.marksAwarded, 4.5);
  assert.equal(r.annotatedSteps[1].teacherAnnotation, '½ Check the arithmetic here: 50 − 16 is not 36 m.');
});

test('§T1.2 ★ a note written for FULL marks is replaced when the arithmetic check lowers the grade, and a rubric that states the wrong value is dropped (live GS-MM-05.Q4)', async () => {
  const steps = [S({ marksAwarded: 1, studentWork: 'R − r = 1' }), S({ marksAwarded: 1, studentWork: 'R² − r² = 1232/308 = 8' }), S({ marksAwarded: 1, studentWork: 'R = 4.5 cm, r = 3.5 cm' })];
  const rubric = [{ point: 'R − r = 1 and the volume equation', marks: 1 }, { point: 'Evaluating R² − r² = 8 and R + r = 8', marks: 1 }, { point: 'Solving for R and r', marks: 1 }];
  const full = R(1, steps, { finalAnswerCorrect: true, rubric, teacherNote: 'Excellent solution! The steps are clear and the calculations are exact.' });
  for (const acceptsV2 of [false, true]) {
    const r = (await harness({ replies: [REPLY(full)] }).single(single({ marks: 3, acceptsV2 }))).body;
    assert.equal(r.marksAwarded, 2.5);
    assert.equal(r.teacherNote, 'Check the arithmetic in your working: 1232/308 is not 8.', 'the praise for "exact calculations" is gone (acceptsV2=' + acceptsV2 + ')');
    if (acceptsV2) assert.equal(r.rubric, null, 'a rubric derived from the student\'s wrong value is not shown');
    // the later tick no longer calls the carried wrong radii "correct": it says they are ECF
    assert.equal(r.annotatedSteps[2].teacherAnnotation, '✓ Worked correctly from your own earlier value (error carried forward), so no further mark is lost here.');
    assert.equal(r.annotatedSteps[2].marksAwarded, 1, 'and keeps its marks');
  }
  // CONTROL: the model did NOT think it full marks — its own note is kept and the finding added;
  // a rubric that does not state the wrong value stays
  const part = R(1, [steps[0], steps[1], S({ status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation', studentWork: 'R = 5 cm' })],
    { finalAnswerCorrect: false, rubric: [rubric[0], { point: 'Evaluating R² − r²', marks: 1 }, rubric[2]], teacherNote: 'Check your final values.' });
  const c = (await harness({ replies: [REPLY(part)] }).single(single({ marks: 3, acceptsV2: true }))).body;
  assert.equal(c.teacherNote, 'Check your final values. Check the arithmetic in your working: 1232/308 is not 8.');
  assert.equal(c.rubric.length, 3);
});

test('§T1.3 ★ an OBJECTIVE question listed in the page inventory is held to PRESENCE only — its step quotes the option, not the first line (live CP04-Q01: "no answer found" on an answered MCQ)', async () => {
  const mcq = MCQ({ textAnswer: '' });
  const pick = R(1, [S({ description: 'Option chosen', studentWork: 'Ans: TTww', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'silly' })], { finalAnswerCorrect: false });
  const listed = WITH_INV(INV([1, 'Cross: Tt x Tt gives TT, Tt, Tt, tt so the answer is']), pick);
  const r = (await harness({ replies: [listed] }).sheet(sheet([mcq], { ...DOC, acceptsV2: true }))).body.results[0];
  assert.notEqual(r.teacherNote, grading.NO_ANSWER_ON_PAGE_NOTE);
  assert.deepEqual([r.marksAwarded, r.annotatedSteps[0].status, r.annotatedSteps[0].mistakeType], [0, 'incorrect', 'silly']);
  // CONTROLS: an objective question ABSENT from the inventory is NOT GRADED (controller decision D38,
  // GRADER-CORE-1 PR-3: pending, never a 0 shown as graded); a SUBJECTIVE question whose first line
  // is not in its work is still unattempted (§P0.8)
  const absent = (await harness({ replies: [WITH_INV(INV([2, 'Something else entirely here']), pick)] }).sheet(sheet([mcq], { ...DOC, acceptsV2: true }))).body.results[0];
  assert.deepEqual([absent.couldNotRead, absent.note, absent.notGraded], [true, grading.NOT_FOUND_ON_PAGE_NOTE, 'unreadable']);
  const subj = WITH_INV(INV([1, 'Mendel crossed tall pea plants with dwarf pea plants']), FULL(1, PARAPHRASE));
  assert.equal((await harness({ replies: [subj] }).sheet(sheet([R5_Q(1)], DOC))).body.results[0].marksAwarded, 0);
});

test('§T1.4 the glyph agrees with the mark: a "½" on a step that lost nothing becomes ✓; a "×" on a step that kept marks becomes ½', async () => {
  const steps = [S({ marksAwarded: 1, teacherAnnotation: '½ Correct rejection of the negative root.' }),
    S({ status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'calculation', teacherAnnotation: '× Slip in the last line.' })];
  const r = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: false }))] }).single(single({ marks: 2 }))).body;
  assert.equal(r.annotatedSteps[0].teacherAnnotation, '✓ Correct rejection of the negative root.');
  assert.equal(r.annotatedSteps[1].teacherAnnotation, '½ Slip in the last line.');
  // CONTROL: a "½" on a step that did lose half its marks is left alone (not a unit: on a Maths
  // question that never asks for one, ruling 6 gives a unit deduction back — GRADER-CORE-1 PR-3)
  assert.equal(r.annotatedSteps.length, 2);
  const keep = [S({ status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', teacherAnnotation: '½ Conclusion not written.' }), S()];
  assert.equal((await harness({ replies: [REPLY(R(1, keep, { finalAnswerCorrect: false }))] }).single(single({ marks: 2 }))).body.annotatedSteps[0].teacherAnnotation, '½ Conclusion not written.');
});

test('§T2.1 ★ a QUOTE that lost a minus sign never turns a correct step wrong (live CP01-Q05); the same unsigned line in the student\'s TYPED words is still charged', async () => {
  const quoted = 'x = (-8/7 - 4)/(8/7 + 1) = (-36/7)/(15/7) = 36/15 = 12/5';
  const steps = [S({ marksAwarded: 1, studentWork: 'k = 8/7' }), S({ marksAwarded: 1, studentWork: quoted })];
  const photo = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] })
    .sheet(sheet([sq(1, { marks: 2, textAnswer: '' })], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body.results[0];
  assert.equal(photo.marksAwarded, 2, 'a sign-only difference in the model\'s quote is not charged');
  assert.ok(!/Check the arithmetic/.test(JSON.stringify(photo)), 'and no false arithmetic comment');
  // CONTROL 1: the student TYPED the unsigned equality — a real sign slip, charged
  const typed = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] }).single(single({ marks: 2, textAnswer: 'k = 8/7\n' + quoted }))).body;
  assert.equal(typed.marksAwarded, 1.5);
  // CONTROL 2: a difference that is not sign-only is charged in a quote; the model's own text
  // (correctedWorking) keeps the strict check
  assert.equal(falseEqualities('(-36/7)/(15/7) = 36/14', { quoted: true }).length, 1);
  assert.equal(falseEqualities(quoted).length, 1);
});

test('§T3.1 ★ NO ECF THROUGH A FUDGED STEP: after a "factorisation" of a quadratic with no real roots that does not multiply out to it, the roots and the answer earn nothing, charged once (golden GS-M15-a)', async () => {
  const head = [
    S({ description: 'Defines', studentWork: 'Let the speed be x km/h', marksAwarded: 0.5 }),
    S({ description: 'Forms', studentWork: '480/x − 480/(x − 8) = 3', status: 'incorrect', marksAwarded: 0, marksDeducted: 1.5, mistakeType: 'conceptual' }),
  ];
  const tail = (quad, factor) => [
    S({ description: 'Simplifies', studentWork: '3x² − 24x ± 3840 = 0\n' + quad, marksAwarded: 1.5 }),
    S({ description: 'Factorises', studentWork: factor, status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation' }),
    S({ description: 'Concludes', studentWork: 'x = 40 or x = −32. Speed cannot be negative.\n∴ Speed = 40 km/h', marksAwarded: 0.5 }),
  ];
  const grade = async (steps) => (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] }).single(single({ marks: 5, acceptsV2: true }))).body;
  const r = await grade([...head, ...tail('x² − 8x + 1280 = 0', '(x − 40)(x + 32) = 0')]);
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksAwarded), [0.5, 0, 1.5, 0, 0], 'the key: 0.5 + 0 + 1.5 + 0 + 0');
  assert.equal(r.marksAwarded, 2);
  assert.equal(r.annotatedSteps[4].mistakeType, null, 'the zeroed answer is not a fresh mistake');
  assert.deepEqual(r.annotatedSteps.map((s) => s.marksDeducted), [0, 1.5, 0, 1.5, 0], 'charged ONCE, on the fudged step');
  assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), conceptual: 1.5, calculation: 1.5 });
  assert.deepEqual([r.departureKind, r.questionDepartureError], [null, false], 'not a departure');
  assert.ok(r.teacherNote.includes('does not multiply out to your own quadratic'));
  // CONTROL 1: a WRONG factorisation of a quadratic that HAS real roots is an ordinary slip — ECF stands
  const slip = await grade([...head, ...tail('x² − 8x − 1280 = 0', '(x − 40)(x + 30) = 0')]);
  assert.equal(slip.annotatedSteps[4].marksAwarded, 0.5);
  // the model CREDITED the false line itself: it costs ½ there, and the later steps still earn nothing
  const credited = [...head, ...tail('x² − 8x + 1280 = 0', '(x − 40)(x + 32) = 0')];
  credited[3] = S({ description: 'Factorises', studentWork: '(x − 40)(x + 32) = 0', marksAwarded: 1 });
  const cr = await grade(credited);
  assert.deepEqual(cr.annotatedSteps.map((s) => s.marksAwarded), [0.5, 0, 1.5, 0.5, 0]);
  assert.ok(cr.annotatedSteps[3].teacherAnnotation.startsWith('½ Check the factorisation here: (x − 40)(x + 32) = 0 does not multiply out'));
  // CONTROL 2: a TRUE factorisation fudges nothing
  assert.equal(fudgedFactorisation([{ studentWork: 'x² − 8x − 1280 = 0' }, { studentWork: '(x − 40)(x + 32) = 0' }]), null);
  assert.equal(fudgedFactorisation([{ studentWork: '2x² − 7x + 5 = 0\n(2x − 5)(x − 1) = 0' }]), null, 'owner Q2: consistent with the student\'s own equation');
});

test('§T4.1 ★ a FORMAT deduction is charged ONCE per question: two answers without their unit lose ½, not 1 (owner Q5; GS-S10-a arrows)', async () => {
  const steps = [
    S({ description: 'R', studentWork: 'R = 1', status: 'partial', marksAwarded: 1, marksDeducted: 0.5, marksAvailable: 1.5, mistakeType: 'presentation', teacherAnnotation: '½ Correct value, but the SI unit (Ω) is missing.' }),
    S({ description: 'I', studentWork: 'I = 6/1 = 6', status: 'partial', marksAwarded: 1, marksDeducted: 0.5, marksAvailable: 1.5, mistakeType: 'presentation', teacherAnnotation: '½ Correct value, but the unit A is missing.' }),
  ];
  const sci = (st, acceptsV2 = true) => harness({ replies: [REPLY(R(1, st, { finalAnswerCorrect: true }))] }).single(single({ subject: 'Science', marks: 3, acceptsV2 }));
  const r = (await sci(steps)).body;
  assert.equal(r.marksAwarded, 2.5);
  assert.deepEqual(r.annotatedSteps.map((s) => [s.status, s.marksAwarded, s.mistakeType]), [['partial', 1, 'presentation'], ['correct', 1.5, null]]);
  assert.ok(r.annotatedSteps[1].teacherAnnotation.startsWith('✓ ') && r.annotatedSteps[1].teacherAnnotation.endsWith('no further mark is lost here.'));
  assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), presentation: 0.5 });
  // the model's note claiming the deduction PER answer is false once it is charged once — it goes;
  // its plain advice stays (live GS-S10-a: "rays without arrowheads lose ½ mark per diagram")
  const noted = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true, teacherNote: 'Good working. Missing units cost ½ mark for each answer. Always write SI units.' }))] })
    .single(single({ subject: 'Science', marks: 3, acceptsV2: true }))).body;
  assert.equal(noted.teacherNote, 'Good working. Always write SI units.');
  // CONTROL: two DIFFERENT format elements (a unit and the ray arrows) are two deductions
  const two = [steps[0], { ...steps[1], teacherAnnotation: '½ The arrows are missing on the rays.' }];
  assert.equal((await sci(two)).body.marksAwarded, 2);
});

/* ══ §C3b · ANSWER–QUESTION MISMATCH ═════════════════════════════════════════ */

test('§C3b.1 evidence-backed "no" → answerMismatch: 0 marks, no steps, the does-not-address note (v2 and legacy wording)', async () => {
  const v2 = (await harness({ replies: [REPLY(MISMATCH_R(1))] }).single(single({ textAnswer: MISMATCH_Q(1).textAnswer, acceptsV2: true }))).body;
  assert.deepEqual([v2.answerMismatch, v2.marksAwarded, v2.annotatedSteps.length, v2.teacherNote], [true, 0, 0, grading.MISMATCH_NOTE_V2]);
  assert.match(v2.teacherNote, /does not address the question/);
  const legacy = (await harness({ replies: [REPLY(MISMATCH_R(1))] }).single(single({ textAnswer: MISMATCH_Q(1).textAnswer }))).body;
  assert.deepEqual([legacy.ok, legacy.marksAwarded, legacy.teacherNote, 'answerMismatch' in legacy], [true, 0, grading.MISMATCH_NOTE_LEGACY, false]);
});

test('§C3b.2 set totals: v2 treats a mismatch exactly like couldNotRead; legacy counts it as a graded 0', async () => {
  const raw = REPLY(R(1, [S({ marksAwarded: 2, status: 'partial', marksDeducted: 1 })]), MISMATCH_R(2));
  const pick = (b) => [b.gradedCount, b.pendingCount, b.gradedMarksAwarded, b.gradedMarksTotal, b.worksheetTotalMarks];
  assert.deepEqual(pick((await harness({ replies: [raw] }).sheet(sheet([sq(1), MISMATCH_Q(2)], { acceptsV2: true }))).body), [1, 1, 2, 3, 6]);
  assert.deepEqual(pick((await harness({ replies: [raw] }).sheet(sheet([sq(1), MISMATCH_Q(2)]))).body), [2, 0, 2, 6, 6]);
});

test('§C3b.3 CONTROLS: a quote not in the question, a work quote not in the typed answer, or a credited correct step → no mismatch', async () => {
  const variants = [
    { mismatchEvidence: { question: 'Find the area of a circle', work: 'Photosynthesis makes glucose' } },
    { mismatchEvidence: { question: 'x^2 - 2x - 8 = 0', work: 'Respiration releases energy' } },
    { annotatedSteps: [S({ studentWork: 'Photosynthesis makes glucose' })] },
  ];
  for (const v of variants) {
    const r = (await harness({ replies: [REPLY({ ...MISMATCH_R(1), ...v })] }).single(single({ textAnswer: MISMATCH_Q(1).textAnswer, acceptsV2: true }))).body;
    assert.equal(r.answerMismatch, false, JSON.stringify(v));
    assert.ok(r.annotatedSteps.length > 0);
  }
});

test('§C3b.4 a placeholder question (topic name, "Submitted question", short chapter name) never yields a mismatch verdict', async () => {
  for (const question of [TOPIC, 'Submitted question', 'Real Numbers', 'Light Reflection And Refraction']) {
    const r = (await harness({ replies: [REPLY(MISMATCH_R(1))] }).single(single({ question, textAnswer: MISMATCH_Q(1).textAnswer, acceptsV2: true }))).body;
    assert.equal(r.answerMismatch, null, question);
  }
  // A label with a digit and an instruction word is caught only by the label-equality rule.
  // The evidence quote is taken from that label, so only the placeholder rule can stop it.
  const label = 'Chapter 5: find the nth term of an AP';
  const labelR = { ...MISMATCH_R(1), mismatchEvidence: { question: 'nth term', work: 'Photosynthesis makes glucose' } };
  const byLabel = (await harness({ replies: [REPLY(labelR)] }).single(single({ question: label, topic: label, textAnswer: MISMATCH_Q(1).textAnswer, acceptsV2: true }))).body;
  assert.equal(byLabel.answerMismatch, null);
  const addr = async (a) => (await harness({ replies: [REPLY(R(1, [S()], { addressesQuestion: a }))] }).single(single({ acceptsV2: true }))).body.answerMismatch;
  assert.deepEqual([await addr('yes'), await addr('partly'), await addr('unknown')], [false, false, null]);
});

test('§C3b.5 an explicit NON-ATTEMPT ("Don\'t know", a blank page) is unattempted, never a mismatch — even when the model says "no" with evidence (live owner Q6, GS-M24-a)', async () => {
  const dk = { ...R(1, [S({ studentWork: "Don't know", status: 'unattempted', marksAwarded: 0, marksDeducted: 3 })]), addressesQuestion: 'no', mismatchEvidence: { question: 'x^2 - 2x - 8 = 0', work: "Don't know" } };
  const v2 = (await harness({ replies: [REPLY(dk)] }).single(single({ textAnswer: "Don't know", acceptsV2: true }))).body;
  assert.deepEqual([v2.answerMismatch, v2.marksAwarded, v2.annotatedSteps[0].status], [false, 0, 'unattempted']);
  assert.deepEqual(v2.marksLostByType, { ...grading.zeroLost(), unattempted: 3 });
  const blank = { ...R(1, [S({ studentWork: 'null', status: 'unattempted', marksAwarded: 0, marksDeducted: 3 })]), addressesQuestion: 'no', mismatchEvidence: { question: 'x^2 - 2x - 8 = 0', work: 'Blank page' } };
  const legacy = (await harness({ replies: [REPLY(blank)] }).sheet(sheet([sq(1, { textAnswer: undefined })], { uploads: [{ qNumber: 1, ...PHOTO }] }))).body.results[0];
  assert.ok(!/does not address/.test(legacy.teacherNote), 'legacy: no false "does not address the question" note: ' + legacy.teacherNote);
  // CONTROL: a real unrelated answer with evidence is still a mismatch (§C3b.1's fixture)
  const real = (await harness({ replies: [REPLY(MISMATCH_R(1))] }).single(single({ textAnswer: MISMATCH_Q(1).textAnswer, acceptsV2: true }))).body;
  assert.equal(real.answerMismatch, true);
  // CONTROL (live GS-MM-03): a wrong PAGE comes back as one "unattempted" step, but its evidence
  // quotes real unrelated text — that IS a mismatch
  const page = { ...R(1, [S({ studentWork: 'null', status: 'unattempted', marksAwarded: 0, marksDeducted: 3 })]), addressesQuestion: 'no', mismatchEvidence: { question: 'x^2 - 2x - 8 = 0', work: 'Class 10 · Practice Test (Maths and Science)' } };
  const wrongPage = (await harness({ replies: [REPLY(page)] }).sheet(sheet([sq(1, { textAnswer: undefined })], { uploads: [{ qNumber: 1, ...PHOTO }], acceptsV2: true }))).body.results[0];
  assert.equal(wrongPage.answerMismatch, true);
});

/* ══ §MODEL · THE GRADING MODEL, ITS BUDGET, THE COUNTED FALLBACK ════════════ */

const STRONG = { GRADING_MODEL: 'strong-model', GRADING_THINKING_BUDGET: 2048 };
const unavailable = (status, message) => Object.assign(new Error(message), { status });
const quietWarn = async (fn) => {
  const orig = console.warn;
  const seen = [];
  console.warn = (...a) => { seen.push(a.join(' ')); };
  try { await fn(); } finally { console.warn = orig; }
  return seen;
};

test('§MODEL.1 GRADING_MODEL is used, its thinkingBudget rides only on it, and X-Grading-Model names it', async () => {
  const h = harness({ replies: [REPLY(R(1, [S()]))], deps: STRONG });
  await h.single(single());
  assert.equal(h.calls[0].model, 'strong-model');
  assert.deepEqual(h.calls[0].genConfig.thinkingConfig, { thinkingBudget: 2048 });
  assert.equal(h.headers['X-Grading-Model'], 'strong-model');
  assert.deepEqual(h.counters, []);
  // CONTROL: without GRADING_MODEL the base model grades and no thinking cap is sent.
  const base = harness({ replies: [REPLY(R(1, [S()]))], deps: { GRADING_THINKING_BUDGET: 2048 } });
  await base.sheet(sheet([sq(1)]));
  assert.equal(base.calls[0].model, 'test-model');
  assert.equal(base.calls[0].genConfig.thinkingConfig, undefined);
  assert.equal(base.headers['X-Grading-Model'], 'test-model');
});

test('§MODEL.2 an unavailable model (404) retries ONCE on gemini-2.5-flash, counted, logged once, header names the fallback', async () => {
  const h = harness({ reply: ({ model }) => (model === 'strong-model' ? unavailable(404, 'models/strong-model is not found') : REPLY(R(1, [S()]))), deps: STRONG });
  const warns = await quietWarn(async () => {
    const out = await h.single(single());
    assert.equal(out.body.ok, true);
    assert.deepEqual(h.calls.map((c) => c.model), ['strong-model', 'gemini-2.5-flash']);
    assert.equal(h.calls[1].genConfig.thinkingConfig, undefined);
    assert.equal(h.headers['X-Grading-Model'], 'gemini-2.5-flash');
    assert.deepEqual(h.counters, [['grading.model_fallback', 1]]);
    // Later calls go straight to the fallback and are EACH counted (set endpoint too).
    await h.sheet(sheet([sq(1)]));
    assert.deepEqual(h.calls.map((c) => c.model), ['strong-model', 'gemini-2.5-flash', 'gemini-2.5-flash']);
    assert.equal(h.counters.length, 2);
    assert.equal(h.headers['X-Grading-Model'], 'gemini-2.5-flash');
  });
  assert.equal(warns.filter((w) => w.includes('[grading] model strong-model unavailable')).length, 1);
});

test('§MODEL.2b two CONCURRENT first requests that both hit the unavailable model: both counted, logged once', async () => {
  const h = harness({ reply: ({ model }) => (model === 'strong-model' ? unavailable(404, 'not found') : REPLY(R(1, [S()]))), deps: STRONG });
  const warns = await quietWarn(() => Promise.all([h.single(single()), h.single(single())]));
  assert.deepEqual(h.calls.map((c) => c.model), ['strong-model', 'strong-model', 'gemini-2.5-flash', 'gemini-2.5-flash']);
  assert.equal(h.counters.length, 2);
  assert.equal(warns.filter((w) => w.includes('[grading] model strong-model unavailable')).length, 1);
});

test('§MODEL.3 a 403 and a 400 naming the model also fall back; a plain 400 and a 500 do NOT', async () => {
  for (const err of [unavailable(403, 'permission denied'), unavailable(400, 'models/strong-model is not supported for generateContent')]) {
    const h = harness({ reply: ({ model }) => (model === 'strong-model' ? err : REPLY(R(1, [S()]))), deps: STRONG });
    await quietWarn(() => h.single(single()));
    assert.equal(h.counters.length, 1, err.message);
  }
  // ★ AMENDED by PR-3 (C8 + FU-GRADER-503-NOT-RETRIED): a 5xx is now retried ONCE inside the
  // grading time budget (a plain 400 still is not). Neither is a model-unavailable fallback.
  for (const [err, calls] of [[unavailable(400, 'Invalid JSON payload received'), 1], [unavailable(500, 'internal error'), 2]]) {
    const h = harness({ reply: () => err, deps: STRONG });
    const origError = console.error;
    console.error = () => {}; // the route logs the provider error before its 500
    try { await quietWarn(async () => { h.out = await h.single(single()); }); } finally { console.error = origError; }
    assert.equal(h.out.status, 500, err.message);
    assert.deepEqual([h.calls.length, h.counters.length], [calls, 0], err.message);
  }
  assert.equal(isModelUnavailable({ status: 404 }), true);
  assert.equal(isModelUnavailable({ status: 400, message: 'contents must not be empty' }), false);
});

test('§MODEL.3b a 400 rejecting the thinking cap retries the SAME model without it, counted, logged once, NEVER falls back, later calls omit the cap', async () => {
  const h = harness({ reply: ({ genConfig }) => (genConfig.thinkingConfig ? unavailable(400, 'thinking budget is not supported for this model') : REPLY(R(1, [S()]))), deps: STRONG });
  const warns = await quietWarn(async () => {
    const out = await h.single(single()); // handleCheckSolution -> core.callModel
    assert.equal(out.body.ok, true);
    assert.deepEqual(h.calls.map((c) => c.model), ['strong-model', 'strong-model']);
    assert.deepEqual(h.calls[0].genConfig.thinkingConfig, { thinkingBudget: 2048 });
    assert.equal(h.calls[1].genConfig.thinkingConfig, undefined);
    assert.equal(h.headers['X-Grading-Model'], 'strong-model');
    assert.deepEqual(h.counters, [['grading.thinking_cap_rejected', 1]]);
    await h.sheet(sheet([sq(1)])); // gradeStructuredSet -> core.callModel
    assert.deepEqual(h.calls.map((c) => c.model), ['strong-model', 'strong-model', 'strong-model']);
    assert.equal(h.calls[2].genConfig.thinkingConfig, undefined, 'the rejected cap is not sent again');
    assert.deepEqual(h.counters, [['grading.thinking_cap_rejected', 1]], 'no fallback counter, no second rejection');
    assert.equal(h.headers['X-Grading-Model'], 'strong-model');
  });
  assert.equal(warns.filter((w) => w.includes('thinking cap')).length, 1);
  assert.equal(warns.filter((w) => w.includes('unavailable')).length, 0);
  assert.equal(isModelUnavailable({ status: 400, message: 'Unsupported thinkingConfig' }), false);
  // CONTROL: a real model-unavailable 404 still falls back exactly as before (see §MODEL.2).
  const c = harness({ reply: ({ model }) => (model === 'strong-model' ? unavailable(404, 'models/strong-model is not found') : REPLY(R(1, [S()]))), deps: STRONG });
  await quietWarn(() => c.single(single()));
  assert.deepEqual(c.calls.map((x) => x.model), ['strong-model', 'gemini-2.5-flash']);
  assert.deepEqual(c.counters, [['grading.model_fallback', 1]]);
});

test('§MODEL.3c with NO budget set nothing changes: no thinkingConfig key on the wire and no counters', async () => {
  const h = harness({ replies: [REPLY(R(1, [S()]))], deps: { GRADING_MODEL: 'strong-model' } });
  await h.single(single());
  assert.equal(h.calls[0].genConfig.thinkingConfig, undefined);
  assert.equal('thinkingConfig' in h.calls[0].genConfig, false);
  assert.deepEqual(h.counters, []);
});

test('§MODEL.4 resolveGradingModel reads the environment and falls back to the code defaults', () => {
  // The shipped configuration, chosen by data (PR-2 live phase): gemini-3.8-flash, dynamic
  // thinking, every question to it (single mode); the fallback model stays gemini-2.5-flash.
  assert.deepEqual(resolveGradingModel({}), { model: 'gemini-3.8-flash', thinkingBudget: null, mode: 'single', lightModel: 'gemini-2.5-flash' });
  assert.equal(require('./modelConfig.cjs').GRADING_FALLBACK_MODEL, 'gemini-2.5-flash');
  assert.deepEqual(resolveGradingModel({ GRADING_MODEL: 'm', GRADING_THINKING_BUDGET: '2048', GRADING_MODE: 'ROUTER', GRADING_LIGHT_MODEL: 'l' }), { model: 'm', thinkingBudget: 2048, mode: 'router', lightModel: 'l' });
  assert.deepEqual([resolveGradingModel({ GRADING_THINKING_BUDGET: '-1' }).thinkingBudget, resolveGradingModel({ GRADING_MODE: 'fast' }).mode], [null, 'single']);
});

/* ══ §ROUTER · PER-QUESTION ROUTING (owner configuration (c)) ════════════════ */

const ROUTER = { GRADING_MODE: 'router', GRADING_MODEL: 'strong-model', GRADING_THINKING_BUDGET: 2048, GRADING_LIGHT_MODEL: 'light-model' };
const qNumsIn = (prompt) => [...prompt.matchAll(/^ {2}Q(\d+)\. \[/gm)].map((m) => Number(m[1]));
const echoReply = ({ prompt }) => REPLY(...qNumsIn(prompt).map((n) => R(n, [S({ marksAwarded: 1 })])));
const ROUTED_SET = [
  LETTER_MCQ({ qNumber: 1, pickedOption: 'a' }), // objective, known pick + key -> no model
  sq(2, { marks: 2 }), // typed 2-mark -> light
  sq(3, { marks: 3 }), // typed 3-mark -> strong
  sq(4, { marks: 2, questionText: 'Prove that √2 is irrational.' }), // proof -> strong
  sq(5, { marks: 1, textAnswer: '' }), // photographed -> strong
  LETTER_MCQ({ qNumber: 6, textAnswer: '' }), // objective, photographed pick -> light
];

test('§ROUTER.1 each model group is ONE call carrying only its questions; a known objective pick costs no call', async () => {
  const h = harness({ reply: echoReply, deps: ROUTER });
  const b = (await h.sheet(sheet(ROUTED_SET, { uploads: [{ qNumber: 5, ...PHOTO }, { qNumber: 6, ...PHOTO }] }))).body;
  assert.equal(h.calls.length, 2);
  const byModel = Object.fromEntries(h.calls.map((c, i) => [c.model, qNumsIn(h.prompt(i))]));
  assert.deepEqual(byModel, { 'light-model': [2, 6], 'strong-model': [3, 4, 5] });
  assert.equal(h.headers['X-Grading-Model'], 'light-model+strong-model');
  const strongCall = h.calls.find((c) => c.model === 'strong-model');
  const lightCall = h.calls.find((c) => c.model === 'light-model');
  assert.deepEqual(strongCall.genConfig.thinkingConfig, { thinkingBudget: 2048 });
  assert.equal(lightCall.genConfig.thinkingConfig, undefined);
  // the photo travels only with its own group
  assert.equal(lightCall.contents[0].parts.filter((p) => p.inlineData).length, 1);
  assert.equal(strongCall.contents[0].parts.filter((p) => p.inlineData).length, 1);
  assert.equal(b.results[0].marksAwarded, 1, 'Q1 scored deterministically: recorded "a" = key "Parallel"');
});

test('§ROUTER.2 deterministic objectives: a wrong recorded pick scores 0 and a typed bare letter needs no call', async () => {
  const h = harness({ reply: echoReply, deps: ROUTER });
  const b = (await h.sheet(sheet([LETTER_MCQ({ qNumber: 1, pickedOption: 'c' }), LETTER_MCQ({ qNumber: 2, textAnswer: '(a)' })]))).body;
  assert.equal(h.calls.length, 0);
  assert.deepEqual(b.results.map((r) => r.marksAwarded), [0, 1]);
  assert.equal(h.headers['X-Grading-Model'], 'none');
  // CONTROL: the same objective with NO key cannot be scored without a model (light).
  const nokey = harness({ reply: echoReply, deps: ROUTER });
  await nokey.sheet(sheet([LETTER_MCQ({ qNumber: 1, pickedOption: 'c', answer: null })]));
  assert.deepEqual(nokey.calls.map((c) => c.model), ['light-model']);
});

test('§ROUTER.3 a group whose reply is unparseable twice makes ONLY its own questions couldNotRead', async () => {
  const h = harness({ reply: (a) => (a.model === 'light-model' ? 'not json' : echoReply(a)), deps: ROUTER });
  await quietWarn(async () => { h.out = await h.sheet(sheet([sq(2, { marks: 2 }), sq(3, { marks: 3 })])); });
  const b = h.out.body;
  assert.deepEqual(h.calls.map((c) => c.model).sort(), ['light-model', 'light-model', 'strong-model']);
  assert.deepEqual(b.results.map((r) => r.couldNotRead), [true, false]);
  assert.deepEqual([b.gradedCount, b.pendingCount], [1, 1]);
});

// ★ AMENDED by PR-3 (spec C8): single mode no longer sends a paper as ONE call — the same
// set goes to the grading model in chunks of ≤ 3 (6 → 3 + 3), every chunk on that model.
// ★ AMENDED by PR-3, controller decision D43 (HYBRID): a paper of at most 10 questions is ONE
// call again (as PR-2 shipped); only a larger paper is chunked (§C8.2).
test('§ROUTER.4 CONTROL: single mode sends the same set to the grading model only — one call for a paper of ≤ 10 questions (D43)', async () => {
  const h = harness({ reply: echoReply, deps: STRONG });
  await h.sheet(sheet(ROUTED_SET, { uploads: [{ qNumber: 5, ...PHOTO }, { qNumber: 6, ...PHOTO }] }));
  assert.deepEqual(h.calls.map((c) => c.model), ['strong-model']);
  assert.deepEqual(qNumsIn(h.prompt(0)).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6]);
});

/* ══ §C8 · NO TIMEOUTS, FASTER (GRADER-CORE-1 PR-3) ══════════════════════════
   Chunks of ≤ 3 in parallel, one request deadline independent of GEMINI_TIMEOUT_MS, ONE retry
   (a timed-out chunk as singles), settled handling, merge by question id, a bounded
   solution-cache pre-phase. Deadlines here run in MILLISECONDS through the core's test seam
   `gradingTimingOverride` (production clamps them to [20 s, 70 s]). */

const { planChunks } = require('./core.cjs');
const timing = require('./timing.cjs');
const charge = require('./charge.cjs');
// singleCallMaxQuestions 0: these tests pin the CHUNK mechanics (failure, timeout, retry) on small
// papers; the D43 hybrid boundary itself (≤ 10 questions = one call) is pinned by §C8.2 / §D43.
const FAST = (o = {}) => ({ gradingTimingOverride: { deadlineMs: 600, chunkTimeoutMs: 150, cacheBudgetMs: 60, marginMs: 20, minRetryMs: 60, singleCallMaxQuestions: 0, ...o } });
const ALWAYS_CHUNK = { gradingTimingOverride: { ...timing.normaliseTiming({}), singleCallMaxQuestions: 0 } };
const never = () => new Promise(() => {});
const delay = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
const typedPaper = (n) => Array.from({ length: n }, (_, i) => sq(i + 1, { marks: 2, questionText: 'Question number ' + (i + 1) + ': solve it.' }));

test('§C8.1 planChunks: ≤ 3 per chunk, balanced, request order kept, and a repeated printed number never shares a chunk', () => {
  const ids = (qs) => planChunks(qs).map((c) => c.map((q) => q.qNumber));
  const N = (...ns) => ns.map((n) => ({ qNumber: n }));
  assert.deepEqual(ids(N(1)), [[1]]);
  assert.deepEqual(ids(N(1, 2, 3)), [[1, 2, 3]], 'a set of ≤ 3 is ONE chunk — byte-identical to the pre-PR-3 request');
  assert.deepEqual(ids(N(1, 2, 3, 4)), [[1, 2], [3, 4]], 'balanced: the slowest chunk decides the time');
  assert.deepEqual(ids(N(1, 2, 3, 4, 5, 6, 7, 8, 9, 10)), [[1, 2, 3], [4, 5, 6], [7, 8], [9, 10]]);
  const dup = planChunks(N(4, 5, 5, 6));
  assert.ok(dup.every((c) => new Set(c.map((q) => q.qNumber)).size === c.length), JSON.stringify(dup));
  assert.equal(dup.flat().length, 4, 'nothing dropped');
  // CONTROL: without the repeat the same four questions form two chunks of two.
  assert.deepEqual(ids(N(4, 5, 7, 6)), [[4, 5], [7, 6]]);
});

// ★ AMENDED by PR-3, controller decision D43 (HYBRID): 10 questions are ONE call now; 11 are
// the smallest chunked paper (3+3+3+2). The boundary is pinned at the end of this test.
test('§C8.2 an 11-question paper is graded as 4 chunk calls IN PARALLEL (all in flight before any answers); a 10-question paper is ONE call (D43)', async () => {
  let release;
  const gate = new Promise((r) => { release = r; });
  let inFlight = 0;
  let peak = 0;
  const h = harness({ reply: async (a) => { inFlight += 1; peak = Math.max(peak, inFlight); await gate; inFlight -= 1; return echoReply(a); } });
  const pending = h.sheet(sheet(typedPaper(11)));
  for (let i = 0; i < 20 && h.calls.length < 4; i += 1) await new Promise((r) => setImmediate(r));
  assert.equal(h.calls.length, 4, 'every chunk must be sent before the first one answers');
  release();
  const out = await pending;
  assert.equal(peak, 4);
  assert.deepEqual(h.calls.map((c, i) => qNumsIn(h.prompt(i)).length), [3, 3, 3, 2]);
  assert.equal(out.status, 200);
  assert.deepEqual([out.body.gradedCount, out.body.pendingCount, out.body.results.length], [11, 0, 11]);
  assert.deepEqual(out.body.results.map((r) => r.qNumber), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'results stay in request order');
  // D43 boundary: a 10-question paper is ONE call with the whole budget (no chunk cap).
  const ten = harness({ reply: echoReply });
  await ten.sheet(sheet(typedPaper(10)));
  assert.equal(ten.calls.length, 1, 'a paper of ≤ 10 questions is graded in ONE call (PR-2\'s path)');
  assert.ok(ten.calls[0].genConfig.timeoutMs > timing.DEFAULT_GRADING_CHUNK_TIMEOUT_MS, 'a single-call paper is not capped at the chunk timeout');
});

test('§C8.3 ★ TWO QUESTIONS PRINTED "Q5" are graded independently — merge by question id, never by number', async () => {
  // Controller B's live finding (OR-LIVE L3 on dd338130): both "Q5"s came back couldNotRead.
  const A = 'Find the ratio in which the y-axis divides the segment joining (5, -6) and (-1, -4).';
  const B = 'A myopic person cannot see beyond 80 cm. Name the lens and find its power.';
  const reply = ({ prompt }) => REPLY(...qNumsIn(prompt).map((n) => R(n, [S({ marksAwarded: prompt.includes(A) && n === 5 ? 2 : prompt.includes(B) && n === 5 ? 1 : 1, studentWork: 'w' })])));
  const h = harness({ reply });
  const out = await h.sheet(sheet([sq(4, { marks: 2 }), sq(5, { marks: 2, questionText: A }), sq(5, { marks: 3, questionText: B }), sq(6, { marks: 2 })]));
  const [q4, q5a, q5b, q6] = out.body.results;
  assert.deepEqual([q5a.couldNotRead, q5b.couldNotRead], [false, false], 'neither Q5 may be lost to the collision');
  assert.deepEqual([q5a.totalMarks, q5a.marksAwarded], [2, 2], 'the first Q5 keeps ITS OWN grade');
  assert.deepEqual([q5b.totalMarks, q5b.marksAwarded], [3, 1], 'the second Q5 keeps ITS OWN grade');
  assert.deepEqual([q4.qNumber, q6.qNumber], [4, 6]);
  assert.equal(out.body.gradedCount, 4);
  const withQ5 = h.calls.map((c, i) => h.prompt(i)).filter((p) => qNumsIn(p).includes(5));
  assert.equal(withQ5.length, 2, 'the two Q5s travel in DIFFERENT chunks');
  assert.ok(withQ5.every((p) => qNumsIn(p).filter((n) => n === 5).length === 1));
});

test('§C8.4 one chunk failing never kills the paper: its questions are "not graded", the rest graded, HTTP 200, uncharged', async () => {
  const bad = unavailable(400, 'Invalid JSON payload received'); // not retryable
  const h = harness({ reply: (a) => (qNumsIn(a.prompt).includes(3) ? bad : echoReply(a)), deps: ALWAYS_CHUNK });
  await quietWarn(async () => { h.out = await h.sheet(sheet(typedPaper(4))); });
  const b = h.out.body;
  assert.equal(h.out.status, 200);
  assert.deepEqual(b.results.map((r) => r.couldNotRead), [false, false, true, true]);
  assert.deepEqual([b.gradedCount, b.pendingCount], [2, 2]);
  assert.equal(b.results[2].note, grading.NOT_GRADED_ERROR_NOTE, 'honest: not marked, try again — never "re-upload"');
  assert.ok(!('notGraded' in b.results[2]), 'no v2 field without acceptsV2');
  assert.equal(charge.chargeableCountOf(h.res), 2, 'C9: only the two graded questions are chargeable');
  // CONTROL: the same paper with every chunk answering grades all four, and charges four.
  const ok = harness({ reply: echoReply });
  const all = (await ok.sheet(sheet(typedPaper(4)))).body;
  assert.deepEqual([all.gradedCount, all.pendingCount, charge.chargeableCountOf(ok.res)], [4, 0, 4]);
});

test('§C8.5 ★ a chunk that TIMES OUT is retried ONCE, smaller (as single-question calls), inside the deadline', async () => {
  const h = harness({ reply: (a) => (a.genConfig.attempt === 1 && qNumsIn(a.prompt).length > 1 ? never() : echoReply(a)), deps: FAST() });
  await quietWarn(async () => { h.out = await h.sheet(sheet(typedPaper(3))); });
  assert.equal(h.out.status, 200);
  assert.deepEqual(h.out.body.results.map((r) => [r.couldNotRead, r.marksAwarded]), [[false, 1], [false, 1], [false, 1]]);
  assert.deepEqual(h.calls.map((c) => [c.genConfig.attempt, qNumsIn(textOfCallP(c)).length]), [[1, 3], [2, 1], [2, 1], [2, 1]]);
  assert.deepEqual(h.calls.slice(1).map((c) => c.genConfig.chunkKey).sort(), ['q0', 'q1', 'q2']);
  assert.equal(h.calls[0].genConfig.chunkKey, 'q0+q1+q2');
  // A question that never answers at either attempt ends NOT GRADED (timeout) by the deadline;
  // its chunk-mate is SAVED by the split retry (chunk [Q3, Q4] times out → Q3 alone and Q4 alone).
  const t0 = Date.now();
  const dead = harness({ reply: (a) => (qNumsIn(a.prompt).includes(3) ? never() : echoReply(a)), deps: FAST() });
  await quietWarn(async () => { dead.out = await dead.sheet(sheet(typedPaper(4), { acceptsV2: true })); });
  const ms = Date.now() - t0;
  assert.ok(ms < 600 + 200, 'answered by the deadline (' + ms + ' ms)');
  assert.equal(dead.out.status, 200, 'never a 502/503/504 the client would re-send');
  assert.deepEqual(dead.out.body.results.map((r) => r.notGraded), [null, null, 'timeout', null]);
  assert.equal(dead.out.body.results[2].note, grading.NOT_GRADED_TIMEOUT_NOTE);
  assert.deepEqual([dead.out.body.gradedCount, dead.out.body.pendingCount], [3, 1]);
  assert.equal(charge.chargeableCountOf(dead.res), 3, 'C9: the timed-out question is not charged');
});
const textOfCallP = (c) => c.contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');

test('§C8.6 when EVERY chunk runs out the deadline the handlers answer 504 (retryable; GRADE-TIMEOUT-RETRY-1 — was a dead-end 500); kill switch -> the old 500 — answered by the deadline', async () => {
  const t0 = Date.now();
  const h = harness({ reply: () => never(), deps: FAST() });
  const origError = console.error;
  console.error = () => {};
  try {
    await quietWarn(async () => { h.single1 = await h.single(single()); h.sheet1 = await h.sheet(sheet(typedPaper(2))); });
  } finally { console.error = origError; }
  assert.deepEqual([h.single1.status, h.sheet1.status], [504, 504], 'a time-out is a retryable 504');
  assert.ok(Date.now() - t0 < 2 * 600 + 300, 'each request ended by its deadline');
  // KILL SWITCH: GRADING_TIMEOUT_504_DISABLED=1 -> byte-identical to before (500).
  const prevSwitch = process.env.GRADING_TIMEOUT_504_DISABLED;
  process.env.GRADING_TIMEOUT_504_DISABLED = '1';
  try {
    const off = harness({ reply: () => never(), deps: FAST() });
    console.error = () => {};
    await quietWarn(async () => { off.single1 = await off.single(single()); off.sheet1 = await off.sheet(sheet(typedPaper(2))); });
    console.error = origError;
    assert.deepEqual([off.single1.status, off.sheet1.status], [500, 500], 'switch on: the old 500');
  } finally {
    console.error = origError;
    if (prevSwitch === undefined) delete process.env.GRADING_TIMEOUT_504_DISABLED; else process.env.GRADING_TIMEOUT_504_DISABLED = prevSwitch;
  }
  // a one-question chunk is not cut at the chunk cap (its retry would be the same size): one call, the whole budget
  assert.ok(h.calls[0].genConfig.timeoutMs > 150, 'single-question first attempt gets the remaining budget, not the chunk cap');
});

test('§C8.7 retry policy: a 5xx or a 429 retries ONCE at the SAME size; a parse miss too; a plain 400 never', async () => {
  const cases = [[unavailable(503, 'The model is overloaded.'), 2], [unavailable(429, 'rate'), 2], ['not json', 2], [unavailable(400, 'bad request'), 1]];
  for (const [first, want] of cases) {
    const h = harness({ reply: (a) => (a.genConfig.attempt === 1 ? first : echoReply(a)) });
    await quietWarn(async () => { h.out = await h.sheet(sheet(typedPaper(2))); });
    assert.equal(h.calls.length, want, String(first.message || first));
    assert.ok(h.calls.every((c, i) => qNumsIn(h.prompt(i)).length === 2), 'never split for a non-timeout failure');
    if (want === 2) assert.equal(h.out.body.gradedCount, 2, 'the retry graded both');
  }
});

test('§C8.8 ★ the solution-cache pre-phase is BOUNDED: a cache that never answers cannot hold the grade, and a late scheme never enters a prompt', async () => {
  const SCHEME = ['Write the formula [1]', 'Substitute [1]'];
  const run = async (cacheFn) => {
    const h = harness({ reply: echoReply, deps: { ...FAST(), solutionCache: { getOrCreateModelSolution: cacheFn } } });
    const t0 = Date.now();
    await quietWarn(async () => { h.out = await h.sheet(sheet([sq(1, { marks: 2 })])); });
    return { h, ms: Date.now() - t0 };
  };
  const hung = await run(() => never());
  assert.equal(hung.h.out.status, 200);
  assert.ok(hung.ms < 600, 'graded without waiting for the cache (' + hung.ms + ' ms)');
  assert.ok(!hung.h.prompt().includes('Write the formula'), 'no scheme arrived, none used');
  const late = await run(() => delay(300, { schemeSteps: SCHEME }));
  assert.ok(!late.h.prompt().includes('Write the formula'), 'a scheme arriving AFTER the budget is never used');
  // CONTROL: a scheme that arrives in time IS used.
  const fast = await run(async () => ({ schemeSteps: SCHEME }));
  assert.ok(fast.h.prompt().includes('Write the formula'), 'an in-time scheme reaches the prompt');
});

test('§C8.9 ★ grading is INDEPENDENT of GEMINI_TIMEOUT_MS: every grading call carries its own budget; the config never reads it', async () => {
  const h = harness({ reply: echoReply });
  await h.sheet(sheet(typedPaper(11))); // D43: > 10 questions → chunked, so the chunk cap applies
  await h.single(single());
  for (const [i, c] of h.calls.entries()) {
    // GRADE-SPEED-1 S3: the ONE-question request (the second call) may run to the single-question deadline; the paper never.
    const cap = i === h.calls.length - 1 ? timing.DEFAULT_SINGLE_QUESTION_DEADLINE_MS : timing.DEFAULT_GRADING_DEADLINE_MS;
    assert.ok(Number.isFinite(c.genConfig.timeoutMs) && c.genConfig.timeoutMs <= cap, 'explicit per-call timeout');
    assert.ok(Number.isFinite(c.genConfig.deadlineAt), 'absolute deadline');
  }
  assert.ok(h.calls[0].genConfig.timeoutMs <= timing.DEFAULT_GRADING_CHUNK_TIMEOUT_MS, 'a multi-question chunk is capped at the chunk timeout');
  const { resolveConfig } = require('../services/serverConfig.cjs');
  const saved = process.env.GEMINI_TIMEOUT_MS;
  const seen = [];
  try {
    for (const v of [undefined, '55000', '80000']) {
      if (v === undefined) delete process.env.GEMINI_TIMEOUT_MS; else process.env.GEMINI_TIMEOUT_MS = v;
      const c = resolveConfig();
      seen.push([c.GEMINI_TIMEOUT_MS, c.GRADING_DEADLINE_MS, c.GRADING_CHUNK_TIMEOUT_MS, c.GRADING_CACHE_BUDGET_MS, timing.serverWorstCaseMs({ deadlineMs: c.GRADING_DEADLINE_MS }, c.GEMINI_TIMEOUT_MS)]);
    }
  } finally {
    if (saved === undefined) delete process.env.GEMINI_TIMEOUT_MS; else process.env.GEMINI_TIMEOUT_MS = saved;
  }
  assert.deepEqual(seen.map((s) => s[0]), [55000, 55000, 80000], 'GEMINI_TIMEOUT_MS still read (non-grading calls keep it, D15)');
  // ★ AMENDED by PR-3, controller decision D43: the deadline's code default is 80 000 (the value
  // that served the 27-question paper live in 61–75 s), still under the client's 90 s.
  for (const s of seen) assert.deepEqual(s.slice(1), [80000, 45000, 10000, 80000], 'the grading budget does not move with GEMINI_TIMEOUT_MS');
  assert.ok(80000 < timing.CLIENT_PER_ATTEMPT_BUDGET_MS, 'server worst case < the client\'s 90 s per attempt (a client re-send comes only at 90 s)');
  // The clamps: a value past the client budget cannot be configured.
  assert.deepEqual(timing.resolveGradingTiming({ GRADING_DEADLINE_MS: '200000', GRADING_CHUNK_TIMEOUT_MS: '1', GRADING_CACHE_BUDGET_MS: '99999' }),
    { deadlineMs: 80000, chunkTimeoutMs: 10000, cacheBudgetMs: 20000, singleCallMaxQuestions: 10 });
});

// ★ AMENDED by PR-3, controller decision D43 (HYBRID): chunking starts above 10 questions.
test('§C8.10 a CHUNK of a one-document paper is told the document holds other answers; a single-call paper is byte-identical to before', async () => {
  const doc = { imageBase64: 'UERG', imageMimeType: 'application/pdf' };
  const twelve = harness({ reply: echoReply });
  await twelve.sheet(sheet(typedPaper(12).map((q) => ({ ...q, textAnswer: '' })), doc));
  assert.equal(twelve.calls.length, 4);
  assert.match(twelve.prompt(0), /This request marks ONLY the 3 questions listed below \(Q1, Q2, Q3\)\. The document also holds the student's answers to 9 other questions/);
  assert.match(twelve.prompt(3), /\(Q10, Q11, Q12\)/);
  // CONTROL: a 10-question paper is ONE call and carries no such sentence.
  const ten = harness({ reply: echoReply });
  await ten.sheet(sheet(typedPaper(10).map((q) => ({ ...q, textAnswer: '' })), doc));
  assert.equal(ten.calls.length, 1);
  assert.ok(!ten.prompt().includes('This request marks ONLY'));
});

test('§C8.11 v2 per-question `notGraded`: null on a grade, "unreadable" on couldNotRead, "timeout"/"error" when marking did not finish; absent without the flag', async () => {
  const h = harness({ reply: ({ prompt }) => REPLY(...qNumsIn(prompt).map((n) => (n === 2 ? { qNumber: 2, couldNotRead: true, note: 'smudged' } : R(n, [S()])))) });
  const v2 = (await h.sheet(sheet(typedPaper(3).map((q) => ({ ...q, textAnswer: '' })), { imageBase64: 'UERG', imageMimeType: 'application/pdf', acceptsV2: true }))).body;
  assert.deepEqual(v2.results.map((r) => r.notGraded), [null, 'unreadable', null]);
  const legacy = (await h.sheet(sheet(typedPaper(3).map((q) => ({ ...q, textAnswer: '' })), { imageBase64: 'UERG', imageMimeType: 'application/pdf' }))).body;
  assert.ok(legacy.results.every((r) => !('notGraded' in r)), 'G2: the field never appears without acceptsV2');
});

/* ══ §C9 · CHARGING — what the core tells fair use (grading/charge.cjs) ═══════ */

test('§C9.1 chargeable = a DELIVERED grade only: never couldNotRead, timeout, failure, answer mismatch (legacy too), unread option, withheld, unattempted', async () => {
  const mismatch = R(1, [S({ studentWork: 'Plants take carbon dioxide from the air', status: 'incorrect', marksAwarded: 0 })], {
    addressesQuestion: 'no', mismatchEvidence: { question: 'Solve x^2 - 2x - 8 = 0', work: 'Plants take carbon dioxide from the air' } });
  for (const acceptsV2 of [false, true]) {
    const h = harness({ replies: [REPLY(mismatch)] });
    const out = await h.single(single({ textAnswer: 'Plants take carbon dioxide from the air', acceptsV2 }));
    assert.equal(out.status, 200);
    assert.equal(charge.chargeableCountOf(h.res), 0, 'an answer that does not match the question is never charged (acceptsV2=' + acceptsV2 + ')');
  }
  // couldNotRead on the single endpoint (legacy 200 {ok:false}) and a parse failure: 0.
  const cnr = harness({ replies: [REPLY({ qNumber: 1, couldNotRead: true, note: 'blurred' })] });
  await cnr.single(single({ textAnswer: '', imageBase64: 'UEhPVE8=', imageMimeType: 'image/jpeg' }));
  assert.equal(charge.chargeableCountOf(cnr.res), 0);
  const miss = harness({ replies: ['not json', 'still not json'] });
  await quietWarn(async () => { await miss.single(single()); });
  assert.equal(charge.chargeableCountOf(miss.res), 0);
  // unattempted (no answer input at all) in a set: 0 for it.
  const un = harness({ reply: echoReply });
  await un.sheet(sheet([sq(1), sq(2, { textAnswer: '' })]));
  assert.equal(charge.chargeableCountOf(un.res), 1);
  // CONTROL: a delivered grade is charged.
  const ok = harness({ replies: [REPLY(R(1, [S()]))] });
  await ok.single(single());
  assert.equal(charge.chargeableCountOf(ok.res), 1);
  // the side channel is invisible to every serialiser
  assert.deepEqual(Object.keys(ok.res).includes(String(charge.GRADED_COUNT)), false);
  assert.equal(JSON.stringify(ok.res).includes('chargeable'), false);
});

test('§C9.2 a legacy MCQ whose pick could not be read keeps today\'s 0 for the client, but is NOT charged', async () => {
  const h = harness({ replies: [REPLY(R(1, [S({ studentWork: 'some working', status: 'partial', marksAwarded: 0 })], { finalAnswerCorrect: null }))] });
  const b = (await h.sheet(sheet([MCQ({ textAnswer: '' })], { imageBase64: 'UERG', imageMimeType: 'application/pdf' }))).body;
  assert.equal(b.results[0].marksAwarded, 0);
  assert.equal(b.results[0].couldNotRead, false, 'legacy shape unchanged (C7: the honest "ungraded" is opt-in)');
  assert.equal(charge.chargeableCountOf(h.res), 0);
  // CONTROL: a READ pick is a grade, and is charged.
  const r = harness({ replies: [REPLY(R(1, [S({ studentWork: '(c) TtWW', status: 'correct', marksAwarded: 0 })], { finalAnswerCorrect: true }))] });
  await r.sheet(sheet([MCQ({ textAnswer: '' })], { imageBase64: 'UERG', imageMimeType: 'application/pdf' }));
  assert.equal(charge.chargeableCountOf(r.res), 1);
});

/* ══ §C10 · per-question subject in GRADING (a v2 detect can now say it) ═══════ */

test('§C10.1 a mixed paper whose questions carry their OWN subject is graded under each subject\'s rules (chunked by subject); absent → the request\'s subject, one group', async () => {
  const h = harness({ reply: echoReply });
  const qs = [sq(1, { subject: 'Maths' }), sq(2, { subject: 'Science', questionText: 'Why is the left ventricle thicker?' }), sq(3, { subject: 'Maths' })];
  await h.sheet(sheet(qs, { subject: 'Maths' }));
  assert.equal(h.calls.length, 2, 'one Maths chunk (Q1, Q3) and one Science chunk (Q2)');
  const byQ = Object.fromEntries(h.calls.map((c, i) => [qNumsIn(h.prompt(i)).join(','), h.prompt(i)]));
  assert.deepEqual(Object.keys(byQ).sort(), ['1,3', '2']);
  // GRADER-HALFMARK-1 R2: the rendered checklist is subjectChecklistBodyFor (the Science state-symbol sentence; Maths is trunk's)
  assert.ok(byQ['2'].includes(grading.subjectChecklistBodyFor('science')), 'the Science question gets the Science checklist');
  assert.ok(byQ['1,3'].includes(grading.subjectChecklistBodyFor('maths')) && grading.subjectChecklistBodyFor('maths') === grading.subjectChecklistBody('maths'));
  // CONTROL: the same questions WITHOUT per-question subjects are one group under the request's subject.
  const plain = harness({ reply: echoReply });
  await plain.sheet(sheet(qs.map(({ subject, ...q }) => q), { subject: 'Maths' }));
  assert.equal(plain.calls.length, 1);
});

/* ══ §D31 · the shared prefix first (implicit prompt caching) ══════════════════ */

test('§D31.1 every chunk of a paper starts with the SAME rulebook bytes and the same document; the nonce lives only in the request part', async () => {
  const doc = { imageBase64: 'UERG', imageMimeType: 'application/pdf' };
  let n = 0;
  const h = harness({ reply: echoReply, deps: { makeFenceNonce: () => 'reqnonce' + (n++) } });
  await h.sheet(sheet(typedPaper(13).map((q) => ({ ...q, textAnswer: '' })), doc)); // D43: > 10 → chunked
  assert.equal(h.calls.length, 5);
  const firsts = h.calls.map((c) => c.contents[0].parts[0].text);
  assert.ok(firsts.every((t) => t === firsts[0]), 'byte-identical rulebook across chunks');
  assert.ok(h.calls.every((c) => c.contents[0].parts[1].inlineData && c.contents[0].parts[1].inlineData.data === 'UERG'), 'the document is the second part of every chunk');
  assert.ok(!firsts[0].includes('reqnonce'), 'the rulebook carries no nonce');
  const lasts = h.calls.map((c) => c.contents[0].parts[2].text);
  assert.ok(lasts.every((t) => t.includes('<<<QUESTION reqnonce0>>>')), 'ONE nonce for the whole request, in the request part');
  // CONTROL: a second request (new nonce, different questions) shares the SAME rulebook bytes.
  const h2 = harness({ reply: echoReply, deps: { makeFenceNonce: () => 'othernonce' } });
  await h2.sheet(sheet([sq(1, { textAnswer: '', questionText: 'A different question entirely.' })], doc));
  // (a whole set in ONE call keeps one text part — rulebook first — then the document)
  const t2 = h2.calls[0].contents[0].parts[0].text;
  assert.ok(t2.startsWith(firsts[0]), 'the same rulebook bytes lead every request');
  assert.ok(t2.slice(firsts[0].length).includes('<<<QUESTION othernonce>>>'), 'the nonce only after the rulebook');
  assert.ok(h2.calls[0].contents[0].parts[1].inlineData, 'then the document');
});

/* ══ PR-3 · the owner-anomaly-02 failing items (live AFTER-PR2), made deterministic ═════ */

const VOL_Q = 'A solid toy is a hemisphere of radius 3.5 cm surmounted by a cone of height 12 cm. Find the volume of the toy.';
const unitSteps = () => [
  S({ description: 'Volume formula', studentWork: 'V = (2/3)πr³ + (1/3)πr²h', marksAwarded: 2 }),
  S({ description: 'Substitution and result', studentWork: '= 243.83', status: 'partial', marksAwarded: 2.5, marksDeducted: 0.5, mistakeType: 'presentation',
    teacherAnnotation: '½ Correct value, but the unit cm³ is missing.', correctedWorking: '243.83 cm³' }),
];

test('§FIX.1 ★ A17 OWNER RULING 1 (supersedes the Maths half of ruling 6): a missing unit on a quantity-valued final answer costs EXACTLY ½ in Maths AND Science, with the one fixed comment; never on a pure number (owner-anomaly-02 Q12)', async () => {
  // Before A17 the Maths answer got the ½ back ("the question does not ask for one"); the owner
  // ruled that a missing unit costs ½ in Maths too (GRADING-JOBS-1 WHY, ruling 1).
  for (const subject of ['Maths', 'Science']) {
    const h = harness({ replies: [REPLY(R(1, unitSteps()))] });
    const r = (await h.sheet(sheet([sq(1, { marks: 5, questionText: VOL_Q })], { subject, acceptsV2: true }))).body.results[0];
    assert.equal(r.marksAwarded, 4.5, subject);
    assert.deepEqual([r.annotatedSteps[1].marksDeducted, r.annotatedSteps[1].mistakeType], [0.5, 'presentation'], subject);
    assert.equal(r.annotatedSteps[1].teacherAnnotation, '−½: write the unit (cm³) with your final answer.', subject);
    assert.equal(r.annotatedSteps[1].teacherAnnotation, grading.unitComment('cm³'));
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), presentation: 0.5 }, subject + ': typed exam technique');
    assert.equal(require('./charge.cjs').chargeableCountOf(h.res), 1, 'a ½-off grade is a delivered grade');
  }
  // AT MOST ½: a model that took a whole mark for the unit gets the excess back.
  const over = unitSteps(); over[1] = { ...over[1], marksAwarded: 2, marksDeducted: 1, marksAvailable: 3 };
  const o = (await harness({ replies: [REPLY(R(1, over))] }).sheet(sheet([sq(1, { marks: 5, questionText: VOL_Q })]))).body.results[0];
  assert.deepEqual([o.marksAwarded, o.annotatedSteps[1].marksDeducted], [4.5, 0.5]);
  // NEVER ON A PURE NUMBER: the same deduction on a probability is given back.
  const pure = (await harness({ replies: [REPLY(R(1, unitSteps()))] }).sheet(sheet([sq(1, { marks: 5, questionText: 'A die is thrown once. Find the probability of getting a prime number.' })]))).body.results[0];
  assert.equal(pure.marksAwarded, 5);
  assert.deepEqual([pure.annotatedSteps[1].mistakeType, pure.annotatedSteps[1].status], [null, 'correct']);
  assert.equal(pure.annotatedSteps[1].teacherAnnotation, '✓ ' + grading.UNIT_NOT_OWED_ANNOTATION);
  // a unit nobody can NAME is never charged (no unit in the comment, the corrected working or the key)
  const unnamed = unitSteps(); unnamed[1] = { ...unnamed[1], teacherAnnotation: '½ The unit is missing.', correctedWorking: null };
  assert.equal((await harness({ replies: [REPLY(R(1, unnamed))] }).sheet(sheet([sq(1, { marks: 5, questionText: VOL_Q })]))).body.results[0].marksAwarded, 5);
  // "units digit" is not a unit (review §6A gap 3): a units-digit slip is left exactly as the model typed it.
  const digit = unitSteps(); digit[1] = { ...digit[1], teacherAnnotation: '½ The units digit is missing from the product.', correctedWorking: null };
  const d = (await harness({ replies: [REPLY(R(1, digit))] }).sheet(sheet([sq(1, { marks: 5, questionText: VOL_Q })]))).body.results[0];
  assert.deepEqual([d.marksAwarded, d.annotatedSteps[1].teacherAnnotation], [4.5, '½ The units digit is missing from the product.']);
  // CONTROL: a presentation loss that is not about units (a missing conclusion) stays, unrewritten.
  const concl = unitSteps(); concl[1].teacherAnnotation = '½ The conclusion "hence proved" is missing.'; concl[1].correctedWorking = 'Hence proved.';
  const c3 = (await harness({ replies: [REPLY(R(1, concl))] }).sheet(sheet([sq(1, { marks: 5, questionText: VOL_Q })], { subject: 'Maths' }))).body.results[0];
  assert.deepEqual([c3.marksAwarded, c3.annotatedSteps[1].teacherAnnotation], [4.5, '½ The conclusion "hence proved" is missing.']);
});

test('§FIX.2 ★ comments true: a note claiming full marks beside fewer than full marks loses that claim (owner-anomaly-02 Q13); a full-marks note stays', async () => {
  const steps = [S({ description: 'Σf', studentWork: 'Σf = 14', marksAwarded: 1 }), S({ description: 'Σfx', studentWork: 'Σfx = 64', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation' }),
    S({ description: 'Mean', studentWork: '64/14 = 4.57', marksAwarded: 1 })];
  const note = 'Full marks. The calculations are completely accurate. Recheck the sum of fx.';
  const r = (await harness({ replies: [REPLY(R(1, steps, { teacherNote: note }))] }).sheet(sheet([sq(1, { marks: 3, questionText: 'Find the mean of the data.' })]))).body.results[0];
  assert.ok(r.marksAwarded < 3);
  assert.ok(!/full marks|completely accurate/i.test(r.teacherNote), r.teacherNote);
  assert.match(r.teacherNote, /Recheck the sum of fx\./, 'the true sentence stays');
  // CONTROL: on a full-marks answer the same praise is true and stays.
  const full = (await harness({ replies: [REPLY(R(1, [S({ marksAwarded: 3 })], { teacherNote: 'Full marks. Completely accurate.' }))] }).sheet(sheet([sq(1, { marks: 3, questionText: 'Find the mean of the data.' })]))).body.results[0];
  assert.equal(full.teacherNote, 'Full marks. Completely accurate.');
  // CONTROL: a negated sentence is true and stays.
  const neg = (await harness({ replies: [REPLY(R(1, steps, { teacherNote: 'This is not full marks because Σfx is wrong.' }))] }).sheet(sheet([sq(1, { marks: 3, questionText: 'Find the mean of the data.' })]))).body.results[0];
  assert.match(neg.teacherNote, /not full marks/);
});

test('§FIX.3 a proof by EXAMPLE (owner-anomaly-02 Q8, key 0) is an INVALID-METHOD departure: 0 marks, GRADED and CHARGED — never confused with an answer to a different question', async () => {
  const steps = [S({ description: 'Proof', studentWork: 'Put A = 30°, LHS = 1 = RHS. Hence proved.', status: 'incorrect', marksAwarded: 0, marksDeducted: 3, mistakeType: 'conceptual', isDeparture: true, departureKind: 'invalid-method' })];
  for (const acceptsV2 of [false, true]) {
    const h = harness({ replies: [REPLY(R(1, steps))] });
    const r = (await h.sheet(sheet([sq(1, { marks: 3, questionText: 'Prove that (1 − cos²A) · cosec²A = 1.' })], { acceptsV2 }))).body.results[0];
    assert.deepEqual([r.couldNotRead, r.marksAwarded], [false, 0]);
    if (acceptsV2) assert.deepEqual([r.answerMismatch, r.departureKind, r.notGraded], [false, 'invalid-method', null]);
    assert.equal(require('./charge.cjs').chargeableCountOf(h.res), 1, 'a real examiner 0 is a delivered grade');
  }
});

test('§FIX.4 ★ A17 OWNER RULING 1: the unit rule is the SAME for every subject — in a mixed paper filed under "Maths" both questions lose exactly ½, whatever subject the request or the model names (review §6A gaps 1-2 cannot move a unit grade)', async () => {
  // Before A17 the rule followed each question's own subject (ruling 6: Maths restored, Science kept),
  // so a multi-question request whose questions carried no subject depended on the model's optional
  // `subject`. A17 ruling 1 applies one rule to both subjects, so subject no longer decides it.
  const twoQ = (subjects) => REPLY(R(1, unitSteps(), { subject: subjects[0] }), R(2, unitSteps(), { subject: subjects[1] }));
  const qs = [sq(1, { marks: 5, questionText: VOL_Q }), sq(2, { marks: 5, questionText: 'Three resistors are joined in parallel. Find the current drawn.' })];
  const mixed = (await harness({ replies: [twoQ(['Maths', 'Science'])] }).sheet(sheet(qs, { subject: 'Maths' }))).body.results;
  assert.deepEqual(mixed.map((r) => r.marksAwarded), [4.5, 4.5], 'both subjects: ½ for the unit');
  const unknown = (await harness({ replies: [twoQ([null, null])] }).sheet(sheet(qs, { subject: 'Maths' }))).body.results;
  assert.deepEqual(unknown.map((r) => r.marksAwarded), [4.5, 4.5], 'no subject anywhere: the same');
  const req = (await harness({ replies: [twoQ(['Science', 'Science'])] }).sheet(sheet([{ ...qs[0], subject: 'Maths' }, { ...qs[1], subject: 'Science' }], { subject: 'Maths' }))).body.results;
  assert.deepEqual(req.map((r) => r.marksAwarded), [4.5, 4.5], 'per-question subjects: the same');
  assert.ok(req.every((r) => r.annotatedSteps[1].teacherAnnotation === grading.unitComment('cm³')));
});

test('§D38.1 ★ one document: a BLANK answer slot (listed, empty firstLine / "Don\'t know") is UNATTEMPTED; a question NOT FOUND is NOT GRADED; a listed answer is graded', async () => {
  // Q1 written; Q2 listed with nothing after it; Q3 listed as "Don't know"; Q4 not on any page.
  const raw = WITH_INV(INV([1, 'Longest ruler = HCF of the lengths'], [2, ''], [3, "Don't know"]), ...R5_FULL4());
  for (const acceptsV2 of [false, true]) {
    const h = harness({ replies: [raw] });
    const b = (await h.sheet(sheet(R5_SET(), { ...DOC, acceptsV2 }))).body;
    const [q1, q2, q3, q4] = b.results;
    assert.deepEqual([q1.couldNotRead, q1.marksAwarded], [false, 2], 'the written answer is graded');
    for (const r of [q2, q3]) {
      assert.deepEqual([r.couldNotRead, r.marksAwarded, r.teacherNote], [false, 0, grading.NO_ANSWER_ON_PAGE_NOTE], 'blank slot: unattempted (ruling 7)');
      assert.ok(r.annotatedSteps.every((s) => s.mistakeType === null), 'no type');
      if (acceptsV2) assert.equal(r.annotatedSteps[0].status, 'unattempted');
    }
    assert.deepEqual([q4.couldNotRead, q4.note], [true, grading.NOT_FOUND_ON_PAGE_NOTE], 'not found: pending, never a 0 shown as graded (D38)');
    if (acceptsV2) assert.equal(q4.notGraded, 'unreadable');
    assert.deepEqual([b.gradedCount, b.pendingCount], [3, 1]);
    assert.equal(require('./charge.cjs').chargeableCountOf(h.res), 1, 'C9: only the graded answer is charged (unattempted and not-found are not)');
  }
  // CONTROL: an entry with NO firstLine field says nothing — the grade stands (fails open, as before).
  const open = (await harness({ replies: [WITH_INV([{ page: 1, questionsSeen: [{ qNumber: 1 }] }], FULL(1, PARAPHRASE))] }).sheet(sheet([R5_Q(1)], DOC))).body.results[0];
  assert.equal(open.marksAwarded, 2);
});

test('§FIX.5 ★ a CHUNK of a one-document paper: a question LISTED with a first line its steps do not quote keeps the grade the model gave (live 2026-10-06: T2-Q6 3/3 and CP04-Q08 4/5 became "no answer found"); one call for the whole paper still applies the test', async () => {
  const lineNotInWork = 'Mendel crossed tall pea plants with dwarf pea plants';
  const RULER = 'Longest ruler = HCF of the lengths';
  // D43: 11 questions on one document → chunked (4 chunks), each asked for the WHOLE document's inventory
  const N = 11; const nums = Array.from({ length: N }, (_, i) => i + 1);
  const inv = INV(...nums.map((n) => [n, n === N ? lineNotInWork : RULER]));
  const b = (await harness({ replies: [WITH_INV(inv, ...nums.map((n) => FULL(n, PARAPHRASE)))] }).sheet(sheet(nums.map((n) => R5_Q(n)), DOC))).body;
  assert.deepEqual([b.results[N - 1].marksAwarded, b.results[N - 1].teacherNote === grading.NO_ANSWER_ON_PAGE_NOTE], [2, false], 'the model\'s grade stands');
  // CONTROL: a paper of ≤ 10 questions is ONE call (no chunk) — the first-line test still applies (§P0.8)
  const inv3 = INV([1, RULER], [2, RULER], [3, lineNotInWork]);
  const c = (await harness({ replies: [WITH_INV(inv3, ...[1, 2, 3].map((n) => FULL(n, PARAPHRASE)))] }).sheet(sheet([1, 2, 3].map((n) => R5_Q(n)), DOC))).body;
  assert.deepEqual([c.results[2].marksAwarded, c.results[2].teacherNote], [0, grading.NO_ANSWER_ON_PAGE_NOTE]);
  // CONTROL: in a chunk, a listed question the model gave NOTHING still fails the test
  const nothing = R(N, [S({ studentWork: 'something else', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual' }),
    S({ studentWork: 'more of it', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual' })]);
  const d = (await harness({ replies: [WITH_INV(inv, ...nums.slice(0, N - 1).map((n) => FULL(n, PARAPHRASE)), nothing)] }).sheet(sheet(nums.map((n) => R5_Q(n)), DOC))).body;
  assert.equal(d.results[N - 1].teacherNote, grading.NO_ANSWER_ON_PAGE_NOTE);
});

test('§FIX.6 ★ the MEDIUM of an answer (A17 ruling 3 as changed 2026-10-06: Hinglish loses ½ once; any other language deduction comes back) (owner paper 02 Q18: "written informally in Hinglish" on a correct answer): the ½ comes back and the note keeps no "write in formal English"; another presentation deduction stays', async () => {
  const steps = [S({ studentWork: 'Carbon ke 4 valence electrons hote hain', marksAwarded: 1 }),
    S({ studentWork: 'isliye woh electrons share karta hai', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', teacherAnnotation: '½ Correct idea of sharing electrons, but written informally in Hinglish.' })];
  const r = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true, teacherNote: 'Good understanding of covalent bonding. Please write examinations in standard formal English.' }))] })
    .single(single({ marks: 2, subject: 'Science', question: 'Why does carbon form compounds mainly by covalent bonding?', textAnswer: 'Carbon ke 4 valence electrons hote hain, isliye woh electrons share karta hai' }))).body;
  // ⚠ A17 OWNER RULING 3 AS CHANGED 2026-10-06 (supersedes "Hinglish never deducted"): this answer IS
  // Hinglish (Roman-script Hindi + English), so it keeps its content marks and loses EXACTLY ½ for the
  // medium, typed presentation, with the one fixed comment. (Before the change: 2, the ½ given back.)
  assert.deepEqual([r.marksAwarded, r.annotatedSteps[1].status, r.annotatedSteps[1].mistakeType, r.annotatedSteps[1].teacherAnnotation], [1.5, 'partial', 'presentation', grading.MEDIUM_COMMENT]);
  // CONTROL (A17 ruling 3): the SAME deduction on an ENGLISH answer is a language deduction and comes
  // back; the note keeps no "write in formal English".
  const eng = [S({ studentWork: 'Carbon has 4 valence electrons', marksAwarded: 1 }),
    S({ studentWork: 'so it shares electrons', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', teacherAnnotation: '½ Correct idea of sharing electrons, but written informally.' })];
  const e = (await harness({ replies: [REPLY(R(1, eng, { finalAnswerCorrect: true, teacherNote: 'Good understanding of covalent bonding. Please write examinations in standard formal English.' }))] })
    .single(single({ marks: 2, subject: 'Science', question: 'Why does carbon form compounds mainly by covalent bonding?', textAnswer: 'Carbon has 4 valence electrons, so it shares electrons' }))).body;
  assert.deepEqual([e.marksAwarded, e.annotatedSteps[1].status, e.annotatedSteps[1].mistakeType, e.annotatedSteps[1].teacherAnnotation], [2, 'correct', null, '✓ ' + grading.LANGUAGE_NOT_MARKED_ANNOTATION]);
  assert.ok(!/english/i.test(e.teacherNote) && /covalent bonding/.test(e.teacherNote), 'the language advice goes; the rest of the note stays');
  // CONTROL: a deduction for the TERM used stays — the live OA-02 Q19 annotation, which also says
  // "colloquial" (CBSE marks the exact technical term)
  const keep = [S({ marksAwarded: 1 }), S({ status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', teacherAnnotation: "½ Scientific terminology 'oesophagus' preferred over colloquial 'food pipe'" })];
  const k = (await harness({ replies: [REPLY(R(1, keep, { finalAnswerCorrect: false }))] }).single(single({ marks: 2, subject: 'Science', question: 'Name the tube that carries food from the mouth to the stomach.', textAnswer: 'food pipe' }))).body;
  assert.deepEqual([k.marksAwarded, k.annotatedSteps[1].mistakeType, k.annotatedSteps[1].teacherAnnotation === grading.LANGUAGE_NOT_MARKED_ANNOTATION], [1.5, 'presentation', false]);
  // CONTROL: "standard English/Hindi scientific terminology" names the language AND the missing
  // term (live OA-02 Q18 run 1) — the term is marked, so the deduction stays
  const term = [S({ marksAwarded: 1 }), S({ status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', teacherAnnotation: '½ Mentioned 4 valence electrons and sharing, but use standard English/Hindi scientific terminology (noble gas configuration).' })];
  const m = (await harness({ replies: [REPLY(R(1, term, { finalAnswerCorrect: false }))] }).single(single({ marks: 2, subject: 'Science', question: 'Why does carbon form compounds mainly by covalent bonding?', textAnswer: 'Carbon ke 4 valence electrons hote hain' }))).body;
  // A17 ruling 3 (owner change 2026-10-06): this typed answer is Hinglish, so ALSO ½ for the medium —
  // the term's ½ and the medium's ½ are separate (was 1.5 before the change).
  assert.deepEqual([m.marksAwarded, m.annotatedSteps[1].mistakeType, m.annotatedSteps[1].teacherAnnotation === grading.LANGUAGE_NOT_MARKED_ANNOTATION], [1, 'presentation', false]);
  assert.equal(m.annotatedSteps[0].teacherAnnotation, grading.MEDIUM_COMMENT);
  // CONTROL: "colloquial" alone is about the WORD chosen, not the language ("food pipe" for oesophagus)
  const word = [S({ marksAwarded: 1 }), S({ status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', teacherAnnotation: "½ 'Food pipe' is colloquial — write oesophagus." })];
  const w = (await harness({ replies: [REPLY(R(1, word, { finalAnswerCorrect: false }))] }).single(single({ marks: 2, subject: 'Science', question: 'Name the tube that carries food from the mouth to the stomach.', textAnswer: 'food pipe' }))).body;
  assert.deepEqual([w.annotatedSteps[1].mistakeType, w.annotatedSteps[1].teacherAnnotation === grading.LANGUAGE_NOT_MARKED_ANNOTATION], ['presentation', false]);
});

test('§FIX.7 ★ J0-FIXUP (FU-A17-MEDIUM-STEP-STATUS): the medium ½ is EXAM TECHNIQUE — when the server applies it, it lands on the step that earned most and that step stays PARTIAL; no content step is shown "incorrect" (GS-M06-a shape)', async () => {
  const hing = 'tan 60° ki value √3 hoti hai, toh tan²60° = 3. Ab answer 2 hai, isliye value = 2.';
  const steps = [S({ description: 'Values substituted', studentWork: 'tan 60° ki value √3 hoti hai', marksAvailable: 1.5, marksAwarded: 1.5 }),
    S({ description: 'Final value', studentWork: 'isliye value = 2', marksAvailable: 0.5, marksAwarded: 0.5, teacherAnnotation: '✓ Correct division giving final value 2' })];
  const r = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] }).single(single({ marks: 2, question: 'Evaluate tan²60° / (sin²60° + cos²30°).', textAnswer: hing, acceptsV2: true }))).body;
  assert.equal(r.marksAwarded, 1.5);
  assert.deepEqual(r.annotatedSteps.map((x) => [x.status, x.marksAwarded, x.mistakeType]), [['partial', 1, 'presentation'], ['correct', 0.5, null]]);
  assert.equal(r.annotatedSteps[0].teacherAnnotation, grading.MEDIUM_COMMENT);
  assert.ok(r.annotatedSteps.every((x) => x.status !== 'incorrect'));
});

test('§FIX.8 ★ J0-FIXUP (FU-A17-OBJECTIVE-DK-CHARGE-UNPINNED): an OBJECTIVE "Don\'t know" is NOT ATTEMPTED and charged 0 — single and paper (A17 ruling 2)', async () => {
  const mcq = { question: 'Which of these is irrational? (a) 2 (b) √2', marks: 1, section: 'A', options: ['2', '√2'], answer: '√2', textAnswer: "Don't know" };
  const dk = [S({ description: 'Option chosen', studentWork: "Don't know", status: 'unattempted', marksAwarded: 0, marksDeducted: 1 })];
  for (const acceptsV2 of [false, true]) {
    const h = harness({ replies: [REPLY(R(1, dk))] });
    const r = (await h.single(single({ ...mcq, acceptsV2 }))).body;
    assert.deepEqual([r.marksAwarded, r.teacherNote], [0, grading.NOT_ATTEMPTED_NOTE], 'single v2=' + acceptsV2);
    assert.ok(r.annotatedSteps.every((x) => x.mistakeType === null));
    assert.equal(require('./charge.cjs').chargeableCountOf(h.res), 0, 'single: never charged');
    // paper: the objective DK beside one graded subjective question → charged 1
    const hp = harness({ replies: [REPLY(R(1, dk), R(2, [S({ marksAwarded: 3 })]))] });
    const b = (await hp.sheet(sheet([sq(1, { marks: 1, section: 'A', options: ['2', '√2'], answer: '√2', questionText: mcq.question, textAnswer: "Don't know" }), sq(2)], { acceptsV2 }))).body;
    assert.deepEqual([b.results[0].marksAwarded, b.results[0].teacherNote], [0, grading.NOT_ATTEMPTED_NOTE], 'paper v2=' + acceptsV2);
    assert.equal(require('./charge.cjs').chargeableCountOf(hp.res), 1, 'paper: only the graded question is charged');
  }
});

test('§D43.1 ★ a chunked paper\'s page inventory is the UNION of every chunk\'s inventory: a question its OWN chunk did not list but ANOTHER chunk saw is graded, never "not found"; a first line quoted by any chunk counts', async () => {
  const N = 11; const nums = Array.from({ length: N }, (_, i) => i + 1);
  const RULER = 'Longest ruler = HCF of the lengths';
  // chunk 4 (Q10, Q11) lists only Q10; chunks 1–3 list every question — Q11 included.
  const all = INV(...nums.map((n) => [n, RULER]));
  const withoutQ11 = INV(...nums.filter((n) => n !== N).map((n) => [n, RULER]));
  const reply = ({ prompt }) => WITH_INV(qNumsIn(prompt).includes(N) ? withoutQ11 : all, ...nums.map((n) => FULL(n, PARAPHRASE)));
  const b = (await harness({ reply }).sheet(sheet(nums.map((n) => R5_Q(n)), DOC))).body;
  assert.deepEqual([b.results[N - 1].couldNotRead, b.results[N - 1].marksAwarded], [false, 2], 'another chunk saw Q11: it is on the pages');
  // CONTROL: when NO chunk lists Q11, it is NOT GRADED (D38), exactly as before
  const none = (await harness({ reply: () => WITH_INV(withoutQ11, ...nums.map((n) => FULL(n, PARAPHRASE))) }).sheet(sheet(nums.map((n) => R5_Q(n)), DOC))).body;
  assert.deepEqual([none.results[N - 1].couldNotRead, none.results[N - 1].note], [true, grading.NOT_FOUND_ON_PAGE_NOTE]);
});

/* ══ GRADER-CONSEQUENTIAL-1 (D242) · a loss that follows from an earlier typed error carries that error's type ══
   The owner's live paper, CI-M-POLY-03 Q4: step 2 used the wrong AP-sum formula (conceptual); steps 3 and 4
   lost 1.5 + 0.5 only because of it but carried no type, so the scorecard said "Marks lost, reason not
   recorded · 2 marks". Deterministic (postprocess §10); marks never change, only which bucket they sit in.
   Both endpoints go through the ONE post-processing path, so both are asserted. */

const Q4_STEPS = () => [
  S({ description: 'Writes a, d and n', studentWork: 'a = 3, d = 5, n = 20', marksAwarded: 2, marksDeducted: 0 }),
  S({ description: 'Applies the AP sum formula', studentWork: 'S = n(a + l)', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'conceptual', teacherAnnotation: '× Used the wrong AP-sum formula.' }),
  S({ description: 'Substitutes into the formula', studentWork: 'S = 20(3 + 98)', status: 'incorrect', marksAwarded: 0, marksDeducted: 1.5, teacherAnnotation: '× Lost because of step 2.' }),
  S({ description: 'States the sum', studentWork: 'S = 2020', status: 'incorrect', marksAwarded: 0, marksDeducted: 0.5, teacherAnnotation: '× Lost because of step 2.' }),
];
const BUCKETS = (o) => ({ ...grading.zeroLost(), ...o });

test('§CONSEQ.1 ★ the owner\'s Q4: the two dependent losses (1.5 + 0.5) join the conceptual origin, on BOTH endpoints (v2); no "reason not recorded"', async () => {
  const reply = REPLY(R(1, Q4_STEPS()));
  const a = (await harness({ replies: [reply] }).single(single({ marks: 5, acceptsV2: true }))).body;
  const b = (await harness({ replies: [reply] }).sheet(sheet([sq(1, { marks: 5 })], { acceptsV2: true }))).body.results[0];
  for (const r of [a, b]) {
    assert.equal(r.marksAwarded, 2.5, 'marks never change');
    assert.deepEqual(r.marksLostByType, BUCKETS({ conceptual: 2.5 }), 'was { conceptual: 0.5, untyped: 2 }');
    assert.equal(r.marksLostByType.untyped, 0, 'no "Marks lost, reason not recorded"');
    assert.deepEqual(r.annotatedSteps.map((s) => s.consequentialOf), [undefined, undefined, 2, 2], 'both follow from step 2');
    assert.deepEqual(r.annotatedSteps.map((s) => s.mistakeType), [null, 'conceptual', null, null], 'a step\'s own type is never rewritten');
    assert.equal(r.mistakeSummary.conceptual, 1, 'ONE conceptual mistake, not three (Mistake Intelligence counts the error once)');
    assert.equal(lostSum(r.marksLostByType), r.totalMarks - r.marksAwarded);
  }
  assert.deepEqual(a.annotatedSteps, b.annotatedSteps, 'single and structured agree step for step');
  assert.deepEqual(a.marksLostByType, b.marksLostByType);
});

test('§CONSEQ.2 the legacy (non-v2) shape is untouched: no consequentialOf key, same step keys as before', async () => {
  const r = (await harness({ replies: [REPLY(R(1, Q4_STEPS()))] }).single(single({ marks: 5 }))).body;
  assert.equal(r.marksAwarded, 2.5);
  assert.ok(r.annotatedSteps.every((s) => !('consequentialOf' in s)), 'legacy clients never see the new field');
  assert.equal(r.marksLostByType, undefined, 'legacy has no marksLostByType at all');
});

test('§CONSEQ.3 CONTROL: a question with NO typed step anywhere stays honestly untyped (rare, honest)', async () => {
  const steps = [
    S({ description: 'Setup', marksAwarded: 2, marksDeducted: 0 }),
    S({ description: 'Working', status: 'incorrect', marksAwarded: 0, marksDeducted: 1.5 }),
    S({ description: 'Answer', status: 'incorrect', marksAwarded: 0, marksDeducted: 0.5 }),
  ];
  const r = (await harness({ replies: [REPLY(R(1, steps))] }).single(single({ marks: 4, acceptsV2: true }))).body;
  assert.deepEqual(r.marksLostByType, BUCKETS({ untyped: 2 }));
  assert.ok(r.annotatedSteps.every((s) => s.consequentialOf === undefined));
});

test('§CONSEQ.4 CONTROL: an error in part (i) never types an untyped loss in part (ii) (the nearest earlier step of the SAME part)', async () => {
  const steps = [
    S({ part: '(i)', description: 'Formula', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'calculation' }),
    S({ part: '(ii)', description: 'Different part', status: 'incorrect', marksAwarded: 0, marksDeducted: 1 }),
  ];
  const r = (await harness({ replies: [REPLY(R(1, steps))] }).single(single({ marks: 2, acceptsV2: true }))).body;
  assert.deepEqual(r.marksLostByType, BUCKETS({ calculation: 0.5, untyped: 1 }));
  assert.ok(r.annotatedSteps.every((s) => s.consequentialOf === undefined));
});

test('§CONSEQ.5 CONTROL: ECF-credited steps are untouched (CBSE 11: a silly slip is carried forward, so the later steps keep their marks and are never "consequential")', async () => {
  const steps = [
    S({ description: 'A slip', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'silly' }),
    S({ description: 'Carried on correctly', marksAwarded: 1, marksDeducted: 0 }),
    S({ description: 'And on', marksAwarded: 1, marksDeducted: 0 }),
  ];
  const r = (await harness({ replies: [REPLY(R(1, steps))] }).single(single({ marks: 3, acceptsV2: true }))).body;
  assert.equal(r.marksAwarded, 2.5);
  assert.deepEqual(r.annotatedSteps.map((x) => x.marksAwarded), [0.5, 1, 1]);
  assert.ok(r.annotatedSteps.every((x) => x.consequentialOf === undefined), 'a credited step is never marked consequential');
  assert.deepEqual(r.marksLostByType, BUCKETS({ silly: 0.5 }));
});

test('§CONSEQ.5b the origin is the NEAREST EARLIER typed step of the part: step 4 follows step 3, not step 1', async () => {
  const steps = [
    S({ description: 'First error', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'conceptual' }),
    S({ description: 'Follows the first', status: 'incorrect', marksAwarded: 0, marksDeducted: 0.5 }),
    S({ description: 'Second error', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'conceptual' }),
    S({ description: 'Follows the second', status: 'incorrect', marksAwarded: 0, marksDeducted: 1 }),
  ];
  const r = (await harness({ replies: [REPLY(R(1, steps))] }).single(single({ marks: 4, acceptsV2: true }))).body;
  assert.deepEqual(r.annotatedSteps.map((x) => x.consequentialOf), [undefined, 1, undefined, 3]);
  assert.deepEqual(r.marksLostByType, BUCKETS({ conceptual: 3 }));
  assert.equal(r.mistakeSummary.conceptual, 2, 'the two ERRORS are counted, not the four losses');
});

test('§CONSEQ.6 CONTROL: an objective question is unchanged (0 or full on the answer alone; type from the answer, never from steps)', async () => {
  const wrong = REPLY(R(1, [S({ description: 'Picks an option', studentWork: 'TTWW', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual' })]));
  const r = (await harness({ replies: [wrong] }).sheet(sheet([MCQ({ textAnswer: 'TTWW' })], { acceptsV2: true }))).body.results[0];
  assert.equal(r.marksAwarded, 0);
  assert.equal(lostSum(r.marksLostByType), 1);
  assert.ok(r.annotatedSteps.every((s) => s.consequentialOf === undefined), 'objective: no consequential attribution');
});

test('§CONSEQ.7 the ledger always sums to the loss, and a remainder the model did not itemise lands on a typed step, not "reason not recorded"', async () => {
  const one = [
    S({ description: 'A', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'conceptual' }),
    S({ description: 'B', marksAwarded: 1, marksDeducted: 0 }),
  ];
  const r = (await harness({ replies: [REPLY(R(1, one))] }).single(single({ marks: 3, acceptsV2: true }))).body;
  assert.equal(lostSum(r.marksLostByType), r.totalMarks - r.marksAwarded);
  assert.deepEqual(r.marksLostByType, BUCKETS({ conceptual: 1.5 }));
});

test('§CONSEQ.8 CONTROL: a PRESENTATION step is never an origin - later untyped losses are not filed as presentation (A17 ruling B cap, CLAUDE.md 13)', async () => {
  const steps = [
    S({ description: 'Format slip', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', studentWork: 'x = 5' }),
    S({ description: 'Later loss', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, studentWork: 'y = 7' }),
    S({ description: 'Another later loss', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, studentWork: 'z = 9' }),
  ];
  const r = (await harness({ replies: [REPLY(R(1, steps))] }).single(single({ marks: 3, acceptsV2: true }))).body;
  assert.ok(r.annotatedSteps.every((x) => x.consequentialOf === undefined), 'nothing follows from a format slip');
  assert.ok(r.marksLostByType.presentation <= 1, 'the exam-technique cap still holds: ' + JSON.stringify(r.marksLostByType));
  assert.equal(lostSum(r.marksLostByType), r.totalMarks - r.marksAwarded);
  // the same later losses DO follow a conceptual error
  const typed = [{ ...steps[0], mistakeType: 'conceptual' }, steps[1], steps[2]];
  const t2 = (await harness({ replies: [REPLY(R(1, typed))] }).single(single({ marks: 3, acceptsV2: true }))).body;
  assert.deepEqual(t2.annotatedSteps.map((x) => x.consequentialOf), [undefined, 1, 1]);
  assert.equal(t2.marksLostByType.untyped, 0);
});

test('§CONSEQ.9 (D248) a `missing` step inherits ONLY if no fully-credited step lies between it and the origin; lost working steps keep the nearest-earlier rule', async () => {
  const origin = S({ description: 'Wrong method', status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'conceptual' });
  const credited = S({ description: 'Correct working', marksAwarded: 1, marksDeducted: 0 });
  const omitted = S({ description: 'Omitted line', studentWork: '', status: 'missing', marksAwarded: 0, marksDeducted: 1 });
  const lostWorking = S({ description: 'Lost working', status: 'incorrect', marksAwarded: 0, marksDeducted: 1 });
  const run = async (steps) => (await harness({ replies: [REPLY(R(1, steps))] }).single(single({ marks: 3, acceptsV2: true }))).body;
  // [error][correct][omitted]: a separate loss - NOT consequential. MISSING-TYPE-1 (5 Nov 2026): a BLANK trailing
  // line with nothing right after it is an asked-for deliverable not written — "unattempted" (as GQ1-WS02-Q24),
  // never "reason not recorded"; it is still not filed under conceptual (D248 unchanged).
  const a = await run([origin, credited, omitted]);
  assert.equal(a.annotatedSteps[2].consequentialOf, undefined);
  assert.equal(a.annotatedSteps[2].status, 'unattempted');
  assert.deepEqual([a.marksLostByType.untyped, a.marksLostByType.unattempted, a.marksLostByType.conceptual], [0, 1, 0.5], 'not attempted, not conceptual, not untyped');
  // CONTROL: [error][omitted] with nothing credited between: consequential
  const b = await run([origin, S({ ...omitted, marksDeducted: 1 })]);
  assert.equal(b.annotatedSteps[1].consequentialOf, 1);
  assert.equal(b.marksLostByType.untyped, 0);
  // CONTROL: ordinary lost working after correct working still follows the error (consequential error carries through working)
  const c = await run([origin, credited, lostWorking]);
  assert.equal(c.annotatedSteps[2].consequentialOf, 1);
  assert.equal(c.marksLostByType.untyped, 0);
});

test('§MT1.1 MISSING-TYPE-1 — OBJECTIVE items are untouched: a wrong pick with no working keeps its honest untyped loss ("Option only"), a blank extra step is never re-labelled; both paths', async () => {
  const steps = [S({ studentWork: '(b)', status: 'incorrect', marksAwarded: 0, marksDeducted: 1 }), S({ description: 'Reason', studentWork: '', status: 'missing', marksAwarded: 0, marksDeducted: 0 })];
  const set = (await harness({ replies: [REPLY(R(1, steps))] }).sheet(sheet([LETTER_MCQ({ textAnswer: '(b)' })], { acceptsV2: true }))).body.results[0];
  const one = (await harness({ replies: [REPLY(R(1, steps))] }).single({ question: 'Which option? (a) Parallel (b) Intersecting (c) Coincident (d) None', marks: 1, subject: 'Maths', topic: TOPIC, objective: true, textAnswer: '(b)', acceptsV2: true })).body;
  for (const [tag, r] of [['set', set], ['single', one]]) {
    assert.equal(r.objective, true, tag);
    assert.ok(!r.annotatedSteps.some((st) => st.status === 'unattempted' || st.mistakeType === 'presentation'), tag + ': no MISSING-TYPE-1 rule touched an objective item');
    assert.equal(r.marksLostByType.unattempted, 0, tag);
    assert.equal(r.marksLostByType.presentation, 0, tag);
  }
});

/* ══ A17 OWNER RULINGS 1-5 ON EVERY GRADING SURFACE (GRADING-JOBS-1 J0) ══════════════
   The per-surface proofs live beside this file; loading them here runs them in CI under
   test:server:grading-core (package.json is outside the J0 lane). */
require('./rulings.surfaces.suite.cjs');
require('./balancing.surfaces.suite.cjs'); // GRADER-BALANCE-1 (owner ruling 5 Nov 2026): every surface
require('./halfmark.surfaces.suite.cjs'); // GRADER-HALFMARK-1 (owner rulings R1 / R2, 9 Dec 2026): every surface

/* ══ GRADER-FIX · TYPED LINES + EXAMINER-EQUIVALENT FORMS (owner-approved lane, 16 Oct 2026) ══ */

const HCF_Q = 'Find the HCF and LCM of 96 and 404 by prime factorisation; verify HCF x LCM = product of the two numbers.';
const HCF_TYPED = '96 = 2^5 x 3\n404 = 2^2 x 101\nHCF = 2^2 = 4\nLCM = 2^5 x 3 x 101 = 9696\nHCF x LCM = 4 x 9696 = 38784';
const HCF_STEPS = (first = '96 = 2^5 x 3 404 = 2^2 x 101') => [
  S({ description: 'Prime factorisation', studentWork: first }),
  S({ description: 'HCF and LCM', studentWork: 'HCF = 2^2 = 4 LCM = 2^5 x 3 x 101 = 9696' }),
  S({ description: 'Verification', studentWork: 'HCF x LCM = 4 x 9696 = 38784' }),
];
const gradeTyped = async (steps, textAnswer, o = {}) => (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] })
  .single(single({ question: HCF_Q, marks: 3, textAnswer, ...o }))).body;

test('GRD.1 ★ live C&I: two correct TYPED lines the model quoted as one step ("96 = 2^5 x 3 404 = 2^2 x 101") are not charged as a false equality', async () => {
  const r = await gradeTyped(HCF_STEPS(), HCF_TYPED);
  assert.equal(r.marksAwarded, 3, 'all-correct typed working keeps 3/3');
  assert.ok(!/Check the arithmetic/.test(JSON.stringify(r)), 'no false "96 is not 2^5 x 3 404" comment');
  // the same join with NO space ("…x 3404 = …") is caught against the typed lines
  assert.equal((await gradeTyped(HCF_STEPS('96 = 2^5 x 3404 = 2^2 x 101'), HCF_TYPED)).marksAwarded, 3);
  assert.deepEqual(falseEqualities('96 = 2^5 x 3404 = 2^2 x 101', { quoted: true, source: HCF_TYPED }), []);
  // a photo (no typed source): the spaced join is split at the line boundary, each half checked
  assert.deepEqual(falseEqualities('96 = 2^5 x 3 404 = 2^2 x 101', { quoted: true }), []);
  assert.deepEqual(falseEqualities('96 = 2^5 × 3\n404 = 2² × 101\nHCF = 2² = 4', { quoted: true }), [], 'multi-line OCR text');
});

test('GRD.2 CONTROLS: a genuinely false equality on ONE line is still charged ½ — typed, quoted joined, or OCR multi-line', async () => {
  const wrongTyped = '96 = 2^4 x 3\n404 = 2^2 x 101\nHCF = 2^2 = 4\nLCM = 2^5 x 3 x 101 = 9696\nHCF x LCM = 4 x 9696 = 38784';
  const r = await gradeTyped(HCF_STEPS('96 = 2^4 x 3 404 = 2^2 x 101'), wrongTyped);
  assert.equal(r.marksAwarded, 2.5);
  assert.ok(r.annotatedSteps[0].teacherAnnotation.includes('96 is not 2^4 x 3'), r.annotatedSteps[0].teacherAnnotation);
  const lcmWrong = HCF_TYPED.replace('= 9696', '= 9969');
  const steps = HCF_STEPS();
  steps[1] = S({ description: 'HCF and LCM', studentWork: 'HCF = 2^2 = 4 LCM = 2^5 x 3 x 101 = 9969' });
  assert.equal((await gradeTyped(steps, lcmWrong)).marksAwarded, 2.5);
  assert.equal(falseEqualities('404 = 2^2 x 101\nLCM = 2^5 x 3 x 101 = 9969', { quoted: true }).length, 1, 'OCR multi-line: the false line alone');
  assert.equal(falseEqualities('96 = 2^4 x 3 404 = 2^2 x 101', { quoted: true }).length, 1, 'photo: the false half of a joined quote');
  assert.equal(falseEqualities('1232/308 = 8', { quoted: true, source: '1232/308 = 8' }).length, 1, 'typed single-line slip');
});

test('GRD.3 ★ a MIXED NUMBER is read as a mixed number: "7/2 = 3 1/2" is right (CBSE answers write 3½), "7/2 = 2 1/2" is not', async () => {
  assert.deepEqual(falseEqualities('x = 7/2 = 3 1/2'), []);
  assert.equal(falseEqualities('x = 7/2 = 2 1/2').length, 1, 'CONTROL: a wrong mixed number is charged');
  const steps = [S({ studentWork: '2x = 7' }), S({ studentWork: 'x = 7/2 = 3 1/2' })];
  const r = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] }).single(single({ marks: 2, textAnswer: '2x = 7\nx = 7/2 = 3 1/2' }))).body;
  assert.equal(r.marksAwarded, 2);
});

test('GRD.4 ★ the final answer is compared by VALUE: "1,21,000" / "9,696" / "2 × 10^8" / "2^2" equal 121000 / 9696 / 200000000 / 4 — wrong values still mismatch', async () => {
  assert.equal(compareFinalAnswer('Population after 2 years = 1,21,000', '121000'), 'match');
  assert.equal(compareFinalAnswer('Amount = Rs 121000', '₹ 1,21,000'), 'match');
  assert.equal(compareFinalAnswer('LCM = 9,696', '9696'), 'match');
  assert.equal(compareFinalAnswer('v = 200000000 m/s', '2 × 10^8 m/s'), 'match');
  assert.equal(compareFinalAnswer('v = 2 × 10⁸ m/s', '200000000 m/s'), 'match');
  assert.equal(compareFinalAnswer('HCF = 4', '2^2'), 'match');
  assert.equal(compareFinalAnswer('x = 3 1/2', '3.5'), 'match');
  assert.equal(compareFinalAnswer('x = 7/2', '3 1/2'), 'match');
  assert.equal(compareFinalAnswer('x = 2 1/2', '3.5'), 'mismatch', 'CONTROL: a wrong mixed number');
  // CONTROLS: wrong values stay a mismatch; a list is not a grouped number
  assert.equal(compareFinalAnswer('Population = 1,12,000', '121000'), 'mismatch');
  assert.equal(compareFinalAnswer('v = 300000000 m/s', '2 × 10^8 m/s'), 'mismatch');
  assert.equal(compareFinalAnswer('HCF = 8', '2^2'), 'mismatch');
  assert.equal(compareFinalAnswer('x = 2, 3', '23'), 'mismatch');
  const steps = [S(), S({ studentWork: 'Population after 2 years = 1,21,000' })];
  const r = (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true, studentFinalAnswer: '1,21,000' }))] }).single(single({ marks: 2, finalAnswer: '121000' }))).body;
  assert.equal(r.marksAwarded, 2, 'the right population in Indian digit grouping keeps full marks');
});

test('GRD.5 ★ review controls: the value re-check never turns a WRONG answer right, and typed continuation lines are still charged', async () => {
  // (a) only the student's FINAL value is re-read — powers/commas in the working never create a match
  assert.equal(compareFinalAnswer('HCF = 2^2 x 3 = 12', '4'), 'mismatch');
  assert.equal(compareFinalAnswer('Area = 5^2 - 4 = 21', '25'), 'mismatch');
  assert.equal(compareFinalAnswer('n = 2^10 = 1000', '1024'), 'mismatch');
  assert.equal(compareFinalAnswer('x = 1,000 - 100 = 900', '1000'), 'mismatch');
  // (b) commas in a bracket / pair / ambiguous key are not digit grouping
  assert.equal(compareFinalAnswer('(4,100)', '4100'), 'mismatch');
  assert.equal(compareFinalAnswer('x = 4100', '(4,100)'), 'mismatch');
  assert.equal(compareFinalAnswer('x = 2300', 'x = 2,300'), 'mismatch', 'trunk: mismatch; kept');
  // (c) a typed line CONTINUED on the next ("…\n= 7") is one statement: its false equality is charged
  assert.equal(falseEqualities('2 × 3 = 7', { quoted: true, source: 'x = 2 × 3\n= 7' }).length, 1);
  assert.equal(falseEqualities('4 x 9696 = 38748', { quoted: true, source: 'HCF x LCM = 4 x 9696\n= 38748' }).length, 1);
  const typed = HCF_TYPED.replace('HCF x LCM = 4 x 9696 = 38784', 'HCF x LCM = 4 x 9696\n= 38748');
  const steps = HCF_STEPS();
  steps[2] = S({ description: 'Verification', studentWork: 'HCF x LCM = 4 x 9696 = 38748' });
  assert.equal((await gradeTyped(steps, typed)).marksAwarded, 2.5);
  // the live case (a NEW statement on the next line) stays uncharged
  assert.deepEqual(falseEqualities('96 = 2^5 x 3404 = 2^2 x 101', { quoted: true, source: HCF_TYPED }), []);
});

test('GRD.6 ★ review 2 controls: a multi-value key is never matched by re-reading one value; typed spaced numbers stay charged', async () => {
  const mm = [
    ['HCF = 6\nLCM = 9,696', 'HCF = 4\nLCM = 9696'],
    ['HCF = 6, LCM = 9,696', 'HCF = 4, LCM = 9696'],
    ['x = 5\ny = 2^3', 'x = 4\ny = 8'],
    ['x = 5, y = 2^3', 'x = 4, y = 8'],
    ['x = 5; y = 2^3', 'x = 4; y = 8'],
    ['x = 5 and y = 2^3', 'x = 4 and y = 8'],
    ['p = 1/2, q = 2^2', 'p = 3, q = 4'],
    ['l = 7 cm, b = 10^2 cm', 'l = 5 cm, b = 100 cm'],
  ];
  for (const [stu, key] of mm) assert.equal(compareFinalAnswer(stu, key), 'mismatch', stu + ' vs ' + key);
  // typed answers: spaced numbers are the student's own writing — no split, no skip; the line check alone decides
  for (const line of ['1 000 + 500 = 1600', '2 + 3 7 = 5', '2 x 3 = 1 2']) {
    assert.equal(falseEqualities(line, { quoted: true, source: line }).length, 1, line);
  }
  // the photo path keeps the split/skip; the live typed case stays uncharged through the line check
  assert.deepEqual(falseEqualities('96 = 2^5 x 3 404 = 2^2 x 101', { quoted: true }), []);
  assert.deepEqual(falseEqualities('96 = 2^5 x 3 404 = 2^2 x 101', { quoted: true, source: HCF_TYPED }), []);
});

/* ══ §MCQ-TYPE-1 · AN MCQ WITH WORKING KEEPS ITS MISTAKE TYPE — THE MARK NEVER MOVES ═════════
   Owner rule (23 Oct 2026): a student who uploads working for an MCQ is shown the mistake under
   the designed categories; the score is 0 or full and does not change. Before this lane the
   no-working guard judged ONE STEP AT A TIME: the model puts the question's type on the bare
   answer line ("(c)"), that line alone is a "bare pick", so the type was deleted even when real
   working sat on the other lines, and the lost mark landed in `untyped`. Both endpoints are
   driven: /api/check-solution (handleCheckSolution) and /api/grade-worksheet
   (handleGradeWorksheet → gradeStructuredSet); both reach core.gradeSet →
   postprocess.normaliseQuestionResult → applyObjectiveMistakeGuard. */

const MCQ_QTEXT = 'Two lines with equal slopes and different intercepts are: (a) Parallel (b) Intersecting (c) Coincident (d) Skew';
const MCQ_OPTS = ['Parallel', 'Intersecting', 'Coincident', 'Skew'];
// The probe: working lines UNTYPED, the type on the bare answer line.
const PROBE_STEPS = (pick = '(c)', type = 'conceptual') => [
  S({ description: 'Compares the slopes', studentWork: 'm1 = 2 and m2 = 2, so the slopes are equal', status: 'correct', marksAwarded: 0 }),
  S({ description: 'Draws the conclusion', studentWork: 'Equal slopes means the lines are the same line', status: 'incorrect', marksAwarded: 0 }),
  S({ description: 'Option chosen', studentWork: pick, status: 'incorrect', marksAwarded: 0, mistakeType: type }),
];
const MCQ_SINGLE = (o = {}) => ({ question: MCQ_QTEXT, marks: 1, subject: 'Maths', topic: TOPIC, section: 'A', format: 'mcq',
  options: MCQ_OPTS, answer: 'Parallel', textAnswer: 'm1 = 2 and m2 = 2, so the slopes are equal. Equal slopes means the lines are the same line. (c)', acceptsV2: true, ...o });
const MCQ_SHEETQ = (o = {}) => LETTER_MCQ({ questionText: MCQ_QTEXT, textAnswer: MCQ_SINGLE().textAnswer, ...o });
// Both endpoints, one reply → [singleBody, sheetResult].
async function bothPaths(steps, { single: so = {}, sheet: wo = {}, doc = {}, raw = {} } = {}) {
  const reply = REPLY(R(1, steps, raw));
  const a = (await harness({ replies: [reply] }).single(MCQ_SINGLE(so))).body;
  const b = (await harness({ replies: [reply] }).sheet(sheet([MCQ_SHEETQ(wo)], { acceptsV2: true, ...doc }))).body.results[0];
  return [a, b];
}

test('§MCQ-TYPE-1.1 ★ THE PROBE: type on the bare "(c)" line + real working on other lines → type KEPT, loss typed, mark 0 — on BOTH endpoints', async () => {
  for (const [name, r] of (await bothPaths(PROBE_STEPS())).map((r, i) => [i ? 'grade-worksheet' : 'check-solution', r])) {
    assert.equal(r.marksAwarded, 0, name + ': a wrong option is 0, working or not');
    assert.equal(r.objectiveResolved, true, name);
    assert.deepEqual(r.annotatedSteps.map((s) => s.mistakeType), [null, null, 'conceptual'], name + ': the answer-line type survives');
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), conceptual: 1 }, name + ': the lost mark is typed, not "reason not recorded"');
    assert.equal(r.mistakeSummary.conceptual, 1, name);
    for (const s of r.annotatedSteps) assert.deepEqual([s.marksAwarded, s.marksDeducted], [0, 0], name + ': objective steps carry no marks');
  }
});

// GRADER-HALFMARK-1 (owner clarification 9 Dec 07:53): an MCQ is judged on the OPTION only, never on format — 'presentation'
// is no longer a type an objective question can carry (it reaches 'untyped'); trunk's four under GRADER_HALFMARK_1M_DISABLED=1.
test('§MCQ-TYPE-1.2 multi-line working inside ONE step with the type on a separate answer step → kept; every type category survives', async () => {
  const r1Off = process.env.GRADER_HALFMARK_1M_DISABLED === '1';
  for (const type of ['conceptual', 'calculation', 'silly', 'presentation']) {
    const want = type === 'presentation' && !r1Off ? null : type;
    const steps = [
      S({ description: 'Working', studentWork: 'slope of line 1 = 4/2 = 2\nslope of line 2 = 6/3 = 3\nso they intersect', status: 'incorrect', marksAwarded: 0 }),
      S({ description: 'Option chosen', studentWork: '(b)', status: 'incorrect', marksAwarded: 0, mistakeType: type }),
    ];
    for (const r of await bothPaths(steps)) {
      assert.equal(r.marksAwarded, 0, type);
      assert.equal(r.annotatedSteps[1].mistakeType, want);
      assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), [want || 'untyped']: 1 }, type);
    }
  }
});

test('§MCQ-TYPE-1.3 CONTROL: a BARE PICK alone (no working anywhere) stays UNTYPED on both endpoints — DECISION-MCQ-WRONG', async () => {
  const bare = [S({ description: 'Option chosen', studentWork: '(c)', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' })];
  for (const r of await bothPaths(bare, { single: { textAnswer: '(c)' }, sheet: { textAnswer: '(c)' } })) {
    assert.equal(r.marksAwarded, 0);
    assert.equal(r.annotatedSteps[0].mistakeType, null);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), untyped: 1 });
    assert.equal(r.mistakeSummary.conceptual, 0, 'the model\'s own summary may not walk the type back in');
  }
  // the option TEXT as the bare pick is still a bare pick
  const text = [S({ description: 'Option chosen', studentWork: 'Coincident', status: 'incorrect', marksAwarded: 0, mistakeType: 'silly' })];
  for (const r of await bothPaths(text, { single: { textAnswer: 'Coincident' }, sheet: { textAnswer: 'Coincident' } })) {
    assert.equal(r.annotatedSteps[0].mistakeType, null);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), untyped: 1 });
  }
});

test('§MCQ-TYPE-1.4 CONTROL: an EMPTY step stays untyped even when the question has working elsewhere', async () => {
  const steps = [
    S({ description: 'Working', studentWork: 'equal slopes so the same line', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' }),
    S({ description: 'Blank', studentWork: '', status: 'incorrect', marksAwarded: 0, mistakeType: 'silly' }),
    S({ description: 'Option chosen', studentWork: '(c)', status: 'incorrect', marksAwarded: 0 }),
  ];
  for (const r of await bothPaths(steps)) {
    assert.deepEqual(r.annotatedSteps.map((s) => s.mistakeType), ['conceptual', null, null]);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), conceptual: 1 });
  }
});

test('§MCQ-TYPE-1.5 ★ MARKS UNCHANGED: wrong+working 0, right+working full, bare pick 0, unreadable option ungraded — both endpoints', async () => {
  // wrong + working (the probe) → 0
  for (const r of await bothPaths(PROBE_STEPS())) assert.deepEqual([r.marksAwarded, r.percentage, r.objectiveResolved], [0, 0, true]);
  // right + working, even with the model's verdict saying wrong and a type on the line → FULL.
  // MCQ-TYPE-2 (owner ruling 23 Oct): the flawed working's type is KEPT as a 0-mark habit;
  // nothing is lost, so marksLostByType stays all-zero.
  for (const r of await bothPaths(PROBE_STEPS('(a)'), { raw: { finalAnswerCorrect: false } })) {
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
    assert.deepEqual(r.marksLostByType, grading.zeroLost());
    assert.deepEqual(r.annotatedSteps.map((s) => s.mistakeType), [null, null, 'conceptual']);
  }
  // wrong + working with the model's verdict saying RIGHT → still 0: the key decides, working never rescues
  for (const r of await bothPaths(PROBE_STEPS(), { raw: { finalAnswerCorrect: true } })) assert.equal(r.marksAwarded, 0);
  // bare pick → 0
  const bare = [S({ studentWork: '(c)', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' })];
  for (const r of await bothPaths(bare, { single: { textAnswer: '(c)' }, sheet: { textAnswer: '(c)' } })) assert.equal(r.marksAwarded, 0);
  // unreadable option (working, but no option declared, no model verdict) → objectiveResolved false, 0, nothing typed
  const unread = [S({ description: 'Working', studentWork: 'equal slopes so the same line', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' })];
  for (const r of await bothPaths(unread, { single: { textAnswer: 'equal slopes so the same line' }, sheet: { textAnswer: 'equal slopes so the same line' } })) {
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
    assert.deepEqual(r.marksLostByType, grading.zeroLost());
  }
});

/* ══ §MCQ-TYPE-2 · A RIGHT MCQ WITH FLAWED WORKING SHOWS ITS TYPE AT 0 MARKS LOST ══════════════
   Owner ruling (23 Oct 2026, ~20:45 IST): a RIGHT MCQ with flawed uploaded working shows the
   mistake category and is saved to MI as a mistake with 0 marks lost — a habit to fix, never lost
   marks. The mark stays FULL. Before: postprocess cleared every type on a right objective. */

test('§MCQ-TYPE-2.1 ★ right option + flawed working → FULL mark, type kept, marksLostByType all zero — both endpoints', async () => {
  const steps = [
    S({ description: 'Compares the slopes', studentWork: 'm1 = 2 and m2 = 3, so the slopes are equal', status: 'incorrect', marksAwarded: 0, mistakeType: 'calculation' }),
    S({ description: 'Option chosen', studentWork: '(a)', status: 'correct', marksAwarded: 1 }),
  ];
  for (const r of await bothPaths(steps, { single: { textAnswer: 'm1 = 2 and m2 = 3, so the slopes are equal\n(a)' }, sheet: { textAnswer: 'm1 = 2 and m2 = 3, so the slopes are equal\n(a)' } })) {
    assert.deepEqual([r.marksAwarded, r.percentage, r.objectiveResolved], [1, 100, true], 'the mark stays full');
    assert.deepEqual(r.annotatedSteps.map((s) => s.mistakeType), ['calculation', null]);
    assert.equal(r.mistakeSummary.calculation, 1, 'one habit counted');
    assert.deepEqual(r.marksLostByType, grading.zeroLost(), 'nothing lost, in any bucket');
    for (const s of r.annotatedSteps) assert.deepEqual([s.marksAwarded, s.marksDeducted], [0, 0]);
  }
});

test('§MCQ-TYPE-2.2 CONTROLS: a RIGHT bare pick (letter, option text, restated declaration) stays untyped; a right PHOTO bare pick too', async () => {
  for (const [work, text] of [['(a)', '(a)'], ['Parallel', 'Parallel'], ['Ans: (a)', '(a)\nAns: (a)'], ['Answer is (a) Parallel', 'Answer is (a) Parallel']]) {
    const steps = [S({ description: 'Option chosen', studentWork: work, status: 'correct', marksAwarded: 1, mistakeType: 'silly' })];
    for (const r of await bothPaths(steps, { single: { textAnswer: text }, sheet: { textAnswer: text } })) {
      assert.equal(r.marksAwarded, 1, work);
      assert.ok(r.annotatedSteps.every((s) => s.mistakeType === null), work + ': a right bare pick has nothing to diagnose');
      assert.equal(r.mistakeSummary.silly, 0, work);
    }
  }
  const photo = [S({ description: 'Option chosen', studentWork: '(a)', status: 'correct', marksAwarded: 1, mistakeType: 'silly' })];
  for (const r of await bothPaths(photo, { single: { textAnswer: '', ...PHOTO }, sheet: { textAnswer: '' }, doc: { imageBase64: 'UERG', imageMimeType: 'application/pdf' } })) {
    assert.equal(r.marksAwarded, 1);
    assert.ok(r.annotatedSteps.every((s) => s.mistakeType === null));
  }
});

test('§MCQ-TYPE-2.3 a PARTIAL restatement of the option on a declaration line is not working ("Answer is (c) 7k", (c) = "only k, 7k and k^3")', () => {
  const K = ['k', '3k', 'only k, 7k and k^3', 'k^3'];
  assert.equal(O.objectiveHasWorking('Answer is (c) 7k', K), false);
  assert.equal(O.objectiveHasWorking('(c) only k and 7k', K), false);
  // CONTROL: real working on the same option still counts
  assert.equal(O.objectiveHasWorking('7k / k = 7 so 7k is a multiple', K), true);
  assert.equal(O.objectiveHasWorking('k^3 = k x k x k', K), true);
});

/* ══ §MCQ-TYPE-2 · REVIEW SHOULD-FIX (a) + (b) — A HABIT MUST BE EARNED ═══════════════════════════
   (a) a type on a RIGHT objective answer becomes a habit ONLY when at least one step carrying working
       was judged NOT correct (incorrect / partial); a type on all-correct working is unsupported.
   (b) only a question that OFFERS OPTIONS (MCQ / A-R) carries a habit — options array, MCQ/AR format,
       or lettered options / Assertion-Reason in the question TEXT (how Check & Improve sends an MCQ).
       A right 1-mark fill-in never carries one. Marks are untouched in every case. */

test('§MCQ-TYPE-2.4 ★ (a) right option, type on working the model judged ALL CORRECT → no habit, FULL — both endpoints', async () => {
  const steps = [
    S({ description: 'Compares the slopes', studentWork: 'm1 = 2 and m2 = 2, so the slopes are equal', status: 'correct', marksAwarded: 0, mistakeType: 'silly' }),
    S({ description: 'Option chosen', studentWork: '(a)', status: 'correct', marksAwarded: 1 }),
  ];
  const text = 'm1 = 2 and m2 = 2, so the slopes are equal\n(a)';
  for (const r of await bothPaths(steps, { single: { textAnswer: text }, sheet: { textAnswer: text } })) {
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
    assert.ok(r.annotatedSteps.every((s) => s.mistakeType === null), 'no flawed step → no habit');
    assert.equal(r.mistakeSummary.silly, 0);
    assert.deepEqual(r.marksLostByType, grading.zeroLost());
  }
  // CONTROL: the same working judged PARTIAL → the habit stands
  const flawed = [{ ...steps[0], status: 'partial' }, steps[1]];
  for (const r of await bothPaths(flawed, { single: { textAnswer: text }, sheet: { textAnswer: text } })) {
    assert.equal(r.marksAwarded, 1);
    assert.deepEqual(r.annotatedSteps.map((s) => s.mistakeType), ['silly', null]);
    assert.deepEqual(r.marksLostByType, grading.zeroLost());
  }
});

test('§MCQ-TYPE-2.5 ★ (b) a RIGHT 1-mark FILL-IN (no options) with flawed working keeps NO habit; an MCQ whose options live only in the TEXT does', async () => {
  const work = 'HCF = 2 x 2 x 3 = 6';
  const steps = [
    S({ description: 'Finds the HCF', studentWork: work, status: 'incorrect', marksAwarded: 0, mistakeType: 'calculation' }),
    S({ description: 'Answer', studentWork: '6', status: 'correct', marksAwarded: 1 }),
  ];
  const fill = { question: 'The HCF of 12 and 18 is ____.', questionText: 'The HCF of 12 and 18 is ____.', marks: 1, section: 'A', format: 'fillblank', answer: '6', textAnswer: work + '\n6' };
  const reply = () => REPLY(R(1, steps.map((s) => ({ ...s })), { finalAnswerCorrect: true }));
  const a = (await harness({ replies: [reply()] }).single({ subject: 'Maths', topic: TOPIC, acceptsV2: true, ...fill })).body;
  const b = (await harness({ replies: [reply()] }).sheet(sheet([sq(1, { topicLabel: TOPIC, ...fill })], { acceptsV2: true }))).body.results[0];
  for (const r of [a, b]) {
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true], 'the mark is untouched');
    assert.ok(r.annotatedSteps.every((s) => s.mistakeType === null), 'a fill-in offers no options → no habit');
    assert.equal(r.mistakeSummary.calculation, 0);
  }
  // CONTROL: options ONLY in the question text (Check & Improve's shape — no options array, no MCQ format)
  const textMcq = { question: MCQ_QTEXT, questionText: MCQ_QTEXT, marks: 1, section: 'A', format: '', answer: 'Parallel', options: undefined, textAnswer: 'm1 = 2 and m2 = 3, so the slopes are equal\n(a)' };
  const tSteps = [
    S({ description: 'Compares the slopes', studentWork: 'm1 = 2 and m2 = 3, so the slopes are equal', status: 'incorrect', marksAwarded: 0, mistakeType: 'calculation' }),
    S({ description: 'Option chosen', studentWork: '(a)', status: 'correct', marksAwarded: 1 }),
  ];
  const c = (await harness({ replies: [REPLY(R(1, tSteps, { finalAnswerCorrect: true }))] }).single({ subject: 'Maths', topic: TOPIC, acceptsV2: true, ...textMcq })).body;
  assert.equal(c.marksAwarded, 1);
  assert.deepEqual(c.annotatedSteps.map((s) => s.mistakeType), ['calculation', null], 'lettered options in the text → the habit stands');
});


test('§MCQ-TYPE-2.6 ★ GRADE-MARKS-1 H1: a RIGHT long-option Science MCQ (options only in the TEXT, each a sentence) keeps its habit, as on trunk', async () => {
  const q = "Which type of reaction is shown when iron nails are kept in copper sulphate solution? (a) A combination reaction in which two substances join to form one product (b) A decomposition reaction in which one compound splits into simpler substances (c) A displacement reaction in which iron displaces copper from its salt solution (d) A double displacement reaction in which two compounds exchange their ions";
  const textMcq = { question: q, questionText: q, marks: 1, section: 'A', format: '', answer: 'c', options: undefined, textAnswer: 'Iron is more reactive so it combines with copper\n(c)' };
  const tSteps = [
    S({ description: 'Reason given', studentWork: 'Iron is more reactive so it combines with copper', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' }),
    S({ description: 'Option chosen', studentWork: '(c)', status: 'correct', marksAwarded: 1 }),
  ];
  const c = (await harness({ replies: [REPLY(R(1, tSteps, { finalAnswerCorrect: true }))] }).single({ subject: 'Science', topic: TOPIC, acceptsV2: true, ...textMcq })).body;
  assert.equal(c.marksAwarded, 1);
  assert.deepEqual(c.annotatedSteps.map((s) => s.mistakeType), ['conceptual', null], 'long lettered options in the text → the habit stands');
});

test('§MCQ-TYPE-1.6 ★ HONESTY: lines that only DECLARE the option are not working — a restated tap stays UNTYPED on both endpoints', async () => {
  const K_OPTS = ['k', '3k', '7k', 'k^3'];
  const cases = [
    ['Ans: (c)', [['(c)'], ['Ans: (c)']], {}],
    ['Option C', [['(c)'], ['Option C']], {}],
    ['Answer is (c) Coincident', [['Answer is (c) Coincident']], {}],
    ['"(c)" + "Answer is (c) 7k"', [['(c)'], ['Answer is (c) 7k']], { options: K_OPTS, answer: 'k' }],
    ['Ans = c + "c is correct"', [['Ans = c'], ['c is correct']], {}],
  ];
  for (const [name, lines, qo] of cases) {
    const steps = lines.map(([w], i) => S({ description: 'Line ' + (i + 1), studentWork: w, status: 'incorrect', marksAwarded: 0, mistakeType: i ? 'silly' : 'conceptual' }));
    const text = lines.map(([w]) => w).join('\n');
    for (const r of await bothPaths(steps, { single: { textAnswer: text, ...qo }, sheet: { textAnswer: text, ...qo } })) {
      assert.equal(r.marksAwarded, 0, name);
      assert.ok(r.annotatedSteps.every((s) => s.mistakeType === null), name + ': a declaration is not working');
      assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), untyped: 1 }, name);
    }
  }
  // PHOTO (no typed text): the server cannot see the page; the prompt makes the model quote only
  // the option, so a typed "Ans: (B)" step is the model's witness of working on the page (golden
  // paper-04 Q1) and keeps its type — a BARE "(c)" photo step still does not.
  const photo = { textAnswer: '', ...PHOTO };
  const decl = [S({ description: 'Answer', studentWork: 'Ans: (c)', status: 'incorrect', marksAwarded: 0, mistakeType: 'silly' })];
  const pdf = { imageBase64: 'UERG', imageMimeType: 'application/pdf' };
  for (const r of await bothPaths(decl, { single: photo, sheet: { textAnswer: '' }, doc: pdf })) {
    assert.equal(r.marksAwarded, 0);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), silly: 1 });
  }
  const barePhoto = [S({ description: 'Answer', studentWork: '(c)', status: 'incorrect', marksAwarded: 0, mistakeType: 'silly' })];
  for (const r of await bothPaths(barePhoto, { single: photo, sheet: { textAnswer: '' }, doc: pdf })) {
    assert.equal(r.marksAwarded, 0);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), untyped: 1 });
  }
  // CONTROL: the same declaration plus ONE real working line → typed.
  const steps = [S({ description: 'Working', studentWork: 'slopes 2 and 2 so the lines coincide', status: 'incorrect', marksAwarded: 0 }),
    S({ description: 'Answer', studentWork: 'Answer is (c) Coincident', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' })];
  for (const r of await bothPaths(steps)) {
    assert.equal(r.marksAwarded, 0);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), conceptual: 1 });
  }
});

test('§MCQ-TYPE-1.7 ONE objective question is ONE mistake: two typed steps → only the primary type counts (summary, steps, marksLostByType agree)', async () => {
  const steps = [
    S({ part: '(i)', description: 'Working', studentWork: 'slopes 2 and 2 so the lines coincide', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' }),
    S({ part: '(ii)', description: 'More working', studentWork: 'copied m2 as 2 instead of 3', status: 'incorrect', marksAwarded: 0, mistakeType: 'silly' }),
    S({ description: 'Answer', studentWork: '(c)', status: 'incorrect', marksAwarded: 0, mistakeType: 'calculation' }),
  ];
  for (const r of await bothPaths(steps)) {
    assert.equal(r.marksAwarded, 0);
    assert.deepEqual(r.annotatedSteps.map((s) => s.mistakeType), ['conceptual', null, null]);
    const counted = ['conceptual', 'calculation', 'silly', 'presentation'].reduce((a, k) => a + r.mistakeSummary[k], 0);
    assert.equal(counted, 1, 'mistakeSummary counts one mistake');
    assert.equal(r.mistakeSummary.conceptual, 1);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), conceptual: 1 });
  }
});

/* ══ §MCQ-EXTRACT-1 · "(c) Coincident" IS A PICK ═══════════════════════════════════════════════
   A single answer line made of an option LETTER followed by THAT option's text — "(c) Coincident",
   "c) only k, 7k and k^3" — was not recognised, so an answered MCQ came back UNGRADED
   (objectiveResolved:false). It is now read as the letter's pick; the mark follows the 0/full
   clamp exactly. A letter followed by ANOTHER option's text is contradictory and is not read. */

const EX_OPTS = ['k', '3k', 'only k, 7k and k^3', 'k^3'];
const EX_Q = (o = {}) => MCQ({ options: EX_OPTS, answer: 'only k, 7k and k^3', textAnswer: 'c) only k, 7k and k^3', ...o });
const EX_SINGLE = (o = {}) => ({ question: 'Which of these are multiples of k? (a) k (b) 3k (c) only k, 7k and k^3 (d) k^3', marks: 1, subject: 'Maths', topic: TOPIC,
  section: 'A', format: 'mcq', options: EX_OPTS, answer: 'only k, 7k and k^3', textAnswer: 'c) only k, 7k and k^3', acceptsV2: true, ...o });
async function exBoth(work, { answer, options, raw = {} } = {}) {
  const reply = REPLY(R(1, [S({ description: 'Option chosen', studentWork: work, status: 'correct', marksAwarded: 0 })], raw));
  const qo = { textAnswer: work, ...(answer ? { answer } : {}), ...(options ? { options } : {}) };
  const a = (await harness({ replies: [reply] }).single(EX_SINGLE(qo))).body;
  const b = (await harness({ replies: [reply] }).sheet(sheet([EX_Q(qo)], { acceptsV2: true }))).body.results[0];
  return [a, b];
}

test('§MCQ-EXTRACT-1.1 ★ "c) only k, 7k and k^3" and "(c) Coincident" are read as option c — graded, not unresolved — on both endpoints', async () => {
  assert.equal(O.extractOptionPick([{ studentWork: 'c) only k, 7k and k^3' }], EX_OPTS).pick, 'c');
  assert.equal(O.extractOptionPick([{ studentWork: '(c) Coincident' }], ['Parallel', 'Intersecting', 'Coincident', 'Skew']).pick, 'c');
  for (const r of await exBoth('c) only k, 7k and k^3')) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  // the clamp decides: same line, key is (a) → 0, resolved
  for (const r of await exBoth('c) only k, 7k and k^3', { answer: 'k' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, true]);
  const LINES = ['Parallel', 'Intersecting', 'Coincident', 'Skew'];
  for (const r of await exBoth('(c) Coincident', { options: LINES, answer: 'Coincident' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  for (const r of await exBoth('(c) Coincident', { options: LINES, answer: 'Parallel' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, true]);
});

test('§MCQ-EXTRACT-1.2 CONTROLS: a letter with ANOTHER option\'s text is not read; prose after a letter is not read; the model verdict never outranks the key', async () => {
  const LINES = ['Parallel', 'Intersecting', 'Coincident', 'Skew'];
  assert.equal(O.extractOptionPick([{ studentWork: '(c) Parallel' }], LINES).pick, '', 'contradictory: not a pick');
  assert.equal(O.extractOptionPick([{ studentWork: 'a) the slopes are equal' }], LINES).pick, '', 'working, not a pick');
  // contradictory line, no model verdict → honestly unresolved (unchanged behaviour)
  for (const r of await exBoth('(c) Parallel', { options: LINES, answer: 'Parallel' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  // the key outranks the model: model says correct, the read pick (c) is wrong against key (a)
  for (const r of await exBoth('(c) Coincident', { options: LINES, answer: 'Parallel', raw: { finalAnswerCorrect: true } })) assert.equal(r.marksAwarded, 0);
  // existing forms unchanged
  assert.equal(O.extractOptionPick([{ studentWork: '(c)' }], LINES).pick, 'c');
  assert.equal(O.extractOptionPick([{ studentWork: 'Coincident' }], LINES).pick, 'Coincident');
  assert.equal(O.extractOptionPick([{ studentWork: '(a) or (c)' }], LINES).pick, '', 'a hedge is still a hedge');
});

test('§MCQ-EXTRACT-1.3 ★ ONLY A CLOSING BRACKET: working lines with letter VARIABLES ("a: 2", "b - b") are never picks', async () => {
  const VAR_OPTS = ['2', 'b', 'a + b', 'ab'];
  for (const w of ['a: 2', 'b - b', 'a. 2', 'b – b', 'c: a + b']) assert.equal(O.extractOptionPick([{ studentWork: w }], VAR_OPTS).pick, '', w);
  // "(c)" then "a: 2", key c → FULL: the last declaration is still (c); "a: 2" is working (review M1)
  const two = async (works, answer) => {
    const reply = REPLY(R(1, works.map((w) => S({ description: 'Line', studentWork: w, status: 'correct', marksAwarded: 0 }))));
    const qo = { options: VAR_OPTS, answer, textAnswer: works.join('\n') };
    const a = (await harness({ replies: [reply] }).single(EX_SINGLE(qo))).body;
    const b = (await harness({ replies: [reply] }).sheet(sheet([EX_Q(qo)], { acceptsV2: true }))).body.results[0];
    return [a, b];
  };
  for (const r of await two(['(c)', 'a: 2'], 'a + b')) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  // the line "b - b" alone, key b → NOT a pick, so never an unearned full mark from it
  for (const r of await two(['b - b'], 'b')) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  // the positives still hold with brackets
  assert.equal(O.extractOptionPick([{ studentWork: 'c) a + b' }], VAR_OPTS).pick, 'c');
  assert.equal(O.extractOptionPick([{ studentWork: '(c) a + b' }], VAR_OPTS).pick, 'c');
  assert.equal(O.extractOptionPick([{ studentWork: 'c) only k, 7k and k^3' }], EX_OPTS).pick, 'c');
  assert.equal(O.extractOptionPick([{ studentWork: '(c) Coincident' }], ['Parallel', 'Intersecting', 'Coincident', 'Skew']).pick, 'c');
});

/* ══ §MCQ-EXTRACT-1 · REVIEW HOLD — A LETTER+TEXT LINE IS A FALLBACK, NEVER AN OVERRIDE ══════════
   "(b) 4" is ALSO how a working line looks when option (b) happens to be "4". With the last
   declaration winning, "(c)" followed by a working line "(b) 4" read b and a student lost an
   earned mark. The letter+text form is now read ONLY when nothing else in the answer declares an
   option; if several such lines name different options, the answer is left unresolved. */

const FB_OPTS = ['2', '4', '6', '8'];
const FB_VAR_OPTS = ['a', 'b', 'a + b', 'ab'];
async function fbBoth(works, { options, answer, raw = {} }) {
  const reply = REPLY(R(1, works.map((w) => S({ description: 'Line', studentWork: w, status: 'correct', marksAwarded: 0 })), raw));
  const qo = { options, answer, textAnswer: works.join('\n') };
  const a = (await harness({ replies: [reply] }).single(EX_SINGLE(qo))).body;
  const b = (await harness({ replies: [reply] }).sheet(sheet([EX_Q(qo)], { acceptsV2: true }))).body.results[0];
  return [a, b];
}

test('§MCQ-EXTRACT-1.4 ★ "(c)" then a working line "(b) 4" (option b is "4"), key c → c, FULL — on handleCheckSolution AND handleGradeWorksheet', async () => {
  assert.equal(O.extractOptionPick([{ studentWork: '(c)' }, { studentWork: '(b) 4' }], FB_OPTS).pick, 'c');
  assert.equal(O.extractOptionPick([{ studentWork: '(c)\n(b) 4' }], FB_OPTS).pick, 'c');
  assert.equal(O.extractOptionPick([{ studentWork: '(b) 4' }, { studentWork: '(c)' }], FB_OPTS).pick, 'c', 'order does not matter');
  for (const r of await fbBoth(['(c)', '(b) 4'], { options: FB_OPTS, answer: '6' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  // and the reverse direction: key b, declared (c) → 0 (the working line never RESCUES either)
  for (const r of await fbBoth(['(c)', '(b) 4'], { options: FB_OPTS, answer: '4' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, true]);
});

test('§MCQ-EXTRACT-1.5 ★ "(c)" then "b) b" (option b is "b"), key c → c, FULL — on both endpoints', async () => {
  assert.equal(O.extractOptionPick([{ studentWork: '(c)' }, { studentWork: 'b) b' }], FB_VAR_OPTS).pick, 'c');
  for (const r of await fbBoth(['(c)', 'b) b'], { options: FB_VAR_OPTS, answer: 'a + b' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  // "Answer: c" outranks a later letter+text line too
  assert.equal(O.extractOptionPick([{ studentWork: 'Answer: c' }, { studentWork: 'b) b' }], FB_VAR_OPTS).pick, 'c');
});

test('§MCQ-EXTRACT-1.6 ★ several letter+text lines naming DIFFERENT options, nothing else declared → unresolved (never a guess)', async () => {
  assert.equal(O.extractOptionPick([{ studentWork: '(b) 4' }, { studentWork: '(c) 6' }], FB_OPTS).pick, '');
  for (const r of await fbBoth(['(b) 4', '(c) 6'], { options: FB_OPTS, answer: '6' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  for (const r of await fbBoth(['(b) 4', '(c) 6'], { options: FB_OPTS, answer: '4' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  // the SAME option twice is not a conflict
  assert.equal(O.extractOptionPick([{ studentWork: '(c) 6' }, { studentWork: 'c) 6' }], FB_OPTS).pick, 'c');
  // a hedge is an ordinary declaration and still outranks a fallback line
  assert.equal(O.extractOptionPick([{ studentWork: '(c) 6' }, { studentWork: '(a) or (b)' }], FB_OPTS).pick, '');
  assert.equal(O.isHedgedPick([{ studentWork: '(c) 6' }, { studentWork: '(a) or (b)' }], FB_OPTS), true);
});

test('§MCQ-EXTRACT-1.7 previous positives still read as the letter when they stand alone', async () => {
  const P = (w, opts) => O.extractOptionPick([{ studentWork: w }], opts).pick;
  assert.equal(P('(c) Coincident', ['Parallel', 'Intersecting', 'Coincident', 'Skew']), 'c');
  assert.equal(P('c) only k, 7k and k^3', EX_OPTS), 'c');
  assert.equal(P('(a) (x+1)', ['(x+1)', '(x-1)', '(x+2)', '(x-2)']), 'a');
  assert.equal(P('(a) (x+1)(x-2)', ['(x+1)(x-2)', '(x-1)(x+2)', '(x+1)(x+2)', '(x-1)(x-2)']), 'a');
  assert.equal(P('d) (a) and (b) both', ['only (a)', 'only (b)', 'neither (a) nor (b)', '(a) and (b) both']), 'd');
  const AR = [
    'Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).',
    'Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).',
    'Assertion (A) is true but Reason (R) is false.',
    'Assertion (A) is false but Reason (R) is true.',
  ];
  assert.equal(P('(c) Assertion (A) is true but Reason (R) is false.', AR), 'c');
  // a positive through both endpoints, alone → FULL
  for (const r of await fbBoth(['(a) (x+1)(x-2)'], { options: ['(x+1)(x-2)', '(x-1)(x+2)', '(x+1)(x+2)', '(x-1)(x-2)'], answer: '(x+1)(x-2)' }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
});

/* ══ §MCQ-PICK-1 · A HANDWRITTEN MCQ ANSWER WITH THE OPTION'S FULL SENTENCE IS READ AS THAT OPTION ══
   Owner, 4 Nov: "many students not only write the options, as in a/b/c/d, but they also write the
   full sentences under those options". (2b) read the letter only when the sentence was an EXACT
   copy on ONE line; a near copy (spelling, punctuation, a missing word), a sentence wrapped over
   several lines, or a letter on one line with the sentence under it came back with no pick and the
   mark fell to the model's verdict. Every ★ test below fails on trunk f86becde; tests marked CONTROL
   pin behaviour trunk already had. */

const PK_MIRROR = [
  'The image formed is real, inverted and enlarged.',
  'The image formed is virtual, erect and diminished.',
  'The image formed is virtual, erect and enlarged.',
  'The image formed is real, inverted and diminished.',
];
const PK_LONG = [ // Science options of 50–90 characters
  'Rusting of iron is a slow oxidation reaction that needs both air and moisture.',
  'Rusting of iron is a fast reduction reaction that needs only dry air to occur.',
  'Rusting of iron is a displacement reaction in which zinc replaces iron from salt.',
  'Rusting of iron is a decomposition reaction that happens only on strong heating.',
];
const PK_AR = [
  'Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).',
  'Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).',
  'Assertion (A) is true but Reason (R) is false.',
  'Assertion (A) is false but Reason (R) is true.',
];
const PK = (works, opts) => O.extractOptionPick(works.map((w) => ({ studentWork: w })), opts);

test('§MCQ-PICK-1.1 ★ near-exact: a typo, missing punctuation, a dropped word, "&" — read as the letter; both endpoints grade it', async () => {
  for (const w of [
    '(b) The image formd is virtual erect and diminshed',
    '(b) image formed is virtual, erect & diminished',
    'b) The image formed is virtual erect and diminished',
    '(b) The image formed is virtual, erect and diminished',
  ]) assert.equal(PK([w], PK_MIRROR).pick, 'b', w);
  for (const r of await fbBoth(['(b) The image formd is virtual erect and diminshed'], { options: PK_MIRROR, answer: PK_MIRROR[1] }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  // the key decides, never the model: same line, key (c), model says correct → 0, resolved
  for (const r of await fbBoth(['(b) The image formd is virtual erect and diminshed'], { options: PK_MIRROR, answer: PK_MIRROR[2], raw: { finalAnswerCorrect: true } }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, true]);
});

test('§MCQ-PICK-1.2 ★ a sentence WRAPPED over three lines (one step, or one step per line) is one declaration', async () => {
  const wrapped = ['(b) The image formed is virtual,', 'erect and', 'diminished.'];
  assert.deepEqual(PK([wrapped.join('\n')], PK_MIRROR), { pick: 'b', stepIndex: 0 });
  assert.deepEqual(PK(wrapped, PK_MIRROR), { pick: 'b', stepIndex: 0 }, 'across steps; the answer step is the letter\'s');
  for (const r of await fbBoth(wrapped, { options: PK_MIRROR, answer: PK_MIRROR[1] })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  for (const r of await fbBoth(wrapped, { options: PK_MIRROR, answer: PK_MIRROR[3] })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, true]);
  // a long Science option, wrapped
  const longW = ['(a) Rusting of iron is a slow oxidation', 'reaction that needs both air and moisture'];
  assert.equal(PK(longW, PK_LONG).pick, 'a');
  for (const r of await fbBoth(longW, { options: PK_LONG, answer: PK_LONG[0] })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
});

test('§MCQ-PICK-1.3 letter on one line, the sentence on the next line(s) — the same declaration (CONTROL: trunk already lands on the same option)', async () => {
  // Trunk read these through the bare letter (or the exact option text, last-wins) — the SAME
  // option. They are pinned so the letter block never changes that. The ★ G3 change is the
  // contradiction ("(b)" over option (c)'s sentence), pinned in §MCQ-PICK-1.4.
  const ix = (works, opts) => O.resolveOptionIndex(PK(works, opts).pick, opts);
  assert.equal(ix(['(b)\nThe image formed is virtual, erect and diminished.'], PK_MIRROR), 1);
  assert.equal(ix(['(a)', 'Rusting of iron is a slow oxidation reaction', 'that needs both air and moisture'], PK_LONG), 0);
  assert.deepEqual(PK(['(a)', 'Rusting of iron is slow oxidation reaction', 'that needs both air and moisture'], PK_LONG), { pick: 'a', stepIndex: 0 });
  for (const r of await fbBoth(['(a)', 'Rusting of iron is slow oxidation reaction', 'that needs both air and moisture'], { options: PK_LONG, answer: PK_LONG[0] }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
});

test('§MCQ-PICK-1.4 ★ CONTRADICTION: letter (b) with option (c)\'s sentence → the pick/resolution trunk gives those lines, plus the admin flag', async () => {
  const w = ['(b) The image formed is virtual, erect and enlarged.'];
  assert.deepEqual(PK(w, PK_MIRROR), { pick: '', stepIndex: -1 });
  assert.equal(O.isContradictoryPick(w.map((x) => ({ studentWork: x })), PK_MIRROR), true);
  // re-review HIGH · an EXACT option text under the letter declares on its own: read as on trunk
  // (last wins → option c's text), never swallowed into a contradiction
  const exactUnder = ['(b)', 'The image formed is virtual, erect and enlarged.'];
  assert.equal(PK(exactUnder, PK_MIRROR).pick, PK_MIRROR[2]);
  assert.equal(O.isContradictoryPick(exactUnder.map((x) => ({ studentWork: x })), PK_MIRROR), false);
  // third review · a near copy of option c's sentence under a bare "(b)": the bare letter is a
  // declaration of b exactly as on trunk; the contradiction ONLY adds the admin flag
  const under = ['(b)', 'The image formd is virtual, erect and enlargd'];
  assert.equal(PK(under, PK_MIRROR).pick, 'b');
  assert.equal(O.isContradictoryPick(under.map((x) => ({ studentWork: x })), PK_MIRROR), true);
  // clamp: the key is not used; the model's stated verdict decides, and the verdict carries the flag
  const st = (ws) => ws.map((x) => ({ studentWork: x, status: 'correct', marksAwarded: 1 }));
  assert.deepEqual(O.clampObjectiveResult({ answer: PK_MIRROR[1], options: PK_MIRROR }, st(w), 1, true),
    { marksAwarded: 1, correct: true, resolved: true, pickContradiction: true });
  assert.deepEqual(O.clampObjectiveResult({ answer: PK_MIRROR[1], options: PK_MIRROR }, st(w), 1, false),
    { marksAwarded: 0, correct: false, resolved: true, pickContradiction: true });
  assert.deepEqual(O.clampObjectiveResult({ answer: PK_MIRROR[1], options: PK_MIRROR }, st(w), 1),
    { marksAwarded: 0, correct: false, resolved: false, pickContradiction: true });
  // both endpoints: no model verdict → honestly unresolved; model verdict → it decides
  for (const r of await fbBoth(w, { options: PK_MIRROR, answer: PK_MIRROR[1] })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  // the bare "(b)" is scored on the key, as on trunk: key c → 0 whatever the model says; key b → full
  for (const r of await fbBoth(under, { options: PK_MIRROR, answer: PK_MIRROR[2], raw: { finalAnswerCorrect: true } })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, true]);
  for (const r of await fbBoth(under, { options: PK_MIRROR, answer: PK_MIRROR[1], raw: { finalAnswerCorrect: false } })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  assert.equal(O.clampObjectiveResult({ answer: PK_MIRROR[1], options: PK_MIRROR }, st(under), 1).pickContradiction, true, 'flag added, mark unchanged');
  // a recorded UI pick (Quick Practice) is never second-guessed: no flag
  assert.equal(O.clampObjectiveResult({ answer: PK_MIRROR[1], options: PK_MIRROR, pickedOption: 'b' }, st(w), 1).pickContradiction, undefined);
});

test('§MCQ-PICK-1.5 ★ Assertion-Reason written with "A"/"R": the "not" decides; a sentence equally close to two options is never guessed', async () => {
  assert.equal(PK(['(b) Both A and R are true but R is not the correct explanation of A'], PK_AR).pick, 'b');
  assert.equal(PK(['(a) Both A and R are true and R is the correct explanation of A.'], PK_AR).pick, 'a');
  assert.equal(PK(['(c) Assertion is true but reason is false'], PK_AR).pick, 'c');
  assert.equal(PK(['(d) A is true but R is false'], PK_AR).pick, '', 'letter d with option c\'s sentence: contradiction');
  // "not" dropped: equally close to (a) and (b) → not read (the model decides)
  assert.equal(PK(['(b) Both A and R are true but R is correct explanation of A'], PK_AR).pick, '');
  assert.equal(O.isContradictoryPick([{ studentWork: '(b) Both A and R are true but R is correct explanation of A' }], PK_AR), false);
  for (const r of await fbBoth(['(b) Both A and R are true but R is not the correct explanation of A'], { options: PK_AR, answer: PK_AR[1] }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
});

test('§MCQ-PICK-1.6 [fails on a1d3fac0; = trunk] NO OPTIONS (Answer Checker) is byte-identical to trunk — no letter+text line is read (review H4: G4 removed)', async () => {
  for (const w of [
    ['(b) The image is virtual, erect and diminished'], ['(a) 3 ✗', 'Ans 5'], ['c) x = 2', 'x = 2'], ['(b) part: f = -10 cm'],
    ['(b) cannot be since image is real'], ['(b) - false'], ['(b) False'], ['(A) is true but (R) is false'], ['(A) true, (R) true', 'R explains A'],
    ['(A) is correct', '(R) is wrong'],
  ]) {
    assert.equal(PK(w, []).pick, '', w.join(' | '));
    assert.equal(PK(w, null).pick, '', w.join(' | '));
  }
  // what trunk read with no options it still reads: a bare letter, a declaration
  assert.equal(PK(['(b)'], []).pick, 'b');
  assert.equal(PK(['Answer: (c)'], []).pick, 'c');
  // the clamp: no pick → the model's stated verdict decides (or honestly unresolved)
  for (const r of await fbBoth(['(b) The image is virtual, erect and diminished'], { options: [], answer: 'b' })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  for (const r of await fbBoth(['(b) The image is virtual, erect and diminished'], { options: [], answer: 'b', raw: { finalAnswerCorrect: true } })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
});

test('§MCQ-PICK-1.7 CONTROLS — working, negation, self-correction, two different letter+sentence lines: unchanged', async () => {
  // working line "(b) 4" after "(c)" is still only a fallback
  assert.equal(PK(['(c)', '(b) 4'], FB_OPTS).pick, 'c');
  assert.equal(PK(['(b) 4x'], FB_OPTS).pick, '', 'a short option needs a one-for-one match');
  // prose after a letter is working, not a pick; trailing reasoning after a sentence does not hide it
  assert.equal(PK(['(b) because a convex mirror always diverges the light rays'], PK_MIRROR).pick, '');
  assert.equal(PK(['(b) The image formed is virtual erect and diminished', 'since a convex mirror always diverges rays'], PK_MIRROR).pick, 'b');
  // a negated mention is not a declaration
  assert.equal(PK(['option (b) is wrong because the image is real', '(c)'], PK_MIRROR).pick, 'c');
  assert.equal(PK(['option (b) is wrong because the image is real'], PK_MIRROR).pick, '');
  // self-correction: last wins
  assert.equal(PK(['(c) The image formed is virtual erect and enlarged', 'no wait, (b)'], PK_MIRROR).pick, 'b');
  assert.equal(PK(['(c)', 'no wait, (b)'], PK_MIRROR).pick, 'b');
  // two DIFFERENT letter+sentence lines → unresolved, never a guess
  const two = ['(b) The image formd is virtual erect and diminished', '(c) The image formd is virtual erect and enlarged'];
  assert.equal(PK(two, PK_MIRROR).pick, '');
  for (const r of await fbBoth(two, { options: PK_MIRROR, answer: PK_MIRROR[1] })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  // options that differ only by case: no fuzzy token agreement
  assert.equal(O.optionMatchingText('TTww', GENOTYPES), GENOTYPES.indexOf('TTww'));
  assert.equal(O.optionMatchingText('TTwW', GENOTYPES), -1);
});

/* ══ §MCQ-PICK-1 · REVIEW REJECT (4 HIGH) — the reviewer's probe inputs, every one pinned ══════════
   H1 a hedge "(b) <sentence> or (c)" / "… / (c)" / "…, or c" — and a wrapped block followed by
      "so (c)" / "hence c" — is never read through the near match (as on trunk: no pick).
   H2 a line that REJECTS what it copies ("… is wrong", "… ✗", "cannot be") is not a declaration,
      on the letter line AND on every continuation line ("(c)" + "not virtual and erect" on a
      NOT-question still reads c; "(b)" + "<option c sentence> is wrong" reads b, no contradiction).
   H3 a contradiction counts only when NOTHING else declares: "(a) 3" beside "(c) 4" reads c.
   H4 no options: trunk behaviour exactly (§MCQ-PICK-1.6).
   Rows are the reviewer's probes (review-1567/probe p1/p2/p3) with the expected reading; each
   test fails on a1d3fac0. */
const PK_PROBE_PICKS = [ // [studentWork lines, options, pick, contradiction]
  [["(b) The image formed is virtual, erect and enlarged."], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "", true],
  [["(b) The image formed is virtual erect diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "b", false],
  [["(b) The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "", true],
  [["(b) The resistance decreses"], ["The resistance increases","The resistance decreases","The resistance remains the same","The resistance becomes zero"], "b", false],
  [["(a) The resistance decreases"], ["The resistance increases","The resistance decreases","The resistance remains the same","The resistance becomes zero"], "", false],
  [["(a) resistance increses"], ["The resistance increases","The resistance decreases","The resistance remains the same","The resistance becomes zero"], "a", false],
  [["(b) resistance increses"], ["The resistance increases","The resistance decreases","The resistance remains the same","The resistance becomes zero"], "", true],
  [["(b) real and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "b", false],
  [["(a) real and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "", true],
  [["(a) virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "", true],
  [["(a) virtual and erect image"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "a", false],
  [["(c) virtual and erect"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "", true],
  [["(b) 3 cm"], ["2 cm","3 cm","4 cm","5 cm"], "b", false],
  [["(b) 2 cm"], ["2 cm","3 cm","4 cm","5 cm"], "", true],
  [["(b) 4","Answer: (c)"], ["2","3","4","5"], "c", true],
  [["(b) 4"], ["2","3","4","5"], "", true],
  [["a) x = 2"], ["2","3","4","5"], "", false],
  [["a) x = 2","so image virtual"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "", false],
  [["(a) The image formed is virtual, erect and diminished","(b) because convex"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "", true],
  [["(b) The image formed is virtual,","erect and diminished.","Q2. The image formed is real, inverted and enlarged."], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "b", false],
  [["(b)","The image formed is real, inverted","and enlarged","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "c", true],
  [["(b)","The image formed is virtual erect and enlarged is wrong"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "b", false],
  [["(a) The image formed is real, inverted and enlarged? No.","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "b", false],
  [["(a) The image formed is real, inverted and enlarged cannot be","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "b", false],
  [["(b) The image formed is virtual, erect and diminished or (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "", false],
  [["(c) The image formed is virtual erect and enlarged","(b) The image formed is virtual erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "", false],
  [["(b)","The image formed is virtual, erect and enlarged.","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "b", false],
  [["(b)","The image formed is virtual, erect and enlarged.","Answer: (b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "b", false],
  [["The image formed is virtual, erect and enlarged.","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "b", false],
  [["A is true but R is false"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "A is true but R is false", false],
  [["(a) A is false but R is true"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "", true],
  [["(c) A is false but R is true"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "", true],
  [["(d) A is true but R is false"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "", true],
  [["(c) Assertion is true but Reason is not true"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "", false],
];
const PK_PROBE_CLAMP = [ // [studentWork lines, options, key, model verdict, answerSource, clamp verdict]
  [["(b) The image formed is virtual, erect and diminished or (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) The image formed is virtual, erect and diminished or (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, null, {"marksAwarded":0,"correct":false,"resolved":true}],
  [["(b) The image formed is virtual, erect and diminished / (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) The image formed is virtual, erect and diminished, or c"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) The image formed is virtual, erect and diminished is wrong","(a) real inverted enlarged"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) The image formed is virtual erect and diminished is wrong"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b)","The image formed is virtual, erect and enlarged is wrong"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, null, {"marksAwarded":1,"correct":true,"resolved":true}],
  [["(c)","not virtual and erect"], ["virtual and erect","laterally inverted","real and inverted","same size as object"], "real and inverted", false, null, {"marksAwarded":1,"correct":true,"resolved":true}],
  [["(c)","since it is not virtual and erect"], ["virtual and erect","laterally inverted","real and inverted","same size as object"], "real and inverted", false, null, {"marksAwarded":1,"correct":true,"resolved":true}],
  [["(a) 3","(c) 4"], ["2","3","4","5"], "4", null, null, {"marksAwarded":1,"correct":true,"resolved":true,"pickContradiction":true}],
  [["(a) 3","(c) 4"], ["2","3","4","5"], "4", false, null, {"marksAwarded":1,"correct":true,"resolved":true,"pickContradiction":true}],
  [["(b) 4"], ["2","3","4","5"], "4", true, null, {"marksAwarded":1,"correct":true,"resolved":true,"pickContradiction":true}],
  [["(a) The image formed is real, inverted and enlarged ✗","(b) The image formed is virtual, erect and diminished ✓"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", null, null, {"marksAwarded":1,"correct":true,"resolved":true}],
  [["(b) The image formed is virtual,","erect and diminished.","so (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) The image formed is virtual,","erect and diminished","hence c"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(a) 3 ✗","Ans 5"], [], "a", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["c) x = 2","x = 2"], [], "c", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) part: f = -10 cm"], [], "b", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) cannot be since image is real"], [], "b", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(a) ✗","(d) ✓"], [], "d", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(a) is real so no","(d) correct"], [], "d", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) - false"], [], "b", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(b) False"], [], "b", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(A) is true but (R) is false"], [], "c", true, null, {"marksAwarded":1,"correct":true,"resolved":true}],
  [["(A) is true but (R) is false"], [], "c", null, null, {"marksAwarded":0,"correct":false,"resolved":false}],
  [["(A) is true but (R) is false"], [], "c", true, "derived", {"marksAwarded":1,"correct":true,"resolved":true}],
  [["(A) true, (R) true","R explains A"], [], "a", false, null, {"marksAwarded":0,"correct":false,"resolved":true}],
  [["(A) is correct","(R) is wrong"], [], "c", true, null, {"marksAwarded":1,"correct":true,"resolved":true}],
  [["(A) is true but R is false","(c) Assertion is true but reason is false"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Assertion (A) is true but Reason (R) is false.", null, null, {"marksAwarded":1,"correct":true,"resolved":true}],
  [["(A) is true but R is false"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Assertion (A) is true but Reason (R) is false.", true, null, {"marksAwarded":1,"correct":true,"resolved":true}],
];
test('§MCQ-PICK-1.8 ★ reviewer probes — the pick and the contradiction flag on every probe row', () => {
  for (const [w, opts, pick, contra] of PK_PROBE_PICKS) {
    const s = w.map((x) => ({ studentWork: x }));
    assert.equal(O.extractOptionPick(s, opts).pick, pick, w.join(' | '));
    assert.equal(O.isContradictoryPick(s, opts), contra, 'contradiction: ' + w.join(' | '));
  }
});

test('§MCQ-PICK-1.9 ★ reviewer probes — the clamp verdict on every probe row (H1 hedges, H2 rejections, H3 working contradiction, H4 no options, AR labels)', () => {
  for (const [w, opts, answer, model, src, verdict] of PK_PROBE_CLAMP) {
    const st = w.map((x) => ({ studentWork: x, status: 'correct', marksAwarded: 1 }));
    const q = { answer, options: opts, ...(src ? { answerSource: src } : {}) };
    assert.deepEqual(O.clampObjectiveResult(q, st, 1, model === null ? undefined : model), verdict, w.join(' | '));
  }
});

test('§MCQ-PICK-1.10 [fails on a1d3fac0; = trunk] H1/H2/H3 through BOTH endpoints', async () => {
  // H1 hedge: never b's mark, no model verdict → unresolved
  for (const r of await fbBoth(['(b) The image formed is virtual, erect and diminished or (c)'], { options: PK_MIRROR, answer: PK_MIRROR[1] }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  // H2 rejection: "… is wrong" is not a pick of b
  for (const r of await fbBoth(['(b) The image formed is virtual erect and diminished is wrong'], { options: PK_MIRROR, answer: PK_MIRROR[1] }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, false]);
  // M5: "(c)" then "not virtual and erect" on a NOT-question → c, FULL
  const PM = ['virtual and erect', 'laterally inverted', 'real and inverted', 'same size as object'];
  for (const r of await fbBoth(['(c)', 'not virtual and erect'], { options: PM, answer: PM[2], raw: { finalAnswerCorrect: false } }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  // H3: "(a) 3" (a working line naming option b's value) beside "(c) 4", key "4" → c, FULL
  for (const r of await fbBoth(['(a) 3', '(c) 4'], { options: ['2', '3', '4', '5'], answer: '4' }))
    assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
});

/* ══ §MCQ-PICK-1 · RE-REVIEW HIGH — a continuation line that DECLARES ON ITS OWN ends the block ═══
   ["(b)", "Answer: virtual and inverted"] used to be read as ONE block → a contradiction → the mark
   went the other way from trunk. A line that, read alone, declares (exact option text, "Answer:
   <text>", "Ans = …", a bare letter, any declaration) now ends the block and is read as on trunk.
   Rows are the re-review probes (review-1567b/probe p4 + p5). Every row equals TRUNK's mark except
   the six intended near-copy improvements, which are asserted explicitly. */
const PK_REREVIEW = [ // [lines, options, key, model verdict, pick, clamp verdict, TRUNK {marksAwarded,resolved}]
  [["(b) The image formed is virtual, erect and diminished, which is option b, not (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b) The image formed is virtual, erect and diminished since (a) and (c) are wrong"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b) The image formed is virtual, erect and diminished.","since (a) and (c) are wrong"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","The image formed is virtual, erect and diminished.","(a) and (c) are wrong"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "The image formed is virtual, erect and diminished.", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b) The image formed is virtual, erect and diminished so b"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b) The image formed is virtual, erect and diminished ans b"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(a) virtual and erect"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and erect", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(a) virtual and erect / (b)"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and erect", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b) It does not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It does not conduct electricity in any state", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b) It does not conduct electrcity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It does not conduct electricity in any state", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b) It doesn't conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It does not conduct electricity in any state", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(a) It does not conduct electricity in molten state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It conducts electricity in molten state", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(a) It conducts electricity in molten state not"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It conducts electricity in molten state", true, "", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b) It conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It does not conduct electricity in any state", false, "", {"marksAwarded":0,"correct":false,"resolved":true,"pickContradiction":true}, {"marksAwarded":0,"resolved":true}],
  [["(b) It does not conduct","electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It does not conduct electricity in any state", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b)","It does not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It does not conduct electricity in any state", false, "It does not conduct electricity in any state", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(a) Copper does not react with dilute HCl"], ["Copper does not react with dilute HCl","Copper reacts with dilute HCl to give hydrogen","Zinc does not react with dilute HCl","Iron reacts with water at room temperature"], "Copper does not react with dilute HCl", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(a) Copper does not react with dil HCl"], ["Copper does not react with dilute HCl","Copper reacts with dilute HCl to give hydrogen","Zinc does not react with dilute HCl","Iron reacts with water at room temperature"], "Copper does not react with dilute HCl", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(c) Zinc does not react with dilute HCl"], ["Copper does not react with dilute HCl","Copper reacts with dilute HCl to give hydrogen","Zinc does not react with dilute HCl","Iron reacts with water at room temperature"], "Zinc does not react with dilute HCl", false, "c", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b) The image formed is virtual, erect and diminished, no doubt"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b)","The image formed is virtual, erect and diminished.","not (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "The image formed is virtual, erect and diminished.", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","It does not conduct electricity in any state","because ionic bonds not free"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], "It does not conduct electricity in any state", false, "It does not conduct electricity in any state", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(A) Both A and R are true and R is the correct explanation of A."], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "Both A and R are true and R is the correct explanation of A.", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(A) Both Assertion and Reason are true and Reason is the correct explanation of Assertion"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(C) A is true but R is false"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "A is true but R is false.", false, "c", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(C) Assertion is true but Reason is false"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Assertion (A) is true but Reason (R) is false.", false, "c", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(A)"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "Both A and R are true and R is the correct explanation of A.", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(A)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(A)","Both A and R are true and R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(A) is true but (R) is false"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Assertion (A) is true but Reason (R) is false.", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(a) Both A and R are true and R is the correct explanation of A."], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "Both A and R are true and R is the correct explanation of A.", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["A) Both A and R are true and R is the correct explanation of A"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "Both A and R are true and R is the correct explanation of A.", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(D) A is false but R is true"], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "A is false but R is true.", false, "d", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b) Both A and R are true but R is not the correct explanation of A."], ["Both A and R are true and R is the correct explanation of A.","Both A and R are true but R is not the correct explanation of A.","A is true but R is false.","A is false but R is true."], "Both A and R are true but R is not the correct explanation of A.", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and inverted", false, "virtual and inverted", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","real and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "real and inverted", false, "real and inverted", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","Answer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and inverted", false, "virtual and inverted", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(c) The image formed is virtual, erect and enlarged","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","The image formed is virtual, erect and enlarged."], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and enlarged.", false, "The image formed is virtual, erect and enlarged.", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","The image formed is virtual erect and enlarged"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and enlarged.", true, "The image formed is virtual erect and enlarged", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b) 3 cm"], ["2 cm","3 cm","4 cm","5 cm"], "3 cm", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["B) real and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "real and inverted", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(c)","actually (b)"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "real and inverted", false, "b", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(c)","real and erect is wrong"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and inverted", false, "c", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(d)","real and erect"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "real and erect", false, "real and erect", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","Answer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "real and inverted", true, "virtual and inverted", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b)","Answer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and inverted", false, "virtual and inverted", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","Ans = virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "real and inverted", true, "virtual and inverted", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "real and inverted", true, "virtual and inverted", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b)","The image formed is virtual, erect and enlarged."], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and diminished.", true, "The image formed is virtual, erect and enlarged.", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b) The image formed is virtual,","Answer: The image formed is virtual, erect and enlarged."], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], "The image formed is virtual, erect and enlarged.", false, "The image formed is virtual, erect and enlarged.", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["1.","(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and inverted", false, "virtual and inverted", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(A) Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A)."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(A) Both A and R are true and R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", false, "", {"marksAwarded":0,"correct":false,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(a) Both A and R are true and R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).", false, "a", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":0,"resolved":true}],
  [["(b)\nvirtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and inverted", false, "virtual and inverted", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
  [["(b)","x = 2","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], "virtual and inverted", false, "virtual and inverted", {"marksAwarded":1,"correct":true,"resolved":true}, {"marksAwarded":1,"resolved":true}],
];

const PK_NEAR_COPY_IMPROVEMENTS = [
  '(b) It does not conduct electrcity in any state',
  "(b) It doesn't conduct electricity in any state",
  '(b) It does not conduct | electricity in any state',
  '(a) Copper does not react with dil HCl',
  '(C) Assertion is true but Reason is false',
  '(a) Both A and R are true and R is the correct explanation of A',
];

test('§MCQ-PICK-1.11 ★ re-review probes — every row: the pick, the clamp verdict, and trunk\'s mark except the intended near copies', () => {
  for (const [w, opts, answer, model, pick, verdict, trunk] of PK_REREVIEW) {
    const st = w.map((x) => ({ studentWork: x, status: 'correct', marksAwarded: 1 }));
    const label = w.join(' | ');
    assert.equal(O.extractOptionPick(w.map((x) => ({ studentWork: x })), opts).pick, pick, label);
    const r = O.clampObjectiveResult({ answer, options: opts }, st, 1, model === null ? undefined : model);
    assert.deepEqual(r, verdict, label);
    if (PK_NEAR_COPY_IMPROVEMENTS.includes(label)) {
      assert.deepEqual([r.marksAwarded, r.resolved, trunk.marksAwarded], [1, true, 0], 'near copy of the KEYED option, model false: trunk 0, now FULL — ' + label);
    } else {
      assert.deepEqual({ marksAwarded: r.marksAwarded, resolved: r.resolved }, trunk, 'trunk mark kept — ' + label);
    }
  }
});

test('§MCQ-PICK-1.12 ★ the HIGH itself through BOTH endpoints: "(b)" then a line that declares option c → as on trunk', async () => {
  const VE = ['virtual and erect', 'real and inverted', 'virtual and inverted', 'real and erect'];
  for (const tail of ['Answer: virtual and inverted', 'Ans = virtual and inverted', 'virtual and inverted']) {
    for (const r of await fbBoth(['(b)', tail], { options: VE, answer: VE[1], raw: { finalAnswerCorrect: true } })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, true], tail);
    for (const r of await fbBoth(['(b)', tail], { options: VE, answer: VE[2], raw: { finalAnswerCorrect: false } })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true], tail);
  }
  for (const r of await fbBoth(['1.', '(b)', 'virtual and inverted'], { options: VE, answer: VE[2], raw: { finalAnswerCorrect: false } })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  for (const r of await fbBoth(['(b)\nvirtual and inverted'], { options: VE, answer: VE[2], raw: { finalAnswerCorrect: false } })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [1, true]);
  for (const r of await fbBoth(['(b)', 'The image formed is virtual, erect and enlarged.'], { options: PK_MIRROR, answer: PK_MIRROR[1], raw: { finalAnswerCorrect: true } })) assert.deepEqual([r.marksAwarded, r.objectiveResolved], [0, true]);
});

/* ══ §MCQ-PICK-1 · THIRD REVIEW — NARROW SCOPE: TRUNK FIRST, A NEAR COPY ONLY WHERE TRUNK READS NOTHING ══
   The ONLY change vs trunk: where trunk finds NO declaration, a letter followed by a near copy of
   ITS OWN option reads as that letter. A contradiction gives exactly trunk's pick/resolution and
   only ADDS pickContradiction. Negations must agree both ways, and contractions (doesnt / doesn't /
   cannot / won't / does'nt …) read as "not". Rows: review-1567c probes p6 (every key × model
   verdict), p7, p8. Each row's mark equals TRUNK's, except rows where trunk read nothing and the
   near-copied letter is now read (asserted: trunk had no pick there). */
const PK_THIRD = [ // [lines, options, key index, model verdict, pick, {marks,resolved}, TRUNK {marks,resolved}, pickContradiction]
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, true, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, false, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, null, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, true, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, false, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, null, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)\nAnswer: virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 0, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 1, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, true, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, false, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 2, null, "virtual and inverted", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, true, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, false, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","virtual and inverted"], ["virtual and erect","real and inverted","virtual and inverted","real and erect"], 3, null, "virtual and inverted", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Ans:","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","(b)\nThe image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["~~(b) The image formed is virtual erect and diminishd~~","(c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["I think option b because the image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(a)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["The image formed is virtual erect and diminishd","(b)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) 10cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, true, "", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, false, "", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, null, "", {"marksAwarded":0,"resolved":false}, {"marksAwarded":0,"resolved":false}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, true, "", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, false, "", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, null, "", {"marksAwarded":0,"resolved":false}, {"marksAwarded":0,"resolved":false}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, true, "", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, false, "", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, null, "", {"marksAwarded":0,"resolved":false}, {"marksAwarded":0,"resolved":false}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, true, "", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, false, "", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b) 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, null, "", {"marksAwarded":0,"resolved":false}, {"marksAwarded":0,"resolved":false}, true],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","f = 15 cm"], ["5 cm","10 cm","15 cm","20 cm"], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, true, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, false, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, null, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","because ionic compounds do not conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesnt conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(B)","It does not conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, true, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, false, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, null, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(A) is true","(R) is false","(c)"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, true, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, false, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, null, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Both A and R are true and","R is the correct explanation of A"], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, true, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, false, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 0, null, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, true, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, false, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 1, null, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, true, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, false, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 2, null, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, true, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, false, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) Both A and R are true but","Assertion (A) is false but Reason (R) is true."], ["Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).","Both Assertion (A) and Reason (R) are true but Reason (R) is not the correct explanation of Assertion (A).","Assertion (A) is true but Reason (R) is false.","Assertion (A) is false but Reason (R) is true."], 3, null, "Assertion (A) is false but Reason (R) is true.", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 0, true, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 0, false, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 0, null, "a", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 1, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 1, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 1, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 2, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 2, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 2, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 3, true, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 3, false, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(a) Oxygenated blood flows from lungs to left atrium through pulmonary vein"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 3, null, "a", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 0, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 0, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 1, true, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 2, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 2, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 2, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 3, true, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 3, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","Oxygenated blood flow from lungs to left atrium through pulmonary veins"], ["Oxygenated blood flows from lungs to the left atrium through pulmonary vein","Deoxygenated blood flows from right ventricle to lungs through pulmonary artery","Oxygenated blood flows from left ventricle to aorta","Deoxygenated blood flows from vena cava to left atrium"], 3, null, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","Ans: (c)"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "", {"marksAwarded":0,"resolved":false}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "", {"marksAwarded":0,"resolved":false}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "", {"marksAwarded":0,"resolved":false}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) The image formed is virtual erect and diminishd","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "", {"marksAwarded":0,"resolved":false}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b) ✗","(c) The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "The image formed is virtual, erect and diminished", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "The image formed is virtual, erect and diminished", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "The image formed is virtual, erect and diminished", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b)","The image formed is virtual, erect and diminished"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "The image formed is virtual, erect and diminished", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, true, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, false, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 2, null, "c", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, true, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(c)","(b) The image formed is virtual,","erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 3, null, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","It doesn't conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","It doesn't conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b)","It cannot conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) It doesn't conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(a)","(b)","The image formed is virtual, erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["Ans: (a)","(b)","The image formed is virtual erect and enlargd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 0, false, "b", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","(c)","The image formed is virtual erect and diminishd"], ["The image formed is real, inverted and enlarged.","The image formed is virtual, erect and diminished.","The image formed is virtual, erect and enlarged.","The image formed is real, inverted and diminished."], 1, false, "c", {"marksAwarded":0,"resolved":true}, {"marksAwarded":0,"resolved":true}, true],
  [["(b)","It doesnt conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) It doesnt conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) It doesnt conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It doesn't conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) It doesn't conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) It doesn't conduct electricty in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It dosent conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) It dosent conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) It dosent conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","It does'nt conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) It does'nt conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) It does'nt conduct electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
  [["(b)","it doesnt conducts electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":1,"resolved":true}, false],
  [["(b) it doesnt conducts electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, null, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":false}, false],
  [["(b) it doesnt conducts electricity in any state"], ["It conducts electricity in molten state","It does not conduct electricity in any state","It conducts electricity only in solid state","It does not dissolve in water"], 1, false, "b", {"marksAwarded":1,"resolved":true}, {"marksAwarded":0,"resolved":true}, false],
];

test('§MCQ-PICK-1.13 ★ third-review probes — every mark equals trunk unless trunk read NO pick and a near copy of the letter\'s own option is now read', () => {
  const letters = 'abcdefgh';
  let moved = 0;
  for (const [w, opts, k, model, pick, mine, trunk, contra] of PK_THIRD) {
    const st = () => w.map((x) => ({ studentWork: x, status: 'correct' }));
    const label = w.join(' | ') + ' key=' + letters[k] + ' model=' + model;
    assert.equal(O.extractOptionPick(st(), opts).pick, pick, label);
    const r = O.clampObjectiveResult({ answer: opts[k], options: opts }, st(), 1, model === null ? undefined : model);
    assert.deepEqual({ marksAwarded: r.marksAwarded, resolved: r.resolved }, mine, label);
    assert.equal(Boolean(r.pickContradiction), contra, 'flag ' + label);
    if (mine.marksAwarded !== trunk.marksAwarded || mine.resolved !== trunk.resolved) {
      moved += 1;
      // the ONLY allowed movement: trunk had no declaration, and the read pick is a single letter
      assert.match(pick, /^[a-h]$/, 'moved row must read a letter: ' + label);
      const head = w.find((x) => /^\s*\(?\s*[a-hA-H]\s*\)/.test(x));
      assert.ok(head, label);
    }
  }
  assert.ok(moved > 0);
});

test('§MCQ-PICK-1.14 ★ MED negation: "(b)" + "It doesnt conduct …" reads b exactly like the apostrophe spelling; a dropped "not" is never a near copy', () => {
  const SCI = ['It conducts electricity in molten state', 'It does not conduct electricity in any state', 'It conducts electricity only in solid state', 'It does not dissolve in water'];
  for (const t of ["It doesnt conduct electricity in any state", "It doesn't conduct electricity in any state", "It doesn\u2019t conduct electricity in any state", "It does'nt conduct electricity in any state", 'It cannot conduct electricity in any state'.replace('cannot', 'does not')]) {
    assert.equal(PK([`(b) ${t}`], SCI).pick, 'b', t);
    assert.equal(O.optionMatchingText(t, SCI), 1, t);
  }
  assert.equal(PK(['(b) It conduct electricity in any state'], SCI).pick, '', '"not" dropped: no near copy of b');
  assert.equal(PK(['(a) It does not conduct electricity in molten state'], SCI).pick, '', 'an extra "not": no near copy of a');
});

/* ── GRADER-QUALITY-1 (5 Nov 2026) — deterministic guards, unit level ─────────────────────────────────
   The per-surface proofs are in rulings.surfaces.suite.cjs (§ GRADER-QUALITY-1). Here: the guard's own
   contract (it NEVER moves a mark), the objective invariant, D248 ruling 1, and verify.cjs's new skip. */
const { omissionsInAttemptedWork } = require('./postprocess.cjs');

test('§GQ.1 D3 ★ the WS-M-MIX-02 Q21 quote: a two-column check joined into one row from a PHOTO is not charged — hyphen and Unicode minus', () => {
  for (const t of ['2 = 2 −24 = −24', '2 = 2 -24 = -24', '-4 + 6 = 2 6 x -4 = -24\n2 = 2 -24 = -24', '−4 + 6 = 2   6 × −4 = −24\n2 = 2 −24 = −24\nHence verified']) {
    assert.deepEqual(falseEqualities(t, { quoted: true }), [], t);
  }
  // CONTROLS — the check is otherwise unchanged:
  assert.equal(falseEqualities('2 = 2 − 24', { quoted: true }).length, 1, 'a SPACED minus is a real subtraction and is charged');
  assert.equal(falseEqualities('5 - 3 = 3', { quoted: true }).length, 1);
  assert.equal(falseEqualities('1232/308 = 8', { quoted: true }).length, 1, 'GS-M12-a still charged');
  assert.equal(falseEqualities('50 − 16 = 36', { quoted: true }).length, 1, 'CP02-Q08 still charged');
  assert.deepEqual(falseEqualities('96 = 2^5 x 3 404 = 2^2 x 101', { quoted: true }), [], 'guard (1) unchanged');
  // review round 1, item 10: the joined line is SPLIT, not skipped — each column is still checked on its own
  assert.deepEqual(falseEqualities('2 = 2 –24 = –24', { quoted: true }), [], 'en dash');
  assert.deepEqual(falseEqualities('3 + 4 = 8 −2 = −2', { quoted: true }).map((e) => [e.left, e.right]), [['3 + 4', '8']], 'a false FIRST column is still charged');
  assert.deepEqual(falseEqualities('3 + 4 = 8 -2 = -2', { quoted: true }).map((e) => [e.left, e.right]), [['3 + 4', '8']]);
  // a TYPED answer is the student's own words: a glued sign there is charged, as before
  assert.equal(falseEqualities('2 = 2 -24', { quoted: true, source: '2 = 2 -24' }).length, 1, 'typed source: charged');
});

test('§GQ.2 D3 ★ ACCEPTED COST (coordinator, 5 Nov): a real slip quoted from a photo with a GLUED sign ("5 -3 = 3") is no longer charged by the arithmetic check', () => {
  // On trunk this was charged ½ ("5 -3 is not 3"). The skip can only REMOVE a charge (guards (1)–(2) above it
  // take the same side): an OCR quote that glues a sign to a number after a space is read as a joined line.
  assert.deepEqual(falseEqualities('5 -3 = 3', { quoted: true }), []);
  assert.deepEqual(falseEqualities('x = 5 −3 = 3', { quoted: true }), []);
  // …while the same slip spaced, or typed, is still charged
  assert.equal(falseEqualities('5 − 3 = 3', { quoted: true }).length, 1);
  assert.equal(falseEqualities('5 -3 = 3', { quoted: true, source: '5 -3 = 3' }).length, 1);
});

test('§GQ.3 D1 ★ the guard NEVER moves a mark: over an enumeration of step shapes, only status and mistakeType can differ', () => {
  const statuses = ['correct', 'partial', 'incorrect', 'missing', 'unattempted', 'withdrawn'];
  const types = [null, 'presentation', 'calculation', 'conceptual'];
  const works = ['', 'x = 4', "Don't know"];
  const descs = ['Step', 'Reason for equal tangents'];
  const parts = [null, '(i)', '(ii)'];
  let n = 0, changed = 0;
  for (const a of statuses) for (const b of statuses) for (const ta of types) for (const w of works) for (const d of descs) for (const p of parts) for (const total of [1, 2, 4]) {
    const mk = (status, type, i) => ({ description: i === 1 ? d : 'Step', studentWork: status === 'unattempted' ? (i === 1 ? w : '') : 'x = 4', status, part: i === 0 ? p : null,
      _available: 1, marksAwarded: status === 'correct' ? 1 : status === 'partial' ? 0.5 : 0, marksDeducted: status === 'correct' ? 0 : status === 'partial' ? 0.5 : 1, mistakeType: type, teacherAnnotation: 'a' });
    const steps = [mk(a, ta, 0), mk(b, null, 1), mk('correct', null, 2)];
    const before = JSON.parse(JSON.stringify(steps));
    omissionsInAttemptedWork(steps, { q: { questionText: 'Find the value of x, y and z from the data given.' }, totalMarks: total });
    steps.forEach((s, i) => {
      for (const k of Object.keys(before[i])) if (k !== 'status' && k !== 'mistakeType') assert.deepEqual(s[k], before[i][k], k + ' moved');
      if (s.status !== before[i].status) {
        changed += 1;
        assert.deepEqual([before[i].status, s.status], ['unattempted', 'missing'], 'the only status move');
        assert.equal(s.mistakeType, 'presentation', 'a flip is ALWAYS typed exam technique — never an untyped missing (review item 7)');
      }
    });
    n += 1;
  }
  assert.ok(n > 5000 && changed > 0, n + ' shapes, ' + changed + ' retyped');
});

test('§GQ.4 D1 OBJECTIVE INVARIANT: an MCQ with an "unattempted" working step is untouched — 0 or full on the option alone, no step retyped', async () => {
  for (const [pick, expected] of [['Parallel', 1], ['Skew', 0]]) {
    const r = (await harness({ replies: [REPLY(R(1, [
      S({ description: 'Selected option', studentWork: pick, status: expected ? 'correct' : 'incorrect', marksAwarded: expected, marksDeducted: 1 - expected }),
      S({ description: 'Reason for the option', studentWork: '', status: 'unattempted', marksAwarded: 0, marksDeducted: 0, mistakeType: null }),
    ], { finalAnswerCorrect: Boolean(expected) }))] }).sheet(sheet([LETTER_MCQ({ textAnswer: pick })], { acceptsV2: true }))).body.results[0];
    assert.equal(r.objective, true);
    assert.equal(r.marksAwarded, expected, pick);
    assert.ok(!r.annotatedSteps.some((s) => s.status === 'missing' || s.mistakeType === 'presentation'), pick + ': D1 never reaches an objective question');
  }
});

test('§GQ.5 D1 review item 7: beside a real error the omission is NOT flipped — it stays "unattempted" with trunk\'s ledger (never an untyped "missing", which the client shows as Not attempted AND counts as a new MI entry)', async () => {
  const run = async (steps) => (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: false }))] })
    .sheet(sheet([sq(1, { marks: 3, questionText: 'Find the value of x and give a reason for it.', finalAnswer: null })], { acceptsV2: true }))).body.results[0];
  const slip = S({ description: 'Solves', studentWork: '2x = 9, x = 4', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation' });
  const ok = S({ description: 'Substitutes', studentWork: 'x + 1 = 5', status: 'correct', marksAwarded: 1, marksDeducted: 0 });
  const omitted = S({ description: 'Reason for the value of x', studentWork: '', status: 'unattempted', marksAwarded: 0, marksDeducted: 1, mistakeType: null });
  for (const order of [[ok, slip, omitted], [slip, ok, omitted]]) {
    const r = await run(order);
    assert.deepEqual([r.annotatedSteps[2].status, r.annotatedSteps[2].mistakeType], ['unattempted', null]);
    assert.equal(r.marksAwarded, 1);
    assert.deepEqual(r.marksLostByType, { ...grading.zeroLost(), calculation: 1, unattempted: 1 });
  }
});

test('§GQ.6 D1 ADVERSARIAL: the model fights the rule — "unattempted" for an omitted middle step, even with a TYPE — the guard still decides; a whole-question blank stays Not attempted', async () => {
  const run = async (steps, marks = 2, qt = 'Find the week n in which the balance first falls below Rs 1000.') => (await harness({ replies: [REPLY(R(1, steps, { finalAnswerCorrect: true }))] })
    .sheet(sheet([sq(1, { marks, questionText: qt, finalAnswer: null })], { acceptsV2: true }))).body.results[0];
  const first = S({ description: 'a and d', studentWork: 'a = 4500, d = -350', status: 'correct', marksAwarded: 0.5, marksDeducted: 0 });
  const last = S({ description: 'Final week', studentWork: 'n = 12', status: 'correct', marksAwarded: 0.5, marksDeducted: 0 });
  const mid = S({ description: 'Solving for n', studentWork: '', status: 'unattempted', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual' });
  const r = await run([first, mid, last]);
  assert.equal(r.marksAwarded, 1);
  assert.deepEqual([r.annotatedSteps[1].status, r.annotatedSteps[1].mistakeType], ['missing', 'presentation'], 'a gap in the working; the model\'s type is replaced');
  // every step blank → the question is Not attempted (D29 / FU-GRADER-UNATTEMPTED-SINGLE-CHARGED), untouched
  const blank = await run([S({ studentWork: '', status: 'unattempted', marksAwarded: 0, marksDeducted: 2 })]);
  assert.equal(blank.marksAwarded, 0);
  assert.ok(blank.annotatedSteps.every((s) => s.status === 'unattempted'));
  // sub-part markers in the question and no step labels → left alone (cannot tell a part from a step)
  const marked = await run([first, mid, last], 2, 'For the AP 4500, 4150, … (i) Write a and d. (ii) Find the week.');
  assert.equal(marked.annotatedSteps[1].status, 'unattempted');
  // the last step, no justification word, nothing after it → a separately asked deliverable: left alone
  const tail = await run([first, last, S({ description: 'Second ratio', studentWork: '', status: 'unattempted', marksAwarded: 0, marksDeducted: 1 })], 2);
  assert.equal(tail.annotatedSteps[2].status, 'unattempted');
  // the FIRST step, answered work only after it → a skipped first deliverable: left alone (review item 1)
  const head = await run([S({ description: 'Gas evolved', studentWork: '', status: 'unattempted', marksAwarded: 0, marksDeducted: 1 }), last], 2, 'Name the gas evolved and the type of reaction when zinc reacts with dilute sulphuric acid.');
  assert.equal(head.annotatedSteps[0].status, 'unattempted');
  // a justification FIRST, its answer after it → still no attempted work before it: left alone
  const why = await run([S({ description: 'Reason for the value', studentWork: '', status: 'unattempted', marksAwarded: 0, marksDeducted: 1 }), last], 2);
  assert.equal(why.annotatedSteps[0].status, 'unattempted');
});

test('§GQ.7 D3 review item 9: the column split reaches ONLY the model\'s quote of a photographed answer — never the model\'s own corrected working, which is read exactly as on trunk (and still nulled when false)', async () => {
  assert.equal(falseEqualities('2 = 2 -24 = -24').length, 2, 'unquoted text: as trunk');
  assert.equal(falseEqualities('3 + 4 = 8 −2 = −2').length, 2, 'unquoted text: as trunk');
  // through the handler: a photo answer whose step carries a FALSE corrected working of the glued shape — trunk drops it
  const r = (await harness({ replies: [REPLY(R(1, [
    S({ description: 'Finds the zeroes', studentWork: 'x = 6, x = −4', marksAwarded: 2 }),
    S({ description: 'Verifies', studentWork: 'Sum = 6 + (−4) = 3', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation', correctedWorking: '2 = 2 -24 = -24' }),
  ]))] }).sheet(sheet([sq(1, { marks: 3, textAnswer: undefined, finalAnswer: null })], { uploads: [{ qNumber: 1, ...PHOTO }], acceptsV2: true }))).body.results[0];
  assert.equal(r.annotatedSteps[1].correctedWorking, null, 'a corrected working that is false as written is never shown to the student');
});

test('§GQ.8 (B) eval gate: knowlViolations accepts ONLY the knowledge-evidence change, and truth.cjs C05 exempts ONLY the step-level fourth state (narrow legacy variant)', () => {
  const { knowlViolations } = require('../eval/golden/lib/rebaselineClasses.cjs');
  const { consistencyFailures } = require('../eval/golden/lib/truth.cjs');
  const body = { results: [{ qNumber: 1, marksAwarded: 1.5, totalMarks: 2, annotatedSteps: [{ studentWork: 'x = 1', status: 'correct' }, { description: 'Verification', studentWork: '', status: 'unattempted', mistakeType: null }] }] };
  const ok = [
    [['results', 0, 'annotatedSteps', 1, 'status'], 'missing', 'unattempted'],
    [['results', 0, 'annotatedSteps', 1, 'mistakeType'], 'presentation', null],
    [['results', 0, 'mistakeSummary', 'presentation'], 1, 0],
    [['results', 0, 'marksLostByType', 'presentation'], 0.5, 0],
    [['results', 0, 'marksLostByType', 'unattempted'], 0, 0.5],
  ];
  assert.deepEqual(knowlViolations(ok, body), []);
  assert.deepEqual(knowlViolations(ok.slice(1, 3), body), [], 'the legacy shape: type only');
  assert.notDeepEqual(knowlViolations([...ok, [['results', 0, 'marksAwarded'], 1.5, 2]], body), [], 'a MARK change is refused');
  assert.notDeepEqual(knowlViolations([[['results', 0, 'annotatedSteps', 1, 'mistakeType'], 'presentation', 'conceptual'], [['results', 0, 'mistakeSummary', 'presentation'], 1, 0]], body), [], 'never upgraded to another type');
  const written = JSON.parse(JSON.stringify(body)); written.results[0].annotatedSteps[1].studentWork = 'LHS = RHS';
  assert.notDeepEqual(knowlViolations(ok, written), [], 'a step that is not blank is refused');
  // C05 — every lost mark has a type — except the step-level fourth state
  const res = (st) => ({ totalMarks: 2, marksAwarded: 1.5, objective: false, mistakeSummary: {}, annotatedSteps: [{ status: 'correct', marksAwarded: 1.5, marksDeducted: 0, mistakeType: null, studentWork: 'x = 1' }, { marksAwarded: 0, marksDeducted: 0.5, mistakeType: null, ...st }] });
  const c05 = (r, v2) => consistencyFailures(r, { v2 }).some((f) => f.id === 'C05-every-lost-mark-has-a-type');
  assert.equal(c05(res({ status: 'unattempted', description: 'Verification of the values', studentWork: '' }), true), false, 'v2 step-level unattempted blank reason/verification: exempt');
  // delta review item 5: the v2 half is as narrow as the legacy half
  assert.equal(c05(res({ status: 'unattempted', description: 'Answer', studentWork: '' }), true), true, 'CONTROL: any other step-level unattempted still fails C05');
  assert.equal(c05(res({ status: 'missing', description: 'Verification of values', studentWork: '' }), false), false, 'legacy: a blank untyped verification "missing" step is the same state');
  assert.equal(c05(res({ status: 'missing', description: 'Solving for y', studentWork: '' }), false), true, 'CONTROL: any other blank untyped missing step still fails C05 (narrow variant)');
  assert.equal(c05(res({ status: 'missing', description: 'Verification of values', studentWork: '' }), true), true, 'CONTROL: in v2 an untyped "missing" step still fails C05');
  assert.equal(c05(res({ status: 'incorrect', description: 'Verification', studentWork: 'LHS = 6' }), false), true, 'CONTROL: an untyped wrong step still fails C05');
});

test('§GQ.9 D3 delta review item 1: on a photo quote a line is charged only when BOTH readings (trunk\'s and the glued-sign split) find it false — correct glued-minus chains are never charged', () => {
  for (const t of ['D = 7² − 4 × 3 × 2 = 49 −24 = 25', 'x = (12 + 4)/2 = 16 −8 = 8', '2 × 3 = 7 -1 = 6', 'D = 7² − 4 × 3 × 2 = 49 –24 = 25']) {
    assert.deepEqual(falseEqualities(t, { quoted: true }), [], t);
  }
  // still charged (false both ways), reported in the split reading's words
  assert.deepEqual(falseEqualities('3 + 4 = 8 −2 = −2', { quoted: true }).map((e) => [e.left, e.right]), [['3 + 4', '8']]);
  assert.deepEqual(falseEqualities('2 = 2 −24 = −24', { quoted: true }), [], 'Q21');
  assert.deepEqual(falseEqualities('5 -3 = 3', { quoted: true }), [], 'the accepted cost, unchanged');
  // CONTROL: unquoted text and typed source read exactly as on trunk
  assert.equal(falseEqualities('D = 7² − 4 × 3 × 2 = 49 −24 = 25').length, 0);
  assert.equal(falseEqualities('2 = 2 -24 = -24').length, 2);
});

/* ── GRADER-CREDIT-1 (owner ruling B, 5 Nov 2026): equal final answers in another form ─────────────────── */
const { equivalentFinalValue } = require('./verify.cjs');
const { restoreEquivalentFinalAnswer, FORM_DEMANDED, normaliseQuestionResult: nqr } = require('./postprocess.cjs');

test('§GC1.1 equivalentFinalValue tells the readings apart: equal forms are equivalent; a wrong value, a missing unit or two values are not', () => {
  const eq = (a, b) => equivalentFinalValue(a, b);
  // CBSE model answer books (cbse.gov.in 2025): 45/48 for 15/16 (30/6/2 Q22), 4.5 A for 4.54 A (31/1/3 Q37(b))
  assert.equal(eq('P = 90/96 = 45/48', '15/16'), 'equivalent');
  assert.equal(eq('I = 4.5 A', 'I = 4.54 A'), 'equivalent');
  assert.equal(eq('0.9375', '15/16'), 'equivalent', 'an exact decimal');
  assert.equal(eq('0.94', '15/16'), 'equivalent', 'rounded to the places written');
  assert.equal(eq('2√3', '√12'), 'equivalent', 'an equal surd');
  assert.equal(eq('Rs 650', '₹ 650'), 'equivalent');
  // NOT equivalent
  assert.equal(eq('5 A', '4.54 A'), 'different', 'a coarser value outside the rounding');
  assert.equal(eq('3.1', '3.14'), 'different', 'within ½ of the last place written, but more than 1% of the key');
  assert.equal(eq('4', '4.4'), 'different', 'an integer is exact: 4 is never 4.4');
  assert.equal(eq('44/48', '15/16'), 'different', 'two exact forms must be EQUAL');
  assert.equal(eq('−4', '4'), 'different', 'the sign counts');
  // SKIP — the guard never acts on these
  assert.equal(eq('4.5', '4.54 A'), 'skip', 'the key has a unit the answer lacks: the unit rule is separate');
  assert.equal(eq('4.5 V', '4.54 A'), 'skip', 'different units');
  assert.equal(eq('x = 4', 'x = 4, −4'), 'skip', 'two values: shared credit is the prompt\'s job');
  assert.equal(eq('x = ±4', '4'), 'skip');
  assert.equal(eq('3m', '3 m'), 'skip', 'a letter glued to a number is a variable, not a unit');
  assert.equal(eq('Hence proved', '5 − 2√3 is irrational'), 'skip');
});

test('§GC1.2 FORM_DEMANDED: an explicit demand for a form or a precision is recognised; a plain "find" is not', () => {
  for (const t of ['Simplify 45/48.', 'Give your answer in its lowest terms.', 'in the simplest form', 'correct to two decimal places', 'correct up to 3 significant figures', 'to 2 d.p.', 'to the nearest metre',
    'Leave your answer in terms of π.', 'Express 0.375 as a fraction.', 'Give the answer as a decimal.', 'Rationalise the denominator of 1/√5.']) assert.ok(FORM_DEMANDED.test(t), t);
  for (const t of ['Find the probability that the number is a 2-digit number.', 'Find the current drawn by the iron.', 'Find the roots of x² − 16 = 0.', 'Prove that √5 is irrational.']) assert.ok(!FORM_DEMANDED.test(t), t);
});

const gcQ = (over = {}) => ({ qNumber: 1, marks: 2, questionText: 'An electric iron of power rating 1 kW is operated on the 220 V mains. Find the current drawn by the iron.', finalAnswer: 'I = 4.54 A', ...over });
const gcRaw = (last, over = {}) => ({ addressesQuestion: 'yes', finalAnswerCorrect: false, teacherNote: 'Note.', annotatedSteps: [
  { description: 'Relation', studentWork: 'P = VI ⇒ I = P/V', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
  { description: 'Current', studentWork: 'I = 1000/220 = 4.5 A', status: 'incorrect', marksAvailable: 1, marksAwarded: 0, marksDeducted: 1, teacherAnnotation: '× 1000/220 = 4.54 A.', mistakeType: 'calculation', ...last },
], ...over });

test('§GC1.3 the guard gives back an equal final answer — and only that (never lowers, never acts beside a unit, a format loss, a concept, a departure, an arithmetic flag)', () => {
  assert.equal(nqr(gcQ(), gcRaw({ teacherAnnotation: '× Round correctly: 4.54 A.' }), { acceptsV2: true }).marksAwarded, 2, '4.5 A for 4.54 A, a rounding complaint: full');
  assert.equal(nqr(gcQ(), gcRaw({}), { acceptsV2: true }).marksAwarded, 1, 'a VALUE complaint ("× 1000/220 = 4.54 A.") is the prompt\'s business, not the guard\'s');
  assert.equal(nqr(gcQ({ finalAnswer: null }), gcRaw({}), { acceptsV2: true }).marksAwarded, 1, 'no key: the model decides (trunk)');
  assert.equal(nqr(gcQ(), gcRaw({ studentWork: 'I = 1000/220 = 4.0 A' }), { acceptsV2: true }).marksAwarded, 1, 'a wrong value stays wrong');
  assert.equal(nqr(gcQ(), gcRaw({ studentWork: 'I = 1000/220 = 4.5' }), { acceptsV2: true }).marksAwarded, 1, 'no unit: the guard does not act');
  assert.equal(nqr(gcQ(), gcRaw({ mistakeType: 'presentation', teacherAnnotation: '× write the unit (A) with your final answer.' }), { acceptsV2: true }).marksAwarded, 1, 'a unit loss is not given back');
  assert.equal(nqr(gcQ(), gcRaw({ mistakeType: 'conceptual' }), { acceptsV2: true }).marksAwarded, 1, 'a concept loss is not given back');
  assert.equal(nqr(gcQ(), gcRaw({ studentWork: 'I = 1000/220\n= 4.5 A' }), { acceptsV2: true }).marksAwarded, 1, 'a multi-line calculation step: the loss may be elsewhere in it');
  assert.equal(nqr(gcQ(), gcRaw({}, { studentFinalAnswer: 'I = 5 A' }), { acceptsV2: true }).marksAwarded, 1, 'the quoted final answer must agree too');
  assert.equal(nqr(gcQ({ questionText: 'Find the current drawn, correct to two decimal places.' }), gcRaw({}), { acceptsV2: true }).marksAwarded, 1, 'a stated precision is enforced');
  const dep = gcRaw({});
  dep.annotatedSteps[0] = { ...dep.annotatedSteps[0], isDeparture: true, departureKind: 'invalid-method', status: 'incorrect', marksAwarded: 0, mistakeType: 'conceptual' };
  assert.equal(nqr(gcQ(), dep, { acceptsV2: true }).marksAwarded, 0, 'under a departure nothing is given back');
  const flagged = gcRaw({});
  flagged.annotatedSteps[0] = { ...flagged.annotatedSteps[0], studentWork: '1232/308 = 8' };
  assert.equal(nqr(gcQ(), flagged, { acceptsV2: true }).marksAwarded, 0.5, 'an arithmetic flag in the question blocks the guard');
  // NEVER LOWERS: a model that gave full marks to a DIFFERENT value is untouched by this guard (C4.2 decides, as on trunk)
  const full = gcRaw({ status: 'correct', marksAwarded: 1, marksDeducted: 0, mistakeType: null, teacherAnnotation: '✓' }, { finalAnswerCorrect: true });
  const trunkLike = nqr(gcQ({ finalAnswer: null }), JSON.parse(JSON.stringify(full)), { acceptsV2: true }).marksAwarded;
  assert.equal(nqr(gcQ(), full, { acceptsV2: true }).marksAwarded, trunkLike);
});

test('§GC1.4 the "final answer wrong" verdict alone is overruled only on a question WITHOUT parts', () => {
  const steps = [{ description: 'a', studentWork: 'x = 1', status: 'correct', _available: 1, marksAwarded: 1, marksDeducted: 0, mistakeType: null, teacherAnnotation: '✓', part: null },
    { description: 'b', studentWork: 'P = 90/96 = 45/48', status: 'correct', _available: 1, marksAwarded: 1, marksDeducted: 0, mistakeType: null, teacherAnnotation: '✓', part: null }];
  const args = { q: { finalAnswer: '15/16', questionText: 'Find P.' }, raw: {}, zeroedBy: new Map(), finalAnswerCorrect: false };
  assert.deepEqual(restoreEquivalentFinalAnswer(JSON.parse(JSON.stringify(steps)), args), { index: 1, stepRestored: false });
  const parts = steps.map((s, i) => ({ ...s, part: i ? '(ii)' : '(i)' }));
  assert.equal(restoreEquivalentFinalAnswer(parts, args), null);
  assert.equal(nqr({ qNumber: 1, marks: 2, questionText: 'Find P.', finalAnswer: '15/16' }, { addressesQuestion: 'yes', finalAnswerCorrect: false, annotatedSteps: steps.map((s) => ({ ...s, marksAvailable: 1 })) }, { acceptsV2: true }).marksAwarded, 2,
    'on trunk the model\'s verdict alone capped this at 1.5');
});

/* ── GRADER-CREDIT-1 review round 1 (#1583, coordinator 5 Nov): the reviewer's adversarial set ─────────── */
test('§GC1.5 ★ BLOCKING 1+2 — a wrong substitution, a rejected-root ½ and a presentation loss are NEVER given back; the right forms still are', () => {
  const run = (studentWork, last = {}, q = {}) => nqr(gcQ(q), gcRaw({ studentWork, ...last }), { acceptsV2: true }).marksAwarded;
  // (1) the working must give the key's value — only the final number's FORM / ROUNDING may differ
  assert.equal(run('I = 900/200 = 4.5 A', { mistakeType: 'silly', teacherAnnotation: '× You used 900 W; 1000/220 = 4.54 A.' }), 1, '900 W substituted: stays');
  assert.equal(run('I = 1000/222 = 4.5 A', { teacherAnnotation: '× Round correctly: 4.54 A.' }), 1, '222 V substituted: stays even with a rounding complaint');
  assert.equal(run('I = 4.5 A', { teacherAnnotation: '× 4.54 A.' }), 1, 'no working on the line: not evaluable here, stays');
  assert.equal(run('I = 1000/220 = 4.5 A', { teacherAnnotation: '× Round correctly: 4.54 A.' }), 2, 'CONTROL: the right working, rounded: given back');
  // (2) a word problem's "state which root is rejected" ½ — and ANY presentation-typed loss — stays
  const wp = { qNumber: 1, marks: 3, questionText: 'The product of two consecutive natural numbers is 72. Find the smaller number N.', finalAnswer: '8' };
  const wpRaw = (ann, type) => ({ addressesQuestion: 'yes', finalAnswerCorrect: false, annotatedSteps: [
    { description: 'Equation', studentWork: 'N(N + 1) = 72 ⇒ N² + N − 72 = 0 ⇒ (N + 9)(N − 8) = 0', status: 'correct', marksAvailable: 2, marksAwarded: 2, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
    { description: 'Answer', studentWork: 'N = 8', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: ann, mistakeType: type }] });
  for (const [ann, type] of [['½ Say why N = −9 is rejected.', 'presentation'], ['½ You did not state which root fits.', 'presentation'], ['½ You did not state which root fits.', 'calculation'], ['½ Reject −9: N must be a natural number.', null]]) {
    assert.equal(nqr(wp, wpRaw(ann, type), { acceptsV2: true }).marksAwarded, 2.5, ann + ' / ' + type);
  }
  // a presentation-typed "simplify" loss is the PROMPT's business (EQUIVALENT ANSWERS), never this guard's
  // delta review: a METHOD complaint carrying digits is never a form complaint
  const sq = { qNumber: 1, marks: 2, questionText: 'The area of a square is 16 cm². Find its side x.', finalAnswer: 'x = 4 cm' };
  const sqRaw = (work, ann) => ({ addressesQuestion: 'yes', finalAnswerCorrect: false, annotatedSteps: [
    { description: 'Area relation', studentWork: 'x² = 16', status: 'correct', marksAvailable: 1, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
    { description: 'Side', studentWork: work, status: 'incorrect', marksAvailable: 1, marksAwarded: 0, marksDeducted: 1, teacherAnnotation: ann, mistakeType: 'calculation' }] });
  assert.equal(nqr(sq, sqRaw('x = 16/4 = 4 cm', '× side = √16 = 4 cm, not 16/4'), { acceptsV2: true }).marksAwarded, 1, '16/4: a wrong method, stays');
  const sq2 = { qNumber: 1, marks: 2, questionText: 'Solve x² = 4 for the positive root.', finalAnswer: 'x = 2' };
  assert.equal(nqr(sq2, sqRaw('x = 4/2 = 2', '× x = √4 = 2, not 4/2.'), { acceptsV2: true }).marksAwarded, 1, 'x² = 4 → x = 4/2 = 2: stays');
  const pres = nqr({ qNumber: 1, marks: 1, questionText: 'Find the probability that the card is a 2-digit number.', finalAnswer: '15/16' }, { addressesQuestion: 'yes', finalAnswerCorrect: false, annotatedSteps: [
    { description: 'Counts', studentWork: 'Total = 96, favourable = 90', status: 'correct', marksAvailable: 0.5, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: '✓', mistakeType: null },
    { description: 'Probability', studentWork: 'P = 90/96 = 45/48', status: 'incorrect', marksAvailable: 0.5, marksAwarded: 0, marksDeducted: 0.5, teacherAnnotation: '× Simplify the fraction fully: 15/16.', mistakeType: 'presentation' }] }, { acceptsV2: true });
  // GRADER-HALFMARK-1 R1 (owner ruling 9 Dec 2026): a WHOLE 1-mark question is 0 or 1 — the verdict says wrong, so 0 (the
  // presentation loss is still never given back); trunk's ½ under GRADER_HALFMARK_1M_DISABLED=1.
  assert.equal(pres.marksAwarded, process.env.GRADER_HALFMARK_1M_DISABLED === '1' ? 0.5 : 0);
});

test('§GC1.6 ★ BLOCKING 3 — FORM_DEMANDED recognises every way a form or a precision is demanded', () => {
  for (const t of ['Find x, rounding off to two places of decimal.', 'Give the answer up to 2 decimals.', 'Give it to one decimal.', 'Write the answer in fractional form.', 'Write it in decimal form.',
    'Give the ratio in the reduced form.', 'Write the number in standard form.', 'correct to 3 significant figures', 'to the nearest whole number', 'to the nearest tenth', 'to the nearest hundredth',
    'Write the answer in simplest form.', 'Leave it in surd form.', 'in terms of π', 'Round off to the nearest integer.', 'Find it approximately to 2 places.', 'Give it to two places.']) assert.ok(FORM_DEMANDED.test(t), t);
  for (const t of ['Find the probability that the number is a 2-digit number.', 'Find the current drawn by the iron.', 'Find the height of the tower.']) assert.ok(!FORM_DEMANDED.test(t), t);
});

test('§GC1.7 SHOULD-FIX 4+5 and the owner calls — multi-line keys and another variable are never one value; 0.14 for 5/36 and 10√3 = 17.3 m are', () => {
  const eqW = (a, b) => equivalentFinalValue(a, b, { requireWorking: true });
  assert.equal(equivalentFinalValue('x = −4', 'x = 4\nx = −4'), 'skip', 'a two-line key is two values');
  assert.equal(equivalentFinalValue('y = 2', 'x = 2'), 'skip', 'another variable');
  assert.equal(equivalentFinalValue('x = 2', 'x = 2'), 'equivalent');
  assert.equal(eqW('P = 5/36 = 0.14', '5/36'), 'equivalent', 'owner call: 0.14 for 5/36 when no precision is demanded');
  assert.equal(eqW('h = 10√3 = 17.3 m', 'h = 17.3 m'), 'equivalent', 'owner call: 10√3 m for 17.3 m');
  assert.equal(eqW('P = 5/36 = 0.13', '5/36'), 'different');
  // safe direction, by owner call: a mixed number and 22/7 vs π may stay "different"/"skip"
  assert.notEqual(eqW('A = 22/7 × 49 = 154', '49π'), 'equivalent');
});

test('§GC1.8 SHOULD-FIX 6+7 — the 1-mark split is for NON-objective items only (objective stays 0/full); answer-only separable values share the final-answer mark', () => {
  // GRADER-HALFMARK-1 R1 (owner ruling 9 Dec 2026): a WHOLE 1-mark question is 0 or 1 — DETERMINISTIC (postprocess). After
  // the latency A/B the rulebook keeps trunk's SEPARATE VALUES / FINAL ANSWER wording and adds ONE clause (a right value
  // lacking only its unit is correct), so the model is not asked to reconcile "never ½" with UNITS' "½".
  const p = require('./prompt.cjs').rulesText({ transport: 'typedOnly', hasAnyTyped: true, anyScheme: false, subjectMode: 'maths' });
  assert.ok(p.includes('INCLUDING a 1-mark item or a 1-mark part of a case study that asks for two separable values') && p.includes('NEVER an OBJECTIVE item'), 'SEPARATE VALUES');
  assert.ok(p.includes('EXCEPT a NON-objective 1-mark item or part that asks for TWO OR MORE SEPARABLE values') && p.includes('an OBJECTIVE item — MCQ, Assertion-Reason, or a 1-mark item with printed options — NEVER does'), 'FINAL ANSWER');
  if (process.env.GRADER_HALFMARK_1M_DISABLED !== '1') assert.ok(p.includes('a right value that lacks only its unit IS correct here'), 'the R1 clause');
  assert.ok(p.includes('separable values in the FINAL ANSWER share the final-answer mark EVEN WITHOUT WORKING') && p.includes('"x = 4, 5" where the roots are 4 and −5'), 'answer only');
  // deterministic: a NON-objective 1-mark item keeps the model's ½; an OBJECTIVE 1-mark MCQ is 0 or full
  const half = nqr({ qNumber: 1, marks: 1, questionText: 'Write the zeroes of x² + x − 20.' }, { addressesQuestion: 'yes', finalAnswerCorrect: false, annotatedSteps: [
    { description: 'Zeroes', studentWork: 'x = 4, 5', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: '½ 4 is right; the other zero is −5.', mistakeType: 'calculation' }] }, { acceptsV2: true });
  assert.equal(half.marksAwarded, 0, 'GRADER-HALFMARK-1 R1: a whole 1-mark question, one of two zeroes right → 0, never ½');
  assert.equal(half.annotatedSteps[0].mistakeType, 'calculation', 'the slip is still typed (Mistake Intelligence)');
  assert.equal(half.marksLostByType.calculation, 1);
  const mcq = nqr({ qNumber: 1, marks: 1, objective: true, questionText: 'The zeroes of x² + x − 20 are (a) 4, 5 (b) 4, −5 (c) −4, 5 (d) −4, −5', options: ['4, 5', '4, −5', '−4, 5', '−4, −5'], correctOption: 'b' }, { addressesQuestion: 'yes', finalAnswerCorrect: false, annotatedSteps: [
    { description: 'Option', studentWork: '(a)', status: 'partial', marksAvailable: 1, marksAwarded: 0.5, marksDeducted: 0.5, teacherAnnotation: '½', mistakeType: null }] }, { acceptsV2: true });
  assert.ok(mcq.marksAwarded === 0 || mcq.marksAwarded === 1, 'objective invariant: never ½ (got ' + mcq.marksAwarded + ')');
  assert.equal(mcq.marksAwarded, 0, 'a wrong option is 0');
});

test('§GC1.9 delta review — a form demand is read from the QUESTION TEXT the request carries; no paper-level instruction reaches the grader (follow-up FU-GRADER-PAPER-LEVEL-FORM-DEMAND)', () => {
  const raw = () => gcRaw({ teacherAnnotation: '× Round correctly: 4.54 A.' });
  // inside the question text (how a printed instruction reaches the grader today): enforced
  assert.equal(nqr(gcQ({ questionText: 'General instruction: give every answer correct to two decimal places. An electric iron of 1 kW runs on 220 V. Find the current drawn.' }), raw(), { acceptsV2: true }).marksAwarded, 1);
  // a paper-level field is NOT read (no such field exists on any request today) — pinned so the gap is visible
  assert.equal(nqr(gcQ({ instructions: 'Give every answer correct to two decimal places.' }), raw(), { acceptsV2: true }).marksAwarded, 2);
});

/* ══ §SB · GRADER-SETUP-B-1 — OWNER RULINGS 12 DEC 2026 (option B) ══════════════════════════════════════════════════════
   (B1) a WRONG SET-UP loses the set-up step and every later step that depends on it; only a value COPIED (silly) or PERFORMED
        (calculation) wrongly is carried forward. (B2) across parts: the same. (B3) a check on a carried wrong value earns
        nothing. (B4) a ✓ whose own comment says wrong is downgraded (ported from Class 12). (B5) a wrong final answer that no
        recorded error explains: the step stating it earns 0. Kill switch GRADER_SETUP_B_DISABLED=1 — the PROMPT reads it at process
        start (spawned below), postprocess per grade (toggled in-process below). New gradings only: nothing here re-grades. */
const withSetupB = async (off, fn) => {
  const was = process.env.GRADER_SETUP_B_DISABLED;
  if (off) process.env.GRADER_SETUP_B_DISABLED = '1'; else delete process.env.GRADER_SETUP_B_DISABLED;
  try { return await fn(); } finally { if (was === undefined) delete process.env.GRADER_SETUP_B_DISABLED; else process.env.GRADER_SETUP_B_DISABLED = was; }
};
const sbStep = (n, av, aw, status, ann, mt = null, o = {}) => ({ stepNumber: n, description: 'd' + n, studentWork: 'w' + n, status, marksAvailable: av, marksAwarded: aw, marksDeducted: av - aw, teacherAnnotation: ann, mistakeType: mt, correctedWorking: null, ...o });
const sbQ = (marks, o = {}) => ({ qNumber: 1, marks, subject: 'Maths', questionText: 'Solve the system of equations.', textAnswer: 'typed', ...o });
const withEnvVar = async (name, value, fn) => {
  const was = process.env[name];
  if (value === undefined) delete process.env[name]; else process.env[name] = value;
  try { return await fn(); } finally { if (was === undefined) delete process.env[name]; else process.env[name] = was; }
};
const sbRun = (q, steps, o = {}) => nqr(q, { addressesQuestion: 'yes', finalAnswerCorrect: false, studentFinalAnswer: null, teacherNote: 'n', annotatedSteps: steps, ...o }, { acceptsV2: true });

// The rulebook (prompt.cjs rulesText) sha256 on trunk 95224547 (origin/base/approved-thru-437 at branch time), every transport and
// subject mode, all other switches unset — measured 12 Dec 2026 by rendering trunk's own prompt.cjs (git archive).
const TRUNK_95224547_RULEBOOK = {
  "typedOnly/science": "e774a5466653dc1555d93e9f87ea111fe576641bb335cdfa2c9c141e4e73c4d0",
  "typedOnly/auto": "520d16fa3ff5c501c528de6090556c7d136834c1eef38bff86ff60d2b08bef55",
  "typedOnly/maths": "3e03700877f5287ef2b98fb5937ba2e337f6515e6da03e2eb32bd913ce18f427",
  "perQuestionParts/science": "353dde641cfc0ea96a3a20186e0c8c65545abe32127c843aab9e1829bc242877",
  "perQuestionParts/auto": "ece7ceabd2d12b5d095c12c4357a518b177a8fe2b402e4632303f99648de0985",
  "perQuestionParts/maths": "0a93f68b59c96b8ccc09b082500a99c12e72c64472f733006e9e2c26f048986b",
  "document/science": "66dac1221beaec52a5533e1db3c00e04d1e4bc1ea54a7be99d541fd992d70eeb",
  "document/auto": "2e4544adf6b971ea6c12b19f0eeda5114f1d769bec79dc796917aa0bf470a80e",
  "document/maths": "07fb34331022d4a650c960ec63d3c3b2781fbda003e7a340d0b4f5bf04aa9f86",
};
const SB_RULEBOOK_SHAS = `
  const crypto = require('crypto');
  const P = require(${JSON.stringify(require('path').join(__dirname, 'prompt.cjs'))});
  const out = {};
  for (const transport of ['typedOnly', 'perQuestionParts', 'document']) for (const subjectMode of ['science', 'auto', 'maths']) {
    out[transport + '/' + subjectMode] = crypto.createHash('sha256').update(P.rulesText({ transport, hasAnyTyped: true, anyScheme: false, subjectMode, docMime: 'application/pdf' })).digest('hex');
  }
  process.stdout.write(JSON.stringify(out));`;
const sbShasUnder = (extra) => {
  const env = { ...process.env, ...extra };
  for (const k of ['GRADER_SCIFACT_1_DISABLED', 'GRADER_TYPE_1_DISABLED', 'GRADING_SECOND_LOOK_DISABLED', 'GRADER_HALFMARK_1M_DISABLED', 'GRADER_STATESYM_DISABLED']) delete env[k];
  if (!('GRADER_SETUP_B_DISABLED' in extra)) delete env.GRADER_SETUP_B_DISABLED;
  const out = require('child_process').spawnSync(process.execPath, ['-e', SB_RULEBOOK_SHAS], { encoding: 'utf8', env });
  assert.equal(out.status, 0, out.stderr);
  return JSON.parse(out.stdout);
};

test('§SB.0 ★★ kill switch: GRADER_SETUP_B_DISABLED=1 renders the trunk rulebook BYTE-FOR-BYTE on every transport and subject; the default moves every one', () => {
  assert.deepEqual(sbShasUnder({ GRADER_SETUP_B_DISABLED: '1' }), TRUNK_95224547_RULEBOOK);
  const on = sbShasUnder({});
  for (const k of Object.keys(TRUNK_95224547_RULEBOOK)) assert.notEqual(on[k], TRUNK_95224547_RULEBOOK[k], k + ': the default moved');
});

test('§SB.1 ★ (B1) the rulebook states option B on BOTH entry points; the kill switch keeps ruling 3', async () => {
  const single1 = harness({ replies: [REPLY(R(1, [S()]))] });
  await single1.single(single());
  const sheet1 = harness({ replies: [REPLY(R(1, [S()]))] });
  await sheet1.sheet(sheet([sq(1)]));
  for (const p of [single1.prompt(), sheet1.prompt()]) {
    if (SETUP_B_OFF) {
      assert.ok(p.includes('(c) FORMED WRONGLY') && p.includes('the SOLVING steps earn their marks (ECF)'));
      assert.ok(p.includes('earns HALF its marks') && !p.includes('WRONG SET-UP'));
      continue;
    }
    assert.ok(p.includes('(c) WRONG SET-UP (owner ruling, 12 Dec 2026)'), 'ECF (c)');
    assert.ok(p.includes('ONLY a value COPIED wrongly (a) or an operation PERFORMED wrongly (b) is carried forward'), 'only (a)/(b) carry');
    assert.ok(p.includes('A wrong set-up is NOT a departure: never set "isDeparture" for it'), 'not a departure');
    assert.ok(p.includes('DEPARTURE — ONLY TWO KINDS ZERO LATER WORK AS A DEPARTURE'), 'departure heading');
    // live eval 12 Dec 2026 (GS-M12-a, OA2-Q23): correct work that does not USE the wrong set-up stays its OWN step, never merged
    assert.ok(p.includes('stays its OWN step with its OWN marks: NEVER merge it into the wrong step, even where ONE value point of the scheme covers both (split that value point: the correct part keeps its half-mark share — all of it when the value point is ½); only the steps that USE the wrong set-up\'s result earn nothing.'), 'independent work stays its own step');
    assert.ok(p.includes('the givens written with correct signs and units, a correct standard formula or identity, a correctly formed OTHER equation, a correct diagram or data'), 'what independent work is');
    assert.ok(p.includes('Likewise for a slip ((a), (b)): the step holding the error never absorbs a correct step beside it.'), 'a slip never absorbs a correct step');
    assert.ok(p.includes('(d) A VERIFICATION / CHECK step applied to a carried-forward WRONG value') && !p.includes('that is carried forward (mistakeType null), not a presentation'), 'B3');
    assert.ok(p.includes("where the earlier value came from a WRONG SET-UP (ERROR CARRIED FORWARD (c)), the later part's steps that depend on it earn NOTHING"), 'B2 PARTS');
    assert.ok(p.includes('UNLESS that value came from a WRONG SET-UP'), 'B2 case law 6');
    assert.ok(p.includes('A wrong QUANTITY CHOSEN for a formula is not this case'), 'case law 1');
    assert.ok(!p.includes('earns HALF its marks') && p.includes('solving the wrong equation correctly earns nothing'), 'case law 11');
    assert.ok(p.includes('The step that STATES a wrong final answer never earns its answer mark'), 'B5 FINAL ANSWER');
    assert.ok(!p.includes('ruling 3: the forming marks are lost and the solving marks are earned'), 'the superseded doctrine is gone');
  }
});

test('§SB.2 ★ (B1) a MATHS, value-producing wrong SET-UP ("conceptual", with "=") closes follow-through for the rest of its part — a later slip does not re-open it; a wrong REASON in a proof or a SCIENCE explanation does not close it; kill switch restores (ruling 3)', async () => {
  const steps = () => [
    sbStep(1, 1, 0.5, 'partial', '½ 3 × 4 written as 11', 'calculation', { studentWork: '3 × 4 = 11' }),
    sbStep(2, 1, 0, 'incorrect', '× The system set up is the wrong one', 'conceptual', { description: 'Forms the equations', studentWork: 'x + y = 11, x − y = 3' }),
    sbStep(3, 2, 1, 'partial', '½ solved from the set-up above', null, { studentWork: '2x = 14, x = 7, y = 4' }),
  ];
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4), steps()))).annotatedSteps[2].marksAwarded, 1, 'option B: no follow-through after the wrong set-up');
  // re-review: the set-up must come BEFORE a step that USES its value; a later step that uses none of it keeps today's follow-through
  const unused = steps(); unused[2] = { ...unused[2], studentWork: 'Hence proved' };
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4), unused))).annotatedSteps[2].marksAwarded, 2, 'no later step uses the value: not closed');
  // re-review: a REASON written beside an equality is a justification, not a set-up ("∠A = ∠B (alternate angles)")
  const angle = steps(); angle[1] = { ...angle[1], description: 'Angle relation', studentWork: '∠A = ∠B (alternate angles)', teacherAnnotation: '× these are not alternate angles' };
  angle[2] = { ...angle[2], studentWork: '∠A = 40°, so ∠B = 40°' };
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4), angle))).annotatedSteps[2].marksAwarded, 2, 'a reason beside "=" does not close it');
  const annReason = steps(); annReason[1] = { ...annReason[1], teacherAnnotation: '× wrong justification for x + y = 11' };
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4), annReason))).annotatedSteps[2].marksAwarded, 2, 'an annotation that marks it a justification does not close it');
  assert.equal((await withSetupB(true, () => sbRun(sbQ(4), steps()))).annotatedSteps[2].marksAwarded, 2, 'kill switch: ruling 3 restores');
  // a slip AFTER the wrong set-up, in the same part, does not re-open it
  const after = () => [
    sbStep(1, 1, 0, 'incorrect', '× wrong equation formed', 'conceptual', { description: 'Forms the equation', studentWork: 'x + (x + 2) = 30' }),
    sbStep(2, 1, 0.5, 'partial', '½ 19 × 4 written as 72', 'calculation', { studentWork: '19 × 4 = 72' }),
    sbStep(3, 2, 1, 'partial', '½ solved on', null, { studentWork: 'x = 14' }),
  ];
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4), after()))).annotatedSteps[2].marksAwarded, 1, 'still closed');
  // NOT A SET-UP — a wrong REASON in a proof (no value produced) and a SCIENCE explanation leave today's follow-through
  const reason = () => [
    sbStep(1, 1, 0.5, 'partial', '½ slip', 'calculation', { studentWork: 'p² = 5q², so p = 5q' }),
    sbStep(2, 1, 0, 'incorrect', '× wrong reason', 'conceptual', { description: 'Reason: prime divides the square', studentWork: 'since 5 divides p², 5 divides p' }),
    sbStep(3, 2, 1, 'partial', '½ concludes'),
  ];
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4, { questionText: 'Prove that √5 is irrational.' }), reason()))).annotatedSteps[2].marksAwarded, 2, 'a wrong reason in a proof does not close it');
  const reasonEq = reason(); reasonEq[1] = { ...reasonEq[1], studentWork: 'p = 5k, since 5 divides p² = 25k²' };
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4, { questionText: 'Prove that √5 is irrational.' }), reasonEq))).annotatedSteps[2].marksAwarded, 2, 'a REASON step stays a reason even with "=" in it');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4, { subject: 'Science', questionText: 'Explain why the current changes.' }), steps()))).annotatedSteps[2].marksAwarded, 2, 'a Science question does not close it');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4, { subject: undefined }), steps()))).annotatedSteps[2].marksAwarded, 2, 'no subject known: today\'s behaviour');
  // CONTROL: a slip alone still carries forward (rulings 2 / (a) (b) unchanged)
  const slipOnly = () => [sbStep(1, 1, 0.5, 'partial', '½ 3 × 4 written as 11', 'calculation'), sbStep(2, 2, 1, 'partial', '½ from the slip')];
  assert.equal((await withSetupB(false, () => sbRun(sbQ(3), slipOnly()))).annotatedSteps[1].marksAwarded, 2, 'a performed slip: ECF as before');
  // CONTROL: a slip in ANOTHER part is untouched by a set-up error in this one
  const parts = () => [
    sbStep(1, 1, 0, 'incorrect', '× wrong model', 'conceptual', { part: '(i)', description: 'Forms the equation', studentWork: '2x + 3 = 9' }),
    sbStep(2, 1, 0.5, 'partial', '½ slip', 'calculation', { part: '(ii)' }),
    sbStep(3, 2, 1, 'partial', '½ from the slip', null, { part: '(ii)' }),
  ];
  assert.equal((await withSetupB(false, () => sbRun(sbQ(4), parts()))).annotatedSteps[2].marksAwarded, 2, 'per part');
});

test('§SB.3 ★ (B3) a VERIFICATION / CHECK step on a carried wrong value is not restored by follow-through; another step is (control); kill switch restores', async () => {
  const steps = (desc) => [
    sbStep(1, 1, 0.5, 'partial', '½ a root slip', 'calculation'),
    sbStep(2, 1, 0, 'incorrect', '× the check fails', null, { description: desc }),
  ];
  assert.equal((await withSetupB(false, () => sbRun(sbQ(2), steps('Verification of the sum of roots')))).annotatedSteps[1].marksAwarded, 0, 'a check on a wrong value earns nothing');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(2), steps('Checks the answer')))).annotatedSteps[1].marksAwarded, 0, '"check" too');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(2), steps('Checking the answer by substitution')))).annotatedSteps[1].marksAwarded, 0, '"checking the answer"');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(2), steps('Substituting back to check')))).annotatedSteps[1].marksAwarded, 0, '"substituting back to check"');
  // independent review of #2089 (N1): a bare "checking", a root-selection or a condition check is ordinary working — ECF restores it
  for (const d of ['Checking', 'Checking which root is valid', 'Checking the condition on length', 'Rejecting the negative root', 'Verify which root is admissible']) {
    assert.equal((await withSetupB(false, () => sbRun(sbQ(2), steps(d)))).annotatedSteps[1].marksAwarded, 1, 'N1 CONTROL: ' + d);
  }
  assert.equal((await withSetupB(false, () => sbRun(sbQ(2), steps('Finds the other root')))).annotatedSteps[1].marksAwarded, 1, 'CONTROL: ordinary working earns ECF');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(2), steps('Check the discriminant')))).annotatedSteps[1].marksAwarded, 1, 'CONTROL: "check the discriminant" is working, not a check of the answer');
  assert.equal((await withSetupB(true, () => sbRun(sbQ(2), steps('Verification of the sum of roots')))).annotatedSteps[1].marksAwarded, 1, 'kill switch: the old "carried forward" credit');
});

test('§SB.4 ★ (B4) ✓-with-wrong-comment: OFF by default on Class 10 (GRADER_SETUP_B_TICK=1 turns it on), ON for a Class 12 question; when on, a ✓ whose own comment is a verdict earns 0; an ECF tick keeps its marks; a correction alone is dropped; a weak implication + correction is −½; not restored by follow-through; kill switch: unchanged', async () => {
  const base0 = () => [sbStep(1, 1, 1, 'correct', '✓ Correct determinant'), sbStep(2, 1, 1, 'correct', '✓ Incorrect final values', null, { correctedWorking: 'x = 0' }), sbStep(3, 1, 0, 'incorrect', '× wrong system', 'conceptual')];
  // default: Class 10 untouched (re-review of #2089 — until a live eval); a Class 12 question always has it
  const def = await withEnvVar('GRADER_SETUP_B_TICK', undefined, () => withSetupB(false, () => sbRun(sbQ(3), base0())));
  assert.deepEqual([def.annotatedSteps[1].marksAwarded, def.annotatedSteps[1].status, def.annotatedSteps[1].correctedWorking], [1, 'correct', 'x = 0'], 'Class 10 default: as trunk');
  const c12 = await withEnvVar('GRADER_SETUP_B_TICK', undefined, () => withSetupB(false, () => sbRun(sbQ(3, { examClass: 12 }), base0())));
  assert.deepEqual([c12.annotatedSteps[1].marksAwarded, c12.annotatedSteps[1].status], [0, 'incorrect'], 'Class 12: on');
  const tickWas = process.env.GRADER_SETUP_B_TICK;
  process.env.GRADER_SETUP_B_TICK = '1';
  try {
  const base = () => [
    sbStep(1, 1, 1, 'correct', '✓ Correct determinant'),
    sbStep(2, 1, 1, 'correct', '✓ Incorrect final values', null, { correctedWorking: 'x = 0' }),
    sbStep(3, 1, 0, 'incorrect', '× wrong system', 'conceptual'),
  ];
  const on = await withSetupB(false, () => sbRun(sbQ(3), base()));
  assert.deepEqual([on.annotatedSteps[1].marksAwarded, on.annotatedSteps[1].status], [0, 'incorrect']);
  assert.match(on.annotatedSteps[1].teacherAnnotation, /^× Incorrect final values/);
  assert.equal(on.marksAwarded, 1);
  assert.ok(on.annotatedSteps.every((st) => !('statusContradiction' in st)), 'Class 10 response shape unchanged: the flag stays internal');
  const off = await withSetupB(true, () => sbRun(sbQ(3), base()));
  assert.deepEqual([off.annotatedSteps[1].marksAwarded, off.annotatedSteps[1].status], [1, 'correct'], 'kill switch: as trunk');
  const ecf = base(); Object.assign(ecf[1], { correctedWorking: null, teacherAnnotation: '✓ Correct working from your earlier value (ECF); the error in step 1 is not charged again.' });
  assert.equal((await withSetupB(false, () => sbRun(sbQ(3), ecf))).annotatedSteps[1].marksAwarded, 1, 'an ECF tick keeps its marks');
  const corr = base(); corr[1].teacherAnnotation = '✓ Correct adjoint';
  const oc = (await withSetupB(false, () => sbRun(sbQ(3), corr))).annotatedSteps[1];
  assert.deepEqual([oc.marksAwarded, oc.correctedWorking], [1, null], 'a correction beside a right step is dropped');
  const weak = base(); weak[1].teacherAnnotation = '✓ Here x should be 3';
  assert.equal((await withSetupB(false, () => sbRun(sbQ(3), weak))).annotatedSteps[1].marksAwarded, 0.5, 'weak implication + correction: −½');
  const neg = base(); Object.assign(neg[1], { teacherAnnotation: '✓ No error here, well done', correctedWorking: null });
  assert.equal((await withSetupB(false, () => sbRun(sbQ(3), neg))).annotatedSteps[1].marksAwarded, 1, 'a negated verdict is not a verdict');
  // not restored by follow-through (the Class 12 live r7 Q4 shape, on a Class 10 question)
  const r7 = () => [
    sbStep(1, 1, 1, 'correct', '✓ |A| = -1 correctly evaluated'),
    sbStep(2, 1.5, 0.5, 'partial', '½ A11 sign is wrong', 'calculation'),
    sbStep(3, 0.5, 0.5, 'correct', '✓ Did not write A⁻¹ explicitly, and used incorrect adj A'),
    sbStep(4, 0.5, 0, 'incorrect', '× The coefficient matrix is Aᵀ, not A', 'conceptual'),
    sbStep(5, 1.5, 1.5, 'correct', '✓ Incorrect values for x, y, z resulting from using A⁻¹ instead of (A⁻¹)ᵀ and wrong cofactors'),
  ];
  const o = await withSetupB(false, () => sbRun(sbQ(5), r7()));
  assert.equal(o.annotatedSteps[4].marksAwarded, 0);
  assert.equal(o.marksAwarded, 1.5, 'as Class 12 grades it');
  } finally { if (tickWas === undefined) delete process.env.GRADER_SETUP_B_TICK; else process.env.GRADER_SETUP_B_TICK = tickWas; }
});

test('§SB.5 ★ (B5) a WRONG final answer that no recorded error explains — the model says wrong AND the stored key says mismatch: the step stating it earns 0, not only the −½ cap; with NO key the base −½ cap (review N3); the controls keep today\'s marks', async () => {
  const ticked = () => [sbStep(1, 1, 1, 'correct', '✓'), sbStep(2, 1, 1, 'correct', '✓'), sbStep(3, 1, 1, 'correct', '✓ x = 5', null, { studentWork: 'x = 5' })];
  const keyQ = sbQ(3, { finalAnswer: 'x = 4' });
  const statedWrong = { finalAnswerCorrect: false, studentFinalAnswer: 'x = 5' };
  const on = await withSetupB(false, () => sbRun(keyQ, ticked(), statedWrong));
  assert.deepEqual(on.annotatedSteps.map((st) => st.marksAwarded), [1, 1, 0]);
  assert.equal(on.annotatedSteps[2].teacherAnnotation, '× ' + grading.SETUP_B_WRONG_FINAL_ANSWER_ANNOTATION);
  assert.equal(on.annotatedSteps[2].mistakeType, null, 'no cause is guessed');
  assert.equal((await withSetupB(true, () => sbRun(keyQ, ticked(), statedWrong))).marksAwarded, 2.5, 'kill switch: the −½ cap only');
  // N3: the model's stated "wrong" with NO key comparison never zeroes the step (a correct S10 = 155, a ticked Science explanation)
  assert.deepEqual((await withSetupB(false, () => sbRun(sbQ(3), ticked()))).annotatedSteps.map((st) => st.marksAwarded), [1, 1, 0.5], 'N3: no key — the base −½ cap');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(3, { subject: 'Science' }), ticked()))).marksAwarded, 2.5, 'N3: Science, no key — the base −½ cap');
  // the KEY-MISMATCH trigger is opt-in (review of #2089): default OFF → today's −½ cap; GRADER_SETUP_B_KEY_MISMATCH=1 → B5
  const keyRaw = { finalAnswerCorrect: true, studentFinalAnswer: 'x = 5' };
  assert.equal((await withSetupB(false, () => sbRun(keyQ, ticked(), keyRaw))).marksAwarded, 2.5, 'key mismatch, default: the −½ cap only');
  assert.equal((await withEnvVar('GRADER_SETUP_B_KEY_MISMATCH', '1', () => withSetupB(false, () => sbRun(keyQ, ticked(), keyRaw)))).marksAwarded, 2, 'opted in: B5');
  const keyMulti = ticked().map((st, i) => ({ ...st, part: i < 2 ? '(i)' : '(ii)' }));
  assert.equal((await withEnvVar('GRADER_SETUP_B_KEY_MISMATCH', '1', () => withSetupB(false, () => sbRun(keyQ, keyMulti, keyRaw)))).marksAwarded, 2.5, 'opted in, multi-part: never');
  const flagged = ticked(); flagged[1] = { ...flagged[1], studentWork: '2 + 2 = 5' };
  assert.equal((await withEnvVar('GRADER_SETUP_B_KEY_MISMATCH', '1', () => withSetupB(false, () => sbRun(keyQ, flagged, keyRaw)))).annotatedSteps[2].marksAwarded, 1, 'opted in, after an arithmetic flag: the answer step keeps its mark (the equal-form give-back never ran)');
  // the step STATING the answer is found by the quoted final answer (a later verification line is not it)
  const withCheck = () => [sbStep(1, 1, 1, 'correct', '✓'), sbStep(2, 1, 1, 'correct', '✓', null, { studentWork: 'x = 5' }), sbStep(3, 1, 1, 'correct', '✓', null, { studentWork: 'Check: 5 + 0 = 5' })];
  assert.deepEqual((await withSetupB(false, () => sbRun(keyQ, withCheck(), statedWrong))).annotatedSteps.map((st) => st.marksAwarded), [1, 0, 1]);
  // CONTROLS — today's marks: a recorded copied / performed slip explains it (ECF); a recorded wrong set-up explains it; a key that
  // MATCHES outranks the verdict; a multi-part question on the verdict alone; a step already charged with a recorded reason.
  const slip = ticked(); Object.assign(slip[1], { status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'calculation' });
  assert.deepEqual((await withSetupB(false, () => sbRun(keyQ, slip, statedWrong))).annotatedSteps.map((st) => st.marksAwarded), [1, 0.5, 1], 'explained by a performed slip');
  const copied = ticked(); Object.assign(copied[0], { status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'silly' });
  assert.equal((await withSetupB(false, () => sbRun(keyQ, copied, statedWrong))).annotatedSteps[2].marksAwarded, 1, 'explained by a copied slip');
  const setup = ticked(); Object.assign(setup[0], { status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'conceptual' });
  assert.equal((await withSetupB(false, () => sbRun(keyQ, setup, statedWrong))).annotatedSteps[2].marksAwarded, 1, 'a recorded wrong set-up: dependence is the model\'s call');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(3, { finalAnswer: 'x = 5' }), ticked(), { studentFinalAnswer: 'x = 5' }))).annotatedSteps[2].marksAwarded, 0.5, 'the key matches: only the model-verdict −½ cap, as today (B5 would give 0)');
  const multi = ticked().map((st, i) => ({ ...st, part: i < 2 ? '(i)' : '(ii)' }));
  assert.equal((await withSetupB(false, () => sbRun(keyQ, multi, statedWrong))).annotatedSteps[2].marksAwarded, 0.5, 'multi-part on the verdict alone (which part is wrong is unknown): only the −½ cap, as today');
  const typed = ticked(); Object.assign(typed[2], { status: 'partial', marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: 'presentation', teacherAnnotation: '½ use the exact term' });
  assert.equal((await withSetupB(false, () => sbRun(keyQ, typed, statedWrong))).annotatedSteps[2].marksAwarded, 0.5, 'already charged with a recorded reason');
  assert.equal((await withSetupB(false, () => sbRun(sbQ(3), ticked(), { finalAnswerCorrect: undefined }))).annotatedSteps[2].marksAwarded, 1, 'no stated verdict, no key: unchanged');
});

test('§SB.4b (B4) statusContradiction — the fault word is a VERDICT only when it leads the comment or judges "your …"; the 22 review strings (#2089 rounds 1 and 2), the 3 live downgrades and the Class 12 unit cases', async () => {
  const { statusContradiction: sc } = require('./statusContradiction.cjs');
  const st = (a, c = null, status = 'correct', m = 1) => ({ status, marksAwarded: m, teacherAnnotation: a, correctedWorking: c });
  // MUST STAY ✓ with full marks — all 22 review strings (#2089 rounds 1 and 2) + the 3 golden self-correction ticks
  const KEEP = ['✓ Correctly concludes that Rahim is wrong, since 0.3333 is rational.', '✓ Correctly states the given statement is incorrect…',
    '✓ Rightly says the claim is not correct because 7×11×13+13 is composite.', '✓ …so the assumption was wrong.', '✓ Correctly explains why the reason given is incorrect.',
    '✓ Correctly identifies the wrong statement among the options.', '✓ Percentage error correctly calculated.', '✓ Correct. Students often make the error of adding the radii here.',
    '✓ Correct substitution; avoided an incorrect sign.',
    '✓ Wrong options eliminated correctly.', '✓ Incorrect assumption correctly rejected.', '✓ Wrongly-placed decimal fixed in the next line.',
    '✓ Incorrectly matched pairs identified and corrected.', '✓ Did not need to rationalise here…', "✓ Didn't forget the negative root — good.",
    '✓ Did not divide by zero — correct handling.', '✓ Correctly shows your assumption is wrong, so √2 is irrational.', '✓ Shows your initial claim was wrong by contradiction.',
    '✓ Correct — your reasoning that the statement is incorrect is valid.', '✓ Not only … but also …', "✓ Your answer is correct; the textbook's figure is wrong.",
    '✓ Correctly identified the conceptual error and substituted correctly into the sum formula', '✓ Recognized error and applied correct formula S₁₀',
    '✓ Initial arithmetic error correctly struck out and resolved; total resistance R = 30 Ω correct'];
  assert.equal(KEEP.length, 24);
  for (const keep of KEEP) assert.equal(sc(st(keep)), null, keep);
  // MUST DOWNGRADE — the 3 live strings (df719ebb Q4 step 5; r7 Q4 steps 3 and 5) and a "your … is wrong"
  const DOWN = ['✓ Incorrect final values due to solving AX = B instead of \\(A^T X = B\\), along with an arithmetic slip in y',
    '✓ Incorrect values for x, y, z resulting from using A⁻¹ instead of (A⁻¹)ᵀ and wrong cofactors', '✓ Did not write A⁻¹ explicitly, and used incorrect adj A',
    '✓ Your value of the discriminant is wrong.'];
  for (const down of DOWN) assert.deepEqual([sc(st(down)).verdict, sc(st(down)).ecf], [true, false], down);
  // and through postprocess: the 9 + 3 keep full marks, the 3 downgrade to 0
  const one = (ann) => withEnvVar('GRADER_SETUP_B_TICK', '1', () => nqr(sbQ(2), { addressesQuestion: 'yes', finalAnswerCorrect: true, teacherNote: 'n', annotatedSteps: [sbStep(1, 1, 1, 'correct', '✓'), sbStep(2, 1, 1, 'correct', ann)] }, { acceptsV2: true }).annotatedSteps[1].marksAwarded);
  for (const keep of KEEP) assert.equal(await one(keep), 1, keep);
  for (const down of DOWN.slice(0, 3)) assert.equal(await one(down), SETUP_B_OFF ? 1 : 0, 'downgraded (kill switch: as trunk): ' + down);
  // Class 12 unit cases kept: a correction alone, a weak implication, ECF ticks, negations, a step that is not ✓
  assert.deepEqual(sc(st('✓ Incorrect final values', 'x = 0')), { verdict: true, weak: false, ecf: false, corrected: true, saysWrong: true });
  assert.deepEqual(sc(st('✓ fine', 'x = 0')), { verdict: false, weak: false, ecf: false, corrected: true, saysWrong: false });
  assert.deepEqual(sc(st('✓ the value should be 3')), { verdict: false, weak: true, ecf: false, corrected: false, saysWrong: true });
  for (const ecf of ['✓ Correct working from your earlier value (ECF); the error in step 2 is not charged again.', '✓ Carried forward correctly from the wrong determinant.', '✓ Correct method; the slip in the previous step is carried forward.']) {
    assert.equal(sc(st(ecf)), null, 'an ECF tick is not a verdict: ' + ecf);
    assert.equal(sc(st(ecf, 'x')).ecf, true, ecf);
  }
  for (const ok of [st('✓ No error here'), st('✓ not wrong: equal form'), st('✓ Correct'), st('✓ Correct — you avoided the common mistake of forgetting the transpose.'),
    st('✓ Error-free working.'), st('× Incorrect', 'x', 'incorrect', 0), st('✓ wrong', 'x', 'correct', 0)]) assert.equal(sc(ok), null, ok.teacherAnnotation);
});
