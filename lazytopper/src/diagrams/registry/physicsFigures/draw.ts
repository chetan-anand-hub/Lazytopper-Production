/**
 * PHYS-SOLUTION-FIGURES-1 - the line-art layer the Class 12 Physics reference diagrams are drawn with: an SvgDoc (the diagram kit's
 * deterministic writer) plus sub/superscripts, angle arcs, dimension lines, graphs and circuit symbols. Generator code: never
 * imported by the app (it reads the committed .svg files). Black on white, 420 units wide, letters 13 units, so a figure stays
 * readable on a phone and in the A4 PDF. Every position is computed by the caller; nothing here is random or dated.
 */
import { SvgDoc, n, type Pt } from "../../kit/svgDoc";

export type { Pt };
export const BLACK = "#111111";
export const GREY = "#555555";
export const SHADE = "#e4e7eb";
export const W = 420;

export const pt = (x: number, y: number): Pt => ({ x, y });
export const add = (a: Pt, b: Pt, k = 1): Pt => ({ x: a.x + b.x * k, y: a.y + b.y * k });
export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const len = (a: Pt): number => Math.hypot(a.x, a.y);
export const unit = (a: Pt): Pt => ({ x: a.x / len(a), y: a.y / len(a) });
export const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const deg = (d: number): number => (d * Math.PI) / 180;
/** Point at distance r from c in the direction `a` degrees, measured anticlockwise from +x as the eye sees it. */
export const polar = (c: Pt, r: number, a: number): Pt => ({ x: c.x + r * Math.cos(deg(a)), y: c.y - r * Math.sin(deg(a)) });
/** Direction of b seen from a, in degrees anticlockwise from +x. */
export const dirOf = (a: Pt, b: Pt): number => (Math.atan2(-(b.y - a.y), b.x - a.x) * 180) / Math.PI;
/** Where the lines p + t d and q + s e meet. */
export function meet(p: Pt, d: Pt, q: Pt, e: Pt): Pt {
  const det = d.x * e.y - d.y * e.x;
  const t = ((q.x - p.x) * e.y - (q.y - p.y) * e.x) / det;
  return add(p, d, t);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface Txt {
  size?: number;
  a?: "start" | "middle" | "end";
  bold?: boolean;
  colour?: string;
}
export interface Ln {
  w?: number;
  dash?: boolean;
  colour?: string;
  /** Arrowhead: "end", "both", or the fraction 0..1 of the length where a direction arrow sits. */
  arrow?: "end" | "both" | number;
}

/** A figure. Coordinates are view units, y down. Text goes on top of all lines, with a white outline. */
export class Fig extends SvgDoc {
  private readonly top: string[] = [];
  /** Every label drawn, plain text with _x / ^x for sub / superscripts (the row check reads these). */
  readonly labels: string[] = [];
  /** Points a caller needs afterwards (e.g. the image the rays really meet at). */
  readonly at: Record<string, Pt> = {};

  constructor(h: number, title: string, desc: string, w = W) {
    super(w, h, title, desc);
  }

  /** Text; "V_{R}" / "I_g" are subscripts, "10^{-7}" superscripts. */
  t(x: number, y: number, s: string, o: Txt = {}): this {
    this.labels.push(s.replace(/[{}]/g, ""));
    const size = o.size ?? 13;
    let body = "";
    let shift = 0;
    const re = /([_^])(?:\{([^}]*)\}|(.))|([^_^]+)/gu;
    for (const m of s.matchAll(re)) {
      const to = m[1] === "_" ? size * 0.24 : m[1] === "^" ? -size * 0.36 : 0;
      const txt = esc(m[4] ?? m[2] ?? m[3]);
      const dy = to - shift;
      shift = to;
      const attrs = `${Math.abs(dy) > 1e-9 ? ` dy="${n(dy)}"` : ""}${m[1] ? ` font-size="${n(size * 0.74)}"` : ""}`;
      body += attrs ? `<tspan${attrs}>${txt}</tspan>` : txt;
    }
    this.top.push(
      `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" text-anchor="${o.a ?? "start"}" fill="${o.colour ?? BLACK}"${o.bold ? ' font-weight="700"' : ""} stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">${body}</text>`,
    );
    return this;
  }

  l(a: Pt, b: Pt, o: Ln = {}): this {
    const colour = o.colour ?? BLACK;
    this.line(a, b, { colour, width: o.w ?? 1.5, dash: o.dash });
    if (o.arrow === "end" || o.arrow === "both") this.arrowHead(a, b, colour, 8);
    if (o.arrow === "both") this.arrowHead(b, a, colour, 8);
    if (typeof o.arrow === "number") {
      const u = unit(sub(b, a));
      this.arrowHead(a, add(lerp(a, b, o.arrow), u, 4), colour, 8);
    }
    return this;
  }

  /** A light ray through pts, an arrow on every segment longer than 14 units. */
  ray(pts: readonly Pt[], at = 0.55): this {
    for (let i = 0; i + 1 < pts.length; i++) this.l(pts[i], pts[i + 1], { arrow: len(sub(pts[i + 1], pts[i])) > 14 ? at : undefined });
    return this;
  }
  /** A virtual ray / construction line. */
  dash(a: Pt, b: Pt): this {
    return this.l(a, b, { dash: true, colour: GREY, w: 1.2 });
  }
  /** A curve through sampled points. */
  curve(pts: readonly Pt[], o: { w?: number; dash?: boolean; colour?: string } = {}): this {
    this.polyline(pts, { colour: o.colour ?? BLACK, width: o.w ?? 1.8, dash: o.dash });
    return this;
  }
  shape(pts: readonly Pt[], fill: string, edge?: string): this {
    this.polygon(pts, fill, 1, edge);
    return this;
  }
  dot(p: Pt, r = 2.6): this {
    this.circle(p, r, { fill: BLACK });
    return this;
  }
  /** An angle arc at c from direction a1 to a2 (degrees, anticlockwise), with its label outside the arc. */
  arc(c: Pt, r: number, a1: number, a2: number, label?: string, gap = 11): this {
    const d = (((a2 - a1) % 360) + 360) % 360;
    const from = d <= 180 ? a1 : a2;
    const span = d <= 180 ? d : 360 - d;
    const p = polar(c, r, from);
    const q = polar(c, r, from + span);
    this.path(`M ${n(p.x)} ${n(p.y)} A ${n(r)} ${n(r)} 0 0 0 ${n(q.x)} ${n(q.y)}`, { colour: BLACK, width: 1.1 });
    if (label) {
      const m = polar(c, r + gap, from + span / 2);
      this.t(m.x, m.y + 4.5, label, { a: "middle" });
    }
    return this;
  }
  /** A right-angle mark at c between unit directions u and v. */
  square(c: Pt, u: Pt, v: Pt, s = 7): this {
    this.polyline([add(c, u, s), add(add(c, u, s), v, s), add(c, v, s)], { colour: BLACK, width: 1 });
    return this;
  }
  /** A horizontal or vertical dimension line with its label. */
  dim(a: Pt, b: Pt, label: string, dx = 0, dy = -5): this {
    this.l(a, b, { w: 1, arrow: "both", colour: BLACK });
    this.t((a.x + b.x) / 2 + dx, (a.y + b.y) / 2 + dy, label, { a: "middle" });
    return this;
  }
  /** Short hatching on the side `side` (unit vector) of the segment a-b: a reflecting or silvered face. */
  hatch(a: Pt, b: Pt, side: Pt, step = 8): this {
    const L = len(sub(b, a));
    const u = unit(sub(b, a));
    for (let s = step / 2; s < L; s += step) {
      const p = add(a, u, s);
      this.line(p, add(add(p, side, 6), u, -4), { colour: GREY, width: 1 });
    }
    return this;
  }

  override toString(): string {
    return super.toString().replace(/<\/svg>\n$/, `${this.top.join("\n")}\n</svg>\n`);
  }
}

// ---------------------------------------------------------------- graphs

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Axes {
  X: [number, number];
  Y: [number, number];
  x: string;
  y: string;
  /** Where the axis letters go (default: the arrow ends). */
  O?: boolean;
  /** Write the x-axis name one line lower, clear of the tick labels. */
  low?: boolean;
}
export type Map2 = (x: number, y: number) => Pt;

/** Axes through the world origin (or the box edge), arrowed and named. Returns world -> view. */
export function axes(f: Fig, b: Box, a: Axes): Map2 {
  const v: Map2 = (x, y) => pt(b.x + ((x - a.X[0]) / (a.X[1] - a.X[0])) * b.w, b.y + b.h - ((y - a.Y[0]) / (a.Y[1] - a.Y[0])) * b.h);
  const x0 = a.X[0] <= 0 && a.X[1] >= 0 ? 0 : a.X[0];
  const y0 = a.Y[0] <= 0 && a.Y[1] >= 0 ? 0 : a.Y[0];
  f.l(add(v(a.X[0], y0), pt(a.X[0] < 0 ? -6 : 0, 0)), add(v(a.X[1], y0), pt(12, 0)), { w: 1.3, arrow: "end" });
  f.l(add(v(x0, a.Y[0]), pt(0, a.Y[0] < 0 ? 6 : 0)), add(v(x0, a.Y[1]), pt(0, -12)), { w: 1.3, arrow: "end" });
  const xe = v(a.X[1], y0);
  // The x-axis name sits under the arrow end; the y-axis name beside the top of its arrow.
  f.t(xe.x + 12, xe.y + (a.low ? 34 : 17), a.x, { a: "end" });
  const ye = v(x0, a.Y[1]);
  f.t(ye.x + 9, ye.y - 7, a.y);
  if (a.O !== false) f.t(v(x0, y0).x - 6, v(x0, y0).y + 14, "O", { a: "end" });
  return v;
}

export function plot(f: Fig, v: Map2, fn: (x: number) => number, x0: number, x1: number, o: { w?: number; dash?: boolean; colour?: string; n?: number } = {}): void {
  const N = o.n ?? 96;
  const pts: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N;
    pts.push(v(x, fn(x)));
  }
  f.curve(pts, o);
}
export function tickX(f: Fig, v: Map2, x: number, label: string, o: { y?: number; dy?: number; dx?: number } = {}): void {
  const p = v(x, o.y ?? 0);
  f.l(pt(p.x, p.y - 3), pt(p.x, p.y + 3), { w: 1 });
  if (label) f.t(p.x + (o.dx ?? 0), p.y + (o.dy ?? 16), label, { a: "middle", size: 12 });
}
export function tickY(f: Fig, v: Map2, y: number, label: string, o: { x?: number; dx?: number; a?: "start" | "end" } = {}): void {
  const p = v(o.x ?? 0, y);
  f.l(pt(p.x - 3, p.y), pt(p.x + 3, p.y), { w: 1 });
  if (label) f.t(p.x + (o.dx ?? -6), p.y + 4, label, { a: o.a ?? "end", size: 12 });
}

// ---------------------------------------------------------------- circuits

export const wire = (f: Fig, ...pts: Pt[]) => f.polyline(pts, { colour: BLACK, width: 1.5 });

/** Zig-zag resistor from a to b with leads; label offset (dx, dy) from the middle. */
export function res(f: Fig, a: Pt, b: Pt, label = "", dx = 0, dy = -13, body = 36): void {
  const L = len(sub(b, a));
  const u = unit(sub(b, a));
  const p = pt(-u.y, u.x);
  const s = add(a, u, (L - body) / 2);
  const pts: Pt[] = [a, s];
  for (let i = 0; i < 6; i++) pts.push(add(add(s, u, ((i + 0.5) * body) / 6), p, i % 2 ? 6 : -6));
  pts.push(add(s, u, body), b);
  wire(f, ...pts);
  const m = lerp(a, b, 0.5);
  if (label) f.t(m.x + dx, m.y + dy, label, { a: "middle" });
}
/** Capacitor from a to b. */
export function cap(f: Fig, a: Pt, b: Pt, label = "", dx = 0, dy = -16): void {
  const u = unit(sub(b, a));
  const p = pt(-u.y, u.x);
  const m = lerp(a, b, 0.5);
  for (const s of [-1, 1]) {
    const c = add(m, u, 4 * s);
    f.l(add(c, p, 12), add(c, p, -12), { w: 2 });
    wire(f, c, s < 0 ? a : b);
  }
  if (label) f.t(m.x + dx, m.y + dy, label, { a: "middle" });
}
/** Inductor (four loops) from a to b. */
export function coil(f: Fig, a: Pt, b: Pt, label = "", dx = 0, dy = -14, loops = 4): void {
  const u = unit(sub(b, a));
  const L = len(sub(b, a));
  const body = loops * 11;
  const s = add(a, u, (L - body) / 2);
  wire(f, a, s);
  let d = `M ${n(s.x)} ${n(s.y)}`;
  for (let i = 1; i <= loops; i++) {
    const q = add(s, u, i * 11);
    d += ` A 5.5 5.5 0 0 1 ${n(q.x)} ${n(q.y)}`;
  }
  f.path(d, { colour: BLACK, width: 1.5 });
  wire(f, add(s, u, body), b);
  const m = lerp(a, b, 0.5);
  if (label) f.t(m.x + dx, m.y + dy, label, { a: "middle" });
}
/** Cells from a to b; the long thin plate (+) faces a. `cells` = 1 or 2; variable = a slanted arrow across. */
export function cell(f: Fig, a: Pt, b: Pt, label = "", o: { cells?: number; dx?: number; dy?: number; signs?: boolean; variable?: boolean } = {}): void {
  const u = unit(sub(b, a));
  const p = pt(-u.y, u.x);
  const m = lerp(a, b, 0.5);
  const k = o.cells ?? 1;
  const half = k === 1 ? 3.5 : 10.5;
  wire(f, a, add(m, u, -half));
  wire(f, add(m, u, half), b);
  for (let i = 0; i < k; i++) {
    const c = -half + i * 14;
    f.l(add(add(m, u, c), p, 12), add(add(m, u, c), p, -12), { w: 1.5 });
    f.l(add(add(m, u, c + 7), p, 6), add(add(m, u, c + 7), p, -6), { w: 3.4 });
  }
  if (o.variable) f.l(add(add(m, u, -16), p, 17), add(add(m, u, 16), p, -17), { w: 1.2, arrow: "end" });
  if (o.signs) {
    const s1 = add(add(m, u, -half - 9), p, -9);
    const s2 = add(add(m, u, half + 9), p, -9);
    f.t(s1.x, s1.y + 4, "+", { a: "middle" });
    f.t(s2.x, s2.y + 4, "−", { a: "middle" });
  }
  if (label) f.t(m.x + (o.dx ?? 0), m.y + (o.dy ?? -17), label, { a: "middle" });
}
/** A diode conducting from a to b (anode at a). */
export function diode(f: Fig, a: Pt, b: Pt, label = "", dx = 0, dy = -14): void {
  const u = unit(sub(b, a));
  const p = pt(-u.y, u.x);
  const m = lerp(a, b, 0.5);
  const s = add(m, u, -8);
  const e = add(m, u, 8);
  wire(f, a, s);
  wire(f, e, b);
  f.shape([add(s, p, 9), add(s, p, -9), e], "#ffffff", BLACK);
  f.l(add(e, p, 9), add(e, p, -9), { w: 2 });
  if (label) f.t(m.x + dx, m.y + dy, label, { a: "middle" });
}
/** A round meter (A, V, G, mA, μA) at c. */
export function meter(f: Fig, c: Pt, s: string, r = 13): void {
  f.circle(c, r, { fill: "#ffffff", stroke: BLACK, width: 1.5 });
  f.t(c.x, c.y + 4.5, s, { a: "middle", size: s.length > 1 ? 11 : 13 });
}
/** An ac source at c. */
export function acSource(f: Fig, c: Pt, r = 13): void {
  f.circle(c, r, { fill: "#ffffff", stroke: BLACK, width: 1.5 });
  f.path(`M ${n(c.x - 8)} ${n(c.y)} Q ${n(c.x - 4)} ${n(c.y - 9)} ${n(c.x)} ${n(c.y)} T ${n(c.x + 8)} ${n(c.y)}`, { colour: BLACK, width: 1.3 });
}
/** An open / closed switch from a to b. */
export function key(f: Fig, a: Pt, b: Pt, label = "K", dy = -10): void {
  const m = lerp(a, b, 0.5);
  const u = unit(sub(b, a));
  const s = add(m, u, -8);
  const e = add(m, u, 8);
  wire(f, a, s);
  wire(f, e, b);
  f.dot(s, 2.2);
  f.dot(e, 2.2);
  f.l(s, e, { w: 1.3 });
  if (label) f.t(m.x, m.y + dy, label, { a: "middle" });
}
/** A current arrow lying on the wire at p, pointing in unit direction u. */
export function cur(f: Fig, p: Pt, u: Pt, label = "", dx = 0, dy = -8): void {
  f.arrowHead(add(p, u, -5), add(p, u, 5), BLACK, 9);
  if (label) f.t(p.x + dx, p.y + dy, label, { a: "middle" });
}
/** Field / current end-on: "out" a dot, "in" a cross. */
export function endOn(f: Fig, c: Pt, dir: "out" | "in", r = 6): void {
  f.circle(c, r, { fill: "#ffffff", stroke: BLACK, width: 1.3 });
  if (dir === "out") f.dot(c, 2);
  else {
    const k = r * 0.68;
    f.l(pt(c.x - k, c.y - k), pt(c.x + k, c.y + k), { w: 1.2 });
    f.l(pt(c.x - k, c.y + k), pt(c.x + k, c.y - k), { w: 1.2 });
  }
}

/** One reference drawing: what the app shows with it (caption, alt) and how it is drawn. */
export interface Drawing {
  /** Generator. `W` x h view units. */
  draw: () => Fig;
}
