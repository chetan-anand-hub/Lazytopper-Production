'use strict';
// server/grading/c12Consensus.cjs — C12-GRADER-CONSENSUS-1 (owner approval, 12 Dec 2026 16:25 IST). CLASS 12 ONLY, BACKGROUND JOB ONLY.
//
// WHY. A photographed Class 12 answer can be misread (live: "+2" read as "−2") and one misread swings a 4- or 5-mark question by
// 2–3 marks. The owner's rule: on a Class 12 paper a question worth 4 marks or more is graded TWICE when a trigger below says a misread is
// possible; when the two gradings differ
// by more than 1 mark a THIRD grading decides and the student gets the MIDDLE (median) score.
//
// ONLY WHEN NEEDED (owner ruling 12 Dec 2026 ~17:15 IST, on #2097: every 4/5-marker cost ₹12–16 per full paper, ₹24–32 from
// 1 Jan 2027). An eligible question (Class 12, ≥ 4 marks) is graded again only when at least one TRIGGER holds:
//   (a) 'page'       — a page its answer sits on was flagged by the photo-quality check (the request's `pageQuality`, set by the
//                      Class 12 tray from qualitySummary()). Its pages come from the locate map; when they are unknown, a flagged
//                      page anywhere in the paper counts for its 5-markers (marks ≥ 5) only.
//   (b) 'key'        — verify.cjs's OWN key comparison of run 1's final answer (incl. the C12 named-value check; result._keyCheck)
//                      says MISMATCH while it still earned MORE than half marks (possible misread credit), or MATCH while it earned
//                      AT MOST half (possible misread penalty). The model's own finalAnswerCorrect alone NEVER triggers (coordinator
//                      decision 12 Dec 2026, within the owner's wording "the answer doesn't match the key"): a wrong final answer
//                      that still earns > half is ordinary step marking, and it fired on every repeat live.
//   (c) 'legibility' — run 1 GRADED it but its own words say part of it was hard to read (the schema has no per-step legibility
//                      field; `couldNotRead` is whole-question and such a question is not graded, so it is never compared: it keeps
//                      today's honest "re-upload this page"). Read from teacherNote / step annotations with LEGIBILITY_WORDS.
//   (a) is known before run 1 (the locate map and the request), so its run 2 starts BESIDE run 1; (b)/(c) need run 1's reply, so
//   their run 2 starts after it, only with at least LATE_MIN_MS (45 s) of the job's call budget left; a third run needs the same.
//   Every consensus call is capped at the job's call deadline, and a late, failed or unreadable run leaves run 1's result as it is:
//   the extra pass can never turn a graded question into "not marked in time".
//
// HOW (core.cjs gradeSet; this file holds the pure parts):
//   • run 1 is the ordinary grading. Run 2 re-grades ONLY the triggered questions with the SAME prompt builder, schema, rulebook and
//     chunk planner (planChunksByMarks), as its own model calls.
//   • every run is post-processed exactly as today (normaliseQuestionResult), BEFORE the comparison.
//   • |run1 − run2| ≤ 1 → run 1 stands, untouched. Otherwise run 3; the run whose total is the median is used WHOLE (its full step
//     output — steps are never stitched across runs), so sheet, ledger and scorecard read one consistent grading.
//   • runs 2 and 3 carry a DIFFERENT fixed seed (C12_GRADING_SEED + run − 1): with run 1's seed at temperature 0 they would largely
//     repeat run 1, which is not an independent second reading.
//   • the time budget (timing.cjs job wall): every consensus call ends by the job's call deadline; run 3 starts only with at least
//     LATE_MIN_MS (45 s) left. Anything unfinished, failed or unreadable → run 1 stands. The extra pass never fails or delays a paper past
//     its wall.
//   • cost: every consensus call is labelled workload 'grade-consensus' (geminiClient WORKLOAD_CLASSES → token telemetry and the
//     global aiCostDaily ledger), and its meter group is settled at 0 — the student's premium meter and checks are never charged.
//
// Kill switch, read per paper: C12_CONSENSUS_DISABLED=1 → the paper is graded exactly as before this file.

const C12_CONSENSUS_MIN_MARKS = 4;
const C12_CONSENSUS_MAX_GAP = 1;
const C12_CONSENSUS_WORKLOAD = 'grade-consensus';
// A regrade that starts AFTER run 1 (a key / legibility run 2, or any third run) starts only with at least this much of the job's
// call budget left. Live, one consensus call took 10–102 s (r11/r12) and a paper reached 171 s of its 180 s wall at a 30 s gate.
const LATE_MIN_MS = 45000;
const RUN3_MIN_MS = LATE_MIN_MS;
// The page trigger's run 2 starts beside run 1, but only with at least this much of the call budget left (review note i: it used
// the 10 s retry floor, which could start a call bound to be cut off).
const EARLY_MIN_MS = 30000;
// Review note iii: pageQuality and the answers are client-controlled, so the extra calls are capped per paper whatever the triggers
// say. Questions past a cap are not re-graded (run 1 stands: reason 'second-unusable' / 'third-unusable', cap counted in telemetry).
const MAX_RUN2_CALLS = 4;
const MAX_RUN3_CALLS = 2;
// Review note iv: a consensus call carries at most this many marks (one 4- or 5-marker): live, a 10-mark call took 91–102 s and
// stretched the paper; single-question calls run in parallel instead.
const CONSENSUS_MAX_MARKS_PER_CALL = 5;

const { isObjective } = require('../routes/objectiveScoring.cjs');

const consensusDisabled = (env = process.env) => String((env && env.C12_CONSENSUS_DISABLED) || '').trim() === '1';

/**
 * OBJECTIVE EXCLUSION (coordinator, 12 Dec 2026, with the owner's MCQ rule): an objective question — MCQ, Assertion-Reason, a
 * section-A item, fill-in-the-blank (the canonical classifier, objectiveScoring.isObjective), or one the detect step / request flags
 * `objective: true` — is NEVER re-graded, whatever its marks: it scores 1 or 0 on the option alone, so a second reading of working
 * has nothing to decide. (A run-1 RESULT the clamp treated as objective is excluded too: see objectiveResult.)
 */
const isObjectiveQuestion = (q) => Boolean(q) && (isObjective(q) || q.objective === true || q.objective === 'true');

/** Is this question re-graded when a trigger holds (Class 12, total marks ≥ 4, not objective)? */
const isConsensusEligible = (q) => Boolean(q) && q.examClass === 12 && Number(q.marks) >= C12_CONSENSUS_MIN_MARKS && !isObjectiveQuestion(q);

/** Run 1's post-processed result was graded as objective (the clamp's own verdict, incl. an uploaded option-pick upgrade). */
const objectiveResult = (result) => Boolean(result) && result.objective === true;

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

// ── triggers (owner ruling 12 Dec 2026 ~17:15 IST) ──────────────────────────────────────────────────────────────────────────

/** At most this many page entries are read from a request (the tray's own cap is 24). */
const MAX_PAGE_QUALITY_ENTRIES = 48;
/** A flagged page with an unknown answer page counts for questions worth at least this much (the ruling: "its 5-markers"). */
const PAGE_UNKNOWN_MIN_MARKS = 5;

/**
 * The request's `pageQuality` ([{ page, small, blurry }], 1-based pages in tray order = pages of the sent document) → the Set of
 * FLAGGED page numbers (small or blurry). Anything malformed is ignored, never an error; absent → empty Set (no page trigger).
 */
function flaggedPagesOf(pageQuality) {
  const out = new Set();
  if (!Array.isArray(pageQuality)) return out;
  for (const e of pageQuality.slice(0, MAX_PAGE_QUALITY_ENTRIES)) {
    const page = Number(e && e.page);
    if (!Number.isInteger(page) || page < 1 || page > 1000) continue;
    if (e.small === true || e.blurry === true) out.add(page);
  }
  return out;
}

/** The request body's `pageQuality`, sanitised to the flagged entries only (the route's whitelist). null when none. */
function sanitisePageQuality(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const e of raw.slice(0, MAX_PAGE_QUALITY_ENTRIES)) {
    const page = Number(e && e.page);
    if (!Number.isInteger(page) || page < 1 || page > 1000) continue;
    const small = e.small === true;
    const blurry = e.blurry === true;
    if (small || blurry) out.push({ page, small, blurry });
  }
  return out.length ? out : null;
}

/**
 * (a) Does a flagged page hold this question's answer? `located` = locate.cjs map (printed number → [{ page }] | null) or null.
 * Known pages → any of them flagged. Unknown (no map, no entry, no page numbers) → any flagged page, for marks ≥ 5 only.
 */
function pageTrigger(q, located, flagged) {
  if (!q || !(flagged instanceof Set) || flagged.size === 0) return false;
  const places = located instanceof Map ? located.get(Number(q.qNumber)) : null;
  const pages = Array.isArray(places) ? places.map((p) => p && p.page).filter((p) => Number.isInteger(p) && p > 0) : [];
  if (pages.length > 0) return pages.some((p) => flagged.has(p));
  return Number(q.marks) >= PAGE_UNKNOWN_MIN_MARKS;
}

/** (b) verify.cjs's key comparison vs marks: 'mismatch' but > half earned, or 'match' but ≤ half. Reads run 1's internal _keyCheck only. */
function keyTrigger(q, result) {
  const m = gradedMarksOf(result);
  const total = Number(result && result.totalMarks) || Number(q && q.marks) || 0;
  if (m === null || !(total > 0)) return false;
  const kc = result._keyCheck;
  if (kc === 'mismatch') return m > total / 2 + 1e-9;
  if (kc === 'match') return m <= total / 2 + 1e-9;
  return false; // 'skip' (no key, or not comparable) — and finalAnswerCorrect alone — never triggers
}

/** Words a grader uses when part of an answer was hard to read (not "unclear reasoning"). Case-insensitive. */
const LEGIBILITY_WORDS = /illegib|not (?:clearly |fully )?legible|hard to read|difficult to read|(?:can ?not|can't|could ?not|couldn't|unable to) (?:be )?(?:clearly |fully )?read|smudg|blurr|faint(?:ly)? (?:written|writing|visible)|unclear (?:handwriting|writing|digit|sign|entry|entries|number|symbol|figure|value)|(?:handwriting|writing|digit|sign|entry|number|symbol) (?:is |was )?(?:unclear|ambiguous)/i;

/** (c) Run 1 graded it but says part of it was hard to read. */
function legibilityTrigger(result) {
  if (gradedMarksOf(result) === null) return false;
  const texts = [result.teacherNote, result.mistakeSummary];
  for (const s of Array.isArray(result.annotatedSteps) ? result.annotatedSteps : []) texts.push(s && s.teacherAnnotation, s && s.studentWork);
  return texts.some((t) => typeof t === 'string' && LEGIBILITY_WORDS.test(t));
}

/** The triggers from run 1's result: ['key'] / ['legibility'] / both / []. */
function resultTriggers(q, result) {
  const out = [];
  if (keyTrigger(q, result)) out.push('key');
  if (legibilityTrigger(result)) out.push('legibility');
  return out;
}

module.exports = {
  C12_CONSENSUS_MIN_MARKS, C12_CONSENSUS_MAX_GAP, C12_CONSENSUS_WORKLOAD, RUN3_MIN_MS, LATE_MIN_MS, EARLY_MIN_MS, MAX_RUN2_CALLS, MAX_RUN3_CALLS, CONSENSUS_MAX_MARKS_PER_CALL, PAGE_UNKNOWN_MIN_MARKS, LEGIBILITY_WORDS,
  consensusDisabled, isConsensusEligible, isObjectiveQuestion, objectiveResult, gradedMarksOf, decide,
  flaggedPagesOf, sanitisePageQuality, pageTrigger, keyTrigger, legibilityTrigger, resultTriggers,
};
