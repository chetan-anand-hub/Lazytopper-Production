'use strict';
/**
 * REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41 IST) — "I didn't answer this — show the answer".
 *
 * On a multi-question paper (Worksheet, Chapter Test, Full Mock incl. Test Series papers, Quick Practice, the Answer Checker's
 * whole-paper check) a question whose answer was never marked (not found on the pages / could not be read / not marked yet) can
 * be given up by the student: it becomes "Not attempted · 0" (final) and its model answer is shown. From then on the SERVER
 * refuses to mark that question of that paper — on a re-upload of the whole paper and on a "Mark it on your photo" — so a
 * student cannot see the answer and then upload a copy of it.
 *
 * THIS MODULE:
 *   - POST /api/reveal-answer — a VERIFIED student records which questions of which paper they revealed (never a paid call:
 *     no model, no allowance, no fair use; the route is outside every paid path in index.cjs);
 *   - partitionForGrade — the grade routes ask which of a request's questions were revealed for this paper;
 *   - revealedRow — the "Not attempted · 0" row the grade route returns in place of a revealed question (charged nothing:
 *     `_reason: 'revealed'` is not chargeable, see grading/charge.cjs, and it is not "unreadable" either).
 *
 * STORE: `revealedAnswers/{uid}` (server-only; firestore.rules does not name it, so browsers hit the deny-all catch-all), ONE
 * document per student, field `papers` = { <hash of paperKey>: { k: paperKey, q: [question numbers], h: [question-text hashes],
 * at: ms } }. Erased with the account and included in the export (studentDataMap.ts "revealedAnswers").
 *
 * IDENTITY. A paper is its `worksheetId` (the SAME id every grade of that paper sends; an Answer Checker mark's
 * `ci:<code>:mark:<row>` id belongs to paper `ci:<code>`). A question matches a revealed one by its NUMBER on that paper or by
 * its TEXT (sha256 of the trimmed text, the markPass.cjs hash), so renumbering a question does not get it marked.
 *
 * KILL SWITCH: REVEAL_ANSWER_DISABLED=1 — the route answers 409 `reveal_disabled` and the grade routes look nothing up (today's
 * behaviour). FAIL-OPEN on a store read error: a grade is never blocked because Firestore hiccuped (logged).
 */
const crypto = require('crypto');
const { textHash } = require('./markPass.cjs');

const REVEAL_ANSWER_PATH = '/api/reveal-answer';
const REVEALED_ANSWERS_COLLECTION = 'revealedAnswers';
const DISABLED_ENV = 'REVEAL_ANSWER_DISABLED';
const MAX_BODY_BYTES = 256 * 1024;
const MAX_QUESTIONS_PER_CALL = 60;
const MAX_QUESTIONS_PER_PAPER = 200;
const MAX_PAPERS = 3000;
const PAPER_KEY_RE = /^[A-Za-z0-9][A-Za-z0-9:_.-]{0,159}$/;
const MAX_CALLS_PER_WINDOW = 60;
const CALL_WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED_UIDS = 10000;
/** The verified uid index.cjs leaves on a POST after its edge verification (non-enumerable). */
const VERIFIED_UID = '__ltVerifiedUid';

/** The teacher note on a revealed row (the client mirrors it: src/lib/revealAnswer.ts REVEALED_NOTE). */
const REVEALED_NOTE = 'Not attempted · 0 — you chose to see the answer, so this question is not marked.';

function isDisabled(env = process.env) {
  return /^(1|true|yes|on)$/i.test(String((env && env[DISABLED_ENV]) || '').trim());
}

/** The paper a worksheetId belongs to: an Answer Checker mark's `:mark:<row>` suffix is dropped. '' when not a paper id. */
function paperKeyOf(worksheetId) {
  const id = String(worksheetId || '').trim().replace(/:mark:\d{1,3}$/, '');
  return PAPER_KEY_RE.test(id) ? id : '';
}

function paperField(paperKey) {
  return crypto.createHash('sha256').update(paperKey, 'utf8').digest('hex').slice(0, 24);
}

/** `{ q, h }` of one question the caller names; null when it is not a question. */
function cleanQuestion(x) {
  const n = Number(x && x.qNumber);
  if (!Number.isInteger(n) || n <= 0 || n >= 1000) return null;
  const text = String((x && x.questionText) || '').trim();
  return { q: n, h: text ? textHash(text) : '' };
}

/** Validate the route body. PURE. */
function validateBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'body must be an object' };
  const paperKey = paperKeyOf(body.worksheetId);
  if (!paperKey) return { ok: false, error: 'unknown paper' };
  const list = Array.isArray(body.questions) ? body.questions : [];
  if (list.length === 0 || list.length > MAX_QUESTIONS_PER_CALL) return { ok: false, error: 'questions must name 1 to 60 questions' };
  const items = [];
  for (const x of list) {
    const c = cleanQuestion(x);
    if (!c) return { ok: false, error: 'bad question number' };
    if (!items.some((i) => i.q === c.q)) items.push(c);
  }
  return { ok: true, paperKey, items };
}

/** The entry of one paper, merged with `items`. PURE. */
function mergeEntry(entry, paperKey, items, nowMs) {
  const q = new Set(Array.isArray(entry && entry.q) ? entry.q.filter((n) => Number.isInteger(n)) : []);
  const h = new Set(Array.isArray(entry && entry.h) ? entry.h.filter((s) => typeof s === 'string' && s) : []);
  for (const it of items) {
    q.add(it.q);
    if (it.h) h.add(it.h);
  }
  return {
    k: paperKey,
    q: [...q].sort((a, b) => a - b).slice(0, MAX_QUESTIONS_PER_PAPER),
    h: [...h].slice(0, MAX_QUESTIONS_PER_PAPER),
    at: nowMs,
  };
}

/**
 * Which of `questions` were revealed on this paper (entry = the stored one, or null). A question matches by its number or by
 * its text. PURE. Returns { revealed, keep } — both in the order given.
 */
function partitionQuestions(entry, questions) {
  const list = Array.isArray(questions) ? questions : [];
  if (!entry) return { revealed: [], keep: list.slice() };
  const nums = new Set(Array.isArray(entry.q) ? entry.q : []);
  const hashes = new Set(Array.isArray(entry.h) ? entry.h : []);
  const revealed = [];
  const keep = [];
  for (const q of list) {
    const n = Number(q && q.qNumber);
    const text = String((q && q.questionText) || '').trim();
    const hit = nums.has(n) || (text !== '' && hashes.has(textHash(text)));
    (hit ? revealed : keep).push(q);
  }
  return { revealed, keep };
}

/** The "Not attempted · 0" row a revealed question gets in a grade reply (charged nothing, never a mistake). */
function revealedRow(q, { acceptsV2 = false } = {}) {
  const totalMarks = Number(q && q.marks) > 0 ? Number(q.marks) : 0;
  const out = {
    qNumber: Number(q && q.qNumber) || 0,
    couldNotRead: false,
    ok: true,
    totalMarks,
    marksAwarded: 0,
    percentage: 0,
    annotatedSteps: [],
    mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, departure: 0 },
    teacherNote: REVEALED_NOTE,
    questionDepartureError: false,
    revealedAnswer: true,
  };
  // Every reader of the row (v2 or legacy client) counts it as not attempted from its marks-lost buckets.
  out.marksLostByType = { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: totalMarks, untyped: 0 };
  if (acceptsV2) Object.assign(out, { answerMismatch: null, departureKind: null, rubric: null, notGraded: null });
  // Final and in the paper's total (buildWorksheetBody counts `_graded`), never charged (charge.cjs keys on `_reason`).
  Object.defineProperty(out, '_graded', { value: true });
  Object.defineProperty(out, '_reason', { value: 'revealed' });
  return out;
}

/** `results` with the revealed rows put back in the order of the request's questions. PURE. */
function mergeRevealedRows(results, revealedRows, order) {
  const all = [...(Array.isArray(results) ? results : []), ...(Array.isArray(revealedRows) ? revealedRows : [])];
  if (!Array.isArray(revealedRows) || revealedRows.length === 0) return Array.isArray(results) ? results : [];
  const rank = new Map((Array.isArray(order) ? order : []).map((n, i) => [n, i]));
  return all
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      const ra = rank.has(a.r.qNumber) ? rank.get(a.r.qNumber) : Number.MAX_SAFE_INTEGER;
      const rb = rank.has(b.r.qNumber) ? rank.get(b.r.qNumber) : Number.MAX_SAFE_INTEGER;
      return ra - rb || a.i - b.i;
    })
    .map((x) => x.r);
}

/** The honest refusal sentence for a grade whose every question was revealed. PURE. */
function refusalMessage(qNumbers) {
  const qs = (qNumbers || []).map((n) => `Q${n}`).join(', ');
  return (qNumbers || []).length === 1
    ? `You chose to see the answer to ${qs}, so it can't be marked now — it stays Not attempted · 0.`
    : `You chose to see the answers to ${qs}, so they can't be marked now — they stay Not attempted · 0.`;
}

function readBoundedJson(req, maxBytes) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => {
      if (!done) {
        done = true;
        resolve(v);
      }
    };
    const declared = Number(req.headers && req.headers['content-length']);
    if (Number.isFinite(declared) && declared > maxBytes) return finish({ tooLarge: true });
    const chunks = [];
    let bytes = 0;
    req.on('data', (chunk) => {
      if (done) return;
      bytes += chunk.length;
      if (bytes > maxBytes) return finish({ tooLarge: true });
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on('end', () => {
      if (done) return;
      try {
        finish({ body: JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null') });
      } catch {
        finish({ invalid: true });
      }
    });
    req.on('error', () => finish({ invalid: true }));
  });
}

function createRevealedAnswers(deps = {}) {
  const { sendJson } = deps;
  // index.cjs builds the verifier after this service, so it may be handed over as a getter.
  const callerOf = () => (typeof deps.verifiedCaller === 'function' ? deps.verifiedCaller() : deps.verifiedCaller) || null;
  const env = deps.env || process.env;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const db = () => (typeof deps.adminFirestore === 'function' ? deps.adminFirestore() : deps.adminFirestore) || null;
  const callsByUid = new Map();

  function overCap(uid, nowMs) {
    let entry = callsByUid.get(uid);
    if (!entry || nowMs - entry.start >= CALL_WINDOW_MS) {
      if (!entry && callsByUid.size >= MAX_TRACKED_UIDS) callsByUid.clear();
      entry = { start: nowMs, count: 0 };
      callsByUid.set(uid, entry);
    }
    entry.count += 1;
    return entry.count > MAX_CALLS_PER_WINDOW;
  }

  /** The stored entry of one paper for one student, or null (none, no store). Throws on a read error. */
  async function readEntry(uid, paperKey) {
    const store = db();
    if (!store || !uid || !paperKey) return null;
    const snap = await store.collection(REVEALED_ANSWERS_COLLECTION).doc(uid).get();
    const papers = snap && snap.exists ? (snap.data() || {}).papers || {} : {};
    const entry = papers[paperField(paperKey)];
    return entry && entry.k === paperKey ? entry : null;
  }

  /** POST /api/reveal-answer — record a verified student's reveal. Never a paid call. */
  async function handleReveal(req, res) {
    try {
      if (isDisabled(env)) return sendJson(res, 409, { ok: false, code: 'reveal_disabled', error: 'Showing answers is switched off right now.' });
      const store = db();
      const verifiedCaller = callerOf();
      if (!verifiedCaller || !store) return sendJson(res, 503, { ok: false, error: "We couldn't save that right now — please try again." });
      const verification = await verifiedCaller.resolveVerifiedCaller(req);
      const uid = verification && typeof verification.uid === 'string' ? verification.uid.trim() : '';
      if (!uid) return sendJson(res, 401, { ok: false, code: 'reauth_required', error: 'Please sign in again.' });
      const nowMs = now();
      if (overCap(uid, nowMs)) return sendJson(res, 429, { ok: false, error: 'Too many requests — please wait a minute.' });
      const read = await readBoundedJson(req, MAX_BODY_BYTES);
      if (read.tooLarge) return sendJson(res, 413, { ok: false, error: 'body too large' });
      if (read.invalid) return sendJson(res, 400, { ok: false, error: 'invalid JSON' });
      const checked = validateBody(read.body);
      if (!checked.ok) return sendJson(res, 400, { ok: false, error: checked.error });

      const ref = store.collection(REVEALED_ANSWERS_COLLECTION).doc(uid);
      const field = paperField(checked.paperKey);
      let saved = null;
      let full = false;
      await store.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const papers = snap.exists ? (snap.data() || {}).papers || {} : {};
        if (!papers[field] && Object.keys(papers).length >= MAX_PAPERS) {
          full = true;
          return;
        }
        saved = mergeEntry(papers[field] && papers[field].k === checked.paperKey ? papers[field] : null, checked.paperKey, checked.items, nowMs);
        tx.set(ref, { papers: { [field]: saved }, updatedAt: nowMs }, { merge: true });
      });
      if (full) return sendJson(res, 409, { ok: false, code: 'reveal_store_full', error: "We couldn't save that — please contact support." });
      return sendJson(res, 200, { ok: true, worksheetId: checked.paperKey, revealed: saved ? saved.q : checked.items.map((i) => i.q) });
    } catch (e) {
      console.warn('[reveal-answer] not recorded', e && e.message ? e.message : e);
      return sendJson(res, 500, { ok: false, error: "We couldn't save that right now — please try again." });
    }
  }

  /**
   * The grade routes: which of `questions` this verified student revealed on `worksheetId`. Null when nothing applies (switch
   * off, no verified uid, not a paper id, no store, nothing revealed) or the store could not be read (FAIL-OPEN, logged).
   */
  async function partitionForGrade(req, worksheetId, questions) {
    try {
      if (isDisabled(env)) return null;
      const uid = req && typeof req[VERIFIED_UID] === 'string' ? req[VERIFIED_UID] : '';
      const paperKey = paperKeyOf(worksheetId);
      if (!uid || !paperKey) return null;
      const entry = await readEntry(uid, paperKey);
      if (!entry) return null;
      const split = partitionQuestions(entry, questions);
      return split.revealed.length > 0 ? split : null;
    } catch (e) {
      console.warn('[reveal-answer] lookup failed; grading as before', e && e.message ? e.message : e);
      return null;
    }
  }

  return { handleReveal, partitionForGrade, readEntry };
}

module.exports = {
  REVEAL_ANSWER_PATH,
  REVEALED_ANSWERS_COLLECTION,
  DISABLED_ENV,
  VERIFIED_UID,
  REVEALED_NOTE,
  MAX_BODY_BYTES,
  isDisabled,
  paperKeyOf,
  paperField,
  validateBody,
  mergeEntry,
  partitionQuestions,
  revealedRow,
  mergeRevealedRows,
  refusalMessage,
  createRevealedAnswers,
};
