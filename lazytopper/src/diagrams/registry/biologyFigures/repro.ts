/** BIO-SOLUTION-FIGURES-2 - helpful drawings for reproduction (Classes 1 to 3 of the book: plants, humans, reproductive health). Generator code. */
import { BLACK, DARK, GREY, LIGHT, MID, SHADE, WHITE, blob, cap, ell, flow, lab, nuc, polar, pt, rect, strand, tube, words, type Draw, type Fig, type XY } from "./bio";
import { femaleBody, maleBody } from "./human";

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

export const REPRO: Record<string, Draw> = {
  "art-map": art(true),
  "ivf-et": art(false),
  vasectomy,
  amniocentesis,
  "copper-t": copperT,
};
