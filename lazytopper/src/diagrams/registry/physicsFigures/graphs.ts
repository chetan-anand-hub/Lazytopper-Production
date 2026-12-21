/** PHYS-SOLUTION-FIGURES-1 - graphs (each curve plotted from its own law) and Huygens wavefront constructions. Generator code. */
import { BLACK, Fig, GREY, add, axes, deg, dirOf, lerp, plot, polar, pt, sub, tickX, tickY, unit, type Axes, type Map2, type Pt } from "./draw";
import { lensShape, mirrorArc, type Draw, type Mk } from "./ray";

type Body = (f: Fig, v: Map2) => void;
/** One graph across the figure. */
const one = (a: Axes, body: Body, H = 220): Draw => (m) => {
  const f = m(H);
  body(f, axes(f, { x: 66, y: 32, w: 290, h: H - 74 }, a));
  return f;
};
type Panel = [Axes, Body, string?];
/** Two or three graphs side by side (three: two above, one below would shrink on a phone, so they are stacked in one column of two). */
const side = (panels: Panel[], H = 196): Draw => (m) => {
  const rows = Math.ceil(panels.length / 2);
  const f = m(H * rows);
  panels.forEach(([a, body, cap], i) => {
    const x = panels.length % 2 && i === panels.length - 1 ? 142 : i % 2 ? 252 : 38;
    const y = Math.floor(i / 2) * H;
    body(f, axes(f, { x, y: y + 34, w: 138, h: H - 92 }, a));
    if (cap) f.t(x + 69, y + H - 12, cap, { a: "middle", size: 12 });
  });
  return f;
};
const Q1 = (x: string, y: string, X = 10, Y = 10): Axes => ({ X: [0, X], Y: [0, Y], x, y });
const line = (k = 0.85, label = "", at: [number, number] = [6, 4.2]): Body => (f, v) => {
  plot(f, v, (x) => k * x, 0, 9.6, { n: 2 });
  if (label) f.t(v(...at).x, v(...at).y, label);
};
const asymptote = (f: Fig, v: Map2, y: number, x1: number, label: string) => f.dash(v(0, y), v(x1, y)).t(v(0, y).x - 7, v(0, y).y + 4, label, { a: "end" });

// ---------------------------------------------------------------- current electricity

const vOfR = (E: string): Panel => [Q1("R", "V"), (f, v) => {
  plot(f, v, (R) => (8 * R) / (R + 1.4), 0, 9.6);
  asymptote(f, v, 8, 9.8, E);
}];
const vOfI = (E: string, foot = true): Panel => [Q1("I", "V"), (f, v) => {
  plot(f, v, (I) => 8 - I, 0, 8, { n: 2 });
  f.t(v(0, 8).x - 7, v(0, 8).y + 4, E, { a: "end" }).t(v(4.4, 4.8).x, v(4.4, 4.8).y, "slope = −r", { size: 12 });
  if (foot) f.t(v(8, 0).x, v(8, 0).y + 17, `${E}/r`, { a: "middle", size: 12 });
}];
const iOfR = (E: string): Panel => [Q1("R", "I"), (f, v) => {
  plot(f, v, (R) => (8 * 1.4) / (R + 1.4), 0, 9.6);
  f.t(v(0, 8).x - 7, v(0, 8).y + 4, `${E}/r`, { a: "end" });
}];
const big = ([a, body]: Panel): Draw => one(a, body);
const stretch = (k: number, kLab: string, r: string): Draw => one({ X: [0, k * 1.16], Y: [0, k * k * 1.15], x: "l", y: "R" }, (f, v) => {
  plot(f, v, (l) => l * l, 1, k);
  plot(f, v, (l) => l * l, 0, 1, { dash: true, w: 1.2, colour: GREY });
  for (const [l, a, b] of [[1, "L_0", "R_0"], [k, `${kLab} L_0`, `${r} R_0`]] as const) {
    f.dash(v(l, 0), v(l, l * l)).dash(v(0, l * l), v(l, l * l)).dot(v(l, l * l), 3);
    tickX(f, v, l, a);
    tickY(f, v, l * l, b);
  }
  f.t(v(k * 0.6, 0).x, v(0, k * k * 0.72).y, "R ∝ l^2", { a: "middle" });
});

const CURRENT: Record<string, Draw> = {
  "rho-t-conductor-semiconductor": side([
    [Q1("T", "ρ"), (f, v) => plot(f, v, (x) => 2 + 0.7 * x, 0, 9.4, { n: 2 }), "(i) conductor"],
    [Q1("T", "ρ"), (f, v) => plot(f, v, (x) => 1 + 7.6 * Math.exp(-x / 2.8), 0.2, 9.4), "(ii) semiconductor"],
  ]),
  "i-v-straight": one(Q1("Voltage V", "Current I"), line()),
  "cell-v-i-eps": big(vOfI("ε", false)),
  "cell-v-i": big(vOfI("E")),
  "cell-v-r": big(vOfR("E")),
  "cell-i-r": big(iOfR("E")),
  "vd-j": one(Q1("J", "v_d"), line(0.85, "slope = 1/(ne)")),
  "vd-tau": one(Q1("Relaxation time (τ)", "Drift velocity (v_d)"), line(0.85, "v_d = (eE/m) τ")),
  "stretch-2": stretch(2, "2", "4"),
  "stretch-1-5": stretch(1.5, "1.5", "2.25"),
  "power-graphs": side([
    [Q1("R", "P"), (f, v) => plot(f, v, (x) => 9 / x, 1, 9.6), "(a) V constant: P = V^2/R"],
    [Q1("I", "P"), (f, v) => plot(f, v, (x) => 0.1 * x * x, 0, 9.6), "(b) R constant: P = I^2R"],
    [Q1("V", "P"), (f, v) => plot(f, v, (x) => 0.1 * x * x, 0, 9.6), "(c) R constant: P = V^2/R"],
  ]),
  gaas: one(Q1("Voltage V (V)", "Current I (mA)"), (f, v) => {
    // Straight to (2.4, 5.4), a smooth peak, a falling part, then a rise.
    const P: [number, number][] = [[0, 0], [1.2, 2.7], [2.4, 5.4], [3.1, 6.7], [3.8, 7.3], [4.6, 6.7], [5.6, 5.1], [6.4, 4.4], [7.4, 4.7], [8.4, 5.7], [9.4, 7.1]];
    f.curve(spline(P).map(([x, y]) => v(x, y)));
    f.t(v(3.0, 1.9).x, v(3.0, 1.9).y, "Ohm's law is obeyed", { size: 12 }).l(pt(v(2.95, 2.1).x, v(2.95, 2.1).y), v(1.3, 2.6), { w: 1, arrow: "end" });
    f.t(v(5.0, 8.7).x, v(5.0, 8.7).y, "Negative resistance region", { size: 12 }).l(v(6.6, 8.4), v(5.25, 5.95), { w: 1, arrow: "end" });
  }, 236),
  "rho-t-copper-curve": one({ X: [0, 10], Y: [0, 10], x: "Temperature T (K)", y: "Resistivity ρ" }, (f, v) => {
    // Bloch-type rise: flat near 0 K, then steeper, then close to a straight line.
    plot(f, v, (T) => 0.5 + 0.95 * (T ** 3 / (T * T + 6)), 0, 9.5);
  }),
  "rho-t-copper-line": one(Q1("T", "ρ"), (f, v) => plot(f, v, (x) => 2 + 0.7 * x, 0, 9.4, { n: 2 })),
  "rho-t-semiconductor": one(Q1("T", "ρ"), (f, v) => plot(f, v, (x) => 0.8 + 8 * Math.exp(-x / 2.6), 0.2, 9.5)),
  "ohm-bend": one(Q1("I", "V"), (f, v) => {
    plot(f, v, (x) => 0.85 * x, 0, 9.6, { n: 2, dash: true, w: 1.2, colour: GREY });
    plot(f, v, (x) => 0.85 * x - 0.0025 * x ** 3, 0, 9.4);
    f.t(v(5.6, 6.2).x, v(5.6, 6.2).y, "straight (ohmic) line", { a: "end", size: 12 });
  }),
  "diode-iv-plain": (m) => diodeIV(m, { up: "I", down: "", knee: "", br: "", xl: "V", half: true }),
};

/** Smooth curve (Catmull-Rom) through points. */
function spline(P: [number, number][], k = 12): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const q = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3);
      out.push([q(0), q(1)]);
    }
  }
  out.push(P[P.length - 1]);
  return out;
}

/** Diode characteristic: an exponential forward branch, a small constant reverse current, a sharp breakdown. */
export function diodeIV(m: Mk, o: { up: string; down: string; knee: string; br: string; xl: string; half?: boolean; rev?: boolean; fwd?: boolean }): Fig {
  const f = m(o.half ? 220 : 268);
  const a: Axes = o.rev ? { X: [-10, 1], Y: [-9, 1.2], x: o.xl, y: o.up, O: false } : o.fwd ? { X: [0, 1.15], Y: [0, 10], x: o.xl, y: o.up } : { X: [-10, 10], Y: [-9, 10], x: o.xl, y: o.up, O: false };
  const v = axes(f, { x: o.fwd ? 70 : 40, y: 32, w: o.fwd ? 280 : 330, h: (o.half ? 220 : 268) - 68 }, a);
  if (o.fwd) plot(f, v, (V) => 0.0004 * (Math.exp(V / 0.0815) - 1), 0, 0.825, { n: 200 });
  else if (!o.rev) plot(f, v, (V) => 0.0004 * (Math.exp(V / 0.62) - 1), 0, 6.25, { n: 200 });
  if (!o.fwd) f.t(v(0, 0).x + 5, v(0, 0).y + 14, "O");
  const rev: Pt[] = [];
  if (!o.fwd) {
    for (let k = 0; k <= 60; k++) {
      const V = (-8 * k) / 60;
      rev.push(v(V, -0.55 * (1 - Math.exp(V / 0.35)) - 0.012 * -V));
    }
    for (let k = 1; k <= 20; k++) rev.push(v(-8 - 0.22 * (1 - Math.exp(-k / 3)), -0.646 - (k / 20) * 7.9));
    f.curve(rev);
  }
  if (o.down) f.t(v(0, a.Y[0]).x + 9, v(0, a.Y[0]).y + 2, o.down);
  const kx = o.fwd ? 0.7 : 5.4;
  if (o.knee) {
    f.dash(o.fwd ? v(0.8, 7.33) : v(6.12, 7.74), o.fwd ? v(0.7185, 0) : v(5.5, 0));
    f.t(v(kx, 0).x, v(kx, 0).y + 17, o.knee, { a: "middle", size: 12 });
  }
  if (o.br) f.t(v(-8.1, 0).x, v(-8.1, 0).y - 8, o.br, { a: "middle", size: 12 });
  if (!o.half && !o.rev && !o.fwd) {
    f.t(v(3.4, 5.2).x, v(3.4, 5.2).y, "forward bias", { a: "middle", size: 12 }).t(v(-4.2, -2.4).x, v(-4.2, -2.4).y, "reverse bias", { a: "middle", size: 12 });
  }
  if (o.rev) f.t(v(-3.9, -1.9).x, v(-3.9, -1.9).y, "very small, almost constant current", { a: "middle", size: 12 }).t(v(-7.6, -6).x, v(-7.6, -6).y, "breakdown", { size: 12 });
  return f;
}

// ---------------------------------------------------------------- alternating current

/** Tick labels under the whole graph, joined to the axis by a thin line, so that no label sits on a curve. */
const ticksBelow = (f: Fig, v: Map2, ticks: [number, string][], bottom: number) => {
  for (const [x, l] of ticks) {
    f.l(v(x, 0), v(x, bottom), { w: 0.6, dash: true, colour: "#9aa2ad" }).l(add(v(x, 0), pt(0, -3)), add(v(x, 0), pt(0, 3)), { w: 1 });
    f.t(v(x, bottom).x, v(x, bottom).y + 14, l, { a: "middle", size: 12 });
  }
};
const wave2 = (o: { V: string; I: string; x: string; shift: number; ticks: [number, string][]; to: number }): Draw => (m) => {
  const f = m(230);
  const v = axes(f, { x: 52, y: 34, w: 312, h: 160 }, { X: [0, o.to * 1.13], Y: [-1.15, 1.15], x: o.x, y: `${o.V}, ${o.I}` });
  plot(f, v, (x) => Math.sin(x), 0, o.to, { n: 180 });
  plot(f, v, (x) => 0.66 * Math.sin(x + o.shift), 0, o.to, { n: 180, dash: true });
  ticksBelow(f, v, o.ticks, -1.15);
  const px = Math.PI / 2;
  f.t(v(px, 1).x + 4, v(px, 1).y - 5, o.V);
  const ix = o.shift > 0 ? 2 * Math.PI - 0.35 : Math.PI;
  f.t(v(ix, 0.66 * Math.sin(ix + o.shift)).x, v(ix, 0.66 * Math.sin(ix + o.shift)).y - 8, o.I, { a: "middle" });
  return f;
};
const PI = Math.PI;
const WT: [number, string][] = [[PI / 2, "π/2"], [PI, "π"], [1.5 * PI, "3π/2"], [2 * PI, "2π"]];
const TT: [number, string][] = [[PI / 2, "T/4"], [PI, "T/2"], [1.5 * PI, "3T/4"], [2 * PI, "T"]];
/** Series LCR current amplitude against omega (omega0 = 1). */
const res = (R: number) => (w: number) => (w ? 1 / Math.hypot(R, w - 1 / w) : 0);
const AC: Record<string, Draw> = {
  "ac-lead-t": wave2({ V: "V", I: "I", x: "t", shift: PI / 2, ticks: TT, to: 2 * PI }),
  "ac-lead-wt": wave2({ V: "V", I: "I", x: "ωt", shift: PI / 2, ticks: WT, to: 2 * PI }),
  "ac-lead-v-i": wave2({ V: "v", I: "i", x: "ωt", shift: PI / 2, ticks: WT, to: 2 * PI }),
  "ac-lead-eps": wave2({ V: "ε", I: "I", x: "ωt", shift: PI / 2, ticks: WT, to: 2 * PI }),
  "ac-lag-wt": wave2({ V: "V", I: "i", x: "ωt", shift: -PI / 2, ticks: WT, to: 2 * PI }),
  "ac-lag-t": wave2({ V: "V", I: "I", x: "t", shift: -PI / 2, ticks: TT, to: 2 * PI }),
  "xl-f": one(Q1("f", "X_L"), line(0.85, "X_L = 2πfL")),
  "xl-f-100-6": one({ X: [0, 210], Y: [0, 13], x: "Frequency (Hz)", y: "X_L (Ω)" }, (f, v) => {
    plot(f, v, (x) => 0.06 * x, 0, 200, { n: 2 });
    f.dash(v(100, 0), v(100, 6)).dash(v(0, 6), v(100, 6)).dot(v(100, 6), 3);
    tickX(f, v, 100, "100");
    tickY(f, v, 6, "6");
  }),
  "xc-nu": one(Q1("Frequency (ν)", "Capacitive reactance X_c"), (f, v) => plot(f, v, (x) => 8 / x, 0.86, 9.6)),
  "r-xc-xl": side([
    [Q1("ν", "R"), (f, v) => plot(f, v, () => 5.6, 0, 9.6, { n: 2 }), "(i) resistance"],
    [Q1("ν", "X_C"), (f, v) => plot(f, v, (x) => 8 / x, 0.86, 9.6), "(ii) capacitive reactance"],
    [Q1("ν", "X_L"), line(), "(iii) inductive reactance"],
  ]),
  "xl-xc": side([
    [Q1("f", "X_L"), line(), "inductive reactance"],
    [Q1("f", "X_C"), (f, v) => plot(f, v, (x) => 8 / x, 0.86, 9.6), "capacitive reactance"],
  ]),
  "z-nu": one({ X: [0, 2.6], Y: [0, 3.2], x: "Frequency (ν)", y: "Impedance Z" }, (f, v) => {
    plot(f, v, (w) => Math.hypot(0.8, 1.2 * (w - 1 / w)), 0.375, 2.55, { n: 160 });
    f.dash(v(1, 0), v(1, 0.8)).dash(v(0, 0.8), v(1, 0.8)).dot(v(1, 0.8), 3);
    tickX(f, v, 1, "ν_0");
    tickY(f, v, 0.8, "R");
  }),
  "resonance-wr": one({ X: [0, 2.2], Y: [0, 5.6], x: "Frequency (ω)", y: "Current (I)" }, (f, v) => {
    plot(f, v, res(0.2), 0, 2.15, { n: 240 });
    f.dash(v(1, 0), v(1, 5));
    tickX(f, v, 1, "ω_r");
  }),
  "resonance-two-r": one({ X: [0, 2.2], Y: [0, 5.6], x: "ω", y: "i_m" }, (f, v) => {
    plot(f, v, res(0.2), 0, 2.15, { n: 240 });
    plot(f, v, res(0.42), 0, 2.15, { n: 240, dash: true });
    f.dash(v(1, 0), v(1, 5));
    tickX(f, v, 1, "ω_0");
    f.t(v(1.12, 4.3).x, v(1.12, 4.3).y, "smaller resistance", { size: 12 }).t(v(1.27, 2.35).x, v(1.27, 2.35).y, "larger resistance", { size: 12 });
  }),
  "resonance-r1-r2": one({ X: [0, 2.2], Y: [0, 5.6], x: "Frequency", y: "Current" }, (f, v) => {
    plot(f, v, res(0.2), 0, 2.15, { n: 240 });
    plot(f, v, res(0.42), 0, 2.15, { n: 240, dash: true });
    f.dash(v(1, 0), v(1, 5));
    tickX(f, v, 1, "ω_0");
    f.t(v(1.12, 4.3).x, v(1.12, 4.3).y, "(i) R_1").t(v(1.27, 2.35).x, v(1.27, 2.35).y, "(ii) R_2").t(v(1.45, 3.4).x, v(1.45, 3.4).y, "R_1 < R_2").t(v(0, 5).x - 6, v(0, 5).y + 4, "I_{max}", { a: "end", size: 12 });
    f.dash(v(0, 5), v(1, 5));
  }),
  "net-reactance": one({ X: [0, 3], Y: [-3, 3], x: "f", y: "Net reactance X" }, (f, v) => {
    plot(f, v, (x) => x - 1 / x, 0.31, 2.9, { n: 160 });
    f.dot(v(1, 0), 3).t(v(1, 0).x + 5, v(1, 0).y + 17, "f_0");
    f.t(v(1.35, -1.7).x, v(1.35, -1.7).y, "X = X_L − X_C");
  }, 240),
  // EXEMP-7-vsa-18: peak 1 A at 1 rad/s, half-power points 0.8 and 1.2 rad/s (series LCR: omega0^2 = 0.8 x 1.2, zero current at omega = 0).
  bandwidth: one({ X: [0, 2.1], Y: [0, 1.15], x: "ω (rad/s)", y: "I_{max} (A)" }, (f, v) => {
    plot(f, v, (w) => (w ? 1 / Math.hypot(1, (w * w - 0.96) / (0.4 * w)) : 0), 0, 2.05, { n: 240 });
    const h = Math.SQRT1_2;
    f.dash(v(0, h), v(1.5, h)).dash(v(0.8, 0), v(0.8, h)).dash(v(1.2, 0), v(1.2, h));
    tickX(f, v, 0.8, "0.8", { dx: -5 });
    tickX(f, v, 1.2, "1.2", { dx: 5 });
    tickY(f, v, h, "0.7");
    tickY(f, v, 1, "1");
    f.t(v(0.8, 0).x - 5, v(0, 0).y + 31, "ω_1", { a: "middle", size: 12 }).t(v(1.2, 0).x + 5, v(0, 0).y + 31, "ω_2", { a: "middle", size: 12 });
    f.l(v(0.8, 0.3), v(1.2, 0.3), { w: 1.2, arrow: "both" }).t(v(1.4, 0.56).x, v(1.4, 0.56).y, "Δω = 0.4 rad/s");
  }, 236),
};

// ---------------------------------------------------------------- electromagnetic induction

/** A graph made of straight segments through world points; null lifts the pen. */
const poly = (f: Fig, v: Map2, P: ([number, number] | null)[]) => {
  let run: Pt[] = [];
  for (const p of [...P, null]) {
    if (p) run.push(v(...p));
    else {
      if (run.length > 1) f.curve(run, { w: 2 });
      run = [];
    }
  }
};
/** Steps with thin dashed risers. */
const steps = (f: Fig, v: Map2, S: [number, number, number][]) => {
  S.forEach(([a, b, y], i) => {
    f.l(v(a, y), v(b, y), { w: 2.2 });
    if (i && S[i - 1][2] !== y) f.dash(v(a, S[i - 1][2]), v(a, y));
  });
};
const EMI: Record<string, Draw> = {
  "emf-omega": one(Q1("ω", "e"), line(0.85, "e = ½Bl^2ω")),
  "emf-length": one(Q1("l", "e"), (f, v) => {
    plot(f, v, (x) => 0.1 * x * x, 0, 9.6);
    f.t(v(4.2, 6).x, v(4.2, 6).y, "e ∝ l^2");
  }),
  "flux-loop-100cm": one({ X: [0, 130], Y: [0, 1.25], x: "x (cm)", y: "φ" }, (f, v) => {
    poly(f, v, [[0, 0], [20, 0], [40, 1], [80, 1], [100, 0], [108, 0]]);
    for (const x of [20, 40, 80, 100]) tickX(f, v, x, String(x));
    f.dash(v(40, 0), v(40, 1)).dash(v(80, 0), v(80, 1)).dash(v(0, 1), v(40, 1)).t(v(0, 1).x - 6, v(0, 1).y + 4, "φ_{max}", { a: "end", size: 12 });
  }),
  "flux-emf-loop-lby2": side([
    [{ X: [0, 4], Y: [0, 1.3], x: "t", y: "φ" }, (f, v) => {
      poly(f, v, [[0, 0], [1, 1], [2, 1], [3, 0], [3.8, 0]]);
      f.dash(v(0, 1), v(1, 1)).dash(v(1, 0), v(1, 1)).t(v(0, 1).x - 4, v(0, 1).y + 4, "Bl^2/4", { a: "end", size: 10 });
      tickX(f, v, 1, "l/2v");
    }],
    [{ X: [0, 4], Y: [-1.3, 1.3], x: "t", y: "E" }, (f, v) => {
      steps(f, v, [[0, 1, -1], [1, 2, 0], [2, 3, 1], [3, 3.8, 0]]);
      f.t(v(0, 1).x - 4, v(0, 1).y + 4, "Bvl/2", { a: "end", size: 10 }).t(v(0, -1).x - 4, v(0, -1).y + 4, "−Bvl/2", { a: "end", size: 10 });
      tickX(f, v, 1, "l/2v", { dy: -8, dx: 6 });
    }],
  ]),
  "e-didt-10-20": one(Q1("di/dt", "|e|"), (f, v) => {
    plot(f, v, (x) => 0.45 * x, 0, 9.4, { n: 2 });
    plot(f, v, (x) => 0.9 * x, 0, 9.4, { n: 2 });
    f.t(v(6.2, 7.4).x, v(6.2, 7.4).y, "2 (20 mH)", { a: "end" }).t(v(6.8, 2.3).x, v(6.8, 2.3).y, "1 (10 mH)");
  }),
  "u-i-10-20": one(Q1("i", "U"), (f, v) => {
    plot(f, v, (x) => 0.05 * x * x, 0, 9.4);
    plot(f, v, (x) => 0.1 * x * x, 0, 9.4);
    f.t(v(6.8, 6.6).x, v(6.8, 6.6).y, "2 (20 mH)", { a: "end" }).t(v(7.2, 1.9).x, v(7.2, 1.9).y, "1 (10 mH)");
  }),
  "e-didt-12-24": one(Q1("dI/dt", "|ε|"), (f, v) => {
    plot(f, v, (x) => 0.45 * x, 0, 9.4, { n: 2 });
    plot(f, v, (x) => 0.9 * x, 0, 9.4, { n: 2 });
    f.t(v(6.2, 7.4).x, v(6.2, 7.4).y, "24 mH", { a: "end" }).t(v(6.8, 2.3).x, v(6.8, 2.3).y, "12 mH");
  }),
  "u-i-12-24": one(Q1("I", "U"), (f, v) => {
    plot(f, v, (x) => 0.05 * x * x, 0, 9.4);
    plot(f, v, (x) => 0.1 * x * x, 0, 9.4);
    f.t(v(6.8, 6.6).x, v(6.8, 6.6).y, "24 mH", { a: "end" }).t(v(7.2, 1.9).x, v(7.2, 1.9).y, "12 mH");
  }),
  "flux-0-5s": one({ X: [0, 6], Y: [0, 1.25], x: "t (s)", y: "Φ" }, (f, v) => {
    poly(f, v, [[0, 0], [1, 1], [4, 1], [5, 0]]);
    for (const x of [1, 2, 3, 4, 5]) tickX(f, v, x, String(x));
    f.dash(v(1, 0), v(1, 1)).dash(v(4, 0), v(4, 1)).dash(v(0, 1), v(1, 1)).t(v(0, 1).x - 6, v(0, 1).y + 4, "Bl^2", { a: "end" });
  }),
  "emf-0-5s": one({ X: [0, 6], Y: [0, 1.25], x: "t (s)", y: "|emf|" }, (f, v) => {
    steps(f, v, [[0, 1, 1], [1, 4, 0], [4, 5, 1]]);
    f.dash(v(5, 1), v(5, 0));
    for (const x of [1, 2, 3, 4, 5]) tickX(f, v, x, String(x));
    f.t(v(0, 1).x - 6, v(0, 1).y + 4, "Blv", { a: "end" });
  }),
  "flux-sine": one({ X: [0, 7.2], Y: [-1.2, 1.2], x: "ωt", y: "φ" }, (f, v) => {
    plot(f, v, Math.sin, 0, 2 * PI, { n: 160 });
    ticksBelow(f, v, WT, -1.2);
    tickY(f, v, 1, "BA");
    tickY(f, v, -1, "−BA");
  }),
  "emf-neg-cos": one({ X: [0, 7.2], Y: [-1.2, 1.2], x: "ωt", y: "ε" }, (f, v) => {
    plot(f, v, (x) => -Math.cos(x), 0, 2 * PI, { n: 160 });
    ticksBelow(f, v, WT, -1.2);
    tickY(f, v, 1, "BAω");
    tickY(f, v, -1, "−BAω");
  }),
  "i-t-steps": one({ X: [0, 6.8], Y: [-3.4, 3.4], x: "t (s)", y: "I (mA)" }, (f, v) => {
    steps(f, v, [[0, 2, -2.6], [2, 4, 0], [4, 6, 2.6]]);
    f.dash(v(6, 2.6), v(6, 0));
    for (const x of [2, 4, 6]) tickX(f, v, x, String(x), { dx: 5 });
    tickY(f, v, 2.6, "+2.6");
    tickY(f, v, -2.6, "−2.6");
  }),
  "e-t-steps": one({ X: [0, 17], Y: [-0.8, 0.8], x: "t (s)", y: "e (× 10^{−6} V)" }, (f, v) => {
    steps(f, v, [[0, 5, -0.4], [5, 10, 0], [10, 15, 0.6]]);
    f.dash(v(15, 0.6), v(15, 0));
    for (const x of [5, 10, 15]) tickX(f, v, x, String(x), { dx: 6 });
    tickY(f, v, 0.6, "+0.6");
    tickY(f, v, -0.4, "−0.4");
  }),
  "square-current-a": squareI(1, "I_0"),
  "square-current-b": squareI(1.7, "I′_0"),
  "emf-two-coils": one({ X: [0, 10], Y: [-1.2, 1.2], x: "t", y: "ε" }, (f, v) => {
    const p = (x: number) => (Math.abs(x) < 1.5 ? Math.sin((x * PI) / 1.5) : 0);
    plot(f, v, (x) => p(x - 2.4) + p(x - 7), 0, 9.6, { n: 240 });
    f.t(v(2.4, -1.15).x, v(2.4, -1.15).y + 14, "coil C_1", { a: "middle", size: 12 }).t(v(7, -1.15).x, v(7, -1.15).y + 14, "coil C_2", { a: "middle", size: 12 });
  }),
  "emf-linear-t": one(Q1("t", "|e|"), line(0.85, "slope = 2μ_0nNπb^2m", [4.8, 2.6])),
};
function squareI(h: number, lab: string): Draw {
  return one({ X: [0, 4.5], Y: [-2.1, 2.1], x: "θ", y: "I" }, (f, v) => {
    steps(f, v, [[0, 1, h], [1, 2, -h], [2, 3, h], [3, 4, -h]]);
    f.dash(v(4, -h), v(4, 0));
    ["π", "2π", "3π", "4π"].forEach((l, i) => tickX(f, v, i + 1, l, { dx: 9 }));
    tickY(f, v, h, `+${lab}`);
    tickY(f, v, -h, `−${lab}`);
  });
}

// ---------------------------------------------------------------- electrostatics graphs

const shellE = (xr: number, top: string): Draw => one({ X: [0, 3.3], Y: [0, 1.25], x: "r", y: "E" }, (f, v) => {
  f.l(v(0, 0), v(1, 0), { w: 3 }).dash(v(1, 0), v(1, 1));
  plot(f, v, (r) => 1 / (r * r), 1, 3.2);
  tickX(f, v, 1, "R");
  if (xr === 3) tickX(f, v, 3, "3R");
  if (top) {
    f.dash(v(0, 1), v(1, 1)).t(v(1, 1).x + 8, v(1, 1).y + 2, top);
  }
  f.t(v(1.9, 0.5).x, v(1.9, 0.5).y, "E ∝ 1/r^2").t(v(0.5, 0).x, v(0.5, 0).y - 8, "E = 0", { a: "middle" });
});
const ES: Record<string, Draw> = {
  "e-1-over-r": one(Q1("r", "E"), (f, v) => {
    plot(f, v, (x) => 9 / x, 0.95, 9.6);
    f.t(v(3.4, 4.4).x, v(3.4, 4.4).y, "E ∝ 1/r");
  }),
  "e-1-over-x": one(Q1("x", "E"), (f, v) => {
    plot(f, v, (x) => 9 / x, 0.95, 9.6);
    f.t(v(3.4, 4.4).x, v(3.4, 4.4).y, "E ∝ 1/x");
  }),
  "shell-e-r": shellE(0, "q/4πε_0R^2"),
  "shell-e-3r": shellE(3, ""),
  "shell-e-plain": shellE(0, ""),
  "shell-v-r": one({ X: [0, 3.3], Y: [0, 1.25], x: "r", y: "V" }, (f, v) => {
    f.l(v(0, 1), v(1, 1), { w: 2 }).dash(v(1, 0), v(1, 1));
    plot(f, v, (r) => 1 / r, 1, 3.2);
    tickX(f, v, 1, "R");
    f.t(v(0.5, 1).x, v(0.5, 1).y - 8, "V constant", { a: "middle", size: 12 }).t(v(1.9, 0.66).x, v(1.9, 0.66).y, "V ∝ 1/r");
  }),
  "k-lambda": one(Q1("λ", "K"), line()),
  "torque-theta": one({ X: [0, 6.8], Y: [-1.2, 1.2], x: "θ", y: "τ" }, (f, v) => {
    plot(f, v, Math.sin, 0, 2 * PI, { n: 160 });
    ticksBelow(f, v, WT, -1.2);
    tickY(f, v, 1, "pE");
    tickY(f, v, -1, "−pE");
  }),
  "e-x-steps": one({ X: [0, 3.5], Y: [-1.4, 1.4], x: "x", y: "E" }, (f, v) => {
    steps(f, v, [[0, 1, -1], [1, 2, 0], [2, 3, 1]]);
    f.dash(v(3, 1), v(3, 0));
    for (const x of [1, 2, 3]) tickX(f, v, x, String(x), { dx: 6 });
  }),
  "v-d-line": one(Q1("d", "V"), line()),
  "resistor-decay": one({ X: [0, 6.8], Y: [0, 1.15], x: "Time (s)", y: "Voltage (V)" }, (f, v) => {
    plot(f, v, (t) => Math.exp(-t), 0, 5.4);
    tickX(f, v, 5, "T");
    f.t(v(0, 1).x - 6, v(0, 1).y + 4, "ε", { a: "end" });
  }),
  "u-x-unstable": one({ X: [-1.05, 1.05], Y: [-6, 0.6], x: "x", y: "U" }, (f, v) => {
    // U = -(kq^2)[1/(d - x) + 1/(d + x)], d = 1
    plot(f, v, (x) => -2 / (1 - x * x), -0.805, 0.805, { n: 180 });
    f.dash(v(-1, 0), v(-1, -6)).dash(v(1, 0), v(1, -6)).dot(v(0, -2), 3);
    tickX(f, v, -1, "−d", { dy: -8, dx: 4 });
    tickX(f, v, 1, "d", { dy: -8, dx: -4 });
    f.t(v(0, -2).x + 10, v(0, -2).y - 8, "−2q^2/(4πε_0d)");
  }, 236),
  "u-z-ring": one({ X: [-4, 4], Y: [-1.2, 0.15], x: "z", y: "U" }, (f, v) => {
    plot(f, v, (z) => -1 / Math.sqrt(1 + z * z), -3.9, 3.9, { n: 180 });
    f.dot(v(0, -1), 3).t(v(0, -1).x + 12, v(0, -1).y + 14, "−qQ/(4πε_0R)");
  }, 220),
  "b-between-wires": one({ X: [0, 1.12], Y: [-5, 5], x: "x", y: "B" }, (f, v) => {
    // Equal currents the same way: B = k[1/x - 1/(d - x)], zero midway.
    plot(f, v, (x) => 0.5 * (1 / x - 1 / (1 - x)), 0.1, 0.9, { n: 160 });
    f.dash(v(1, -5), v(1, 5));
    tickX(f, v, 0.5, "d/2", { dx: 13, dy: -8 });
    tickX(f, v, 1, "d", { dx: 9 });
  }, 236),
};

// ---------------------------------------------------------------- modern physics graphs

/** Photocurrent against collector potential: zero at -V0, rising, saturating at Is. */
const photo = (Is: number, V0: number) => (V: number) => Is * (1 - Math.exp(-(V + V0) / 1.25));
const photoGraph = (o: { curves: [number, number, string][]; stops: [number, string][]; x?: string; y?: string }): Draw => one({ X: [-4.6, 8], Y: [0, 10], x: o.x ?? "Collector plate potential", y: o.y ?? "Photocurrent" }, (f, v) => {
  for (const [Is, V0, lab] of o.curves) {
    plot(f, v, photo(Is, V0), -V0, 7.6, { n: 140 });
    if (lab) f.t(v(7.7, Is).x + 4, v(7.7, Is).y + 4, lab);
  }
  for (const [V0, l] of o.stops) tickX(f, v, -V0, l);
}, 226);
const nTheta = (log: boolean): Draw => one({ X: [0, 190], Y: [0, 10.5], low: true, x: "Scattering angle θ (degrees)", y: log ? "N (log scale)" : "Number of scattered particles N" }, (f, v) => {
  // Rutherford: N is proportional to 1/sin^4(theta/2).
  const N = (t: number) => 1 / Math.sin(deg(t / 2)) ** 4;
  if (log) plot(f, v, (t) => 1 + (9 * Math.log10(N(t))) / Math.log10(N(9)), 9, 180, { n: 160 });
  else plot(f, v, (t) => (9.8 * N(t)) / N(24), 24, 180, { n: 200 });
  for (const x of [90, 180]) tickX(f, v, x, `${x}°`);
}, 230);
/** Binding energy per nucleon (MeV) of real nuclides. */
const BE: [number, number][] = [[2, 1.11], [3, 2.83], [4, 7.07], [6, 5.33], [9, 6.46], [12, 7.68], [14, 7.48], [16, 7.98], [20, 8.03], [24, 8.26], [32, 8.49], [40, 8.55], [56, 8.79], [75, 8.7], [90, 8.71], [110, 8.55], [130, 8.44], [150, 8.27], [170, 8.1], [190, 7.96], [208, 7.87], [238, 7.57]];
const beCurve: Draw = one({ X: [0, 262], Y: [0, 10.4], low: true, x: "Mass number (A)", y: "Binding energy per nucleon (MeV)" }, (f, v) => {
  const light = BE.filter(([A]) => A <= 16);
  f.curve([...light, ...spline(BE.filter(([A]) => A >= 16)).slice(1)].map(([x, y]) => v(x, y)));
  for (const x of [50, 100, 150, 200, 250]) tickX(f, v, x, String(x));
  for (const y of [2, 4, 6, 8, 10]) tickY(f, v, y, String(y));
  const mark = (A: number, y: number, lab: string, dx: number, dy: number, a: "start" | "middle" | "end" = "start") => f.dot(v(A, y), 2.6).t(v(A, y).x + dx, v(A, y).y + dy, lab, { size: 12, a });
  mark(2, 1.11, "^2H", 7, 4);
  mark(4, 7.07, "^4He", 24, 34);
  mark(12, 7.68, "^{12}C", 20, 23);
  f.l(v(4, 7.07), add(v(4, 7.07), pt(22, 28)), { w: 0.7, colour: GREY }).l(v(12, 7.68), add(v(12, 7.68), pt(18, 17)), { w: 0.7, colour: GREY });
  mark(16, 7.98, "^{16}O", 12, 9);
  mark(56, 8.79, "^{56}Fe", 0, -8, "middle");
  mark(238, 7.57, "^{238}U", 0, 18, "middle");
  f.t(v(17, 3.6).x, v(17, 3.6).y, "fusion of light nuclei", { size: 12 }).t(v(172, 6.2).x, v(172, 6.2).y, "fission of heavy nuclei", { size: 12, a: "middle" });
}, 270);
const nucleonU = (lab: string, mev: boolean): Draw => (m) => {
  const f = m(262);
  const v = axes(f, { x: 74, y: 34, w: 282, h: 196 }, { X: [0, 3.5], Y: [-125, 125], x: mev ? "r (fm)" : "Separation r", y: mev ? "Potential energy (MeV)" : "Potential energy U" });
  // Morse well: minimum -100 at r0 = 0.8, repulsive core, zero at large r.
  const U = (r: number) => 100 * ((1 - Math.exp(-2.7 * (r - 0.8))) ** 2 - 1);
  plot(f, v, U, 0.465, 3.1, { n: 200 });
  f.dash(v(0.8, 0), v(0.8, -100)).dot(v(0.8, -100), 3);
  f.t(v(0.8, 0).x + 2, v(0.8, 0).y - 8, lab);
  if (mev) {
    tickY(f, v, -100, "−100");
    tickY(f, v, 100, "100");
    ticksBelow(f, v, [[1, "1"], [2, "2"], [3, "3"]], -125);
  }
  f.t(v(0.62, 96).x + 8, v(0.62, 96).y, "repulsive (r < r_0)", { size: 12 }).t(v(1.5, -62).x, v(1.5, -62).y, "attractive (r > r_0)", { size: 12 });
  return f;
};
const MODERN: Record<string, Draw> = {
  "lambda-inv-root-v": one(Q1("1/√V", "λ"), line(0.85, "slope = h/√(2mq)", [5.4, 3])),
  "lambda-root-v": one(Q1("√V", "λ"), (f, v) => {
    plot(f, v, (x) => 9 / x, 0.95, 9.6);
    f.t(v(3.3, 4.4).x, v(3.3, 4.4).y, "λ ∝ 1/√V");
  }),
  "lambda-v": one(Q1("V", "λ"), (f, v) => {
    plot(f, v, (x) => 5.4 / Math.sqrt(x), 0.32, 9.6, { n: 160 });
    f.t(v(3.6, 4.4).x, v(3.6, 4.4).y, "λ ∝ 1/√V");
  }),
  "lambda-e": one(Q1("E", "λ"), (f, v) => {
    plot(f, v, (x) => 5.4 / Math.sqrt(x), 0.32, 9.6, { n: 160 });
    f.t(v(3.6, 4.4).x, v(3.6, 4.4).y, "λ ∝ 1/√E");
  }),
  "lambda-p": one(Q1("p", "λ"), (f, v) => {
    plot(f, v, (x) => 9 / x, 0.95, 9.6);
    f.t(v(3.3, 4.4).x, v(3.3, 4.4).y, "λ = h/p");
  }),
  "photo-i1-lt-i2": photoGraph({ curves: [[4.6, 2.4, "I_1"], [8, 2.4, "I_2"]], stops: [[2.4, "−V_0"]], x: "Anode potential" }),
  "photo-i1-gt-i2": photoGraph({ curves: [[8, 2.4, "I_1"], [4.6, 2.4, "I_2"]], stops: [[2.4, "−V_0"]], x: "Anode potential", y: "Photoelectric current" }),
  "photo-one": photoGraph({ curves: [[7.4, 2.4, ""]], stops: [[2.4, "−V_0"]] }),
  "photo-one-anode": photoGraph({ curves: [[7.4, 2.4, ""]], stops: [[2.4, "−V_0"]], x: "Anode potential" }),
  "photo-three-intensities": photoGraph({ curves: [[3.6, 2.4, "I_1"], [6, 2.4, "I_2"], [8.6, 2.4, "I_3"]], stops: [[2.4, "−V_0"]] }),
  "photo-three-frequencies": (m) => {
    const f = photoGraph({ curves: [[7.4, 1.4, ""], [7.4, 2.7, ""], [7.4, 4.1, ""]], stops: [[1.4, "−V_1"], [2.7, "−V_2"], [4.1, "−V_3"]] })(m);
    // The curves are named where they are apart.
    const v: Map2 = (x, y) => pt(66 + ((x + 4.6) / 12.6) * 290, 32 + 152 - (y / 10) * 152);
    f.t(v(-0.75, 1.7).x, v(-0.75, 1.7).y, "ν_1", { a: "middle" }).t(v(-1.75, 3).x, v(-1.75, 3).y, "ν_2", { a: "middle" }).t(v(-3.05, 4.4).x, v(-3.05, 4.4).y, "ν_3", { a: "middle" });
    f.t(v(5.2, 8.6).x, v(5.2, 8.6).y, "same saturation current", { a: "middle", size: 12 });
    return f;
  },
  "photo-nu-2nu": (m) => {
    const f = photoGraph({ curves: [[7.4, 1.5, ""], [7.4, 3.7, ""]], stops: [], x: "Anode potential" })(m);
    const v: Map2 = (x, y) => pt(66 + ((x + 4.6) / 12.6) * 290, 32 + 152 - (y / 10) * 152);
    f.t(v(-0.55, 1.6).x, v(-0.55, 1.6).y, "ν", { a: "middle" }).t(v(-2.9, 4.6).x, v(-2.9, 4.6).y, "2ν", { a: "middle" }).t(v(5.2, 8.6).x, v(5.2, 8.6).y, "same saturation current", { a: "middle", size: 12 });
    return f;
  },
  "photo-current-intensity": one(Q1("Intensity of light", "Photoelectric current"), line()),
  "v0-nu": one({ X: [0, 10], Y: [-4.2, 7], x: "ν", y: "V_0" }, (f, v) => {
    f.l(v(3.6, 0), v(9.4, 5.8), { w: 1.8 }).dash(v(3.6, 0), v(0, -3.6));
    f.t(v(3.6, 0).x + 5, v(3.6, 0).y + 17, "ν_0").t(v(0, -3.6).x - 6, v(0, -3.6).y + 4, "−hν_0/e", { a: "end", size: 12 }).t(v(7, 2.5).x, v(7, 2.5).y, "slope = h/e");
  }, 230),
  "ek-nu": one({ X: [0, 10], Y: [-4.2, 7], x: "ν", y: "E_k" }, (f, v) => {
    f.l(v(3.6, 0), v(9.4, 5.8), { w: 1.8 }).dash(v(3.6, 0), v(0, -3.6));
    f.t(v(3.6, 0).x + 5, v(3.6, 0).y + 17, "ν_0").t(v(0, -3.6).x - 6, v(0, -3.6).y + 4, "−φ_0", { a: "end" }).t(v(7, 2.5).x, v(7, 2.5).y, "slope = h");
  }, 230),
  "kmax-nu": one({ X: [0, 10], Y: [0, 7], low: true, x: "Frequency", y: "K_{max}" }, (f, v) => {
    f.l(v(2.4, 0), v(9.2, 6.12), { w: 1.8 });
    const K = (x: number) => 0.9 * (x - 2.4);
    for (const [x, l] of [[4.2, "ν"], [8.4, "2ν"]] as const) {
      f.dash(v(x, 0), v(x, K(x))).dash(v(0, K(x)), v(x, K(x)));
      tickX(f, v, x, l);
    }
    tickX(f, v, 2.4, "ν_0");
    f.t(v(5.6, 2).x + 8, v(5.6, 2).y, "slope = h");
  }, 230),
  "nu-v0": one({ X: [-4.4, 7], Y: [0, 10], x: "V_0", y: "ν" }, (f, v) => {
    f.l(v(0, 3.6), v(5.8, 9.4), { w: 1.8 }).dash(v(0, 3.6), v(-3.6, 0));
    tickX(f, v, -3.6, "−φ_0/e");
    f.t(v(0, 3.6).x + 8, v(0, 3.6).y + 8, "ν_0");
  }, 230),
  "n-theta": nTheta(false),
  "n-theta-log": nTheta(true),
  "rn-n": one({ X: [0, 3.5], Y: [0, 10.6], x: "n", y: "r_n" }, (f, v) => {
    plot(f, v, (n) => n * n, 0, 3.22);
    for (const n of [1, 2, 3]) {
      f.dash(v(n, 0), v(n, n * n)).dash(v(0, n * n), v(n, n * n)).dot(v(n, n * n), 3);
      tickX(f, v, n, String(n));
      tickY(f, v, n * n, n === 1 ? "r_1" : `${n * n}r_1`);
    }
  }, 236),
  "be-curve": beCurve,
  "nucleon-u": nucleonU("r_0", false),
  "nucleon-u-08": nucleonU("r_0 ≈ 0.8 fm", false),
  "nucleon-u-mev": nucleonU("r_0 ≈ 0.8 fm", true),
  "sigma-t": one(Q1("Temperature T", "Conductivity σ"), (f, v) => plot(f, v, (x) => (x ? 9 * Math.exp(22 / 9.6 - 22 / x) : 0), 0, 9.6)),
  "barrier-v-x": one({ X: [0, 10], Y: [0, 6], x: "x", y: "V(x)" }, (f, v) => {
    const s = (c: number, w: number, h: number) => (x: number) => (x <= c - w ? 0 : x >= c + w ? h : x < c ? (h / 2) * ((x - c + w) / w) ** 2 : h - (h / 2) * ((c + w - x) / w) ** 2);
    plot(f, v, s(5, 1, 2.4), 0, 9.4, { n: 200 });
    plot(f, v, s(5, 1.9, 5), 0, 9.4, { n: 200, dash: true });
    f.t(v(6.2, 2.4).x, v(6.2, 2.4).y + 17, "unbiased (0.7 V)", { size: 12 }).t(v(6.9, 5).x - 12, v(6.9, 5).y + 17, "reverse biased", { size: 12 });
  }),
};

// ---------------------------------------------------------------- wave optics

const sinc2 = (x: number) => (Math.abs(x) < 1e-9 ? 1 : (Math.sin(x) / x) ** 2);
/** Single-slit intensity; u in units of lambda/a. */
const slitGraph = (o: { x: string; y: string; ticks: [number, string][]; to: number }): Draw => (m) => {
  const f = m(232);
  const v = axes(f, { x: 30, y: 34, w: 352, h: 150 }, { X: [-o.to, o.to], Y: [0, 1.08], x: o.x, y: o.y, O: false, low: o.x.length > 2 });
  plot(f, v, (u) => sinc2(PI * u), -o.to + 0.05, o.to - 0.05, { n: 420 });
  for (const [u, l] of o.ticks) tickX(f, v, u, l, { dy: 17 });
  f.t(v(0.55, 0.62).x, v(0.55, 0.62).y, "central maximum", { size: 12 }).t(v(1.45, 0.16).x, v(1.45, 0.16).y, "secondary maxima", { size: 12 });
  f.t(v(0, 0).x, v(0, 0).y + 17, "0", { a: "middle", size: 12 });
  return f;
};
const lam = (k: number): [number, string][] => Array.from({ length: k }, (_, i) => i + 1).flatMap((i): [number, string][] => [[i, `${i > 1 ? i : ""}λ/a`], [-i, `−${i > 1 ? i : ""}λ/a`]]);

interface Front {
  /** Angle of incidence and of refraction / reflection, degrees. */
  i: number;
  r: number;
  reflect?: boolean;
  S?: [string, string];
  E?: string;
  media?: [string, string];
  bc?: string;
  ae?: string;
  normals?: [string, string];
  /** Names of a later position of the reflected wavefront. */
  later?: [string, string];
}
/** Huygens' construction: B travels to C while the wavelet from A reaches E; CE is the new wavefront. */
const front = (o: Front): Draw => (m) => {
  const f = m(o.reflect ? 244 : 286);
  const y = o.reflect ? 206 : 140; // room above for the later wavefront
  const A = pt(o.reflect ? 120 : 150, y);
  const C = pt(o.reflect ? 310 : 300, y);
  const AC = C.x - A.x;
  const inc = pt(Math.sin(deg(o.i)), Math.cos(deg(o.i)));
  const out = pt(Math.sin(deg(o.r)), (o.reflect ? -1 : 1) * Math.cos(deg(o.r)));
  const B = add(C, inc, -AC * Math.sin(deg(o.i)));
  const R = AC * Math.sin(deg(o.r));
  const E = add(A, out, R);
  f.l(pt(40, y), pt(396, y), { w: 2 });
  if (o.reflect) f.hatch(pt(40, y), pt(396, y), pt(0, 1), 9);
  // Wavelets: about A (radius AE) and, half-way, about the midpoint.
  const a0 = dirOf(A, E);
  const wavelet = (c: Pt, r: number) => {
    const pts: Pt[] = [];
    for (let k = -46; k <= 46; k += 2) {
      const a = a0 + k;
      if (o.reflect ? a > 2 && a < 178 : a < -2 && a > -178) pts.push(polar(c, r, a));
    }
    f.curve(pts, { w: 1.1, colour: GREY });
  };
  wavelet(A, R);
  if (!o.reflect) wavelet(lerp(A, C, 0.5), R / 2);
  f.ray([add(A, inc, -96), A], 0.42).ray([add(B, inc, o.reflect ? -34 : -46), B], 0.6).ray([B, C], 0.5);
  const M = lerp(A, C, 0.5);
  const Bm = lerp(A, B, 0.5);
  if (!o.reflect) f.ray([add(Bm, inc, -60), Bm], 0.5).l(Bm, M);
  f.ray([A, E], 0.5).ray([E, add(E, out, o.later ? 66 : o.reflect ? 34 : 50)], 0.6).ray([C, add(C, out, o.later ? 72 : 62)], 0.6);
  const Em = lerp(C, E, 0.5);
  if (!o.reflect) f.l(M, Em).ray([Em, add(Em, out, 50)], 0.6);
  f.l(A, B, { w: 2.6 }).l(C, E, { w: 2.6 });
  const L = o.reflect ? 126 : 74;
  f.dash(pt(A.x, y - L), pt(A.x, y + (o.reflect ? 0 : L))).dash(pt(C.x, y - L), pt(C.x, y + (o.reflect ? 0 : L)));
  f.square(B, unit(sub(A, B)), unit(sub(C, B)), 7).square(E, unit(sub(A, E)), unit(sub(C, E)), 7);
  f.arc(A, 34, 0, dirOf(A, B), "i", 9).arc(A, 30, 90, 90 + o.i, "i", 9);
  const e = dirOf(C, E);
  f.arc(C, 34, Math.min(180, (e + 360) % 360), Math.max(180, (e + 360) % 360), "r", 9);
  f.arc(C, 30, o.reflect ? 90 - o.r : 270, o.reflect ? 90 : 270 + o.r, "r", 9);
  f.t(A.x - 9, y + 16, "A", { a: "middle" }).t(B.x + 2, B.y - 9, "B", { a: "middle" }).t(C.x + 9, y + (o.reflect ? 16 : -6), "C", { a: "middle" });
  f.t(E.x + (o.reflect ? -4 : -7), E.y + (o.reflect ? -9 : 15), o.E ?? "E", { a: "middle" });
  if (o.later) {
    const [a, c] = [add(E, out, 52), add(C, out, 52)];
    f.l(a, c, { w: 2.6 }).t(a.x - 8, a.y - 2, o.later[0], { a: "end" }).t(c.x + 9, c.y + 4, o.later[1]);
  }
  if (o.S) f.t(36, y + 5, o.S[0], { a: "end" }).t(400, y + 5, o.S[1]);
  if (o.media) f.t(8, y - 12, o.media[0], { size: 12 }).t(8, y + 22, o.media[1], { size: 12 });
  if (o.normals) f.t(A.x, y - L - 5, o.normals[0], { a: "middle" }).t(C.x, y - L - 5, o.normals[1], { a: "middle" });
  const bc = lerp(B, C, 0.42);
  if (o.bc) f.t(bc.x + 9, bc.y + 2, o.bc, { size: 12 });
  const ae = lerp(A, E, 0.62);
  if (o.ae) f.t(ae.x - 9, ae.y + (o.reflect ? -4 : 10), o.ae, { size: 12, a: "end" });
  return f;
};
const snell = (i: number, k: number) => (Math.asin(k * Math.sin(deg(i))) * 180) / PI;
const RARER_TO_DENSER: Front = { i: 42, r: snell(42, 1 / 1.5) };
const DENSER_TO_RARER: Front = { i: 28, r: snell(28, 1.5) };
const REFLECT: Front = { i: 36, r: 36, reflect: true };

function lensFront(m: Mk): Fig {
  const f = m(190);
  const y = 92;
  const x = 170;
  const F = pt(364, y);
  f.l(pt(8, y), pt(412, y), { w: 1, colour: GREY });
  lensShape(f, x, y, 66, 13);
  for (const a of [44, 74, 104]) f.l(pt(a, y - 56), pt(a, y + 56), { w: 2 });
  for (const h of [-46, 46]) f.ray([pt(14, y + h), pt(x, y + h)], 0.36).ray([pt(x, y + h), F], 0.62);
  for (const r of [160, 118, 76, 38]) {
    const th = (Math.atan(50 / (F.x - x)) * 180) / PI;
    const pts: Pt[] = [];
    for (let k = -10; k <= 10; k++) pts.push(polar(F, r, 180 + (k * th) / 10));
    f.curve(pts, { w: 2 });
  }
  f.dot(F).t(F.x + 4, y + 18, "F", { a: "middle" });
  f.dim(pt(x, 152), pt(F.x, 152), "f").l(pt(F.x, y + 24), pt(F.x, 156), { w: 0.7, dash: true, colour: GREY });
  f.t(74, 22, "plane wavefronts", { a: "middle", size: 12 }).t(292, 22, "spherical wavefronts", { a: "middle", size: 12 }).t(x, 178, "convex lens", { a: "middle", size: 12 });
  return f;
}
function mirrorFront(m: Mk): Fig {
  const f = m(230);
  const y = 112;
  const R = 270;
  const P = pt(360, y);
  const C = pt(P.x - R, y);
  const F = pt(P.x - R / 2, y);
  f.l(pt(8, y), pt(400, y), { w: 1, colour: GREY });
  mirrorArc(f, C, R, 0, 92, "out");
  for (const a of [40, 66, 92]) f.l(pt(a, y - 74), pt(a, y + 74), { w: 2 });
  for (const h of [-66, 66]) {
    const M = pt(C.x + Math.sqrt(R * R - h * h), y + h);
    f.ray([pt(10, y + h), M], 0.45).ray([M, F], 0.55);
  }
  // Reflected spherical wavefronts, centred on F: radius R/2 as it leaves the mirror, then smaller.
  for (const r of [R / 2, 96, 58]) {
    const pts: Pt[] = [];
    for (let k = -10; k <= 10; k++) pts.push(polar(F, r, k * 3));
    f.curve(pts, { w: 2, dash: r === R / 2 });
  }
  f.dot(F).dot(C).t(F.x - 2, y + 18, "F", { a: "middle" }).t(C.x + 9, y + 18, "C", { a: "middle" });
  f.dim(pt(F.x, 214), pt(P.x, 214), "R/2").l(pt(F.x, y + 24), pt(F.x, 218), { w: 0.7, dash: true, colour: GREY }).l(pt(P.x, y + 6), pt(P.x, 218), { w: 0.7, dash: true, colour: GREY });
  f.t(66, 24, "plane wavefronts", { a: "middle", size: 12 }).t(262, 24, "spherical wavefronts", { a: "middle", size: 12 });
  return f;
}
function prismFront(m: Mk): Fig {
  const f = m(206);
  // Thin prism, apex up: every ray is turned by delta = (n - 1)A towards the base.
  const y = 96;
  const A = 24;
  const d = 12;
  const top = pt(190, 30);
  const half = 130 * Math.tan(deg(A / 2));
  f.shape([top, pt(190 - half, 160), pt(190 + half, 160)], "#f1f3f5", BLACK);
  for (const a of [42, 74, 106]) f.l(pt(a, y - 48), pt(a, y + 48), { w: 2 });
  const dir = pt(Math.cos(deg(d)), Math.sin(deg(d)));
  const nrm = pt(-dir.y, dir.x);
  for (const h of [-38, 0, 38]) {
    const t = (y + h - 30) * Math.tan(deg(A / 2));
    const a = pt(190 - t, y + h);
    const b = pt(190 + t, y + h + t * Math.tan(deg(d / 2)) * 2 * 0.9);
    f.ray([pt(14, y + h), a], 0.36).l(a, b).ray([b, add(b, dir, 150 - t)], 0.88);
  }
  for (const s of [66, 98, 130]) {
    const c = add(pt(204, y + 4), dir, s);
    f.l(add(c, nrm, -48), add(c, nrm, 48), { w: 2 });
  }
  f.t(74, 34, "plane wavefronts", { a: "middle", size: 12 }).t(320, 50, "tilted plane wavefronts", { a: "middle", size: 12 }).t(190, 180, "thin prism", { a: "middle", size: 12 });
  return f;
}
function propagate(m: Mk): Fig {
  const f = m(224);
  const [x1, x2] = [150, 220];
  f.l(pt(x1, 24), pt(x1, 184), { w: 2.4 }).l(pt(x2, 24), pt(x2, 184), { w: 2.4 });
  for (const y of [54, 79, 104, 129, 154]) {
    f.dot(pt(x1, y), 3);
    const pts: Pt[] = [];
    for (let a = -44; a <= 44; a += 4) pts.push(polar(pt(x1, y), x2 - x1, a));
    f.curve(pts, { w: 1, colour: GREY });
    f.ray([pt(70, y), pt(x1, y)], 0.5).ray([pt(x1, y), pt(x2, y)], 0.45).ray([pt(x2, y), pt(300, y)], 0.6);
  }
  f.t(x1, 204, "t_1", { a: "middle" }).t(x2, 204, "t_2", { a: "middle" });
  f.t(312, 66, "new wavefront:", { size: 12 }).t(312, 82, "common tangent", { size: 12 }).t(312, 98, "to the wavelets", { size: 12 });
  f.t(8, 106, "wavelet", { size: 12 }).t(8, 122, "sources", { size: 12 });
  return f;
}
function slitScreen(m: Mk): Fig {
  const f = m(236);
  const y = 112;
  for (const a of [26, 44, 62]) f.l(pt(a, y - 40), pt(a, y + 40), { w: 1.8 });
  f.l(pt(10, y), pt(88, y), { arrow: "end" });
  f.l(pt(96, 14), pt(96, y - 11), { w: 4 }).l(pt(96, y + 11), pt(96, 210), { w: 4 });
  f.l(pt(264, 14), pt(264, 210), { w: 2.4 }).dash(pt(96, y), pt(410, y));
  const pts: Pt[] = [];
  for (let k = -300; k <= 300; k++) pts.push(pt(268 + 118 * sinc2((k * PI) / 100), y + (k * 32) / 100));
  f.curve(pts);
  for (const s of [-1, 1]) f.ray([pt(96, y), pt(264, y + s * 32)], 0.55);
  f.t(44, 60, "incoming", { a: "middle", size: 12 }).t(44, 172, "plane wave", { a: "middle", size: 12 }).t(96, 228, "slit", { a: "middle", size: 12 }).t(264, 228, "viewing screen", { a: "middle", size: 12 });
  f.t(338, 74, "broad central", { size: 12 }).t(338, 90, "maximum", { size: 12 }).t(300, 170, "weaker side maxima", { size: 12 });
  return f;
}
const WAVE: Record<string, Draw> = {
  "front-reflect-mn": front({ ...REFLECT, S: ["M", "N"], bc: "vτ", ae: "vτ" }),
  "front-reflect-mn-t": front({ ...REFLECT, S: ["M", "N"], bc: "vt", ae: "vt" }),
  "front-reflect-later": front({ ...REFLECT, S: ["M", "N"], E: "D", later: ["A′", "B′"], bc: "vt", ae: "vt" }),
  "front-reflect-xy": front({ ...REFLECT, S: ["X", "Y"], E: "D", normals: ["N_1", "N_2"] }),
  "front-refract-denser": front({ ...RARER_TO_DENSER, S: ["P", "P′"], media: ["Medium 1 (v_1)", "Medium 2 (v_2)"], bc: "v_1τ", ae: "v_2τ" }),
  "front-refract-denser-t": front({ ...RARER_TO_DENSER, media: ["Medium 1 (v_1)", "Medium 2 (v_2)"], bc: "v_1t", ae: "v_2t" }),
  "front-refract-rarer": front({ ...DENSER_TO_RARER, S: ["P", "P′"], media: ["denser (v_1)", "rarer (v_2)"], bc: "v_1τ", ae: "v_2τ" }),
  "front-refract-rarer-t": front({ ...DENSER_TO_RARER, media: ["denser (v_1)", "rarer (v_2)"], bc: "v_1t", ae: "v_2t" }),
  "front-refract-medium-i-ii": front({ ...DENSER_TO_RARER, S: ["P", "P′"], media: ["Medium I (denser)", "Medium II (rarer)"], bc: "v_1τ", ae: "v_2τ" }),
  "front-refract-p1p2": front({ ...DENSER_TO_RARER, S: ["P_1", "P_2"], media: ["(1) denser", "(2) rarer"] }),
  "front-lens": lensFront,
  "front-mirror": mirrorFront,
  "front-prism": prismFront,
  "front-propagate": propagate,
  "slit-theta-2": slitGraph({ x: "θ", y: "I", ticks: lam(2), to: 2.8 }),
  "slit-theta-3": slitGraph({ x: "θ", y: "Intensity (I)", ticks: lam(3), to: 3.7 }),
  "slit-phase": slitGraph({ x: "Phase angle φ", y: "Intensity I", ticks: [[1, "2π"], [2, "4π"], [-1, "−2π"], [-2, "−4π"]], to: 2.8 }),
  "slit-position": slitGraph({ x: "x (position on the screen)", y: "I", ticks: [], to: 2.8 }),
  "slit-screen": slitScreen,
  "ydse-path": (m) => {
    const f = m(214);
    const v = axes(f, { x: 30, y: 36, w: 352, h: 126 }, { X: [-3.6, 3.6], Y: [0, 1.1], low: true, x: "Path difference", y: "Intensity", O: false });
    plot(f, v, (u) => Math.cos(PI * u) ** 2, -3.5, 3.5, { n: 420 });
    for (const u of [-3, -2, -1, 0, 1, 2, 3]) tickX(f, v, u, u === 0 ? "0" : `${u < 0 ? "−" : ""}${Math.abs(u) > 1 ? Math.abs(u) : ""}λ`, { dy: 15 });
    f.dash(v(-3.5, 1), v(3.5, 1)).t(v(3.5, 1).x + 2, v(3.5, 1).y - 6, "I_{max}", { a: "end" });
    return f;
  },
  "ydse-y": (m) => {
    const f = m(214);
    const v = axes(f, { x: 30, y: 36, w: 352, h: 126 }, { X: [-2.6, 2.6], Y: [0, 1.1], low: true, x: "y (position on the screen)", y: "I", O: false });
    plot(f, v, (u) => Math.cos(PI * u) ** 2, -2.5, 2.5, { n: 420 });
    for (const u of [-2, -1, 0, 1, 2]) tickX(f, v, u, u === 0 ? "0" : `${u < 0 ? "−" : ""}${Math.abs(u) > 1 ? Math.abs(u) : ""}β`, { dy: 15 });
    f.dash(v(-2.5, 1), v(2.5, 1)).t(v(2.5, 1).x + 2, v(2.5, 1).y - 6, "4I_0", { a: "end" });
    return f;
  },
};

export const GRAPHS: Record<string, Draw> = { ...CURRENT, ...AC, ...EMI, ...ES, ...MODERN, ...WAVE };
