// src/lib/storedNotFoundDisplay.ts
//
// STORED-NOT-FOUND-1 (live finding after #2010, coordinator 10 Dec 2026). A paper graded BEFORE the "not found = Not attempted · 0 on
// every surface" ruling (MISSING-PAGE-1) was saved with its not-found written answers still "not marked yet": the owner's FM-M-07
// reopened as "50 marks not marked yet (13 questions) — add the missing page to complete". The same rule the grade path applies now
// (lib/notFoundNotAttempted.ts) is applied when a STORED result is READ FOR DISPLAY: scorecard, PDF, result card, notice.
//
//   • DISPLAY ONLY. Nothing here writes; the stored documents are not rewritten. Mistake Intelligence never reads this (the MI intake
//     reads the stored payload's own `miIntake` rows, and `record*Question` refuses a "Not attempted · 0" row anyway).
//   • THE SAME GUARD as the grade path, on the WRITTEN rows only: a sheet on which NOTHING written could be graded converts nothing
//     (a Chapter Test / Full Mock payload also holds its Section A picks, which are never "real written work").
//   • ONLY "not found on the pages" moves. Unreadable / another question's answer / awaiting the sheet stay as they were.
// PURE.

import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { isGradedQuestion, isNotFoundOnPages, isQuestionNotAttempted } from "./mistakeDisplay";
import { asNotFoundNotAttempted } from "./notFoundNotAttempted";
import { typeKeyOf } from "../components/results/sectionTypeLens";

const half = (n: number) => Math.round(n * 2) / 2;

/** A written row: not a Section A pick, not an objective (MCQ / assertion-reason) question. */
function isWrittenRow(r: WorksheetQuestionGrade): boolean {
  const row = r as WorksheetQuestionGrade & { section?: unknown; objective?: unknown; format?: unknown };
  if (row.objective === true || row.section === "A") return false;
  const t = typeKeyOf(row.format);
  return t !== "mcq" && t !== "ar" && t !== "objective";
}

/**
 * The stored response as the result shows it today: every not-found WRITTEN row "Not attempted · 0", counts and graded marks
 * recomputed (the paper's own full marks kept). The SAME object when nothing converts (nothing not found, or no written work at all
 * was graded on the sheet). PURE.
 */
export function storedResponseForDisplay<R extends WorksheetGradeResponse>(response: R): R;
export function storedResponseForDisplay<R extends WorksheetGradeResponse>(response: R | null | undefined): R | null | undefined;
export function storedResponseForDisplay<R extends WorksheetGradeResponse>(response: R | null | undefined): R | null | undefined {
  if (!response || !Array.isArray(response.results) || !response.results.some((r) => isNotFoundOnPages(r))) return response;
  const written = response.results.filter((r) => r.revealedAnswer !== true && isWrittenRow(r));
  if (!written.some((r) => isGradedQuestion(r) && !isQuestionNotAttempted(r))) return response;
  const results = response.results.map((r) => (isWrittenRow(r) ? asNotFoundNotAttempted(r) : r));
  const done = results.filter((r) => isGradedQuestion(r));
  return {
    ...response,
    results,
    gradedCount: done.length,
    pendingCount: results.length - done.length,
    gradedMarksAwarded: half(done.reduce((t, r) => t + (Number(r.marksAwarded) || 0), 0)),
    gradedMarksTotal: half(done.reduce((t, r) => t + (Number(r.totalMarks) || 0), 0)),
  };
}

/** The fields of a stored record the display reads, as a converted response would have saved them. */
interface RecordLike {
  status: string;
  marksAwarded: number;
  marksTotal: number;
}

/**
 * A stored "partial" record whose stored response converts: shown with the status and graded marks the converted response gives
 * (all marked → "graded"; the not-found answers are in the total at 0). Anything else is returned unchanged. PURE.
 */
export function storedRecordForDisplay<T extends RecordLike>(record: T, storedResponse: WorksheetGradeResponse | null | undefined): T {
  if (!record || record.status !== "partial" || !storedResponse) return record;
  const shown = storedResponseForDisplay(storedResponse);
  if (shown === storedResponse) return record;
  return {
    ...record,
    status: (shown.pendingCount ?? 0) > 0 ? "partial" : "graded",
    marksAwarded: Number(shown.gradedMarksAwarded) || 0,
    marksTotal: Number(shown.gradedMarksTotal) || 0,
  };
}
