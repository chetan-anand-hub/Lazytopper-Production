/** BIO-SOLUTION-FIGURES-1 - Biotechnology: restriction cuts and rDNA (strands computed from the site), vectors, bioreactor, flow charts. Generator code. */
import { BLACK, DARK, GREY, LEADER, LIGHT, MID, SHADE, WHITE, blob, box, cap, complement, ell, flow, lab, polar, pt, rect, seq, strand, tube, words, type Draw, type Fig, type XY } from "./bio";

const L = "l" as const;
const R = "r" as const;
const STEP = 14;
const GAP = 22;

/** A restriction site read 5′ to 3′ and the number of bases before the cut; the same cut falls on the other strand, as the site is a palindrome. */
export interface Site {
  enzyme: string;
  top: string;
  cut: number;
}
export const ECORI: Site = { enzyme: "EcoRI", top: "GAATTC", cut: 1 };
export const BAMHI: Site = { enzyme: "BamHI", top: "GGATCC", cut: 1 };
/** The two fragments: [top, bottom] strand letters of the left one and of the right one, and the single-stranded overhang. */
export function digest(s: Site): { left: [string, string]; right: [string, string]; sticky: string } {
  const bottom = complement(s.top);
  const k = s.top.length - s.cut;
  return { left: [s.top.slice(0, s.cut), bottom.slice(0, k)], right: [s.top.slice(s.cut), bottom.slice(k)], sticky: s.top.slice(s.cut, k) };
}
interface Flank {
  l?: string;
  r?: string;
}
/** Two paired strands with letters from x (centre of the first base); flanking DNA is drawn as a line in the colour given. */
function duplex(f: Fig, x: number, y: number, top: [number, string], bottom: [number, string], flank: Flank, long = 38): void {
  const N = 6;
  if (top[1]) seq(f, x + top[0] * STEP, y, top[1], STEP, { bold: true });
  if (bottom[1]) seq(f, x + bottom[0] * STEP, y + GAP, bottom[1], STEP, { bold: true });
  for (const dy of [-4.5, GAP - 4.5]) {
    if (flank.l) f.l(pt(x - 10 - long, y + dy), pt(x - 10, y + dy), { w: 4, colour: flank.l });
    if (flank.r) f.l(pt(x + (N - 1) * STEP + 10, y + dy), pt(x + (N - 1) * STEP + 10 + long, y + dy), { w: 4, colour: flank.r });
  }
}
/** Staggered cut through a site drawn at (x, y): an arrow on each strand and the line of the cut. */
function cutLine(f: Fig, x: number, y: number, s: Site): void {
  const a = x + (s.cut - 0.5) * STEP;
  const b = x + (s.top.length - s.cut - 0.5) * STEP;
  f.polyline([pt(a, y - 13), pt(a, y + 5.5), pt(b, y + 5.5), pt(b, y + GAP + 4)], { colour: GREY, width: 1.2, dash: true });
  f.l(pt(a, y - 32), pt(a, y - 14), { arrow: "end", w: 1.6 });
  f.l(pt(b, y + GAP + 24), pt(b, y + GAP + 6), { arrow: "end", w: 1.6 });
}
const VECTOR = "#111111";
const FOREIGN = "#97a1ae";
const rdna = (s: Site, name = s.enzyme): Draw => (m) => {
  const f = m(452);
  const d = digest(s);
  const all = complement(s.top);
  const N = s.top.length;
  const [xv, xf] = [66, 284];
  const between = `${s.top[s.cut - 1]} and ${s.top[s.cut]}`;
  words(f, 8, 20, "Step 1", { bold: true });
  words(f, xv + 35, 40, "Vector DNA", { a: "middle", bold: true });
  words(f, xf + 35, 40, "Foreign DNA", { a: "middle", bold: true });
  duplex(f, xv, 92, [0, s.top], [0, all], { l: VECTOR, r: VECTOR }, 34);
  duplex(f, xf, 92, [0, s.top], [0, all], { l: FOREIGN, r: FOREIGN }, 34);
  for (const x of [xv, xf]) {
    cutLine(f, x, 92, s);
    words(f, x - 48, 92, "5′", { a: "end", size: 12.5 });
    words(f, x - 48, 92 + GAP, "3′", { a: "end", size: 12.5 });
    words(f, x + 116, 92, "3′", { size: 12.5 });
    words(f, x + 116, 92 + GAP, "5′", { size: 12.5 });
  }
  words(f, 210, 158, `${name} cuts both DNA between ${between}`, { a: "middle" });
  flow(f, [210, 166], [210, 192]);
  words(f, 8, 194, "Step 2", { bold: true });
  // The left piece of the vector and the right piece of the foreign DNA, their sticky ends facing.
  duplex(f, 96, 236, [0, d.left[0]], [0, d.left[1]], { l: VECTOR });
  duplex(f, 240, 236, [s.cut, d.right[0]], [N - s.cut, d.right[1]], { r: FOREIGN });
  words(f, 60, 214, "Vector DNA", { a: "middle", size: 12 });
  words(f, 344, 214, "Foreign DNA", { a: "middle", size: 12 });
  const [lx, rx] = [96 + ((s.cut + N - s.cut - 1) / 2) * STEP, 240 + ((s.cut + N - s.cut - 1) / 2) * STEP];
  cap(f, 200, 292, `Sticky ends (${d.sticky})`, [lx, 236 + GAP + 4], { under: true });
  f.line(pt(200, 279), pt(rx, 240), { colour: GREY, width: LEADER }).circle(pt(rx, 240), 1.7, { fill: BLACK });
  flow(f, [210, 302], [210, 346]);
  words(f, 220, 314, "Foreign DNA joins the vector\nat the sticky ends;\nDNA ligase seals them", { size: 12 });
  words(f, 8, 346, "Step 3", { bold: true });
  duplex(f, 175, 386, [0, s.top], [0, all], { l: VECTOR, r: FOREIGN }, 90);
  words(f, 68, 386, "5′", { a: "end", size: 12.5 });
  words(f, 68, 386 + GAP, "3′", { a: "end", size: 12.5 });
  words(f, 352, 386, "3′", { size: 12.5 });
  words(f, 352, 386 + GAP, "5′", { size: 12.5 });
  words(f, 210, 440, "Recombinant DNA", { a: "middle", bold: true });
  return f;
};

const action = (s: Site, site = `Cut site between ${s.top[s.cut - 1]} and ${s.top[s.cut]}`): Draw => (m) => {
  const f = m(300);
  const d = digest(s);
  const N = s.top.length;
  const x = 175;
  words(f, 110, 26, `Restriction enzyme: ${s.enzyme}`, { bold: true });
  duplex(f, x, 76, [0, s.top], [0, complement(s.top)], { l: VECTOR, r: VECTOR }, 44);
  cutLine(f, x, 76, s);
  const ends = (a: number, y: number, b: number, t: [string, string]) => {
    words(f, a, y, t[0], { a: "end", size: 12 });
    words(f, b, y, t[1], { size: 12 });
  };
  ends(x - 60, 76, x + 130, ["5′", "3′"]);
  ends(x - 60, 76 + GAP, x + 130, ["3′", "5′"]);
  words(f, 8, 92, "Substrate\nDNA", { bold: true, size: 12 });
  words(f, 336, 74, site.replace(" between ", "\nbetween\n"), { size: 12 });
  flow(f, [210, 130], [210, 168]);
  words(f, 220, 154, "both strands are cut", { size: 12 });
  // Fragments, with every end marked.
  const [a, b] = [82, 262];
  duplex(f, a, 204, [0, d.left[0]], [0, d.left[1]], { l: VECTOR });
  duplex(f, b, 204, [s.cut, d.right[0]], [N - s.cut, d.right[1]], { r: VECTOR });
  words(f, a - 52, 204, "5′", { a: "end", size: 12 });
  words(f, a - 52, 204 + GAP, "3′", { a: "end", size: 12 });
  words(f, a + s.cut * STEP - 3, 204, "3′", { size: 12 });
  words(f, a + (N - s.cut) * STEP - 3, 204 + GAP, "5′", { size: 12 });
  words(f, b + (s.cut - 1) * STEP + 3, 204, "5′", { a: "end", size: 12 });
  words(f, b + (N - s.cut - 1) * STEP + 3, 204 + GAP, "3′", { a: "end", size: 12 });
  words(f, b + 122, 204, "3′", { size: 12 });
  words(f, b + 122, 204 + GAP, "5′", { size: 12 });
  const mid = ((N - 1) / 2) * STEP;
  cap(f, 208, 262, `Sticky ends (${d.sticky})`, [a + mid, 204 + GAP + 4], { under: true });
  f.line(pt(208, 249), pt(b + mid, 208), { colour: GREY, width: LEADER }).circle(pt(b + mid, 208), 1.7, { fill: BLACK });
  words(f, 210, 288, "Product: two DNA fragments", { a: "middle", bold: true });
  return f;
};

// ---------------------------------------------------------------- vectors

/** Part of a plasmid ring between two compass bearings (clockwise from the top). */
function sector(f: Fig, x: number, y: number, r0: number, r1: number, a: number, b: number, fill: string): void {
  const P = (r: number, t: number) => polar(pt(x, y), r, 90 - t);
  const big = b - a > 180 ? 1 : 0;
  const s = (p: { x: number; y: number }) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  f.path(`M ${s(P(r1, a))} A ${r1} ${r1} 0 ${big} 1 ${s(P(r1, b))} L ${s(P(r0, b))} A ${r0} ${r0} 0 ${big} 0 ${s(P(r0, a))} Z`, { fill, colour: BLACK, width: 1.4 });
}
const plasmidRing = (f: Fig, x: number, y: number, r0: number, r1: number) => {
  f.circle(pt(x, y), r1, { fill: WHITE, stroke: BLACK, width: 1.7 });
  f.circle(pt(x, y), r0, { fill: WHITE, stroke: BLACK, width: 1.7 });
};
/** pBR322: positions in base pairs on the published 4361 bp map, turned into bearings from the EcoRI site at the top. */
const BP = 4361;
const PBR: Record<string, number> = { "EcoR I": 0, "Cla I": 24, "Hind III": 30, "BamH I": 375, "Sal I": 651, "Pvu II": 2066, "Pst I": 3609, "Pvu I": 3734 };
const pbr322: Draw = (m) => {
  const f = m(332);
  const [X, Y, r0, r1] = [206, 172, 86, 106];
  const deg = (bp: number) => (bp / BP) * 360;
  plasmidRing(f, X, Y, r0, r1);
  sector(f, X, Y, r0, r1, deg(86), deg(1276), MID);
  sector(f, X, Y, r0, r1, deg(3293), deg(4153), MID);
  sector(f, X, Y, r0, r1, deg(1915), deg(2106), SHADE);
  sector(f, X, Y, r0, r1, deg(2460), deg(2640), DARK);
  const at = (bp: number, r: number): XY => {
    const p = polar(pt(X, Y), r, 90 - deg(bp));
    return [p.x, p.y];
  };
  // Restriction sites: a tick across the ring and a label outside it.
  const place: Record<string, [number, number, "start" | "middle" | "end"]> = { "EcoR I": [166, 26, "end"], "Cla I": [208, 24, "middle"], "Hind III": [240, 34, "start"], "BamH I": [290, 70, "start"], "Sal I": [320, 108, "start"], "Pvu II": [226, 318, "start"], "Pst I": [82, 122, "end"], "Pvu I": [94, 88, "end"] };
  for (const [s, bp] of Object.entries(PBR)) {
    const [x, y, a] = place[s];
    f.l(pt(...at(bp, r0)), pt(...at(bp, r1 + 5)), { w: 1.8 });
    const from = a === "middle" ? pt(x, y + 5) : pt(a === "start" ? x - 4 : x + 4, y - 4.5);
    f.line(from, pt(...at(bp, r1 + 5)), { colour: GREY, width: LEADER });
    words(f, x, y, s === "BamH I" ? "BamH I site" : s, { a, bold: s === "BamH I" });
  }
  words(f, X, Y + 5, "pBR322", { a: "middle", bold: true, size: 15 });
  words(f, ...at(690, 62), "tet^R", { a: "middle" });
  words(f, ...at(3720, 60), "amp^R", { a: "middle", bold: true });
  words(f, ...at(2010, 68), "rop", { a: "middle", bold: true });
  words(f, ...at(2550, 68), "ori", { a: "middle", bold: true });
  lab(f, L, 88, 200, "Gene for\nampicillin\nresistance", at(3320, 96));
  lab(f, R, 330, 220, "Gene for\ntetracycline\nresistance", at(1180, 96));
  return f;
};
const fireflyVector: Draw = (m) => {
  const f = m(320);
  const [X, Y, r0, r1] = [206, 166, 84, 106];
  plasmidRing(f, X, Y, r0, r1);
  sector(f, X, Y, r0, r1, 38, 78, SHADE);
  sector(f, X, Y, r0, r1, 78, 118, MID);
  sector(f, X, Y, r0, r1, 118, 158, LIGHT);
  sector(f, X, Y, r0, r1, 222, 252, DARK);
  sector(f, X, Y, r0, r1, 290, 340, MID);
  const at = (t: number, r = 95): XY => {
    const p = polar(pt(X, Y), r, 90 - t);
    return [p.x, p.y];
  };
  // The three genes are inserted at the cloning site: the same enzyme cut at both ends of the insert.
  for (const t of [38, 158]) f.l(pt(...at(t, r0 - 6)), pt(...at(t, r1 + 6)), { w: 2.4 });
  words(f, X, Y - 2, "Recombinant\nvector (circular)", { a: "middle", bold: true });
  lab(f, R, 296, 30, "Restriction site\n(cloning site)", at(38, r1 + 6));
  lab(f, R, 324, 110, "Gene for\nluciferase", at(60));
  lab(f, R, 324, 176, "Gene for\nluciferin", at(98));
  lab(f, R, 318, 250, "Gene for\nco-enzyme A", at(136));
  lab(f, L, 92, 60, "Selectable\nmarker", at(312));
  lab(f, L, 92, 264, "Origin of\nreplication\n(ori)", at(238));
  return f;
};

// ---------------------------------------------------------------- bioreactor

const bioreactor: Draw = (m) => {
  const f = m(428);
  const X = 206;
  // Tank with a curved base, culture broth and the head space above it.
  blob(f, [[X - 78, 96], [X - 50, 80], [X, 76], [X + 50, 80], [X + 78, 96], [X + 80, 160], [X + 80, 270], [X + 76, 326], [X + 46, 356], [X, 366], [X - 46, 356], [X - 76, 326], [X - 80, 270], [X - 80, 160]], { fill: WHITE, w: 2.2 });
  blob(f, [[X - 78, 146], [X - 40, 143], [X, 146], [X + 40, 143], [X + 78, 146], [X + 78, 200], [X + 78, 270], [X + 73, 324], [X + 44, 353], [X, 362], [X - 44, 353], [X - 73, 324], [X - 78, 270], [X - 78, 200]], { fill: SHADE, w: 1.2 });
  // Motor, shaft, foam breaker, flat-bladed impellers.
  rect(f, X - 20, 22, 40, 34, MID, 1.7);
  words(f, X, 43, "M", { a: "middle", bold: true });
  f.l(pt(X, 56), pt(X, 316), { w: 4 });
  f.l(pt(X - 34, 120), pt(X + 34, 120), { w: 3 });
  for (const s of [-34, -17, 17, 34]) f.l(pt(X + s, 112), pt(X + s, 128), { w: 2 });
  for (const y of [190, 246, 302]) {
    f.l(pt(X - 36, y), pt(X + 36, y), { w: 2.6 });
    for (const s of [-1, 1]) rect(f, X + s * 36 - 5, y - 11, 10, 22, WHITE, 1.5);
  }
  // Sparger: a ring with holes under the lowest impeller, fed with sterile air.
  tube(f, [[X, 418], [X, 390], [X, 342]], 6, WHITE, 1.4);
  ell(f, X, 338, 32, 6, { fill: WHITE, w: 1.6 });
  for (const s of [-22, -11, 0, 11, 22]) f.circle(pt(X + s, 338), 1.8, { fill: BLACK });
  for (const [a, b, r] of [[-26, 322, 3], [-12, 326, 2.4], [14, 325, 3], [28, 320, 2.4], [-52, 300, 3], [54, 296, 3], [-50, 262, 2.6], [52, 254, 3], [-16, 278, 2.6], [18, 270, 3], [-54, 222, 3], [56, 212, 2.6], [-18, 218, 3], [16, 220, 2.4], [-52, 178, 3], [48, 170, 3]] as const) f.circle(pt(X + a, b), r, { fill: WHITE, stroke: BLACK, width: 1 });
  // Ports: acid / base and steam on the left, sampling and outlet on the right.
  tube(f, [[104, 72], [146, 72], [158, 84], [158, 104]], 6, WHITE, 1.4);
  tube(f, [[104, 122], [118, 122], [134, 122]], 7, WHITE, 1.4);
  tube(f, [[278, 236], [294, 236], [308, 236]], 7, WHITE, 1.4);
  tube(f, [[270, 336], [288, 346], [306, 346]], 7, WHITE, 1.4);
  flow(f, [96, 72], [114, 72]);
  flow(f, [96, 122], [114, 122]);
  flow(f, [300, 236], [320, 236]);
  flow(f, [300, 346], [320, 346]);
  flow(f, [X, 424], [X, 404]);
  words(f, 92, 62, "Acid / base\nfor pH control\n(inlet)", { a: "end", size: 12 });
  words(f, 92, 118, "Steam for\nsterilisation", { a: "end", size: 12 });
  lab(f, R, 306, 40, "Motor", [X + 14, 38]);
  lab(f, R, 306, 92, "Foam breaker", [X + 34, 118]);
  lab(f, R, 306, 148, "Culture broth", [X + 66, 158]);
  lab(f, R, 306, 186, "Stirrer\n(impeller)", [X + 40, 190]);
  words(f, 326, 240, "Sampling\nport");
  lab(f, R, 306, 300, "Sparger", [X + 28, 336]);
  words(f, 326, 351, "Outlet port");
  lab(f, L, 176, 412, "Sterile air inlet", [X - 2, 398]);
  return f;
};

// ---------------------------------------------------------------- flow charts

/** A small plasmid ring: open (cut), closed, or with an insert. */
function plasmid(f: Fig, x: number, y: number, r: number, kind: "closed" | "cut" | "recombinant"): void {
  f.circle(pt(x, y), r, { stroke: BLACK, width: 3 });
  const [p, q] = [polar(pt(x, y), r, 60), polar(pt(x, y), r, 120)];
  if (kind === "closed") return;
  f.shape([pt(p.x, p.y + 3), pt(p.x, y - r - 4), pt(q.x, y - r - 4), pt(q.x, q.y + 3)], WHITE);
  if (kind === "recombinant") f.path(`M ${q.x.toFixed(2)} ${q.y.toFixed(2)} A ${r} ${r} 0 0 1 ${p.x.toFixed(2)} ${p.y.toFixed(2)}`, { colour: "#97a1ae", width: 5 });
}
const ecoli = (f: Fig, x: number, y: number) => {
  blob(f, [[x - 34, y], [x - 28, y - 14], [x, y - 17], [x + 28, y - 14], [x + 34, y], [x + 28, y + 14], [x, y + 17], [x - 28, y + 14]], { fill: SHADE, w: 1.6 });
  plasmid(f, x + 12, y, 8, "recombinant");
  strand(f, [[x - 20, y - 4], [x - 12, y + 5], [x - 5, y - 4], [x - 14, y - 7], [x - 20, y + 4]], { w: 1.2 });
};
/** Two sources side by side, then a column. */
function twoSources(f: Fig, y: number, a: string, b: string, w: number): number {
  const h = 15 * Math.max(a.split("\n").length, b.split("\n").length) + 12;
  box(f, 108, y, w, a, { h });
  box(f, 312, y, w, b, { h });
  const e = y + h;
  for (const x of [108, 312]) f.polyline([pt(x, e), pt(x, e + 14), pt(210, e + 14)], { colour: BLACK, width: 1.4 });
  flow(f, [210, e + 14], [210, e + 33]);
  return e + 34;
}
const chain = (f: Fig, y: number, items: string[], w: number): number => {
  items.forEach((s, i) => {
    if (i) {
      flow(f, [210, y], [210, y + 21]);
      y += 22;
    }
    y += box(f, 210, y, w, s, { fill: i === items.length - 1 ? SHADE : LIGHT, bold: i === items.length - 1 });
  });
  return y;
};
const ghSynthesis: Draw = (m) => {
  const f = m(382);
  let y = box(f, 108, 10, 190, "Known amino acid\nsequence of the active\ngrowth hormone (GH)") + 10;
  flow(f, [108, y], [108, y + 21]);
  plasmid(f, 312, 40, 22, "closed");
  words(f, 312, 82, "Vector", { a: "middle" });
  y = twoSources(f, y + 22, "Gene for growth hormone\nsynthesised chemically", "Vector containing\nthe lac gene", 192);
  chain(f, y, ["Gene and vector (within the lac gene) cut\nwith the same restriction enzyme", "Gene ligated into the vector by DNA ligase", "Recombinant vector transformed into E. coli", "Human growth hormone produced"], 300);
  return f;
};
const ghCloning: Draw = (m) => {
  const f = m(466);
  const X = 150;
  const items = ["Human DNA", "Gene for growth hormone\nisolated", "Plasmid cut with the same\nrestriction enzyme", "Ligation: DNA ligase joins\ngene and plasmid", "Recombinant plasmid", "Transformation of E. coli", "Selection of recombinants", "Culture in a bioreactor", "Purified growth hormone"];
  let y = 8;
  const mid: number[] = [];
  items.forEach((s, i) => {
    if (i) {
      flow(f, [X, y], [X, y + 21]);
      y += 22;
    }
    const h = box(f, X, y, 200, s, { fill: i === items.length - 1 ? SHADE : LIGHT, bold: i === items.length - 1 });
    mid.push(y + h / 2);
    y += h;
  });
  // What the DNA looks like at each step.
  const wavy = (cy: number, gene: [number, number]) => {
    for (const s of [-4, 4]) f.l(pt(280, cy + s), pt(400, cy + s), { w: 1.8 });
    for (let x = 286; x < 400; x += 9) f.l(pt(x, cy - 4), pt(x, cy + 4), { w: 1, colour: GREY });
    rect(f, gene[0], cy - 6, gene[1] - gene[0], 12, "#97a1ae", 1.4);
  };
  wavy(mid[0], [320, 356]);
  rect(f, 322, mid[1] - 6, 36, 12, "#97a1ae", 1.4);
  words(f, 340, mid[1] + 22, "gene", { a: "middle", size: 12 });
  plasmid(f, 340, mid[2] + 4, 17, "cut");
  plasmid(f, 340, mid[4] - 4, 20, "recombinant");
  ecoli(f, 340, mid[5] + 6);
  words(f, 382, mid[5] + 10, "E. coli", { size: 12 });
  // Bioreactor and vial.
  blob(f, [[322, mid[7] - 20], [340, mid[7] - 24], [358, mid[7] - 20], [360, mid[7] + 4], [354, mid[7] + 18], [340, mid[7] + 22], [326, mid[7] + 18], [320, mid[7] + 4]], { fill: SHADE, w: 1.5 });
  f.l(pt(340, mid[7] - 32), pt(340, mid[7] + 10), { w: 2 });
  f.l(pt(330, mid[7] + 10), pt(350, mid[7] + 10), { w: 2 });
  return f;
};
const goldenRice: Draw = (m) => {
  const f = m(446);
  const y = twoSources(f, 10, "Daffodil:\ngenes psy and LCYB", "Soil bacterium\nErwinia uredovora:\ngene crtI", 180);
  chain(f, y, ["Genes cut out with a restriction enzyme;\nTi plasmid cut with the same enzyme", "Genes ligated into the plasmid by DNA ligase:\nrecombinant plasmid", "Plasmid introduced into Agrobacterium", "Agrobacterium infects rice embryos / cells", "Transformed cells selected and grown", "Golden rice: makes β-carotene"], 318);
  plasmid(f, 118, 420, 17, "recombinant");
  words(f, 144, 424, "plasmid with psy, LCYB and crtI", { size: 12 });
  return f;
};

export const BIOTECH: Record<string, Draw> = {
  "rdna-ecori": rdna(ECORI),
  "rdna-bamhi": rdna(BAMHI, "BamH1"),
  "action-ecori": action(ECORI),
  "action-bamhi": action(BAMHI),
  pbr322,
  "vector-firefly": fireflyVector,
  bioreactor,
  "gh-synthesis": ghSynthesis,
  "gh-cloning": ghCloning,
  "golden-rice": goldenRice,
};
