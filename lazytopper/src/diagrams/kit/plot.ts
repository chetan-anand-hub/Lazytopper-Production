/**
 * SOLUTION-DIAGRAMS-1 — the kit's 2-D graph: a world -> view transform, labelled axes with ticks, straight lines
 * ax + by = c clipped to the frame, shaded regions and marked points. Used for LPP feasible regions today and for any
 * physics graph (V-I, displacement-time, B-H, ...) later: draw the row's own numbers, never eyeballed ones.
 */
import { KIT_COLOURS, SvgDoc, type Pt } from "./svgDoc";

export interface PlotFrame {
  /** World ranges. Both axes are drawn through 0 when 0 is in range, else along the frame edge. */
  x: [number, number];
  y: [number, number];
  /** View size (px) of the whole file. */
  w: number;
  h: number;
  /** Tick steps (world units). Default: a 1-2-5 step giving about 6 ticks. */
  xStep?: number;
  yStep?: number;
  xLabel?: string;
  yLabel?: string;
}

const PAD = { l: 44, r: 22, t: 18, b: 34 };

/** A 1-2-5 step that gives about `target` ticks over `span`. */
export function niceStep(span: number, target = 6): number {
  const raw = span / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 5, 10]) if (m * p >= raw) return m * p;
  return 10 * p;
}

/** Print a world number for a label: integers plain, else up to 2 decimals. */
export function fmtWorld(v: number): string {
  return String(Math.round(v * 100) / 100);
}

export class Plot {
  readonly doc: SvgDoc;
  readonly sx: number;
  readonly sy: number;
  readonly f: PlotFrame;
  constructor(f: PlotFrame, title: string, desc: string) {
    this.f = f;
    this.doc = new SvgDoc(f.w, f.h, title, desc);
    this.sx = (f.w - PAD.l - PAD.r) / (f.x[1] - f.x[0]);
    this.sy = (f.h - PAD.t - PAD.b) / (f.y[1] - f.y[0]);
  }

  /** World -> view. */
  v(p: Pt): Pt {
    return { x: PAD.l + (p.x - this.f.x[0]) * this.sx, y: this.f.h - PAD.b - (p.y - this.f.y[0]) * this.sy };
  }

  /** Axes through the origin (or the frame edge), arrowed, with ticks and their numbers, and the axis letters.
   *  `originLabel: false` leaves the "O" to the caller (e.g. a corner point labelled "O(0, 0)"). */
  axes(opts: { originLabel?: boolean } = {}): this {
    const { x, y } = this.f;
    const y0 = y[0] <= 0 && y[1] >= 0 ? 0 : y[0];
    const x0 = x[0] <= 0 && x[1] >= 0 ? 0 : x[0];
    const d = this.doc;
    const axis = { colour: KIT_COLOURS.axis, width: 1.3, arrow: "end" as const };
    d.line(this.v({ x: x[0], y: y0 }), { x: this.v({ x: x[1], y: y0 }).x + 12, y: this.v({ x: 0, y: y0 }).y }, axis);
    d.line(this.v({ x: x0, y: y[0] }), { x: this.v({ x: x0, y: 0 }).x, y: this.v({ x: x0, y: y[1] }).y - 10 }, axis);
    const xs = this.f.xStep ?? niceStep(x[1] - x[0]);
    const ys = this.f.yStep ?? niceStep(y[1] - y[0]);
    for (let t = Math.ceil(x[0] / xs) * xs; t <= x[1] + 1e-9; t += xs) {
      if (Math.abs(t) < 1e-9) continue;
      const p = this.v({ x: t, y: y0 });
      d.line({ x: p.x, y: p.y - 3 }, { x: p.x, y: p.y + 3 }, { colour: KIT_COLOURS.axis, width: 1 });
      d.text({ x: p.x, y: p.y + 15 }, fmtWorld(t), { size: 10, anchor: "middle", colour: KIT_COLOURS.muted });
    }
    for (let t = Math.ceil(y[0] / ys) * ys; t <= y[1] + 1e-9; t += ys) {
      if (Math.abs(t) < 1e-9) continue;
      const p = this.v({ x: x0, y: t });
      d.line({ x: p.x - 3, y: p.y }, { x: p.x + 3, y: p.y }, { colour: KIT_COLOURS.axis, width: 1 });
      d.text({ x: p.x - 6, y: p.y + 3.5 }, fmtWorld(t), { size: 10, anchor: "end", colour: KIT_COLOURS.muted });
    }
    const o = this.v({ x: x0, y: y0 });
    if (opts.originLabel !== false) d.text({ x: o.x - 6, y: o.y + 15 }, "O", { size: 11, anchor: "end", italic: true });
    d.text({ x: this.v({ x: x[1], y: y0 }).x + 8, y: o.y - 8 }, this.f.xLabel ?? "x", { size: 12, anchor: "middle", italic: true });
    d.text({ x: o.x + 10, y: this.v({ x: x0, y: y[1] }).y - 2 }, this.f.yLabel ?? "y", { size: 12, italic: true });
    return this;
  }

  /** The part of the line a·x + b·y = c inside the frame, in world coordinates, or null when it misses the frame. */
  clipLine(a: number, b: number, c: number): [Pt, Pt] | null {
    const { x, y } = this.f;
    const hits: Pt[] = [];
    const push = (p: Pt) => {
      if (p.x < x[0] - 1e-9 || p.x > x[1] + 1e-9 || p.y < y[0] - 1e-9 || p.y > y[1] + 1e-9) return;
      if (!hits.some((h) => Math.abs(h.x - p.x) < 1e-9 && Math.abs(h.y - p.y) < 1e-9)) hits.push(p);
    };
    if (Math.abs(b) > 1e-12) for (const xv of x) push({ x: xv, y: (c - a * xv) / b });
    if (Math.abs(a) > 1e-12) for (const yv of y) push({ x: (c - b * yv) / a, y: yv });
    if (hits.length < 2) return null;
    hits.sort((p, q) => p.x - q.x || p.y - q.y);
    return [hits[0], hits[hits.length - 1]];
  }

  /** Draw a·x + b·y = c across the frame, with its equation written near `labelAt` (a fraction 0..1 along it). */
  lineEq(a: number, b: number, c: number, label: string, labelAt = 0.8, dy = -6, dx = 0): this {
    const seg = this.clipLine(a, b, c);
    if (!seg) return this;
    const [p, q] = seg.map((s) => this.v(s));
    this.doc.line(p, q, { colour: KIT_COLOURS.ink, width: 1.5 });
    const at = { x: p.x + (q.x - p.x) * labelAt + dx, y: p.y + (q.y - p.y) * labelAt + dy };
    this.doc.text(at, label, { size: 11, anchor: "middle", halo: true });
    return this;
  }

  /** Shade a world polygon (the answer: green accent) with its edge. */
  region(pts: readonly Pt[]): this {
    this.doc.polygon(pts.map((p) => this.v(p)), KIT_COLOURS.accentFill, 0.2, KIT_COLOURS.accent);
    return this;
  }

  /** A marked point with its label, offset (dx, dy) in view units. */
  point(p: Pt, label: string, dx = 6, dy = -6, anchor: "start" | "middle" | "end" = "start"): this {
    const q = this.v(p);
    this.doc.circle(q, 3.2, { fill: KIT_COLOURS.ink });
    this.doc.text({ x: q.x + dx, y: q.y + dy }, label, { size: 11, anchor, bold: true, halo: true });
    return this;
  }

  toString(): string {
    return this.doc.toString();
  }
}
