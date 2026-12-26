// src/components/worksheet/worksheetPdfExport.ts
//
// PR-E2a.2 FIX 1 — a real client-side PDF FILE download (Option B), replacing the
// broken window.print() path. No new dependency (html2canvas + jspdf already in
// package.json). The worksheet is rendered (math via MathText/KaTeX) into a
// DETACHED offscreen host, rasterised, paginated across A4, and saved as a file.
//
// CLEAN ISOLATION (the bug E2a.1 hit): html2canvas captures ONLY the offscreen
// host — which contains nothing but <WorksheetPrintDoc> — so the PDF can never
// include the surrounding LazyTopper page. We do NOT rely on print.css visibility
// hiding (which kept the whole app in the printed layout).
//
// Known trade-off (acceptable for a printable worksheet): the math in the PDF is a
// rasterised image, not selectable text. We render at scale 2 and wait for fonts
// so symbols are crisp and B&W-legible. A future server-side text PDF is logged as
// [FU-WORKSHEET-PDF-SERVERSIDE].

import { savePdfDoc } from "../../services/downloadFile";
import { createElement, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { WorksheetPrintDoc } from "./WorksheetPrintDoc";
import { WorksheetGradedPrintDoc } from "./WorksheetGradedPrintDoc";
import { loadKatex } from "../question/MathText";
import type { RenderSolutionFigure } from "./printFigures";
import { planSlices, type Span } from "./worksheetPagination";
import { PDF_EXPORT_FAILED_LINE, type PdfProgressFn } from "./pdfExportStatus";
import { canDeflate, deflate, INDEXED_FORMAT, packIndexedImage, quantizePageAsync, registerIndexedImages } from "./pdfIndexedPage";
import {
  CheckImproveGradedPrintDoc,
  type CheckImproveGradedPrintDocProps,
} from "../checkimprove/CheckImproveGradedPrintDoc";
import { BRAND_MARK_SRC } from "../../config/brandMark";
import { buildPaperQrMatrix, drawPaperQr, PAPER_QR_MM } from "./paperQr";
export { buildPaperQrMatrix, PAPER_QR_MM };
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import type { PrintCoverProps } from "./PrintCover";
import type { BridgePagesData } from "../../lib/packs/packBridge";
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import { preloadC12TrendTagsFor } from "../../lib/testSeriesC12/c12TrendTags";
import {
  measureStamps,
  LICENCE_FIT_RULE,
  newTemplateMarks,
  TEMPLATE_PLACEHOLDER,
  type FooterMarks,
  type TemplateMarks,
  type TemplateOptions,
} from "./pdfTemplateMarks";
export type { TemplateMarks, TemplateOptions };
export const newPackTemplateMarks = (): TemplateMarks => newTemplateMarks(210, 297);

type Doc = import("jspdf").jsPDF;

const HOST_WIDTH = 760; // px content width for the offscreen render

function slug(s: string): string {
  const out = (s || "worksheet")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
  return out || "worksheet";
}

/**
 * FIX D — the unique worksheet CODE (e.g. `WS-M-MIX-04`) as a filename segment, so
 * every worksheet of a topic downloads under a DISTINCT name (slug(title) alone is
 * identical for every worksheet of a topic). The code is already filename-safe
 * (`[A-Za-z0-9-]`); case is preserved so it matches the code printed on the sheet.
 * Returns "" when no code is available so the download falls back to the old name
 * rather than crashing.
 */
function codeToken(code: string | undefined | null): string {
  if (!code) return "";
  const t = String(code).replace(/[^A-Za-z0-9-]+/g, "").replace(/(^-|-$)/g, "");
  return t ? `${t}-` : "";
}

/** FIGURES-ALL-SURFACES-1 PR-2 — html2canvas rasterises whatever is loaded at that instant, so every <img> in the
 *  host (official question / solution figures) must have loaded first. A broken or slow image is given up on after
 *  `timeoutMs` and the PDF is still produced (the figure is then missing, never the whole download). */
export async function waitForImages(host: HTMLElement, timeoutMs = 8000): Promise<void> {
  const pending = Array.from(host.querySelectorAll("img")).filter((img) => !(img.complete && img.naturalWidth > 0));
  if (pending.length === 0) return;
  await Promise.race([
    Promise.all(
      pending.map(
        (img) =>
          new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          }),
      ),
    ),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

/** html2canvas mis-places an inline <svg> that is sized only by CSS (width:100% + auto margins): the solution figures came
 *  out shifted right and cropped. A plain <img> it places correctly (the question figures are <img>s), so every figure <svg>
 *  in the host is swapped for an <img> of its own serialised markup at the size the browser laid it out at. A figure that
 *  cannot be converted is left as it is (never blocks the PDF). */
export async function svgsToImages(host: HTMLElement): Promise<void> {
  // Only the figures: KaTeX draws square roots and vector arrows as inline SVG that relies on its own CSS (absolute
  // position, 100% width), so those are left alone.
  const svgs = Array.from(host.querySelectorAll(".lt-pfig__fig svg"));
  await Promise.all(
    svgs.map(async (svg) => {
      try {
        const r = svg.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return;
        const clone = svg.cloneNode(true) as SVGElement;
        clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        clone.setAttribute("width", String(Math.round(r.width)));
        clone.setAttribute("height", String(Math.round(r.height)));
        const img = new Image();
        img.className = "lt-pfig__svgimg";
        img.alt = svg.getAttribute("aria-label") || "";
        img.width = Math.round(r.width);
        img.height = Math.round(r.height);
        const loaded = new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        });
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
        await loaded;
        if (img.naturalWidth > 0) svg.replaceWith(img);
      } catch {
        /* keep the live <svg> */
      }
    }),
  );
}

/** Units a page cut must not split: a question line, an option, a step, a figure, a heading. Class names are the print
 *  document's own (.lt-wsp__*) plus the shared figure class (.lt-pfig__fig); the graded sheets' units are GRADED_ATOM_SELECTOR
 *  below. A document with none of them is cut exactly as before (every page height).
 *  A heading is glued to the first line after it so it is never stranded at the foot of a page. */
const ATOM_SELECTOR = ".lt-wsp__qtext, .lt-wsp__opts li, .lt-wsp__step, .lt-wsp__final, .lt-wsp__solhead, .lt-wsp__sechead, .lt-wsp__instr, .lt-wsp__titlerow, .lt-wsp__src, .lt-wsp__cta, .lt-pfig__fig";
/** GRADED-SHEET-V2 - the graded sheet's own units (components/results/GradedSheetParts, both graded print docs). Before this the
 *  graded sheets had no text atoms, so a page cut could run through a line of text (the clipped words at the foot of a long Full
 *  Mock sheet's pages). Every unit is one short block: a summary row, a section-table row, a question header, an option, a step
 *  row, a model-answer line, a note. A unit taller than a page still breaks inside it (planSlices' minimum page fill). */
const GRADED_ATOM_SELECTOR =
  ".lt-gp__hero, .lt-gp__secrow, .lt-gp__legend, .lt-gp__qsech, .lt-gp__qhead, .lt-gp__qtext, .lt-gp__opt, .lt-gp__srow, .lt-gp__model .lt-gp__blk, .lt-gp__step, .lt-gp__final, .lt-gp__note, .lt-gp__pendnote, .lt-gp__nosteps, .lt-gp__coach, .lt-gsp__h, .lt-gsp__row, .lt-gsp__note";

export function collectPrintAtoms(host: HTMLElement): Span[] {
  const top0 = host.getBoundingClientRect().top;
  const span = (el: Element): Span => {
    const r = el.getBoundingClientRect();
    return { top: r.top - top0, bottom: r.bottom - top0 };
  };
  const atoms: Span[] = Array.from(host.querySelectorAll(`${ATOM_SELECTOR}, ${GRADED_ATOM_SELECTOR}`)).map(span);
  const glue = (head: Element, nextSel: string, within: Element | null) => {
    const next = within?.querySelector(nextSel);
    if (next) atoms.push({ top: span(head).top, bottom: span(next).bottom });
  };
  host.querySelectorAll(".lt-wsp__solhead").forEach((h) => glue(h, ".lt-wsp__step, .lt-wsp__final, .lt-pfig__fig", h.parentElement));
  host.querySelectorAll(".lt-wsp__qtext").forEach((t) => glue(t, ".lt-pfig__fig", t.parentElement)); // "in the figure…" stays with its figure
  host.querySelectorAll(".lt-wsp__sechead").forEach((h) => glue(h, ".lt-wsp__qtext, .lt-wsp__solhead", h.nextElementSibling));
  // GRADED-SHEET-V2: a question's header never sits alone at a page foot (it keeps the first line of its question with it),
  // and a section heading keeps its first question header.
  host.querySelectorAll(".lt-gp__qhead").forEach((h) => glue(h, ".lt-gp__qtext, .lt-gp__srow, .lt-gp__pendnote", h.parentElement));
  host.querySelectorAll(".lt-gp__qsech").forEach((h) => glue(h, ".lt-gp__qhead", h.parentElement));
  // Review (#2003): a label never sits alone at a page foot - the model-answer label keeps its first line, the diagnosis label
  // and "Marks by section" keep their first row, and a question still waiting for a page keeps its header with its note.
  host.querySelectorAll(".lt-gp__model > .lt-gp__blk").forEach((h) => glue(h, ".lt-gp__step, .lt-gp__final", h.parentElement));
  host.querySelectorAll(".lt-gp__diag > .lt-gp__blk").forEach((h) => glue(h, ".lt-gp__srow", h.parentElement));
  host.querySelectorAll(".lt-gp__seclbl").forEach((h) => glue(h, "tbody .lt-gp__secrow", h.parentElement));
  host.querySelectorAll(".lt-gp__q--pending > .lt-gp__qhead").forEach((h) => glue(h, ".lt-gp__pendnote", h.parentElement));
  // A shaded box (model answer, question box) never leaves an empty sliver of its padding alone on a page: its top padding
  // stays with its first line and its bottom padding with its last.
  host.querySelectorAll(".lt-gp__model, .lt-gp__qbox").forEach((box) => {
    const first = box.firstElementChild;
    const opts = box.querySelectorAll(".lt-gp__opt");
    const last = opts.length > 0 ? opts[opts.length - 1] : box.lastElementChild;
    if (first) atoms.push({ top: span(box).top, bottom: span(first).bottom });
    if (last) atoms.push({ top: span(last).top, bottom: span(box).bottom });
  });
  return atoms;
}

/**
 * PDF-LIGHT-1 (live finding, reopened Answer Checker paper: a last page holding nothing but the sheet's closing padding and border).
 * Where a sheet's INK ends, in CSS px from the host's top: the lowest bottom of any text, or of any element with no element
 * children (an image, a rule, a chip). A container's own padding or border below its last child is not ink. `lastTop` is the top
 * of that lowest piece (the line the sheet's tail is glued to). Null when nothing could be measured.
 */
/** PDF-LIGHT-1 - the longest tail (CSS px of padding / border under the last ink) that is kept with the last line. */
export const TAIL_GLUE_MAX_CSS = 48;

export function measureInkEnd(host: HTMLElement, notInk?: string): { end: number; lastTop: number } | null {
  const top0 = host.getBoundingClientRect().top;
  let end = -1;
  let lastTop = 0;
  const take = (r: { top: number; bottom: number; width: number; height: number }) => {
    if (!(r.width > 0 && r.height > 0)) return;
    if (r.bottom - top0 > end) {
      end = r.bottom - top0;
      lastTop = r.top - top0;
    }
  };
  host.querySelectorAll("*").forEach((el) => {
    if (el.tagName === "STYLE" || el.tagName === "SCRIPT" || el.childElementCount > 0) return;
    if (notInk && el.closest(notInk)) return; // CHEM-PAPERS-1: e.g. writing lines, which are not content
    take(el.getBoundingClientRect());
  });
  if (typeof document.createRange === "function") {
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent || !n.textContent.trim() || n.parentElement?.tagName === "STYLE") continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      if (typeof range.getBoundingClientRect === "function") take(range.getBoundingClientRect());
    }
  }
  return end > 0 ? { end, lastTop } : null;
}

async function waitForRenderReady(): Promise<void> {
  // Fonts (Inter / Fraunces / KaTeX) must be loaded so symbols rasterise crisply.
  try {
    const fonts = (document as Document & { fonts?: { ready?: Promise<unknown>; load?: (spec: string) => Promise<unknown> } }).fonts;
    const loadable = fonts as { load?: (spec: string) => Promise<unknown> } | undefined;
    // Ask for the faces the print docs use: `fonts.ready` alone only waits for faces already requested.
    if (loadable?.load) await Promise.all([loadable.load('600 28px "Fraunces"'), loadable.load('400 16px "Inter"')].map((p) => p.catch(() => undefined)));
    if (fonts?.ready) await fonts.ready;
  } catch {
    /* fonts API unavailable — proceed */
  }
  // Two rAFs + a short delay to ensure KaTeX spans have laid out and painted.
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(resolve, 120)));
  });
}

/** What a caller may ask of the PDF (PACKS contract section 5). Existing callers pass nothing. */
export interface WorksheetPdfOptions {
  /** The buyer: printed in every page footer and on the cover. WM-LIGHT-1 (owner, 12 Dec 2026): the light watermark is drawn on a licensed copy too. */
  licensee?: { name: string; email: string; orderId: string };
  /** A navy cover page, page 1 of the file. */
  cover?: Pick<PrintCoverProps, "kicker" | "title" | "subtitle" | "stats" | "headline" | "types">;
  /** PACK-TERMS-1: when the pack was paid (ms); the cover prints the matching re-download date (absent: 31 May 2027). */
  paidAtMs?: number;
  /** Overrides the default saved file name. */
  filename?: string;
  /**
   * PACK-SAMPLE-1 - a FREE SAMPLE page: only the first body page of the document (no cover, no buyer line, the tiled watermark
   * stays), marked "Sample - lazytopper.com", with `line` printed as the last line of the page (it carries the pack's price,
   * so it is drawn as an image: the rupee sign is not in the PDF font). Used only by the sample generator script.
   */
  sample?: {
    line: string;
    meta?: string;
    /**
     * SAMPLE-MINI-1 (owner ruling 2 Dec 2026) - a several-page "mini pack" sample: the pack's own cover and EVERY body page (not page 1
     * only), each body page still marked "Sample" with the price line. Still no buyer, no bridge pages, no paper code or QR. Honoured
     * by the single-paper exporter only (exportWorksheetPdf). Absent/false: the one-page sample exactly as before.
     */
    full?: boolean;
  };
  /**
   * BRIDGE-PDF-1 - pages 2 and 3 of a PURCHASED pack file ("Get this paper marked like a CBSE examiner" + the sample scorecard),
   * placed right after the cover. Only with a cover and never on a sample. buildPackFiles passes it only on the buyer's download.
   */
  bridge?: BridgePagesData;
  /**
   * SERVER-PDF-1 - render the TEMPLATE of a pack file: the buyer's licence line, the re-download date, the edition and the
   * "Generated" date are left blank (kept in place) and their position and text style are written to `template.marks`. Only
   * scripts/packTemplates passes it, together with a placeholder `licensee` (so the paid-pack layout is used). Absent -> unchanged.
   */
  template?: TemplateOptions;
}

interface CoreOptions extends WorksheetPdfOptions {
  /** Printed on the cover as "Edition <date>": the sheet's own date, so the export never reads the clock. */
  edition?: string;
  /** Right-hand text of the running header drawn on every page after the first body page. */
  runningHeader?: string;
  /** GRADE-ROUTE-2 - the paper's own code (WS-/CT-/FM-): written into the PDF's Title/Subject/Keywords. */
  paperCode?: string;
  /** GRADE-ROUTE-2 - print a small QR of `paperCode` (code only) in every page footer. Questions sheets only. */
  paperQr?: boolean;
  /** PDF-FEEDBACK-1 - called with (0, pages) once the body page count is known, then (k, pages) after body page k is in the file. */
  onProgress?: PdfProgressFn;
  /**
   * PDF-LIGHT-1 - store each body page as a lossless palette image (pdfIndexedPage.ts) where it suits one, else the JPEG as ever;
   * the file's streams are Flate-compressed. Graded sheets only (exportGradedWorksheetPdf / exportGradedCheckImprovePdf); never a
   * sample or a template. Absent: byte-for-byte the old encoding.
   */
  lightPages?: boolean;
  /**
   * PDF-LIGHT-1 - a graded sheet never ends on a page with no ink: the sheet's closing padding/border is glued to its last line,
   * and (safety net) a trailing page that starts below the last ink is not emitted. Graded sheets only.
   */
  trimTail?: boolean;
  /**
   * CHEM-PAPERS-1 - a question paper never ends on a page that holds only the last question's writing lines (the near-blank last
   * page of a Chemistry full paper): the PDF-LIGHT-1 safety net runs with the ruled lines (.lt-wsp__rule) and the tiled watermark (.lt-wsp__wm) not counted as ink, so a
   * trailing page that starts below the last text or figure is not emitted. Class 12 Chemistry papers only; absent -> as before.
   */
  dropRulesOnlyTail?: boolean;
  /**
   * PDF-TEXT-1 - draw the body as real text and vector shapes (pdfTextSheet.ts), falling back to the raster for a sheet the text path
   * declines or fails at. Graded sheets only; never with a cover, bridge pages, a sample, a template or a licensee.
   */
  textPages?: boolean;
  /**
   * C12-TS-RUNNER-1 - draw each stacked KaTeX formula (matrix, determinant, tall bracket) as an image the browser made of it
   * (katexPrintImages.ts) before the capture: html2canvas breaks them. Class 12 papers only; absent -> byte-for-byte as before.
   */
  mathImages?: boolean;
  /**
   * MISTAKE-NOTEBOOK-PDF-1 - hand the finished file to the caller (a Blob) instead of jsPDF's own save, so the caller's download
   * helper can fall back on iOS Safari / in-app WebViews. Absent -> the shared download helper (savePdfDoc).
   */
  deliver?: (blob: Blob, filename: string) => void | Promise<void>;
}

/** Saves the finished document: the caller's `deliver` when given, else the ONE download helper (DOWNLOAD-ROBUST-1,
 *  services/downloadFile.ts - jsPDF's own save only where a Blob cannot be offered). */
async function finishPdf(pdf: Doc, filename: string, opts: CoreOptions): Promise<void> {
  if (opts.deliver) await opts.deliver(pdf.output("blob") as Blob, filename);
  else savePdfDoc(pdf, filename);
}

/**
 * PDF-LIGHT-1 kill switch: off puts every graded sheet back on the old encoding (one JPEG per page at quality 0.95, streams not
 * compressed): build with VITE_PDF_LIGHT_DISABLED=1.
 */
export function isPdfLightOn(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_PDF_LIGHT_DISABLED;
    return !/^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return true;
  }
}

/** PDF-LIGHT-1 - what became of each body page (measurement / tests): "indexed", or the reason it stayed a JPEG. */
export type PageEncoding = "indexed" | "jpeg" | "too_many_colours" | "palette_too_far" | "no_deflate" | "text";

/**
 * PDF-LIGHT-1 - one body page as a palette image (bytes for addImage with INDEXED_FORMAT), or why it stays a JPEG. The pixels are
 * read from the white-backed slice canvas before it is released.
 */
async function indexedPageBytes(slice: HTMLCanvasElement, what: string): Promise<Uint8Array | Exclude<PageEncoding, "indexed" | "jpeg">> {
  if (!canDeflate()) return "no_deflate";
  const ctx = slice.getContext("2d");
  if (!ctx || typeof ctx.getImageData !== "function") return "no_deflate";
  const px = ctx.getImageData(0, 0, slice.width, slice.height).data;
  // the slice was painted white before the page was drawn on it: a transparent read-back is a refused canvas, never a page
  for (let o = 3; o < px.length; o += 4 * 997) if (px[o] === 0) throw new PdfBlankCaptureError(what);
  // the work is cut into short tasks (yieldToPage between them): a low-end phone's page stays responsive while a page is encoded
  const page = await quantizePageAsync(px, slice.width, slice.height, yieldToPage);
  if (typeof page === "string") return page;
  return packIndexedImage(page, await deflate(page.indices));
}

/**
 * PDF-FEEDBACK-1 - give the page one task to show the progress (React commits it, the browser can paint) before the next page is
 * encoded; without it every page of a band is made in one task and the button jumps from "page 1" to the end. A MessageChannel
 * task, not setTimeout: a background tab clamps timers to 1 s, which would cost a 50-page sheet most of a minute.
 */
function yieldToPage(): Promise<void> {
  return new Promise<void>((resolve) => {
    if (typeof MessageChannel === "undefined") {
      setTimeout(resolve, 0);
      return;
    }
    const ch = new MessageChannel();
    ch.port1.onmessage = () => {
      ch.port1.close();
      resolve();
    };
    ch.port2.postMessage(null);
  });
}

/** PDF-FEEDBACK-1 - a progress listener never stops the PDF. */
function reportProgress(fn: PdfProgressFn | undefined, done: number, total: number, phase?: "figures"): void {
  try {
    if (phase) fn?.(done, total, phase);
    else fn?.(done, total);
  } catch {
    /* a progress listener never stops the PDF */
  }
}

const BRAND_WORDMARK_SRC = BRAND_MARK_SRC.replace(/[^/]+$/, "lazytopper-wordmark.png");

/** The fingerprint tile and the script wordmark as data URLs for the jsPDF running header; null if they cannot be fetched
 *  (the header then falls back to the plain word). Never blocks the PDF. */
async function loadBrandDataUrls(): Promise<{ tile: string; wordmark: string } | null> {
  const toUrl = async (src: string): Promise<string> => {
    const res = await fetch(src);
    if (!res.ok) throw new Error("brand asset");
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error("read"));
      r.readAsDataURL(blob);
    });
  };
  try {
    const [tile, wordmark] = await Promise.all([toUrl(BRAND_MARK_SRC), toUrl(BRAND_WORDMARK_SRC)]);
    return { tile, wordmark };
  } catch {
    return null;
  }
}

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN_X = 12;
const MARGIN_TOP = 15;
const FOOTER_H = 19;

/**
 * PAY-PHONE-1 (print) - where the page chrome sits. A PAID pack file (`licensee` set) is printed by students on home A4
 * printers, whose unprintable band is up to ~5 mm: its header, footer and licence line therefore all sit at least 10 mm
 * inside every edge, and no ink is put on the edge itself (no top bar). Every other PDF keeps its exact layout.
 */
interface PageGeometry {
  top: number;
  footerH: number;
  bar: boolean;
  headerImgY: number;
  headerTextY: number;
  headerRuleY: number;
  footLineY: number;
  licY: number;
  pageY: number;
}
const SCREEN_GEOMETRY: PageGeometry = { top: MARGIN_TOP, footerH: FOOTER_H, bar: true, headerImgY: 3.6, headerTextY: 8.5, headerRuleY: 11.5, footLineY: PAGE_H - 17, licY: PAGE_H - 12.5, pageY: PAGE_H - 6.5 };
export const PRINT_GEOMETRY: PageGeometry = { top: 22, footerH: 27, bar: false, headerImgY: 10.6, headerTextY: 15.5, headerRuleY: 18.5, footLineY: PAGE_H - 25, licY: PAGE_H - 20.5, pageY: PAGE_H - 14 };
/** GRADE-ROUTE-2 - a taller footer band (27 mm) for the sheets that print the 18 mm paper QR; everything else unchanged. */
const QR_GEOMETRY: PageGeometry = { ...SCREEN_GEOMETRY, footerH: 27, footLineY: PAGE_H - 25 };
/**
 * BRIDGE-PDF-1 (owner 8 Nov 20:17 "add QR codes ... all of packs") - a PAID pack question paper with a code also prints the 18 mm paper QR.
 * GRADE-ROUTE-2 (#1563) left packs out ("licensed packs unchanged"); what that kept safe is kept here: every mark stays >= 10 mm inside the
 * A4 edge (PAY-PHONE-1, home printers) and the licence line keeps its own row. The QR sits bottom RIGHT (12 mm from the right edge,
 * 11 mm from the bottom) in a 33 mm footer band, and the licence line / page number / trust line are fitted to the width left of it.
 */
export const PACK_QR_GEOMETRY: PageGeometry = { ...PRINT_GEOMETRY, footerH: 33, footLineY: PAGE_H - 31, licY: PAGE_H - 24, pageY: PAGE_H - 15 };
/** Where the pack QR's top-left corner sits (mm). */
export const PACK_QR_X = PAGE_W - MARGIN_X - PAPER_QR_MM;
export const PACK_QR_Y = PAGE_H - 11 - PAPER_QR_MM;
export function pageGeometry(opts: { licensee?: unknown; sample?: unknown; paperQr?: unknown }): PageGeometry {
  if (opts.licensee && !opts.sample) return opts.paperQr ? PACK_QR_GEOMETRY : PRINT_GEOMETRY;
  return opts.paperQr && !opts.sample ? QR_GEOMETRY : SCREEN_GEOMETRY;
}
const ACCENT_RGB: [number, number, number] = [63, 191, 130];
const NAVY_RGB: [number, number, number] = [21, 35, 58];
const MUTED_RGB: [number, number, number] = [58, 74, 96];

/** jsPDF's built-in fonts hold Latin-1 only; anything else would print as garbage, so it is left out of the PDF line. */
function latin1(text: string): string {
  // PAY-PHONE-1 - a masked phone's bullets (+91 98•••••948) become "*" so the PDF footer still shows a MASKED number
  // (dropping them would print a misleading "+91 98948").
  return text.replace(/\u2022/g, "*").replace(/[^\u0020-\u007e\u00a0-\u00ff]/g, "").replace(/\s+/g, " ").trim();
}

/** "Licensed to <name> - <email> - Order <id> - personal use only". `ascii` keeps only what the PDF font can print. */
export function licenseeLine(l: { name: string; email: string; orderId: string }, ascii = false): string {
  const clean = (v: string) => (ascii ? latin1(String(v ?? "")) : String(v ?? "").trim());
  const parts = [clean(l.name), clean(l.email)].filter(Boolean);
  const who = parts.join(" \u00b7 ");
  return `Licensed to ${who ? `${who} \u00b7 ` : ""}Order ${clean(l.orderId)} \u2014 personal use only`;
}

/** Fit the licensee line on one footer row: shrink 10pt down to 9pt, then shorten the name, then the e-mail. */
function fitLicensee(pdf: Doc, l: { name: string; email: string; orderId: string }, maxW: number): { text: string; size: number } {
  const measure = (t: string, size: number): number => {
    pdf.setFontSize(size);
    return typeof pdf.getTextWidth === "function" ? pdf.getTextWidth(t) : 0;
  };
  const base = { name: latin1(l.name), email: latin1(l.email), orderId: latin1(l.orderId) };
  const shorten = (v: string, drop: number): string => (drop <= 0 ? v : `${v.slice(0, Math.max(1, v.length - drop))}...`);
  // drop characters from the name first (down to one), then from the e-mail; the order id is never cut
  for (let drop = 0; drop <= base.name.length + base.email.length; drop += 1) {
    const nameDrop = Math.min(drop, Math.max(0, base.name.length - 1));
    const emailDrop = drop - nameDrop;
    const text = licenseeLine({ name: shorten(base.name, nameDrop), email: shorten(base.email, emailDrop), orderId: base.orderId }, true);
    for (let size = 10; size >= 9; size -= 0.5) {
      if (measure(text, size) <= maxW) return { text, size };
    }
  }
  return { text: licenseeLine({ name: "", email: "", orderId: base.orderId }, true), size: 9 };
}

/** Per-page chrome the raster does not carry: green top rule, running header (after the first body page) and footer. */
/** The trust line printed bottom right of every LazyTopper PDF (owner ruling 1 Nov 2026) - exact wording, no variants. */
export const PDF_TRUST_LINE = "Made by an IITian (IIT Kanpur) \u00b7 lazytopper.com";

/** Draws the right-hand footer text; drops to 9pt only if it could touch the left "Page N of M" at this width. */
function drawTrustLine(pdf: Doc, leftText: string, innerW: number, y: number, rightX = PAGE_W - MARGIN_X): void {
  pdf.setFontSize(10);
  if (typeof pdf.getTextWidth === "function") {
    const gap = 6;
    if (pdf.getTextWidth(leftText) + gap + pdf.getTextWidth(PDF_TRUST_LINE) > innerW) pdf.setFontSize(9);
  }
  pdf.text(PDF_TRUST_LINE, rightX, y, { align: "right" });
  pdf.setFontSize(10);
}

/** The marking printed on every free sample page (top right and bottom left). */
export const PDF_SAMPLE_MARK = "Sample \u00b7 lazytopper.com";

/**
 * The sample's last line as a PNG data URL (canvas text, so the rupee sign prints). Width is the footer's inner width,
 * 8 px per mm. Returns null when no canvas is available (the page then carries the line as ASCII text instead).
 */
export function renderSampleLineImage(line: string): { dataUrl: string; wMm: number; hMm: number } | null {
  try {
    const wMm = PAGE_W - MARGIN_X * 2;
    const hMm = 5;
    const k = 8;
    const canvas = document.createElement("canvas");
    canvas.width = wMm * k;
    canvas.height = hMm * k;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgb(21,35,58)";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    let size = 4.2 * k; // ~12 pt
    ctx.font = `700 ${size}px "DejaVu Sans", Arial, sans-serif`;
    while (size > 2 * k && ctx.measureText(line).width > canvas.width - 2 * k) {
      size -= 0.25 * k;
      ctx.font = `700 ${size}px "DejaVu Sans", Arial, sans-serif`;
    }
    ctx.fillText(line, canvas.width / 2, canvas.height / 2 + 0.2 * k);
    return { dataUrl: canvas.toDataURL("image/png"), wMm, hMm };
  } catch {
    return null;
  }
}

function drawSampleChrome(pdf: Doc, innerW: number, line: ReturnType<typeof renderSampleLineImage>, fallbackLine: string): void {
  // top right: a green pill, "Sample - lazytopper.com"
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  const w = (typeof pdf.getTextWidth === "function" ? pdf.getTextWidth(PDF_SAMPLE_MARK) : 40) + 6;
  pdf.setFillColor(...ACCENT_RGB);
  pdf.roundedRect(PAGE_W - MARGIN_X - w, 4.2, w, 6, 3, 3, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.text(PDF_SAMPLE_MARK, PAGE_W - MARGIN_X - w / 2, 8.2, { align: "center" });
  // footer: rule, "Sample" left + the IITian trust line right, and the price line as the LAST line of the page
  pdf.setDrawColor(216, 222, 230);
  pdf.setLineWidth(0.2);
  pdf.line(MARGIN_X, PAGE_H - 17, PAGE_W - MARGIN_X, PAGE_H - 17);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(...MUTED_RGB);
  pdf.setFontSize(10);
  pdf.text(PDF_SAMPLE_MARK, MARGIN_X, PAGE_H - 11.5);
  pdf.setFont("helvetica", "normal");
  drawTrustLine(pdf, PDF_SAMPLE_MARK, innerW, PAGE_H - 11.5);
  if (line) {
    pdf.addImage(line.dataUrl, "PNG", MARGIN_X, PAGE_H - 9.5, line.wMm, line.hMm);
  } else {
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(...NAVY_RGB);
    pdf.text(latin1(fallbackLine), PAGE_W / 2, PAGE_H - 6, { align: "center" });
  }
}

function drawChrome(pdf: Doc, page: number, total: number, bodyIndex: number, opts: CoreOptions, brand: { tile: string; wordmark: string } | null, qr: boolean[][] | null = null): void {
  const innerW = PAGE_W - MARGIN_X * 2;
  const g = pageGeometry(opts);
  if (g.bar) {
    pdf.setFillColor(...ACCENT_RGB);
    pdf.rect(0, 0, PAGE_W, 1.6, "F");
  }
  if (opts.sample) {
    drawSampleChrome(pdf, innerW, renderSampleLineImage(opts.sample.line), opts.sample.line);
    return;
  }

  if (bodyIndex > 0) {
    if (brand) {
      pdf.addImage(brand.tile, "PNG", MARGIN_X, g.headerImgY, 6.4, 6.4);
      pdf.addImage(brand.wordmark, "PNG", MARGIN_X + 8, g.headerImgY + 0.3, 21, 6);
    } else {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.setTextColor(...NAVY_RGB);
      pdf.text("LazyTopper", MARGIN_X, g.headerTextY);
    }
    if (opts.runningHeader) {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(...MUTED_RGB);
      let h = latin1(opts.runningHeader);
      if (typeof pdf.getTextWidth === "function") {
        while (h.length > 4 && pdf.getTextWidth(h) > innerW - 44) h = `${h.slice(0, h.length - 4)}...`;
      }
      pdf.text(h, PAGE_W - MARGIN_X, g.headerTextY, { align: "right" });
    }
    pdf.setDrawColor(216, 222, 230);
    pdf.setLineWidth(0.2);
    pdf.line(MARGIN_X, g.headerRuleY, PAGE_W - MARGIN_X, g.headerRuleY);
  }

  pdf.setDrawColor(216, 222, 230);
  pdf.setLineWidth(0.2);
  pdf.line(MARGIN_X, g.footLineY, PAGE_W - MARGIN_X, g.footLineY);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(...MUTED_RGB);
  if (opts.licensee) {
    // BRIDGE-PDF-1: with the pack QR at the right, the licence line and the trust line keep to the width left of it.
    const textW = qr ? innerW - PAPER_QR_MM - 4 : innerW;
    if (!opts.template) {
      const fit = fitLicensee(pdf, opts.licensee, textW);
      pdf.setFontSize(fit.size);
      pdf.text(fit.text, MARGIN_X, g.licY);
    }
    pdf.setFontSize(10);
    pdf.text(`Page ${page} of ${total}`, MARGIN_X, g.pageY);
    drawTrustLine(pdf, `Page ${page} of ${total}`, textW, g.pageY, MARGIN_X + textW);
    if (qr) drawPaperQr(pdf, qr, PACK_QR_X, PACK_QR_Y);
  } else {
    pdf.setFontSize(10);
    pdf.text(`Page ${page} of ${total}`, MARGIN_X, PAGE_H - 10);
    drawTrustLine(pdf, `Page ${page} of ${total}`, innerW, PAGE_H - 10);
    if (qr) drawPaperQr(pdf, qr, MARGIN_X + 30, PAGE_H - 23.5);
  }
}

/** A detached offscreen host that holds ONLY the element handed in; always cleaned up. */
async function withHost<T>(width: number, element: ReactElement, run: (host: HTMLElement) => Promise<T>, imageTimeoutMs?: number, mathImages?: boolean): Promise<T> {
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.position = "fixed";
  host.style.left = "-100000px";
  host.style.top = "0";
  host.style.width = `${width}px`;
  host.style.background = "#ffffff";
  host.style.zIndex = "-1";
  host.style.pointerEvents = "none";
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    // LOW-END-1 (owner ruling 2): MathText fetches KaTeX on demand, and this capture runs
    // only ~2 frames after rendering - so the export ALWAYS waits for KaTeX first. Without
    // it a PDF could rasterise MathText's plain-text stand-in instead of the maths.
    await loadKatex();
    root.render(element);
    await waitForRenderReady();
    await waitForImages(host, imageTimeoutMs);
    await svgsToImages(host);
    if (mathImages) await (await import("./katexPrintImages")).katexToPrintImages(host);
    return await run(host);
  } finally {
    root.unmount();
    if (host.parentNode) host.parentNode.removeChild(host);
  }
}

/** SERVER-PDF-1: pages 2-3 of a template are two BLANK pages (page numbers stay right); the server fills in the buyer's variant. */
export const TEMPLATE_BRIDGE_PAGES = 2;

/** Pages 2-3: rendered as ever; in a template, two blank placeholders (the bridge pages vary with the pack and the buyer's Board Pass). */
async function bridgePagesOf(opts: CoreOptions, html2canvas: Html2Canvas): Promise<BridgePageRaster[]> {
  if (opts.template) return Array.from({ length: TEMPLATE_BRIDGE_PAGES }, () => ({ jpeg: "", links: [] }));
  return renderBridgePages(opts.bridge as BridgePagesData, html2canvas);
}

/** SERVER-PDF-1: the PrintCover props of a template render (placeholders keep the box and the edition line laid out as a real buyer's). */
function templateCoverProps(lines: 1 | 2 = 1): { licenseeLine: string; edition: string; templateMode: true } {
  return { licenseeLine: lines === 2 ? TEMPLATE_PLACEHOLDER.licence2 : TEMPLATE_PLACEHOLDER.licence, edition: TEMPLATE_PLACEHOLDER.edition, templateMode: true };
}

/**
 * SERVER-PDF-1: the SECOND cover of a template - the box laid out for a licence that wraps to TWO lines, exactly as the browser build's
 * cover grows for a typical buyer (full name + e-mail + order id). It is appended as the LAST page of the template; the stamper moves it
 * to page 1 when the buyer's line needs two lines, and drops it otherwise. Template renders only.
 */
async function renderTemplateCover2(cover: NonNullable<CoreOptions["cover"]>, marks: TemplateMarks, html2canvas: Html2Canvas, quality: number): Promise<string> {
  const tune = rasterTuning(true, 2, quality);
  const { PrintCover, COVER_W } = await import("./PrintCover");
  return withHost(COVER_W, createElement(PrintCover, { ...cover, ...templateCoverProps(2) }), async (coverHost) => {
    const c = await html2canvas(coverHost, { scale: tune.scale, backgroundColor: "#ffffff", useCORS: true, logging: false, windowWidth: COVER_W });
    recordCoverMarks(marks, coverHost, "cover2");
    return c.toDataURL("image/jpeg", tune.quality);
  });
}

/** SERVER-PDF-1: measure the cover's blanked texts (CSS px on the 794 px cover -> mm on A4) into the template marks. */
function recordCoverMarks(marks: TemplateMarks, coverHost: HTMLElement, key: "cover" | "cover2" = "cover"): void {
  const cover = (coverHost.querySelector(".lt-cover") as HTMLElement | null) ?? coverHost;
  const r = cover.getBoundingClientRect();
  const mmPerPx = PAGE_W / (r.width || 1);
  const stamps = measureStamps(cover, (x, y) => ({ xMm: x * mmPerPx, yMm: y * mmPerPx }), mmPerPx);
  // "Edition <date>" is pushed to the right by flex (space-between): a real date is shorter or longer, so it is anchored by its right edge
  for (const s of stamps) if (s.name === "edition") Object.assign(s, { anchor: "right", rightEdgeMm: s.xMm + s.wMm });
  marks[key] = {
    licenceFit: LICENCE_FIT_RULE,
    wPx: Math.round(r.width),
    hPx: Math.round(r.height),
    mmPerPx,
    stamps,
  };
}

/** SERVER-PDF-1: measure the body host's blanked texts and place each on the page its slice lands on. `firstPage` = absolute page of slice 0. */
function recordBodyMarks(
  marks: TemplateMarks,
  host: HTMLElement,
  at: { slices: ReadonlyArray<{ y: number }>; yScale: number; pxPerMm: number; topMm: number; firstPage: number; set: number },
): void {
  const imgW = PAGE_W - MARGIN_X * 2;
  const mmPerPx = imgW / HOST_WIDTH;
  const found = measureStamps(
    host,
    (x, y) => {
      const yCanvas = y * at.yScale;
      let p = 0;
      for (let i = 0; i < at.slices.length; i += 1) if ((i === 0 ? 0 : Math.round(at.slices[i].y)) <= yCanvas) p = i;
      const start = p === 0 ? 0 : Math.round(at.slices[p].y);
      return { xMm: MARGIN_X + x * mmPerPx, yMm: at.topMm + (yCanvas - start) / at.pxPerMm, page: at.firstPage + p };
    },
    mmPerPx,
  );
  for (const f of found) marks.body.push({ ...f, page: f.page ?? at.firstPage, set: at.set });
}

/** SERVER-PDF-1: where the vector licence line goes on every body page (the exact numbers drawChrome uses today). */
function recordFooterMarks(marks: TemplateMarks, geom: PageGeometry, withQr: boolean, offset: number, totalPages: number): void {
  const innerW = PAGE_W - MARGIN_X * 2;
  const footer: FooterMarks = {
    xMm: MARGIN_X,
    baselineYMm: geom.licY,
    maxWidthMm: withQr ? innerW - PAPER_QR_MM - 4 : innerW,
    fontSizesPt: [10, 9.5, 9],
    colorRgb: [...MUTED_RGB] as [number, number, number],
    font: "Helvetica",
    firstPage: offset + 1,
    lastPage: totalPages,
    withQr,
  };
  marks.footer = footer;
  marks.pages = totalPages;
}

/**
 * PDF-BANDS-1 (owner, 1 Dec 2026: two of three students got an EMPTY graded sheet for a 38-question Full Mock) - browsers cap a
 * canvas. iOS Safari refuses one over ~16.7M pixels of area; Chrome / Firefox over 32,767 px on a side. Past the cap the canvas
 * does not throw: it comes back unpainted, and the PDF got its page chrome around an empty body. So no capture of the body may
 * exceed this budget (kept under both caps with a margin).
 */
export const CAPTURE_MAX_AREA = 16_000_000;
export const CAPTURE_MAX_SIDE = 16_000;

/** Would an html2canvas capture of `wCss` x `hCss` CSS px at `scale` stay inside the canvas budget? (html2canvas floors w*scale, h*scale.) */
export function captureFits(wCss: number, hCss: number, scale: number): boolean {
  const w = Math.floor(wCss * scale);
  const h = Math.floor(hCss * scale);
  return w <= CAPTURE_MAX_SIDE && h <= CAPTURE_MAX_SIDE && w * h <= CAPTURE_MAX_AREA;
}

/** The largest scale (never above `scale`) at which a `wCss` x `hCss` capture fits the budget. */
export function scaleToFit(wCss: number, hCss: number, scale: number): number {
  if (captureFits(wCss, hCss, scale)) return scale;
  const byArea = Math.sqrt(CAPTURE_MAX_AREA / Math.max(1, wCss * hCss));
  let s = Math.min(scale, CAPTURE_MAX_SIDE / Math.max(1, wCss), CAPTURE_MAX_SIDE / Math.max(1, hCss), byArea);
  // step down until the floored canvas really fits (floating point at the edge)
  for (let i = 0; i < 8 && !captureFits(wCss, hCss, s); i += 1) s *= 0.995;
  return s;
}

/**
 * PDF-BANDS-1 - group pages into capture bands. `edges` are the integer page edges in full-raster px (page p spans
 * edges[p]..edges[p+1]); `widthPx` is the full raster's width. A band is a run of whole pages whose raster stays inside the budget;
 * a single page that is itself over it is a band of one (its capture scale is then lowered). Returns [from, to) page index ranges.
 */
export function planBands(edges: readonly number[], widthPx: number): Array<{ from: number; to: number }> {
  const maxH = Math.max(1, Math.min(CAPTURE_MAX_SIDE, Math.floor(CAPTURE_MAX_AREA / Math.max(1, widthPx))));
  const out: Array<{ from: number; to: number }> = [];
  const pages = edges.length - 1;
  let from = 0;
  while (from < pages) {
    let to = from + 1;
    while (to < pages && edges[to + 1] - edges[from] <= maxH) to += 1;
    out.push({ from, to });
    from = to;
  }
  return out;
}

/** Thrown instead of saving a PDF whose body would be empty. Callers show an honest "couldn't make the PDF" line. */
export class PdfBlankCaptureError extends Error {
  constructor(what: string) {
    super(`pdf_blank_capture: the ${what} came back blank on this device, so no PDF was saved`);
    this.name = "PdfBlankCaptureError";
  }
}

/** Student-facing line for a PDF that could not be made (PDF-BANDS-1). It lives in pdfExportStatus.ts (PDF-FEEDBACK-1) so a page
 *  can show it without loading this module; re-exported here for the existing importers. */
export { PDF_EXPORT_FAILED_LINE };

type CanvasLike = { width: number; height: number; toDataURL: (type?: string, q?: number) => string; getContext?: unknown };

/**
 * PDF-BANDS-1 blank guard. A capture that failed silently is 0-sized, has no 2d context, or is fully TRANSPARENT - html2canvas
 * paints the white background over the whole canvas first, so a real page (even an empty white one) has opaque pixels. A few
 * sampled points are enough. Objects that are not real canvases (test doubles) are checked for size only. A canvas whose pixels
 * cannot be read (tainted) is not judged blank.
 */
export function assertCanvasPainted(canvas: CanvasLike | null | undefined, what: string): void {
  if (!canvas || !(canvas.width > 0) || !(canvas.height > 0)) throw new PdfBlankCaptureError(what);
  if (typeof canvas.getContext !== "function") return;
  const ctx = (canvas as unknown as HTMLCanvasElement).getContext("2d");
  if (!ctx) throw new PdfBlankCaptureError(what);
  if (typeof ctx.getImageData !== "function") return;
  const xs = [0.02, 0.5, 0.98].map((f) => Math.min(canvas.width - 1, Math.floor(canvas.width * f)));
  const ys = [0.02, 0.25, 0.5, 0.75, 0.98].map((f) => Math.min(canvas.height - 1, Math.floor(canvas.height * f)));
  try {
    for (const y of ys) for (const x of xs) if (ctx.getImageData(x, y, 1, 1).data[3] > 0) return;
  } catch {
    return; // unreadable (tainted) - not evidence of a blank capture
  }
  throw new PdfBlankCaptureError(what);
}

/** A page JPEG that is not an image (a failed canvas encodes as "data:,") is a blank page. */
function assertJpeg(dataUrl: unknown, what: string): string {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) throw new PdfBlankCaptureError(what);
  return dataUrl;
}

type CaptureFn = (el: HTMLElement, o: Record<string, unknown>) => Promise<unknown>;
const BODY_CAPTURE_OPTS = { backgroundColor: "#ffffff", useCORS: true, logging: false, windowWidth: HOST_WIDTH } as const;

/**
 * PDF-BANDS-1 / PDF-FEEDBACK-1 - capture a laid-out body host. A body that fits the canvas budget is captured in ONE piece (same
 * raster, same cuts as ever). A longer one is NOT captured here: `whole` is null and width/height are the raster it WOULD have had
 * (the numbers html2canvas would give it), on which the page cuts are planned; `eachBodyPage` then captures it band by band.
 */
async function captureBody(html2canvas: CaptureFn, host: HTMLElement, hostH: number, scale: number): Promise<{ whole: CanvasLike | null; width: number; height: number }> {
  const hostCssH = Math.ceil(hostH);
  const banded = hostH > 0 && !captureFits(HOST_WIDTH, hostCssH, scale);
  if (banded) return { whole: null, width: Math.floor(HOST_WIDTH * scale), height: Math.floor(hostCssH * scale) };
  const whole = (await html2canvas(host, { scale, ...BODY_CAPTURE_OPTS })) as CanvasLike;
  assertCanvasPainted(whole, "page image");
  return { whole, width: whole.width, height: whole.height };
}

/**
 * PDF-BANDS-1 / PDF-FEEDBACK-1 - hand every body page to `onPage` as its own white-backed canvas, in order. `edges` are the integer
 * page edges in full-raster px (page p spans edges[p]..edges[p+1]). With `whole` the pages are cut from it; without, runs of whole
 * pages (bands, each inside the canvas budget) are captured one at a time with html2canvas's y/height crop and released before the
 * next. Shared by the single-paper core and the several-paper (pack) file, so neither can capture a long paper in one blank canvas.
 */
async function eachBodyPage(
  html2canvas: CaptureFn,
  host: HTMLElement,
  body: { whole: CanvasLike | null; width: number },
  edges: readonly number[],
  scale: number,
  onPage: (page: number, slice: HTMLCanvasElement, hPx: number) => void | Promise<void>,
  /** PDF-FEEDBACK-1: yield a task after every page (only when someone is showing the progress). */
  yieldEachPage = false,
): Promise<void> {
  const { whole } = body;
  const pages = edges.length - 1;
  const bands = whole ? [{ from: 0, to: pages }] : planBands(edges, body.width);
  for (let b = 0; b < bands.length; b += 1) {
    const { from, to } = bands[b];
    let src: CanvasLike;
    let k = 1; // band-raster px per full-raster px (1 unless the band's scale had to be lowered)
    if (whole) {
      src = whole;
    } else {
      const yCss = edges[from] / scale;
      const hCss = Math.max(1, (edges[to] - edges[from]) / scale);
      const bandScale = scaleToFit(HOST_WIDTH, hCss, scale);
      src = (await html2canvas(host, { scale: bandScale, ...BODY_CAPTURE_OPTS, x: 0, y: yCss, width: HOST_WIDTH, height: hCss })) as CanvasLike;
      assertCanvasPainted(src, `page image (part ${b + 1} of ${bands.length})`);
      k = src.height / Math.max(1, edges[to] - edges[from]);
    }
    const base = whole ? 0 : edges[from];
    for (let page = from; page < to; page += 1) {
      const hPx = edges[page + 1] - edges[page];
      const sy = Math.round((edges[page] - base) * k);
      const sh = Math.max(1, Math.min(Math.round((edges[page + 1] - base) * k), src.height) - sy);
      const slice = document.createElement("canvas");
      slice.width = src.width;
      slice.height = sh;
      const sctx = slice.getContext("2d");
      // no 2d context (a device out of canvas memory) would be an empty page: say so instead of saving it
      if (!sctx) throw new PdfBlankCaptureError(`page ${page + 1}`);
      sctx.fillStyle = "#ffffff";
      sctx.fillRect(0, 0, slice.width, slice.height);
      sctx.drawImage(src as unknown as CanvasImageSource, 0, sy, src.width, sh, 0, 0, src.width, sh);
      await onPage(page, slice, hPx);
      slice.width = 0; // release the page canvas now (iOS counts live canvas memory)
      slice.height = 0;
      if (yieldEachPage) await yieldToPage();
    }
    if (!whole) {
      // release this band's raster before the next band is drawn
      src.width = 0;
      src.height = 0;
    }
  }
}

/**
 * Shared core: render a React element into a DETACHED offscreen host containing
 * ONLY that element, rasterise it, paginate across A4 with crisp jsPDF page chrome,
 * and save as `filename`. Every worksheet PDF (questions / answer-key / graded
 * sheet) goes through this one path - no per-variant PDF mechanism.
 * Exported for the real-browser band test only (PDF-FEEDBACK-1, tests/e2e/harness): callers use the export functions below.
 */
export async function renderElementToPdf(element: ReactElement, filename: string, opts: CoreOptions = {}): Promise<string> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  // The cover (PDF-REBRAND-1) is its own full-bleed page; loaded only when asked for.
  let coverJpeg: string | null = null;
  if (opts.cover && (!opts.sample || opts.sample.full)) {
    const { PrintCover, COVER_W } = await import("./PrintCover");
    const cover = opts.cover;
    coverJpeg = await withHost(COVER_W, createElement(PrintCover, {
      ...cover,
      licenseeLine: opts.licensee ? licenseeLine(opts.licensee) : undefined,
      edition: opts.edition,
      paidAtMs: opts.paidAtMs,
      ...(opts.template ? templateCoverProps() : {}),
    }), async (coverHost) => {
      const tune = rasterTuning(Boolean(opts.template), 2, 0.95);
      const c = await html2canvas(coverHost, { scale: tune.scale, backgroundColor: "#ffffff", useCORS: true, logging: false, windowWidth: COVER_W });
      if (opts.template) recordCoverMarks(opts.template.marks, coverHost);
      return c.toDataURL("image/jpeg", tune.quality);
    });
  }

  const coverJpeg2 = coverJpeg && opts.template && opts.cover ? await renderTemplateCover2(opts.cover, opts.template.marks, html2canvas, 0.95) : null;

  // BRIDGE-PDF-1: pages 2-3, right after the cover (only a paid file with a cover; never a sample).
  const bridgePages = coverJpeg && opts.bridge && !opts.sample ? await bridgePagesOf(opts, html2canvas) : [];

  // PDF-TEXT-1: a graded sheet is drawn as real text + vector shapes (pdfTextSheet.ts) when it can be done faithfully; anything the
  // text path refuses or fails at falls back to the palette raster below, on the same host, for that sheet.
  const wantText = Boolean(opts.textPages) && isPdfTextOn() && !opts.cover && !opts.bridge && !opts.sample && !opts.template && !opts.licensee;
  lastRender = { mode: "raster", reason: wantText ? null : "not_requested" };
  return withHost(HOST_WIDTH, element, async (host) => {
    if (wantText) {
      const told = { pages: false };
      try {
        return await textBody(host, filename, opts, jsPDF as unknown as JsPdfCtor, html2canvas as unknown as CaptureFn, told);
      } catch (e) {
        // if the text path had shown a page count, the progress restarts cleanly: back to the plain "Making your PDF…" (no count)
        // until the raster knows its pages - never "page 5 of 11" jumping back to "page 1 of 12"
        if (told.pages) reportProgress(opts.onProgress, 0, 0);
        lastRender = e instanceof PdfTextRefused ? { mode: "raster", reason: e.reason, stats: e.stats } : { mode: "raster", reason: `text_path_error: ${String((e as Error)?.message ?? e).slice(0, 160)}` };
      }
    }
    return rasterBody(host);
  }, undefined, opts.mathImages);

  async function rasterBody(host: HTMLElement): Promise<string> {
    // Where a page may be cut, measured now (the laid-out DOM) and converted to canvas pixels after the capture.
    const atomsCss = collectPrintAtoms(host);
    if (opts.sample || opts.licensee) {
      // A one-page sample must not end on a question whose options are on the next page: keep each whole question together.
      // PAY-PHONE-1 (print): the same rule for every PAID pack file - a question's stem and its options never split across a
      // page break (a question taller than a page still breaks, inside it, rather than leave a page nearly empty).
      const top0 = host.getBoundingClientRect().top;
      host.querySelectorAll(".lt-wsp__q").forEach((q) => {
        const r = q.getBoundingClientRect();
        atomsCss.push({ top: r.top - top0, bottom: r.bottom - top0 });
      });
    }
    const hostH = host.getBoundingClientRect().height;
    // PDF-LIGHT-1: the sheet's closing padding / border (a short tail under its last line of ink) stays with that line, so it never
    // starts a page alone. A longer tail is not glued (it would push the last line onto a page of its own): the safety net below
    // simply leaves it off.
    const ink = opts.trimTail ? measureInkEnd(host) : opts.dropRulesOnlyTail ? measureInkEnd(host, ".lt-wsp__rule, .lt-wsp__wm") : null;
    if (ink && hostH - ink.end > 0.5 && hostH - ink.end <= TAIL_GLUE_MAX_CSS) atomsCss.push({ top: ink.lastTop, bottom: hostH });

    const bodyTune = rasterTuning(Boolean(opts.template), 2, 0.95);
    // PDF-BANDS-1: a body that fits the canvas budget is captured in ONE piece exactly as before (same raster, same cuts). A longer
    // one is never captured whole: its page cuts are planned on the raster it WOULD have had, then it is captured band by band.
    const body = await captureBody(html2canvas as unknown as CaptureFn, host, hostH, bodyTune.scale);
    const canvas = { width: body.width, height: body.height };

    // 2. Paginate the tall raster across A4, leaving room for the crisp jsPDF page chrome.
    // PDF-LIGHT-1: graded sheets only, never a sample or a template (those keep their exact bytes).
    // (registered before the constructor: jsPDF copies its API's plug-ins onto each new document)
    const light =
      Boolean(opts.lightPages) && isPdfLightOn() && !opts.sample && !opts.template && registerIndexedImages(jsPDF as unknown as { API?: Record<string, unknown> });
    const pdf = new jsPDF(light ? { ...pdfCtorOptions(false), compress: true } : pdfCtorOptions(Boolean(opts.template)));
    // PACK-SAMPLE-1: the sample's pack + price travel in the PDF's Subject field (the price line itself is an image).
    if (opts.sample) pdf.setProperties({ title: opts.sample.full ? "LazyTopper free sample" : "LazyTopper free sample page", subject: opts.sample.meta ?? "", author: "LazyTopper" });
    // GRADE-ROUTE-2 - the paper's code travels in the file itself (Title/Subject/Keywords), so a renamed file still
    // names its paper; the Answer Checker reads it back in the browser. Code only, nothing personal.
    if (opts.paperCode && !opts.sample && typeof pdf.setProperties === "function") {
      const code = latin1(opts.paperCode);
      pdf.setProperties({ title: latin1(`${code} - ${opts.runningHeader ?? "LazyTopper paper"}`), subject: code, keywords: code, author: "LazyTopper" });
    }
    // BRIDGE-PDF-1: a paid pack question paper prints the QR too (bottom right, PACK_QR_GEOMETRY).
    const qrRows = opts.paperQr && opts.paperCode && !opts.sample ? await buildPaperQrMatrix(opts.paperCode) : null;
    const imgW = PAGE_W - MARGIN_X * 2;
    const geom = pageGeometry(opts);
    const usableH = PAGE_H - geom.top - geom.footerH;
    const pxPerMm = canvas.width / imgW || 1;
    const sliceHpx = Math.max(1, Math.floor(usableH * pxPerMm));
    const yScale = hostH > 0 ? canvas.height / hostH : 1;
    const slices = planSlices(
      atomsCss.map((a) => ({ top: a.top * yScale, bottom: a.bottom * yScale })),
      canvas.height,
      sliceHpx,
    );
    // A free sample is the document's FIRST page only (PACK-SAMPLE-1) - unless it is a mini-pack sample (SAMPLE-MINI-1).
    let bodyPages = opts.sample && !opts.sample.full ? 1 : Math.max(1, slices.length);
    // PDF-LIGHT-1 safety net: a trailing page that starts at or below the last ink holds only padding / a border - not emitted (the
    // page before it then ends at its own cut). Only when the glue above could not prevent it (a tail taller than a page).
    if (ink) while (bodyPages > 1 && Math.round(slices[bodyPages - 1].y) >= ink.end * yScale - 1) bodyPages -= 1;
    const offset = (coverJpeg ? 1 : 0) + bridgePages.length;
    const totalPages = bodyPages + offset;
    if (opts.template) {
      recordBodyMarks(opts.template.marks, host, { slices, yScale, pxPerMm, topMm: geom.top, firstPage: offset + 1, set: 0 });
      recordFooterMarks(opts.template.marks, geom, Boolean(qrRows), offset, totalPages);
    }

    const brand = totalPages > 1 ? await loadBrandDataUrls() : null;
    if (coverJpeg) pdf.addImage(coverJpeg, "JPEG", 0, 0, PAGE_W, PAGE_H);
    for (const bp of bridgePages) {
      pdf.addPage();
      if (bp.jpeg) pdf.addImage(bp.jpeg, "JPEG", 0, 0, PAGE_W, PAGE_H);
      if (typeof pdf.link === "function") for (const l of bp.links) pdf.link(l.x, l.y, l.w, l.h, { url: l.url });
    }

    // integer page edges taken from ONE rounding of each cut, so a page never drops or repeats a canvas pixel
    const edges: number[] = [0];
    for (let page = 0; page < bodyPages; page += 1) {
      const yPx = edges[page];
      const nextY = page + 1 < slices.length ? Math.round(slices[page + 1].y) : canvas.height;
      edges.push(yPx + Math.max(1, Math.min(nextY, canvas.height) - yPx));
    }
    // PDF-FEEDBACK-1: the page count is known now; the download button says "page X of N" from here.
    reportProgress(opts.onProgress, 0, bodyPages);
    if (opts.onProgress) await yieldToPage();
    const encodings: PageEncoding[] = [];
    await eachBodyPage(html2canvas as unknown as CaptureFn, host, body, edges, bodyTune.scale, async (page, slice, hPx) => {
      const indexed = light ? await indexedPageBytes(slice, `page ${page + 1}`) : null;
      if (page > 0 || coverJpeg) pdf.addPage();
      if (indexed instanceof Uint8Array) {
        // an explicit alias: jsPDF would otherwise hash the whole page to name it
        pdf.addImage(indexed, INDEXED_FORMAT, MARGIN_X, geom.top, imgW, hPx / pxPerMm, `lt-body-${page}`);
        encodings.push("indexed");
      } else {
        const jpeg = assertJpeg(slice.toDataURL("image/jpeg", opts.sample ? 0.78 : bodyTune.quality), `page ${page + 1}`);
        pdf.addImage(jpeg, "JPEG", MARGIN_X, geom.top, imgW, hPx / pxPerMm);
        encodings.push(indexed ?? "jpeg");
      }
      drawChrome(pdf, page + 1 + offset, totalPages, page, opts, brand, qrRows);
      reportProgress(opts.onProgress, page + 1, bodyPages);
    }, Boolean(opts.onProgress));

    if (coverJpeg2) {
      pdf.addPage();
      pdf.addImage(coverJpeg2, "JPEG", 0, 0, PAGE_W, PAGE_H);
    }
    lastPageEncodings = encodings;
    await finishPdf(pdf, filename, opts);
    return filename;
  }
}

type JsPdfCtor = new (o: Record<string, unknown>) => Doc;

/**
 * PDF-TEXT-1 (review) - fetch the text renderer's chunk and warm the common Inter faces ahead of the tap. Called only by the
 * on-intent preload of a results screen (pdfPreload.ts); a failure is ignored (the tap fetches again, or the raster makes the sheet).
 */
export async function preloadPdfText(): Promise<void> {
  if (!isPdfTextOn()) return;
  try {
    (await import("./pdfTextSheet")).prefetchCommonPdfFaces();
  } catch {
    /* the tap tries again */
  }
}

/** PDF-TEXT-1 (review) - the longest the text renderer's own chunk may take to arrive before the raster makes the sheet. */
export const PDF_TEXT_CHUNK_MS = 15000;

function raceTimeout<T>(p: Promise<T>, ms: number, what: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    p,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${what}_timeout_${ms}ms`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

/** PDF-TEXT-1 - the text path declined a sheet (it judged it could not draw it faithfully): the raster path makes it. */
class PdfTextRefused extends Error {
  readonly reason: string;
  readonly stats: Record<string, unknown> | undefined;
  constructor(reason: string, stats?: Record<string, unknown>) {
    super(`pdf_text_refused: ${reason}`);
    this.reason = reason;
    this.stats = stats;
    this.name = "PdfTextRefused";
  }
}

/**
 * PDF-TEXT-1 kill switch: build with VITE_PDF_TEXT_DISABLED=1 and every graded sheet is made by the PDF-LIGHT-1 palette raster
 * again (exactly as before this lane).
 */
export function isPdfTextOn(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_PDF_TEXT_DISABLED;
    return !/^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return true;
  }
}

/** PDF-TEXT-1 - how the last PDF made by renderElementToPdf was drawn (measurement harness / tests): text, or raster and why. */
export interface PdfRenderInfo {
  mode: "text" | "raster";
  /** Raster: why not text (null: text was not asked for... or "not_requested"). */
  reason: string | null;
  stats?: Record<string, unknown>;
}
let lastRender: PdfRenderInfo = { mode: "raster", reason: "not_requested" };
export function lastPdfRender(): PdfRenderInfo {
  return lastRender;
}

/**
 * PDF-TEXT-1 - the text path for one laid-out sheet. The host is switched to the PDF's own fonts (pdfTextFonts.ts) and laid out
 * again; the page cuts are planned EXACTLY as rasterBody plans them (collectPrintAtoms + the tail glue + planSlices on the 2x raster
 * the sheet would have had), so a page holds the same atoms either way; each page then draws its window of the display list as
 * text and shapes. Throws (and leaves the host as it found it) when anything is off - the caller falls back to the raster.
 */
async function textBody(host: HTMLElement, filename: string, opts: CoreOptions, jsPDF: JsPdfCtor, html2canvas: CaptureFn, told: { pages: boolean }): Promise<string> {
  // a stalled chunk download must not hang the PDF either: the raster path needs nothing more than it already has
  const t = await raceTimeout(import("./pdfTextSheet"), PDF_TEXT_CHUNK_MS, "pdf_text_chunk");
  const fonts = await t.applyPdfFonts(host);
  try {
    const atomsCss = collectPrintAtoms(host);
    const hostH = host.getBoundingClientRect().height;
    const ink = opts.trimTail ? measureInkEnd(host) : null;
    if (ink && hostH - ink.end > 0.5 && hostH - ink.end <= TAIL_GLUE_MAX_CSS) atomsCss.push({ top: ink.lastTop, bottom: hostH });
    const list = t.buildDisplayList(host, { faces: fonts.faces, metrics: fonts.metrics, fallbacks: fonts.fallbacks });
    if (list.refusal) throw new PdfTextRefused(list.refusal, { ...list.stats });

    // the raster the sheet would have had (captureBody's numbers) - the page cuts are planned on it, as rasterBody does
    const scale = 2;
    const canvas = { width: Math.floor(HOST_WIDTH * scale), height: Math.floor(Math.ceil(hostH) * scale) };
    const imgW = PAGE_W - MARGIN_X * 2;
    const geom = pageGeometry(opts);
    const usableH = PAGE_H - geom.top - geom.footerH;
    const pxPerMm = canvas.width / imgW || 1;
    const sliceHpx = Math.max(1, Math.floor(usableH * pxPerMm));
    const yScale = hostH > 0 ? canvas.height / hostH : 1;
    const slices = planSlices(
      atomsCss.map((a) => ({ top: a.top * yScale, bottom: a.bottom * yScale })),
      canvas.height,
      sliceHpx,
    );
    let bodyPages = Math.max(1, slices.length);
    if (ink) while (bodyPages > 1 && Math.round(slices[bodyPages - 1].y) >= ink.end * yScale - 1) bodyPages -= 1;
    const edges: number[] = [0];
    for (let page = 0; page < bodyPages; page += 1) {
      const yPx = edges[page];
      const nextY = page + 1 < slices.length ? Math.round(slices[page + 1].y) : canvas.height;
      edges.push(yPx + Math.max(1, Math.min(nextY, canvas.height) - yPx));
    }

    // DOWNLOAD-ROBUST-1: the figures are prepared BEFORE page 1 is drawn - on a long Class 12 sheet that is most of the time, so it
    // gets its own count ("preparing figures X of N") instead of a frozen "page 1 of N".
    const onIsland = opts.onProgress ? (done: number, total: number) => reportProgress(opts.onProgress, done, total, "figures") : undefined;
    told.pages = true;
    if (opts.onProgress) await yieldToPage();
    await t.rasterizeIslands(list, host, html2canvas, yieldToPage, onIsland);
    reportProgress(opts.onProgress, 0, bodyPages);
    if (opts.onProgress) await yieldToPage();

    registerIndexedImages(jsPDF as unknown as { API?: Record<string, unknown> });
    const pdf = new jsPDF({ ...pdfCtorOptions(false), compress: true });
    t.registerPdfFaces(pdf, [...fonts.faces, ...fonts.fallbacks]);
    const brand = bodyPages > 1 ? await loadBrandDataUrls() : null;
    const k = imgW / HOST_WIDTH;
    for (let page = 0; page < bodyPages; page += 1) {
      if (page > 0) pdf.addPage();
      const e0 = edges[page];
      const hPx = edges[page + 1] - e0;
      t.drawPage(pdf, list, {
        y0: e0 / yScale,
        y1: edges[page + 1] / yScale,
        map: { x: (css) => MARGIN_X + css * k, y: (css) => geom.top + (css * yScale - e0) / pxPerMm, k },
        clip: { x: MARGIN_X, y: geom.top, w: imgW, h: hPx / pxPerMm },
      });
      drawChrome(pdf, page + 1, bodyPages, page, opts, brand, null);
      reportProgress(opts.onProgress, page + 1, bodyPages);
      if (opts.onProgress) await yieldToPage();
    }
    lastPageEncodings = Array.from({ length: bodyPages }, () => "text" as const);
    lastRender = { mode: "text", reason: null, stats: { ...list.stats, hostHeight: hostH, pageHeightsPx: edges.slice(1).map((e, i) => e - edges[i]), faces: [...fonts.faces, ...fonts.fallbacks].map((f) => f.pdfName), fontBytes: [...fonts.faces, ...fonts.fallbacks].reduce((s, f) => s + f.bytes.length, 0) } };
    await finishPdf(pdf, filename, opts);
    return filename;
  } finally {
    await fonts.restore();
  }
}

/** PDF-LIGHT-1 - how the body pages of the last PDF made by renderElementToPdf were stored (measurement harness / tests). */
let lastPageEncodings: PageEncoding[] = [];
export function lastPdfPageEncodings(): readonly PageEncoding[] {
  return lastPageEncodings;
}

type Html2Canvas = (typeof import("html2canvas"))["default"];
interface BridgePageRaster {
  jpeg: string;
  /** Link areas in mm (A4), from the elements carrying data-pdf-link. */
  links: Array<{ x: number; y: number; w: number; h: number; url: string }>;
}

/**
 * BRIDGE-PDF-1 - rasterise pages 2 and 3 once per distinct content (a pack's files share them), as full-bleed A4 JPEGs. A failure
 * here never costs the student the paper: it resolves to no pages and the file is produced as before.
 */
const bridgeCache = new Map<string, Promise<BridgePageRaster[]>>();
/** Every sample image of a bridge page decoded? A blocked or slow image (offline, 2G past the wait) would print an empty navy box. */
export function bridgeImagesReady(host: HTMLElement): boolean {
  return Array.from(host.querySelectorAll("img")).every((img) => img.complete && img.naturalWidth > 0);
}
/** Exported for tests only. */
export async function renderBridgePages(data: BridgePagesData, html2canvas: Html2Canvas, imageTimeoutMs?: number, template = false): Promise<BridgePageRaster[]> {
  const key = JSON.stringify(data) + (template ? "|tpl" : "");
  const tune = rasterTuning(template, 2, 0.72);
  const hit = bridgeCache.get(key);
  if (hit) return hit;
  const job = (async (): Promise<BridgePageRaster[]> => {
    try {
      const mod = await import("./PrintBridgePages");
      const { BRIDGE_SAMPLE_PDF_URL, BRIDGE_SAMPLE_CBQ_PDF_URL, BRIDGE_PRICING_URL, BRIDGE_PACKS_URL } = await import("../../lib/packs/packBridge");
      const links = { packs: BRIDGE_PACKS_URL, pricing: BRIDGE_PRICING_URL, sample: data.sample === "cbq" ? BRIDGE_SAMPLE_CBQ_PDF_URL : BRIDGE_SAMPLE_PDF_URL };
      const out: BridgePageRaster[] = [];
      for (const Page of [mod.PrintBridgeMarkPage, mod.PrintBridgeViewsPage]) {
        out.push(
          await withHost(mod.BRIDGE_W, createElement(Page, { data, links }), async (h) => {
            // Review FU-1: build the pages only when every image decoded; otherwise this file gets NO pages 2-3 (and nothing is
            // cached, so the next file tries again) rather than pages with empty boxes.
            if (!bridgeImagesReady(h)) throw new Error("bridge_images_missing");
            const box = h.getBoundingClientRect();
            const mm = PAGE_W / mod.BRIDGE_W;
            const areas = Array.from(h.querySelectorAll<HTMLElement>("[data-pdf-link]")).map((el) => {
              const r = el.getBoundingClientRect();
              return { x: (r.left - box.left) * mm, y: (r.top - box.top) * mm, w: r.width * mm, h: r.height * mm, url: el.dataset.pdfLink ?? "" };
            });
            const c = await html2canvas(h, { scale: tune.scale, backgroundColor: "#ffffff", useCORS: true, logging: false, windowWidth: mod.BRIDGE_W });
            return { jpeg: c.toDataURL("image/jpeg", tune.quality), links: areas.filter((a) => a.url && a.w > 0 && a.h > 0) };
          }, imageTimeoutMs),
        );
      }
      return out;
    } catch {
      bridgeCache.delete(key);
      return [];
    }
  })();
  bridgeCache.set(key, job);
  return job;
}

/** "20 Jun 2026" from the sheet's ISO date; "" when it is missing or unreadable. */
function editionOf(iso: string): string {
  const d = new Date(iso);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
}

/** The diagrams registry loads only when a PDF with solutions is actually produced. */
async function loadSolutionFigureRenderer(): Promise<RenderSolutionFigure | undefined> {
  try {
    return (await import("../../diagrams/printSolutionFigure")).renderPrintSolutionFigure;
  } catch {
    return undefined; // honest: no solution figures rather than no PDF
  }
}

/**
 * Render + download one worksheet PDF (questions-only or answer-key) as a real
 * file. Returns the filename saved (handy for tests / telemetry).
 */
export async function exportWorksheetPdf(
  ws: PersistedWorksheet,
  kind: "questions" | "answers",
  code?: string,
  opts?: WorksheetPdfOptions & {
    /** PDF-FEEDBACK-1: (0, pages) once the page count is known, then (k, pages) after page k. */
    onProgress?: PdfProgressFn;
  },
): Promise<string> {
  const suffix = kind === "answers" ? "answer-key" : "questions";
  const filename = opts?.filename || `lazytopper-${slug(ws.title)}-${codeToken(code)}${suffix}.pdf`;
  const renderSolutionFigure = kind === "answers" ? await loadSolutionFigureRenderer() : undefined;
  // CHIPS-2027-1: a Class 12 paper's trend chips read their data synchronously while the PDF renders (Class 10: nothing loads).
  if (ws.grade === "12") await preloadC12TrendTagsFor(ws.questions.map((q) => q.id));
  return renderElementToPdf(
    createElement(WorksheetPrintDoc, { ws, kind, code, renderSolutionFigure, watermark: true /* WM-LIGHT-1: paid pack copies carry it too (owner, 12 Dec 2026) */, packFile: Boolean(opts?.licensee) && !opts?.sample, ...(opts?.template ? { templateMode: true } : {}), ...(opts?.sample?.full ? { noEndCta: true } : {}) }),
    filename,
    {
      ...opts,
      edition: editionOf(ws.createdAt),
      runningHeader: `${ws.subject} \u00b7 ${ws.title} \u00b7 ${kind === "answers" ? "Answer key" : "Questions"}`,
      // GRADE-ROUTE-2: every newly generated Worksheet / Chapter Test / Full Mock PDF names its paper in its metadata;
      // the questions sheet (the one that is written on and uploaded) also carries a small QR. BRIDGE-PDF-1: paid pack papers too
      // (owner 8 Nov 20:17); free samples stay untouched.
      ...(code && !opts?.sample ? { paperCode: code, paperQr: kind === "questions" } : {}),
      // C12-TS-RUNNER-1: a Class 12 paper's matrices are drawn as browser-made images (katexPrintImages).
      ...(ws.grade === "12" ? { mathImages: true } : {}),
      // CHEM-PAPERS-1: a Chemistry paper never prints a page holding only a question's writing lines.
      // PHYS-PRODUCT-1: a Physics paper likewise (the same 70-mark D / E paper); BIO-PRODUCT-1: a Biology paper too.
      ...(ws.subject === "Chemistry" || ws.subject === "Physics" || ws.subject === "Biology" ? { dropRulesOnlyTail: true } : {}),
    },
  );
}

/** BRIDGE-CODES-1 round 3 - one paper inside a multi-paper file. */
export interface PdfPaperSet {
  ws: PersistedWorksheet;
  /** The set's own pack code: printed in its header, and (questions) in its QR on each of its pages. */
  code: string;
}

/** JPEG quality of a several-paper file's body pages (review 1643: 0.95 -> 0.80 at the same 2x scale). */
export const SETS_BODY_JPEG_QUALITY = 0.8;
/**
 * Raster scale of a several-paper file's body pages (owner 8 Nov 23:30: "yes, but ensure that print quality is good" - slightly
 * lower resolution so a CBQ part stays small). 1.5x = 1140 px over the 186 mm print width (~156 px/inch at A4); the code QR is drawn
 * as vector squares by the page chrome, so it is unaffected. See the print-quality crops in the PR (300 dpi, A4).
 */
export const SETS_RASTER_SCALE = 1.5;

/**
 * PACK-PDF-SIZE-1 (owner 28 Nov 2026): a pack TEMPLATE page is a full-page JPEG; at scale 2 / quality 0.95 a Science chapter ZIP
 * reached ~200 MB and a phone buyer could not download it. LOSSY option (off, TEMPLATE_LOSSY_TUNING): templates (and only templates, `opts.template`) are rasterised at 1.56x
 * (a 794 px page -> ~1240 px, ~150 dpi on A4) and JPEG quality 0.62, and the PDF streams are Flate-compressed (jsPDF `compress`).
 * Measured on a real chapter: 210 MB -> ~69 MB, text still crisp at phone and print size. The browser-built (non-template) paths keep
 * their own scale/quality. Kill switch: set TEMPLATE_SIZE_TUNING = false and re-publish the templates.
 */
export const TEMPLATE_SIZE_TUNING = true;
/**
 * LOSSY step (resample + lower JPEG quality). OFF: owner ruling 28 Nov 12:29 "don't reduce the quality" - it ships only with the
 * owner's sign-off. The lossless step (jsPDF Flate compression of the raw images/streams) is TEMPLATE_SIZE_TUNING alone.
 */
export const TEMPLATE_LOSSY_TUNING = false;
export const TEMPLATE_RASTER_SCALE = 1.56;
export const TEMPLATE_JPEG_QUALITY = 0.62;
/** Raster scale / JPEG quality for a render: the size-tuned pair for a template, else the caller's own. */
export function rasterTuning(isTemplate: boolean, scale: number, quality: number): { scale: number; quality: number } {
  if (!isTemplate || !TEMPLATE_SIZE_TUNING || !TEMPLATE_LOSSY_TUNING) return { scale, quality };
  return { scale: Math.min(scale, TEMPLATE_RASTER_SCALE), quality: Math.min(quality, TEMPLATE_JPEG_QUALITY) };
}
/** jsPDF constructor options: Flate-compress streams (raw logo/footer images, content) for a template only. */
export function pdfCtorOptions(isTemplate: boolean): { orientation: "portrait"; unit: "mm"; format: "a4"; compress?: boolean } {
  return { orientation: "portrait", unit: "mm", format: "a4", ...(isTemplate && TEMPLATE_SIZE_TUNING ? { compress: true } : {}) };
}

/** One rasterised body page of a multi-paper file. */
interface SetPage {
  jpeg: string;
  hMm: number;
  set: number;
  /** 0 on the set's first page (its own title row is the header), then 1, 2 ... (the running header is drawn). */
  bodyIndex: number;
}

/**
 * BRIDGE-CODES-1 round 3 (owner ruling 8 Nov 2026 21:20: "One pdf per chapter") - ONE PDF holding several papers (a CBQ Pack
 * chapter's sets) in order: the cover once, BRIDGE-PDF-1's pages 2-3 once, then each paper rendered by the same WorksheetPrintDoc as a
 * single paper, STARTING ON A NEW PAGE with its own title row and printed code; on a questions file each of its pages carries ITS OWN
 * QR (the pack placement, PACK_QR_GEOMETRY), so a photo of any page names the right set. Page numbers run across the whole file.
 * The file's metadata names NO paper code: one Title/Keywords code would send every upload of every set to the first one.
 *
 * A pure addition next to `exportWorksheetPdf` (its single-paper path, renderElementToPdf, is unchanged); it reuses the same
 * host, atoms, slicing and chrome. Each set is rasterised in its own host and turned into page JPEGs at once, so only one set's
 * canvas is alive at a time (low-end phones). A free sample (`opts.sample`) is the FIRST set's first page only.
 */
export async function exportWorksheetSetsPdf(
  sets: readonly PdfPaperSet[],
  kind: "questions" | "answers",
  opts: WorksheetPdfOptions & {
    /** Called as each set starts rendering (1-based), so the download button can say "Preparing… set k of n". */
    onProgress?: (set: number, of: number) => void;
    /** Test / measurement seam: the body raster scale (default SETS_RASTER_SCALE). */
    rasterScale?: number;
  } = {},
): Promise<string> {
  if (sets.length === 0) throw new Error("no_paper_sets");
  const filename = opts.filename || `lazytopper-${slug(sets[0].ws.title)}-${kind === "answers" ? "answer-key" : "questions"}.pdf`;
  const renderSolutionFigure = kind === "answers" ? await loadSolutionFigureRenderer() : undefined;
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  const edition = editionOf(sets[0].ws.createdAt);
  const withQr = kind === "questions" && !opts.sample;
  const base: CoreOptions = { ...opts, edition, paperQr: withQr };

  let coverJpeg: string | null = null;
  if (opts.cover && !opts.sample) {
    const { PrintCover, COVER_W } = await import("./PrintCover");
    const cover = opts.cover;
    coverJpeg = await withHost(COVER_W, createElement(PrintCover, {
      ...cover,
      licenseeLine: opts.licensee ? licenseeLine(opts.licensee) : undefined,
      edition,
      paidAtMs: opts.paidAtMs,
      ...(opts.template ? templateCoverProps() : {}),
    }), async (coverHost) => {
      const tune = rasterTuning(Boolean(opts.template), 2, SETS_BODY_JPEG_QUALITY);
      const c = await html2canvas(coverHost, { scale: tune.scale, backgroundColor: "#ffffff", useCORS: true, logging: false, windowWidth: COVER_W });
      if (opts.template) recordCoverMarks(opts.template.marks, coverHost);
      // a several-paper file's cover: the same quality as its body pages (a CBQ part stays small; owner 8 Nov 22:45)
      return c.toDataURL("image/jpeg", tune.quality);
    });
  }
  const coverJpeg2 = coverJpeg && opts.template && opts.cover ? await renderTemplateCover2(opts.cover, opts.template.marks, html2canvas, SETS_BODY_JPEG_QUALITY) : null;
  const bridgePages = coverJpeg && opts.bridge && !opts.sample ? await bridgePagesOf(opts, html2canvas) : [];

  const geom = pageGeometry(base);
  const imgW = PAGE_W - MARGIN_X * 2;
  const usableH = PAGE_H - geom.top - geom.footerH;
  const pages: SetPage[] = [];
  const todo = opts.sample ? sets.slice(0, 1) : sets;
  const setsTune = rasterTuning(Boolean(opts.template), opts.rasterScale ?? SETS_RASTER_SCALE, SETS_BODY_JPEG_QUALITY);
  for (let si = 0; si < todo.length; si += 1) {
    const { ws, code } = todo[si];
    try {
      opts.onProgress?.(si + 1, todo.length);
    } catch {
      /* a progress listener never stops the PDF */
    }
    const element = createElement(WorksheetPrintDoc, {
      ws, kind, code, renderSolutionFigure, watermark: true /* WM-LIGHT-1 */, packFile: Boolean(opts.licensee) && !opts.sample,
      ...(opts.template ? { templateMode: true } : {}),
    });
    await withHost(HOST_WIDTH, element, async (host) => {
      const atomsCss = collectPrintAtoms(host);
      // PAY-PHONE-1 (print), as renderElementToPdf: a question's stem and its options never split across a page break.
      const top0 = host.getBoundingClientRect().top;
      host.querySelectorAll(".lt-wsp__q").forEach((q) => {
        const r = q.getBoundingClientRect();
        atomsCss.push({ top: r.top - top0, bottom: r.bottom - top0 });
      });
      const hostH = host.getBoundingClientRect().height;
      // PDF-FEEDBACK-1 (C): each set goes through the SAME banded capture as a single paper, so a long set (a CBQ chapter part) is
      // never squeezed into one over-budget canvas that comes back blank. A set that fits is captured in one piece, as before.
      const body = await captureBody(html2canvas as unknown as CaptureFn, host, hostH, setsTune.scale);
      const canvas = { width: body.width, height: body.height };
      const pxPerMm = canvas.width / imgW || 1;
      const sliceHpx = Math.max(1, Math.floor(usableH * pxPerMm));
      const yScale = hostH > 0 ? canvas.height / hostH : 1;
      const atoms = atomsCss.map((a) => ({ top: a.top * yScale, bottom: a.bottom * yScale }));
      const slices = planSlices(atoms, canvas.height, sliceHpx);
      // A slice that starts below the last printed unit holds only the sheet's bottom padding: inside a several-paper file that
      // would be a blank page between two sets, so it is not emitted (the next set starts on the following page anyway).
      const contentEnd = atoms.reduce((m, a) => Math.max(m, a.bottom), 0);
      let n = opts.sample ? 1 : Math.max(1, slices.length);
      while (n > 1 && contentEnd > 0 && Math.round(slices[n - 1].y) >= contentEnd - 1) n -= 1;
      if (opts.template) {
        recordBodyMarks(opts.template.marks, host, { slices, yScale, pxPerMm, topMm: geom.top, firstPage: (coverJpeg ? 1 : 0) + bridgePages.length + pages.length + 1, set: si });
      }
      // integer page edges from ONE rounding of each cut (page p spans edges[p]..edges[p+1]), as the single-paper core
      const edges: number[] = [0];
      for (let page = 0; page < n; page += 1) {
        const yPx = edges[page];
        const nextY = page + 1 < slices.length ? Math.round(slices[page + 1].y) : canvas.height;
        edges.push(yPx + Math.max(1, Math.min(nextY, canvas.height) - yPx));
      }
      await eachBodyPage(html2canvas as unknown as CaptureFn, host, body, edges, setsTune.scale, (page, slice, hPx) => {
        // Review 1643: 0.80 at the same scale (2x) - about 40% smaller than 0.95 with no visible loss; the QR is drawn as vector
        // squares by the page chrome, never through this JPEG.
        const jpeg = assertJpeg(slice.toDataURL("image/jpeg", opts.sample ? 0.78 : setsTune.quality), `set ${si + 1} page ${page + 1}`);
        pages.push({ jpeg, hMm: hPx / pxPerMm, set: si, bodyIndex: page });
      });
      // Release this set's raster before the next set is drawn.
      if (body.whole) {
        body.whole.width = 0;
        body.whole.height = 0;
      }
    });
  }

  const pdf = new jsPDF(pdfCtorOptions(Boolean(opts.template)));
  if (opts.sample) pdf.setProperties({ title: "LazyTopper free sample page", subject: opts.sample.meta ?? "", author: "LazyTopper" });
  const qrs = withQr ? await Promise.all(todo.map((t) => buildPaperQrMatrix(t.code))) : todo.map(() => null);
  const offset = (coverJpeg ? 1 : 0) + bridgePages.length;
  const totalPages = pages.length + offset;
  if (opts.template) recordFooterMarks(opts.template.marks, geom, withQr, offset, totalPages);
  const brand = totalPages > 1 ? await loadBrandDataUrls() : null;
  if (coverJpeg) pdf.addImage(coverJpeg, "JPEG", 0, 0, PAGE_W, PAGE_H);
  for (const bp of bridgePages) {
    pdf.addPage();
    if (bp.jpeg) pdf.addImage(bp.jpeg, "JPEG", 0, 0, PAGE_W, PAGE_H);
    if (typeof pdf.link === "function") for (const l of bp.links) pdf.link(l.x, l.y, l.w, l.h, { url: l.url });
  }
  pages.forEach((pg, i) => {
    if (i > 0 || coverJpeg) pdf.addPage();
    pdf.addImage(pg.jpeg, "JPEG", MARGIN_X, geom.top, imgW, pg.hMm);
    const { ws, code } = todo[pg.set];
    const setOpts: CoreOptions = {
      ...base,
      paperCode: code,
      runningHeader: `${ws.subject} \u00b7 ${ws.title} \u00b7 ${kind === "answers" ? "Answer key" : "Questions"}`,
    };
    drawChrome(pdf, i + 1 + offset, totalPages, pg.bodyIndex, setOpts, brand, qrs[pg.set] ?? null);
  });
  if (coverJpeg2) {
    pdf.addPage();
    pdf.addImage(coverJpeg2, "JPEG", 0, 0, PAGE_W, PAGE_H);
  }
  savePdfDoc(pdf, filename); // DOWNLOAD-ROBUST-1: the one download path (services/downloadFile.ts)
  return filename;
}

/** GRADED-SHEET-V2 (design 1) - a graded sheet's running header with no part repeated: a part another part already contains
 *  is dropped ("Science · Science · Full Mock 3" -> "Science · Full Mock 3"; "Answer Checker · Real Numbers · Answer Checker
 *  paper" -> "Real Numbers · Answer Checker paper"). Exported for its test. */
export function gradedRunningHeader(parts: ReadonlyArray<string | null | undefined>): string {
  const xs = parts.map((p) => String(p ?? "").trim()).filter(Boolean);
  const kept = xs.filter((p, i) => !xs.some((o, j) => j !== i && o.toLowerCase() !== p.toLowerCase() && o.toLowerCase().includes(p.toLowerCase())));
  return kept.filter((p, i) => kept.findIndex((o) => o.toLowerCase() === p.toLowerCase()) === i).join(" \u00b7 ");
}

/**
 * PR-A: render + download the BRANDED GRADED sheet. Renders the SAME grade
 * `response` already on screen (a snapshot, never a re-grade — honesty §2(3)) via
 * the shared html2canvas → jsPDF path. `name`/`code` are the worksheet's
 * nomenclature; `coaching` is the product-voice footer line.
 */
export async function exportGradedWorksheetPdf(args: {
  ws: PersistedWorksheet;
  response: WorksheetGradeResponse;
  name: string;
  code: string;
  coaching: string;
  /** QP-GRADED-SHEET-1 — optional header word ("Quick Practice"); absent ⇒ the doc's "Worksheet",
   *  so every existing caller renders exactly as before. */
  kindLabel?: string;
  /** SHEET-HEADER-1 — when the answers were marked (ms or ISO); absent ⇒ the sheet prints no date. */
  gradedAt?: number | string | null;
  /** PDF-FEEDBACK-1 - (0, pages) once the page count is known, then (k, pages) after page k: the button's "page X of N". */
  onProgress?: PdfProgressFn;
  /** PDF-TEXT-1 - "raster" forces the PDF-LIGHT-1 palette raster (comparison harness / tests); absent: text, raster as fallback. */
  render?: "raster";
}): Promise<string> {
  const { ws, response, name, code, kindLabel, gradedAt, onProgress } = args;
  const coaching = ws.grade === "12" ? class12CoachingLine(args.coaching) : args.coaching;
  const filename = `lazytopper-${slug(name || ws.title)}-${codeToken(code)}graded.pdf`;
  if (ws.grade === "12") await preloadC12TrendTagsFor(ws.questions.map((q) => q.id));
  return renderElementToPdf(
    createElement(WorksheetGradedPrintDoc, {
      ws, response, name, code, coaching, renderSolutionFigure: await loadSolutionFigureRenderer(),
      ...(kindLabel ? { kindLabel } : {}),
      ...(gradedAt !== undefined && gradedAt !== null ? { gradedAt } : {}),
    }),
    filename,
    { runningHeader: gradedRunningHeader([ws.subject, name || ws.title, "Graded sheet"]), lightPages: true, trimTail: true, textPages: args.render !== "raster", ...(onProgress ? { onProgress } : {}), ...(ws.grade === "12" ? { mathImages: true } : {}) },
  );
}

/** C12-TS-RUNNER-1 - Class 12 has no chapter practice: the graded sheet's "practise ... until the method is yours" reads as revising and
 *  taking the next paper. Grade-12 papers only; every Class 10 line is untouched. */
export function class12CoachingLine(line: string): string {
  return String(line ?? "")
    .replace(/\bpractise (.+?) until the method is yours/g, "revise $1, then take the next paper")
    .replace(/^Practise the chapters that cost you marks\.?$/, "Revise the chapters that cost you marks, then take the next paper.");
}

/**
 * Render + download the branded Check & Improve GRADED solution sheet. Reuses the
 * SAME shared html2canvas → jsPDF core (`renderElementToPdf`) as the worksheet
 * export, so the two stay visually consistent (a bridge toward the Universal
 * <ResultsScorecard>). Renders the grade already on screen — a snapshot, never a
 * re-grade. Works for both the single-question and multi-question C&I paths (the
 * caller normalises either into `CheckImproveGradedPrintDocProps.questions`).
 */
export async function exportGradedCheckImprovePdf(
  props: CheckImproveGradedPrintDocProps,
  opts: { onProgress?: PdfProgressFn; render?: "raster" } = {},
): Promise<string> {
  const filename = `lazytopper-${slug(props.name || props.code || "check-improve")}-graded.pdf`;
  return renderElementToPdf(createElement(CheckImproveGradedPrintDoc, props), filename, {
    runningHeader: gradedRunningHeader([props.productLabel || "Answer Checker", props.name || props.code || "Graded sheet"]),
    lightPages: true,
    trimTail: true,
    textPages: opts.render !== "raster",
    ...(opts.onProgress ? { onProgress: opts.onProgress } : {}),
  });
}

/** IQ-RESULTS-2 - the ONE stored-result builder, reachable from this (tap-loaded) module so a caller
 *  that prints a stored Answer Checker result needs no second chunk. Same function, re-exported. */
export { storedCheckImprovePrintProps } from "../checkimprove/CheckImproveGradedPrintDoc";
