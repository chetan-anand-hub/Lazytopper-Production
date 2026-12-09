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
    annotatedSteps: [], mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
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

function mount(importantQuestion: boolean) {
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
      />
    </MemoryRouter>,
  );
}

describe("SurfaceHistoryReopen - Important Questions mode (IQ-RESULTS-2)", () => {
  it("renders the Answer Checker's stored card from the stored grade, with NO detail lock key", () => {
    mount(true);
    const card = screen.getByRole("dialog", { name: "Session scorecard" });
    expect(card.textContent).toContain("Prove that √2 is irrational.");
    expect(card.textContent).toContain("IQ-M-1A2B3C4D · graded 9 Dec 2026");
    expect(card.textContent).toContain("Download graded solution (PDF)");
    expect(lockCalls.keys.length).toBeGreaterThan(0);
    expect(lockCalls.keys.every((k) => k === undefined)).toBe(true);
  });

  it("CONTROL - the default (history) mode still passes its lock key", () => {
    mount(false);
    expect(lockCalls.keys.some((k) => (k as { kind?: string } | undefined)?.kind === "check-improve")).toBe(true);
  });
});
