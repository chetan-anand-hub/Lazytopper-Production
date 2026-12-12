'use strict';
// C12-GRADER-RULES-1 · long-sheet eval 12 Dec 2026 (synthetic Class 12 Full-Length Paper 1 TS12S-FM-01, 21 pages) — offline replays of
// the two failures, rebuilt from the logged steps (c12Replay.longsheet-fm01.fixture.json, see its _about):
//   Q35 — a wrong integration technique typed "calculation" and the later part (iii) credited by ECF (4 in all three runs, expected 2).
//         Owner ruling 12 Dec 2026: a later part using a wrong value from an earlier part loses marks; only copied/performed slips carry.
//   Q24 — a step at 0 / × whose own comment is a full positive judgement (1 in both heavy runs, expected 2).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const P = require('./postprocess.cjs');

const FX = require(path.join(__dirname, 'c12Replay.longsheet-fm01.fixture.json'));
const clone = (o) => JSON.parse(JSON.stringify(o));
const run = (q, raw, ec) => P.normaliseQuestionResult({ ...q, ...(ec ? { examClass: ec } : {}) }, clone(raw), { acceptsV2: true });
const sum = (out, k) => out.annotatedSteps.reduce((a, s) => a + (Number(s[k]) || 0), 0);
const lost = (out) => Math.round(Object.values(out.marksLostByType || {}).reduce((a, b) => a + b, 0) * 2) / 2;
const Q35 = FX.questions['35'];
const Q24 = FX.questions['24'];

/* ── Q35: wrong integration technique (∫ dt/(20 + 2t) = log(20 + 2t)) ─────────────────────────────────────────────────────────────── */
test('replay long-sheet Q35: all three recorded runs land on the expected 2 (were 4 / 4 / 4)', () => {
  assert.deepEqual(FX.runs['35'].map((r) => r.recordedAwarded), [4, 4, 4]);
  for (const r of FX.runs['35']) {
    const out = run(Q35, r.raw, 12);
    assert.equal(out.marksAwarded, FX.expected['35'].expected, r.run + ' awarded ' + out.marksAwarded);
    assert.equal(sum(out, 'marksAwarded'), out.marksAwarded, 'steps sum to the mark');
    assert.equal(lost(out), 5 - out.marksAwarded, 'loss ledger sums');
    const integ = out.annotatedSteps.find((s) => /Integrat/i.test(s.description) && s.marksAwarded === 0);
    assert.equal(integ.mistakeType, 'conceptual', 'a wrong integration technique is conceptual, not calculation');
    for (const s of out.annotatedSteps.filter((t) => t.part === '(iii)')) {
      assert.equal(s.marksAwarded, 0, r.run + ': part (iii) built on the wrong general solution earns nothing');
      assert.match(s.teacherAnnotation, /^× Built on the wrong result of step \d+ in an earlier part/);
      assert.equal(s.marksDeducted, 0, 'charged once, on the integration step');
    }
  }
});

test('long-sheet Q35: Class 10 (no examClass) is unchanged — the recorded 4 and the model\'s "calculation"', () => {
  for (const r of FX.runs['35']) {
    for (const ec of [undefined, 10]) {
      const out = run(Q35, r.raw, ec);
      assert.equal(out.marksAwarded, 4);
      assert.ok(out.annotatedSteps.some((s) => s.mistakeType === 'calculation'));
      assert.ok(!out.annotatedSteps.some((s) => /Built on the wrong result/.test(s.teacherAnnotation)));
    }
  }
});

const heavy1 = () => clone(FX.runs['35'][0].raw);
const integStep = (raw) => raw.annotatedSteps[2];

test('Q35 variant: a genuine performed slip in the earlier part still carries forward into the later part (ECF kept)', () => {
  const raw = heavy1();
  Object.assign(integStep(raw), { teacherAnnotation: '× Arithmetic slip: −3 × ½ written as −3', mistakeType: 'calculation' });
  const out = run(Q35, raw, 12);
  assert.equal(out.annotatedSteps[2].mistakeType, 'calculation');
  assert.equal(out.annotatedSteps[3].marksAwarded, 1);
  assert.equal(out.annotatedSteps[4].marksAwarded, 1);
  assert.equal(out.marksAwarded, 4);
});

test('Q35 variant: a slip while evaluating an integral (long-sheet Q34 kind) is not read as a wrong technique', () => {
  const raw = heavy1();
  Object.assign(integStep(raw), { teacherAnnotation: '× Calculation slip in evaluating the integral: should be 32/3, not 16/3', mistakeType: 'calculation' });
  const out = run(Q35, raw, 12);
  assert.equal(out.annotatedSteps[2].mistakeType, 'calculation');
  assert.equal(out.marksAwarded, 4);
});

test('Q35 variant: a copied value ("silly") in the earlier part carries forward', () => {
  const raw = heavy1();
  Object.assign(integStep(raw), { teacherAnnotation: '× Copied 20 + 2t as 20 + t from the line above', mistakeType: 'silly' });
  const out = run(Q35, raw, 12);
  assert.equal(out.annotatedSteps[2].mistakeType, 'silly');
  assert.equal(out.annotatedSteps[3].marksAwarded, 1);
  assert.equal(out.annotatedSteps[4].marksAwarded, 1);
  assert.ok(out.marksAwarded >= 4, 'a miscopy costs at most ½ + its step (PR-2b); got ' + out.marksAwarded);
});

test('Q35 variant: the model typing it "conceptual" itself zeroes the ECF steps of the later part the same way', () => {
  const raw = heavy1();
  Object.assign(integStep(raw), { teacherAnnotation: '× Integrated as log(20 + 2t)', mistakeType: 'conceptual' });
  const out = run(Q35, raw, 12);
  assert.equal(out.marksAwarded, 2);
});

test('Q35 variant: a later-part step with no carried-forward signal is marked on its own merits', () => {
  const raw = heavy1();
  Object.assign(raw.annotatedSteps[3], { teacherAnnotation: '✓ Initial condition Q(0) = 2000 stated' });
  Object.assign(raw.annotatedSteps[4], { teacherAnnotation: '✓ Units given' });
  const out = run(Q35, raw, 12);
  assert.equal(out.annotatedSteps[3].marksAwarded, 1);
  assert.equal(out.annotatedSteps[4].marksAwarded, 1);
});

test('Q35 variant: other technique wordings are conceptual (chain rule, wrong antiderivative, missing division by the coefficient)', () => {
  for (const ann of ['× Missing factor of 1/2 from chain rule', '× Wrong antiderivative of 1/(20 + 2t)', '× Did not divide by the coefficient of t when integrating', '× Wrong formula used for ∫ dx/(ax + b)']) {
    const raw = heavy1();
    Object.assign(integStep(raw), { teacherAnnotation: ann, mistakeType: 'calculation' });
    const out = run(Q35, raw, 12);
    assert.equal(out.annotatedSteps[2].mistakeType, 'conceptual', ann);
    assert.equal(out.marksAwarded, 2, ann);
  }
});
