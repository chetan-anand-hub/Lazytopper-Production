'use strict';
// SUBJECT-SCOPE-1 (9 Dec 2026) — detect can say "not Maths or Science", and such a question is never
// graded, charged or recorded. Owner report: a HISTORY question on the Answer Checker was read as
// MATHEMATICS and graded (detect.cjs asked for "Maths" or "Science" only and forced every label into one).
//
//   §SS.1  kill switch SUBJECT_SCOPE_DISABLED=1 → the detect request is the PRE-LANE one, byte for byte
//          (sha256 pinned from trunk 04aeb6a3 with the same harness)
//   §SS.2  scope on → the prompt differs ONLY by the scope wording; the schema object is unchanged
//   §SS.3  "Other: History" → out of scope (single + paper; v2 subject/chapter null); Maths / Science
//          replies produce a response body BYTE-IDENTICAL to the kill-switched one
//   §SS.4  label reading: "Social Science" never reads as Science; legacy mapping kept under the switch
//   §SS.5  grade-worksheet scope split: a mixed paper sends only its in-scope questions to the model,
//          the other comes back notGraded "outOfScope", uncharged; an all-out paper makes NO model call
//   §SS.6  a request with no out-of-scope flag is byte-identical (bank surfaces never send one)
//   §SS.7  free check picks the first IN-SCOPE question; a legacy (non-v2) request gets a pending row
//   §SS.8  copy is built from the ONE config

process.env.GRADING_LOCATE_DISABLED = '1';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');
const SS = require('./subjectScope.cjs');
const D = require('./detect.cjs');
const { chargeableCountOf } = require('./charge.cjs');
const freeOneQ = require('../services/freeCheckOneQuestion.cjs');

function withEnv(name, value, fn) {
  const old = process.env[name];
  if (value === undefined) delete process.env[name]; else process.env[name] = value;
  const restore = () => { if (old === undefined) delete process.env[name]; else process.env[name] = old; };
  try {
    const r = fn();
    if (r && typeof r.then === 'function') return r.finally(restore);
    restore();
    return r;
  } catch (e) { restore(); throw e; }
}

function buildRoute(replies) {
  const calls = [];
  let captured = null;
  const route = createCheckSolutionRoute({
    sendJson: (_res, status, body) => { captured = { status, body }; },
    readJson: async (req) => req,
    callGemini: async (model, contents, genConfig) => {
      const i = Math.min(calls.length, replies.length - 1);
      calls.push({ model, contents, genConfig });
      const r = replies[i];
      return { text: typeof r === 'string' ? r : JSON.stringify(r), raw: {} };
    },
    GEMINI_MODEL: 't', ACTIVE_PROVIDER: 't', isStubMode: () => false,
    extractJsonObjectFromText: (t) => { try { const v = JSON.parse(t); return v && typeof v === 'object' ? v : null; } catch { return null; } },
    buildGeminiImagePart: () => ({ inlineData: {} }), validateMentorImagePayload: () => ({ ok: true }),
    makeFenceNonce: () => 'testnonce',
  });
  return { route, calls, body: () => captured && captured.body, status: () => captured && captured.status };
}
const textOf = (call) => call.contents[0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');
const VOCAB = [{ slug: 'quadratic-equations', name: 'Quadratic Equations', subject: 'Maths' }, { slug: 'electricity', name: 'Electricity', subject: 'Science' }];
const shaOfDetect = (call) => crypto.createHash('sha256').update(JSON.stringify(call.contents) + JSON.stringify(call.genConfig.responseSchema)).digest('hex');
const MIN_REPLY = '{"detectedMarks":3,"questions":[{"questionNumber":1,"questionText":"x"}]}';

/* §SS.1 — the kill switch is the pre-lane request, byte for byte. The two digests were taken from
   trunk 04aeb6a3 (before this lane) with this exact harness: contents + responseSchema. */
const PRE_LANE = {
  typed: 'd877867cce57aed9cab24413287b2d24a889acb49c3677db6d620cf6ebc0ab7e',
  paid: 'a2bcea4f6735cae45f289fcb5de7599bbec22689cda469750eefff594924dacc',
};
const TYPED_REQ = () => ({ question: 'In 1857 how many years before 1947?', topicVocabulary: VOCAB });
const PAID_REQ = () => ({ question: 'Paper', topicVocabulary: VOCAB, keySource: true, sectionMarks: true, acceptsV2: true });

test('§SS.1 ★ SUBJECT_SCOPE_DISABLED=1 → the detect request equals trunk 04aeb6a3 byte for byte (typed + paid opt-ins)', async () => {
  for (const v of ['1', 'true', 'yes']) {
    await withEnv('SUBJECT_SCOPE_DISABLED', v, async () => {
      const a = buildRoute([MIN_REPLY]);
      await a.route.handleDetectQuestion(TYPED_REQ(), {});
      assert.equal(shaOfDetect(a.calls[0]), PRE_LANE.typed, v);
      const b = buildRoute([MIN_REPLY]);
      await b.route.handleDetectQuestion(PAID_REQ(), {});
      assert.equal(shaOfDetect(b.calls[0]), PRE_LANE.paid, v);
      assert.doesNotMatch(textOf(b.calls[0]), /Other: |SUBJECT SCOPE/);
    });
  }
  // CONTROL — scope ON is a different request (the switch is not vacuous).
  await withEnv('SUBJECT_SCOPE_DISABLED', undefined, async () => {
    const c = buildRoute([MIN_REPLY]);
    await c.route.handleDetectQuestion(TYPED_REQ(), {});
    assert.notEqual(shaOfDetect(c.calls[0]), PRE_LANE.typed);
  });
});

test('§SS.2 scope ON differs from the pre-lane prompt ONLY by the scope wording; same schema object, same config', async () => {
  for (const req of [TYPED_REQ, PAID_REQ]) {
    const off = await withEnv('SUBJECT_SCOPE_DISABLED', '1', async () => { const h = buildRoute([MIN_REPLY]); await h.route.handleDetectQuestion(req(), {}); return h.calls[0]; });
    const on = await withEnv('SUBJECT_SCOPE_DISABLED', undefined, async () => { const h = buildRoute([MIN_REPLY]); await h.route.handleDetectQuestion(req(), {}); return h.calls[0]; });
    const back = textOf(on)
      .replace(SS.DETECT_SUBJECT_LINE + SS.DETECT_SUBJECT_SCOPE_RULE, '- detectedSubject: "Maths" or "Science".\n')
      .replace(D.DETECT_PER_QUESTION_RULE_SCOPED, D.DETECT_PER_QUESTION_RULE)
      .split(SS.JSON_SUBJECT_SHAPE).join('"Maths"|"Science"');
    assert.equal(back, textOf(off), 'reverting the scope wording gives the pre-lane prompt exactly');
    assert.equal(on.genConfig.responseSchema, off.genConfig.responseSchema, 'the same schema object (subject is a free STRING already)');
    assert.deepEqual({ ...on.genConfig, responseSchema: null }, { ...off.genConfig, responseSchema: null });
    assert.match(textOf(on), /"Other: <its subject>"/);
    assert.match(textOf(on), /a Maths problem set in a history or economics story is still Maths/);
  }
  assert.notEqual(D.DETECT_PER_QUESTION_RULE_SCOPED, D.DETECT_PER_QUESTION_RULE, 'the per-question replacement found its text');
});

const Q = (n, text, subject, chapter = null, extra = {}) => ({ questionNumber: n, questionText: text, marks: 3, marksSource: 'inferred', objective: false, answer: null, subject, chapter, ...extra });
const REPLY = (questions, top = {}) => ({ detectedMarks: 3, marksSource: 'inferred', detectedSubject: questions[0].subject, detectedTopic: null, detectedObjective: false, detectedAnswer: null, questions, ...top });

test('§SS.3 "Other: History" (single) → out of scope, honest subject named; detectedSubject null', async () => {
  const h = buildRoute([REPLY([Q(1, 'Explain the causes of the revolt of 1857.', 'Other: History')])]);
  await h.route.handleDetectQuestion({ question: 'Explain the causes of the revolt of 1857.', topicVocabulary: VOCAB }, {});
  const b = h.body();
  assert.equal(b.ok, true);
  assert.equal(b.detectedSubject, null);
  assert.equal(b.detectedOutOfScope, true);
  assert.equal(b.detectedOtherSubject, 'History');
  assert.equal(b.questions[0].outOfScope, true);
  assert.equal(b.questions[0].otherSubject, 'History');
});

test('§SS.3b a mixed paper flags only the other-subject question; v2 gives it subject + chapter null even when the model named a chapter', async () => {
  const reply = REPLY([Q(1, 'Solve x^2 - 5x + 6 = 0 for x.', 'Maths', 'quadratic-equations'), Q(2, 'Describe the role of Gandhi in 1930 and the Salt March.', 'Other: History', 'quadratic-equations')]);
  const h = buildRoute([reply]);
  await h.route.handleDetectQuestion({ question: 'paper', topicVocabulary: VOCAB, acceptsV2: true }, {});
  const [q1, q2] = h.body().questions;
  assert.equal(q1.outOfScope, undefined);
  assert.equal(q1.subject, 'Maths');
  assert.equal(q1.chapter, 'quadratic-equations');
  assert.equal(q2.outOfScope, true);
  assert.equal(q2.subject, null);
  assert.equal(q2.chapter, null);
  assert.equal(h.body().detectedOutOfScope, undefined, 'the top level mirrors question 1 (Maths)');
});

test('§SS.3c ★ Maths / Science replies → response body BYTE-IDENTICAL with scope on and off (legacy + v2 + paid shapes)', async () => {
  const replies = [
    REPLY([Q(1, 'A current of 2 A flows through a 5 ohm resistor. Find the potential difference.', 'Science', 'electricity')]),
    REPLY([Q(1, 'Solve x^2 - 5x + 6 = 0 for x.', 'Maths', 'quadratic-equations'), Q(2, 'State Ohm\'s law.', 'Science', 'electricity')]),
    REPLY([Q(1, 'A war began in 1914 and ended in 1918. Find the AP 1914, 1918, ... 10th term.', 'Mathematics', null)]),
    REPLY([Q(1, 'odd label', 'Physics', null)]),
  ];
  for (const reply of replies) {
    for (const req of [() => ({ question: 'p', topicVocabulary: VOCAB }), () => ({ question: 'p', topicVocabulary: VOCAB, acceptsV2: true }), () => ({ question: 'p', topicVocabulary: VOCAB, keySource: true, sectionMarks: true })]) {
      const off = await withEnv('SUBJECT_SCOPE_DISABLED', '1', async () => { const h = buildRoute([reply]); await h.route.handleDetectQuestion(req(), {}); return h.body(); });
      const on = await withEnv('SUBJECT_SCOPE_DISABLED', undefined, async () => { const h = buildRoute([reply]); await h.route.handleDetectQuestion(req(), {}); return h.body(); });
      assert.equal(JSON.stringify(on), JSON.stringify(off));
    }
  }
});

test('§SS.4 label reading: Other forms; "Social Science" never reads as Science; legacy mapping kept (and under the switch)', () => {
  const r = (s, o) => SS.readDetectedSubject(s, o);
  assert.deepEqual(r('Other: History'), { subject: null, outOfScope: true, otherSubject: 'History' });
  assert.deepEqual(r('other - Political Science'), { subject: null, outOfScope: true, otherSubject: 'Political Science' });
  assert.deepEqual(r('Other (Economics)'), { subject: null, outOfScope: true, otherSubject: 'Economics' });
  assert.deepEqual(r('Other'), { subject: null, outOfScope: true, otherSubject: null });
  assert.deepEqual(r('Other: <subject>'), { subject: null, outOfScope: true, otherSubject: null }, 'a template echo names nothing');
  assert.deepEqual(r('Social Science'), { subject: null, outOfScope: true, otherSubject: 'Social Science' });
  assert.equal(r('Science').subject, 'Science');
  assert.equal(r('Maths').subject, 'Maths');
  assert.equal(r('Mathematics').subject, 'Maths');
  assert.equal(r('Computer Science').subject, 'Science', 'legacy mapping unchanged for any non-"Other" label (the prompt asks for Other)');
  assert.equal(r('History').subject, null);
  assert.equal(r('History').outOfScope, false, 'a bare label is not trusted as out-of-scope (null, exactly as before)');
  assert.equal(r(null).subject, null);
  // the switch: the legacy mapping only
  assert.deepEqual(r('Social Science', { scoped: false }), { subject: 'Science', outOfScope: false, otherSubject: null });
  assert.deepEqual(r('Other: History', { scoped: false }), { subject: null, outOfScope: false, otherSubject: null });
});

/* §SS.5 — the structured path's scope split */
const WS_REQ = (questions, extra = {}) => ({ worksheetId: 'ci:CI-M-1', imageBase64: 'BASE64', imageMimeType: 'application/pdf', subject: 'Maths', acceptsV2: true, questions, ...extra });
const ONE_GRADED = { results: [{ qNumber: 1, annotatedSteps: [{ description: 'step', studentWork: 'w', status: 'correct', marksAwarded: 1 }] }], summary: 'ok' };

test('§SS.5 ★ mixed paper: ONE model call carrying only the Maths question; the History question is notGraded "outOfScope", uncharged, in place', async () => {
  const h = buildRoute([ONE_GRADED]);
  const res = {};
  await h.route.handleGradeWorksheet(WS_REQ([
    { qNumber: 1, marks: 1, questionText: 'Solve 2x = 4.' },
    { qNumber: 2, marks: 3, questionText: 'Describe the Salt March of 1930.', outOfScope: true },
  ]), res);
  assert.equal(h.calls.length, 1);
  assert.doesNotMatch(JSON.stringify(h.calls[0].contents), /Salt March/, 'the other-subject question never reaches the model');
  const b = h.body();
  assert.equal(b.ok, true);
  assert.equal(b.results.length, 2);
  assert.equal(b.results[0].qNumber, 1);
  assert.equal(b.results[1].qNumber, 2);
  assert.equal(b.results[1].notGraded, 'outOfScope');
  assert.equal(b.results[1].couldNotRead, true);
  assert.equal(b.results[1].marksAwarded, 0);
  assert.equal(b.results[1].note, SS.OUT_OF_SCOPE_NOTE);
  assert.equal(b.gradedCount, 1);
  assert.equal(b.pendingCount, 1);
  assert.equal(chargeableCountOf(res), 1, 'only the graded Maths question is charged');
});

test('§SS.5b every question out of scope: NO model call, nothing charged, every row "outOfScope"', async () => {
  const h = buildRoute([ONE_GRADED]);
  const res = {};
  await h.route.handleGradeWorksheet(WS_REQ([
    { qNumber: 1, marks: 3, questionText: 'Describe the Salt March.', outOfScope: true },
    { qNumber: 2, marks: 2, questionText: 'Name two kharif crops.', outOfScope: true },
  ]), res);
  assert.equal(h.calls.length, 0);
  assert.equal(h.body().ok, true);
  assert.deepEqual(h.body().results.map((r) => r.notGraded), ['outOfScope', 'outOfScope']);
  assert.equal(h.body().gradedCount, 0);
  assert.equal(chargeableCountOf(res), 0);
});

test('§SS.6 ★ no out-of-scope flag (every bank surface) → byte-identical model request; `outOfScope: false` is the same as absent', async () => {
  const qs = [{ qNumber: 1, marks: 1, questionText: 'Solve 2x = 4.' }];
  const a = buildRoute([ONE_GRADED]);
  await a.route.handleGradeWorksheet(WS_REQ(qs), {});
  const b = buildRoute([ONE_GRADED]);
  await b.route.handleGradeWorksheet(WS_REQ(qs.map((q) => ({ ...q, outOfScope: false }))), {});
  assert.equal(JSON.stringify(b.calls[0].contents), JSON.stringify(a.calls[0].contents));
  assert.equal(JSON.stringify(b.body()), JSON.stringify(a.body()));
  // CONTROL — the mixed request IS different (the split is not vacuous): it carries one question fewer.
  const c = buildRoute([ONE_GRADED]);
  await c.route.handleGradeWorksheet(WS_REQ([...qs, { qNumber: 2, marks: 2, questionText: 'Name two kharif crops.', outOfScope: true }]), {});
  assert.equal(JSON.stringify(c.calls[0].contents), JSON.stringify(a.calls[0].contents), 'the in-scope request equals the single-question one');
});

test('§SS.7 free check: the one graded question is the first IN-SCOPE one (server cut)', () => {
  const p = { questions: [{ qNumber: 1, questionText: 'History q', outOfScope: true }, { qNumber: 2, questionText: 'Solve 2x = 4.' }] };
  assert.equal(freeOneQ.truncatePayload(p, {}), true);
  assert.equal(p.questions[0].qNumber, 2);
});

test('§SS.7b a legacy (non-v2) mixed request still returns the row as pending, never a graded 0', async () => {
  const h = buildRoute([ONE_GRADED]);
  await h.route.handleGradeWorksheet(WS_REQ([{ qNumber: 1, marks: 1, questionText: 'Solve 2x = 4.' }, { qNumber: 2, marks: 2, questionText: 'Name two kharif crops.', outOfScope: true }], { acceptsV2: false }), {});
  assert.equal(h.body().results[1].couldNotRead, true);
  assert.equal(h.body().results[1].notGraded, undefined, 'the legacy shape has no notGraded field');
  assert.equal(h.body().pendingCount, 1);
});

test('§SS.8 copy comes from the ONE config', () => {
  assert.deepEqual(SS.scopeConfigForParity(), { board: 'CBSE', classLevels: [10], subjects: ['Maths', 'Science'] });
  assert.equal(SS.outOfScopeMessage('History'), 'LazyTopper checks Class 10 Maths and Science answers for now — this looks like a History question.');
  assert.equal(SS.outOfScopeMessage('English'), 'LazyTopper checks Class 10 Maths and Science answers for now — this looks like an English question.');
  assert.equal(SS.outOfScopeMessage(null), 'LazyTopper checks Class 10 Maths and Science answers for now — this question looks like it is from another subject.');
  assert.equal(SS.OUT_OF_SCOPE_ROW_COPY, 'Not checked — outside Maths and Science');
  assert.match(SS.DETECT_SUBJECT_SCOPE_RULE, /^- SUBJECT SCOPE — LazyTopper checks only CBSE Class 10 Maths and Science\. /);
});

/* §SS.9 — review fixes (9 Dec 2026): B1(b) a supported subject wrongly put after "Other:" reads back IN
   scope; S1 the fair-use count skips out-of-scope rows; S2 the paper total counts only checked questions. */
test('§SS.9 B1(b) "Other: Physics|Chemistry|Biology|Maths|Mathematics|Science" (any case) is IN scope — never refused', async () => {
  const cases = [['Other: Physics', 'Science'], ['other: CHEMISTRY', 'Science'], ['Other - Biology', 'Science'], ['Other: Maths', 'Maths'],
    ['OTHER: mathematics', 'Maths'], ['Other: Science', 'Science'], ['Other: Environmental Science', 'Science'], ['Other (Math)', 'Maths']];
  for (const [label, subject] of cases) assert.deepEqual(SS.readDetectedSubject(label), { subject, outOfScope: false, otherSubject: null }, label);
  // CONTROL — a real other subject is still out of scope.
  assert.equal(SS.readDetectedSubject('Other: History').outOfScope, true);
  // end to end through detect: no flag, and v2 carries the subject read back
  const h = buildRoute([REPLY([Q(1, 'What is ozone and how is it depleted?', 'Other: Biology'), Q(2, 'Find x if 2x = 6.', 'Other: Mathematics')], { detectedSubject: 'Other: Biology' })]);
  await h.route.handleDetectQuestion({ question: 'p', topicVocabulary: VOCAB, acceptsV2: true }, {});
  assert.equal(h.body().detectedSubject, 'Science');
  assert.equal(h.body().detectedOutOfScope, undefined);
  assert.deepEqual(h.body().questions.map((q) => [q.outOfScope, q.subject]), [[undefined, 'Science'], [undefined, 'Maths']]);
});

test('§SS.10 S1 fair use counts only the questions that will be graded (a trial student with 2 left can send [History, Maths, Maths])', () => {
  const { countQuestions } = require('../services/fairUse.cjs');
  const body = { questions: [{ qNumber: 1, questionText: 'Salt March', outOfScope: true }, { qNumber: 2, questionText: 'Solve 2x = 4.' }, { qNumber: 3, questionText: 'Solve 3x = 9.' }] };
  assert.equal(countQuestions('/api/grade-worksheet', body), 2);
  // CONTROL — unflagged, all three count (and `outOfScope: false` is not a skip)
  assert.equal(countQuestions('/api/grade-worksheet', { questions: body.questions.map((q) => ({ ...q, outOfScope: false })) }), 3);
  assert.equal(countQuestions('/api/grade-worksheet', { questions: [{ qNumber: 1, questionText: 'x', outOfScope: true }] }), 0);
});

test('§SS.11 S2 the paper total counts only checked questions (an out-of-scope row is not in worksheetTotalMarks)', async () => {
  const h = buildRoute([ONE_GRADED]);
  await h.route.handleGradeWorksheet(WS_REQ([
    { qNumber: 1, marks: 1, questionText: 'Solve 2x = 4.' },
    { qNumber: 2, marks: 3, questionText: 'Describe the Salt March of 1930.', outOfScope: true },
  ]), {});
  assert.equal(h.body().worksheetTotalMarks, 1);
  assert.equal(h.body().results[1].totalMarks, 3, 'the row keeps its own marks for display');
  // CONTROL — without the flag both count.
  const c = buildRoute([{ results: [ONE_GRADED.results[0], { qNumber: 2, couldNotRead: true }], summary: 'ok' }]);
  await c.route.handleGradeWorksheet(WS_REQ([{ qNumber: 1, marks: 1, questionText: 'Solve 2x = 4.' }, { qNumber: 2, marks: 3, questionText: 'Describe the Salt March of 1930.' }]), {});
  assert.equal(c.body().worksheetTotalMarks, 4);
});
