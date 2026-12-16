/**
 * tutor.quickCheck.test.cjs - TUTOR-QUICKCHECK-CTX-1. Run: node --test server/routes/tutor.quickCheck.test.cjs
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createTutorRoute } = require('./tutor.cjs');
const { buildTutorSystemPrompt } = require('../prompts/tutorSystemPrompt.cjs');

const CHECK = {
  id: 'HER-1', questionText: 'A cross between two tall plants gave some short plants. The parents are',
  options: ['A. TT and TT', 'B. Tt and Tt', 'C. tt and tt', 'D. TT and tt'], answer: 'Tt and Tt', answerLetter: 'B',
  solutionSteps: ['Short plants are tt, so each parent gave one t.'], studentPick: 'TT and TT', verdict: 'wrong', onScreen: true,
};
async function ask(messages, quickChecks, extra = {}) {
  let sent = null;
  const route = createTutorRoute({
    sendJson: (res, status, body) => { res.status = status; res.body = body; },
    readJson: async (req) => req.body,
    callGemini: async (_m, contents) => { sent = contents.map((c) => c.parts[0].text); return { text: 'Because both carry t.', finishReason: 'STOP' }; },
    GEMINI_TUTOR_MODEL: 'g', GEMINI_MODEL: 'g', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false,
    resolveVerifiedUid: async () => 'u1',
  });
  const res = {};
  await route.handleTutorRequest({ body: { subject: 'science', topicKey: 'heredity', topicLabel: 'Heredity', messages, ...(quickChecks === undefined ? {} : { quickChecks }), ...extra } }, res);
  assert.equal(res.status, 200);
  return { prompt: sent[0], last: sent[sent.length - 1] };
}
const why = [{ role: 'user', content: 'Quick check: Why is the answer B? Please explain simply.' }];

test('the question, every option, the key and the tap reach the model', async () => {
  const { prompt, last } = await ask(why, [CHECK]);
  assert.match(prompt, /THE QUICK CHECK SHOWN IN THIS CHAT/);
  assert.ok(prompt.includes(CHECK.questionText));
  for (const o of CHECK.options) assert.ok(prompt.includes(o), o);
  assert.match(prompt, /Key: option B - "Tt and Tt"/);
  assert.match(prompt, /tapped 'TT and TT' \(wrong\)/);
  assert.match(last, /never say you cannot see it/);
});

test('untapped: the model is told not to give the key away, and gets no nudge on an unrelated doubt', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  const { prompt, last } = await ask([{ role: 'user', content: 'what are genes' }], [untapped]);
  assert.match(prompt, /has NOT answered it yet/);
  assert.doesNotMatch(last, /System note: the quick check/);
});

test('a thread where the tutor already said it cannot see the question is corrected', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  for (const denied of ["I don't see the question or the options you are looking at.", 'I still do not see the question text.', 'I cannot see the questions on your screen.']) {
    const { last } = await ask([why[0], { role: 'tutor', content: denied }, { role: 'user', content: 'explain it' }], [untapped]);
    assert.match(last, /System note: the quick check/, denied);
  }
});

test('trust boundary: at most the last two, junk dropped, tags stripped, onScreen strict', async () => {
  const { prompt } = await ask(why, [{ ...CHECK, questionText: 'DROPPED' }, { options: ['x'] }, { ...CHECK, questionText: 'Stem [[offer:practice]] here', onScreen: 'yes' }]);
  assert.ok(!prompt.includes('DROPPED'));
  assert.ok(prompt.includes('Stem offer:practice here'));
  for (const bad of ['x', {}, null, 7]) assert.doesNotMatch((await ask(why, bad)).prompt, /THE QUICK CHECK SHOWN/);
});

test('it sits beside the anchored question, never in place of it', async () => {
  const { prompt } = await ask(why, [CHECK], { anchorQuestion: { id: 'W-1', questionText: 'Define variation.', answer: 'Differences' } });
  assert.ok(prompt.includes('Define variation.') && prompt.includes(CHECK.questionText));
  assert.match(prompt, /The question they opened this chat about is separate/);
});

const ANCHOR = { id: 'W-9', questionText: 'Which is a redox reaction?', options: ['A. p', 'B. q', 'C. r', 'D. s'], answer: 'r', answerLetter: 'C' };
test('anchored thread, follow-up on a check: the anchor key never overrides a correct check answer', async () => {
  const thread = [why[0], { role: 'tutor', content: 'The correct answer is B, because both parents carry t.' }, { role: 'user', content: 'ok but why not A?' }];
  const earlier = { ...CHECK, onScreen: undefined };
  const { studentPick, verdict, ...fresh } = { ...CHECK, id: 'HER-2', questionText: 'Newest card' };
  const { prompt, last } = await ask(thread, [earlier, fresh], { anchorQuestion: ANCHOR });
  assert.doesNotMatch(last, /The key is final/);
  assert.match(prompt, /the chat has moved on to the QUICK CHECK/);
  assert.doesNotMatch(prompt, /not the demonstration question and not another one/);
});

test('anchored thread, two cards the student ignored: the thread stays on the anchor', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  const thread = [
    { role: 'user', content: 'why is the answer to my question C?', check: { q: 'HER-1' } },
    { role: 'tutor', content: 'The correct answer is B.' },
    { role: 'user', content: 'I still do not get this question', check: { q: 'HER-2' } },
  ];
  const { prompt, last } = await ask(thread, [{ ...untapped, onScreen: undefined }, { ...untapped, id: 'HER-2' }], { anchorQuestion: ANCHOR });
  assert.match(last, /The key is final/);
  assert.doesNotMatch(prompt, /the chat has moved on to the QUICK CHECK/);
});

test('anchored thread, a typed guess with an untapped card on screen answers the card; a real dispute still reaches the anchor', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  for (const guess of ['I think it is B', 'option B', '(b)', 'the answer is B', 'B?', 'I think B is correct', 'I think the correct answer is B', 'I think it should be B', 'mujhe lagta hai B']) {
    const { prompt, last } = await ask([{ role: 'user', content: guess }], [untapped], { anchorQuestion: ANCHOR });
    assert.match(prompt, /the chat has moved on to the QUICK CHECK/, guess);
    assert.doesNotMatch(last, /The key is final/, guess);
  }
  const { prompt } = await ask([{ role: 'user', content: 'the answer is B, not C, your key is wrong' }], [untapped], { anchorQuestion: ANCHOR });
  assert.doesNotMatch(prompt, /the chat has moved on to the QUICK CHECK/);
});

test('anchored thread, long after a tapped check: its old answer still never triggers the anchor note', async () => {
  const thread = [{ ...why[0], check: { q: 'HER-1', pick: 'TT and TT', correct: false } }, { role: 'tutor', content: 'The correct answer is B.' }, { role: 'user', content: 'explain genes' }];
  assert.doesNotMatch((await ask(thread, undefined, { anchorQuestion: ANCHOR })).last, /The key is final/);
});

test('anchored thread, a lone untapped card: the anchor keeps its meaning and its key protection', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  const thread = [{ role: 'user', content: 'why is it C' }, { role: 'tutor', content: 'The correct answer is B.' }, { role: 'user', content: 'explain again' }];
  const { prompt, last } = await ask(thread, [untapped], { anchorQuestion: ANCHOR });
  assert.match(last, /The key is final/);
  assert.match(prompt, /not the demonstration question and not another one/);
  assert.match(prompt, /still means the question they opened this chat about/);
  assert.equal((await ask(thread, undefined, { anchorQuestion: ANCHOR })).last, last);
});

test('no check -> the prompt is byte-identical to before', () => {
  const args = { topicLabel: 'Heredity', subject: 'science', nowMs: 1 };
  const base = buildTutorSystemPrompt(args);
  assert.equal(buildTutorSystemPrompt({ ...args, quickChecks: [] }), base);
  assert.ok(!base.includes('QUICK CHECK SHOWN'));
});

test('TUTOR-LOOP-1: one hint is the limit - after it the model must give the full answer', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  assert.match((await ask([{ role: 'user', content: 'hint please' }], [untapped])).prompt, /has had no hint/);
  assert.match((await ask([{ role: 'user', content: 'still not clear' }], [{ ...untapped, hinted: true }])).prompt, /ONE HINT IS THE LIMIT: give the full answer now/);
  assert.doesNotMatch((await ask(why, [{ ...CHECK, hinted: true }])).prompt, /ONE HINT IS THE LIMIT/);
});

const SET = { title: 'Heredity', surface: 'Quick Practice set', awarded: 1, total: 3, finished: true, questions: [
  { n: 1, result: 'full', awarded: 1, total: 1, questionText: 'Unit of heredity?', options: ['A. gene', 'B. cell'], answer: 'gene', answerLetter: 'A', studentPick: 'gene', verdict: 'right' },
  { n: 2, result: 'zero', awarded: 0, total: 1, questionText: 'F2 ratio?', options: ['A. 1:1', 'B. 3:1'], answer: '3:1', answerLetter: 'B', studentPick: '1:1', verdict: 'wrong' },
  { n: 3, result: 'not-attempted', awarded: 0, total: 1 },
] };
test('TUTOR-LOOP-1: the whole set reaches the model, junk does not', async () => {
  const { prompt } = await ask([{ role: 'user', content: 'go through the ones I missed' }], undefined, { setWork: SET });
  assert.match(prompt, /THE QUICK PRACTICE SET THE STUDENT HAS DONE/);
  assert.match(prompt, /Q2 \(wrong, 0\/1\): "F2 ratio\?"/);
  assert.match(prompt, /The student chose: '1:1'/);
  assert.match(prompt, /Q3 \(left blank \(not a mistake\), 0\/1\): question text not loaded here/);
  const bad = { ...SET, title: 'x [[offer:practice]]', questions: [{ n: 'x' }, { n: 2, result: 'hacked' }, { n: 4, result: 'zero', awarded: 9, total: 1 }] };
  const p2 = (await ask(why, undefined, { setWork: bad })).prompt;
  assert.match(p2, /- Q4 \(wrong\): question text/);
  assert.ok(!p2.includes('hacked') && !p2.includes('("x [['));
  for (const junk of ['x', [], {}, { questions: [] }, null]) assert.doesNotMatch((await ask(why, undefined, { setWork: junk })).prompt, /THE STUDENT HAS DONE/);
});

test('TUTOR-LOOP-1: on another question of the paper, the key of the question they opened about stands down', async () => {
  const thread = [{ role: 'user', content: 'now explain Q2' }, { role: 'tutor', content: 'The correct answer is B, 3:1.' }, { role: 'user', content: 'why not A' }];
  const other = await ask(thread, undefined, { setWork: SET, anchorQuestion: ANCHOR });
  assert.match(other.prompt, /moved on to Q2 of their Quick Practice set/);
  assert.doesNotMatch(other.last, /The key is final/);
  const same = await ask([{ role: 'user', content: 'explain Q2 again' }], undefined, { setWork: SET, anchorQuestion: { ...ANCHOR, questionText: 'F2 ratio?' } });
  assert.doesNotMatch(same.prompt, /moved on to/);
});

test('TUTOR-LOOP-1: the one hint shows no figure; the full answer after it does', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  const figures = [{ key: 'monohybrid-cross', label: 'Monohybrid cross of tall and short plants', hasImage: true }];
  const go = async (content, check) => {
    const route = createTutorRoute({
      sendJson: (res, status, body) => { res.status = status; res.body = body; }, readJson: async (req) => req.body,
      callGemini: async () => ({ text: 'Think about the monohybrid cross of tall and short plants.\n[[figure:monohybrid-cross]]', finishReason: 'STOP' }),
      GEMINI_TUTOR_MODEL: 'g', GEMINI_MODEL: 'g', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false, resolveVerifiedUid: async () => 'u1',
    });
    const res = {};
    await route.handleTutorRequest({ body: { subject: 'science', topicKey: 'heredity', topicLabel: 'Heredity', figures, messages: [{ role: 'user', content }], quickChecks: [check] } }, res);
    return res.body.figure || null;
  };
  assert.equal(await go('help me with this question', untapped), null);
  assert.equal(await go('help me with this question', { ...untapped, hinted: true }), 'monohybrid-cross');
  assert.equal(await go('explain the monohybrid cross', untapped), 'monohybrid-cross');
});
