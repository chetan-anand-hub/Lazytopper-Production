// @vitest-environment node
/**
 * WM-FREE-1 (owner ruling 12 Dec 2026: "every file that is freely available throughout the site should have our watermark").
 * Guard: EVERY PDF under public/ carries the LazyTopper watermark marker - the document's Keywords hold "lt-watermark=1" and every
 * page is marked (/LTWatermark /Stamped: drawn by scripts/lib/stampFreeWatermark.ts; /Native: drawn by WorksheetPrintDoc itself).
 * A new free PDF without it turns this red: run `pnpm exec tsx scripts/lib/stampFreeWatermark.ts <file>` or its generator.
 * Exemptions must be listed below WITH a reason and agreed by the owner; nothing is skipped silently.
 *
 * NEVER TEXT (coordinator follow-up, 12 Dec 2026): the free PDFs are indexed and copy-pasted, so the watermark must add NO extractable
 * text. freePdfText.fingerprints.json records, per file, the sha256 of the text pdf.js extracts from it WITHOUT the watermark (the
 * restamped files: their pre-watermark originals on base/approved-thru-437; the regenerated samples: their own text). The file's
 * extracted text must still hash to it. A deliberate CONTENT change re-records it:
 *   UPDATE_FREE_PDF_TEXT=1 pnpm exec vitest run src/lib/packs/freePdfWatermark.test.ts
 * (only after checking the new text has no stray watermark letters).
 */
import fs from "node:fs";
import path from "node:path";
import { PDFDocument, StandardFonts } from "pdf-lib";
import {
  WATERMARK_KEYWORD,
  markPagesWatermarked,
  readWatermark,
  saveWatermarked,
  stampFreeWatermark,
  stampPdfBytes,
} from "../../../scripts/lib/stampFreeWatermark";
import { createHash } from "node:crypto";

const FINGERPRINTS = path.join(__dirname, "freePdfText.fingerprints.json");

/** The text pdf.js extracts, every item joined with U+0001 and pages with "\n" (any extra item, even a lone letter, changes it). */
async function extractText(bytes: Uint8Array): Promise<string> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true, verbosity: 0 }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent();
    pages.push(content.items.map((it) => ("str" in it ? it.str : "")).join("\u0001"));
  }
  return pages.join("\n");
}

const PUBLIC = path.resolve(__dirname, "../../../public");

/** Files under public/ that may go out WITHOUT the watermark. Empty: the owner's ruling covers every free file. */
const EXEMPT: ReadonlyArray<{ file: string; reason: string }> = [];

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.name.toLowerCase().endsWith(".pdf") ? [p] : [];
  });
}

const files = walk(PUBLIC)
  .map((f) => path.relative(PUBLIC, f).split(path.sep).join("/"))
  .sort();

describe("every public PDF carries the LazyTopper watermark", () => {
  it("finds the free PDFs (the walk is not vacuous)", () => {
    expect(files.length).toBeGreaterThanOrEqual(55);
    for (const dir of ["free/", "free/pyq/", "crash-course/", "samples/", "samples/mini/", "media/", "media/schools/"]) {
      expect(files.some((f) => f.startsWith(dir) && !f.slice(dir.length).includes("/")), dir).toBe(true);
    }
  });

  it("every exemption names a real file and a reason", () => {
    for (const e of EXEMPT) {
      expect(files, e.file).toContain(e.file);
      expect(e.reason.trim().length, e.file).toBeGreaterThan(10);
    }
  });

  it.each(files.filter((f) => !EXEMPT.some((e) => e.file === f)))("%s", async (rel) => {
    const wm = await readWatermark(fs.readFileSync(path.join(PUBLIC, rel)));
    expect(wm.doc, `${rel}: no "${WATERMARK_KEYWORD}" in Keywords`).toBe(true);
    const bare = wm.pages.map((m, i) => (m ? -1 : i + 1)).filter((n) => n > 0);
    expect(bare, `${rel}: pages without the watermark`).toEqual([]);
  });
});

const sha256Hex = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");

describe("the watermark adds no extractable text", () => {
  it("every public PDF's text is exactly its pre-watermark text (fingerprint)", async () => {
    const recorded = fs.existsSync(FINGERPRINTS) ? (JSON.parse(fs.readFileSync(FINGERPRINTS, "utf8")) as Record<string, string>) : {};
    const actual: Record<string, string> = {};
    for (const rel of files) actual[rel] = sha256Hex(new TextEncoder().encode(await extractText(fs.readFileSync(path.join(PUBLIC, rel)))));
    if (process.env.UPDATE_FREE_PDF_TEXT === "1") {
      fs.writeFileSync(FINGERPRINTS, `${JSON.stringify(actual, null, 1)}\n`);
      return;
    }
    expect(Object.keys(recorded).sort()).toEqual(files);
    const changed = files.filter((f) => recorded[f] !== actual[f]);
    expect(changed, "extracted text changed (a text watermark, or content): see the comment at the top").toEqual([]);
  }, 300000);

  it("the shared stamp itself adds no text: a stamped page extracts exactly what it did before", async () => {
    const src = await plainPdf(2);
    expect(await extractText(await stampPdfBytes(src))).toBe(await extractText(src));
    expect(await extractText(src)).toContain("Question 1");
  });
});

async function plainPdf(pages: number): Promise<Uint8Array> {
  const doc = await PDFDocument.create({ updateMetadata: false });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) doc.addPage([595.28, 841.89]).drawText(`Question ${i + 1}`, { x: 50, y: 780, size: 12, font });
  doc.setKeywords(["cbse"]);
  return doc.save();
}

describe("stampFreeWatermark (the shared helper)", () => {
  it("marks every page, keeps the page count and existing keywords, and never stamps twice", async () => {
    const src = await plainPdf(3);
    const once = await stampPdfBytes(src);
    const wm = await readWatermark(once);
    expect(wm).toEqual({ doc: true, pages: ["Stamped", "Stamped", "Stamped"] });
    const doc = await PDFDocument.load(once, { updateMetadata: false });
    expect(doc.getPageCount()).toBe(3);
    expect(doc.getKeywords()).toContain("cbse");
    expect(doc.getKeywords()).toContain(WATERMARK_KEYWORD);
    expect(await stampPdfBytes(once)).toBe(once); // fully marked input comes back untouched
  });

  it("is deterministic: the same input gives the same bytes (content-addressed storage relies on it)", async () => {
    const src = await plainPdf(2);
    expect(sha256Hex(await stampPdfBytes(src))).toBe(sha256Hex(await stampPdfBytes(src)));
  });

  it("draws only on unmarked pages: a renderer's own (Native) mark is not doubled", async () => {
    const doc = await PDFDocument.load(await plainPdf(3), { updateMetadata: false });
    markPagesWatermarked(doc, [1, 2]);
    expect(await stampFreeWatermark(doc)).toBe(1);
    expect((await readWatermark(await saveWatermarked(doc))).pages).toEqual(["Stamped", "Native", "Native"]);
  });
});
