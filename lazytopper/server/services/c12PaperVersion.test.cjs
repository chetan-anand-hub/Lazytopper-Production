'use strict';
// C12-PAPER-VERSION-1 - a Class 12 paper re-pinned in place keeps its RETIRED versions (testSeriesPapersC12History.json): a sitting
// minted on the old pins is still admitted and graded; an id on no version of that paper is refused; ownership is unchanged.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { createEntitlementGate } = require('./entitlement.cjs');
const { createTestSeriesChecks, canonicalQuestionTextHash, indexManifest, verifySubmission, loadManifest, ALL_MANIFEST_FILES, C12_HISTORY_MANIFEST_PATH } = require('./testSeriesChecks.cjs');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');

const NOW = Date.parse('2026-12-20T06:30:00.000Z');
const real = (file, key) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', file), 'utf8')).find((e) => e.key === key);
const TEXT = (id, v) => `Question ${id} as pinned on version ${v}.`;

/** A re-pin of a REAL pinned paper, in memory: written row `at` swapped for `NEW-<id>`; the old entry retired as version 1. */
function repin(file, key, at = 0) {
  const old = real(file, key);
  const hashOf = (ids, v) => Object.fromEntries(ids.map((id) => [id, canonicalQuestionTextHash(TEXT(id, v))]));
  const was = old.sectionBEQuestionIds[at];
  const swap = (ids) => ids.map((id) => (id === was ? `NEW-${was}` : id));
  const now = { ...old, questionIds: swap(old.questionIds), sectionBEQuestionIds: swap(old.sectionBEQuestionIds) };
  now.textHashes = { ...hashOf(old.sectionBEQuestionIds, 1), [`NEW-${was}`]: canonicalQuestionTextHash(TEXT(`NEW-${was}`, 2)) };
  delete now.textHashes[was];
  const retired = { key: old.key, worksheetIdPrefix: old.worksheetIdPrefix, family: old.family, retiredVersion: 1, questionIds: old.questionIds, sectionBEQuestionIds: old.sectionBEQuestionIds, textHashes: hashOf(old.sectionBEQuestionIds, 1) };
  return { old, now, retired, was };
}
const CHEM = repin('testSeriesPapersC12Chem.json', 'TS12C-FM-02');
const STD = repin('testSeriesPapersC12.json', 'TS12S-FM-02', 3);
const body = (p, ids, textOf = (id) => TEXT(id, id.startsWith('NEW-') ? 2 : 1)) => ({
  worksheetId: `${p.old.worksheetIdPrefix}abc`,
  questions: ids.map((id, i) => ({ qNumber: i + 1, questionId: id, questionText: textOf(id), marks: 3, textAnswer: 'x' })),
});

test('manifest: a retired entry is never a paper; it is attached to its Class 12 paper; a malformed one is dropped alone', () => {
  const m = indexManifest([CHEM.now, STD.now, CHEM.retired, STD.retired, { ...CHEM.retired, retiredVersion: 2, worksheetIdPrefix: 'fm-c12c-03--' }, { ...STD.retired, retiredVersion: 2, family: 'c12-app' }]);
  assert.equal(m.count, 2);
  assert.equal(m.dropped, 2, 'wrong prefix / wrong family: refused, fail closed');
  assert.equal(m.byKey.get('TS12C-FM-02').retired.size, 1);
  assert.equal(m.byKey.get('TS12S-FM-02').retired.size, 1);
  // A Class 10 paper never takes a retired version.
  const c10 = { key: 'TS-M-FM-01', paperCode: 'X', worksheetIdPrefix: 'fm-ts1-m1--', questionIds: ['a'], sectionBEQuestionIds: ['a'], textHashes: { a: canonicalQuestionTextHash('t') } };
  const m10 = indexManifest([c10, { ...c10, family: 'c12-std', retiredVersion: 1 }]);
  assert.equal(m10.dropped, 1);
});

test('verify: old-version ids are admitted, new ids are admitted, a mix of versions and a never-pinned id are refused', () => {
  for (const p of [CHEM, STD]) {
    const m = indexManifest([p.now, p.retired]);
    const paper = m.byKey.get(p.old.key);
    assert.deepEqual(verifySubmission(body(p, p.old.sectionBEQuestionIds), paper), { ok: true }, 'the OLD sitting');
    assert.deepEqual(verifySubmission(body(p, p.now.sectionBEQuestionIds), paper), { ok: true }, 'the NEW sitting');
    assert.equal(verifySubmission(body(p, [...p.now.sectionBEQuestionIds.slice(0, -1), p.was]), paper).ok, false, 'one sitting = one version');
    assert.equal(verifySubmission(body(p, ['NEVER-ON-THIS-PAPER']), paper).ok, false);
    assert.equal(verifySubmission(body(p, [p.was], () => 'a different text'), paper).reason, 'not_a_written_question', 'the old id with a wrong text');
    // Without the history the old sitting is refused (the defect this lane closes).
    assert.equal(verifySubmission(body(p, p.old.sectionBEQuestionIds), indexManifest([p.now]).byKey.get(p.old.key)).ok, false);
  }
});

test('the committed history file loads with the live manifests and drops nothing', () => {
  assert.ok(ALL_MANIFEST_FILES.includes(C12_HISTORY_MANIFEST_PATH));
  const logged = [];
  const all = loadManifest(ALL_MANIFEST_FILES, { error: (m) => logged.push(m) });
  assert.deepEqual(logged, []);
  assert.equal(all.dropped, 0);
});

/* ── the REAL gate: the old sitting is admitted for an owner and graded; a non-owner is refused; a never-pinned id is refused ── */
function memoryDb(seed = {}) {
  const docs = new Map(Object.entries(seed).map(([k, v]) => [k, { data: v }]));
  const tick = () => new Promise((r) => setImmediate(r));
  const snapOf = (e) => ({ exists: !!e, data: () => (e ? JSON.parse(JSON.stringify(e.data)) : undefined) });
  const write = (k, data, opts) => {
    const old = docs.get(k);
    docs.set(k, { data: JSON.parse(JSON.stringify(opts && opts.merge && old ? { ...old.data, ...data } : data)) });
  };
  const ref = (key) => ({ key, collection: (sub) => coll(`${key}/${sub}`), async get() { await tick(); return snapOf(docs.get(key)); }, async set(d, o) { await tick(); write(key, d, o); } });
  const coll = (key) => ({ key, doc: (id) => ref(`${key}/${id}`) });
  return {
    collection: (n) => coll(n),
    async runTransaction(fn) {
      const pending = [];
      const out = await fn({ async get(r) { await tick(); return snapOf(docs.get(r.key)); }, set(r, d, o) { pending.push([r.key, d, o]); } });
      for (const [k, d, o] of pending) write(k, d, o);
      return out;
    },
  };
}
const pack = (sku) => ({ packId: `${sku}:all`, sku, target: 'all', pricePaidInr: 1769, paidAt: NOW - 60_000, orderId: 'o', paymentRef: 'p', creditedToPass: false });
const MANIFEST = indexManifest([CHEM.now, STD.now, CHEM.retired, STD.retired]);
async function ask(packs, b) {
  const seed = { 'subscriptions/u1': { tier: 'free' }, 'packEntitlements/u1': {} };
  for (const p of packs) seed[`packEntitlements/u1/packs/${p.packId}`] = p;
  const db = memoryDb(seed);
  const env = { TS_FREE_WRITTEN_CHECK_DISABLED: '1' };
  const checks = createTestSeriesChecks({ adminFirestore: db, now: () => NOW, manifest: MANIFEST, readBody: async (r) => r.body, env });
  const sent = [];
  const gate = createEntitlementGate({
    adminFirestore: db, logger: { warn() {}, info() {}, error() {} }, now: () => NOW, cacheTtlMs: 0, env,
    sendJson: (res, status, out) => { sent.push({ status, out }); if (res && typeof res.end === 'function') res.end(status); },
    testSeriesChecks: checks,
  });
  const res = new EventEmitter();
  res.end = () => { res.emit('finish'); res.emit('close'); return res; };
  const req = { method: 'POST', headers: { authorization: 'Bearer t' }, body: b };
  const refused = await gate.applyToRequest(req, res, '/api/grade-worksheet', 'u1');
  return { refused, req, sent };
}

test('gate: an OLD-version sitting is admitted for the paper owner and graded with the unchanged Class 12 rules', async () => {
  for (const [p, sku, head] of [[CHEM, 'test_series_c12_chem', 'CLASS 12 CHEMISTRY PAPER'], [STD, 'test_series_c12_std', 'CLASS 12 PAPER']]) {
    const b = { ...body(p, [p.was]), subject: p === CHEM ? 'Chemistry' : 'Maths' };
    const a = await ask([pack(sku)], b);
    assert.equal(a.refused, false, `${p.old.key} old sitting admitted`);
    assert.equal(a.req.lazytopperTestSeriesCheck.examClass, 12);
    const calls = [];
    const r = createCheckSolutionRoute({
      sendJson: () => {}, readJson: async (req) => req,
      callGemini: async (_m, contents) => { calls.push(contents); return { text: JSON.stringify({ results: [{ qNumber: 1, couldNotRead: false, annotatedSteps: [{ description: 'a', studentWork: 'x', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null, correctedWorking: null }] }], summary: 'ok' }), raw: {} }; },
      GEMINI_MODEL: 'test-model', ACTIVE_PROVIDER: 'test', isStubMode: () => false,
      extractJsonObjectFromText: (t) => { try { return JSON.parse(t); } catch { return null; } },
      buildGeminiImagePart: () => ({ inlineData: {} }), validateMentorImagePayload: () => ({ ok: true }), makeFenceNonce: () => 'testnonce',
    });
    await r.handleGradeWorksheet({ ...b, lazytopperTestSeriesCheck: a.req.lazytopperTestSeriesCheck }, {});
    assert.equal(calls.length, 1, 'graded');
    assert.ok(JSON.stringify(calls).includes(head));
  }
});

test('gate: a non-owner is refused on the old sitting; an owner is refused on an id that was never on any version', async () => {
  const none = await ask([], body(CHEM, [CHEM.was]));
  assert.equal(none.refused, true);
  assert.equal(none.sent[0].status, 402);
  const never = await ask([pack('test_series_c12_chem')], body(CHEM, ['NEVER-ON-THIS-PAPER']));
  assert.equal(never.refused, true);
  const fresh = await ask([pack('test_series_c12_chem')], body(CHEM, CHEM.now.sectionBEQuestionIds));
  assert.equal(fresh.refused, false, 'control: the same owner on the CURRENT version is admitted');
});
