// FOLLOWUPS-1 B [FU-SCORECARD-TUTOR-REST] — Chapter Test: "Ask the tutor why I lost this mark"
// on a SAVED test's scorecard, and the tutor's back arrow returns to THAT scorecard.
//   A  the button renders on a question that lost marks, and not on a full-marks one;
//   B  its hop carries from=<record id>, q=<bank id>, returnTo=<this page>?review=<record id>,
//      and fires tutor_from_scorecard { surface: "chapter_test" };
//   C  landing on ?review=<id> reopens that scorecard ONCE via the existing reopen
//      (openStored), strips the param with replace, and makes ZERO recording calls;
//   D  signed out / another account's record / misaligned ids -> no button / no reopen.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import type { SessionRecord } from "../services/sessionRecords";

const auth = vi.hoisted(() => ({ user: { uid: "student-1", isLocalSession: false, email: "s@x.com" } as unknown }));
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
const track = vi.hoisted(() => vi.fn());
vi.mock("../analytics/analytics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../analytics/analytics")>()),
  trackOnboardingEvent: track,
}));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: {} }));
const setDoc = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
  setDoc,
  getDoc: vi.fn(async () => ({ exists: () => false, data: () => null })),
  deleteDoc: vi.fn(async () => {}),
}));

const store = vi.hoisted(() => ({ list: [] as unknown[], response: null as unknown, reads: 0 }));
const writes = vi.hoisted(() => ({ record: vi.fn(), payload: vi.fn(), partial: vi.fn(), grade: vi.fn() }));
vi.mock("../services/sessionRecords", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/sessionRecords")>()),
  getSessionRecordsFromCloud: async () => {
    store.reads += 1;
    return store.list;
  },
  getSessionPerQuestion: async () => (store.response ? { response: store.response } : null),
  writeSessionRecord: writes.record,
  writeSessionPerQuestion: writes.payload,
}));
vi.mock("../services/chapterTestGradeService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/chapterTestGradeService")>()),
  writeChapterTestPartialRecord: writes.partial,
  gradeChapterTestUpload: writes.grade,
}));

// TUTOR-RETURN-SHEET-1 - the shared graded-sheet exporter is observed, never run; the detail lock is steerable.
const sheet = vi.hoisted(() => ({ exportGraded: vi.fn(async () => "x.pdf"), exportKey: vi.fn(async () => "k.pdf"), lock: "open" as "open" | "locked" }));
vi.mock("../components/worksheet/worksheetPdfExport", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../components/worksheet/worksheetPdfExport")>()),
  exportGradedWorksheetPdf: sheet.exportGraded,
  exportWorksheetPdf: sheet.exportKey, // C12-STORED-SHEET-1: the answer key exporter, observed
}));
vi.mock("../components/results/useDetailLock", () => ({ useDetailLock: () => sheet.lock }));
// TEST-SERIES-1: these flows pin the path of an account entitled to every test, written-answer checks, the PDFs and the
// scorecard's tutor (a Board Pass holder); the free / trial gates are pinned in *.seriesGate.test.tsx.
const tsGate = vi.hoisted(() => ({ boardPass: true, canDownload: true }));
vi.mock("../components/testSeries/WrittenCheckGate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../components/testSeries/WrittenCheckGate")>()),
  useSeriesPaperAccess: () => true,
  useSeriesAccess: () => ({ canCheck: true, canDownload: tsGate.canDownload, checking: false, failed: false, ownsSeries: false, status: null, retry: () => undefined }), // MYPACKS-TS-1: the pages read the three-state hook
  useBoardPassHolder: () => tsGate.boardPass,
}));

import ChapterTestPage from "./ChapterTestPage";
import { bankIndexEntries } from "../data/bankChapters/bankIdIndex";
import { resolveCanonicalSlug } from "../data/syllabus/canonicalTopicSlug";

const CODE = "CT-M-REALNUMBERS-07";
const PAGE = "/chapter-test/10/maths/real-numbers";
const grade = (qNumber: number, totalMarks: number, marksAwarded: number) => ({
  qNumber,
  couldNotRead: false,
  ok: true,
  totalMarks,
  marksAwarded,
  percentage: Math.round((marksAwarded / totalMarks) * 100),
});
const RESPONSE = {
  ok: true,
  results: [grade(1, 1, 1), grade(2, 3, 1)],
  gradedMarksAwarded: 2,
  gradedMarksTotal: 4,
  gradedCount: 2,
  totalQuestions: 2,
  pendingCount: 0,
};
function record(over: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id: CODE,
    worksheetId: "ct-1",
    surface: "chapter-test",
    title: "Real Numbers · Test #7",
    subject: "maths",
    topicKeys: ["real-numbers"],
    questionIds: ["q-a", "q-c"],
    marksAwarded: 2,
    marksTotal: 4,
    status: "graded",
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null,
    gradedAt: 1_790_000_000_000,
    perQuestionRef: `ct:${CODE}`,
    dedupKey: `student-1::${CODE}`,
    ...over,
  } as SessionRecord;
}

let lastLocation = "";
let goBack: () => void = () => {};
function Probe() {
  const l = useLocation();
  lastLocation = l.pathname + l.search;
  const nav = useNavigate();
  goBack = () => nav(-1);
  return null;
}
function mount(at = PAGE) {
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route path="/chapter-test/:grade/:subject/:topicKey" element={<><ChapterTestPage /><Probe /></>} />
        <Route path="/tutor/:grade/:subject/:topicKey" element={<Probe />} />
      </Routes>
    </MemoryRouter>,
  );
}
/** SESSIONS-PICKER-2: the saved tests live behind "My results" (the rail moved into its panel). */
async function openSavedTest() {
  fireEvent.click(await screen.findByTestId("ct-history-button"));
  fireEvent.click(await screen.findByText(/Real Numbers · Test #7/));
}
const askButtons = () => screen.queryAllByRole("button", { name: "Ask the tutor why I lost this mark" });
const noRecordingCalls = () => {
  expect(writes.record).not.toHaveBeenCalled();
  expect(writes.payload).not.toHaveBeenCalled();
  expect(writes.partial).not.toHaveBeenCalled();
  expect(writes.grade).not.toHaveBeenCalled();
  expect(setDoc).not.toHaveBeenCalled();
};

beforeEach(() => {
  window.localStorage.clear();
  auth.user = { uid: "student-1", isLocalSession: false, email: "s@x.com" };
  store.list = [record()];
  store.response = RESPONSE;
  store.reads = 0;
  lastLocation = "";
  track.mockReset();
  Object.values(writes).forEach((w) => w.mockReset());
  setDoc.mockClear();
});
afterEach(() => {
  cleanup();
  tsGate.boardPass = true;
});

describe("FOLLOWUPS-1 B · Chapter Test scorecard -> tutor -> the SAME scorecard", () => {
  it("★★ A+B: the saved scorecard shows ONE button (the lost-marks question) whose hop carries from, q and returnTo=…review=<id>", async () => {
    mount();
    await openSavedTest();
    await screen.findByRole("button", { name: "Done" });
    await waitFor(() => expect(askButtons()).toHaveLength(1));
    expect(document.body.textContent).toContain("Question 2");
    fireEvent.click(askButtons()[0]);
    await waitFor(() => expect(lastLocation).toMatch(/^\/tutor\/10\/Maths\/real-numbers\?/));
    const q = new URLSearchParams(lastLocation.split("?")[1]);
    expect(q.get("from")).toBe(CODE);
    expect(q.get("q")).toBe("q-c");
    expect(q.get("source")).toBe("scorecard");
    expect(q.get("returnTo")).toBe(`${PAGE}?review=${CODE}`);
    expect(track.mock.calls).toEqual([["tutor_from_scorecard", { surface: "chapter_test" }]]);
  });

  it("★★ TEST-SERIES-1: without the Board Pass the button stays, and a tap opens the Board Pass card instead of the tutor", async () => {
    tsGate.boardPass = false;
    mount();
    await openSavedTest();
    await screen.findByRole("button", { name: "Done" });
    await waitFor(() => expect(askButtons()).toHaveLength(1));
    fireEvent.click(askButtons()[0]);
    const wall = await screen.findByTestId("tutor-board-pass-wall");
    expect(wall.textContent).toContain("Tutor support comes with the Board Pass — it explains exactly why you lost this mark");
    expect(screen.getByTestId("tutor-wall-bp").getAttribute("href")).toBe("/board-pass");
    expect(screen.queryByTestId("tutor-wall-ts")).toBeNull(); // tutor wall offers only the Board Pass
    expect(lastLocation).not.toMatch(/^\/tutor\//);
    expect(track).not.toHaveBeenCalled();
  });

  it("★★ C: landing on ?review=<id> reopens THAT scorecard once, strips the param with replace, zero recording calls", async () => {
    mount(`${PAGE}?review=${CODE}`);
    await screen.findByRole("button", { name: "Done" });
    expect(document.body.textContent).toContain("Real Numbers · Test #7");
    await waitFor(() => expect(lastLocation).toBe(PAGE));
    expect(askButtons()).toHaveLength(1);
    noRecordingCalls();
  });

  it("★ C: a stale / unknown review id leaves the plain page (param stripped, nothing opened)", async () => {
    mount(`${PAGE}?review=CT-M-NOPE-01`);
    await waitFor(() => expect(lastLocation).toBe(PAGE));
    await waitFor(() => expect(store.reads).toBeGreaterThan(1));
    expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    noRecordingCalls();
  });

  it("★ D: another account's record is never reopened from review=", async () => {
    store.list = [record({ dedupKey: `someone-else::${CODE}` })];
    mount(`${PAGE}?review=${CODE}`);
    await waitFor(() => expect(lastLocation).toBe(PAGE));
    await waitFor(() => expect(store.reads).toBeGreaterThan(1));
    expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
  });

  it("★ D: signed out -> review= is just stripped; nothing is read for it", async () => {
    auth.user = null;
    store.list = [];
    mount(`${PAGE}?review=${CODE}`);
    await waitFor(() => expect(lastLocation).toBe(PAGE));
    expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    expect(askButtons()).toHaveLength(0);
  });

  it("★ D: ids that do not align 1:1 with the stored results -> the scorecard opens with NO button", async () => {
    store.list = [record({ questionIds: ["q-c"] })];
    mount();
    await openSavedTest();
    await screen.findByRole("button", { name: "Done" });
    expect(askButtons()).toHaveLength(0);
  });

  it("★ A: a fully-marked test has no button (CONTROL: the scorecard itself is unchanged)", async () => {
    store.response = { ...RESPONSE, results: [grade(1, 1, 1), grade(2, 3, 3)], gradedMarksAwarded: 4 };
    store.list = [record({ marksAwarded: 4 })];
    mount();
    await openSavedTest();
    await screen.findByRole("button", { name: "Done" });
    expect(askButtons()).toHaveLength(0);
    expect(document.body.textContent).not.toContain("Where marks slipped");
  });

  it("★★ TUTOR-RETURN-SHEET-1: the restored scorecard still offers the graded-sheet download (same sheet), and a LOCKED card does not", async () => {
    sheet.exportGraded.mockClear();
    sheet.lock = "open";
    mount(`${PAGE}?review=${CODE}`);
    const dl = await screen.findByRole("button", { name: /Download graded answer sheet/ }, { timeout: 60000 });
    fireEvent.click(dl);
    await waitFor(() => expect(sheet.exportGraded).toHaveBeenCalledTimes(1), { timeout: 60000 });
    const arg = (sheet.exportGraded.mock.calls[0] as unknown as [{ ws: { questions: unknown[]; }; response: unknown; code: string; name: string }])[0];
    expect(arg.code).toBe(CODE);
    expect(arg.response).toMatchObject(RESPONSE);
    expect(arg.ws.questions).toHaveLength(RESPONSE.results.length);
    noRecordingCalls();
    cleanup();
    sheet.lock = "locked";
    mount(`${PAGE}?review=${CODE}`);
    await screen.findByRole("button", { name: "Done" }, { timeout: 60000 });
    expect(screen.queryByRole("button", { name: /Download graded answer sheet/ })).toBeNull();
    sheet.lock = "open";
  }, 120000);
});


describe("CI-TUTOR-RETURN-1 · Chapter Test - browser Back from the tutor reopens the SAME saved test", () => {
  it("★★ ask from the reopened test, then browser Back: the scorecard and its button are back", async () => {
    mount(`${PAGE}?review=${CODE}`);
    await screen.findByRole("button", { name: "Done" });
    await waitFor(() => expect(askButtons()).toHaveLength(1));
    fireEvent.click(askButtons()[0]);
    await waitFor(() => expect(lastLocation).toMatch(/^\/tutor\//));
    act(() => goBack());
    await screen.findByRole("button", { name: "Done" });
    expect(document.body.textContent).toContain("Real Numbers · Test #7");
    await waitFor(() => expect(askButtons()).toHaveLength(1));
  });
});


// C12-STORED-SHEET-1 (owner, 19 Dec 2026) - a reopened result offers the answer key the live card offers, for THAT paper.
describe("C12-STORED-SHEET-1 · Chapter Test reopened result - answer key", () => {
  const ids = [...bankIndexEntries()].filter(([, m]) => resolveCanonicalSlug(m.topicKey) === "real-numbers").slice(0, 2).map(([id]) => id);
  it("★★ an entitled account gets 'Download worked solutions (PDF)': the paper's own questions, answers kind, the record's code", async () => {
    sheet.exportKey.mockClear();
    store.list = [record({ questionIds: ids })];
    mount(`${PAGE}?review=${CODE}`);
    const key = await screen.findByRole("button", { name: /Download worked solutions \(PDF\)/ }, { timeout: 60000 });
    fireEvent.click(key);
    await waitFor(() => expect(sheet.exportKey).toHaveBeenCalledTimes(1), { timeout: 60000 });
    const [paper, kind, code] = sheet.exportKey.mock.calls[0] as unknown as [{ grade: string; questions: Array<{ id: string; questionText: string }> }, string, string];
    expect(kind).toBe("answers");
    expect(code).toBe(CODE);
    expect(paper.grade).toBe("10");
    expect(paper.questions.map((q) => q.id)).toEqual(ids);
    expect(paper.questions.every((q) => q.questionText.length > 0)).toBe(true);
    noRecordingCalls();
  }, 120000);

  it("★★ review must-fix: another chapter's test reopened on this chapter's page -> no answer key, no graded sheet", async () => {
    const OTHER = "CT-M-POLYNOMIALS-03";
    store.list = [record({ id: OTHER, topicKeys: ["polynomials"], title: "Polynomials · Test #3", perQuestionRef: `ct:${OTHER}`, dedupKey: `student-1::${OTHER}` })];
    mount(`${PAGE}?review=${OTHER}`);
    await screen.findByRole("button", { name: "Done" }, { timeout: 60000 });
    expect(document.body.textContent).toContain("Polynomials · Test #3");
    expect(screen.queryByRole("button", { name: /Download worked solutions/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Download graded answer sheet/ })).toBeNull();
  }, 90000);

  it("★ not entitled to downloads (and no paywall on a non-series test) -> no answer key, as the live card", async () => {
    tsGate.canDownload = false;
    mount(`${PAGE}?review=${CODE}`);
    await screen.findByRole("button", { name: "Done" }, { timeout: 60000 });
    expect(screen.queryByRole("button", { name: /Download worked solutions/ })).toBeNull();
  }, 90000);
});
