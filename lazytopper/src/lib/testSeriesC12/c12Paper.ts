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
import { withOrAlternatives } from "../orChoice";
import { C12_CHAPTERS, c12ChapterTests, c12FullPapers, type C12ChapterTestDef, type C12FullPaperDef, type C12Product } from "./c12Catalogue";
import type { C12PaperIds } from "./c12Manifest";
import pinned from "./c12PaperIds.json";
// CHEM-PRODUCT-1: the Chemistry (043) pins, written by lane CHEM-PAPERS in the SAME shape (key "TS12C-CT-01" -> { ids, sections,
// family: "c12-chem" }). `{}` until the papers land: then every Chemistry paper is "arriving" (c12PaperReady), never a made-up one.
import chemPinned from "./c12ChemPaperIds.json";

const ALL: C12PaperIds = { ...(pinned as unknown as C12PaperIds), ...(chemPinned as unknown as C12PaperIds) };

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
  return (await import("../../data/questionBanks/class12/applied-maths/index")).class12AppliedMathsBank;
}

/** CHEM-PRODUCT-1: the paper's subject as the grade request names it ("Maths" for both Maths products, "Chemistry"). */
const subjectOf = (product: C12Product): string => (product === "chemistry" ? "Chemistry" : "Maths");

export interface C12ResolvedPaper {
  def: C12PaperDef;
  paper: PersistedWorksheet;
  /** Pinned ids the bank no longer holds (left out, never replaced). */
  missingIds: string[];
}

/**
 * The paper for `def`, its worksheetId = the manifest prefix + `tail` (the caller mints the tail; tests pass a fixed one).
 * Returns null when the paper has no pinned entry or the entry's family does not match the product.
 */
export function resolveC12Paper(def: C12PaperDef, bank: readonly CanonicalQuestion[], tail: string, createdAt: string): C12ResolvedPaper | null {
  return resolveC12PaperFrom(def, ALL[def.key], bank, tail, createdAt);
}

/** resolveC12Paper with the pinned entry given (TS-OR-CHOICE-1: so a test can pin a paper with internal choices). PURE. */
export function resolveC12PaperFrom(def: C12PaperDef, spec: C12PaperIds[string] | undefined, bank: readonly CanonicalQuestion[], tail: string, createdAt: string): C12ResolvedPaper | null {
  if (!spec || spec.family !== def.family || spec.ids.length !== spec.sections.length) return null;
  const byId = new Map(bank.map((q) => [String(q.id), q]));
  const titles = new Map(C12_CHAPTERS[def.product].map((c) => [c.key, c.title]));
  const questions: PersistedWorksheetQuestion[] = [];
  const missingIds: string[] = [];
  const asQuestion = (q: CanonicalQuestion, id: string, section: string) => ({
    id,
    subject: subjectOf(def.product),
    topicKey: q.topicKey,
    topicLabel: titles.get(q.topicKey) ?? q.topicKey,
    section,
    marks: Number(q.marks) || 0,
    questionText: q.questionText,
    ...(Array.isArray(q.options) && q.options.length > 0 ? { options: [...q.options] } : {}),
    ...(Array.isArray(q.solutionSteps) ? { solutionSteps: [...q.solutionSteps] } : {}),
    ...(q.finalAnswer !== undefined ? { finalAnswer: q.finalAnswer } : {}),
    ...(q.answer !== undefined ? { answer: q.answer } : {}),
    bankSection: String(q.section),
    format: String(q.format),
  });
  spec.ids.forEach((id, i) => {
    const q = byId.get(id);
    if (!q) {
      missingIds.push(id);
      return;
    }
    // TS-OR-CHOICE-1: the slot's OR alternative (pinned in `or`), when the bank still holds it at the SAME marks. A missing or
    // changed alternative is left out (the question is then asked without a choice), never replaced by another row.
    const altId = spec.or?.[id];
    const alt = altId ? byId.get(altId) : undefined;
    if (altId && (!alt || Number(alt.marks) !== Number(q.marks))) missingIds.push(altId);
    questions.push({
      qNumber: questions.length + 1,
      ...asQuestion(q, id, spec.sections[i]),
      ...(alt && altId && Number(alt.marks) === Number(q.marks) ? { orAlternative: asQuestion(alt, altId, spec.sections[i]) } : {}),
    });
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
    // TS-OR-CHOICE-1: an internal choice sends its alternative too (its own id, under orAltQNumber(n), with orOf: n).
    questions: withOrAlternatives(written).map((q) => ({ ...worksheetQuestionInput(q), questionId: q.id, ...(typeof q.orOf === "number" ? { orOf: q.orOf } : {}) })),
  };
}
