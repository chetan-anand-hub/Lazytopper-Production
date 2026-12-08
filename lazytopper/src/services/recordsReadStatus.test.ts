/**
 * TS-VERSION-1 - getSessionRecordsFromCloud marks its local fallback when the CLOUD read fails (never on success, never on a signed-out
 * or Firestore-off read), so a Test Series page serves the paper's ORIGINAL version when the history could not be fully read. The mark
 * is invisible to every other caller: same records, same order, nothing enumerable added.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const H = vi.hoisted(() => ({ enabled: true, fail: false, rows: [] as unknown[] }));
vi.mock("./firestoreSdk", () => ({
  isFirestoreEnabled: () => H.enabled,
  withFirestore: async (fn: (x: unknown) => unknown) => {
    if (H.fail) throw new Error("unavailable");
    return fn({
      db: {},
      fs: { collection: () => ({}), getDocs: async () => ({ docs: H.rows.map((r) => ({ data: () => r })) }) },
    });
  },
}));
vi.mock("./firebaseClient", () => ({ firestoreDb: null }));
vi.mock("./studentProgressStore", () => ({ getActiveProgressUser: () => null }));

import { getSessionRecordsFromCloud, loadLocalSessionRecords, type SessionRecord } from "./sessionRecords";
import { cloudReadFailed, markCloudReadFailed } from "./recordsReadStatus";

const rec = (id: string): SessionRecord =>
  ({ id, uid: "u1", surface: "full-mock", subject: "science", status: "graded", marksAwarded: 1, marksTotal: 2, gradedAt: 1, worksheetId: `fm-ts1-s18--m-${id}`, title: id }) as unknown as SessionRecord;

beforeEach(() => {
  window.localStorage.clear();
  H.enabled = true;
  H.fail = false;
  H.rows = [];
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("TS-VERSION-1 records read status", () => {
  it("a FAILED cloud read returns the local records, marked; the mark is not enumerable and a copy drops it", async () => {
    const local = loadLocalSessionRecords("u1");
    H.fail = true;
    const all = await getSessionRecordsFromCloud("u1");
    expect(all.map((r) => r.id)).toEqual(local.map((r) => r.id));
    expect(cloudReadFailed(all)).toBe(true);
    expect(Object.keys(all)).toEqual(local.map((_, i) => String(i)));
    expect(Object.getOwnPropertySymbols(all).length).toBe(1);
    expect(JSON.stringify(all)).toBe(JSON.stringify(local));
    expect(cloudReadFailed([...all])).toBe(false);
  });

  it("a successful cloud read (rows or none), a signed-out read and a Firestore-off read are NOT marked", async () => {
    H.rows = [rec("FM-S-#02")];
    expect(cloudReadFailed(await getSessionRecordsFromCloud("u1"))).toBe(false);
    H.rows = [];
    expect(cloudReadFailed(await getSessionRecordsFromCloud("u1"))).toBe(false);
    expect(cloudReadFailed(await getSessionRecordsFromCloud(null))).toBe(false);
    H.enabled = false;
    expect(cloudReadFailed(await getSessionRecordsFromCloud("u1"))).toBe(false);
  });

  it("an unmarked array (e.g. a test's mocked read) reads as OK; a frozen array cannot be marked and reads as OK", () => {
    expect(cloudReadFailed([])).toBe(false);
    expect(cloudReadFailed(null)).toBe(false);
    expect(cloudReadFailed(markCloudReadFailed([]))).toBe(true);
    expect(cloudReadFailed(markCloudReadFailed(Object.freeze([])))).toBe(false);
  });
});
