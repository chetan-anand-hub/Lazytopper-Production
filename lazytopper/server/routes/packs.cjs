'use strict';
// PACKS-SERVER-1 - GET /api/packs/mine: the PDF packs the verified caller owns, plus the licensee
// (name + email) the client prints on every page. AUTH REQUIRED (401 otherwise).
//
// Deliberately NOT behind PACKS_ENABLED: a pack a student paid for stays downloadable if the flag is
// ever turned off (contract §1). The licensee comes from the server's own auth record for the VERIFIED
// uid (deps.getLicensee) - never from a header, query or body.

const { entitledFileKeys, isCc27Disabled, CC27_FILES } = require('../services/cc27Bonus.cjs');
const { listPacks } = require('../services/packGrant.cjs');
const { deriveEffectiveTier } = require('../services/entitlement.cjs');
const { readRawBody } = require('./payments.cjs');
const { templateIdForPackFile } = require('../services/packCovering.cjs');
const { boardPassCreditFor } = require('../services/packCredit.cjs');
// TS-UPGRADE-CREDIT-1: the Test Series Pack's base comes off the Board Pass (GST on the difference) - reported for the UI.
const { testSeriesUpgradeCreditFor, applyTsCreditToQuote } = require('../services/tsUpgradeCredit.cjs');
// REDOWNLOAD-ENFORCE-1: the pack re-download date (31 Mar 2027 from 5 Nov 2026; 31 May 2027 before), on the SERVER clock.
const { splitByRedownload } = require('../services/packTerms.cjs');
const { quotePass } = require('./payments.cjs');
// PAY-PHONE-1: a phone-only account is licensed by its MASKED verified number (never the full number).
const { maskIndianMobile } = require('../services/guestPay.cjs');

const PACKS_MINE_PATH = '/api/packs/mine';
const { TEST_SERIES_SKU } = require('../services/packProducts.cjs');
// SERVER-PDF-1 PR-B: a stamped copy of one pack file / of one group of them, as a 15-minute signed link. POST, credentialed.
const PACKS_FILE_LINK_PATH = '/api/packs/file-link';
const PACKS_ZIP_LINK_PATH = '/api/packs/zip-link';
const MAX_JSON_BYTES = 2 * 1024;
const ID_PATTERN = /^[A-Za-z0-9_:|.\- ]{1,200}$/;
const LINKS_PER_HOUR = 240;
const ZIPS_PER_HOUR = 30;
/** Kill switch: PACK_SERVER_PDF_DISABLED=1 -> both routes answer 404 and the client builds the PDF itself, as before. */
function isServerPdfDisabled(env = process.env) {
  return /^(1|true|on|yes)$/i.test(String((env && env.PACK_SERVER_PDF_DISABLED) || '').trim());
}
// BONUS-BOOK-1: the CBQ Pack's bonus complete book (one pre-built PDF per subject), as a 15-minute signed link. POST, credentialed.
const PACKS_BONUS_LINK_PATH = '/api/packs/bonus-link';
// CC27-SITE-1: the Crash Course 2027 bonus (books + chapter sheets), a 15-minute signed link. POST, credentialed.
const PACKS_CC27_LINK_PATH = '/api/packs/cc27-link';
/** Kill switch: BONUS_BOOK_DISABLED=1 -> no row in /mine and the link route answers 404. The row is also hidden until the file is uploaded. */
function isBonusBookDisabled(env = process.env) {
  return /^(1|true|on|yes)$/i.test(String((env && env.BONUS_BOOK_DISABLED) || '').trim());
}
/** `pack_cbq:maths` -> 'maths', `pack_cbq:science` -> 'science'; anything else (no bundle or Subject Pack includes CBQs) -> null. */
function bonusSubjectOf(packId) {
  const m = /^pack_cbq:(maths|science)$/.exec(String(packId));
  return m ? m[1] : null;
}
/** The subscription document the Board Pass quote is read from (same collection passGrant writes). */
const SUBSCRIPTIONS_COLLECTION = 'subscriptions';

/**
 * CHECKS-POLICY-1 - the policy fields a Test Series / free-test status carries (each present only when the service sent it, i.e.
 * only while the policy is live or once an extra check was granted). PURE.
 */
function policyFieldsOf(t) {
  const out = {};
  if (t && (t.policy === 'v1' || t.policy === 'v2')) out.policy = t.policy;
  if (t && Number.isInteger(t.checksPerFullPaper)) out.checksPerFullPaper = t.checksPerFullPaper;
  if (t && Number.isInteger(t.checksPerChapterPaper)) out.checksPerChapterPaper = t.checksPerChapterPaper;
  if (t && t.extra && typeof t.extra === 'object') out.extra = t.extra;
  if (t && Number.isInteger(t.recheckBaseInr)) out.recheckBaseInr = t.recheckBaseInr;
  return out;
}

function createPackRoutes(deps = {}) {
  const { sendJson, verifiedCaller, adminFirestore, getLicensee, telemetry, cbqTutorTaste, testSeriesChecks, now = () => Date.now(), foundingOfferOpen, packPdf, env = process.env } = deps;

  function emit(event) {
    try {
      if (telemetry && typeof telemetry.increment === 'function') telemetry.increment(event, 1);
    } catch {
      /* a counter must never fail a request */
    }
  }

  /**
   * The ownership + licensee prefix every pack route shares (/mine and the PDF links): the VERIFIED uid, the licensee from the server's
   * own auth record, the packs the student owns, split by the re-download window on the SERVER clock. Sends the refusal itself and
   * returns null when there is none. `scope` only names the counters ('mine' keeps today's `packs.mine.*` names).
   */
  async function resolveBuyer(req, res, scope) {
    const uid = await verifiedCaller.resolveVerifiedUid(req);
    if (!uid) {
      sendJson(res, 401, { ok: false, error: 'unauthenticated' });
      return null;
    }
    if (!adminFirestore) {
      emit(`packs.${scope}.unavailable`);
      sendJson(res, 503, { ok: false, error: 'Packs are unavailable right now.' });
      return null;
    }
    // The licensee is printed on every page of every PDF: without a real email — or, for a phone-only account
    // (PAY-PHONE-1), its verified phone number MASKED (+91 98•••••948) — there is nothing safe to print, so refuse
    // (503) rather than hand back blanks. Checked first; nothing about the packs is sent. An account WITH an email is
    // licensed exactly as before (the phone is not even read). The full phone number never leaves the server.
    let licensee = null;
    try {
      const got = typeof getLicensee === 'function' ? await getLicensee(uid) : null;
      const email = got && typeof got.email === 'string' ? got.email.trim() : '';
      const name = got && typeof got.name === 'string' ? got.name : '';
      if (email) licensee = { name, email };
      else {
        const phone = maskIndianMobile(got && typeof got.phone === 'string' ? got.phone : '');
        if (phone) licensee = { name, email: '', phone };
      }
    } catch {
      /* falls through to licensee_unavailable */
    }
    if (!licensee) {
      emit(`packs.${scope}.licensee_unavailable`);
      sendJson(res, 503, { ok: false, error: 'licensee_unavailable' });
      return null;
    }
    let owned;
    try {
      owned = await listPacks(adminFirestore, uid);
    } catch (e) {
      emit(`packs.${scope}.read_failed`);
      console.error(`[packs/${scope}] read failed:`, e && e.message);
      sendJson(res, 500, { ok: false, error: 'Could not read your packs.' });
      return null;
    }
    // REDOWNLOAD-ENFORCE-1: a pack whose re-download date has passed (SERVER clock) is no longer served - it leaves `packs`
    // (the list the client builds PDFs from, so no Download button can appear for it) and is reported in `endedPacks` with
    // its date, so My packs can say so honestly. The entitlement document is NOT touched. Before the date `packs` is the
    // same list as before and `endedPacks` is absent: the response is byte-identical to today's.
    const { open, ended } = splitByRedownload(owned, now());
    if (ended.length > 0) emit(`packs.${scope}.redownload_ended`);
    return { uid, licensee, owned, open, ended };
  }

  async function handleMine(req, res) {
    const buyer = await resolveBuyer(req, res, 'mine');
    if (!buyer) return undefined;
    const { uid, licensee, owned, open: packs, ended } = buyer;
    // PACK-CREDIT-1: what the student's recent packs take off a Board Pass right now, and what the server says
    // the student would then pay (payInr = the server's Board Pass quote less the credit). READ ONLY. A failed
    // or doubtful read is credit 0 (the packs themselves are still returned). The order route decides the
    // amount actually charged, again, with the same rule.
    let boardPassCredit = { creditInr: 0, expiresAtMs: null, payInr: null };
    // TS-FREE-CHECK-1 (review nit 5): the subscription read below also tells whether the caller is Premium (a Board Pass holder
    // or an admin grant), so `freeTest` is never sent to them. null = unread (the free test is then not shown either).
    let premium = null;
    try {
      const snap = await adminFirestore.collection(SUBSCRIPTIONS_COLLECTION).doc(uid).get();
      const stored = snap && snap.exists ? snap.data() || {} : {};
      const nowMs = now();
      premium = deriveEffectiveTier(stored, nowMs).tier === 'premium';
      const quote = quotePass(stored, 'till_boards', nowMs, { foundingOfferOpen });
      const credit = await boardPassCreditFor(adminFirestore, uid, 'till_boards', quote.pricePaidInr, nowMs);
      if (credit.readFailed) emit('packs.mine.credit_read_failed');
      if (credit.creditInr > 0) {
        boardPassCredit = { creditInr: credit.creditInr, expiresAtMs: credit.expiresAtMs, payInr: quote.pricePaidInr - credit.creditInr };
      } else if (!credit.readFailed && owned.some((p) => p && p.sku === TEST_SERIES_SKU)) {
        // TS-UPGRADE-CREDIT-1: a Test Series owner (only - nobody else's response changes) whose purchase the server can prove
        // sees the upgrade: creditInr = the Test Series BASE credited, payInr = what the order route will charge, and the
        // upgrade's own base / GST so the UI can say "₹918 + GST". `kind` marks it; `expiresAtMs` is null (no window), so a
        // client that only knows PACK-CREDIT-1 ignores it. The SAME functions decide the order's amount.
        const ts = await testSeriesUpgradeCreditFor(adminFirestore, uid, 'till_boards', env);
        if (ts.readFailed) emit('packs.mine.ts_credit_read_failed');
        const applied = ts.creditBaseInr > 0 ? applyTsCreditToQuote(quote, ts, nowMs) : null;
        if (applied && applied.fields.tsUpgradeCreditInr > 0) {
          boardPassCredit = {
            creditInr: applied.fields.tsUpgradeCreditInr,
            expiresAtMs: null,
            payInr: applied.quote.pricePaidInr,
            kind: 'test_series_upgrade',
            baseInr: applied.quote.gst.baseInr,
            gstInr: applied.quote.gst.gstInr,
            fullBaseInr: applied.fields.tsUpgradeFullBaseInr,
          };
        }
      }
    } catch {
      emit('packs.mine.credit_read_failed');
    }
    // CBQ-TUTOR-TASTE-1: how many of the 3 CBQ-Pack tutor questions are left. READ ONLY, additive, and present only
    // for a student who owns a CBQ Pack (the client shows its banner from it, and only to a non-Premium student).
    let tutorTaste;
    try {
      if (owned.some((p) => p.sku === 'pack_cbq') && cbqTutorTaste && typeof cbqTutorTaste.status === 'function') {
        const t = await cbqTutorTaste.status(uid);
        if (t && t.owned) tutorTaste = { used: t.used, left: t.left, limit: t.limit };
      }
    } catch {
      tutorTaste = undefined;
    }
    // TS-PACK-1: `ownsTestSeries` (true while the Test Series Pack is valid - it is in `packs` only until 28 Feb 2027, end of day IST, server
    // clock) unlocks the series papers in the browser; `testSeries` carries the per-paper check counts (READ ONLY). Both are
    // present only for a student who bought the pack, so every other response is byte-identical to before.
    let testSeries;
    const ownsTestSeries = packs.some((p) => p && p.sku === TEST_SERIES_SKU);
    if (owned.some((p) => p && p.sku === TEST_SERIES_SKU)) {
      try {
        const t = testSeriesChecks && typeof testSeriesChecks.status === 'function' ? await testSeriesChecks.status(uid) : null;
        if (t) testSeries = { validUntilMs: t.validUntilMs, checksPerPaper: t.checksPerPaper, used: t.used, ...(t.freeRecheck ? { freeRecheck: t.freeRecheck } : {}), ...policyFieldsOf(t) };
      } catch {
        testSeries = undefined;
      }
    }
    // TS-FREE-CHECK-1: a student WITHOUT the pack sees their ONE free test's written-check state (READ ONLY): `paperKey` (the paper
    // the server pinned at the first written check, or null = none yet), `checksPerPaper`, `used`, `freeRecheck`. Absent when the rule
    // is off (TS_FREE_WRITTEN_CHECK_DISABLED / TS_CHECKS_DISABLED), for a pack owner, for a Premium account (or when its tier could
    // not be read), or when it cannot be read - the browser then
    // shows today's MCQ-only free test. The server decides every grade (testSeriesChecks.hold); this only decides what the page SHOWS.
    let freeTest;
    if (premium === false && !owned.some((p) => p && p.sku === TEST_SERIES_SKU) && testSeriesChecks && typeof testSeriesChecks.freeTestStatus === 'function') {
      try {
        const f = await testSeriesChecks.freeTestStatus(uid);
        if (f) freeTest = { paperKey: f.paperKey, checksPerPaper: f.checksPerPaper, used: f.used, ...(f.freeRecheck ? { freeRecheck: true } : {}), ...policyFieldsOf(f) };
      } catch {
        freeTest = undefined;
      }
    }
    // CHECKS-POLICY-1: a NEW (v2) Board Pass buyer's per-paper check counts (READ ONLY). Present only while the policy is live and
    // only for a v2 Premium buyer, so every other response (and every response before go-live) is byte-identical to before.
    let boardPassChecks;
    if (premium === true && testSeriesChecks && typeof testSeriesChecks.boardPassStatus === 'function') {
      try {
        const b = await testSeriesChecks.boardPassStatus(uid);
        if (b) boardPassChecks = b;
      } catch {
        boardPassChecks = undefined;
      }
    }
    // BONUS-BOOK-1: the packIds of the open CBQ Packs whose subject's complete book is uploaded (packs/bonus/). Absent otherwise, so
    // the "Bonus: complete book (PDF)" row stays hidden until the owner uploads the file. Never fails the response.
    let bonusBooks = [];
    try {
      bonusBooks = await bonusBookPackIds(packs);
    } catch {
      bonusBooks = [];
    }
    // BP-CBQBOOKS-1: a running PAID Board Pass also gets both CBQ complete books. A separate additive field (subjects present), so the
    // `bonusBooks` shape old clients read is unchanged. Never fails the response.
    // N3: the paid-pass read happens once per /mine and is shared by the CBQ books and the Crash Course ladder.
    let paid = null;
    try {
      paid = await paidBoardPass(uid);
    } catch {
      paid = null;
    }
    let boardPassBooks = [];
    try {
      boardPassBooks = await boardPassBookSubjects(packs, paid);
    } catch {
      boardPassBooks = [];
    }
    // CC27-SITE-1: the Crash Course 2027 file keys this caller is entitled to AND that are uploaded (absent = no rows). Never fails the response.
    let cc27 = [];
    try {
      cc27 = await cc27EntitledPresent(packs, paid);
    } catch {
      cc27 = [];
    }
    // C12-TS-RUNNER-1: ONLY when the Class 12 Test Series page asks (`/api/packs/mine?c12=1`), per Class 12 product: whether it is
    // owned (its own packId, never the Class 10 series or a Board Pass), its per-paper check counts, and a non-owner's free-test state
    // for THAT product. Read only; every other response (every Class 10 page) is byte-identical to before.
    let c12;
    if (/[?&]c12=1(&|$)/.test(String((req && req.url) || ''))) {
      c12 = {};
      // C12-CHECKS-1: the checks-policy fields (present only while the policy is live / once an extra check is granted) ride along.
      const c12PolicyFields = (x) => Object.fromEntries(['policy', 'checksPerFullPaper', 'checksPerChapterPaper', 'extra', 'recheckBaseInr'].filter((k) => x[k] !== undefined).map((k) => [k, x[k]]));
      const { isLivePack } = require('../services/testSeriesChecks.cjs');
      const c12Now = now();
      // CHEM-PRODUCT-1: Chemistry (043) rides along only once it is launched (TS_C12_CHEM_ENABLED=1) or the caller holds a Chemistry pack
      // (an admin grant), so every response before launch is byte-identical to the Maths-only one.
      const c12Rows = [['std', 'c12-std', 'test_series_c12_std'], ['app', 'c12-app', 'test_series_c12_app']];
      if (String((env && env.TS_C12_CHEM_ENABLED) || '').trim() === '1' || packs.some((p) => p && p.sku === 'test_series_c12_chem')) c12Rows.push(['chem', 'c12-chem', 'test_series_c12_chem']);
      // PHYS-PRODUCT-1: Physics (042) likewise, once TS_C12_PHYS_ENABLED=1 or the caller holds a Physics pack (an admin grant).
      if (String((env && env.TS_C12_PHYS_ENABLED) || '').trim() === '1' || packs.some((p) => p && p.sku === 'test_series_c12_phys')) c12Rows.push(['phys', 'c12-phys', 'test_series_c12_phys']);
      // BIO-PRODUCT-1: Biology (044) likewise, once TS_C12_BIO_ENABLED=1 or the caller holds a Biology pack.
      if (String((env && env.TS_C12_BIO_ENABLED) || '').trim() === '1' || packs.some((p) => p && p.sku === 'test_series_c12_bio')) c12Rows.push(['bio', 'c12-bio', 'test_series_c12_bio']);
      for (const [field, family, sku] of c12Rows) {
        // `owns` = a LIVE pack of this product (its own sku + packId, not past its end date) - an expired one never reads "can check".
        const owns = packs.some((p) => p && p.sku === sku && isLivePack(p, c12Now, family));
        const entry = { owns, active: owns };
        try {
          if (owns && testSeriesChecks && typeof testSeriesChecks.status === 'function') {
            const t = await testSeriesChecks.status(uid, family);
            if (t) entry.status = { active: t.active === true, validUntilMs: t.validUntilMs, checksPerPaper: t.checksPerPaper, used: t.used, ...(t.freeRecheck ? { freeRecheck: t.freeRecheck } : {}), ...c12PolicyFields(t) };
          } else if (!owns && testSeriesChecks && typeof testSeriesChecks.freeTestStatus === 'function') {
            const f = await testSeriesChecks.freeTestStatus(uid, family);
            if (f) entry.freeTest = { paperKey: f.paperKey, checksPerPaper: f.checksPerPaper, used: f.used, ...(f.freeRecheck ? { freeRecheck: true } : {}), ...c12PolicyFields(f) };
          }
        } catch {
          /* the page shows "couldn't confirm" for that product's checks; the server still decides every grade */
        }
        c12[field] = entry;
      }
    }
    return sendJson(res, 200, {
      packs,
      licensee,
      boardPassCredit,
      ...(tutorTaste ? { tutorTaste } : {}),
      ...(ended.length > 0 ? { endedPacks: ended } : {}),
      ...(ownsTestSeries ? { ownsTestSeries: true } : {}),
      ...(testSeries ? { testSeries } : {}),
      ...(freeTest ? { freeTest } : {}),
      ...(boardPassChecks ? { boardPassChecks } : {}),
      ...(bonusBooks.length > 0 ? { bonusBooks } : {}),
      ...(boardPassBooks.length > 0 ? { boardPassBooks } : {}),
      ...(cc27.length > 0 ? { cc27 } : {}),
      ...(c12 ? { c12 } : {}),
    });
  }

  // ---- SERVER-PDF-1 PR-B: stamped copies as signed links ----
  const hits = new Map();
  function limited(key, max) {
    const t = now();
    const recent = (hits.get(key) || []).filter((x) => t - x < 60 * 60 * 1000);
    recent.push(t);
    hits.delete(key);
    hits.set(key, recent); // most recently used last
    // bound the map by evicting the LEAST recently used keys (never everyone's counters at once). Per instance: a limit per process.
    while (hits.size > 5000) hits.delete(hits.keys().next().value);
    return recent.length > max;
  }

  async function readBody(req, res) {
    try {
      const buf = await readRawBody(req, MAX_JSON_BYTES);
      const parsed = JSON.parse(buf.length ? buf.toString('utf8') : '{}');
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
      return parsed;
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid JSON' });
      return null;
    }
  }

  /**
   * true = the student holds a PAID pass: the SAME rule the entitlement gate uses (`deriveEffectiveTier(raw, now) === 'premium'`: a
   * running paid pass, an admin grant, and the sign-up-trial-written-after-a-claimed-pass race all count; an unreadable `passEnd` or a
   * stray one on a free document does not). false = known not paid (the Board Pass card is shown) - null = the read failed (no card,
   * like the client's "unknown"). Edge cases where this can differ from the browser's own paid check: the browser reads its cached
   * subscription, the server the stored document at request time.
   */
  async function paidBoardPass(uid) {
    try {
      const snap = await adminFirestore.collection(SUBSCRIPTIONS_COLLECTION).doc(uid).get();
      const d = snap && snap.exists ? snap.data() || {} : {};
      return deriveEffectiveTier(d, now()).tier === 'premium';
    } catch {
      return null;
    }
  }

  /** The 404 a disabled / unwired feature gives: the client reads it as "build it yourself", exactly as before this existed. */
  function unavailable(res) {
    return sendJson(res, 404, { error: 'Not Found' });
  }

  function failure(res, e, scope) {
    const code = e && e.code;
    if (code === 'not_ready') {
      emit(`packs.${scope}.not_ready`);
      return sendJson(res, 503, { ok: false, error: 'not_ready' });
    }
    if (code === 'busy') return sendJson(res, 429, { ok: false, error: 'too_many_requests' });
    if (code === 'unknown_file' || code === 'unknown_group') return sendJson(res, 404, { ok: false, error: code });
    emit(`packs.${scope}.failed`);
    console.error(`[packs/${scope}] failed:`, e && e.message);
    return sendJson(res, 500, { ok: false, error: 'Could not prepare your file.' });
  }

  /** Is `packId` one the caller owns, inside its window? Sends the refusal and returns false when not. */
  function ownsOpen(res, buyer, packId) {
    if (buyer.open.some((p) => p.packId === packId)) return true;
    const ended = buyer.ended.find((p) => p.packId === packId);
    if (ended) sendJson(res, 403, { ok: false, error: 'redownload_ended', redownloadUntil: ended.redownloadUntil });
    else sendJson(res, 403, { ok: false, error: 'not_owned' });
    return false;
  }

  const contactOf = (l) => l.email || l.phone || '';

  /** BONUS-BOOK-1: the open `pack_cbq:<subject>` packs whose bonus book exists. Off while BONUS_BOOK_DISABLED or the server PDFs are off. */
  async function bonusBookPackIds(openPacks) {
    if (isBonusBookDisabled(env) || isServerPdfDisabled(env) || !packPdf || typeof packPdf.bonusBooksPresent !== 'function') return [];
    const cbq = openPacks.filter((p) => p && p.sku === 'pack_cbq' && typeof p.packId === 'string' && bonusSubjectOf(p.packId));
    if (cbq.length === 0) return [];
    const present = new Set(await packPdf.bonusBooksPresent([...new Set(cbq.map((p) => bonusSubjectOf(p.packId)))]));
    return cbq.filter((p) => present.has(bonusSubjectOf(p.packId))).map((p) => p.packId);
  }

  /**
   * BP-CBQBOOKS-1 (owner 29 Nov 2026): the subjects whose CBQ complete book a running paid Board Pass holder may download and that are
   * uploaded. Board Pass ONLY (paidBoardPass: trial / lapsed / unknown are not entitled); Test Series and other packs are not included.
   */
  async function boardPassBookSubjects(openPacks, paid) {
    if (isBonusBookDisabled(env) || isServerPdfDisabled(env) || !packPdf || typeof packPdf.bonusBooksPresent !== 'function') return [];
    if (paid !== true) return [];
    // B1: a subject already covered by an open CBQ pack keeps its pack-card row (bonusBooks) - never listed twice.
    const covered = new Set(openPacks.filter((p) => p && p.sku === 'pack_cbq' && typeof p.packId === 'string').map((p) => bonusSubjectOf(p.packId)));
    const subjects = ['maths', 'science'].filter((x) => !covered.has(x));
    return subjects.length === 0 ? [] : packPdf.bonusBooksPresent(subjects);
  }

  /** CC27-SITE-1: the entitled file keys (ladder in cc27Bonus.cjs) whose object is uploaded. Off while CC27_BONUS_DISABLED or the server PDFs are off. */
  async function cc27EntitledPresent(openPacks, paid) {
    if (isCc27Disabled(env) || isServerPdfDisabled(env) || !packPdf || typeof packPdf.cc27FilesPresent !== 'function') return [];
    const keys = entitledFileKeys(openPacks.map((p) => p && p.packId), paid);
    return keys.length === 0 ? [] : packPdf.cc27FilesPresent(keys);
  }

  /**
   * CC27-SITE-1: POST /api/packs/cc27-link {fileKey} -> a 15-minute signed link to one Crash Course 2027 file. The entitlement is the
   * server's ladder (verified uid, packs inside their re-download window, or a running paid Board Pass); anything else is 403.
   */
  async function handleCc27Link(req, res) {
    if (isCc27Disabled(env) || isServerPdfDisabled(env) || !packPdf || typeof packPdf.cc27Link !== 'function') return unavailable(res);
    const buyer = await resolveBuyer(req, res, 'cc27_link');
    if (!buyer) return undefined;
    const body = await readBody(req, res);
    if (!body) return undefined;
    const { fileKey } = body;
    if (typeof fileKey !== 'string' || !ID_PATTERN.test(fileKey)) return sendJson(res, 400, { ok: false, error: 'bad_request' });
    if (!Object.prototype.hasOwnProperty.call(CC27_FILES, fileKey)) return sendJson(res, 404, { ok: false, error: 'unknown_file' });
    const entitled = entitledFileKeys(buyer.open.map((p) => p && p.packId), await paidBoardPass(buyer.uid));
    if (!entitled.includes(fileKey)) return sendJson(res, 403, { ok: false, error: 'not_owned' });
    if (limited(`c:${buyer.uid}`, LINKS_PER_HOUR)) return sendJson(res, 429, { ok: false, error: 'too_many_requests' });
    try {
      const link = await packPdf.cc27Link({ fileKey });
      await packPdf.recordDownloads(buyer.uid, 1);
      emit('packs.cc27_link.issued');
      return sendJson(res, 200, { ok: true, ...link });
    } catch (e) {
      return failure(res, e, 'cc27_link');
    }
  }

  /**
   * BONUS-BOOK-1: POST /api/packs/bonus-link {packId} -> a 15-minute signed link to that CBQ Pack's complete book. The SAME entitlement as
   * every other pack file: verified uid, the pack owned and inside its re-download window (ownsOpen), and only a `pack_cbq:<subject>` pack.
   */
  async function handleBonusLink(req, res) {
    if (isBonusBookDisabled(env) || isServerPdfDisabled(env) || !packPdf || typeof packPdf.bonusLink !== 'function') return unavailable(res);
    const buyer = await resolveBuyer(req, res, 'bonus_link');
    if (!buyer) return undefined;
    const body = await readBody(req, res);
    if (!body) return undefined;
    const { packId } = body;
    if (typeof packId !== 'string' || !ID_PATTERN.test(packId)) return sendJson(res, 400, { ok: false, error: 'bad_request' });
    const subject = bonusSubjectOf(packId);
    if (!subject) return sendJson(res, 404, { ok: false, error: 'unknown_file' });
    // BP-CBQBOOKS-1: the CBQ pack owner (unchanged) OR a running paid Board Pass holder; anything else keeps the ownsOpen refusal.
    const owner = buyer.open.some((p) => p.packId === packId);
    // N2: the hourly cap is charged before the Firestore pass read for a non-owner.
    if (!owner && limited(`b:${buyer.uid}`, LINKS_PER_HOUR)) return sendJson(res, 429, { ok: false, error: 'too_many_requests' });
    if (!owner && (await paidBoardPass(buyer.uid)) !== true) {
      if (!ownsOpen(res, buyer, packId)) return undefined;
    }
    if (owner && limited(`b:${buyer.uid}`, LINKS_PER_HOUR)) return sendJson(res, 429, { ok: false, error: 'too_many_requests' });
    try {
      const link = await packPdf.bonusLink({ uid: buyer.uid, subject });
      await packPdf.recordDownloads(buyer.uid, 1);
      emit('packs.bonus_link.issued');
      return sendJson(res, 200, { ok: true, ...link });
    } catch (e) {
      return failure(res, e, 'bonus_link');
    }
  }

  async function handleFileLink(req, res) {
    if (isServerPdfDisabled(env) || !packPdf) return unavailable(res);
    const buyer = await resolveBuyer(req, res, 'file_link');
    if (!buyer) return undefined;
    const body = await readBody(req, res);
    if (!body) return undefined;
    const { packId, fileId } = body;
    if (typeof packId !== 'string' || typeof fileId !== 'string' || !ID_PATTERN.test(packId) || !ID_PATTERN.test(fileId)) return sendJson(res, 400, { ok: false, error: 'bad_request' });
    if (!ownsOpen(res, buyer, packId)) return undefined;
    const templateId = templateIdForPackFile(packId, fileId);
    if (!templateId) return sendJson(res, 404, { ok: false, error: 'unknown_file' });
    if (limited(`f:${buyer.uid}`, LINKS_PER_HOUR)) return sendJson(res, 429, { ok: false, error: 'too_many_requests' });
    try {
      const link = await packPdf.fileLink({
        uid: buyer.uid,
        buyer: { name: buyer.licensee.name, contact: contactOf(buyer.licensee) },
        owned: buyer.open,
        packId,
        templateId,
        boardPass: await paidBoardPass(buyer.uid),
      });
      // The server is the one place that knows a file was handed out: one feed entry per file (the client does NOT also send its own).
      await packPdf.recordDownloads(buyer.uid, 1);
      emit('packs.file_link.issued');
      return sendJson(res, 200, { ok: true, ...link });
    } catch (e) {
      return failure(res, e, 'file_link');
    }
  }

  async function handleZipLink(req, res) {
    if (isServerPdfDisabled(env) || !packPdf) return unavailable(res);
    const buyer = await resolveBuyer(req, res, 'zip_link');
    if (!buyer) return undefined;
    const body = await readBody(req, res);
    if (!body) return undefined;
    const { packId, group } = body;
    if (typeof packId !== 'string' || typeof group !== 'string' || !ID_PATTERN.test(packId) || !ID_PATTERN.test(group)) return sendJson(res, 400, { ok: false, error: 'bad_request' });
    if (!ownsOpen(res, buyer, packId)) return undefined;
    // PACK-PDF-SIZE-1: a poll for a ZIP that is ALREADY being built is not a new request: it is not charged to the hourly cap.
    const polling = body.async === true && typeof packPdf.zipJobPending === 'function' && packPdf.zipJobPending(buyer.uid, group);
    if (!polling && limited(`z:${buyer.uid}`, ZIPS_PER_HOUR)) return sendJson(res, 429, { ok: false, error: 'too_many_requests' });
    try {
      const link = await packPdf.zipLink({
        uid: buyer.uid,
        buyer: { name: buyer.licensee.name, contact: contactOf(buyer.licensee) },
        owned: buyer.open,
        packId,
        groupId: group,
        boardPass: await paidBoardPass(buyer.uid),
        async: body.async === true,
      });
      // PACK-PDF-SIZE-1: still being built - nothing was handed out, nothing is recorded; the client asks again.
      if (link && link.status === 'building') return sendJson(res, 202, { ok: true, ...link });
      // One entry per file in the ZIP: the same count the student would have made downloading them one by one.
      await packPdf.recordDownloads(buyer.uid, link.files.length);
      emit('packs.zip_link.issued');
      return sendJson(res, 200, { ok: true, ...link });
    } catch (e) {
      return failure(res, e, 'zip_link');
    }
  }

  return { handleMine, handleFileLink, handleZipLink, handleBonusLink, handleCc27Link };
}

module.exports = { createPackRoutes, PACKS_MINE_PATH, PACKS_FILE_LINK_PATH, PACKS_ZIP_LINK_PATH, PACKS_BONUS_LINK_PATH, PACKS_CC27_LINK_PATH, isServerPdfDisabled, isBonusBookDisabled, bonusSubjectOf };
