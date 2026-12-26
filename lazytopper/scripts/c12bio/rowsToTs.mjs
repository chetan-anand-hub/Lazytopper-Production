#!/usr/bin/env node
/**
 * BIO-INFRA-1 (26 Dec 2026) - Class 12 Biology (044) content rows -> TypeScript bank files. This is the PHYSICS generator
 * (scripts/c12phys/rowsToTs.mjs: its header lists the row fields, the checks, the outputs and the order of the run) with a Biology
 * profile: only what differs is here. The same contract holds: refuse-on-change, sections read from marks and format, marks add up,
 * IN sub-topics only, cross-paper duplicates merged, R3 Diagram step, R5 bound figure, provenance, solve times.
 *
 *   node lazytopper/scripts/c12bio/rowsToTs.mjs <rows folder | rows file> [...] --src-root <folder of the official QP PDFs>
 *        [the options of scripts/c12phys/rowsToTs.mjs]
 *
 * Rows files are named bio_<paper>_rows.json: bio_sqp_2026-27, bio_apq_2023-24_s1, bio_cfpq1, bio_cfpq2, bio_pyq_2026_57-1-1.
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cli, DIAGRAM_STEP, MAX_PAPERS_PER_ROW, PAPER_PATTERNS, PHYS_MIN_CBQ_MARKS, PHYSICS_PROFILE, readCurriculum, run } from "../c12phys/rowsToTs.mjs";
import { authoredErrors } from "../c12phys/authored.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

/** Chapter key -> authored-id code, in NCERT order (chapter n = index n - 1). Pinned equal to chapters.ts by index.test.ts. */
export const BIO_CHAPTER_CODES = {
  "c12-bio-sexual-reproduction-in-flowering-plants": ["SRF"],
  "c12-bio-human-reproduction": ["HRP"],
  "c12-bio-reproductive-health": ["RHL"],
  "c12-bio-principles-of-inheritance-and-variation": ["PIV"],
  "c12-bio-molecular-basis-of-inheritance": ["MBI"],
  "c12-bio-evolution": ["EVO"],
  "c12-bio-human-health-and-diseases": ["HHD"],
  "c12-bio-microbes-in-human-welfare": ["MHW"],
  "c12-bio-biotechnology-principles-and-processes": ["BPP"],
  "c12-bio-biotechnology-and-its-applications": ["BTA"],
  "c12-bio-organisms-and-populations": ["OAP"],
  "c12-bio-ecosystem": ["ECO"],
  "c12-bio-biodiversity-and-its-conservation": ["BDC"],
};

/** Word pairs that turn a question round: two stems alike but for one of these are two questions (2025 57/4/1 Q33 asks for growth with
 *  limited resources, 57/5/1 Q32 with unlimited ones), so they are never merged. */
export const OPPOSITES = [["limited", "unlimited"], ["male", "female"], ["increase", "decrease"], ["increases", "decreases"], ["primary", "secondary"], ["natality", "mortality"], ["inducer", "repressor"]];
export function oppositeStems(a, b) {
  const count = (r, w) => (`${r.questionText ?? ""}`.toLowerCase().match(new RegExp(`\\b${w}\\b`, "g")) ?? []).length;
  return OPPOSITES.some(([x, y]) => count(a, x) !== count(b, x) && count(a, y) !== count(b, y));
}

// ── Content rules (class12/biology/guards.ts holds the same patterns; pipeline.test.ts pins each pair equal) ──
/** A stem that points at a printed figure (R5). A typeset table is not a figure: "shown in the table" does not match,
 *  nor does a typeset sequence ("shown below: 3′—TAC...") or a number ("not given any figures"). */
export const FIGURE_REF =
  /(?<!\bany\s+)\bfigures?\b|\bfig\s*\.|\bshown\s+(?:alongside|adjacent|below(?!\s*:\s*[35]′|[^\n]{0,60}\n\s*[35]′))|\b(?:given|following|adjoining|above)\s+(?:graphs?|diagrams?|illustrations?|images?|pictures?|pedigrees?|karyotypes?|flow\s?charts?|sketch(?:es)?)\b|\b(?:graphs?|diagrams?|images?|illustrations?|pictures?|structure|schematic\s+representation)\s+(?:given\s+)?(?:shows?|shown|below|given|represents?|depicts?)\b|\b(?:observe|study)\s+the\s+(?:schematic\s+)?(?:graphs?|diagrams?|images?|pedigrees?|pictures?)\b|\bgiven\s+below\s+is\s+(?:the\s+|a\s+|an\s+)?(?:schematic|illustration|pattern)\b/i;
/** A stem that asks the student to draw (R3): a diagram, graph, pyramid, flow chart or a drawn Punnett square. "Using a Punnett
 *  square", "with the help of a genetic cross" are written working, not a drawing; "draw conclusions" is not a drawing. */
export const DRAW_ASK =
  /(?<!\b(?:conclusions?|inferences?)\s+(?:(?:do|can|would)\s+)?you\s+(?:can\s+)?)\b(?:draw|sketch|redraw)\b(?!\s+(?:\w+\s+)?(?:conclusions?|inferences?|attention)\b)|\bconstruct\s+(?:an?|the)\s+(?:\w+\s+){0,2}(?:pyramid|diagram|graph|pedigree|transcription\s+unit)\b|\bplot\s+(?:an?|the|graphs?)\b|\b(?:graphically|diagrammatically)\b|\b(?:with\s+the\s+help\s+of|with|using)\s+(?:a\s+|an\s+)?(?:(?:neat|well|labell?ed|suitable|schematic|line|simple|and)[\s,-]+)*(?:diagrams?|sketch(?:es)?|flow\s?charts?|graphs?)\b/i;
/** A "[N mark] Labels: ..." step: the part of a drawing the marking scheme pays separately. */
export const LABELS_STEP = /^\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*Labels\s*:/i;
/** ASCII notation a student must never see: "10^-9", "I^A", "H_2O". */
export const ASCII_NOTATION = /[A-Za-z0-9)]\^[-A-Za-z0-9({]|\b[A-Za-z]_[A-Za-z0-9{]/;

const texts = (r) => [r.questionText, ...(r.options ?? []), ...(r.solutionSteps ?? []), r.finalAnswer].filter((x) => typeof x === "string");
/** BIO-AUTHOR-1: LazyTopper-authored rows (C12B-LT-<CH>-NNN) obey the Physics authored-row rules (../c12phys/authored.mjs) with this
 *  subject side. Biology has no standard derivations. In words: class12/biology/AUTHORING_RULES.md. */
export const BIOLOGY_AUTHORED = { prefix: "C12B-LT-", id: /^C12B-LT-(?:DGM-)?([A-Z]{3})-\d{3}[AB]?$/, derivation: null };
/** An "OR" left inside a stem or a step. The paper builder takes no row with an internal choice (its key marks one side only), so a CBSE
 *  choice in the last part of a case is two full rows of one passage, C12B-LT-<CH>-NNNA and -NNNB, each with its own parts and key. */
export const INNER_OR = /\bOR\b/;
export function biologyAuthoredErrors(rows) {
  const errs = authoredErrors(rows, BIO_CHAPTER_CODES, { DRAW_ASK, DIAGRAM_STEP, FIGURE_REF }, BIOLOGY_AUTHORED);
  for (const r of rows) {
    if (r.source !== "authored") continue;
    if ([r.questionText, r.finalAnswer, ...(r.solutionSteps ?? [])].some((t) => INNER_OR.test(String(t ?? "")))) errs.push(`${r.id}: no "OR" inside an authored row; store the choice as two rows, ${String(r.id).replace(/[AB]$/, "")}A and B`);
    const pair = /[AB]$/.exec(String(r.id))?.[0];
    if (pair && !rows.some((x) => x.id === r.id.slice(0, -1) + (pair === "A" ? "B" : "A"))) errs.push(`${r.id}: one half of an A / B pair; the other row is missing`);
  }
  return errs;
}
/** Biology-only errors. */
export function biologyErrors(rows) {
  const errs = biologyAuthoredErrors(rows);
  for (const r of rows) {
    const at = `${r.id} (${r.__file ?? "?"})`;
    if (texts(r).some((t) => ASCII_NOTATION.test(t))) errs.push(`${at}: ASCII notation (^ or _); write superscripts and subscripts in Unicode (10⁻⁹, Iᴬ, Xʰ, CO₂)`);
    const steps = Array.isArray(r.solutionSteps) ? r.solutionSteps : [];
    if (steps.some((s) => LABELS_STEP.test(s)) && !steps.some((s) => DIAGRAM_STEP.test(s))) errs.push(`${at}: a Labels step needs a Diagram step`);
    if (steps.some((s) => DIAGRAM_STEP.test(s)) && !(typeof r.solutionFigure === "string" && r.solutionFigure.trim())) errs.push(`${at}: a Diagram step needs solutionFigure (the NCERT figure, its parts and labels)`);
  }
  return errs;
}

export const DIAGRAM_PER_PAPER = 2;
/** How many full papers the diagram questions allow: a diagram question shows a figure or asks for a drawing. */
export function diagramCapacity(rows) {
  const fam = new Set();
  const drawn = new Set();
  for (const r of rows.filter((x) => x.pinEligible !== false)) {
    const k = r.id.replace(/[AB]$/, "");
    const draws = (r.solutionSteps ?? []).some((s) => DIAGRAM_STEP.test(s));
    if (draws) drawn.add(k);
    if (draws || r.requiresDiagram) fam.add(k);
  }
  return { families: fam.size, drawn: drawn.size, maxPapers: Math.min(50, Math.floor((fam.size * MAX_PAPERS_PER_ROW) / DIAGRAM_PER_PAPER)) };
}

export const BIOLOGY_PROFILE = {
  ...PHYSICS_PROFILE,
  subject: "Biology",
  code: "044",
  lane: "BIO-INFRA-1",
  dir: "scripts/c12bio",
  marker: "// GENERATED by lazytopper/scripts/c12bio/rowsToTs.mjs - do not edit by hand.",
  idPrefix: "C12B-",
  keyPrefix: "c12-bio-",
  rowType: "C12BRow",
  constPrefix: "C12B",
  bankConst: "class12BiologyBank",
  curriculum: "class12Biology",
  figureSlug: "bio",
  figuresConst: "CLASS12_BIO_FIGURE_VISUALS",
  figuresGetter: "getClass12BioFiguresForQuestion",
  figuresNote: "the Biology papers lane wires it.",
  bank: "src/data/questionBanks/class12/biology",
  figuresTs: "src/data/figures/class12BiologyFigureVisuals.ts",
  home: HERE,
  chapterCodes: BIO_CHAPTER_CODES,
  // 044 has printed 16 / 5 / 7 / 2 / 3 since SQP 2022-23 (read off SQPs 2023-24 to 2026-27 and board 2026 57/1/1).
  paperPatterns: { "SQP 2022-23 onward": PAPER_PATTERNS["2024 onward (SQP 2026-27)"] },
  groupNote: { ...PHYSICS_PROFILE.groupNote, ncert: "NCERT Class 12 Biology textbook questions.", exemplar: "NCERT Exemplar Class 12 Biology questions." },
  figureRef: FIGURE_REF,
  opposite: oppositeStems,
  drawAsk: DRAW_ASK,
  // The Physics symbol fixer rewrites units and vectors; Biology text (species names, sequences, genotypes) is stored as delivered.
  fixRow: (r) => r,
  fixText: (t) => t,
  extraErrors: biologyErrors,
  extraFigureSource: (file, has) => {
    const m = /_cfpq([12])_/.exec(file);
    if (!m) return null;
    const f = has(m[1] === "1" ? "C12_Biology_CFPQ_Vol1_2023.pdf" : "C12_Biology_CFPQ_Vol2.pdf");
    return f ? { find: f, store: f, offset: 0, layout: "booklet" } : null;
  },
  bookPdf: () => null, // NCERT / Exemplar rows: their lane names the book PDFs
  reportIntro: [
    "`isCompetencyBased` follows Content Standard R2: application to a new situation, data, graph, passage or case = yes; recall, an",
    "NCERT definition or a textbook account = no. No label is changed to reach a target. The papers lane's floor is",
    `${PHYS_MIN_CBQ_MARKS} of 70 marks, as Physics and Chemistry, with ${DIAGRAM_PER_PAPER} diagram questions on each paper. Generated by`,
    "`scripts/c12bio/rowsToTs.mjs`; `index.test.ts` checks it against the bank.",
  ],
  reportExtra: (stored) => {
    const d = diagramCapacity(stored);
    return [
      "", "## Diagram questions", "",
      `Pinnable question groups that show a figure or ask for a drawing: ${d.families} (${d.drawn} ask for a drawing).`,
      `Upper bound on full papers with ${DIAGRAM_PER_PAPER} diagram questions each (a row on at most ${MAX_PAPERS_PER_ROW} papers): **${d.maxPapers} of 50**.`,
    ];
  },
};

export const readBiologyCurriculum = (app) => readCurriculum(app, BIOLOGY_PROFILE);
export const runBiology = (argv) => run(argv, BIOLOGY_PROFILE);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) cli(BIOLOGY_PROFILE);
