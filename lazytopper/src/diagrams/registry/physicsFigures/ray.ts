/** PHYS-SOLUTION-FIGURES-1 - ray optics drawings. Every ray is traced: Snell's law / total reflection at each face, the mirror and
 *  lens constructions for images. Generator code (never imported by the app). */
import { BLACK, Fig, GREY, SHADE, add, axes, deg, dirOf, len, lerp, meet, plot, polar, pt, sub, tickX, tickY, unit, type Pt } from "./draw";
import { n } from "../../kit/svgDoc";

export type Mk = (h: number, w?: number) => Fig;
export type Draw = (m: Mk) => Fig;

// ---------------------------------------------------------------- tracing

/** Refraction (or total reflection) of unit direction d at a surface with unit normal m, from index n1 to n2. */
export function refract(d: Pt, m: Pt, n1: number, n2: number): { d: Pt; tir: boolean; i: number; r: number } {
  const c = d.x * m.x + d.y * m.y;
  const nn = c > 0 ? m : pt(-m.x, -m.y);
  const cosi = Math.min(1, Math.abs(c));
  const sini = Math.sqrt(1 - cosi * cosi);
  const s = (n1 / n2) * sini;
  const i = (Math.asin(sini) * 180) / Math.PI;
  if (s > 1 + 1e-9) return { d: pt(d.x - 2 * c * m.x, d.y - 2 * c * m.y), tir: true, i, r: i };
  const cosr = Math.sqrt(1 - Math.min(1, s) ** 2);
  const k = n1 / n2;
  return { d: unit(pt(k * d.x + (cosr - k * cosi) * nn.x, k * d.y + (cosr - k * cosi) * nn.y)), tir: false, i, r: (Math.asin(Math.min(1, s)) * 180) / Math.PI };
}

export interface Medium {
  v: Pt[];
  n: number;
}
export interface Hit {
  p: Pt;
  m: Pt;
  tir: boolean;
  i: number;
  r: number;
}
export interface Traced {
  pts: Pt[];
  hits: Hit[];
}
const inside = (p: Pt, v: Pt[]): boolean => {
  let c = false;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++)
    if (v[i].y > p.y !== v[j].y > p.y && p.x < ((v[j].x - v[i].x) * (p.y - v[i].y)) / (v[j].y - v[i].y) + v[i].x) c = !c;
  return c;
};
/** Trace a ray through polygonal media (index 1 outside), with optional plane mirrors, until it leaves; the last leg is `out` long. */
export function trace(media: Medium[], start: Pt, dir: Pt, out = 70, mirrors: [Pt, Pt][] = []): Traced {
  const at = (p: Pt) => media.find((x) => inside(p, x.v))?.n ?? 1;
  const edges: { a: Pt; b: Pt; mirror: boolean }[] = mirrors.map(([a, b]) => ({ a, b, mirror: true }));
  for (const m of media) m.v.forEach((a, i) => edges.push({ a, b: m.v[(i + 1) % m.v.length], mirror: false }));
  const pts = [start];
  const hits: Hit[] = [];
  let p = start;
  let d = unit(dir);
  for (let k = 0; k < 14; k++) {
    let best: { t: number; e: (typeof edges)[number] } | null = null;
    for (const e of edges) {
      const s = sub(e.b, e.a);
      const det = d.x * s.y - d.y * s.x;
      if (Math.abs(det) < 1e-9) continue;
      const t = ((e.a.x - p.x) * s.y - (e.a.y - p.y) * s.x) / det;
      const q = ((e.a.x - p.x) * d.y - (e.a.y - p.y) * d.x) / det;
      if (t > 1e-6 && q > -1e-9 && q < 1 + 1e-9 && (!best || t < best.t - 1e-6)) best = { t, e };
    }
    if (!best) break;
    const h = add(p, d, best.t);
    const s = unit(sub(best.e.b, best.e.a));
    const m = pt(-s.y, s.x);
    const c = d.x * m.x + d.y * m.y;
    const i = (Math.acos(Math.min(1, Math.abs(c))) * 180) / Math.PI;
    const r = best.e.mirror ? { d: pt(d.x - 2 * c * m.x, d.y - 2 * c * m.y), tir: true, i, r: i } : refract(d, m, at(add(h, d, -0.05)), at(add(h, d, 0.05)));
    pts.push(h);
    hits.push({ p: h, m, tir: r.tir, i: r.i, r: r.r });
    d = r.d;
    p = h;
  }
  pts.push(add(p, d, out));
  return { pts, hits };
}

const glass = (f: Fig, v: Pt[]) => f.shape(v, "#f1f3f5", BLACK);
const guide = (f: Fig, x: number, y0: number, y1: number) => f.l(pt(x, y0), pt(x, y1), { w: 0.7, dash: true, colour: GREY });
const axisLine = (f: Fig, y: number, x0 = 6, x1 = 414) => f.l(pt(x0, y), pt(x1, y), { w: 1, colour: GREY });
/** Angle between the directions of two points seen from c. */
const angle = (f: Fig, c: Pt, p: Pt, q: Pt, r: number, label?: string, gap = 11) => f.arc(c, r, dirOf(c, p), dirOf(c, q), label, gap);
/** A point on the normal at h, on the same side of the face as q. */
const side = (h: Hit, q: Pt, k = 20): Pt => add(h.p, h.m, (q.x - h.p.x) * h.m.x + (q.y - h.p.y) * h.m.y >= 0 ? k : -k);

// ---------------------------------------------------------------- mirrors and lenses

/** A thin biconvex outline; rays bend at the lens plane x. */
export function lensShape(f: Fig, x: number, y: number, half: number, thick = 9): void {
  f.path(`M ${n(x)} ${n(y - half)} Q ${n(x + 2 * thick)} ${n(y)} ${n(x)} ${n(y + half)} Q ${n(x - 2 * thick)} ${n(y)} ${n(x)} ${n(y - half)} Z`, { colour: BLACK, width: 1.4, fill: "#f1f3f5" });
}
function concaveShape(f: Fig, x: number, y: number, half: number): void {
  f.path(
    `M ${n(x - 9)} ${n(y - half)} L ${n(x + 9)} ${n(y - half)} Q ${n(x - 5)} ${n(y)} ${n(x + 9)} ${n(y + half)} L ${n(x - 9)} ${n(y + half)} Q ${n(x + 5)} ${n(y)} ${n(x - 9)} ${n(y - half)} Z`,
    { colour: BLACK, width: 1.4, fill: "#f1f3f5" },
  );
}
/** x-offset of a mirror's surface from its pole at height dy. k > 1: heights are drawn k times enlarged (the usual ray-diagram
 *  practice), so the arc is flatter and the rays keep to the mirror formula. */
const sag = (R: number, dy: number, k: number) => R * (1 - Math.sqrt(1 - (dy / (k * R)) ** 2));
/** A mirror arc of centre c and radius R whose pole is at angle a, half-height `half`, hatched on its back (outside / inside the arc). */
export function mirrorArc(f: Fig, c: Pt, R: number, a: 0 | 180, half: number, back: "out" | "in", k = 1): void {
  const s = a === 0 ? 1 : -1;
  const at = (dy: number) => pt(c.x + s * (R - sag(R, dy, k)), c.y + dy);
  const [p, q] = s > 0 ? [at(-half), at(half)] : [at(half), at(-half)];
  f.path(`M ${n(p.x)} ${n(p.y)} A ${n(R)} ${n(k * R)} 0 0 1 ${n(q.x)} ${n(q.y)}`, { colour: BLACK, width: 2.2 });
  const d = back === "out" ? s : -s;
  for (let y = -half + 4; y < half; y += 8) f.l(at(y), add(at(y), pt(7 * d, 5)), { colour: GREY, w: 1 });
}
const arrowUp = (f: Fig, x: number, y0: number, y1: number, dash = false) => f.l(pt(x, y0), pt(x, y1), { w: 2.4, arrow: "end", dash });

interface MirrorSpec {
  kind: "concave" | "convex";
  /** View units: focal length, object distance, object height. */
  f: number;
  u: number;
  h: number;
  px: number;
  y: number;
  H: number;
  second: "pole" | "centre" | "focus";
  top?: string;
  foot?: string;
  half?: number;
  /** Enlargement of heights in the shape of the mirror. */
  k?: number;
  M?: boolean;
  angles?: boolean;
  tail?: number;
}
export function mirrorFig(m: Mk, s: MirrorSpec): Fig {
  const f = m(s.H);
  const { px, y } = s;
  const T = s.top ?? "B";
  const A = s.foot ?? "A";
  const R = 2 * s.f;
  const sg = s.kind === "concave" ? -1 : 1; // side of F and C
  const F = pt(px + sg * s.f, y);
  const C = pt(px + sg * R, y);
  const P = pt(px, y);
  const k = s.k ?? 1.6;
  const onArc = (yy: number) => pt(px + sg * sag(R, yy - y, k), yy);
  const left = (d: Pt) => (d.x < 0 ? unit(d) : unit(pt(-d.x, -d.y)));
  const B = pt(px - s.u, y - s.h);
  axisLine(f, y, 8, s.kind === "convex" ? Math.min(412, C.x + 22) : Math.min(412, px + 30));
  // The image is where the mirror formula puts it: 1/v + 1/u = 1/f, distances measured in front of the mirror.
  const v = 1 / (1 / (-sg * s.f) - 1 / s.u);
  const I = pt(px - v, y + (s.h * v) / s.u);
  const M1 = onArc(B.y);
  const o1 = left(sub(M1, I));
  const viaC = () => {
    // Along the radius B-C: normal incidence, so the ray returns on itself.
    const d = unit(sub(C, B));
    let q = B;
    for (let i = 0; i < 60; i++) q = add(B, d, (onArc(q.y).x - B.x) / d.x);
    return q;
  };
  f.at.Q = viaC();
  let H2 = P;
  if (s.second === "centre") H2 = f.at.Q;
  else if (s.second === "focus") H2 = onArc(I.y);
  const o2 = s.second === "focus" ? pt(-1, 0) : left(sub(H2, I));
  const real = v > 0;
  // How far the drawn ray 1 (or its extension) misses F: checked in physicsFigures.test.ts.
  f.at.crossing = meet(M1, sub(I, M1), P, pt(1, 0));
  f.at.F = F;
  f.at.I = I;
  if (s.kind === "concave" && !real) axisLine(f, y, px, Math.min(412, I.x + 12));
  mirrorArc(f, C, R, s.kind === "concave" ? 0 : 180, s.half ?? Math.max(s.h, Math.abs(H2.y - y)) + 16, s.kind === "concave" ? "out" : "in", k);
  f.ray([B, M1]);
  f.ray([B, H2], s.second === "centre" ? 0.36 : 0.6);
  const tail = s.tail ?? 24;
  if (real) {
    f.ray([M1, I], 0.42).l(I, add(I, o1, tail));
    f.ray([H2, I], s.second === "focus" ? 0.35 : 0.5).l(I, add(I, o2, tail));
  } else {
    f.ray([M1, add(M1, o1, tail)]);
    const L = s.second === "centre" ? Math.max(tail, len(sub(B, H2)) + 34) : tail;
    f.ray([H2, add(H2, o2, L)], s.second === "centre" ? 0.68 : 0.6);
    f.dash(M1, I).dash(H2, I);
    if (s.kind === "convex") {
      f.dash(I, F);
      if (s.second === "centre") f.dash(I, C);
    }
  }
  arrowUp(f, B.x, y, B.y);
  arrowUp(f, I.x, y, I.y, !real);
  f.t(B.x, B.y - 7, T, { a: "middle" }).t(B.x, y + 16, A, { a: "middle" });
  if (real) f.t(I.x, I.y + 17, `${T}′`, { a: "middle" }).t(I.x, y - 7, `${A}′`, { a: "middle" });
  else f.t(I.x, I.y - 7, `${T}′`, { a: "middle" }).t(I.x, y + 16, `${A}′`, { a: "middle" });
  for (const [q, lab] of [[F, "F"], [C, "C"]] as const) {
    f.dot(q, 2.4);
    const clash = Math.abs(q.x - B.x) < 14 || (!real && Math.abs(q.x - I.x) < 14);
    f.t(q.x + (clash ? 8 : 0), y + 16, lab, { a: clash ? "start" : "middle" });
  }
  f.t(px + (s.kind === "concave" ? 13 : -12), y + 16, "P", { a: "middle" });
  if (s.M) f.t(M1.x + 12, M1.y - 5, "M");
  if (s.angles) f.arc(P, 60, dirOf(P, B), 180).arc(P, 54, 180, 360 - dirOf(P, B)).t(px - 74, y + 50, "∠i = ∠r", { a: "middle" }).l(pt(px - 70, y + 37), pt(px - 57, y + 6), { w: 1, arrow: "end" });
  return f;
}
/** Distance lines under a mirror figure: [from x, to x, y, label, start y of its guides]. */
const dims = (f: Fig, rows: [number, number, number, string][], from: number) => {
  for (const [a, b, y, l] of rows) {
    f.dim(pt(a, y), pt(b, y), l);
    guide(f, a, from, y + 4);
    guide(f, b, from, y + 4);
  }
  return f;
};

interface LensSpec {
  kind: "convex" | "concave";
  f: number;
  u: number;
  h: number;
  x: number;
  y: number;
  H: number;
  half: number;
  twoF?: boolean;
  tail?: number;
}
export function lensFig(m: Mk, s: LensSpec): Fig {
  const f = m(s.H);
  const O = pt(s.x, s.y);
  const B = pt(s.x - s.u, s.y - s.h);
  const F1 = pt(s.x - s.f, s.y);
  const F2 = pt(s.x + s.f, s.y);
  axisLine(f, s.y);
  (s.kind === "convex" ? lensShape : concaveShape)(f, s.x, s.y, s.half);
  const Q = pt(s.x, B.y);
  const o1 = s.kind === "convex" ? unit(sub(F2, Q)) : unit(sub(Q, F1));
  const o2 = unit(sub(O, B));
  const I = meet(Q, o1, B, o2);
  const real = I.x > s.x;
  const tail = s.tail ?? 24;
  f.ray([B, Q]).ray([B, O]);
  if (real) f.ray([Q, I], 0.4).l(I, add(I, o1, tail)).ray([O, I], 0.5).l(I, add(I, o2, tail));
  else {
    f.ray([Q, add(Q, o1, tail)]).ray([O, add(O, o2, tail)]);
    if (s.kind === "convex") f.dash(Q, I).dash(B, I);
    else f.dash(Q, F1);
  }
  arrowUp(f, B.x, s.y, B.y);
  arrowUp(f, I.x, s.y, I.y, !real);
  f.t(B.x, B.y - 7, "B", { a: "middle" }).t(B.x, s.y + 16, "A", { a: "middle" });
  if (real) f.t(I.x, I.y + 17, "B′", { a: "middle" }).t(I.x, s.y - 7, "A′", { a: "middle" });
  else f.t(I.x + (s.kind === "concave" ? -9 : 0), I.y - 7, "B′", { a: "middle" }).t(I.x, s.y + 16, "A′", { a: "middle" });
  f.t(s.x + 5, s.y + 16, "O");
  const marks: [number, string][] = [[-s.f, "F_1"], [s.f, "F_2"]];
  if (s.twoF) marks.push([-2 * s.f, "2F_1"], [2 * s.f, "2F_2"]);
  for (const [d, lab] of marks) f.dot(pt(s.x + d, s.y), 2.4).t(s.x + d, s.y + 16, lab, { a: "middle" });
  return f;
}

// ---------------------------------------------------------------- instruments

const at = (p: Pt, through: Pt, x: number): Pt => meet(p, sub(through, p), pt(x, 0), pt(0, 1));

function telescope(m: Mk): Fig {
  const f = m(236);
  const y = 96;
  const xo = 62;
  const fo = 196;
  const fe = 62;
  const xe = xo + fo + fe;
  const h = 24;
  const Bp = pt(xo + fo, y + h);
  const slope = h / fo;
  axisLine(f, y);
  lensShape(f, xo, y, 60, 10);
  lensShape(f, xe, y, 46, 8);
  const out = unit(sub(pt(xe, y), Bp));
  for (const dy of [-28, 0, 28]) {
    const Q = pt(xo, y + dy);
    const E = at(Q, Bp, xe);
    f.ray([pt(10, Q.y - (xo - 10) * slope), Q], 0.5).ray([Q, Bp], 0.45).ray([Bp, E], 0.6).ray([E, add(E, out, 88)], 0.6);
    if (dy !== 0) f.dash(E, add(E, out, -150));
  }
  f.dash(Bp, pt(xe, y));
  arrowUp(f, Bp.x, y, Bp.y);
  f.arc(pt(xo, y), 46, 180 - (Math.atan(slope) * 180) / Math.PI, 180).t(6, y + 15, "α");
  f.arc(pt(xe, y), 30, 180, 180 + (Math.atan(h / fe) * 180) / Math.PI).t(xe - 41, y + 12, "β", { a: "middle" });
  f.t(xo, 28, "Objective", { a: "middle" }).t(xe, 42, "Eyepiece", { a: "middle" });
  f.t(xo + 5, y + 15, "O").t(xe + 6, y - 6, "E").t(Bp.x, y - 8, "F_o, F_e", { a: "middle" });
  f.t(Bp.x - 6, y + 14, "A′", { a: "end" }).t(Bp.x - 3, Bp.y + 15, "B′", { a: "end" }).t(Bp.x + 4, y + 16, "h", { size: 12 });
  f.dim(pt(xo, 210), pt(Bp.x, 210), "f_o").dim(pt(Bp.x, 210), pt(xe, 210), "f_e");
  guide(f, xo, y + 62, 214);
  guide(f, Bp.x, Bp.y + 20, 214);
  guide(f, xe, y + 48, 214);
  f.t(414, 14, "final image at infinity", { a: "end", size: 12 });
  return f;
}

function telescopeNear(m: Mk): Fig {
  const f = m(250);
  const y = 84;
  const xo = 50;
  const fo = 200;
  const fe = 72;
  const ue = 50; // the first image lies inside the focal length of the eyepiece
  const ve = 1 / (1 / ue - 1 / fe);
  const xe = xo + fo + ue;
  const h = 24;
  const Bp = pt(xo + fo, y + h);
  const Bpp = pt(xe - ve, y + (h * ve) / ue);
  const slope = h / fo;
  axisLine(f, y);
  lensShape(f, xo, y, 56, 10);
  lensShape(f, xe, y, 46, 8);
  for (const dy of [-26, 0, 26]) {
    const Q = pt(xo, y + dy);
    const E = at(Q, Bp, xe);
    f.ray([pt(8, Q.y - (xo - 8) * slope), Q], 0.5).ray([Q, Bp], 0.4).ray([Bp, E], 0.6).ray([E, add(E, unit(sub(E, Bpp)), 96)], 0.6);
    f.dash(E, Bpp);
  }
  arrowUp(f, Bp.x, y, Bp.y);
  arrowUp(f, Bpp.x, y, Bpp.y, true);
  f.t(xo, 22, "Objective", { a: "middle" }).t(xe, 32, "Eyepiece", { a: "middle" });
  f.dot(pt(xe - fe, y), 2.4).t(xe - fe - 2, y - 8, "F_e", { a: "middle" }).t(Bp.x + 3, y - 8, "F_o", { a: "middle" });
  f.t(Bp.x - 12, Bp.y + 14, "B′", { a: "middle" }).t(Bpp.x - 6, Bpp.y + 2, "B″", { a: "end" }).t(Bpp.x + 5, y - 9, "A″");
  f.dim(pt(xo, 170), pt(Bp.x, 170), "f_o", -50).dim(pt(xe - fe, 192), pt(xe, 192), "f_e", 0, 15).dim(pt(Bpp.x, 232), pt(xe, 232), "D (25 cm)");
  guide(f, xo, y + 58, 174);
  guide(f, Bp.x, Bp.y + 4, 174);
  guide(f, xe, y + 48, 236);
  guide(f, Bpp.x, Bpp.y + 4, 236);
  guide(f, xe - fe, y + 4, 196);
  return f;
}

function microscope(m: Mk, inf: boolean, images = false): Fig {
  const f = m(inf ? 236 : 262);
  const y = inf ? 104 : 92;
  const xo = 92;
  const fo = 40;
  const uo = 58;
  const h = 15;
  const vo = 1 / (1 / fo - 1 / uo);
  const hi = (h * vo) / uo;
  const fe = inf ? 66 : 70;
  const ue = inf ? fe : 47;
  const B = pt(xo - uo, y - h);
  const Bp = pt(xo + vo, y + hi);
  const xe = Bp.x + ue;
  const ve = 1 / (1 / ue - 1 / (inf ? fe + 1 : fe));
  const Bpp = pt(xe - ve, y + (hi * ve) / ue);
  axisLine(f, y);
  lensShape(f, xo, y, 34, 7);
  lensShape(f, xe, y, 62, 11);
  for (const Q of [pt(xo, B.y), pt(xo, y)]) {
    const E = at(Q, Bp, xe);
    const o = inf ? unit(sub(pt(xe, y), Bp)) : unit(sub(E, Bpp));
    f.ray([B, Q], 0.6).ray([Q, Bp], 0.45).ray([Bp, E], 0.6).ray([E, add(E, o, 100)], 0.6);
    f.dash(E, inf ? add(E, o, -150) : Bpp);
  }
  if (inf) f.dash(Bp, pt(xe, y));
  arrowUp(f, B.x, y, B.y);
  arrowUp(f, Bp.x, y, Bp.y);
  if (!inf) arrowUp(f, Bpp.x, y, Bpp.y, true);
  f.t(xo, y - 42, images ? "Objective L_o (f_o)" : "Objective (f_o)", { a: "middle" }).t(xe, y - 70, images ? "Eyepiece L_e (f_e)" : "Eyepiece (f_e)", { a: "middle" });
  if (!images) f.t(xo + 4, y + 15, "O").t(xe + 5, y - 5, "E");
  f.t(B.x, B.y - 7, images ? "O" : "B", { a: "middle" });
  if (!images) f.t(B.x - 4, y + 15, "A", { a: "middle" });
  f.dot(pt(xo - fo, y), 2.4).t(xo - fo + 5, y + 16, "F_o", { a: "middle" });
  if (images) f.t(Bp.x + 8, y - 7, "I_1", { a: "middle" }).t(Bpp.x - 6, y + 60, "I", { a: "end" });
  else f.t(Bp.x + (inf ? 0 : 6), y - 7, inf ? "A′, F_e" : "A′", { a: "middle" }).t(Bp.x - 4, Bp.y + 14, "B′", { a: "end" });
  if (inf) f.t(414, 14, "final image at infinity", { a: "end", size: 12 });
  else {
    f.dot(pt(xe - fe, y), 2.4).t(xe - fe, y - 7, "F_e", { a: "middle" });
    if (!images) f.t(Bpp.x - 5, Bpp.y + 2, "B″", { a: "end" }).t(Bpp.x + 5, y - 7, "A″");
    f.dim(pt(Bpp.x, 244), pt(xe, 244), "D");
    guide(f, Bpp.x, Bpp.y + 6, 248);
  }
  const yd = inf ? 206 : 184;
  f.dim(pt(B.x, yd), pt(xo, yd), "u_o").dim(pt(xo, yd), pt(Bp.x, yd), "v_o", inf ? 0 : 22).dim(pt(Bp.x, yd), pt(xe, yd), inf ? "f_e" : "u_e");
  guide(f, B.x, y + 20, yd + 4);
  guide(f, xo, y + 36, yd + 4);
  guide(f, Bp.x, Bp.y + 6, yd + 4);
  guide(f, xe, y + 62, inf ? yd + 4 : 248);
  return f;
}

function cassegrain(m: Mk): Fig {
  const f = m(210);
  const y = 104;
  const V = 318; // vertex of the primary (a parabola of focal length fp)
  const fp = 206;
  const F = pt(V - fp, y);
  const G = pt(V + 38, y); // where the secondary (a hyperbola with foci F and G) sends the light
  const vs = 176;
  const cx = (F.x + G.x) / 2;
  const a = cx - vs;
  const b2 = ((G.x - F.x) / 2) ** 2 - a * a;
  const prim = (dy: number) => pt(V - (dy * dy) / (4 * fp), y + dy);
  const sec = (dy: number) => pt(cx - a * Math.sqrt(1 + (dy * dy) / b2), y + dy);
  axisLine(f, y, 8);
  for (const s of [-1, 1]) {
    const pts: Pt[] = [];
    for (let d = 13; d <= 76; d += 3) pts.push(prim(s * d));
    f.curve(pts, { w: 2.4 });
    for (let d = 17; d <= 74; d += 8) f.l(prim(s * d), add(prim(s * d), pt(7, 4)), { w: 1, colour: GREY });
  }
  const sp: Pt[] = [];
  for (let d = -26; d <= 26; d += 2) sp.push(sec(d));
  f.curve(sp, { w: 2.4 });
  for (let d = -23; d <= 24; d += 8) f.l(sec(d), add(sec(d), pt(-7, 4)), { w: 1, colour: GREY });
  const xe = G.x + 26;
  lensShape(f, xe, y, 20, 6);
  for (const dy of [-60, -40, 40, 60]) {
    const P1 = prim(dy);
    let lo = 0; // solve for the point of the secondary on the line P1-F
    let hi = Math.abs(dy);
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2;
      if (mid < Math.abs(((sec(mid).x - F.x) / (P1.x - F.x)) * dy)) lo = mid;
      else hi = mid;
    }
    const S = sec(lo * Math.sign(dy));
    const E = at(S, G, xe);
    f.ray([pt(12, y + dy), P1], 0.3).ray([P1, S], 0.4).ray([S, G], 0.45).l(G, E).l(E, add(E, pt(26, 0)));
  }
  f.arrowHead(pt(395, y), pt(413, y), BLACK, 8);
  f.t(V - 6, 18, "Primary concave mirror (objective)", { a: "middle", size: 12 });
  f.t(vs - 8, y + 84, "Secondary", { a: "middle", size: 12 }).t(vs - 8, y + 98, "convex mirror", { a: "middle", size: 12 });
  f.l(pt(vs - 6, y + 72), pt(vs - 1, y + 30), { w: 1, arrow: "end" });
  f.t(xe, y - 28, "Eyepiece", { a: "middle", size: 12 }).t(G.x - 3, y + 17, "I", { a: "middle" });
  f.t(12, 34, "parallel rays from a distant object", { size: 12 });
  f.t(V + 9, y + 42, "central hole", { size: 12 }).l(pt(V + 22, y + 30), pt(V + 3, y + 9), { w: 1, arrow: "end" });
  return f;
}

// ---------------------------------------------------------------- prisms

interface PrismSpec {
  n: number;
  i: number;
  names: { in?: string; q: string; r: string; out?: string; N?: string; N1?: string; N2?: string; D?: string };
  d: string;
}
export function prismFig(m: Mk, s: PrismSpec): Fig {
  const f = m(232);
  const A = pt(210, 26);
  const B = polar(A, 196, 240);
  const C = polar(A, 196, 300);
  glass(f, [A, B, C]);
  const Q = lerp(A, B, 0.5);
  const start = polar(Q, 104, 150 + s.i); // the outward normal of AB points along 150 degrees
  const tr = trace([{ v: [A, B, C], n: s.n }], start, sub(Q, start), 104);
  const [h1, h2] = tr.hits;
  const [P0, , R, S] = tr.pts;
  const Np = meet(h1.p, h1.m, h2.p, h2.m);
  f.dash(polar(Q, 48, 150), Np).dash(polar(R, 48, 30), Np);
  const D = meet(P0, sub(Q, P0), S, sub(R, S));
  f.dash(Q, add(D, unit(sub(Q, P0)), 62)).dash(R, D);
  f.ray(tr.pts);
  f.arc(Q, 24, 150, 150 + s.i, "i", 10);
  angle(f, Q, Np, R, 32, "r_1", 10);
  angle(f, R, Np, Q, 32, "r_2", 10);
  angle(f, R, side(h2, S), S, 24, "e", 10);
  angle(f, D, add(D, sub(Q, P0)), S, 24, s.d, 12);
  f.arc(A, 18, 240, 300);
  f.t(A.x, A.y - 8, "A", { a: "middle" }).t(B.x - 6, B.y + 14, "B", { a: "end" }).t(C.x + 6, C.y + 14, "C");
  const nm = s.names;
  f.t(Q.x - 6, Q.y - 9, nm.q, { a: "end" }).t(R.x + 6, R.y - 9, nm.r);
  if (nm.in) f.t(P0.x - 2, P0.y + 15, nm.in, { a: "middle" });
  if (nm.out) f.t(S.x + 4, S.y + 13, nm.out, { a: "middle" });
  if (nm.N) f.t(Np.x, Np.y + 16, nm.N, { a: "middle" });
  if (nm.D) f.t(D.x, D.y - 8, nm.D, { a: "middle" });
  if (nm.N1) f.t(polar(Q, 54, 150).x, polar(Q, 54, 150).y, nm.N1, { a: "end" });
  if (nm.N2) f.t(polar(R, 54, 30).x, polar(R, 54, 30).y, nm.N2);
  return f;
}
/** Angle of incidence at minimum deviation. */
const minDev = (nn: number, A = 60) => (Math.asin(nn * Math.sin(deg(A / 2))) * 180) / Math.PI;
export function deviation(i: number, nn: number, A = 60): number {
  const r1 = Math.asin(Math.sin(deg(i)) / nn);
  return i + (Math.asin(nn * Math.sin(deg(A) - r1)) * 180) / Math.PI - A;
}
function deviationGraph(m: Mk): Fig {
  const f = m(238);
  const v = axes(f, { x: 58, y: 26, w: 320, h: 172 }, { X: [22, 92], Y: [33, 62], x: "Angle of incidence (i)", y: "Angle of deviation (δ)", O: false });
  plot(f, v, (i) => deviation(i, 1.5), 28.6, 89, { n: 160 });
  const im = minDev(1.5);
  const dm = 2 * im - 60;
  f.dash(v(im, 33), v(im, dm)).dash(v(22, dm), v(im, dm)).dot(v(im, dm), 3);
  tickX(f, v, im, "i = e", { y: 33 });
  tickY(f, v, dm, "δ_m", { x: 22 });
  return f;
}

/** A ray traced through polygonal prisms. */
interface PathSpec {
  H: number;
  media: Medium[];
  start: Pt;
  dir: Pt;
  out?: number;
  verts: [Pt, string, number, number][];
  /** [hit index, label of the incidence angle, label of the angle on leaving]. */
  marks?: [number, string, string][];
  mirrors?: [Pt, Pt][];
  extra?: (f: Fig, tr: Traced) => void;
}
function pathFig(m: Mk, s: PathSpec): Fig {
  const f = m(s.H);
  for (const g of s.media) glass(f, g.v);
  const tr = trace(s.media, s.start, s.dir, s.out ?? 60, s.mirrors);
  for (const [k, a, b] of s.marks ?? []) {
    const h = tr.hits[k];
    f.dash(add(h.p, h.m, -34), add(h.p, h.m, 34));
    angle(f, h.p, side(h, tr.pts[k]), tr.pts[k], 20, a, 14);
    if (b) angle(f, h.p, side(h, tr.pts[k + 2]), tr.pts[k + 2], 20, b, 14);
  }
  f.ray(tr.pts);
  for (const [p, t, dx, dy] of s.verts) f.t(p.x + dx, p.y + dy, t, { a: "middle" });
  s.extra?.(f, tr);
  return f;
}
/** Normal incidence on the left face of an equilateral prism whose critical angle is 60 degrees: the ray leaves along the right face. */
function grazePrism(m: Mk, V: [string, string, string], n0: string): Fig {
  const f = m(232);
  const T = [pt(210, 26), polar(pt(210, 26), 196, 240), polar(pt(210, 26), 196, 300)];
  glass(f, T);
  const Q = lerp(T[0], T[1], 0.3);
  const R = meet(Q, polar(pt(0, 0), 1, 330), T[0], sub(T[2], T[0]));
  const g = polar(pt(0, 0), 2, 30); // the grazing ray, drawn just outside the face it runs along
  f.dash(polar(R, 40, 30), polar(R, 40, 210)).ray([polar(Q, 90, 150), Q, R]).ray([add(R, g), polar(add(R, g), 84, 300)], 0.7);
  f.square(Q, polar(pt(0, 0), 1, 60), polar(pt(0, 0), 1, 330), 8).arc(R, 24, 150, 210, "60°", 15).arc(T[0], 16, 240, 300);
  f.dash(R, polar(R, 74, 330)).arc(R, 46, 300, 330, "δ = 30°", 32);
  f.t(polar(Q, 90, 150).x, polar(Q, 90, 150).y - 6, "P", { a: "middle" }).t(Q.x - 2, Q.y + 18, "Q", { a: "end" });
  f.t(T[0].x, 18, V[0], { a: "middle" }).t(T[1].x - 8, T[1].y + 13, V[1], { a: "middle" }).t(T[2].x + 9, T[2].y + 13, V[2], { a: "middle" });
  f.t(350, 70, "e = 90°", { a: "middle" });
  if (n0) f.t(210, 184, n0, { a: "middle" });
  return f;
}
/** Right-angled isosceles prism: A top, B right angle below it, C to the right of B. */
const iso = (x: number, y: number, s: number): [Pt, Pt, Pt] => [pt(x, y), pt(x, y + s), pt(x + s, y + s)];
const isoVerts = ([A, B, C]: [Pt, Pt, Pt]): [Pt, string, number, number][] => [[A, "A", 0, -7], [B, "B", -9, 12], [C, "C", 10, 12]];
const eq = (A: Pt, L: number): [Pt, Pt, Pt] => [A, polar(A, L, 240), polar(A, L, 300)];
const eqVerts = ([A, B, C]: [Pt, Pt, Pt]): [Pt, string, number, number][] => [[A, "A", 0, -7], [B, "B", -8, 13], [C, "C", 9, 13]];

// ---------------------------------------------------------------- fibre, slab, tank

function fibre(m: Mk): Fig {
  const f = m(170);
  const [top, bot, x0, x1, g, y0] = [66, 114, 62, 366, 24, 90];
  f.shape([pt(x0, top - 20), pt(x1, top - 20), pt(x1, bot + 20), pt(x0, bot + 20)], SHADE, BLACK);
  f.shape([pt(x0, top), pt(x1, top), pt(x1, bot), pt(x0, bot)], "#ffffff", BLACK);
  const outer = (Math.asin(1.5 * Math.sin(deg(g))) * 180) / Math.PI; // Snell at the end faces, core index 1.5
  const pts = [pt(x0 - 52, y0 + 52 * Math.tan(deg(outer))), pt(x0, y0)];
  const hits: Pt[] = [];
  let p = pt(x0, y0);
  let s = -1;
  for (;;) {
    const nx = p.x + (s < 0 ? p.y - top : bot - p.y) / Math.tan(deg(g));
    if (nx > x1) break;
    p = pt(nx, s < 0 ? top : bot);
    pts.push(p);
    hits.push(p);
    s = -s;
  }
  p = pt(x1, p.y + s * (x1 - p.x) * Math.tan(deg(g)));
  pts.push(p, pt(x1 + 46, p.y + s * 46 * Math.tan(deg(outer))));
  const h = hits[0];
  f.dash(pt(h.x, top - 16), pt(h.x, top + 40)).arc(h, 22, 180 + g, 270, "i", 9).arc(h, 22, 270, 360 - g, "i", 9);
  f.ray(pts);
  hits.forEach((q, k) => f.t(q.x, q.y + (k % 2 ? 15 : -5), "TIR", { a: "middle", size: 11 }));
  f.t(118, 160, "Core (n_1, high)", { size: 12, a: "middle" }).t(302, 160, "Cladding (n_2, low)", { a: "middle", size: 12 });
  f.l(pt(118, 148), pt(128, 103), { w: 1, arrow: "end" }).l(pt(302, 148), pt(310, 126), { w: 1, arrow: "end" });
  f.t(210, 28, "n_1 > n_2,  i > critical angle", { a: "middle", size: 12 });
  return f;
}
function fibreCurved(m: Mk): Fig {
  const f = m(236);
  const c = pt(210, 292);
  const [R1, R2, step] = [208, 248, 13];
  const sector = (r1: number, r2: number, fill: string) => {
    const pts: Pt[] = [];
    for (let a = 142; a >= 38; a -= 2) pts.push(polar(c, r2, a));
    for (let a = 38; a <= 142; a += 2) pts.push(polar(c, r1, a));
    f.shape(pts, fill, BLACK);
  };
  sector(R1 - 16, R2 + 16, SHADE);
  sector(R1, R2, "#ffffff");
  // Equal angular steps between the two walls: by symmetry each reflection then has equal angles.
  const pts: Pt[] = [];
  let a = 135;
  let out = true;
  while (a > 40) {
    pts.push(polar(c, out ? R2 : R1, a));
    out = !out;
    a -= step;
  }
  const cut = (from: Pt, to: Pt, at0: number) => meet(from, sub(to, from), c, sub(polar(c, 1, at0), c));
  const first = cut(polar(c, R1, 135 + step), pts[0], 142);
  const last = cut(pts[pts.length - 1], polar(c, out ? R2 : R1, a), 38);
  // Snell's law at the two end faces (core index 1.5), traced outwards from the core.
  const outside = (p: Pt, from: Pt, a0: number) => add(p, refract(unit(sub(p, from)), pt(-Math.sin(deg(a0)), -Math.cos(deg(a0))), 1.5, 1).d, 40);
  f.ray([outside(first, pts[0], 142), first]).ray([first, ...pts, last]).ray([last, outside(last, pts[pts.length - 1], 38)]);
  f.t(210, 126, "Core: high n   Cladding: low n", { a: "middle", size: 12 });
  f.l(pt(150, 112), pt(170, 69), { w: 1, arrow: "end" }).l(pt(255, 112), pt(247, 93), { w: 1, arrow: "end" });
  f.t(210, 18, "total internal reflection at each core–cladding boundary", { a: "middle", size: 12 });
  return f;
}
function slab(m: Mk): Fig {
  const f = m(250);
  const y1 = 74;
  const y2 = 170;
  const v = [pt(40, y1), pt(380, y1), pt(380, y2), pt(40, y2)];
  glass(f, v);
  const B = pt(160, y1);
  const i = 52;
  const start = add(B, pt(-Math.sin(deg(i)), -Math.cos(deg(i))), 84);
  const tr = trace([{ v, n: 1.5 }], start, sub(B, start), 92);
  const E = tr.pts[2];
  const d = unit(sub(B, start));
  const D = add(B, d, (E.x - B.x) * d.x + (E.y - B.y) * d.y); // foot of the perpendicular from E on the incident line produced
  f.dash(pt(B.x, y1 - 50), pt(B.x, y1 + 62)).dash(pt(E.x, y2 - 46), pt(E.x, y2 + 58)).dash(B, add(D, d, 70));
  f.ray(tr.pts);
  f.l(E, D, { w: 1.3 }).square(D, unit(sub(E, D)), pt(-d.x, -d.y), 7);
  f.arc(B, 26, 90, 90 + i, "i", 9).arc(B, 40, 270, 270 + tr.hits[0].r, "r", 9);
  f.arc(E, 26, 90, 90 + tr.hits[1].i, "r", 9).arc(E, 30, 270, 270 + tr.hits[1].r, "i", 9);
  f.t(B.x - 9, y1 - 6, "B", { a: "end" }).t(E.x - 9, y2 + 15, "C", { a: "end" }).t(D.x + 11, D.y - 3, "D");
  const mid = lerp(E, D, 0.5);
  f.l(add(mid, pt(66, -30)), add(mid, pt(5, -2)), { w: 1, arrow: "end" }).t(mid.x + 68, mid.y - 31, "lateral shift CD");
  f.dim(pt(62, y1), pt(62, y2), "d", 11, 4);
  f.t(372, y1 - 7, "air", { a: "end", size: 12 }).t(372, y1 + 17, "glass slab", { a: "end", size: 12 }).t(372, y2 + 17, "air", { a: "end", size: 12 });
  return f;
}
function tank(m: Mk): Fig {
  const f = m(230);
  const ys = 78;
  const yb = 190;
  const S = pt(210, yb - 4);
  const Hh = S.y - ys;
  const Cd = (Math.asin(3 / 4) * 180) / Math.PI; // liquid of index 4/3
  const r = Hh * Math.tan(deg(Cd));
  f.shape([pt(50, ys), pt(370, ys), pt(370, yb), pt(50, yb)], "#f1f3f5");
  f.polyline([pt(50, 46), pt(50, yb), pt(370, yb), pt(370, 46)], { colour: BLACK, width: 2 });
  f.l(pt(50, ys), pt(370, ys), { w: 1.4 }).dash(pt(210, 40), S);
  const o = (Math.asin((4 / 3) * Math.sin(deg(24))) * 180) / Math.PI;
  for (const s of [-1, 1]) {
    const Q = pt(210 + s * r, ys);
    f.dash(pt(Q.x, 48), pt(Q.x, ys + 50)).ray([S, Q], 0.5).ray([Q, pt(Q.x + s * 40, ys)], 0.7);
    const q = pt(210 + s * Hh * Math.tan(deg(24)), ys); // a ray inside the cone emerges, bent away from the normal
    f.ray([S, q], 0.6).ray([q, polar(q, 46, 90 - s * o)], 0.6);
  }
  f.dot(S, 4.5);
  f.arc(pt(210 + r, ys), 24, 270 - Cd, 270, "C", 10).arc(pt(210 - r, ys), 24, 270, 270 + Cd, "C", 10);
  f.dim(pt(210, ys - 14), pt(210 + r, ys - 14), "r", 24).dim(pt(66, ys), pt(66, S.y), "H", 11, 4);
  f.t(210, yb + 18, "bulb", { a: "middle", size: 12 }).t(356, yb - 10, "liquid (μ)", { a: "end", size: 12 }).t(356, 42, "air", { a: "end", size: 12 });
  return f;
}

// ---------------------------------------------------------------- spherical surfaces, lens maker, lens pairs

function sphericalSurface(m: Mk, N_: string, M_: string): Fig {
  const f = m(214);
  const y = 118;
  const R = 74;
  const M = 146;
  const C = pt(M + R, y);
  const O = pt(26, y);
  const hh = 46;
  const N = pt(C.x - Math.sqrt(R * R - hh * hh), y - hh);
  const nrm = unit(sub(C, N));
  const q = refract(unit(sub(N, O)), nrm, 1, 2.3);
  const I = meet(N, q.d, O, pt(1, 0));
  const arc: Pt[] = [];
  for (let a = 118; a <= 242; a += 2) arc.push(polar(C, R, a));
  f.shape([...arc, pt(410, arc[arc.length - 1].y), pt(410, arc[0].y)], "#f1f3f5").curve(arc, { w: 2 });
  axisLine(f, y);
  f.dash(add(N, nrm, -44), C);
  f.ray([O, N]).ray([N, I]).ray([O, pt(M, y)], 0.5).ray([pt(M + 20, y), pt(I.x, y)], 0.62);
  f.arc(N, 22, dirOf(N, add(N, nrm, -20)), dirOf(N, O), "i", 9).arc(N, 30, dirOf(N, C), dirOf(N, I), "r", 9);
  f.arc(O, 38, 0, dirOf(O, N), "α", 9).arc(C, 20, dirOf(C, N), 180, "γ", 10).arc(I, 46, dirOf(I, N), 180, "β", 10);
  for (const [p, t] of [[O, "O"], [C, "C"], [I, "I"]] as const) f.dot(p, 2.4).t(p.x, y + 17, t, { a: "middle" });
  f.t(M - 9, y + 17, M_, { a: "middle" }).t(N.x + 2, N.y - 10, N_, { a: "middle" });
  f.t(30, 34, "n_1").t(396, 48, "n_2", { a: "end" });
  f.dim(pt(O.x, 192), pt(M, 192), "u").dim(pt(M, 192), pt(I.x, 192), "v", 30).dim(pt(M, 168), pt(C.x, 168), "R");
  guide(f, M, y + 22, 196);
  return f;
}

function lensMaker(m: Mk): Fig {
  const w = 540;
  const f = m(236, w);
  const S = 16;
  const y = 112;
  const O = pt(18, y);
  const [R1, R2, half, x, hh] = [50, 130, 36, 186, 20];
  const s1 = R1 - Math.sqrt(R1 * R1 - half * half);
  const s2 = R2 - Math.sqrt(R2 * R2 - half * half);
  const C1 = pt(x - s1 + R1, y);
  const C2 = pt(x + s2 - R2, y);
  const front: Pt[] = [];
  const back: Pt[] = [];
  for (let k = -20; k <= 20; k++) {
    front.push(pt(C1.x - Math.sqrt(R1 * R1 - (half * k / 20) ** 2), y + (half * k) / 20));
    back.push(pt(C2.x + Math.sqrt(R2 * R2 - (half * k / 20) ** 2), y - (half * k) / 20));
  }
  f.shape([...front, ...back], "#f1f3f5", BLACK);
  axisLine(f, y, 4, w - 4);
  const N1 = pt(C1.x - Math.sqrt(R1 * R1 - hh * hh), y - hh);
  const a = refract(unit(sub(N1, O)), unit(sub(C1, N1)), 1, 1.6);
  const I1 = meet(N1, a.d, O, pt(1, 0));
  let t = 0; // march inside the glass to the second surface
  for (let k = 0; k < 80; k++) t += R2 - len(sub(add(N1, a.d, t), C2));
  const N2 = add(N1, a.d, t);
  const b = refract(a.d, unit(sub(N2, C2)), 1.6, 1);
  const I = meet(N2, b.d, O, pt(1, 0));
  const e1 = unit(sub(N1, C1));
  const e2 = unit(sub(N2, C2));
  f.dash(add(N1, e1, 34), C1).dash(C2, add(N2, e2, 40)).dash(N2, I1);
  f.ray([O, N1]).l(N1, N2).ray([N2, I]).ray([O, pt(x - s1, y)], 0.55);
  for (const [p, l] of [[O, "O"], [I, "I"], [I1, "I_1"], [C1, "C_1"], [C2, "C_2"]] as const) f.dot(p, 2.8).t(p.x, y + 21, l, { a: "middle", size: S });
  f.t(add(N1, e1, 42).x, add(N1, e1, 42).y, "N_1", { a: "middle", size: S }).t(add(N2, e2, 46).x, add(N2, e2, 46).y, "N_2", { size: S });
  f.t(x, y - half - 8, "A", { a: "middle", size: S }).t(x, y + half + 18, "C", { a: "middle", size: S });
  f.t(x - s1 - 8, y + 19, "B", { a: "end", size: S }).t(x + s2 + 6, y + 19, "D", { size: S });
  f.t(x - 62, y + 58, "n_2", { a: "middle", size: S }).l(pt(x - 50, y + 48), pt(x - 5, y + 14), { w: 1, arrow: "end" }).t(40, 40, "n_1", { size: S });
  f.t(w / 2, 196, "Surface ABC (radius R_1) alone would form the image I_1;", { a: "middle", size: S - 1 }).t(w / 2, 218, "surface ADC (radius R_2) then forms the final image I.", { a: "middle", size: S - 1 });
  return f;
}
function contactLenses(m: Mk, A: string, B: string): Fig {
  const f = m(200);
  const y = 82;
  const xa = 150;
  const xb = 160;
  const O = pt(16, y);
  const I1 = pt(xa + 1 / (1 / 88 - 1 / (xa - O.x)), y); // lens A alone (f1 = 88 units)
  const I = pt(xb + 1 / (1 / 150 + 1 / (I1.x - xb)), y); // lens B (f2 = 150) with I1 as its virtual object
  axisLine(f, y);
  lensShape(f, xa, y, 50, 5);
  lensShape(f, xb, y, 50, 5);
  for (const h of [-34, 34]) {
    const p = pt(xa, y + h);
    const q = at(p, I1, xb);
    f.ray([O, p]).l(p, q).ray([q, I]).dash(q, I1);
  }
  f.ray([O, pt(xa - 4, y)]);
  for (const [p, l] of [[O, "O"], [I, "I"], [I1, "I_1"]] as const) f.dot(p, 2.6).t(p.x, y + 17, l, { a: "middle" });
  f.t(xa - 7, y - 56, A, { a: "middle" }).t(xb + 8, y - 56, B, { a: "middle" });
  f.t(xa - 22, y + 58, "f_1", { a: "middle" }).t(xb + 24, y + 58, "f_2", { a: "middle" });
  const c = (xa + xb) / 2;
  f.dim(pt(O.x, 168), pt(c, 168), "u").dim(pt(c, 168), pt(I.x, 168), "v", 16).dim(pt(c, 190), pt(I1.x, 190), "v_1", 50);
  guide(f, O.x, y + 22, 172);
  guide(f, c, y + 52, 194);
  guide(f, I.x, y + 22, 172);
  guide(f, I1.x, y + 22, 194);
  return f;
}
/** A beam converging to P with a thin lens in its way (P is the lens's virtual object). */
function convergeAt(m: Mk, kind: "convex" | "concave"): Fig {
  const f = m(172);
  const y = 82;
  const x = 150;
  const p = kind === "convex" ? 190 : 110;
  const v = 1 / (1 / (kind === "convex" ? 150 : -230) + 1 / p);
  axisLine(f, y);
  (kind === "convex" ? lensShape : concaveShape)(f, x, y, 62);
  const P = pt(x + p, y);
  const I = pt(x + v, y);
  for (const h of [-46, 46]) {
    const q = pt(x, y + h);
    f.ray([add(q, unit(sub(q, P)), 112), q]).ray([q, I], 0.5).l(I, add(I, unit(sub(I, q)), 22)).dash(q, P);
  }
  f.dot(P, 2.8).t(P.x + (kind === "convex" ? 8 : -2), y + 18, "P", { a: "middle" });
  f.dot(I, 2.8).t(I.x + (kind === "convex" ? -2 : 4), y + 18, "I", { a: "middle" });
  f.t(x, 164, kind === "convex" ? "Convex lens" : "Concave lens", { a: "middle", size: 12 });
  return f;
}
/** Convex lens, then a convex mirror whose centre of curvature is where the lens would focus: the rays retrace. Lengths in cm. */
function lensAndMirror(m: Mk, u: number, v: number, gap: number, k: number): Fig {
  const w = 520;
  const f = m(204, w);
  const S = 16;
  const y = 90;
  const xl = 44 + u * k;
  const O = pt(44, y);
  const I = pt(xl + v * k, y);
  const xm = xl + gap * k;
  axisLine(f, y, 4, w - 4);
  lensShape(f, xl, y, 62, 9);
  mirrorArc(f, I, I.x - xm, 180, 52, "in");
  for (const h of [-40, 40]) {
    const q = pt(xl, y + h);
    const M = add(I, unit(sub(I, q)), xm - I.x); // normal incidence on the mirror
    f.l(O, q, { arrow: 0.3 }).l(q, M, { arrow: 0.25 });
    f.arrowHead(q, lerp(O, q, 0.55), BLACK, 8).arrowHead(M, lerp(q, M, 0.62), BLACK, 8);
    f.dash(M, I);
  }
  f.dot(O, 2.8).t(O.x, y + 21, "O", { a: "middle", size: S }).dot(I, 2.8).t(I.x, y + 21, "C", { a: "middle", size: S });
  f.t(xl, 20, "Convex lens", { a: "end", size: S - 1 }).t(xm + 4, 20, "Convex mirror", { size: S - 1 });
  const lab = (a: number, b: number, yy: number, t: string) => f.l(pt(a, yy), pt(b, yy), { w: 1, arrow: "both" }).t((a + b) / 2, yy - 6, t, { a: "middle", size: S - 1 });
  lab(O.x, xl, 168, `${u} cm`);
  lab(xl, xm, 168, `${gap} cm`);
  lab(xm, I.x, 168, `R = ${v - gap} cm`);
  lab(xl, I.x, 194, `${v} cm`);
  guide(f, O.x, y + 26, 172);
  guide(f, xl, y + 64, 198);
  guide(f, xm, y + 54, 172);
  guide(f, I.x, y + 26, 198);
  return f;
}
/** A point inside / on a glass ball (radius R) seen through the pole P; the image at the paraxial distance v from P. */
function ballImage(m: Mk, o: { R: number; u: number; v: number; obj: string; pole: string; other?: string; uLab: string; vLab: string; n: string; air?: string; k: number; H: number }): Fig {
  const f = m(o.H);
  const R = o.R * o.k;
  const P = pt(330, R + 14);
  const C = pt(P.x - R, P.y);
  const Ob = pt(P.x - o.u * o.k, P.y);
  const I = pt(P.x - o.v * o.k, P.y);
  f.circle(C, R, { fill: "#f1f3f5", stroke: BLACK, width: 1.6 });
  axisLine(f, P.y, Math.min(I.x, C.x - R) - 10);
  const h = R * 0.3;
  for (const s of [-1, 1]) {
    const Q = pt(C.x + Math.sqrt(R * R - h * h), P.y + s * h);
    if (s < 0) f.dash(C, add(Q, unit(sub(Q, C)), 40));
    f.dash(Q, I).ray([Ob, Q], 0.55).ray([Q, add(Q, unit(sub(Q, I)), 76)], 0.6);
  }
  f.dot(Ob, 3).dot(I, 3).dot(C, 2.2);
  f.t(Ob.x, P.y + 18, o.obj, { a: "middle" }).t(I.x, P.y + 18, "I", { a: "middle" }).t(C.x, P.y + 18, "C", { a: "middle" }).t(P.x + 10, P.y + 18, o.pole, { a: "middle" });
  if (o.other) f.t(C.x - R - 9, P.y - 6, o.other, { a: "middle" });
  f.t(C.x, P.y - R + 24, o.n, { a: "middle", size: 12 }).t(410, P.y - 52, o.air ?? "air", { a: "end", size: 12 }).t(414, P.y + 52, "to the eye", { a: "end", size: 12 });
  const y1 = P.y + R + 20;
  f.dim(pt(Ob.x, y1), pt(P.x, y1), o.uLab).dim(pt(I.x, y1 + 24), pt(P.x, y1 + 24), o.vLab);
  guide(f, Ob.x, P.y + 24, y1 + 4);
  guide(f, I.x, P.y + 24, y1 + 28);
  guide(f, P.x, P.y + 24, y1 + 28);
  return f;
}
function rayR2f(m: Mk): Fig {
  const f = m(200);
  const y = 126;
  const R = 230;
  const P = pt(350, y);
  const C = pt(P.x - R, y);
  const h = 74;
  const M = pt(C.x + Math.sqrt(R * R - h * h), y - h);
  const th = (Math.asin(h / R) * 180) / Math.PI;
  const F = pt(M.x - h / Math.tan(deg(2 * th)), y); // the reflected ray makes 2 theta with the axis
  axisLine(f, y, 20, 400);
  mirrorArc(f, C, R, 0, 72, "out");
  f.dash(C, M).dash(M, pt(M.x, y));
  f.ray([pt(60, M.y), M], 0.45).ray([M, F], 0.5).l(F, add(F, unit(sub(F, M)), 34));
  f.arc(C, 44, 0, th, "θ", 12).arc(F, 26, 0, 2 * th, "2θ", 15);
  f.arc(M, 52, 180, 180 + th, "θ", 11).arc(M, 40, 180 + th, 180 + 2 * th, "θ", 11);
  f.square(pt(M.x, y), pt(-1, 0), pt(0, -1), 8).dot(C).dot(F).dot(P);
  f.t(C.x, y + 17, "C", { a: "middle" }).t(F.x, y + 17, "F", { a: "middle" }).t(P.x + 12, y + 17, "P", { a: "middle" }).t(M.x - 2, y + 17, "D", { a: "middle" });
  f.t(M.x + 12, M.y - 6, "M", { a: "middle" });
  return f;
}
function apparentDepthGraph(m: Mk): Fig {
  const f = m(220);
  const v = axes(f, { x: 60, y: 30, w: 270, h: 150 }, { X: [0, 10], Y: [0, 7], x: "Real depth", y: "Apparent depth" });
  plot(f, v, (x) => x / 1.5, 0, 9.6);
  f.t(v(7.4, 4.2).x + 6, v(7.4, 4.2).y + 4, "slope = 1/μ");
  return f;
}
function uvGraph(m: Mk): Fig {
  const f = m(236);
  const v = axes(f, { x: 64, y: 36, w: 280, h: 176 }, { X: [-1.25, 0.25], Y: [-6, 0.7], x: "u", y: "v" });
  // 1/v = 1/u + 1/f with u negative and |u| < f (f = 1): v = u/(u + 1), negative.
  plot(f, v, (u) => u / (u + 1), -0.852, 0, { n: 160 });
  f.dash(v(-1, 0.5), v(-1, -6));
  tickX(f, v, -1, "−f", { dy: -8, dx: -12 });
  f.t(v(-0.62, -3.4).x, v(-0.62, -3.4).y, "u and v both negative (virtual image)", { size: 11 });
  return f;
}

const BC: MirrorSpec = { kind: "concave", f: 84, u: 268, h: 50, px: 350, y: 78, H: 142, second: "pole", M: true };
const FC: MirrorSpec = { kind: "concave", f: 96, u: 142, h: 25, px: 366, y: 66, H: 164, second: "pole", half: 88, tail: 18 };
const PQRS = { in: "P", q: "Q", r: "R", out: "S", N: "N" };

export const RAY: Record<string, Draw> = {
  "mirror-beyond-c": (m) => mirrorFig(m, BC),
  "mirror-beyond-c-uvf": (m) => {
    const f = mirrorFig(m, { ...BC, H: 206, top: "A", foot: "B" });
    return dims(f, [[266, 350, 150, "f"], [f.at.I.x, 350, 172, "v"], [82, 350, 196, "u"]], 100);
  },
  "mirror-beyond-c-three-rays": (m) => {
    const f = mirrorFig(m, { ...BC, top: "A", foot: "B", H: 180, half: 92 });
    const C = pt(182, 78); // the ray along the radius meets the mirror normally and returns on itself
    const A = pt(82, 28);
    const Q = f.at.Q;
    f.l(A, Q, { arrow: 0.28 }).arrowHead(Q, lerp(Q, C, 0.4), BLACK, 8);
    return f;
  },
  "mirror-between-f-c": (m) => mirrorFig(m, FC),
  "mirror-between-f-c-abm": (m) => mirrorFig(m, { ...FC, top: "A", foot: "B", M: true, angles: true }),
  "mirror-virtual": (m) => mirrorFig(m, { kind: "concave", f: 104, u: 58, h: 28, px: 246, y: 128, H: 200, second: "pole", half: 64, tail: 116 }),
  "convex-mirror": (m) => mirrorFig(m, { kind: "convex", f: 84, u: 130, h: 42, px: 190, y: 106, H: 134, second: "centre", half: 72, tail: 62 }),
  "convex-mirror-u15-f15": (m) => {
    const f = mirrorFig(m, { kind: "convex", f: 100, u: 100, h: 42, px: 150, y: 106, H: 190, second: "centre", half: 72, tail: 62 });
    return dims(f, [[50, 150, 152, "15 cm"], [150, 250, 180, "15 cm"]], 126);
  },
  "telescope-normal": telescope,
  "telescope-near-point": telescopeNear,
  "microscope-near-point": (m) => microscope(m, false),
  "microscope-near-point-images": (m) => microscope(m, false, true),
  "microscope-infinity": (m) => microscope(m, true),
  cassegrain,
  "prism-pqrs": (m) => prismFig(m, { n: 1.5, i: 42, names: PQRS, d: "δ" }),
  "prism-apoq": (m) => prismFig(m, { n: 1.5, i: 42, names: { q: "P", r: "Q", N: "O", N1: "N_1", N2: "N_2", D: "D" }, d: "δ" }),
  "prism-min-deviation": (m) => prismFig(m, { n: 1.5, i: minDev(1.5), names: PQRS, d: "δ_m" }),
  "deviation-graph": deviationGraph,
  "prism-just-tir": (m) => {
    // The ray meets AC exactly at the critical angle: r2 = i_c, so r1 = A - i_c and sin i = n sin r1.
    const ic = (Math.asin(1 / 1.5) * 180) / Math.PI;
    const r1 = 60 - ic;
    const i = (Math.asin(1.5 * Math.sin(deg(r1))) * 180) / Math.PI;
    const f = m(226);
    const T = eq(pt(210, 26), 196);
    const [A, , C] = T;
    glass(f, T);
    const Q = lerp(A, T[1], 0.55);
    const R = meet(Q, polar(pt(0, 0), 1, 330 + r1), A, sub(C, A));
    const N = meet(Q, polar(pt(0, 0), 1, 330), R, polar(pt(0, 0), 1, 210));
    f.dash(polar(Q, 44, 150), N).dash(polar(R, 44, 30), N);
    f.ray([polar(Q, 100, 150 + i), Q, R]).ray([R, polar(R, 52, 300)], 0.6);
    f.arc(Q, 24, 150, 150 + i, "i", 10).arc(Q, 38, 330, 330 + r1, "r_1", 11).arc(R, 26, dirOf(R, Q), 210, "i_c", 13).arc(A, 20, 240, 300, "A", 12);
    f.t(A.x, A.y - 8, "A", { a: "middle" }).t(T[1].x - 6, T[1].y + 14, "B", { a: "end" }).t(C.x + 6, C.y + 14, "C");
    return f;
  },
  "prism-silvered": (m) => {
    // Incidence 2A and normal incidence on AC: r1 = A, so mu = sin 2A / sin A = 2 cos A. Drawn for A = 32 degrees.
    const a = 32;
    const f = m(246);
    const A = pt(230, 24);
    const B = polar(A, 206, 270 - a / 2);
    const C = polar(A, 206, 270 + a / 2);
    glass(f, [A, B, C]);
    const Q = lerp(A, B, 0.6);
    const nO = 180 - a / 2; // outward normal of AB
    const start = polar(Q, 120, nO + 2 * a);
    const R = trace([{ v: [A, B, C], n: 2 * Math.cos(deg(a)) }], start, sub(Q, start), 20).pts[2];
    f.hatch(A, C, polar(pt(0, 0), 1, a / 2)).l(A, C, { w: 3 }).dash(polar(Q, 56, nO), polar(Q, 40, nO + 180));
    f.l(start, Q, { arrow: 0.35 }).l(Q, R, { arrow: 0.3 });
    f.arrowHead(Q, lerp(Q, start, 0.36), BLACK, 8).arrowHead(R, lerp(R, Q, 0.36), BLACK, 8);
    f.square(R, unit(sub(A, R)), unit(sub(Q, R)), 8);
    f.arc(Q, 26, nO, nO + 2 * a, "2A", 13).arc(Q, 34, nO + 180, dirOf(Q, R)).t(Q.x + 12, Q.y + 34, "r = A", { size: 12 });
    f.arc(A, 34, 270 - a / 2, 270 + a / 2, "A", 11);
    f.t(A.x, A.y - 8, "A", { a: "middle" }).t(B.x - 6, B.y + 14, "B", { a: "end" }).t(C.x + 6, C.y + 14, "C").t(R.x + 18, R.y + 4, "silvered face");
    return f;
  },
  "prism-right-angle-turn": (m) => {
    const T = iso(130, 24, 160);
    return pathFig(m, { H: 246, media: [{ v: T, n: 1.5 }], start: pt(40, 104), dir: pt(1, 0), out: 48, verts: isoVerts(T), marks: [[1, "45°", "45°"]], extra: (f, t) => f.t(t.hits[1].p.x + 38, t.hits[1].p.y - 16, "TIR").t(340, 60, "deviation = 90°", { a: "middle" }).t(236, 234, "glass prism", { size: 12 }) });
  },
  "prism-equilateral-tir": (m) => {
    const T = eq(pt(210, 26), 200);
    const Q = lerp(T[0], T[1], 0.3);
    const start = polar(Q, 80, 150);
    return pathFig(m, { H: 262, media: [{ v: T, n: 2.41 }], start, dir: sub(Q, start), out: 48, verts: eqVerts(T), marks: [[1, "60°", "60°"]], extra: (f, t) => f.t(t.hits[1].p.x + 38, t.hits[1].p.y + 2, "TIR").square(Q, unit(sub(T[0], Q)), polar(pt(0, 0), 1, 330), 8).square(t.hits[2].p, pt(-1, 0), pt(0, -1), 8) });
  },
  "prism-qp-up": (m) => {
    const T = eq(pt(210, 26), 200);
    const P = lerp(T[1], T[2], 0.68);
    return pathFig(m, { H: 262, media: [{ v: T, n: 1.5 }], start: pt(P.x, 254), dir: pt(0, -1), out: 70, verts: eqVerts(T), marks: [[1, "60°", "60°"]], extra: (f, t) => f.t(P.x - 10, 254, "Q", { a: "middle" }).t(P.x - 10, P.y + 14, "P", { a: "middle" }).t(t.hits[1].p.x + 36, t.hits[1].p.y + 2, "TIR").square(P, pt(-1, 0), pt(0, -1), 8).square(t.hits[2].p, unit(sub(T[1], t.hits[2].p)), polar(pt(0, 0), 1, 330), 8) });
  },
  "prism-graze": (m) => {
    const T = iso(120, 30, 170);
    const f = m(226);
    glass(f, T);
    const Q = pt(194, 104);
    const u = pt(Math.SQRT1_2, -Math.SQRT1_2);
    const g = pt(1.5, -1.5); // the grazing ray, drawn just outside the face it runs along
    f.dash(add(Q, u, -36), add(Q, u, 36)).ray([pt(34, 104), pt(120, 104), Q]).ray([add(Q, g), add(add(Q, g), pt(1, 1), 82)], 0.7).arc(Q, 24, 180, 225, "45°", 15);
    for (const [p, t, dx, dy] of isoVerts(T)) f.t(p.x + dx, p.y + dy, t, { a: "middle" });
    f.t(34, 96, "M").t(110, 96, "N", { a: "middle" }).t(290, 60, "μ = √2").t(290, 80, "i = 45° = C").t(300, 146, "r = 90°");
    return f;
  },
  "prism-tir-down": (m) => {
    const T = iso(120, 30, 170);
    return pathFig(m, { H: 252, media: [{ v: T, n: Math.sqrt(3) }], start: pt(34, 104), dir: pt(1, 0), out: 44, verts: isoVerts(T), marks: [[1, "45°", "45°"]], extra: (f, t) => f.t(34, 96, "M").t(110, 96, "N", { a: "middle" }).t(290, 60, "μ = √3").t(290, 80, "i = 45° > C").t(t.hits[1].p.x + 36, t.hits[1].p.y - 14, "TIR") });
  },
  "prism-liquid-60": (m) => {
    const T = iso(110, 30, 180);
    const [A, , C] = T;
    const liquid = [A, pt(A.x + 120, A.y), pt(C.x + 80, C.y - 60), pt(C.x + 80, C.y), C];
    const f = m(236);
    f.shape(liquid, SHADE);
    glass(f, T);
    const tr = trace([{ v: T, n: Math.SQRT2 }, { v: liquid, n: 2 / Math.sqrt(3) }], pt(30, 116), pt(1, 0), 10);
    const Q = tr.hits[1].p;
    const o = unit(sub(tr.pts[3], Q));
    f.dash(add(Q, tr.hits[1].m, -52), add(Q, tr.hits[1].m, 52)).ray([tr.pts[0], tr.pts[1], Q]).ray([Q, add(Q, o, 100)], 0.6);
    f.arc(Q, 26, 180, 225, "45°", 15).arc(Q, 26, dirOf(Q, add(Q, o)), 45, "60°", 15).arc(C, 26, 135, 180, "45°", 16);
    for (const [p, t, dx, dy] of isoVerts(T)) f.t(p.x + dx, p.y + dy, t, { a: "middle" });
    f.t(366, 190, "liquid, n = 2/√3", { a: "end", size: 12 });
    return f;
  },
  "prism-colours": (m) => {
    const T = iso(110, 26, 190);
    const f = m(262);
    glass(f, T);
    for (const [c, nn, y] of [["G", 1.42, 62], ["B", 1.48, 98], ["R", 1.39, 134]] as const) {
      const tr = trace([{ v: T, n: nn }], pt(30, y), pt(1, 0), c === "R" ? 84 : 34);
      const h = tr.hits[1];
      const e = tr.pts[tr.pts.length - 1];
      f.dash(add(h.p, h.m, -30), add(h.p, h.m, 30)).ray(tr.pts).t(24, y + 5, c, { a: "end" });
      if (c === "R") f.arc(h.p, 20, 180, 225, "45°", 14).t(e.x + 6, e.y + 4, "R");
      else f.t(e.x + 6, e.y - 4, c).t(h.p.x + 26, h.p.y - 10, "TIR", { size: 11 });
    }
    for (const [p, t, dx, dy] of isoVerts(T)) f.t(p.x + dx, p.y + dy, t, { a: "middle" });
    return f;
  },
  "prism-pair-abc-dbc": (m) => {
    // Right-angled isosceles prism on an equilateral one, same glass (n = 1.6), sharing BC.
    const [A, B, C] = iso(130, 24, 150);
    const D = pt(205, 174 + 75 * Math.sqrt(3));
    return pathFig(m, { H: 330, media: [{ v: [A, B, C], n: 1.6 }, { v: [D, C, B], n: 1.6 }], start: pt(40, 72), dir: pt(1, 0), out: 66, verts: [[A, "A", 0, -7], [B, "B", -10, 6], [C, "C", 11, 6], [D, "D", 0, 17]], marks: [[1, "45°", "45°"], [3, "60°", "60°"]], extra: (f, t) => f.t(40, 64, "M").t(120, 64, "N", { a: "middle" }).t(t.hits[1].p.x + 36, t.hits[1].p.y - 14, "TIR").t(t.hits[3].p.x - 40, t.hits[3].p.y + 8, "TIR") });
  },
  "prism-pair-critical": (m) => {
    // Two prisms whose critical angles are 41.1 and 45 degrees; normal incidence on BC, so the ray crosses it undeviated.
    const [A, B, C] = iso(130, 24, 150);
    const D = pt(205, 174 + 75 * Math.sqrt(3));
    const nn = (c: number) => 1 / Math.sin(deg(c));
    return pathFig(m, { H: 330, media: [{ v: [A, B, C], n: nn(41.1) }, { v: [D, C, B], n: nn(45) }], start: pt(40, 72), dir: pt(1, 0), out: 66, verts: [[A, "A", 0, -7], [B, "B", -10, 6], [C, "C", 11, 6], [D, "D", 0, 17]], marks: [[1, "45°", "45°"], [3, "60°", "60°"]], extra: (f, t) => f.t(t.hits[1].p.x + 36, t.hits[1].p.y - 14, "TIR (45° > 41.1°)").t(t.hits[3].p.x - 34, t.hits[3].p.y + 26, "TIR (60° > 45°)", { a: "end" }) });
  },
  "prism-twice-reflected": (m) => {
    // Right angle at A on top, base BC; the ray goes up into BC, is totally reflected at AB and AC, and comes back down.
    const T = [pt(210, 30), pt(60, 180), pt(360, 180)];
    return pathFig(m, { H: 262, media: [{ v: T, n: 1.5 }], start: pt(140, 250), dir: pt(0, -1), out: 66, verts: [[T[0], "A", 0, -7], [T[1], "B", -9, 6], [T[2], "C", 10, 6]], marks: [[1, "45°", "45°"], [2, "45°", "45°"]], extra: (f, t) => f.t(128, 252, "P", { a: "middle" }).t(t.hits[1].p.x - 12, t.hits[1].p.y - 2, "Q", { a: "end" }).t(94, 74, "TIR", { a: "middle" }).t(326, 74, "TIR", { a: "middle" }) });
  },
  "prism-klm-graze": (m) => grazePrism(m, ["K", "L", "M"], "μ = 2/√3"),
  "prism-abc-graze": (m) => grazePrism(m, ["A", "B", "C"], ""),
  "prism-on-mirror": (m) => {
    // Angle A = 60 at the top right, right angle at B, C = 30 at the left; CB lies on a plane mirror.
    const B = pt(340, 200);
    const A = pt(340, 50);
    const C = pt(340 - 150 * Math.sqrt(3), 200);
    const Q = lerp(A, C, 0.13);
    const start = polar(Q, 40, 120);
    return pathFig(m, { H: 236, media: [{ v: [A, C, B], n: Math.SQRT2 }], start, dir: sub(Q, start), out: 74, mirrors: [[C, B]], verts: [[A, "A", 0, -8], [B, "B", 14, 6], [C, "C", -10, 4]], marks: [[1, "60°", "60°"]], extra: (f, t) => f.hatch(C, B, pt(0, 1)).square(Q, unit(sub(A, Q)), polar(pt(0, 0), 1, 300), 8).square(t.hits[3].p, unit(sub(A, t.hits[3].p)), polar(pt(0, 0), 1, 120), 8).t(350, t.hits[1].p.y - 14, "TIR").t(200, 226, "plane mirror", { size: 12, a: "middle" }) });
  },
  "ball-converging": (m) => {
    // n2/v - n1/u = (n2 - n1)/R with u = 20, R = 5: v = 10 cm, the far pole of the ball. Drawn for paraxial rays.
    const f = m(214);
    const k = 13;
    const y = 92;
    const M = pt(120, y);
    const C = pt(M.x + 5 * k, y);
    const P = pt(M.x + 20 * k, y);
    const I = pt(M.x + 10 * k, y);
    f.circle(C, 5 * k, { fill: "#f1f3f5", stroke: BLACK, width: 1.6 });
    axisLine(f, y);
    for (const s of [-1, 1]) {
      const h = 17 * s;
      const q = pt(C.x - Math.sqrt((5 * k) ** 2 - h * h), y + h);
      f.ray([add(q, unit(sub(q, P)), 100), q]).ray([q, I]).dash(q, P);
    }
    f.ray([pt(20, y), M], 0.6).dot(C, 2.2).dot(P, 2.8).dot(I, 2.8);
    f.t(C.x, y + 18, "C", { a: "middle" }).t(P.x, y + 18, "P", { a: "middle" }).t(I.x + 9, y + 18, "I", { a: "middle" }).t(C.x, y - 40, "n = 1.5", { a: "middle", size: 12 });
    f.dim(pt(M.x, 176), pt(I.x, 176), "v = 10 cm").dim(pt(M.x, 202), pt(P.x, 202), "20 cm");
    guide(f, M.x, y + 6, 206);
    guide(f, I.x, y + 24, 180);
    guide(f, P.x, y + 24, 206);
    return f;
  },
  "ball-bubble": (m) => ballImage(m, { R: 7, u: 8.75, v: 10, obj: "P", pole: "B", other: "A", uLab: "8.75 cm", vLab: "10 cm", n: "n = 1.5", k: 12, H: 252 }),
  "spherical-surface": (m) => sphericalSurface(m, "N", "M"),
  "spherical-surface-a": (m) => sphericalSurface(m, "A", "P"),
  "lens-maker": lensMaker,
  "contact-lenses-ab": (m) => contactLenses(m, "A", "B"),
  "contact-lenses-l1l2": (m) => contactLenses(m, "L_1", "L_2"),
  "converge-convex": (m) => convergeAt(m, "convex"),
  "converge-concave": (m) => convergeAt(m, "concave"),
  "lens-convex-mirror-12-60-10": (m) => lensAndMirror(m, 12, 60, 10, 6),
  "lens-convex-mirror-15-30-10": (m) => lensAndMirror(m, 15, 30, 10, 9.6),
  fibre,
  "fibre-curved": fibreCurved,
  slab,
  "tank-critical": tank,
  "sphere-far-side": (m) => ballImage(m, { R: 10, u: 20, v: 40, obj: "O", pole: "P", uLab: "20 cm", vLab: "40 cm", n: "glass, n = 1.5", k: 7.4, H: 216 }),
  "sphere-paper": (m) => ballImage(m, { R: 10, u: 20, v: 40, obj: "O", pole: "P", uLab: "u = PO", vLab: "v = PI", n: "n_1 = 1.5", air: "n_2 = 1", k: 7.4, H: 216 }),
  "r-equals-2f": rayR2f,
  "apparent-depth": apparentDepthGraph,
  "u-v-graph": uvGraph,
  "lt-rop-049": (m) => mirrorFig(m, { kind: "concave", f: 120, u: 45, h: 26, px: 312, y: 88, H: 116, second: "centre", half: 74, tail: 130 }),
  "lt-rop-259": (m) => mirrorFig(m, { kind: "concave", f: 24 * 4.4, u: 36 * 4.4, h: 5 * 4.2, px: 372, y: 62, H: 146, second: "focus", half: 66, tail: 18 }),
  "lt-rop-262": (m) => mirrorFig(m, { kind: "convex", f: 18 * 4.6, u: 36 * 4.6, h: 42, px: 200, y: 104, H: 132, second: "centre", half: 70, tail: 58 }),
  "lt-rop-077": (m) => mirrorFig(m, { kind: "convex", f: 12 * 5, u: 36 * 5, h: 40, px: 220, y: 104, H: 132, second: "centre", half: 72, tail: 46 }),
  "lt-rop-057": (m) => lensFig(m, { kind: "convex", f: 16 * 5.2, u: 28 * 5.2, h: 36, x: 190, y: 66, H: 142, half: 58, twoF: true, tail: 18 }),
  "lt-rop-260": (m) => lensFig(m, { kind: "convex", f: 12 * 9, u: 8 * 9, h: 36, x: 246, y: 134, H: 204, half: 56, tail: 100 }),
  "lt-rop-261": (m) => lensFig(m, { kind: "concave", f: 24 * 5, u: 36 * 5, h: 56, x: 230, y: 100, H: 180, half: 72, tail: 84 }),
  "lt-rop-266": (m) => lensFig(m, { kind: "convex", f: 10 * 6, u: 35 * 6, h: 46, x: 232, y: 76, H: 144, half: 62, twoF: true, tail: 22 }),
};
