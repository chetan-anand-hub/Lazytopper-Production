'use strict';
// ADMIN-GRANT-SERIES-1 - POST /api/admin/grant-series. An entitlement change, so each must-hold has a test:
//   A  admin only (the REAL gate, adminTelemetry.requireFirebaseAdmin), five SKUs only, never a price from the body
//   B  one transaction, idempotent, never overwrites a bought pack
//   C  every ownership / checks-policy / credit / PDF reader handles it (there is NO order behind it)
//   D  never a sale: the real sales readers answer the same before and after
//   E  account export and erasure cover it
// Run: node --test lazytopper/server/routes/adminGrantSeries.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { EventEmitter } = require('node:events');

const { createAdminGrantSeriesRoutes, ADMIN_GRANT_SERIES_PATH } = require('./adminGrantSeries.cjs');
const { createAdminTelemetryRoutes } = require('./adminTelemetry.cjs');
const { createPackRoutes } = require('./packs.cjs');
const { createAdminPurchasesRoutes } = require('./adminPurchases.cjs');
const { createAdminBuyerAreasRoutes } = require('./adminBuyerAreas.cjs');
const { createAdminUnpaidOrdersRoutes } = require('./adminUnpaidOrders.cjs');
const { GRANTABLE_SERIES_SKUS } = require('../services/adminGrantSeries.cjs');
const { grantPack, listPacks } = require('../services/packGrant.cjs');
const { isAlreadyOwned } = require('../services/packProducts.cjs');
const { boardPassCreditFor } = require('../services/packCredit.cjs');
const { testSeriesUpgradeCreditFor } = require('../services/tsUpgradeCredit.cjs');
const { createBuyerVersionResolver } = require('../services/checksPolicy.cjs');
const { createTestSeriesChecks, FAMILIES, indexManifest, canonicalQuestionTextHash } = require('../services/testSeriesChecks.cjs');
const { buyerRefFor } = require('../services/packCovering.cjs');
const { movePackOrder } = require('../services/adminMovePurchase.cjs');
const { extendPremium } = require('../services/premiumExtension.cjs');
const { createAccountErasureService, loadStudentDataMap } = require('../services/accountErasure.cjs');
const { createAccountExportService } = require('../services/accountExport.cjs');

const NOW = Date.parse('2026-12-21T12:00:00+05:30');
const DAY = 86400000;
const ADMIN = 'admin-owner-uid';
const U = 'student1';
const PHYS = 'test_series_c12_phys';
const BODY = { uid: U, sku: PHYS, requestId: 'req-grant-0001' };
const CUTOFF_ENV = { CHECKS_POLICY_CUTOFF_MS: String(Date.parse('2026-12-13T00:00:00+05:30')) };

/* ── in-memory Firestore: queries, listDocuments, deletes, optimistic transactions (reads before writes enforced) ── */
const stamp = (ms) => ({ toDate: () => new Date(ms), toMillis: () => ms });
const cmp = (v) => (v && typeof v.toMillis === 'function' ? v.toMillis() : v instanceof Date ? v.getTime() : v);
function memoryDb(seed = {}) {
  const docs = new Map(Object.entries(seed).map(([k, v]) => [k, { data: v, v: 1 }]));
  const writes = [];
  const tick = () => new Promise((r) => setImmediate(r));
  const out = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v instanceof Date ? stamp(v.getTime()) : v]));
  const snap = (key) => { const e = docs.get(key); return { exists: !!e, id: key.split('/').pop(), ref: ref(key), data: () => (e ? out(e.data) : undefined) }; };
  const write = (key, data, opts) => {
    const old = docs.get(key);
    docs.set(key, { data: { ...(opts && opts.merge && old ? old.data : {}), ...data }, v: (old ? old.v : 0) + 1 });
    writes.push(key);
  };
  const under = (key) => [...docs.keys()].filter((k) => k.startsWith(`${key}/`) && !k.slice(key.length + 1).includes('/'));
  const query = (key, filters = [], order = null, max = Infinity) => ({
    where: (f, op, val) => query(key, [...filters, [f, op, val]], order, max),
    orderBy: (f, dir) => query(key, filters, [f, dir], max),
    limit: (n) => query(key, filters, order, n),
    select: () => query(key, filters, order, max),
    async get() {
      await tick();
      const ok = (d) => filters.every(([f, op, val]) => {
        const a = cmp(d[f]); const b = cmp(val);
        if (a === undefined) return false;
        return op === '==' ? a === b : op === '>=' ? a >= b : op === '<' ? a < b : op === '<=' ? a <= b : op === '>' ? a > b : assert.fail(op);
      });
      let keys = under(key).filter((k) => ok(docs.get(k).data));
      if (order) keys = keys.filter((k) => docs.get(k).data[order[0]] !== undefined).sort((a, b) => (cmp(docs.get(a).data[order[0]]) - cmp(docs.get(b).data[order[0]])) * (order[1] === 'desc' ? -1 : 1));
      const list = keys.slice(0, max).map(snap);
      return { docs: list, size: list.length, empty: list.length === 0, forEach: (fn) => list.forEach(fn) };
    },
  });
  const ref = (key) => ({
    key, id: key.split('/').pop(), path: key,
    collection: (sub) => coll(`${key}/${sub}`),
    async get() { await tick(); return snap(key); },
    async set(d, o) { write(key, d, o); },
    async delete() { docs.delete(key); },
  });
  let auto = 0;
  const coll = (key) => ({ ...query(key), doc: (id) => ref(`${key}/${id || `auto${(auto += 1)}`}`), async listDocuments() { return under(key).map(ref); } });
  return {
    docs, writes,
    read: (k) => (docs.get(k) ? docs.get(k).data : undefined),
    keys: () => [...docs.keys()].sort(),
    collection: coll,
    async runTransaction(fn) {
      for (let i = 0; i < 10; i += 1) {
        const seen = []; const pending = [];
        const result = await fn({
          async get(r) { assert.equal(pending.length, 0, 'a read after a write'); await tick(); seen.push([r.key, docs.get(r.key) ? docs.get(r.key).v : 0]); return snap(r.key); },
          set(r, d, o) { pending.push([r.key, d, o]); },
          delete(r) { pending.push([r.key, null]); },
        });
        await tick();
        if (seen.some(([k, v]) => (docs.get(k) ? docs.get(k).v : 0) !== v)) continue;
        for (const [k, d, o] of pending) { if (d === null) docs.delete(k); else write(k, d, o); }
        return result;
      }
      throw new Error('contention');
    },
  };
}

const USERS = { [U]: { uid: U, email: 'stu@x.in' }, merged1: { uid: 'merged1', disabled: true }, [ADMIN]: { uid: ADMIN, email: 'o@x.in' } };
const firebaseAdmin = {
  auth: () => ({
    async verifyIdToken(t) {
      if (t === 'admin-token') return { uid: ADMIN };
      if (t === 'student-token') return { uid: U };
      throw new Error('invalid token');
    },
    async getUser(uid) {
      if (USERS[uid]) return USERS[uid];
      throw Object.assign(new Error('no user'), { code: 'auth/user-not-found' });
    },
    async getUsers(ids) { return { users: ids.map(({ uid }) => USERS[uid]).filter(Boolean) }; },
    async getUserByEmail() { throw Object.assign(new Error('no user'), { code: 'auth/user-not-found' }); },
  }),
};
const sendJson = (res, status, body) => { res.status = status; res.body = body; };

function harness({ seed = {}, adminUids = ADMIN, now = () => NOW } = {}) {
  process.env.ADMIN_FIREBASE_UIDS = adminUids;
  const db = memoryDb(seed);
  const { requireFirebaseAdmin } = createAdminTelemetryRoutes({ sendJson: () => {}, firebaseAdmin, telemetry: null });
  let bodyReads = 0;
  const routes = createAdminGrantSeriesRoutes({ sendJson, readJson: async (r) => { bodyReads += 1; return r.body; }, adminFirestore: db, firebaseAdmin, requireAdmin: requireFirebaseAdmin, now });
  const post = async (token, body) => {
    const res = {};
    await routes.handle({ method: 'POST', url: ADMIN_GRANT_SERIES_PATH, headers: token ? { authorization: `Bearer ${token}` } : {}, body }, res);
    return res;
  };
  return { db, post, bodyReads: () => bodyReads };
}
const packKey = (sku, uid = U) => `packEntitlements/${uid}/packs/${sku}:all`;
async function granted(sku = PHYS, seed = {}) {
  const h = harness({ seed });
  const res = await h.post('admin-token', { ...BODY, sku });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return h;
}

/* ── A. who, what, and never a price ── */

test('A ★★ a signed-in STUDENT is 403 (even for their own uid), no / forged token 401, no allowlist 503, no gate 503: nothing read, nothing written', async () => {
  const h = harness();
  assert.equal((await h.post('student-token', BODY)).status, 403);
  assert.equal((await h.post(null, BODY)).status, 401);
  assert.equal((await h.post('forged', BODY)).status, 401);
  assert.equal(h.bodyReads(), 0);
  assert.deepEqual(h.db.keys(), []);
  const closed = harness({ adminUids: '' });
  assert.equal((await closed.post('admin-token', BODY)).status, 503);
  assert.deepEqual(closed.db.keys(), []);
  const res = {};
  await createAdminGrantSeriesRoutes({ sendJson, readJson: async () => BODY, adminFirestore: memoryDb(), firebaseAdmin }).handle({ headers: {} }, res);
  assert.equal(res.status, 503);
});

test('A ★ index.cjs mounts it POST-only behind adminTelemetryRoutes.requireFirebaseAdmin', () => {
  const src = fs.readFileSync(path.resolve(__dirname, '..', 'index.cjs'), 'utf8');
  const line = src.split('\n').find((l) => l.includes(`reqPath === '${ADMIN_GRANT_SERIES_PATH}'`));
  assert.ok(line);
  assert.match(line, /req\.method === 'POST'.*handleAdminGrantSeries.*firebaseAdmin.*requireAdmin: adminTelemetryRoutes\.requireFirebaseAdmin/);
});

test('A ★★ a price (or any other field) in the body is refused, and only the five series can be given', async () => {
  const h = harness();
  for (const extra of [{ priceInr: 1 }, { pricePaidInr: 0 }, { amountPaise: 100 }, { paidAt: 1 }, { orderId: 'o' }, { grantedBy: 'x' }]) {
    assert.equal((await h.post('admin-token', { ...BODY, ...extra })).status, 400, JSON.stringify(extra));
  }
  for (const sku of ['pack_bundle', 'pack_cbq', 'till_boards', 'month', 'recheck_29', 'test_series:all', 'constructor', '', null, ['test_series'], undefined]) {
    assert.equal((await h.post('admin-token', { ...BODY, sku })).status, 400, String(sku));
  }
  for (const bad of [{ uid: 'a/b' }, { uid: '' }, { uid: 5 }, { requestId: 'x' }, { requestId: 'a/bcdefghij' }]) {
    assert.equal((await h.post('admin-token', { ...BODY, ...bad })).status, 400, JSON.stringify(bad));
  }
  for (const body of [null, [], 'x']) assert.equal((await h.post('admin-token', body)).status, 400);
  assert.deepEqual(h.db.keys(), []);
  assert.deepEqual([...GRANTABLE_SERIES_SKUS], ['test_series', 'test_series_c12_std', 'test_series_c12_app', 'test_series_c12_chem', PHYS]);
});

test('A an unknown / erased account is 404, a disabled (merged-away) one 409, a series past its end date 409: nothing written', async () => {
  const h = harness();
  assert.equal((await h.post('admin-token', { ...BODY, uid: 'erasedUid' })).status, 404);
  assert.equal((await h.post('admin-token', { ...BODY, uid: 'merged1' })).body.code, 'account-disabled');
  assert.deepEqual(h.db.keys(), []);
  const late = harness({ now: () => Date.parse('2027-04-01T00:00:01+05:30') });
  assert.equal((await late.post('admin-token', BODY)).body.code, 'series-ended');
  assert.deepEqual(late.db.keys(), []);
});

/* ── B. what is written, once ── */

test('B ★★ exactly three documents: the pack (paid shape, price 0, says who gave it), its parent, the audit record', async () => {
  for (const sku of GRANTABLE_SERIES_SKUS) {
    const h = await granted(sku);
    assert.deepEqual(h.db.keys(), [`packEntitlements/${U}`, packKey(sku), `subscriptions/${U}/adminGrants/${BODY.requestId}`]);
    const at = new Date(NOW);
    assert.deepEqual(h.db.read(packKey(sku)), {
      source: 'admin_grant', grantedBy: 'admin', grantedByUid: ADMIN, grantedAt: at,
      packId: `${sku}:all`, sku, target: 'all', pricePaidInr: 0, paidAt: NOW, orderId: null, paymentRef: null, creditedToPass: false,
    });
    assert.deepEqual(h.db.read(`subscriptions/${U}/adminGrants/${BODY.requestId}`), {
      action: 'grant_test_series', requestId: BODY.requestId, sku, packId: `${sku}:all`, pricePaidInr: 0, isSale: false, adminUid: ADMIN, createdAt: at,
    });
  }
});

test('B ★ the paid writer is reused: a paid grant and a free one carry the same core fields', async () => {
  const db = memoryDb({ 'payOrders/o1': { uid: U, passType: PHYS, packTarget: null, amountPaise: 149900, status: 'created' } });
  // 1,499 all-in = an accepted order amount (orderAmountMatchesBase); the checks before the writer are unchanged.
  await grantPack({ db, uid: U, order: { orderId: 'o1' }, paymentRef: 'pay_1', nowMs: NOW });
  const paid = db.read(packKey(PHYS));
  assert.deepEqual(paid, { packId: `${PHYS}:all`, sku: PHYS, target: 'all', pricePaidInr: 1499, paidAt: NOW, orderId: 'o1', paymentRef: 'pay_1', creditedToPass: false });
  const free = (await granted()).db.read(packKey(PHYS));
  for (const k of Object.keys(paid)) assert.ok(k in free, k);
  // grantPack is not a way in without a paid order.
  await assert.rejects(grantPack({ db: memoryDb(), uid: U, order: { orderId: 'none' }, paymentRef: 'pay_x', nowMs: NOW }), /payment order not found/);
  await assert.rejects(grantPack({ db: memoryDb({ 'payOrders/o2': { uid: U, passType: PHYS, amountPaise: 0, status: 'created' } }), uid: U, order: { orderId: 'o2' }, paymentRef: 'p', nowMs: NOW }), /amount does not match/);
});

test('B ★★ replay of requestId = no second write; the same id for another series or an Extend = 409', async () => {
  const h = await granted();
  const n = h.db.writes.length;
  const again = await h.post('admin-token', BODY);
  assert.equal(again.status, 200);
  assert.equal(again.body.replayed, true);
  assert.equal((await h.post('admin-token', { ...BODY, sku: 'test_series' })).body.code, 'request-mismatch');
  assert.equal(h.db.writes.length, n);
  // The audit collection is shared with Extend Premium: neither can replay the other's id.
  await assert.rejects(extendPremium({ uid: U, days: 7, requestId: BODY.requestId, adminUid: ADMIN, now: NOW }, { firestore: h.db }), /already used/);
  const e = harness({ seed: { [`subscriptions/${U}`]: { tier: 'free' } } });
  await extendPremium({ uid: U, days: 7, requestId: BODY.requestId, adminUid: ADMIN, now: NOW }, { firestore: e.db });
  assert.equal((await e.post('admin-token', BODY)).body.code, 'request-mismatch');
});

test('B ★★ already owned (BOUGHT) = says so, writes nothing: the paid record is untouched', async () => {
  const bought = { packId: `${PHYS}:all`, sku: PHYS, target: 'all', pricePaidInr: 1769, paidAt: NOW - DAY, orderId: 'order_1', paymentRef: 'pay_1', creditedToPass: false };
  const h = harness({ seed: { [packKey(PHYS)]: bought } });
  const res = await h.post('admin-token', BODY);
  assert.equal(res.status, 200);
  assert.equal(res.body.alreadyOwned, true);
  assert.equal(h.db.writes.length, 0);
  assert.deepEqual(h.db.read(packKey(PHYS)), bought);
});

test('B ★ two clicks at once (same id, and two different ids): one pack, one audit record', async () => {
  for (const second of [BODY.requestId, 'req-grant-0002']) {
    const h = harness();
    const both = await Promise.all([h.post('admin-token', BODY), h.post('admin-token', { ...BODY, requestId: second })]);
    assert.deepEqual(both.map((r) => r.status), [200, 200]);
    assert.equal(both.filter((r) => !r.body.replayed && !r.body.alreadyOwned).length, 1);
    assert.equal(h.db.keys().filter((k) => k.includes('/adminGrants/')).length, 1);
  }
});

test('B an open "ask a parent to pay" link for the series is closed; a link for another product stays open', async () => {
  const h = await granted(PHYS, {
    'parentPayLinks/a': { uid: U, status: 'open', product: 'pack', packSku: PHYS, packTarget: 'all' },
    'parentPayLinks/b': { uid: U, status: 'open', product: 'pack', packSku: 'test_series', packTarget: 'all' },
  });
  assert.equal(h.db.read('parentPayLinks/a').status, 'owned');
  assert.equal(h.db.read('parentPayLinks/b').status, 'open');
});

/* ── C. the readers ── */

test('C ★★ /api/packs/mine: owned, valid till the series end, no admin uid leaked, no Board Pass credit from a free pack', async () => {
  for (const sku of GRANTABLE_SERIES_SKUS) {
    const h = await granted(sku);
    const checks = createTestSeriesChecks({ adminFirestore: h.db, now: () => NOW, env: CUTOFF_ENV });
    // No TS_C12_* launch flag in env: the granted series must show even while it is not on sale.
    const routes = createPackRoutes({
      sendJson, adminFirestore: h.db, now: () => NOW, env: {}, testSeriesChecks: checks, foundingOfferOpen: true,
      verifiedCaller: { resolveVerifiedUid: async () => U }, getLicensee: async () => ({ name: 'Stu', email: 'stu@x.in' }),
    });
    const res = {};
    await routes.handleMine({ url: '/api/packs/mine?c12=1', headers: {} }, res);
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.deepEqual(res.body.packs, [{ packId: `${sku}:all`, sku, target: 'all', pricePaidInr: 0, paidAt: NOW, orderId: null }]);
    assert.deepEqual(res.body.licensee, { name: 'Stu', email: 'stu@x.in' });
    assert.equal(JSON.stringify(res.body).includes(ADMIN), false);
    assert.equal(res.body.boardPassCredit.creditInr, 0);
    if (sku === 'test_series') {
      assert.equal(res.body.ownsTestSeries, true);
      assert.ok(res.body.testSeries);
    } else {
      const field = sku.replace('test_series_c12_', '');
      assert.equal(res.body.c12[field].owns, true);
      assert.equal(res.body.c12[field].status.active, true);
      for (const [other, v] of Object.entries(res.body.c12)) if (other !== field) assert.equal(v.owns, false, other);
    }
  }
});

test('C ★★ checks: every family is a live owner until its end date', async (t) => {
  // BIO-PRODUCT-1: Biology (044) can be given only while it is on sale (c12BioProduct.test.cjs pins the refusals); here it is.
  const packProducts = require('../services/packProducts.cjs');
  const real = packProducts.isPackOnSale;
  packProducts.isPackOnSale = (sku, ...rest) => sku === 'test_series_c12_bio' || real(sku, ...rest);
  t.after(() => { packProducts.isPackOnSale = real; });
  for (const [family, fam] of Object.entries(FAMILIES)) {
    const h = await granted(fam.sku);
    const checks = createTestSeriesChecks({ adminFirestore: h.db, now: () => NOW, env: CUTOFF_ENV });
    assert.equal(await checks.ownsActive(U, family), true, family);
    const s = await checks.status(U, family);
    assert.equal(s.active, true);
    assert.equal(s.validUntilMs, fam.endsMs);
    const later = createTestSeriesChecks({ adminFirestore: h.db, now: () => fam.endsMs + 1, env: CUTOFF_ENV });
    assert.equal(await later.ownsActive(U, family), false, `${family} ends like a bought one`);
  }
});

test('C ★★ a real Physics paper check is admitted for the granted account and refused (402 path) without the grant', async () => {
  const text = 'A 4 ohm resistor carries 2 A. Find the power dissipated in it.';
  const manifest = indexManifest([{ key: 'TS12P-FM-01', paperCode: 'TS12P-FM-01', worksheetIdPrefix: 'fm-c12p-01--', questionIds: ['q-a', 'q-b'], sectionBEQuestionIds: ['q-b'], textHashes: { 'q-b': canonicalQuestionTextHash(text) }, family: 'c12-phys' }]);
  const ask = (db) => createTestSeriesChecks({ adminFirestore: db, now: () => NOW, manifest, readBody: async (r) => r.body, env: { ...CUTOFF_ENV, TS_FREE_WRITTEN_CHECK_DISABLED: '1' } })
    .decide({ headers: {}, body: { worksheetId: 'fm-c12p-01--abc', questions: [{ qNumber: 1, questionId: 'q-b', questionText: text, marks: 3 }] } }, new EventEmitter(), U);
  const own = await ask((await granted()).db);
  assert.equal(own.kind, 'admitted', JSON.stringify(own));
  assert.equal(own.version, 'v2');
  const none = await ask(memoryDb());
  assert.equal(none.reason, 'not_owner');
});

test('C ★★ checks policy: a free Class 10 series is a NEW buyer (v2) - it never earns the pre-cutoff allowance', async () => {
  const h = await granted('test_series');
  const versionFor = createBuyerVersionResolver({ adminFirestore: h.db, env: CUTOFF_ENV, now: () => NOW }).versionFor;
  assert.deepEqual(await versionFor(U), { version: 'v2', reason: 'new_buyer' });
});

test('C ★★ no credit is ever earned from a free series (Board Pass pack credit, Test Series upgrade credit)', async () => {
  const h = await granted('test_series');
  assert.equal((await boardPassCreditFor(h.db, U, 'till_boards', 2262, NOW)).creditInr, 0);
  const ts = await testSeriesUpgradeCreditFor(h.db, U, 'till_boards', {});
  assert.equal(ts.creditBaseInr, 0);
  assert.equal(ts.readFailed, false);
  assert.equal(ts.reason, 'no_order');
});

test('C ★ the PDF stamp with no order prints the pack id, never "null", and does not read an order', async () => {
  const h = await granted('test_series');
  const owned = await listPacks(h.db, U);
  assert.deepEqual(buyerRefFor({ templates: [] }, owned, 'test_series:all', 'none'), { orderId: 'test_series:all', paidAtMs: NOW });
});

test('C ★ buying it again is refused (the order routes\' own rule); a payment already in flight is kept and flagged duplicate; an order cannot "move" it', async () => {
  const h = await granted(PHYS, { 'payOrders/o9': { uid: U, passType: PHYS, packTarget: null, amountPaise: 149900, status: 'created' } });
  assert.equal(isAlreadyOwned(await listPacks(h.db, U), PHYS, 'all'), true);
  const r = await grantPack({ db: h.db, uid: U, order: { orderId: 'o9' }, paymentRef: 'pay_9', nowMs: NOW + 1000 });
  assert.equal(r.duplicate, true);
  assert.equal(h.db.read('payOrders/o9').duplicate, true, 'refundable');
  assert.equal(h.db.read(packKey(PHYS)).source, 'admin_grant');
  await assert.rejects(movePackOrder({ db: h.db, orderId: 'o9', toUid: 'someone', adminUid: ADMIN, nowMs: NOW }), /no pack from this order/);
});

/* ── D. never a sale ── */

test('D ★★ Purchases, buyer areas, click conversions and unpaid orders answer the same before and after a free grant', async () => {
  const seed = {
    'payOrders/real1': { uid: 'buyer1', passType: 'test_series', packTarget: 'all', amountPaise: 117900, baseInr: 999, gstInr: 180, status: 'paid', paymentId: 'pay_r', paidAt: new Date(NOW - DAY), createdAt: new Date(NOW - DAY) },
    'payOrders/open1': { uid: 'buyer2', passType: PHYS, packTarget: 'all', amountPaise: 176900, status: 'created', createdAt: new Date(NOW - DAY) },
  };
  const h = harness({ seed });
  const deps = { sendJson, sendJsonWithHeaders: (res, s, b) => sendJson(res, s, b), adminFirestore: h.db, firebaseAdmin, requireAdmin: async () => ({ ok: true, uid: ADMIN }), now: () => NOW, env: {} };
  const purchases = createAdminPurchasesRoutes(deps);
  const readers = {
    purchases: (res) => purchases.list({ url: '/api/admin/purchases' }, res),
    clicks: (res) => purchases.clickConversions({ url: '/api/admin/purchases/click-conversions' }, res),
    areas: (res) => createAdminBuyerAreasRoutes(deps).handle({ url: '/api/admin/purchases/buyer-areas' }, res),
    unpaid: (res) => createAdminUnpaidOrdersRoutes(deps).list({ url: '/api/admin/unpaid-orders' }, res),
  };
  const run = async () => {
    const out = {};
    for (const [k, fn] of Object.entries(readers)) {
      const res = { writeHead(s) { this.status = s; }, setHeader() {}, end(b) { this.body = b; } };
      await fn(res);
      assert.equal(res.status, 200, `${k}: ${JSON.stringify(res.body)}`);
      out[k] = JSON.parse(JSON.stringify(res.body ?? null));
    }
    return out;
  };
  const before = await run();
  assert.equal(before.purchases.items.length, 1, 'control: the readers do see a real sale');
  const orders = () => h.db.keys().filter((k) => !k.startsWith('packEntitlements/') && !k.startsWith('subscriptions/')).map((k) => [k, h.db.read(k)]);
  const ordersBefore = orders();
  assert.equal((await h.post('admin-token', BODY)).status, 200);
  assert.deepEqual(await run(), before);
  assert.deepEqual(orders(), ordersBefore, 'no order, invoice, counter, email or event document');
});

test('D ★ no sales / email / invoice / conversion module reads an entitlement as a sale, and the grant code never reaches one', () => {
  const read = (f) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');
  const services = fs.readdirSync(path.resolve(__dirname, '../services')).filter((f) => /^(gst|opsReport|abandoned|adClick|paymentReceipt|meta|guestAbandon|unclaimed)/.test(f) && f.endsWith('.cjs') && !f.includes('.test.'));
  assert.ok(services.includes('gstInvoice.cjs') && services.includes('opsReport.cjs') && services.includes('abandonedCheckout.cjs'));
  for (const f of ['routes/adminPurchases.cjs', 'routes/adminBuyerAreas.cjs', 'routes/adminUnpaidOrders.cjs', 'routes/adminVisitorsByCity.cjs', ...services.map((s) => `services/${s}`)]) {
    const code = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(code, /'packEntitlements'|ENTITLEMENTS_COLLECTION|adminGrants/, f);
  }
  const code = (read('services/adminGrantSeries.cjs') + read('routes/adminGrantSeries.cjs')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(code, /payOrders|gstInvoice|[eE]mail|razorpay|telemetry\.|analytics/i);
});

test('D ★ only the paid grant and this service call the entitlement writer', () => {
  const root = path.resolve(__dirname, '..');
  const hits = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.cjs') && !e.name.endsWith('.test.cjs') && fs.readFileSync(p, 'utf8').includes('writePackEntitlement')) hits.push(path.relative(root, p));
    }
  };
  walk(root);
  assert.deepEqual(hits.sort(), ['services/adminGrantSeries.cjs', 'services/packGrant.cjs']);
});

/* ── E. export and erasure (the REAL student data map) ── */

test('E ★★ account export contains the grant and its audit record; erasure deletes both', async () => {
  const h = await granted();
  const locations = loadStudentDataMap().filter((l) => /^(packEntitlements|subscriptions)(\.|$)/.test(l.id));
  const exported = await createAccountExportService({ firebaseAdmin, adminFirestore: h.db, locations, resolveBucketName: () => 'b' }).exportAccount(U);
  const text = JSON.stringify(exported);
  assert.ok(text.includes(`${PHYS}:all`) && text.includes('admin_grant'), 'the pack');
  assert.ok(text.includes('grant_test_series'), 'the audit record');
  const erased = await createAccountErasureService({ firebaseAdmin, adminFirestore: h.db, locations, resolveBucketName: () => 'b' }).eraseAccount(U);
  assert.equal(erased.ok, true);
  assert.deepEqual(h.db.keys(), []);
});
