'use strict';
/**
 * adClick.cjs - CLICKID-1 (owner ruling 1 Dec 2026): keep the Google Ads click id VALUE with the order, so a purchase
 * the browser tag never saw (a parent paying on another device, a closed tab) can be uploaded to Google Ads as an
 * offline click conversion. ORDER-SOURCE-1 keeps click ids only as booleans (`source.gclid: true`); that stays exactly
 * as it was. This is a SEPARATE order field, `adClick`, so the source reporting and its shape are untouched.
 *
 * ★ WHAT IS KEPT. gclid / gbraid / wbraid only (Google's three click ids), each only if it is 10-200 characters of
 *   [A-Za-z0-9_.-] (Google click ids are url-safe base64) and holds no Indian-mobile-shaped run; anything else is dropped.
 *   Plus `clickAt` (when the ad click landed, from the device clock: kept only if it is within the last 90 days and not
 *   in the future) and `expiresAt` (the server's own clock + 90 days). fbclid is NOT kept here: Meta already gets its
 *   click through the `_fbc` cookie on the server-events path (serverEvents.cjs), so fbclid is unchanged.
 * ★ NO PII. Click ids are pseudonymous ad ids; no email, phone, name or hash of one is stored here or exported
 *   (owner ruling: no enhanced conversions).
 * ★ RETENTION. `expiresAt` = 90 days after the order. The daily sweeper below sets `adClick: null` on every payOrders /
 *   parentPayLinks document past it; the export also never emits an expired one, whatever the sweeper did.
 * ★ KILL SWITCH. AD_CLICK_IDS_DISABLED=1 (or ORDER_SOURCE_DISABLED=1) -> nothing is stored; AD_CLICK_SWEEP_DISABLED=1 ->
 *   the sweeper arms nothing.
 */

const RETENTION_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;
const RETENTION_MS = RETENTION_DAYS * DAY_MS;
const CLICK_ID_KEYS = Object.freeze(['gclid', 'gbraid', 'wbraid']);
const CLICK_ID_RE = /^[A-Za-z0-9_.-]{10,200}$/;
const MOBILE_SHAPE = /(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{9}(?!\d)/;
const FUTURE_SLACK_MS = 10 * 60 * 1000;

const isOn = (v) => /^(1|true|on|yes)$/i.test(String(v || '').trim());

function isAdClickDisabled(env = process.env) {
  return isOn(env && env.AD_CLICK_IDS_DISABLED) || isOn(env && env.ORDER_SOURCE_DISABLED);
}

/** PURE. A click id value, or null. */
function cleanClickId(raw) {
  if (typeof raw !== 'string') return null;
  const v = raw.trim();
  if (!CLICK_ID_RE.test(v) || MOBILE_SHAPE.test(v)) return null;
  return v;
}

const msOf = (v) =>
  v instanceof Date ? v.getTime() : v && typeof v.toMillis === 'function' ? v.toMillis() : typeof v === 'number' && Number.isFinite(v) ? v : null;

/**
 * PURE. The click ids out of an untrusted request value: `{ gclid?, gbraid?, wbraid?, clickAtMs? }`, or null when no
 * valid click id is present. Unknown keys and nested values are dropped.
 */
function sanitiseAdClick(raw, nowMs) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out = {};
  for (const k of CLICK_ID_KEYS) {
    const v = cleanClickId(raw[k]);
    if (v) out[k] = v;
  }
  if (!Object.keys(out).length) return null;
  const at = msOf(raw.clickAt);
  if (at !== null && at <= nowMs + FUTURE_SLACK_MS && at > nowMs - RETENTION_MS) out.clickAtMs = Math.min(at, nowMs);
  return out;
}

/** The stored shape: ids + `clickAt` (Date, when known) + `expiresAt` (Date, now + 90 days). */
function storedShape(clean, nowMs) {
  const out = {};
  for (const k of CLICK_ID_KEYS) if (clean[k]) out[k] = clean[k];
  if (clean.clickAtMs !== undefined) out.clickAt = new Date(clean.clickAtMs);
  out.expiresAt = new Date(nowMs + RETENTION_MS);
  return out;
}

/** The order field `{ adClick: {...} }` from an order-create body's `adClick`, or {} (absent / invalid / switched off). */
function adClickField(body, env = process.env, nowMs = Date.now()) {
  if (isAdClickDisabled(env)) return {};
  const clean = sanitiseAdClick(body && typeof body === 'object' ? body.adClick : null, nowMs);
  return clean ? { adClick: storedShape(clean, nowMs) } : {};
}

/**
 * A stored adClick (an order's or a parent link's) re-read: `{ gclid?, gbraid?, wbraid?, clickAtMs }` or null when it is
 * absent, purged, expired or carries no valid id. Used by the parent-link copy and the export.
 */
function readStoredAdClick(stored, nowMs) {
  if (!stored || typeof stored !== 'object') return null;
  const exp = msOf(stored.expiresAt);
  if (exp === null || exp <= nowMs) return null;
  const out = {};
  for (const k of CLICK_ID_KEYS) {
    const v = cleanClickId(stored[k]);
    if (v) out[k] = v;
  }
  if (!Object.keys(out).length) return null;
  const at = msOf(stored.clickAt);
  if (at !== null) out.clickAtMs = at;
  return out;
}

/**
 * PARENT PAY: the click the CHILD's device saw, stored on the link at mint time, copied onto the parent's order (the
 * parent pays on another device that never saw the ad). The order's own 90 days start at the order. {} when the link has
 * none (the parent's own body adClick, if any, then stands).
 */
function adClickFromLink(link, env = process.env, nowMs = Date.now()) {
  if (isAdClickDisabled(env)) return {};
  const clean = readStoredAdClick(link && link.adClick, nowMs);
  return clean ? { adClick: storedShape(clean, nowMs) } : {};
}

/* ── the export (Google Ads offline click conversions) ─────────────────────────────────────────────────────────── */

const IST_OFFSET_MS = 330 * 60 * 1000;
const pad = (n) => String(n).padStart(2, '0');

/** "yyyy-MM-dd HH:mm:ss" in IST (the file's Parameters:TimeZone=Asia/Calcutta line names the zone). */
function istDateTime(ms) {
  const d = new Date(ms + IST_OFFSET_MS);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

/** ISO 8601 with the IST offset, for the Data Manager file ("2026-12-01T10:15:00+05:30"). */
function istIso(ms) {
  return `${istDateTime(ms).replace(' ', 'T')}+05:30`;
}

function csvCell(v) {
  const s = String(v === null || v === undefined ? '' : v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const LEGACY_HEADER = ['Google Click ID', 'Conversion Name', 'Conversion Time', 'Conversion Value', 'Conversion Currency'];
const DATA_MANAGER_HEADER = ['GCLID', 'GBRAID', 'WBRAID', 'Conversion Name', 'Conversion Time', 'Conversion Value', 'Conversion Currency'];

/**
 * PURE. rows: `[{ ids: { gclid?, gbraid?, wbraid? }, conversionMs, valueInr }]`.
 *   format 'legacy' (default): Google Ads "Import conversions from clicks" file template - a `Parameters:TimeZone=Asia/Calcutta`
 *     line, then Google Click ID / Conversion Name / Conversion Time / Conversion Value / Conversion Currency. That template
 *     documents ONLY the Google Click ID column, so rows with only a gbraid / wbraid are left out (counted in `skipped`).
 *   format 'datamanager': Google Ads Data Manager's documented GCLID / GBRAID / WBRAID columns; exactly ONE id per row (a
 *     conversion may carry only one click identifier; gclid first, then wbraid (web), then gbraid), ISO time with offset.
 * Returns `{ csv, rows, skipped }`.
 */
function buildConversionCsv(rows, { conversionName, format = 'legacy' } = {}) {
  const name = String(conversionName || 'Offline purchase');
  const lines = [];
  let count = 0;
  let skipped = 0;
  if (format === 'datamanager') {
    lines.push(DATA_MANAGER_HEADER.join(','));
    for (const r of rows) {
      const key = r.ids.gclid ? 'gclid' : r.ids.wbraid ? 'wbraid' : r.ids.gbraid ? 'gbraid' : null;
      if (!key) continue;
      lines.push(
        [key === 'gclid' ? r.ids.gclid : '', key === 'gbraid' ? r.ids.gbraid : '', key === 'wbraid' ? r.ids.wbraid : '', name, istIso(r.conversionMs), r.valueInr.toFixed(2), 'INR']
          .map(csvCell)
          .join(','),
      );
      count += 1;
    }
  } else {
    lines.push('Parameters:TimeZone=Asia/Calcutta');
    lines.push(LEGACY_HEADER.join(','));
    for (const r of rows) {
      if (!r.ids.gclid) {
        skipped += 1;
        continue;
      }
      lines.push([r.ids.gclid, name, istDateTime(r.conversionMs), r.valueInr.toFixed(2), 'INR'].map(csvCell).join(','));
      count += 1;
    }
  }
  return { csv: `${lines.join('\r\n')}\r\n`, rows: count, skipped };
}

/* ── retention: the daily sweep ────────────────────────────────────────────────────────────────────────────────── */

const SWEPT_COLLECTIONS = Object.freeze(['payOrders', 'parentPayLinks']);
const SWEEP_BATCH = 300;

/**
 * Sets `adClick: null` on every document of payOrders / parentPayLinks whose `adClick.expiresAt` has passed (a single-field
 * range query on a map sub-field: no composite index). At most SWEEP_BATCH per collection per run; the next run takes the
 * rest. Returns `{ cleared }`. Throws only if a read fails (the caller logs it).
 */
async function purgeExpiredAdClicks(db, nowMs) {
  let cleared = 0;
  for (const coll of SWEPT_COLLECTIONS) {
    const snap = await db.collection(coll).where('adClick.expiresAt', '<=', new Date(nowMs)).limit(SWEEP_BATCH).get();
    const docs = [];
    snap.forEach((d) => docs.push(d));
    for (const d of docs) {
      await d.ref.set({ adClick: null }, { merge: true });
      cleared += 1;
    }
  }
  return { cleared };
}

/** The daily timer (unref'd): one run a minute after boot, then every 24 h. AD_CLICK_SWEEP_DISABLED=1 arms nothing. */
function createAdClickSweeper({ db, env = process.env, now = () => Date.now(), log = () => {}, setTimeoutFn = setTimeout, setIntervalFn = setInterval } = {}) {
  async function runOnce() {
    if (!db) return { cleared: 0 };
    try {
      const r = await purgeExpiredAdClicks(db, now());
      if (r.cleared) log(`[ad-click] cleared ${r.cleared} expired click id(s)`);
      return r;
    } catch (e) {
      log(`[ad-click] sweep failed: ${(e && e.code) || 'error'}`);
      return { cleared: 0, failed: true };
    }
  }
  function start() {
    if (require('./stagingMode.cjs').isStaging(env)) { require('./stagingMode.cjs').logSuppressed('ad-click sweeper (scheduler not armed)'); return null; } // STAGING-SWITCH-1
    if (!db || isOn(env && env.AD_CLICK_SWEEP_DISABLED)) {
      log('[ad-click] retention sweep OFF');
      return null;
    }
    const first = setTimeoutFn(() => void runOnce(), 60 * 1000);
    const every = setIntervalFn(() => void runOnce(), DAY_MS);
    if (first && typeof first.unref === 'function') first.unref();
    if (every && typeof every.unref === 'function') every.unref();
    log('[ad-click] retention sweep ON (daily)');
    return { first, every };
  }
  return { start, runOnce };
}

module.exports = {
  RETENTION_DAYS,
  RETENTION_MS,
  CLICK_ID_KEYS,
  isAdClickDisabled,
  cleanClickId,
  sanitiseAdClick,
  adClickField,
  readStoredAdClick,
  adClickFromLink,
  istDateTime,
  istIso,
  buildConversionCsv,
  purgeExpiredAdClicks,
  createAdClickSweeper,
};
