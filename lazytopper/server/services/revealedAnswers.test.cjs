'use strict';
// REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer".
// Run: node --test server/services/revealedAnswers.test.cjs
process.env.GRADING_LOCATE_DISABLED = '1';
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const R = require('./revealedAnswers.cjs');
const { textHash } = R;
const { isChargeable, isUnreadable, chargeableCountOf } = require('../grading/charge.cjs');
const { createCheckSolutionRoute } = require('../routes/checkSolution.cjs');

/* ── a small in-memory Firestore (doc get / transaction get+set merge) ── */
function fakeFirestore(seed = {}) {
  const docs = new Map(Object.entries(seed));
  const ref = (path) => ({
    path,
    async get() {
      const d = docs.get(path);
      return { exists: !!d, data: () => (d ? JSON.parse(JSON.stringify(d)) : undefined) };
    },
  });
  const deepMerge = (a, b) => {
    const out = { ...(a || {}) };
    for (const [k, v] of Object.entries(b)) out[k] = v && typeof v === 'object' && !Array.isArray(v) ? deepMerge(out[k], v) : v;
    return out;
  };
  return {
    docs,
    collection: (c) => ({ doc: (id) => ref(`${c}/${id}`) }),
    async runTransaction(fn) {
      const tx = {
        get: (r) => r.get(),
        set: (r, data, opts) => docs.set(r.path, opts && opts.merge ? deepMerge(docs.get(r.path), data) : data),
      };
      return fn(tx);
    },
  };
}

function revealReq(uid, body) {
  const req = new EventEmitter();
  req.headers = {};
  req.__uid = uid;
  setImmediate(() => {
    req.emit('data', Buffer.from(JSON.stringify(body)));
    req.emit('end');
  });
  return req;
}

function service({ store = fakeFirestore(), env } = {}) {
  let sent = null;
  const svc = R.createRevealedAnswers({
    sendJson: (_res, status, body) => { sent = { status, body }; },
    verifiedCaller: () => ({ resolveVerifiedCaller: async (req) => ({ uid: req.__uid || '' }) }),
    adminFirestore: () => store,
    ...(env ? { env } : {}),
    now: () => 1790000000000,
  });
  return { svc, store, last: () => sent };
}

const Q7 = 'Prove that the lengths of tangents drawn from an external point to a circle are equal.';
const Q8 = 'Find the roots of x^2 - 5x + 6 = 0.';

/* ═══════════════ pure ═══════════════ */

test('paperKeyOf: an Answer Checker mark belongs to its paper; junk is not a paper', () => {
  assert.equal(R.paperKeyOf('ci:CI-7:mark:3'), 'ci:CI-7');
  assert.equal(R.paperKeyOf('ws-123'), 'ws-123');
  assert.equal(R.paperKeyOf(''), '');
  assert.equal(R.paperKeyOf('../etc'), '');
});

test('partitionQuestions (REVIEW B1): with text, a question matches by its TEXT (any number); the number alone only without text', () => {
  const entry = R.mergeEntry(null, 'ws-1', [{ q: 7, h: textHash(Q7) }], 1);
  const split = R.partitionQuestions(entry, [{ qNumber: 7, questionText: 'a different question printed as 7' }, { qNumber: 8, questionText: Q8 }]);
  assert.deepEqual(split.revealed.map((q) => q.qNumber), [], 'same number, different text: NOT the revealed question');
  const byText = R.partitionQuestions(entry, [{ qNumber: 12, questionText: `  ${Q7.replace(/ /g, '   ')} ` }]);
  assert.deepEqual(byText.revealed.map((q) => q.qNumber), [12], 'the same text (whitespace collapsed) under another number is still refused');
  const noText = R.partitionQuestions(entry, [{ qNumber: 7 }]);
  assert.deepEqual(noText.revealed.map((q) => q.qNumber), [7], 'a question sent with no text falls back to its number');
  const textless = R.mergeEntry(null, 'ws-1', [{ q: 9, h: '' }], 1);
  assert.deepEqual(R.partitionQuestions(textless, [{ qNumber: 9, questionText: Q8 }]).revealed.map((q) => q.qNumber), [9], 'stored without text: the number decides');
  assert.deepEqual(R.partitionQuestions(null, [{ qNumber: 7 }]).revealed, [], 'nothing stored: nothing refused');
});

test('canonical text hash: whitespace runs collapsed, trimmed, NFC; case kept (the fullMockCustom canonical form)', () => {
  assert.equal(textHash('  Find  the\nroots. '), textHash('Find the roots.'));
  assert.equal(textHash('Caf\u0065\u0301'), textHash('Caf\u00e9'));
  assert.notEqual(textHash('find the roots.'), textHash('Find the roots.'));
  assert.equal(textHash('   '), '');
});

test('revealedRow: Not attempted · 0, final, in the total, NEVER charged and never "unreadable"', () => {
  const row = R.revealedRow({ qNumber: 7, marks: 3 }, { acceptsV2: true });
  assert.equal(row.marksAwarded, 0);
  assert.equal(row.totalMarks, 3);
  assert.equal(row.revealedAnswer, true);
  assert.equal(row.marksLostByType.unattempted, 3, 'the whole loss is "not attempted" — never a mistake type');
  assert.deepEqual(row.mistakeSummary, { conceptual: 0, calculation: 0, silly: 0, presentation: 0, departure: 0 });
  assert.equal(isChargeable(row), false);
  assert.equal(isUnreadable(row), false);
  assert.equal(row._graded, true);
  assert.equal(Object.keys(row).includes('_reason'), false, 'the internal reason never reaches a body');
});

/* ═══════════════ POST /api/reveal-answer ═══════════════ */

test('reveal route: a verified student records questions of a paper (merged, deduplicated)', async () => {
  const r = service();
  await r.svc.handleReveal(revealReq('stu-1', { worksheetId: 'ct-paper-1', questions: [{ qNumber: 7, questionText: Q7 }] }), {});
  assert.equal(r.last().status, 200);
  await r.svc.handleReveal(revealReq('stu-1', { worksheetId: 'ct-paper-1', questions: [{ qNumber: 8, questionText: Q8 }, { qNumber: 7, questionText: Q7 }] }), {});
  assert.deepEqual(r.last().body.revealed, [7, 8]);
  const entry = await r.svc.readEntry('stu-1', 'ct-paper-1');
  assert.deepEqual(entry.q, [7, 8]);
  assert.deepEqual(entry.p, [[7, textHash(Q7)], [8, textHash(Q8)]], 'stored as (number, text-hash) pairs');
  assert.equal(await r.svc.readEntry('stu-2', 'ct-paper-1'), null, 'another student is untouched');
});

test('reveal route: no verified sign-in -> 401 and nothing stored; bad body -> 400', async () => {
  const r = service();
  await r.svc.handleReveal(revealReq('', { worksheetId: 'ws-1', questions: [{ qNumber: 1 }] }), {});
  assert.equal(r.last().status, 401);
  assert.equal(r.store.docs.size, 0);
  await r.svc.handleReveal(revealReq('stu-1', { worksheetId: 'ws-1', questions: [] }), {});
  assert.equal(r.last().status, 400);
  await r.svc.handleReveal(revealReq('stu-1', { worksheetId: '', questions: [{ qNumber: 1 }] }), {});
  assert.equal(r.last().status, 400);
});

test('reveal route: kill switch REVEAL_ANSWER_DISABLED=1 -> 409 reveal_disabled, nothing stored', async () => {
  const r = service({ env: { REVEAL_ANSWER_DISABLED: '1' } });
  await r.svc.handleReveal(revealReq('stu-1', { worksheetId: 'ws-1', questions: [{ qNumber: 1 }] }), {});
  assert.equal(r.last().status, 409);
  assert.equal(r.last().body.code, 'reveal_disabled');
  assert.equal(r.store.docs.size, 0);
});

/* ═══════════════ the grade routes refuse a revealed question ═══════════════ */

const STEPS = [
  { description: 'Roots', studentWork: 'x = 2, 3', status: 'correct', marksAwarded: 3, marksDeducted: 0, teacherAnnotation: 'Good.', mistakeType: null, correctedWorking: null },
];

async function gradeRig({ revealed = [], env, uid = 'stu-1' } = {}) {
  const store = fakeFirestore();
  const r = service({ store, env });
  for (const x of revealed) {
    // eslint-disable-next-line no-await-in-loop
    await r.svc.handleReveal(revealReq('stu-1', x), {});
  }
  let captured = null;
  const prompts = [];
  const route = createCheckSolutionRoute({
    sendJson: (_r, status, body) => { captured = { status, body }; },
    readJson: async (req) => req.__body,
    callGemini: async (_m, contents) => {
      const asked = JSON.stringify(contents);
      prompts.push(asked);
      const n = asked.includes('x^2 - 5x + 6') ? 8 : 1;
      return { text: JSON.stringify({ results: [{ qNumber: n, couldNotRead: false, addressesQuestion: 'yes', annotatedSteps: STEPS, teacherNote: 'Note.' }], summary: 'S.' }), raw: {} };
    },
    GEMINI_MODEL: 'm', ACTIVE_PROVIDER: 'test', isStubMode: () => false,
    extractJsonObjectFromText: (t) => { try { return JSON.parse(t); } catch { return null; } },
    buildGeminiImagePart: () => ({}), validateMentorImagePayload: () => ({ ok: true }),
    makeFenceNonce: () => 'n', telemetry: { increment() {} },
    solutionCache: { getOrCreateModelSolution: async () => ({ schemeSteps: ['Roots [3 marks]'], fromCache: true, hash: 'abcdef012345' }) },
    revealedAnswers: r.svc,
  });
  const req = (body) => {
    const q = { __body: body, headers: {} };
    if (uid) Object.defineProperty(q, R.VERIFIED_UID, { value: uid });
    return q;
  };
  return { route, req, captured: () => captured, prompts };
}

const paperBody = (worksheetId, questions) => ({
  worksheetId,
  subject: 'Maths',
  acceptsV2: true,
  questions: questions.map(([qNumber, questionText]) => ({ qNumber, marks: 3, topic: 'Quadratic Equations', questionText, textAnswer: 'x = 2, 3' })),
});

test('re-upload of the whole paper: the revealed question is NOT sent to the model, comes back Not attempted · 0, and is not charged', async () => {
  const g = await gradeRig({ revealed: [{ worksheetId: 'ct-paper-1', questions: [{ qNumber: 7, questionText: Q7 }] }] });
  const res = { setHeader() {} };
  await g.route.handleGradeWorksheet(g.req(paperBody('ct-paper-1', [[7, Q7], [8, Q8]])), res);
  const { status, body } = g.captured();
  assert.equal(status, 200);
  assert.equal(g.prompts.some((p) => p.includes('tangents drawn from an external point')), false, 'the revealed question never reaches the model');
  assert.deepEqual(body.results.map((r) => r.qNumber), [7, 8], 'the paper order is kept');
  const q7 = body.results[0];
  assert.equal(q7.revealedAnswer, true);
  assert.equal(q7.marksAwarded, 0);
  assert.equal(q7.marksLostByType.unattempted, 3);
  assert.equal(body.results[1].marksAwarded, 3, 'the other question is graded as before');
  assert.equal(chargeableCountOf(res), 1, 'only the question actually graded is charged');
  assert.equal(body.gradedCount, 2, 'the revealed 0 is final: it counts as marked');
  assert.equal(body.gradedMarksTotal, 6, 'and its marks are in the total');
  assert.equal(body.pendingCount, 0);
});

test('a grade of ONLY revealed questions is refused: 409 answer_revealed, honest message, no model call, charged nothing', async () => {
  const g = await gradeRig({ revealed: [{ worksheetId: 'fm-paper-1', questions: [{ qNumber: 7, questionText: Q7 }] }] });
  const res = { setHeader() {} };
  await g.route.handleGradeWorksheet(g.req(paperBody('fm-paper-1', [[7, Q7]])), res);
  assert.equal(g.captured().status, 409);
  assert.equal(g.captured().body.code, 'answer_revealed');
  assert.match(g.captured().body.error, /You chose to see the answer to Q7/);
  assert.equal(g.prompts.length, 0);
  assert.equal(chargeableCountOf(res), 0);
});

test('"Mark it on your photo" of a revealed question is refused (Answer Checker mark id and a renumbered text alike)', async () => {
  const g = await gradeRig({ revealed: [{ worksheetId: 'ci:CI-9', questions: [{ qNumber: 7, questionText: Q7 }] }] });
  const one = { ...paperBody('ci:CI-9:mark:3', [[7, Q7]]), questions: [{ qNumber: 7, marks: 3, questionText: Q7 }], uploads: [{ qNumber: 7, imageBase64: 'aGVsbG8=', imageMimeType: 'image/jpeg' }] };
  await g.route.handleGradeWorksheet(g.req(one), { setHeader() {} });
  assert.equal(g.captured().status, 409);
  const renumbered = { ...one, worksheetId: 'ci:CI-9', questions: [{ qNumber: 15, marks: 3, questionText: Q7 }], uploads: [{ qNumber: 15, imageBase64: 'aGVsbG8=', imageMimeType: 'image/jpeg' }] };
  await g.route.handleGradeWorksheet(g.req(renumbered), { setHeader() {} });
  assert.equal(g.captured().status, 409, 'the same question under another number is still refused');
  assert.equal(g.prompts.length, 0);
});

test('CONTROLS: another paper, another student, and the kill switch all grade exactly as before', async () => {
  const seed = [{ worksheetId: 'ws-1', questions: [{ qNumber: 7, questionText: Q7 }] }];
  const other = await gradeRig({ revealed: seed });
  await other.route.handleGradeWorksheet(other.req(paperBody('ws-2', [[7, Q7]])), { setHeader() {} });
  assert.equal(other.captured().status, 200, 'another paper');
  assert.equal(other.captured().body.results[0].revealedAnswer, undefined);
  const stranger = await gradeRig({ revealed: seed, uid: 'stu-2' });
  await stranger.route.handleGradeWorksheet(stranger.req(paperBody('ws-1', [[7, Q7]])), { setHeader() {} });
  assert.equal(stranger.captured().status, 200, 'another student');
  const off = await gradeRig({ revealed: seed });
  process.env.REVEAL_ANSWER_DISABLED = '1';
  try {
    await off.route.handleGradeWorksheet(off.req(paperBody('ws-1', [[7, Q7]])), { setHeader() {} });
  } finally { delete process.env.REVEAL_ANSWER_DISABLED; }
  assert.equal(off.captured().status, 200, 'kill switch: today\'s behaviour');
  assert.equal(off.captured().body.results[0].revealedAnswer, undefined);
});

test('the single-question path refuses a revealed question when its caller names the paper', async () => {
  const g = await gradeRig({ revealed: [{ worksheetId: 'ci:CI-9', questions: [{ qNumber: 7, questionText: Q7 }] }] });
  const res = { setHeader() {} };
  await g.route.handleCheckSolution(g.req({ worksheetId: 'ci:CI-9', question: Q7, marks: 3, subject: 'Maths', textAnswer: 'equal', acceptsV2: true }), res);
  assert.equal(g.captured().status, 409);
  assert.equal(g.captured().body.code, 'answer_revealed');
  assert.equal(chargeableCountOf(res), 0);
  assert.equal(g.prompts.length, 0);
});

test('a store that cannot be read never blocks a grade (fail-open, logged)', async () => {
  const svc = R.createRevealedAnswers({
    sendJson() {},
    adminFirestore: () => ({ collection: () => ({ doc: () => ({ get: async () => { throw new Error('unavailable'); } }) }) }),
    env: {},
  });
  const req = {};
  Object.defineProperty(req, R.VERIFIED_UID, { value: 'stu-1' });
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(await svc.partitionForGrade(req, 'ws-1', [{ qNumber: 1, questionText: 'x' }]), null);
  } finally { console.warn = warn; }
});

test('never uploaded: the whole written part revealed in one call; a later upload of that paper is refused (409), charged nothing', async () => {
  const g = await gradeRig({ revealed: [{ worksheetId: 'ct-paper-2', questions: [{ qNumber: 7, questionText: Q7 }, { qNumber: 8, questionText: Q8 }] }] });
  const res = { setHeader() {} };
  const sheet = { ...paperBody('ct-paper-2', [[7, Q7], [8, Q8]]), questions: paperBody('ct-paper-2', [[7, Q7], [8, Q8]]).questions.map((q) => ({ ...q, textAnswer: '' })), imageBase64: 'JVBERi0xLjQK', imageMimeType: 'application/pdf' };
  await g.route.handleGradeWorksheet(g.req(sheet), res);
  assert.equal(g.captured().status, 409);
  assert.match(g.captured().body.error, /You chose to see the answers to Q7, Q8/);
  assert.deepEqual(g.captured().body.revealed, [7, 8]);
  assert.equal(chargeableCountOf(res), 0);
  assert.equal(g.prompts.length, 0);
});

/* ── REVIEW B1 — two DIFFERENT questions printed with the same number (Answer Checker detect keeps both) ── */
const Q5A = 'State Ohm\'s law.';
const Q5B = 'Draw the ray diagram for a concave mirror with the object beyond C.';

test('B1 re-check: revealing one "Q5" never refuses or zeros the OTHER answered "Q5"; positions kept', async () => {
  const g = await gradeRig({ revealed: [{ worksheetId: 'ci:CI-55', questions: [{ qNumber: 5, questionText: Q5A }] }] });
  const res = { setHeader() {} };
  await g.route.handleGradeWorksheet(g.req(paperBody('ci:CI-55', [[5, Q5A], [5, Q5B], [8, Q8]])), res);
  const { status, body } = g.captured();
  assert.equal(status, 200);
  assert.equal(g.prompts.some((p) => p.includes("Ohm's law")), false, 'the revealed Q5 never reaches the model');
  assert.equal(g.prompts.some((p) => p.includes('concave mirror')), true, 'the other Q5 IS graded');
  assert.deepEqual(body.results.map((r) => [r.qNumber, r.revealedAnswer === true]), [[5, true], [5, false], [8, false]], 'each in its own place');
  assert.equal(chargeableCountOf(res), body.results.filter((r) => r.revealedAnswer !== true && r.couldNotRead !== true).length, 'only graded rows are charged');
});

test('B1 mark on the photo: the OTHER "Q5" can be marked; the revealed one is refused (409)', async () => {
  const g = await gradeRig({ revealed: [{ worksheetId: 'ci:CI-55', questions: [{ qNumber: 5, questionText: Q5A }] }] });
  const mark = (text) => ({ worksheetId: 'ci:CI-55:mark:1', subject: 'Science', acceptsV2: true, questions: [{ qNumber: 5, marks: 3, questionText: text }], uploads: [{ qNumber: 5, imageBase64: 'aGVsbG8=', imageMimeType: 'image/jpeg' }] });
  await g.route.handleGradeWorksheet(g.req(mark(Q5B)), { setHeader() {} });
  assert.equal(g.captured().status, 200, 'the other Q5 is marked');
  assert.notEqual(g.captured().body.results[0].revealedAnswer, true);
  await g.route.handleGradeWorksheet(g.req(mark(Q5A)), { setHeader() {} });
  assert.equal(g.captured().status, 409, 'the revealed Q5 is refused');
});

test('review nit: a slow store never holds a grade — fail open after the timeout, counted in telemetry', async () => {
  const events = [];
  const svc = R.createRevealedAnswers({
    sendJson() {},
    telemetry: { increment: (e) => events.push(e) },
    lookupTimeoutMs: 30,
    adminFirestore: () => ({ collection: () => ({ doc: () => ({ get: () => new Promise(() => {}) }) }) }),
    env: {},
  });
  const req = {};
  Object.defineProperty(req, R.VERIFIED_UID, { value: 'stu-1' });
  const warn = console.warn;
  console.warn = () => {};
  const t0 = Date.now();
  try {
    assert.equal(await svc.partitionForGrade(req, 'ws-1', [{ qNumber: 1, questionText: 'x' }]), null);
  } finally { console.warn = warn; }
  assert.ok(Date.now() - t0 < 1000, 'gave up promptly');
  assert.deepEqual(events, ['reveal_answer.lookup_failopen']);
});

test('review nit: the warm read is started early and reused; fair use counts only the questions that will be graded', async () => {
  let reads = 0;
  const store = fakeFirestore();
  const r = service({ store });
  await r.svc.handleReveal(revealReq('stu-1', { worksheetId: 'ws-9', questions: [{ qNumber: 2, questionText: Q8 }] }), {});
  const counting = { collection: (c) => ({ doc: (id) => ({ get: () => { reads += 1; return store.collection(c).doc(id).get(); } }) }) };
  const svc = R.createRevealedAnswers({ sendJson() {}, adminFirestore: () => counting, env: {} });
  const req = {};
  Object.defineProperty(req, R.VERIFIED_UID, { value: 'stu-1' });
  svc.warm(req, 'stu-1', '/api/grade-worksheet');
  const n = await svc.countRevealed(req, { worksheetId: 'ws-9', questions: [{ qNumber: 1, questionText: Q7 }, { qNumber: 2, questionText: Q8 }] });
  const split = await svc.partitionForGrade(req, 'ws-9', [{ qNumber: 2, questionText: Q8 }]);
  assert.equal(n, 1);
  assert.equal(split.revealed.length, 1);
  assert.equal(reads, 1, 'one document read for the whole request');
});

test('review nit: a store past the byte budget is refused honestly (409 reveal_store_full), nothing written', async () => {
  const big = { papers: {} };
  for (let i = 0; i < 2000; i += 1) big.papers['f' + i] = { k: 'ws-' + i, p: [[1, 'a'.repeat(16)]], q: [1], at: 1, pad: 'x'.repeat(450) };
  const store = fakeFirestore({ 'revealedAnswers/stu-1': big });
  const r = service({ store });
  await r.svc.handleReveal(revealReq('stu-1', { worksheetId: 'ws-new', questions: [{ qNumber: 1, questionText: Q7 }] }), {});
  assert.equal(r.last().status, 409);
  assert.equal(r.last().body.code, 'reveal_store_full');
  assert.equal(await r.svc.readEntry('stu-1', 'ws-new'), null);
});

test('review nit: an interrupted background job reports the revealed rows at their SENT index (final, never charged)', () => {
  const jobs = require('../grading/jobs.cjs');
  assert.equal(typeof jobs.presetRowsOf, 'function');
  const row = R.revealedRow({ qNumber: 7, marks: 3 }, { acceptsV2: true });
  const preset = jobs.presetRowsOf([{ index: 2, result: row }]);
  assert.deepEqual(Object.keys(preset), ['q2']);
  assert.equal(preset.q2.final, true);
  assert.equal(preset.q2.chargeable, false);
  assert.equal(JSON.parse(preset.q2.json).revealedAnswer, true);
});

