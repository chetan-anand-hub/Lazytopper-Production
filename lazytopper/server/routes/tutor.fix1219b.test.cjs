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

/* Review of #2169 — probes as tests */
test('review 1: a length bound to the wrong noun never draws', () => {
  assert.equal(autoHeightsSpec('A boy 1.5 m tall sees a tower at 60°. How far is the tower?'), null);
  assert.equal(autoHeightsSpec('A wall 5 m high; the ladder makes 30° with the ground. How long is the ladder?'), null);
  assert.equal(autoHeightsSpec('A ladder leans against a 6 m wall at 60 degrees.'), null);
  assert.equal(autoHeightsSpec('A 10 m ladder and a 20 m tower, the angle is 30 degrees.'), null);
  assert.deepEqual(autoHeightsSpec('From a point 40 m from the foot of a tower, the angle of elevation of its top is 30°.'), { kind: 'heights', view: 'elevation', angle: 30, distance: 40, unit: 'm' });
  assert.deepEqual(autoHeightsSpec('A pole 20 m high casts a shadow when the sun is at 45 degrees.'), { kind: 'heights', view: 'elevation', angle: 45, height: 20, unit: 'm' });
});

test('review 1: the observer case through the route draws nothing', async () => {
  const b = await run({ student: 'A boy 1.5 m tall sees a tower at 60°. How far is the tower?', reply: 'We need the tower height too.' });
  assert.equal(b.drawing, undefined);
});

test('review 2: advice about NCERT with no quotation is never touched', () => {
  for (const t of ['Learn the exact NCERT definition from your book.', 'The NCERT definition reads differently, so check it.']) {
    assert.equal(honestNcertQuote(t, '').changed, false, t);
  }
  const colon = honestNcertQuote('Exact NCERT wording:\n"A reflex action is a sudden involuntary response."', '');
  assert.equal(colon.text, 'In simple words:\n"A reflex action is a sudden involuntary response."');
});

test('review 5: general CBSE marking keeps its tags; stated marks (student or the tutor\'s own question) keep step marks', async () => {
  const chem = 'In CBSE marking, the balanced equation earns ½ mark and the state symbols earn ½ mark.\nZn + H2SO4 → ZnSO4 + H2 (½ mark)';
  assert.equal(stripInventedMarks(chem).changed, false);
  const own = 'In a 3-mark question, each step carries 1 mark.\nStep 1: sin 60° = h / 10 (1 mark)';
  const b = await run({ student: LADDER, reply: own });
  assert.equal(b.reply, own);
  // no marks anywhere: the per-step claims still go
  const none = await run({ student: LADDER, reply: 'Step 1: sin 60° = h / 10 (1 mark)' });
  assert.equal(none.reply, 'Step 1: sin 60° = h / 10');
});

test('review 4: caption words alone never attach on one shared word; the electrolysis question attaches Fig 1.6', () => {
  const F = [
    { key: 'types-of-reactions', label: 'Types of reactions (combination, decomposition, displacement, double displacement)', hasNcertPage: true, hasImage: true, captionCues: ['electrolysis', 'water', 'decomposition', 'precipitate'] },
    { key: 'oxidation-and-reduction', label: 'Oxidation and reduction (redox)', hasNcertPage: true, hasImage: true, cues: ['redox'] },
  ];
  const auto = (s) => resolveAutoFigure({ studentText: s, replyText: '', figures: F, shownKeys: [], conceptLabel: '', studentTexts: [s] });
  assert.equal(auto('what is the formula of water'), null);
  assert.equal(auto('why do we need water daily'), null);
  assert.equal(auto('When current is passed through water, why does one test tube collect double the gas of the other?'), 'types-of-reactions');
  // two caption words reach the strong bar on their own
  assert.equal(auto('explain the electrolysis of water'), 'types-of-reactions');
});

/* Coverage follow-up (owner: Maths draws unasked) — the three NCERT-shaped setups that drew nothing */
test('coverage: the observer at ground level, the kite at a height, and the rope to a pole all draw', () => {
  assert.deepEqual(autoHeightsSpec('A man is 30 m away from a tower and sees its top at an angle of elevation of 60°.'), { kind: 'heights', view: 'elevation', angle: 60, distance: 30, unit: 'm' });
  assert.deepEqual(autoHeightsSpec('A kite is flying at a height of 60 m above the ground. The string attached to the kite is tied to a point on the ground and makes 60° with the ground.'), { kind: 'heights', view: 'elevation', angle: 60, height: 60, unit: 'm' });
  assert.deepEqual(autoHeightsSpec('A circus artist is climbing a 20 m long rope, which is tightly stretched and tied from the top of a vertical pole to the ground. Find the height of the pole, if the angle made by the rope with the ground level is 30°.'), { kind: 'heights', view: 'elevation', angle: 30, slant: 20, unit: 'm' });
  // every nothing-case stays nothing
  for (const q of [
    'A boy 1.5 m tall sees a tower at 60°. How far is the tower?',
    'A wall 5 m high; the ladder makes 30° with the ground. How long is the ladder?',
    'A ladder leans against a 6 m wall at 60 degrees.',
    'A 10 m ladder and a 20 m tower, the angle is 30 degrees.',
    'What is an angle of elevation?',
    'Two towers of 30 m and 60 m, angle 45 degrees',
  ]) assert.equal(autoHeightsSpec(q), null, q);
});

/* Review of 3e66fb6 — the reviewer's 20 heights phrasings (h2.cjs), verbatim: each draws exactly its role or nothing */
const H2 = [
 // [text, expected role or null]
 ['The angle of elevation of the top of a tower from a point on the ground, which is 30 m away from the foot of the tower, is 30°. Find the height of the tower.', 'distance'],
 ['A tower stands vertically on the ground. From a point on the ground which is 15 m away from the foot of the tower, the angle of elevation of the top of the tower is found to be 60°. Find the height of the tower.', 'distance'],
 ['A kite is flying at a height of 60 m above the ground. The string attached to the kite is tied to a point on the ground and makes 60° with the ground. Find the length of the string.', 'height'],
 ['A kite is flying with a string of 100 m making 60° with the ground. Find its height.', 'slant'],
 ['A 10 m ladder leans against a wall and makes 60 degrees with the ground. How high does it reach?', 'slant'],
 ['A ladder makes an angle of 60° with the ground when placed against a wall. If the foot of the ladder is 2 m away from the wall, find the length of the ladder.', 'distance'],
 ['The shadow of a tower is 20 m long when the sun\'s altitude (angle of elevation) is 60°. Find the height of the tower.', 'distance'],
 ['A pole 6 m high casts a shadow 2√3 m long on the ground. Find the angle of elevation of the sun.', null],
 ['From the top of a 7 m high building, the angle of elevation of the top of a cable tower is 60° and the angle of depression of its foot is 45°.', null],
 ['From the top of a building 60 m high the angle of depression of a car on the road is 30°. How far is the car from the building?', 'height'],
 ['A man is 30 m away from a tower. The angle of elevation of the top of the tower from his eye is 60°. Find the height.', 'distance'],
 ['An observer 1.5 m tall is 28.5 m away from a chimney. The angle of elevation of the top of the chimney from her eyes is 45°.', null],
 ['A boy 1.5 m tall sees a tower at 60°', null],
 ['A wall 5 m high; the ladder makes 30°', null],
 ['A tree breaks due to storm and the broken part bends so that the top of the tree touches the ground making an angle 30° with it. The distance between the foot of the tree to the point where the top touches the ground is 8 m.', null],
 ['The angle of elevation of the top of a 50 m high lighthouse from a ship is 30°. How far is the ship?', 'height'],
 ['A circus artist is climbing a 20 m long rope, which is tightly stretched and tied from the top of a vertical pole to the ground. Find the height of the pole, if the angle made by the rope with the ground level is 30°.', 'slant'],
 ['A contractor plans to install a slide of length 3 m inclined at 30° to the ground for children.', 'slant?'],
 ['From a point P on the ground the angle of elevation of the top of a 10 m tall building is 30°.', 'height'],
 ['The angle of depression of a boat from the top of a 75 m high lighthouse is 30°.', 'height'],
];
test('h2 table: 13 draw with the right role, the rest draw nothing, none wrong', () => {
  let drew = 0;
  for (const [q, exp] of H2) {
    const r = autoHeightsSpec(q);
    const n = r && normalizeDrawSpec(JSON.stringify(r), { subject: 'maths', topicKey: 'some-applications-of-trigonometry', sourceText: q });
    const role = r ? ['slant', 'height', 'distance'].find((k) => k in r) : null;
    if (r && n && n.ok) {
      drew += 1;
      assert.equal(role, exp, q);
    } else {
      assert.ok(exp === null || exp === 'slant?', `missed: ${q}`);
    }
  }
  assert.equal(drew, 13);
});

test('"at a height of" from a viewpoint, and a second person, draw nothing', () => {
  for (const q of [
    'A man whose eyes are at a height of 1.5 m sees the top of a tower at 30°.',
    'A man whose eye level is at a height of 1.6 m sees the top of a tower at 30°.',
    'A boy on a platform at a height of 2 m sees a kite at 60°.',
    'From a window at a height of 15 m, the angle of elevation of the top of a tower is 30°.',
    'A man is 30 m away from a tower; his friend sees it at 60°.',
  ]) assert.equal(autoHeightsSpec(q), null, q);
});

/* Review of ab3c75a — the unasked path is a WHITELIST. Every trap found so far draws nothing; the templates still draw. */
const MUST_DRAW_NOTHING = [
  'From the top of a 60 m high building, the angle of elevation of the top of a tower is 30°.',
  'From the top of a 10 m building the angle of depression of the top of a pole is 30°.',
  'A statue 1.6 m tall stands on a pedestal. From a point on the ground the angle of elevation of the top of the statue is 60°.',
  'A flagstaff stands on the top of a 5 m high building. From a point on the ground the angle of elevation of the top of the flagstaff is 60°.',
  'A man whose eyes are at a height of 1.5 m sees the top of a tower at 30°.',
  'A man whose eye level is at a height of 1.6 m sees the top of a tower at 30°.',
  'A boy on a platform at a height of 2 m sees a kite at 60°.',
  'From a window at a height of 15 m, the angle of elevation of the top of a tower is 30°.',
  'A man is 30 m away from a tower; his friend sees it at 60°.',
  'A boy 1.5 m tall sees a tower at 60°. How far is the tower?',
  'A wall 5 m high; the ladder makes 30° with the ground. How long is the ladder?',
  'A ladder leans against a 6 m wall at 60 degrees.',
  'A 10 m ladder and a 20 m tower, the angle is 30 degrees.',
  'What is an angle of elevation?',
  'Two towers of 30 m and 60 m, angle 45 degrees',
  'A tree breaks due to storm and the broken part bends so that the top of the tree touches the ground making an angle 30° with it. The distance between the foot of the tree to the point where the top touches the ground is 8 m.',
];
const MUST_DRAW = [
  ['A man is 30 m away from a tower and sees its top at an angle of elevation of 60°.', 'distance'],
  ['A kite is flying at a height of 60 m above the ground. The string attached to the kite is tied to a point on the ground and makes 60° with the ground.', 'height'],
  ['A circus artist is climbing a 20 m long rope, which is tightly stretched and tied from the top of a vertical pole to the ground. Find the height of the pole, if the angle made by the rope with the ground level is 30°.', 'slant'],
  [LADDER, 'slant'],
  ['A tower is 50 m high and the angle of elevation of its top is 30°.', 'height'],
  ['The shadow of a pole is 20 m long when the sun is at 45 degrees.', 'distance'],
  ['From a point 40 m from the foot of a tower, the angle of elevation of its top is 30°.', 'distance'],
  ['A kite is flying with a string of 100 m at 60 degrees.', 'slant'],
  // a length modifying the structure is its height, before any shadow / distance word
  ['When the sun is at an angle of elevation of 30°, the shadow of a 12 m tower is to be found.', 'height'],
  ['Find the shadow of a 12 m pole when the sun is at 60°.', 'height'],
  ['The distance of a 30 m tower from a point on the ground is to be found if the angle of elevation of its top is 45°.', 'height'],
  // a length directly followed by "shadow" is the ground distance (before the structure binding)
  ['A tower casts a 12 m shadow when the sun is at 60°.', 'distance'],
  ['There is a 30 m long shadow of a tower when the sun is at 30°.', 'distance'],
  ['A 12 m shadow is cast by a pole when the sun is at 45°.', 'distance'],
  ['From a point 30 m from a tower, the angle of elevation of its top is 60°.', 'distance'],
];
test('whitelist: every trap draws nothing', () => {
  for (const q of MUST_DRAW_NOTHING) assert.equal(autoHeightsSpec(q), null, q);
});
test('whitelist: the templates still draw with the right role', () => {
  for (const [q, role] of MUST_DRAW) {
    const r = autoHeightsSpec(q);
    assert.ok(r, q);
    assert.ok(role in r, `${q} -> ${JSON.stringify(r)}`);
  }
});
