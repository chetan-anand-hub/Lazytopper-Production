// ADMIN-SET-CLASS-1 — POST /api/admin/students/set-class is ADMIN-ONLY, strict, audited.
//
// ★ THE GATE UNDER TEST IS THE REAL ONE: adminTelemetry.cjs's requireFirebaseAdmin (the function index.cjs hands this
// route, pinned by the source test at the bottom) over a fake firebase-admin whose verifyIdToken maps a token to a uid.
//
// Run: node --test lazytopper/server/routes/adminSetStudentClass.test.cjs

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const {
  createAdminSetStudentClassRoutes,
  validateSetClassBody,
  ADMIN_SET_CLASS_PATH,
  SET_CLASS_AUDIT_KIND,
} = require('./adminSetStudentClass.cjs');
const { createAdminTelemetryRoutes } = require('./adminTelemetry.cjs');
const store = require('../services/studentClassStore.cjs');
const { isClass12Source, c12SourceNoClass } = require('./adminStudents.cjs');

const NOW = Date.parse('2026-12-20T11:30:00+05:30');
const ADMIN = 'admin-owner-uid';
const STUDENT = 'u-c12-ad';
const SERVER_TS = { __serverTimestamp: true };

function fakeDb(seed = {}) {
  const docs = new Map(Object.entries(seed));
  let autoId = 0;
  const ref = (key) => ({ key });
  return {
    docs,
    collection: (name) => ({ doc: (id) => ref(`${name}/${id === undefined ? `auto-${++autoId}` : id}`) }),
    async runTransaction(fn) {
      const pending = [];
      const out = await fn({
        async get(r) {
          const d = docs.get(r.key);
          return { exists: !!d, data: () => d };
        },
        set(r, data, opts) {
          pending.push([r.key, data, opts]);
        },
      });
      for (const [k, d, o] of pending) docs.set(k, o && o.merge ? { ...(docs.get(k) || {}), ...d } : { ...d });
      return out;
    },
  };
}

function fakeFirebaseAdmin(knownUids = [STUDENT, 'u-has-12', 'u-has-10', 'u-admin-set']) {
  return {
    auth: () => ({
      async verifyIdToken(token) {
        if (token === 'admin-token') return { uid: ADMIN };
        if (token === 'student-token') return { uid: STUDENT };
        throw new Error('invalid token');
      },
      async getUser(uid) {
        if (knownUids.includes(uid)) return { uid };
        if (uid === 'x'.repeat(128)) {
          const bad = new Error('invalid uid');
          bad.code = 'auth/invalid-uid';
          throw bad;
        }
        const e = new Error('no user');
        e.code = 'auth/user-not-found';
        throw e;
      },
    }),
    firestore: { FieldValue: { serverTimestamp: () => SERVER_TS } },
  };
}

function harness({ seed = {}, adminUids = ADMIN } = {}) {
  process.env.ADMIN_FIREBASE_UIDS = adminUids;
  const db = fakeDb(seed);
  const firebaseAdmin = fakeFirebaseAdmin();
  const { requireFirebaseAdmin } = createAdminTelemetryRoutes({ sendJson: () => {}, firebaseAdmin, telemetry: null });
  let bodyReads = 0;
  const routes = createAdminSetStudentClassRoutes({
    sendJson: (res, status, body) => {
      res.status = status;
      res.body = body;
    },
    readJson: async (req) => {
      bodyReads += 1;
      return req.body;
    },
    adminFirestore: db,
    firebaseAdmin,
    requireAdmin: requireFirebaseAdmin,
    now: () => NOW,
  });
  async function post(token, body) {
    const req = { method: 'POST', url: ADMIN_SET_CLASS_PATH, headers: token ? { authorization: `Bearer ${token}` } : {}, body };
    const res = {};
    await routes.handle(req, res);
    return res;
  }
  const audits = () => [...db.docs.entries()].filter(([k]) => k.startsWith('adminMoves/')).map(([, v]) => v);
  return { db, post, audits, bodyReads: () => bodyReads };
}

const BODY = { uid: STUDENT, studentClass: '12', reason: 'signed up from C12 Maths ad before #2177' };

test('admin sets Class 12 on an account with no class doc: write shape + ONE audit entry (uids only)', async () => {
  const h = harness();
  const res = await h.post('admin-token', BODY);
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.deepEqual(res.body, { ok: true, uid: STUDENT, changed: true, fromClass: null, toClass: '12', signupClassSet: false });
  assert.deepEqual(h.db.docs.get(`studentClasses/${STUDENT}`), { studentClass: '12', setBy: 'admin', setAt: SERVER_TS });
  const audits = h.audits();
  assert.equal(audits.length, 1);
  assert.deepEqual(audits[0], {
    at: new Date(NOW),
    kind: SET_CLASS_AUDIT_KIND,
    adminUid: ADMIN,
    uid: STUDENT,
    fromClass: null,
    toClass: '12',
    signupClassSet: false,
    reason: BODY.reason,
  });
});

test('"correct the sign-up class" on an account with NO doc also writes signupClass (and the audit says so)', async () => {
  const h = harness();
  const res = await h.post('admin-token', { ...BODY, correctSignupClass: true });
  assert.equal(res.status, 200);
  assert.equal(res.body.signupClassSet, true);
  const doc = h.db.docs.get(`studentClasses/${STUDENT}`);
  assert.equal(doc.signupClass, '12');
  assert.equal(doc.setBy, 'admin');
  assert.equal(h.audits()[0].signupClassSet, true);
  // and the trial rule now holds permanently, even after a later switch back to 10
  assert.equal(store.isNoTrialRecord({ ...doc, studentClass: '10' }), true);
});

test('★ the checkbox is OFF by default: no signupClass written, so a later set back to 10 lifts the no-trial rule', async () => {
  const h = harness();
  await h.post('admin-token', BODY);
  const doc = h.db.docs.get(`studentClasses/${STUDENT}`);
  assert.equal('signupClass' in doc, false);
  assert.equal(store.isNoTrialRecord(doc), true);
  assert.equal(store.isNoTrialRecord({ ...doc, studentClass: '10' }), false);
});

test('★ signupClass is permanent: correcting it on a record that already HAS a signupClass is refused 409, nothing written', async () => {
  const seed = { 'studentClasses/u-has-10': { studentClass: '10', signupClass: '10', setBy: 'signup' } };
  const h = harness({ seed });
  const res = await h.post('admin-token', { uid: 'u-has-10', studentClass: '12', reason: 'test reason', correctSignupClass: true });
  assert.equal(res.status, 409);
  assert.deepEqual(h.db.docs.get('studentClasses/u-has-10'), seed['studentClasses/u-has-10']);
  assert.equal(h.audits().length, 0);
});

test('★ an admin-set record WITHOUT signupClass can still have it corrected later (box on -> 200, signupClass written)', async () => {
  const h = harness();
  await h.post('admin-token', { uid: 'u-admin-set', studentClass: '12', reason: 'first pass, box off' });
  assert.equal('signupClass' in h.db.docs.get('studentClasses/u-admin-set'), false);
  const res = await h.post('admin-token', { uid: 'u-admin-set', studentClass: '12', reason: 'make it permanent', correctSignupClass: true });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  assert.equal(res.body.changed, true);
  assert.equal(res.body.fromClass, '12');
  assert.equal(res.body.signupClassSet, true);
  const doc = h.db.docs.get('studentClasses/u-admin-set');
  assert.equal(doc.signupClass, '12');
  assert.equal(store.isNoTrialRecord({ ...doc, studentClass: '10' }), true);
  assert.equal(h.audits().length, 2);
  assert.equal(h.audits()[1].signupClassSet, true);
  // and now it is permanent: a second correction is refused
  const again = await h.post('admin-token', { uid: 'u-admin-set', studentClass: '10', reason: 'try to undo', correctSignupClass: true });
  assert.equal(again.status, 409);
  assert.equal(h.db.docs.get('studentClasses/u-admin-set').studentClass, '12');
});

test('a uid that Auth rejects as malformed (not user-not-found) is 400, not 500', async () => {
  const h = harness();
  const res = await h.post('admin-token', { ...BODY, uid: 'x'.repeat(128) });
  assert.equal(res.status, 400);
  assert.equal(h.db.docs.size, 0);
});

test('changing an existing class keeps signupClass and records from -> to', async () => {
  const h = harness({ seed: { 'studentClasses/u-has-10': { studentClass: '10', signupClass: '10', setBy: 'signup' } } });
  const res = await h.post('admin-token', { uid: 'u-has-10', studentClass: '12', reason: 'owner asked' });
  assert.equal(res.status, 200);
  assert.equal(res.body.fromClass, '10');
  const doc = h.db.docs.get('studentClasses/u-has-10');
  assert.equal(doc.signupClass, '10');
  assert.equal(doc.studentClass, '12');
  assert.equal(doc.setBy, 'admin');
  assert.equal(h.audits()[0].fromClass, '10');
});

test('same class again is a no-op: no write, no audit', async () => {
  const seed = { 'studentClasses/u-has-12': { studentClass: '12', signupClass: '12', setBy: 'signup' } };
  const h = harness({ seed });
  const res = await h.post('admin-token', { uid: 'u-has-12', studentClass: '12', reason: 'double check' });
  assert.equal(res.status, 200);
  assert.equal(res.body.changed, false);
  assert.deepEqual(h.db.docs.get('studentClasses/u-has-12'), seed['studentClasses/u-has-12']);
  assert.equal(h.audits().length, 0);
});

test('★★ non-admin (a valid signed-in STUDENT) is refused 403; body never read; nothing written', async () => {
  const h = harness();
  const res = await h.post('student-token', BODY);
  assert.equal(res.status, 403);
  assert.equal(h.bodyReads(), 0);
  assert.equal(h.db.docs.size, 0);
});

test('★ no token / forged token -> 401; ADMIN_FIREBASE_UIDS unset -> 503; no gate handed in -> 503', async () => {
  const h = harness();
  assert.equal((await h.post(null, BODY)).status, 401);
  assert.equal((await h.post('forged', BODY)).status, 401);
  assert.equal((await harness({ adminUids: '' }).post('admin-token', BODY)).status, 503);
  const routes = createAdminSetStudentClassRoutes({ sendJson: (res, s, b) => { res.status = s; res.body = b; }, readJson: async () => BODY });
  const res = {};
  await routes.handle({ method: 'POST', headers: { authorization: 'Bearer admin-token' } }, res);
  assert.equal(res.status, 503);
  assert.equal(h.db.docs.size, 0);
});

test('★ strict body: unknown key, bad class, missing / short reason, bad flag, bad uid -> 400, nothing written', async () => {
  const h = harness();
  const bad = [
    { ...BODY, setBy: 'signup' },
    { ...BODY, signupClass: '12' },
    { ...BODY, studentClass: 12 },
    { ...BODY, studentClass: '11' },
    { uid: STUDENT, studentClass: '12' },
    { ...BODY, reason: '  a ' },
    { ...BODY, reason: 'x'.repeat(201) },
    { ...BODY, correctSignupClass: 'yes' },
    { ...BODY, uid: '' },
    { ...BODY, uid: 'a/b' },
    { ...BODY, uid: ' u1' },
    null,
    [],
  ];
  for (const b of bad) {
    const res = await h.post('admin-token', b);
    assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(b)}`);
  }
  assert.equal(h.db.docs.size, 0);
});

test('unknown uid -> 404, nothing written (no class doc for an erased / mistyped account)', async () => {
  const h = harness();
  const res = await h.post('admin-token', { ...BODY, uid: 'nobody' });
  assert.equal(res.status, 404);
  assert.equal(h.db.docs.size, 0);
});

test('rate cap: an admin over 30 calls in 10 minutes gets 429', async () => {
  const h = harness();
  let last;
  for (let i = 0; i < 31; i += 1) last = await h.post('admin-token', { ...BODY, studentClass: i % 2 ? '10' : '12' });
  assert.equal(last.status, 429);
});

test('validateSetClassBody normalises the reason whitespace and defaults the flag to false', () => {
  const v = validateSetClassBody({ uid: 'u1', studentClass: '10', reason: '  owner   asked  ' });
  assert.deepEqual(v, { ok: true, data: { uid: 'u1', studentClass: '10', reason: 'owner asked', correctSignupClass: false } });
});

test('store: setBy "admin" is a known class writer, and an admin-written doc reads like any other', () => {
  assert.deepEqual([...store.STUDENT_CLASS_SET_BY], ['signup', 'switch', 'admin']);
  assert.equal(store.isStudentClassSetBy('admin'), true);
  assert.equal(store.isStudentClassSetBy('device'), false);
  assert.equal(store.classOfDoc({ studentClass: '12', setBy: 'admin' }), '12');
  assert.equal(store.isNoTrialRecord({ studentClass: '12', setBy: 'admin' }), true);
});

test('mismatch flag: a Class 12 landing / campaign with no class saved', () => {
  assert.equal(isClass12Source({ landing: '/class-12/maths/standard/test-series' }), true);
  assert.equal(isClass12Source({ landing: '/class-12' }), true);
  assert.equal(isClass12Source({ landing: '/class-120' }), false);
  assert.equal(isClass12Source({ landing: '/', postSignupLanding: '/class-12/maths' }), true);
  assert.equal(isClass12Source({ landing: '/', utm_campaign: 'c12_std_search' }), true);
  assert.equal(isClass12Source({ landing: '/', utm_campaign: 'search_board_pass' }), false);
  assert.equal(isClass12Source(null), false);
  assert.equal(c12SourceNoClass({ landing: '/class-12' }, null), true);
  assert.equal(c12SourceNoClass({ landing: '/class-12' }, '12'), false);
  assert.equal(c12SourceNoClass({ landing: '/class-10' }, null), false);
});

test('★ index.cjs mounts POST /api/admin/students/set-class behind adminTelemetryRoutes.requireFirebaseAdmin, BEFORE nothing else catches it', () => {
  const src = fs.readFileSync(path.resolve(__dirname, '..', 'index.cjs'), 'utf8');
  const line = src.split('\n').find((l) => l.includes(`reqPath === '${ADMIN_SET_CLASS_PATH}'`));
  assert.ok(line, 'the route is not mounted in index.cjs');
  assert.match(line, /req\.method === 'POST'/);
  assert.match(line, /handleAdminSetStudentClass/);
  assert.match(line, /requireAdmin: adminTelemetryRoutes\.requireFirebaseAdmin/);
  // the admin Students GET mount (prefix /api/admin/students/) is GET-only, so it can never swallow this POST
  const studentsLine = src.split('\n').find((l) => l.includes("reqPath.startsWith('/api/admin/students/')"));
  assert.match(studentsLine, /req\.method === 'GET'/);
});
