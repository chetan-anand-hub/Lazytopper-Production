/** Class 12 Physics (042) chapter keys, authored-id codes, the section mapping and the row type, 2026-27 (PHYS-INFRA-1).
 *  Sub-topics come from the curriculum registry (src/curriculum/class12Physics.ts `syllabus.in`). Plain data; no array export of
 *  question rows (scripts/src/validateQuestionBanks.ts imports every .ts file under questionBanks/). */
import type { CanonicalQuestion } from "../../../predictionTypes";
import { CLASS12_PHYSICS } from "../../../../curriculum/class12Physics";

/** Why a row is kept off a pinned Test Series paper (it stays in the bank for practice). Pinned equal to PIN_NOTES in
 *  scripts/c12phys/rowsToTs.mjs.
 *    internal-choice      - "Attempt any N of ..." printed inside one stem.
 *    two-correct-options  - an MCQ with two defensible options (examiner review).
 *    figure-missing       - R5: the stem refers to a figure and no question figure is bound (set by the generator).
 *    diagram-step-missing - R3: the stem asks to draw / sketch / plot and no "[N mark] Diagram: ..." step is stored (set by the
 *                           generator; a content lane adds the step, then the generator lifts the pin).
 *    non-standard-pattern - PHYS-INGEST-2: a booklet question off the 2024-26 slot pattern (A 1-mark objective, B 2, C 3, D 4-mark
 *                           case, E 5-mark long): a 4-mark long answer, a 1-mark written answer, or printed marks outside 1-5 (the
 *                           row then carries the marking scheme's marks and `printedMarks`). Set by the generator; practice only.
 *    multiple-correct     - PHYS-NCERT-EXEMP-1: an NCERT Exemplar "MCQ II" with more than one correct option. The board paper has no
 *                           such item, so it is practice only; its `answer` is every correct option's text joined by " | "
 *                           (C12_PHYS_MULTI_KEY_SEP).
 *    key-doubtful         - PHYS-INGEST-3: an official board / SQP question whose key or printed data cannot be settled (a misprint,
 *                           a reading the paper leaves open); kept for practice, never pinned.
 *    syllabus-depth       - PHYS-INGEST-3b: an official / NCERT / Exemplar question that computes what the 2026-27 list treats
 *                           qualitatively only (the straight-solenoid field B = μ₀nI, H = nI; class12Physics.ts limit "Straight
 *                           solenoid: qualitative treatment only"). Official content is kept for practice, never pinned on a paper.
 *                           Solenoid inductance (L, M) stays in. Listed first when another pin rule also applies.
 *  PHYS-INGEST-3 also lets a board / SQP row of a paper printed before the 2023 pattern (2018-2022 boards, SQPs before 2022-23) carry
 *  non-standard-pattern: those papers printed 1-mark written answers, 4-mark long answers and 5-mark case studies. */
export const C12_PHYS_PIN_NOTES = ["internal-choice", "two-correct-options", "figure-missing", "diagram-step-missing", "non-standard-pattern", "multiple-correct", "key-doubtful", "syllabus-depth"] as const;
/** The separator of a multiple-correct key (pinNote "multiple-correct"). Pinned equal to MULTI_KEY_SEP in scripts/c12phys/rowsToTs.mjs. */
export const C12_PHYS_MULTI_KEY_SEP = " | ";
export type C12PhysPinNote = (typeof C12_PHYS_PIN_NOTES)[number];

/**
 * A physics row: a CanonicalQuestion plus
 *   sourcePaper         where it was printed, in words ("CBSE Board 2025 · 55/6/1 · Q17"; the id carries the same facts);
 *   alsoIn              the other papers that printed the same question (the generator merges cross-set duplicates into one row);
 *   authoredStepIdx     indexes of solutionSteps the extraction wrote where the marking scheme printed only the key (it marked them
 *                       "(authored)"; the generator removes the marker from the step text and records the index here). Provenance
 *                       only: never shown to a student;
 *   solutionFigureSpec  the extraction's text spec of the diagram the MODEL ANSWER needs (R4a: solution diagrams are exact SVG drawn
 *                       from a spec, never AI images). Lane SOLUTION-DIAGRAMS-1 binds the drawing; nothing renders it yet;
 *   printedMarks        PHYS-INGEST-2: the marks the booklet PRINTS when they are outside 1-5 and its marking scheme's steps sum to a
 *                       standard value (CFPQ Vol 1 Q33 prints 6, its scheme awards 5): `marks` is the scheme's; the row is never pinned;
 *   keyNote             PHYS-INGEST-3: "Official CBSE key differs: <key>" on a row whose official key was physically wrong; the row
 *                       stores the correct answer and steps (coordinator ruling 20 Dec 2026). Provenance only: never shown to a student;
 *   variantFamily, pinEligible / pinNote as Chemistry (C12CRow).
 */
export type C12PRow = CanonicalQuestion & {
  sourcePaper?: string;
  alsoIn?: string[];
  authoredStepIdx?: number[];
  solutionFigureSpec?: string;
  printedMarks?: number;
  variantFamily?: string;
  keyNote?: string;
  pinEligible?: false;
  pinNote?: C12PhysPinNote;
};

export interface PhysChapter {
  key: string;
  title: string;
  /** File stem: `<stem>.<pyq|sqp|cbq|ncert|exemplar|authored>.ts`. */
  stem: string;
  /** Authored-id code: C12P-LT-<code>-NNN. */
  code: string;
  codes: readonly string[];
  /** Mark band of the curriculum (p.12 prints marks per unit group): "I-II" 16, "III-IV" 17, "V-VI" 18, "VII-VIII" 12, "IX" 7. */
  band: string;
  subtopics: readonly string[];
}

const CODES: Readonly<Record<string, readonly string[]>> = {
  "c12-phys-electric-charges-and-fields": ["ECF"],
  "c12-phys-electrostatic-potential-and-capacitance": ["EPC"],
  "c12-phys-current-electricity": ["CUR"],
  "c12-phys-moving-charges-and-magnetism": ["MCM"],
  "c12-phys-magnetism-and-matter": ["MAM"],
  "c12-phys-electromagnetic-induction": ["EMI"],
  "c12-phys-alternating-current": ["ACC"],
  "c12-phys-electromagnetic-waves": ["EMW"],
  "c12-phys-ray-optics": ["ROP"],
  "c12-phys-wave-optics": ["WOP"],
  "c12-phys-dual-nature": ["DUA"],
  "c12-phys-atoms": ["ATM"],
  "c12-phys-nuclei": ["NUC"],
  "c12-phys-semiconductor-electronics": ["SEM"],
};

export const C12_PHYS_CHAPTERS: Readonly<Record<string, PhysChapter>> = Object.fromEntries(
  CLASS12_PHYSICS.chapters.map((c) => [
    c.key,
    { key: c.key, title: c.title, stem: c.key.replace(/^c12-phys-/, ""), code: CODES[c.key][0], codes: CODES[c.key], band: c.unit, subtopics: c.syllabus.in },
  ]),
);

/**
 * The 042 paper prints D = 2 x 4-mark case study and E = 3 x 5-mark long answer (SQP 2026-27). Every other bank, the solve-time
 * rule (src/lib/solveTime/estimate.ts) and the deploy-time validator (scripts/src/validateQuestionBanks.ts: A1 B2 C3 D5 E4) use the
 * opposite letters, so rows are STORED with the repo's slot letters, exactly as Chemistry: a case-based row is section "E", a 5-mark
 * long answer "D". A renderer maps back with C12_PHYS_PRINTED_SECTION. (Older papers print other letters again - 2023: D = 5-mark
 * long, E = 4-mark case - so the generator reads a row's section from its marks and format, never from the printed letter.)
 */
export const C12_PHYS_STORED_SECTION: Readonly<Record<string, string>> = { A: "A", B: "B", C: "C", D: "E", E: "D" };
export const C12_PHYS_PRINTED_SECTION: Readonly<Record<string, string>> = { A: "A", B: "B", C: "C", D: "E", E: "D" };
/** Marks per STORED section letter. */
export const C12_PHYS_SECTION_MARKS: Readonly<Record<string, number>> = { A: 1, B: 2, C: 3, D: 5, E: 4 };

/**
 * Owner ruling 20 Dec 2026: Physics full papers carry >= 50% CBQ; the floor is 39 of 70 marks (55%), Chemistry's value. READY for the
 * papers lane: `C12_FM_MIN_CBQ_MARKS_OF` (src/lib/testSeriesC12/c12Catalogue.ts) is keyed by C12Product, which has no "physics" yet;
 * PHYS-PRODUCT-1 adds `physics: C12_PHYS_MIN_CBQ_MARKS` with the product. Pinned to scripts/c12phys/rowsToTs.mjs by index.test.ts.
 */
export const C12_PHYS_MIN_CBQ_MARKS = 39;
