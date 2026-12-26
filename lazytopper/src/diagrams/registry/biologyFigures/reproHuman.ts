/** BIO-SOLUTION-FIGURES-2 - helpful drawings for Human Reproduction: gamete formation, fertilisation, menstrual cycle, parturition. Generator code. */
import { BLACK, DARK, GREY, LIGHT, MID, SHADE, WHITE, add, blob, box, cap, ell, flow, lab, nuc, polar, pt, rect, strand, tube, words, type Draw, type XY } from "./bio";
import { spermAt } from "./repro";

const L = "l" as const;
const R = "r" as const;

const spermatogenesis: Draw = (m) => {
  const f = m(438);
  const X = 126;
  const cell = (x: number, y: number, r: number, fill: string) => {
    f.circle(pt(x, y), r, { fill, stroke: BLACK, width: 1.5 });
    f.circle(pt(x, y), r * 0.36, { fill: DARK });
  };
  const right = (y: number, s: string) => words(f, 240, y, s);
  cell(X, 30, 17, WHITE);
  right(35, "Spermatogonium (2n, 46)");
  flow(f, [X, 48], [X, 82]);
  words(f, X + 12, 68, "Mitosis and differentiation", { size: 12 });
  cell(X, 104, 21, SHADE);
  right(108, "Primary spermatocyte\n(2n, 46)");
  for (const s of [-1, 1]) {
    flow(f, [X + s * 8, 126], [X + s * 46, 164]);
    cell(X + s * 54, 180, 17, WHITE);
  }
  words(f, X + 44, 146, "First meiotic division", { size: 12 });
  right(178, "Secondary spermatocytes\n(n, 23)");
  const four = [-84, -28, 28, 84];
  four.forEach((d, i) => {
    const from = X + (i < 2 ? -54 : 54);
    flow(f, [from + (i % 2 ? 6 : -6), 198], [X + d, 238]);
    cell(X + d, 252, 13, SHADE);
    flow(f, [X + d, 268], [X + d, 318]);
    spermAt(f, X + d, 330, 270, 1.15);
  });
  words(f, 240, 222, "Second meiotic division", { size: 12 });
  right(250, "Spermatids (n, 23)");
  words(f, 240, 298, "Spermiogenesis", { size: 13, bold: true });
  right(344, "Spermatozoa (sperms)\n(n, 23)");
  words(f, 210, 398, "Spermiation: the sperms are released from\nthe seminiferous tubules", { a: "middle", size: 12.5 });
  return f;
};

const testisDucts: Draw = (m) => {
  const f = m(400);
  // Testis with its lobules, each holding coiled tubules that run to the rete testis at the back (right).
  const c = pt(134, 246);
  ell(f, c.x, c.y, 88, 118, { fill: LIGHT, w: 1.9 });
  const hub = (y: number): XY => [196, 246 + (y - 246) * 0.42];
  const rows = [152, 186, 220, 254, 288, 322, 346];
  for (const y of [168, 203, 237, 271, 305]) f.l(pt(134 - 86 * Math.sqrt(Math.max(0, 1 - ((y - 246) / 116) ** 2)) + 3, y), pt(...hub(y)), { w: 1, colour: GREY });
  for (const y of rows.slice(0, 6)) {
    const half = 74 * Math.sqrt(1 - ((y - 246) / 122) ** 2);
    const x0 = 134 - half + 8;
    const pts: XY[] = [];
    const k = Math.max(4, Math.round((half + 20) / 11));
    for (let i = 0; i <= k; i++) pts.push([x0 + i * 11, y + (i % 2 ? 8 : -8)]);
    pts.push(hub(y));
    strand(f, pts, { w: 1.5 });
  }
  // Rete testis: a small network, then the vasa efferentia to the head of the epididymis.
  blob(f, [[190, 196], [204, 200], [208, 246], [204, 292], [190, 296], [194, 246]], { fill: MID, w: 1.4 });
  for (const [a, b, d] of [[204, 206, 0], [207, 222, 10], [207, 238, 20]] as const) strand(f, [[a, b], [216 + d / 2, b - 26], [214 + d, 150 + d / 3], [212 + d, 132 + d / 4]], { w: 2 });
  // Epididymis down the back of the testis; vas deferens up from its tail to the ejaculatory duct and urethra.
  blob(f, [[196, 118], [226, 112], [246, 130], [254, 190], [254, 260], [244, 326], [218, 360], [196, 366], [214, 338], [230, 300], [236, 240], [234, 180], [226, 146], [204, 138]], { fill: SHADE, w: 1.6 });
  tube(f, [[202, 362], [236, 374], [268, 340], [276, 260], [276, 150], [272, 60], [250, 34], [214, 40]], 7, WHITE, 1.4);
  cap(f, 58, 60, "Seminiferous\ntubules", [108, 158]);
  cap(f, 30, 130, "Lobule", [72, 212]);
  cap(f, 160, 88, "Rete testis", [200, 212]);
  lab(f, R, 300, 136, "Vasa\nefferentia", [222, 150]);
  lab(f, R, 300, 210, "Epididymis", [246, 220]);
  lab(f, R, 300, 270, "Vas deferens", [276, 262]);
  lab(f, R, 300, 52, "To ejaculatory\nduct, urethra", [240, 35]);
  cap(f, 48, 386, "Testis", [92, 336], { under: true });
  return f;
};

const ovumSperms: Draw = (m) => {
  const f = m(330);
  const c = pt(150, 164);
  // Corona radiata: loose cells round the zona.
  for (const [r, k, s] of [[108, 24, 12.5], [88, 20, 11]] as const)
    for (let i = 0; i < k; i++) {
      const p = polar(c, r, (360 * (i + (r > 100 ? 0 : 0.5))) / k + 4);
      f.circle(p, s, { fill: LIGHT, stroke: BLACK, width: 1.1 });
      f.circle(p, 3, { fill: DARK });
    }
  f.circle(c, 75, { fill: MID, stroke: BLACK, width: 1.7 });
  f.circle(c, 62, { fill: WHITE, stroke: BLACK, width: 1.2 });
  f.circle(c, 55, { fill: SHADE, stroke: BLACK, width: 1.6 });
  nuc(f, 138, 176, 12, true);
  // One sperm through the zona; two kept out.
  f.shape([polar(c, 60, 58), polar(c, 126, 54), polar(c, 126, 66), polar(c, 60, 66)], WHITE);
  const inP = polar(c, 58, 62);
  spermAt(f, inP.x, inP.y, 62, 1.5);
  for (const a of [150, 214]) {
    const p = polar(c, 128, a);
    spermAt(f, p.x + (a === 150 ? 4 : 2), p.y, a, 1.05);
  }
  lab(f, R, 288, 44, "One sperm enters\nthe ovum", [polar(c, 72, 61).x, polar(c, 72, 61).y]);
  lab(f, R, 288, 96, "Cells of the\ncorona radiata", [polar(c, 108, 23).x, polar(c, 108, 23).y]);
  lab(f, R, 288, 140, "Zona pellucida", [polar(c, 68.5, 10).x, polar(c, 68.5, 10).y]);
  lab(f, R, 288, 174, "Perivitelline\nspace", [polar(c, 58.5, -8).x, polar(c, 58.5, -8).y]);
  lab(f, R, 288, 216, "Plasma\nmembrane", [polar(c, 55, -30).x, polar(c, 55, -30).y]);
  lab(f, R, 288, 258, "Nucleus", [146, 184]);
  words(f, 210, 302, "Changes in the zona pellucida block\nthe entry of additional sperms", { a: "middle", size: 12.5 });
  return f;
};

const bell = (x: number, mu: number, sd: number) => Math.exp(-((x - mu) ** 2) / (2 * sd * sd));
/** Levels over the cycle (0 to 1), day 1 to 28; schematic, with every peak at the day the text gives. */
export const CYCLE = {
  lh: (d: number) => 0.1 + 0.12 * bell(d, 13, 5) + 0.72 * bell(d, 14, 0.9),
  fsh: (d: number) => 0.22 + 0.12 * bell(d, 8, 4) + 0.36 * bell(d, 14, 0.9) - 0.06 * bell(d, 22, 4),
  estrogen: (d: number) => 0.12 + 0.76 * bell(d, 13, 2.4) + 0.4 * bell(d, 21.5, 3),
  progesterone: (d: number) => 0.07 + 0.8 * bell(d, 21.5, 3.1),
  /** Thickness of the endometrium. */
  lining: (d: number) => (d < 5 ? 0.62 - 0.46 * Math.min(1, (d - 1) / 3.6) : d < 24 ? 0.16 + 0.78 * (1 - Math.exp(-(d - 5) / 8)) / (1 - Math.exp(-19 / 8)) : 0.94 - 0.3 * ((d - 24) / 5) ** 2),
};
const menstrual: Draw = (m) => {
  const f = m(500);
  const [x0, x1] = [92, 408];
  const X = (d: number) => x0 + ((d - 1) / 28) * (x1 - x0);
  const panel = (y: number, h: number, name: string) => {
    f.l(pt(x0, y), pt(x0, y + h), { w: 1.2 });
    f.l(pt(x0, y + h), pt(x1, y + h), { w: 1.2 });
    words(f, 84, y + h / 2 - (name.split("\n").length - 1) * 7 + 4, name, { a: "end", size: 12 });
  };
  const curve = (y: number, h: number, fn: (d: number) => number, dash: boolean) =>
    f.curve(Array.from({ length: 113 }, (_, i) => 1 + i / 4).map((d) => pt(X(d), y + h - fn(d) * h)), { w: 2, dash });
  f.l(pt(X(14), 12), pt(X(14), 436), { w: 1, dash: true, colour: GREY });
  words(f, X(14) + 5, 18, "Ovulation (about day 14)", { size: 12 });
  panel(28, 82, "Pituitary\nhormones");
  curve(28, 82, CYCLE.lh, false);
  curve(28, 82, CYCLE.fsh, true);
  words(f, X(15.6), 50, "LH surge", { size: 12.5, bold: true });
  words(f, X(5.2), 74, "FSH", { size: 12.5 });
  // Ovary: growing follicles, ovulation, corpus luteum.
  panel(124, 62, "Ovary");
  const follicle = (d: number, r: number, antrum: boolean) => {
    f.circle(pt(X(d), 156), r, { fill: SHADE, stroke: BLACK, width: 1.3 });
    if (antrum) f.circle(add(pt(X(d), 156), pt(r * 0.22, 0)), r * 0.6, { fill: WHITE, stroke: BLACK, width: 1 });
    f.circle(pt(X(d) - (antrum ? r * 0.55 : 0), 156), 2.6, { fill: DARK });
  };
  follicle(2.6, 5, false);
  follicle(5, 8, false);
  follicle(7.8, 11, true);
  follicle(11.4, 16, true);
  f.circle(pt(X(15), 142), 4.5, { fill: WHITE, stroke: BLACK, width: 1.3 });
  f.circle(pt(X(15), 142), 1.6, { fill: BLACK });
  for (const [d, r] of [[18.6, 13], [22.6, 14], [26.6, 7]] as const) blob(f, [0, 60, 120, 180, 240, 300].map((a) => [X(d) + r * Math.cos((a * Math.PI) / 180), 150 + r * Math.sin((a * Math.PI) / 180) * 0.9] as XY), { fill: MID, w: 1.3 });
  words(f, X(2), 183, "Growing follicles", { size: 12 });
  words(f, X(17.2), 181, "Corpus luteum", { size: 12 });
  panel(200, 88, "Ovarian\nhormones");
  curve(200, 88, CYCLE.estrogen, false);
  curve(200, 88, CYCLE.progesterone, true);
  words(f, X(3), 226, "Estrogen", { size: 12.5 });
  words(f, X(20.2), 208, "Progesterone", { size: 12.5 });
  panel(304, 82, "Uterus\n(endo-\nmetrium)");
  const top = Array.from({ length: 113 }, (_, i) => 1 + i / 4).map((d) => pt(X(d), 386 - CYCLE.lining(d) * 74));
  f.polygon([pt(X(1), 386), ...top, pt(X(29), 386)], MID, 1, BLACK);
  words(f, X(7.4), 330, "regenerates", { a: "middle", size: 12 });
  words(f, X(21), 362, "thick, secretory", { a: "middle", size: 12 });
  // Phases, with only the days that all books agree on.
  for (const [a, b, s, fill] of [[1, 5.4, "Menstrual", WHITE], [5.4, 13, "Follicular", LIGHT], [13, 15, "", MID], [15, 29, "Luteal", SHADE]] as const) {
    rect(f, X(a), 402, X(b) - X(a), 32, fill, 1.2);
    if (s && s !== "Menstrual") words(f, (X(a) + X(b)) / 2, 415, s === "Luteal" ? "Luteal\n(secretory)" : "Follicular\n(proliferative)", { a: "middle", size: 11.5 });
  }
  words(f, 84, 422, "Phases", { a: "end", size: 12 });
  cap(f, X(3) - 8, 462, "Menstrual phase", [X(3), 420], { under: true, size: 12 });
  cap(f, X(14), 462, "Ovulatory phase", [X(14), 424], { under: true, size: 12 });
  words(f, 210, 490, "Day 1 is the first day of bleeding; a cycle is about 28 days", { a: "middle", size: 12 });
  return f;
};

const parturition: Draw = (m) => {
  const f = m(340);
  const X = 146;
  const W = 276;
  let y = 8;
  const mids: number[] = [];
  const items = ["Signals from the fully developed\nfoetus and the placenta", "Mild uterine contractions:\nthe foetal ejection reflex", "Oxytocin released from the\nmaternal pituitary", "Stronger contractions of\nthe uterine muscles"];
  items.forEach((s, i) => {
    if (i) {
      flow(f, [X, y], [X, y + 25]);
      y += 26;
    }
    const h = box(f, X, y, W, s, { fill: i > 1 ? SHADE : LIGHT });
    mids.push(y + h / 2);
    y += h;
  });
  // The loop: contractions bring more oxytocin.
  f.polyline([pt(X + W / 2, mids[3]), pt(330, mids[3]), pt(330, mids[2]), pt(X + W / 2 + 6, mids[2])], { colour: BLACK, width: 1.6 });
  f.arrowHead(pt(360, mids[2]), pt(X + W / 2 + 1, mids[2]), BLACK, 8);
  words(f, 338, (mids[2] + mids[3]) / 2 - 10, "stimulate\nstill more\noxytocin", { size: 12.5 });
  flow(f, [X, y], [X, y + 29]);
  words(f, X + 10, y + 19, "stronger and stronger contractions", { size: 12 });
  y += 30;
  box(f, X, y, W, "The baby is expelled through the birth canal\n(parturition)", { fill: MID, bold: false });
  return f;
};

export const REPRO_HUMAN: Record<string, Draw> = {
  spermatogenesis,
  "testis-ducts": testisDucts,
  "ovum-and-sperms": ovumSperms,
  "menstrual-cycle": menstrual,
  parturition,
};
