/** BIO-SOLUTION-FIGURES-2 - helpful drawings for reproduction (Classes 1 to 3 of the book: plants, humans, reproductive health). Generator code. */
import { BLACK, DARK, GREY, LEADER, LIGHT, MID, SHADE, WHITE, blob, cap, ell, flow, lab, nuc, polar, pt, rect, strand, sweep, tube, words, type Draw, type Fig, type XY } from "./bio";
import { femaleBody, maleBody } from "./human";
import { sac } from "./plants";

const L = "l" as const;
const R = "r" as const;

/** A sperm: head at (x, y), tail trailing in the direction `a` degrees. */
export function spermAt(f: Fig, x: number, y: number, a: number, size = 1): void {
  const c = pt(x, y);
  const p = (r: number, s: number): XY => {
    const q = polar(c, r * size, a);
    const n = polar(pt(0, 0), s * size, a + 90);
    return [q.x + n.x, q.y + n.y];
  };
  strand(f, [p(5, 0), p(12, 2.5), p(19, -2.5), p(26, 2.5), p(32, 0)], { w: 1.3 });
  ell(f, x, y, 6 * size, 3.6 * size, { fill: DARK, rot: -a, w: 1 });
}
/** An embryo of `n` cells inside a round coat. */
function embryoAt(f: Fig, x: number, y: number, cells: 1 | 8 | 16): void {
  f.circle(pt(x, y), 19, { fill: LIGHT, stroke: BLACK, width: 1.4 });
  if (cells === 1) {
    f.circle(pt(x, y), 15, { fill: SHADE, stroke: BLACK, width: 1.3 });
    nuc(f, x, y, 4);
    return;
  }
  const rings = cells === 8 ? ([[11, 7, 5.8], [0, 1, 5.8]] as const) : ([[13, 10, 4.3], [6, 5, 4.3], [0, 1, 4.3]] as const);
  for (const [r, k, s] of rings) for (let i = 0; i < k; i++) {
    const q = polar(pt(x, y), r, (360 * i) / k);
    f.circle(q, s, { fill: SHADE, stroke: BLACK, width: 1 });
    f.circle(q, 1.4, { fill: DARK });
  }
}
/** In vitro fertilisation and where each product is placed; `all` adds the methods in which fertilisation is inside the body. */
const art = (all: boolean): Draw => (m) => {
  const X = 206;
  const Y = all ? 268 : 236;
  const f = m(Y + (all ? 300 : 262));
  const top = all ? 152 : 126;
  rect(f, 6, 28, 408, top, LIGHT, 1.6);
  words(f, 14, 20, "In the laboratory (in vitro)", { bold: true });
  f.circle(pt(38, 70), 17, { fill: WHITE, stroke: BLACK, width: 1.4 });
  nuc(f, 38, 70, 5, true);
  spermAt(f, 74, 56, 40);
  spermAt(f, 76, 74, 0);
  words(f, 54, 112, "Ovum and\nsperms", { a: "middle", size: 12.5 });
  flow(f, [112, 70], [138, 70]);
  embryoAt(f, 164, 70, 1);
  words(f, 164, 112, "Zygote", { a: "middle", size: 12.5 });
  flow(f, [188, 70], [214, 70]);
  embryoAt(f, 240, 70, 8);
  words(f, 246, 112, "Embryo, up to\n8 blastomeres", { a: "middle", size: 12.5 });
  flow(f, [264, 70], [322, 70]);
  embryoAt(f, 350, 70, 16);
  words(f, 354, 112, "Embryo, more than\n8 blastomeres", { a: "middle", size: 12.5 });
  if (all) words(f, 14, 160, "ICSI: one sperm is injected directly into the ovum\nto form the embryo", { size: 12.5 });
  femaleBody(f, X, Y);
  if (!all) f.shape([pt(X - 60, Y + 250), pt(X + 60, Y + 250), pt(X + 60, Y + 320), pt(X - 60, Y + 320)], WHITE);
  const base = 28 + top;
  // Transfers: from the embryo in the laboratory to the place in the body.
  f.polyline([pt(246, base), pt(246, base + 24), pt(X - 128, base + 24)], { colour: BLACK, width: 1.6 });
  f.l(pt(X - 128, base + 24), pt(X - 128, Y + 4), { arrow: "end", w: 1.6 });
  words(f, 86, base + 42, all ? "ZIFT: into the\nfallopian tube" : "ZIFT", { size: 12.5, bold: !all });
  f.l(pt(354, base), pt(X + 8, Y + 44), { arrow: "end", w: 1.6 });
  words(f, all ? 250 : 344, base + 18, all ? "IUT: into\nthe uterus" : "IUT", { size: 12.5, bold: !all });
  if (all) {
    f.circle(pt(X + 128, Y - 22), 7, { fill: WHITE, stroke: BLACK, width: 1.3 });
    f.circle(pt(X + 128, Y - 22), 2, { fill: BLACK });
    f.l(pt(X + 128, Y - 13), pt(X + 128, Y + 5), { arrow: "end", w: 1.6 });
    words(f, X + 140, Y - 42, "GIFT:\ndonor ovum\ninto tube", { size: 12.5 });
    f.l(pt(X, Y + 288), pt(X, Y + 206), { arrow: "end", w: 1.8 });
    words(f, X + 54, Y + 236, "IUI: semen into the\nvagina or uterus", { size: 12.5 });
    words(f, 8, Y + 206, "GIFT and IUI:\nfertilisation takes\nplace inside the\nbody (in vivo)", { size: 12.5 });
    lab(f, L, 108, Y + 150, "Uterus", [X - 34, Y + 120]);
  } else {
    lab(f, L, 128, Y + 168, "Uterus", [X - 34, Y + 130]);
    cap(f, 56, Y + 126, "Fallopian tube", [X - 156, Y + 48], { under: true });
    cap(f, X + 118, Y + 130, "Ovary", [X + 114, Y + 82], { under: true });
    words(f, X + 62, Y + 176, "Embryo transfer (ET)\ninto the body", { size: 12.5 });
  }
  return f;
};

const vasectomy: Draw = (m) => {
  const f = m(424);
  const X = 206;
  maleBody(f);
  // Each vas deferens: a piece removed above the scrotum and the two ends tied.
  for (const s of [-1, 1]) {
    f.shape([pt(X + s * 89.5 - 8, 208), pt(X + s * 89.5 + 8, 208), pt(X + s * 89.5 + 8, 238), pt(X + s * 89.5 - 8, 238)], WHITE);
    for (const y of [205, 241]) {
      f.l(pt(X + s * 89.7 - 6, y), pt(X + s * 89.7 + 6, y), { w: 3.4 });
      f.circle(pt(X + s * 89.7, y), 3.2, { fill: BLACK });
    }
  }
  lab(f, L, 96, 212, "Vas deferens\ntied and cut", [[X - 91, 205], [X - 91, 241]]);
  lab(f, L, 104, 140, "Vas deferens", [X - 88.5, 150]);
  lab(f, L, 104, 288, "Epididymis", [X - 74, 306]);
  lab(f, L, 104, 326, "Testis", [X - 56, 330]);
  lab(f, L, 104, 374, "Scrotum", [X - 68, 374]);
  lab(f, R, 312, 246, "Urethra", [X, 240]);
  lab(f, R, 312, 114, "Seminal vesicle", [X + 48, 122]);
  words(f, 312, 190, "Sperms cannot\npass the cut", { size: 12.5 });
  words(f, X, 414, "Vasectomy: sperm transport is blocked", { a: "middle", size: 12.5 });
  return f;
};

const amniocentesis: Draw = (m) => {
  const f = m(420);
  const [X, Y] = [150, 172];
  ell(f, X, Y, 136, 116, { fill: SHADE, w: 1.9 });
  ell(f, X, Y, 118, 99, { fill: LIGHT, w: 1.4 });
  // Placenta on the wall, cord to the foetus.
  blob(f, [[40, 150], [52, 116], [78, 92], [90, 104], [72, 134], [66, 168], [56, 206], [42, 192]], { fill: MID, w: 1.5 });
  tube(f, [[72, 150], [96, 146], [104, 170], [126, 184]], 7, WHITE, 1.2);
  // Foetus, curled: head down to the right.
  blob(f, [[150, 128], [178, 118], [204, 132], [212, 160], [198, 184], [194, 208], [170, 230], [138, 232], [116, 212], [114, 184], [134, 166], [146, 152]], { fill: MID, w: 1.6 });
  f.circle(pt(190, 152), 2.6, { fill: BLACK });
  strand(f, [[176, 186], [158, 192], [166, 206]], { w: 1.6 });
  strand(f, [[128, 206], [146, 214], [140, 224]], { w: 1.6 });
  for (const [x, y] of [[214, 114], [232, 128], [226, 100], [238, 150], [100, 214], [212, 214], [236, 186], [122, 104], [206, 98]] as const) f.circle(pt(x, y), 2.4, { fill: WHITE, stroke: BLACK, width: 1 });
  // Needle and syringe through the wall into the fluid.
  f.l(pt(226, 116), pt(268, 58), { w: 2 });
  const u = { x: 0.587, y: -0.81 };
  const P = (a: number, b: number) => pt(268 + u.x * a - u.y * b, 58 + u.y * a + u.x * b);
  f.polygon([P(0, -8), P(40, -8), P(40, 8), P(0, 8)], WHITE, 1, BLACK);
  f.polygon([P(0, -8), P(22, -8), P(22, 8), P(0, 8)], SHADE, 1, BLACK);
  f.l(P(22, 0), P(58, 0), { w: 2 });
  f.l(P(58, -7), P(58, 7), { w: 2.4 });
  lab(f, R, 318, 52, "Syringe with\namniotic fluid", [277, 48]);
  lab(f, R, 300, 116, "Amniotic fluid", [238, 134]);
  lab(f, R, 300, 160, "Foetus", [200, 166]);
  cap(f, 44, 40, "Placenta", [76, 106]);
  lab(f, R, 300, 238, "Wall of uterus", [251, 238]);
  // What is done with the fluid.
  flow(f, [X, 292], [X, 314]);
  rect(f, 14, 316, 392, 40, WHITE);
  words(f, 210, 332, "Foetal cells and dissolved substances\nin the fluid are analysed", { a: "middle" });
  flow(f, [210, 356], [210, 376]);
  rect(f, 14, 377, 392, 38, SHADE);
  words(f, 210, 392, "Genetic disorders are detected (e.g. Down\nsyndrome, haemophilia, sickle-cell anaemia)", { a: "middle", size: 12.5 });
  return f;
};

const copperT: Draw = (m) => {
  const f = m(420);
  const [X, Y] = [200, 40];
  femaleBody(f, X, Y);
  // The device: a T with copper wound on its stem and two threads through the cervix.
  f.l(pt(X - 19, Y + 40), pt(X + 19, Y + 40), { w: 4 });
  f.l(pt(X, Y + 40), pt(X, Y + 104), { w: 4 });
  for (let y = Y + 52; y < Y + 100; y += 6) f.l(pt(X - 5, y + 2), pt(X + 5, y - 2), { w: 2, colour: GREY });
  strand(f, [[X, Y + 104], [X - 1, Y + 170], [X - 2, Y + 250]], { w: 1.2 });
  strand(f, [[X, Y + 104], [X + 1, Y + 170], [X + 2, Y + 256]], { w: 1.2 });
  cap(f, 70, Y - 22, "Fallopian tube", [X - 120, Y + 4]);
  lab(f, R, 262, Y - 24, "Uterus", [X + 36, Y + 14]);
  lab(f, R, 280, Y + 124, "Copper T (CuT)", [X + 14, Y + 40], { via: [262, Y + 110] });
  lab(f, R, 280, Y + 156, "Copper on the stem", [X + 4, Y + 84]);
  lab(f, R, 280, Y + 190, "Cervix", [X + 17, Y + 196]);
  lab(f, R, 280, Y + 226, "Threads", [X + 1.5, Y + 236]);
  lab(f, R, 280, Y + 262, "Vagina", [X + 40, Y + 264]);
  lab(f, L, 124, Y + 140, "Cavity of\nuterus", [X - 12, Y + 62]);
  words(f, 210, 370, "Cu ions suppress the motility and the fertilising\ncapacity of sperms. IUDs increase phagocytosis\nof sperms in the uterus.", { a: "middle", size: 12.5 });
  return f;
};

// ---------------------------------------------------------------- flowering plants

/** A small embryo sac (chalazal end up) with nuclei at the given places; dark dots. */
function smallSac(f: Fig, x: number, y: number, nuclei: readonly XY[]): void {
  ell(f, x, y, 27, 44, { fill: LIGHT, w: 1.6 });
  for (const [a, b] of nuclei) f.circle(pt(x + a, y + b), 4, { fill: DARK, stroke: BLACK, width: 0.8 });
}
const megaspore: Draw = (m) => {
  const f = m(398);
  // Megaspore mother cell in the nucellus.
  ell(f, 62, 84, 48, 60, { fill: SHADE, w: 1.6 });
  ell(f, 62, 78, 17, 25, { fill: WHITE });
  nuc(f, 62, 78, 6.5, true);
  lab(f, R, 112, 18, "Nucellus (2n)", [84, 46]);
  words(f, 62, 162, "Megaspore\nmother cell (2n)", { a: "middle", size: 12.5 });
  flow(f, [122, 84], [178, 84]);
  words(f, 150, 76, "Meiosis", { a: "middle", size: 12 });
  // Linear tetrad: the functional megaspore at the chalazal side, the other three shrink.
  ell(f, 214, 52, 14, 17, { fill: WHITE });
  nuc(f, 214, 52, 5, true);
  for (const y of [82, 105, 128]) blob(f, [[202, y - 7], [214, y - 9], [225, y - 5], [221, y + 3], [226, y + 9], [212, y + 8], [203, y + 4]], { fill: MID, dash: true, w: 1.1 });
  words(f, 214, 162, "Four megaspores (n)", { a: "middle", size: 12.5 });
  lab(f, R, 276, 52, "Functional\nmegaspore (n)", [222, 54]);
  lab(f, R, 276, 108, "Three megaspores\ndegenerate", [[220, 82], [220, 105], [220, 128]]);
  sweep(f, [[384, 56], [406, 78], [408, 150], [394, 192], [300, 199], [120, 199], [48, 204], [44, 222]]);
  words(f, 210, 192, "Three mitotic divisions, free nuclear", { a: "middle", size: 12.5 });
  smallSac(f, 44, 272, [[0, -28], [0, 28]]);
  smallSac(f, 148, 272, [[-6, -30], [7, -27], [-6, 30], [7, 27]]);
  smallSac(f, 252, 272, [[-9, -27], [8, -28], [0, -14], [9, -9], [-9, 27], [8, 28], [0, 14], [-9, 9]]);
  // Mature sac: walls round three antipodals, two synergids and the egg.
  ell(f, 358, 272, 30, 48, { fill: LIGHT, w: 1.6 });
  for (const [a, b] of [[-10, -32], [10, -32], [0, -36]] as const) {
    ell(f, 358 + a, 272 + b, 7.5, 7.5, { w: 1 });
    f.circle(pt(358 + a, 272 + b), 2.6, { fill: DARK });
  }
  for (const a of [-5, 5]) f.circle(pt(358 + a, 268), 3.4, { fill: DARK });
  ell(f, 358, 292, 7.5, 9, { w: 1, fill: SHADE });
  f.circle(pt(358, 290), 2.6, { fill: DARK });
  for (const a of [-9, 9]) {
    ell(f, 358 + a, 303, 7.5, 9.5, { w: 1 });
    f.circle(pt(358 + a, 301), 2.6, { fill: DARK });
  }
  for (const x of [44, 148, 252]) flow(f, [x + 32, 272], [x + 74, 272]);
  words(f, 44, 338, "2-nucleate", { a: "middle", size: 12.5 });
  words(f, 148, 338, "4-nucleate", { a: "middle", size: 12.5 });
  words(f, 252, 338, "8-nucleate", { a: "middle", size: 12.5 });
  words(f, 352, 338, "Mature embryo sac:\n7 cells, 8 nuclei (n)", { a: "middle", size: 12.5 });
  words(f, 12, 386, "Chalazal end at the top, micropylar end at the bottom", { size: 12 });
  return f;
};
/** A pollen grain outline of radius r. */
const grain = (f: Fig, x: number, y: number, r: number) => {
  f.circle(pt(x, y), r, { fill: LIGHT, stroke: "#97a1ae", width: 5 });
  f.circle(pt(x, y), r - 3, { stroke: BLACK, width: 1.3 });
};
/** The irregular nucleus of the vegetative cell, small. */
const smallNucleus = (f: Fig, x: number, y: number) => blob(f, [[x - 13, y - 3], [x - 5, y - 11], [x + 5, y - 8], [x + 14, y - 9], [x + 11, y + 4], [x + 3, y + 8], [x - 8, y + 6]], { fill: MID, w: 1.2 });
const pollenStages: Draw = (m) => {
  const f = m(318);
  blob(f, [[28, 62], [44, 38], [74, 34], [94, 54], [92, 84], [68, 98], [38, 90]], { fill: SHADE });
  nuc(f, 61, 66, 10, true);
  words(f, 61, 124, "Pollen (microspore)\nmother cell (2n)", { a: "middle", size: 12.5 });
  flow(f, [104, 66], [160, 66]);
  words(f, 132, 58, "Meiosis", { a: "middle", size: 12 });
  f.circle(pt(206, 66), 36, { fill: WHITE, stroke: BLACK, width: 1.6 });
  for (const [a, b] of [[-14, -12], [14, -12], [-14, 14], [14, 14]] as const) {
    f.circle(pt(206 + a, 66 + b), 13, { fill: SHADE, stroke: BLACK, width: 1.3 });
    f.circle(pt(206 + a, 66 + b), 4, { fill: DARK });
  }
  words(f, 206, 124, "Microspore\ntetrad (n)", { a: "middle", size: 12.5 });
  flow(f, [248, 66], [306, 66]);
  words(f, 277, 58, "separate", { a: "middle", size: 12 });
  grain(f, 350, 66, 33);
  nuc(f, 350, 66, 7, true);
  words(f, 350, 124, "Microspore (n)", { a: "middle", size: 12.5 });
  sweep(f, [[350, 134], [340, 156], [220, 160], [110, 160], [92, 172]]);
  words(f, 226, 154, "Mitosis", { a: "middle", size: 12 });
  grain(f, 90, 216, 38);
  smallNucleus(f, 88, 204);
  blob(f, [[68, 236], [80, 229], [96, 229], [110, 236], [96, 243], [80, 243]], { fill: WHITE, w: 1.2 });
  f.circle(pt(89, 236), 4, { fill: DARK });
  lab(f, R, 146, 200, "Vegetative cell", [114, 214]);
  lab(f, R, 146, 236, "Generative\ncell", [101, 236]);
  words(f, 90, 280, "Two-celled\npollen grain", { a: "middle", size: 12.5 });
  flow(f, [240, 218], [292, 218]);
  words(f, 222, 280, "Generative cell\ndivides", { a: "middle", size: 12.5 });
  grain(f, 342, 216, 38);
  smallNucleus(f, 340, 202);
  for (const [x, r] of [[327, 24], [357, -24]] as const) {
    ell(f, x, 232, 12, 5.5, { rot: r, w: 1.2 });
    f.circle(pt(x, 232), 3, { fill: DARK });
  }
  words(f, 342, 280, "Three-celled pollen\ngrain (two male\ngametes)", { a: "middle", size: 12.5 });
  return f;
};

const doubleFertilisation: Draw = (m) => {
  const f = m(400);
  const X = 150;
  sac(f, X, 172, 84, 144);
  for (const [a, b] of [[-32, 62], [32, 62], [0, 54]] as const) {
    ell(f, X + a, b, 16, 18);
    nuc(f, X + a, b, 4.5);
  }
  nuc(f, X - 11, 146, 10, true);
  nuc(f, X + 11, 146, 10, true);
  blob(f, [[X - 14, 206], [X + 8, 214], [X + 14, 238], [X - 2, 256], [X - 24, 250], [X - 32, 226]], { fill: SHADE });
  nuc(f, X - 10, 230, 7, true);
  // The synergid the tube entered, and the other one behind.
  blob(f, [[X - 4, 256], [X - 26, 252], [X - 38, 272], [X - 28, 298], [X - 6, 312]], { fill: WHITE });
  nuc(f, X - 22, 272, 4.5);
  blob(f, [[X, 254], [X + 26, 246], [X + 44, 266], [X + 38, 294], [X + 14, 314], [X, 312]], { fill: WHITE });
  // Pollen tube through the micropyle into the synergid; its two male gametes set free.
  tube(f, [[X + 92, 384], [X + 40, 376], [X + 12, 350], [X + 14, 320], [X + 18, 298]], 11, MID, 1.4);
  for (const [x, y] of [[X + 16, 276], [X + 31, 268]] as const) ell(f, x, y, 7, 4.5, { fill: DARK, rot: -40 });
  sweep(f, [[X + 12, 270], [X + 10, 256], [X + 2, 242], [X - 1, 236]], 1.8);
  sweep(f, [[X + 34, 262], [X + 42, 226], [X + 34, 186], [X + 20, 158]], 1.8);
  lab(f, R, 268, 48, "Antipodals", [[X + 38, 56], [X + 6, 48]]);
  lab(f, R, 268, 86, "Central cell", [X + 58, 108]);
  words(f, 268, 126, "Triple fusion:\nmale gamete (n) + two\npolar nuclei (n + n)\n= primary endosperm\nnucleus (3n)", { size: 12.5 });
  f.line(pt(264, 138), pt(X + 19, 144), { colour: GREY, width: LEADER }).circle(pt(X + 19, 144), 1.7, { fill: BLACK });
  words(f, 268, 224, "Syngamy: male\ngamete (n) + egg (n)\n= zygote (2n)", { size: 12.5 });
  f.line(pt(264, 228), pt(X + 6, 222), { colour: GREY, width: LEADER }).circle(pt(X + 6, 222), 1.7, { fill: BLACK });
  lab(f, R, 268, 286, "Male gametes", [[X + 20, 277], [X + 34, 269]]);
  lab(f, R, 268, 318, "Synergid", [X + 34, 290]);
  lab(f, R, 268, 356, "Pollen tube", [X + 38, 375]);
  lab(f, L, 64, 236, "Egg", [X - 26, 236]);
  lab(f, L, 64, 292, "Synergid", [X - 30, 284]);
  words(f, 8, 366, "Enters at the\nmicropylar end", { size: 12.5 });
  return f;
};

const grassEmbryo: Draw = (m) => {
  const f = m(400);
  // Scutellum: one large cotyledon at the side of the axis.
  blob(f, [[128, 26], [96, 44], [66, 96], [52, 170], [60, 250], [92, 320], [128, 344], [150, 320], [152, 250], [148, 200], [152, 130], [156, 66]], { fill: SHADE, w: 1.8 });
  // Coleoptile with the shoot apex and young leaves inside.
  blob(f, [[178, 44], [200, 74], [212, 120], [210, 164], [190, 184], [164, 182], [148, 162], [148, 118], [158, 76]], { fill: WHITE, w: 1.7 });
  blob(f, [[178, 70], [190, 100], [196, 136], [192, 162], [180, 170], [168, 164], [162, 138], [166, 102]], { fill: MID, w: 1.2 });
  blob(f, [[180, 104], [186, 124], [186, 150], [179, 158], [172, 150], [173, 124]], { fill: LIGHT, w: 1.1 });
  ell(f, 179, 148, 5, 7, { fill: DARK, w: 1 });
  // Coleorhiza: the sheath round the radicle, drawn first so that the axis lies in it.
  blob(f, [[154, 236], [148, 280], [150, 330], [178, 364], [206, 340], [214, 292], [204, 240], [178, 226]], { fill: WHITE, w: 1.7 });
  // Embryonal axis: epicotyl above the scutellum's attachment, radicle below.
  blob(f, [[166, 172], [192, 172], [196, 210], [196, 262], [188, 300], [178, 316], [166, 300], [158, 262], [154, 210]], { fill: LIGHT, w: 1.6 });
  f.path("M 158 262 Q 178 250 196 262", { colour: BLACK, width: 1.2 });
  blob(f, [[160, 292], [168, 312], [178, 324], [188, 312], [195, 292], [198, 316], [178, 336], [158, 316]], { fill: DARK, w: 1.2 });
  blob(f, [[200, 196], [216, 188], [222, 208], [214, 230], [200, 236]], { fill: MID, w: 1.4 });
  lab(f, R, 264, 60, "Coleoptile", [204, 100]);
  lab(f, R, 264, 100, "Leaf primordia", [192, 128]);
  lab(f, R, 264, 140, "Shoot apex", [180, 148]);
  lab(f, R, 264, 178, "Epicotyl", [190, 184]);
  lab(f, R, 264, 212, "Epiblast", [214, 210]);
  lab(f, R, 264, 262, "Radicle", [186, 284]);
  lab(f, R, 264, 304, "Root cap", [187, 322]);
  lab(f, R, 264, 344, "Coleorhiza", [206, 344]);
  cap(f, 58, 376, "Scutellum\n(one cotyledon)", [92, 280], { under: true });
  return f;
};

/** A bisexual flower on a stalk: petals, two stamens, one pistil. Returns nothing; stigma at (x, y - 34), anthers at x -+ 17. */
function flower(f: Fig, x: number, y: number): void {
  for (const s of [-1, 1]) blob(f, [[x, y], [x + s * 16, y - 6], [x + s * 36, y - 30], [x + s * 40, y - 54], [x + s * 27, y - 36], [x + s * 10, y - 14]], { fill: SHADE, w: 1.5 });
  f.l(pt(x, y - 4), pt(x, y - 34), { w: 2.4 });
  ell(f, x, y - 7, 5.5, 8, { fill: LIGHT, w: 1.3 });
  ell(f, x, y - 37, 6.5, 3.4, { fill: DARK, w: 1 });
  for (const s of [-1, 1]) {
    f.l(pt(x + s * 4, y - 6), pt(x + s * 17, y - 28), { w: 1.3 });
    ell(f, x + s * 18, y - 33, 3.6, 6, { fill: MID, w: 1.2 });
  }
}
const pollinationTypes: Draw = (m) => {
  const f = m(322);
  const ground = 262;
  f.l(pt(10, ground), pt(410, ground), { w: 1.6 });
  const leaf = (x: number, y: number, s: number) => blob(f, [[x, y], [x + s * 16, y - 14], [x + s * 36, y - 10], [x + s * 18, y + 2]], { fill: LIGHT, w: 1.3 });
  strand(f, [[128, ground], [124, 214], [100, 176], [76, 148]], { w: 3 });
  strand(f, [[125, 218], [146, 188], [176, 160]], { w: 3 });
  strand(f, [[332, ground], [330, 200], [332, 152]], { w: 3 });
  leaf(127, 240, -1);
  leaf(128, 236, 1);
  leaf(331, 232, 1);
  leaf(331, 218, -1);
  flower(f, 76, 148);
  flower(f, 178, 160);
  flower(f, 332, 152);
  words(f, 126, 280, "Plant 1", { a: "middle", bold: true });
  words(f, 332, 280, "Plant 2 (same species)", { a: "middle", bold: true });
  // Arrows from an anther to a stigma.
  sweep(f, [[56, 108], [54, 94], [66, 92], [74, 104]], 1.8);
  sweep(f, [[96, 108], [118, 84], [156, 92], [174, 116]], 1.8);
  sweep(f, [[198, 118], [226, 74], [290, 70], [328, 108]], 1.8);
  words(f, 6, 58, "Autogamy:\nsame flower", { size: 12.5 });
  words(f, 98, 44, "Geitonogamy:\nanother flower of\nthe same plant", { size: 12.5 });
  words(f, 240, 44, "Xenogamy: a flower\nof another plant", { size: 12.5 });
  words(f, 210, 308, "Arrows: pollen from an anther to a stigma", { a: "middle", size: 12.5 });
  return f;
};

export const REPRO: Record<string, Draw> = {
  "art-map": art(true),
  "ivf-et": art(false),
  vasectomy,
  amniocentesis,
  "copper-t": copperT,
  "megaspore-to-embryo-sac": megaspore,
  "pollen-development": pollenStages,
  "double-fertilisation": doubleFertilisation,
  "grass-embryo": grassEmbryo,
  "pollination-types": pollinationTypes,
};
