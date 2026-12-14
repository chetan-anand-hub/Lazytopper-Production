/**
 * Parent FULL-report link — PARENT-REPORT-LINK-1 (owner ruling 14 Dec 2026, option A).
 *
 * "Share full report with parents" (Me / Progress) now ALSO creates a private, read-only link, so
 * a parent sees the same report the image shows, as a page, without signing in.
 *
 *   POST /api/parent-report                    AUTH  { report }  -> { ok, token, id, expiresAt }
 *   GET  /api/parent-report                    AUTH              -> { ok, links: [...own, active] }
 *   POST /api/parent-report/full/view {token}  PUBLIC            -> { ok, report, sharedBy, expiresAt }
 *   POST /api/parent-report/:id/revoke         AUTH, owner only  -> { ok }   (:id is the list's `id`; the doc is DELETED)
 *
 * The token travels in the URL FRAGMENT of the parent's link (`/r#t=<token>`) and in a POST body, never in a
 * request path or query: it reaches no server log, Referer or analytics vendor.
 *
 * It sits beside routes/parentReport.cjs (ONE-result links, fragment tokens) and shares nothing
 * with it but the pattern: a 256-bit token, stored ONLY as its SHA-256 (`parentFullReports/{sha}`),
 * the student's `uid` as a FIELD (account export / erasure find it; it is never returned).
 *
 * WHAT IS STORED: a SNAPSHOT of exactly what the report image renders (ParentFullReport), copied
 * field by field through a strict WHITELIST. Unknown keys are dropped; numbers are clamped; every
 * string is control-char-stripped, length-capped and DROPPED if it looks like an email, a phone
 * number or a URL. No question, no answer, no email, no phone, no uid. The first name is stored
 * only if the student ticked the box (the client sends it only then) and only if it is letters.
 * The stored JSON is capped at MAX_SNAPSHOT_BYTES.
 *
 * MISSING / EXPIRED / REVOKED all answer the SAME 404 body (nothing to tell a guesser apart).
 * Every response is `Cache-Control: no-store` + `X-Robots-Tag: noindex`.
 *
 * FIRESTORE RULES: none needed. firestore.rules ends in a deny-all catch-all, and this collection
 * is reached only through the Admin SDK (like parentReports / parentPayLinks).
 */

const crypto = require('node:crypto');
const { createRateLimiter, ANONYMOUS_CLASS } = require('../services/rateLimiter.cjs');

const CREATE_PATH = '/api/parent-report';
const LIST_PATH = '/api/parent-report';
/** Limiter keys (the limiter keys on a path string; these are never routed). */
const VIEW_PATH = '/api/parent-report/full/view';
const VIEW_LIMITER_PATH = VIEW_PATH;
const REVOKE_LIMITER_PATH = '/api/parent-report/:token/revoke';

const COLLECTION = 'parentFullReports';
const LINK_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_CREATES_PER_UID_PER_DAY = 10;
const MAX_MANAGE_PER_UID_PER_DAY = 200;
const MAX_VIEWS_PER_CLIENT_PER_DAY = 300;
const CREATE_CLASS = 'parentFullReportCreate';
const MANAGE_CLASS = 'parentFullReportManage';

const MAX_REQUEST_BYTES = 24 * 1024;
const MAX_SNAPSHOT_BYTES = 20 * 1024;
const MAX_ACTIVE_LIST = 50;

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const LINK_ID_PATTERN = /^[a-f0-9]{64}$/;
const NOT_FOUND_BODY = Object.freeze({ ok: false, error: 'link_unavailable' });

const MAX_TESTS = 6;
const MAX_FIX = 3;
const MAX_BARS = 7;
const MAX_FIRST_NAME_LENGTH = 24;

function mintToken() {
  return crypto.randomBytes(32).toString('base64url');
}
function linkIdOf(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

/** FIRST name, letters only (any script). Anything else -> ''. */
function firstNameOf(v) {
  const first = String(v || '').trim().split(/\s+/)[0] || '';
  if (!first || first.length > MAX_FIRST_NAME_LENGTH) return '';
  return /^[\p{L}][\p{L}\p{M}]*$/u.test(first) ? first : '';
}

/* ── the whitelist ─────────────────────────────────────────────────────────────── */

const EMAIL_LIKE = /[^\s@]+@[^\s@]+/;
const URL_LIKE = /(https?:\/\/|www\.)/i;
/** 8+ digits once separators are removed: a phone number, an ID, a card. */
function hasLongDigitRun(s) {
  return /\d{8,}/.test(s.replace(/[\s\-().+]/g, ''));
}
/** A short, single-purpose text field, or '' (dropped) when it looks like PII. */
function text(v, max) {
  if (typeof v !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  const s = v.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s || s.length > max) return '';
  if (EMAIL_LIKE.test(s) || URL_LIKE.test(s) || hasLongDigitRun(s)) return '';
  return s;
}
/** A finite, non-negative number clamped to [0, max], one decimal. */
function num(v, max) {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return null;
  return Math.round(Math.min(v, max) * 10) / 10;
}
const int = (v, max) => {
  const n = num(v, max);
  return n === null ? null : Math.round(n);
};
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);

/**
 * Whitelist a client-sent report into the stored snapshot. Returns { snapshot } or { error }.
 * Everything not named here is dropped.
 */
function sanitizeReport(raw) {
  const r = obj(raw);
  if (!r) return { error: 'report_required' };
  const title = text(r.title, 60);
  if (!title) return { error: 'title_required' };
  const out = { title };
  const windowLabel = text(r.windowLabel, 30);
  if (windowLabel) out.windowLabel = windowLabel;
  const locked = text(r.estimateLockedLine, 120);
  if (locked) out.estimateLockedLine = locked;

  const est = obj(r.estimate);
  const lo = est ? int(est.low, 80) : null;
  const hi = est ? int(est.high, 80) : null;
  out.estimate = lo !== null && hi !== null ? { low: Math.min(lo, hi), high: Math.max(lo, hi) } : null;
  out.lastMock = int(r.lastMock, 80);

  out.tests = (Array.isArray(r.tests) ? r.tests : [])
    .slice(0, MAX_TESTS)
    .map((t) => ({ name: text(obj(t)?.name, 80), score: text(obj(t)?.score, 24) }))
    .filter((t) => t.name && t.score);

  out.fix = (Array.isArray(r.fix) ? r.fix : [])
    .slice(0, MAX_FIX)
    .map((f) => {
      const o = obj(f) || {};
      return { concept: text(o.concept, 100), chapter: text(o.chapter, 80), marks: num(o.marks, 200) };
    })
    .filter((f) => f.concept && f.marks !== null);

  const easy = obj(r.easyMarks);
  const em = easy ? num(easy.marks, 500) : null;
  out.easyMarks = em === null ? null : { marks: em, calculation: num(easy.calculation, 500) ?? 0, silly: num(easy.silly, 500) ?? 0 };
  out.leftBlank = num(r.leftBlank, 500);

  const cov = obj(r.coverage);
  const total = cov ? int(cov.total, 500) : null;
  out.coverage =
    cov && total !== null
      ? { practised: int(cov.practised, 500) ?? 0, total, strong: int(cov.strong, 500) ?? 0, needsWork: int(cov.needsWork, 500) ?? 0 }
      : null;

  const w = obj(r.week);
  if (!w) return { error: 'week_required' };
  out.week = {
    questions: int(w.questions, 100000) ?? 0,
    tests: int(w.tests, 10000) ?? 0,
    days: int(w.days, 31) ?? 0,
    noStudyDays: int(w.noStudyDays, 31) ?? 0,
    bars: (Array.isArray(w.bars) ? w.bars : []).slice(0, MAX_BARS).map((b) => {
      const o = obj(b) || {};
      const tone = o.tone === 'active' || o.tone === 'light' ? o.tone : 'none';
      return { label: text(o.label, 8), questions: int(o.questions, 100000) ?? 0, tone };
    }),
  };

  if (Buffer.byteLength(JSON.stringify(out), 'utf8') > MAX_SNAPSHOT_BYTES) return { error: 'report_too_large' };
  return { snapshot: out };
}

function toMillis(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (v instanceof Date) return Number.isFinite(v.getTime()) ? v.getTime() : null;
  if (typeof v === 'object') {
    if (typeof v.toMillis === 'function') {
      try {
        return v.toMillis();
      } catch {
        return null;
      }
    }
    if (typeof v.seconds === 'number') return v.seconds * 1000;
  }
  return null;
}

function createParentFullReportLimiter({ telemetry, now } = {}) {
  return createRateLimiter({
    telemetry,
    now,
    paidEndpoints: { [CREATE_PATH]: CREATE_CLASS, [REVOKE_LIMITER_PATH]: MANAGE_CLASS },
    limits: {
      [CREATE_CLASS]: { soft: Math.ceil(MAX_CREATES_PER_UID_PER_DAY / 2), hard: MAX_CREATES_PER_UID_PER_DAY },
      [MANAGE_CLASS]: { soft: Math.ceil(MAX_MANAGE_PER_UID_PER_DAY / 2), hard: MAX_MANAGE_PER_UID_PER_DAY },
      [ANONYMOUS_CLASS]: { soft: Math.ceil(MAX_VIEWS_PER_CLIENT_PER_DAY / 2), hard: MAX_VIEWS_PER_CLIENT_PER_DAY },
    },
  });
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    // Over the cap: stop keeping bytes but drain the request, so the 413 can still be sent.
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      if (!tooLarge) chunks.push(c);
    });
    req.on('end', () => (tooLarge ? reject(new Error('too large')) : resolve(Buffer.concat(chunks))));
    req.on('error', reject);
  });
}

function createParentFullReportRoutes(deps = {}) {
  const { sendJson, verifiedCaller, adminFirestore, telemetry, now = () => Date.now(), tokenFactory = mintToken } = deps;
  const rateLimiter = deps.rateLimiter || createParentFullReportLimiter({ telemetry, now });

  function emit(event) {
    try {
      if (telemetry && typeof telemetry.increment === 'function') telemetry.increment(event, 1);
    } catch {
      /* a counter must never fail a request */
    }
  }
  /** Every response of this feature: never cached, never indexed. */
  function send(res, status, body) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return sendJson(res, status, body);
  }
  const notFound = (res) => send(res, 404, NOT_FOUND_BODY);

  async function readJsonBody(req, res) {
    try {
      const buf = await readBody(req, MAX_REQUEST_BYTES);
      const parsed = JSON.parse(buf.length ? buf.toString('utf8') : '{}');
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
      return parsed;
    } catch (e) {
      if (e && e.message === 'too large') send(res, 413, { ok: false, error: 'report_too_large' });
      else send(res, 400, { ok: false, error: 'Invalid JSON' });
      return null;
    }
  }

  /** The verified uid, or sends 401 and returns ''. */
  async function authed(req, res) {
    const uid = await verifiedCaller.resolveVerifiedUid(req);
    if (!uid) send(res, 401, { ok: false, error: 'unauthenticated' });
    return uid || '';
  }

  /* POST /api/parent-report */
  async function handleCreate(req, res) {
    const uid = await authed(req, res);
    if (!uid) return undefined;
    const verdict = rateLimiter.check(req, CREATE_PATH, uid);
    if (!verdict.allowed) {
      emit('parent_full_report.create.rate_limited');
      return send(res, 429, { ok: false, error: 'Too many links today. Please try again tomorrow.' });
    }
    if (!adminFirestore) return send(res, 503, { ok: false, error: 'Unavailable right now.' });
    const body = await readJsonBody(req, res);
    if (!body) return undefined;
    const { snapshot, error } = sanitizeReport(body.report);
    if (!snapshot) return send(res, 400, { ok: false, error });
    const first = firstNameOf(body.firstName);
    if (first) snapshot.firstName = first;
    if (Buffer.byteLength(JSON.stringify(snapshot), 'utf8') > MAX_SNAPSHOT_BYTES) {
      return send(res, 400, { ok: false, error: 'report_too_large' });
    }
    try {
      const snap = await adminFirestore.collection(COLLECTION).where('uid', '==', uid).get();
      await sweep(uid, snap && Array.isArray(snap.docs) ? snap.docs : []);
    } catch {
      /* best-effort */
    }
    const token = tokenFactory();
    if (!TOKEN_PATTERN.test(token)) return send(res, 500, { ok: false, error: 'Could not create a link.' });
    const createdMs = now();
    const expiresMs = createdMs + LINK_TTL_MS;
    const id = linkIdOf(token);
    try {
      await adminFirestore.collection(COLLECTION).doc(id).set({
        uid,
        report: snapshot,
        revoked: false,
        createdAt: new Date(createdMs),
        expiresAt: new Date(expiresMs),
      });
    } catch (e) {
      emit('parent_full_report.create.store_failed');
      console.error('[parent-report] could not store the link:', e && e.message);
      return send(res, 500, { ok: false, error: 'Could not create a link.' });
    }
    emit('parent_full_report.create.ok');
    return send(res, 200, { ok: true, token, id, expiresAt: new Date(expiresMs).toISOString() });
  }

  /* GET /api/parent-report  (the caller's own active links) */
  async function handleList(req, res) {
    const uid = await authed(req, res);
    if (!uid) return undefined;
    const verdict = rateLimiter.check(req, REVOKE_LIMITER_PATH, uid);
    if (!verdict.allowed) return send(res, 429, { ok: false, error: 'Too many requests.' });
    if (!adminFirestore) return send(res, 503, { ok: false, error: 'Unavailable right now.' });
    let docs;
    try {
      const snap = await adminFirestore.collection(COLLECTION).where('uid', '==', uid).get();
      docs = snap && Array.isArray(snap.docs) ? snap.docs : [];
    } catch (e) {
      emit('parent_full_report.list.failed');
      console.error('[parent-report] list failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'Could not load your links.' });
    }
    await sweep(uid, docs);
    const t = now();
    const links = docs
      .map((d) => ({ id: d.id, data: d.data() || {} }))
      .filter(({ data }) => data.revoked !== true && (toMillis(data.expiresAt) ?? 0) > t)
      .map(({ id, data }) => ({
        id,
        title: text(data.report && data.report.title, 60),
        createdAt: new Date(toMillis(data.createdAt) ?? t).toISOString(),
        expiresAt: new Date(toMillis(data.expiresAt)).toISOString(),
      }))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, MAX_ACTIVE_LIST);
    return send(res, 200, { ok: true, links });
  }

  /** Best-effort: delete this uid's expired or revoked docs (so snapshots do not outlive their link). */
  async function sweep(uid, docs) {
    const t = now();
    for (const d of docs) {
      const data = d.data() || {};
      const exp = toMillis(data.expiresAt);
      if (data.revoked === true || exp === null || exp <= t) {
        try {
          await adminFirestore.collection(COLLECTION).doc(d.id).delete();
        } catch {
          /* the TTL policy covers the rest */
        }
      }
    }
  }

  /* POST /api/parent-report/full/view {token}  (public) */
  async function handleView(req, res) {
    const verdict = rateLimiter.check(req, VIEW_LIMITER_PATH, '', { signedOut: true });
    if (!verdict.allowed) {
      emit('parent_full_report.view.rate_limited');
      return send(res, 429, { ok: false, error: 'Too many attempts. Please try again tomorrow.' });
    }
    if (!adminFirestore) return send(res, 503, { ok: false, error: 'Unavailable right now.' });
    const body = await readJsonBody(req, res);
    if (!body) return undefined;
    const token = body.token;
    if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) return notFound(res);
    let doc = null;
    try {
      const snap = await adminFirestore.collection(COLLECTION).doc(linkIdOf(token)).get();
      doc = snap && snap.exists ? snap.data() || null : null;
    } catch (e) {
      emit('parent_full_report.view.failed');
      console.error('[parent-report] view failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'Could not open this link.' });
    }
    const exp = doc ? toMillis(doc.expiresAt) : null;
    if (!doc || typeof doc.uid !== 'string' || !doc.uid || doc.revoked === true || exp === null || exp <= now() || !obj(doc.report)) {
      emit('parent_full_report.view.unavailable');
      return notFound(res); // identical for missing / revoked / expired / malformed
    }
    emit('parent_full_report.view.ok');
    const report = doc.report;
    const sharedBy = firstNameOf(report.firstName);
    return send(res, 200, { ok: true, report: { ...report, firstName: undefined }, sharedBy, expiresAt: new Date(exp).toISOString() });
  }

  /* POST /api/parent-report/:id/revoke  (owner only, by the list's id) - the snapshot is deleted */
  async function handleRevoke(req, res, segment) {
    const uid = await authed(req, res);
    if (!uid) return undefined;
    const verdict = rateLimiter.check(req, REVOKE_LIMITER_PATH, uid);
    if (!verdict.allowed) return send(res, 429, { ok: false, error: 'Too many requests.' });
    if (!adminFirestore) return send(res, 503, { ok: false, error: 'Unavailable right now.' });
    if (!LINK_ID_PATTERN.test(String(segment))) return notFound(res); // a raw token is NOT accepted
    try {
      const ref = adminFirestore.collection(COLLECTION).doc(segment);
      const snap = await ref.get();
      const doc = snap && snap.exists ? snap.data() || null : null;
      // Not found and not-yours answer the same: a stranger learns nothing.
      if (!doc || doc.uid !== uid) return notFound(res);
      await ref.delete();
    } catch (e) {
      emit('parent_full_report.revoke.failed');
      console.error('[parent-report] revoke failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'Could not stop sharing.' });
    }
    emit('parent_full_report.revoke.ok');
    return send(res, 200, { ok: true });
  }

  /**
   * One dispatcher for index.cjs. Returns true when it handled the request (or a Promise of it),
   * false when the path/method is not this feature's.
   */
  function route(req, res, reqPath) {
    const method = req.method;
    if (reqPath === CREATE_PATH) {
      if (method === 'POST') return handleCreate(req, res);
      if (method === 'GET') return handleList(req, res);
      return false;
    }
    if (reqPath === VIEW_PATH) return method === 'POST' ? handleView(req, res) : false;
    const m = /^\/api\/parent-report\/([a-f0-9]{64})\/revoke$/.exec(reqPath);
    if (m) return method === 'POST' ? handleRevoke(req, res, m[1]) : false;
    return false;
  }

  return { route, handleCreate, handleList, handleView, handleRevoke };
}

module.exports = {
  createParentFullReportRoutes,
  createParentFullReportLimiter,
  sanitizeReport,
  linkIdOf,
  mintToken,
  firstNameOf,
  CREATE_PATH,
  LIST_PATH,
  COLLECTION,
  LINK_TTL_MS,
  MAX_CREATES_PER_UID_PER_DAY,
  MAX_SNAPSHOT_BYTES,
  TOKEN_PATTERN,
};
