'use strict';
// CHECKS-POLICY-1 (owner ruling 5, 12 Dec 2026) - the Rs 29 + GST RE-CHECK: ONE extra check on ONE specific FULL paper the student
// owns, bought through the existing pay-first checkout (POST /api/pay/order -> Razorpay -> /api/pay/verify | webhook | status).
//
// ★★ THE BROWSER DECIDES NOTHING ABOUT MONEY OR WHICH PAPER. The order route takes only the sitting's worksheet id (`packTarget`)
//    and asks the SERVER which per-paper key it is counted under (testSeriesChecks.paperCheckState: a series / custom paper the
//    student owns or a v2 Board Pass full paper), refuses anything that is not a FULL paper whose included checks are used, prices it
//    from the server table (Rs 29 base + GST, payments.cjs tableQuote) and stores the key ON THE ORDER. The grant reads the key from
//    the STORED order, never from a request.
// ★★ IDEMPOTENT GRANT. ONE Firestore transaction reads the order, the grant marker packEntitlements/{uid}/recheckGrants/{paymentRef}
//    and the per-paper extra counter; it adds ONE extra check, writes the marker and moves the order created -> paid. A replay (verify
//    + webhook + status, a double tap, a webhook before verify) finds the marker and changes nothing. A second, different payment on an
//    already-paid order grants nothing (`duplicate`, for a refund) - the same rule packs follow.
// ★ A paid re-check is ALWAYS granted, even if the sale was switched off after the order was made (money is never stranded).

const { EXTRA_FIELD, RECHECK_SKU } = require('./checksPolicy.cjs');

// Held in objects (the studentDataMap drift guard reads `.collection(UPPER_CONST)` as a TOP-LEVEL collection).
const COLLECTIONS = Object.freeze({ packEntitlements: 'packEntitlements', payOrders: 'payOrders' });
const SEGMENTS = Object.freeze({ recheckGrants: 'recheckGrants' });
const GRANTS_SEGMENT = SEGMENTS.recheckGrants;
const WORKSHEET_ID = /^(fm|ct)-[a-z0-9-]{2,118}$/;

class RecheckGrantInputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'RecheckGrantInputError';
  }
}

/** True for the re-check product key. PURE. */
function isRecheckProduct(key) {
  return key === RECHECK_SKU;
}

/** The sitting's worksheet id from an order body's `packTarget`, or null. PURE. */
function recheckTargetOf(raw) {
  const id = typeof raw === 'string' ? raw.trim() : '';
  return WORKSHEET_ID.test(id) ? id : null;
}

/**
 * May this paper be re-checked for money right now? Only a FULL paper whose included (+ extra) checks are all used. PURE.
 * -> { ok: true } | { ok: false, reason: 'not_a_paper' | 'not_full_paper' | 'checks_left' }
 */
function recheckEligibility(state) {
  if (!state || typeof state.key !== 'string' || state.owned === false) return { ok: false, reason: 'not_a_paper' };
  if (state.cls !== 'full') return { ok: false, reason: 'not_full_paper' };
  if (!(Number(state.used) >= Number(state.allowed))) return { ok: false, reason: 'checks_left' };
  return { ok: true };
}

const docId = (v) => (typeof v === 'string' && v.trim() && !v.includes('/') ? v.trim() : '');

/**
 * Grant the paid re-check. -> { replayed: boolean, duplicate?: true, paperKey }. Throws RecheckGrantInputError for an order that
 * is not this student's re-check (never retried); other errors propagate (the caller answers 500 and Razorpay retries the webhook).
 */
async function grantRecheck({ db, uid, orderId, paymentRef, nowMs }) {
  const u = docId(uid);
  const o = docId(orderId);
  const p = docId(paymentRef);
  if (!u) throw new RecheckGrantInputError('uid must be a document id');
  if (!o) throw new RecheckGrantInputError('orderId must be a document id');
  if (!p) throw new RecheckGrantInputError('paymentRef must be a document id');
  if (!db || typeof db.runTransaction !== 'function') throw new Error('firestore unavailable');
  const userRef = db.collection(COLLECTIONS.packEntitlements).doc(u);
  const markerRef = userRef.collection(SEGMENTS.recheckGrants).doc(p);
  const orderRef = db.collection(COLLECTIONS.payOrders).doc(o);
  return db.runTransaction(async (tx) => {
    const orderSnap = await tx.get(orderRef);
    const markerSnap = await tx.get(markerRef);
    const userSnap = await tx.get(userRef);
    const order = orderSnap && orderSnap.exists ? orderSnap.data() || {} : null;
    if (!order) throw new RecheckGrantInputError('order not found');
    if (order.uid !== u) throw new RecheckGrantInputError('payment order belongs to another account');
    if (!isRecheckProduct(order.passType)) throw new RecheckGrantInputError('order is not a re-check');
    const paperKey = typeof order.recheckPaperKey === 'string' && order.recheckPaperKey ? order.recheckPaperKey : '';
    if (!paperKey) throw new RecheckGrantInputError('order carries no paper');
    if (markerSnap && markerSnap.exists) return { replayed: true, paperKey };
    if (order.status === 'paid' && typeof order.paymentId === 'string' && order.paymentId && order.paymentId !== p) {
      // A second payment for an order already granted: record it for a refund, grant nothing.
      tx.set(markerRef, { paymentRef: p, orderId: o, paperKey, grantedAt: new Date(nowMs), duplicate: true });
      return { replayed: false, duplicate: true, paperKey };
    }
    const data = userSnap && userSnap.exists ? userSnap.data() || {} : {};
    const extra = data[EXTRA_FIELD] && typeof data[EXTRA_FIELD] === 'object' && !Array.isArray(data[EXTRA_FIELD]) ? { ...data[EXTRA_FIELD] } : {};
    const had = typeof extra[paperKey] === 'number' && Number.isFinite(extra[paperKey]) && extra[paperKey] > 0 ? Math.floor(extra[paperKey]) : 0;
    extra[paperKey] = had + 1;
    tx.set(userRef, { [EXTRA_FIELD]: extra, updatedAt: new Date(nowMs) }, { merge: true });
    tx.set(markerRef, { paymentRef: p, orderId: o, paperKey, grantedAt: new Date(nowMs) });
    if (order.status !== 'paid') tx.set(orderRef, { status: 'paid', paymentId: p, paidAt: new Date(nowMs) }, { merge: true });
    return { replayed: false, paperKey };
  });
}

module.exports = {
  RECHECK_SKU,
  GRANTS_SEGMENT,
  RecheckGrantInputError,
  isRecheckProduct,
  recheckTargetOf,
  recheckEligibility,
  grantRecheck,
};
