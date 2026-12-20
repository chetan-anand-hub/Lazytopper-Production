// src/components/worksheet/pdfTextSheet.ts
//
// PDF-TEXT-1 (owner ruling 9 Dec 2026: "real-text PDFs ... but ensure readability and quality doesn't degrade") - draws a laid-out
// graded sheet into jsPDF as REAL TEXT and VECTOR SHAPES instead of one picture per page:
//
//   1. the sheet is laid out in the offscreen host (worksheetPdfExport.ts withHost) with the PDF's own font files (pdfTextFonts.ts),
//      kerning and ligatures off, so every glyph the browser placed is a glyph jsPDF can place at the same advance;
//   2. the host's DOM is walked once into a display list, in paint order: box fills (flat colour or a vertical gradient), borders and
//      rounded corners as vector paths; text LINE BY LINE at the position the browser laid it out (Range rects), in the embedded
//      font, at the computed size / weight / colour, the line's measured width fitted exactly with the character spacing;
//   3. whatever cannot be drawn faithfully as text and shapes is an IMAGE "island" cut from a html2canvas capture of the same host:
//      KaTeX maths, an element with a shadow / transform / filter / pseudo-element / list marker / clipped overflow, a text line in a
//      family the PDF does not carry or with a glyph the font lacks. <img> elements (the logo, question figures) are drawn from
//      their own pixels at 3x. Detected, never guessed: each island records why.
//   4. the page cuts are the raster path's own (collectPrintAtoms + planSlices in worksheetPdfExport.ts): this module only draws
//      the display list into each page's window.
//
// A sheet the walker judges it cannot do faithfully (DisplayList.refusal) is handed back to the raster path by the caller
// (worksheetPdfExport.ts), as is any sheet whose text path throws. The text is selectable and searchable (jsPDF embeds the
// subset font with a ToUnicode map).

import type { jsPDF as JsPdf } from "jspdf";
import {
  PDF_BODY_FAMILY,
  PDF_FACES,
  PDF_FALLBACK_FACES,
  PDF_FALLBACK_LIST,
  PDF_HEAD_FAMILY,
  bytesToBase64,
  fallbacksFor,
  installPdfFaces,
  matchFace,
  pdfFamilyOf,
  type LoadedFace,
  type PdfFace,
} from "./pdfTextFonts";

/** The on-intent preload of a results screen (pdfPreload.ts) warms the common faces through this (already-fetched) chunk. */
export { prefetchCommonPdfFaces } from "./pdfTextFonts";
import { canDeflate, deflate, INDEXED_FORMAT, packIndexedImage, quantizePageAsync } from "./pdfIndexedPage";

type RGB = [number, number, number];

/** The class put on the offscreen host while the text path lays it out. */
export const PDF_TEXT_HOST_CLASS = "lt-pdftext";

/**
 * The host's text is laid out with the font's plain advances (no kerning, ligatures or contextual alternates - jsPDF draws none of
 * them) and no synthesised bold/italic. KaTeX keeps its own fonts and features (it is drawn as an image). The sheet's own two font
 * variables are pointed at the PDF faces on its root element(s) inline (PDF_FONT_VARS) - never by a `.lt-gp` rule here: that
 * namespace's ONE stylesheet is GRADED_SHEET_CSS (gradedSheetCssNamespace.test.ts).
 */
export const PDF_TEXT_HOST_CSS = `
.${PDF_TEXT_HOST_CLASS} :not(.katex, .katex *) { font-kerning: none; font-variant-ligatures: none; font-feature-settings: "kern" 0, "liga" 0, "calt" 0, "clig" 0; font-synthesis: none; }
`;
/** The graded sheet's font variables (GRADED_SHEET_CSS --gp-fb body / --gp-fd headings), set inline on its root while it prints. */
export const PDF_FONT_VARS: ReadonlyArray<[string, string]> = [
  ["--gp-fb", `"${PDF_BODY_FAMILY}", ${PDF_FALLBACK_LIST}, sans-serif`],
  ["--gp-fd", `"${PDF_HEAD_FAMILY}", ${PDF_FALLBACK_LIST}, serif`],
];
/** The graded sheet's root(s): the elements that define the two font variables. */
const SHEET_ROOT_SELECTOR = ".lt-gp";

/** The raster scale of the KaTeX / special-element crops: 3x = ~310 dpi across the A4 text width (the page raster was 2x). */
export const ISLAND_SCALE = 3;
/** The raster scale an <img> is redrawn at (its own pixels permitting). */
export const IMAGE_SCALE = 3;
/** Past this share of the sheet's area in islands, the sheet is mostly pictures: the raster path makes it instead. */
export const MAX_ISLAND_SHARE = 0.5;
/** Past this share of text lines that could not be fitted (drawn as islands instead), something is off with the font: raster. */
export const MAX_UNFIT_LINE_SHARE = 0.15;
/** A line whose measured width differs from the font's own width by more than this (em per glyph) was not laid out in that font. */
export const FIT_TOLERANCE_EM = 0.08;

// ---------------------------------------------------------------------------------------------------------------------------------
// Font tables (cmap + hmtx): which code points a face holds, and its advances (the fit check before anything is drawn)

export interface FontMetrics {
  unitsPerEm: number;
  /** Advance width in font units of the glyph for `cp`, or -1 when the font has no glyph for it. */
  advance(cp: number): number;
}

export function parseFontMetrics(bytes: Uint8Array): FontMetrics {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const numTables = dv.getUint16(4);
  const tables = new Map<string, number>();
  for (let i = 0; i < numTables; i += 1) {
    const rec = 12 + i * 16;
    const tag = String.fromCharCode(bytes[rec], bytes[rec + 1], bytes[rec + 2], bytes[rec + 3]);
    tables.set(tag, dv.getUint32(rec + 8));
  }
  const need = (t: string) => {
    const off = tables.get(t);
    if (off === undefined) throw new Error(`pdf_font_no_${t}`);
    return off;
  };
  const head = need("head");
  const unitsPerEm = dv.getUint16(head + 18);
  const hhea = need("hhea");
  const numHMetrics = dv.getUint16(hhea + 34);
  const hmtx = need("hmtx");
  const advOf = (gid: number) => dv.getUint16(hmtx + 4 * Math.min(gid, numHMetrics - 1));
  const cmap = need("cmap");
  const n = dv.getUint16(cmap + 2);
  let sub4 = -1;
  let sub12 = -1;
  for (let i = 0; i < n; i += 1) {
    const pid = dv.getUint16(cmap + 4 + i * 8);
    const eid = dv.getUint16(cmap + 6 + i * 8);
    const off = cmap + dv.getUint32(cmap + 8 + i * 8);
    const fmt = dv.getUint16(off);
    if (fmt === 12 && (pid === 0 || (pid === 3 && eid === 10))) sub12 = off;
    if (fmt === 4 && (pid === 0 || (pid === 3 && eid === 1))) sub4 = off;
  }
  const glyphs = new Map<number, number>();
  if (sub12 >= 0) {
    const groups = dv.getUint32(sub12 + 12);
    for (let g = 0; g < groups; g += 1) {
      const o = sub12 + 16 + g * 12;
      const start = dv.getUint32(o);
      const end = dv.getUint32(o + 4);
      const gid0 = dv.getUint32(o + 8);
      for (let c = start; c <= end && c - start < 0x10000; c += 1) glyphs.set(c, gid0 + (c - start));
    }
  } else if (sub4 >= 0) {
    const segX2 = dv.getUint16(sub4 + 6);
    const ends = sub4 + 14;
    const starts = ends + segX2 + 2;
    const deltas = starts + segX2;
    const ranges = deltas + segX2;
    for (let s = 0; s < segX2 / 2; s += 1) {
      const end = dv.getUint16(ends + 2 * s);
      const start = dv.getUint16(starts + 2 * s);
      const delta = dv.getInt16(deltas + 2 * s);
      const ro = dv.getUint16(ranges + 2 * s);
      for (let c = start; c <= end && c !== 0xffff; c += 1) {
        let gid: number;
        if (ro === 0) gid = (c + delta) & 0xffff;
        else {
          const at = ranges + 2 * s + ro + 2 * (c - start);
          gid = dv.getUint16(at);
          if (gid !== 0) gid = (gid + delta) & 0xffff;
        }
        if (gid !== 0) glyphs.set(c, gid);
      }
    }
  } else throw new Error("pdf_font_no_unicode_cmap");
  return {
    unitsPerEm,
    advance(cp: number): number {
      const gid = glyphs.get(cp);
      return gid === undefined ? -1 : advOf(gid);
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------------------------
// CSS values

/** "rgb(1, 2, 3)" / "rgba(1, 2, 3, 0.5)" / "rgb(1 2 3 / 50%)" / "transparent" -> colour + alpha (null: not a colour we read). */
export function parseCssColor(s: string): { rgb: RGB; a: number } | null {
  const t = s.trim();
  if (t === "transparent") return { rgb: [0, 0, 0], a: 0 };
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/.exec(t);
  if (!m) return null;
  const a = m[4] === undefined ? 1 : Number(m[4]) / (m[5] ? 100 : 1);
  return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], a: Math.max(0, Math.min(1, a)) };
}

/** `c` at alpha `a` over `under` (an opaque colour). */
export function blend(c: RGB, a: number, under: RGB): RGB {
  if (a >= 1) return c;
  return [0, 1, 2].map((i) => Math.round(c[i] * a + under[i] * (1 - a))) as RGB;
}

/** A computed `linear-gradient(...)` running top to bottom with colour stops; null for anything else (an island then). */
export function parseVerticalGradient(s: string): Array<{ at: number; c: { rgb: RGB; a: number } }> | null {
  const m = /^linear-gradient\((.*)\)$/.exec(s.trim());
  if (!m) return null;
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of m[1]) {
    if (ch === "(") depth += 1;
    if (ch === ")") depth -= 1;
    if (ch === "," && depth === 0) {
      parts.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  parts.push(cur.trim());
  if (parts.length && /^(180deg|to bottom)$/.test(parts[0])) parts.shift();
  if (parts.length < 2) return null;
  const stops: Array<{ at: number; c: { rgb: RGB; a: number } }> = [];
  for (let i = 0; i < parts.length; i += 1) {
    const pm = /^(rgba?\([^)]*\))(?:\s+([\d.]+)%)?$/.exec(parts[i]);
    if (!pm) return null;
    const c = parseCssColor(pm[1]);
    if (!c) return null;
    stops.push({ at: pm[2] !== undefined ? Number(pm[2]) / 100 : i / (parts.length - 1), c });
  }
  return stops;
}

function gradientAt(stops: ReadonlyArray<{ at: number; c: { rgb: RGB; a: number } }>, t: number): { rgb: RGB; a: number } {
  if (t <= stops[0].at) return stops[0].c;
  for (let i = 1; i < stops.length; i += 1) {
    if (t <= stops[i].at) {
      const a = stops[i - 1];
      const b = stops[i];
      const f = b.at > a.at ? (t - a.at) / (b.at - a.at) : 1;
      return { rgb: [0, 1, 2].map((k) => a.c.rgb[k] + (b.c.rgb[k] - a.c.rgb[k]) * f) as RGB, a: a.c.a + (b.c.a - a.c.a) * f };
    }
  }
  return stops[stops.length - 1].c;
}

/** One corner's radii (CSS px) from a computed `border-*-radius` ("8px", "8px 4px", "50%"). */
function cornerRadius(v: string, w: number, h: number): [number, number] {
  const parts = v.trim().split(/\s+/);
  const one = (p: string | undefined, of: number) => (!p ? 0 : p.endsWith("%") ? (parseFloat(p) / 100) * of : parseFloat(p) || 0);
  const rx = one(parts[0], w);
  return [rx, parts.length > 1 ? one(parts[1], h) : one(parts[0], h)];
}

/** [tl, tr, br, bl] radii [rx, ry], scaled down as CSS does when adjacent radii overlap. */
export function boxRadii(cs: Pick<CSSStyleDeclaration, "borderTopLeftRadius" | "borderTopRightRadius" | "borderBottomRightRadius" | "borderBottomLeftRadius">, w: number, h: number): Array<[number, number]> {
  const r = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => cornerRadius(v || "0", w, h));
  const f = Math.min(1, w / Math.max(1e-6, r[0][0] + r[1][0]), w / Math.max(1e-6, r[3][0] + r[2][0]), h / Math.max(1e-6, r[0][1] + r[3][1]), h / Math.max(1e-6, r[1][1] + r[2][1]));
  return f < 1 ? r.map(([x, y]) => [x * f, y * f] as [number, number]) : r;
}

// ---------------------------------------------------------------------------------------------------------------------------------
// The display list

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Maps CSS px (relative to the host) to mm on the current page. */
export interface PageMap {
  x(css: number): number;
  y(css: number): number;
  /** mm per CSS px. */
  k: number;
}

type Shape =
  | { kind: "fill"; box: Box; radii: Array<[number, number]>; rgb: RGB }
  | { kind: "gradient"; box: Box; radii: Array<[number, number]>; stops: Array<{ at: number; rgb: RGB }> }
  | { kind: "ring"; outer: Box; outerRadii: Array<[number, number]>; inner: Box; innerRadii: Array<[number, number]>; rgb: RGB }
  | { kind: "dashed"; box: Box; radii: Array<[number, number]>; width: number; rgb: RGB; dash: number[] }
  /** Solid borders on SOME sides of a rounded box: the side strips, clipped to the box's outer rounded edge. */
  | { kind: "clipped"; clip: Box; radii: Array<[number, number]>; strips: Array<{ box: Box; rgb: RGB }> };

export interface TextRun {
  kind: "text";
  face: LoadedFace;
  sizePx: number;
  rgb: RGB;
  text: string;
  /** Left edge, baseline and measured width (CSS px, host-relative). */
  x: number;
  baseline: number;
  width: number;
  top: number;
  bottom: number;
}

export interface Island {
  kind: "island";
  why: string;
  box: Box;
  /** "img": drawn from the element's own pixels; "svg": the inline SVG redrawn from its own markup (identical icons share one image);
   *  "crop": cut from the html2canvas capture of the host. */
  source: "img" | "svg" | "crop";
  el: Element;
  radii?: Array<[number, number]>;
  /** The opaque colour under the island (an <img> is flattened onto it, so it can be stored without an alpha channel). */
  under?: RGB;
  /** Filled by rasterizeIslands. */
  image?: { data: Uint8Array | string; format: string; alias: string };
}

export type Item = ({ kind: "shape"; top: number; bottom: number } & { shape: Shape }) | TextRun | Island;

export interface DisplayList {
  items: Item[];
  hostWidth: number;
  hostHeight: number;
  /** Why the sheet should go to the raster path instead (null: the text path can do it). */
  refusal: string | null;
  stats: { lines: number; unfitLines: number; islands: number; islandShare: number; chars: number; drawnChars: number; reasons: Record<string, number>; largest: string[]; unfit: string[] };
}

interface Ctx {
  opacity: number;
  /** The opaque colour under this element's content (for blending translucent colours). */
  bg: RGB;
}

const ISLAND_TAGS = new Set(["SVG", "CANVAS", "VIDEO", "IFRAME", "OBJECT", "EMBED", "INPUT", "TEXTAREA", "SELECT", "BUTTON", "PICTURE", "MATH"]);
const SKIP_TAGS = new Set(["STYLE", "SCRIPT", "TEMPLATE", "NOSCRIPT", "HEAD", "META", "LINK"]);

function islandReason(el: Element, cs: CSSStyleDeclaration): string | null {
  const tag = el.tagName.toUpperCase();
  if (tag === "IMG") return "img";
  if (ISLAND_TAGS.has(tag)) return `tag:${tag.toLowerCase()}`;
  if (el.classList.contains("katex") || el.classList.contains("katex-display")) return "math";
  if (cs.transform && cs.transform !== "none") return "transform";
  if (cs.filter && cs.filter !== "none") return "filter";
  if (cs.boxShadow && cs.boxShadow !== "none") return "box-shadow";
  if (cs.textShadow && cs.textShadow !== "none") return "text-shadow";
  if (cs.clipPath && cs.clipPath !== "none") return "clip-path";
  if (cs.mixBlendMode && cs.mixBlendMode !== "normal") return "blend";
  if (cs.writingMode && cs.writingMode !== "horizontal-tb") return "writing-mode";
  if (cs.backgroundImage && cs.backgroundImage !== "none" && !parseVerticalGradient(cs.backgroundImage)) return "background-image";
  if (cs.textDecorationLine && cs.textDecorationLine !== "none") return "text-decoration";
  if (cs.display === "list-item" && cs.listStyleType !== "none") return "list-marker";
  if (cs.textOverflow === "ellipsis") return "ellipsis";
  for (const pseudo of ["::before", "::after"]) {
    const c = getComputedStyle(el, pseudo).content;
    if (c && c !== "none" && c !== "normal") return "pseudo-element";
  }
  const clips = (v: string) => v !== "visible" && v !== "";
  if ((clips(cs.overflowX) || clips(cs.overflowY)) && el instanceof HTMLElement && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) return "clipped-overflow";
  return null;
}

function rectBox(r: DOMRect | { left: number; top: number; width: number; height: number }, o: { left: number; top: number }): Box {
  return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
}

/** The union of an element's own and its descendants' rects (KaTeX draws outside its own box: roots, fraction bars). */
function inkBox(el: Element, o: { left: number; top: number }): Box | null {
  let l = Infinity;
  let t = Infinity;
  let r = -Infinity;
  let b = -Infinity;
  type Clip = { l: number; t: number; r: number; b: number };
  const take = (x: DOMRect, c: Clip) => {
    if (!(x.width > 0 || x.height > 0)) return;
    const xl = Math.max(x.left, c.l);
    const xt = Math.max(x.top, c.t);
    const xr = Math.min(x.right, c.r);
    const xb = Math.min(x.bottom, c.b);
    if (xr <= xl && xb <= xt) return;
    l = Math.min(l, xl);
    t = Math.min(t, xt);
    r = Math.max(r, xr);
    b = Math.max(b, xb);
  };
  // every descendant's rect, clipped by its overflow-hidden ancestors (KaTeX draws a root's line as a 400em-wide SVG inside an
  // overflow:hidden box); KaTeX's MathML copy (.katex-mathml) is clipped to nothing on screen, so only .katex-html counts
  // only what paints: text (its glyph boxes), SVG (roots, arrows) and ruled / filled boxes (fraction bars) - never KaTeX's invisible
  // struts and vertical-list spacers, which reach well above and below the maths
  const range = document.createRange();
  const visit = (e: Element, c: Clip) => {
    const cs = getComputedStyle(e);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    const paints =
      e instanceof SVGElement ||
      ["Top", "Right", "Bottom", "Left"].some((s) => cs[`border${s}Style` as "borderTopStyle"] !== "none" && (parseFloat(cs[`border${s}Width` as "borderTopWidth"]) || 0) > 0) ||
      (parseCssColor(cs.backgroundColor)?.a ?? 0) > 0;
    if (paints) for (const x of Array.from(e.getClientRects())) take(x, c);
    if (e instanceof SVGElement) return;
    for (const n of Array.from(e.childNodes)) {
      if (n.nodeType !== Node.TEXT_NODE || !(n.textContent ?? "").trim()) continue;
      range.selectNodeContents(n);
      for (const x of Array.from(range.getClientRects())) take(x, c);
    }
    let inner = c;
    if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
      const br = e.getBoundingClientRect();
      inner = { l: Math.max(c.l, br.left), t: Math.max(c.t, br.top), r: Math.min(c.r, br.right), b: Math.min(c.b, br.bottom) };
    }
    for (const ch of Array.from(e.children)) visit(ch, inner);
  };
  visit(el.querySelector(".katex-html") ?? el, { l: -Infinity, t: -Infinity, r: Infinity, b: Infinity });
  if (!Number.isFinite(l)) return null;
  // a glyph's ink may overhang its advance box (italic maths letters): a small margin all round
  const pad = 1.5;
  return { x: l - o.left - pad, y: t - o.top - pad, w: r - l + 2 * pad, h: b - t + 2 * pad };
}

function borderSide(cs: CSSStyleDeclaration, side: "Top" | "Right" | "Bottom" | "Left") {
  const style = cs[`border${side}Style` as "borderTopStyle"];
  const width = style === "none" || style === "hidden" ? 0 : parseFloat(cs[`border${side}Width` as "borderTopWidth"]) || 0;
  return { width, style, color: parseCssColor(cs[`border${side}Color` as "borderTopColor"]) };
}

function inset(b: Box, t: number, r: number, bo: number, l: number): Box {
  return { x: b.x + l, y: b.y + t, w: Math.max(0, b.w - l - r), h: Math.max(0, b.h - t - bo) };
}

function innerRadii(radii: Array<[number, number]>, t: number, r: number, b: number, l: number): Array<[number, number]> {
  return [
    [Math.max(0, radii[0][0] - l), Math.max(0, radii[0][1] - t)],
    [Math.max(0, radii[1][0] - r), Math.max(0, radii[1][1] - t)],
    [Math.max(0, radii[2][0] - r), Math.max(0, radii[2][1] - b)],
    [Math.max(0, radii[3][0] - l), Math.max(0, radii[3][1] - b)],
  ];
}

const isCollapsed = (cs: CSSStyleDeclaration) => cs.borderCollapse === "collapse" && /^table/.test(cs.display);

export interface BuildOptions {
  faces: readonly LoadedFace[];
  metrics: ReadonlyMap<string, FontMetrics>;
  /** The per-glyph fallback faces loaded for this sheet (pdfTextFonts.ts PDF_FALLBACK_FACES), in the font list's order. */
  fallbacks?: readonly LoadedFace[];
}

/**
 * Walk the laid-out host into a display list. Pure reading: the DOM is not changed (except for short-lived baseline probes).
 */
export function buildDisplayList(host: HTMLElement, opts: BuildOptions): DisplayList {
  const origin = host.getBoundingClientRect();
  const o = { left: origin.left, top: origin.top };
  const items: Item[] = [];
  const reasons: Record<string, number> = {};
  const note = (why: string) => {
    reasons[why] = (reasons[why] ?? 0) + 1;
  };
  let lines = 0;
  let unfitLines = 0;
  const unfitSamples: string[] = [];
  let chars = 0;
  let drawnChars = 0;
  let islandArea = 0;
  const range = document.createRange();
  const baselineCache = new Map<string, number>();

  /** Baseline offset from a text fragment's top for a face at a size, measured in the host itself (Chrome rounds ascents). */
  const baselineOffset = (cs: CSSStyleDeclaration): number => {
    const key = `${cs.fontFamily}|${cs.fontWeight}|${cs.fontStyle}|${cs.fontSize}`;
    const hit = baselineCache.get(key);
    if (hit !== undefined) return hit;
    const probe = document.createElement("span");
    probe.style.cssText = `position:absolute;left:0;top:0;white-space:nowrap;line-height:normal;font-family:${cs.fontFamily};font-weight:${cs.fontWeight};font-style:${cs.fontStyle};font-size:${cs.fontSize};`;
    const t = document.createTextNode("Hxg");
    const mark = document.createElement("span");
    mark.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline;";
    probe.append(t, mark);
    host.appendChild(probe);
    const r = document.createRange();
    r.selectNodeContents(t);
    const off = mark.getBoundingClientRect().bottom - r.getBoundingClientRect().top;
    probe.remove();
    baselineCache.set(key, off);
    return off;
  };

  const addIsland = (el: Element, why: string, box: Box | null, source: Island["source"], radii?: Array<[number, number]>, under?: RGB) => {
    note(why);
    if (!box || !(box.w > 0 && box.h > 0)) return;
    items.push({ kind: "island", why, box, source, el, radii, under });
    islandArea += box.w * box.h;
  };

  const countChars = (el: Element) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) chars += inkCount(n.textContent ?? "");
  };

  const addText = (node: Text, cs: CSSStyleDeclaration, ctx: Ctx) => {
    const text = node.data;
    const tokens = Array.from(text.matchAll(/[^ \t\n\r\f]+/g)).map((m) => ({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length }));
    if (tokens.length === 0) return;
    chars += inkCount(text);
    const collapse = !/^(pre|pre-wrap|break-spaces)$/.test(cs.whiteSpace);
    const family = pdfFamilyOf(cs.fontFamily);
    const italic = cs.fontStyle !== "normal";
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const face = family ? matchFace(opts.faces.filter((f) => f.family === family), weight, italic) : null;
    const sizePx = parseFloat(cs.fontSize) || 12;
    const color = parseCssColor(cs.color);
    const rgb = color ? blend(color.rgb, color.a * ctx.opacity, ctx.bg) : ([0, 0, 0] as RGB);
    const letterSpacing = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing) || 0;

    // pieces: [start, end) of the source text with one rect each, in order
    type Piece = { start: number; end: number; r: DOMRect };
    const pieces: Piece[] = [];
    const rectsOf = (s: number, e: number) => {
      range.setStart(node, s);
      range.setEnd(node, e);
      return Array.from(range.getClientRects()).filter((r) => r.width > 0 || r.height > 0);
    };
    const whole = rectsOf(tokens[0].start, tokens[tokens.length - 1].end);
    if (whole.length === 0) return; // laid out nowhere (empty / hidden): nothing to draw, nothing lost
    if (whole.length === 1) {
      // one line: the whole run is one piece... unless a token is itself split (cannot be, on one line)
      pieces.push({ start: tokens[0].start, end: tokens[tokens.length - 1].end, r: whole[0] });
    } else {
      for (const t of tokens) {
        const rs = rectsOf(t.start, t.end);
        if (rs.length === 1) pieces.push({ ...t, r: rs[0] });
        else if (rs.length > 1) {
          // a word broken across lines (overflow-wrap): per character
          for (let i = t.start; i < t.end; ) {
            const cp = text.codePointAt(i) ?? 0;
            const len = cp > 0xffff ? 2 : 1;
            const cr = rectsOf(i, i + len);
            if (cr.length) pieces.push({ start: i, end: i + len, r: cr[0] });
            i += len;
          }
        }
      }
    }
    const transform = (t: string): string => {
      if (cs.textTransform === "uppercase") return t.toUpperCase();
      if (cs.textTransform === "lowercase") return t.toLowerCase();
      if (cs.textTransform === "capitalize") return t.replace(/(^|\s)(\S)/g, (_m, a: string, b: string) => a + b.toUpperCase());
      return t;
    };
    /** What a run of the source prints: collapsible white space collapsed (where the CSS collapses it), soft hyphens (U+00AD:
     *  zero width unless a line breaks at one) dropped, the CSS text-transform applied. */
    const printed = (t: string): string => transform((collapse ? t.replace(/[ \t\n\r\f]+/g, " ") : t.replace(/\t/g, " ")).replace(/\u00ad/g, ""));
    // group the pieces into lines (same top) and draw each line as one run - or, where it needs a fallback face for some of its
    // characters (∴ ∈ ✔ ...), as one run per face, each measured on its own
    const flush = (line: Piece[]) => {
      if (line.length === 0) return;
      lines += 1;
      let raw = "";
      for (let i = 0; i < line.length; i += 1) {
        if (i > 0) {
          const gap = text.slice(line[i - 1].end, line[i].start);
          raw += collapse ? (gap.length ? " " : "") : gap;
        }
        raw += text.slice(line[i].start, line[i].end);
      }
      const str = printed(raw);
      const left = Math.min(...line.map((p) => p.r.left));
      const right = Math.max(...line.map((p) => p.r.right));
      const top = Math.min(...line.map((p) => p.r.top));
      const bottom = Math.max(...line.map((p) => p.r.bottom));
      const box = { x: left - o.left, y: top - o.top, w: right - left, h: bottom - top };
      const ink = line.reduce((s, p) => s + inkCount(text.slice(p.start, p.end)), 0);
      const lineIsland = (why: string, detail = "") => {
        unfitLines += 1;
        if (unfitSamples.length < 3) unfitSamples.push(`${why}: "${str.slice(0, 60)}"${detail}`);
        addIsland(node.parentElement ?? host, why, { x: box.x - 1, y: box.y, w: box.w + 2, h: box.h }, "crop");
        drawnChars += ink;
      };
      if (!face) return lineIsland(`font:${cs.fontFamily.split(",")[0]}`);
      if (!opts.metrics.get(face.pdfName)) return lineIsland("font:metrics");
      // the face each character is drawn in: the sheet's face, else the first fallback that has it (the browser's own order)
      const chain = [face, ...(opts.fallbacks ?? [])];
      const faceOf = (cp: number): LoadedFace | null => chain.find((f) => (opts.metrics.get(f.pdfName)?.advance(cp) ?? -1) >= 0) ?? null;
      let mixed = false;
      for (const ch of str) {
        if (ch === " ") continue;
        const f = faceOf(ch.codePointAt(0) ?? 0);
        if (!f) return lineIsland(`glyph-missing:U+${(ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`);
        if (f !== face) mixed = true;
      }
      const misfit = (f: LoadedFace, t: string, w: number): string | null => runMisfit(opts.metrics.get(f.pdfName)!, f.pdfName, t, w, sizePx, letterSpacing);
      const baseline = top - o.top + baselineOffset(cs);
      const runOf = (f: LoadedFace, t: string, x: number, w: number): TextRun => ({ kind: "text", face: f, sizePx, rgb, text: t, x, baseline, width: w, top: box.y, bottom: box.y + box.h });
      if (!mixed) {
        const bad = misfit(face, str, box.w);
        if (bad) return lineIsland("width-mismatch", bad);
        items.push(runOf(face, str, box.x, box.w));
        drawnChars += ink;
        return;
      }
      const runs = line.flatMap((p) => faceRuns(text, p.start, p.end, face, (cp) => faceOf(cp)!));
      const out: TextRun[] = [];
      for (const r of runs) {
        const rs = rectsOf(r.start, r.end);
        if (rs.length !== 1) return lineIsland("run-split");
        const t = printed(text.slice(r.start, r.end));
        const bad = misfit(r.face, t, rs[0].width);
        if (bad) return lineIsland("width-mismatch", bad);
        out.push(runOf(r.face, t, rs[0].left - o.left, rs[0].width));
      }
      items.push(...out);
      drawnChars += ink;
    };
    let line: Piece[] = [];
    for (const p of pieces) {
      if (line.length && Math.abs(p.r.top - line[0].r.top) > Math.max(1, p.r.height / 2)) {
        flush(line);
        line = [];
      }
      line.push(p);
    }
    flush(line);
  };

  const paintBox = (el: Element, cs: CSSStyleDeclaration, ctx: Ctx): RGB => {
    const display = cs.display;
    const rects = display === "inline" ? Array.from(el.getClientRects()) : [el.getBoundingClientRect()];
    const bgc = parseCssColor(cs.backgroundColor);
    const grad = cs.backgroundImage && cs.backgroundImage !== "none" ? parseVerticalGradient(cs.backgroundImage) : null;
    const sides = (["Top", "Right", "Bottom", "Left"] as const).map((s) => borderSide(cs, s));
    const anyBorder = sides.some((s) => s.width > 0);
    let under = ctx.bg;
    if ((!bgc || bgc.a === 0) && !grad && !anyBorder) return under;
    const collapsed = isCollapsed(cs);
    for (const r of rects) {
      if (!(r.width > 0 && r.height > 0)) continue;
      const box = rectBox(r, o);
      const radii = collapsed ? [[0, 0], [0, 0], [0, 0], [0, 0]] as Array<[number, number]> : boxRadii(cs, box.w, box.h);
      const [bt, br, bb, bl] = sides.map((s) => s.width);
      const bgBox = cs.backgroundClip === "padding-box" ? inset(box, bt, br, bb, bl) : box;
      const bgRadii = cs.backgroundClip === "padding-box" ? innerRadii(radii, bt, br, bb, bl) : radii;
      const push = (shape: Shape) => items.push({ kind: "shape", shape, top: box.y - 2, bottom: box.y + box.h + 2 });
      if (bgc && bgc.a > 0) {
        const rgb = blend(bgc.rgb, bgc.a * ctx.opacity, ctx.bg);
        push({ kind: "fill", box: bgBox, radii: bgRadii, rgb });
        under = rgb;
      }
      if (grad) {
        const stops = grad.map((s) => ({ at: s.at, rgb: blend(s.c.rgb, s.c.a * ctx.opacity, under) }));
        push({ kind: "gradient", box: bgBox, radii: bgRadii, stops });
        under = gradientAt(grad.map((s) => ({ at: s.at, c: { rgb: s.c.rgb, a: s.c.a } })), 0.5).rgb;
      }
      if (anyBorder) {
        const solid = sides.filter((s) => s.width > 0).every((s) => s.style === "solid");
        const colours = sides.filter((s) => s.width > 0).map((s) => (s.color ? blend(s.color.rgb, s.color.a * ctx.opacity, ctx.bg).join(",") : "x"));
        const oneColour = colours.every((c) => c === colours[0]) && colours[0] !== "x";
        const rgbOf = (s: (typeof sides)[number]) => blend(s.color?.rgb ?? [0, 0, 0], (s.color?.a ?? 1) * ctx.opacity, ctx.bg);
        if (collapsed) {
          // collapsed table borders sit centred on the cell's edges
          const [t, ri, b, l] = sides;
          const strip = (x: number, y: number, w: number, h: number, s: (typeof sides)[number]) =>
            push({ kind: "fill", box: { x, y, w, h }, radii: [[0, 0], [0, 0], [0, 0], [0, 0]], rgb: rgbOf(s) });
          if (t.width > 0) strip(box.x, box.y - t.width / 2, box.w, t.width, t);
          if (b.width > 0) strip(box.x, box.y + box.h - b.width / 2, box.w, b.width, b);
          if (l.width > 0) strip(box.x - l.width / 2, box.y, l.width, box.h, l);
          if (ri.width > 0) strip(box.x + box.w - ri.width / 2, box.y, ri.width, box.h, ri);
        } else if (solid && oneColour && sides.every((x) => x.width > 0)) {
          // a closed ring (outer and inner edges never coincide, so no anti-aliasing seam)
          push({ kind: "ring", outer: box, outerRadii: radii, inner: inset(box, bt, br, bb, bl), innerRadii: innerRadii(radii, bt, br, bb, bl), rgb: rgbOf(sides.find((s) => s.width > 0)!) });
        } else if (solid) {
          // side strips (never a ring whose inner edge would lie on its outer edge: renderers draw a hairline seam there)
          const [t, ri, b, l] = sides;
          const strips: Array<{ box: Box; rgb: RGB }> = [];
          if (t.width > 0) strips.push({ box: { x: box.x, y: box.y, w: box.w, h: t.width }, rgb: rgbOf(t) });
          if (b.width > 0) strips.push({ box: { x: box.x, y: box.y + box.h - b.width, w: box.w, h: b.width }, rgb: rgbOf(b) });
          if (l.width > 0) strips.push({ box: { x: box.x, y: box.y, w: l.width, h: box.h }, rgb: rgbOf(l) });
          if (ri.width > 0) strips.push({ box: { x: box.x + box.w - ri.width, y: box.y, w: ri.width, h: box.h }, rgb: rgbOf(ri) });
          const square = radii.every(([x, y]) => x === 0 && y === 0);
          if (square) for (const st of strips) push({ kind: "fill", box: st.box, radii: [[0, 0], [0, 0], [0, 0], [0, 0]], rgb: st.rgb });
          else push({ kind: "clipped", clip: box, radii, strips });
        } else if (oneColour && sides.every((s) => s.width === sides[0].width && (s.style === "dashed" || s.style === "dotted"))) {
          const w = sides[0].width;
          const dash = sides[0].style === "dotted" ? [w, w] : [3 * w, 3 * w];
          push({ kind: "dashed", box: inset(box, w / 2, w / 2, w / 2, w / 2), radii: innerRadii(radii, w / 2, w / 2, w / 2, w / 2), width: w, rgb: rgbOf(sides[0]), dash });
        } else {
          throw new IslandSignal("border-mixed");
        }
      }
    }
    return under;
  };

  const walk = (el: Element, ctx: Ctx) => {
    const tag = el.tagName.toUpperCase();
    if (SKIP_TAGS.has(tag)) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none") return;
    const visible = cs.visibility === "visible";
    const own = parseFloat(cs.opacity);
    const opacity = ctx.opacity * (Number.isFinite(own) ? own : 1);
    const why = islandReason(el, cs);
    if (why) {
      if (!visible) return;
      const before = chars;
      countChars(el);
      if (why === "img") {
        const r = el.getBoundingClientRect();
        const box = rectBox(r, o);
        const img = el as HTMLImageElement;
        const plain = (cs.objectFit === "fill" || cs.objectFit === "") && !["Top", "Right", "Bottom", "Left"].some((s) => (parseFloat(cs[`border${s}Width` as "borderTopWidth"]) || 0) > 0 || (parseFloat(cs[`padding${s}` as "paddingTop"]) || 0) > 0);
        addIsland(el, why, box, plain && img.complete && img.naturalWidth > 0 && opacity >= 1 ? "img" : "crop", boxRadii(cs, box.w, box.h), ctx.bg);
      } else if (why === "tag:svg") {
        addIsland(el, why, rectBox(el.getBoundingClientRect(), o), opacity >= 1 ? "svg" : "crop", undefined, ctx.bg);
      } else {
        addIsland(el, why, why === "math" ? inkBox(el, o) : rectBox(el.getBoundingClientRect(), o), "crop");
      }
      drawnChars += chars - before;
      return;
    }
    let under = ctx.bg;
    if (visible) {
      try {
        under = paintBox(el, cs, { ...ctx, opacity });
      } catch (e) {
        if (!(e instanceof IslandSignal)) throw e;
        const before = chars;
        countChars(el);
        addIsland(el, e.why, rectBox(el.getBoundingClientRect(), o), "crop");
        drawnChars += chars - before;
        return;
      }
    }
    const child: Ctx = { opacity, bg: under };
    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType === Node.TEXT_NODE) {
        if (visible) addText(n as Text, cs, child);
      } else if (n.nodeType === Node.ELEMENT_NODE) walk(n as Element, child);
    }
  };

  const hostCs = getComputedStyle(host);
  const hostBg = parseCssColor(hostCs.backgroundColor);
  walk(host, { opacity: 1, bg: hostBg && hostBg.a > 0 ? hostBg.rgb : [255, 255, 255] });
  range.detach?.();

  const hostWidth = origin.width;
  const hostHeight = origin.height;
  const islands = items.filter((i) => i.kind === "island").length;
  const islandShare = islandArea / Math.max(1, hostWidth * hostHeight);
  let refusal: string | null = null;
  if (drawnChars !== chars) refusal = `text_coverage_${drawnChars}_of_${chars}`;
  else if (islandShare > MAX_ISLAND_SHARE) refusal = `island_share_${islandShare.toFixed(2)}`;
  else if (lines > 0 && unfitLines / lines > MAX_UNFIT_LINE_SHARE) refusal = `unfit_lines_${unfitLines}_of_${lines}`;
  const largest = items
    .filter((i): i is Island => i.kind === "island")
    .sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h)
    .slice(0, 3)
    .map((i) => `${i.why} ${Math.round(i.box.x)},${Math.round(i.box.y)} ${Math.round(i.box.w)}x${Math.round(i.box.h)}`);
  return { items, hostWidth, hostHeight, refusal, stats: { lines, unfitLines, islands, islandShare, chars, drawnChars, reasons, largest, unfit: unfitSamples } };
}

/**
 * Why a run `t`, laid out `w` px wide at `sizePx` (with `letterSpacing`), cannot be drawn in the face `m` (null: it can). A character
 * the face has no glyph for is always a misfit - drawn, it would print as nothing or a box - so its line becomes an image.
 */
export function runMisfit(m: FontMetrics, name: string, t: string, w: number, sizePx: number, letterSpacing: number): string | null {
  let units = 0;
  let glyphs = 0;
  for (const ch of t) {
    const a = m.advance(ch.codePointAt(0) ?? 0);
    if (!(a >= 0)) return ` U+${(ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")} has no glyph in ${name}`;
    units += a;
    glyphs += 1;
  }
  const fontW = (units / m.unitsPerEm) * sizePx;
  if (Math.abs((w - fontW) / Math.max(1, glyphs) - letterSpacing) <= FIT_TOLERANCE_EM * sizePx) return null;
  return ` ${w.toFixed(1)}px laid out vs ${fontW.toFixed(1)}px in ${name} at ${sizePx}px`;
}

/**
 * The same-face runs of `text[start, end)` (one line piece). A run only ever holds characters its own face has: white space closes
 * a fallback face's run (the fallbacks carry no space; the space belongs to the sheet's face `primary`, and each run is placed at
 * its own measured position), and a character joins the current run only if that run's face is the face it is drawn in.
 */
export function faceRuns<F>(text: string, start: number, end: number, primary: F, faceOf: (cp: number) => F): Array<{ face: F; start: number; end: number }> {
  const runs: Array<{ face: F; start: number; end: number }> = [];
  let cur: { face: F; start: number; end: number } | null = null;
  for (let i = start; i < end; ) {
    const cp = text.codePointAt(i) ?? 0;
    const len = cp > 0xffff ? 2 : 1;
    if (/[ \t\n\r\f\u00ad]/.test(text[i])) {
      if (cur && cur.face !== primary) cur = null;
    } else {
      const f = faceOf(cp);
      if (cur && cur.face === f) cur.end = i + len;
      else runs.push((cur = { face: f, start: i, end: i + len }));
    }
    i += len;
  }
  return runs;
}

/** Characters that print (the collapsible white space excluded): the unit of the text-coverage check. */
function inkCount(s: string): number {
  return s.replace(/[ \t\n\r\f]+/g, "").length;
}

class IslandSignal extends Error {
  readonly why: string;
  constructor(why: string) {
    super(why);
    this.why = why;
  }
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Fonts in the host and in the PDF

/** The faces the host's text asks for (family x weight x style), matched to the faces this build ships. */
export function facesWanted(host: HTMLElement): PdfFace[] {
  const out = new Map<string, PdfFace>();
  const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  const seen = new Set<Element>();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement;
    if (!el || seen.has(el) || !(n.textContent ?? "").trim()) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const family = pdfFamilyOf(cs.fontFamily);
    if (!family) continue;
    const f = matchFace(PDF_FACES.filter((x) => x.family === family), parseInt(cs.fontWeight, 10) || 400, cs.fontStyle !== "normal");
    if (f) out.set(f.pdfName, f);
  }
  // the regular body face always (the baseline probes and any stray text fall back to it)
  const regular = PDF_FACES.find((f) => f.family === PDF_BODY_FAMILY && f.weight === 400 && !f.italic);
  if (regular) out.set(regular.pdfName, regular);
  // a per-glyph fallback only when the sheet holds one of its characters
  for (const f of fallbacksFor(host.textContent ?? "")) out.set(f.pdfName, f);
  return Array.from(out.values());
}

/**
 * Switch the host to the PDF's fonts and wait until it is laid out in them. `restore()` puts the host back exactly (the raster
 * fallback then lays the sheet out as it always did).
 */
export async function applyPdfFonts(host: HTMLElement): Promise<{ faces: LoadedFace[]; fallbacks: LoadedFace[]; metrics: Map<string, FontMetrics>; restore: () => Promise<void> }> {
  const style = document.createElement("style");
  style.setAttribute("data-lt-pdf-text", "");
  style.textContent = PDF_TEXT_HOST_CSS;
  host.prepend(style);
  host.classList.add(PDF_TEXT_HOST_CLASS);
  const roots = Array.from(host.querySelectorAll<HTMLElement>(SHEET_ROOT_SELECTOR));
  const before = roots.map((r) => PDF_FONT_VARS.map(([k]) => r.style.getPropertyValue(k)));
  for (const r of roots) for (const [k, v] of PDF_FONT_VARS) r.style.setProperty(k, v);
  let removeFaces: (() => void) | null = null;
  const restore = async () => {
    host.classList.remove(PDF_TEXT_HOST_CLASS);
    roots.forEach((r, i) => PDF_FONT_VARS.forEach(([k], j) => (before[i][j] ? r.style.setProperty(k, before[i][j]) : r.style.removeProperty(k))));
    style.remove();
    removeFaces?.();
    removeFaces = null;
    await frames();
  };
  try {
    const installed = await installPdfFaces(facesWanted(host));
    removeFaces = installed.remove;
    const metrics = new Map<string, FontMetrics>();
    for (const f of installed.faces) metrics.set(f.pdfName, parseFontMetrics(f.bytes));
    await frames();
    const isFallback = (f: LoadedFace) => PDF_FALLBACK_FACES.some((x) => x.pdfName === f.pdfName);
    const fallbacks = PDF_FALLBACK_FACES.map((x) => installed.faces.find((f) => f.pdfName === x.pdfName)).filter((f): f is LoadedFace => Boolean(f));
    return { faces: installed.faces.filter((f) => !isFallback(f)), fallbacks, metrics, restore };
  } catch (e) {
    await restore();
    throw e;
  }
}

function frames(): Promise<void> {
  return new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}

/** Embed the faces in the document (jsPDF subsets each to the glyphs drawn when the file is written). */
export function registerPdfFaces(pdf: JsPdf, faces: readonly LoadedFace[]): void {
  for (const f of faces) {
    pdf.addFileToVFS(`${f.pdfName}.ttf`, bytesToBase64(f.bytes));
    pdf.addFont(`${f.pdfName}.ttf`, f.pdfName, "normal", "normal", "Identity-H");
  }
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Islands -> images

type Capture = (el: HTMLElement, o: Record<string, unknown>) => Promise<unknown>;
type CanvasLike = { width: number; height: number; getContext(type: "2d"): CanvasRenderingContext2D | null };

/** The tallest capture band (CSS px) at ISLAND_SCALE that stays inside the canvas budget of worksheetPdfExport (16 M px). */
function maxBandCss(hostWidth: number): number {
  return Math.floor(Math.min(15_000_000 / (hostWidth * ISLAND_SCALE * ISLAND_SCALE), 15_000 / ISLAND_SCALE));
}

/** JPEG quality for a picture (a logo / photo-like figure) the lossless palette cannot hold. */
export const PICTURE_JPEG_QUALITY = 0.92;

/**
 * An opaque crop as a lossless palette image (pdfIndexedPage.ts, as the PDF-LIGHT-1 pages) when it fits one, else PNG - or, for a
 * picture (`photo`: an <img>), a high-quality JPEG (a fingerprint logo has thousands of shades; PNG would cost ~4x).
 */
async function encodeCanvas(c: HTMLCanvasElement, alias: string, opaque: boolean, pause: () => Promise<void>, photo = false): Promise<NonNullable<Island["image"]>> {
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("pdf_text_canvas_refused");
  // every island canvas was painted opaque before its picture went on: a transparent read-back is a refused canvas (a device out of
  // canvas memory, a blocked read-back), never a picture - the text path stops and the raster path (with its own guard) takes over
  const probe = ctx.getImageData(0, 0, c.width, c.height).data;
  for (let o = 3; o < probe.length; o += 4 * 97) if (probe[o] === 0) throw new Error("pdf_text_canvas_refused");
  if (opaque && canDeflate()) {
    const px = probe;
    const page = await quantizePageAsync(px, c.width, c.height, pause);
    if (typeof page !== "string") return { data: packIndexedImage(page, await deflate(page.indices)), format: INDEXED_FORMAT, alias };
  }
  const url = photo ? c.toDataURL("image/jpeg", PICTURE_JPEG_QUALITY) : c.toDataURL("image/png");
  if (!url.startsWith("data:image/")) throw new Error("pdf_text_canvas_refused");
  return { data: url, format: photo ? "JPEG" : "PNG", alias };
}

/**
 * Give every island its picture. <img> islands are redrawn from their own pixels at IMAGE_SCALE (rounded corners kept, transparent
 * outside them); every other island is cut from a html2canvas capture of the host at ISLAND_SCALE, band by band (only the bands
 * that hold islands are captured). An <img> that cannot be read back (a tainted canvas) is cut from the capture instead.
 */
export async function rasterizeIslands(
  list: DisplayList,
  host: HTMLElement,
  html2canvas: Capture,
  pause: () => Promise<void>,
  /** DOWNLOAD-ROBUST-1: (done, total) after each figure - the download button's "preparing figures X of N". */
  onIsland?: (done: number, total: number) => void,
): Promise<void> {
  const islands = list.items.filter((i): i is Island => i.kind === "island");
  let n = 0;
  let seen = 0;
  const tick = () => {
    seen += 1;
    try {
      onIsland?.(Math.min(seen, islands.length), islands.length);
    } catch {
      /* progress never stops the PDF */
    }
  };
  if (islands.length > 0) onIsland?.(0, islands.length);
  for (const isl of islands) {
    if (isl.source !== "img") continue;
    tick();
    try {
      const img = isl.el as HTMLImageElement;
      const scale = Math.max(0.5, Math.min(IMAGE_SCALE, 4000 / Math.max(1, isl.box.w), 4000 / Math.max(1, isl.box.h)));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(isl.box.w * scale));
      c.height = Math.max(1, Math.round(isl.box.h * scale));
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("no 2d");
      const under = isl.under ?? [255, 255, 255];
      ctx.fillStyle = `rgb(${under.join(",")})`;
      ctx.fillRect(0, 0, c.width, c.height);
      const radii = isl.radii ?? [];
      if (radii.some(([x, y]) => x > 0 || y > 0)) {
        if (typeof ctx.roundRect !== "function") throw new Error("no roundRect");
        ctx.beginPath();
        ctx.roundRect(0, 0, c.width, c.height, radii.map(([x, y]) => ({ x: x * scale, y: y * scale })));
        ctx.clip();
      }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      ctx.getImageData(0, 0, 1, 1); // throws on a tainted canvas
      isl.image = await encodeCanvas(c, `lt-isl-${(n += 1)}`, true, pause, true);
      c.width = 0;
      c.height = 0;
    } catch {
      isl.source = "crop";
    }
  }
  const svgImages = new Map<string, NonNullable<Island["image"]>>();
  for (const isl of islands) {
    if (isl.source !== "svg") continue;
    tick();
    try {
      const markup = standaloneSvg(isl.el as SVGSVGElement, isl.box);
      const under = isl.under ?? [255, 255, 255];
      const key = `${under.join(",")}|${Math.round(isl.box.w * 10)}x${Math.round(isl.box.h * 10)}|${markup}`;
      const hit = svgImages.get(key);
      if (hit) {
        isl.image = hit;
        continue;
      }
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("svg"));
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
      });
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(isl.box.w * IMAGE_SCALE));
      c.height = Math.max(1, Math.round(isl.box.h * IMAGE_SCALE));
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("no 2d");
      ctx.fillStyle = `rgb(${under.join(",")})`;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      isl.image = await encodeCanvas(c, `lt-isl-${(n += 1)}`, true, pause);
      svgImages.set(key, isl.image);
      c.width = 0;
      c.height = 0;
    } catch {
      isl.source = "crop";
    }
  }
  const crops = islands.filter((i) => i.source === "crop").sort((a, b) => a.box.y - b.box.y);
  if (crops.length === 0) return;
  // In the capture, only the islands' own content keeps its colour: every other text is made transparent in html2canvas's clone, so a
  // crop never carries a raster copy of the vector text around it (which would sit under, or over, the real glyphs).
  const marked = new Map<Element, string | null>();
  const colours: string[] = [];
  for (const isl of crops) {
    if (marked.has(isl.el)) continue;
    marked.set(isl.el, isl.el.getAttribute(ISLAND_ATTR));
    isl.el.setAttribute(ISLAND_ATTR, String(colours.length));
    colours.push(getComputedStyle(isl.el).color);
  }
  const onclone = (_doc: Document, clone: HTMLElement) => {
    clone.setAttribute(CROP_ATTR, "");
    const st = clone.ownerDocument.createElement("style");
    st.textContent = `[${CROP_ATTR}] :not([${ISLAND_ATTR}], [${ISLAND_ATTR}] *) { color: transparent !important; }`;
    clone.appendChild(st);
    clone.querySelectorAll<HTMLElement>(`[${ISLAND_ATTR}]`).forEach((e) => {
      const c = colours[Number(e.getAttribute(ISLAND_ATTR))];
      if (c) e.style.color = c;
    });
  };
  try {
    await cropIslands(crops, list, host, html2canvas, pause, onclone, () => {
      tick();
      return (n += 1);
    });
  } finally {
    marked.forEach((prev, el) => (prev === null ? el.removeAttribute(ISLAND_ATTR) : el.setAttribute(ISLAND_ATTR, prev)));
  }
}

/** SVG presentation properties copied from the computed style onto a standalone copy (the page's CSS does not travel with it). */
const SVG_STYLE_PROPS = ["fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "stroke-dasharray", "opacity", "color", "display", "visibility"];

/** The inline SVG as a standalone document at its laid-out size, with every element's computed paint inlined. */
function standaloneSvg(svg: SVGSVGElement, box: Box): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const src = [svg, ...Array.from(svg.querySelectorAll("*"))];
  const dst = [clone, ...Array.from(clone.querySelectorAll("*"))];
  src.forEach((e, i) => {
    const cs = getComputedStyle(e);
    const d = dst[i] as SVGElement;
    d.removeAttribute("class");
    d.setAttribute("style", SVG_STYLE_PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";"));
  });
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(box.w));
  clone.setAttribute("height", String(box.h));
  return new XMLSerializer().serializeToString(clone);
}

const ISLAND_ATTR = "data-lt-pdf-island";
const CROP_ATTR = "data-lt-pdf-crop";

async function cropIslands(
  crops: Island[],
  list: DisplayList,
  host: HTMLElement,
  html2canvas: Capture,
  pause: () => Promise<void>,
  onclone: (doc: Document, clone: HTMLElement) => void,
  nextId: () => number,
): Promise<void> {
  const bandMax = Math.max(200, maxBandCss(list.hostWidth));
  let i = 0;
  while (i < crops.length) {
    const top = Math.max(0, Math.floor(crops[i].box.y) - 2);
    let bottom = Math.ceil(crops[i].box.y + crops[i].box.h) + 2;
    let j = i + 1;
    while (j < crops.length && Math.ceil(crops[j].box.y + crops[j].box.h) + 2 - top <= bandMax) {
      bottom = Math.max(bottom, Math.ceil(crops[j].box.y + crops[j].box.h) + 2);
      j += 1;
    }
    bottom = Math.min(bottom, Math.ceil(list.hostHeight));
    const band = (await html2canvas(host, {
      scale: ISLAND_SCALE,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
      windowWidth: list.hostWidth,
      x: 0,
      y: top,
      width: list.hostWidth,
      height: Math.max(1, bottom - top),
      onclone,
    })) as CanvasLike;
    if (!band || !(band.width > 0) || !(band.height > 0)) throw new Error("pdf_text_island_capture_blank");
    const k = band.width / list.hostWidth;
    for (let q = i; q < j; q += 1) {
      const isl = crops[q];
      const sx = Math.max(0, Math.floor(isl.box.x * k));
      const sy = Math.max(0, Math.floor((isl.box.y - top) * k));
      const ex = Math.min(band.width, Math.ceil((isl.box.x + isl.box.w) * k));
      const ey = Math.min(band.height, Math.ceil((isl.box.y + isl.box.h - top) * k));
      if (ex <= sx || ey <= sy) continue;
      // the image covers exactly the pixels cut (snapped outwards to whole raster pixels)
      isl.box = { x: sx / k, y: top + sy / k, w: (ex - sx) / k, h: (ey - sy) / k };
      const c = document.createElement("canvas");
      c.width = ex - sx;
      c.height = ey - sy;
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("pdf_text_island_no_canvas");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(band as unknown as CanvasImageSource, sx, sy, c.width, c.height, 0, 0, c.width, c.height);
      isl.image = await encodeCanvas(c, `lt-isl-${nextId()}`, true, pause);
      c.width = 0;
      c.height = 0;
    }
    band.width = 0;
    band.height = 0;
    i = j;
  }
}

// ---------------------------------------------------------------------------------------------------------------------------------
// Drawing

const KAPPA = 0.5522847498;

function pathRoundedRect(pdf: JsPdf, m: PageMap, b: Box, radii: Array<[number, number]>): void {
  const x0 = m.x(b.x);
  const y0 = m.y(b.y);
  const x1 = m.x(b.x + b.w);
  const y1 = m.y(b.y + b.h);
  const r = radii.map(([rx, ry]) => [rx * m.k, ry * m.k]);
  const [tl, tr, br, bl] = r;
  pdf.moveTo(x0 + tl[0], y0);
  pdf.lineTo(x1 - tr[0], y0);
  if (tr[0] > 0 || tr[1] > 0) pdf.curveTo(x1 - tr[0] + tr[0] * KAPPA, y0, x1, y0 + tr[1] - tr[1] * KAPPA, x1, y0 + tr[1]);
  pdf.lineTo(x1, y1 - br[1]);
  if (br[0] > 0 || br[1] > 0) pdf.curveTo(x1, y1 - br[1] + br[1] * KAPPA, x1 - br[0] + br[0] * KAPPA, y1, x1 - br[0], y1);
  pdf.lineTo(x0 + bl[0], y1);
  if (bl[0] > 0 || bl[1] > 0) pdf.curveTo(x0 + bl[0] - bl[0] * KAPPA, y1, x0, y1 - bl[1] + bl[1] * KAPPA, x0, y1 - bl[1]);
  pdf.lineTo(x0, y0 + tl[1]);
  if (tl[0] > 0 || tl[1] > 0) pdf.curveTo(x0, y0 + tl[1] - tl[1] * KAPPA, x0 + tl[0] - tl[0] * KAPPA, y0, x0 + tl[0], y0);
  pdf.close();
}

const PT_PER_MM = 72 / 25.4;

function drawShape(pdf: JsPdf, m: PageMap, s: Shape): void {
  switch (s.kind) {
    case "fill":
      pdf.setFillColor(...s.rgb);
      pathRoundedRect(pdf, m, s.box, s.radii);
      pdf.fill();
      return;
    case "ring":
      pdf.setFillColor(...s.rgb);
      pathRoundedRect(pdf, m, s.outer, s.outerRadii);
      if (s.inner.w > 0 && s.inner.h > 0) pathRoundedRect(pdf, m, s.inner, s.innerRadii);
      pdf.fillEvenOdd();
      return;
    case "dashed":
      pdf.setDrawColor(...s.rgb);
      pdf.setLineWidth(s.width * m.k);
      pdf.setLineDashPattern(s.dash.map((d) => d * m.k), 0);
      pathRoundedRect(pdf, m, s.box, s.radii);
      pdf.stroke();
      pdf.setLineDashPattern([], 0);
      return;
    case "clipped": {
      pdf.saveGraphicsState();
      pathRoundedRect(pdf, m, s.clip, s.radii);
      pdf.clip();
      pdf.discardPath();
      for (const st of s.strips) {
        pdf.setFillColor(...st.rgb);
        pdf.rect(m.x(st.box.x), m.y(st.box.y), st.box.w * m.k, st.box.h * m.k, "F");
      }
      pdf.restoreGraphicsState();
      return;
    }
    case "gradient": {
      pdf.saveGraphicsState();
      pathRoundedRect(pdf, m, s.box, s.radii);
      pdf.clip();
      pdf.discardPath();
      const bands = Math.max(2, Math.min(64, Math.round(s.box.h / 2)));
      const stops = s.stops.map((x) => ({ at: x.at, c: { rgb: x.rgb, a: 1 } }));
      for (let i = 0; i < bands; i += 1) {
        const c = gradientAt(stops, (i + 0.5) / bands).rgb.map((v) => Math.round(v)) as RGB;
        pdf.setFillColor(...c);
        const y = s.box.y + (s.box.h * i) / bands;
        // each band overlaps the next by a hair so no seam shows
        pdf.rect(m.x(s.box.x), m.y(y), s.box.w * m.k, (s.box.h / bands) * m.k + 0.05, "F");
      }
      pdf.restoreGraphicsState();
      return;
    }
  }
}

/** One page's window onto the display list: CSS px [y0, y1) of the host. */
export interface PageWindow {
  y0: number;
  y1: number;
  map: PageMap;
  /** The page's body area in mm (everything is clipped to it, as the raster page image was). */
  clip: { x: number; y: number; w: number; h: number };
}

/** Draw every item that reaches into the window, clipped to the page body. */
export function drawPage(pdf: JsPdf, list: DisplayList, win: PageWindow): void {
  pdf.saveGraphicsState();
  pdf.rect(win.clip.x, win.clip.y, win.clip.w, win.clip.h, null as unknown as string);
  pdf.clip();
  pdf.discardPath();
  const m = win.map;
  let font = "";
  let size = -1;
  let colour = "";
  // pass 1: boxes and images in paint order; pass 2: the text, over them (an island's crop holds no text of its neighbours, but its
  // rectangle may reach under a neighbouring glyph - drawn first, it can never hide one)
  const order = [...list.items.filter((i) => i.kind !== "text"), ...list.items.filter((i) => i.kind === "text")];
  for (const it of order) {
    const top = it.kind === "shape" ? it.top : it.kind === "text" ? it.top : it.box.y;
    const bottom = it.kind === "shape" ? it.bottom : it.kind === "text" ? it.bottom : it.box.y + it.box.h;
    if (bottom <= win.y0 || top >= win.y1) continue;
    if (it.kind === "shape") drawShape(pdf, m, it.shape);
    else if (it.kind === "island") {
      if (!it.image) continue;
      pdf.addImage(it.image.data as string, it.image.format, m.x(it.box.x), m.y(it.box.y), it.box.w * m.k, it.box.h * m.k, it.image.alias);
    } else {
      if (font !== it.face.pdfName) {
        pdf.setFont(it.face.pdfName, "normal");
        font = it.face.pdfName;
        size = -1;
      }
      const pt = it.sizePx * m.k * PT_PER_MM;
      if (size !== pt) {
        pdf.setFontSize(pt);
        size = pt;
      }
      const c = it.rgb.join(",");
      if (colour !== c) {
        pdf.setTextColor(...it.rgb);
        colour = c;
      }
      const natural = pdf.getTextWidth(it.text);
      const glyphs = Array.from(it.text).length;
      const charSpace = (it.width * m.k - natural) / Math.max(1, glyphs);
      // never 0: jsPDF only writes Tc for a truthy value, and a previous line's Tc would otherwise carry over
      pdf.text(it.text, m.x(it.x), m.y(it.baseline), { charSpace: charSpace === 0 ? 1e-9 : charSpace, baseline: "alphabetic" });
    }
  }
  pdf.restoreGraphicsState();
}
