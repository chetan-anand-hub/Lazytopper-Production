// GRADE-INTERRUPT-1 — Full Mock: an INTERRUPTED paper always reaches its scorecard (harness of FullMockPage.markOnPhoto.test.tsx).
// (was) MARK-ON-PHOTO-2 — Full Mock: "Mark it on your photo" on a FRESH result and on a RE-OPENED one. After the (stubbed) mark the
// scorecard's headline score and the row move; on a re-opened mock the score is the RECORD's (review S1), so the page must swap
// in the record the mark re-saved — this test is RED when it keeps the stale one.
import { describe, it, expect, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { buildFullMockSessionRecord, type SessionRecord } from "../services/sessionRecords";
import type { PersistedWorksheet } from "../services/worksheetSessionStore";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";

const USER = { uid: "student-1", isLocalSession: false, email: "s@x.com" };
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: USER, loading: false }) }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../ai/paidCallHeaders", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../ai/paidCallHeaders")>();
  return { ...actual, paidCallHeaders: async () => ({ "X-Lazytopper-Uid": "student-1", Authorization: "Bearer tok" }) };
});
const fs = vi.hoisted(() => ({ docs: {} as Record<string, unknown> }));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: {} }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
  setDoc: vi.fn(async () => {}),
  getDoc: vi.fn(async (ref: { path: string }) => ({ exists: () => fs.docs[ref.path] != null, data: () => fs.docs[ref.path], metadata: { fromCache: false } })),
  deleteDoc: vi.fn(async () => {}),
}));
const records = vi.hoisted(() => ({ list: [] as unknown[], response: null as unknown }));
vi.mock("../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/sessionRecords")>();
  return {
    ...actual,
    getSessionRecordsFromCloud: async () => records.list,
    getSessionPerQuestion: async () => (records.response ? { response: records.response } : null),
  };
});
vi.mock("../components/usage/useFairUse", () => ({
  useFairUse: () => ({ limit: null, snapshot: null, clearLimit: () => {}, noteGraded: () => {}, handleRefusal: async () => false, blockPaperStart: () => false }),
}));
vi.mock("../components/results/useDetailLock", () => ({ useDetailLock: () => "open" }));
vi.mock("../components/chaptertest/ChapterTestUploadPanel", () => ({
  default: (p: { onGrade: (u: unknown) => void }) => (
    <button type="button" onClick={() => p.onGrade({ imageBase64: "x", imageMimeType: "application/pdf" })}>stub-grade</button>
  ),
}));
const svc = vi.hoisted(() => ({ upload: vi.fn(), mark: vi.fn(), missing: vi.fn() }));
vi.mock("../services/fullMockGradeService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/fullMockGradeService")>()),
  gradeFullMockUpload: svc.upload,
  markFullMockQuestion: svc.mark,
  gradeFullMockMissingPage: svc.missing,
}));
vi.mock("../components/testSeries/WrittenCheckGate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../components/testSeries/WrittenCheckGate")>()),
  useSeriesPaperAccess: () => true,
  useSeriesAccess: () => ({ canCheck: true, canDownload: true, checking: false, failed: false, ownsSeries: false, status: null, retry: () => undefined }),
  useBoardPassHolder: () => true,
}));

import FullMockPage from "./FullMockPage";
import { awaitingPaperResponse } from "../components/papers/paperDownloadRecord";
import { __resetUsageClientForTests } from "../services/usageClient";
import { GradingJobInterruptedError, type GradingJobRow, type StoredGradingJob } from "../ai/gradingJobs";
import { saveFullMockSession } from "../components/fullmock/fullMockSession";

const CODE = "FM-M-02";
const paper: PersistedWorksheet = {
  worksheetId: "fm-downloaded-1", createdAt: "2026-10-17", title: "Maths · Mock #2", subject: "Maths", grade: "10", sectionFilter: "All",
  totalMarks: 7, code: CODE, name: "Maths · Mock #2",
  questions: [
    { qNumber: 1, id: "q-a1", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "A", marks: 1, questionText: "HCF of 6 and 8?", options: ["1", "2", "3", "4"], answer: "2" },
    { qNumber: 2, id: "q-c", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "C", marks: 3, questionText: "Prove sqrt(2) is irrational.", solutionSteps: ["a", "b", "c"] },
    { qNumber: 3, id: "q-c2", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "C", marks: 3, questionText: "Prove sqrt(3) is irrational.", solutionSteps: ["a", "b", "c"] },
  ],
} as PersistedWorksheet;
const row = (qNumber: number, total: number, awarded: number): WorksheetQuestionGrade => ({
  qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: Math.round((awarded / total) * 100),
  annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
});
const unread = (qNumber: number, total: number) => ({ qNumber, couldNotRead: true, totalMarks: total, note: "We couldn't read this answer." }) as WorksheetQuestionGrade;
/** What the server leaves for a question an interrupted check never reached (jobs.cjs interruptedRow). */
const interrupted = (qNumber: number, total: number) =>
  ({ qNumber, couldNotRead: true, totalMarks: total, marksAwarded: 0, notGraded: "interrupted", note: "Not graded — the check was interrupted before this question was marked. You have not been charged for it; grade it again." }) as unknown as WorksheetQuestionGrade;
const resp = (rows: WorksheetQuestionGrade[]): WorksheetGradeResponse => {
  const graded = rows.filter((r) => !r.couldNotRead);
  return {
    ok: true, worksheetId: paper.worksheetId, results: rows, totalQuestions: rows.length, gradedCount: graded.length, pendingCount: rows.length - graded.length,
    gradedMarksAwarded: graded.reduce((s, r) => s + (r.marksAwarded ?? 0), 0), gradedMarksTotal: graded.reduce((s, r) => s + (r.totalMarks ?? 0), 0), worksheetTotalMarks: 7,
  };
};
const hero = () => (document.querySelector(".lt-sc__big")?.textContent ?? "").replace(/\s+/g, " ").trim();
const OBJ = { results: [{ qNumber: 1, id: "q-a1", selected: "2", correct: true, awarded: 1, total: 1 }], awarded: 1, total: 1, answeredCount: 1, totalQuestions: 1 };
const JOB_ID = "d".repeat(40);
/** The job client's interruption: Q2 marked 2/3, Q3 never reached. */
const jobRows = (): GradingJobRow[] => [
  { ...row(2, 3, 2), index: 0, final: true } as unknown as GradingJobRow,
  { ...interrupted(3, 3), index: 1, final: true } as unknown as GradingJobRow,
];
const SNAP_PATH = `sessionRecords/student-1/fullMockPapers/${CODE}`;
function savedRecord(response: WorksheetGradeResponse): SessionRecord {
  return buildFullMockSessionRecord({ paper, code: CODE, subject: "maths", uid: "student-1", response });
}
function mount(search = "") {
  render(
    <MemoryRouter initialEntries={[`/full-mock/10/maths${search}`]}>
      <Routes><Route path="/full-mock/:grade/:subject" element={<FullMockPage />} /></Routes>
    </MemoryRouter>,
  );
}

// The page opens the dialog with a lazy import(): load the (stubbed) module up front, so a cold run does not spend the wait
// below transforming it.
beforeAll(async () => {
  await import("../components/grading/MissingPageUploadDialog");
  await import("../components/grading/MissingPagesDialog");
  await import("../components/results/MissingPageDialog");
});

beforeEach(() => {
  window.localStorage.clear();
  __resetUsageClientForTests();
  records.list = [];
  records.response = null;
  fs.docs = {};
  svc.upload.mockReset();
  svc.mark.mockReset();
  svc.missing.mockReset();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ enforced: false }), { status: 200 })));
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});


const interruptedErr = () => new GradingJobInterruptedError(jobRows(), paper.worksheetId);
const interruptedResponse = () => resp([row(1, 1, 1), row(2, 3, 2), interrupted(3, 3)]);
const seedAwaiting = () => {
  records.list = [buildFullMockSessionRecord({ paper, code: CODE, subject: "maths", uid: "student-1", response: awaitingPaperResponse(paper) })];
  fs.docs[SNAP_PATH] = { code: CODE, name: "Maths · Mock #2", subject: "Maths", grade: "10", paper, startedAt: 1, durationMs: 0, objective: OBJ, savedAt: 1 };
};

// CI: each case mounts the whole Full Mock page and walks a job to its end; under a loaded shard one overran 30 s (passes locally).
describe("GRADE-INTERRUPT-1 · Full Mock — a restart never leaves a student without a result", { timeout: 90_000 }, () => {
  it("★★ (1) FRESH, upload still in memory: the scorecard, the interrupted line with its upload offer, AND 'Grade the remaining 1 question'", async () => {
    seedAwaiting();
    svc.upload.mockRejectedValue(interruptedErr());
    mount(`?upload=${CODE}`);
    fireEvent.click(await screen.findByRole("button", { name: "stub-grade" }, { timeout: 60000 }));
    // the scorecard: the marked question counts, out of the paper's FULL marks, and the interrupted one is named - not "Not attempted"
    const line = await screen.findByTestId("sc-missing-page-not-found", {}, { timeout: 30000 });
    expect(line.textContent).toBe("Q3 · Not marked yet — the check was interrupted. Upload these pages again to mark them (free).");
    expect(hero()).toMatch(/^3 \/ 7/);
    expect(screen.queryByTestId("sc-missing-page-nothing-owed")).toBeNull();
    expect(screen.queryByTestId("sc-not-found-not-attempted")).toBeNull(); // never counted Not attempted
    expect(screen.queryByTestId("sc-missing-page-unreadable")).toBeNull(); // nor "page too blurry"
    expect(screen.getByTestId("sc-missing-page-btn")).toBeTruthy(); // the re-upload offer
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    // and, because the upload is still in this page's memory, the old one-tap offer stays
    expect(await screen.findByTestId("ct-grade-remaining")).toBeTruthy();
    expect(screen.getByTestId("ct-missing-page-interrupted").textContent).toMatch(/^Q3 · Not marked yet/);
  }, 150000);

  it("★★ (2) FRESH, upload GONE (a reload re-opened the stored job): still the scorecard + the download + the re-upload offer, no dead end", async () => {
    seedAwaiting();
    const stored: StoredGradingJob = { v: 1, jobId: JOB_ID, idempotencyKey: "k-1", pollPath: `/api/grade-worksheet/jobs/${JOB_ID}`, total: 2, submittedAt: Date.now(), paperKey: paper.worksheetId };
    saveFullMockSession(USER.uid, {
      code: CODE, name: "Maths · Mock #2", subject: "Maths", grade: "10", paper, startedAt: 1, durationMs: 0, answers: {}, flags: [], currentQNumber: 1,
      focus: {} as never, phase: "awaiting-upload", objective: OBJ, gradingJob: stored,
    } as never);
    svc.upload.mockRejectedValue(interruptedErr());
    mount();
    const line = await screen.findByTestId("sc-missing-page-not-found", {}, { timeout: 60000 });
    expect(line.textContent).toMatch(/^Q3 · Not marked yet — the check was interrupted/);
    expect(hero()).toMatch(/^3 \/ 7/);
    expect(svc.upload.mock.calls[0][0].job.resumeOnly).toBe(true); // proves this is the no-upload path
    expect(screen.getByTestId("sc-missing-page-btn")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(await screen.findByRole("button", { name: /Graded sheet/ })).toBeTruthy(); // the graded-sheet download works
    expect(screen.queryByTestId("ct-grade-remaining")).toBeNull(); // no upload in memory -> no one-tap re-mark, the upload offer is the way
    expect(screen.getByTestId("ct-add-interrupted")).toBeTruthy();
  }, 150000);

  it("★★ (3) RE-OPENED from My results: an interrupted record opens the several-page upload dialog listing the interrupted question", async () => {
    const before = interruptedResponse();
    records.list = [savedRecord(before)];
    records.response = before;
    fs.docs[SNAP_PATH] = { code: CODE, name: "Maths · Mock #2", subject: "Maths", grade: "10", paper, startedAt: 1, durationMs: 0, objective: OBJ, savedAt: 1 };
    mount(`?review=${CODE}`);
    const line = await screen.findByTestId("sc-missing-page-not-found", {}, { timeout: 60000 });
    expect(line.textContent).toMatch(/^Q3 · Not marked yet — the check was interrupted/);
    const after = resp([row(1, 1, 1), row(2, 3, 2), row(3, 3, 3)]);
    svc.missing.mockResolvedValue({ kind: "marked", response: after, record: savedRecord(after) });
    fireEvent.click(screen.getByTestId("sc-missing-page-btn"));
    // interrupted questions open the SEVERAL-page dialog (a paper is many pages); it lists the interrupted question
    expect(await screen.findByTestId("missing-page-dialog", {}, { timeout: 30000 })).toBeTruthy();
    expect(screen.getByTestId("missing-pages-file")).toBeTruthy(); // the several-page dialog (the one-photo one has "missing-page-file")
    expect(screen.getByTestId("missing-page-line").textContent).toMatch(/^Q3 · Not marked yet/);
    expect(svc.missing).not.toHaveBeenCalled();
  }, 150000);
});
