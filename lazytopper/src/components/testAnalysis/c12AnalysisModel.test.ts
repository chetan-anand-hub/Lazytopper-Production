import { describe, it, expect } from "vitest";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { SessionPerQuestionPayload, SessionRecord } from "../../services/sessionRecords";
import { C12_CHAPTERS } from "../../lib/testSeriesC12/c12Catalogue";
import {
  analyseC12History,
  analyseC12Test,
  c12ProductOfWorksheetId,
  c12TakenNumbers,
  c12WeakestChapters,
  c12WeekPlan,
  knowledgeGapMarks,
} from "./c12AnalysisModel";

const [CH_A, CH_B] = C12_CHAPTERS.standard.map((c) => c.key);
const APP_CH = C12_CHAPTERS.applied[0].key;
const row = (id: string, topicKey: string): CanonicalQuestion =>
  ({ id, topicKey, questionText: `Q ${id}`, solutionSteps: ["step 1", "step 2"], finalAnswer: "42" }) as unknown as CanonicalQuestion;
const BANK = new Map<string, CanonicalQuestion>(
  [row("S-A1", CH_A), row("S-A2", CH_A), row("S-B1", CH_B), row("S-B2", CH_B), row("C12M-CH-001", CH_B), row("A-1", APP_CH)].map((q) => [String(q.id), q]),
);
const lost = (type: "conceptual" | "calculation" | "silly" | "presentation" | "unattempted" | "untyped", n: number) => ({
  conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, [type]: n,
});
const g = (qNumber: number, awarded: number, total: number, byType?: ReturnType<typeof lost>): WorksheetQuestionGrade => ({
  qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded,
  annotatedSteps: [{ status: awarded > 0 ? "correct" : "incorrect" } as never],
  ...(byType ? { marksLostByType: byType } : {}),
});
const resp = (results: WorksheetQuestionGrade[]): WorksheetGradeResponse => ({
  ok: true, results, totalQuestions: results.length, gradedCount: results.length, pendingCount: 0,
  gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 0,
});

describe("C12-ANALYSIS-1 model", () => {
  it("product of a worksheetId: Standard / Applied / Class 10 never", () => {
    expect(c12ProductOfWorksheetId("ct-c12s-01--x")).toBe("standard");
    expect(c12ProductOfWorksheetId("fm-c12a-07--x")).toBe("applied");
    expect(c12ProductOfWorksheetId("ws-123")).toBeNull();
  });

  it("knowledge-gap marks: conceptual only; careless, technique, untyped and not-attempted are 0", () => {
    expect(knowledgeGapMarks(g(1, 1, 5, lost("conceptual", 4)))).toBe(4);
    expect(knowledgeGapMarks(g(1, 1, 5, lost("calculation", 4)))).toBe(0);
    expect(knowledgeGapMarks(g(1, 1, 5, lost("presentation", 4)))).toBe(0);
    expect(knowledgeGapMarks(g(1, 0, 1, lost("untyped", 1)))).toBe(0);
    expect(knowledgeGapMarks({ ...g(1, 0, 5), revealedAnswer: true })).toBe(0);
  });

  it("weakest chapters rank by knowledge gaps; a careless-only chapter is never weak; challenge rows and other products are kept out", () => {
    const cur = analyseC12Test(
      { product: "standard", worksheetId: "ct-c12s-01--now", title: "Now", surface: "chapter-test", gradedAt: 9, response: resp([
        g(1, 1, 5, lost("conceptual", 4)), g(2, 3, 5, lost("conceptual", 2)), // CH_A: 6 knowledge-gap marks
        g(3, 0, 5, lost("calculation", 5)), g(4, 0, 5, lost("silly", 5)), // CH_B: careless only
        g(5, 0, 5, lost("conceptual", 5)), // challenge row: out of the ranking
      ]), questionIds: ["S-A1", "S-A2", "S-B1", "S-B2", "C12M-CH-001"] },
      BANK,
    );
    const weak = c12WeakestChapters("standard", cur, ["ct-c12s-01--now"]);
    expect(weak.map((w) => w.chapter)).toEqual([CH_A]);
    expect(weak[0].knowledgeMarks).toBe(6);
    expect(weak[0].testTo).toMatch(/^\/class-12\/maths\/[^/]+\/test-series\/ct\/2$/); // test 1 already sat -> paper 2
    // an Applied worksheet never enters a Standard analysis
    expect(analyseC12Test({ product: "standard", worksheetId: "ct-c12a-01--x", title: "", surface: "chapter-test", gradedAt: 1, response: resp([g(1, 0, 5)]), questionIds: ["A-1"] }, BANK)).toEqual([]);
  });

  it("history: only the product's graded CT/FM records, Class 10 and Applied skipped", () => {
    const rec = (id: string, worksheetId: string): SessionRecord =>
      ({ id, worksheetId, surface: "chapter-test", title: id, subject: "maths", topicKeys: [], questionIds: ["S-A1"], status: "graded", gradedAt: 1, perQuestionRef: `ct:${id}` }) as unknown as SessionRecord;
    const pay = (id: string): SessionPerQuestionPayload => ({ ref: `ct:${id}`, response: resp([g(1, 0, 5, lost("conceptual", 5))]) }) as unknown as SessionPerQuestionPayload;
    const rows = analyseC12History("standard", [rec("CT-C12S-01-S1", "ct-c12s-01--a"), rec("CT-C12A-01-S1", "ct-c12a-01--b"), rec("CT-M-REAL-01", "ws-10")], [pay("CT-C12S-01-S1"), pay("CT-C12A-01-S1"), pay("CT-M-REAL-01")], BANK);
    expect(rows.map((r) => r.worksheetId)).toEqual(["ct-c12s-01--a"]);
    expect(rows[0].chapter).toBe(CH_A);
    expect(rows[0].bankSteps).toEqual(["step 1", "step 2"]);
  });

  it("week plan: every task is a Class 12 destination of the product (or the notebook on the page)", () => {
    const weak = [{ chapter: CH_A, label: "A", awarded: 1, total: 10, pct: 10, knowledgeMarks: 6, testTo: "/class-12/maths/standard/test-series/ct/2" }];
    const plan = c12WeekPlan({ product: "standard", weakest: weak, notebookCount: 3, takenWorksheetIds: ["fm-c12s-01--x"] });
    expect(plan.map((t) => t.key)).toEqual(["chapter-test", "notebook", "full-paper"]);
    for (const t of plan) if (t.to) expect(t.to.startsWith("/class-12/")).toBe(true);
    expect(plan[2].to).toMatch(/\/fm\/2$/);
    expect(c12WeekPlan({ product: "standard", weakest: [], notebookCount: 0, takenWorksheetIds: [] })).toEqual([]);
  });
  it("CHEM-SECTION-LABELS-1: a sat Chemistry paper counts as taken (tag c, not Applied a), so the plan offers the next paper", () => {
    expect([...c12TakenNumbers("chemistry", "mock", ["fm-c12c-01--x", "fm-c12a-02--x"])]).toEqual([1]);
    expect([...c12TakenNumbers("applied", "mock", ["fm-c12c-01--x", "fm-c12a-02--x"])]).toEqual([2]);
    expect([...c12TakenNumbers("chemistry", "chapter", ["ct-c12c-03--x"])]).toEqual([3]);
    const plan = c12WeekPlan({ product: "chemistry", weakest: [], notebookCount: 9, takenWorksheetIds: ["fm-c12c-01--x"] });
    const full = plan.find((t) => t.key === "full-paper");
    expect(full?.to).toMatch(/\/class-12\/chemistry\/test-series\/fm\/2$/);
  });
});
