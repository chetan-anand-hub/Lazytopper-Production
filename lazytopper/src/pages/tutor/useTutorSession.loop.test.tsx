import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";

/** TUTOR-LOOP-1 - practise from the tutor, come back, and the tutor holds the whole set (the real hook). */
const M = vi.hoisted(() => ({ records: vi.fn(), payload: vi.fn(), attempts: vi.fn(), callTutor: vi.fn(), brief: vi.fn(), save: vi.fn(), rows: [] as unknown[], ensure: vi.fn(async (_k: string[]) => undefined as void), thread: null as unknown, cloud: null as unknown }));
vi.mock("../../services/sessionRecords", async (orig) => ({ ...(await orig<typeof import("../../services/sessionRecords")>()), getSessionRecordsFromCloud: M.records, getSessionPerQuestion: M.payload }));
vi.mock("../../services/practiceInsights", () => ({ getAttemptsFromCloud: M.attempts }));
vi.mock("../../services/tutorSessionStore", () => ({ loadTutorSessionLocal: () => M.thread, loadTutorSessionFromCloud: async () => M.cloud, recordTutorTurn: () => undefined, saveTutorSession: M.save }));
vi.mock("../../ai/tutorClient", () => ({ callTutor: M.callTutor }));
vi.mock("./tutorContextBrief", () => ({ assembleTutorBrief: M.brief }));
vi.mock("../../data/bankChapters/loader", () => ({ ensureBankChapters: M.ensure }));
vi.mock("../../data/bankQuery", () => ({ selectBankQuestions: () => M.rows }));
vi.mock("./tutorDemoQuestion", () => ({ selectTutorDemoQuestion: () => null }));
vi.mock("./conceptVisualCatalogue", () => ({ catalogueFiguresForTopic: () => [] }));
import { useTutorSession } from "./useTutorSession";

const row = (id: string) => ({ id, questionText: `Text ${id}`, options: ["one", "two"], answer: "two", format: "MCQ", marks: 1 });
const tap = (qNumber: number, marksAwarded: number, pickedOption: string) => ({ qNumber, ok: true, couldNotRead: false, totalMarks: 1, marksAwarded, annotatedSteps: [], objective: true, mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, pickedOption });
const render = () =>
  renderHook(() =>
    useTutorSession({ user: { uid: "u1", isLocalSession: false } as never, topicKey: "heredity", topicLabel: "Heredity", subject: "science", concept: null, language: "English", selfHref: "/tutor/10/Science/heredity" } as never),
  );
const last = () => M.callTutor.mock.calls[M.callTutor.mock.calls.length - 1][0];

beforeEach(() => {
  M.rows = [row("a"), row("b")];
  M.thread = null;
  M.cloud = null;
  M.records.mockReset().mockResolvedValue([]);
  M.payload.mockReset().mockResolvedValue(null);
  M.attempts.mockReset().mockResolvedValue([]);
  M.brief.mockReset().mockResolvedValue(null);
  M.save.mockReset();
  M.callTutor.mockReset().mockResolvedValue({ reply: "ok", offer: null });
});
afterEach(cleanup);

const finished = () => {
  M.records.mockImplementation(async () => [{ id: "QP-1", surface: "quick-practice", title: "Heredity", subject: "science", topicKeys: ["heredity"], questionIds: ["a", "b"], marksAwarded: 1, marksTotal: 2, gradedAt: Date.now() + 1000, perQuestionRef: "qp:QP-1", dedupKey: "u1::QP-1", fourType: {} }]);
  M.payload.mockResolvedValue({ response: { results: [tap(1, 1, "two"), tap(2, 0, "one")] } });
};

describe("the practice loop", () => {
  it("a finished set: the opener names the missed question, the next message carries the whole set, the brief is re-read", async () => {
    finished();
    const r = render();
    await waitFor(() => expect(M.brief).toHaveBeenCalledTimes(1));
    act(() => r.result.current.openQuickPracticeOverlay());
    act(() => r.result.current.closeQuickPractice());
    await waitFor(() => expect(r.result.current.messages).toHaveLength(1));
    expect(r.result.current.messages[0]).toMatchObject({ kind: "return-result", set: { id: "QP-1" } });
    expect(r.result.current.messages[0].content).toContain("Q2 slipped");
    expect(M.brief).toHaveBeenCalledTimes(2);
    act(() => void r.result.current.send("Let's go through Q2 from my practice set."));
    await waitFor(() => expect(M.callTutor).toHaveBeenCalled());
    expect(last().setWork.questions).toHaveLength(2);
    expect(last().setWork.questions[1]).toMatchObject({ n: 2, result: "zero", questionText: "Text b", studentPick: "one", answerLetter: "B" });
  });

  it("TUTOR-PAPER-TEXT-1: a mixed paper loads the chapters of its lost marks once; one that fails costs only itself", async () => {
    const ids = ["APQ-M-RN-001", "ELEC-NCERT-11-SA-029"];
    M.rows = ids.map(row);
    M.ensure.mockClear().mockImplementation(async (k) => { if (k[0] === "electricity") throw new Error("offline"); });
    M.records.mockResolvedValue([{ id: "FM-1", surface: "full-mock", title: "Mock", subject: "science", topicKeys: [], questionIds: ids, marksAwarded: 0, marksTotal: 2, gradedAt: 1, perQuestionRef: "fm:1", dedupKey: "u1::FM-1", fourType: {} }]);
    M.payload.mockResolvedValue({ response: { results: [tap(1, 0, "one"), tap(2, 0, "one")] } });
    M.thread = { messages: [{ role: "tutor", content: "Q1", kind: "return-result", set: { id: "FM-1" } }], pending: null };
    const r = render();
    act(() => void r.result.current.send("explain Q1"));
    await waitFor(() => expect(M.callTutor).toHaveBeenCalled());
    expect(last().setWork.questions).toHaveLength(2);
    expect(last().setWork.questions[0].questionText).toBe("Text APQ-M-RN-001");
    const asked = M.ensure.mock.calls.map((c) => c[0][0]);
    expect(asked).toContain("real-numbers");
    expect(asked).toContain("electricity");
    expect(M.payload).toHaveBeenCalledTimes(1); // the early read and the message share one load
    M.ensure.mockImplementation(async () => undefined);
  });

  it("TUTOR-REARRIVE-1: opening the same paper again after other work switches back to it; a reload adds nothing", async () => {
    finished();
    const rec = (await M.records())[0];
    M.records.mockResolvedValue([rec, { ...rec, id: "CT-9", surface: "chapter-test", dedupKey: "u1::CT-9", perQuestionRef: "ct:9" }]);
    const visit = () => window.history.pushState({ key: "k", idx: 1 }, "");
    visit();
    const hop = () =>
      renderHook(() =>
        useTutorSession({ user: { uid: "u1", isLocalSession: false } as never, topicKey: "heredity", topicLabel: "Heredity", subject: "science", concept: null, language: "English", selfHref: "/t", fromRecordId: "CT-9", fromQuestionId: "b" } as never),
      );
    const first = hop();
    await waitFor(() => expect(first.result.current.messages).toHaveLength(1));
    const opener = first.result.current.messages[0];
    cleanup();
    M.thread = { messages: [opener], pending: null }; // a reload
    const again = hop();
    await act(async () => void (await new Promise((res) => setTimeout(res, 30))));
    expect(again.result.current.messages).toHaveLength(1);
    cleanup();
    const practised = { role: "tutor", content: "You scored 1 out of 2", kind: "return-result", set: { id: "QP-1" } };
    M.thread = { messages: [opener, { role: "user", content: "ok" }, practised], pending: null };
    // a reload after the practice set: still on the practice set
    const reloaded = hop();
    await act(async () => void (await new Promise((res) => setTimeout(res, 30))));
    expect(reloaded.result.current.messages).toHaveLength(3);
    act(() => void reloaded.result.current.send("why did I lose this mark"));
    await waitFor(() => expect(M.callTutor).toHaveBeenCalledTimes(1));
    expect(last().returnedWork ?? null).toBeNull(); // the worksheet question is not sent beside the practice set
    expect(last().setWork.surface).toBe("Quick Practice set");
    M.callTutor.mockClear();
    cleanup();
    visit(); // "Ask the tutor" tapped again
    const back = hop();
    await waitFor(() => expect(back.result.current.messages).toHaveLength(4));
    act(() => void back.result.current.send("explain Q2"));
    await waitFor(() => expect(M.callTutor).toHaveBeenCalled());
    expect(last().setWork.surface).toBe("Chapter Test");
    expect(last().setWork.openedOn).toBe(2);
    expect(window.history.state).toMatchObject({ key: "k", idx: 1 }); // the router's own state is untouched
  });

  it("TUTOR-REARRIVE-1: a longer cloud copy keeps the new arrival, is saved with it, and an old unfinished practice does not jump in", async () => {
    finished();
    const rec = (await M.records())[0];
    M.records.mockResolvedValue([rec, { ...rec, id: "CT-9", surface: "chapter-test", dedupKey: "u1::CT-9", perQuestionRef: "ct:9" }]);
    M.cloud = { topicKey: "heredity", coverage: null, messages: [{ role: "user", content: "a" }, { role: "tutor", content: "b" }], pending: { surface: "practice", topicKey: "heredity", departureTs: 1, note: "practice set" } };
    window.history.pushState({}, "");
    const r = renderHook(() =>
      useTutorSession({ user: { uid: "u1", isLocalSession: false } as never, topicKey: "heredity", topicLabel: "Heredity", subject: "science", concept: null, language: "English", selfHref: "/t", fromRecordId: "CT-9", fromQuestionId: "b" } as never),
    );
    await waitFor(() => expect(r.result.current.messages).toHaveLength(3));
    await act(async () => void (await new Promise((res) => setTimeout(res, 50))));
    expect(r.result.current.messages).toHaveLength(3);
    expect(r.result.current.messages[2].meta).toMatchObject({ from: "CT-9", q: "b" });
    expect(M.save.mock.calls[M.save.mock.calls.length - 1][1].messages).toHaveLength(3);
    expect(r.result.current.pending).toBeNull();
  });

  it("left part-way: the answers given so far reach the tutor", async () => {
    M.attempts.mockImplementation(async () => [{ id: "x", questionId: "b", topicKey: "heredity", correct: false, timestamp: Date.now() + 5, pickedOption: "one" }]);
    const r = render();
    act(() => r.result.current.openQuickPracticeOverlay());
    await new Promise((res) => setTimeout(res, 10));
    act(() => r.result.current.closeQuickPractice());
    await waitFor(() => expect(r.result.current.messages).toHaveLength(1));
    expect(r.result.current.messages[0].set).toMatchObject({ since: expect.any(Number), until: expect.any(Number) });
  });

  it("a reopened thread rebuilds the set; another account's record gives nothing", async () => {
    finished();
    M.thread = { messages: [{ role: "tutor", content: "You scored 1 out of 2", kind: "return-result", set: { id: "QP-1" } }], pending: null };
    const r = render();
    act(() => void r.result.current.send("why was Q2 wrong"));
    await waitFor(() => expect(M.callTutor).toHaveBeenCalledTimes(1));
    expect(last().setWork.questions[1].studentPick).toBe("one");
    cleanup();
    M.records.mockResolvedValue([{ id: "QP-1", dedupKey: "someone-else::QP-1", perQuestionRef: "x" }]);
    const other = render();
    act(() => void other.result.current.send("why was Q2 wrong"));
    await waitFor(() => expect(M.callTutor).toHaveBeenCalledTimes(2));
    expect("setWork" in last()).toBe(false);
  });
});
