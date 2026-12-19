/** Class 12 Chemistry (043) chapter keys, authored-id codes and the section mapping, 2026-27 (CHEM-INFRA-1).
 *  Sub-topics come from the curriculum registry (src/curriculum/class12Chemistry.ts `syllabus.in`). Plain data; no array export
 *  of question rows (scripts/src/validateQuestionBanks.ts imports every .ts file under questionBanks/). */
import type { CanonicalQuestion } from "../../../predictionTypes";
import { CLASS12_CHEMISTRY } from "../../../../curriculum/class12Chemistry";

/** Why a row is kept off board-pattern papers (CHEM-CONTENT-2). Pinned equal to PIN_NOTES in scripts/c12chem/rowsToTs.mjs.
 *    internal-choice - "Do/Answer any N of …" inside one question (the choice would be printed inside one slot).
 *    case-5-mark     - a 5-mark case study (2022 Term 2): the 2026-27 paper has no 5-mark case slot (D is 4-mark case, E is long answer).
 *    thin-5-mark     - a 5-mark long answer too thin for a 5-mark Section E slot (CHEM-PAPERS-1 review): a single numerical, a single
 *                      short ask, or fewer than 4 marking steps.
 *    two-correct-options - an MCQ with two defensible options (CHEM-PAPERS-1 examiner review): kept off a pinned paper. */
export const C12_CHEM_PIN_NOTES = ["internal-choice", "case-5-mark", "thin-5-mark", "two-correct-options"] as const;
export type C12ChemPinNote = (typeof C12_CHEM_PIN_NOTES)[number];

/** A chemistry row. `variantFamily` groups practice variants (authored) and near-duplicate official rows (not yet a CanonicalQuestion
 *  field). `pinEligible: false` (+ `pinNote`) keeps a row off a pinned Test Series paper; it stays in the bank for practice. */
export type C12CRow = CanonicalQuestion & { variantFamily?: string; pinEligible?: false; pinNote?: C12ChemPinNote };

export interface ChemChapter {
  key: string;
  title: string;
  /** File stem: `<stem>.<pyq|sqp|cbq|authored>.ts`. */
  stem: string;
  /** Primary authored-id code: C12C-LT-<code>-NNN. */
  code: string;
  /** Every code an authored id of this chapter may use (the primary first; then codes the content lanes use). */
  codes: readonly string[];
  subtopics: readonly string[];
}

const CODES: Readonly<Record<string, readonly string[]>> = {
  "c12-chem-solutions": ["SOL"],
  "c12-chem-electrochemistry": ["ELC"],
  "c12-chem-chemical-kinetics": ["KIN"],
  "c12-chem-d-and-f-block": ["DFB"],
  "c12-chem-coordination-compounds": ["CRD", "CORD"],
  "c12-chem-haloalkanes-and-haloarenes": ["HAL"],
  "c12-chem-alcohols-phenols-ethers": ["ALC", "APE"],
  "c12-chem-aldehydes-ketones-carboxylic-acids": ["ALD", "AKC"],
  "c12-chem-amines": ["AMN"],
  "c12-chem-biomolecules": ["BIO"],
};

export const C12_CHEM_CHAPTERS: Readonly<Record<string, ChemChapter>> = Object.fromEntries(
  CLASS12_CHEMISTRY.chapters.map((c) => [
    c.key,
    { key: c.key, title: c.title, stem: c.key.replace(/^c12-chem-/, ""), code: CODES[c.key][0], codes: CODES[c.key], subtopics: c.syllabus.in },
  ]),
);

/**
 * The chemistry paper prints D = 4-mark case-based and E = 5-mark long answer. Every other bank, the solve-time rule
 * (src/lib/solveTime/estimate.ts) and the deploy-time validator (scripts/src/validateQuestionBanks.ts, A1 B2 C3 D5 E4) use the
 * opposite letters, so rows are STORED with the repo's slot letters: a case-based row is section "E", a 5-mark long answer "D".
 * These two maps convert between the printed letter (content JSON, paper rendering) and the stored one.
 */
export const C12_CHEM_STORED_SECTION: Readonly<Record<string, string>> = { A: "A", B: "B", C: "C", D: "E", E: "D" };
export const C12_CHEM_PRINTED_SECTION: Readonly<Record<string, string>> = { A: "A", B: "B", C: "C", D: "E", E: "D" };
/** Marks per STORED section letter. */
export const C12_CHEM_SECTION_MARKS: Readonly<Record<string, number>> = { A: 1, B: 2, C: 3, D: 5, E: 4 };
