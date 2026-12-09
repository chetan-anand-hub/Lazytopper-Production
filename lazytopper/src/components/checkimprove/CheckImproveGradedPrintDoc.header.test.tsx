// IQ-RESULTS-3 - the graded sheet's header names its product and, for an Important Questions check, never
// shows the internal storage id. The Answer Checker's header is unchanged (CONTROL).
import { describe, expect, it, afterEach } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { CheckImproveGradedPrintDoc, type CheckImproveGradedPrintDocProps } from "./CheckImproveGradedPrintDoc";

afterEach(cleanup);

const BASE: CheckImproveGradedPrintDocProps = {
  code: "IQ-M-FA5F453F",
  name: "Real Numbers · Important question",
  metaLine: "Important Questions · 2 marks",
  questions: [{ questionText: "Find the prime factorisation of 392.", totalMarks: 2, marksAwarded: 2, couldNotRead: false, annotatedSteps: [], teacherNote: "Excellent." }],
  gradedMarksAwarded: 2,
  gradedMarksTotal: 2,
  pendingCount: 0,
  coaching: "You scored 2 of 2.",
};

describe("CheckImproveGradedPrintDoc header", () => {
  it("Important Questions: its own tag, no internal id", () => {
    const { container } = render(<CheckImproveGradedPrintDoc {...BASE} productLabel="Important Questions" showCode={false} />);
    const head = container.querySelector(".lt-gp__head")!.textContent ?? "";
    expect(head).toContain("CBSE · CLASS 10 · IMPORTANT QUESTIONS");
    // GRADED-SHEET-V2 (design 9 + re-review): the product (singular too) is named once, in the tag line.
    expect(head).toContain("Real Numbers");
    expect(head).not.toContain("Important question");
    // GRADED-SHEET-V2 (design 9): the product is named once — in the tag line — so the meta line reads "2 marks".
    expect(head).toContain("2 marks");
    expect(head.match(/important questions/gi)).toHaveLength(1);
    expect(head).not.toContain("IQ-M-FA5F453F");
    expect(head).not.toContain("ANSWER CHECKER");
  });

  it("CONTROL - the Answer Checker's header is unchanged (tag + code line)", () => {
    const { container } = render(<CheckImproveGradedPrintDoc {...BASE} code="CI-M-REAL-01" metaLine="Answer Checker · 2 marks" />);
    const head = container.querySelector(".lt-gp__head")!.textContent ?? "";
    expect(head).toContain("CBSE · CLASS 10 · ANSWER CHECKER");
    expect(head).toContain("CI-M-REAL-01");
  });
});
