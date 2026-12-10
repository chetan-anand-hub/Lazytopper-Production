/**
 * GRADING-JOBS-1 J2 (contract v1.0 §11) — Full Mock keeps `{jobId, idempotencyKey, …}` on its
 * persisted awaiting-upload session, so a reload resumes the SAME job. Reads the clock only
 * through saveFullMockSession (updatedAt) — listed in the CI clock manifest.
 *
 * Scoped run:
 *   pnpm exec vitest run src/components/fullmock/fullMockSession.gradingJob.test.ts
 */
import { describe, it, expect } from "vitest";
import type { StoredGradingJob } from "../../ai/gradingJobs";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import { submittedSittingCodes, findInProgressSession, fullMockJobStore, loadFullMockSession, saveFullMockSession } from "./fullMockSession";

const PAPER = {
  worksheetId: "ct-1",
  createdAt: "2026-10-06T00:00:00.000Z",
  title: "Paper",
  subject: "Maths",
  grade: "10",
  sectionFilter: "All",
  totalMarks: 6,
  questions: [{ qNumber: 1, id: "q1", subject: "Maths", topicKey: "ap", topicLabel: "AP", section: "C", marks: 3, questionText: "Q1" }],
} as PersistedWorksheet;
const OBJ = { awarded: 0, total: 0, perQuestion: [] } as never;

describe("Full Mock — the job lives on the persisted awaiting-upload session", () => {
  it("write / read / clear round-trip on the session (resume after a reload)", () => {
    saveFullMockSession("u-1", {
      code: "FM-M-01",
      name: "Mock 1",
      subject: "Maths",
      grade: "10",
      paper: PAPER,
      startedAt: 1,
      durationMs: 1,
      answers: {},
      flags: [],
      currentQNumber: 1,
      focus: {} as never,
      phase: "awaiting-upload",
      objective: OBJ,
      updatedAt: 1,
    });
    const store = fullMockJobStore("u-1", "FM-M-01");
    expect(store.read()).toBeNull();
    const rec: StoredGradingJob = { v: 1, jobId: "b".repeat(40), idempotencyKey: "k-1", pollPath: `/api/grade-worksheet/jobs/${"b".repeat(40)}`, total: 2, submittedAt: 5, paperKey: "ct-1" };
    store.write(rec);
    expect(loadFullMockSession("u-1", "FM-M-01")?.gradingJob).toEqual(rec);
    expect(store.read()).toEqual(rec);
    store.clear();
    expect(store.read()).toBeNull();
    expect(loadFullMockSession("u-1", "FM-M-01")?.phase).toBe("awaiting-upload");
  });
});

describe("MISSING-PAGE-1 (live finding FM-M-07) — a sitting the account holds as submitted is never 'in progress'", () => {
  const sitting = (code: string, worksheetId: string, phase: "taking" | "awaiting-upload") => ({
    code, name: code, subject: "Maths" as const, grade: "10", paper: { ...PAPER, worksheetId }, startedAt: 1, durationMs: 1,
    answers: {}, flags: [], currentQNumber: 1, focus: {} as never, phase, updatedAt: 0,
  });
  it("(3 sittings: the device keeps 3) keeps only a 'taking' sitting whose code + paper the records hold off the resume card; deletes nothing", () => {
    saveFullMockSession("u-9", sitting("FM-M-07", "ws-7", "taking"));
    saveFullMockSession("u-9", sitting("FM-M-05", "ws-5", "taking"));
    saveFullMockSession("u-9", sitting("FM-M-04", "ws-4", "awaiting-upload"));
    const held = submittedSittingCodes("u-9", [
      { id: "FM-M-07", surface: "full-mock", worksheetId: "ws-7" }, // submitted + graded while away
      { id: "FM-M-05", surface: "full-mock", worksheetId: "another-paper" }, // another paper under the code: never touched
      { id: "FM-M-04", surface: "full-mock", worksheetId: "ws-4" },
      { id: "FM-M-05", surface: "chapter-test", worksheetId: "ws-5" }, // another surface's record never counts for a mock
    ]);
    expect([...held]).toEqual(["FM-M-07"]);
    expect(findInProgressSession("u-9", held)?.code).toBe("FM-M-05"); // FM-M-07 is never offered as "in progress"
    expect(loadFullMockSession("u-9", "FM-M-07")?.phase).toBe("taking"); // nothing deleted: the device copy is kept
    expect(loadFullMockSession("u-9", "FM-M-04")?.phase).toBe("awaiting-upload");
  });
});
