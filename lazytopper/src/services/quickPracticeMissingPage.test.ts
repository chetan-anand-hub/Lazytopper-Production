// QP-MISSING-PAGE-1 (DURABLE-CI-1 scope 2) — "Upload the missing page" on a graded Quick Practice set: ONLY the listed answers are
// sent (with the ONE page), merged (only a real grade replaces a row), MI fed once for the newly graded answers, on the bare bank
// ids; the same job path as the paper surfaces (content key, a different page waits for the earlier one).
import { describe, it, expect, vi, beforeEach } from "vitest";

const recordMistakeMock = vi.fn();
const recordAttemptMock = vi.fn();
vi.mock("./mistakeIntelligence", () => ({ recordMistake: (...a: unknown[]) => recordMistakeMock(...a) }));
vi.mock("./practiceInsights", async (orig) => ({ ...(await orig<typeof import("./practiceInsights")>()), recordAttempt: (...a: unknown[]) => recordAttemptMock(...a) }));

import { gradeQuickPracticeMissingPage, type QuickPracticeEntry, type QuickPracticeSavedAnswer } from "./quickPracticeSessionService";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";

const USER = { uid: "u1", isLocalSession: false } as never;
const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const answer = (qNumber: number): QuickPracticeSavedAnswer =>
  ({ qNumber, questionId: `bank-${qNumber}`, marks: 3, questionText: `Question ${qNumber}`, topicLabel: "Real Numbers", topicKey: "real-numbers", solutionSteps: ["[3 mark] s"] }) as unknown as QuickPracticeSavedAnswer;
const ANSWERS = [answer(1), answer(2), answer(3)];
const graded = (qNumber: number, m: number): WorksheetQuestionGrade =>
  ({ qNumber, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: m, percentage: 0, annotatedSteps: [{ stepNumber: 1, description: "d", status: "incorrect", marksAwarded: 0, marksDeducted: 1, mistakeType: "calculation" }], mistakeSummary: { ...zero, calculation: 1 }, teacherNote: "" }) as unknown as WorksheetQuestionGrade;
const nf = (qNumber: number) => ({ qNumber, couldNotRead: true, totalMarks: 3, note: "not found on the uploaded pages" }) as WorksheetQuestionGrade;
const reply = (results: WorksheetQuestionGrade[]): WorksheetGradeResponse => ({ ok: true, results, totalQuestions: results.length, gradedCount: 0, pendingCount: 0, gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 0 });
// the set on screen: Q1 graded 3/3; Q2 "Not attempted · 0" (not found on its photo); Q3 too blurry (not graded)
const ENTRIES = (): QuickPracticeEntry[] => [
  { questionId: "bank-1", marks: 3, graded: { ok: true, totalMarks: 3, marksAwarded: 3 } as never },
  { questionId: "bank-2", marks: 3, notFoundOnPages: true },
  { questionId: "bank-3", marks: 3, notGraded: "could-not-read" },
];
const IMAGE = { imageBase64: "PAGE", imageMimeType: "image/jpeg" };

beforeEach(() => {
  vi.clearAllMocks();
  window.sessionStorage.clear();
  recordMistakeMock.mockResolvedValue({ outcome: "logged", bridged: false });
});

describe("QP-MISSING-PAGE-1 — only the listed answers, merged, MI once", () => {
  it("sends ONLY Q2 + Q3 with the one page under the SET's id (document transport, no per-answer uploads), as a job", async () => {
    const grade = vi.fn(async () => reply([graded(2, 2), graded(3, 1)]));
    const out = await gradeQuickPracticeMissingPage({ worksheetId: "qp-set-1", subject: "Maths", answers: ANSWERS, entries: ENTRIES(), listed: [2, 3], image: IMAGE, user: USER, grade });
    expect(grade).toHaveBeenCalledTimes(1);
    const [req, opts] = grade.mock.calls[0] as unknown as [{ worksheetId: string; questions: Array<{ qNumber: number }>; imageBase64: string; uploads?: unknown }, { surface: string; job: { paperKey: string; idempotencyKey?: string } }];
    expect(req.worksheetId).toBe("qp-set-1");
    expect(req.questions.map((q) => q.qNumber)).toEqual([2, 3]); // Q1 (already graded) is never sent — never charged twice
    expect(req.imageBase64).toBe("PAGE");
    expect(req.uploads).toBeUndefined();
    expect(opts.surface).toBe("quick-practice");
    expect(opts.job.paperKey).toBe("missing-page:qp-set-1");
    expect(opts.job.idempotencyKey).toMatch(/^mp-[0-9a-f]{32}$/);
    expect(out.kind).toBe("merged");
    if (out.kind !== "merged") return;
    expect(out.changed).toEqual([2, 3]);
    expect(out.entries[0]).toEqual(ENTRIES()[0]); // a mark already given stays
    expect(out.entries[1].graded?.marksAwarded).toBe(2);
    expect(out.entries[1].notFoundOnPages).toBeUndefined();
    expect(out.entries[2].graded?.marksAwarded).toBe(1);
    expect(out.entries[2].notGraded).toBeUndefined();
    // MI: the two newly graded answers, once each, on the bare bank ids, this set as the submission
    expect(recordAttemptMock.mock.calls.map((c) => (c[1] as { questionId: string; submissionId: string }).questionId)).toEqual(["bank-2", "bank-3"]);
    expect(recordAttemptMock.mock.calls.every((c) => (c[1] as { submissionId: string }).submissionId === "qp-set-1")).toBe(true);
  });

  it("still not found / still blurry keeps its row (never a guessed mark), and feeds nothing", async () => {
    const grade = vi.fn(async () => reply([nf(2), { qNumber: 3, couldNotRead: true, totalMarks: 3 } as WorksheetQuestionGrade]));
    const out = await gradeQuickPracticeMissingPage({ worksheetId: "qp-set-2", answers: ANSWERS, entries: ENTRIES(), listed: [2, 3], image: IMAGE, user: USER, grade });
    expect(out.kind).toBe("unread");
    expect(recordMistakeMock).not.toHaveBeenCalled();
    expect(recordAttemptMock).not.toHaveBeenCalled();
  });

  it("only one listed answer graded: only that row changes", async () => {
    const grade = vi.fn(async () => reply([graded(2, 3), nf(3)]));
    const out = await gradeQuickPracticeMissingPage({ worksheetId: "qp-set-3", answers: ANSWERS, entries: ENTRIES(), listed: [2, 3], image: IMAGE, user: USER, grade });
    expect(out).toMatchObject({ kind: "merged", changed: [2] });
    if (out.kind !== "merged") return;
    expect(out.entries[2]).toEqual(ENTRIES()[2]);
    expect(recordAttemptMock).toHaveBeenCalledTimes(1);
  });

  it("a DIFFERENT page while the earlier one is still stored: the earlier job is polled (resumeOnly), its answers only", async () => {
    const { missingPageJob, missingPageKey } = await import("./missingPagePlan");
    const key1 = await missingPageKey("qp-set-4", [2], "FIRST");
    missingPageJob("qp-set-4", { uid: "u1", key: key1, indexes: [2] }).store.write({ v: 1, jobId: "j1", idempotencyKey: `mp-${key1}`, pollPath: "/api/grade-worksheet/jobs/j1", total: 1, submittedAt: Date.now(), paperKey: "missing-page:qp-set-4", context: { key: key1, indexes: [2] } });
    const grade = vi.fn(async () => reply([graded(2, 2)]));
    const out = await gradeQuickPracticeMissingPage({ worksheetId: "qp-set-4", answers: ANSWERS, entries: ENTRIES(), listed: [2, 3], image: { imageBase64: "SECOND", imageMimeType: "image/jpeg" }, user: USER, grade });
    const [req, opts] = grade.mock.calls[0] as unknown as [{ questions: Array<{ qNumber: number }> }, { job: { resumeOnly?: boolean } }];
    expect(opts.job.resumeOnly).toBe(true);
    expect(req.questions.map((q) => q.qNumber)).toEqual([2]);
    expect(out).toMatchObject({ kind: "merged", changed: [2], earlierPage: true });
  });
});
