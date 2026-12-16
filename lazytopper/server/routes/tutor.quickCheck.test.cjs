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

test('TUTOR-CHECK-NOTE-1: help on the card on screen names that question last; another open question keeps its meaning', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  const asked = { ...untapped, asked: true };
  const hint = (await ask([{ role: 'user', content: 'give me a hint' }], [asked])).last;
  assert.ok(hint.includes(CHECK.questionText) && hint.includes('B. Tt and Tt'));
  assert.match(hint, /one short hint on THIS question/);
  const full = (await ask([{ role: 'user', content: 'still not getting it' }], [{ ...asked, hinted: true }])).last;
  assert.match(full, /already had their one hint\. Answer it now: begin with the correct option \(B\)/);
  assert.doesNotMatch((await ask([{ role: 'user', content: 'what is a gene' }], [untapped])).last, /on their screen/);
  assert.doesNotMatch((await ask([{ role: 'user', content: 'give me a hint' }], [asked], { anchorQuestion: ANCHOR })).last, /on their screen/);
  assert.match((await ask([{ role: 'user', content: 'a hint for the quick check' }], [asked], { anchorQuestion: ANCHOR })).last, /on their screen/);
  // anchored: two asks about the opened question never order the card's answer
  assert.doesNotMatch((await ask([{ role: 'user', content: 'still not getting this question' }], [{ ...asked, hinted: true }], { anchorQuestion: ANCHOR })).last, /on their screen/);
  // the key is worked out in code: never handed over with a hint
  assert.doesNotMatch(hint, /key is|\(B\)/);
  assert.match((await ask([{ role: 'user', content: 'is it B?' }], [asked])).last, /answered B, which is RIGHT/);
  assert.match((await ask([{ role: 'user', content: 'is it A?' }], [asked])).last, /answered A, which is NOT right/);
  assert.doesNotMatch((await ask([{ role: 'user', content: 'why B' }], [{ ...CHECK, asked: true }])).last, /on their screen/); // tapped: never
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

const ANCHORED = { setWork: { ...SET, openedOn: 1 }, anchorQuestion: ANCHOR };
const said = { role: 'tutor', content: 'Q2: the correct answer is B, 3:1. Want Q3 next?' };
test('TUTOR-LOOP-1: a tutor-led walk through the paper never gets the opened question\'s key applied', async () => {
  const walks = [
    [{ role: 'user', content: 'go through the ones I missed' }, said, { role: 'user', content: 'why not A' }],
    [{ role: 'user', content: 'explain Q2' }, said, ...['ok', 'hmm', 'and', 'so', 'why not A'].flatMap((c, i) => (i ? [{ role: 'tutor', content: 'The answer is B.' }, { role: 'user', content: c }] : [{ role: 'user', content: c }]))],
    [{ role: 'user', content: 'now Q3 please' }, { role: 'tutor', content: 'The correct answer is B.' }, { role: 'user', content: 'why not A' }], // Q3 has no text
  ];
  for (const w of walks) {
    const { prompt, last } = await ask(w, undefined, ANCHORED);
    assert.doesNotMatch(last, /The key is final/);
    assert.match(prompt, /moved on to Q[23] of their Quick Practice set/);
  }
  // an offer is not a move: the student is still on the opened question
  const offer = await ask([{ role: 'user', content: 'why is it C' }, { role: 'tutor', content: 'Because r is reduced. Want to go through Q2 next?' }, { role: 'user', content: 'but why not A' }], undefined, ANCHORED);
  assert.doesNotMatch(offer.prompt, /moved on to/);
  // back on the opened question: it is the subject again
  assert.doesNotMatch((await ask([...walks[0], { role: 'tutor', content: 'ok' }, { role: 'user', content: 'back to Q1' }], undefined, ANCHORED)).prompt, /moved on to/);
});

test('TUTOR-LOOP-1: back to the opened question without its number, another source, a set that did not load', async () => {
  const walk = [{ role: 'user', content: 'explain Q2' }, said];
  for (const c of ['ok back to my first question, why not A', 'pehla wala question samjhao']) {
    assert.doesNotMatch((await ask([...walk, { role: 'user', content: c }], undefined, ANCHORED)).prompt, /moved on to/, c);
  }
  assert.doesNotMatch((await ask([{ role: 'user', content: 'solve Q2 from my school test' }], undefined, ANCHORED)).prompt, /moved on to/);
  const missing = [{ role: 'user', content: 'explain Q2' }, { role: 'tutor', content: 'The correct answer is B.' }, { role: 'user', content: 'ok and' }];
  assert.doesNotMatch((await ask(missing, undefined, { anchorQuestion: ANCHOR, setMissing: true })).last, /The key is final/);
  assert.match((await ask(missing, undefined, { anchorQuestion: ANCHOR })).last, /The key is final/);
});

test('TUTOR-PAPER-TEXT-1: in a long paper the question asked about keeps its text whatever its number', async () => {
  const long = { ...SET, openedOn: undefined, questions: Array.from({ length: 38 }, (_x, i) => ({ n: i + 1, result: 'zero', awarded: 0, total: 5, questionText: `Long ${i + 1} `.repeat(120) })) };
  const at = async (order) => (await ask([{ role: 'user', content: 'explain Q36' }], undefined, { setWork: { ...long, order } })).prompt;
  assert.match(await at([36, 37, 38]), /- Q36 \(wrong, 0\/5\): "Long 36/);
  assert.match(await at(undefined), /- Q36 \(wrong, 0\/5\): question text not loaded/);
});

test('TUTOR-LOOP-1: an oversized turn cannot hold the server', async () => {
  const t0 = process.hrtime.bigint();
  await ask([{ role: 'user', content: 'explain Q2' }, { role: 'tutor', content: 'a '.repeat(200000) }, { role: 'user', content: 'q '.repeat(200000) }], undefined, { ...ANCHORED, anchorQuestion: { ...ANCHOR, questionText: `${' '.repeat(120000)}x` } });
  assert.ok(Number(process.hrtime.bigint() - t0) / 1e6 < 1000);
});

test('TUTOR-LOOP-1: marks phrases and other books name no question; the last one asked for wins', async () => {
  for (const c of ['question 2 marks answer how to write', 'explain Q2 of NCERT exercise', 'is question 2 marks or 3', 'why is it C']) {
    assert.doesNotMatch((await ask([{ role: 'user', content: c }], undefined, ANCHORED)).prompt, /moved on to/, c);
  }
  assert.match((await ask([{ role: 'user', content: 'I know Q2, explain Q3' }], undefined, ANCHORED)).prompt, /moved on to Q3/);
});

test('TUTOR-LOOP-1: on another question of the paper, the key of the question they opened about stands down', async () => {
  const thread = [{ role: 'user', content: 'now explain Q2' }, { role: 'tutor', content: 'The correct answer is B, 3:1.' }, { role: 'user', content: 'why not A' }];
  const other = await ask(thread, undefined, { setWork: SET, anchorQuestion: ANCHOR });
  assert.match(other.prompt, /moved on to Q2 of their Quick Practice set/);
  assert.doesNotMatch(other.last, /The key is final/);
  const same = await ask([{ role: 'user', content: 'explain Q2 again' }], undefined, { setWork: { ...SET, openedOn: 2 }, anchorQuestion: ANCHOR });
  assert.doesNotMatch(same.prompt, /moved on to/);
});

test('TUTOR-LOOP-1: the one hint shows no figure; the full answer after it does', async () => {
  const { studentPick, verdict, ...untapped } = CHECK;
  const figures = [{ key: 'monohybrid-cross', label: 'Monohybrid cross of tall and short plants', hasImage: true }];
  const go = async (content, check, extra = {}) => {
    const route = createTutorRoute({
      sendJson: (res, status, body) => { res.status = status; res.body = body; }, readJson: async (req) => req.body,
      callGemini: async () => ({ text: 'Think about the monohybrid cross of tall and short plants.\n[[figure:monohybrid-cross]]', finishReason: 'STOP' }),
      GEMINI_TUTOR_MODEL: 'g', GEMINI_MODEL: 'g', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false, resolveVerifiedUid: async () => 'u1',
    });
    const res = {};
    await route.handleTutorRequest({ body: { subject: 'science', topicKey: 'heredity', topicLabel: 'Heredity', figures, messages: [{ role: 'user', content }], quickChecks: [check], ...extra } }, res);
    return res.body.figure || null;
  };
  const askedNow = { ...untapped, asked: true };
  assert.equal(await go('help me with this question', askedNow), null);
  assert.equal(await go('help me with this question', { ...askedNow, hinted: true }), 'monohybrid-cross');
  assert.equal(await go('explain the monohybrid cross', untapped), 'monohybrid-cross');
  assert.equal(await go('give me a hint for the quick check', askedNow), null);
  assert.equal(await go('give me a hint', { ...CHECK, onScreen: undefined }, { quickChecks: [{ ...CHECK, onScreen: undefined }, askedNow] }), null); // an older tap does not unlock it
  assert.equal(await go('is it A?', untapped), null); // a wrong first guess gets the hint
  assert.equal(await go('is it B?', untapped), 'monohybrid-cross'); // a right one is confirmed and explained
  assert.equal(await go('I still do not get this question', untapped, { anchorQuestion: ANCHOR }), 'monohybrid-cross'); // about the opened question
});
