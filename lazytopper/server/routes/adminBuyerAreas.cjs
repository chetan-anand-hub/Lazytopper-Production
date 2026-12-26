'use strict';
/**
 * adminBuyerAreas - BUYER-GEO-1 (owner approved 1 Dec 2026). Paying buyers by state / PIN area, for ad city targeting.
 *
 *   GET /api/admin/purchases/buyer-areas?from=YYYY-MM-DD&to=YYYY-MM-DD[&format=csv]     READ-ONLY, ADMIN-ONLY
 *
 * ★★ ADMIN-ONLY, THROUGH THE ONE SHARED GATE. `requireAdmin` is adminTelemetry's `requireFirebaseAdmin` (ADMIN_FIREBASE_UIDS),
 *   handed in by index.cjs exactly as for /api/admin/purchases. It runs FIRST, before the query string is parsed or anything is
 *   read; a missing gate is a 503, so the route cannot fall open by being mounted wrong.
 *
 * ★★ COUNTS AND REVENUE ONLY. The response carries NO name, email, phone, order id, payment id or uid. Buyers are told apart
 *   in memory only (uid, or the guest's normalised phone / email) and only their COUNT leaves this module.
 *
 * ★★ K-ANONYMITY (K_MIN = 3). A full 6-digit PIN is shown only when at least 3 DISTINCT buyers share it in the window. Every
 *   other PIN is rolled up into its 3-digit prefix (the postal sorting district) as one `prefix` row. Orders with a state but
 *   no PIN are `state` rows; paid orders with neither are a single `unknown` count.
 *
 * WHERE THE DATA COMES FROM (read, not guessed): `payOrders/{id}.gstBuyer = { stateCode, pin? }`, written by
 *   gstInvoice.cjs gstBuyerFromBody (state code checked against GST_STATES, PIN format /^[1-9][0-9]{5}$/) at checkout
 *   (payments.cjs / parentPay.cjs / guestPay.cjs) or after payment (gstOrderDetails.cjs, gstBackdate.cjs).
 *
 * WHAT COUNTS AS A PAID ORDER - the same rule as adminPurchases.cjs: status 'paid' + a string paymentId + a finite paidAt +
 *   a uid; plus guest money received but not yet granted (status paid_unclaimed / claimed, payer 'guest', a paymentId), dated
 *   by guestPaidAt (a claimed guest order is also dated by guestPaidAt, as in the admin totals). EXCLUDED: admin and
 *   TEST_ACCOUNT_EMAILS accounts (adminPurchases' flag), duplicate purchases (`duplicate: true` or status duplicate_purchase -
 *   never read), refunded (refunded / refundedAt / gstBackdate.status 'refunded', as gstInvoice backdateExclusion), revoked
 *   (revokedAt), and erased (uid 'erased' or status erased_unclaimed - never read).
 *
 * ★ BOUNDED. One paidAt range read (at most READ_CAP docs) plus one equality read per guest status (GUEST_READ_CAP each);
 *   `truncated: true` says when a cap was hit. Single-field range / equality queries only (no composite index).
 */
const { istDayKey } = require('../services/rateLimiter.cjs');
const { istDayStartMs, addIstDays } = require('./adminStudents.cjs');
const { normaliseEmail, normaliseIndianMobile } = require('../services/guestPay.cjs');
const { stateByCode, isValidPin } = require('../services/gstInvoice.cjs');
const { adminUidSet, testEmailSet } = require('./adminPurchases.cjs');

const ADMIN_BUYER_AREAS_PATH = '/api/admin/purchases/buyer-areas';
const PAY_ORDERS_COLLECTION = 'payOrders';
const K_MIN = 3;
const DEFAULT_DAYS = 30;
const MAX_DAYS = 180;
const READ_CAP = 2000;
const GUEST_READ_CAP = 300;
const GUEST_STATUSES = Object.freeze(['paid_unclaimed', 'claimed']);
const PRODUCTS = Object.freeze(['pass', 'test_series', 'test_series_c12', 'pack', 'cbq', 'topup', 'other']);
const NO_STORE = Object.freeze({ 'Cache-Control': 'no-store' });
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

const msOf = (v) => (v instanceof Date ? v.getTime() : v && typeof v.toMillis === 'function' ? v.toMillis() : typeof v === 'number' && Number.isFinite(v) ? v : null);

/** PURE. passType -> product bucket. Board Pass = month / till_boards; the Test Series passType is 'test_series' (not pack_*). */
function productOf(passType) {
  if (passType === 'month' || passType === 'till_boards') return 'pass';
  if (passType === 'test_series') return 'test_series';
  if (passType === 'test_series_c12_std' || passType === 'test_series_c12_app' || passType === 'test_series_c12_chem' || passType === 'test_series_c12_phys' || passType === 'test_series_c12_bio' || passType === 'test_series_c12_pcm_std' || passType === 'test_series_c12_pcm_app') return 'test_series_c12'; // C12-TS-SERVER-1: Class 12 Maths Test Series (Standard / Applied), never mixed with Class 10
  if (passType === 'pack_cbq') return 'cbq';
  if (typeof passType === 'string' && passType.startsWith('pack_')) return 'pack';
  if (typeof passType === 'string' && passType.startsWith('topup_')) return 'topup';
  return 'other';
}

const isDay = (s) => typeof s === 'string' && DAY_RE.test(s) && addIstDays(s, 0) === s;

/**
 * PURE. The IST date window from the query: `to` defaults to today (IST), `from` to `to` - 29 days. Inclusive, at most
 * MAX_DAYS days. null when malformed, reversed or too long.
 */
function parseRange(query, nowMs) {
  const q = query || new URLSearchParams();
  const rawTo = q.get('to');
  const rawFrom = q.get('from');
  const to = rawTo ? rawTo : istDayKey(nowMs);
  if (!isDay(to)) return null;
  const from = rawFrom ? rawFrom : addIstDays(to, -(DEFAULT_DAYS - 1));
  if (!isDay(from)) return null;
  const fromMs = istDayStartMs(from);
  const toEndMs = istDayStartMs(addIstDays(to, 1));
  const days = Math.round((toEndMs - fromMs) / 86400000);
  if (days < 1 || days > MAX_DAYS) return null;
  return { from, to, days, fromMs, toEndMs };
}

/** PURE. Why a paid order is left out, or null. `flagged` = admin + test uids, with `testEmails` (adminPurchases' rule). */
function exclusionOf(v, flagged) {
  if (v.duplicate === true || v.status === 'duplicate_purchase') return 'duplicate';
  if (v.refunded === true || v.refundedAt || (v.gstBackdate && v.gstBackdate.status === 'refunded')) return 'refunded';
  if (v.revokedAt !== undefined && v.revokedAt !== null) return 'revoked';
  if (v.uid === 'erased' || v.status === 'erased_unclaimed') return 'erased';
  const uidFlagged = (u) => typeof u === 'string' && !!u && flagged.has(u);
  const testEmail = flagged.testEmails && flagged.testEmails.size && typeof v.guestEmail === 'string' && flagged.testEmails.has(v.guestEmail.trim().toLowerCase());
  if (uidFlagged(v.uid) || uidFlagged(v.payerUid) || testEmail) return 'admin_or_test';
  return null;
}

/** In-memory buyer identity (never returned): the account uid, else the guest's normalised phone / email, else the order. */
function buyerKeyOf(v, orderId) {
  if (typeof v.uid === 'string' && v.uid) return `u:${v.uid}`;
  const phone = typeof v.guestPhone === 'string' ? normaliseIndianMobile(v.guestPhone) : null;
  if (phone) return `p:${phone}`;
  const email = typeof v.guestEmail === 'string' ? normaliseEmail(v.guestEmail) : null;
  if (email) return `e:${email}`;
  return `o:${orderId}`;
}

/**
 * PURE. A stored order -> the one fact this report keeps: { stateCode|null, pin|null, buyerKey, amountPaise, product }.
 * The state is trusted only when it is a GST state code; the PIN only when it is valid and the state is.
 */
function orderFact(v, orderId) {
  const g = v.gstBuyer && typeof v.gstBuyer === 'object' ? v.gstBuyer : null;
  const state = g && typeof g.stateCode === 'string' ? stateByCode(g.stateCode) : null;
  const pin = state && isValidPin(g.pin) ? g.pin : null;
  return {
    stateCode: state ? state.code : null,
    pin,
    buyerKey: buyerKeyOf(v, orderId),
    amountPaise: Number.isInteger(v.amountPaise) && v.amountPaise > 0 ? v.amountPaise : 0,
    product: productOf(v.passType),
  };
}

const emptyProducts = () => Object.fromEntries(PRODUCTS.map((p) => [p, 0]));
const inr = (paise) => Math.round(paise) / 100;

/**
 * PURE. Aggregate order facts into area rows with the k-anonymity roll-up. Rows are sorted by buyers, then revenue, then key.
 * Returns { rows, unknown: { paidOrders, revenueInr }, totals: { paidOrders, buyers, revenueInr } }. No identifier is kept.
 */
function aggregateBuyerAreas(facts, k = K_MIN) {
  const byPin = new Map();
  const groups = new Map();
  const unknown = { paidOrders: 0, revenuePaise: 0 };
  const allBuyers = new Set();
  let totalPaise = 0;
  const group = (key, init) => {
    if (!groups.has(key)) groups.set(key, { ...init, paidOrders: 0, buyerSet: new Set(), revenuePaise: 0, products: emptyProducts() });
    return groups.get(key);
  };
  const add = (gr, f) => {
    gr.paidOrders += 1;
    gr.buyerSet.add(f.buyerKey);
    gr.revenuePaise += f.amountPaise;
    gr.products[f.product] += 1;
  };
  for (const f of facts) {
    allBuyers.add(f.buyerKey);
    totalPaise += f.amountPaise;
    if (!f.stateCode) {
      unknown.paidOrders += 1;
      unknown.revenuePaise += f.amountPaise;
      continue;
    }
    if (!f.pin) {
      add(group(`state|${f.stateCode}`, { level: 'state', stateCode: f.stateCode, pinPrefix: null, pin: null }), f);
      continue;
    }
    const key = `${f.stateCode}|${f.pin}`;
    if (!byPin.has(key)) byPin.set(key, []);
    byPin.get(key).push(f);
  }
  for (const [key, list] of byPin) {
    const [stateCode, pin] = key.split('|');
    const buyers = new Set(list.map((f) => f.buyerKey)).size;
    const gr = buyers >= k
      ? group(`pin|${key}`, { level: 'pin', stateCode, pinPrefix: pin.slice(0, 3), pin })
      : group(`prefix|${stateCode}|${pin.slice(0, 3)}`, { level: 'prefix', stateCode, pinPrefix: pin.slice(0, 3), pin: null });
    for (const f of list) add(gr, f);
  }
  const rows = [...groups.values()].map((g) => ({
    level: g.level,
    stateCode: g.stateCode,
    stateName: (stateByCode(g.stateCode) || {}).name || g.stateCode,
    pinPrefix: g.pinPrefix,
    pin: g.pin,
    paidOrders: g.paidOrders,
    buyers: g.buyerSet.size,
    revenueInr: inr(g.revenuePaise),
    products: g.products,
  }));
  const sortKey = (r) => `${r.stateCode}|${r.pinPrefix || ''}|${r.pin || ''}|${r.level}`;
  rows.sort((a, b) => b.buyers - a.buyers || b.revenueInr - a.revenueInr || (sortKey(a) < sortKey(b) ? -1 : 1));
  return {
    rows,
    unknown: { paidOrders: unknown.paidOrders, revenueInr: inr(unknown.revenuePaise) },
    totals: { paidOrders: facts.length, buyers: allBuyers.size, revenueInr: inr(totalPaise) },
  };
}

const CSV_COLUMNS = Object.freeze(['level', 'state_code', 'state', 'pin_prefix', 'pin', 'paid_orders', 'buyers', 'revenue_inr', ...PRODUCTS]);

/** PURE. The same rows as CSV, plus one `unknown` row. Every value is a digit string or a fixed GST state name; quoted anyway. */
function buyerAreasCsv(agg) {
  const cell = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? `"${s.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"` : s;
  };
  const lines = [CSV_COLUMNS.join(',')];
  for (const r of agg.rows) {
    lines.push([r.level, r.stateCode, r.stateName, r.pinPrefix, r.pin, r.paidOrders, r.buyers, r.revenueInr.toFixed(2), ...PRODUCTS.map((p) => r.products[p])].map(cell).join(','));
  }
  lines.push(['unknown', '', '', '', '', agg.unknown.paidOrders, '', agg.unknown.revenueInr.toFixed(2), ...PRODUCTS.map(() => '')].map(cell).join(','));
  return `${lines.join('\r\n')}\r\n`;
}

function createAdminBuyerAreasRoutes(deps = {}) {
  const { sendJson, sendJsonWithHeaders, adminFirestore, firebaseAdmin, requireAdmin } = deps;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const send = (res, status, body) => (typeof sendJsonWithHeaders === 'function' ? sendJsonWithHeaders(res, status, body, NO_STORE) : sendJson(res, status, body));

  /** adminPurchases' TEST-ACCOUNTS-1 flag: ADMIN_FIREBASE_UIDS + the uids of TEST_ACCOUNT_EMAILS. Never logged or returned. */
  async function flaggedUids() {
    const set = adminUidSet();
    const emails = testEmailSet();
    set.testEmails = emails;
    if (!emails.size || !firebaseAdmin || typeof firebaseAdmin.auth !== 'function') return set;
    for (const email of emails) {
      try {
        const u = await firebaseAdmin.auth().getUserByEmail(email);
        if (u && typeof u.uid === 'string' && u.uid) set.add(u.uid);
      } catch (e) {
        if (!e || e.code !== 'auth/user-not-found') console.error('[admin-buyer-areas] test-account lookup failed:', e && e.code);
      }
    }
    return set;
  }

  async function handle(req, res) {
    try {
      // ★ THE GATE RUNS FIRST - before the query is parsed or anything is read.
      if (typeof requireAdmin !== 'function') return send(res, 503, { ok: false, error: 'Admin endpoints disabled: admin gate not configured' });
      const auth = await requireAdmin(req);
      if (!auth || !auth.ok || !auth.uid) return send(res, (auth && auth.status) || 503, { ok: false, error: (auth && auth.error) || 'Admin auth unavailable' });
      if (!adminFirestore) return send(res, 503, { ok: false, error: 'firebase-admin Firestore is not initialised on this deploy' });

      const query = new URL(req.url || '', 'http://local').searchParams;
      const range = parseRange(query, now());
      if (!range) return send(res, 400, { ok: false, error: `from and to must be IST dates YYYY-MM-DD, from <= to, at most ${MAX_DAYS} days` });
      const format = query.get('format') === 'csv' ? 'csv' : 'json';

      const coll = adminFirestore.collection(PAY_ORDERS_COLLECTION);
      const paidSnap = await coll.where('paidAt', '>=', new Date(range.fromMs)).orderBy('paidAt', 'desc').limit(READ_CAP).get();
      const guestSnaps = [];
      for (const status of GUEST_STATUSES) guestSnaps.push(await coll.where('status', '==', status).limit(GUEST_READ_CAP).get());
      const flagged = await flaggedUids();

      const facts = [];
      const excluded = { admin_or_test: 0, duplicate: 0, refunded: 0, revoked: 0, erased: 0 };
      const inWindow = (ms) => ms !== null && ms >= range.fromMs && ms < range.toEndMs;
      const take = (id, v) => {
        const why = exclusionOf(v, flagged);
        if (why) excluded[why] += 1;
        else facts.push(orderFact(v, id));
      };
      const seen = new Set();
      paidSnap.forEach((d) => {
        const v = d.data() || {};
        const paidAtMs = msOf(v.paidAt);
        if (v.status !== 'paid' || typeof v.paymentId !== 'string' || !v.paymentId || paidAtMs === null) return;
        if (typeof v.uid !== 'string' || !v.uid) return;
        const guestPaidAtMs = v.payer === 'guest' ? msOf(v.guestPaidAt) : null;
        if (!inWindow(guestPaidAtMs ?? paidAtMs)) return;
        seen.add(d.id);
        take(d.id, v);
      });
      for (const snap of guestSnaps) {
        snap.forEach((d) => {
          const v = d.data() || {};
          if (seen.has(d.id) || v.payer !== 'guest' || typeof v.paymentId !== 'string' || !v.paymentId) return;
          if (!inWindow(msOf(v.guestPaidAt))) return;
          seen.add(d.id);
          take(d.id, v);
        });
      }
      const truncated = paidSnap.size >= READ_CAP || guestSnaps.some((s) => s.size >= GUEST_READ_CAP);
      const agg = aggregateBuyerAreas(facts);

      if (format === 'csv') {
        const body = Buffer.from(`﻿${buyerAreasCsv(agg)}`, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="buyer-areas-${range.from}-to-${range.to}.csv"`,
          'Content-Length': String(body.length),
          'Cache-Control': 'no-store',
        });
        return res.end(body);
      }
      return send(res, 200, { ok: true, from: range.from, to: range.to, days: range.days, kMin: K_MIN, ...agg, excluded, truncated });
    } catch (e) {
      console.error('[admin-buyer-areas] failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'Could not read the buyer areas' });
    }
  }
  return { handle };
}

let mounted = null;
function handleAdminBuyerAreas(req, res, deps) {
  if (!mounted) mounted = createAdminBuyerAreasRoutes(deps);
  return mounted.handle(req, res);
}

module.exports = {
  ADMIN_BUYER_AREAS_PATH,
  K_MIN,
  MAX_DAYS,
  READ_CAP,
  CSV_COLUMNS,
  productOf,
  parseRange,
  exclusionOf,
  orderFact,
  aggregateBuyerAreas,
  buyerAreasCsv,
  createAdminBuyerAreasRoutes,
  handleAdminBuyerAreas,
};
