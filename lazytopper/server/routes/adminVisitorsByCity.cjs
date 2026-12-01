'use strict';
/**
 * adminVisitorsByCity.cjs - GET /api/admin/visitors-by-city?days=7|30 (VISITOR-GEO-1, owner approved 1 Dec 2026)
 *
 * "Visitors by city" on /admin/students. Per APPROXIMATE place (country | state | city), over the last N IST days:
 *   visits     geoDaily counters 'v' (one per tab session; visitorGeo.cjs)
 *   signups    geoDaily counters 's' (a NEW account's first located session; visitorGeo.cjs)
 *   checkouts  payOrders created in the window (any status) - city of the ordering ACCOUNT (approxCities/{uid}.last)
 *   paidOrders / buyers / revenueInr   payOrders status 'paid' + paymentId + paidAt in the window (the adminPurchases.cjs
 *              definition of "paid"; revenue = amountPaise / 100, GST-inclusive); buyers = distinct uids
 * Orders are read here and joined to the account's city at READ time, so the payment paths are untouched (additive only).
 * An order with no uid (a guest checkout not yet claimed) or whose account has no city lands in the "unknown" row - never guessed.
 * Admin accounts (ADMIN_FIREBASE_UIDS) are excluded from the order columns.
 *
 * ADMIN-ONLY through the shared requireAdmin gate (ADMIN_FIREBASE_UIDS), which runs FIRST - nothing is read before it. Read-only.
 * Returns places and counts only: no uid, email, phone, order id or payment id ever leaves.
 */
const { istDayKey } = require('./visitMetrics.cjs');
const { GEO_DAILY_COLLECTION, APPROX_CITIES_COLLECTION } = require('./visitorGeo.cjs');

const ADMIN_VISITORS_BY_CITY_PATH = '/api/admin/visitors-by-city';
const PAY_ORDERS = 'payOrders';
const ALLOWED_DAYS = Object.freeze([7, 30]);
const ORDER_READ_CAP = 2000;
const GET_ALL_CHUNK = 100;
const NO_STORE = Object.freeze({ 'Cache-Control': 'no-store' });

const msOf = (v) => (v instanceof Date ? v.getTime() : v && typeof v.toMillis === 'function' ? v.toMillis() : typeof v === 'number' && Number.isFinite(v) ? v : null);

function adminUidSet(env) {
  return new Set(String((env && env.ADMIN_FIREBASE_UIDS) || '').split(',').map((s) => s.trim()).filter(Boolean));
}

function parseDays(url) {
  let d = 7;
  try {
    d = Number(new URL(String(url || ''), 'http://x').searchParams.get('days') || 7);
  } catch {
    d = 7;
  }
  return ALLOWED_DAYS.includes(d) ? d : 7;
}

function dayKeys(nowMs, days) {
  const out = [];
  for (let i = 0; i < days; i += 1) out.push(istDayKey(nowMs - i * 86400000));
  return out;
}

const UNKNOWN = '||';
const placeIdOf = (p) => (p && p.country ? `${p.country}|${p.region || ''}|${p.city || ''}` : UNKNOWN);
function placeOfRow(row) {
  const pick = row && typeof row === 'object' ? (row.last && typeof row.last === 'object' ? row.last : row.first) : null;
  if (!pick || typeof pick.country !== 'string' || !/^[A-Z]{2}$/.test(pick.country)) return null;
  return { country: pick.country, region: typeof pick.region === 'string' ? pick.region : null, city: typeof pick.city === 'string' ? pick.city : null };
}

/**
 * PURE. counts = array of geoDaily `counts` maps; orders = [{ uid, createdMs, paid, paidMs, amountInr }];
 * placeByUid = { uid: {country, region, city} | null }. -> { rows, totals } (rows by visits desc).
 */
function aggregateVisitorsByCity(counts, orders, placeByUid, fromMs) {
  const map = new Map();
  const rowFor = (id) => {
    let r = map.get(id);
    if (!r) {
      const [country, region, city] = id.split('|');
      r = { country: country || null, region: region || null, city: city || null, visits: 0, signups: 0, checkouts: 0, paidOrders: 0, buyerSet: new Set(), revenueInr: 0 };
      map.set(id, r);
    }
    return r;
  };
  for (const c of counts) {
    if (!c || typeof c !== 'object') continue;
    for (const [key, raw] of Object.entries(c)) {
      const n = Number(raw);
      if (!Number.isFinite(n) || n <= 0) continue;
      const parts = key.split('|');
      if (parts.length !== 4 || !/^[A-Z]{2}$/.test(parts[0])) continue;
      const id = parts.slice(0, 3).join('|');
      if (parts[3] === 'v') rowFor(id).visits += n;
      else if (parts[3] === 's') rowFor(id).signups += n;
    }
  }
  for (const o of orders) {
    const place = o.uid ? placeByUid[o.uid] || null : null;
    const r = rowFor(placeIdOf(place));
    if (Number.isFinite(o.createdMs) && o.createdMs >= fromMs) r.checkouts += 1;
    if (o.paid && Number.isFinite(o.paidMs) && o.paidMs >= fromMs) {
      r.paidOrders += 1;
      if (o.uid) r.buyerSet.add(o.uid);
      if (Number.isFinite(o.amountInr)) r.revenueInr += o.amountInr;
    }
  }
  const rows = [...map.values()].map(({ buyerSet, ...r }) => ({ ...r, buyers: buyerSet.size, revenueInr: Math.round(r.revenueInr * 100) / 100 }));
  rows.sort((a, b) => b.visits - a.visits || b.revenueInr - a.revenueInr || String(a.city).localeCompare(String(b.city)));
  const totals = rows.reduce(
    (t, r) => ({ visits: t.visits + r.visits, signups: t.signups + r.signups, checkouts: t.checkouts + r.checkouts, paidOrders: t.paidOrders + r.paidOrders, buyers: t.buyers + r.buyers, revenueInr: Math.round((t.revenueInr + r.revenueInr) * 100) / 100 }),
    { visits: 0, signups: 0, checkouts: 0, paidOrders: 0, buyers: 0, revenueInr: 0 },
  );
  return { rows, totals };
}

function createAdminVisitorsByCityRoutes(deps = {}) {
  const { sendJson, sendJsonWithHeaders, adminFirestore, requireAdmin } = deps;
  const env = deps.env || process.env;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const send = (res, status, body) => (typeof sendJsonWithHeaders === 'function' ? sendJsonWithHeaders(res, status, body, NO_STORE) : sendJson(res, status, body));

  async function readPlaces(uids) {
    const out = Object.create(null);
    for (let i = 0; i < uids.length; i += GET_ALL_CHUNK) {
      const chunk = uids.slice(i, i + GET_ALL_CHUNK);
      try {
        const snaps = await adminFirestore.getAll(...chunk.map((u) => adminFirestore.collection(APPROX_CITIES_COLLECTION).doc(u)));
        chunk.forEach((u, j) => {
          out[u] = snaps[j] && snaps[j].exists ? placeOfRow(snaps[j].data()) : null;
        });
      } catch {
        for (const u of chunk) out[u] = null;
      }
    }
    return out;
  }

  async function handle(req, res) {
    try {
      if (typeof requireAdmin !== 'function') return send(res, 503, { ok: false, error: 'Admin endpoints disabled: admin gate not configured' });
      const auth = await requireAdmin(req);
      if (!auth || !auth.ok || !auth.uid) return send(res, (auth && auth.status) || 503, { ok: false, error: (auth && auth.error) || 'Admin auth unavailable' });
      if (!adminFirestore) return send(res, 503, { ok: false, error: 'firebase-admin Firestore is not initialised on this deploy' });
      const nowMs = now();
      const days = parseDays(req.url);
      const keys = dayKeys(nowMs, days);
      // The window starts at 00:00 IST of the oldest day, matching the counters' day keys.
      const fromMs = Date.parse(`${keys[keys.length - 1]}T00:00:00+05:30`);

      const [snaps, created, paid] = await Promise.all([
        Promise.all(keys.map((k) => adminFirestore.collection(GEO_DAILY_COLLECTION).doc(k).get())),
        adminFirestore.collection(PAY_ORDERS).where('createdAt', '>=', new Date(fromMs)).orderBy('createdAt', 'desc').limit(ORDER_READ_CAP).get(),
        adminFirestore.collection(PAY_ORDERS).where('paidAt', '>=', new Date(fromMs)).orderBy('paidAt', 'desc').limit(ORDER_READ_CAP).get(),
      ]);
      const counts = snaps.filter((s) => s && s.exists).map((s) => (s.data() || {}).counts);
      const admins = adminUidSet(env);
      const byId = new Map();
      const take = (d) => {
        if (byId.has(d.id)) return;
        const v = d.data() || {};
        const uid = typeof v.uid === 'string' && v.uid ? v.uid : null;
        if (uid && admins.has(uid)) return;
        const paidMs = msOf(v.paidAt);
        byId.set(d.id, {
          uid,
          createdMs: msOf(v.createdAt),
          paid: v.status === 'paid' && typeof v.paymentId === 'string' && !!v.paymentId && paidMs !== null,
          paidMs,
          amountInr: Number.isFinite(v.amountPaise) ? v.amountPaise / 100 : null,
        });
      };
      created.docs.forEach(take);
      paid.docs.forEach(take);
      const orders = [...byId.values()];
      const uids = [...new Set(orders.map((o) => o.uid).filter(Boolean))];
      const placeByUid = await readPlaces(uids);
      const out = aggregateVisitorsByCity(counts, orders, placeByUid, fromMs);
      return send(res, 200, {
        ok: true,
        days,
        from: keys[keys.length - 1],
        to: keys[0],
        ...out,
        truncated: created.docs.length >= ORDER_READ_CAP || paid.docs.length >= ORDER_READ_CAP,
      });
    } catch {
      return send(res, 500, { ok: false, error: 'Visitors by city failed' });
    }
  }
  return { handle };
}

let mounted = null;
function handleAdminVisitorsByCity(req, res, deps) {
  if (!mounted) mounted = createAdminVisitorsByCityRoutes(deps);
  return mounted.handle(req, res);
}

module.exports = { createAdminVisitorsByCityRoutes, handleAdminVisitorsByCity, aggregateVisitorsByCity, parseDays, placeOfRow, ADMIN_VISITORS_BY_CITY_PATH };
