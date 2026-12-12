'use strict';
// STAGING-SWITCH-1 — LT_STAGING: every background starter arms nothing, every outbound sender refuses, live Razorpay
// keys are refused, and with the switch unset each of them behaves exactly as before (the CONTROL cases).
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { isStaging, suppressOutbound, liveKeyRefused, bootLines, SUPPRESSED } = require('./stagingMode.cjs');
const { createTrialEndingEmailer, sendViaResend: trialSend } = require('./trialEndingEmail.cjs');
const { createNudgeEmailer, resolveNudgeConfig } = require('./nudgeEmail.cjs');
const { createOpsReporter, sendViaResend: opsSend } = require('./opsReport.cjs');
const { createPaymentReceiptEmailer } = require('./paymentReceiptEmail.cjs');
const { createGstBackdate } = require('./gstBackdate.cjs');
const { createUnclaimedSweeper } = require('./unclaimedOrders.cjs');
const { createAdClickSweeper } = require('./adClick.cjs');
const { createApproxCitySweeper } = require('../routes/visitorGeo.cjs');
const { scheduleWarmPool } = require('./warmQuestionPool.cjs');
const { createCallMeBotSender, createTelegramSender } = require('./aiBillingAlert.cjs');
const { createServerEvents } = require('./serverEvents.cjs');
const { createGstInvoicer } = require('./gstInvoice.cjs');
const { createAiBillingAlert } = require('./aiBillingAlert.cjs');
const { allowedUids, uidRefused } = require('./stagingMode.cjs');

const ON = { LT_STAGING: '1' };

/** Runs fn with console.log captured; returns the captured lines. */
function captureLog(fn) {
  const lines = [];
  const orig = console.log;
  console.log = (...a) => lines.push(a.join(' '));
  try { fn(); } finally { console.log = orig; }
  return lines;
}
async function captureLogAsync(fn) {
  const lines = [];
  const orig = console.log;
  console.log = (...a) => lines.push(a.join(' '));
  try { await fn(); } finally { console.log = orig; }
  return lines;
}
function timerSpies() {
  const armed = [];
  const mk = (kind) => (fn, ms) => { const t = { kind, ms, unref() {} }; armed.push(t); return t; };
  return { armed, setTimeoutFn: mk('timeout'), setIntervalFn: mk('interval') };
}
/** Patches global setInterval/setTimeout for starters that call the globals directly. */
function withGlobalTimers(fn) {
  const armed = [];
  const si = global.setInterval;
  const st = global.setTimeout;
  global.setInterval = (f, ms) => { const t = { kind: 'interval', ms, unref() {} }; armed.push(t); return t; };
  global.setTimeout = (f, ms) => { const t = { kind: 'timeout', ms, unref() {} }; armed.push(t); return t; };
  try { fn(); } finally { global.setInterval = si; global.setTimeout = st; }
  return armed;
}

test('isStaging: truthy set 1|true|on|yes (any case); unset or anything else is OFF', () => {
  for (const v of ['1', 'true', 'TRUE', 'on', 'On', 'yes', ' YES ']) assert.equal(isStaging({ LT_STAGING: v }), true, v);
  for (const v of [undefined, '', '0', 'false', 'off', 'no', 'staging', '2']) assert.equal(isStaging({ LT_STAGING: v }), false, String(v));
  assert.equal(isStaging({}), false);
  assert.deepEqual(bootLines({}), []);
  const lines = bootLines(ON);
  assert.ok(lines.length === SUPPRESSED.length + 1);
  assert.ok(lines.every((l) => l.startsWith('[staging]')));
});

test('suppressOutbound logs exactly one `[staging] suppressed <kind>` line on staging and nothing in production', () => {
  const lines = captureLog(() => { assert.equal(suppressOutbound('email', { env: ON }), true); });
  assert.deepEqual(lines, ['[staging] suppressed email']);
  const none = captureLog(() => { assert.equal(suppressOutbound('email', { env: {} }), false); });
  assert.deepEqual(none, []);
});

test('liveKeyRefused: staging + a non-rzp_test_ key id refuses; a test key and production do not', () => {
  const quiet = { log: () => {} };
  assert.equal(liveKeyRefused({ keyId: 'rzp_live_abc' }, { env: ON, ...quiet }), true);
  assert.equal(liveKeyRefused({ keyId: '' }, { env: ON, ...quiet }), true);
  assert.equal(liveKeyRefused({}, { env: ON, ...quiet }), true);
  assert.equal(liveKeyRefused({ keyId: 'rzp_test_abc' }, { env: ON, ...quiet }), false);
  assert.equal(liveKeyRefused({ keyId: 'rzp_live_abc' }, { env: {}, ...quiet }), false);
});

test('SCHEDULER trial-ending email: staging arms nothing; unset arms first + interval (control)', () => {
  const mkE = (env) => { const s = timerSpies(); const e = createTrialEndingEmailer({ env, log: () => {}, setTimeoutFn: s.setTimeoutFn, setIntervalFn: s.setIntervalFn }); return { e, s }; };
  const off = mkE({ TRIAL_EMAIL_ENABLED: '1', ...ON });
  const lines = captureLog(() => assert.equal(off.e.schedule(), null));
  assert.equal(off.s.armed.length, 0);
  assert.deepEqual(lines, ['[staging] suppressed trial-ending email (scheduler not armed)']);
  const on = mkE({ TRIAL_EMAIL_ENABLED: '1' });
  on.e.schedule();
  assert.equal(on.s.armed.length, 2);
});

test('SCHEDULER nudge email: staging arms nothing; unset arms (control)', () => {
  const mk = (env) => { const s = timerSpies(); const e = createNudgeEmailer({ config: resolveNudgeConfig({ NUDGE_EMAIL_ENABLED: '1' }), env, adminFirestore: {}, firebaseAdmin: {}, setTimeoutFn: s.setTimeoutFn, setIntervalFn: s.setIntervalFn, log: () => {} }); return { e, s }; };
  const off = mk(ON);
  captureLog(() => assert.equal(off.e.schedule(), null));
  assert.equal(off.s.armed.length, 0);
  const on = mk({});
  assert.ok(on.e.schedule());
  assert.equal(on.s.armed.length, 2);
});

test('SCHEDULER ops report: staging arms nothing; unset arms boot catch-up + next 08:00 (control)', () => {
  const mk = (env) => { const s = timerSpies(); const e = createOpsReporter({ env, setTimeoutFn: s.setTimeoutFn, log: () => {} }); return { e, s }; };
  const off = mk({ OPS_REPORT_ENABLED: '1', ...ON });
  captureLog(() => assert.equal(off.e.schedule(), null));
  assert.equal(off.s.armed.length, 0);
  const on = mk({ OPS_REPORT_ENABLED: '1' });
  on.e.schedule();
  assert.equal(on.s.armed.length, 2);
});

test('SCHEDULER GST invoice email drain + held-receipt sweep: staging arms nothing; unset arms (control)', () => {
  const mk = (env) => createPaymentReceiptEmailer({ env: { PAYMENT_EMAIL_ENABLED: '1', RESEND_API_KEY: 're_test_key', ...env }, adminFirestore: {}, fetchImpl: async () => ({ ok: true }) });
  const off = mk(ON);
  const armedOff = withGlobalTimers(() => { captureLog(() => { off.startInvoiceEmailRunner(); off.startHeldReceiptRunner(); }); });
  assert.equal(armedOff.length, 0);
  const on = mk({});
  const armedOn = withGlobalTimers(() => { on.startInvoiceEmailRunner(); on.startHeldReceiptRunner(); });
  assert.equal(armedOn.length, 2);
});

test('SCHEDULER GST backdate drain: staging arms nothing; unset arms (control)', () => {
  const mk = (env) => createGstBackdate({
    adminFirestore: {}, invoicer: { config: { enabled: true } }, mailer: { rails: { canSend: () => true } }, orderDetails: {},
    env: { INVOICE_LINK_SECRET: 'test-invoice-link-secret-0123456789abcdef', ...env },
  });
  const off = mk(ON);
  assert.equal(withGlobalTimers(() => captureLog(() => off.startRunner())).length, 0);
  const on = mk({});
  assert.equal(withGlobalTimers(() => on.startRunner()).length, 1);
});

test('SCHEDULER unclaimed-order sweeper: staging arms nothing; unset arms (control)', () => {
  const mk = (env) => createUnclaimedSweeper({ db: {}, env, log: () => {} });
  const armedOff = withGlobalTimers(() => captureLog(() => mk(ON).start()));
  assert.equal(armedOff.length, 0);
  const armedOn = withGlobalTimers(() => { const stop = mk({}).start(); assert.equal(typeof stop, 'function'); });
  assert.equal(armedOn.length, 2);
});

test('SCHEDULER ad-click sweeper + visitor-geo sweeper: staging arms nothing; unset arms (control)', () => {
  for (const make of [createAdClickSweeper, createApproxCitySweeper]) {
    const off = timerSpies();
    captureLog(() => assert.equal(make({ db: {}, env: ON, log: () => {}, setTimeoutFn: off.setTimeoutFn, setIntervalFn: off.setIntervalFn }).start(), null));
    assert.equal(off.armed.length, 0);
    const on = timerSpies();
    make({ db: {}, env: {}, log: () => {}, setTimeoutFn: on.setTimeoutFn, setIntervalFn: on.setIntervalFn }).start();
    assert.equal(on.armed.length, 2);
  }
});

test('SCHEDULER warm question pool: staging arms nothing; unset arms (control)', () => {
  const gates = { startupPrewarmArmed: true, recurringTopUpArmed: true, topUpIntervalMs: 60000, logLines: [] };
  const run = (env) => {
    const s = timerSpies();
    scheduleWarmPool({ gates, env, runWarmPool: async () => {}, log: () => {}, logError: () => {}, setTimeoutFn: s.setTimeoutFn, setIntervalFn: s.setIntervalFn });
    return s.armed;
  };
  captureLog(() => assert.equal(run(ON).length, 0));
  assert.equal(run({}).length, 2, 'control: the unset switch must still arm the pool');
});

test('SENDER Resend (trial/nudge/receipt/code mailer, and the ops report mailer): staging refuses without a fetch; unset sends', async () => {
  const args = { apiKey: 'k', from: 'a@b.c', to: 'x@y.z', subject: 's', text: 't', html: '<p>t</p>', idempotencyKey: 'i' };
  const calls = [];
  const fetchImpl = async (url) => { calls.push(String(url)); return { ok: true, status: 200, json: async () => ({ id: 'm1' }) }; };
  const prev = process.env.LT_STAGING;
  try {
    process.env.LT_STAGING = '1';
    for (const send of [trialSend, opsSend]) {
      let r;
      const lines = await captureLogAsync(async () => { r = await send({ fetchImpl, ...args }); });
      assert.equal(r.ok, false);
      assert.equal(r.retryable, false);
      assert.equal(r.suppressed, true);
      assert.deepEqual(lines, ['[staging] suppressed email']);
    }
    assert.equal(calls.length, 0);
    delete process.env.LT_STAGING;
    for (const send of [trialSend, opsSend]) assert.equal((await send({ fetchImpl, ...args })).ok, true);
    assert.equal(calls.length, 2, 'control: unset sends exactly as before');
  } finally {
    if (prev === undefined) delete process.env.LT_STAGING; else process.env.LT_STAGING = prev;
  }
});

test('SENDER owner alerts (CallMeBot WhatsApp + Telegram): staging refuses without a fetch; unset sends', async () => {
  const calls = [];
  const fetchImpl = async (url) => { calls.push(String(url)); return { ok: true, status: 200, json: async () => ({ ok: true }) }; };
  const WA = { OWNER_ALERT_WHATSAPP: '919999999999', CALLMEBOT_APIKEY: 'key' };
  const TG = { TELEGRAM_ALERT_BOT_TOKEN: '123:abc', TELEGRAM_ALERT_CHAT_ID: '4242' };
  const wa = createCallMeBotSender({ env: { ...WA, ...ON }, fetchImpl });
  const tg = createTelegramSender({ env: { ...TG, ...ON }, fetchImpl });
  let rw; let rt;
  const lines = await captureLogAsync(async () => { rw = await wa('hi'); rt = await tg('hi'); });
  assert.equal(rw.ok, false); assert.equal(rt.ok, false);
  assert.deepEqual(lines, ['[staging] suppressed whatsapp alert', '[staging] suppressed telegram alert']);
  assert.equal(calls.length, 0);
  assert.equal((await createCallMeBotSender({ env: WA, fetchImpl })('hi')).ok, true);
  assert.equal((await createTelegramSender({ env: TG, fetchImpl })('hi')).ok, true);
  assert.equal(calls.length, 2, 'control');
});

test('SENDER Meta CAPI + GA4 server conversions (one postJson): staging refuses without a fetch; unset sends', async () => {
  const calls = [];
  const fetchImpl = async (url) => { calls.push(String(url)); return { ok: true, status: 200 }; };
  const SE = { META_CAPI_ACCESS_TOKEN: 'tok', GA4_API_SECRET: 'sec' };
  const off = createServerEvents({ env: { ...SE, ...ON }, fetchImpl, logger: { log() {} } });
  const lines = await captureLogAsync(async () => { await off.registration({ uid: 'u1' }); });
  assert.deepEqual(lines, ['[staging] suppressed meta server conversion']);
  assert.equal(calls.length, 0);
  const on = createServerEvents({ env: SE, fetchImpl, logger: { log() {} } });
  await on.registration({ uid: 'u1' });
  assert.equal(calls.length, 1);
  assert.match(calls[0], /graph\.facebook\.com/);
});

test('GET /api/health reports staging:true only when LT_STAGING is on (real server boot)', async () => {
  const { spawn } = require('node:child_process');
  const path = require('node:path');
  const entry = path.join(__dirname, '..', 'index.cjs');
  const probe = (extra) => new Promise((resolve, reject) => {
    const port = 20000 + Math.floor(Math.random() * 20000);
    const child = spawn(process.execPath, [entry], { env: { PATH: process.env.PATH, PORT: String(port), ...extra }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    const kill = (v, e) => { child.kill('SIGKILL'); e ? reject(e) : resolve(v); };
    const tryGet = (n) => {
      http.get({ host: '127.0.0.1', port, path: '/api/health' }, (res) => {
        let b = ''; res.on('data', (d) => { b += d; });
        res.on('end', () => { try { kill({ body: JSON.parse(b), out }); } catch (e) { kill(null, e); } });
      }).on('error', () => (n > 60 ? kill(null, new Error(`server did not boot\n${out}`)) : setTimeout(() => tryGet(n + 1), 250)));
    };
    setTimeout(() => tryGet(0), 500);
  });
  const staging = await probe({ LT_STAGING: '1' });
  assert.equal(staging.body.staging, true);
  assert.match(staging.out, /\[staging\] LT_STAGING is ON/);
  const prod = await probe({});
  assert.equal('staging' in prod.body, false);
  assert.doesNotMatch(prod.out, /\[staging\]/);
});

/** A Firestore that fails the test on ANY access: proves a path writes (and reads) nothing. */
function untouchableDb() {
  const touched = [];
  const db = new Proxy({}, { get: (_t, k) => { touched.push(String(k)); return () => { throw new Error(`db touched: ${String(k)}`); }; } });
  return { db, touched };
}

test('uidRefused / allowedUids: only listed uids pass on staging; null and empty never; unset switch never refuses', () => {
  const quiet = { log: () => {} };
  const env = { ...ON, STAGING_ALLOWED_UIDS: ' u1 , u2 ,,' };
  assert.deepEqual([...allowedUids(env)], ['u1', 'u2']);
  assert.equal(uidRefused('u1', { env, ...quiet }), false);
  assert.equal(uidRefused('u2', { env, ...quiet }), false);
  assert.equal(uidRefused('u3', { env, ...quiet }), true);
  assert.equal(uidRefused(null, { env, ...quiet }), true);
  assert.equal(uidRefused('', { env, ...quiet }), true);
  assert.equal(uidRefused('u1', { env: ON, ...quiet }), true, 'no allow-list = nobody');
  assert.equal(uidRefused('u3', { env: {}, ...quiet }), false);
  const lines = [];
  uidRefused('secret-uid-123', { env: ON, log: (l) => lines.push(l) });
  assert.ok(lines.length === 1 && !lines[0].includes('secret-uid-123'), 'the uid is never logged');
});

test('F1a GST invoicing on staging: run / issueNow / issueBackdated allocate no number and touch no Firestore; unset reaches the store', async () => {
  const { db, touched } = untouchableDb();
  const inv = createGstInvoicer({ adminFirestore: db, env: { ...ON, GST_INVOICE_ENABLED: '1' }, config: { enabled: true } });
  const lines = await captureLogAsync(async () => {
    assert.deepEqual(await inv.issueForPayment({ orderId: 'order_1', paymentId: 'pay_1', payment: {} }), { skipped: 'staging' });
    assert.deepEqual(await inv.issueNow({ orderId: 'order_1' }), { skipped: 'staging' });
    assert.deepEqual(await inv.issueBackdated({ orderId: 'order_1' }), { skipped: 'staging' });
  });
  assert.deepEqual(touched, []);
  assert.deepEqual(lines, ['[staging] suppressed gst-invoice', '[staging] suppressed gst-invoice', '[staging] suppressed gst-invoice']);
  const control = untouchableDb();
  const live = createGstInvoicer({ adminFirestore: { ...control.db, runTransaction: async () => { throw new Error('reached the store'); }, collection: () => { throw new Error('reached the store'); } }, env: {}, config: { enabled: true } });
  const r = await live.issueForPayment({ orderId: 'order_1', paymentId: 'pay_1', payment: {} }).catch((e) => ({ threw: e.message }));
  assert.notDeepEqual(r, { skipped: 'staging' }, 'control: with the switch unset the invoicer proceeds as before');
});

test('F2 a suppressed send writes NO marker: receipt / recipient / invoice-email entry points and server conversions touch no Firestore on staging', async () => {
  const { db, touched } = untouchableDb();
  const mailer = createPaymentReceiptEmailer({ env: { ...ON, PAYMENT_EMAIL_ENABLED: '1', RESEND_API_KEY: 're_test_key' }, adminFirestore: db, fetchImpl: async () => { throw new Error('must not fetch'); } });
  await captureLogAsync(async () => {
    assert.deepEqual(await mailer.sendForPayment({ orderId: 'order_1', paymentId: 'pay_1', email: 'a@b.co' }), { skipped: 'staging' });
    assert.deepEqual(await mailer.sendRecipientReady({ orderId: 'order_1', paymentId: 'pay_1' }), { skipped: 'staging' });
    assert.deepEqual(await mailer.queueInvoiceEmail({ orderId: 'order_1' }), { skipped: 'staging' });
    await mailer.drainInvoiceEmails();
    assert.equal(await mailer.drainHeldReceipts(), 0);
  });
  const ev = createServerEvents({ firestore: db, env: { ...ON, META_CAPI_ACCESS_TOKEN: 't', GA4_API_SECRET: 's' }, fetchImpl: async () => { throw new Error('must not fetch'); }, logger: { log() {} } });
  await captureLogAsync(async () => { await ev.orderPaid({ orderId: 'order_1', payment: {} }); });
  const trial = createTrialEndingEmailer({ env: { ...ON, TRIAL_EMAIL_ENABLED: '1' }, adminFirestore: db, log: () => {} });
  const ops = createOpsReporter({ env: { ...ON, OPS_REPORT_ENABLED: '1' }, adminFirestore: db, log: () => {} });
  await captureLogAsync(async () => {
    assert.equal((await trial.runOnce()).skipped.staging, 1);
    assert.deepEqual(await ops.runScheduled(), { ran: false, reason: 'staging' });
    assert.equal((await ops.sendNow()).status, 409);
  });
  assert.deepEqual(touched, [], 'a suppressed send must not claim, mark or read any shared document');
});

test('bootTelegramHelp on staging: no getUpdates request; unset reads getUpdates (control)', async () => {
  const calls = [];
  const fetchImpl = async (url) => { calls.push(String(url)); return { ok: true, status: 200, json: async () => ({ ok: true, result: [] }) }; };
  const TG = { TELEGRAM_ALERT_BOT_TOKEN: '123456:abcDEF-ghi' };
  const off = createAiBillingAlert({ env: { ...TG, ...ON }, fetchImpl, log: () => {} });
  const lines = await captureLogAsync(async () => { await off.bootTelegramHelp(); });
  assert.equal(calls.length, 0);
  assert.deepEqual(lines, ['[staging] suppressed telegram getUpdates']);
  const on = createAiBillingAlert({ env: TG, fetchImpl, log: () => {} });
  await on.bootTelegramHelp();
  assert.equal(calls.length, 1);
  assert.match(calls[0], /getUpdates/);
});

test('GST buyer details on staging: submit touches no Firestore; unset reaches the store (control)', async () => {
  const { createGstOrderDetails } = require('./gstOrderDetails.cjs');
  let touched = 0;
  const throwingDb = { collection() { touched++; throw new Error('firestore touched'); }, runTransaction() { touched++; throw new Error('firestore touched'); } };
  const prev = process.env.LT_STAGING;
  try {
    process.env.LT_STAGING = '1';
    const svc = createGstOrderDetails({ adminFirestore: throwingDb });
    const r = await svc.submit({ orderId: 'order_ABC123def456', raw: { stateCode: '19', pin: '713201' } });
    assert.deepEqual(r, { error: 'unavailable' });
    assert.equal(touched, 0);
    delete process.env.LT_STAGING;
    const svc2 = createGstOrderDetails({ adminFirestore: throwingDb });
    await svc2.submit({ orderId: 'order_ABC123def456', raw: { stateCode: '19', pin: '713201' } }).catch(() => {});
    assert.ok(touched > 0, 'unset: the store is reached');
  } finally {
    if (prev === undefined) delete process.env.LT_STAGING; else process.env.LT_STAGING = prev;
  }
});
