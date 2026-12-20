/**
 * PDF-FEEDBACK-1 - the graded-sheet PDF, made by the REAL export code in a REAL Chromium (owner: "test it to confirm it worked").
 *
 * #1957 (PDF-BANDS-1) fixed long graded sheets coming out with blank pages by capturing them in page bands; its unit tests mock
 * html2canvas and jsPDF. This spec runs the shipped modules (html2canvas, jsPDF, WorksheetGradedPrintDoc, worksheetPdfExport.ts)
 * through a Vite dev server on tests/e2e/harness/pdf-harness.html, takes the file the browser downloads, and checks it:
 *   - a ~38-question graded sheet with long step text (far past one canvas): the page count is the one the progress reported and
 *     the one its height predicts; EVERY page body JPEG has ink on it; the progress text was shown page by page;
 *   - a 40,000 CSS px marker document: each of 40 coloured bars appears in the file exactly ONCE (its rows summed over every page
 *     equal one bar) - nothing duplicated or dropped at a band boundary - and the page count is exactly the planned one;
 *   - a several-paper (pack) file with long sets (C): every page has ink;
 *   - a refused canvas: no file is saved and the honest line is shown.
 * The surfaces' own honest line under a forced failure is checked in signed-in.pdf-feedback.spec.ts.
 *
 * Runs in the e2e-desktop project only (one browser is enough: the export code is viewport-independent).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import type { Plugin, ViteDevServer } from "vite";

import { readPdf, readPdfText } from "./support/pdfFile";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, "..", "..");
const PORT = Number(process.env.PDF_HARNESS_PORT || 4331);
const HARNESS = `http://127.0.0.1:${PORT}/tests/e2e/harness/pdf-harness.html`;

/** The export's geometry (worksheetPdfExport.ts SCREEN_GEOMETRY, a graded sheet's): 760 px host at 2x = 1520 px over 186 mm;
 *  297 - 15 (top) - 19 (footer) = 263 mm of body per A4 page = 2149 raster px. */
const RASTER_W = 1520;
const SLICE_PX = Math.floor((297 - 15 - 19) * (RASTER_W / (210 - 24)));
/** Pages for a document with no keep-together blocks: the raster height over one page's body height. */
const pagesFor = (cssH: number) => Math.ceil(Math.floor(Math.ceil(cssH) * 2) / SLICE_PX);

let server: ViteDevServer | null = null;

/**
 * PDF-FEEDBACK-2 - TEST-ONLY variants of worksheetPdfExport.ts, made by THIS dev server for the harness and nowhere else (no flag in
 * product code). The harness imports the module with a query; the query picks a rewrite of that one instance:
 *   ?banding=off  - every body captured in ONE canvas, as before #1957 (the control: the long-sheet test must fail without bands);
 *   ?doc=markers  - a pack's sets printed with tests/e2e/harness/markerPrintDoc.js (the per-bar check on the sets path).
 * A rewrite whose anchor is gone throws, so a refactor can never turn a control into a silent no-op.
 */
function harnessVariants(): Plugin {
  const swap = (code: string, from: string, to: string, what: string) => {
    if (!code.includes(from)) throw new Error(`pdf harness: the ${what} anchor is gone from worksheetPdfExport.ts - update pdf-export.spec.ts`);
    return code.replace(from, to);
  };
  return {
    name: "pdf-harness-variants",
    enforce: "pre",
    transform(code, id) {
      const [file, query = ""] = id.split("?");
      if (!file.endsWith("/src/components/worksheet/worksheetPdfExport.ts") || !query) return null;
      let out = code;
      if (query.includes("banding=off")) {
        out = swap(out, "const banded = hostH > 0 && !captureFits(HOST_WIDTH, hostCssH, scale);", "const banded = false && hostCssH > 0;", "banding");
      }
      if (query.includes("doc=markers")) {
        out = swap(out, 'import { WorksheetPrintDoc } from "./WorksheetPrintDoc";', 'import { WorksheetPrintDoc } from "/tests/e2e/harness/markerPrintDoc.js";', "print doc");
      }
      return out === code ? null : { code: out, map: null };
    },
  };
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({}, testInfo) => {
  if (testInfo.project.name !== "e2e-desktop") return;
  testInfo.setTimeout(180_000);
  const { createServer } = await import("vite");
  server = await createServer({
    configFile: join(APP, "vite.config.ts"),
    plugins: [harnessVariants()],
    root: APP,
    logLevel: "warn",
    server: { host: "127.0.0.1", port: PORT, strictPort: true, hmr: false, proxy: {} },
    // discover every dependency of the harness up front, so the dev server never reloads the page mid-test
    optimizeDeps: { entries: ["tests/e2e/harness/pdf-harness.html"] },
  });
  await server.listen();
});

test.afterAll(async () => {
  await server?.close();
  server = null;
});

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "e2e-desktop", "real-browser PDF harness: e2e-desktop project only");
});

async function openHarness(page: Page) {
  // hermetic: only the harness's own dev server
  await page.route(/^https?:\/\//, (route) => (route.request().url().startsWith(`http://127.0.0.1:${PORT}/`) ? route.continue() : route.abort()));
  await page.goto(HARNESS);
  await expect(page.getByTestId("pdf-status")).toHaveText("ready", { timeout: 120_000 });
}

/** Run one export in the page and return its result plus the downloaded file (null when nothing was saved). */
async function exportAndDownload<T>(page: Page, run: () => Promise<T>): Promise<{ result: T; pdf: Buffer | null }> {
  const download = page.waitForEvent("download", { timeout: 170_000 }).catch(() => null);
  const result = await run();
  const d = result && (result as { ok?: boolean }).ok === false ? null : await download;
  const path = d ? await d.path() : null;
  return { result, pdf: path ? readFileSync(path) : null };
}

/** Decode every body image (JPEG, or a PDF-LIGHT-1 palette page as PNG) in the page; returns per-page ink share and marker rows. */
async function scanBodies(page: Page, jpegs: Array<{ width: number; b64: string; mime?: string }>) {
  const out: Array<{ nonWhiteShare: number; rows: Record<string, number>; height: number }> = [];
  for (const j of jpegs) {
    out.push(await page.evaluate(([b64, mime]) => (window as unknown as { __pdf: { scanJpeg: (s: string, m?: string) => Promise<{ nonWhiteShare: number; rows: Record<string, number>; height: number }> } }).__pdf.scanJpeg(b64, mime), [j.b64, j.mime ?? "image/jpeg"] as const));
  }
  return out;
}

type Harness = {
  __pdf: {
    measureSheet: (n: number) => Promise<number>;
    gradedSheet: (n: number) => Promise<{ ok: boolean; file?: string; labels: string[]; error?: string }>;
    gradedSheetText: (n: number) => Promise<{ ok: boolean; file?: string; labels: string[]; error?: string }>;
    lastRender: () => { mode: string; reason: string | null; stats?: Record<string, unknown> };
    markerDoc: (n: number, blockH: number) => Promise<{ ok: boolean; labels: string[]; error?: string }>;
    sets: (n: number, perSet: number) => Promise<{ ok: boolean; error?: string }>;
    breakCanvas: () => void;
    gradedSheetBandingOff: (n: number) => Promise<{ ok: boolean; error?: string; message?: string }>;
    markerSets: (n: number, perSet: number, blockH: number) => Promise<{ ok: boolean; error?: string }>;
    wholeCanvasProbe: (n: number) => Promise<{ cssH: number; width: number; height: number; hasCtx: boolean; alphas: number[]; guard: string }>;
  };
};

test("a 38-question graded sheet (~40,000 CSS px): every page has ink, page count as planned, progress shown", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  const cssH = await page.evaluate(() => (window as unknown as Harness).__pdf.measureSheet(38));
  // the sheet is far past ONE canvas: 1520 x (2 x cssH) is over Chromium's 32,767 px side and iOS's 16.7 M px area
  expect(cssH).toBeGreaterThan(30_000);

  // the progress line as the student sees it, sampled by the DOM itself (never missed between two polls)
  await page.evaluate(() => {
    const seen: string[] = [];
    (window as unknown as { __seen: string[] }).__seen = seen;
    new MutationObserver(() => seen.push(document.getElementById("progress")!.textContent ?? "")).observe(document.getElementById("progress")!, { childList: true, characterData: true, subtree: true });
  });
  const { result, pdf } = await exportAndDownload(page, () => page.evaluate(() => (window as unknown as Harness).__pdf.gradedSheet(38)));
  expect(result.ok, `export failed: ${result.error}`).toBe(true);
  expect(pdf).not.toBeNull();

  const { pages, jpegs } = readPdf(pdf!);
  const bodies = jpegs.filter((j) => j.width >= 1000);
  const total = Number(/of (\d+)$/.exec(result.labels.at(-1) ?? "")?.[1]);
  // the raster the pages were cut from: the body images tile it top to bottom (full-raster px; 2 per CSS px)
  const rasterRows = bodies.reduce((sum, j) => sum + j.height, 0);
  const planned = Math.ceil(rasterRows / SLICE_PX);
  console.log(`[pdf-export] graded sheet: measured ${cssH.toFixed(0)} CSS px in the page, printed ${rasterRows / 2} CSS px; ${pages} PDF pages, ${bodies.length} body images, progress total ${total}, height-only plan ${planned}`);
  expect(pages).toBe(total); // the file has exactly the pages the progress counted
  expect(bodies).toHaveLength(pages); // one body image per page
  expect(rasterRows / 2).toBeGreaterThan(30_000); // the PRINTED sheet is the long one too (not cut short)
  expect(Math.abs(rasterRows / 2 - cssH) / cssH).toBeLessThan(0.1); // and it is the whole sheet (the export host vs a page render)
  for (const j of bodies) expect(j.height).toBeLessThanOrEqual(SLICE_PX); // no page is taller than an A4 body
  // the page cuts keep a question's block whole, so a page may end early: never FEWER pages than the height needs
  expect(pages).toBeGreaterThanOrEqual(planned);
  expect(pages).toBeLessThanOrEqual(Math.ceil(planned * 1.35) + 1);

  const scans = await scanBodies(page, bodies);
  const ink = scans.map((s) => Number(s.nonWhiteShare.toFixed(4)));
  console.log(`[pdf-export] non-white share per page: ${ink.join(" ")}`);
  for (const [i, s] of scans.entries()) expect(s.nonWhiteShare, `page ${i + 1} body is blank`).toBeGreaterThan(0.002);

  // the progress: "Making your PDF… page 1 of N" .. "page N of N", in order, and the DOM showed it
  const expected = Array.from({ length: total }, (_, i) => `Making your PDF… page ${i + 1} of ${total}`);
  // (0,N) -> "page 1" (being made), after page k -> "page k+1", after the last -> "page N of N" (capped)
  expect(result.labels).toEqual([...expected, expected[total - 1]]);
  const seen = await page.evaluate(() => (window as unknown as { __seen: string[] }).__seen);
  expect(seen).toContain(`Making your PDF… page 1 of ${total}`);
  expect(seen).toContain(`Making your PDF… page ${total} of ${total}`);
});

// PDF-TEXT-1 - the same 38-question sheet through the shipped default (real text): the progress counts the file's pages, every page
// carries body text, and the pages are cut by the raster's own rules (planSlices on the same atoms): never fewer pages than the
// sheet's height needs, and no more than the atoms can add. (Not the raster's page COUNT: the raster lays the sheet out in the
// device's font - this runner has no Inter - and the text PDF in Inter, so the two sheets are different heights.)
test("a 38-question graded sheet as real text: every page has text, cut by the raster's rules, progress shown", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  const raster = await exportAndDownload(page, () => page.evaluate(() => (window as unknown as Harness).__pdf.gradedSheet(38)));
  const rasterPages = readPdf(raster.pdf!).pages;
  const { result, pdf } = await exportAndDownload(page, () => page.evaluate(() => (window as unknown as Harness).__pdf.gradedSheetText(38)));
  expect(result.ok, `export failed: ${result.error}`).toBe(true);
  const render = await page.evaluate(() => (window as unknown as Harness).__pdf.lastRender());
  expect(render.mode, `text path (${render.reason})`).toBe("text");
  const text = await readPdfText(pdf!);
  const total = Number(/of (\d+)$/.exec(result.labels.at(-1) ?? "")?.[1]);
  const planned = Math.ceil((Number(render.stats?.hostHeight) * 2) / SLICE_PX);
  console.log(`[pdf-export] graded sheet as text: ${pdf!.length} B (raster ${raster.pdf!.length} B), ${text.pages.length} pages (raster ${rasterPages}, device font), sheet ${Number(render.stats?.hostHeight).toFixed(0)} CSS px, height-only plan ${planned}, progress total ${total}, body text runs per page ${text.pages.map((p) => p.bodyItems).join(" ")}`);
  expect(readPdf(pdf!).jpegs.filter((j) => j.width >= 1500 && j.height >= 1000)).toHaveLength(0); // no page pictures
  expect(text.pages.length).toBe(total);
  expect(text.pages.length).toBeGreaterThanOrEqual(planned);
  expect(text.pages.length).toBeLessThanOrEqual(Math.ceil(planned * 1.35) + 1);
  for (const [i, p] of text.pages.entries()) expect(p.bodyItems, `page ${i + 1} has body text`).toBeGreaterThan(0);
  const expected = Array.from({ length: total }, (_, i) => `Making your PDF… page ${i + 1} of ${total}`);
  // DOWNLOAD-ROBUST-1: the text path first counts its figures ("preparing figures X of N"), then the pages exactly as before.
  const firstPage = result.labels.findIndex((l) => / page \d+ of \d+$/.test(l));
  expect(result.labels.slice(0, firstPage).every((l) => /preparing figures \d+ of \d+$/.test(l))).toBe(true);
  expect(result.labels.slice(firstPage)).toEqual([...expected, expected[total - 1]]);
});

test("40,000 CSS px marker document: each of 40 bars appears exactly once across all pages (no band-boundary duplication)", async ({ page }) => {
  test.setTimeout(240_000);
  await openHarness(page);
  const { result, pdf } = await exportAndDownload(page, () => page.evaluate(() => (window as unknown as Harness).__pdf.markerDoc(40, 1000)));
  expect(result.ok, `export failed: ${result.error}`).toBe(true);
  const { pages, jpegs } = readPdf(pdf!);
  const bodies = jpegs.filter((j) => j.width >= 1000);
  console.log(`[pdf-export] marker doc: ${pages} pages (planned ${pagesFor(40_000)})`);
  expect(pages).toBe(pagesFor(40_000)); // no atoms in this document: the cuts are exactly every page height
  expect(bodies).toHaveLength(pages);
  const scans = await scanBodies(page, bodies);
  for (const [i, s] of scans.entries()) expect(s.nonWhiteShare, `page ${i + 1} body is blank`).toBeGreaterThan(0.002);
  const rows = new Map<number, number>();
  for (const s of scans) for (const [k, v] of Object.entries(s.rows)) rows.set(Number(k), (rows.get(Number(k)) ?? 0) + v);
  const perBar = Array.from({ length: 40 }, (_, i) => rows.get(i) ?? 0);
  console.log(`[pdf-export] marker rows per bar (1 bar = 48 raster rows): ${perBar.join(" ")}`);
  for (const [i, r] of perBar.entries()) {
    // one 24 CSS px bar at 2x = 48 rows; JPEG may soften an edge row. A duplicated bar would read ~96; a dropped one 0.
    expect(r, `bar ${i}`).toBeGreaterThanOrEqual(44);
    expect(r, `bar ${i}`).toBeLessThanOrEqual(50);
  }
});

test("(C) a several-paper pack file with long sets: every page has ink", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  const { result, pdf } = await exportAndDownload(page, () => page.evaluate(() => (window as unknown as Harness).__pdf.sets(2, 20)));
  expect(result.ok, `export failed: ${result.error}`).toBe(true);
  const { pages, jpegs } = readPdf(pdf!);
  const bodies = jpegs.filter((j) => j.width >= 1000);
  expect(bodies).toHaveLength(pages);
  const scans = await scanBodies(page, bodies);
  console.log(`[pdf-export] sets file: ${pages} pages; non-white share per page: ${scans.map((s) => s.nonWhiteShare.toFixed(4)).join(" ")}`);
  expect(pages).toBeGreaterThan(6);
  for (const [i, s] of scans.entries()) expect(s.nonWhiteShare, `page ${i + 1} body is blank`).toBeGreaterThan(0.002);
});

test("a refused canvas: no PDF is saved, the error is PdfBlankCaptureError and the honest line shows", async ({ page }) => {
  test.setTimeout(180_000);
  await openHarness(page);
  await page.evaluate(() => (window as unknown as Harness).__pdf.breakCanvas());
  let downloaded = false;
  page.on("download", () => (downloaded = true));
  const result = await page.evaluate(() => (window as unknown as Harness).__pdf.gradedSheet(38));
  expect(result.ok).toBe(false);
  expect(result.error).toBe("PdfBlankCaptureError");
  await expect(page.getByTestId("pdf-status")).toHaveText("Couldn't make the PDF on this device. Please try again or use a laptop.");
  expect(downloaded).toBe(false);
});

// PDF-FEEDBACK-2 (review) - the CONTROL as a real test: the same 38-question sheet through the same code with banding switched OFF
// (harness-only rewrite) must fail. If it ever passes, the long-sheet test above has stopped proving anything about bands.
test("CONTROL: banding OFF, the same 38-question sheet is refused (PdfBlankCaptureError), no file saved", async ({ page }) => {
  test.setTimeout(180_000);
  await openHarness(page);
  let downloaded = false;
  page.on("download", () => (downloaded = true));
  const result = await page.evaluate(() => (window as unknown as Harness).__pdf.gradedSheetBandingOff(38));
  console.log(`[pdf-export] control (banding off): ok=${result.ok} ${result.error}: ${result.message}`);
  expect(result.ok).toBe(false);
  expect(result.error).toBe("PdfBlankCaptureError");
  expect(downloaded).toBe(false);
});

// PDF-FEEDBACK-2 (review) - assertCanvasPainted's TRANSPARENT-pixel branch on a canvas Chromium really refused, not a stub.
test("the transparent-pixel guard: a whole-sheet canvas Chromium refused reads back transparent and is rejected", async ({ page }) => {
  test.setTimeout(180_000);
  await openHarness(page);
  const p = await page.evaluate(() => (window as unknown as Harness).__pdf.wholeCanvasProbe(38));
  console.log(`[pdf-export] whole canvas probe: ${JSON.stringify(p)}`);
  expect(p.cssH * 2).toBeGreaterThan(32_767); // past Chromium's per-side canvas limit at 2x
  // the browser handed back a canvas of the asked size WITH a context - only its pixels are empty (the silent failure)
  expect(p.width).toBeGreaterThan(0);
  expect(p.height).toBeGreaterThan(0);
  expect(p.hasCtx).toBe(true);
  expect(p.alphas.every((a) => a === 0)).toBe(true);
  // ... and it is the transparent check (not the size or context check) that refuses it
  expect(p.guard).toMatch(/^PdfBlankCaptureError: pdf_blank_capture: the probe came back blank/);
});

// PDF-FEEDBACK-2 (review) - the per-bar no-duplication check on the SETS path (C): 2 sets x 20 blocks of 1,000 px (each set
// 40,000 raster px, so banded), the real exportWorksheetSetsPdf with a marker print doc.
test("(C) sets path: each of 40 bars across 2 long sets appears exactly once; every page has ink", async ({ page }) => {
  test.setTimeout(240_000);
  await openHarness(page);
  const { result, pdf } = await exportAndDownload(page, () => page.evaluate(() => (window as unknown as Harness).__pdf.markerSets(2, 20, 1000)));
  expect(result.ok, `export failed: ${result.error}`).toBe(true);
  const { pages, jpegs } = readPdf(pdf!);
  const bodies = jpegs.filter((j) => j.width >= 1000);
  expect(bodies).toHaveLength(pages);
  const scans = await scanBodies(page, bodies);
  for (const [i, s] of scans.entries()) expect(s.nonWhiteShare, `page ${i + 1} body is blank`).toBeGreaterThan(0.002);
  const rows = new Map<number, number>();
  for (const s of scans) for (const [k, v] of Object.entries(s.rows)) rows.set(Number(k), (rows.get(Number(k)) ?? 0) + v);
  const perBar = Array.from({ length: 40 }, (_, i) => rows.get(i) ?? 0);
  console.log(`[pdf-export] marker sets: ${pages} pages; rows per bar (1 bar = 48): ${perBar.join(" ")}`);
  for (const [i, r] of perBar.entries()) {
    expect(r, `bar ${i}`).toBeGreaterThanOrEqual(44);
    expect(r, `bar ${i}`).toBeLessThanOrEqual(50);
  }
});
