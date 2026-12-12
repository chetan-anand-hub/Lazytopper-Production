/**
 * generatePackSamples - regenerates the free sample PDFs in lazytopper/public/samples/ (PACK-SAMPLE-1).
 *
 *   cd lazytopper && pnpm run gen:pack-samples            # all samples
 *   cd lazytopper && pnpm run gen:pack-samples -- lazytopper-sample-cbq-maths   # one
 *   cd lazytopper && pnpm run gen:pack-samples -- --mini [id ...]   # SAMPLE-MINI-1: the 6-7 page mini samples -> public/samples/mini/
 *
 * HOW: the paid PDFs are made in the browser (React -> html2canvas -> jsPDF), so the samples are made by the same code in a
 * headless Chrome. This script starts the Vite dev server, opens scripts/samples/gen.html (dev only, never built), and for each
 * entry of PACK_SAMPLES calls window.__genSample(id), which runs buildPackFiles' own file builders and exportWorksheetPdf with
 * the `sample` option (page 1 only, "Sample" marking, the price line). The download is saved to public/samples/<id>.pdf.
 *
 * Chrome: set CHROME_PATH, otherwise the system "chrome" channel is used. Re-run it, and commit the PDFs, whenever the bank, the
 * PDF layout or a pack price changes (the price is printed on the page; packSamples.test.ts compares the page text to the catalogue).
 * WM-FREE-1 (owner, 12 Dec 2026): every sample carries the light watermark. Body pages get it from WorksheetPrintDoc (the exporter
 * draws it); the mini sample's cover and last page are stamped by scripts/lib/stampFreeWatermark.ts; every file gets the
 * "lt-watermark=1" marker (public PDFs guard test).
 * Anti-fabrication: the page is a real question page from the real bank; nothing is typed into it by this script.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { chromium, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { loadForStamp, markPagesWatermarked, saveWatermarked, stampFreeWatermark } from "../lib/stampFreeWatermark";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "public", "samples");

async function main(): Promise<void> {
  const args = process.argv.slice(2).filter((a) => a !== "--");
  const miniMode = args.includes("--mini");
  const only = args.filter((a) => a !== "--mini");
  fs.mkdirSync(outDir, { recursive: true });
  const server = await createServer({ root, server: { port: 0, host: "127.0.0.1" }, logLevel: "warn" });
  await server.listen();
  const addr = server.httpServer?.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  try {
    const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.error("[page error]", e.message));
    await page.goto(`http://127.0.0.1:${port}/scripts/samples/gen.html`);
    await page.waitForFunction(() => Array.isArray(window.__sampleIds) && typeof window.__genSample === "function", null, { timeout: 120000 });
    if (miniMode) {
      await generateMini(page, context, only);
      return;
    }
    const ids: string[] = await page.evaluate(() => window.__sampleIds ?? []);
    const todo = only.length ? ids.filter((id) => only.includes(id)) : ids;
    for (const id of todo) {
      const [download] = await Promise.all([
        page.waitForEvent("download", { timeout: 180000 }),
        page.evaluate((i) => window.__genSample?.(i), id),
      ]);
      const dest = path.join(outDir, `${id}.pdf`);
      await download.saveAs(dest);
      // WM-FREE-1: the page was drawn with WorksheetPrintDoc's watermark; record it (marker only, the page is not redrawn)
      const doc = await loadForStamp(fs.readFileSync(dest));
      markPagesWatermarked(doc, doc.getPageIndices());
      await stampFreeWatermark(doc);
      fs.writeFileSync(dest, await saveWatermarked(doc, { plain: true }));
      console.log(`${id}.pdf  ${fs.statSync(dest).size} bytes`);
    }
  } finally {
    await browser.close();
    await server.close();
  }
}

/**
 * SAMPLE-MINI-1 - each mini sample: the browser saves its pieces (questions with the cover, then answers) through the paid pipeline;
 * this script adds the last page (rendered here from facts the browser reads off the catalogue: names, prices, the pack's rows -
 * nothing typed) and merges them into public/samples/mini/<id>.pdf.
 */
async function generateMini(page: Page, context: Awaited<ReturnType<Awaited<ReturnType<typeof chromium.launch>>["newContext"]>>, only: string[]): Promise<void> {
  const dir = path.join(outDir, "mini");
  const tmp = fs.mkdtempSync(path.join(fs.mkdtempSync(path.join(root, "node_modules", ".mini-")), "p-"));
  fs.mkdirSync(dir, { recursive: true });
  const ids: string[] = await page.evaluate(() => window.__miniIds ?? []);
  const todo = only.length ? ids.filter((id) => only.includes(id)) : ids;
  const nowIso = new Date().toISOString();
  for (const id of todo) {
    const saved = new Map<string, string>();
    const onDownload = async (d: import("@playwright/test").Download): Promise<void> => {
      const dest = path.join(tmp, d.suggestedFilename());
      await d.saveAs(dest);
      saved.set(d.suggestedFilename(), dest);
    };
    page.on("download", onDownload);
    const names: string[] = await page.evaluate(([i, n]) => window.__genMini!(i, n), [id, nowIso] as const);
    const deadline = Date.now() + 60000;
    while (names.some((n) => !saved.has(n)) && Date.now() < deadline) await new Promise((r) => setTimeout(r, 200));
    page.off("download", onDownload);
    const missing = names.filter((n) => !saved.has(n));
    if (missing.length) throw new Error(`${id}: pieces not saved: ${missing.join(", ")}`);
    const closing = await page.evaluate((i) => window.__miniClosing!(i), id);
    const hasCover: boolean = await page.evaluate((i) => window.__miniHasCover!(i), id);
    const closingPage = await context.newPage();
    await closingPage.setContent(closingHtml(closing), { waitUntil: "load" });
    const closingPdf = await closingPage.pdf({ format: "A4", printBackground: true, margin: { top: "0", bottom: "0", left: "0", right: "0" } });
    await closingPage.close();
    const out = await PDFDocument.create();
    const pieces = names.map((n) => fs.readFileSync(saved.get(n)!));
    for (const buf of [...pieces, closingPdf]) {
      const src = await PDFDocument.load(buf);
      for (const pg of await out.copyPages(src, src.getPageIndices())) out.addPage(pg);
    }
    // WM-FREE-1: the exporter's body pages carry the watermark; the cover (first page, when the pack has one) and the last page do not
    const total = out.getPageCount();
    markPagesWatermarked(out, out.getPageIndices().filter((i) => i !== total - 1 && !(hasCover && i === 0)));
    await stampFreeWatermark(out);
    out.setTitle("LazyTopper free sample");
    out.setAuthor("LazyTopper");
    out.setSubject(closing.meta);
    const dest = path.join(dir, `${id}.pdf`);
    fs.writeFileSync(dest, await saveWatermarked(out));
    console.log(`mini/${id}.pdf  ${out.getPageCount()} pages  ${fs.statSync(dest).size} bytes`);
  }
  fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
}

const esc = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function closingHtml(c: { headline: string; packName: string; price: string; rows: Array<{ label: string; value: string }>; bonus: string | null; subjectWord: string; buyPath: string }): string {
  const logo = fs.readFileSync(path.join(root, "public", "logo-square.png")).toString("base64");
  const rows = c.rows.map((r) => `<tr><td>${esc(r.label)}</td><td class="v">${esc(r.value)}</td></tr>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @page { size: A4; margin: 0; } * { box-sizing: border-box; }
  body { margin: 0; font-family: Inter, "DejaVu Sans", Arial, sans-serif; color: #15233a; }
  .pg { width: 210mm; height: 297mm; padding: 16mm 15mm 14mm; position: relative; }
  .bar { position: absolute; top: 0; left: 0; right: 0; height: 1.6mm; background: #2bb673; }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .brand { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 17pt; }
  .brand img { width: 34px; height: 34px; }
  .pill { background: #2bb673; color: #fff; font-weight: 700; font-size: 9pt; border-radius: 10px; padding: 3px 10px; }
  h1 { font-family: Fraunces, Georgia, serif; font-size: 27pt; margin: 18mm 0 4px; }
  .lede { font-size: 12pt; margin: 0 0 10mm; color: #3a4a63; }
  .card { border-radius: 10px; padding: 12px 15px; margin-bottom: 9mm; }
  .check { background: #15233a; color: #fff; }
  .check h2 { color: #fff; } .check a { color: #7fe0ad; }
  h2 { font-size: 14.5pt; margin: 0 0 6px; }
  .card p { margin: 4px 0; font-size: 11pt; line-height: 1.45; }
  .full { border: 2px solid #15233a; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0 4px; font-size: 10.5pt; }
  td { border-bottom: 1px solid #dde3ec; padding: 6px 2px; } td.v { text-align: right; font-weight: 700; }
  .bonus { background: #fff8d6; border: 1px solid #e2b800; border-radius: 6px; padding: 6px 9px; font-size: 10.5pt; margin-top: 8px; }
  a { color: #15233a; font-weight: 700; }
  .foot { position: absolute; left: 15mm; right: 15mm; bottom: 12mm; border-top: 1px solid #dde3ec; padding-top: 6px; font-size: 9pt; color: #5b6b82; display: flex; justify-content: space-between; }
  </style></head><body><div class="pg"><div class="bar"></div>
  <div class="top"><div class="brand"><img src="data:image/png;base64,${logo}" alt="">LazyTopper</div><span class="pill">Sample · lazytopper.com</span></div>
  <h1>Liked this sample?</h1>
  <p class="lede">${esc(c.headline)}</p>
  <div class="card check"><h2>Get your answers marked like a CBSE examiner</h2>
  <p>Write your answers to these questions on paper, take a photo and upload it to the LazyTopper Answer Checker. Every step is marked the CBSE way, and you see exactly where marks were cut and why.</p>
  <p><a href="https://www.lazytopper.com/check-improve">lazytopper.com/check-improve</a></p></div>
  <div class="card full"><h2>The full ${esc(c.packName)} · ${esc(c.price)}</h2>
  <table>${rows}</table>
  ${c.bonus ? `<div class="bonus">${esc(c.bonus)}</div>` : ""}
  <p style="margin-top:8px">One-time payment, no renewal. Get it at <a href="https://www.lazytopper.com${c.buyPath}">lazytopper.com${c.buyPath}</a></p></div>
  <div class="foot"><span>Made by an IITian · IIT Kanpur</span><span>${esc(c.subjectWord)} · CBSE Class 10 · Board exam 2027</span><span>lazytopper.com</span></div>
  </div></body></html>`;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

declare global {
  interface Window {
    __genSample?: (id: string) => Promise<string>;
    __sampleIds?: string[];
    __genMini?: (id: string, nowIso: string) => Promise<string[]>;
    __miniIds?: string[];
    __miniHasCover?: (id: string) => Promise<boolean>;
    __miniClosing?: (id: string) => { headline: string; packName: string; price: string; rows: Array<{ label: string; value: string }>; bonus: string | null; subjectWord: string; buyPath: string; meta: string };
  }
}
