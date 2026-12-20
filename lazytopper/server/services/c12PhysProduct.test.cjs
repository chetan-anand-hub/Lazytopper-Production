'use strict';
// PHYS-PRODUCT-1 (owner ruling 20 Dec 2026) - Class 12 Physics Test Series (042) as a FOURTH separate Class 12 product, exactly as
// Chemistry (c12ChemProduct.test.cjs): Rs 1,499 + GST, `test_series_c12_phys:all`, valid till 31 Mar 2027, dark until TS_C12_ENABLED=1
// AND TS_C12_PHYS_ENABLED=1 AND a Physics paper is pinned. No other purchase covers Physics and Physics covers nothing else. Registering
// family 'c12-phys' is what stamps a Physics paper 'physics' server-side, so PHYS-GRADER-1's rules reach Chapter Test + Full Mock.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { EventEmitter } = require('node:events');
const { createEntitlementGate } = require('./entitlement.cjs');
const { createTestSeriesChecks, canonicalQuestionTextHash, indexManifest, examClassOfPaper, examSubjectOfPaper, familyMatchesTag, FAMILIES, ALL_MANIFEST_FILES, MANIFEST_FILES, C12_PHYS_MANIFEST_PATH, C12_PHYS_FAMILY } = require('./testSeriesChecks.cjs');
const P = require('./packProducts.cjs');
const T = require('./packTerms.cjs');
const { coveringPackIds } = require('./packGrant.cjs');
const CP = require('./checksPolicy.cjs');
const { setChargeableCount } = require('../grading/charge.cjs');

const PHYS = 'test_series_c12_phys';
const OTHERS = ['test_series_c12_std', 'test_series_c12_app', 'test_series_c12_chem'];
const NOW = Date.parse('2026-12-21T06:30:00.000Z');

test('SKU: Physics is a pack product at 1,499 + GST, flat, packId <sku>:all, covered only by its own packId', () => {
  assert.equal(P.isPackProduct(PHYS), true);
  assert.equal(P.isC12SeriesSku(PHYS), true);
  assert.equal(P.packBaseInrAt(PHYS, NOW), 1499);
  assert.equal(P.packBaseInrAt(PHYS, Date.parse('2027-02-01T00:00:00Z')), 1499);
  assert.deepEqual(P.packAcceptedBasesInr(PHYS), [1499]);
  assert.equal(P.packIdFor(PHYS, null), `${PHYS}:all`);
  assert.deepEqual(coveringPackIds(PHYS, 'all'), [`${PHYS}:all`]);
  assert.equal(P.C12_SERIES[PHYS].family, 'c12-phys');
  assert.equal(P.C12_SERIES[PHYS].label, 'Class 12 Physics Test Series (042)');
});

test('separation: Maths / Chemistry never cover Physics and Physics never covers them or the Class 10 series', () => {
  const owned = (ids) => ids.map((packId) => ({ packId }));
  for (const o of OTHERS) {
    assert.equal(P.isAlreadyOwned(owned([`${o}:all`]), PHYS, 'all'), false, `${o} must not cover Physics`);
    assert.equal(P.isAlreadyOwned(owned([`${PHYS}:all`]), o, 'all'), false, `Physics must not cover ${o}`);
    assert.equal(coveringPackIds(o, 'all').includes(`${PHYS}:all`), false);
  }
  for (const other of ['test_series:all', 'pack_bundle:all']) assert.equal(P.isAlreadyOwned(owned([other]), PHYS, 'all'), false, other);
  assert.equal(P.isAlreadyOwned(owned([`${PHYS}:all`]), 'test_series', 'all'), false);
  assert.equal(P.isAlreadyOwned(owned([`${PHYS}:all`]), PHYS, 'all'), true);
});

test('sale: Physics needs TS_C12_ENABLED=1 AND TS_C12_PHYS_ENABLED=1; its own kill switch; the other series unaffected', () => {
  const onSale = (sku, env) => P.isPackOnSale(sku, env, { physPinned: 80, chemPinned: 80 });
  const base = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_CHEM_ENABLED: '1' };
  const on = { ...base, TS_C12_PHYS_ENABLED: '1' };
  assert.equal(onSale(PHYS, base), false, 'default OFF even when Maths and Chemistry are on sale');
  assert.equal(onSale(PHYS, { PACKS_ENABLED: '1', TS_C12_PHYS_ENABLED: '1' }), false, 'TS_C12_ENABLED still required');
  assert.equal(onSale(PHYS, { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_PHYS_ENABLED: '1' }), true, 'Chemistry\'s flag is not needed');
  for (const v of ['true', 'on', '2']) assert.equal(onSale(PHYS, { ...base, TS_C12_PHYS_ENABLED: v }), false, v);
  assert.equal(onSale(PHYS, on), true);
  assert.equal(onSale(PHYS, { ...on, TS_C12_PHYS_DISABLED: '1' }), false);
  for (const o of OTHERS) {
    assert.equal(onSale(o, base), true, `${o} on sale without the Physics flag`);
    assert.equal(onSale(o, { ...on, TS_C12_PHYS_DISABLED: '1' }), true, 'the Physics kill switch never stops another series');
  }
  assert.equal(onSale(PHYS, { ...on, TS_C12_STD_DISABLED: '1', TS_C12_APP_DISABLED: '1', TS_C12_CHEM_DISABLED: '1' }), true, 'other kill switches never stop Physics');
});

test('fail closed: with the flags on, Physics is NOT on sale while no Physics paper is pinned (absent manifest = 0)', () => {
  const on = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_PHYS_ENABLED: '1' };
  assert.equal(P.isPackOnSale(PHYS, on, { physPinned: 0 }), false);
  assert.equal(P.isPackOnSale(PHYS, on, { physPinned: 80 }), true);
  if (!fs.existsSync(C12_PHYS_MANIFEST_PATH)) {
    assert.equal(P.c12PhysPapersPinned(), 0);
    assert.equal(P.isPackOnSale(PHYS, on), false, 'today: no pinned papers -> no order can be created');
  }
  assert.equal(P.isPackOnSale('test_series_c12_std', on, { physPinned: 0 }), true, 'Maths never depends on the Physics pins');
});

test('fail closed: indexManifest drops a paper whose key / prefix tag names another family (Physics vs the others, both ways)', () => {
  const e = (key, prefix, family) => entry(key, prefix, `${key}-b1`, `text ${key}`, family);
  const good = indexManifest([e('TS12P-CT-01', 'ct-c12p-01--', 'c12-phys'), e('TS12C-CT-01', 'ct-c12c-01--', 'c12-chem'), e('TS12S-CT-01', 'ct-c12s-01--', 'c12-std')]);
  assert.equal(good.dropped, 0);
  for (const [key, prefix, family] of [
    ['TS12P-CT-02', 'ct-c12p-02--', 'c12-chem'],
    ['TS12P-CT-03', 'ct-c12p-03--', undefined],
    ['TS12P-CT-04', 'ct-c12c-04--', 'c12-phys'],
    ['TS12C-CT-05', 'ct-c12c-05--', 'c12-phys'],
    ['TS12S-FM-06', 'fm-c12s-06--', 'c12-phys'],
    ['TS-CT-M99', 'fm-c12p-07--', 'c12-std'],
  ]) {
    assert.equal(familyMatchesTag(key, prefix, family ?? 'test_series'), false, key);
    assert.equal(indexManifest([e(key, prefix, family)]).dropped, 1, key);
  }
});

test('validity: Physics ends 31 March 2027 (end of day IST), the Class 12 constant', () => {
  assert.ok(T.C12_TEST_SERIES_SKUS.includes(PHYS));
  assert.equal(T.endsMsForPack({ sku: PHYS }), Date.parse('2027-03-31T23:59:59.999+05:30'));
  assert.equal(T.untilForPack({ sku: PHYS }), '31 March 2027');
});

test('family + checks policy: c12-phys is its own Class 12 family and product (042); TS12P keys / c12p ids are Class 12', () => {
  assert.equal(C12_PHYS_FAMILY, 'c12-phys');
  assert.equal(FAMILIES['c12-phys'].sku, PHYS);
  assert.equal(FAMILIES['c12-phys'].packId, `${PHYS}:all`);
  assert.equal(FAMILIES['c12-phys'].examClass, 12);
  assert.equal(FAMILIES['c12-phys'].productId, 'c12_test_series_042');
  assert.equal(FAMILIES['c12-phys'].examSubject, 'physics');
  assert.equal(FAMILIES['c12-phys'].freeField, 'testSeriesFreeTestC12Phys');
  const freeFields = Object.values(FAMILIES).map((f) => f.freeField);
  assert.equal(new Set(freeFields).size, freeFields.length, 'one free-test pin field per family');
  assert.equal(CP.productIdOfSeriesKey('TS12P-FM-01'), 'c12_test_series_042');
  assert.equal(CP.productIdOfSeriesKey('TS12C-FM-01'), 'c12_test_series_043');
  assert.deepEqual(CP.PRODUCTS.c12_test_series_042.v2, CP.PRODUCTS.c12_test_series_043.v2, 'the same allowances as Chemistry');
  assert.equal(CP.paperClassOfSeriesKey('TS12P-FM-50'), 'full');
  assert.equal(CP.paperClassOfSeriesKey('TS12P-CT-30'), 'chapter');
  assert.equal(CP.isClass12Paper('TS12P-CT-01'), true);
  assert.equal(CP.isClass12Paper('fm-c12p-01--abc'), true);
  assert.equal(CP.paperClassOfWorksheetId('fm-c12p-01--abc'), 'full');
  assert.equal(CP.paperClassOfWorksheetId('ct-c12p-01--abc'), 'chapter');
});

test('manifest: the Physics file is OPTIONAL (absent = no papers, silent) and never part of the Class 10 manifest', () => {
  assert.equal(MANIFEST_FILES.includes(C12_PHYS_MANIFEST_PATH), false);
  assert.ok(ALL_MANIFEST_FILES.includes(C12_PHYS_MANIFEST_PATH));
});

/* ── entitlement: a Physics paper on the live gate ─────────────────────────── */

const TEXT = { std: 'Evaluate the integral of 1/x from 1 to e.', phys: 'A 4 ohm resistor carries 2 A. Find the power dissipated in it.', chem: 'Calculate the molality of a solution of 2 g NaOH in 500 g water.' };
const entry = (key, prefix, qid, text, family) => ({
  key, paperCode: key, worksheetIdPrefix: prefix, questionIds: [`${qid}-a`, qid], sectionBEQuestionIds: [qid], textHashes: { [qid]: canonicalQuestionTextHash(text) }, family,
});
const MANIFEST = indexManifest([
  entry('TS12S-FM-01', 'fm-c12s-01--', 'std-b1', TEXT.std, 'c12-std'),
  entry('TS12C-FM-01', 'fm-c12c-01--', 'chem-b1', TEXT.chem, 'c12-chem'),
  entry('TS12P-FM-01', 'fm-c12p-01--', 'phys-b1', TEXT.phys, 'c12-phys'),
]);
const BODY = {
  std: { worksheetId: 'fm-c12s-01--abc', questions: [{ qNumber: 1, questionId: 'std-b1', questionText: TEXT.std, marks: 3 }] },
  chem: { worksheetId: 'fm-c12c-01--abc', questions: [{ qNumber: 1, questionId: 'chem-b1', questionText: TEXT.chem, marks: 3 }] },
  phys: { worksheetId: 'fm-c12p-01--abc', questions: [{ qNumber: 1, questionId: 'phys-b1', questionText: TEXT.phys, marks: 3 }] },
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

test('gate: a Physics paper is graded as Class 12 Physics and ADMITTED only for a Physics owner (the stamp is server-side)', async () => {
  const paper = MANIFEST.byKey.get('TS12P-FM-01');
  assert.equal(examClassOfPaper(paper), 12);
  assert.equal(examSubjectOfPaper(paper), 'physics', 'registering c12-phys is what stamps Physics (PHYS-GRADER-1 note)');
  assert.equal(examSubjectOfPaper(MANIFEST.byKey.get('TS12C-FM-01')), 'chemistry');
  assert.equal(examSubjectOfPaper(MANIFEST.byKey.get('TS12S-FM-01')), null);
  const own = await ask(setup('free', [pack(PHYS)]), BODY.phys);
  assert.equal(own.refused, false);
  assert.equal(own.req.lazytopperTestSeriesCheck.examClass, 12);
  assert.equal(own.req.lazytopperTestSeriesCheck.examSubject, 'physics');
});

test('gate: Maths / Chemistry owners (even with Premium) are REFUSED on a Physics paper; a Physics owner is REFUSED on theirs', async () => {
  for (const o of OTHERS) {
    for (const sub of ['free', 'premium']) {
      const s = setup(sub, [pack(o)]);
      const r = await ask(s, BODY.phys);
      assert.equal(r.refused, true, `${sub} ${o} on Physics`);
      assert.equal(s.sent[0].status, 402);
    }
  }
  for (const sub of ['free', 'premium']) {
    for (const b of [BODY.std, BODY.chem]) assert.equal((await ask(setup(sub, [pack(PHYS)]), b)).refused, true, `${sub} Physics owner on ${b.worksheetId}`);
  }
  assert.equal((await ask(setup('premium', [pack('test_series')]), BODY.phys)).refused, true, 'Class 10 series + Premium never cover Physics');
});

/* ── grading: a c12-phys paper admitted by the REAL gate is graded with the Class 12 Physics rules ── */

const R = require('../grading/rules.cjs');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');
const PHYS_HEAD = 'CLASS 12 PHYSICS PAPER — CBSE CLASS XII PHYSICS (042) MARKING-SCHEME CONVENTIONS';
const CHEM_HEAD = 'CLASS 12 CHEMISTRY PAPER — CBSE CLASS XII CHEMISTRY (043) MARKING-SCHEME CONVENTIONS';
const MATHS_HEAD = 'CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS';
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

test('grading (structured path, Chapter Test + Full Mock): gate -> route on a c12-phys paper carries the Physics block, never Maths or Chemistry', async () => {
  assert.ok(R.CLASS12_PHYS_RULES_ENABLED, 'the Physics block is on by default');
  for (const extra of [{ imageBase64: 'BASE64', imageMimeType: 'application/pdf' }, {}]) {
    const body = { ...BODY.phys, subject: 'Physics', ...extra, questions: BODY.phys.questions.map((q) => ({ ...q, ...(extra.imageBase64 ? {} : { textAnswer: 'P = I^2 R = 16 W' }) })) };
    const admitted = await ask(setup('free', [pack(PHYS)]), body);
    assert.equal(admitted.refused, false);
    const h = gradingRoute();
    await h.r.handleGradeWorksheet({ ...admitted.req.body, lazytopperTestSeriesCheck: admitted.req.lazytopperTestSeriesCheck }, {});
    const text = h.text();
    assert.ok(text.includes(PHYS_HEAD), 'Class 12 Physics conventions');
    assert.ok(!text.includes(MATHS_HEAD) && !text.includes(CHEM_HEAD), 'never the Maths or Chemistry conventions');
  }
  // The same request on a Chemistry paper keeps the Chemistry block (no Physics text leaks).
  const chem = await ask(setup('free', [pack('test_series_c12_chem')]), BODY.chem);
  const c = gradingRoute();
  await c.r.handleGradeWorksheet({ ...BODY.chem, imageBase64: 'B', imageMimeType: 'application/pdf', lazytopperTestSeriesCheck: chem.req.lazytopperTestSeriesCheck }, {});
  assert.ok(c.text().includes(CHEM_HEAD) && !c.text().includes(PHYS_HEAD));
});

test('grading (single-question path): not reachable for a Test Series paper - the Answer Checker never stamps Class 12 Physics', async () => {
  const h = gradingRoute();
  await h.r.handleCheckSolution({ question: TEXT.phys, marks: 3, subject: 'Physics', textAnswer: '16 W', examClass: 12, examSubject: 'physics', worksheetId: 'fm-c12p-01--abc' }, {});
  assert.ok(h.text().length > 0);
  assert.ok(!h.text().includes(PHYS_HEAD));
});
