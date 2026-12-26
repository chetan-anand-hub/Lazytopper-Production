'use strict';
// CHECKS-POLICY-1 (owner rulings 12 Dec 2026, 19:35-19:39 IST) - how many times a FULL paper and a CHAPTER test may be checked, per
// product, and which buyers keep today's allowance. Server-only. PURE apart from the buyer-version read (createBuyerVersionResolver).
//
// WHY. An AI check of one full paper costs about Rs 23 (Class 10 Full Mock) and Rs 30 (Class 12 full paper) today and doubles from
// 1 Jan 2027, so two checks per full paper loses money. NEW buyers get ONE check per FULL paper (a Full Mock or a full-length Test
// Series paper) and keep TWO per CHAPTER test. Students who bought BEFORE the cutoff keep exactly what they have today.
//
// ★ VERSIONS.
//   v1 - today's allowance, unchanged: Test Series 2 checks on every series paper; Board Pass NO per-paper limit (it never had one -
//        the 12 Dec ruling's "2 checks per paper" describes the Test Series; for the Board Pass "exactly what they have today" is
//        no per-paper limit, and that is what v1 keeps).
//   v2 - new buyers: 1 check per full paper, 2 per chapter test (Test Series AND Board Pass). Focus sets (short one-question-type
//        papers) keep the Test Series' 2 and stay unlimited on the Board Pass: they are not full papers.
//
// ★★ GRANDFATHERING IS DECIDED BY THE SERVER'S OWN RECORDS, NEVER BY ANYTHING THE CLIENT SENDS. A student is v1 when ANY Test Series
//    or Board Pass purchase of theirs predates the cutoff (see createBuyerVersionResolver: the pass start, the Test Series grant time,
//    a pass payment record, and every payOrders order of theirs - self-paid, parent-paid, guest-paid then claimed - by its CREATION
//    time, so a guest who paid before the cutoff and claims after it keeps v1). ANY read failure is v1 (fail toward the student: a
//    wrong v1 costs one extra check; a wrong v2 refuses a paying student).
//
// ★★ THE CUTOFF. CHECKS_POLICY_CUTOFF_MS (env; epoch ms or an ISO instant) - set by the owner AT DEPLOY. Unset -> the policy is
//    DORMANT: everyone is v1, byte-for-byte today's behaviour (merging this lane changes nothing until the owner sets it). Before the
//    cutoff instant everyone is still v1. KILL SWITCH: CHECKS_POLICY_DISABLED=1 -> v1 for everyone again (a stored v2 decision is
//    never written anywhere, so nothing needs undoing).
//
// ★ PRODUCT CONFIG (Class 12 opts in later): PRODUCTS below. A product the config marks `enabled: false` is never limited by this
//    module. The Class 12 lane (dev/class12) flips its two entries on and sets their list price (Rs 1,499 + GST each, owner ruling 1).

/** Per-product allowances. `null` = no per-paper limit. Classes: full (Full Mock / full-length series paper / custom full-length),
 *  chapter (Chapter Test / series chapter paper), focus (series focus set). */
const PRODUCTS = Object.freeze({
  c10_test_series: Object.freeze({
    classLevel: 10, kind: 'test_series', enabled: true,
    v1: Object.freeze({ full: 2, chapter: 2, focus: 2 }),
    v2: Object.freeze({ full: 1, chapter: 2, focus: 2 }),
  }),
  c10_board_pass: Object.freeze({
    classLevel: 10, kind: 'board_pass', enabled: true,
    v1: null, // today: no per-paper limit
    v2: Object.freeze({ full: 1, chapter: 2, focus: null }),
  }),
  // ── Class 12 (owner ruling 1, 12 Dec 2026): Rs 1,499 + GST each. C12-CHECKS-1 (dev/class12) turns them on. Class 12 has no
  //    buyer from before the cutoff, so while the policy is live EVERY Class 12 owner is v2 (versionForProduct; no grandfathering read).
  c12_test_series_041: Object.freeze({
    classLevel: 12, kind: 'test_series', enabled: true, subjectCode: '041', listBaseInr: 1499,
    v1: Object.freeze({ full: 2, chapter: 2, focus: 2 }),
    v2: Object.freeze({ full: 1, chapter: 2, focus: 2 }),
  }),
  c12_test_series_241: Object.freeze({
    classLevel: 12, kind: 'test_series', enabled: true, subjectCode: '241', listBaseInr: 1499,
    v1: Object.freeze({ full: 2, chapter: 2, focus: 2 }),
    v2: Object.freeze({ full: 1, chapter: 2, focus: 2 }),
  }),
  // CHEM-PRODUCT-1 (owner ruling 19 Dec 2026): Class 12 Chemistry (043), Rs 1,499 + GST, the same allowances as each Maths series.
  c12_test_series_043: Object.freeze({
    classLevel: 12, kind: 'test_series', enabled: true, subjectCode: '043', listBaseInr: 1499,
    v1: Object.freeze({ full: 2, chapter: 2, focus: 2 }),
    v2: Object.freeze({ full: 1, chapter: 2, focus: 2 }),
  }),
  // PHYS-PRODUCT-1 (owner ruling 20 Dec 2026): Class 12 Physics (042), Rs 1,499 + GST, the same allowances as Chemistry and each Maths series.
  c12_test_series_042: Object.freeze({
    classLevel: 12, kind: 'test_series', enabled: true, subjectCode: '042', listBaseInr: 1499,
    v1: Object.freeze({ full: 2, chapter: 2, focus: 2 }),
    v2: Object.freeze({ full: 1, chapter: 2, focus: 2 }),
  }),
  // BIO-PRODUCT-1 (26 Dec 2026): Class 12 Biology (044), Rs 1,499 + GST, the same allowances as Physics.
  c12_test_series_044: Object.freeze({
    classLevel: 12, kind: 'test_series', enabled: true, subjectCode: '044', listBaseInr: 1499,
    v1: Object.freeze({ full: 2, chapter: 2, focus: 2 }),
    v2: Object.freeze({ full: 1, chapter: 2, focus: 2 }),
  }),
});

const VERSION_V1 = 'v1';
const VERSION_V2 = 'v2';

/** The re-check top-up (owner ruling 5): ONE extra check on ONE full paper the student owns. Base price; GST on top. */
const RECHECK_SKU = 'recheck_29';
const RECHECK_BASE_INR = 29;
/** Extra checks granted per paper (a paid re-check, or the owner's "free re-mark" on a marking report). Server-only field. */
const EXTRA_FIELD = 'testSeriesExtraChecks';
/** A Board Pass key in the shared per-paper maps (packEntitlements/{uid}): "BP|<series key>" or "BP|<worksheetId>". */
const BOARD_PASS_KEY_PREFIX = 'BP|';
/** Free re-marks of unread / not-received answers per paper (owner ruling 3), so an unreadable sheet cannot loop for free forever. */
const UNREAD_REMARKS_PER_PAPER = 3;

const ON = /^(1|true|on|yes)$/i;
// Collection / subcollection names held in objects (the studentDataMap drift guard reads `.collection(UPPER_CONST)` as TOP-LEVEL).
const COLLECTIONS = Object.freeze({ subscriptions: 'subscriptions', packEntitlements: 'packEntitlements', payOrders: 'payOrders' });
const SEGMENTS = Object.freeze({ packs: 'packs', payments: 'payments' });

/** CHECKS_POLICY_DISABLED=1 / true / on / yes: today's allowance for everyone. PURE. */
function policyDisabled(env = process.env) {
  return ON.test(String((env && env.CHECKS_POLICY_DISABLED) || '').trim());
}

/** The cutoff instant (ms) from CHECKS_POLICY_CUTOFF_MS (epoch ms digits or an ISO instant), or null when unset / unusable. PURE. */
function cutoffMs(env = process.env) {
  const raw = String((env && env.CHECKS_POLICY_CUTOFF_MS) || '').trim();
  if (!raw) return null;
  const n = /^\d{12,14}$/.test(raw) ? Number(raw) : Date.parse(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Is the new policy in force at `nowMs`? (Not disabled, a cutoff is set, and it has passed.) PURE. */
function policyLive(env = process.env, nowMs = Date.now()) {
  if (policyDisabled(env)) return false;
  const c = cutoffMs(env);
  return c !== null && Number.isFinite(nowMs) && nowMs >= c;
}

/** The version for an entitlement that started at `startMs` (a non-finite time is treated as "before": v1). PURE. */
function versionForTime(startMs, env = process.env, nowMs = Date.now()) {
  if (!policyLive(env, nowMs)) return VERSION_V1;
  const c = cutoffMs(env);
  return Number.isFinite(startMs) && startMs >= c ? VERSION_V2 : VERSION_V1;
}

/** "full" | "chapter" | "focus" | null for a Test Series paper key ("TS-FM-M1", "TS-CT-M01-2", "TS-FS-M-LA-1", "TS-CU-…"; Class 12
 *  "TS12S-FM-01" / "TS12A-CT-07"). PURE. */
function paperClassOfSeriesKey(key) {
  const k = typeof key === 'string' ? key : '';
  if (/^TS-FS-/.test(k)) return 'focus';
  if (/^TS-FM-/.test(k) || /^TS-CU-/.test(k) || /^TS12[SACPB]-FM-/.test(k)) return 'full';
  if (/^TS-CT-/.test(k) || /^TS12[SACPB]-CT-/.test(k)) return 'chapter';
  return null;
}

/** C12-CHECKS-1: the product a series paper key is counted under ("TS12S-…" Standard 041, "TS12A-…" Applied 241, else Class 10). PURE. */
function productIdOfSeriesKey(key) {
  const k = typeof key === 'string' ? key : '';
  if (/^TS12S-/.test(k)) return 'c12_test_series_041';
  if (/^TS12A-/.test(k)) return 'c12_test_series_241';
  if (/^TS12C-/.test(k)) return 'c12_test_series_043'; // CHEM-PRODUCT-1
  if (/^TS12P-/.test(k)) return 'c12_test_series_042'; // PHYS-PRODUCT-1
  if (/^TS12B-/.test(k)) return 'c12_test_series_044'; // BIO-PRODUCT-1
  return 'c10_test_series';
}

/** Is this a Class 12 Test Series paper (series key or worksheet id)? The Board Pass never covers one. PURE. */
function isClass12Paper(keyOrWorksheetId) {
  const k = typeof keyOrWorksheetId === 'string' ? keyOrWorksheetId.trim() : '';
  return /^TS12[SACPB]-/.test(k) || /^(fm|ct)-c12[sacpb]-/.test(k);
}

/**
 * C12-CHECKS-1: the version a product applies. Class 12 has no buyer from before the cutoff, so while the policy is live every
 * Class 12 owner (and free test) is v2 whatever their Class 10 history; off / before the cutoff it is v1 like everyone. Class 10:
 * the version given (the grandfathering read). PURE apart from env.
 */
function versionForProduct(productId, version, env = process.env, nowMs = Date.now()) {
  const p = PRODUCTS[productId];
  if (p && p.classLevel === 12 && p.enabled === true) return policyLive(env, nowMs) ? VERSION_V2 : VERSION_V1;
  return version === VERSION_V2 ? VERSION_V2 : VERSION_V1;
}

/** A sitting's class from its worksheet id. C12-CHECKS-1: a Class 12 series id ("fm-c12s-01--…" full, "ct-c12a-07--…" chapter) is
 *  classified too; the BOARD PASS rule never limits one (boardPassPaperOf refuses Class 12 - the Board Pass does not cover it). PURE. */
function paperClassOfWorksheetId(worksheetId) {
  const id = typeof worksheetId === 'string' ? worksheetId.trim() : '';
  if (/^fm-c12[sacpb]-/.test(id)) return 'full';
  if (/^ct-c12[sacpb]-/.test(id)) return 'chapter';
  if (!id || /-c12[a-z]?-/.test(id) || /^(fm|ct)-c12/.test(id)) return null;
  if (id.startsWith('fm-tsfs-')) return 'focus';
  if (id.startsWith('fm-')) return 'full';
  if (id.startsWith('ct-')) return 'chapter';
  return null;
}

/** The product id a Class 10 entitlement checks against. PURE. */
function productIdFor(kind) {
  return kind === 'board_pass' ? 'c10_board_pass' : 'c10_test_series';
}

/** The checks a paper of `paperClass` includes for `productId` at `version`, or null (no per-paper limit / not limited). PURE. */
function includedChecks(productId, version, paperClass) {
  const p = PRODUCTS[productId];
  if (!p || p.enabled !== true || !paperClass) return null;
  const table = version === VERSION_V2 ? p.v2 : p.v1;
  if (!table) return null;
  const n = table[paperClass];
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** The Board Pass key for a sitting: "BP|<series key>" for a series paper, else "BP|<worksheetId>" (safe characters only), or null. PURE. */
function boardPassKeyOf(worksheetId, seriesKey = null) {
  if (typeof seriesKey === 'string' && /^TS-[A-Z0-9-]{2,40}$/.test(seriesKey)) return `${BOARD_PASS_KEY_PREFIX}${seriesKey}`;
  const id = typeof worksheetId === 'string' ? worksheetId.trim() : '';
  return /^[a-z0-9-]{4,120}$/.test(id) ? `${BOARD_PASS_KEY_PREFIX}${id}` : null;
}

/** Extra checks granted on one paper (anything unusable reads as 0). PURE. */
function extraOn(data, paperKey) {
  const m = data && data[EXTRA_FIELD] && typeof data[EXTRA_FIELD] === 'object' && !Array.isArray(data[EXTRA_FIELD]) ? data[EXTRA_FIELD] : {};
  const n = m[paperKey];
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/** RECHECK_TOPUP_DISABLED=1: the Rs 29 re-check is not sold (a paid one is still always granted). PURE. */
function recheckDisabled(env = process.env) {
  return ON.test(String((env && env.RECHECK_TOPUP_DISABLED) || '').trim());
}
/** Is the re-check on sale? Only while the policy is live (it exists because of it) and not switched off. PURE. */
function recheckOnSale(env = process.env, nowMs = Date.now()) {
  return policyLive(env, nowMs) && !recheckDisabled(env);
}

/** Firestore Timestamp | Date | ISO | {seconds} | ms -> ms, or NaN. PURE. */
function msOf(v) {
  if (v === null || v === undefined) return NaN;
  if (typeof v === 'number') return v;
  if (v instanceof Date) return v.getTime();
  if (typeof v === 'string') return Date.parse(v);
  if (typeof v === 'object') {
    if (typeof v.toMillis === 'function') {
      try { return v.toMillis(); } catch { return NaN; }
    }
    if (typeof v.seconds === 'number') return v.seconds * 1000;
  }
  return NaN;
}

/** The order products whose purchase before the cutoff keeps a student on v1. */
const GRANDFATHER_PASS_TYPES = Object.freeze(['till_boards', 'month', 'test_series']);
/** Order states that mean the money was taken (self / parent: paid; guest: paid_unclaimed -> claimed -> paid). */
const PAID_ORDER_STATES = Object.freeze(['paid', 'claimed', 'paid_unclaimed']);

/**
 * Was this stored order a Test Series / Board Pass purchase that predates the cutoff? Its EARLIEST time is used (created, the
 * guest's payment, the grant) - an order made before the cutoff was bought on the old terms. PURE.
 */
function orderPredates(order, cutoff) {
  if (!order || !GRANDFATHER_PASS_TYPES.includes(order.passType) || !PAID_ORDER_STATES.includes(order.status)) return false;
  const times = [order.createdAt, order.guestPaidAt, order.paidAt].map(msOf).filter(Number.isFinite);
  return times.length > 0 && Math.min(...times) < cutoff;
}

/**
 * The buyer version reader. versionFor(uid) -> { version, reason } (never throws). Reads, in order, stopping at the first proof
 * of an earlier purchase (v1): subscriptions/{uid} passStart; packEntitlements/{uid}/packs/test_series:all paidAt;
 * subscriptions/{uid}/payments grantedAt < cutoff; payOrders where uid == uid (every order the student, a parent or a guest
 * checkout made for them). Nothing found -> v2. Policy not live -> v1 without a read.
 */
function createBuyerVersionResolver(deps = {}) {
  const { adminFirestore = null, env = process.env, now = () => Date.now() } = deps;
  async function versionFor(uid) {
    const nowMs = now();
    if (!policyLive(env, nowMs)) return { version: VERSION_V1, reason: 'policy_off' };
    const id = typeof uid === 'string' && uid.trim() && !uid.includes('/') ? uid.trim() : '';
    if (!id || !adminFirestore || typeof adminFirestore.collection !== 'function') return { version: VERSION_V1, reason: 'unreadable' };
    const cutoff = cutoffMs(env);
    try {
      const subSnap = await adminFirestore.collection(COLLECTIONS.subscriptions).doc(id).get();
      const sub = subSnap && subSnap.exists ? subSnap.data() || {} : {};
      const passStart = msOf(sub.passStart);
      if (Number.isFinite(passStart) && passStart < cutoff) return { version: VERSION_V1, reason: 'pass_before_cutoff' };
      // A Premium tier with no pass start at all is a legacy / admin grant we cannot date: keep today's allowance.
      if (sub.tier === 'premium' && !Number.isFinite(passStart)) return { version: VERSION_V1, reason: 'premium_undated' };

      const packSnap = await adminFirestore.collection(COLLECTIONS.packEntitlements).doc(id).collection(SEGMENTS.packs).doc('test_series:all').get();
      const pack = packSnap && packSnap.exists ? packSnap.data() || {} : null;
      if (pack) {
        const paidAt = msOf(pack.paidAt);
        if (!Number.isFinite(paidAt) || paidAt < cutoff) return { version: VERSION_V1, reason: 'test_series_before_cutoff' };
      }

      const payments = adminFirestore.collection(COLLECTIONS.subscriptions).doc(id).collection(SEGMENTS.payments);
      if (typeof payments.where !== 'function') return { version: VERSION_V1, reason: 'unreadable' };
      const early = await payments.where('grantedAt', '<', new Date(cutoff)).limit(1).get();
      if (early && (early.size > 0 || (Array.isArray(early.docs) && early.docs.length > 0))) return { version: VERSION_V1, reason: 'payment_before_cutoff' };

      const orders = adminFirestore.collection(COLLECTIONS.payOrders);
      if (typeof orders.where !== 'function') return { version: VERSION_V1, reason: 'unreadable' };
      const snap = await orders.where('uid', '==', id).get();
      const docs = snap && Array.isArray(snap.docs) ? snap.docs : [];
      for (const d of docs) {
        const o = typeof d.data === 'function' ? d.data() || {} : {};
        if (orderPredates(o, cutoff)) return { version: VERSION_V1, reason: 'order_before_cutoff' };
      }
      return { version: VERSION_V2, reason: 'new_buyer' };
    } catch {
      return { version: VERSION_V1, reason: 'unreadable' };
    }
  }
  return { versionFor };
}

module.exports = {
  PRODUCTS,
  VERSION_V1,
  VERSION_V2,
  RECHECK_SKU,
  RECHECK_BASE_INR,
  EXTRA_FIELD,
  BOARD_PASS_KEY_PREFIX,
  UNREAD_REMARKS_PER_PAPER,
  GRANDFATHER_PASS_TYPES,
  PAID_ORDER_STATES,
  policyDisabled,
  cutoffMs,
  policyLive,
  versionForTime,
  paperClassOfSeriesKey,
  paperClassOfWorksheetId,
  productIdOfSeriesKey,
  isClass12Paper,
  versionForProduct,
  productIdFor,
  includedChecks,
  boardPassKeyOf,
  extraOn,
  recheckDisabled,
  recheckOnSale,
  orderPredates,
  msOf,
  createBuyerVersionResolver,
};
