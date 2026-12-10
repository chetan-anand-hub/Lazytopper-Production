// @vitest-environment node
//
// SCORECARD-HONEST-1 R1 (owner ruling 10 Dec 2026, "when Finish is confirmed") - a Quick Practice set is FINAL at Finish:
// every question with no graded / MCQ / revealed outcome and no working waiting to be checked is "Not attempted · 0", in the
// WHOLE set's marks; the record stores the whole-set total; a later added answer replaces its Not attempted · 0.
// (The record-writing assertions live in quickPracticeSessionService.persist.contract.test.ts, the clock-listed file.)
//
// FIXTURE (quoted against the titles below): an 8-question set, N_total = 22 marks:
//   Q1 MCQ 1 mark - answered, correct          Q2 MCQ 1 mark - NOT answered
//   Q3 written 2   Q4 written 2   Q5 written 3   Q6 written 3   Q7 written 5   Q8 written 5   - nothing saved
// Before this lane the response held ONE row (Q1) with total 1: the student read "1 / 1".

import { beforeEach, describe, expect, it, vi } from "vitest";
import type * as SessionRecordsModule from "./sessionRecords";
import type { CheckSolutionResponse } from "../ai/aiClient";

const writeSessionRecord = vi.fn<typeof SessionRecordsModule.writeSessionRecord>(() => "recorded");
const writeSessionPerQuestion = vi.fn<typeof SessionRecordsModule.writeSessionPerQuestion>();
vi.mock("./sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./sessionRecords")>();
  return { ...actual, writeSessionRecord, writeSessionPerQuestion };
});

const {
  buildQuickPracticeResponse,
  finaliseQuickPracticeEntries,
  persistQuickPracticeSession,
} = await import("./quickPracticeSessionService");
const { mergeLaterEntries } = await import("./quickPracticeUploadLater");
const { QP_NOT_ATTEMPTED_NOTE, qpNotAttemptedLine } = await import("../lib/notFoundNotAttempted");
const { isGradedQuestion, isQuestionNotAttempted } = await import("../lib/mistakeDisplay");
const { isRevealableRow } = await import("../lib/revealAnswer");
type Entry = Parameters<typeof persistQuickPracticeSession>[0]["entries"][number];
type PersistArgs = Parameters<typeof persistQuickPracticeSession>[0];

const USER = { uid: "u-real", isLocalSession: false } as unknown as PersistArgs["user"];
const MARKS = [1, 1, 2, 2, 3, 3, 5, 5];
const N_TOTAL = 22;
const set = (over: Record<number, Partial<Entry>> = {}): Entry[] =>
  MARKS.map((marks, i) => ({ questionId: `bank-${i + 1}`, marks, ...(over[i + 1] ?? {}) }));
const ONE_MCQ = (): Entry[] => set({ 1: { mcq: "correct" } });
const graded = (over: Partial<CheckSolutionResponse> = {}): CheckSolutionResponse =>
  ({
    ok: true, totalMarks: 3, marksAwarded: 2, percentage: 67, annotatedSteps: [],
    mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "", ...over,
  }) as CheckSolutionResponse;

beforeEach(() => {
  writeSessionRecord.mockReset();
  writeSessionRecord.mockImplementation(() => "recorded");
  writeSessionPerQuestion.mockReset();
});

describe("R1 - the set is FINAL at Finish: 8 questions, 1 MCQ answered -> 1 / N_total", () => {
  it("★ NOT finalised (a set still being worked): sparse and attempted-only, exactly as before - 1 / 1", () => {
    const r = buildQuickPracticeResponse(ONE_MCQ());
    expect([r.gradedMarksAwarded, r.gradedMarksTotal, r.results.length]).toEqual([1, 1, 1]);
  });

  it("★ finalised: 1 / 22, every other question a graded 'Not attempted · 0' row (the unanswered MCQ included), worksheetTotalMarks 22", () => {
    const entries = finaliseQuickPracticeEntries(ONE_MCQ(), new Set());
    const r = buildQuickPracticeResponse(entries);
    expect([r.gradedMarksAwarded, r.gradedMarksTotal, r.worksheetTotalMarks]).toEqual([1, N_TOTAL, N_TOTAL]);
    expect(r.results.map((x) => x.qNumber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    const na = r.results.filter((x) => x.teacherNote === QP_NOT_ATTEMPTED_NOTE);
    expect(na.map((x) => x.qNumber)).toEqual([2, 3, 4, 5, 6, 7, 8]); // Q2 = the unanswered MCQ
    for (const row of na) {
      expect(isGradedQuestion(row)).toBe(true);
      expect(isQuestionNotAttempted(row)).toBe(true); // never a mistake: the whole loss is in `unattempted`
      expect(row.marksAwarded).toBe(0);
      expect(row.marksLostByType?.unattempted).toBe(row.totalMarks);
      expect(isRevealableRow(row)).toBe(false); // R2: no reveal button on a Not attempted · 0 row
    }
    expect(qpNotAttemptedLine(r.results)).toBe("Not attempted: Q2, Q3, Q4, Q5, Q6, Q7, Q8 (21 marks) — counted as 0, never a mistake");
  });

  it("★ working waiting to be checked is NOT 'Not attempted': only the questions with nothing saved close", () => {
    const entries = finaliseQuickPracticeEntries(ONE_MCQ(), new Set(["bank-3", "bank-7"])); // Q3 + Q7 have saved working
    const r = buildQuickPracticeResponse(entries);
    expect(r.results.filter((x) => x.teacherNote === QP_NOT_ATTEMPTED_NOTE).map((x) => x.qNumber)).toEqual([2, 4, 5, 6, 8]);
    expect(r.gradedMarksTotal).toBe(N_TOTAL - 2 - 5); // Q3 (2) and Q7 (5) are still to be checked
  });

  it("DECISION_LOG 13: an answer the grader could not read stays 'not marked yet' - never closed as Not attempted", () => {
    const entries = finaliseQuickPracticeEntries(set({ 1: { mcq: "correct" }, 4: { notGraded: "could-not-read" }, 5: { notFoundOnPages: true } }), new Set());
    expect(entries[3].notAttempted).toBeUndefined();
    expect(entries[4].notAttempted).toBeUndefined();
    expect(entries[2].notAttempted).toBe(true);
  });

  it("a revealed, graded or tapped question keeps its own outcome", () => {
    const entries = finaliseQuickPracticeEntries(set({ 1: { mcq: "wrong" }, 2: { revealed: { model: null } }, 3: { graded: graded({ totalMarks: 2 }) } }), new Set());
    expect([entries[0], entries[1], entries[2]].map((e) => e.notAttempted)).toEqual([undefined, undefined, undefined]);
  });

  it("a set where NOTHING was attempted still writes no record (no fabricated history), even though every row is Not attempted", () => {
    const out = persistQuickPracticeSession({
      user: USER, title: "t", subject: "maths", topicSlug: "real-numbers", filterSignature: "m|8q", startedAt: 1,
      entries: finaliseQuickPracticeEntries(set(), new Set()),
    });
    expect(out).toBe("skipped-nothing-attempted");
    expect(writeSessionRecord).not.toHaveBeenCalled();
  });

  it("★ the upload box: a later answer for a Not-attempted question is graded and MERGED, replacing its Not attempted · 0", () => {
    const earlier = finaliseQuickPracticeEntries(ONE_MCQ(), new Set());
    const later: Entry[] = [{ questionId: "bank-5", marks: 3, graded: graded({ totalMarks: 3, marksAwarded: 2 }) }];
    const sent = [{ questionId: "bank-5", qNumber: 5, marks: 3 }] as unknown as Parameters<typeof mergeLaterEntries>[2];
    const merged = mergeLaterEntries(earlier, later, sent);
    expect(merged[4].notAttempted).toBeUndefined();
    const r = buildQuickPracticeResponse(merged);
    expect([r.gradedMarksAwarded, r.gradedMarksTotal]).toEqual([3, N_TOTAL]); // 1 (Q1) + 2 (the added Q5), still out of the whole set
    expect(r.results.find((x) => x.qNumber === 5)?.teacherNote).not.toBe(QP_NOT_ATTEMPTED_NOTE);
    expect(r.results.filter((x) => x.teacherNote === QP_NOT_ATTEMPTED_NOTE)).toHaveLength(6);
  });
});
