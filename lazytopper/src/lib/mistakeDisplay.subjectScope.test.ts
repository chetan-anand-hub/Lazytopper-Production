// SUBJECT-SCOPE-1 — notGraded "outOfScope": not graded, never "try again", never an unread page.
import { describe, it, expect } from "vitest";
import { coachingLine, gradeStateCopy, gradeStateOf, isGradedQuestion, notGradedReasonOf, outOfScopeSummaryLine, pendingBreakdown } from "./mistakeDisplay";

const OUT = { couldNotRead: true, marksAwarded: 0, totalMarks: 3, notGraded: "outOfScope" as const };

describe("notGraded outOfScope", () => {
  it("is a known reason → not graded, the scope copy (never 'try again')", () => {
    expect(notGradedReasonOf(OUT)).toBe("outOfScope");
    expect(gradeStateOf(OUT)).toBe("not-graded");
    expect(isGradedQuestion(OUT)).toBe(false);
    expect(gradeStateCopy(OUT)).toBe("Not checked — outside Maths and Science");
  });
  it("pendingBreakdown counts it apart: not 'couldn't be graded this time', not an unread page", () => {
    const b = pendingBreakdown([OUT, { couldNotRead: true, notGraded: "timeout" as const }, { couldNotRead: true }], 3);
    expect(b).toEqual({ unread: 1, mismatch: 0, notGraded: 1, notFound: 0, outOfScope: 1 });
  });
  it("coaching names it, and never asks to re-upload it", () => {
    const line = coachingLine({ marksAwarded: 2, marksTotal: 2, counts: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, pendingCount: 1, outOfScopeCount: 1 });
    expect(line).toContain(outOfScopeSummaryLine(1));
    expect(line).not.toMatch(/Re-upload/);
    expect(outOfScopeSummaryLine(2)).toBe("2 questions not checked (outside Maths and Science): not in your score, not charged.");
    expect(outOfScopeSummaryLine(1)).toBe("1 question not checked (outside Maths and Science): not in your score, not charged.");
  });
});
