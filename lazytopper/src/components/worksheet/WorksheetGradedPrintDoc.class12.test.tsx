import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { WorksheetGradedPrintDoc } from "./WorksheetGradedPrintDoc";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import type { WorksheetGradeResponse } from "../../ai/aiClient";

/** C12-TS-RUNNER-1 - the graded sheet's header names the paper's own class; every Class 10 paper (grade "10" or none) is unchanged. */
function ws(grade?: string): PersistedWorksheet {
  return {
    ...(grade ? { grade } : {}),
    questions: [{ qNumber: 1, section: "A", marks: 1, questionText: "Q", solutionSteps: ["s"], finalAnswer: "1" }],
    totalMarks: 1,
    createdAt: "2026-12-12T00:00:00.000Z",
  } as unknown as PersistedWorksheet;
}
const resp: WorksheetGradeResponse = {
  ok: true,
  results: [{ qNumber: 1, couldNotRead: false, totalMarks: 1, ok: true, marksAwarded: 1, annotatedSteps: [] }],
  totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 1, gradedMarksTotal: 1, worksheetTotalMarks: 1,
};
const tag = (w: PersistedWorksheet) =>
  render(<WorksheetGradedPrintDoc ws={w} response={resp} name="N" code="FM-X" coaching="c" />).container.querySelector(".lt-gp__tg")?.textContent;

describe("graded sheet header class", () => {
  it("Class 12 paper says CLASS 12", () => {
    expect(tag(ws("12"))).toBe("CBSE · CLASS 12 · GRADED ANSWER SHEET");
  });
  it("Class 10 paper (grade 10 or absent) is unchanged", () => {
    expect(tag(ws("10"))).toBe("CBSE · CLASS 10 · GRADED ANSWER SHEET");
    expect(tag(ws())).toBe("CBSE · CLASS 10 · GRADED ANSWER SHEET");
  });
});

describe("Class 12 graded-sheet coaching line", () => {
  it("practise -> revise + next paper (grade 12 helper); other lines untouched", async () => {
    const { class12CoachingLine } = await import("./worksheetPdfExport");
    expect(class12CoachingLine("Learn this: 3 marks to gain — practise the chapters that cost you marks until the method is yours.")).toBe(
      "Learn this: 3 marks to gain — revise the chapters that cost you marks, then take the next paper.",
    );
    expect(class12CoachingLine("Practise the chapters that cost you marks.")).toBe("Revise the chapters that cost you marks, then take the next paper.");
    expect(class12CoachingLine("You already know this: 1 mark to gain — slow down and check each line.")).toBe("You already know this: 1 mark to gain — slow down and check each line.");
  });
});
