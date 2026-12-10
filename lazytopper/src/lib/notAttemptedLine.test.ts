import { describe, expect, it } from "vitest";
import type { WorksheetQuestionGrade } from "../ai/aiClient";
import { notAttemptedLine, notAttemptedMarksOf, notAttemptedNoteFor, recordNotAttemptedLine } from "./notAttemptedLine";
import { deriveFullMockChapterLens, biggestMistakeLossRow } from "../components/results/scorecardVariants";
import { asRevealedRow } from "./revealAnswer";

const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const row = (qNumber: number, total: number, awarded: number, lost: Partial<Record<string, number>> = {}): WorksheetQuestionGrade =>
  ({
    qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: 0, annotatedSteps: [], mistakeSummary: zero,
    teacherNote: "", marksLostByType: { ...zero, unattempted: 0, untyped: 0, ...lost },
  }) as WorksheetQuestionGrade;
const blank = (q: number, total: number) => row(q, total, 0, { unattempted: total });
const wrong = (q: number, total: number, awarded: number) => row(q, total, awarded, { conceptual: total - awarded });
const pendingRow = (q: number, total: number) => ({ qNumber: q, couldNotRead: true, totalMarks: total, note: "We could not read this page." }) as WorksheetQuestionGrade;
const awaitingRow = (q: number, total: number) => ({ qNumber: q, couldNotRead: true, totalMarks: total, note: "Written answer not uploaded yet." }) as WorksheetQuestionGrade;

describe("NOT-ATTEMPTED-LINE-1 — the chapters with the most not-attempted marks", () => {
  it("formats the top chapters, most marks first: 'Not attempted: Trigonometry (12 marks), Statistics (8)'", () => {
    expect(
      notAttemptedLine(
        [{ label: "Statistics", notAttemptedLost: 8 }, { label: "Trigonometry", notAttemptedLost: 12 }, { label: "Circles", notAttemptedLost: 0 }],
        { paperTotal: 80, hasMistakes: false },
      ),
    ).toBe("Not attempted: Trigonometry (12 marks), Statistics (8)");
  });
  it("at most three chapters; a single mark reads '1 mark'", () => {
    const rows = ["A", "B", "C", "D"].map((label, i) => ({ label, notAttemptedLost: 4 - i }));
    expect(notAttemptedLine(rows, { paperTotal: 80, hasMistakes: false })).toBe("Not attempted: A (4 marks), B (3), C (2)");
    expect(notAttemptedLine([{ label: "A", notAttemptedLost: 1 }], { paperTotal: 80, hasMistakes: false })).toBe("Not attempted: A (1 mark)");
  });
  it("nothing not attempted -> no line", () => {
    expect(notAttemptedLine([{ label: "A", notAttemptedLost: 0 }], { paperTotal: 80, hasMistakes: false })).toBeNull();
    expect(notAttemptedLine(null, { paperTotal: 80, hasMistakes: false })).toBeNull();
  });
  it("beside a Weakest line (real mistakes) only when significant: >= 10% of the paper", () => {
    const rows = [{ label: "Trigonometry", notAttemptedLost: 7.5 }];
    expect(notAttemptedLine(rows, { paperTotal: 80, hasMistakes: true })).toBeNull(); // 9.4%
    expect(notAttemptedLine([{ label: "Trigonometry", notAttemptedLost: 8 }], { paperTotal: 80, hasMistakes: true })).toBe(
      "Not attempted: Trigonometry (8 marks)",
    ); // exactly 10%
    expect(notAttemptedLine(rows, { paperTotal: 80, hasMistakes: false })).toBe("Not attempted: Trigonometry (7.5 marks)");
  });
  it("revealed and blank count; pending / unreadable / awaiting-sheet questions do NOT", () => {
    expect(notAttemptedMarksOf(blank(1, 3))).toBe(3);
    expect(notAttemptedMarksOf(asRevealedRow(row(2, 5, 0)))).toBe(5);
    expect(notAttemptedMarksOf(pendingRow(3, 4))).toBe(0);
    expect(notAttemptedMarksOf(awaitingRow(4, 4))).toBe(0);
    expect(notAttemptedMarksOf(wrong(5, 3, 1))).toBe(0); // a mistake is never "not attempted"
  });
  it("on a Full Mock: per chapter, never the Weakest chapter, never a mistake", () => {
    const results = [blank(1, 4), blank(2, 3), wrong(3, 5, 4), pendingRow(4, 5)];
    const questions = [
      { qNumber: 1, topicKey: "trigonometry", topicLabel: "Trigonometry" },
      { qNumber: 2, topicKey: "statistics", topicLabel: "Statistics" },
      { qNumber: 3, topicKey: "real-numbers", topicLabel: "Real Numbers" },
      { qNumber: 4, topicKey: "circles", topicLabel: "Circles" },
    ];
    const response = { ok: true, results, totalQuestions: 4, gradedCount: 3, pendingCount: 1, gradedMarksAwarded: 4, gradedMarksTotal: 12, worksheetTotalMarks: 17 };
    const lens = deriveFullMockChapterLens(response as never, questions as never);
    expect(biggestMistakeLossRow(lens)?.label).toBe("Real Numbers"); // Weakest stays attempted-only
    // 7 not-attempted of 17 = 41% -> shown beneath the Weakest line; Circles (pending) is not in it
    expect(notAttemptedNoteFor(lens, response)).toBe("Not attempted: Trigonometry (4 marks), Statistics (3)");
  });
  it("a Chapter Test card, from the record alone; a count-only record says nothing", () => {
    const rec = { marksTotal: 40, marksLostByTypeVersion: 1, marksLostByType: { ...zero, unattempted: 12, untyped: 0 } };
    expect(recordNotAttemptedLine(rec, "Trigonometry")).toBe("Not attempted: Trigonometry (12 marks)");
    expect(recordNotAttemptedLine({ ...rec, marksLostByType: { ...zero, conceptual: 6, unattempted: 2, untyped: 0 } }, "Trigonometry")).toBeNull(); // 5% beside mistakes
    expect(recordNotAttemptedLine({ marksTotal: 40 }, "Trigonometry")).toBeNull();
  });
});
