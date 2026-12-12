// @vitest-environment node
/**
 * WM-FREE-1 (owner ruling 12 Dec 2026: "every file that is freely available throughout the site should have our watermark").
 * Guard: EVERY PDF under public/ carries the LazyTopper watermark marker - the document's Keywords hold "lt-watermark=1" and every
 * page is marked (/LTWatermark /Stamped: drawn by scripts/lib/stampFreeWatermark.ts; /Native: drawn by WorksheetPrintDoc itself).
 * A new free PDF without it turns this red: run `pnpm exec tsx scripts/lib/stampFreeWatermark.ts <file>` or its generator.
 * Exemptions must be listed below WITH a reason and agreed by the owner; nothing is skipped silently.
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
