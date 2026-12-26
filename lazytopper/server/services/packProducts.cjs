'use strict';
// PACKS-SERVER-1 - the PDF pack catalogue. Server-only, pure (no I/O, no clock).
//
// ★★ THE PRICE IS DECIDED HERE AND NOWHERE ELSE (contract §0/§1). routes/payments.cjs reads
//   `packBaseInrAt(sku, nowMs)` (below; TS-PRICE-2 made the Test Series price time-dependent) and nothing from the request body contributes an amount.
// ★ `PACK_CHAPTERS` is a HARDCODED copy of the 26 authored topic slugs of
//   src/lib/desktop/topics.ts (the server cannot import TypeScript). packProducts.test.cjs reads that
//   file and fails if the two ever differ.
// ★ The coverage functions (ownsChapter / ownsMocks / isAlreadyOwned) are the SERVER copy of contract §3;
//   the client carries the same function and the same tests.

const { foundingOfferOpen } = require('./passPricing.cjs');

const PACK_PRODUCTS = Object.freeze({
  pack_chapter: Object.freeze({ priceInr: 49, needsTarget: 'chapter' }),
  pack_mock: Object.freeze({ priceInr: 99, needsTarget: 'subject' }),
  pack_subject: Object.freeze({ priceInr: 199, needsTarget: 'subject' }),
  pack_bundle: Object.freeze({ priceInr: 299, needsTarget: null }),
  // CBQ-PACK-1: a SEPARATE product (not covered by, and not covering, subject/bundle).
  pack_cbq: Object.freeze({ priceInr: 199, needsTarget: 'subject' }),
  // TS-PACK-1 (owner ruling 18 Nov 2026): the Test Series Pack - ONE per student, Maths + Science together, Rs 999 + GST.
  // NOT a PDF pack: it grants written-answer checking on the Test Series papers only (testSeriesChecks.cjs, 2 per paper),
  // valid till 28 Feb 2027 (VALIDITY-FEB27) - no tutor, no Premium (owner 19:44 IST). It covers, and is covered by, nothing else. Its packId is
  // `test_series:all` (needsTarget null, like the bundle; every function below branches on the sku BEFORE the bundle rule).
  //
  // TS-PRICE-2 (owner ruling 19 Nov 2026 08:23 IST): the Test Series base price is TIME-DEPENDENT - Rs 999 + GST as a FOUNDING price
  // until the Board Pass founding offer closes (pricing FOUNDING_OFFER_CLOSES_AT_ISO, 00:00 IST 1 Dec 2026), Rs 1,499 + GST from it.
  // ★ `priceInr` below is ONLY the founding figure. NEVER read `PACK_PRODUCTS[sku].priceInr` for an amount: use `packBaseInrAt(sku, nowMs)`
  //   (a test fails if a server file reads it directly).
  test_series: Object.freeze({ priceInr: 999, needsTarget: null }),
  // C12-TS-SERVER-1 (owner ruling 12 Dec 2026): two SEPARATE Class 12 Maths products, each Rs 999 + GST (one flat price: no founding rule),
  // packId `<sku>:all`. Standard (041) never unlocks Applied (241) and vice versa; no Class 10 SKU unlocks either. NOT on sale until the
  // owner sets TS_C12_ENABLED=1 (isPackOnSale). packBaseInrAt / packAcceptedBasesInr read priceInr below for them (one price).
  // C12-PRICE-1499 (owner ruling 12 Dec 2026 19:35 IST): each Class 12 series is Rs 1,499 + GST (Rs 1,769 charged). One flat price:
  // packAcceptedBasesInr is [1499] only, so a NEW order is created and granted at 1,499 alone (no Class 12 order could exist at 999:
  // TS_C12_ENABLED was never "1" in production, so c12SeriesOnSale refused every Class 12 order).
  test_series_c12_std: Object.freeze({ priceInr: 1499, needsTarget: null }),
  test_series_c12_app: Object.freeze({ priceInr: 1499, needsTarget: null }),
  // CHEM-PRODUCT-1 (owner ruling 19 Dec 2026): Class 12 Chemistry Test Series (043), a THIRD separate Class 12 product, Rs 1,499 + GST,
  // packId `test_series_c12_chem:all`, valid till 31 Mar 2027. Never covered by (and never covering) a Maths series or any Class 10 SKU.
  // NOT on sale until TS_C12_ENABLED=1 AND TS_C12_CHEM_ENABLED=1 (c12SeriesOnSale).
  test_series_c12_chem: Object.freeze({ priceInr: 1499, needsTarget: null }),
  // PHYS-PRODUCT-1 (owner ruling 20 Dec 2026): Class 12 Physics Test Series (042), a FOURTH separate Class 12 product, exactly as
  // Chemistry: Rs 1,499 + GST, packId `test_series_c12_phys:all`, valid till 31 Mar 2027. Never covered by (and never covering) another
  // series or any Class 10 SKU. NOT on sale until TS_C12_ENABLED=1 AND TS_C12_PHYS_ENABLED=1 AND a Physics paper is pinned.
  test_series_c12_phys: Object.freeze({ priceInr: 1499, needsTarget: null }),
  // BIO-PRODUCT-1 (26 Dec 2026): Class 12 Biology Test Series (044), its own Class 12 product, exactly as Physics: Rs 1,499 + GST, packId
  // `test_series_c12_bio:all`, valid till 31 Mar 2027. Never covered by (and never covering) another series, the PCM combos or any Class 10
  // SKU. NOT on sale until TS_C12_ENABLED=1 AND TS_C12_BIO_ENABLED=1 AND a Biology paper is pinned.
  test_series_c12_bio: Object.freeze({ priceInr: 1499, needsTarget: null }),
  // C12-PCM-1 (owner ruling 25 Dec 2026): the PCM combo - Physics + Chemistry + ONE Maths paper (Standard or Applied) for Rs 2,500 + GST.
  // One order, one payment; packGrant opens the three component series (their own `<sku>:all`), so every reader of a single series is
  // unchanged. On sale only while ALL three components are on sale (c12SeriesOnSale); TS_C12_PCM_DISABLED=1 stops new orders.
  test_series_c12_pcm_std: Object.freeze({ priceInr: 2500, needsTarget: null }),
  test_series_c12_pcm_app: Object.freeze({ priceInr: 2500, needsTarget: null }),
});

/** C12-TS-SERVER-1: the two Class 12 Maths Test Series SKUs, and the manifest `family` each one's papers carry. */
const C12_SERIES = Object.freeze({
  test_series_c12_std: Object.freeze({ family: 'c12-std', label: 'Class 12 Maths Test Series \u2014 Standard' }),
  test_series_c12_app: Object.freeze({ family: 'c12-app', label: 'Class 12 Maths Test Series \u2014 Applied' }),
  test_series_c12_chem: Object.freeze({ family: 'c12-chem', label: 'Class 12 Chemistry Test Series (043)' }), // CHEM-PRODUCT-1
  test_series_c12_phys: Object.freeze({ family: 'c12-phys', label: 'Class 12 Physics Test Series (042)' }), // PHYS-PRODUCT-1
  test_series_c12_bio: Object.freeze({ family: 'c12-bio', label: 'Class 12 Biology Test Series (044)' }), // BIO-PRODUCT-1
  // C12-PCM-1: a combo has `components` and no paper family of its own.
  test_series_c12_pcm_std: Object.freeze({ family: null, label: 'Class 12 PCM Test Series \u2014 Physics, Chemistry and Maths Standard', components: Object.freeze(['test_series_c12_phys', 'test_series_c12_chem', 'test_series_c12_std']) }),
  test_series_c12_pcm_app: Object.freeze({ family: null, label: 'Class 12 PCM Test Series \u2014 Physics, Chemistry and Applied Maths', components: Object.freeze(['test_series_c12_phys', 'test_series_c12_chem', 'test_series_c12_app']) }),
});
/** C12-PCM-1: the component series SKUs a combo opens; [] for every other SKU. */
const c12ComponentsOf = (sku) => (isC12SeriesSku(sku) && C12_SERIES[sku].components) || [];
const isC12SeriesSku = (sku) => typeof sku === 'string' && Object.prototype.hasOwnProperty.call(C12_SERIES, sku);
/** The one packId of a Class 12 series SKU (`<sku>:all`). */
const c12PackIdOf = (sku) => `${sku}:all`;

/** TS-PRICE-2: the Test Series founding base (until the cut-off) and list base (from it), rupees, GST excluded. */
const TEST_SERIES_FOUNDING_INR = 999;
const TEST_SERIES_LIST_INR = 1499;

/**
 * TS-PRICE-2: the BASE price (rupees, before GST) a NEW order for `sku` is charged at the instant `nowMs`. ONE rule for every
 * order-creating route, email quote and parent link. The Test Series is 999 while the founding offer is open and 1,499 from the
 * same instant the Board Pass founding offer closes; every other pack has one price. An unknown sku is null.
 */
function packBaseInrAt(sku, nowMs) {
  if (!has(PACK_PRODUCTS, sku)) return null;
  if (sku === 'test_series') return foundingOfferOpen(nowMs) ? TEST_SERIES_FOUNDING_INR : TEST_SERIES_LIST_INR;
  return PACK_PRODUCTS[sku].priceInr;
}

/**
 * TS-PRICE-2: every base a PAID order of `sku` may legitimately carry. A Test Series order is created at one price and may be paid
 * (verify / webhook / status replay) after the cut-off, so the GRANT and the upgrade CREDIT accept either figure; an order
 * can never be CREATED at the wrong one (packBaseInrAt).
 */
function packAcceptedBasesInr(sku) {
  if (!has(PACK_PRODUCTS, sku)) return [];
  return sku === 'test_series' ? [TEST_SERIES_FOUNDING_INR, TEST_SERIES_LIST_INR] : [PACK_PRODUCTS[sku].priceInr];
}

/** TS-PACK-1: the Test Series Pack sku and its one packId. */
const TEST_SERIES_SKU = 'test_series';
const TEST_SERIES_PACK_ID = 'test_series:all';

const PACK_SUBJECTS = Object.freeze(['maths', 'science']);

const PACK_CHAPTERS = Object.freeze({
  'real-numbers': 'maths',
  polynomials: 'maths',
  'pair-of-linear-equations': 'maths',
  'quadratic-equations': 'maths',
  'arithmetic-progression': 'maths',
  triangles: 'maths',
  'coordinate-geometry': 'maths',
  trigonometry: 'maths',
  circles: 'maths',
  'areas-related-to-circles': 'maths',
  'surface-areas-and-volumes': 'maths',
  statistics: 'maths',
  probability: 'maths',
  'chemical-reactions-and-equations': 'science',
  'acids-bases-and-salts': 'science',
  'metals-and-non-metals': 'science',
  'carbon-and-its-compounds': 'science',
  'light-reflection-and-refraction': 'science',
  'human-eye-and-colourful-world': 'science',
  electricity: 'science',
  'magnetic-effects-of-electric-current': 'science',
  'life-processes': 'science',
  'control-and-coordination': 'science',
  'how-do-organisms-reproduce': 'science',
  heredity: 'science',
  'our-environment': 'science',
});

const BUNDLE_TARGET = 'all';
const has = (obj, key) => typeof key === 'string' && Object.prototype.hasOwnProperty.call(obj, key);

/** The PACKS_ENABLED switch (contract §7): exactly "1" turns it on; anything else is off. */
function packsEnabled(env = process.env) {
  return String((env && env.PACKS_ENABLED) || '').trim() === '1';
}

/**
 * TS-PACK-1 kill switch: TS_PACK_DISABLED=1 (or true/on/yes) -> the Test Series Pack is not SOLD. A paid order is still
 * granted and an owner keeps every allowance (this only stops new orders).
 */
function testSeriesSaleDisabled(env = process.env) {
  return /^(1|true|on|yes)$/i.test(String((env && env.TS_PACK_DISABLED) || '').trim());
}

/**
 * C12-TS-SERVER-1: the Class 12 series are sold only when TS_C12_ENABLED is exactly "1" (default OFF), and each has its own kill switch
 * (TS_C12_STD_DISABLED / TS_C12_APP_DISABLED = 1 / true / on / yes). A paid order is still granted; this only stops NEW orders.
 */
function c12SeriesOnSale(sku, env = process.env, opts = {}) {
  if (!isC12SeriesSku(sku)) return false;
  if (String((env && env.TS_C12_ENABLED) || '').trim() !== '1') return false;
  // C12-PCM-1: a combo is sold only while EVERY component is (their flags, pinned papers and kill switches), and its own switch is off.
  const components = c12ComponentsOf(sku);
  if (components.length > 0) {
    if (/^(1|true|on|yes)$/i.test(String((env && env.TS_C12_PCM_DISABLED) || '').trim())) return false;
    return components.every((c) => c12SeriesOnSale(c, env, opts));
  }
  // CHEM-PRODUCT-1: Chemistry (043) has its own launch flag on top of TS_C12_ENABLED (default OFF), so it can merge dark - and it is
  // never sold while NO Chemistry paper is pinned (fail closed: a paid series with nothing to take). `opts.chemPinned` (tests) or the
  // pinned count in server/data/testSeriesPapersC12Chem.json.
  if (sku === 'test_series_c12_chem') {
    if (String((env && env.TS_C12_CHEM_ENABLED) || '').trim() !== '1') return false;
    const pinned = typeof opts.chemPinned === 'number' ? opts.chemPinned : c12ChemPapersPinned();
    if (!(pinned > 0)) return false;
  }
  // PHYS-PRODUCT-1: Physics (042), the same three locks as Chemistry: TS_C12_PHYS_ENABLED=1 (default OFF) and at least one Physics paper
  // pinned in server/data/testSeriesPapersC12Phys.json (`opts.physPinned` in tests). Until PHYS-PAPERS-1 lands that file, never on sale.
  if (sku === 'test_series_c12_phys') {
    if (String((env && env.TS_C12_PHYS_ENABLED) || '').trim() !== '1') return false;
    const pinned = typeof opts.physPinned === 'number' ? opts.physPinned : c12PhysPapersPinned();
    if (!(pinned > 0)) return false;
  }
  // BIO-PRODUCT-1: Biology (044), the same three locks as Physics, plus one: never on sale while the grader lacks the Biology marking rules
  // (c12BioRulesOn below). TS_C12_BIO_ENABLED=1 (default OFF) and at least one Biology paper
  // pinned in server/data/testSeriesPapersC12Bio.json (`opts.bioPinned` in tests). Until the papers lane lands that file, never on sale.
  if (sku === 'test_series_c12_bio') {
    if (String((env && env.TS_C12_BIO_ENABLED) || '').trim() !== '1') return false;
    if (!c12BioRulesOn(env)) return false;
    const pinned = typeof opts.bioPinned === 'number' ? opts.bioPinned : c12BioPapersPinned();
    if (!(pinned > 0)) return false;
  }
  const sw = sku === 'test_series_c12_std' ? 'TS_C12_STD_DISABLED' : sku === 'test_series_c12_app' ? 'TS_C12_APP_DISABLED'
    : sku === 'test_series_c12_phys' ? 'TS_C12_PHYS_DISABLED' : sku === 'test_series_c12_bio' ? 'TS_C12_BIO_DISABLED' : 'TS_C12_CHEM_DISABLED';
  return !/^(1|true|on|yes)$/i.test(String((env && env[sw]) || '').trim());
}

/** CHEM-PRODUCT-1: how many Class 12 Chemistry papers the server manifest pins (family c12-chem). Absent / unreadable file = 0. Read once. */
let chemPinnedCache = null;
function c12ChemPapersPinned() {
  if (chemPinnedCache !== null) return chemPinnedCache;
  try {
    const raw = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'testSeriesPapersC12Chem.json'), 'utf8'));
    chemPinnedCache = Array.isArray(raw) ? raw.filter((p) => p && p.family === 'c12-chem' && Array.isArray(p.questionIds) && p.questionIds.length > 0).length : 0;
  } catch {
    chemPinnedCache = 0;
  }
  return chemPinnedCache;
}

/** PHYS-PRODUCT-1: how many Class 12 Physics papers the server manifest pins (family c12-phys). Absent / unreadable file = 0. Read once. */
let physPinnedCache = null;
function c12PhysPapersPinned() {
  if (physPinnedCache !== null) return physPinnedCache;
  try {
    const raw = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'testSeriesPapersC12Phys.json'), 'utf8'));
    physPinnedCache = Array.isArray(raw) ? raw.filter((p) => p && p.family === 'c12-phys' && Array.isArray(p.questionIds) && p.questionIds.length > 0).length : 0;
  } catch {
    physPinnedCache = 0;
  }
  return physPinnedCache;
}

/**
 * BIO-PRODUCT-1: does this server mark a Biology paper with the Class 12 Biology rules? Without them prompt.cjs gives it the Maths
 * conventions, so it is not sold. `CLASS12_BIO_RULES_ENABLED` is exported by grading/rules.cjs only once BIO-GRADER-1 is merged, and is
 * false when GRADER_C12_BIO_RULES_DISABLED=1 or GRADER_C12_RULES_DISABLED=1 (both read again from `env` here). Fail closed.
 */
function c12BioRulesOn(env = process.env) {
  if (env && (env.GRADER_C12_BIO_RULES_DISABLED === '1' || env.GRADER_C12_RULES_DISABLED === '1')) return false;
  try {
    return require('../grading/rules.cjs').CLASS12_BIO_RULES_ENABLED === true;
  } catch {
    return false;
  }
}

/** BIO-PRODUCT-1: how many Class 12 Biology papers the server manifest pins (family c12-bio). Absent / unreadable file = 0. Read once. */
let bioPinnedCache = null;
function c12BioPapersPinned() {
  if (bioPinnedCache !== null) return bioPinnedCache;
  try {
    const raw = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'testSeriesPapersC12Bio.json'), 'utf8'));
    bioPinnedCache = Array.isArray(raw) ? raw.filter((p) => p && p.family === 'c12-bio' && Array.isArray(p.questionIds) && p.questionIds.length > 0).length : 0;
  } catch {
    bioPinnedCache = 0;
  }
  return bioPinnedCache;
}

/**
 * May a NEW order be made for `sku` right now? A pack product with PACKS_ENABLED on - and, for the Test Series Pack, its
 * kill switch off. Every order-creating route asks this (never `packsEnabled` alone), so the switch reaches all of them.
 */
function isPackOnSale(sku, env = process.env, opts = {}) {
  if (!isPackProduct(sku) || !packsEnabled(env)) return false;
  if (sku === TEST_SERIES_SKU && testSeriesSaleDisabled(env)) return false;
  if (isC12SeriesSku(sku) && !c12SeriesOnSale(sku, env, opts)) return false;
  return true;
}

/** True for a key of the closed pack table. */
function isPackProduct(key) {
  return has(PACK_PRODUCTS, key);
}

/** The chapter slugs of one subject, in table order. */
function chaptersOf(subject) {
  return Object.keys(PACK_CHAPTERS).filter((slug) => PACK_CHAPTERS[slug] === subject);
}

/**
 * The normalised target for `sku`, or null when `target` is not acceptable for it.
 * chapter -> one of the 26 slugs; mock / subject -> "maths" | "science"; bundle -> always "all"
 * (any supplied value is ignored, contract §1).
 */
function validateTarget(sku, target) {
  if (!isPackProduct(sku)) return null;
  const need = PACK_PRODUCTS[sku].needsTarget;
  if (need === null) return BUNDLE_TARGET;
  if (need === 'chapter') return has(PACK_CHAPTERS, target) ? target : null;
  return typeof target === 'string' && PACK_SUBJECTS.includes(target) ? target : null;
}

/** `"<sku>:<target>"`; the bundle is `"pack_bundle:all"`. null when the pair is invalid. */
function packIdFor(sku, target) {
  const t = validateTarget(sku, target);
  return t === null ? null : `${sku}:${t}`;
}

/** Split a stored packId back into { sku, target }, or null when it is not a valid pack id. */
function parsePackId(packId) {
  if (typeof packId !== 'string') return null;
  const i = packId.indexOf(':');
  if (i <= 0) return null;
  const sku = packId.slice(0, i);
  const target = packId.slice(i + 1);
  return validateTarget(sku, target) === target ? { sku, target } : null;
}

function idSet(packs) {
  const out = new Set();
  for (const p of Array.isArray(packs) ? packs : []) {
    if (p && typeof p.packId === 'string') out.add(p.packId);
  }
  return out;
}

/** Contract §3. True if pack_chapter:<slug>, pack_subject:<subjectOf(slug)> or pack_bundle:all is owned. */
function ownsChapter(packs, slug) {
  if (!has(PACK_CHAPTERS, slug)) return false;
  const ids = idSet(packs);
  return (
    ids.has(`pack_chapter:${slug}`) ||
    ids.has(`pack_subject:${PACK_CHAPTERS[slug]}`) ||
    ids.has(`pack_bundle:${BUNDLE_TARGET}`)
  );
}

/** Contract §3. True if pack_mock:<s>, pack_subject:<s> or pack_bundle:all is owned. */
function ownsMocks(packs, subject) {
  if (typeof subject !== 'string' || !PACK_SUBJECTS.includes(subject)) return false;
  const ids = idSet(packs);
  return ids.has(`pack_mock:${subject}`) || ids.has(`pack_subject:${subject}`) || ids.has(`pack_bundle:${BUNDLE_TARGET}`);
}

/** CBQ-PACK-1. Only `pack_cbq:<subject>` itself owns it: neither the Subject Pack nor the Bundle include CBQs. */
function ownsCbq(packs, subject) {
  if (typeof subject !== 'string' || !PACK_SUBJECTS.includes(subject)) return false;
  return idSet(packs).has(`pack_cbq:${subject}`);
}

/** TS-PACK-1. Only `test_series:all` itself owns it: no PDF pack includes it and it includes no PDF pack. */
function ownsTestSeries(packs) {
  return idSet(packs).has(TEST_SERIES_PACK_ID);
}

/**
 * Contract §3: a request is already owned when EVERYTHING it would grant is already owned.
 *   chapter -> that chapter; mock -> that subject's mocks; subject -> its 13 chapters AND its mocks;
 *   bundle -> all 26 chapters AND both mock sets. An invalid (sku, target) is never "owned".
 */
function isAlreadyOwned(packs, sku, target) {
  const t = validateTarget(sku, target);
  if (t === null) return false;
  if (sku === 'pack_chapter') return ownsChapter(packs, t);
  if (sku === 'pack_mock') return ownsMocks(packs, t);
  if (sku === 'pack_cbq') return ownsCbq(packs, t);
  if (sku === TEST_SERIES_SKU) return ownsTestSeries(packs);
  // C12-PCM-1: a combo is owned when all three of its series are (however they were bought).
  if (c12ComponentsOf(sku).length > 0) return c12ComponentsOf(sku).every((c) => idSet(packs).has(c12PackIdOf(c)));
  if (isC12SeriesSku(sku)) return idSet(packs).has(c12PackIdOf(sku)); // C12-TS-SERVER-1: only its own packId covers it
  if (sku === 'pack_subject') return chaptersOf(t).every((slug) => ownsChapter(packs, slug)) && ownsMocks(packs, t);
  return Object.keys(PACK_CHAPTERS).every((slug) => ownsChapter(packs, slug)) && PACK_SUBJECTS.every((s) => ownsMocks(packs, s));
}

/**
 * C12-PCM-1: may a NEW order be made for an account holding `packs`? No when everything is owned already - and no for a combo when two
 * of its three series are owned: the last one alone costs less (1,499) than the combo (2,500). Asked BEFORE an order exists; a payment
 * already made is always granted (packGrant uses isAlreadyOwned).
 */
function refusesNewOrder(packs, sku, target) {
  if (isAlreadyOwned(packs, sku, target)) return true;
  const ids = idSet(packs);
  return c12ComponentsOf(sku).filter((c) => ids.has(c12PackIdOf(c))).length >= 2;
}

module.exports = {
  c12ComponentsOf,
  refusesNewOrder,
  TEST_SERIES_FOUNDING_INR,
  TEST_SERIES_LIST_INR,
  packBaseInrAt,
  packAcceptedBasesInr,
  PACK_PRODUCTS,
  PACK_CHAPTERS,
  PACK_SUBJECTS,
  BUNDLE_TARGET,
  packsEnabled,
  isPackProduct,
  chaptersOf,
  validateTarget,
  packIdFor,
  parsePackId,
  ownsChapter,
  ownsMocks,
  ownsCbq,
  ownsTestSeries,
  isAlreadyOwned,
  TEST_SERIES_SKU,
  TEST_SERIES_PACK_ID,
  testSeriesSaleDisabled,
  isPackOnSale,
  C12_SERIES,
  isC12SeriesSku,
  c12PackIdOf,
  c12SeriesOnSale,
  c12ChemPapersPinned,
  c12PhysPapersPinned,
  c12BioPapersPinned,
  c12BioRulesOn,
};
