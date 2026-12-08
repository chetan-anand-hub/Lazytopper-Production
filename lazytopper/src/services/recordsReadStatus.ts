/**
 * TS-VERSION-1 - could this student's record history be read from the server? getSessionRecordsFromCloud never throws (it degrades to
 * the local mirror on a cloud error, which can miss a sitting taken on another device) and is deliberately left untouched, so the
 * Test Series pages ask separately, with the existing one-document probe cloudHasAnySessionRecord: `null` = could not tell (an error,
 * an offline cached answer, no Firestore). Signed out (no uid) the local records ARE the whole history. A page that cannot read the
 * history serves a paper's ORIGINAL version (paperVersions.servedPaperVersion with `sittings: null`). Never throws.
 */
import { cloudHasAnySessionRecord } from "./sessionRecords";

export type HistoryProbe = (uid: string) => Promise<boolean | null>;

export async function cloudHistoryReadable(uid: string | null | undefined, probe?: HistoryProbe): Promise<boolean> {
  if (!uid || uid === "anonymous") return true;
  try {
    const ask = probe ?? cloudHasAnySessionRecord;
    return (await ask(uid)) !== null;
  } catch {
    return false;
  }
}
