/**
 * PDF-LIGHT-1 - the seven surfaces' graded-sheet PDFs, made by the REAL export code in a REAL Chromium (harness:
 * tests/e2e/harness/graded-sheets.html, with the app's own stylesheets loaded). For every surface - Worksheet, Chapter Test,
 * Full Mock, Quick Practice, Answer Checker single + multi, Important Questions:
 *   1. SIZE GUARD: the file stays inside its byte budget (measured on this branch + a small margin), and every body page is a
 *      palette image (pdfIndexedPage.ts), not a JPEG - so a change that silently puts the sheets back on ~450 KB JPEG pages fails;
 *   2. WIDTH (live finding on 790a9730: a reopened Answer Checker paper's sheet printed as a narrow card): with the Answer
 *      Checker page's stylesheet loaded, every page's ink spans the page width and page 1 matches the later pages. A CONTROL
 *      re-adds the old colliding rule and must see the narrow sheet - proof the measurement can fail;
 *   3. LAST PAGE (second live finding: a last page holding only the sheet's closing padding and border line): the sheet is made to
 *      end just past a page break (its own last line, then padding and a border crossing the cut), and the last page must carry
 *      real text; the page count stays the sheet's own. A CONTROL with the fix switched off (`?tail=off`) must produce the
 *      near-empty last page.
 * Runs in the e2e-desktop project only (the export code is viewport-independent).
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";
import type { Plugin, ViteDevServer } from "vite";

import { measurePage, readPdf, type PdfImage } from "./support/pdfFile";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = join(HERE, "..", "..");
const PORT = Number(process.env.PDF_LIGHT_PORT || 4333);
const HARNESS = `http://127.0.0.1:${PORT}/tests/e2e/harness/graded-sheets.html`;

/** worksheetPdfExport.ts SCREEN_GEOMETRY: 1520 raster px over 186 mm; 263 mm of body per page = 2149 raster px (2 per CSS px). */
const SLICE_PX = Math.floor((297 - 15 - 19) * (1520 / (210 - 24)));

/**
 * Byte budgets per surface: the size measured on this branch (PDF-LIGHT-1, Chromium 1248, 9 Dec 2026) + ~10%, rounded up. Before
 * PDF-LIGHT-1 the same sheets were: worksheet 1,775,992 · chapter-test 1,350,571 · full-mock 5,212,885 · quick-practice 1,074,490 ·
 * answer-checker-single 448,866 · answer-checker-multi 1,090,129 · important-questions 328,778 bytes.
 * Raise a budget only with the owner's sign-off and a reason in the PR.
 */
const BUDGET: Record<string, number> = {
  worksheet: 500_000, // measured 454,320
  "chapter-test": 380_000, // measured 344,035
  "full-mock": 1_550_000, // measured 1,408,559
  "quick-practice": 293_000, // measured 265,567
  "answer-checker-single": 132_000, // measured 119,639
  "answer-checker-multi": 301_000, // measured 273,568
  "important-questions": 104_000, // measured 93,940
};
const SURFACES = Object.keys(BUDGET);

/** The rule GRADE-PROGRESS-1's gradeProgress.css used to carry for its own `.lt-gp` panel (the width CONTROL re-adds it). */
const OLD_COLLIDING_CSS = "@media (min-width: 720px) { .lt-gp { max-width: 520px; } } .lt-gp { padding: 12px 14px; border: 1px solid hsl(220, 18%, 88%); }";

let server: ViteDevServer | null = null;

/** `?tail=off` - TEST-ONLY copy of worksheetPdfExport.ts with the last-page fix switched off (the control). Anchor gone -> throw. */
function harnessVariants(): Plugin {
  return {
    name: "pdf-light-variants",
    enforce: "pre",
    transform(code, id) {
      const [file, query = ""] = id.split("?");
      if (!file.endsWith("/src/components/worksheet/worksheetPdfExport.ts") || !query.includes("tail=off")) return null;
      const n = code.split("trimTail: true").length - 1;
      if (n !== 2) throw new Error(`pdf-light harness: expected 2 "trimTail: true" anchors in worksheetPdfExport.ts, found ${n} - update pdf-light.spec.ts`);
      return { code: code.split("trimTail: true").join("trimTail: false"), map: null };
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

type Result = { ok: boolean; file?: string; ms?: number; encodings?: string[]; error?: string };
type Harness = { __gs: { setCss: (css: string | null) => void; pdf: (name: string, variant?: string) => Promise<Result> } };

async function openHarness(page: Page) {
  await page.route(/^https?:\/\//, (route) => (route.request().url().startsWith(`http://127.0.0.1:${PORT}/`) ? route.continue() : route.abort()));
  await page.goto(HARNESS);
  await expect(page.getByTestId("gs-status")).toHaveText("ready", { timeout: 120_000 });
}

/** Print one surface (with `css` on the page) and read the downloaded file back. PDF-TEXT-1: graded sheets are real-text PDFs by
 *  default now; this spec guards the palette RASTER, which stays as the text path's fallback, so it asks for it ("raster"; the
 *  "tail-off" control is a raster too). The text path's own guards are tests/e2e/pdf-text.spec.ts. */
async function printSheet(page: Page, name: string, css: string | null = null, variant = "raster") {
  await page.evaluate((c) => (window as unknown as Harness).__gs.setCss(c), css);
  const download = page.waitForEvent("download", { timeout: 170_000 });
  const result = await page.evaluate(([n, v]) => (window as unknown as Harness).__gs.pdf(n, v), [name, variant] as const);
  expect(result.ok, `${name}: export failed: ${result.error}`).toBe(true);
  const buf = readFileSync((await (await download).path())!);
  const { pages, jpegs } = readPdf(buf);
  const bodies: PdfImage[] = jpegs.filter((j) => j.width >= 1000);
  return { bytes: buf.length, pages, bodies, result };
}

const baseline: Record<string, { pages: number; lastH: number }> = {};

test("every surface: inside its byte budget, palette pages only, ink on every page", async ({ page }) => {
  test.setTimeout(600_000);
  await openHarness(page);
  for (const name of SURFACES) {
    const { bytes, pages, bodies, result } = await printSheet(page, name);
    const m = bodies.map((b) => measurePage(b));
    console.log(`[pdf-light] ${name}: ${bytes} B, ${pages} pages, ${result.ms} ms, pages ${JSON.stringify(result.encodings)}, text rows ${m.map((x) => x.textRows).join(" ")}`);
    expect(bodies).toHaveLength(pages);
    expect(result.encodings, `${name}: every body page a palette image`).toEqual(Array.from({ length: pages }, () => "indexed"));
    expect(bodies.every((b) => b.mime === "image/png"), `${name}: the file's body images are the palette pages`).toBe(true);
    expect(bytes, `${name}: ${bytes} B is over its budget ${BUDGET[name]} B`).toBeLessThanOrEqual(BUDGET[name]);
    for (const [i, x] of m.entries()) expect(x.inkShare, `${name}: page ${i + 1} has ink`).toBeGreaterThan(0.002);
    baseline[name] = { pages, lastH: bodies[bodies.length - 1].height };
  }
});

test("width: with the Answer Checker page's stylesheet loaded, every page fills the width and page 1 matches the rest", async ({ page }) => {
  test.setTimeout(600_000);
  await openHarness(page);
  for (const name of SURFACES) {
    const { bodies } = await printSheet(page, name);
    const m = bodies.map((b) => measurePage(b));
    console.log(`[pdf-light] ${name} ink extent per page: ${m.map((x) => `${x.left.toFixed(2)}-${x.right.toFixed(2)}`).join(" ")}`);
    for (const [i, x] of m.entries()) {
      // a page with a few lines only (a last line or two) need not reach across; every fuller page's rows and boxes do
      if (x.textRows < 100) continue;
      expect(x.right - x.left, `${name}: page ${i + 1} ink spans ${(x.right - x.left).toFixed(2)} of the width`).toBeGreaterThan(0.85);
      // page 1's navy header runs edge to edge (0.00-1.00); the later pages' boxes stop at the sheet padding (~0.04-0.96)
      expect(Math.abs(x.right - m[0].right), `${name}: page ${i + 1} right edge vs page 1`).toBeLessThan(0.06);
    }
  }
});

test("width CONTROL: the old colliding `.lt-gp` rule squeezes the sheet, and the measurement sees it", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  const { bodies } = await printSheet(page, "answer-checker-multi", OLD_COLLIDING_CSS);
  const m = bodies.map((b) => measurePage(b));
  console.log(`[pdf-light] CONTROL (old rule re-added) ink extent: ${m.map((x) => `${x.left.toFixed(2)}-${x.right.toFixed(2)}`).join(" ")}`);
  expect(m[0].right - m[0].left).toBeLessThan(0.8);
});

/** CSS that makes the sheet end just past a page break: its own last line, then padding and a border line crossing the cut. */
function tailCss(lastH: number): string {
  const room = Math.max(0, SLICE_PX - lastH) / 2; // CSS px left on the last page under the last line
  return `.lt-gp { padding-bottom: ${Math.ceil(room + 40)}px; border-bottom: 2px solid #c9d1dc; }`;
}

test("last page: a sheet ending just past a page break never leaves a page of padding (every surface)", async ({ page }) => {
  test.setTimeout(600_000);
  await openHarness(page);
  for (const name of SURFACES) {
    if (!baseline[name]) {
      const b = await printSheet(page, name);
      baseline[name] = { pages: b.pages, lastH: b.bodies[b.bodies.length - 1].height };
    }
    for (const css of [tailCss(baseline[name].lastH), `.lt-gp { padding-bottom: ${Math.ceil(SLICE_PX / 2 + 200)}px; border-bottom: 2px solid #c9d1dc; }`]) {
      const { pages, bodies } = await printSheet(page, name, css);
      const last = measurePage(bodies[bodies.length - 1]);
      console.log(`[pdf-light] ${name} tail (${css.slice(0, 40)}...): ${pages} pages (own ${baseline[name].pages}), last page text rows ${last.textRows}`);
      expect(last.textRows, `${name}: the last page carries text`).toBeGreaterThanOrEqual(10);
      // a short tail is glued to the last line (which may then start a page of its own, with text); a long one is left off
      expect(pages, `${name}: at most the sheet's own pages + the glued last line`).toBeLessThanOrEqual(baseline[name].pages + 1);
      if (css.includes(String(Math.ceil(SLICE_PX / 2 + 200)))) expect(pages, `${name}: a long tail adds no page`).toBe(baseline[name].pages);
    }
  }
});

test("last page: a SHORT closing tail that crosses the cut is glued to the last line (one-page sheets, exact geometry)", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  for (const name of ["answer-checker-single", "important-questions"]) {
    const own = await printSheet(page, name);
    expect(own.pages).toBe(1);
    // push the sheet down and add a 10 px padding + 2 px border so its end crosses the cut by ~6 CSS px: the closing tail under the
    // last ink (the last box's own padding/border + the sheet's) stays under TAIL_GLUE_MAX_CSS, so it is GLUED, not left off
    const room = (SLICE_PX - own.bodies[0].height) / 2;
    const css = `.lt-gp { padding-top: ${Math.floor(room - 6)}px; padding-bottom: 10px; border-bottom: 2px solid #c9d1dc; }`;
    for (const variant of ["raster", "tail-off"]) {
      const { pages, bodies } = await printSheet(page, name, css, variant);
      const last = measurePage(bodies[bodies.length - 1]);
      console.log(`[pdf-light] ${name} short tail${variant === "tail-off" ? " (CONTROL, fix off)" : ""}: ${pages} pages, last page text rows ${last.textRows}`);
      expect(pages, `${name}: the tail crossed the cut`).toBe(2);
      if (variant === "tail-off") expect(last.textRows, `${name}: the control's last page is the bare tail`).toBeLessThan(10);
      else expect(last.textRows, `${name}: the tail travelled with its last block`).toBeGreaterThanOrEqual(10);
    }
  }
});

test("last page CONTROL: without the fix the same sheet ends on a near-empty page", async ({ page }) => {
  test.setTimeout(300_000);
  await openHarness(page);
  const name = "answer-checker-multi";
  const own = await printSheet(page, name);
  const { pages, bodies } = await printSheet(page, name, tailCss(own.bodies[own.bodies.length - 1].height), "tail-off");
  const last = measurePage(bodies[bodies.length - 1]);
  console.log(`[pdf-light] CONTROL (fix off): ${pages} pages (own ${own.pages}), last page text rows ${last.textRows}`);
  expect(pages).toBe(own.pages + 1);
  expect(last.textRows).toBeLessThan(10);
});
