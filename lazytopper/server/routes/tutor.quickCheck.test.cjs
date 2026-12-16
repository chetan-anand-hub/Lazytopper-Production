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

test('no check -> the prompt is byte-identical to before', () => {
  const args = { topicLabel: 'Heredity', subject: 'science', nowMs: 1 };
  const base = buildTutorSystemPrompt(args);
  assert.equal(buildTutorSystemPrompt({ ...args, quickChecks: [] }), base);
  assert.ok(!base.includes('QUICK CHECK SHOWN'));
});
