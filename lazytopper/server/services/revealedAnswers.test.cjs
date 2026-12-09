'use strict';
// REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer".
// Run: node --test server/services/revealedAnswers.test.cjs
process.env.GRADING_LOCATE_DISABLED = '1';
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const R = require('./revealedAnswers.cjs');
const { textHash } = require('./markPass.cjs');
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

test('partitionQuestions: a revealed question matches by its NUMBER or by its TEXT (renumbering does not get it marked)', () => {
  const entry = R.mergeEntry(null, 'ws-1', [{ q: 7, h: textHash(Q7) }], 1);
  const byNumber = R.partitionQuestions(entry, [{ qNumber: 7, questionText: 'anything' }, { qNumber: 8, questionText: Q8 }]);
  assert.deepEqual(byNumber.revealed.map((q) => q.qNumber), [7]);
  assert.deepEqual(byNumber.keep.map((q) => q.qNumber), [8]);
  const byText = R.partitionQuestions(entry, [{ qNumber: 12, questionText: `  ${Q7} ` }]);
  assert.deepEqual(byText.revealed.map((q) => q.qNumber), [12], 'the same text under another number is still refused');
  assert.deepEqual(R.partitionQuestions(null, [{ qNumber: 7 }]).revealed, [], 'nothing stored: nothing refused');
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
  assert.ok(entry.h.includes(textHash(Q7)) && entry.h.includes(textHash(Q8)));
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
