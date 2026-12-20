'use strict';
// C12-TS-SERVER-1 - the server side of the Class 12 Maths Test Series (Standard 041 / Applied 241).
// Run: node --test lazytopper/server/services/c12TestSeries.test.cjs
// No model, no network: an in-memory Firestore, the REAL entitlement gate, a fixture manifest with one Class 10 paper and one Class 12 paper
// per family (the real C12 manifest comes from lane C12-TS-PAPERS-1; an ABSENT file must mean "no Class 12 papers").

process.env.GRADING_LOCATE_DISABLED = '1'; // the e2e below stubs ONE model reply per call; the locate step is tested in locate.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { createEntitlementGate } = require('./entitlement.cjs');
const {
  createTestSeriesChecks, canonicalQuestionTextHash, indexManifest, loadManifest, FAMILIES, examClassOfPaper, C12_MANIFEST_PATH, MANIFEST_FILES, ALL_MANIFEST_FILES, isLivePack,
} = require('./testSeriesChecks.cjs');
const P = require('./packProducts.cjs');
const T = require('./packTerms.cjs');
const { coveringPackIds } = require('./packGrant.cjs');
const V = require('../grading/verify.cjs');
const { buildGradingContents } = require('../grading/prompt.cjs');
const { buildLocateContents } = require('../grading/locate.cjs');
const { setChargeableCount } = require('../grading/charge.cjs');

const NOW = Date.parse('2026-12-20T06:30:00.000Z');
const GRADE = '/api/grade-worksheet';

const TEXT = { c10: 'Find the HCF of 96 and 404.', std: 'Evaluate the integral of 1/x from 1 to e.', app: 'Find the EMI for a loan of 5,00,000 at 9% for 3 years.' };
const entry = (key, prefix, qid, text, extra = {}) => ({
  key, paperCode: key, worksheetIdPrefix: prefix, questionIds: [`${qid}-a`, qid], sectionBEQuestionIds: [qid], textHashes: { [qid]: canonicalQuestionTextHash(text) }, ...extra,
});
const RAW = [
  entry('TS-CT-M01', 'ct-ts1-real-numbers--', 'c10-b1', TEXT.c10),
  entry('TS-C12S-FM1', 'fm-tsc12s-1--', 'std-b1', TEXT.std, { family: 'c12-std' }),
  entry('TS-C12A-FM1', 'fm-tsc12a-1--', 'app-b1', TEXT.app, { family: 'c12-app' }),
];
const MANIFEST = indexManifest(RAW);
const q = (id, n, text) => ({ qNumber: n, questionId: id, questionText: text, marks: 3 });
const BODY = {
  c10: { worksheetId: 'ct-ts1-real-numbers--abc', questions: [q('c10-b1', 1, TEXT.c10)] },
  std: { worksheetId: 'fm-tsc12s-1--abc', questions: [q('std-b1', 1, TEXT.std)] },
  app: { worksheetId: 'fm-tsc12a-1--abc', questions: [q('app-b1', 1, TEXT.app)] },
};

function memoryDb(seed = {}) {
  const docs = new Map(Object.entries(seed).map(([k, v]) => [k, { data: v, version: 1 }]));
  const yieldNow = () => new Promise((r) => setImmediate(r));
  const snapOf = (e) => ({ exists: !!e, data: () => (e ? JSON.parse(JSON.stringify(e.data)) : undefined) });
  const write = (k, data, opts) => {
    const old = docs.get(k);
    docs.set(k, { data: JSON.parse(JSON.stringify(opts && opts.merge && old ? { ...old.data, ...data } : data)), version: (old ? old.version : 0) + 1 });
  };
  const ref = (key) => ({ key, collection: (sub) => coll(`${key}/${sub}`), async get() { await yieldNow(); return snapOf(docs.get(key)); }, async set(d, o) { await yieldNow(); write(key, d, o); } });
  const coll = (key) => ({ key, doc: (id) => ref(`${key}/${id}`) });
  return {
    docs,
    read: (k) => (docs.get(k) ? JSON.parse(JSON.stringify(docs.get(k).data)) : undefined),
    collection: (n) => coll(n),
    async runTransaction(fn) {
      const pending = [];
      const tx = { async get(r) { await yieldNow(); return snapOf(docs.get(r.key)); }, set(r, d, o) { pending.push([r.key, d, o]); } };
      const out = await fn(tx);
      for (const [k, d, o] of pending) write(k, d, o);
      return out;
    },
  };
}
const pack = (sku) => ({ packId: `${sku}:all`, sku, target: 'all', pricePaidInr: 1769, paidAt: NOW - 60_000, orderId: 'o', paymentRef: 'p', creditedToPass: false });
const SUBS = {
  free: { tier: 'free' },
  premium: { tier: 'premium', passEnd: new Date(NOW + 30 * 86400000).toISOString() },
  trial: { tier: 'trial', trialStartDate: { seconds: Math.floor((NOW - 86400000) / 1000) } },
};

function setup({ sub = 'free', packs = [], seedUser = null, manifest = MANIFEST, env = {} } = {}) {
  const uid = 'u1';
  const seed = { [`subscriptions/${uid}`]: SUBS[sub] };
  if (seedUser || packs.length) seed[`packEntitlements/${uid}`] = seedUser || {};
  for (const p of packs) seed[`packEntitlements/${uid}/packs/${p.packId}`] = p;
  const db = memoryDb(seed);
  const checks = createTestSeriesChecks({ adminFirestore: db, now: () => NOW, manifest, readBody: async (r) => r.body, env });
  const sent = [];
  const gate = createEntitlementGate({
    adminFirestore: db, logger: { warn() {}, info() {}, error() {} }, now: () => NOW, cacheTtlMs: 0, env,
    sendJson: (res, status, body) => { sent.push({ status, body }); if (res && typeof res.end === 'function') res.end(status); },
    testSeriesChecks: checks,
  });
  return { db, gate, checks, sent, uid };
}
function fakeRes() {
  const res = new EventEmitter();
  res.statusCode = 200;
  res.end = () => { res.emit('finish'); res.emit('close'); return res; };
  res.serve = (graded) => { setChargeableCount(res, graded); res.end('{}'); };
  return res;
}
/** true = the request was REFUSED (a 402/409/503 was sent), false = admitted. */
async function ask(s, body, res = fakeRes()) {
  const req = { method: 'POST', headers: { authorization: 'Bearer t' }, body };
  const before = s.sent.length;
  const refused = await s.gate.applyToRequest(req, res, GRADE, s.uid);
  return { refused, req, res, sent: s.sent.slice(before) };
}
const freeFieldOf = (db, field) => (db.read('packEntitlements/u1') || {})[field];

/* ── 1. products ─────────────────────────────────────────────────────────────────── */

test('SKUs: two separate products, 1,499 + GST (C12-PRICE-1499), packId <sku>:all, flat price, covered only by their own packId', () => {
  for (const sku of ['test_series_c12_std', 'test_series_c12_app']) {
    assert.equal(P.isPackProduct(sku), true);
    assert.equal(P.packBaseInrAt(sku, NOW), 1499);
    assert.equal(P.packBaseInrAt(sku, Date.parse('2027-02-01T00:00:00Z')), 1499, 'no founding-offer rule for Class 12');
    assert.deepEqual(P.packAcceptedBasesInr(sku), [1499], 'only the new price: an order at the old 999 is never created or granted');
    assert.equal(P.validateTarget(sku, 'whatever'), 'all');
    assert.equal(P.packIdFor(sku, null), `${sku}:all`);
    assert.deepEqual(P.parsePackId(`${sku}:all`), { sku, target: 'all' });
    assert.deepEqual(coveringPackIds(sku, 'all'), [`${sku}:all`]);
  }
  const owned = (ids) => ids.map((packId) => ({ packId }));
  assert.equal(P.isAlreadyOwned(owned(['test_series_c12_std:all']), 'test_series_c12_std', 'all'), true);
  for (const other of ['test_series:all', 'pack_bundle:all', 'test_series_c12_app:all']) {
    assert.equal(P.isAlreadyOwned(owned([other]), 'test_series_c12_std', 'all'), false, `${other} must not cover Standard`);
  }
  assert.equal(P.isAlreadyOwned(owned(['test_series_c12_std:all']), 'test_series_c12_app', 'all'), false);
  assert.equal(P.isAlreadyOwned(owned(['test_series_c12_std:all']), 'test_series', 'all'), false, 'a Class 12 pack never covers the Class 10 series');
  assert.equal(P.PACK_PRODUCTS.test_series.priceInr, 999);
  assert.equal(P.packBaseInrAt('test_series', NOW) >= 999, true, 'Class 10 price path untouched');
});

test('sale: OFF unless TS_C12_ENABLED is exactly "1"; own kill switches; PACKS_ENABLED still required; Class 10 unaffected', () => {
  const on = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1' };
  assert.equal(P.isPackOnSale('test_series_c12_std', { PACKS_ENABLED: '1' }), false, 'default OFF');
  for (const v of ['true', 'on', '2', ' 0']) assert.equal(P.isPackOnSale('test_series_c12_std', { PACKS_ENABLED: '1', TS_C12_ENABLED: v }), false, v);
  assert.equal(P.isPackOnSale('test_series_c12_std', on), true);
  assert.equal(P.isPackOnSale('test_series_c12_app', on), true);
  assert.equal(P.isPackOnSale('test_series_c12_std', { ...on, TS_C12_STD_DISABLED: '1' }), false);
  assert.equal(P.isPackOnSale('test_series_c12_app', { ...on, TS_C12_STD_DISABLED: '1' }), true, 'switches are per family');
  assert.equal(P.isPackOnSale('test_series_c12_app', { ...on, TS_C12_APP_DISABLED: 'yes' }), false);
  assert.equal(P.isPackOnSale('test_series_c12_std', { TS_C12_ENABLED: '1' }), false, 'PACKS_ENABLED is still required');
  assert.equal(P.isPackOnSale('test_series', { PACKS_ENABLED: '1' }), true, 'Class 10 Test Series: no C12 switch needed');
  assert.equal(P.isPackOnSale('test_series', { PACKS_ENABLED: '1', TS_PACK_DISABLED: '1' }), false);
});

test('validity: both Class 12 products end 31 March 2027 (end of day IST), one constant; Class 10 series validity unchanged', () => {
  assert.equal(T.C12_TEST_SERIES_ENDS_MS, Date.parse('2027-03-31T23:59:59.999+05:30'));
  assert.equal(T.C12_TEST_SERIES_UNTIL, '31 March 2027');
  for (const sku of T.C12_TEST_SERIES_SKUS) {
    assert.equal(T.endsMsForPack({ sku }), T.C12_TEST_SERIES_ENDS_MS);
    assert.equal(T.untilForPack({ sku }), '31 March 2027');
  }
  assert.equal(T.endsMsForPack({ sku: 'test_series' }), T.TEST_SERIES_ENDS_MS);
  assert.notEqual(T.TEST_SERIES_ENDS_MS, T.C12_TEST_SERIES_ENDS_MS);
});

/* ── 2. manifest ─────────────────────────────────────────────────────────────────── */

test('manifest: papers default to family test_series; C12 entries carry their family; unknown family dropped; prefix clash across files dropped', () => {
  assert.deepEqual(MANIFEST.papers.map((p) => [p.key, p.family]), [['TS-CT-M01', 'test_series'], ['TS-C12S-FM1', 'c12-std'], ['TS-C12A-FM1', 'c12-app']]);
  assert.equal(examClassOfPaper(MANIFEST.byKey.get('TS-CT-M01')), 10);
  assert.equal(examClassOfPaper(MANIFEST.byKey.get('TS-C12S-FM1')), 12);
  const bad = indexManifest([...RAW, entry('TS-X', 'fm-tsx-1--', 'x-b1', 'x', { family: 'c13' })]);
  assert.equal(bad.count, 3);
  assert.equal(bad.dropped, 1);
  const dupKey = indexManifest([...RAW, entry('TS-CT-M01', 'fm-tsc12s-9--', 'd-b1', 'd', { family: 'c12-std' })]);
  assert.equal(dupKey.dropped, 1, 'a duplicate key across the two files is dropped');
  const clash = indexManifest([...RAW, entry('TS-C12S-FM2', 'fm-tsc12s-1--x--', 'e-b1', 'e', { family: 'c12-std' })]);
  assert.equal(clash.dropped, 1, 'a C12 prefix that extends another prefix is dropped');
  const dupPrefix = indexManifest([...RAW, entry('TS-C12S-FM3', 'ct-ts1-real-numbers--', 'f-b1', 'f', { family: 'c12-std' })]);
  assert.equal(dupPrefix.dropped, 1, 'a duplicate prefix across the two files is dropped');
});

test('manifest: Class 10 MANIFEST_FILES never includes the C12 file (210 papers, all test_series); the live gate loads it via ALL_MANIFEST_FILES; an ABSENT C12 file is silent', () => {
  assert.equal(MANIFEST_FILES.includes(C12_MANIFEST_PATH), false);
  assert.ok(ALL_MANIFEST_FILES.includes(C12_MANIFEST_PATH));
  const logged = [];
  const real = loadManifest(MANIFEST_FILES, { error: (m) => logged.push(m) });
  assert.equal(real.papers.filter((p) => p.family !== 'test_series').length, 0);
  assert.equal(real.count, 210, 'Class 10 papers (180 series + 30 focus sets): exactly as before');
  assert.deepEqual(logged, []);
  if (fs.existsSync(C12_MANIFEST_PATH)) {
    const all = loadManifest(ALL_MANIFEST_FILES, { error: (m) => logged.push(m) });
    assert.deepEqual(logged, []);
    assert.equal(all.dropped, 0);
    assert.equal(all.papers.filter((p) => p.family === 'test_series').length, 210);
    assert.ok(all.papers.some((p) => p.family === 'c12-std') && all.papers.some((p) => p.family === 'c12-app'));
  }
  const absent = loadManifest([...MANIFEST_FILES, path.join(os.tmpdir(), 'no-such-c12.json')], { error: (m) => logged.push(m) });
  assert.equal(absent.count, 210);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'c12-'));
  const f = path.join(dir, 'c12.json');
  fs.writeFileSync(f, JSON.stringify(RAW.slice(1)));
  const withC12 = loadManifest([f], { error: () => {} });
  assert.equal(withC12.count, 2);
});

/* ── 3. entitlement ──────────────────────────────────────────────────────────────── */

test('a C12 paper is REFUSED for a Premium-only caller, a Board Pass holder, a Class 10 Test Series owner and the other family\'s owner', async () => {
  for (const c of [
    { name: 'premium only', sub: 'premium', packs: [] },
    { name: 'Class 10 Test Series owner', sub: 'free', packs: [pack('test_series')] },
    { name: 'Premium + Class 10 Test Series', sub: 'premium', packs: [pack('test_series')] },
    { name: 'Applied owner on a Standard paper', sub: 'free', packs: [pack('test_series_c12_app')] },
    { name: 'Premium + Applied owner on a Standard paper', sub: 'premium', packs: [pack('test_series_c12_app')] },
  ]) {
    const s = setup({ sub: c.sub, packs: c.packs, env: { TS_FREE_WRITTEN_CHECK_DISABLED: '1' } });
    const r = await ask(s, BODY.std);
    assert.equal(r.refused, true, c.name);
    assert.equal(r.sent[0].status, 402, c.name);
    assert.equal(r.req.lazytopperTestSeriesCheck, undefined, c.name);
  }
  const trial = setup({ sub: 'trial', packs: [pack('test_series')], env: { TS_FREE_WRITTEN_CHECK_DISABLED: '1' } });
  assert.equal((await ask(trial, BODY.app)).refused, true, 'a trial never covers a C12 paper either');
});

test('a C12 paper is ADMITTED for its own family\'s owner (free, trial or Premium), with examClass 12; the other family stays refused', async () => {
  for (const sub of ['free', 'trial', 'premium']) {
    for (const [fam, body] of [['test_series_c12_std', BODY.std], ['test_series_c12_app', BODY.app]]) {
      const s = setup({ sub, packs: [pack(fam)], env: { TS_FREE_WRITTEN_CHECK_DISABLED: '1' } });
      const res = fakeRes();
      const r = await ask(s, body, res);
      assert.equal(r.refused, false, `${sub} ${fam}`);
      assert.equal(r.req.lazytopperTestSeriesCheck.examClass, 12);
      assert.equal(r.req.lazytopperTestSeriesCheck.left, 1);
      res.serve(1);
      await new Promise((x) => setTimeout(x, 20));
      const used = (s.db.read('packEntitlements/u1') || {}).testSeriesChecks || {};
      assert.equal(Object.values(used)[0], 1, 'the check is counted under the paper key');
    }
  }
});

test('2 checks per paper on a C12 pack, then exhausted (402) - as Class 10', async () => {
  const s = setup({ sub: 'premium', packs: [pack('test_series_c12_std')], env: { TS_FREE_WRITTEN_CHECK_DISABLED: '1' } });
  for (let i = 0; i < 2; i += 1) {
    const res = fakeRes();
    assert.equal((await ask(s, BODY.std, res)).refused, false, `check ${i + 1}`);
    res.serve(1);
    await new Promise((x) => setTimeout(x, 20));
  }
  const third = await ask(s, BODY.std);
  assert.equal(third.refused, true);
  assert.equal(third.sent[0].status, 402);
  assert.equal(third.sent[0].body.testSeries.reason, 'exhausted');
});

test('free-test pins are PER FAMILY: a C12 free test never consumes the Class 10 one or the other C12 family\'s, and vice versa', async () => {
  const s = setup({ sub: 'free' });
  // Class 12 Standard free test pins ONLY its own field.
  const a = await ask(s, BODY.std);
  assert.equal(a.refused, false);
  assert.equal(a.req.lazytopperTestSeriesCheck.freeTest, true);
  assert.equal(a.req.lazytopperTestSeriesCheck.examClass, 12);
  assert.equal(freeFieldOf(s.db, 'testSeriesFreeTestC12Std').paper, 'TS-C12S-FM1');
  assert.equal(freeFieldOf(s.db, 'testSeriesFreeTest'), undefined);
  assert.equal(freeFieldOf(s.db, 'testSeriesFreeTestC12App'), undefined);
  // The Class 10 free test and the Applied free test are still available.
  const b = await ask(s, BODY.c10);
  assert.equal(b.refused, false, 'Class 10 free test is independent');
  assert.equal(freeFieldOf(s.db, 'testSeriesFreeTest').paper, 'TS-CT-M01');
  assert.equal(b.req.lazytopperTestSeriesCheck.examClass, undefined, 'Class 10 admission carries no examClass');
  const c = await ask(s, BODY.app);
  assert.equal(c.refused, false, 'Applied free test is independent');
  assert.equal(freeFieldOf(s.db, 'testSeriesFreeTestC12App').paper, 'TS-C12A-FM1');
});

test('free test is ONE paper per family: a second Standard paper is refused free_test_used; the Class 10 pin is unaffected', async () => {
  const two = indexManifest([...RAW, entry('TS-C12S-FM2', 'fm-tsc12s-2--', 'std2-b1', 'Another Standard question.', { family: 'c12-std' })]);
  const s = setup({ sub: 'free', manifest: two });
  assert.equal((await ask(s, BODY.std)).refused, false);
  const second = await ask(s, { worksheetId: 'fm-tsc12s-2--abc', questions: [q('std2-b1', 1, 'Another Standard question.')] });
  assert.equal(second.refused, true);
  assert.equal(second.sent[0].body.testSeries.reason, 'free_test_used');
  assert.equal((await ask(s, BODY.c10)).refused, false, 'the Class 10 free test is untouched');
});

test('Class 10 paper path is unchanged: Premium bypasses the series rule; a Class 10 owner is admitted without examClass; no C12 papers loaded = no body read', async () => {
  const prem = setup({ sub: 'premium' });
  const r = await ask(prem, BODY.c10);
  assert.equal(r.refused, false);
  assert.equal(r.req.lazytopperTestSeriesCheck, undefined, 'Premium on a Class 10 paper is never counted');
  const owner = setup({ sub: 'free', packs: [pack('test_series')] });
  const o = await ask(owner, BODY.c10);
  assert.equal(o.refused, false);
  assert.deepEqual(o.req.lazytopperTestSeriesCheck, { paperKey: 'TS-CT-M01', used: 1, left: 1, checksPerPaper: 2 });
  // Premium with a manifest that has NO Class 12 papers never even reads the body (a throwing readBody proves it).
  const db = memoryDb({ 'subscriptions/u1': SUBS.premium });
  const checks = createTestSeriesChecks({ adminFirestore: db, now: () => NOW, manifest: indexManifest(RAW.slice(0, 1)), readBody: async () => { throw new Error('body read'); } });
  const gate = createEntitlementGate({ adminFirestore: db, logger: { warn() {}, info() {}, error() {} }, now: () => NOW, cacheTtlMs: 0, sendJson() {}, testSeriesChecks: checks });
  assert.equal(await gate.applyToRequest({ method: 'POST', headers: { authorization: 'Bearer t' }, body: BODY.c10 }, fakeRes(), GRADE, 'u1'), false);
});

test('a C12 pack\'s validity: expired after 31 Mar 2027 -> expired; the family decides the end', () => {
  const p = pack('test_series_c12_std');
  assert.equal(isLivePack(p, Date.parse('2027-03-31T12:00:00+05:30'), 'c12-std'), true);
  assert.equal(isLivePack(p, Date.parse('2027-04-01T00:00:01+05:30'), 'c12-std'), false);
  assert.equal(isLivePack(p, NOW, 'c12-app'), false, 'a Standard pack is not an Applied pack');
  assert.equal(isLivePack(p, NOW), false, 'a Standard pack is not a Class 10 pack');
  assert.equal(FAMILIES['c12-std'].packId, 'test_series_c12_std:all');
});

test('status(): per family - a Standard owner sees Standard papers only; Class 10 status unchanged for the default family', async () => {
  const s = setup({ sub: 'free', packs: [pack('test_series_c12_std')], seedUser: { testSeriesChecks: { 'TS-C12S-FM1': 1, 'TS-CT-M01': 2 } } });
  const std = await s.checks.status('u1', 'c12-std');
  assert.equal(std.owned, true);
  assert.deepEqual(std.used, { 'TS-C12S-FM1': 1 });
  assert.equal(std.validUntilMs, T.C12_TEST_SERIES_ENDS_MS);
  assert.equal(await s.checks.status('u1'), null, 'no Class 10 pack');
  assert.equal(await s.checks.status('u1', 'c12-app'), null);
});

/* ── 4. grader wording ───────────────────────────────────────────────────────────── */

const gradingInput = (examClass) => ({
  questions: [{ qNumber: 1, questionText: 'Q?', topic: 't', marks: 3, ...(examClass ? { examClass } : {}) }],
  uploadByNumber: new Map(), document: null, subject: 'maths', nonce: 'n0nce', buildGeminiImagePart: () => ({}), autoDetect: null,
});
const promptText = (input) => JSON.stringify(buildGradingContents(input).contents);

test('grader: a C12 request says "CBSE Class 12 board examiner"; Class 10 (and an unmarked request) is byte-identical to before', () => {
  const c10 = promptText(gradingInput(undefined));
  assert.match(c10, /You are a CBSE Class 10 board examiner/);
  assert.equal(promptText(gradingInput(10)), c10, 'examClass 10 renders exactly as no examClass');
  const c12 = promptText(gradingInput(12));
  assert.match(c12, /You are a CBSE Class 12 board examiner/);
  assert.doesNotMatch(c12, /Class 10/);
  // C12-GRADER-RULES-1: the Class 12 conventions block (rules.cjs CLASS12_MATHS_RULES) is the only other difference.
  const block = JSON.stringify('\n\n' + require('../grading/rules.cjs').CLASS12_MATHS_RULES).slice(1, -1);
  assert.ok(c12.includes(block), 'the Class 12 conventions block is rendered for a Class 12 paper');
  // SYNC-TRUNK-2: GRADER-SETUP-B-1 (#2089) re-worded five of Class 10's numbered rules; a Class 12 paper keeps the pre-SETUP-B text
  // dev/class12 shipped, i.e. Class 10's rulebook as it renders with GRADER_SETUP_B_DISABLED=1 (read at process start).
  const script = "const {buildGradingContents}=require('../grading/prompt.cjs');process.stdout.write(JSON.stringify(buildGradingContents({questions:[{qNumber:1,questionText:'Q?',topic:'t',marks:3}],uploadByNumber:new Map(),document:null,subject:'maths',nonce:'n0nce',buildGeminiImagePart:()=>({}),autoDetect:null}).contents));";
  const legacyC10 = require('node:child_process').spawnSync(process.execPath, ['-e', script], { cwd: __dirname, env: { ...process.env, GRADER_SETUP_B_DISABLED: '1' }, encoding: 'utf8' }).stdout;
  assert.match(legacyC10, /You are a CBSE Class 10 board examiner/);
  assert.equal(c12.replace(block, '').replace('Class 12', 'Class 10'), legacyC10, 'the class word and the Class 12 block are the ONLY differences from the pre-SETUP-B Class 10 rulebook');
});

test('locate: the wording follows the class; Class 10 unchanged', () => {
  const mk = (extra) => JSON.stringify(buildLocateContents({ questions: [{ qNumber: 1, questionText: 'Q?', ...extra }], document: { imageBase64: 'AA', imageMimeType: 'application/pdf' }, nonce: 'n', buildGeminiImagePart: () => ({}) }));
  assert.match(mk({}), /CBSE Class 10 student/);
  assert.match(mk({ examClass: 12 }), /CBSE Class 12 student/);
  assert.equal(mk({ examClass: 12 }).replace('Class 12', 'Class 10'), mk({}));
});

/* ── 5. FU-C12-VERIFY-LATEX ──────────────────────────────────────────────────────── */

const C12 = { examClass: 12 };
test('verify (Class 12): \\frac{1}{2} vs 1/2 vs 0.5, x^{2} vs x², \\sqrt{3} vs √3, matrices, vectors, ₹ with Indian grouping, percentages', () => {
  const cmp = (s, k) => V.compareFinalAnswer(s, k, C12);
  assert.equal(cmp('1/2', '\\frac{1}{2}'), 'match');
  assert.equal(cmp('0.5', '\\frac{1}{2}'), 'match');
  assert.equal(cmp('\\frac{1}{2}', '0.5'), 'match');
  assert.equal(cmp('0.7', '\\frac{1}{2}'), 'mismatch', 'a wrong value is still a mismatch');
  assert.equal(cmp('\\dfrac{3}{4}', '0.75'), 'match');
  assert.equal(cmp('x²', 'x^{2}'), 'match');
  assert.equal(cmp('x^2', 'x^{2}'), 'match');
  assert.equal(cmp('√3', '\\sqrt{3}'), 'match');
  assert.equal(cmp('\\sqrt{3}', '√(3)'), 'match');
  assert.equal(cmp('[1,2;3,4]', '\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}'), 'match');
  assert.equal(cmp('[[1,2],[3,4]]', '\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}'), 'match');
  assert.equal(cmp('2i + 3j', '2\\hat{i}+3\\hat{j}'), 'match');
  assert.equal(cmp('\\vec{a}', 'a'), 'match');
  assert.equal(cmp('₹1,21,000', '₹ 121000'), 'match');
  assert.equal(cmp('Rs. 1,21,000', '\\text{₹}1,21,000'), 'match');
  assert.equal(cmp('₹1,21,000', '₹ 100000'), 'mismatch');
  assert.equal(cmp('12.5%', '12.5\\%'), 'match');
  assert.equal(cmp('12.5 %', '12.5\\%'), 'match');
  assert.equal(cmp('15%', '12.5\\%'), 'mismatch');
  assert.equal(V.equivalentFinalValue('x = 0.5', 'x = \\frac{1}{2}', C12), 'equivalent');
  assert.equal(V.equivalentFinalValue('\\frac{2}{4}', '\\frac{1}{2}', C12), 'equivalent');
  assert.equal(V.equivalentFinalValue('0.6', '\\frac{1}{2}', C12), 'different');
  assert.equal(V.compareFinalAnswerRaw('0.5', '\\frac{1}{2}', C12), 'match');
});

test('verify (Class 10): a request without examClass is byte-identical - LaTeX keys are NOT rewritten', () => {
  assert.equal(V.compareFinalAnswer('0.5', '\\frac{1}{2}'), V.compareFinalAnswer('0.5', '\\frac{1}{2}', undefined));
  assert.equal(V.compareFinalAnswer('0.5', '\\frac{1}{2}', {}), V.compareFinalAnswer('0.5', '\\frac{1}{2}'));
  assert.equal(V.compareFinalAnswer('0.5', '\\frac{1}{2}', { examClass: 10 }), V.compareFinalAnswer('0.5', '\\frac{1}{2}'));
  assert.equal(V.equivalentFinalValue('0.5', '\\frac{1}{2}'), 'skip');
  assert.equal(V.compareFinalAnswer('x = 4', 'x = 4'), 'match');
  assert.equal(V.compareFinalAnswer('x = 5', 'x = 4'), 'mismatch');
  assert.equal(V.equivalentFinalValue('45/48', '15/16'), 'equivalent');
});

test('verify: c12Plain is idempotent and leaves plain text alone', () => {
  for (const t of ['x = 4', '12.5%', '₹1,21,000', '√3', 'a/b']) assert.equal(V.c12Plain(V.c12Plain(t)), V.c12Plain(t));
  assert.equal(V.c12Plain('x = 4'), 'x = 4');
});

/* ── F1: a Class 12 MISMATCH is never reported for a symbolic key (coefficient fractions, derivatives, matrices) ─────────────────────── */

const cmp12 = (a, b) => [V.compareFinalAnswer(a, b, C12), V.compareFinalAnswerRaw(a, b, C12), V.compareFinalAnswer(b, a, C12)];
const notMismatch = (a, b, why) => { for (const v of cmp12(a, b)) assert.notEqual(v, 'mismatch', `${why || ''} ${JSON.stringify([a, b])}`); };

test('verify (Class 12): a coefficient fraction stays ONE factor, and a correct alternative form is never a MISMATCH', () => {
  assert.equal(V.c12Plain('\\frac{1}{2}\\log|x| + C'), '(1/2)log|x| + C');
  assert.equal(V.c12Plain('\\frac{1}{2}x^{2}'), '(1/2)x^2');
  assert.equal(V.c12Plain('\\frac{1}{10}\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}'), '(1/10)[1,2;3,4]');
  assert.equal(V.c12Plain('\\frac{3}{4}'), '3/4', 'a bare fraction is unchanged');
  notMismatch('log|x|/2 + C', '\\frac{1}{2}\\log|x| + C');
  notMismatch('\\frac{1}{2}\\log|x| + C', 'log|x|/2 + C');
  notMismatch('x²/2', '\\frac{1}{2}x^{2}');
  notMismatch('0.5x^2', '\\frac{1}{2}x^{2}');
  notMismatch('\\frac{x^{2}}{2} + C', '\\frac{1}{2}x^{2} + C');
  notMismatch('\\frac{1}{3}\\sin 3x + C', 'sin(3x)/3 + C');
  notMismatch('(1/2)(x + 1)', '\\frac{1}{2}(x+1)');
  // identical keys still match, and a purely numeric wrong answer is still a mismatch
  assert.equal(V.compareFinalAnswer('\\frac{1}{2}\\log|x|+C', '\\frac{1}{2}\\log|x| + C', C12), 'match');
  assert.equal(V.compareFinalAnswer('0.7', '\\frac{1}{2}', C12), 'mismatch');
  assert.equal(V.compareFinalAnswer('x = 5', 'x = 4', C12), 'mismatch', 'a bare variable on the left is still numeric');
  assert.equal(V.compareFinalAnswer('x = 5', 'x = \\frac{1}{2}', C12), 'mismatch');
});

test('verify (Class 12): F3 - a scalar-factor matrix key (A^{-1} = \\frac{1}{10}[...]) is SKIP, never a mismatch', () => {
  const key = 'A^{-1} = \\frac{1}{10}\\begin{bmatrix} 4 & -2 \\\\ -3 & 1 \\end{bmatrix}';
  for (const stu of ['\\begin{bmatrix} 0.4 & -0.2 \\\\ -0.3 & 0.1 \\end{bmatrix}', '1/10 [4,-2;-3,1]', '\\frac{1}{10}\\begin{bmatrix} 4 & -2 \\\\ -3 & 1 \\end{bmatrix}']) notMismatch(stu, key, 'scalar-factor matrix');
  assert.equal(V.compareFinalAnswer('\\begin{bmatrix} 0.4 & -0.2 \\\\ -0.3 & 0.1 \\end{bmatrix}', key, C12), 'skip');
  assert.equal(V.compareFinalAnswer('[[1,2],[3,4]]', '\\begin{bmatrix}1&5\\\\3&4\\end{bmatrix}', C12), 'mismatch', 'the same matrix shape with another entry is a different answer');
  notMismatch('[[1,2],[3,4]]', '\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}', 'the same matrix');
});

// The real Class 12 banks (src/data/questionBanks/class12): every finalAnswer with a fraction coefficient before a letter / bracket / digit.
const BANK_DIR = path.join(__dirname, '..', '..', 'src', 'data', 'questionBanks', 'class12');
function bankKeys() {
  const out = new Set();
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.ts$/.test(f.name)) {
        for (const m of fs.readFileSync(p, 'utf8').matchAll(/finalAnswer:\s*"((?:[^"\\]|\\.)*)"/g)) {
          let v; try { v = JSON.parse('"' + m[1] + '"'); } catch { continue; }
          if (/\\d?frac\{[^{}]*\}\{[^{}]*\}\s*(?:[A-Za-z(|\\[]|\d)/.test(v)) out.add(v);
        }
      }
    }
  };
  walk(BANK_DIR);
  return [...out];
}
test('verify (Class 12): every REAL bank key with a coefficient fraction vs its plain-slash student form is never a MISMATCH', { skip: !fs.existsSync(BANK_DIR) }, () => {
  const keys = bankKeys();
  assert.ok(keys.length >= 17, `expected at least the 17 coefficient-fraction keys, found ${keys.length}`);
  for (const key of keys) {
    const slash = key.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)'); // a student's "(a)/(b)" way of writing it
    const decimal = key.replace(/\\d?frac\{1\}\{2\}/g, '0.5');
    for (const stu of [slash, decimal, key]) notMismatch(stu, key, 'bank key');
  }
});

/* ── F2: end to end - an admitted Class 12 series question reaches verify with examClass 12 (and a Class 10 control does not) ───────── */

const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');
function gradeRoute(reply) {
  const calls = [];
  let captured = null;
  const route = createCheckSolutionRoute({
    sendJson: (_res, status, body) => { captured = { status, body }; },
    readJson: async (req) => req,
    callGemini: async (model, contents) => { calls.push(contents); return { text: JSON.stringify(reply), raw: {} }; },
    GEMINI_MODEL: 'test-model', ACTIVE_PROVIDER: 'test', isStubMode: () => false,
    extractJsonObjectFromText: (t) => { try { const v = JSON.parse(t); return v && typeof v === 'object' ? v : null; } catch { return null; } },
    buildGeminiImagePart: () => ({ inlineData: {} }), validateMentorImagePayload: () => ({ ok: true }), makeFenceNonce: () => 'testnonce',
  });
  return { route, calls, body: () => captured && captured.body };
}
const E2E_REPLY = {
  results: [{ qNumber: 1, studentFinalAnswer: '0.5', finalAnswerCorrect: true, annotatedSteps: [{ description: 'Answer', studentWork: '0.5', status: 'correct', marksAwarded: 1, marksDeducted: 0, teacherAnnotation: 'ok', mistakeType: null, correctedWorking: null }] }],
  summary: 'ok',
};
const e2eReq = (extra) => ({ worksheetId: 'fm-tsc12s-1--abc', imageBase64: 'BASE64', imageMimeType: 'application/pdf', subject: 'Maths', questions: [{ qNumber: 1, marks: 1, questionText: 'Find sin 30 degrees.', finalAnswer: '\\frac{1}{2}' }], ...extra });
const textOf = (h) => h.calls[0][0].parts.filter((p) => typeof p.text === 'string').map((p) => p.text).join('');

test('F2 e2e: an admitted Class 12 request is stamped examClass 12 server-side -> Class 12 prompt AND the LaTeX-aware key check (full marks for 0.5 vs \\frac{1}{2})', async () => {
  const h = gradeRoute(E2E_REPLY);
  await h.route.handleGradeWorksheet(e2eReq({ lazytopperTestSeriesCheck: { paperKey: 'TS-C12S-FM1', examClass: 12 } }), {});
  assert.match(textOf(h), /CBSE Class 12 board examiner/, 'the checkSolution stamp reaches the prompt');
  const r = h.body().results[0];
  assert.equal(r.marksAwarded, 1, 'postprocess c12Opt reaches compareFinalAnswer: 0.5 equals \\frac{1}{2}, no 0.5 cap');
});

test('F2 e2e: a client-sent examClass is IGNORED without admission, and the Class 10 control is capped exactly as before (no LaTeX read)', async () => {
  const h = gradeRoute(E2E_REPLY);
  const req = e2eReq({});
  req.questions[0].examClass = 12; // a client forging the flag
  await h.route.handleGradeWorksheet(req, {});
  assert.match(textOf(h), /CBSE Class 10 board examiner/);
  assert.doesNotMatch(textOf(h), /Class 12/);
  assert.ok(h.body().results[0].marksAwarded < 1, 'Class 10 reads the LaTeX key as a mismatch and withholds full marks, as today');
  const ctl = gradeRoute(E2E_REPLY);
  await ctl.route.handleGradeWorksheet(e2eReq({ lazytopperTestSeriesCheck: { paperKey: 'TS-CT-M01', used: 1, left: 1, checksPerPaper: 2 } }), {});
  assert.match(textOf(ctl), /CBSE Class 10 board examiner/);
  assert.ok(ctl.body().results[0].marksAwarded < 1);
});

/* ── Round 3: the safety net is back (same skeleton, other numbers = MISMATCH) and percent/degree units never mismatch ─────────────────── */

test('verify (Class 12): same skeleton + different numbers = MISMATCH; different skeleton = SKIP; same numbers in another order / folded fractions = not a mismatch', () => {
  const one = (a, b) => [V.compareFinalAnswer(a, b, C12), V.compareFinalAnswerRaw(a, b, C12)];
  for (const [a, b] of [
    ['\\frac{1}{3}\\log|x| + C', '\\frac{1}{2}\\log|x| + C'], ['x = 5', 'x = 4'], ['(2, 3)', '(2, −3)'], ['(2, -3)', '(2, 3)'], ['2x + 3', '2x + 4'],
    ['x^{3}/3 + C', 'x^{2}/3 + C'], ['\\frac{1}{2}x^{2}', '\\frac{1}{2}x^{3}'], ['₹1,21,000', '₹1,50,000'], ['A = \\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}', 'A = \\begin{bmatrix}1&2\\\\3&5\\end{bmatrix}'],
  ]) assert.deepEqual(one(a, b), ['mismatch', 'mismatch'], JSON.stringify([a, b]));
  for (const [a, b] of [
    ['(2/4)\\log|x| + C', '\\frac{1}{2}\\log|x| + C'], ['x = 4, x = -2', 'x = -2, x = 4'], ['x−3', 'x-3'], ['x^{2}/2', '\\frac{1}{2}x^{2}'], ['log|x|/2 + C', '\\frac{1}{2}\\log|x| + C'],
    ['\\frac{1}{3}\\log|x| + C', '\\frac{1}{2}\\log|x|']
  ]) for (const v of one(a, b)) assert.notEqual(v, 'mismatch', JSON.stringify([a, b]));
});

test('verify (Class 12): percent <-> decimal and degrees <-> radians are equal when they convert equal, otherwise SKIP - never a mismatch', () => {
  for (const [a, b] of [['26%', '0.26'], ['0.26', '26%'], ['50%', '1/2'], ['50\\%', '\\frac{1}{2}'], ['45°', '\\frac{\\pi}{4}'], ['\\frac{\\pi}{4}', '45°'], ['180°', 'π'], ['90°', '\\frac{\\pi}{2}'], ['\\frac{3\\pi}{4}', '135°']]) {
    assert.deepEqual([V.compareFinalAnswer(a, b, C12), V.compareFinalAnswerRaw(a, b, C12)], ['match', 'match'], JSON.stringify([a, b]));
  }
  for (const [a, b] of [['27%', '0.26'], ['30°', 'π/4'], ['45°', '45'], ['0.5', '60°'], ['50%', '45°']]) {
    for (const v of [V.compareFinalAnswer(a, b, C12), V.compareFinalAnswer(b, a, C12), V.compareFinalAnswerRaw(a, b, C12)]) assert.equal(v, 'skip', JSON.stringify([a, b]));
  }
  assert.equal(V.compareFinalAnswer('26%', '27%', C12), 'mismatch', 'the same unit is still compared');
  // Class 10 is untouched
  assert.equal(V.compareFinalAnswer('26%', '0.26'), V.compareFinalAnswer('26%', '0.26', {}));
});

test('verify (Class 12): the safety net on the REAL banks - one digit altered in each key is capped (>= the pre-F1 behaviour), and correct alternative forms are never a mismatch', { skip: !fs.existsSync(BANK_DIR) }, () => {
  const keys = new Set();
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.ts$/.test(f.name)) for (const m of fs.readFileSync(p, 'utf8').matchAll(/finalAnswer:\s*"((?:[^"\\]|\\.)*)"/g)) { try { keys.add(JSON.parse('"' + m[1] + '"')); } catch { /* not a plain string */ } }
    }
  };
  walk(BANK_DIR);
  let withDigit = 0; let capped = 0;
  const forms = [
    (k) => k.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)'), (k) => k.replace(/\\d?frac\{1\}\{2\}/g, '0.5'),
    (k) => k.replace(/−/g, '-'), (k) => k.replace(/(?<!\w)-(?=\d)/g, '−'), (k) => k.replace(/ /g, ''), (k) => k.replace(/\\\(|\\\)/g, ''),
  ];
  for (const k of keys) {
    const i = k.search(/\d/);
    if (i >= 0) { withDigit += 1; if (V.compareFinalAnswer(k.slice(0, i) + ((Number(k[i]) + 1) % 10) + k.slice(i + 1), k, C12) === 'mismatch') capped += 1; }
    for (const f of forms) { const alt = f(k); if (alt !== k) for (const v of [V.compareFinalAnswer(alt, k, C12), V.compareFinalAnswerRaw(alt, k, C12), V.compareFinalAnswer(k, alt, C12)]) assert.notEqual(v, 'mismatch', JSON.stringify([k, alt])); }
  }
  assert.ok(withDigit > 1000);
  assert.ok(capped / withDigit >= 0.7, `only ${capped}/${withDigit} altered keys are capped (measured 2554/3304; pre-F1 behaviour 910)`);
});

/* ── Round 4: rounding routes are never capped (within 1% or 1 unit of the key's last printed decimal) ───────────────────────────────── */

test('verify (Class 12): C12A-LT-DE-053 - a rounded route is never a mismatch; a clearly different number still is', () => {
  const key = '(i) V = 8,00,000 × \\((1/2)^{t/4}\\) (ii) about ₹2,82,800 (iii) 12 years';
  const stu = (v) => `(i) V = 8,00,000 × \\((1/2)^{t/4}\\) (ii) about ${v} (iii) 12 years`;
  for (const v of ['₹2,82,885', '₹2,82,900', '₹2,82,800', '₹2,83,000']) for (const r of [V.compareFinalAnswer(stu(v), key, C12), V.compareFinalAnswerRaw(stu(v), key, C12)]) assert.notEqual(r, 'mismatch', v);
  assert.equal(V.compareFinalAnswer(stu('₹2,28,800'), key, C12), 'mismatch');
  assert.equal(V.compareFinalAnswer(stu('₹2,82,800').replace('12 years', '10 years'), key, C12), 'mismatch', 'another number elsewhere in the key is still caught');
  // decimals: one unit in the key's last printed place, 1% otherwise
  for (const [a, b] of [['0.2874', '0.2873'], ['0.2872', '0.2873'], ['₹2,82,885', '₹2,82,800'], ['(2.01, -3)', '(2, -3)'], ['x = 100.5', 'x = 100']]) for (const r of [V.compareFinalAnswer(a, b, C12), V.compareFinalAnswerRaw(a, b, C12)]) assert.notEqual(r, 'mismatch', JSON.stringify([a, b]));
  for (const [a, b] of [['0.2973', '0.2873'], ['(2.8, -3)', '(2, -3)'], ['x = 105', 'x = 100']]) assert.equal(V.compareFinalAnswer(a, b, C12), 'mismatch', JSON.stringify([a, b]));
});

test('verify (Class 12): every REAL bank key perturbed by +/-0.05% on its numbers is never a mismatch (rounding routes)', { skip: !fs.existsSync(BANK_DIR) }, () => {
  const keys = new Set();
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.ts$/.test(f.name)) for (const m of fs.readFileSync(p, 'utf8').matchAll(/finalAnswer:\s*"((?:[^"\\]|\\.)*)"/g)) { try { keys.add(JSON.parse('"' + m[1] + '"')); } catch { /* not a plain string */ } }
    }
  };
  walk(BANK_DIR);
  let n = 0;
  for (const k of keys) {
    if (/\d·\d/.test(k)) continue; // a raised-dot decimal (`21·19%`): a number split by a dot is not something a student rounds
    for (const f of [1.0005, 0.9995]) {
      const alt = k.replace(/\d{1,3}(?:,\d{2,3})+(?:\.\d+)?|\d+(?:\.\d+)?/g, (t, off, whole) => { if (whole[off - 1] === '/' || whole[off + t.length] === '/' || /^ \d+\//.test(whole.slice(off + t.length))) return t; const d = (t.split('.')[1] || '').length; return String(Number((Number(t.replace(/,/g, '')) * f).toFixed(d + 2))); });
      if (alt === k) continue;
      n += 1;
      for (const v of [V.compareFinalAnswer(alt, k, C12), V.compareFinalAnswerRaw(alt, k, C12)]) assert.notEqual(v, 'mismatch', JSON.stringify([k, alt]));
    }
  }
  assert.ok(n > 1000, `perturbed ${n}`);
});

/* ── Round 5: proportional forms, half-digit precision, lowest terms ─────────────────────────────────────────────────────────────────── */

test('verify (Class 12): proportional forms with the same skeleton are SKIP (direction ratios, line / plane equations, vectors), a lone different number is still a mismatch', () => {
  const all = (a, b) => [V.compareFinalAnswer(a, b, C12), V.compareFinalAnswerRaw(a, b, C12), V.compareFinalAnswer(b, a, C12)];
  for (const [a, b] of [
    ['2, 4, 6', '1, 2, 3'], ['(2, 4, 6)', '(1, 2, 3)'], ['(-1, -2, -3)', '(1, 2, 3)'],
    ['\\frac{x-1}{4}=\\frac{y-2}{6}=\\frac{z-3}{8}', '\\frac{x-1}{2}=\\frac{y-2}{3}=\\frac{z-3}{4}'],
    ['r = a + λ(6i + 8j)', 'r = a + λ(3i + 4j)'], ['\\vec{r} = \\vec{a} + \\lambda(-3\\hat{i} - 4\\hat{j})', '\\vec{r} = \\vec{a} + \\lambda(3\\hat{i} + 4\\hat{j})'],
    ['4x + 6y = 12', '2x + 3y = 6'], ['2x + 3y - 6z = 12', '4x + 6y - 12z = 24'],
  ]) for (const v of all(a, b)) assert.notEqual(v, 'mismatch', JSON.stringify([a, b]));
  for (const [a, b] of [['2x + 3y = 7', '2x + 3y = 6'], ['(2, 4, 7)', '(1, 2, 3)'], ['x = 5', 'x = 4']]) assert.equal(V.compareFinalAnswer(a, b, C12), 'mismatch', JSON.stringify([a, b]));
});

test('verify (Class 12): precision - a student with more decimals than the key is within half a unit of the key\'s last printed digit (2 vs 1.97, 26 vs 25.7, 8% vs 7.9%), beyond it still mismatches', () => {
  for (const [stu, key] of [['1.97', '2'], ['25.7', '26'], ['7.9%', '8%'], ['2.04', '2'], ['4.4', '4']]) for (const v of [V.compareFinalAnswer(stu, key, C12), V.compareFinalAnswerRaw(stu, key, C12)]) assert.notEqual(v, 'mismatch', JSON.stringify([stu, key]));
  for (const [stu, key] of [['1.4', '2'], ['5', '4'], ['25', '26'], ['7%', '8%']]) assert.equal(V.compareFinalAnswer(stu, key, C12), 'mismatch', JSON.stringify([stu, key]));
});

test('verify (Class 12): unreduced fractions and ratios compare in lowest terms (4x/6 = 2x/3, 6:4 = 3:2)', () => {
  for (const [a, b] of [['4x/6', '2x/3'], ['\\frac{4x}{6}', '\\frac{2x}{3}'], ['6:4', '3:2'], ['x : y = 6 : 4', 'x : y = 3 : 2'], ['(1/2)·6:4', '(1/2)·3:2']]) for (const v of [V.compareFinalAnswer(a, b, C12), V.compareFinalAnswer(b, a, C12)]) assert.notEqual(v, 'mismatch', JSON.stringify([a, b]));
  assert.equal(V.compareFinalAnswer('x : y = 3 : 5', 'x : y = 3 : 2', C12), 'mismatch');
});

test('verify (Class 12): proportional scaling of EVERY real bank line / direction-ratio / plane / vector key (all numbers x2; only the denominators of x/y/z line equations x2) is never a mismatch', { skip: !fs.existsSync(BANK_DIR) }, () => {
  const keys = new Set();
  const walk = (d) => {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.ts$/.test(f.name)) for (const m of fs.readFileSync(p, 'utf8').matchAll(/finalAnswer:\s*"((?:[^"\\]|\\.)*)"/g)) { try { keys.add(JSON.parse('"' + m[1] + '"')); } catch { /* not a plain string */ } }
    }
  };
  walk(BANK_DIR);
  const NUM = /\d{1,3}(?:,\d{2,3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;
  // a line / direction-ratio / plane / vector key
  const LINE_KEY = /\\d?frac\{[^{}]*[xyz][^{}]*\}\{-?\d+\}|\\hat\{|[0-9][xyz]\s*[+−-]\s*\d*[xyz][^=]*=|\(\s*[-−]?\d+\s*,\s*[-−]?\d+\s*,\s*[-−]?\d+\s*\)/;
  const scale = (k, f) => k.replace(NUM, (t, off, whole) => (/^\d+$/.test(t) && !/\d·|·\d/.test(whole.slice(Math.max(0, off - 1), off + t.length + 1)) ? String(Number(t) * Math.abs(f)) : t));
  let n = 0; let lines = 0;
  for (const k of keys) {
    if (/\d·\d/.test(k)) continue;
    const forms = [];
    if (LINE_KEY.test(k) && !/[√^²³]|\d[.,]\d/.test(k) && (k.match(/(?<![\d.,])[1-9]\d*(?![\d.,])/g) || []).length >= 2) forms.push(scale(k, 2)); // one scaled number is just a different number

    if (/\\frac\{[^{}]*[xyz][^{}]*\}\{-?\d+\}/.test(k)) { lines += 1; forms.push(k.replace(/(\\frac\{[^{}]*[xyz][^{}]*\}\{)(-?\d+)\}/g, (m, p, d) => `${p}${Number(d) * 2}}`)); }
    for (const alt of forms) {
      if (alt === k) continue;
      n += 1;
      for (const v of [V.compareFinalAnswer(alt, k, C12), V.compareFinalAnswerRaw(alt, k, C12), V.compareFinalAnswer(k, alt, C12)]) assert.notEqual(v, 'mismatch', JSON.stringify([k, alt]));
    }
  }
  assert.ok(n >= 50 && lines > 0, `scaled ${n}, line keys ${lines}`);
});

/* ── C12-CHECKS-1 (owner, 12 Dec 2026): Class 12 is on the checks policy - every Class 12 owner is v2 while it is live ─────────── */

const CUT = Date.parse('2026-12-13T03:00:00+05:30'); // the owner's cutoff; NOW (20 Dec) is after it
const LIVE = { CHECKS_POLICY_CUTOFF_MS: String(CUT), TS_FREE_WRITTEN_CHECK_DISABLED: '1' };
const TEXT2 = { fm: 'Evaluate the integral of 2x from 0 to 3.', ct: 'Find the derivative of x cubed.' };
const C12_REAL = indexManifest([
  entry('TS12S-FM-01', 'fm-c12s-01--', 'c12fm-b1', TEXT2.fm, { family: 'c12-std' }),
  entry('TS12S-CT-01', 'ct-c12s-01--', 'c12ct-b1', TEXT2.ct, { family: 'c12-std' }),
  entry('TS-CT-M01', 'ct-ts1-real-numbers--', 'c10-b1', TEXT.c10),
]);
const FM = { worksheetId: 'fm-c12s-01--abc', questions: [q('c12fm-b1', 1, TEXT2.fm)] };
const CT = { worksheetId: 'ct-c12s-01--abc', questions: [q('c12ct-b1', 1, TEXT2.ct)] };
async function checksUntilRefused(s, body, max = 4) {
  let n = 0;
  for (; n < max; n += 1) {
    const res = fakeRes();
    const a = await ask(s, body, res);
    if (a.refused) return { n, refusal: a.sent[0] };
    res.serve(1);
    await new Promise((x) => setTimeout(x, 20));
  }
  return { n, refusal: null };
}

test('C12-CHECKS-1 · policy live: a Standard owner gets 1 check on a FULL paper and 2 on a CHAPTER test, then 402 exhausted (with the re-check message on the full paper)', async () => {
  const full = await checksUntilRefused(setup({ packs: [pack('test_series_c12_std')], manifest: C12_REAL, env: LIVE }), FM);
  assert.equal(full.n, 1);
  assert.equal(full.refusal.status, 402);
  assert.equal(full.refusal.body.testSeries.reason, 'exhausted');
  assert.match(JSON.stringify(full.refusal.body), /Check again/, 'the full paper names the Rs 29 re-check');
  const ch = await checksUntilRefused(setup({ packs: [pack('test_series_c12_std')], manifest: C12_REAL, env: LIVE }), CT);
  assert.equal(ch.n, 2);
});

test('C12-CHECKS-1 · a Class 12 owner is v2 even with a Board Pass bought BEFORE the cutoff (no Class 10 grandfathering); dormant policy: today\'s 2 checks', async () => {
  const before = new Date(CUT - 10 * 86400000).toISOString();
  const s = setup({ sub: 'premium', packs: [pack('test_series_c12_std')], manifest: C12_REAL, env: LIVE });
  await s.db.collection('subscriptions').doc('u1').set({ tier: 'premium', passStart: before, passEnd: new Date(NOW + 30 * 86400000).toISOString() });
  assert.equal((await checksUntilRefused(s, FM)).n, 1, 'v2 on Class 12 although the Board Pass predates the cutoff');
  const dormant = setup({ packs: [pack('test_series_c12_std')], manifest: C12_REAL, env: { TS_FREE_WRITTEN_CHECK_DISABLED: '1' } });
  assert.equal((await checksUntilRefused(dormant, FM)).n, 2, 'no cutoff set: 2 per paper, exactly as before');
  const off = setup({ packs: [pack('test_series_c12_std')], manifest: C12_REAL, env: { ...LIVE, CHECKS_POLICY_DISABLED: '1' } });
  assert.equal((await checksUntilRefused(off, FM)).n, 2, 'kill switch: 2 per paper');
});

test('C12-CHECKS-1 · status(c12-std) speaks the policy for the Class 12 product (1 full / 2 chapter, re-check price); paperCheckState counts a Class 12 paper on its own product, even for a Premium caller', async () => {
  const s = setup({ sub: 'premium', packs: [pack('test_series_c12_std')], manifest: C12_REAL, env: LIVE });
  const st = await s.checks.status('u1', 'c12-std');
  assert.equal(st.policy, 'v2');
  assert.equal(st.checksPerFullPaper, 1);
  assert.equal(st.checksPerChapterPaper, 2);
  assert.equal(st.recheckBaseInr, 29);
  for (const premium of [false, true]) {
    const pcs = await s.checks.paperCheckState('u1', 'fm-c12s-01--abc', premium);
    assert.ok(pcs, `premium=${premium}`);
    assert.equal(pcs.product, 'test_series');
    assert.equal(pcs.key, 'TS12S-FM-01');
    assert.equal(pcs.cls, 'full');
    assert.equal(pcs.owned, true);
    assert.equal(pcs.included, 1);
  }
  assert.equal(await s.checks.paperCheckState('u1', 'fm-c12a-01--abc', false), null, 'not a paper of a product this student owns');
});

test('C12-CHECKS-1 · the Board Pass per-paper rule never counts a Class 12 paper (by series key or by id)', () => {
  const s = setup({ manifest: C12_REAL, env: LIVE });
  assert.equal(s.checks.boardPassPaperOf(FM), null);
  assert.equal(s.checks.boardPassPaperOf(CT), null);
  assert.equal(s.checks.boardPassPaperOf({ worksheetId: 'fm-c12a-07--zz' }), null);
  assert.ok(s.checks.boardPassPaperOf({ worksheetId: 'ct-ts1-real-numbers--abc', questions: [q('c10-b1', 1, TEXT.c10)] }), 'a Class 10 chapter test still is');
});

/* ── C12-CHECKS-2 (review of #2110, B1): the Class 12 402 bodies speak the Class 12 paper type, never "chapter test" for a full paper ── */

test('C12-CHECKS-2 · 402 bodies: owner exhausted on a Class 12 FULL paper (once + Rs 29 re-check), on a CHAPTER test (twice), and a free test exhausted', async () => {
  const full = await checksUntilRefused(setup({ packs: [pack('test_series_c12_std')], manifest: C12_REAL, env: LIVE }), FM);
  assert.equal(full.n, 1);
  assert.deepEqual([full.refusal.status, full.refusal.body.error, full.refusal.body.feature], [402, 'premium_required', 'test-series-check']);
  assert.deepEqual(full.refusal.body.testSeries, { reason: 'exhausted', paperKey: 'TS12S-FM-01', checksPerPaper: 1, left: 0, policy: 'v2' });
  assert.equal(full.refusal.body.message, "You've had this paper checked once. To check it again after fixing your answers, use \"Check again\" on its scorecard (₹29 + GST (₹34 total)). Pages we couldn't read are re-uploaded free.");
  assert.doesNotMatch(full.refusal.body.message, /chapter test/, 'a Class 12 full paper is never called a chapter test');
  const ch = await checksUntilRefused(setup({ packs: [pack('test_series_c12_std')], manifest: C12_REAL, env: LIVE }), CT);
  assert.equal(ch.n, 2);
  assert.deepEqual(ch.refusal.body.testSeries, { reason: 'exhausted', paperKey: 'TS12S-CT-01', checksPerPaper: 2, left: 0, policy: 'v2' });
  assert.equal(ch.refusal.body.message, "You've had this chapter test checked twice. Pages we couldn't read are re-uploaded free.");
  // A non-owner's ONE free test (free check on): a Class 12 full paper is 1 check, and no paid re-check is offered (not a paper they own).
  const free = await checksUntilRefused(setup({ manifest: C12_REAL, env: { CHECKS_POLICY_CUTOFF_MS: String(CUT) } }), FM);
  assert.equal(free.n, 1);
  assert.deepEqual(free.refusal.body.testSeries, { reason: 'exhausted', paperKey: 'TS12S-FM-01', checksPerPaper: 1, left: 0, policy: 'v2', freeTest: true });
  assert.equal(free.refusal.body.message, "You've had this paper checked once. Pages we couldn't read are re-uploaded free.");
});

/* ── PAPER-UPLOAD-24-1 · one sitting = one check, on EVERY Class 12 product (041 Standard, 241 Applied, 043 Chemistry) ──────── */

test('PAPER-UPLOAD-24-1: on each Class 12 product, a second upload while the paper\'s own check is in flight is a 409 "still being checked" - never the 402 "checks used up" - and takes nothing', async () => {
  const CHEM_TEXT = 'Calculate the molality of a solution of 2.5 g ethanoic acid in 75 g benzene.';
  const manifest = indexManifest([
    ...RAW,
    entry('TS12C-FM-02', 'fm-c12c-02--', 'chem-b1', CHEM_TEXT, { family: 'c12-chem' }),
  ]);
  const cases = [
    ['041 Standard', 'test_series_c12_std', BODY.std, 'TS-C12S-FM1'],
    ['241 Applied', 'test_series_c12_app', BODY.app, 'TS-C12A-FM1'],
    ['043 Chemistry', 'test_series_c12_chem', { worksheetId: 'fm-c12c-02--abc', questions: [q('chem-b1', 1, CHEM_TEXT)] }, 'TS12C-FM-02'],
  ];
  for (const [label, sku, body, paperKey] of cases) {
    // one check used already; the second is in flight (a background job, not settled)
    const s = setup({ sub: 'premium', packs: [pack(sku)], manifest, env: { TS_FREE_WRITTEN_CHECK_DISABLED: '1' }, seedUser: { testSeriesChecks: { [paperKey]: 1 } } });
    const first = await ask(s, body);
    assert.equal(first.refused, false, `${label}: the sitting's upload is admitted`);
    const again = await ask(s, body);
    assert.equal(again.refused, true, `${label}`);
    assert.equal(again.sent[0].status, 409, `${label}: in flight is not "used up"`);
    assert.equal(again.sent[0].body.code, 'check_in_progress', label);
    assert.equal((freeFieldOf(s.db, 'testSeriesChecks') || {})[paperKey], 1, `${label}: nothing counted by the refused upload`);
  }
});
