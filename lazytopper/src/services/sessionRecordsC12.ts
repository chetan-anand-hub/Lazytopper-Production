/**
 * C12-ENTRY-DIET-1 (PERF-3) - the Class 12 Test Series record code mint, moved unchanged out of ./sessionRecords.ts (which ships in
 * the entry chunk). Only the Class 12 Chapter Test / Full Mock sittings read it, from their lazy page chunks.
 */
import type { AuthUser } from "../context/AuthContext";
import { recordsNamespaceOf } from "../lib/testSeriesC12/c12RecordsNs";
import { firstFreeSequenceFor, type SessionRecord } from "./sessionRecords";

/**
 * C12-TS-RUNNER-1 - a Class 12 Test Series sitting's code: `<kind>-<paperCode>-S<k>` (`FM-C12S-01-S1`, `CT-C12A-07-S2`), k = the
 * first sitting number free in the student's CLASS 12 records and saved papers (never Class 10's FM-M-#NN sequence). The `FM-` /
 * `CT-` head keeps every surface rule (saved-paper store, record plan) as it is for Class 10. Verified like the Class 10 codes; a
 * check that cannot complete throws RecordCodeCheckError. Signed out: S1 (nothing in the cloud to collide with).
 */
export async function mintUniqueC12SittingCode(
  kind: "chapter-test" | "full-mock",
  product: "S" | "A" | "C" | "P" | "B", // PHYS-PRODUCT-1: + P; BIO-PRODUCT-1: + B
  paperNumber: number,
  records: readonly SessionRecord[],
  user: AuthUser | null | undefined,
  opts: { retryDelayMs?: number } = {},
): Promise<string> {
  const base = `${kind === "chapter-test" ? "CT" : "FM"}-C12${product}-${String(paperNumber).padStart(2, "0")}`;
  if (recordsNamespaceOf(base) !== "c12") throw new Error("not a Class 12 paper code");
  const codeOf = (k: number) => `${base}-S${k}`;
  const first = 1 + records.filter((r) => r.id.startsWith(`${base}-S`)).length;
  return codeOf(await firstFreeSequenceFor(user, first, codeOf, records, opts.retryDelayMs));
}
