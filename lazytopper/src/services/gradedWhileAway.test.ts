// @vitest-environment jsdom
/**
 * DURABLE-RESULTS-1 — the page side of a paper that finished while no page was open, against a fake Firestore:
 *   (1) [FU-FM-SUBMIT-SNAPSHOT-RACE] a paper snapshot saved at submit is in the device outbox BEFORE its first send: a
 *       "tab closed" (the send never settles) leaves it behind, the next app open re-sends it, and until then this device
 *       can still read the paper; a graded paper's snapshot, once deleted, is never re-created by a queued copy;
 *   (2) a record the SERVER saved (`miIntake: "pending"`) is fed to MI once on the next open, through the surface's own
 *       per-question path, then rewritten WITHOUT the flag; a second open feeds nothing;
 *   (3) the return notices: "graded" for a paper graded while away, "still being graded" for one sent from this device
 *       that has no grade yet; never a notice for a paper the account does not hold.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const h = vi.hoisted(() => ({
  store: new Map<string, Record<string, unknown>>(),
  hang: false,
  releasers: [] as Array<() => void>,
  feeds: [] as Array<{ surface: string; worksheetId: string; qNumber: number }>,
  versions: new Map<string, number>(),
  activeUid: "u-away" as string | null,
  /** a hook run between a transaction's read and its commit (to interleave a second reader) */
  midTx: null as null | (() => Promise<void>),
  txFail: false,
}));

vi.mock("./firebaseClient", () => ({ firestoreDb: { __fake: true } }));
vi.mock("./studentProgressStore", () => ({ getActiveProgressUser: () => h.activeUid }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...segs: string[]) => ({ path: segs.join("/") }),
  collection: (_db: unknown, ...segs: string[]) => ({ path: segs.join("/") }),
  where: (field: string, op: string, value: unknown) => ({ field, op, value }),
  limit: (n: number) => ({ limit: n }),
  query: (col: { path: string }, ...cons: Array<{ field?: string; value?: unknown }>) => ({ path: col.path, cons }),
  getDocs: async (q: { path: string; cons?: Array<{ field?: string; value?: unknown }> }) => {
    const prefix = q.path + "/";
    const docs = [...h.store.entries()]
      .filter(([p]) => p.startsWith(prefix) && !p.slice(prefix.length).includes("/"))
      .filter(([, d]) =>
        (q.cons || []).every((c) => !c.field || (Array.isArray(c.value) ? (c.value as unknown[]).includes(d[c.field]) : d[c.field] === c.value)),
      )
      .map(([, d]) => ({ data: () => ({ ...d }) }));
    return { docs, empty: docs.length === 0, metadata: {} };
  },
  getDoc: async (ref: { path: string }) => {
    const present = h.store.has(ref.path);
    const data = h.store.get(ref.path);
    return { exists: () => present, data: () => (data ? { ...data } : undefined), metadata: {} };
  },
  // A transaction with Firestore's guarantee: if a document it read changed before it commits, it re-runs.
  runTransaction: async (_db: unknown, fn: (tx: unknown) => Promise<unknown>) => {
    if (h.txFail) throw new Error("offline");
    for (let attempt = 0; attempt < 10; attempt++) {
      const seen = new Map<string, number>();
      const queued: Array<[string, Record<string, unknown>]> = [];
      const tx = {
        get: async (ref: { path: string }) => {
          seen.set(ref.path, h.versions.get(ref.path) || 0);
          const data = h.store.get(ref.path);
          return { exists: () => h.store.has(ref.path), data: () => (data ? { ...data } : undefined) };
        },
        update: (ref: { path: string }, fields: Record<string, unknown>) => {
          queued.push([ref.path, fields]);
        },
      };
      const result = await fn(tx);
      if (h.midTx) {
        const hook = h.midTx;
        h.midTx = null;
        await hook();
      }
      if ([...seen].some(([p, v]) => (h.versions.get(p) || 0) !== v)) continue;
      for (const [p, fields] of queued) {
        h.store.set(p, { ...h.store.get(p), ...fields });
        h.versions.set(p, (h.versions.get(p) || 0) + 1);
      }
      return result;
    }
    throw new Error("contention");
  },
  setDoc: (ref: { path: string }, data: Record<string, unknown>) => {
    h.versions.set(ref.path, (h.versions.get(ref.path) || 0) + 1);
    if (h.hang) return new Promise<void>((resolve) => h.releasers.push(() => { h.store.set(ref.path, { ...data }); resolve(); }));
    h.store.set(ref.path, { ...data });
    return Promise.resolve();
  },
  deleteDoc: async (ref: { path: string }) => {
    h.store.delete(ref.path);
  },
}));
const feed = (surface: string) => async (_u: unknown, worksheetId: string, _q: unknown, g: { qNumber: number }) => {
  h.feeds.push({ surface, worksheetId, qNumber: g.qNumber });
  return null;
};
vi.mock("./fullMockGradeService", () => ({ recordFullMockQuestion: feed("full-mock") }));
vi.mock("./chapterTestGradeService", () => ({ recordChapterTestQuestion: feed("chapter-test") }));
vi.mock("./worksheetGradeService", () => ({ recordWorksheetQuestion: feed("worksheet") }));
// DURABLE-CI-1: the Answer Checker's own MI calls (a paper's items, a single check's fact), observed
vi.mock("./checkImproveGradeService", () => ({
  recordCiMiItem: async (_u: unknown, code: string, it: { questionId: string; filing: { subject: string; topicSlug: string } }) => {
    h.feeds.push({ surface: "check-improve", worksheetId: code, qNumber: 0, ci: [it.questionId, it.filing.subject, it.filing.topicSlug] } as never);
    return true;
  },
  recordCiSingleMi: async (_u: unknown, code: string, mi: { question: string }) => {
    h.feeds.push({ surface: "check-improve-single", worksheetId: code, qNumber: 0, ci: [mi.question] } as never);
    return "logged";
  },
}));

import { saveFullMockPaperSnapshot, fetchFullMockPaperSnapshot, deleteFullMockPaperSnapshot } from "./fullMockPaperStore";
import { __resetOutboxForTests, drainOutbox, readOutbox } from "./sessionRecordsOutbox";
import { withIntakeCarry, writeSessionPerQuestion, writeSessionRecord } from "./sessionRecords";
import {
  __resetGradedWhileAwayForTests,
  awayNoticeLine,
  awayResultHref,
  getAwayNotices as getAwayNoticesFor,
  resumedPlanKey,
  feedClaimed,
  pageMiIntake,
  claimMiIntake,
  clearGradedWhileAway,
  noteGradeSaved,
  noteGradeSent,
  readInFlight,
  reconcileGradedWhileAway,
  durablePlanWanted,
} from "./gradedWhileAway";

const UID = "u-away";
const getAwayNotices = () => getAwayNoticesFor(UID);
const user = { uid: UID, isLocalSession: false } as never;
const flush = async () => {
  for (let i = 0; i < 12; i++) await Promise.resolve();
};
const T = 1_800_000_000_000;

function snapshot(code = "FM-M-02", worksheetId = "ws-fm-2") {
  return {
    code, name: "Maths · Mock #2", subject: "Maths" as const, grade: "10",
    paper: { worksheetId, createdAt: "x", title: "Maths · Mock #2", subject: "Maths", grade: "10", sectionFilter: "All", totalMarks: 80, questions: [{ qNumber: 1, id: "b1", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "A", marks: 1, questionText: "Q1" }] },
    startedAt: T, durationMs: 1000, objective: { results: [], awarded: 0, total: 0, answeredCount: 0, totalQuestions: 0 },
  };
}

beforeEach(() => {
  h.store.clear();
  h.hang = false;
  h.releasers.length = 0;
  h.feeds.length = 0;
  h.versions.clear();
  h.activeUid = UID;
  h.midTx = null;
  h.txFail = false;
  localStorage.clear();
  __resetOutboxForTests();
  __resetGradedWhileAwayForTests();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("(1) the paper saved at submit survives an immediate tab close", () => {
  it("queued on the device before the first send; a closed tab leaves it; the next open writes it", async () => {
    h.hang = true; // the tab closes before the write settles
    saveFullMockPaperSnapshot(user, snapshot());
    expect(readOutbox(UID).map((e) => `${e.kind}:${e.id}`)).toEqual(["paper:fullMockPapers/FM-M-02"]);
    // this device can still open the paper while it is not online yet
    expect((await fetchFullMockPaperSnapshot(user, "FM-M-02"))?.paper.worksheetId).toBe("ws-fm-2");
    // "reload": the in-memory chain is gone, the outbox entry is not
    __resetOutboxForTests();
    h.hang = false;
    await drainOutbox(UID);
    await flush();
    expect(h.store.get(`sessionRecords/${UID}/fullMockPapers/FM-M-02`)?.code).toBe("FM-M-02");
    expect(readOutbox(UID)).toEqual([]);
  });

  it("RECORD-SAFE-1: a code holding a DIFFERENT paper is never overwritten (the entry settles without writing)", async () => {
    h.store.set(`sessionRecords/${UID}/fullMockPapers/FM-M-02`, { code: "FM-M-02", paper: { worksheetId: "other" } });
    saveFullMockPaperSnapshot(user, snapshot());
    await flush();
    expect((h.store.get(`sessionRecords/${UID}/fullMockPapers/FM-M-02`) as { paper: { worksheetId: string } }).paper.worksheetId).toBe("other");
    expect(readOutbox(UID)).toEqual([]);
  });

  it("a graded paper's snapshot, once deleted, is never re-created by a queued copy", async () => {
    h.hang = true;
    saveFullMockPaperSnapshot(user, snapshot());
    deleteFullMockPaperSnapshot(user, "FM-M-02", "ws-fm-2");
    expect(readOutbox(UID)).toEqual([]);
    __resetOutboxForTests();
    h.hang = false;
    await drainOutbox(UID);
    await flush();
    expect(h.store.has(`sessionRecords/${UID}/fullMockPapers/FM-M-02`)).toBe(false);
  });
});

function serverRecord(over: Record<string, unknown> = {}) {
  return {
    id: "FM-M-02", worksheetId: "ws-fm-2", surface: "full-mock", title: "Maths · Mock #2", subject: "maths", topicKeys: ["real-numbers"],
    questionIds: ["b1", "b2"], marksAwarded: 5, marksTotal: 8, status: "graded", fourType: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null, gradedAt: T + 60_000, perQuestionRef: "fm:FM-M-02", dedupKey: `${UID}::FM-M-02`, writtenGraded: true,
    miIntake: "pending", miIntakeKey: "k".repeat(32), updatedAt: "2027-01-15T08:00:00.000Z", ...over,
  };
}
function serverPayload() {
  return {
    ref: "fm:FM-M-02", code: "FM-M-02", worksheetId: "ws-fm-2", surface: "full-mock", gradedAt: T + 60_000,
    response: { ok: true, results: [], totalQuestions: 0, gradedCount: 0, pendingCount: 0, gradedMarksAwarded: 0, gradedMarksTotal: 0 },
    miIntake: {
      v: 1, surface: "full-mock", worksheetId: "ws-fm-2",
      items: [
        { q: { qNumber: 3, id: "b3", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", questionText: "Q3" }, g: { qNumber: 3 } },
        { q: { qNumber: 4, id: "b4", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", questionText: "Q4" }, g: { qNumber: 4 } },
      ],
    },
  };
}

describe("(2) MI is fed once for a record the server saved; (3) the notices", () => {
  it("feeds every kept row through the surface's own path, clears the flag, and announces it", async () => {
    h.store.set(`sessionRecords/${UID}/records/FM-M-02`, serverRecord());
    h.store.set(`sessionRecords/${UID}/perQuestion/fm:FM-M-02`, serverPayload());
    await reconcileGradedWhileAway(user, T + 120_000);
    await flush();
    expect(h.feeds).toEqual([
      { surface: "full-mock", worksheetId: "ws-fm-2", qNumber: 3 },
      { surface: "full-mock", worksheetId: "ws-fm-2", qNumber: 4 },
    ]);
    // N1: the record is NOT rewritten — only its flag moves (claimed in a transaction); everything else, updatedAt included, stays
    expect(h.store.get(`sessionRecords/${UID}/records/FM-M-02`)).toEqual({
      ...serverRecord(),
      miIntake: "done",
      miIntakeFed: 2,
      miIntakeClaimedAt: T + 120_000,
      miIntakeClaimId: expect.stringMatching(/^[0-9a-f]{32}$/),
    });
    expect(getAwayNotices().map((n) => [n.code, n.state])).toEqual([["FM-M-02", "graded"]]);
    expect(awayNoticeLine(getAwayNotices()[0])).toBe("Your Maths · Mock #2 is graded — see results");
    expect(getAwayNotices()[0].href).toBe("/full-mock/10/Maths?review=FM-M-02");
    // a second open feeds nothing
    h.feeds.length = 0;
    await reconcileGradedWhileAway(user, T + 180_000);
    expect(h.feeds).toEqual([]);
  });

  it("a record the PAGE wrote (no flag) is never fed again", async () => {
    const { miIntake: _m, ...pageWritten } = serverRecord();
    void _m;
    h.store.set(`sessionRecords/${UID}/records/FM-M-02`, pageWritten);
    h.store.set(`sessionRecords/${UID}/perQuestion/fm:FM-M-02`, serverPayload());
    await reconcileGradedWhileAway(user, T + 120_000);
    expect(h.feeds).toEqual([]);
    expect(getAwayNotices()).toEqual([]);
  });

  it("a paper sent from this device: 'still being graded' while recent, 'graded' once its record is graded, dropped when stale", async () => {
    noteGradeSent(user, { code: "CT-M-RN-02", surface: "chapter-test", title: "Real Numbers · Test #2", subject: "maths", topicKey: "real-numbers" }, T);
    // the awaiting (objective-only) record is NOT a graded paper
    h.store.set(`sessionRecords/${UID}/records/CT-M-RN-02`, { ...serverRecord({ id: "CT-M-RN-02", surface: "chapter-test", status: "partial", writtenGraded: false, gradedAt: T - 1000 }), miIntake: undefined });
    await reconcileGradedWhileAway(user, T + 60_000);
    expect(getAwayNotices().map((n) => [n.code, n.state])).toEqual([["CT-M-RN-02", "grading"]]);
    expect(awayNoticeLine(getAwayNotices()[0])).toBe("Your Real Numbers · Test #2 is still being graded — check back in a few minutes");
    // graded since (by the page on another device, or by the server)
    h.store.set(`sessionRecords/${UID}/records/CT-M-RN-02`, { ...serverRecord({ id: "CT-M-RN-02", surface: "chapter-test", title: "Real Numbers · Test #2", status: "partial", writtenGraded: true, gradedAt: T + 50_000, topicKeys: ["real-numbers"] }), miIntake: undefined });
    await reconcileGradedWhileAway(user, T + 90_000);
    expect(getAwayNotices().map((n) => [n.code, n.state])).toEqual([["CT-M-RN-02", "partly"]]);
    expect(getAwayNotices()[0].href).toBe("/chapter-test/10/Maths/real-numbers?review=CT-M-RN-02");
    expect(readInFlight(UID)).toEqual([]);
    // a paper with no record and an old note: no notice, the note goes
    noteGradeSent(user, { code: "FM-S-01", surface: "full-mock", title: "Science · Mock #1", subject: "science" }, T);
    await reconcileGradedWhileAway(user, T + 2 * 60 * 60 * 1000);
    expect(getAwayNotices()).toEqual([]);
    expect(readInFlight(UID)).toEqual([]);
  });

  it("the page saved it itself: the note goes, no notice", async () => {
    noteGradeSent(user, { code: "WS-M-RN-03", surface: "worksheet", title: "Real Numbers", subject: "maths" }, T);
    noteGradeSaved(user, "WS-M-RN-03");
    expect(readInFlight(UID)).toEqual([]);
  });

  it("only a signed-in student's FRESH background job carries a plan", () => {
    const job = { store: {} as never, paperKey: "k" };
    expect(durablePlanWanted(user, job)).toBe(true);
    expect(durablePlanWanted(user, undefined)).toBe(false);
    expect(durablePlanWanted(user, { ...job, resumeOnly: true })).toBe(false);
    expect(durablePlanWanted(user, { ...job, continueFrom: {} as never })).toBe(true); // MISSING-PAGE-1 (ruling D): the carried subset
    expect(durablePlanWanted({ uid: "x", isLocalSession: true } as never, job)).toBe(false);
    expect(awayResultHref({ code: "WS-M-RN-03", surface: "worksheet", subject: "maths" })).toBe(
      "/practice/worksheets?subject=Maths&scope=full-subject&review=WS-M-RN-03",
    );
  });
});

describe("REVIEW B1 — MI is fed by exactly ONE reader (the claim)", () => {
  const REC = `sessionRecords/${UID}/records/FM-M-02`;
  const KEY = "k".repeat(32);
  const seed = (over: Record<string, unknown> = {}) => {
    h.store.set(REC, serverRecord(over));
    h.store.set(`sessionRecords/${UID}/perQuestion/fm:FM-M-02`, serverPayload());
  };

  it("(1) interrupted job, page open: the page claims and feeds; another device's open then feeds nothing", async () => {
    seed(); // the server's interrupt() wrote the partial record, "pending"
    expect(await claimMiIntake(UID, "FM-M-02", { pageKey: KEY }, T)).toMatchObject({ state: "won", from: 0 });
    expect(h.store.get(REC)?.miIntake).toBe("claimed");
    await reconcileGradedWhileAway(user, T + 60_000); // the other device, inside the claim's lease
    expect(h.feeds).toEqual([]);
  });

  it("(2) phone tab frozen, laptop feeds; the phone resumes and its claim is LOST (with its key, or resumed without it)", async () => {
    seed();
    await reconcileGradedWhileAway(user, T + 60_000); // laptop
    expect(h.feeds.length).toBe(2);
    expect((await claimMiIntake(UID, "FM-M-02", { pageKey: KEY })).state).toBe("lost"); // phone, same page
    expect((await claimMiIntake(UID, "FM-M-02", { pageKey: null })).state).toBe("lost"); // phone after a reload
  });

  it("(3) same tab: the app-open check and the page race; exactly one wins", async () => {
    seed();
    h.midTx = async () => {
      expect((await claimMiIntake(UID, "FM-M-02", "app-open", T)).state).toBe("won");
    };
    expect((await claimMiIntake(UID, "FM-M-02", { pageKey: KEY }, T)).state).toBe("lost"); // re-run sees "claimed"
    const both = await Promise.all([claimMiIntake(UID, "FM-M-02", "app-open", T), claimMiIntake(UID, "FM-M-02", { pageKey: KEY }, T)]);
    expect(both.map((c) => c.state)).toEqual(["lost", "lost"]);
  });

  it("N-b: a page is the only reader when the server saved nothing for its grade (no record / another grade's key / no flag)", async () => {
    expect((await claimMiIntake(UID, "FM-M-09", { pageKey: KEY })).state).toBe("own");
    h.store.set(REC, serverRecord({ miIntakeKey: "x".repeat(32) }));
    expect((await claimMiIntake(UID, "FM-M-02", { pageKey: KEY })).state).toBe("own");
    const { miIntake: _a, miIntakeKey: _b, ...pageWritten } = serverRecord();
    void _a;
    void _b;
    h.store.set(REC, pageWritten);
    // a RESUMED page (its key from the job store, or none) whose grade the server did not record owns it
    expect((await claimMiIntake(UID, "FM-M-02", { pageKey: null })).state).toBe("own");
    expect((await claimMiIntake(UID, "FM-M-02", { pageKey: KEY })).state).toBe("own");
    expect((await claimMiIntake(UID, "FM-M-02", "app-open")).state).toBe("lost");
  });

  it("R1: an ERRORING claim is never a win, and the page's whole-record save KEEPS the pending flag → the next open feeds exactly once", async () => {
    seed();
    h.txFail = true; // the network drops as the result lands
    expect((await claimMiIntake(UID, "FM-M-02", { pageKey: KEY })).state).toBe("error");
    h.txFail = false;
    // the page saves its own copy of the grade (no intake fields) — the REAL guarded write
    const { miIntake: _a, miIntakeKey: _b, updatedAt: _c, ...pageRecord } = serverRecord();
    void _a;
    void _b;
    void _c;
    writeSessionRecord(user, pageRecord as never);
    writeSessionPerQuestion(user, { ...serverPayload(), miIntake: undefined } as never);
    await flush();
    await flush();
    expect(h.store.get(REC)?.miIntake).toBe("pending");
    expect(h.store.get(REC)?.miIntakeKey).toBe(KEY);
    expect((h.store.get(`sessionRecords/${UID}/perQuestion/fm:FM-M-02`) as { miIntake?: unknown })?.miIntake).toBeTruthy();
    await reconcileGradedWhileAway(user, T + 60_000);
    expect(h.feeds.length).toBe(2);
    await reconcileGradedWhileAway(user, T + 120_000);
    expect(h.feeds.length).toBe(2); // exactly once
  });

  it("N-a: a stopped intake resumes where it stopped — the next reader feeds only the rest, never a row twice", async () => {
    seed();
    // a reader took row 0 and vanished (tab closed): claimed, progress 1, its lease long expired
    h.store.set(REC, serverRecord({ miIntake: "claimed", miIntakeFed: 1, miIntakeClaimedAt: T }));
    await reconcileGradedWhileAway(user, T + 60_000); // inside the lease: left alone
    expect(h.feeds).toEqual([]);
    await reconcileGradedWhileAway(user, T + 60 * 60 * 1000); // lease ran out: taken over from row 1
    expect(h.feeds.map((f) => f.qNumber)).toEqual([4]);
    expect(h.store.get(REC)?.miIntake).toBe("done");
    expect(h.store.get(REC)?.miIntakeFed).toBe(2);
  });

  it("N2: a pending record whose payload is missing is settled 'unrecoverable' and never re-read", async () => {
    h.store.set(REC, serverRecord());
    await reconcileGradedWhileAway(user, T + 60_000);
    expect(h.store.get(REC)?.miIntake).toBe("unrecoverable");
    expect(h.feeds).toEqual([]);
    expect(getAwayNotices()).toEqual([]);
  });
});

describe("REVIEW B2 — notices and intake belong to ONE student", () => {
  it("another student on the same phone never sees A's notice; a uid change clears them", async () => {
    h.store.set(`sessionRecords/${UID}/records/FM-M-02`, serverRecord());
    h.store.set(`sessionRecords/${UID}/perQuestion/fm:FM-M-02`, serverPayload());
    await reconcileGradedWhileAway(user, T + 60_000);
    expect(getAwayNoticesFor(UID).length).toBe(1);
    expect(getAwayNoticesFor("u-other")).toEqual([]);
    clearGradedWhileAway();
    expect(getAwayNoticesFor(UID)).toEqual([]);
  });

  it("a sign-out mid-intake stops before the next MI write and hands the claim back with its progress", async () => {
    h.store.set(`sessionRecords/${UID}/records/FM-M-02`, serverRecord());
    h.store.set(`sessionRecords/${UID}/perQuestion/fm:FM-M-02`, serverPayload());
    // the student switches right after the claim commits
    h.midTx = async () => {
      h.activeUid = "u-other";
    };
    await reconcileGradedWhileAway(user, T + 60_000);
    expect(h.feeds).toEqual([]); // no MI write for A after the switch
    expect(h.store.get(`sessionRecords/${UID}/records/FM-M-02`)?.miIntake).toBe("pending"); // handed back: A's next open feeds it
    expect(h.store.get(`sessionRecords/${UID}/records/FM-M-02`)?.miIntakeFed).toBe(0);
    expect(getAwayNoticesFor(UID)).toEqual([]);
    expect(getAwayNoticesFor("u-other")).toEqual([]);
  });
});

describe("REVIEW N-b — a resumed page finds its plan key in the job store", () => {
  it("only on a resume, only when the job was sent with a plan", () => {
    const store = (planKey?: string) => ({ read: () => ({ v: 1, jobId: "j", idempotencyKey: "i", pollPath: "/api/grade-worksheet/jobs/j", total: 1, submittedAt: 1, paperKey: "p", ...(planKey ? { planKey } : {}) }), write: () => {}, clear: () => {} }) as never;
    expect(resumedPlanKey({ store: store("k".repeat(32)), paperKey: "p", resumeOnly: true })).toBe("k".repeat(32));
    expect(resumedPlanKey({ store: store("k".repeat(32)), paperKey: "p" })).toBeNull();
    expect(resumedPlanKey({ store: store(), paperKey: "p", resumeOnly: true })).toBeNull();
    expect(resumedPlanKey(undefined)).toBeNull();
  });
});

describe("REVIEW L1 — a reader taken over after the lease writes and feeds NOTHING more", () => {
  const REC = `sessionRecords/${UID}/records/FM-M-02`;
  it("stall then takeover: each row is fed exactly once across the two readers", async () => {
    h.store.set(REC, { ...serverRecord(), miIntake: "pending" });
    const items = [{ n: 1 }, { n: 2 }, { n: 3 }];
    const fedBy: string[] = [];
    // PHONE claims and feeds row 0, then freezes inside row 1's feed (after marking it taken)
    const a = await claimMiIntake(UID, "FM-M-02", "app-open", T);
    if (a.state !== "won") throw new Error("phone should win");
    let release!: () => void;
    const frozen = new Promise<void>((r) => (release = r));
    const phone = feedClaimed(UID, "FM-M-02", items, a.from, a.token, async (it) => {
      if (it.n === 2) await frozen;
      fedBy.push(`phone:${it.n}`);
    }, () => true, () => T);
    await flush();
    expect(h.store.get(REC)?.miIntakeFed).toBe(2); // row 1 is TAKEN (progress before feed)
    // LAPTOP, past the lease: takes over from row 2 with a NEW token and finishes
    const b = await claimMiIntake(UID, "FM-M-02", "app-open", T + 60 * 60 * 1000);
    expect(b).toMatchObject({ state: "won", from: 2 });
    if (b.state !== "won") throw new Error("laptop should win");
    // the laptop is still feeding row 2 (claimed, its token) when the phone wakes
    let laptopGo!: () => void;
    const laptopHeld = new Promise<void>((r) => (laptopGo = r));
    const laptop = feedClaimed(UID, "FM-M-02", items, b.from, b.token, async (it) => {
      await laptopHeld;
      fedBy.push(`laptop:${it.n}`);
    }, () => true, () => T + 60 * 60 * 1000);
    await flush();
    expect(h.store.get(REC)?.miIntake).toBe("claimed");
    // the PHONE wakes: it finishes the row it had already taken, then its next write fails on the TOKEN — it stops
    release();
    await phone;
    laptopGo();
    await laptop;
    expect(fedBy.sort()).toEqual(["laptop:3", "phone:1", "phone:2"]); // rows 1, 2, 3 — each once
    expect(h.store.get(REC)?.miIntake).toBe("done");
    expect(h.store.get(REC)?.miIntakeClaimId).toBe(b.token);
  });

  it("each progress write is a heartbeat: a LIVE reader is never taken over", async () => {
    h.store.set(REC, { ...serverRecord(), miIntake: "pending" });
    const a = await claimMiIntake(UID, "FM-M-02", "app-open", T);
    if (a.state !== "won") throw new Error("should win");
    // the reader is still feeding 20 minutes later (a slow phone): its progress write refreshes the claim
    let gate!: () => void;
    const slow = new Promise<void>((r) => (gate = r));
    const run = feedClaimed(UID, "FM-M-02", [{ n: 1 }, { n: 2 }], a.from, a.token, async (it) => {
      if (it.n === 2) await slow;
    }, () => true, () => T + 20 * 60 * 1000);
    await flush();
    expect(h.store.get(REC)?.miIntakeClaimedAt).toBe(T + 20 * 60 * 1000);
    // another device 25 min after the CLAIM (5 min after the heartbeat): inside the lease — lost
    expect((await claimMiIntake(UID, "FM-M-02", "app-open", T + 25 * 60 * 1000)).state).toBe("lost");
    gate();
    await run;
    expect(h.store.get(REC)?.miIntake).toBe("done");
  });
});

describe("REVIEW C1/C2 — stored intake is carried only within the SAME grade", () => {
  const rec = (over: Record<string, unknown>) => ({ ...serverRecord(), ...over }) as never;
  it("C1: a new grade's save never carries an older grade's pending / done", () => {
    const stored = { miIntake: "pending", miIntakeKey: "a".repeat(32), miIntakeFed: 0 } as never;
    const newGrade = withIntakeCarry(rec({ miIntake: undefined, miIntakeKey: "b".repeat(32) }), stored);
    expect(newGrade.miIntake).toBeUndefined();
    expect(newGrade.miIntakeKey).toBe("b".repeat(32));
    const oldDone = { miIntake: "done", miIntakeKey: "a".repeat(32), miIntakeFed: 2 } as never;
    const newPending = withIntakeCarry(rec({ miIntake: "pending", miIntakeKey: "b".repeat(32) }), oldDone);
    expect(newPending.miIntake).toBe("pending");
    expect(newPending.miIntakeFed).toBeUndefined();
  });
  it("C1: the same grade's save carries the stored claim and progress; an unkeyed save (a mark, a reveal) carries too", () => {
    const stored = { miIntake: "claimed", miIntakeKey: "a".repeat(32), miIntakeFed: 1, miIntakeClaimId: "t".repeat(32), miIntakeClaimedAt: 5 } as never;
    const same = withIntakeCarry(rec({ miIntake: undefined, miIntakeKey: "a".repeat(32) }), stored);
    expect(same).toMatchObject({ miIntake: "claimed", miIntakeFed: 1, miIntakeClaimId: "t".repeat(32) });
    const { miIntake: _m, miIntakeKey: _k, ...unkeyed } = serverRecord();
    void _m;
    void _k;
    expect(withIntakeCarry(unkeyed as never, stored)).toMatchObject({ miIntake: "claimed", miIntakeKey: "a".repeat(32) });
  });
  it("C2: a payload save of a NEW grade never carries the older grade's MI rows; the SAME grade's save keeps them", async () => {
    const PAY = `sessionRecords/${UID}/perQuestion/fm:FM-M-02`;
    h.store.set(PAY, { ...serverPayload(), miIntakeKey: "a".repeat(32) });
    writeSessionPerQuestion(user, { ...serverPayload(), miIntake: undefined, miIntakeKey: "b".repeat(32) } as never);
    await flush();
    await flush();
    expect((h.store.get(PAY) as { miIntake?: unknown }).miIntake).toBeUndefined();
    h.store.set(PAY, { ...serverPayload(), miIntakeKey: "a".repeat(32) });
    writeSessionPerQuestion(user, { ...serverPayload(), miIntake: undefined, miIntakeKey: "a".repeat(32) } as never);
    await flush();
    await flush();
    expect((h.store.get(PAY) as { miIntake?: unknown }).miIntake).toBeTruthy();
  });
});

describe("#2009 REVIEW N1 — an unkeyed save (mark / reveal / missing page) refreshes the carried MI rows it changed", () => {
  const graded = (qNumber: number, marksAwarded: number) => ({
    qNumber, ok: true, couldNotRead: false, totalMarks: 3, marksAwarded, percentage: 0, annotatedSteps: [],
    mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
  });
  const notRead = (qNumber: number) => ({ qNumber, couldNotRead: true, totalMarks: 3 });
  it("a marked question's stale item takes the new grade; an untouched item keeps its row", async () => {
    const PAY = `sessionRecords/${UID}/perQuestion/fm:FM-M-02`;
    const stored = serverPayload();
    stored.miIntake.items[0].g = notRead(3) as never; // Q3 not found / not read when the server saved the grade
    stored.miIntake.items[1].g = graded(4, 2) as never; // Q4 graded
    h.store.set(PAY, { ...stored, miIntakeKey: "a".repeat(32) });
    const response = { ok: true, results: [graded(3, 3), graded(4, 2)], totalQuestions: 2, gradedCount: 2, pendingCount: 0, gradedMarksAwarded: 5, gradedMarksTotal: 6 };
    // the mark's save: no miIntakeKey (unkeyed), the merged paper
    writeSessionPerQuestion(user, { ...serverPayload(), response, miIntake: undefined } as never);
    await flush();
    await flush();
    const after = h.store.get(PAY) as { miIntake: { items: Array<{ g: { qNumber: number; marksAwarded?: number } }> }; miIntakeKey?: string };
    expect(after.miIntakeKey).toBe("a".repeat(32));
    expect(after.miIntake.items.map((it) => [it.g.qNumber, it.g.marksAwarded])).toEqual([[3, 3], [4, 2]]);
  });
  it("a row counted 'Not attempted · 0' (not found on the pages) never replaces a stale item: still never MI", async () => {
    const PAY = `sessionRecords/${UID}/perQuestion/fm:FM-M-02`;
    const stored = serverPayload();
    stored.miIntake.items[0].g = notRead(3) as never;
    h.store.set(PAY, stored);
    const nf = { ...graded(3, 0), notFoundOnPages: true };
    writeSessionPerQuestion(user, { ...serverPayload(), response: { ok: true, results: [nf] }, miIntake: undefined } as never);
    await flush();
    await flush();
    expect((h.store.get(PAY) as { miIntake: { items: Array<{ g: unknown }> } }).miIntake.items[0].g).toEqual(notRead(3));
  });
  it("a KEYED save of the same grade carries the rows unchanged (the grade's own rows)", async () => {
    const PAY = `sessionRecords/${UID}/perQuestion/fm:FM-M-02`;
    const stored = serverPayload();
    stored.miIntake.items[0].g = notRead(3) as never;
    h.store.set(PAY, { ...stored, miIntakeKey: "a".repeat(32) });
    writeSessionPerQuestion(user, { ...serverPayload(), response: { ok: true, results: [graded(3, 3)] }, miIntake: undefined, miIntakeKey: "a".repeat(32) } as never);
    await flush();
    await flush();
    expect((h.store.get(PAY) as { miIntake: { items: Array<{ g: unknown }> } }).miIntake.items[0].g).toEqual(notRead(3));
  });
});

describe("REVIEW C3 — a resumed job sent without a plan is the page's alone", () => {
  it("no stored plan key on a resume → the legacy feed, no claim made", async () => {
    h.store.set(`sessionRecords/${UID}/records/FM-M-02`, serverRecord()); // even a pending record of another grade is not touched
    let legacy = 0;
    const out = await pageMiIntake({
      user, code: "FM-M-02", job: { store: {} as never, paperKey: "p", resumeOnly: true }, key: null, sentPlan: false,
      items: [{ n: 1 }], feedOne: async () => undefined, legacyFeed: async () => { legacy += 1; },
    });
    expect(legacy).toBe(1);
    expect(out.keepPending).toBe(false);
    expect(h.store.get(`sessionRecords/${UID}/records/FM-M-02`)?.miIntake).toBe("pending");
  });
});

describe("DURABLE-CI-1 — an Answer Checker check graded while away is fed to MI once, through the Answer Checker's own calls", () => {
  it("a MIXED whole paper: each question fed under its own subject and chapter; Home links to /check-improve?review=<code>", async () => {
    const { finalizeRecordPlan } = await import("./durableRecordPlan");
    const row = (qNumber: number) => ({ qNumber, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: 1, percentage: 33, annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 }, teacherNote: "" });
    const plan = {
      v: 1 as const, key: "c".repeat(32), kind: "ci-paper" as const, code: "CI-M-MIX-03", title: "Answer Checker · CI-M-MIX-03",
      filing: { subject: "Maths" as const, topicName: "Real Numbers", topicSlug: "real-numbers" }, topicSource: "inferred" as const,
      topics: [
        { qNumber: 1, topicSlug: "real-numbers", topicName: "Real Numbers", subject: "Maths" as const },
        { qNumber: 2, topicSlug: "chemical-reactions-and-equations", topicName: "Chemical Reactions and Equations", subject: "Science" as const },
      ],
      detected: [{ questionNumber: 1, questionText: "Q one" }, { questionNumber: 2, questionText: "Q two" }],
    };
    const built = finalizeRecordPlan(plan, { ok: true, results: [row(1), row(2)], totalQuestions: 2, gradedCount: 2, pendingCount: 0, gradedMarksAwarded: 2, gradedMarksTotal: 6 } as never, UID)!;
    h.store.set(`sessionRecords/${UID}/records/CI-M-MIX-03`, { ...built.record, gradedAt: T + 60_000, miIntake: "pending", miIntakeKey: plan.key });
    h.store.set(`sessionRecords/${UID}/perQuestion/ci:CI-M-MIX-03`, { ...built.payload, miIntake: built.mi, miIntakeKey: plan.key });
    await reconcileGradedWhileAway(user, T + 120_000);
    await flush();
    expect(h.feeds.map((f) => (f as unknown as { ci: unknown }).ci)).toEqual([
      ["ci:CI-M-MIX-03:q1", "Maths", "real-numbers"],
      ["ci:CI-M-MIX-03:q2", "Science", "chemical-reactions-and-equations"],
    ]);
    expect(h.store.get(`sessionRecords/${UID}/records/CI-M-MIX-03`)?.miIntake).toBe("done");
    expect(getAwayNotices()[0].href).toBe("/check-improve?review=CI-M-MIX-03");
    h.feeds.length = 0;
    await reconcileGradedWhileAway(user, T + 180_000);
    expect(h.feeds).toEqual([]); // never twice
  });

  it("a single check: its one MI fact, once", async () => {
    const { finalizeRecordPlan } = await import("./durableRecordPlan");
    const plan = { v: 1 as const, key: "s".repeat(32), kind: "ci-single" as const, code: "CI-M-REAL-02", title: "Real Numbers · Check #2", subject: "Maths" as const, topicName: "Real Numbers", topicSlug: "real-numbers", topicSource: "confirmed" as const, question: "Find the HCF", detectionOverride: null };
    const built = finalizeRecordPlan(plan, { ok: true, totalMarks: 2, marksAwarded: 1, percentage: 50, annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 }, teacherNote: "" } as never, UID)!;
    h.store.set(`sessionRecords/${UID}/records/CI-M-REAL-02`, { ...built.record, gradedAt: T + 60_000, miIntake: "pending", miIntakeKey: plan.key });
    h.store.set(`sessionRecords/${UID}/perQuestion/ci:CI-M-REAL-02`, { ...built.payload, miIntake: built.mi, miIntakeKey: plan.key });
    await reconcileGradedWhileAway(user, T + 120_000);
    await flush();
    expect(h.feeds.map((f) => (f as unknown as { ci: unknown }).ci)).toEqual([["Find the HCF"]]);
  });

  it("the feed list is the same as the plan module's (intakeFeedList pinned equal)", async () => {
    const a = await import("./durableRecordPlan");
    const b = await import("./gradedWhileAway");
    const mis = [
      { v: 1, surface: "full-mock", worksheetId: "w", items: [{ q: {}, g: {} }] },
      { v: 1, surface: "check-improve", worksheetId: "w", items: [], ci: [{ questionId: "x" }] },
      { v: 1, surface: "check-improve", worksheetId: "w", items: [], ciSingle: { question: "q" } },
    ] as never[];
    for (const mi of mis) expect(b.intakeFeedList(mi)).toEqual(a.intakeFeedList(mi));
  });
});
