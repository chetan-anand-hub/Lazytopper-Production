/**
 * checkoutOutcome.cjs - CHECKOUT-LEAK-1 (1 Dec 2026). Two small, ADDITIVE routes on the existing `payOrders` records.
 *
 *   POST /api/pay/checkout-outcome { orderId, outcome, browser }
 *     What the Razorpay sheet did for this order, from the browser: opened / dismissed / failed / paid / returned_unpaid, and a coarse
 *     browser family (chrome / instagram / facebook / safari / other). Merged onto the EXISTING order only (never creates one):
 *       sheetOutcomes: { <outcome>: count }   (each count capped at MAX_COUNT)
 *       sheetLastOutcome, sheetLastAt (server ms), browserFamily
 *     Analytics only. These fields decide nothing: no route that grants, verifies, refunds or lists money reads them. A browser
 *     "paid" here is NOT a payment (verify / the webhook stay the only source of `status`).
 *
 *   POST /api/pay/order-open { orderId } -> { ok, open: false } | { ok, open: true, product }
 *     Is the order still unpaid (`status === 'created'`), a student's (not a parent link's), at most 48 h old, and still NEEDED (the
 *     account does not already own / hold it - the same checks /api/pay/order refuses a second purchase with - and no other order of
 *     the same account or guest phone for the same product has moved past `created`)? Then also what it
 *     is for (`{ kind: 'pass' }` | `{ kind: 'pack', sku, target? }`, the browser's `?buy=` terms), so the browser keeps only the
 *     order id and a time. Lets the next-visit hand-off stay silent for an order that was paid (another device, a parent's link).
 *
 * No auth: the browser that opened the sheet may be signed out. Bounded instead: a closed list of values, a 256-byte body, an
 * existing order of at most 48 h, per-client daily limits; nothing from the order is returned but `open` and, for an open
 * order, its product (sku / chapter-or-subject). A stranger would need a
 * Razorpay order id (random, never published) to touch a record, and could then only bump an analytics counter.
 * Kill switch: CHECKOUT_OUTCOME_DISABLED=1 -> both routes answer 404 and write nothing.
 */

const { createRateLimiter, ANONYMOUS_CLASS } = require('../services/rateLimiter.cjs');
// Review N1: the SAME ownership checks /api/pay/order uses to refuse a second purchase (payments.cjs: `already_owned` for a pack via
// listPacks + isAlreadyOwned, `already_covered` for the Board Pass via parentPay's coveredTillBoards) - not a copy.
const { listPacks } = require('../services/packGrant.cjs');
const { refusesNewOrder } = require('../services/packProducts.cjs');
const SUBSCRIPTIONS_COLLECTION = 'subscriptions';

const CHECKOUT_OUTCOME_PATH = '/api/pay/checkout-outcome';
const ORDER_OPEN_PATH = '/api/pay/order-open';
const PAY_ORDERS_COLLECTION = 'payOrders';
const OUTCOMES = Object.freeze(['opened', 'dismissed', 'failed', 'paid', 'returned_unpaid']);
const BROWSERS = Object.freeze(['chrome', 'instagram', 'facebook', 'safari', 'other']);
const ID_PATTERN = /^[A-Za-z0-9_]{1,64}$/;
const MAX_BODY_BYTES = 256;
const MAX_COUNT = 50;
const OPEN_WINDOW_MS = 48 * 60 * 60 * 1000;
const MAX_OUTCOME_CALLS_PER_CLIENT_PER_DAY = 200;
const MAX_OPEN_CALLS_PER_CLIENT_PER_DAY = 60;

function isCheckoutOutcomeDisabled(env = process.env) {
  return /^(1|true|on|yes)$/i.test(String((env && env.CHECKOUT_OUTCOME_DISABLED) || '').trim());
}

function readBoundedJson(req, maxBytes) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => {
      if (!done) {
        done = true;
        resolve(v);
      }
    };
    const declared = Number(req.headers && req.headers['content-length']);
    if (Number.isFinite(declared) && declared > maxBytes) return finish({ tooLarge: true });
    const chunks = [];
    let bytes = 0;
    req.on('data', (chunk) => {
      if (done) return;
      bytes += chunk.length;
      if (bytes > maxBytes) return finish({ tooLarge: true });
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on('end', () => {
      if (done) return;
      try {
        finish({ body: JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null') });
      } catch {
        finish({ invalid: true });
      }
    });
    req.on('error', () => finish({ invalid: true }));
  });
}

/** PURE. -> { ok: true, orderId, outcome, browser } | { ok: false, error }. */
function validateOutcomeBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'body must be an object' };
  for (const key of Object.keys(body)) if (!['orderId', 'outcome', 'browser'].includes(key)) return { ok: false, error: `unknown field: ${key}` };
  if (typeof body.orderId !== 'string' || !ID_PATTERN.test(body.orderId)) return { ok: false, error: 'bad orderId' };
  if (!OUTCOMES.includes(body.outcome)) return { ok: false, error: 'unknown outcome' };
  const browser = BROWSERS.includes(body.browser) ? body.browser : 'other';
  return { ok: true, orderId: body.orderId, outcome: body.outcome, browser };
}

/** A stored time (Date, Firestore Timestamp, or epoch ms) as epoch ms; NaN when it is none of those. */
function timeMs(v) {
  if (v instanceof Date) return v.getTime();
  if (typeof v === 'number') return v;
  if (v && typeof v.toMillis === 'function') return v.toMillis();
  if (v && typeof v.toDate === 'function') return v.toDate().getTime();
  return NaN;
}

const PACK_SKU = /^(pack_[a-z]{1,20}|test_series|test_series_c12_(?:std|app|chem|phys|bio|pcm_std|pcm_app))$/; // CHEM-PRODUCT-1: + chem; PHYS-PRODUCT-1: + phys; BIO-PRODUCT-1: + bio
const TARGET = /^[A-Za-z0-9_-]{1,64}$/;
/** PURE. What an order is for, in the browser's `?buy=` terms: the Board Pass, or a pack (+ target); null for anything else. */
function productOf(order) {
  const sku = typeof order.passType === 'string' ? order.passType : '';
  if (sku === 'till_boards') return { kind: 'pass' };
  if (!PACK_SKU.test(sku)) return null;
  const target = typeof order.packTarget === 'string' && TARGET.test(order.packTarget) ? order.packTarget : '';
  return { kind: 'pack', sku, ...(target ? { target } : {}) };
}

function createCheckoutOutcomeRoutes(deps = {}) {
  const { sendJson, adminFirestore, telemetry } = deps;
  const env = deps.env || process.env;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const outcomeLimiter = createRateLimiter({
    telemetry,
    now,
    paidEndpoints: { [CHECKOUT_OUTCOME_PATH]: 'checkoutOutcome' },
    limits: { [ANONYMOUS_CLASS]: { soft: Math.ceil(MAX_OUTCOME_CALLS_PER_CLIENT_PER_DAY / 2), hard: MAX_OUTCOME_CALLS_PER_CLIENT_PER_DAY } },
  });
  const openLimiter = createRateLimiter({
    telemetry,
    now,
    paidEndpoints: { [ORDER_OPEN_PATH]: 'orderOpen' },
    limits: { [ANONYMOUS_CLASS]: { soft: Math.ceil(MAX_OPEN_CALLS_PER_CLIENT_PER_DAY / 2), hard: MAX_OPEN_CALLS_PER_CLIENT_PER_DAY } },
  });

  function emit(event) {
    try {
      if (telemetry && typeof telemetry.increment === 'function') telemetry.increment(event, 1);
    } catch {
      /* a counter must never fail a request */
    }
  }

  async function admit(req, res, limiter, path) {
    if (isCheckoutOutcomeDisabled(env)) {
      sendJson(res, 404, { ok: false, error: 'Not found' });
      return null;
    }
    const verdict = limiter.check(req, path, '', { signedOut: true });
    if (!verdict.allowed) {
      sendJson(res, 429, { ok: false, error: 'Too many requests' });
      return null;
    }
    if (!adminFirestore || typeof adminFirestore.collection !== 'function') {
      sendJson(res, 503, { ok: false, error: 'unavailable' });
      return null;
    }
    const read = await readBoundedJson(req, MAX_BODY_BYTES);
    if (read.tooLarge) {
      sendJson(res, 413, { ok: false, error: 'body too large' });
      return null;
    }
    if (read.invalid) {
      sendJson(res, 400, { ok: false, error: 'invalid JSON' });
      return null;
    }
    return read.body;
  }

  /** A recent order's data, or null (missing / too old / unreadable as ours). */
  function recentOrder(snap) {
    if (!snap || !snap.exists) return null;
    const order = snap.data() || {};
    const created = timeMs(order.createdAt);
    if (!Number.isFinite(created) || now() - created > OPEN_WINDOW_MS || now() - created < -60 * 1000) return null;
    return order;
  }

  async function handleOutcome(req, res) {
    try {
      const body = await admit(req, res, outcomeLimiter, CHECKOUT_OUTCOME_PATH);
      if (body === null) return undefined;
      const checked = validateOutcomeBody(body);
      if (!checked.ok) return sendJson(res, 400, { ok: false, error: checked.error });
      const ref = adminFirestore.collection(PAY_ORDERS_COLLECTION).doc(checked.orderId);
      let stored = false;
      const write = async (get, set) => {
        const order = recentOrder(await get());
        if (!order) return;
        const prev = order.sheetOutcomes && typeof order.sheetOutcomes === 'object' ? order.sheetOutcomes : {};
        const counts = {};
        for (const o of OUTCOMES) if (Number.isInteger(prev[o]) && prev[o] > 0) counts[o] = Math.min(prev[o], MAX_COUNT);
        counts[checked.outcome] = Math.min((counts[checked.outcome] || 0) + 1, MAX_COUNT);
        set({ sheetOutcomes: counts, sheetLastOutcome: checked.outcome, sheetLastAt: now(), browserFamily: checked.browser });
        stored = true;
      };
      if (typeof adminFirestore.runTransaction === 'function') {
        await adminFirestore.runTransaction((tx) => write(() => tx.get(ref), (doc) => tx.set(ref, doc, { merge: true })));
      } else {
        await write(() => ref.get(), (doc) => ref.set(doc, { merge: true }));
      }
      emit(stored ? `payments.checkout_outcome.${checked.outcome}` : 'payments.checkout_outcome.no_order');
      // One answer whether or not the order exists (nothing to enumerate).
      return sendJson(res, 200, { ok: true });
    } catch {
      console.error('[pay/checkout-outcome] not stored');
      return sendJson(res, 500, { ok: false, error: 'not saved' });
    }
  }

  /** The same account (`uid`), or for a signed-out order the same guest phone: the orders a later payment could live on. */
  async function relatedOrders(order) {
    const col = adminFirestore.collection(PAY_ORDERS_COLLECTION);
    const reads = [];
    if (typeof order.uid === 'string' && order.uid) reads.push(col.where('uid', '==', order.uid).get());
    if (typeof order.guestPhone === 'string' && order.guestPhone) reads.push(col.where('guestPhone', '==', order.guestPhone).get());
    const snaps = await Promise.all(reads);
    return snaps.flatMap((qs) => (qs && Array.isArray(qs.docs) ? qs.docs.map((d) => d.data() || {}) : []));
  }

  /** PURE. Another order for the same product that is no longer `created` (paid, claimed, paid_unclaimed, a duplicate...). */
  function paidElsewhere(order, others, product) {
    return others.some((o) => {
      if (!o || o.status === 'created' || typeof o.status !== 'string') return false;
      const p = productOf(o);
      if (!p || p.kind !== product.kind) return false;
      if (p.kind === 'pass') return true;
      return p.sku === product.sku && (p.target || '') === (product.target || '');
    });
  }

  /** Does the student still need to pay for `product`? false on any failed read (fail CLOSED: no nudge). */
  async function stillNeeded(order, product) {
    try {
      if (paidElsewhere(order, await relatedOrders(order), product)) return false;
      const uid = typeof order.uid === 'string' && order.uid ? order.uid : '';
      if (!uid) return true; // a signed-out order: no account to own anything yet; the order record is the whole truth
      if (product.kind === 'pack') return !refusesNewOrder(await listPacks(adminFirestore, uid), product.sku, product.target);
      const snap = await adminFirestore.collection(SUBSCRIPTIONS_COLLECTION).doc(uid).get();
      const stored = snap && snap.exists ? snap.data() || {} : {};
      return !require('./parentPay.cjs').coveredTillBoards(stored, now());
    } catch {
      emit('payments.order_open.check_failed');
      return false;
    }
  }

  async function handleOrderOpen(req, res) {
    try {
      const body = await admit(req, res, openLimiter, ORDER_OPEN_PATH);
      if (body === null) return undefined;
      if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some((k) => k !== 'orderId')) return sendJson(res, 400, { ok: false, error: 'bad body' });
      if (typeof body.orderId !== 'string' || !ID_PATTERN.test(body.orderId)) return sendJson(res, 400, { ok: false, error: 'bad orderId' });
      const order = recentOrder(await adminFirestore.collection(PAY_ORDERS_COLLECTION).doc(body.orderId).get());
      // A parent's own order is never nudged (the hand-off is for the student); nor one whose product we cannot reopen.
      const product = order && order.status === 'created' && order.payer !== 'parent' ? productOf(order) : null;
      // Review N1: nor one the student no longer needs to pay - already owned / covered, or paid through ANOTHER order (a parent's
      // link, another device). A read that fails answers "not open": the hand-off never invites a second payment on a guess.
      const open = product ? await stillNeeded(order, product) : false;
      return sendJson(res, 200, open ? { ok: true, open: true, product } : { ok: true, open: false });
    } catch {
      console.error('[pay/order-open] read failed');
      return sendJson(res, 500, { ok: false, error: 'unavailable' });
    }
  }

  return { handleOutcome, handleOrderOpen };
}

let mounted = null;
/** The ONE-LINE mount used by server/index.cjs; built once, on the first request. */
function handleCheckoutOutcomeRequest(req, res, deps) {
  if (!mounted) mounted = createCheckoutOutcomeRoutes(deps);
  return mounted.handleOutcome(req, res);
}
function handleOrderOpenRequest(req, res, deps) {
  if (!mounted) mounted = createCheckoutOutcomeRoutes(deps);
  return mounted.handleOrderOpen(req, res);
}

module.exports = {
  createCheckoutOutcomeRoutes,
  handleCheckoutOutcomeRequest,
  handleOrderOpenRequest,
  validateOutcomeBody,
  productOf,
  isCheckoutOutcomeDisabled,
  CHECKOUT_OUTCOME_PATH,
  ORDER_OPEN_PATH,
  OUTCOMES,
  BROWSERS,
  MAX_COUNT,
  OPEN_WINDOW_MS,
};
