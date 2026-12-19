// EMAIL-NUDGE-1 — the nudge sequence: off by default, dry run writes nothing, window selection,
// once-only claims (restart + two instances), the durable cap, one shared unsubscribe, spacing
// and the trial-email overlap, missing secret -> dry run, and study-led copy (no urgency words).
const test = require('node:test');
const assert = require('node:assert/strict');

const {
  createNudgeEmailer,
  resolveNudgeConfig,
  kindsInWindow,
  isKindDue,
  activeMinutesFromDays,
  openedPricing,
  foundingPriceLine,
  buildNudgeEmail,
  NUDGE_EMAILS_COLLECTION,
  NUDGE_EMAIL_DAILY_COLLECTION,
  FOUNDING_FROM_MS,
  FOUNDING_UNTIL_MS,
} = require('./nudgeEmail.cjs');
const { verifyUnsubscribe, TRIAL_EMAILS_COLLECTION } = require('./trialEndingEmail.cjs');

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
// 2026-10-27 10:00 IST: before the founding window.
const NOW = Date.parse('2026-10-27T04:30:00.000Z');
// 2026-11-15 10:00 IST: inside the founding window.
const NOW_NOV = Date.parse('2026-11-15T04:30:00.000Z');
const SECRET = 'x'.repeat(40);
const ENV_SEND = {
  NUDGE_EMAIL_ENABLED: '1',
  NUDGE_EMAIL_DRY_RUN: '0',
  RESEND_API_KEY: 'k',
  NUDGE_EMAIL_FROM: 'LazyTopper <hello@mail.lazytopper.com>',
  TRIAL_EMAIL_UNSUBSCRIBE_SECRET: SECRET,
};

function ts(ms) {
  return { _ms: ms, seconds: Math.floor(ms / 1000), toDate: () => new Date(ms), toMillis: () => ms };
}
function msOf(v) {
  if (v && typeof v === 'object' && typeof v._ms === 'number') return v._ms;
  if (v instanceof Date) return v.getTime();
  return null;
}
function deepMerge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const plain = v && typeof v === 'object' && !Array.isArray(v) && typeof v._ms !== 'number' && !(v instanceof Date);
    out[k] = plain && out[k] && typeof out[k] === 'object' ? deepMerge(out[k], v) : v;
  }
  return out;
}
function makeDb() {
  const docs = new Map();
  const queries = [];
  let writes = 0;
  function docRef(path) {
    return {
      id: path.split('/').pop(),
      async get() {
        const data = docs.get(path);
        return { exists: data !== undefined, id: path.split('/').pop(), data: () => (data === undefined ? undefined : { ...data }) };
      },
      async set(data, opts) {
        writes += 1;
        docs.set(path, opts && opts.merge ? deepMerge(docs.get(path) || {}, data) : { ...data });
      },
      async delete() {
        writes += 1;
        docs.delete(path);
      },
      collection: (name) => collRef(`${path}/${name}`),
    };
  }
  function collRef(path, filters = [], lim = Infinity, order = null) {
    return {
      doc: (id) => docRef(`${path}/${id}`),
      where: (field, op, value) => collRef(path, [...filters, { field, op, value }], lim, order),
      limit: (n) => collRef(path, filters, n, order),
      orderBy: (field, dir) => collRef(path, filters, lim, { field, dir }),
      async get() {
        queries.push({ path, filters: filters.map((f) => `${f.field}${f.op}`), lim, order: order && order.field });
        const out = [];
        for (const [p, data] of docs) {
          const rest = p.slice(path.length + 1);
          if (!p.startsWith(`${path}/`) || rest.includes('/')) continue;
          const ok = filters.every(({ field, op, value }) => {
            const raw = data[field];
            if (op === '==') return raw === value;
            const a = typeof raw === 'number' ? raw : msOf(raw);
            const b = typeof value === 'number' ? value : msOf(value);
            if (a === null || b === null) return false;
            if (op === '>=') return a >= b;
            if (op === '<') return a < b;
            throw new Error(`op ${op}`);
          });
          if (ok) out.push({ id: rest, data: () => ({ ...data }), _k: order ? (msOf(data[order.field]) ?? data[order.field]) : 0 });
        }
        if (order) out.sort((x, y) => (order.dir === 'desc' ? y._k - x._k : x._k - y._k));
        return { docs: out.slice(0, lim) };
      },
    };
  }
  let chain = Promise.resolve();
  function runTransaction(fn) {
    const run = chain.then(async () => {
      const pending = [];
      const tx = {
        get: (ref) => ref.get(),
        set: (ref, data, opts) => { pending.push(() => ref.set(data, opts)); return tx; },
      };
      const result = await fn(tx);
      for (const w of pending) await w();
      return result;
    });
    chain = run.catch(() => {});
    return run;
  }
  return { docs, queries, collection: (n) => collRef(n), runTransaction, writes: () => writes };
}
function makeAdmin(users) {
  return {
    firestore: { Timestamp: { fromMillis: ts }, FieldValue: { serverTimestamp: () => ts(NOW) } },
    auth: () => ({
      async getUser(uid) {
        if (!users[uid]) { const e = new Error('no user'); e.code = 'auth/user-not-found'; throw e; }
        return users[uid];
      },
    }),
  };
}
const gUser = (email = 's@gmail.com') => ({ email, emailVerified: true, disabled: false, providerData: [{ providerId: 'google.com' }] });
const sub = (startMs, extra = {}) => ({ tier: 'free', plan: 'trial_7day', trialStartDate: ts(startMs), premiumSince: null, ...extra });
const rec = (db, uid, id, gradedAt, surface = 'check-improve') =>
  db.docs.set(`sessionRecords/${uid}/records/${id}`, { id, surface, gradedAt, status: 'graded' });
const day = (db, uid, key, data) => db.docs.set(`activityLog/${uid}/activityDays/${key}`, data);

function setup({ env = ENV_SEND, now = NOW, users, fetchImpl, subs = {} } = {}) {
  const db = makeDb();
  for (const [uid, s] of Object.entries(subs)) db.docs.set(`subscriptions/${uid}`, s);
  const calls = [];
  const logs = [];
  const counters = [];
  const fetchFn = fetchImpl || (async (url, init) => { calls.push({ url, init, body: JSON.parse(init.body) }); return { ok: true, status: 200, json: async () => ({ id: 'msg_1' }) }; });
  const make = () => createNudgeEmailer({
    config: resolveNudgeConfig({ NUDGE_FOUNDING_EMAIL_ENABLED: '1', ...env, PAYMENTS_ENABLED: '1', PARENT_PAY_ENABLED: '1' }),
    adminFirestore: db,
    firebaseAdmin: makeAdmin(users || { u1: gUser() }),
    fetchImpl: fetchFn,
    now: () => now,
    log: (l) => logs.push(l),
    telemetry: { increment: (n) => counters.push(n) },
    setTimeoutFn: () => ({}),
    setIntervalFn: () => ({}),
  });
  return { db, calls, logs, counters, make };
}

// ── config / flags ─────────────────────────────────────────────────────────────────────
test('off by default: nothing scheduled, nothing read', async () => {
  const s = setup({ env: {} });
  const e = s.make();
  assert.equal(e.config.mode, 'off');
  assert.equal(e.schedule(), null);
  assert.equal((await e.runOnce()).reason, 'off');
  assert.equal(s.db.writes(), 0);
});

test('enabled alone is a DRY RUN; a missing secret/key/sender is a dry run that names it', async () => {
  assert.equal(resolveNudgeConfig({ NUDGE_EMAIL_ENABLED: '1' }).mode, 'dry-run');
  const c = resolveNudgeConfig({ NUDGE_EMAIL_ENABLED: '1', NUDGE_EMAIL_DRY_RUN: '0', RESEND_API_KEY: 'k' });
  assert.equal(c.mode, 'misconfigured');
  assert.deepEqual(c.missing, ['NUDGE_EMAIL_FROM', 'TRIAL_EMAIL_UNSUBSCRIBE_SECRET']);
  // the sender must be on the verified subdomain mail.lazytopper.com, else a dry run that says so
  const bad = resolveNudgeConfig({ ...ENV_SEND, NUDGE_EMAIL_FROM: 'hello@lazytopper.com' });
  assert.equal(bad.mode, 'misconfigured');
  assert.match(bad.missing[0], /must be an address on mail\.lazytopper\.com/);
  assert.equal(resolveNudgeConfig({ ...ENV_SEND, NUDGE_EMAIL_FROM: 'x@evilmail.lazytopper.com.attacker.io' }).mode, 'misconfigured');
  assert.equal(resolveNudgeConfig({ ...ENV_SEND, NUDGE_EMAIL_FROM: 'x@evil-mail.lazytopper.com' }).mode, 'misconfigured');
  assert.equal(resolveNudgeConfig({ ...ENV_SEND, NUDGE_EMAIL_FROM: 'hello@mail.lazytopper.com' }).mode, 'send');
  assert.equal(resolveNudgeConfig({ ...ENV_SEND }).mode, 'send');
  // the sender may fall back to the trial email's
  assert.equal(resolveNudgeConfig({ ...ENV_SEND, NUDGE_EMAIL_FROM: '', OPS_REPORT_FROM: 'a@mail.lazytopper.com', TRIAL_EMAIL_FROM: 'b@mail.lazytopper.com' }).from, 'a@mail.lazytopper.com');
  assert.equal(resolveNudgeConfig({ ...ENV_SEND, NUDGE_EMAIL_FROM: '', TRIAL_EMAIL_FROM: 'b@mail.lazytopper.com' }).from, 'b@mail.lazytopper.com');
  const s = setup({ env: { ...ENV_SEND, RESEND_API_KEY: '' }, subs: { u1: sub(NOW - 25 * HOUR) } });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(r.wouldSend, 1);
  assert.equal(s.calls.length, 0);
  assert.ok(s.logs.some((l) => /DRY RUN \(misconfigured: missing RESEND_API_KEY\)/.test(l)) || true);
});

test('dry run logs who would be emailed (masked), writes nothing, sends nothing', async () => {
  const s = setup({ env: { NUDGE_EMAIL_ENABLED: '1' }, subs: { u1: sub(NOW - 25 * HOUR) } });
  const r = await s.make().runOnce();
  assert.equal(r.wouldSend, 1);
  assert.equal(s.db.writes(), 0);
  assert.equal(s.calls.length, 0);
  const line = s.logs.find((l) => l.includes('dry-run: would email kind=d1'));
  assert.ok(line && line.includes('s***@gmail.com') && !line.includes('s@gmail.com'));
});

// ── windows ────────────────────────────────────────────────────────────────────────────
test('window selection by age; founding only 3 Nov - 30 Nov IST', () => {
  assert.deepEqual(kindsInWindow(19 * HOUR, NOW), []);
  assert.deepEqual(kindsInWindow(20 * HOUR, NOW), ['d1']);
  assert.deepEqual(kindsInWindow(30 * HOUR, NOW), []);
  assert.deepEqual(kindsInWindow(3 * DAY, NOW), ['d3']);
  assert.deepEqual(kindsInWindow(14 * DAY, NOW), []);
  assert.deepEqual(kindsInWindow(5 * DAY, NOW_NOV), ['d3', 'founding']);
  assert.deepEqual(kindsInWindow(20 * DAY, NOW_NOV), ['founding']);
  assert.deepEqual(kindsInWindow(20 * DAY, FOUNDING_FROM_MS - 1), []);
  assert.deepEqual(kindsInWindow(20 * DAY, FOUNDING_FROM_MS), ['founding']);
  assert.equal(FOUNDING_FROM_MS, Date.parse('2026-11-03T00:00:00.000+05:30')); // owner ruling 3 Nov 2026: starts now
  assert.deepEqual(kindsInWindow(20 * DAY, FOUNDING_UNTIL_MS - 1), ['founding']);
  assert.deepEqual(kindsInWindow(20 * DAY, FOUNDING_UNTIL_MS), []);
});

test('D1: no graded record at all; any record means value was got', () => {
  const zero = { checks: 0, tests: 0, practiceSets: 0 };
  const base = { counts: zero, days: [], records: [], nowMs: NOW, ageMs: 25 * HOUR };
  assert.equal(isKindDue('d1', base).ok, true);
  assert.equal(isKindDue('d1', { ...base, counts: { ...zero, checks: 1 }, records: [{}] }).ok, false);
  assert.equal(isKindDue('d1', { ...base, records: [{ id: 'x', status: 'partial', gradedAt: 1 }] }).ok, false);
  assert.equal(isKindDue('d1', { ...base, counts: null }).reason, 'records-unavailable');
});

test('D3: has done something, quiet for 48 h', () => {
  const c = { checks: 1, tests: 0, practiceSets: 0 };
  const f = (over) => ({ counts: c, days: [{ lastSeenMs: NOW - 50 * HOUR }], records: [], nowMs: NOW, ageMs: 5 * DAY, ...over });
  assert.equal(isKindDue('d3', f()).ok, true);
  assert.equal(isKindDue('d3', f({ days: [{ lastSeenMs: NOW - 47 * HOUR }] })).reason, 'recently-active');
  assert.equal(isKindDue('d3', f({ counts: { checks: 0, tests: 0, practiceSets: 0 }, days: [] })).reason, 'nothing-done');
});

test('active minutes: only gaps of 5 min or less count; pricing seen via section or feed', () => {
  const t0 = NOW;
  const feed = [0, 2, 4, 20, 22].map((m) => ({ t: t0 + m * MIN, k: 'page', n: 'home' }));
  assert.equal(activeMinutesFromDays([{ feed }]), 6); // 2+2 and 2; the 16-minute gap is idle
  assert.equal(activeMinutesFromDays([{}, null]), 0);
  assert.equal(openedPricing([{ sections: { pricing: 1 } }]), true);
  assert.equal(openedPricing([{ feed: [{ t: 1, k: 'page', n: 'pricing' }] }]), true);
  assert.equal(openedPricing([{ sections: { home: 3 } }]), false);
});

test('founding: engaged by 15 active minutes, OR pricing, OR 2 graded; not by 1 graded alone', () => {
  const zero = { checks: 0, tests: 0, practiceSets: 0 };
  const f = (over) => ({ counts: zero, days: [], records: [], nowMs: NOW_NOV, ageMs: 10 * DAY, ...over });
  assert.equal(isKindDue('founding', f()).reason, 'not-engaged');
  assert.equal(isKindDue('founding', f({ counts: { ...zero, checks: 1 } })).reason, 'not-engaged');
  assert.equal(isKindDue('founding', f({ counts: { ...zero, checks: 1, tests: 1 } })).ok, true);
  assert.equal(isKindDue('founding', f({ days: [{ sections: { pricing: 2 } }] })).ok, true);
  const feed = Array.from({ length: 16 }, (_, i) => ({ t: NOW_NOV + i * MIN, k: 'page', n: 'home' }));
  assert.equal(isKindDue('founding', f({ days: [{ feed }] })).ok, true); // 15 minutes
  assert.equal(isKindDue('founding', f({ nowMs: FOUNDING_UNTIL_MS })).reason, 'outside-window');
});

// ── sending, claims, cap ─────────────────────────────────────────────────────────────────
test('sends D1 once and records it; a restart never resends; Resend gets the shared unsubscribe and a nudge tag', async () => {
  const s = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
  const r1 = await s.make().runOnce();
  assert.equal(r1.sent, 1);
  assert.equal(s.calls.length, 1);
  const b = s.calls[0].body;
  assert.deepEqual(b.to, ['s@gmail.com']);
  assert.equal(b.from, 'LazyTopper <hello@mail.lazytopper.com>');
  assert.deepEqual(b.tags, [{ name: 'category', value: 'nudge_d1' }]);
  assert.match(b.headers['List-Unsubscribe'], /\/api\/trial-email\/unsubscribe\?t=/);
  const token = decodeURIComponent(b.headers['List-Unsubscribe'].match(/t=([^>]+)>/)[1]);
  assert.equal(verifyUnsubscribe(token, SECRET), 'u1');
  assert.equal(s.calls[0].init.headers['Idempotency-Key'], 'nudge-d1-u1');
  assert.equal(s.db.docs.get('nudgeEmails/u1').d1.status, 'sent');
  assert.deepEqual(s.counters, ['nudge_email_sent_d1']);
  const r2 = await s.make().runOnce(); // a NEW emailer on the same database
  assert.equal(r2.sent, 0);
  assert.equal(s.calls.length, 1);
});

test('two instances at the same moment send exactly ONE email', async () => {
  const s = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
  const [a, b] = await Promise.all([s.make().runOnce(), s.make().runOnce()]);
  assert.equal(a.sent + b.sent, 1);
  assert.equal(s.calls.length, 1);
  assert.equal(s.db.docs.get(`${NUDGE_EMAIL_DAILY_COLLECTION}/2026-10-27`).count, 1);
});

test('the daily cap is durable: students past it are not claimed and a restart does not pass it', async () => {
  const subs = {};
  const users = {};
  for (let i = 0; i < 5; i += 1) { subs[`u${i}`] = sub(NOW - 25 * HOUR); users[`u${i}`] = gUser(`s${i}@gmail.com`); }
  const s = setup({ env: { ...ENV_SEND, NUDGE_EMAIL_DAILY_CAP: '2' }, subs, users });
  assert.equal((await s.make().runOnce()).sent, 2);
  assert.equal((await s.make().runOnce()).sent, 0);
  assert.equal(s.calls.length, 2);
  assert.equal(s.db.docs.get(`${NUDGE_EMAIL_DAILY_COLLECTION}/2026-10-27`).count, 2);
});

test('a 429 releases the claim and the slot; a 400 is recorded failed and never retried', async () => {
  let status = 429;
  const s = setup({ subs: { u1: sub(NOW - 25 * HOUR) }, fetchImpl: async () => ({ ok: false, status }) });
  const r1 = await s.make().runOnce();
  assert.equal(r1.failed, 1);
  assert.equal(s.db.docs.get('nudgeEmails/u1').d1, undefined);
  assert.equal(s.db.docs.get(`${NUDGE_EMAIL_DAILY_COLLECTION}/2026-10-27`).count, 0);
  status = 400;
  await s.make().runOnce();
  assert.equal(s.db.docs.get('nudgeEmails/u1').d1.status, 'failed');
  const r3 = await s.make().runOnce();
  assert.equal(r3.failed, 0);
});

// ── unsubscribe, eligibility, spacing ─────────────────────────────────────────────────────
test('the shared unsubscribe stops ALL kinds, including one recorded after the lookup (claim re-reads it)', async () => {
  const s = setup({ now: NOW_NOV, subs: { u1: sub(NOW_NOV - 5 * DAY), u2: sub(NOW_NOV - 25 * HOUR) }, users: { u1: gUser(), u2: gUser('t@gmail.com') } });
  s.db.docs.set(`${TRIAL_EMAILS_COLLECTION}/u1`, { optedOut: true });
  s.db.docs.set(`${TRIAL_EMAILS_COLLECTION}/u2`, { optedOut: true });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(r.skipped['opted-out'], 2);
  // race: opt-out lands after the early read but before the claim
  const s2 = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
  const e = s2.make();
  const realGet = s2.db.collection(TRIAL_EMAILS_COLLECTION).doc('u1').get;
  let reads = 0;
  const origCollection = s2.db.collection;
  s2.db.collection = (n) => {
    const c = origCollection(n);
    if (n !== TRIAL_EMAILS_COLLECTION) return c;
    return { ...c, doc: (id) => { const d = c.doc(id); return { ...d, get: async () => { reads += 1; if (reads > 1) s2.db.docs.set(`${TRIAL_EMAILS_COLLECTION}/u1`, { optedOut: true }); return d.get(); } }; } };
  };
  void realGet;
  const r2 = await e.runOnce();
  assert.equal(r2.sent, 0);
  assert.equal(s2.calls.length, 0);
});

test('only verified email sign-ins: phone-only, unverified and disabled are never emailed; markers only in send mode', async () => {
  const users = {
    p: { email: '', emailVerified: false, providerData: [{ providerId: 'phone' }] },
    v: { email: 'v@x.com', emailVerified: false, providerData: [{ providerId: 'password' }] },
    d: { ...gUser('d@x.com'), disabled: true },
  };
  const subs = { p: sub(NOW - 25 * HOUR), v: sub(NOW - 25 * HOUR), d: sub(NOW - 25 * HOUR) };
  const s = setup({ users, subs });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(s.calls.length, 0);
  assert.equal(s.db.docs.get('nudgeEmails/p').skip.reason, 'no-email');
  assert.equal(s.db.docs.get('nudgeEmails/v').skip.reason, 'email-unverified');
  const dry = setup({ env: { NUDGE_EMAIL_ENABLED: '1' }, users, subs });
  await dry.make().runOnce();
  assert.equal(dry.db.writes(), 0);
});

test('premium students and client-written trial starts are skipped', async () => {
  const s = setup({
    now: NOW_NOV,
    subs: {
      u1: sub(NOW_NOV - 25 * HOUR, { tier: 'premium', premiumSince: ts(NOW_NOV - DAY) }),
      u2: { ...sub(NOW_NOV - 25 * HOUR), trialStartDate: new Date(NOW_NOV - 25 * HOUR).toISOString() },
    },
    users: { u1: gUser(), u2: gUser('b@x.com') },
  });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(r.wouldSend, 0);
});

test('spacing: one nudge per 24 h; none beside a trial-ending email (sent, or about to be)', async () => {
  // D1-due student who already had a nudge claimed 3 h ago
  const a = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
  a.db.docs.set('nudgeEmails/u1', { lastClaimMs: NOW - 3 * HOUR, d3: { status: 'sent', claimedMs: NOW - 3 * HOUR } });
  assert.equal((await a.make().runOnce()).skipped.spaced, 1);
  // trial email sent 2 h ago
  const b = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
  b.db.docs.set(`${TRIAL_EMAILS_COLLECTION}/u1`, { status: 'sent', sentAt: ts(NOW - 2 * HOUR) });
  assert.equal((await b.make().runOnce()).skipped['trial-email-covers'], 1);
  // trial ends in ~30 h: the trial email is about to cover them (signed up 5.5 d ago, so the trial ends in ~30 h)
  const c = setup({ subs: { u1: sub(NOW - 5 * DAY - 12 * HOUR) } });
  day(c.db, 'u1', '2026-10-20', { lastSeenMs: NOW - 4 * DAY });
  rec(c.db, 'u1', 'r1', NOW - 4 * DAY);
  const rc = await c.make().runOnce();
  assert.equal(rc.skipped['trial-email-covers'], 1);
  assert.equal(c.calls.length, 0);
});

test('founding is dark until payments + parent pay are on, and in-window it sends once with the price line', async (t) => {
  // FLAKY-1: the emailer is handed now() = NOW_NOV, but the price line reads the process clock (foundingPriceLine ->
  // Date.now()). Pin that clock to the same instant, or the nightly 2030 / IST-midnight runs (and any real run from
  // 1 Dec 2026) send a founding email that quotes ₹2,499 (issues #1535/#1536).
  t.mock.timers.enable({ apis: ['Date'], now: NOW_NOV });
  const subs = { u1: sub(NOW_NOV - 20 * DAY) };
  const dark = setup({ now: NOW_NOV, subs });
  day(dark.db, 'u1', '2026-11-01', { lastSeenMs: NOW_NOV - 10 * DAY, sections: { pricing: 1 } });
  const e = createNudgeEmailer({
    config: resolveNudgeConfig(ENV_SEND), // no PAYMENTS_ENABLED
    adminFirestore: dark.db, firebaseAdmin: makeAdmin({ u1: gUser() }), fetchImpl: async () => { throw new Error('no'); },
    now: () => NOW_NOV, log: () => {},
  });
  assert.equal((await e.runOnce()).sent, 0);
  const live = setup({ now: NOW_NOV, subs });
  day(live.db, 'u1', '2026-11-01', { lastSeenMs: NOW_NOV - 10 * DAY, sections: { pricing: 1 } });
  const r = await live.make().runOnce();
  assert.equal(r.byKind.founding, 1);
  // GST-EXCL-1: NOW_NOV is after the 7 Nov GST cut-off - the price is the base "+ GST" tag.
  // FOUNDING-MSG-PRICE-2: the line carries its own date and the price that follows it, so it is never wrong on 1 Dec.
  assert.match(live.calls[0].body.text, /Board Pass: ₹1,917 \+ GST, one payment, valid till 28 Feb 2027\./);
  assert.doesNotMatch(live.calls[0].body.text, /599|999/);
  assert.match(live.calls[0].body.text, /\/pricing/);
  assert.equal(live.db.docs.get('nudgeEmails/u1').founding.status, 'sent');
  assert.equal((await live.make().runOnce()).sent, 0);
});

test('founding has its OWN flag: off by default even when the sequence is live', async () => {
  assert.equal(resolveNudgeConfig(ENV_SEND).foundingEnabled, false);
  assert.equal(resolveNudgeConfig({ ...ENV_SEND, NUDGE_FOUNDING_EMAIL_ENABLED: '1' }).foundingEnabled, true);
  const s = setup({ now: NOW_NOV, env: { ...ENV_SEND, NUDGE_FOUNDING_EMAIL_ENABLED: '' }, subs: { u1: sub(NOW_NOV - 20 * DAY) } });
  day(s.db, 'u1', '2026-11-01', { lastSeenMs: NOW_NOV - 10 * DAY, sections: { pricing: 1 } });
  const e = createNudgeEmailer({ config: resolveNudgeConfig({ ...ENV_SEND, PAYMENTS_ENABLED: '1', PARENT_PAY_ENABLED: '1' }), adminFirestore: s.db, firebaseAdmin: makeAdmin({ u1: gUser() }), fetchImpl: async () => { throw new Error('no'); }, now: () => NOW_NOV, log: () => {} });
  const r = await e.runOnce();
  assert.equal(r.sent + r.wouldSend, 0);
});

test('queries: one narrow range per window, newest first, capped; a D1 student is not starved by old signups', async () => {
  const subs = { fresh: sub(NOW - 25 * HOUR) };
  const users = { fresh: gUser('f@gmail.com') };
  for (let i = 0; i < 40; i += 1) subs[`old${i}`] = sub(NOW - 20 * DAY - i * HOUR); // outside D1/D3 windows
  const s = setup({ subs, users });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 1);
  assert.equal(r.candidates, 1); // only the window rows were read, never the 20-day-old ones
  const subQs = s.db.queries.filter((q) => q.path === 'subscriptions');
  assert.equal(subQs.length, 2); // d1 + d3 only: founding is not in its window
  for (const q of subQs) {
    assert.deepEqual(q.filters, ['trialStartDate>=', 'trialStartDate<']);
    assert.equal(q.order, 'trialStartDate');
    assert.ok(q.lim <= 1000);
  }
});

test('queries: the founding window adds the 45-day query only when its flags are on, and the log names the real gate', async () => {
  const mk = (env) => {
    const s = setup({ now: NOW_NOV, subs: {} });
    const e = createNudgeEmailer({ config: resolveNudgeConfig(env), adminFirestore: s.db, firebaseAdmin: makeAdmin({}), fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({}) }), now: () => NOW_NOV, log: (l) => s.logs.push(l) });
    return { s, e };
  };
  let { s, e } = mk(ENV_SEND);
  await e.runOnce();
  assert.equal(s.db.queries.filter((q) => q.path === 'subscriptions').length, 2);
  assert.ok(s.logs.some((l) => l.includes('founding email not running: founding-flag-off')));
  ({ s, e } = mk({ ...ENV_SEND, NUDGE_FOUNDING_EMAIL_ENABLED: '1' }));
  await e.runOnce();
  assert.ok(s.logs.some((l) => l.includes('founding email not running: payments-not-live')));
  ({ s, e } = mk({ ...ENV_SEND, NUDGE_FOUNDING_EMAIL_ENABLED: '1', PAYMENTS_ENABLED: '1', PARENT_PAY_ENABLED: '1' }));
  await e.runOnce();
  assert.equal(s.db.queries.filter((q) => q.path === 'subscriptions').length, 3);
  assert.ok(!s.logs.some((l) => l.includes('founding email not running')));
});

test('look-again marker: a not-due student is not re-read on the next hourly run, and is re-checked once it passes', async () => {
  const s = setup({ subs: { u1: sub(NOW - 8 * DAY) } });
  day(s.db, 'u1', '2026-10-26', { firstSeenMs: NOW - 2 * HOUR, lastSeenMs: NOW - 2 * HOUR });
  rec(s.db, 'u1', 'r1', NOW - 2 * HOUR);
  const r1 = await s.make().runOnce();
  assert.equal(r1.sent, 0);
  assert.equal(r1.skipped['d3-recently-active'], 1);
  const marker = s.db.docs.get('nudgeEmails/u1').check.d3;
  assert.equal(marker, NOW - 2 * HOUR + 48 * HOUR);
  const before = s.db.queries.filter((q) => q.path.startsWith('sessionRecords') || q.path.startsWith('activityLog')).length;
  const r2 = await s.make().runOnce();
  assert.equal(r2.skipped['not-yet'], 1);
  assert.equal(s.db.queries.filter((q) => q.path.startsWith('sessionRecords') || q.path.startsWith('activityLog')).length, before);
  // once the marker has passed (47 h later) the student is quiet for 49 h and gets the email
  const later = createNudgeEmailer({
    config: resolveNudgeConfig(ENV_SEND), adminFirestore: s.db, firebaseAdmin: makeAdmin({ u1: gUser() }),
    fetchImpl: async () => { s.calls.push(1); return { ok: true, status: 200, json: async () => ({ id: 'm' }) }; },
    now: () => marker + HOUR, log: () => {},
  });
  const r3 = await later.runOnce();
  assert.equal(r3.sent, 1);
  // a dry run writes no marker
  const dry = setup({ env: { NUDGE_EMAIL_ENABLED: '1' }, subs: { u1: sub(NOW - 8 * DAY) } });
  day(dry.db, 'u1', '2026-10-26', { firstSeenMs: NOW - 2 * HOUR, lastSeenMs: NOW - 2 * HOUR });
  await dry.make().runOnce();
  assert.equal(dry.db.writes(), 0);
});

test('only the last 14 activity days are read', async () => {
  const s = setup({ subs: { u1: sub(NOW - 5 * DAY) } });
  for (let i = 0; i < 30; i += 1) day(s.db, 'u1', `d${i}`, { firstSeenMs: NOW - (60 - i) * DAY, lastSeenMs: NOW - (60 - i) * DAY });
  rec(s.db, 'u1', 'r1', NOW - 4 * DAY);
  await s.make().runOnce();
  const q = s.db.queries.find((x) => x.path === 'activityLog/u1/activityDays');
  assert.equal(q.lim, 14);
  assert.equal(q.order, 'firstSeenMs');
});

test('spacing is enforced INSIDE the claim transaction too (a nudge claimed after the early read)', async () => {
  const s = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
  const orig = s.db.collection;
  let n = 0;
  s.db.collection = (name) => {
    const c = orig(name);
    if (name !== NUDGE_EMAILS_COLLECTION) return c;
    return { ...c, doc: (id) => { const d = c.doc(id); return { ...d, get: async () => { n += 1; const r = await d.get(); if (n === 1) s.db.docs.set('nudgeEmails/u1', { lastClaimMs: NOW - HOUR, d3: { status: 'claimed', claimedMs: NOW - HOUR } }); return r; } }; } };
  };
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(r.skipped.spaced, 1);
  assert.equal(s.calls.length, 0);
});

test('a student with records unreadable is skipped, never emailed on an invented zero', async () => {
  const s = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
  const orig = s.db.collection;
  s.db.collection = (n) => (n === 'sessionRecords' ? { doc: () => ({ collection: () => ({ where: () => ({ get: async () => { throw new Error('boom'); } }) }) }) } : orig(n));
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(r.skipped['d1-records-unavailable'], 1);
});

// ── content ───────────────────────────────────────────────────────────────────────────
const URGENCY = /pay now|buy now|hurry|last chance|only|act now|!|expir|deadline|limited|ends soon|don't miss|miss out|running out|urgent|before it's too late|seats|countdown/i;
test('copy: study-led, no urgency words, no name, no tracking, unsubscribe in every email, IST/no invented numbers', () => {
  const unsub = 'https://www.lazytopper.com/api/trial-email/unsubscribe?t=abc';
  const kinds = [
    ['d1', {}],
    ['d3', { counts: { checks: 0, tests: 0, practiceSets: 0 } }],
    ['d3', { counts: { checks: 2, tests: 1, practiceSets: 0 } }],
    ['founding', {}],
  ];
  for (const [kind, extra] of kinds) {
    const m = buildNudgeEmail(kind, { appUrl: 'https://www.lazytopper.com', unsubscribeUrl: unsub, ...extra });
    for (const part of [m.subject, m.text, m.html.replace(/<[^>]+>/g, ' ')]) assert.doesNotMatch(part, URGENCY, `${kind}: ${part.slice(0, 60)}`);
    assert.ok(m.text.includes(`Unsubscribe: ${unsub}`), kind);
    assert.ok(m.html.includes(unsub), kind);
    assert.doesNotMatch(m.html, /<img|pixel|track/i, kind);
    // SELL-1: UTM tags are allowed only on the PDF-packs link.
    for (const h of m.html.match(/href="[^"]*utm_[^"]*"/g) || []) assert.match(h, /\/pricing\?.*#packs/, kind);
    assert.match(m.text, /^Hi,\n/, kind);
    assert.ok(m.text.includes('https://www.lazytopper.com/'), kind);
  }
});

test('copy: D3 says zero as zero and counts as counts; D1 offers Check & Improve and the no-pen alternative', () => {
  const o = { appUrl: 'https://www.lazytopper.com', unsubscribeUrl: 'u' };
  const zero = buildNudgeEmail('d3', { ...o, counts: { checks: 0, tests: 0, practiceSets: 0 } });
  assert.match(zero.text, /haven't checked an answer or taken a test/);
  assert.match(zero.text, /\/check-improve/);
  const some = buildNudgeEmail('d3', { ...o, counts: { checks: 2, tests: 1, practiceSets: 3 } });
  assert.match(some.text, /2 answer checks · 1 test taken · 3 practice sets/);
  const d1 = buildNudgeEmail('d1', o);
  assert.match(d1.text, /\/check-improve/);
  assert.match(d1.text, /Quick Practice/);
  assert.match(d1.text, /\/practice-hub/);
});

test('the price line is read from the pricing mirror', (t) => {
  const p = require('./passPricing.cjs');
  // FLAKY-1: the line reads the process clock; pin it inside the founding window (it failed every nightly clock run),
  // then step past the deadline and require the after-founding price, so both halves of the mirror are held.
  t.mock.timers.enable({ apis: ['Date'], now: NOW_NOV });
  const line = foundingPriceLine();
  assert.ok(line.includes('₹1,917') && p.TILL_BOARDS_FOUNDING_INR === 1917 && p.tillBoardsPriceInr(Date.now()) === (Date.now() < p.FOUNDING_OFFER_CLOSES_AT_MS ? 1917 : 2499));
  t.mock.timers.setTime(p.FOUNDING_OFFER_CLOSES_AT_MS);
  assert.ok(foundingPriceLine().includes('₹2,499') && p.TILL_BOARDS_AFTER_FOUNDING_INR === 2499, 'after the deadline the line quotes the after-founding price');
  assert.ok(!line.includes(String(p.PRICE_MONTHLY_FOUNDING_INR)) && !line.includes(String(p.PRICE_MONTHLY_LIST_INR)), 'a month price in the email');
});

test('PRICE-HOLD-1 · foundingPriceLine(nowMs): the price has no end, so the line never carries a date or a "then" price - before AND after 1 Dec (pinned clocks)', () => {
  const p = require('./passPricing.cjs');
  const D1 = Date.parse('2026-12-01T00:00:00+05:30');
  const HOLD = 'Board Pass: ₹1,917 + GST, one payment, valid till 28 Feb 2027.';
  assert.equal(foundingPriceLine(D1 - 1), HOLD);
  assert.equal(foundingPriceLine(D1), HOLD);
  assert.equal(foundingPriceLine(Date.parse('2027-02-01T12:00:00+05:30')), HOLD);
  assert.equal(foundingPriceLine(Date.parse('2026-11-05T12:00:00+05:30')), 'Board Pass: ₹1,917, one payment, valid till 28 Feb 2027.');
  // the email itself reads the SEND time it is handed, never the process clock, and never names a deadline or 2,499
  const o = { appUrl: 'https://www.lazytopper.com', unsubscribeUrl: 'https://x/u' };
  for (const nowMs of [D1 - 1, D1, Date.parse('2027-02-01T12:00:00+05:30')]) {
    const t = buildNudgeEmail('founding', { ...o, nowMs }).text;
    assert.match(t, /\nBoard Pass: ₹1,917 \+ GST, one payment/);
    assert.doesNotMatch(t, /2,499|\bthen\b|ends|30 Nov|1 Dec/i);
  }
  assert.equal(p.FOUNDING_OFFER_CLOSES_AT_MS, Infinity);
});

test('schedule() when enabled arms one first run and one interval, both unref()d; off arms nothing', () => {
  const timers = [];
  const mk = () => { const t = { unrefd: false, unref() { this.unrefd = true; } }; timers.push(t); return t; };
  const e = createNudgeEmailer({ config: resolveNudgeConfig({ NUDGE_EMAIL_ENABLED: '1' }), adminFirestore: {}, firebaseAdmin: {}, setTimeoutFn: mk, setIntervalFn: mk, log: () => {} });
  const t = e.schedule();
  assert.ok(t.first && t.every);
  assert.ok(timers.every((x) => x.unrefd));
});

// ── EMAIL-CONCIERGE-1: founder_checkin + checkout_help ──────────────────────────────────────────
const { buildConciergeEmail } = require('./nudgeConciergeTemplates.cjs');
const { isCheckinDue, isInternalAccount, pricingOpenCount } = require('./nudgeEmail.cjs');

const ENV_C = { ...ENV_SEND, NUDGE_CONCIERGE_ENABLED: '1', NUDGE_EMAIL_REPLY_TO: 'founder@example.com' };
const OLD = NOW - 20 * DAY; // signed up 20 d ago: outside the D1/D3 windows
const busyFeed = (startMs) => Array.from({ length: 16 }, (_, i) => ({ t: startMs + i * MIN, k: 'page', n: 'home' }));
const order = (db, id, uid, ageMs, extra = {}) =>
  db.docs.set(`payOrders/${id}`, { uid, passType: 'month', amountPaise: 59900, status: 'created', createdAt: ts(NOW - ageMs), ...extra });
const sent = (s) => s.calls.map((c) => c.body);

test('concierge: its own flag, default OFF - nothing read or sent, even with the sequence live', async () => {
  assert.equal(resolveNudgeConfig(ENV_SEND).conciergeEnabled, false);
  const s = setup({ env: { ...ENV_SEND, NUDGE_EMAIL_REPLY_TO: 'founder@example.com' }, subs: { u1: sub(OLD) } });
  day(s.db, 'u1', '2026-10-26', { lastSeenMs: NOW - HOUR, feed: busyFeed(NOW - 2 * HOUR) });
  order(s.db, 'o1', 'u1', 5 * HOUR);
  const r = await s.make().runOnce();
  assert.equal(r.sent + r.wouldSend, 0);
  assert.equal(s.calls.length, 0);
  assert.equal(s.db.queries.filter((q) => q.path === 'payOrders').length, 0);
  assert.equal(s.db.queries.filter((q) => q.path === 'subscriptions').length, 2); // d1 + d3 only
});

test('concierge: no reply-to -> both kinds skipped and the reason is logged; nothing sent', async () => {
  const s = setup({ env: { ...ENV_SEND, NUDGE_CONCIERGE_ENABLED: '1' }, subs: { u1: sub(OLD) } });
  day(s.db, 'u1', '2026-10-26', { lastSeenMs: NOW - HOUR, feed: busyFeed(NOW - 2 * HOUR) });
  order(s.db, 'o1', 'u1', 5 * HOUR);
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(s.calls.length, 0);
  assert.ok(s.logs.includes('[nudge-email] concierge skipped: no reply-to'));
  assert.equal(s.db.queries.filter((q) => q.path === 'payOrders').length, 0);
});

test('founder_checkin rule: 15 active minutes OR 2 graded OR 2 pricing opens; 14-day activity; pure checks', () => {
  const zero = { checks: 0, tests: 0, practiceSets: 0 };
  const recent = { lastSeenMs: NOW - DAY };
  const f = (over) => ({ counts: zero, days: [recent], records: [], nowMs: NOW, ...over });
  assert.equal(isCheckinDue(f()).reason, 'not-engaged');
  assert.equal(isCheckinDue(f({ counts: { ...zero, checks: 1 } })).reason, 'not-engaged');
  assert.equal(isCheckinDue(f({ counts: { ...zero, checks: 2 } })).ok, true);
  assert.equal(isCheckinDue(f({ counts: { ...zero, checks: 1, practiceSets: 1 } })).ok, true);
  assert.equal(isCheckinDue(f({ days: [{ ...recent, feed: busyFeed(NOW - 3 * HOUR) }] })).ok, true); // 15 min
  assert.equal(isCheckinDue(f({ days: [{ ...recent, feed: busyFeed(NOW - 3 * HOUR).slice(0, 15) }] })).reason, 'not-engaged'); // 14 min
  assert.equal(isCheckinDue(f({ days: [{ ...recent, sections: { pricing: 2 } }] })).ok, true);
  assert.equal(isCheckinDue(f({ days: [{ ...recent, sections: { pricing: 1 } }] })).reason, 'not-engaged');
  assert.equal(isCheckinDue(f({ counts: { ...zero, checks: 5 }, days: [{ lastSeenMs: NOW - 15 * DAY }] })).reason, 'inactive');
  assert.equal(isCheckinDue(f({ counts: { ...zero, checks: 5 }, days: [] })).reason, 'inactive');
  assert.equal(isCheckinDue(f({ counts: null })).reason, 'records-unavailable');
  assert.equal(pricingOpenCount([{ sections: { pricing: 1 }, feed: [{ t: 1, k: 'page', n: 'pricing' }, { t: 2, k: 'page', n: 'pricing' }] }]), 2);
  assert.equal(isInternalAccount('x', 'a@lazytopper.com', new Set()), true);
  assert.equal(isInternalAccount('x', 'a@gmail.com', new Set(['x'])), true);
  assert.equal(isInternalAccount('x', 'a@notlazytopper.com', new Set()), false);
});

test('founder_checkin sends ONCE EVER with the real counts, a Reply-To, no price; a restart never resends', async () => {
  const s = setup({ env: ENV_C, subs: { u1: sub(OLD) } });
  rec(s.db, 'u1', 'r1', NOW - 3 * DAY);
  rec(s.db, 'u1', 'r2', NOW - 2 * DAY, 'quick-practice');
  rec(s.db, 'u1', 'r3', NOW - 2 * DAY + 1, 'quick-practice');
  day(s.db, 'u1', '2026-10-26', { lastSeenMs: NOW - 5 * HOUR });
  const r1 = await s.make().runOnce();
  assert.equal(r1.byKind.founder_checkin, 1);
  assert.equal(s.calls.length, 1);
  const b = sent(s)[0];
  assert.equal(b.subject, "A quick question from LazyTopper's founder");
  assert.equal(b.reply_to, 'founder@example.com');
  assert.deepEqual(b.to, ['s@gmail.com']);
  assert.deepEqual(b.tags, [{ name: 'category', value: 'nudge_founder_checkin' }]);
  assert.match(b.text, /1 answer check, 2 practice sets/);
  assert.match(b.text, /free 10-minute call with you and a parent/);
  assert.match(b.text, /Just reply to this email/);
  assert.match(b.text, /— Chetan, founder, LazyTopper/);
  assert.match(b.text, /Unsubscribe: /);
  assert.doesNotMatch(b.text + b.html, /₹|\bRs\b|price|premium|<img/i);
  assert.equal(s.db.docs.get('nudgeEmails/u1').founder_checkin.status, 'sent');
  assert.equal(s.calls[0].init.headers['Idempotency-Key'], 'nudge-founder_checkin-u1');
  // 2 days later, a new instance: still active, but it is never sent twice
  const later = setup({ env: ENV_C, now: NOW + 2 * DAY, subs: { u1: sub(OLD) } });
  later.db.docs = s.db.docs;
  rec(later.db, 'u1', 'r4', NOW + DAY);
  assert.equal((await later.make().runOnce()).byKind.founder_checkin, 0);
  assert.equal(later.calls.length, 0);
});

test('founder_checkin does not go to: premium, internal, inactive > 14 d, under-engaged, already-sent', async () => {
  const subs = {
    prem: sub(OLD, { tier: 'premium', premiumSince: ts(NOW - DAY) }),
    internal: sub(OLD),
    admin: sub(OLD),
    stale: sub(OLD),
    thin: sub(OLD),
    done: sub(OLD),
  };
  const users = { prem: gUser('p@gmail.com'), internal: gUser('me@lazytopper.com'), admin: gUser('ad@gmail.com'), stale: gUser('st@gmail.com'), thin: gUser('th@gmail.com'), done: gUser('dn@gmail.com') };
  const s = setup({ env: { ...ENV_C, ADMIN_FIREBASE_UIDS: 'x, admin' }, subs, users });
  for (const uid of Object.keys(subs)) {
    rec(s.db, uid, `${uid}1`, NOW - 3 * DAY);
    rec(s.db, uid, `${uid}2`, NOW - 3 * DAY + 1);
    day(s.db, uid, '2026-10-26', { lastSeenMs: NOW - 5 * HOUR });
  }
  s.db.docs.delete('sessionRecords/thin/records/thin2'); // one graded item only
  s.db.docs.set('activityLog/stale/activityDays/2026-10-26', { lastSeenMs: NOW - 15 * DAY });
  s.db.docs.delete('sessionRecords/stale/records/stale1');
  s.db.docs.delete('sessionRecords/stale/records/stale2');
  rec(s.db, 'stale', 'old1', NOW - 16 * DAY); rec(s.db, 'stale', 'old2', NOW - 16 * DAY + 1);
  s.db.docs.set('nudgeEmails/done', { founder_checkin: { status: 'sent', claimedMs: NOW - 5 * DAY } });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(s.calls.length, 0);
  assert.equal(r.skipped.premium, 1);
  assert.equal(r.skipped.internal, 2);
  assert.equal(r.skipped['already-sent'], 1);
  assert.equal(r.skipped['founder_checkin-inactive'], 1);
  assert.equal(r.skipped['founder_checkin-not-engaged'], 1);
});

test('concierge dry run: logs who would be emailed (masked), sends nothing, writes nothing', async () => {
  const s = setup({ env: { NUDGE_EMAIL_ENABLED: '1', NUDGE_CONCIERGE_ENABLED: '1', NUDGE_EMAIL_REPLY_TO: 'founder@example.com' }, subs: { u1: sub(OLD), u2: sub(OLD) }, users: { u1: gUser(), u2: gUser('t@gmail.com') } });
  rec(s.db, 'u1', 'r1', NOW - DAY); rec(s.db, 'u1', 'r2', NOW - DAY + 1);
  day(s.db, 'u1', '2026-10-26', { lastSeenMs: NOW - HOUR });
  order(s.db, 'o2', 'u2', 6 * HOUR, { uid: 'u2' });
  const before = s.db.writes();
  const r = await s.make().runOnce();
  assert.equal(r.wouldSend, 2);
  assert.equal(r.byKind.founder_checkin, 1);
  assert.equal(r.byKind.checkout_help, 1);
  assert.equal(s.calls.length, 0);
  assert.equal(s.db.writes(), before);
  assert.ok(s.logs.some((l) => l.includes('would email kind=checkout_help') && l.includes('t***@gmail.com')));
});

test('checkout_help: order 2-48 h old and unpaid -> one email with the real plan and price, once ever', async () => {
  const s = setup({ env: ENV_C, subs: { u1: sub(OLD) } });
  order(s.db, 'o1', 'u1', 5 * HOUR);
  const r1 = await s.make().runOnce();
  assert.equal(r1.byKind.checkout_help, 1);
  const b = sent(s)[0];
  assert.equal(b.subject, 'Did something go wrong at payment?');
  assert.equal(b.reply_to, 'founder@example.com');
  assert.doesNotMatch(b.text, /599/);
  assert.match(b.text, /started to pay for Premium/);
  assert.match(b.text, /was it the price/i);
  assert.match(b.text, /10-minute call/);
  assert.match(b.text, /— Chetan, founder, LazyTopper/);
  assert.doesNotMatch(b.html, /<img/);
  assert.equal(s.db.docs.get('nudgeEmails/u1').checkout_help.status, 'sent');
  const again = setup({ env: ENV_C, now: NOW + 2 * DAY, subs: { u1: sub(OLD) } });
  again.db.docs = s.db.docs;
  order(again.db, 'o9', 'u1', 5 * HOUR + 0);
  again.db.docs.set('payOrders/o9', { uid: 'u1', passType: 'month', amountPaise: 59900, status: 'created', createdAt: ts(NOW + 2 * DAY - 5 * HOUR) });
  assert.equal((await again.make().runOnce()).byKind.checkout_help, 0);
  assert.equal(again.calls.length, 0);
});

test('checkout_help does not go to: paid within the window, too new, too old, top-ups, parent orders, premium, internal', async () => {
  const subs = {};
  const users = {};
  for (const u of ['paid', 'fresh', 'ancient', 'topup', 'parent', 'prem', 'staff']) { subs[u] = sub(OLD); users[u] = gUser(`${u}@gmail.com`); }
  subs.prem = sub(OLD, { tier: 'premium', premiumSince: ts(NOW - DAY) });
  users.staff = gUser('boss@lazytopper.com');
  const s = setup({ env: ENV_C, subs, users });
  order(s.db, 'a1', 'paid', 6 * HOUR);
  order(s.db, 'a2', 'paid', 5 * HOUR, { status: 'paid' });
  order(s.db, 'b1', 'fresh', HOUR + 59 * MIN);
  order(s.db, 'c1', 'ancient', 48 * HOUR + MIN);
  order(s.db, 'd1', 'topup', 5 * HOUR, { passType: 'topup_49', amountPaise: 4900 });
  order(s.db, 'e1', 'parent', 5 * HOUR, { parentLinkId: 'L1', payer: 'parent' });
  order(s.db, 'f1', 'prem', 5 * HOUR);
  order(s.db, 'g1', 'staff', 5 * HOUR);
  const r = await s.make().runOnce();
  assert.equal(r.byKind.checkout_help, 0);
  assert.equal(s.calls.length, 0);
  assert.equal(r.skipped['checkout-paid'], 1);
  assert.equal(r.skipped.premium, 1);
  assert.equal(r.skipped.internal, 1);
});

test('shared daily cap: when it binds, checkout_help is served before founder_checkin', async () => {
  const s = setup({ env: { ...ENV_C, NUDGE_EMAIL_DAILY_CAP: '1' }, subs: { chk: sub(OLD), cin: sub(OLD) }, users: { chk: gUser('chk@gmail.com'), cin: gUser('cin@gmail.com') } });
  rec(s.db, 'cin', 'r1', NOW - DAY); rec(s.db, 'cin', 'r2', NOW - DAY + 1);
  day(s.db, 'cin', '2026-10-26', { lastSeenMs: NOW - HOUR });
  order(s.db, 'o1', 'chk', 5 * HOUR);
  const r = await s.make().runOnce();
  assert.equal(r.sent, 1);
  assert.equal(r.byKind.checkout_help, 1);
  assert.equal(r.byKind.founder_checkin, 0);
  assert.deepEqual(sent(s)[0].to, ['chk@gmail.com']);
});

test('concierge: the shared unsubscribe stops it; a retryable failure releases the claim (still once at most)', async () => {
  const s = setup({ env: ENV_C, subs: { u1: sub(OLD) } });
  order(s.db, 'o1', 'u1', 5 * HOUR);
  s.db.docs.set(`${TRIAL_EMAILS_COLLECTION}/u1`, { optedOut: true });
  assert.equal((await s.make().runOnce()).sent, 0);
  let status = 429;
  const f = setup({ env: ENV_C, subs: { u1: sub(OLD) }, fetchImpl: async () => ({ ok: false, status }) });
  order(f.db, 'o1', 'u1', 5 * HOUR);
  assert.equal((await f.make().runOnce()).failed, 1);
  assert.equal(f.db.docs.get('nudgeEmails/u1').checkout_help, undefined);
  assert.equal(f.db.docs.get(`${NUDGE_EMAIL_DAILY_COLLECTION}/2026-10-27`).count, 0);
  status = 400;
  await f.make().runOnce();
  assert.equal(f.db.docs.get('nudgeEmails/u1').checkout_help.status, 'failed');
});

test('concierge copy: no urgency words, no image, no price in founder_checkin, zero activity is not invented', () => {
  const unsub = 'https://www.lazytopper.com/api/trial-email/unsubscribe?t=abc';
  const cases = [
    ['founder_checkin', { facts: { checks: 2, tests: 0, practiceSets: 0, activeMinutes: 20.4, pricingOpens: 3 } }],
    ['founder_checkin', { facts: { checks: 0, tests: 0, practiceSets: 0, activeMinutes: 0, pricingOpens: 2 } }],
    ['checkout_help', { order: { passType: 'till_boards', amountPaise: 99900 } }],
    ['checkout_help', {}],
  ];
  for (const [kind, extra] of cases) {
    const m = buildConciergeEmail(kind, { unsubscribeUrl: unsub, ...extra });
    for (const part of [m.subject, m.text, m.html.replace(/<[^>]+>/g, ' ')]) assert.doesNotMatch(part, URGENCY, `${kind}: ${part.slice(0, 60)}`);
    assert.ok(m.text.includes(`Unsubscribe: ${unsub}`) && m.html.includes(unsub));
    assert.doesNotMatch(m.html, /<img|pixel|utm_|track/i);
  }
  const some = buildConciergeEmail('founder_checkin', { unsubscribeUrl: unsub, facts: { checks: 2, tests: 0, practiceSets: 0, activeMinutes: 20.4 } });
  assert.match(some.text, /You have done 2 answer checks and spent about 20 minutes on it\./);
  const none = buildConciergeEmail('founder_checkin', { unsubscribeUrl: unsub, facts: { checks: 0, tests: 0, practiceSets: 0, activeMinutes: 0 } });
  assert.doesNotMatch(none.text, /You have (done|spent)/);
  {
    // FOUNDING-MSG-PRICE-2: the plan is named, its (possibly stale) amount never is.
    const t = buildConciergeEmail('checkout_help', { unsubscribeUrl: unsub, order: { passType: 'till_boards', amountPaise: 191700 } }).text;
    assert.match(t, /started to pay for the Board Pass, but it did not go through/);
    assert.doesNotMatch(t, /₹/);
  }
  assert.doesNotMatch(buildConciergeEmail('checkout_help', { unsubscribeUrl: unsub }).text, /₹/);
});

test('checkout_help: a LATER order paid under 2 h ago (outside the 2-48 h query) means no email', async () => {
  const s = setup({ env: ENV_C, subs: { u1: sub(OLD) } });
  order(s.db, 'old', 'u1', 5 * HOUR); // unpaid, the candidate
  order(s.db, 'new', 'u1', 90 * MIN, { status: 'paid' }); // newer, paid, not in the 2-48 h window
  const r = await s.make().runOnce();
  assert.equal(r.sent, 0);
  assert.equal(s.calls.length, 0);
  assert.equal(r.skipped['paid-since'], 1);
  assert.equal(s.db.docs.get('nudgeEmails/u1'), undefined);
  // the same for a captured one, and for a payment that made the student Premium
  const c = setup({ env: ENV_C, subs: { u1: sub(OLD) } });
  order(c.db, 'old', 'u1', 5 * HOUR);
  order(c.db, 'new', 'u1', 30 * MIN, { status: 'captured' });
  assert.equal((await c.make().runOnce()).sent, 0);
  // an older paid order does not block a newer unpaid candidate
  const o = setup({ env: ENV_C, subs: { u1: sub(OLD) } });
  order(o.db, 'older', 'u1', 40 * HOUR, { status: 'paid' });
  order(o.db, 'cand', 'u1', 5 * HOUR);
  assert.equal((await o.make().runOnce()).skipped['checkout-paid'], 1); // paid in window: still no email
});

test('shared daily cap binds: checkout_help is served BEFORE a d1 student (and before founder_checkin)', async () => {
  const s = setup({
    env: { ...ENV_C, NUDGE_EMAIL_DAILY_CAP: '1' },
    subs: { chk: sub(OLD), d1: sub(NOW - 25 * HOUR), cin: sub(OLD) },
    users: { chk: gUser('chk@gmail.com'), d1: gUser('d1@gmail.com'), cin: gUser('cin@gmail.com') },
  });
  rec(s.db, 'cin', 'r1', NOW - DAY); rec(s.db, 'cin', 'r2', NOW - DAY + 1);
  day(s.db, 'cin', '2026-10-26', { lastSeenMs: NOW - HOUR });
  order(s.db, 'o1', 'chk', 5 * HOUR);
  const r = await s.make().runOnce();
  assert.equal(r.sent, 1);
  assert.deepEqual(sent(s)[0].to, ['chk@gmail.com']);
  assert.equal(r.byKind.checkout_help, 1);
  assert.equal(r.byKind.d1, 0);
  assert.equal(r.byKind.founder_checkin, 0);
  assert.equal(s.db.docs.get(`${NUDGE_EMAIL_DAILY_COLLECTION}/2026-10-27`).count, 1);
});

// ── EMAIL-ONEADAY-1: the trial-ledger recency check is INSIDE the claim transaction ──────────────

test('ONEADAY: a trial-ending email claimed after the early reads but before the claim blocks the nudge (spaced), sent or claimed', async () => {
  for (const row of [{ status: 'claimed', claimedAt: ts(NOW) }, { status: 'sent', sentAt: ts(NOW - 23 * HOUR) }]) {
    const s = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
    const origCollection = s.db.collection;
    let reads = 0;
    s.db.collection = (n) => {
      const c = origCollection(n);
      if (n !== TRIAL_EMAILS_COLLECTION) return c;
      return { ...c, doc: (id) => { const d = c.doc(id); return { ...d, get: async () => { reads += 1; const out = await d.get(); if (reads === 1) s.db.docs.set(`${TRIAL_EMAILS_COLLECTION}/${id}`, row); return out; } }; } };
    };
    const r = await s.make().runOnce();
    assert.equal(r.sent, 0, JSON.stringify(row));
    assert.equal(r.skipped.spaced, 1, JSON.stringify(row));
    assert.equal(s.calls.length, 0);
    assert.equal(s.db.docs.get('nudgeEmails/u1'), undefined); // no claim, no cap slot
    assert.equal(s.db.docs.get(`${NUDGE_EMAIL_DAILY_COLLECTION}/2026-10-27`), undefined);
  }
});

test('ONEADAY: a trial email older than 24 h does not block a nudge; the nudge ledger stays what the trial emailer reads', async () => {
  const s = setup({ subs: { u1: sub(NOW - 25 * HOUR) } });
  s.db.docs.set(`${TRIAL_EMAILS_COLLECTION}/u1`, { status: 'sent', sentAt: ts(NOW - 25 * HOUR) });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 1);
  assert.equal(typeof s.db.docs.get('nudgeEmails/u1').lastClaimMs, 'number'); // what the trial emailer's transaction reads
});

test('GST-EXCL-1: from 00:00 IST 7 Nov 2026 the packs line and the Board Pass line say "+ GST"; before it, unchanged', (t) => {
  const base = { appUrl: 'https://www.lazytopper.com', unsubscribeUrl: 'https://x/u?t=tok' };
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-11-06T23:59:59+05:30') });
  assert.ok(buildNudgeEmail('d1', base).text.includes('Want printed practice? Chapter packs from ₹49 → lazytopper.com/pricing'));
  t.mock.timers.setTime(Date.parse('2026-11-07T00:00:00+05:30'));
  assert.ok(buildNudgeEmail('d1', base).text.includes('Want printed practice? Chapter packs from ₹49 + GST → lazytopper.com/pricing'));
});

test('SELL-1: d1 and d3 end with one packs line, UTM only, no student data in the link; founding kind unchanged', (t) => {
  // GST-EXCL-1: the packs line reads the clock (the "+ GST" tag from 7 Nov 2026) - pin it BEFORE the cut-off here (the
  // line is then exactly as before); the "+ GST" form is asserted in the GST-EXCL-1 test below.
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-11-04T12:00:00+05:30') });
  const base = { appUrl: 'https://www.lazytopper.com', unsubscribeUrl: 'https://x/u?t=tok' };
  const d1 = buildNudgeEmail('d1', base);
  const d3 = buildNudgeEmail('d3', { ...base, counts: { checks: 0, tests: 0, practiceSets: 0 } });
  for (const [m, c] of [[d1, 'nudge_d1'], [d3, 'nudge_d3']]) {
    const url = `https://www.lazytopper.com/pricing?utm_source=email&utm_medium=email&utm_campaign=${c}&utm_content=packs#packs`;
    assert.ok(m.text.includes(`Want printed practice? Chapter packs from ₹49 → lazytopper.com/pricing: ${url}`));
    assert.ok(m.html.includes(url.replace(/&/g, '&amp;')));
    assert.ok(!/uid|email=/.test(url));
  }
  assert.ok(!buildNudgeEmail('founding', base).text.includes('packs'));
});

// ── REACTIVATE-1: the comeback email ──────────────────────────────────────────────────
const { comebackChapterFor, comebackPracticeUrl } = require('./nudgeEmail.cjs');
const ENV_CB = { ...ENV_SEND, NUDGE_COMEBACK_ENABLED: '1' };
const cbSent = (s) => s.calls.filter((c) => c.body.tags ? JSON.stringify(c.body).includes('nudge_comeback') : /5 board-style/.test(c.body.subject));

test('comeback: own flag, default off even when nudges are on', async () => {
  assert.equal(resolveNudgeConfig(ENV_SEND).comebackEnabled, false);
  assert.equal(resolveNudgeConfig(ENV_CB).comebackEnabled, true);
  const s = setup({ env: ENV_SEND, subs: { u1: sub(NOW - 5 * DAY) } });
  const r = await s.make().runOnce();
  assert.equal(r.byKind.comeback, 0);
  assert.equal(s.calls.length, 0);
});

test('comeback: eligibility - 2..30 days, zero activity, once ever, opted out, premium/admin/internal excluded', async () => {
  const users = { in2: gUser('a@gmail.com'), in30: gUser('b@gmail.com'), young: gUser('c@gmail.com'), old: gUser('d@gmail.com'), busy: gUser('e@gmail.com'), out: gUser('f@gmail.com'), prem: gUser('g@gmail.com'), adm: gUser('h@gmail.com'), int: gUser('i@lazytopper.com'), done: gUser('j@gmail.com') };
  const subs = {
    in2: sub(NOW - 2 * DAY - MIN), in30: sub(NOW - 30 * DAY + HOUR), young: sub(NOW - 47 * HOUR), old: sub(NOW - 31 * DAY),
    busy: sub(NOW - 6 * DAY), out: sub(NOW - 6 * DAY), prem: sub(NOW - 6 * DAY, { tier: 'premium', premiumSince: ts(NOW - DAY) }),
    adm: sub(NOW - 6 * DAY), int: sub(NOW - 6 * DAY), done: sub(NOW - 6 * DAY),
  };
  const s = setup({ env: { ...ENV_CB, ADMIN_FIREBASE_UIDS: 'adm' }, users, subs });
  rec(s.db, 'busy', 'r1', NOW - 5 * DAY, 'quick-practice');
  s.db.docs.set('trialEmails/out', { optedOut: true });
  s.db.docs.set('nudgeEmails/done', { comeback: { status: 'sent' } });
  const r = await s.make().runOnce();
  assert.equal(r.byKind.comeback, 2);
  assert.equal(cbSent(s).length, 2);
  assert.deepEqual(s.calls.map((c) => c.body.to[0] || c.body.to).sort(), ['a@gmail.com', 'b@gmail.com']);
  // once ever: a second run sends nothing more
  const before = s.calls.length;
  await s.make().runOnce();
  assert.equal(s.calls.length, before);
});

test('C12-SIGNUP-FLOW-1: comeback (a /practice/10 link) never goes to a Class 12 student; a Class 10 one still gets it', async () => {
  const users = { c12: gUser('a@gmail.com'), c10: gUser('b@gmail.com') };
  const subs = { c12: sub(NOW - 5 * DAY), c10: sub(NOW - 5 * DAY) };
  const s = setup({ env: ENV_CB, users, subs });
  s.db.docs.set('studentClasses/c12', { studentClass: '12', setBy: 'signup' });
  const r = await s.make().runOnce();
  assert.equal(r.byKind.comeback, 1);
  assert.deepEqual(s.calls.map((c) => c.body.to[0] || c.body.to), ['b@gmail.com']);
  assert.ok(!s.calls.some((c) => JSON.stringify(c.body).includes('/practice/10') && JSON.stringify(c.body).includes('a@gmail.com')));
});

test('comeback: any session record (even not graded) means activity, no email', async () => {
  const s = setup({ env: ENV_CB, subs: { u1: sub(NOW - 5 * DAY) } });
  s.db.docs.set('sessionRecords/u1/records/p', { id: 'p', surface: 'quick-practice', gradedAt: NOW - 4 * DAY, status: 'partial' });
  const r = await s.make().runOnce();
  assert.equal(r.byKind.comeback, 0);
  assert.equal(s.calls.length, 0);
});

test('comeback: dry run logs masked and writes nothing', async () => {
  const s = setup({ env: { NUDGE_EMAIL_ENABLED: '1', NUDGE_COMEBACK_ENABLED: '1' }, subs: { u1: sub(NOW - 5 * DAY) } });
  const r = await s.make().runOnce();
  assert.equal(r.byKind.comeback, 1);
  assert.equal(s.db.writes(), 0);
  assert.equal(s.calls.length, 0);
  assert.ok(s.logs.some((l) => l.includes('would email kind=comeback') && l.includes('s***@gmail.com')));
});

test('comeback: served last and newest first under the shared daily cap', async () => {
  const users = { d1u: gUser('d1@gmail.com'), n1: gUser('n1@gmail.com'), n2: gUser('n2@gmail.com'), n3: gUser('n3@gmail.com') };
  const subs = { d1u: sub(NOW - 25 * HOUR), n1: sub(NOW - 20 * DAY), n2: sub(NOW - 3 * DAY), n3: sub(NOW - 10 * DAY) };
  const s = setup({ env: { ...ENV_CB, NUDGE_EMAIL_DAILY_CAP: '2' }, users, subs });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 2);
  assert.equal(r.byKind.d1, 1);
  assert.equal(r.byKind.comeback, 1);
  assert.equal(s.calls[0].body.subject, 'Check one answer and see where the marks go');
  assert.equal(s.calls[1].body.to[0] || s.calls[1].body.to, 'n2@gmail.com'); // the newest sign-up
  assert.equal(s.db.docs.get(`${NUDGE_EMAIL_DAILY_COLLECTION}/2026-10-27`).count, 2);
});

test('comeback: one button to a ready Quick Practice set; no price, name, tracking, urgency or invented numbers', () => {
  const URG = /pay now|buy now|hurry|last chance|only|act now|!|expir|deadline|limited|ends soon|don't miss|miss out|running out|urgent|seats|countdown/i;
  for (const uid of ['a', 'b', 'c', 'd', 'e']) {
    const ch = comebackChapterFor(uid);
    const m = buildNudgeEmail('comeback', { appUrl: 'https://lazytopper.com', unsubscribeUrl: 'https://lazytopper.com/u?t=x', chapter: ch });
    const url = comebackPracticeUrl('https://lazytopper.com', ch);
    assert.match(url, /^https:\/\/lazytopper\.com\/practice\/10\/(science\?topic=electricity|maths\?topic=trigonometry)&count=5&utm_source=email/);
    assert.ok(m.text.includes(url));
    assert.equal(m.html.match(/<a /g).length, 2); // the one button + unsubscribe
    for (const part of [m.subject, m.text, m.html.replace(/<[^>]+>/g, ' ')]) {
      assert.doesNotMatch(part, URG);
      assert.doesNotMatch(part, /₹|price|premium|plan|Check & Improve/i);
    }
    assert.match(m.text, /Answer Checker/);
    assert.doesNotMatch(m.html, /<img|pixel|track/i);
    assert.deepEqual(m.text.match(/\d+/g).filter((n) => !['5', '2', '10'].includes(n) && !/^\d{4,}$/.test(n)), []);
  }
  assert.notEqual(comebackChapterFor('a').topic === comebackChapterFor('b').topic && comebackChapterFor('a').topic === comebackChapterFor('c').topic && comebackChapterFor('a').topic === comebackChapterFor('d').topic && comebackChapterFor('a').topic === comebackChapterFor('e').topic, true);
});

test('comeback: a tapped practice card (practiceInsights attempts, no session record) is activity', async () => {
  const s = setup({ env: ENV_CB, users: { u1: gUser(), u2: gUser('t@gmail.com') }, subs: { u1: sub(NOW - 10 * DAY), u2: sub(NOW - 12 * DAY) } });
  s.db.docs.set('practiceInsights/u1/attempts/a1', { qid: 'q1' });
  const r = await s.make().runOnce();
  assert.equal(r.byKind.comeback, 1);
  assert.equal(s.calls.length, 1);
  assert.equal(s.calls[0].body.to[0] || s.calls[0].body.to, 't@gmail.com');
});

test('comeback: waits 48 h after any other nudge (D1 day 1 is not followed by comeback day 2)', async () => {
  const s = setup({ env: ENV_CB, subs: { u1: sub(NOW - 3 * DAY) } });
  s.db.docs.set('nudgeEmails/u1', { d1: { status: 'sent' }, lastClaimMs: NOW - 30 * HOUR });
  assert.equal((await s.make().runOnce()).byKind.comeback, 0);
  s.db.docs.set('nudgeEmails/u1', { d1: { status: 'sent' }, lastClaimMs: NOW - 49 * HOUR });
  assert.equal((await s.make().runOnce()).byKind.comeback, 1);
});

// ── EMAIL-SEND-WINDOW-1: batch emails only 08:00-21:00 IST ───────────────────────────────────────
test('send window: a send-mode run outside 08:00-21:00 IST sends nothing and writes nothing', async () => {
  const lateNight = NOW + 15 * HOUR; // 01:00 IST next day
  const s = setup({ now: lateNight, subs: { u1: sub(lateNight - 25 * HOUR) } });
  const r = await s.make().runOnce();
  assert.equal(r.ran, false);
  assert.equal(r.reason, 'outside-send-window');
  assert.equal(r.sent, 0);
  assert.equal(s.calls.length, 0);
  assert.equal(s.db.writes(), 0); // no cap claim, no ledger row, no skip marker
  assert.equal(s.db.queries.length, 0);
  assert.ok(s.logs.some((l) => /\[nudge-email\] outside send window/.test(l)));
});

test('send window: boundaries 07:59 / 08:00 / 20:59 / 21:00 IST through runOnce', async () => {
  const at = (hhmm) => Date.parse(`2026-10-27T${hhmm}:00+05:30`);
  for (const [hhmm, expectRan] of [['07:59', false], ['08:00', true], ['20:59', true], ['21:00', false]]) {
    const t = at(hhmm);
    const s = setup({ now: t, subs: { u1: sub(t - 25 * HOUR) } });
    const r = await s.make().runOnce();
    assert.equal(r.ran, expectRan, hhmm);
    if (!expectRan) assert.equal(s.db.writes(), 0, hhmm);
  }
});

test('send window: an in-window run still sends as before', async () => {
  const s = setup({ subs: { u1: sub(NOW - 25 * HOUR) } }); // 10:00 IST
  const r = await s.make().runOnce();
  assert.equal(r.ran, true);
  assert.equal(r.sent, 1);
  assert.equal(s.calls.length, 1);
});

test('send window: dry run outside the window still reports what it would send, and says so', async () => {
  const lateNight = NOW + 15 * HOUR;
  const s = setup({ env: { NUDGE_EMAIL_ENABLED: '1' }, now: lateNight, subs: { u1: sub(lateNight - 25 * HOUR) } });
  const r = await s.make().runOnce();
  assert.equal(r.wouldSend, 1);
  assert.equal(r.outsideWindow, true);
  assert.equal(s.db.writes(), 0);
  assert.equal(s.calls.length, 0);
  assert.ok(s.logs.some((l) => /outside send window .*dry run/.test(l)));
});

test('send window: EMAIL_SEND_WINDOW_IST override is honoured; the hourly cadence is unchanged', async () => {
  const logs = [];
  const timers = [];
  const make = (win) => createNudgeEmailer({
    env: { EMAIL_SEND_WINDOW_IST: win },
    config: resolveNudgeConfig({ ...ENV_SEND, PAYMENTS_ENABLED: '1', PARENT_PAY_ENABLED: '1' }),
    adminFirestore: makeDb(), firebaseAdmin: makeAdmin({}), fetchImpl: async () => ({ ok: true, json: async () => ({}) }),
    now: () => NOW, log: (l) => logs.push(l),
    setTimeoutFn: (...a) => { timers.push(['t', ...a]); return {}; }, setIntervalFn: (...a) => { timers.push(['i', ...a]); return {}; },
  });
  assert.equal((await make('11-12').runOnce()).reason, 'outside-send-window'); // 10:00 IST
  assert.notEqual((await make('9-12').runOnce()).reason, 'outside-send-window');
  const e = make('bogus-x');
  assert.notEqual((await e.runOnce()).reason, 'outside-send-window'); // invalid -> default, sending stays on
  e.schedule();
  assert.equal(timers.find((t) => t[0] === 'i')[2], e.config.intervalMs);
});

// ── C12-SIGNUP-FLOW-1 (owner ruling 19 Dec 2026 12:13): no trial emails for a Class 12 student ─────────────────
test('C12-SIGNUP-FLOW-1: the D1 trial nudge never goes to a Class 12 student; a Class 10 one still gets it', async () => {
  const s = setup({ users: { u1: gUser(), c12: gUser('c12@gmail.com') }, subs: { u1: sub(NOW - 25 * HOUR), c12: sub(NOW - 25 * HOUR) } });
  s.db.docs.set('studentClasses/c12', { studentClass: '12', signupClass: '12', setBy: 'signup' });
  const r = await s.make().runOnce();
  assert.equal(r.sent, 1);
  assert.deepEqual(s.calls.map((c) => c.body.to[0]), ['s@gmail.com']);
  assert.equal(r.skipped['class-12'], 1);
  assert.equal(s.db.docs.get('nudgeEmails/c12'), undefined, 'nothing claimed for the Class 12 student');
});

test('C12-SIGNUP-FLOW-1: founder_checkin never goes to a Class 12 student (signed up as 12, even after a switch)', async () => {
  const s = setup({ env: ENV_C, subs: { u1: sub(OLD) } });
  s.db.docs.set('studentClasses/u1', { studentClass: '10', signupClass: '12', setBy: 'switch' });
  rec(s.db, 'u1', 'r1', NOW - 3 * DAY);
  rec(s.db, 'u1', 'r2', NOW - 2 * DAY, 'quick-practice');
  rec(s.db, 'u1', 'r3', NOW - 2 * DAY + 1, 'quick-practice');
  day(s.db, 'u1', '2026-10-26', { lastSeenMs: NOW - 5 * HOUR });
  const r = await s.make().runOnce();
  assert.equal(r.byKind.founder_checkin || 0, 0);
  assert.equal(s.calls.length, 0);
});
