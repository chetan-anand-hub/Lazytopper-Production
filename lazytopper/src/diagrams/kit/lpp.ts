/**
 * SOLUTION-DIAGRAMS-1 — kit module "lpp": an LPP feasible-region graph COMPUTED from the constraints, never eyeballed.
 *
 * The constraints are read (parsed) from the row's own question text; the feasible region is the intersection of the
 * half-planes (Sutherland-Hodgman clipping of a large box), and its vertices are the corner points. The guard test checks
 * those computed corners against the corner points the row's own "Diagram:" step names, and every "through (p, q)"
 * intercept the step names against its line, before the SVG may be committed.
 */
import { Plot, type PlotFrame } from "./plot";
import type { Pt } from "./svgDoc";

export type Op = "<=" | ">=";
/** a·x + b·y (op) c */
export interface Constraint {
  a: number;
  b: number;
  op: Op;
  c: number;
}

function num(s: string): number {
  const t = s.replace(/[−–]/g, "-").trim();
  if (t.includes("/")) {
    const [p, q] = t.split("/");
    return Number(p) / Number(q);
  }
  return Number(t);
}

/** Parse one linear side "3x − 2y" into (a, b). Returns null for anything that is not a sum of x / y terms. */
function parseLinear(side: string): { a: number; b: number } | null {
  const s = side.replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (!/^[-+]?(\d*\.?\d*[xy])([-+]\d*\.?\d*[xy])*$/.test(s)) return null;
  let a = 0;
  let b = 0;
  for (const m of s.matchAll(/([-+]?)(\d*\.?\d*)([xy])/g)) {
    const k = (m[1] === "-" ? -1 : 1) * (m[2] === "" ? 1 : Number(m[2]));
    if (m[3] === "x") a += k;
    else b += k;
  }
  return { a, b };
}

/**
 * Parse a constraint as the row writes it: "x + 2y ≤ 10", "x ≥ 2", "x − y ≥ −100", or the pair "x, y ≥ 0" (two
 * constraints). Null when it is not of that form (the caller fails loudly — nothing is guessed).
 */
export function parseConstraint(text: string): Constraint[] | null {
  const m = /^(.*?)\s*(≤|≥|<=|>=)\s*(.*)$/.exec(text.trim());
  if (!m) return null;
  const op: Op = m[2] === "≤" || m[2] === "<=" ? "<=" : ">=";
  const c = num(m[3]);
  if (!Number.isFinite(c)) return null;
  const pair = /^x\s*,\s*y$/.exec(m[1].trim());
  if (pair) return [{ a: 1, b: 0, op, c }, { a: 0, b: 1, op, c }];
  const lin = parseLinear(m[1]);
  return lin ? [{ ...lin, op, c }] : null;
}

/** "(30/13, 6/13)" style points in a text, with their letter when one is written before them ("C(30/13, 6/13)"). */
export function parsePoints(text: string): Array<{ label: string; p: Pt }> {
  const out: Array<{ label: string; p: Pt }> = [];
  for (const m of text.matchAll(/(?:\b([A-Z]))?\((−?-?[\d./]+),\s*(−?-?[\d./]+)\)/g)) {
    out.push({ label: m[1] ?? "", p: { x: num(m[2]), y: num(m[3]) } });
  }
  return out;
}

function inside(c: Constraint, p: Pt): boolean {
  const v = c.a * p.x + c.b * p.y - c.c;
  return c.op === "<=" ? v <= 1e-9 : v >= -1e-9;
}

function cut(c: Constraint, p: Pt, q: Pt): Pt {
  const fp = c.a * p.x + c.b * p.y - c.c;
  const fq = c.a * q.x + c.b * q.y - c.c;
  const t = fp / (fp - fq);
  return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
}

/**
 * The feasible region inside the box [x0, x1] x [y0, y1], as a polygon (counter-clockwise, no repeated vertex).
 * Empty array when the constraints have no common point there.
 */
export function feasiblePolygon(cs: readonly Constraint[], box: { x: [number, number]; y: [number, number] }): Pt[] {
  let poly: Pt[] = [
    { x: box.x[0], y: box.y[0] },
    { x: box.x[1], y: box.y[0] },
    { x: box.x[1], y: box.y[1] },
    { x: box.x[0], y: box.y[1] },
  ];
  for (const c of cs) {
    const next: Pt[] = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      const pin = inside(c, p);
      const qin = inside(c, q);
      if (pin) next.push(p);
      if (pin !== qin) next.push(cut(c, p, q));
    }
    poly = next;
    if (poly.length === 0) return [];
  }
  const out: Pt[] = [];
  for (const p of poly) if (!out.some((q) => Math.abs(q.x - p.x) < 1e-9 && Math.abs(q.y - p.y) < 1e-9)) out.push(p);
  return out;
}

/** True when the polygon touches the clipping box anywhere off the constraint lines (the region is then unbounded). */
export function touchesBox(poly: readonly Pt[], cs: readonly Constraint[], box: { x: [number, number]; y: [number, number] }): boolean {
  const onLine = (p: Pt) => cs.some((c) => Math.abs(c.a * p.x + c.b * p.y - c.c) < 1e-7);
  return poly.some(
    (p) => !onLine(p) && (Math.abs(p.x - box.x[0]) < 1e-9 || Math.abs(p.x - box.x[1]) < 1e-9 || Math.abs(p.y - box.y[0]) < 1e-9 || Math.abs(p.y - box.y[1]) < 1e-9),
  );
}

export interface LppFigureSpec {
  /** Each constraint EXACTLY as written in the row's question text (parsed; the test checks each is a substring of it). */
  constraints: string[];
  /** The corner points as the row's Diagram step names them, in its order, e.g. "C(30/13, 6/13)" or "(5, 0)". */
  corners: string[];
  frame: PlotFrame;
  /** Equation labels for the drawn lines, keyed by the constraint text; `at` = fraction along the line, `dy` = view offset. */
  lineLabels?: Record<string, { at?: number; dy?: number; dx?: number }>;
  /** Corner label offsets (view units), keyed by the corner text. */
  cornerOffsets?: Record<string, { dx: number; dy: number; anchor?: "start" | "middle" | "end" }>;
  title: string;
  desc: string;
}

/** "x + 2y ≤ 10" -> "x + 2y = 10" (the boundary line's label). */
export function boundaryLabel(constraint: string): string {
  return constraint.replace(/\s*(≤|≥|<=|>=)\s*/, " = ");
}

const BIG = 1e6;

/** Render the feasible-region SVG. Throws when a constraint does not parse or the region is empty (never a guessed figure). */
export function renderLpp(spec: LppFigureSpec): string {
  const cs: Constraint[] = [];
  for (const t of spec.constraints) {
    const parsed = parseConstraint(t);
    if (!parsed) throw new Error(`lpp: cannot parse constraint "${t}"`);
    cs.push(...parsed);
  }
  const poly = feasiblePolygon(cs, { x: [-BIG, BIG], y: [-BIG, BIG] });
  if (poly.length < 3) throw new Error("lpp: empty feasible region");
  if (touchesBox(poly, cs, { x: [-BIG, BIG], y: [-BIG, BIG] })) throw new Error("lpp: unbounded region (kit draws bounded regions only)");
  const plot = new Plot(spec.frame, spec.title, spec.desc);
  plot.region(poly);
  const originIsCorner = spec.corners.some((t) => parsePoints(t).some((q) => q.p.x === 0 && q.p.y === 0));
  plot.axes({ originLabel: !originIsCorner });
  for (const t of spec.constraints) {
    for (const c of parseConstraint(t)!) {
      // The axes themselves (x ≥ 0, y ≥ 0) are not drawn again.
      if (c.c === 0 && ((c.a === 0 && c.b !== 0) || (c.b === 0 && c.a !== 0))) continue;
      const lab = spec.lineLabels?.[t];
      plot.lineEq(c.a, c.b, c.c, boundaryLabel(t), lab?.at ?? 0.82, lab?.dy ?? -6, lab?.dx ?? 0);
    }
  }
  for (const corner of spec.corners) {
    const [pt] = parsePoints(corner);
    if (!pt) throw new Error(`lpp: cannot parse corner "${corner}"`);
    const o = spec.cornerOffsets?.[corner];
    plot.point(pt.p, corner, o?.dx ?? 6, o?.dy ?? -7, o?.anchor ?? "start");
  }
  return plot.toString();
}

/** The computed corner points of the spec's region (for the guard test). */
export function lppCorners(spec: Pick<LppFigureSpec, "constraints">): Pt[] {
  const cs = spec.constraints.flatMap((t) => parseConstraint(t) ?? []);
  return feasiblePolygon(cs, { x: [-BIG, BIG], y: [-BIG, BIG] });
}
