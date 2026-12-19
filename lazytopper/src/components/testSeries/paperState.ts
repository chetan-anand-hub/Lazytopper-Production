/**
 * TS-STATE-COLOUR-1 (owner ruling 19 Dec 2026): every Test Series paper tile and chapter row - Class 10 Maths + Science and Class 12
 * Maths 041/241 + Chemistry - says whether the student has taken it, in colour AND words (never colour alone):
 *   new   - not started: the neutral white tile / row (unchanged);
 *   prog  - in progress: a sitting exists but has no marks yet (answers awaiting marking) - soft amber, "In progress";
 *   done  - graded: soft green fill + green border, with the score ("32/40").
 * The state comes ONLY from the student's own session records (SeriesTestProgress); signed out / not loaded -> "new" for every paper.
 * PURE (no React, no I/O).
 */
import type { SeriesTestProgress } from "../../lib/testSeries/testSeries";

export type PaperState = "new" | "prog" | "done";
type Status = SeriesTestProgress["status"] | undefined;
type Score = SeriesTestProgress["score"] | undefined;

export function paperStateOf(status: Status): PaperState {
  return status === "graded" ? "done" : status === "attempted" ? "prog" : "new";
}

/** The CSS modifier of a state: "" for a paper not started (the tile / row stays exactly as it was). */
export function stateClass(base: "lt-tsc-tile" | "lt-tsc-row", state: PaperState): string {
  return state === "new" ? "" : ` ${base}--${state}`;
}

/** The short word on a tile: the score once graded, "In progress" while awaiting marks, else `fallback` ("New" / "Next" / ""). */
export function tileStatusText(status: Status, score: Score, fallback: string): string {
  if (status === "graded") return score ? `${score.awarded}/${score.total}` : "Done";
  if (status === "attempted") return "In progress";
  return fallback;
}

/** The same state in words for a screen reader. */
export function stateWords(status: Status, score: Score): string {
  if (status === "graded") return score ? `done, ${score.awarded} of ${score.total} marks` : "done";
  if (status === "attempted") return "in progress, awaiting marks";
  return "not started";
}

/** A chapter row's state from its papers: every paper graded -> done; any paper started -> in progress; none -> new. */
export function rowStateOf(statuses: readonly Status[]): PaperState {
  if (statuses.length > 0 && statuses.every((s) => s === "graded")) return "done";
  return statuses.some((s) => s === "graded" || s === "attempted") ? "prog" : "new";
}

export function rowStateWords(state: PaperState): string {
  return state === "done" ? "done" : state === "prog" ? "in progress" : "not started";
}
