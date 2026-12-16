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
  for (const guess of ['I think it is B', 'option B', '(b)', 'the answer is B', 'B?']) {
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
