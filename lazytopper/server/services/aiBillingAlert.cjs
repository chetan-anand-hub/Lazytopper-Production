'use strict';
/**
 * AI-BILLING-ALERT-1 - tell the owner within minutes when Gemini stops answering because of the KEY or BILLING.
 *
 * Why: on 22 Nov 2026 (~05:10-08:24 IST) every AI feature failed with Gemini `402 Payment Required - prepayment credits are
 * depleted` and nobody knew for ~3 hours. This module makes that visible. It changes NOTHING a student sees: the Gemini
 * gateway (geminiClient.cjs) calls `note` / `noteOk` fire-and-forget, and nothing here can throw into, slow or change a call.
 *
 * What counts as a key / billing failure (`classifyGeminiFailure`, conservative on purpose):
 *   - HTTP 401, 402, 403: always (unauthenticated, prepaid credits depleted, permission denied). These never heal by retrying.
 *   - HTTP 400 ONLY when the body names a bad key (API_KEY_INVALID / "API key not valid" / "API key expired") - Google answers
 *     an invalid key with 400, not 401 (the eval harness learned this on 2026-10-05).
 *   - HTTP 429 ONLY when the body says the money or the day's quota is gone: "prepayment credits" / "credits are depleted"
 *     (Google returned this as 429 before moving it to 402), a spend cap, a disabled billing account, or a quota id that is
 *     per DAY. An ordinary per-minute rate limit ("You exceeded your current quota ... PerMinute...", or a bare 429) is NOT
 *     a billing failure: it heals on its own and the gateway already backs off.
 *   - Anything else (5xx, timeouts, other 4xx): not this module's business.
 *
 * Email: the first alert at once, then at most ONE per 2 hours while failures continue, and never more than 6 per IST day
 * (the "recovered" email counts) - the email shares Resend's free-plan 100/day quota with payment receipts. In memory; a
 * restart may send one extra - accepted. ONE "recovered" email after an alert, once AI has succeeded with no key / billing
 * failure for 5 minutes (so one model failing while another succeeds cannot flap). The count is of failed AI CALLS (the
 * gateway notes a call once, however many 429 retries it made). Recipient: AI_ALERT_TO, else OPS_REPORT_TO - nothing hard-coded.
 * Sending reuses the receipt-email Resend rails index.cjs already hands the unclaimed-order alert (`send` / `canSend`).
 * Kill switch: AI_BILLING_ALERT_DISABLED=1 -> log only. No recipient or no email rails -> log only, and the boot line says so.
 *
 * WhatsApp (owner, 22 Nov 09:09): the same alert ALSO goes to the owner's WhatsApp - one "failing" per 30 minutes + one
 * "recovered" - sent alongside the email. Backend today: CallMeBot's personal WhatsApp API (one GET, 10 s
 * timeout) with OWNER_ALERT_WHATSAPP (digits, e.g. 91 + mobile) and CALLMEBOT_APIKEY; either missing -> WhatsApp off, and
 * the boot line says so (number masked to its last 4 digits). Own kill switch AI_ALERT_WHATSAPP_DISABLED=1. Each channel
 * keeps its own send state, so a failing or hanging send on one never blocks the other. `createCallMeBotSender` /
 * `deps.sendWhatsApp(text) -> { ok }` is the seam a Meta Cloud API backend replaces later. No number is hard-coded.
 * Telegram (AI-ALERT-TELEGRAM-1, owner 22 Nov 10:51 - CallMeBot's free WhatsApp bot is full): a third channel on the
 * official Bot API (POST /bot<TOKEN>/sendMessage, 10 s timeout), the SAME cadence and texts as WhatsApp, its own send
 * state. TELEGRAM_ALERT_BOT_TOKEN (SECRET - never logged, never in a test; must look like
 * <digits>:<chars>) + TELEGRAM_ALERT_CHAT_ID (POSITIVE digits = a private chat; a negative group/channel id is refused);
 * either missing or invalid -> off, and the boot line says so (chat id masked to its last 4 digits). Kill switch AI_ALERT_TELEGRAM_DISABLED=1. When
 * only the token is set, `bootTelegramHelp` LOGS every distinct PRIVATE chat id (newest first, max 5) from getUpdates (never a group or a
 * channel) for the owner to copy; nothing is ever sent without an explicit TELEGRAM_ALERT_CHAT_ID.
 * ★ ARMING: the process-wide instance is UNARMED until index.cjs's boot wiring calls `configure`. An eval, backfill or any
 *   other script that reaches Gemini through geminiClient only LOGS, even with every env var above set - it never pages.
 * Every send has a 20 s ceiling; a send that has not settled by then counts as failed (retried after 5 min).
 * Nothing secret is logged or mailed: no key, no student data; the body snippet is the error's status + message only.
 */

/** WhatsApp cadence: at most one "failing" message per 30 minutes while it continues. */
const ALERT_EVERY_MS = 30 * 60 * 1000;
/** Email cadence (review N1): the first alert at once, then at most one every 2 h, and at most 6 an IST day (the
 *  "recovered" email counts) - the email shares Resend's free-plan 100/day quota with students' payment receipts. */
const EMAIL_GAP_MS = 2 * 60 * 60 * 1000;
const EMAIL_DAILY_MAX = 6;
/** "Recovered" only after this long with NO key / billing failure (review N2: no failing/recovered flapping). */
const RECOVERY_QUIET_MS = 5 * 60 * 1000;
/** A send that has not settled by now counts as failed, so a hung sender cannot block its channel forever (N9). */
const DISPATCH_TIMEOUT_MS = 20 * 1000;
const IST_OFFSET_MS = 330 * 60 * 1000;
/** Days since the epoch on the IST calendar. */
const istDayNumber = (ms) => Math.floor((ms + IST_OFFSET_MS) / 86400000);
/** A failed send is retried no sooner than this (so a Resend outage cannot turn every student request into a send). */
const SEND_RETRY_MS = 5 * 60 * 1000;
const SNIPPET_MAX = 200;
const BILLING_URL = 'https://aistudio.google.com/billing';

const EMAIL_RE = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
const truthy = (v) => /^(1|true|on|yes)$/i.test(String(v || '').trim());

function isDisabled(env = process.env) {
  return truthy(env && env.AI_BILLING_ALERT_DISABLED);
}

/** AI_ALERT_TO, else OPS_REPORT_TO. One address; '' when none / invalid. */
function alertRecipient(env = process.env) {
  const e = env || {};
  for (const k of ['AI_ALERT_TO', 'OPS_REPORT_TO']) {
    const v = typeof e[k] === 'string' ? e[k].trim() : '';
    if (v && EMAIL_RE.test(v)) return v;
  }
  return '';
}

/** "chetan@example.com" -> "c***@example.com". Never prints the whole local part. */
function maskRecipient(addr) {
  const s = String(addr || '');
  const at = s.indexOf('@');
  if (at < 1) return '***';
  return `${s[0]}***${s.slice(at)}`;
}

const BILLING_429_RE = /prepayment credits|credits are depleted|spend(ing)?[ _-]?cap|billing account|BILLING_DISABLED|billing (is )?(not enabled|disabled)/i;
const PER_DAY_QUOTA_RE = /"quotaId"\s*:\s*"[^"]*PerDay/i;
const PER_MINUTE_RE = /PerMinute/i;
const BAD_KEY_400_RE = /API_KEY_INVALID|API key not valid|API key expired/i;

/**
 * PURE. 'billing' | 'key' when (status, body) is a key / billing failure, else null.
 */
function classifyGeminiFailure(status, body) {
  const s = Number(status);
  const text = typeof body === 'string' ? body : '';
  if (s === 402) return 'billing';
  if (s === 401 || s === 403) return 'key';
  if (s === 400) return BAD_KEY_400_RE.test(text) ? 'key' : null;
  if (s === 429) {
    if (BILLING_429_RE.test(text)) return 'billing';
    if (PER_DAY_QUOTA_RE.test(text) && !PER_MINUTE_RE.test(text)) return 'billing';
    return null;
  }
  return null;
}

/** The error's `status` and `message` only (Gemini's error envelope), trimmed. Never the request, never a key. */
function snippetOf(body) {
  const text = typeof body === 'string' ? body : '';
  let out = '';
  try {
    const parsed = JSON.parse(text);
    const err = parsed && (Array.isArray(parsed) ? parsed[0] && parsed[0].error : parsed.error);
    if (err && typeof err === 'object') {
      out = [err.status, err.message].filter((x) => typeof x === 'string' && x).join(': ');
    }
  } catch {
    /* not JSON */
  }
  if (!out) out = text;
  out = out.replace(/\s+/g, ' ').replace(/(key=)[^&\s"]+/gi, '$1***').trim();
  return out.length > SNIPPET_MAX ? `${out.slice(0, SNIPPET_MAX)}...` : out;
}

function istTime(ms) {
  try {
    return `${new Date(ms).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })} IST`;
  } catch {
    return new Date(ms).toISOString();
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
}

function buildFailureEmail({ status, kind, firstSeenMs, countInWindow, totalCount, snippet }) {
  const lines = [
    `Gemini is refusing LazyTopper's AI calls (HTTP ${status}). Grading, detect, the tutor and the free check are failing for students.`,
    `Status: ${status} (${kind === 'billing' ? 'billing / credits' : 'API key / permission'})`,
    `First seen: ${istTime(firstSeenMs)}`,
    `Failed AI calls since the last alert: ${countInWindow} (since first seen: ${totalCount})`,
    snippet ? `Gemini said: ${snippet}` : '',
    `Check AI Studio billing: ${BILLING_URL}`,
    'If billing is fine, check the API key.',
    'You get at most one of these every 2 hours (6 a day) while it continues, and one "recovered" email once AI has worked for 5 minutes with no billing failure. WhatsApp alerts every 30 minutes if set up.',
  ].filter(Boolean);
  return { subject: `LazyTopper: AI is failing (Gemini ${status} — ${kind === 'billing' ? 'billing' : 'key'})`, text: lines.join('\n') };
}

function buildRecoveredEmail({ recoveredMs, firstSeenMs, totalCount }) {
  const lines = [
    `AI recovered at ${istTime(recoveredMs)}.`,
    `It had been failing since ${istTime(firstSeenMs)} (${totalCount} failed AI calls seen).`,
  ];
  return { subject: 'LazyTopper: AI recovered', text: lines.join('\n') };
}

/** OWNER_ALERT_WHATSAPP as bare digits (a leading + and spaces/dashes are dropped); '' when absent / not 8-15 digits. */
function whatsappNumber(env = process.env) {
  const raw = env && typeof env.OWNER_ALERT_WHATSAPP === 'string' ? env.OWNER_ALERT_WHATSAPP.trim() : '';
  const digits = raw.replace(/^\+/, '').replace(/[\s-]/g, '');
  return /^\d{8,15}$/.test(digits) ? digits : '';
}

/** "91XXXXXX1234" -> "***1234". Never prints more than the last 4 digits. */
function maskPhone(digits) {
  const s = String(digits || '');
  return s.length >= 4 ? `***${s.slice(-4)}` : '***';
}

function isWhatsappDisabled(env = process.env) {
  return truthy(env && env.AI_ALERT_WHATSAPP_DISABLED);
}

const CALLMEBOT_ENDPOINT = 'https://api.callmebot.com/whatsapp.php';
const WHATSAPP_TIMEOUT_MS = 10 * 1000;

/** PURE. The CallMeBot GET URL. Every value is URL-encoded. */
function buildCallMeBotUrl({ phone, text, apiKey }) {
  return `${CALLMEBOT_ENDPOINT}?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apiKey)}`;
}

/**
 * The WhatsApp backend TODAY: CallMeBot's personal WhatsApp API (one GET, 10 s timeout). Resolves { ok }; never rejects.
 * ★ SEAM: this is the ONE function a Meta Cloud API backend replaces later (same signature: text in, { ok } out); the
 * throttle, the kill switches and the message text do not change.
 */
function createCallMeBotSender({ env = process.env, fetchImpl } = {}) {
  return async function sendWhatsApp(text) {
    if (require('./stagingMode.cjs').suppressOutbound('whatsapp alert', { env })) return { ok: false, code: 'staging_suppressed' }; // STAGING-SWITCH-1
    try {
      const phone = whatsappNumber(env);
      const apiKey = env && typeof env.CALLMEBOT_APIKEY === 'string' ? env.CALLMEBOT_APIKEY.trim() : '';
      const f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
      if (!phone || !apiKey || !f) return { ok: false, code: 'not_configured' };
      const res = await f(buildCallMeBotUrl({ phone, text, apiKey }), {
        method: 'GET',
        signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(WHATSAPP_TIMEOUT_MS) : undefined,
      });
      return { ok: !!(res && res.ok), code: res ? `http_${res.status}` : 'no_response' };
    } catch (e) {
      return { ok: false, code: e && e.name === 'TimeoutError' ? 'timeout' : 'network' };
    }
  };
}

function whatsappFailureText({ status, firstSeenMs, totalCount }) {
  return `LazyTopper ALERT: AI failing since ${istTime(firstSeenMs)} (Gemini ${status}, ${totalCount} errors). Check AI Studio billing or the API key.`;
}
function whatsappRecoveredText({ recoveredMs }) {
  return `LazyTopper: AI recovered at ${istTime(recoveredMs)}.`;
}

/* ── Telegram (AI-ALERT-TELEGRAM-1, owner 22 Nov 10:51: CallMeBot's free WhatsApp bot is full) ──────────────────────
   The official Bot API. The bot token is a SECRET: it lives only inside the request URL and is never logged, echoed in a
   result, or written into a test. Alerts go ONLY to TELEGRAM_ALERT_CHAT_ID - never to a chat discovered on the fly, never
   to a group or a channel found in updates (LazyTopper's public channel must never receive one). */
const TELEGRAM_API = 'https://api.telegram.org';
const TELEGRAM_TIMEOUT_MS = 10 * 1000;

const TELEGRAM_TOKEN_RE = /^\d+:[A-Za-z0-9_-]+$/;
/** The raw TELEGRAM_ALERT_BOT_TOKEN ('' when unset). Never log it. */
function telegramTokenRaw(env = process.env) {
  return env && typeof env.TELEGRAM_ALERT_BOT_TOKEN === 'string' ? env.TELEGRAM_ALERT_BOT_TOKEN.trim() : '';
}
/** The bot token when it has the Bot API shape (<digits>:<letters/digits/_/->), else ''. Never log it. */
function telegramToken(env = process.env) {
  const v = telegramTokenRaw(env);
  return TELEGRAM_TOKEN_RE.test(v) ? v : '';
}

function telegramChatIdRaw(env = process.env) {
  return env && typeof env.TELEGRAM_ALERT_CHAT_ID === 'string' ? env.TELEGRAM_ALERT_CHAT_ID.trim() : '';
}
/**
 * TELEGRAM_ALERT_CHAT_ID as POSITIVE digits only - a PRIVATE chat (review N2). A negative id is a group or a channel
 * (e.g. -100... for LazyTopper's public channel) and is refused, so the channel stays OFF. '' when absent / refused.
 */
function telegramChatId(env = process.env) {
  const v = telegramChatIdRaw(env);
  return /^\d{1,20}$/.test(v) ? v : '';
}

function isTelegramDisabled(env = process.env) {
  return truthy(env && env.AI_ALERT_TELEGRAM_DISABLED);
}

/** "123456789" -> "***6789". Never more than the last 4 digits. */
function maskChatId(id) {
  const d = String(id || '').replace(/^-/, '');
  return d.length >= 4 ? `***${d.slice(-4)}` : '***';
}

/** PURE. The sendMessage request. The returned `url` CONTAINS THE TOKEN: never log it. */
function buildTelegramSendRequest({ token, chatId, text }) {
  return {
    url: `${TELEGRAM_API}/bot${token}/sendMessage`,
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
  };
}

/**
 * The Telegram sender: one POST to sendMessage, 10 s timeout. Resolves { ok, code }; never rejects; the code never
 * carries the URL or token. `ok` needs HTTP 2xx and, when the body is JSON, Telegram's own `ok: true`.
 */
function createTelegramSender({ env = process.env, fetchImpl, timeoutMs = TELEGRAM_TIMEOUT_MS } = {}) {
  // CHECKS-POLICY-1: `timeoutMs` (optional, additive) lets a fire-and-forget caller use a shorter timeout; default unchanged (10 s).
  const waitMs = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : TELEGRAM_TIMEOUT_MS;
  return async function sendTelegram(text) {
    if (require('./stagingMode.cjs').suppressOutbound('telegram alert', { env })) return { ok: false, code: 'staging_suppressed' }; // STAGING-SWITCH-1
    try {
      const token = telegramToken(env);
      const chatId = telegramChatId(env);
      const f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
      if (!token || !chatId || !f) return { ok: false, code: 'not_configured' };
      const req = buildTelegramSendRequest({ token, chatId, text });
      const res = await f(req.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: req.body,
        signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(waitMs) : undefined,
      });
      if (!res || !res.ok) return { ok: false, code: res ? `http_${res.status}` : 'no_response' };
      let apiOk = true;
      try {
        const json = typeof res.json === 'function' ? await res.json() : null;
        if (json && json.ok === false) apiOk = false;
      } catch {
        /* a 2xx without a JSON body still counts as sent */
      }
      return { ok: apiOk, code: apiOk ? 'http_200' : 'api_not_ok' };
    } catch (e) {
      return { ok: false, code: e && e.name === 'TimeoutError' ? 'timeout' : 'network' };
    }
  };
}

/**
 * PURE. From a getUpdates `result` array, every DISTINCT PRIVATE chat that messaged the bot, newest first (by update_id),
 * at most `max`: [{ id, username }]. Only `message` / `edited_message` with chat.type === 'private' (and a positive id)
 * count; channel posts, groups, supergroups and membership updates are ignored, so a channel or group is never listed.
 */
function pickPrivateChats(updates, max = 5) {
  const byId = new Map();
  for (const u of Array.isArray(updates) ? updates : []) {
    if (!u || typeof u !== 'object') continue;
    const m = u.message || u.edited_message;
    const chat = m && m.chat;
    if (!chat || chat.type !== 'private') continue;
    const id = String(chat.id);
    if (!/^\d{1,20}$/.test(id)) continue;
    const uid = Number(u.update_id);
    const updateId = Number.isFinite(uid) ? uid : -Infinity;
    const prev = byId.get(id);
    if (prev && !(updateId > prev.updateId)) continue;
    byId.set(id, { updateId, id, username: (m.from && m.from.username) || chat.username || '' });
  }
  return [...byId.values()]
    .sort((x, y) => y.updateId - x.updateId)
    .slice(0, max)
    .map(({ id, username }) => ({ id, username }));
}

/** PURE. The single most recent private chat (see pickPrivateChats), or null. */
function pickPrivateChat(updates) {
  const all = pickPrivateChats(updates, 1);
  return all.length ? all[0] : null;
}

function createAiBillingAlert(deps = {}) {
  let env = deps.env || process.env;
  let send = typeof deps.send === 'function' ? deps.send : null;
  let canSend = typeof deps.canSend === 'function' ? deps.canSend : null;
  let now = typeof deps.now === 'function' ? deps.now : () => Date.now();
  let log = typeof deps.log === 'function' ? deps.log : (line) => console.warn(line);
  let fetchImpl = typeof deps.fetchImpl === 'function' ? deps.fetchImpl : null;
  // `deps.sendWhatsApp(text) -> { ok }` replaces the CallMeBot backend (tests; later the Meta Cloud API).
  let customWhatsApp = typeof deps.sendWhatsApp === 'function' ? deps.sendWhatsApp : null;
  const sendWhatsApp = (text) => (customWhatsApp || createCallMeBotSender({ env, fetchImpl }))(text);
  // `deps.sendTelegram(text) -> { ok }` replaces the Bot API transport (tests use a fake; no token is ever needed there).
  let customTelegram = typeof deps.sendTelegram === 'function' ? deps.sendTelegram : null;
  const sendTelegram = (text) => (customTelegram || createTelegramSender({ env, fetchImpl }))(text);
  // ★ ARMED only by an explicit configure (index.cjs boot wiring) or a factory call that does not say `armed: false`.
  // The process-wide default instance starts UNARMED, so an eval, backfill or other script that reaches Gemini through
  // geminiClient can never page the owner just because the server's env vars are present: it only logs.
  let armed = deps.armed !== false;
  const dispatchTimeoutMs = Number.isFinite(deps.dispatchTimeoutMs) ? deps.dispatchTimeoutMs : DISPATCH_TIMEOUT_MS;

  // Outage state, shared by every channel. `firstSeenMs` marks an outage in progress (null = healthy).
  let firstSeenMs = null;
  let lastFailureMs = null;
  let totalCount = 0;
  let lastStatus = null;
  let lastKind = null;
  let lastRecovery = null; // { ms, since, total } of the last recovery, for an alert that landed after it

  /* Each channel keeps its OWN send state, so a failing (or hanging) send on one never blocks the other.
     `gapMs`: the minimum time between two sends on the channel (alerts and the recovered message alike).
     `dailyMax`: a hard cap per IST day (null = none). The email channel shares Resend's free-plan 100/day quota with
     payment receipts, so it alerts at once, then at most every 2 h, and never more than 6 times an IST day. */
  function makeChannel(name, offReasonFn, deliver, gapMs, dailyMax) {
    return {
      name,
      offReason: offReasonFn,
      deliver, // (message: { kind: 'failure'|'recovered', ... }, key) -> Promise<{ ok }>
      gapMs,
      dailyMax,
      lastSendMs: null, // the last send ATTEMPT (kept across recovery, so flapping cannot beat the gap)
      dayKey: null,
      sentToday: 0,
      windowCount: 0,
      alerted: false,
      sending: false,
    };
  }

  function emailOffReason() {
    if (!armed) return 'not armed (only the server boot wiring arms it)';
    if (isDisabled(env)) return 'AI_BILLING_ALERT_DISABLED=1';
    if (!alertRecipient(env)) return 'no recipient (set AI_ALERT_TO or OPS_REPORT_TO)';
    if (!send) return 'no email sender wired';
    let ready = true;
    try {
      ready = canSend ? !!canSend() : true;
    } catch {
      ready = false;
    }
    if (!ready) return 'email not configured (PAYMENT_EMAIL_ENABLED + RESEND_API_KEY on a verified sender)';
    return '';
  }

  function whatsappOffReason() {
    if (!armed) return 'not armed (only the server boot wiring arms it)';
    if (isDisabled(env)) return 'AI_BILLING_ALERT_DISABLED=1';
    if (isWhatsappDisabled(env)) return 'AI_ALERT_WHATSAPP_DISABLED=1';
    if (customWhatsApp) return '';
    const missing = [];
    if (!whatsappNumber(env)) missing.push('OWNER_ALERT_WHATSAPP');
    if (!(env && typeof env.CALLMEBOT_APIKEY === 'string' && env.CALLMEBOT_APIKEY.trim())) missing.push('CALLMEBOT_APIKEY');
    return missing.length ? `missing ${missing.join(' + ')}` : '';
  }

  function telegramOffReason() {
    if (!armed) return 'not armed (only the server boot wiring arms it)';
    if (isDisabled(env)) return 'AI_BILLING_ALERT_DISABLED=1';
    if (isTelegramDisabled(env)) return 'AI_ALERT_TELEGRAM_DISABLED=1';
    if (customTelegram) return '';
    // Never echo either value: the reason names the setting only.
    const missing = [];
    const reasons = [];
    const rawToken = telegramTokenRaw(env);
    if (!rawToken) missing.push('TELEGRAM_ALERT_BOT_TOKEN');
    else if (!telegramToken(env)) reasons.push('missing/invalid token');
    const rawChat = telegramChatIdRaw(env);
    if (!rawChat) missing.push('TELEGRAM_ALERT_CHAT_ID');
    else if (!telegramChatId(env)) reasons.push('chat id must be a private chat');
    if (missing.length) reasons.unshift(`missing ${missing.join(' + ')}`);
    return reasons.join('; ');
  }

  const emailChannel = makeChannel(
    'email',
    emailOffReason,
    (m, key) => {
      const mail =
        m.kind === 'failure'
          ? buildFailureEmail({ status: m.status, kind: m.errKind, firstSeenMs: m.firstSeenMs, countInWindow: m.countInWindow, totalCount: m.totalCount, snippet: m.snippet })
          : buildRecoveredEmail({ recoveredMs: m.recoveredMs, firstSeenMs: m.firstSeenMs, totalCount: m.totalCount });
      return send({
        to: alertRecipient(env),
        subject: mail.subject,
        text: mail.text,
        html: `<pre>${escapeHtml(mail.text)}</pre>`,
        idempotencyKey: key,
        category: 'ai_billing_alert',
      });
    },
    EMAIL_GAP_MS,
    EMAIL_DAILY_MAX,
  );
  const whatsappChannel = makeChannel(
    'whatsapp',
    whatsappOffReason,
    (m) => sendWhatsApp(m.kind === 'failure' ? whatsappFailureText(m) : whatsappRecoveredText(m)),
    ALERT_EVERY_MS,
    null,
  );
  // Telegram: the SAME cadence and texts as WhatsApp (one "failing" per 30 min + one "recovered"), its own send state.
  const telegramChannel = makeChannel(
    'telegram',
    telegramOffReason,
    (m) => sendTelegram(m.kind === 'failure' ? whatsappFailureText(m) : whatsappRecoveredText(m)),
    ALERT_EVERY_MS,
    null,
  );
  const channels = [emailChannel, whatsappChannel, telegramChannel];

  function configure(next = {}) {
    if (next.env) env = next.env;
    if (typeof next.send === 'function') send = next.send;
    if (typeof next.canSend === 'function') canSend = next.canSend;
    if (typeof next.now === 'function') now = next.now;
    if (typeof next.log === 'function') log = next.log;
    if (typeof next.fetchImpl === 'function') fetchImpl = next.fetchImpl;
    if (typeof next.sendWhatsApp === 'function') customWhatsApp = next.sendWhatsApp;
    if (typeof next.sendTelegram === 'function') customTelegram = next.sendTelegram;
    armed = next.armed !== false; // configuring IS arming (index.cjs); `armed: false` disarms
  }

  /** The boot line. Never prints a key; the recipient and number are masked. */
  function describe() {
    const e = emailOffReason();
    const w = whatsappOffReason();
    const emailPart = e ? `alert OFF (${e}) - log only.` : `alert ON to ${maskRecipient(alertRecipient(env))}`;
    const waPart = w
      ? `WhatsApp OFF (${w})`
      : `WhatsApp ON to ${customWhatsApp && !whatsappNumber(env) ? 'a custom sender' : maskPhone(whatsappNumber(env))}`;
    const t = telegramOffReason();
    const tgPart = t
      ? `Telegram OFF (${t})`
      : `Telegram ON to chat ${customTelegram && !telegramChatId(env) ? 'a custom sender' : maskChatId(telegramChatId(env))}`;
    return `[ai-billing] ${emailPart} | ${waPart} | ${tgPart}`;
  }

  /**
   * Boot helper: when the bot token is set but TELEGRAM_ALERT_CHAT_ID is not, read getUpdates ONCE (10 s) and LOG the
   * most recent PRIVATE chat id for the owner to copy into the env. It never sends anything to anyone, never adopts the
   * id itself, and ignores groups and channels. Never logs the token. Resolves (never rejects) when done.
   */
  async function bootTelegramHelp() {
    if (require('./stagingMode.cjs').suppressOutbound('telegram getUpdates', { env })) return; // STAGING-SWITCH-1
    const say = (line) => {
      try {
        log(line);
      } catch {
        /* a broken logger never matters */
      }
    };
    try {
      if (!armed || isDisabled(env) || isTelegramDisabled(env)) return null;
      const token = telegramToken(env);
      if (!token || telegramChatId(env)) return null;
      const f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
      if (!f) return null;
      let res;
      try {
        res = await f(`${TELEGRAM_API}/bot${token}/getUpdates`, {
          method: 'GET',
          signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(TELEGRAM_TIMEOUT_MS) : undefined,
        });
      } catch (e) {
        say(`[ai-billing] Telegram: could not read the bot's updates (${e && e.name === 'TimeoutError' ? 'timeout' : 'network'}).`);
        return null;
      }
      if (!res || !res.ok) {
        say(`[ai-billing] Telegram: could not read the bot's updates (http_${res ? res.status : 0}).`);
        return null;
      }
      let json = null;
      try {
        json = await res.json();
      } catch {
        json = null;
      }
      const chats = pickPrivateChats(json && json.result, 5);
      if (!chats.length) {
        say('[ai-billing] Telegram: no private chat found - send /start to your bot, then restart.');
        return null;
      }
      // Every distinct private chat (newest first, max 5), so the owner picks HIS own id - never adopted here (N1).
      const list = chats.map((c) => `${c.id} (@${c.username || 'unknown'})`).join('; ');
      say(`[ai-billing] Telegram private chats: ${list}; set TELEGRAM_ALERT_CHAT_ID to YOUR id`);
      return chats;
    } catch {
      return null;
    }
  }

  /** Room left today on a capped channel (and roll the IST day). */
  function underDailyCap(ch, t) {
    if (ch.dailyMax === null) return true;
    const day = istDayNumber(t);
    if (ch.dayKey !== day) {
      ch.dayKey = day;
      ch.sentToday = 0;
    }
    return ch.sentToday < ch.dailyMax;
  }

  /** Fire-and-forget on ONE channel. Resolves to a boolean; never rejects; gives up after `dispatchTimeoutMs`. */
  function dispatch(ch, message, key, t) {
    ch.sending = true;
    ch.lastSendMs = t;
    if (ch.dailyMax !== null) ch.sentToday += 1; // an ATTEMPT counts: the cap protects the shared quota
    let timer = null;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve(false), dispatchTimeoutMs);
      if (timer && typeof timer.unref === 'function') timer.unref();
    });
    const attempt = Promise.resolve()
      .then(() => ch.deliver(message, key))
      .then(
        (r) => !!(r && r.ok),
        () => false,
      );
    return Promise.race([attempt, timeout]).finally(() => {
      clearTimeout(timer);
      ch.sending = false;
    });
  }

  function sendRecovered(ch, rec) {
    const t = now();
    if (ch.offReason() || ch.sending || !underDailyCap(ch, t)) return;
    void dispatch(ch, { kind: 'recovered', recoveredMs: rec.ms, firstSeenMs: rec.since, totalCount: rec.total }, `ai-billing-recovered-${rec.since}`, t)
      .then((ok) => {
        log(ok ? `[ai-billing] recovered ${ch.name} sent` : `[ai-billing] recovered ${ch.name} NOT sent (send failed)`);
      })
      .catch(() => {});
  }

  function maybeAlert(ch, t, status, errKind, snippet) {
    if (ch.offReason() || ch.sending) return;
    if (ch.lastSendMs !== null && t - ch.lastSendMs < ch.gapMs) return;
    if (!underDailyCap(ch, t)) return;
    const previous = ch.lastSendMs;
    const outage = firstSeenMs;
    const message = { kind: 'failure', status, errKind, firstSeenMs: outage, countInWindow: ch.windowCount, totalCount, snippet };
    ch.windowCount = 0;
    void dispatch(ch, message, `ai-billing-alert-${outage}-${t}`, t)
      .then((ok) => {
        if (ok) {
          // Only if this outage is still the current one (a recovery may have landed while the send was in flight).
          if (firstSeenMs === outage) ch.alerted = true;
          else if (lastRecovery && lastRecovery.since === outage) sendRecovered(ch, lastRecovery);
          log(`[ai-billing] alert ${ch.name} sent (status=${status})`);
        } else {
          // Retry no sooner than SEND_RETRY_MS, and never earlier than the channel's gap would have allowed anyway.
          ch.lastSendMs = Math.max(previous === null ? -Infinity : previous, t - ch.gapMs + SEND_RETRY_MS);
          log(`[ai-billing] alert ${ch.name} NOT sent (send failed)`);
        }
      })
      .catch(() => {});
  }

  /**
   * One key / billing failure from Gemini (one failed AI call). Synchronous and cheap; nothing is awaited. Never throws.
   * `kind` is optional ('billing' | 'key'); derived from the status when absent.
   */
  function note(status, snippet, kind) {
    try {
      const t = now();
      const k = kind || (Number(status) === 402 || Number(status) === 429 ? 'billing' : 'key');
      if (firstSeenMs === null) firstSeenMs = t;
      lastFailureMs = t;
      totalCount += 1;
      lastStatus = status;
      lastKind = k;
      try {
        log(`[ai-billing] FAILURE status=${status} count=${totalCount}`);
      } catch {
        /* a broken logger never stops the alert */
      }
      for (const ch of channels) {
        try {
          ch.windowCount += 1;
          maybeAlert(ch, t, status, k, snippet);
        } catch {
          /* one channel never stops the other */
        }
      }
    } catch {
      /* an alert must never matter to the caller */
    }
  }

  /**
   * A successful Gemini response. Cheap no-op while healthy. Never throws. An outage is declared over only after
   * RECOVERY_QUIET_MS with NO key / billing failure (one model failing while another succeeds must not flap).
   */
  function noteOk() {
    try {
      if (firstSeenMs === null) return;
      const t = now();
      if (lastFailureMs !== null && t - lastFailureMs < RECOVERY_QUIET_MS) return;
      const since = firstSeenMs;
      const total = totalCount;
      firstSeenMs = null;
      lastFailureMs = null;
      totalCount = 0;
      lastRecovery = { ms: t, since, total };
      try {
        log(`[ai-billing] RECOVERED after ${total} failed AI calls`);
      } catch {
        /* a broken logger never stops the recovery */
      }
      for (const ch of channels) {
        try {
          const wasAlerted = ch.alerted;
          ch.alerted = false;
          ch.windowCount = 0;
          if (wasAlerted) sendRecovered(ch, lastRecovery);
        } catch {
          /* one channel never stops the other */
        }
      }
    } catch {
      /* never matters to the caller */
    }
  }

  function state() {
    const ch = (c) => ({ lastSendMs: c.lastSendMs, sentToday: c.sentToday, windowCount: c.windowCount, alerted: c.alerted, sending: c.sending });
    return { armed, firstSeenMs, lastFailureMs, totalCount, lastStatus, lastKind, email: ch(emailChannel), whatsapp: ch(whatsappChannel), telegram: ch(telegramChannel) };
  }

  return { note, noteOk, configure, describe, state, bootTelegramHelp };
}

// The process-wide instance the gateway reports to. It starts UNARMED: only index.cjs's boot wiring (`configure`) arms it.
// Until then - and in every eval, backfill or script that never calls `configure` - it LOGS ONLY, whatever the env says.
const defaultAlert = createAiBillingAlert({ armed: false });

module.exports = {
  createAiBillingAlert,
  classifyGeminiFailure,
  snippetOf,
  alertRecipient,
  maskRecipient,
  isDisabled,
  buildFailureEmail,
  buildRecoveredEmail,
  // WhatsApp channel (CallMeBot today; `sendWhatsApp` is the seam for the Meta Cloud API).
  whatsappNumber,
  maskPhone,
  isWhatsappDisabled,
  buildCallMeBotUrl,
  createCallMeBotSender,
  whatsappFailureText,
  whatsappRecoveredText,
  CALLMEBOT_ENDPOINT,
  WHATSAPP_TIMEOUT_MS,
  note: (status, snippet, kind) => defaultAlert.note(status, snippet, kind),
  noteOk: () => defaultAlert.noteOk(),
  configure: (deps) => defaultAlert.configure(deps),
  describe: () => defaultAlert.describe(),
  bootTelegramHelp: () => defaultAlert.bootTelegramHelp(),
  // Telegram channel (AI-ALERT-TELEGRAM-1).
  telegramChatId,
  isTelegramDisabled,
  maskChatId,
  buildTelegramSendRequest,
  createTelegramSender,
  pickPrivateChat,
  pickPrivateChats,
  telegramToken,
  TELEGRAM_TIMEOUT_MS,
  defaultAlert,
  ALERT_EVERY_MS,
  EMAIL_GAP_MS,
  EMAIL_DAILY_MAX,
  RECOVERY_QUIET_MS,
  DISPATCH_TIMEOUT_MS,
  SEND_RETRY_MS,
  BILLING_URL,
};
