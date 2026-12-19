/**
 * NA-INCOMPLETE-1 (owner ruling 19 Dec 2026) — the exact copy of the "Left incomplete" line: marks lost on not-attempted /
 * crossed-out STEPS of questions the student DID answer (lib/mistakeDisplay `questionNotAttemptedSplit`). Kept out of
 * lib/mistakeDisplay (entry chunk, PERF-3 budget): only the lazy scorecard, graded-sheet and share chunks read it. PURE.
 */
import { marksWithUnit } from "./mistakeDisplay";

export const LEFT_INCOMPLETE_LABEL = "Left incomplete";
export const LEFT_INCOMPLETE_HINT = "Parts of answered questions you skipped or crossed out — not counted as a mistake.";

/** "Left incomplete · 6.5 marks" */
export function leftIncompleteLine(marks: number): string {
  return `${LEFT_INCOMPLETE_LABEL} · ${marksWithUnit(marks)}`;
}
