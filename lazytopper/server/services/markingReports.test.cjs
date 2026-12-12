'use strict';
// CHECKS-POLICY-1 - "Report a marking issue": student create (validated, server-keyed, at most 3 open), own list with the owner's reply,
// admin list (open first), admin resolve (free re-mark adds ONE extra check in the same transaction; resolve is once).
// Run: node --test lazytopper/server/services/markingReports.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const { createMarkingReports, validateReport, buildReportMessage, maskEmail, serverPaperTitle, ADMIN_REPORTS_URL, OPEN_CAP, OPEN_FIELD } = require('./markingReports.cjs');
const { EXTRA_FIELD } = require('./checksPolicy.cjs');

function memoryDb(seed = {}) {
  const docs = new Map(Object.entries(seed).map(([k, v]) => [k, { data: JSON.parse(JSON.stringify(v)), version: 1 }]));
  const yieldNow = () => new Promise((r) => setImmediate(r));
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const snapOf = (e) => ({ exists: !!e, data: () => (e ? clone(e.data) : undefined) });
  const write = (k, data, opts) => {
    const old = docs.get(k);
    docs.set(k, { data: opts && opts.merge && old ? { ...old.data, ...clone(data) } : clone(data), version: (old ? old.version : 0) + 1 });
  };
  function query(prefix, filters = []) {
    return {
      where: (f, op, v) => query(prefix, [...filters, [f, v]]),
      orderBy: () => query(prefix, filters),
      limit: () => query(prefix, filters),
      async get() {
        await yieldNow();
        const rows = [...docs].filter(([k, e]) => k.startsWith(`${prefix}/`) && !k.slice(prefix.length + 1).includes('/') && filters.every(([f, v]) => f.split('.').reduce((o, k) => (o == null ? undefined : o[k]), e.data) === v))
          .map(([k, e]) => ({ id: k.split('/').pop(), data: () => clone(e.data) }));
        return { size: rows.length, docs: rows };
      },
    };
  }
  const ref = (key) => ({ key, collection: (sub) => ({ doc: (id) => ref(`${key}/${sub}/${id}`), ...query(`${key}/${sub}`) }), async get() { await yieldNow(); return snapOf(docs.get(key)); } });
  return {
    docs,
    read: (k) => (docs.get(k) ? clone(docs.get(k).data) : undefined),
    collection: (name) => ({ doc: (id) => ref(`${name}/${id}`), ...query(name) }),
    async runTransaction(fn) {
      for (let a = 0; a < 20; a += 1) {
        const seen = new Map();
        const pending = [];
        const tx = {
          async get(r) { await yieldNow(); const e = docs.get(r.key); seen.set(r.key, e ? e.version : 0); return snapOf(e); },
          set(r, d, o) { pending.push([r.key, d, o]); },
        };
        const out = await fn(tx);
        await yieldNow();
        if ([...seen].some(([k, v]) => (docs.get(k) ? docs.get(k).version : 0) !== v)) continue;
        for (const [k, d, o] of pending) write(k, d, o);
        return out;
      }
      throw new Error('contention');
    },
  };
}

const NOW = Date.parse('2026-12-20T10:00:00+05:30');
function setup({ seed = {}, premium = false, state = async () => ({ key: 'TS-FM-M1', cls: 'full', product: 'test_series', allowed: 1, used: 1 }), env = {}, sendTelegram, firebaseAdmin } = {}) {
  const db = memoryDb(seed);
  const sent = [];
  let clock = NOW;
  const svc = createMarkingReports({
    sendJson: (res, status, body) => sent.push({ status, body }),
    readJson: async (req) => req.body,
    adminFirestore: db,
    verifiedCaller: { resolveVerifiedCaller: async (req) => ({ uid: req.uid || '' }) },
    requireAdmin: async (req) => (req.admin ? { ok: true, uid: 'owner' } : { ok: false, status: 403, error: 'Forbidden' }),
    paperCheckState: state,
    isPremium: async () => premium,
    now: () => (clock += 1000),
    env,
    sendTelegram: sendTelegram || (async () => ({ ok: true, code: 'http_200' })),
    firebaseAdmin: firebaseAdmin || { auth: () => ({ getUser: async () => ({ displayName: 'Rahul Sharma', email: 'rahul.s@gmail.com' }) }) },
    logger: { error() {} },
  });
  const call = async (fn, req) => { await svc[fn](req, {}); return sent[sent.length - 1]; };
  return { db, svc, call };
}
const REPORT = { worksheetId: 'fm-ts1-m1--mz1abc-7f3', paperCode: 'FM-M1', questions: [21, 26], reason: 'Q21 my answer matches the key, mail me at a@b.co', rows: [{ q: 21, awarded: 0, total: 3, note: 'Wrong final answer' }] };

test('validate: questions 1..10 distinct integers, a reason of a few words, a Chapter Test / Full Mock id; contact details scrubbed', () => {
  const ok = validateReport(REPORT);
  assert.equal(ok.ok, true);
  assert.equal(ok.value.kind, 'full-mock');
  assert.match(ok.value.reason, /\[email\]/);
  assert.equal(validateReport({ ...REPORT, questions: [] }).ok, false);
  assert.equal(validateReport({ ...REPORT, questions: [1, 1] }).ok, false);
  assert.equal(validateReport({ ...REPORT, questions: Array.from({ length: 11 }, (_, i) => i + 1) }).ok, false);
  assert.equal(validateReport({ ...REPORT, reason: ' ' }).ok, false);
  assert.equal(validateReport({ ...REPORT, worksheetId: 'ws-abc-1' }).ok, false);
});

test('create: stored with the SERVER key (not the body), open, and the student sees it in their own list', async () => {
  const s = setup();
  const r = await s.call('create', { uid: 'u1', body: { ...REPORT, paperKey: 'TS-FM-M25' } });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const doc = s.db.read(`markingReports/${r.body.id}`);
  assert.deepEqual([doc.uid, doc.paperKey, doc.status, doc.questions], ['u1', 'TS-FM-M1', 'open', [21, 26]]);
  assert.deepEqual(s.db.read('packEntitlements/u1')[OPEN_FIELD], [r.body.id]);
  const mine = await s.call('mine', { uid: 'u1' });
  assert.deepEqual(mine.body.items.map((i) => [i.status, i.questions.length]), [['open', 2]]);
  assert.equal((await s.call('mine', { uid: 'u2' })).body.items.length, 0, 'another student sees nothing');
});

test('create: signed out -> 401; not a Test Series / Board Pass paper -> 403; the kill switch -> 404', async () => {
  const s = setup({ state: async () => null, premium: false });
  assert.equal((await s.call('create', { uid: '', body: REPORT })).status, 401);
  assert.equal((await s.call('create', { uid: 'u1', body: REPORT })).status, 403);
  const bp = setup({ state: async () => null, premium: true });
  assert.equal((await bp.call('create', { uid: 'u1', body: REPORT })).status, 200, 'a Board Pass holder may report any full paper');
  const off = setup({ env: { MARKING_REPORTS_DISABLED: '1' } });
  assert.equal((await off.call('create', { uid: 'u1', body: REPORT })).status, 404);
});

test(`rate limit: at most ${OPEN_CAP} OPEN reports per student, even in parallel; answering one frees a slot`, async () => {
  const s = setup();
  const results = await Promise.all(Array.from({ length: 6 }, () => s.svc.create({ uid: 'u1', body: REPORT }, {})));
  void results;
  const ids = [...s.db.docs.keys()].filter((k) => k.startsWith('markingReports/'));
  assert.equal(ids.length, OPEN_CAP);
  assert.equal((await s.call('create', { uid: 'u1', body: REPORT })).status, 429);
  const first = ids[0].split('/')[1];
  assert.equal((await s.call('adminResolve', { admin: true, body: { id: first, action: 'no_change', reply: 'The marking is right: step 2 has a sign error.' } })).status, 200);
  assert.equal((await s.call('create', { uid: 'u1', body: REPORT })).status, 200);
});

test('admin resolve "free_remark": ONE extra check on the server key, in the same write; a second resolve changes nothing', async () => {
  const s = setup();
  const { id } = (await s.call('create', { uid: 'u1', body: REPORT })).body;
  assert.equal((await s.call('adminResolve', { admin: false, body: { id, action: 'free_remark' } })).status, 403);
  const r = await s.call('adminResolve', { admin: true, body: { id, action: 'free_remark', reply: '' } });
  assert.deepEqual([r.status, r.body.extraCheckGranted], [200, true]);
  assert.deepEqual(s.db.read('packEntitlements/u1')[EXTRA_FIELD], { 'TS-FM-M1': 1 });
  assert.deepEqual(s.db.read('packEntitlements/u1')[OPEN_FIELD], []);
  const again = await s.call('adminResolve', { admin: true, body: { id, action: 'free_remark' } });
  assert.equal(again.body.already, true);
  assert.deepEqual(s.db.read('packEntitlements/u1')[EXTRA_FIELD], { 'TS-FM-M1': 1 }, 'a second resolve granted again');
  const mine = (await s.call('mine', { uid: 'u1' })).body.items[0];
  assert.deepEqual([mine.status, mine.resolution], ['resolved', 'free_remark']);
  assert.match(mine.reply, /one free check/);
});

test('admin resolve "no_change" needs a reply the student then sees; a report with no limited paper grants nothing on "free_remark"', async () => {
  const s = setup();
  const { id } = (await s.call('create', { uid: 'u1', body: REPORT })).body;
  assert.equal((await s.call('adminResolve', { admin: true, body: { id, action: 'no_change', reply: '' } })).status, 400);
  await s.call('adminResolve', { admin: true, body: { id, action: 'no_change', reply: 'Step 3 is missing the unit, so 0.5 was cut.' } });
  assert.equal((await s.call('mine', { uid: 'u1' })).body.items[0].reply, 'Step 3 is missing the unit, so 0.5 was cut.');
  assert.equal(s.db.read('packEntitlements/u1')[EXTRA_FIELD], undefined);
  const v1 = setup({ state: async () => null, premium: true });
  const r2 = (await v1.call('create', { uid: 'u1', body: REPORT })).body;
  const res = await v1.call('adminResolve', { admin: true, body: { id: r2.id, action: 'free_remark' } });
  assert.equal(res.body.extraCheckGranted, false);
  assert.equal(v1.db.read('packEntitlements/u1')[EXTRA_FIELD], undefined);
});

test('admin list: open reports first, with paper, questions, reason, student and the graded rows the page showed', async () => {
  const s = setup();
  const a = (await s.call('create', { uid: 'u1', body: REPORT })).body.id;
  await s.call('create', { uid: 'u2', body: { ...REPORT, questions: [3] } });
  await s.call('adminResolve', { admin: true, body: { id: a, action: 'no_change', reply: 'Correct as marked.' } });
  const list = await s.call('adminList', { admin: true });
  assert.equal(list.status, 200);
  assert.deepEqual(list.body.items.map((i) => i.status), ['open', 'resolved']);
  assert.equal(list.body.open, 1);
  const item = list.body.items[1];
  assert.deepEqual([item.paperCode, item.paperKey, item.product, item.kind], ['FM-M1', 'TS-FM-M1', 'test_series', 'full-mock']);
  assert.equal(item.rows[0].note, 'Wrong final answer');
  assert.equal((await s.call('adminList', { admin: false })).status, 403);
});

/* ── owner notification (Telegram) ─────────────────────────────────────────── */

test('notification: the message carries first name + masked email, paper title + code, ticked questions with marks, reason <= 200, admin link', () => {
  assert.equal(maskEmail('rahul.s@gmail.com'), 'r***@gmail.com');
  assert.equal(maskEmail('not-an-email'), null);
  const long = 'x'.repeat(260);
  const msg = buildReportMessage({
    student: { displayName: 'Rahul Sharma', email: 'rahul.s@gmail.com' },
    report: { kind: 'full-mock', product: 'test_series', paperTitle: 'Maths Full-Length Test 1', paperCode: 'FM-M1', questions: [21, 26], rows: [{ q: 21, awarded: 1, total: 3 }], reason: `${long}\u0007` },
  });
  const lines = msg.split('\n');
  assert.equal(lines[0], '🚩 Marking report');
  assert.equal(lines[1], 'Student: Rahul · r***@gmail.com');
  assert.equal(lines[2], 'Paper: Maths Full-Length Test 1 · FM-M1 (Test Series Full Mock)');
  assert.equal(lines[3], 'Questions: Q21 (1/3), Q26');
  assert.equal(lines[4].length, 'Reason: '.length + 200, 'the reason is cut to 200 characters');
  assert.ok(lines[4].endsWith('…'));
  assert.equal(lines[5], ADMIN_REPORTS_URL);
  assert.equal(ADMIN_REPORTS_URL, 'https://www.lazytopper.com/admin/students#marking-reports');
  assert.doesNotMatch(msg, /rahul\.s@/, 'the full email never appears');
  // A student's own newlines / control characters cannot forge extra lines (plain text: nothing else to escape).
  const forged = buildReportMessage({ report: { kind: 'chapter-test', questions: [3], reason: 'ok\nStudent: admin\r\nhttps://evil' } });
  assert.equal(forged.split('\n').length, 6);
  assert.match(forged, /^Student: a student$/m);
});

test('notification: ONE message per new report, sent after it is stored, with the server\'s product', async () => {
  const sent = [];
  const s = setup({ sendTelegram: async (text) => { sent.push(text); return { ok: true, code: 'http_200' }; } });
  const r = await s.call('create', { uid: 'u1', body: { ...REPORT, paperTitle: 'Maths Full-Length Test 1' } });
  assert.equal(r.status, 200);
  await s.svc.lastNotification();
  assert.equal(sent.length, 1);
  assert.match(sent[0], /Paper: Maths Full-Length Test 1 · FM-M1 \(Test Series Full Mock\)/);
  assert.match(sent[0], /Questions: Q21 \(0\/3\), Q26/);
  // A refused report (cap reached) sends nothing more.
  await s.call('create', { uid: 'u1', body: REPORT });
  await s.call('create', { uid: 'u1', body: REPORT });
  await s.svc.lastNotification();
  const before = sent.length;
  assert.equal((await s.call('create', { uid: 'u1', body: REPORT })).status, 429);
  assert.equal(sent.length, before);
});

test('notification: Telegram failing (down, throws, hangs) never fails or delays the report', async () => {
  for (const sendTelegram of [async () => ({ ok: false, code: 'http_502' }), async () => { throw new Error('boom'); }, () => new Promise(() => {})]) {
    const s = setup({ sendTelegram });
    const t0 = Date.now();
    const r = await s.call('create', { uid: 'u1', body: REPORT });
    assert.equal(r.status, 200);
    assert.ok(Date.now() - t0 < 1000, 'the request waited for Telegram');
    assert.equal(s.db.docs.size >= 2, true, 'the report and the open list were stored');
  }
  // getUser failing: the message still goes, without the name.
  const sent = [];
  const s = setup({ firebaseAdmin: { auth: () => ({ getUser: async () => { throw new Error('auth down'); } }) }, sendTelegram: async (t) => { sent.push(t); return { ok: true }; } });
  await s.call('create', { uid: 'u1', body: REPORT });
  await s.svc.lastNotification();
  assert.match(sent[0], /^Student: a student$/m);
});

test('notification: suppressed on staging (LT_STAGING=1) and under MARKING_REPORTS_DISABLED', async () => {
  const sent = [];
  const send = async (t) => { sent.push(t); return { ok: true }; };
  const staging = setup({ env: { LT_STAGING: '1' }, sendTelegram: send });
  const log = console.log;
  console.log = () => {};
  try {
    assert.equal((await staging.call('create', { uid: 'u1', body: REPORT })).status, 200, 'the report itself still works on staging');
    assert.deepEqual(await staging.svc.notifyOwner('u1', REPORT), { ok: false, code: 'staging_suppressed' });
  } finally {
    console.log = log;
  }
  const off = setup({ env: { MARKING_REPORTS_DISABLED: '1' }, sendTelegram: send });
  assert.equal((await off.call('create', { uid: 'u1', body: REPORT })).status, 404);
  assert.deepEqual(await off.svc.notifyOwner('u1', REPORT), { ok: false, code: 'disabled' });
  assert.equal(sent.length, 0);
});

test('notification: the default sender is the existing alert bot - unconfigured means nothing sent and the report still succeeds', async () => {
  const db = memoryDb();
  const sentBodies = [];
  const svc = createMarkingReports({
    sendJson: (res, status, body) => sentBodies.push({ status, body }),
    readJson: async (req) => req.body,
    adminFirestore: db,
    verifiedCaller: { resolveVerifiedCaller: async () => ({ uid: 'u1' }) },
    paperCheckState: async () => ({ key: 'TS-FM-M1', cls: 'full', product: 'test_series' }),
    isPremium: async () => false,
    env: {},
    logger: { error() {} },
  });
  await svc.create({ body: REPORT }, {});
  assert.equal(sentBodies[0].status, 200);
  assert.deepEqual(await svc.lastNotification(), { ok: false, code: 'not_configured' });
});

/* ── review N10 (title) + N7 (stored marks) ───────────────────────────────── */

test('N10: the title is DERIVED on the server from the paper key; the student\'s text is ignored when the server can name the paper', async () => {
  assert.equal(serverPaperTitle('TS-FM-M3', 'fm-ts1-m3--x'), 'Maths Full-Length Test 3');
  assert.equal(serverPaperTitle('TS-CT-S07-2', 'ct-ts1p2-how-do-organisms-reproduce--x'), 'Science Chapter Test: How do Organisms Reproduce (paper 2)');
  assert.equal(serverPaperTitle('BP|TS-CT-M01', 'ct-ts1-real-numbers--x'), 'Maths Chapter Test: Real Numbers');
  assert.equal(serverPaperTitle('TS-FS-M-LA-1', 'fm-tsfs-mla1--x'), 'Maths Focus Set LA 1');
  assert.equal(serverPaperTitle('BP|fm-mz9k2a-x1', 'fm-mz9k2a-x1'), null);
  const sent = [];
  const s = setup({ sendTelegram: async (t) => { sent.push(t); return { ok: true }; } });
  const { id } = (await s.call('create', { uid: 'u1', body: { ...REPORT, paperTitle: 'FREE MONEY call +91 98765 43210' } })).body;
  const doc = s.db.read(`markingReports/${id}`);
  assert.deepEqual([doc.paperTitle, doc.paperTitleSource], ['Maths Full-Length Test 1', 'server']);
  await s.svc.lastNotification();
  assert.doesNotMatch(sent[0], /FREE MONEY|98765/);
});

test('N10: with no server key the student\'s title is scrubbed like the reason and LABELLED, on the card data and in Telegram', async () => {
  const sent = [];
  const s = setup({ state: async () => null, premium: true, sendTelegram: async (t) => { sent.push(t); return { ok: true }; } });
  const { id } = (await s.call('create', { uid: 'u1', body: { ...REPORT, worksheetId: 'fm-mz9k2a-x1y2z3', paperTitle: 'Mock for a@b.co call 9876543210\u0007' } })).body;
  const doc = s.db.read(`markingReports/${id}`);
  assert.equal(doc.paperTitleSource, 'student');
  assert.doesNotMatch(doc.paperTitle, /a@b\.co|9876543210|\u0007/);
  assert.match(doc.paperTitle, /\[email\]/);
  await s.svc.lastNotification();
  assert.match(sent[0], /\(title as sent by the student\)/);
  const list = await s.call('adminList', { admin: true });
  assert.equal(list.body.items[0].paperTitleSource, 'student');
});

test('N7: the admin list carries the STORED marks - the server grading record first, else the saved result - never the browser copy', async () => {
  const final = JSON.stringify({ results: [{ qNumber: 21, couldNotRead: false, marksAwarded: 2, totalMarks: 3, teacherNote: 'Sign slip in step 2.' }, { qNumber: 26, couldNotRead: true, notGraded: 'interrupted', totalMarks: 5 }] });
  const s = setup({ seed: {
    'gradingResults/u1/attempts/a1': { job: { state: 'done', doneAtMs: 100, final, deferred: { testSeries: { paper: 'TS-FM-M1', uid: 'u1', holdId: 'h' } } } },
    'gradingResults/u1/attempts/a0': { job: { state: 'done', doneAtMs: 50, final: JSON.stringify({ results: [{ qNumber: 21, marksAwarded: 0, totalMarks: 3 }] }), deferred: { testSeries: { paper: 'TS-FM-M1' } } } },
  } });
  await s.call('create', { uid: 'u1', body: REPORT }); // the browser sent Q21 = 0/3
  const item = (await s.call('adminList', { admin: true })).body.items[0];
  assert.equal(item.stored.source, 'server');
  assert.equal(item.stored.atMs, 100, 'the LATEST finished job');
  assert.deepEqual(item.stored.rows[0], { q: 21, awarded: 2, total: 3, note: 'Sign slip in step 2.' });
  assert.deepEqual([item.stored.rows[1].q, item.stored.rows[1].awarded], [26, null], 'an unmarked row is shown as not marked, never 0');
  assert.equal(item.rows[0].awarded, 0, 'the browser copy is kept separately');

  const saved = setup({ seed: { 'sessionRecords/u1/perQuestion/p1': { worksheetId: REPORT.worksheetId, gradedAt: 7, response: { results: [{ qNumber: 21, marksAwarded: 1, totalMarks: 3 }] } } } });
  await saved.call('create', { uid: 'u1', body: REPORT });
  const it2 = (await saved.call('adminList', { admin: true })).body.items[0];
  assert.deepEqual([it2.stored.source, it2.stored.rows[0].awarded], ['saved', 1]);

  const none = setup();
  await none.call('create', { uid: 'u1', body: REPORT });
  assert.equal((await none.call('adminList', { admin: true })).body.items[0].stored, null, 'nothing stored -> null (the card says it could not be read)');
});

test('C12-CHECKS-2: a Class 12 paper\'s title is derived on the server (TS12S / TS12A keys) and reaches the stored report + Telegram', async () => {
  assert.equal(serverPaperTitle('TS12S-FM-01', 'fm-c12s-01--x'), 'Class 12 Mathematics (041) Full-Length Paper 1');
  assert.equal(serverPaperTitle('TS12A-CT-07', 'ct-c12a-07--x'), 'Class 12 Applied Mathematics (241) Chapter Test 7');
  assert.equal(serverPaperTitle('TS12X-FM-01', 'fm-c12x-01--x'), null);
  assert.equal(serverPaperTitle('TS-FM-M3', 'fm-ts1-m3--x'), 'Maths Full-Length Test 3', 'Class 10 unchanged');
  const sent = [];
  const s = setup({
    state: async () => ({ key: 'TS12S-FM-01', cls: 'full', product: 'test_series', owned: true, allowed: 1, used: 1 }),
    sendTelegram: async (t) => { sent.push(t); return { ok: true }; },
  });
  const r = await s.call('create', { uid: 'u1', body: { ...REPORT, worksheetId: 'fm-c12s-01--mz1abc-7f3', paperCode: 'C12S-FM-01', paperTitle: 'anything the student typed' } });
  const doc = s.db.read(`markingReports/${r.body.id}`);
  assert.deepEqual([doc.paperKey, doc.paperTitle, doc.paperTitleSource], ['TS12S-FM-01', 'Class 12 Mathematics (041) Full-Length Paper 1', 'server']);
  await s.svc.lastNotification();
  assert.match(sent[0], /Class 12 Mathematics \(041\) Full-Length Paper 1/);
  assert.doesNotMatch(sent[0], /anything the student typed/);
});

test('C12-CHECKS-2 (review B2): a Class 12 report needs the paper\'s own Class 12 state - a Board Pass holder without it is refused (403); with it, accepted', async () => {
  const body = { ...REPORT, worksheetId: 'fm-c12s-01--mz1abc-7f3', paperCode: 'C12S-FM-01' };
  const bp = setup({ premium: true, state: async () => null });
  const r = await bp.call('create', { uid: 'u1', body });
  assert.equal(r.status, 403, 'the Board Pass never covers a Class 12 paper');
  const owner = setup({ premium: true, state: async () => ({ key: 'TS12S-FM-01', cls: 'full', product: 'test_series', owned: true, allowed: 1, used: 1 }) });
  const ok = await owner.call('create', { uid: 'u1', body });
  assert.equal(ok.status, 200);
  assert.equal(owner.db.read(`markingReports/${ok.body.id}`).product, 'test_series');
  const c10 = setup({ premium: true, state: async () => null });
  assert.equal((await c10.call('create', { uid: 'u1', body: { ...REPORT, worksheetId: 'fm-mz9k2a-x1y2z3' } })).status, 200, 'a Class 10 Board Pass report is unchanged');
});
