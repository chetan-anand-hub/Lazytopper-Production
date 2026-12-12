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
import { C12_CHAPTERS, c12ChapterTests, c12FullPapers, type C12ChapterTestDef, type C12FullPaperDef, type C12Product } from "./c12Catalogue";
import type { C12PaperIds } from "./c12Manifest";
import pinned from "./c12PaperIds.json";

const ALL = pinned as unknown as C12PaperIds;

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

/** Lazily load a product's Class 12 bank (its own chunk; the Test Series page itself never loads it). */
export async function loadC12Bank(product: C12Product): Promise<readonly CanonicalQuestion[]> {
  if (product === "standard") return (await import("../../data/questionBanks/class12/maths/index")).class12MathsBank;
  return (await import("../../data/questionBanks/class12/applied-maths/index")).class12AppliedMathsBank;
}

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
    questions.push({
      qNumber: questions.length + 1,
      id,
      subject: "Maths",
      topicKey: q.topicKey,
      topicLabel: titles.get(q.topicKey) ?? q.topicKey,
      section: spec.sections[i],
      marks: Number(q.marks) || 0,
      questionText: q.questionText,
      ...(Array.isArray(q.options) && q.options.length > 0 ? { options: [...q.options] } : {}),
      ...(Array.isArray(q.solutionSteps) ? { solutionSteps: [...q.solutionSteps] } : {}),
      ...(q.finalAnswer !== undefined ? { finalAnswer: q.finalAnswer } : {}),
      ...(q.answer !== undefined ? { answer: q.answer } : {}),
      bankSection: String(q.section),
      format: String(q.format),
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
      subject: "Maths",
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
