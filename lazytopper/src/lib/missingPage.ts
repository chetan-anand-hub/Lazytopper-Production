/**
 * MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — "Upload the missing / clearer page", on EVERY grading surface's scorecard
 * (Worksheet, Chapter Test, Full Mock, Quick Practice graded set, Answer Checker whole paper and single question, Important
 * Questions), right after grading AND when the paper is reopened from My results.
 *
 * REPLACES the LIVE-FIX-1 #5 copy ("Q23, Q34, Q38: Not attempted · 0 — not found on the pages you uploaded. If you answered these,
 * upload all your pages again, including the missing one." + "Upload all pages again"). The box lists:
 *     "Q14, Q22 · No answer found on your pages"
 *     "Q31 · Page too blurry to read"
 * with ONE button, "Upload the missing / clearer page". The student uploads ONLY that page/photo; ONLY the listed questions are
 * graded; every mark already given stays; the new marks MERGE into the same paper (`mergeMissingPageReply`).
 *
 * NEVER UPLOADED: a not-found question stays exactly what the paper already says ("Not attempted · 0" where the check was counted —
 * never a mistake, never MI / weak), an unreadable one stays "not graded" (never a guessed mark). Nothing here changes a grade.
 *
 * The PRINTED sheet carries no instruction or button (a sheet can't upload): `missingPageSheetLines`.
 *
 * PURE: no React, no Firebase.
 */
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { gradeStateOf, isGradedQuestion, isNotFoundOnPages, withEffectiveCounts } from "./mistakeDisplay";
import { isNotFoundNotAttempted } from "./notFoundNotAttempted";
import { AWAITING_UPLOAD_NOTE } from "./revealAnswerCopy";

export const MISSING_PAGE_ACTION = "Upload the missing / clearer page";
/** The single-question surfaces (Answer Checker one question, Important Questions). */
export const SINGLE_REUPLOAD_LINE = "We couldn't find / read your answer — upload it again";
export const SINGLE_REUPLOAD_ACTION = "Upload it again";
/** The dialog's own lines. */
export const MISSING_PAGE_DIALOG_SUB =
  "Upload only the page (or a photo) with these answers. Only these questions are marked; everything already marked stays.";
export const MISSING_PAGE_STILL_COPY =
  "We still couldn't find or read these answers on that page. Try a clearer photo of the page with them.";
/** #2010 review N1: a different page was sent while an earlier one was still being marked — the earlier one was finished first. */
export const MISSING_PAGE_EARLIER_COPY =
  "Your earlier page was still being marked, so we finished that one first — nothing was marked twice. Send this page again for anything still missing.";
export const MISSING_PAGE_FAILED_COPY = "Marking didn't go through — please try again.";

const qList = (qs: ReadonlyArray<number>) => qs.map((n) => `Q${n}`).join(", ");

/** "Q14, Q22 · No answer found on your pages" */
export function notFoundBoxLine(qs: ReadonlyArray<number>): string {
  return `${qList(qs)} · No answer found on your pages`;
}
/** "Q31 · Page too blurry to read" */
export function unreadableBoxLine(qs: ReadonlyArray<number>): string {
  return `${qList(qs)} · Page too blurry to read`;
}

/** A row the student never uploaded an answer for yet (a Chapter Test / Full Mock awaiting its sheet): not "unreadable". */
function awaitingUpload(r: WorksheetQuestionGrade): boolean {
  return (r as { note?: unknown }).note === AWAITING_UPLOAD_NOTE;
}

/** A row whose answer was NOT FOUND on the pages: counted "Not attempted · 0", or still not marked (check not counted). */
export function isMissingRow(r: WorksheetQuestionGrade | null | undefined): boolean {
  if (!r || r.revealedAnswer === true) return false;
  return isNotFoundNotAttempted(r) || isNotFoundOnPages(r);
}

/** A row whose page (or option) could not be READ — not graded, never a guessed mark. */
export function isUnreadableRow(r: WorksheetQuestionGrade | null | undefined): boolean {
  if (!r || r.revealedAnswer === true || isMissingRow(r) || awaitingUpload(r)) return false;
  const s = gradeStateOf(r);
  return s === "could-not-read" || s === "unread-option";
}

export interface MissingPageSummary {
  /** Question numbers, paper order. */
  notFound: number[];
  unreadable: number[];
  /** The indexes (in `results`) of every listed row — what a missing-page grade sends. */
  indexes: number[];
}

/** What the box lists for `response` (a response, or its rows), or null when nothing is missing or unreadable. PURE. */
export function missingPageSummary(
  response: WorksheetGradeResponse | ReadonlyArray<WorksheetQuestionGrade> | null | undefined,
): MissingPageSummary | null {
  const rows: ReadonlyArray<WorksheetQuestionGrade> = Array.isArray(response)
    ? response
    : response && Array.isArray((response as WorksheetGradeResponse).results)
      ? (response as WorksheetGradeResponse).results
      : [];
  const notFound: number[] = [];
  const unreadable: number[] = [];
  const indexes: number[] = [];
  rows.forEach((r, i) => {
    if (isMissingRow(r)) {
      notFound.push(r.qNumber);
      indexes.push(i);
    } else if (isUnreadableRow(r)) {
      unreadable.push(r.qNumber);
      indexes.push(i);
    }
  });
  if (indexes.length === 0) return null;
  const byN = (a: number, b: number) => a - b;
  return { notFound: [...new Set(notFound)].sort(byN), unreadable: [...new Set(unreadable)].sort(byN), indexes };
}

/**
 * The graded-sheet (PDF) summary lines — NO instruction, NO button:
 *   "Q23, Q34, Q38 · Not attempted · 0 — no answer found on your pages"
 *   "Q31 · Not graded — page could not be read"
 * A not-found question the check did NOT count (still not marked) reads "Not graded — no answer found on your pages". PURE.
 */
export function missingPageSheetLines(response: WorksheetGradeResponse | null | undefined): string[] {
  const rows = response && Array.isArray(response.results) ? response.results : [];
  const counted = rows.filter((r) => r.revealedAnswer !== true && isNotFoundNotAttempted(r)).map((r) => r.qNumber);
  const notMarked = rows.filter((r) => r.revealedAnswer !== true && !isNotFoundNotAttempted(r) && isNotFoundOnPages(r)).map((r) => r.qNumber);
  const unread = rows.filter((r) => isUnreadableRow(r)).map((r) => r.qNumber);
  const out: string[] = [];
  if (counted.length) out.push(`${qList(counted)} · Not attempted · 0 — no answer found on your pages`);
  if (notMarked.length) out.push(`${qList(notMarked)} · Not graded — no answer found on your pages`);
  if (unread.length) out.push(`${qList(unread)} · Not graded — page could not be read`);
  return out;
}

/** Fields of the old row that describe the QUESTION, kept when the new grade does not carry its own (markOnPhoto.ts). */
const QUESTION_FIELDS = ["topicSlug", "topicLabel", "topicSubject", "section", "sectionBasis", "format"] as const;
const half = (n: number) => Math.round(n * 2) / 2;

/** A reply row that may replace a listed row: a real grade (never another "not found" / "couldn't read"). */
function adoptable(r: WorksheetQuestionGrade | undefined): r is WorksheetQuestionGrade {
  return !!r && isGradedQuestion(r) && !isNotFoundOnPages(r);
}

/**
 * The paper with the missing-page grade merged in: ONLY rows at `indexes` may change, each ONLY when the reply graded it (matched
 * by question number — the reply holds just the listed questions); every other row stays exactly as it was. Totals recomputed from
 * the rows; the paper's own full marks kept. `changed` names the rows that took a new grade (the ones fed to MI and charged).
 * Returns the SAME response and `changed: []` when nothing was graded. PURE.
 */
export function mergeMissingPageReply(
  response: WorksheetGradeResponse,
  indexes: ReadonlyArray<number>,
  reply: WorksheetGradeResponse | null | undefined,
): { response: WorksheetGradeResponse; changed: number[] } {
  if (!reply || reply.ok === false || !Array.isArray(reply.results) || reply.results.length === 0) return { response, changed: [] };
  const replyRows = withEffectiveCounts(reply).results;
  const used = new Set<number>();
  const changed: number[] = [];
  const results = response.results.map((old, i) => {
    if (!indexes.includes(i)) return old;
    const k = replyRows.findIndex((r, j) => !used.has(j) && r.qNumber === old.qNumber);
    if (k < 0) return old;
    used.add(k);
    const fresh = replyRows[k];
    if (!adoptable(fresh)) return old;
    const next = { ...fresh, qNumber: old.qNumber } as WorksheetQuestionGrade;
    const rec = next as unknown as Record<string, unknown>;
    const was = old as unknown as Record<string, unknown>;
    for (const f of QUESTION_FIELDS) {
      if ((rec[f] === undefined || rec[f] === null || rec[f] === "") && was[f] !== undefined) rec[f] = was[f];
    }
    changed.push(i);
    return next;
  });
  if (changed.length === 0) return { response, changed };
  const done = results.filter((r) => isGradedQuestion(r));
  const merged: WorksheetGradeResponse = {
    ...response,
    // The first reading's paper summary can say these answers were missing; they are now marked (never a contradicting summary).
    summary: "",
    results,
    totalQuestions: results.length,
    gradedCount: done.length,
    pendingCount: results.length - done.length,
    gradedMarksAwarded: half(done.reduce((s, r) => s + (Number(r.marksAwarded) || 0), 0)),
    gradedMarksTotal: half(done.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0)),
    worksheetTotalMarks: Number(response.worksheetTotalMarks) || half(results.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0)),
  };
  return { response: withEffectiveCounts(merged), changed };
}
