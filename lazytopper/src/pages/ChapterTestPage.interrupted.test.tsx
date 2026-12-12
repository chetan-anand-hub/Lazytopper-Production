// GRADE-INTERRUPT-1 — Chapter Test: a RE-OPENED paper whose check was interrupted offers the one-page upload (harness of
// ChapterTestPage.markOnPhoto.test.tsx). (was) MARK-ON-PHOTO-2 — Chapter Test: "Mark it on your photo" on a FRESH result and on a RE-OPENED one. After the (stubbed) mark
// the scorecard's headline score and the row move; on a re-opened test the score is the RECORD's (review S1), so the page must
// swap in the record the mark re-saved — this test is RED when it keeps the stale one.
import { describe, it, expect, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { SessionRecord } from "../services/sessionRecords";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";

vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: { uid: "student-1", isLocalSession: false, email: "s@x.com" }, loading: false }) }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../components/usage/useFairUse", () => ({
  useFairUse: () => ({ limit: null, snapshot: null, clearLimit: () => {}, noteGraded: () => {}, handleRefusal: async () => false, blockPaperStart: () => false }),
}));
vi.mock("../components/results/useDetailLock", () => ({ useDetailLock: () => "open" }));
vi.mock("../components/testSeries/WrittenCheckGate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../components/testSeries/WrittenCheckGate")>()),
  useSeriesPaperAccess: () => true,
  useSeriesAccess: () => ({ canCheck: true, canDownload: true, checking: false, failed: false, ownsSeries: false, status: null, retry: () => undefined }),
  useBoardPassHolder: () => true,
}));
vi.mock("../components/chaptertest/ChapterTestUploadPanel", () => ({
  default: (p: { onGrade: (u: unknown) => void }) => (
    <button type="button" onClick={() => p.onGrade({ imageBase64: "JVBER", imageMimeType: "application/pdf" })}>stub-grade</button>
  ),
}));
const store = vi.hoisted(() => ({ list: [] as unknown[], response: null as unknown }));
vi.mock("../services/sessionRecords", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/sessionRecords")>()),
  getSessionRecordsFromCloud: async () => store.list,
  getSessionPerQuestion: async () => (store.response ? { response: store.response } : null),
}));
const snap = vi.hoisted(() => ({ value: null as unknown }));
vi.mock("../services/chapterTestPaperStore", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/chapterTestPaperStore")>()),
  loadChapterTestPaper: async () => snap.value,
  deleteChapterTestPaper: vi.fn(),
}));
const svc = vi.hoisted(() => ({ upload: vi.fn(), mark: vi.fn() }));
vi.mock("../services/chapterTestGradeService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/chapterTestGradeService")>()),
  gradeChapterTestUpload: svc.upload,
  markChapterTestQuestion: svc.mark,
}));

import ChapterTestPage from "./ChapterTestPage";

const PAGE = "/chapter-test/10/maths/real-numbers";
const CODE = "CT-M-REALNUMBERS-07";
const row = (qNumber: number, total: number, awarded: number): WorksheetQuestionGrade => ({
  qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: Math.round((awarded / total) * 100),
  annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
});
/** What the server leaves for a question an interrupted check never reached (jobs.cjs interruptedRow). */
const interrupted = (qNumber: number, total: number) =>
  ({ qNumber, couldNotRead: true, totalMarks: total, marksAwarded: 0, notGraded: "interrupted", note: "Not graded — the check was interrupted before this question was marked. You have not been charged for it; grade it again." }) as unknown as WorksheetQuestionGrade;
const resp = (rows: WorksheetQuestionGrade[]): WorksheetGradeResponse => {
  const graded = rows.filter((r) => !r.couldNotRead);
  return {
    ok: true, worksheetId: "ct-1", results: rows, totalQuestions: rows.length, gradedCount: graded.length, pendingCount: rows.length - graded.length,
    gradedMarksAwarded: graded.reduce((s, r) => s + (r.marksAwarded ?? 0), 0), gradedMarksTotal: graded.reduce((s, r) => s + (r.totalMarks ?? 0), 0),
    worksheetTotalMarks: rows.reduce((s, r) => s + (r.totalMarks ?? 0), 0),
  };
};
const hero = () => (document.querySelector(".lt-sc__big")?.textContent ?? "").replace(/\s+/g, " ").trim();

function record(over: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id: CODE, worksheetId: "ct-1", surface: "chapter-test", title: "Real Numbers · Test #7", subject: "maths", topicKeys: ["real-numbers"],
    questionIds: ["q-a", "q-c"], marksAwarded: 1, marksTotal: 4, status: "graded",
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, sectionBreakdown: null, gradedAt: 1_790_000_000_000,
    perQuestionRef: `ct:${CODE}`, dedupKey: `student-1::${CODE}`, ...over,
  } as SessionRecord;
}
function mount(at = PAGE) {
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes><Route path="/chapter-test/:grade/:subject/:topicKey" element={<ChapterTestPage />} /></Routes>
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
  store.list = [];
  store.response = null;
  snap.value = null;
  svc.upload.mockReset();
  svc.mark.mockReset();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("GRADE-INTERRUPT-1 · Chapter Test — reopened from My results", () => {
  it("★★ a partial record with an interrupted question is NOT a dead end: the box names it and offers the free upload", async () => {
    store.list = [record({ status: "partial", marksAwarded: 3 })];
    store.response = resp([row(1, 1, 1), row(2, 3, 2), interrupted(3, 3)]);
    snap.value = { code: CODE, name: "Real Numbers · Test #7", subject: "Maths", topicKey: "real-numbers", paper: { worksheetId: "ct-1", questions: [] }, objective: { results: [], awarded: 1, total: 1, answeredCount: 1, totalQuestions: 1 } };
    mount(`${PAGE}?review=${CODE}`);
    const line = await screen.findByTestId("sc-missing-page-not-found", {}, { timeout: 60000 });
    expect(line.textContent).toBe("Q3 · Not marked yet — the check was interrupted. Upload these pages again to mark them (free).");
    expect(screen.queryByTestId("sc-not-found-not-attempted")).toBeNull();
    fireEvent.click(screen.getByTestId("sc-missing-page-btn"));
    expect(await screen.findByText(/Q3 · Not marked yet/, {}, { timeout: 30000 })).toBeTruthy();
  }, 150000);

  it("CONTROL: the same record with the question simply interrupted-but-no-saved-paper offers no button (never a dead upload)", async () => {
    store.list = [record({ status: "partial", marksAwarded: 3 })];
    store.response = resp([row(1, 1, 1), row(2, 3, 2), interrupted(3, 3)]);
    snap.value = null;
    mount(`${PAGE}?review=${CODE}`);
    await waitFor(() => expect(document.querySelector(".lt-sc__big")).not.toBeNull(), { timeout: 60000 });
    expect(screen.queryByTestId("sc-missing-page-btn")).toBeNull();
  }, 150000);
});
