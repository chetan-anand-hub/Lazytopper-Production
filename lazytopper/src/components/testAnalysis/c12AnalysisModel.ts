// src/components/testAnalysis/c12AnalysisModel.ts
//
// C12-ANALYSIS-1 — the TS-ANALYSIS-1 after-test analysis for a Class 12 Test Series paper (owner ruling 13 Dec 2026: "even class
// 12th tests series should have it"). Same panel, same design; fed ONLY from Class 12 records (sessionRecordsC12) and the product's
// own Class 12 bank. DISPLAY + ROUTING ONLY: nothing is graded, re-marked or written; no Mistake Intelligence store is read or
// created (Class 12 MI comes later with the full Class 12 product).
//
//   - A product's history only: Standard (041) and Applied (241) are never mixed (worksheetId prefix `-c12s-` / `-c12a-`).
//   - Weak = KNOWLEDGE GAP marks (conceptual). Careless (calculation / silly) and exam technique (presentation) never make a chapter
//     weak; marks lost with no recorded reason (an option pick) are not called a knowledge gap either (owner rule, 13 Dec).
//   - Not attempted / not graded is never a mistake (the Class 10 `analyseTest` rules, reused unchanged).
//   - Challenge rows (`-CH-` ids / flagged) are kept out of the ranking.
//   - Every plan task points at a Class 12 destination; never a Class 10 page or offer.
// PURE: no React, no storage, no clock.

import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { SessionPerQuestionPayload, SessionRecord } from "../../services/sessionRecords";
import { effectiveTypeCounts, isGradedQuestion, marksLostToWork, questionMarksLost } from "../../lib/mistakeDisplay";
import { isChallengeRow } from "../../lib/testSeriesC12/c12Eligibility";
import { C12_CHAPTERS, C12_TAG, c12ChapterTests, c12FullPapers, type C12Product } from "../../lib/testSeriesC12/c12Catalogue";
import { c12PaperPath } from "../../lib/testSeriesC12/c12Products";
import { isUnattemptedLoss, MIN_CHAPTER_MARKS, missedOnly, type AnalysedQuestion, type AnalysisSurface } from "./testAnalysisModel";

/** A Class 12 graded question: the Class 10 row shape plus its knowledge-gap marks and what the notebook opens. */
export interface C12AnalysedQuestion extends AnalysedQuestion {
  /** Marks lost to a KNOWLEDGE GAP (conceptual) on this question; 0 when careless / technique / reason not recorded. */
  knowledgeMarks: number;
  questionText: string | null;
  /** The server's step-marked solution when the grade carried one (written questions). */
  modelSolution: WorksheetQuestionGrade["modelSolution"] | null;
  /** The bank row's own solution steps + final answer (every question). */
  bankSteps: string[];
  finalAnswer: string | null;
}

/** Which product a Class 12 worksheetId belongs to (`ct-c12s-..` / `fm-c12a-..`), or null for anything else (incl. Class 10). */
export function c12ProductOfWorksheetId(worksheetId: string | null | undefined): C12Product | null {
  const m = /^(?:ct|fm)-c12([sacpb])-/.exec(String(worksheetId ?? "")); // PHYS-PRODUCT-1: + p (Physics 042); BIO-PRODUCT-1: + b (Biology 044)
  return m ? (m[1] === "s" ? "standard" : m[1] === "c" ? "chemistry" : m[1] === "p" ? "physics" : m[1] === "b" ? "biology" : "applied") : null;
}

/** Knowledge-gap marks of ONE graded question (owner rule: weak = knowledge gaps only). */
export function knowledgeGapMarks(r: WorksheetQuestionGrade): number {
  if (!isGradedQuestion(r) || isUnattemptedLoss(r)) return 0;
  const m = questionMarksLost(r);
  if (m) return m.conceptual;
  // A count-only grade: its loss is a knowledge gap only when the grader typed it conceptual and nothing else.
  const c = effectiveTypeCounts(r);
  return c.conceptual > 0 && c.calculation + c.silly + c.presentation === 0 ? marksLostToWork(r) : 0;
}

export interface C12TestSource {
  product: C12Product;
  worksheetId: string;
  title: string;
  surface: AnalysisSurface;
  gradedAt: number;
  response: WorksheetGradeResponse;
  questionIds: readonly string[];
}

const chapterTitles = (product: C12Product) => new Map(C12_CHAPTERS[product].map((c) => [c.key, c.title]));

/** Every GRADED question of one Class 12 test, its chapter read from the product's own bank row. */
export function analyseC12Test(src: C12TestSource, bank: ReadonlyMap<string, CanonicalQuestion>): C12AnalysedQuestion[] {
  if (c12ProductOfWorksheetId(src.worksheetId) !== src.product) return [];
  const results = Array.isArray(src.response?.results) ? src.response.results : [];
  const idsAligned = src.questionIds.length === results.length;
  const titles = chapterTitles(src.product);
  const out: C12AnalysedQuestion[] = [];
  for (const r of results) {
    if (!isGradedQuestion(r)) continue;
    const rawId = idsAligned ? src.questionIds[r.qNumber - 1] : undefined;
    const id = rawId ? String(rawId) : null;
    const row = id ? bank.get(id) ?? null : null;
    const chapter = row && titles.has(String(row.topicKey)) ? String(row.topicKey) : null;
    const awarded = Number(r.marksAwarded) || 0;
    const total = Number(r.totalMarks) || 0;
    const miss = total <= 0 || awarded >= total ? null : awarded > 0 ? "partial" : isUnattemptedLoss(r) ? "not-attempted" : "wrong";
    out.push({
      worksheetId: src.worksheetId,
      testTitle: src.title,
      surface: src.surface,
      // CHEM-PRODUCT-1: the analysed row carries the PAPER's subject (Chemistry 043 -> "Chemistry"), never a hard-coded Maths.
      subject: src.product === "chemistry" ? "Chemistry" : src.product === "physics" ? "Physics" : src.product === "biology" ? "Biology" : "Maths", // PHYS-PRODUCT-1: + Physics; BIO-PRODUCT-1: + Biology
      gradedAt: src.gradedAt,
      qNumber: r.qNumber,
      id,
      chapter,
      chapterLabel: chapter ? titles.get(chapter) ?? chapter : null,
      subtopic: row?.subtopic ? String(row.subtopic).trim() || null : null,
      awarded,
      total,
      miss,
      knowledgeMarks: knowledgeGapMarks(r),
      questionText: row?.questionText ? String(row.questionText) : null,
      modelSolution: r.modelSolution ?? null,
      bankSteps: Array.isArray(row?.solutionSteps) ? row!.solutionSteps!.map(String) : [],
      finalAnswer: row?.finalAnswer != null ? String(row.finalAnswer) : null,
    });
  }
  return out;
}

/** The product's graded Class 12 chapter tests / full papers (another product's, and any Class 10 record, are skipped). */
export function analyseC12History(
  product: C12Product,
  records: readonly SessionRecord[],
  payloads: readonly SessionPerQuestionPayload[],
  bank: ReadonlyMap<string, CanonicalQuestion>,
  excludeWorksheetId?: string | null,
): C12AnalysedQuestion[] {
  const byRef = new Map<string, SessionPerQuestionPayload>();
  for (const p of payloads) if (p && typeof p.ref === "string") byRef.set(p.ref, p);
  const seen = new Set<string>();
  const out: C12AnalysedQuestion[] = [];
  for (const rec of records) {
    if (rec.surface !== "chapter-test" && rec.surface !== "full-mock") continue;
    if (rec.status === "pending-upload") continue;
    if (c12ProductOfWorksheetId(rec.worksheetId) !== product) continue;
    if (excludeWorksheetId && rec.worksheetId === excludeWorksheetId) continue;
    if (seen.has(rec.id)) continue;
    seen.add(rec.id);
    const payload = byRef.get(rec.perQuestionRef);
    if (!payload?.response) continue;
    out.push(
      ...analyseC12Test(
        {
          product,
          worksheetId: rec.worksheetId,
          title: rec.title || rec.id,
          surface: rec.surface,
          gradedAt: Number(rec.gradedAt) || 0,
          response: payload.response,
          questionIds: Array.isArray(rec.questionIds) ? rec.questionIds : [],
        },
        bank,
      ).map((r) => ({ ...r, recordId: rec.id })),
    );
  }
  return out;
}

export interface C12WeakChapter {
  chapter: string;
  label: string;
  awarded: number;
  total: number;
  pct: number;
  knowledgeMarks: number;
  /** The next Class 12 chapter test of this chapter (one not yet sat, else its first). */
  testTo: string;
}

/** The chapter tests (1-based numbers) of a product that cover `chapter`. */
export function c12ChapterTestsOf(product: C12Product, chapter: string): number[] {
  return c12ChapterTests(product)
    .filter((d) => d.topicKeys.includes(chapter))
    .map((d) => d.number);
}

/** Numbers of the product's papers of a kind that the worksheetIds show as sat. */
export function c12TakenNumbers(product: C12Product, kind: "chapter" | "mock", worksheetIds: Iterable<string>): Set<number> {
  const tag = C12_TAG[product]; // CHEM-SECTION-LABELS-1: Chemistry is "c" (was read as Applied "a", so no Chemistry paper counted as taken)
  const re = new RegExp(`^${kind === "chapter" ? "ct" : "fm"}-c12${tag}-(\\d+)--`);
  const out = new Set<number>();
  for (const id of worksheetIds) {
    const m = re.exec(String(id));
    if (m) out.add(Number(m[1]));
  }
  return out;
}

const isChallengeId = (id: string | null) => id !== null && isChallengeRow({ id } as CanonicalQuestion);

/**
 * The 3 weakest chapters of ONE product, by KNOWLEDGE-GAP marks over attempted marks (owner rule). A chapter needs
 * MIN_CHAPTER_MARKS attempted marks and at least one knowledge-gap mark; careless and exam-technique losses never qualify it.
 */
export function c12WeakestChapters(
  product: C12Product,
  rows: readonly C12AnalysedQuestion[],
  takenWorksheetIds: Iterable<string>,
  limit = 3,
  minMarks = MIN_CHAPTER_MARKS,
): C12WeakChapter[] {
  const taken = c12TakenNumbers(product, "chapter", takenWorksheetIds);
  const byKey = new Map<string, { chapter: string; label: string; awarded: number; total: number; knowledgeMarks: number }>();
  for (const r of rows) {
    if (r.miss === "not-attempted" || !r.chapter || r.total <= 0 || isChallengeId(r.id)) continue;
    if (c12ProductOfWorksheetId(r.worksheetId) !== product) continue;
    const b = byKey.get(r.chapter) ?? { chapter: r.chapter, label: r.chapterLabel ?? r.chapter, awarded: 0, total: 0, knowledgeMarks: 0 };
    b.awarded += r.awarded;
    b.total += r.total;
    b.knowledgeMarks += r.knowledgeMarks;
    byKey.set(r.chapter, b);
  }
  return [...byKey.values()]
    .filter((b) => b.total >= minMarks && b.knowledgeMarks > 0)
    .sort((a, b) => b.knowledgeMarks / b.total - a.knowledgeMarks / a.total || b.knowledgeMarks - a.knowledgeMarks || a.label.localeCompare(b.label))
    .slice(0, limit)
    .map((b) => {
      const tests = c12ChapterTestsOf(product, b.chapter);
      const n = tests.find((t) => !taken.has(t)) ?? tests[0];
      return {
        ...b,
        knowledgeMarks: Math.round(b.knowledgeMarks * 100) / 100,
        pct: Math.round((b.awarded / b.total) * 100),
        testTo: n ? c12PaperPath(product, "chapter", n) : c12PaperPath(product, "chapter", 1),
      };
    });
}

/** Class 12 notebook rows: attempted lost-marks questions of the product (the Class 10 notebook filters run on top). */
export function c12NotebookCount(rows: readonly C12AnalysedQuestion[]): number {
  return missedOnly(rows).filter((r) => r.miss !== "not-attempted").length;
}

export interface C12PlanTask {
  key: "chapter-test" | "full-paper" | "notebook";
  text: string;
  /** A Class 12 route, or null = the notebook on this page. */
  to: string | null;
}

/** This week's plan: 3 tasks, every one a Class 12 destination of the same product. */
export function c12WeekPlan(args: {
  product: C12Product;
  weakest: readonly C12WeakChapter[];
  notebookCount: number;
  takenWorksheetIds: Iterable<string>;
}): C12PlanTask[] {
  const tasks: C12PlanTask[] = [];
  const w = args.weakest[0];
  if (w) tasks.push({ key: "chapter-test", text: `Chapter Test: ${w.label} (your weakest, ${w.knowledgeMarks} marks lost to knowledge gaps)`, to: w.testTo });
  if (args.notebookCount > 0) {
    const n = args.notebookCount;
    tasks.push({ key: "notebook", text: `Go through your mistake notebook (${n} question${n === 1 ? "" : "s"}) with the model answers`, to: null });
  }
  if (tasks.length === 0) return [];
  const taken = c12TakenNumbers(args.product, "mock", args.takenWorksheetIds);
  const next = c12FullPapers(args.product).find((d) => !taken.has(d.number));
  if (next) tasks.push({ key: "full-paper", text: `Full-Length Paper ${next.number} of ${c12FullPapers(args.product).length}`, to: c12PaperPath(args.product, "mock", next.number) });
  if (tasks.length < 3 && args.weakest[1]) {
    const w2 = args.weakest[1];
    tasks.push({ key: "chapter-test", text: `Chapter Test: ${w2.label} (${w2.knowledgeMarks} marks lost to knowledge gaps)`, to: w2.testTo });
  }
  return tasks.slice(0, 3);
}
