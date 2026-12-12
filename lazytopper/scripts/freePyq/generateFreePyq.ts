/**
 * generateFreePyq - regenerates the free chapterwise PYQ PDFs in lazytopper/public/free/pyq/ (FREE-PYQ-1).
 *
 *   cd lazytopper && pnpm exec tsx scripts/freePyq/generateFreePyq.ts [slug ...]
 *
 * Vite dev server + headless Chrome render the paid files' own components (PrintCover, WorksheetPrintDoc) for the chapter and
 * Chrome prints them as TEXT (page.pdf): a fraction of the size of the paid pipeline's page images, sharp at any zoom, and
 * readable by search engines. Cover + body are merged with pdf-lib. Set CHROME_PATH or the "chrome" channel is used.
 * WM-FREE-1 (owner, 12 Dec 2026): the body pages carry WorksheetPrintDoc's own light watermark; the cover gets the same mark from
 * scripts/lib/stampFreeWatermark.ts, and the file carries the "lt-watermark=1" marker (public PDFs guard test).
 * Re-run, and commit the PDFs, when the ranking (src/lib/packs/freePyqRank.json), the bank rows or the PDF layout change.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { chromium } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { markPagesWatermarked, saveWatermarked, stampFreeWatermark } from "../lib/stampFreeWatermark";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

async function main(): Promise<void> {
  const only = process.argv.slice(2).filter((a) => a !== "--");
  const server = await createServer({ root, server: { port: 0, host: "127.0.0.1" }, logLevel: "warn" });
  await server.listen();
  const addr = server.httpServer?.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.error("[page error]", e.message));
    await page.goto(`http://127.0.0.1:${port}/scripts/freePyq/gen.html`);
    await page.waitForFunction(() => Array.isArray(window.__freePyqSlugs) && typeof window.__mountFreePyq === "function", null, { timeout: 120000 });
    const slugs: string[] = await page.evaluate(() => window.__freePyqSlugs ?? []);
    const todo = only.length ? slugs.filter((s) => only.includes(s)) : slugs;
    const nowIso = new Date().toISOString();
    for (const slug of todo) {
      const title: string = await page.evaluate((s) => window.__freePyqTitle!(s), slug);
      // the cover: one full-bleed A4 page (PrintCover is 794 px = A4 width at 96 dpi)
      await page.setViewportSize({ width: 794, height: 1123 });
      await page.evaluate(([s, n]) => window.__mountFreePyq!(s, "cover", n), [slug, nowIso] as const);
      const cover = await page.pdf({ width: "210mm", height: "297mm", margin: { top: "0", right: "0", bottom: "0", left: "0" }, printBackground: true, pageRanges: "1" });
      // the body: questions, then the worked solutions, as text; header + footer drawn by Chrome on every page
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.evaluate(([s, n]) => window.__mountFreePyq!(s, "body", n), [slug, nowIso] as const);
      const small = 'style="font-family: Arial, sans-serif; font-size: 7.5px; color: #5b6b82; width: 100%; padding: 0 10mm; display: flex; justify-content: space-between;"';
      const body = await page.pdf({
        format: "A4",
        printBackground: true,
        scale: 0.94,
        margin: { top: "14mm", right: "10mm", bottom: "16mm", left: "10mm" },
        displayHeaderFooter: true,
        headerTemplate: `<div ${small}><span>LazyTopper \u00b7 Class 10 \u00b7 ${esc(title)}</span><span>Free PDF \u00b7 lazytopper.com</span></div>`,
        footerTemplate: `<div ${small}><span>Get your written answers marked like a CBSE examiner: lazytopper.com/check-improve</span><span>Made by an IITian (IIT Kanpur) \u00b7 page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
      });
      const out = await PDFDocument.create();
      const coverPages = (await PDFDocument.load(cover)).getPageCount();
      for (const buf of [cover, body]) {
        const src = await PDFDocument.load(buf);
        for (const pg of await out.copyPages(src, src.getPageIndices())) out.addPage(pg);
      }
      out.setTitle(`${title} - CBSE Class 10 previous year questions with solutions | LazyTopper`);
      out.setAuthor("LazyTopper");
      out.setSubject("CBSE Class 10 board previous year questions with step-marked worked solutions");
      // WM-FREE-1: body pages were drawn with WorksheetPrintDoc's watermark; stamp the cover; set the marker
      markPagesWatermarked(out, out.getPageIndices().slice(coverPages));
      await stampFreeWatermark(out);
      const href: string = await page.evaluate((s) => window.__freePyqHref!(s), slug);
      const dest = path.join(root, "public", href.slice(1));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, await saveWatermarked(out));
      console.log(`${path.basename(dest)}  ${out.getPageCount()} pages  ${fs.statSync(dest).size} bytes`);
    }
  } finally {
    await browser.close();
    await server.close();
  }
}

const esc = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

declare global {
  interface Window {
    __freePyqSlugs?: string[];
    __freePyqHref?: (slug: string) => string;
    __freePyqTitle?: (slug: string) => Promise<string>;
    __mountFreePyq?: (slug: string, part: "cover" | "body", nowIso: string) => Promise<void>;
  }
}
