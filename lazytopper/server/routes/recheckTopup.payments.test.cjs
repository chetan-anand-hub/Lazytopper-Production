'use strict';
// CHECKS-POLICY-1 - the Rs 29 + GST re-check through the real payment routes: server-priced, server-chosen paper, signature-verified,
// idempotent grant (verify twice, webhook before verify, webhook twice, a double-tapped Buy), GST fields for the invoice.
// Run: node --test lazytopper/server/routes/recheckTopup.payments.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const http = require('node:http');
const { createPaymentRoutes, PAY_ORDER_PATH, PAY_VERIFY_PATH, PAY_WEBHOOK_PATH, PAY_STATUS_PATH } = require('./payments.cjs');
const { createHttpUtils } = require('../services/httpUtils.cjs');
const { grantRecheck, recheckEligibility, recheckTargetOf, RecheckGrantInputError } = require('../services/recheckTopup.cjs');
const { EXTRA_FIELD } = require('../services/checksPolicy.cjs');
const { productLineFor } = require('../services/gstInvoice.cjs');

const KEY_ID = 'rzp_test_KEYID';
const KEY_SECRET = 'test_key_secret_never_sent';
const WEBHOOK_SECRET = 'test_webhook_secret';
const DAY = 86400000;
const CUTOFF = Date.parse('2026-12-14T00:00:00+05:30');
const NOW = CUTOFF + 6 * DAY;
const ENV = {
  PAYMENTS_ENABLED: '1', RAZORPAY_KEY_ID: KEY_ID, RAZORPAY_KEY_SECRET: KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
  CHECKS_POLICY_CUTOFF_MS: String(CUTOFF),
};
const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');
const sig = (orderId, paymentId) => hmac(KEY_SECRET, `${orderId}|${paymentId}`);

function memoryDb(seed = {}) {
  const docs = new Map(Object.entries(seed).map(([k, v]) => [k, { data: JSON.parse(JSON.stringify(v)), version: 1 }]));
  const yieldNow = () => new Promise((r) => setImmediate(r));
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const snapOf = (e) => ({ exists: !!e, data: () => (e ? clone(e.data) : undefined) });
  const write = (k, data, opts) => {
    const old = docs.get(k);
    docs.set(k, { data: opts && opts.merge && old ? { ...old.data, ...clone(data) } : clone(data), version: (old ? old.version : 0) + 1 });
  };
  function query(prefix, filters = []) {
    return {
      where: (f, op, v) => query(prefix, [...filters, [f, v]]),
      limit: () => query(prefix, filters),
      async get() {
        await yieldNow();
        const rows = [...docs].filter(([k, e]) => k.startsWith(`${prefix}/`) && !k.slice(prefix.length + 1).includes('/') && filters.every(([f, v]) => e.data[f] === v))
          .map(([k, e]) => ({ id: k.split('/').pop(), data: () => clone(e.data) }));
        return { empty: rows.length === 0, size: rows.length, docs: rows };
      },
    };
  }
  const ref = (key) => ({
    key,
    collection: (sub) => ({ doc: (id) => ref(`${key}/${sub}/${id}`), ...query(`${key}/${sub}`) }),
    async get() { await yieldNow(); return snapOf(docs.get(key)); },
    async set(data, opts) { await yieldNow(); write(key, data, opts); },
  });
  return {
    docs,
    read: (k) => (docs.get(k) ? clone(docs.get(k).data) : undefined),
    collection: (name) => ({ doc: (id) => ref(`${name}/${id}`), ...query(name) }),
    async runTransaction(fn) {
      for (let a = 0; a < 20; a += 1) {
        const seen = new Map();
        const pending = [];
        const tx = {
          async get(r) { await yieldNow(); const e = docs.get(r.key); seen.set(r.key, e ? e.version : 0); return snapOf(e); },
          set(r, d, o) { pending.push([r.key, d, o]); },
        };
        const out = await fn(tx);
        await yieldNow();
        if ([...seen].some(([k, v]) => (docs.get(k) ? docs.get(k).version : 0) !== v)) continue;
        for (const [k, d, o] of pending) write(k, d, o);
        return out;
      }
      throw new Error('contention');
    },
  };
}

function fakeRazorpay() {
  const orders = new Map();
  const payments = new Map();
  const calls = [];
  let seq = 0;
  const reply = (status, json) => ({ ok: status >= 200 && status < 300, status, json: async () => json });
  async function fetchImpl(url, init = {}) {
    const method = init.method || 'GET';
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, method, body });
    const u = new URL(url);
    let m;
    if (method === 'POST' && u.pathname === '/v1/orders') {
      seq += 1;
      const o = { id: `order_R${seq}`, amount: body.amount, currency: body.currency, notes: body.notes, status: 'created' };
      orders.set(o.id, o);
      return reply(200, o);
    }
    if (method === 'GET' && (m = u.pathname.match(/^\/v1\/orders\/([^/]+)\/payments$/))) {
      const items = [...payments.values()].filter((p) => p.order_id === m[1]);
      return reply(200, { entity: 'collection', count: items.length, items });
    }
    if (method === 'GET' && (m = u.pathname.match(/^\/v1\/payments\/([^/]+)$/))) {
      const p = payments.get(m[1]);
      return p ? reply(200, { ...p }) : reply(400, {});
    }
    return reply(404, {});
  }
  function pay(orderId, over = {}) {
    const o = orders.get(orderId);
    const p = { id: `pay_${orderId}${over.suffix || ''}`, entity: 'payment', order_id: orderId, amount: o.amount, currency: 'INR', status: 'captured', ...over };
    delete p.suffix;
    payments.set(p.id, p);
    return p;
  }
  return { fetchImpl, orders, calls, pay };
}

async function start({ db, env = ENV, state }) {
  const { sendJson } = createHttpUtils('*');
  const rzp = fakeRazorpay();
  const events = [];
  const verifiedCaller = { async resolveVerifiedUid(req) { const h = String(req.headers.authorization || ''); return h.startsWith('Bearer uid:') ? h.slice(11) : ''; } };
  const routes = createPaymentRoutes({
    sendJson, verifiedCaller, adminFirestore: db, telemetry: { increment: (e) => events.push(e) }, env, fetchImpl: rzp.fetchImpl, now: () => NOW,
    foundingOfferOpen: false,
    paperCheckState: state,
  });
  const server = http.createServer((req, res) => {
    const p = String(req.url).split('?')[0];
    const h = { [PAY_ORDER_PATH]: routes.handleOrder, [PAY_VERIFY_PATH]: routes.handleVerify, [PAY_WEBHOOK_PATH]: routes.handleWebhook, [PAY_STATUS_PATH]: routes.handleStatus }[p];
    if (!h) return sendJson(res, 404, {});
    return Promise.resolve(h(req, res)).catch((e) => sendJson(res, 500, { error: e.message }));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { port: server.address().port, rzp, events, db, close: () => new Promise((r) => server.close(r)) };
}

function post(port, path, { body, raw, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = raw !== undefined ? raw : JSON.stringify(body || {});
    const req = http.request({ host: '127.0.0.1', port, path, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload), ...headers } }, (res) => {
      let text = '';
      res.on('data', (c) => { text += c; });
      res.on('end', () => { let json = null; try { json = JSON.parse(text); } catch {} resolve({ status: res.statusCode, json }); });
    });
    req.on('error', reject);
    req.end(payload);
  });
}
const asUid = (uid) => ({ Authorization: `Bearer uid:${uid}` });
const webhookBody = (payment) => `{"entity":"event","event":"payment.captured","payload":{"payment":{"entity":${JSON.stringify(payment)}}},"created_at":1790000000}`;
const WS = 'fm-ts1-m1--mz1abc-7f3';
const usedUp = async () => ({ key: 'TS-FM-M1', cls: 'full', product: 'test_series', included: 1, allowed: 1, used: 1, version: 'v2' });

test('recheck: target / eligibility rules are PURE and strict', () => {
  assert.equal(recheckTargetOf('fm-ts1-m1--mz1abc-7f3'), WS);
  for (const bad of ['', 'ws-abc', 'FM-TS1', '../x', 'fm-'.padEnd(200, 'a'), 12]) assert.equal(recheckTargetOf(bad), null, String(bad));
  assert.deepEqual(recheckEligibility(null), { ok: false, reason: 'not_a_paper' });
  assert.deepEqual(recheckEligibility({ key: 'TS-CT-M01', cls: 'chapter', allowed: 2, used: 2 }), { ok: false, reason: 'not_full_paper' });
  assert.deepEqual(recheckEligibility({ key: 'TS-FM-M1', cls: 'full', allowed: 1, used: 0 }), { ok: false, reason: 'checks_left' });
  assert.deepEqual(recheckEligibility({ key: 'TS-FM-M1', cls: 'full', allowed: 1, used: 1 }), { ok: true });
  assert.deepEqual(recheckEligibility({ key: 'TS-FM-M1', cls: 'full', owned: false, allowed: 1, used: 1 }), { ok: false, reason: 'not_a_paper' }, 'a free test is not a paper the student owns');
  assert.match(productLineFor({ passType: 'recheck_29' }).description, /re-check of one full paper/);
});

test('recheck order: SERVER price Rs 29 + GST = Rs 34, the server-chosen paper key is stored on the order, the body price is ignored', async (t) => {
  const db = memoryDb({ 'subscriptions/u1': { tier: 'free' } });
  const srv = await start({ db, state: usedUp });
  t.after(srv.close);
  const r = await post(srv.port, PAY_ORDER_PATH, { body: { passType: 'recheck_29', packTarget: WS, amountPaise: 100, recheckPaperKey: 'TS-FM-M25' }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(r.json.amountPaise, 3400);
  const o = db.read(`payOrders/${r.json.orderId}`);
  assert.deepEqual({ k: o.recheckPaperKey, ws: o.recheckWorksheetId, base: o.baseInr, gst: o.gstInr, total: o.totalInr, st: o.status },
    { k: 'TS-FM-M1', ws: WS, base: 29, gst: 5, total: 34, st: 'created' });
  assert.equal(srv.rzp.calls[0].body.amount, 3400);
});

test('recheck order: refused BEFORE any Razorpay call - checks left, a chapter test, a paper not owned, the policy dormant', async (t) => {
  const db = memoryDb();
  const cases = [
    [async () => ({ key: 'TS-FM-M1', cls: 'full', allowed: 1, used: 0 }), 409],
    [async () => ({ key: 'TS-CT-M01', cls: 'chapter', allowed: 2, used: 2 }), 409],
    [async () => null, 409],
  ];
  for (const [state, status] of cases) {
    const srv = await start({ db, state });
    const r = await post(srv.port, PAY_ORDER_PATH, { body: { passType: 'recheck_29', packTarget: WS }, headers: asUid('u1') });
    assert.equal(r.status, status);
    assert.equal(srv.rzp.calls.length, 0);
    await srv.close();
  }
  const dormant = await start({ db, env: { ...ENV, CHECKS_POLICY_CUTOFF_MS: '' }, state: usedUp });
  t.after(dormant.close);
  assert.equal((await post(dormant.port, PAY_ORDER_PATH, { body: { passType: 'recheck_29', packTarget: WS }, headers: asUid('u1') })).status, 404);
  const bad = await post(dormant.port, PAY_ORDER_PATH, { body: { passType: 'recheck_29', packTarget: 'nope' }, headers: asUid('u1') });
  assert.equal(bad.status, 404, 'dormant: the product does not exist at all');
  assert.equal(db.docs.size, 0);
});

test('recheck verify: signature-checked grant adds EXACTLY ONE extra check; verify twice / webhook twice change nothing more', async (t) => {
  const db = memoryDb();
  const srv = await start({ db, state: usedUp });
  t.after(srv.close);
  const { orderId } = (await post(srv.port, PAY_ORDER_PATH, { body: { passType: 'recheck_29', packTarget: WS }, headers: asUid('u1') })).json;
  const p = srv.rzp.pay(orderId);
  const forged = await post(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: 'ab'.repeat(32) }, headers: asUid('u1') });
  assert.equal(forged.status, 400);
  assert.equal(db.read('packEntitlements/u1'), undefined, 'a forged signature granted');
  const v = await post(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: sig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(v.status, 200, JSON.stringify(v.json));
  assert.deepEqual([v.json.recheck, v.json.replayed, v.json.paperKey], [true, false, 'TS-FM-M1']);
  const again = await post(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: sig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(again.json.replayed, true);
  const raw = webhookBody(p);
  const hook = () => post(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'x-razorpay-signature': hmac(WEBHOOK_SECRET, raw) } });
  assert.equal((await hook()).json.replayed, true);
  assert.equal((await hook()).json.replayed, true);
  assert.deepEqual(db.read('packEntitlements/u1')[EXTRA_FIELD], { 'TS-FM-M1': 1 });
  assert.equal(db.read(`payOrders/${orderId}`).status, 'paid');
  const st = await post(srv.port, PAY_STATUS_PATH, { body: { orderId }, headers: asUid('u1') });
  assert.deepEqual([st.json.state, st.json.recheck, st.json.paperKey], ['paid', true, 'TS-FM-M1']);
  assert.equal(db.read('subscriptions/u1'), undefined, 'a re-check never touches the pass');
});

test('recheck: WEBHOOK BEFORE VERIFY grants once; the late verify replays', async (t) => {
  const db = memoryDb();
  const srv = await start({ db, state: usedUp });
  t.after(srv.close);
  const { orderId } = (await post(srv.port, PAY_ORDER_PATH, { body: { passType: 'recheck_29', packTarget: WS }, headers: asUid('u1') })).json;
  const p = srv.rzp.pay(orderId);
  const raw = webhookBody(p);
  const h = await post(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'x-razorpay-signature': hmac(WEBHOOK_SECRET, raw) } });
  assert.equal(h.json.replayed, false);
  const v = await post(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: sig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(v.json.replayed, true);
  assert.deepEqual(db.read('packEntitlements/u1')[EXTRA_FIELD], { 'TS-FM-M1': 1 });
});

test('recheck: a DOUBLE-TAPPED Buy makes two orders but only a PAID one grants; paying both buys two checks, each once', async (t) => {
  const db = memoryDb();
  const srv = await start({ db, state: usedUp });
  t.after(srv.close);
  const [a, b] = await Promise.all([1, 2].map(() => post(srv.port, PAY_ORDER_PATH, { body: { passType: 'recheck_29', packTarget: WS }, headers: asUid('u1') })));
  assert.notEqual(a.json.orderId, b.json.orderId);
  const pa = srv.rzp.pay(a.json.orderId);
  await Promise.all([1, 2, 3].map(() => post(srv.port, PAY_VERIFY_PATH, { body: { orderId: a.json.orderId, paymentId: pa.id, signature: sig(a.json.orderId, pa.id) }, headers: asUid('u1') })));
  assert.deepEqual(db.read('packEntitlements/u1')[EXTRA_FIELD], { 'TS-FM-M1': 1 }, 'three parallel verifies of one payment granted more than once');
  assert.equal(db.read(`payOrders/${b.json.orderId}`).status, 'created', 'the unpaid order grants nothing');
});

test('recheck grant: another account cannot take the order; a second payment on a paid order is recorded as a duplicate, not granted', async () => {
  const db = memoryDb({ 'payOrders/order_X': { uid: 'u1', passType: 'recheck_29', recheckPaperKey: 'BP|fm-abc-123', status: 'created', amountPaise: 3400 } });
  await assert.rejects(grantRecheck({ db, uid: 'u2', orderId: 'order_X', paymentRef: 'pay_1', nowMs: NOW }), RecheckGrantInputError);
  const g1 = await grantRecheck({ db, uid: 'u1', orderId: 'order_X', paymentRef: 'pay_1', nowMs: NOW });
  assert.deepEqual(g1, { replayed: false, paperKey: 'BP|fm-abc-123' });
  const dup = await grantRecheck({ db, uid: 'u1', orderId: 'order_X', paymentRef: 'pay_2', nowMs: NOW });
  assert.equal(dup.duplicate, true);
  assert.deepEqual(db.read('packEntitlements/u1')[EXTRA_FIELD], { 'BP|fm-abc-123': 1 });
  assert.equal(db.read('packEntitlements/u1/recheckGrants/pay_2').duplicate, true);
  await assert.rejects(grantRecheck({ db: memoryDb({ 'payOrders/o': { uid: 'u1', passType: 'topup_49', status: 'created' } }), uid: 'u1', orderId: 'o', paymentRef: 'p', nowMs: NOW }), RecheckGrantInputError);
});

test('recheck (review N5): a paid Rs 29 re-check sends NO ad conversion - no Meta Purchase, no GA4 purchase, no InitiateCheckout; a Board Pass order in the same setup does', async () => {
  const { createServerEvents } = require('../services/serverEvents.cjs');
  const calls = [];
  const fetchImpl = async (url, init) => { calls.push({ url: String(url), body: JSON.parse(init.body) }); return { ok: true, status: 200 }; };
  const db = memoryDb({
    'payOrders/order_R': { uid: 'u1', passType: 'recheck_29', amountPaise: 3400, status: 'paid', paymentId: 'pay_R', recheckPaperKey: 'TS-FM-M1', createdAt: new Date(NOW).toISOString() },
    'payOrders/order_B': { uid: 'u1', passType: 'till_boards', amountPaise: 226200, status: 'paid', paymentId: 'pay_B', createdAt: new Date(NOW).toISOString() },
  });
  const se = createServerEvents({ firestore: db, env: { META_CAPI_ACCESS_TOKEN: 'tok_test', GA4_API_SECRET: 'ga_secret_test', META_TEST_EVENT_CODE: 'TEST123' }, fetchImpl, now: () => NOW });
  assert.equal(se.metaOn && se.ga4On, true, 'the instrument is live (else the zero below would prove nothing)');
  await se.orderPaid({ orderId: 'order_R', payment: { id: 'pay_R', email: 'a@b.co' } });
  await se.orderCreated({ orderId: 'order_R', passType: 'recheck_29', amountPaise: 3400, uid: 'u1', signals: {} });
  assert.equal(calls.length, 0, 'a re-check reported a conversion');
  await se.orderPaid({ orderId: 'order_B', payment: { id: 'pay_B', email: 'a@b.co' } });
  assert.ok(calls.some((c) => c.url.includes('graph.facebook.com')), 'CONTROL: a Board Pass order does send Purchase');
});
