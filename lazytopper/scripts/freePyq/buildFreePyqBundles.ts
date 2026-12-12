/**
 * buildFreePyqBundles - joins the free chapter PYQ PDFs into one file per subject (FREE-PYQ-2, owner ruling 2 Dec 2026 19:01 IST):
 * "All Maths PYQs" and "All Science PYQs", downloaded from /free-study-material-class-10 after a FREE sign-in (the chapter files
 * stay open to everyone).
 *
 *   cd lazytopper && pnpm exec tsx scripts/freePyq/buildFreePyqBundles.ts
 *
 * Run AFTER generateFreePyq.ts. Reads the chapter list from src/lib/packs/freePyqRank.json (app code is not imported: it pulls in
 * CSS), the chapter titles from each chapter PDF's own title, prints a contents page with Chrome (TEXT, like the chapter files) and
 * appends every chapter PDF unchanged. WM-FREE-1: the chapter pages keep their watermark (their page markers travel with them); the
 * contents page is stamped by scripts/lib/stampFreeWatermark.ts and the file gets the "lt-watermark=1" marker. Set CHROME_PATH or the "chrome" channel is used.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { saveWatermarked, stampFreeWatermark } from "../lib/stampFreeWatermark";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rank = JSON.parse(fs.readFileSync(path.join(root, "src/lib/packs/freePyqRank.json"), "utf8")) as Record<string, { years: number[] }[]>;
const MATHS_COUNT = 13; // PACK_CHAPTER_SLUGS order: 13 Maths chapters, then Science
const chapterFile = (slug: string) => path.join(root, "public/free/pyq", `lazytopper-class-10-${slug}-pyqs.pdf`);
export const bundleFile = (subject: "maths" | "science") => path.join(root, "public/free/pyq", `lazytopper-class-10-${subject}-all-chapters-pyqs.pdf`);

const esc = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

interface Part {
  slug: string;
  title: string;
  questions: number;
  pages: number;
  doc: PDFDocument;
}

/** The board years the files cover: FREE_PYQ_YEARS in src/lib/packs/freePyq.ts (read as text: app code pulls in CSS). */
function yearsSpan(): string {
  const src = fs.readFileSync(path.join(root, "src/lib/packs/freePyq.ts"), "utf8");
  const m = src.match(/FREE_PYQ_YEARS = "([^"]+)"/);
  if (!m) throw new Error("FREE_PYQ_YEARS not found in freePyq.ts");
  return m[1];
}

function contentsHtml(subject: string, parts: Part[], logo: string): string {
  let page = 2; // page 1 is this contents page
  const rows = parts
    .map((p) => {
      const r = `<tr><td>${esc(p.title)}</td><td class="n">${p.questions}</td><td class="n">${page}</td></tr>`;
      page += p.pages;
      return r;
    })
    .join("");
  const total = parts.reduce((n, p) => n + p.questions, 0);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 0; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #0f1b2d; }
    .top { background: #13233f; color: #fff; padding: 22mm 18mm 14mm; }
    .logo { display: inline-block; background: #fff; border-radius: 8px; padding: 6px 10px; }
    .logo img { height: 30px; display: block; }
    .eyebrow { color: #6ee7a8; letter-spacing: .08em; font-size: 11px; font-weight: 700; margin-top: 14mm; text-transform: uppercase; }
    h1 { font-size: 30px; margin: 6px 0 8px; }
    .sub { font-size: 13.5px; line-height: 1.5; color: #dbe4f0; }
    .body { padding: 10mm 18mm 0; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { text-align: left; font-size: 11px; color: #5b6b82; text-transform: uppercase; letter-spacing: .05em; border-bottom: 2px solid #13233f; padding: 6px 4px; }
    td { padding: 7px 4px; border-bottom: 1px solid #e3e8ef; }
    .n { text-align: right; width: 70px; }
    th.n { text-align: right; }
    .how { margin-top: 8mm; font-size: 12px; line-height: 1.55; background: #f3f6fa; border-left: 4px solid #22a565; padding: 10px 12px; }
    .foot { position: fixed; bottom: 10mm; left: 18mm; right: 18mm; font-size: 10px; color: #5b6b82; display: flex; justify-content: space-between; }
  </style></head><body>
    <div class="top">
      <span class="logo"><img src="${logo}" alt="LazyTopper"></span>
      <div class="eyebrow">CBSE Class 10 · ${esc(subject)} · Free PDF</div>
      <h1>All ${esc(subject)} PYQs, chapter by chapter</h1>
      <div class="sub">${total} real CBSE board questions from the ${yearsSpan()} board papers, in ${parts.length} chapters, each followed by its worked solution with CBSE step marks. Only questions on the 2026-27 syllabus are included.</div>
    </div>
    <div class="body">
      <table><thead><tr><th>Chapter</th><th class="n">Questions</th><th class="n">Page</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="how"><b>How to use:</b> attempt a chapter's questions on paper first, then check each worked solution and its step marks.
      To get your own written answer marked the way a CBSE examiner marks, upload a photo to the Answer Checker at lazytopper.com/check-improve.</div>
    </div>
    <div class="foot"><span>lazytopper.com · Made by an IITian (IIT Kanpur)</span><span>Not affiliated with CBSE</span></div>
  </body></html>`;
}

async function main(): Promise<void> {
  const slugs = Object.keys(rank);
  const logoPath = path.join(root, "public/brand/lazytopper-wordmark.png");
  const logo = `data:image/png;base64,${fs.readFileSync(logoPath).toString("base64")}`;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  try {
    const page = await browser.newPage();
    for (const subject of ["maths", "science"] as const) {
      const mine = slugs.filter((_, i) => (subject === "maths" ? i < MATHS_COUNT : i >= MATHS_COUNT));
      const parts: Part[] = [];
      for (const slug of mine) {
        if (!rank[slug]?.length) continue;
        const doc = await PDFDocument.load(fs.readFileSync(chapterFile(slug)));
        const title = (doc.getTitle() ?? slug).split(" - CBSE")[0].split(" · Board PYQs")[0];
        parts.push({ slug, title, questions: rank[slug].length, pages: doc.getPageCount(), doc });
      }
      const label = subject === "maths" ? "Maths" : "Science";
      await page.setContent(contentsHtml(label, parts, logo), { waitUntil: "load" });
      const cover = await PDFDocument.load(await page.pdf({ format: "A4", printBackground: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } }));
      const out = await PDFDocument.create();
      for (const pg of await out.copyPages(cover, [0])) out.addPage(pg);
      for (const p of parts) for (const pg of await out.copyPages(p.doc, p.doc.getPageIndices())) out.addPage(pg);
      out.setTitle(`All ${label} PYQs - CBSE Class 10 previous year questions with solutions, chapter-wise | LazyTopper`);
      out.setAuthor("LazyTopper");
      out.setSubject(`CBSE Class 10 ${label} board previous year questions, chapter-wise, with step-marked worked solutions`);
      await stampFreeWatermark(out); // only the unmarked contents page is drawn on
      const dest = bundleFile(subject);
      fs.writeFileSync(dest, await saveWatermarked(out));
      console.log(`${path.basename(dest)}  ${out.getPageCount()} pages  ${fs.statSync(dest).size} bytes`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
