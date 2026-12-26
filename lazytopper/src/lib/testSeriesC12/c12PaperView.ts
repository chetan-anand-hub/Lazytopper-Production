/**
 * C12-ENTRY-DIET-1 (PERF-3) - the Class 12 Test Series helpers that only lazy code reads (the grade services and the Chapter Test /
 * Full Mock pages). Moved unchanged out of ./c12RecordsNs.ts, which ships in the entry chunk through sessionRecords.ts.
 */
const C12_WORKSHEET = /^(ct|fm)-c12[sacpb]-/; // CHEM-PRODUCT-1: + c (Chemistry 043); PHYS-PRODUCT-1: + p (Physics 042); BIO-PRODUCT-1: + b (Biology 044)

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
