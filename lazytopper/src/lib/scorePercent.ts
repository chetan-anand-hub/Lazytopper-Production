/**
 * SCORE-PCT-1 (owner ruling 10 Dec 2026) — the percentage beside a paper's score, and the "marks you attempted" line.
 *
 * A Full Mock scored 1 / 80 printed "MARKS 1%": 1.25% rounded, true, but next to "1 / 80" a student reads it as wrong. Rules:
 *   · the total (X / 80) stays the headline;
 *   · the percentage of the total: ONE decimal under 10% (1.3%; 9.96% reads "10%"), a whole number otherwise — and rounding never makes it look
 *     wrong: a non-zero score never reads 0% (under 0.1% it reads "under 0.1%"), a score short of full marks never reads 100%;
 *   · whenever marks were not attempted (left blank, not found on the pages, or revealed with "show the answer"), one more line:
 *     "Of the N marks you attempted: S / N (P%)".
 * ONE home for both the on-screen scorecard (ResultsScorecard) and the PDF graded sheet (GradedSheetParts SheetSummary), so the
 * two can never disagree. PURE: no imports.
 */

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** Marks as the sheet prints them: halves stay, no float noise ("1", "1.5", "79"). */
function marksText(n: number): string {
  return String(r2(n));
}

/** The percentage of `total` that `awarded` is, as the student reads it ("1.3%", "45%"). Null when there is no total. */
export function scorePercentLabel(awarded: number, total: number): string | null {
  const a = Number(awarded) || 0;
  const t = Number(total) || 0;
  if (!(t > 0)) return null;
  if (a <= 0) return "0%";
  if (a >= t) return "100%";
  const pct = (a / t) * 100;
  if (pct < 0.1) return "under 0.1%";
  const one = Math.round(pct * 10) / 10;
  // One decimal while the ONE-DECIMAL value stays under 10 (9.94% -> "9.9%"); once it rounds to 10 (9.96%) it is "10%".
  if (one < 10) return `${one.toFixed(1)}%`;
  const whole = Math.round(pct);
  return `${whole >= 100 ? 99 : whole}%`;
}

export interface AttemptedMarks {
  /** Marks scored (not-attempted questions score 0, so this is the paper's score). */
  scored: number;
  /** Marks of the questions the student actually attempted (marked, minus every not-attempted mark). */
  attempted: number;
  /** Marks not attempted (blank / not found / revealed). */
  notAttempted: number;
  /** Marks still waiting to be marked (an awaiting-sheet paper's written part). 0 when none. */
  pending: number;
  /** How many questions the set has (1 = a single-question check). Absent when unknown. */
  questions?: number;
  /** DURABLE-RESULTS-1 (review nit of #2008): true ONLY when the pending marks are a written part still WAITING FOR ITS
   *  SHEET (nothing uploaded yet). Pending marks of another kind (an unreadable page, a mismatched answer) are not. */
  awaitingSheet?: boolean;
}

/**
 * The attempted marks of a MARKED set: `markedTotal` is the marks of the questions that were marked (never the pending ones),
 * `notAttempted` the marks of those not attempted. Null when nothing was left unattempted (no line then) or the figures are
 * not real numbers.
 */
export function attemptedMarksOf(args: {
  scored: number;
  markedTotal: number;
  notAttempted: number | null | undefined;
  pending?: number | null;
  questions?: number | null;
  awaitingSheet?: boolean | null;
}): AttemptedMarks | null {
  const scored = Number(args.scored);
  const markedTotal = Number(args.markedTotal);
  const notAttempted = r2(Number(args.notAttempted) || 0);
  if (!Number.isFinite(scored) || !Number.isFinite(markedTotal) || !(notAttempted > 0)) return null;
  const attempted = r2(Math.max(0, markedTotal - notAttempted));
  const pending = r2(Math.max(0, Number(args.pending) || 0));
  const questions = Number(args.questions);
  return {
    scored: r2(Math.min(scored, attempted)),
    attempted,
    notAttempted,
    pending,
    ...(Number.isInteger(questions) && questions > 0 ? { questions } : {}),
    ...(args.awaitingSheet === true && pending > 0 ? { awaitingSheet: true } : {}),
  };
}

/** "Of the 20 marks you attempted: 1 / 20 (5.0%)". When nothing marked was attempted: a single-question check says "You didn't
 *  attempt this question."; a paper whose written part still awaits its sheet (`awaitingSheet`, that state ONLY — not a
 *  paper with an unreadable page) says so (it is not "nothing attempted" yet); otherwise "You didn't attempt any question on
 *  this paper." */
export const NONE_ATTEMPTED_SINGLE = "You didn't attempt this question.";
export const NONE_ATTEMPTED_AWAITING = "No objective answers given; written answers awaiting your sheet.";
export const NONE_ATTEMPTED_PAPER = "You didn't attempt any question on this paper.";
export function attemptedMarksLine(m: AttemptedMarks | null): string | null {
  if (!m) return null;
  if (!(m.attempted > 0)) {
    if (m.questions === 1) return NONE_ATTEMPTED_SINGLE;
    return m.awaitingSheet === true ? NONE_ATTEMPTED_AWAITING : NONE_ATTEMPTED_PAPER;
  }
  const pct = scorePercentLabel(m.scored, m.attempted);
  return `Of the ${marksText(m.attempted)} mark${m.attempted === 1 ? "" : "s"} you attempted: ${marksText(m.scored)} / ${marksText(m.attempted)}${pct ? ` (${pct})` : ""}`;
}
