// PARENT-REPORT-LINK-1 — the FULL-report link: create / list / public view / revoke.
// Run: node --test lazytopper/server/routes/parentFullReport.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const {
  createParentFullReportRoutes,
  sanitizeReport,
  linkIdOf,
  mintToken,
  TOKEN_PATTERN,
  LINK_TTL_MS,
  MAX_CREATES_PER_UID_PER_DAY,
  MAX_SNAPSHOT_BYTES,
  COLLECTION,
} = require('./parentFullReport.cjs');
const { createHttpUtils } = require('../services/httpUtils.cjs');

const NOW = Date.parse('2026-12-14T12:00:00+05:30');

function memoryFirestore() {
  const docs = new Map();
  const ref = (key) => ({
    async get() {
      const d = docs.get(key);
      return { exists: !!d, data: () => (d ? { ...d } : undefined) };
    },
    async set(data) { docs.set(key, { ...data }); },
    async delete() { docs.delete(key); },
  });
  return {
    docs,
    collection: (name) => ({
      doc: (id) => ref(`${name}/${id}`),
      where: (field, _op, value) => ({
        async get() {
          const out = [];
          for (const [key, data] of docs) {
            const [c, id] = key.split('/');
            if (c === name && data[field] === value) out.push({ id, data: () => ({ ...data }) });
          }
          return { docs: out };
        },
      }),
    }),
  };
}

const REPORT = () => ({
  title: 'Maths · this month',
  windowLabel: 'this month',
  estimateLockedLine: 'Board estimate unlocks after 2 full mocks',
  estimate: { low: 52, high: 60 },
  lastMock: 55,
  tests: [{ name: 'Quadratic Equations chapter test', score: '14 / 20' }],
  fix: [{ concept: 'Discriminant', chapter: 'Quadratic Equations', marks: 4.5 }],
  easyMarks: { marks: 3, calculation: 2, silly: 1 },
  leftBlank: 2,
  coverage: { practised: 6, total: 15, strong: 2, needsWork: 3 },
  week: { questions: 40, tests: 2, days: 4, noStudyDays: 3, bars: [{ label: 'M', questions: 10, tone: 'active' }] },
});

async function start({ clock } = {}) {
  const { sendJson } = createHttpUtils('*');
  const db = memoryFirestore();
  const c = clock || { t: NOW };
  const verifiedCaller = {
    async resolveVerifiedUid(req) {
      const h = String(req.headers.authorization || '');
      return h.startsWith('Bearer uid:') ? h.slice('Bearer uid:'.length) : '';
    },
  };
  const routes = createParentFullReportRoutes({ sendJson, verifiedCaller, adminFirestore: db, now: () => c.t });
  const server = http.createServer((req, res) => {
    const handled = routes.route(req, res, String(req.url).split('?')[0]);
    if (!handled) return sendJson(res, 404, { error: 'Not Found' });
    return Promise.resolve(handled).catch((e) => sendJson(res, 500, { error: e.message }));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { port: server.address().port, db, clock: c, close: () => new Promise((r) => server.close(r)) };
}

function call(port, method, path, { body, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
    const req = http.request(
      { host: '127.0.0.1', port, path, method, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload), ...headers } },
      (res) => {
        let text = '';
        res.on('data', (d) => { text += d; });
        res.on('end', () => {
          let json = null;
          try { json = JSON.parse(text); } catch {}
          resolve({ status: res.statusCode, json, text, headers: res.headers });
        });
      },
    );
    req.on('error', reject);
    req.end(payload);
  });
}
const as = (uid) => ({ Authorization: `Bearer uid:${uid}` });
const create = (s, uid = 'u1', body = { report: REPORT() }) => call(s.port, 'POST', '/api/parent-report', { body, headers: as(uid) });
const view = (s, token) => call(s.port, 'POST', '/api/parent-report/full/view', { body: { token } });
const revokeById = (s, id, uid) => call(s.port, 'POST', `/api/parent-report/${id}/revoke`, { body: {}, headers: uid ? as(uid) : {} });

test('T1 token: 32 random bytes, base64url, 43 chars, unique, stored only as SHA-256', async () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const t = mintToken();
    assert.match(t, TOKEN_PATTERN);
    assert.equal(Buffer.from(t, 'base64url').length, 32);
    seen.add(t);
  }
  assert.equal(seen.size, 200);
  const s = await start();
  try {
    const r = await create(s);
    assert.equal(r.status, 200);
    assert.match(r.json.token, TOKEN_PATTERN);
    assert.equal(r.json.id, linkIdOf(r.json.token));
    const keys = [...s.db.docs.keys()];
    assert.deepEqual(keys, [`${COLLECTION}/${r.json.id}`]);
    assert.ok(!JSON.stringify([...s.db.docs.values()]).includes(r.json.token), 'raw token stored');
    const doc = s.db.docs.get(keys[0]);
    assert.equal(doc.uid, 'u1');
    assert.equal(doc.revoked, false);
    assert.equal(doc.expiresAt.getTime() - doc.createdAt.getTime(), LINK_TTL_MS);
  } finally { await s.close(); }
});

test('A1 auth is required for create, list and revoke (401)', async () => {
  const s = await start();
  try {
    const made = await create(s);
    assert.equal((await call(s.port, 'POST', '/api/parent-report', { body: { report: REPORT() } })).status, 401);
    assert.equal((await call(s.port, 'GET', '/api/parent-report')).status, 401);
    assert.equal((await revokeById(s, made.json.id)).status, 401);
    assert.equal((await view(s, made.json.token)).status, 200, 'public view stays open');
  } finally { await s.close(); }
});

test('R1 revoke: by list id only; owner deletes the doc; a non-owner is rejected; a raw token is not accepted', async () => {
  const s = await start();
  try {
    const made = await create(s, 'u1');
    assert.equal((await revokeById(s, made.json.id, 'u2')).status, 404);
    assert.equal((await view(s, made.json.token)).status, 200, 'non-owner must not stop it');
    assert.equal((await revokeById(s, made.json.token, 'u1')).status, 404, 'a raw token must not revoke');
    assert.equal((await view(s, made.json.token)).status, 200);
    const listed = await call(s.port, 'GET', '/api/parent-report', { headers: as('u1') });
    assert.equal(listed.json.links.length, 1);
    assert.equal((await revokeById(s, listed.json.links[0].id, 'u1')).status, 200);
    assert.equal(s.db.docs.size, 0, 'the snapshot must be deleted, not just flagged');
    assert.equal((await view(s, made.json.token)).status, 404);
    assert.equal((await call(s.port, 'GET', '/api/parent-report', { headers: as('u1') })).json.links.length, 0);
  } finally { await s.close(); }
});

test('X1 no GET path carries a token: GET /api/parent-report/<token> and /full/view are 404', async () => {
  const s = await start();
  try {
    const made = await create(s);
    assert.equal((await call(s.port, 'GET', `/api/parent-report/${made.json.token}`)).status, 404);
    assert.equal((await call(s.port, 'GET', '/api/parent-report/full/view')).status, 404);
    assert.equal((await call(s.port, 'POST', `/api/parent-report/${made.json.token}/revoke`, { body: {}, headers: as('u1') })).status, 404);
  } finally { await s.close(); }
});

test('D1 sweep: this uid\'s expired docs are deleted on list and on create', async () => {
  const s = await start();
  try {
    const old = await create(s, 'u1');
    const other = await create(s, 'u2');
    s.clock.t = NOW + LINK_TTL_MS + 1000;
    await call(s.port, 'GET', '/api/parent-report', { headers: as('u1') });
    assert.ok(!s.db.docs.has(`${COLLECTION}/${old.json.id}`), 'expired doc survived list');
    assert.ok(s.db.docs.has(`${COLLECTION}/${other.json.id}`), "another uid's doc was swept");
    await create(s, 'u2');
    assert.ok(!s.db.docs.has(`${COLLECTION}/${other.json.id}`), 'expired doc survived create');
  } finally { await s.close(); }
});

test('L1 list returns only the caller\'s own active links, no token and no uid', async () => {
  const s = await start();
  try {
    await create(s, 'u1');
    await create(s, 'u2');
    const r = await call(s.port, 'GET', '/api/parent-report', { headers: as('u1') });
    assert.equal(r.json.links.length, 1);
    assert.deepEqual(Object.keys(r.json.links[0]).sort(), ['createdAt', 'expiresAt', 'id', 'title']);
    assert.ok(!r.text.includes('u1') && !r.text.includes('u2'));
  } finally { await s.close(); }
});

test('E1 expiry at 30 days; E2 missing / expired / revoked answer the IDENTICAL 404', async () => {
  const s = await start();
  try {
    const a = await create(s, 'u1');
    const b = await create(s, 'u1');
    const bDoc = s.db.docs.get(`${COLLECTION}/${b.json.id}`);
    s.db.docs.set(`${COLLECTION}/${b.json.id}`, { ...bDoc, revoked: true }); // a flagged-but-present doc
    assert.equal((await view(s, a.json.token)).status, 200);
    const missing = await view(s, mintToken());
    const malformed = await view(s, 'short');
    const noBody = await call(s.port, 'POST', '/api/parent-report/full/view', { body: {} });
    const revoked = await view(s, b.json.token);
    s.clock.t = NOW + LINK_TTL_MS + 1;
    const expired = await view(s, a.json.token);
    for (const r of [missing, malformed, noBody, revoked, expired]) {
      assert.equal(r.status, 404);
      assert.equal(r.text, missing.text, 'the 404 body differs');
      assert.equal(r.headers['cache-control'], 'no-store');
    }
  } finally { await s.close(); }
});

test('H1 headers: no-store + noindex on create, list and view', async () => {
  const s = await start();
  try {
    const made = await create(s);
    const v = await view(s, made.json.token);
    const l = await call(s.port, 'GET', '/api/parent-report', { headers: as('u1') });
    for (const r of [made, v, l]) {
      assert.equal(r.headers['cache-control'], 'no-store');
      assert.match(r.headers['x-robots-tag'], /noindex/);
    }
  } finally { await s.close(); }
});

test('W1 whitelist: unknown and PII-like fields never reach storage or the parent', async () => {
  const s = await start();
  try {
    const dirty = {
      ...REPORT(),
      email: 'kid@example.com', phone: '9876543210', uid: 'u1', answers: ['x = 7'], questions: ['q'],
      tests: [{ name: 'Test', score: '1 / 2', email: 'a@b.co', answer: 'secret' }, { name: 'Call 98765 43210 now', score: '2 / 3' }, { name: 'mail me kid@example.com', score: '1 / 1' }],
      week: { ...REPORT().week, uid: 'u1', note: 'x' },
    };
    const r = await create(s, 'u1', { report: dirty, firstName: 'Aarav', email: 'kid@example.com' });
    assert.equal(r.status, 200);
    const stored = [...s.db.docs.values()][0].report;
    const json = JSON.stringify(stored);
    for (const bad of ['kid@example.com', '9876543210', '98765', 'secret', 'answers', '"q"', '"email"', '"phone"', '"uid"', '"note"']) {
      assert.ok(!json.includes(bad), `stored report contains ${bad}`);
    }
    assert.deepEqual(stored.tests, [{ name: 'Test', score: '1 / 2' }]);
    const v = await view(s, r.json.token);
    assert.equal(v.json.sharedBy, 'Aarav');
    assert.ok(!v.text.includes('u1'));
    assert.ok(!('firstName' in v.json.report));
  } finally { await s.close(); }
});

test('W2 first name: only when sent, letters only, first word; otherwise "" (anonymous)', async () => {
  const s = await start();
  try {
    const none = await create(s, 'u1', { report: REPORT() });
    assert.equal((await view(s, none.json.token)).json.sharedBy, '');
    const bad = await create(s, 'u1', { report: REPORT(), firstName: 'kid99@x.com' });
    assert.equal((await view(s, bad.json.token)).json.sharedBy, '');
    const two = await create(s, 'u1', { report: REPORT(), firstName: 'Aarav Sharma' });
    assert.equal((await view(s, two.json.token)).json.sharedBy, 'Aarav');
  } finally { await s.close(); }
});

test('Z1 size cap: an oversized request or snapshot is rejected and nothing is stored', async () => {
  const s = await start();
  try {
    const huge = await call(s.port, 'POST', '/api/parent-report', { body: JSON.stringify({ report: { ...REPORT(), pad: 'x'.repeat(40 * 1024) } }), headers: as('u1') });
    assert.equal(huge.status, 413);
    assert.equal(s.db.docs.size, 0);
  } finally { await s.close(); }
  const big = { ...REPORT(), tests: Array.from({ length: 6 }, () => ({ name: 'n'.repeat(80), score: '1 / 2' })) };
  const out = sanitizeReport(big);
  assert.ok(Buffer.byteLength(JSON.stringify(out.snapshot)) <= MAX_SNAPSHOT_BYTES);
});

test('V1 validation: not an object / no title / no week -> 400', async () => {
  const s = await start();
  try {
    assert.equal((await create(s, 'u1', { report: 'x' })).status, 400);
    assert.equal((await create(s, 'u1', { report: { ...REPORT(), title: '' } })).status, 400);
    assert.equal((await create(s, 'u1', { report: { ...REPORT(), week: null } })).status, 400);
    assert.equal((await create(s, 'u1', {})).status, 400);
  } finally { await s.close(); }
});

test('N1 numbers are clamped and non-finite / negative values dropped', () => {
  const out = sanitizeReport({ ...REPORT(), estimate: { low: 70, high: 9999 }, leftBlank: -4, lastMock: 'x', coverage: { total: 15, practised: 1e9 } }).snapshot;
  assert.deepEqual(out.estimate, { low: 70, high: 80 });
  assert.equal(out.leftBlank, null);
  assert.equal(out.lastMock, null);
  assert.equal(out.coverage.practised, 500);
});

test('M1 rate limit: the 11th create in a day is 429', async () => {
  const s = await start();
  try {
    for (let i = 0; i < MAX_CREATES_PER_UID_PER_DAY; i++) assert.equal((await create(s)).status, 200);
    assert.equal((await create(s)).status, 429);
    assert.equal((await create(s, 'u2')).status, 200);
  } finally { await s.close(); }
});

test('P1 the dispatcher never claims the older POST /link and /view paths', async () => {
  const s = await start();
  try {
    assert.equal((await call(s.port, 'POST', '/api/parent-report/link', { body: {}, headers: as('u1') })).status, 404);
    assert.equal((await call(s.port, 'POST', '/api/parent-report/view', { body: {} })).status, 404);
  } finally { await s.close(); }
});

const SCIENCE = () => ({
  ...REPORT(),
  title: 'Science · this month',
  tests: [{ name: 'Magnetic Effects of Electric Current chapter test', score: '11 / 20' }],
  fix: [
    { concept: 'Right-hand thumb rule for a current-carrying conductor', chapter: 'Magnetic Effects of Electric Current', marks: 3 },
    { concept: 'Balancing chemical equations with state symbols', chapter: 'Chemical Reactions and Equations', marks: 2.5 },
  ],
});

test('S1 Science report: stored and served like Maths (title, long chapter names intact)', async () => {
  const s = await start();
  try {
    for (const rep of [REPORT(), SCIENCE()]) {
      const made = await create(s, 'u1', { report: rep });
      assert.equal(made.status, 200);
      const v = await view(s, made.json.token);
      assert.equal(v.status, 200);
      assert.equal(v.json.report.title, rep.title);
      assert.deepEqual(v.json.report.fix.map((f) => f.chapter), rep.fix.map((f) => f.chapter));
      assert.deepEqual(v.json.report.tests, rep.tests);
    }
  } finally { await s.close(); }
});
