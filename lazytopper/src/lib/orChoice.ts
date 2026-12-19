/**
 * TS-OR-CHOICE-1 (owner ruling 19 Dec 2026, 11:42: "Give OR choices") - INTERNAL CHOICE on a paper, as on the CBSE board paper:
 * a question may carry ONE alternative ("Q24 ... OR ..."), same section, same marks. The student answers either. GENERIC (any
 * paper whose questions carry `orAlternative`); today only the Class 12 Test Series papers do. A paper without one is unchanged:
 * every function here returns its input untouched (same reference) when no question carries an alternative.
 *
 * HOW A CHOICE IS GRADED (one rule, every surface that grades a paper's written answers):
 *   1. SENT AS TWO. `withOrAlternatives` sends the alternative as a question of its own (its own id, text, marking scheme) under
 *      a number of its own (`orAltQNumber(n)` = 100 + n; papers have at most 38 questions) with `orOf: n`, so the grader marks
 *      each option against ITS OWN scheme, and the server's per-id text-hash check (testSeriesChecks.cjs) admits it unchanged.
 *   2. MERGED TO ONE. `mergeOrResponse` (lib/orChoiceMerge.ts - kept apart so a print page importing this file stays small) turns the two rows back into ONE row numbered n, before anything else reads the reply
 *      (the page's grade services, and `finalizeRecordPlan` - the builder the server's durable record shares):
 *        - only one option attempted -> that option is graded;
 *        - both attempted            -> the HIGHER score is kept and the row says so (ties: the first option);
 *        - neither attempted         -> ONE row (the first option's, or the one with more evidence: a blank graded 0, then a
 *                                       question not yet graded, then an unreadable answer, then "not found").
 *      The marks are NEVER added: the dropped row leaves the counts and totals. The unattempted option is never "Not attempted ·
 *      0" and never a mistake: it is dropped, so Mistake Intelligence (fed from the merged rows) sees only the graded option.
 *
 * ★ "BOTH ATTEMPTED" FOLLOWS THE CBSE RULE, WHICH IS THE HIGHER SCORE - NOT "THE FIRST ATTEMPTED". Official CBSE Marking Scheme,
 *   Senior Secondary School Examination 2026, Chemistry (043) Q.P. 56/1/1, General Instructions p.2 item 17 (staged copy
 *   043_56_1_1_English.pdf, read with pymupdf): "If a candidate attempts both alternatives/options in a question where only one
 *   option/ alternative is required to be attempted, the Evaluator shall award marks in both the options. The system will take
 *   the higher of two scores and disregard the other response." (server/grading/c12ChemConventions.md and c12Conventions.md cite
 *   the same rule: K26 / A26 p.2 ¶17.) OWNER RULING 19 Dec 2026, verified against the 2026 CBSE Chemistry (043) marking schemes
 *   56/1/1, 56/2/1, 56/3/3, 56/4/2 and 56/5/3: both options attempted -> the HIGHER score counts; a tie -> the first option. The repo's "first N" convention (c12ChemConventions.md K2) is about EXTRA POINTS inside one
 *   answer ("any two" with three written), not about an internal choice. A grade carries no writing order either, so "first
 *   attempted" could not be decided from it. If the owner rules otherwise, change OR_BOTH_ATTEMPTED_RULE (and its test).
 */
import type { WorksheetQuestionGrade } from "../ai/aiClient";
import type { PersistedWorksheetQuestion } from "../services/worksheetSessionStore";

/** The request number of question n's alternative. A paper never has 100 questions. */
export const OR_ALT_QNUMBER_OFFSET = 100;
export const orAltQNumber = (n: number): number => OR_ALT_QNUMBER_OFFSET + n;

/** CBSE 2026 General Instruction 17 (see the header). */
export const OR_BOTH_ATTEMPTED_RULE = "higher-score" as const;

export type Q = PersistedWorksheetQuestion;

/** Does any question carry an internal choice? PURE. */
export function hasOrChoices(questions: ReadonlyArray<Q> | null | undefined): boolean {
  return (questions ?? []).some((q) => !!q && !!q.orAlternative);
}

/** The alternative as a question numbered like its primary (the paper shows ONE number), or null. PURE. */
export function orAlternativeQuestion(q: Q | null | undefined): Q | null {
  const alt = q?.orAlternative;
  return q && alt ? { ...alt, qNumber: q.qNumber } : null;
}

/**
 * The questions a grade request sends: each question, then (right after it) its alternative numbered orAltQNumber(n) with
 * `orOf: n`. Returns the SAME array when no question has an alternative. PURE.
 */
export function withOrAlternatives<T extends Q>(questions: T[]): T[];
export function withOrAlternatives<T extends Q>(questions: ReadonlyArray<T>): ReadonlyArray<T>;
export function withOrAlternatives<T extends Q>(questions: ReadonlyArray<T>): ReadonlyArray<T> {
  if (!hasOrChoices(questions)) return questions;
  return questions.flatMap((q) => (q.orAlternative ? [q, { ...q.orAlternative, qNumber: orAltQNumber(q.qNumber), orOf: q.qNumber } as unknown as T] : [q]));
}

/** The question a graded row is about: the alternative (numbered like its primary) when that option was graded; else `q`. PURE. */
export function orShownQuestion<T extends Q>(q: T | null | undefined, row: Pick<WorksheetQuestionGrade, "orChoice"> | null | undefined): T | null | undefined {
  if (!q || row?.orChoice?.graded !== "alternative" || !q.orAlternative) return q;
  return { ...q, ...q.orAlternative, qNumber: q.qNumber, orAlternative: undefined } as T;
}

/** The option NOT graded (for "see the other option"), numbered like its primary; null when the row is not an OR choice. PURE. */
export function orOtherQuestion<T extends Q>(q: T | null | undefined, row: Pick<WorksheetQuestionGrade, "orChoice"> | null | undefined): Q | null {
  if (!q || !q.orAlternative || !row?.orChoice) return null;
  if (row.orChoice.graded === "alternative") return { ...q, orAlternative: undefined };
  return orAlternativeQuestion(q);
}

/** The scorecard / graded-sheet line of an OR question; null when the row is not one. PURE. */
export function orChoiceLine(row: Pick<WorksheetQuestionGrade, "orChoice"> | null | undefined): string | null {
  const c = row?.orChoice;
  if (!c) return null;
  const which = c.graded === "alternative" ? "the OR option (second choice)" : "the first option";
  return c.bothAttempted
    ? `You answered both options — ${which} scored higher and is the one counted (CBSE rule). Marks are never added.`
    : `Internal choice: you answered ${which}, so that is the one graded.`;
}

/** The short tag beside an OR question's marks on the scorecard; null when the row is not one. PURE. */
export function orChoiceTag(row: Pick<WorksheetQuestionGrade, "orChoice"> | null | undefined): string | null {
  const c = row?.orChoice;
  if (!c) return null;
  if (c.bothAttempted) return "Both OR options answered · higher score kept";
  return c.graded === "alternative" ? "OR option graded" : "First option graded (internal choice)";
}

/**
 * "Show the answer" on a paper with internal choices: the questions to record as revealed on the server - each picked question AND
 * its OR alternative (under orAltQNumber(n), its own text), so neither option is marked on this paper again. The SAME array when no
 * picked question has an alternative. PURE.
 */
export function orRevealQuestions<T extends { qNumber: number; questionText: string | null }>(picked: T[], paperQuestions: ReadonlyArray<Q> | null | undefined): T[] {
  const byNumber = new Map((paperQuestions ?? []).map((q) => [q.qNumber, q]));
  if (!picked.some((p) => byNumber.get(p.qNumber)?.orAlternative)) return picked;
  return picked.flatMap((p) => {
    const alt = byNumber.get(p.qNumber)?.orAlternative;
    return alt ? [p, { ...p, qNumber: orAltQNumber(p.qNumber), questionText: alt.questionText }] : [p];
  });
}

/**
 * The answer "Show the answer" gives for an internal-choice question: the CHOSEN option's (the graded one); when no option was
 * chosen yet (a revealable row was never graded), both - the first option's, then "OR" and the alternative's - so whichever the
 * student meant is there. `modelOf` is lib/revealAnswer.bankModelOf. A question without a choice: modelOf(q). PURE.
 */
export function orRevealModel<M extends { steps: string[]; finalAnswer?: string | null }>(
  q: Q | null | undefined,
  row: Pick<WorksheetQuestionGrade, "orChoice"> | null | undefined,
  modelOf: (q: Q | null | undefined) => M | null,
): M | null {
  if (!q?.orAlternative || row?.orChoice) return modelOf(orShownQuestion(q, row));
  const a = modelOf(q);
  const b = modelOf(orAlternativeQuestion(q));
  if (!a || !b) return a ?? b;
  const line = (m: M) => [...m.steps, ...(m.finalAnswer ? [`Answer: ${m.finalAnswer}`] : [])];
  return { ...a, steps: ["First option:", ...line(a), "OR — the alternative:", ...line(b)], finalAnswer: null };
}
