/** BIO-SOLUTION-FIGURES-2 - helpful drawings for Health, Microbes and the two Biotechnology chapters. Generator code. */
import { BLACK, DARK, LIGHT, MID, SHADE, WHITE, box, cap, ell, flow, lab, pt, rect, strand, tube, words, type Draw, type Fig, type XY } from "./bio";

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

export const MEDICINE: Record<string, Draw> = {
  "immune-response": immuneResponse,
  sewage,
};
