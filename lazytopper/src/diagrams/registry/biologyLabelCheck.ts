/**
 * BIO-SOLUTION-FIGURES-1 - GUARD-TEST helper (never imported by the app): does a bound Biology drawing show what its row's marking
 * steps name? Biology labels are words, so every word of the row's "Diagram:" / "Label(s):" steps has to be a word drawn, unless it is
 * drawing prose (PROSE, the same for every row), a word of the caption printed under the figure (which names the whole drawing), or a listed exception of that row with its reason (NOT_LABELS). Numbers drawn have to
 * be the row's own, or listed ticks (SCALE_NUMBERS). Genotypes are compared letter for letter, capitals included.
 */
export interface BioRow {
  id?: string;
  topicKey?: string;
  questionText?: string;
  solutionSteps?: string[];
  finalAnswer?: string;
  solutionFigureSpec?: string;
  diagramDescription?: string;
}

const SUPER: Record<string, string> = { ᴬ: "A", ᴮ: "B", ᴺ: "N", ⁿ: "n", ᶻ: "Z", ᴿ: "R", "²": "2", "⁶": "6" };
/** One spelling: Iᴬ -> I^A, 5’ -> 5′, oögenesis -> oogenesis, 10,000 -> 10000. */
export function plain(s: string): string {
  return s
    .replace(/[ᴬᴮᴺⁿᶻᴿ²⁶]/gu, (c) => `^${SUPER[c]}`)
    .replace(/['’′]/g, "′")
    .replace(/ö/g, "o")
    .replace(/\b(EcoR|BamH) I\b/g, "$1I")
    .replace(/(?<=\d),(?=\d)/g, "")
    .replace(/CA\^Z/g, "CA^Z");
}
/** Words that say how to draw or mark, not what to label. */
const PROSE = new Set(
  (
    "a an and any the of in on at to by with from as is are its it each both into for or that this than one two three four five six seven eight ten per be either other all some " +
    "draw drawn drawing diagram diagrammatic diagrams label labelled labels labelling show showing shown marked schematic sectional section structure view l.s t.s transverse longitudinal l s t enlarged " +
    "neat typical mature young internal named order part parts point points step steps stage stages process through correct correctly above below top bottom beside side given gives give which mark attached paired giving his their"
  )
    .split(" ")
    .map(stem),
);
/** Words for the look of a curve, bar or symbol: drawn as a shape, never written on the figure. Shapes were checked by eye, and the
 *  curves, bars and crosses are also tested in biologyFigures.test.ts. */
const SHAPE = new Set(
  (
    "graph plot chart curve against axis axes x y rising rise rises levelling levels off shifted positive shaped base bar bars tier tiers narrow narrower wide wider widening upwards broad very larger " +
    "taller mean open filled circle square line lines"
  )
    .split(" ")
    .map(stem),
);
function stem(w: string): string {
  if (w === "thecae") return "theca";
  if (w === "alveoli") return "alveolu";
  if (/[a-z]{3}ies$/.test(w) && w !== "species") return `${w.slice(0, -3)}y`;
  return w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
}
const isGenotype = (w: string) => /^(?:X|Y|I|i)\^|^(?:[RrBbPpAa]{2}|[Rr]{2}[Bb]{2}|[Rr][Bb]|[PpAa]|ii|i)$/.test(w);
/** The words of a text, one form each; `genotypes`: keep the capitals of genotypes and gametes. */
export function wordsIn(text: string, genotypes = false): string[] {
  const out = new Set<string>();
  for (const [raw] of plain(text).matchAll(/[A-Za-zα-ω][A-Za-zα-ω^]*/gu)) {
    if (genotypes && raw !== "a" && isGenotype(raw)) out.add(raw);
    else if (/^[ACGTU]{3,}$/.test(raw)) out.add(raw);
    else out.add(stem(raw.toLowerCase()));
  }
  return [...out];
}
const numbersIn = (s: string): string[] => [...plain(s).replace(/·/g, ".").replace(/\^\d+/g, " ").matchAll(/(?<![A-Za-z_0-9.])\d+(?:\.\d+)?/g)].map((m) => m[0]);

/** Numbers a drawing may show that a row need not give: [numbers, why]. */
export const SCALE_NUMBERS: Record<string, readonly [string, string]> = {
  "plot-bacteria": ["1 3 5 6", "ticks of the population axis"],
  "plot-seals": ["4000 6000 8000", "ticks of the axis of seal numbers"],
  "rdna-ecori": ["1 2 5", "the numbers of the steps, and the 5′ and 3′ ends"],
  "rdna-bamhi": ["2", "the number of a step"],
};

/** Words of a row's drawing steps that are not labels of the drawing: [words, why]. Every entry was read. */
export const NOT_LABELS: Record<string, readonly [string, string]> = {
  "C12B-PYQ-2024-57-3-1-22": ["germinating growing down", "what the pollen does; the grains on the stigma and the tube in the style are drawn"],
  "C12B-PYQ-2026-57-2-1-24": ["wall", "'wall layers' is the group name of the four layers, each labelled"],
  "C12B-CFPQ1-032": ["corner", "the place of each pollen sac; the four corners are drawn"],
  "C12B-CFPQ1-057": ["outer layer group", "'outer layer of cells' is the trophoblast and 'inner group of cells' is the inner cell mass, which is labelled"],
  "C12B-PYQ-2023-57-1-1-29B": ["inactivate", "drawn as the inactive repressor with the inducer bound to it"],
  "C12B-PYQ-2024-57-2-1-32B": ["gene sequence", "'gene sequence p, i, p, o, z, y, a': the seven genes are drawn and lettered"],
  "C12B-PYQ-2024-57-5-1-26": ["no if not", "the marking note 'no mark if the polarity is not shown correctly'; the polarity is drawn as 5′ and 3′"],
  "C12B-PYQ-2025-COMPTT-57-S-1-24": ["earn only when", "the marking note on polarity; the polarity is drawn as 5′ and 3′"],
  "C12B-PYQ-2025-57-1-1-33B": ["gene inactivate transcribe translated", "drawn as the lettered gene i, the inactive repressor, and the arrows Transcription and Translation"],
  "C12B-PYQ-2026-57-4-1-23": ["end polarity", "the ends and the polarity are drawn as 5′ and 3′"],
  "C12B-PYQ-2026-57-5-1-23": ["growing", "the way the new strands grow is drawn by their arrowheads"],
  "C12B-PYQ-2026-COMPTT-57-7-1-32B": ["inactivating", "drawn as the inactive repressor with the inducer bound to it"],
  "C12B-SQP-2025-26-31": ["end polarity", "the ends and the polarity are drawn as 5′ and 3′"],
  "C12B-SQP-2026-27-24": ["row twice", "the rows of the square; each repeated row is drawn"],
  "C12B-CFPQ2-094": ["grandparent parent unshaded horizontal vertical", "the four grandparents, the father and the mother are labelled one by one; open symbols and the two kinds of line are in the key"],
  "C12B-EXEMP-04-la-3": ["married man", "the marriage line to the husband, who is labelled"],
  "C12B-SQP-2023-24-25": ["b c same right away shaded original", "the names Graph B and Graph C of the question's figure, and where the peaks go; the shaded side is on that figure"],
  "C12B-APQ-2023-24-S2-30": ["size without limit", "population size is drawn as population density (N); 'without limit' is the shape of the curve"],
  "C12B-APQ-2023-24-S2-30B": ["grow exponentially then resource run short", "the story of the curve; its parts are drawn"],
  "C12B-CFPQ1-230": ["value plotted", "the seven points are drawn"],
  "C12B-CFPQ1-234": ["value plotted", "the eight points are drawn"],
  "C12B-EXEMP-11-sa-15": ["about equal", "the widths of the two tiers"],
  "C12B-PYQ-2025-57-2-1-21B": ["value", "the four energy values are drawn"],
  "C12B-PYQ-2025-57-4-1-21B": ["standing crop", "the unit of the number 40, which is drawn"],
  "C12B-SQP-2023-24-21": ["trophic", "the heading of the four level names, which are drawn"],
  "C12B-PYQ-2024-57-2-1-27": ["pie redrawn", "the kind of chart asked for"],
  "C12B-PYQ-2025-57-4-1-33B": ["rectangular hyperbola", "the name of the curve's shape"],
  "C12B-PYQ-2025-57-5-1-32B": ["rectangular hyperbola equation", "the name of the curve's shape; both equations are drawn"],
  "C12B-PYQ-2023-57-1-1-22": ["sequence", "'the sequence GAATTC': the letters are drawn"],
  "C12B-PYQ-2024-57-1-1-27B": ["single stranded", "the sticky ends are drawn as unpaired bases"],
  "C12B-SQP-2025-26-32B": ["leaving joined site", "what is done to the DNA; the cuts are drawn as arrows, and the joined DNA is Step 3"],
  "C12B-NCERT-09-ex-2": ["acting molecule", "the enzyme's action on the DNA, drawn as the two cut arrows"],
  "C12B-NCERT-10-ex-9": ["flow", "the kind of diagram asked for; it is drawn as a flow chart"],
  "C12B-PYQ-2024-57-4-1-25B": ["terminal bridge", "'C-terminal', 'N-terminal' and 'disulphide bridge' are drawn as NCERT's 'C end', 'N end' and 'disulphide bonds'"],
  "C12B-PYQ-2026-57-5-1-33": ["h", "the formula H₂L₂: the two heavy and two light chains are drawn"],
  "C12B-SQP-2023-24-33B": ["start outside", "the virus is drawn first, above the animal cell"],
  "C12B-EXEMP-07-la-1": ["between", "between the human host and the mosquito: the two halves of the cycle"],
  "C12B-EXEMP-08-la-3": ["concrete floating over", "the material of the tank, and the place of the gas holder on the slurry"],
  "C12B-EXEMP-08-sa-12": ["polyhedral containing", "the shape of the head, with DNA drawn inside it"],
};

/** Every disagreement between a row and its drawings ([] = the drawings are the row's). */
export function biologyRowProblems(id: string, row: BioRow, bound: readonly { step?: number; drawing: string; filePath: string; caption: string }[], covered: readonly number[], labelsOf: (drawing: string) => readonly string[]): string[] {
  const out: string[] = [];
  const steps = row.solutionSteps ?? [];
  const chapter = String(row.topicKey ?? "").replace("c12-bio-", "");
  const folder = `/figures/solutions/c12-biology/${chapter}/`;
  const genetic = chapter === "principles-of-inheritance-and-variation";
  const need = new Set<string>();
  steps.forEach((s, i) => {
    const d = /\bDiagram:/.exec(s);
    if (d && !covered.includes(i + 1)) out.push(`step ${i + 1} is a Diagram: step with no drawing`);
    if (!d && covered.includes(i + 1)) out.push(`step ${i + 1} is not a Diagram: step`);
    const from = d ?? /\bLabels?:/.exec(s);
    if (from) for (const w of wordsIn(s.slice(from.index + from[0].length), genetic)) if (!PROSE.has(w) && !SHAPE.has(w)) need.add(w);
  });
  const drawn = new Set<string>();
  const rowNumbers = new Set(numbersIn([row.questionText, ...steps, row.finalAnswer, row.solutionFigureSpec, row.diagramDescription].join(" ")));
  for (const b of bound) {
    for (const w of wordsIn(b.caption, genetic)) drawn.add(w);
    if (!b.filePath.startsWith(folder)) out.push(`${b.filePath} is not in the row's chapter folder`);
    const scale = new Set((SCALE_NUMBERS[b.drawing]?.[0] ?? "").split(" "));
    for (const lab of labelsOf(b.drawing)) {
      for (const w of wordsIn(lab, genetic)) drawn.add(w);
      for (const x of numbersIn(lab)) if (!rowNumbers.has(x) && !scale.has(x)) out.push(`${b.drawing} draws the number ${x}, which the row does not give`);
    }
  }
  const waived = new Set((NOT_LABELS[id]?.[0] ?? "").split(" ").filter(Boolean));
  const missing = [...need].filter((w) => !drawn.has(w) && !waived.has(w));
  if (missing.length) out.push(`named by the steps but not drawn: ${missing.join(" ")}`);
  for (const w of waived) if (!need.has(w) || drawn.has(w)) out.push(`NOT_LABELS lists ${w}, which the steps do not name or the drawing shows`);
  return [...new Set(out)];
}

/** BIO-SOLUTION-FIGURES-2 - every reason a HELP figure is not acceptable: it is display only, for a row that does not ask for a drawing. */
export function biologyHelpProblems(row: (BioRow & { marks?: number }) | undefined, b: { filePath: string; caption: string; slot: string; step?: number; help?: true }): string[] {
  if (!row) return ["row not found"];
  const out: string[] = [];
  if (row.solutionSteps?.some((s) => /\bDiagram:/.test(s))) out.push("the row has a marked Diagram: step, so its drawing belongs in ROWS");
  if ((row.marks ?? 0) < 2) out.push("a 1-mark row");
  if (!b.filePath.startsWith(`/figures/solutions/c12-biology/${String(row.topicKey ?? "").replace("c12-bio-", "")}/`)) out.push("not in the row's chapter folder");
  if (b.step !== undefined) out.push("names a step");
  if (b.slot !== "solution") out.push("not in the solution slot");
  if (b.help !== true) out.push("not marked as only a help");
  if (!b.caption) out.push("no caption");
  return out;
}

interface Rect {
  s: string;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
/** Labels outside the figure, on top of each other, or crossed by a leader line (a line of width `leader`). Widths are estimated. */
export function layoutProblems(svg: string, leader: number): string[] {
  const out: string[] = [];
  const num = (tag: string, a: string) => Number(new RegExp(`\\s${a}="([^"]*)"`).exec(tag)?.[1]);
  const [W, H] = [num(svg, "width"), num(svg, "height")];
  const texts: Rect[] = [...svg.matchAll(/<text ([^>]*)>(.*?)<\/text>/g)].map(([, a, body]) => {
    const tag = ` ${a}`;
    const size = num(tag, "font-size");
    const s = body.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    let w = 0;
    for (const c of s) w += size * (/[ilj.,:;′'|()[\]I1 ]/.test(c) ? 0.31 : /[mwMW@]/.test(c) ? 0.86 : /[A-Z0-9]/.test(c) ? 0.66 : 0.555);
    if (/font-weight/.test(tag)) w *= 1.05;
    const x = num(tag, "x") - (/"middle"/.test(tag) ? w / 2 : /"end"/.test(tag) ? w : 0);
    const y = num(tag, "y");
    return { s, x0: x, x1: x + w, y0: y - size * 0.74, y1: y + size * 0.12 };
  });
  for (const [i, t] of texts.entries()) {
    if (t.x0 < 1 || t.x1 > W - 1 || t.y0 < 1 || t.y1 > H - 1) out.push(`"${t.s}" is outside the figure`);
    for (const u of texts.slice(i + 1)) if (t.x0 < u.x1 - 0.5 && u.x0 < t.x1 - 0.5 && t.y0 < u.y1 && u.y0 < t.y1) out.push(`"${t.s}" overlaps "${u.s}"`);
  }
  for (const [tag] of svg.matchAll(/<line [^>]*>/g)) {
    if (num(tag, "stroke-width") !== leader) continue;
    const [x1, y1, x2, y2] = ["x1", "y1", "x2", "y2"].map((a) => num(tag, a));
    for (const t of texts)
      for (let k = 0; k <= 60; k++) {
        const [x, y] = [x1 + ((x2 - x1) * k) / 60, y1 + ((y2 - y1) * k) / 60];
        if (x > t.x0 && x < t.x1 && y > t.y0 && y < t.y1) {
          out.push(`a leader crosses "${t.s}"`);
          break;
        }
      }
  }
  return out;
}
