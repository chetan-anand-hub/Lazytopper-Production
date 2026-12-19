'use strict';
// CHEM-PRODUCT-1 (owner ruling 19 Dec 2026) - Class 12 Chemistry Test Series (043) as a THIRD separate Class 12 product:
// Rs 1,499 + GST, `test_series_c12_chem:all`, valid till 31 Mar 2027, dark until TS_C12_ENABLED=1 AND TS_C12_CHEM_ENABLED=1.
// A Maths purchase never grants or covers Chemistry and a Chemistry purchase never grants or covers Maths (or any Class 10 SKU).
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { createEntitlementGate } = require('./entitlement.cjs');
const { createTestSeriesChecks, canonicalQuestionTextHash, indexManifest, examClassOfPaper, FAMILIES, ALL_MANIFEST_FILES, MANIFEST_FILES, C12_CHEM_MANIFEST_PATH } = require('./testSeriesChecks.cjs');
const P = require('./packProducts.cjs');
const T = require('./packTerms.cjs');
const { coveringPackIds } = require('./packGrant.cjs');
const CP = require('./checksPolicy.cjs');
const { setChargeableCount } = require('../grading/charge.cjs');

const CHEM = 'test_series_c12_chem';
const MATHS = ['test_series_c12_std', 'test_series_c12_app'];
const NOW = Date.parse('2026-12-20T06:30:00.000Z');

test('SKU: Chemistry is a pack product at 1,499 + GST, flat, packId <sku>:all, covered only by its own packId', () => {
  assert.equal(P.isPackProduct(CHEM), true);
  assert.equal(P.isC12SeriesSku(CHEM), true);
  assert.equal(P.packBaseInrAt(CHEM, NOW), 1499);
  assert.equal(P.packBaseInrAt(CHEM, Date.parse('2027-02-01T00:00:00Z')), 1499);
  assert.deepEqual(P.packAcceptedBasesInr(CHEM), [1499]);
  assert.equal(P.packIdFor(CHEM, null), `${CHEM}:all`);
  assert.deepEqual(coveringPackIds(CHEM, 'all'), [`${CHEM}:all`]);
  assert.equal(P.C12_SERIES[CHEM].family, 'c12-chem');
  assert.equal(P.C12_SERIES[CHEM].label, 'Class 12 Chemistry Test Series (043)');
});

test('separation: a Maths purchase never covers Chemistry and Chemistry never covers Maths or the Class 10 series', () => {
  const owned = (ids) => ids.map((packId) => ({ packId }));
  for (const m of MATHS) {
    assert.equal(P.isAlreadyOwned(owned([`${m}:all`]), CHEM, 'all'), false, `${m} must not cover Chemistry`);
    assert.equal(P.isAlreadyOwned(owned([`${CHEM}:all`]), m, 'all'), false, `Chemistry must not cover ${m}`);
    assert.equal(coveringPackIds(m, 'all').includes(`${CHEM}:all`), false);
  }
  for (const other of ['test_series:all', 'pack_bundle:all']) assert.equal(P.isAlreadyOwned(owned([other]), CHEM, 'all'), false, other);
  assert.equal(P.isAlreadyOwned(owned([`${CHEM}:all`]), 'test_series', 'all'), false);
  assert.equal(P.isAlreadyOwned(owned([`${CHEM}:all`]), CHEM, 'all'), true);
});

test('sale: Chemistry needs TS_C12_ENABLED=1 AND TS_C12_CHEM_ENABLED=1; its own kill switch; Maths unaffected by either', () => {
  const maths = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1' };
  const on = { ...maths, TS_C12_CHEM_ENABLED: '1' };
  assert.equal(P.isPackOnSale(CHEM, maths), false, 'default OFF even when Maths is on sale');
  assert.equal(P.isPackOnSale(CHEM, { PACKS_ENABLED: '1', TS_C12_CHEM_ENABLED: '1' }), false, 'TS_C12_ENABLED still required');
  for (const v of ['true', 'on', '2']) assert.equal(P.isPackOnSale(CHEM, { ...maths, TS_C12_CHEM_ENABLED: v }), false, v);
  assert.equal(P.isPackOnSale(CHEM, on), true);
  assert.equal(P.isPackOnSale(CHEM, { ...on, TS_C12_CHEM_DISABLED: '1' }), false);
  for (const m of MATHS) {
    assert.equal(P.isPackOnSale(m, maths), true, `${m} on sale without the Chemistry flag`);
    assert.equal(P.isPackOnSale(m, { ...on, TS_C12_CHEM_DISABLED: '1' }), true, 'the Chemistry kill switch never stops Maths');
  }
  assert.equal(P.isPackOnSale(CHEM, { ...on, TS_C12_STD_DISABLED: '1', TS_C12_APP_DISABLED: '1' }), true, 'Maths kill switches never stop Chemistry');
});

test('validity: Chemistry ends 31 March 2027 (end of day IST), the Class 12 constant', () => {
  assert.ok(T.C12_TEST_SERIES_SKUS.includes(CHEM));
  assert.equal(T.endsMsForPack({ sku: CHEM }), Date.parse('2027-03-31T23:59:59.999+05:30'));
  assert.equal(T.untilForPack({ sku: CHEM }), '31 March 2027');
});

test('family + checks policy: c12-chem is its own Class 12 family and product (043); TS12C keys / c12c ids are Class 12', () => {
  assert.equal(FAMILIES['c12-chem'].sku, CHEM);
  assert.equal(FAMILIES['c12-chem'].packId, `${CHEM}:all`);
  assert.equal(FAMILIES['c12-chem'].examClass, 12);
  assert.equal(FAMILIES['c12-chem'].productId, 'c12_test_series_043');
  assert.equal(FAMILIES['c12-chem'].examSubject, 'chemistry', 'the grader lane (CHEM-GRADER-1) reads the subject from the family');
  const freeFields = Object.values(FAMILIES).map((f) => f.freeField);
  assert.equal(new Set(freeFields).size, freeFields.length, 'one free-test pin field per family');
  assert.equal(CP.productIdOfSeriesKey('TS12C-FM-01'), 'c12_test_series_043');
  assert.equal(CP.productIdOfSeriesKey('TS12S-FM-01'), 'c12_test_series_041');
  assert.equal(CP.paperClassOfSeriesKey('TS12C-FM-50'), 'full');
  assert.equal(CP.paperClassOfSeriesKey('TS12C-CT-30'), 'chapter');
  assert.equal(CP.isClass12Paper('TS12C-CT-01'), true);
  assert.equal(CP.isClass12Paper('fm-c12c-01--abc'), true);
  assert.equal(CP.paperClassOfWorksheetId('fm-c12c-01--abc'), 'full');
  assert.equal(CP.paperClassOfWorksheetId('ct-c12c-01--abc'), 'chapter');
});

test('manifest: the Chemistry file is OPTIONAL (absent = no papers, silent) and never part of the Class 10 manifest', () => {
  assert.equal(MANIFEST_FILES.includes(C12_CHEM_MANIFEST_PATH), false);
  assert.ok(ALL_MANIFEST_FILES.includes(C12_CHEM_MANIFEST_PATH));
});

/* ── entitlement: a Chemistry paper on the live gate ─────────────────────────── */

const TEXT = { std: 'Evaluate the integral of 1/x from 1 to e.', chem: 'Calculate the molality of a solution of 2 g NaOH in 500 g water.' };
const entry = (key, prefix, qid, text, family) => ({
  key, paperCode: key, worksheetIdPrefix: prefix, questionIds: [`${qid}-a`, qid], sectionBEQuestionIds: [qid], textHashes: { [qid]: canonicalQuestionTextHash(text) }, family,
});
const MANIFEST = indexManifest([
  entry('TS12S-FM-01', 'fm-c12s-01--', 'std-b1', TEXT.std, 'c12-std'),
  entry('TS12C-FM-01', 'fm-c12c-01--', 'chem-b1', TEXT.chem, 'c12-chem'),
]);
const BODY = {
  std: { worksheetId: 'fm-c12s-01--abc', questions: [{ qNumber: 1, questionId: 'std-b1', questionText: TEXT.std, marks: 3 }] },
  chem: { worksheetId: 'fm-c12c-01--abc', questions: [{ qNumber: 1, questionId: 'chem-b1', questionText: TEXT.chem, marks: 3 }] },
};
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
    read: (k) => (docs.get(k) ? JSON.parse(JSON.stringify(docs.get(k).data)) : undefined),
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
function setup(sub, packs) {
  const seed = { 'subscriptions/u1': sub === 'premium' ? { tier: 'premium', passEnd: new Date(NOW + 30 * 86400000).toISOString() } : { tier: 'free' } };
  seed['packEntitlements/u1'] = {};
  for (const p of packs) seed[`packEntitlements/u1/packs/${p.packId}`] = p;
  const db = memoryDb(seed);
  const env = { TS_FREE_WRITTEN_CHECK_DISABLED: '1' };
  const checks = createTestSeriesChecks({ adminFirestore: db, now: () => NOW, manifest: MANIFEST, readBody: async (r) => r.body, env });
  const sent = [];
  const gate = createEntitlementGate({
    adminFirestore: db, logger: { warn() {}, info() {}, error() {} }, now: () => NOW, cacheTtlMs: 0, env,
    sendJson: (res, status, body) => { sent.push({ status, body }); if (res && typeof res.end === 'function') res.end(status); },
    testSeriesChecks: checks,
  });
  return { gate, sent, db };
}
function fakeRes() {
  const res = new EventEmitter();
  res.end = () => { res.emit('finish'); res.emit('close'); return res; };
  res.serve = (n) => { setChargeableCount(res, n); res.end('{}'); };
  return res;
}
async function ask(s, body) {
  const req = { method: 'POST', headers: { authorization: 'Bearer t' }, body };
  const refused = await s.gate.applyToRequest(req, fakeRes(), '/api/grade-worksheet', 'u1');
  return { refused, req };
}

test('gate: a Chemistry paper is graded as Class 12 and ADMITTED only for a Chemistry owner', async () => {
  assert.equal(examClassOfPaper(MANIFEST.byKey.get('TS12C-FM-01')), 12);
  const own = await ask(setup('free', [pack(CHEM)]), BODY.chem);
  assert.equal(own.refused, false);
  assert.equal(own.req.lazytopperTestSeriesCheck.examClass, 12);
});

test('gate: a Maths owner (Standard or Applied, even with Premium) is REFUSED on a Chemistry paper; a Chemistry owner is REFUSED on a Maths paper', async () => {
  for (const m of MATHS) {
    for (const sub of ['free', 'premium']) {
      const s = setup(sub, [pack(m)]);
      const r = await ask(s, BODY.chem);
      assert.equal(r.refused, true, `${sub} ${m} on Chemistry`);
      assert.equal(s.sent[0].status, 402);
    }
  }
  for (const sub of ['free', 'premium']) {
    const r = await ask(setup(sub, [pack(CHEM)]), BODY.std);
    assert.equal(r.refused, true, `${sub} Chemistry owner on a Standard paper`);
  }
  const c10 = await ask(setup('premium', [pack('test_series')]), BODY.chem);
  assert.equal(c10.refused, true, 'Class 10 series + Premium never cover Chemistry');
});
