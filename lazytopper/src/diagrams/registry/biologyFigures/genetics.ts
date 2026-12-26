/** BIO-SOLUTION-FIGURES-1 - Principles of Inheritance and Variation: Punnett squares (cells computed from the gametes) and pedigrees. Generator code. */
import { BLACK, DARK, LIGHT, MID, SHADE, WHITE, pt, rect, words, type Draw, type Fig } from "./bio";

/** A gamete: its alleles, one per gene. */
export type Gamete = readonly string[];
const RANK = (a: string) => ({ "I^A": 0, "I^B": 1, i: 2, "Hb^A": 0, "Hb^s": 1 })[a] ?? (a === a.toUpperCase() ? 0 : 1);
/** Fuse two gametes: gene by gene, the dominant allele written first. */
export const fuse = (a: Gamete, b: Gamete): string => a.map((x, g) => [x, b[g]].sort((p, q) => RANK(p) - RANK(q)).join("")).join("");
/** Every gamete of a genotype given gene by gene, in the order the segregating alleles are written. */
export const gametesOf = (genes: readonly (readonly [string, string])[]): Gamete[] => genes.reduce<string[][]>((all, [a, b]) => all.flatMap((g) => [[...g, a], [...g, b]]), [[]]);
/** Rows: `side` gametes. Columns: `top` gametes. */
export const punnettCells = (side: readonly Gamete[], top: readonly Gamete[]): string[][] => side.map((s) => top.map((t) => fuse(s, t)));

interface Square {
  /** Parent whose gametes run along the top, and the one down the side: [name, genotype]. */
  top: [string, readonly (readonly [string, string])[]];
  side: [string, readonly (readonly [string, string])[]];
  cw: number;
  ch: number;
  /** A second line for each cell (phenotype), from the genotype. */
  pheno?: (g: string) => string;
  shadeIf?: (g: string) => boolean;
  /** Shade of a cell by its phenotype class (overrides shadeIf). */
  tone?: (g: string) => string;
  foot?: string;
}
export const SQUARES: Record<string, Square> = {
  "punnett-mice": { top: ["Male", [["R", "r"], ["B", "b"]]], side: ["Female", [["R", "r"], ["b", "b"]]], cw: 74, ch: 40 },
  "punnett-maize": { top: ["Purple kernel", [["P", "p"]]], side: ["Purple kernel", [["P", "p"]]], cw: 110, ch: 62, pheno: (g) => (g === "pp" ? "yellow" : "purple"), shadeIf: (g) => g !== "pp" },
  "punnett-abo": { top: ["Blood group B", [["I^B", "i"]]], side: ["Blood group A", [["I^A", "i"]]], cw: 110, ch: 62, pheno: (g) => `group ${{ "I^AI^B": "AB", "I^Ai": "A", "I^Bi": "B", ii: "O" }[g]}` },
  "punnett-achoo": { top: ["Father", [["A", "a"]]], side: ["Mother", [["a", "a"]]], cw: 110, ch: 62, pheno: (g) => (g === "aa" ? "unaffected" : "affected"), shadeIf: (g) => g !== "aa" },
  // BIO-SOLUTION-FIGURES-2: help figures.
  "punnett-dihybrid": { top: ["F_1", [["T", "t"], ["R", "r"]]], side: ["F_1", [["T", "t"], ["R", "r"]]], cw: 74, ch: 40, tone: (g) => (g === "ttrr" ? WHITE : g.startsWith("tt") ? LIGHT : g.endsWith("rr") ? SHADE : MID), foot: "F_2: 9 with T and R (dark) : 3 with T and rr :\n3 with tt and R : 1 with ttrr (white)" },
  "punnett-snapdragon": { top: ["F_1 pink", [["R", "r"]]], side: ["F_1 pink", [["R", "r"]]], cw: 110, ch: 62, pheno: (g) => ({ RR: "red", Rr: "pink", rr: "white" })[g]!, tone: (g) => ({ RR: MID, Rr: SHADE, rr: WHITE })[g]!, foot: "Parents: RR (red) × rr (white). F_1: all Rr, pink.\nF_2: 1 red : 2 pink : 1 white" },
  "punnett-sickle": { top: ["Father (carrier)", [["Hb^A", "Hb^s"]]], side: ["Mother (carrier)", [["Hb^A", "Hb^s"]]], cw: 118, ch: 62, pheno: (g) => ({ "Hb^AHb^A": "unaffected", "Hb^AHb^s": "carrier", "Hb^sHb^s": "sickle cell" })[g]!, tone: (g) => ({ "Hb^AHb^A": WHITE, "Hb^AHb^s": SHADE, "Hb^sHb^s": MID })[g]!, foot: "1 unaffected : 2 carriers : 1 with sickle-cell anaemia" },
  "sex-determination": { top: ["Father", [["X", "Y"]]], side: ["Mother", [["X", "X"]]], cw: 110, ch: 62, pheno: (g) => (g === "XX" ? "girl" : "boy"), shadeIf: (g) => g === "XY", foot: "Every ovum carries X. Half the sperms carry X and half\ncarry Y, so the sperm decides the sex of the child." },
};
const genotype = (genes: readonly (readonly [string, string])[]) => genes.map((g) => g.join("")).join("");
const square = (q: Square): Draw => (m) => {
  const [top, side] = [gametesOf(q.top[1]), gametesOf(q.side[1])];
  const cells = punnettCells(side, top);
  const x0 = 116;
  const y0 = 100;
  const f = m(y0 + q.ch * side.length + (q.foot ? 26 + 15 * q.foot.split("\n").length : 18));
  const w = q.cw * top.length;
  words(f, x0 + w / 2, 20, `${q.top[0]}: ${genotype(q.top[1])}`, { a: "middle", bold: true });
  words(f, x0 + w / 2, 42, `Gametes`, { a: "middle", size: 12 });
  f.l(pt(x0 + w / 2 + 28, 38), pt(x0 + w / 2 + 48, 38), { w: 1.2, arrow: "end" });
  const mid = y0 + (q.ch * side.length) / 2;
  words(f, 38, mid - 26, `${q.side[0].replace(" ", "\n")}:\n${genotype(q.side[1])}`, { a: "middle", bold: true, size: 12 });
  words(f, 38, mid + 26, "Gametes", { a: "middle", size: 12 });
  f.l(pt(38, mid + 34), pt(38, mid + 52), { w: 1.2, arrow: "end" });
  const gamete = (x: number, y: number, g: Gamete) => {
    f.circle(pt(x, y), 17, { fill: WHITE, stroke: BLACK, width: 1.4 });
    f.t(x, y + 5, g.join(""), { a: "middle", bold: true, size: 14 });
  };
  top.forEach((g, i) => gamete(x0 + q.cw * (i + 0.5), 74, g));
  side.forEach((g, j) => gamete(96, y0 + q.ch * (j + 0.5), g));
  cells.forEach((row, j) =>
    row.forEach((g, i) => {
      const [x, y] = [x0 + q.cw * i, y0 + q.ch * j];
      rect(f, x, y, q.cw, q.ch, q.tone ? q.tone(g) : q.shadeIf ? (q.shadeIf(g) ? SHADE : WHITE) : LIGHT);
      f.t(x + q.cw / 2, y + q.ch / 2 + (q.pheno ? -2 : 5), g, { a: "middle", bold: true, size: 15 });
      if (q.pheno) f.t(x + q.cw / 2, y + q.ch / 2 + 17, q.pheno(g), { a: "middle", size: 12 });
    }),
  );
  if (q.foot) words(f, 210, y0 + q.ch * side.length + 24, q.foot, { a: "middle", size: 12.5 });
  return f;
};

/** The two outcomes of a test cross, tall (T) over dwarf (t). */
const testCross: Draw = (m) => {
  const f = m(396);
  const one = (y: number, unknown: readonly [string, string], title: string, result: string) => {
    const top = gametesOf([unknown]);
    const side = gametesOf([["t", "t"]]);
    words(f, 12, y, title, { bold: true });
    const [x0, y0, w, h] = [96, y + 48, 82, 40];
    top.forEach((g, i) => f.circle(pt(x0 + w * (i + 0.5), y + 28), 14, { fill: WHITE, stroke: BLACK, width: 1.3 }).t(x0 + w * (i + 0.5), y + 33, g.join(""), { a: "middle", bold: true, size: 14 }));
    side.forEach((g, j) => f.circle(pt(76, y0 + h * (j + 0.5)), 14, { fill: WHITE, stroke: BLACK, width: 1.3 }).t(76, y0 + h * (j + 0.5) + 5, g.join(""), { a: "middle", bold: true, size: 14 }));
    punnettCells(side, top).forEach((row, j) => row.forEach((g, i) => {
      rect(f, x0 + w * i, y0 + h * j, w, h, g === "tt" ? WHITE : SHADE);
      f.t(x0 + w * (i + 0.5), y0 + h * j + 18, g, { a: "middle", bold: true, size: 14 });
      f.t(x0 + w * (i + 0.5), y0 + h * j + 33, g === "tt" ? "dwarf" : "tall", { a: "middle", size: 12 });
    }));
    words(f, 30, y0 + h + 4, "tt\nparent", { a: "middle", size: 12 });
    words(f, 274, y0 + 22, result, { size: 12.5 });
  };
  one(20, ["T", "T"], "Tall plant is TT (TT × tt)", "All progeny tall:\nthe tested plant is\nhomozygous (TT)");
  f.l(pt(8, 176), pt(412, 176), { w: 1, dash: true });
  one(204, ["T", "t"], "Tall plant is Tt (Tt × tt)", "1 tall : 1 dwarf:\nthe tested plant is\nheterozygous (Tt)");
  words(f, 210, 366, "Test cross: a plant with the dominant character,\ngenotype unknown, is crossed with the recessive tt", { a: "middle", size: 12.5 });
  return f;
};

// ---------------------------------------------------------------- pedigrees

const S = 14;
/** Square = male, circle = female; filled = affected. The label goes below. */
function person(f: Fig, x: number, y: number, sex: "m" | "f", affected: boolean, label = "", above = false): void {
  if (sex === "m") rect(f, x - S, y - S, 2 * S, 2 * S, affected ? DARK : WHITE, 1.7);
  else f.circle(pt(x, y), S, { fill: affected ? DARK : WHITE, stroke: BLACK, width: 1.7 });
  if (label) words(f, x, above ? y - S - 8 - (label.split("\n").length - 1) * 14 : y + S + 16, label, { a: "middle", size: 12 });
}
const ln = (f: Fig, x1: number, y1: number, x2: number, y2: number) => f.l(pt(x1, y1), pt(x2, y2), { w: 1.6 });
/** Marriage line from x1 to x2 at y, and the sibship line with a drop to each child. */
function family(f: Fig, x1: number, x2: number, y: number, kids: readonly number[], yk: number): void {
  ln(f, x1, y, x2, y);
  const mid = (x1 + x2) / 2;
  const h = y + (yk - y) * 0.5;
  ln(f, mid, y, mid, h);
  ln(f, Math.min(mid, ...kids), h, Math.max(mid, ...kids), h);
  for (const k of kids) ln(f, k, h, k, yk);
}
function key(f: Fig, y: number, full: boolean, affected = "Affected"): void {
  const s = 8;
  const sym = (x: number, fill: string, sq: boolean) => (sq ? rect(f, x - s, y - s, 2 * s, 2 * s, fill, 1.4) : f.circle(pt(x, y), s, { fill, stroke: BLACK, width: 1.4 }));
  sym(20, WHITE, true);
  words(f, 33, y + 4, "Male", { size: 12 });
  sym(80, WHITE, false);
  words(f, 93, y + 4, "Female", { size: 12 });
  sym(156, DARK, true);
  sym(178, DARK, false);
  words(f, 191, y + 4, affected, { size: 12 });
  if (full) {
    ln(f, 252, y, 276, y);
    words(f, 282, y + 4, "Marriage", { size: 12 });
    ln(f, 348, y - 9, 348, y + 9);
    words(f, 355, y + 4, "Offspring", { size: 12 });
  }
}
const pedigreeAchoo: Draw = (m) => {
  const f = m(250);
  family(f, 150, 270, 52, [75, 165, 255, 345], 142);
  person(f, 150, 52, "m", true, "Father Aa\n(affected)", true);
  person(f, 270, 52, "f", false, "Mother aa\n(unaffected)", true);
  ([[75, "m", true], [165, "f", false], [255, "f", true], [345, "m", false]] as const).forEach(([x, s, a]) => person(f, x, 142, s, a, a ? "Aa\n(affected)" : "aa\n(unaffected)"));
  words(f, 20, 100, "Children", { size: 12 });
  key(f, 226, false);
  return f;
};
const pedigreeThalassemia: Draw = (m) => {
  const f = m(392);
  for (const [y, s] of [[66, "I"], [172, "II"], [272, "III"]] as const) words(f, 12, y + 5, s, { bold: true });
  family(f, 74, 158, 66, [116], 172);
  family(f, 274, 358, 66, [316], 172);
  person(f, 74, 66, "m", false, "Paternal\ngrandfather", true);
  person(f, 158, 66, "f", false, "Paternal\ngrandmother", true);
  person(f, 274, 66, "m", false, "Maternal\ngrandfather", true);
  person(f, 358, 66, "f", true, "Maternal\ngrandmother", true);
  family(f, 116, 316, 172, [136, 216, 296], 272);
  person(f, 116, 172, "m", false);
  words(f, 96, 190, "Father\n(carrier)", { a: "end", size: 12 });
  person(f, 316, 172, "f", false);
  words(f, 336, 190, "Mother\n(carrier)", { size: 12 });
  person(f, 136, 272, "m", false, "Brother");
  person(f, 216, 272, "f", false, "Sister");
  person(f, 296, 272, "f", true, "Mia");
  words(f, 12, 338, "Square: male. Circle: female. Filled symbol: affected.", { size: 12 });
  key(f, 366, true);
  return f;
};
const pedigreeColourBlind: Draw = (m) => {
  const f = m(388);
  for (const [y, s] of [[62, "I"], [172, "II"], [276, "III"]] as const) words(f, 12, y + 5, s, { bold: true });
  family(f, 92, 188, 62, [140], 172);
  person(f, 92, 62, "m", true, "Grandfather\n(colour-blind)", true);
  person(f, 188, 62, "f", false, "Grandmother\n(normal)", true);
  family(f, 140, 290, 172, [80, 170, 260, 350], 276);
  person(f, 140, 172, "f", false);
  words(f, 118, 188, "Daughter X^NX^n\n(carrier)", { a: "end", size: 12 });
  person(f, 290, 172, "m", false);
  words(f, 312, 176, "Husband X^NY\n(normal)", { size: 12 });
  person(f, 80, 276, "f", false, "X^NX^N\ndaughter\n(unaffected)");
  person(f, 170, 276, "f", false, "X^NX^n\ndaughter\n(carrier)");
  person(f, 260, 276, "m", false, "X^NY\nson\n(normal)");
  person(f, 350, 276, "m", true, "X^nY\nson\n(affected)");
  key(f, 368, false, "Affected (colour-blind)");
  return f;
};

export const GENETICS: Record<string, Draw> = {
  ...Object.fromEntries(Object.entries(SQUARES).map(([k, q]) => [k, square(q)])),
  "test-cross": testCross,
  "pedigree-achoo": pedigreeAchoo,
  "pedigree-thalassemia": pedigreeThalassemia,
  "pedigree-colour-blind": pedigreeColourBlind,
};
