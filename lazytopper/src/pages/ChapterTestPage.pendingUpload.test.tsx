// PENDING-UPLOAD-1 PR-1 — "Upload later" on a Chapter Test must be completable.
// Owner-found live bug: the "⏳ Awaiting sheet" card opened a read-only card whose only
// action was Done. These pin the decisions: a pending test re-opens ITS OWN paper on the
// upload step (same code), from this device or the server snapshot; no copy -> an honest
// message, never a rebuilt paper; a graded record still opens read-only.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { buildChapterTestSessionRecord, type SessionRecord } from "../services/sessionRecords";
import { buildChapterTestResponse } from "../services/chapterTestGradeService";
import type { PersistedWorksheet } from "../services/worksheetSessionStore";
import type { ObjectiveScore } from "../services/chapterTestGradeService";

const USER = { uid: "student-1", isLocalSession: false, email: "s@x.com" };
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: USER, loading: false }) }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));

const fs = vi.hoisted(() => ({ snapshot: null as unknown, deleted: [] as string[] }));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: {} }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
  setDoc: vi.fn(async () => {}),
  getDoc: vi.fn(async () => ({ exists: () => fs.snapshot != null, data: () => fs.snapshot })),
  deleteDoc: vi.fn(async (ref: { path: string }) => {
    fs.deleted.push(ref.path);
  }),
}));

const records = vi.hoisted(() => ({ list: [] as unknown[] }));
const sessionPayload = vi.hoisted(() => ({ response: null as unknown }));
vi.mock("../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/sessionRecords")>();
  return {
    ...actual,
    getSessionRecordsFromCloud: async () => records.list,
    getSessionPerQuestion: async () => (sessionPayload.response ? { response: sessionPayload.response } : null),
  };
});

// TEST-SERIES-1: these flows pin the path of an account entitled to every test, written-answer checks, the PDFs and the
// scorecard's tutor (a Board Pass holder); the free / trial gates are pinned in *.seriesGate.test.tsx.
vi.mock("../components/testSeries/WrittenCheckGate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../components/testSeries/WrittenCheckGate")>()),
  useSeriesPaperAccess: () => true,
  useSeriesAccess: () => ({ canCheck: true, canDownload: true, checking: false, failed: false, ownsSeries: false, status: null, retry: () => undefined }), // MYPACKS-TS-1: the pages read the three-state hook
  useBoardPassHolder: () => true,
}));

import ChapterTestPage from "./ChapterTestPage";
import { storedChapterTestScorecardVariant } from "../components/results/scorecardBankLenses";
import {
  saveChapterTestPaper,
  loadChapterTestPaper,
  deleteChapterTestPaper,
} from "../services/chapterTestPaperStore";

const CODE = "CT-M-REALNUMBERS-07";
const paper: PersistedWorksheet = {
  worksheetId: "ct-pending-1",
  createdAt: "2026-10-10",
  title: "Real Numbers test",
  subject: "Maths",
  grade: "10",
  sectionFilter: "All",
  totalMarks: 4,
  code: CODE,
  name: "Real Numbers · Test #7",
  questions: [
    { qNumber: 1, id: "q-a", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "A", marks: 1, questionText: "HCF of 6 and 8?", options: ["1", "2", "3", "4"], answer: "2" },
    { qNumber: 2, id: "q-c", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "C", marks: 3, questionText: "Prove sqrt(2) is irrational.", solutionSteps: ["a", "b", "c"] },
  ],
};
const objective: ObjectiveScore = {
  results: [{ qNumber: 1, id: "q-a", selected: "2", correct: true, awarded: 1, total: 1 }],
  awarded: 1,
  total: 1,
  answeredCount: 1,
  totalQuestions: 1,
};
/** The record the REAL submit writes (builder, not a hand-set status): objective graded, written pending. */
function submittedRecord(): SessionRecord {
  return buildChapterTestSessionRecord({
    paper,
    code: CODE,
    subject: "maths",
    topicKey: "real-numbers",
    uid: "student-1",
    response: buildChapterTestResponse({
      paper,
      objective,
      subjectiveQuestions: paper.questions.filter((q) => q.section !== "A"),
      subjectiveResponse: null,
    }),
  });
}
function record(status: SessionRecord["status"]): SessionRecord {
  return {
    id: CODE,
    worksheetId: paper.worksheetId,
    surface: "chapter-test",
    title: "Real Numbers · Test #7",
    subject: "maths",
    topicKeys: ["real-numbers"],
    questionIds: ["q-a", "q-c"],
    marksAwarded: 1,
    marksTotal: 1,
    status,
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    gradedAt: Date.now(),
    perQuestionRef: `ct:${CODE}`,
    dedupKey: `student-1::${CODE}`,
  } as unknown as SessionRecord;
}

async function mount() {
  render(
    <MemoryRouter initialEntries={["/chapter-test/10/maths/real-numbers"]}>
      <Routes>
        <Route path="/chapter-test/:grade/:subject/:topicKey" element={<ChapterTestPage />} />
      </Routes>
    </MemoryRouter>,
  );
}
const snap = () => ({ code: CODE, name: paper.name ?? "", subject: "Maths" as const, topicKey: "real-numbers", paper, objective });

beforeEach(() => {
  window.localStorage.clear();
  fs.snapshot = null;
  fs.deleted = [];
  records.list = [];
  sessionPayload.response = null;
});
afterEach(() => cleanup());

describe("PENDING-UPLOAD-1 · Chapter Test pending card -> upload step", () => {
  it("★ pending card with this device's copy opens the upload step on the SAME paper (same code, no new record)", async () => {
    records.list = [submittedRecord()];
    expect(records.list[0] as SessionRecord).toMatchObject({ status: "partial" }); // what real submit writes
    saveChapterTestPaper(USER as never, snap());
    await mount();
    fireEvent.click(await screen.findByTestId("ct-history-button", undefined, { timeout: 30000 })); // SESSIONS-PICKER-2: the cards live behind "My results"
    fireEvent.click(await screen.findByText(/Awaiting sheet/));
    await waitFor(() => expect(document.body.textContent).toContain(CODE));
    // The upload step, not the read-only card: no "Done"-only dead end.
    await waitFor(() => expect(document.body.textContent).toMatch(/upload/i));
    expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    expect(document.body.textContent).toContain("Real Numbers · Test #7");
  });

  it("★ local storage empty -> the server snapshot is used (and re-seeded locally)", async () => {
    fs.snapshot = { ...snap(), savedAt: 1 };
    const got = await loadChapterTestPaper(USER as never, CODE);
    expect(got?.paper.worksheetId).toBe("ct-pending-1");
    expect(got?.paper.questions).toHaveLength(2);
    expect(JSON.parse(window.localStorage.getItem("lazytopper.ct.papers.v1.student-1") ?? "[]")).toHaveLength(1);
  });

  // AMENDED 2026-10-11 PAPER-REBUILD-1 (cofounder D102, test (e)): this used to pin the modal's
  // "Upload answer sheet" as a RETRY of the same lookup. Live, that was the owner's dead loop: the
  // button re-ran a lookup that had just failed and the same message came back. After a failed
  // lookup the modal now offers no upload action at all.
  it("★ (e) no copy anywhere -> no 'Upload answer sheet' that re-runs the failed lookup", async () => {
    const { getDoc } = await import("firebase/firestore");
    records.list = [submittedRecord()];
    await mount();
    // RECORD-SAFE-1: the mount mints its code against the student's documents (a few reads); let them finish first.
    await waitFor(() => expect(vi.mocked(getDoc).mock.calls.length).toBeGreaterThan(0));
    await new Promise((r) => setTimeout(r, 50));
    const calls = vi.mocked(getDoc).mock.calls.length;
    fireEvent.click(await screen.findByTestId("ct-history-button", undefined, { timeout: 30000 })); // SESSIONS-PICKER-2: the cards live behind "My results"
    fireEvent.click(await screen.findByText(/Awaiting sheet/));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Done" })).not.toBeNull());
    expect(vi.mocked(getDoc).mock.calls.length - calls, "exactly one snapshot lookup").toBe(1);
    expect(screen.queryByRole("button", { name: /Upload answer sheet/ })).toBeNull();
  });

  it("★ (c) PAPER-REBUILD-1 D103a: no snapshot -> the owner's honest line, 'Start a new test' + Done, NO upload", async () => {
    records.list = [submittedRecord()];
    await mount();
    fireEvent.click(await screen.findByTestId("ct-history-button", undefined, { timeout: 30000 })); // SESSIONS-PICKER-2: the cards live behind "My results"
    fireEvent.click(await screen.findByText(/Awaiting sheet/));
    await waitFor(() =>
      expect(document.body.textContent).toContain(
        "This test was taken before papers were saved, so it can't be uploaded. Start a new test to practise this chapter.",
      ),
    );
    expect(screen.queryByRole("button", { name: /Upload answer sheet/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Done" })).toBeTruthy();
    // The way forward starts a NEW test of this chapter (the paper view), not the old record.
    fireEvent.click(screen.getByRole("button", { name: "Start a new test" }));
    await waitFor(() => expect(document.querySelector(".lt-ct__exit")).not.toBeNull());
    expect(document.body.textContent).not.toContain("This test was taken before papers were saved");
  });

  it("★ a partial record that already has graded written work still opens read-only", async () => {
    records.list = [submittedRecord()];
    sessionPayload.response = { ...buildChapterTestResponse({ paper, objective, subjectiveQuestions: [], subjectiveResponse: null }) };
    saveChapterTestPaper(USER as never, snap());
    await mount();
    fireEvent.click(await screen.findByTestId("ct-history-button", undefined, { timeout: 30000 })); // SESSIONS-PICKER-2: the cards live behind "My results"
    fireEvent.click(await screen.findByText(/Awaiting sheet/));
    await screen.findByRole("button", { name: "Done" });
    sessionPayload.response = null;
  });

  it("★ a graded record still opens read-only (no upload step)", async () => {
    records.list = [record("graded")];
    saveChapterTestPaper(USER as never, snap());
    await mount();
    fireEvent.click(await screen.findByTestId("ct-history-button", undefined, { timeout: 30000 })); // SESSIONS-PICKER-2: the cards live behind "My results"
    fireEvent.click(await screen.findByText(/Real Numbers · Test #7/));
    await screen.findByRole("button", { name: "Done" });
    expect(screen.queryByRole("button", { name: /Upload answer sheet/ })).toBeNull();
  });

  it("★ submitting a test stores its paper + frozen objective (the thing 'Upload later' returns to)", async () => {
    await mount();
    fireEvent.click(await screen.findByRole("button", { name: /Start the test/ }));
    await waitFor(() => expect(document.querySelector(".lt-ct__exit")).not.toBeNull());
    fireEvent.click(document.querySelector(".lt-ct__exit") as HTMLElement);
    fireEvent.click(await screen.findByRole("button", { name: /Submit now/ }));
    await waitFor(() => expect(window.localStorage.getItem("lazytopper.ct.papers.v1.student-1")).not.toBeNull());
    const stored = JSON.parse(window.localStorage.getItem("lazytopper.ct.papers.v1.student-1") ?? "[]");
    expect(stored).toHaveLength(1);
    expect(stored[0].code).toMatch(/^CT-M-/);
    expect(stored[0].paper.questions.length).toBeGreaterThan(5);
    expect(stored[0].objective.totalQuestions).toBeGreaterThan(0);
  });

  it("delete removes this device's copy and the server snapshot; signed-out users store nothing", async () => {
    saveChapterTestPaper(USER as never, snap());
    deleteChapterTestPaper(USER as never, CODE);
    expect(JSON.parse(window.localStorage.getItem("lazytopper.ct.papers.v1.student-1") ?? "[]")).toHaveLength(0);
    expect(fs.deleted).toContain(`sessionRecords/student-1/chapterTestPapers/${CODE}`);
    saveChapterTestPaper({ uid: "x", isLocalSession: true } as never, snap());
    expect(window.localStorage.getItem("lazytopper.ct.papers.v1.x")).toBeNull();
  });
});

describe("PENDING-UPLOAD-1 · stored pending scorecard variant", () => {
  const input = (extra: object) => ({ gradedDateLabel: "10 Oct 2026", response: null, onDone: () => {}, ...extra });
  it("★ has a primary 'Upload answer sheet' action next to Done when a handler is supplied", () => {
    const onUploadSheet = vi.fn();
    const v = storedChapterTestScorecardVariant(record("pending-upload"), input({ onUploadSheet }));
    expect(v.actions.map((a) => a.label)).toEqual(["Upload answer sheet", "Done"]);
    v.actions[0].onClick?.();
    expect(onUploadSheet).toHaveBeenCalledOnce();
  });
  it("without a handler it is exactly as before (Done only) — other callers unchanged", () => {
    const v = storedChapterTestScorecardVariant(record("pending-upload"), input({}));
    expect(v.actions.map((a) => a.label)).toEqual(["Done"]);
  });
});
