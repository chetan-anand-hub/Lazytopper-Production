'use strict';
// FM-CUSTOM-1 - "Choose chapters" full-length papers on the server: recognition, verification, and who gets a custom paper checked on
// which rule (Board Pass / trial / pack-only owner / Basic), incl. the abuse cases and the kill switches.
// Run: node --test lazytopper/server/services/fullMockCustom.test.cjs
// No model, no network: a versioned in-memory Firestore, the REAL entitlement gate and the REAL testSeriesChecks, with a fixture index.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { createEntitlementGate } = require('./entitlement.cjs');
const { createTestSeriesChecks, indexManifest, canonicalQuestionTextHash, CHECKS_FIELD, HOLDS_FIELD } = require('./testSeriesChecks.cjs');
const { setChargeableCount } = require('../grading/charge.cjs');
const { TEST_SERIES_ENDS_MS } = require('./packTerms.cjs');
const C = require('./fullMockCustom.cjs');

const NOW = Date.parse('2026-12-09T06:30:00.000Z');
const GRADE = '/api/grade-worksheet';
const DAY = 86400000;

/* ── fixtures ────────────────────────────────────────────────────────────────── */

const CH = { Maths: ['real-numbers', 'polynomials', 'pair-of-linear-equations', 'quadratic-equations', 'arithmetic-progression'], Science: ['electricity', 'heredity', 'life-processes'] };
const Q = {
  rn2: { ch: 0, marks: 2, text: 'Find the HCF of 96 and 404 by prime factorisation.' },
  rn3: { ch: 0, marks: 3, text: 'Prove that √2 is irrational.' },
  po5: { ch: 1, marks: 5, text: 'Find all zeroes of the polynomial ... given two of its zeroes.' },
  pl4: { ch: 2, marks: 4, text: 'Case study: a shopkeeper sells pens and pencils ...' },
  qe3: { ch: 3, marks: 3, text: 'Solve 2x² + x − 6 = 0 by the quadratic formula.' },
  ap2: { ch: 4, marks: 2, text: 'Find the 10th term of the AP 2, 7, 12, ...' },
};
const hash = (t) => C.customTextHash(t);
const INDEX_RAW = {
  version: 1,
  hashHex: 16,
  chapters: CH,
  rows: { Maths: Object.entries(Q).map(([id, x]) => [id, x.ch, x.marks, hash(x.text)]), Science: [['el2', 0, 2, hash('State Ohm\'s law.')]] },
};
const INDEX = C.indexCustom(INDEX_RAW);
// a code of chapters 0,1,2 (real-numbers, polynomials, pair-of-linear-equations)
const WID = 'fm-cu1-m-012--mz1abc-7f3a9c';
const q = (id, n, over = {}) => ({ qNumber: n, questionId: id, questionText: Q[id].text, marks: Q[id].marks, ...over });
const body = (over = {}) => ({ worksheetId: WID, questions: [q('rn2', 21), q('rn3', 26), q('po5', 34), q('pl4', 36)], imageBase64: 'AAAA', ...over });

function memoryDb(seed = {}) {
  const docs = new Map(Object.entries(seed).map(([k, v]) => [k, { data: v, version: 1 }]));
  const yieldNow = () => new Promise((r) => setImmediate(r));
  const snapOf = (e) => ({ exists: !!e, data: () => (e ? JSON.parse(JSON.stringify(e.data)) : undefined) });
  const write = (k, data, opts) => {
    const old = docs.get(k);
    const next = opts && opts.merge && old ? { ...old.data, ...data } : data;
    docs.set(k, { data: JSON.parse(JSON.stringify(next)), version: (old ? old.version : 0) + 1 });
  };
  const ref = (key) => ({ key, collection: (sub) => coll(`${key}/${sub}`), async get() { await yieldNow(); return snapOf(docs.get(key)); } });
  const coll = (key) => ({ key, doc: (id) => ref(`${key}/${id}`) });
  return {
    docs,
    read: (k) => (docs.get(k) ? JSON.parse(JSON.stringify(docs.get(k).data)) : undefined),
    collection: (name) => coll(name),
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

const TS_PACK = { packId: 'test_series:all', sku: 'test_series', target: 'all', pricePaidInr: 1179, paidAt: NOW - 60_000, orderId: 'o1' };
const SUBS = {
  free: { tier: 'free' },
  premium: { tier: 'premium', passEnd: new Date(NOW + 30 * DAY).toISOString() },
  trial: { tier: 'trial', trialStartDate: { seconds: Math.floor((NOW - DAY) / 1000) } },
};
// An EMPTY Test Series manifest is fine: custom papers do not depend on it.
const NO_MANIFEST = indexManifest([]);

// A one-paper Test Series manifest: with any paper the free-test rule is on, so a Basic grade-worksheet body IS read by decide().
const ONE_PAPER = indexManifest([{ key: 'TS-FM-M1', worksheetIdPrefix: 'fm-ts1-m1--', questionIds: ['x'], sectionBEQuestionIds: ['x'], textHashes: { x: canonicalQuestionTextHash('x') } }]);

function setup({ sub = 'free', owns = true, uid = 'u1', env = {}, nowMs = NOW, seedDoc, manifest = NO_MANIFEST } = {}) {
  const clock = { now: nowMs };
  const seed = {};
  if (SUBS[sub]) seed[`subscriptions/${uid}`] = SUBS[sub];
  if (owns || seedDoc) seed[`packEntitlements/${uid}`] = seedDoc || {};
  if (owns) seed[`packEntitlements/${uid}/packs/test_series:all`] = TS_PACK;
  const db = memoryDb(seed);
  const events = [];
  const telemetry = { increment: (e) => events.push(e) };
  const checks = createTestSeriesChecks({ adminFirestore: db, telemetry, now: () => clock.now, manifest, customIndex: INDEX, readBody: async (r) => r.body, env });
  const sent = [];
  const gate = createEntitlementGate({
    adminFirestore: db, telemetry, logger: { warn() {}, info() {}, error() {} }, now: () => clock.now, cacheTtlMs: 0, env,
    sendJson: (res, status, b) => { sent.push({ status, body: b }); if (res && typeof res.end === 'function') res.end(status); },
    testSeriesChecks: checks,
  });
  return { db, gate, checks, sent, events, uid, clock };
}
function fakeRes() {
  const res = new EventEmitter();
  res.statusCode = 200;
  res.writableFinished = false;
  res.end = function end() { res.writableFinished = true; res.emit('finish'); res.emit('close'); return res; };
  res.serve = (status, graded) => { if (status) res.statusCode = status; if (graded !== undefined) setChargeableCount(res, graded); res.end('{}'); };
  res.drop = () => res.emit('close');
  return res;
}
const reqWith = (b, headers = {}) => ({ method: 'POST', headers: { authorization: 'Bearer t', ...headers }, body: b });
const settle = () => new Promise((r) => setTimeout(r, 30));
const docOf = (s) => s.db.read(`packEntitlements/${s.uid}`) || {};
const keyOf = (wid) => C.customPaperOf(wid, INDEX).key;
const usedOn = (s, wid) => (docOf(s)[CHECKS_FIELD] || {})[keyOf(wid)] || 0;
const holds = (s) => Object.keys(docOf(s)[HOLDS_FIELD] || {}).length;
const customPapers = (s) => Object.keys(docOf(s)[C.CUSTOM_FIELD] || {});

/* ── parity with the browser + the real committed index ──────────────────────── */

test('the REAL committed index loads (both subjects), nothing dropped, nothing logged; its chapters are the browser CUSTOM_CHAPTERS', () => {
  const logs = [];
  const real = C.loadCustomIndex(C.INDEX_PATH, { error: (m) => logs.push(m) });
  assert.deepEqual(logs, []);
  assert.equal(real.dropped, 0);
  assert.ok(real.subjects.m.rows.size > 500 && real.subjects.s.rows.size > 500);
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'lib', 'fullmock', 'customPaper.ts'), 'utf8');
  for (const [k, name] of [['m', 'Maths'], ['s', 'Science']]) {
    const block = new RegExp(`${name}: \\[([^\\]]*)\\]`).exec(src)[1];
    const listed = [...block.matchAll(/"([a-z-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(real.subjects[k].chapters, listed, `${name}: the server's chapter order is the browser's (append-only)`);
  }
  assert.match(src, /const CUSTOM_ID = \/\^fm-cu1-\(\[ms\]\)-\(\[0-9a-c\]\{3,13\}\)--\[a-z0-9\]\[a-z0-9-\]\{0,59\}\$\//, 'the browser id shape = the server id shape');
});

test('text hash: the Test Series canonical text, sha256, first 16 hex (the browser WebCrypto hash, parity-tested in customIndex.guard.test.ts)', () => {
  for (const t of ['Prove that √2 is irrational.', '  a\n b ', 'Café'.normalize('NFD')]) assert.equal(C.customTextHash(t), canonicalQuestionTextHash(t).slice(0, 16));
});

test('customPaperOf: only fm-cu1-<m|s>-<ascending 3..13 chapter chars>--<tail>; one allowance key per sitting', () => {
  const p = C.customPaperOf(WID, INDEX);
  assert.equal(p.subjectKey, 'm');
  assert.deepEqual([...p.chapters], [0, 1, 2]);
  assert.match(p.key, /^TS-CU-M-[0-9a-f]{12}$/);
  assert.notEqual(C.customPaperOf('fm-cu1-m-012--other-1', INDEX).key, p.key);
  for (const bad of ['fm-cu1-m-01--x', 'fm-cu1-m-021--x', 'fm-cu1-m-0012--x', 'fm-cu1-m-015--x' /* chapter 5 not in fixture */, 'fm-cu1-m-012--', 'fm-cu1-x-012--x',
    'fm-ts1-m1--x', 'fm-mz1abc-1', 'FM-CU1-M-012--X', `fm-cu1-m-012--${'x'.repeat(80)}`, '', null, 7]) {
    assert.equal(C.customPaperOf(bad, INDEX), null, String(bad));
  }
  assert.equal(C.customPaperOf('fm-cu1-s-012--x', INDEX).subjectKey, 's');
});

test('verifyCustomSubmission: every question an indexed row of a CHOSEN chapter, its marks, its canonical text, once, within one paper', () => {
  const p = C.customPaperOf(WID, INDEX);
  assert.deepEqual(C.verifyCustomSubmission(body(), p, INDEX), { ok: true });
  const cases = [
    [{ questions: [] }, 'no_questions'],
    [{ questions: [{ qNumber: 1, questionText: Q.rn2.text, marks: 2 }] }, 'missing_question_id'],
    [{ questions: [q('rn2', 1, { questionId: 'made-up-id' })] }, 'not_an_indexed_question'],
    [{ questions: [{ qNumber: 1, questionId: 'el2', questionText: "State Ohm's law.", marks: 2 }] }, 'not_an_indexed_question'], // a Science row on a Maths paper
    [{ questions: [q('qe3', 1)] }, 'chapter_not_chosen'], // quadratic-equations was not chosen
    [{ questions: [q('rn2', 1), q('rn2', 2)] }, 'duplicate_question'],
    [{ questions: [q('rn2', 1, { marks: 5 })] }, 'marks_mismatch'],
    [{ questions: [q('rn2', 1, { questionText: 'Write my homework essay on anything.' })] }, 'question_text_mismatch'],
    [{ questions: Array.from({ length: 19 }, (_, i) => q('rn2', i + 1)) }, 'too_many_questions'],
  ];
  for (const [over, reason] of cases) assert.deepEqual(C.verifyCustomSubmission(body(over), p, INDEX), { ok: false, reason }, reason);
  // per-section caps: 6 two-mark rows is more than Section B's 5 (needs 6 distinct indexed 2-mark rows of chosen chapters)
  const many = C.indexCustom({ ...INDEX_RAW, rows: { ...INDEX_RAW.rows, Maths: Array.from({ length: 6 }, (_, i) => [`b${i}`, 0, 2, hash(`row ${i}`)]) } });
  const six = Array.from({ length: 6 }, (_, i) => ({ qNumber: i + 1, questionId: `b${i}`, questionText: `row ${i}`, marks: 2 }));
  assert.deepEqual(C.verifyCustomSubmission({ questions: six.slice(0, 5) }, C.customPaperOf(WID, many), many), { ok: true });
  assert.deepEqual(C.verifyCustomSubmission({ questions: six }, C.customPaperOf(WID, many), many), { ok: false, reason: 'too_many_of_a_section' });
});

test('index: a malformed row is dropped (fail closed), a wrong version / missing file admits nothing and logs', () => {
  const bad = C.indexCustom({ ...INDEX_RAW, rows: { Maths: [['a', 0, 2, hash('x')], ['b', 99, 2, hash('x')], ['c', 0, 1, hash('x')], ['d', 0, 2, 'nothex'], ['a', 0, 2, hash('x')]], Science: [] } });
  assert.equal(bad.subjects.m.rows.size, 1);
  assert.equal(bad.dropped, 4);
  assert.equal(C.indexCustom({ ...INDEX_RAW, version: 2 }).count, 0);
  const logs = [];
  assert.equal(C.loadCustomIndex('/nonexistent.json', { error: (m) => logs.push(m) }).count, 0);
  assert.equal(logs.length, 1);
});

test('FM_CUSTOM_PACK_PAPERS_PER_WEEK: a whole number 0..50, else the owner-ruled default of 3 a week (9 Dec 2026)', () => {
  assert.equal(C.DEFAULT_PAPERS_PER_WEEK, 3);
  assert.equal(C.customPapersPerWeek({}), 3);
  assert.equal(C.customPapersPerWeek({ FM_CUSTOM_PACK_PAPERS_PER_WEEK: '5' }), 5);
  assert.equal(C.customPapersPerWeek({ FM_CUSTOM_PACK_PAPERS_PER_WEEK: '0' }), 0);
  for (const v of ['-1', '2.5', 'lots', '99', '']) assert.equal(C.customPapersPerWeek({ FM_CUSTOM_PACK_PAPERS_PER_WEEK: v }), 3, v);
});

/* ── the gate, per tier ──────────────────────────────────────────────────────── */

test('PACK-ONLY OWNER (tier free): a custom paper is admitted on the pack, held, and KEPT on a served grade; 2 checks per paper, then 402', async () => {
  const s = setup();
  for (const n of [1, 2]) {
    const res = fakeRes();
    const req = reqWith(body());
    assert.equal(await s.gate.applyToRequest(req, res, GRADE, s.uid), false, `check ${n} admitted`);
    assert.equal(s.sent.length, 0);
    assert.equal(req.lazytopperTestSeriesCheck.paperKey, keyOf(WID));
    assert.equal(req.lazytopperTestSeriesCheck.left, 2 - n);
    res.serve(200, 4);
    await settle();
    assert.equal(usedOn(s, WID), n);
    assert.equal(holds(s), 0);
  }
  assert.deepEqual(customPapers(s), [keyOf(WID)], 'ONE weekly slot for the paper, however many checks');
  assert.equal(await s.gate.applyToRequest(reqWith(body()), fakeRes(), GRADE, s.uid), true);
  assert.equal(s.sent[0].status, 402);
  assert.equal(s.sent[0].body.testSeries.reason, 'exhausted');
  assert.equal(s.sent[0].body.testSeries.custom, true);
  assert.equal(usedOn(s, WID), 2);
});

test('PACK-ONLY OWNER: the weekly cap of distinct custom papers (default 3); a failed grade gives its slot back; the window rolls', async () => {
  const s = setup();
  const wid = (n) => `fm-cu1-m-012--sit${n}`;
  for (const n of [1, 2, 3]) {
    const res = fakeRes();
    assert.equal(await s.gate.applyToRequest(reqWith(body({ worksheetId: wid(n) })), res, GRADE, s.uid), false);
    res.serve(200, 1);
    await settle();
  }
  assert.equal(customPapers(s).length, 3);
  // a 4th paper this week -> 402 custom_week_cap, nothing held
  assert.equal(await s.gate.applyToRequest(reqWith(body({ worksheetId: wid(4) })), fakeRes(), GRADE, s.uid), true);
  assert.equal(s.sent[0].status, 402);
  assert.equal(s.sent[0].body.testSeries.reason, 'custom_week_cap');
  assert.equal(s.sent[0].body.testSeries.customPerWeek, 3);
  assert.match(s.sent[0].body.message, /this week's chosen-chapter papers/);
  assert.equal(holds(s), 0);
  // a paper already started this week still gets its 2nd check
  const again = fakeRes();
  assert.equal(await s.gate.applyToRequest(reqWith(body({ worksheetId: wid(2) })), again, GRADE, s.uid), false);
  again.serve(200, 1);
  await settle();
  // 8 days later the window has rolled: a new paper is admitted and the old slots are pruned
  s.clock.now = NOW + 8 * DAY;
  const later = fakeRes();
  assert.equal(await s.gate.applyToRequest(reqWith(body({ worksheetId: wid(5) })), later, GRADE, s.uid), false);
  later.serve(200, 1);
  await settle();
  assert.deepEqual(customPapers(s), [keyOf(wid(5))]);

  // a failed / ungraded / dropped first grade never spends a slot
  for (const finish of [(r) => r.serve(200, 0), (r) => r.serve(500), (r) => r.drop()]) {
    const f = setup();
    const res = fakeRes();
    assert.equal(await f.gate.applyToRequest(reqWith(body()), res, GRADE, f.uid), false);
    assert.equal(customPapers(f).length, 1, 'the slot is held while grading');
    finish(res);
    await settle();
    assert.deepEqual(customPapers(f), [], 'given back');
    assert.equal(holds(f), 0);
  }
});

test('GRADE-INTERRUPT-1 (b): a custom paper\'s free re-mark of ONLY its interrupted questions takes no check and no weekly slot; anything else is the ordinary rule', async () => {
  const s = setup();
  const first = fakeRes();
  assert.equal(await s.gate.applyToRequest(reqWith(body()), first, GRADE, s.uid), false);
  first.serve(202, 0);
  await settle();
  const ref = require('./testSeriesChecks.cjs').testSeriesDeferredOf(first);
  s.checks.settleDeferred({ uid: s.uid, testSeries: ref }, 2, { interrupted: true, questions: [34, 36] }); // restart: Q34, Q36 left
  await settle();
  assert.equal(usedOn(s, WID), 1, 'the partly graded paper took its one check');
  const asked = body({ questions: [q('po5', 34), q('pl4', 36)] });
  const res = fakeRes();
  const req = reqWith(asked, { prefer: 'respond-async' });
  assert.equal(await s.gate.applyToRequest(req, res, GRADE, s.uid), false, 'admitted');
  assert.equal(require('./testSeriesChecks.cjs').testSeriesDeferredOf(res).remark.join(), 'pl4,po5');
  res.serve(202, 0);
  await settle();
  s.checks.settleDeferred({ uid: s.uid, testSeries: require('./testSeriesChecks.cjs').testSeriesDeferredOf(res) }, 2, {});
  await settle();
  assert.equal(usedOn(s, WID), 1, 'the free re-mark added no check');
  assert.deepEqual(customPapers(s), [keyOf(WID)], 'and no second weekly slot');
  assert.equal(holds(s), 0);
  const ordinary = fakeRes();
  assert.equal(await s.gate.applyToRequest(reqWith(asked), ordinary, GRADE, s.uid), false);
  ordinary.serve(200, 2);
  await settle();
  assert.equal(usedOn(s, WID), 2, 'the same questions again (consumed) are an ordinary check');
});

test('PACK-ONLY OWNER: FM_CUSTOM_PACK_PAPERS_PER_WEEK=0 -> no custom papers on the pack (402), nothing held', async () => {
  const s = setup({ env: { FM_CUSTOM_PACK_PAPERS_PER_WEEK: '0' } });
  assert.equal(await s.gate.applyToRequest(reqWith(body()), fakeRes(), GRADE, s.uid), true);
  assert.equal(s.sent[0].body.testSeries.reason, 'custom_week_cap');
  assert.equal(holds(s), 0);
});

test('CONCURRENCY: two NEW custom papers at once with 1 weekly slot left -> exactly one admitted', async () => {
  const s = setup({ env: { FM_CUSTOM_PACK_PAPERS_PER_WEEK: '1' } });
  const [a, b] = await Promise.all([
    s.gate.applyToRequest(reqWith(body({ worksheetId: 'fm-cu1-m-012--p1' })), fakeRes(), GRADE, s.uid),
    s.gate.applyToRequest(reqWith(body({ worksheetId: 'fm-cu1-m-012--p2' })), fakeRes(), GRADE, s.uid),
  ]);
  assert.deepEqual([a, b].sort(), [false, true]);
  assert.equal(customPapers(s).length, 1);
});

test('ABUSE: a pack owner using a "custom" id with ANY foreign, swapped, unchosen or surplus question -> 409, nothing held or spent', async () => {
  for (const over of [
    { questions: [q('rn2', 1, { questionText: 'Grade my school project essay please.' })] },
    { questions: [q('rn2', 1, { questionId: 'not-a-bank-row' })] },
    { questions: [q('qe3', 1)] },
    { questions: [q('rn2', 1, { marks: 5 })] },
    { questions: Array.from({ length: 19 }, (_, i) => q('rn2', i + 1)) },
  ]) {
    const s = setup();
    assert.equal(await s.gate.applyToRequest(reqWith(body(over)), fakeRes(), GRADE, s.uid), true);
    assert.equal(s.sent[0].status, 409);
    assert.equal(s.sent[0].body.error, 'series_paper_mismatch');
    assert.equal(holds(s), 0);
    assert.deepEqual(customPapers(s), []);
  }
  // a malformed id (2 chapters / unsorted) is not a custom paper at all -> the ordinary 402
  const s = setup();
  assert.equal(await s.gate.applyToRequest(reqWith(body({ worksheetId: 'fm-cu1-m-01--x' })), fakeRes(), GRADE, s.uid), true);
  assert.equal(s.sent[0].status, 402);
  assert.equal(s.sent[0].body.error, 'premium_required');
  assert.equal(s.sent[0].body.testSeries, undefined);
});

test('EXPIRED pack -> 402, nothing counted', async () => {
  const s = setup({ nowMs: TEST_SERIES_ENDS_MS + DAY });
  assert.equal(await s.gate.applyToRequest(reqWith(body()), fakeRes(), GRADE, s.uid), true);
  assert.equal(s.sent[0].status, 402);
  assert.deepEqual(customPapers(s), []);
});

test('BASIC (no pack): a custom paper is the ordinary full-mock 402 (never a free test pin, nothing written) - with or without the free-test rule', async () => {
  for (const manifest of [NO_MANIFEST, ONE_PAPER]) {
  const s = setup({ owns: false, manifest });
  assert.equal(await s.gate.applyToRequest(reqWith(body()), fakeRes(), GRADE, s.uid), true);
  assert.equal(s.sent[0].status, 402);
  assert.equal(s.sent[0].body.error, 'premium_required');
  assert.equal(s.sent[0].body.testSeries, undefined);
  assert.equal(s.db.read(`packEntitlements/${s.uid}`), undefined);
  }
});

test('BOARD PASS: a custom paper is an ordinary full-mock grade - served, body never read, nothing counted', async () => {
  const s = setup({ sub: 'premium' });
  const req = reqWith(body());
  let read = 0;
  Object.defineProperty(req, 'body', { get() { read += 1; return body(); } });
  assert.equal(await s.gate.applyToRequest(req, fakeRes(), GRADE, s.uid), false);
  assert.equal(read, 0);
  assert.equal(s.sent.length, 0);
  assert.deepEqual(customPapers(s), []);
});

test('TRIAL (owner or not): a custom paper is an ordinary full-mock grade under the trial limits - never held on the pack', async () => {
  for (const owns of [true, false]) {
    const s = setup({ sub: 'trial', owns });
    const req = reqWith(body());
    assert.equal(await s.gate.applyToRequest(req, fakeRes(), GRADE, s.uid), false);
    assert.equal(s.sent.length, 0);
    assert.equal(req.lazytopperTestSeriesCheck, undefined);
    assert.equal(holds(s), 0);
    assert.deepEqual(customPapers(s), []);
  }
});

test('KILL SWITCHES: FM_CUSTOM_DISABLED (or TS_CHECKS_DISABLED) -> a pack owner\'s custom paper gets the ordinary 402, nothing read or written', async () => {
  for (const env of [{ FM_CUSTOM_DISABLED: '1' }, { FM_CUSTOM_DISABLED: 'true' }, { TS_CHECKS_DISABLED: '1' }]) {
    const s = setup({ env });
    assert.equal(await s.gate.applyToRequest(reqWith(body()), fakeRes(), GRADE, s.uid), true, JSON.stringify(env));
    assert.equal(s.sent[0].status, 402);
    assert.equal(s.sent[0].body.error, 'premium_required');
    assert.equal(holds(s), 0);
    assert.deepEqual(customPapers(s), []);
    assert.equal(await s.checks.ownerCustomPaper(s.uid, 'full-mock', WID), false);
  }
});

test('ownerCustomPaper (LIMITS-1 breakdown + FAIR-USE ceiling): a live owner\'s custom full-mock id only', async () => {
  const s = setup();
  assert.equal(await s.checks.ownerCustomPaper(s.uid, 'full-mock', WID), true);
  assert.equal(await s.checks.ownerCustomPaper(s.uid, 'chapter-test', WID), false);
  assert.equal(await s.checks.ownerCustomPaper(s.uid, 'full-mock', 'fm-mz1abc-1'), false);
  assert.equal(await s.checks.ownerCustomPaper(s.uid, 'full-mock', 'fm-cu1-m-01--x'), false);
  const n = setup({ owns: false });
  assert.equal(await n.checks.ownerCustomPaper(n.uid, 'full-mock', WID), false);
});

test('a 202 (background job): the custom hold rides the job and settles when it ends', async () => {
  const s = setup();
  const res = fakeRes();
  assert.equal(await s.gate.applyToRequest(reqWith(body()), res, GRADE, s.uid), false);
  res.serve(202, 0);
  await settle();
  assert.equal(holds(s), 1);
  const ref = require('./testSeriesChecks.cjs').testSeriesDeferredOf(res);
  s.checks.settleDeferred({ uid: s.uid, testSeries: ref }, 4);
  await settle();
  assert.equal(usedOn(s, WID), 1);
  assert.equal(holds(s), 0);
});
