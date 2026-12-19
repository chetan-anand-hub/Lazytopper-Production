// src/pages/tutor/tutorRoundTrip.ts
// Stage-2 round-trip helpers (Flow v2 §3-A). Deep-links the tutor OUT to C&I /
// Practice (with returnTo so the student comes back to the SAME /tutor thread),
// matches a returning graded sessionRecord against the pending marker, and composes
// the reframed return-opener (D-TUT-6) from that record.
//
// The tutor NEVER grades (D-TUT-8): the return-opener's numbers come straight from
// the durable sessionRecord written by C&I/Practice; this module only READS + phrases.

import type { SessionRecord, SessionPerQuestionPayload } from "../../services/sessionRecords";
import type { CheckSolutionAnnotatedStep, WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import type { PracticeAttempt } from "../../services/practiceInsights";
import type { TutorPendingMarker } from "../../services/tutorSessionStore";
import type { TutorMistakeGroup, TutorPracticeItem, TutorReturnedStep, TutorReturnedWork } from "../../ai/tutorClient";
import { mistakeGroupOf as displayGroupOf } from "../../lib/mistakeDisplay";
// SCORECARD-MI-1 PR-2 (H6/H8) — the openers name the owner's groups through the ONE display
// module (a pure module: this file stays free of runtime dependencies beyond it).
import {
  entryMarksLost,
  groupCounts,
  groupMarks,
  isGradedQuestion,
  isWithdrawnStatus,
} from "../../lib/mistakeDisplay";
import { SCORECARD_REVIEW_PARAM } from "./scorecardReviewHref";

/** Encode a query object into a `?a=b` suffix (URLSearchParams — safe-encodes). */
function query(params: Record<string, string | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/**
 * Deep-link to Check & Improve for the upload-a-question flow (GAP-1 MVP = deep-link,
 * the student uploads as today; C&I does not accept a pre-loaded question). `topic`
 * is a cosmetic breadcrumb hint; `returnTo` brings the student back to the tutor thread.
 */
export function buildCheckImproveRoundTripHref(args: { returnTo: string; topicSlug?: string }): string {
  return `/check-improve${query({ topic: args.topicSlug, source: "tutor", returnTo: args.returnTo })}`;
}

/**
 * Deep-link to QUICK PRACTICE, concept-filtered, for the "Practise this" round-trip
 * (Fix 1 — the worksheet BUILDER killed the loop; Quick Practice keeps it). Mirrors the
 * EXACT route + param shape the Topic Hub's concept-row uses (buildDesktopConceptPracticePath
 * → `/practice/:grade/:subject` with `topic`/`focus`/`subtopicHint`), so PracticePage
 * auto-builds a ready, concept-scoped set on arrival. Quick Practice writes per-question
 * `practiceInsights/{uid}/attempts` (the return-detection stream — NOT a sessionRecord).
 *
 * Carries the concept `focus` ONLY — NOT a mark-band (D-TUT-7 wants the CONCEPT the student
 * misses, not a mark filter). `source`/`returnTo` are plain string params PracticePage reads
 * (kept a raw string here, decoupled from the desktop DesktopActionSource enum).
 *
 * [FU-TUTOR-BACKLABEL-COUNT] (owed from Stage 2): also carries `backLabel` (so Practice's back
 * button reads "Back to your tutor" instead of a generic default) and a short `count` (the
 * tutor offers "a couple on this" — a small, honest set the student can extend in Practice).
 * Both are params PracticePage already reads (backLabel + count).
 */
export function buildQuickPracticeRoundTripHref(args: {
  returnTo: string;
  subject: "maths" | "science" | "";
  topicKey: string;
  concept?: string;
  grade?: string;
  backLabel?: string;
  count?: number;
}): string {
  const grade = args.grade || "10";
  const subject = args.subject === "science" ? "Science" : "Maths";
  return `/practice/${grade}/${subject}${query({
    topic: args.topicKey,
    focus: args.concept,
    subtopicHint: args.concept,
    source: "tutor",
    returnTo: args.returnTo,
    backLabel: args.backLabel,
    // TUTOR-FIX-2 [FU-PRACTICE-COUNT-PASSTHROUGH] — always a count: the student's stated number,
    // else 2 ("a couple"), capped at 10, so the set matches what the tutor promised.
    count: String(quickPracticeCount(args.count)),
  })}`;
}

/** The overlay set size: a whole number 1..10, default 2. */
export function quickPracticeCount(count: unknown): number {
  const n = typeof count === "number" && Number.isFinite(count) ? Math.floor(count) : NaN;
  if (!(n >= 1)) return 2;
  return Math.min(10, n);
}

/**
 * Find the graded record the tutor is waiting on: the NEWEST record whose surface
 * matches the marker, graded strictly after departure, and overlapping the marker's
 * topic (or questionId, or an empty/mixed topic set). Returns null if none yet (the
 * student hasn't completed) — the caller keeps the pending marker and offers a resume.
 */
export function matchReturningRecord(
  records: SessionRecord[],
  pending: TutorPendingMarker,
): SessionRecord | null {
  const candidates = records
    .filter((r) => r.surface === pending.surface && typeof r.gradedAt === "number" && r.gradedAt > pending.departureTs)
    .filter((r) => {
      const topicOverlap =
        (r.topicKeys || []).includes(pending.topicKey) || (r.topicKeys || []).length === 0;
      const qOverlap = !!pending.questionId && (r.questionIds || []).includes(pending.questionId);
      return topicOverlap || qOverlap;
    })
    .sort((a, b) => b.gradedAt - a.gradedAt);
  return candidates[0] ?? null;
}

/**
 * The PRACTICE leg's returning attempts (Fix 1): Quick Practice writes per-question
 * `practiceInsights` attempts, NOT a graded sessionRecord. Select the ones logged after
 * departure whose canonical topicKey matches the marker's. `canonicalSlugMatches` is the
 * caller's guard (it lives in canonicalTopicSlug.ts); this module stays pure/testable by
 * taking the already-filtered set — the hook does the timestamp query + slug match.
 */
export function matchReturningAttempts(
  attempts: PracticeAttempt[],
  pending: TutorPendingMarker,
  slugMatches: (a: string, b: string) => boolean,
): PracticeAttempt[] {
  return attempts.filter(
    (a) =>
      typeof a.timestamp === "number" &&
      a.timestamp > pending.departureTs &&
      slugMatches(a.topicKey, pending.topicKey),
  );
}

/**
 * The SessionRecord surface a "practice" marker's session is written under.
 *
 * These are TWO DIFFERENT VOCABULARIES and the gap between them is deliberate, not a
 * typo to tidy up:
 *   · `TutorPendingMarker.surface` = "practice"       — the tutor's own route-out vocabulary;
 *   · `SessionRecord.surface`      = "quick-practice" — the SessionSurface contract's.
 * The marker is LIVE, PERSISTED state (tutorSessions/{uid}/topics/{topicKey}) in real
 * student threads, so renaming its value would strand every in-flight round-trip mid-flight.
 * The map goes here instead. `matchReturningRecord`'s bare `r.surface === pending.surface`
 * can therefore NEVER match a QP record — hence this separate matcher.
 */
const PRACTICE_RECORD_SURFACE = "quick-practice";

/**
 * The PRACTICE leg's returning graded RECORD (the richer of the two practice sources —
 * see `composePracticeRecordReturnOpener`). Mirrors `matchReturningRecord` with two
 * deliberate differences:
 *
 *  1. the surface MAP above (marker "practice" → record "quick-practice");
 *  2. topic overlap compares through the caller's `slugMatches`, NOT raw `includes` —
 *     QP stores `resolveCanonicalSlug(topicSlug)` while the marker carries the tutor's
 *     own topicKey, and comparing raw strings silently matches nothing
 *     ([FU-PROG-TOPIC-KEY-MISMATCH]). Same guard the attempts leg already takes.
 *
 * An EMPTY `topicKeys` is NOT treated as a wildcard here (it is in `matchReturningRecord`,
 * where a multi-topic C&I paper legitimately resolves to none). A QP record's topic comes
 * from the route the tutor itself chose, so empty means slug resolution failed — matching
 * on it would be a guess. It falls through to the attempts leg instead, which is honest.
 * Pure — the caller supplies the records + the matcher.
 */
export function matchReturningPracticeRecord(
  records: SessionRecord[],
  pending: TutorPendingMarker,
  slugMatches: (a: string, b: string) => boolean,
): SessionRecord | null {
  if (pending.surface !== "practice") return null;
  const candidates = records
    .filter((r) => r.surface === PRACTICE_RECORD_SURFACE)
    .filter((r) => typeof r.gradedAt === "number" && r.gradedAt > pending.departureTs)
    .filter((r) => {
      const topicOverlap = (r.topicKeys || []).some((k) => slugMatches(k, pending.topicKey));
      const qOverlap = !!pending.questionId && (r.questionIds || []).includes(pending.questionId);
      return topicOverlap || qOverlap;
    })
    .sort((a, b) => b.gradedAt - a.gradedAt);
  return candidates[0] ?? null;
}

/** The reframed return-opener (D-TUT-6): name the marks, collapse to one root cause,
 *  separate method from presentation, hand back the choice. All facts from the record. */
export interface ReturnOpener {
  text: string;
  follow?: { label: string; send: string };
}

/** TUTOR-FIX-2 T6 — "that Real Numbers sheet", or the neutral "your sheet" when the opener has
 *  no chapter it can honestly name (an empty label). */
function thatRef(label: string, noun: string): string {
  return label && label.trim() ? `that ${label} ${noun}` : `your ${noun}`;
}

/**
 * TUTOR-FIX-2 T6 — the chapter label a return opener may use for a RETURNED record: the record's
 * OWN chapter(s), never the tutor's when they differ (live defect: the tutor on Trigonometry
 * labelled a returned quadratic sheet "that Trigonometry sheet").
 *   · the record's one chapter IS the tutor's → the tutor's own label (unchanged copy);
 *   · one or two other chapters → their names ("Quadratic Equations", "A and B");
 *   · no chapter, a mixed paper, or more than two → "" (the opener says "your sheet", no claim).
 * Matching (`matchReturningRecord`) is unchanged — this only decides the words. PURE: the
 * caller supplies the name lookup and the canonical slug matcher.
 */
export function returnedRecordLabel(
  record: Pick<SessionRecord, "topicKeys">,
  tutor: { topicKey: string; topicLabel: string },
  nameOf: (topicKey: string) => string | null,
  slugMatches: (a: string, b: string) => boolean = (a, b) => a === b,
): string {
  const keys: string[] = [];
  for (const k of record.topicKeys || []) {
    const key = String(k || "").trim();
    if (!key) continue;
    if (key.startsWith("mixed:")) return "";
    if (!keys.some((seen) => slugMatches(seen, key))) keys.push(key);
  }
  if (keys.length === 0 || keys.length > 2) return "";
  if (keys.length === 1 && tutor.topicKey && slugMatches(keys[0], tutor.topicKey)) return tutor.topicLabel;
  const names = keys.map((k) =>
    tutor.topicKey && slugMatches(k, tutor.topicKey) ? tutor.topicLabel : nameOf(k),
  );
  if (names.some((n) => !n || !n.trim())) return "";
  return names.join(" and ");
}

/** Trim a grader annotation to one sentence's worth of opener copy — the tutor quotes
 *  the marker, it does not paste a paragraph. Never rewords: truncation only, so the
 *  words in the opener stay the grader's own. */
function shortAnnotation(raw: string): string {
  const clean = String(raw || "").replace(/\s+/g, " ").trim();
  if (clean.length <= 140) return clean;
  const cut = clean.slice(0, 140);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  return (lastStop > 60 ? cut.slice(0, lastStop) : cut.trimEnd()) + "…";
}

/** How a faulty step reads in the opener. `missing` is a step never written, which is a
 *  different fact from one written wrongly — the copy must not conflate them. (A v2
 *  `unattempted` or crossed-out `withdrawn` step never reaches here: it is not a fault and is
 *  never quoted — see `isQuotableFault`.) */
function stepFaultPhrase(status: CheckSolutionAnnotatedStep["status"]): string {
  if (status === "missing") return "never got written";
  if (status === "partial") return "only half landed";
  return "is where it turned";
}

/**
 * SCORECARD-MI-1 PR-2 (H8) — superseded by owner ruling 2026-10-05 (taxonomy and wording).
 * A step the opener may quote as WHERE IT WENT WRONG:
 *   - never a crossed-out (`withdrawn`) attempt — struck work is not the answer and is never
 *     quoted as its fault (B8);
 *   - never a v2 `unattempted` step — not attempted is never a mistake, so it is not phrased as
 *     a fault ("is where it turned" would say the student got it wrong);
 *   - never a correct step, and only one with a real annotation to quote.
 */
function isQuotableFault(step: CheckSolutionAnnotatedStep): boolean {
  if (step.status === "correct") return false;
  if (isWithdrawnStatus(step.status) || step.status === "unattempted") return false;
  return !!String(step.teacherAnnotation || "").trim();
}

/** The first QUOTABLE faulty step (`isQuotableFault`), in question then step order — read
 *  straight off a `WorksheetGradeResponse.results` array. Questions that were not graded
 *  (could not be read, option unread, answer does not match) are skipped. null → no quotable
 *  fault. The C&I overlay leg has the response in-hand (Option 2b), so it reads it directly;
 *  `firstFaultyStep` wraps this for the QP payload leg. */
function firstFaultyStepInResults(
  results: WorksheetQuestionGrade[] | undefined | null,
): { qNumber: number; step: CheckSolutionAnnotatedStep } | null {
  const sorted = [...(results || [])].sort((a, b) => a.qNumber - b.qNumber);
  for (const r of sorted) {
    if (!isGradedQuestion(r) || !r.annotatedSteps?.length) continue;
    const steps = [...r.annotatedSteps].sort((a, b) => a.stepNumber - b.stepNumber);
    for (const step of steps) {
      if (!isQuotableFault(step)) continue;
      return { qNumber: r.qNumber, step };
    }
  }
  return null;
}

/** The biggest loss on a record, in the owner's groups (H6). */
type RootLoss = "knowledge" | "technique" | "careless" | "notAttempted" | null;

/**
 * SCORECARD-MI-1 PR-2 (H6) — superseded by owner ruling 2026-10-05 (taxonomy and wording;
 * marks not counts). The ONE root-cause read every opener uses, replacing the pre-ruling
 * "method (conceptual + calculation) vs presentation-led (presentation + silly)" split, which
 * filed a calculation slip as a method fault and a silly slip as presentation:
 *   - knowledge gap = conceptual; exam technique = presentation; careless = calculation + silly
 *     (lib/mistakeDisplay groups);
 *   - in MARKS when the record carries v2 marks (`marksLostByType`, H10), else in counts;
 *   - not attempted (marks only) is its own answer, never a mistake;
 *   - ties go to the group shown first (knowledge, technique, careless); null when nothing is named.
 */
function dominantLoss(record: SessionRecord): RootLoss {
  const marks = entryMarksLost(record);
  const g = marks
    ? groupMarks(marks)
    : { ...groupCounts(record.fourType || { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }), notAttempted: 0 };
  const order: Array<Exclude<RootLoss, null>> = ["knowledge", "technique", "careless", "notAttempted"];
  let best: RootLoss = null;
  let bestN = 0;
  for (const k of order) {
    const n = Number(g[k]) || 0;
    if (n > bestN) {
      best = k;
      bestN = n;
    }
  }
  return best;
}

/** The opener's root-cause clause + the hand-back, phrased for the biggest loss (H6). */
function rootCauseFor(record: SessionRecord, marks: string): { rootCause: string; fix: string } {
  switch (dominantLoss(record)) {
    case "technique":
      // Exam technique is NOT a weakness (MI doctrine) — say so plainly.
      return {
        rootCause: `and the ${marks} came off the presentation, not your maths`,
        fix: `You know this; it's the finish costing you. Want to tighten just the write-up, or something else?`,
      };
    case "careless":
      // Careless is NOT a weakness either — the student already knows this.
      return {
        rootCause: `and the ${marks} slipped in the working — the approach was right, the checking let them go`,
        fix: `You already know this. Want to slow down on just that, or something else?`,
      };
    case "knowledge":
      return {
        rootCause: `and the ${marks} came off the method itself — the setup needs a tweak`,
        fix: `Want to fix just that, or something else?`,
      };
    case "notAttempted":
      // Not attempted is never a mistake — it is marks still on the table.
      return {
        rootCause: `and the ${marks} were on work you didn't attempt — that's not a mistake, just marks still on the table`,
        fix: `Want to try that part together, or something else?`,
      };
    default:
      return { rootCause: `and ${marks} slipped`, fix: `Want to go through it, or something else?` };
  }
}

/** The first quotable faulty step for the QP RECORD leg, off the persisted payload.
 *  Unchanged behaviour — delegates to `firstFaultyStepInResults`. */
function firstFaultyStep(
  payload: SessionPerQuestionPayload,
): { qNumber: number; step: CheckSolutionAnnotatedStep } | null {
  return firstFaultyStepInResults(payload.response?.results);
}

/**
 * The PRACTICE return-opener, RECORD leg (this FU — closing the gap between the two
 * round-trip legs). Quick Practice now writes its own durable, NON-COUNTING session
 * record (#436) whose `perQuestionRef` payload carries the SAME grader's per-step
 * detail C&I's opener already reads — `status`, `teacherAnnotation`, `mistakeType`,
 * `correctedWorking` — because QP's written-working path runs the SAME grader. So the
 * tutor can finally name WHERE it went wrong on the practice leg, not just how many.
 *
 * Returns null — deliberately, rather than a thinner opener — whenever the record
 * cannot beat the marks-only line. The caller then falls back to
 * `composePracticeReturnOpener` (the attempts leg), which stays the honest floor:
 *
 *   · MCQ-only session → a bare click shows NO reasoning, so there are no
 *     `annotatedSteps` and no `mistakeSummary` to read (D-PROG-2's shipped invariant).
 *     There is nothing richer to say and we do not manufacture it.
 *   · no quotable faulty step → same rule.
 *   · a record with no marks → same rule.
 *
 * NEVER quotes a step's MARKS. On an `objective` question the grader zeroes every
 * per-step mark BY DESIGN (the whole mark lives at answer level, PR-348/#445) — so a
 * step's "0 marks" is a clamp artifact, not a student who scored nothing. The
 * annotations stay real and quotable either way, which is exactly what the C&I and
 * worksheet views already do (suppress the mark chip, keep the annotation).
 *
 * Read-only (D-TUT-8): every number and every quoted word comes from the record /
 * payload Practice itself wrote. The tutor never grades and never paraphrases a grade.
 */
export function composePracticeRecordReturnOpener(
  record: SessionRecord,
  payload: SessionPerQuestionPayload | null,
  topicLabel: string,
): ReturnOpener | null {
  const awarded = typeof record.marksAwarded === "number" ? record.marksAwarded : null;
  const total = typeof record.marksTotal === "number" ? record.marksTotal : null;
  if (awarded == null || total == null || total <= 0) return null;

  const lost = Math.max(0, total - awarded);

  // A clean set, with real working behind it — worth saying, because "the method held
  // up" is a fact here (every step was marked correct), not a compliment we invented.
  if (lost === 0) {
    const hasWorking = (payload?.response?.results || []).some(
      (r) => isGradedQuestion(r) && !!r.annotatedSteps?.length,
    );
    if (!hasWorking) return null; // MCQ-only clean set — the attempts line already says this.
    return {
      text: `${awarded} out of ${total} on ${topicLabel} — clean, every one, and the working held up step for step. That's landing now. Want a harder one to stretch on, or leave it here?`,
      follow: { label: "A harder one", send: "Give me a harder one to try." },
    };
  }

  if (!payload) return null;
  const fault = firstFaultyStep(payload);
  if (!fault) return null; // No visible reasoning to point at → the marks-only line is the honest one.

  const { qNumber, step } = fault;
  const marks = `${lost} mark${lost === 1 ? "" : "s"}`;

  // H6 — one root cause, in the owner's groups (marks when the record has them): rootCauseFor.
  const { rootCause, fix } = rootCauseFor(record, marks);

  const where = `On Q${qNumber}, step ${step.stepNumber} — "${step.description}" — ${stepFaultPhrase(step.status)}: ${shortAnnotation(step.teacherAnnotation)}`;

  return {
    text: `You scored ${awarded} out of ${total} on that ${topicLabel} set, ${rootCause}. ${where} ${fix}`,
    follow: {
      label: "Go through that step",
      send: `Let's go through Q${qNumber}, step ${step.stepNumber}: ${step.description}`,
    },
  };
}

/**
 * The CHECK & IMPROVE overlay's RICH return-opener (build lane — the tutor sees the graded
 * work). `composePracticeRecordReturnOpener` re-flavoured for the C&I surface: QP and C&I run
 * the SAME grader, so the `WorksheetGradeResponse.results` shape is identical and the same
 * `firstFaultyStep` + four-type doctrine apply. Two differences only: the lead copy ("the board
 * marked … sheet" vs "you scored … set") and the clean-set line.
 *
 * Takes the graded `WorksheetGradeResponse` IN-HAND (Option 2b — it is already in the C&I page's
 * `wsResult` state at overlay close and rides the same `onClose` channel as the question), so
 * there is NO cloud re-read and it survives an honest-failure persist skip (report §1). The
 * marks/four-type come from the freshly-built `SessionRecord`; every quoted word comes from the
 * grader's own annotation (`shortAnnotation` truncates, never rewords) — the tutor NEVER grades
 * (D-TUT-8).
 *
 * Returns null — deliberately, so the caller falls back to the UNCHANGED thin `composeReturnOpener`
 * (the honest floor) — whenever the response cannot beat the marks-only line: no marks / total ≤ 0
 * (couldn't-read sheet), a clean set with no legible working (MCQ-only), or no quotable faulty step
 * (MCQ-only / blank annotations). NEVER quotes a step's marks (an objective step's 0 is a clamp
 * artifact, PR-348/#445 — the annotation is quotable, the mark is not).
 */
export function composeCheckImproveRichReturnOpener(
  record: SessionRecord,
  response: WorksheetGradeResponse | null | undefined,
  topicLabel: string,
): ReturnOpener | null {
  const awarded = typeof record.marksAwarded === "number" ? record.marksAwarded : null;
  const total = typeof record.marksTotal === "number" ? record.marksTotal : null;
  if (awarded == null || total == null || total <= 0) return null;

  const lost = Math.max(0, total - awarded);

  // A clean sheet with real working behind it — worth saying, because "the working held up"
  // is a fact here (every step marked correct), not a compliment we invented.
  if (lost === 0) {
    const hasWorking = (response?.results || []).some(
      (r) => isGradedQuestion(r) && !!r.annotatedSteps?.length,
    );
    if (!hasWorking) return null; // MCQ-only clean sheet — the thin opener already says this.
    return {
      text: `${awarded} out of ${total} on ${thatRef(topicLabel, "sheet")} — clean, and the working held up step for step. That's landing now. Want a harder one to stretch on, or leave it here?`,
      follow: { label: "A harder one", send: "Give me a harder one to try." },
    };
  }

  const fault = firstFaultyStepInResults(response?.results);
  if (!fault) return null; // No visible reasoning to point at → the marks-only line is the honest one.

  const { qNumber, step } = fault;
  const marks = `${lost} mark${lost === 1 ? "" : "s"}`;

  // H6 — one root cause, in the owner's groups (marks when the record has them): rootCauseFor.
  const { rootCause, fix } = rootCauseFor(record, marks);

  const where = `On Q${qNumber}, step ${step.stepNumber} — "${step.description}" — ${stepFaultPhrase(step.status)}: ${shortAnnotation(step.teacherAnnotation)}`;

  return {
    text: `The board marked ${thatRef(topicLabel, "sheet")} ${awarded} out of ${total}, ${rootCause}. ${where} ${fix}`,
    follow: {
      label: "Go through that step",
      send: `Let's go through Q${qNumber}, step ${step.stepNumber}: ${step.description}`,
    },
  };
}

/**
 * ★ THE §6.3 PER-STEP DIGEST GATE (eval-gated — build spec §2 Seam 3).
 *
 * The digest lets the tutor say what was RIGHT ("your ratio and substitution held up"), not only
 * the ONE faulty step the opener names — but more correct-step structure is more surface for the
 * model to OVER-READ. Per the spec it ships ONLY once a LIVE rubric-2 eval shows the model stays
 * grounded WITH it; if it tempts invention, the build falls back to question-only.
 *
 * ON as of the live rubric-2 eval (REPORT_tutor_graded_context_halfB_eval_2026-07-18.md): run against
 * the real Gemini 2.5 Flash tutor, 12/12 digest-ON runs stayed grounded — zero invented steps, zero
 * grade contradictions, including the clean-sheet invent-a-mistake trap and the described-image rail.
 * The eval also showed the digest REMOVES a risk the question-only path leaves open: without it the
 * model re-derives and ASSUMES which steps were right; with it, it states what held up from the
 * `status` list. So the flag ships ON. [FU-TUTOR-RETURNED-WORK-DIGEST] resolved.
 *
 * Kept as a single flag so the fallback stays one line: set it back to `false` to revert to
 * question-only (the honest floor is unchanged either way — the opener still names the faulty step).
 */
export const RETURNED_WORK_DIGEST_ENABLED = true;

/**
 * Build the one-shot `returnedWork` model-context object handed to `callTutor` on the return turn
 * (Piece 1 + the §6.3 digest). Pulls the verbatim question (quotable CONTEXT, never a student turn)
 * and — when the digest flag is on — a compact per-step status digest (`{q,n,description,status}`
 * only: NO marks, NO free text) from the graded response. An image-only question carries no text
 * (there is no image channel to the tutor model — text-only MVP); it is flagged so the prompt
 * DESCRIBES it and never transcribes it. Returns null when there is nothing usable to send (a
 * bare pre-grade escape), so the ref clears itself.
 */
export interface TutorReturnedWorkInput {
  question?: { text: string; imageBase64: string | null };
  response?: WorksheetGradeResponse | null;
  includeDigest?: boolean;
}
export function buildReturnedWork({
  question,
  response,
  includeDigest,
}: TutorReturnedWorkInput): TutorReturnedWork | null {
  const text = (question?.text || "").trim();
  const hasImageQuestion = !text && !!question?.imageBase64;

  const steps: TutorReturnedStep[] = [];
  if (includeDigest) {
    const results = [...(response?.results || [])].sort((a, b) => a.qNumber - b.qNumber);
    for (const r of results) {
      // H8 — a question that was not graded says nothing about the work, and a crossed-out
      // (withdrawn) step is not part of the answer: neither reaches the model.
      if (!isGradedQuestion(r) || !r.annotatedSteps?.length) continue;
      const objective = r.objective === true;
      for (const s of [...r.annotatedSteps].sort((a, b) => a.stepNumber - b.stepNumber)) {
        if (isWithdrawnStatus(s.status)) continue;
        const description = String(s.description || "").trim();
        if (!description) continue;
        const step: TutorReturnedStep = { q: r.qNumber, n: s.stepNumber, description, status: s.status };
        // TUTOR-MI-FIX-1 S2 - the student's working, the step's marks + the grader's note, and the owner group.
        const work = boundedText(s.studentWork, MAX_STEP_WORK);
        if (work) step.work = work;
        const awarded = Number(s.marksAwarded);
        const max = typeof s.marksAvailable === "number" ? s.marksAvailable : awarded + Number(s.marksDeducted);
        if (!objective && Number.isFinite(awarded) && Number.isFinite(max) && max > 0 && awarded >= 0 && awarded <= max) {
          step.awarded = awarded;
          step.max = max;
        }
        const note = boundedText(s.teacherAnnotation, 200);
        if (note) step.note = note;
        const group = mistakeGroupOf(s.mistakeType);
        if (group) step.type = group;
        steps.push(step);
      }
    }
  }

  if (!text && !hasImageQuestion && steps.length === 0) return null;
  const out: TutorReturnedWork = {};
  if (text) out.question = text;
  if (hasImageQuestion) out.hasImageQuestion = true;
  if (steps.length) out.steps = trimStepWork(steps);
  // One question handed over (a scorecard hop): its board marks, unless objective (0-or-full on the answer).
  const only = includeDigest && (response?.results || []).length === 1 ? response!.results[0] : null;
  if (only && steps.length && isGradedQuestion(only) && only.objective !== true) {
    const total = Number(only.totalMarks);
    const awarded = Number(only.marksAwarded);
    if (Number.isFinite(total) && total > 0 && Number.isFinite(awarded) && awarded >= 0 && awarded <= total) out.marks = { awarded, total };
  }
  return out;
}

/** TUTOR-MI-FIX-1 S2 - bounds: one step's working, and all working together (the server re-caps both). */
export const MAX_STEP_WORK = 300;
export const MAX_TOTAL_WORK = 1500;

/** The owner group of a grader mistake type (MI rules 13 Dec); null for none / unknown. */
export function mistakeGroupOf(t: unknown): TutorMistakeGroup | null {
  // The ONE grouping lives in lib/mistakeDisplay (guard G4); the tutor wire names "technique" examTechnique.
  const g = displayGroupOf(t);
  if (!g) return null;
  return g.key === "technique" ? "examTechnique" : g.key;
}

function boundedText(v: unknown, max: number): string {
  const t = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}\u2026` : t;
}

/** Keeps the working of the steps that LOST marks first when the total budget runs out (those are the
 *  ones the tutor explains); a correct step's working is dropped before a faulty one's. */
function trimStepWork(steps: TutorReturnedStep[]): TutorReturnedStep[] {
  let budget = MAX_TOTAL_WORK;
  const order = steps.map((_s, i) => i).sort((a, b) => Number(steps[a].status === "correct") - Number(steps[b].status === "correct") || a - b);
  const keep = new Set<number>();
  for (const i of order) {
    const w = steps[i].work;
    if (!w) continue;
    if (w.length <= budget) {
      keep.add(i);
      budget -= w.length;
    }
  }
  return steps.map((s, i) => {
    if (!s.work || keep.has(i)) return s;
    const { work: _w, ...rest } = s;
    void _w;
    return rest;
  });
}

/**
 * The PRACTICE return-opener (Fix 1 / D-TUT-6). Composed from `practiceInsights` attempts
 * — which carry per-question correctness + marks but NO fourType breakdown — so it names
 * how the set went honestly and hands back the choice, WITHOUT inventing a method-vs-
 * presentation split it cannot know (that split is C&I's, from the grader). Read-only:
 * the tutor never computes a grade (D-TUT-8); these numbers come from Practice's own writes.
 */
export function composePracticeReturnOpener(
  attempts: PracticeAttempt[],
  topicLabel: string,
  handback?: { items: TutorPracticeItem[] } | null,
): ReturnOpener {
  const n = attempts.length;
  // TUTOR-PRACTICE-RETURN-1 — what the student did in the panel (in memory): the wrong picks are NAMED
  // ("You chose C"), as the scorecard opener does, and typed working that nobody marked is said to be unmarked.
  const items = handback?.items || [];
  const picks = practicePickLine(items);
  const unmarked = unmarkedWorkLine(items);
  const extra = `${picks}${unmarked}`;
  if (n === 0) {
    if (extra) {
      return {
        text: `You're back from practising ${topicLabel}.${extra} Want to go through ${unmarked ? "your working" : "it"} together?`,
        follow: { label: "Go through them", send: "Yes, let's go through what I did on that set." },
      };
    }
    return {
      text: `You're back from practising ${topicLabel}. How did it go — want to work through any that tripped you?`,
      follow: { label: "Go through one", send: "Yes, let's go through one I got stuck on." },
    };
  }
  const correct = attempts.filter((a) => a.correct).length;
  if (correct >= n) {
    return {
      text: `${correct} out of ${n} — clean, every one. That's landing now.${unmarked} Want a harder one to stretch on, or leave it here?`,
      follow: { label: "A harder one", send: "Give me a harder one to try." },
    };
  }
  const missed = n - correct;
  return {
    text: `You got ${correct} of ${n} on that set — ${missed} slipped.${extra} Want to go through the ${missed === 1 ? "one" : "ones"} that got away, together?`,
    follow: { label: "Go through them", send: "Yes, let's go through the ones I missed." },
  };
}

/** TUTOR-PRACTICE-RETURN-1 — a graded-record opener, with the wrong picks and any unmarked working named just
 *  before its closing question (or at the end). Unchanged when there is nothing to add, or the opener already
 *  names a pick. */
export function withPracticePicks(opener: ReturnOpener, items: readonly TutorPracticeItem[]): ReturnOpener {
  const extra = `${/you chose/i.test(opener.text) ? "" : practicePickLine(items)}${unmarkedWorkLine(items)}`.trim();
  if (!extra) return opener;
  const at = opener.text.lastIndexOf(" Want ");
  const text = at > 0 ? `${opener.text.slice(0, at)} ${extra}${opener.text.slice(at)}` : `${opener.text} ${extra}`;
  return { ...opener, text };
}

/** " On Q1 you chose C — the key is A." (at most two named; the rest are counted). "" when no wrong pick. */
export function practicePickLine(items: readonly TutorPracticeItem[]): string {
  const wrong = items.filter((i) => i.pick && i.correct === false);
  if (wrong.length === 0) return "";
  const letter = (label?: string) => {
    const m = /^\(([a-z])\)/.exec(label || "");
    return m ? m[1].toUpperCase() : "";
  };
  const named = wrong.slice(0, 2).map((i) => {
    const p = letter(i.pick) || `"${i.pick}"`;
    const k = letter(i.key);
    return `on Q${i.q} you chose ${p}${k ? ` — the key is ${k}` : ""}`;
  });
  const more = wrong.length > 2 ? `, and ${wrong.length - 2} more` : "";
  const line = named.join("; ");
  return ` ${line.charAt(0).toUpperCase()}${line.slice(1)}${more}.`;
}

/** " Your working on Q1 hasn't been marked yet — I can go through it with you, or Answer Checker can mark it."
 *  "" when every piece of typed working was marked (or there was none). Never a grade of our own. */
export function unmarkedWorkLine(items: readonly TutorPracticeItem[]): string {
  const list = (qs: string[]) => (qs.length === 1 ? qs[0] : `${qs.slice(0, -1).join(", ")} and ${qs[qs.length - 1]}`);
  const typed = items.filter((i) => i.work && i.workMarked !== true).map((i) => `Q${i.q}`);
  // TUTOR-PRACTICE-PHOTO-1 - an uploaded photo the tutor cannot see: say so, never pretend to read it.
  const photos = items.filter((i) => i.uploaded && !i.work && i.workMarked !== true).map((i) => `Q${i.q}`);
  let out = "";
  if (typed.length) {
    out += ` I can see the working you typed on ${list(typed)} — it hasn't been marked yet. I can go through it with you, or Answer Checker can mark it.`;
  }
  if (photos.length) {
    out += ` You uploaded a photo of your working on ${list(photos)} — it hasn't been marked yet, and I can't see photos. Finish the set to get it marked, or Answer Checker can mark it; then I can go through it with you.`;
  }
  return out;
}

export function composeReturnOpener(
  record: SessionRecord,
  topicLabel: string,
  surface: "check-improve" | "worksheet" = "check-improve",
): ReturnOpener {
  const awarded = typeof record.marksAwarded === "number" ? record.marksAwarded : null;
  const total = typeof record.marksTotal === "number" ? record.marksTotal : null;
  const source = surface === "worksheet" ? "practice set" : "sheet";
  const lead = surface === "worksheet" ? "You scored" : "Okay — the board marked it";

  // Honest fallback when the record carries no marks (e.g. a couldn't-read sheet).
  if (awarded == null || total == null || total <= 0) {
    return {
      text: `You're back with your graded ${topicLabel ? `${topicLabel} ` : ""}${source}. Want to go through where it slipped, together?`,
      follow: { label: "Go through it", send: "Yes, let's go through where it slipped." },
    };
  }

  const lost = Math.max(0, total - awarded);
  if (lost === 0) {
    return {
      text: `${awarded} out of ${total} — clean${surface === "worksheet" ? ", every one" : ""}. The method and the presentation both held up. Want a harder one to stretch on, or leave it here?`,
      follow: { label: "A harder one", send: "Give me a harder one to try." },
    };
  }

  // H6 — the biggest loss in the owner's groups (marks when the record has them; dominantLoss).
  const n = `${lost} mark${lost === 1 ? "" : "s"}`;
  let rootCause: string;
  let fix: string;
  switch (dominantLoss(record)) {
    case "technique":
      // Not the maths — exam technique. It is NOT a weakness (MI doctrine).
      rootCause = `and here's the thing: the ${n} came off the presentation, not your maths — the method held up.`;
      fix = `You know this; it's the finish costing you. Want to nail just the write-up, or something else?`;
      break;
    case "careless":
      // Careless is NOT a weakness either — the student already knows this.
      rootCause = `the ${n} slipped in the working — the approach was right, the checking let them go.`;
      fix = `You already know this. Want to slow down on just that, or something else?`;
      break;
    case "knowledge":
      rootCause = `the ${n} came off the method itself — the setup needs a tweak.`;
      fix = `Want to fix just that, or something else?`;
      break;
    case "notAttempted":
      // Not attempted is never a mistake.
      rootCause = `the ${n} were on work you didn't attempt — that's not a mistake, just marks still on the table.`;
      fix = `Want to try that part together, or something else?`;
      break;
    default:
      rootCause = `you dropped ${lost} of ${total}.`;
      fix = `Want to go through where, or something else?`;
  }

  return {
    text: `${lead} ${awarded} out of ${total}, ${rootCause} ${fix}`,
    follow: { label: "Fix just that", send: "Yes — help me fix just that." },
  };
}

/* ══════════════════════════════════════════════════════════════════════════════
   START-HERE-1 · "Ask the tutor about this mark" — the scorecard hop (spec 2.5)
   ══════════════════════════════════════════════════════════════════════════════
   A scorecard question that lost marks links to the tutor with `from=<sessionRecordId>`
   and `q=<questionId>`. The tutor then reads the student's OWN record and builds the SAME
   one-shot `TutorReturnedWork` and the same reframed opener the overlay path uses. Nothing
   here grades: every number and every quoted word comes from the stored record/payload. */

/** A record belongs to `uid` unless its idempotent dedup key names a different account. */
export function recordBelongsToUid(record: SessionRecord, uid: string): boolean {
  const key = String(record.dedupKey || "");
  const at = key.indexOf("::");
  return at < 0 ? true : key.slice(0, at) === uid;
}

/** The question `questionId` inside `record`: its 1-based position in the displayed set
 *  (the join key of the sparse per-question results) and its graded result, if any. */
export function findScorecardQuestion(
  record: SessionRecord,
  payload: SessionPerQuestionPayload | null,
  questionId: string,
): { qNumber: number; result: WorksheetQuestionGrade | null } | null {
  // A Check & Improve paper is the student's own upload — no bank identity, `questionIds` is [] —
  // so its hop names the question by position: `qn:<number>`. That form must match a stored result.
  const positional = /^qn:(\d{1,3})$/.exec(questionId);
  if (positional) {
    const n = Number(positional[1]);
    const result = (payload?.response?.results || []).find((r) => r.qNumber === n) ?? null;
    return result ? { qNumber: n, result } : null;
  }
  const index = (record.questionIds || []).indexOf(questionId);
  if (index < 0) return null;
  const qNumber = index + 1;
  const result = (payload?.response?.results || []).find((r) => r.qNumber === qNumber) ?? null;
  // FOLLOWUPS-1 B — a saved paper (Chapter Test / Full Mock / Worksheet) names its question
  // by position in `questionIds`; that join is only trusted when the stored results align 1:1
  // with the ids (the stored lenses' own rule), and the question must hold a stored result.
  if (isSavedPaperRecord(record)) {
    const results = payload?.response?.results || [];
    if (results.length !== (record.questionIds || []).length || !result) return null;
  }
  return { qNumber, result };
}

/** The positional hop id of a question on a paper with no bank identity (Check & Improve). */
export const positionalQuestionId = (qNumber: number): string => `qn:${qNumber}`;

/** True for a positional (`qn:<n>`) hop id - the student's own upload, with no bank row and no official key. */
export const isPositionalQuestionId = (questionId: string): boolean => /^qn:\d{1,3}$/.test(questionId);

/** The reframed opener for ONE question the student asked the tutor about. Marks come from
 *  the stored result; a quoted step is the grader's own annotation (`shortAnnotation`
 *  truncates, never rewords). A bare MCQ click has no steps, so it is NOT dressed up. */
/**
 * TUTOR-MIND-2 (F6) — the pick the scorecard opener QUOTES, with its verdict, so the persisted
 * opener meta matches the opener text exactly: only a graded question that lost marks and whose
 * stored payload carries the picked option. Lost marks on a tap answer mean the pick was wrong.
 * Anything else -> null (the opener names no pick, so none is stored).
 */
export function scorecardPickOf(result: WorksheetQuestionGrade | null): { pick: string; correct: false } | null {
  const g = result && isGradedQuestion(result) ? result : null;
  if (!g) return null;
  const total = Number(g.totalMarks) || 0;
  const lost = Math.max(0, total - (Number(g.marksAwarded) || 0));
  const stored = (g as { pickedOption?: unknown }).pickedOption;
  const pick = typeof stored === "string" ? stored.trim() : "";
  return total > 0 && lost > 0 && pick ? { pick, correct: false } : null;
}

export function composeScorecardQuestionOpener(
  qNumber: number,
  result: WorksheetQuestionGrade | null,
  topicLabel: string,
  opts?: { ownUpload?: boolean },
): ReturnOpener {
  const gradedResult = result && isGradedQuestion(result) ? result : null;
  const total = gradedResult ? Number(gradedResult.totalMarks) || 0 : 0;
  const awarded = gradedResult ? Number(gradedResult.marksAwarded) || 0 : 0;
  const lost = Math.max(0, total - awarded);
  if (!gradedResult || total <= 0) {
    return {
      text: `You asked about Q${qNumber} on ${thatRef(topicLabel, "set")}. What would you like to go through?`,
    };
  }
  if (lost === 0) {
    return {
      text: `Q${qNumber} on ${thatRef(topicLabel, "set")} earned its full ${total} mark${total === 1 ? "" : "s"}. What would you like to check about it?`,
    };
  }
  const marks = `${lost} mark${lost === 1 ? "" : "s"}`;
  // FOLLOWUPS-1 C3 — the option the student picked, when the stored payload carries it (Quick
  // Practice records from FOLLOWUPS-1 on). Quoted verbatim; absent → the opener is unchanged.
  const storedPick = (gradedResult as { pickedOption?: unknown }).pickedOption;
  const chose = typeof storedPick === "string" && storedPick.trim() ? ` You chose "${storedPick.trim()}".` : "";
  const fault = firstFaultyStepInResults([gradedResult]);
  if (fault) {
    const { step } = fault;
    return {
      text: `Q${qNumber} on ${thatRef(topicLabel, "set")} cost you ${marks}.${chose} Step ${step.stepNumber} — "${step.description}" — ${stepFaultPhrase(step.status)}: ${shortAnnotation(step.teacherAnnotation)} Want to go through it together?`,
      follow: {
        label: "Go through that step",
        send: `Let's go through Q${qNumber}, step ${step.stepNumber}: ${step.description}`,
      },
    };
  }
  // CI-TUTOR-RETURN-1 - the student's own question has no official key, so the opener does not promise one.
  if (opts?.ownUpload) {
    return {
      text: `Q${qNumber} on ${thatRef(topicLabel, "set")} cost you ${marks}. This is your own question, so I have no official key for it — I can walk through your working and where the marks went. Want to start there?`,
      follow: { label: "Where did I lose it?", send: `Let's go through Q${qNumber}: where did I lose the marks?` },
    };
  }
  return {
    text: `Q${qNumber} on ${thatRef(topicLabel, "set")} cost you ${marks}.${chose} Want to go through why the right answer is right, and where the trap is?`,
    follow: {
      label: "Why was I wrong?",
      send: `Let's go through Q${qNumber}: why was my answer wrong?`,
    },
  };
}

/** The one-shot model context for a scorecard question: the verbatim bank question plus the
 *  eval-gated step digest of ONLY that question's graded result. Null when there is nothing. */
export function buildScorecardReturnedWork(
  questionText: string,
  result: WorksheetQuestionGrade | null,
): TutorReturnedWork | null {
  return buildReturnedWork({
    question: questionText ? { text: questionText, imageBase64: null } : undefined,
    response: result ? ({ results: [result] } as unknown as WorksheetGradeResponse) : null,
    includeDigest: RETURNED_WORK_DIGEST_ENABLED,
  });
}

/* ══════════════════════════════════════════════════════════════════════════════
   QP-SCORECARD-2 C · the tutor round trip returns to the SAME scorecard
   ══════════════════════════════════════════════════════════════════════════════
   A scorecard's "Ask the tutor why I lost this mark" hands the tutor a `returnTo` that names
   the student's OWN saved record (`review=<record id>`), so the tutor's back arrow lands on the
   page that reopens THAT scorecard read-only (Quick Practice: the practice page; Check &
   Improve: /check-improve). The id only — never an answer. The host reopens once and strips the
   param with `replace`; an unreadable record leaves the plain page, silently. */

/** The query param that names the saved scorecard to reopen; `withScorecardReviewParam` and
 *  `buildQuickPracticeReviewHref` live beside it in scorecardReviewHref.ts (ENTRY-SLIM-1: the
 *  always-loaded Pending papers bell imports them from there, so this module stays out of the entry). */
export { SCORECARD_REVIEW_PARAM, buildQuickPracticeReviewHref, withScorecardReviewParam } from "./scorecardReviewHref";

/** The Check & Improve page that reopens a saved checked paper by its code. */
export function buildCheckImproveReviewHref(code: string): string {
  return `/check-improve${query({ [SCORECARD_REVIEW_PARAM]: code })}`;
}

/* ══════════════════════════════════════════════════════════════════════════════
   FOLLOWUPS-1 B · the same hop on a saved Chapter Test / Full Mock scorecard
   ══════════════════════════════════════════════════════════════════════════════
   A saved paper's record carries its bank ids in paper (qNumber) order. The hop names the
   question by that id (`q=`), so the tutor's `findScorecardQuestion` resolves the SAME position
   back. Read-only: nothing here grades or writes. */

/** The surfaces whose records name questions by position in a saved paper's `questionIds`. */
export function isSavedPaperRecord(record: Pick<SessionRecord, "surface">): boolean {
  return record.surface === "chapter-test" || record.surface === "full-mock" || record.surface === "worksheet";
}

/** The tutor hop target for question `qNumber` of a saved paper: its bank id and its ONE chapter.
 *  Null (no button) when the stored results do not align 1:1 with the record's ids, the position
 *  holds no id, or no single chapter is known for the question (`topicOf` returns null). */
export function savedPaperQuestionHop(
  record: Pick<SessionRecord, "questionIds">,
  response: Pick<WorksheetGradeResponse, "results"> | null | undefined,
  qNumber: number,
  topicOf: (questionId: string) => string | null,
): { questionId: string; topicKey: string } | null {
  const ids = record.questionIds || [];
  const results = response?.results || [];
  if (ids.length === 0 || ids.length !== results.length) return null;
  const questionId = ids[qNumber - 1];
  if (!questionId) return null;
  const topicKey = topicOf(questionId);
  return topicKey ? { questionId, topicKey } : null;
}

/** Strip the `review` param from `search` (the host consumes it once, with `replace`). */
export function searchWithoutReview(search: string): string {
  const sp = new URLSearchParams(search);
  sp.delete(SCORECARD_REVIEW_PARAM);
  const s = sp.toString();
  return s ? `?${s}` : "";
}
