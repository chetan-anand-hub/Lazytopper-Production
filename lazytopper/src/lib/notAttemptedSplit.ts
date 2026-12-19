/**
 * NA-INCOMPLETE-1 — the per-question "not attempted" split and the coaching marks, kept OUT of lib/mistakeDisplay (entry chunk,
 * PERF-3 budget): only lazy result / sheet chunks read them. `paperMarksLost` (lib/mistakeDisplay) applies the SAME rule inline.
 */
import {
  isGradedQuestion,
  isOptionPickQuestion,
  isQuestionNotAttempted,
  marksLostOn,
  coachingLine,
  marksWithUnit,
  questionMarksLost,
  roundMarks,
  type CoachingInput,
  type GradedQuestionLike,
  type PaperMarksLost,
} from "./mistakeDisplay";

/**
 * NA-INCOMPLETE-1 (owner ruling 19 Dec 2026) — the ONE split of a graded question's "not attempted" marks:
 *   - `notAttempted`: the whole question had no answer (left blank, not found on the pages, revealed with "show the answer" —
 *     `isQuestionNotAttempted`). Only these are "Not attempted" anywhere on a scorecard or graded sheet.
 *   - `incomplete`: steps the grader marked not attempted INSIDE a question the student did answer (a part skipped, working
 *     crossed out). Shown as "Left incomplete" — never a mistake type, never a weak area, but lost marks of an ATTEMPTED question.
 * Display classification only: the grader's buckets, marks and step statuses are read exactly as returned. A count-only (v1)
 * grade has no step marks, so its only not-attempted marks are a whole question's. PURE.
 */
export function questionNotAttemptedSplit(q: GradedQuestionLike | null | undefined): { notAttempted: number; incomplete: number } {
  if (!q || !isGradedQuestion(q)) return { notAttempted: 0, incomplete: 0 };
  const m = questionMarksLost(q);
  if (!m) return { notAttempted: isQuestionNotAttempted(q) ? roundMarks(marksLostOn(q)) : 0, incomplete: 0 };
  // An objective (MCQ / 1-mark) question has no parts: any not-attempted mark is the whole question's (reviewer nit, #2187).
  return isQuestionNotAttempted(q) || isOptionPickQuestion(q)
    ? { notAttempted: roundMarks(m.unattempted), incomplete: 0 }
    : { notAttempted: 0, incomplete: roundMarks(m.unattempted) };
}

/**
 * NA-INCOMPLETE-1 — the coaching line ("What to work on next") with the paper's "Left incomplete" marks named: the shared
 * `coachingLine` (lib/mistakeDisplay) plus "N marks left incomplete — not counted as a mistake.", placed right after the
 * not-attempted sentence (else before "reason not recorded", else at the end). Lives here, not in the entry chunk (PERF-3).
 */
export function coachingLineWithIncomplete(input: CoachingInput, pm: PaperMarksLost | null | undefined): string {
  const line = coachingLine(input);
  const inc = input.marks ? roundMarks(pm?.incomplete ?? 0) : 0;
  if (!(inc > 0)) return line;
  const sentence = `${marksWithUnit(inc)} left incomplete — not counted as a mistake.`;
  const na = input.marks && input.marks.unattempted > 0 ? `${marksWithUnit(input.marks.unattempted)} not attempted — not counted as a mistake.` : null;
  if (na && line.includes(na)) return line.replace(na, `${na} ${sentence}`);
  const untyped = input.marks && input.marks.untyped > 0 ? `${marksWithUnit(input.marks.untyped)} lost, reason not recorded.` : null;
  if (untyped && line.includes(untyped)) return line.replace(untyped, `${sentence} ${untyped}`);
  return line ? `${line} ${sentence}` : sentence;
}
