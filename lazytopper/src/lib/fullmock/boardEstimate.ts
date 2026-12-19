/**
 * TS-BOARDSCORE-1 - the full-length test scorecard's board view: (a) the honest full-paper score line, (b) the trend across the
 * student's own full tests, (c) a board ESTIMATE (theory, out of 80).
 *
 * OWNER RULING (23 Nov 2026, 19:04 IST) - supersedes [FU-BOARD-READINESS-MODEL]'s "no projection, ever": build (a) the honest
 * full-paper score line, (b) a trend across the student's full tests, and (c) a board-readiness ESTIMATE.
 *
 * Pure and deterministic. Every number comes from the student's OWN graded papers - nothing is invented, smoothed from other
 * students or randomised. A paper counts only when it is a FULLY graded (nothing pending) 80-mark CBSE-pattern paper of the SAME
 * subject; a partial paper is never extrapolated to 80.
 *
 * Estimate (c), shown only with >= 2 such papers:
 *   - the last up to 5 scores, oldest -> newest, weights 1, 2, 3, 4, 5 (the most recent counts most);
 *   - centre m = weighted mean;
 *   - spread = max(4, round(sample standard deviation)) - with only 2 papers, spread = max(6, |s2 - s1|);
 *   - range = [round(m - spread), round(m + spread)], clipped to 0..80.
 *
 * ESTIMATE-NA-1 (OWNER RULING 10 Dec 2026, 20:52 IST - "Go ahead"): the estimate IGNORES a paper where MORE THAN HALF of its marks were
 * Not attempted (NA marks > 50% of the paper total, i.e. > 40 of 80; exactly 40 stays in). Live case: Mock #8 was 5/80 with 75 NA,
 * which made the estimate "0-68 / 80". The paper still shows its own score, trend chip and delta line - ONLY the estimate skips it,
 * and the ">= 2 papers" bar counts only the papers that are IN (fewer -> the "one more test" line, never a guessed range). A paper
 * whose NA share is UNKNOWN (an older record without the versioned `marksLostByType` split - `recordNotAttemptedMarks`, scoreDelta.ts)
 * stays in, never guessed. A paper everything was attempted on stays in however low it scored ("not knowing is a drop"). With >= 1
 * paper left out and an estimate showing, one plain line says how many; no number for a left-out paper is ever shown.
 *
 * Trend (b): the last up to 5 scores; the change line is newest minus the OLDEST chip shown ("since your first full test" with
 * <= 5 tests, "over your last 5 full tests" with more), so it always describes what is on screen.
 */

import { recordNotAttemptedMarks } from "../../components/results/scoreDelta";
import { isFocusSetRecord } from "../testSeries/focusSetFlags";
import { customPaperLabel, customPaperOfWorksheetId, isCustomPaperRecord } from "./customPaper";

/** The theory paper's total in the CBSE pattern (A 20x1, B 5x2, C 6x3, D 4x5, E 3x4). */
export const BOARD_THEORY_TOTAL = 80;
/** How many recent full tests the trend and the estimate look at. */
export const BOARD_WINDOW = 5;

/** The fields of a saved session record this module reads (a SessionRecord satisfies it). */
export interface FullTestRecordLike {
  id: string;
  surface: string;
  subject: string;
  status: string;
  marksAwarded: number;
  marksTotal: number;
  gradedAt: number;
  /** TS-THEMES-1: the sitting's worksheet id - a Test Series FOCUS SET (`fm-tsfs-…`, also a full-mock record) is never a full test. */
  worksheetId?: string;
  /** ESTIMATE-NA-1: the record's versioned marks split (SessionRecord carries it) - read ONLY through `recordNotAttemptedMarks`. */
  marksLostByType?: Partial<Record<string, number>> | null;
  marksLostByTypeVersion?: unknown;
  /** NA-INCOMPLETE-1: skipped parts of answered questions, merged into `unattempted` - `recordNotAttemptedMarks` takes it out. */
  marksLostIncomplete?: number | null;
}

/** One fully graded full-length paper's score, as the board view uses it. */
export interface FullTestScore {
  id: string;
  score: number;
  gradedAt: number;
  /** FM-CUSTOM-1 (owner ruling 9 Dec 2026): present ONLY on a "Choose chapters" paper - its marker in the trend ("Custom: 4 chapters").
   *  Such a score is shown in the trend, marked, and NEVER used for the board estimate (a full-syllabus projection). */
  custom?: string;
  /** ESTIMATE-NA-1: this paper's Not-attempted marks when KNOWN (absent = unknown, never guessed). */
  notAttempted?: number;
}

/** ESTIMATE-NA-1 - "most of the paper was not attempted": NA marks strictly MORE than half the paper (> 40 of 80). Unknown never is. */
export function isMostlyNotAttempted(s: { notAttempted?: number | null }): boolean {
  return typeof s.notAttempted === "number" && Number.isFinite(s.notAttempted) && s.notAttempted > BOARD_THEORY_TOTAL / 2;
}

/** FM-CUSTOM-1 - a fully graded 80-mark "Choose chapters" paper (the same bar as a full paper, but its id is a custom one). */
export function isFullyGradedCustomPaper(r: FullTestRecordLike): boolean {
  return isCustomPaperRecord(r) && isFullyGradedFullPaper({ ...r, worksheetId: "" });
}

/** A saved record counts toward the trend / estimate only as a fully graded 80-mark full-length paper. */
export function isFullyGradedFullPaper(r: FullTestRecordLike): boolean {
  return (
    r.surface === "full-mock" &&
    // TS-THEMES-1: a focus set runs on the Full Mock page (surface "full-mock") but is a short one-type paper, never an 80-mark
    // board paper - it never feeds the trend or the estimate, whatever its marks.
    !isFocusSetRecord(r) &&
    // FM-CUSTOM-1: a "Choose chapters" paper (`fm-cu1-` id) is an 80-mark paper of SOME chapters - never a full-syllabus paper, so
    // it never feeds the board ESTIMATE. It can join the trend, marked as custom (`fullTestScores({ includeCustom })`).
    !isCustomPaperRecord(r) &&
    r.status === "graded" && // "graded" = nothing pending (sessionRecords: pendingCount > 0 -> "partial")
    r.marksTotal === BOARD_THEORY_TOTAL &&
    Number.isFinite(r.marksAwarded) &&
    r.marksAwarded >= 0 &&
    r.marksAwarded <= BOARD_THEORY_TOTAL &&
    Number.isFinite(r.gradedAt)
  );
}

/**
 * The student's fully graded full-length scores for ONE subject, oldest -> newest.
 * - `current`: the paper on screen (a live result whose record may not be saved yet). It is put in as the NEWEST and any saved
 *   record with the same id is dropped, so it is never counted twice.
 * - `asOf`: a re-opened result - only papers graded at or before it count, so the card reads as it did on the day.
 */
export function fullTestScores(
  records: ReadonlyArray<FullTestRecordLike>,
  subject: string,
  opts: {
    current?: FullTestScore | null;
    asOf?: { id: string; gradedAt: number } | null;
    /** FM-CUSTOM-1: also list fully graded "Choose chapters" papers, each marked `custom` (absent/false = exactly as before). */
    includeCustom?: boolean;
  } = {},
): FullTestScore[] {
  const { current, asOf, includeCustom = false } = opts;
  const out: FullTestScore[] = [];
  for (const r of records) {
    const custom = includeCustom && isFullyGradedCustomPaper(r);
    if (r.subject !== subject || !(custom || isFullyGradedFullPaper(r))) continue;
    if (current && r.id === current.id) continue;
    if (asOf && r.id !== asOf.id && r.gradedAt > asOf.gradedAt) continue;
    const na = recordNotAttemptedMarks(r);
    const naPart = na === null ? {} : { notAttempted: na };
    if (custom) {
      const c = customPaperOfWorksheetId(r.worksheetId);
      out.push({ id: r.id, score: r.marksAwarded, gradedAt: r.gradedAt, custom: customPaperLabel(c ? c.chapters.length : 0), ...naPart });
    } else {
      out.push({ id: r.id, score: r.marksAwarded, gradedAt: r.gradedAt, ...naPart });
    }
  }
  out.sort((a, b) => a.gradedAt - b.gradedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  if (asOf) {
    // The re-opened paper is the newest point (a later re-grade of an older paper must not reorder history after it).
    const i = out.findIndex((s) => s.id === asOf.id);
    if (i < 0) return []; // the re-opened paper itself does not qualify: nothing to show
    const [self] = out.splice(i, 1);
    out.push(self);
  }
  if (current) out.push(current);
  return out;
}

export interface BoardEstimate {
  low: number;
  high: number;
  /** How many full tests the estimate used (2..5). */
  n: number;
  /** The weighted centre, unrounded (for tests and the copy's maths, never shown). */
  centre: number;
  spread: number;
}

/** The board estimate from scores oldest -> newest; null with fewer than 2. Only the last BOARD_WINDOW count. */
export function boardEstimate(scores: ReadonlyArray<number>): BoardEstimate | null {
  const s = scores.filter((x) => Number.isFinite(x)).slice(-BOARD_WINDOW);
  const n = s.length;
  if (n < 2) return null;
  let wSum = 0;
  let wxSum = 0;
  s.forEach((x, i) => {
    const w = i + 1; // oldest 1 ... newest n
    wSum += w;
    wxSum += w * x;
  });
  const centre = wxSum / wSum;
  let spread: number;
  if (n === 2) {
    spread = Math.max(6, Math.abs(s[1] - s[0]));
  } else {
    const mean = s.reduce((a, b) => a + b, 0) / n;
    const variance = s.reduce((a, x) => a + (x - mean) * (x - mean), 0) / (n - 1);
    spread = Math.max(4, Math.round(Math.sqrt(variance)));
  }
  const clip = (x: number) => Math.min(BOARD_THEORY_TOTAL, Math.max(0, x));
  return { low: clip(Math.round(centre - spread)), high: clip(Math.round(centre + spread)), n, centre, spread };
}

/** "58" / "57.5" - the scorecard hero's number format (no float noise). */
function fmt(x: number): string {
  const r = Math.round(x * 100) / 100;
  return String(Object.is(r, -0) ? 0 : r);
}

/** What the scorecard renders. Every string is final copy; absent parts render nothing. */
export interface BoardScoreView {
  /** (a) "You scored X / 80 on a full CBSE-pattern paper." - or, with marks not marked yet, "So far: X / 80 · N marks not marked yet". */
  scoreLine: string;
  /** (b) the last up to 5 scores, oldest -> newest (the last one is this paper); null with fewer than 2.
   *  FM-CUSTOM-1: `custom` (present only when a shown point is a "Choose chapters" paper) is its marker per point, null for a
   *  full-syllabus paper, plus the legend line that says so. */
  trend: { points: number[]; changeLine: string; custom?: Array<string | null>; customLegend?: string } | null;
  /** (c) the estimate; null with fewer than 2 papers. */
  estimate: { line: string; smallPrint: string; /** ESTIMATE-NA-1: "Leaves out N test(s) where most of the paper was not attempted." - only when one was left out. */ leftOut?: string } | null;
  /** (c) with exactly 1 paper: "Take one more full test to see your board estimate." */
  estimateHint: string | null;
}

export const BOARD_ESTIMATE_HINT = "Take one more full test to see your board estimate.";
/** FM-CUSTOM-1: the estimate needs full-syllabus papers - said plainly when a custom paper is in view. */
export const CUSTOM_ESTIMATE_NOTE =
  "The board estimate uses only your full-syllabus papers: it projects a full-syllabus board score, so chosen-chapter (custom) papers are not counted.";
export const CUSTOM_ESTIMATE_HINT = "Take two full-syllabus tests to see your board estimate.";
export const CUSTOM_TREND_LEGEND = "C = a custom paper (chosen chapters)";

export function boardEstimateSmallPrint(n: number): string {
  return (
    `From your last ${n} full tests on CBSE-pattern papers, recent tests weighted more. ` +
    "An estimate, not a promise — it moves as you take more tests. The 20 internal-assessment marks are not included."
  );
}

/**
 * The board view for the paper on screen, or null when it is not an 80-mark full-length paper (then the card shows nothing new).
 * `paper.total` is the paper's FULL marks; `paper.notMarkedMarks` the marks that could not be marked yet (owner ruling 23 Nov 2026,
 * 19:59 IST). With any not marked, only "So far: X / 80 · N marks not marked yet" shows - never the trend or the estimate.
 * `scores` are this subject's fully graded full tests oldest -> newest, ENDING with this paper (fullTestScores).
 * `estimateDisabled` (VITE_BOARD_ESTIMATE_DISABLED) hides the trend and the estimate; the score line stays.
 */
export function buildBoardScoreView(input: {
  paper: { awarded: number; total: number; pendingCount: number; notMarkedMarks?: number };
  scores: ReadonlyArray<FullTestScore>;
  estimateDisabled?: boolean;
  /** FM-CUSTOM-1: the paper on screen is a "Choose chapters" paper - its marker ("Custom: 4 chapters") for the score line. */
  customLabel?: string | null;
}): BoardScoreView | null {
  const { paper, scores, estimateDisabled = false, customLabel = null } = input;
  if (paper.total !== BOARD_THEORY_TOTAL || !Number.isFinite(paper.awarded)) return null;
  const notMarked = Math.max(0, Number(paper.notMarkedMarks) || 0);
  if (notMarked > 0) {
    const m = `${fmt(notMarked)} mark${notMarked === 1 ? "" : "s"}`;
    return { scoreLine: `So far: ${fmt(paper.awarded)} / ${BOARD_THEORY_TOTAL} \u00b7 ${m} not marked yet`, trend: null, estimate: null, estimateHint: null };
  }
  if (paper.pendingCount > 0) return null; // pending with no marks unaccounted for: an inconsistent grade, say nothing
  const scoreLine = customLabel
    ? `You scored ${fmt(paper.awarded)} / ${BOARD_THEORY_TOTAL} on a CBSE-pattern paper of your chosen chapters (${customLabel}).`
    : `You scored ${fmt(paper.awarded)} / ${BOARD_THEORY_TOTAL} on a full CBSE-pattern paper.`;
  if (estimateDisabled) return { scoreLine, trend: null, estimate: null, estimateHint: null };

  const all = scores.map((s) => s.score);
  const n = all.length;
  let trend: BoardScoreView["trend"] = null;
  if (n >= 2) {
    // The change describes what is ON SCREEN: newest chip minus the OLDEST chip shown. With <= 5 tests the oldest chip IS the
    // first full test; with more, it is the first of the last 5.
    const points = all.slice(-BOARD_WINDOW);
    const change = Math.round((points[points.length - 1] - points[0]) * 100) / 100;
    const windowed = n > BOARD_WINDOW;
    const since = windowed ? `over your last ${BOARD_WINDOW} full tests` : "since your first full test";
    const changeLine =
      change > 0
        ? `Up ${fmt(change)} ${since}`
        : change < 0
          ? `Down ${fmt(-change)} ${since}`
          : windowed
            ? `Level over your last ${BOARD_WINDOW} full tests`
            : "Level with your first full test";
    trend = { points, changeLine };
    // FM-CUSTOM-1: mark the custom points (only when one is on screen - otherwise the trend is exactly as before).
    const shown = scores.slice(-BOARD_WINDOW).map((s) => s.custom ?? null);
    if (shown.some((c) => c !== null)) trend = { ...trend, custom: shown, customLegend: CUSTOM_TREND_LEGEND };
  }
  // FM-CUSTOM-1 (owner ruling 9 Dec 2026): the ESTIMATE projects a full-syllabus board score, so it reads full-syllabus papers only.
  // With no custom paper in `scores` this is exactly the old computation.
  const anyCustom = scores.some((s) => s.custom !== undefined);
  // ESTIMATE-NA-1: and it skips a paper where more than half the marks were Not attempted (the trend above still shows it).
  const fullAll = anyCustom ? scores.filter((s) => s.custom === undefined) : scores;
  const included = fullAll.filter((s) => !isMostlyNotAttempted(s));
  const full = included.map((s) => s.score);
  const est = boardEstimate(full);
  let leftOut: string | undefined;
  if (est) {
    // Count the left-out papers among the last BOARD_WINDOW papers - the ones the estimate would have read had they all counted.
    const k = fullAll.slice(-BOARD_WINDOW).filter(isMostlyNotAttempted).length;
    if (k > 0) leftOut = `Leaves out ${k} test${k === 1 ? "" : "s"} where most of the paper was not attempted.`;
  }
  return {
    scoreLine,
    trend,
    estimate: est
      ? {
          line: `Board estimate (theory): ${est.low}–${est.high} / ${BOARD_THEORY_TOTAL}`,
          smallPrint: anyCustom ? `${boardEstimateSmallPrint(est.n)} ${CUSTOM_ESTIMATE_NOTE}` : boardEstimateSmallPrint(est.n),
          ...(leftOut ? { leftOut } : {}),
        }
      : null,
    estimateHint: !anyCustom
      ? est || n === 0 ? null : BOARD_ESTIMATE_HINT
      : est
        ? null
        : `${full.length === 1 ? BOARD_ESTIMATE_HINT : CUSTOM_ESTIMATE_HINT} ${CUSTOM_ESTIMATE_NOTE}`,
  };
}
