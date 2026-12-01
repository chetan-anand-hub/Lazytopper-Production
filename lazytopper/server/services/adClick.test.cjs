'use strict';
/**
 * CLICKID-1 - adClick.cjs: the Google click-id values kept with an order, the offline-conversion CSV, and the 90-day sweep.
 * MUTATIONS: M1 keeps an id outside the charset -> "sanitiser" red; M2 ignores AD_CLICK_IDS_DISABLED -> "kill switch" red;
 *            M3 legacy file emits a gbraid-only row -> "legacy CSV" red; M4 sweep skips parentPayLinks -> "purge" red;
 *            M5 readStoredAdClick returns an expired id -> "expired" red.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  RETENTION_MS,
  sanitiseAdClick,
  adClickField,
  readStoredAdClick,
  adClickFromLink,
  istDateTime,
  istIso,
  buildConversionCsv,
  purgeExpiredAdClicks,
  createAdClickSweeper,
} = require('./adClick.cjs');
const { orderSourceField } = require('./orderSource.cjs');

const NOW = Date.UTC(2026, 11, 1, 6, 30, 0); // 1 Dec 2026 12:00 IST
const GCLID = 'Cj0KCQiA-abc_DEF123.xyz';
const GBRAID = '0AAAAADzGBRAIDvalue_12';
const WBRAID = 'CkQKCAiAWBRAIDvalue-34';

test('CLICKID-1 · sanitiser keeps only well-formed gclid / gbraid / wbraid values, drops everything else', () => {
  assert.deepEqual(sanitiseAdClick({ gclid: ` ${GCLID} `, gbraid: GBRAID, wbraid: WBRAID, fbclid: 'IwAR_fbclid_value', email: 'a@b.com', nested: { a: 1 } }, NOW), {
    gclid: GCLID,
    gbraid: GBRAID,
    wbraid: WBRAID,
  });
  for (const bad of ['short', 'x'.repeat(201), 'has space in it', 'a@b.com.example', 'https://evil.example', 'abc?def=ghijk', 'Cj0KCQ9876543210xyz', 12345678901, true, null, ['Cj0KCQiAabcdef'], { a: 1 }]) {
    assert.equal(sanitiseAdClick({ gclid: bad }, NOW), null, String(bad));
  }
  for (const junk of [null, undefined, 'x', 5, [], {}]) assert.equal(sanitiseAdClick(junk, NOW), null);
});

test('CLICKID-1 · clickAt is kept only inside the last 90 days and not in the future', () => {
  assert.equal(sanitiseAdClick({ gclid: GCLID, clickAt: NOW - 3600000 }, NOW).clickAtMs, NOW - 3600000);
  assert.equal(sanitiseAdClick({ gclid: GCLID, clickAt: NOW + 2 * 3600000 }, NOW).clickAtMs, undefined);
  assert.equal(sanitiseAdClick({ gclid: GCLID, clickAt: NOW - RETENTION_MS - 1 }, NOW).clickAtMs, undefined);
  assert.equal(sanitiseAdClick({ gclid: GCLID, clickAt: 'yesterday' }, NOW).clickAtMs, undefined);
});

test('CLICKID-1 · adClickField stores ids + clickAt + expiresAt (order + 90 days); absent / invalid -> nothing', () => {
  const f = adClickField({ adClick: { gclid: GCLID, clickAt: NOW - 1000 } }, {}, NOW);
  assert.deepEqual(f, { adClick: { gclid: GCLID, clickAt: new Date(NOW - 1000), expiresAt: new Date(NOW + RETENTION_MS) } });
  assert.deepEqual(adClickField({}, {}, NOW), {});
  assert.deepEqual(adClickField({ adClick: { gclid: 'bad id' } }, {}, NOW), {});
  assert.deepEqual(adClickField(null, {}, NOW), {});
});

test('CLICKID-1 · kill switch: AD_CLICK_IDS_DISABLED or ORDER_SOURCE_DISABLED -> never stored; source booleans unchanged', () => {
  const body = { source: { utm_source: 'google', gclid: true }, adClick: { gclid: GCLID } };
  assert.deepEqual(adClickField(body, { AD_CLICK_IDS_DISABLED: '1' }, NOW), {});
  assert.deepEqual(adClickField(body, { ORDER_SOURCE_DISABLED: 'true' }, NOW), {});
  assert.deepEqual(orderSourceField(body, { AD_CLICK_IDS_DISABLED: '1' }, NOW), { source: { utm_source: 'google', gclid: true } });
  const both = orderSourceField(body, {}, NOW);
  assert.deepEqual(both.source, { utm_source: 'google', gclid: true });
  assert.equal(both.adClick.gclid, GCLID);
  // a click-id VALUE never lands in `source`
  assert.equal(JSON.stringify(orderSourceField({ source: { gclid: GCLID } }, {}, NOW)).includes(GCLID), false);
});

test('CLICKID-1 · expired / purged stored clicks are not read (export + parent copy)', () => {
  const stored = { gclid: GCLID, clickAt: new Date(NOW - 5000), expiresAt: new Date(NOW + 1000) };
  assert.deepEqual(readStoredAdClick(stored, NOW), { gclid: GCLID, clickAtMs: NOW - 5000 });
  assert.equal(readStoredAdClick({ ...stored, expiresAt: new Date(NOW) }, NOW), null);
  assert.equal(readStoredAdClick(null, NOW), null);
  assert.equal(readStoredAdClick({ gclid: GCLID }, NOW), null, 'no expiresAt -> not trusted');
  assert.equal(readStoredAdClick({ ...stored, gclid: 'bad id' }, NOW), null);
  // the parent copy restarts the 90 days at the parent's order
  const later = NOW + 3600000;
  assert.deepEqual(adClickFromLink({ adClick: { ...stored, expiresAt: new Date(later + 1) } }, {}, later), {
    adClick: { gclid: GCLID, clickAt: new Date(NOW - 5000), expiresAt: new Date(later + RETENTION_MS) },
  });
  assert.deepEqual(adClickFromLink({}, {}, NOW), {});
  assert.deepEqual(adClickFromLink({ adClick: stored }, { AD_CLICK_IDS_DISABLED: '1' }, NOW), {});
});

test('CLICKID-1 · IST time formats', () => {
  assert.equal(istDateTime(NOW), '2026-12-01 12:00:00');
  assert.equal(istIso(NOW), '2026-12-01T12:00:00+05:30');
  assert.equal(istDateTime(Date.UTC(2026, 11, 31, 18, 45, 5)), '2027-01-01 00:15:05');
});

test('CLICKID-1 · legacy CSV: Parameters line, the 5 template columns, gclid rows only (gbraid/wbraid-only counted as skipped)', () => {
  const rows = [
    { ids: { gclid: GCLID, wbraid: WBRAID }, conversionMs: NOW, valueInr: 1178.82 },
    { ids: { gbraid: GBRAID }, conversionMs: NOW + 1000, valueInr: 299 },
  ];
  const out = buildConversionCsv(rows, { conversionName: 'Offline, "purchase"' });
  assert.equal(out.rows, 1);
  assert.equal(out.skipped, 1);
  assert.equal(
    out.csv,
    'Parameters:TimeZone=Asia/Calcutta\r\n' +
      'Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency\r\n' +
      `${GCLID},"Offline, ""purchase""",2026-12-01 12:00:00,1178.82,INR\r\n`,
  );
  assert.equal(buildConversionCsv([], {}).csv, 'Parameters:TimeZone=Asia/Calcutta\r\nGoogle Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency\r\n');
  assert.equal(buildConversionCsv([{ ids: { gclid: GCLID }, conversionMs: NOW, valueInr: 1 }], {}).csv.includes(',Offline purchase,'), true);
});

test('CLICKID-1 · datamanager CSV: GCLID/GBRAID/WBRAID columns, exactly one id per row (gclid, then wbraid, then gbraid)', () => {
  const rows = [
    { ids: { gclid: GCLID, wbraid: WBRAID }, conversionMs: NOW, valueInr: 999 },
    { ids: { gbraid: GBRAID, wbraid: WBRAID }, conversionMs: NOW, valueInr: 299 },
    { ids: { gbraid: GBRAID }, conversionMs: NOW, valueInr: 49 },
  ];
  const out = buildConversionCsv(rows, { conversionName: 'Offline purchase', format: 'datamanager' });
  assert.equal(out.rows, 3);
  assert.deepEqual(out.csv.split('\r\n'), [
    'GCLID,GBRAID,WBRAID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency',
    `${GCLID},,,Offline purchase,2026-12-01T12:00:00+05:30,999.00,INR`,
    `,,${WBRAID},Offline purchase,2026-12-01T12:00:00+05:30,299.00,INR`,
    `,${GBRAID},,Offline purchase,2026-12-01T12:00:00+05:30,49.00,INR`,
    '',
  ]);
});

/* ── retention ─────────────────────────────────────────────────────────────── */

function fakeDb(seed) {
  const docs = new Map(Object.entries(seed));
  const writes = [];
  const getPath = (obj, path) => path.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj);
  return {
    docs,
    writes,
    collection(coll) {
      const filters = [];
      let cap = Infinity;
      const q = {
        where(field, op, value) {
          filters.push({ field, op, value });
          return q;
        },
        limit(n) {
          cap = n;
          return q;
        },
        async get() {
          const hits = [];
          for (const [path, data] of docs) {
            if (!path.startsWith(`${coll}/`)) continue;
            const ok = filters.every(({ field, op, value }) => {
              const v = getPath(data, field);
              return op === '<=' && v instanceof Date && v.getTime() <= value.getTime();
            });
            if (ok) hits.push({ id: path.split('/')[1], data: () => data, ref: { set: async (patch, opts) => { writes.push({ path, patch, opts }); docs.set(path, { ...data, ...patch }); } } });
          }
          const sliced = hits.slice(0, cap);
          return { size: sliced.length, forEach: (fn) => sliced.forEach(fn) };
        },
      };
      return q;
    },
  };
}

test('CLICKID-1 · purge: nulls adClick on payOrders AND parentPayLinks past expiresAt; leaves live ones and every other field', async () => {
  const db = fakeDb({
    'payOrders/old': { status: 'paid', amountPaise: 99900, adClick: { gclid: GCLID, expiresAt: new Date(NOW - 1) } },
    'payOrders/live': { status: 'paid', adClick: { gclid: GCLID, expiresAt: new Date(NOW + 1) } },
    'payOrders/none': { status: 'paid' },
    'parentPayLinks/l1': { uid: 'c', adClick: { gbraid: GBRAID, expiresAt: new Date(NOW) } },
  });
  const r = await purgeExpiredAdClicks(db, NOW);
  assert.equal(r.cleared, 2);
  assert.deepEqual(db.docs.get('payOrders/old'), { status: 'paid', amountPaise: 99900, adClick: null });
  assert.equal(db.docs.get('payOrders/live').adClick.gclid, GCLID);
  assert.equal(db.docs.get('parentPayLinks/l1').adClick, null);
  assert.ok(db.writes.every((w) => w.opts && w.opts.merge === true));
  assert.equal((await purgeExpiredAdClicks(db, NOW)).cleared, 0, 'idempotent');
});

test('CLICKID-1 · sweeper: OFF by switch or without a db; ON arms one first run + one daily interval, both unref()d; a failed read is logged, not thrown', async () => {
  const lines = [];
  const timers = [];
  const mk = () => ({ unref() { this.unrefd = true; } });
  const fns = { setTimeoutFn: (fn, ms) => { const t = { ...mk(), fn, ms }; timers.push(t); return t; }, setIntervalFn: (fn, ms) => { const t = { ...mk(), fn, ms }; timers.push(t); return t; } };
  assert.equal(createAdClickSweeper({ db: null, log: (l) => lines.push(l), ...fns }).start(), null);
  assert.equal(createAdClickSweeper({ db: fakeDb({}), env: { AD_CLICK_SWEEP_DISABLED: '1' }, log: (l) => lines.push(l), ...fns }).start(), null);
  assert.equal(timers.length, 0);
  const s = createAdClickSweeper({ db: fakeDb({ 'payOrders/a': { adClick: { gclid: GCLID, expiresAt: new Date(NOW - 1) } } }), now: () => NOW, log: (l) => lines.push(l), ...fns });
  s.start();
  assert.equal(timers.length, 2);
  assert.ok(timers.every((t) => t.unrefd));
  assert.equal(timers[1].ms, 24 * 60 * 60 * 1000);
  assert.deepEqual(await s.runOnce(), { cleared: 1 });
  const broken = createAdClickSweeper({ db: { collection: () => { throw Object.assign(new Error('x'), { code: 'unavailable' }); } }, log: (l) => lines.push(l) });
  assert.deepEqual(await broken.runOnce(), { cleared: 0, failed: true });
  assert.ok(lines.some((l) => l.includes('sweep failed: unavailable')));
});
