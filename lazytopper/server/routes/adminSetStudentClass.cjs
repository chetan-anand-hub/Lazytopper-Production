/**
 * adminSetStudentClass — ADMIN-SET-CLASS-1: POST /api/admin/students/set-class
 *
 *   body: { uid, studentClass: "10" | "12", reason, correctSignupClass?: boolean }   (strict: any other key -> 400)
 *   200 { ok, changed, uid, fromClass, toClass, signupClassSet }
 *   400 bad body   404 no such account   409 sign-up class already recorded   429 too many
 *   401 / 403 / 503 from the admin gate
 *
 * WHY (owner, 20 Dec 2026): students who signed up from Class 12 ads before C12-SIGNUP-FLOW-1 (#2177) fixed the sign-up
 * flow have no studentClasses/{uid} document, so they are treated as Class 10. The owner asked for an admin tool instead
 * of hand-editing Firestore.
 *
 * ★ ADMIN-ONLY, THROUGH THE ONE SHARED GATE (`adminTelemetryRoutes.requireFirebaseAdmin`, handed in by index.cjs): a
 * verified Firebase ID token whose uid is in ADMIN_FIREBASE_UIDS. It runs FIRST, before the body is read. A missing gate
 * is a 503, so the route cannot fall open by being mounted wrong.
 *
 * WRITE (studentClasses/{uid}, merge):  { studentClass, setBy: "admin", setAt: serverTimestamp() }
 *   + signupClass: studentClass  ONLY when the admin ticked "correct the sign-up class" AND the record has no signupClass
 *   yet (no document, or an admin-set record written with the box off). `signupClass` is permanent once written
 *   (studentClassStore.cjs): a request to correct it on a record that already carries one is refused (409), never applied.
 *
 * TRIALS (studentClassStore.isNoTrialRecord, owner ruling 19 Dec 2026 12:13 — a Class 12 sign-up gets no trial):
 *   studentClass "12" alone already serves any trial as Free (entitlement.cjs; its cache can hold the old answer for up to
 *   a minute) and stops trial emails, for as long as the
 *   class is 12. signupClass "12" makes that PERMANENT: setting the class back to "10" later would not bring a trial back.
 *
 * AUDIT: adminMoves/{auto-id} { at, kind: "set-class", adminUid, uid, fromClass, toClass, signupClassSet, reason } in the
 * SAME transaction as the write (the ADMIN-MOVE-1 audit collection; uids only, no email / phone / name). Nothing is logged
 * except a failure's error message.
 */

const { STUDENT_CLASSES_COLLECTION, isStudentClass, isStudentClassSetBy, classOfDoc } = require('../services/studentClassStore.cjs');
const { ADMIN_MOVES_COLLECTION } = require('../services/adminMovePurchase.cjs');

const ADMIN_SET_CLASS_PATH = '/api/admin/students/set-class';
const SET_CLASS_AUDIT_KIND = 'set-class';
const NO_STORE = Object.freeze({ 'Cache-Control': 'no-store' });
const ALLOWED_KEYS = new Set(['uid', 'studentClass', 'reason', 'correctSignupClass']);
const MIN_REASON = 3;
const MAX_REASON = 200;
const MAX_UID = 128;
const MAX_CALLS_PER_WINDOW = 30;
const CALL_WINDOW_MS = 10 * 60 * 1000;

/** PURE. -> { ok: true, data } | { ok: false, error }. Strict: an unknown key or a wrong type is refused, never "fixed". */
function validateSetClassBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'body must be an object' };
  for (const k of Object.keys(body)) if (!ALLOWED_KEYS.has(k)) return { ok: false, error: `unknown field: ${k}` };
  const uid = typeof body.uid === 'string' ? body.uid : '';
  if (!uid || uid.length > MAX_UID || uid !== uid.trim() || uid.includes('/')) return { ok: false, error: 'uid is invalid' };
  if (!isStudentClass(body.studentClass)) return { ok: false, error: 'studentClass must be "10" or "12"' };
  if (body.correctSignupClass !== undefined && typeof body.correctSignupClass !== 'boolean') {
    return { ok: false, error: 'correctSignupClass must be true or false' };
  }
  if (typeof body.reason !== 'string') return { ok: false, error: 'reason is required' };
  const reason = body.reason.replace(/\s+/g, ' ').trim();
  if (reason.length < MIN_REASON || reason.length > MAX_REASON) {
    return { ok: false, error: `reason must be ${MIN_REASON}-${MAX_REASON} characters` };
  }
  return { ok: true, data: { uid, studentClass: body.studentClass, reason, correctSignupClass: body.correctSignupClass === true } };
}

class SetClassRefused extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * The write + its audit entry, in ONE transaction. Returns { changed, fromClass, toClass, signupClassSet }.
 * A request that would change nothing (same class, no sign-up correction) writes nothing and records nothing.
 */
async function applySetClass({ db, FieldValue, adminUid, uid, studentClass, reason, correctSignupClass, nowMs }) {
  const ref = db.collection(STUDENT_CLASSES_COLLECTION).doc(uid);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const exists = !!(snap && snap.exists);
    const data = exists ? snap.data() : null;
    const fromClass = exists ? classOfDoc(data) : null;
    const hasSignupClass = !!data && isStudentClass(data.signupClass);
    if (correctSignupClass && hasSignupClass) {
      throw new SetClassRefused(409, 'this account already has a recorded sign-up class; it cannot be corrected');
    }
    const signupClassSet = correctSignupClass && !hasSignupClass;
    if (fromClass === studentClass && !signupClassSet) {
      return { changed: false, fromClass, toClass: studentClass, signupClassSet: false };
    }
    if (!isStudentClassSetBy('admin')) throw new Error('setBy "admin" is not a known class writer');
    const doc = { studentClass, setBy: 'admin', setAt: FieldValue.serverTimestamp() };
    if (signupClassSet) doc.signupClass = studentClass;
    tx.set(ref, doc, { merge: true });
    tx.set(db.collection(ADMIN_MOVES_COLLECTION).doc(), {
      at: new Date(nowMs),
      kind: SET_CLASS_AUDIT_KIND,
      adminUid,
      uid,
      fromClass,
      toClass: studentClass,
      signupClassSet,
      reason,
    });
    return { changed: true, fromClass, toClass: studentClass, signupClassSet };
  });
}

function createAdminSetStudentClassRoutes(deps = {}) {
  const { sendJson, sendJsonWithHeaders, readJson, adminFirestore, firebaseAdmin, requireAdmin, now = () => Date.now() } = deps;
  const callsByAdmin = new Map();

  function send(res, status, body) {
    if (typeof sendJsonWithHeaders === 'function') return sendJsonWithHeaders(res, status, body, NO_STORE);
    return sendJson(res, status, body);
  }

  function overCap(adminUid, nowMs) {
    let entry = callsByAdmin.get(adminUid);
    if (!entry || nowMs - entry.start >= CALL_WINDOW_MS) {
      entry = { start: nowMs, count: 0 };
      callsByAdmin.set(adminUid, entry);
    }
    entry.count += 1;
    return entry.count > MAX_CALLS_PER_WINDOW;
  }

  async function handle(req, res) {
    try {
      // ★ THE GATE RUNS FIRST — before the body is read or anything is touched.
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
      const nowMs = now();
      if (overCap(auth.uid, nowMs)) return send(res, 429, { ok: false, error: 'too many requests' });
      let body;
      try {
        body = await readJson(req);
      } catch {
        return send(res, 400, { ok: false, error: 'Invalid JSON' });
      }
      const checked = validateSetClassBody(body);
      if (!checked.ok) return send(res, 400, { ok: false, error: checked.error });
      const { uid, studentClass, reason, correctSignupClass } = checked.data;

      // Only a real account gets a class document (an erased or mistyped uid must not leave one behind).
      try {
        await firebaseAdmin.auth().getUser(uid);
      } catch (e) {
        if (e && e.code === 'auth/user-not-found') return send(res, 404, { ok: false, error: 'no such account' });
        if (e && typeof e.code === 'string' && /^auth\/(invalid-uid|argument-error)$/.test(e.code)) {
          return send(res, 400, { ok: false, error: 'uid is invalid' });
        }
        throw e;
      }
      const FieldValue = firebaseAdmin.firestore && firebaseAdmin.firestore.FieldValue;
      if (!FieldValue) throw new Error('firestore FieldValue unavailable');

      const result = await applySetClass({
        db: adminFirestore,
        FieldValue,
        adminUid: auth.uid,
        uid,
        studentClass,
        reason,
        correctSignupClass,
        nowMs,
      });
      return send(res, 200, { ok: true, uid, ...result });
    } catch (e) {
      if (e instanceof SetClassRefused) return send(res, e.status, { ok: false, error: e.message });
      console.error('[admin-set-class] failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'The class could not be set' });
    }
  }

  return { handle };
}

/** The ONE-LINE mount used by server/index.cjs, built once on the first request. */
let mounted = null;
function handleAdminSetStudentClass(req, res, deps) {
  if (!mounted) mounted = createAdminSetStudentClassRoutes(deps);
  return mounted.handle(req, res);
}

module.exports = {
  createAdminSetStudentClassRoutes,
  handleAdminSetStudentClass,
  validateSetClassBody,
  applySetClass,
  ADMIN_SET_CLASS_PATH,
  SET_CLASS_AUDIT_KIND,
  MAX_REASON,
};
