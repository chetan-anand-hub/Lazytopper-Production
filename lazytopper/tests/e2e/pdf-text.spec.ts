/**
 * PDF-TEXT-1 - the graded sheets as REAL-TEXT PDFs, made by the REAL export code in a REAL Chromium (harness:
 * tests/e2e/harness/graded-sheets.html, with the app's own stylesheets loaded), for every surface - Worksheet, Chapter Test, Full
 * Mock, Quick Practice, Answer Checker single + multi, Important Questions - a maths-heavy Answer Checker paper (KaTeX), and a
 * REVEAL-ANSWER-1 "You chose to see the answer" row on both print-doc families:
 *   1. TEXT, NOT PICTURES: the sheet went through the text path (lastPdfRender().mode "text"), its words are selectable / searchable
 *      (pdfjs reads them back through the embedded fonts' ToUnicode maps), the page has no full-page image, and it is inside its byte
 *      budget (SIZE GUARD - a change that puts the sheets back on page images, or bloats the fonts, fails);
 *   2. SAME CUTTING RULES: the pages are cut by the PDF-LIGHT-1 raster's own planner (collectPrintAtoms + glue + planSlices): never
 *      fewer pages than the sheet's height needs, never more than the atoms can add. (Not the raster's page COUNT: the raster lays
 *      the sheet out in the device's own font - a CI runner has no Inter - and the text PDF in Inter: different heights);
 *   3. WIDTH: with the Answer Checker page's stylesheet loaded, the body text spans the page on every full page; a CONTROL re-adds the
 *      old colliding `.lt-gp` rule and must see the narrow sheet - proof the measurement can fail;
 *   4. LAST PAGE: a sheet ending just past a page break ends on a page carrying text (PDF-LIGHT-1's tail glue, on the text path);
 *   5. FALLBACK (detect, don't guess): a sheet the text path cannot draw faithfully (most of it an image island) and a sheet whose
 *      fonts cannot be fetched are made by the PDF-LIGHT-1 palette raster instead, with the reason recorded; the switch
 *      (VITE_PDF_TEXT_DISABLED=1, the `?text=off` build of the module) puts every sheet on the raster.
 * Runs in the e2e-desktop project only (the export code is viewport-independent).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import type { Plugin, ViteDevServer } from "vite";

import { readPdf, readPdfText } from "./support/pdfFile";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, "..", "..");
const PORT = Number(process.env.PDF_TEXT_PORT || 4334);
const HARNESS = `http://127.0.0.1:${PORT}/tests/e2e/harness/graded-sheets.html`;

/** worksheetPdfExport.ts SCREEN_GEOMETRY: 1520 raster px over 186 mm; 263 mm of body per page = 2149 raster px (2 per CSS px). */
const SLICE_PX = Math.floor((297 - 15 - 19) * (1520 / (210 - 24)));

/**
 * Byte budgets per sheet: the size measured on this branch (PDF-TEXT-1, Chromium 1248, 10 Dec 2026) + ~10%, rounded up. The same
 * sheets as PDF-LIGHT-1 palette rasters (its budgets, pdf-light.spec.ts): worksheet 455,045 · chapter-test 345,820 · full-mock
 * 1,409,322 · quick-practice 266,596 · answer-checker-single 120,489 · answer-checker-multi 273,767 · important-questions 94,498 ·
 * maths-heavy 280,958 bytes. Raise a budget only with the owner's sign-off and a reason in the PR.
 */
const BUDGET: Record<string, number> = {
  worksheet: 178_000, // measured 161,890
  "chapter-test": 169_000, // measured 153,554
  "full-mock": 223_000, // measured 202,627
  "quick-practice": 162_000, // measured 146,679
  "answer-checker-single": 86_000, // measured 77,668
  "answer-checker-multi": 163_000, // measured 147,396
  "important-questions": 82_000, // measured 73,947
  "maths-heavy": 197_000, // measured 178,659
  "revealed-worksheet": 178_000, // measured 161,894 (REVEAL-ANSWER-1 row; raster 456,892)
  "revealed-answer-checker": 163_000, // measured 147,375 (raster 274,787)
  "symbols-hindi": 170_000, // measured 153,791 (raster 275,945): + the two fallback faces, + the Hindi line as an image
};
const SHEETS = Object.keys(BUDGET);
/** A words-on-the-sheet probe per sheet: what a student would search the file for. */
const MUST_READ: Record<string, string[]> = {
  worksheet: ["Question 1", "MODEL ANSWER", "Your answer:"],
  "chapter-test": ["Question 1", "Your answer:"],
  "full-mock": ["Question 2", "Assertion (A): Fats are digested only in the small intestine."],
  "quick-practice": ["Question 1"],
  "answer-checker-single": ["Describe how urine is formed in a nephron. Name the three main steps.", "Selective reabsorption", "Correct answer:"],
  "answer-checker-multi": ["Question 1", "Teacher’s note:"],
  "important-questions": ["Your answer:"],
  "maths-heavy": ["A tent is a cylinder of radius", "Slant height l ="],
  "revealed-worksheet": ["You chose to see the answer — not attempted, not counted as a mistake.", "Question 5"],
  "revealed-answer-checker": ["You chose to see the answer — not attempted, not counted as a mistake."],
  "symbols-hindi": ["AB ∥ CD and ∠ABC = 90°, so AB ⊥ BC ∴ triangle ABC is right-angled.", "x ∈ A ∪ B but x ∉ A ∩ B", "⇌ 2H₂O ✔ photosynthesis"],
};

/** The rule GRADE-PROGRESS-1's gradeProgress.css used to carry for its own `.lt-gp` panel (the width CONTROL re-adds it). */
const OLD_COLLIDING_CSS = "@media (min-width: 720px) { .lt-gp { max-width: 520px; } } .lt-gp { padding: 12px 14px; border: 1px solid hsl(220, 18%, 88%); }";

let server: ViteDevServer | null = null;

/** `?text=off` - TEST-ONLY copy of worksheetPdfExport.ts built as with VITE_PDF_TEXT_DISABLED=1 (the switch). Anchor gone -> throw. */
function harnessVariants(): Plugin {
  return {
    name: "pdf-text-variants",
    enforce: "pre",
    transform(code, id) {
      const [file, query = ""] = id.split("?");
      if (!file.endsWith("/src/components/worksheet/worksheetPdfExport.ts") || !query.includes("text=off")) return null;
      const anchor = "import.meta.env.VITE_PDF_TEXT_DISABLED";
      const n = code.split(anchor).length - 1;
      if (n !== 1) throw new Error(`pdf-text harness: expected 1 "${anchor}" in worksheetPdfExport.ts, found ${n} - update pdf-text.spec.ts`);
      return { code: code.split(anchor).join('"1"'), map: null };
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
    optimizeDeps: { entries: ["tests/e2e/harness/graded-sheets.html"] },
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

type Render = { mode: "text" | "raster"; reason: string | null; stats?: Record<string, unknown> };
type Result = { ok: boolean; file?: string; ms?: number; encodings?: string[]; render?: Render; error?: string; progress?: Array<[number, number]> };

/** The button's progress never jumps backwards: within one page count it only moves on, and a change of page count (the text path
 *  handing over to the raster) passes through (0, 0) - the plain "Making your PDF…" - first. */
function expectCleanProgress(progress: Array<[number, number]>, what: string) {
  for (let i = 1; i < progress.length; i += 1) {
    const [d0, t0] = progress[i - 1];
    const [d1, t1] = progress[i];
    if (t1 === t0) expect(d1, `${what}: progress went backwards at ${i}: ${JSON.stringify(progress)}`).toBeGreaterThanOrEqual(d0);
    else if (t0 > 0 && t1 > 0) throw new Error(`${what}: page count changed without a reset: ${JSON.stringify(progress)}`);
  }
}
type Harness = { __gs: { setCss: (css: string | null) => void; pdf: (name: string, variant?: string) => Promise<Result> } };

async function openHarness(page: Page) {
  await page.route(/^https?:\/\//, (route) => (route.request().url().startsWith(`http://127.0.0.1:${PORT}/`) ? route.continue() : route.abort()));
  await page.goto(HARNESS);
  await expect(page.getByTestId("gs-status")).toHaveText("ready", { timeout: 120_000 });
}

/** Print one sheet (with `css` on the page; `variant` "" = shipped default, "raster" = PDF-LIGHT-1) and read the file back. */
async function printSheet(page: Page, name: string, css: string | null = null, variant = "") {
  await page.evaluate((c) => (window as unknown as Harness).__gs.setCss(c), css);
  const download = page.waitForEvent("download", { timeout: 170_000 });
  const result = await page.evaluate(([n, v]) => (window as unknown as Harness).__gs.pdf(n, v), [name, variant] as const);
  expect(result.ok, `${name}: export failed: ${result.error}`).toBe(true);
  const buf = readFileSync((await (await download).path())!);
  return { buf, bytes: buf.length, result, render: result.render! };
}

const rasterPages: Record<string, number> = {};

test("every sheet: real text (selectable), no page images, cut by the raster's rules, inside its byte budget", async ({ page }) => {
  test.setTimeout(600_000);
  await openHarness(page);
  for (const name of SHEETS) {
    const raster = await printSheet(page, name, null, "raster");
    rasterPages[name] = readPdf(raster.buf).pages;
    const { buf, bytes, result, render } = await printSheet(page, name);
    const text = await readPdfText(buf);
    const { pages, jpegs } = readPdf(buf);
    const st = render.stats ?? {};
    console.log(
      `[pdf-text] ${name}: ${bytes} B (raster ${raster.bytes} B), ${pages} pages (raster ${rasterPages[name]}), ${result.ms} ms, fonts ${text.fontPrograms} programs ${text.fontBytes} B in the file (${JSON.stringify(st.faces)}), islands ${JSON.stringify(st.reasons)} ${JSON.stringify(st.unfit)}`,
    );
    expect(render.mode, `${name}: drawn as text (${render.reason})`).toBe("text");
    expect(result.encodings, `${name}: every page a text page`).toEqual(Array.from({ length: pages }, () => "text"));
    const planned = Math.ceil((Number(st.hostHeight) * 2) / SLICE_PX);
    expect(pages, `${name}: at least the height-only plan (${planned})`).toBeGreaterThanOrEqual(planned);
    expect(pages, `${name}: no more than the atoms can add`).toBeLessThanOrEqual(Math.ceil(planned * 1.35) + 1);
    expect(text.pages).toHaveLength(pages);
    // no page-sized picture (a raster body page is 1520 px wide and a page tall): only the logo, icons, figures and maths
    expect(jpegs.filter((j) => j.width >= 1500 && j.height >= 1000), `${name}: no full-page images`).toHaveLength(0);
    expect(bytes, `${name}: ${bytes} B is over its budget ${BUDGET[name]} B`).toBeLessThanOrEqual(BUDGET[name]);
    expect(bytes, `${name}: lighter than the raster`).toBeLessThan(raster.bytes);
    // the fonts travel subset: well under the faces' own ~56 KB each
    expect(text.fontPrograms).toBeGreaterThan(0);
    expect(text.fontBytes / text.fontPrograms, `${name}: per-face font bytes`).toBeLessThan(16_000);
    const all = text.pages.map((p) => p.text.join(" ")).join("\n");
    // white space is compared loosely: a reader joins a line's runs (a fallback-face symbol is its own run) with its own spacing
    const squeeze = (t: string) => t.replace(/\s+/g, "");
    for (const s of MUST_READ[name]) expect(squeeze(all), `${name}: "${s}" is searchable`).toContain(squeeze(s));
    expect(all).toContain(`Page 1 of ${pages}`);
    for (const [i, p] of text.pages.entries()) expect(p.bodyItems, `${name}: page ${i + 1} has body text`).toBeGreaterThan(0);
  }
});

test("width: with the Answer Checker page's stylesheet loaded, the body text spans every full page", async ({ page }) => {
  test.setTimeout(600_000);
  await openHarness(page);
  for (const name of SHEETS) {
    const { buf } = await printSheet(page, name);
    const { pages } = await readPdfText(buf);
    console.log(`[pdf-text] ${name} body text extent per page: ${pages.map((p) => `${p.left.toFixed(2)}-${p.right.toFixed(2)}`).join(" ")}`);
    for (const [i, p] of pages.entries()) {
      if (p.bodyItems < 20) continue; // a page with a few lines only need not reach across
      // the marks column is right-aligned at the sheet's padding (~0.91 of the A4 width); a squeezed sheet stops near 0.65
      expect(p.right, `${name}: page ${i + 1} text reaches ${p.right.toFixed(2)} of the width`).toBeGreaterThan(0.85);
      expect(p.left, `${name}: page ${i + 1} starts at ${p.left.toFixed(2)}`).toBeLessThan(0.15);
    }
  }
});

test("width CONTROL: the old colliding `.lt-gp` rule squeezes the sheet, and the text measurement sees it", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  const { buf, render } = await printSheet(page, "answer-checker-multi", OLD_COLLIDING_CSS);
  expect(render.mode).toBe("text");
  const { pages } = await readPdfText(buf);
  console.log(`[pdf-text] CONTROL (old rule re-added) body text extent: ${pages.map((p) => `${p.left.toFixed(2)}-${p.right.toFixed(2)}`).join(" ")}`);
  expect(pages[0].right).toBeLessThan(0.8);
});

/** CSS that makes the sheet end just past a page break: its own last line, then padding and a border line crossing the cut. */
function tailCss(lastHpx: number): string {
  const room = Math.max(0, SLICE_PX - lastHpx) / 2;
  return `.lt-gp { padding-bottom: ${Math.ceil(room + 40)}px; border-bottom: 2px solid #c9d1dc; }`;
}

test("last page: a sheet ending just past a page break never leaves a page of padding (text path)", async ({ page }) => {
  test.setTimeout(600_000);
  await openHarness(page);
  for (const name of ["answer-checker-multi", "worksheet", "important-questions"]) {
    const own = await printSheet(page, name);
    const ownPages = (await readPdfText(own.buf)).pages.length;
    // the height of the sheet's last page (planner px, 2 per CSS px): the tail CSS then makes the sheet end just past a cut
    const heights = own.render.stats?.pageHeightsPx as number[];
    const lastH = heights[heights.length - 1];
    for (const css of [tailCss(lastH), `.lt-gp { padding-bottom: ${Math.ceil(SLICE_PX / 2 + 200)}px; border-bottom: 2px solid #c9d1dc; }`]) {
      const text = await printSheet(page, name, css);
      const tp = await readPdfText(text.buf);
      console.log(`[pdf-text] ${name} tail (${css.slice(0, 40)}...): ${tp.pages.length} pages (own ${ownPages}); last page body text runs ${tp.pages[tp.pages.length - 1].bodyItems}`);
      expect(text.render.mode).toBe("text");
      expect(tp.pages[tp.pages.length - 1].bodyItems, `${name}: the last page carries text`).toBeGreaterThanOrEqual(2);
      // a short tail is glued to the last line (which may then start a page of its own, with text); a long one is left off
      expect(tp.pages.length, `${name}: at most the sheet's own pages + the glued last line`).toBeLessThanOrEqual(ownPages + 1);
      if (css.includes(String(Math.ceil(SLICE_PX / 2 + 200)))) expect(tp.pages.length, `${name}: a long tail adds no page`).toBe(ownPages);
    }
  }
});

test("fallback: a sheet the text path cannot draw faithfully is made by the palette raster (reason recorded)", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  // a shadow on the whole body makes it one image island (most of the sheet): the text path declines it
  const { buf, render, result } = await printSheet(page, "answer-checker-single", ".lt-gp__body { box-shadow: 0 0 0 1px #e1e6ee; }");
  expectCleanProgress(result.progress ?? [], "island-share fallback");
  console.log(`[pdf-text] FALLBACK (island share): ${JSON.stringify(render).slice(0, 300)}`);
  expect(render.mode).toBe("raster");
  expect(render.reason).toMatch(/^island_share_/);
  const { pages, jpegs } = readPdf(buf);
  expect(result.encodings).toEqual(Array.from({ length: pages }, () => "indexed"));
  expect(jpegs.filter((j) => j.width >= 1000)).toHaveLength(pages);
});

test("fallback: when the fonts cannot be fetched, the palette raster makes the sheet (no failed download)", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  // the font FILES (in a production build the `?url` imports are plain strings; in this dev server they are modules, left alone)
  await page.route(/\.ttf$/, (route) => route.abort());
  const { buf, render } = await printSheet(page, "important-questions");
  console.log(`[pdf-text] FALLBACK (fonts blocked): ${JSON.stringify(render).slice(0, 200)}`);
  expect(render.mode).toBe("raster");
  expect(render.reason).toMatch(/^text_path_error/);
  const { pages, jpegs } = readPdf(buf);
  expect(jpegs.filter((j) => j.width >= 1000)).toHaveLength(pages);
  await page.unroute(/\.ttf$/);
  // and the host was left as it was found: the next sheet is text again
  expect((await printSheet(page, "important-questions")).render.mode).toBe("text");
});

test("CBSE maths symbols Inter lacks are real text (per-glyph fallback faces); a Hindi line is an image, never tofu", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  const { buf, render } = await printSheet(page, "symbols-hindi");
  const st = render.stats ?? {};
  console.log(`[pdf-text] symbols + Hindi: ${buf.length} B, faces ${JSON.stringify(st.faces)}, islands ${JSON.stringify(st.reasons)} ${JSON.stringify(st.unfit)}`);
  expect(render.mode).toBe("text");
  expect(st.faces).toEqual(expect.arrayContaining(["LTMath-400", "LTSymbols-400"]));
  const all = (await readPdfText(buf)).pages.map((p) => p.text.join(" ")).join("\n");
  // every symbol line is searchable text (and the soft hyphen in "photo\u00adsynthesis" is gone, not an image)
  for (const s of MUST_READ["symbols-hindi"]) expect(all.replace(/\s+/g, "")).toContain(s.replace(/\s+/g, ""));
  // the Hindi line: one image line (no PDF font has Devanagari), drawn from the browser's own rendering - never as text in a font
  // without those glyphs (that would be tofu boxes or nothing)
  expect(Object.keys(st.reasons as Record<string, number>).filter((k) => k.startsWith("glyph-missing:"))).toEqual(["glyph-missing:U+092A"]);
  expect(st.unfitLines).toBe(1);
  expect(all).not.toMatch(/[\u0900-\u097f]/);
  expect(all).not.toContain("\ufffd");
});

test("symbol groups separated by a space: both groups and the words after them print (a fallback run never swallows a space)", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  const { buf, render } = await printSheet(page, "symbol-groups");
  const st = render.stats ?? {};
  console.log(`[pdf-text] symbol groups: ${buf.length} B, mode ${render.mode}, islands ${JSON.stringify(st.reasons)} ${JSON.stringify(st.unfit)}`);
  expect(render.mode).toBe("text");
  const pages = (await readPdfText(buf)).pages;
  const all = pages.map((p) => p.text.join(" ")).join("\n");
  const squeezed = all.replace(/\s+/g, "");
  expect(squeezed).toContain("Proof∴∵∴∵∴∵∴∵∴∵∴∵∴∵∴∵done");
  expect(squeezed).toContain("Dots⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯end");
  // and the two groups are two separate runs on the page (the space between them is a gap, not a lost glyph)
  expect(all.split("∴∵∴∵∴∵∴∵").length - 1).toBeGreaterThanOrEqual(2);
  expect(all.split("⋯⋯⋯⋯⋯⋯⋯⋯").length - 1).toBeGreaterThanOrEqual(2);
});

test("a STALLED font download never hangs the PDF: the raster makes it within the stall bound", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  // hold every font-file request without answering (a stalled connection, not an error)
  const held: Array<{ abort: () => Promise<void> }> = [];
  await page.route(/\.ttf$/, (route) => {
    held.push(route);
  });
  const t0 = Date.now();
  const { buf, render, result } = await printSheet(page, "answer-checker-single");
  const ms = Date.now() - t0;
  expectCleanProgress(result.progress ?? [], "stalled fonts");
  console.log(`[pdf-text] STALLED fonts: ${ms} ms, ${JSON.stringify(render).slice(0, 200)}, ${held.length} requests held`);
  expect(held.length).toBeGreaterThan(0);
  expect(render.mode).toBe("raster");
  expect(render.reason).toMatch(/pdf_font_stalled_8000ms/);
  expect(ms, "downloaded within the 8 s stall bound + the raster's own time").toBeLessThan(25_000);
  const { pages, jpegs } = readPdf(buf);
  expect(jpegs.filter((j) => j.width >= 1000)).toHaveLength(pages);
  await page.unroute(/\.ttf$/);
  for (const r of held) await r.abort().catch(() => undefined);
});

test("switch: built with VITE_PDF_TEXT_DISABLED=1, every graded sheet is the PDF-LIGHT-1 raster", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  for (const name of ["answer-checker-single", "full-mock"]) {
    const { buf, render, result } = await printSheet(page, name, null, "text-off");
    expect(render.mode).toBe("raster");
    const { pages } = readPdf(buf);
    expect(result.encodings, `${name}: palette pages`).toEqual(Array.from({ length: pages }, () => "indexed"));
  }
});
