// src/services/paperGradeResponse.ts
//
// DURABLE-RESULTS-1 (owner request 10 Dec 2026) — the PURE unified-response builders of the bank-paper surfaces
// (Worksheet / Chapter Test / Full Mock), moved here byte-for-byte from chapterTestGradeService.ts and
// fullMockGradeService.ts (both re-export them, so no caller changes), plus the three "final response" compositions the
// grade services apply to a finished grade.
//
// WHY. The grading server now writes a finished paper's durable record itself, so a result reaches the student's
// account even when the tab was closed mid-grade. It must assemble the response with THE SAME CODE the page uses —
// the services call these exact functions, and so does durableRecordPlan.ts, which the server loads. Keep this file
// PURE (no Firebase, no window, no fetch): the server transpiles and runs it in plain Node.

import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { stampFromPaper } from "../components/results/sectionTypeLens";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "./worksheetSessionStore";
import { isGradedQuestion, objectiveMarksLost, withEffectiveCounts } from "../lib/mistakeDisplay";
import { notFoundAsNotAttempted, withNotFoundAsNotAttempted } from "../lib/notFoundNotAttempted";
import { withRevealedModels } from "../lib/revealAnswer";
import { AWAITING_UPLOAD_NOTE } from "../lib/revealAnswerCopy";
import type { ObjectiveScore } from "./chapterTestGradeService";

/** MCQ objective results → graded rows for the unified response. MCQs carry NO
 *  mistakeType (right/wrong isn't a WHY — spec §5), so mistakeSummary is all-zero. */
function objectiveGradeRows(objective: ObjectiveScore): WorksheetQuestionGrade[] {
  return objective.results.map((r) => ({
    // PR-2 (B7) — the pick's loss in marks: unanswered = NOT ATTEMPTED (never a mistake); a
    // wrong pick = lost, reason not recorded (an MCQ tells right/wrong, not why). Sums to the loss.
    marksLostByType: objectiveMarksLost({
      totalMarks: r.total,
      marksAwarded: r.awarded,
      attempted: r.selected != null && r.selected !== "",
    }),
    qNumber: r.qNumber,
    couldNotRead: false,
    ok: true,
    totalMarks: r.total,
    marksAwarded: r.awarded,
    percentage: r.total > 0 ? Math.round((r.awarded / r.total) * 100) : 0,
    annotatedSteps: [],
    mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    teacherNote: "",
    // TUTOR-FIX-1 - the wrong tap, stored like Quick Practice does (`pickedOption`), so the scorecard
    // hop can tell the tutor WHICH option the student chose on a paper MCQ. Context only: it never
    // changes a mark (the row's marks above are final), and only a lost, answered question carries it.
    ...(r.selected != null && String(r.selected).trim() !== "" && r.awarded < r.total
      ? { pickedOption: String(r.selected).trim().slice(0, 400) }
      : {}),
  }));
}

/** Not-yet-uploaded subjective questions → pending (couldNotRead) rows, so a
 *  submitted-but-not-uploaded test reads honestly as "objective graded, written
 *  pending" — never a fabricated 0 for the written work. */
function pendingSubjectiveRows(
  subjectiveQuestions: PersistedWorksheetQuestion[],
): WorksheetQuestionGrade[] {
  return subjectiveQuestions.map((q) => ({
    qNumber: q.qNumber,
    couldNotRead: true,
    totalMarks: Number(q.marks) || 0,
    note: AWAITING_UPLOAD_NOTE,
  }));
}

/**
 * Build the UNIFIED chapter-test response: objective (always graded on submit) +
 * subjective (graded after upload, else pending). Honest, SEPARATE totals — the
 * graded subtotal excludes pending questions so unreadable / not-yet-uploaded pages
 * never deflate a mark shown as complete. Pure.
 */
export function buildChapterTestResponse(args: {
  paper: PersistedWorksheet;
  objective: ObjectiveScore;
  subjectiveQuestions: PersistedWorksheetQuestion[];
  subjectiveResponse: WorksheetGradeResponse | null;
}): WorksheetGradeResponse {
  const { paper, objective, subjectiveQuestions, subjectiveResponse } = args;
  const rows: WorksheetQuestionGrade[] = [
    ...objectiveGradeRows(objective),
    // LIVE-FIX-1 #5 (owner ruling 23 Nov 2026, 23:05 IST): a written answer NOT FOUND on the uploaded pages is "Not attempted · 0"
    // (lib/notFoundNotAttempted) - graded, in the paper's total - when the sheet was read; unreadable / mismatched stay pending.
    ...(subjectiveResponse ? notFoundAsNotAttempted(subjectiveResponse.results) : pendingSubjectiveRows(subjectiveQuestions)),
  ];
  // PR-2 — graded totals over GRADED questions only (an unreadable or mismatched answer is
  // neither a 0 nor part of the total; it is pending, and the paper total still counts it).
  const legible = rows.filter((r) => isGradedQuestion(r));
  const gradedMarksAwarded = legible.reduce((s, r) => s + (Number(r.marksAwarded) || 0), 0);
  const gradedMarksTotal = legible.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0);
  const built: WorksheetGradeResponse = {
    ok: true,
    worksheetId: paper.worksheetId,
    results: rows,
    totalQuestions: rows.length,
    gradedCount: legible.length,
    pendingCount: rows.length - legible.length,
    gradedMarksAwarded,
    gradedMarksTotal,
    worksheetTotalMarks: Number(paper.totalMarks) || gradedMarksTotal,
    summary: subjectiveResponse?.summary,
  };
  // SCORECARD-SECTION-TYPE-1 - stamp each row with its bank section and question type (display only), so
  // the live card, the device cache and the stored payload all carry the SAME lens data. A Chapter Test
  // slot is a marks band, so there is no blueprint fallback: only the bank row's own section counts.
  // REVEAL-ANSWER-1: a revealed question the server returned on this grade gets its bank answer back from the paper.
  return withRevealedModels(stampFromPaper(built, paper.questions, { blueprintFallback: false }), paper.questions);
}

/**
 * Build the UNIFIED full-mock response: objective (graded at submit) + subjective
 * (graded after upload, else honest pending). Delegates to the exported, pure
 * `buildChapterTestResponse` — the shape is surface-agnostic (paper + objective +
 * subjective rows) and forking it would create a second source of truth.
 */
export function buildFullMockResponse(args: {
  paper: PersistedWorksheet;
  objective: ObjectiveScore;
  subjectiveQuestions: PersistedWorksheetQuestion[];
  subjectiveResponse: WorksheetGradeResponse | null;
}): WorksheetGradeResponse {
  // SCORECARD-SECTION-TYPE-1 - the CT builder stamps each row from the paper's bank fields; a Full Mock
  // paper drawn before those fields existed falls back to its blueprint slot (exact for a mock).
  return stampFromPaper(buildChapterTestResponse(args), args.paper.questions, { blueprintFallback: true });
}

/** The worksheet's finished grade as every reader sees it (worksheetGradeService.gradeWorksheetAndRecord): one set of counts,
 *  each row stamped with its bank section and type, a revealed row given its bank answer back. */
export function worksheetFinalResponse(worksheet: PersistedWorksheet, raw: WorksheetGradeResponse): WorksheetGradeResponse {
  // MISSING-PAGE-1 (owner ruling 10 Dec 2026, every surface): an answer not found on the pages is "Not attempted · 0" — the page and
  // the server's durable record both build the worksheet through THIS function, so the two agree.
  return withRevealedModels(stampFromPaper(withEffectiveCounts(withNotFoundAsNotAttempted(raw)), worksheet.questions, { blueprintFallback: true }), worksheet.questions);
}

/** A Chapter Test's finished grade (chapterTestGradeService.gradeChapterTestUpload): objective + subjective, one set of counts. */
export function chapterTestFinalResponse(args: {
  paper: PersistedWorksheet;
  objective: ObjectiveScore;
  subjectiveQuestions: PersistedWorksheetQuestion[];
  subjectiveResponse: WorksheetGradeResponse;
}): WorksheetGradeResponse {
  return withEffectiveCounts(buildChapterTestResponse(args));
}

/** A Full Mock's finished grade (fullMockGradeService.gradeFullMockUpload): objective + subjective, one set of counts. */
export function fullMockFinalResponse(args: {
  paper: PersistedWorksheet;
  objective: ObjectiveScore;
  subjectiveQuestions: PersistedWorksheetQuestion[];
  subjectiveResponse: WorksheetGradeResponse;
}): WorksheetGradeResponse {
  return withEffectiveCounts(buildFullMockResponse(args));
}
