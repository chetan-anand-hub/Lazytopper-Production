'use strict';
// TUTOR-FIX-1219 (item 4, live 19 Dec, Maths): "Show the diagram" for a tower of 50 m at 30 degrees. In the owner's chat a
// drawing appeared; in the cofounder's it did not and the reply still said "Here is the diagram". Two causes:
//   (a) the numbers were in the TUTOR's own worked example, not in the student's words, so the spec was rejected;
//   (b) a plain "here is the diagram" with nothing shown was not caught by the panel-claim net.
const test = require('node:test');
const assert = require('node:assert');
const { createTutorRoute, honestDrawClaimText } = require('./tutor.cjs');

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

test('the net runs only when the student asked to SEE something', async () => {
  const res = await route('Here is the diagram idea in words: AB is the tower.')({
    messages: [{ role: 'student', content: 'what is angle of elevation?' }],
  });
  assert.equal(res.body.reply, 'Here is the diagram idea in words: AB is the tower.');
});
