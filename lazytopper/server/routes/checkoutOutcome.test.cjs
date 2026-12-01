/**
 * checkoutOutcome.test.cjs - CHECKOUT-LEAK-1: POST /api/pay/checkout-outcome and POST /api/pay/order-open.
 * Run: node --test lazytopper/server/routes/checkoutOutcome.test.cjs   (wired as test:server:checkout-outcome)
 *
 * MUTATIONS (each must turn a named test red):
 *   M1 create a record for an unknown order                      -> "unknown order -> 200, nothing written"
 *   M2 overwrite `status` / money fields                          -> "merge is additive: money fields untouched"
 *   M3 accept an outcome outside the closed list                  -> "unknown outcome -> 400"
 *   M4 answer open for a paid or a parent's order                 -> "order-open: created -> open + product; paid / parent ..."
 *   M5 drop the 48 h window                                       -> "an order older than 48 h is never touched"
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');

const { createCheckoutOutcomeRoutes, validateOutcomeBody, productOf, MAX_COUNT } = require('./checkoutOutcome.cjs');

const NOW = Date.parse('2026-12-01T06:30:00.000Z');
const HOUR = 60 * 60 * 1000;

function makeReq(body, ip = '1.2.3.4') {
  const req = new EventEmitter();
  req.headers = { 'content-type': 'application/json', 'x-forwarded-for': ip };
  req.socket = { remoteAddress: ip };
  process.nextTick(() => {
    if (body !== undefined) req.emit('data', Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)));
    req.emit('end');
  });
  return req;
}
const makeRes = () => ({ statusCode: 0, body: null });
const sendJson = (res, status, body) => {
  res.statusCode = status;
  res.body = body;
};
function makeDb() {
  const store = new Map();
  const failReads = new Set(); // collection paths whose reads throw (fail-closed tests)
  const docsUnder = (prefix) =>
    [...store.entries()].filter(([k]) => k.startsWith(`${prefix}/`) && !k.slice(prefix.length + 1).includes('/')).map(([, v]) => ({ data: () => ({ ...v }) }));
  const collection = (c) => ({
    where: (field, op, value) => ({
      get: async () => {
        if (failReads.has(c)) throw new Error('read failed');
        return { docs: docsUnder(c).filter((d) => d.data()[field] === value) };
      },
    }),
    get: async () => {
      if (failReads.has(c)) throw new Error('read failed');
      return { docs: docsUnder(c) };
    },
    doc: (id) => ({
      id,
      get: async () => {
        if (failReads.has(c)) throw new Error('read failed');
        return { exists: store.has(`${c}/${id}`), data: () => ({ ...store.get(`${c}/${id}`) }) };
      },
      set: async (data, opts) => store.set(`${c}/${id}`, opts && opts.merge ? { ...(store.get(`${c}/${id}`) || {}), ...data } : { ...data }),
      collection: (sub) => collection(`${c}/${id}/${sub}`),
    }),
  });
  return {
    store,
    failReads,
    collection,
    async runTransaction(fn) {
      const pending = [];
      const tx = { get: (ref) => ref.get(), set: (ref, d, o) => { pending.push(() => ref.set(d, o)); return tx; } };
      const r = await fn(tx);
      for (const w of pending) await w();
      return r;
    },
  };
}
function setup(env = {}) {
  const db = makeDb();
  const routes = createCheckoutOutcomeRoutes({ sendJson, adminFirestore: db, now: () => NOW, env });
  const call = async (fn, body, ip) => {
    const res = makeRes();
    await routes[fn](makeReq(body, ip), res);
    return res;
  };
  return { db, call };
}
const order = (extra = {}) => ({ uid: 'u1', passType: 'pack_cbq', packTarget: 'maths', amountPaise: 23500, status: 'created', createdAt: new Date(NOW - 2 * HOUR), ...extra });

test('validateOutcomeBody: closed lists; unknown browser -> other', () => {
  assert.deepEqual(validateOutcomeBody({ orderId: 'order_A1', outcome: 'failed', browser: 'instagram' }), { ok: true, orderId: 'order_A1', outcome: 'failed', browser: 'instagram' });
  assert.equal(validateOutcomeBody({ orderId: 'order_A1', outcome: 'opened', browser: 'netscape' }).browser, 'other');
  assert.equal(validateOutcomeBody({ orderId: 'order_A1', outcome: 'opened', extra: 1 }).ok, false);
  assert.equal(validateOutcomeBody({ orderId: 'bad id!', outcome: 'opened' }).ok, false);
});

test('unknown outcome -> 400', async () => {
  const { call } = setup();
  const res = await call('handleOutcome', { orderId: 'order_A1', outcome: 'granted', browser: 'chrome' });
  assert.equal(res.statusCode, 400);
});

test('unknown order -> 200, nothing written', async () => {
  const { db, call } = setup();
  const res = await call('handleOutcome', { orderId: 'order_NOPE', outcome: 'opened', browser: 'chrome' });
  assert.equal(res.statusCode, 200);
  assert.equal(db.store.size, 0);
});

test('merge is additive: counts, last outcome, browser; money fields untouched', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_A1', order());
  await call('handleOutcome', { orderId: 'order_A1', outcome: 'opened', browser: 'instagram' });
  await call('handleOutcome', { orderId: 'order_A1', outcome: 'failed', browser: 'instagram' });
  await call('handleOutcome', { orderId: 'order_A1', outcome: 'opened', browser: 'instagram' });
  const doc = db.store.get('payOrders/order_A1');
  assert.deepEqual(doc.sheetOutcomes, { opened: 2, failed: 1 });
  assert.equal(doc.sheetLastOutcome, 'opened');
  assert.equal(doc.sheetLastAt, NOW);
  assert.equal(doc.browserFamily, 'instagram');
  assert.equal(doc.status, 'created');
  assert.equal(doc.amountPaise, 23500);
  assert.equal(doc.uid, 'u1');
});

test('a browser "paid" never changes status', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_A1', order());
  await call('handleOutcome', { orderId: 'order_A1', outcome: 'paid', browser: 'chrome' });
  assert.equal(db.store.get('payOrders/order_A1').status, 'created');
});

test('counts are capped', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_A1', order({ sheetOutcomes: { opened: MAX_COUNT } }));
  await call('handleOutcome', { orderId: 'order_A1', outcome: 'opened', browser: 'chrome' });
  assert.equal(db.store.get('payOrders/order_A1').sheetOutcomes.opened, MAX_COUNT);
});

test('an order older than 48 h is never touched', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_OLD', order({ createdAt: new Date(NOW - 49 * HOUR) }));
  await call('handleOutcome', { orderId: 'order_OLD', outcome: 'opened', browser: 'chrome' });
  assert.equal(db.store.get('payOrders/order_OLD').sheetOutcomes, undefined);
  const res = await call('handleOrderOpen', { orderId: 'order_OLD' });
  assert.deepEqual(res.body, { ok: true, open: false });
});

test('order-open: created -> open + product; paid / parent / unknown -> false; nothing else returned', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_A1', order());
  db.store.set('payOrders/order_B1', order({ passType: 'till_boards' }));
  // Other accounts' orders (a paid order of the SAME account + product is "paid elsewhere": see the N1 tests).
  db.store.set('payOrders/order_P1', order({ uid: 'u2', status: 'paid' }));
  db.store.set('payOrders/order_G1', order({ uid: 'u3', status: 'paid_unclaimed' }));
  db.store.set('payOrders/order_R1', order({ uid: 'u4', payer: 'parent' }));
  db.store.set('payOrders/order_M1', order({ uid: 'u5', passType: 'month' }));
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_A1' })).body, { ok: true, open: true, product: { kind: 'pack', sku: 'pack_cbq', target: 'maths' } });
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_B1' })).body, { ok: true, open: true, product: { kind: 'pass' } });
  for (const id of ['order_P1', 'order_G1', 'order_R1', 'order_M1', 'order_X']) {
    assert.deepEqual((await call('handleOrderOpen', { orderId: id })).body, { ok: true, open: false }, id);
  }
  assert.equal((await call('handleOrderOpen', { orderId: 'order_A1', uid: 'x' })).statusCode, 400);
});

test('N1 order-open: the student already OWNS the pack (bought on another order) -> false', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_A1', order());
  db.store.set('packEntitlements/u1/packs/pack_cbq:maths', { packId: 'pack_cbq:maths', sku: 'pack_cbq', target: 'maths', paidAt: NOW - HOUR });
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_A1' })).body, { ok: true, open: false });
});

test('N1 order-open: a parent paid the same product through a separate order -> false', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_A1', order());
  db.store.set('payOrders/order_PARENT', order({ payer: 'parent', status: 'paid', createdAt: new Date(NOW - HOUR) }));
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_A1' })).body, { ok: true, open: false });
});

test('N1 order-open: a signed-out order paid again by the same guest phone -> false; a DIFFERENT pack paid -> still open', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_G0', order({ uid: null, guestPhone: '+919800000001' }));
  db.store.set('payOrders/order_G2', order({ uid: null, guestPhone: '+919800000001', packTarget: 'science', status: 'paid_unclaimed' }));
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_G0' })).body, { ok: true, open: true, product: { kind: 'pack', sku: 'pack_cbq', target: 'maths' } });
  db.store.set('payOrders/order_G3', order({ uid: null, guestPhone: '+919800000001', status: 'paid_unclaimed' }));
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_G0' })).body, { ok: true, open: false });
});

test('N1 order-open: Board Pass already covered till the boards -> false; not covered -> open', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_B1', order({ passType: 'till_boards' }));
  db.store.set('subscriptions/u1', { tier: 'free', trialStartDate: new Date(NOW - 2 * HOUR).toISOString() });
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_B1' })).body, { ok: true, open: true, product: { kind: 'pass' } });
  db.store.set('subscriptions/u1', { tier: 'premium', passType: 'till_boards', passEnd: Date.parse('2027-02-28T23:59:59+05:30') });
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_B1' })).body, { ok: true, open: false });
});

test('N1 order-open: an ownership read that fails answers "not open" (never a nudge on a guess)', async () => {
  const { db, call } = setup();
  db.store.set('payOrders/order_A1', order());
  db.failReads.add('packEntitlements/u1/packs');
  assert.deepEqual((await call('handleOrderOpen', { orderId: 'order_A1' })).body, { ok: true, open: false });
});

test('productOf: closed list', () => {
  assert.deepEqual(productOf({ passType: 'test_series' }), { kind: 'pack', sku: 'test_series' });
  assert.equal(productOf({ passType: 'topup_checks' }), null);
  assert.deepEqual(productOf({ passType: 'pack_chapter', packTarget: 'bad target!' }), { kind: 'pack', sku: 'pack_chapter' });
});

test('kill switch -> 404 and nothing written', async () => {
  const { db, call } = setup({ CHECKOUT_OUTCOME_DISABLED: '1' });
  db.store.set('payOrders/order_A1', order());
  assert.equal((await call('handleOutcome', { orderId: 'order_A1', outcome: 'opened', browser: 'chrome' })).statusCode, 404);
  assert.equal((await call('handleOrderOpen', { orderId: 'order_A1' })).statusCode, 404);
  assert.equal(db.store.get('payOrders/order_A1').sheetOutcomes, undefined);
});

test('oversized body -> 413', async () => {
  const { call } = setup();
  const res = await call('handleOutcome', JSON.stringify({ orderId: 'order_A1', outcome: 'opened', browser: 'x'.repeat(400) }));
  assert.equal(res.statusCode, 413);
});
