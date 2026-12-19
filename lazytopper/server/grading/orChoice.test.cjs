'use strict';
// TS-OR-CHOICE-1 — the server side of an internal choice (OR) on a Class 12 Test Series paper. Zero real model calls.
// Run: pnpm --filter lazytopper run test:server:c12-grader-rules
const test = require('node:test');
const assert = require('node:assert/strict');
const OR = require('./orChoice.cjs');
const { buildGradingContents } = require('./prompt.cjs');
const { missedIndices } = require('./secondLook.cjs');
const { isUnreadable, unreadableSummary } = require('./charge.cjs');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');

const P = { qNumber: 24, questionText: 'Primary: calculate the molality of the solution.', marks: 3 };
const A = { qNumber: 124, questionText: 'Alternative: state Raoult\'s law and explain a positive deviation.', marks: 3, orOf: 24 };
const Z = { qNumber: 25, questionText: 'Plain question twenty-five.', marks: 3 };

test('stampOrPairs: a whole pair is kept (the primary learns its alternative); a broken orOf is dropped; no orOf = the same array', () => {
  const s = OR.stampOrPairs([P, A, Z]);
  assert.deepEqual(s.map((q) => [q.qNumber, q.orOf ?? null, q.orAlt ?? null]), [[24, null, 124], [124, 24, null], [25, null, null]]);
  const plain = [P, Z];
  assert.equal(OR.stampOrPairs(plain), plain, 'a request without orOf is returned untouched');
  const broken = OR.stampOrPairs([P, { ...A, orOf: 99 }, { ...Z, orOf: 124 }, { ...Z, qNumber: 26, orOf: 24 }]);
  // 124 -> 99: not on the request (dropped). 25 -> 124: a question carrying an orOf of its own is never a primary (dropped).
  // 26 -> 24: a whole pair (kept).
  assert.deepEqual(broken.map((q) => [q.qNumber, q.orOf ?? null, q.orAlt ?? null]), [[24, null, 26], [124, null, null], [25, null, null], [26, 24, null]]);
});

const build = (questions, extra = {}) => JSON.stringify(buildGradingContents({
  questions, uploadByNumber: new Map(), document: { imageBase64: 'AA', imageMimeType: 'application/pdf' }, subject: 'Chemistry', nonce: 'n0nce',
  buildGeminiImagePart: () => ({ inlineData: { mimeType: 'stub', data: 'stub' } }), ...extra,
}).contents);

test('prompt: BOTH options of a pair say they are alternatives and that an answer to one is not an answer to the other; a question without one is byte-identical', () => {
  const stamped = OR.stampOrPairs([{ ...P, examClass: 12 }, { ...A, examClass: 12 }, { ...Z, examClass: 12 }]);
  const text = build(stamped);
  assert.match(text, /Q24\. \[[^\]]*\][\s\S]*?INTERNAL CHOICE \(OR\): Q124 is this question's OR alternative/);
  assert.match(text, /Q124\. \[[^\]]*\][\s\S]*?INTERNAL CHOICE \(OR\): this is the OR alternative of Q24/);
  assert.equal((text.match(/INTERNAL CHOICE \(OR\)/g) || []).length, 2, 'only the two options carry the line');
  assert.equal(build([P, Z]), build([{ ...P }, { ...Z }]));
  assert.ok(!build([P, Z]).includes('INTERNAL CHOICE'));
});

test('second look: the option the student did not answer is not "missed" when its sibling was graded; it still is when neither was', () => {
  const qs = OR.stampOrPairs([P, A, Z]);
  const nf = { _reason: 'notInInventory' };
  const g = { _reason: 'graded' };
  assert.deepEqual(missedIndices(qs, [nf, g, nf]), [2]);
  assert.deepEqual(missedIndices(qs, [nf, nf, g]), [0, 1]);
  assert.deepEqual(missedIndices([P, Z], [nf, nf]), [0, 1], 'no pairs: unchanged');
});

test('free re-check share: the unanswered option is not "unreadable"; a pairing (even a forged one) can only LOWER the share', () => {
  const qs = OR.stampOrPairs([P, A, Z]);
  const nf = (q) => ({ qNumber: q, _reason: 'notInInventory' });
  const g = (q) => ({ qNumber: q, _reason: 'graded' });
  assert.deepEqual(unreadableSummary(OR.orAccountedResults(qs, [nf(24), g(124), g(25)], isUnreadable)), { unreadable: 0, total: 2 });
  assert.deepEqual(unreadableSummary(OR.orAccountedResults(qs, [nf(24), nf(124), g(25)], isUnreadable)), { unreadable: 1, total: 2 });
  assert.deepEqual(unreadableSummary(OR.orAccountedResults(qs, [g(24), g(124), nf(25)], isUnreadable)), { unreadable: 1, total: 3 }, 'two answered options both stay');
  const raw = [nf(24), g(124), nf(25)];
  assert.equal(OR.orAccountedResults([P, Z], raw, isUnreadable), raw, 'no pairs: the same array');
  // Never higher than the raw share, whatever the pairing.
  for (const rows of [[nf(24), g(124), g(25)], [g(24), g(124), nf(25)], [nf(24), nf(124), nf(25)], [g(24), nf(124), g(25)]]) {
    const a = unreadableSummary(OR.orAccountedResults(qs, rows, isUnreadable));
    const b = unreadableSummary(rows);
    assert.ok(a.unreadable / a.total <= b.unreadable / b.total + 1e-9, JSON.stringify(rows));
  }
});

/* ── through the REAL route: `orOf` reaches the grader ONLY on an admitted Class 12 series paper ──────────────────────────────── */

function route() {
  const calls = [];
  const r = createCheckSolutionRoute({
    sendJson: () => {}, readJson: async (req) => req,
    callGemini: async (_m, contents) => { calls.push(contents); return { text: JSON.stringify({ results: [{ qNumber: 24, couldNotRead: false, annotatedSteps: [{ description: 'a', studentWork: 'x', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null, correctedWorking: null }] }], summary: 'ok' }), raw: {} }; },
    GEMINI_MODEL: 'test-model', ACTIVE_PROVIDER: 'test', isStubMode: () => false,
    extractJsonObjectFromText: (t) => { try { return JSON.parse(t); } catch { return null; } },
    buildGeminiImagePart: () => ({ inlineData: {} }), validateMentorImagePayload: () => ({ ok: true }), makeFenceNonce: () => 'testnonce',
  });
  return { r, text: () => calls.map((c) => JSON.stringify(c)).join('') };
}
const ws = (extra) => ({ worksheetId: 'fm-c12c-01--t', imageBase64: 'BASE64', imageMimeType: 'application/pdf', subject: 'Chemistry',
  questions: [{ ...P, questionId: 'P-24' }, { ...A, questionId: 'ALT-24' }], ...extra });
const C12 = (orPairs) => ({ lazytopperTestSeriesCheck: { paperKey: 'TS12C-FM-01', examClass: 12, examSubject: 'chemistry', ...(orPairs ? { orPairs } : {}) } });

test('route: a Class 12 admission whose manifest names the pair keeps orOf (the grader is told); any other pairing, a Class 10 admission or none drops it (byte-identical)', async () => {
  const c12 = route();
  await c12.r.handleGradeWorksheet(ws(C12({ 'P-24': 'ALT-24' })), {});
  assert.match(c12.text(), /INTERNAL CHOICE \(OR\)/);
  // SERVER CROSS-CHECK: a Class 12 paper whose manifest does not name THIS pair of ids (no pairs, another alternative, swapped) keeps no orOf.
  for (const extra of [C12(null), C12({ 'P-24': 'ALT-99' }), C12({ 'ALT-24': 'P-24' }), { lazytopperTestSeriesCheck: { paperKey: 'TS-CT-M01', used: 1, left: 1, checksPerPaper: 2 } }, {}]) {
    const withOf = route();
    await withOf.r.handleGradeWorksheet(ws(extra), {});
    const without = route();
    await without.r.handleGradeWorksheet({ ...ws(extra), questions: [{ ...P, questionId: 'P-24' }, { ...A, questionId: 'ALT-24', orOf: undefined }] }, {});
    const norm = (t) => t.replace(/[0-9a-f]{12,}/g, 'NONCE');
    assert.ok(!withOf.text().includes('INTERNAL CHOICE'));
    assert.equal(norm(withOf.text()), norm(without.text()));
  }
});

test('manifest: indexManifest keeps a Class 12 paper\'s whole OR pairs (both ids written) and drops malformed ones, never the paper', () => {
  const { indexManifest } = require('../services/testSeriesChecks.cjs');
  const h = (c) => c.repeat(64);
  const entry = (orPairs, family = 'c12-chem', key = 'TS12C-FM-01', prefix = 'fm-c12c-01--') => ({ key, worksheetIdPrefix: prefix, paperCode: 'C12C-FM-01', family,
    questionIds: ['A1', 'B1', 'B2', 'ALT1'], sectionBEQuestionIds: ['B1', 'B2', 'ALT1'], textHashes: { B1: h('a'), B2: h('b'), ALT1: h('c') }, orPairs });
  const ok = indexManifest([entry({ B1: 'ALT1', A1: 'B2', B2: 'NOPE' })]);
  assert.equal(ok.count, 1);
  assert.deepEqual([...ok.byKey.get('TS12C-FM-01').orPairs], [['B1', 'ALT1']], 'A1 is not written, NOPE is not on the paper');
  const none = indexManifest([entry(undefined)]);
  assert.equal(none.byKey.get('TS12C-FM-01').orPairs, undefined);
});

test('mark on the photo: a bank mark of an OR question may be sent as its two options ONLY as the route stamped them (manifest-checked)', () => {
  const { markBodyMismatch } = require('../services/markPass.cjs');
  const pass = { bank: true, paperKey: 'fm-c12c-01--t', slot: 's', q: 24, items: [] };
  const body = (questions, uploads) => ({ worksheetId: 'fm-c12c-01--t', questions, uploads, imageBase64: '' });
  const up = (...ns) => ns.map((qNumber) => ({ qNumber, imageBase64: 'I', imageMimeType: 'image/jpeg' }));
  const stamped = OR.stampOrPairs([{ ...P }, { ...A }]);
  assert.equal(markBodyMismatch(pass, body(stamped, up(24, 124))), null, 'the stamped pair is one mark');
  assert.equal(markBodyMismatch(pass, body([{ ...P }], up(24))), null, 'one question: unchanged');
  assert.equal(markBodyMismatch(pass, body([{ ...P }, { ...A, orOf: undefined }], up(24, 124))), 'questions', 'an unpaired second question is refused');
  assert.equal(markBodyMismatch(pass, body([{ ...P }, { ...Z }], up(24, 25))), 'questions');
  assert.equal(markBodyMismatch(pass, body(stamped, up(24))), 'uploads');
  assert.equal(markBodyMismatch(pass, body(stamped, up(124, 24))), 'number');
});
