// MISSING-PAGE-1 (owner ruling 10 Dec 2026, "make this for all the surfaces"): an answer NOT FOUND on the pages is "Not attempted · 0"
// on EVERY grading surface — in the total, never a mistake, never fed to Mistake Intelligence; only an UNREADABLE answer stays not
// graded. One test per surface (Chapter Test / Full Mock: notFoundNotAttempted.test.tsx + durableRecordPlan.test.ts FM-M-07).
import { describe, it, expect, vi, beforeEach } from "vitest";

const recordMistakeMock = vi.fn();
const recordAttemptMock = vi.fn();
vi.mock("./mistakeIntelligence", () => ({ recordMistake: (...a: unknown[]) => recordMistakeMock(...a) }));
vi.mock("./practiceInsights", async (orig) => ({ ...(await orig<object>()), recordAttempt: (...a: unknown[]) => recordAttemptMock(...a) }));

import type { CheckSolutionResponse, WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "./worksheetSessionStore";
import { worksheetFinalResponse } from "./paperGradeResponse";
import { buildWorksheetSessionRecord } from "./sessionRecordBuilders";
import { recordWorksheetQuestion } from "./worksheetGradeService";
import { singleCheckToWorksheetResponse } from "./checkImproveGradeService";
import { iqCheckToResponse } from "./importantQuestionsResults";
import { gradeQuickPracticeBatch, type QuickPracticeSavedAnswer } from "./quickPracticeSessionService";
import { isNotFoundNotAttempted, withNotFoundAsNotAttempted } from "../lib/notFoundNotAttempted";
import { isGradedQuestion, isLossOnlyNotAttempted } from "../lib/mistakeDisplay";
import { missingPageSheetLines, missingPageSummary } from "../lib/missingPage";

const USER = { uid: "u1", isLocalSession: false } as never;
const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const NOT_FOUND = "We couldn't find your answer to this question on the uploaded pages, so it has not been marked.";
const graded = (qNumber: number, m: number, total = 3): WorksheetQuestionGrade =>
  ({ qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: m, percentage: 0, annotatedSteps: [{ stepNumber: 1, description: "d", status: "partial", marksAwarded: m, marksDeducted: total - m, mistakeType: "conceptual" }], mistakeSummary: { ...zero, conceptual: 1 }, teacherNote: "" }) as unknown as WorksheetQuestionGrade;
const notFound = (qNumber: number, total = 3) => ({ qNumber, couldNotRead: true, totalMarks: total, note: NOT_FOUND }) as WorksheetQuestionGrade;
const blurry = (qNumber: number, total = 3) => ({ qNumber, couldNotRead: true, totalMarks: total, note: "The photo is too blurry to read" }) as WorksheetQuestionGrade;
const body = (results: WorksheetQuestionGrade[]): WorksheetGradeResponse => {
  const done = results.filter((r) => !r.couldNotRead);
  return { ok: true, worksheetId: "ws-1", results, totalQuestions: results.length, gradedCount: done.length, pendingCount: results.length - done.length, gradedMarksAwarded: done.reduce((s, r) => s + (r.marksAwarded ?? 0), 0), gradedMarksTotal: done.reduce((s, r) => s + r.totalMarks, 0), worksheetTotalMarks: results.reduce((s, r) => s + r.totalMarks, 0), summary: "" };
};

beforeEach(() => {
  vi.clearAllMocks();
  recordMistakeMock.mockResolvedValue({ outcome: "logged", bridged: false });
});

describe("Worksheet", () => {
  const q = (n: number): PersistedWorksheetQuestion => ({ qNumber: n, id: `b${n}`, subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "C", marks: 3, questionText: `Q${n}` } as PersistedWorksheetQuestion);
  const WS: PersistedWorksheet = { worksheetId: "ws-1", createdAt: "x", title: "W", subject: "Maths", grade: "10", sectionFilter: "All", totalMarks: 9, questions: [q(1), q(2), q(3)] };
  it("the page's (and the server's) final response: not found = Not attempted · 0 in the total; blurry stays not graded; record status from it", () => {
    const r = worksheetFinalResponse(WS, body([graded(1, 2), notFound(2), blurry(3)]));
    const nf = r.results[1];
    expect(isNotFoundNotAttempted(nf)).toBe(true);
    expect(isLossOnlyNotAttempted(nf)).toBe(true); // never a mistake type
    expect(isGradedQuestion(r.results[2])).toBe(false);
    expect([r.gradedCount, r.pendingCount, r.gradedMarksAwarded, r.gradedMarksTotal]).toEqual([2, 1, 2, 6]);
    expect(missingPageSummary(r)).toMatchObject({ notFound: [2], unreadable: [3] });
    expect(missingPageSheetLines(r)).toEqual(["Q2 · Not attempted · 0 — no answer found on your pages", "Q3 · Not graded — page could not be read"]);
    const rec = buildWorksheetSessionRecord(WS, r, { code: "WS-M-RN-01", name: "W", kind: "topic", sequence: 1 } as never, "u1");
    expect(rec.marksAwarded).toBe(2);
  });
  it("MI: the not-found row is never fed (no mistake, no attempt); the real answer is", async () => {
    const r = worksheetFinalResponse(WS, body([graded(1, 2), notFound(2)]));
    expect(await recordWorksheetQuestion(USER, WS.worksheetId, WS.questions[1], r.results[1])).toBeNull();
    expect(recordMistakeMock).not.toHaveBeenCalled();
    expect(recordAttemptMock).not.toHaveBeenCalled();
    await recordWorksheetQuestion(USER, WS.worksheetId, WS.questions[0], r.results[0]);
    expect(recordAttemptMock).toHaveBeenCalledTimes(1);
  });
});

describe("Answer Checker — whole paper", () => {
  it("the paper the page shows and saves: not found = Not attempted · 0, counts recomputed; nothing gradable -> nothing converts", () => {
    const r = withNotFoundAsNotAttempted(body([graded(1, 3), notFound(2), blurry(3)]));
    expect(isNotFoundNotAttempted(r.results[1])).toBe(true);
    expect([r.gradedCount, r.pendingCount, r.gradedMarksTotal]).toEqual([2, 1, 6]);
    const none = body([notFound(1), notFound(2)]);
    expect(withNotFoundAsNotAttempted(none)).toBe(none);
  });
});

describe("Answer Checker — single question, and Important Questions: NOT converted (review S1, cofounder decision)", () => {
  // The server's single-check body as it really is (server/routes/checkSolution.cjs): a not-graded answer is couldNotRead with its
  // words in teacherNote — there is no `note`. A single answer stays "We couldn't find / read your answer — upload it again":
  // not graded, never a final 0 (a wrong or blank photo must not become one).
  const wire = { ok: true, totalMarks: 3, marksAwarded: 0, percentage: 0, annotatedSteps: [], couldNotRead: true, notGraded: "unreadable", teacherNote: NOT_FOUND } as unknown as CheckSolutionResponse;
  it("both one-question adapters leave it not graded, and agree", () => {
    for (const adapt of [singleCheckToWorksheetResponse, iqCheckToResponse]) {
      const r = adapt(wire);
      expect(isGradedQuestion(r.results[0])).toBe(false);
      expect(isNotFoundNotAttempted(r.results[0])).toBe(false);
      expect([r.gradedCount, r.pendingCount]).toEqual([0, 1]);
    }
    expect(iqCheckToResponse(wire)).toEqual(singleCheckToWorksheetResponse(wire));
  });
});

describe("Quick Practice graded set", () => {
  const ans = (qNumber: number): QuickPracticeSavedAnswer => ({ questionId: `bank-${qNumber}`, qNumber, marks: 3, questionText: `Q${qNumber}`, topicLabel: "Real Numbers", topicKey: "real-numbers", section: "C", imageBase64: "PHOTO", imageMimeType: "image/jpeg" });
  it("the set shows and saves the not-found answer as Not attempted · 0; MI is fed ONLY the real answer; blurry stays not graded", async () => {
    const out = await gradeQuickPracticeBatch({
      worksheetId: "qp-1", subject: "Maths", answers: [ans(1), ans(2), ans(3)], user: USER,
      grade: async () => body([graded(1, 2), notFound(2), blurry(3)]),
    });
    expect(out.outcome).toBe("graded");
    const [e1, e2, e3] = out.entries;
    expect(e1.graded?.marksAwarded).toBe(2);
    expect(e2.notFoundOnPages).toBe(true);
    expect(e2.graded?.marksAwarded).toBe(0);
    expect(e2.notGraded).toBeUndefined();
    expect(e3.graded).toBeUndefined();
    expect(e3.notGraded).toBe("could-not-read");
    expect(recordAttemptMock).toHaveBeenCalledTimes(1); // only Q1: never the not-found answer
    expect(recordMistakeMock).toHaveBeenCalledTimes(1);
  });
  it("review S2: an MCQ answered IN THE APP (a pick) whose photo was 'not found' is never converted or flagged — scored from its pick", async () => {
    const mcq: QuickPracticeSavedAnswer = { ...ans(2), marks: 1, section: "A", objective: true, options: ["1", "2", "3", "4"], answer: "2", pickedOption: "2", pickedCorrect: true };
    const typed: QuickPracticeSavedAnswer = { ...ans(3), textAnswer: "my working" };
    const out = await gradeQuickPracticeBatch({
      worksheetId: "qp-2", subject: "Maths", answers: [ans(1), mcq, typed], user: USER,
      grade: async () => body([graded(1, 2), notFound(2, 1), notFound(3)]),
    });
    const [, e2, e3] = out.entries;
    expect(e2.notFoundOnPages).toBeUndefined();
    expect(e3.notFoundOnPages).toBeUndefined();
    expect(e3.graded).toBeUndefined(); // typed working on a not-found photo: not graded, as before — never a final 0
  });
});
