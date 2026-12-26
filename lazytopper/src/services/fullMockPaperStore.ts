// src/services/fullMockPaperStore.ts
//
// Full Mock CROSS-DEVICE PAPER SNAPSHOT — closes [FU-FM-CROSS-DEVICE-UPLOAD]:
// the drawn paper used to live ONLY in the sitting device's localStorage
// (fullMockSession §8a), so "Upload now →" on another signed-in device could
// not re-grade the REAL paper. This store persists the drawn paper server-side,
// keyed by uid + FM code, so ANY signed-in device retrieves the SAME paper —
// never a fabricated one (owner-ratified anti-fabrication rule).
//
//   • TEXT ONLY: the drawn paper (questions + scheme), the frozen objective
//     score and the §8b focus aggregates. NEVER the uploaded answer-sheet image
//     (minors' data), and not even the typed objective answers — not needed:
//     the objective score is frozen at submit, subjective marks come from the
//     upload, graded fresh per student.
//   • Path: `sessionRecords/{uid}/fullMockPapers/{code}` — a SIBLING
//     subcollection of the record store, covered by the EXISTING recursive
//     owner-only rule in firestore.rules (`match /sessionRecords/{uid} …
//     /{document=**}`); no rules change. Doc id = the FM code (`FM-{S}-{NN}`,
//     nomenclature-generated, Firestore-safe).
//   • Lifecycle: written at submit (fire-and-forget, best-effort — a miss never
//     blocks the scorecard; the same-device localStorage path still works),
//     read by the pending-upload re-open when the local session is gone (other
//     device OR ring-buffer eviction), deleted best-effort after a successful
//     full grade (the record + perQuestion payload are the durable record).
//   • HONEST-FAILURE (product doctrine): never written for signed-out / local
//     sessions; a missing or unreadable snapshot returns null and the caller
//     keeps the honest "sat on another device" message — no fabricated paper.

import { isFirestoreEnabled, withFirestore } from "./firestoreSdk";
// C12-TS-RUNNER-1: a Class 12 code routes to sessionRecordsC12 (a Class 10 code is unchanged).
import { recordsRootFor } from "../lib/testSeriesC12/c12RecordsNs";
import { forgetQueuedPaperSnapshot, queuePaperSnapshot, queuedPaperSnapshot } from "./paperSnapshotSync";
import type { AuthUser } from "../context/AuthContext";
import type { PersistedWorksheet } from "./worksheetSessionStore";
import type { ObjectiveScore } from "./chapterTestGradeService";
import type { SessionFocusAggregates } from "./sessionRecords";

export interface FullMockPaperSnapshot {
  /** The durable FM-{S}-{NN} code — the doc id and the session-record id. */
  code: string;
  name: string;
  /** CHEM-PRODUCT-1: + "Chemistry" (a Class 12 Chemistry sitting; Class 10 snapshots are Maths / Science as before). */
  subject: "Maths" | "Science" | "Chemistry" | "Physics" | "Biology"; // PHYS-PRODUCT-1: + Physics; BIO-PRODUCT-1: + Biology
  grade: string;
  /** The drawn paper, whole — the SAME questions the student sat. */
  paper: PersistedWorksheet;
  /** Wall-clock anchors of the sitting (the mock is already submitted). */
  startedAt: number;
  durationMs: number;
  /** Frozen at submit (deterministic 0-or-full) — the pick data is gone. AWAIT-1: null on a
   *  DOWNLOADED paper until the student taps the Section A options they wrote. */
  objective: ObjectiveScore | null;
  /** §8b aggregates measured during the sitting. Never present on a downloaded paper: it was
   *  not sat in the app, so there is no on-screen time to report (AWAIT-1, owner ruling). */
  focus?: SessionFocusAggregates;
  /** AWAIT-1-PAPERS — saved at download (sat on paper): no in-app timer, no focus, Section A
   *  entered at upload time. `startedAt` is then the download moment and `durationMs` is 0. */
  downloaded?: boolean;
  /** The draw's real mix — display only. */
  pyqCount?: number;
  freshCount?: number;
  savedAt: number;
}

/** Mirrors sessionRecords' honest-failure gate: a real signed-in uid AND a
 *  configured Firestore, or no cloud I/O at all. */
function cloudUid(user: AuthUser | null | undefined): string | null {
  const uid = user?.uid;
  if (!uid || user?.isLocalSession || uid === "anonymous") return null;
  return isFirestoreEnabled() ? uid : null;
}

/** Drop undefined optionals before the write (the sessionRecords pattern). */
function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isSnapshot(v: unknown): v is FullMockPaperSnapshot {
  if (!v || typeof v !== "object") return false;
  const s = v as Record<string, unknown>;
  return (
    typeof s.code === "string" &&
    typeof s.startedAt === "number" &&
    typeof s.durationMs === "number" &&
    !!s.paper &&
    typeof s.paper === "object" &&
    Array.isArray((s.paper as PersistedWorksheet).questions) &&
    ((!!s.objective && typeof s.objective === "object") || (s.downloaded === true && s.objective == null))
  );
}

/** Persist at submit — fire-and-forget; signed-in real uid only (honest-failure). */
export function saveFullMockPaperSnapshot(
  user: AuthUser | null | undefined,
  snapshot: Omit<FullMockPaperSnapshot, "savedAt">,
): void {
  const uid = cloudUid(user);
  if (!uid || !isFirestoreEnabled()) return;
  try {
    const data = stripUndefined({ ...snapshot, savedAt: Date.now() });
    // DURABLE-RESULTS-1 ([FU-FM-SUBMIT-SNAPSHOT-RACE]): through the outbox — stored on the device BEFORE the first send and
    // re-sent on the next open / online / tab hide, so leaving right after submit no longer loses the paper.
    // RECORD-SAFE-1 (unchanged): never replace a DIFFERENT paper's saved copy under the same code.
    queuePaperSnapshot(uid, "fullMockPapers", snapshot.code, data);
  } catch (error) {
    console.warn("[fullMockPaperStore] snapshot write failed", error);
  }
}

/** The snapshot for a pending mock, or null — missing/unreadable means the
 *  caller keeps the honest fallback; a paper is never fabricated. */
export async function fetchFullMockPaperSnapshot(
  user: AuthUser | null | undefined,
  code: string,
): Promise<FullMockPaperSnapshot | null> {
  const uid = cloudUid(user);
  if (!uid || !isFirestoreEnabled()) return null;
  try {
    const snap = await withFirestore(({ fs, db }) => fs.getDoc(fs.doc(db, recordsRootFor(code), uid, "fullMockPapers", code)));
    const data = snap.exists() ? snap.data() : null;
    if (isSnapshot(data)) return data;
  } catch (error) {
    console.warn("[fullMockPaperStore] snapshot read failed", error);
  }
  // DURABLE-RESULTS-1: the paper this device saved at submit and has not got online yet (the REAL paper, never rebuilt).
  const queued = queuedPaperSnapshot<unknown>(uid, "fullMockPapers", code);
  return isSnapshot(queued) ? queued : null;
}

/** Best-effort cleanup once the mock is fully graded; with `worksheetId`, only THAT paper's copy (RECORD-SAFE-1). */
export function deleteFullMockPaperSnapshot(
  user: AuthUser | null | undefined,
  code: string,
  worksheetId?: string,
): void {
  const uid = cloudUid(user);
  if (!uid || !isFirestoreEnabled()) return;
  forgetQueuedPaperSnapshot(uid, "fullMockPapers", code, worksheetId);
  try {
    void withFirestore(async ({ fs, db }) => {
      const ref = fs.doc(db, recordsRootFor(code), uid, "fullMockPapers", code);
      if (worksheetId) {
        const snap = await fs.getDoc(ref);
        if (!snap.exists() || (snap.data() as { paper?: { worksheetId?: string } })?.paper?.worksheetId !== worksheetId) return;
      }
      await fs.deleteDoc(ref);
    }).catch(() => {
      /* best-effort */
    });
  } catch {
    /* best-effort */
  }
}
