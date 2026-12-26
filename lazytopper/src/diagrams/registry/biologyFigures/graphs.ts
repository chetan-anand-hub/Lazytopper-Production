/** BIO-SOLUTION-FIGURES-1 - Evolution, Organisms and Populations, Ecosystem, Biodiversity: curves plotted from their laws, plotted tables, pyramids. Generator code. */
import { axes, plot, tickX, tickY, type Axes, type Map2 } from "../physicsFigures/draw";
import { BLACK, GREY, LEADER, LIGHT, MID, SHADE, WHITE, box, cap, flow, lab, n, polar, pt, rect, words, type Draw, type Fig, type Mk } from "./bio";

const graph = (a: Axes, body: (f: Fig, v: Map2) => void, H = 262, x0 = 62, w = 306): Draw => (m) => {
  const f = m(H);
  body(f, axes(f, { x: x0, y: 40, w, h: H - 84 }, a));
  return f;
};

// ---------------------------------------------------------------- natural selection

const bell = (mu: number, sd: number, h: number) => (x: number) => h * Math.exp(-((x - mu) ** 2) / (2 * sd * sd));
/** Same number of individuals before and after: height x width of the bell is kept. */
const BEFORE = { mu: 5, sd: 1.25, h: 5.4 };
const SELECT: Record<string, { fn: (x: number) => number; means: number[]; note: string; name: string }> = {
  stabilising: { fn: bell(5, 0.75, 9), means: [5], note: "peak gets higher\nand narrower", name: "Stabilising selection" },
  directional: { fn: bell(7, 1.25, 5.4), means: [7], note: "peak shifts in\none direction", name: "Directional selection" },
  disruptive: { fn: (x) => bell(2.9, 0.75, 4.5)(x) + bell(7.1, 0.75, 4.5)(x), means: [2.9, 7.1], note: "two peaks form", name: "Disruptive selection" },
};
function selection(f: Fig, y: number, H: number, key: string, prefix = ""): void {
  const s = SELECT[key];
  const v = axes(f, { x: 48, y: y + 44, w: 236, h: H - 86 }, { X: [0, 10], Y: [0, 10], x: "Phenotype (character)", y: "Number of individuals", O: false });
  const pts = Array.from({ length: 97 }, (_, i) => v((i * 10) / 96, s.fn((i * 10) / 96)));
  f.polygon([v(0, 0), ...pts, v(10, 0)], SHADE, 1);
  plot(f, v, s.fn, 0, 10, { w: 2.2 });
  plot(f, v, bell(BEFORE.mu, BEFORE.sd, BEFORE.h), 0, 10, { dash: true, w: 1.3, colour: GREY });
  for (const x of s.means) f.l(v(x, 0), v(x, s.fn(x)), { dash: true, w: 1.1 });
  if (key === "directional") f.l(v(5.2, 6.4), v(6.9, 6.4), { arrow: "end", w: 1.4 });
  if (key === "disruptive") for (const [a, b] of [[4.7, 3.2], [5.3, 6.8]]) f.l(v(a, 6.2), v(b, 6.2), { arrow: "end", w: 1.4 });
  words(f, 300, y + 62, `${prefix}${s.name.replace(" ", "\n")}`, { bold: true });
  words(f, 300, y + 98, s.note, { size: 12 });
  f.l(pt(300, y + 136), pt(322, y + 136), { w: 2.2 });
  words(f, 328, y + 140, "after", { size: 12 });
  f.l(pt(300, y + 154), pt(322, y + 154), { w: 1.3, dash: true, colour: GREY });
  words(f, 328, y + 158, "before", { size: 12 });
}

// ---------------------------------------------------------------- population growth

const logistic = (x: number) => 7.4 / (1 + (7.4 / 0.25 - 1) * Math.exp(-0.95 * x));
const expo = (x: number) => 0.3 * Math.exp(0.62 * x);
const N_T: Axes = { X: [0, 10], Y: [0, 9.4], x: "Time (t)", y: "Population density (N)" };
const kLine = (f: Fig, v: Map2, label = "Carrying capacity (K)") => {
  f.dash(v(0, 7.4), v(10, 7.4));
  f.t(v(0, 7.4).x - 8, v(0, 7.4).y + 4.5, "K", { a: "end", bold: true });
  words(f, v(5.1, 0).x, v(0, 7.4).y - 9, label);
};
const LOGISTIC: Draw = graph(N_T, (f, v) => {
  plot(f, v, logistic, 0, 9.8, { w: 2.2 });
  kLine(f, v);
  words(f, v(5.1, 0).x, v(0, 3.4).y, "Sigmoid (S-shaped)\nlogistic growth curve");
});
const LOGISTIC_PHASES: Draw = graph(N_T, (f, v) => {
  plot(f, v, logistic, 0, 9.8, { w: 2.2 });
  kLine(f, v);
  lab(f, "r", v(2.4, 0).x, v(0, 1.4).y, "Lag phase", [v(0.9, 0).x, v(0, logistic(0.9)).y]);
  lab(f, "r", v(4.4, 0).x, v(0, 2.7).y, "Acceleration phase", [v(2.7, 0).x, v(0, logistic(2.7)).y]);
  lab(f, "r", v(5.6, 0).x, v(0, 4.6).y, "Deceleration phase", [v(4.4, 0).x, v(0, logistic(4.4)).y]);
  lab(f, "r", v(7.2, 0).x, v(0, 5.9).y, "Asymptote", [v(8.4, 0).x, v(0, logistic(8.4)).y], { via: [v(7.2, 0).x, v(0, 6.4).y] });
});
const EXPONENTIAL: Draw = graph(N_T, (f, v) => {
  plot(f, v, expo, 0, Math.log(9.3 / 0.3) / 0.62, { w: 2.2 });
  words(f, v(5.8, 0).x, v(0, 4.4).y, "J-shaped\nexponential\ngrowth curve");
});
/** Monotone cubic through data points (Fritsch-Carlson): passes through every point and never overshoots. */
export function monotone(xs: readonly number[], ys: readonly number[]): (x: number) => number {
  const N = xs.length;
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const s = ys.map((_, i) => (i === 0 ? d[0] : i === N - 1 ? d[N - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])));
  return (x) => {
    let i = 0;
    while (i < N - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    return ys[i] * (1 + 2 * t) * (1 - t) ** 2 + s[i] * h * t * (1 - t) ** 2 + ys[i + 1] * t * t * (3 - 2 * t) + s[i + 1] * h * t * t * (t - 1);
  };
}
const plotted = (xs: number[], ys: number[], a: Axes, tx: number[], ty: number[], extra: (f: Fig, v: Map2) => void): Draw => (m: Mk) => {
  const f = m(292);
  const base = a.X[0];
  const v0 = axes(f, { x: 62, y: 40, w: 300, h: 196 }, { ...a, X: [0, a.X[1] - base], O: false, low: true });
  const v: Map2 = (x, y) => v0(x - base, y);
  for (const x of tx) tickX(f, v0, x - base, String(x));
  for (const y of ty) tickY(f, v0, y, String(y));
  plot(f, v, monotone(xs, ys), xs[0], xs[xs.length - 1], { w: 1.9 });
  xs.forEach((x, i) => f.dot(v(x, ys[i]), 3.2));
  extra(f, v);
  return f;
};
export const BACTERIA: [number, number][] = [[0, 0.5], [2, 0.6], [4, 1], [7, 3.2], [9, 5.2], [11, 5.3], [14, 5.3]];
export const SEALS: [number, number][] = [[1975, 1500], [1980, 3000], [1985, 5500], [1990, 7400], [1995, 7200], [2000, 7100], [2005, 7050], [2010, 7100]];

/** Age pyramid: half-widths of the bars from the youngest up, two bars to a stage except the last, split male | female. */
const agePyramid = (half: number[], stages: [string, number, number, string][], name: string): Draw => (m) => {
  const f = m(half.length * 26 + 66);
  const X = 258;
  const yb = half.length * 26 + 16;
  half.forEach((w, i) => {
    const fill = stages.find(([, a, b]) => i >= a && i <= b)![3];
    rect(f, X - w, yb - (i + 1) * 26, 2 * w, 26, fill);
  });
  f.l(pt(X, yb), pt(X, yb - half.length * 26), { w: 1.4 });
  for (const [s, a, b] of stages) {
    const [y0, y1] = [yb - (b + 1) * 26 + 4, yb - a * 26 - 4];
    f.polyline([pt(142, y0), pt(135, y0), pt(135, y1), pt(142, y1)], { colour: BLACK, width: 1.1 });
    words(f, 129, (y0 + y1) / 2 + 4.5, s, { a: "end" });
  }
  words(f, X, yb + 20, name, { a: "middle", bold: true });
  words(f, X, yb + 38, "Bar width: share of the population", { a: "middle", size: 12 });
  return f;
};

// ---------------------------------------------------------------- ecological pyramids

interface Level {
  w: number;
  level: string;
  who?: string;
  value?: string;
}
const FILL = [MID, SHADE, LIGHT, WHITE];
/** Bars from the base up. `w` is the drawn width; left the trophic level, right the organism and the value. */
const pyramid = (levels: Level[], o: { title?: string; foot?: string; heads?: [string, string] } = {}): Draw => (m) => {
  const h = 40;
  const top = (o.title ? 30 : 12) + (o.heads ? 22 : 0);
  const f = m(top + levels.length * h + (o.foot ? 34 : 14));
  if (o.title) words(f, 210, 20, o.title, { a: "middle", bold: true });
  if (o.heads) {
    words(f, 8, top - 8, o.heads[0], { size: 12, bold: true });
    words(f, 412, top - 8, o.heads[1], { size: 12, bold: true, a: "end" });
  }
  levels.forEach((l, i) => {
    const y = top + (levels.length - 1 - i) * h;
    rect(f, 212 - l.w / 2, y, l.w, h, FILL[i]);
    words(f, 8, y + h / 2 + (l.level.includes("\n") ? -3 : 4.5), l.level);
    const right = [l.who, l.value].filter(Boolean).join("\n");
    words(f, 308, y + h / 2 + (right.includes("\n") ? -3 : 4.5), right);
  });
  if (o.foot) words(f, 212, top + levels.length * h + 22, o.foot, { a: "middle", bold: true });
  return f;
};
const LEVELS = ["Producer", "Primary\nconsumer", "Secondary\nconsumer", "Tertiary\nconsumer"];
const energy = (sun: string, E: string[]) => pyramid(E.map((value, i) => ({ w: [180, 106, 56, 22][i], level: LEVELS[i], value })), { title: "Pyramid of energy (upright)", foot: `${sun} of sunlight`, heads: ["Trophic level", "Energy"] });
/** Inverted pyramids whose bars are drawn to scale: the largest is 180 wide. */
const scaled = (values: number[], unitText: string, who: string[], title: string, levels = LEVELS) =>
  pyramid(values.map((x, i) => ({ w: Math.max(8, (180 * x) / Math.max(...values)), level: levels[i], who: who[i], value: `${x}${unitText}` })), { title });

// ---------------------------------------------------------------- species-area relationship

const S_A: Axes = { X: [0, 10], Y: [0, 10], x: "Area", y: "Species richness" };
/** The power law itself, S = CA^Z with Z = 0.25. */
const curve = (x: number) => 5.1 * x ** 0.25;
const line = (x: number) => 0.7 + 0.72 * x;
const area = (what: "curve" | "line" | "both"): Draw => graph(what === "line" ? { X: [0, 10], Y: [0, 10], x: "log Area (log A)", y: "log Species richness (log S)" } : S_A, (f, v) => {
  if (what !== "line") {
    f.curve(Array.from({ length: 81 }, (_, i) => 9.7 * (i / 80) ** 3).map((x) => v(x, curve(x))), { w: 2.2 });
    cap(f, v(4.6, 0).x, v(0, 8.7).y, "S = CA^Z", [v(3.5, 0).x, v(0, curve(3.5)).y], { bold: true });
  }
  if (what !== "curve") {
    plot(f, v, line, what === "both" ? 0.2 : 0, 9.6, { w: 2, dash: what === "both", n: 2 });
    if (what === "both") words(f, v(5.3, 0).x, v(0, 1.8).y, "log S = log C + Z log A\n(log-log scale: straight line)", { size: 12 });
    else words(f, v(4.6, 0).x, v(0, 2.6).y, "log S = log C + Z log A\n(bats, fishes: a straight line)");
  }
  if (what === "curve") words(f, v(4.4, 0).x, v(0, 5).y, "rises steeply, then levels off\n(rectangular hyperbola)", { size: 12.5 });
  if (what === "line") {
    f.dash(v(5.2, line(5.2)), v(7.6, line(5.2))).dash(v(7.6, line(5.2)), v(7.6, line(7.6)));
    words(f, v(7.8, 0).x, v(0, 5.2).y, "slope = Z", { size: 12.5 });
  }
});

const pie: Draw = (m) => {
  const f = m(316);
  const c = pt(190, 160);
  const r = 128;
  // Sector edges in degrees clockwise from the top, as in the question's own chart.
  const edges = [0, 34, 94, 145, 182, 360];
  const names = ["A", "B", "C", "D", ""];
  const taxa = ["Mammals", "Birds", "Reptiles", "Amphibians", "Fishes"];
  const at = (deg: number, k = r) => polar(c, k, 90 - deg);
  edges.slice(0, -1).forEach((a, i) => {
    const b = edges[i + 1];
    const [p, q] = [at(a), at(b)];
    f.path(`M ${n(c.x)} ${n(c.y)} L ${n(p.x)} ${n(p.y)} A ${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${n(q.x)} ${n(q.y)} Z`, { fill: [SHADE, WHITE, MID, LIGHT, WHITE][i], width: 1.7, colour: BLACK });
    const mid = at((a + b) / 2, i === 4 ? 70 : i % 3 === 0 ? 96 : 82);
    if (names[i]) f.t(mid.x, mid.y + 5, names[i], { a: "middle", bold: true, size: 16 });
    else f.t(mid.x, mid.y + 5, taxa[i], { a: "middle", bold: true, size: 15 });
  });
  taxa.slice(0, 4).forEach((t, i) => {
    const e = at((edges[i] + edges[i + 1]) / 2, r - 8);
    const y = [30, 104, 222, 296][i];
    f.line(e, pt(306, y), { colour: GREY, width: LEADER }).circle(e, 1.7, { fill: BLACK });
    f.t(310, y + 4.5, `${"ABCD"[i]}: ${t}`);
  });
  return f;
};

/** One-way flow of energy: a box per trophic level, narrower upwards, with the heat lost at each level. */
const energyFlow: Draw = (m) => {
  const f = m(384);
  const X = 170;
  words(f, X, 18, "Energy of the sun", { a: "middle", bold: true });
  const rows: [number, string, string][] = [
    [280, "Producers (green plants)\n1st trophic level", "captured in\nphotosynthesis"],
    [230, "Primary consumers\n(herbivores), 2nd level", "about 10%"],
    [204, "Secondary consumers\n(carnivores), 3rd level", "about 10%"],
    [190, "Tertiary consumers\n(top carnivores), 4th level", "about 10%"],
  ];
  let y = 24;
  rows.forEach(([w, s, note], i) => {
    flow(f, [X, y], [X, y + 35]);
    words(f, X + 10, y + (i ? 23 : 15), note, { size: 12 });
    y += 36;
    const h = box(f, X, y, w, s, { fill: [MID, SHADE, LIGHT, WHITE][i], h: 42 });
    flow(f, [X + w / 2 + 2, y + h / 2], [344, y + h / 2]);
    words(f, 350, y + h / 2 + 4.5, "Heat");
    y += h;
  });
  words(f, 210, y + 24, "At each level most of the energy is used in respiration and\nlost as heat. Flow is one way: energy is never recycled.", { a: "middle", size: 12.5 });
  return f;
};

/** The five steps of decomposition, in order. */
const decomposition: Draw = (m) => {
  const f = m(420);
  const steps: [string, string][] = [
    ["Fragmentation", "Detritivores such as earthworms\nbreak detritus into small particles"],
    ["Leaching", "Water-soluble nutrients go\ndown into the soil"],
    ["Catabolism", "Bacterial and fungal enzymes\ndegrade detritus further"],
    ["Humification", "Dark humus collects; microbes\nact on it extremely slowly"],
    ["Mineralisation", "Some microbes degrade humus and\nrelease inorganic nutrients"],
  ];
  box(f, 82, 8, 148, "Detritus", { bold: true, fill: MID, h: 34 });
  words(f, 168, 22, "Dead leaves, dead animals,\nfaeces", { size: 12.5 });
  let y = 42;
  steps.forEach(([s, note], i) => {
    flow(f, [82, y], [82, y + 21]);
    y += 22;
    box(f, 82, y, 148, `${i + 1}. ${s}`, { bold: true, h: 40, fill: i === 3 ? SHADE : LIGHT });
    words(f, 168, y + 17, note, { size: 12.5 });
    y += 40;
  });
  flow(f, [82, y], [82, y + 21]);
  box(f, 210, y + 22, 404, "Inorganic nutrients, CO_2 and water", { fill: MID, h: 32 });
  return f;
};

export const GRAPHS: Record<string, Draw> = {
  ...Object.fromEntries(Object.keys(SELECT).map((k) => [`selection-${k}`, ((m) => {
    const f = m(230);
    selection(f, 0, 230, k);
    return f;
  }) as Draw])),
  "selection-three": (m) => {
    const f = m(690);
    Object.keys(SELECT).forEach((k, i) => selection(f, i * 230, 230, k, `(${"abc"[i]}) `));
    return f;
  },
  logistic: LOGISTIC,
  "logistic-phases": LOGISTIC_PHASES,
  exponential: EXPONENTIAL,
  "plot-bacteria": plotted(BACTERIA.map((p) => p[0]), BACTERIA.map((p) => p[1]), { X: [0, 15], Y: [0, 6.6], x: "Time (in days)", y: "Population (×10^6 cells/mL)" }, BACTERIA.map((p) => p[0]), [1, 2, 3, 4, 5, 6], (f, v) => {
    f.dash(v(0, 5.3), v(15, 5.3));
    words(f, v(0.6, 0).x, v(0, 5.3).y - 8, "Carrying capacity (about 5.3)", { size: 12.5 });
  }),
  "plot-seals": plotted(SEALS.map((p) => p[0]), SEALS.map((p) => p[1]), { X: [1972, 2012], Y: [0, 9000], x: "Year", y: "Number of seals" }, SEALS.map((p) => p[0]), [2000, 4000, 6000, 8000], () => {}),
  "age-declining": agePyramid([40, 54, 70, 84, 88, 74], [["Pre-reproductive", 0, 1, MID], ["Reproductive", 2, 3, SHADE], ["Post-reproductive", 4, 5, WHITE]], "Declining population (urn-shaped)"),
  "age-expanding": agePyramid([104, 84, 60, 44, 26, 12], [["Pre-reproductive", 0, 1, MID], ["Reproductive", 2, 3, SHADE], ["Post-reproductive", 4, 5, WHITE]], "Expanding population (broad base)"),
  "energy-flow": energyFlow,
  decomposition,
  "age-stable": agePyramid([82, 82, 80, 76, 56, 30], [["Pre-reproductive", 0, 1, MID], ["Reproductive", 2, 3, SHADE], ["Post-reproductive", 4, 5, WHITE]], "Stable population (bell-shaped)"),
  "energy-1000000": energy("10,00,000 J", ["10,000 J", "1,000 J", "100 J", "10 J"]),
  "energy-200000": energy("200,000 J", ["2000 J", "200 J", "20 J", "2 J"]),
  "biomass-sea": scaled([40, 90, 120], "", ["Phytoplankton", "Zooplankton", "Small fishes"], "Pyramid of biomass in the sea (inverted)"),
  "biomass-sqp": scaled([4, 11, 25, 37], " kg/m^2", ["Phytoplankton", "Zooplankton", "Small fishes", "Large fishes"], "Inverted pyramid of biomass", ["Primary\nproducer", ...LEVELS.slice(1)]),
  "numbers-banyan": scaled([1, 20, 32], "", ["Banyan tree", "Insects", "Birds"], "Pyramid of numbers (inverted)"),
  "numbers-tree-insects": pyramid([{ w: 12, level: "Producer", who: "Tree" }, { w: 180, level: "Primary\nconsumer", who: "Insects\n(large number)" }], { title: "Pyramid of numbers (inverted)" }),
  "numbers-grass": pyramid([{ w: 180, level: "Producer", who: "Grass" }, { w: 28, level: "Primary\nconsumer", who: "Animal" }, { w: 100, level: "Secondary\nconsumer", who: "Fleas" }], { title: "(a) Pyramid of number" }),
  "numbers-tree": pyramid([{ w: 12, level: "Producer", who: "Tree" }, { w: 180, level: "Primary\nconsumer", who: "Insects" }, { w: 52, level: "Secondary\nconsumer", who: "Woodpecker" }], { title: "(b) Pyramid of number" }),
  "species-area": area("curve"),
  "species-area-log": area("line"),
  "species-area-both": area("both"),
  "vertebrate-pie": pie,
};
