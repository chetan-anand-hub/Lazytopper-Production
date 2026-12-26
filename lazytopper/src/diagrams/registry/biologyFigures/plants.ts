/** BIO-SOLUTION-FIGURES-1 - Sexual Reproduction in Flowering Plants: ovule, embryo sac, anther, pollen, embryo, grain. Generator code. */
import { BLACK, DARK, GREY, LIGHT, MID, SHADE, WHITE, blob, ell, lab, nuc, polar, pt, ring, strand, tube, words, type Draw, type Fig, type XY } from "./bio";

const L = "l" as const;
const R = "r" as const;
/** The exine: dark enough to read as the thick wall, light enough for a leader to show on it. */
const STONE = "#97a1ae";

/** The sac outline: chalazal end at the top, micropylar end at the bottom. */
export const sac = (f: Fig, x: number, y: number, rx: number, ry: number) => blob(f, [[x, y - ry], [x + rx * 0.62, y - ry * 0.82], [x + rx, y - ry * 0.2], [x + rx * 0.88, y + ry * 0.45], [x + rx * 0.5, y + ry * 0.87], [x, y + ry], [x - rx * 0.5, y + ry * 0.87], [x - rx * 0.88, y + ry * 0.45], [x - rx, y - ry * 0.2], [x - rx * 0.62, y - ry * 0.82]], { fill: LIGHT, w: 2 });

const embryoSac: Draw = (m) => {
  const f = m(372);
  sac(f, 185, 186, 88, 150);
  // Three antipodal cells at the chalazal end.
  ell(f, 151, 73, 18, 20, { rot: 28 });
  ell(f, 219, 73, 18, 20, { rot: -28 });
  ell(f, 185, 66, 19, 24);
  nuc(f, 151, 74);
  nuc(f, 185, 66);
  nuc(f, 219, 74);
  // Two polar nuclei in the central cell.
  nuc(f, 174, 172, 10, true);
  nuc(f, 196, 172, 10, true);
  // Egg apparatus: the egg, and in front of it two synergids with the filiform apparatus at their micropylar tips.
  blob(f, [[185, 217], [208, 234], [206, 268], [185, 284], [164, 268], [162, 234]], { fill: SHADE });
  nuc(f, 185, 236, 7, true);
  for (const s of [-1, 1]) {
    const x = (k: number) => 185 + s * k;
    blob(f, [[x(1), 254], [x(24), 250], [x(42), 268], [x(38), 296], [x(20), 322], [x(3), 330]], { fill: WHITE });
    nuc(f, x(22), 274, 5.5);
    for (const [a, b] of [[5, 305], [11, 301], [17, 303], [23, 305]] as const) strand(f, [[x(8 + a * 0.35), 323], [x(5 + a * 0.75), 314], [x(a), b]], { w: 2.2, edge: DARK });
  }
  words(f, 185, 20, "Chalazal end", { a: "middle", bold: true });
  words(f, 185, 360, "Micropylar end", { a: "middle", bold: true });
  lab(f, R, 304, 50, "Antipodals", [[158, 64], [192, 56], [226, 64]]);
  lab(f, R, 304, 130, "Central cell", [240, 138]);
  lab(f, R, 304, 172, "Polar nuclei", [[179, 164], [203, 172]]);
  lab(f, R, 304, 222, "Egg", [199, 230]);
  lab(f, R, 304, 268, "Synergids", [[168, 290], [219, 282]]);
  lab(f, R, 304, 318, "Filiform\napparatus", [198, 312]);
  // Bracket: egg apparatus.
  f.polyline([pt(94, 220), pt(86, 220), pt(86, 332), pt(94, 332)], { colour: BLACK, width: 1.1 });
  words(f, 80, 272, "Egg\napparatus", { a: "end" });
  return f;
};

const fertilisedSac: Draw = (m) => {
  const f = m(372);
  sac(f, 185, 186, 88, 150);
  // Shrunken antipodals and synergids: broken outlines, no clear nuclei.
  for (const [x, y, r] of [[155, 72, 24], [185, 62, 0], [215, 72, -24]] as const) {
    blob(f, [[x - 11, y - 9], [x + 2, y - 14], [x + 12, y - 4], [x + 6, y + 5], [x + 9, y + 14], [x - 6, y + 11], [x - 12 + r * 0.05, y + 2]], { fill: MID, dash: true, w: 1.2 });
  }
  nuc(f, 185, 168, 15, true);
  blob(f, [[185, 222], [214, 240], [212, 276], [185, 294], [158, 276], [156, 240]], { fill: SHADE });
  nuc(f, 185, 250, 9, true);
  for (const s of [-1, 1]) {
    const x = (k: number) => 185 + s * k;
    blob(f, [[x(8), 296], [x(22), 287], [x(34), 288], [x(28), 303], [x(32), 311], [x(14), 325], [x(6), 312]], { fill: MID, dash: true, w: 1.2 });
  }
  words(f, 185, 20, "Chalazal end", { a: "middle", bold: true });
  words(f, 185, 360, "Micropylar end", { a: "middle", bold: true });
  lab(f, R, 296, 62, "Degenerating\nantipodals", [[162, 66], [190, 56], [222, 70]]);
  lab(f, R, 296, 122, "Primary\nendosperm cell", [238, 130]);
  lab(f, R, 296, 176, "Primary\nendosperm\nnucleus (3n)", [195, 168]);
  lab(f, R, 296, 244, "Zygote (2n)", [204, 256]);
  lab(f, R, 296, 304, "Degenerating\nsynergids", [[166, 306], [208, 300]]);
  return f;
};

/** Pollen grain wall: a thick exine broken at three germ pores, and the thin continuous intine inside it. */
function wall(f: Fig, x: number, y: number): void {
  f.circle(pt(x, y), 93, { fill: LIGHT, stroke: BLACK, width: 3.4 });
  f.circle(pt(x, y), 93, { stroke: WHITE, width: 1 });
  for (const a of [52, 172, 292]) {
    const p = polar(pt(x, y), 101.5, a);
    const q = polar(pt(x, y), 101.5, a + 100);
    f.path(`M ${p.x.toFixed(2)} ${p.y.toFixed(2)} A 101.5 101.5 0 0 0 ${q.x.toFixed(2)} ${q.y.toFixed(2)}`, { colour: STONE, width: 13 });
    for (let k = 6; k < 100; k += 8.8) f.circle(polar(pt(x, y), 108.5, a + k), 2.6, { fill: STONE });
  }
}
const vegNucleus = (f: Fig, x: number, y: number) => {
  blob(f, [[x - 22, y - 6], [x - 8, y - 20], [x + 10, y - 13], [x + 24, y - 16], [x + 20, y + 6], [x + 6, y + 14], [x - 12, y + 11]], { fill: MID });
  nuc(f, x, y - 3, 3);
};
const pollen = (cells: 2 | 3): Draw => (m) => {
  const f = m(262);
  const [x, y] = [150, 131];
  wall(f, x, y);
  vegNucleus(f, x - 12, y - 36);
  if (cells === 2) {
    for (const [a, b, r] of [[196, 104, 9], [92, 128, 8], [206, 146, 7]] as const) ell(f, a, b, r, r * 0.8, { w: 1, fill: WHITE });
    blob(f, [[96, 178], [124, 163], [156, 160], [190, 172], [204, 180], [184, 191], [150, 196], [118, 190]], { fill: WHITE });
    nuc(f, 150, 178, 9);
    lab(f, R, 282, 172, "Generative cell", [184, 180]);
    lab(f, R, 282, 218, "Nucleus of the\ngenerative cell", [154, 181]);
  } else {
    for (const [cx, cy, r] of [[122, 166, 28], [184, 166, -28]] as const) {
      const c = ring(cx, cy, 30, 11, 12, r);
      blob(f, c, { fill: WHITE });
      nuc(f, cx, cy, 6.5);
    }
    lab(f, R, 282, 184, "Male gametes", [[128, 175], [196, 166]]);
  }
  lab(f, R, 282, 30, "Germ pore", [225, 62.5]);
  lab(f, R, 282, 66, "Exine", [244, 92]);
  lab(f, R, 282, 100, "Intine", [242, 116]);
  lab(f, R, 282, 138, cells === 2 ? "Vegetative cell" : "Vegetative cell\n(with its nucleus)", cells === 2 ? [212, 126] : [[212, 126], [152, 92]]);
  return f;
};

const pistil: Draw = (m) => {
  const f = m(420);
  // Stigma, style and ovary in one outline.
  blob(f, [[112, 46], [128, 34], [150, 42], [170, 38], [190, 42], [212, 34], [228, 46], [212, 64], [190, 82], [187, 120], [189, 158], [240, 186], [272, 258], [246, 332], [200, 366], [192, 400], [148, 400], [140, 366], [94, 332], [68, 258], [100, 186], [151, 158], [153, 120], [150, 82], [128, 64]], { fill: SHADE, w: 1.8 });
  // The cavity of the ovary.
  blob(f, [[170, 176], [226, 200], [250, 258], [228, 322], [170, 348], [112, 322], [90, 258], [114, 200]], { fill: WHITE });
  // Ovule: funicle, integuments, nucellus, embryo sac. The micropyle faces down, beside the funicle.
  tube(f, [[134, 346], [124, 322], [128, 300]], 13, MID);
  blob(f, [[170, 194], [208, 214], [220, 258], [206, 302], [180, 320], [158, 320], [132, 302], [120, 258], [132, 214]], { fill: MID });
  blob(f, [[170, 206], [198, 224], [207, 258], [196, 294], [172, 306], [144, 294], [133, 258], [142, 224]], { fill: LIGHT, w: 1.2 });
  blob(f, [[170, 216], [189, 232], [193, 262], [184, 288], [171, 297], [156, 288], [147, 262], [151, 232]], { fill: WHITE, w: 1.4 });
  for (const [a, b] of [[162, 229], [170, 226], [178, 229]] as const) nuc(f, a, b, 3.4);
  nuc(f, 165, 252, 4.2);
  nuc(f, 175, 252, 4.2);
  ell(f, 160, 277, 8, 11, { w: 1.1, fill: SHADE });
  nuc(f, 160, 275, 3);
  ell(f, 177, 281, 8, 12, { w: 1.1 });
  nuc(f, 178, 276, 2.6);
  // Pollen grains on the stigma; one tube runs down the style, round the ovule and in at the micropyle.
  for (const [a, b] of [[134, 27], [152, 34], [190, 34], [208, 27]] as const) f.circle(pt(a, b), 6.5, { fill: MID, stroke: BLACK, width: 1.3 });
  strand(f, [[134, 33], [144, 58], [160, 78], [163, 104]], { w: 2.6, edge: DARK });
  tube(f, [[172, 32], [174, 70], [172, 110], [172, 150], [184, 184], [216, 204], [234, 250], [228, 298], [202, 328], [180, 326], [174, 308], [176, 291]], 4, DARK, 0.6);
  f.circle(pt(172, 28), 7.5, { fill: MID, stroke: BLACK, width: 1.4 });
  f.t(12, 20, "Pollen grains").line(pt(100, 16), pt(128, 24), { colour: GREY, width: 0.9 });
  lab(f, R, 284, 52, "Stigma", [216, 48]);
  lab(f, R, 284, 96, "Pollen tube", [173.5, 100]);
  lab(f, R, 284, 134, "Style", [181, 134]);
  lab(f, R, 300, 196, "Ovary", [256, 212]);
  lab(f, R, 300, 236, "Ovule", [212, 236]);
  lab(f, R, 300, 276, "Synergid", [179, 283]);
  lab(f, R, 300, 324, "Micropyle", [176, 314]);
  lab(f, L, 62, 226, "Embryo\nsac", [153, 240]);
  lab(f, L, 62, 320, "Funicle", [124, 326]);
  return f;
};

/** A cellular ball: outline plus cell walls and nuclei on a grid cut to the ellipse. */
function tissue(f: Fig, x: number, y: number, rx: number, ry: number, s = 11): void {
  for (let gy = -Math.ceil(ry / s); gy <= Math.ceil(ry / s); gy++)
    for (let gx = -Math.ceil(rx / s); gx <= Math.ceil(rx / s); gx++) {
      const cx = gx * s + (gy % 2 ? s / 2 : 0);
      const cy = gy * s;
      if ((cx / (rx - 4)) ** 2 + (cy / (ry - 4)) ** 2 < 1) f.circle(pt(x + cx, y + cy), 1.3, { fill: DARK });
    }
}
const embryo: Draw = (m) => {
  const f = m(420);
  // Zygote, two-celled and several-celled proembryo.
  ell(f, 40, 70, 17, 27, { fill: LIGHT });
  nuc(f, 40, 74, 5.5);
  blob(f, [[116, 42], [131, 54], [132, 74], [128, 94], [116, 102], [104, 94], [100, 74], [101, 54]], { fill: LIGHT });
  f.l(pt(100.5, 76), pt(131.5, 76), { w: 1.3 });
  nuc(f, 116, 62, 5);
  nuc(f, 116, 88, 4.5);
  const chain = (x: number, y: number, k: number, w: number, h: number) => {
    for (let i = 0; i < k; i++) {
      ell(f, x, y + h / 2 + i * h, w, h / 2 + 0.6, { fill: LIGHT, w: 1.2 });
      nuc(f, x, y + h / 2 + i * h, 2.4);
    }
  };
  ell(f, 196, 44, 13, 17, { fill: LIGHT });
  nuc(f, 196, 44, 4);
  chain(196, 60, 3, 8, 14);
  ell(f, 196, 112, 13, 11, { fill: LIGHT });
  f.l(pt(196, 101), pt(196, 123), { w: 1.1 });
  nuc(f, 190, 112, 2.4);
  nuc(f, 202, 112, 2.4);
  // Globular embryo on its suspensor.
  ell(f, 300, 34, 13, 17, { fill: LIGHT });
  nuc(f, 300, 34, 4);
  chain(300, 50, 4, 7.5, 13);
  ell(f, 300, 129, 30, 28, { fill: LIGHT });
  tissue(f, 300, 129, 30, 28);
  for (const [x, y, s] of [[40, 176, "Zygote"], [118, 176, "Proembryo\n(two-celled)"], [206, 176, "Proembryo\n(several cells)"], [303, 176, "Globular\nembryo"]] as const) words(f, x, y, s, { a: "middle", size: 12.5 });
  lab(f, R, 344, 74, "Suspensor", [303, 74]);
  // Heart-shaped embryo.
  ell(f, 78, 222, 10, 13, { fill: LIGHT });
  nuc(f, 78, 222, 3);
  chain(78, 234, 3, 6.5, 11);
  blob(f, [[78, 266], [96, 276], [108, 300], [112, 326], [102, 344], [90, 334], [78, 314], [66, 334], [54, 344], [44, 326], [48, 300], [60, 276]], { fill: LIGHT });
  for (const [x, y] of [[78, 278], [68, 290], [80, 292], [92, 290], [60, 306], [72, 304], [85, 304], [97, 306], [56, 320], [99, 320], [56, 333], [101, 333]]) f.circle(pt(x, y), 1.3, { fill: DARK });
  words(f, 78, 376, "Heart-shaped\nembryo", { a: "middle", size: 12.5 });
  lab(f, R, 128, 244, "Suspensor", [80, 250]);
  // Mature embryo: radicle towards the suspensor, plumule between the two bent cotyledons.
  chain(236, 204, 3, 5, 8);
  blob(f, [[236, 228], [252, 240], [256, 268], [260, 294], [272, 312], [290, 316], [302, 304], [306, 288], [318, 282], [328, 292], [324, 318], [304, 338], [276, 344], [244, 334], [222, 306], [216, 268], [221, 240]], { fill: LIGHT });
  // Second cotyledon, separated from the first by a cleft that ends at the plumule.
  strand(f, [[322, 303], [306, 322], [284, 329], [262, 322], [250, 308]], { w: 1.3 });
  blob(f, [[250, 308], [240, 300], [238, 290], [246, 293], [252, 288], [256, 299]], { fill: MID, w: 1.1 });
  for (const [x, y] of [[236, 244], [228, 254], [244, 256], [234, 268], [246, 272], [226, 278], [236, 316], [256, 332], [280, 337], [302, 330], [290, 322], [266, 316], [232, 298]]) f.circle(pt(x, y), 1.3, { fill: DARK });
  words(f, 270, 376, "Mature embryo", { a: "middle", size: 12.5 });
  lab(f, R, 336, 232, "Radicle", [240, 242]);
  lab(f, R, 336, 262, "Plumule", [248, 297]);
  lab(f, R, 336, 316, "Cotyledons", [[316, 290], [314, 327]]);
  return f;
};

const RINGS: readonly [number, number, number, string][] = [
  // inner radius, outer radius, cells round the ring, fill
  [118, 138, 34, WHITE], // epidermis
  [96, 118, 26, LIGHT], // endothecium
  [87, 96, 20, WHITE], // middle layers (two)
  [78, 87, 18, WHITE],
  [56, 78, 18, MID], // tapetum
];
const microsporangium: Draw = (m) => {
  const f = m(306);
  const c = pt(146, 152);
  RINGS.forEach(([a, b, k, fill], j) => {
    f.circle(c, b, { fill, stroke: BLACK, width: j ? 1.3 : 1.8 });
    for (let i = 0; i < k; i++) {
      const t = (360 * (i + (j % 2) / 2)) / k;
      f.l(polar(c, a, t), polar(c, b, t), { w: 1 });
      // Tapetal cells are dense and often have two nuclei.
      if (j === 4) for (const s of i % 2 ? [0] : [-4, 4]) f.circle(polar(c, 67, t + 10 + s), 2.2, { fill: BLACK });
    }
  });
  f.circle(c, 56, { fill: WHITE, stroke: BLACK, width: 1.4 });
  // Compact microspore mother cells, each with a large nucleus.
  for (const [r, k, o] of [[0, 1, 0], [21, 6, 0], [42, 12, 15]] as const)
    for (let i = 0; i < k; i++) {
      const p = polar(c, r, o + (360 * i) / k);
      f.circle(p, 10.6, { fill: LIGHT, stroke: BLACK, width: 1.1 });
      f.circle(p, 4, { fill: DARK });
    }
  const at = (r: number, a: number): XY => {
    const p = polar(c, r, a);
    return [p.x, p.y];
  };
  lab(f, R, 296, 40, "Epidermis", at(128, 44));
  lab(f, R, 296, 82, "Endothecium", at(107, 27));
  lab(f, R, 296, 124, "Middle layers", [at(91.5, 13), at(82.5, 8)]);
  lab(f, R, 296, 166, "Tapetum", at(72, -5));
  lab(f, R, 296, 222, "Sporogenous\ntissue\n(microspore\nmother cells)", [at(38, -30), at(24, -52)]);
  return f;
};

const ovule = (cells: boolean): Draw => (m) => {
  const f = m(348);
  // Funicle, joined to the body at the hilum.
  blob(f, [[58, 14], [104, 14], [112, 52], [122, 84], [116, 128], [88, 170], [70, 120], [60, 60]], { fill: SHADE, w: 1.8 });
  f.shape([pt(50, 4), pt(112, 4), pt(112, 17), pt(50, 17)], WHITE);
  f.l(pt(57.5, 17), pt(104.5, 17), { w: 1.2, dash: true });
  blob(f, [[196, 48], [234, 66], [262, 116], [268, 186], [246, 262], [192, 304], [132, 288], [96, 230], [88, 164], [104, 104], [140, 62], [172, 48]], { fill: SHADE, w: 1.8 });
  strand(f, [[108, 88], [98, 116], [91, 146]], { w: 1.3, dash: true });
  // Clefts: outer | inner integument, inner integument | nucellus. They end short of the chalaza, where all three are one tissue.
  const cleft = (pts: XY[]) => tube(f, pts, 2.6, WHITE, 1.1);
  cleft([[178, 62], [146, 78], [122, 118], [112, 176], [124, 240]]);
  cleft([[190, 62], [220, 82], [242, 124], [246, 182], [232, 236]]);
  cleft([[180, 84], [156, 100], [140, 134], [134, 182], [144, 232]]);
  cleft([[188, 84], [208, 102], [222, 138], [225, 184], [216, 228]]);
  // Micropyle: the passage through both integuments down to the nucellus.
  tube(f, [[184, 42], [184, 66], [184, 90]], 8, WHITE, 1.2);
  f.shape([pt(176, 34), pt(192, 34), pt(191, 48), pt(177, 48)], WHITE);
  blob(f, [[183, 108], [204, 124], [210, 164], [204, 210], [182, 236], [160, 210], [154, 164], [161, 124]], { fill: WHITE, w: 1.6 });
  // Embryo sac: egg apparatus at the micropylar end, polar nuclei in the middle, antipodals at the chalazal end.
  ell(f, 174, 127, 8, 11, { w: 1 });
  ell(f, 192, 127, 8, 11, { w: 1 });
  ell(f, 183, 139, 9, 11, { w: 1, fill: SHADE });
  nuc(f, 173, 125, 2.6);
  nuc(f, 193, 125, 2.6);
  nuc(f, 183, 141, 3.4);
  nuc(f, 177, 172, 5, true);
  nuc(f, 189, 172, 5, true);
  for (const [x, y] of [[170, 209], [194, 209], [182, 219]] as const) {
    ell(f, x, y, 8, 8, { w: 1 });
    nuc(f, x, y, 2.8);
  }
  lab(f, R, 292, 40, "Micropyle\n(micropylar pole)", [186, 56]);
  lab(f, R, 292, 84, "Outer integument", [246, 100]);
  if (cells) {
    lab(f, R, 292, 118, "Inner integument", [232, 126]);
    lab(f, R, 292, 172, "Polar nuclei", [[180, 169], [191, 172]]);
    lab(f, R, 292, 216, "Antipodal cells", [[174, 206], [197, 211]]);
    lab(f, R, 292, 252, "Nucellus", [204, 226]);
  } else {
    lab(f, R, 292, 124, "Inner integument", [232, 130]);
    lab(f, R, 292, 164, "Nucellus", [217, 166]);
    lab(f, R, 292, 204, "Embryo sac", [199, 196]);
  }
  lab(f, R, 292, 300, "Chalaza\n(chalazal pole)", [186, 276]);
  lab(f, L, 52, 52, "Funicle", [78, 52]);
  lab(f, L, 52, 116, "Hilum", [101, 108]);
  return f;
};

const maize: Draw = (m) => {
  const f = m(384);
  const G: XY[] = [[168, 18], [226, 34], [262, 88], [264, 160], [244, 232], [212, 296], [180, 352], [158, 352], [126, 300], [92, 236], [70, 160], [74, 88], [110, 34]];
  const c: XY = [168, 170];
  const k = (s: number): XY[] => G.map(([x, y]) => [c[0] + (x - c[0]) * s, c[1] + (y - c[1]) * (s + (1 - s) * 0.35)]);
  // Fused fruit wall and seed coat, then the aleurone layer (one row of cells), then endosperm.
  blob(f, G, { fill: MID, w: 1.9 });
  blob(f, k(0.93), { fill: WHITE, w: 1.2 });
  const a = k(0.93);
  const b = k(0.845);
  for (let i = 0; i < G.length; i++) {
    const [p, q, p2, q2] = [a[i], b[i], a[(i + 1) % G.length], b[(i + 1) % G.length]];
    for (let t = 0; t < 4; t++) f.l(pt(p[0] + ((p2[0] - p[0]) * t) / 4, p[1] + ((p2[1] - p[1]) * t) / 4), pt(q[0] + ((q2[0] - q[0]) * t) / 4, q[1] + ((q2[1] - q[1]) * t) / 4), { w: 0.9 });
  }
  blob(f, b, { fill: LIGHT, w: 1.2 });
  for (let y = 48; y < 200; y += 15) for (let x = 92 + ((y / 15) % 2 | 0) * 9; x < 250; x += 18) if (((x - 168) / 74) ** 2 + ((y - 120) / 92) ** 2 < 1) f.circle(pt(x, y), 1.4, { fill: GREY });
  // Embryo: the shield-like scutellum against the endosperm, and the axis on its outer side.
  blob(f, [[190, 160], [150, 176], [122, 214], [122, 260], [142, 300], [166, 328], [190, 312], [214, 266], [234, 212], [226, 172]], { fill: SHADE, w: 1.7 });
  // Coleoptile sheath with the plumule (young leaves) inside, coleorhiza sheath with the radicle inside.
  blob(f, [[205, 172], [222, 196], [219, 226], [202, 240], [182, 230], [182, 200]], { fill: WHITE, w: 1.5 });
  blob(f, [[202, 184], [211, 204], [208, 226], [194, 232], [189, 214]], { fill: MID, w: 1.2 });
  strand(f, [[202, 184], [200, 206], [200, 230]], { w: 1.1 });
  blob(f, [[196, 234], [206, 250], [198, 284], [178, 316], [160, 306], [160, 276], [176, 246]], { fill: WHITE, w: 1.5 });
  blob(f, [[194, 232], [197, 252], [189, 278], [176, 298], [169, 290], [173, 268], [182, 244]], { fill: MID, w: 1.2 });
  lab(f, R, 292, 44, "Seed coat and\nfruit wall", [246, 58]);
  lab(f, R, 292, 100, "Aleurone layer", [251, 104]);
  lab(f, R, 292, 140, "Endosperm", [200, 128]);
  lab(f, R, 292, 180, "Coleoptile", [216, 192]);
  lab(f, R, 292, 216, "Plumule", [206, 212]);
  lab(f, R, 292, 268, "Radicle", [184, 270]);
  lab(f, R, 292, 308, "Coleorhiza", [186, 296]);
  lab(f, L, 82, 274, "Scutellum", [138, 252]);
  return f;
};

const anther: Draw = (m) => {
  const f = m(312);
  const O: XY[] = [[170, 92], [190, 72], [224, 56], [268, 62], [296, 92], [298, 124], [280, 146], [298, 168], [296, 200], [268, 232], [224, 236], [190, 222], [170, 204], [150, 222], [116, 236], [72, 232], [44, 200], [42, 168], [60, 146], [42, 124], [44, 92], [72, 62], [116, 56], [150, 72]];
  blob(f, O, { fill: SHADE, w: 1.9 });
  const inner = O.map(([x, y]): XY => [170 + (x - 170) * 0.955, 146 + (y - 146) * 0.93]);
  blob(f, inner, { fill: LIGHT, w: 1 });
  // A pollen sac in each of the four corners, packed with pollen grains.
  for (const x of [92, 248])
    for (const y of [104, 188]) {
      ell(f, x, y, 36, 28, { w: 1.6 });
      for (const [a, b] of [[-20, -8], [-6, -15], [9, -13], [22, -5], [-13, 4], [2, -1], [14, 8], [-22, 8], [-3, 14], [25, 6], [9, 19], [-14, 16]] as const) f.circle(pt(x + a, y + b), 4.4, { fill: MID, stroke: BLACK, width: 1.1 });
    }
  // Lines of dehiscence: the groove down each side, between the two sacs of a lobe.
  for (const [a, b] of [[60, 74], [280, 266]] as const) f.l(pt(a, 146), pt(b, 146), { w: 3.2 });
  // Connective with its vascular strand.
  ell(f, 170, 146, 13, 13, { fill: MID });
  // Brackets naming the lobes and, on the right lobe, its two thecae.
  for (const [a, b, s] of [[42, 162, "Anther lobe"], [178, 298, "Anther lobe"]] as const) {
    f.polyline([pt(a, 44), pt(a, 36), pt(b, 36), pt(b, 44)], { colour: BLACK, width: 1.1 });
    words(f, (a + b) / 2, 28, s, { a: "middle" });
  }
  for (const [a, b] of [[66, 138], [154, 230]] as const) {
    f.polyline([pt(306, a), pt(313, a), pt(313, b), pt(306, b)], { colour: BLACK, width: 1.1 });
    words(f, 319, (a + b) / 2 + 4, "Theca");
  }
  lab(f, R, 324, 146, "Line of\ndehiscence", [274, 146]);
  lab(f, "l", 128, 276, "Pollen grains", [[86, 202], [106, 196]]);
  lab(f, R, 226, 276, "Pollen sac (microsporangium)", [247, 205]);
  lab(f, R, 178, 300, "Connective", [170, 168]);
  return f;
};

export const PLANTS: Record<string, Draw> = {
  "embryo-sac": embryoSac,
  "embryo-sac-fertilised": fertilisedSac,
  "pollen-2-celled": pollen(2),
  "pollen-3-celled": pollen(3),
  "pistil-pollen-tube": pistil,
  "dicot-embryo-stages": embryo,
  microsporangium,
  ovule: ovule(false),
  "ovule-embryo-sac": ovule(true),
  "maize-grain": maize,
  "anther-ts": anther,
};
