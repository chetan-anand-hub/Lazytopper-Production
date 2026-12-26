/** BIO-SOLUTION-FIGURES-2 - helpful drawings for Molecular Basis of Inheritance and the chapters that share its strands. Generator code. */
import { BLACK, DARK, GREY, LEADER, LIGHT, MID, SHADE, WHITE, blob, box, cap, ell, flow, lab, n, polar, pt, rect, seq, strand, sweep, tube, words, type Draw, type Fig, type XY } from "./bio";

const L = "l" as const;
const R = "r" as const;

const nucleosome: Draw = (m) => {
  const f = m(320);
  // One nucleosome, enlarged: eight histones with DNA wound round them.
  const c = pt(150, 104);
  const band = (dy: number, front: boolean) => {
    const pts: XY[] = Array.from({ length: 25 }, (_, i) => {
      const a = (front ? 0 : 180) + (180 * i) / 24;
      return [c.x + 78 * Math.cos((a * Math.PI) / 180), c.y + dy + 22 * Math.sin((a * Math.PI) / 180)];
    });
    tube(f, pts, 9, WHITE, 1.5);
  };
  band(-26, false);
  band(20, false);
  for (const [dx, dy] of [[-34, -34], [0, -40], [34, -34], [-18, -10], [18, -10], [-34, 20], [0, 26], [34, 20]] as const) f.circle(pt(c.x + dx, c.y + dy), 21, { fill: MID, stroke: BLACK, width: 1.4 });
  band(-26, true);
  band(20, true);
  tube(f, [[72, 78], [50, 62], [14, 66]], 9, WHITE, 1.5);
  tube(f, [[228, 124], [252, 142], [290, 136]], 9, WHITE, 1.5);
  lab(f, R, 284, 50, "Histone octamer\n(positively charged)", [c.x + 38, c.y - 40]);
  lab(f, R, 300, 100, "DNA (negatively\ncharged)", [226, 90]);
  cap(f, 62, 168, "About 200 bp of\nDNA helix", [78, 128], { under: true, size: 12.5 });
  words(f, c.x + 40, 190, "Nucleosome", { a: "middle", bold: true });
  // Beads on a string.
  strand(f, [[14, 236], [60, 230], [120, 242], [180, 230], [240, 242], [300, 230], [360, 242], [406, 234]], { w: 3 });
  for (let i = 0; i < 6; i++) {
    const [x, y] = [52 + i * 62, 236 + (i % 2 ? 3 : -3)];
    ell(f, x, y, 17, 14, { fill: MID });
    for (const dy of [-5, 5]) strand(f, [[x - 17, y + dy - 2], [x, y + dy + 3], [x + 17, y + dy - 2]], { w: 2 });
  }
  words(f, 210, 278, "Chromatin: nucleosomes repeat like beads on a string", { a: "middle" });
  words(f, 210, 304, "Packed further with non-histone chromosomal proteins", { a: "middle", size: 12.5 });
  return f;
};

/** A mouse facing right; dead ones lie on their back with a crossed eye. */
function mouse(f: Fig, x: number, y: number, dead: boolean): void {
  const s = dead ? -1 : 1;
  const p = (a: number, b: number): XY => [x + a, y + s * b];
  strand(f, [p(-34, 4), p(-50, -2), p(-60, 6), p(-72, 2)], { w: 1.8 });
  blob(f, [p(-36, 4), p(-28, -14), p(-4, -20), p(18, -13), p(36, 0), p(42, 8), p(28, 13), p(0, 14), p(-28, 13)], { fill: dead ? MID : WHITE, w: 1.6 });
  f.circle(pt(...p(17, -15)), 6.5, { fill: SHADE, stroke: BLACK, width: 1.3 });
  for (const a of [-20, -8, 12, 22]) f.l(pt(...p(a, 13)), pt(...p(a + 3, 20)), { w: 1.6 });
  const e = pt(...p(28, 0));
  if (dead) for (const k of [-1, 1]) f.l(pt(e.x - 3, e.y - 3 * k), pt(e.x + 3, e.y + 3 * k), { w: 1.3 });
  else f.circle(e, 2, { fill: BLACK });
}
/** Two cocci: S strain with a smooth coat, R strain rough; `killed` ones have a broken outline. */
function cocci(f: Fig, x: number, y: number, kind: "S" | "R", killed: boolean): void {
  for (const dx of [-9, 9]) {
    if (kind === "S") f.circle(pt(x + dx, y), 13, { fill: SHADE, stroke: GREY, width: 1.2, dash: killed });
    if (kind === "R") for (let a = 0; a < 360; a += 45) f.l(polar(pt(x + dx, y), 7, a), polar(pt(x + dx, y), 11, a), { w: 1.3 });
  }
  for (const dx of [-9, 9]) f.circle(pt(x + dx, y), 8, { fill: killed ? WHITE : DARK, stroke: BLACK, width: 1.3, dash: killed });
}
const griffith: Draw = (m) => {
  const f = m(440);
  const rows: [string, (y: number) => void, boolean, string][] = [
    ["S strain (smooth coat,\nvirulent)", (y) => cocci(f, 44, y, "S", false), true, "Mouse dies"],
    ["R strain (rough,\nnon-virulent)", (y) => cocci(f, 44, y, "R", false), false, "Mouse lives"],
    ["Heat-killed S strain", (y) => cocci(f, 44, y, "S", true), false, "Mouse lives"],
    ["Heat-killed S strain\n+ live R strain", (y) => { cocci(f, 26, y, "S", true); cocci(f, 72, y, "R", false); }, true, "Mouse dies"],
  ];
  rows.forEach(([name, icon, dead, res], i) => {
    const y = 34 + i * 92;
    icon(y);
    words(f, 10, y + 32, name, { size: 12.5 });
    flow(f, [158, y], [208, y]);
    words(f, 183, y - 8, "injected", { a: "middle", size: 12 });
    mouse(f, 296, y + 2, dead);
    words(f, 346, y + 6, res.replace(" ", "\n"), { bold: true });
    if (i < 3) f.l(pt(8, y + 58), pt(412, y + 58), { w: 1, dash: true, colour: GREY });
  });
  words(f, 230, 350, "living S bacteria are\nrecovered from it", { size: 12.5 });
  rect(f, 10, 388, 400, 44, LIGHT);
  words(f, 210, 405, "A transforming principle passed from the heat-killed\nS strain to the R strain: transfer of genetic material", { a: "middle", size: 12.5 });
  return f;
};

/** A phage: head, tail, legs. What is radioactive is drawn heavy: the coat or the DNA. */
function phage(f: Fig, x: number, y: number, hot: "coat" | "dna" | "", dna = true): void {
  const w = hot === "coat" ? 3.4 : 1.2;
  f.polygon([pt(x, y - 15), pt(x + 11, y - 9), pt(x + 11, y + 4), pt(x, y + 10), pt(x - 11, y + 4), pt(x - 11, y - 9)], WHITE, 1);
  f.path(`M ${n(x)} ${n(y - 15)} L ${n(x + 11)} ${n(y - 9)} V ${n(y + 4)} L ${n(x)} ${n(y + 10)} L ${n(x - 11)} ${n(y + 4)} V ${n(y - 9)} Z`, { width: w, colour: BLACK });
  f.l(pt(x, y + 10), pt(x, y + 24), { w: w + 0.6 });
  for (const s of [-1, 1]) f.polyline([pt(x, y + 24), pt(x + s * 8, y + 16), pt(x + s * 12, y + 28)], { colour: BLACK, width: w * 0.8 });
  if (dna) strand(f, [[x - 5, y - 6], [x + 4, y - 8], [x - 4, y - 1], [x + 5, y + 1]], { w: hot === "dna" ? 3.4 : 1 });
}
const hersheyChase: Draw = (m) => {
  const f = m(452);
  const cols: ["coat" | "dna", number][] = [["coat", 108], ["dna", 312]];
  f.l(pt(210, 8), pt(210, 400), { dash: true, w: 1.1, colour: GREY });
  const bacterium = (x: number, y: number) => blob(f, [[x - 62, y], [x - 54, y - 17], [x, y - 20], [x + 54, y - 17], [x + 62, y], [x + 54, y + 17], [x, y + 20], [x - 54, y + 17]], { fill: SHADE, w: 1.7 });
  for (const [hot, x] of cols) {
    words(f, x, 18, hot === "coat" ? "Radioactive ^{35}S:\nprotein coat labelled" : "Radioactive ^{32}P:\nDNA labelled", { a: "middle", bold: true, size: 12.5 });
    phage(f, x, 62, hot);
    flow(f, [x, 94], [x, 118]);
    // Infection: DNA enters, the coat stays outside.
    phage(f, x - 26, 126, hot, false);
    bacterium(x, 176);
    strand(f, [[x - 26, 162], [x - 20, 172], [x - 32, 178], [x - 18, 184]], { w: hot === "dna" ? 3.4 : 1.2 });
    flow(f, [x, 200], [x, 226]);
    // Blending: coats shaken off.
    const out = hot === "coat" ? -1 : 1;
    phage(f, x + out * 80, 240, hot, false);
    bacterium(x - out * 4, 250);
    strand(f, [[x - 14, 240], [x - 6, 252], [x - 18, 254], [x - 4, 262]], { w: hot === "dna" ? 3.4 : 1.2 });
    flow(f, [x, 274], [x, 300]);
    // Centrifugation: cells in the pellet, coats in the supernatant.
    f.path(`M ${n(x - 22)} 304 V 368 Q ${n(x - 22)} 390 ${n(x)} 390 Q ${n(x + 22)} 390 ${n(x + 22)} 368 V 304`, { fill: LIGHT, width: 1.8, colour: BLACK });
    f.path(`M ${n(x - 21)} 368 Q ${n(x - 21)} 389 ${n(x)} 389 Q ${n(x + 21)} 389 ${n(x + 21)} 368 Z`, { fill: hot === "dna" ? DARK : MID, width: 1, colour: BLACK });
    if (hot === "coat") for (const [a, b] of [[-10, 318], [8, 330], [-6, 346]] as const) f.circle(pt(x + a, b), 3.6, { fill: BLACK });
    else for (const [a, b] of [[-10, 318], [8, 330], [-6, 346]] as const) f.circle(pt(x + a, b), 3.6, { fill: WHITE, stroke: BLACK, width: 1 });
    words(f, x, 412, hot === "coat" ? "Radioactivity in the\nsupernatant (coats),\nnot in the bacteria" : "Radioactivity in the\nbacteria (DNA went in),\nnot in the supernatant", { a: "middle", size: 12.5 });
  }
  for (const [y, s] of [[140, "Infection"], [240, "Blending"], [336, "Centri-\nfugation"]] as const) words(f, 210, y, s, { a: "middle", bold: true, size: 12.5 });
  return f;
};

/** A DNA double strand as two wavy lines; "h" heavy (15N), "l" light (14N). */
function helix(f: Fig, x: number, y: number, a: "h" | "l", b: "h" | "l", w = 74): void {
  const wave = (s: number): XY[] => Array.from({ length: 33 }, (_, i) => [x + (w * i) / 32, y + s * 6 * Math.sin((i / 32) * 6 * Math.PI)]);
  strand(f, wave(1), { w: a === "h" ? 3.6 : 1.4, edge: a === "h" ? BLACK : GREY });
  strand(f, wave(-1), { w: b === "h" ? 3.6 : 1.4, edge: b === "h" ? BLACK : GREY });
}
const meselsonStahl: Draw = (m) => {
  const f = m(396);
  const gen: [number, string, ["h" | "l", "h" | "l"][]][] = [
    [14, "Grown in ^{15}N", [["h", "h"]]],
    [160, "Generation I\n(20 min in ^{14}N)", [["h", "l"], ["l", "h"]]],
    [306, "Generation II\n(40 min in ^{14}N)", [["h", "l"], ["l", "l"], ["l", "l"], ["l", "h"]]],
  ];
  gen.forEach(([x, name, dna], g) => {
    words(f, x + 48, 20, name, { a: "middle", bold: true, size: 12.5 });
    dna.forEach(([a, b], i) => helix(f, x + 10, 112 + (i - (dna.length - 1) / 2) * 26, a, b));
    if (g < 2) flow(f, [x + 100, 112], [x + 144, 112]);
    // Tube from the CsCl gradient: light bands near the top, heavy near the bottom.
    const c = x + 48;
    f.path(`M ${c - 20} 208 V 312 Q ${c - 20} 334 ${c} 334 Q ${c + 20} 334 ${c + 20} 312 V 208`, { fill: LIGHT, width: 1.8, colour: BLACK });
    const bandAt = (y: number, h: number) => rect(f, c - 19, y, 38, h, DARK, 0.8);
    if (g === 0) bandAt(296, 10);
    if (g === 1) bandAt(268, 10);
    if (g === 2) {
      bandAt(268, 8);
      bandAt(240, 8);
    }
    flow(f, [c, 176], [c, 202]);
  });
  words(f, 98, 190, "CsCl density\ngradient", { size: 12 });
  words(f, 88, 304, "Heavy", { size: 12.5 });
  words(f, 232, 278, "Hybrid", { size: 12.5 });
  words(f, 378, 250, "Light", { size: 12.5 });
  words(f, 378, 278, "Hybrid", { size: 12.5 });
  strand(f, [[14, 354], [44, 354]], { w: 3.6 });
  words(f, 50, 358, "strand with ^{15}N (heavy)", { size: 12.5 });
  strand(f, [[218, 354], [248, 354]], { w: 1.4, edge: GREY });
  words(f, 254, 358, "strand with ^{14}N (light)", { size: 12.5 });
  words(f, 210, 384, "Each new DNA keeps one parental strand: semiconservative", { a: "middle", size: 12.5 });
  return f;
};

const doubleHelix: Draw = (m) => {
  const f = m(372);
  const [X, y0, y1] = [92, 40, 332];
  const P = 146;
  const amp = 40;
  const at = (y: number, s: number) => X + s * amp * Math.sin(((y - y0) / P) * 2 * Math.PI);
  const ribbon = (s: number, from: number, to: number) => tube(f, Array.from({ length: 25 }, (_, i) => from + ((to - from) * i) / 24).map((y): XY => [at(y, s), y]), 9, s > 0 ? SHADE : WHITE, 1.4);
  // Base pairs: ten in each turn.
  for (let k = 0; k <= 20; k++) {
    const y = y0 + (k * P) / 10;
    if (Math.abs(at(y, 1) - at(y, -1)) > 24) f.l(pt(at(y, 1), y), pt(at(y, -1), y), { w: 2, colour: GREY });
  }
  // Right-handed: at every crossing the strand that rises from lower left to upper right lies in front.
  for (const front of [false, true])
    for (let h = 0; h <= 4; h++) {
      const yc = y0 + (h * P) / 2;
      const s = (h % 2 ? 1 : -1) * (front ? 1 : -1);
      ribbon(s, Math.max(y0, yc - P / 4), Math.min(y1, yc + P / 4));
    }
  words(f, X - 14, 24, "5′", { a: "end" });
  words(f, X + 14, 24, "3′");
  words(f, X - 14, y1 + 22, "3′", { a: "end" });
  words(f, X + 14, y1 + 22, "5′");
  f.l(pt(154, y0 + 6), pt(154, y0 + P + 6), { w: 1.2, arrow: "both" });
  words(f, 162, y0 + 66, "one turn:\n3.4 nm, about\n10 base pairs", { size: 12.5 });
  words(f, 162, 230, "0.34 nm between\none base pair and\nthe next", { size: 12.5 });
  f.line(pt(158, 232), pt(100, 227), { colour: GREY, width: LEADER }).circle(pt(100, 227), 1.7, { fill: BLACK });
  lab(f, R, 158, 296, "Sugar-phosphate\nbackbone", [at(292, 1), 292]);
  // Base pairing, face on.
  words(f, 340, 24, "Base pairs", { a: "middle", bold: true });
  const pair = (y: number, a: string, b: string, k: number, s: string) => {
    rect(f, 282, y, 34, 30, MID);
    rect(f, 364, y, 34, 30, LIGHT);
    f.t(299, y + 20, a, { a: "middle", bold: true, size: 15 });
    f.t(381, y + 20, b, { a: "middle", bold: true, size: 15 });
    for (let i = 0; i < k; i++) f.l(pt(319, y + 15 + (i - (k - 1) / 2) * 8), pt(361, y + 15 + (i - (k - 1) / 2) * 8), { w: 1.4, dash: true });
    words(f, 340, y + 48, s, { a: "middle", size: 12.5 });
  };
  pair(42, "A", "T", 2, "two hydrogen bonds");
  pair(128, "G", "C", 3, "three hydrogen bonds");
  words(f, 340, 212, "A purine always pairs\nwith a pyrimidine, so\nthe width stays the\nsame", { a: "middle", size: 12.5 });
  words(f, 344, 300, "The two chains are\nantiparallel", { a: "middle", size: 12.5 });
  return f;
};

const fingerprinting: Draw = (m) => {
  const f = m(438);
  const X = 124;
  const items = ["Isolation of DNA", "Digestion by restriction\nendonucleases", "Separation of fragments\nby electrophoresis", "Blotting on nylon or\nnitrocellulose membrane", "Hybridisation with a\nlabelled VNTR probe", "Detection of the bands\nby autoradiography"];
  let y = 10;
  items.forEach((s, i) => {
    if (i) {
      flow(f, [X, y], [X, y + 21]);
      y += 22;
    }
    y += box(f, X, y, 204, s, { fill: i === 5 ? SHADE : LIGHT });
  });
  // An autoradiograph: every band of the child is in the mother or the father.
  rect(f, 252, 92, 156, 190, LIGHT, 1.8);
  words(f, 330, 34, "Band pattern\n(example)", { a: "middle", bold: true });
  const lanes: [string, number[]][] = [["Mother", [122, 158, 214, 252]], ["Child", [122, 176, 214, 238]], ["Father", [140, 176, 238, 264]]];
  lanes.forEach(([s, bands], i) => {
    const x = 278 + i * 52;
    words(f, x, 84, s, { a: "middle", size: 12.5 });
    for (const b of bands) rect(f, x - 17, b, 34, 6, i === 1 ? BLACK : DARK, 0.8);
  });
  words(f, 330, 306, "Each band of the child\nmatches a band of the\nmother or the father", { a: "middle", size: 12.5 });
  words(f, 330, 366, "VNTRs differ in number\nof repeats from person\nto person", { a: "middle", size: 12.5 });
  return f;
};

/** Codons on the mRNA; the drawn tRNAs carry their complements. */
export const TRANSLATED: readonly [codon: string, amino: string][] = [["AUG", "Met"], ["CGA", "Arg"], ["UUU", "Phe"]];
export const anticodonOf = (codon: string): string => [...codon].map((c) => ({ A: "U", U: "A", G: "C", C: "G" })[c]!).join("");
const translation: Draw = (m) => {
  const f = m(330);
  const y = 230;
  const cx = [146, 200, 254];
  // Ribosome: small subunit under the mRNA, large subunit over it, holding two tRNAs.
  blob(f, [[96, 240], [110, 224], [172, 222], [236, 224], [250, 240], [236, 262], [172, 268], [110, 262]], { fill: SHADE, w: 1.7 });
  blob(f, [[92, 214], [84, 160], [104, 104], [172, 84], [242, 104], [262, 160], [254, 214], [214, 224], [130, 224]], { fill: LIGHT, w: 1.8 });
  f.l(pt(20, y), pt(400, y), { w: 3 });
  words(f, 14, y + 5, "5′", { a: "end" });
  words(f, 404, y + 5, "3′");
  TRANSLATED.forEach(([codon], i) => seq(f, cx[i] - 14, y + 18, codon, 14, { bold: true }));
  seq(f, 324, y + 18, "UAA", 14, { bold: true });
  words(f, 292, y + 14, "…", { a: "middle" });
  const trna = (x: number, bottom: number, codon: string, amino: string) => {
    rect(f, x - 21, bottom - 62, 42, 58, MID, 1.6);
    seq(f, x - 14, bottom - 10, anticodonOf(codon), 14, { bold: true, size: 12.5 });
    words(f, x, bottom - 38, "tRNA", { a: "middle", size: 12 });
    f.l(pt(x, bottom - 62), pt(x, bottom - 74), { w: 2 });
    f.circle(pt(x, bottom - 90), 17, { fill: WHITE, stroke: BLACK, width: 1.6 });
    words(f, x, bottom - 86, amino, { a: "middle", size: 12, bold: true });
  };
  trna(cx[0], 218, ...TRANSLATED[0]);
  trna(cx[1], 218, ...TRANSLATED[1]);
  for (const c of [0, 1]) for (const d of [-14, 0, 14]) f.l(pt(cx[c] + d, 216), pt(cx[c] + d, 226), { w: 1.1 });
  f.l(pt(cx[0] + 17, 128), pt(cx[1] - 17, 128), { w: 3 });
  trna(330, 160, ...TRANSLATED[2]);
  sweep(f, [[330, 164], [318, 188], [292, 198], [266, 196]]);
  words(f, 336, 28, "next charged\ntRNA", { a: "middle", size: 12.5 });
  cap(f, 173, 40, "Peptide bond", [173, 128]);
  lab(f, L, 74, 116, "Large\nsubunit", [98, 132]);
  lab(f, L, 84, 276, "Small\nsubunit", [118, 254]);
  cap(f, 160, 296, "Start codon", [146, 252], { under: true, size: 12.5 });
  cap(f, 338, 296, "Stop codon", [338, 252], { under: true, size: 12.5 });
  words(f, 44, y - 10, "UTR", { a: "middle", size: 12 });
  words(f, 384, y - 10, "UTR", { a: "middle", size: 12 });
  words(f, 210, 322, "The ribosome moves codon by codon along the mRNA, 5′ to 3′", { a: "middle", size: 12.5 });
  return f;
};

const miller: Draw = (m) => {
  const f = m(396);
  // Closed glass circuit: boiling flask, gas flask with electrodes, condenser, trap, and back.
  tube(f, [[110, 268], [110, 170], [110, 96], [116, 84], [130, 80], [180, 80], [236, 80]], 13, WHITE, 1.6);
  tube(f, [[262, 120], [262, 200], [262, 300], [256, 330], [236, 340], [180, 340], [140, 326], [118, 306]], 13, WHITE, 1.6);
  // Condensed liquid in the trap.
  strand(f, [[262, 296], [261, 312], [254, 330], [236, 340], [180, 340]], { w: 12, edge: MID });
  f.circle(pt(110, 290), 36, { fill: WHITE, stroke: BLACK, width: 1.8 });
  f.path("M 75 298 A 36 36 0 0 0 145 298 Z", { fill: MID, colour: BLACK, width: 1.2 });
  for (const [x, y] of [[96, 310], [110, 316], [124, 308], [108, 303]] as const) f.circle(pt(x, y), 2.6, { fill: WHITE, stroke: BLACK, width: 1 });
  f.shape([pt(103.6, 250), pt(116.4, 250), pt(116.4, 262), pt(103.6, 262)], WHITE);
  f.circle(pt(262, 80), 46, { fill: LIGHT, stroke: BLACK, width: 1.8 });
  f.shape([pt(210, 73.6), pt(222, 73.6), pt(222, 86.4), pt(210, 86.4)], LIGHT);
  f.shape([pt(255.6, 119), pt(268.4, 119), pt(268.4, 131), pt(255.6, 131)], LIGHT);
  // Electrodes and the spark between their tips.
  f.l(pt(232, 16), pt(251, 72), { w: 2.8 });
  f.l(pt(292, 16), pt(273, 72), { w: 2.8 });
  f.polyline([pt(251, 72), pt(257, 66), pt(261, 78), pt(266, 67), pt(273, 72)], { colour: BLACK, width: 1.4 });
  // Condenser jacket.
  rect(f, 243, 160, 12.5, 78, SHADE, 1.4);
  rect(f, 268.5, 160, 12.5, 78, SHADE, 1.4);
  flow(f, [326, 226], [283, 226]);
  flow(f, [283, 172], [326, 172]);
  words(f, 330, 230, "Cold water in", { size: 12 });
  words(f, 330, 176, "Water out", { size: 12 });
  // Burner.
  flow(f, [110, 368], [110, 332]);
  words(f, 110, 384, "Heat", { a: "middle" });
  flow(f, [92, 210], [92, 150]);
  words(f, 84, 176, "Water\nvapour", { a: "end" });
  flow(f, [294, 262], [294, 290]);
  lab(f, L, 60, 290, "Boiling\nwater", [92, 306]);
  lab(f, R, 306, 34, "Electrodes\n(electric\ndischarge)", [287, 31]);
  lab(f, R, 318, 106, "CH_4, NH_3, H_2\nand water\nvapour", [284, 96], { size: 12.5 });
  lab(f, L, 222, 199, "Condenser", [247, 199]);
  lab(f, R, 296, 338, "Liquid with\norganic molecules\n(amino acids)", [246, 336]);
  return f;
};

export const PROCESSES: Record<string, Draw> = {
  miller,
  nucleosome,
  griffith,
  "hershey-chase": hersheyChase,
  "meselson-stahl": meselsonStahl,
  "double-helix": doubleHelix,
  "dna-fingerprinting": fingerprinting,
  translation,
};
