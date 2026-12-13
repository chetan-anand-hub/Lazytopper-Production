// src/components/meResults/meResultsData.ts
//
// ME-RESULTS-1 - the ONE read behind Me / Progress "My results". Loaded on demand by useMeResults (a dynamic import), so
// none of it sits in Me's first load. Every read here is an EXISTING read; nothing is written except the device mirrors those
// reads already refresh:
//   - getSessionRecordsFromCloud(uid): this device's records, then the account's merged in (one collection read);
//   - cloudHasAnySessionRecord(uid): the existing one-document probe the Test Series pages use (TS-VERSION-1) to tell whether
//     the account could be read at all - getSessionRecordsFromCloud never throws (it falls back to this device), so without the
//     probe a failed read would look like "no results";
//   - loadIqChecks(uid): the Important Questions page's own saved checks (device first, then the account's newest).
// Display only: records are listed with the subject their paper code encodes, as the surfaces list them.
import { cloudHasAnySessionRecord, getSessionRecordsFromCloud } from "../../services/sessionRecords";
import { loadIqChecks, type IqCheckRecord } from "../../services/importantQuestionsResults";
import { withPaperSubjects } from "../../lib/paperSubject";
import { iqScorecardRecord } from "../importantQuestions/iqResultsModel";
import { buildMeResults, type MeResultRow } from "./meResultsModel";

export interface MeResultsRead {
  rows: MeResultRow[];
  /** false = the account could not be read just now: `rows` is what this device holds, and may be missing results. */
  accountRead: boolean;
}

/** Tab-session memo per uid: Me re-mounts (a resize across the desktop breakpoint, back-navigation) do not read again.
 *  `fresh` (the panel's "Try again") reads again. */
const memo = new Map<string, Promise<MeResultsRead>>();

export function readMeResults(uid: string, opts: { fresh?: boolean } = {}): Promise<MeResultsRead> {
  const hit = memo.get(uid);
  if (hit && !opts.fresh) return hit;
  const run = (async (): Promise<MeResultsRead> => {
    const [records, probe, iq] = await Promise.all([
      getSessionRecordsFromCloud(uid).catch(() => []),
      cloudHasAnySessionRecord(uid).catch(() => null),
      loadIqChecks(uid).catch((): IqCheckRecord[] => []),
    ]);
    // PERF-3: shown with the subject its code encodes (REVEAL-SUBJECT-1), as every list does. NOT through recordsForDisplay:
    // importing it here split it into its own chunk whose name landed in the entry's preload map (measured +56 B raw). A
    // Chapter Test / Full Mock list reads its stored partials through it; here such a paper shows its saved status, and the
    // surface's own card (where the row opens) shows today's reading.
    const shown = withPaperSubjects(records);
    return { rows: buildMeResults(shown, iq, iqScorecardRecord), accountRead: probe !== null };
  })();
  memo.set(uid, run);
  // A read that failed outright is not kept: the next mount tries again.
  run.catch(() => memo.delete(uid));
  return run;
}

/** Tests only. */
export function __resetMeResultsMemo(): void {
  memo.clear();
}
