/**
 * C12-TS-PAPERS-1 - which Class 12 bank rows a Test Series paper may hold, and which rows count as ONE question family.
 *
 * Class 12 rows are read ONLY from src/data/questionBanks/class12/{maths,applied-maths}/index.ts (never canonicalQuestionBank, never
 * the Class 10 bank-chapter loaders). Pure: no bank import here; callers pass the rows in.
 */
import type { CanonicalQuestion } from "../../data/predictionTypes";
import { isAutoGradeableObjective, isMcqShaped } from "../../components/practice/autoGradeableObjective";
import { needsMissingFigure } from "../figureSafe";
import { c12CaseSection, c12SectionMarks, type C12Product } from "./c12Catalogue";

export type C12Section = "A" | "B" | "C" | "D" | "E";
/** The row's own section and marks, as the MATHS paper slots read them (CHEM-PRODUCT-1: per product, c12SectionMarks). */
export const SECTION_MARKS: Readonly<Record<C12Section, number>> = { A: 1, B: 2, C: 3, D: 5, E: 4 };

/**
 * CHEM-PAPERS-1: the Chemistry bank STORES the repo's slot letters (D = 5-mark long answer, E = 4-mark case-based; bank README
 * "Sections: stored letters differ from the printed paper", the deploy-time validator's A1 B2 C3 D5 E4), while the 043 paper PRINTS
 * D = 2 x 4-mark case-based and E = 3 x 5-mark long answer. This is the bank's own C12_CHEM_PRINTED_SECTION (chapters.ts; the guard
 * pins the two equal), kept here so this pure module imports nothing from the bank.
 */
const CHEM_PRINTED_SECTION: Readonly<Record<string, C12Section>> = { A: "A", B: "B", C: "C", D: "E", E: "D" };
export { CHEM_PRINTED_SECTION as C12_CHEM_PRINTED_SECTION_OF_STORED };

/** The section a row takes on a product's PAPER: Maths = the stored letter; Chemistry = the printed 043 letter (D <-> E). PURE. */
export function c12RowSection(q: CanonicalQuestion, product: C12Product = "standard"): C12Section {
  const stored = String(q.section);
  return (product === "chemistry" ? CHEM_PRINTED_SECTION[stored] : undefined) ?? (stored as C12Section);
}

/** A Challenge row (owner ruling 10-11 Dec: never on a board-pattern paper). Ids `C12M-CH-...` / any `-CH-` segment, or a flag. */
export function isChallengeRow(q: CanonicalQuestion): boolean {
  const flagged = (q as CanonicalQuestion & { challenge?: unknown }).challenge === true;
  return flagged || /(^|-)CH-/.test(String(q.id));
}

/** Student-visible text (stem + options). */
function visibleText(q: CanonicalQuestion): string {
  return [q.questionText ?? "", ...(Array.isArray(q.options) ? q.options : [])].join("\n");
}

/**
 * Why a row can never be on a C12 Test Series paper, or null when it can. Reasons are stable strings (the report counts them).
 *   challenge       - a Challenge row.
 *   figure-tag      - stem or options print "[Figure" (Class 12 figures are not wired into the served binder,
 *                     class12MathsFigureVisuals.ts:5-9, so no bound figure renders).
 *   figure-missing  - publishability Rule 5 (figureSafe.needsMissingFigure): the stem demands a supplied figure and none is bound.
 *   objective-key   - an MCQ / A-R row whose key does not resolve to one of its options (would score a right pick 0).
 *   shape           - section / marks / format do not match the product's 2026-27 slot (Maths: A 1 objective, B 2, C 3, D 5, E 4 case;
 *                     CHEM-PRODUCT-1 Chemistry: A 1 objective, B 2, C 3, D 4 case, E 5 - read on the PRINTED letter,
 *                     c12RowSection, since the bank stores D 5 / E 4 case).
 *   no-text         - empty stem.
 */
export function ineligibleReason(q: CanonicalQuestion, product: C12Product = "standard"): string | null {
  const marksOf = c12SectionMarks(product);
  if (isChallengeRow(q)) return "challenge";
  if (!String(q.questionText ?? "").trim()) return "no-text";
  if (/\[Figure/i.test(visibleText(q))) return "figure-tag";
  if (needsMissingFigure(q)) return "figure-missing";
  const sec = c12RowSection(q, product);
  if (!(sec in marksOf) || Number(q.marks) !== marksOf[sec]) return "shape";
  if (sec === "A") {
    if (!isMcqShaped(q)) return "shape";
    if (!isAutoGradeableObjective(q)) return "objective-key";
    if (q.format !== "MCQ" && q.format !== "Assertion-Reasoning") return "shape";
  } else {
    if (isMcqShaped(q)) return "shape";
    if (sec === c12CaseSection(product) && q.format !== "Case-Based") return "shape";
  }
  return null;
}

export const isAssertionReason = (q: CanonicalQuestion): boolean => q.format === "Assertion-Reasoning";
export const isCbqRow = (q: CanonicalQuestion): boolean => q.isCompetencyBased === true;

const norm = (s: string): string => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/**
 * The keys that tie a row to its siblings. Two rows sharing ANY key are one family (union-find in `familyIndex`):
 *   vf:   the row's `variantFamily` (authored practice variants of one template; owner ruling 11 Dec).
 *   id:   the id without a trailing OR letter (`...-24a` / `...-24b`, `...-37A` / `...-37B`).
 *   tx:   the whole stem, normalised (the same question transcribed from two sources).
 *   stem: a case / OR stem: the normalised text before the first "(i)" or "(a)" part marker, when it is at least 100 characters
 *         (the same case printed with "(iii)(a)" vs "(iii)(b)").
 */
export function familyKeysOf(q: CanonicalQuestion): string[] {
  const keys: string[] = [];
  const vf = (q as CanonicalQuestion & { variantFamily?: unknown }).variantFamily;
  if (typeof vf === "string" && vf.trim()) keys.push(`vf:${vf.trim()}`);
  keys.push(`id:${String(q.id).replace(/(\d)[a-zA-Z]$/, "$1")}`);
  const text = String(q.questionText ?? "");
  keys.push(`tx:${norm(text)}`);
  const cut = text.search(/\(\s*(i|a)\s*\)/);
  if (cut > 0) {
    const stem = norm(text.slice(0, cut));
    if (stem.length >= 100) keys.push(`stem:${stem}`);
  }
  return keys;
}

/** row id -> family id (the smallest row id of its family, so the value is stable and readable). */
export function familyIndex(rows: readonly CanonicalQuestion[]): Map<string, string> {
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r) as string;
    let c = x;
    while (parent.get(c) !== r) {
      const n = parent.get(c) as string;
      parent.set(c, r);
      c = n;
    }
    return r;
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra < rb ? rb : ra, ra < rb ? ra : rb);
  };
  const ownerOfKey = new Map<string, string>();
  for (const q of rows) parent.set(String(q.id), String(q.id));
  for (const q of rows) {
    const id = String(q.id);
    for (const k of familyKeysOf(q)) {
      const other = ownerOfKey.get(k);
      if (other) union(id, other);
      else ownerOfKey.set(k, id);
    }
  }
  const out = new Map<string, string>();
  for (const q of rows) out.set(String(q.id), find(String(q.id)));
  return out;
}
