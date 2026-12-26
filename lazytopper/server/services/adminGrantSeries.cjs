'use strict';
/**
 * adminGrantSeries - ADMIN-GRANT-SERIES-1: an admin gives ONE Test Series to ONE account, free (owner, 21 Dec 2026).
 *
 * WRITES, in one transaction, every read before any write:
 *   packEntitlements/{uid}/packs/{sku}:all        the SAME document a paid grant writes, through packGrant's own writer, with
 *                                                 pricePaidInr 0, orderId / paymentRef null, and
 *                                                 { source: 'admin_grant', grantedBy: 'admin', grantedByUid, grantedAt }
 *   packEntitlements/{uid}                        { updatedAt }  (merge, as a paid grant does)
 *   subscriptions/{uid}/adminGrants/{requestId}   the audit record AND the idempotency key (Extend Premium's own collection)
 *
 * ★★ NOT A SALE. No payOrders document, no payment record, no GST invoice, no replay marker in packEntitlements/{uid}/grants
 *   (that is a payment ledger). Every sales reader (Purchases, buyer areas, invoices, ops report, conversions, emails, abandoned
 *   checkouts) starts from payOrders, so there is nothing for one to find.
 * ★★ `paidAt` is the grant time (a finite ms number), never null: checksPolicy reads an undated Class 10 series as "bought before
 *   the cutoff" and would hand out the old, larger allowance.
 * ★ The price is a constant here. Only { uid, sku, requestId } are read from the request; the route refuses anything else.
 * ★ IDEMPOTENT: the same requestId again = replayed, no write; the series already owned (bought or given) = alreadyOwned, no write.
 */
const { ENTITLEMENTS_COLLECTION, PACK_SEGMENTS, closeCoveredParentPackLinks, touchEntitlementOwner, writePackEntitlement } = require('./packGrant.cjs');
const packProducts = require('./packProducts.cjs');
const { validateTarget, packIdFor } = packProducts;
const { endsMsForPack, untilForPack } = require('./packTerms.cjs');
const { EXTENSION_SEGMENTS } = require('./premiumExtension.cjs');
const { FIRESTORE_COLLECTION: SUBSCRIPTIONS, toMillis } = require('./passGrant.cjs');

/** The ONLY products this can give. Written out, not derived: a new SKU is never grantable by accident. */
const GRANTABLE_SERIES_SKUS = Object.freeze(['test_series', 'test_series_c12_std', 'test_series_c12_app', 'test_series_c12_chem', 'test_series_c12_phys']);
/** BIO-PRODUCT-1: a new Biology (044) grant needs everything a Biology sale needs (packProducts.isPackOnSale: flags, pinned papers, marking
 *  rules, no kill switch); otherwise it is refused like an unknown series. */
const BIO_SERIES_SKU = 'test_series_c12_bio';
const isGrantableSku = (sku, env = process.env) =>
  GRANTABLE_SERIES_SKUS.includes(sku) || (sku === BIO_SERIES_SKU && packProducts.isPackOnSale(sku, env));
const GRANT_SOURCE = 'admin_grant';
const GRANT_AUDIT_ACTION = 'grant_test_series';
const REQUEST_ID_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;
const UID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

class SeriesGrantInputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'SeriesGrantInputError';
  }
}
/** Well-formed, but not possible for this account / request. `code` is for the UI. */
class SeriesGrantRefusedError extends Error {
  constructor(code, message, status = 409) {
    super(message);
    this.name = 'SeriesGrantRefusedError';
    this.code = code;
    this.status = status;
  }
}

function validateGrantInput(input) {
  const i = input && typeof input === 'object' ? input : {};
  if (typeof i.uid !== 'string' || !UID_PATTERN.test(i.uid)) throw new SeriesGrantInputError('uid must be a student uid');
  if (typeof i.sku !== 'string' || !isGrantableSku(i.sku)) throw new SeriesGrantInputError('sku must be one of the Test Series');
  if (typeof i.requestId !== 'string' || !REQUEST_ID_PATTERN.test(i.requestId)) {
    throw new SeriesGrantInputError('requestId must be 8-128 letters, digits, "-" or "_"');
  }
  if (typeof i.adminUid !== 'string' || !i.adminUid.trim()) throw new SeriesGrantInputError('adminUid is required');
  if (typeof i.nowMs !== 'number' || !Number.isFinite(i.nowMs)) throw new SeriesGrantInputError('nowMs is required');
  return { uid: i.uid, sku: i.sku, requestId: i.requestId, adminUid: i.adminUid.trim(), nowMs: i.nowMs };
}

/** The target must be a live account: an erased one has no Auth user; a merged-away one is disabled. */
async function assertLiveAccount(auth, uid) {
  let user;
  try {
    user = await auth.getUser(uid);
  } catch (e) {
    if (e && e.code === 'auth/user-not-found') throw new SeriesGrantRefusedError('no-account', 'No such account', 404);
    if (e && /^auth\/(invalid-uid|argument-error)$/.test(String(e.code))) throw new SeriesGrantInputError('uid must be a student uid');
    throw e;
  }
  if (!user) throw new SeriesGrantRefusedError('no-account', 'No such account', 404);
  if (user.disabled === true) throw new SeriesGrantRefusedError('account-disabled', 'That account is disabled');
}

/**
 * @param {{ uid: string, sku: string, requestId: string, adminUid: string, nowMs: number }} input
 * @param {{ firestore: object, auth: object }} deps
 * @returns {Promise<{ replayed: boolean, alreadyOwned: boolean, grant: object }>}
 */
async function grantSeriesFree(input, { firestore, auth } = {}) {
  const { uid, sku, requestId, adminUid, nowMs } = validateGrantInput(input);
  if (!firestore || typeof firestore.runTransaction !== 'function') throw new Error('firebase-admin Firestore is unavailable');
  if (!auth || typeof auth.getUser !== 'function') throw new Error('firebase-admin Auth is unavailable');
  await assertLiveAccount(auth, uid);

  const packId = packIdFor(sku, null);
  const target = validateTarget(sku, null);
  if (!packId || !target) throw new Error(`no pack id for ${sku}`);
  const userRef = firestore.collection(ENTITLEMENTS_COLLECTION).doc(uid);
  const packRef = userRef.collection(PACK_SEGMENTS.packs).doc(packId);
  const auditRef = firestore.collection(SUBSCRIPTIONS).doc(uid).collection(EXTENSION_SEGMENTS.adminGrants).doc(requestId);
  const describe = (grantedAtMs) => ({ uid, sku, packId, requestId, pricePaidInr: 0, isSale: false, grantedAt: grantedAtMs === null ? null : new Date(grantedAtMs).toISOString(), validUntil: untilForPack({ sku }) });

  const result = await firestore.runTransaction(async (tx) => {
    // Every read before any write (Firestore's transaction contract).
    const auditSnap = await tx.get(auditRef);
    const packSnap = await tx.get(packRef);
    if (auditSnap && auditSnap.exists) {
      const prior = auditSnap.data() || {};
      if (prior.action !== GRANT_AUDIT_ACTION || prior.sku !== sku) {
        throw new SeriesGrantRefusedError('request-mismatch', 'This request id was already used for something else; start a new confirmation');
      }
      return { replayed: true, alreadyOwned: false, grant: describe(toMillis(prior.createdAt)) };
    }
    if (packSnap && packSnap.exists) {
      return { replayed: false, alreadyOwned: true, grant: describe(toMillis((packSnap.data() || {}).paidAt)) };
    }
    if (nowMs > endsMsForPack({ sku })) throw new SeriesGrantRefusedError('series-ended', `This series ended on ${untilForPack({ sku })}`);

    touchEntitlementOwner(tx, userRef, nowMs);
    writePackEntitlement(
      tx,
      userRef,
      { packId, sku, target, pricePaidInr: 0, paidAt: nowMs, orderId: null, paymentRef: null },
      { source: GRANT_SOURCE, grantedBy: 'admin', grantedByUid: adminUid, grantedAt: new Date(nowMs) },
    );
    tx.set(auditRef, { action: GRANT_AUDIT_ACTION, requestId, sku, packId, pricePaidInr: 0, isSale: false, adminUid, createdAt: new Date(nowMs) });
    return { replayed: false, alreadyOwned: false, grant: describe(nowMs) };
  });
  if (!result.replayed && !result.alreadyOwned) {
    // As after a paid grant: an open "ask a parent to pay" link for this series must stop asking. Best effort; every pay route re-checks.
    try {
      await closeCoveredParentPackLinks(firestore, uid);
    } catch {
      /* the grant stands */
    }
  }
  return result;
}

module.exports = { grantSeriesFree, validateGrantInput, SeriesGrantInputError, SeriesGrantRefusedError, GRANTABLE_SERIES_SKUS, BIO_SERIES_SKU, isGrantableSku, GRANT_SOURCE, GRANT_AUDIT_ACTION };
