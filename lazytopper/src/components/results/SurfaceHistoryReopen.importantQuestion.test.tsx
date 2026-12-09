// IQ-RESULTS-2 - SurfaceHistoryReopen's Important Questions mode: the Answer Checker's STORED card
// (storedCheckImproveScorecardVariant) with NO detail lock; the default mode is unchanged (its lock key
// is the record's own surface + id).
import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const lockCalls = vi.hoisted(() => ({ keys: [] as unknown[] }));
vi.mock("./useDetailLock", () => ({
  useDetailLock: (key: unknown) => {
    lockCalls.keys.push(key);
    return "open";
  },
}));
import SurfaceHistoryReopen from "./SurfaceHistoryReopen";
import type { SessionRecord } from "../../services/sessionRecords";
import type { WorksheetGradeResponse } from "../../ai/aiClient";

const RESPONSE = {
  ok: true, totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 2, gradedMarksTotal: 3, worksheetTotalMarks: 3,
  results: [{
    qNumber: 1, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: 2, percentage: 67,
    annotatedSteps: [
      { stepNumber: 1, description: "Assume √2 is rational", studentWork: "√2 = p/q", status: "correct", marksAwarded: 1, maxMarks: 1, teacherAnnotation: "Good start" },
      { stepNumber: 2, description: "Reach a contradiction", studentWork: "so p is even", status: "incorrect", marksAwarded: 0, marksDeducted: 1, maxMarks: 1, mistakeType: "conceptual", teacherAnnotation: "State why q is even too" },
    ],
    rubric: [{ point: "Assume rational form p/q", marks: 1 }, { point: "Contradiction on common factor", marks: 1 }],
    mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "Finish the contradiction.",
  }],
} as unknown as WorksheetGradeResponse;
const RECORD = {
  id: "IQ-M-1A2B3C4D", worksheetId: "ci:IQ-M-1A2B3C4D", surface: "check-improve", title: "Prove that √2 is irrational.",
  subject: "maths", topicKeys: [], questionIds: [], marksAwarded: 2, marksTotal: 3, status: "graded",
  fourType: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, sectionBreakdown: null, gradedAt: 1_000,
  perQuestionRef: "ci:IQ-M-1A2B3C4D", dedupKey: "::IQ-M-1A2B3C4D",
} as unknown as SessionRecord;

afterEach(() => {
  cleanup();
  lockCalls.keys = [];
});

function mount(importantQuestion: boolean, subtitle?: string) {
  return render(
    <MemoryRouter>
      <SurfaceHistoryReopen
        record={RECORD}
        gradedDateLabel="9 Dec 2026"
        onClose={() => undefined}
        onDownload={() => undefined}
        downloading={false}
        response={RESPONSE}
        questions={undefined}
        onUploadSheet={undefined}
        importantQuestion={importantQuestion}
        subtitle={subtitle}
      />
    </MemoryRouter>,
  );
}

describe("SurfaceHistoryReopen - Important Questions mode (IQ-RESULTS-2)", () => {
  it("renders the Answer Checker's stored card from the stored grade, with NO detail lock key", () => {
    mount(true);
    const card = screen.getByRole("dialog", { name: "Session scorecard" });
    expect(card.textContent).toContain("Prove that √2 is irrational.");
    expect(card.textContent).toContain("IQ-M-1A2B3C4D · graded 9 Dec 2026"); // no subtitle given: the variant's own line
    expect(card.textContent).toContain("Download graded solution (PDF)");
    expect(lockCalls.keys.length).toBeGreaterThan(0);
    expect(lockCalls.keys.every((k) => k === undefined)).toBe(true);
  });

  it("CONTROL - the default (history) mode still passes its lock key", () => {
    mount(false);
    expect(lockCalls.keys.some((k) => (k as { kind?: string } | undefined)?.kind === "check-improve")).toBe(true);
  });

  it("IQ-RESULTS-3: the step-by-step result on screen (steps, how it was marked, the examiner note) and the student-facing line", () => {
    mount(true, "Real Numbers · Important question · 2 marks · graded 9 Dec 2026");
    const card = screen.getByRole("dialog", { name: "Session scorecard" });
    const text = card.textContent ?? "";
    expect(text).toContain("Real Numbers · Important question · 2 marks · graded 9 Dec 2026");
    expect(text).not.toContain("IQ-M-1A2B3C4D");
    expect(text).toContain("Your graded answers");
    expect(text).toContain("Your answer");
    expect(text).toContain("Your working, step by step");
    expect(text).toContain("Assume √2 is rational");
    expect(text).toContain("Reach a contradiction");
    expect(text).toContain("State why q is even too");
    expect(text).toContain("Contradiction on common factor");
    expect(text).toContain("Finish the contradiction.");
    expect(text).toContain("2 / 3");
  });

  it("CONTROL - the default (history) mode gets no graded-answer block from this lane", () => {
    mount(false);
    expect(screen.getByRole("dialog").textContent).not.toContain("Your graded answers");
  });
});
