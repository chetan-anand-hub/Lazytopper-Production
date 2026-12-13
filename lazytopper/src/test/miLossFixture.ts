// MI-FIX-1 — test fixture helper. Under the owner's rulings (13 Dec 2026, R1-R5) only KNOWLEDGE-GAP
// (conceptual) marks make a chapter / concept weak, read from the grade's own v2 `marksLostByType`.
// A fixture that means "this answer lost marks to a knowledge gap" says so with this helper; a
// fixture with no type on its loss now names nothing weak (an unrecorded loss is never a weakness).
import { MARKS_LOST_BY_TYPE_VERSION, type MarksLostByType } from "../lib/mistakeDisplay";

/** v2 marks with `marks` in one bucket (default conceptual). */
export function lostAs(marks: number, bucket: keyof MarksLostByType = "conceptual"): MarksLostByType {
  const m: MarksLostByType = { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0 };
  m[bucket] = marks;
  return m;
}

/** An attempt whose whole loss (available − scored) is typed as `bucket` (default conceptual). */
export function typedLoss<A extends { marksScored?: number; marksAvailable?: number }>(
  a: A,
  bucket: keyof MarksLostByType = "conceptual",
): A {
  const lost = Math.max(0, (Number(a.marksAvailable) || 0) - (Number(a.marksScored) || 0));
  if (!(lost > 0)) return a;
  return { ...a, marksLostByType: lostAs(lost, bucket), marksLostByTypeVersion: MARKS_LOST_BY_TYPE_VERSION };
}
