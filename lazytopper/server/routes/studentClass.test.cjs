/**
 * studentClass.test.cjs — C12-SIGNUP-FLOW-1 server half:
 *   GET/POST /api/student-class (routes/studentClass.cjs), POST /api/signup-landing (routes/signupSource.cjs),
 *   services/studentClassStore.cjs, and the /class-12 visit-metrics prefix (routes/visitMetrics.cjs).
 *
 * Run: node --test lazytopper/server/routes/studentClass.test.cjs  (wired into test:matrix:all as test:server:student-class)
 *
 * Spec mutations that turn THIS file red:
 *   M1  signup mode overwrites (set instead of create)   -> "a later sign-up call never rewrites the class"
 *   M2  drop the 15-minute account-age check             -> "an old account cannot set its class at sign-up"
 *   M3  landing rewrites an existing postSignupLanding   -> "the landing is recorded ONCE"
 *   M4  drop 'class-12' from ROUTE_PREFIXES              -> "visit metrics: /class-12 paths"
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');

const { createStudentClassRoutes, validateClassBody, MAX_ACCOUNT_AGE_MS } = require('./studentClass.cjs');
const { createSignupSourceRoutes, validateLanding, SIGNUP_LANDING_MAX_AGE_MS } = require('./signupSource.cjs');
const store = require('../services/studentClassStore.cjs');
const { canonicalPath } = require('./visitMetrics.cjs');

const NOW = Date.parse('2030-06-15T06:30:00.000Z');

function makeReq(method, body, token = 'tok-new') {
  const req = new EventEmitter();
  req.method = method;
  req.headers = { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) };
  process.nextTick(() => {
    if (body !== undefined) req.emit('data', Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)));
    req.emit('end');
  });
  return req;
}
function makeRes() {
  const res = { statusCode: 0, body: null, ended: false };
  res.end = () => {
    res.ended = true;
  };
  return res;
}
function sendJson(res, status, body) {
  res.statusCode = status;
  res.body = body;
}

function makeWorld({ accounts = { new: NOW - 60 * 1000, old: NOW - 2 * 60 * 60 * 1000 }, env = {} } = {}) {
  const docs = new Map();
  const tokens = { 'tok-new': 'new', 'tok-old': 'old' };
  const verifiedCaller = {
    async resolveVerifiedCaller(req) {
      const h = String(req.headers.authorization || '');
      const tok = h.startsWith('Bearer ') ? h.slice(7) : '';
      return { uid: tokens[tok] || '' };
    },
  };
  const firebaseAdmin = {
    auth: () => ({
      async getUser(uid) {
        if (!(uid in accounts)) {
          const e = new Error('no user');
          e.code = 'auth/user-not-found';
          throw e;
        }
        return { uid, metadata: { creationTime: new Date(accounts[uid]).toUTCString() } };
      },
    }),
    firestore: { FieldValue: { serverTimestamp: () => 'SERVER_TS' } },
  };
  const adminFirestore = {
    collection(name) {
      return {
        doc(id) {
          const path = `${name}/${id}`;
          return {
            async get() {
              const d = docs.get(path);
              return { exists: d !== undefined, data: () => (d === undefined ? undefined : { ...d }) };
            },
            async create(data) {
              if (docs.has(path)) {
                const e = new Error('ALREADY_EXISTS');
                e.code = 6;
                throw e;
              }
              docs.set(path, { ...data });
            },
            async set(data, opts) {
              docs.set(path, opts && opts.merge ? { ...(docs.get(path) || {}), ...data } : { ...data });
            },
            async update(data) {
              if (!docs.has(path)) throw new Error('NOT_FOUND');
              docs.set(path, { ...docs.get(path), ...data });
            },
            async delete() {
              docs.delete(path);
            },
          };
        },
      };
    },
    async getAll(...refs) {
      return Promise.all(refs.map((r) => r.get()));
    },
  };
  const deps = { sendJson, verifiedCaller, firebaseAdmin, adminFirestore, now: () => NOW, env };
  return { docs, adminFirestore, cls: createStudentClassRoutes(deps), src: createSignupSourceRoutes(deps) };
}

async function call(handler, method, body, token) {
  const res = makeRes();
  await handler(makeReq(method, body, token), res);
  return res;
}

test('validateClassBody: only studentClass "10"/"12" and mode "signup"/"switch"; unknown keys refused', () => {
  assert.equal(validateClassBody({ studentClass: '12', mode: 'signup' }).ok, true);
  assert.equal(validateClassBody({ studentClass: '10', mode: 'switch' }).ok, true);
  for (const bad of [null, [], {}, { studentClass: 12, mode: 'signup' }, { studentClass: '11', mode: 'signup' }, { studentClass: '12', mode: 'login' }, { studentClass: '12', mode: 'signup', uid: 'x' }, { studentClass: '12', mode: 'signup', trial: true }]) {
    assert.equal(validateClassBody(bad).ok, false, JSON.stringify(bad));
  }
});

test('sign-up: a NEW account records its class once (204), keyed on the verified uid; GET reads it back', async () => {
  const w = makeWorld();
  const r = await call(w.cls.handleStudentClass, 'POST', { studentClass: '12', mode: 'signup' });
  assert.equal(r.statusCode, 204);
  assert.deepEqual(w.docs.get('studentClasses/new'), { studentClass: '12', signupClass: '12', setBy: 'signup', setAt: 'SERVER_TS' });
  const g = await call(w.cls.handleStudentClass, 'GET');
  assert.deepEqual(g.body, { ok: true, studentClass: '12' });
});

test('a later sign-up call never rewrites the class (create-only)', async () => {
  const w = makeWorld();
  await call(w.cls.handleStudentClass, 'POST', { studentClass: '12', mode: 'signup' });
  const r = await call(w.cls.handleStudentClass, 'POST', { studentClass: '10', mode: 'signup' });
  assert.equal(r.statusCode, 204);
  assert.equal(w.docs.get('studentClasses/new').studentClass, '12');
});

test('an old account cannot set its class at sign-up (a login is not a sign-up) -> 409, nothing written', async () => {
  const w = makeWorld();
  const r = await call(w.cls.handleStudentClass, 'POST', { studentClass: '12', mode: 'signup' }, 'tok-old');
  assert.equal(r.statusCode, 409);
  assert.equal(w.docs.has('studentClasses/old'), false);
  assert.equal(MAX_ACCOUNT_AGE_MS, 15 * 60 * 1000);
});

test('the switch is LOCKED (403) until STUDENT_CLASS_SWITCH_ENABLED=1 - no switcher UI exists yet', async () => {
  const w = makeWorld();
  w.docs.set('studentClasses/old', { studentClass: '12', signupClass: '12', setBy: 'signup' });
  const r = await call(w.cls.handleStudentClass, 'POST', { studentClass: '10', mode: 'switch' }, 'tok-old');
  assert.equal(r.statusCode, 403);
  assert.equal(w.docs.get('studentClasses/old').studentClass, '12');
});

test('when enabled, a switch changes studentClass only - signupClass is permanent, so Class 12 -> 10 stays no-trial', async () => {
  const w = makeWorld({ env: { STUDENT_CLASS_SWITCH_ENABLED: '1' } });
  w.docs.set('studentClasses/old', { studentClass: '12', signupClass: '12', setBy: 'signup' });
  const r = await call(w.cls.handleStudentClass, 'POST', { studentClass: '10', mode: 'switch' }, 'tok-old');
  assert.equal(r.statusCode, 204);
  const d = w.docs.get('studentClasses/old');
  assert.equal(d.studentClass, '10');
  assert.equal(d.signupClass, '12');
  assert.equal(d.setBy, 'switch');
  assert.equal(store.isNoTrialRecord(d), true, 'a switched Class 12 sign-up still gets no trial');
  // a switch needs a recorded class to switch from (it never creates one)
  assert.equal((await call(w.cls.handleStudentClass, 'POST', { studentClass: '12', mode: 'switch' })).statusCode, 409);
});

test('isNoTrialRecord: Class 12 at sign-up or now -> no trial; Class 10 / no record -> trial rules unchanged', () => {
  assert.equal(store.isNoTrialRecord({ studentClass: '12', signupClass: '12' }), true);
  assert.equal(store.isNoTrialRecord({ studentClass: '10', signupClass: '12' }), true);
  assert.equal(store.isNoTrialRecord({ studentClass: '12', signupClass: '10' }), true);
  assert.equal(store.isNoTrialRecord({ studentClass: '12' }), true);
  assert.equal(store.isNoTrialRecord({ studentClass: '10', signupClass: '10' }), false);
  assert.equal(store.isNoTrialRecord(null), false);
});

test('no token -> 401; no record -> GET null; a bad body -> 400', async () => {
  const w = makeWorld();
  assert.equal((await call(w.cls.handleStudentClass, 'GET', undefined, null)).statusCode, 401);
  assert.deepEqual((await call(w.cls.handleStudentClass, 'GET')).body, { ok: true, studentClass: null });
  assert.equal((await call(w.cls.handleStudentClass, 'POST', { studentClass: '12' })).statusCode, 400);
  assert.equal((await call(w.cls.handleStudentClass, 'POST', '{bad')).statusCode, 400);
});

test('store: classOrDefault - no document is Class 10; the email gate skips Class 12 and an unreadable class', async () => {
  assert.equal(store.classOrDefault(null), '10');
  assert.equal(store.classOrDefault('12'), '12');
  const w = makeWorld();
  w.docs.set('studentClasses/a', { studentClass: '12' });
  w.docs.set('studentClasses/b', { studentClass: '10' });
  assert.equal(await store.classTenEmailGate(w.adminFirestore, 'a'), 'class-12');
  assert.equal(await store.classTenEmailGate(w.adminFirestore, 'b'), 'ok');
  assert.equal(await store.classTenEmailGate(w.adminFirestore, 'none'), 'ok');
  const broken = { collection: () => ({ doc: () => ({ get: async () => { throw new Error('x'); } }) }) };
  assert.equal(await store.classTenEmailGate(broken, 'a'), 'class-unreadable');
  assert.deepEqual({ ...(await store.readStudentClasses(w.adminFirestore, ['a', 'b', 'none'])) }, { a: '12', b: '10', none: null });
});

test('signup landing: validate - a path only, no query / hash / extra keys', () => {
  assert.equal(validateLanding({ path: '/class-12/chemistry' }).ok, true);
  for (const bad of [{}, { path: '' }, { path: '/x?y=1' }, { path: '/x#a' }, { path: 'https://evil.example/' }, { path: '/x', uid: 'u' }]) {
    assert.equal(validateLanding(bad).ok, false, JSON.stringify(bad));
  }
});

test('signup landing: 404 before the source doc exists; then recorded ONCE onto signupSources/{uid}', async () => {
  const w = makeWorld();
  assert.equal((await call(w.src.handleSignupLanding, 'POST', { path: '/class-12/chemistry' })).statusCode, 404);
  w.docs.set('signupSources/new', { landing: '/class-12/chemistry/test-series', ref: null });
  assert.equal((await call(w.src.handleSignupLanding, 'POST', { path: '/class-12/chemistry' })).statusCode, 204);
  assert.equal(w.docs.get('signupSources/new').postSignupLanding, '/class-12/chemistry');
  assert.equal(w.docs.get('signupSources/new').landing, '/class-12/chemistry/test-series', 'the source is untouched');
  assert.equal((await call(w.src.handleSignupLanding, 'POST', { path: '/pricing' })).statusCode, 204);
  assert.equal(w.docs.get('signupSources/new').postSignupLanding, '/class-12/chemistry', 'never rewritten');
});

test('signup landing: an old account -> 409', async () => {
  const w = makeWorld();
  w.docs.set('signupSources/old', { landing: '/' });
  assert.equal((await call(w.src.handleSignupLanding, 'POST', { path: '/' }, 'tok-old')).statusCode, 409);
  assert.equal(w.docs.get('signupSources/old').postSignupLanding, undefined);
  assert.equal(SIGNUP_LANDING_MAX_AGE_MS, 30 * 60 * 1000);
});

test('visit metrics: /class-12 paths are their own rows (not /other), the second segment kept', () => {
  const seen = new Set();
  assert.equal(canonicalPath('/class-12', seen), '/class-12');
  assert.equal(canonicalPath('/class-12/chemistry/test-series', seen), '/class-12/chemistry');
  assert.equal(canonicalPath('/class-12/maths/standard/exam-trends', seen), '/class-12/maths');
  assert.equal(canonicalPath('/class-120', seen), '/other');
});

test('trialEmailGate: no trial emails for a Class 12 sign-up even after a switch; Class 10 / no record ok; unreadable skips', async () => {
  const w = makeWorld();
  w.docs.set('studentClasses/sw', { studentClass: '10', signupClass: '12', setBy: 'switch' });
  w.docs.set('studentClasses/ten', { studentClass: '10', signupClass: '10' });
  assert.equal(await store.trialEmailGate(w.adminFirestore, 'sw'), 'class-12');
  assert.equal(await store.trialEmailGate(w.adminFirestore, 'ten'), 'ok');
  assert.equal(await store.trialEmailGate(w.adminFirestore, 'none'), 'ok');
  const broken = { collection: () => ({ doc: () => ({ get: async () => { throw new Error('x'); } }) }) };
  assert.equal(await store.trialEmailGate(broken, 'sw'), 'class-unreadable');
});
