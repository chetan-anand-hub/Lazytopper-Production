'use strict';
// server/grading/durableRecords.suite.cjs — DURABLE-RESULTS-1 (owner request 10 Dec 2026): when a background grading job
// ends, the SERVER saves the student's durable session record (durableRecord.cjs), so a paper graded after the tab was
// closed is in the student's account. Driven through the REAL job runner (jobs.cjs) and the REAL record builder
// (src/services/durableRecordPlan.ts, loaded through the `.ts` hook exactly as the gateway loads it), over a path-keyed
// in-memory Firestore that honours transactions and fails update() on a missing document, as Firestore does.
//
// Pins: done → record + payload written, flagged for MI · charge unchanged and once · idempotent with the page's own write
// (one document, same id) · interrupted (by a reader, from the plan kept on the job) → a partial record, never a 0 ·
// ERASURE: an attempt record gone before the end → nothing written; erasure deletes attempts BEFORE session records ·
// RECORD-SAFE-1 (another paper / a graded record is never replaced) · no plan → nothing new · the builder's import graph
// is pure (no Firebase client in the server process).
//
// Named *.suite.cjs and required by routes/checkSolution.test.cjs (the jobs.suite.cjs precedent), so it runs in CI under
// test:server:check-solution. Run alone: node --test server/grading/durableRecords.suite.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const jobsLib = require('./jobs.cjs');
const durableLib = require('./durableRecord.cjs');

const tick = () => new Promise((r) => setImmediate(r));
const settle = async (n = 40) => { for (let i = 0; i < n; i += 1) await tick(); };
const T0 = 1_800_000_000_000;
const UID = 'student-1';
const JOB_ID = 'a'.repeat(40);
const ATTEMPT = `gradingResults/${UID}/attempts/${JOB_ID}`;

function fakeFirestore() {
  const docs = new Map();
  const versions = new Map();
  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const bump = (p) => versions.set(p, (versions.get(p) || 0) + 1);
  const notFound = () => Object.assign(new Error('5 NOT_FOUND: No document to update'), { code: 5 });
  function applyFields(p, fields) {
    const d = clone(docs.get(p)) || {};
    for (const [k, v] of Object.entries(fields)) {
      const parts = k.split('.');
      let o = d;
      for (let i = 0; i < parts.length - 1; i += 1) { if (!o[parts[i]] || typeof o[parts[i]] !== 'object') o[parts[i]] = {}; o = o[parts[i]]; }
      o[parts[parts.length - 1]] = clone(v);
    }
    docs.set(p, d);
    bump(p);
  }
  function ref(parts) {
    const p = parts.join('/');
    return {
      path: p,
      collection: (name) => ({ doc: (id) => ref([...parts, name, id]) }),
      async get() { await tick(); return { exists: docs.has(p), data: () => clone(docs.get(p)) }; },
      async update(fields) { await tick(); if (!docs.has(p)) throw notFound(); applyFields(p, fields); },
    };
  }
  const db = {
    collection: (name) => ({ doc: (id) => ref([name, id]) }),
    async runTransaction(fn) {
      for (let attempt = 0; attempt < 20; attempt += 1) {
        const seen = new Map();
        const queued = [];
        const tx = {
          async get(r) { await tick(); seen.set(r.path, versions.get(r.path) || 0); return { exists: docs.has(r.path), data: () => clone(docs.get(r.path)) }; },
          set(r, data) { queued.push(['set', r, data]); return tx; },
          update(r, fields) { queued.push(['update', r, fields]); return tx; },
        };
        const result = await fn(tx);
        await tick();
        if ([...seen].some(([p, v]) => (versions.get(p) || 0) !== v)) continue;
        for (const [op, r] of queued) if (op === 'update' && !docs.has(r.path)) throw notFound();
        for (const [op, r, data] of queued) {
          if (op === 'set') { docs.set(r.path, clone(data)); bump(r.path); } else applyFields(r.path, data);
        }
        return result;
      }
      throw new Error('transaction contention');
    },
  };
  return { db, docs, del: (p) => { docs.delete(p); bump(p); } };
}

/* ── the paper: a Chapter Test, objective Q1-2 graded at submit, written Q3-4 graded by the job ── */
const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const question = (qNumber, section, marks) => ({
  qNumber, id: `bank-${qNumber}`, subject: 'Maths', topicKey: 'real-numbers', topicLabel: 'Real Numbers', section, marks,
  questionText: `Question ${qNumber}`,
});
const PAPER = {
  worksheetId: 'ws-ct-1', createdAt: '2026-12-10T00:00:00.000Z', title: 'Real Numbers · Test #2', name: 'Real Numbers · Test #2',
  subject: 'Maths', grade: '10', sectionFilter: 'All', totalMarks: 7,
  questions: [question(1, 'A', 1), question(2, 'A', 1), question(3, 'B', 2), question(4, 'C', 3)],
};
const PLAN = {
  v: 1, key: 'k'.repeat(32), kind: 'chapter-test', code: 'CT-M-RN-02', subject: 'maths', topicKey: 'real-numbers', paper: PAPER,
  objective: {
    results: [{ qNumber: 1, id: 'bank-1', selected: '4', correct: true, awarded: 1, total: 1 }, { qNumber: 2, id: 'bank-2', selected: null, correct: false, awarded: 0, total: 1 }],
    awarded: 1, total: 2, answeredCount: 1, totalQuestions: 2,
  },
  subjectiveQNumbers: [3, 4],
};
const ROW3 = { qNumber: 3, couldNotRead: false, ok: true, totalMarks: 2, marksAwarded: 1, percentage: 50, annotatedSteps: [], mistakeSummary: { ...zero, conceptual: 1 }, teacherNote: 'n', marksLostByType: { ...zero, conceptual: 1, unattempted: 0, untyped: 0 } };
const ROW4 = { qNumber: 4, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: 3, percentage: 100, annotatedSteps: [], mistakeSummary: zero, teacherNote: 'good', marksLostByType: { ...zero, unattempted: 0, untyped: 0 } };
const FINAL_BODY = JSON.stringify({
  ok: true, worksheetId: PAPER.worksheetId, totalQuestions: 2, gradedCount: 2, pendingCount: 0, gradedMarksAwarded: 4, gradedMarksTotal: 5,
  worksheetTotalMarks: 5, summary: 's', results: [ROW3, ROW4],
});

function harness({ plan = PLAN, held = false, durable = null } = {}) {
  const fs = fakeFirestore();
  fs.docs.set(ATTEMPT, { state: 'pending', claimId: 'c1', expiresAtMs: T0 + 86_400_000 });
  let now = T0;
  const commits = [];
  const events = [];
  const jobs = jobsLib.createGradingJobs({
    resolveFirestore: () => ({ db: fs.db }),
    commitDeferred: (deferred, graded) => commits.push({ deferred, graded }),
    now: () => now,
    telemetry: { increment: (e) => events.push(e) },
    ...(durable ? { durable: durable(events) } : {}),
  });
  let release = null;
  const gate = held ? new Promise((r) => { release = r; }) : Promise.resolve();
  const submit = () => jobs.submit({
    attempt: { uid: UID, attemptId: JOB_ID, claimId: 'c1' },
    total: 2,
    meta: [{ qNumber: 3, totalMarks: 2 }, { qNumber: 4, totalMarks: 3 }],
    deferred: { kind: 'paper' },
    recordPlan: plan ? JSON.stringify(plan) : null,
    run: async (onRows) => {
      // the grading core marks a delivered grade non-enumerably (charge.cjs isChargeable)
      onRows([{ index: 0, final: true, result: Object.defineProperty({ ...ROW3 }, '_reason', { value: 'graded', enumerable: false }) }]);
      await gate;
      return { ok: true };
    },
    finish: () => ({ body: FINAL_BODY, graded: 2, model: 'm' }),
  });
  return { fs, jobs, commits, events, submit, release: () => release && release(), advance: (ms) => { now += ms; } };
}

const RECORD = `sessionRecords/${UID}/records/CT-M-RN-02`;
const PAYLOAD = `sessionRecords/${UID}/perQuestion/ct:CT-M-RN-02`;

test('DURABLE-RESULTS-1 · done → the record and its payload are in the student\'s account, flagged for MI; charged once, unchanged', async () => {
  const h = harness();
  const out = await h.submit();
  assert.equal(out.ok, true);
  await settle();
  const rec = h.fs.docs.get(RECORD);
  assert.ok(rec, 'the record was written by the server');
  assert.equal(rec.surface, 'chapter-test');
  assert.equal(rec.worksheetId, PAPER.worksheetId);
  assert.equal(rec.status, 'graded');
  assert.equal(rec.marksAwarded, 1 + 1 + 3); // objective 1 + Q3 1 + Q4 3
  assert.equal(rec.miIntake, 'pending');
  assert.equal(rec.miIntakeKey, PLAN.key); // the page that sent THIS grade claims the MI intake with this key
  assert.equal(typeof rec.updatedAt, 'string');
  const pay = h.fs.docs.get(PAYLOAD);
  assert.equal(pay.ref, 'ct:CT-M-RN-02');
  assert.deepEqual(pay.miIntake.items.map((i) => i.q.qNumber), [3, 4]);
  assert.equal(pay.miIntakeKey, PLAN.key); // REVIEW C2: the payload names the grade its MI rows belong to
  // the job itself: done, the plan spent (never kept past the job's end)
  const job = h.fs.docs.get(ATTEMPT).job;
  assert.equal(job.state, 'done');
  assert.equal(job.recordPlan, undefined);
  // CHARGING UNCHANGED: once, the graded count
  assert.deepEqual(h.commits, [{ deferred: { kind: 'paper' }, graded: 2 }]);
  assert.ok(h.events.includes('durable_records.written'));
});

test('DURABLE-RESULTS-1 · idempotent with the page\'s own later write: one document, the same id', async () => {
  const h = harness();
  await h.submit();
  await settle();
  // the page's full-replace write of the SAME record (what writeSessionRecord does) lands on the same doc
  const pageRecord = { ...h.fs.docs.get(RECORD) };
  delete pageRecord.miIntake;
  h.fs.docs.set(RECORD, pageRecord);
  const records = [...h.fs.docs.keys()].filter((k) => k.startsWith(`sessionRecords/${UID}/records/`));
  assert.deepEqual(records, [RECORD]);
  assert.equal(h.fs.docs.get(RECORD).miIntake, undefined); // the page fed MI itself: nothing left for the next open
});

test('DURABLE-RESULTS-1 · no plan → nothing more is written than before', async () => {
  const h = harness({ plan: null });
  await h.submit();
  await settle();
  assert.equal(h.fs.docs.has(RECORD), false);
  assert.equal(h.fs.docs.has(PAYLOAD), false);
  assert.equal(h.fs.docs.get(ATTEMPT).job.state, 'done');
  assert.deepEqual(h.commits, [{ deferred: { kind: 'paper' }, graded: 2 }]);
});

test('DURABLE-RESULTS-1 · interrupted (a reader finds the job dead) → a PARTIAL record from the plan kept on the job, never a 0', async () => {
  const h = harness({ held: true });
  await h.submit();
  await settle();
  // the process dies mid-grade: no heartbeat; a later poll (any process) ends it
  h.advance(10 * 60 * 1000);
  const fresh = jobsLib.createGradingJobs({ resolveFirestore: () => ({ db: h.fs.db }), commitDeferred: (d, g) => h.commits.push({ deferred: d, graded: g }), now: () => T0 + 10 * 60 * 1000 });
  const read = await fresh.read(UID, JOB_ID);
  assert.equal(read.state, 'interrupted');
  const rec = h.fs.docs.get(RECORD);
  assert.ok(rec, 'the interrupted paper was still saved');
  assert.equal(rec.status, 'partial');
  assert.equal(rec.writtenGraded, true);
  assert.equal(rec.marksAwarded, 1 + 1); // objective 1 + Q3 1; Q4 is "not graded", not a 0 in the subtotal
  assert.equal(h.fs.docs.get(PAYLOAD).response.pendingCount, 1);
  assert.deepEqual(h.commits, [{ deferred: { kind: 'paper' }, graded: 1 }]); // charged once, the final row only
  assert.equal(h.fs.docs.get(ATTEMPT).job.recordPlan, undefined);
  h.release();
  await settle();
  assert.equal(h.commits.length, 1); // the late worker charges nothing more
});

test('DURABLE-RESULTS-1 · ERASURE: an account erased mid-grade never gets its record re-created', async () => {
  const h = harness({ held: true });
  await h.submit();
  await settle();
  h.fs.del(ATTEMPT); // erasure deleted the attempt record (it goes BEFORE the session records)
  h.release();
  await settle();
  assert.equal(h.fs.docs.has(RECORD), false);
  assert.equal(h.fs.docs.has(PAYLOAD), false);
  assert.equal(h.fs.docs.has(ATTEMPT), false);
});

test('DURABLE-RESULTS-1 · ERASURE FENCE: attempt records are erased before session records', () => {
  const erasure = require('../services/accountErasure.cjs');
  assert.deepEqual([...erasure.ERASE_FIRST], ['gradingResults.attempts']);
  const order = erasure.planErasure(erasure.loadStudentDataMap()).map((p) => p.id);
  assert.ok(order.indexOf('gradingResults.attempts') < order.indexOf('sessionRecords.records'));
  assert.ok(order.indexOf('gradingResults.attempts') < order.indexOf('sessionRecords.perQuestion'));
  // children still before parents
  assert.ok(order.indexOf('gradingResults.attempts') < order.indexOf('gradingResults'));
  assert.ok(order.indexOf('sessionRecords.records') < order.indexOf('sessionRecords'));
});

test('DURABLE-RESULTS-1 · RECORD-SAFE-1: another paper\'s record, or a GRADED record against a partial, is never replaced', async () => {
  const other = harness();
  other.fs.docs.set(RECORD, { id: 'CT-M-RN-02', worksheetId: 'ws-OTHER', status: 'graded', marksTotal: 9 });
  await other.submit();
  await settle();
  assert.equal(other.fs.docs.get(RECORD).worksheetId, 'ws-OTHER');
  assert.equal(other.fs.docs.has(PAYLOAD), false);

  const graded = harness({ held: true });
  graded.fs.docs.set(RECORD, { id: 'CT-M-RN-02', worksheetId: PAPER.worksheetId, status: 'graded', marksTotal: 7, marksAwarded: 6 });
  await graded.submit();
  await settle();
  const fresh = jobsLib.createGradingJobs({ resolveFirestore: () => ({ db: graded.fs.db }), now: () => T0 + 10 * 60 * 1000 });
  await fresh.read(UID, JOB_ID); // interrupted → a partial, which must not replace the graded record
  assert.equal(graded.fs.docs.get(RECORD).marksAwarded, 6);
  graded.release();
  await settle();
});

test('DURABLE-RESULTS-1 · an invalid or oversized plan writes nothing and never breaks the job', async () => {
  const bad = harness({ plan: { ...PLAN, code: '../../users/x' } });
  await bad.submit();
  await settle();
  assert.equal([...bad.fs.docs.keys()].some((k) => k.startsWith('sessionRecords/')), false);
  assert.equal(bad.fs.docs.get(ATTEMPT).job.state, 'done');
  assert.ok(bad.events.includes('durable_records.plan_invalid'));
  assert.equal(durableLib.planJsonOf({ recordPlan: { big: 'x'.repeat(durableLib.PLAN_MAX_BYTES) } }), null);
  assert.equal(durableLib.planJsonOf({}), null);
  assert.equal(durableLib.planJsonOf({ recordPlan: [1] }), null);
  assert.equal(typeof durableLib.planJsonOf({ recordPlan: PLAN }), 'string');
});

test('DURABLE-RESULTS-1 · the builder the server loads is PURE: no Firebase client, no browser module in its import graph', () => {
  const before = new Set(Object.keys(require.cache));
  durableLib.defaultLoadPlanLib();
  const loaded = Object.keys(require.cache).filter((k) => !before.has(k)).map((k) => path.relative(path.join(__dirname, '..', '..'), k));
  for (const f of loaded) {
    assert.ok(!/firebase|firestoreSdk|firebaseClient|sessionRecordsOutbox|aiClient|window/i.test(f), `impure import in the server's record builder: ${f}`);
  }
  const lib = durableLib.defaultLoadPlanLib();
  assert.equal(typeof lib.finalizeRecordPlan, 'function');
});

test('REVIEW B3 · a failing durable step never blocks the job\'s end or its charge (done and interrupted)', async () => {
  const failing = (events) => {
    const real = durableLib.createDurableRecords({ now: () => T0, telemetry: { increment: (e) => events.push(e) } });
    return { ...real, readAndDecide: async () => { throw new Error('record read failed'); } };
  };
  const h = harness({ durable: failing });
  await h.submit();
  await settle();
  assert.equal(h.fs.docs.get(ATTEMPT).job.state, 'done');
  assert.deepEqual(h.commits, [{ deferred: { kind: 'paper' }, graded: 2 }]); // charged once
  assert.equal(h.fs.docs.has(RECORD), false);
  assert.ok(h.events.includes('durable_records.skipped_on_error'));
  assert.ok(!h.events.includes('grading_jobs.done_failed'));

  const i = harness({ held: true });
  await i.submit();
  await settle();
  const events = [];
  const reader = jobsLib.createGradingJobs({
    resolveFirestore: () => ({ db: i.fs.db }),
    commitDeferred: (d, g) => i.commits.push({ deferred: d, graded: g }),
    now: () => T0 + 10 * 60 * 1000,
    telemetry: { increment: (e) => events.push(e) },
    durable: failing(events),
  });
  const read = await reader.read(UID, JOB_ID);
  assert.equal(read.state, 'interrupted');
  assert.deepEqual(i.commits, [{ deferred: { kind: 'paper' }, graded: 1 }]);
  assert.ok(events.includes('durable_records.skipped_on_error'));
  i.release();
  await settle();
});

test('REVIEW N-c · a failure that never reached the durable step is NOT counted as durable_records.skipped_on_error', async () => {
  const h = harness({ held: true });
  await h.submit();
  await settle();
  // every transaction from here fails BEFORE it reads anything (not the durable step): the end is retried by nobody
  const realTx = h.fs.db.runTransaction;
  h.fs.db.runTransaction = async () => { throw new Error('contention'); };
  h.release();
  await settle();
  assert.ok(h.events.includes('grading_jobs.done_failed'));
  assert.ok(!h.events.includes('durable_records.skipped_on_error'));
  h.fs.db.runTransaction = realTx;
});

test('MISSING-PAGE-1 (owner ruling D) · "grade the remaining N" with a carried plan → the account ends with the MERGED paper, not the partial', async () => {
  const fs = fakeFirestore();
  fs.docs.set(ATTEMPT, { state: 'pending', claimId: 'c1', expiresAtMs: T0 + 86_400_000 });
  // what the interrupted first job left in the account: Q3 graded, Q4 "not graded" (a partial)
  fs.docs.set(RECORD, { id: 'CT-M-RN-02', worksheetId: PAPER.worksheetId, surface: 'chapter-test', status: 'partial', marksAwarded: 2, questionIds: ['bank-3'], miIntake: 'done', miIntakeKey: 'j'.repeat(32) });
  fs.docs.set(PAYLOAD, { ref: 'ct:CT-M-RN-02', worksheetId: PAPER.worksheetId, surface: 'chapter-test' });
  const commits = [];
  const jobs = jobsLib.createGradingJobs({ resolveFirestore: () => ({ db: fs.db }), commitDeferred: (d, g) => commits.push({ deferred: d, graded: g }), now: () => T0 });
  const carried = { ...PLAN, key: 'm'.repeat(32), carry: { total: 2, kept: [{ index: 0, row: ROW3 }], remaining: [1] } };
  const subsetBody = JSON.stringify({ ok: true, worksheetId: PAPER.worksheetId, totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 3, gradedMarksTotal: 3, worksheetTotalMarks: 3, summary: '', results: [ROW4] });
  const out = await jobs.submit({
    attempt: { uid: UID, attemptId: JOB_ID, claimId: 'c1' },
    total: 1,
    meta: [{ qNumber: 4, totalMarks: 3 }],
    deferred: { kind: 'paper' },
    recordPlan: JSON.stringify(carried),
    run: async () => ({ ok: true }),
    finish: () => ({ body: subsetBody, graded: 1, model: 'm' }),
  });
  assert.equal(out.ok, true);
  await settle();
  const rec = fs.docs.get(RECORD);
  assert.equal(rec.status, 'graded', 'the merged paper replaced the interrupted partial');
  assert.equal(rec.marksAwarded, 1 + 1 + 3); // objective 1 + the kept Q3 1 + the newly graded Q4 3
  assert.equal(rec.miIntake, 'pending');
  assert.equal(rec.miIntakeKey, carried.key);
  assert.deepEqual(fs.docs.get(PAYLOAD).miIntake.items.map((i) => i.q.qNumber), [3, 4]); // the whole paper's rows (stable ids: a repeat replaces)
  assert.deepEqual(commits, [{ deferred: { kind: 'paper' }, graded: 1 }]); // CHARGE UNCHANGED: only the subset's graded question, once
});

/* ── DURABLE-CI-1 — the Answer Checker: whole paper (mixed subjects, filed per question) and single question ── */

function ciHarness({ plan, body, lane = null, total, meta }) {
  const fs = fakeFirestore();
  fs.docs.set(ATTEMPT, { state: 'pending', claimId: 'c1', expiresAtMs: T0 + 86_400_000 });
  const commits = [];
  const jobs = jobsLib.createGradingJobs({
    resolveFirestore: () => ({ db: fs.db }),
    commitDeferred: (deferred, graded) => commits.push({ deferred, graded }),
    now: () => T0,
    telemetry: { increment: () => {} },
  });
  const submit = () => jobs.submit({
    attempt: { uid: UID, attemptId: JOB_ID, claimId: 'c1' },
    total, meta, deferred: { kind: 'ci' }, ...(lane ? { lane } : {}),
    recordPlan: JSON.stringify(plan),
    run: async () => ({ ok: true }),
    finish: () => ({ body: JSON.stringify(body), graded: 1, model: 'm' }),
  });
  return { fs, commits, submit };
}

const CI_PAPER_PLAN = {
  v: 1, key: 'c'.repeat(32), kind: 'ci-paper', code: 'CI-M-MIX-03', title: 'Answer Checker · CI-M-MIX-03',
  filing: { subject: 'Maths', topicName: 'Real Numbers', topicSlug: 'real-numbers' }, topicSource: 'inferred',
  topics: [
    { qNumber: 1, topicSlug: 'real-numbers', topicName: 'Real Numbers', subject: 'Maths' },
    { qNumber: 2, topicSlug: 'chemical-reactions-and-equations', topicName: 'Chemical Reactions and Equations', subject: 'Science' },
  ],
  detected: [{ questionNumber: 1, questionText: 'Prove root 2 is irrational' }, { questionNumber: 2, questionText: 'Balance Fe + H2O' }],
};
const ciRow = (qNumber, m) => ({ qNumber, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: m, percentage: 0, annotatedSteps: [], mistakeSummary: { ...zero, calculation: m < 3 ? 1 : 0 }, teacherNote: 't', marksLostByType: { ...zero, calculation: 3 - m, unattempted: 0, untyped: 0 } });
const CI_BODY = { ok: true, worksheetId: 'ci:CI-M-MIX-03', totalQuestions: 2, gradedCount: 2, pendingCount: 0, gradedMarksAwarded: 4, gradedMarksTotal: 6, worksheetTotalMarks: 6, summary: '', results: [ciRow(1, 2), ciRow(2, 2)] };

test('DURABLE-CI-1 · Answer Checker WHOLE PAPER: the server saves it, MIXED (Maths + Science) — each question filed under its own subject and chapter', async () => {
  const h = ciHarness({ plan: CI_PAPER_PLAN, body: CI_BODY, total: 2, meta: [{ qNumber: 1, totalMarks: 3 }, { qNumber: 2, totalMarks: 3 }] });
  assert.equal((await h.submit()).ok, true);
  await settle();
  const rec = h.fs.docs.get(`sessionRecords/${UID}/records/CI-M-MIX-03`);
  assert.ok(rec, 'the record was written by the server');
  assert.equal(rec.surface, 'check-improve');
  assert.equal(rec.worksheetId, 'ci:CI-M-MIX-03');
  assert.equal(rec.topicSource, 'mixed'); // two chapters: never filed under one chapter's progress
  assert.deepEqual(rec.topicKeys, []);
  assert.equal(rec.title, 'Maths + Science · 2 chapters · CI-M-MIX-03');
  assert.equal(rec.miIntake, 'pending');
  assert.equal(rec.miIntakeKey, CI_PAPER_PLAN.key);
  const pay = h.fs.docs.get(`sessionRecords/${UID}/perQuestion/ci:CI-M-MIX-03`);
  assert.deepEqual(pay.questionTexts, ['Prove root 2 is irrational', 'Balance Fe + H2O']);
  assert.deepEqual(pay.miIntake.ci.map((it) => [it.questionId, it.filing.subject, it.filing.topicSlug]), [
    ['ci:CI-M-MIX-03:q1', 'Maths', 'real-numbers'],
    ['ci:CI-M-MIX-03:q2', 'Science', 'chemical-reactions-and-equations'],
  ]);
  assert.deepEqual(h.commits, [{ deferred: { kind: 'ci' }, graded: 1 }]); // charging unchanged
});

const CI_SINGLE_PLAN = {
  v: 1, key: 's'.repeat(32), kind: 'ci-single', code: 'CI-M-REAL-02', title: 'Real Numbers · Check #2', subject: 'Maths',
  topicName: 'Real Numbers', topicSlug: 'real-numbers', topicSource: 'confirmed', question: 'Find the HCF of 12 and 18', detectionOverride: null,
};
const SINGLE_BODY = { ok: true, totalMarks: 2, marksAwarded: 1, percentage: 50, annotatedSteps: [{ stepNumber: 1, description: 'd', status: 'incorrect', marksAwarded: 0, marksDeducted: 1, mistakeType: 'calculation' }], mistakeSummary: { ...zero, calculation: 1 }, teacherNote: 'n', couldNotRead: false };

test('DURABLE-CI-1 · Answer Checker SINGLE question (its own job lane): the server saves the check + its MI fact', async () => {
  const h = ciHarness({ plan: CI_SINGLE_PLAN, body: SINGLE_BODY, lane: jobsLib.SINGLE_LANE, total: 1, meta: [{ qNumber: 1, totalMarks: 2 }] });
  assert.equal((await h.submit()).ok, true);
  await settle();
  const rec = h.fs.docs.get(`sessionRecords/${UID}/records/CI-M-REAL-02`);
  assert.ok(rec);
  assert.equal(rec.surface, 'check-improve');
  assert.equal(rec.title, 'Real Numbers · Check #2');
  assert.deepEqual(rec.topicKeys, ['real-numbers']);
  assert.equal(rec.marksAwarded, 1);
  assert.equal(rec.miIntake, 'pending');
  const pay = h.fs.docs.get(`sessionRecords/${UID}/perQuestion/ci:CI-M-REAL-02`);
  assert.deepEqual(pay.questionTexts, ['Find the HCF of 12 and 18']);
  assert.equal(pay.miIntake.ciSingle.question, 'Find the HCF of 12 and 18');
  assert.equal(pay.miIntake.ciSingle.graded.marksAwarded, 1);
});

test('DURABLE-CI-1 · a single check that was NOT graded (could not read) saves nothing — as on the page', async () => {
  const h = ciHarness({ plan: CI_SINGLE_PLAN, body: { ...SINGLE_BODY, couldNotRead: true, marksAwarded: 0 }, lane: jobsLib.SINGLE_LANE, total: 1, meta: [{ qNumber: 1, totalMarks: 2 }] });
  await h.submit();
  await settle();
  assert.equal(h.fs.docs.get(`sessionRecords/${UID}/records/CI-M-REAL-02`), undefined);
});

/* ── C12-TS-RUNNER-1: a Class 12 Test Series paper is recorded APART (sessionRecordsC12) and WITHOUT MI intake ── */
test('C12-TS-RUNNER-1 · a Class 12 paper is written to sessionRecordsC12 with no MI intake; a Class 10 paper is unchanged', async () => {
  const durable = durableLib.createDurableRecords({ now: () => T0 });
  const c12Paper = { ...PAPER, worksheetId: 'ct-c12s-01--abc', grade: '12' };
  const c12Plan = { ...PLAN, code: 'CT-C12S-01-S1', paper: c12Paper };
  const body = JSON.parse(FINAL_BODY);
  body.worksheetId = c12Paper.worksheetId;
  const prepared = durable.prepare(UID, JSON.stringify(c12Plan), body);
  assert.ok(prepared, 'the C12 plan is a valid plan');
  assert.equal(prepared.record.miIntake, undefined);
  assert.equal(prepared.record.miIntakeKey, undefined);
  assert.equal(prepared.payload.miIntake, undefined);
  const fs = fakeFirestore();
  const writes = await fs.db.runTransaction((tx) => durable.readAndDecide(tx, fs.db, UID, prepared));
  assert.deepEqual(writes.map((w) => w.ref.path), [`sessionRecordsC12/${UID}/records/CT-C12S-01-S1`, `sessionRecordsC12/${UID}/perQuestion/ct:CT-C12S-01-S1`]);
  // Class 10: the same builder, the Class 10 root and the MI intake exactly as before
  const c10 = durable.prepare(UID, JSON.stringify(PLAN), FINAL_BODY);
  assert.equal(c10.record.miIntake, 'pending');
  const w10 = await fs.db.runTransaction((tx) => durable.readAndDecide(tx, fs.db, UID, c10));
  assert.deepEqual(w10.map((w) => w.ref.path), [RECORD, PAYLOAD]);
  assert.equal(durableLib.recordsRootFor('fm-c12a-07--x'), 'sessionRecordsC12');
  assert.equal(durableLib.recordsRootFor('fm-ts1-m3--x'), 'sessionRecords');
  assert.equal(durableLib.recordsRootFor('ws-1'), 'sessionRecords');
});
