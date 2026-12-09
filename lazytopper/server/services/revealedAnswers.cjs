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
 * `ci:<code>:mark:<row>` id belongs to paper `ci:<code>`). Each revealed question is stored as a (number, text-hash) PAIR.
 * REVIEW B1: an Answer Checker paper can carry two DIFFERENT questions under the same printed number (detect keeps both), so
 * when the request carries text it matches by TEXT ONLY (any number — renumbering never gets it marked); the number alone
 * decides only when either side has no text.
 *
 * KILL SWITCH: REVEAL_ANSWER_DISABLED=1 — the route answers 409 `reveal_disabled` and the grade routes look nothing up (today's
 * behaviour). FAIL-OPEN on a store read error: a grade is never blocked because Firestore hiccuped (logged).
 */
const crypto = require('crypto');

/** The canonical question text (fullMockCustom.cjs canonicalQuestionText: NFC, whitespace runs collapsed, trimmed). */
function canonicalText(text) {
  return String(text == null ? '' : text).normalize('NFC').replace(/\s+/g, ' ').trim();
}
/** The short hash a reveal binds a question's TEXT to (renumbering never gets it marked). '' for no text. */
function textHash(text) {
  const t = canonicalText(text);
  return t ? crypto.createHash('sha256').update(t, 'utf8').digest('hex').slice(0, 16) : '';
}

const REVEAL_ANSWER_PATH = '/api/reveal-answer';
const REVEALED_ANSWERS_COLLECTION = 'revealedAnswers';
const DISABLED_ENV = 'REVEAL_ANSWER_DISABLED';
const MAX_BODY_BYTES = 256 * 1024;
const MAX_QUESTIONS_PER_CALL = 60;
const MAX_QUESTIONS_PER_PAPER = 200;
const MAX_PAPERS = 3000;
/** The store is ONE Firestore document per student (1 MiB limit): a write that would pass this is refused honestly. */
const MAX_DOC_BYTES = 900 * 1024;
/** A grade never waits longer than this for the store (then it grades as before — fail open, counted). */
const LOOKUP_TIMEOUT_MS = 1500;
const WARM = Symbol.for('lazytopper.revealedAnswers.warm');
const GRADE_PATHS = new Set(['/api/grade-worksheet', '/api/check-solution']);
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

/** The (number, text-hash) pairs of an entry — legacy entries (numbers and hashes kept apart) become number-only pairs plus
 *  text-only pairs. PURE. */
function pairsOf(entry) {
  if (!entry) return [];
  if (Array.isArray(entry.p)) return entry.p.filter((x) => Array.isArray(x) && Number.isInteger(x[0])).map((x) => [x[0], typeof x[1] === 'string' ? x[1] : '']);
  const nums = Array.isArray(entry.q) ? entry.q.filter((n) => Number.isInteger(n)) : [];
  const hashes = Array.isArray(entry.h) ? entry.h.filter((h) => typeof h === 'string' && h) : [];
  return [...nums.map((n) => [n, '']), ...hashes.map((h) => [0, h])];
}

/** The entry of one paper, merged with `items`. PURE. */
function mergeEntry(entry, paperKey, items, nowMs) {
  const pairs = pairsOf(entry);
  const key = (x) => `${x[0]}|${x[1]}`;
  const seen = new Set(pairs.map(key));
  for (const it of items) {
    const pair = [it.q, it.h || ''];
    if (!seen.has(key(pair))) {
      pairs.push(pair);
      seen.add(key(pair));
    }
  }
  const kept = pairs.slice(0, MAX_QUESTIONS_PER_PAPER);
  return {
    k: paperKey,
    p: kept,
    q: [...new Set(kept.map((x) => x[0]).filter((n) => n > 0))].sort((a, b) => a - b),
    at: nowMs,
  };
}

/**
 * Which of `questions` were revealed on this paper (entry = the stored one, or null). PURE. Returns { revealed, keep } — both in
 * the order given. REVIEW B1 — the rule:
 *   - the question's text hashes to a stored pair's hash (any number) -> revealed;
 *   - else, with text, the number counts ONLY through a stored pair that has NO text (it was revealed without one);
 *   - a question sent with no text matches any stored pair of its number.
 * So a second, different question printed with the same number is never refused for the first one's reveal.
 */
function partitionQuestions(entry, questions) {
  const list = Array.isArray(questions) ? questions : [];
  const pairs = pairsOf(entry);
  if (pairs.length === 0) return { revealed: [], keep: list.slice() };
  const hashes = new Set(pairs.map((x) => x[1]).filter(Boolean));
  const textless = new Set(pairs.filter((x) => !x[1]).map((x) => x[0]));
  const anyByNumber = new Set(pairs.map((x) => x[0]));
  const revealed = [];
  const keep = [];
  for (const q of list) {
    const n = Number(q && q.qNumber);
    const h = textHash(q && q.questionText);
    const hit = h ? hashes.has(h) || textless.has(n) : anyByNumber.has(n);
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

/**
 * `results` (the graded rows, in the order of the kept questions) with the revealed rows put back at their place in the request:
 * `mask[i]` is true where the i-th question SENT was revealed (revealed rows in that same order). Positional, so two questions
 * printed with the same number keep their own places (REVIEW B1). PURE.
 */
function mergeRevealedRows(results, revealedRows, mask) {
  const graded = Array.isArray(results) ? results : [];
  const rows = Array.isArray(revealedRows) ? revealedRows : [];
  if (rows.length === 0 || !Array.isArray(mask)) return graded;
  const out = [];
  let g = 0;
  let r = 0;
  for (const isRevealed of mask) {
    if (isRevealed && r < rows.length) out.push(rows[r++]);
    else if (!isRevealed && g < graded.length) out.push(graded[g++]);
  }
  while (g < graded.length) out.push(graded[g++]);
  while (r < rows.length) out.push(rows[r++]);
  return out;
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
  const telemetry = deps.telemetry && typeof deps.telemetry.increment === 'function' ? deps.telemetry : null;
  const emit = (event) => {
    try {
      if (telemetry) telemetry.increment(event);
    } catch { /* telemetry never fails a request */ }
  };
  const timeoutMs = Number(deps.lookupTimeoutMs) > 0 ? Number(deps.lookupTimeoutMs) : LOOKUP_TIMEOUT_MS;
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

  /** Every paper of one student (the one document), within the lookup budget. Throws on a read error or a timeout. */
  async function readPapers(uid) {
    const store = db();
    if (!store || !uid) return {};
    let timer = null;
    const timeout = new Promise((_, reject) => {
      // Not unref'd: it is always cleared below, and it must fire even when nothing else keeps the process awake.
      timer = setTimeout(() => reject(new Error('reveal lookup timed out')), timeoutMs);
    });
    try {
      const snap = await Promise.race([store.collection(REVEALED_ANSWERS_COLLECTION).doc(uid).get(), timeout]);
      return snap && snap.exists ? (snap.data() || {}).papers || {} : {};
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /** REVIEW nit — the read STARTED EARLY (index.cjs, beside fairUse.warmTier): one document per student, so it needs no body. */
  function warm(req, uid, reqPath) {
    try {
      if (isDisabled(env) || !req || typeof req !== 'object' || !uid || !GRADE_PATHS.has(reqPath) || req[WARM]) return;
      const promise = readPapers(uid);
      promise.catch(() => undefined); // read later; an unread rejection is never an unhandled one
      Object.defineProperty(req, WARM, { value: { uid, promise }, configurable: true });
    } catch { /* a warm-up never fails a request */ }
  }

  function papersFor(req, uid) {
    const w = req && typeof req === 'object' ? req[WARM] : null;
    return w && w.uid === uid ? w.promise : readPapers(uid);
  }

  /** The stored entry of one paper for one student, or null (none, no store). Throws on a read error or a timeout. */
  async function readEntry(uid, paperKey, req = null) {
    if (!uid || !paperKey) return null;
    const papers = await papersFor(req, uid);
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
        // REVIEW nit — byte-aware: the whole document stays well inside Firestore's 1 MiB.
        if (Buffer.byteLength(JSON.stringify({ ...papers, [field]: saved }), 'utf8') > MAX_DOC_BYTES) {
          full = true;
          saved = null;
          return;
        }
        tx.set(ref, { papers: { [field]: saved }, updatedAt: nowMs }, { merge: true });
      });
      if (full) {
        emit('reveal_answer.store_full');
        return sendJson(res, 409, { ok: false, code: 'reveal_store_full', error: "We couldn't save that — your account has too many saved answers. Please write to support and we'll sort it out." });
      }
      emit('reveal_answer.recorded');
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
      const entry = await readEntry(uid, paperKey, req);
      if (!entry) return null;
      const split = partitionQuestions(entry, questions);
      if (split.revealed.length > 0) emit('reveal_answer.refused_questions');
      return split.revealed.length > 0 ? split : null;
    } catch (e) {
      emit('reveal_answer.lookup_failopen');
      console.warn('[reveal-answer] lookup failed; grading as before', e && e.message ? e.message : e);
      return null;
    }
  }

  /** REVIEW nit — fair use counts only what will be graded: how many of a grade body's questions are revealed. Never throws. */
  async function countRevealed(req, body) {
    try {
      if (!body || typeof body !== 'object' || !Array.isArray(body.questions)) return 0;
      const qs = body.questions.map((q) => ({ qNumber: Number(q && q.qNumber) || 0, questionText: String((q && q.questionText) || '') }));
      const split = await partitionForGrade(req, body.worksheetId, qs);
      return split ? split.revealed.length : 0;
    } catch {
      return 0;
    }
  }

  return { handleReveal, partitionForGrade, readEntry, warm, countRevealed };
}

module.exports = {
  REVEAL_ANSWER_PATH,
  REVEALED_ANSWERS_COLLECTION,
  DISABLED_ENV,
  VERIFIED_UID,
  REVEALED_NOTE,
  MAX_BODY_BYTES,
  isDisabled,
  canonicalText,
  textHash,
  pairsOf,
  MAX_DOC_BYTES,
  LOOKUP_TIMEOUT_MS,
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
