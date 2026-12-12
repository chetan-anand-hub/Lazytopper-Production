// src/components/grading/soFarMarks.ts
//
// GRADING-SO-FAR-1 — the running "So far" line under a background grade (owner ruling,
// 12 Dec 2026 17:53 IST). It amends GRADING-JOBS-1 J2's "no totals until done" (J2 client
// contract v1.0 §4) for this one line only: while the paper is still being graded, the rows panel
// may show the sum of the marks of the answers that are FULLY marked.
//
// What counts: a row with `final: true` AND graded (`isGradedQuestion`). Never counted: a
// provisional (`final: false`, "still checking") row, an interrupted row, a not-graded row (could
// not read, withheld, timeout, error, answer mismatch, unread option). Half marks stay half marks.
// It is NOT a whole-paper total and carries no percentage: that stays on the final scorecard.
//
// The rows are only what the background job returned. On Full Mock and Chapter Test the
// objective (MCQ) section is scored on the device by `scoreObjectiveSection` and is NOT sent to
// the job (only subjective questions are), so it is not in these rows and not in this sum.

import type { GradingJobRow } from "../../ai/gradingJobs";
import { isInterruptedRow } from "../../ai/gradingJobs";
import { isGradedQuestion } from "../../lib/mistakeDisplay";

export interface SoFarMarks {
  /** Marks awarded across the counted answers. */
  awarded: number;
  /** The marks those counted answers carry (their own maximum, not the paper's). */
  outOf: number;
  /** How many answers were counted. 0 → the line is hidden. */
  answers: number;
}

/** Shown as the rest of the app shows marks: halves kept (12.5), whole numbers plain (23). */
export const fmtMarks = (n: number): string => String(Math.round(n * 2) / 2);

export function soFarMarks(rows: readonly GradingJobRow[] | null | undefined): SoFarMarks {
  let awarded = 0;
  let outOf = 0;
  let answers = 0;
  for (const row of rows ?? []) {
    if (!row || row.final !== true) continue;
    if (isInterruptedRow(row)) continue;
    if (!isGradedQuestion(row)) continue;
    awarded += Number(row.marksAwarded) || 0;
    outOf += Number(row.totalMarks) || 0;
    answers += 1;
  }
  return { awarded, outOf, answers };
}

/**
 * "out-of" (shipped): "So far: 23 / 30 marks from 9 answers marked".
 * "plain":            "So far: 23 marks from 9 answers marked".
 * Null when no answer is fully marked yet (the line is hidden).
 */
export type SoFarStyle = "out-of" | "plain";

export function soFarLine(s: SoFarMarks, style: SoFarStyle = "out-of"): string | null {
  if (s.answers <= 0) return null;
  const answersText = s.answers === 1 ? "1 answer marked" : `${s.answers} answers marked`;
  if (style === "plain") {
    return `So far: ${fmtMarks(s.awarded)} ${s.awarded === 1 ? "mark" : "marks"} from ${answersText}`;
  }
  return `So far: ${fmtMarks(s.awarded)} / ${fmtMarks(s.outOf)} ${s.outOf === 1 ? "mark" : "marks"} from ${answersText}`;
}
