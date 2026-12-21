/** PHYS-SOLUTION-FIGURES-1 - electrostatic and magnetic fields, Gaussian surfaces, forces, electromagnetic waves. Field lines and
 *  equipotentials are traced from the sources (Coulomb / Biot-Savart), never sketched. Generator code. */
import { BLACK, Fig, GREY, SHADE, add, cap, cell, cur, dirOf, endOn, len, lerp, meter, polar, pt, res, sub, unit, wire, type Pt } from "./draw";
import { n } from "../../kit/svgDoc";
import type { Draw, Mk } from "./ray";

type Field = (p: Pt) => Pt;
interface Charge {
  p: Pt;
  q: number;
}
const coulomb = (cs: Charge[]): Field => (p) =>
  cs.reduce((e, c) => {
    const d = sub(p, c.p);
    const r = len(d) || 1e-6;
    return add(e, d, c.q / r ** 3);
  }, pt(0, 0));
const potential = (cs: Charge[]) => (p: Pt) => cs.reduce((v, c) => v + c.q / (len(sub(p, c.p)) || 1e-6), 0);
/** Follow a field line from `s` (midpoint steps of h) until stop() is true. */
function follow(F: Field, s: Pt, h: number, stop: (p: Pt, k: number) => boolean, max = 4000): Pt[] {
  const out = [s];
  let p = s;
  for (let k = 0; k < max; k++) {
    const a = unit(F(p));
    const b = unit(F(add(p, a, h / 2)));
    p = add(p, b, h);
    out.push(p);
    if (stop(p, k)) break;
  }
  return out;
}
const outside = (w: number, h: number, m = 6) => (p: Pt) => p.x < m || p.x > w - m || p.y < m || p.y > h - m;
/** Draw a traced line, thinned, with arrowheads at the given fractions of its length. */
function lineOf(f: Fig, P: Pt[], arrows: number[] = [0.5], o: { w?: number; dash?: boolean } = {}): void {
  const Q = P.filter((_, i) => i % 5 === 0 || i === P.length - 1);
  f.curve(Q, { w: o.w ?? 1.4, dash: o.dash });
  for (const t of arrows) {
    const i = Math.max(1, Math.round(t * (P.length - 1)));
    f.arrowHead(P[Math.max(0, i - 4)], P[i], BLACK, 8);
  }
}
/** The equipotential through s: step along the direction at right angles to E, corrected back to V(s). */
function contour(cs: Charge[], s: Pt): Pt[] {
  const E = coulomb(cs);
  const V = potential(cs);
  const v0 = V(s);
  const out = [s];
  let p = s;
  for (let k = 0; k < 6000; k++) {
    const e = unit(E(p));
    let q = add(p, pt(-e.y, e.x), 1);
    const eq = E(q);
    q = add(q, eq, (V(q) - v0) / (len(eq) ** 2));
    out.push(q);
    p = q;
    if (k > 20 && len(sub(p, s)) < 1) break;
  }
  out.push(s);
  return out;
}
const ball = (f: Fig, p: Pt, s: string, r = 10) => f.circle(p, r, { fill: "#ffffff", stroke: BLACK, width: 1.6 }).t(p.x, p.y + 4.5, s, { a: "middle", size: s.length > 1 ? 11 : 14 });
const vec = (f: Fig, a: Pt, b: Pt, w = 2) => f.l(a, b, { w, arrow: "end" });

// ---------------------------------------------------------------- pairs of charges

/** Equipotentials (and, if asked, field lines) of two charges +-q at x = 210 -+ 62. */
const pair = (o: { q: [number, number]; names: [string, string]; lines?: boolean; H?: number; zero?: string; neutral?: boolean; onlyLines?: boolean }): Draw => (m) => {
  const H = o.H ?? 250;
  const f = m(H);
  const y = H / 2 - 4;
  const L = pt(148, y);
  const R = pt(272, y);
  const cs: Charge[] = [{ p: L, q: o.q[0] }, { p: R, q: o.q[1] }];
  const like = o.q[0] * o.q[1] > 0;
  const E = coulomb(cs);
  if (o.lines || o.onlyLines) {
    const from = cs.filter((c) => c.q > 0);
    for (const c of from.length ? from : cs)
      for (let k = 0; k < 12; k++) {
        const a = 15 + k * 30;
        const P = follow(E, polar(c.p, 11, a), 1, (p) => outside(420, H - 6)(p) || cs.some((d) => d.q < 0 && len(sub(p, d.p)) < 11));
        lineOf(f, P, [P.length > 260 ? 0.25 : 0.5]);
      }
    if (!like)
      // Lines that arrive at the negative charge from outside the frame (the far side of the dipole).
      for (let k = 0; k < 12; k++) {
        const a = 15 + k * 30;
        const P = follow((p) => { const e = E(p); return pt(-e.x, -e.y); }, polar(R, 11, a), 1, (p) => outside(420, H - 6)(p) || len(sub(p, L)) < 11).reverse();
        if (outside(420, H - 6)(P[0])) lineOf(f, P, [0.6]);
      }
  }
  if (!o.onlyLines) {
    const st = { w: o.lines ? 1.3 : 1.7, dash: o.lines };
    if (!like) {
      for (const d of [20, 33, 47]) for (const [c, s] of [[L, 1], [R, -1]] as const) lineOf(f, contour(cs, pt(c.x + s * d, y)), [], st);
      f.l(pt(210, 14), pt(210, H - 26), { w: 1.8, dash: o.lines });
      if (o.zero) f.t(216, 22, o.zero);
    } else {
      for (const d of [18, 32, 48]) for (const [c, s] of [[L, 1], [R, -1]] as const) lineOf(f, contour(cs, pt(c.x + s * d, y)), [], st);
      for (const d of [44, 74]) lineOf(f, contour(cs, pt(210, y - d)), [], st);
      if (o.neutral) f.l(pt(206, y - 4), pt(214, y + 4), { w: 1.6 }).l(pt(206, y + 4), pt(214, y - 4), { w: 1.6 });
    }
  }
  ball(f, L, o.names[0]);
  ball(f, R, o.names[1]);
  if (o.lines) f.t(210, H - 6, "solid: field lines    dashed: equipotential surfaces", { a: "middle", size: 12 });
  else if (o.onlyLines) f.t(210, H - 6, "electric field lines", { a: "middle", size: 12 });
  else f.t(210, H - 6, "equipotential surfaces (in section)", { a: "middle", size: 12 });
  return f;
};
function unequalLines(m: Mk): Fig {
  const f = m(280);
  const y = 140;
  const P = pt(140, y);
  const N = pt(236, y);
  const cs: Charge[] = [{ p: P, q: 2 }, { p: N, q: -1 }];
  const E = coulomb(cs);
  // Eight lines leave +2q; in three dimensions half its flux ends on -q. Start angles chosen symmetrically.
  for (const a of [22.5, 67.5, 112.5, 157.5, -22.5, -67.5, -112.5, -157.5]) {
    const T = follow(E, polar(P, 13, a), 1, (p) => outside(420, 268)(p) || len(sub(p, N)) < 11);
    lineOf(f, T, [T.length > 200 ? 0.3 : 0.5]);
  }
  ball(f, P, "+2q", 13);
  ball(f, N, "−q", 11);
  f.t(210, 274, "4 lines end on −q; 4 lines go to infinity", { a: "middle", size: 12 });
  return f;
}
const radial = (o: { inward?: boolean; name: string; equi?: boolean; sphere?: number; ds?: boolean }): Draw => (m) => {
  const f = m(262);
  const c = pt(210, 122);
  const r0 = o.sphere ?? 12;
  if (o.equi) for (const r of [34, 58, 92]) f.circle(c, r, { stroke: BLACK, width: 1.5, dash: true });
  if (o.sphere) f.circle(c, r0, { fill: SHADE, stroke: BLACK, width: 1.8 });
  for (let k = 0; k < 12; k++) {
    const a = k * 30;
    const p = polar(c, r0, a);
    const q = polar(c, o.ds ? r0 + 34 : 112, a);
    if (o.ds) {
      if (k % 2 === 0) vec(f, p, q, 1.8);
    } else f.l(o.inward ? q : p, o.inward ? p : q, { arrow: 0.45 });
  }
  if (o.sphere && !o.ds) for (let k = 0; k < 12; k++) f.t(polar(c, r0 - 9, k * 30 + 15).x, polar(c, r0 - 9, k * 30 + 15).y + 4, "+", { a: "middle", size: 12 });
  if (!o.sphere) ball(f, c, o.name, 12);
  if (o.ds) f.t(polar(c, r0 + 34, 0).x + 5, c.y + 5, "dS").t(polar(c, r0 + 34, 60).x + 5, polar(c, r0 + 34, 60).y, "dS").shape([pt(c.x + r0 - 7, c.y - 9), pt(c.x + r0 - 1, c.y - 11), pt(c.x + r0 - 1, c.y + 11), pt(c.x + r0 - 7, c.y + 9)], "#8b93a0").t(c.x, c.y + 5, "S", { a: "middle" });
  f.t(210, 256, o.ds ? "dS is along the outward normal (radially outward)" : o.equi ? "dashed: equipotential surfaces    solid: field lines" : "no field lines inside the conductor", { a: "middle", size: 12 });
  return f;
};

// ---------------------------------------------------------------- planes and slabs

/** Horizontal equipotential planes seen edge-on, z upwards. gaps from bottom to top. */
const planesZ = (gaps: number[], note: string, more?: string): Draw => (m) => {
  const f = m(244);
  let y = 206;
  f.l(pt(174, 222), pt(174, 20), { w: 1.5, arrow: "end" }).t(183, 24, "z").t(262, 40, "E");
  f.l(pt(60, y), pt(288, y), { w: 2 });
  for (const g of gaps) {
    y -= g;
    f.l(pt(60, y), pt(288, y), { w: 2 });
  }
  for (const x of [94, 134, 214, 254]) f.l(pt(x, 218), pt(x, 34), { w: 1, arrow: "end", colour: GREY });
  f.t(296, 122, note, { size: 12 });
  if (more) f.t(296, 138, more, { size: 12 });
  return f;
};
function planesX(m: Mk): Fig {
  const f = m(220);
  for (const y of [48, 78, 108, 138]) f.l(pt(60, y), pt(356, y), { w: 1.1, arrow: "end", colour: GREY });
  f.l(pt(40, 176), pt(386, 176), { w: 1.4, arrow: "end" }).t(392, 181, "x").t(364, 82, "E = E_0");
  [120, 200, 280].forEach((x, i) => {
    f.l(pt(x, 26), pt(x, 176), { w: 2.2 });
    f.t(x, 18, `V_${i + 1}`, { a: "middle" }).t(x, 193, `x_${i + 1}`, { a: "middle" });
  });
  f.t(210, 214, "V_1 > V_2 > V_3", { a: "middle" });
  return f;
}
function threeEquipotentials(m: Mk): Fig {
  const f = m(396);
  // (a) uniform field
  for (const y of [34, 60, 86]) f.l(pt(24, y), pt(186, y), { arrow: "end", w: 1.2 });
  for (const x of [80, 132]) f.shape([pt(x, 22), pt(x + 14, 12), pt(x + 14, 90), pt(x, 104)], "#c9ced6", BLACK);
  f.t(105, 132, "(a) uniform field:", { a: "middle", size: 12 }).t(105, 147, "parallel planes", { a: "middle", size: 12 });
  // (b) point charge
  const c = pt(312, 62);
  for (const r of [22, 42]) f.circle(c, r, { stroke: BLACK, width: 1.6, dash: true });
  for (let k = 0; k < 8; k++) f.l(polar(c, 8, k * 45), polar(c, 56, k * 45), { arrow: "end", w: 1.2 });
  ball(f, c, "+", 8);
  f.t(312, 132, "(b) point charge:", { a: "middle", size: 12 }).t(312, 147, "concentric spheres", { a: "middle", size: 12 });
  // (c) line charge with two coaxial cylinders
  const y = 266;
  for (const [r, x0, x1] of [[56, 110, 310], [30, 90, 330]] as const) {
    f.path(`M ${x0} ${y - r} L ${x1} ${y - r} M ${x0} ${y + r} L ${x1} ${y + r}`, { colour: BLACK, width: 1.6 });
    f.path(`M ${x0} ${y - r} A ${n(r * 0.28)} ${r} 0 0 0 ${x0} ${y + r} A ${n(r * 0.28)} ${r} 0 0 0 ${x0} ${y - r}`, { colour: BLACK, width: 1.6 });
    f.path(`M ${x1} ${y - r} A ${n(r * 0.28)} ${r} 0 0 1 ${x1} ${y + r}`, { colour: BLACK, width: 1.6 });
  }
  f.l(pt(30, y), pt(390, y), { w: 2.6 });
  for (let x = 48; x < 390; x += 34) f.t(x, y - 4, "+", { a: "middle", size: 13 });
  for (const x of [170, 250]) for (const s of [-1, 1]) f.l(pt(x, y + s * 6), pt(x, y + s * 82), { arrow: "end", w: 1.2 });
  f.t(210, 372, "(c) infinite line of charge:", { a: "middle", size: 12 }).t(210, 388, "coaxial cylinders", { a: "middle", size: 12 });
  return f;
}
function gridField(m: Mk): Fig {
  const f = m(250);
  for (let k = 0; k <= 10; k++) f.l(pt(80 + k * 26, 24), pt(80 + k * 26, 206), { w: 0.6, colour: "#b9c0ca" });
  for (let k = 0; k <= 7; k++) f.l(pt(80, 24 + k * 26), pt(340, 24 + k * 26), { w: 0.6, colour: "#b9c0ca" });
  ["6 V", "4 V", "2 V", "0 V"].forEach((l, i) => f.l(pt(80, 37 + i * 52), pt(340, 37 + i * 52), { w: 2.2 }).t(348, 41 + i * 52, l));
  for (let k = 0; k < 6; k++) f.l(pt(106 + k * 42, 28), pt(106 + k * 42, 204), { w: 1.4, arrow: 0.45 });
  f.t(210, 236, "field lines: from 6 V to 0 V, at right angles to the lines of equal potential", { a: "middle", size: 11 });
  return f;
}
/** A slab between charged plates or in an external field. kind: free charges cancel the field inside, or only weaken it. */
const slab = (o: { kind: "conductor" | "dielectric"; plates?: boolean; label: string; note?: string }): Draw => (m) => {
  const f = m(224);
  const [a, b] = [164, 256];
  const ys = [44, 68, 92, 116, 140, 164];
  const [x0, x1] = o.plates ? [70, 350] : [36, 384];
  if (o.plates) {
    f.shape([pt(60, 28), pt(70, 28), pt(70, 180), pt(60, 180)], SHADE, BLACK).shape([pt(350, 28), pt(360, 28), pt(360, 180), pt(350, 180)], SHADE, BLACK);
    f.t(48, 108, "+Q", { a: "end" }).t(370, 108, "−Q");
  }
  f.shape([pt(a, 28), pt(b, 28), pt(b, 180), pt(a, 180)], SHADE, BLACK);
  ys.forEach((y, i) => {
    f.l(pt(x0, y), pt(a, y), { arrow: 0.55, w: 1.4 }).l(pt(b, y), pt(x1, y), { arrow: 0.55, w: 1.4 });
    if (o.kind === "dielectric" && i % 2 === 1) f.l(pt(a, y), pt(b, y), { arrow: 0.55, w: 1.4 });
    f.t(a + 8, y - 8, "−", { a: "middle", size: 13 }).t(b - 8, y - 8, "+", { a: "middle", size: 13 });
  });
  if (o.kind === "conductor") f.t(210, 109, "E = 0", { a: "middle" });
  f.t(210, 198, o.label, { a: "middle", size: 12 });
  if (o.note) f.t(210, 215, o.note, { a: "middle", size: 12 });
  f.t(o.plates ? 112 : 96, 22, o.plates ? "" : "external field E", { a: "middle", size: 12 });
  return f;
};
function dielectricP(m: Mk): Fig {
  const f = m(224);
  f.shape([pt(130, 28), pt(290, 28), pt(290, 180), pt(130, 180)], SHADE, BLACK);
  [44, 74, 104, 134, 164].forEach((y, i) => {
    f.l(pt(36, y), pt(130, y), { arrow: 0.55, w: 1.4 }).l(pt(290, y), pt(384, y), { arrow: 0.55, w: 1.4 });
    for (const x of [164, 210, 256]) {
      f.path(`M ${x - 12} ${y - 7} L ${x + 12} ${y - 7} A 7 7 0 0 1 ${x + 12} ${y + 7} L ${x - 12} ${y + 7} A 7 7 0 0 1 ${x - 12} ${y - 7} Z`, { colour: BLACK, width: 1.1, fill: "#ffffff" });
      f.t(x - 10, y + 4, "−", { a: "middle", size: 12 }).t(x + 10, y + 4, "+", { a: "middle", size: 12 });
    }
    void i;
  });
  f.t(82, 22, "external field E", { a: "middle", size: 12 });
  f.l(pt(170, 194), pt(250, 194), { arrow: "end", w: 2 }).t(258, 198, "P");
  f.t(210, 216, "dielectric: dipoles aligned along E", { a: "middle", size: 12 });
  return f;
}
function capSlab(m: Mk): Fig {
  const f = m(256);
  const [p, q, a, b] = [70, 350, 156, 258];
  f.shape([pt(p - 10, 40), pt(p, 40), pt(p, 176), pt(p - 10, 176)], SHADE, BLACK).shape([pt(q, 40), pt(q + 10, 40), pt(q + 10, 176), pt(q, 176)], SHADE, BLACK);
  f.shape([pt(a, 40), pt(b, 40), pt(b, 176), pt(a, 176)], SHADE, BLACK);
  for (const y of [56, 84, 112, 140, 168]) f.t(p - 20, y + 4, "+", { a: "middle" }).t(q + 20, y + 4, "−", { a: "middle" }).t(a + 8, y + 1, "−", { a: "middle", size: 13 }).t(b - 8, y + 1, "+", { a: "middle", size: 13 });
  for (const y of [70, 126]) f.l(pt(p + 4, y), pt(a - 4, y), { arrow: "end", w: 1.8 }).l(pt(b + 4, y), pt(q - 4, y), { arrow: "end", w: 1.8 });
  f.l(pt(a + 26, 98), pt(b - 34, 98), { arrow: "end", w: 1.8 });
  f.t(113, 63, "E_0", { a: "middle" }).t(304, 63, "E_0", { a: "middle" }).t(203, 91, "E", { a: "middle" });
  f.t(p - 5, 32, "+q", { a: "middle" }).t(q + 5, 32, "−q", { a: "middle" }).t(a + 4, 32, "−q_i", { a: "middle" }).t(b - 2, 32, "+q_i", { a: "middle" });
  f.dim(pt(p, 200), pt(a, 200), "d_1").dim(pt(a, 200), pt(b, 200), "t").dim(pt(b, 200), pt(q, 200), "d_2").dim(pt(p, 230), pt(q, 230), "d");
  f.t(207, 162, "dielectric", { a: "middle", size: 11 }).t(210, 252, "E < E_0", { a: "middle", size: 12 });
  return f;
}

// ---------------------------------------------------------------- Gaussian surfaces, dipoles, forces

function gaussWire(m: Mk): Fig {
  const f = m(236);
  const y = 118;
  const r = 54;
  const [x0, x1] = [110, 310];
  f.l(pt(18, y), pt(402, y), { w: 3 });
  for (let x = 30; x < 400; x += 26) f.t(x, y - 5, "+", { a: "middle", size: 12 });
  f.path(`M ${x0} ${y - r} L ${x1} ${y - r} M ${x0} ${y + r} L ${x1} ${y + r}`, { colour: BLACK, width: 1.6 });
  f.path(`M ${x0} ${y - r} A 15 ${r} 0 0 0 ${x0} ${y + r} A 15 ${r} 0 0 0 ${x0} ${y - r}`, { colour: BLACK, width: 1.6 });
  f.path(`M ${x1} ${y - r} A 15 ${r} 0 0 1 ${x1} ${y + r}`, { colour: BLACK, width: 1.6 }).path(`M ${x1} ${y - r} A 15 ${r} 0 0 0 ${x1} ${y + r}`, { colour: BLACK, width: 1.2, dash: true });
  vec(f, pt(210, y - r), pt(210, y - r - 46)).t(218, y - r - 32, "E, ds").dot(pt(210, y - r)).t(200, y - r + 15, "P", { a: "end" });
  vec(f, pt(250, y + r), pt(250, y + r + 40)).t(258, y + r + 34, "E, ds");
  vec(f, pt(x1 + 14, y - 22), pt(x1 + 58, y - 22)).t(x1 + 62, y - 18, "ds");
  vec(f, pt(x1 + 9, y - 34), pt(x1 + 9, y - 76)).t(x1 + 16, y - 66, "E");
  vec(f, pt(x0 - 14, y + 24), pt(x0 - 58, y + 24)).t(x0 - 62, y + 29, "ds", { a: "end" });
  vec(f, pt(x0 - 9, y + 38), pt(x0 - 9, y + 78)).t(x0 - 16, y + 76, "E", { a: "end" });
  f.l(pt(160, y), pt(160, y + r), { w: 1.2, arrow: "end" }).t(167, y + 32, "r");
  f.dim(pt(x0, 224), pt(x1, 224), "l").t(24, y + 46, "λ").t(16, y + 20, "X").t(404, y + 20, "X′", { a: "end" });
  return f;
}
const pillbox = (o: { faces?: boolean; dA?: string; two?: string; P?: boolean }): Draw => (m) => {
  const f = m(236);
  const y = 112;
  const r = 34;
  const [x0, x1] = [106, 314];
  f.shape([pt(186, 46), pt(234, 14), pt(234, 176), pt(186, 208)], "#dfe3e9", BLACK);
  f.path(`M ${x0} ${y - r} L 190 ${y - r} M ${x0} ${y + r} L 190 ${y + r} M 230 ${y - r} L ${x1} ${y - r} M 230 ${y + r} L ${x1} ${y + r}`, { colour: BLACK, width: 1.6 });
  f.path(`M 190 ${y - r} L 230 ${y - r} M 190 ${y + r} L 230 ${y + r}`, { colour: GREY, width: 1.1, dash: true });
  for (const x of [x0, x1]) f.path(`M ${x} ${y - r} A 11 ${r} 0 0 0 ${x} ${y + r} A 11 ${r} 0 0 0 ${x} ${y - r}`, { colour: BLACK, width: 1.6, fill: "#ffffff" });
  f.path(`M 210 ${y - r} A 11 ${r} 0 0 0 210 ${y + r} A 11 ${r} 0 0 0 210 ${y - r}`, { colour: BLACK, width: 1.2, fill: "#b9c0ca" });
  for (const [x, yy] of [[198, 64], [222, 46], [198, 176], [222, 160], [222, 74], [198, 158]] as const) f.t(x, yy, "+", { a: "middle", size: 13 });
  const d = o.dA ? `E, ${o.dA}` : "E";
  vec(f, pt(x1 + 2, y), pt(x1 + 62, y)).t(x1 + 34, y - 8, d, { a: "middle" });
  vec(f, pt(x0 - 2, y), pt(x0 - 62, y)).t(x0 - 34, y - 8, d, { a: "middle" });
  if (o.dA) vec(f, pt(270, y - r), pt(270, y - r - 34)).t(277, y - r - 22, o.dA);
  if (o.dA) f.l(pt(250, y - r - 4), pt(296, y - r - 4), { w: 1.4, arrow: "end" }).t(300, y - r - 4, "E");
  f.t(x0, y + r + 17, o.faces ? "1" : "A", { a: "middle" }).t(x1, y + r + 17, o.faces ? "2" : "A", { a: "middle" });
  if (o.faces) f.t(150, y + 5, "area A", { a: "middle", size: 12 });
  if (o.P) f.dot(pt(x1, y)).t(x1 - 2, y - 14, "P", { a: "middle", size: 12 });
  f.t(240, 200, "σ").t(210, 230, "uniformly charged infinite plane sheet", { a: "middle", size: 12 });
  if (o.two) f.dim(pt(x0, 170), pt(208, 170), "r").dim(pt(212, 170), pt(x1, 170), "r");
  return f;
};
const shellGauss = (o: { out?: boolean; in?: boolean; P?: boolean }): Draw => (m) => {
  const f = m(240);
  const c = pt(200, 118);
  const [R, ro, ri] = [62, 100, 34];
  f.circle(c, R, { stroke: BLACK, width: 3 });
  for (let k = 0; k < 14; k++) f.t(polar(c, R + 9, k * 25.7 + 12).x, polar(c, R + 9, k * 25.7 + 12).y + 4, "+", { a: "middle", size: 12 });
  f.dot(c).t(c.x - 8, c.y + 14, "O", { a: "end" });
  vec(f, c, polar(c, R, 140), 1.2).t(polar(c, 40, 158).x, polar(c, 40, 158).y, "R", { a: "middle" });
  if (o.out) {
    f.circle(c, ro, { stroke: BLACK, width: 1.4, dash: true });
    const P = polar(c, ro, 20);
    vec(f, c, P, 1.2).t(polar(c, 82, 26).x, polar(c, 82, 26).y - 2, "r");
    f.dot(P, 3).t(P.x + 4, P.y + 18, "P");
    vec(f, P, polar(c, ro + 48, 20)).t(polar(c, ro + 48, 20).x + 5, polar(c, ro + 48, 20).y + 4, "E");
    f.t(324, 200, "Gaussian surface", { size: 12, a: "middle" }).t(324, 215, "(r > R)", { size: 12, a: "middle" }).l(pt(300, 187), polar(c, ro + 1, -32), { w: 1, arrow: "end" });
  }
  if (o.in) {
    f.circle(c, ri, { stroke: BLACK, width: 1.4, dash: true });
    vec(f, c, polar(c, ri, -40), 1.2).t(polar(c, 20, -72).x, polar(c, 20, -72).y + 4, "r", { a: "middle" });
    if (!o.out) f.t(324, 190, "Gaussian surface", { size: 12, a: "middle" }).t(324, 205, "(r < R), E = 0", { size: 12, a: "middle" }).l(pt(300, 178), polar(c, ri + 1, -28), { w: 1, arrow: "end" });
  }
  f.t(polar(c, R + 22, 100).x, polar(c, R + 22, 100).y + 2, "σ", { a: "middle" });
  return f;
};
function threeCharges(m: Mk): Fig {
  const f = m(110);
  f.l(pt(80, 44), pt(340, 44), { w: 1.1, dash: true, colour: GREY });
  ball(f, pt(80, 44), "−q", 13);
  ball(f, pt(210, 44), "Q", 13);
  ball(f, pt(340, 44), "−q", 13);
  f.dim(pt(80, 84), pt(210, 84), "a").dim(pt(210, 84), pt(340, 84), "a");
  return f;
}
function dipoleTorque(m: Mk): Fig {
  const f = m(236);
  const c = pt(200, 118);
  for (const y of [34, 76, 118, 160, 202]) f.l(pt(24, y), pt(396, y), { w: 1, arrow: "end", colour: GREY });
  const p = polar(c, 74, 40);
  const q = polar(c, 74, 220);
  f.l(q, p, { w: 2 });
  vec(f, p, add(p, pt(74, 0)), 2.4).t(p.x + 66, p.y - 8, "+qE", { a: "middle" });
  vec(f, q, add(q, pt(-74, 0)), 2.4).t(q.x - 62, q.y - 8, "−qE", { a: "middle" });
  f.arc(c, 30, 0, 40, "θ", 10);
  ball(f, p, "+q", 12);
  ball(f, q, "−q", 12);
  const o = polar(pt(0, 0), 15, 130);
  f.l(add(q, o), add(p, o), { w: 1, arrow: "both" }).t(c.x + o.x * 1.6 - 4, c.y + o.y * 1.6, "2a", { a: "end" });
  const s = polar(pt(0, 0), 26, -50);
  vec(f, add(lerp(q, p, 0.32), s, 0.8), add(lerp(q, p, 0.62), s, 0.8)).t(c.x + 34, c.y + 34, "p");
  f.t(390, 26, "E", { a: "end" });
  return f;
}
const orient = (right: boolean): Draw => (m) => {
  const f = m(170);
  for (const y of [28, 58, 88, 118]) f.l(pt(40, y), pt(380, y), { w: 1.1, arrow: "end", colour: GREY });
  f.t(388, 77, "E");
  const [a, b] = [pt(150, 73), pt(270, 73)];
  f.l(a, b, { w: 2 });
  ball(f, right ? a : b, "−q", 12);
  ball(f, right ? b : a, "+q", 12);
  vec(f, right ? pt(176, 73) : pt(244, 73), right ? pt(244, 73) : pt(176, 73), 2.8).t(210, 64, "p", { a: "middle" });
  f.t(210, 148, right ? "(a) stable: p along E, θ = 0°, U = −pE" : "(b) unstable: p opposite to E, θ = 180°, U = +pE", { a: "middle", size: 12 });
  return f;
};
function equatorial(m: Mk): Fig {
  const f = m(266);
  const [A, B] = [pt(130, 216), pt(290, 216)];
  const O = pt(210, 216);
  const P = pt(210, 84);
  f.l(A, B, { w: 1.6 }).dash(O, P).dash(A, P).dash(B, P);
  const u = unit(sub(P, B));
  const w = unit(sub(A, P));
  vec(f, P, add(P, u, 62)).t(add(P, u, 62).x - 6, add(P, u, 62).y - 2, "E_{+q}", { a: "end" });
  vec(f, P, add(P, w, 62)).t(add(P, w, 62).x - 6, add(P, w, 62).y + 14, "E_{−q}", { a: "end" });
  const E = add(add(P, u, 62), w, 62);
  vec(f, P, E, 2.8).t(E.x - 7, E.y + 5, "E", { a: "end" }).dash(add(P, u, 62), E).dash(add(P, w, 62), E);
  f.arc(A, 28, 0, dirOf(A, P), "θ", 10).arc(B, 28, dirOf(B, P), 180, "θ", 10);
  ball(f, A, "−q", 12);
  ball(f, B, "+q", 12);
  f.dot(P, 3).t(P.x + 9, P.y - 4, "P").t(O.x + 4, O.y + 16, "O").t(O.x + 7, 156, "r");
  vec(f, pt(168, 242), pt(252, 242), 2.4).t(258, 247, "p");
  f.dim(pt(130, 260), pt(290, 260), "2a", -62);
  f.t(A.x - 20, A.y + 5, "A", { a: "end" }).t(B.x + 20, B.y + 5, "B");
  return f;
}
function dipoleAxisPoint(m: Mk): Fig {
  const f = m(130);
  const y = 56;
  f.l(pt(20, y), pt(404, y), { w: 1.2, arrow: "end" }).t(404, y + 18, "x", { a: "end" });
  ball(f, pt(70, y), "−q", 12);
  ball(f, pt(150, y), "+q", 12);
  f.dot(pt(110, y)).t(110, y + 18, "O", { a: "middle" }).dot(pt(330, y), 3.4).t(330, y - 10, "P", { a: "middle" });
  f.t(70, y - 18, "x = −a", { a: "middle", size: 12 }).t(150, y - 18, "x = +a", { a: "middle", size: 12 });
  f.dim(pt(70, 104), pt(150, 104), "2a").dim(pt(110, 124), pt(330, 124), "x", 40);
  vec(f, pt(200, 28), pt(240, 28), 2.4).t(246, 33, "î");
  vec(f, pt(84, 82), pt(136, 82), 2).t(142, 87, "p");
  return f;
}
function dipoleGeneral(m: Mk): Fig {
  const f = m(224);
  const [A, B, O, P] = [pt(90, 176), pt(190, 176), pt(140, 176), pt(330, 44)];
  f.l(pt(40, 176), pt(300, 176), { w: 1, colour: GREY });
  f.l(A, P, { w: 1.4 }).l(B, P, { w: 1.4 }).l(O, P, { w: 1.6 });
  f.arc(O, 34, 0, dirOf(O, P), "θ", 10);
  ball(f, A, "−q", 12);
  ball(f, B, "+q", 12);
  f.dot(O).dot(P, 3.4).t(P.x + 8, P.y, "P").t(O.x, O.y + 17, "O", { a: "middle" });
  f.t(lerp(A, P, 0.5).x - 10, lerp(A, P, 0.5).y - 8, "r_2", { a: "end" }).t(lerp(B, P, 0.5).x + 10, lerp(B, P, 0.5).y + 12, "r_1").t(lerp(O, P, 0.36).x + 8, lerp(O, P, 0.36).y + 10, "r");
  f.dim(pt(90, 214), pt(190, 214), "2a");
  return f;
}
function squareForces(m: Mk): Fig {
  const f = m(276);
  const s = 200;
  const [A, B, C, D] = [pt(110, 30), pt(310, 30), pt(310, 230), pt(110, 230)];
  const O = pt(210, 130);
  f.polyline([A, B, C, D, A], { colour: BLACK, width: 1.4 }).dash(A, C).dash(B, D);
  // 4 uC at O: repelled by +1 at A and C, attracted by -2 at B and D (twice as strong): the pairs cancel.
  const k = 40;
  const dir = (P: Pt) => unit(sub(P, O));
  const F = (d: Pt, L: number, l: string, dx: number, dy: number, a: "start" | "end") => {
    const e = add(O, d, L);
    vec(f, O, e, 2.4).t(e.x + dx, e.y + dy, l, { a });
  };
  F(dir(C), k, "F_{OA}", 6, 16, "start");
  F(dir(A), k, "F_{OC}", -8, 0, "end");
  F(dir(B), 2 * k, "F_{OB}", 8, 10, "start");
  F(dir(D), 2 * k, "F_{OD}", -8, 0, "end");
  f.t(lerp(O, A, 0.72).x + 8, lerp(O, A, 0.72).y - 2, "r");
  f.dot(O, 4).t(O.x + 16, O.y + 5, "O (4 μC)", { size: 12 });
  f.t(104, 26, "A (1 μC)", { a: "end", size: 12 }).t(316, 26, "B (−2 μC)", { size: 12 }).t(316, 242, "C (1 μC)", { size: 12 }).t(104, 242, "D (−2 μC)", { a: "end", size: 12 });
  f.dim(pt(110, 262), pt(310, 262), "30 cm");
  void s;
  return f;
}
function triangleField(m: Mk): Fig {
  const f = m(250);
  const A = pt(210, 26);
  const B = polar(A, 206, 240);
  const C = polar(A, 206, 300);
  const O = pt((A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3);
  f.polyline([A, B, C, A], { colour: BLACK, width: 1.5 }).dash(A, O).dash(B, O).dash(C, O);
  for (const [P, l, dx, dy, a] of [[A, "E_{OA}", 8, 4, "start"], [B, "E_{OB}", 8, 2, "start"], [C, "E_{OC}", -8, 2, "end"]] as const) {
    const e = add(O, unit(sub(O, P)), 42);
    vec(f, O, e, 2.4).t(e.x + dx, e.y + dy, l, { a });
  }
  f.arc(O, 15, dirOf(B, O), dirOf(C, O), "120°", 13);
  for (const [P, l, dx, dy] of [[A, "A", 0, -9], [B, "B", -14, 6], [C, "C", 14, 6]] as const) f.dot(P, 4).t(P.x + dx, P.y + dy, l, { a: "middle" });
  f.dot(O, 3).t(O.x - 14, O.y + 4, "O", { a: "end" }).t(210, 226, "10 cm", { a: "middle" }).t(222, 36, "1 pC", { size: 12 }).t(B.x + 4, 226, "1 pC", { size: 12 }).t(C.x - 4, 226, "1 pC", { size: 12, a: "end" });
  return f;
}
function twoSheets(m: Mk): Fig {
  const f = m(216);
  for (const x of [150, 270]) f.l(pt(x, 24), pt(x, 176), { w: 3 });
  f.t(150, 16, "+σ", { a: "middle" }).t(270, 16, "−2σ", { a: "middle" });
  // E1 (sheet 1) = sigma/2e0 away from sheet 1; E2 (sheet 2) = 2 sigma/2e0 towards sheet 2.
  const a = (x: number, y: number, L: number, l: string) => vec(f, pt(x - L / 2, y), pt(x + L / 2, y), 2).t(x, y - 7, l, { a: "middle" });
  a(80, 60, -30, "E_1");
  a(80, 100, 60, "E_2");
  a(210, 60, 30, "E_1");
  a(210, 100, 60, "E_2");
  a(340, 60, 30, "E_1");
  a(340, 100, -60, "E_2");
  a(80, 146, 30, "E");
  a(210, 146, 90, "E");
  a(340, 146, -30, "E");
  f.t(80, 174, "(i)", { a: "middle", size: 12 }).t(210, 174, "(iii)", { a: "middle", size: 12 }).t(340, 174, "(ii)", { a: "middle", size: 12 });
  f.dim(pt(150, 200), pt(270, 200), "d");
  return f;
}
function hollowShell(m: Mk): Fig {
  const f = m(270);
  const c = pt(210, 128);
  f.circle(c, 78, { fill: SHADE, stroke: BLACK, width: 1.8 }).circle(c, 52, { fill: "#ffffff", stroke: BLACK, width: 1.8 });
  for (let k = 0; k < 12; k++) {
    const a = k * 30;
    f.l(polar(c, 11, a), polar(c, 52, a), { arrow: 0.5, w: 1.4 }).l(polar(c, 78, a), polar(c, 122, a), { arrow: 0.6, w: 1.4 });
    const s = polar(c, 45, a + 15);
    const p = polar(c, 86, a + 15);
    f.t(s.x, s.y + 4, "−", { a: "middle", size: 13 }).t(p.x, p.y + 4, "+", { a: "middle", size: 13 });
  }
  ball(f, c, "+q", 11);
  f.t(210, 266, "no field lines inside the metal of the shell (E = 0)", { a: "middle", size: 12 });
  return f;
}

// ---------------------------------------------------------------- capacitor circuits

function capsSeriesParallel(m: Mk): Fig {
  const f = m(180);
  wire(f, pt(30, 90), pt(90, 90));
  wire(f, pt(90, 50), pt(90, 130));
  wire(f, pt(330, 50), pt(330, 130));
  wire(f, pt(330, 90), pt(390, 90));
  cap(f, pt(90, 50), pt(210, 50), "2 μF");
  cap(f, pt(210, 50), pt(330, 50), "4 μF");
  cap(f, pt(90, 130), pt(330, 130), "3 μF", 0, 28);
  f.dot(pt(90, 90)).dot(pt(330, 90)).dot(pt(30, 90)).dot(pt(390, 90));
  return f;
}
function capsSeries(m: Mk): Fig {
  const f = m(188);
  cap(f, pt(60, 60), pt(210, 60), "C_1");
  cap(f, pt(210, 60), pt(360, 60), "C_2");
  for (const x of [135, 285]) f.t(x - 15, 84, "+Q", { a: "middle", size: 12 }).t(x + 17, 84, "−Q", { a: "middle", size: 12 });
  f.dim(pt(75, 104), pt(196, 104), "V_1", 0, 16).dim(pt(224, 104), pt(345, 104), "V_2", 0, 16);
  wire(f, pt(60, 60), pt(60, 156));
  wire(f, pt(360, 60), pt(360, 156));
  cell(f, pt(60, 156), pt(360, 156), "V", { dy: 28, signs: true });
  return f;
}
function capsThreeOne(m: Mk): Fig {
  const f = m(190);
  wire(f, pt(24, 90), pt(80, 90));
  wire(f, pt(80, 36), pt(80, 144));
  wire(f, pt(230, 36), pt(230, 144));
  for (const y of [36, 90, 144]) cap(f, pt(80, y), pt(230, y), "1 μF");
  cap(f, pt(230, 90), pt(396, 90), "1 μF");
  f.dot(pt(80, 90)).dot(pt(230, 90)).dot(pt(24, 90)).dot(pt(396, 90));
  f.t(155, 178, "3 μF in parallel", { a: "middle", size: 12 }).t(318, 122, "in series", { a: "middle", size: 12 });
  return f;
}

// ---------------------------------------------------------------- magnetic fields

/** B of a circular loop seen edge-on (axis along x, plane x = x0, radius a, centre y0): Biot-Savart sum over the loop. */
const loopField = (x0: number, y0: number, a: number): Field => (p) => {
  let bx = 0;
  let by = 0;
  const N = 72;
  const X = p.x - x0;
  const Y = -(p.y - y0);
  for (let k = 0; k < N; k++) {
    const t = ((k + 0.5) * 2 * Math.PI) / N;
    // element at (0, a cos t, a sin t); dl = (0, -sin t, cos t)
    const ry = Y - a * Math.cos(t);
    const rz = -a * Math.sin(t);
    const r3 = (X * X + ry * ry + rz * rz) ** 1.5;
    bx += (-Math.sin(t) * rz - Math.cos(t) * ry) / r3;
    by += (Math.cos(t) * X) / r3;
  }
  return pt(bx, -by);
};
const closed = (F: Field, s: Pt, h = 1) => follow(F, s, h, (p, k) => k > 20 && len(sub(p, s)) < h);
function loopLines(m: Mk): Fig {
  const f = m(330);
  const c = pt(210, 152);
  const a = 62;
  const F = loopField(c.x, c.y, a);
  for (const y of [51, 45, 40]) for (const s of [-1, 1]) lineOf(f, closed(F, pt(c.x, c.y + s * y)), [0.008, 0.5]);
  f.l(pt(20, c.y), pt(400, c.y), { arrow: 0.8, w: 1.4 });
  for (const s of [-1, 1]) endOn(f, pt(c.x, c.y + s * a), s < 0 ? "out" : "in", 7);
  f.t(394, c.y - 8, "B", { a: "end" }).t(210, 306, "Loop seen edge-on: current I out of the page at the top,", { a: "middle", size: 12 }).t(210, 321, "into the page at the bottom", { a: "middle", size: 12 });
  return f;
}
const sumF = (Fs: Field[]): Field => (p) => Fs.reduce((s, F) => add(s, F(p)), pt(0, 0));
/** A bar magnet as its equivalent solenoid; N at the right when s = 1. */
const barField = (x0: number, x1: number, y: number, a: number, s: 1 | -1): Field => {
  const N = 14;
  const L = Array.from({ length: N }, (_, k) => loopField(x0 + ((k + 0.5) * (x1 - x0)) / N, y, a));
  const F = sumF(L);
  return (p) => {
    const b = F(p);
    return pt(b.x * s, b.y * s);
  };
};
/** Outside a uniformly magnetised bar the field is that of its two pole faces (discs of magnetic charge). */
const poleField = (x0: number, x1: number, y: number, a: number): Field => {
  const pts: [number, number][] = [[0, 0]];
  for (const [r, k] of [[0.45, 8], [0.85, 14]] as const) for (let i = 0; i < k; i++) pts.push([a * r * Math.cos((2 * Math.PI * i) / k), a * r * Math.sin((2 * Math.PI * i) / k)]);
  return (p) => {
    let e = pt(0, 0);
    for (const [x, q] of [[x1, 1], [x0, -1]] as const)
      for (const [dy, dz] of pts) {
        const d = pt(p.x - x, p.y - (y + dy));
        e = add(e, d, q / (d.x * d.x + d.y * d.y + dz * dz + 1) ** 1.5);
      }
    return e;
  };
};
function barLines(m: Mk): Fig {
  const f = m(330);
  const y = 152;
  const [x0, x1, a] = [146, 274, 18];
  const F = poleField(x0, x1, y, a);
  const G: Field = (p) => sub(pt(0, 0), F(p));
  f.dash(pt(210, 8), pt(210, 300)).l(pt(12, y), pt(x0, y), { arrow: 0.5, w: 1.4 }).l(pt(x1, y), pt(408, y), { arrow: 0.5, w: 1.4 });
  for (const d of [32, 48, 68, 94, 126]) {
    for (const s of [-1, 1]) {
      const top = pt(210, y + s * d);
      const at = (x: number) => (p: Pt) => len(sub(p, pt(x, y))) < a * 0.95 && Math.abs(p.x - x) < 7;
      const toS = follow(F, top, 1, at(x0));
      const fromN = follow(G, top, 1, at(x1)).reverse();
      lineOf(f, [...fromN, ...toS], [0.5]);
    }
  }
  // Inside the magnet the lines run on from the S face to the N face.
  f.shape([pt(x0, y - a), pt(x1, y - a), pt(x1, y + a), pt(x0, y + a)], SHADE, BLACK);
  for (const k of [-12, -6, 0, 6, 12]) f.l(pt(x0, y + k), pt(x1, y + k), { w: 1.1, arrow: 0.35 });
  f.t(x1 + 12, y + a + 14, "N", { a: "middle", bold: true }).t(x0 - 12, y + a + 14, "S", { a: "middle", bold: true });
  f.t(406, y + 16, "axis", { a: "end", size: 12 }).t(210, 316, "equatorial line (perpendicular bisector)", { size: 12, a: "middle" });
  return f;
}
function barsRepel(m: Mk): Fig {
  const f = m(290);
  const y = 136;
  const a = 13;
  const A: [number, number] = [70, 164];
  const B: [number, number] = [256, 350];
  const F = sumF([barField(A[0], A[1], y, a, 1), barField(B[0], B[1], y, a, -1)]);
  for (const [x0, x1] of [A, B]) f.shape([pt(x0, y - a), pt(x1, y - a), pt(x1, y + a), pt(x0, y + a)], SHADE, BLACK);
  for (const [x, dir] of [[A[1], 1], [B[0], -1]] as const)
    for (const dy of [-10.5, -6, 6, 10.5]) {
      const box = outside(420, 262, 4);
      const back = dir > 0 ? A[0] : B[1];
      const P = follow(F, pt(x + dir * 2, y + dy), 1.2, (p, k) => box(p) || (k > 40 && Math.abs(p.x - back) < 1.5 && Math.abs(p.y - y) < a));
      lineOf(f, P, [0.2, 0.75]);
      if (box(P[P.length - 1])) {
        // The same line comes back into the frame and enters the S pole.
        const G: Field = (p) => { const b = F(p); return pt(-b.x, -b.y); };
        const Q = follow(G, pt(back - dir * 2, y + dy), 1.2, (p) => box(p)).reverse();
        lineOf(f, Q, [0.5]);
      }
    }
  f.t(A[0] + 10, y + 5, "S", { a: "middle", bold: true }).t(A[1] - 10, y + 5, "N", { a: "middle", bold: true }).t(B[0] + 10, y + 5, "N", { a: "middle", bold: true }).t(B[1] - 10, y + 5, "S", { a: "middle", bold: true });
  f.l(pt(205, y - 5), pt(215, y + 5), { w: 1.8 }).l(pt(205, y + 5), pt(215, y - 5), { w: 1.8 });
  f.t(210, 282, "X: neutral point, where the field is zero", { a: "middle", size: 12 });
  return f;
}
/** Uniform field with a bar magnetised along it (para) or against it (dia): B0 plus the field of the bar's surface currents. */
function specimen(f: Fig, y: number, para: boolean, cap_: string): void {
  const [x0, x1, h] = [140, 280, 24];
  const N = 60;
  const k = para ? 0.11 : -0.17;
  const F: Field = (p) => {
    let bx = 1;
    let by = 0;
    for (let i = 0; i < N; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / N;
      for (const s of [-1, 1]) {
        // Line current out of the page on the top face (s = -1), into it on the bottom face.
        const dx = p.x - x;
        const dy = -(p.y - (y + s * h));
        const r2 = dx * dx + dy * dy + 4;
        const w = (-s * k * (x1 - x0)) / N;
        bx += (-dy * w) / r2;
        by += (dx * w) / r2;
      }
    }
    return pt(bx, -by);
  };
  f.shape([pt(x0, y - h), pt(x1, y - h), pt(x1, y + h), pt(x0, y + h)], SHADE, BLACK);
  for (let j = -3; j <= 3; j++) lineOf(f, follow(F, pt(20, y + (j + 0) * 17), 1.5, (p) => p.x > 400), [0.14, 0.93]);
  f.t(210, y + 82, cap_, { a: "middle", size: 12 }).t(404, y - 62, "B", { a: "end" });
}
const specimens = (list: ["para" | "dia", string][]): Draw => (m) => {
  const f = m(list.length * 172);
  list.forEach(([k, c], i) => specimen(f, 80 + i * 172, k === "para", c));
  return f;
};
const domains = (aligned: boolean): Draw => (m) => {
  const f = m(206);
  const A = [35, 200, 110, 290, 160, 330, 250, 75, 15, 140, 305, 220];
  f.polyline([pt(90, 30), pt(330, 30), pt(330, 162), pt(90, 162), pt(90, 30)], { colour: BLACK, width: 1.8 });
  for (let i = 0; i < 12; i++) {
    const c = pt(120 + (i % 4) * 60, 52 + Math.floor(i / 4) * 44);
    if (i % 4) f.l(pt(c.x - 30, c.y - 22), pt(c.x - 30, c.y + 22), { w: 0.8, colour: GREY });
    if (i >= 4) f.l(pt(c.x - 30, c.y - 22), pt(c.x + 30, c.y - 22), { w: 0.8, colour: GREY });
    const a = aligned ? [4, -5, 3, -2][i % 4] : A[i];
    vec(f, polar(c, 17, a + 180), polar(c, 17, a), 2);
  }
  if (aligned) vec(f, pt(150, 182), pt(270, 182), 2.4).t(278, 187, "B");
  f.t(210, 202, aligned ? "" : "no external field: domains point in random directions", { a: "middle", size: 12 });
  if (aligned) f.t(86, 187, "applied field", { size: 12 });
  return f;
};
function magnetTorque(m: Mk): Fig {
  const f = m(230);
  const c = pt(200, 112);
  for (const y of [30, 71, 112, 153, 194]) f.l(pt(24, y), pt(396, y), { w: 1, arrow: "end", colour: GREY });
  const u = polar(pt(0, 0), 1, 38);
  const v = pt(-u.y, u.x);
  const N = add(c, u, 76);
  const S = add(c, u, -76);
  f.shape([add(N, v, 11), add(N, v, -11), add(S, v, -11), add(S, v, 11)], SHADE, BLACK);
  vec(f, N, add(N, pt(70, 0)), 2.4).t(N.x + 62, N.y - 8, "mB", { a: "middle" });
  vec(f, S, add(S, pt(-70, 0)), 2.4).t(S.x - 62, S.y - 8, "mB", { a: "middle" });
  f.t(add(c, u, 58).x, add(c, u, 58).y + 5, "N", { a: "middle", bold: true }).t(add(c, u, -58).x, add(c, u, -58).y + 5, "S", { a: "middle", bold: true });
  f.arc(c, 32, 0, 38, "θ", 10).l(add(S, v, -22), add(N, v, -22), { w: 1, arrow: "both" }).t(c.x - 20, c.y - 20, "2l", { a: "end" }).t(392, 22, "B", { a: "end" });
  return f;
}

// ---------------------------------------------------------------- currents, loops and forces

interface Wires {
  names: [string, string];
  I: [string, string];
  same: boolean;
  F: [string, string];
  B?: [string, string];
  d?: string;
  L?: boolean;
  note?: string;
}
/** Two long parallel wires in the plane of the page. Right-hand rule: to the right of an upward current B goes into the page. */
const wires = (o: Wires): Draw => (m) => {
  const f = m(252);
  const [xa, xb] = [140, 280];
  f.l(pt(xa, 216), pt(xa, 24), { w: 2.6 }).l(pt(xb, 216), pt(xb, 24), { w: 2.6 });
  const up = pt(0, -1);
  const dn = pt(0, 1);
  cur(f, pt(xa, 48), up, o.I[0], -18, 5);
  cur(f, pt(xb, 48), o.same ? up : dn, o.I[1], 18, 5);
  f.t(xa, 16, o.names[0], { a: "middle" }).t(xb, 16, o.names[1], { a: "middle" });
  const s = o.same ? 1 : -1;
  if (o.F[1]) vec(f, pt(xa, 104), pt(xa + s * 48, 104), 2.6).t(xa + s * 28, 97, o.F[1], { a: "middle" });
  if (o.F[0]) vec(f, pt(xb, 104), pt(xb - s * 48, 104), 2.6).t(xb - s * 28, 97, o.F[0], { a: "middle" });
  if (o.B) {
    // Field of the left wire at the right wire: into the page; of the right wire at the left wire: out for a parallel current, in for an opposite one.
    endOn(f, pt(xb, 150), "in", 7);
    f.t(xb + 13, 155, o.B[0]);
    endOn(f, pt(xa, 150), o.same ? "out" : "in", 7);
    f.t(xa - 13, 155, o.B[1], { a: "end" });
  }
  if (o.L) f.dim(pt(72, 24), pt(72, 216), "L", -11, 4);
  f.dim(pt(xa, 196), pt(xb, 196), o.d ?? "d");
  f.t(210, 240, o.note ?? (o.same ? "same direction: attraction" : "opposite directions: repulsion"), { a: "middle", size: 12 });
  return f;
};
function wiresMid(m: Mk): Fig {
  const f = m(214);
  f.l(pt(40, 50), pt(380, 50), { w: 2.6 }).l(pt(40, 150), pt(380, 150), { w: 2.6 });
  cur(f, pt(100, 50), pt(1, 0), "5 A", 0, -9);
  cur(f, pt(100, 150), pt(1, 0), "10 A", 0, 20);
  f.dot(pt(230, 100), 3.6).t(220, 96, "P", { a: "end" });
  // Upper wire: below it B goes into the page; lower wire: above it B comes out.
  endOn(f, pt(262, 88), "in", 7);
  f.t(275, 92, "B of the 5 A wire", { size: 12 });
  endOn(f, pt(262, 114), "out", 7);
  f.t(275, 118, "B of the 10 A wire", { size: 12 });
  f.dim(pt(170, 50), pt(170, 100), "0.1 m", -24, 4).dim(pt(170, 100), pt(170, 150), "0.1 m", -24, 4);
  f.t(210, 200, "both currents in the same direction; at P the two fields are opposite", { a: "middle", size: 11 });
  return f;
}
const rectLoop = (f: Fig, x: number, y: number, w: number, h: number, sides: [string, string]) => {
  const [A, B, C, D] = [pt(x, y + h), pt(x, y), pt(x + w, y), pt(x + w, y + h)];
  f.polyline([A, B, C, D, A], { colour: BLACK, width: 2.4 });
  cur(f, lerp(A, B, 0.72), pt(0, -1));
  cur(f, lerp(B, C, 0.5), pt(1, 0), "I", 0, -9);
  cur(f, lerp(C, D, 0.72), pt(0, 1));
  cur(f, lerp(D, A, 0.5), pt(-1, 0));
  f.t(x - 6, y + h + 13, "A", { a: "end" }).t(x - 6, y - 2, "B", { a: "end" }).t(x + w + 6, y - 2, "C").t(x + w + 6, y + h + 13, "D");
  f.t(x + w / 2, y + h + 19, sides[0], { a: "middle" }).t(x + w + 9, y + h / 2 + 5, sides[1]);
};
/** Loop in the plane of B: the arms at right angles to B feel forces into and out of the page. */
function loopInPlane(m: Mk): Fig {
  const f = m(236);
  for (const y of [40, 80, 120, 160, 200]) f.l(pt(20, y), pt(400, y), { w: 1, arrow: "end", colour: GREY });
  f.t(396, 32, "B", { a: "end" });
  rectLoop(f, 140, 54, 130, 122, ["a", "b"]);
  endOn(f, pt(140, 128), "in", 9);
  endOn(f, pt(270, 100), "out", 9);
  f.t(126, 133, "F_1", { a: "end" }).t(284, 94, "F_2").t(205, 124, "axis", { a: "middle", size: 12 }).dash(pt(205, 30), pt(205, 208));
  f.t(210, 228, "F_1 into the page, F_2 out of the page: a couple about the axis", { a: "middle", size: 12 });
  return f;
}
const loopTorque = (o: { m: string; F: [string, string]; poles?: boolean }): Draw => (mk) => {
  const f = mk(262);
  rectLoop(f, 34, 62, 84, 120, ["a", "b"]);
  f.t(76, 24, "face view", { a: "middle", size: 12 });
  const c = pt(290, 122);
  for (const y of [62, 122, 182]) f.l(pt(178, y), pt(396, y), { w: 1, arrow: "end", colour: GREY });
  f.t(388, 54, "B", { a: "end" });
  const th = 50;
  // Arm with current out of the page at upper left: F = I L x B is up; the other arm: down. m turns towards B.
  const p1 = polar(c, 54, th + 90);
  const p2 = polar(c, 54, th - 90);
  f.l(p1, p2, { w: 2.4 });
  vec(f, p1, add(p1, pt(0, -44)), 2.4).t(p1.x - 8, p1.y - 32, o.F[0], { a: "end" });
  vec(f, p2, add(p2, pt(0, 44)), 2.4).t(p2.x + 8, p2.y + 40, o.F[1]);
  vec(f, c, polar(c, 66, th), 2.2).t(polar(c, 66, th).x + 6, polar(c, 66, th).y + 2, o.m);
  f.arc(c, 28, 0, th, "θ", 10);
  endOn(f, p1, "out", 8);
  endOn(f, p2, "in", 8);
  f.t(290, 24, "seen along the axis (end view)", { a: "middle", size: 12 });
  if (o.poles) f.shape([pt(150, 40), pt(174, 40), pt(174, 206), pt(150, 206)], SHADE, BLACK).shape([pt(400, 40), pt(417, 40), pt(417, 206), pt(400, 206)], SHADE, BLACK).t(162, 128, "N", { a: "middle", bold: true }).t(408.5, 128, "S", { a: "middle", bold: true, size: 12 });
  f.t(210, 252, "the two forces are equal, opposite and not in one line: torque", { a: "middle", size: 12 });
  return f;
};
function loopClockwise(m: Mk): Fig {
  const f = m(214);
  rectLoop(f, 110, 40, 200, 112, ["l", "b"]);
  endOn(f, pt(210, 96), "in", 11);
  f.t(228, 101, "m");
  f.t(210, 204, "clockwise current: right-hand rule gives m into the page", { a: "middle", size: 12 });
  return f;
}
/** On-axis field of a circular loop: element dl at the top, P on the axis; dB at right angles to the line dl-P. */
const loopAxis = (o: { R: string; line: string; comp: [string, string] }): Draw => (m) => {
  const f = m(268);
  const O = pt(86, 134);
  const a = 84;
  const P = pt(286, 134);
  f.path(`M ${O.x} ${O.y - a} A 26 ${a} 0 0 0 ${O.x} ${O.y + a} A 26 ${a} 0 0 0 ${O.x} ${O.y - a}`, { colour: BLACK, width: 2.4 });
  f.l(pt(24, O.y), pt(408, O.y), { w: 1.1, colour: GREY });
  const T = pt(O.x, O.y - a);
  f.l(O, T, { w: 1.3 }).l(T, P, { w: 1.6 });
  f.l(pt(T.x + 9, T.y + 1), pt(T.x - 9, T.y + 1), { w: 4 }).t(T.x - 6, T.y - 9, "dl", { a: "end" });
  // Current out of the page side at the top front: the arrow on the loop.
  f.arrowHead(pt(O.x - 25.6, O.y - 8), pt(O.x - 25.9, O.y + 6), BLACK, 9).t(O.x - 40, O.y + 6, "I", { a: "middle" });
  // Biot-Savart: the element at the top (current towards the viewer) gives dB at right angles to T-P, up and to the right.
  const u = unit(sub(P, T));
  const D = add(P, pt(u.y, -u.x), 80);
  vec(f, P, D, 2.4).t(D.x + 6, D.y + 2, "dB");
  vec(f, P, pt(D.x, P.y), 1.8).t(D.x + 6, P.y + 16, o.comp[0]);
  vec(f, P, pt(P.x, D.y), 1.8).t(P.x - 6, D.y + 2, o.comp[1], { a: "end" });
  f.dash(D, pt(D.x, P.y)).dash(D, pt(P.x, D.y));
  f.dot(O).dot(P, 3).t(O.x + 6, O.y + 16, "O").t(P.x - 2, P.y + 17, "P", { a: "middle" }).t(O.x + 6, O.y - 34, o.R).t(lerp(T, P, 0.42).x + 4, lerp(T, P, 0.42).y - 8, o.line);
  f.arc(P, 20, 0, dirOf(P, D), "θ", 9).square(P, pt(-u.x, -u.y), pt(u.y, -u.x), 8);
  f.dim(pt(O.x, 252), pt(P.x, 252), "x");
  f.l(pt(O.x, O.y + a + 4), pt(O.x, 256), { w: 0.7, dash: true, colour: GREY }).l(pt(P.x, O.y + 22), pt(P.x, 256), { w: 0.7, dash: true, colour: GREY });
  return f;
};
const loopCentre = (R: string): Draw => (m) => {
  const f = m(230);
  const c = pt(210, 116);
  f.circle(c, 84, { stroke: BLACK, width: 2.4 });
  const T = polar(c, 84, 52);
  f.l(c, T, { w: 1.4 }).t(lerp(c, T, 0.5).x + 6, lerp(c, T, 0.5).y + 12, R);
  // Anticlockwise current: the element dl is along the tangent, at right angles to the radius.
  const t = polar(pt(0, 0), 1, 142);
  f.l(add(T, t, -11), add(T, t, 17), { w: 3.2, arrow: "end" }).t(T.x + 12, T.y - 6, "I dl").square(T, unit(sub(c, T)), t, 9);
  cur(f, polar(c, 84, 180), pt(0, 1), "I", -14, 5);
  cur(f, polar(c, 84, 300), polar(pt(0, 0), 1, 30));
  f.dot(c).t(c.x - 8, c.y + 16, "O", { a: "middle" });
  endOn(f, pt(c.x - 28, c.y - 14), "out", 7);
  f.t(c.x - 40, c.y - 10, "B", { a: "end" });
  return f;
};
function amperian(m: Mk): Fig {
  const f = m(232);
  const c = pt(200, 120);
  f.l(pt(c.x, 222), pt(c.x, 126), { w: 2.8 });
  f.path(`M ${c.x + 110} ${c.y} A 110 34 0 0 1 ${c.x - 110} ${c.y} A 110 34 0 0 1 ${c.x + 110} ${c.y}`, { colour: BLACK, width: 1.6, dash: true });
  f.l(pt(c.x, 126), pt(c.x, 14), { w: 2.8 });
  cur(f, pt(c.x, 40), pt(0, -1), "I", 13, 5);
  // Upward current: B runs anticlockwise seen from above, i.e. to the right along the near side of the loop.
  vec(f, pt(c.x - 28, c.y + 33.4), pt(c.x + 44, c.y + 33.4), 2.4).t(c.x + 24, c.y + 52, "B", { a: "middle" });
  f.l(c, pt(c.x + 110, c.y), { w: 1.3, arrow: "end" }).t(c.x + 56, c.y - 6, "r").dot(pt(c.x + 110, c.y), 3).t(c.x + 118, c.y + 5, "P");
  f.t(84, 92, "Amperian loop", { a: "end", size: 12 }).l(pt(86, 92), pt(110, 104), { w: 1, arrow: "end" });
  f.t(c.x + 14, 214, "long straight wire", { size: 12 });
  return f;
}
function solenoidAxis(m: Mk): Fig {
  const f = m(236);
  const y = 96;
  const [x0, x1, a] = [44, 224, 42];
  for (let x = x0; x <= x1; x += 15) f.path(`M ${x} ${y - a} A 9 ${a} 0 0 1 ${x} ${y + a}`, { colour: BLACK, width: 1.5 });
  const O = pt((x0 + x1) / 2, y);
  const P = pt(372, y);
  f.l(pt(16, y), pt(408, y), { w: 1, dash: true, colour: GREY });
  f.shape([pt(181, y - a - 3), pt(192, y - a - 3), pt(192, y + a + 3), pt(181, y + a + 3)], "#aeb5bf", BLACK);
  f.dot(O).dot(P, 3).t(O.x, y + 17, "O", { a: "middle" }).t(P.x, y - 9, "P", { a: "middle" });
  f.t(186, y - a - 10, "dx", { a: "middle" }).l(pt(x0 - 14, y), pt(x0 - 14, y - a), { w: 1.1, arrow: "end" }).t(x0 - 20, y - 16, "a", { a: "end" });
  vec(f, P, pt(P.x + 40, y), 2.4).t(P.x + 30, y + 17, "dB", { a: "middle" });
  f.dim(pt(O.x, 162), pt(186, 162), "x").dim(pt(O.x, 188), pt(P.x, 188), "r").dim(pt(x0, 216), pt(x1, 216), "2l");
  f.l(pt(O.x, y + 24), pt(O.x, 192), { w: 0.7, dash: true, colour: GREY }).l(pt(P.x, y + 6), pt(P.x, 192), { w: 0.7, dash: true, colour: GREY });
  f.t(300, 40, "n turns per unit length", { a: "middle", size: 12 });
  return f;
}
/** Helix about B (axis along +x) for a positive charge. The charge starts at the near side of the coil (t = 3 pi / 2), moving straight up
 *  the page plus its drift along B, so the angle drawn between v and B is the true one and v is tangent to the path:
 *  tan(theta) = r / (drift per radian). */
const helix = (o: { labels: "angle" | "comp" | "eb" }): Draw => (m) => {
  const f = m(o.labels === "eb" ? 210 : 226);
  const y = 104;
  const th = o.labels === "angle" ? 30 : 55;
  const r = o.labels === "angle" ? 15 : o.labels === "comp" ? 30 : 34;
  const depth = o.labels === "angle" ? 2.3 * r : 1.3 * r; // slant of the view: opens the coil without changing the start direction
  const c = r / Math.tan((th * Math.PI) / 180);
  const x0 = o.labels === "eb" ? 60 : 44;
  const t0 = 1.5 * Math.PI;
  const T = o.labels === "angle" ? 10.4 : o.labels === "comp" ? 12.6 : 26;
  // With E along B the drift grows from zero: x = a t^2 / 2.
  const X = (t: number) => (o.labels === "eb" ? 0.34 * t * t : c * t);
  const at = (t: number) => pt(x0 + X(t) + depth * (Math.sin(t0 + t) + 1), y - r * Math.cos(t0 + t));
  f.l(pt(14, y), pt(408, y), { w: 1.2, arrow: "end", colour: GREY });
  const P: Pt[] = [];
  for (let k = 0; k <= 600; k++) P.push(at((k * T) / 600));
  f.curve(P, { w: 2 });
  for (const k of [150, 330, 510]) f.arrowHead(P[k - 3], P[k], BLACK, 9);
  const s = P[0];
  f.at.q = s;
  f.at.next = P[1];
  f.t(408, y + 18, o.labels === "eb" ? "B, E" : "B", { a: "end" }).dot(s, 3.6).t(s.x - 7, s.y + 17, "q", { a: "end" });
  if (o.labels === "eb") {
    vec(f, s, pt(s.x, s.y - 62), 2.4).t(s.x - 7, s.y - 52, "v", { a: "end" });
    f.t(210, 184, "constant radius r; pitch increases along E", { a: "middle", size: 12 });
    f.l(pt(395, y), pt(395, y - r), { w: 1.2, arrow: "end" }).t(402, y - 14, "r");
    return f;
  }
  const e = polar(s, 74, th);
  f.at.v = e;
  vec(f, s, e, 2.4).t(e.x + 6, e.y + 2, "v").arc(s, o.labels === "angle" ? 58 : 24, 0, th, o.labels === "angle" ? "" : "θ", 9);
  if (o.labels === "angle") f.t(s.x + 64, s.y - 20, "30°", { size: 12 });
  if (o.labels === "comp") {
    vec(f, s, pt(e.x, s.y), 1.8).t(e.x - 6, s.y + 17, "v_∥", { a: "middle", size: 12 });
    vec(f, s, pt(s.x, e.y), 1.8).t(s.x - 6, e.y + 8, "v_⊥", { a: "end", size: 12 });
    f.t(210, 216, "v_∥ = v cos θ (along B),  v_⊥ = v sin θ (circular motion)", { a: "middle", size: 12 });
  }
  const top = at(Math.PI / 2); // tops of the coil are one pitch apart
  const p = 2 * Math.PI * c;
  const yb = y + r + 34;
  f.dim(pt(top.x, yb), pt(top.x + p, yb), "pitch", 0, 16);
  for (const x of [top.x, top.x + p]) f.l(pt(x, y - r), pt(x, yb + 4), { w: 0.6, dash: true, colour: GREY });
  f.l(pt(396, y), pt(396, y - r), { w: 1.2, arrow: "end" }).t(402, y - 6, "r");
  return f;
};
function electronCircle(m: Mk): Fig {
  const f = m(262);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) endOn(f, pt(60 + i * 60, 34 + j * 56), "out", 5);
  const s = pt(210, 214);
  const c = pt(210, 130);
  f.circle(c, 84, { stroke: BLACK, width: 2 });
  f.ray([pt(110, 214), s]);
  vec(f, s, pt(268, 214), 2.6).t(274, 219, "v (along +x)");
  // Force on an electron: -e v x B, towards the centre.
  vec(f, s, pt(210, 172), 2.2).t(217, 180, "F_B");
  f.arrowHead(polar(c, 84, 4), polar(c, 84, 12), BLACK, 9).arrowHead(polar(c, 84, 176), polar(c, 84, 184), BLACK, 9);
  f.l(c, polar(c, 84, 135), { w: 1.2, arrow: "end" }).t(polar(c, 44, 122).x - 2, polar(c, 44, 122).y - 4, "r").dot(c).dot(s, 4).t(s.x - 8, s.y + 18, "electron", { a: "middle", size: 12 });
  f.t(414, 256, "B out of the page (along +z)", { a: "end", size: 12 });
  return f;
}
/** Crossed fields: E up, B out of the page, positive charge moving right. bend: +1 up, -1 down, 0 straight. */
const crossed = (bend: number, cap_: string): Draw => (m) => {
  const f = m(206);
  f.l(pt(100, 30), pt(330, 30), { w: 3 }).l(pt(100, 160), pt(330, 160), { w: 3 });
  for (let i = 0; i < 5; i++) for (const y of [52, 95, 138]) endOn(f, pt(130 + i * 44, y), "out", 5);
  vec(f, pt(360, 140), pt(360, 60), 2.2).t(368, 100, "E").t(396, 24, "B: out of page", { a: "end", size: 11 });
  const P: Pt[] = [];
  for (let k = 0; k <= 60; k++) {
    const x = 100 + k * 3.9;
    P.push(pt(x, 95 - bend * 56 * (k / 60) ** 2));
  }
  f.ray([pt(30, 95), pt(100, 95)]).curve(P, { w: 2.4 }).arrowHead(P[52], P[60], BLACK, 10).dot(pt(38, 95), 4).t(38, 84, "+q", { a: "middle" }).t(74, 112, "v", { a: "middle" });
  f.t(210, 192, cap_, { a: "middle", size: 12 });
  return f;
};
function selector(m: Mk): Fig {
  const f = m(236);
  for (let i = 0; i < 5; i++) for (const y of [46, 96, 146]) endOn(f, pt(140 + i * 46, y), "out", 5);
  f.polyline([pt(112, 24), pt(350, 24), pt(350, 168), pt(112, 168), pt(112, 24)], { colour: GREY, width: 1, dash: true });
  vec(f, pt(376, 150), pt(376, 60), 2.2).t(383, 106, "E");
  f.ray([pt(30, 120), pt(112, 120)]).l(pt(112, 120), pt(362, 120), { w: 2.2, arrow: 0.8 });
  const P: Pt[] = [];
  for (let k = 0; k <= 60; k++) P.push(pt(112 + k * 3.97, 120 - 84 * (k / 60) ** 2));
  f.curve(P, { w: 2, dash: true }).arrowHead(P[50], P[58], BLACK, 9);
  f.dot(pt(34, 120), 4).t(36, 108, "+ ion", { a: "middle", size: 12 }).t(272, 137, "v = v_C = E/B", { a: "middle" }).t(196, 72, "v < v_C", { a: "middle" });
  f.t(210, 196, "B out of the page (+z), E along +y", { a: "middle", size: 12 }).t(210, 214, "v < v_C: qE > qvB, so the ion bends towards E", { a: "middle", size: 12 });
  return f;
}
/** Negative charge moving along -x above a wire whose current is along -x: B at the particle is into the page, the magnetic force
 *  points away from the wire, so for constant velocity E points away from the wire too (the force -eE balances it). */
function wireParticle(m: Mk): Fig {
  const f = m(232);
  f.l(pt(24, 176), pt(396, 176), { w: 2.8 });
  cur(f, pt(320, 176), pt(-1, 0), "I", 0, -10);
  f.t(396, 196, "X", { a: "end" }).t(24, 196, "X′");
  const p = pt(210, 92);
  f.dim(pt(210, 172), pt(210, 104), "d", -10, 4);
  vec(f, p, pt(140, 92), 2.4).t(134, 97, "v", { a: "end" });
  vec(f, pt(250, 104), pt(250, 40), 2.4).t(258, 50, "E");
  endOn(f, pt(292, 92), "in", 8);
  f.t(306, 97, "B (into the page)", { size: 12 });
  ball(f, p, "−", 10);
  f.t(210, 224, "v and I along −X;  E points away from the wire", { a: "middle", size: 12 });
  return f;
}
const shunt = (o: { series?: boolean; g: string; lab: string; Ig: string }): Draw => (m) => {
  const f = m(170);
  if (o.series) {
    wire(f, pt(30, 70), pt(130, 70));
    meter(f, pt(144, 70), "G", 15);
    wire(f, pt(159, 70), pt(190, 70));
    res(f, pt(190, 70), pt(330, 70), "R", 0, -13);
    wire(f, pt(330, 70), pt(390, 70));
    f.t(144, 44, o.g, { a: "middle" });
    cur(f, pt(70, 70), pt(1, 0), o.Ig, 0, -9);
    f.dim(pt(30, 124), pt(390, 124), "V").dot(pt(30, 70), 3).dot(pt(390, 70), 3);
    f.polyline([pt(104, 26), pt(344, 26), pt(344, 96), pt(104, 96), pt(104, 26)], { colour: GREY, width: 1, dash: true }).t(224, 150, "voltmeter: high resistance R in series", { a: "middle", size: 12 });
    return f;
  }
  wire(f, pt(24, 60), pt(110, 60));
  meter(f, pt(210, 60), "A", 15);
  wire(f, pt(110, 60), pt(195, 60));
  wire(f, pt(225, 60), pt(396, 60));
  wire(f, pt(110, 60), pt(110, 118));
  res(f, pt(110, 118), pt(310, 118), "S", 0, -13);
  wire(f, pt(310, 118), pt(310, 60));
  f.dot(pt(110, 60)).dot(pt(310, 60)).t(210, 36, o.g, { a: "middle" });
  cur(f, pt(60, 60), pt(1, 0), "I", 0, -9);
  cur(f, pt(150, 60), pt(1, 0), o.Ig, 0, -9);
  cur(f, pt(140, 118), pt(1, 0), "I − I_g", 6, 20);
  f.t(210, 158, o.lab, { a: "middle", size: 12 });
  return f;
};
function galvanometer(m: Mk): Fig {
  const f = m(300);
  const c = pt(210, 168);
  f.path("M 40 104 L 132 104 A 100 100 0 0 0 132 232 L 40 232 Z", { colour: BLACK, width: 1.8, fill: SHADE });
  f.path("M 380 104 L 288 104 A 100 100 0 0 1 288 232 L 380 232 Z", { colour: BLACK, width: 1.8, fill: SHADE });
  f.t(74, 174, "N", { a: "middle", size: 20, bold: true }).t(346, 174, "S", { a: "middle", size: 20, bold: true });
  // Radial field: every line points to the axis, then away from it.
  for (const a of [-24, -8, 8, 24]) {
    f.l(polar(c, 92, 180 + a), polar(c, 40, 180 + a), { arrow: 0.6, w: 1.2 });
    f.l(polar(c, 40, a), polar(c, 92, a), { arrow: 0.6, w: 1.2 });
  }
  f.circle(c, 34, { fill: "#aeb5bf", stroke: BLACK, width: 1.8 });
  f.polyline([pt(166, 114), pt(254, 114), pt(254, 222), pt(166, 222), pt(166, 114)], { colour: BLACK, width: 2.6 });
  f.l(pt(210, 114), pt(210, 84), { w: 2 }).l(pt(210, 222), pt(210, 246), { w: 2 }).dot(pt(210, 84), 3.6);
  let d = "M 196 246";
  for (let k = 0; k < 4; k++) d += ` L ${n(k % 2 ? 196 : 224)} ${n(251 + k * 5)}`;
  f.path(d, { colour: BLACK, width: 1.5 });
  // Pointer and scale.
  const piv = pt(210, 84);
  f.path(`M ${n(polar(piv, 58, 150).x)} ${n(polar(piv, 58, 150).y)} A 58 58 0 0 1 ${n(polar(piv, 58, 30).x)} ${n(polar(piv, 58, 30).y)}`, { colour: BLACK, width: 1.6 });
  for (let a = 30; a <= 150; a += 15) f.l(polar(piv, 58, a), polar(piv, 65, a), { w: 1.1 });
  vec(f, piv, polar(piv, 54, 66), 1.8);
  f.t(276, 44, "Scale", { size: 12 }).t(146, 76, "Pointer", { a: "end", size: 12 }).l(pt(148, 74), pt(214, 70), { w: 1, arrow: "end" });
  f.t(274, 92, "Coil", { size: 12 }).l(pt(272, 92), pt(250, 112), { w: 1, arrow: "end" }).t(290, 262, "Soft-iron core", { size: 12 }).l(pt(288, 256), pt(228, 192), { w: 1, arrow: "end" });
  f.t(178, 262, "Spring (Sp)", { a: "end", size: 12 }).l(pt(180, 258), pt(196, 256), { w: 1, arrow: "end" }).t(120, 96, "Permanent magnet", { a: "end", size: 12 }).t(168, 98, "Pivot", { a: "end", size: 12 }).l(pt(170, 95), pt(205, 88), { w: 1, arrow: "end" });
  f.t(210, 292, "uniform radial magnetic field", { a: "middle", size: 12 });
  return f;
}

// ---------------------------------------------------------------- electromagnetic waves

/** A plane wave travelling to the right. The upright field is E; the other is drawn in the plane through the axis, towards the viewer
 *  where E is up, so that E x B points along the propagation direction. */
const emWave = (o: { p: string; e: string; b: string; bAway?: boolean; plain?: boolean }): Draw => (m) => {
  const f = m(250);
  const O = pt(64, 124);
  const L = 270;
  const A = 62;
  const slant = polar(pt(0, 0), 1, 222); // towards the viewer
  f.l(O, pt(O.x + L + 56, O.y), { w: 1.3, arrow: "end" }).t(O.x + L + 58, O.y + 18, o.p, { a: "middle" });
  f.l(O, pt(O.x, O.y - 96), { w: 1.3, arrow: "end" }).t(O.x + 8, O.y - 92, o.e);
  const k = 72;
  const ax = add(O, slant, o.bAway ? -k : k);
  f.l(O, ax, { w: 1.3, arrow: "end" }).t(ax.x + (o.bAway ? 8 : -4), ax.y + (o.bAway ? 0 : 14), o.b, { a: "middle" });
  const E: Pt[] = [];
  const B: Pt[] = [];
  const W0 = o.bAway ? 62 : 0; // the wave starts clear of the axis that points away
  const L1 = L - W0;
  const X = (i: number) => O.x + W0 + (i * L1) / 180;
  for (let i = 0; i <= 180; i++) {
    const x = X(i);
    const s = Math.sin((i * 3 * Math.PI) / 180);
    E.push(pt(x, O.y - A * s));
    B.push(add(pt(x, O.y), slant, 50 * s));
  }
  f.curve(E, { w: 2 }).curve(B, { w: 2, dash: true });
  for (let i = 10; i < 180; i += 20) {
    const x = X(i);
    const s = Math.sin((i * 3 * Math.PI) / 180);
    if (Math.abs(s) < 0.2) continue;
    f.l(pt(x, O.y), pt(x, O.y - A * s), { w: 1, arrow: "end" }).l(pt(x, O.y), add(pt(x, O.y), slant, 50 * s), { w: 1, arrow: "end", colour: GREY });
  }
  f.t(X(30) + 4, O.y - A - 7, "E", { a: "middle", bold: true }).t(X(30) - 44, O.y + 52, "B", { a: "middle", bold: true });
  f.t(O.x + L + 24, O.y + 44, "direction of", { a: "middle", size: 12 }).t(O.x + L + 24, O.y + 59, "propagation", { a: "middle", size: 12 });
  f.t(210, 240, "E and B: in phase, at right angles to each other and to the propagation", { a: "middle", size: 11 });
  return f;
};

const PAR = "paramagnetic: lines are drawn into the specimen";
const DIA = "diamagnetic: lines are pushed out of the specimen";
export const FIELDS: Record<string, Draw> = {
  "dipole-equipotentials": pair({ q: [1, -1], names: ["+q", "−q"], zero: "V = 0" }),
  "dipole-lines-equipotentials": pair({ q: [1, -1], names: ["+q", "−q"], lines: true, H: 270 }),
  "dipole-lines": pair({ q: [1, -1], names: ["+q", "−q"], onlyLines: true, H: 260 }),
  "like-positive-equipotentials": pair({ q: [1, 1], names: ["+q", "+q"], H: 262 }),
  "like-negative-equipotentials": pair({ q: [-1, -1], names: ["−q", "−q"], H: 262 }),
  "like-positive-lines-equipotentials": pair({ q: [1, 1], names: ["+q", "+q"], lines: true, neutral: true, H: 280 }),
  "lines-2q-q": unequalLines,
  "negative-charge-radial": radial({ inward: true, name: "−q", equi: true }),
  "sphere-lines": radial({ name: "+", sphere: 44 }),
  "ds-sphere": radial({ name: "", sphere: 72, ds: true }),
  "planes-uniform-z": planesZ([42, 42, 42, 42], "equal spacing"),
  "planes-increasing-z": planesZ([62, 46, 34, 26], "closer together", "as E increases"),
  "planes-increasing-minus-z": planesZ([26, 34, 46, 62], "closer together", "towards −z (E larger)"),
  "planes-x": planesX,
  "equipotentials-three": threeEquipotentials,
  "grid-field-lines": gridField,
  "conductor-in-field": slab({ kind: "conductor", label: "conductor: free charges collect on the two faces" }),
  "dielectric-in-field": dielectricP,
  "metal-between-plates": slab({ kind: "conductor", plates: true, label: "I: metal, no field lines inside" }),
  "dielectric-between-plates": slab({ kind: "dielectric", plates: true, label: "II: dielectric, fewer field lines inside" }),
  "capacitor-slab": capSlab,
  "gauss-wire": gaussWire,
  "gauss-sheet": pillbox({}),
  "gauss-sheet-12": pillbox({ faces: true }),
  "gauss-sheet-da": pillbox({ dA: "dA", two: "r", P: true }),
  "gauss-shell-out": shellGauss({ out: true, P: true }),
  "gauss-shell-in": shellGauss({ in: true }),
  "three-charges-line": threeCharges,
  "dipole-torque": dipoleTorque,
  "dipole-stable": orient(true),
  "dipole-unstable": orient(false),
  "dipole-equatorial": equatorial,
  "dipole-axis-point": dipoleAxisPoint,
  "dipole-general-point": dipoleGeneral,
  "square-forces": squareForces,
  "triangle-field": triangleField,
  "two-sheets": twoSheets,
  "hollow-shell": hollowShell,
  "caps-2-4-3": capsSeriesParallel,
  "caps-series": capsSeries,
  "caps-three-one": capsThreeOne,
  "loop-field-lines": loopLines,
  "bar-magnet-lines": barLines,
  "bar-magnets-repel": barsRepel,
  "para-specimen": specimens([["para", PAR]]),
  "dia-specimen": specimens([["dia", DIA]]),
  "domains-random": domains(false),
  "domains-aligned": domains(true),
  "magnet-torque": magnetTorque,
  "wires-ab-same": wires({ names: ["a", "b"], I: ["I_a", "I_b"], same: true, F: ["F_{ba}", "F_{ab}"], B: ["B_a", "B_b"] }),
  "wires-ab-opposite": wires({ names: ["a", "b"], I: ["I_a", "I_b"], same: false, L: true, F: ["F_{ba}", "F_{ab}"], B: ["B_a", "B_b"] }),
  "wires-big-ab-same": wires({ names: ["A", "B"], I: ["I_a", "I_b"], same: true, F: ["F_{BA}", "F_{AB}"] }),
  "wires-12-same": wires({ names: ["1", "2"], I: ["I_1", "I_2"], same: true, F: ["F_{21}", "F_{12}"], B: ["B_1", "B_2"] }),
  "wires-5-10": wiresMid,
  "loop-in-plane": loopInPlane,
  "loop-torque": loopTorque({ m: "m, n̂", F: ["F_1", "F_2"] }),
  "loop-torque-poles": loopTorque({ m: "m, n̂", F: ["F_1", "F_2"], poles: true }),
  "loop-torque-area": loopTorque({ m: "A, m", F: ["F", "−F"] }),
  "loop-clockwise": loopClockwise,
  "loop-axis-r": loopAxis({ R: "R", line: "r", comp: ["dB_x", "dB_⊥"] }),
  "loop-axis-small-r": loopAxis({ R: "r", line: "√(r^2 + x^2)", comp: ["dB cos θ", "dB sin θ"] }),
  "loop-centre-r": loopCentre("r"),
  "loop-centre-a": loopCentre("a"),
  amperian,
  "solenoid-axis": solenoidAxis,
  "helix-30": helix({ labels: "angle" }),
  "helix-components": helix({ labels: "comp" }),
  "helix-growing": helix({ labels: "eb" }),
  "electron-circle": electronCircle,
  "crossed-up": crossed(1, "Case 1: F_E > F_B, the path curves up"),
  "crossed-down": crossed(-1, "Case 2: F_E < F_B, the path curves down"),
  "crossed-straight": crossed(0, "Case 3: F_E = F_B, the path is straight"),
  "velocity-selector": selector,
  "wire-particle": wireParticle,
  "ammeter-shunt": shunt({ g: "0.8 Ω, I_g = 1 A", lab: "shunt S in parallel with the ammeter", Ig: "I_g" }),
  "galvanometer-series": shunt({ series: true, g: "16 Ω", lab: "", Ig: "4 mA" }),
  galvanometer,
  "em-wave-x": emWave({ p: "x", e: "y", b: "z" }),
  "em-wave-z": emWave({ p: "z", e: "x", b: "y" }),
  "em-wave-z-bx": emWave({ p: "Z", e: "Y", b: "X", bAway: true }),
};
