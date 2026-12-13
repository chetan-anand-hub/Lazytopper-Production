// @vitest-environment jsdom
/**
 * C12-TS-RUNNER-1 - Class 12 Test Series records live APART. A Class 12 sitting (code `FM-C12S-01-S1`, worksheetId `fm-c12s-01--...`)
 * writes ONLY to `sessionRecordsC12/{uid}/...` and its own localStorage keys, never feeds Mistake Intelligence / practice attempts,
 * and never appears in a Class 10 list read (My results, Me/Progress, MI). A Class 10 sitting writes exactly what it wrote before.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const h = vi.hoisted(() => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  store: new Map<string, any>(),
  sends: [] as string[],
  reads: [] as string[],
  mistakes: [] as unknown[],
  attempts: [] as unknown[],
}));

vi.mock("./firebaseClient", () => ({ firestoreDb: { __fake: true } }));
vi.mock("./studentProgressStore", () => ({ getActiveProgressUser: () => "u-c12" }));
vi.mock("./mistakeIntelligence", () => ({ recordMistake: async (...a: unknown[]) => (h.mistakes.push(a), { outcome: "recorded", bridged: false }) }));
vi.mock("./practiceInsights", () => ({ recordAttempt: (...a: unknown[]) => void h.attempts.push(a) }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...segs: string[]) => ({ path: segs.join("/") }),
  collection: (_db: unknown, ...segs: string[]) => ({ path: segs.join("/") }),
  getDocs: async (ref: { path: string }) => {
    h.reads.push(ref.path);
    const docs = [...h.store.entries()].filter(([p]) => p.startsWith(`${ref.path}/`)).map(([, d]) => ({ data: () => d }));
    return { docs, empty: docs.length === 0, metadata: { fromCache: false } };
  },
  getDoc: async (ref: { path: string }) => ({ exists: () => h.store.has(ref.path), data: () => h.store.get(ref.path), metadata: { fromCache: false } }),
  setDoc: async (ref: { path: string }, data: Record<string, unknown>) => {
    h.sends.push(ref.path);
    h.store.set(ref.path, { ...data });
  },
  deleteDoc: async () => undefined,
  query: (ref: unknown) => ref,
  limit: () => undefined,
}));

import {
  getSessionRecordsFromCloud,
  getSessionRecordsFromCloudIn,
  loadLocalSessionRecords,
  loadLocalSessionRecordsIn,
  recordsNamespaceOf,
  writeSessionRecord,
  writeSessionPerQuestion,
  __resetRecordSafeForTests,
  type SessionRecord,
} from "./sessionRecords";
import { mintUniqueC12SittingCode } from "./sessionRecordsC12";
import { __resetOutboxForTests } from "./sessionRecordsOutbox";
import { recordFullMockQuestion } from "./fullMockGradeService";
import { recordChapterTestQuestion } from "./chapterTestGradeService";
import { findInProgressSession, saveFullMockSession } from "../components/fullmock/fullMockSession";

const UID = "u-c12";
const user = { uid: UID, isLocalSession: false } as never;
const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

function rec(over: Partial<SessionRecord>): SessionRecord {
  return {
    id: "FM-M-04",
    worksheetId: "fm-abc",
    surface: "full-mock",
    title: "Maths · Mock #4",
    subject: "maths",
    topicKeys: [],
    questionIds: ["q1"],
    marksAwarded: 40,
    marksTotal: 80,
    status: "graded",
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null,
    gradedAt: 1000,
    perQuestionRef: "fm:FM-M-04",
    dedupKey: `${UID}::FM-M-04`,
    ...over,
  };
}
const C12 = rec({ id: "FM-C12S-01-S1", worksheetId: "fm-c12s-01--abc", title: "Mathematics (041) Full-Length Paper 1", perQuestionRef: "fm:FM-C12S-01-S1", dedupKey: `${UID}::FM-C12S-01-S1` });
const C10 = rec({});

beforeEach(() => {
  h.store.clear();
  h.sends.length = 0;
  h.reads.length = 0;
  h.mistakes.length = 0;
  h.attempts.length = 0;
  localStorage.clear();
  __resetOutboxForTests();
  __resetRecordSafeForTests();
});
afterEach(() => __resetOutboxForTests());

describe("C12-TS-RUNNER-1 · Class 12 records apart", () => {
  it("the namespace is decided by the code / ref only; every Class 10 code stays Class 10", () => {
    for (const c of ["FM-C12S-01-S1", "CT-C12A-07-S2", "fm:FM-C12S-01-S1", "ct:CT-C12A-30-S1"]) expect(recordsNamespaceOf(c)).toBe("c12");
    for (const c of ["FM-M-04", "CT-M-RN-02", "WS-M-MIX-02", "CI-M-01", "fm:FM-M-04", "PK-1", "C12S-FM-01", "FM-S-#04"]) expect(recordsNamespaceOf(c)).toBe("c10");
  });

  it("a Class 12 sitting writes ONLY sessionRecordsC12 (record + payload) and its own local mirror; Class 10 lists never see it", async () => {
    writeSessionRecord(user, C12);
    writeSessionPerQuestion(user, { ref: C12.perQuestionRef, code: C12.id, worksheetId: C12.worksheetId as string, surface: "full-mock", gradedAt: 1000, response: { ok: true, results: [] } as never });
    await flush();
    expect(h.sends.length).toBeGreaterThan(0);
    expect(h.sends.every((p) => p.startsWith(`sessionRecordsC12/${UID}/`))).toBe(true);
    expect(h.sends).toContain(`sessionRecordsC12/${UID}/records/FM-C12S-01-S1`);
    expect(loadLocalSessionRecords(UID).map((r) => r.id)).toEqual([]); // Class 10 device list
    expect(loadLocalSessionRecordsIn(UID, "c12").map((r) => r.id)).toEqual(["FM-C12S-01-S1"]);
    expect((await getSessionRecordsFromCloud(UID)).map((r) => r.id)).toEqual([]); // Class 10 My results / Me / MI read
    expect((await getSessionRecordsFromCloudIn(UID, "c12")).map((r) => r.id)).toEqual(["FM-C12S-01-S1"]);
  });

  it("a Class 10 sitting writes exactly the paths it always wrote (sessionRecords/{uid}/records|perQuestion) and the Class 12 list never sees it", async () => {
    writeSessionRecord(user, C10);
    writeSessionPerQuestion(user, { ref: C10.perQuestionRef, code: C10.id, worksheetId: C10.worksheetId as string, surface: "full-mock", gradedAt: 1000, response: { ok: true, results: [] } as never });
    await flush();
    expect(h.sends.every((p) => p.startsWith(`sessionRecords/${UID}/`))).toBe(true);
    expect(h.sends).toContain(`sessionRecords/${UID}/records/FM-M-04`);
    expect(h.sends).toContain(`sessionRecords/${UID}/perQuestion/fm:FM-M-04`);
    expect(localStorage.getItem(`lazytopper.user.${UID}.sessionRecords.v1`)).toContain("FM-M-04");
    expect(localStorage.getItem(`lazytopper.user.${UID}.sessionRecordsC12.v1`)).toBeNull();
    expect((await getSessionRecordsFromCloudIn(UID, "c12")).map((r) => r.id)).toEqual([]);
  });

  it("Class 12 codes: FM-C12S-01-S<k>, the next free sitting (never Class 10's FM-M-#NN sequence)", async () => {
    expect(await mintUniqueC12SittingCode("full-mock", "S", 1, [], user)).toBe("FM-C12S-01-S1");
    h.store.set(`sessionRecordsC12/${UID}/records/FM-C12S-01-S1`, { id: "FM-C12S-01-S1" });
    expect(await mintUniqueC12SittingCode("full-mock", "S", 1, [], user)).toBe("FM-C12S-01-S2");
    expect(await mintUniqueC12SittingCode("chapter-test", "A", 7, [], user)).toBe("CT-C12A-07-S1");
    // the uniqueness check read the Class 12 collection, never Class 10's
    expect(h.store.has(`sessionRecords/${UID}/records/FM-C12S-01-S1`)).toBe(false);
  });

  it("a Class 12 graded question NEVER feeds Mistake Intelligence or practice attempts; a Class 10 one does", async () => {
    const q = { qNumber: 21, id: "C12M-PYQ-2025-1", subject: "Maths", topicKey: "c12-math-matrices", topicLabel: "Matrices", section: "B", marks: 2, questionText: "Q" };
    const g = { qNumber: 21, couldNotRead: false, ok: true, totalMarks: 2, marksAwarded: 1, percentage: 50, annotatedSteps: [], mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "" } as never;
    expect(await recordFullMockQuestion(user, "fm-c12s-01--abc", q, g)).toBeNull();
    expect(await recordChapterTestQuestion(user, "ct-c12a-07--abc", q, g)).toBeNull();
    expect(h.mistakes.length).toBe(0);
    expect(h.attempts.length).toBe(0);
    await recordFullMockQuestion(user, "fm-abc", { ...q, id: "RN-1", topicKey: "real-numbers" }, g);
    expect(h.mistakes.length).toBe(1);
    expect(h.attempts.length).toBe(1);
  });

  it("a Class 12 in-progress sitting is never offered on a Class 10 page (and vice versa)", () => {
    const paper = { worksheetId: "fm-c12s-01--abc", questions: [] } as never;
    saveFullMockSession(UID, { code: "FM-C12S-01-S1", name: "P1", startedAt: Date.now(), durationMs: 1e7, paper, phase: "taking", answers: {}, flags: [], currentQNumber: 1, updatedAt: 0 } as never);
    expect(findInProgressSession(UID)).toBeNull();
    expect(findInProgressSession(UID, undefined, "c12")?.code).toBe("FM-C12S-01-S1");
  });
});
