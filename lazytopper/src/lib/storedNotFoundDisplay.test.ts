// STORED-NOT-FOUND-1 — a paper saved BEFORE the not-found ruling (the owner's FM-M-07, graded 10 Dec before #2010) is shown with its
// not-found written answers "Not attempted · 0" when it is re-opened: scorecard, card, PDF. Display only.
import { describe, expect, it } from "vitest";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { storedRecordForDisplay, storedResponseForDisplay } from "./storedNotFoundDisplay";
import { isNotFoundNotAttempted } from "./notFoundNotAttempted";
import { storedFullMockScorecardVariant } from "../components/results/scorecardBankLenses";
import type { SessionRecord } from "../services/sessionRecords";

const NOT_FOUND = "We couldn't find your answer to this question on the uploaded pages, so it has not been marked.";
const mcq = (q: number, awarded: number): WorksheetQuestionGrade => ({
  qNumber: q, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: awarded, percentage: awarded * 100, annotatedSteps: [],
  mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "", section: "A", format: "MCQ",
} as WorksheetQuestionGrade);
const written = (q: number, total: number, awarded: number): WorksheetQuestionGrade => ({
  qNumber: q, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: Math.round((awarded / total) * 100),
  annotatedSteps: [{ step: "Working", status: "correct", marks: awarded }], teacherNote: "Good working.",
  mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, section: "C", format: "Short Answer",
} as unknown as WorksheetQuestionGrade);
const notFound = (q: number, total: number): WorksheetQuestionGrade => ({ qNumber: q, couldNotRead: true, totalMarks: total, note: NOT_FOUND, section: "D", format: "Long Answer" } as WorksheetQuestionGrade);
const half = (n: number) => Math.round(n * 2) / 2;

/** FM-M-07's shape: 20 Section A picks, 5 written answers graded, 13 written answers (50 marks) not found on the pages. */
function fmM07(): WorksheetGradeResponse {
  const a = Array.from({ length: 20 }, (_, i) => mcq(i + 1, i % 3 === 0 ? 0 : 1));
  const w = [written(21, 2, 2), written(22, 2, 1), written(23, 2, 2), written(24, 2, 0.5), written(25, 2, 1)];
  const nf = [26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38].map((q, i) => notFound(q, i < 2 ? 3 : 4));
  const results = [...a, ...w, ...nf];
  const graded = [...a, ...w];
  return {
    ok: true, worksheetId: "fm-7", results, totalQuestions: 38, gradedCount: graded.length, pendingCount: nf.length,
    gradedMarksAwarded: half(graded.reduce((s, r) => s + (r.marksAwarded ?? 0), 0)),
    gradedMarksTotal: half(graded.reduce((s, r) => s + r.totalMarks, 0)), worksheetTotalMarks: 80, summary: "",
  };
}
function recordOf(r: WorksheetGradeResponse): SessionRecord {
  return {
    id: "FM-M-07", worksheetId: "fm-7", surface: "full-mock", title: "Maths · Mock #7", subject: "maths", topicKeys: [], questionIds: [],
    marksAwarded: r.gradedMarksAwarded, marksTotal: r.gradedMarksTotal, status: "partial", fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null, gradedAt: 1, perQuestionRef: "fm:FM-M-07", dedupKey: "u1::FM-M-07",
  } as SessionRecord;
}

describe("STORED-NOT-FOUND-1 — stored papers read under today's not-found rule", () => {
  it("FM-M-07: the 13 not-found written answers are 'Not attempted · 0'; the paper is graded, nothing pending", () => {
    const stored = fmM07();
    expect(stored.results.filter((r) => r.couldNotRead).reduce((s, r) => s + r.totalMarks, 0)).toBe(50); // "50 marks not marked yet"
    const shown = storedResponseForDisplay(stored);
    expect(shown).not.toBe(stored);
    expect(shown.results.filter((r) => isNotFoundNotAttempted(r)).map((r) => r.qNumber)).toEqual([26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38]);
    expect(shown.pendingCount).toBe(0);
    expect(shown.gradedCount).toBe(38);
    expect(shown.gradedMarksTotal).toBe(80);
    expect(shown.gradedMarksAwarded).toBe(stored.gradedMarksAwarded); // the 13 add 0
    // Section A rows untouched, byte for byte
    expect(shown.results.slice(0, 20)).toEqual(stored.results.slice(0, 20));
    // the stored object itself is never changed (display only)
    expect(stored.results[25].couldNotRead).toBe(true);
    const rec = storedRecordForDisplay(recordOf(stored), stored);
    expect(rec.status).toBe("graded");
    expect(rec.marksTotal).toBe(80);
  });

  it("the stored scorecard reads the converted paper: no 'not marked yet' line, score out of 80", () => {
    const stored = fmM07();
    const v = storedFullMockScorecardVariant(recordOf(stored), { gradedDateLabel: "10 Dec 2026", response: stored, onDone: () => {} });
    expect(JSON.stringify(v)).not.toMatch(/not marked yet/);
    expect(v.score).toMatchObject({ kind: "marks", awarded: stored.gradedMarksAwarded, total: 80 });
  });

  it("nothing gradable written on the sheet converts nothing — even with Section A answered (written rows only)", () => {
    const a = Array.from({ length: 20 }, (_, i) => mcq(i + 1, 1));
    const nf = [21, 22, 23].map((q) => notFound(q, 3));
    const stored: WorksheetGradeResponse = { ok: true, results: [...a, ...nf], totalQuestions: 23, gradedCount: 20, pendingCount: 3, gradedMarksAwarded: 20, gradedMarksTotal: 20, worksheetTotalMarks: 29 };
    expect(storedResponseForDisplay(stored)).toBe(stored);
    expect(storedRecordForDisplay(recordOf(stored), stored).status).toBe("partial");
  });

  it("only not-found moves: an unreadable written answer stays not marked", () => {
    const stored = fmM07();
    stored.results[30] = { qNumber: 31, couldNotRead: true, totalMarks: 4, note: "Page too blurry to read." } as WorksheetQuestionGrade;
    const shown = storedResponseForDisplay(stored);
    expect(shown.results[30].couldNotRead).toBe(true);
    expect(shown.pendingCount).toBe(1);
    expect(storedRecordForDisplay(recordOf(stored), stored).status).toBe("partial");
  });

  it("a paper with nothing not found is returned as the same object", () => {
    const stored = { ...fmM07() };
    stored.results = stored.results.slice(0, 25);
    expect(storedResponseForDisplay(stored)).toBe(stored);
  });
});
