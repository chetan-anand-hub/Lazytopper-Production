/**
 * C12-TS-UI-1 - a Class 12 Test Series paper BUILT FROM ITS PINNED IDS (c12PaperIds.json, #2077), resolved against the Class 12 bank
 * of its own product (class12MathsBank / class12AppliedMathsBank - never canonicalQuestionBank, never the Class 10 loaders). A pinned
 * id that the bank no longer holds is LEFT OUT and reported in `missingIds`, never swapped for another question (Class 10 TS-PIN-1 rule).
 *
 * The output is the Class 10 runner's own paper shape (PersistedWorksheet), so the written answers are sent to the grader with the
 * SAME per-question fields Class 10 sends (worksheetGradeService.worksheetQuestionInput) plus the paper's worksheetId, which starts
 * with the manifest prefix the server admits (`ct-c12s-01--` ...).
 */
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "../../services/worksheetSessionStore";
import { worksheetQuestionInput } from "../../services/worksheetGradeService";
import { C12_CHAPTERS, c12ChapterTests, c12FullPapers, c12IsScienceProduct, type C12ChapterTestDef, type C12FullPaperDef, type C12Product } from "./c12Catalogue";
import type { C12PaperIds } from "./c12Manifest";
import pinned from "./c12PaperIds.json";
// CHEM-PRODUCT-1: the Chemistry (043) pins, written by lane CHEM-PAPERS in the SAME shape (key "TS12C-CT-01" -> { ids, sections,
// family: "c12-chem" }). `{}` until the papers land: then every Chemistry paper is "arriving" (c12PaperReady), never a made-up one.
import chemPinned from "./c12ChemPaperIds.json";
// PHYS-PRODUCT-1: the Physics (042) pins, written by lane PHYS-PAPERS-1 in the SAME shape (key "TS12P-CT-01" -> { ids, sections,
// family: "c12-phys" }). `{}` until the papers land: every Physics paper is "arriving" (c12PaperReady), never a made-up one.
import physPinned from "./c12PhysPaperIds.json";
// BIO-PRODUCT-1: the Biology (044) pins, the same shape (key "TS12B-CT-01", family "c12-bio"). `{}` until the papers lane lands: every
// Biology paper is "arriving".
import bioPinned from "./c12BioPaperIds.json";

const ALL: C12PaperIds = {
  ...(pinned as unknown as C12PaperIds),
  ...(chemPinned as unknown as C12PaperIds),
  ...(physPinned as unknown as C12PaperIds),
  ...(bioPinned as unknown as C12PaperIds),
};

export type C12PaperDef = (C12ChapterTestDef | C12FullPaperDef) & { kind: "chapter" | "mock" };

/** The catalogue entry of a product's chapter test / full paper number n, or null. */
export function c12PaperDef(product: C12Product, kind: "chapter" | "mock", n: number): C12PaperDef | null {
  const list = kind === "chapter" ? c12ChapterTests(product) : c12FullPapers(product);
  const def = Number.isInteger(n) ? list.find((d) => d.number === n) : undefined;
  return def ? { ...def, kind } : null;
}

export function c12PinnedSpec(key: string) {
  return ALL[key] ?? null;
}

/** CHEM-PRODUCT-1: is this catalogue paper pinned (its questions exist)? A Chemistry paper is not until CHEM-PAPERS lands. */
export function c12PaperReady(def: { key: string; family: string }): boolean {
  const spec = ALL[def.key];
  return !!spec && spec.family === def.family && spec.ids.length > 0 && spec.ids.length === spec.sections.length;
}

/** CHEM-PRODUCT-1: how many of a product's 80 papers are pinned (0 = the whole series is still arriving). */
export function c12ReadyCount(product: C12Product): number {
  return [...c12ChapterTests(product), ...c12FullPapers(product)].filter(c12PaperReady).length;
}

/**
 * CHEM-PRODUCT-1: the Chemistry bank, from CHEM-INFRA's `src/data/questionBanks/class12/chemistry/index.ts` (export
 * `class12ChemistryBank`). Read through import.meta.glob so this file builds before that folder exists (then: no rows, no papers).
 */
const CHEM_BANK = import.meta.glob<{ class12ChemistryBank?: readonly CanonicalQuestion[] }>("../../data/questionBanks/class12/chemistry/index.ts");

/** Lazily load a product's Class 12 bank (its own chunk; the Test Series page itself never loads it). */
export async function loadC12Bank(product: C12Product): Promise<readonly CanonicalQuestion[]> {
  if (product === "standard") return (await import("../../data/questionBanks/class12/maths/index")).class12MathsBank;
  if (product === "chemistry") {
    const load = Object.values(CHEM_BANK)[0];
    return load ? ((await load()).class12ChemistryBank ?? []) : [];
  }
  // PHYS-PRODUCT-1: the Physics bank (PHYS-INFRA-1's `src/data/questionBanks/class12/physics/index.ts`, export `class12PhysicsBank`), its
  // own lazy chunk like the Maths banks. Its rows carry the CanonicalQuestion fields the paper reads (C12PRow, chapters.ts).
  if (product === "physics") return (await import("../../data/questionBanks/class12/physics/index")).class12PhysicsBank;
  // BIO-PRODUCT-1: the Biology bank likewise, its own lazy chunk.
  if (product === "biology") return (await import("../../data/questionBanks/class12/biology/index")).class12BiologyBank;
  return (await import("../../data/questionBanks/class12/applied-maths/index")).class12AppliedMathsBank;
}

/** CHEM-PRODUCT-1: the paper's subject as the grade request names it ("Maths" for both Maths products, "Chemistry").
 *  PHYS-PRODUCT-1: "Physics" for 042 (PR #2213's note: the grader's Physics rules key on the server stamp, this keeps the request honest).
 *  BIO-PRODUCT-1: "Biology" for 044. */
const subjectOf = (product: C12Product): string => (product === "chemistry" ? "Chemistry" : product === "physics" ? "Physics" : product === "biology" ? "Biology" : "Maths");

export interface C12ResolvedPaper {
  def: C12PaperDef;
  paper: PersistedWorksheet;
  /** Pinned ids the bank no longer holds (left out, never replaced). */
  missingIds: string[];
}

/** PHYS-GRADER-1: `{ solutionFigureSpec }` for a row that carries a non-empty one (Class 12 Physics), else `{}`. */
function figureSpecOf(q: CanonicalQuestion): { solutionFigureSpec?: string } {
  const spec = (q as CanonicalQuestion & { solutionFigureSpec?: unknown }).solutionFigureSpec;
  return typeof spec === "string" && spec.trim() ? { solutionFigureSpec: spec } : {};
}

/**
 * C12-PAPER-VERSION-1 - ONE bank row as a question of a paper of `product`, filed in `section` (the pinned slot). Shared by the live
 * build (resolveC12Paper) and the reopened sheet of a sitting whose id a later re-pin swapped out (storedPaperGradedSheet), so an
 * old question prints exactly as the live runner printed it.
 */
export function c12PaperQuestion(
  product: C12Product,
  q: CanonicalQuestion,
  section: string,
  qNumber: number,
  titles: ReadonlyMap<string, string> = new Map(C12_CHAPTERS[product].map((c) => [c.key, c.title])),
): PersistedWorksheetQuestion {
  return {
    qNumber,
    id: String(q.id),
    subject: subjectOf(product),
    topicKey: q.topicKey,
    topicLabel: titles.get(q.topicKey) ?? q.topicKey,
    section,
    marks: Number(q.marks) || 0,
    questionText: q.questionText,
    ...(Array.isArray(q.options) && q.options.length > 0 ? { options: [...q.options] } : {}),
    ...(Array.isArray(q.solutionSteps) ? { solutionSteps: [...q.solutionSteps] } : {}),
    ...(q.finalAnswer !== undefined ? { finalAnswer: q.finalAnswer } : {}),
    ...(q.answer !== undefined ? { answer: q.answer } : {}),
    // PHYS-GRADER-1: a Physics row's model-answer figure spec travels to the grader (chapterTestQuestionInput); a Biology row's too
    // (BIO-PRODUCT-1; the grader shows it only on a Physics paper today).
    ...figureSpecOf(q),
    // CHIPS-2027-1: a board row's own paper (year + set code) travels with it, only where the bank has it, so the printed
    // paper and the "Asked in" chip can name the set ("Asked in 2023 (Set 56/1/1) · 2024").
    ...(q.pyqYear ? { pyqYear: q.pyqYear } : {}),
    ...((q as { pyqSet?: string | number }).pyqSet ? { pyqSet: (q as { pyqSet?: string | number }).pyqSet } : {}),
    // CHEM-SECTION-LABELS-1: the section the scorecard and graded sheet file this question under. Maths: the bank row's own
    // letter (= its slot). Chemistry: the PRINTED 043 letter (the pinned slot; the bank stores D 5-mark long / E 4-mark case
    // and c12Papers.guard pins c12RowSection(row) === slot), so the "By section" table agrees with the paper the student sat.
    // PHYS-PRODUCT-1: Physics prints the same D / E as Chemistry (its bank stores the same slot letters), so the same rule. BIO-PRODUCT-1: Biology too.
    bankSection: c12IsScienceProduct(product) ? section : String(q.section),
    format: String(q.format),
  };
}

/**
 * The paper for `def`, its worksheetId = the manifest prefix + `tail` (the caller mints the tail; tests pass a fixed one).
 * Returns null when the paper has no pinned entry or the entry's family does not match the product.
 */
export function resolveC12Paper(def: C12PaperDef, bank: readonly CanonicalQuestion[], tail: string, createdAt: string): C12ResolvedPaper | null {
  const spec = ALL[def.key];
  if (!spec || spec.family !== def.family || spec.ids.length !== spec.sections.length) return null;
  const byId = new Map(bank.map((q) => [String(q.id), q]));
  const titles = new Map(C12_CHAPTERS[def.product].map((c) => [c.key, c.title]));
  const questions: PersistedWorksheetQuestion[] = [];
  const missingIds: string[] = [];
  spec.ids.forEach((id, i) => {
    const q = byId.get(id);
    if (!q) {
      missingIds.push(id);
      return;
    }
    questions.push(c12PaperQuestion(def.product, q, spec.sections[i], questions.length + 1, titles));
  });
  const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
  return {
    def,
    missingIds,
    paper: {
      worksheetId: `${def.worksheetIdPrefix}${tail}`,
      createdAt,
      title: def.title,
      subject: subjectOf(def.product),
      grade: "12",
      sectionFilter: "All",
      totalMarks,
      questions,
      code: def.paperCode,
      name: def.title,
    },
  };
}

/** What a grade request names for a paper: its worksheetId and the written (Sections B-E) questions, in the Class 10 field shape. */
export function c12GradeRequestBody(paper: PersistedWorksheet) {
  const written = paper.questions.filter((q) => q.section !== "A");
  return {
    worksheetId: paper.worksheetId,
    paperKey: paper.worksheetId,
    questions: written.map((q) => ({ ...worksheetQuestionInput(q), questionId: q.id })),
  };
}
