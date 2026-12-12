'use strict';
// server/grading/pageSubset.cjs — GRADING-COST-1 lever 2 (owner, 12 Dec 2026): send a chunk of a one-document paper
// ONLY the pages its questions' answers are on, plus one page before and one after.
//
// WHY. Every grading call of a long paper (5–6 chunks, their retries, rescues) resent the WHOLE answer sheet. The locate
// step (locate.cjs) already says, by content, on which page each answer starts; a chunk of three questions usually needs
// three or four of a 13-page sheet.
//
// FAIL-OPEN to the whole document, always — the subset is used only when EVERY question of the call has at least one
// located place with a page number, the document is a PDF that pdf-lib can read, and the subset is strictly smaller
// than the whole. A question the locate step did not place (skipped, or missed), a question number that repeats in the
// paper (locate gives it no place), an image upload, a parse failure — the call gets the whole document, exactly as
// before. The SECOND LOOK always gets the whole document (core.cjs: it looks for what the first reading missed).
// ±1 page: an answer that starts on page p and runs on to p+1 is covered; one that STARTS on the page before a located
// continuation is too.
//
// ★ OFF BY DEFAULT (live A/B, 12 Dec 2026). With lever 1 on, the whole document is already read from the explicit cache
// at the CACHED rate (10% of input); a subset must be sent inline at the FULL rate after a rulebook-only cache. Measured
// input saving per paper, cache alone vs cache + subsets: Sanchita Rs 2.21 vs Rs 2.12, Ananya Rs 6.93 vs Rs 6.26 (output
// and thinking unchanged within run-to-run noise), and a tray PDF assembled by the app (jsPDF: one resource dictionary
// shared by every page) is barely smaller in bytes (3.143 MB → 3.138 MB). It stays here, switched off, for a
// deploy WITHOUT the explicit cache (a proxy-only key), where it does cut input tokens.
// On: GRADING_PAGE_SUBSET_ENABLED=1 (or true/yes/on). Kill switch: GRADING_PAGE_SUBSET_DISABLED=1 wins over it.

const ON_RE = /^(1|true|yes|on)$/i;

/** Lever 2 is used only when switched ON and not killed; read per grade. */
function pageSubsetDisabled(env = process.env) {
  if (ON_RE.test(String((env && env.GRADING_PAGE_SUBSET_DISABLED) || '').trim())) return true;
  return !ON_RE.test(String((env && env.GRADING_PAGE_SUBSET_ENABLED) || '').trim());
}

/**
 * The 1-based pages of an N-page document that the call for `questions` needs, or null for the whole document.
 * `locatedMap`: locate.cjs validateLocate().map (printed number → [{ page, label, firstLine }] | null).
 * @returns {number[]|null} ascending page numbers
 */
function pagesFor(questions, locatedMap, pageCount, pad = 1) {
  const n = Math.floor(Number(pageCount));
  if (!(locatedMap instanceof Map) || !(n > 1) || !Array.isArray(questions) || questions.length === 0) return null;
  const want = new Set();
  for (const q of questions) {
    const places = locatedMap.get(Number(q && q.qNumber));
    if (!Array.isArray(places) || places.length === 0) return null; // not located → the whole document
    for (const p of places) {
      const page = Number(p && p.page);
      if (!Number.isInteger(page) || page < 1 || page > n) return null; // no usable page → the whole document
      for (let x = page - pad; x <= page + pad; x++) if (x >= 1 && x <= n) want.add(x);
    }
  }
  if (want.size >= n) return null;
  return [...want].sort((a, b) => a - b);
}

/** The located map with each place's page renumbered to its position in `pages` (a place outside them keeps no page). */
function renumberLocated(located, pages) {
  if (!(located instanceof Map) || !Array.isArray(pages)) return located;
  const pos = new Map(pages.map((p, i) => [p, i + 1]));
  const out = new Map();
  for (const [k, places] of located) {
    out.set(k, Array.isArray(places) ? places.map((p) => ({ ...p, page: pos.has(p.page) ? pos.get(p.page) : null })) : places);
  }
  return out;
}

/**
 * One paper's page source: loads the PDF ONCE (lazily) and builds each page subset ONCE (memoised by its page list).
 * Every method resolves (never rejects): null means "use the whole document".
 */
function createPageSource(document, deps = {}) {
  const mime = String((document && document.imageMimeType) || '');
  const b64 = String((document && document.imageBase64) || '');
  let loaded = null;
  const subsets = new Map();
  const load = () => {
    if (loaded) return loaded;
    loaded = (async () => {
      if (mime !== 'application/pdf' || !b64) return null;
      try {
        const { PDFDocument } = deps.pdfLib || require('pdf-lib');
        const doc = await PDFDocument.load(Buffer.from(b64, 'base64'), { ignoreEncryption: false, updateMetadata: false });
        return { PDFDocument, doc, pageCount: doc.getPageCount() };
      } catch {
        return null;
      }
    })();
    return loaded;
  };
  return {
    /** The document's page count, or null (not a PDF / unreadable). */
    async pageCount() {
      const l = await load();
      return l ? l.pageCount : null;
    },
    /** { document, pages, total } for the subset, or null (the whole document). */
    async subset(pages) {
      if (!Array.isArray(pages) || pages.length === 0) return null;
      const key = pages.join(',');
      if (!subsets.has(key)) {
        subsets.set(key, (async () => {
          const l = await load();
          if (!l || pages.some((p) => !(p >= 1 && p <= l.pageCount)) || pages.length >= l.pageCount) return null;
          try {
            const out = await l.PDFDocument.create();
            const copied = await out.copyPages(l.doc, pages.map((p) => p - 1));
            for (const pg of copied) out.addPage(pg);
            const bytes = await out.save({ useObjectStreams: true, updateFieldAppearances: false });
            return { document: { imageBase64: Buffer.from(bytes).toString('base64'), imageMimeType: 'application/pdf' }, pages: pages.slice(), total: l.pageCount };
          } catch {
            return null;
          }
        })());
      }
      return subsets.get(key);
    },
  };
}

module.exports = { pageSubsetDisabled, pagesFor, renumberLocated, createPageSource };
