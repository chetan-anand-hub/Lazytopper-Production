'use strict';
// CHECKS-POLICY-1 - "Report a marking issue": student create (validated, server-keyed, at most 3 open), own list with the owner's reply,
// admin list (open first), admin resolve (free re-mark adds ONE extra check in the same transaction; resolve is once).
// Run: node --test lazytopper/server/services/markingReports.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const { createMarkingReports, validateReport, OPEN_CAP, OPEN_FIELD } = require('./markingReports.cjs');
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
        const rows = [...docs].filter(([k, e]) => k.startsWith(`${prefix}/`) && !k.slice(prefix.length + 1).includes('/') && filters.every(([f, v]) => e.data[f] === v))
          .map(([k, e]) => ({ id: k.split('/').pop(), data: () => clone(e.data) }));
        return { size: rows.length, docs: rows };
      },
    };
  }
  const ref = (key) => ({ key, async get() { await yieldNow(); return snapOf(docs.get(key)); } });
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
function setup({ seed = {}, premium = false, state = async () => ({ key: 'TS-FM-M1', cls: 'full', product: 'test_series', allowed: 1, used: 1 }), env = {} } = {}) {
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
