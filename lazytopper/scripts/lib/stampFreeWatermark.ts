/**
 * stampFreeWatermark - WM-FREE-1 (owner ruling 12 Dec 2026: "every file that is freely available throughout the site should have our
 * watermark"). ONE shared helper that gives any PDF the same light mark the worksheet papers carry since WM-LIGHT-1
 * (WorksheetPrintDoc: one large diagonal "LazyTopper", Fraunces 700, brand green hsl(152 55% 30%), opacity 0.05, rotated -30deg,
 * about two marks per A4 page).
 *
 * NEVER TEXT: the word is filled glyph OUTLINES (src/components/worksheet/watermarkGlyphs.ts - the same path WorksheetPrintDoc paints),
 * so no font is embedded and pdftotext / search engines / copy-paste see nothing new: the free PDFs are indexed and students copy from
 * them (coordinator follow-up, 12 Dec 2026).
 *
 *   cd lazytopper && pnpm exec tsx scripts/lib/stampFreeWatermark.ts <file.pdf | dir> ...   # restamp committed files in place
 *
 * HOW: per page, a small self-contained content stream (q ... Q) with the mark, drawn ON TOP of the page at opacity 0.05 (default).
 * "Under" was tried first and is still available (placement: "under"), but it is invisible on most of our files: Chrome-printed pages
 * paint an opaque white page background, and jsPDF pages are one full-page image, so a mark under them never shows. At 5% green on
 * top, text keeps its contrast (checked by rendering every kind of file). Nothing else on the page is touched: content, page count,
 * page size, links and the document's title/subject/author are kept.
 *
 * MARKERS (what the guard test public/**\/*.pdf checks):
 *   - document: Keywords carries "lt-watermark=1";
 *   - page: /LTWatermark /Stamped (this helper drew it) or /Native (the page's own renderer drew the same mark, e.g. a WorksheetPrintDoc
 *     page; set with markPagesWatermarked). A page marker travels with the page through pdf-lib copyPages, so a merged file knows which
 *     pages are already marked.
 * IDEMPOTENT: a page that already carries a page marker is never stamped again; a document whose pages are all marked is returned as is.
 * DETERMINISTIC: no clock (metadata dates untouched), fixed resource names, no font, so the same input gives the
 * same bytes (scripts/freeResources relies on this: its storage paths are content-addressed).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PDFArray, PDFDocument, PDFName, PDFRef, type PDFPage } from "pdf-lib";
import {
  WM_GLYPH_ASCENT,
  WM_GLYPH_DESCENT,
  WM_GLYPH_PATH,
  WM_GLYPH_UPM,
  WM_GLYPH_WIDTH,
} from "../../src/components/worksheet/watermarkGlyphs";

export const WATERMARK_KEYWORD = "lt-watermark=1";
export const WATERMARK_TEXT = "LazyTopper";
const PAGE_KEY = PDFName.of("LTWatermark");
const GS_RES = PDFName.of("LTWMGs");
const GLYPH_RES = PDFName.of("LTWMGlyph");
/** WorksheetPrintDoc's watermark green #22774F (= hsl(152, 55%, 30%)), as RGB 0-1. */
export const BRAND_GREEN = { r: 0.13333, g: 0.46667, b: 0.3098 };
export const WATERMARK_OPACITY = 0.05;
/** 64 CSS px in the worksheet; ~48 pt once Chrome/jsPDF map the 760-800 px page to A4. */
const SIZE_PT_A4 = 48;
const ROTATE_DEG = 30; // PDF y points up: +30 here is the worksheet's rotate(-30deg) on screen

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export type PageMarker = "Stamped" | "Native";

/** The page's marker, or null when the page carries no watermark marker. */
export function pageMarker(page: PDFPage): PageMarker | null {
  const v = page.node.get(PAGE_KEY);
  if (v instanceof PDFName) {
    const s = v.decodeText();
    if (s === "Stamped" || s === "Native") return s;
  }
  return null;
}

/** Does the document carry the document-level marker? */
export function hasDocMarker(doc: PDFDocument): boolean {
  return (doc.getKeywords() ?? "").split(/[\s,;]+/).includes(WATERMARK_KEYWORD);
}

/** Record that these pages already carry the mark because their own renderer drew it (WorksheetPrintDoc pages). */
export function markPagesWatermarked(doc: PDFDocument, pageIndices: readonly number[]): void {
  const pages = doc.getPages();
  for (const i of pageIndices) {
    const p = pages[i];
    if (!p) throw new Error(`markPagesWatermarked: no page ${i}`);
    if (!pageMarker(p)) p.node.set(PAGE_KEY, PDFName.of("Native"));
  }
}

/** Set the document-level marker (Keywords), keeping any keywords already there. */
export function setDocMarker(doc: PDFDocument): void {
  if (!hasDocMarker(doc)) {
    const kw = (doc.getKeywords() ?? "").trim();
    doc.setKeywords(kw ? [kw, WATERMARK_KEYWORD] : [WATERMARK_KEYWORD]);
  }
}

/** The glyph path (absolute M/L/C/Z, font units, y down) as PDF path operators, in the same units. Built once. */
let glyphOps: string | null = null;
function glyphPathOps(): string {
  if (glyphOps) return glyphOps;
  const out: string[] = [];
  for (const m of WM_GLYPH_PATH.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = m[2].trim() ? m[2].trim().split(/[\s,]+/).map(Number) : [];
    if (m[1] === "M") out.push(`${n[0]} ${n[1]} m`);
    else if (m[1] === "L") out.push(`${n[0]} ${n[1]} l`);
    else if (m[1] === "C") out.push(`${n.join(" ")} c`);
    else out.push("h");
  }
  glyphOps = out.join("\n");
  return glyphOps;
}

export interface StampOptions {
  /** Only these page indices (default: every page). Pages that already carry a marker are skipped either way. */
  pages?: readonly number[];
  /** "over" (default): on top at the light opacity. "under": first in /Contents (hidden wherever the page paints a background). */
  placement?: "under" | "over";
}

/**
 * Draw the mark on every (selected) unmarked page and set the document marker. Returns how many pages were stamped.
 * The caller saves the document (use saveWatermarked for the same save options everywhere).
 */
export async function stampFreeWatermark(doc: PDFDocument, opts: StampOptions = {}): Promise<number> {
  const pages = doc.getPages();
  const todo = (opts.pages ?? pages.map((_, i) => i)).filter((i) => pages[i] && !pageMarker(pages[i]));
  let gsRef: PDFRef | null = null;
  let glyphRef: PDFRef | null = null;
  for (const i of todo) {
    const page = pages[i];
    gsRef ??= doc.context.register(doc.context.obj({ Type: "ExtGState", ca: WATERMARK_OPACITY, CA: WATERMARK_OPACITY }));
    // a fixed resource name (pdf-lib's own keys carry a random suffix: the bytes would differ run to run)
    page.node.setExtGState(GS_RES, gsRef);
    // the outlines live ONCE per document, in a form XObject (font units, y down); each mark is a "Do" of it
    glyphRef ??= doc.context.register(
      doc.context.flateStream(`${glyphPathOps()}\nf`, {
        Type: "XObject",
        Subtype: "Form",
        BBox: [0, -WM_GLYPH_ASCENT, WM_GLYPH_WIDTH, -WM_GLYPH_DESCENT],
      }),
    );
    page.node.setXObject(GLYPH_RES, glyphRef);
    const box = page.getCropBox();
    const size = SIZE_PT_A4 * (Math.min(box.width, box.height) / 595.28);
    const s = size / WM_GLYPH_UPM; // font units -> pt
    const rad = (ROTATE_DEG * Math.PI) / 180;
    const [cos, sin] = [Math.cos(rad), Math.sin(rad)];
    // the word's centre in path units (y down): half the advance, and the middle of the ascent..descent box (as CSS centres a line)
    const [gx, gy] = [WM_GLYPH_WIDTH / 2, -(WM_GLYPH_ASCENT + WM_GLYPH_DESCENT) / 2];
    // path units -> page: scale by s, flip y (path y points down), rotate, then put the centre on (cx, cy)
    const [a, b, c, d] = [s * cos, s * sin, s * sin, -s * cos];
    const parts = ["q", `/${GS_RES.decodeText()} gs`, `${BRAND_GREEN.r} ${BRAND_GREEN.g} ${BRAND_GREEN.b} rg`];
    // two marks, centred across the page, at about 30% and 72% down (the worksheet's single column, ~2 per page)
    for (const frac of [0.3, 0.72]) {
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height * (1 - frac);
      const e = cx - (a * gx + c * gy);
      const f = cy - (b * gx + d * gy);
      parts.push("q", `${[a, b, c, d, e, f].map(num).join(" ")} cm`, `/${GLYPH_RES.decodeText()} Do`, "Q");
    }
    parts.push("Q");
    const streamRef = doc.context.register(doc.context.flateStream(parts.join("\n")));
    const placement = opts.placement ?? "over";
    page.node.normalize(); // Contents becomes an array, wrapped in q ... Q (pdf-lib's own CTM normalisation)
    const contents = page.node.Contents();
    if (!(contents instanceof PDFArray)) throw new Error(`page ${i}: no content array`);
    if (placement === "under") contents.insert(0, streamRef);
    else contents.push(streamRef);
    page.node.set(PAGE_KEY, PDFName.of("Stamped"));
  }
  setDocMarker(doc);
  return todo.length;
}

const num = (n: number): string => String(Math.round(n * 1e5) / 1e5);

/** Load without touching the metadata (no producer / mod-date rewrite: keeps the output deterministic). */
export function loadForStamp(bytes: Uint8Array): Promise<PDFDocument> {
  return PDFDocument.load(bytes, { updateMetadata: false });
}

/**
 * Save. Default: object streams (pdf-lib's compact default). `plain: true` keeps the page and Info dictionaries greppable in the raw
 * bytes, which packSamples.test reads ("/Type /Page" count and the "/Subject (...)" line) - the sample generator uses it.
 */
export function saveWatermarked(doc: PDFDocument, opts: { plain?: boolean } = {}): Promise<Uint8Array> {
  return doc.save({ useObjectStreams: !opts.plain, updateFieldAppearances: false });
}

/** Bytes in, stamped bytes out (every unmarked page). Already fully marked input is returned unchanged, byte for byte. */
export async function stampPdfBytes(bytes: Uint8Array, opts: StampOptions = {}): Promise<Uint8Array> {
  const doc = await loadForStamp(bytes);
  if (hasDocMarker(doc) && doc.getPages().every((p) => pageMarker(p))) return bytes;
  await stampFreeWatermark(doc, opts);
  return saveWatermarked(doc);
}

/** For tests and reports: the document marker and every page's marker. */
export async function readWatermark(bytes: Uint8Array): Promise<{ doc: boolean; pages: (PageMarker | null)[] }> {
  const doc = await loadForStamp(bytes);
  return { doc: hasDocMarker(doc), pages: doc.getPages().map(pageMarker) };
}

function listPdfs(p: string): string[] {
  const st = fs.statSync(p);
  if (st.isFile()) return p.toLowerCase().endsWith(".pdf") ? [p] : [];
  return fs
    .readdirSync(p)
    .sort()
    .flatMap((n) => listPdfs(path.join(p, n)));
}

async function cli(): Promise<void> {
  const args = process.argv.slice(2).filter((a) => a !== "--");
  if (!args.length) throw new Error("usage: tsx scripts/lib/stampFreeWatermark.ts <file.pdf | dir> ...");
  for (const file of args.flatMap((a) => listPdfs(path.resolve(a)))) {
    const before = fs.readFileSync(file);
    const pagesBefore = (await loadForStamp(before)).getPageCount();
    const after = await stampPdfBytes(before);
    if (after === before) {
      console.log(`already marked  ${path.relative(root, file)}`);
      continue;
    }
    const pagesAfter = (await loadForStamp(after)).getPageCount();
    if (pagesAfter !== pagesBefore) throw new Error(`${file}: page count changed ${pagesBefore} -> ${pagesAfter}`);
    fs.writeFileSync(file, after);
    console.log(`stamped  ${path.relative(root, file)}  ${pagesAfter} pages  ${before.length} -> ${after.length} bytes`);
  }
}

if (process.argv[1] && /stampFreeWatermark\.[tj]s$/.test(process.argv[1])) {
  cli().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
