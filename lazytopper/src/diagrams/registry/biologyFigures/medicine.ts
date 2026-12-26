/** BIO-SOLUTION-FIGURES-2 - helpful drawings for Health, Microbes and the two Biotechnology chapters. Generator code. */
import { BLACK, DARK, GREY, LEADER, LIGHT, MID, SHADE, WHITE, box, ell, flow, lab, pt, rect, strand, words, type Draw, type Fig } from "./bio";

const R = "r" as const;

const immuneResponse: Draw = (m) => {
  const f = m(318);
  const [x0, yb] = [58, 250];
  f.l(pt(x0, yb), pt(x0, 34), { arrow: "end", w: 1.6 });
  f.l(pt(x0, yb), pt(408, yb), { arrow: "end", w: 1.6 });
  words(f, 14, 20, "Antibody concentration in blood", { size: 13 });
  words(f, 404, 306, "Time", { a: "end" });
  strand(f, [[x0, 246], [92, 246], [112, 240], [134, 206], [150, 196], [168, 206], [192, 230], [222, 238]], { w: 2.6 });
  strand(f, [[222, 238], [234, 226], [248, 140], [264, 70], [282, 58], [304, 70], [340, 100], [396, 122]], { w: 2.6 });
  for (const x of [82, 222]) flow(f, [x, 276], [x, 253], 1.6);
  words(f, 82, 290, "First exposure\nto the antigen", { a: "middle", size: 12.5 });
  words(f, 238, 290, "Second exposure\nto the same antigen", { a: "middle", size: 12.5 });
  words(f, 150, 158, "Primary response:\nslow, low", { a: "middle", size: 12.5 });
  words(f, 318, 40, "Secondary\nresponse:", { size: 12.5 });
  words(f, 318, 70, "fast, high", { size: 12.5 });
  words(f, 284, 168, "Memory cells made\nin the first response\nact at once", { size: 12.5 });
  return f;
};

const sewage: Draw = (m) => {
  const f = m(436);
  words(f, 10, 16, "Primary treatment (physical)", { bold: true });
  box(f, 44, 32, 70, "Sewage", { h: 48, fill: MID });
  box(f, 164, 32, 118, "Filtration:\nfloating debris\nremoved", { h: 58, size: 12.5 });
  box(f, 332, 32, 164, "Sedimentation: grit and\nsolids settle as\nprimary sludge", { h: 58, size: 12.5 });
  flow(f, [80, 60], [104, 60]);
  flow(f, [224, 60], [249, 60]);
  f.polyline([pt(332, 90), pt(332, 110), pt(50, 110)], { colour: BLACK, width: 1.4 });
  flow(f, [50, 110], [50, 162]);
  words(f, 200, 105, "Primary effluent", { a: "middle", size: 12.5 });
  words(f, 72, 134, "Secondary treatment (biological)", { bold: true });
  // Aeration tank with flocs and bubbles of air.
  f.polyline([pt(20, 150), pt(20, 252), pt(186, 252), pt(186, 150)], { colour: BLACK, width: 2.4 });
  f.shape([pt(21.4, 168), pt(184.6, 168), pt(184.6, 250.6), pt(21.4, 250.6)], LIGHT);
  for (const [x, y] of [[48, 196], [88, 186], [74, 226], [112, 218], [38, 236], [122, 182]] as const) {
    strand(f, [[x - 12, y + 4], [x - 3, y - 4], [x + 4, y + 4], [x + 13, y - 3]], { w: 1.4 });
    strand(f, [[x - 7, y - 8], [x, y + 1], [x - 2, y + 10]], { w: 1.4 });
    for (const [a, b] of [[-7, 0], [0, -4], [6, 1], [1, 6]] as const) f.circle(pt(x + a, y + b), 2.6, { fill: DARK });
  }
  flow(f, [156, 142], [156, 244], 1.8);
  words(f, 162, 158, "Air", { size: 12.5 });
  for (const [x, y] of [[146, 240], [166, 238], [144, 222], [168, 216], [146, 202], [166, 194]] as const) f.circle(pt(x, y), 2.6, { fill: WHITE, stroke: BLACK, width: 1 });
  words(f, 10, 270, "Aeration tank: flocs (bacteria\nwith fungal filaments) use up\norganic matter, so BOD falls", { size: 12.5 });
  flow(f, [188, 182], [235, 182]);
  // Settling tank.
  f.polygon([pt(237, 150), pt(237, 216), pt(280, 252), pt(312, 252), pt(355, 216), pt(355, 150)], WHITE, 1, WHITE);
  f.shape([pt(237, 168), pt(355, 168), pt(355, 216), pt(312, 252), pt(280, 252), pt(237, 216)], LIGHT);
  f.shape([pt(249, 226), pt(343, 226), pt(312, 252), pt(280, 252)], DARK);
  f.polyline([pt(237, 150), pt(237, 216), pt(280, 252), pt(312, 252), pt(355, 216), pt(355, 150)], { colour: BLACK, width: 2.4 });
  words(f, 296, 200, "Settling tank", { a: "middle", size: 12.5 });
  flow(f, [357, 182], [394, 182]);
  words(f, 364, 200, "Treated\neffluent\nto river", { size: 12.5 });
  words(f, 312, 278, "Activated sludge\n(settled flocs)", { size: 12.5 });
  // Sludge: a small part back, the rest to the digester.
  flow(f, [296, 253], [296, 350]);
  f.polyline([pt(296, 326), pt(8, 326), pt(8, 236)], { colour: BLACK, width: 1.4 });
  flow(f, [8, 236], [19, 236]);
  words(f, 150, 320, "small part returned as inoculum", { a: "middle", size: 12.5 });
  words(f, 304, 344, "major part", { size: 12.5 });
  f.path("M 216 424 V 366 Q 296 336 376 366 V 424 Z", { fill: SHADE, colour: BLACK, width: 2.4 });
  words(f, 296, 386, "Anaerobic sludge\ndigester", { a: "middle", bold: true });
  flow(f, [214, 392], [166, 392]);
  words(f, 158, 388, "Biogas: CH_4,\nH_2S and CO_2", { a: "end" });
  return f;
};

/** One DNA strand from x0 to x1 with its end marks. */
function strandBar(f: Fig, x0: number, x1: number, y: number, fill: string, left: string, right: string): void {
  f.l(pt(x0, y), pt(x1, y), { w: 5, colour: fill });
  words(f, x0 - 5, y + 4.5, left, { a: "end", size: 12 });
  words(f, x1 + 5, y + 4.5, right, { size: 12 });
}

const pcr: Draw = (m) => {
  const f = m(398);
  const [a, b] = [168, 388];
  const step = (y: number, head: string, text: string) => {
    words(f, 8, y, head, { bold: true });
    words(f, 8, y + 16, text, { size: 12.5 });
  };
  words(f, 8, 40, "Double-stranded\nDNA", { bold: true });
  strandBar(f, a, b, 30, BLACK, "5′", "3′");
  strandBar(f, a, b, 46, DARK, "3′", "5′");
  for (let x = a + 10; x < b; x += 14) f.l(pt(x, 33), pt(x, 43), { w: 1 });
  flow(f, [278, 58], [278, 82]);
  words(f, 286, 74, "heat", { size: 12.5 });
  step(104, "1. Denaturation", "The two strands\nseparate");
  strandBar(f, a, b, 98, BLACK, "5′", "3′");
  strandBar(f, a, b, 136, DARK, "3′", "5′");
  flow(f, [278, 146], [278, 170]);
  words(f, 286, 162, "add two primers", { size: 12.5 });
  step(196, "2. Annealing", "Primers bind to the\n3′ ends of the\nstrands");
  strandBar(f, a, b, 188, BLACK, "5′", "3′");
  strandBar(f, a, b, 236, DARK, "3′", "5′");
  f.l(pt(b - 46, 199), pt(b, 199), { w: 5, colour: BLACK });
  f.l(pt(a, 225), pt(a + 46, 225), { w: 5, colour: BLACK });
  words(f, 278, 216, "Primers", { a: "middle", size: 12.5 });
  for (const [from, to] of [[pt(309, 209), pt(b - 40, 200)], [pt(247, 215), pt(a + 40, 224)]] as const) {
    f.line(from, to, { colour: GREY, width: LEADER });
    f.circle(to, 1.7, { fill: BLACK });
  }
  flow(f, [278, 246], [278, 270]);
  words(f, 286, 262, "nucleotides (dNTPs)", { size: 12.5 });
  step(296, "3. Extension", "Taq polymerase\nextends the primers");
  strandBar(f, a, b, 288, BLACK, "5′", "3′");
  strandBar(f, a, b, 342, DARK, "3′", "5′");
  f.l(pt(b - 46, 300), pt(b, 300), { w: 5, colour: BLACK });
  f.l(pt(a, 330), pt(a + 46, 330), { w: 5, colour: BLACK });
  f.l(pt(b - 48, 300), pt(236, 300), { w: 3, dash: true, arrow: "end" });
  f.l(pt(a + 48, 330), pt(320, 330), { w: 3, dash: true, arrow: "end" });
  ell(f, 262, 300, 11, 9, { fill: MID });
  ell(f, 296, 330, 11, 9, { fill: MID });
  lab(f, "l", 246, 316, "Taq", [[256, 303], [288, 327]], { size: 12.5 });
  words(f, 210, 370, "The three steps are repeated about 30 times:", { a: "middle", size: 12.5 });
  words(f, 210, 387, "the segment is copied about a billion times", { a: "middle", size: 12.5 });
  return f;
};

const gel: Draw = (m) => {
  const f = m(366);
  words(f, 206, 18, "Cathode ( − )", { a: "middle", bold: true });
  f.l(pt(110, 28), pt(302, 28), { w: 4 });
  rect(f, 110, 40, 192, 232, LIGHT, 2);
  f.l(pt(110, 284), pt(302, 284), { w: 4 });
  words(f, 206, 302, "Anode ( + )", { a: "middle", bold: true });
  const lanes: number[][] = [[76], [120, 200], [96, 150, 238]];
  lanes.forEach((ys, i) => {
    const x = 142 + i * 64;
    rect(f, x - 18, 50, 36, 9, WHITE, 1.4);
    for (const y of ys) rect(f, x - 17, y, 34, 7, DARK, 0.8);
  });
  lab(f, R, 312, 54, "Wells: DNA\nis loaded", [286, 54], { size: 12.5 });
  lab(f, R, 312, 112, "Larger\nfragments\nstay near\nthe wells", [286, 99], { size: 12.5 });
  lab(f, R, 312, 232, "Smaller\nfragments\nmove farther", [286, 241], { size: 12.5 });
  lab(f, "l", 102, 256, "Agarose\ngel", [122, 256], { size: 12.5 });
  flow(f, [92, 66], [92, 206], 2);
  words(f, 84, 108, "Negatively\ncharged\nDNA moves\nto the\nanode", { a: "end", size: 12.5 });
  words(f, 210, 332, "Stained with ethidium bromide and seen in UV light,", { a: "middle", size: 12.5 });
  words(f, 210, 349, "the DNA shows as bright orange bands", { a: "middle", size: 12.5 });
  return f;
};

const blueWhite: Draw = (m) => {
  const f = m(414);
  const col = (cx: number, insert: boolean) => {
    words(f, cx, 18, insert ? "Plasmid with insert\n(recombinant)" : "Plasmid without insert\n(non-recombinant)", { a: "middle", bold: true });
    const [cy, r] = [96, 34];
    f.circle(pt(cx, cy), r, { stroke: BLACK, width: 3 });
    // The gene for beta-galactosidase is the top arc; an insert splits it.
    const arc = (a0: number, a1: number, colour: string, width: number) => {
      const p = (a: number) => pt(cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180));
      const at = Array.from({ length: 9 }, (_, i) => p(a0 + ((a1 - a0) * i) / 8));
      strand(f, at.map((q) => [q.x, q.y] as const), { w: width, edge: colour });
    };
    arc(-60, 60, DARK, 11);
    if (insert) {
      arc(-24, 24, BLACK, 13);
      arc(-21, 21, WHITE, 10);
    }
    flow(f, [cx, 136], [cx, 180]);
    box(f, cx, 182, 188, insert ? "Gene is inactivated:\nno working enzyme" : "β-galactosidase\nis made", { h: 44 });
    flow(f, [cx, 227], [cx, 270]);
    ell(f, cx, 314, 74, 40, { fill: LIGHT, w: 2 });
    for (const [x, y] of [[-40, -6], [-14, -20], [16, 2], [-20, 16], [40, -14], [44, 14]] as const) f.circle(pt(cx + x, 314 + y), 7, { fill: insert ? WHITE : DARK, stroke: BLACK, width: 1.4 });
    words(f, cx, 374, insert ? "Colourless colonies" : "Blue colonies", { a: "middle", bold: true });
  };
  col(106, false);
  col(314, true);
  words(f, 210, 78, "Gene for\nβ-galac-\ntosidase", { a: "middle", size: 12.5 });
  for (const [from, to] of [[pt(174, 88), pt(133, 76)], [pt(246, 88), pt(286, 77)]] as const) {
    f.line(from, to, { colour: GREY, width: LEADER });
    f.circle(to, 1.7, { fill: BLACK });
  }
  lab(f, R, 368, 66, "Insert", [318, 62], { size: 12.5 });
  words(f, 210, 252, "plated on a medium with\na chromogenic substrate", { a: "middle", size: 12.5 });
  words(f, 210, 402, "Insertional inactivation: colonies are told apart by colour", { a: "middle", size: 12.5 });
  return f;
};

const btToxin: Draw = (m) => {
  const f = m(456);
  const X = 128;
  const items: [string, number][] = [
    ["Bt toxin is made as inactive\nprotoxin crystals", 44],
    ["Insect eats the protoxin", 34],
    ["Alkaline pH of the gut\nsolubilises the crystals:\nACTIVE toxin", 60],
    ["Toxin binds to the surface of\nmidgut epithelial cells", 44],
    ["Toxin makes pores\nin the cells", 44],
    ["Cells swell and lyse:\nthe insect dies", 44],
  ];
  let y = 10;
  const mid: number[] = [];
  items.forEach(([s, h], i) => {
    if (i) {
      flow(f, [X, y], [X, y + 27]);
      y += 28;
    }
    box(f, X, y, 232, s, { h, fill: i === 2 ? MID : LIGHT });
    mid.push(y + h / 2);
    y += h;
  });
  // Crystals, a larva, toxin molecules, and the gut lining.
  for (const [x, dy] of [[290, 0], [322, 8], [354, -4]] as const) {
    f.polygon([pt(x, mid[0] + dy - 15), pt(x + 10, mid[0] + dy), pt(x, mid[0] + dy + 15), pt(x - 10, mid[0] + dy)], SHADE, 1, BLACK);
    f.l(pt(x - 10, mid[0] + dy), pt(x + 10, mid[0] + dy), { w: 1.2 });
  }
  for (let i = 5; i >= 0; i--) {
    ell(f, 280 + i * 17, mid[1] + (i % 2 ? -2 : 2), 12, 11, { fill: i ? WHITE : MID });
    f.l(pt(281 + i * 17, mid[1] + 11), pt(279 + i * 17, mid[1] + 18), { w: 1.6 });
  }
  f.circle(pt(275, mid[1] - 1), 1.8, { fill: BLACK });
  for (const [x, dy] of [[284, -14], [312, 6], [338, -12], [364, 10], [296, 20], [346, 22]] as const) f.circle(pt(x, mid[2] + dy), 5, { fill: DARK, stroke: BLACK, width: 1 });
  const cells = (yy: number, kind: 0 | 1 | 2) => {
    for (let i = 0; i < 3; i++) {
      const cx = 290 + i * 44;
      if (kind < 2) rect(f, cx - 21, yy - 14, 42, 38, WHITE, 1.6);
      else ell(f, cx, yy + 4, 23, 22, { fill: WHITE, w: 1.6, dash: true });
      f.circle(pt(cx, yy + 9), 6, { fill: MID, stroke: BLACK, width: 1.1 });
      if (kind === 0) f.circle(pt(cx, yy - 19), 5, { fill: DARK, stroke: BLACK, width: 1 });
      if (kind === 1) {
        f.shape([pt(cx - 5, yy - 17), pt(cx + 5, yy - 17), pt(cx + 5, yy - 10), pt(cx - 5, yy - 10)], WHITE);
        for (const d of [-8, 8]) f.circle(pt(cx + d, yy - 14), 4.5, { fill: DARK, stroke: BLACK, width: 1 });
      }
    }
  };
  cells(mid[3], 0);
  cells(mid[4], 1);
  cells(mid[5], 2);
  words(f, 210, 446, "In the bacterium the toxin stays inactive, so it is not harmed", { a: "middle", size: 12.5 });
  return f;
};

const rnai: Draw = (m) => {
  const f = m(452);
  box(f, 210, 8, 396, "Agrobacterium vector carries nematode-specific genes\ninto the tobacco plant (host)", { h: 44, fill: MID });
  flow(f, [210, 52], [210, 82]);
  f.path("M 20 84 H 400 V 262 H 20 Z", { fill: LIGHT, colour: BLACK, width: 2 });
  words(f, 30, 102, "Host cell", { bold: true });
  f.l(pt(150, 106), pt(330, 106), { w: 3 });
  f.l(pt(150, 114), pt(330, 114), { w: 3 });
  words(f, 338, 114, "DNA", { size: 12.5 });
  flow(f, [170, 120], [126, 146]);
  flow(f, [310, 120], [306, 146]);
  const comb = (x0: number, x1: number, y: number, up: boolean, colour: string) => {
    f.l(pt(x0, y), pt(x1, y), { w: 3.4, colour });
    for (let x = x0 + 6; x < x1; x += 11) f.l(pt(x, y), pt(x, y + (up ? -9 : 9)), { w: 1.6, colour });
  };
  comb(50, 180, 154, false, BLACK);
  comb(240, 370, 163, true, DARK);
  words(f, 115, 182, "Sense RNA", { a: "middle", size: 12.5 });
  words(f, 305, 182, "Anti-sense RNA", { a: "middle", size: 12.5 });
  flow(f, [130, 190], [176, 212]);
  flow(f, [290, 190], [244, 212]);
  comb(145, 275, 220, false, BLACK);
  comb(145, 275, 238, true, DARK);
  words(f, 282, 233, "dsRNA", { bold: true });
  words(f, 138, 226, "complementary\nRNAs pair", { a: "end", size: 12 });
  flow(f, [210, 244], [210, 292]);
  words(f, 218, 282, "starts RNA interference (RNAi)", { size: 12.5 });
  comb(110, 310, 302, false, GREY);
  comb(150, 270, 320, true, DARK);
  words(f, 318, 306, "mRNA of the\nnematode", { size: 12.5 });
  words(f, 102, 310, "RNA strand\nbinds to it", { a: "end", size: 12.5 });
  flow(f, [210, 326], [210, 350]);
  box(f, 210, 352, 300, "The mRNA is silenced: no translation", { h: 32 });
  flow(f, [210, 384], [210, 406]);
  box(f, 210, 408, 340, "The nematode cannot survive in the host", { h: 32, fill: SHADE, bold: true });
  return f;
};

const insulin: Draw = (m) => {
  const f = m(414);
  const chain = (x0: number, x1: number, y: number, s: string, fill: string) => {
    rect(f, x0, y - 10, x1 - x0, 20, fill, 1.5);
    words(f, x0 + 26, y + 4.5, s, { a: "middle", size: 12.5, bold: true });
  };
  const ss = (y: number, x0: number) => {
    for (const x of [130, 200]) {
      f.l(pt(x, y + 10), pt(x, y + 44), { w: 2.6 });
      words(f, x + 5, y + 31, "S–S", { size: 12 });
    }
    f.polyline([pt(x0 + 62, y + 64), pt(x0 + 62, y + 74), pt(x0 + 98, y + 74), pt(x0 + 98, y + 64)], { colour: BLACK, width: 2.4 });
  };
  words(f, 10, 18, "Proinsulin (prohormone, made in the body)", { bold: true });
  strand(f, [[236, 46], [280, 44], [316, 60], [318, 86], [282, 101], [236, 100]], { w: 7, edge: GREY });
  chain(60, 238, 46, "B chain", MID);
  chain(90, 238, 100, "A chain", SHADE);
  ss(46, 90);
  lab(f, R, 328, 72, "C-peptide\n(extra part)", [320, 72], { size: 12.5 });
  flow(f, [160, 128], [160, 168]);
  words(f, 170, 152, "C-peptide is removed during maturation", { size: 12.5 });
  words(f, 10, 188, "Mature insulin (functional)", { bold: true });
  chain(60, 238, 216, "B chain", MID);
  chain(90, 238, 270, "A chain", SHADE);
  ss(216, 90);
  lab(f, R, 262, 238, "Disulphide bridges\njoin the A and\nB chains", [201, 234], { size: 12.5 });
  f.l(pt(8, 304), pt(412, 304), { w: 1, dash: true });
  words(f, 10, 324, "Made by rDNA technology (Eli Lilly, 1983)", { bold: true });
  box(f, 76, 336, 136, "A chain, made\nin E. coli", { h: 38, size: 12.5 });
  box(f, 76, 376, 136, "B chain, made\nin E. coli", { h: 34, size: 12 });
  flow(f, [146, 355], [206, 368]);
  flow(f, [146, 392], [206, 378]);
  box(f, 308, 344, 200, "Extracted and joined by\ndisulphide bonds: human\ninsulin, with no C-peptide", { h: 60, size: 12.5 });
  return f;
};

const geneTherapy: Draw = (m) => {
  const f = m(436);
  const X = 140;
  words(f, 10, 18, "Gene therapy for ADA deficiency", { bold: true });
  const items = ["Lymphocytes are taken from\nthe patient's blood", "They are grown in culture\noutside the body", "Functional ADA cDNA is put in\nwith a retroviral vector", "Lymphocytes now make\nworking ADA", "The cells are returned\nto the patient"];
  let y = 30;
  const mid: number[] = [];
  items.forEach((s, i) => {
    if (i) {
      flow(f, [X, y], [X, y + 23]);
      y += 24;
    }
    box(f, X, y, 226, s, { h: 42, fill: i === 2 ? MID : LIGHT });
    mid.push(y + 21);
    y += 42;
  });
  const cell = (x: number, yy: number, gene: boolean) => {
    f.circle(pt(x, yy), 14, { fill: WHITE, stroke: BLACK, width: 1.5 });
    f.circle(pt(x, yy), 9, { fill: MID, stroke: BLACK, width: 1 });
    if (gene) f.l(pt(x - 6, yy), pt(x + 6, yy), { w: 4 });
  };
  for (const x of [288, 322]) cell(x, mid[0], false);
  // Culture dish.
  f.polyline([pt(272, mid[1] - 18), pt(272, mid[1] + 20), pt(352, mid[1] + 20), pt(352, mid[1] - 18)], { colour: BLACK, width: 2 });
  for (const x of [292, 332]) cell(x, mid[1] + 2, false);
  // Retrovirus carrying the cDNA.
  const v = pt(300, mid[2]);
  for (let a = 0; a < 360; a += 45) f.l(pt(v.x + 14 * Math.cos((a * Math.PI) / 180), v.y + 14 * Math.sin((a * Math.PI) / 180)), pt(v.x + 20 * Math.cos((a * Math.PI) / 180), v.y + 20 * Math.sin((a * Math.PI) / 180)), { w: 2 });
  f.circle(v, 14, { fill: WHITE, stroke: BLACK, width: 1.6 });
  f.l(pt(v.x - 7, v.y), pt(v.x + 7, v.y), { w: 4 });
  lab(f, R, 332, mid[2], "ADA cDNA", [v.x + 6, v.y], { size: 12.5 });
  for (const x of [288, 322]) cell(x, mid[3], true);
  // The infusion is repeated.
  f.polyline([pt(254, mid[4]), pt(404, mid[4]), pt(404, mid[0])], { colour: BLACK, width: 1.4 });
  flow(f, [404, mid[0]], [340, mid[0]]);
  words(f, 262, mid[4] + 18, "Repeated: these cells\nare not immortal", { size: 12.5 });
  box(f, 210, 384, 400, "Permanent cure: ADA gene from bone marrow cells is\nput into cells at an early embryonic stage", { h: 44, fill: SHADE });
  return f;
};

export const MEDICINE: Record<string, Draw> = {
  "immune-response": immuneResponse,
  sewage,
  pcr,
  gel,
  "blue-white": blueWhite,
  "bt-toxin": btToxin,
  rnai,
  insulin,
  "gene-therapy": geneTherapy,
};
