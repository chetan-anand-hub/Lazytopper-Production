/**
 * C12-TS-RUNNER-1 - which record space a code / per-question ref / worksheetId belongs to. PURE and import-free (it ships in the
 * entry chunk through sessionRecords.ts).
 *   Class 12 Test Series: record codes `FM-C12S-01-S1` / `CT-C12A-07-S2` (refs `fm:FM-C12S-...`), worksheetIds `ct-c12s-` / `fm-c12s-` /
 *   `ct-c12a-` / `fm-c12a-`. They live in Firestore `sessionRecordsC12/{uid}/...` and their own localStorage keys.
 *   Everything else: Class 10, `sessionRecords/{uid}/...`, exactly as before.
 * C12-ENTRY-DIET-1 (PERF-3): ONLY what sessionRecords.ts needs lives here. isC12WorksheetId and c12ScorecardContent, read only by
 * lazy Class 12 / grading code, moved to ./c12PaperView.ts so they stay out of the entry chunk.
 */
export type RecordsNamespace = "c10" | "c12";

const C12_CODE = /^(?:(?:fm|ct):)?(?:FM|CT)-C12[SACPB]-/; // CHEM-PRODUCT-1: + C (Chemistry 043); PHYS-PRODUCT-1: + P (Physics 042); BIO-PRODUCT-1: + B (Biology 044)

/** The namespace a record code / per-question ref belongs to. */
export function recordsNamespaceOf(idOrRef: string | null | undefined): RecordsNamespace {
  return C12_CODE.test(String(idOrRef ?? "")) ? "c12" : "c10";
}
/** The Firestore root collection of a namespace. */
export function recordsRootOf(ns: RecordsNamespace): "sessionRecords" | "sessionRecordsC12" {
  return ns === "c12" ? "sessionRecordsC12" : "sessionRecords";
}
/** The root collection a record code / ref / saved-paper code lives under. */
export function recordsRootFor(idOrRef: string | null | undefined): "sessionRecords" | "sessionRecordsC12" {
  return recordsRootOf(recordsNamespaceOf(idOrRef));
}
