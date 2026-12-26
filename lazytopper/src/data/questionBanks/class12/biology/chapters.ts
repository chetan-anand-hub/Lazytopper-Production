/** Class 12 Biology (044) chapter keys, authored-id codes, the section mapping and the row type, 2026-27 (BIO-INFRA-1). The rules and
 *  field meanings are the Physics bank's (../physics/chapters.ts). Sub-topics come from the curriculum registry
 *  (src/curriculum/class12Biology.ts `syllabus.in`). Plain data; no array export of question rows
 *  (scripts/src/validateQuestionBanks.ts imports every .ts file under questionBanks/). */
import type { CanonicalQuestion } from "../../../predictionTypes";
import { CLASS12_BIOLOGY } from "../../../../curriculum/class12Biology";

/** Why a row is kept off a pinned Test Series paper (it stays in the bank for practice). Pinned equal to PIN_NOTES in
 *  scripts/c12phys/rowsToTs.mjs, which the Biology generator runs; each is explained in ../physics/chapters.ts. */
export const C12_BIO_PIN_NOTES = ["internal-choice", "two-correct-options", "figure-missing", "diagram-step-missing", "non-standard-pattern", "multiple-correct", "key-doubtful", "syllabus-depth"] as const;
/** The separator of a multiple-correct key (pinNote "multiple-correct"). */
export const C12_BIO_MULTI_KEY_SEP = " | ";
export type C12BioPinNote = (typeof C12_BIO_PIN_NOTES)[number];

/** A biology row: a CanonicalQuestion plus the Physics bank's extra fields (C12PRow in ../physics/chapters.ts). `keyNote` says what the
 *  official key prints where the row stores another (right) answer; it is provenance only, never shown to a student. */
export type C12BRow = CanonicalQuestion & {
  sourcePaper?: string;
  alsoIn?: string[];
  authoredStepIdx?: number[];
  solutionFigureSpec?: string;
  printedMarks?: number;
  variantFamily?: string;
  keyNote?: string;
  pinEligible?: false;
  pinNote?: C12BioPinNote;
};

export interface BioChapter {
  key: string;
  title: string;
  /** File stem: `<stem>.<pyq|sqp|cbq|ncert|exemplar|authored>.ts`. */
  stem: string;
  /** Authored-id code: C12B-LT-<code>-NNN. */
  code: string;
  codes: readonly string[];
  /** Printed unit (p.9): "VI" 16, "VII" 20, "VIII" 12, "IX" 12, "X" 10. */
  band: string;
  subtopics: readonly string[];
}

const CODES: Readonly<Record<string, readonly string[]>> = {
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

export const C12_BIO_CHAPTERS: Readonly<Record<string, BioChapter>> = Object.fromEntries(
  CLASS12_BIOLOGY.chapters.map((c) => [
    c.key,
    { key: c.key, title: c.title, stem: c.key.replace(/^c12-bio-/, ""), code: CODES[c.key][0], codes: CODES[c.key], band: c.unit, subtopics: c.syllabus.in },
  ]),
);

/** The 044 paper prints D = 2 x 4-mark case and E = 3 x 5-mark long (SQP 2026-27); rows are STORED with the repo's slot letters
 *  (case = "E", long = "D"), exactly as Physics and Chemistry. A renderer maps back with C12_BIO_PRINTED_SECTION. */
export const C12_BIO_STORED_SECTION: Readonly<Record<string, string>> = { A: "A", B: "B", C: "C", D: "E", E: "D" };
export const C12_BIO_PRINTED_SECTION: Readonly<Record<string, string>> = { A: "A", B: "B", C: "C", D: "E", E: "D" };
/** Marks per STORED section letter. */
export const C12_BIO_SECTION_MARKS: Readonly<Record<string, number>> = { A: 1, B: 2, C: 3, D: 5, E: 4 };
/** The papers lane's CBQ floor (39 of 70), the Physics and Chemistry value. Pinned to the generator by index.test.ts. */
export const C12_BIO_MIN_CBQ_MARKS = 39;
