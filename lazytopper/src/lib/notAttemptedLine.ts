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
import { isGradedQuestion, marksLostToWork, type GradedQuestionLike } from "./mistakeDisplay";
import { questionNotAttemptedSplit } from "./notAttemptedSplit";

export const NOT_ATTEMPTED_MAX_CHAPTERS = 3;
/** "Significant" beside a Weakest line: at least 10% of the paper's marks. */
export const NOT_ATTEMPTED_SIGNIFICANT_SHARE = 0.1;

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** One GRADED question's not-attempted marks (0 for a question that is not graded, or lost marks only to mistakes).
 *  NA-INCOMPLETE-1: only a WHOLE question with no answer counts; a skipped part of an answered question is "Left incomplete". */
export function notAttemptedMarksOf(q: GradedQuestionLike): number {
  return r2(questionNotAttemptedSplit(q).notAttempted);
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
  record: { marksLostByType?: Partial<Record<string, number>> | null; marksLostByTypeVersion?: unknown; marksTotal?: number; marksLostIncomplete?: number | null },
  chapterLabel: string,
): string | null {
  const m = record.marksLostByType;
  if (!m || record.marksLostByTypeVersion == null) return null;
  // NA-INCOMPLETE-1: skipped parts of answered questions (`marksLostIncomplete`, merged into `unattempted`) are not "not attempted".
  const unattempted = Math.max(0, (Number(m.unattempted) || 0) - (Number(record.marksLostIncomplete) || 0));
  const mistakes = Object.entries(m).reduce((s, [k, v]) => (k === "unattempted" ? s : s + (Number(v) || 0)), 0);
  return notAttemptedLine([{ label: chapterLabel, notAttemptedLost: unattempted }], {
    paperTotal: Number(record.marksTotal) || 0,
    hasMistakes: mistakes > 0,
  });
}
