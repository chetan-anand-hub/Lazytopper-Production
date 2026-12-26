/** BIO-SOLUTION-FIGURES-1 - Human Health and Diseases, Microbes in Human Welfare: antibody, life cycles, biogas plant, bacteriophage. Generator code. */
import { BLACK, DARK, GREY, LIGHT, MID, SHADE, WHITE, blob, box, ell, flow, lab, pt, rect, strand, sweep, tube, wave, words, type Draw, type Fig, type XY } from "./bio";

const L = "l" as const;
const R = "r" as const;

const antibody: Draw = (m) => {
  const f = m(372);
  const X = 206;
  // One arm is drawn and mirrored. u runs along the arm from the hinge to the tip.
  const [hx, hy] = [16, 206];
  const dir = { x: Math.SQRT1_2 * 0.98, y: -0.72 };
  const k = Math.hypot(dir.x, dir.y);
  const [ux, uy] = [dir.x / k, dir.y / k];
  for (const s of [-1, 1]) {
    const P = (u: number, v: number): [number, number] => [X + s * (hx + ux * u - uy * v), hy + uy * u + ux * v];
    const bar = (u0: number, u1: number, v0: number, v1: number, fill: string) => f.polygon([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)].map((p) => pt(...p)), fill, 1, BLACK);
    // Heavy chain: stem, hinge and inner side of the arm.
    f.polygon([[X + s * 7, 340], [X + s * 25, 340], P(0, 10), P(0, -8), [X + s * 7, 210]].map((p) => pt(...(p as XY))), SHADE, 1, BLACK);
    bar(0, 78, -8, 10, SHADE);
    // The tip of each chain is its variable part.
    bar(78, 128, -8, 10, DARK);
    // Light chain: the outer side of the arm.
    bar(18, 78, 20, 36, WHITE);
    bar(78, 128, 20, 36, MID);
    // Disulphide bond between light and heavy chain.
    const [a, b] = [P(34, 10), P(34, 20)];
    f.l(pt(...a), pt(...b), { w: 2.6 });
    const [nx, ny] = P(118, -19);
    words(f, nx, ny + 4, "N", { a: "middle", bold: true });
    const [mx, my] = P(120, 47);
    words(f, mx, my + 4, "N", { a: "middle", bold: true });
    words(f, X + s * 16, 357, "C", { a: "middle", bold: true });
    const [cx, cy] = P(8, 32);
    words(f, cx, cy + 6, "C", { a: "middle", bold: true });
  }
  // Disulphide bonds between the two heavy chains, at the hinge.
  for (const y of [232, 250]) f.l(pt(X - 7, y), pt(X + 7, y), { w: 2.6 });
  const arm = (s: number, u: number, v: number): XY => [X + s * (hx + ux * u - uy * v), hy + uy * u + ux * v];
  words(f, 74, 20, "Antigen binding site", { a: "middle" });
  words(f, 344, 20, "Antigen binding site", { a: "middle" });
  for (const s of [-1, 1]) {
    const [tx, ty] = arm(s, 128, 15);
    const from = pt(X + s * 134, 27);
    f.line(from, pt(tx, ty), { colour: GREY, width: 0.9 }).circle(pt(tx, ty), 1.7, { fill: BLACK });
  }
  lab(f, L, 82, 210, "Light chain", arm(-1, 46, 28));
  lab(f, L, 150, 300, "Heavy chain", [X - 16, 300]);
  lab(f, R, 262, 250, "Disulphide bonds\n(S–S)", [[X + 4, 250], arm(1, 34, 15)]);
  words(f, 262, 310, "N: N end of a chain\nC: C end of a chain", { size: 12 });
  words(f, 8, 132, "Variable\nregion", { size: 12 });
  f.line(pt(58, 136), pt(...arm(-1, 90, 28)), { colour: GREY, width: 0.9 }).circle(pt(...arm(-1, 90, 28)), 1.7, { fill: BLACK });
  return f;
};

/** A retrovirus: protein coat round an RNA core. */
const virus = (f: Fig, x: number, y: number, r = 17) => {
  f.circle(pt(x, y), r, { fill: SHADE, stroke: BLACK, width: 2 });
  strand(f, [[x - r * 0.5, y + 2], [x - r * 0.2, y - r * 0.4], [x + r * 0.1, y + r * 0.3], [x + r * 0.5, y - r * 0.2]], { w: 2.2 });
};
const retrovirus: Draw = (m) => {
  const f = m(478);
  const X = 206;
  virus(f, X, 34, 20);
  words(f, 68, 38, "Retrovirus", { a: "middle", bold: true });
  f.line(pt(112, 34), pt(X - 20, 34), { colour: GREY, width: 0.9 });
  lab(f, R, 292, 20, "Viral RNA core", [X + 8, 31]);
  lab(f, R, 292, 48, "Viral protein coat", [X + 19, 40]);
  flow(f, [X, 56], [X, 97]);
  words(f, X + 10, 76, "Virus infects a normal cell", { size: 12 });
  // The animal cell.
  f.path("M 34 104 H 386 Q 402 104 402 120 V 406 Q 402 422 386 422 H 34 Q 18 422 18 406 V 120 Q 18 104 34 104 Z", { fill: LIGHT, colour: BLACK, width: 2 });
  words(f, 30, 124, "Animal cell", { bold: true });
  const W = 262;
  let y = 134;
  const put = (s: string, fill = WHITE) => {
    y += box(f, X, y, W, s, { fill });
  };
  const next = () => {
    flow(f, [X, y], [X, y + 21]);
    y += 22;
  };
  f.l(pt(X, 104), pt(X, 133), { arrow: "end", w: 1.4 });
  put("Viral RNA is introduced into the cell");
  next();
  put("Viral DNA is produced by\nreverse transcriptase");
  next();
  // Nucleus round the step that happens in it.
  f.path(`M 74 ${y - 5} H 338 Q 382 ${y - 5} 382 ${y + 21} Q 382 ${y + 47} 338 ${y + 47} H 74 Q 30 ${y + 47} 30 ${y + 21} Q 30 ${y - 5} 74 ${y - 5} Z`, { fill: MID, colour: BLACK, width: 1.6 });
  put("Viral DNA incorporates into the host\ngenome in the nucleus");
  y += 7;
  next();
  put("New viral RNA is produced\nby the infected cell");
  next();
  put("New viruses are produced");
  flow(f, [X, y], [X, 437]);
  for (const dx of [-26, 0, 26]) virus(f, X + dx, 451, 11);
  words(f, 252, 447, "New viruses are released\nand can infect other cells", { size: 12 });
  words(f, 8, 447, "The infected cell\nsurvives", { size: 12, bold: true });
  return f;
};

const sporozoite = (f: Fig, x: number, y: number, a: number) => ell(f, x, y, 8, 2.4, { fill: DARK, rot: a, w: 0.8 });
const rbc = (f: Fig, x: number, y: number, r: number, dots: number) => {
  f.circle(pt(x, y), r, { fill: SHADE, stroke: BLACK, width: 1.4 });
  for (let i = 0; i < dots; i++) f.circle(pt(x + r * 0.5 * Math.cos((i * 2 * Math.PI) / dots), y + r * 0.5 * Math.sin((i * 2 * Math.PI) / dots)), 1.8, { fill: BLACK });
};
const plasmodium: Draw = (m) => {
  const f = m(500);
  // Host halves.
  f.shape([pt(4, 48), pt(196, 48), pt(196, 494), pt(4, 494)], LIGHT);
  f.l(pt(200, 48), pt(200, 494), { dash: true, w: 1.2, colour: GREY });
  words(f, 100, 24, "In the female Anopheles", { a: "middle", bold: true, size: 12.5 });
  words(f, 100, 40, "mosquito", { a: "middle", bold: true, size: 12.5 });
  words(f, 310, 26, "In the human host", { a: "middle", bold: true, size: 12.5 });
  const [A, B] = [100, 310];
  const node = (x: number, y: number, s: string, w = 176) => box(f, x, y, w, s, { fill: WHITE, size: 12 });
  // Human side, top to bottom.
  node(B, 58, "Mosquito bites: sporozoites\nare injected with the bite", 196);
  for (const [dx, a] of [[-30, 20], [-8, -15], [14, 10], [36, -20]] as const) sporozoite(f, B + dx, 110, a);
  flow(f, [B, 120], [B, 140]);
  node(B, 141, "Sporozoites reach the liver and\nmultiply asexually in liver cells", 196);
  blob(f, [[B - 34, 200], [B - 10, 188], [B + 26, 190], [B + 44, 200], [B + 30, 212], [B + 4, 216], [B - 20, 214]], { fill: MID, w: 1.5 });
  for (const [dx, y] of [[-14, 200], [2, 204], [18, 199]] as const) f.circle(pt(B + dx, y), 2.4, { fill: BLACK });
  flow(f, [B, 220], [B, 240]);
  node(B, 241, "Parasites enter RBCs, multiply\nasexually and burst them: fever", 196);
  for (const [dx, d] of [[-34, 1], [0, 4], [34, 8]] as const) rbc(f, B + dx, 299, 13, d);
  flow(f, [B, 316], [B, 336]);
  node(B, 337, "Gametocytes (sexual stages)\ndevelop in RBCs", 196);
  rbc(f, B - 24, 394, 13, 0);
  f.circle(pt(B - 24, 394), 6, { fill: DARK });
  rbc(f, B + 24, 394, 13, 0);
  f.circle(pt(B + 24, 394), 3, { fill: DARK });
  words(f, B - 42, 398, "female", { a: "end", size: 12 });
  words(f, B + 42, 398, "male", { size: 12 });
  // Across to the mosquito with the blood meal, then up its side.
  sweep(f, [[B, 412], [B - 30, 446], [B - 70, 460], [192, 460]], 1.5);
  node(A, 440, "Mosquito takes up\ngametocytes with blood meal", 180);
  flow(f, [A, 440], [A, 385]);
  node(A, 344, "Fertilisation and development\nin the mosquito gut", 180);
  f.circle(pt(A - 10, 322), 11, { fill: SHADE, stroke: BLACK, width: 1.4 });
  f.circle(pt(A - 10, 322), 4, { fill: DARK });
  strand(f, [[A + 2, 318], [A + 14, 312], [A + 20, 318], [A + 30, 312]], { w: 1.6 });
  f.circle(pt(A + 3, 317.5), 2.6, { fill: BLACK });
  flow(f, [A, 304], [A, 237]);
  words(f, A + 10, 280, "sporozoites\nform", { size: 12 });
  node(A, 196, "Sporozoites migrate to the\nsalivary glands", 180);
  blob(f, [[A - 30, 150], [A - 8, 138], [A + 18, 142], [A + 30, 158], [A + 16, 174], [A - 12, 176], [A - 30, 166]], { fill: MID, w: 1.5 });
  for (const [dx, y, a] of [[-14, 152, 25], [4, 160, -20], [12, 150, 40], [-10, 166, -5]] as const) sporozoite(f, A + dx, y, a);
  sweep(f, [[A, 134], [A + 14, 100], [A + 58, 82], [210, 78]], 1.5);
  words(f, 12, 100, "Next bite", { size: 12 });
  return f;
};

const biogas: Draw = (m) => {
  const f = m(364);
  const G = 150;
  // Ground, with the brick and concrete digester sunk into it.
  f.shape([pt(6, G), pt(414, G), pt(414, 350), pt(6, 350)], LIGHT);
  f.l(pt(6, G), pt(414, G), { w: 1.8 });
  // Slanting pipes from the mixing chamber to the digester and from the digester to the sludge chamber.
  tube(f, [[72, 196], [104, 238], [146, 292]], 13, MID, 1.6);
  tube(f, [[262, 218], [292, 206], [322, 194]], 13, MID, 1.6);
  rect(f, 138, 134, 134, 204, WHITE, 5);
  f.shape([pt(141, 172), pt(269, 172), pt(269, 335), pt(141, 335)], MID);
  // The mouths of the two pipes.
  f.shape([pt(134, 277), pt(143, 277), pt(143, 298), pt(134, 298)], MID);
  f.shape([pt(267, 209), pt(276, 209), pt(276, 222), pt(267, 222)], MID);
  // Gas holder: an inverted drum floating on the slurry, with gas in it.
  f.path("M 158 214 V 84 Q 205 72 252 84 V 214", { fill: WHITE, colour: BLACK, width: 2.4 });
  f.shape([pt(160, 178), pt(250, 178), pt(250, 214), pt(160, 214)], MID);
  words(f, 205, 118, "CH_4 + CO_2", { a: "middle" });
  for (const [x, y] of [[180, 240], [200, 262], [226, 236], [214, 290], [186, 304], [238, 270], [172, 200], [234, 196], [206, 188]] as const) f.circle(pt(x, y), 2.8, { fill: WHITE, stroke: BLACK, width: 1 });
  // Gas outlet pipe with its valve.
  tube(f, [[205, 82], [205, 34]], 8, WHITE, 1.5);
  tube(f, [[205, 34], [300, 34]], 8, WHITE, 1.5);
  f.circle(pt(256, 34), 9, { fill: SHADE, stroke: BLACK, width: 1.6 });
  f.shape([pt(201.4, 36), pt(208.6, 36), pt(208.6, 42), pt(201.4, 42)], WHITE);
  flow(f, [292, 34], [326, 34]);
  words(f, 332, 38, "Gas outlet");
  // Chambers at ground level.
  rect(f, 36, 134, 58, 66, WHITE, 2.4);
  f.shape([pt(38, 160), pt(92, 160), pt(92, 198), pt(38, 198)], MID);
  rect(f, 312, 134, 62, 66, WHITE, 2.4);
  f.shape([pt(314, 172), pt(372, 172), pt(372, 198), pt(314, 198)], MID);
  flow(f, [65, 112], [65, 152]);
  words(f, 65, 90, "Dung + water\nchamber (inlet)", { a: "middle", size: 12.5 });
  words(f, 343, 104, "Sludge chamber\n(outlet)", { a: "middle", size: 12.5 });
  flow(f, [343, 166], [343, 126]);
  lab(f, R, 290, 76, "Gas holder", [246, 96]);
  lab(f, R, 296, 286, "Digester\n(tank of slurry)", [240, 306]);
  words(f, 12, 334, "Below ground", { size: 12 });
  return f;
};

const phage: Draw = (m) => {
  const f = m(376);
  const X = 176;
  // Polyhedral head: outline, facets, DNA inside.
  const H: XY[] = [[X, 20], [X + 52, 48], [X + 52, 106], [X, 136], [X - 52, 106], [X - 52, 48]];
  f.polygon(H.map((p) => pt(...p)), SHADE, 1, BLACK);
  f.polyline([...H, H[0]].map((p) => pt(...p)), { colour: BLACK, width: 2 });
  for (const [a, b] of [[[X, 20], [X - 30, 62]], [[X, 20], [X + 30, 62]], [[X - 30, 62], [X + 30, 62]], [[X - 30, 62], [X - 52, 48]], [[X + 30, 62], [X + 52, 48]], [[X - 30, 62], [X - 52, 106]], [[X + 30, 62], [X + 52, 106]], [[X - 30, 62], [X, 136]], [[X + 30, 62], [X, 136]]] as [XY, XY][]) f.l(pt(...a), pt(...b), { w: 1, colour: GREY });
  strand(f, wave([X - 12, 74], [X + 14, 74], 5, 2), { w: 2.4 });
  strand(f, wave([X - 10, 88], [X + 12, 88], 5, 2), { w: 2.4 });
  // Collar, contractile tail, plate.
  rect(f, X - 5, 135, 10, 10, WHITE, 1.4);
  rect(f, X - 20, 144, 40, 9, DARK, 1.4);
  rect(f, X - 12, 153, 24, 108, WHITE, 1.8);
  for (let y = 162; y < 260; y += 9) f.l(pt(X - 12, y), pt(X + 12, y), { w: 1.2 });
  rect(f, X - 26, 261, 52, 11, MID, 1.6);
  // Pins under the plate; six jointed prongs (tail fibres).
  for (const dx of [-20, -7, 7, 20]) f.shape([pt(X + dx - 3, 272), pt(X + dx + 3, 272), pt(X + dx, 288)], BLACK);
  for (const s of [-1, 1])
    for (const [kx, ky, ex, ey] of [[64, 196, 112, 330], [50, 212, 78, 340], [36, 226, 44, 346]] as const) f.polyline([pt(X + s * 22, 264), pt(X + s * kx, ky), pt(X + s * ex, ey)], { colour: BLACK, width: 2 });
  lab(f, R, 300, 48, "Head", [X + 44, 62]);
  lab(f, R, 300, 84, "DNA", [X + 12, 77]);
  lab(f, R, 300, 142, "Collar", [X + 16, 148]);
  lab(f, R, 300, 176, "Tail", [X + 8, 182]);
  lab(f, R, 300, 238, "Plate", [X + 20, 266]);
  lab(f, R, 300, 284, "Pins", [X + 21, 278]);
  lab(f, R, 300, 324, "Prongs\n(tail fibres)", [X + 104, 308]);
  return f;
};

export const HEALTH: Record<string, Draw> = {
  antibody,
  "retrovirus-replication": retrovirus,
  "plasmodium-life-cycle": plasmodium,
  "biogas-plant": biogas,
  bacteriophage: phage,
};
