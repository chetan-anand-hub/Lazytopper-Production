// IQ-RESULTS-2 - the ONE stored-result graded-sheet builder (moved verbatim from DesktopCheckImprovePage's
// buildReopenPrintProps): the Answer Checker's re-opened card and Important Questions' "My results" both
// print through it.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { storedCheckImprovePrintProps } from "./CheckImproveGradedPrintDoc";
import type { WorksheetGradeResponse } from "../../ai/aiClient";

function q(qNumber: number, awarded: number, total: number, extra: Record<string, unknown> = {}) {
  return {
    qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: 0,
    annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 }, teacherNote: "t", ...extra,
  };
}
function resp(results: ReturnType<typeof q>[], pendingCount = 0): WorksheetGradeResponse {
  const graded = results.filter((r) => !r.couldNotRead);
  return {
    ok: true, results, totalQuestions: results.length, gradedCount: graded.length, pendingCount,
    gradedMarksAwarded: graded.reduce((a, r) => a + r.marksAwarded, 0), gradedMarksTotal: graded.reduce((a, r) => a + r.totalMarks, 0),
    worksheetTotalMarks: results.reduce((a, r) => a + r.totalMarks, 0),
  } as unknown as WorksheetGradeResponse;
}

describe("storedCheckImprovePrintProps", () => {
  it("one question: the saved text, its marks, 'Answer Checker · N marks', no question number", () => {
    const p = storedCheckImprovePrintProps({ code: "IQ-M-1", name: "Real Numbers · Important question", response: resp([q(1, 2, 3)]), questionTexts: ["  Prove it.  "] })!;
    expect(p.code).toBe("IQ-M-1");
    expect(p.name).toBe("Real Numbers · Important question");
    expect(p.metaLine).toBe("Answer Checker · 3 marks");
    expect(p.questions).toHaveLength(1);
    expect(p.questions[0].questionText).toBe("Prove it.");
    expect("qNumber" in p.questions[0]).toBe(false);
    expect(p.gradedMarksAwarded).toBe(2);
    expect(p.gradedMarksTotal).toBe(3);
    expect(p.coaching).toContain("You scored 2 of 3");
  });

  it("several questions keep their numbers; a missing text is named honestly", () => {
    const p = storedCheckImprovePrintProps({ code: "CI-1", name: "Paper", response: resp([q(1, 1, 2), q(2, 3, 3)]), questionTexts: null })!;
    expect(p.metaLine).toBe("Answer Checker · 2 questions · 5 marks");
    expect(p.questions.map((x) => x.qNumber)).toEqual([1, 2]);
    expect(p.questions[0].questionText).toBe("Question text not saved for this older paper");
  });

  it("nothing graded (or no response) -> null: no sheet is offered", () => {
    expect(storedCheckImprovePrintProps({ code: "x", name: "x", response: null, questionTexts: null })).toBeNull();
    expect(
      storedCheckImprovePrintProps({ code: "x", name: "x", response: resp([q(1, 0, 3, { couldNotRead: true })], 1), questionTexts: null }),
    ).toBeNull();
  });

  it("the Answer Checker's re-opened card prints through it (no second copy of the builder)", () => {
    const page = readFileSync(resolve(__dirname, "../../pages/desktop/DesktopCheckImprovePage.tsx"), "utf8");
    const at = page.indexOf("function buildReopenPrintProps()");
    expect(at).toBeGreaterThan(0);
    expect(page.slice(at, at + 600)).toContain("storedCheckImprovePrintProps({ code: reopen.id, name: reopen.title, response: reopenResponse, questionTexts: reopenTexts })");
  });

  it("IQ-RESULTS-3: a product label and a hidden code for Important Questions; absent -> the Answer Checker's sheet, unchanged", () => {
    const iq = storedCheckImprovePrintProps({
      code: "IQ-M-FA5F453F", name: "Real Numbers · Important question", response: resp([q(1, 2, 2)]), questionTexts: ["Q"],
      productLabel: "Important Questions", showCode: false,
    })!;
    expect(iq.metaLine).toBe("Important Questions · 2 marks");
    expect(iq.productLabel).toBe("Important Questions");
    expect(iq.showCode).toBe(false);
    const ac = storedCheckImprovePrintProps({ code: "CI-1", name: "Paper", response: resp([q(1, 2, 2)]), questionTexts: ["Q"] })!;
    expect(ac.metaLine).toBe("Answer Checker · 2 marks");
    expect("productLabel" in ac).toBe(false);
    expect("showCode" in ac).toBe(false);
  });
});
