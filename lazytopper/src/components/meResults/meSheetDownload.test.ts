// ME-PROGRESS-4 - "Download PDF" on the in-page graded sheet works for EVERY result type from the cloud record, and is hidden only when the
// record truly has no graded sheet.
import { describe, expect, it, vi } from "vitest";
import { meSheetDownload } from "./MeResultSheet";
import type { SessionRecord } from "../../services/sessionRecords";
import type { WorksheetGradeResponse } from "../../ai/aiClient";

const graded = {
  ok: true, results: [{ qNumber: 1, marksAwarded: 1, totalMarks: 2, couldNotRead: false, annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 }, teacherNote: "" }],
  gradedCount: 1, gradedMarksAwarded: 1, gradedMarksTotal: 2, worksheetTotalMarks: 2, totalQuestions: 1, pendingCount: 0,
} as unknown as WorksheetGradeResponse;
const empty = { ...graded, results: [] } as unknown as WorksheetGradeResponse;

const record = (surface: SessionRecord["surface"], status: SessionRecord["status"] = "graded"): SessionRecord =>
  ({ id: "X-1", worksheetId: "ws-x", surface, title: "T", subject: "maths", topicKeys: [], questionIds: ["a"], status, gradedAt: 1 }) as unknown as SessionRecord;

const base = { ws: null, cachedGrade: null, savedTexts: null as string[] | null, pdfRun: vi.fn() };

describe("meSheetDownload", () => {
  it.each(["worksheet", "chapter-test", "full-mock", "quick-practice", "check-improve"] as const)(
    "%s: a download exists from the saved (cloud) grade even with no local copy",
    (surface) => {
      const fn = meSheetDownload({ ...base, record: record(surface), row: { kind: surface }, savedResponse: graded });
      expect(typeof fn).toBe("function");
    },
  );
  it("Important Questions: a download from the saved check", () => {
    const fn = meSheetDownload({ ...base, record: record("check-improve"), row: { kind: "important-questions", iq: { id: "X-1" } as never }, savedResponse: graded });
    expect(typeof fn).toBe("function");
  });
  it("hidden only when the record truly has no graded sheet: nothing graded, not loaded, or a paper still awaiting its sheet", () => {
    expect(meSheetDownload({ ...base, record: record("full-mock"), row: { kind: "full-mock" }, savedResponse: empty })).toBeUndefined();
    expect(meSheetDownload({ ...base, record: record("full-mock"), row: { kind: "full-mock" }, savedResponse: null })).toBeUndefined();
    expect(meSheetDownload({ ...base, record: record("full-mock", "pending-upload"), row: { kind: "full-mock" }, savedResponse: graded })).toBeUndefined();
  });
});
