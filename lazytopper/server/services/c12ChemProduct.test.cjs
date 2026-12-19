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
  const realOnSale = P.isPackOnSale;
  const P_ = { isPackOnSale: (sku, env, opts = { chemPinned: 80 }) => realOnSale(sku, env, opts) };
  const maths = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1' };
  const on = { ...maths, TS_C12_CHEM_ENABLED: '1' };
  assert.equal(P_.isPackOnSale(CHEM, maths), false, 'default OFF even when Maths is on sale');
  assert.equal(P_.isPackOnSale(CHEM, { PACKS_ENABLED: '1', TS_C12_CHEM_ENABLED: '1' }), false, 'TS_C12_ENABLED still required');
  for (const v of ['true', 'on', '2']) assert.equal(P_.isPackOnSale(CHEM, { ...maths, TS_C12_CHEM_ENABLED: v }), false, v);
  assert.equal(P_.isPackOnSale(CHEM, on), true);
  assert.equal(P_.isPackOnSale(CHEM, { ...on, TS_C12_CHEM_DISABLED: '1' }), false);
  for (const m of MATHS) {
    assert.equal(P_.isPackOnSale(m, maths), true, `${m} on sale without the Chemistry flag`);
    assert.equal(P_.isPackOnSale(m, { ...on, TS_C12_CHEM_DISABLED: '1' }), true, 'the Chemistry kill switch never stops Maths');
  }
  assert.equal(P_.isPackOnSale(CHEM, { ...on, TS_C12_STD_DISABLED: '1', TS_C12_APP_DISABLED: '1' }), true, 'Maths kill switches never stop Chemistry');
});

test('fail closed: with the flags on, Chemistry is NOT on sale while no Chemistry paper is pinned (absent manifest = 0)', () => {
  const on = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_CHEM_ENABLED: '1' };
  assert.equal(P.isPackOnSale(CHEM, on, { chemPinned: 0 }), false);
  assert.equal(P.isPackOnSale(CHEM, on, { chemPinned: 80 }), true);
  const fs = require('fs');
  if (!fs.existsSync(C12_CHEM_MANIFEST_PATH)) {
    assert.equal(P.c12ChemPapersPinned(), 0);
    assert.equal(P.isPackOnSale(CHEM, on), false, 'today: no pinned papers -> no order can be created');
  }
  assert.equal(P.isPackOnSale('test_series_c12_std', on, { chemPinned: 0 }), true, 'Maths never depends on the Chemistry pins');
});

test('fail closed: indexManifest drops a paper whose key / prefix tag names another family (Chemistry vs Maths, both ways)', () => {
  const { familyMatchesTag } = require('./testSeriesChecks.cjs');
  const e = (key, prefix, family) => entry(key, prefix, `${key}-b1`, `text ${key}`, family);
  const good = indexManifest([e('TS12C-CT-01', 'ct-c12c-01--', 'c12-chem'), e('TS12S-CT-01', 'ct-c12s-01--', 'c12-std'), e('TS12A-CT-01', 'ct-c12a-01--', 'c12-app')]);
  assert.equal(good.dropped, 0);
  for (const [key, prefix, family] of [
    ['TS12C-CT-02', 'ct-c12c-02--', 'c12-std'],
    ['TS12C-CT-03', 'ct-c12c-03--', undefined],
    ['TS12X-CT-04', 'ct-c12s-04--', 'c12-std'],
    ['TS12S-CT-05', 'ct-c12s-05--', 'c12-chem'],
    ['TS12A-FM-06', 'fm-c12a-06--', 'c12-chem'],
    ['TS-CT-M99', 'fm-c12c-07--', 'c12-std'],
  ]) {
    assert.equal(familyMatchesTag(key, prefix, family ?? 'test_series'), false, key);
    assert.equal(indexManifest([e(key, prefix, family)]).dropped, 1, key);
  }
  assert.equal(familyMatchesTag('TS-C12S-FM1', 'fm-tsc12s-1--', 'c12-std'), true, 'tagless legacy fixtures are unaffected');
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

/* ── grading: a c12-chem paper admitted by the REAL gate is graded with the Class 12 Chemistry rules, never Class 10 Science's ½ ── */

const R = require('../grading/rules.cjs');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');
const CHEM_HEAD = 'CLASS 12 CHEMISTRY PAPER — CBSE CLASS XII CHEMISTRY (043) MARKING-SCHEME CONVENTIONS';
const MATHS_HEAD = 'CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS';
const STATESYM_C10 = 'an asked-for chemical equation written without state symbols loses ½ ONCE per question';
const STATESYM_CHEM = 'STATE SYMBOLS (s/l/g/aq), CLASS 12 CHEMISTRY: the CBSE 043 schemes pay no mark for them';
function gradingRoute() {
  const calls = [];
  const r = createCheckSolutionRoute({
    sendJson: () => {}, readJson: async (req) => req,
    callGemini: async (_m, contents) => { calls.push(contents); return { text: JSON.stringify({ results: [{ qNumber: 1, couldNotRead: false, annotatedSteps: [{ description: 'a', studentWork: 'x', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null, correctedWorking: null }] }], summary: 'ok' }), raw: {} }; },
    GEMINI_MODEL: 'test-model', ACTIVE_PROVIDER: 'test', isStubMode: () => false,
    extractJsonObjectFromText: (t) => { try { return JSON.parse(t); } catch { return null; } },
    buildGeminiImagePart: () => ({ inlineData: {} }), validateMentorImagePayload: () => ({ ok: true }), makeFenceNonce: () => 'testnonce',
  });
  return { r, text: () => calls.map((c) => JSON.stringify(c)).join('') };
}

test('grading (structured path): gate -> route on a c12-chem paper carries CLASS12_CHEM_RULES and the CBSE state-symbol text, never the Class 10 ½ rule', async () => {
  assert.ok(R.CLASS12_CHEM_RULES_ENABLED, 'the Chemistry block is on by default');
  for (const extra of [{ imageBase64: 'BASE64', imageMimeType: 'application/pdf' }, {}]) {
    const body = { ...BODY.chem, subject: 'Chemistry', ...extra, questions: BODY.chem.questions.map((q) => ({ ...q, ...(extra.imageBase64 ? {} : { textAnswer: 'molality = 0.1 mol kg⁻¹' }) })) };
    const admitted = await ask(setup('free', [pack(CHEM)]), body);
    assert.equal(admitted.refused, false);
    assert.equal(admitted.req.lazytopperTestSeriesCheck.examSubject, 'chemistry', 'the stamp comes from the family, server-side');
    const h = gradingRoute();
    await h.r.handleGradeWorksheet(admitted.req.body ? { ...admitted.req.body, lazytopperTestSeriesCheck: admitted.req.lazytopperTestSeriesCheck } : admitted.req, {});
    const text = h.text();
    assert.ok(text.includes(CHEM_HEAD), 'Class 12 Chemistry conventions');
    assert.ok(!text.includes(MATHS_HEAD), 'never the Maths conventions');
    assert.ok(text.includes(STATESYM_CHEM), 'CBSE: no state-symbol mark unless the question asks');
    assert.ok(!text.includes(STATESYM_C10), 'the Class 10 Science ½ state-symbol rule is absent');
  }
  // The same request on a Maths paper keeps the Maths block (no Chemistry text leaks).
  const maths = await ask(setup('free', [pack('test_series_c12_std')]), BODY.std);
  const m = gradingRoute();
  await m.r.handleGradeWorksheet({ ...BODY.std, imageBase64: 'B', imageMimeType: 'application/pdf', lazytopperTestSeriesCheck: maths.req.lazytopperTestSeriesCheck }, {});
  assert.ok(m.text().includes(MATHS_HEAD) && !m.text().includes(CHEM_HEAD));
});

test('grading (single-question path): not reachable for a Test Series paper - the Answer Checker never stamps Class 12 Chemistry', async () => {
  const h = gradingRoute();
  await h.r.handleCheckSolution({ question: TEXT.chem, marks: 3, subject: 'Chemistry', textAnswer: '0.1 mol/kg', examClass: 12, examSubject: 'chemistry', worksheetId: 'fm-c12c-01--abc' }, {});
  assert.ok(h.text().length > 0);
  assert.ok(!h.text().includes(CHEM_HEAD));
});
