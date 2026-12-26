'use strict';
/**
 * markingReports - CHECKS-POLICY-1 (owner ruling 4, 12 Dec 2026): "Report a marking issue" on the scorecard / graded sheet of a Test
 * Series or Board Pass paper, and the owner's answer.
 *
 *   POST /api/marking-reports            (signed in)  { worksheetId, kind, paperCode?, questions: [qNumber...], reason, rows? }
 *   GET  /api/marking-reports/mine       (signed in)  -> { ok, items: [...] }   the student's own reports and the owner's replies
 *   GET  /api/admin/marking-reports      (admin)      -> { ok, items: [...] }   open first, then the latest answered
 *   POST /api/admin/marking-reports/resolve (admin)   { id, action: 'free_remark' | 'no_change', reply }
 *
 * WHERE IT LIVES. markingReports/{reportId} - ONE root collection, FIELD-KEYED (a `uid` field) so the DPDP erasure / export walkers
 * reach it with where('uid','==',uid) (STUDENT_DATA_MAP). The open report ids sit on packEntitlements/{uid}.markingReportsOpen
 * (an array, at most OPEN_CAP) so the cap is decided inside ONE transaction - two parallel reports cannot pass it. Admin SDK only;
 * no firestore.rules change (deny-all catch-all for browsers).
 *
 * ★★ THE SERVER DECIDES THE PAPER. The per-paper key a "free re-mark" adds a check to is derived here from the worksheet id and the
 *    student's own entitlement (testSeriesChecks.paperCheckState) when the report is made, never taken from the body. A report on a
 *    paper the rules do not count (a v1 Board Pass, which has no per-paper limit) is still recorded and answered; "free re-mark"
 *    then grants nothing (nothing is limited) and says so.
 * ★★ RESOLVE IS ONCE. The resolve transaction reads the report; only an OPEN report changes. "free_remark" adds ONE extra check on
 *    that paper (testSeriesExtraChecks, the same field a paid re-check uses) in the SAME transaction; a second resolve is a no-op.
 * ★ The `rows` snapshot (marks and teacher notes of the reported questions, as the student's page showed them) is for the owner's
 *    review only; it decides nothing. No email / WhatsApp is sent here.
 * Kill switch: MARKING_REPORTS_DISABLED=1 -> the student routes answer 404 (the admin list still reads).
 */
const { scrubChallenge } = require('./keyTrust.cjs');
const { EXTRA_FIELD, isClass12Paper } = require('./checksPolicy.cjs');
const stagingMode = require('./stagingMode.cjs');

/* ── Owner notification (owner request 12 Dec 2026, 22:45 IST: "I must get the notification") ─────────────────────────
 * One Telegram message per NEW report, through the existing alert bot (aiBillingAlert.createTelegramSender:
 * TELEGRAM_ALERT_BOT_TOKEN + TELEGRAM_ALERT_CHAT_ID, already set in production). FIRE AND FORGET: sent after the report is
 * stored, never awaited by the request, 4 s timeout, every failure caught and logged (code only - never the token or URL).
 * PLAIN TEXT (no parse_mode): Telegram applies no markup to plain text, so nothing needs escaping; control characters are
 * stripped and the reason is cut to 200 characters. Not sent when MARKING_REPORTS_DISABLED=1, never on staging (LT_STAGING). */
const NOTIFY_TIMEOUT_MS = 4000;
const NOTIFY_REASON_MAX = 200;
const ADMIN_REPORTS_URL = 'https://www.lazytopper.com/admin/students#marking-reports';

/** "rahul@gmail.com" -> "r***@gmail.com"; anything else -> null. PURE. */
function maskEmail(email) {
  const m = /^([^@\s]+)@([^@\s]+)$/.exec(typeof email === 'string' ? email.trim() : '');
  return m ? `${m[1].charAt(0)}***@${m[2]}` : null;
}
/** The first word of a display name, or null. PURE. */
function firstNameOf(displayName) {
  const w = typeof displayName === 'string' ? displayName.trim().split(/\s+/)[0] : '';
  return w ? w.slice(0, 40) : null;
}
const plain = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/**
 * Review N10: the paper's title derived on the SERVER from its paper key + worksheet id (never the student's text), or null when
 * the paper has no key the server can name (e.g. a Board Pass student's own random mock). PURE.
 *   TS-FM-M3 -> "Maths Full-Length Test 3" · TS-CT-S07-2 (ct-ts1p2-how-do-organisms-reproduce--) -> "Science Chapter Test: How Do
 *   Organisms Reproduce (paper 2)" · TS-FS-M-LA-1 -> "Maths Focus Set LA 1" · TS-CU-M-… -> "Maths chosen-chapters paper".
 */
const SUBJECTS = { M: 'Maths', S: 'Science' };
const C12_PRODUCTS = { S: 'Mathematics (041)', A: 'Applied Mathematics (241)', C: 'Chemistry (043)', P: 'Physics (042)', B: 'Biology (044)' }; // CHEM-PRODUCT-1: + C; PHYS-PRODUCT-1: + P; BIO-PRODUCT-1: + B
const SMALL = new Set(['and', 'of', 'its', 'to', 'do', 'the', 'in']);
const titleCase = (slug) => String(slug || '').split('-').filter(Boolean).map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
function serverPaperTitle(paperKey, worksheetId) {
  const key = typeof paperKey === 'string' ? paperKey.replace(/^BP\|/, '') : '';
  const ws = typeof worksheetId === 'string' ? worksheetId : '';
  let m = /^TS-FM-([MS])(\d{1,2})$/.exec(key);
  if (m) return `${SUBJECTS[m[1]]} Full-Length Test ${Number(m[2])}`;
  m = /^TS-CT-([MS])\d{2}(?:-(\d))?$/.exec(key);
  if (m) {
    const w = /^ct-ts1(?:p\d)?-([a-z0-9-]+?)--/.exec(ws);
    const k = m[2] ? Number(m[2]) : 1;
    return `${SUBJECTS[m[1]]} Chapter Test${w ? `: ${titleCase(w[1])}` : ''}${k > 1 ? ` (paper ${k})` : ''}`;
  }
  m = /^TS-FS-([MS])-([A-Z]{2})-(\d+)$/.exec(key);
  if (m) return `${SUBJECTS[m[1]]} Focus Set ${m[2]} ${Number(m[3])}`;
  m = /^TS-CU-([MS])-/.exec(key);
  if (m) return `${SUBJECTS[m[1]]} chosen-chapters paper`;
  // C12-CHECKS-2: a Class 12 Test Series paper (TS12S = Mathematics 041, TS12A = Applied Mathematics 241), named from its key alone.
  m = /^TS12([SACPB])-(FM|CT)-(\d{1,2})$/.exec(key); // PHYS-PRODUCT-1: + P
  if (m) return `Class 12 ${C12_PRODUCTS[m[1]]} ${m[2] === 'FM' ? 'Full-Length Paper' : 'Chapter Test'} ${Number(m[3])}`;
  return null;
}

/** PURE. The owner's Telegram message for one report (plain text). */
function buildReportMessage({ student = {}, report = {} } = {}) {
  const who = [firstNameOf(student.displayName), maskEmail(student.email)].filter(Boolean).join(' · ') || 'a student';
  const product = report.product === 'board_pass' ? 'Board Pass' : report.product === 'test_series' ? 'Test Series' : null;
  const kind = report.kind === 'full-mock' ? 'Full Mock' : 'Chapter Test';
  // N10: a student-sent title (no server key to name the paper) is marked as theirs; it was scrubbed like the reason when stored.
  const title = plain(report.paperTitle, 80) + (report.paperTitle && report.paperTitleSource === 'student' ? ' (title as sent by the student)' : '');
  const code = plain(report.paperCode || report.worksheetId, 60);
  const paper = `${title ? `${title} · ` : ''}${code} (${[product, kind].filter(Boolean).join(' ')})`;
  const rows = Array.isArray(report.rows) ? report.rows : [];
  const qs = (Array.isArray(report.questions) ? report.questions : []).map((q) => {
    const r = rows.find((x) => x && x.q === q);
    return r && r.awarded !== null && r.awarded !== undefined && r.total !== null && r.total !== undefined ? `Q${q} (${r.awarded}/${r.total})` : `Q${q}`;
  });
  let reason = plain(report.reason, 10000);
  if (reason.length > NOTIFY_REASON_MAX) reason = `${reason.slice(0, NOTIFY_REASON_MAX - 1)}…`;
  return ['🚩 Marking report', `Student: ${who}`, `Paper: ${paper}`, `Questions: ${qs.join(', ')}`, `Reason: ${reason}`, ADMIN_REPORTS_URL].join('\n');
}

// Held in objects (the studentDataMap drift guard reads `.collection(UPPER_CONST)` as a TOP-LEVEL collection name).
const COLLECTIONS = Object.freeze({ markingReports: 'markingReports', packEntitlements: 'packEntitlements', subscriptions: 'subscriptions', gradingResults: 'gradingResults', sessionRecords: 'sessionRecords' });
const SEGMENTS = Object.freeze({ attempts: 'attempts', perQuestion: 'perQuestion' });
/** Review N7: how many OPEN reports get their stored marks read per admin list (bounded reads). */
const STORED_READ_CAP = 30;
const OPEN_FIELD = 'markingReportsOpen';
const OPEN_CAP = 3;
const MAX_QUESTIONS = 10;
const REASON_MIN = 3;
const NOTE_MAX = 240;
const REPLY_MAX = 300;
const MINE_CAP = 20;
const ADMIN_READ_CAP = 300;
const WORKSHEET_ID = /^(fm|ct)-[a-z0-9-]{2,118}$/;
const PAPER_CODE = /^[A-Za-z0-9 .\-–]{1,40}$/;
const NO_STORE = Object.freeze({ 'Cache-Control': 'no-store' });

const PATHS = Object.freeze({
  create: '/api/marking-reports',
  mine: '/api/marking-reports/mine',
  adminList: '/api/admin/marking-reports',
  adminResolve: '/api/admin/marking-reports/resolve',
});

function disabled(env = process.env) {
  return /^(1|true|on|yes)$/i.test(String((env && env.MARKING_REPORTS_DISABLED) || '').trim());
}

const msOf = (v) => (v instanceof Date ? v.getTime() : v && typeof v.toMillis === 'function' ? v.toMillis() : typeof v === 'number' ? v : null);
const docId = (v) => (typeof v === 'string' && v.trim() && !v.includes('/') ? v.trim() : '');
const oneLine = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** Validate a student's report body. PURE. -> { ok: true, value } | { ok: false, error } */
function validateReport(body) {
  const b = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const worksheetId = typeof b.worksheetId === 'string' ? b.worksheetId.trim() : '';
  if (!WORKSHEET_ID.test(worksheetId)) return { ok: false, error: 'Provide the paper this report is about.' };
  const kind = worksheetId.startsWith('fm-') ? 'full-mock' : 'chapter-test';
  const qs = Array.isArray(b.questions) ? b.questions : [];
  const questions = [...new Set(qs.filter((n) => Number.isInteger(n) && n >= 1 && n <= 99))].sort((x, y) => x - y);
  if (questions.length === 0 || questions.length > MAX_QUESTIONS || questions.length !== qs.length) {
    return { ok: false, error: `Pick between 1 and ${MAX_QUESTIONS} questions.` };
  }
  const reason = scrubChallenge(b.reason);
  if (reason.length < REASON_MIN) return { ok: false, error: 'Write a short reason (a few words is enough).' };
  const paperCode = typeof b.paperCode === 'string' && PAPER_CODE.test(b.paperCode.trim()) ? b.paperCode.trim() : null;
  // The paper's title as the student's page shows it ("Maths Full-Length Test 1"); display only (the owner's message + the card).
  // Review N10: scrubbed EXACTLY like the reason (scrubChallenge: emails / long numbers removed, control characters collapsed).
  const paperTitle = typeof b.paperTitle === 'string' ? scrubChallenge(b.paperTitle).slice(0, 80) || null : null;
  const rows = (Array.isArray(b.rows) ? b.rows : [])
    .filter((r) => r && typeof r === 'object' && Number.isInteger(r.q) && questions.includes(r.q))
    .slice(0, MAX_QUESTIONS)
    .map((r) => ({
      q: r.q,
      awarded: Number.isFinite(Number(r.awarded)) ? Math.max(0, Math.min(99, Number(r.awarded))) : null,
      total: Number.isFinite(Number(r.total)) ? Math.max(0, Math.min(99, Number(r.total))) : null,
      note: scrubChallenge(oneLine(r.note, NOTE_MAX)).slice(0, NOTE_MAX),
    }));
  return { ok: true, value: { worksheetId, kind, questions, reason, paperCode, paperTitle, rows } };
}

/** The stored rows { q, awarded, total, note } of `questions` from a grade response body (object or JSON string). PURE. */
function rowsFromResponse(body, questions) {
  let parsed = body;
  if (typeof body === 'string') {
    try {
      parsed = JSON.parse(body);
    } catch {
      return null;
    }
  }
  const results = parsed && Array.isArray(parsed.results) ? parsed.results : null;
  if (!results) return null;
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  return questions.map((q) => {
    const r = results.find((x) => x && x.qNumber === q);
    if (!r) return { q, awarded: null, total: null, note: 'not in the stored result' };
    const unread = r.couldNotRead === true || !!r.notGraded;
    return { q, awarded: unread ? null : num(r.marksAwarded), total: num(r.totalMarks), note: oneLine(unread ? r.note || 'not marked (could not read / not received)' : r.teacherNote || '', NOTE_MAX) };
  });
}

/** The student-facing view of one report. PURE. */
function mineView(id, v) {
  return {
    id,
    worksheetId: v.worksheetId,
    paperCode: v.paperCode || null,
    questions: Array.isArray(v.questions) ? v.questions : [],
    status: v.status === 'resolved' ? 'resolved' : 'open',
    resolution: v.resolution === 'free_remark' || v.resolution === 'no_change' ? v.resolution : null,
    reply: typeof v.reply === 'string' ? v.reply : null,
    createdAtMs: msOf(v.createdAt),
    resolvedAtMs: msOf(v.resolvedAt),
  };
}

/**
 * @param deps { sendJson, sendJsonWithHeaders?, readJson, adminFirestore, verifiedCaller, requireAdmin, paperCheckState,
 *               isPremium: async (uid) => boolean, firebaseAdmin?, now?, env?, telemetry? }
 */
function createMarkingReports(deps = {}) {
  const { sendJson, sendJsonWithHeaders, readJson, adminFirestore, verifiedCaller, requireAdmin, paperCheckState, isPremium, firebaseAdmin = null, telemetry = null, env = process.env } = deps;
  /** The Telegram sender (test seam); default: the existing alert bot, 4 s timeout. Resolves { ok, code }; never rejects. */
  const sendTelegram = typeof deps.sendTelegram === 'function'
    ? deps.sendTelegram
    : require('./aiBillingAlert.cjs').createTelegramSender({ env, timeoutMs: NOTIFY_TIMEOUT_MS });
  const logger = deps.logger || console;
  const now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  const send = (res, status, body) =>
    typeof sendJsonWithHeaders === 'function' ? sendJsonWithHeaders(res, status, body, NO_STORE) : sendJson(res, status, body);
  const emit = (e) => {
    try {
      if (telemetry && typeof telemetry.increment === 'function') telemetry.increment(e);
    } catch {
      /* telemetry never blocks */
    }
  };
  const store = () => (adminFirestore && typeof adminFirestore.collection === 'function' ? adminFirestore : null);

  async function callerUid(req) {
    if (!verifiedCaller || typeof verifiedCaller.resolveVerifiedCaller !== 'function') return '';
    try {
      const v = await verifiedCaller.resolveVerifiedCaller(req);
      return v && typeof v.uid === 'string' ? v.uid.trim() : '';
    } catch {
      return '';
    }
  }

  /** POST /api/marking-reports */
  async function create(req, res) {
    if (disabled(env)) return send(res, 404, { error: 'Not Found' });
    const db = store();
    if (!db || typeof db.runTransaction !== 'function') return send(res, 503, { ok: false, error: "We couldn't send that right now - please try again." });
    const uid = docId(await callerUid(req));
    if (!uid) return send(res, 401, { ok: false, code: 'reauth_required', error: 'Please sign in again.' });
    let body;
    try {
      body = await readJson(req);
    } catch {
      return send(res, 400, { ok: false, error: 'invalid JSON' });
    }
    const checked = validateReport(body);
    if (!checked.ok) return send(res, 400, { ok: false, error: checked.error });
    const r = checked.value;
    // Only a Test Series / Board Pass paper this student may have checked: a Board Pass holder (any full paper / chapter test), or
    // the paper the Test Series rules count for them (owned series paper, their free test). The key is the SERVER's.
    let premium = false;
    let state = null;
    try {
      premium = typeof isPremium === 'function' ? (await isPremium(uid)) === true : false;
      state = typeof paperCheckState === 'function' ? await paperCheckState(uid, r.worksheetId, premium) : null;
    } catch {
      state = null;
    }
    // C12-CHECKS-2: the Board Pass never covers a Class 12 paper, so a Class 12 report needs the paper's own Class 12 state (an owned
    // Class 12 series paper or the student's Class 12 free test), whatever the caller's tier.
    const c12 = isClass12Paper(r.worksheetId) || !!(state && isClass12Paper(state.key));
    if ((c12 || !premium) && !state) {
      emit('marking_reports.refused.not_entitled');
      return send(res, 403, { ok: false, error: 'Reports are for Test Series and Board Pass papers.' });
    }
    // Review N10: the title the server can derive from the paper key wins; the student's (scrubbed) text is only a labelled fallback.
    const derived = serverPaperTitle(state ? state.key : null, r.worksheetId);
    const titleOf = derived ? { title: derived, source: 'server' } : r.paperTitle ? { title: r.paperTitle, source: 'student' } : { title: null, source: null };
    const nowMs = now();
    const id = `${uid}_${nowMs.toString(36)}_${require('node:crypto').randomBytes(3).toString('hex')}`;
    const userRef = db.collection(COLLECTIONS.packEntitlements).doc(uid);
    const reportRef = db.collection(COLLECTIONS.markingReports).doc(id);
    let outcome;
    try {
      outcome = await db.runTransaction(async (tx) => {
        const snap = await tx.get(userRef);
        const data = snap && snap.exists ? snap.data() || {} : {};
        const open = Array.isArray(data[OPEN_FIELD]) ? data[OPEN_FIELD].filter((x) => typeof x === 'string') : [];
        if (open.length >= OPEN_CAP) return { capped: true };
        tx.set(reportRef, {
          uid,
          worksheetId: r.worksheetId,
          kind: r.kind,
          paperCode: r.paperCode,
          paperTitle: titleOf.title,
          paperTitleSource: titleOf.source,
          paperKey: state ? state.key : null,
          product: state ? state.product : premium && !c12 ? 'board_pass' : null,
          questions: r.questions,
          reason: r.reason,
          rows: r.rows,
          status: 'open',
          createdAt: new Date(nowMs),
        });
        tx.set(userRef, { [OPEN_FIELD]: [...open, id], updatedAt: new Date(nowMs) }, { merge: true });
        return { capped: false };
      });
    } catch (e) {
      console.error('[marking-reports] create failed:', e && e.message);
      return send(res, 500, { ok: false, error: "We couldn't send that right now - please try again." });
    }
    if (outcome.capped) {
      emit('marking_reports.refused.cap');
      return send(res, 429, { ok: false, code: 'too_many_open', error: `You have ${OPEN_CAP} reports waiting for an answer. We'll reply to those first.` });
    }
    emit('marking_reports.created');
    notifyOwner(uid, { ...r, paperTitle: titleOf.title, paperTitleSource: titleOf.source, product: state ? state.product : premium && !c12 ? 'board_pass' : null }); // fire and forget: never awaited
    return send(res, 200, { ok: true, id });
  }

  let lastNotify = null;
  /**
   * Fire-and-forget owner notification. Returns the promise (for tests); the request never awaits it, and it never rejects.
   * Suppressed under MARKING_REPORTS_DISABLED and on staging (LT_STAGING).
   */
  function notifyOwner(uid, report) {
    if (disabled(env)) return Promise.resolve({ ok: false, code: 'disabled' });
    if (stagingMode.suppressOutbound('marking report telegram', { env })) return Promise.resolve({ ok: false, code: 'staging_suppressed' });
    const fail = (code) => {
      emit('marking_reports.notify_failed');
      try {
        logger.error(`[marking-reports] owner notification not sent: ${code}`);
      } catch {
        /* logging never fails a request */
      }
      return { ok: false, code };
    };
    const run = (async () => {
      let student = {};
      try {
        if (firebaseAdmin && typeof firebaseAdmin.auth === 'function') {
          let timer;
          const u = await Promise.race([
            firebaseAdmin.auth().getUser(uid),
            new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('timeout')), NOTIFY_TIMEOUT_MS); }),
          ]).finally(() => clearTimeout(timer));
          student = { displayName: u && u.displayName, email: u && u.email };
        }
      } catch {
        student = {};
      }
      const out = await sendTelegram(buildReportMessage({ student, report }));
      if (!out || !out.ok) return fail((out && out.code) || 'unknown');
      emit('marking_reports.notified');
      return out;
    })().catch((e) => fail((e && e.name) || 'error'));
    lastNotify = run;
    return run;
  }

  /** GET /api/marking-reports/mine */
  async function mine(req, res) {
    if (disabled(env)) return send(res, 404, { error: 'Not Found' });
    const db = store();
    if (!db) return send(res, 503, { ok: false, error: 'unavailable' });
    const uid = docId(await callerUid(req));
    if (!uid) return send(res, 401, { ok: false, code: 'reauth_required', error: 'Please sign in again.' });
    try {
      const snap = await db.collection(COLLECTIONS.markingReports).where('uid', '==', uid).get();
      const items = (snap && Array.isArray(snap.docs) ? snap.docs : [])
        .map((d) => mineView(d.id, d.data() || {}))
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0))
        .slice(0, MINE_CAP);
      return send(res, 200, { ok: true, items, openCap: OPEN_CAP });
    } catch (e) {
      console.error('[marking-reports] mine failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'Could not read your reports' });
    }
  }

  async function adminGate(req, res) {
    if (typeof requireAdmin !== 'function') {
      send(res, 503, { ok: false, error: 'Admin endpoints disabled: admin gate not configured' });
      return null;
    }
    const auth = await requireAdmin(req);
    if (!auth || !auth.ok || !auth.uid) {
      send(res, (auth && auth.status) || 503, { ok: false, error: (auth && auth.error) || 'Admin auth unavailable' });
      return null;
    }
    if (!store()) {
      send(res, 503, { ok: false, error: 'firebase-admin Firestore is not initialised on this deploy' });
      return null;
    }
    return auth;
  }

  /** The student's email for the admin card (best effort; null when it cannot be read). */
  async function emailOf(uid) {
    try {
      if (!firebaseAdmin || typeof firebaseAdmin.auth !== 'function') return null;
      const u = await firebaseAdmin.auth().getUser(uid);
      return (u && (u.email || u.phoneNumber)) || null;
    } catch {
      return null;
    }
  }

  /**
   * Review N7 - the STORED marks of the reported questions, read on the server (never the browser's copy):
   *   1. "server": the server's own grading record for this paper (gradingResults/{uid}/attempts, the latest finished job whose
   *      check was held on this paper key - server-only, but kept about 24 h);
   *   2. "saved":  the latest saved result for this sitting (sessionRecords/{uid}/perQuestion where worksheetId == the report's),
   *      which our server or the student's app writes.
   * -> { source, rows, atMs } | null (nothing found / unreadable). Never throws.
   */
  async function storedMarksOf(v) {
    const uid = docId(v.uid);
    const questions = Array.isArray(v.questions) ? v.questions.filter((n) => Number.isInteger(n)) : [];
    if (!uid || questions.length === 0) return null;
    const db = store();
    try {
      if (typeof v.paperKey === 'string' && v.paperKey) {
        const snap = await db.collection(COLLECTIONS.gradingResults).doc(uid).collection(SEGMENTS.attempts).where('job.deferred.testSeries.paper', '==', v.paperKey).get();
        const jobs = (snap && Array.isArray(snap.docs) ? snap.docs : [])
          .map((d) => (d.data() || {}).job)
          .filter((j) => j && j.final && (j.state === 'done' || j.state === 'interrupted'))
          .sort((a, b) => (Number(b.doneAtMs || b.interruptedAtMs) || 0) - (Number(a.doneAtMs || a.interruptedAtMs) || 0));
        const rows = jobs.length ? rowsFromResponse(jobs[0].final, questions) : null;
        if (rows) return { source: 'server', rows, atMs: Number(jobs[0].doneAtMs || jobs[0].interruptedAtMs) || null };
      }
    } catch {
      /* fall through to the saved result */
    }
    try {
      const snap = await db.collection(COLLECTIONS.sessionRecords).doc(uid).collection(SEGMENTS.perQuestion).where('worksheetId', '==', v.worksheetId).get();
      const docs = (snap && Array.isArray(snap.docs) ? snap.docs : []).map((d) => d.data() || {}).sort((a, b) => (Number(b.gradedAt) || 0) - (Number(a.gradedAt) || 0));
      const rows = docs.length ? rowsFromResponse(docs[0].response, questions) : null;
      return rows ? { source: 'saved', rows, atMs: Number(docs[0].gradedAt) || null } : null;
    } catch {
      return null;
    }
  }

  /** GET /api/admin/marking-reports */
  async function adminList(req, res) {
    if (!(await adminGate(req, res))) return;
    try {
      const snap = await store().collection(COLLECTIONS.markingReports).orderBy('createdAt', 'desc').limit(ADMIN_READ_CAP).get();
      const rows = (snap && Array.isArray(snap.docs) ? snap.docs : []).map((d) => {
        const v = d.data() || {};
        return {
          ...mineView(d.id, v),
          uid: typeof v.uid === 'string' ? v.uid : '',
          kind: v.kind === 'full-mock' ? 'full-mock' : 'chapter-test',
          product: v.product === 'board_pass' || v.product === 'test_series' ? v.product : null,
          paperKey: typeof v.paperKey === 'string' ? v.paperKey : null,
          reason: typeof v.reason === 'string' ? v.reason : '',
          paperTitle: typeof v.paperTitle === 'string' ? v.paperTitle : null,
          paperTitleSource: v.paperTitleSource === 'server' || v.paperTitleSource === 'student' ? v.paperTitleSource : null,
          rows: Array.isArray(v.rows) ? v.rows : [],
        };
      });
      rows.sort((a, b) => (a.status === b.status ? (b.createdAtMs || 0) - (a.createdAtMs || 0) : a.status === 'open' ? -1 : 1));
      const shown = rows.slice(0, 100);
      // N7: the stored marks, for OPEN reports only (bounded); a read failure leaves `stored` null ("could not read").
      const raw = new Map((snap && Array.isArray(snap.docs) ? snap.docs : []).map((d) => [d.id, d.data() || {}]));
      const stored = new Map();
      for (const r of shown.filter((x) => x.status === 'open').slice(0, STORED_READ_CAP)) stored.set(r.id, await storedMarksOf(raw.get(r.id) || {}));
      const emails = new Map();
      for (const r of shown) if (r.uid && !emails.has(r.uid)) emails.set(r.uid, await emailOf(r.uid));
      return send(res, 200, {
        ok: true,
        items: shown.map((r) => ({ ...r, student: emails.get(r.uid) || null, ...(stored.has(r.id) ? { stored: stored.get(r.id) } : {}) })),
        open: rows.filter((r) => r.status === 'open').length,
      });
    } catch (e) {
      console.error('[marking-reports] admin list failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'Could not read the marking reports' });
    }
  }

  /** POST /api/admin/marking-reports/resolve { id, action, reply } */
  async function adminResolve(req, res) {
    const auth = await adminGate(req, res);
    if (!auth) return;
    let body;
    try {
      body = await readJson(req);
    } catch {
      return send(res, 400, { ok: false, error: 'Invalid JSON' });
    }
    const b = body && typeof body === 'object' ? body : {};
    const id = docId(b.id);
    const action = b.action === 'free_remark' || b.action === 'no_change' ? b.action : null;
    const reply = oneLine(b.reply, REPLY_MAX);
    if (!id || !action) return send(res, 400, { ok: false, error: 'Provide the report id and an action (free_remark or no_change).' });
    if (action === 'no_change' && reply.length < 2) return send(res, 400, { ok: false, error: 'Write a short reply for the student.' });
    const db = store();
    const reportRef = db.collection(COLLECTIONS.markingReports).doc(id);
    try {
      const out = await db.runTransaction(async (tx) => {
        const snap = await tx.get(reportRef);
        if (!snap || !snap.exists) return { status: 404 };
        const v = snap.data() || {};
        const uid = docId(v.uid);
        if (!uid) return { status: 409 };
        const userRef = db.collection(COLLECTIONS.packEntitlements).doc(uid);
        const userSnap = await tx.get(userRef);
        if (v.status === 'resolved') return { status: 200, already: true, resolution: v.resolution || null };
        const data = userSnap && userSnap.exists ? userSnap.data() || {} : {};
        const nowMs = now();
        const paperKey = typeof v.paperKey === 'string' && v.paperKey ? v.paperKey : null;
        const granted = action === 'free_remark' && !!paperKey;
        const userWrite = {
          [OPEN_FIELD]: (Array.isArray(data[OPEN_FIELD]) ? data[OPEN_FIELD] : []).filter((x) => x !== id),
          updatedAt: new Date(nowMs),
        };
        if (granted) {
          const extra = data[EXTRA_FIELD] && typeof data[EXTRA_FIELD] === 'object' && !Array.isArray(data[EXTRA_FIELD]) ? { ...data[EXTRA_FIELD] } : {};
          const had = typeof extra[paperKey] === 'number' && Number.isFinite(extra[paperKey]) && extra[paperKey] > 0 ? Math.floor(extra[paperKey]) : 0;
          extra[paperKey] = had + 1;
          userWrite[EXTRA_FIELD] = extra;
        }
        const defaultReply = action === 'free_remark'
          ? (granted ? 'We have added one free check to this paper. Upload your answers again to have them re-marked.' : 'Upload your answers again to have them re-marked.')
          : '';
        tx.set(reportRef, {
          status: 'resolved',
          resolution: action,
          reply: reply || defaultReply,
          resolvedAt: new Date(nowMs),
          resolvedBy: auth.uid,
          ...(granted ? { extraCheckGranted: true } : {}),
        }, { merge: true });
        tx.set(userRef, userWrite, { merge: true });
        return { status: 200, granted };
      });
      if (out.status !== 200) return send(res, out.status, { ok: false, error: out.status === 404 ? 'Report not found' : 'Report has no student' });
      emit(out.already ? 'marking_reports.resolve_replayed' : `marking_reports.resolved.${action}`);
      return send(res, 200, { ok: true, id, action, ...(out.already ? { already: true } : { extraCheckGranted: out.granted === true }) });
    } catch (e) {
      console.error('[marking-reports] resolve failed:', e && e.message);
      return send(res, 500, { ok: false, error: 'Could not update the report' });
    }
  }

  /** Dispatch for index.cjs. Returns undefined when the path is not ours. */
  function handle(req, res, reqPath) {
    const m = String(req.method || '').toUpperCase();
    if (m === 'POST' && reqPath === PATHS.create) return create(req, res);
    if (m === 'GET' && reqPath === PATHS.mine) return mine(req, res);
    if (m === 'GET' && reqPath === PATHS.adminList) return adminList(req, res);
    if (m === 'POST' && reqPath === PATHS.adminResolve) return adminResolve(req, res);
    return undefined;
  }

  return { create, mine, adminList, adminResolve, handle, notifyOwner, lastNotification: () => lastNotify };
}

function isMarkingReportsPath(method, reqPath) {
  const m = String(method || '').toUpperCase();
  return (m === 'POST' && (reqPath === PATHS.create || reqPath === PATHS.adminResolve)) || (m === 'GET' && (reqPath === PATHS.mine || reqPath === PATHS.adminList));
}

module.exports = {
  createMarkingReports,
  buildReportMessage,
  serverPaperTitle,
  maskEmail,
  ADMIN_REPORTS_URL,
  NOTIFY_TIMEOUT_MS,
  isMarkingReportsPath,
  validateReport,
  PATHS,
  OPEN_CAP,
  OPEN_FIELD,
  MAX_QUESTIONS,
  COLLECTIONS,
  rowsFromResponse,
};
