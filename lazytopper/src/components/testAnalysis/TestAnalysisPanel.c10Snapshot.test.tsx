// C12-ANALYSIS-1 — Class 10 byte-unchanged proof: the Class 10 panel (no `c12` prop) rendered from a fixed Class 10 fixture.
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import { bankIndexEntries } from "../../data/bankChapters/bankIdIndex";

const calls = vi.hoisted(() => [] as string[]);
vi.mock("../../services/sessionRecords", () => ({
  getSessionRecordsFromCloud: vi.fn(async () => (calls.push("c10-records"), [])),
  getAllSessionPerQuestionFromCloud: vi.fn(async (_u: string, opts?: { ns?: string }) => (calls.push(`${opts?.ns ?? "c10"}-payloads`), [])),
  getSessionRecordsFromCloudIn: vi.fn(async () => (calls.push("c12-records"), [])),
}));

// The series calendar is pinned (no clock read), so the snapshot is the same on every day.
vi.mock("./seriesCalendar", () => ({ seriesCalendarRows: () => null, currentIstDate: () => "2026-12-13" }));

import TestAnalysisPanel from "./TestAnalysisPanel";

const TRI = [...bankIndexEntries()].filter(([, m]) => m.topicKey === "triangles").slice(0, 3).map(([id]) => id);
const g = (qNumber: number, awarded: number, total: number): WorksheetQuestionGrade => ({
  qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, annotatedSteps: [{ status: awarded > 0 ? "correct" : "incorrect" } as never],
});
const response: WorksheetGradeResponse = {
  ok: true, results: [g(1, 0, 3), g(2, 3, 3), g(3, 1, 5)], totalQuestions: 3, gradedCount: 3, pendingCount: 0, gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 0,
};

describe("Class 10 TestAnalysisPanel fixture snapshot (C12-ANALYSIS-1 leaves it unchanged)", () => {
  it("renders the Class 10 panel, reads only Class 10 history, links to Class 10 practice", async () => {
    const { container } = render(
      <MemoryRouter>
        <TestAnalysisPanel surface="chapter-test" subject="Maths" uid="u1" current={{ worksheetId: "ws-now", title: "Triangles #3", response, questionIds: TRI, chapterTopicKey: "triangles" }} secondsPerMark={72} returnTo="/chapter-test/10/Maths/triangles" />
      </MemoryRouter>,
    );
    await screen.findByText(/Open my mistake notebook/);
    fireEvent.click(screen.getByText(/Open my mistake notebook/));
    expect(calls).toEqual(["c10-records", "c10-payloads"]);
    expect(screen.getByText("Fix what cost you marks")).toBeTruthy();
    expect(screen.getByText("Subject")).toBeTruthy();
    expect(container.querySelector("[data-class-level]")).toBeNull();
    expect(container.innerHTML).toMatchSnapshot();
  });
});
