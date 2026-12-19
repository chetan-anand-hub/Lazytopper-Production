/**
 * signupSource.cjs — POST /api/signup-source (SOURCE-1)
 *
 * Records, ONCE, where a brand-new account came from: the coarse landing source the
 * client kept in this tab's sessionStorage (src/analytics/visitSource.ts) and sends right
 * after sign-up. Read by the admin Students page (adminStudents.cjs) as the Source column.
 *
 * ★★ OWNER RULING 12 Oct 2026 13:16 IST (DECISION 107c): a single-visit source capture is
 * a narrow exception to the cookieless rule. This is the SERVER half of its limits:
 *   - it accepts ONLY the coarse fields below; an unknown key is a 400, and so is a gclid /
 *     fbclid VALUE (they are booleans — a click id is never stored);
 *   - it is keyed on the VERIFIED uid, never a body field, and only for an Auth account
 *     created <= 15 minutes ago (Auth metadata `creationTime`), so the source of an old
 *     account cannot be written, or rewritten, later;
 *   - the write is CREATE-ONLY: a second call for the same uid changes nothing;
 *   - `signupSources` is server-only. firestore.rules does NOT name it, so browsers are
 *     denied by the deny-all catch-all; only the Admin SDK reaches it.
 * It is student data (a doc per uid): mapped in studentDataMap.ts, erased and exported.
 *
 * The token is verified through the shared verifiedCaller (never parsed by hand here).
 */

const { signalsFromCookieHeader, fire: fireServerEvent } = require('../services/serverEvents.cjs'); // SERVER-EVENTS-1

const SIGNUP_SOURCE_PATH = '/api/signup-source';
const SIGNUP_SOURCES_COLLECTION = 'signupSources';

/** An account older than this can no longer have its source recorded. */
const MAX_ACCOUNT_AGE_MS = 15 * 60 * 1000;
/** A tiny body: eight coarse fields. */
const MAX_BODY_BYTES = 1024;
const MAX_CALLS_PER_WINDOW = 5;
const CALL_WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED_UIDS = 10000;

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
// ATTRIB-1: gbraid / wbraid (iOS app-campaign click ids) join gclid / fbclid. Old clients never send them; new
// clients send them only when true. Stored as booleans only, and only when true.
const ALLOWED_KEYS = new Set(['ref', ...UTM_KEYS, 'utm_term', 'landing', 'gclid', 'fbclid', 'gbraid', 'wbraid']);
const UTM_MAX = 64;
const UTM_CHARSET = /^[A-Za-z0-9_.\-{}]+$/;
// SOURCE-3 (owner, 18 Nov 2026): utm_term = the Google Ads keyword; same charset with single spaces between words, optional.
const UTM_TERM_CHARSET = /^[A-Za-z0-9_.\-{}]+(?: [A-Za-z0-9_.\-{}]+)*$/;
const HOST_CHARSET = /^[a-z0-9.-]{1,253}$/;
const LANDING_CHARSET = /^\/[A-Za-z0-9_\-./:]*$/;
const LANDING_MAX = 200;

/**
 * Validate the body. Returns `{ ok: true, data }` (every field present, normalised) or
 * `{ ok: false, error }`. Strict by design: it does not trim, truncate or "fix" anything.
 */
function validateSource(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'body must be an object' };
  }
  for (const key of Object.keys(body)) {
    if (!ALLOWED_KEYS.has(key)) return { ok: false, error: `unknown field: ${key}` };
  }
  const data = {};

  const ref = body.ref === undefined ? null : body.ref;
  if (ref !== null && (typeof ref !== 'string' || !HOST_CHARSET.test(ref))) {
    return { ok: false, error: 'ref must be a hostname or null' };
  }
  data.ref = ref;

  for (const key of UTM_KEYS) {
    const v = body[key] === undefined ? null : body[key];
    if (v !== null && (typeof v !== 'string' || v.length === 0 || v.length > UTM_MAX || !UTM_CHARSET.test(v))) {
      return { ok: false, error: `${key} must be up to ${UTM_MAX} characters of [A-Za-z0-9_.-{}] or null` };
    }
    data[key] = v;
  }

  // SOURCE-3: optional; absent = not stored at all, so a doc from an older client keeps its exact old shape.
  if (body.utm_term !== undefined && body.utm_term !== null) {
    const t = body.utm_term;
    if (typeof t !== 'string' || t.length === 0 || t.length > UTM_MAX || !UTM_TERM_CHARSET.test(t)) {
      return { ok: false, error: `utm_term must be up to ${UTM_MAX} characters of [A-Za-z0-9_.-{}] with single spaces, or null` };
    }
    data.utm_term = t;
  }

  const landing = body.landing === undefined ? '/' : body.landing;
  if (typeof landing !== 'string' || landing.length > LANDING_MAX || !LANDING_CHARSET.test(landing)) {
    return { ok: false, error: 'landing must be a path without query or hash' };
  }
  data.landing = landing;

  for (const key of ['gclid', 'fbclid']) {
    const v = body[key] === undefined ? false : body[key];
    if (typeof v !== 'boolean') return { ok: false, error: `${key} must be a boolean (never the value)` };
    data[key] = v;
  }
  // ATTRIB-1: optional; absent = not stored at all, so a doc from an old client keeps its exact old shape.
  for (const key of ['gbraid', 'wbraid']) {
    if (body[key] === undefined) continue;
    if (typeof body[key] !== 'boolean') return { ok: false, error: `${key} must be a boolean (never the value)` };
    if (body[key] === true) data[key] = true;
  }
  return { ok: true, data };
}

/** Read the body with a hard byte cap. Resolves `{ tooLarge }`, `{ invalid }` or `{ body }`. */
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
    if (Number.isFinite(declared) && declared > maxBytes) {
      finish({ tooLarge: true });
      return;
    }
    const chunks = [];
    let bytes = 0;
    req.on('data', (chunk) => {
      if (done) return;
      bytes += chunk.length;
      if (bytes > maxBytes) {
        finish({ tooLarge: true });
        return;
      }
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

function isAlreadyExists(e) {
  if (!e) return false;
  return e.code === 6 || e.code === 'already-exists' || /already exists/i.test(String(e.message || ''));
}

function createSignupSourceRoutes(deps = {}) {
  const { sendJson, verifiedCaller, firebaseAdmin, adminFirestore, serverEvents } = deps;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const callsByUid = new Map();

  function overCap(uid, nowMs) {
    let entry = callsByUid.get(uid);
    if (!entry || nowMs - entry.start >= CALL_WINDOW_MS) {
      if (!entry && callsByUid.size >= MAX_TRACKED_UIDS) {
        for (const [k, v] of callsByUid) {
          if (nowMs - v.start >= CALL_WINDOW_MS) callsByUid.delete(k);
        }
        if (callsByUid.size >= MAX_TRACKED_UIDS) callsByUid.clear();
      }
      entry = { start: nowMs, count: 0 };
      callsByUid.set(uid, entry);
    }
    entry.count += 1;
    return entry.count > MAX_CALLS_PER_WINDOW;
  }

  /**
   * Is the Auth account still there AFTER the write? If it was erased while this request
   * was in flight, delete the document just written. Any lookup failure other than
   * `auth/user-not-found` leaves the write alone (it cannot tell "erased" from a network
   * blip, and the document is created only for a verified, <= 15-minute-old account).
   */
  async function undoIfAccountErased(uid, ref) {
    try {
      await firebaseAdmin.auth().getUser(uid);
    } catch (e) {
      if (!e || e.code !== 'auth/user-not-found') return;
      await ref.delete();
    }
  }

  async function handleSignupSource(req, res) {
    try {
      if (!verifiedCaller || !firebaseAdmin || typeof firebaseAdmin.auth !== 'function' || !adminFirestore) {
        return sendJson(res, 503, { ok: false, error: 'source recording unavailable' });
      }
      const verification = await verifiedCaller.resolveVerifiedCaller(req);
      const uid = verification && typeof verification.uid === 'string' ? verification.uid.trim() : '';
      if (!uid) return sendJson(res, 401, { ok: false, error: 'Unauthorized: valid ID token required' });

      const nowMs = now();
      if (overCap(uid, nowMs)) return sendJson(res, 429, { ok: false, error: 'too many requests' });

      const read = await readBoundedJson(req, MAX_BODY_BYTES);
      if (read.tooLarge) return sendJson(res, 413, { ok: false, error: 'body too large' });
      if (read.invalid) return sendJson(res, 400, { ok: false, error: 'invalid JSON' });
      const checked = validateSource(read.body);
      if (!checked.ok) return sendJson(res, 400, { ok: false, error: checked.error });

      // ★ THE AGE CHECK — what stops an old account's source being written later.
      let createdMs = NaN;
      let authUser = null;
      try {
        const user = await firebaseAdmin.auth().getUser(uid);
        createdMs = Date.parse(user && user.metadata && user.metadata.creationTime);
        authUser = user;
      } catch {
        return sendJson(res, 401, { ok: false, error: 'Unauthorized: account not found' });
      }
      const age = nowMs - createdMs;
      if (!Number.isFinite(age) || age > MAX_ACCOUNT_AGE_MS) {
        return sendJson(res, 409, { ok: false, error: 'account too old to record a source' });
      }

      const FieldValue = firebaseAdmin.firestore && firebaseAdmin.firestore.FieldValue;
      if (!FieldValue) throw new Error('firestore FieldValue unavailable');
      const ref = adminFirestore.collection(SIGNUP_SOURCES_COLLECTION).doc(uid);
      let createdNow = false;
      try {
        // ★ CREATE-ONLY: an existing doc is never overwritten.
        await ref.create({ ...checked.data, capturedAt: FieldValue.serverTimestamp() });
        createdNow = true;
      } catch (e) {
        if (!isAlreadyExists(e)) throw e;
      }
      // ★ THE ERASURE RACE (FU-SIGNUPSOURCE-ERASURE-RACE). The account was checked BEFORE
      // the write; an erasure that completes in between (Auth account included) would leave
      // this document behind. Re-check AFTER the write and, if the account is gone, delete
      // what was just written — the same shape as studentActivity.cjs `undoIfAccountErased`.
      // The student asked to be forgotten, so the answer is still 204: nothing to retry.
      await undoIfAccountErased(uid, ref);
      // SERVER-EVENTS-1: Meta CompleteRegistration, ONCE per new account (the create-only doc is the once-marker). Fire and
      // forget AFTER the answer's work is done; it can neither fail nor delay this response. Signals: the Cookie header only.
      if (createdNow && serverEvents) {
        const signals = signalsFromCookieHeader(req && req.headers && req.headers.cookie);
        const ua = String((req && req.headers && req.headers['user-agent']) || '').slice(0, 300);
        const ip = String((req && req.headers && req.headers['x-forwarded-for']) || '').split(',')[0].trim();
        fireServerEvent(() =>
          serverEvents.registration({
            uid,
            email: authUser && authUser.email,
            phone: authUser && authUser.phoneNumber,
            signals: { ...signals, ...(ua ? { ua } : {}), ...(/^[0-9a-fA-F:.]{3,45}$/.test(ip) ? { ip } : {}) },
          }),
        );
      }
      res.statusCode = 204;
      return res.end();
    } catch {
      return sendJson(res, 500, { ok: false, error: 'source not recorded' });
    }
  }

  /**
   * C12-SIGNUP-FLOW-1 — POST /api/signup-landing { path }: the FIRST page a brand-new account was sent to after sign-up
   * (owner question: "visitors from the Class 12 ad group — which pages do they land on after sign-up?"). Same limits as
   * the source: verified uid only, account <= SIGNUP_LANDING_MAX_AGE_MS old, a path only (no query, no hash), and ONCE:
   * it is added to the account's EXISTING signupSources/{uid} as `postSignupLanding` and never rewritten. No source doc
   * yet (the source POST is still in flight) -> 404, which the client retries once; an account that never had a source
   * recorded keeps none (the GA4 `post_signup_landing` event still counts it).
   */
  async function handleSignupLanding(req, res) {
    try {
      if (!verifiedCaller || !firebaseAdmin || typeof firebaseAdmin.auth !== 'function' || !adminFirestore) {
        return sendJson(res, 503, { ok: false, error: 'landing recording unavailable' });
      }
      const verification = await verifiedCaller.resolveVerifiedCaller(req);
      const uid = verification && typeof verification.uid === 'string' ? verification.uid.trim() : '';
      if (!uid) return sendJson(res, 401, { ok: false, error: 'Unauthorized: valid ID token required' });
      const nowMs = now();
      if (overCap(uid, nowMs)) return sendJson(res, 429, { ok: false, error: 'too many requests' });
      const read = await readBoundedJson(req, MAX_BODY_BYTES);
      if (read.tooLarge) return sendJson(res, 413, { ok: false, error: 'body too large' });
      if (read.invalid) return sendJson(res, 400, { ok: false, error: 'invalid JSON' });
      const checked = validateLanding(read.body);
      if (!checked.ok) return sendJson(res, 400, { ok: false, error: checked.error });
      let createdMs = NaN;
      try {
        const user = await firebaseAdmin.auth().getUser(uid);
        createdMs = Date.parse(user && user.metadata && user.metadata.creationTime);
      } catch {
        return sendJson(res, 401, { ok: false, error: 'Unauthorized: account not found' });
      }
      const age = nowMs - createdMs;
      if (!Number.isFinite(age) || age > SIGNUP_LANDING_MAX_AGE_MS) {
        return sendJson(res, 409, { ok: false, error: 'account too old to record a landing' });
      }
      const ref = adminFirestore.collection(SIGNUP_SOURCES_COLLECTION).doc(uid);
      const snap = await ref.get();
      if (!snap || !snap.exists) return sendJson(res, 404, { ok: false, error: 'no source recorded yet' });
      const data = snap.data() || {};
      if (typeof data.postSignupLanding !== 'string') {
        const FieldValue = firebaseAdmin.firestore && firebaseAdmin.firestore.FieldValue;
        await ref.update({ postSignupLanding: checked.path, ...(FieldValue ? { postSignupAt: FieldValue.serverTimestamp() } : {}) });
      }
      res.statusCode = 204;
      return res.end();
    } catch {
      return sendJson(res, 500, { ok: false, error: 'landing not recorded' });
    }
  }

  return { handleSignupSource, handleSignupLanding };
}

/** C12-SIGNUP-FLOW-1: how long after account creation the post-sign-up landing may still be recorded. */
const SIGNUP_LANDING_MAX_AGE_MS = 30 * 60 * 1000;

/** PURE. { path } only, a path in the landing charset (no query / hash), <= LANDING_MAX. */
function validateLanding(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'body must be an object' };
  for (const key of Object.keys(body)) if (key !== 'path') return { ok: false, error: `unknown field: ${key}` };
  const p = body.path;
  if (typeof p !== 'string' || p.length === 0 || p.length > LANDING_MAX || !LANDING_CHARSET.test(p)) {
    return { ok: false, error: 'path must be a path without query or hash' };
  }
  return { ok: true, path: p };
}

/** The ONE-LINE mount used by server/index.cjs; built once, on the first request. */
let mounted = null;
function handleSignupSourceRequest(req, res, deps) {
  if (!mounted) mounted = createSignupSourceRoutes(deps);
  return mounted.handleSignupSource(req, res);
}

function handleSignupLandingRequest(req, res, deps) {
  if (!mounted) mounted = createSignupSourceRoutes(deps);
  return mounted.handleSignupLanding(req, res);
}

module.exports = {
  createSignupSourceRoutes,
  handleSignupSourceRequest,
  handleSignupLandingRequest,
  validateLanding,
  SIGNUP_LANDING_MAX_AGE_MS,
  validateSource,
  SIGNUP_SOURCE_PATH,
  SIGNUP_SOURCES_COLLECTION,
  MAX_ACCOUNT_AGE_MS,
  MAX_BODY_BYTES,
  MAX_CALLS_PER_WINDOW,
};
