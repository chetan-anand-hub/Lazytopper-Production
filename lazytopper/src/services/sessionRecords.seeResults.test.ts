// SEE-RESULTS-1 — "See results" from Home must open the paper the server graded while the tab was closed. On the device that SENT the
// paper, the device copy of its payload is the one written at submit ("awaiting your sheet"); the account holds the graded one.
import { describe, it, expect, vi, beforeEach } from "vitest";

const { getDoc, getDocs, doc, collection, fb } = vi.hoisted(() => ({
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  doc: vi.fn((_db: unknown, ...path: string[]) => ({ path: path.join("/") })),
  collection: vi.fn((...a: unknown[]) => ({ c: a })),
  fb: { firestoreDb: {} as unknown },
}));
vi.mock("firebase/firestore", () => ({ getDoc, getDocs, doc, collection, setDoc: vi.fn(), query: vi.fn(), limit: vi.fn() }));
vi.mock("./firebaseClient", () => ({
  get firestoreDb() {
    return fb.firestoreDb;
  },
}));

import { getSessionPerQuestion } from "./sessionRecords";

const UID = "u1";
const REF = "fm:FM-M-07";
const awaiting = { ref: REF, code: "FM-M-07", worksheetId: "fm-7", surface: "full-mock", gradedAt: 1000, response: { ok: true, results: [{ qNumber: 21, couldNotRead: true, totalMarks: 3, note: "Awaiting your answer sheet" }], totalQuestions: 1, gradedCount: 0, pendingCount: 1, gradedMarksAwarded: 0, gradedMarksTotal: 0 } };
const graded = { ...awaiting, gradedAt: 5000, response: { ok: true, results: [{ qNumber: 21, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: 2 }], totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 2, gradedMarksTotal: 3 } };
const record = (gradedAt: number) => ({ id: "FM-M-07", worksheetId: "fm-7", surface: "full-mock", topicKeys: [], questionIds: [], gradedAt, status: "graded", perQuestionRef: REF });

function seed(recordGradedAt: number) {
  window.localStorage.setItem(`lazytopper.user.${UID}.sessionPerQuestion.v1`, JSON.stringify({ [REF]: awaiting }));
  window.localStorage.setItem(`lazytopper.user.${UID}.sessionRecords.v1`, JSON.stringify([record(recordGradedAt)]));
}

beforeEach(() => {
  window.localStorage.clear();
  getDoc.mockReset();
  getDocs.mockReset();
  fb.firestoreDb = {};
});

describe("SEE-RESULTS-1 — the account's graded payload wins over a stale device copy", () => {
  it("the device copy is older than the record this device now holds -> ONE doc read returns the graded payload", async () => {
    seed(5000);
    getDoc.mockResolvedValue({ exists: () => true, data: () => graded });
    const p = await getSessionPerQuestion(UID, REF);
    expect(p?.response.gradedCount).toBe(1);
    expect(getDoc).toHaveBeenCalledTimes(1);
    expect(getDocs).not.toHaveBeenCalled(); // no collection scan
  });

  it("a current device copy is used as before (no network)", async () => {
    seed(1000);
    const p = await getSessionPerQuestion(UID, REF);
    expect(p?.response.gradedCount).toBe(0);
    expect(getDoc).not.toHaveBeenCalled();
  });

  it("offline / a failed read falls back to the device copy (never nothing)", async () => {
    seed(5000);
    getDoc.mockRejectedValue(new Error("offline"));
    getDocs.mockRejectedValue(new Error("offline"));
    const p = await getSessionPerQuestion(UID, REF);
    expect(p?.response.gradedCount).toBe(0);
  });
});
