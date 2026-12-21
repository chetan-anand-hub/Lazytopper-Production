/** PHYS-SOLUTION-FIGURES-1 - circuits, rectifiers, energy bands, the p-n junction, phasors, machines and levels. Generator code. */
import { BLACK, Fig, GREY, SHADE, acSource, add, axes, cell, coil, cap, cur, diode, key, lerp, meter, plot, polar, pt, res, sub, tickX, unit, wire, type Pt } from "./draw";
import { n } from "../../kit/svgDoc";
import { diodeIV } from "./graphs";
import type { Draw, Mk } from "./ray";

const L = pt(-1, 0);
const R = pt(1, 0);
const D = pt(0, 1);

// ---------------------------------------------------------------- bridges and cells

interface Bridge {
  /** Resistors on AB, BC, AD, DC. */
  r: [string, string, string, string];
  i?: [string, string, string, string];
  key?: boolean;
  g?: string;
  ig?: string;
  E?: string;
  /** Resistance of the galvanometer. */
  gr?: string;
}
const bridge = (o: Bridge): Draw => (m) => {
  const f = m(272);
  const [A, B, C, Dd] = [pt(92, 112), pt(210, 26), pt(328, 112), pt(210, 198)];
  const arm = (a: Pt, b: Pt, lab: string, dx: number, dy: number) => res(f, a, b, lab, dx, dy, 40);
  arm(A, B, o.r[0], 22, 20);
  arm(B, C, o.r[1], -22, 20);
  arm(A, Dd, o.r[2], 22, -10);
  arm(Dd, C, o.r[3], o.gr ? 24 : -22, o.gr ? 24 : -10);
  if (o.i) {
    const c = (a: Pt, b: Pt, lab: string, dx: number, dy: number, t = 0.17) => cur(f, lerp(a, b, t), unit(sub(b, a)), lab, dx, dy);
    c(A, B, o.i[0], -13, -7);
    c(B, C, o.i[1], 15, -6, 0.83);
    c(A, Dd, o.i[2], -13, 18);
    c(Dd, C, o.i[3], 15, 17, 0.83);
  }
  wire(f, B, Dd);
  meter(f, pt(210, 112), o.g ?? "G", (o.g ?? "").length > 1 ? 16 : 13);
  cur(f, pt(210, 64), D, o.ig ?? "I_g", 16, 5);
  if (o.gr) f.t(216, 146, o.gr, { size: 12 });
  const y = 246;
  wire(f, A, pt(34, 112), pt(34, y));
  wire(f, C, pt(386, 112), pt(386, y));
  if (o.key) {
    cell(f, pt(34, y), pt(210, y), o.E ?? "", { dy: 20 });
    key(f, pt(210, y), pt(386, y));
  } else cell(f, pt(34, y), pt(386, y), o.E ?? "", { dy: 20 });
  cur(f, pt(62, 112), R, "I", 0, -9);
  for (const [p, l, dx, dy] of [[A, "A", -3, 18], [B, "B", 0, -8], [C, "C", 4, 18], [Dd, "D", 0, 17]] as const) f.dot(p).t(p.x + dx, p.y + dy, l, { a: "middle" });
  return f;
};
/** Two cells with internal resistances in parallel between two terminals; positive terminals together on the left. */
const cellsParallel = (o: { e: string; ends: [string, string]; v?: boolean; reverse?: boolean }): Draw => (m) => {
  const f = m(204);
  const [x0, x1] = [92, 328];
  [44, 124].forEach((y, k) => {
    cell(f, pt(x0, y), pt(206, y), `${o.e}_${k + 1}`, { signs: true });
    res(f, pt(206, y), pt(x1, y), `r_${k + 1}`);
    cur(f, pt(112, y), L, `I_${k + 1}`, 0, -9);
  });
  wire(f, pt(x0, 44), pt(x0, 124));
  wire(f, pt(x1, 44), pt(x1, 124));
  wire(f, pt(36, 84), pt(x0, 84));
  wire(f, pt(x1, 84), pt(384, 84));
  f.dot(pt(x0, 84)).dot(pt(x1, 84)).dot(pt(36, 84)).dot(pt(384, 84));
  cur(f, pt(62, 84), L, "I", 0, -9);
  cur(f, pt(358, 84), L, "I", 0, -9);
  f.t(x0 + 8, 89, o.ends[0]).t(x1 - 8, 89, o.ends[1], { a: "end" });
  if (o.v !== false) {
    f.dim(pt(36, 172), pt(384, 172), "V");
    f.l(pt(36, 90), pt(36, 176), { w: 0.7, dash: true, colour: GREY }).l(pt(384, 90), pt(384, 176), { w: 0.7, dash: true, colour: GREY });
  }
  f.t(210, 197, "I = I_1 + I_2", { a: "middle" });
  return f;
};
function cellsSeries(m: Mk): Fig {
  const f = m(120);
  const y = 60;
  wire(f, pt(24, y), pt(40, y));
  cell(f, pt(40, y), pt(130, y), "ε_1", { signs: true });
  res(f, pt(130, y), pt(208, y), "r_1");
  cell(f, pt(208, y), pt(298, y), "ε_2", { signs: true });
  res(f, pt(298, y), pt(376, y), "r_2");
  wire(f, pt(376, y), pt(396, y));
  for (const [x, l] of [[24, "A"], [208, "B"], [396, "C"]] as const) f.dot(pt(x, y), 3).t(x, y + 20, l, { a: "middle" });
  cur(f, pt(142, y), L, "", 0, 0);
  cur(f, pt(310, y), L, "", 0, 0);
  f.t(142, y + 20, "I", { a: "middle" }).t(310, y + 20, "I", { a: "middle" });
  return f;
}
function cellRheostat(m: Mk): Fig {
  const f = m(190);
  const [x0, x1, y0, y1] = [96, 324, 48, 142];
  cell(f, pt(x0, y0), pt(210, y0), "E", { signs: true });
  res(f, pt(210, y0), pt(x1, y0), "r");
  wire(f, pt(x0, y0), pt(x0, y1));
  wire(f, pt(x1, y0), pt(x1, y1));
  res(f, pt(x0, y1), pt(x1, y1), "R", 0, 30, 54);
  f.l(pt(184, y1 + 18), pt(236, y1 - 18), { w: 1.3, arrow: "end" });
  cur(f, pt(x0, 96), D, "I", -12, 5);
  f.polyline([pt(118, 26), pt(302, 26), pt(302, 72), pt(118, 72), pt(118, 26)], { colour: GREY, width: 1, dash: true });
  f.t(210, 18, "cell", { a: "middle", size: 12 }).t(210, 188, "", {});
  return f;
}
function charging(m: Mk): Fig {
  const f = m(200);
  const [x0, x1, y0, y1] = [70, 350, 50, 150];
  // The + of the 120 V supply goes through the resistor to the + of the battery.
  cell(f, pt(x0, y1), pt(210, y1), "", { cells: 2, signs: true });
  wire(f, pt(210, y1), pt(x1, y1));
  f.t(140, y1 + 32, "120 V d.c. supply", { a: "middle" });
  wire(f, pt(x0, y1), pt(x0, y0));
  res(f, pt(x0, y0), pt(180, y0), "15.5 Ω");
  cell(f, pt(180, y0), pt(270, y0), "8 V", { signs: true });
  res(f, pt(270, y0), pt(x1, y0), "0.5 Ω");
  wire(f, pt(x1, y0), pt(x1, y1));
  cur(f, pt(x0, 100), pt(0, -1), "I", -12, 5);
  f.polyline([pt(186, 24), pt(342, 24), pt(342, 78), pt(186, 78), pt(186, 24)], { colour: GREY, width: 1, dash: true }).t(264, 94, "storage battery", { a: "middle", size: 12 });
  return f;
}

// ---------------------------------------------------------------- energy bands

/** Hydrogen levels spread out so that every series can be read (marked "not to scale"). */
const SPREAD: Record<string, number> = { "1": 236, "2": 134, "3": 84, "4": 50, "5": 24, Infinity: 0 };

interface Band {
  x: number;
  w: number;
  kind: "n" | "p" | "pure" | "metal" | "insulator" | "filled";
  cap?: string;
  gap?: string;
  /** Names of the level gaps. */
  lev?: string;
  plainLevels?: boolean;
}
function band(f: Fig, b: Band, y0 = 40): void {
  const { x, w } = b;
  const [ct, cb] = [y0, y0 + 34]; // conduction band: top, lower edge E_C
  const gap = b.kind === "metal" ? -14 : b.kind === "insulator" ? 112 : 66;
  const vt = cb + gap;
  const vb = vt + 38;
  const lab = x + w + 6;
  f.shape([pt(x, vt), pt(x + w, vt), pt(x + w, vb), pt(x, vb)], "#c9ced6");
  if (b.kind === "metal") f.shape([pt(x, ct), pt(x + w, ct), pt(x + w, cb), pt(x, cb)], SHADE);
  f.l(pt(x, cb), pt(x + w, cb), { w: 2 }).l(pt(x, vt), pt(x + w, vt), { w: 2 }).l(pt(x, ct), pt(x + w, ct), { w: 0.8, colour: GREY }).l(pt(x, vb), pt(x + w, vb), { w: 0.8, colour: GREY });
  f.t(lab, cb + (b.kind === "metal" ? 12 : 3), "E_C").t(lab, vt + (b.kind === "metal" ? -4 : 6), "E_V");
  const small = { a: "middle" as const, size: 11 };
  const cx = x + w / 2;
  if (b.kind === "metal") f.t(cx, ct + 13, "Conduction band", small).t(cx, vb - 6, "Valence band", small);
  else {
    const el = b.kind === "n" ? 6 : b.kind === "p" ? 1 : 0;
    for (let k = 0; k < el; k++) f.dot(pt(x + ((k + 0.5) * w) / Math.max(el, 1), cb - 6), 2.8);
    const ho = b.kind === "p" ? 6 : b.kind === "n" ? 1 : 0;
    for (let k = 0; k < ho; k++) f.circle(pt(x + ((k + 0.5) * w) / Math.max(ho, 1), vt + 7), 2.8, { fill: "#ffffff", stroke: BLACK, width: 1.1 });
    f.t(cx, ct + 14, "Conduction band", small).t(cx, vb - 8, "Valence band", small);
    const gx = x + 16;
    f.l(pt(gx, cb + 1), pt(gx, vt - 1), { w: 1, arrow: "both" }).t(gx + 7, (cb + vt) / 2 + 5, b.gap ?? "E_g", { size: 12 });
    if (b.kind === "n" || b.kind === "p") {
      const y = b.kind === "n" ? cb + 12 : vt - 12;
      for (let k = 0; k < 6; k++) f.l(pt(x + 34 + k * ((w - 34) / 6) + 2, y), pt(x + 34 + (k + 1) * ((w - 34) / 6) - 3, y), { w: 2 });
      f.t(lab, y + (b.kind === "n" ? 9 : -1), b.kind === "n" ? "E_D" : "E_A");
      if (b.lev) f.t(cx + 12, b.kind === "n" ? y + 17 : y - 8, b.lev, small);
    }
  }
  if (b.cap) f.t(cx, vb + 20, b.cap, { a: "middle", size: 12 });
}
const bands = (list: Omit<Band, "x" | "w">[], H = 226): Draw => (m) => {
  const f = m(H);
  const k = list.length;
  const w = k === 1 ? 170 : k === 2 ? 132 : 92;
  f.l(pt(22, H - 26), pt(22, 22), { w: 1.2, arrow: "end" }).t(8, 14, "Electron energy", { size: 12 });
  list.forEach((b, i) => band(f, { ...b, w, x: k === 1 ? 110 : k === 2 ? 44 + i * 192 : 34 + i * 130 }));
  return f;
};
const N_EV = "≈ 0.01 eV";
const P_EV = "≈ 0.01–0.05 eV";

// ---------------------------------------------------------------- diodes

const biasPanel = (f: Fig, y: number, fwd: boolean, o: { key?: boolean; rheostat?: boolean; cap?: string; v?: boolean }): void => {
  // Upper wire: the p-n diode with the voltmeter across it; lower wire: meter, key, variable battery.
  const [x0, x1] = [70, 350];
  const [a, b] = [pt(150, y + 52), pt(262, y + 52)];
  wire(f, pt(x0, y + 52), a);
  wire(f, b, pt(x1, y + 52));
  if (fwd) diode(f, a, b);
  else diode(f, a, b);
  f.t(a.x + 30, y + 71, "p", { a: "middle" }).t(b.x - 30, y + 71, "n", { a: "middle" });
  if (o.v !== false) {
    wire(f, pt(128, y + 52), pt(128, y + 16), pt(284, y + 16), pt(284, y + 52));
    f.dot(pt(128, y + 52), 2.2).dot(pt(284, y + 52), 2.2);
    meter(f, pt(206, y + 16), "V");
  }
  wire(f, pt(x0, y + 52), pt(x0, y + 122));
  wire(f, pt(x1, y + 52), pt(x1, y + 122));
  meter(f, pt(x1, y + 88), fwd ? "mA" : "μA", 14);
  // Forward: the positive (long) plate faces the p side.
  const [c0, c1] = [pt(x0, y + 122), pt(o.key === false ? x1 : 220, y + 122)];
  if (fwd) cell(f, c0, c1, "", { cells: 2, signs: true, variable: true });
  else cell(f, c1, c0, "", { cells: 2, signs: false, variable: true });
  const cm = (c0.x + c1.x) / 2;
  if (!fwd) f.t(cm - 22, y + 118, "−", { a: "middle" }).t(cm + 24, y + 118, "+", { a: "middle" });
  if (o.key !== false) key(f, pt(220, y + 122), pt(x1, y + 122));
  cur(f, pt(x0, y + 88), fwd ? pt(0, -1) : D, "", 0, 0);
  if (o.cap) f.t(210, y + 164, o.cap, { a: "middle", size: 12 });
};
const bias = (list: boolean[], o: { key?: boolean } = {}): Draw => (m) => {
  const f = m(list.length * 180);
  list.forEach((fwd, i) => biasPanel(f, i * 180 + 4, fwd, { ...o, cap: `${list.length > 1 ? (i ? "(b) " : "(a) ") : ""}${fwd ? "forward bias" : "reverse bias"}` }));
  return f;
};
/** Battery, resistor and meter only. */
const biasSimple = (list: boolean[]): Draw => (m) => {
  const f = m(list.length * 152);
  list.forEach((fwd, i) => {
    const y = i * 152 + 24;
    const [x0, x1] = [80, 340];
    wire(f, pt(x0, y), pt(120, y));
    diode(f, pt(120, y), pt(210, y));
    f.t(150, y + 22, "p", { a: "middle" }).t(182, y + 22, "n", { a: "middle" });
    res(f, pt(210, y), pt(x1, y), "R", 0, 22);
    wire(f, pt(x0, y), pt(x0, y + 84));
    wire(f, pt(x1, y), pt(x1, y + 84));
    meter(f, pt(x1, y + 44), fwd ? "mA" : "μA", 14);
    if (fwd) cell(f, pt(x0, y + 84), pt(x1, y + 84), "", { cells: 2, signs: true });
    else {
      cell(f, pt(x1, y + 84), pt(x0, y + 84), "", { cells: 2 });
      f.t(188, y + 80, "−", { a: "middle" }).t(234, y + 80, "+", { a: "middle" });
    }
    cur(f, pt(x0, y + 44), fwd ? pt(0, -1) : D);
    f.t(210, y + 114, fwd ? "Forward bias: p to +, n to −" : "Reverse bias: p to −, n to +", { a: "middle", size: 12 });
  });
  return f;
};

/** Transformer drawn as two facing coils with core lines; returns the secondary's terminals and centre tap. */
function transformerSymbol(f: Fig, x: number, y: number, h: number, tap: boolean): { a: Pt; b: Pt; c: Pt } {
  const vcoil = (cx: number, y0: number, y1: number, right: boolean) => {
    const k = Math.round((y1 - y0) / 11);
    const r = (y1 - y0) / k / 2;
    let d = `M ${n(cx)} ${n(y0)}`;
    for (let i = 1; i <= k; i++) d += ` A ${n(r)} ${n(r)} 0 0 ${right ? 1 : 0} ${n(cx)} ${n(y0 + i * 2 * r)}`;
    f.path(d, { colour: BLACK, width: 1.5 });
  };
  vcoil(x - 14, y + 14, y + h - 14, true);
  vcoil(x + 14, y, y + h, false);
  f.l(pt(x - 3, y), pt(x - 3, y + h), { w: 1.5 }).l(pt(x + 3, y), pt(x + 3, y + h), { w: 1.5 });
  const xs = x - 74;
  wire(f, pt(x - 14, y + 14), pt(xs, y + 14), pt(xs, y + h - 14), pt(x - 14, y + h - 14));
  acSource(f, pt(xs, y + h / 2));
  const c = pt(x + 14, y + h / 2);
  if (tap) f.dot(c, 2.4);
  return { a: pt(x + 14, y), b: pt(x + 14, y + h), c };
}
interface Rect {
  names?: { a: string; b: string; x?: string; tap?: string };
  waves?: "one" | "two" | "in-out";
}
/** One sinusoid row: fn sampled over 2 cycles. */
function trace2(f: Fig, x: number, y: number, w: number, amp: number, fn: (p: number) => number, label: string): void {
  f.l(pt(x, y), pt(x + w + 12, y), { w: 1.1, arrow: "end" }).l(pt(x, y + amp + 4), pt(x, y - amp - 8), { w: 1.1, arrow: "end" });
  const P: Pt[] = [];
  for (let k = 0; k <= 200; k++) P.push(pt(x + (k * w) / 200, y - amp * fn((k * 4 * Math.PI) / 200)));
  f.curve(P);
  f.t(x + w + 14, y + 15, "t", { a: "middle", size: 12 }).t(x - 8, y + 4, label, { a: "end", size: 12 });
}
const fullWave = (o: Rect = {}): Draw => (m) => {
  const extra = o.waves === "two" ? 228 : o.waves ? 158 : 0;
  const f = m(214 + extra);
  const nm = o.names ?? { a: "A", b: "B" };
  const { a, b, c } = transformerSymbol(f, 118, 34, 132, true);
  const X = pt(292, a.y);
  wire(f, a, pt(160, a.y));
  diode(f, pt(160, a.y), pt(262, a.y), "D_1");
  wire(f, pt(262, a.y), X);
  wire(f, b, pt(160, b.y));
  diode(f, pt(160, b.y), pt(262, b.y), "D_2", 0, 24);
  wire(f, pt(262, b.y), pt(X.x, b.y), X, pt(362, a.y));
  f.dot(X, 2.4);
  // Load between the cathodes and the centre tap; the centre-tap wire passes over the D2 wire without joining it.
  res(f, pt(362, a.y), pt(362, 142), "R_L", 20, 5);
  const yt = 142;
  wire(f, c, pt(198, c.y), pt(198, yt), pt(X.x - 6, yt));
  f.path(`M ${n(X.x - 6)} ${n(yt)} A 6 6 0 0 1 ${n(X.x + 6)} ${n(yt)}`, { colour: BLACK, width: 1.5 });
  wire(f, pt(X.x + 6, yt), pt(362, yt));
  cur(f, pt(328, a.y), R);
  cur(f, pt(328, yt), L);
  f.t(a.x + 6, a.y - 8, nm.a, { a: "middle" }).t(b.x + 6, b.y + 17, nm.b, { a: "middle" });
  f.t(c.x + 8, c.y - 7, nm.tap ?? "centre tap", { size: 12 });
  if (nm.x) f.t(X.x, X.y - 8, nm.x, { a: "middle" });
  f.t(20, 24, "ac input", { size: 12 }).t(118, 198, "centre-tap transformer", { a: "middle", size: 12 }).t(400, 156, "output", { a: "end", size: 12 }).t(400, 170, "across R_L", { a: "end", size: 12 });
  if (o.waves === "two") {
    trace2(f, 96, 244, 270, 20, Math.sin, `at ${nm.a}`);
    trace2(f, 96, 312, 270, 20, (p) => -Math.sin(p), `at ${nm.b}`);
    trace2(f, 96, 396, 270, 24, (p) => Math.abs(Math.sin(p)), "output");
    for (let k = 0; k < 4; k++) f.t(96 + 270 * (k / 4 + 0.125), 414, k % 2 ? "D_2" : "D_1", { a: "middle", size: 11 });
  } else if (o.waves) {
    trace2(f, 96, 244, 270, 20, Math.sin, "input");
    trace2(f, 96, 326, 270, 24, (p) => Math.abs(Math.sin(p)), "output");
    for (let k = 0; k < 4; k++) f.t(96 + 270 * (k / 4 + 0.125), 344, k % 2 ? "D_2" : "D_1", { a: "middle", size: 11 });
  }
  return f;
};
const waveRow = (rows: [(p: number) => number, string][]): Draw => (m) => {
  const f = m(rows.length * 78 + 12);
  rows.forEach(([fn, lab], i) => trace2(f, 96, 46 + i * 78, 270, 26, fn, lab));
  return f;
};
function halfWave(m: Mk): Fig {
  const f = m(360);
  const { a, b } = transformerSymbol(f, 130, 30, 120, false);
  diode(f, a, pt(340, a.y), "D");
  res(f, pt(340, a.y), pt(340, b.y), "R_L", 20, 5);
  wire(f, b, pt(340, b.y));
  cur(f, pt(312, a.y), R);
  f.dot(a, 2.4).dot(b, 2.4).t(a.x + 8, a.y - 8, "A", { a: "middle" }).t(b.x + 8, b.y + 17, "B", { a: "middle" });
  f.t(20, 24, "ac input", { size: 12 }).t(404, 126, "output", { a: "end", size: 12 }).t(130, 182, "transformer", { a: "middle", size: 12 });
  trace2(f, 96, 226, 270, 20, Math.sin, "input");
  trace2(f, 96, 318, 270, 24, (p) => Math.max(0, Math.sin(p)), "output");
  return f;
}
/** Voltage-time graph made of pulses. */
const pulses = (o: { hi: string; lo?: string; sq: boolean; ticks?: [number, string][]; y?: string; peak?: [number, number]; clip?: boolean; neg?: boolean }): Draw => (m) => {
  const f = m(214);
  const v = axes(f, { x: 66, y: 34, w: 292, h: o.neg ? 150 : 128 }, { X: [0, 4.4], Y: o.neg ? [-1.15, 1.15] : [0, 1.15], x: "t", y: o.y ?? "Voltage" });
  const P: Pt[] = [];
  if (o.sq) for (let k = 0; k < 4; k++) P.push(v(k, k % 2 ? 0 : 1), v(k + 1, k % 2 ? 0 : 1));
  else
    for (let k = 0; k <= 400; k++) {
      const x = k / 100;
      P.push(v(x, Math.max(0, Math.sin(Math.PI * x))));
    }
  f.curve(P, { w: 2.2 });
  f.dash(v(0, 1), v(o.sq ? 0.02 : 2.5, 1)).t(v(0, 1).x - 6, v(0, 1).y + 4, o.hi, { a: "end" });
  if (o.lo) f.t(v(0, 0).x - 6, v(0, 0).y - 1, o.lo, { a: "end" });
  for (const [x, l] of o.ticks ?? []) tickX(f, v, x, l);
  return f;
};
function shiftedTap(m: Mk): Fig {
  const f = m(200);
  const v = axes(f, { x: 58, y: 36, w: 300, h: 116 }, { X: [0, 4.4], Y: [0, 1.15], x: "t", y: "Output voltage" });
  plot(f, v, (x) => (Math.floor(x) % 2 ? 1 : 0.55) * Math.abs(Math.sin(Math.PI * x)), 0, 4, { n: 400 });
  for (const k of [0, 1, 2, 3]) f.t(v(k + 0.5, 0).x, v(0, 0).y + 16, k % 2 ? "due to D_2" : "due to D_1", { a: "middle", size: 12 });
  return f;
}
function filterOut(m: Mk): Fig {
  const f = m(200);
  const v = axes(f, { x: 58, y: 36, w: 300, h: 116 }, { X: [0, 4.4], Y: [0, 1.15], x: "t", y: "Output of Y" });
  plot(f, v, (x) => Math.abs(Math.sin(Math.PI * x)), 0, 4, { n: 400, dash: true, w: 1.1, colour: GREY });
  // Capacitor filter: follow the rising pulse near its peak, then discharge slowly to the next one.
  let q = 0;
  const P: Pt[] = [];
  for (let k = 0; k <= 800; k++) {
    const x = k / 200;
    q = Math.max(Math.abs(Math.sin(Math.PI * x)), q * Math.exp(-0.16 / 200));
    P.push(v(x, q));
  }
  f.curve(P, { w: 2.2 });
  return f;
}
function clipped(m: Mk): Fig {
  const f = m(240);
  const v = axes(f, { x: 66, y: 34, w: 292, h: 172 }, { X: [0, 4 * Math.PI * 1.08], Y: [-22, 22], x: "t", y: "Output voltage (V)" });
  plot(f, v, (p) => 20 * Math.sin(p), 0, 4 * Math.PI, { n: 400, dash: true, w: 1.1, colour: GREY });
  plot(f, v, (p) => Math.min(5, 20 * Math.sin(p)), 0, 4 * Math.PI, { n: 800, w: 2.2 });
  f.t(v(0, 5).x - 6, v(0, 5).y + 4, "+5", { a: "end" }).t(v(0, -20).x - 6, v(0, -20).y + 4, "−20", { a: "end" }).t(v(0, 20).x - 6, v(0, 20).y + 4, "20", { a: "end" });
  f.dash(v(0, -20), v(1.5 * Math.PI, -20));
  f.t(v(1.9, 0).x + 12, v(0, 17).y, "input 20 sin ωt (dashed)", { size: 12 });
  return f;
}
function ltHalfWave(m: Mk): Fig {
  const f = m(216);
  const v = axes(f, { x: 66, y: 50, w: 292, h: 112 }, { X: [0, 44], Y: [0, 6.6], x: "Time (ms)", y: "Output voltage (V)", low: true });
  // Output = 6.0 sin(omega t) - 0.70 V while that is positive.
  plot(f, v, (t) => Math.max(0, 6 * Math.sin((Math.PI * t) / 10) - 0.7), 0, 40, { n: 800, w: 2.2 });
  for (const t of [10, 20, 30, 40]) tickX(f, v, t, String(t));
  f.dash(v(0, 5.3), v(25, 5.3)).t(v(0, 5.3).x - 6, v(0, 5.3).y + 4, "5.3", { a: "end" });
  f.dim(v(5, 6.1), v(25, 6.1), "period 20 ms", 122, 4);
  return f;
}
function junction(m: Mk): Fig {
  const f = m(236);
  const [x0, x1, y0, y1] = [40, 380, 62, 152];
  const [a, b] = [166, 254];
  f.shape([pt(a, y0), pt(b, y0), pt(b, y1), pt(a, y1)], SHADE);
  f.polyline([pt(x0, y0), pt(x1, y0), pt(x1, y1), pt(x0, y1), pt(x0, y0)], { colour: BLACK, width: 1.8 });
  f.l(pt(210, y0), pt(210, y1), { w: 1.2 }).l(pt(a, y0), pt(a, y1), { w: 1, dash: true }).l(pt(b, y0), pt(b, y1), { w: 1, dash: true });
  for (const y of [77, 97, 117, 137]) {
    for (const x of [178, 198]) f.circle(pt(x, y), 6.5, { fill: "#ffffff", stroke: BLACK, width: 1.1 }).t(x, y + 4, "−", { a: "middle", size: 12 });
    for (const x of [222, 242]) f.circle(pt(x, y), 6.5, { fill: "#ffffff", stroke: BLACK, width: 1.1 }).t(x, y + 4, "+", { a: "middle", size: 12 });
    for (const x of [62, 96, 130]) f.circle(pt(x, y), 3, { fill: "#ffffff", stroke: BLACK, width: 1.1 });
    for (const x of [290, 324, 358]) f.dot(pt(x, y), 3);
  }
  f.t(96, 50, "p-region (holes)", { a: "middle", size: 12 }).t(324, 50, "n-region (electrons)", { a: "middle", size: 12 }).t(210, 50, "Depletion region", { a: "middle", size: 12 });
  f.l(pt(248, 170), pt(172, 170), { arrow: "end", w: 1.8 }).t(210, 188, "field E, from n to p", { a: "middle", size: 12 });
  f.t(30, 184, "fixed negative ions", { size: 12 }).l(pt(136, 176), pt(172, 144), { w: 1, arrow: "end" });
  f.t(390, 184, "fixed positive ions", { size: 12, a: "end" }).l(pt(284, 176), pt(248, 144), { w: 1, arrow: "end" });
  f.circle(pt(120, 214), 3, { fill: "#ffffff", stroke: BLACK, width: 1.1 }).t(128, 218, "hole", { size: 12 }).dot(pt(200, 214), 3).t(208, 218, "electron", { size: 12 });
  return f;
}
function junctionCurrents(m: Mk): Fig {
  const f = junction(m);
  f.l(pt(136, 22), pt(284, 22), { arrow: "end", w: 1.5 }).t(210, 15, "diffusion of holes (diffusion current)", { a: "middle", size: 11 });
  f.l(pt(284, 33), pt(136, 33), { arrow: "end", w: 1.5 });
  f.t(292, 37, "drift current", { size: 11 });
  return f;
}
function equivalentRP(m: Mk, vi: string, ab: boolean): Fig {
  const f = m(230);
  const [top, bot] = [36, 190];
  wire(f, pt(70, 98), pt(70, top), pt(330, top));
  wire(f, pt(70, 128), pt(70, bot), pt(330, bot));
  f.circle(pt(70, 113), 15, { fill: "#ffffff", stroke: BLACK, width: 1.5 }).t(70, 118, vi, { a: "middle", size: 12 });
  f.t(56, 92, "+", { a: "middle" }).t(56, 144, "−", { a: "middle" });
  res(f, pt(200, top), pt(200, 113), "1 kΩ", -30, 5);
  res(f, pt(200, 113), pt(200, bot), "2 kΩ", -30, 5);
  res(f, pt(330, top), pt(330, bot), "3 kΩ", 32, 5);
  cur(f, pt(130, top), R);
  cur(f, pt(200, 52), D);
  cur(f, pt(330, 72), D);
  for (const p of [pt(200, top), pt(200, bot), pt(200, 113)]) f.dot(p);
  f.t(212, 118, "P").t(200, top - 9, "R", { a: "middle" });
  if (ab) {
    f.dot(pt(70, top)).dot(pt(70, bot)).t(62, top - 6, "A", { a: "middle" }).t(62, bot + 16, "B", { a: "middle" });
    f.t(130, top - 12, "D_2 conducts", { a: "middle", size: 12 });
  } else f.t(200, bot + 18, "S", { a: "middle" });
  f.t(300, 222, ab ? "D_1 does not conduct" : "D_1: open circuit, D_2: zero resistance", { a: "middle", size: 12 });
  return f;
}
function diodeReverse3V(m: Mk): Fig {
  const f = m(190);
  const [x0, x1, y0, y1] = [90, 330, 44, 140];
  // n side (bar) towards the positive terminal.
  diode(f, pt(x1 - 110, y0), pt(x0, y0));
  f.t(140, y0 - 14, "n", { a: "middle" }).t(172, y0 - 14, "p", { a: "middle" });
  res(f, pt(x1 - 110, y0), pt(x1, y0), "30 Ω");
  wire(f, pt(x0, y0), pt(x0, y1));
  wire(f, pt(x1, y0), pt(x1, y1));
  cell(f, pt(x0, y1), pt(x1, y1), "3 V", { cells: 2, signs: true, dy: 32 });
  cur(f, pt(x1, 92), D, "10 μA", 28, 5);
  return f;
}

// ---------------------------------------------------------------- phasors

interface Ph {
  vl: number;
  vc: number;
  vr: number;
  names: { V: string; VR: string; VL: string; VC: string; diff?: string; I: string };
  angle?: string;
}
const phasor = (o: Ph): Draw => (m) => {
  const net = o.vl - o.vc;
  const O = pt(120, 34 + Math.max(o.vl, 20));
  const f = m(O.y + Math.max(o.vc, 10) + 28);
  const X = pt(O.x + o.vr, O.y);
  const T = pt(X.x, O.y - net);
  f.l(O, pt(O.x + 250, O.y), { w: 1.2, arrow: "end" }).t(O.x + 256, O.y + 5, o.names.I);
  f.l(O, X, { w: 2.6, arrow: "end" }).t(O.x + o.vr * 0.62, O.y + (net > 0 ? 18 : -9), o.names.VR, { a: "middle" });
  if (o.vl) f.l(O, pt(O.x, O.y - o.vl), { w: 2.2, arrow: "end" }).t(O.x - 9, O.y - o.vl + 6, o.names.VL, { a: "end" });
  if (o.vc) f.l(O, pt(O.x, O.y + o.vc), { w: 2.2, arrow: "end" }).t(O.x - 9, O.y + o.vc + 2, o.names.VC, { a: "end" });
  if (o.names.diff) {
    f.l(pt(O.x - 0.01, O.y), pt(O.x, O.y - net), { w: 3.6 }).t(O.x - 9, O.y - net * 0.55 + 4, o.names.diff, { a: "end" });
    f.dash(pt(O.x, O.y - net), T);
  } else if (!o.vl || !o.vc) f.dash(pt(O.x, O.y - net), T);
  f.dash(X, T);
  f.l(O, T, { w: 2.6, arrow: "end" }).t(T.x + 9, T.y + (net > 0 ? 0 : 10), o.names.V);
  const a = (Math.atan2(net, o.vr) * 180) / Math.PI;
  f.arc(O, 40, Math.min(0, a), Math.max(0, a), o.angle ? "" : "φ", 10);
  if (o.angle) f.t(O.x + 47, O.y + (net > 0 ? -10 : 22), o.angle);
  f.t(O.x - 8, O.y + (o.vc ? 14 : 16), "O", { a: "end" });
  return f;
};
const std = { V: "V", VR: "V_R", VL: "V_L", VC: "V_C", I: "I" };
const LCR: Ph = { vl: 168, vc: 66, vr: 150, names: { ...std, diff: "V_L − V_C" } };
/** Two phasors: the second at angle a from the first (on the reference axis). */
const twoPhasors = (ref: string, other: string, a: number, lab: string, equal = 130): Draw => (m) => {
  const f = m(200);
  const O = pt(120, 166);
  f.l(O, pt(O.x + equal, O.y), { w: 2.6, arrow: "end" }).t(O.x + equal + 10, O.y + 5, ref);
  const p = polar(O, equal, a);
  f.l(O, p, { w: 2.6, arrow: "end" }).t(p.x + 10, p.y + 4, other);
  if (a === 90) f.square(O, R, pt(0, -1), 12).t(O.x + 18, O.y - 18, lab);
  else f.arc(O, 38, 0, a, lab, 15);
  f.t(O.x - 8, O.y + 14, "O", { a: "end" });
  return f;
};
function lcrCircuitPhasor(m: Mk, v: string, names: Ph["names"]): Fig {
  const f = phasor({ ...LCR, names })((h, w) => m(h + 156, w));
  const y = f.h - 122;
  coil(f, pt(70, y), pt(160, y), "L");
  cap(f, pt(160, y), pt(250, y), "C");
  res(f, pt(250, y), pt(350, y), "R");
  wire(f, pt(70, y), pt(70, y + 76), pt(197, y + 76));
  wire(f, pt(350, y), pt(350, y + 76), pt(223, y + 76));
  acSource(f, pt(210, y + 76));
  cur(f, pt(350, y + 40), D, names.I, 13, 5);
  f.t(210, y + 112, v, { a: "middle" });
  return f;
}

// ---------------------------------------------------------------- transformer, generator, solenoids

const transformer = (o: { np: number; ns: number; P: string; S: string; vin: string; vout: string; core?: string; flux?: boolean }): Draw => (m) => {
  const f = m(236);
  const [x0, x1, y0, y1, t] = [130, 290, 34, 190, 28];
  f.shape([pt(x0, y0), pt(x1, y0), pt(x1, y1), pt(x0, y1)], SHADE, BLACK);
  f.shape([pt(x0 + t, y0 + t), pt(x1 - t, y0 + t), pt(x1 - t, y1 - t), pt(x0 + t, y1 - t)], "#ffffff", BLACK);
  for (const k of [7, 14, 21]) f.polyline([pt(x0 + k, y0 + k), pt(x1 - k, y0 + k), pt(x1 - k, y1 - k), pt(x0 + k, y1 - k), pt(x0 + k, y0 + k)], { colour: "#a8afb9", width: 0.6 });
  // A winding: slanted turns over the front of the limb, ends led out on the outer side.
  const wind = (xl: number, turns: number, out: 1 | -1, xe: number) => {
    const pitch = 9;
    const s = 112 - (turns * pitch) / 2;
    for (let k = 0; k < turns; k++) f.l(pt(xl - 4, s + k * pitch + (out < 0 ? 0 : 5)), pt(xl + t + 4, s + k * pitch + (out < 0 ? 5 : 0)), { w: 2 });
    const xo = out < 0 ? xl - 4 : xl + t + 4;
    wire(f, pt(xo, s), pt(xe, s));
    wire(f, pt(xo, s + (turns - 1) * pitch), pt(xe, s + (turns - 1) * pitch));
    return [s, s + (turns - 1) * pitch];
  };
  const [p0, p1] = wind(x0, o.np, -1, 62);
  const [s0, s1] = wind(x1 - t, o.ns, 1, 358);
  const mid = (p0 + p1) / 2;
  wire(f, pt(62, p0), pt(62, mid - 13));
  wire(f, pt(62, mid + 13), pt(62, p1));
  acSource(f, pt(62, mid));
  f.circle(pt(361, s0), 3, { fill: "#ffffff", stroke: BLACK, width: 1.3 }).circle(pt(361, s1), 3, { fill: "#ffffff", stroke: BLACK, width: 1.3 });
  f.t(40, mid + 4, o.vin, { a: "end", size: 13 }).t(368, (s0 + s1) / 2 + 4, o.vout);
  f.t(64, 24, "Primary", { a: "middle" }).t(64, 208, o.P, { a: "middle", size: 12 }).t(356, 24, "Secondary", { a: "middle" }).t(356, 208, o.S, { a: "middle", size: 12 });
  f.t(210, 18, o.core ?? "Laminated soft-iron core", { a: "middle", size: 12 });
  f.t(210, 226, "ac input on the left, output on the right", { a: "middle", size: 12 });
  if (o.flux) f.polyline([pt(x0 + 14, 60), pt(x0 + 14, y1 - 14), pt(x1 - 14, y1 - 14), pt(x1 - 14, y0 + 14), pt(x0 + 14, y0 + 14), pt(x0 + 14, 60)], { colour: BLACK, width: 1.1, dash: true }).arrowHead(pt(190, y0 + 14), pt(216, y0 + 14), BLACK, 8).t(210, 112, "flux φ", { a: "middle", size: 12 });
  return f;
};
const generator = (o: { coil?: boolean; load?: string }): Draw => (m) => {
  const f = m(316);
  // Pole pieces with concave faces; the coil turns about the dashed vertical axis between them.
  f.path("M 40 60 L 118 60 Q 146 108 118 156 L 40 156 Z", { colour: BLACK, width: 1.8, fill: SHADE });
  f.path("M 380 60 L 302 60 Q 274 108 302 156 L 380 156 Z", { colour: BLACK, width: 1.8, fill: SHADE });
  f.t(78, 114, "N", { a: "middle", size: 20, bold: true }).t(342, 114, "S", { a: "middle", size: 20, bold: true });
  for (const y of [84, 132]) f.l(pt(138, y), pt(282, y), { w: 1, arrow: "end", colour: GREY });
  f.t(342, 174, "field B", { a: "middle", size: 12 }).l(pt(210, 22), pt(210, 300), { w: 1, dash: true, colour: GREY });
  // Coil ABCD (slightly turned), its two ends led to the two rings.
  const [A, B, C, Dd] = [pt(166, 158), pt(166, 66), pt(254, 54), pt(254, 146)];
  f.l(A, B, { w: 2.6 }).l(B, C, { w: 2.6 }).l(C, Dd, { w: 2.6 });
  wire(f, A, pt(196, 166), pt(196, 204));
  wire(f, Dd, pt(224, 158), pt(224, 246));
  cur(f, pt(166, 112), pt(0, -1));
  cur(f, pt(254, 100), D);
  const ring = (y: number) => {
    f.path(`M 176 ${y} A 34 9 0 0 0 244 ${y} L 244 ${y + 13} A 34 9 0 0 1 176 ${y + 13} Z`, { colour: BLACK, width: 1.6, fill: "#ffffff" });
    f.path(`M 176 ${y} A 34 9 0 0 1 244 ${y}`, { colour: BLACK, width: 1.6 });
  };
  ring(204);
  ring(246);
  // Brushes and the outer circuit.
  f.shape([pt(246, 208), pt(262, 208), pt(262, 220), pt(246, 220)], BLACK).shape([pt(246, 250), pt(262, 250), pt(262, 262), pt(246, 262)], BLACK);
  wire(f, pt(262, 214), pt(350, 214));
  wire(f, pt(262, 256), pt(350, 256));
  res(f, pt(350, 214), pt(350, 256), "", 0, 0, 26);
  f.t(362, 232, o.load ?? "load", { size: 12 }).t(414, 298, "output: alternating emf", { size: 12, a: "end" });
  f.path("M 190 32 A 20 7 0 1 0 230 32", { colour: BLACK, width: 1.4 }).arrowHead(pt(230, 36), pt(229, 27), BLACK, 8).t(240, 34, "rotation (ω)", { size: 12 });
  f.t(128, 208, "Slip ring R_1", { a: "end", size: 12 }).l(pt(130, 206), pt(174, 210), { w: 1, arrow: "end" }).t(128, 256, "Slip ring R_2", { a: "end", size: 12 }).l(pt(130, 253), pt(174, 253), { w: 1, arrow: "end" });
  f.t(268, 200, "Carbon brush B_1", { size: 12 }).t(268, 276, "Carbon brush B_2", { size: 12 });
  f.t(150, 46, "Armature coil", { a: "end", size: 12 }).l(pt(126, 52), pt(164, 74), { w: 1, arrow: "end" }).t(210, 312, "axle", { a: "middle", size: 12 });
  f.t(A.x - 9, A.y + 5, "A", { a: "middle" }).t(B.x - 9, B.y - 2, "B", { a: "middle" }).t(C.x + 9, C.y, "C", { a: "middle" }).t(Dd.x + 9, Dd.y + 6, "D", { a: "middle" });
  f.t(78, 174, "Field magnet", { size: 12, a: "middle" });
  return f;
};
function coaxialSolenoids(m: Mk): Fig {
  const f = m(230);
  const y = 104;
  const turns = (r: number, x0: number, x1: number, step: number, w: number) => {
    for (let x = x0; x <= x1; x += step) f.path(`M ${n(x)} ${n(y - r)} A ${n(r * 0.24)} ${n(r)} 0 0 1 ${n(x)} ${n(y + r)}`, { colour: BLACK, width: w });
    for (let x = x0; x + step <= x1; x += step) f.path(`M ${n(x)} ${n(y + r)} L ${n(x + step)} ${n(y - r)}`, { colour: "#9aa2ad", width: w * 0.5 });
  };
  turns(66, 80, 340, 20, 1.8);
  turns(32, 80, 340, 13, 1.5);
  f.l(pt(40, y), pt(384, y), { w: 1, dash: true, colour: GREY });
  f.l(pt(352, y), pt(352, y - 32), { w: 1.2, arrow: "end" }).t(358, y - 12, "r_1").l(pt(376, y), pt(376, y - 66), { w: 1.2, arrow: "end" }).t(382, y - 34, "r_2");
  f.dim(pt(80, 192), pt(340, 192), "l");
  f.t(8, 30, "S_2 (outer, N_2 turns)", { size: 12 }).l(pt(66, 36), pt(80, 46), { w: 1, arrow: "end" });
  f.t(8, 218, "S_1 (inner, N_1 turns)", { size: 12 }).l(pt(60, 206), pt(82, 138), { w: 1, arrow: "end" });
  return f;
}

// ---------------------------------------------------------------- atoms

const LEVELS: [number, string][] = [[1, "−13.6"], [2, "−3.4"], [3, "−1.51"], [4, "−0.85"]];
/** Hydrogen levels to scale; the crowded upper labels are fanned out with leader lines. */
function levels(f: Fig, o: { spread?: boolean; top: number; k: number; inf: boolean; five: boolean; e: string[] }): (nn: number) => number {
  const Y = (nn: number) => o.top + (o.spread ? SPREAD[String(nn)] : 0) + (o.spread ? 0 : 1) * o.k * (nn === Infinity ? 0 : 1 / (nn * nn));
  const rows: [number, string, string][] = LEVELS.map(([q], i) => [q, `n = ${q}`, `${o.e[i]} eV`]);
  if (o.five) rows.push([5, "n = 5", ""]);
  if (o.inf) rows.push([Infinity, "n = ∞", "0 eV"]);
  rows.sort((a, b) => b[0] - a[0]);
  let last = -99;
  for (const [q, a, b] of rows) {
    const y = Y(q);
    f.l(pt(62, y), pt(330, y), { w: q === Infinity ? 1 : 1.8, dash: q === Infinity });
    const ly = Math.max(y, last + 15);
    last = ly;
    f.l(pt(330, y), pt(342, ly), { w: 0.8, colour: GREY }).l(pt(62, y), pt(50, ly), { w: 0.8, colour: GREY });
    f.t(46, ly + 4, a, { a: "end", size: 12 }).t(346, ly + 4, b, { size: 12 });
  }
  return Y;
}
function sixLines(m: Mk): Fig {
  const f = m(296);
  const Y = levels(f, { top: 24, k: 236, inf: false, five: false, e: ["−13.6", "−3.4", "−1.51", "−0.85"] });
  const T: [number, number][] = [[4, 3], [4, 2], [4, 1], [3, 2], [3, 1], [2, 1]];
  T.forEach(([a, b], i) => {
    const x = 86 + i * 44;
    f.l(pt(x, Y(a)), pt(x, Y(b)), { w: 1.5, arrow: "end" });
    f.t(x, Y(1) + 18, `${a}→${b}`, { a: "middle", size: 12 });
  });
  return f;
}
const series = (o: { list: [number, string, string][]; H: number; e: string[] }): Draw => (m) => {
  const f = m(o.H);
  const Y = levels(f, { spread: true, top: 26, k: 236, inf: true, five: true, e: o.e });
  const w = 268 / o.list.length;
  o.list.forEach(([low, name, region], i) => {
    const x = 74 + i * w;
    [low + 1, low + 2, Infinity].filter((u) => String(u) in SPREAD).forEach((up, k) => f.l(pt(x + k * 13, Y(up)), pt(x + k * 13, Y(low)), { w: 1.3, arrow: "end" }));
    const y = o.H - 40 + (o.list.length > 3 && i % 2 ? 18 : 0);
    f.t(x + 13, y, name, { a: "middle", size: 12 });
    if (region) f.t(x + 13, y + 15, region, { a: "middle", size: 12 });
    if (low > 1) f.l(pt(x + 13, Y(low) + 6), pt(x + 13, y - 13), { w: 0.7, dash: true, colour: GREY });
  });
  f.t(414, 14, "ionised atom", { a: "end", size: 11 }).t(210, 14, "levels not to scale", { a: "middle", size: 11 });
  return f;
};
const orbitWave = (list: [number, string][], r = false): Draw => (m) => {
  const f = m(214);
  list.forEach(([k, lab], i) => {
    const c = pt(list.length === 1 ? 210 : 110 + i * 200, 94);
    const Rr = 58;
    f.circle(c, Rr, { stroke: GREY, width: 1.1, dash: true }).dot(c, 3.6).t(c.x + 8, c.y + 15, "+", { size: 12 });
    const P: Pt[] = [];
    for (let j = 0; j <= 240; j++) P.push(polar(c, Rr + 13 * Math.sin((k * j * 2 * Math.PI) / 240), (j * 360) / 240));
    f.curve(P, { w: 2 });
    if (r) f.l(c, polar(c, Rr, 200), { w: 1.1, arrow: "end" }).t(c.x - 28, c.y - 2, "r", { a: "middle" });
    f.t(c.x, 190, lab, { a: "middle" });
  });
  return f;
};
function geigerMarsden(m: Mk): Fig {
  const f = m(248);
  const y = 122;
  const F = pt(262, y);
  f.shape([pt(14, y - 32), pt(82, y - 32), pt(82, y - 5), pt(40, y - 5), pt(40, y + 5), pt(82, y + 5), pt(82, y + 32), pt(14, y + 32)], "#c9ced6", BLACK);
  f.dot(pt(48, y), 3.4);
  f.l(pt(52, y), pt(F.x, y), { arrow: 0.5, w: 2 });
  f.l(pt(120, y - 24), pt(120, y - 5), { w: 4 }).l(pt(120, y + 5), pt(120, y + 24), { w: 4 });
  f.l(pt(F.x, y - 34), pt(F.x, y + 34), { w: 3 });
  f.path(`M ${n(polar(F, 92, 150).x)} ${n(polar(F, 92, 150).y)} A 92 92 0 1 1 ${n(polar(F, 92, 210).x)} ${n(polar(F, 92, 210).y)}`, { colour: GREY, width: 1.1, dash: true });
  for (const a of [0, 14, -12, 70, 132]) f.ray([F, polar(F, a === 70 ? 78 : 86, a)], 0.6);
  // Detector: ZnS screen and microscope, on the circle at the scattering angle theta.
  const d = polar(F, 92, 70);
  const u = polar(pt(0, 0), 1, 70);
  const v = pt(-u.y, u.x);
  f.shape([add(d, v, 11), add(d, v, -11), add(add(d, u, 22), v, -11), add(add(d, u, 22), v, 11)], SHADE, BLACK);
  f.arc(F, 40, 0, 70, "θ", 10);
  f.t(48, y + 50, "α-source in", { a: "middle", size: 12 }).t(48, y + 64, "a lead cavity", { a: "middle", size: 12 }).t(130, y - 34, "collimated beam", { a: "middle", size: 12 });
  f.t(F.x - 4, y + 52, "thin gold foil", { a: "middle", size: 12 }).t(414, 22, "movable detector", { a: "end", size: 12 }).t(414, 38, "(ZnS screen +", { a: "end", size: 11 }).t(414, 52, "microscope)", { a: "end", size: 11 });
  f.t(262, 240, "most α-particles go nearly straight through", { a: "middle", size: 12 });
  return f;
}

const FWR = { a: "A", b: "B" };
export const CIRCUITS: Record<string, Draw> = {
  "bridge-r2-r4-r1-r3": bridge({ r: ["R_2", "R_4", "R_1", "R_3"], i: ["I_2", "I_4", "I_1", "I_3"] }),
  "bridge-r1-r3-r2-r4": bridge({ r: ["R_1", "R_3", "R_2", "R_4"], i: ["I_1", "I_3", "I_2", "I_4"] }),
  "bridge-pqrs": bridge({ r: ["P", "Q", "R", "S"], i: ["I_1", "I_1 − I_g", "I_2", "I_2 + I_g"] }),
  "bridge-pqrs-key": bridge({ r: ["P", "Q", "R", "S"], i: ["I_1", "I_1 − I_g", "I_2", "I_2 + I_g"], key: true }),
  "bridge-100-10-60-5": bridge({ r: ["100 Ω", "10 Ω", "60 Ω", "5 Ω"], i: ["I_1", "I_1 − I_g", "I_2", "I_2 + I_g"], E: "10 V", gr: "15 Ω" }),
  "cells-parallel-eps": cellsParallel({ e: "ε", ends: ["", ""] }),
  "cells-parallel-e": cellsParallel({ e: "E", ends: ["A", "B"] }),
  "cells-parallel-b1b2": cellsParallel({ e: "ε", ends: ["B_1", "B_2"] }),
  "cells-series": cellsSeries,
  "cell-rheostat": cellRheostat,
  "charging-battery": charging,
  "bands-n": bands([{ kind: "n", cap: "n-type, T > 0 K", lev: N_EV }]),
  "bands-n-plain": bands([{ kind: "n", cap: "n-type semiconductor" }]),
  "bands-p": bands([{ kind: "p", cap: "p-type, T > 0 K", lev: P_EV }]),
  "bands-p-plain": bands([{ kind: "p", cap: "p-type semiconductor" }]),
  "bands-n-p": bands([{ kind: "n", cap: "n-type, T > 0 K" }, { kind: "p", cap: "p-type, T > 0 K" }]),
  "bands-n-p-ev": bands([{ kind: "n", cap: "n-type, T > 0 K", lev: N_EV }, { kind: "p", cap: "p-type, T > 0 K", lev: P_EV }]),
  "bands-p-t0": bands([{ kind: "filled", cap: "p-type at T = 0 K" }]),
  "bands-metal": bands([{ kind: "metal", cap: "Conductor: bands overlap (E_g ≈ 0)" }], 190),
  "bands-semi": bands([{ kind: "pure", cap: "Semiconductor: small gap E_g" }]),
  "bands-semi-3": bands([{ kind: "pure", cap: "Semiconductor", gap: "E_g < 3 eV" }]),
  "bands-insulator": bands([{ kind: "insulator", cap: "Insulator: large gap E_g" }], 268),
  "bands-insulator-3": bands([{ kind: "insulator", cap: "Insulator", gap: "E_g > 3 eV" }], 268),
  "bias-both": bias([true, false]),
  "bias-forward": bias([true]),
  "bias-reverse": bias([false]),
  "bias-simple-forward": biasSimple([true]),
  "bias-simple-reverse": biasSimple([false]),
  "diode-iv": (m) => diodeIV(m, { up: "I (mA)", down: "I (μA)", knee: "", br: "", xl: "V" }),
  "diode-iv-named": (m) => diodeIV(m, { up: "I (mA)", down: "I (μA)", knee: "knee", br: "V_{br}", xl: "V (V)" }),
  "diode-iv-threshold": (m) => diodeIV(m, { up: "I (mA)", down: "I (μA)", knee: "threshold voltage", br: "breakdown", xl: "V" }),
  "diode-iv-07": (m) => diodeIV(m, { up: "I (mA)", down: "I (μA)", knee: "0.7 V", br: "V_{br}", xl: "V (V)" }),
  "diode-iv-threshold-07": (m) => diodeIV(m, { up: "I (mA)", down: "I (μA)", knee: "threshold (0.7 V)", br: "breakdown", xl: "V" }),
  "diode-forward-knee": (m) => diodeIV(m, { up: "I (mA)", down: "", knee: "knee", br: "", xl: "V (V)", fwd: true, half: true }),
  "diode-reverse": (m) => diodeIV(m, { up: "I", down: "I (μA)", knee: "", br: "V_{br}", xl: "V", rev: true }),
  "full-wave": fullWave({ names: FWR }),
  "full-wave-x": fullWave({ names: { ...FWR, x: "X", tap: "centre tap (Y)" } }),
  "full-wave-c": fullWave({ names: { ...FWR, tap: "C (centre tap)" }, waves: "in-out" }),
  "full-wave-waves": fullWave({ names: FWR, waves: "in-out" }),
  "full-wave-waves-ab": fullWave({ names: FWR, waves: "two" }),
  "waves-ab-out": waveRow([[Math.sin, "at A"], [(p) => -Math.sin(p), "at B"], [(p) => Math.abs(Math.sin(p)), "output"]]),
  "wave-input": waveRow([[Math.sin, "input"]]),
  "wave-output": waveRow([[(p) => Math.abs(Math.sin(p)), "output"]]),
  "wave-output-x": waveRow([[(p) => Math.abs(Math.sin(p)), "output of X"]]),
  "waves-in-out": waveRow([[Math.sin, "input"], [(p) => Math.abs(Math.sin(p)), "output"]]),
  "half-wave": halfWave,
  "wave-filter": filterOut,
  "wave-shifted-tap": shiftedTap,
  "square-plus-v": pulses({ hi: "+V", lo: "0 V", sq: true, y: "Voltage across D" }),
  "square-5v": pulses({ hi: "+5 V", lo: "0 V", sq: true, y: "Voltage across R" }),
  "clipped-5v": clipped,
  "lt-sem-030": ltHalfWave,
  "pn-junction": junction,
  "pn-junction-currents": junctionCurrents,
  "equivalent-rp": (m) => equivalentRP(m, "V_i", false),
  "equivalent-rp-ab": (m) => equivalentRP(m, "V_i", true),
  "diode-3v-reverse": diodeReverse3V,
  "phasor-lcr": phasor(LCR),
  "phasor-lcr-vm": phasor({ ...LCR, names: { ...std, V: "V_m", diff: "V_L − V_C" } }),
  "phasor-lcr-e": phasor({ ...LCR, names: { ...std, V: "E", diff: "V_L − V_C" } }),
  "phasor-lcr-vc-big": phasor({ vl: 60, vc: 162, vr: 150, names: { ...std, V: "V_m", diff: "V_C − V_L" } }),
  "phasor-lcr-vcm": phasor({ vl: 60, vc: 162, vr: 150, names: { V: "V_m", VR: "V_{Rm}", VL: "V_{Lm}", VC: "V_{Cm}", diff: "V_{Cm} − V_{Lm}", I: "i_m" } }),
  "phasor-lcr-45": phasor({ vl: 48, vc: 168, vr: 120, names: { ...std, V: "V_{max}" }, angle: "φ = 45°" }),
  "phasor-rl": phasor({ vl: 110, vc: 0, vr: 150, names: std }),
  "phasor-rc-m": phasor({ vl: 0, vc: 110, vr: 150, names: { V: "V", VR: "V_{Rm} = i_m R", VL: "", VC: "V_{Cm} = i_m X_C", I: "i_m" } }),
  "phasor-inductor": twoPhasors("I", "V", 90, "π/2"),
  "phasor-capacitor": twoPhasors("V", "I", 90, "π/2"),
  "phasor-45": twoPhasors("E", "I", 45, "45°"),
  "lcr-circuit-phasor-e": (m) => lcrCircuitPhasor(m, "E", { ...std, V: "E", diff: "V_L − V_C" }),
  "transformer-up": transformer({ np: 5, ns: 11, P: "N_p turns (fewer)", S: "N_s turns (more)", vin: "V_p", vout: "V_s" }),
  "transformer-up-flux": transformer({ np: 5, ns: 11, P: "N_p turns (fewer)", S: "N_s turns (more)", vin: "V_p", vout: "V_s", flux: true }),
  "transformer-up-ps": transformer({ np: 5, ns: 11, P: "coil P, N_P turns", S: "coil S, N_S turns", vin: "V_P", vout: "V_S" }),
  "transformer-down": transformer({ np: 11, ns: 5, P: "N_p turns (more)", S: "N_s turns (fewer)", vin: "V_p", vout: "V_s" }),
  "transformer-any": transformer({ np: 9, ns: 6, P: "N_p turns", S: "N_s turns", vin: "V_p", vout: "V_s" }),
  generator: generator({}),
  "generator-rl": generator({ load: "R_L" }),
  "coaxial-solenoids": coaxialSolenoids,
  "levels-six-lines": sixLines,
  "levels-three-regions": series({ H: 330, e: ["−13.6", "−3.40", "−1.51", "−0.85"], list: [[1, "Lyman series", "(UV region)"], [2, "Balmer series", "(Visible region)"], [3, "Paschen series", "(IR region)"]] }),
  "levels-five-series": series({ H: 336, e: ["−13.6", "−3.4", "−1.51", "−0.85"], list: [[1, "Lyman", ""], [2, "Balmer", ""], [3, "Paschen", ""], [4, "Brackett", ""], [5, "Pfund", ""]] }),
  "orbit-waves-2-3": orbitWave([[2, "n = 2: two wavelengths"], [3, "n = 3: three wavelengths"]]),
  "orbit-wave-n": orbitWave([[4, "2πr = nλ  (drawn for n = 4)"]], true),
  "geiger-marsden": geigerMarsden,
};
