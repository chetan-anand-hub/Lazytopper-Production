// src/services/paperSnapshotSync.ts
//
// DURABLE-RESULTS-1 — [FU-FM-SUBMIT-SNAPSHOT-RACE]. A Full Mock / Chapter Test saves the paper the student sat at submit
// (`sessionRecords/{uid}/fullMockPapers/{code}` / `chapterTestPapers/{code}`), so "Upload later" works from any device.
// That write was fire-and-forget: leaving the page right after submit could leave it unwritten, and the student then
// read "This mock's saved paper isn't on this device or online".
//
// Now the write goes through the SAME per-uid outbox as graded results (sessionRecordsOutbox.ts): the entry, WITH the
// paper, is stored on the device BEFORE the first send, retried with backoff, and re-sent on the next app open, on
// `online`, when the tab is hidden or left, and when it comes back. Until it lands, this device can still read the
// queued paper (`queuedPaperSnapshot`). Idempotent (doc id = the paper's code). RECORD-SAFE-1 unchanged: a code that
// already holds a DIFFERENT paper is never overwritten (the entry settles without writing). TEXT ONLY — never an image.

import { withFirestore, isFirestoreEnabled } from "./firestoreSdk";
// C12-TS-RUNNER-1: a Class 12 code routes to sessionRecordsC12 (a Class 10 code is unchanged).
import { recordsRootFor } from "../lib/testSeriesC12/c12RecordsNs";
import { forgetOutboxEntry, readOutbox, trackCloudWrite, type OutboxEntry, type ResendOutcome } from "./sessionRecordsOutbox";

export type PaperStore = "fullMockPapers" | "chapterTestPapers";

interface PaperBody {
  store: PaperStore;
  code: string;
  data: { paper: { worksheetId: string } };
}

const idOf = (store: PaperStore, code: string) => `${store}/${code}`;

function isPaperBody(v: unknown): v is PaperBody {
  const b = v as PaperBody;
  return (
    !!b &&
    (b.store === "fullMockPapers" || b.store === "chapterTestPapers") &&
    typeof b.code === "string" &&
    !!b.data &&
    typeof b.data === "object" &&
    !!b.data.paper &&
    typeof b.data.paper.worksheetId === "string"
  );
}

/** The guarded write (unchanged rule): a code holding a DIFFERENT paper is left alone. */
async function writeGuarded(uid: string, body: PaperBody, isCurrent: () => boolean = () => true): Promise<ResendOutcome> {
  return withFirestore(async ({ fs, db }) => {
    const ref = fs.doc(db, recordsRootFor(body.code), uid, body.store, body.code);
    const snap = await fs.getDoc(ref);
    if (snap.metadata && snap.metadata.fromCache) throw new Error("cache-only snapshot read"); // retried, never written blind
    if (snap.exists() && (snap.data() as { paper?: { worksheetId?: string } })?.paper?.worksheetId !== body.data.paper.worksheetId) {
      console.warn("[paperSnapshotSync] code already holds a different paper; not saved", body.code);
      return "stale" as const;
    }
    if (!isCurrent()) return "superseded" as const;
    await fs.setDoc(ref, body.data);
    return "sent" as const;
  });
}

/** Save a paper snapshot durably (signed-in uid, Firestore configured: the caller checks). Never throws. */
export function queuePaperSnapshot(uid: string, store: PaperStore, code: string, data: PaperBody["data"]): void {
  if (!uid || !isFirestoreEnabled()) return;
  const body: PaperBody = { store, code, data };
  try {
    trackCloudWrite(uid, "paper", idOf(store, code), new Date().toISOString(), (isCurrent) => writeGuarded(uid, body, isCurrent), {
      body,
      quiet: true,
    });
  } catch (error) {
    console.warn("[paperSnapshotSync] snapshot could not be queued", error);
  }
}

/** The outbox's re-send for a "paper" entry. */
export async function resendPaperEntry(uid: string, entry: OutboxEntry, isCurrent: () => boolean = () => true): Promise<ResendOutcome> {
  if (!isFirestoreEnabled() || !uid) return "no-cloud";
  if (!isPaperBody(entry.body)) return "no-local-copy";
  return writeGuarded(uid, entry.body, isCurrent);
}

/** The paper still waiting in this device's outbox (not yet in the cloud), or null. */
export function queuedPaperSnapshot<T>(uid: string, store: PaperStore, code: string): T | null {
  const e = readOutbox(uid).find((x) => x.kind === "paper" && x.id === idOf(store, code));
  return e && isPaperBody(e.body) ? (e.body.data as unknown as T) : null;
}

/** The paper was graded and its snapshot deleted: a queued copy must never re-create it. */
export function forgetQueuedPaperSnapshot(uid: string, store: PaperStore, code: string, worksheetId?: string): void {
  const e = readOutbox(uid).find((x) => x.kind === "paper" && x.id === idOf(store, code));
  if (!e) return;
  // RECORD-SAFE-1: with a worksheetId, only THAT paper's queued copy is forgotten.
  if (worksheetId && isPaperBody(e.body) && e.body.data.paper.worksheetId !== worksheetId) return;
  forgetOutboxEntry(uid, "paper", idOf(store, code));
}
