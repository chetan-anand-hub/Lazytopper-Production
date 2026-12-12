// RAZORPAY-1 — a student buys a pass. Money path: every check below is a reason a
// payment is NOT believed, and each one is shown refusing.
//
// Z8 · valid / invalid signature; tampered amount; uid mismatch; replayed verify and
// webhook grant once; switches off -> 404 (and, over the REAL index.cjs, the same 404
// the gateway gives any unknown path). The pricing page half of "switches off" is in
// src/components/pricing/PassCheckout.test.tsx.
//
// ★ MUTATIONS (each run against THIS file only, each shown red, each restored):
//   MA  payments.cjs takes the order amount from the request body
//        -> "Z2 · the order amount is the SERVER price; a request amount is ignored" red
//   MB  payments.cjs skips the amount check in verify
//        -> "Z4 · TAMPERED amount: Razorpay reports a different amount -> 400, no grant" red
//   MC  payments.cjs compares signatures with === instead of crypto.timingSafeEqual
//        -> "Z4 · STATIC: every signature comparison is timing-safe" red
//
// Run: node --test lazytopper/server/routes/payments.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

const {
  createPaymentRoutes,
  isPaymentsEnabled,
  isCheckoutSignatureValid,
  isWebhookSignatureValid,
  matchWebhookSignature,
  timingSafeHexEqual,
  quotePass,
  PAY_ORDER_PATH,
  PAY_VERIFY_PATH,
  PAY_WEBHOOK_PATH,
  PAY_STATUS_PATH,
} = require('./payments.cjs');
const { createHttpUtils } = require('../services/httpUtils.cjs');
const pricing = require('../services/passPricing.cjs');
const { createServerEvents } = require('../services/serverEvents.cjs'); // SERVER-EVENTS-1

const PAYMENTS_CJS = path.join(__dirname, 'payments.cjs');
const INDEX_CJS = path.resolve(__dirname, '..', 'index.cjs');

const KEY_ID = 'rzp_test_KEYID';
const KEY_SECRET = 'test_key_secret_never_sent';
const WEBHOOK_SECRET = 'test_webhook_secret';
const ENV_ON = {
  PAYMENTS_ENABLED: '1',
  RAZORPAY_KEY_ID: KEY_ID,
  RAZORPAY_KEY_SECRET: KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
};
const DAY = 24 * 60 * 60 * 1000;
const istNoon = (isoDate) => Date.parse(`${isoDate}T12:00:00+05:30`);
const NOW = istNoon('2026-09-27');
const ms = (v) => (v instanceof Date ? v.getTime() : v);

const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');
const checkoutSig = (orderId, paymentId, secret = KEY_SECRET) => hmac(secret, `${orderId}|${paymentId}`);

/* ── in-memory Firestore with optimistic transactions (the passGrant.test harness) ── */
function memoryFirestore(seed = {}) {
  const docs = new Map();
  for (const [key, data] of Object.entries(seed)) docs.set(key, { data: { ...data }, version: 1 });
  const stats = { commits: 0, retries: 0 };
  const yieldNow = () => new Promise((r) => setImmediate(r));
  const snapOf = (entry) => ({ exists: !!entry, data: () => (entry ? { ...entry.data } : undefined) });
  function write(key, data, opts) {
    const prev = docs.get(key);
    const base = opts && opts.merge && prev ? prev.data : {};
    docs.set(key, { data: { ...base, ...data }, version: (prev ? prev.version : 0) + 1 });
  }
  // PRICE-FIXED-1: equality-only queries (`where(...).where(...).limit(n).get()`) over a collection path.
  function query(prefix, filters = [], max = Infinity) {
    const api = {
      where(field, op, value) {
        assert.equal(op, '==', 'the fake supports == only');
        return query(prefix, [...filters, [field, value]], max);
      },
      limit: (n) => query(prefix, filters, n),
      async get() {
        await yieldNow();
        const rows = [];
        for (const [k, e] of docs) {
          if (!k.startsWith(`${prefix}/`) || k.slice(prefix.length + 1).includes('/')) continue;
          if (filters.every(([f, v]) => e.data[f] === v)) rows.push({ id: k.slice(prefix.length + 1), data: () => ({ ...e.data }) });
          if (rows.length >= max) break;
        }
        return { empty: rows.length === 0, size: rows.length, docs: rows };
      },
    };
    return api;
  }
  function ref(key) {
    return {
      key,
      collection: (sub) => ({ doc: (id) => ref(`${key}/${sub}/${id}`), ...query(`${key}/${sub}`) }),
      async get() { await yieldNow(); return snapOf(docs.get(key)); },
      async set(data, opts) { await yieldNow(); write(key, data, opts); },
    };
  }
  return {
    docs,
    stats,
    read: (key) => (docs.get(key) ? { ...docs.get(key).data } : undefined),
    version: (key) => (docs.get(key) ? docs.get(key).version : 0),
    collection: (name) => ({ doc: (id) => ref(`${name}/${id}`), ...query(name) }),
    async runTransaction(fn) {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const seen = new Map();
        const pending = [];
        const tx = {
          async get(r) {
            await yieldNow();
            const entry = docs.get(r.key);
            seen.set(r.key, entry ? entry.version : 0);
            return snapOf(entry);
          },
          set(r, data, opts) { pending.push([r.key, data, opts]); },
        };
        const out = await fn(tx);
        await yieldNow();
        const conflict = [...seen].some(([k, v]) => (docs.get(k) ? docs.get(k).version : 0) !== v);
        if (conflict) { stats.retries += 1; continue; }
        for (const [k, d, o] of pending) write(k, d, o);
        stats.commits += 1;
        return out;
      }
      throw new Error('transaction contention: too many retries');
    },
  };
}

/* ── a fake Razorpay REST API, recording every call ─────────────────────────────── */
function fakeRazorpay() {
  const orders = new Map();
  const payments = new Map();
  const calls = [];
  const state = { down: false };
  let seq = 0;
  const reply = (status, json) => ({ ok: status >= 200 && status < 300, status, json: async () => json });
  async function fetchImpl(url, init = {}) {
    const method = init.method || 'GET';
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ url, method, body, auth: init.headers && init.headers.Authorization });
    if (state.down) throw new Error('getaddrinfo ENOTFOUND api.razorpay.com');
    const expectedAuth = `Basic ${Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString('base64')}`;
    if (!init.headers || init.headers.Authorization !== expectedAuth) return reply(401, { error: { code: 'BAD_REQUEST_ERROR' } });
    const u = new URL(url);
    let m;
    if (method === 'POST' && u.pathname === '/v1/orders') {
      seq += 1;
      const order = { id: `order_T${seq}`, entity: 'order', amount: body.amount, currency: body.currency, notes: body.notes, status: 'created' };
      orders.set(order.id, order);
      return reply(200, order);
    }
    // PAY-STATUS-1 · the order's payments (razorpay.com/docs/api/orders/fetch-payments):
    // { entity: "collection", count, items: [payment, ...] }.
    if (method === 'GET' && (m = u.pathname.match(/^\/v1\/orders\/([^/]+)\/payments$/))) {
      const items = [...payments.values()].filter((p) => p.order_id === m[1]).map((p) => ({ ...p }));
      return reply(200, { entity: 'collection', count: items.length, items });
    }
    // MONEY-DUPGUARD-1: an order as Razorpay reports it (razorpay.com/docs/payments/orders): `created` until a payment is
    // attempted, `attempted` until one is captured, then `paid` (amount_paid = amount).
    if (method === 'GET' && (m = u.pathname.match(/^\/v1\/orders\/([^/]+)$/))) {
      const o = orders.get(m[1]);
      if (!o) return reply(400, { error: { code: 'BAD_REQUEST_ERROR' } });
      const its = [...payments.values()].filter((p) => p.order_id === o.id);
      const paid = its.some((p) => p.status === 'captured');
      return reply(200, { ...o, status: paid ? 'paid' : its.length ? 'attempted' : 'created', amount_paid: paid ? o.amount : 0, attempts: its.length });
    }
    if (method === 'GET' && (m = u.pathname.match(/^\/v1\/payments\/([^/]+)$/))) {
      const p = payments.get(m[1]);
      return p ? reply(200, { ...p }) : reply(400, { error: { code: 'BAD_REQUEST_ERROR' } });
    }
    if (method === 'POST' && (m = u.pathname.match(/^\/v1\/payments\/([^/]+)\/capture$/))) {
      const p = payments.get(m[1]);
      if (!p || p.status !== 'authorized' || body.amount !== p.amount) return reply(400, { error: { code: 'BAD_REQUEST_ERROR' } });
      p.status = 'captured';
      return reply(200, { ...p });
    }
    return reply(404, {});
  }
  /** A payment made against an order in the fake. */
  function pay(orderId, { id = `pay_${orderId}`, amount, status = 'captured', currency = 'INR' } = {}) {
    const order = orders.get(orderId);
    const p = { id, entity: 'payment', order_id: orderId, amount: amount === undefined ? order.amount : amount, currency, status };
    payments.set(id, p);
    return p;
  }
  return { fetchImpl, orders, payments, calls, pay, state };
}

/* ── the routes behind a real HTTP server, so bodies arrive as real bytes ────────── */
async function startRoutes({ env = ENV_ON, db = memoryFirestore(), rzp = fakeRazorpay(), now = () => NOW, telemetry, topupBonus, calendarOffer = false, serverEvents } = {}) {
  const { sendJson } = createHttpUtils('*');
  const events = [];
  const tele = telemetry || { increment: (e) => events.push(e) };
  const verifiedCaller = {
    async resolveVerifiedUid(req) {
      const h = String(req.headers.authorization || '');
      return h.startsWith('Bearer uid:') ? h.slice('Bearer uid:'.length) : '';
    },
  };
  const routes = createPaymentRoutes({
    sendJson, verifiedCaller, adminFirestore: db, telemetry: tele, env, fetchImpl: rzp.fetchImpl, now,
    // PRICING-1: `calendarOffer` leaves the offer to the injected clock (the production path).
    ...(calendarOffer ? {} : { foundingOfferOpen: true }),
    ...(topupBonus ? { topupBonus } : {}),
    ...(serverEvents ? { serverEvents } : {}), // SERVER-EVENTS-1
  });
  const server = http.createServer((req, res) => {
    const p = String(req.url).split('?')[0];
    let h;
    if (req.method === 'POST' && p === PAY_ORDER_PATH) h = routes.handleOrder;
    else if (req.method === 'POST' && p === PAY_VERIFY_PATH) h = routes.handleVerify;
    else if (req.method === 'POST' && p === PAY_WEBHOOK_PATH) h = routes.handleWebhook;
    else if (req.method === 'POST' && p === PAY_STATUS_PATH) h = routes.handleStatus;
    if (!h) return sendJson(res, 404, { error: 'Not Found' });
    return Promise.resolve(h(req, res)).catch((e) => sendJson(res, 500, { error: e.message }));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  return { port, db, rzp, events, close: () => new Promise((r) => server.close(r)) };
}

function request(port, urlPath, { body, raw, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = raw !== undefined ? raw : JSON.stringify(body === undefined ? {} : body);
    const req = http.request(
      { host: '127.0.0.1', port, path: urlPath, method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload), ...headers } },
      (res) => {
        let text = '';
        res.on('data', (c) => { text += c; });
        res.on('end', () => {
          let json = null;
          try { json = JSON.parse(text); } catch {}
          resolve({ status: res.statusCode, json, text });
        });
      },
    );
    req.on('error', reject);
    req.end(payload);
  });
}

const asUid = (uid) => ({ Authorization: `Bearer uid:${uid}` });

async function createOrder(srv, uid = 'u1', passType = 'month', extraBody = {}) {
  const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType, ...extraBody }, headers: asUid(uid) });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  return r.json;
}

function webhookBody(payment, event = 'payment.captured') {
  // Deliberately NOT JSON.stringify's canonical spacing: the signature must be over
  // these exact bytes, so a server that re-serialises would reject it.
  return `{"entity":"event","event":${JSON.stringify(event)},"payload":{"payment":{"entity":${JSON.stringify(payment, null, 1)}}},"created_at":1790000000}`;
}

/* ══════════════════════════════════════════════════════════════════════════
   Z1 — dark by default
   ══════════════════════════════════════════════════════════════════════════ */

test('Z1 · PAYMENTS_ENABLED unset: all four routes answer 404 and touch nothing', async (t) => {
  const rzp = fakeRazorpay();
  const db = memoryFirestore();
  const srv = await startRoutes({ env: { RAZORPAY_KEY_ID: KEY_ID, RAZORPAY_KEY_SECRET: KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET }, rzp, db });
  t.after(srv.close);
  for (const p of [PAY_ORDER_PATH, PAY_VERIFY_PATH, PAY_WEBHOOK_PATH, PAY_STATUS_PATH]) {
    const r = await request(srv.port, p, { body: { passType: 'month', orderId: 'order_X' }, headers: asUid('u1') });
    assert.equal(r.status, 404, p);
    assert.deepEqual(r.json, { error: 'Not Found' }, p);
  }
  assert.equal(rzp.calls.length, 0, 'a dark route called Razorpay');
  assert.equal(db.docs.size, 0, 'a dark route wrote to Firestore');
});

test('Z1 · the switch grammar: only an explicit on-value enables payments', () => {
  for (const v of ['1', 'true', 'on', 'yes', 'TRUE', ' 1 ']) assert.equal(isPaymentsEnabled({ PAYMENTS_ENABLED: v }), true, v);
  for (const v of [undefined, '', '0', 'false', 'off', 'no', 'enabled']) assert.equal(isPaymentsEnabled({ PAYMENTS_ENABLED: v }), false, String(v));
  assert.equal(isPaymentsEnabled({}), false);
});

test('Z1 · switched on but a key is missing -> 503, never a half-configured charge', async (t) => {
  const rzp = fakeRazorpay();
  const srv = await startRoutes({ env: { PAYMENTS_ENABLED: '1', RAZORPAY_KEY_ID: KEY_ID }, rzp });
  t.after(srv.close);
  assert.equal((await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'month' }, headers: asUid('u1') })).status, 503);
  assert.equal((await request(srv.port, PAY_WEBHOOK_PATH, { raw: '{}' })).status, 503);
  assert.equal(rzp.calls.length, 0);
});

/* ══════════════════════════════════════════════════════════════════════════
   Z2 — the order
   ══════════════════════════════════════════════════════════════════════════ */

test('Z2 · a signed-out caller cannot create an order (401), and nothing is created', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'month' } });
  assert.equal(r.status, 401);
  assert.equal(srv.rzp.calls.length, 0);
});

test('Z2 · the order amount is the SERVER price; a request amount is ignored', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const out = await createOrder(srv, 'u1', 'month', { amount: 100, amountPaise: 100, price: 1, pricePaidInr: 1 });
  assert.equal(out.amountPaise, pricing.PRICE_MONTHLY_FOUNDING_INR * 100);
  assert.equal(out.amountPaise, 59900);
  const sent = srv.rzp.calls.find((c) => c.method === 'POST' && c.url.endsWith('/v1/orders'));
  assert.equal(sent.body.amount, 59900, 'Razorpay was asked for a request-supplied amount');
  assert.equal(sent.body.currency, 'INR');
  assert.deepEqual(sent.body.notes, { uid: 'u1', passType: 'month', offerKey: 'founding' });
  // Stored with the Admin SDK, exactly the Z2 shape.
  const stored = srv.db.read(`payOrders/${out.orderId}`);
  assert.deepEqual(Object.keys(stored).sort(), ['amountPaise', 'createdAt', 'offerKey', 'passType', 'status', 'uid']);
  assert.equal(stored.uid, 'u1');
  assert.equal(stored.amountPaise, 59900);
  assert.equal(stored.status, 'created');
  assert.equal(ms(stored.createdAt), NOW);
  // The browser gets the PUBLIC key id — never the secret.
  assert.deepEqual(Object.keys(out).sort(), ['amountPaise', 'keyId', 'ok', 'orderId']);
  assert.equal(out.keyId, KEY_ID);
  assert.ok(!JSON.stringify(out).includes(KEY_SECRET));
});

test('Z2 · till-boards is priced by the same server rule as the grant (quotePass == grant price)', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const out = await createOrder(srv, 'u1', 'till_boards');
  // PRICE-FIXED-1: the Board Pass is a FIXED ₹1,917 (it was ₹2,396 on 2026-09-27 under the shrinking rule).
  assert.equal(out.amountPaise, 191700);
  assert.equal(quotePass({}, 'till_boards', NOW, { foundingOfferOpen: true }).amountPaise, 191700);
  // A stored lastPaymentRef can never turn a quote into a "replay".
  assert.equal(quotePass({ lastPaymentRef: 'quote' }, 'month', NOW, { foundingOfferOpen: true }).amountPaise, 59900);
});

test('Z2 · an unknown passType is refused before Razorpay is called', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'forever' }, headers: asUid('u1') });
  assert.equal(r.status, 400);
  assert.equal(srv.rzp.calls.length, 0);
});

/* ══════════════════════════════════════════════════════════════════════════
   Z4 — verify
   ══════════════════════════════════════════════════════════════════════════ */

test('Z4 · VALID signature + captured payment of the stored amount -> grant, order paid', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  const r = await request(srv.port, PAY_VERIFY_PATH, {
    body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1'),
  });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(r.json.replayed, false);
  assert.equal(r.json.passEnd, new Date(istNoon('2026-10-27')).toISOString());
  const sub = srv.db.read('subscriptions/u1');
  assert.equal(sub.tier, 'premium');
  assert.equal(sub.lastPaymentRef, p.id);
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'paid');
  assert.equal(srv.db.read(`payOrders/${orderId}`).paymentId, p.id);
  assert.ok(srv.db.read(`subscriptions/u1/payments/${p.id}`));
  assert.ok(srv.events.includes('payments.verify.granted'));
});

test('Z4 · INVALID signature -> 400, no grant, no Razorpay call, telemetry', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  const before = srv.rzp.calls.length;
  for (const signature of [checkoutSig(orderId, p.id, 'wrong-secret'), checkoutSig(orderId, 'pay_other'), 'ab', '0'.repeat(64)]) {
    const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature }, headers: asUid('u1') });
    assert.equal(r.status, 400, signature);
    assert.equal(r.json.reason, 'bad_signature');
  }
  assert.equal(srv.rzp.calls.length, before, 'a bad signature still reached Razorpay');
  assert.equal(srv.db.read('subscriptions/u1'), undefined);
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'created');
  assert.ok(srv.events.includes('payments.verify.rejected.bad_signature'));
});

test('Z4 · TAMPERED amount: Razorpay reports a different amount -> 400, no grant', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId, { amount: 100 }); // ₹1 paid against a ₹599 order
  const r = await request(srv.port, PAY_VERIFY_PATH, {
    body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1'),
  });
  assert.equal(r.status, 400);
  assert.equal(r.json.reason, 'amount_mismatch');
  assert.equal(srv.db.read('subscriptions/u1'), undefined, 'a tampered amount was granted');
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'created');
  assert.ok(srv.events.includes('payments.verify.rejected.amount_mismatch'));
});

test('Z4 · UID MISMATCH: another student cannot claim this order -> 400, no grant', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1');
  const p = srv.rzp.pay(orderId);
  const r = await request(srv.port, PAY_VERIFY_PATH, {
    body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('intruder'),
  });
  assert.equal(r.status, 400);
  assert.equal(r.json.reason, 'uid_mismatch');
  assert.equal(srv.db.read('subscriptions/intruder'), undefined);
  assert.equal(srv.db.read('subscriptions/u1'), undefined);
  assert.ok(srv.events.includes('payments.verify.rejected.uid_mismatch'));
});

test('Z4 · a payment of ANOTHER order, a failed payment, or a foreign currency -> 400, no grant', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const a = await createOrder(srv);
  // A DIFFERENT pass type, so it is a second order (MONEY-DUPGUARD-1 hands back the open order for the same terms).
  const b = await createOrder(srv, 'u1', 'till_boards');
  assert.notEqual(a.orderId, b.orderId);
  const onB = srv.rzp.pay(b.orderId, { id: 'pay_onB' });
  // Signature forged as if pay_onB belonged to order A (a leaked secret would allow this).
  let r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: a.orderId, paymentId: onB.id, signature: checkoutSig(a.orderId, onB.id) }, headers: asUid('u1') });
  assert.equal(r.json.reason, 'order_mismatch');
  const failed = srv.rzp.pay(a.orderId, { id: 'pay_failed', status: 'failed' });
  r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: a.orderId, paymentId: failed.id, signature: checkoutSig(a.orderId, failed.id) }, headers: asUid('u1') });
  assert.equal(r.json.reason, 'not_captured');
  const usd = srv.rzp.pay(a.orderId, { id: 'pay_usd', currency: 'USD' });
  r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: a.orderId, paymentId: usd.id, signature: checkoutSig(a.orderId, usd.id) }, headers: asUid('u1') });
  assert.equal(r.json.reason, 'currency_mismatch');
  assert.equal(srv.db.read('subscriptions/u1'), undefined);
});

test('Z4 · an AUTHORIZED payment is captured for the STORED amount, then granted', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId, { status: 'authorized' });
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const capture = srv.rzp.calls.find((c) => c.url.endsWith(`/payments/${p.id}/capture`));
  assert.deepEqual(capture.body, { amount: 59900, currency: 'INR' });
  assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
});

test('Z4 · REPLAYED verify grants once', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  const body = { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) };
  const first = await request(srv.port, PAY_VERIFY_PATH, { body, headers: asUid('u1') });
  const again = await Promise.all([
    request(srv.port, PAY_VERIFY_PATH, { body, headers: asUid('u1') }),
    request(srv.port, PAY_VERIFY_PATH, { body, headers: asUid('u1') }),
  ]);
  assert.equal(first.json.replayed, false);
  for (const r of again) {
    assert.equal(r.status, 200);
    assert.equal(r.json.replayed, true);
    assert.equal(r.json.passEnd, first.json.passEnd);
  }
  assert.equal(ms(srv.db.read('subscriptions/u1').passEnd), istNoon('2026-10-27'), 'one month, not more');
});

test('Z4 · STATIC: every signature comparison is timing-safe (crypto.timingSafeEqual, never ===)', () => {
  const src = fs.readFileSync(PAYMENTS_CJS, 'utf8');
  // The one comparison primitive.
  const helper = src.match(/function timingSafeHexEqual\([^)]*\) \{[\s\S]*?\n\}/);
  assert.ok(helper, 'timingSafeHexEqual is gone');
  assert.match(helper[0], /crypto\.timingSafeEqual\(/, 'the comparison is not timing-safe');
  assert.doesNotMatch(helper[0], /expected\s*===\s*provided|provided\s*===\s*expected|\.equals\(/);
  // Both signature checks route through it — and nothing compares a signature directly.
  for (const fn of ['isCheckoutSignatureValid', 'isWebhookSignatureValid']) {
    const body = src.match(new RegExp(`function ${fn}\\([^)]*\\) \\{[\\s\\S]*?\\n\\}`));
    assert.ok(body, `${fn} is gone`);
    assert.match(body[0], /timingSafeHexEqual\(/, `${fn} does not use the timing-safe compare`);
  }
  assert.doesNotMatch(src, /signature\s*[!=]==?\s*[a-zA-Z_(]|[a-zA-Z_)]\s*[!=]==?\s*signature\b/, 'a signature is compared with ===');
  // Behaviour agrees with the source.
  assert.equal(timingSafeHexEqual('abcd', 'ABCD'), true);
  assert.equal(timingSafeHexEqual('abcd', 'abce'), false);
  assert.equal(timingSafeHexEqual('abcd', 'abc'), false);
  assert.equal(timingSafeHexEqual('', ''), false);
  assert.equal(isCheckoutSignatureValid({ orderId: 'o', paymentId: 'p', signature: checkoutSig('o', 'p'), keySecret: KEY_SECRET }), true);
  assert.equal(isCheckoutSignatureValid({ orderId: 'o', paymentId: 'p', signature: checkoutSig('o', 'p'), keySecret: '' }), false);
});

/* ══════════════════════════════════════════════════════════════════════════
   Z5 — webhook, signed over the RAW body
   ══════════════════════════════════════════════════════════════════════════ */

test('Z5 · VALID webhook signature over the raw bytes -> grant exactly as verify', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  const raw = webhookBody(p);
  const r = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': hmac(WEBHOOK_SECRET, raw) } });
  assert.equal(r.status, 200, r.text);
  assert.equal(r.json.replayed, false);
  assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'paid');
  assert.ok(srv.events.includes('payments.webhook.granted'));
});

test('Z5 · INVALID webhook signature -> 400, no grant — including a signature over RE-SERIALISED json', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  const raw = webhookBody(p);
  // CONTROL for "raw": the same event, canonically re-serialised, is different bytes.
  const reserialised = JSON.stringify(JSON.parse(raw));
  assert.notEqual(reserialised, raw);
  for (const sig of ['', hmac('wrong', raw), hmac(WEBHOOK_SECRET, reserialised)]) {
    const r = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': sig } });
    assert.equal(r.status, 400, `sig ${sig}`);
    assert.equal(r.json.reason, 'bad_signature');
  }
  assert.equal(srv.db.read('subscriptions/u1'), undefined);
  assert.equal(isWebhookSignatureValid({ rawBody: Buffer.from(raw), signature: hmac(WEBHOOK_SECRET, raw), webhookSecret: WEBHOOK_SECRET }), true);
});

test('Z5 · TAMPERED webhook amount -> 400, no grant', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId, { amount: 100 });
  const raw = webhookBody(p);
  const r = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': hmac(WEBHOOK_SECRET, raw) } });
  assert.equal(r.status, 400);
  assert.equal(r.json.reason, 'amount_mismatch');
  assert.equal(srv.db.read('subscriptions/u1'), undefined);
});

test('Z5 · unknown order -> 200 + telemetry, nothing granted; other events are ignored', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const raw = webhookBody({ id: 'pay_x', order_id: 'order_notours', amount: 59900, currency: 'INR', status: 'captured' });
  const r = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': hmac(WEBHOOK_SECRET, raw) } });
  assert.equal(r.status, 200);
  assert.ok(srv.events.includes('payments.webhook.unknown_order'));
  const other = webhookBody({ id: 'pay_x', order_id: 'order_notours' }, 'payment.failed');
  const r2 = await request(srv.port, PAY_WEBHOOK_PATH, { raw: other, headers: { 'X-Razorpay-Signature': hmac(WEBHOOK_SECRET, other) } });
  assert.equal(r2.status, 200);
  assert.equal(r2.json.ignored, true);
  assert.equal([...srv.db.docs.keys()].filter((k) => k.startsWith('subscriptions/')).length, 0);
});

/* ── PAY-RESCUE-1 · a signed `payment.failed` leaves an additive note, and never grants ────────── */
const failedPayment = (orderId, extra = {}) => ({
  id: 'pay_F1', order_id: orderId, amount: 59900, currency: 'INR', status: 'failed',
  error_code: 'BAD_REQUEST_ERROR', error_reason: 'payment_timeout', error_source: 'customer', error_step: 'payment_authorization',
  vpa: 'child@upi', email: 'kid@example.com', contact: '+919999999999', ...extra,
});
const sendWebhook = (srv, raw, sig = hmac(WEBHOOK_SECRET, raw)) =>
  request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': sig } });

test('PAY-RESCUE-1 · payment.failed writes lastFailure on our open order and never grants or changes status', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const before = srv.db.read(`payOrders/${orderId}`);
  const r = await sendWebhook(srv, webhookBody(failedPayment(orderId), 'payment.failed'));
  assert.equal(r.status, 200, r.text);
  assert.deepEqual(r.json, { ok: true });
  const after = srv.db.read(`payOrders/${orderId}`);
  assert.deepEqual(after.lastFailure, { code: 'BAD_REQUEST_ERROR', reason: 'payment_timeout', source: 'customer', step: 'payment_authorization', atMs: NOW });
  const { lastFailure, ...rest } = after;
  assert.deepEqual(rest, before, 'every other field on the order is untouched');
  assert.equal(after.status, 'created');
  assert.equal(srv.db.read('subscriptions/u1'), undefined, 'no grant');
  assert.equal([...srv.db.docs.keys()].filter((k) => k.startsWith('subscriptions/') || k.startsWith('payments/')).length, 0);
  assert.ok(srv.events.includes('payments.webhook.failure_recorded'));
  assert.ok(!JSON.stringify(after).includes('child@upi') && !JSON.stringify(after).includes('9999999999'), 'no UPI id / phone is stored');
});

test('PAY-RESCUE-1 · payment.failed text is capped at 80 chars and stripped of markup / odd characters', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  await sendWebhook(srv, webhookBody(failedPayment(orderId, { error_reason: `<b>${'x'.repeat(200)}</b>`, error_code: 7 }), 'payment.failed'));
  const f = srv.db.read(`payOrders/${orderId}`).lastFailure;
  assert.equal(f.reason.length, 80);
  assert.ok(!/[<>]/.test(f.reason));
  assert.equal(f.code, '', 'a non-string field becomes empty');
});

test('PAY-RESCUE-1 · payment.failed bad signature -> 400, nothing written', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const raw = webhookBody(failedPayment(orderId), 'payment.failed');
  const r = await sendWebhook(srv, raw, hmac('wrong_secret', raw));
  assert.equal(r.status, 400);
  assert.equal(srv.db.read(`payOrders/${orderId}`).lastFailure, undefined);
});

test('PAY-RESCUE-1 · payment.failed for an unknown, paid or erased order is acknowledged and writes nothing', async (t) => {
  const db = memoryFirestore({
    'payOrders/order_paid': { uid: 'u2', passType: 'month', amountPaise: 59900, status: 'paid', paymentId: 'pay_ok' },
    'payOrders/order_E': { uid: 'erased', passType: 'month', amountPaise: 59900, status: 'created' },
  });
  const srv = await startRoutes({ db });
  t.after(srv.close);
  for (const id of ['order_nope', 'order_paid', 'order_E']) {
    const r = await sendWebhook(srv, webhookBody(failedPayment(id), 'payment.failed'));
    assert.equal(r.status, 200, id);
    assert.equal(r.json.ignored, true, id);
  }
  assert.equal(db.read('payOrders/order_nope'), undefined);
  assert.equal(db.read('payOrders/order_paid').lastFailure, undefined);
  assert.equal(db.read('payOrders/order_paid').status, 'paid');
  assert.equal(db.read('payOrders/order_E').lastFailure, undefined);
});

test('PAY-FAIL-1A · payment.failed on a GUEST order (uid null) records lastFailure; paid / erased / odd-uid orders are ignored; signed-in unchanged', async (t) => {
  const base = { passType: 'month', amountPaise: 59900 };
  const db = memoryFirestore({
    'payOrders/order_G': { ...base, uid: null, payer: 'guest', status: 'created' },
    'payOrders/order_GP': { ...base, uid: null, payer: 'guest', status: 'paid_unclaimed' },
    'payOrders/order_GE': { ...base, uid: 'erased', payer: 'guest', status: 'created' },
    'payOrders/order_GU': { ...base, payer: 'guest', status: 'created' },
    'payOrders/order_GN': { ...base, uid: 7, status: 'created' },
    'payOrders/order_GS': { ...base, uid: '', status: 'created' },
    'payOrders/order_S': { ...base, uid: 'u1', status: 'created' },
  });
  const srv = await startRoutes({ db });
  t.after(srv.close);
  const g = await sendWebhook(srv, webhookBody(failedPayment('order_G'), 'payment.failed'));
  assert.equal(g.status, 200, g.text);
  assert.deepEqual(g.json, { ok: true });
  assert.deepEqual(db.read('payOrders/order_G').lastFailure, { code: 'BAD_REQUEST_ERROR', reason: 'payment_timeout', source: 'customer', step: 'payment_authorization', atMs: NOW });
  const { lastFailure, ...rest } = db.read('payOrders/order_G');
  assert.deepEqual(rest, { ...base, uid: null, payer: 'guest', status: 'created' }, 'nothing else changes');
  assert.ok(srv.events.includes('payments.webhook.failure_recorded_guest'));
  assert.equal([...db.docs.keys()].filter((k) => !k.startsWith('payOrders/')).length, 0, 'no grant');
  for (const id of ['order_GP', 'order_GE', 'order_GU', 'order_GN', 'order_GS']) {
    const r = await sendWebhook(srv, webhookBody(failedPayment(id), 'payment.failed'));
    assert.equal(r.status, 200, id);
    assert.equal(r.json.ignored, true, id);
    assert.equal(db.read(`payOrders/${id}`).lastFailure, undefined, id);
  }
  const s = await sendWebhook(srv, webhookBody(failedPayment('order_S'), 'payment.failed'));
  assert.deepEqual(s.json, { ok: true });
  assert.ok(db.read('payOrders/order_S').lastFailure);
  assert.ok(srv.events.includes('payments.webhook.failure_recorded'));
});

test('PAY-RESCUE-1 · payment.failed with a missing / odd payment or order id is acknowledged 200 ignored (not 4xx), captured path unchanged', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  for (const bad of [{ order_id: undefined }, { order_id: 'bad id!' }, { order_id: orderId, id: undefined }, { order_id: orderId, id: 'x y' }]) {
    const r = await sendWebhook(srv, webhookBody(failedPayment(orderId, bad), 'payment.failed'));
    assert.equal(r.status, 200, JSON.stringify(bad));
    assert.deepEqual(r.json, { ok: true, ignored: true });
  }
  assert.ok(srv.events.includes('payments.webhook.failed_malformed'));
  assert.equal(srv.db.read(`payOrders/${orderId}`).lastFailure, undefined);
  const raw = webhookBody({ id: 'bad id', order_id: orderId });
  assert.equal((await sendWebhook(srv, raw)).status, 400, 'a malformed payment.captured is still rejected');
});

test('PAY-RESCUE-1 · payment.failed then payment.captured for the same order still grants once', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  await sendWebhook(srv, webhookBody(failedPayment(orderId), 'payment.failed'));
  const ok = srv.rzp.pay(orderId);
  const r = await sendWebhook(srv, webhookBody(ok));
  assert.equal(r.status, 200, r.text);
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'paid');
  assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
});

test('Z5 · an order anonymised by account erasure is never granted to "erased"', async (t) => {
  const db = memoryFirestore({ 'payOrders/order_E': { uid: 'erased', passType: 'month', amountPaise: 59900, status: 'created' } });
  const srv = await startRoutes({ db });
  t.after(srv.close);
  const raw = webhookBody({ id: 'pay_E', order_id: 'order_E', amount: 59900, currency: 'INR', status: 'captured' });
  const r = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': hmac(WEBHOOK_SECRET, raw) } });
  assert.equal(r.status, 200);
  assert.equal(db.read('subscriptions/erased'), undefined);
});

test('Z4+Z5 · REPLAYED webhook, and webhook + verify for one payment, grant ONCE', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  const raw = webhookBody(p);
  const sig = hmac(WEBHOOK_SECRET, raw);
  const results = await Promise.all([
    request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': sig } }),
    request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': sig } }),
    request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') }),
  ]);
  for (const r of results) assert.equal(r.status, 200, r.text);
  assert.equal(results.filter((r) => r.json.replayed === false).length, 1, 'more than one path granted');
  assert.equal(ms(srv.db.read('subscriptions/u1').passEnd), istNoon('2026-10-27'), 'one month, not more');
  // A late retry after a SECOND payment still grants nothing (Z9).
  const second = await createOrder(srv);
  const p2 = srv.rzp.pay(second.orderId);
  await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: second.orderId, paymentId: p2.id, signature: checkoutSig(second.orderId, p2.id) }, headers: asUid('u1') });
  const late = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': sig } });
  assert.equal(late.json.replayed, true);
  assert.equal(ms(srv.db.read('subscriptions/u1').passEnd), istNoon('2026-11-27'), 'exactly two months for two payments');
});

/* ══════════════════════════════════════════════════════════════════════════
   Z1 over the REAL index.cjs — the gateway's own 404 while dark, and routed when on
   ══════════════════════════════════════════════════════════════════════════ */

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.on('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

function bootServer({ port, env: extraEnv }) {
  const launcher = `
    const Module = require('module');
    const mkRef = (key) => ({ key, collection: (s) => ({ doc: (id) => mkRef(key + '/' + s + '/' + id) }),
      async get() { return { exists: false, data: () => undefined }; }, async set() {} });
    const fake = {
      apps: [],
      credential: { cert: () => ({}) },
      initializeApp() { fake.apps.push({}); },
      auth: () => ({ verifyIdToken: async () => { throw new Error('no'); } }),
      firestore: () => ({ collection: (n) => ({ doc: (id) => mkRef(n + '/' + id) }), async runTransaction() { throw new Error('unused'); } }),
    };
    const orig = Module._load;
    Module._load = function (r) { return r === 'firebase-admin' ? fake : orig.apply(this, arguments); };
    require(${JSON.stringify(INDEX_CJS)});
  `;
  const env = { ...process.env, PORT: String(port), VITE_FIREBASE_PROJECT_ID: 'demo-razorpay-1' };
  for (const k of ['GEMINI_API_KEY', 'DIRECT_GEMINI_API_KEY', 'REPLIT_GEMINI_BASE_URL', 'REPLIT_ANTHROPIC_BASE_URL', 'DATABASE_URL',
    'PAYMENTS_ENABLED', 'RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET']) delete env[k];
  Object.assign(env, extraEnv || {});
  const child = spawn(process.execPath, ['-e', launcher], { env, cwd: path.dirname(INDEX_CJS) });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stderr.on('data', (d) => { out += d; });
  const ready = new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`server did not start:\n${out}`)), 40000);
    const tick = setInterval(() => {
      if (/running on port/.test(out)) { clearInterval(tick); clearTimeout(t); resolve(); }
      if (child.exitCode !== null) { clearInterval(tick); clearTimeout(t); reject(new Error(`server exited:\n${out}`)); }
    }, 200);
  });
  return { child, ready };
}

test('Z1 · REAL index.cjs, switch OFF: the four routes give the gateway\'s own 404, byte-identical to an unknown path', { timeout: 90000 }, async (t) => {
  const port = await freePort();
  const srv = bootServer({ port });
  t.after(() => srv.child.kill());
  await srv.ready;
  const control = await request(port, '/api/pay/no-such-route', { body: {} });
  assert.equal(control.status, 404);
  for (const p of [PAY_ORDER_PATH, PAY_VERIFY_PATH, PAY_WEBHOOK_PATH, PAY_STATUS_PATH]) {
    const r = await request(port, p, { body: { passType: 'month' } });
    assert.equal(r.status, 404, p);
    assert.equal(r.text, control.text, `${p} is distinguishable from an unknown path while dark`);
  }
});

test('Z1 · REAL index.cjs, switch ON: the routes are mounted (unauthenticated order -> 401, unsigned webhook -> 400)', { timeout: 90000 }, async (t) => {
  const port = await freePort();
  const srv = bootServer({ port, env: ENV_ON });
  t.after(() => srv.child.kill());
  await srv.ready;
  const order = await request(port, PAY_ORDER_PATH, { body: { passType: 'month' } });
  assert.equal(order.status, 401, order.text);
  const hook = await request(port, PAY_WEBHOOK_PATH, { raw: '{"event":"payment.captured"}', headers: { 'X-Razorpay-Signature': 'bad' } });
  assert.equal(hook.status, 400, hook.text);
  assert.equal(hook.json.reason, 'bad_signature');
  const status = await request(port, PAY_STATUS_PATH, { body: { orderId: 'order_X' } });
  assert.equal(status.status, 401, status.text);
  assert.deepEqual(status.json, order.json, 'status refuses a signed-out caller exactly as order/verify do');
});

/* ══════════════════════════════════════════════════════════════════════════
   PAY-STATUS-1 — "is my payment through?" + an idempotent reconcile (owner D9)
   ══════════════════════════════════════════════════════════════════════════ */

const askStatus = (srv, orderId, uid = 'u1', extra = {}) =>
  request(srv.port, PAY_STATUS_PATH, { body: { orderId, ...extra }, headers: asUid(uid) });
const paymentDocs = (db, uid = 'u1') => [...db.docs.keys()].filter((k) => k.startsWith(`subscriptions/${uid}/payments/`));
const orderPaymentLists = (rzp) => rzp.calls.filter((c) => c.method === 'GET' && /\/v1\/orders\/[^/]+\/payments$/.test(c.url));

test('STATUS · a signed-out caller -> 401 exactly as verify, and nothing is read', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const before = srv.rzp.calls.length;
  const s = await request(srv.port, PAY_STATUS_PATH, { body: { orderId } });
  const v = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId } });
  assert.equal(s.status, 401);
  assert.equal(s.text, v.text, 'status and verify refuse a signed-out caller differently');
  assert.equal(srv.rzp.calls.length, before);
});

test('STATUS · another student\'s order -> uid_mismatch; an unknown order -> 404 reject; neither calls Razorpay', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1');
  srv.rzp.pay(orderId);
  const before = srv.rzp.calls.length;
  const other = await askStatus(srv, orderId, 'intruder');
  assert.equal(other.status, 400);
  assert.equal(other.json.reason, 'uid_mismatch');
  const unknown = await askStatus(srv, 'order_nope');
  assert.equal(unknown.status, 404);
  assert.deepEqual(unknown.json, { ok: false, error: 'payment_rejected', reason: 'unknown_order' });
  const malformed = await askStatus(srv, '../payOrders/x');
  assert.equal(malformed.status, 400);
  assert.equal(malformed.json.reason, 'malformed');
  assert.equal(srv.rzp.calls.length, before, 'a refused status call reached Razorpay');
  assert.equal(srv.db.read('subscriptions/intruder'), undefined);
  assert.equal(srv.db.read('subscriptions/u1'), undefined, 'the intruder\'s call granted the owner');
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'created');
  assert.ok(srv.events.includes('payments.status.rejected.uid_mismatch'));
  assert.ok(srv.events.includes('payments.status.rejected.unknown_order'));
});

test('STATUS · an order already PAID -> state paid with passEnd, paymentId, amountInr; no Razorpay call, no write', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  const v = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(v.status, 200);
  const callsBefore = srv.rzp.calls.length;
  const subVersion = srv.db.version('subscriptions/u1');
  const r = await askStatus(srv, orderId);
  assert.equal(r.status, 200, r.text);
  assert.deepEqual(r.json, { ok: true, state: 'paid', passEnd: v.json.passEnd, paymentId: p.id, amountInr: 599 });
  assert.equal(srv.rzp.calls.length, callsBefore, 'a paid order still asked Razorpay');
  assert.equal(srv.db.version('subscriptions/u1'), subVersion, 'a paid-order status call wrote the subscription');
  assert.ok(srv.events.includes('payments.status.paid'));
});

test('STATUS · created + Razorpay CAPTURED matching -> grant once, state paid; again -> paid, no second grant; concurrent -> replayed', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  // A request amount is ignored — only the order id is read.
  const r = await askStatus(srv, orderId, 'u1', { amount: 100, amountPaise: 100, paymentId: 'pay_forged', status: 'captured' });
  assert.equal(r.status, 200, r.text);
  assert.equal(r.json.state, 'paid');
  assert.equal(r.json.replayed, false);
  assert.equal(r.json.paymentId, p.id);
  assert.equal(r.json.amountInr, 599);
  assert.equal(r.json.passEnd, new Date(istNoon('2026-10-27')).toISOString());
  assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
  assert.equal(srv.db.read('subscriptions/u1').lastPaymentRef, p.id);
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'paid');
  assert.equal(srv.db.read(`payOrders/${orderId}`).paymentId, p.id);
  assert.deepEqual(paymentDocs(srv.db), [`subscriptions/u1/payments/${p.id}`]);
  assert.ok(srv.events.includes('payments.status.granted'));
  assert.ok(srv.events.includes('payments.status.reconciled'));
  // Second call: the order is paid now -> answered from the store, nothing granted.
  const lists = orderPaymentLists(srv.rzp).length;
  const again = await askStatus(srv, orderId);
  assert.deepEqual(again.json, { ok: true, state: 'paid', passEnd: r.json.passEnd, paymentId: p.id, amountInr: 599 });
  assert.equal(orderPaymentLists(srv.rzp).length, lists);
  assert.deepEqual(paymentDocs(srv.db), [`subscriptions/u1/payments/${p.id}`], 'a second payment record was written');
  assert.equal(ms(srv.db.read('subscriptions/u1').passEnd), istNoon('2026-10-27'), 'one month, not more');
  // The webhook for the same payment afterwards is a replay (live-verify step d).
  const raw = webhookBody(p);
  const hook = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': hmac(WEBHOOK_SECRET, raw) } });
  assert.equal(hook.json.replayed, true);
  assert.equal(ms(srv.db.read('subscriptions/u1').passEnd), istNoon('2026-10-27'), 'webhook after status granted twice');
});

test('STATUS · concurrent status + status + verify on a created order grant ONCE; the rest are replayed', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId);
  const results = await Promise.all([
    askStatus(srv, orderId),
    askStatus(srv, orderId),
    request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') }),
  ]);
  for (const r of results) assert.equal(r.status, 200, r.text);
  const granting = results.filter((r) => r.json.replayed === false);
  assert.equal(granting.length, 1, 'more than one path granted');
  assert.ok(results.some((r) => r.json.replayed === true), 'no concurrent call was a replay');
  assert.deepEqual(paymentDocs(srv.db), [`subscriptions/u1/payments/${p.id}`]);
  assert.equal(ms(srv.db.read('subscriptions/u1').passEnd), istNoon('2026-10-27'), 'one month, not more');
});

test('STATUS · created + Razorpay AUTHORIZED -> captured for the STORED amount, then granted', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId, { status: 'authorized' });
  const r = await askStatus(srv, orderId);
  assert.equal(r.status, 200, r.text);
  assert.equal(r.json.state, 'paid');
  assert.equal(r.json.paymentId, p.id);
  const capture = srv.rzp.calls.find((c) => c.url.endsWith(`/payments/${p.id}/capture`));
  assert.deepEqual(capture.body, { amount: 59900, currency: 'INR' });
  assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
});

test('STATUS · amount mismatch / currency mismatch / failed / another order\'s payment -> pending, NO grant, nothing captured', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const other = await createOrder(srv, 'u1', 'till_boards'); // a different pass type: a second order (MONEY-DUPGUARD-1)
  assert.notEqual(orderId, other.orderId);
  srv.rzp.pay(orderId, { id: 'pay_cheap', amount: 100 });
  srv.rzp.pay(orderId, { id: 'pay_cheap_auth', amount: 100, status: 'authorized' });
  srv.rzp.pay(orderId, { id: 'pay_usd', currency: 'USD' });
  srv.rzp.pay(orderId, { id: 'pay_failed', status: 'failed' });
  // A captured payment of ANOTHER order sits in the fake too; it must not leak in.
  srv.rzp.pay(other.orderId, { id: 'pay_other_order' });
  // (a listing that itself carries a foreign order_id is the next test)
  const r = await askStatus(srv, orderId);
  assert.equal(r.status, 200, r.text);
  assert.deepEqual(r.json, { ok: true, state: 'pending' });
  assert.equal(srv.rzp.calls.filter((c) => c.url.includes('/capture')).length, 0, 'a mismatched authorized payment was captured');
  assert.equal(srv.db.read('subscriptions/u1'), undefined, 'a mismatched payment was granted');
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'created');
  assert.ok(srv.events.includes('payments.status.pending'));
});

test('STATUS · a listing that carries a payment of ANOTHER order_id is never granted', async (t) => {
  const rzp = fakeRazorpay();
  const inner = rzp.fetchImpl;
  // Razorpay (or a MITM'd response) returns another order's captured payment in this order's list.
  rzp.fetchImpl = async (url, init) => {
    const res = await inner(url, init);
    if (/\/v1\/orders\/[^/]+\/payments$/.test(new URL(url).pathname)) {
      const json = await res.json();
      json.items.push({ id: 'pay_foreign', entity: 'payment', order_id: 'order_someoneelse', amount: 59900, currency: 'INR', status: 'captured' });
      return { ok: true, status: 200, json: async () => json };
    }
    return res;
  };
  const srv = await startRoutes({ rzp });
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const r = await askStatus(srv, orderId);
  assert.deepEqual(r.json, { ok: true, state: 'pending' });
  assert.equal(srv.db.read('subscriptions/u1'), undefined);
});

test('STATUS · created + no payments -> pending; Razorpay unreachable -> 200 unknown, no grant', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const none = await askStatus(srv, orderId);
  assert.equal(none.status, 200);
  assert.deepEqual(none.json, { ok: true, state: 'pending' });
  srv.rzp.pay(orderId); // captured, but Razorpay cannot be reached
  srv.rzp.state.down = true;
  const down = await askStatus(srv, orderId);
  assert.equal(down.status, 200, down.text);
  assert.deepEqual(down.json, { ok: true, state: 'unknown' });
  assert.ok(srv.events.includes('payments.status.razorpay_unreachable'));
  assert.ok(srv.events.includes('payments.status.unknown'));
  assert.equal(srv.db.read('subscriptions/u1'), undefined, 'granted without Razorpay confirming');
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'created');
  // Back up: the same call now reconciles.
  srv.rzp.state.down = false;
  const up = await askStatus(srv, orderId);
  assert.equal(up.json.state, 'paid');
});

test('STATUS · Razorpay refuses the listing (non-2xx) -> unknown, no grant', async (t) => {
  const rzp = fakeRazorpay();
  const inner = rzp.fetchImpl;
  rzp.fetchImpl = async (url, init) => {
    if (/\/v1\/orders\/[^/]+\/payments$/.test(new URL(url).pathname)) return { ok: false, status: 500, json: async () => ({}) };
    return inner(url, init);
  };
  const srv = await startRoutes({ rzp });
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  rzp.pay(orderId);
  const r = await askStatus(srv, orderId);
  assert.deepEqual(r.json, { ok: true, state: 'unknown' });
  assert.ok(srv.events.includes('payments.status.list_failed'));
  assert.equal(srv.db.read('subscriptions/u1'), undefined);
});

test('STATUS · shares the payments rate class with order and verify', async (t) => {
  const srv = await startRoutes({ env: { ...ENV_ON, LT_CAP_PAYMENTS_SOFT: '2', LT_CAP_PAYMENTS_HARD: '2' } });
  t.after(srv.close);
  const { orderId } = await createOrder(srv); // 1 of 2
  assert.equal((await askStatus(srv, orderId)).status, 200); // 2 of 2
  const third = await askStatus(srv, orderId);
  assert.notEqual(third.status, 200, 'status polling is not rate-limited');
  assert.ok(third.status >= 400 && third.status < 500, third.text);
});

test('STATUS · STATIC: verify, webhook and status judge a payment through the ONE shared Z4 function', () => {
  const src = fs.readFileSync(PAYMENTS_CJS, 'utf8');
  for (const fn of ['handleVerify', 'handleWebhook', 'findConfirmedPayment']) {
    const body = src.match(new RegExp(`async function ${fn}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}`));
    assert.ok(body, `${fn} is gone`);
    assert.match(body[0], /paymentMismatch\(/, `${fn} does not use the shared Z4 checks`);
    assert.doesNotMatch(body[0], /\.currency !== CURRENCY|\.status !== 'captured'\) return reject/, `${fn} re-implements a Z4 check`);
  }
  // The status handler never reads money from the request.
  const status = src.match(/async function handleStatus\([^)]*\) \{[\s\S]*?\n  \}/)[0];
  assert.doesNotMatch(status, /body\.(amount|amountPaise|price|paymentId|status|signature)/);
});

test('STATUS · an AUTHORIZED payment whose capture fails and stays authorized -> pending, NO grant', async (t) => {
  const rzp = fakeRazorpay();
  const inner = rzp.fetchImpl;
  rzp.fetchImpl = async (url, init) => {
    if (/\/capture$/.test(new URL(url).pathname)) return { ok: false, status: 400, json: async () => ({ error: {} }) };
    return inner(url, init);
  };
  const srv = await startRoutes({ rzp });
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  rzp.pay(orderId, { status: 'authorized' });
  const r = await askStatus(srv, orderId);
  assert.deepEqual(r.json, { ok: true, state: 'pending' });
  assert.equal(srv.db.read('subscriptions/u1'), undefined, 'an uncaptured payment was granted');
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'created');
});

/* ══════════════════════════════════════════════════════════════════════════
   TOPUP-1 - extra-usage packs. DARK behind PAYMENTS_ENABLED AND TOPUP_ENABLED; premium only; the amount is
   always the SERVER table; the grant is one idempotent transaction on the payment id.
   ══════════════════════════════════════════════════════════════════════════ */

const usageCredit = require('../services/usageCredit.cjs');
const ENV_TOPUP = { ...ENV_ON, TOPUP_ENABLED: '1' };
const premiumDb = () => memoryFirestore({
  'subscriptions/u1': { tier: 'premium', plan: 'month', premiumSince: new Date(NOW - DAY).toISOString(), passEnd: new Date(NOW + 10 * DAY).toISOString() },
});
const MICRO = 1_000_000;

test('TOPUP dark · TOPUP_ENABLED unset (payments ON): a top-up key is answered 404, Razorpay is never called, nothing is written', async (t) => {
  const rzp = fakeRazorpay();
  const db = premiumDb();
  const srv = await startRoutes({ env: ENV_ON, rzp, db });
  t.after(srv.close);
  for (const passType of ['topup_49', 'topup_149']) {
    const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType }, headers: asUid('u1') });
    assert.equal(r.status, 404, passType);
    assert.deepEqual(r.json, { error: 'Not Found' });
  }
  assert.equal(rzp.calls.length, 0);
  assert.equal([...db.docs.keys()].filter((k) => k.startsWith('payOrders/') || k.startsWith('usageCredits/')).length, 0);
});

test('TOPUP dark · TOPUP_ENABLED on but PAYMENTS_ENABLED unset: every route is the gateway 404 (the flags AND)', async (t) => {
  const srv = await startRoutes({ env: { ...ENV_TOPUP, PAYMENTS_ENABLED: '' }, db: premiumDb() });
  t.after(srv.close);
  const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'topup_49' }, headers: asUid('u1') });
  assert.equal(r.status, 404);
  assert.equal(srv.rzp.calls.length, 0);
  const { isTopupEnabled } = require('./payments.cjs');
  assert.equal(isTopupEnabled({ TOPUP_ENABLED: '1' }), false);
  assert.equal(isTopupEnabled({ PAYMENTS_ENABLED: '1' }), false);
  assert.equal(isTopupEnabled({ PAYMENTS_ENABLED: '1', TOPUP_ENABLED: '1' }), true);
});

test('TOPUP · forged amount: the client sends 1 rupee, the server prices 49 (and 149)', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const a = await createOrder(srv, 'u1', 'topup_49', { amount: 100, amountPaise: 100, price: 1, pricePaidInr: 1, creditInr: 9999 });
  assert.equal(a.amountPaise, 4900);
  const sent = srv.rzp.calls.find((c) => c.method === 'POST' && c.url.endsWith('/v1/orders'));
  assert.equal(sent.body.amount, 4900);
  assert.deepEqual(sent.body.notes, { uid: 'u1', passType: 'topup_49' });
  const b = await createOrder(srv, 'u1', 'topup_149', { amount: 1 });
  assert.equal(b.amountPaise, 14900);
  const stored = srv.db.read(`payOrders/${a.orderId}`);
  assert.equal(stored.passType, 'topup_49');
  assert.equal(stored.amountPaise, 4900);
});

test('TOPUP-GO-1 · from the GST cut-off a top-up is BASE + 18% GST: 49 -> 58, 149 -> 176; the credit stays 35 / 110 and the grant records the breakup', async (t) => {
  const AFTER = istNoon('2026-11-26');
  const db = memoryFirestore({
    'subscriptions/u1': { tier: 'premium', plan: 'till_boards', premiumSince: new Date(AFTER - DAY).toISOString(), passEnd: new Date(AFTER + 60 * DAY).toISOString() },
  });
  const srv = await startRoutes({ env: ENV_TOPUP, db, now: () => AFTER });
  t.after(srv.close);
  const a = await createOrder(srv, 'u1', 'topup_49', { amountPaise: 100, creditInr: 9999 });
  assert.equal(a.amountPaise, 5800);
  assert.deepEqual({ base: a.gst.baseInr, gst: a.gst.gstInr, total: a.gst.totalInr }, { base: 49, gst: 9, total: 58 });
  const b = await createOrder(srv, 'u1', 'topup_149');
  assert.equal(b.amountPaise, 17600);
  assert.deepEqual({ base: b.gst.baseInr, gst: b.gst.gstInr, total: b.gst.totalInr }, { base: 149, gst: 27, total: 176 });
  const stored = srv.db.read(`payOrders/${a.orderId}`);
  assert.equal(stored.amountPaise, 5800);
  assert.equal(stored.baseInr, 49);
  const p = srv.rzp.pay(a.orderId);
  const v = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: a.orderId, paymentId: p.id, signature: checkoutSig(a.orderId, p.id) }, headers: asUid('u1') });
  assert.equal(v.status, 200, JSON.stringify(v.json));
  assert.equal(db.read('usageCredits/u1').balanceMicroInr, 35 * MICRO, 'the credit is not scaled by the GST');
  const grant = srv.db.read(`usageCredits/u1/grants/${p.id}`);
  assert.deepEqual({ priceInr: grant.priceInr, baseInr: grant.baseInr, gstInr: grant.gstInr, totalInr: grant.totalInr }, { priceInr: 49, baseInr: 49, gstInr: 9, totalInr: 58 });
});

test('TOPUP · premium only: a free / trial / expired / no-subscription student is refused (403) before Razorpay is called', async (t) => {
  const db = memoryFirestore({
    'subscriptions/free1': { tier: 'free' },
    'subscriptions/trial1': { tier: 'trial', trialStartDate: new Date(NOW - DAY) },
    'subscriptions/expired1': { tier: 'premium', passEnd: new Date(NOW - DAY).toISOString() },
  });
  const srv = await startRoutes({ env: ENV_TOPUP, db });
  t.after(srv.close);
  for (const uid of ['free1', 'trial1', 'expired1', 'nobody']) {
    const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'topup_49' }, headers: asUid(uid) });
    assert.equal(r.status, 403, uid);
    assert.equal(r.json.error, 'premium_required', uid);
  }
  assert.equal(srv.rzp.calls.length, 0);
});

async function payTopup(srv, passType = 'topup_49', uid = 'u1') {
  const { orderId } = await createOrder(srv, uid, passType);
  const p = srv.rzp.pay(orderId);
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid(uid) });
  return { orderId, p, r };
}

test('TOPUP · verify credits the BASE in ONE transaction (bonus OFF at launch): 49 -> 35, 149 -> 110 (owner 26 Nov), bonus recorded as 0', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const a = await payTopup(srv, 'topup_49');
  assert.equal(a.r.status, 200, JSON.stringify(a.r.json));
  assert.deepEqual({ ok: a.r.json.ok, replayed: a.r.json.replayed, topup: a.r.json.topup }, { ok: true, replayed: false, topup: true });
  const doc = srv.db.read('usageCredits/u1');
  assert.equal(doc.balanceMicroInr, 35 * MICRO);
  assert.equal(doc.boughtBaseMicroInr, 35 * MICRO);
  assert.equal(doc.boughtBonusMicroInr, 0);
  const grant = srv.db.read(`usageCredits/u1/grants/${a.p.id}`);
  assert.deepEqual(
    { k: grant.productKey, base: grant.baseMicroInr, bonus: grant.bonusMicroInr, pct: grant.bonusPercent, price: grant.priceInr },
    { k: 'topup_49', base: 35 * MICRO, bonus: 0, pct: 0, price: 49 },
  );
  assert.equal(srv.db.read(`payOrders/${a.orderId}`).status, 'paid');
  assert.equal(srv.db.read('subscriptions/u1').lastPaymentRef, undefined, 'a top-up must not touch the pass');
  const b = await payTopup(srv, 'topup_149');
  assert.equal(b.r.status, 200);
  const doc2 = srv.db.read('usageCredits/u1');
  assert.equal(doc2.balanceMicroInr, (35 + 110) * MICRO);
  assert.equal(doc2.boughtBonusMicroInr, 0);
});

test('TOPUP · IDEMPOTENT: verify twice, verify then webhook, webhook twice -> the credit is added exactly once', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const { orderId, p, r } = await payTopup(srv);
  assert.equal(r.json.replayed, false);
  const again = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(again.json.replayed, true);
  const raw = webhookBody({ ...p, status: 'captured' });
  const hook = (body) => request(srv.port, PAY_WEBHOOK_PATH, { raw: body, headers: { 'x-razorpay-signature': hmac(WEBHOOK_SECRET, body) } });
  assert.equal((await hook(raw)).json.replayed, true);
  assert.equal((await hook(raw)).json.replayed, true);
  assert.equal(srv.db.read('usageCredits/u1').balanceMicroInr, 35 * MICRO, 'a replay added credit');
  assert.equal([...srv.db.docs.keys()].filter((k) => k.startsWith('usageCredits/u1/grants/')).length, 1);
});

test('TOPUP · webhook first, then verify: still once', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'topup_49');
  const p = srv.rzp.pay(orderId);
  const body = webhookBody({ ...p, status: 'captured' });
  const h = await request(srv.port, PAY_WEBHOOK_PATH, { raw: body, headers: { 'x-razorpay-signature': hmac(WEBHOOK_SECRET, body) } });
  assert.equal(h.json.replayed, false);
  const v = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(v.json.replayed, true);
  assert.equal(srv.db.read('usageCredits/u1').balanceMicroInr, 35 * MICRO);
});

test('TOPUP · a paid pack is credited even if TOPUP_ENABLED was switched off after the order was made', async (t) => {
  const db = premiumDb();
  const rzp = fakeRazorpay();
  const on = await startRoutes({ env: ENV_TOPUP, db, rzp });
  const { orderId } = await createOrder(on, 'u1', 'topup_49');
  await on.close();
  const off = await startRoutes({ env: ENV_ON, db, rzp });
  t.after(off.close);
  const p = rzp.pay(orderId);
  const r = await request(off.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200);
  assert.equal(db.read('usageCredits/u1').balanceMicroInr, 35 * MICRO);
});

test('TOPUP · TAMPERED amount on a top-up order is refused like any pass (no credit)', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'topup_149');
  const p = srv.rzp.pay(orderId, { amount: 100 });
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 400);
  assert.equal(srv.db.read('usageCredits/u1'), undefined);
});

test('TOPUP · another student cannot verify your order (uid mismatch) and gets nothing', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'topup_49');
  const p = srv.rzp.pay(orderId);
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u2') });
  assert.equal(r.status, 400);
  assert.equal(srv.db.read('usageCredits/u2'), undefined);
  assert.equal(srv.db.read('usageCredits/u1'), undefined);
});

test('TOPUP · the bonus is built but OFF (0%): no offer by default; on it adds 25% (49 -> 35 + 8 = 43, 149 -> 110 + 27 = 137), recorded separately, stops after its end date, and ignores FOUNDING_OFFER_OPEN', () => {
  const { topupCreditFor, topupBonusActive, TOPUP_BONUS_PERCENT, TOPUP_BONUS_ENDS_ISO } = pricing;
  assert.equal(TOPUP_BONUS_PERCENT, 0, 'launch: no bonus');
  assert.equal(TOPUP_BONUS_ENDS_ISO, null);
  assert.deepEqual(topupCreditFor('topup_49', NOW), { baseMicroInr: 35 * MICRO, bonusMicroInr: 0, totalMicroInr: 35 * MICRO, bonusPercent: 0 });
  assert.deepEqual(topupCreditFor('topup_149', NOW), { baseMicroInr: 110 * MICRO, bonusMicroInr: 0, totalMicroInr: 110 * MICRO, bonusPercent: 0 });
  const on = { percent: 25 };
  assert.deepEqual(topupCreditFor('topup_49', NOW, on), { baseMicroInr: 35 * MICRO, bonusMicroInr: 8 * MICRO, totalMicroInr: 43 * MICRO, bonusPercent: 25 });
  assert.deepEqual(topupCreditFor('topup_149', NOW, on), { baseMicroInr: 110 * MICRO, bonusMicroInr: 27 * MICRO, totalMicroInr: 137 * MICRO, bonusPercent: 25 });
  const until = { percent: 25, endsIso: '2026-12-31' };
  assert.equal(topupCreditFor('topup_49', istNoon('2026-12-31'), until).bonusMicroInr, 8 * MICRO, 'the last day still counts');
  assert.equal(topupCreditFor('topup_49', istNoon('2027-01-01'), until).bonusMicroInr, 0, 'after the end date: base only');
  assert.equal(topupBonusActive(NOW, 0), false);
  assert.equal(topupCreditFor('month', NOW), null);
  // FOUNDING_OFFER_OPEN has no effect on it: the function takes no such input and the founding switch is not read.
  assert.ok(!/FOUNDING_OFFER_OPEN/.test(topupCreditFor.toString()));
});

test('TOPUP · bonus ON through the routes: verify credits base + bonus and records them separately', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb(), topupBonus: { percent: 25 } });
  t.after(srv.close);
  const a = await payTopup(srv, 'topup_149');
  assert.equal(a.r.status, 200);
  const doc = srv.db.read('usageCredits/u1');
  assert.equal(doc.balanceMicroInr, 137 * MICRO);
  assert.equal(doc.boughtBaseMicroInr, 110 * MICRO);
  assert.equal(doc.boughtBonusMicroInr, 27 * MICRO);
  const grant = srv.db.read(`usageCredits/u1/grants/${a.p.id}`);
  assert.deepEqual({ base: grant.baseMicroInr, bonus: grant.bonusMicroInr, pct: grant.bonusPercent }, { base: 110 * MICRO, bonus: 27 * MICRO, pct: 25 });
});

test('TOPUP · expiry: credit counts until the predicted board day, then is IGNORED (kept, never deleted); a new pack restarts it', async () => {
  const db = memoryFirestore();
  const order = (id, key) => db.collection('payOrders').doc(id).set({ uid: 'u9', passType: key, amountPaise: 4900, status: 'created' });
  await order('o1', 'topup_49');
  const g1 = await usageCredit.grantTopup({ uid: 'u9', productKey: 'topup_49', paymentRef: 'pay1', orderId: 'o1', nowMs: NOW }, { firestore: db });
  assert.equal(g1.credit.balanceMicroInr, 35 * MICRO);
  const expiresAt = db.read('usageCredits/u9').expiresAtMs;
  assert.equal(expiresAt, usageCredit.creditExpiryMs(NOW));
  assert.ok(expiresAt > NOW);
  assert.equal((await usageCredit.readCredit(db, 'u9', expiresAt)).balanceMicroInr, 35 * MICRO, 'still counts on the board day');
  const after = await usageCredit.readCredit(db, 'u9', expiresAt + 1);
  assert.equal(after.balanceMicroInr, 0);
  assert.equal(after.expired, true);
  assert.equal(after.expiredMicroInr, 35 * MICRO, 'the expired remainder stays visible to admin');
  assert.equal(db.read('usageCredits/u9').balanceMicroInr, 35 * MICRO, 'not deleted silently');
  assert.deepEqual(await usageCredit.chargeCredit({ uid: 'u9', amountMicroInr: 6 * MICRO, nowMs: expiresAt + 1 }, { firestore: db }), { charged: 0 });
  await order('o2', 'topup_49');
  const g2 = await usageCredit.grantTopup({ uid: 'u9', productKey: 'topup_49', paymentRef: 'pay2', orderId: 'o2', nowMs: expiresAt + 1 }, { firestore: db });
  assert.equal(g2.credit.balanceMicroInr, 35 * MICRO, 'expired credit did not carry into the new pack');
  assert.equal(g2.credit.expiredMicroInr, 35 * MICRO);
});

test('TOPUP · chargeCredit: the ACTUAL cost is taken, never more than the balance, never below zero; creditCovers needs a positive balance', async () => {
  const db = memoryFirestore();
  await db.collection('payOrders').doc('o1').set({ uid: 'u8', passType: 'topup_49', amountPaise: 4900, status: 'created' });
  await usageCredit.grantTopup({ uid: 'u8', productKey: 'topup_49', paymentRef: 'p1', orderId: 'o1', nowMs: NOW }, { firestore: db });
  assert.deepEqual(await usageCredit.chargeCredit({ uid: 'u8', amountMicroInr: 3 * MICRO, nowMs: NOW }, { firestore: db }), { charged: 3 * MICRO });
  assert.equal(db.read('usageCredits/u8').balanceMicroInr, 32 * MICRO);
  assert.equal(db.read('usageCredits/u8').spentMicroInr, 3 * MICRO);
  assert.deepEqual(await usageCredit.chargeCredit({ uid: 'u8', amountMicroInr: 100 * MICRO, nowMs: NOW }, { firestore: db }), { charged: 32 * MICRO });
  assert.equal(db.read('usageCredits/u8').balanceMicroInr, 0);
  assert.deepEqual(await usageCredit.chargeCredit({ uid: 'u8', amountMicroInr: MICRO, nowMs: NOW }, { firestore: db }), { charged: 0 });
  assert.deepEqual(await usageCredit.chargeCredit({ uid: 'nobody', amountMicroInr: MICRO, nowMs: NOW }, { firestore: db }), { charged: 0 });
  assert.equal(usageCredit.creditCovers(0, 0), false);
  assert.equal(usageCredit.creditCovers(5, 6), false);
  assert.equal(usageCredit.creditCovers(6, 6), true);
});

/* ── TOPUP-1 (22 Oct) · the status reconcile, parallel grant paths, and "never extends Premium" ───── */

test('TOPUP · status reconcile: a captured top-up payment is credited ONCE through /api/pay/status (same Z4 checks), and a paid top-up order reports no pass', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'topup_49');
  srv.rzp.pay(orderId);
  const first = await request(srv.port, PAY_STATUS_PATH, { body: { orderId }, headers: asUid('u1') });
  assert.equal(first.status, 200, JSON.stringify(first.json));
  assert.equal(first.json.state, 'paid');
  assert.equal(first.json.topup, true);
  assert.equal(first.json.passEnd, undefined, 'a top-up has no pass to report');
  assert.equal(srv.db.read('usageCredits/u1').balanceMicroInr, 35 * MICRO);
  const again = await request(srv.port, PAY_STATUS_PATH, { body: { orderId }, headers: asUid('u1') });
  assert.deepEqual({ state: again.json.state, topup: again.json.topup, passEnd: again.json.passEnd }, { state: 'paid', topup: true, passEnd: undefined });
  assert.equal(srv.db.read('usageCredits/u1').balanceMicroInr, 35 * MICRO, 'status twice credited twice');
});

test('TOPUP · status reconcile refuses a tampered amount (no credit) and never credits another student', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'topup_149');
  srv.rzp.pay(orderId, { amount: 100 });
  const r = await request(srv.port, PAY_STATUS_PATH, { body: { orderId }, headers: asUid('u1') });
  assert.equal(r.json.state, 'pending', 'a payment for the wrong amount is not this order\'s payment');
  const other = await request(srv.port, PAY_STATUS_PATH, { body: { orderId }, headers: asUid('u2') });
  assert.equal(other.status, 400);
  assert.equal(srv.db.read('usageCredits/u1'), undefined);
  assert.equal(srv.db.read('usageCredits/u2'), undefined);
});

test('TOPUP · verify and webhook IN PARALLEL for the same payment: credited exactly once (one grant record)', async (t) => {
  const srv = await startRoutes({ env: ENV_TOPUP, db: premiumDb() });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'topup_149');
  const p = srv.rzp.pay(orderId);
  const raw = webhookBody({ ...p, status: 'captured' });
  const [v, h] = await Promise.all([
    request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') }),
    request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'x-razorpay-signature': hmac(WEBHOOK_SECRET, raw) } }),
  ]);
  assert.equal(v.status, 200);
  assert.equal(h.status, 200);
  assert.deepEqual([v.json.replayed, h.json.replayed].sort(), [false, true]);
  assert.equal(srv.db.read('usageCredits/u1').balanceMicroInr, 110 * MICRO);
  assert.equal([...srv.db.docs.keys()].filter((k) => k.startsWith('usageCredits/u1/grants/')).length, 1);
});

test('TOPUP · a top-up NEVER extends Premium: the subscription document is byte-identical after a paid pack, and no pass payment record is written', async (t) => {
  const db = premiumDb();
  const before = JSON.stringify(db.read('subscriptions/u1'));
  const srv = await startRoutes({ env: ENV_TOPUP, db });
  t.after(srv.close);
  const a = await payTopup(srv, 'topup_149');
  assert.equal(a.r.status, 200);
  assert.equal(JSON.stringify(db.read('subscriptions/u1')), before);
  assert.equal([...db.docs.keys()].filter((k) => k.startsWith('subscriptions/u1/payments/')).length, 0);
  // and a pass order is never routed to the credit grant
  const m = await payTopupAsPass(srv);
  assert.equal(m.status, 200);
  assert.equal(srv.db.read('usageCredits/u1').balanceMicroInr, 110 * MICRO, 'a pass payment added credit');
});

async function payTopupAsPass(srv) {
  const { orderId } = await createOrder(srv, 'u1', 'month');
  const p = srv.rzp.pay(orderId);
  return request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
}

test('TOPUP · the pack table is the owner\'s 26 Nov decision: 49 -> 35 and 149 -> 110 of credit, no bonus', () => {
  assert.deepEqual(
    Object.fromEntries(Object.entries(pricing.TOPUP_PRODUCTS).map(([k, v]) => [k, { ...v }])),
    { topup_49: { priceInr: 49, creditInr: 35 }, topup_149: { priceInr: 149, creditInr: 110 } },
  );
  assert.equal(pricing.TOPUP_BONUS_PERCENT, 0);
});

/* ══════════════════════════════════════════════════════════════════════════
   PRICING-1 — the founding offer closes at 00:00 IST on 1 Dec 2026
   ══════════════════════════════════════════════════════════════════════════ */

// PRICE-FIXED-1: from 1 Nov 2026 only an account with a prior PAID month order may order a month pass, so every
// month-order test dated in Nov/Dec seeds one (a founder / existing subscriber re-buying).
const PRIOR_MONTH_BUYER = () => memoryFirestore({ 'payOrders/order_old_month': { uid: 'u1', passType: 'month', status: 'paid', amountPaise: 59900 } });
const LAST_SECOND = Date.parse('2026-11-30T23:59:59+05:30');
const AFTER_CLOSE = Date.parse('2026-12-01T00:00:01+05:30');
const PAST_GRACE = Date.parse('2026-12-02T00:00:01+05:30');

test('PRICING-1 · an order made at 23:59:59 IST on 30 Nov and PAID at 00:00:01 IST on 1 Dec is charged AND recorded as founding (599, foundingMember)', async (t) => {
  let clock = LAST_SECOND;
  const srv = await startRoutes({ db: PRIOR_MONTH_BUYER(), now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const created = await createOrder(srv);
  assert.equal(created.amountPaise, 70700, 'the order was priced at the founding rate');
  clock = AFTER_CLOSE;
  const p = srv.rzp.pay(created.orderId);
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: created.orderId, paymentId: p.id, signature: checkoutSig(created.orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const stored = srv.db.read('subscriptions/u1');
  assert.equal(stored.pricePaidInr, 707, 'recorded what was charged (founding 599 + 108 GST)');
  assert.equal(stored.offerKey, 'founding');
  assert.equal(stored.foundingMember, true);
  assert.equal(srv.db.read(`subscriptions/u1/payments/${p.id}`).pricePaidInr, 707);
});

test('PRICE-HOLD-1 · an order made on/after 1 Dec is STILL charged and recorded at the founding rate (no switch: 599 + GST, foundingMember)', async (t) => {
  const srv = await startRoutes({ db: PRIOR_MONTH_BUYER(), now: () => AFTER_CLOSE, calendarOffer: true });
  t.after(srv.close);
  const created = await createOrder(srv);
  assert.equal(created.amountPaise, 70700);
  const p = srv.rzp.pay(created.orderId);
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: created.orderId, paymentId: p.id, signature: checkoutSig(created.orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const stored = srv.db.read('subscriptions/u1');
  assert.equal(stored.pricePaidInr, 707);
  assert.equal(stored.offerKey, 'founding');
  assert.equal(stored.foundingMember, true);
});

test('PRICE-HOLD-1 · no founding order goes stale: an AUTHORIZED payment 24 h+ after 1 Dec is captured and granted at its own price (there is no close)', async (t) => {
  let clock = LAST_SECOND;
  const srv = await startRoutes({ db: PRIOR_MONTH_BUYER(), now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const created = await createOrder(srv);
  clock = PAST_GRACE;
  const p = srv.rzp.pay(created.orderId, { status: 'authorized' });
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: created.orderId, paymentId: p.id, signature: checkoutSig(created.orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.notEqual(r.json.reason, 'order_expired');
  assert.equal(srv.db.read('subscriptions/u1').pricePaidInr, 707);
});

test('PRICING-1 · within the 24 h grace an authorized founding order is still captured and granted at 599', async (t) => {
  let clock = LAST_SECOND;
  const srv = await startRoutes({ db: PRIOR_MONTH_BUYER(), now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const created = await createOrder(srv);
  clock = Date.parse('2026-12-01T23:59:00+05:30');
  const p = srv.rzp.pay(created.orderId, { status: 'authorized' });
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: created.orderId, paymentId: p.id, signature: checkoutSig(created.orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(srv.db.read('subscriptions/u1').pricePaidInr, 707);
});

test('PRICING-1 · money already CAPTURED is never stranded: a stale founding order that Razorpay captured is granted at its own price', async (t) => {
  let clock = LAST_SECOND;
  const srv = await startRoutes({ db: PRIOR_MONTH_BUYER(), now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const created = await createOrder(srv);
  clock = PAST_GRACE;
  const p = srv.rzp.pay(created.orderId); // captured (auto-capture) before we ever saw it
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: created.orderId, paymentId: p.id, signature: checkoutSig(created.orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  const stored = srv.db.read('subscriptions/u1');
  assert.equal(stored.tier, 'premium');
  assert.equal(stored.pricePaidInr, 707);
  assert.equal(stored.foundingMember, true);
});

test('PRICE-HOLD-1 · status: an AUTHORIZED item 24 h+ after 1 Dec is not "expired" (no close); a CAPTURED one on the same order still confirms at the order price', async (t) => {
  let clock = LAST_SECOND;
  const srv = await startRoutes({ db: PRIOR_MONTH_BUYER(), now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const created = await createOrder(srv);
  clock = PAST_GRACE;
  srv.rzp.pay(created.orderId, { id: 'pay_stale_auth', status: 'authorized' });
  srv.rzp.pay(created.orderId, { id: 'pay_later_captured' });
  const st = await askStatus(srv, created.orderId);
  assert.equal(st.status, 200, JSON.stringify(st.json));
  assert.notEqual(st.json.reason, 'order_expired');
  assert.equal(srv.db.read('subscriptions/u1').pricePaidInr, 707, 'granted at the order price (599 + GST, ordered after 7 Nov)');
});

test('PRICING-1 · an EXISTING founder is never refused: a late authorized founding order is captured and granted', async (t) => {
  let clock = LAST_SECOND;
  const db = memoryFirestore({ 'subscriptions/u1': { tier: 'free', foundingMember: true }, 'payOrders/order_old_month': { uid: 'u1', passType: 'month', status: 'paid', amountPaise: 59900 } });
  const srv = await startRoutes({ db, now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const created = await createOrder(srv);
  clock = PAST_GRACE;
  const p = srv.rzp.pay(created.orderId, { status: 'authorized' });
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: created.orderId, paymentId: p.id, signature: checkoutSig(created.orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(srv.db.read('subscriptions/u1').pricePaidInr, 707);
});

/* ══════════════════════════════════════════════════════════════════════════
   PRICE-FIXED-1 - Board Pass fixed at 1,917; month pass retired for new buyers from 2026-11-01T00:00:00+05:30
   ══════════════════════════════════════════════════════════════════════════ */

const RETIRE_MINUS_1S = Date.parse('2026-10-31T23:59:59+05:30');
const RETIRE_AT = Date.parse('2026-11-01T00:00:00+05:30');

test('PRICE-FIXED-1 · the retirement instant is exactly 2026-11-01T00:00:00+05:30 and the Board Pass constants are 1917 (founding) and 2499 (after)', () => {
  assert.equal(pricing.MONTH_PASS_RETIRED_AT_ISO, '2026-11-01T00:00:00+05:30');
  assert.equal(pricing.MONTH_PASS_RETIRED_AT_MS, RETIRE_AT);
  assert.equal(pricing.TILL_BOARDS_FOUNDING_INR, 1917);
  assert.equal(pricing.TILL_BOARDS_AFTER_FOUNDING_INR, 2499);
  assert.equal(pricing.monthPassRetired(RETIRE_MINUS_1S), false);
  assert.equal(pricing.monthPassRetired(RETIRE_AT), true);
  assert.equal(pricing.monthPassAvailable(RETIRE_AT, true), true);
  assert.equal(pricing.monthPassAvailable(RETIRE_AT, false), false);
});

test('PRICE-HOLD-1 · till_boards is 1917 on EVERY date: 1917 before 7 Nov, 2262 charged from it, and STILL 2262 at 1 Dec 00:00 IST, 2 Dec and 1 Feb (the SERVER clock decides; no switch)', async (t) => {
  // GST-EXCL-1: from 00:00 IST 7 Nov 2026 the order is the base + 18% GST (1917 -> 2262). PRICE-HOLD-1: nothing changes at 1 Dec.
  const cases = [
    [Date.parse('2026-10-31T10:00:00+05:30'), 191700],
    [Date.parse('2026-11-06T23:59:59.999+05:30'), 191700],
    [Date.parse('2026-11-07T00:00:00+05:30'), 226200],
    [Date.parse('2026-11-15T10:00:00+05:30'), 226200],
    [Date.parse('2026-11-30T23:59:59+05:30'), 226200],
    [Date.parse('2026-12-01T00:00:00+05:30'), 226200],
    [Date.parse('2026-12-01T00:00:01+05:30'), 226200],
    [Date.parse('2026-12-02T10:00:00+05:30'), 226200],
    [Date.parse('2027-02-01T10:00:00+05:30'), 226200],
  ];
  for (const [nowMs, paise] of cases) {
    const label = new Date(nowMs).toISOString();
    assert.equal(quotePass({}, 'till_boards', nowMs).amountPaise, paise, `quote ${label}`);
    const srv = await startRoutes({ now: () => nowMs, calendarOffer: true });
    t.after(srv.close);
    const out = await createOrder(srv, 'u_tb', 'till_boards');
    assert.equal(out.amountPaise, paise, `order ${label}`);
    const sent = srv.rzp.calls.find((c) => c.method === 'POST' && c.url.endsWith('/v1/orders'));
    assert.equal(sent.body.amount, paise);
  }
});

test('PRICE-HOLD-1 · the Board Pass price is ONE figure on every date: 1917 (the 2499 constant is retained but unreachable; there is no closing instant)', () => {
  assert.equal(pricing.TILL_BOARDS_FOUNDING_INR, 1917);
  assert.equal(pricing.TILL_BOARDS_AFTER_FOUNDING_INR, 2499);
  assert.equal(pricing.FOUNDING_OFFER_CLOSES_AT_MS, Infinity);
  for (const iso of ['2026-11-30T23:59:59+05:30', '2026-12-01T00:00:00+05:30', '2026-12-02T00:00:00+05:30', '2027-02-01T00:00:00+05:30', '2030-01-01T00:00:00+05:30']) {
    assert.equal(pricing.tillBoardsPriceInr(Date.parse(iso)), 1917, iso);
  }
});

test('PRICE-FIXED-1 · month order BEFORE the instant (23:59:59 IST 31 Oct) is still accepted for a never-month uid', async (t) => {
  const srv = await startRoutes({ now: () => RETIRE_MINUS_1S, calendarOffer: true });
  t.after(srv.close);
  const out = await createOrder(srv, 'u_new', 'month');
  assert.equal(out.amountPaise, 59900);
});

test('PRICE-FIXED-1 · month order AT/AFTER the instant is REFUSED (409 month_pass_retired) for a never-month uid; Razorpay is never called, nothing stored', async (t) => {
  for (const at of [RETIRE_AT, istNoon('2026-11-15'), istNoon('2026-12-05')]) {
    const srv = await startRoutes({ now: () => at, calendarOffer: true });
    t.after(srv.close);
    const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'month' }, headers: asUid('u_new') });
    assert.equal(r.status, 409, JSON.stringify(r.json));
    assert.equal(r.json.error, 'month_pass_retired');
    assert.equal(srv.rzp.calls.length, 0, 'Razorpay was called for a refused month order');
    assert.equal([...srv.db.docs.keys()].filter((k) => k.startsWith('payOrders/')).length, 0);
    assert.ok(srv.events.includes('payments.order.month_pass_retired'));
  }
});

test('PRICE-FIXED-1 · a client claim cannot open the gate: monthPassAvailable / hasPaidMonth / amount in the body are ignored after the instant', async (t) => {
  const srv = await startRoutes({ now: () => istNoon('2026-11-10'), calendarOffer: true });
  t.after(srv.close);
  const r = await request(srv.port, PAY_ORDER_PATH, {
    body: { passType: 'month', monthPassAvailable: true, hasPaidMonth: true, priorMonthOrder: true, amount: 1, amountPaise: 100 },
    headers: asUid('u_new'),
  });
  assert.equal(r.status, 409);
  assert.equal(r.json.error, 'month_pass_retired');
});

test('PRICE-FIXED-1 · after the instant a uid with a prior PAID month order (payOrders status paid) may still order a month', async (t) => {
  const srv = await startRoutes({
    db: memoryFirestore({ 'payOrders/order_old': { uid: 'u_b', passType: 'month', status: 'paid', amountPaise: 59900 } }),
    now: () => istNoon('2026-11-10'),
    calendarOffer: true,
  });
  t.after(srv.close);
  const out = await createOrder(srv, 'u_b', 'month');
  assert.equal(out.amountPaise, 70700);
});

test('PRICE-FIXED-1 · an ADMIN-GRANTED month pass (stored month, ledger record, no paid order) is NOT a purchase: month is neither offered nor orderable after the instant', async (t) => {
  const db = memoryFirestore({
    'subscriptions/u_adm': { tier: 'premium', plan: 'pass_month', passType: 'month', passEnd: new Date(istNoon('2026-11-20')) },
    'subscriptions/u_adm/payments/admin_m1': { passType: 'month', pricePaidInr: 599, grantedAt: new Date(istNoon('2026-10-20')) },
    'payOrders/o_created': { uid: 'u_adm', passType: 'month', status: 'created', amountPaise: 59900 },
  });
  const srv = await startRoutes({ db, now: () => istNoon('2026-11-10'), calendarOffer: true });
  t.after(srv.close);
  const offer = await request(srv.port, PAY_STATUS_PATH, { body: { offer: true }, headers: asUid('u_adm') });
  assert.equal(offer.status, 200);
  assert.equal(offer.json.monthPassAvailable, false);
  const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'month' }, headers: asUid('u_adm') });
  assert.equal(r.status, 409);
  assert.equal(r.json.error, 'month_pass_retired');
  assert.equal(srv.rzp.calls.length, 0, 'nothing reached Razorpay');
  assert.ok(!hasPaidMonthOrderSourceMentions(), 'sanity');
});
function hasPaidMonthOrderSourceMentions() {
  // The gate reads payOrders only: neither the stored passType nor the ledger may open it.
  const src = fs.readFileSync(path.join(__dirname, '..', 'services', 'passGrant.cjs'), 'utf8');
  const fn = src.slice(src.indexOf('async function hasPaidMonthOrder('), src.indexOf('async function monthPassAvailableFor('));
  return /passType === 'month'|PAYMENT_SEGMENTS\.payments|\.payments/.test(fn.replace(/\/\*[\s\S]*?\*\//g, ''));
}

test('PRICE-FIXED-1 · only a PAID MONTH order counts: an unpaid month order, another uid\'s month order, a till_boards payment and a pack do not open the gate', async (t) => {
  const db = memoryFirestore({
    'payOrders/o1': { uid: 'u_c', passType: 'month', status: 'created' },
    'payOrders/o2': { uid: 'someone_else', passType: 'month', status: 'paid' },
    'payOrders/o3': { uid: 'u_c', passType: 'till_boards', status: 'paid' },
    'subscriptions/u_c/payments/p1': { passType: 'till_boards', pricePaidInr: 1917 },
  });
  const srv = await startRoutes({ db, now: () => istNoon('2026-11-10'), calendarOffer: true });
  t.after(srv.close);
  const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'month' }, headers: asUid('u_c') });
  assert.equal(r.status, 409);
  // ...and the Board Pass is of course still sold to the same account (GST-EXCL-1: 1917 + GST on 10 Nov).
  const ok = await createOrder(srv, 'u_c', 'till_boards');
  assert.equal(ok.amountPaise, 226200);
});

test('PRICE-FIXED-1 · a read failure while deriving the history FAILS CLOSED (no order, no Razorpay call)', async (t) => {
  const db = memoryFirestore();
  const realCollection = db.collection;
  db.collection = (name) => {
    const c = realCollection(name);
    if (name === 'payOrders') return { ...c, where: () => { throw new Error('firestore down'); } };
    return c;
  };
  const srv = await startRoutes({ db, now: () => istNoon('2026-11-10'), calendarOffer: true });
  t.after(srv.close);
  const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'month' }, headers: asUid('u_new') });
  assert.equal(r.status, 500);
  assert.equal(srv.rzp.calls.length, 0);
});

test('PRICE-FIXED-1 · /api/pay/status {offer:true} reports the SERVER-derived monthPassAvailable (and writes nothing)', async (t) => {
  // Shown to prior buyers ONLY, on every date (hidden from everyone else from the moment this ships), even
  // though the ORDER gate does not close until the instant.
  const before = await startRoutes({ now: () => RETIRE_MINUS_1S, calendarOffer: true });
  t.after(before.close);
  assert.equal((await request(before.port, PAY_STATUS_PATH, { body: { offer: true }, headers: asUid('u_new') })).json.monthPassAvailable, false);

  const db = memoryFirestore({ 'payOrders/order_old': { uid: 'u_b', passType: 'month', status: 'paid', amountPaise: 59900 } });
  const after = await startRoutes({ db, now: () => istNoon('2026-11-10'), calendarOffer: true });
  t.after(after.close);
  const neverBought = await request(after.port, PAY_STATUS_PATH, { body: { offer: true, monthPassAvailable: true }, headers: asUid('u_new') });
  assert.equal(neverBought.status, 200);
  assert.equal(neverBought.json.monthPassAvailable, false);
  const buyer = await request(after.port, PAY_STATUS_PATH, { body: { offer: true }, headers: asUid('u_b') });
  assert.equal(buyer.json.monthPassAvailable, true);
  const signedOut = await request(after.port, PAY_STATUS_PATH, { body: { offer: true } });
  assert.equal(signedOut.status, 401);
  assert.equal(after.rzp.calls.length, 0);
});

test('PRICE-FIXED-1 · a month order CREATED before the instant and PAID after it is still granted (captured money is never stranded)', async (t) => {
  let clock = RETIRE_MINUS_1S;
  const srv = await startRoutes({ now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const created = await createOrder(srv, 'u_late', 'month');
  clock = istNoon('2026-11-02');
  const p = srv.rzp.pay(created.orderId);
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: created.orderId, paymentId: p.id, signature: checkoutSig(created.orderId, p.id) }, headers: asUid('u_late') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(srv.db.read('subscriptions/u_late').passType, 'month');
});

/* ══════════════════════════════════════════════════════════════════════════
   PRICE-FIXED-1 - EXISTING BUYERS ARE NOT AFFECTED (owner ruling 20:31 IST, 31 Oct 2026)
   (1) a till_boards buyer keeps their pass, its end date and the grant/extension logic
   (2) a month buyer keeps the month option at the existing price logic (founding lock) and can renew/extend
   (3) admin grants and pack credit are unchanged
   (4) no existing subscriptions/{uid} or payOrders doc is rewritten or migrated - no new write path
   ══════════════════════════════════════════════════════════════════════════ */

const { grantPass, computeGrant } = require('../services/passGrant.cjs');
const BOARD_END = Date.parse('2027-02-17T23:59:59.999+05:30'); // the OLD Board Pass end (stored on every existing holder)
const VALIDITY_END = Date.parse('2027-02-28T23:59:59.999+05:30'); // VALIDITY-FEB27: the new end (grants, and the read-time end of a stored 17 Feb pass)
const snapshotDocs = (db) => JSON.stringify([...db.docs.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, e]) => [k, e.data, e.version]));

/** An EXISTING till_boards buyer: a paid Board Pass at the old shrinking price (2,396), founding member. */
const tillBoardsBuyerSeed = () => ({
  'subscriptions/tb1': {
    tier: 'premium', plan: 'pass_till_boards', passType: 'till_boards',
    passStart: new Date(istNoon('2026-09-27')), passEnd: new Date(BOARD_END),
    pricePaidInr: 2396, offerKey: 'founding', foundingMember: true, lastPaymentRef: 'pay_tb_old',
  },
  'subscriptions/tb1/payments/pay_tb_old': { passType: 'till_boards', pricePaidInr: 2396, grantedAt: new Date(istNoon('2026-09-27')) },
  'payOrders/order_tb_old': { uid: 'tb1', passType: 'till_boards', status: 'paid', amountPaise: 239600, offerKey: 'founding', paymentId: 'pay_tb_old' },
});

/** An EXISTING month buyer: a founding-rate month pass still running on 20 Nov. */
const monthBuyerSeed = () => ({
  'subscriptions/mb1': {
    tier: 'premium', plan: 'pass_month', passType: 'month',
    passStart: new Date(istNoon('2026-11-05')), passEnd: new Date(istNoon('2026-12-05')),
    pricePaidInr: 599, offerKey: 'founding', foundingMember: true, lastPaymentRef: 'pay_mb_old',
  },
  'subscriptions/mb1/payments/pay_mb_old': { passType: 'month', pricePaidInr: 599, grantedAt: new Date(istNoon('2026-11-05')) },
  'payOrders/order_mb_old': { uid: 'mb1', passType: 'month', status: 'paid', amountPaise: 59900, offerKey: 'founding', paymentId: 'pay_mb_old' },
});

test('EXISTING-BUYERS (1) · a till_boards buyer: their stored pass is byte-identical after the offer endpoint, a refused month order and a REFUSED new Board Pass order (MONEY-DUPGUARD-1); nothing is written', async (t) => {
  const db = memoryFirestore(tillBoardsBuyerSeed());
  const srv = await startRoutes({ db, now: () => istNoon('2026-11-10'), calendarOffer: true });
  t.after(srv.close);
  const before = snapshotDocs(db);

  // The offer endpoint: not a month buyer -> month hidden. Writes nothing.
  const offer = await request(srv.port, PAY_STATUS_PATH, { body: { offer: true }, headers: asUid('tb1') });
  assert.equal(offer.json.monthPassAvailable, false);
  // A month order is refused (MONEY-DUPGUARD-1: the pass already runs to the boards): writes nothing.
  const refused = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'month' }, headers: asUid('tb1') });
  assert.equal(refused.status, 409);
  assert.equal(snapshotDocs(db), before, 'a read-only/refused call rewrote a stored document');

  // MONEY-DUPGUARD-1 (owner: "There are no refunds"): a second Board Pass buys nothing for an account already covered till
  // the boards, so the server refuses the order (this test used to assert it was created - the gap #1628's review logged).
  const again = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'till_boards' }, headers: asUid('tb1') });
  assert.equal(again.status, 409, JSON.stringify(again.json));
  assert.equal(again.json.error, 'already_covered');
  assert.equal(srv.rzp.calls.length, 0, 'Razorpay was called for an account already covered');
  assert.equal(snapshotDocs(db), before, 'a refused Board Pass order wrote something');
});

test('EXISTING-BUYERS (1) · a till_boards buyer keeps the SAME end date and stacking rule: re-granting never shortens a later passEnd, a replay changes nothing, and the paid order record is untouched', async () => {
  const db = memoryFirestore(tillBoardsBuyerSeed());
  const orderBefore = JSON.stringify(db.read('payOrders/order_tb_old'));
  // Replay of the ORIGINAL payment: nothing is written.
  const sameRef = await grantPass({ uid: 'tb1', passType: 'till_boards', paymentRef: 'pay_tb_old', now: istNoon('2026-11-10') }, { firestore: db });
  assert.equal(sameRef.replayed, true);
  assert.equal(ms(db.read('subscriptions/tb1').passEnd), BOARD_END);
  assert.equal(db.read('subscriptions/tb1').pricePaidInr, 2396, 'the old price they paid was rewritten');
  // An admin/owner extension beyond the board day is preserved by a later Board Pass grant (existing logic).
  const extended = memoryFirestore({ ...tillBoardsBuyerSeed(), 'subscriptions/tb1': { ...tillBoardsBuyerSeed()['subscriptions/tb1'], passEnd: new Date(Date.parse('2027-04-30T23:59:59+05:30')) } });
  await grantPass({ uid: 'tb1', passType: 'till_boards', paymentRef: 'pay_tb_new', now: istNoon('2026-11-10') }, { firestore: extended });
  assert.equal(ms(extended.read('subscriptions/tb1').passEnd), Date.parse('2027-04-30T23:59:59+05:30'), 'a later passEnd was shortened');
  assert.equal(extended.read('subscriptions/tb1').pricePaidInr, 1917);
  assert.equal(JSON.stringify(db.read('payOrders/order_tb_old')), orderBefore);
  // The pure rule is unchanged: a till_boards grant on an unexpired pass ends at max(stored end, board end).
  const d = computeGrant(tillBoardsBuyerSeed()['subscriptions/tb1'], { passType: 'till_boards', paymentRef: 'p2', nowMs: istNoon('2026-12-20') });
  assert.equal(ms(d.fields.passEnd), VALIDITY_END, 'VALIDITY-FEB27: a till_boards grant ends 28 Feb 2027');
  assert.equal(d.fields.foundingMember, true, 'the founding flag is sticky and was not cleared');
});

test('EXISTING-BUYERS (2) · a month buyer keeps the month option on every date, at the founding lock, and can renew: the offer says available, the order is priced as before, the grant stacks on the running pass', async (t) => {
  for (const [day, expectPaise] of [['2026-11-20', 70700], ['2026-12-10', 70700]]) { // GST-EXCL-1: 599 + 108 GST from 7 Nov
    const db = memoryFirestore(monthBuyerSeed());
    let clock = istNoon(day);
    const srv = await startRoutes({ db, now: () => clock, calendarOffer: true });
    t.after(srv.close);
    const offer = await request(srv.port, PAY_STATUS_PATH, { body: { offer: true }, headers: asUid('mb1') });
    assert.equal(offer.json.monthPassAvailable, true, `${day}: month hidden from a month buyer`);
    // Existing price logic: the founding lock holds after the 1 Dec close (foundingMember is sticky).
    const created = await createOrder(srv, 'mb1', 'month');
    assert.equal(created.amountPaise, expectPaise, `${day}: month price for an existing founding buyer`);
    // Renewal: pay, verify, the pass is extended.
    const p = srv.rzp.pay(created.orderId);
    const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: created.orderId, paymentId: p.id, signature: checkoutSig(created.orderId, p.id) }, headers: asUid('mb1') });
    assert.equal(r.status, 200, JSON.stringify(r.json));
    const sub = db.read('subscriptions/mb1');
    assert.equal(sub.passType, 'month');
    assert.equal(sub.pricePaidInr, 707);
    assert.equal(sub.foundingMember, true);
    if (day === '2026-11-20') {
      // Still running on 20 Nov -> the new month stacks from the stored end (5 Dec -> 5 Jan).
      assert.equal(ms(sub.passStart), istNoon('2026-12-05'));
      assert.equal(ms(sub.passEnd), istNoon('2027-01-05'));
    }
    // The OLD paid order and ledger record are untouched.
    assert.equal(db.read('payOrders/order_mb_old').status, 'paid');
    assert.equal(db.read('payOrders/order_mb_old').amountPaise, 59900); // an existing buyer's stored order: never re-priced
    assert.equal(db.read('subscriptions/mb1/payments/pay_mb_old').pricePaidInr, 599);
  }
});

test('EXISTING-BUYERS (2) · PRICE-HOLD-1: a month buyer who was NOT a founder pays the same founding month price on 10 Dec as on 10 Nov (no 1 Dec switch)', async (t) => {
  const seed = monthBuyerSeed();
  seed['subscriptions/mb1'] = { ...seed['subscriptions/mb1'], foundingMember: false, offerKey: 'regular', pricePaidInr: 999 };
  const srv = await startRoutes({ db: memoryFirestore(seed), now: () => istNoon('2026-12-10'), calendarOffer: true });
  t.after(srv.close);
  assert.equal((await createOrder(srv, 'mb1', 'month')).amountPaise, 70700);
});

test('EXISTING-BUYERS (3) · admin grants are not gated: the owner can still grant a month or Board Pass to any uid after the instant, at the existing prices', async () => {
  const db = memoryFirestore();
  const month = await grantPass({ uid: 'newcomer', passType: 'month', paymentRef: 'admin_m1', now: istNoon('2026-11-10') }, { firestore: db });
  assert.equal(month.replayed, false);
  assert.equal(db.read('subscriptions/newcomer').pricePaidInr, 599, 'month grant price (founding open on 10 Nov)');
  const boards = await grantPass({ uid: 'newcomer2', passType: 'till_boards', paymentRef: 'admin_t1', now: istNoon('2026-12-10') }, { firestore: db });
  assert.equal(boards.replayed, false);
  assert.equal(db.read('subscriptions/newcomer2').pricePaidInr, 1917, 'Board Pass grant price on 10 Dec (PRICE-HOLD-1: no founding deadline, still 1917)');
  // ...and the route-level gate lives ONLY in the order routes, not in the grant path.
  const grantSrc = fs.readFileSync(path.join(__dirname, '..', 'services', 'passGrant.cjs'), 'utf8');
  const grantFn = grantSrc.slice(grantSrc.indexOf('async function grantPass('), grantSrc.indexOf('PRICE-FIXED-1 - has this account EVER'));
  assert.ok(!/monthPassAvailableFor|hasPaidMonthOrder|monthPassRetired/.test(grantFn), 'grantPass consults the month gate');
});

test('EXISTING-BUYERS (3) · PACK-TERMS-1: a pack paid BEFORE the 5 Nov cut-off is still credited (7-day window); a pack paid on/after it earns nothing, now off the fixed 1917', async (t) => {
  const db = memoryFirestore({
    'packEntitlements/pc1/packs/pk1': { packId: 'pk1', sku: 'pack_chapter', target: 'triangles', pricePaidInr: 49, paidAt: istNoon('2026-11-04'), creditedToPass: false },
  });
  const srv = await startRoutes({ db, now: () => istNoon('2026-11-05'), calendarOffer: true });
  t.after(srv.close);
  const out = await createOrder(srv, 'pc1', 'till_boards');
  // GST-EXCL-1: 5 Nov is BEFORE the 7 Nov GST cut-off - byte-for-byte today's order (all-in 1917 less the credit, no GST fields).
  assert.equal(out.amountPaise, (1917 - 49) * 100);
  const stored = db.read(`payOrders/${out.orderId}`);
  assert.equal(stored.packCreditInr, 49);
  assert.deepEqual([stored.baseInr, stored.gstInr, stored.totalInr, stored.gstRate], [undefined, undefined, undefined, undefined]);
  // The pack is NOT marked credited until the payment is granted (unchanged behaviour).
  assert.equal(db.read('packEntitlements/pc1/packs/pk1').creditedToPass, false);
  // GST-EXCL-1: the same credited buyer ordering on 7 Nov (credit window still open): 1917 + 345 GST = 2262, less the credit.
  const gdb = memoryFirestore({
    'packEntitlements/pc1/packs/pk1': { packId: 'pk1', sku: 'pack_chapter', target: 'triangles', pricePaidInr: 49, paidAt: istNoon('2026-11-04'), creditedToPass: false },
  });
  const gsrv = await startRoutes({ db: gdb, now: () => istNoon('2026-11-07'), calendarOffer: true });
  t.after(gsrv.close);
  const gout = await createOrder(gsrv, 'pc1', 'till_boards');
  assert.equal(gout.amountPaise, (2262 - 49) * 100);
  const gstored = gdb.read(`payOrders/${gout.orderId}`);
  assert.equal(gstored.packCreditInr, 49);
  assert.deepEqual([gstored.baseInr, gstored.gstInr, gstored.totalInr, gstored.gstRate], [1917, 345, 2262, 0.18]);
  // PACK-TERMS-1: the same order for a pack paid AFTER the cut-off is charged the full fixed price, no credit stored.
  const ldb = memoryFirestore({
    'packEntitlements/pc2/packs/pk3': { packId: 'pk3', sku: 'pack_chapter', target: 'triangles', pricePaidInr: 49, paidAt: istNoon('2026-11-05'), creditedToPass: false },
  });
  const lsrv = await startRoutes({ db: ldb, now: () => istNoon('2026-11-06'), calendarOffer: true });
  t.after(lsrv.close);
  const late = await createOrder(lsrv, 'pc2', 'till_boards');
  assert.equal(late.amountPaise, 1917 * 100, 'no credit for a pack paid on/after the cut-off (6 Nov: before the GST cut-off, all-in)');
  assert.equal(ldb.read(`payOrders/${late.orderId}`).packCreditInr, undefined);
  const l7db = memoryFirestore({
    'packEntitlements/pc2/packs/pk3': { packId: 'pk3', sku: 'pack_chapter', target: 'triangles', pricePaidInr: 49, paidAt: istNoon('2026-11-05'), creditedToPass: false },
  });
  const l7srv = await startRoutes({ db: l7db, now: () => istNoon('2026-11-07'), calendarOffer: true });
  t.after(l7srv.close);
  const late7 = await createOrder(l7srv, 'pc2', 'till_boards');
  assert.equal(late7.amountPaise, 2262 * 100, 'no credit, and from 7 Nov 1917 + GST');
  assert.equal(l7db.read(`payOrders/${late7.orderId}`).packCreditInr, undefined);
  // And a month order earns no credit (unchanged), for a month buyer.
  const mdb = memoryFirestore({ ...monthBuyerSeed(), 'packEntitlements/mb1/packs/pk2': { packId: 'pk2', sku: 'pack_chapter', target: 'x', pricePaidInr: 49, paidAt: istNoon('2026-11-19'), creditedToPass: false } });
  const msrv = await startRoutes({ db: mdb, now: () => istNoon('2026-11-20'), calendarOffer: true });
  t.after(msrv.close);
  assert.equal((await createOrder(msrv, 'mb1', 'month')).amountPaise, 70700);
});

test('EXISTING-BUYERS (4) · NO new write path: the month-history helpers are read-only, and neither refused orders nor the offer endpoint change a single stored document', async (t) => {
  const passGrantSrc = fs.readFileSync(path.join(__dirname, '..', 'services', 'passGrant.cjs'), 'utf8');
  for (const fn of ['async function hasPaidMonthOrder(', 'async function monthPassAvailableFor(']) {
    const start = passGrantSrc.indexOf(fn);
    assert.ok(start > 0, fn);
    const body = passGrantSrc.slice(start, passGrantSrc.indexOf('\n}\n', start));
    assert.ok(!/\.(set|update|delete|create)\(|runTransaction|\.batch\(/.test(body), `${fn} writes`);
  }
  // Run every new read path against a populated database and compare the whole store before/after.
  const db = memoryFirestore({ ...tillBoardsBuyerSeed(), ...monthBuyerSeed() });
  const srv = await startRoutes({ db, now: () => istNoon('2026-11-10'), calendarOffer: true });
  t.after(srv.close);
  const before = snapshotDocs(db);
  for (const uid of ['tb1', 'mb1', 'nobody']) {
    await request(srv.port, PAY_STATUS_PATH, { body: { offer: true }, headers: asUid(uid) });
    await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'month' }, headers: { ...asUid(uid) } }).catch(() => undefined);
  }
  // mb1's month order above is accepted (creates ONE payOrders doc); nothing else may differ.
  const afterKeys = [...db.docs.keys()];
  const newKeys = afterKeys.filter((k) => !JSON.parse(before).some(([bk]) => bk === k));
  assert.ok(newKeys.every((k) => k.startsWith('payOrders/order_T')), `unexpected new documents: ${newKeys}`);
  for (const [k, data, version] of JSON.parse(before)) {
    assert.equal(db.docs.get(k).version, version, `${k} was rewritten`);
  }
  // Source-level: the only code that WRITES subscriptions/{uid} is still grantPass (no migration, no backfill).
  const paymentsSrc = fs.readFileSync(PAYMENTS_CJS, 'utf8');
  assert.ok(!/collection\(SUBSCRIPTIONS_COLLECTION\)[^;]*\.(set|update)\(/.test(paymentsSrc), 'payments.cjs writes a subscription');
  const parentSrc = fs.readFileSync(path.join(__dirname, 'parentPay.cjs'), 'utf8');
  assert.ok(!/collection\(SUBSCRIPTIONS_COLLECTION\)[^;]*\.(set|update)\(/.test(parentSrc), 'parentPay.cjs writes a subscription');
});

/* ══════════════════════════════════════════════════════════════════════════
   GST-EXCL-1 — every paid product is priced "+ 18% GST" from 00:00 IST 7 Nov 2026 (server clock, at ORDER time)
   ══════════════════════════════════════════════════════════════════════════ */
const GST_CUT = Date.parse('2026-11-07T00:00:00+05:30');

test('GST-EXCL-1 · the shared rule: totals = round(base x 1.18), from the cut-off only, mirrored by the constant', () => {
  assert.equal(pricing.GST_EXCLUSIVE_FROM_MS, GST_CUT);
  assert.equal(pricing.GST_RATE_PERCENT, 18);
  const want = { 49: 58, 99: 117, 199: 235, 299: 353, 1917: 2262, 2499: 2949 };
  for (const [base, total] of Object.entries(want)) {
    assert.equal(pricing.priceWithGst(Number(base), GST_CUT), total, `${base} at the cut-off`);
    assert.equal(pricing.priceWithGst(Number(base), GST_CUT - 1), Number(base), `${base} one ms before`);
    const c = pricing.chargeFor(Number(base), GST_CUT);
    assert.equal(c.baseInr + c.gstInr, c.totalInr);
  }
  assert.equal(pricing.gstBreakdownFor(1917, GST_CUT), '₹1,917 + ₹345 GST (18%) = ₹2,262');
  assert.equal(pricing.gstBreakdownFor(1917, GST_CUT - 1), null);
  assert.equal(pricing.displayPlusGst(49, GST_CUT), '₹49 + GST');
  assert.equal(pricing.displayPlusGst(49, GST_CUT - 1), '₹49');
});

test('GST-EXCL-1 · Board Pass: an order before the cut-off is byte-identical (1917, no GST fields); at/after it Razorpay is asked for 2262 and the order stores { baseInr, gstInr, totalInr, gstRate }', async (t) => {
  let clock = GST_CUT - 1;
  const srv = await startRoutes({ now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const before = await createOrder(srv, 'u_pre', 'till_boards');
  assert.equal(before.amountPaise, 191700);
  const storedBefore = srv.db.read(`payOrders/${before.orderId}`);
  for (const k of ['baseInr', 'gstInr', 'totalInr', 'gstRate']) assert.equal(k in storedBefore, false, `${k} on a pre-cut-off order`);
  assert.deepEqual(quotePass({}, 'till_boards', GST_CUT - 1), { pricePaidInr: 1917, amountPaise: 191700, offerKey: 'founding' });
  clock = GST_CUT;
  assert.equal('gst' in before, false, 'a pre-cut-off order response is byte-identical');
  const after = await createOrder(srv, 'u_post', 'till_boards');
  assert.equal(after.amountPaise, 226200);
  // Review G2: the response carries the server breakup so the browser can confirm a price it did not show.
  assert.deepEqual(after.gst, { baseInr: 1917, gstInr: 345, totalInr: 2262 });
  const sent = srv.rzp.calls.filter((c) => c.method === 'POST' && c.url.endsWith('/v1/orders')).pop();
  assert.equal(sent.body.amount, 226200, 'Razorpay is asked for the total');
  const stored = srv.db.read(`payOrders/${after.orderId}`);
  assert.equal(stored.amountPaise, 226200);
  assert.deepEqual([stored.baseInr, stored.gstInr, stored.totalInr, stored.gstRate], [1917, 345, 2262, 0.18]);
});

test('GST-EXCL-1 · an order created BEFORE the cut-off and verified AFTER it keeps its amount (1917) and grants exactly as before; a new order after it grants on 2262', async (t) => {
  let clock = GST_CUT - 60_000;
  const srv = await startRoutes({ now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const old = await createOrder(srv, 'u1', 'till_boards');
  assert.equal(old.amountPaise, 191700);
  clock = GST_CUT + 60_000;
  const p = srv.rzp.pay(old.orderId);
  const r = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: old.orderId, paymentId: p.id, signature: checkoutSig(old.orderId, p.id) }, headers: asUid('u1') });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(srv.db.read('subscriptions/u1').pricePaidInr, 1917, 'the older order is honoured at its own amount');
  assert.equal(srv.db.read(`payOrders/${old.orderId}`).amountPaise, 191700);
  // A brand-new order after the cut-off: the total, verified and granted (the grant records what was charged).
  const fresh = await createOrder(srv, 'u2', 'till_boards');
  assert.equal(fresh.amountPaise, 226200);
  const p2 = srv.rzp.pay(fresh.orderId);
  const r2 = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: fresh.orderId, paymentId: p2.id, signature: checkoutSig(fresh.orderId, p2.id) }, headers: asUid('u2') });
  assert.equal(r2.status, 200, JSON.stringify(r2.json));
  const sub = srv.db.read('subscriptions/u2');
  assert.equal(sub.tier, 'premium');
  assert.equal(sub.pricePaidInr, 2262);
  assert.equal(ms(sub.passEnd), ms(srv.db.read('subscriptions/u1').passEnd), 'the pass itself (end date) is unchanged by GST');
  // A payment of the OLD amount against the new order is still refused (Z4).
  const fresh2 = await createOrder(srv, 'u3', 'till_boards');
  const short = srv.rzp.pay(fresh2.orderId, { amount: 191700 });
  const r3 = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: fresh2.orderId, paymentId: short.id, signature: checkoutSig(fresh2.orderId, short.id) }, headers: asUid('u3') });
  assert.equal(r3.status, 400);
  assert.equal(r3.json.reason, 'amount_mismatch');
});

test('GST-EXCL-1 · webhook: a captured payment of a post-cut-off order (2262) grants; the order amount is the check', async (t) => {
  const srv = await startRoutes({ now: () => GST_CUT + DAY, calendarOffer: true });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'till_boards');
  const p = srv.rzp.pay(orderId);
  const raw = webhookBody({ ...p });
  const r = await sendWebhook(srv, raw);
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
  assert.equal(srv.db.read('subscriptions/u1').pricePaidInr, 2262);
});

test('GST-EXCL-1 · top-ups follow the same rule: 49 -> 58 and 149 -> 176 after the cut-off; the credit bought is unchanged', async (t) => {
  const db = memoryFirestore({
    'subscriptions/u1': { tier: 'premium', plan: 'month', premiumSince: new Date(GST_CUT - DAY).toISOString(), passEnd: new Date(GST_CUT + 10 * DAY).toISOString() },
  });
  const srv = await startRoutes({ env: ENV_TOPUP, db, now: () => GST_CUT + DAY });
  t.after(srv.close);
  const a = await payTopup(srv, 'topup_49');
  assert.equal(a.r.status, 200, JSON.stringify(a.r.json));
  assert.equal(srv.db.read(`payOrders/${a.orderId}`).amountPaise, 5800);
  assert.equal(srv.db.read(`payOrders/${a.orderId}`).baseInr, 49);
  assert.equal(srv.db.read('usageCredits/u1').balanceMicroInr, 35 * MICRO);
  // Review G5: the grant record carries base, GST and the total charged, like the order.
  const g = srv.db.read(`usageCredits/u1/grants/${a.p.id}`);
  assert.deepEqual([g.priceInr, g.baseInr, g.gstInr, g.totalInr], [49, 49, 9, 58]);
  assert.equal(pricing.priceWithGst(149, GST_CUT), 176);
});

/* ══════════════════════════════════════════════════════════════════════════
   MONEY-DUPGUARD-1 (owner 2-3 Nov: "There are no refunds") - the server refuses a pass order from an account whose
   pass ALREADY runs to the boards. Same rule as guest / parent pay (parentPay.cjs coveredTillBoards). Everything a
   covered account could not buy before is still sold to everyone else.
   ══════════════════════════════════════════════════════════════════════════ */

const DG_NOW = istNoon('2026-11-10'); // predicted board day 2027-02-17 (end of IST day = BOARD_END)
const dgPayOrders = (db) => [...db.docs.keys()].filter((k) => k.startsWith('payOrders/'));

test('DUPGUARD · a Board Pass holder: till_boards AND month orders are refused 409 already_covered; Razorpay never called, nothing written, telemetry', async (t) => {
  for (const passType of ['till_boards', 'month']) {
    const db = memoryFirestore(tillBoardsBuyerSeed());
    const srv = await startRoutes({ db, now: () => DG_NOW, calendarOffer: true });
    t.after(srv.close);
    const before = snapshotDocs(db);
    const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType }, headers: asUid('tb1') });
    assert.equal(r.status, 409, `${passType}: ${JSON.stringify(r.json)}`);
    assert.equal(r.json.ok, false);
    assert.equal(r.json.error, 'already_covered');
    assert.equal(typeof r.json.message, 'string');
    assert.ok(r.json.message.length > 0 && r.json.message.length < 120);
    assert.equal(srv.rzp.calls.length, 0, `${passType}: Razorpay was called`);
    assert.equal(snapshotDocs(db), before, `${passType}: a refused order wrote something`);
    assert.ok(srv.events.includes('payments.order.pass_already_covered'), `${passType}: no telemetry`);
    assert.ok(!srv.events.includes('payments.order.created'));
  }
});

test('DUPGUARD · covered past the boards (an admin extension to April) is refused too; a body claim cannot open it', async (t) => {
  const seed = tillBoardsBuyerSeed();
  seed['subscriptions/tb1'] = { ...seed['subscriptions/tb1'], passEnd: new Date(Date.parse('2027-04-30T23:59:59+05:30')) };
  const srv = await startRoutes({ db: memoryFirestore(seed), now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  const r = await request(srv.port, PAY_ORDER_PATH, {
    body: { passType: 'till_boards', covered: false, passEnd: '2026-01-01', amount: 1 },
    headers: asUid('tb1'),
  });
  assert.equal(r.status, 409);
  assert.equal(r.json.error, 'already_covered');
  assert.equal(srv.rzp.calls.length, 0);
});

test('DUPGUARD · boundary: a pass whose end is AT the validity end (28 Feb 2027 end of day IST) is covered (409); 1 ms earlier is not (order made)', async (t) => {
  const { coveredTillBoards } = require('./parentPay.cjs');
  // A MONTH pass has no read-time raise, so its stored end is the boundary itself (a till_boards pass of the 2026-27 session reads to VALIDITY_END).
  for (const [endMs, covered] of [[VALIDITY_END, true], [VALIDITY_END - 1, false]]) {
    const stored = { tier: 'premium', plan: 'pass_month', passType: 'month', passEnd: new Date(endMs) };
    assert.equal(coveredTillBoards(stored, DG_NOW), covered, 'the shared helper disagrees with this test');
    const srv = await startRoutes({ db: memoryFirestore({ 'subscriptions/b1': stored }), now: () => DG_NOW, calendarOffer: true });
    t.after(srv.close);
    const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'till_boards' }, headers: asUid('b1') });
    assert.equal(r.status, covered ? 409 : 200, `${new Date(endMs).toISOString()}: ${JSON.stringify(r.json)}`);
    assert.equal(dgPayOrders(srv.db).length, covered ? 0 : 1);
  }
});

test('VALIDITY-FEB27 · an EXISTING Board Pass stored to 17 Feb 2027 is covered to 28 Feb (read-time); a LATER stored end is never shortened; a pass of a past session is not resurrected', () => {
  const { coveredTillBoards } = require('./parentPay.cjs');
  const till = (endMs) => ({ tier: 'premium', plan: 'pass_till_boards', passType: 'till_boards', passEnd: new Date(endMs) });
  assert.equal(coveredTillBoards(till(BOARD_END), DG_NOW), true, 'stored 17 Feb reads as 28 Feb: covered, nothing more to buy');
  assert.equal(coveredTillBoards(till(Date.parse('2027-04-30T23:59:59+05:30')), DG_NOW), true, 'a later admin extension is covered and untouched');
  assert.equal(coveredTillBoards(till(Date.parse('2026-02-17T23:59:59+05:30')), DG_NOW), false, 'last session pass already ended: not covered (not resurrected)');
  // After the validity end the pass has expired: not covered, offered again.
  assert.equal(coveredTillBoards(till(BOARD_END), VALIDITY_END + 1), false);
});

test('DUPGUARD · a MONTH-pass holder still gets the Board Pass UPGRADE order, at the server upgrade price (owner 7 Nov)', async (t) => {
  const db = memoryFirestore(monthBuyerSeed());
  const srv = await startRoutes({ db, now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  const stored = db.read('subscriptions/mb1');
  const expected = quotePass(stored, 'till_boards', DG_NOW).amountPaise;
  const out = await createOrder(srv, 'mb1', 'till_boards');
  assert.equal(out.amountPaise, expected);
  assert.equal(out.amountPaise, 226200);
  assert.ok(!srv.events.includes('payments.order.pass_already_covered'));
  // ...and the upgrade, once paid, is granted (to the boards).
  const p = srv.rzp.pay(out.orderId);
  const v = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId: out.orderId, paymentId: p.id, signature: checkoutSig(out.orderId, p.id) }, headers: asUid('mb1') });
  assert.equal(v.status, 200, JSON.stringify(v.json));
  assert.equal(ms(db.read('subscriptions/mb1').passEnd), VALIDITY_END);
  // Now covered: a further Board Pass order is refused.
  const again = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'till_boards' }, headers: asUid('mb1') });
  assert.equal(again.status, 409);
  assert.equal(again.json.error, 'already_covered');
});

test('DUPGUARD · no subscription / trial / Basic / expired pass (last year\'s Board Pass, an expired month) still get a Board Pass order', async (t) => {
  const cases = {
    nosub: null,
    trial: { tier: 'trial', trialStartDate: new Date(DG_NOW - DAY) },
    basic: { tier: 'free', plan: 'free' },
    expiredBoards: { tier: 'premium', plan: 'pass_till_boards', passType: 'till_boards', passEnd: new Date(Date.parse('2026-03-15T23:59:59+05:30')) },
    expiredMonth: { tier: 'premium', plan: 'pass_month', passType: 'month', passEnd: new Date(DG_NOW - DAY) },
  };
  const seed = {};
  for (const [uid, sub] of Object.entries(cases)) if (sub) seed[`subscriptions/${uid}`] = sub;
  const srv = await startRoutes({ db: memoryFirestore(seed), now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  for (const uid of Object.keys(cases)) {
    const out = await createOrder(srv, uid, 'till_boards');
    assert.equal(out.amountPaise, 226200, uid);
  }
  assert.ok(!srv.events.includes('payments.order.pass_already_covered'));
});

test('DUPGUARD · a covered holder can still buy a TOP-UP (premium only) - top-ups are unchanged', async (t) => {
  // ISO strings: entitlement.cjs reads a Firestore Timestamp (toDate) or a string, not the harness's plain Date.
  const seed = tillBoardsBuyerSeed();
  seed['subscriptions/tb1'] = { ...seed['subscriptions/tb1'], passStart: new Date(istNoon('2026-09-27')).toISOString(), passEnd: new Date(BOARD_END).toISOString() };
  const db = memoryFirestore(seed);
  const srv = await startRoutes({ env: ENV_TOPUP, db, now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  const out = await createOrder(srv, 'tb1', 'topup_49');
  assert.ok(out.amountPaise > 0);
  assert.ok(!srv.events.includes('payments.order.pass_already_covered'));
});

test('DUPGUARD · a covered holder can still buy a PDF PACK - packs are unchanged (no subscription read on the pack path)', async (t) => {
  const db = memoryFirestore(tillBoardsBuyerSeed());
  const srv = await startRoutes({ env: { ...ENV_ON, PACKS_ENABLED: '1' }, db, now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  const out = await createOrder(srv, 'tb1', 'pack_chapter', { packTarget: 'triangles' });
  assert.ok(out.amountPaise > 0);
  assert.ok(!srv.events.includes('payments.order.pass_already_covered'));
});

test('DUPGUARD · the subscription read FAILS -> 500, no Razorpay order (fail CLOSED: never a possible duplicate)', async (t) => {
  for (const passType of ['till_boards', 'month']) {
    const db = memoryFirestore(tillBoardsBuyerSeed());
    const realCollection = db.collection;
    db.collection = (name) => {
      const c = realCollection(name);
      if (name === 'subscriptions') return { ...c, doc: () => ({ get: async () => { throw new Error('firestore down'); } }) };
      return c;
    };
    const srv = await startRoutes({ db, now: () => DG_NOW, calendarOffer: true });
    t.after(srv.close);
    const r = await request(srv.port, PAY_ORDER_PATH, { body: { passType }, headers: asUid('tb1') });
    assert.equal(r.status, 500, passType);
    assert.equal(srv.rzp.calls.length, 0, `${passType}: Razorpay was called after a failed read`);
    assert.equal(dgPayOrders(db).length, 1, 'only the seeded paid order exists');
  }
});

test('DUPGUARD · STATIC: the order route uses parentPay\'s coveredTillBoards (one rule), never a copy', () => {
  const src = fs.readFileSync(PAYMENTS_CJS, 'utf8');
  assert.match(src, /require\('\.\/parentPay\.cjs'\)\.coveredTillBoards\(/);
  assert.ok(!/predictBoardDateIso|endOfIstDayMs/.test(src), 'payments.cjs re-derives the board day itself');
});

/* ── MONEY-DUPGUARD-1 §2.4 · the caller's open unpaid pass order is handed back, not duplicated ─────────────── */

const orderPosts = (srv) => srv.rzp.calls.filter((c) => c.method === 'POST' && c.url.endsWith('/v1/orders')).length;
const verifyAs = (srv, uid, orderId, paymentId) =>
  request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId, signature: checkoutSig(orderId, paymentId) }, headers: asUid(uid) });

test('REUSE · THE RACE: two tabs ask before either pays -> ONE Razorpay order; paying it grants once; a third ask after the grant is refused', async (t) => {
  const db = memoryFirestore();
  const srv = await startRoutes({ db, now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  const a = await createOrder(srv, 'r1', 'till_boards');
  const b = await createOrder(srv, 'r1', 'till_boards'); // the second tab
  assert.equal(b.orderId, a.orderId, 'a second order was created');
  // META-IC-1: the handed-back order says so (`reused: true`), so the browser sends no second InitiateCheckout for it.
  assert.equal(b.reused, true);
  assert.equal(a.reused, undefined);
  assert.deepEqual({ ...b, reused: undefined }, { ...a, reused: undefined }, 'the second tab gets the same order, amount and breakup');
  assert.equal(orderPosts(srv), 1);
  assert.equal(dgPayOrders(db).length, 1);
  assert.ok(srv.events.includes('payments.order.reused'));
  // Both tabs now hold ONE order; Razorpay binds a single successful payment to it.
  const p = srv.rzp.pay(a.orderId);
  const va = await verifyAs(srv, 'r1', a.orderId, p.id);
  const vb = await verifyAs(srv, 'r1', b.orderId, p.id);
  assert.equal(va.status, 200);
  assert.equal(va.json.replayed, false);
  assert.equal(vb.status, 200);
  assert.equal(vb.json.replayed, true, 'the second tab re-granted');
  assert.equal([...db.docs.keys()].filter((k) => k.startsWith('subscriptions/r1/payments/')).length, 1, 'more than one payment recorded');
  const c = await request(srv.port, PAY_ORDER_PATH, { body: { passType: 'till_boards' }, headers: asUid('r1') });
  assert.equal(c.status, 409);
  assert.equal(c.json.error, 'already_covered');
});

test('REUSE · month orders are reused the same way (before the retirement instant)', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const a = await createOrder(srv, 'u1', 'month');
  const b = await createOrder(srv, 'u1', 'month');
  assert.equal(b.orderId, a.orderId);
  assert.equal(orderPosts(srv), 1);
});

test('REUSE · different terms make a FRESH order: another pass type, another GST state, another PIN, another student', async (t) => {
  const srv = await startRoutes({ now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  const base = await createOrder(srv, 'u1', 'till_boards', { gstBuyer: { stateCode: '29', pin: '560001' } });
  const same = await createOrder(srv, 'u1', 'till_boards', { gstBuyer: { stateCode: '29', pin: '560001' } });
  assert.equal(same.orderId, base.orderId, 'identical GST buyer -> reused');
  const ids = new Set([base.orderId]);
  for (const [uid, extra] of [
    ['u1', {}], // no GST buyer
    ['u1', { gstBuyer: { stateCode: '27', pin: '400001' } }], // another state
    ['u1', { gstBuyer: { stateCode: '29', pin: '560002' } }], // another PIN
    ['u2', { gstBuyer: { stateCode: '29', pin: '560001' } }], // another student
  ]) {
    const o = await createOrder(srv, uid, 'till_boards', extra);
    assert.ok(!ids.has(o.orderId), `${uid} ${JSON.stringify(extra)} reused an order with other terms`);
    ids.add(o.orderId);
  }
  assert.equal(orderPosts(srv), 5);
});

test('REUSE · a price change between the two asks (the 7 Nov GST cut-off; PRICE-HOLD-1 retired the 1 Dec price change) makes a fresh order at the NEW amount', async (t) => {
  let clock = Date.parse('2026-11-06T23:55:00+05:30');
  const srv = await startRoutes({ now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const a = await createOrder(srv, 'u1', 'till_boards');
  clock = Date.parse('2026-11-07T00:05:00+05:30'); // 10 minutes later, inside the window
  const b = await createOrder(srv, 'u1', 'till_boards');
  assert.notEqual(b.orderId, a.orderId);
  assert.notEqual(b.amountPaise, a.amountPaise);
  assert.equal(b.amountPaise, quotePass({}, 'till_boards', clock).amountPaise);
});

test('REUSE · a pack credit that appears between the two asks changes the amount -> a fresh, credited order', async (t) => {
  // 4 Nov: before the pack-terms cut-off (5 Nov 00:00 IST), when a pack still earned a Board Pass credit.
  const clock = istNoon('2026-11-04');
  const db = memoryFirestore();
  const srv = await startRoutes({ db, now: () => clock, calendarOffer: true });
  t.after(srv.close);
  const a = await createOrder(srv, 'u1', 'till_boards');
  db.docs.set('packEntitlements/u1/packs/pack_chapter:triangles', {
    data: { packId: 'pack_chapter:triangles', sku: 'pack_chapter', target: 'triangles', pricePaidInr: 49, paidAt: clock - 1000, orderId: 'o_seed', paymentRef: 'p_seed', creditedToPass: false },
    version: 1,
  });
  const b = await createOrder(srv, 'u1', 'till_boards');
  assert.equal(b.amountPaise, a.amountPaise - 4900, 'the pack credit was not applied');
  assert.notEqual(b.orderId, a.orderId, 'a credited quote reused the uncredited order');
  assert.equal(srv.db.read(`payOrders/${b.orderId}`).packCreditInr, 49);
  // ...and a third identical ask now reuses the CREDITED order.
  const c = await createOrder(srv, 'u1', 'till_boards');
  assert.equal(c.orderId, b.orderId);
});

test('REUSE · the window: 29 minutes later -> reused; 31 minutes later -> a fresh order', async (t) => {
  for (const [mins, reused] of [[29, true], [31, false]]) {
    let clock = DG_NOW;
    const srv = await startRoutes({ now: () => clock, calendarOffer: true });
    t.after(srv.close);
    const a = await createOrder(srv, 'u1', 'till_boards');
    clock = DG_NOW + mins * 60 * 1000;
    const b = await createOrder(srv, 'u1', 'till_boards');
    assert.equal(b.orderId === a.orderId, reused, `${mins} min`);
  }
});

test('REUSE · Razorpay decides: attempted with only a FAILED payment -> reused; an AUTHORIZED or CAPTURED payment on it -> never reused (fresh order)', async (t) => {
  for (const [status, reused] of [['failed', true], ['authorized', false], ['captured', false]]) {
    const srv = await startRoutes({ now: () => DG_NOW, calendarOffer: true });
    t.after(srv.close);
    const a = await createOrder(srv, 'u1', 'till_boards');
    srv.rzp.pay(a.orderId, { id: `pay_${status}`, status });
    const b = await createOrder(srv, 'u1', 'till_boards');
    assert.equal(b.orderId === a.orderId, reused, status);
    if (!reused) assert.ok(srv.events.includes('payments.order.reuse_not_open'), status);
  }
});

test('REUSE · our record must still be `created`: a paid / claimed / erased order is never handed back', async (t) => {
  for (const status of ['paid', 'claimed', 'paid_unclaimed']) {
    const db = memoryFirestore();
    const srv = await startRoutes({ db, now: () => DG_NOW, calendarOffer: true });
    t.after(srv.close);
    const a = await createOrder(srv, 'u1', 'till_boards');
    db.docs.get(`payOrders/${a.orderId}`).data.status = status;
    const b = await createOrder(srv, 'u1', 'till_boards');
    assert.notEqual(b.orderId, a.orderId, status);
  }
});

test('REUSE · a failed read never blocks the student: Firestore query throws / Razorpay order read fails or answers oddly -> a fresh order, counted', async (t) => {
  // (1) the open-order query throws
  {
    const db = memoryFirestore();
    const srv = await startRoutes({ db, now: () => DG_NOW, calendarOffer: true });
    t.after(srv.close);
    const a = await createOrder(srv, 'u1', 'till_boards');
    const real = db.collection;
    db.collection = (name) => (name === 'payOrders' ? { ...real(name), where: () => { throw new Error('firestore down'); } } : real(name));
    const b = await createOrder(srv, 'u1', 'till_boards');
    assert.notEqual(b.orderId, a.orderId);
    assert.ok(srv.events.includes('payments.order.reuse_read_failed'));
  }
  // (2) Razorpay's order read throws, (3) answers 5xx, (4) answers a mismatching amount
  for (const mode of ['throw', '500', 'amount']) {
    const rzp = fakeRazorpay();
    const inner = rzp.fetchImpl;
    rzp.fetchImpl = async (url, init = {}) => {
      if ((init.method || 'GET') === 'GET' && /\/v1\/orders\/[^/]+$/.test(new URL(url).pathname)) {
        if (mode === 'throw') throw new Error('ETIMEDOUT');
        if (mode === '500') return { ok: false, status: 500, json: async () => ({}) };
        const r = await inner(url, init);
        const j = await r.json();
        return { ok: true, status: 200, json: async () => ({ ...j, amount: j.amount + 100 }) };
      }
      return inner(url, init);
    };
    const srv = await startRoutes({ rzp, now: () => DG_NOW, calendarOffer: true });
    t.after(srv.close);
    const a = await createOrder(srv, 'u1', 'till_boards');
    const b = await createOrder(srv, 'u1', 'till_boards');
    assert.notEqual(b.orderId, a.orderId, mode);
    assert.equal(b.amountPaise, a.amountPaise, mode);
    assert.ok(srv.events.includes(mode === 'throw' ? 'payments.order.reuse_read_failed' : 'payments.order.reuse_not_open'), mode);
  }
});

test('REUSE · packs and top-ups are never reused (their own rules are unchanged)', async (t) => {
  const srv = await startRoutes({ env: { ...ENV_ON, PACKS_ENABLED: '1' }, now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  const a = await createOrder(srv, 'u1', 'pack_chapter', { packTarget: 'triangles' });
  const b = await createOrder(srv, 'u1', 'pack_chapter', { packTarget: 'triangles' });
  assert.notEqual(b.orderId, a.orderId);
  assert.ok(!srv.events.includes('payments.order.reused'));
});

test('REUSE · review F1: a PARENT pay-link order (stored under the child uid, payer parent) or a GUEST order is never handed to the student; the parent link is unaffected', async (t) => {
  const { createParentPayRoutes, PARENT_LINK_PATH, PARENT_ORDER_PATH } = require('./parentPay.cjs');
  const env = { ...ENV_ON, PARENT_PAY_ENABLED: '1' };
  const db = memoryFirestore({
    // A guest / pay-for-someone order shape (guestPay.cjs): never the student's own checkout either.
    'payOrders/order_guest1': { uid: 'child1', payer: 'guest', guestPhone: '+919800000001', passType: 'till_boards', amountPaise: 226200, offerKey: 'founding', baseInr: 1917, gstInr: 345, totalInr: 2262, gstRate: 0.18, status: 'created', createdAt: new Date(DG_NOW - 60 * 1000) },
  });
  const rzp = fakeRazorpay();
  // The guest order exists, open, at Razorpay too - so ONLY the payer marker can keep it from being reused.
  rzp.orders.set('order_guest1', { id: 'order_guest1', entity: 'order', amount: 226200, currency: 'INR', notes: { payer: 'guest' }, status: 'created' });
  const { sendJson } = createHttpUtils('*');
  const events = [];
  const deps = {
    sendJson, adminFirestore: db, telemetry: { increment: (e) => events.push(e) }, env, fetchImpl: rzp.fetchImpl, now: () => DG_NOW,
    verifiedCaller: { async resolveVerifiedUid(req) { const h = String(req.headers.authorization || ''); return h.startsWith('Bearer uid:') ? h.slice(11) : ''; } },
  };
  const parent = createParentPayRoutes({ ...deps, getDisplayName: async () => 'Aarav Sharma' });
  const pay = createPaymentRoutes(deps);
  const table = { [PARENT_LINK_PATH]: parent.handleMintLink, [PARENT_ORDER_PATH]: parent.handleOrder, [PAY_ORDER_PATH]: pay.handleOrder };
  const server = http.createServer((req, res) => {
    const h = req.method === 'POST' ? table[String(req.url).split('?')[0]] : null;
    if (!h) return sendJson(res, 404, { error: 'Not Found' });
    return Promise.resolve(h(req, res)).catch((e) => sendJson(res, 500, { error: e.message }));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => new Promise((r) => server.close(r)));
  const { port } = server.address();

  const link = await request(port, PARENT_LINK_PATH, { headers: asUid('child1') });
  assert.equal(link.status, 200, link.text);
  const po = await request(port, PARENT_ORDER_PATH, { body: { token: link.json.token, passType: 'till_boards' } });
  assert.equal(po.status, 200, po.text);
  const parentDoc = db.read(`payOrders/${po.json.orderId}`);
  assert.equal(parentDoc.uid, 'child1');
  assert.equal(parentDoc.payer, 'parent');
  const parentBefore = JSON.stringify(parentDoc);

  // The child (signed in) asks for the same Board Pass: a FRESH order of their own - never the parent's or the guest's.
  const own = await request(port, PAY_ORDER_PATH, { body: { passType: 'till_boards' }, headers: asUid('child1') });
  assert.equal(own.status, 200, own.text);
  assert.notEqual(own.json.orderId, po.json.orderId, 'the parent\'s link order was handed to the student');
  assert.notEqual(own.json.orderId, 'order_guest1', 'a guest order was handed to the student');
  assert.equal(db.read(`payOrders/${own.json.orderId}`).payer, undefined);
  assert.ok(!events.includes('payments.order.reused'));
  // ...and the student's own open order IS reused on a second ask.
  const again = await request(port, PAY_ORDER_PATH, { body: { passType: 'till_boards' }, headers: asUid('child1') });
  assert.equal(again.json.orderId, own.json.orderId);
  // The parent link is unaffected: its order is byte-identical and it can still order.
  assert.equal(JSON.stringify(db.read(`payOrders/${po.json.orderId}`)), parentBefore);
  const po2 = await request(port, PARENT_ORDER_PATH, { body: { token: link.json.token, passType: 'till_boards' } });
  assert.equal(po2.status, 200, po2.text);
  assert.equal(db.read(`payOrders/${po2.json.orderId}`).payer, 'parent');
});

test('CAPTURE · review F3: a 2nd AUTHORIZED payment on an order already PAID by another payment is NOT captured and NOT granted (verify and status)', async (t) => {
  const db = memoryFirestore();
  const srv = await startRoutes({ db, now: () => DG_NOW, calendarOffer: true });
  t.after(srv.close);
  const o = await createOrder(srv, 'r2', 'till_boards');
  const first = srv.rzp.pay(o.orderId, { id: 'pay_first' });
  assert.equal((await verifyAs(srv, 'r2', o.orderId, first.id)).status, 200);
  assert.equal(db.read(`payOrders/${o.orderId}`).status, 'paid');
  // P7: a late second authorisation on the same (already paid) order.
  const late = srv.rzp.pay(o.orderId, { id: 'pay_late', status: 'authorized' });
  const captures = () => srv.rzp.calls.filter((c) => c.url.endsWith('/capture')).length;
  const v = await verifyAs(srv, 'r2', o.orderId, late.id);
  assert.equal(v.status, 400, v.text);
  assert.equal(v.json.reason, 'order_already_paid');
  assert.equal(captures(), 0, 'the late authorisation was captured');
  assert.equal(srv.rzp.payments.get('pay_late').status, 'authorized', 'left uncaptured (Razorpay refunds it)');
  assert.equal([...db.docs.keys()].filter((k) => k.startsWith('subscriptions/r2/payments/')).length, 1, 'granted twice');
  assert.ok(srv.events.includes('payments.verify.late_auth_not_captured'));
  // The status reconcile never captures it either (a paid order answers from our record).
  const st = await request(srv.port, PAY_STATUS_PATH, { body: { orderId: o.orderId }, headers: asUid('r2') });
  assert.equal(st.status, 200);
  assert.equal(st.json.state, 'paid');
  assert.equal(captures(), 0);
  // ...while the FIRST (genuine) authorized-then-captured path is unchanged elsewhere (Z4 · an AUTHORIZED payment is captured).
});

/* ── WHATSAPP-OPTIN-1: the signed-in order stores `waOptIn` ONLY for a valid number AND an explicit tick ──
 * MUTATIONS: M1 payments.cjs spreads the opt-in without the `consent === true` check -> "unticked" red;
 *            M2 payments.cjs stores the raw typed number -> "valid + ticked" red;
 *            M3 payments.cjs drops the spread -> "valid + ticked" red.
 */
test('WA-OPTIN · a valid number + tick is stored on the order (normalised, exact label/version, consentAt = now); a pack order too', async (t) => {
  const srv = await startRoutes({ env: { ...ENV_ON, PACKS_ENABLED: '1' } });
  t.after(srv.close);
  const out = await createOrder(srv, 'u1', 'till_boards', { waOptIn: { phone: '98765 43948', consent: true } });
  const stored = srv.db.read(`payOrders/${out.orderId}`);
  assert.deepEqual(stored.waOptIn, { phone: '+919876543948', consentText: 'Send me updates on WhatsApp', consentVersion: 'wa-optin-v1', consentAt: NOW, source: 'checkout' });
  const pack = await createOrder(srv, 'u2', 'pack_cbq', { packTarget: 'maths', waOptIn: { phone: '+919876543210', consent: true } });
  assert.equal(srv.db.read(`payOrders/${pack.orderId}`).waOptIn.phone, '+919876543210');
});

test('WA-OPTIN · unticked / invalid / malformed -> nothing stored and the order is still created (200, same keys as before)', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  let uid = 0;
  for (const waOptIn of [{ phone: '9876543948' }, { phone: '9876543948', consent: false }, { phone: '12345', consent: true }, { consent: true }, 'x', null, []]) {
    uid += 1;
    const out = await createOrder(srv, `w${uid}`, 'month', { waOptIn });
    const stored = srv.db.read(`payOrders/${out.orderId}`);
    assert.equal(stored.waOptIn, undefined, JSON.stringify(waOptIn));
    assert.deepEqual(Object.keys(stored).sort(), ['amountPaise', 'createdAt', 'offerKey', 'passType', 'status', 'uid']);
  }
});

test('WA-OPTIN · the number is not sent to Razorpay (no notes) and never logged', async (t) => {
  const seen = [];
  const orig = { log: console.log, error: console.error, warn: console.warn };
  for (const k of Object.keys(orig)) console[k] = (...a) => seen.push(a.map(String).join(' '));
  const srv = await startRoutes();
  t.after(srv.close);
  try {
    await createOrder(srv, 'u1', 'till_boards', { waOptIn: { phone: '9876543948', consent: true } });
  } finally {
    Object.assign(console, orig);
  }
  const sent = srv.rzp.calls.find((c) => c.method === 'POST' && c.url.endsWith('/v1/orders'));
  assert.equal(JSON.stringify(sent.body).includes('9876543948'), false);
  assert.equal(seen.some((l) => l.includes('9876543948')), false);
});

test('WA-OPTIN · signed-in order: an attacker-supplied consentText / version / source / consentAt is ignored; the stored text is the server constant', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const out = await createOrder(srv, 'u9', 'till_boards', { waOptIn: { phone: '9876543210', consent: true, consentText: 'I agree to anything', consentVersion: 'evil', source: 'admin', consentAt: 1 } });
  const w = srv.db.read(`payOrders/${out.orderId}`).waOptIn;
  assert.equal(w.consentText, 'Send me updates on WhatsApp');
  assert.equal(w.consentVersion, 'wa-optin-v1');
  assert.equal(w.source, 'checkout');
  assert.equal(w.consentAt, NOW);
});

/* ── ORDER-SOURCE-1: the order stores a WHITELISTED, sanitised `source` (never a click-id value / email / phone / URL) ──
 * MUTATIONS: M1 orderSource.cjs keeps unknown keys -> "drops unknown keys" red; M2 keeps a click-id string -> "click ids" red;
 *            M3 payments.cjs drops the spread -> "stores it" red; M4 ignores ORDER_SOURCE_DISABLED -> "kill switch" red.
 */
const { sanitiseOrderSource, orderSourceField, MAX_LEN: SOURCE_MAX } = require('../services/orderSource.cjs');

test('ORDER-SOURCE · sanitiser: drops unknown keys, caps length, rejects click-id values / URLs / emails / phones', () => {
  const out = sanitiseOrderSource({
    ref: 'WWW.Google.com',
    utm_source: ' google ',
    utm_medium: 'cpc',
    utm_campaign: 'PDF_Packs',
    utm_content: 'x'.repeat(500),
    landing: '/packs',
    gclid: 'EAIaIQobChMI-REAL-CLICK-ID',
    fbclid: true,
    gbraid: 'abc',
    uid: 'u1',
    email: 'a@b.com',
    nested: { a: 1 },
  });
  assert.deepEqual(out, { ref: 'www.google.com', utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'PDF_Packs', utm_content: 'x'.repeat(SOURCE_MAX), landing: '/packs', fbclid: true });
  assert.equal(JSON.stringify(out).includes('REAL-CLICK-ID'), false);
  const bad = sanitiseOrderSource({ utm_source: 'a@b.com', utm_medium: 'https://x.com/?a=1', utm_campaign: '9876543948', landing: '/p?gclid=1', ref: 'x.com/path' });
  assert.deepEqual(bad, {});
  for (const junk of [null, undefined, 'x', 5, [], [{ utm_source: 'g' }], {}]) assert.deepEqual(sanitiseOrderSource(junk), {});
  // a protocol-relative landing is never kept
  assert.deepEqual(sanitiseOrderSource({ landing: '//evil.example/x' }), {});
  // SOURCE-3: utm_term (the Google Ads keyword) is kept: spaces allowed and collapsed, capped at 100, same charset otherwise
  assert.deepEqual(sanitiseOrderSource({ utm_term: '  class 10   question bank ' }), { utm_term: 'class 10 question bank' });
  assert.equal(sanitiseOrderSource({ utm_term: 'a '.repeat(80) }).utm_term.length <= SOURCE_MAX, true);
  assert.equal(sanitiseOrderSource({ utm_term: 'a'.repeat(300) }).utm_term, 'a'.repeat(SOURCE_MAX));
  for (const junk of ['shoes?x=1', 'a@b.com', 'https://x.com', 'call 9876543210', 'x<y', '', '   ', 5, { a: 1 }]) assert.deepEqual(sanitiseOrderSource({ utm_term: junk }), {}, String(junk));
  // a space is allowed in utm_term ONLY
  assert.deepEqual(sanitiseOrderSource({ utm_campaign: 'a b' }), {});
  assert.deepEqual(sanitiseOrderSource({ landing: '/' }), { landing: '/' });
});

test('INAPP-GAP-1 · sanitiser keeps ua / hop only as exact enum members', () => {
  assert.deepEqual(sanitiseOrderSource({ ua: 'inapp_facebook', hop: 'stuck' }), { ua: 'inapp_facebook', hop: 'stuck' });
  for (const ua of ['inapp_instagram', 'inapp_youtube', 'android_webview', 'ios_webview', 'chrome_android', 'desktop', 'other']) assert.deepEqual(sanitiseOrderSource({ ua }), { ua });
  for (const hop of ['none', 'hopped', 'bypass']) assert.deepEqual(sanitiseOrderSource({ hop }), { hop });
  for (const junk of ['Mozilla/5.0 (Linux; Android 13; wv) FBAV/1', 'Desktop', 'inapp_facebook ', 5, true, null, ['desktop'], { a: 1 }, '']) {
    assert.deepEqual(sanitiseOrderSource({ ua: junk, hop: junk }), {}, String(junk));
  }
});

test('ORDER-SOURCE · a valid source is stored on the order (pass and pack); absent / invalid -> no field, doc keys identical to before', async (t) => {
  const srv = await startRoutes({ env: { ...ENV_ON, PACKS_ENABLED: '1' } });
  t.after(srv.close);
  const out = await createOrder(srv, 'u1', 'till_boards', { source: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'PDF_Packs', landing: '/packs', gclid: 'SECRET', fbclid: true, junk: 1 } });
  assert.deepEqual(srv.db.read(`payOrders/${out.orderId}`).source, { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'PDF_Packs', landing: '/packs', fbclid: true });
  const pack = await createOrder(srv, 'u2', 'pack_cbq', { packTarget: 'maths', source: { ref: 'youtube.com' } });
  assert.deepEqual(srv.db.read(`payOrders/${pack.orderId}`).source, { ref: 'youtube.com' });
  let uid = 0;
  for (const source of [undefined, null, 'x', [], {}, { gclid: 'only-a-value' }, { utm_source: 'a@b.com' }]) {
    uid += 1;
    const o = await createOrder(srv, `s${uid}`, 'month', source === undefined ? {} : { source });
    const stored = srv.db.read(`payOrders/${o.orderId}`);
    assert.equal(stored.source, undefined);
    assert.deepEqual(Object.keys(stored).sort(), ['amountPaise', 'createdAt', 'offerKey', 'passType', 'status', 'uid']);
  }
});

test('ORDER-SOURCE · kill switch ORDER_SOURCE_DISABLED=1: never stored, the order is still created', async (t) => {
  assert.deepEqual(orderSourceField({ source: { utm_source: 'google' } }, { ORDER_SOURCE_DISABLED: '1' }), {});
  assert.deepEqual(orderSourceField({ source: { utm_source: 'google' } }, {}), { source: { utm_source: 'google' } });
  const srv = await startRoutes({ env: { ...ENV_ON, ORDER_SOURCE_DISABLED: '1' } });
  t.after(srv.close);
  const out = await createOrder(srv, 'u1', 'till_boards', { source: { utm_source: 'google' } });
  assert.ok(out.orderId);
  assert.equal(srv.db.read(`payOrders/${out.orderId}`).source, undefined);
});

/* ── PAY-WEBHOOK-REJECT-LOG-1 · a rejected webhook says WHY in the server log (ids only, no PII) ── */
test('Z5 · reject log: amount_mismatch webhook -> one warn line with reason + order id + amounts, still 400; bad_signature -> no ids; no PII shape', async (t) => {
  const warns = [];
  t.mock.method(console, 'warn', (...args) => warns.push(args.join(' ')));
  const srv = await startRoutes();
  t.after(srv.close);
  const { orderId } = await createOrder(srv);
  const p = srv.rzp.pay(orderId, { amount: 100 });
  const raw = webhookBody(p);
  const r = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': hmac(WEBHOOK_SECRET, raw) } });
  assert.equal(r.status, 400);
  assert.deepEqual(r.json, { ok: false, error: 'payment_rejected', reason: 'amount_mismatch' });
  const mism = warns.filter((l) => l.includes('reason=amount_mismatch'));
  assert.equal(mism.length, 1, warns.join('\n'));
  assert.ok(mism[0].startsWith('[pay/webhook] rejected '));
  assert.ok(mism[0].includes(`order=${orderId}`));
  assert.ok(mism[0].includes(`pay=${p.id}`));
  assert.ok(mism[0].includes('event=payment.captured'));
  assert.ok(mism[0].includes('status=created'));
  assert.ok(/expected=\d+ got=100\b/.test(mism[0]), mism[0]);

  warns.length = 0;
  const bad = await request(srv.port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': hmac('wrong', raw) } });
  assert.equal(bad.status, 400);
  assert.equal(bad.json.reason, 'bad_signature');
  assert.equal(warns.length, 1, warns.join('\n'));
  // WEBHOOK-DIAG-1: ids parsed from the body + byte facts, never the body itself.
  assert.ok(warns[0].startsWith(`[pay/webhook] rejected reason=bad_signature event=payment.captured order=${orderId} pay=${p.id} status=- `), warns[0]);
  assert.ok(warns[0].includes(` bytes=${Buffer.byteLength(raw)} cl=${Buffer.byteLength(raw)} `), warns[0]);
  assert.ok(/ nonascii=\d+ enc=- te=- sigLen=64 evid=- via=direct$/.test(warns[0]), warns[0]);

  const all = [...warns, ...mism];
  for (const line of all) {
    assert.ok(!line.includes('@'), `email-like text in: ${line}`);
    assert.ok(!/\d{10}/.test(line.replace(/\b(order|pay)_[A-Za-z0-9]+/g, '')), `10-digit number in: ${line}`);
  }
});

/* ══════════════════════════════════════════════════════════════════════════
   WEBHOOK-SIG-1 — webhooks whose JSON has non-ASCII text, signed over an escaped copy
   (variants a / b / c2; the lossy latin1 truncation is deliberately NOT accepted)
   ══════════════════════════════════════════════════════════════════════════ */

const esc = (text, upper) =>
  text.replace(/[^\x00-\x7f]/g, (ch) => {
    const h = ch.charCodeAt(0).toString(16).padStart(4, '0');
    return `\\u${upper ? h.toUpperCase() : h}`;
  });
const sigPost = (port, raw, sig) => request(port, PAY_WEBHOOK_PATH, { raw, headers: { 'X-Razorpay-Signature': sig } });

const NA_BODY = '{"entity":"event","event":"payment.authorized","payload":{"payment":{"entity":{"id":"pay_X1","order_id":"order_X1","error_description":"Amount ₹599 — declined 😀"}}},"created_at":1}';
const ASCII_BODY = '{"entity":"event","event":"payment.other","payload":{}}';

async function withWarn(fn) {
  const lines = [];
  const orig = console.warn;
  console.warn = (...a) => lines.push(a.join(' '));
  try { await fn(lines); } finally { console.warn = orig; }
  return lines;
}

test('SIG-1 · body signed over its lowercase \\uXXXX-escaped form is accepted via variant a', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const lines = await withWarn(async () => {
    const r = await sigPost(srv.port, NA_BODY, hmac(WEBHOOK_SECRET, esc(NA_BODY, false)));
    assert.equal(r.status, 200, r.text);
  });
  assert.ok(srv.events.includes('payments.webhook.sig_variant.a'));
  const w = lines.filter((l) => l.includes('sig variant='));
  assert.equal(w.length, 1);
  assert.match(w[0], /sig variant=a event=payment\.authorized order=order_X1 pay=pay_X1/);
  assert.ok(!w[0].includes('declined') && !w[0].includes(WEBHOOK_SECRET));
});

test('SIG-1 · body signed over the UPPERCASE-hex escaped form is accepted via variant b', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  await withWarn(async () => {
    const r = await sigPost(srv.port, NA_BODY, hmac(WEBHOOK_SECRET, esc(NA_BODY, true)));
    assert.equal(r.status, 200, r.text);
  });
  assert.ok(srv.events.includes('payments.webhook.sig_variant.b'));
  assert.ok(!srv.events.includes('payments.webhook.sig_variant.a'));
});

test('SIG-1 · double-encoded (latin1-read) text is accepted via c2', () => {
  const raw = Buffer.from(NA_BODY, 'utf8');
  const c2 = hmac(WEBHOOK_SECRET, Buffer.from(raw.toString('latin1'), 'utf8'));
  assert.equal(matchWebhookSignature({ rawBody: raw, signature: c2, webhookSecret: WEBHOOK_SECRET }), 'c2');
});

test('SIG-1 · a body altered with U+0122 in place of structural quotes is REJECTED (no lossy latin1 variant)', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const X = Buffer.from(NA_BODY, 'utf8');
  const sigX = hmac(WEBHOOK_SECRET, X); // Razorpay's genuine signature over X
  // Y: X read as latin1, with some structural quotes swapped for U+0122 (low byte 0x22 = '"'), sent as UTF-8.
  const Y = X.toString('latin1').replace(/"(event|payload)"/g, '\u0122$1\u0122');
  assert.notEqual(Y, X.toString('latin1'));
  const yBuf = Buffer.from(Y, 'utf8');
  assert.equal(matchWebhookSignature({ rawBody: yBuf, signature: sigX, webhookSecret: WEBHOOK_SECRET }), null);
  await withWarn(async () => {
    const r = await sigPost(srv.port, Y, sigX);
    assert.equal(r.status, 400);
    assert.equal(r.json.reason, 'bad_signature');
  });
  assert.ok(!srv.events.some((e) => e.includes('sig_variant')));
});

test('SIG-1 · raw-signed non-ASCII body is accepted with NO variant event or log (old path untouched)', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const lines = await withWarn(async () => {
    const r = await sigPost(srv.port, NA_BODY, hmac(WEBHOOK_SECRET, Buffer.from(NA_BODY, 'utf8')));
    assert.equal(r.status, 200, r.text);
  });
  assert.ok(!srv.events.some((e) => e.includes('sig_variant')));
  assert.equal(lines.filter((l) => l.includes('sig variant=')).length, 0);
  assert.equal(matchWebhookSignature({ rawBody: Buffer.from(NA_BODY), signature: hmac(WEBHOOK_SECRET, Buffer.from(NA_BODY)), webhookSecret: WEBHOOK_SECRET }), 'raw');
});

test('SIG-1 · a wrong secret is rejected for every variant', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const forms = [Buffer.from(NA_BODY), Buffer.from(esc(NA_BODY, false)), Buffer.from(esc(NA_BODY, true)), Buffer.from(NA_BODY, 'utf8').toString('latin1')]; // (last = c2 form)
  await withWarn(async () => {
    for (const f of forms) {
      const r = await sigPost(srv.port, NA_BODY, hmac('wrong_secret', f));
      assert.equal(r.status, 400);
      assert.equal(r.json.reason, 'bad_signature');
    }
  });
  assert.ok(!srv.events.some((e) => e.includes('sig_variant')));
});

test('SIG-1 · an ASCII-only body with a bad signature is rejected over HTTP and never tries variants', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  await withWarn(async () => {
    const bad = await sigPost(srv.port, ASCII_BODY, hmac(WEBHOOK_SECRET, 'x'));
    assert.equal(bad.status, 400);
    assert.equal(bad.json.reason, 'bad_signature');
    const good = await sigPost(srv.port, ASCII_BODY, hmac(WEBHOOK_SECRET, ASCII_BODY));
    assert.equal(good.status, 200);
  });
  assert.ok(!srv.events.some((e) => e.includes('sig_variant')));
  const raw = Buffer.from(ASCII_BODY);
  assert.equal(matchWebhookSignature({ rawBody: raw, signature: hmac(WEBHOOK_SECRET, 'x'), webhookSecret: WEBHOOK_SECRET }), null);
  assert.equal(isWebhookSignatureValid({ rawBody: raw, signature: hmac(WEBHOOK_SECRET, raw), webhookSecret: WEBHOOK_SECRET }), true);
});

test('SIG-1 · WEBHOOK_SIG_VARIANTS_DISABLED=1 -> escaped-signed body is rejected', async (t) => {
  const srv = await startRoutes({ env: { ...ENV_ON, WEBHOOK_SIG_VARIANTS_DISABLED: '1' } });
  t.after(srv.close);
  await withWarn(async () => {
    const r = await sigPost(srv.port, NA_BODY, hmac(WEBHOOK_SECRET, esc(NA_BODY, false)));
    assert.equal(r.status, 400);
    assert.equal(r.json.reason, 'bad_signature');
    // raw-signed still fine with the switch on
    const ok = await sigPost(srv.port, NA_BODY, hmac(WEBHOOK_SECRET, Buffer.from(NA_BODY)));
    assert.equal(ok.status, 200);
  });
});

test('SIG-1 · failure diag carries naPaths + cps and no string values', async (t) => {
  const srv = await startRoutes();
  t.after(srv.close);
  const lines = await withWarn(async () => {
    const r = await sigPost(srv.port, NA_BODY, hmac('wrong_secret', NA_BODY));
    assert.equal(r.status, 400);
  });
  const l = lines.find((x) => x.includes('rejected reason=bad_signature'));
  assert.ok(l, lines.join('\n'));
  assert.match(l, /naPaths=payload\.payment\.entity\.error_description/);
  assert.match(l, /cps=U\+20B9,U\+2014,U\+1F600/);
  assert.ok(!l.includes('declined') && !l.includes('Amount'));
});


/* ══════════════════════════════════════════════════════════════════════════
   SERVER-EVENTS-1 - Meta CAPI + GA4 MP from the verified-paid points (never into the payment path)
   ══════════════════════════════════════════════════════════════════════════ */

const SE_ENV = { META_CAPI_ACCESS_TOKEN: 'tok_test', GA4_API_SECRET: 'ga_secret_test', META_TEST_EVENT_CODE: 'TEST123' };
function seFetch({ throws = false } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(init.body) });
    if (throws) throw new Error('network down');
    return { ok: true, status: 200 };
  };
  return { calls, fetchImpl };
}
const settle = () => new Promise((r) => setTimeout(r, 60));

test('SERVER-EVENTS-1 · verify then webhook for ONE order -> exactly ONE Purchase (event_id = order id) and ONE GA4 purchase', async (t) => {
  const f = seFetch();
  const db = memoryFirestore();
  const serverEvents = createServerEvents({ firestore: db, env: SE_ENV, fetchImpl: f.fetchImpl, now: () => NOW });
  const srv = await startRoutes({ db, serverEvents });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'till_boards', { adSignals: { fbp: 'fb.1.1700000000000.123456789', ga: 'GA1.1.111.222', url: 'https://www.lazytopper.com/pricing?utm=x' } });
  const p = srv.rzp.pay(orderId);
  p.email = 'Buyer@Example.com ';
  p.contact = '+91 98765 43210';
  const v = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(v.status, 200);
  await sendWebhook(srv, webhookBody(p));
  await request(srv.port, PAY_STATUS_PATH, { body: { orderId }, headers: asUid('u1') });
  await settle();
  const meta = f.calls.filter((c) => c.url.includes('graph.facebook.com'));
  const ga = f.calls.filter((c) => c.url.includes('google-analytics.com'));
  assert.equal(meta.length, 1, 'Meta must fire once per order');
  assert.equal(ga.length, 1, 'GA4 must fire once per order');
  const ev = meta[0].body.data[0];
  assert.equal(ev.event_name, 'Purchase');
  assert.equal(ev.event_id, orderId);
  assert.equal(ev.action_source, 'website');
  assert.equal(ev.event_source_url, 'https://www.lazytopper.com/pricing');
  assert.equal(ev.custom_data.currency, 'INR');
  assert.equal(ev.custom_data.value, srv.db.read(`payOrders/${orderId}`).amountPaise / 100);
  assert.equal(ev.user_data.em[0], crypto.createHash('sha256').update('buyer@example.com').digest('hex'));
  assert.equal(ev.user_data.ph[0], crypto.createHash('sha256').update('919876543210').digest('hex'));
  assert.equal(ev.user_data.fbp, 'fb.1.1700000000000.123456789');
  assert.ok(ev.user_data.client_ip_address && ev.user_data.external_id[0]);
  assert.equal(meta[0].body.test_event_code, 'TEST123');
  assert.ok(!JSON.stringify(meta[0].body).includes('buyer@example.com'), 'raw email leaked');
  const g = ga[0].body;
  assert.equal(g.client_id, '111.222');
  assert.equal(g.events[0].name, 'purchase');
  assert.equal(g.events[0].params.transaction_id, orderId);
  assert.equal(g.events[0].params.currency, 'INR');
  const marker = srv.db.read(`payOrders/${orderId}`).serverEvents;
  assert.equal(marker.meta.state, 'sent');
  assert.equal(marker.ga4.state, 'sent');
});

test('SERVER-EVENTS-1 · the network THROWING never reaches the payment: verify still 200, Premium granted, order paid', async (t) => {
  const f = seFetch({ throws: true });
  const db = memoryFirestore();
  const serverEvents = createServerEvents({ firestore: db, env: SE_ENV, fetchImpl: f.fetchImpl, now: () => NOW });
  const srv = await startRoutes({ db, serverEvents });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'month');
  const p = srv.rzp.pay(orderId);
  const v = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(v.status, 200, JSON.stringify(v.json));
  assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
  assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'paid');
  await settle();
  assert.ok(f.calls.length >= 2, 'a retry was attempted');
  assert.equal(srv.db.read(`payOrders/${orderId}`).serverEvents.meta.state, 'failed', 'a failed send is marked so a later call can retry');
});

test('SERVER-EVENTS-1 · a service whose methods THROW SYNCHRONOUSLY or reject cannot break verify, webhook or order creation', async (t) => {
  const boom = () => { throw new Error('sync boom'); };
  const serverEvents = { signalsField: boom, orderPaid: boom, orderCreated: () => Promise.reject(new Error('rejected')) };
  const srv = await startRoutes({ serverEvents });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'month');
  const p = srv.rzp.pay(orderId);
  const v = await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  assert.equal(v.status, 200);
  assert.equal((await sendWebhook(srv, webhookBody(p))).status, 200);
  assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
});

test('SERVER-EVENTS-1 · no env -> silent no-op: no fetch, no adSignals, no marker, the order doc is byte-identical', async (t) => {
  const f = seFetch();
  const db = memoryFirestore();
  const serverEvents = createServerEvents({ firestore: db, env: {}, fetchImpl: f.fetchImpl, now: () => NOW });
  assert.equal(serverEvents.metaOn, false);
  assert.equal(serverEvents.ga4On, false);
  const srv = await startRoutes({ db, serverEvents });
  t.after(srv.close);
  const { orderId } = await createOrder(srv, 'u1', 'month', { adSignals: { fbp: 'fb.1.1700000000000.1234567' } });
  const p = srv.rzp.pay(orderId);
  await request(srv.port, PAY_VERIFY_PATH, { body: { orderId, paymentId: p.id, signature: checkoutSig(orderId, p.id) }, headers: asUid('u1') });
  await settle();
  assert.equal(f.calls.length, 0);
  const o = srv.db.read(`payOrders/${orderId}`);
  assert.equal(o.adSignals, undefined);
  assert.equal(o.serverEvents, undefined);
  assert.equal(o.status, 'paid');
});

test('SERVER-EVENTS-1 · SERVER_EVENTS_DISABLED=1 is a kill switch even with every secret set', async (t) => {
  const f = seFetch();
  const serverEvents = createServerEvents({ firestore: memoryFirestore(), env: { ...SE_ENV, SERVER_EVENTS_DISABLED: '1' }, fetchImpl: f.fetchImpl });
  assert.equal(serverEvents.metaOn, false);
  assert.equal(serverEvents.ga4On, false);
  await serverEvents.orderPaid({ orderId: 'order_X', payment: {} });
  assert.equal(f.calls.length, 0);
});


/* ── SERVER-EVENTS-1 · the service contract (pure helpers, payload shape, once-per-order, no-op, never throws) ── */
{
  const se = require('../services/serverEvents.cjs');

  const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
  const NOW = Date.parse('2026-11-18T10:00:00Z');

  function fakeDb(seed = {}) {
    const docs = new Map(Object.entries(seed).map(([k, v]) => [k, { ...v }]));
    const ref = (key) => ({ key });
    return {
      docs,
      collection: (c) => ({ doc: (id) => ref(`${c}/${id}`) }),
      async runTransaction(fn) {
        const pending = [];
        const out = await fn({
          async get(r) { const d = docs.get(r.key); return { exists: !!d, data: () => (d ? { ...d } : undefined) }; },
          set(r, data, opts) { pending.push([r.key, data, opts]); },
        });
        for (const [k, d, o] of pending) docs.set(k, { ...(o && o.merge ? docs.get(k) || {} : {}), ...d });
        return out;
      },
    };
  }
  function fakeFetch({ status = 200, throws = false } = {}) {
    const calls = [];
    return { calls, fetchImpl: async (url, init) => { calls.push({ url: String(url), body: JSON.parse(init.body) }); if (throws) throw new Error('down'); return { ok: status < 400, status }; } };
  }
  const ENV = { META_CAPI_ACCESS_TOKEN: 'tok', GA4_API_SECRET: 'sec' };
  const order = (extra = {}) => ({ uid: 'u1', passType: 'till_boards', amountPaise: 117882, status: 'paid', ...extra });

  test('hashing: email trimmed + lowercased then SHA-256; junk -> null', () => {
    assert.equal(se.hashEmail('  Foo.Bar@Example.COM '), sha('foo.bar@example.com'));
    assert.equal(se.hashEmail('not-an-email'), null);
    assert.equal(se.hashEmail(''), null);
    assert.equal(se.hashEmail(undefined), null);
  });

  test('hashing: phone -> digits with country code 91, then SHA-256', () => {
    const want = sha('919876543210');
    for (const v of ['9876543210', '+91 98765 43210', '09876543210', '91-9876543210', '(+91) 9876543210']) assert.equal(se.hashPhone(v), want, v);
    assert.equal(se.normalisePhone('+1 415 555 2671'), '14155552671');
    assert.equal(se.hashPhone('12345'), null);
    assert.equal(se.hashPhone(''), null);
  });

  test('hashing: the external id is a hash, never the raw uid', () => {
    assert.equal(se.hashExternalId('abc'), sha('abc'));
    assert.equal(se.hashExternalId(''), null);
  });

  test('GA4 session id: parsed from GS1 / GS2 cookies, sent as session_id + engagement_time_msec; malformed or missing -> omitted', () => {
    assert.equal(se.gaSessionIdFrom('GS1.1.1700000001.5.1.1700000002.0.0.0'), '1700000001');
    assert.equal(se.gaSessionIdFrom('GS2.1.s1700000001$o2$g1$t1700000002$j0$l0$h0'), '1700000001');
    assert.equal(se.gaSessionIdFrom('garbage'), '');
    assert.equal(se.signalsFromCookieHeader('_ga_1T8Q12H4RQ=GS1.1.1700000001.5.1').gaSessionId, '1700000001');
    assert.equal(se.adSignalsField({ adSignals: { gas: 'GS2.1.s1700000001$o1' } }, { headers: {}, socket: {} }, {}).adSignals.gaSessionId, '1700000001');
    assert.equal(se.adSignalsField({ adSignals: { gas: 'bad' } }, { headers: {}, socket: {} }, {}).adSignals, undefined);
    const o = { passType: 'till_boards', amountPaise: 100 };
    const withS = se.buildGa4Purchase({ orderId: 'o', order: o, signals: { gaClientId: '1.2', gaSessionId: '1700000001' } });
    assert.equal(withS.events[0].params.session_id, '1700000001');
    assert.equal(withS.events[0].params.engagement_time_msec, 1);
    const without = se.buildGa4Purchase({ orderId: 'o', order: o, signals: { gaClientId: '1.2' } });
    assert.equal('session_id' in without.events[0].params, false);
    assert.equal('engagement_time_msec' in without.events[0].params, false);
  });

  test('cookie header -> only well-formed _fbp / _fbc / _ga', () => {
    const s = se.signalsFromCookieHeader('a=1; _fbp=fb.1.1700000000000.12345678; _fbc=fb.1.1700000000000.AbC-_9; _ga=GA1.1.555.666; other=x');
    assert.deepEqual(s, { fbp: 'fb.1.1700000000000.12345678', fbc: 'fb.1.1700000000000.AbC-_9', gaClientId: '555.666' });
    assert.deepEqual(se.signalsFromCookieHeader('_fbp=evil<script>; _ga=nope'), {});
    assert.deepEqual(se.signalsFromCookieHeader(undefined), {});
  });

  test('adSignalsField: validates, strips the query string, takes IP / UA from the REQUEST, body wins over cookie', () => {
    const req = { headers: { 'x-forwarded-for': '203.0.113.7, 10.0.0.1', 'user-agent': 'UA/1', cookie: '_fbp=fb.1.1700000000000.99999999; _ga=GA1.1.1.2' }, socket: { remoteAddress: '10.0.0.1' } };
    const out = se.adSignalsField({ adSignals: { fbp: 'fb.1.1700000000000.11111111', ga: 'GA1.1.7.8', url: 'https://www.lazytopper.com/packs?gclid=SECRET#x', attemptId: 'lt_abcdef123456', evil: 'x' } }, req, {});
    assert.deepEqual(out, { adSignals: { fbp: 'fb.1.1700000000000.11111111', gaClientId: '7.8', url: 'https://www.lazytopper.com/packs', attemptId: 'lt_abcdef123456', ua: 'UA/1', ip: '203.0.113.7' } });
    const bad = se.adSignalsField({ adSignals: { fbp: '<x>', ga: 'zz', url: 'https://evil.example/x', attemptId: 'a b' } }, { headers: {}, socket: {} }, {});
    assert.deepEqual(bad, {});
    assert.deepEqual(se.adSignalsField({}, req, { SERVER_EVENTS_DISABLED: '1' }), {});
  });

  test('payload shape: Purchase (pass)', async () => {
    const f = fakeFetch();
    const db = fakeDb({ 'payOrders/o1': order({ adSignals: { fbp: 'fb.1.1700000000000.12345678', ip: '203.0.113.7', ua: 'UA/1', url: 'https://www.lazytopper.com/pricing' } }) });
    const s = se.createServerEvents({ firestore: db, env: { ...ENV, META_PIXEL_ID: '999' }, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.orderPaid({ orderId: 'o1', payment: { email: 'A@b.co', contact: '9876543210' } });
    const m = f.calls.find((c) => c.url.includes('graph.facebook.com'));
    assert.match(m.url, /\/v21\.0\/999\/events$/);
    assert.ok(!m.url.includes('tok'), 'the token must not be in the URL');
    assert.equal(m.body.access_token, 'tok');
    const ev = m.body.data[0];
    assert.deepEqual(Object.keys(ev).sort(), ['action_source', 'custom_data', 'event_id', 'event_name', 'event_source_url', 'event_time', 'user_data']);
    assert.equal(ev.event_name, 'Purchase');
    assert.equal(ev.event_id, 'o1');
    assert.equal(ev.event_time, Math.floor(NOW / 1000));
    assert.equal(ev.action_source, 'website');
    assert.deepEqual(Object.keys(ev.user_data).sort(), ['client_ip_address', 'client_user_agent', 'em', 'external_id', 'fbp', 'ph']);
    assert.deepEqual(ev.custom_data, { currency: 'INR', value: 1178.82 });
    const g = f.calls.find((c) => c.url.includes('google-analytics.com'));
    assert.match(g.url, /measurement_id=G-1T8Q12H4RQ&api_secret=sec$/);
    assert.equal(g.body.events[0].params.value, 1178.82);
    assert.equal(g.body.events[0].params.items[0].item_id, 'till_boards');
    assert.match(g.body.client_id, /^\d+\.\d+$/, 'no GA cookie -> a stable synthetic id');
  });

  test('META-PURCHASE-UNIFY-1 · payload shape: a pack is the STANDARD Meta Purchase with the sku as its product, never PackPurchase', async () => {
    const f = fakeFetch();
    const db = fakeDb({ 'payOrders/o2': order({ passType: 'pack_chapter', amountPaise: 5782 }) });
    const s = se.createServerEvents({ firestore: db, env: ENV, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.orderPaid({ orderId: 'o2', payment: {} });
    const metas = f.calls.filter((c) => c.url.includes('graph.facebook.com'));
    assert.equal(metas.length, 1, 'exactly one Meta event for the order');
    const ev = metas[0].body.data[0];
    assert.equal(ev.event_name, 'Purchase');
    assert.equal(ev.event_id, 'o2');
    assert.deepEqual(ev.custom_data, { currency: 'INR', value: 57.82, content_type: 'product', content_ids: ['pack_chapter'], content_name: 'pack_chapter', num_items: 1 });
  });

  test('META-PURCHASE-UNIFY-1 · every pack sku (incl. test_series, pack_cbq) -> ONE Purchase, event_id = order id, value = charged incl. GST; a second orderPaid adds nothing', async () => {
    const skus = ['pack_chapter', 'pack_mock', 'pack_subject', 'pack_bundle', 'pack_cbq', 'test_series'];
    const docs = {};
    skus.forEach((sku, i) => { docs[`payOrders/order_${sku}`] = order({ passType: sku, amountPaise: 117882 + i }); });
    const f = fakeFetch();
    const db = fakeDb(docs);
    const s = se.createServerEvents({ firestore: db, env: { META_CAPI_ACCESS_TOKEN: 'tok' }, fetchImpl: f.fetchImpl, now: () => NOW });
    for (const sku of skus) {
      await s.orderPaid({ orderId: `order_${sku}`, payment: {} });
      await s.orderPaid({ orderId: `order_${sku}`, payment: {} });
    }
    const evs = f.calls.filter((c) => c.url.includes('graph.facebook.com')).map((c) => c.body.data[0]);
    assert.equal(evs.length, skus.length, 'one event per order');
    skus.forEach((sku, i) => {
      assert.equal(evs[i].event_name, 'Purchase', sku);
      assert.equal(evs[i].event_id, `order_${sku}`);
      assert.deepEqual(evs[i].custom_data, { currency: 'INR', value: (117882 + i) / 100, content_type: 'product', content_ids: [sku], content_name: sku, num_items: 1 });
    });
    assert.ok(!evs.some((e) => e.event_name === 'PackPurchase'));
  });

  test('META-PURCHASE-UNIFY-1 · the pass is unchanged (Purchase, { currency, value } only); a top-up still sends nothing', async () => {
    const f = fakeFetch();
    const db = fakeDb({ 'payOrders/p1': order(), 'payOrders/t9': order({ passType: 'topup_49' }) });
    const s = se.createServerEvents({ firestore: db, env: { META_CAPI_ACCESS_TOKEN: 'tok' }, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.orderPaid({ orderId: 'p1', payment: {} });
    await s.orderPaid({ orderId: 't9', payment: {} });
    const evs = f.calls.filter((c) => c.url.includes('graph.facebook.com')).map((c) => c.body.data[0]);
    assert.equal(evs.length, 1);
    assert.equal(evs[0].event_name, 'Purchase');
    assert.deepEqual(evs[0].custom_data, { currency: 'INR', value: 1178.82 });
    assert.deepEqual(se.metaPaidEvent({ passType: 'month', amountPaise: 70682 }), { name: 'Purchase', customData: { currency: 'INR', value: 706.82 } });
  });

  test('META-PURCHASE-UNIFY-1 · kill switch META_PACK_AS_PURCHASE_DISABLED=1 -> today\'s PackPurchase { currency, value } for a pack; the pass stays Purchase', async () => {
    const f = fakeFetch();
    const db = fakeDb({ 'payOrders/k1': order({ passType: 'test_series', amountPaise: 117882 }), 'payOrders/k2': order() });
    const s = se.createServerEvents({ firestore: db, env: { META_CAPI_ACCESS_TOKEN: 'tok', META_PACK_AS_PURCHASE_DISABLED: '1' }, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.orderPaid({ orderId: 'k1', payment: {} });
    await s.orderPaid({ orderId: 'k2', payment: {} });
    const evs = f.calls.filter((c) => c.url.includes('graph.facebook.com')).map((c) => c.body.data[0]);
    assert.equal(evs.length, 2);
    assert.equal(evs[0].event_name, 'PackPurchase');
    assert.equal(evs[0].event_id, 'k1');
    assert.deepEqual(evs[0].custom_data, { currency: 'INR', value: 1178.82 });
    assert.equal(evs[1].event_name, 'Purchase');
    assert.deepEqual(se.metaPaidEvent({ passType: 'pack_cbq', amountPaise: 23482 }, false), { name: 'PackPurchase', customData: { currency: 'INR', value: 234.82 } });
  });

  test('META-PURCHASE-UNIFY-1 · browser and server name the pack sale the same: Purchase + the same id + the same custom_data keys (the browser side: packAnalytics.test.ts)', () => {
    const src = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'src', 'lib', 'packs', 'packAnalytics.ts'), 'utf8');
    for (const k of ['content_type: "product"', 'content_ids: [details.sku]', 'content_name: details.sku', 'num_items: 1', 'metaEventId: id']) assert.ok(src.includes(k), k);
    const ana = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'src', 'analytics', 'analytics.ts'), 'utf8');
    assert.match(ana, /pack_purchase: \["track", "Purchase"\]/);
    assert.match(ana, /VITE_META_PACK_AS_PURCHASE_DISABLED/);
    const ev = se.metaPaidEvent({ passType: 'pack_bundle', amountPaise: 35282 });
    assert.deepEqual(Object.keys(ev.customData).sort(), ['content_ids', 'content_name', 'content_type', 'currency', 'num_items', 'value']);
  });

  test('once per order: a second / concurrent orderPaid sends nothing more; a created or unknown order sends nothing', async () => {
    const f = fakeFetch();
    const db = fakeDb({ 'payOrders/o3': order(), 'payOrders/o4': order({ status: 'created' }) });
    const s = se.createServerEvents({ firestore: db, env: ENV, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.orderPaid({ orderId: 'o3', payment: {} });
    await s.orderPaid({ orderId: 'o3', payment: {} });
    await s.orderPaid({ orderId: 'o4', payment: {} });
    await s.orderPaid({ orderId: 'missing', payment: {} });
    assert.equal(f.calls.length, 2, 'one Meta + one GA4 for o3 only');
    assert.equal(db.docs.get('payOrders/o3').serverEvents.meta.state, 'sent');
  });

  test('a top-up order sends nothing; a failed send is marked failed and CAN be retried once the network is back', async () => {
    const f = fakeFetch();
    const db = fakeDb({ 'payOrders/t1': order({ passType: 'topup_49' }) });
    const s = se.createServerEvents({ firestore: db, env: ENV, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.orderPaid({ orderId: 't1', payment: {} });
    assert.equal(f.calls.length, 0);

    const bad = fakeFetch({ status: 500 });
    const db2 = fakeDb({ 'payOrders/o5': order() });
    const s2 = se.createServerEvents({ firestore: db2, env: ENV, fetchImpl: bad.fetchImpl, now: () => NOW });
    await s2.orderPaid({ orderId: 'o5', payment: {} });
    assert.equal(db2.docs.get('payOrders/o5').serverEvents.meta.state, 'failed');
    assert.equal(bad.calls.filter((c) => c.url.includes('graph.facebook.com')).length, 2, 'one retry, no more');
    const good = fakeFetch();
    const s3 = se.createServerEvents({ firestore: db2, env: ENV, fetchImpl: good.fetchImpl, now: () => NOW });
    await s3.orderPaid({ orderId: 'o5', payment: {} });
    assert.equal(db2.docs.get('payOrders/o5').serverEvents.meta.state, 'sent');
  });

  test('META-IC-1 InitiateCheckout: EVERY product, event_id = the browser attempt id; none without an attempt id; a pack carries content_ids, a pass money only; a top-up none', async () => {
    const f = fakeFetch();
    const s = se.createServerEvents({ firestore: fakeDb(), env: ENV, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.orderCreated({ orderId: 'o', passType: 'pack_mock', amountPaise: 11682, uid: 'u1', signals: { attemptId: 'lt_attempt_12345', ip: '203.0.113.7' } });
    await s.orderCreated({ orderId: 'o', passType: 'pack_mock', amountPaise: 11682, uid: 'u1', signals: { ip: '203.0.113.7' } });
    await s.orderCreated({ orderId: 'o2', passType: 'till_boards', amountPaise: 108300, uid: 'u1', signals: { attemptId: 'lt_attempt_pass_1' } });
    await s.orderCreated({ orderId: 'o3', passType: 'month', amountPaise: 59900, uid: null, signals: { attemptId: 'lt_attempt_month_1' } });
    await s.orderCreated({ orderId: 'o4', passType: 'test_series', amountPaise: 117882, uid: null, signals: { attemptId: 'lt_attempt_ts_1' } });
    await s.orderCreated({ orderId: 'o5', passType: 'topup_49', amountPaise: 4900, uid: 'u1', signals: { attemptId: 'lt_attempt_topup_1' } });
    assert.equal(f.calls.length, 4);
    const evs = f.calls.map((c) => c.body.data[0]);
    for (const ev of evs) assert.equal(ev.event_name, 'InitiateCheckout');
    assert.deepEqual(evs.map((e) => e.event_id), ['lt_attempt_12345', 'lt_attempt_pass_1', 'lt_attempt_month_1', 'lt_attempt_ts_1']);
    assert.deepEqual(evs[0].custom_data, { currency: 'INR', value: 116.82, content_ids: ['pack_mock'], content_type: 'product' });
    assert.deepEqual(evs[1].custom_data, { currency: 'INR', value: 1083 });
    assert.deepEqual(evs[2].custom_data, { currency: 'INR', value: 599 });
  });

  test('META-IC-1 kill switch: META_IC_SERVER_ALL_DISABLED=1 restores packs only', async () => {
    const f = fakeFetch();
    const s = se.createServerEvents({ firestore: fakeDb(), env: { ...ENV, META_IC_SERVER_ALL_DISABLED: '1' }, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.orderCreated({ orderId: 'o2', passType: 'till_boards', amountPaise: 108300, uid: 'u1', signals: { attemptId: 'lt_attempt_pass_1' } });
    await s.orderCreated({ orderId: 'o', passType: 'pack_mock', amountPaise: 11682, uid: 'u1', signals: { attemptId: 'lt_attempt_12345' } });
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0].body.data[0].custom_data.content_ids[0], 'pack_mock');
  });

  test('META-CAPI-EXCLUDE-1 · admin / META_CAPI_EXCLUDE_UIDS accounts send no Meta Purchase or InitiateCheckout; others, signed-out orders and GA4 are unchanged', async () => {
    const env = { META_CAPI_ACCESS_TOKEN: 'tok', GA4_API_SECRET: 'sec', ADMIN_FIREBASE_UIDS: 'adm1, adm2', META_CAPI_EXCLUDE_UIDS: 'tester9' };
    const docs = {
      'payOrders/o_adm': order({ uid: 'adm2', passType: 'pack_mock' }),
      'payOrders/o_tst': order({ uid: 'tester9', passType: 'test_series' }),
      'payOrders/o_ok': order({ uid: 'real1', passType: 'pack_mock' }),
      'payOrders/o_anon': order({ uid: null, passType: 'pack_mock' }),
    };
    const f = fakeFetch();
    const db1 = fakeDb(docs);
    const s = se.createServerEvents({ firestore: db1, env, fetchImpl: f.fetchImpl, now: () => NOW });
    for (const id of ['o_adm', 'o_tst', 'o_ok', 'o_anon']) await s.orderPaid({ orderId: id, payment: {} });
    const meta = f.calls.filter((c) => c.url.includes('graph.facebook.com')).map((c) => c.body.data[0].event_id);
    assert.deepEqual(meta.sort(), ['o_anon', 'o_ok']);
    assert.equal(db1.docs.get('payOrders/o_adm').serverEvents.meta.state, 'excluded', 'distinct marker, never retried');
    assert.equal(db1.docs.get('payOrders/o_ok').serverEvents.meta.state, 'sent');
    await s.orderPaid({ orderId: 'o_adm', payment: {} });
    assert.equal(f.calls.filter((c) => c.url.includes('graph.facebook.com')).length, 2, 'an excluded order is not retried');
    const ga = f.calls.filter((c) => !c.url.includes('graph.facebook.com')).map((c) => c.body.events[0].params.transaction_id);
    assert.deepEqual(ga.sort(), ['o_adm', 'o_anon', 'o_ok', 'o_tst'], 'GA4 still counts every order');
    const f2 = fakeFetch();
    const s2 = se.createServerEvents({ firestore: fakeDb(), env, fetchImpl: f2.fetchImpl, now: () => NOW });
    const sig = { attemptId: 'lt_attempt_12345', ip: '203.0.113.7' };
    await s2.orderCreated({ orderId: 'o', passType: 'pack_mock', amountPaise: 11682, uid: 'adm1', signals: sig });
    await s2.orderCreated({ orderId: 'o', passType: 'pack_mock', amountPaise: 11682, uid: 'tester9', signals: sig });
    assert.equal(f2.calls.length, 0, 'excluded uids send no InitiateCheckout');
    await s2.orderCreated({ orderId: 'o', passType: 'pack_mock', amountPaise: 11682, uid: 'real1', signals: sig });
    await s2.orderCreated({ orderId: 'o', passType: 'pack_mock', amountPaise: 11682, uid: null, signals: sig });
    assert.equal(f2.calls.length, 2);
  });

  test('CompleteRegistration: stable id from the uid hash, hashed email + phone, once per call', async () => {
    const f = fakeFetch();
    const s = se.createServerEvents({ firestore: fakeDb(), env: ENV, fetchImpl: f.fetchImpl, now: () => NOW });
    await s.registration({ uid: 'uid-1', email: 'N@x.io', phone: '+919876543210', signals: { ip: '203.0.113.7' } });
    const ev = f.calls[0].body.data[0];
    assert.equal(ev.event_name, 'CompleteRegistration');
    assert.equal(ev.event_id, `reg_${sha('uid-1').slice(0, 24)}`);
    assert.equal(ev.user_data.em[0], sha('n@x.io'));
    assert.equal(ev.user_data.ph[0], sha('919876543210'));
    assert.ok(!JSON.stringify(ev).includes('uid-1'), 'raw uid leaked');
  });

  test('no env -> no-op with the boot line OFF/OFF; with env -> ON/ON', async () => {
    const lines = [];
    const logger = { log: (l) => lines.push(l) };
    const f = fakeFetch();
    const off = se.createServerEvents({ firestore: fakeDb({ 'payOrders/o': order() }), env: {}, fetchImpl: f.fetchImpl, logger });
    off.bootLine();
    await off.orderPaid({ orderId: 'o', payment: {} });
    await off.registration({ uid: 'u' });
    assert.equal(f.calls.length, 0);
    assert.deepEqual(off.signalsField({}, { headers: {} }), {});
    const on = se.createServerEvents({ firestore: fakeDb(), env: ENV, fetchImpl: f.fetchImpl, logger });
    on.bootLine();
    assert.deepEqual(lines, ['[server-events] meta=OFF ga4=OFF', '[server-events] meta=ON ga4=ON']);
  });

  test('never throws: broken firestore, throwing fetch, and `fire` swallow sync + async errors', async () => {
    const s = se.createServerEvents({ firestore: { collection() { throw new Error('db'); }, runTransaction() { throw new Error('db'); } }, env: ENV, fetchImpl: async () => { throw new Error('x'); } });
    await assert.doesNotReject(s.orderPaid({ orderId: 'o', payment: {} }));
    await assert.doesNotReject(s.orderCreated({ orderId: 'o', passType: 'pack_mock', signals: { attemptId: 'lt_attempt_12345' } }));
    await assert.doesNotReject(s.registration({ uid: 'u' }));
    assert.doesNotThrow(() => se.fire(() => { throw new Error('sync'); }));
    assert.doesNotThrow(() => se.fire(() => Promise.reject(new Error('async'))));
    assert.deepEqual(se.signalsFor({ signalsField() { throw new Error('x'); } }, {}, {}), {});
    assert.deepEqual(se.signalsFor(undefined, {}, {}), {});
  });

}

/* ── LATE-AUTH-GUARD-1 v1.1 · never capture a payment authorised past Razorpay's window (payment age only) ───────────── */
{
  const lag = require('../services/lateAuthGuard.cjs');
  const MIN = 60 * 1000;
  const secs = (msValue) => Math.floor(msValue / 1000);
  const captureCalls = (srv) => srv.rzp.calls.filter((c) => c.url.endsWith('/capture'));
  async function lateSetup(t, { env = ENV_ON } = {}) {
    const clock = { t: NOW };
    const srv = await startRoutes({ env, now: () => clock.t });
    t.after(srv.close);
    const { orderId } = await createOrder(srv);
    return { srv, clock, orderId };
  }

  test('LATE-AUTH · a 20-minute-old REUSED order + a fresh payment authorised within seconds is captured and granted (order age plays no part)', async (t) => {
    const { srv, clock, orderId } = await lateSetup(t);
    clock.t = NOW + 20 * MIN;
    const again = await createOrder(srv);
    assert.equal(again.orderId, orderId, 'the open order was reused');
    const p = srv.rzp.pay(orderId, { status: 'authorized' });
    p.created_at = secs(clock.t - 5 * 1000);
    const r = await verifyAs(srv, 'u1', orderId, p.id);
    assert.equal(r.status, 200, r.text);
    assert.equal(captureCalls(srv).length, 1);
    assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
    assert.ok(srv.events.includes('payments.verify.observed.order_window'), 'the old order window is telemetry only');
  });

  test('LATE-AUTH · verify + status: a payment still authorised 13 min after it was created is NOT captured, reads PENDING, never granted', async (t) => {
    const { srv, clock, orderId } = await lateSetup(t);
    const p = srv.rzp.pay(orderId, { status: 'authorized' });
    p.created_at = secs(NOW);
    clock.t = NOW + 13 * MIN;
    const r = await verifyAs(srv, 'u1', orderId, p.id);
    assert.equal(r.status, 202, r.text);
    assert.deepEqual(r.json, { ok: false, state: 'pending', reason: 'awaiting_bank' });
    const st = await request(srv.port, PAY_STATUS_PATH, { body: { orderId }, headers: asUid('u1') });
    assert.equal(st.status, 200, st.text);
    assert.equal(st.json.state, 'pending');
    assert.equal(captureCalls(srv).length, 0, 'a late authorisation was captured by us');
    assert.equal(srv.rzp.payments.get(p.id).status, 'authorized', 'left uncaptured (Razorpay refunds it)');
    assert.equal(srv.db.read('subscriptions/u1'), undefined, 'granted');
    assert.equal(srv.db.read(`payOrders/${orderId}`).status, 'created');
    assert.ok(srv.events.includes('payments.verify.left_uncaptured'));
    assert.ok(srv.events.includes('payments.status.left_uncaptured'));
  });

  test('LATE-AUTH · a payment Razorpay already CAPTURED (13 min old) is granted exactly as today', async (t) => {
    const { srv, clock, orderId } = await lateSetup(t);
    const p = srv.rzp.pay(orderId);
    p.created_at = secs(NOW);
    clock.t = NOW + 13 * MIN;
    const r = await verifyAs(srv, 'u1', orderId, p.id);
    assert.equal(r.status, 200, r.text);
    assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
    assert.equal(captureCalls(srv).length, 0);
  });

  test('LATE-AUTH · kill switch LATE_AUTH_GUARD_DISABLED=1: a 13-min-old authorisation is captured and granted (exactly the old behaviour)', async (t) => {
    const { srv, clock, orderId } = await lateSetup(t, { env: { ...ENV_ON, LATE_AUTH_GUARD_DISABLED: '1' } });
    const p = srv.rzp.pay(orderId, { status: 'authorized' });
    p.created_at = secs(NOW);
    clock.t = NOW + 13 * MIN;
    const r = await verifyAs(srv, 'u1', orderId, p.id);
    assert.equal(r.status, 200, r.text);
    assert.equal(captureCalls(srv).length, 1);
    assert.equal(srv.db.read('subscriptions/u1').tier, 'premium');
    assert.ok(!srv.events.some((e) => e.includes('observed') || e.includes('left_uncaptured')));
  });

  test('LATE-AUTH · the decision: payment age only, 1-min skew margin under Razorpay\'s 12, unreadable time decides nothing, no PII in the log', () => {
    const o = 1_000_000_000_000;
    const quiet = { warn() {} };
    const d = (paymentCreatedMs, nowMs, storedOrderCreatedAt = new Date(o), env = {}) =>
      lag.decideManualCapture({ env, payment: { created_at: paymentCreatedMs === null ? undefined : secs(paymentCreatedMs) }, paymentId: 'pay_x', orderId: 'order_y', storedOrderCreatedAt, nowMs, log: quiet });
    assert.equal(d(o, o + 10 * MIN).capture, true);
    assert.equal(d(o, o + 11 * MIN + 35 * 1000).capture, false, '11:35 after the payment began: refused (margin)');
    assert.equal(d(o, o + 13 * MIN).error, 'late_authorisation');
    assert.deepEqual(d(o + 20 * MIN, o + 20 * MIN + 5000), { capture: true, observed: ['order_window'] }, 'an old order alone never refuses');
    assert.equal(d(null, o + 60 * MIN).capture, true);
    assert.deepEqual(d(o, o + 60 * MIN, new Date(o), { LATE_AUTH_GUARD_DISABLED: '1' }), { capture: true, observed: [] });
    for (const v of ['1', 'true', 'ON', 'yes']) assert.equal(lag.isLateAuthGuardDisabled({ LATE_AUTH_GUARD_DISABLED: v }), true);
    for (const v of [undefined, '', '0', 'off']) assert.equal(lag.isLateAuthGuardDisabled({ LATE_AUTH_GUARD_DISABLED: v }), false);
    assert.equal(lag.storedTimeMs({ toMillis: () => 7000 }), 7000);
    assert.equal(lag.storedTimeMs({ _seconds: 9 }), 9000);
    const lines = [];
    lag.decideManualCapture({ env: {}, payment: { created_at: secs(o) }, paymentId: 'pay_ABCDEFGHIJKL', orderId: 'order_MNOPQRSTUV', nowMs: o + 30 * MIN, log: { warn: (l) => lines.push(l) } });
    assert.deepEqual(lines, ['[pay] left late authorisation uncaptured pay=ABCDEFGH order=MNOPQRST']);
  });
}

/* ── CLICKID-1: the order also stores `adClick` (the Google click-id VALUES), separately from the boolean `source` ── */
test('CLICKID-1 · a valid adClick is stored on the order with a 90-day expiry; junk / kill switch -> no field; source unchanged', async (t) => {
  const GCLID = 'Cj0KCQiA-order_click_ID1';
  const srv = await startRoutes();
  t.after(srv.close);
  const before = Date.now();
  const out = await createOrder(srv, 'u1', 'till_boards', { source: { utm_source: 'google', gclid: true }, adClick: { gclid: GCLID, wbraid: 'bad id', clickAt: before - 1000, junk: 1 } });
  const stored = srv.db.read(`payOrders/${out.orderId}`);
  assert.deepEqual(stored.source, { utm_source: 'google', gclid: true });
  assert.equal(stored.adClick.gclid, GCLID);
  assert.equal(stored.adClick.wbraid, undefined);
  assert.equal(stored.adClick.junk, undefined);
  assert.equal(stored.adClick.clickAt.getTime(), before - 1000);
  const ttl = stored.adClick.expiresAt.getTime() - before;
  assert.ok(ttl >= 90 * 86400000 && ttl < 90 * 86400000 + 60000, String(ttl));
  const junk = await createOrder(srv, 'u2', 'month', { adClick: { gclid: 'x' } });
  assert.deepEqual(Object.keys(srv.db.read(`payOrders/${junk.orderId}`)).sort(), ['amountPaise', 'createdAt', 'offerKey', 'passType', 'status', 'uid']);
  const off = await startRoutes({ env: { ...ENV_ON, AD_CLICK_IDS_DISABLED: '1' } });
  t.after(off.close);
  const o2 = await createOrder(off, 'u3', 'till_boards', { source: { utm_source: 'google' }, adClick: { gclid: GCLID } });
  assert.equal(off.db.read(`payOrders/${o2.orderId}`).adClick, undefined);
  assert.deepEqual(off.db.read(`payOrders/${o2.orderId}`).source, { utm_source: 'google' });
});

/* ══════════════════════════════════════════════════════════════════════════
   STAGING-SWITCH-1 - LT_STAGING refuses payment order creation unless the Razorpay key id starts with rzp_test_
   ══════════════════════════════════════════════════════════════════════════ */

test('STAGING-SWITCH-1 · LT_STAGING + a live key id -> 503 and NO Razorpay order; a rzp_test_ key (KEY_ID) still creates; unset is unchanged', async (t) => {
  const rzp = fakeRazorpay();
  const live = await startRoutes({ env: { ...ENV_ON, LT_STAGING: '1', STAGING_ALLOWED_UIDS: 'u1', RAZORPAY_KEY_ID: 'rzp_live_abc123' }, rzp });
  t.after(live.close);
  const r = await request(live.port, PAY_ORDER_PATH, { body: { passType: 'till_boards' }, headers: asUid('u1') });
  assert.equal(r.status, 503);
  assert.equal(r.json.error, 'staging_live_keys_refused');
  assert.equal(live.db.read('payOrders'), undefined, 'no order may be stored');
  const test = await startRoutes({ env: { ...ENV_ON, LT_STAGING: '1', STAGING_ALLOWED_UIDS: 'u1' } });
  t.after(test.close);
  assert.ok((await createOrder(test, 'u1', 'till_boards')).orderId);
  const plain = await startRoutes({ env: { ...ENV_ON } });
  t.after(plain.close);
  assert.ok((await createOrder(plain, 'u1', 'till_boards')).orderId, 'control: production behaviour is unchanged');
});

test('STAGING-SWITCH-1 · grants (verify, status, webhook) and writes happen ONLY for an allow-listed uid; any other uid -> 403, nothing granted, no payOrders write', async (t) => {
  const rzp = fakeRazorpay();
  const db = memoryFirestore();
  // Orders for u1 (allow-listed) and u2 (not) are created by a NON-staging server on the shared db (as real students' would be).
  const plain = await startRoutes({ db, rzp });
  t.after(plain.close);
  const o1 = (await createOrder(plain, 'u1', 'till_boards')).orderId;
  const o2 = (await createOrder(plain, 'u2', 'till_boards')).orderId;
  const p1 = rzp.pay(o1);
  const p2 = rzp.pay(o2);
  const staging = await startRoutes({ db, rzp, env: { ...ENV_ON, LT_STAGING: '1', STAGING_ALLOWED_UIDS: 'u1, u9' } });
  t.after(staging.close);
  const snapshot = () => JSON.stringify(db.read(`payOrders/${o2}`));
  const before2 = snapshot();
  const orig = console.log;
  console.log = () => {};
  try {
    // u2 on every grant path
    const v = await request(staging.port, PAY_VERIFY_PATH, { body: { orderId: o2, paymentId: p2.id, signature: checkoutSig(o2, p2.id) }, headers: asUid('u2') });
    assert.equal(v.status, 403, v.text);
    assert.equal(v.json.error, 'staging_uid_not_allowed');
    const st = await request(staging.port, PAY_STATUS_PATH, { body: { orderId: o2 }, headers: asUid('u2') });
    assert.equal(st.status, 403, st.text);
    const wh = await sendWebhook(staging, webhookBody(p2));
    assert.equal(wh.status, 403, wh.text);
    const wf = await sendWebhook(staging, webhookBody(failedPayment(o2), 'payment.failed'));
    assert.equal(wf.status, 200);
    const nu = await request(staging.port, PAY_ORDER_PATH, { body: { passType: 'till_boards' }, headers: asUid('u2') });
    assert.equal(nu.status, 403, nu.text);
  } finally {
    console.log = orig;
  }
  assert.equal(snapshot(), before2, 'the u2 order doc must be byte-identical (no status change, no lastFailure)');
  assert.equal(db.read('subscriptions/u2'), undefined, 'no grant for u2');
  assert.equal([...db.docs.keys()].filter((k) => k.startsWith('payOrders/')).length, 2, 'no new order');
  // u1 (allow-listed) is granted exactly as before.
  const v1 = await request(staging.port, PAY_VERIFY_PATH, { body: { orderId: o1, paymentId: p1.id, signature: checkoutSig(o1, p1.id) }, headers: asUid('u1') });
  assert.equal(v1.status, 200, v1.text);
  assert.ok(db.read('subscriptions/u1'), 'the allow-listed uid is granted');
});
