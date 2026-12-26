'use strict';
// REDOWNLOAD-ENFORCE-1 - the pack re-download date, decided on the SERVER (owner ruling 3-4 Nov 2026).
//
// ONE place on the server. The client copy lives in src/lib/packs/packLabels.ts (redownloadUntilFor); a vitest
// (src/lib/packs/packTerms.serverParity.test.ts) requires this file and pins the two together, so they cannot drift.
//
//   Paid AT or AFTER 5 Nov 2026 00:00 IST  -> downloadable until 31 March 2027, end of day IST.
//   Paid BEFORE the cut-off                -> until 31 May 2027, end of day IST (the date already printed on their covers).
//   Paid time unknown / unusable           -> 31 May 2027 (generous: never cut short someone who may have been promised May).
//
// ★ The clock is ALWAYS the server's (callers pass their injected `now()`); nothing here reads a client time.
// ★ Ending a re-download window removes nothing: the entitlement document stays (history, admin, receipts); callers only
//   stop SERVING the pack (My packs list, the download-limit cover rule).

const { VALIDITY_END_MS, VALIDITY_LABEL } = require('./validityWindow.cjs');

/** 5 Nov 2026 00:00 IST. packCredit.cjs's PACK_CREDIT_CUTOFF_MS is this same instant (the two terms change together). */
const PACK_TERMS_CUTOFF_MS = Date.parse('2026-11-05T00:00:00+05:30');

const REDOWNLOAD_UNTIL = '31 March 2027';
const REDOWNLOAD_UNTIL_LEGACY = '31 May 2027';
/** The LAST millisecond a pack can still be downloaded (end of the day, IST). */
const REDOWNLOAD_ENDS_MS = Date.parse('2027-03-31T23:59:59.999+05:30');
const REDOWNLOAD_ENDS_LEGACY_MS = Date.parse('2027-05-31T23:59:59.999+05:30');

/** A stored paidAt (ms number, Date, or Firestore Timestamp) as ms, or null when unusable. */
function paidAtMsOf(value) {
  let ms = null;
  if (typeof value === 'number') ms = value;
  else if (value instanceof Date) ms = value.getTime();
  else if (value && typeof value === 'object' && typeof value.toMillis === 'function') {
    try {
      ms = value.toMillis();
    } catch {
      ms = null;
    }
  }
  return typeof ms === 'number' && Number.isFinite(ms) && ms > 0 ? ms : null;
}

function isNewTerms(paidAt) {
  const ms = paidAtMsOf(paidAt);
  return ms !== null && ms >= PACK_TERMS_CUTOFF_MS;
}

/** The last ms the pack paid at `paidAt` may be downloaded. PURE. */
function redownloadEndsMsFor(paidAt) {
  return isNewTerms(paidAt) ? REDOWNLOAD_ENDS_MS : REDOWNLOAD_ENDS_LEGACY_MS;
}

/** "31 March 2027" / "31 May 2027" for the pack paid at `paidAt` (same words as the client's redownloadUntilFor). PURE. */
function redownloadUntilFor(paidAt) {
  return isNewTerms(paidAt) ? REDOWNLOAD_UNTIL : REDOWNLOAD_UNTIL_LEGACY;
}

/**
 * TS-PACK-1 / VALIDITY-FEB27 - the Test Series Pack is valid until 28 Feb 2027, end of day IST, whenever it was paid, for everyone
 * (owner ruling 19 Nov 2026, 22:00 IST; the same end as the Board Pass - validityWindow.cjs). It replaces the earlier 31 May 2027;
 * no real student had bought it. It is not a PDF pack, so neither re-download date (31 March / 31 May) applies to it, and those
 * two PDF-pack dates are unchanged.
 */
const TEST_SERIES_SKU = 'test_series';
const TEST_SERIES_ENDS_MS = VALIDITY_END_MS;
const TEST_SERIES_UNTIL = VALIDITY_LABEL;

/**
 * C12-TS-SERVER-1 (owner ruling 12 Dec 2026): the two Class 12 Maths Test Series products (Standard 041 / Applied 241) are valid until
 * 31 March 2027, end of day IST - ONE constant (the owner may change it here). Neither is a PDF pack and neither is the Class 10 series.
 */
const C12_TEST_SERIES_SKUS = Object.freeze(['test_series_c12_std', 'test_series_c12_app', 'test_series_c12_chem', 'test_series_c12_phys', 'test_series_c12_bio', 'test_series_c12_pcm_std', 'test_series_c12_pcm_app']); // BIO-PRODUCT-1: + Biology (044); C12-PCM-1: + the PCM combos; CHEM-PRODUCT-1: + Chemistry (043); PHYS-PRODUCT-1: + Physics (042)
const C12_TEST_SERIES_ENDS_MS = Date.parse('2027-03-31T23:59:59.999+05:30');
const C12_TEST_SERIES_UNTIL = '31 March 2027';
const isC12SeriesSku = (sku) => C12_TEST_SERIES_SKUS.includes(sku);

/** The last ms THIS owned pack is served (its sku decides for the Test Series Pack, its paidAt for a PDF pack). PURE. */
function endsMsForPack(pack) {
  if (pack && pack.sku === TEST_SERIES_SKU) return TEST_SERIES_ENDS_MS;
  if (pack && isC12SeriesSku(pack.sku)) return C12_TEST_SERIES_ENDS_MS;
  return redownloadEndsMsFor(pack && pack.paidAt);
}

function untilForPack(pack) {
  if (pack && pack.sku === TEST_SERIES_SKU) return TEST_SERIES_UNTIL;
  if (pack && isC12SeriesSku(pack.sku)) return C12_TEST_SERIES_UNTIL;
  return redownloadUntilFor(pack && pack.paidAt);
}

/** Is the pack's re-download window still open at the server's `nowMs`? Boundary: the whole last day (IST) is open. */
function isRedownloadOpen(pack, nowMs) {
  if (typeof nowMs !== 'number' || !Number.isFinite(nowMs)) return true; // no usable clock: never cut a student off on a bug
  return nowMs <= endsMsForPack(pack);
}

/**
 * Split an owned-pack list at `nowMs`. `open` keeps the input objects and their order untouched (so a response built from
 * it before the date is byte-identical to today's). `ended` carries what the honest "ended" line needs.
 * @returns {{ open: object[], ended: { packId: string, sku: string, target: string, paidAt: any, redownloadUntil: string, endedAtMs: number }[] }}
 */
function splitByRedownload(packs, nowMs) {
  const open = [];
  const ended = [];
  for (const p of Array.isArray(packs) ? packs : []) {
    if (isRedownloadOpen(p, nowMs)) {
      open.push(p);
      continue;
    }
    ended.push({
      packId: p.packId,
      sku: p.sku,
      target: p.target,
      paidAt: p.paidAt,
      redownloadUntil: untilForPack(p),
      endedAtMs: endsMsForPack(p),
    });
  }
  return { open, ended };
}

module.exports = {
  PACK_TERMS_CUTOFF_MS,
  REDOWNLOAD_UNTIL,
  REDOWNLOAD_UNTIL_LEGACY,
  REDOWNLOAD_ENDS_MS,
  REDOWNLOAD_ENDS_LEGACY_MS,
  paidAtMsOf,
  redownloadEndsMsFor,
  redownloadUntilFor,
  isRedownloadOpen,
  splitByRedownload,
  TEST_SERIES_ENDS_MS,
  TEST_SERIES_UNTIL,
  C12_TEST_SERIES_SKUS,
  C12_TEST_SERIES_ENDS_MS,
  C12_TEST_SERIES_UNTIL,
  isC12SeriesSku,
  endsMsForPack,
  untilForPack,
};
