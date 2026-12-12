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
import { gradeStateOf, isGradedQuestion, isNotFoundOnPages, notGradedReasonOf, withEffectiveCounts } from "./mistakeDisplay";
import { isNotFoundNotAttempted } from "./notFoundNotAttempted";
import { AWAITING_UPLOAD_NOTE } from "./revealAnswerCopy";

/** OWNER UX RULING (10 Dec 2026, DURABLE-CI-1): a student who simply didn't know the answer must see that NOTHING is owed. The box:
 *     "Q26–Q38 · No answer found on your pages — counted as Not attempted · 0."
 *     "Didn't answer these? Nothing to do — the model answers are in your graded sheet."
 *     "Missed a page? [Upload the missing page] — only these questions will be checked."
 *     "Q31 · Page too blurry to read — [upload a clearer photo]"   (still not graded) */
export const MISSING_PAGE_ACTION = "Upload the missing page";
export const CLEARER_PHOTO_ACTION = "upload a clearer photo";
/** GRADE-INTERRUPT-1: the button beside the interrupted line (the upload dialog is the same one-page dialog). */
export const INTERRUPTED_UPLOAD_ACTION = "Upload these pages";
/** GRADE-INTERRUPT-1: the dialog for interrupted rows takes SEVERAL pages (a paper is many), sent as one request. */
export const INTERRUPTED_DIALOG_TITLE = "Upload your pages again";
export const INTERRUPTED_DIALOG_SUB =
  "Add a photo of each page that has these answers, in order. Only these questions are marked; everything already marked stays.";
export const INTERRUPTED_DIALOG_SEND = "Mark these pages";
/** The server takes no check for a re-mark of ONLY the questions an interruption left (testSeriesChecks, GRADE-INTERRUPT-1); said only then. */
export const INTERRUPTED_FREE_LINE = "This does not use one of this paper's checks.";
/** The one-page upload dialog's title (it takes the missing page or the clearer photo). */
export const MISSING_PAGE_DIALOG_TITLE = "Upload the missing / clearer page";
export const NOT_FOUND_NOTHING_OWED = "Didn't answer these? Nothing to do — the model answers are in your graded sheet.";
export const MISSED_PAGE_LEAD = "Missed a page?";
export const MISSED_PAGE_TAIL = "— only these questions will be checked.";
/** The secondary actions (mark on the photo, show the answer), after the upload line. */
export const MISSING_PAGE_MORE_OPTIONS = "More options";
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

/** "Q26–Q38" for a run of 3+ consecutive numbers; "Q14, Q22" otherwise (mixed: "Q3, Q26–Q38"). PURE. */
export function qRange(qs: ReadonlyArray<number>): string {
  const ns = [...new Set(qs)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < ns.length; ) {
    let j = i;
    while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j += 1;
    if (j - i >= 2) out.push(`Q${ns[i]}\u2013Q${ns[j]}`);
    else for (let k = i; k <= j; k += 1) out.push(`Q${ns[k]}`);
    i = j + 1;
  }
  return out.join(", ");
}
/** "Q26–Q38 · No answer found on your pages — counted as Not attempted · 0." (not counted: "… — not marked yet.") */
export function notFoundBoxLine(qs: ReadonlyArray<number>, counted = true): string {
  return `${qRange(qs)} · No answer found on your pages — ${counted ? "counted as Not attempted · 0." : "not marked yet."}`;
}
/** "Q31 · Page too blurry to read" */
export function unreadableBoxLine(qs: ReadonlyArray<number>): string {
  return `${qRange(qs)} · Page too blurry to read`;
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

/** GRADE-INTERRUPT-1: a row the server never reached because the check was interrupted (a restart): not marked yet, and NOT the
 *  student's doing. Re-uploadable through this same machinery — free (the server never counts a re-mark of these as a check). */
export function isInterruptedPaperRow(r: WorksheetQuestionGrade | null | undefined): boolean {
  if (!r || r.revealedAnswer === true || awaitingUpload(r)) return false;
  return notGradedReasonOf(r) === "interrupted";
}

/** "Q14, Q22 · Not marked yet — the check was interrupted. Upload these pages again to mark them (free)." */
export function interruptedBoxLine(qs: ReadonlyArray<number>): string {
  return `${qRange(qs)} · Not marked yet — the check was interrupted. Upload these pages again to mark them (free).`;
}

export interface MissingPageSummary {
  /** Question numbers, paper order. */
  notFound: number[];
  unreadable: number[];
  /** GRADE-INTERRUPT-1: questions an interrupted check never marked (their indexes are in `indexes` too). */
  interrupted: number[];
  /** The indexes (in `results`) of every listed row — what a missing-page grade sends. */
  indexes: number[];
  /** Every not-found answer is counted "Not attempted · 0" (nothing is owed for it). */
  notFoundCounted: boolean;
}

/** What the box lists for `response` (a response, or its rows), or null when nothing is missing or unreadable. PURE. */
export function missingPageSummary(
  response: WorksheetGradeResponse | ReadonlyArray<WorksheetQuestionGrade> | null | undefined,
  /** GRADE-INTERRUPT-1: `includeInterrupted` makes the questions an interrupted check never marked part of the summary (their
   *  indexes in `indexes`, so the one-page upload sends them). OFF by default: a surface that has not been taught to show the
   *  interrupted line (Quick Practice, Answer Checker) sees exactly what it saw before. The paper surfaces use `paperMissingSummary`. */
  opts: { includeInterrupted?: boolean } = {},
): MissingPageSummary | null {
  const rows: ReadonlyArray<WorksheetQuestionGrade> = Array.isArray(response)
    ? response
    : response && Array.isArray((response as WorksheetGradeResponse).results)
      ? (response as WorksheetGradeResponse).results
      : [];
  const notFound: number[] = [];
  const unreadable: number[] = [];
  const interrupted: number[] = [];
  const indexes: number[] = [];
  let notFoundCounted = true;
  rows.forEach((r, i) => {
    if (isMissingRow(r)) {
      if (!isNotFoundNotAttempted(r)) notFoundCounted = false;
      notFound.push(r.qNumber);
      indexes.push(i);
    } else if (isUnreadableRow(r)) {
      unreadable.push(r.qNumber);
      indexes.push(i);
    } else if (isInterruptedPaperRow(r)) {
      interrupted.push(r.qNumber);
      if (opts.includeInterrupted) indexes.push(i);
    }
  });
  if (indexes.length === 0) return null;
  const byN = (a: number, b: number) => a - b;
  return { notFound: [...new Set(notFound)].sort(byN), unreadable: [...new Set(unreadable)].sort(byN), interrupted: [...new Set(interrupted)].sort(byN), indexes, notFoundCounted };
}

/** The summary a PAPER surface (Worksheet, Chapter Test, Full Mock) uses: missing, unreadable AND interrupted questions, all
 *  re-uploadable through the one missing-page upload. PURE. */
export function paperMissingSummary(
  response: WorksheetGradeResponse | ReadonlyArray<WorksheetQuestionGrade> | null | undefined,
): MissingPageSummary | null {
  return missingPageSummary(response, { includeInterrupted: true });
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
  const interrupted = rows.filter((r) => isInterruptedPaperRow(r)).map((r) => r.qNumber);
  const out: string[] = [];
  if (counted.length) out.push(`${qList(counted)} · Not attempted · 0 — no answer found on your pages`);
  if (notMarked.length) out.push(`${qList(notMarked)} · Not graded — no answer found on your pages`);
  if (unread.length) out.push(`${qList(unread)} · Not graded — page could not be read`);
  if (interrupted.length) out.push(`${qList(interrupted)} · Not marked yet — the check was interrupted`);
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

/** GRADE-INTERRUPT-1: is a re-mark of everything `summary` lists ONLY interrupted questions - the one case the server takes no check
 *  for? (A list that also has a not-found or unreadable question is an ordinary check.) PURE. */
export function remarkIsOnlyInterrupted(summary: MissingPageSummary | null | undefined): boolean {
  return !!summary && summary.interrupted.length > 0 && summary.notFound.length === 0 && summary.unreadable.length === 0;
}
