/**
 * studentClassStore.cjs — C12-SIGNUP-FLOW-1: which CBSE class a student belongs to ("10" or "12").
 *
 *   studentClasses/{uid}  { studentClass: "10" | "12", signupClass: "10" | "12", setBy: "signup" | "switch" | "admin", setAt: <server timestamp> }
 *
 *   `signupClass` is written ONCE, at sign-up, and a switch never changes it; `studentClass` is the current class.
 *
 * Owner rulings: one account serves Class 10 and Class 12 (13 Dec 2026); Class 12 must never get Class 10 products
 * and vice versa; 19 Dec 2026 12:13 — a Class 12 sign-up gets NO trial (neither class) and no trial emails.
 *
 *   - written ONLY by server/routes/studentClass.cjs and server/routes/adminSetStudentClass.cjs through the Admin SDK, keyed on the VERIFIED uid;
 *   - the class is set ONCE, at first sign-up ("signup": account <= 15 minutes old, create-only), and changed only by an
 *     explicit class switch ("switch") or by an admin (ADMIN-SET-CLASS-1, "admin": server/routes/adminSetStudentClass.cjs,
 *     audited in adminMoves); a later login never rewrites it;
 *   - NOT declared in firestore.rules: browsers fall through to the deny-all catch-all, so no client profile save can
 *     flip it (learnerProfiles is client-writable and its sanitiser defaults every profile to "10");
 *   - student data: mapped in src/services/studentDataMap.ts, so it is erased and exported with the account;
 *   - an account with NO document is a Class 10 student (every account before this lane): `classOrDefault`.
 *
 * Read by: the lifecycle emails (nudgeEmail.cjs, trialEndingEmail.cjs) to skip Class 12 students where no Class 12
 * version exists, and the admin Students page (Class column).
 */

const STUDENT_CLASSES_COLLECTION = 'studentClasses';
const STUDENT_CLASSES = Object.freeze(['10', '12']);
const GET_ALL_CHUNK = 100;
/** Who wrote the current class: the sign-up, the student's own switch, or an admin (ADMIN-SET-CLASS-1). */
const STUDENT_CLASS_SET_BY = Object.freeze(['signup', 'switch', 'admin']);

function isStudentClassSetBy(v) {
  return typeof v === 'string' && STUDENT_CLASS_SET_BY.includes(v);
}

function isStudentClass(v) {
  return typeof v === 'string' && STUDENT_CLASSES.includes(v);
}

/** PURE. A stored document's class, or null when the document is absent / malformed. */
function classOfDoc(data) {
  return data && isStudentClass(data.studentClass) ? data.studentClass : null;
}

/** PURE. The class a student is treated as: the stored class, else "10" (every account from before this lane). */
function classOrDefault(stored) {
  return isStudentClass(stored) ? stored : '10';
}

/**
 * The stored class of one uid: "10" | "12" | null (no document). THROWS on a failed read, so a caller that must
 * never send a Class 10 email to a Class 12 student can tell "unknown" from "Class 10".
 */
async function readStudentClass(adminFirestore, uid) {
  const snap = await adminFirestore.collection(STUDENT_CLASSES_COLLECTION).doc(String(uid)).get();
  return snap && snap.exists ? classOfDoc(snap.data()) : null;
}

/**
 * Lifecycle-email guard: 'ok' (Class 10 — send as before), 'class-12' (skip: no Class 12 version of this email),
 * 'class-unreadable' (skip this run: the class could not be read, and a Class 12 student must never get a Class 10 link).
 */
async function classTenEmailGate(adminFirestore, uid) {
  try {
    return classOrDefault(await readStudentClass(adminFirestore, uid)) === '12' ? 'class-12' : 'ok';
  } catch {
    return 'class-unreadable';
  }
}

/**
 * NO TRIAL FOR CLASS 12 (owner ruling 19 Dec 2026 12:13). PURE. True when the account signed up as Class 12 OR is Class 12
 * now: such an account never gets (or keeps the benefit of) a trial, whatever a device wrote and after any switch.
 */
function isNoTrialRecord(data) {
  return !!data && (data.signupClass === '12' || data.studentClass === '12');
}

/** The stored record's no-trial verdict for one uid. THROWS on a failed read (the caller decides fail-open / closed). */
async function readNoTrial(adminFirestore, uid) {
  const snap = await adminFirestore.collection(STUDENT_CLASSES_COLLECTION).doc(String(uid)).get();
  return !!(snap && snap.exists && isNoTrialRecord(snap.data()));
}

/**
 * Trial-email guard (owner ruling: no trial emails for Class 12): 'ok', 'class-12' (signed up as 12 or is 12 now — a
 * switch never clears it), or 'class-unreadable' (skip this run).
 */
async function trialEmailGate(adminFirestore, uid) {
  try {
    return (await readNoTrial(adminFirestore, uid)) ? 'class-12' : 'ok';
  } catch {
    return 'class-unreadable';
  }
}

/**
 * Many uids at once (admin, ADMIN-SET-CLASS-1): { uid: { studentClass, signupClassSaved } | null } — null = no document OR a
 * failed read. `signupClassSaved` = the record already carries a sign-up class (which is permanent).
 */
async function readStudentClassRecords(adminFirestore, uids) {
  const out = Object.create(null);
  const list = Array.isArray(uids) ? uids : [];
  for (let i = 0; i < list.length; i += GET_ALL_CHUNK) {
    const chunk = list.slice(i, i + GET_ALL_CHUNK);
    try {
      const snaps = await adminFirestore.getAll(...chunk.map((uid) => adminFirestore.collection(STUDENT_CLASSES_COLLECTION).doc(uid)));
      chunk.forEach((uid, j) => {
        const data = snaps[j] && snaps[j].exists ? snaps[j].data() : null;
        out[uid] = data ? { studentClass: classOfDoc(data), signupClassSaved: isStudentClass(data.signupClass) } : null;
      });
    } catch {
      for (const uid of chunk) out[uid] = null;
    }
  }
  return out;
}

/** Many uids at once (admin): { uid: "10" | "12" | null } — null = no document OR a failed read. */
async function readStudentClasses(adminFirestore, uids) {
  const records = await readStudentClassRecords(adminFirestore, uids);
  const out = Object.create(null);
  for (const uid of Object.keys(records)) out[uid] = records[uid] ? records[uid].studentClass : null;
  return out;
}

module.exports = {
  STUDENT_CLASSES_COLLECTION,
  STUDENT_CLASSES,
  STUDENT_CLASS_SET_BY,
  isStudentClass,
  isStudentClassSetBy,
  classOfDoc,
  classOrDefault,
  readStudentClass,
  readStudentClasses,
  readStudentClassRecords,
  classTenEmailGate,
  isNoTrialRecord,
  readNoTrial,
  trialEmailGate,
};
