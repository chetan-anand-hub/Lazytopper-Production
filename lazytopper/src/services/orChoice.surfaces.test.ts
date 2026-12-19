// TS-OR-CHOICE-1 - every grading call a Class 12 Test Series paper can make (Chapter Test and Full Mock: the upload, "mark it on your
// photo", "upload the missing page") sends an internal choice the right way and reads the reply as ONE row per choice. The grader is
// mocked: it "finds" an answer only for the question ids in `answered`, scoring them `scoreOf[id]`.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WorksheetQuestionGrade } from "../ai/aiClient";

type Sent = { questions: Array<{ qNumber: number; questionId?: string; orOf?: number; questionText: string }>; uploads?: Array<{ qNumber: number }> };
const grader = vi.hoisted(() => ({
  sent: [] as Sent[],
  answered: new Set<string>(),
  scoreOf: {} as Record<string, number>,
}));
vi.mock("../ai/aiClient", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../ai/aiClient")>();
  return {
    ...actual,
    gradeWorksheet: vi.fn(async (req: Sent) => {
      grader.sent.push(req);
      const results: WorksheetQuestionGrade[] = req.questions.map((q) => {
        const id = String(q.questionId);
        if (!grader.answered.has(id)) return { qNumber: q.qNumber, couldNotRead: true, totalMarks: 3, note: "not found on the uploaded pages" };
        const m = grader.scoreOf[id] ?? 3;
        return {
          qNumber: q.qNumber, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: m, percentage: 0,
          annotatedSteps: [{ step: "s", status: "correct", marksAwarded: m, marksAvailable: 3, comment: "", studentWork: `work ${id}` } as never],
          mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: `graded ${id}`,
        };
      });
      const g = results.filter((r) => !r.couldNotRead);
      return {
        ok: true, worksheetId: "x", results, totalQuestions: results.length, gradedCount: g.length, pendingCount: results.length - g.length,
        gradedMarksAwarded: g.reduce((s, r) => s + (r.marksAwarded ?? 0), 0), gradedMarksTotal: g.length * 3, worksheetTotalMarks: results.length * 3, summary: "",
      };
    }),
  };
});

import { gradeChapterTestUpload, gradeChapterTestMissingPage, markChapterTestQuestion } from "./chapterTestGradeService";
import { gradeFullMockMissingPage, gradeFullMockUpload, markFullMockQuestion } from "./fullMockGradeService";

const base = { subject: "Chemistry", topicKey: "c12-chem-solutions", topicLabel: "Solutions", section: "C", marks: 3 };
const questions = [
  { ...base, qNumber: 1, id: "A-1", section: "A", marks: 1, questionText: "mcq", options: ["a", "b"], answer: "a" },
  { ...base, qNumber: 2, id: "P-2", questionText: "Primary two.", orAlternative: { ...base, id: "ALT-2", questionText: "Alternative two." } },
  { ...base, qNumber: 3, id: "P-3", questionText: "Plain three." },
];
const paperOf = (worksheetId: string) => ({ worksheetId, createdAt: "x", title: "T", subject: "Chemistry", grade: "12", sectionFilter: "All", totalMarks: 7, questions, code: "C", name: "T" }) as never;
const objective = { results: [{ qNumber: 1, awarded: 1, total: 1 }], awarded: 1, total: 1, answeredCount: 1, totalQuestions: 1 } as never;
const subjectiveQuestions = questions.slice(1) as never;
const upload = { imageBase64: "x", imageMimeType: "application/pdf" };
const image = { imageBase64: "img", imageMimeType: "image/jpeg" };

beforeEach(() => {
  grader.sent.length = 0;
  grader.answered = new Set();
  grader.scoreOf = {};
});

const SURFACES = [
  { name: "Chapter Test", worksheetId: "ct-c12c-01--t", grade: () => gradeChapterTestUpload({ user: null, paper: paperOf("ct-c12c-01--t"), code: "CT-C-01", subject: "science", topicKey: "c12-chem-solutions", objective, subjectiveQuestions, upload }) },
  { name: "Full Mock (Test Series full paper)", worksheetId: "fm-c12c-01--t", grade: () => gradeFullMockUpload({ user: null, paper: paperOf("fm-c12c-01--t"), code: "FM-C-01", subject: "science", objective, subjectiveQuestions, upload }) },
] as const;

describe.each(SURFACES)("$name: the upload", ({ grade }) => {
  it("sends both options of the choice (the alternative with its own id, orOf 2) and nothing else extra", async () => {
    grader.answered = new Set(["ALT-2", "P-3"]);
    await grade();
    expect(grader.sent[0].questions.map((q) => [q.qNumber, q.questionId, q.orOf ?? null])).toEqual([[2, "P-2", null], [102, "ALT-2", 2], [3, "P-3", null]]);
  });
  it("only the alternative answered: Q2 is graded as the alternative; the first option is never 'Not attempted' or a 0", async () => {
    grader.answered = new Set(["ALT-2", "P-3"]);
    grader.scoreOf = { "ALT-2": 2 };
    const out = await grade();
    const rows = out.response.results;
    expect(rows.map((r) => r.qNumber)).toEqual([1, 2, 3]);
    expect(rows[1]).toMatchObject({ marksAwarded: 2, orChoice: { graded: "alternative", bothAttempted: false } });
    expect(rows.some((r) => r.notFoundOnPages)).toBe(false);
    expect(out.response.gradedMarksAwarded).toBe(1 + 2 + 3);
    expect(out.miOutcomes).toEqual([]); // Class 12 never feeds Class 10 MI (C12-TS-RUNNER-1); the merged rows are what any MI would read
  });
  it("both answered: the higher score is kept, flagged, never added", async () => {
    grader.answered = new Set(["P-2", "ALT-2", "P-3"]);
    grader.scoreOf = { "P-2": 2.5, "ALT-2": 1 };
    const out = await grade();
    expect(out.response.results[1]).toMatchObject({ qNumber: 2, marksAwarded: 2.5, orChoice: { graded: "primary", bothAttempted: true } });
    expect(out.response.gradedMarksAwarded).toBe(1 + 2.5 + 3);
    expect(out.response.results).toHaveLength(3);
  });
  it("neither answered: ONE 'Not attempted · 0' row for Q2 (the paper's own rule), not two", async () => {
    grader.answered = new Set(["P-3"]);
    const out = await grade();
    expect(out.response.results.filter((r) => r.qNumber === 2)).toHaveLength(1);
    expect(out.response.results[1]).toMatchObject({ marksAwarded: 0, notFoundOnPages: true });
  });
});

describe("mark it on your photo (one question) and the missing page", () => {
  const alreadyAlt = (worksheetId: string) => ({
    ok: true, worksheetId, totalQuestions: 3, gradedCount: 2, pendingCount: 1, gradedMarksAwarded: 4, gradedMarksTotal: 4, worksheetTotalMarks: 7,
    results: [
      { qNumber: 1, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: 1 },
      { qNumber: 2, couldNotRead: true, totalMarks: 3, note: "handwriting could not be read", orChoice: { graded: "alternative", questionId: "ALT-2", otherQuestionId: "P-2", bothAttempted: false } },
      { qNumber: 3, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: 3 },
    ],
  }) as never;
  it.each([
    ["Chapter Test", () => markChapterTestQuestion({ user: null, paper: paperOf("ct-c12c-01--t"), code: "CT-C-01", subject: "science", topicKey: "c12-chem-solutions", response: alreadyAlt("ct-c12c-01--t"), index: 1, image })],
    ["Full Mock", () => markFullMockQuestion({ user: null, paper: paperOf("fm-c12c-01--t"), code: "FM-C-01", subject: "science", response: alreadyAlt("fm-c12c-01--t"), index: 1, image })],
  ])("%s: a photo of the answered option is marked as THAT option, as ONE question numbered 2 (the bank-mark rule)", async (_n, mark) => {
    grader.answered = new Set(["ALT-2"]);
    const out = (await mark()) as { kind: string; response?: { results: WorksheetQuestionGrade[] } };
    expect(grader.sent[0].questions.map((q) => [q.qNumber, q.questionId])).toEqual([[2, "ALT-2"]]);
    expect(grader.sent[0].uploads?.map((u) => u.qNumber)).toEqual([2]);
    expect(out.kind).toBe("marked");
    expect(out.response?.results[1].orChoice?.graded).toBe("alternative");
  });
  it.each([
    ["Chapter Test", () => gradeChapterTestMissingPage({ user: null, paper: paperOf("ct-c12c-01--t"), code: "CT-C-01", subject: "science", topicKey: "c12-chem-solutions", response: alreadyAlt("ct-c12c-01--t"), indexes: [1], image })],
    ["Full Mock", () => gradeFullMockMissingPage({ user: null, paper: paperOf("fm-c12c-01--t"), code: "FM-C-01", subject: "science", response: alreadyAlt("fm-c12c-01--t"), indexes: [1], image })],
  ])("%s: the missing page sends both options and merges back to one row", async (_n, run) => {
    grader.answered = new Set(["P-2"]);
    grader.scoreOf = { "P-2": 2 };
    const out = (await run()) as { kind: string; response?: { results: WorksheetQuestionGrade[] } };
    expect(grader.sent[0].questions.map((q) => [q.qNumber, q.questionId])).toEqual([[2, "P-2"], [102, "ALT-2"]]);
    expect(out.kind).toBe("merged");
    expect(out.response?.results).toHaveLength(3);
    expect(out.response?.results[1]).toMatchObject({ qNumber: 2, marksAwarded: 2, orChoice: { graded: "primary" } });
  });
});
