/** BIO-SOLUTION-FIGURES-1 - Molecular Basis of Inheritance: lac operon, replication fork, tRNA, polynucleotide, transcription. Generator code. */
import { BLACK, DARK, GREY, LEADER, LIGHT, MID, SHADE, WHITE, add, blob, box, cap, complement, ell, flow, lab, lerp, n, pt, rect, seq, strand, sub, sweep, unit, wave, words, type Draw, type Fig, type Pt, type XY } from "./bio";

const L = "l" as const;
const R = "r" as const;

// ---------------------------------------------------------------- lac operon

const GENES: readonly [string, number][] = [["p", 26], ["i", 62], ["p", 28], ["o", 28], ["z", 92], ["y", 52], ["a", 34]];
/** The row of genes at height y; returns the centre x of each. */
function genes(f: Fig, y: number): number[] {
  let x = 24;
  return GENES.map(([g, w]) => {
    rect(f, x, y, w, 26, g === "o" ? MID : g === "z" || g === "y" || g === "a" ? SHADE : LIGHT);
    f.t(x + w / 2, y + 18, g, { a: "middle", bold: true });
    x += w;
    return x - w / 2;
  });
}
/** Repressor: a rounded body with a notch below, where the inducer fits. */
const repressor = (f: Fig, x: number, y: number) => blob(f, [[x - 22, y], [x - 14, y - 11], [x, y - 13], [x + 14, y - 11], [x + 22, y], [x + 14, y + 10], [x + 6, y + 9], [x, y + 2], [x - 6, y + 9], [x - 14, y + 10]], { fill: DARK, w: 1.3 });
const inducer = (f: Fig, x: number, y: number) => ell(f, x, y, 5.5, 8, { fill: WHITE, w: 1.5 });
const polymerase = (f: Fig, x: number, y: number) => ell(f, x, y, 25, 12, { fill: WHITE, w: 1.5 });

function lacOn(f: Fig, y: number): void {
  words(f, 24, y, "In presence of inducer (switched on)", { bold: true });
  polymerase(f, 127, y + 27);
  flow(f, [152, y + 27], [184, y + 27]);
  const g = genes(f, y + 34);
  lab(f, R, 196, y + 23, "RNA polymerase", [139, y + 24]);
  const b = y + 60;
  // The i gene makes the repressor all the time.
  flow(f, [g[1], b], [g[1], b + 22]);
  strand(f, wave([g[1] - 40, b + 32], [g[1] + 40, b + 32], 5, 3), { w: 2 });
  words(f, g[1], b + 56, "Repressor mRNA", { a: "middle", size: 12.5 });
  flow(f, [g[1], b + 62], [g[1], b + 84]);
  repressor(f, g[1], b + 100);
  words(f, g[1] + 28, b + 98, "Repressor", { size: 12.5 });
  // Inducer fits the repressor and changes it.
  inducer(f, 24, b + 128);
  flow(f, [34, b + 128], [g[1] - 5, b + 128]);
  f.l(pt(g[1], b + 116), pt(g[1], b + 142), { arrow: "end", w: 1.4 });
  words(f, 8, b + 156, "Inducer\n(lactose)", { size: 12.5 });
  repressor(f, g[1] + 6, b + 160);
  inducer(f, g[1] + 6, b + 170);
  words(f, g[1] + 34, b + 160, "Inactive repressor\n(inducer bound to it)", { size: 12.5 });
  // z, y and a are transcribed into one lac mRNA and translated.
  flow(f, [g[4], b], [g[4], b + 22]);
  words(f, g[4] + 9, b + 16, "Transcription", { size: 12.5 });
  strand(f, wave([184, b + 34], [354, b + 34], 5, 6), { w: 2 });
  words(f, 360, b + 38, "lac mRNA", { size: 12.5 });
  [[g[4] - 6, "β-galacto-\nsidase"], [g[5], "Permease"], [g[6] + 18, "Trans-\nacetylase"]].forEach(([x, s]) => {
    flow(f, [x as number, b + 44], [x as number, b + 72]);
    words(f, x as number, b + 88, s as string, { a: "middle", size: 12.5 });
  });
  // Whole names for the two that are broken over lines, as the marking scheme writes them.
  f.labels.push("β-galactosidase", "Transacetylase");
  words(f, (g[4] - 6 + g[5]) / 2, b + 62, "Translation", { a: "middle", size: 12 });
}
function lacOff(f: Fig, y: number): void {
  words(f, 24, y, "In absence of inducer (switched off)", { bold: true });
  const g = genes(f, y + 48);
  // The repressor sits on the operator, so the polymerase at the promoter cannot move on.
  ell(f, 114, y + 40, 18, 11, { fill: WHITE, w: 1.5 });
  repressor(f, g[3] + 5, y + 40);
  lab(f, L, 108, y + 20, "RNA polymerase", [112, y + 38], { size: 12.5 });
  lab(f, R, 196, y + 32, "Repressor bound to the operator", [g[3] + 17, y + 38]);
  const b = y + 74;
  flow(f, [g[1], b], [g[1], b + 22]);
  strand(f, wave([g[1] - 40, b + 32], [g[1] + 40, b + 32], 5, 3), { w: 2 });
  words(f, g[1], b + 56, "Repressor mRNA", { a: "middle", size: 12.5 });
  flow(f, [g[1], b + 62], [g[1], b + 84]);
  repressor(f, g[1], b + 100);
  words(f, g[1], b + 130, "Repressor", { a: "middle", size: 12.5 });
  f.polyline([pt(g[1] + 24, b + 99), pt(g[3], b + 99), pt(g[3], b + 10)], { colour: BLACK, width: 1.4 });
  f.arrowHead(pt(g[3], b + 20), pt(g[3], b + 3), BLACK, 8);
  words(f, g[3] + 14, b + 32, "The repressor binds the operator\nregion (o) and prevents RNA\npolymerase from transcribing\nthe operon: no lac mRNA", { size: 12.5 });
}

// ---------------------------------------------------------------- replication

/** Fork moving to the left. Each strand is antiparallel to the one it is paired with. */
const fork: Draw = (m) => {
  const f = m(312);
  const arm = (s: 1 | -1) => (t: number, inset: number): Pt => {
    const p = lerp(pt(150, 156 + 8 * s), pt(368, 156 + 118 * s), t);
    const u = unit(sub(pt(368, 156 + 118 * s), pt(150, 156 + 8 * s)));
    return add(p, pt(u.y * s, -u.x * s), inset);
  };
  const [up, dn] = [arm(-1), arm(1)];
  for (const [s, at] of [[-1, up], [1, dn]] as const) {
    const y = 156 + 8 * s;
    f.polyline([pt(26, y), pt(150, y), at(1, 0)], { colour: BLACK, width: 2.6 });
  }
  for (let x = 32; x < 150; x += 9) f.l(pt(x, 149), pt(x, 163), { w: 1, colour: GREY });
  // Leading strand: one strand growing towards the fork. Lagging strand: fragments growing away from it.
  f.l(up(0.97, 15), up(0.2, 15), { w: 2.6, arrow: "end", colour: DARK });
  for (const [a, b] of [[0.2, 0.42], [0.48, 0.7], [0.76, 0.98]] as const) f.l(dn(a, 15), dn(b, 15), { w: 2.6, arrow: "end", colour: DARK });
  // Ends.
  words(f, 16, 146, "5′", { a: "middle" });
  words(f, 16, 175, "3′", { a: "middle" });
  words(f, 380, 40, "3′", { a: "middle" });
  words(f, 380, 282, "5′", { a: "middle" });
  words(f, 380, 66, "5′", { a: "middle" });
  words(f, 184, 147, "3′", { a: "middle" });
  words(f, 188, 175, "5′", { a: "middle" });
  words(f, 378, 252, "3′", { a: "middle" });
  cap(f, 84, 96, "Template DNA\n(parental strands)", [84, 148]);
  f.line(pt(84, 116), pt(154, 145), { colour: GREY, width: LEADER });
  words(f, 128, 38, "Continuous synthesis\n(leading strand)", { a: "middle" });
  f.line(pt(202, 38), up(0.72, 15), { colour: GREY, width: LEADER }).circle(up(0.72, 15), 1.7, { fill: BLACK });
  words(f, 122, 252, "Discontinuous synthesis\n(lagging strand)", { a: "middle" });
  f.line(pt(204, 250), dn(0.32, 15), { colour: GREY, width: LEADER }).circle(dn(0.32, 15), 1.7, { fill: BLACK });
  lab(f, R, 318, 156, "Newly\nsynthesised\nstrands", [[up(0.6, 15).x, up(0.6, 15).y], [dn(0.62, 15).x, dn(0.62, 15).y]]);
  cap(f, 268, 298, "Okazaki fragments", [dn(0.86, 15).x, dn(0.86, 15).y], { under: true });
  flow(f, [70, 198], [30, 198]);
  words(f, 76, 202, "fork moves", { size: 12 });
  return f;
};

// ---------------------------------------------------------------- tRNA

/** Clover-leaf tRNA drawn so that its anticodon runs 3′ to 5′ from left to right, antiparallel to the codon below it. */
const trna = (short: string, name: string, anticodon: string, codon: string): Draw => (m) => {
  const f = m(392);
  const X = 200;
  const W = 11;
  const p = (x: number, y: number) => `${n(X + x)} ${n(y)}`;
  // One strand: 5′ end (right), right arm, anticodon arm, left arm, 3′ end (left).
  f.path(
    `M ${p(W, 62)} L ${p(W, 132)} Q ${p(W, 142)} ${p(W + 10, 142)} L ${p(68, 142)} A 21 21 0 1 1 ${p(68, 164)} L ${p(W + 10, 164)} Q ${p(W, 164)} ${p(W, 176)} L ${p(W, 232)} ` +
      `C ${p(48, 246)} ${p(44, 292)} ${p(26, 298)} L ${p(-26, 298)} C ${p(-44, 292)} ${p(-48, 246)} ${p(-W, 232)} L ${p(-W, 176)} Q ${p(-W, 164)} ${p(-W - 10, 164)} L ${p(-68, 164)} A 21 21 0 1 1 ${p(-68, 142)} L ${p(-W - 10, 142)} Q ${p(-W, 142)} ${p(-W, 132)} L ${p(-W, 46)}`,
    { colour: BLACK, width: 2.6 },
  );
  const rung = (a: XY, b: XY) => f.l(pt(X + a[0], a[1]), pt(X + b[0], b[1]), { w: 1.1, colour: GREY });
  for (let y = 70; y < 130; y += 10) rung([-W + 2, y], [W - 2, y]);
  for (let y = 186; y < 232; y += 10) rung([-W + 2, y], [W - 2, y]);
  for (const s of [-1, 1]) for (let x = 30; x < 68; x += 10) rung([s * x, 144], [s * x, 162]);
  // Amino acid on the 3′ end.
  f.circle(pt(X - W, 28), 18, { fill: MID, stroke: BLACK, width: 1.6 });
  words(f, X - W, 32.5, short, { a: "middle", bold: true });
  words(f, X - W - 9, 62, "3′", { a: "end" });
  words(f, X + W + 5, 60, "5′");
  // Anticodon, base-paired with the codon on the mRNA.
  rect(f, X - 27, 288, 54, 20, WHITE);
  seq(f, X - 17, 303, anticodon, 17, { bold: true });
  for (const x of [-17, 0, 17]) f.l(pt(X + x, 310), pt(X + x, 325), { w: 1.2 });
  seq(f, X - 17, 339, codon, 17, { bold: true });
  f.l(pt(70, 346), pt(330, 346), { w: 3 });
  words(f, X - 34, 306, "3′", { a: "end", size: 12 });
  words(f, X + 34, 306, "5′", { size: 12 });
  words(f, 60, 351, "5′", { a: "end" });
  words(f, 340, 351, "3′");
  lab(f, L, X - 60, 28, name, [X - W - 17, 28]);
  lab(f, R, 262, 40, "Amino acid\nacceptor end (3′)", [X - W, 54]);
  words(f, 262, 88, "5′ end");
  f.line(pt(258, 84), pt(X + W, 74), { colour: GREY, width: LEADER }).circle(pt(X + W, 74), 1.7, { fill: BLACK });
  lab(f, L, 128, 256, "Anticodon\nloop", [X - 37, 262]);
  lab(f, R, 278, 286, "Anticodon", [X + 27, 294]);
  lab(f, R, 278, 326, "Codon", [X + 27, 335]);
  words(f, 90, 368, "mRNA");
  words(f, 20, 200, "tRNA", { bold: true });
  f.line(pt(56, 196), pt(X - W, 206), { colour: GREY, width: LEADER }).circle(pt(X - W, 206), 1.7, { fill: BLACK });
  return f;
};

// ---------------------------------------------------------------- polynucleotide chain

const polynucleotide: Draw = (m) => {
  const f = m(540);
  const X = 172;
  /** An oxygen atom at a corner of the chain: the lines meet behind it. */
  const oxygen = (x: number, y: number) => f.circle(pt(x, y), 7, { fill: WHITE }).t(x, y + 4.5, "O", { a: "middle" });
  const names: [string, string][] = [["A", "Adenine"], ["T", "Thymine"], ["G", "Guanine"]];
  names.forEach(([b, name], i) => {
    const y = 50 + i * 152;
    const c = pt(X + 22, y + 82);
    // Phosphate group, then the 5′ carbon.
    const P = pt(X, y);
    f.l(pt(X, i ? y : y - 20), pt(X, y + 24), { w: 1.6 });
    if (!i) f.t(X, y - 23, "O^−", { a: "middle" });
    for (const [dx, s] of [[-30, "O^−"], [30, "O"]] as const) {
      if (dx > 0) for (const k of [-2, 2]) f.l(pt(X + 10, y + k), pt(X + dx - 7, y + k), { w: 1.3 });
      else f.l(pt(X - 10, y), pt(X + dx + 9, y), { w: 1.4 });
      f.t(X + dx, y + 4.5, s, { a: "middle" });
    }
    f.circle(P, 11, { fill: MID, stroke: BLACK, width: 1.5 });
    f.t(X, y + 4.5, "P", { a: "middle", bold: true });
    
    // Pentose ring: O at the top, carbons 1′ to 4′ round it.
    const ringPts = [pt(c.x, c.y - 21), pt(c.x + 23, c.y - 4), pt(c.x + 14, c.y + 21), pt(c.x - 14, c.y + 21), pt(c.x - 23, c.y - 4)];
    f.l(pt(X, y + 24), pt(X, y + 46), { w: 1.6 });
    oxygen(X, y + 25);
    f.t(X - 6, y + 56, "CH_2", { a: "middle" });
    f.l(pt(X - 1, y + 61), ringPts[4], { w: 1.6 });
    f.polygon(ringPts, LIGHT, 1, BLACK);
    oxygen(c.x, c.y - 21);
    f.t(X - 24, y + 56, "5′", { a: "end", size: 12 });
    f.t(c.x - 20, c.y + 32, "3′", { a: "end", size: 12 });
    // 3′ carbon to the next phosphate through O, or to the free hydroxyl.
    const down = pt(c.x - 14, c.y + 38);
    f.l(ringPts[3], down, { w: 1.6 });
    if (i < 2) {
      f.l(down, pt(X, y + 152), { w: 1.6 });
      oxygen(down.x - 1, down.y + 4);
    } else f.t(down.x - 5, down.y + 12, "OH");
    // Base on the 1′ carbon.
    f.l(ringPts[1], pt(c.x + 50, c.y - 4), { w: 1.6 });
    rect(f, c.x + 50, c.y - 19, 30, 30, SHADE);
    f.t(c.x + 65, c.y + 1, b, { a: "middle", bold: true, size: 15 });
    f.t(c.x + 86, c.y + 1, name);
  });
  words(f, 226, 36, "5′ end (phosphate)", { bold: true });
  words(f, 222, 512, "3′ end (hydroxyl)", { bold: true });
  f.polyline([pt(118, 40), pt(110, 40), pt(110, 492), pt(118, 492)], { colour: BLACK, width: 1.1 });
  words(f, 104, 254, "Sugar-\nphosphate\nbackbone", { a: "end" });
  lab(f, R, 262, 78, "Deoxyribose sugar", [200, 134]);
  lab(f, R, 262, 180, "Phosphodiester bond", [176, 188]);
  lab(f, R, 262, 330, "N-glycosidic bond", [232, 280]);
  words(f, 284, 222, "Nitrogenous bases:\nA, T, G", { size: 12 });
  return f;
};

// ---------------------------------------------------------------- transcription

/** Transcription unit: template strand 3′→5′ above, coding strand 5′→3′ below; the promoter is at the 5′ end of the coding strand. */
const transcriptionUnit = (coding: string): Draw => (m) => {
  const f = m(228);
  const x0 = 124;
  const step = 15.2;
  const [t, c] = [96, 140];
  rect(f, 32, 78, 74, 78, SHADE);
  rect(f, 310, 78, 78, 78, SHADE);
  for (const y of [t, c]) f.l(pt(28, y), pt(392, y), { w: 2 });
  seq(f, x0, t - 7, complement(coding), step, { bold: true });
  seq(f, x0, c + 18, coding, step, { bold: true });
  for (let i = 0; i < coding.length; i++) f.l(pt(x0 + i * step, t), pt(x0 + i * step, c), { w: 1, colour: GREY });
  words(f, 14, t + 5, "3′", { a: "middle" });
  words(f, 406, t + 5, "5′", { a: "middle" });
  words(f, 14, c + 5, "5′", { a: "middle" });
  words(f, 406, c + 5, "3′", { a: "middle" });
  words(f, 69, 122, "Promoter", { a: "middle", bold: true });
  words(f, 349, 122, "Terminator", { a: "middle", bold: true, size: 12.5 });
  f.polyline([pt(110, 78), pt(110, 58), pt(134, 58)], { colour: BLACK, width: 1.4 });
  f.arrowHead(pt(126, 58), pt(142, 58), BLACK, 8);
  words(f, 148, 62, "Transcription start site", { size: 12 });
  cap(f, 304, 30, "Template strand (3′ → 5′)", [304, t]);
  cap(f, 304, 214, "Coding strand (5′ → 3′)", [304, c], { under: true });
  f.polyline([pt(116, 166), pt(116, 172), pt(298, 172), pt(298, 166)], { colour: BLACK, width: 1.1 });
  words(f, 208, 188, "Structural gene", { a: "middle" });
  return f;
};

const dogma: Draw = (m) => {
  const f = m(172);
  box(f, 52, 86, 70, "DNA", { bold: true, h: 34 });
  box(f, 210, 86, 70, "mRNA", { bold: true, h: 34 });
  box(f, 368, 86, 78, "Protein", { bold: true, h: 34 });
  flow(f, [88, 103], [173, 103]);
  flow(f, [246, 103], [327, 103]);
  words(f, 130, 95, "Transcription", { a: "middle", size: 12 });
  words(f, 287, 95, "Translation", { a: "middle", size: 12 });
  sweep(f, [[38, 85], [18, 58], [30, 34], [56, 30], [80, 44], [80, 66], [68, 84]]);
  words(f, 94, 44, "Replication\n(DNA replicates)", { size: 12.5 });
  return f;
};

const processing: Draw = (m) => {
  const f = m(436);
  const x0 = 80;
  const EX: [number, number][] = [[0, 44], [80, 36], [152, 48]];
  const rna = (y: number, o: { cap?: boolean; tail?: boolean; loops?: boolean }) => {
    f.l(pt(x0, y), pt(x0 + 200, y), { w: 2 });
    for (const [a, w] of EX) rect(f, x0 + a, y - 7, w, 14, DARK);
    if (o.loops) for (const a of [44, 116]) {
      f.shape([pt(x0 + a + 1, y - 3), pt(x0 + a + 35, y - 3), pt(x0 + a + 35, y + 3), pt(x0 + a + 1, y + 3)], WHITE);
      strand(f, [[x0 + a, y], [x0 + a + 8, y - 12], [x0 + a + 4, y - 24], [x0 + a + 18, y - 33], [x0 + a + 32, y - 24], [x0 + a + 28, y - 12], [x0 + a + 36, y]], { w: 2 });
    }
    ends(y, x0 + 200, o);
  };
  const ends = (y: number, x1: number, o: { cap?: boolean; tail?: boolean }) => {
    if (o.cap) {
      f.circle(pt(x0 - 10, y), 10, { fill: MID, stroke: BLACK, width: 1.4 });
      f.t(x0 - 10, y + 4, "^mG", { a: "middle", size: 11 });
    }
    f.t(x0 - (o.cap ? 28 : 12), y + 5, "5′", { a: "end" });
    if (o.tail) {
      f.l(pt(x1, y), pt(x1 + 8, y), { w: 2 });
      f.t(x1 + 10, y + 4.5, "AAAA");
    }
    f.t(x1 + (o.tail ? 54 : 10), y + 5, "3′");
  };
  rna(44, {});
  words(f, 290, 16, "hnRNA", { bold: true });
  lab(f, L, 72, 18, "Exon", [x0 + 14, 40]);
  lab(f, R, 152, 18, "Intron", [x0 + 62, 44]);
  flow(f, [180, 58], [180, 92]);
  words(f, 190, 80, "Capping");
  rna(118, { cap: true });
  words(f, 32, 148, "Cap (methyl guanosine triphosphate)", { size: 12 });
  flow(f, [180, 154], [180, 184]);
  words(f, 190, 174, "Tailing (polyadenylation)");
  rna(210, { cap: true, tail: true });
  lab(f, R, 308, 238, "Poly A tail", [308, 220]);
  flow(f, [180, 224], [180, 250]);
  words(f, 170, 242, "Splicing", { a: "end" });
  rna(302, { cap: true, tail: true, loops: true });
  words(f, 180, 332, "introns removed, exons joined", { a: "middle", size: 12 });
  flow(f, [180, 338], [180, 368]);
  const w = EX.map((e) => e[1]);
  let x = x0;
  for (const k of w) {
    rect(f, x, 387, k, 14, DARK);
    x += k;
  }
  ends(394, x, { cap: true, tail: true });
  words(f, x0 + 60, 424, "mRNA (mature)", { a: "middle", bold: true });
  return f;
};

export const MOLECULAR: Record<string, Draw> = {
  "lac-on": (m) => {
    const f = m(260);
    lacOn(f, 18);
    return f;
  },
  "lac-off": (m) => {
    const f = m(236);
    lacOff(f, 18);
    return f;
  },
  "lac-off-on": (m) => {
    const f = m(500);
    lacOff(f, 18);
    f.l(pt(16, 234), pt(404, 234), { w: 1, dash: true, colour: GREY });
    lacOn(f, 256);
    return f;
  },
  "replication-fork": fork,
  "trna-met": trna("Met", "Methionine", "UAC", "AUG"),
  "trna-tyr": trna("Tyr", "Tyrosine", "AUG", "UAC"),
  "trna-phe": trna("Phe", "Phenylalanine", "AAA", "UUU"),
  "trna-arg": trna("Arg", "Arginine", "UCU", "AGA"),
  "polynucleotide-atg": polynucleotide,
  "transcription-unit-coding": transcriptionUnit("ATGCATGCATAG"),
  "transcription-unit-template": transcriptionUnit("TACGTACGTATG"),
  "central-dogma": dogma,
  "mrna-processing": processing,
};
