// src/components/meResults/meResultsData.ts
//
// ME-RESULTS-1 - the ONE read behind Me / Progress "My results". Loaded on demand by useMeResults (a dynamic import), so
// none of it sits in Me's first load. Every read here is an EXISTING read; nothing is written (loadIqChecks refreshes its own
// device mirror, as it does on the Important Questions page). Re-read on every mount of the key:
//   - sessionRecords/{uid}/records: the collection getSessionRecordsFromCloud reads, merged over this device's mirror; read here
//     directly so the read's OWN outcome decides "could not reach your account" (getSessionRecordsFromCloud falls back to the
//     device silently, so a failed read would look like the whole list);
//   - loadIqChecks(uid): the Important Questions page's own saved checks (device first, then the account's newest).
// Display only: records are listed with the subject their paper code encodes, as the surfaces list them.
import { loadLocalSessionRecords, type SessionRecord } from "../../services/sessionRecords";
import { isFirestoreEnabled, withFirestore } from "../../services/firestoreSdk";
import { loadIqChecks, type IqCheckRecord } from "../../services/importantQuestionsResults";
import { withPaperSubjects } from "../../lib/paperSubject";
import { iqScorecardRecord } from "../importantQuestions/iqResultsModel";
import { buildMeResults, type MeResultRow } from "./meResultsModel";

export interface MeResultsRead {
  rows: MeResultRow[];
  /** false = the account's records could not be read just now: `rows` is what this device holds, and may be missing results. */
  accountRead: boolean;
}

/** The same shape check the session-record store applies to what it reads (its `isSessionRecord`, not exported). */
function looksLikeRecord(v: unknown): v is SessionRecord {
  const r = v as Record<string, unknown> | null;
  return !!r && typeof r.id === "string" && typeof r.surface === "string" && Array.isArray(r.topicKeys) && Array.isArray(r.questionIds) && typeof r.gradedAt === "number";
}

/**
 * The account's records (sessionRecords/{uid}/records - the collection getSessionRecordsFromCloud reads), merged over this
 * device's, with `accountRead` decided by THAT read: a failed read, or an offline answer from the SDK's cache, is "could not
 * read" (getSessionRecordsFromCloud cannot say so - it falls back to the device list silently). Display only: nothing is written.
 */
async function readRecords(uid: string): Promise<{ records: SessionRecord[]; accountRead: boolean }> {
  const local = loadLocalSessionRecords(uid);
  if (!isFirestoreEnabled()) return { records: local, accountRead: false };
  try {
    const snap = await withFirestore(({ fs, db }) => fs.getDocs(fs.collection(db, "sessionRecords", uid, "records")));
    const byId = new Map<string, SessionRecord>();
    for (const r of local) byId.set(r.id, r);
    for (const d of snap.docs) {
      const r = d.data();
      if (looksLikeRecord(r)) byId.set(r.id, r);
    }
    return { records: Array.from(byId.values()), accountRead: !snap.metadata?.fromCache };
  } catch {
    return { records: local, accountRead: false };
  }
}

/** Reads in flight per uid only (two mounts at once share one read); a settled read is never reused, so every mount of the
 *  entry - coming back to Me after a new test - reads afresh and lists it. */
const inFlight = new Map<string, Promise<MeResultsRead>>();

export function readMeResults(uid: string): Promise<MeResultsRead> {
  const hit = inFlight.get(uid);
  if (hit) return hit;
  const run = (async (): Promise<MeResultsRead> => {
    const [{ records, accountRead }, iq] = await Promise.all([
      readRecords(uid),
      loadIqChecks(uid).catch((): IqCheckRecord[] => []),
    ]);
    // PERF-3: shown with the subject its code encodes (REVEAL-SUBJECT-1), as every list does. NOT through recordsForDisplay:
    // importing it here split it into its own chunk whose name landed in the entry's preload map (measured +56 B raw).
    return { rows: buildMeResults(withPaperSubjects(records), iq, iqScorecardRecord), accountRead };
  })();
  inFlight.set(uid, run);
  const clear = () => {
    if (inFlight.get(uid) === run) inFlight.delete(uid);
  };
  run.then(clear, clear);
  return run;
}

/** Tests only. */
export function __resetMeResultsMemo(): void {
  inFlight.clear();
}
