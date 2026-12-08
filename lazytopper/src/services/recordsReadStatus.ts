/**
 * TS-VERSION-1 - did a records read's CLOUD part fail? getSessionRecordsFromCloud never throws: on a Firestore error it returns the
 * local mirror alone, which can miss a sitting taken on another device. It marks THAT array (a non-enumerable symbol: invisible to
 * every other caller, dropped by any copy), and the Test Series pages read the mark here to serve a paper's ORIGINAL version when the
 * student's history could not be fully read. Its own module (no Firestore import), so a test that mocks sessionRecords still reads
 * an unmarked array as "read OK", exactly as before.
 */
const CLOUD_READ_FAILED = Symbol.for("lazytopper.sessionRecords.cloudReadFailed");

/** Mark a records array as the local fallback of a FAILED cloud read. Returns the same array. */
export function markCloudReadFailed<T extends object>(records: T): T {
  try {
    Object.defineProperty(records, CLOUD_READ_FAILED, { value: true, enumerable: false, configurable: true });
  } catch {
    /* a frozen array: unmarked (read as OK) */
  }
  return records;
}

/** True when this exact array is the local fallback of a failed cloud read. */
export function cloudReadFailed(records: unknown): boolean {
  return !!records && typeof records === "object" && (records as Record<symbol, unknown>)[CLOUD_READ_FAILED] === true;
}
