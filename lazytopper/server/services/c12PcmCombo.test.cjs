'use strict';
// C12-PCM-1 (owner ruling 25 Dec 2026: "PCM combo pack should be 2500+gst"). One order opens Physics + Chemistry + one Maths series.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./packProducts.cjs');
const T = require('./packTerms.cjs');
const { grantPack, listPacks, coveringPackIds } = require('./packGrant.cjs');
const { movePackOrder } = require('./adminMovePurchase.cjs');
const { isLivePack } = require('./testSeriesChecks.cjs');
const { productOf, finishPayingUrl } = require('./abandonedCheckout.cjs');

const STD = 'test_series_c12_pcm_std';
const APP = 'test_series_c12_pcm_app';
const [PHYS, CHEM, MSTD, MAPP] = ['phys', 'chem', 'std', 'app'].map((x) => `test_series_c12_${x}`);
const NOW = Date.parse('2026-12-25T07:00:00.000Z');
const own = (...skus) => skus.map((s) => ({ packId: `${s}:all` }));

function memoryDb(seed = {}) {
  const docs = new Map(Object.entries(seed));
  const snap = (k) => ({ exists: docs.has(k), id: k.split('/').pop(), data: () => (docs.has(k) ? { ...docs.get(k) } : undefined) });
  const list = (key, f) => ({ docs: [...docs.keys()].filter((k) => k.startsWith(`${key}/`) && k.split('/').length === key.split('/').length + 1 && (!f || docs.get(k)[f[0]] === f[1])).map(snap) });
  let auto = 0;
  const ref = (key) => ({ key, id: key.split('/').pop(), collection: (s) => coll(`${key}/${s}`), get: async () => snap(key) });
  const coll = (key) => ({ doc: (id) => ref(`${key}/${id || `auto${(auto += 1)}`}`), get: async () => list(key), where: (f, _o, v) => ({ get: async () => list(key, [f, v]) }) });
  return {
    docs,
    collection: coll,
    async runTransaction(fn) {
      const w = [];
      const out = await fn({
        get: async (r) => { assert.equal(w.length, 0, 'every read before any write'); return snap(r.key); },
        set: (r, d, o) => w.push(() => docs.set(r.key, o && o.merge ? { ...(docs.get(r.key) || {}), ...d } : d)),
        delete: (r) => w.push(() => docs.delete(r.key)),
      });
      w.forEach((f) => f());
      return out;
    },
  };
}
const orderDoc = (sku, uid, amountPaise = 295000, extra = {}) => ({ uid, passType: sku, packTarget: 'all', amountPaise, baseInr: 2500, gstInr: 450, status: 'created', createdAt: new Date(NOW), ...extra });
const pay = (db, uid, orderId, paymentRef = `pay_${orderId}`) => grantPack({ db, uid, order: { orderId }, paymentRef, nowMs: NOW });

test('price: 2,500 + GST, flat, one accepted base; packId <sku>:all; valid till 31 March 2027', () => {
  for (const sku of [STD, APP]) {
    assert.equal(P.packBaseInrAt(sku, NOW), 2500);
    assert.deepEqual(P.packAcceptedBasesInr(sku), [2500]);
    assert.equal(P.packIdFor(sku, 'x'), `${sku}:all`);
    assert.equal(T.untilForPack({ sku }), '31 March 2027');
  }
  assert.deepEqual([...P.c12ComponentsOf(STD)], [PHYS, CHEM, MSTD]);
  assert.deepEqual([...P.c12ComponentsOf(APP)], [PHYS, CHEM, MAPP]);
  assert.deepEqual([...P.c12ComponentsOf(PHYS)], []);
  assert.deepEqual(coveringPackIds(APP, 'all'), [`${PHYS}:all`, `${CHEM}:all`, `${MAPP}:all`]);
});

test('sale: only while all three components are on sale, and its own switch is off', () => {
  const on = { PACKS_ENABLED: '1', TS_C12_ENABLED: '1', TS_C12_CHEM_ENABLED: '1', TS_C12_PHYS_ENABLED: '1' };
  const sale = (sku, env, o = { physPinned: 80, chemPinned: 80 }) => P.isPackOnSale(sku, env, o);
  assert.equal(sale(STD, on), true);
  assert.equal(sale(APP, on), true);
  for (const k of Object.keys(on)) assert.equal(sale(STD, { ...on, [k]: '' }), false, k);
  assert.equal(sale(STD, on, { physPinned: 0, chemPinned: 80 }), false, 'no Physics papers');
  for (const k of ['TS_C12_PCM_DISABLED', 'TS_C12_PHYS_DISABLED', 'TS_C12_CHEM_DISABLED', 'TS_C12_STD_DISABLED']) assert.equal(sale(STD, { ...on, [k]: '1' }), false, k);
  assert.equal(sale(APP, { ...on, TS_C12_STD_DISABLED: '1' }), true, 'the other Maths paper does not matter');
  assert.equal(sale(PHYS, { ...on, TS_C12_PCM_DISABLED: '1' }), true, 'the combo switch stops no single series');
});

test('ownership: owned = all three; a NEW order is refused from two owned; singles are unchanged', () => {
  assert.equal(P.isAlreadyOwned(own(PHYS, CHEM, MSTD), STD, 'all'), true);
  assert.equal(P.isAlreadyOwned(own(PHYS, CHEM, MSTD), APP, 'all'), false);
  assert.equal(P.isAlreadyOwned(own(PHYS, CHEM), STD, 'all'), false);
  assert.equal(P.refusesNewOrder(own(PHYS, CHEM), STD, 'all'), true);
  assert.equal(P.refusesNewOrder(own(PHYS), STD, 'all'), false);
  assert.equal(P.refusesNewOrder(own(MAPP, PHYS), STD, 'all'), false, 'the other Maths paper is not part of this combo');
  assert.equal(P.refusesNewOrder([], STD, 'all'), false);
  assert.equal(P.refusesNewOrder(own(PHYS), CHEM, 'all'), false);
  assert.equal(P.refusesNewOrder(own(PHYS), PHYS, 'all'), true);
});

test('grant: one payment opens the three series, live for checks; a replay writes nothing more; money is counted once', async () => {
  const db = memoryDb({ 'payOrders/o1': orderDoc(APP, 'u1') });
  const r = await pay(db, 'u1', 'o1');
  assert.deepEqual([r.replayed, r.duplicate, r.pack.packId, r.pack.pricePaidInr], [false, false, `${APP}:all`, 2950]);
  const packs = await listPacks(db, 'u1');
  assert.deepEqual(packs.map((p) => p.packId).sort(), [`${APP}:all`, `${CHEM}:all`, `${MAPP}:all`, `${PHYS}:all`].sort());
  assert.equal(packs.reduce((n, p) => n + p.pricePaidInr, 0), 2950);
  for (const [sku, fam] of [[PHYS, 'c12-phys'], [CHEM, 'c12-chem'], [MAPP, 'c12-app']]) assert.equal(isLivePack(packs.find((p) => p.sku === sku), NOW, fam), true, fam);
  assert.equal(packs.some((p) => p.sku === MSTD), false, 'the other Maths paper stays shut');
  assert.equal(db.docs.get('payOrders/o1').status, 'paid');
  const before = db.docs.size;
  const again = await pay(db, 'u1', 'o1');
  assert.equal(again.replayed, true);
  assert.equal(db.docs.size, before);
});

test('grant: a wrong amount is refused and opens nothing', async () => {
  for (const paise of [176900, 249900, 295100]) {
    const db = memoryDb({ 'payOrders/o1': orderDoc(STD, 'u1', paise) });
    await assert.rejects(pay(db, 'u1', 'o1'), /amount/);
    assert.equal((await listPacks(db, 'u1')).length, 0);
  }
});

test('grant: a series already held keeps its own record; all three held = a duplicate payment (refund flag), nothing granted', async () => {
  const phys = { packId: `${PHYS}:all`, sku: PHYS, target: 'all', pricePaidInr: 1769, paidAt: NOW - 9e8, orderId: 'old', paymentRef: 'p0', creditedToPass: false };
  const db = memoryDb({ 'payOrders/o1': orderDoc(STD, 'u1'), [`packEntitlements/u1/packs/${PHYS}:all`]: phys });
  assert.equal((await pay(db, 'u1', 'o1')).duplicate, false);
  assert.deepEqual(db.docs.get(`packEntitlements/u1/packs/${PHYS}:all`), phys);
  assert.equal(db.docs.get(`packEntitlements/u1/packs/${CHEM}:all`).orderId, 'o1');

  const seed = { 'payOrders/o2': orderDoc(STD, 'u2') };
  for (const s of [PHYS, CHEM, MSTD]) seed[`packEntitlements/u2/packs/${s}:all`] = { ...phys, sku: s, packId: `${s}:all` };
  const db2 = memoryDb(seed);
  assert.equal((await pay(db2, 'u2', 'o2')).duplicate, true);
  assert.equal(db2.docs.get('payOrders/o2').duplicate, true);
  assert.equal(db2.docs.has(`packEntitlements/u2/packs/${STD}:all`), false);
});

test('buying one of the three again after the combo is refused, and a payment in flight is flagged duplicate', async () => {
  const db = memoryDb({ 'payOrders/o1': orderDoc(STD, 'u1'), 'payOrders/o2': { ...orderDoc(CHEM, 'u1', 176900), baseInr: 1499, gstInr: 270 } });
  await pay(db, 'u1', 'o1');
  assert.equal(P.refusesNewOrder(await listPacks(db, 'u1'), CHEM, 'all'), true);
  assert.equal((await pay(db, 'u1', 'o2')).duplicate, true);
});

test('move: the three series go with the combo; the target gets all three even when one was bought separately; a target holding one of them is refused', async () => {
  const db = memoryDb({ 'payOrders/o1': orderDoc(STD, 'u1'), [`packEntitlements/u1/packs/${PHYS}:all`]: { packId: `${PHYS}:all`, sku: PHYS, target: 'all', pricePaidInr: 1769, paidAt: 1, orderId: 'old', creditedToPass: false } });
  await pay(db, 'u1', 'o1');
  const move = (toUid) => movePackOrder({ db, orderId: 'o1', toUid, adminUid: 'admin', nowMs: NOW });
  db.docs.set(`packEntitlements/u3/packs/${CHEM}:all`, { packId: `${CHEM}:all`, sku: CHEM, orderId: 'x' });
  await assert.rejects(move('u3'), /already has one/);
  assert.equal((await move('u2')).moved, true);
  assert.deepEqual((await listPacks(db, 'u1')).map((p) => p.packId), [`${PHYS}:all`]);
  assert.equal(db.docs.get(`packEntitlements/u1/packs/${PHYS}:all`).orderId, 'old', 'the series bought separately stays with its buyer');
  const got = await listPacks(db, 'u2');
  assert.deepEqual(got.map((p) => p.sku).sort(), [STD, PHYS, CHEM, MSTD].sort());
  assert.equal(isLivePack(got.find((p) => p.sku === PHYS), NOW, 'c12-phys'), true);
  assert.equal(got.reduce((n, p) => n + p.pricePaidInr, 0), 2950);
});

test('move: a single series moved away stays open for a buyer whose combo includes it; without a combo it leaves', async () => {
  const single = { ...orderDoc(PHYS, 'u1', 176900), baseInr: 1499, gstInr: 270 };
  const db = memoryDb({ 'payOrders/s1': single, 'payOrders/o1': orderDoc(STD, 'u1') });
  await pay(db, 'u1', 's1');
  await pay(db, 'u1', 'o1');
  assert.equal((await movePackOrder({ db, orderId: 's1', toUid: 'u2', adminUid: 'admin', nowMs: NOW })).moved, true);
  const kept = db.docs.get(`packEntitlements/u1/packs/${PHYS}:all`);
  assert.deepEqual([kept.orderId, kept.viaPackId, kept.pricePaidInr], ['o1', `${STD}:all`, 0]);
  assert.equal(isLivePack(kept, NOW, 'c12-phys'), true);
  assert.equal(db.docs.get(`packEntitlements/u2/packs/${PHYS}:all`).orderId, 's1');
  // and the combo can still move afterwards, whole
  assert.equal((await movePackOrder({ db, orderId: 'o1', toUid: 'u3', adminUid: 'admin', nowMs: NOW })).moved, true);
  assert.deepEqual((await listPacks(db, 'u3')).map((p) => p.sku).sort(), [STD, PHYS, CHEM, MSTD].sort());
  assert.equal((await listPacks(db, 'u1')).length, 0);

  const db2 = memoryDb({ 'payOrders/s1': single });
  await pay(db2, 'u1', 's1');
  await movePackOrder({ db: db2, orderId: 's1', toUid: 'u2', adminUid: 'admin', nowMs: NOW });
  assert.equal((await listPacks(db2, 'u1')).length, 0);
});

test('move: a buyer holding BOTH combos who gives one away keeps every series of the other, whichever goes', async () => {
  for (const [goes, stays, goneMaths, keptMaths] of [['o1', 'o2', MSTD, MAPP], ['o2', 'o1', MAPP, MSTD]]) {
    const db = memoryDb({ 'payOrders/o1': orderDoc(STD, 'u1'), 'payOrders/o2': orderDoc(APP, 'u1') });
    await pay(db, 'u1', 'o1');
    await pay(db, 'u1', 'o2');
    await movePackOrder({ db, orderId: goes, toUid: 'u2', adminUid: 'admin', nowMs: NOW });
    const left = await listPacks(db, 'u1');
    const got = await listPacks(db, 'u2');
    for (const [list, maths] of [[left, keptMaths], [got, goneMaths]]) {
      for (const sku of [PHYS, CHEM, maths]) assert.ok(list.some((p) => p.sku === sku), `${goes}: ${sku}`);
      assert.equal(list.length, 4);
    }
    assert.ok(left.every((p) => p.orderId === stays), 'nothing left points at the moved order');
  }
});

test('emails: a Class 12 "finish paying" link opens the Class 12 plans page, never the Class 10 shop', () => {
  for (const sku of [STD, PHYS]) {
    const url = finishPayingUrl('https://x.test', { kind: 'pack', sku, target: 'all' });
    assert.ok(url.startsWith(`https://x.test/class-12/pricing?buy=${sku}&`), url);
  }
  assert.ok(finishPayingUrl('https://x.test', { kind: 'pack', sku: 'pack_subject', target: 'maths' }).startsWith('https://x.test/packs?buy=pack_subject&t=maths&'));
  assert.equal(typeof productOf, 'function');
});
