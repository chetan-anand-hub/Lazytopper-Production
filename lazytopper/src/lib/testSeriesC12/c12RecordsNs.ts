/**
 * C12-TS-RUNNER-1 - which record space a code / per-question ref / worksheetId belongs to. PURE and import-free (it ships in the
 * entry chunk through sessionRecords.ts).
 *   Class 12 Test Series: record codes `FM-C12S-01-S1` / `CT-C12A-07-S2` (refs `fm:FM-C12S-...`), worksheetIds `ct-c12s-` / `fm-c12s-` /
 *   `ct-c12a-` / `fm-c12a-`. They live in Firestore `sessionRecordsC12/{uid}/...` and their own localStorage keys.
 *   Everything else: Class 10, `sessionRecords/{uid}/...`, exactly as before.
 */
export type RecordsNamespace = "c10" | "c12";

const C12_CODE = /^(?:(?:fm|ct):)?(?:FM|CT)-C12[SA]-/;
const C12_WORKSHEET = /^(ct|fm)-c12[sa]-/;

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
/** Is this a Class 12 Test Series paper's worksheetId (a sitting of a C12 chapter test / full paper)? */
export function isC12WorksheetId(worksheetId: string | null | undefined): boolean {
  return C12_WORKSHEET.test(String(worksheetId ?? ""));
}

/** C12-TS-RUNNER-1 - the Class 10 scorecard, with Class 12 content only: its Class 10 practice / Topic Hub actions removed (they open
 *  Class 10 worksheets) and "saved to your progress" said as "saved to your Class 12 results" (a Class 12 paper never feeds Me /
 *  Progress); the score guide's practise link goes to the Class 12 series. Same component, same structure and styling; nothing else changes. */
export function c12ScorecardContent<V extends object>(v: V, seriesPath?: string): V {
  const o = v as V & { actions?: Array<{ tag?: string }>; subtitle?: unknown };
  const out: Record<string, unknown> = { ...o };
  if (Array.isArray(o.actions)) out.actions = o.actions.filter((a) => a?.tag !== "Practise" && a?.tag !== "Study");
  const m = (v as { message?: unknown }).message;
  if (typeof m === "string") out.message = m.replace(/ with the Test Series or the Board Pass\./, " with the Class 12 Test Series (the Board Pass does not include Class 12).");
  if (typeof o.subtitle === "string") out.subtitle = o.subtitle.replace(/ · saved to your progress$/, " · saved to your Class 12 results");
  // The guide's "Practise more like these" goes to this product's Class 12 Test Series, never the Class 10 Practice hub.
  if (seriesPath) out.guideTarget = { to: seriesPath };
  return out as V;
}
