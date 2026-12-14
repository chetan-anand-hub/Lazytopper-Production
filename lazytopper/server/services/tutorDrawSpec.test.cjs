/**
 * tutorDrawSpec.test.cjs — TUTOR-VISUAL-1 V6: accurate drawings only (owner ruling 13 Dec 2026).
 * Run: `node --test server/services/tutorDrawSpec.test.cjs`
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { drawKindsFor, extractDrawBlock, normalizeDrawSpec } = require('./tutorDrawSpec.cjs');
const { createTutorRoute } = require('../routes/tutor.cjs');

const maths = (block, sourceText, topicKey = 'quadratic-equations') => normalizeDrawSpec(JSON.stringify(block), { subject: 'maths', topicKey, sourceText });

test('kinds per chapter: maths all, three physics chapters theirs, biology / chemistry none', () => {
  assert.ok(drawKindsFor('maths', 'quadratic-equations').includes('graph'));
  assert.deepEqual(drawKindsFor('science', 'electricity'), ['circuit']);
  assert.deepEqual(drawKindsFor('science', 'light-reflection-and-refraction'), ['ray']);
  assert.deepEqual(drawKindsFor('science', 'life-processes'), []);
  assert.deepEqual(drawKindsFor('science', 'carbon-and-its-compounds'), []);
});

test('the live case: "draw the graph of y = x^2 - 5x + 6" -> an exact quadratic spec', () => {
  const r = maths({ kind: 'graph', fns: [{ type: 'quadratic', a: 1, b: -5, c: 6 }] }, 'draw the graph of y = x^2 - 5x + 6');
  assert.equal(r.ok, true);
  assert.deepEqual(r.spec.fns, [{ type: 'quadratic', a: 1, b: -5, c: 6 }]);
});

test('values must be the student\'s own numbers (an invented coefficient is refused)', () => {
  const r = maths({ kind: 'graph', fns: [{ type: 'quadratic', a: 1, b: -7, c: 6 }] }, 'draw y = x^2 - 5x + 6');
  assert.equal(r.ok, false);
  assert.match(r.reason, /not from the student's numbers: -7/);
});

test('impossible mathematics is refused: triangle inequality, tangent from inside, prime factor tree', () => {
  assert.equal(normalizeDrawSpec(JSON.stringify({ kind: 'triangle', sides: { AB: 2, BC: 3, CA: 7 } }), { subject: 'maths', topicKey: 'triangles', sourceText: '2 3 7' }).ok, false);
  assert.equal(normalizeDrawSpec(JSON.stringify({ kind: 'circle', r: 5, tangentFrom: { d: 4 } }), { subject: 'maths', topicKey: 'circles', sourceText: '5 4' }).ok, false);
  assert.equal(normalizeDrawSpec(JSON.stringify({ kind: 'factorTree', n: 97 }), { subject: 'maths', topicKey: 'real-numbers', sourceText: '97' }).ok, false);
});

test('computed facts are exact: section point, tangent length, factor tree, SAS triangle, ogive', () => {
  const sec = normalizeDrawSpec(JSON.stringify({ kind: 'coords', points: [{ label: 'A', x: 1, y: 2 }, { label: 'B', x: 7, y: 5 }], section: { from: 'A', to: 'B', m: 1, n: 2 } }), { subject: 'maths', topicKey: 'coordinate-geometry', sourceText: 'A(1, 2) B(7, 5) ratio 1:2' });
  assert.deepEqual([sec.spec.section.x, sec.spec.section.y], [3, 3]);
  const c = normalizeDrawSpec(JSON.stringify({ kind: 'circle', r: 5, tangentFrom: { d: 13 } }), { subject: 'maths', topicKey: 'circles', sourceText: 'radius 5, OP = 13' });
  assert.equal(c.spec.tangentFrom.length, 12);
  const f = normalizeDrawSpec(JSON.stringify({ kind: 'factorTree', n: 3825 }), { subject: 'maths', topicKey: 'real-numbers', sourceText: '3825' });
  assert.equal(f.spec.steps.reduce((p, s) => p * s.prime, 1) * f.spec.steps[f.spec.steps.length - 1].rest, 3825);
  const t = normalizeDrawSpec(JSON.stringify({ kind: 'triangle', sides: { AB: 3, BC: 4 }, angles: { B: 90 } }), { subject: 'maths', topicKey: 'triangles', sourceText: 'AB = 3, BC = 4, angle B = 90' });
  assert.equal(t.spec.b, 5);
  const o = normalizeDrawSpec(JSON.stringify({ kind: 'ogive', classes: [[0, 10], [10, 20], [20, 30]], freq: [5, 8, 3] }), { subject: 'maths', topicKey: 'statistics', sourceText: '0-10 5, 10-20 8, 20-30 3' });
  assert.deepEqual(o.spec.cumulative, [5, 13, 16]);
});

test('physics with the real formulas: concave mirror u = 25, f = 15 -> v = -37.5, m = -1.5; series circuit', () => {
  const r = normalizeDrawSpec(JSON.stringify({ kind: 'ray', element: 'concave-mirror', f: 15, u: 25 }), { subject: 'science', topicKey: 'light-reflection-and-refraction', sourceText: 'object 25 cm, focal length 15 cm' });
  assert.equal(r.spec.v, -37.5);
  assert.equal(r.spec.m, -1.5);
  assert.equal(r.spec.real, true);
  const lens = normalizeDrawSpec(JSON.stringify({ kind: 'ray', element: 'convex-lens', f: 10, u: 5 }), { subject: 'science', topicKey: 'light-reflection-and-refraction', sourceText: 'f 10 cm u 5 cm' });
  assert.equal(lens.spec.v, -10);
  assert.equal(lens.spec.m, 2);
  assert.equal(lens.spec.real, false);
  const k = normalizeDrawSpec(JSON.stringify({ kind: 'circuit', arrangement: 'parallel', resistors: [6, 3], voltage: 6 }), { subject: 'science', topicKey: 'electricity', sourceText: '6 ohm and 3 ohm in parallel across 6 V' });
  assert.equal(k.spec.req, 2);
  assert.equal(k.spec.current, 3);
});

test('biology is never drawn', () => {
  const r = normalizeDrawSpec(JSON.stringify({ kind: 'graph', fns: [{ type: 'linear', m: 2, c: 3 }] }), { subject: 'science', topicKey: 'life-processes', sourceText: '2 3' });
  assert.equal(r.ok, false);
});

test('extractDrawBlock strips the block (fenced too) and returns its JSON', () => {
  const out = extractDrawBlock('Here it is.\n```\n[[draw]]\n```json\n{"kind":"apLine","a":3,"d":4}\n```\n[[/draw]]\n```\nIt goes up by 4.');
  assert.equal(out.text, 'Here it is.\n\nIt goes up by 4.');
  assert.deepEqual(JSON.parse(out.block), { kind: 'apLine', a: 3, d: 4 });
});

function route(text, events = []) {
  const r = createTutorRoute({
    sendJson: (res, status, body) => { res.status = status; res.body = body; },
    readJson: async (req) => req.body,
    callGemini: async () => ({ text, finishReason: 'STOP' }),
    GEMINI_TUTOR_MODEL: 'm', GEMINI_MODEL: 'm', ACTIVE_PROVIDER: 'gemini', isStubMode: () => false,
    telemetry: { increment: (k) => events.push(k) },
  });
  return async (body) => { const res = {}; await r.handleTutorRequest({ body, headers: {} }, res); return res; };
}

test('route: a valid spec rides the reply as `drawing`; an invalid one is not shown and the reply says so', async () => {
  const ask = route('Here is the graph.\n[[draw]]\n{"kind":"graph","fns":[{"type":"quadratic","a":1,"b":-5,"c":6}]}\n[[/draw]]');
  const ok = await ask({ subject: 'maths', topicKey: 'quadratic-equations', topicLabel: 'Quadratic Equations', messages: [{ role: 'student', content: 'draw the graph of y = x^2 - 5x + 6' }] });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.drawing.kind, 'graph');
  assert.doesNotMatch(ok.body.reply, /draw|kind/);
  const bad = await route('Here.\n[[draw]]\n{"kind":"graph","fns":[{"type":"quadratic","a":1,"b":-9,"c":6}]}\n[[/draw]]')({ subject: 'maths', topicKey: 'quadratic-equations', topicLabel: 'Quadratic Equations', messages: [{ role: 'student', content: 'draw y = x^2 - 5x + 6' }] });
  assert.equal(bad.body.drawing, undefined);
  assert.match(bad.body.reply, /couldn't draw that accurately/);
});

test('review #4 an unclosed block (truncated reply) and a stray closer never leak raw JSON', () => {
  const cut = extractDrawBlock('Here is the line.\n[[draw]]\n{"kind":"graph","fns":[{"type":"linear","m":2,');
  assert.equal(cut.text, 'Here is the line.');
  assert.equal(cut.block, '{"kind":"graph","fns":[{"type":"linear","m":2,');
  const stray = extractDrawBlock('Done.\n[[/draw]]\nNext step.');
  assert.equal(stray.text, 'Done.\n\nNext step.');
  assert.equal(stray.block, null);
});

test('review #3/#4 route: a rejected or truncated spec removes the sentence pointing at it; the honest line stays', async () => {
  const body = { subject: 'maths', topicKey: 'quadratic-equations', topicLabel: 'Quadratic Equations', messages: [{ role: 'student', content: 'draw y = x^2 - 5x + 6' }] };
  const bad = await route("Here's the graph — it cuts the x-axis at 2 and 3.\n[[draw]]\n{\"kind\":\"graph\",\"fns\":[{\"type\":\"quadratic\",\"a\":1,\"b\":-9,\"c\":6}]}\n[[/draw]]\nThe roots are where y = 0.")(body);
  assert.equal(bad.body.drawing, undefined);
  assert.doesNotMatch(bad.body.reply, /Here's the graph/);
  assert.match(bad.body.reply, /The roots are where y = 0\./);
  assert.match(bad.body.reply, /couldn't draw that accurately/);
  const cut = await route('Look at the graph below.\n[[draw]]\n{"kind":"graph","fns":[{"type":')(body);
  assert.equal(cut.body.drawing, undefined);
  assert.doesNotMatch(cut.body.reply, /kind|fns|\[\[|graph below/);
  assert.match(cut.body.reply, /couldn't draw that accurately/);
});

test('review #5 a valid drawing keeps its "beside us" sentence (the drawing IS on screen)', async () => {
  const ok = await route('Look at the graph beside us: it cuts the x-axis at 2 and 3.\n[[draw]]\n{"kind":"graph","fns":[{"type":"quadratic","a":1,"b":-5,"c":6}]}\n[[/draw]]')({ subject: 'maths', topicKey: 'quadratic-equations', topicLabel: 'Quadratic Equations', messages: [{ role: 'student', content: 'draw y = x^2 - 5x + 6' }] });
  assert.equal(ok.body.drawing.kind, 'graph');
  assert.match(ok.body.reply, /Look at the graph beside us/);
});
