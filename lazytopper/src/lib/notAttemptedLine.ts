/**
 * NOT-ATTEMPTED-LINE-1 (owner ruling 10 Dec 2026, in lane DURABLE-RESULTS-1) — the honest line that names WHERE the marks a
 * student did not attempt sit, e.g. "Not attempted: Trigonometry (12 marks), Statistics (8)".
 *
 *   · Not attempted = a question left blank, not found on the uploaded pages, or revealed with "show the answer" (the
 *     not-attempted state of lib/mistakeDisplay — `marksLostOn - marksLostToWork` on a GRADED question). A question still
 *     pending / unreadable / awaiting its sheet is NOT counted (it is not graded at all).
 *   · Never called weak, never a mistake, never fed to Mistake Intelligence — this is display only, and the "Weakest" line
 *     keeps its attempted-only rule (biggestMistakeLossRow).
 *   · With no real mistakes on the paper the line shows whenever something was not attempted; WITH real mistakes ("Weakest: X"
 *     shows) it shows beneath only when the not-attempted marks are significant: at least NOT_ATTEMPTED_SIGNIFICANT_SHARE of
 *     the paper's marks.
 *   · Top NOT_ATTEMPTED_MAX_CHAPTERS rows, most not-attempted marks first. PURE.
 */
import { isGradedQuestion, marksLostOn, marksLostToWork, type GradedQuestionLike } from "./mistakeDisplay";

export const NOT_ATTEMPTED_MAX_CHAPTERS = 3;
/** "Significant" beside a Weakest line: at least 10% of the paper's marks. */
export const NOT_ATTEMPTED_SIGNIFICANT_SHARE = 0.1;

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** One GRADED question's not-attempted marks (0 for a question that is not graded, or lost marks only to mistakes). */
export function notAttemptedMarksOf(q: GradedQuestionLike): number {
  if (!isGradedQuestion(q)) return 0;
  return r2(Math.max(0, marksLostOn(q) - marksLostToWork(q)));
}

export interface NotAttemptedRow {
  label: string;
  notAttemptedLost?: number;
}

/**
 * The line, or null. `paperTotal` is the paper's full marks; `hasMistakes` is true when a real mistake lost marks on the paper
 * (a "Weakest" line is shown).
 */
export function notAttemptedLine(
  rows: ReadonlyArray<NotAttemptedRow> | null | undefined,
  opts: { paperTotal: number; hasMistakes: boolean },
): string | null {
  const list = (rows ?? [])
    .map((r) => ({ label: String(r.label || "").trim(), m: r2(Number(r.notAttemptedLost) || 0) }))
    .filter((r) => r.label && r.m > 0)
    .sort((a, b) => b.m - a.m || a.label.localeCompare(b.label));
  if (list.length === 0) return null;
  const sum = list.reduce((s, r) => s + r.m, 0);
  if (opts.hasMistakes) {
    const total = Number(opts.paperTotal) || 0;
    if (!(total > 0) || sum < total * NOT_ATTEMPTED_SIGNIFICANT_SHARE) return null;
  }
  const parts = list
    .slice(0, NOT_ATTEMPTED_MAX_CHAPTERS)
    .map((r, i) => (i === 0 ? `${r.label} (${r.m} mark${r.m === 1 ? "" : "s"})` : `${r.label} (${r.m})`));
  return `Not attempted: ${parts.join(", ")}`;
}

/** The scorecard's note for a graded response and its lens rows (chapters, or a Chapter Test's concepts). PURE. */
export function notAttemptedNoteFor(
  rows: ReadonlyArray<NotAttemptedRow> | null | undefined,
  response: { results: ReadonlyArray<GradedQuestionLike>; worksheetTotalMarks?: number | null },
): string | null {
  const results = Array.isArray(response?.results) ? response.results : [];
  const hasMistakes = results.some((r) => isGradedQuestion(r) && marksLostToWork(r) > 0);
  const sumTotals = results.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0);
  const paperTotal = Math.max(Number(response?.worksheetTotalMarks) || 0, sumTotals);
  return notAttemptedLine(rows, { paperTotal, hasMistakes });
}

/**
 * A Chapter Test "My results" card's line, from the RECORD alone (no per-question read): a Chapter Test is one chapter, so the
 * line names it — "Not attempted: Trigonometry (12 marks)". Only a record carrying the versioned marks split
 * (`marksLostByType`) can say it; an older, count-only record says nothing (never guessed). PURE.
 */
export function recordNotAttemptedLine(
  record: { marksLostByType?: Partial<Record<string, number>> | null; marksLostByTypeVersion?: unknown; marksTotal?: number },
  chapterLabel: string,
): string | null {
  const m = record.marksLostByType;
  if (!m || record.marksLostByTypeVersion == null) return null;
  const unattempted = Number(m.unattempted) || 0;
  const mistakes = Object.entries(m).reduce((s, [k, v]) => (k === "unattempted" ? s : s + (Number(v) || 0)), 0);
  return notAttemptedLine([{ label: chapterLabel, notAttemptedLost: unattempted }], {
    paperTotal: Number(record.marksTotal) || 0,
    hasMistakes: mistakes > 0,
  });
}

/**
 * SCORECARD-HONEST-1 R1 - the teacher note on a Quick Practice question left unanswered when the set was finished (the set is FINAL
 * at Finish: that question is "Not attempted · 0", in the whole set's marks). One home for the words, so the service that writes
 * the row and the scorecard that names it cannot drift.
 */
export const QP_NOT_ATTEMPTED_NOTE = "Not attempted · 0 — you did not answer this question.";

/** "Q2, Q5" - the numbers as the student reads them. */
const qNums = (nums: ReadonlyArray<number>): string => nums.map((n) => `Q${n}`).join(", ");

/**
 * The Quick Practice scorecard's line naming the questions left unanswered at Finish, e.g.
 * "Not attempted: Q2, Q5 (3 marks) - counted as 0, never a mistake". Null when none. PURE.
 */
export function qpNotAttemptedLine(
  results: ReadonlyArray<{ qNumber: number; totalMarks?: number | null; teacherNote?: string | null }> | null | undefined,
): string | null {
  const rows = (results ?? []).filter((r) => r.teacherNote === QP_NOT_ATTEMPTED_NOTE);
  if (rows.length === 0) return null;
  const marks = r2(rows.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0));
  return `Not attempted: ${qNums(rows.map((r) => r.qNumber).sort((a, b) => a - b))} (${marks} mark${marks === 1 ? "" : "s"}) \u2014 counted as 0, never a mistake`;
}
