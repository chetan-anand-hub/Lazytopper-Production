/**
 * SCORECARD-MI-1 PR-2 (B7) — the re-downloaded graded worksheet PDF's coaching line speaks in
 * MARKS when the locally cached grade response carries GRADER-CORE-1 v2 `marksLostByType`, and
 * keeps today's record COUNTS otherwise (an old cached grade is never converted). The DotStrip
 * stays record-based counts (the SessionRecord shape is gate-frozen).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import type { SessionRecord } from "../../services/sessionRecords";
import type { WorksheetGradeResponse } from "../../ai/aiClient";

const h = vi.hoisted(() => ({
  records: [] as unknown[],
  grade: null as unknown,
  exportPdf: vi.fn(async (_args: { coaching: string }) => "file.pdf"),
}));
vi.mock("../../services/progressStore", () => ({
  getSurfaceHistory: () => h.records,
  getSubjectProgress: () => null,
}));
vi.mock("../../services/worksheetSessionStore", () => ({
  getWorksheetSession: () => ({ worksheetId: "ws-1", title: "Sheet", questions: [] }),
  getWorksheetGrade: () => h.grade,
}));
vi.mock("../worksheet/worksheetPdfExport", () => ({
  exportGradedWorksheetPdf: (args: { coaching: string }) => h.exportPdf(args),
}));

import SurfaceHistory, { storedCoaching } from "./SurfaceHistory";
import { zeroMarksLost } from "../../lib/mistakeDisplay";

const RECORD = {
  id: "WS-M-REAL-01",
  worksheetId: "ws-1",
  surface: "worksheet",
  title: "Real Numbers · Worksheet",
  subject: "maths",
  topicKeys: ["real-numbers"],
  questionIds: ["q1", "q2"],
  marksAwarded: 4,
  marksTotal: 10,
  status: "graded",
  // the record's COUNTS: one silly slip, two concept gaps
  fourType: { conceptual: 2, calculation: 0, silly: 1, presentation: 0 },
  sectionBreakdown: null,
  gradedAt: Date.UTC(2026, 9, 1),
  perQuestionRef: "ws-1",
  dedupKey: "u::WS-M-REAL-01",
} as unknown as SessionRecord;

const q = (n: number, total: number, awarded: number, marks?: Partial<ReturnType<typeof zeroMarksLost>>) => ({
  qNumber: n,
  couldNotRead: false,
  totalMarks: total,
  marksAwarded: awarded,
  annotatedSteps: [],
  mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
  teacherNote: "",
  ...(marks ? { marksLostByType: { ...zeroMarksLost(), ...marks } } : {}),
});
const gradeOf = (results: unknown[], pendingCount = 0): WorksheetGradeResponse =>
  ({
    ok: true,
    results,
    totalQuestions: results.length,
    gradedCount: results.length,
    pendingCount,
    gradedMarksAwarded: 4,
    gradedMarksTotal: 10,
    worksheetTotalMarks: 10,
  }) as unknown as WorksheetGradeResponse;

/** v2: Q1 lost 5 (conceptual 3, silly 0.5, unattempted 1.5), Q2 lost 1 (untyped). */
const V2_GRADE = gradeOf([q(1, 5, 0, { conceptual: 3, silly: 0.5, unattempted: 1.5 }), q(2, 5, 4, { untyped: 1 })], 1);
/** The same paper as an OLD cached grade — no marksLostByType anywhere. */
const V1_GRADE = gradeOf([q(1, 5, 0), q(2, 5, 4)], 1);

beforeEach(() => {
  h.records = [RECORD];
  h.grade = null;
  h.exportPdf.mockClear();
});
afterEach(() => cleanup());

describe("storedCoaching — marks when the cached grade carries them, counts otherwise", () => {
  it("★ v2 cached grade → the line speaks in MARKS, groups from lib/mistakeDisplay", () => {
    const line = storedCoaching(RECORD, V2_GRADE);
    expect(line).toContain("Learn this: 3 marks to gain");
    expect(line).toContain("You already know this: 0.5 marks to gain");
    // NA-INCOMPLETE-1: Q1 was ANSWERED (3.5 lost to work), so its 1.5 skipped marks are "left incomplete", not "not attempted".
    expect(line).toContain("1.5 marks left incomplete — parts of answered questions you skipped or crossed out, not counted as a mistake.");
    expect(line).toContain("1 mark lost, reason not recorded.");
    expect(line).toContain("Re-upload the 1 pending page");
    // never the record's counts in a marks line
    expect(line).not.toMatch(/knowledge gaps?\b|careless slip/);
  });

  it("CONTROL — an old cached grade (no marksLostByType) keeps today's COUNTS line, byte-identical", () => {
    const today = storedCoaching(RECORD);
    expect(storedCoaching(RECORD, V1_GRADE)).toBe(today);
    expect(storedCoaching(RECORD, null)).toBe(today);
    expect(today).toContain("2 knowledge gaps");
    expect(today).toContain("1 careless slip");
    expect(today).not.toMatch(/\d marks? to gain/);
  });

  it("a not-ok cached grade is never read for marks", () => {
    expect(storedCoaching(RECORD, { ...V2_GRADE, ok: false })).toBe(storedCoaching(RECORD));
  });
});

describe("the real download path passes the cached grade into the coaching", () => {
  async function downloadFromHistory() {
    render(<SurfaceHistory surface="worksheet" uid="u-1" />);
    fireEvent.click(screen.getByRole("button", { name: /Re-open the Real Numbers · Worksheet scorecard/ }));
    const download = await screen.findByRole("button", { name: /Download graded sheet/ });
    // the export resolves and the busy flag clears inside act (no stray state update)
    await act(async () => {
      fireEvent.click(download);
    });
    // SPEED-PH-1: the PDF engine is a dynamic import now, so the export fires a tick after the tap.
    await waitFor(() => expect(h.exportPdf).toHaveBeenCalledTimes(1));
    return h.exportPdf.mock.calls[0][0].coaching;
  }

  it("★ v2 cached grade → the exported PDF's coaching is in marks", async () => {
    h.grade = V2_GRADE;
    const coaching = await downloadFromHistory();
    expect(coaching).toContain("Learn this: 3 marks to gain");
  });

  it("CONTROL — old cached grade → the exported PDF's coaching is the record's counts", async () => {
    h.grade = V1_GRADE;
    const coaching = await downloadFromHistory();
    expect(coaching).toContain("2 knowledge gaps");
    expect(coaching).not.toMatch(/marks to gain/);
  });
});

// SHEET-HEADER-1 — the history list's re-download names the record's kind and its marking time.
describe("SHEET-HEADER-1 · history download header", () => {
  it("★ a worksheet record -> kindLabel 'Worksheet' + gradedAt = record.gradedAt", async () => {
    h.grade = V1_GRADE;
    render(<SurfaceHistory surface="worksheet" uid="u-1" />);
    fireEvent.click(screen.getByRole("button", { name: /Re-open the Real Numbers · Worksheet scorecard/ }));
    const download = await screen.findByRole("button", { name: /Download graded sheet/ });
    await act(async () => {
      fireEvent.click(download);
    });
    await waitFor(() => expect(h.exportPdf).toHaveBeenCalledTimes(1));
    const args = h.exportPdf.mock.calls[0][0] as unknown as { kindLabel?: string; gradedAt?: number };
    expect(args.kindLabel).toBe("Worksheet");
    expect(args.gradedAt).toBe(RECORD.gradedAt);
  });
});

// PDF-FEEDBACK-1 — the history list's re-download was a silent catch: a failed PDF ended the spinner and said nothing.
describe("PDF-FEEDBACK-1 · history download progress + honest failure", () => {
  it("★★ a PDF that cannot be made shows the honest line on the re-opened scorecard", async () => {
    h.grade = V1_GRADE;
    h.exportPdf.mockImplementationOnce(async () => {
      throw new Error("pdf_blank_capture");
    });
    render(<SurfaceHistory surface="worksheet" uid="u-1" />);
    fireEvent.click(screen.getByRole("button", { name: /Re-open the Real Numbers · Worksheet scorecard/ }));
    const download = await screen.findByRole("button", { name: /Download graded sheet/ });
    await act(async () => {
      fireEvent.click(download);
    });
    const alert = await screen.findByTestId("scorecard-pdf-error");
    expect(alert.textContent).toBe("Couldn't make the PDF on this device. Please try again or use a laptop.");
  });

  it("★★ while the PDF is made the button reads 'page X of N' and a second tap does nothing", async () => {
    h.grade = V1_GRADE;
    let finish: () => void = () => {};
    h.exportPdf.mockImplementationOnce((async (args: { onProgress?: (d: number, t: number) => void }) => {
      args.onProgress?.(0, 4);
      args.onProgress?.(2, 4);
      await new Promise<void>((r) => (finish = r));
      return "file.pdf";
    }) as unknown as (a: { coaching: string }) => Promise<string>);
    render(<SurfaceHistory surface="worksheet" uid="u-1" />);
    fireEvent.click(screen.getByRole("button", { name: /Re-open the Real Numbers · Worksheet scorecard/ }));
    const download = await screen.findByRole("button", { name: /Download graded sheet/ });
    await act(async () => {
      fireEvent.click(download);
    });
    const busy = await screen.findByRole("button", { name: /Making your PDF… page 3 of 4/ }, { timeout: 10_000 });
    expect((busy as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(busy);
    await act(async () => {
      finish();
    });
    expect(h.exportPdf).toHaveBeenCalledTimes(1);
    await screen.findByRole("button", { name: /Download graded sheet/ });
    expect(screen.queryByTestId("scorecard-pdf-error")).toBeNull();
  });

  it("★★ PDF-FEEDBACK-2: close the card and re-open a record -> the old failure line is gone", async () => {
    h.grade = V1_GRADE;
    h.exportPdf.mockImplementationOnce(async () => {
      throw new Error("pdf_blank_capture");
    });
    render(<SurfaceHistory surface="worksheet" uid="u-1" />);
    const row = screen.getByRole("button", { name: /Re-open the Real Numbers · Worksheet scorecard/ });
    fireEvent.click(row);
    const download = await screen.findByRole("button", { name: /Download graded sheet/ });
    await act(async () => {
      fireEvent.click(download);
    });
    await screen.findByTestId("scorecard-pdf-error");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: /Download graded sheet/ })).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: /Re-open the Real Numbers · Worksheet scorecard/ }));
    await screen.findByRole("button", { name: /Download graded sheet/ });
    expect(screen.queryByTestId("scorecard-pdf-error")).toBeNull();
  });
});
