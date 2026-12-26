'use strict';
// server/grading/durableRecord.cjs — DURABLE-RESULTS-1 (owner request 10 Dec 2026).
//
// "A student may accidentally close the window and lose his graded sheet … even if he can't get scores right away he can
// come back later and see his results." A background grade (jobs.cjs) used to reach the student's account only through the
// page that polled it. Now, when the page sent a RECORD PLAN with the grade (src/services/durableRecordPlan.ts), the job
// that ends the grade — `done` by its worker, or `interrupted` by whichever reader finds it dead — also writes the
// student's durable session record and its per-question payload, IN THE SAME TRANSACTION:
//
//   • ONE BUILDER. The record is built by src/services/durableRecordPlan.ts (loaded through the `.ts` transpile hook
//     index.cjs installs; installed here too when absent, e.g. under node --test) — the same functions the page calls.
//   • SAME DOCUMENTS. sessionRecords/{uid}/records/{code} and sessionRecords/{uid}/perQuestion/{ref}: the page's own later
//     write lands on the same ids (never a duplicate, never counted twice).
//   • THE ERASURE FENCE. The transaction reads the job's attempt record (gradingResults/{uid}/attempts/{jobId}) and fails if
//     it is gone; account erasure deletes every attempt record BEFORE the session records (accountErasure.cjs
//     ERASE_FIRST), so a record written here is always either refused (attempt already gone) or swept (records go after).
//   • RECORD-SAFE-1 on the server: never replaces ANOTHER paper's record or payload under the code, and never replaces a
//     GRADED record with a partial one (an interrupted re-grade of a graded paper).
//   • MI ONCE. The record carries miIntake "pending" and the payload the exact rows the page would feed MI; the page (or the
//     next app open) feeds them on the stable ids and clears the flag. The server never writes MI itself.
//   • TEXT ONLY: nothing here sees the uploaded document.

const path = require('path');

const PLAN_LIB_PATH = path.join(__dirname, '..', '..', 'src', 'services', 'durableRecordPlan.ts');
const RECORDS = 'sessionRecords';
/**
 * C12-TS-RUNNER-1: a Class 12 Test Series paper (worksheetId `ct-c12s-` / `fm-c12s-` / `ct-c12a-` / `fm-c12a-`) is recorded APART, in
 * `sessionRecordsC12/{uid}/...`, and WITHOUT Mistake-Intelligence intake rows (Class 12 sittings never feed Class 10 MI / progress).
 * Every other worksheetId: `sessionRecords`, exactly as before.
 */
const C12_RECORDS = 'sessionRecordsC12';
const C12_WORKSHEET = /^(ct|fm)-c12[sacpb]-/; // CHEM-PRODUCT-1: + c (Chemistry 043); PHYS-PRODUCT-1: + p (Physics 042); BIO-PRODUCT-1: + b (Biology 044)
function isC12WorksheetId(worksheetId) {
  return C12_WORKSHEET.test(String(worksheetId || ''));
}
function recordsRootFor(worksheetId) {
  return isC12WorksheetId(worksheetId) ? C12_RECORDS : RECORDS;
}
/** Sub-collections of sessionRecords/{uid} (studentDataMap: sessionRecords.records / sessionRecords.perQuestion). */
const RECORD_SEGMENTS = Object.freeze({ records: 'records', perQuestion: 'perQuestion' });
/** The plan is kept on the job record (for the interrupted-by-a-reader path) only up to this size.
 *  REVIEW N5 — headroom, measured 10 Dec 2026 on the served bank (10,171 rows): the 38 LARGEST questions as a plan paper
 *  total 126,173 bytes (a typical 38-question mock ~38 KB). A running job doc holds plan + rows (a v2 row is 2.1 KB average,
 *  3.9 KB max — jobs.cjs MAX_JOB_QUESTIONS note), so the worst running doc is ~200 KB + 100 x 3.9 KB ~ 590 KB < 1 MiB; the
 *  plan is deleted in the transaction that ends the job, before `final` is written. Kept on the job doc (no sibling doc to
 *  orphan or map for erasure). */
const STORED_PLAN_MAX_BYTES = 200 * 1024;
/** A plan larger than this is ignored outright (mirrors RECORD_PLAN_MAX_BYTES in durableRecordPlan.ts). */
const PLAN_MAX_BYTES = 400 * 1000;
/** A payload larger than this is written without its MI rows (Firestore's 1 MiB document cap). */
const PAYLOAD_MAX_BYTES = 900 * 1024;

/** The `.ts` hook index.cjs installs; installed here when absent (tests, scripts) — the erasure service's own installer. */
function ensureTsHook() {
  require('../services/accountErasure.cjs').ensureTsRequireHook();
}

let planLib = null;
function defaultLoadPlanLib() {
  if (!planLib) {
    ensureTsHook();
    planLib = require(PLAN_LIB_PATH);
  }
  return planLib;
}

/** Firestore-illegal doc-id characters → `_` (sessionRecords.ts sanitizeDocId, byte for byte). */
function sanitizeDocId(id) {
  return String(id).replace(/[/.#$[\]\s]/g, '_');
}

/** A plan from the request body, as the JSON the job keeps — or null (absent, not an object, too large). PURE. */
function planJsonOf(payload) {
  const plan = payload && payload.recordPlan;
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) return null;
  let json;
  try {
    json = JSON.stringify(plan);
  } catch {
    return null;
  }
  return Buffer.byteLength(json, 'utf8') <= PLAN_MAX_BYTES ? json : null;
}

/** Content that a replace would LOSE (sessionRecords.ts recordHasContent). */
function hasContent(r) {
  return r.status === 'graded' || r.status === 'partial' || (Number(r.marksTotal) || 0) > 0 || (Array.isArray(r.questionIds) && r.questionIds.length > 0);
}
/** sessionRecords.ts recordsAreSamePaper. */
function samePaper(existing, worksheetId) {
  if (!existing) return true;
  const a = existing.worksheetId;
  if (a && worksheetId) return a === worksheetId;
  if (!a) return !hasContent(existing);
  return false;
}

/**
 * @param deps.loadPlanLib () => the durableRecordPlan module (tests)
 * @param deps.now, deps.telemetry
 */
function createDurableRecords(deps = {}) {
  const loadPlanLib = typeof deps.loadPlanLib === 'function' ? deps.loadPlanLib : defaultLoadPlanLib;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const telemetry = deps.telemetry || null;
  const emit = (event) => {
    try {
      if (telemetry && typeof telemetry.increment === 'function') telemetry.increment(event, 1);
    } catch { /* a counter never fails a job */ }
  };

  /**
   * Build (OUTSIDE any transaction — it is pure and may take a few ms) what a finished job writes. `body` is the final
   * v2 body (string or object) of a `done` job, or `{ interrupted: [row json strings] }` for an interrupted one.
   * Returns { record, payload, worksheetId } or null (no plan / invalid plan / nothing honest to record). Never throws.
   */
  function prepare(uid, planJson, body) {
    if (!uid || !planJson) return null;
    try {
      const lib = loadPlanLib();
      const plan = JSON.parse(planJson);
      if (!lib.isRecordPlan(plan)) { emit('durable_records.plan_invalid'); return null; }
      const worksheetId = lib.planWorksheetId(plan);
      let grade;
      if (body && typeof body === 'object' && Array.isArray(body.interrupted)) {
        grade = lib.interruptedBody(worksheetId, body.interrupted.map((j) => JSON.parse(j)));
      } else {
        grade = typeof body === 'string' ? JSON.parse(body) : body;
      }
      const built = lib.finalizeRecordPlan(plan, grade, uid);
      if (!built) { emit('durable_records.nothing_to_record'); return null; }
      const at = new Date(now()).toISOString();
      if (isC12WorksheetId(worksheetId)) {
        // C12-TS-RUNNER-1: no MI intake for a Class 12 paper - nothing for any page to claim into Class 10 MI.
        const record = JSON.parse(JSON.stringify({ ...built.record, updatedAt: at }));
        const payload = JSON.parse(JSON.stringify({ ...built.payload, updatedAt: at }));
        if (Buffer.byteLength(JSON.stringify(payload), 'utf8') > PAYLOAD_MAX_BYTES) { emit('durable_records.too_large'); return null; }
        return { record, payload, worksheetId };
      }
      const record = JSON.parse(JSON.stringify({ ...built.record, miIntake: lib.MI_INTAKE_PENDING, miIntakeKey: plan.key, updatedAt: at }));
      let payload = JSON.parse(JSON.stringify({ ...built.payload, miIntake: built.mi, miIntakeKey: plan.key, updatedAt: at }));
      if (Buffer.byteLength(JSON.stringify(payload), 'utf8') > PAYLOAD_MAX_BYTES) {
        // Too large to carry its MI rows: the record is still saved; MI then waits for the page (no flag is left that
        // nothing could ever clear).
        payload = JSON.parse(JSON.stringify({ ...built.payload, updatedAt: at }));
        delete record.miIntake;
        delete record.miIntakeKey;
        emit('durable_records.mi_rows_dropped');
        if (Buffer.byteLength(JSON.stringify(payload), 'utf8') > PAYLOAD_MAX_BYTES) { emit('durable_records.too_large'); return null; }
      }
      return { record, payload, worksheetId };
    } catch (e) {
      emit('durable_records.prepare_failed');
      return null;
    }
  }

  /**
   * INSIDE the job's ending transaction, AFTER it read the job record and BEFORE it writes anything: read the record and
   * payload documents and decide. Returns the writes to apply (`[{ ref, data }]`, possibly empty). Firestore requires every
   * read of a transaction before its first write, so the caller applies these after its own tx.update().
   */
  async function readAndDecide(tx, db, uid, prepared) {
    if (!prepared) return [];
    const base = db.collection(recordsRootFor(prepared.worksheetId)).doc(uid);
    const recordRef = base.collection(RECORD_SEGMENTS.records).doc(sanitizeDocId(prepared.record.id));
    const payloadRef = base.collection(RECORD_SEGMENTS.perQuestion).doc(sanitizeDocId(prepared.payload.ref));
    const recSnap = await tx.get(recordRef);
    const paySnap = await tx.get(payloadRef);
    const cur = recSnap && recSnap.exists ? recSnap.data() : null;
    if (cur && !samePaper(cur, prepared.worksheetId)) { emit('durable_records.skipped_other_paper'); return []; }
    if (cur && cur.status === 'graded' && prepared.record.status !== 'graded') { emit('durable_records.skipped_graded_kept'); return []; }
    const curPayload = paySnap && paySnap.exists ? paySnap.data() : null;
    if (curPayload && curPayload.worksheetId !== prepared.worksheetId) { emit('durable_records.skipped_other_paper'); return []; }
    return [
      { ref: recordRef, data: prepared.record },
      { ref: payloadRef, data: prepared.payload },
    ];
  }

  function noteWritten(n) {
    if (n > 0) emit('durable_records.written');
  }

  return { prepare, readAndDecide, noteWritten };
}

module.exports = {
  createDurableRecords,
  isC12WorksheetId,
  recordsRootFor,
  planJsonOf,
  sanitizeDocId,
  defaultLoadPlanLib,
  ensureTsHook,
  STORED_PLAN_MAX_BYTES,
  PLAN_MAX_BYTES,
  PAYLOAD_MAX_BYTES,
};
