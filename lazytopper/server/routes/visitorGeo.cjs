'use strict';
/**
 * visitorGeo.cjs - POST /api/metrics/geo (VISITOR-GEO-1, owner approved 1 Dec 2026 ~18:20 IST)
 *
 * APPROXIMATE CITY ONLY. The browser asks our own Vercel edge (`GET /__geo`, middleware.ts) for the city / state / country
 * Vercel derived from the connection, and relays exactly those three strings here ONCE per tab session:
 *
 *   { city, region, country, visit }   (visit: true on the session's first call; false for a later sign-in in the same tab)
 *
 * What is stored (Admin SDK only; firestore.rules names neither collection, so browsers hit the deny-all catch-all):
 *   1. geoDaily/{IST yyyy-mm-dd}  { counts: { "<CC>|<region>|<city>|v": +1, "...|s": +1 } }  COUNTERS ONLY, no visitor record.
 *        v = a visit (tab session), s = a NEW account (Auth account <= 24 h old) seen for the first time.
 *   2. approxCities/{verified uid}  { first: {city, region, country, at}, last: {city, region, country, at} }
 *        only when the call carries a VERIFIED Firebase ID token (the uid comes from the token, never the body). Shown on the
 *        admin Students page only; in the student's export and removed on erasure (studentDataMap.ts entry `approxCities`).
 *
 * ★ NEVER STORED OR LOGGED: the IP address (used in memory only as the rate-limit key, as visitMetrics.cjs does), latitude /
 *   longitude, postal code, user agent. An anonymous visit is never linked to an account (ANALYTICS-1): the visit counter has
 *   no id, and the per-student row is written only from a signed-in call.
 * ★ STRICT INPUT: unknown fields 400; country must be 2 capital letters, region 1-3 capitals/digits (ISO 3166-2 suffix), city
 *   letters / spaces / . ' ( ) - only, <= 60 chars. Nothing is "fixed"; a bad value is refused. Missing country -> 204, nothing.
 * ★ BOUNDED: at most MAX_PLACES_PER_DAY distinct places per day per process; beyond that the place becomes "<CC>||(other)".
 * ★ RETENTION: approxCities rows whose latest sighting is more than 365 days old are deleted by a daily unref'd sweep
 *   (createApproxCitySweeper; APPROX_CITY_SWEEP_DISABLED=1 arms nothing).
 * ★ Bots 204; per-IP cap 429; KILL SWITCH VISITOR_GEO_DISABLED=1 -> 204, nothing read or written.
 */
const { clientIp, resolveTrustedHops } = require('../services/emailCode.cjs');
const { istDayKey } = require('./visitMetrics.cjs');

const VISITOR_GEO_PATH = '/api/metrics/geo';
const GEO_DAILY_COLLECTION = 'geoDaily';
const APPROX_CITIES_COLLECTION = 'approxCities';
const MAX_BODY_BYTES = 400;
const ALLOWED_KEYS = new Set(['city', 'region', 'country', 'visit']);
const COUNTRY = /^[A-Z]{2}$/;
const REGION = /^[A-Z0-9]{1,3}$/;
const CITY = /^[\p{L}\p{M}][\p{L}\p{M} .'()-]{0,59}$/u;
const OTHER_CITY = '(other)';
const MAX_PLACES_PER_DAY = 1500;
const NEW_ACCOUNT_MS = 24 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 30;
const MAX_TRACKED_IPS = 20000;
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|curl|wget|python|node-fetch|axios|go-http|java\/|httpclient|scrapy|monitor|uptime/i;

function isVisitorGeoDisabled(env) {
  return /^(1|true|on|yes)$/i.test(String((env && env.VISITOR_GEO_DISABLED) || '').trim());
}

/** PURE. -> { ok: true, data: {city, region, country, visit} } | { ok: true, data: null } (no country: store nothing) | { ok: false, error }. */
function validateGeo(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'body must be an object' };
  for (const k of Object.keys(body)) if (!ALLOWED_KEYS.has(k)) return { ok: false, error: `unknown field: ${k}` };
  if (typeof body.visit !== 'boolean') return { ok: false, error: 'bad visit' };
  for (const k of ['city', 'region', 'country']) {
    if (body[k] !== undefined && body[k] !== null && typeof body[k] !== 'string') return { ok: false, error: `bad ${k}` };
  }
  const country = body.country || '';
  if (!country) return { ok: true, data: null };
  if (!COUNTRY.test(country)) return { ok: false, error: 'bad country' };
  const region = body.region || '';
  if (region && !REGION.test(region)) return { ok: false, error: 'bad region' };
  const city = body.city || '';
  if (city && !CITY.test(city)) return { ok: false, error: 'bad city' };
  return { ok: true, data: { city: city || null, region: region || null, country, visit: body.visit } };
}

/** PURE. The geoDaily counter key for one place + metric ('v' visit, 's' sign-up). '|' cannot occur in any part (validated). */
function placeKey(place, metric) {
  return `${place.country}|${place.region || ''}|${place.city || ''}|${metric}`;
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

function hasBearer(req) {
  const h = String((req.headers && req.headers.authorization) || '');
  return /^Bearer\s+\S+/.test(h);
}

function createVisitorGeoRoutes(deps = {}) {
  const { sendJson, adminFirestore, firebaseAdmin, verifiedCaller } = deps;
  const env = deps.env || process.env;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const hits = new Map();
  const trustedHops = resolveTrustedHops(env);
  let placeDay = '';
  let placesSeen = new Set();

  function boundedPlace(day, data) {
    if (day !== placeDay) {
      placeDay = day;
      placesSeen = new Set();
    }
    const id = `${data.country}|${data.region || ''}|${data.city || ''}`;
    if (placesSeen.has(id)) return data;
    if (placesSeen.size < MAX_PLACES_PER_DAY) {
      placesSeen.add(id);
      return data;
    }
    // Past the cap BOTH region and city collapse, so a day's keys stay bounded by MAX_PLACES_PER_DAY plus at most
    // two per country (`<CC>||(other)` / `<CC>||`) per metric - far below Firestore's per-document field limit.
    return { ...data, region: null, city: data.city ? OTHER_CITY : null };
  }
  function overCap(key, nowMs) {
    let e = hits.get(key);
    if (!e || nowMs - e.start >= RATE_WINDOW_MS) {
      if (!e && hits.size >= MAX_TRACKED_IPS) hits.clear();
      e = { start: nowMs, count: 0 };
      hits.set(key, e);
    }
    e.count += 1;
    return e.count > RATE_MAX;
  }
  function noContent(res) {
    res.statusCode = 204;
    return res.end();
  }

  /** Signed-in half: first / last seen city on approxCities/{uid}. Returns true when this is the account's FIRST row AND the
   *  account is <= 24 h old (a new sign-up, counted once). Never throws to the caller's response. */
  async function stampStudent(uid, place, nowMs) {
    const ref = adminFirestore.collection(APPROX_CITIES_COLLECTION).doc(uid);
    const row = { city: place.city, region: place.region, country: place.country, at: nowMs };
    let firstRow = false;
    if (typeof adminFirestore.runTransaction === 'function') {
      await adminFirestore.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        firstRow = !(snap && snap.exists);
        tx.set(ref, firstRow ? { first: row, last: row } : { last: row }, { merge: true });
      });
    } else {
      const snap = await ref.get();
      firstRow = !(snap && snap.exists);
      await ref.set(firstRow ? { first: row, last: row } : { last: row }, { merge: true });
    }
    // ERASURE RACE (the signupSource.cjs shape): if the account vanished while we wrote, delete what we just wrote.
    let createdMs = NaN;
    try {
      const user = await firebaseAdmin.auth().getUser(uid);
      createdMs = Date.parse(user && user.metadata && user.metadata.creationTime);
    } catch (e) {
      if (e && e.code === 'auth/user-not-found') {
        await ref.delete();
        return false;
      }
      return false;
    }
    return firstRow && Number.isFinite(createdMs) && nowMs - createdMs >= 0 && nowMs - createdMs <= NEW_ACCOUNT_MS;
  }

  async function handle(req, res) {
    try {
      if (isVisitorGeoDisabled(env)) return noContent(res);
      const ua = String((req.headers && req.headers['user-agent']) || '');
      if (!ua || BOT_UA.test(ua)) return noContent(res);
      const nowMs = now();
      if (overCap(clientIp(req, trustedHops), nowMs)) return sendJson(res, 429, { ok: false, error: 'too many requests' });
      if (!adminFirestore || typeof adminFirestore.collection !== 'function') return sendJson(res, 503, { ok: false, error: 'unavailable' });
      const read = await readBoundedJson(req, MAX_BODY_BYTES);
      if (read.tooLarge) return sendJson(res, 413, { ok: false, error: 'body too large' });
      if (read.invalid) return sendJson(res, 400, { ok: false, error: 'invalid JSON' });
      const checked = validateGeo(read.body);
      if (!checked.ok) return sendJson(res, 400, { ok: false, error: checked.error });
      if (!checked.data) return noContent(res); // no country from the edge: nothing to store
      const FV = firebaseAdmin && firebaseAdmin.firestore && firebaseAdmin.firestore.FieldValue;
      if (!FV || typeof FV.increment !== 'function') return sendJson(res, 503, { ok: false, error: 'unavailable' });

      const day = istDayKey(nowMs);
      const place = boundedPlace(day, checked.data);

      // Signed-in half. A bearer that does not verify is ignored (the anonymous visit still counts); no bearer -> no lookup.
      let newSignup = false;
      if (hasBearer(req) && verifiedCaller && typeof verifiedCaller.resolveVerifiedCaller === 'function' && firebaseAdmin && typeof firebaseAdmin.auth === 'function') {
        const v = await verifiedCaller.resolveVerifiedCaller(req).catch(() => null);
        const uid = v && typeof v.uid === 'string' ? v.uid.trim() : '';
        // The per-student row keeps the city as Vercel gave it (never "(other)"); only the shared counters are bounded.
        if (uid) newSignup = await stampStudent(uid, checked.data, nowMs).catch(() => false);
      }

      const counts = {};
      if (checked.data.visit) counts[placeKey(place, 'v')] = FV.increment(1);
      if (newSignup) counts[placeKey(place, 's')] = FV.increment(1);
      if (Object.keys(counts).length > 0) await adminFirestore.collection(GEO_DAILY_COLLECTION).doc(day).set({ counts }, { merge: true });
      return noContent(res);
    } catch {
      return sendJson(res, 500, { ok: false, error: 'not recorded' });
    }
  }
  return { handle };
}

/* ── retention: the daily sweep ──────────────────────────────────────────────────────────────────────────────── */

const RETENTION_MS = 365 * 24 * 60 * 60 * 1000;
const SWEEP_BATCH = 300;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Deletes approxCities rows whose `last.at` (ms) is more than 365 days old - a single-field range query, no composite
 *  index. At most SWEEP_BATCH per run; the next run takes the rest. Returns { deleted }. Throws only if a read fails. */
async function purgeStaleApproxCities(db, nowMs) {
  const snap = await db.collection(APPROX_CITIES_COLLECTION).where('last.at', '<=', nowMs - RETENTION_MS).limit(SWEEP_BATCH).get();
  const docs = [];
  snap.forEach((d) => docs.push(d));
  for (const d of docs) await d.ref.delete();
  return { deleted: docs.length };
}

/** The daily timer (unref'd): one run a minute after boot, then every 24 h. APPROX_CITY_SWEEP_DISABLED=1 arms nothing. */
function createApproxCitySweeper({ db, env = process.env, now = () => Date.now(), log = () => {}, setTimeoutFn = setTimeout, setIntervalFn = setInterval } = {}) {
  async function runOnce() {
    if (!db) return { deleted: 0 };
    try {
      const r = await purgeStaleApproxCities(db, now());
      if (r.deleted) log(`[visitor-geo] deleted ${r.deleted} city row(s) not seen for a year`);
      return r;
    } catch (e) {
      log(`[visitor-geo] retention sweep failed: ${(e && e.code) || 'error'}`);
      return { deleted: 0, failed: true };
    }
  }
  function start() {
    if (require('../services/stagingMode.cjs').isStaging(env)) { require('../services/stagingMode.cjs').logSuppressed('visitor-geo sweeper (scheduler not armed)'); return null; } // STAGING-SWITCH-1
    if (!db || /^(1|true|on|yes)$/i.test(String((env && env.APPROX_CITY_SWEEP_DISABLED) || '').trim())) {
      log('[visitor-geo] retention sweep OFF');
      return null;
    }
    const first = setTimeoutFn(() => void runOnce(), 60 * 1000);
    const every = setIntervalFn(() => void runOnce(), DAY_MS);
    if (first && typeof first.unref === 'function') first.unref();
    if (every && typeof every.unref === 'function') every.unref();
    log('[visitor-geo] retention sweep ON (daily)');
    return { first, every };
  }
  return { start, runOnce };
}

let mounted = null;
/** The ONE-LINE mount used by server/index.cjs; built once, on the first request. */
function handleVisitorGeoRequest(req, res, deps) {
  if (!mounted) mounted = createVisitorGeoRoutes(deps);
  return mounted.handle(req, res);
}

module.exports = {
  createVisitorGeoRoutes,
  handleVisitorGeoRequest,
  createApproxCitySweeper,
  purgeStaleApproxCities,
  RETENTION_MS,
  validateGeo,
  placeKey,
  isVisitorGeoDisabled,
  VISITOR_GEO_PATH,
  GEO_DAILY_COLLECTION,
  APPROX_CITIES_COLLECTION,
  MAX_PLACES_PER_DAY,
  OTHER_CITY,
  RATE_MAX,
};
