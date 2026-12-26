'use strict';
// BIO-PRODUCT-1 (26 Dec 2026) - Class 12 Biology Test Series (044) as its own Class 12 product, exactly as Physics
// (c12PhysProduct.test.cjs): Rs 1,499 + GST, `test_series_c12_bio:all`, valid till 31 Mar 2027, dark until TS_C12_ENABLED=1 AND
// TS_C12_BIO_ENABLED=1 AND a Biology paper is pinned. No other purchase (the PCM combos included) covers Biology and Biology covers
// nothing else. Its papers are stamped 'biology' server-side, never 'physics' and never Class 10 Science.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { EventEmitter } = require('node:events');
const { createEntitlementGate } = require('./entitlement.cjs');
const { createTestSeriesChecks, canonicalQuestionTextHash, indexManifest, examClassOfPaper, examSubjectOfPaper, familyMatchesTag, FAMILIES, ALL_MANIFEST_FILES, MANIFEST_FILES, C12_BIO_MANIFEST_PATH, C12_BIO_FAMILY } = require('./testSeriesChecks.cjs');
const P = require('./packProducts.cjs');
const T = require('./packTerms.cjs');
const { coveringPackIds } = require('./packGrant.cjs');
const CP = require('./checksPolicy.cjs');
const { setChargeableCount } = require('../grading/charge.cjs');

const BIO = 'test_series_c12_bio';
const OTHERS = ['test_series_c12_std', 'test_series_c12_app', 'test_series_c12_chem', 'test_series_c12_phys'];
const COMBOS = ['test_series_c12_pcm_std', 'test_series_c12_pcm_app'];
/** Every flag a Biology sale needs. */
const BIO_ON = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_BIO_ENABLED: '1' };
/** Run `fn` as if the grader did (true) or did not (undefined / false) have the Biology marking rules (BIO-GRADER-1). */
function withRules(value, fn) {
  const rules = require('../grading/rules.cjs');
  const had = Object.prototype.hasOwnProperty.call(rules, 'CLASS12_BIO_RULES_ENABLED');
  const old = rules.CLASS12_BIO_RULES_ENABLED;
  const restore = () => { if (had) rules.CLASS12_BIO_RULES_ENABLED = old; else delete rules.CLASS12_BIO_RULES_ENABLED; };
  rules.CLASS12_BIO_RULES_ENABLED = value;
  let out;
  try { out = fn(); } catch (e) { restore(); throw e; }
  if (out && typeof out.then === 'function') return out.finally(restore);
  restore();
  return out;
}
const NOW = Date.parse('2026-12-21T06:30:00.000Z');

test('SKU: Biology is a pack product at 1,499 + GST, flat, packId <sku>:all, covered only by its own packId', () => {
  assert.equal(P.isPackProduct(BIO), true);
  assert.equal(P.isC12SeriesSku(BIO), true);
  assert.equal(P.packBaseInrAt(BIO, NOW), 1499);
  assert.equal(P.packBaseInrAt(BIO, Date.parse('2027-02-01T00:00:00Z')), 1499);
  assert.deepEqual(P.packAcceptedBasesInr(BIO), [1499]);
  assert.equal(P.packIdFor(BIO, null), `${BIO}:all`);
  assert.deepEqual(coveringPackIds(BIO, 'all'), [`${BIO}:all`]);
  assert.equal(P.C12_SERIES[BIO].family, 'c12-bio');
  assert.equal(P.C12_SERIES[BIO].label, 'Class 12 Biology Test Series (044)');
});

test('separation: Maths / Chemistry never cover Biology and Biology never covers them or the Class 10 series', () => {
  const owned = (ids) => ids.map((packId) => ({ packId }));
  for (const o of OTHERS) {
    assert.equal(P.isAlreadyOwned(owned([`${o}:all`]), BIO, 'all'), false, `${o} must not cover Biology`);
    assert.equal(P.isAlreadyOwned(owned([`${BIO}:all`]), o, 'all'), false, `Biology must not cover ${o}`);
    assert.equal(coveringPackIds(o, 'all').includes(`${BIO}:all`), false);
  }
  for (const other of ['test_series:all', 'pack_bundle:all']) assert.equal(P.isAlreadyOwned(owned([other]), BIO, 'all'), false, other);
  assert.equal(P.isAlreadyOwned(owned([`${BIO}:all`]), 'test_series', 'all'), false);
  assert.equal(P.isAlreadyOwned(owned([`${BIO}:all`]), BIO, 'all'), true);
});

test('sale: Biology needs TS_C12_ENABLED=1 AND TS_C12_BIO_ENABLED=1; its own kill switch; the other series unaffected', () => {
  const onSale = (sku, env) => withRules(true, () => P.isPackOnSale(sku, env, { bioPinned: 80, chemPinned: 80, physPinned: 80 }));
  const base = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_CHEM_ENABLED: '1', TS_C12_PHYS_ENABLED: '1' };
  const on = { ...base, TS_C12_BIO_ENABLED: '1' };
  assert.equal(onSale(BIO, base), false, 'default OFF even when Maths, Chemistry and Physics are on sale');
  assert.equal(onSale(BIO, { PACKS_ENABLED: '1', TS_C12_BIO_ENABLED: '1' }), false, 'TS_C12_ENABLED still required');
  assert.equal(onSale(BIO, { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_BIO_ENABLED: '1' }), true, 'Chemistry\'s flag is not needed');
  for (const v of ['true', 'on', '2']) assert.equal(onSale(BIO, { ...base, TS_C12_BIO_ENABLED: v }), false, v);
  assert.equal(onSale(BIO, on), true);
  assert.equal(onSale(BIO, { ...on, TS_C12_BIO_DISABLED: '1' }), false);
  for (const o of OTHERS) {
    assert.equal(onSale(o, base), true, `${o} on sale without the Biology flag`);
    assert.equal(onSale(o, { ...on, TS_C12_BIO_DISABLED: '1' }), true, 'the Biology kill switch never stops another series');
  }
  assert.equal(onSale(BIO, { ...on, TS_C12_STD_DISABLED: '1', TS_C12_APP_DISABLED: '1', TS_C12_CHEM_DISABLED: '1', TS_C12_PHYS_DISABLED: '1' }), true, 'other kill switches never stop Biology');
});

test('fail closed: with the flags on, Biology is NOT on sale while no Biology paper is pinned (absent manifest = 0)', () => {
  const on = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_BIO_ENABLED: '1' };
  withRules(true, () => assert.equal(P.isPackOnSale(BIO, on, { bioPinned: 0 }), false));
  withRules(true, () => assert.equal(P.isPackOnSale(BIO, on, { bioPinned: 80 }), true));
  if (!fs.existsSync(C12_BIO_MANIFEST_PATH)) {
    assert.equal(P.c12BioPapersPinned(), 0);
    assert.equal(P.isPackOnSale(BIO, on), false, 'today: no pinned papers -> no order can be created');
  }
  assert.equal(P.isPackOnSale('test_series_c12_std', on, { bioPinned: 0 }), true, 'Maths never depends on the Biology pins');
});

test('fail closed: indexManifest drops a paper whose key / prefix tag names another family (Biology vs the others, both ways)', () => {
  const e = (key, prefix, family) => entry(key, prefix, `${key}-b1`, `text ${key}`, family);
  const good = indexManifest([e('TS12B-CT-01', 'ct-c12b-01--', 'c12-bio'), e('TS12C-CT-01', 'ct-c12c-01--', 'c12-chem'), e('TS12S-CT-01', 'ct-c12s-01--', 'c12-std')]);
  assert.equal(good.dropped, 0);
  for (const [key, prefix, family] of [
    ['TS12B-CT-02', 'ct-c12b-02--', 'c12-chem'],
    ['TS12B-CT-03', 'ct-c12b-03--', undefined],
    ['TS12B-CT-04', 'ct-c12c-04--', 'c12-bio'],
    ['TS12C-CT-05', 'ct-c12c-05--', 'c12-bio'],
    ['TS12S-FM-06', 'fm-c12s-06--', 'c12-bio'],
    ['TS-CT-M99', 'fm-c12b-07--', 'c12-std'],
  ]) {
    assert.equal(familyMatchesTag(key, prefix, family ?? 'test_series'), false, key);
    assert.equal(indexManifest([e(key, prefix, family)]).dropped, 1, key);
  }
});

test('validity: Biology ends 31 March 2027 (end of day IST), the Class 12 constant', () => {
  assert.ok(T.C12_TEST_SERIES_SKUS.includes(BIO));
  assert.equal(T.endsMsForPack({ sku: BIO }), Date.parse('2027-03-31T23:59:59.999+05:30'));
  assert.equal(T.untilForPack({ sku: BIO }), '31 March 2027');
});

test('family + checks policy: c12-bio is its own Class 12 family and product (044); TS12B keys / c12b ids are Class 12', () => {
  assert.equal(C12_BIO_FAMILY, 'c12-bio');
  assert.equal(FAMILIES['c12-bio'].sku, BIO);
  assert.equal(FAMILIES['c12-bio'].packId, `${BIO}:all`);
  assert.equal(FAMILIES['c12-bio'].examClass, 12);
  assert.equal(FAMILIES['c12-bio'].productId, 'c12_test_series_044');
  assert.equal(FAMILIES['c12-bio'].examSubject, 'biology');
  assert.equal(FAMILIES['c12-bio'].freeField, 'testSeriesFreeTestC12Bio');
  const freeFields = Object.values(FAMILIES).map((f) => f.freeField);
  assert.equal(new Set(freeFields).size, freeFields.length, 'one free-test pin field per family');
  assert.equal(CP.productIdOfSeriesKey('TS12B-FM-01'), 'c12_test_series_044');
  assert.equal(CP.productIdOfSeriesKey('TS12C-FM-01'), 'c12_test_series_043');
  assert.deepEqual(CP.PRODUCTS.c12_test_series_044.v2, CP.PRODUCTS.c12_test_series_043.v2, 'the same allowances as Chemistry');
  assert.equal(CP.paperClassOfSeriesKey('TS12B-FM-50'), 'full');
  assert.equal(CP.paperClassOfSeriesKey('TS12B-CT-30'), 'chapter');
  assert.equal(CP.isClass12Paper('TS12B-CT-01'), true);
  assert.equal(CP.isClass12Paper('fm-c12b-01--abc'), true);
  assert.equal(CP.paperClassOfWorksheetId('fm-c12b-01--abc'), 'full');
  assert.equal(CP.paperClassOfWorksheetId('ct-c12b-01--abc'), 'chapter');
});

test('manifest: the Biology file is OPTIONAL (absent = no papers, silent) and never part of the Class 10 manifest', () => {
  assert.equal(MANIFEST_FILES.includes(C12_BIO_MANIFEST_PATH), false);
  assert.ok(ALL_MANIFEST_FILES.includes(C12_BIO_MANIFEST_PATH));
});

/* ── entitlement: a Biology paper on the live gate ─────────────────────────── */

const TEXT = { std: 'Evaluate the integral of 1/x from 1 to e.', bio: 'State what happens to the endometrium when the corpus luteum degenerates.', chem: 'Calculate the molality of a solution of 2 g NaOH in 500 g water.' };
const entry = (key, prefix, qid, text, family) => ({
  key, paperCode: key, worksheetIdPrefix: prefix, questionIds: [`${qid}-a`, qid], sectionBEQuestionIds: [qid], textHashes: { [qid]: canonicalQuestionTextHash(text) }, family,
});
const MANIFEST = indexManifest([
  entry('TS12S-FM-01', 'fm-c12s-01--', 'std-b1', TEXT.std, 'c12-std'),
  entry('TS12C-FM-01', 'fm-c12c-01--', 'chem-b1', TEXT.chem, 'c12-chem'),
  entry('TS12B-FM-01', 'fm-c12b-01--', 'bio-b1', TEXT.bio, 'c12-bio'),
]);
const BODY = {
  std: { worksheetId: 'fm-c12s-01--abc', questions: [{ qNumber: 1, questionId: 'std-b1', questionText: TEXT.std, marks: 3 }] },
  chem: { worksheetId: 'fm-c12c-01--abc', questions: [{ qNumber: 1, questionId: 'chem-b1', questionText: TEXT.chem, marks: 3 }] },
  bio: { worksheetId: 'fm-c12b-01--abc', questions: [{ qNumber: 1, questionId: 'bio-b1', questionText: TEXT.bio, marks: 3 }] },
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
  const coll = (key) => ({ key, doc: (id) => ref(`${key}/${id}`), async get() { await tick(); return { docs: [...docs].filter(([k]) => k.startsWith(`${key}/`) && !k.slice(key.length + 1).includes('/')).map(([k, e]) => ({ id: k.slice(key.length + 1), ...snapOf(e) })) }; } });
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
function setup(sub, packs, env = { TS_FREE_WRITTEN_CHECK_DISABLED: '1' }) {
  const seed = { 'subscriptions/u1': sub === 'premium' ? { tier: 'premium', passEnd: new Date(NOW + 30 * 86400000).toISOString() } : { tier: 'free' } };
  seed['packEntitlements/u1'] = {};
  for (const p of packs) seed[`packEntitlements/u1/packs/${p.packId}`] = p;
  const db = memoryDb(seed);
  const checks = createTestSeriesChecks({ adminFirestore: db, now: () => NOW, manifest: MANIFEST, readBody: async (r) => r.body, env });
  const sent = [];
  const gate = createEntitlementGate({
    adminFirestore: db, logger: { warn() {}, info() {}, error() {} }, now: () => NOW, cacheTtlMs: 0, env,
    sendJson: (res, status, body) => { sent.push({ status, body }); if (res && typeof res.end === 'function') res.end(status); },
    testSeriesChecks: checks,
  });
  return { gate, sent, db, checks };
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

test('gate: a Biology paper is graded as Class 12 Biology and ADMITTED only for a Biology owner (the stamp is server-side)', async () => {
  const paper = MANIFEST.byKey.get('TS12B-FM-01');
  assert.equal(examClassOfPaper(paper), 12);
  assert.equal(examSubjectOfPaper(paper), 'biology', 'registering c12-bio is what stamps Biology (BIO-PRODUCT-1)');
  assert.equal(examSubjectOfPaper(MANIFEST.byKey.get('TS12C-FM-01')), 'chemistry');
  assert.equal(examSubjectOfPaper(MANIFEST.byKey.get('TS12S-FM-01')), null);
  const own = await ask(setup('free', [pack(BIO)]), BODY.bio);
  assert.equal(own.refused, false);
  assert.equal(own.req.lazytopperTestSeriesCheck.examClass, 12);
  assert.equal(own.req.lazytopperTestSeriesCheck.examSubject, 'biology');
});

test('gate: Maths / Chemistry owners (even with Premium) are REFUSED on a Biology paper; a Biology owner is REFUSED on theirs', async () => {
  for (const o of OTHERS) {
    for (const sub of ['free', 'premium']) {
      const s = setup(sub, [pack(o)]);
      const r = await ask(s, BODY.bio);
      assert.equal(r.refused, true, `${sub} ${o} on Biology`);
      assert.equal(s.sent[0].status, 402);
    }
  }
  for (const sub of ['free', 'premium']) {
    for (const b of [BODY.std, BODY.chem]) assert.equal((await ask(setup(sub, [pack(BIO)]), b)).refused, true, `${sub} Biology owner on ${b.worksheetId}`);
  }
  assert.equal((await ask(setup('premium', [pack('test_series')]), BODY.bio)).refused, true, 'Class 10 series + Premium never cover Biology');
});

test('the PCM combos never open, cover or need Biology, and Biology never counts towards one', () => {
  const owned = (ids) => ids.map((packId) => ({ packId }));
  for (const combo of COMBOS) {
    assert.equal(P.c12ComponentsOf(combo).includes(BIO), false);
    assert.equal(P.isAlreadyOwned(owned([`${combo}:all`, ...P.c12ComponentsOf(combo).map((c) => `${c}:all`)]), BIO, null), false);
    assert.equal(P.refusesNewOrder(owned([`${BIO}:all`, 'test_series_c12_phys:all']), combo, null), false, 'one of the three + Biology: still sold');
  }
  assert.deepEqual(P.c12ComponentsOf(BIO), []);
  const env = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_CHEM_ENABLED: '1', TS_C12_PHYS_ENABLED: '1' };
  for (const combo of COMBOS) assert.equal(P.isPackOnSale(combo, env, { chemPinned: 80, physPinned: 80, bioPinned: 0 }), true);
});

test('a Biology order reads as Class 12 Biology everywhere the server names it', () => {
  const { serverPaperTitle } = require('./markingReports.cjs');
  assert.equal(serverPaperTitle('TS12B-FM-07'), 'Class 12 Biology (044) Full-Length Paper 7');
  const { benefitLine } = require('./abandonedCheckout.cjs');
  assert.match(benefitLine({ kind: 'pack', sku: BIO }), /^Class 12 Biology .*31 March 2027\.$/);
  const { isC12WorksheetId } = require('../grading/durableRecord.cjs');
  assert.equal(isC12WorksheetId('ct-c12b-01--abc'), true);
});

test('admin grant: a new Biology grant needs everything a sale needs, kill switch included; every other series unaffected', () => {
  const G = require('./adminGrantSeries.cjs');
  for (const env of [{}, BIO_ON, { ...BIO_ON, TS_C12_BIO_DISABLED: '1' }]) for (const sku of G.GRANTABLE_SERIES_SKUS) assert.equal(G.isGrantableSku(sku, env), true, sku);
  if (P.c12BioPapersPinned() === 0) withRules(true, () => assert.equal(G.isGrantableSku(BIO, BIO_ON), false, 'no papers pinned'));
  const real = P.isPackOnSale;
  P.isPackOnSale = (sku, env, opts) => real(sku, env, { ...opts, bioPinned: 80 }); // a simulated pin
  try {
    withRules(true, () => {
      assert.equal(G.isGrantableSku(BIO, BIO_ON), true);
      for (const k of Object.keys(BIO_ON)) assert.equal(G.isGrantableSku(BIO, { ...BIO_ON, [k]: '' }), false, `without ${k}`);
      assert.equal(G.isGrantableSku(BIO, { ...BIO_ON, TS_C12_BIO_DISABLED: '1' }), false, 'kill switch');
      assert.throws(() => G.validateGrantInput({ uid: 'u1', sku: BIO, requestId: 'req-12345', adminUid: 'a1', nowMs: NOW }), /one of the Test Series/);
    });
    withRules(undefined, () => assert.equal(G.isGrantableSku(BIO, BIO_ON), false, 'no Biology marking rules'));
  } finally {
    P.isPackOnSale = real;
  }
});

test('sale lock: Biology is never on sale unless the grader has the Biology rules; their kill switches close it; Physics is unaffected', () => {
  const pins = { bioPinned: 80, physPinned: 80 };
  const own = require('../grading/rules.cjs').CLASS12_BIO_RULES_ENABLED === true;
  assert.equal(P.isPackOnSale(BIO, BIO_ON, pins), own, 'as this checkout is: true only once BIO-GRADER-1 is merged');
  for (const v of [undefined, false]) withRules(v, () => {
    assert.equal(P.isPackOnSale(BIO, BIO_ON, pins), false);
    assert.equal(P.isPackOnSale('test_series_c12_phys', { ...BIO_ON, TS_C12_PHYS_ENABLED: '1' }, pins), true);
  });
  withRules(true, () => {
    assert.equal(P.isPackOnSale(BIO, BIO_ON, pins), true);
    for (const k of ['GRADER_C12_BIO_RULES_DISABLED', 'GRADER_C12_RULES_DISABLED']) assert.equal(P.isPackOnSale(BIO, { ...BIO_ON, [k]: '1' }, pins), false, k);
  });
});

test('free test: a non-owner is marked free on a pinned Biology paper only while Biology is on sale; an owner is checked regardless', async () => {
  const run = (rules, env, packs, body = BODY.bio) => withRules(rules, async () => {
    const s = setup('free', packs, env);
    const free = await s.checks.freeTestStatus('u1', 'c12-bio');
    const grade = await s.checks.freeTestGrade({ body }, 'u1');
    return { ...(await ask(s, body)), s, free, grade };
  });
  const off = { ...BIO_ON, TS_C12_BIO_ENABLED: '' };
  const killed = { ...BIO_ON, TS_C12_BIO_DISABLED: '1' };
  for (const [rules, env] of [[true, {}], [true, off], [true, killed], [undefined, BIO_ON], [true, { ...BIO_ON, GRADER_C12_BIO_RULES_DISABLED: '1' }]]) {
    const r = await run(rules, env, []);
    assert.equal(r.refused, true, JSON.stringify(env));
    assert.equal(r.s.sent[0].status, 402);
    assert.equal(r.req.lazytopperTestSeriesCheck, undefined);
    assert.deepEqual([r.free, r.grade], [null, false]);
    assert.equal((r.s.db.read('packEntitlements/u1') || {}).testSeriesFreeTestC12Bio, undefined, 'nothing pinned');
    const owner = await run(rules, env, [pack(BIO)]);
    assert.equal(owner.refused, false, 'an owner keeps checking');
    assert.equal(owner.req.lazytopperTestSeriesCheck.freeTest, undefined);
    const phys = await run(rules, env, [], BODY.std);
    assert.equal(phys.refused, false, 'another series\'s free test is unchanged');
    assert.equal(phys.req.lazytopperTestSeriesCheck.freeTest, true);
  }
  const on = await run(true, BIO_ON, []);
  assert.equal(on.refused, false);
  assert.equal(on.req.lazytopperTestSeriesCheck.freeTest, true);
  assert.equal(on.grade, true);
});

/* ── /api/packs/mine?c12=1: no Biology row before launch ── */
test('packs/mine: the bio row appears only with TS_C12_BIO_ENABLED=1 or a held Biology pack', async () => {
  const { createPackRoutes } = require('../routes/packs.cjs');
  const rows = async (env, packs) => {
    const s = setup('free', packs);
    let body = null;
    const routes = createPackRoutes({
      adminFirestore: s.db, sendJson: (_r, _s, b) => { body = b; }, verifiedCaller: { resolveVerifiedUid: async () => 'u1' },
      getLicensee: async () => ({ name: 'A', email: 'a@b.c' }), telemetry: null, now: () => NOW, env: { PACKS_ENABLED: '1', ...env },
    });
    await routes.handleMine({ method: 'GET', url: '/api/packs/mine?c12=1', headers: { authorization: 'Bearer t' } }, {});
    return Object.keys(body.c12);
  };
  assert.deepEqual(await rows({}, []), ['std', 'app']);
  assert.deepEqual(await rows({ TS_C12_CHEM_ENABLED: '1', TS_C12_PHYS_ENABLED: '1' }, []), ['std', 'app', 'chem', 'phys']);
  assert.deepEqual(await rows({ TS_C12_BIO_ENABLED: '1' }, []), ['std', 'app', 'bio']);
  assert.deepEqual(await rows({}, [pack(BIO)]), ['std', 'app', 'bio']);
});

/* ── grading: a c12-bio paper admitted by the REAL gate reaches the grader stamped 'biology' ── */

const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');
const PHYS_HEAD = 'CLASS 12 PHYSICS PAPER';
const CHEM_HEAD = 'CLASS 12 CHEMISTRY PAPER';
function gradingRoute(create = createCheckSolutionRoute) {
  const calls = [];
  const r = create({
    sendJson: () => {}, readJson: async (req) => req,
    callGemini: async (_m, contents) => { calls.push(contents); return { text: JSON.stringify({ results: [{ qNumber: 1, couldNotRead: false, annotatedSteps: [{ description: 'a', studentWork: 'x', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null, correctedWorking: null }] }], summary: '' }) }; },
    GEMINI_MODEL: 'test-model', ACTIVE_PROVIDER: 'test', isStubMode: () => false,
    extractJsonObjectFromText: (t) => { try { return JSON.parse(t); } catch { return null; } },
    buildGeminiImagePart: () => ({ inlineData: {} }), validateMentorImagePayload: () => ({ ok: true }), makeFenceNonce: () => 'testnonce',
  });
  return { r, text: () => calls.map((c) => JSON.stringify(c)).join('') };
}

test('grading (structured path, Chapter Test + Full Mock): a c12-bio paper is graded as Class 12, never with the Physics or Chemistry block', async () => {
  const body = { ...BODY.bio, subject: 'Biology', imageBase64: 'BASE64', imageMimeType: 'application/pdf' };
  const admitted = await ask(setup('free', [pack(BIO)]), body);
  assert.equal(admitted.refused, false);
  assert.equal(admitted.req.lazytopperTestSeriesCheck.examSubject, 'biology');
  const h = gradingRoute();
  await h.r.handleGradeWorksheet({ ...admitted.req.body, lazytopperTestSeriesCheck: admitted.req.lazytopperTestSeriesCheck }, {});
  const text = h.text();
  assert.match(text, /CBSE Class 12 board examiner/);
  assert.ok(!text.includes(PHYS_HEAD) && !text.includes(CHEM_HEAD));
});

test('grading: every question of a c12-bio paper reaches the grading core with examClass 12 and examSubject biology', async () => {
  const core = require('../grading/core.cjs');
  const routePath = require.resolve('../routes/checkSolution.cjs');
  const real = core.createGradingCore;
  const seen = [];
  const cached = require.cache[routePath];
  try {
    core.createGradingCore = (deps) => { const c = real(deps); return { ...c, gradeSet: (input) => { seen.push(input); return c.gradeSet(input); } }; };
    delete require.cache[routePath];
    const admitted = await ask(setup('free', [pack(BIO)]), BODY.bio);
    const h = gradingRoute(require('../routes/checkSolution.cjs').createCheckSolutionRoute);
    await h.r.handleGradeWorksheet({ ...BODY.bio, subject: 'Biology', imageBase64: 'B', imageMimeType: 'application/pdf', lazytopperTestSeriesCheck: admitted.req.lazytopperTestSeriesCheck }, {});
  } finally {
    core.createGradingCore = real;
    require.cache[routePath] = cached;
  }
  assert.equal(seen.length, 1);
  assert.equal(seen[0].subject, 'Biology');
  assert.deepEqual(seen[0].questions.map((q) => [q.examClass, q.examSubject]), [[12, 'biology']]);
});

test('grading: the stamp comes from the manifest family only - a body that claims another subject changes nothing', async () => {
  const lie = { ...BODY.bio, subject: 'Physics', examSubject: 'physics', questions: BODY.bio.questions.map((q) => ({ ...q, examSubject: 'physics' })) };
  const admitted = await ask(setup('free', [pack(BIO)]), lie);
  assert.equal(admitted.req.lazytopperTestSeriesCheck.examSubject, 'biology');
  const h = gradingRoute();
  await h.r.handleGradeWorksheet({ ...lie, imageBase64: 'B', imageMimeType: 'application/pdf', lazytopperTestSeriesCheck: admitted.req.lazytopperTestSeriesCheck }, {});
  assert.ok(h.text().length > 0 && !h.text().includes(PHYS_HEAD));
});

test('grading (single-question path): the Answer Checker never stamps Class 12 Biology', async () => {
  const h = gradingRoute();
  await h.r.handleCheckSolution({ question: TEXT.bio, marks: 3, subject: 'Biology', textAnswer: 'It breaks down.', examClass: 12, examSubject: 'biology', worksheetId: 'fm-c12b-01--abc' }, {});
  assert.ok(h.text().length > 0 && !/CBSE Class 12 board examiner/.test(h.text()));
});

test('KNOWN GAP (pinned, not wanted): with no Biology rules in the grader, a Biology paper carries the Class 12 MATHS conventions block', async () => {
  // prompt.cjs rulesText gives every Class 12 paper that is not Chemistry or Physics the Maths block. BIO-PRODUCT-1 may not change prompt
  // text; the Biology grading lane replaces this. Until it lands, Biology must stay off sale. When it lands, this test turns red: update it.
  const admitted = await ask(setup('free', [pack(BIO)]), BODY.bio);
  const h = gradingRoute();
  await h.r.handleGradeWorksheet({ ...BODY.bio, subject: 'Biology', imageBase64: 'B', imageMimeType: 'application/pdf', lazytopperTestSeriesCheck: admitted.req.lazytopperTestSeriesCheck }, {});
  assert.ok(h.text().includes('CLASS 12 PAPER — CBSE CLASS XII MARKING-SCHEME CONVENTIONS'));
});
