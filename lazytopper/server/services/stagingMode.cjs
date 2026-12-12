'use strict';
/**
 * STAGING-SWITCH-1 — one switch (LT_STAGING) that makes a second backend (Railway "staging", branch dev/class12)
 * safe to run beside production on the SAME Firestore project.
 *
 * Truthy = 1 | true | on | yes (any case). Unset or anything else = production behaviour, byte-identical.
 * When on: no background scheduler/sweeper/drain is armed, every outbound sender (Resend email, CallMeBot WhatsApp,
 * Telegram, Meta CAPI, GA4) refuses and logs one `[staging] suppressed <kind>` line, payment order creation refuses
 * unless the Razorpay key id starts with `rzp_test_`, and /api/health reports `staging: true`.
 */

const STAGING_RE = /^(1|true|on|yes)$/i;
const TEST_KEY_RE = /^rzp_test_/;

/** The ONE reader of the switch. */
function isStaging(env = process.env) {
  const v = env && typeof env.LT_STAGING === 'string' ? env.LT_STAGING.trim() : '';
  return STAGING_RE.test(v);
}

/** Log exactly one line for a suppressed outbound send; returns true so a caller can `if (suppress(..)) return ...`. */
function logSuppressed(kind, log = console.log) {
  try { log(`[staging] suppressed ${kind}`); } catch { /* a log line must never fail a request */ }
  return true;
}

/** True (and one log line) when staging is on: the caller must NOT send. False in production — nothing logged. */
function suppressOutbound(kind, { env = process.env, log = console.log } = {}) {
  if (!isStaging(env)) return false;
  return logSuppressed(kind, log);
}

/** True when this deploy is staging AND the Razorpay key id is not a test key: order creation must be refused (503). */
function liveKeyRefused(keys, { env = process.env, log = console.log } = {}) {
  if (!isStaging(env)) return false;
  const keyId = keys && typeof keys.keyId === 'string' ? keys.keyId : '';
  if (TEST_KEY_RE.test(keyId)) return false;
  try { log('[staging] refused payment order: Razorpay key is not rzp_test_'); } catch { /* ignore */ }
  return true;
}

/** STAGING_ALLOWED_UIDS (comma-separated): the ONLY uids whose payments may be granted/stored on staging. */
function allowedUids(env = process.env) {
  return new Set(String((env && env.STAGING_ALLOWED_UIDS) || '').split(',').map((x) => x.trim()).filter(Boolean));
}

/** True (and one log line, no uid) when staging is on and `uid` is not allow-listed (null / empty / non-string always refused). */
function uidRefused(uid, { env = process.env, log = console.log } = {}) {
  if (!isStaging(env)) return false;
  if (typeof uid === 'string' && uid && allowedUids(env).has(uid)) return false;
  try { log('[staging] refused: uid not in STAGING_ALLOWED_UIDS'); } catch { /* ignore */ }
  return true;
}

/** Everything the switch suppresses — printed once at boot when staging, so a deploy log proves it. */
const SUPPRESSED = Object.freeze([
  'trial-ending email scheduler',
  'nudge email scheduler',
  'ops report scheduler',
  'GST invoice email drain',
  'held receipt sweep',
  'unclaimed-order sweeper',
  'ad-click sweeper',
  'visitor-geo sweeper',
  'GST backdate drain',
  'warm question pool',
  'Resend email (all senders)',
  'CallMeBot WhatsApp + Telegram owner alerts',
  'Meta CAPI + GA4 server conversions',
  'live Razorpay keys (order creation 503)',
  'GST invoice numbering + invoice writes',
  'pass/pack/top-up grants and order writes for uids not in STAGING_ALLOWED_UIDS (403)',
]);

function bootLines(env = process.env) {
  if (!isStaging(env)) return [];
  return [
    '[staging] LT_STAGING is ON: this backend shares production Firestore, so it is read-mostly and sends nothing.',
    ...SUPPRESSED.map((s) => `[staging] suppressed at boot: ${s}`),
  ];
}

module.exports = { allowedUids, uidRefused, isStaging, suppressOutbound, logSuppressed, liveKeyRefused, bootLines, SUPPRESSED };
