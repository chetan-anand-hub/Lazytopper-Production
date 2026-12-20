/**
 * REVEAL-ANSWER-1 — the student-facing words (pure constants, no imports), shared by the scorecard, the graded sheets and the
 * pages without pulling the reveal's network code into a sheet chunk. See lib/revealAnswer.ts.
 */
export const REVEAL_ANSWER_ENDPOINT = "/api/reveal-answer";
export const REVEAL_ANSWER_ACTION = "I didn't answer this — show the answer";
export const REVEAL_CONFIRM_COPY = "You won't be able to upload an answer for this question afterwards.";
/** The paper-level choice on a paper whose written answers were never uploaded (coordinator ruling, 10 Dec 2026). */
export const REVEAL_ALL_ACTION = "I didn't answer the written part — show all answers";
/** The same confirm, for several questions at once (they are listed before it). */
export const REVEAL_CONFIRM_ALL_COPY = "You won't be able to upload an answer for these questions afterwards.";
/** The note on a written question of a Chapter Test / Full Mock submitted with no sheet uploaded (chapterTestGradeService
 *  pendingSubjectiveRows) — and on every question of a Worksheet nothing was uploaded for. */
export const AWAITING_UPLOAD_NOTE = "Written answer not uploaded yet.";
export const REVEAL_CONFIRM_YES = "Show the answer";
export const REVEAL_CONFIRM_NO = "Cancel";
/** The teacher note on a revealed row — the SAME words the server writes (server/services/revealedAnswers.cjs REVEALED_NOTE). */
export const REVEALED_NOTE = "Not attempted · 0 — you chose to see the answer, so this question is not marked.";
/** The line under a revealed question on the graded sheet. */
export const REVEALED_SHEET_LINE = "You chose to see the answer — not attempted, not counted as a mistake.";
export const REVEAL_FAILED_COPY = "We couldn't save that — nothing has changed. Please try again.";
export const REVEAL_SIGNED_OUT_COPY = "Please sign in again to see the answer.";

/** A row the student gave up with "show the answer". */
export function isRevealedRow(row: { revealedAnswer?: unknown } | null | undefined): boolean {
  return !!row && row.revealedAnswer === true;
}

/** What the scorecard shows of a revealed question's answer. */
export interface RevealedModel {
  /** Bank model-answer steps, or the Answer Checker's stored worked solution as lines. */
  steps: string[];
  finalAnswer?: string | null;
  /** An objective question's options with the correct one marked. */
  options?: Array<{ letter: string; text: string; correct: boolean }> | null;
  /** True when the solution is LazyTopper's own (Answer Checker), not a bank answer. */
  generated?: boolean;
  /** SOLUTION-DIAGRAMS-1 — the bank row id the answer came from, so the reveal shows that row's reference diagram. Absent on
   *  older saved reveals and on the Answer Checker's own solutions (no figure is then shown, never a guessed one). */
  questionId?: string;
}

/** A question whose page was never uploaded at all (the "⏳ Awaiting sheet" state). */
export function isAwaitingUploadRow(row: { couldNotRead?: unknown; note?: unknown } | null | undefined): boolean {
  return !!row && row.couldNotRead === true && row.note === AWAITING_UPLOAD_NOTE;
}
