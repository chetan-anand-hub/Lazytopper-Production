'use strict';
// TUTOR-FIX-1219 (item 4, live 19 Dec, Maths): "Show the diagram" for a tower of 50 m at 30 degrees. In the owner's chat a
// drawing appeared; in the cofounder's it did not and the reply still said "Here is the diagram". Two causes:
//   (a) the numbers were in the TUTOR's own worked example, not in the student's words, so the spec was rejected;
//   (b) a plain "here is the diagram" with nothing shown was not caught by the panel-claim net.
const test = require('node:test');
const assert = require('node:assert');
const { createTutorRoute, honestDrawClaimText, figurePointerKey, inlineFigureText } = require('./tutor.cjs');

function route(text, events = []) {
  const r = createTutorRoute({
    sendJson: (res, status, body) => { res.status = status; res.body = body; },
    readJson: async (req) => req.body,
    callGemini: async () => ({ text, finishReason: 'STOP' }),
    GEMINI_TUTOR_MODEL: 'gemini-2.5-flash', GEMINI_MODEL: 'gemini-2.5-flash', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false,
    telemetry: { increment: (k) => events.push(k) },
  });
  return async (body) => {
    const res = {};
    await r.handleTutorRequest({ body: { subject: 'maths', topicKey: 'some-applications-of-trigonometry', topicLabel: 'Some Applications of Trigonometry', ...body } }, res);
    return res;
  };
}

const EXAMPLE = 'Let AB be the tower of height 50 m, and C a point on the ground where the angle of elevation of the top A is 30 degrees.';
const DRAW = '[[draw]]\n{"kind":"heights","view":"elevation","angle":30,"height":50,"unit":"m"}\n[[/draw]]';

test('the numbers of the tutor\'s OWN earlier worked example can be drawn', async () => {
  const events = [];
  const res = await route(`Here is the diagram.\n${DRAW}\nAB is 50 m and the angle at C is 30 degrees.`, events)({
    messages: [
      { role: 'student', content: 'give me an example of angle of elevation' },
      { role: 'tutor', content: EXAMPLE },
      { role: 'student', content: 'Show the diagram' },
    ],
  });
  assert.equal(res.status, 200);
  assert.ok(res.body.drawing, 'a drawing is returned');
  assert.equal(res.body.drawing.kind, 'heights');
  assert.ok(events.includes('tutor.drawing.heights'));
});

test('a value the model invents in THIS reply is still rejected, and the reply says so', async () => {
  const events = [];
  const res = await route(`Here is the diagram.\n[[draw]]\n{"kind":"heights","view":"elevation","angle":45,"height":70,"unit":"m"}\n[[/draw]]`, events)({
    messages: [{ role: 'student', content: 'give me an example' }, { role: 'tutor', content: EXAMPLE }, { role: 'student', content: 'Show the diagram' }],
  });
  assert.equal(res.body.drawing, undefined);
  assert.ok(!/here is the diagram/i.test(res.body.reply));
  assert.ok(events.includes('tutor.drawing_rejected'));
});

test('"Here is the diagram" with no drawing and no figure is never sent as is', async () => {
  const events = [];
  const res = await route('Here is the diagram for this question.\nAB is the tower and C is the point on the ground.')({
    messages: [{ role: 'student', content: 'Show the diagram' }],
  });
  assert.equal(res.status, 200);
  assert.ok(!/here is the diagram/i.test(res.body.reply), res.body.reply);
  assert.ok(res.body.reply.includes('AB is the tower and C is the point on the ground.'));
  assert.ok(/No drawing came through this time/.test(res.body.reply));
  void events;
});

test('honestDrawClaimText: only a pointer at a shown visual is removed; teaching about "the figure" stays', () => {
  assert.deepEqual(honestDrawClaimText('Here is the diagram: AB is the tower.', false, 'X'), { text: 'AB is the tower.\n\nX', changed: true });
  assert.equal(honestDrawClaimText("I've drawn the figure below.\nUse tan 30.", false, 'X').text, 'Use tan 30.\n\nX');
  assert.equal(honestDrawClaimText('In the figure, AB is the tower.', false, 'X').changed, false);
  assert.equal(honestDrawClaimText('Here is the diagram.', true, 'X').changed, false);
});

// Review of #2167 — real teaching is never stripped.
test('NCERT / numbered-figure / how-to-draw sentences are teaching, never a claim', () => {
  for (const s of [
    'Look at the diagram of the human heart in NCERT Fig 6.10.',
    'Here is how you draw the ray diagram in the exam.',
    'See the graph of V against I in your NCERT.',
  ]) {
    assert.equal(honestDrawClaimText(s, false, 'X').changed, false, s);
  }
});

test('owner ruling 19 Dec: a concept reply with no visual ask and a false "here is the diagram" is cleaned', async () => {
  const res = await route('Angle of elevation is measured up from the horizontal. Here is the diagram for it.')({
    messages: [{ role: 'student', content: 'what is angle of elevation?' }],
  });
  assert.ok(!/here is the diagram/i.test(res.body.reply), res.body.reply);
  assert.ok(res.body.reply.startsWith('Angle of elevation is measured up from the horizontal.'));
});

test('owner ruling 19 Dec: an explanation of a heights-and-distances question draws WITHOUT a visual ask', async () => {
  const res = await route(`AB is the tower, C the point on the ground.\n${DRAW}\nSo tan 30 = 50 / BC.`)({
    messages: [{ role: 'student', content: 'A tower is 50 m high and the angle of elevation of its top is 30 degrees. How far is the point from the foot?' }],
  });
  assert.equal(res.body.drawing && res.body.drawing.kind, 'heights');
  assert.ok(!/No drawing came through/.test(res.body.reply));
});

test('the three exempt sentences survive on a non-visual ask too', async () => {
  const text = 'Look at the diagram of the human heart in NCERT Fig 6.10. Here is how you draw the ray diagram in the exam. See the graph of V against I in your NCERT.';
  const res = await route(text)({ messages: [{ role: 'student', content: 'explain this' }] });
  // The draw-claim net leaves all three; the older panel net (V3) may still turn "look at the diagram" into the NCERT-button pointer.
  assert.ok(res.body.reply.includes('Here is how you draw the ray diagram in the exam.'));
  assert.ok(res.body.reply.includes('See the graph of V against I in your NCERT.'));
  assert.ok(/NCERT/.test(res.body.reply.split('Here is how')[0]));
  assert.ok(!/No drawing came through/.test(res.body.reply));
});

test('Science (Physics): an electricity explanation draws a circuit from the student\'s numbers without an ask', async () => {
  const r = createTutorRoute({
    sendJson: (res, status, body) => { res.status = status; res.body = body; },
    readJson: async (req) => req.body,
    callGemini: async () => ({ text: 'The two resistors share the current.\n[[draw]]\n{"kind":"circuit","arrangement":"series","resistors":[2,4],"voltage":6}\n[[/draw]]', finishReason: 'STOP' }),
    GEMINI_TUTOR_MODEL: 'm', GEMINI_MODEL: 'm', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false, telemetry: { increment: () => {} },
  });
  const res = {};
  await r.handleTutorRequest({ body: { subject: 'science', topicKey: 'electricity', topicLabel: 'Electricity', messages: [{ role: 'student', content: 'A 2 ohm and a 4 ohm resistor are in series across 6 V. Find the current.' }] } }, res);
  assert.equal(res.body.drawing && res.body.drawing.kind, 'circuit');
});

// Delta review of #2167 (probes /tmp/rv2167/net3.cjs).
async function run(subject, topicKey, text, student) {
  const r = createTutorRoute({
    sendJson: (res, s, b) => { res.status = s; res.body = b; }, readJson: async (q) => q.body,
    callGemini: async () => ({ text, finishReason: 'STOP' }), GEMINI_TUTOR_MODEL: 'm', GEMINI_MODEL: 'm', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false, telemetry: { increment: () => {} },
  });
  const res = {};
  await r.handleTutorRequest({ body: { subject, topicKey, topicLabel: topicKey, messages: [{ role: 'student', content: student }] } }, res);
  return res.body.reply;
}

test('pointers at the question\'s OWN figure and "diagram rule" sentences are left alone (both nets)', async () => {
  for (const [subject, topic, text, student] of [
    ['science', 'electricity', 'Look at the circuit diagram in the question: the ammeter is in series.', 'where is the ammeter'],
    ['science', 'light-reflection-and-refraction', 'Here is the ray diagram rule: a ray parallel to the axis passes through F after refraction.', 'rules for lens ray diagram'],
    ['maths', 'some-applications-of-trigonometry', 'Look at the figure given with the question: BC is the shadow.', 'what is BC'],
    ['maths', 'triangles', "In the question's figure, AB is parallel to DE.", 'why similar'],
    ['science', 'life-processes', 'Diagram dekho NCERT mein, stomata ke guard cells phool jaate hain.', 'stomata kaise khulte hain'],
    ['science', 'light-reflection-and-refraction', 'As shown in the figure in your textbook, the ray bends towards the normal.', 'why does light bend'],
  ]) {
    assert.equal(await run(subject, topic, text, student), text, text);
  }
});

test('an UNASKED drawing that fails the number check is skipped silently (no "couldn\'t draw" line)', async () => {
  const reply = await run('maths', 'some-applications-of-trigonometry',
    `AB is the tower and C is the point.\n[[draw]]\n{"kind":"heights","view":"elevation","angle":45,"height":70,"unit":"m"}\n[[/draw]]\nHere is the diagram.`,
    'what is angle of elevation?');
  assert.equal(reply, 'AB is the tower and C is the point.');
});

test('an ASKED drawing that fails the number check still says so honestly', async () => {
  const reply = await run('maths', 'some-applications-of-trigonometry',
    `Here is the diagram.\n[[draw]]\n{"kind":"heights","view":"elevation","angle":45,"height":70,"unit":"m"}\n[[/draw]]`,
    'Show the diagram');
  assert.ok(/couldn't draw that accurately/.test(reply), reply);
});

// Owner ruling 19 Dec 08:58: a pointer at a figure SHOWS that figure (this chapter's catalogue only).
async function runFig(subject, topicKey, text, student, figures) {
  const r = createTutorRoute({
    sendJson: (res, s, b) => { res.status = s; res.body = b; }, readJson: async (q) => q.body,
    callGemini: async () => ({ text, finishReason: 'STOP' }), GEMINI_TUTOR_MODEL: 'm', GEMINI_MODEL: 'm', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false, telemetry: { increment: () => {} },
  });
  const res = {};
  await r.handleTutorRequest({ body: { subject, topicKey, topicLabel: topicKey, figures, messages: [{ role: 'student', content: student }] } }, res);
  return res.body;
}
const CC = [
  { key: 'structure-of-a-neuron', label: 'Structure of a neuron (dendrite, cell body, axon, synapse)', hasImage: true, hasNcertPage: true },
  { key: 'plant-hormones', label: 'Plant hormones (auxin, gibberellin, cytokinin, abscisic acid)', hasImage: false, hasNcertPage: true },
];

test('neuron (Control & Coordination): the pointer attaches the neuron figure inline, never the generic button', async () => {
  const b = await runFig('science', 'control-and-coordination', 'See the diagram of the neuron: the dendrites receive the signal.', 'what are dendrites', CC);
  assert.equal(b.figure, 'structure-of-a-neuron');
  assert.ok(b.reply.includes('The dendrites receive the signal.'));
  assert.ok(b.reply.endsWith("Here's the NCERT diagram:"), b.reply);
  assert.ok(!/NCERT Ch/.test(b.reply));
});

test('a concept with only an NCERT page: the pointer becomes the "See Fig. on NCERT" page button', async () => {
  const b = await runFig('science', 'control-and-coordination', 'Look at the figure of plant hormones: auxin makes the shoot bend.', 'what does auxin do', CC);
  assert.equal(b.figure, 'plant-hormones');
  assert.ok(b.reply.includes('See Fig. on NCERT'), b.reply);
  assert.ok(!/NCERT Ch/.test(b.reply));
});

test('a figure this chapter does not have: the generic NCERT Ch line, no figure from elsewhere', async () => {
  const b = await runFig('science', 'control-and-coordination', 'See the diagram of the human heart: it has four chambers.', 'heart?', CC);
  assert.equal(b.figure, null);
  assert.ok(/NCERT Ch/.test(b.reply), b.reply);
});

test('a Maths reply with no figure pointer is unaffected', async () => {
  const text = 'Use tan 30 = height / distance, so distance = 50 / tan 30.';
  const b = await runFig('maths', 'some-applications-of-trigonometry', text, 'how far is it', []);
  assert.equal(b.reply, text);
  assert.equal(b.figure, null);
});

// Review of 202c3fb (probes /tmp/rv2167/fig4.cjs).
const CC3 = [
  ...CC,
  { key: 'reflex-arc', label: 'Reflex arc (receptor, sensory neuron, relay neuron, motor neuron, effector)', hasImage: true, hasNcertPage: true },
];

test('the owner\'s case: "See the diagram of the neuron." picks the neuron figure over the reflex arc (head noun, no tie)', async () => {
  assert.equal(figurePointerKey('See the diagram of the neuron.', CC3), 'structure-of-a-neuron');
  assert.equal(figurePointerKey('See the diagram of the reflex arc: the spinal cord relays.', CC3), 'reflex-arc');
  const b = await runFig('science', 'control-and-coordination', 'See the diagram of the neuron: the dendrites receive the signal.', 'tell me more', CC3);
  assert.equal(b.figure, 'structure-of-a-neuron');
});

test('weak or exempt pointers attach nothing', async () => {
  assert.equal(figurePointerKey('Look at the diagram of the body: the cell sends signals.', CC3), null);
  assert.equal(figurePointerKey('In the exam, look at the diagram of a neuron you draw: label the axon.', CC3), null);
  const b = await runFig('science', 'control-and-coordination', 'In the exam, look at the diagram of a neuron you draw: label the axon.', 'how to label', CC3);
  assert.equal(b.figure, null);
  assert.equal(b.reply, 'In the exam, look at the diagram of a neuron you draw: label the axon.');
});

test('Hinglish pointers are recognised', () => {
  assert.equal(figurePointerKey('Neuron ka diagram dekho: dendrites signal lete hain.', CC3), 'structure-of-a-neuron');
  assert.equal(figurePointerKey('Reflex arc ka diagram dekhiye.', CC3), 'reflex-arc');
  assert.equal(honestDrawClaimText('Diagram mein dekho: signal aage jaata hai.', false, 'X').changed, true);
});

test('inlineFigureText never rewrites a sentence about the question\'s own figure', async () => {
  const t = 'Look at the figure given with the question: X is the axon.';
  assert.equal(inlineFigureText(t).changed, false);
  const b = await runFig('science', 'control-and-coordination', t, 'what is the axon of a neuron', CC3);
  assert.ok(b.reply.startsWith(t), b.reply);
});
