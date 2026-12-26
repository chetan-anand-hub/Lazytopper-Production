/** BIO-SOLUTION-FIGURES-1 - Human Reproduction: organs, gametes, follicles, embryo, and the two flow charts. Generator code. */
import { BLACK, DARK, GREY, LEADER, LIGHT, MID, SHADE, WHITE, add, blob, box, cap, ell, flow, lab, nuc, polar, pt, rect, ring, strand, sweep, tube, wave, words, type Draw, type Fig, type XY } from "./bio";

const L = "l" as const;
const R = "r" as const;
const xy = (c: { x: number; y: number }): XY => [c.x, c.y];
const bracket = (f: Fig, x: number, y0: number, y1: number, open: 1 | -1) => f.polyline([pt(x + 7 * open, y0), pt(x, y0), pt(x, y1), pt(x + 7 * open, y1)], { colour: BLACK, width: 1.1 });

const foetus: Draw = (m) => {
  const f = m(416);
  const X = 192;
  const at = (pts: XY[]): XY[] => pts.map(([x, y]) => [X + x, y]);
  const mirror = (half: XY[]): XY[] => at([...half, ...[...half].reverse().map(([x, y]): XY => [-x, y])]);
  // Wall of the uterus and its cavity, narrowing to the cervix.
  blob(f, mirror([[30, 22], [84, 38], [122, 80], [124, 140], [102, 214], [66, 290], [44, 336], [42, 384], [36, 404]]), { fill: SHADE, w: 1.9 });
  blob(f, mirror([[24, 58], [72, 68], [98, 100], [99, 146], [80, 212], [46, 276], [18, 318], [11, 350], [12, 398]]), { fill: WHITE, w: 1.5 });
  f.shape([pt(X - 44, 402), pt(X + 44, 402), pt(X + 44, 412), pt(X - 44, 412)], WHITE);
  // Plug of mucus in the cervix.
  blob(f, at([[0, 326], [8, 338], [8, 366], [6, 386], [-6, 386], [-8, 366], [-8, 338]]), { fill: MID, w: 1.2 });
  for (const [a, b] of [[-3, 342], [3, 350], [-3, 360], [2, 370], [-1, 379]] as const) f.circle(pt(X + a, b), 1.2, { fill: DARK });
  // Placenta: finger-like villi between the sac and the uterine wall.
  const c = pt(X, 158);
  for (let a = 50; a <= 130; a += 8) {
    const p = polar(c, 80, a);
    const q = polar(c, 100 + Math.abs(90 - a) * 0.26, a);
    tube(f, [xy(p), xy(q)], 6, MID, 1.1);
  }
  ell(f, X, 158, 82, 86, { fill: LIGHT, w: 1.5 });
  ell(f, X, 162, 70, 74, { fill: WHITE, w: 1.2 });
  // Umbilical cord with its vessels, from the placenta to the belly of the embryo.
  tube(f, at([[2, 78], [12, 104], [2, 128], [14, 152], [14, 182]]), 11, WHITE, 1.3);
  strand(f, at([[-1, 78], [9, 104], [-1, 128], [11, 152], [11, 180]]), { w: 1.6, edge: DARK });
  strand(f, at([[5, 78], [15, 104], [5, 128], [17, 152], [17, 180]]), { w: 1.6, edge: GREY });
  // Yolk sac: a small balloon on a stalk that runs with the cord.
  strand(f, at([[60, 116], [40, 126], [20, 144]]), { w: 2 });
  ell(f, X + 64, 112, 10, 8, { fill: MID });
  // Embryo, curled: large head, trunk, limb buds, tail end.
  blob(f, at([[-44, 158], [-20, 150], [0, 164], [6, 184], [28, 182], [42, 196], [40, 216], [22, 228], [-4, 226], [-18, 212], [-36, 206], [-52, 192], [-54, 172]]), { fill: SHADE, w: 1.6 });
  f.circle(pt(X - 34, 180), 3, { fill: BLACK });
  strand(f, at([[-2, 194], [-14, 200], [-20, 194]]), { w: 1.5 });
  strand(f, at([[24, 206], [10, 212], [4, 206]]), { w: 1.5 });
  lab(f, R, 306, 32, "Placental villi", [X + 26, 66]);
  lab(f, R, 326, 110, "Yolk sac", [X + 67, 112]);
  lab(f, R, 326, 196, "Embryo", [X + 34, 206]);
  lab(f, R, 306, 262, "Cavity of\nuterus", [X + 42, 258]);
  lab(f, R, 270, 356, "Plug of mucus\nin cervix", [X + 4, 356]);
  lab(f, L, 78, 226, "Umbilical\ncord with\nits vessels", [X + 7, 130], { via: [92, 200] });
  return f;
};

/** A follicle: oocyte with nucleus inside k rings of granulosa cells. */
function follicle(f: Fig, x: number, y: number, r: number, cells: number): void {
  f.circle(pt(x, y), r, { fill: SHADE, stroke: BLACK, width: 1.3 });
  for (let i = 0; i < cells; i++) f.circle(polar(pt(x, y), r - 3.2, (360 * i) / cells), 1.3, { fill: DARK });
  f.circle(pt(x, y), r - 6.4, { fill: WHITE, stroke: BLACK, width: 1.1 });
  nuc(f, x, y, Math.max(1.8, r * 0.17));
}
const ovary: Draw = (m) => {
  const f = m(356);
  blob(f, [[60, 172], [80, 122], [140, 84], [212, 74], [286, 90], [340, 132], [356, 180], [338, 216], [300, 238], [240, 258], [170, 262], [104, 242], [70, 212]], { fill: LIGHT, w: 1.9 });
  // Blood vessels entering at the hilum.
  tube(f, [[24, 172], [56, 166], [88, 174], [122, 164], [150, 172]], 6, MID, 1.1);
  tube(f, [[24, 188], [58, 184], [90, 190], [120, 184], [142, 194]], 6, WHITE, 1.1);
  // Follicles in order of growth, clockwise from the hilum.
  follicle(f, 112, 130, 10, 12);
  follicle(f, 138, 112, 10, 12);
  follicle(f, 176, 112, 17, 18);
  // Tertiary follicle: the first fluid-filled antrum.
  f.circle(pt(234, 114), 24, { fill: SHADE, stroke: BLACK, width: 1.4 });
  blob(f, [[236, 97], [250, 106], [251, 122], [240, 131], [241, 114]], { fill: WHITE, w: 1.2 });
  f.circle(pt(226, 114), 8.5, { fill: WHITE, stroke: BLACK, width: 1.1 });
  nuc(f, 226, 114, 2.8);
  // Graafian follicle: large antrum, bulging at the surface.
  f.circle(pt(312, 146), 35, { fill: SHADE, stroke: BLACK, width: 1.6 });
  f.circle(pt(312, 146), 27, { fill: WHITE, stroke: BLACK, width: 1.2 });
  f.circle(pt(298, 156), 13, { fill: SHADE, stroke: BLACK, width: 1 });
  f.circle(pt(298, 156), 8.5, { fill: WHITE, stroke: BLACK, width: 1.2 });
  nuc(f, 298, 156, 2.8);
  // Ovulation: a ruptured follicle open at the surface and the released cell outside.
  blob(f, [[292, 196], [312, 192], [326, 206], [318, 226], [300, 232], [286, 222], [282, 206]], { fill: SHADE, w: 1.4 });
  blob(f, [[304, 204], [316, 208], [330, 222], [324, 232], [308, 226], [298, 214]], { fill: WHITE, w: 1.1 });
  f.shape([pt(316, 214), pt(336, 218), pt(326, 238), pt(311, 230)], WHITE);
  sweep(f, [[318, 222], [330, 234], [338, 243]], 1.3);
  f.circle(pt(348, 254), 12, { fill: SHADE, stroke: BLACK, width: 1.2 });
  f.circle(pt(348, 254), 7.5, { fill: WHITE, stroke: BLACK, width: 1.2 });
  nuc(f, 348, 254, 2.5);
  // Corpus luteum: folded walls of large cells.
  blob(f, [[196, 194], [214, 188], [230, 196], [246, 194], [252, 212], [244, 230], [226, 240], [206, 238], [190, 230], [186, 210]], { fill: MID, w: 1.5 });
  blob(f, [[206, 212], [216, 206], [222, 212], [232, 208], [234, 218], [226, 222], [218, 220], [210, 224]], { fill: WHITE, w: 1.1 });
  cap(f, 40, 104, "Blood\nvessels", [48, 167]);
  cap(f, 92, 30, "Primary\nfollicle", [135, 104]);
  cap(f, 176, 30, "Secondary\nfollicle", [176, 98]);
  cap(f, 278, 30, "Tertiary follicle\nshowing antrum", [246, 112]);
  cap(f, 380, 78, "Graafian\nfollicle", [342, 133]);
  cap(f, 150, 304, "Corpus luteum", [204, 230], { under: true });
  cap(f, 332, 308, "Released ovum\n(secondary oocyte)", [347, 261], { under: true });
  return f;
};

const sperm: Draw = (m) => {
  const f = m(424);
  const X = 170;
  // Plasma membrane round the whole cell: head, neck, middle piece; the tail tapers away.
  blob(f, [[X, 16], [X + 24, 34], [X + 34, 70], [X + 28, 104], [X + 12, 122], [X + 11, 134], [X + 17, 146], [X + 17, 226], [X + 8, 238], [X - 8, 238], [X - 17, 226], [X - 17, 146], [X - 11, 134], [X - 12, 122], [X - 28, 104], [X - 34, 70], [X - 24, 34]], { fill: WHITE, w: 1.7 });
  tube(f, [[X, 236], [X + 2, 262], [X + 14, 292], [X + 10, 326], [X - 10, 354], [X - 10, 384], [X + 6, 408]], 7, WHITE, 1.4);
  strand(f, [[X, 134], [X, 236], [X + 2, 262], [X + 14, 292], [X + 10, 326], [X - 10, 354], [X - 10, 384], [X + 6, 408]], { w: 1.2 });
  // Acrosome: a cap over the front of the nucleus.
  blob(f, [[X, 21], [X + 19, 36], [X + 28, 64], [X + 21, 66], [X + 12, 48], [X, 42], [X - 12, 48], [X - 21, 66], [X - 28, 64], [X - 19, 36]], { fill: MID, w: 1.3 });
  blob(f, [[X, 47], [X + 13, 56], [X + 21, 78], [X + 17, 102], [X, 114], [X - 17, 102], [X - 21, 78], [X - 13, 56]], { fill: SHADE, w: 1.4 });
  for (const [a, b] of [[-6, 62], [6, 66], [-10, 76], [2, 78], [12, 82], [-4, 90], [8, 96], [-9, 100], [1, 104]] as const) f.circle(pt(X + a, b), 1.7, { fill: DARK });
  // Neck with its centriole.
  rect(f, X - 5, 122, 10, 8, DARK, 1);
  // Mitochondria wound along the middle piece.
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) ell(f, X + s * 8, 150 + i * 10.6, 7, 3.6, { fill: MID, w: 1, rot: s * -24 });
  bracket(f, 112, 18, 116, 1);
  words(f, 104, 71, "Head", { a: "end" });
  bracket(f, 112, 142, 234, 1);
  words(f, 104, 184, "Middle\npiece", { a: "end" });
  bracket(f, 112, 242, 410, 1);
  words(f, 104, 330, "Tail", { a: "end" });
  lab(f, R, 256, 28, "Plasma membrane", [X + 21, 31]);
  lab(f, R, 256, 62, "Acrosome", [X + 20, 48]);
  lab(f, R, 256, 96, "Nucleus", [X + 14, 88]);
  lab(f, R, 256, 128, "Neck", [X + 8, 128]);
  lab(f, R, 256, 176, "Mitochondria", [[X + 9, 171], [X + 9, 192]]);
  return f;
};

const tubule: Draw = (m) => {
  const f = m(340);
  const c = pt(150, 156);
  const SERTOLI = [10, 70, 130, 190, 250, 310];
  f.circle(c, 140, { fill: MID, stroke: BLACK, width: 1.8 });
  f.circle(c, 134, { fill: LIGHT, stroke: BLACK, width: 1.2 });
  // Tall Sertoli cells from the wall towards the lumen.
  for (const a of SERTOLI) {
    blob(f, [xy(polar(c, 133, a - 6)), xy(polar(c, 108, a - 4)), xy(polar(c, 60, a - 5)), xy(polar(c, 54, a)), xy(polar(c, 60, a + 5)), xy(polar(c, 108, a + 4)), xy(polar(c, 133, a + 6))], { fill: MID, w: 1.2 });
    nuc(f, ...xy(polar(c, 118, a)), 4, true);
  }
  // Germ cells between them, youngest at the wall.
  for (const a0 of SERTOLI)
    for (const [r, k, s, from, to, fill, nr] of [
      [122, 4, 9.6, 13.5, 46.5, WHITE, 4.2],
      [101, 3, 10.4, 15, 45, SHADE, 5],
      [82, 3, 7.4, 16, 44, WHITE, 3.4],
      [66, 3, 5.4, 16, 44, SHADE, 2.6],
    ] as const)
      for (let i = 0; i < k; i++) {
        const p = polar(c, r, a0 + from + ((to - from) * i) / (k - 1));
        f.circle(p, s, { fill, stroke: BLACK, width: 1.1 });
        f.circle(p, nr, { fill: DARK });
      }
  // Spermatozoa: heads at the Sertoli cells, tails in the lumen.
  for (const a of SERTOLI)
    for (const d of [-14, 14]) {
      const h = polar(c, 51, a + d);
      const t = polar(c, 14, a + d * 0.6);
      strand(f, wave(xy(h), xy(t), 2, 2), { w: 1.1 });
      ell(f, h.x, h.y, 5, 2.8, { fill: BLACK, rot: -(a + d) });
    }
  // Interstitial (Leydig) cells outside the tubule.
  for (const [x, y] of [[262, 272], [278, 262], [276, 280], [258, 290], [290, 274], [274, 297], [291, 292], [243, 297]] as const) {
    blob(f, ring(x, y, 9, 7.6, 6, 12), { fill: SHADE, w: 1.1 });
    nuc(f, x, y, 2.6);
  }
  const P = (r: number, a: number) => xy(polar(c, r, a));
  lab(f, R, 304, 28, "Spermatogonia", P(125, 45.5));
  lab(f, R, 304, 66, "Primary\nspermatocyte", P(104, 25));
  lab(f, R, 304, 110, "Secondary\nspermatocyte", P(82, 26));
  lab(f, R, 304, 152, "Spermatids", P(66, -34));
  lab(f, R, 304, 190, "Spermatozoa", P(50, -36));
  lab(f, R, 304, 224, "Sertoli cell", P(98, -50));
  lab(f, R, 304, 286, "Interstitial\ncells", [294, 289]);
  return f;
};

const graafian = (all: boolean): Draw => (m) => {
  const f = m(308);
  const c = pt(150, 154);
  f.circle(c, 140, { fill: SHADE, stroke: BLACK, width: 1.8 });
  for (let i = 0; i < 40; i++) f.l(polar(c, i % 2 ? 136 : 131, i * 9), polar(c, i % 2 ? 136 : 131, i * 9 + 6), { w: 1, colour: GREY });
  f.circle(c, 126, { fill: MID, stroke: BLACK, width: 1.4 });
  for (let i = 0; i < 36; i++) f.circle(polar(c, 119, i * 10), 1.8, { fill: DARK });
  f.circle(c, 112, { fill: LIGHT, stroke: BLACK, width: 1.4 });
  f.circle(c, 84, { fill: WHITE, stroke: BLACK, width: 1.4 });
  // The oocyte sits in a hillock of granulosa cells that projects into the antrum.
  const o = pt(98, 180);
  blob(f, [[82, 105], [112, 122], [140, 150], [147, 186], [134, 214], [112, 229], [84, 206], [72, 172], [72, 136]], { fill: LIGHT, edge: LIGHT });
  strand(f, [[82, 105], [112, 122], [140, 150], [147, 186], [134, 214], [112, 229]], { w: 1.4 });
  for (const [r, k] of [[106, 56], [98, 52], [90, 48]] as const) for (let i = 0; i < k; i++) f.circle(polar(c, r, (360 * (i + (r % 4) / 4)) / k), 3.4, { fill: WHITE, stroke: GREY, width: 1 });
  for (const [r, k] of [[42, 24], [34, 20]] as const) for (let i = 0; i < k; i++) {
    const p = polar(o, r, (360 * i) / k);
    if (((p.x - 106) / 38) ** 2 + ((p.y - 176) / 50) ** 2 < 1) f.circle(p, 3.2, { fill: WHITE, stroke: GREY, width: 1 });
  }
  f.circle(o, 29, { fill: MID, stroke: BLACK, width: 1.5 });
  f.circle(o, 23, { fill: WHITE, stroke: BLACK, width: 1.4 });
  nuc(f, o.x, o.y, 6.5, true);
  const P = (r: number, a: number) => xy(polar(c, r, a));
  if (all) {
    lab(f, R, 302, 40, "Theca externa", P(133, 40));
    lab(f, R, 302, 78, "Theca interna", P(119, 25));
    lab(f, R, 302, 116, "Granulosa cells", P(98, 13));
  }
  lab(f, R, 302, 154, "Antrum", [190, 150]);
  lab(f, R, 302, 196, "Secondary\noocyte", [112, 186]);
  if (all) lab(f, R, 302, 246, "Zona pellucida", xy(polar(o, 26, -38)));
  return f;
};

const maleHormones: Draw = (m) => {
  const f = m(398);
  const [A, B, C] = [210, 108, 312];
  box(f, A, 8, 150, "Hypothalamus", { bold: true });
  flow(f, [A, 33], [A, 49]);
  box(f, A, 50, 90, "GnRH");
  flow(f, [A, 75], [A, 91]);
  box(f, A, 92, 160, "Anterior pituitary", { bold: true });
  f.polyline([pt(A, 117), pt(A, 131), pt(B, 131)], { colour: BLACK, width: 1.4 });
  f.polyline([pt(A, 131), pt(C, 131)], { colour: BLACK, width: 1.4 });
  const chains = [["LH", "Leydig cells", "Testosterone", "Spermatogenesis"], ["FSH", "Sertoli cells", "Factors", "Spermiogenesis"]];
  chains.forEach((items, i) => {
    const x = i ? C : B;
    items.forEach((s, j) => {
      const y = 148 + j * 63;
      flow(f, [x, j ? y - 38 : 131], [x, y - 1]);
      box(f, x, y, j ? 150 : 70, s, { bold: j === 3, fill: j === 3 ? SHADE : LIGHT });
    });
  });
  const note = (x: number, y: number, s: string) => words(f, x + 9, y, s, { size: 12 });
  note(B, 190, "acts on");
  note(C, 190, "acts on");
  note(B, 253, "secrete (androgen)");
  note(C, 253, "secrete");
  note(B, 316, "stimulates");
  note(C, 316, "help in");
  words(f, 210, 386, "Hormonal control of the male reproductive system", { a: "middle", size: 12 });
  return f;
};

/** Outer ring of flat trophoblast cells and the inner cell mass at one side of the blastocoel. */
export function blastocystAt(f: Fig, x: number, y: number, r: number, k: number, mass: number, up: 1 | -1 = 1): void {
  const c = pt(x, y);
  f.circle(c, r, { fill: SHADE, stroke: BLACK, width: 1.6 });
  f.circle(c, r * 0.83, { fill: WHITE, stroke: BLACK, width: 1.3 });
  for (let i = 0; i < k; i++) {
    f.l(polar(c, r * 0.83, (360 * i) / k), polar(c, r, (360 * i) / k), { w: 1.1 });
    f.circle(polar(c, r * 0.915, (360 * (i + 0.5)) / k), r * 0.045, { fill: DARK });
  }
  const s = r * 0.19;
  const spots: [number, number][] = [[0, 0.62], [-0.33, 0.54], [0.33, 0.54], [-0.17, 0.3], [0.17, 0.3], [-0.54, 0.32], [0.54, 0.32], [0, 0.06]];
  for (const [a, b] of spots.slice(0, mass)) {
    const p = add(c, pt(a * r, -b * r * up));
    f.circle(p, s, { fill: MID, stroke: BLACK, width: 1.1 });
    f.circle(p, s * 0.32, { fill: DARK });
  }
}
const blastocyst: Draw = (m) => {
  const f = m(286);
  blastocystAt(f, 146, 142, 128, 26, 8);
  lab(f, R, 288, 44, "(a) Trophoblast:\nattaches to the\nendometrium", xy(polar(pt(146, 142), 117, 38)));
  lab(f, R, 288, 114, "(b) Inner cell mass:\ncapable of giving\nrise to a clone", [177, 72]);
  lab(f, R, 288, 176, "Blastocoel", [196, 186]);
  return f;
};

/** The male reproductive system without labels, midline at x = 206. */
export function maleBody(f: Fig): void {
  const X = 206;
  const both = (fn: (s: 1 | -1, x: (k: number) => number) => void) => ([-1, 1] as const).forEach((s) => fn(s, (k) => X + s * k));
  // Scrotum, behind everything.
  blob(f, [[X, 268], [X + 60, 258], [X + 92, 292], [X + 92, 350], [X + 62, 384], [X + 24, 372], [X, 356], [X - 24, 372], [X - 62, 384], [X - 92, 350], [X - 92, 292], [X - 60, 258]], { fill: LIGHT, w: 1.6 });
  both((s, x) => {
    // Testis with the epididymis over its outer edge; the vas deferens climbs from its tail and loops over the ureter.
    tube(f, [[x(72), 356], [x(86), 336], [x(88), 290], [x(90), 220], [x(88), 140], [x(76), 74], [x(52), 52], [x(34), 74], [x(26), 116], [x(12), 158]], 4.5, WHITE, 1.2);
    ell(f, x(52), 324, 23, 34, { fill: SHADE, w: 1.6 });
    blob(f, [[x(40), 288], [x(56), 282], [x(74), 296], [x(82), 324], [x(78), 350], [x(66), 362], [x(68), 344], [x(73), 324], [x(66), 304], [x(52), 294]], { fill: MID, w: 1.3 });
    void s;
  });
  both((_s, x) => {
    tube(f, [[x(40), 14], [x(42), 44], [x(34), 80]], 6, WHITE, 1.2);
    blob(f, [[x(14), 142], [x(26), 124], [x(42), 112], [x(56), 112], [x(56), 126], [x(46), 136], [x(34), 148], [x(20), 154]], { fill: MID, w: 1.3 });
    strand(f, [[x(24), 134], [x(36), 134], [x(42), 122]], { w: 1 });
  });
  blob(f, [[X, 66], [X + 36, 74], [X + 48, 98], [X + 32, 124], [X + 10, 142], [X - 10, 142], [X - 32, 124], [X - 48, 98], [X - 36, 74]], { fill: LIGHT, w: 1.6 });
  // Penis: shaft, glans and foreskin.
  blob(f, [[X - 19, 214], [X, 206], [X + 19, 214], [X + 20, 270], [X + 20, 344], [X, 350], [X - 20, 344], [X - 20, 270]], { fill: SHADE, w: 1.6 });
  blob(f, [[X - 21, 344], [X, 336], [X + 21, 344], [X + 19, 364], [X + 8, 380], [X, 384], [X - 8, 380], [X - 19, 364]], { fill: WHITE, w: 1.5 });
  both((_s, x) => blob(f, [[x(19), 330], [x(27), 344], [x(27), 366], [x(20), 372], [x(22), 356], [x(20), 344]], { fill: MID, w: 1.2 }));
  // Prostate round the start of the urethra; bulbourethral glands below it.
  blob(f, [[X, 146], [X + 22, 150], [X + 26, 168], [X + 12, 182], [X - 12, 182], [X - 26, 168], [X - 22, 150]], { fill: MID, w: 1.5 });
  both((_s, x) => {
    ell(f, x(17), 197, 7, 5.5, { fill: SHADE, w: 1.2 });
    strand(f, [[x(11), 200], [x(5), 207]], { w: 1.2 });
  });
  tube(f, [[X, 138], [X, 200], [X, 300], [X, 382]], 5, WHITE, 1.2);
}
const male: Draw = (m) => {
  const f = m(424);
  const X = 206;
  maleBody(f);
  lab(f, L, 104, 26, "Ureter", [X - 41, 30]);
  lab(f, L, 104, 128, "Vas deferens", [X - 88.5, 150]);
  lab(f, L, 104, 288, "Epididymis", [X - 74, 306]);
  lab(f, L, 104, 326, "Testis", [X - 56, 330]);
  lab(f, L, 104, 374, "Scrotum", [X - 68, 374]);
  lab(f, R, 308, 58, "Urinary\nbladder", [X + 30, 88]);
  lab(f, R, 308, 114, "Seminal vesicle", [X + 48, 122]);
  lab(f, R, 308, 160, "Prostate", [X + 18, 166]);
  lab(f, R, 308, 202, "Bulbourethral\ngland", [X + 19, 197]);
  lab(f, R, 308, 246, "Urethra", [X, 240]);
  lab(f, R, 308, 288, "Penis", [X + 13, 290]);
  lab(f, R, 308, 400, "Foreskin", [X + 24, 362]);
  lab(f, L, 150, 406, "Glans penis", [X - 10, 370]);
  return f;
};

/** The female reproductive system without labels, midline at X, top of the uterus near Y; the vagina ends at Y + 294. */
export function femaleBody(f: Fig, X: number, Y: number): void {
  const both = (fn: (x: (k: number) => number) => void) => ([-1, 1] as const).forEach((s) => fn((k) => X + s * k));
  const y = (v: number) => Y + v;
  const sym = (half: XY[]): XY[] => [...half, ...[...half].reverse().map(([a, b]): XY => [-a, b])].map(([a, b]) => [X + a, y(b)]);
  both((x) => {
    // Ovary and its ligament.
    strand(f, [[x(50), y(62)], [x(76), y(74)], [x(100), y(78)]], { w: 3 });
    ell(f, x(116), y(78), 25, 15, { fill: MID, w: 1.6 });
    // Fallopian tube: narrow isthmus, wider ampulla, funnel-shaped infundibulum edged with fimbriae.
    blob(f, [[x(46), y(22)], [x(70), y(13)], [x(92), y(8)], [x(118), y(-3)], [x(146), y(4)], [x(163), y(28)], [x(170), y(56)], [x(178), y(74)], [x(140), y(78)], [x(146), y(58)], [x(142), y(38)], [x(130), y(24)], [x(112), y(20)], [x(92), y(19)], [x(72), y(24)], [x(50), y(33)]], { fill: SHADE, w: 1.6 });
    for (let i = 0; i < 6; i++) {
      const a = 141 + i * 7.2;
      tube(f, [[x(a), y(72)], [x(a + (i - 2.5) * 1.6), y(86)], [x(a + (i - 2.5) * 2.2), y(97 + (i % 2) * 5)]], 3.4, SHADE, 1.1);
    }
    f.shape([pt(x(142), y(66)), pt(x(174), y(66)), pt(x(175), y(74)), pt(x(142), y(74))], SHADE);
    strand(f, [[x(40), y(29)], [x(72), y(18.5)], [x(94), y(13.5)]], { w: 1 });
  });
  // Uterus: perimetrium (outline), thick myometrium, glandular endometrium round the cavity; cervix; vagina.
  blob(f, sym([[22, -14], [48, 6], [60, 36], [56, 86], [40, 140], [31, 180], [32, 222], [26, 236]]), { fill: WHITE, w: 1.6 });
  blob(f, sym([[21, -9], [45, 9], [55.5, 37], [51.5, 85], [36, 139], [27, 180], [28, 222], [20, 233]]), { fill: SHADE, w: 1.2 });
  blob(f, sym([[16, 18], [36, 26], [35, 50], [25, 92], [14, 132], [6, 160], [4, 184], [5, 232]]), { fill: MID, w: 1.3 });
  blob(f, sym([[12, 30], [24, 33], [20, 54], [12, 94], [6, 134], [3, 160], [2.6, 184], [3.5, 233]]), { fill: WHITE, w: 1.2 });
  // Vagina: two walls, open below; the cervix projects into it.
  both((x) => blob(f, [[x(31), y(200)], [x(43), y(196)], [x(46), y(230)], [x(44), y(300)], [x(33), y(300)], [x(35), y(240)]], { fill: LIGHT, w: 1.6 }));
  f.shape([pt(X - 48, y(294)), pt(X + 48, y(294)), pt(X + 48, y(314)), pt(X - 48, y(314))], WHITE);
}
const female = (functions: boolean): Draw => (m) => {
  const f = m(functions ? 422 : 398);
  const X = 200;
  const Y = functions ? 108 : 60;
  const y = (v: number) => Y + v;
  femaleBody(f, X, Y);
  if (functions) {
    f.polyline([pt(22, 44), pt(22, 37), pt(154, 37), pt(154, 44)], { colour: BLACK, width: 1.1 });
    words(f, 88, 28, "Oviduct (fallopian tube)", { a: "middle" });
    cap(f, 58, 68, "Ampulla", [X - 128, y(6)]);
    cap(f, 128, 68, "Isthmus", [X - 72, y(17)]);
    cap(f, 200, 68, "Uterus", [X, y(4)]);
    cap(f, 318, 36, "Ampullary-isthmic\njunction:\nfertilisation", [X + 96, y(11)]);
  } else {
    cap(f, X, 20, "Uterine fundus", [X, y(2)]);
    cap(f, 282, 36, "Isthmus", [X + 72, y(17)]);
    cap(f, 348, 36, "Ampulla", [X + 128, y(6)]);
  }
  cap(f, 52, y(128), "Infundibulum", [X - 158, y(56)], { under: true });
  cap(f, 372, y(126), "Fimbriae", [X + 164, y(94)], { under: true });
  cap(f, 315, y(154), functions ? "Ovary: production\nof gamete" : "Ovary", [X + 112, y(83)], { under: true });
  lab(f, L, 128, y(162), functions ? "Endometrium:\nimplantation" : "Endometrium", [X - 20, y(96)]);
  lab(f, L, 128, y(functions ? 200 : 192), "Myometrium", [X - 32, y(130)]);
  lab(f, L, 128, y(functions ? 232 : 222), "Perimetrium", [X - 33, y(160)]);
  lab(f, R, 272, y(196), "Cervix", [X + 17, y(198)]);
  lab(f, R, 272, y(228), "Cervical canal", [X, y(222)]);
  lab(f, R, 272, y(266), "Vagina", [X + 40, y(264)]);
  if (functions) {
    f.polyline([pt(368, y(218)), pt(375, y(218)), pt(375, y(272)), pt(368, y(272))], { colour: BLACK, width: 1.1 });
    words(f, 380, y(242), "Birth\ncanal");
  } else words(f, X, y(328), "Wall of the uterus: endometrium, myometrium, perimetrium", { a: "middle", size: 12 });
  return f;
};

const mammary: Draw = (m) => {
  const f = m(420);
  // Section in side view: nipple to the left, chest wall to the right.
  blob(f, [[330, -40], [290, 14], [256, 60], [190, 110], [120, 158], [92, 186], [70, 192], [62, 204], [70, 216], [92, 222], [112, 262], [164, 318], [228, 358], [290, 396], [330, 450]], { fill: LIGHT, w: 1.8 });
  f.shape([pt(284, -60), pt(400, -60), pt(400, 480), pt(284, 480)], WHITE);
  f.l(pt(284, 22), pt(284, 392), { w: 1.6 });
  // Fat between the skin and the lobes.
  for (const [x, y] of [[266, 66], [246, 84], [268, 84], [224, 102], [244, 104], [204, 118], [180, 134], [160, 150], [150, 288], [170, 306], [190, 322], [212, 336], [236, 346], [258, 352], [262, 334], [238, 328]] as const) ell(f, x, y, 9, 7.5, { fill: WHITE, w: 0.9, edge: GREY });
  // Four lobes: alveoli on tubules that join into one mammary duct, which widens into an ampulla and ends as a lactiferous duct.
  const lobes: [XY, XY, number][] = [[[226, 140], [148, 188], -32], [[242, 184], [156, 200], -11], [[240, 234], [152, 213], 12], [[220, 282], [142, 223], 35]];
  for (const [[cx, cy], d, a] of lobes) {
    ell(f, cx, cy, 35, 21, { fill: SHADE, w: 1, dash: true, rot: a, edge: GREY });
    const dir = pt(Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180));
    const nrm = pt(-dir.y, dir.x);
    const p = (u: number, v: number): XY => [cx + dir.x * u + nrm.x * v, cy + dir.y * u + nrm.y * v];
    strand(f, [p(20, 0), p(-20, 0), p(-40, 0), d], { w: 2.2 });
    for (const [u, v] of [[-18, 11], [-3, 12], [12, 11], [-18, -11], [-3, -12], [12, -11], [25, 0]] as const) {
      f.l(pt(...p(u - 8, 0)), pt(...p(u, v)), { w: 1.3 });
      const q = p(u, v);
      f.circle(pt(...q), 5.6, { fill: WHITE, stroke: BLACK, width: 1.4 });
    }
    // Ampulla, then the lactiferous duct to the nipple.
    const e: XY = [66, 204 + (d[1] - 204) * 0.16];
    strand(f, [d, [104, 204 + (d[1] - 204) * 0.5], e], { w: 1.8 });
    ell(f, d[0] - 14, d[1] + (204 - d[1]) * 0.12, 13, 4.6, { fill: MID, w: 1.2, rot: ((d[1] - 204) / -44) * -10 });
  }
  // Areola: the darker skin round the nipple.
  for (const s of [-1, 1]) strand(f, s < 0 ? [[122, 156], [105, 171], [91, 187]] : [[91, 221], [100, 238], [112, 262]], { w: 5, edge: DARK });
  lab(f, R, 300, 60, "Fat", [270, 82]);
  lab(f, R, 300, 116, "Mammary lobe", [250, 124]);
  lab(f, R, 300, 164, "Alveolus", [266.5, 179.2]);
  lab(f, R, 300, 208, "Mammary\ntubule", [236, 192], { via: [288, 208] });
  lab(f, R, 300, 262, "Mammary\nduct", [196, 224], { via: [288, 262] });
  lab(f, L, 104, 72, "Ampulla", [138, 188]);
  lab(f, L, 84, 112, "Lactiferous\nduct", [100, 197]);
  lab(f, L, 52, 204, "Nipple", [68, 204]);
  lab(f, L, 72, 280, "Areola", [104, 246]);
  return f;
};

const passage: Draw = (m) => {
  const f = m(436);
  const zona = (x: number, y: number) => {
    f.circle(pt(x, y), 30, { fill: LIGHT, stroke: BLACK, width: 1.4 });
  };
  const cell = (x: number, y: number, r: number, k = 0.24) => {
    f.circle(pt(x, y), r, { fill: SHADE, stroke: BLACK, width: 1.3 });
    f.circle(pt(x, y), r * k, { fill: DARK });
  };
  const row = [44, 126, 208, 290, 372];
  row.forEach((x) => zona(x, 70));
  cell(row[0], 70, 25);
  for (const s of [-1, 1]) cell(row[1] + s * 12.5, 70, 12.5);
  for (const [a, b] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) cell(row[2] + a, 70 + b, 11);
  for (const [a, b] of [[0, -18], [17, -6], [11, 14], [-11, 14], [-17, -6], [-5, 1], [6, 3], [0, -6]]) cell(row[3] + a, 70 + b, 9.4);
  for (const [r, k] of [[21, 9], [10, 5], [0, 1]] as const) for (let i = 0; i < k; i++) {
    const p = polar(pt(row[4], 70), r, (360 * i) / k + 10);
    cell(p.x, p.y, 7, 0.3);
  }
  for (let i = 0; i < 4; i++) flow(f, [row[i] + 32, 70], [row[i + 1] - 32, 70]);
  ["Zygote", "2-celled", "4-celled", "8-celled", "Morula"].forEach((s, i) => words(f, row[i], 118, s, { a: "middle" }));
  f.polyline([pt(14, 38), pt(14, 30), pt(402, 30), pt(402, 38)], { colour: BLACK, width: 1.1 });
  words(f, 208, 22, "Cleavage in the oviduct", { a: "middle", bold: true });
  for (const t of [[140, 78], [194, 85]] as XY[]) f.line(pt(165, 133), pt(...t), { colour: GREY, width: LEADER }).circle(pt(...t), 1.7, { fill: BLACK });
  words(f, 165, 146, "Blastomeres", { a: "middle" });
  // Blastocyst.
  sweep(f, [[372, 126], [352, 164], [286, 176], [216, 190]]);
  blastocystAt(f, 142, 236, 66, 18, 6);
  words(f, 142, 322, "Blastocyst", { a: "middle", bold: true });
  lab(f, R, 224, 212, "Trophoblast", xy(polar(pt(142, 236), 60.4, 8)));
  lab(f, R, 224, 246, "Inner cell mass", [164, 212]);
  // Implantation: trophoblast attached to, and sinking into, the endometrium.
  flow(f, [142, 330], [142, 350]);
  blob(f, [[4, 372], [60, 376], [112, 372], [122, 398], [142, 412], [162, 398], [172, 372], [230, 376], [276, 372], [290, 400], [286, 480], [0, 480]], { fill: MID, w: 1.5 });
  blastocystAt(f, 142, 382, 27, 12, 4, -1);
  lab(f, R, 306, 366, "Implantation of\nthe blastocyst", [160, 374]);
  lab(f, R, 306, 410, "Endometrium", [250, 408]);
  return f;
};

const oogenesis: Draw = (m) => {
  const f = m(420);
  const X = 206;
  const node = (x: number, y: number, r: number, fill: string) => f.circle(pt(x, y), r, { fill, stroke: BLACK, width: 1.5 }).circle(pt(x, y), r * 0.3, { fill: DARK });
  // Bands of the stages of life.
  const band = (y0: number, y1: number, s: string) => {
    bracket(f, 104, y0, y1, 1);
    words(f, 96, (y0 + y1) / 2 - (s.split("\n").length - 1) * 7.5 + 4, s, { a: "end" });
  };
  band(14, 178, "Foetal life");
  band(200, 296, "Puberty\n(tertiary\nfollicle)");
  band(318, 408, "Fertilisation");
  node(X, 30, 13, WHITE);
  words(f, X + 24, 35, "Oogonium", {});
  for (const x of [-42, -14, 14, 42]) {
    flow(f, [X + x * 0.22, 44], [X + x * 0.92, 78]);
    node(X + x, 90, 10, WHITE);
  }
  words(f, X + 60, 64, "mitosis", { size: 12 });
  words(f, X + 60, 95, "Oogonia");
  flow(f, [X + 14, 101], [X + 2, 137]);
  node(X, 154, 16, SHADE);
  words(f, X + 26, 151, "Primary oocyte\n(arrested in prophase I)");
  flow(f, [X, 171], [X, 246]);
  words(f, X + 26, 214, "Meiosis I completed", { size: 12 });
  node(X, 264, 16, MID);
  words(f, X + 26, 269, "Secondary oocyte");
  flow(f, [X, 196], [X - 45, 238]);
  node(X - 52, 244, 6.5, MID);
  words(f, X - 52, 268, "First\npolar\nbody", { a: "middle", size: 12 });
  flow(f, [X, 281], [X, 362]);
  words(f, X + 26, 332, "Meiosis II completed", { size: 12 });
  node(X, 380, 16, "#97a1ae");
  words(f, X + 26, 385, "Ovum");
  flow(f, [X, 312], [X - 45, 354]);
  node(X - 52, 360, 6.5, "#97a1ae");
  words(f, X - 52, 384, "Second\npolar body", { a: "middle", size: 12 });
  return f;
};

export const HUMAN: Record<string, Draw> = {
  "foetus-uterus": foetus,
  "ovary-section": ovary,
  sperm,
  "seminiferous-tubule": tubule,
  "graafian-follicle": graafian(false),
  "graafian-follicle-layers": graafian(true),
  "male-hormones": maleHormones,
  blastocyst,
  "male-system": male,
  "female-system": female(false),
  "female-system-functions": female(true),
  "mammary-gland": mammary,
  "zygote-to-implantation": passage,
  oogenesis,
};
