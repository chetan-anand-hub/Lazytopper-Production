'use strict';
// TUTOR-FIX-1219b — the live production test of 19 Dec (owner's account), fixtures from the exact sentences seen.
const test = require('node:test');
const assert = require('node:assert');
const { createTutorRoute, stripInventedMarks, honestNcertQuote, inlineFigureText, marksStatedIn, resolveAutoFigure } = require('./tutor.cjs');
const { autoHeightsSpec, normalizeDrawSpec } = require('../services/tutorDrawSpec.cjs');

async function run({ subject = 'maths', topicKey = 'trigonometry', reply, student, figures = [], extra = {} }) {
  const events = [];
  const r = createTutorRoute({
    sendJson: (res, s, b) => { res.status = s; res.body = b; }, readJson: async (q) => q.body,
    callGemini: async () => ({ text: reply, finishReason: 'STOP' }), GEMINI_TUTOR_MODEL: 'm', GEMINI_MODEL: 'm', ACTIVE_PROVIDER: 'gemini',
    isStubMode: () => false, telemetry: { increment: (k) => events.push(k) },
  });
  const res = {};
  await r.handleTutorRequest({ body: { subject, topicKey, topicLabel: topicKey, figures, messages: [{ role: 'student', content: student }], ...extra } }, res);
  return { ...res.body, events };
}

const LADDER = 'A 10 m ladder leans against a wall and makes 60 degrees with the ground. How high up the wall does it reach?';

/* 1 — Maths draws its own figure, unasked */
test('1: the ladder question draws a heights figure with NO visual ask (slant 10 m, 60 degrees)', async () => {
  const b = await run({ student: LADDER, reply: 'Let the ladder reach h m up the wall. sin 60° = h / 10, so h = 10 × √3/2 = 5√3 ≈ 8.66 m.' });
  assert.equal(b.drawing && b.drawing.kind, 'heights');
  assert.equal(b.drawing.slant, 10);
  assert.equal(b.drawing.angle, 60);
  assert.ok(b.events.includes('tutor.drawing_auto.heights'));
});

test('1: setups are read only when every role is clear; a concept question draws nothing', () => {
  assert.deepEqual(autoHeightsSpec('A tower is 50 m high and the angle of elevation of its top is 30°.'), { kind: 'heights', view: 'elevation', angle: 30, height: 50, unit: 'm' });
  assert.deepEqual(autoHeightsSpec('The shadow of a pole is 20 m long when the sun is at 45 degrees.'), { kind: 'heights', view: 'elevation', angle: 45, distance: 20, unit: 'm' });
  assert.equal(autoHeightsSpec('A kite is flying with a string of 100 m at 60 degrees.').slant, 100);
  assert.equal(autoHeightsSpec('What is an angle of elevation?'), null);
  assert.equal(autoHeightsSpec('Two towers of 30 m and 60 m, angle 45 degrees'), null); // two lengths: never guessed
  // every value still comes from the student's words
  const raw = autoHeightsSpec(LADDER);
  assert.equal(normalizeDrawSpec(JSON.stringify(raw), { subject: 'maths', topicKey: 'trigonometry', sourceText: LADDER }).ok, true);
});

test('1: no auto drawing in Science, and none when the student said no diagram', async () => {
  const sci = await run({ subject: 'science', topicKey: 'light-reflection-and-refraction', student: 'A 10 m ladder at 60 degrees', reply: 'ok' });
  assert.equal(sci.drawing, undefined);
  const no = await run({ student: `${LADDER} No diagram please.`, reply: 'h = 5√3 m.' });
  assert.equal(no.drawing, undefined);
});

/* 2 — invented mark splits */
test('2: per-step mark claims are stripped when the question states no marks', async () => {
  const reply = 'Step 1: sin 60° = h / 10. This earns ½ mark.\nStep 2: h = 10 × √3/2 (½ mark)\nStep 3: h = 5√3 m — 1 mark.\nSo the ladder reaches 5√3 m.';
  const b = await run({ student: LADDER, reply });
  assert.ok(!/½\s*mark|1\s*mark/i.test(b.reply), b.reply);
  assert.ok(b.reply.includes('Step 2: h = 10 × √3/2'));
  assert.ok(b.reply.includes('So the ladder reaches 5√3 m.'));
});

test('2: kept when the question states its marks, and never touches the student\'s own lost marks', async () => {
  const b = await run({ student: `${LADDER} (3 marks)`, reply: 'Step 1: sin 60° = h / 10 (1 mark)' });
  assert.ok(b.reply.includes('(1 mark)'));
  assert.equal(marksStatedIn(['Solve this 2-mark question']), true);
  const lost = 'You lost 7 marks in total in Trigonometry.';
  assert.equal(stripInventedMarks(lost).changed, false);
});

/* 4 — the chemistry figure, matched on its caption words too */
test('4: the electrolysis question attaches the chapter figure (caption cues: electrolysis, water)', () => {
  const F = [
    { key: 'types-of-reactions', label: 'Types of reactions (combination, decomposition, displacement, double displacement)', hasNcertPage: true, hasImage: true, cues: ['electrolysis', 'water', 'decomposition', 'precipitate'] },
    { key: 'oxidation-and-reduction', label: 'Oxidation and reduction (redox)', hasNcertPage: true, hasImage: true, cues: ['redox', 'magnesium', 'oxidised'] },
  ];
  const key = resolveAutoFigure({
    studentText: 'When current is passed through water, why does one test tube collect double the gas of the other?',
    replyText: 'Water splits into hydrogen and oxygen in a 2:1 ratio by volume.', figures: F, shownKeys: [], conceptLabel: '',
  });
  assert.equal(key, 'types-of-reactions');
});

/* 5 — fabricated NCERT quotes */
test('5: "the exact NCERT definition" claim is dropped unless the words were given to the tutor', () => {
  const live = 'Here is the exact NCERT definition to memorise: "A reflex action is a sudden, involuntary response to a stimulus, bypassing conscious thought."';
  const r = honestNcertQuote(live, 'system prompt without that text');
  assert.equal(r.changed, true);
  assert.ok(r.text.startsWith('In simple words: "A reflex action'));
  assert.ok(!/exact NCERT/i.test(r.text));
  // the same words supplied to the tutor (our NCERT source) keep the claim
  const given = 'A reflex action is a sudden, involuntary response to a stimulus, bypassing conscious thought.';
  assert.equal(honestNcertQuote(live, `... ${given} ...`).changed, false);
  assert.equal(honestNcertQuote('Learn the exact line from your NCERT.', '').changed, false);
});

/* 6 — the redundant button line when the figure is already inline */
test('6: "Tap the NCERT page button under this answer to see the real figure" becomes "Here\'s the NCERT diagram:"', () => {
  const r = inlineFigureText('The gas at the cathode is hydrogen. Tap the NCERT page button under this answer to see the real figure.');
  assert.equal(r.text, "The gas at the cathode is hydrogen.\n\nHere's the NCERT diagram:");
});
