/**
 * studentClass.cjs — GET / POST /api/student-class (C12-SIGNUP-FLOW-1)
 *
 * The student's CBSE class ("10" | "12"), kept server-side in studentClasses/{uid} (see services/studentClassStore.cjs).
 *
 *   GET  -> 200 { ok: true, studentClass: "10" | "12" | null }   (null = never recorded: a Class 10 account from before)
 *   POST { studentClass: "10" | "12", mode: "signup" }  — ONCE, at first sign-up:
 *          only for an Auth account created <= 15 minutes ago (Auth metadata creationTime) and CREATE-ONLY, so a later
 *          login can never rewrite it. 204 written (or already there), 409 account too old.
 *   POST { studentClass: "10" | "12", mode: "switch" }  — an EXPLICIT class switch by the student (the class switcher).
 *          LOCKED (403) until STUDENT_CLASS_SWITCH_ENABLED=1 — no switcher UI exists yet. Changes `studentClass` only;
 *          `signupClass` is permanent, so a switch can never unlock a trial for an account that signed up as Class 12.
 *
 * Strict body (unknown key / bad value -> 400), the uid is ALWAYS the verified token's (never a body field), per-uid
 * rate cap. No trial is started, granted or recorded here: owner ruling 19 Dec 2026 12:13 — a Class 12 sign-up gets
 * no trial at all. No PII is logged.
 */

const { STUDENT_CLASSES_COLLECTION, isStudentClass, classOfDoc } = require('../services/studentClassStore.cjs');

const STUDENT_CLASS_PATH = '/api/student-class';
const MAX_ACCOUNT_AGE_MS = 15 * 60 * 1000;
const MAX_BODY_BYTES = 256;
const MAX_CALLS_PER_WINDOW = 10;
const CALL_WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED_UIDS = 10000;
const MODES = Object.freeze(['signup', 'switch']);
const ALLOWED_KEYS = new Set(['studentClass', 'mode']);

/** PURE. -> { ok: true, data: { studentClass, mode } } | { ok: false, error }. Nothing is trimmed or "fixed". */
function validateClassBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'body must be an object' };
  for (const k of Object.keys(body)) if (!ALLOWED_KEYS.has(k)) return { ok: false, error: `unknown field: ${k}` };
  if (!isStudentClass(body.studentClass)) return { ok: false, error: 'studentClass must be "10" or "12"' };
  if (!MODES.includes(body.mode)) return { ok: false, error: 'mode must be "signup" or "switch"' };
  return { ok: true, data: { studentClass: body.studentClass, mode: body.mode } };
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

/** The class switch is LOCKED unless STUDENT_CLASS_SWITCH_ENABLED=1 (no switcher UI exists yet). */
function switchEnabled(env) {
  return /^(1|true|on|yes)$/i.test(String((env && env.STUDENT_CLASS_SWITCH_ENABLED) || '').trim());
}

function isAlreadyExists(e) {
  if (!e) return false;
  return e.code === 6 || e.code === 'already-exists' || /already exists/i.test(String(e.message || ''));
}

function createStudentClassRoutes(deps = {}) {
  const { sendJson, verifiedCaller, firebaseAdmin, adminFirestore } = deps;
  const env = deps.env || process.env;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const callsByUid = new Map();

  function overCap(uid, nowMs) {
    let entry = callsByUid.get(uid);
    if (!entry || nowMs - entry.start >= CALL_WINDOW_MS) {
      if (!entry && callsByUid.size >= MAX_TRACKED_UIDS) callsByUid.clear();
      entry = { start: nowMs, count: 0 };
      callsByUid.set(uid, entry);
    }
    entry.count += 1;
    return entry.count > MAX_CALLS_PER_WINDOW;
  }

  async function handleStudentClass(req, res) {
    try {
      if (!verifiedCaller || !firebaseAdmin || typeof firebaseAdmin.auth !== 'function' || !adminFirestore) {
        return sendJson(res, 503, { ok: false, error: 'class store unavailable' });
      }
      const verification = await verifiedCaller.resolveVerifiedCaller(req);
      const uid = verification && typeof verification.uid === 'string' ? verification.uid.trim() : '';
      if (!uid) return sendJson(res, 401, { ok: false, error: 'Unauthorized: valid ID token required' });
      const nowMs = now();
      if (overCap(uid, nowMs)) return sendJson(res, 429, { ok: false, error: 'too many requests' });
      const ref = adminFirestore.collection(STUDENT_CLASSES_COLLECTION).doc(uid);

      if (req.method === 'GET') {
        const snap = await ref.get();
        return sendJson(res, 200, { ok: true, studentClass: snap && snap.exists ? classOfDoc(snap.data()) : null });
      }
      if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method not allowed' });

      const read = await readBoundedJson(req, MAX_BODY_BYTES);
      if (read.tooLarge) return sendJson(res, 413, { ok: false, error: 'body too large' });
      if (read.invalid) return sendJson(res, 400, { ok: false, error: 'invalid JSON' });
      const checked = validateClassBody(read.body);
      if (!checked.ok) return sendJson(res, 400, { ok: false, error: checked.error });
      const { studentClass, mode } = checked.data;
      const FieldValue = firebaseAdmin.firestore && firebaseAdmin.firestore.FieldValue;
      if (!FieldValue) throw new Error('firestore FieldValue unavailable');
      const doc = { studentClass, setBy: mode, setAt: FieldValue.serverTimestamp() };

      if (mode === 'switch') {
        // LOCKED until a real class-switcher UI ships (coordinator ruling on #2177): STUDENT_CLASS_SWITCH_ENABLED=1 opens it.
        // Even then a switch only changes `studentClass`; `signupClass` is never touched, so an account that signed up as
        // Class 12 can never unlock a trial by switching to "10" (studentClassStore.isNoTrialRecord).
        if (!switchEnabled(env)) return sendJson(res, 403, { ok: false, error: 'class switching is not available yet' });
        const snap = await ref.get();
        if (!snap || !snap.exists) return sendJson(res, 409, { ok: false, error: 'no class recorded to switch from' });
        await ref.set(doc, { merge: true });
        res.statusCode = 204;
        return res.end();
      }

      // mode "signup": the class is set ONCE, at sign-up. An old account (a later login) cannot set it.
      let createdMs = NaN;
      try {
        const user = await firebaseAdmin.auth().getUser(uid);
        createdMs = Date.parse(user && user.metadata && user.metadata.creationTime);
      } catch {
        return sendJson(res, 401, { ok: false, error: 'Unauthorized: account not found' });
      }
      const age = nowMs - createdMs;
      if (!Number.isFinite(age) || age > MAX_ACCOUNT_AGE_MS) {
        return sendJson(res, 409, { ok: false, error: 'account too old to set its class at sign-up' });
      }
      try {
        await ref.create({ ...doc, signupClass: studentClass }); // ★ CREATE-ONLY: a stored class is never overwritten by a sign-up call.
      } catch (e) {
        if (!isAlreadyExists(e)) throw e;
      }
      // An erasure that completed while this request was in flight must not leave the document behind.
      try {
        await firebaseAdmin.auth().getUser(uid);
      } catch (e) {
        if (e && e.code === 'auth/user-not-found') await ref.delete();
      }
      res.statusCode = 204;
      return res.end();
    } catch {
      return sendJson(res, 500, { ok: false, error: 'class not recorded' });
    }
  }

  return { handleStudentClass };
}

let mounted = null;
function handleStudentClassRequest(req, res, deps) {
  if (!mounted) mounted = createStudentClassRoutes(deps);
  return mounted.handleStudentClass(req, res);
}

module.exports = {
  createStudentClassRoutes,
  handleStudentClassRequest,
  validateClassBody,
  STUDENT_CLASS_PATH,
  MAX_ACCOUNT_AGE_MS,
};
