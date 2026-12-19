/**
 * TUTOR-VISUAL-1 V6 — the deterministic geometry behind the tutor's drawings (pure, no DOM).
 *
 * The server has already validated the spec (server/services/tutorDrawSpec.cjs: kind allowed for the
 * chapter, values from the student's numbers, the mathematics possible). This module turns a spec into
 * SVG primitives in a fixed 320 x 240 view box. It re-checks what it relies on: any non-finite number ->
 * null, and the component then shows nothing and says so. No randomness, no approximation of the maths
 * beyond floating point; labels print the exact computed values, rounded for reading only.
 */

export type DrawSpec = Record<string, unknown> & { kind: string };

export type Prim =
  | { t: "line"; x1: number; y1: number; x2: number; y2: number; cls?: string }
  | { t: "path"; d: string; cls?: string }
  | { t: "circle"; cx: number; cy: number; r: number; cls?: string }
  | { t: "rect"; x: number; y: number; w: number; h: number; cls?: string }
  | { t: "text"; x: number; y: number; s: string; cls?: string; anchor?: "start" | "middle" | "end" };

export interface Drawing {
  title: string;
  prims: Prim[];
  /** One-line facts the drawing shows (computed, rounded for reading). */
  facts: string[];
}

export const VIEW_W = 320;
export const VIEW_H = 240;
const PAD = 28;

const fin = (...v: number[]): boolean => v.every((x) => typeof x === "number" && Number.isFinite(x));
export const fmt = (n: number): string => {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
};
const num = (v: unknown): number => (typeof v === "number" ? v : NaN);
const arr = <T = unknown>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

/** A world box -> view-box mapper that keeps the aspect ratio (equal units on both axes) when `equal`. */
function mapper(xmin: number, xmax: number, ymin: number, ymax: number, equal: boolean) {
  const w = VIEW_W - 2 * PAD;
  const h = VIEW_H - 2 * PAD;
  let sx = w / (xmax - xmin || 1);
  let sy = h / (ymax - ymin || 1);
  if (equal) sx = sy = Math.min(sx, sy);
  const ox = PAD + (w - sx * (xmax - xmin)) / 2;
  const oy = PAD + (h - sy * (ymax - ymin)) / 2;
  return { X: (x: number) => ox + (x - xmin) * sx, Y: (y: number) => VIEW_H - (oy + (y - ymin) * sy), sx, sy };
}

function axes(m: ReturnType<typeof mapper>, xmin: number, xmax: number, ymin: number, ymax: number): Prim[] {
  const out: Prim[] = [];
  if (ymin <= 0 && ymax >= 0) out.push({ t: "line", x1: m.X(xmin), y1: m.Y(0), x2: m.X(xmax), y2: m.Y(0), cls: "ax" });
  if (xmin <= 0 && xmax >= 0) out.push({ t: "line", x1: m.X(0), y1: m.Y(ymin), x2: m.X(0), y2: m.Y(ymax), cls: "ax" });
  out.push({ t: "text", x: m.X(xmax) - 4, y: m.Y(0) - 4, s: "x", anchor: "end", cls: "lab" });
  out.push({ t: "text", x: m.X(0) + 4, y: m.Y(ymax) + 10, s: "y", cls: "lab" });
  return out;
}

function graph(s: DrawSpec): Drawing | null {
  const fns = arr<Record<string, number>>(s.fns);
  if (!fns.length) return null;
  const facts: string[] = [];
  const keyXs: number[] = [];
  const evals: Array<(x: number) => number> = [];
  for (const f of fns) {
    if (f.type === ("linear" as unknown as number)) {
      const { m, c } = f;
      if (!fin(m, c)) return null;
      evals.push((x) => m * x + c);
      keyXs.push(0);
      if (m !== 0) { keyXs.push(-c / m); facts.push(`y = ${fmt(m)}x ${c < 0 ? "−" : "+"} ${fmt(Math.abs(c))}: cuts the x-axis at x = ${fmt(-c / m)}, the y-axis at y = ${fmt(c)}`); }
      else facts.push(`y = ${fmt(c)}: a horizontal line`);
    } else {
      const { a, b, c } = f;
      if (!fin(a, b, c) || a === 0) return null;
      evals.push((x) => a * x * x + b * x + c);
      const vx = -b / (2 * a);
      const vy = a * vx * vx + b * vx + c;
      keyXs.push(vx, 0);
      const D = b * b - 4 * a * c;
      if (D > 0) {
        const r1 = (-b - Math.sqrt(D)) / (2 * a);
        const r2 = (-b + Math.sqrt(D)) / (2 * a);
        keyXs.push(r1, r2);
        facts.push(`Roots (x-intercepts): x = ${fmt(Math.min(r1, r2))} and x = ${fmt(Math.max(r1, r2))}`);
      } else if (D === 0) facts.push(`One repeated root: x = ${fmt(vx)} (the parabola touches the x-axis)`);
      else facts.push("No real roots: the parabola does not meet the x-axis");
      facts.push(`Vertex: (${fmt(vx)}, ${fmt(vy)}); y-intercept: ${fmt(c)}`);
    }
  }
  const xr = arr<number>(s.xRange);
  let xmin = xr.length === 2 ? num(xr[0]) : Math.min(...keyXs) - 2;
  let xmax = xr.length === 2 ? num(xr[1]) : Math.max(...keyXs) + 2;
  if (!fin(xmin, xmax) || xmin >= xmax) return null;
  if (xmin > 0) xmin = Math.min(xmin, -1);
  if (xmax < 0) xmax = Math.max(xmax, 1);
  const N = 120;
  const samples = evals.map((g) => Array.from({ length: N + 1 }, (_, i) => { const x = xmin + ((xmax - xmin) * i) / N; return [x, g(x)] as const; }));
  const ys = samples.flat().map((p) => p[1]).concat(0);
  let ymin = Math.min(...ys);
  let ymax = Math.max(...ys);
  if (!fin(ymin, ymax)) return null;
  if (ymax - ymin < 1) { ymax += 1; ymin -= 1; }
  const m = mapper(xmin, xmax, ymin, ymax, false);
  const prims: Prim[] = axes(m, xmin, xmax, ymin, ymax);
  for (const pts of samples) {
    prims.push({ t: "path", d: pts.map(([x, y], i) => `${i ? "L" : "M"}${m.X(x).toFixed(2)},${m.Y(y).toFixed(2)}`).join(" "), cls: "curve" });
  }
  // the computed roots and vertex, marked
  for (const f of fns) {
    if (f.type === ("linear" as unknown as number)) continue;
    const { a, b, c } = f;
    const D = b * b - 4 * a * c;
    const vx = -b / (2 * a);
    const vy = a * vx * vx + b * vx + c;
    prims.push({ t: "circle", cx: m.X(vx), cy: m.Y(vy), r: 3, cls: "pt" });
    prims.push({ t: "text", x: m.X(vx) + 5, y: m.Y(vy) + (a > 0 ? 12 : -6), s: `(${fmt(vx)}, ${fmt(vy)})`, cls: "lab" });
    if (D >= 0) {
      for (const r of [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)]) {
        prims.push({ t: "circle", cx: m.X(r), cy: m.Y(0), r: 3, cls: "pt" });
        prims.push({ t: "text", x: m.X(r), y: m.Y(0) - 6, s: fmt(r), anchor: "middle", cls: "lab" });
      }
    }
  }
  return { title: "Graph", prims, facts };
}

function coords(s: DrawSpec): Drawing | null {
  const pts = arr<{ label: string; x: number; y: number }>(s.points);
  if (!pts.length || !pts.every((p) => fin(p.x, p.y))) return null;
  const section = s.section as { from: string; to: string; m: number; n: number; label: string; x: number; y: number } | undefined;
  const all = section && fin(section.x, section.y) ? [...pts, { label: section.label, x: section.x, y: section.y }] : pts;
  const xs = all.map((p) => p.x).concat(0);
  const ys = all.map((p) => p.y).concat(0);
  const xmin = Math.min(...xs) - 1, xmax = Math.max(...xs) + 1, ymin = Math.min(...ys) - 1, ymax = Math.max(...ys) + 1;
  const m = mapper(xmin, xmax, ymin, ymax, true);
  const prims: Prim[] = axes(m, xmin, xmax, ymin, ymax);
  const at = (l: string) => all.find((p) => p.label === l);
  for (const seg of arr<[string, string]>(s.segments)) {
    const A = at(seg[0]);
    const B = at(seg[1]);
    if (A && B) prims.push({ t: "line", x1: m.X(A.x), y1: m.Y(A.y), x2: m.X(B.x), y2: m.Y(B.y), cls: "edge" });
  }
  const facts: string[] = [];
  for (const p of all) {
    prims.push({ t: "circle", cx: m.X(p.x), cy: m.Y(p.y), r: 3, cls: p === all[all.length - 1] && section ? "pt pt--key" : "pt" });
    prims.push({ t: "text", x: m.X(p.x) + 5, y: m.Y(p.y) - 5, s: `${p.label}(${fmt(p.x)}, ${fmt(p.y)})`, cls: "lab" });
  }
  if (section) facts.push(`${section.label} divides ${section.from}${section.to} in the ratio ${fmt(section.m)} : ${fmt(section.n)}: ${section.label}(${fmt(section.x)}, ${fmt(section.y)})`);
  return { title: "Coordinate plane", prims, facts };
}

function triangle(s: DrawSpec): Drawing | null {
  const [A, B, C] = arr<string>(s.labels);
  const a = num(s.a), b = num(s.b), c = num(s.c); // a = BC, b = CA, c = AB
  if (!fin(a, b, c) || !A || !B || !C) return null;
  // B at the origin, C on the x-axis, A from the law of cosines.
  const cosB = (a * a + c * c - b * b) / (2 * a * c);
  if (!(cosB > -1 && cosB < 1)) return null;
  const sinB = Math.sqrt(1 - cosB * cosB);
  const P = { B: [0, 0], C: [a, 0], A: [c * cosB, c * sinB] } as const;
  const xs = [0, a, P.A[0]], ys = [0, P.A[1]];
  const m = mapper(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), true);
  const v = (k: "A" | "B" | "C") => ({ x: m.X(P[k][0]), y: m.Y(P[k][1]) });
  const prims: Prim[] = [
    { t: "path", d: `M${v("A").x},${v("A").y} L${v("B").x},${v("B").y} L${v("C").x},${v("C").y} Z`, cls: "edge" },
    { t: "text", x: v("A").x, y: v("A").y - 6, s: A, anchor: "middle", cls: "lab lab--v" },
    { t: "text", x: v("B").x - 6, y: v("B").y + 12, s: B, anchor: "end", cls: "lab lab--v" },
    { t: "text", x: v("C").x + 6, y: v("C").y + 12, s: C, cls: "lab lab--v" },
  ];
  const mid = (p: { x: number; y: number }, q: { x: number; y: number }) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const lab = (p: { x: number; y: number }, s2: string) => prims.push({ t: "text", x: p.x, y: p.y, s: s2, anchor: "middle", cls: "lab lab--side" });
  const unit = typeof s.unit === "string" ? ` ${s.unit}` : "";
  lab(mid(v("B"), v("C")), `${fmt(a)}${unit}`);
  lab(mid(v("C"), v("A")), `${fmt(b)}${unit}`);
  lab(mid(v("A"), v("B")), `${fmt(c)}${unit}`);
  const deg = (x: number) => (Math.acos(x) * 180) / Math.PI;
  const angA = deg((b * b + c * c - a * a) / (2 * b * c));
  const angB = deg(cosB);
  const angC = 180 - angA - angB;
  return {
    title: `Triangle ${A}${B}${C}`,
    prims,
    facts: [`${A}${B} = ${fmt(c)}, ${B}${C} = ${fmt(a)}, ${C}${A} = ${fmt(b)}`, `∠${A} = ${fmt(angA)}°, ∠${B} = ${fmt(angB)}°, ∠${C} = ${fmt(angC)}°`],
  };
}

function circle(s: DrawSpec): Drawing | null {
  const r = num(s.r);
  if (!fin(r) || r <= 0) return null;
  const O = String(s.center || "O");
  const t = s.tangentFrom as { d: number; label: string; length: number } | undefined;
  const d = t ? num(t.d) : 0;
  const xmax = t ? d + r * 0.3 : r * 1.3;
  const m = mapper(-r * 1.3, xmax, -r * 1.3, r * 1.3, true);
  const prims: Prim[] = [
    { t: "circle", cx: m.X(0), cy: m.Y(0), r: r * m.sx, cls: "edge" },
    { t: "circle", cx: m.X(0), cy: m.Y(0), r: 2.5, cls: "pt" },
    { t: "text", x: m.X(0) - 5, y: m.Y(0) + 12, s: O, anchor: "end", cls: "lab lab--v" },
  ];
  const facts = [`Radius ${fmt(r)}`];
  if (t && fin(d) && d > r) {
    // The tangent points: angle θ with cos θ = r / d from OP.
    const th = Math.acos(r / d);
    const T1 = [r * Math.cos(th), r * Math.sin(th)];
    const T2 = [r * Math.cos(th), -r * Math.sin(th)];
    prims.push({ t: "line", x1: m.X(0), y1: m.Y(0), x2: m.X(d), y2: m.Y(0), cls: "aux" });
    for (const [i, T] of [T1, T2].entries()) {
      prims.push({ t: "line", x1: m.X(d), y1: m.Y(0), x2: m.X(T[0]), y2: m.Y(T[1]), cls: "edge" });
      prims.push({ t: "line", x1: m.X(0), y1: m.Y(0), x2: m.X(T[0]), y2: m.Y(T[1]), cls: "aux" });
      prims.push({ t: "text", x: m.X(T[0]), y: m.Y(T[1]) + (i ? 14 : -6), s: i ? "Q" : "T", anchor: "middle", cls: "lab lab--v" });
    }
    prims.push({ t: "circle", cx: m.X(d), cy: m.Y(0), r: 2.5, cls: "pt" });
    prims.push({ t: "text", x: m.X(d) + 6, y: m.Y(0) + 4, s: t.label || "P", cls: "lab lab--v" });
    facts.push(`${O}${t.label || "P"} = ${fmt(d)}; each tangent = √(${fmt(d)}² − ${fmt(r)}²) = ${fmt(Math.sqrt(d * d - r * r))}`);
    facts.push("The radius meets the tangent at 90°; the two tangents from P are equal");
  }
  return { title: "Circle", prims, facts };
}

function heights(s: DrawSpec): Drawing | null {
  const H = num(s.height), D = num(s.distance), ang = num(s.angle);
  if (!fin(H, D, ang) || H <= 0 || D <= 0) return null;
  const unit = String(s.unit || "m");
  const m = mapper(0, D, 0, H, true);
  const dep = s.view === "depression";
  const prims: Prim[] = [
    { t: "line", x1: m.X(0), y1: m.Y(0), x2: m.X(D), y2: m.Y(0), cls: "edge" },
    { t: "line", x1: m.X(D), y1: m.Y(0), x2: m.X(D), y2: m.Y(H), cls: "edge" },
    { t: "line", x1: m.X(0), y1: m.Y(0), x2: m.X(D), y2: m.Y(H), cls: "edge edge--sight" },
    { t: "rect", x: m.X(D) - 8, y: m.Y(0) - 8, w: 8, h: 8, cls: "aux" },
    { t: "text", x: m.X(D / 2), y: m.Y(0) + 14, s: `${fmt(D)} ${unit}`, anchor: "middle", cls: "lab lab--side" },
    { t: "text", x: m.X(D) + 5, y: m.Y(H / 2), s: `${fmt(H)} ${unit}`, cls: "lab lab--side" },
    { t: "text", x: m.X(0) + 26, y: m.Y(0) - 4, s: `${fmt(ang)}°`, cls: "lab" },
  ];
  if (dep) prims.push({ t: "line", x1: m.X(D), y1: m.Y(H), x2: m.X(0), y2: m.Y(H), cls: "aux" });
  // TUTOR-FIX-1219b: a slant length (ladder / kite string / wire) is labelled on the sloping side.
  const S = num(s.slant);
  const facts = [`tan ${fmt(ang)}° = height / distance = ${fmt(H)} / ${fmt(D)}`];
  if (fin(S) && S > 0) {
    prims.push({ t: "text", x: m.X(D / 2) - 10, y: m.Y(H / 2) - 6, s: `${fmt(S)} ${unit}`, anchor: "end", cls: "lab lab--side" });
    facts.unshift(`sin ${fmt(ang)}° = height / slant = ${fmt(H)} / ${fmt(S)}`);
  }
  return {
    title: dep ? "Angle of depression" : "Angle of elevation",
    prims,
    facts,
  };
}

function factorTree(s: DrawSpec): Drawing | null {
  const n = num(s.n);
  const steps = arr<{ prime: number; rest: number }>(s.steps);
  if (!fin(n) || !steps.length || steps.length > 20) return null;
  // Re-check: the primes multiply back to n.
  const product = steps.reduce((p, st) => p * st.prime, 1) * steps[steps.length - 1].rest;
  if (product !== n) return null;
  const prims: Prim[] = [];
  const rows = steps.length + 1;
  const dy = Math.min(32, (VIEW_H - 30) / rows);
  let x = VIEW_W / 2 - 40;
  let y = 18;
  prims.push({ t: "text", x, y, s: String(n), anchor: "middle", cls: "lab lab--v" });
  for (const st of steps) {
    const ny = y + dy;
    prims.push({ t: "line", x1: x, y1: y + 4, x2: x - 26, y2: ny - 10, cls: "edge" });
    prims.push({ t: "line", x1: x, y1: y + 4, x2: x + 26, y2: ny - 10, cls: "edge" });
    prims.push({ t: "text", x: x - 30, y: ny, s: String(st.prime), anchor: "middle", cls: "lab lab--prime" });
    prims.push({ t: "text", x: x + 30, y: ny, s: String(st.rest), anchor: "middle", cls: st === steps[steps.length - 1] ? "lab lab--prime" : "lab lab--v" });
    x += 30;
    y = ny;
  }
  const primes = [...steps.map((st) => st.prime), steps[steps.length - 1].rest];
  const counts = new Map<number, number>();
  for (const p of primes) counts.set(p, (counts.get(p) ?? 0) + 1);
  const expr = [...counts.entries()].map(([p, k]) => (k > 1 ? `${p}^${k}` : String(p))).join(" × ");
  return { title: `Factor tree of ${n}`, prims, facts: [`${n} = ${expr}`] };
}

function apLine(s: DrawSpec): Drawing | null {
  const terms = arr<number>(s.terms);
  const d = num(s.d);
  if (terms.length < 2 || !terms.every((t) => fin(t)) || !fin(d)) return null;
  const lo = Math.min(...terms), hi = Math.max(...terms);
  const m = mapper(lo - Math.abs(d) * 0.5, hi + Math.abs(d) * 0.5, -1, 1, false);
  const prims: Prim[] = [{ t: "line", x1: m.X(lo - Math.abs(d) * 0.5), y1: m.Y(0), x2: m.X(hi + Math.abs(d) * 0.5), y2: m.Y(0), cls: "ax" }];
  terms.forEach((t, i) => {
    prims.push({ t: "circle", cx: m.X(t), cy: m.Y(0), r: 3.5, cls: "pt" });
    prims.push({ t: "text", x: m.X(t), y: m.Y(0) + 16, s: fmt(t), anchor: "middle", cls: "lab" });
    prims.push({ t: "text", x: m.X(t), y: m.Y(0) - 10, s: `a${i + 1}`, anchor: "middle", cls: "lab lab--sub" });
    if (i > 0) {
      const p = m.X(terms[i - 1]), q = m.X(t);
      prims.push({ t: "path", d: `M${p},${m.Y(0) - 22} Q${(p + q) / 2},${m.Y(0) - 44} ${q},${m.Y(0) - 22}`, cls: "aux" });
    }
  });
  return { title: "Arithmetic progression", prims, facts: [`First term a = ${fmt(terms[0])}, common difference d = ${fmt(d)}`, `aₙ = a + (n − 1)d`] };
}

function frequency(s: DrawSpec): Drawing | null {
  const classes = arr<[number, number]>(s.classes);
  const freq = arr<number>(s.freq);
  if (classes.length < 2 || freq.length !== classes.length) return null;
  const ogive = s.kind === "ogive";
  const cum = arr<number>(s.cumulative);
  const values = ogive ? cum : freq;
  if (values.length !== classes.length || !values.every((v) => fin(v))) return null;
  const xmin = classes[0][0], xmax = classes[classes.length - 1][1];
  const ymax = Math.max(...values) * 1.1 || 1;
  const m = mapper(xmin, xmax, 0, ymax, false);
  const prims: Prim[] = [
    { t: "line", x1: m.X(xmin), y1: m.Y(0), x2: m.X(xmax), y2: m.Y(0), cls: "ax" },
    { t: "line", x1: m.X(xmin), y1: m.Y(0), x2: m.X(xmin), y2: m.Y(ymax), cls: "ax" },
  ];
  if (!ogive) {
    classes.forEach(([lo, hi], i) => {
      prims.push({ t: "rect", x: m.X(lo), y: m.Y(freq[i]), w: m.X(hi) - m.X(lo), h: m.Y(0) - m.Y(freq[i]), cls: "bar" });
      prims.push({ t: "text", x: (m.X(lo) + m.X(hi)) / 2, y: m.Y(freq[i]) - 3, s: String(freq[i]), anchor: "middle", cls: "lab" });
    });
  } else {
    const less = s.type !== "more";
    const xsAt = classes.map(([lo, hi]) => (less ? hi : lo));
    prims.push({ t: "path", d: xsAt.map((x, i) => `${i ? "L" : "M"}${m.X(x)},${m.Y(cum[i])}`).join(" "), cls: "curve" });
    xsAt.forEach((x, i) => {
      prims.push({ t: "circle", cx: m.X(x), cy: m.Y(cum[i]), r: 2.5, cls: "pt" });
      prims.push({ t: "text", x: m.X(x), y: m.Y(cum[i]) - 5, s: String(cum[i]), anchor: "middle", cls: "lab" });
    });
  }
  const edges = [xmin, ...classes.map((c) => c[1])];
  edges.forEach((x) => prims.push({ t: "text", x: m.X(x), y: m.Y(0) + 12, s: fmt(x), anchor: "middle", cls: "lab lab--sub" }));
  return {
    title: ogive ? `Ogive (${s.type === "more" ? "more than" : "less than"} type)` : "Histogram",
    prims,
    facts: ogive
      ? [`Plotted at the ${s.type === "more" ? "lower" : "upper"} class limits; total frequency ${freq.reduce((x, y) => x + y, 0)}`]
      : [`Class width ${fmt(classes[0][1] - classes[0][0])}; total frequency ${freq.reduce((x, y) => x + y, 0)}`],
  };
}

function circuit(s: DrawSpec): Drawing | null {
  const R = arr<number>(s.resistors);
  const req = num(s.req);
  if (!R.length || !R.every((r) => fin(r)) || !fin(req)) return null;
  const series = s.arrangement !== "parallel";
  const prims: Prim[] = [];
  const L = 40, Rt = 280, T = 50, Bm = 190;
  const resistor = (x: number, y: number, w: number, lbl: string) => {
    prims.push({ t: "rect", x, y: y - 7, w, h: 14, cls: "res" });
    prims.push({ t: "text", x: x + w / 2, y: y - 11, s: lbl, anchor: "middle", cls: "lab" });
  };
  // battery on the left (long + short plate), wire round the loop
  prims.push({ t: "line", x1: L - 10, y1: (T + Bm) / 2 - 6, x2: L + 10, y2: (T + Bm) / 2 - 6, cls: "edge" });
  prims.push({ t: "line", x1: L - 5, y1: (T + Bm) / 2 + 4, x2: L + 5, y2: (T + Bm) / 2 + 4, cls: "edge edge--thick" });
  prims.push({ t: "line", x1: L, y1: T, x2: L, y2: (T + Bm) / 2 - 6, cls: "edge" });
  prims.push({ t: "line", x1: L, y1: (T + Bm) / 2 + 4, x2: L, y2: Bm, cls: "edge" });
  if (typeof s.voltage === "number") prims.push({ t: "text", x: L - 14, y: (T + Bm) / 2 + 2, s: `${fmt(s.voltage)} V`, anchor: "end", cls: "lab" });
  prims.push({ t: "line", x1: L, y1: Bm, x2: Rt, y2: Bm, cls: "edge" });
  prims.push({ t: "line", x1: Rt, y1: Bm, x2: Rt, y2: T, cls: "edge" });
  if (series) {
    const w = 34, gap = (Rt - L - 60 - R.length * w) / (R.length + 1);
    let x = L + 60;
    prims.push({ t: "line", x1: L, y1: T, x2: Rt, y2: T, cls: "edge" });
    R.forEach((r, i) => { x += gap; resistor(x, T, w, `R${i + 1} = ${fmt(r)} Ω`); x += w; });
  } else {
    const xs = L + 90, xe = Rt - 40, gap = (Bm - T - 50) / Math.max(1, R.length - 1);
    prims.push({ t: "line", x1: L, y1: T, x2: xs, y2: T, cls: "edge" });
    prims.push({ t: "line", x1: xe, y1: T, x2: Rt, y2: T, cls: "edge" });
    R.forEach((r, i) => {
      const y = T + i * gap;
      prims.push({ t: "line", x1: xs, y1: T, x2: xs, y2: y, cls: "edge" });
      prims.push({ t: "line", x1: xe, y1: T, x2: xe, y2: y, cls: "edge" });
      prims.push({ t: "line", x1: xs, y1: y, x2: xs + 20, y2: y, cls: "edge" });
      prims.push({ t: "line", x1: xe - 20, y1: y, x2: xe, y2: y, cls: "edge" });
      resistor(xs + 20, y, xe - xs - 40, `R${i + 1} = ${fmt(r)} Ω`);
    });
  }
  if (s.ammeter !== false) {
    prims.push({ t: "circle", cx: (L + Rt) / 2, cy: Bm, r: 10, cls: "meter" });
    prims.push({ t: "text", x: (L + Rt) / 2, y: Bm + 4, s: "A", anchor: "middle", cls: "lab lab--v" });
  }
  if (s.voltmeter === true) {
    prims.push({ t: "line", x1: L + 60, y1: T, x2: L + 60, y2: T - 30, cls: "aux" });
    prims.push({ t: "line", x1: Rt - 20, y1: T, x2: Rt - 20, y2: T - 30, cls: "aux" });
    prims.push({ t: "line", x1: L + 60, y1: T - 30, x2: Rt - 20, y2: T - 30, cls: "aux" });
    prims.push({ t: "circle", cx: (L + 60 + Rt - 20) / 2, cy: T - 30, r: 10, cls: "meter" });
    prims.push({ t: "text", x: (L + 60 + Rt - 20) / 2, y: T - 26, s: "V", anchor: "middle", cls: "lab lab--v" });
  }
  const facts = [series ? `Series: R = ${R.map(fmt).join(" + ")} = ${fmt(req)} Ω` : `Parallel: 1/R = ${R.map((r) => `1/${fmt(r)}`).join(" + ")}, so R = ${fmt(req)} Ω`];
  if (typeof s.current === "number") facts.push(`Current I = V / R = ${fmt(num(s.voltage))} / ${fmt(req)} = ${fmt(s.current)} A`);
  facts.push("Ammeter in series; voltmeter in parallel across what it measures");
  return { title: series ? "Resistors in series" : "Resistors in parallel", prims, facts };
}

function ray(s: DrawSpec): Drawing | null {
  const el = String(s.element);
  const f = num(s.f), u = num(s.u), h = num(s.h);
  if (!fin(f, u, h)) return null;
  const mirror = el.endsWith("mirror");
  const converging = el === "concave-mirror" || el === "convex-lens";
  const inf = s.atInfinity === true;
  const v = inf ? NaN : num(s.v);
  const mag = inf ? NaN : num(s.m);
  // World x: the element at 0, the object at -u (left). Real lens images at +v; mirror v (signed) as given.
  const ix = inf ? NaN : v; // signed, Cartesian
  const ih = inf ? NaN : mag * h;
  const xs = [-u, -f, f, ...(inf ? [] : [ix]), mirror ? -2 * f : 2 * f, 0];
  const xmin = Math.min(...xs) - 3, xmax = Math.max(...xs, mirror ? 4 : 0) + 3;
  const ysAbs = [h, ...(inf ? [] : [Math.abs(ih)])];
  const ylim = Math.max(...ysAbs) * 1.6;
  if (!fin(xmin, xmax, ylim)) return null;
  const m = mapper(xmin, xmax, -ylim, ylim, false);
  const prims: Prim[] = [{ t: "line", x1: m.X(xmin), y1: m.Y(0), x2: m.X(xmax), y2: m.Y(0), cls: "ax" }];
  // the element
  if (mirror) {
    const bulge = el === "concave-mirror" ? -1 : 1;
    prims.push({ t: "path", d: `M${m.X(0) - bulge * 6},${m.Y(ylim * 0.85)} Q${m.X(0) + bulge * 6},${m.Y(0)} ${m.X(0) - bulge * 6},${m.Y(-ylim * 0.85)}`, cls: "optic" });
  } else {
    prims.push({ t: "line", x1: m.X(0), y1: m.Y(ylim * 0.85), x2: m.X(0), y2: m.Y(-ylim * 0.85), cls: "optic" });
    prims.push({ t: "text", x: m.X(0), y: m.Y(ylim * 0.85) - 4, s: converging ? "convex lens" : "concave lens", anchor: "middle", cls: "lab lab--sub" });
  }
  // focal points (mirror: F and C=2F on the reflecting side for a concave mirror; behind for convex)
  const Fx = mirror ? (converging ? -f : f) : -f;
  const marks: Array<[number, string]> = mirror ? [[Fx, "F"], [2 * Fx, "C"]] : [[-f, "F₁"], [f, "F₂"], [-2 * f, "2F₁"], [2 * f, "2F₂"]];
  for (const [x, l] of marks) {
    prims.push({ t: "circle", cx: m.X(x), cy: m.Y(0), r: 2, cls: "pt" });
    prims.push({ t: "text", x: m.X(x), y: m.Y(0) + 12, s: l, anchor: "middle", cls: "lab lab--sub" });
  }
  // the object (arrow at -u, height h)
  prims.push({ t: "line", x1: m.X(-u), y1: m.Y(0), x2: m.X(-u), y2: m.Y(h), cls: "obj" });
  prims.push({ t: "text", x: m.X(-u), y: m.Y(h) - 4, s: "object", anchor: "middle", cls: "lab lab--sub" });
  // Ray 1: parallel to the axis, then through (or away from) the focus. Ray 2: through the pole / optical centre.
  const top = { x: -u, y: h };
  const toX = (x: number) => m.X(x);
  prims.push({ t: "line", x1: toX(top.x), y1: m.Y(h), x2: toX(0), y2: m.Y(h), cls: "ray" });
  if (!inf) {
    const img = { x: ix, y: ih };
    // after the element, ray 1 goes to (or appears to come from) the image top; draw the real segment and a
    // dashed virtual extension when the image is virtual
    const real = s.real === true;
    const outDir = mirror ? -1 : 1; // the side light leaves towards
    const edgeX = outDir < 0 ? xmin : xmax;
    if (real) {
      prims.push({ t: "line", x1: toX(0), y1: m.Y(h), x2: toX(img.x), y2: m.Y(img.y), cls: "ray" });
    } else {
      // virtual: the ray leaves along the line that extends back through the image top
      const s2 = (h - img.y) / (0 - img.x);
      prims.push({ t: "line", x1: toX(0), y1: m.Y(h), x2: toX(edgeX), y2: m.Y(h + s2 * edgeX), cls: "ray" });
      prims.push({ t: "line", x1: toX(0), y1: m.Y(h), x2: toX(img.x), y2: m.Y(img.y), cls: "ray ray--virtual" });
    }
    // Ray 2 through the pole / optical centre: straight on for a lens; for a mirror it reflects symmetric about the axis.
    if (mirror) {
      prims.push({ t: "line", x1: toX(top.x), y1: m.Y(h), x2: toX(0), y2: m.Y(0), cls: "ray" });
      if (real) prims.push({ t: "line", x1: toX(0), y1: m.Y(0), x2: toX(img.x), y2: m.Y(img.y), cls: "ray" });
      else {
        // reflected at the pole (angle in = angle out): it leaves along the line from the virtual image
        prims.push({ t: "line", x1: toX(0), y1: m.Y(0), x2: toX(edgeX), y2: m.Y((img.y / img.x) * edgeX), cls: "ray" });
        prims.push({ t: "line", x1: toX(0), y1: m.Y(0), x2: toX(img.x), y2: m.Y(img.y), cls: "ray ray--virtual" });
      }
    } else {
      // through the optical centre: undeviated
      const slope0 = -h / u;
      prims.push({ t: "line", x1: toX(top.x), y1: m.Y(h), x2: toX(edgeX), y2: m.Y(slope0 * edgeX), cls: "ray" });
      if (!real) prims.push({ t: "line", x1: toX(top.x), y1: m.Y(h), x2: toX(img.x), y2: m.Y(img.y), cls: "ray ray--virtual" });
    }
    prims.push({ t: "line", x1: toX(img.x), y1: m.Y(0), x2: toX(img.x), y2: m.Y(img.y), cls: real ? "img" : "img img--virtual" });
    prims.push({ t: "text", x: toX(img.x), y: m.Y(img.y) + (img.y < 0 ? 12 : -4), s: "image", anchor: "middle", cls: "lab lab--sub" });
  }
  const formula = mirror ? "1/v + 1/u = 1/f" : "1/v − 1/u = 1/f";
  const fSigned = el === "concave-mirror" || el === "concave-lens" ? -f : f;
  const facts = [`${formula}, with u = −${fmt(u)} cm, f = ${fmt(fSigned)} cm`];
  if (inf) facts.push("v → ∞: the object is at the focus, so the rays come out parallel (image at infinity)");
  else {
    facts.push(`v = ${fmt(v)} cm, magnification m = ${fmt(mag)}`);
    facts.push(`Image: ${s.real === true ? "real" : "virtual"}, ${s.erect === true ? "erect" : "inverted"}, ${Math.abs(mag) > 1 ? "magnified" : Math.abs(mag) < 1 ? "diminished" : "same size"}`);
  }
  if (s.hGiven !== true) facts.push("Object height drawn at 2 cm for the picture (not from the question)");
  return { title: el.replace("-", " "), prims, facts };
}

const BAND_CLS: Record<string, string> = { red: "b-red", orange: "b-ora", yellow: "b-yel", green: "b-grn", blue: "b-blu", indigo: "b-ind", violet: "b-vio" };
function prism(s: DrawSpec): Drawing | null {
  const bands = arr<{ name: string; n: number; r1: number; e: number; deviation: number }>(s.bands);
  const A = num(s.apex), i = num(s.incidence);
  if (bands.length !== 7 || !fin(A, i) || !bands.every((b) => fin(b.r1, b.e, b.deviation))) return null;
  const D2R = Math.PI / 180;
  // Equilateral prism (A = 60°): apex up, base 160 wide.
  const P = { a: [160, 40], b: [80, 180], c: [240, 180] };
  const prims: Prim[] = [{ t: "path", d: `M${P.a[0]},${P.a[1]} L${P.b[0]},${P.b[1]} L${P.c[0]},${P.c[1]} Z`, cls: "glass" }];
  // entry point on the left face, 45% of the way down
  const E = [P.a[0] + (P.b[0] - P.a[0]) * 0.45, P.a[1] + (P.b[1] - P.a[1]) * 0.45];
  // left face normal points outward to the upper-left: face direction angle
  const faceL = Math.atan2(P.b[1] - P.a[1], P.b[0] - P.a[0]);
  const nOut = faceL + Math.PI / 2; // outward normal (screen coordinates, y down)
  // incoming white ray, at incidence i to the normal, from the outside
  const inDir = nOut + Math.PI - i * D2R; // pointing into the prism
  prims.push({ t: "line", x1: E[0] - 90 * Math.cos(inDir), y1: E[1] - 90 * Math.sin(inDir), x2: E[0], y2: E[1], cls: "ray ray--white" });
  const faceR = Math.atan2(P.c[1] - P.a[1], P.c[0] - P.a[0]);
  for (const b of bands) {
    const r1 = b.r1 * D2R;
    const dIn = nOut + Math.PI - r1; // refracted direction inside
    // intersect with the right face (a + t (c - a))
    const dx = Math.cos(dIn), dy = Math.sin(dIn);
    const ax = P.a[0], ay = P.a[1], fx = P.c[0] - ax, fy = P.c[1] - ay;
    const den = dx * fy - dy * fx;
    if (Math.abs(den) < 1e-9) return null;
    const t = ((ax - E[0]) * fy - (ay - E[1]) * fx) / den;
    const X = [E[0] + t * dx, E[1] + t * dy];
    prims.push({ t: "line", x1: E[0], y1: E[1], x2: X[0], y2: X[1], cls: `ray ${BAND_CLS[b.name]}` });
    const nR = faceR - Math.PI / 2; // outward normal of the right face
    const out = nR + b.e * D2R; // emergent, bent towards the base
    prims.push({ t: "line", x1: X[0], y1: X[1], x2: X[0] + 90 * Math.cos(out), y2: X[1] + 90 * Math.sin(out), cls: `ray ${BAND_CLS[b.name]}` });
  }
  const red = bands[0], vio = bands[6];
  return {
    title: "Dispersion of white light by a glass prism",
    prims,
    facts: [
      `Angle of prism ${fmt(A)}°, angle of incidence ${fmt(i)}° (Snell's law at both faces, crown glass)`,
      `Deviation: red ${fmt(red.deviation)}°, violet ${fmt(vio.deviation)}°; violet bends the most, red the least (VIBGYOR)`,
    ],
  };
}

const BUILDERS: Record<string, (s: DrawSpec) => Drawing | null> = {
  graph, coords, triangle, circle, heights, factorTree, apLine, histogram: frequency, ogive: frequency, circuit, ray, prism,
};

/** The drawing for a validated spec, or null (the caller then shows nothing and says so). */
export function buildDrawing(spec: unknown): Drawing | null {
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) return null;
  const s = spec as DrawSpec;
  const b = BUILDERS[s.kind];
  if (!b) return null;
  try {
    const d = b(s);
    if (!d) return null;
    const ok = d.prims.every((p) => Object.values(p).every((v) => typeof v !== "number" || Number.isFinite(v)));
    return ok ? d : null;
  } catch {
    return null;
  }
}
