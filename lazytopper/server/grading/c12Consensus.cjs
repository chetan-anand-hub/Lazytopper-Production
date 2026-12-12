'use strict';
// server/grading/c12Consensus.cjs — C12-GRADER-CONSENSUS-1 (owner approval, 12 Dec 2026 16:25 IST). CLASS 12 ONLY, BACKGROUND JOB ONLY.
//
// WHY. A photographed Class 12 answer can be misread (live: "+2" read as "−2") and one misread swings a 4- or 5-mark question by
// 2–3 marks. The owner's rule: on a Class 12 paper every question worth 4 marks or more is graded TWICE; when the two gradings differ
// by more than 1 mark a THIRD grading decides and the student gets the MIDDLE (median) score.
//
// HOW (core.cjs gradeSet; this file holds the pure parts):
//   • run 1 is the ordinary grading. Run 2 re-grades ONLY the eligible questions with the SAME prompt builder, schema, rulebook and
//     chunk planner (planChunksByMarks), as its own model calls. It starts AT THE SAME TIME as run 1 (it does not depend on run 1's
//     reply), so the paper's time is the slower of the two, not their sum.
//   • every run is post-processed exactly as today (normaliseQuestionResult), BEFORE the comparison.
//   • |run1 − run2| ≤ 1 → run 1 stands, untouched. Otherwise run 3; the run whose total is the median is used WHOLE (its full step
//     output — steps are never stitched across runs), so sheet, ledger and scorecard read one consistent grading.
//   • runs 2 and 3 carry a DIFFERENT fixed seed (C12_GRADING_SEED + run − 1): with run 1's seed at temperature 0 they would largely
//     repeat run 1, which is not an independent second reading.
//   • the time budget (timing.cjs job wall): every consensus call ends by the job's call deadline; run 3 starts only with at least
//     RUN3_MIN_MS left. Anything unfinished, failed or unreadable → run 1 stands. The extra pass never fails or delays a paper past
//     its wall.
//   • cost: every consensus call is labelled workload 'grade-consensus' (geminiClient WORKLOAD_CLASSES → token telemetry and the
//     global aiCostDaily ledger), and its meter group is settled at 0 — the student's premium meter and checks are never charged.
//
// Kill switch, read per paper: C12_CONSENSUS_DISABLED=1 → the paper is graded exactly as before this file.

const C12_CONSENSUS_MIN_MARKS = 4;
const C12_CONSENSUS_MAX_GAP = 1;
const C12_CONSENSUS_WORKLOAD = 'grade-consensus';
// A third run is started only with at least this much of the job's call budget left: live, a Class 12 chunk took ~5 s per mark
// (c12Chunks.cjs), so a call with less than 30 s left would most likely be cut off and wasted.
const RUN3_MIN_MS = 30000;

const consensusDisabled = (env = process.env) => String((env && env.C12_CONSENSUS_DISABLED) || '').trim() === '1';

/** Is this question re-graded (Class 12, total marks ≥ 4)? */
const isConsensusEligible = (q) => Boolean(q) && q.examClass === 12 && Number(q.marks) >= C12_CONSENSUS_MIN_MARKS;

/** The awarded marks of a post-processed result that was actually GRADED, else null (not graded, unread, mismatch …). */
function gradedMarksOf(result) {
  if (!result || result._reason !== 'graded') return null;
  const m = Number(result.marksAwarded);
  return Number.isFinite(m) ? m : null;
}

/**
 * The decision for ONE question. `marks` = [run1, run2, run3?] (null = that run is unusable; undefined = not run yet).
 * Returns { chosen: 1|2|3, reason, needThird }.
 *   reason: 'agree' | 'median' | 'second-unusable' | 'third-unusable' | 'first-not-graded'
 */
function decide(marks) {
  const [a, b, c] = marks;
  if (a === null || a === undefined) return { chosen: 1, reason: 'first-not-graded', needThird: false };
  if (b === null || b === undefined) return { chosen: 1, reason: 'second-unusable', needThird: false };
  if (Math.abs(a - b) <= C12_CONSENSUS_MAX_GAP + 1e-9) return { chosen: 1, reason: 'agree', needThird: false };
  if (c === undefined) return { chosen: 1, reason: 'pending', needThird: true };
  if (c === null) return { chosen: 1, reason: 'third-unusable', needThird: false };
  const median = [a, b, c].sort((x, y) => x - y)[1];
  // Ties go to the earliest run with the median total (run 1 first), so an equal score never swaps the step output.
  const chosen = [a, b, c].findIndex((v) => Math.abs(v - median) < 1e-9) + 1;
  return { chosen, reason: 'median', needThird: false };
}

module.exports = {
  C12_CONSENSUS_MIN_MARKS, C12_CONSENSUS_MAX_GAP, C12_CONSENSUS_WORKLOAD, RUN3_MIN_MS,
  consensusDisabled, isConsensusEligible, gradedMarksOf, decide,
};
