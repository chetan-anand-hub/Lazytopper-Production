'use strict';
/**
 * adminGrantSeries - ADMIN-GRANT-SERIES-1: POST /api/admin/grant-series
 *
 *   body: { uid, sku, requestId }   exactly these keys: anything else (a price, an amount, a date) is a 400, never ignored
 *   200 { ok, replayed, alreadyOwned, grant }   400 bad input   404 no such account   409 not possible (with a code)
 *   401 / 403 / 503 from the admin gate
 *
 * ★★ ADMIN-ONLY, THROUGH THE ONE SHARED GATE, exactly as adminExtendPremium.cjs: `requireAdmin` is index.cjs's
 * adminTelemetryRoutes.requireFirebaseAdmin (a verified Firebase ID token whose uid is in ADMIN_FIREBASE_UIDS). It runs FIRST,
 * before the body is read; a missing gate is a 503. What is written, and that it is never a sale: services/adminGrantSeries.cjs.
 */
const { grantSeriesFree, SeriesGrantInputError, SeriesGrantRefusedError } = require('../services/adminGrantSeries.cjs');

const ADMIN_GRANT_SERIES_PATH = '/api/admin/grant-series';
const NO_STORE = Object.freeze({ 'Cache-Control': 'no-store' });
const ALLOWED_KEYS = new Set(['uid', 'sku', 'requestId']);

function createAdminGrantSeriesRoutes(deps = {}) {
  const { sendJson, sendJsonWithHeaders, readJson, adminFirestore, firebaseAdmin, requireAdmin, now = () => Date.now() } = deps;

  function send(res, status, body) {
    if (typeof sendJsonWithHeaders === 'function') return sendJsonWithHeaders(res, status, body, NO_STORE);
    return sendJson(res, status, body);
  }

  async function handle(req, res) {
    try {
      // ★ THE GATE RUNS FIRST - before the body is read or anything is touched.
      if (typeof requireAdmin !== 'function') {
        return send(res, 503, { ok: false, error: 'Admin endpoints disabled: admin gate not configured' });
      }
      const auth = await requireAdmin(req);
      if (!auth || !auth.ok || !auth.uid) {
        return send(res, (auth && auth.status) || 503, { ok: false, error: (auth && auth.error) || 'Admin auth unavailable' });
      }
      if (!adminFirestore || !firebaseAdmin || typeof firebaseAdmin.auth !== 'function') {
        return send(res, 503, { ok: false, error: 'firebase-admin is not initialised on this deploy' });
      }
      let body;
      try {
        body = await readJson(req);
      } catch {
        return send(res, 400, { ok: false, error: 'Invalid JSON' });
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return send(res, 400, { ok: false, error: 'body must be an object' });
      const unknown = Object.keys(body).find((k) => !ALLOWED_KEYS.has(k));
      if (unknown !== undefined) return send(res, 400, { ok: false, error: 'only uid, sku and requestId are accepted' });
      const result = await grantSeriesFree(
        { uid: body.uid, sku: body.sku, requestId: body.requestId, adminUid: auth.uid, nowMs: now() },
        { firestore: adminFirestore, auth: firebaseAdmin.auth() },
      );
      return send(res, 200, { ok: true, ...result });
    } catch (e) {
      if (e instanceof SeriesGrantInputError) return send(res, 400, { ok: false, error: e.message });
      if (e instanceof SeriesGrantRefusedError) return send(res, e.status, { ok: false, error: e.message, code: e.code });
      console.error('[grant-series] failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'The series could not be given' });
    }
  }

  return { handle };
}

/** The ONE-LINE mount used by server/index.cjs, built once on the first request. */
let mounted = null;
function handleAdminGrantSeries(req, res, deps) {
  if (!mounted) mounted = createAdminGrantSeriesRoutes(deps);
  return mounted.handle(req, res);
}

module.exports = { createAdminGrantSeriesRoutes, handleAdminGrantSeries, ADMIN_GRANT_SERIES_PATH };
