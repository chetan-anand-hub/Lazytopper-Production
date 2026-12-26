/**
 * BIO-SOLUTION-FIGURES-1 - what the Class 12 Biology reference drawings add to the Physics line-art layer (physicsFigures/draw.ts):
 * smooth outlines through computed points, cells with nuclei, leader-line labels, base-pair letters and flow-chart boxes. Generator
 * code: never imported by the app (it reads the committed .svg files). Nothing here is random or dated.
 */
import { BLACK, Fig, GREY, SHADE, add, deg, len, lerp, polar, pt, sub, unit, type Pt, type Txt } from "../physicsFigures/draw";
import { n } from "../../kit/svgDoc";

export type Mk = (h: number, w?: number) => Fig;
export type Draw = (m: Mk) => Fig;
export const WHITE = "#ffffff";
export const LIGHT = "#f3f5f7";
export const MID = "#c5ccd5";
export const DARK = "#5b6572";
/** Stroke width of a leader line; the layout test reads leaders by it. */
export const LEADER = 0.9;

export interface Skin {
  fill?: string;
  w?: number;
  edge?: string;
  dash?: boolean;
}
const P = ([x, y]: readonly [number, number]) => pt(x, y);
export type XY = readonly [number, number];

/** Catmull-Rom curve through pts as cubic Beziers. */
function through(pts: readonly Pt[], closed: boolean): string {
  const N = pts.length;
  const at = (i: number) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  let d = `M ${n(pts[0].x)} ${n(pts[0].y)}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += ` C ${n(b.x + (c.x - a.x) / 6)} ${n(b.y + (c.y - a.y) / 6)} ${n(c.x - (e.x - b.x) / 6)} ${n(c.y - (e.y - b.y) / 6)} ${n(c.x)} ${n(c.y)}`;
  }
  return closed ? `${d} Z` : d;
}
/** A closed smooth outline. */
export function blob(f: Fig, pts: readonly XY[], s: Skin = {}): void {
  f.path(through(pts.map(P), true), { fill: s.fill ?? WHITE, colour: s.edge ?? BLACK, width: s.w ?? 1.5, dash: s.dash });
}
/** An open smooth line. */
export function strand(f: Fig, pts: readonly XY[], s: Skin = {}): void {
  f.path(through(pts.map(P), false), { colour: s.edge ?? BLACK, width: s.w ?? 1.5, dash: s.dash });
}
/** A smooth tube of width `w` through pts: an outline with a filled lumen, open at both ends. */
export function tube(f: Fig, pts: readonly XY[], w: number, fill = WHITE, edge = 1.4): void {
  const d = through(pts.map(P), false);
  f.path(d, { colour: BLACK, width: w + 2 * edge });
  f.path(d, { colour: fill, width: w });
}
export function ell(f: Fig, x: number, y: number, rx: number, ry: number, s: Skin & { rot?: number } = {}): void {
  blob(f, ring(x, y, rx, ry, 12, s.rot ?? 0), s);
}
/** k points on an ellipse, starting at the right and going clockwise as the eye sees it. */
export function ring(x: number, y: number, rx: number, ry: number, k: number, rot = 0, from = 0): XY[] {
  const c = Math.cos(deg(rot));
  const s = Math.sin(deg(rot));
  return Array.from({ length: k }, (_, i) => {
    const a = deg(from + (360 * i) / k);
    const u = rx * Math.cos(a);
    const v = ry * Math.sin(a);
    return [x + u * c - v * s, y + u * s + v * c] as const;
  });
}
/** A nucleus: a dark disc, or an open one with a nucleolus. */
export function nuc(f: Fig, x: number, y: number, r = 5, open = false): void {
  f.circle(pt(x, y), r, { fill: open ? WHITE : DARK, stroke: BLACK, width: 1.1 });
  if (open) f.circle(pt(x, y), r * 0.35, { fill: BLACK });
}
/** Text over one or more lines ("\n"), first baseline at y. */
export function words(f: Fig, x: number, y: number, s: string, o: Txt = {}): void {
  const size = o.size ?? 13;
  s.split("\n").forEach((line, i) => f.t(x, y + i * (size + 2), line, { ...o, size }));
}
/**
 * A label with its leader. (x, y) is the end of the leader at the text; the text starts there (side "r") or ends there ("l");
 * the leader runs to each target and ends in a small dot ON the part. `via` bends the leader.
 */
export function lab(f: Fig, side: "l" | "r", x: number, y: number, s: string, targets: XY | readonly XY[], o: Txt & { via?: XY } = {}): void {
  const T = (typeof targets[0] === "number" ? [targets as XY] : (targets as readonly XY[])).map(P);
  const from = pt(x, y);
  for (const t of T) {
    const mid = o.via ? P(o.via) : null;
    if (mid) f.line(from, mid, { colour: GREY, width: LEADER });
    f.line(mid ?? from, t, { colour: GREY, width: LEADER });
    f.circle(t, 1.7, { fill: BLACK });
  }
  const k = s.split("\n").length;
  const size = o.size ?? 13;
  words(f, x + (side === "r" ? 4 : -4), y + 4.5 - ((k - 1) * (size + 2)) / 2, s, { ...o, a: side === "r" ? "start" : "end" });
}
/** A label centred over (or, `under`, below) the part, its leader running from the text to the target. y: baseline of the first line. */
export function cap(f: Fig, x: number, y: number, s: string, target: XY, o: Txt & { under?: boolean; via?: XY } = {}): void {
  const size = o.size ?? 13;
  const from = pt(x, o.under ? y - size : y + (s.split("\n").length - 1) * (size + 2) + 5);
  const t = P(target);
  if (o.via) f.line(from, P(o.via), { colour: GREY, width: LEADER });
  f.line(o.via ? P(o.via) : from, t, { colour: GREY, width: LEADER });
  f.circle(t, 1.7, { fill: BLACK });
  words(f, x, y, s, { ...o, a: "middle" });
}
/** An arrow from a to b (flow of a process). */
export function flow(f: Fig, a: XY, b: XY, w = 1.4): void {
  f.l(P(a), P(b), { arrow: "end", w });
}
/** A curved arrow through pts. */
export function sweep(f: Fig, pts: readonly XY[], w = 1.4): void {
  strand(f, pts, { w });
  const [a, b] = [P(pts[pts.length - 2]), P(pts[pts.length - 1])];
  // Tangent of the curve at its end, as Catmull-Rom leaves it.
  f.arrowHead(add(b, unit(sub(b, a)), -8), b, BLACK, 8);
}
/** A box of text (flow charts): centre x, top y, size; returns its height. */
export function box(f: Fig, cx: number, y: number, w: number, s: string, o: { fill?: string; size?: number; bold?: boolean; h?: number } = {}): number {
  const size = o.size ?? 13;
  const k = s.split("\n").length;
  const h = o.h ?? k * (size + 2) + 10;
  rect(f, cx - w / 2, y, w, h, o.fill ?? LIGHT);
  words(f, cx, y + h / 2 - ((k - 1) * (size + 2)) / 2 + size * 0.35, s, { a: "middle", size, bold: o.bold });
  return h;
}
export function rect(f: Fig, x: number, y: number, w: number, h: number, fill = WHITE, edge = 1.4): void {
  f.path(`M ${n(x)} ${n(y)} H ${n(x + w)} V ${n(y + h)} H ${n(x)} Z`, { fill, width: edge, colour: BLACK });
}
/** Boxes down a column joined by arrows; `notes[i]` is written beside the arrow into box i. */
export function column(f: Fig, cx: number, y: number, w: number, items: readonly string[], notes: Record<number, string> = {}, gap = 24): number {
  items.forEach((s, i) => {
    if (i) {
      flow(f, [cx, y], [cx, y + gap - 1]);
      if (notes[i]) words(f, cx + 9, y + gap / 2 + 4, notes[i], { size: 12 });
      y += gap;
    }
    y += box(f, cx, y, w, s);
  });
  return y;
}
/** The letters of a nucleotide sequence, one every `step` units from x; the label recorded is the sequence itself. */
export function seq(f: Fig, x: number, y: number, s: string, step = 13, o: Txt = {}): void {
  const k = f.labels.length;
  [...s].forEach((c, i) => f.t(x + i * step, y, c, { a: "middle", ...o }));
  f.labels.splice(k, f.labels.length - k, s);
}
/** Watson-Crick complement of a DNA strand, written base under base (so antiparallel to it). */
export const complement = (s: string): string => s.replace(/[ATGC]/g, (c) => ({ A: "T", T: "A", G: "C", C: "G" })[c]!);
/** Points along a wavy line from a to b. */
export function wave(a: XY, b: XY, amp: number, waves: number): XY[] {
  const [p, q] = [P(a), P(b)];
  const u = unit(sub(q, p));
  const N = waves * 8;
  return Array.from({ length: N + 1 }, (_, i) => {
    const c = lerp(p, q, i / N);
    const s = amp * Math.sin((i / 8) * 2 * Math.PI);
    return [c.x - u.y * s, c.y + u.x * s] as const;
  });
}
export { BLACK, Fig, GREY, SHADE, add, deg, len, lerp, polar, pt, sub, unit, n, type Pt };
