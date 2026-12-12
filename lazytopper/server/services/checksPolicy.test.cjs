'use strict';
// CHECKS-POLICY-1 - per-paper check allowances by product and buyer version; grandfathering at the cutoff; the Board Pass rule for
// new buyers; extra checks; free re-marks of unread answers; kill switch / dormant byte-identity.
// Run: node --test lazytopper/server/services/checksPolicy.test.cjs
// No model, no network: an in-memory Firestore (transactions retry on a changed read, like Firestore's) with `==` / `<` queries.

const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const policy = require('./checksPolicy.cjs');
const { createEntitlementGate } = require('./entitlement.cjs');
const { createTestSeriesChecks, canonicalQuestionTextHash, indexManifest, CHECKS_FIELD, HOLDS_FIELD, UNREAD_FIELD } = require('./testSeriesChecks.cjs');
const { setChargeableCount } = require('../grading/charge.cjs');

const DAY = 86400000;
const CUTOFF = Date.parse('2026-12-14T00:00:00+05:30');
const NOW = CUTOFF + 6 * DAY;
const ENV_LIVE = { CHECKS_POLICY_CUTOFF_MS: String(CUTOFF) };

/* ── in-memory Firestore ─────────────────────────────────────────────────────── */
function memoryDb(seed = {}) {
  const docs = new Map(Object.entries(seed).map(([k, v]) => [k, { data: JSON.parse(JSON.stringify(v)), version: 1 }]));
  const yieldNow = () => new Promise((r) => setImmediate(r));
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const snapOf = (e) => ({ exists: !!e, data: () => (e ? clone(e.data) : undefined) });
  const write = (k, data, opts) => {
    const old = docs.get(k);
    const next = opts && opts.merge && old ? { ...old.data, ...clone(data) } : clone(data);
    docs.set(k, { data: next, version: (old ? old.version : 0) + 1 });
  };
  const toMs = (v) => (v instanceof Date ? v.getTime() : typeof v === 'string' ? Date.parse(v) : v);
  function query(prefix, filters = [], max = Infinity) {
    return {
      where: (f, op, v) => query(prefix, [...filters, [f, op, v]], max),
      limit: (n) => query(prefix, filters, n),
      orderBy: () => query(prefix, filters, max),
      async get() {
        await yieldNow();
        const rows = [];
        for (const [k, e] of docs) {
          if (!k.startsWith(`${prefix}/`) || k.slice(prefix.length + 1).includes('/')) continue;
          const ok = filters.every(([f, op, v]) => (op === '==' ? e.data[f] === v : op === '<' ? toMs(e.data[f]) < toMs(v) : false));
          if (ok) rows.push({ id: k.split('/').pop(), ref: ref(k), data: () => clone(e.data) });
          if (rows.length >= max) break;
        }
        return { size: rows.length, empty: rows.length === 0, docs: rows };
      },
    };
  }
  function ref(key) {
    return {
      key,
      collection: (sub) => ({ doc: (id) => ref(`${key}/${sub}/${id}`), ...query(`${key}/${sub}`) }),
      async get() { await yieldNow(); return snapOf(docs.get(key)); },
      async set(data, opts) { await yieldNow(); write(key, data, opts); },
    };
  }
  return {
    docs,
    read: (k) => (docs.get(k) ? clone(docs.get(k).data) : undefined),
    collection: (name) => ({ doc: (id) => ref(`${name}/${id}`), ...query(name) }),
    async runTransaction(fn) {
      for (let attempt = 0; attempt < 20; attempt += 1) {
        const seen = new Map();
        const pending = [];
        const tx = {
          async get(r) { await yieldNow(); const e = docs.get(r.key); seen.set(r.key, e ? e.version : 0); return snapOf(e); },
          set(r, data, opts) { pending.push([r.key, data, opts]); },
        };
        const out = await fn(tx);
        await yieldNow();
        if ([...seen].some(([k, v]) => (docs.get(k) ? docs.get(k).version : 0) !== v)) continue;
        for (const [k, d, o] of pending) write(k, d, o);
        return out;
      }
      throw new Error('transaction contention');
    },
  };
}

/* ── fixtures ────────────────────────────────────────────────────────────────── */
const Q = {
  'm-ct-01-b1': 'Find the HCF of 96 and 404 by prime factorisation.',
  'm-ct-01-c1': 'Prove that √2 is irrational.',
  'm-fm-01-b1': 'Find the zeroes of x² − 3x + 2.',
  'm-fm-01-c1': 'Solve 2x + 3y = 11 and 2x − 4y = −24.',
};
const MANIFEST = indexManifest([
  {
    key: 'TS-CT-M01', paperCode: 'CT-M01', worksheetIdPrefix: 'ct-ts1-real-numbers--',
    questionIds: ['m-ct-01-a1', 'm-ct-01-b1', 'm-ct-01-c1'], sectionBEQuestionIds: ['m-ct-01-b1', 'm-ct-01-c1'],
    textHashes: { 'm-ct-01-b1': canonicalQuestionTextHash(Q['m-ct-01-b1']), 'm-ct-01-c1': canonicalQuestionTextHash(Q['m-ct-01-c1']) },
  },
  {
    key: 'TS-FM-M1', paperCode: 'FM-M1', worksheetIdPrefix: 'fm-ts1-m1--',
    questionIds: ['m-fm-01-a1', 'm-fm-01-b1', 'm-fm-01-c1'], sectionBEQuestionIds: ['m-fm-01-b1', 'm-fm-01-c1'],
    textHashes: { 'm-fm-01-b1': canonicalQuestionTextHash(Q['m-fm-01-b1']), 'm-fm-01-c1': canonicalQuestionTextHash(Q['m-fm-01-c1']) },
  },
]);
const q = (id, n) => ({ qNumber: n, questionId: id, questionText: Q[id], marks: 3 });
const CT_BODY = { worksheetId: 'ct-ts1-real-numbers--mz1abc-7f3', questions: [q('m-ct-01-b1', 6), q('m-ct-01-c1', 9)] };
const FM_BODY = { worksheetId: 'fm-ts1-m1--mz1abc-7f3', questions: [q('m-fm-01-b1', 21), q('m-fm-01-c1', 26)] };
const BP_FM_BODY = { worksheetId: 'fm-mz9k2a-x1y2z3', questions: [{ qNumber: 21, questionId: 'bank-1', questionText: 'a', marks: 3 }, { qNumber: 26, questionId: 'bank-2', questionText: 'b', marks: 5 }] };
const BP_CT_BODY = { worksheetId: 'ct-mz9k2a-a1b2c3', questions: [{ qNumber: 6, questionId: 'bank-3', questionText: 'c', marks: 2 }] };

const tsPack = (paidAt, orderId = 'order_ts') => ({ packId: 'test_series:all', sku: 'test_series', target: 'all', pricePaidInr: 1179, paidAt, orderId });
const premiumSub = (passStartMs) => ({ tier: 'premium', plan: 'pass_till_boards', passStart: new Date(passStartMs).toISOString(), passEnd: new Date(NOW + 60 * DAY).toISOString() });
const order = (over) => ({ uid: 'u1', passType: 'test_series', status: 'paid', amountPaise: 117900, createdAt: new Date(NOW - DAY).toISOString(), ...over });

function fakeRes() {
  const res = new EventEmitter();
  res.statusCode = 200;
  res.writableFinished = false;
  res.end = function end() { res.writableFinished = true; res.emit('finish'); res.emit('close'); return res; };
  res.serve = (status, graded) => { res.statusCode = status; setChargeableCount(res, graded); res.end('{}'); };
  return res;
}
const reqWith = (body, headers = {}) => ({ method: 'POST', headers: { authorization: 'Bearer t', ...headers }, body });
const settle = () => new Promise((r) => setTimeout(r, 30));

function setup({ seed = {}, env = ENV_LIVE, nowMs = NOW } = {}) {
  const db = memoryDb(seed);
  const events = [];
  const telemetry = { increment: (e) => events.push(e) };
  const clock = { now: nowMs };
  const checks = createTestSeriesChecks({ adminFirestore: db, telemetry, now: () => clock.now, manifest: MANIFEST, readBody: async (r) => r.body, env });
  const sent = [];
  const gate = createEntitlementGate({
    adminFirestore: db, telemetry, logger: { warn() {}, info() {}, error() {} }, now: () => clock.now, cacheTtlMs: 0, env, testSeriesChecks: checks,
    sendJson: (res, status, body) => { sent.push({ status, body }); if (res && typeof res.end === 'function') { res.statusCode = status; res.end(); } },
  });
  return { db, checks, gate, sent, events, clock };
}
const committed = (db, key, uid = 'u1') => ((db.read(`packEntitlements/${uid}`) || {})[CHECKS_FIELD] || {})[key] || 0;

/* ── the policy itself ───────────────────────────────────────────────────────── */

test('policy: DORMANT without a cutoff, live only from the cutoff instant, and the kill switch turns it off', () => {
  assert.equal(policy.cutoffMs({}), null);
  assert.equal(policy.policyLive({}, NOW), false, 'no cutoff -> dormant');
  assert.equal(policy.cutoffMs({ CHECKS_POLICY_CUTOFF_MS: '2026-12-14T00:00:00+05:30' }), CUTOFF, 'an ISO instant is accepted');
  assert.equal(policy.cutoffMs({ CHECKS_POLICY_CUTOFF_MS: 'soon' }), null, 'garbage is dormant, never "now"');
  assert.equal(policy.policyLive(ENV_LIVE, CUTOFF - 1), false, 'one ms before the cutoff: still today');
  assert.equal(policy.policyLive(ENV_LIVE, CUTOFF), true);
  assert.equal(policy.policyLive({ ...ENV_LIVE, CHECKS_POLICY_DISABLED: '1' }, NOW), false);
  assert.equal(policy.versionForTime(CUTOFF - 1, ENV_LIVE, NOW), 'v1', 'just before the cutoff -> grandfathered');
  assert.equal(policy.versionForTime(CUTOFF, ENV_LIVE, NOW), 'v2', 'at the cutoff -> new policy');
  assert.equal(policy.versionForTime(CUTOFF + 1, { ...ENV_LIVE, CHECKS_POLICY_DISABLED: 'true' }, NOW), 'v1', 'kill switch -> v1 for everyone');
});

test('policy: allowances per product - Test Series v1 2/2, v2 1 full / 2 chapter; Board Pass v1 unlimited, v2 1 / 2; focus sets 2 / unlimited', () => {
  const inc = policy.includedChecks;
  assert.deepEqual([inc('c10_test_series', 'v1', 'full'), inc('c10_test_series', 'v1', 'chapter')], [2, 2]);
  assert.deepEqual([inc('c10_test_series', 'v2', 'full'), inc('c10_test_series', 'v2', 'chapter'), inc('c10_test_series', 'v2', 'focus')], [1, 2, 2]);
  assert.deepEqual([inc('c10_board_pass', 'v1', 'full'), inc('c10_board_pass', 'v1', 'chapter')], [null, null], 'a v1 Board Pass keeps no per-paper limit');
  assert.deepEqual([inc('c10_board_pass', 'v2', 'full'), inc('c10_board_pass', 'v2', 'chapter'), inc('c10_board_pass', 'v2', 'focus')], [1, 2, null]);
  // C12-CHECKS-1 (dev/class12): Class 12 is on - v2 1 per full paper / 2 per chapter test, the same as a new Class 10 buyer.
  assert.equal(inc('c12_test_series_041', 'v2', 'full'), 1);
  assert.equal(inc('c12_test_series_241', 'v2', 'chapter'), 2);
  assert.equal(policy.PRODUCTS.c12_test_series_041.listBaseInr, 1499);
  assert.equal(policy.PRODUCTS.c12_test_series_241.listBaseInr, 1499);
  assert.equal(policy.paperClassOfSeriesKey('TS-FM-M21'), 'full');
  assert.equal(policy.paperClassOfSeriesKey('TS-CU-M-ABC'), 'full');
  assert.equal(policy.paperClassOfSeriesKey('TS-CT-S07-3'), 'chapter');
  assert.equal(policy.paperClassOfSeriesKey('TS-FS-M-LA-1'), 'focus');
  assert.equal(policy.paperClassOfWorksheetId('fm-mz9k2a-x1y2z3'), 'full');
  assert.equal(policy.paperClassOfWorksheetId('fm-cu1-m-abc--mz9k2a-x1'), 'full');
  assert.equal(policy.paperClassOfWorksheetId('fm-tsfs-mla1--mz9k2a'), 'focus');
  assert.equal(policy.paperClassOfWorksheetId('ct-mz9k2a-a1b2c3'), 'chapter');
  assert.equal(policy.paperClassOfWorksheetId('ws-mz9k2a-a1'), null, 'a worksheet is never limited');
  // C12-CHECKS-1: Class 12 ids are classified (the Board Pass rule still never counts one: boardPassPaperOf refuses Class 12).
  assert.equal(policy.paperClassOfWorksheetId('fm-c12a-x--1'), 'full');
  assert.equal(policy.paperClassOfWorksheetId('ct-c12s-07--abc'), 'chapter');
});

/* ── grandfathering (the buyer version) ──────────────────────────────────────── */

async function versionOf(seed, env = ENV_LIVE, nowMs = NOW) {
  const r = policy.createBuyerVersionResolver({ adminFirestore: memoryDb(seed), env, now: () => nowMs });
  return r.versionFor('u1');
}

test('grandfathering: Test Series bought one ms BEFORE the cutoff keeps v1; AT / after the cutoff is v2', async () => {
  assert.equal((await versionOf({ 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF - 1) })).version, 'v1');
  assert.equal((await versionOf({ 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF) })).version, 'v2');
  assert.equal((await versionOf({ 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY) })).version, 'v2');
});

test('grandfathering: Board Pass started before the cutoff keeps v1; a Board Pass started after it is v2', async () => {
  assert.equal((await versionOf({ 'subscriptions/u1': premiumSub(CUTOFF - 1) })).version, 'v1');
  assert.equal((await versionOf({ 'subscriptions/u1': premiumSub(CUTOFF + 1) })).version, 'v2');
  assert.equal((await versionOf({ 'subscriptions/u1': { tier: 'premium', passEnd: new Date(NOW + DAY).toISOString() } })).version, 'v1', 'an undated Premium is never cut');
});

test('grandfathering: ANY earlier purchase counts - a pre-cutoff pass payment, a parent-paid order, a guest order claimed AFTER the cutoff', async () => {
  // A month pass paid before the cutoff, then a Board Pass bought after it (passStart moves on): the payment record keeps v1.
  assert.equal((await versionOf({
    'subscriptions/u1': premiumSub(CUTOFF + DAY),
    'subscriptions/u1/payments/pay_old': { passType: 'month', grantedAt: new Date(CUTOFF - DAY).toISOString() },
  })).version, 'v1');
  // A parent's pay-link order is stored against the CHILD's uid: created before the cutoff -> v1.
  assert.equal((await versionOf({
    'subscriptions/u1': premiumSub(CUTOFF + DAY),
    'payOrders/order_parent': order({ passType: 'till_boards', parentLink: 'l1', createdAt: new Date(CUTOFF - 3600000).toISOString() }),
  })).version, 'v1');
  // A guest paid before the cutoff and claimed after it: the grant (paidAt) is late, the ORDER is early -> v1.
  assert.equal((await versionOf({
    'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + 2 * DAY, 'order_guest'),
    'payOrders/order_guest': order({ status: 'paid', createdAt: new Date(CUTOFF - DAY).toISOString(), guestPaidAt: new Date(CUTOFF - DAY).toISOString() }),
  })).version, 'v1');
  // The same guest order made AFTER the cutoff -> v2.
  assert.equal((await versionOf({
    'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + 2 * DAY, 'order_guest'),
    'payOrders/order_guest': order({ status: 'paid', createdAt: new Date(CUTOFF + DAY).toISOString(), guestPaidAt: new Date(CUTOFF + DAY).toISOString() }),
  })).version, 'v2');
  // An unpaid early order or a PDF pack bought early does not grandfather.
  assert.equal((await versionOf({
    'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY),
    'payOrders/o1': order({ status: 'created', createdAt: new Date(CUTOFF - DAY).toISOString() }),
    'payOrders/o2': order({ passType: 'pack_mock', createdAt: new Date(CUTOFF - DAY).toISOString() }),
  })).version, 'v2');
});

test('grandfathering: policy dormant -> v1 with no read at all; an unreadable store -> v1 (fail toward the student)', async () => {
  let reads = 0;
  const counting = { collection: () => { reads += 1; throw new Error('should not read'); } };
  const r = await policy.createBuyerVersionResolver({ adminFirestore: counting, env: {}, now: () => NOW }).versionFor('u1');
  assert.deepEqual([r.version, reads], ['v1', 0]);
  const broken = { collection: () => ({ doc: () => ({ get: async () => { throw new Error('down'); } }) }) };
  assert.equal((await policy.createBuyerVersionResolver({ adminFirestore: broken, env: ENV_LIVE, now: () => NOW }).versionFor('u1')).version, 'v1');
});

/* ── Test Series checks under the policy ─────────────────────────────────────── */

async function grade(s, body, status = 200, graded = 2, headers = {}) {
  const res = fakeRes();
  const v = await s.checks.decide(reqWith(body, headers), res, 'u1');
  if (v.kind === 'admitted') res.serve(status, graded);
  await settle();
  return v;
}

test('Test Series: a NEW (v2) owner gets ONE check per full paper and TWO per chapter test', async () => {
  const s = setup({ seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY), 'packEntitlements/u1': {} } });
  assert.equal((await grade(s, FM_BODY)).kind, 'admitted');
  const again = await grade(s, FM_BODY);
  assert.deepEqual([again.kind, again.reason, again.allowed, again.version], ['refused', 'exhausted', 1, 'v2']);
  assert.equal(committed(s.db, 'TS-FM-M1'), 1);
  assert.equal((await grade(s, CT_BODY)).kind, 'admitted');
  assert.equal((await grade(s, CT_BODY)).kind, 'admitted');
  assert.equal((await grade(s, CT_BODY)).reason, 'exhausted');
  assert.equal(committed(s.db, 'TS-CT-M01'), 2);
});

test('Test Series: an EXISTING (v1) owner keeps exactly 2 checks on a full paper', async () => {
  const s = setup({ seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF - DAY), 'packEntitlements/u1': {} } });
  assert.equal((await grade(s, FM_BODY)).kind, 'admitted');
  assert.equal((await grade(s, FM_BODY)).kind, 'admitted');
  const third = await grade(s, FM_BODY);
  assert.deepEqual([third.reason, third.allowed, third.version], ['exhausted', 2, 'v1']);
});

test('Test Series: policy DORMANT (no cutoff) -> a new owner is still on 2 per paper, and the status answer is byte-identical to before', async () => {
  const s = setup({ env: {}, seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(NOW - DAY), 'packEntitlements/u1': { [CHECKS_FIELD]: { 'TS-FM-M1': 1 } } } });
  assert.equal((await grade(s, FM_BODY)).kind, 'admitted');
  const st = await s.checks.status('u1');
  assert.deepEqual(Object.keys(st).sort(), ['active', 'checksPerPaper', 'owned', 'used', 'validUntilMs']);
  assert.deepEqual(st.used, { 'TS-FM-M1': 2 });
});

test('Test Series: the kill switch CHECKS_POLICY_DISABLED restores 2 per paper for a new owner', async () => {
  const s = setup({ env: { ...ENV_LIVE, CHECKS_POLICY_DISABLED: '1' }, seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY), 'packEntitlements/u1': {} } });
  assert.equal((await grade(s, FM_BODY)).kind, 'admitted');
  assert.equal((await grade(s, FM_BODY)).kind, 'admitted');
});

test('Test Series: status carries the policy for a v2 owner (1 per full paper, 2 per chapter, the Rs 29 re-check) and clamps per paper', async () => {
  const s = setup({ seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY), 'packEntitlements/u1': { [CHECKS_FIELD]: { 'TS-FM-M1': 1, 'TS-CT-M01': 1 } } } });
  const st = await s.checks.status('u1');
  assert.equal(st.policy, 'v2');
  assert.equal(st.checksPerFullPaper, 1);
  assert.equal(st.checksPerChapterPaper, 2);
  assert.equal(st.recheckBaseInr, 29);
  assert.deepEqual(st.used, { 'TS-FM-M1': 1, 'TS-CT-M01': 1 });
});

test('Test Series: an EXTRA check (paid re-check / owner free re-mark) admits exactly one more check on that paper', async () => {
  const s = setup({ seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY), 'packEntitlements/u1': { [CHECKS_FIELD]: { 'TS-FM-M1': 1 }, [policy.EXTRA_FIELD]: { 'TS-FM-M1': 1 } } } });
  assert.equal((await grade(s, FM_BODY)).kind, 'admitted');
  assert.equal((await grade(s, FM_BODY)).reason, 'exhausted');
  assert.equal(committed(s.db, 'TS-FM-M1'), 2);
  assert.deepEqual((await s.checks.status('u1')).extra, { 'TS-FM-M1': 1 });
});

test('free test: a pin made BEFORE the cutoff keeps 2 checks on a full paper; a pin made after it gets 1', async () => {
  const before = setup({ seed: { 'subscriptions/u1': { tier: 'free' }, 'packEntitlements/u1': { testSeriesFreeTest: { paper: 'TS-FM-M1', atMs: CUTOFF - 1 }, [CHECKS_FIELD]: { 'TS-FM-M1': 1 } } } });
  assert.equal((await grade(before, FM_BODY)).kind, 'admitted');
  const after = setup({ seed: { 'subscriptions/u1': { tier: 'free' }, 'packEntitlements/u1': {} } });
  assert.equal((await grade(after, FM_BODY)).kind, 'admitted');
  const r = await grade(after, FM_BODY);
  assert.deepEqual([r.reason, r.freeTest], ['exhausted', true]);
  const f = await after.checks.freeTestStatus('u1');
  assert.deepEqual([f.paperKey, f.checksPerPaper, f.used, f.policy], ['TS-FM-M1', 1, 1, 'v2']);
});

test('free re-upload (ruling 3): answers a check could not read are re-marked WITHOUT a check, capped per paper', async () => {
  const s = setup({ seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY), 'packEntitlements/u1': {} } });
  // The job path: the first check ends `done` with question 26 unread (jobs.cjs reports it).
  const res = fakeRes();
  const v = await s.checks.decide(reqWith(FM_BODY, { prefer: 'respond-async' }), res, 'u1');
  assert.equal(v.kind, 'admitted');
  const ref = require('./testSeriesChecks.cjs').testSeriesDeferredOf(res);
  res.statusCode = 202;
  res.end();
  s.checks.settleDeferred({ testSeries: ref }, 1, { questions: [26] });
  await settle();
  assert.equal(committed(s.db, 'TS-FM-M1'), 1, 'the check was kept');
  assert.deepEqual(s.db.read('packEntitlements/u1')[UNREAD_FIELD]['TS-FM-M1'].q, ['m-fm-01-c1']);
  // The paper's ONE check is used; re-uploading ONLY the unread question is free.
  const remarkBody = { ...FM_BODY, questions: [q('m-fm-01-c1', 26)] };
  for (let i = 0; i < policy.UNREAD_REMARKS_PER_PAPER; i += 1) {
    const r2 = fakeRes();
    const v2 = await s.checks.decide(reqWith(remarkBody, { prefer: 'respond-async' }), r2, 'u1');
    assert.deepEqual([v2.kind, v2.remark], ['admitted', true], `re-mark ${i + 1}`);
    const ref2 = require('./testSeriesChecks.cjs').testSeriesDeferredOf(r2);
    r2.statusCode = 202;
    r2.end();
    s.checks.settleDeferred({ testSeries: ref2 }, 0, { questions: [26] }); // still unreadable: stays on the list
    await settle();
    assert.equal(committed(s.db, 'TS-FM-M1'), 1, 'a free re-mark never counts');
  }
  const capped = await s.checks.decide(reqWith(remarkBody, { prefer: 'respond-async' }), fakeRes(), 'u1');
  assert.equal(capped.reason, 'exhausted', 'after the cap the unread list is no longer free');
  // A re-upload that ALSO asks for a question that was read is an ordinary check (refused here: the check is used).
  assert.equal((await s.checks.decide(reqWith(FM_BODY, { prefer: 'respond-async' }), fakeRes(), 'u1')).reason, 'exhausted');
});

test('free re-upload: dormant policy records nothing new (today: only interrupted questions are free)', async () => {
  const s = setup({ env: {}, seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(NOW - DAY), 'packEntitlements/u1': {} } });
  const res = fakeRes();
  await s.checks.decide(reqWith(FM_BODY, { prefer: 'respond-async' }), res, 'u1');
  const ref = require('./testSeriesChecks.cjs').testSeriesDeferredOf(res);
  res.statusCode = 202;
  res.end();
  s.checks.settleDeferred({ testSeries: ref }, 1, { questions: [26] });
  await settle();
  assert.equal(s.db.read('packEntitlements/u1')[UNREAD_FIELD], undefined);
});

/* ── the Board Pass rule (entitlement gate) ──────────────────────────────────── */

async function gateGrade(s, body, graded = 2) {
  const res = fakeRes();
  const responded = await s.gate.applyToRequest(reqWith(body), res, '/api/grade-worksheet', 'u1', { uid: 'u1', reason: 'verified' });
  if (!responded) res.serve(200, graded);
  await settle();
  return responded;
}

test('Board Pass: a NEW (v2) buyer gets ONE check per full mock, TWO per chapter test; the 3rd / 2nd is a 409 that names the Rs 29 re-check', async () => {
  const s = setup({ seed: { 'subscriptions/u1': premiumSub(CUTOFF + DAY) } });
  assert.equal(await gateGrade(s, BP_FM_BODY), false);
  assert.equal(committed(s.db, 'BP|fm-mz9k2a-x1y2z3'), 1);
  assert.equal(await gateGrade(s, BP_FM_BODY), true);
  const last = s.sent[s.sent.length - 1];
  assert.equal(last.status, 409);
  assert.equal(last.body.code, 'paper_checks_used');
  assert.equal(last.body.paperChecks.recheckBaseInr, 29);
  assert.match(last.body.error, /₹29 \+ GST \(₹34 total\)/);
  assert.equal(await gateGrade(s, BP_CT_BODY), false);
  assert.equal(await gateGrade(s, BP_CT_BODY), false);
  assert.equal(await gateGrade(s, BP_CT_BODY), true);
  assert.doesNotMatch(s.sent[s.sent.length - 1].body.error, /₹29/, 'no paid re-check on a chapter test');
});

test('Board Pass: an EXISTING (v1) buyer keeps no per-paper limit; worksheets and focus sets are never limited', async () => {
  const s = setup({ seed: { 'subscriptions/u1': premiumSub(CUTOFF - DAY) } });
  for (let i = 0; i < 4; i += 1) assert.equal(await gateGrade(s, BP_FM_BODY), false);
  assert.equal(s.db.read('packEntitlements/u1'), undefined, 'a v1 Board Pass writes nothing');
  const n = setup({ seed: { 'subscriptions/u1': premiumSub(CUTOFF + DAY) } });
  for (let i = 0; i < 3; i += 1) assert.equal(await gateGrade(n, { ...BP_FM_BODY, worksheetId: 'ws-mz9k2a-a1' }), false);
  for (let i = 0; i < 3; i += 1) assert.equal(await gateGrade(n, { ...BP_FM_BODY, worksheetId: 'fm-tsfs-mla1--mz9k2a-1' }), false);
});

test('Board Pass: a series full paper is counted under BP|<series key>, separately from the Test Series count', async () => {
  const s = setup({ seed: { 'subscriptions/u1': premiumSub(CUTOFF + DAY) } });
  assert.equal(await gateGrade(s, FM_BODY), false);
  assert.equal(committed(s.db, 'BP|TS-FM-M1'), 1);
  assert.equal(committed(s.db, 'TS-FM-M1'), 0);
  const st = await s.checks.boardPassStatus('u1');
  assert.deepEqual([st.policy, st.checksPerFullPaper, st.checksPerChapterPaper, st.used], ['v2', 1, 2, { 'BP|TS-FM-M1': 1 }]);
  const old = setup({ seed: { 'subscriptions/u1': premiumSub(CUTOFF - DAY) } });
  assert.equal(await old.checks.boardPassStatus('u1'), null, 'a v1 Board Pass sees no per-paper status (no limit)');
});

test('Board Pass: a failed grade (no question graded) gives the check back; the dormant policy never limits', async () => {
  const s = setup({ seed: { 'subscriptions/u1': premiumSub(CUTOFF + DAY) } });
  assert.equal(await gateGrade(s, BP_FM_BODY, 0), false);
  assert.equal(committed(s.db, 'BP|fm-mz9k2a-x1y2z3'), 0);
  assert.equal(await gateGrade(s, BP_FM_BODY), false);
  const d = setup({ env: {}, seed: { 'subscriptions/u1': premiumSub(NOW - DAY) } });
  for (let i = 0; i < 3; i += 1) assert.equal(await gateGrade(d, BP_FM_BODY), false);
  assert.equal(d.db.read('packEntitlements/u1'), undefined);
});

test('paperCheckState: the server key for a re-check / report - Test Series owner, v2 Board Pass, and nothing for a v1 Board Pass', async () => {
  const ts = setup({ seed: { 'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY), 'packEntitlements/u1': { [CHECKS_FIELD]: { 'TS-FM-M1': 1 } } } });
  assert.deepEqual(await ts.checks.paperCheckState('u1', 'fm-ts1-m1--mz1abc-7f3', false),
    { key: 'TS-FM-M1', cls: 'full', product: 'test_series', owned: true, included: 1, allowed: 1, used: 1, version: 'v2' });
  assert.equal(await ts.checks.paperCheckState('u1', 'fm-ts1-m9--mz1abc-7f3', false), null, 'not a manifest paper');
  const bp = setup({ seed: { 'subscriptions/u1': premiumSub(CUTOFF + DAY) } });
  assert.equal((await bp.checks.paperCheckState('u1', 'fm-mz9k2a-x1y2z3', true)).key, 'BP|fm-mz9k2a-x1y2z3');
  const old = setup({ seed: { 'subscriptions/u1': premiumSub(CUTOFF - DAY) } });
  assert.equal(await old.checks.paperCheckState('u1', 'fm-mz9k2a-x1y2z3', true), null);
});

/* ── C12-CHECKS-2 (on SYNC-TRUNK-2): Class 12 is ON the checks policy ─────────────────────────────────────────────────────────────
   A Class 12 owner (every one a new buyer) gets 1 check per full paper / 2 per chapter test while the policy is live, policy fields in
   the Class 12 status, the unread free re-mark, and a paperCheckState (Rs 29 re-check + Report a marking issue). Replaces SYNC-TRUNK-2's
   two switch-off tests. The Class 10 status of the same buyer is unchanged. */
const { c12PackIdOf } = require('./packProducts.cjs');
const C12_TEXT = 'Evaluate the integral of 1/x from 1 to e.';
const C12_MANIFEST = indexManifest([
  ...MANIFEST.papers.map((p) => ({ ...p })),
  { key: 'TS12S-FM-01', paperCode: 'FM-01', worksheetIdPrefix: 'fm-tsc12s-1--', family: 'c12-std', questionIds: ['c12-std-a1', 'c12-std-b1'],
    sectionBEQuestionIds: ['c12-std-b1'], textHashes: { 'c12-std-b1': canonicalQuestionTextHash(C12_TEXT) } },
]);
const C12_BODY = { worksheetId: 'fm-tsc12s-1--mz1abc-7f3', questions: [{ qNumber: 26, questionId: 'c12-std-b1', questionText: C12_TEXT, marks: 5 }] };
const c12Pack = () => ({ packId: c12PackIdOf('test_series_c12_std'), sku: 'test_series_c12_std', target: 'all', pricePaidInr: 1499, paidAt: new Date(CUTOFF + DAY).toISOString(), orderId: 'order_c12' });
function c12Setup(extraUser = {}) {
  const db = memoryDb({
    'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF + DAY),
    [`packEntitlements/u1/packs/${c12PackIdOf('test_series_c12_std')}`]: c12Pack(),
    'packEntitlements/u1': extraUser,
  });
  const checks = createTestSeriesChecks({ adminFirestore: db, telemetry: { increment() {} }, now: () => NOW, manifest: C12_MANIFEST, readBody: async (r) => r.body, env: ENV_LIVE });
  return { db, checks };
}

test('C12-CHECKS-2: a Class 12 full paper gets 1 check while the policy is live; the Class 12 status carries the policy fields; Class 10 unchanged', async () => {
  const s = c12Setup();
  assert.equal(s.checks.manifest.byKey.get('TS12S-FM-01').family, 'c12-std');
  const res = fakeRes();
  const v = await s.checks.decide(reqWith(C12_BODY), res, 'u1');
  assert.deepEqual([v.kind, v.allowed, v.examClass, v.version], ['admitted', 1, 12, 'v2']);
  res.serve(200, 1);
  await settle();
  assert.equal((await s.checks.decide(reqWith(C12_BODY), fakeRes(), 'u1')).reason, 'exhausted', 'the one check is used');
  const c12 = await s.checks.status('u1', 'c12-std');
  assert.deepEqual([c12.policy, c12.checksPerFullPaper, c12.checksPerChapterPaper], ['v2', 1, 2]);
  assert.deepEqual(c12.used, { 'TS12S-FM-01': 1 });
  const c10 = await s.checks.status('u1');
  assert.deepEqual([c10.policy, c10.checksPerFullPaper, c10.checksPerChapterPaper], ['v2', 1, 2], 'the Class 10 status is as before');
});

test('C12-CHECKS-2: a Class 12 owner who bought BEFORE nothing (no grandfathering) is v2; a v1 Class 10 buyer\'s Class 12 paper is still 1 check', async () => {
  const db = memoryDb({
    'packEntitlements/u1/packs/test_series:all': tsPack(CUTOFF - DAY),
    [`packEntitlements/u1/packs/${c12PackIdOf('test_series_c12_std')}`]: c12Pack(),
  });
  const checks = createTestSeriesChecks({ adminFirestore: db, telemetry: { increment() {} }, now: () => NOW, manifest: C12_MANIFEST, readBody: async (r) => r.body, env: ENV_LIVE });
  const v = await checks.decide(reqWith(C12_BODY), fakeRes(), 'u1');
  assert.deepEqual([v.kind, v.allowed, v.version], ['admitted', 1, 'v2']);
  assert.equal((await checks.status('u1')).policy, 'v1', 'the Class 10 grandfathering is unchanged');
});

test('C12-CHECKS-2: a Class 12 check records unread answers (free re-mark of unreadable pages); paperCheckState answers for a Class 12 paper', async () => {
  const s = c12Setup();
  const res = fakeRes();
  const v = await s.checks.decide(reqWith(C12_BODY, { prefer: 'respond-async' }), res, 'u1');
  assert.equal(v.kind, 'admitted');
  const ref = require('./testSeriesChecks.cjs').testSeriesDeferredOf(res);
  res.statusCode = 202;
  res.end();
  s.checks.settleDeferred({ testSeries: ref }, 1, { questions: [26] });
  await settle();
  assert.equal(committed(s.db, 'TS12S-FM-01'), 1);
  assert.deepEqual(s.db.read('packEntitlements/u1')[UNREAD_FIELD]['TS12S-FM-01'].q, ['c12-std-b1'], 'the unread list is kept for a Class 12 paper');
  // The ONE check is used; re-uploading only the unread question is free (no check taken).
  const r2 = fakeRes();
  const v2 = await s.checks.decide(reqWith(C12_BODY, { prefer: 'respond-async' }), r2, 'u1');
  assert.deepEqual([v2.kind, v2.remark], ['admitted', true], 'free re-mark of the unreadable page');
  const ref2 = require('./testSeriesChecks.cjs').testSeriesDeferredOf(r2);
  r2.statusCode = 202;
  r2.end();
  s.checks.settleDeferred({ testSeries: ref2 }, 1, {});
  await settle();
  assert.equal(committed(s.db, 'TS12S-FM-01'), 1, 'a free re-mark never counts');
  const st = await s.checks.paperCheckState('u1', C12_BODY.worksheetId, false);
  assert.ok(st, 'a Class 12 paper has a check state (re-check / Report a marking issue)');
  assert.deepEqual([st.key, st.cls, st.owned, st.included, st.allowed, st.used, st.version], ['TS12S-FM-01', 'full', true, 1, 1, 1, 'v2']);
});

/* ── C12-CHECKS-1 (dev/class12): the two Class 12 products ───────────────────────────────────────────────────────────────────────── */

test('C12-CHECKS-1 · keys, products and classes: TS12S/TS12A full + chapter; products 041 / 241; Class 10 keys unchanged', () => {
  assert.equal(policy.paperClassOfSeriesKey('TS12S-FM-01'), 'full');
  assert.equal(policy.paperClassOfSeriesKey('TS12A-FM-50'), 'full');
  assert.equal(policy.paperClassOfSeriesKey('TS12S-CT-07'), 'chapter');
  assert.equal(policy.paperClassOfSeriesKey('TS12A-CT-30'), 'chapter');
  assert.equal(policy.paperClassOfSeriesKey('TS12X-FM-01'), null);
  assert.equal(policy.productIdOfSeriesKey('TS12S-FM-01'), 'c12_test_series_041');
  assert.equal(policy.productIdOfSeriesKey('TS12A-CT-03'), 'c12_test_series_241');
  assert.equal(policy.productIdOfSeriesKey('TS-FM-M1'), 'c10_test_series');
  assert.equal(policy.isClass12Paper('TS12S-FM-01'), true);
  assert.equal(policy.isClass12Paper('fm-c12a-01--x'), true);
  assert.equal(policy.isClass12Paper('fm-ts1-m2--x'), false);
  for (const id of ['c12_test_series_041', 'c12_test_series_241']) {
    assert.equal(policy.PRODUCTS[id].enabled, true);
    assert.equal(policy.PRODUCTS[id].listBaseInr, 1499);
  }
});

test('C12-CHECKS-1 · versionForProduct: every Class 12 owner is v2 while the policy is live (no grandfathering); v1 when off / before the cutoff / switched off; Class 10 passes its version through', () => {
  for (const id of ['c12_test_series_041', 'c12_test_series_241']) {
    assert.equal(policy.versionForProduct(id, 'v1', ENV_LIVE, NOW), 'v2', 'a Class 10 v1 history does not carry to Class 12');
    assert.equal(policy.versionForProduct(id, 'v1', {}, NOW), 'v1', 'dormant: today');
    assert.equal(policy.versionForProduct(id, 'v2', { ...ENV_LIVE, CHECKS_POLICY_DISABLED: '1' }, NOW), 'v1', 'kill switch');
  }
  assert.equal(policy.versionForProduct('c10_test_series', 'v1', ENV_LIVE, NOW), 'v1');
  assert.equal(policy.versionForProduct('c10_test_series', 'v2', ENV_LIVE, NOW), 'v2');
});
