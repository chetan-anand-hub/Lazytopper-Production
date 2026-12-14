// src/services/quickPracticeSessionService.ts
//
// Quick Practice — the session PERSISTENCE seam: the thin service that makes a
// FINISHED QP session a first-class SessionSurface, mirroring checkImproveGradeService.
// It does NOT grade — the page's existing grade path (SolutionChecker's
// checkSolutionImage) and its MI feed (recordMistake + recordAttempt) are
// byte-unchanged; this module only assembles the durable record + per-question payload
// AFTER the student finishes, via the SAME writeSessionRecord / writeSessionPerQuestion
// every surface uses.
//
// ── NON-COUNTING (LOCKED §1a as amended, owner-ratified 2026-07-15) ──────────
// This record feeds NO progress/MI rung. QP's marks and mistakes ALREADY stream to
// progress through recordAttempt (SolutionChecker / PracticeQuestionCard); counting
// this record too would DOUBLE every one. The exclusion is enforced structurally by
// `PROGRESS_COUNTING_SURFACES` at progressStore's two aggregation boundaries — not by
// anything in this file. See sessionRecords.ts's header for the full amendment.
//
// HONESTY:
//   • an UNATTEMPTED question of a set still being worked is OMITTED, never scored 0 and never marked
//     couldNotRead (that flag means "the grader could not read your upload" — a different fact);
//   • SCORECARD-HONEST-1 (owner ruling 10 Dec 2026): once the student CONFIRMS FINISH the set is FINAL -
//     `finaliseQuickPracticeEntries` flags every question with no outcome and no working as `notAttempted`, and it is
//     a real "Not attempted · 0" row in the whole set's marks (never a mistake). Only an explicit flag does this: a
//     caller that does not finalise still gets the sparse, attempted-only response (`results.length <
//     questionIds.length`), exactly as before. Do NOT pad by any other route.
//   • a bare MCQ click carries NO working → NO annotatedSteps and NO mistakeSummary
//     (the shipped "no visible reasoning → no MI intel" invariant, D-PROG-2);
//   • a session where NOTHING was attempted writes NO record — no fabricated history.

import { quickPracticeActiveKey, withRecordedDuration } from "./activeTime";
import { QP_NOT_ATTEMPTED_NOTE, isNotFoundNotAttempted, notFoundAsNotAttempted } from "../lib/notFoundNotAttempted";
import { asRevealedRow } from "../lib/revealAnswer";
import type { RevealedModel } from "../lib/revealAnswerCopy";
import { stampLens } from "../components/results/sectionTypeLens";
import { noteFirstGraded } from "../analytics/firstGraded";
import type { AuthUser } from "../context/AuthContext";
import type { GradingJobInterruptedError, GradingJobOptions } from "../ai/gradingJobs";
import { isInterruptedJobError, recordableInterruptedRows, recordedQNumbersOf } from "../ai/gradingJobRecords";
import {
  gradeWorksheet,
  type CheckSolutionResponse,
  type PaidCallOptions,
  type WorksheetGradeQuestionInput,
  type WorksheetGradeResponse,
  type WorksheetGradeUpload,
  type WorksheetQuestionGrade,
} from "../ai/aiClient";
import { MAX_BATCH_UPLOADS } from "../config/gradingLimits";
// ★ IMPORT ONLY. `lib/objectiveScoring.ts` is the TS twin of the server's
// `objectiveScoring.cjs`, pinned to it by a parity unit test. Quick Practice scores its
// own objective questions through THIS function rather than a local re-implementation,
// so the client and the server cannot drift on what "correct" means. Never fork it.
import { scoreObjective } from "../lib/objectiveScoring";
import {
  gradeStateOf,
  isGradedQuestion,
  isNotFoundOnPages,
  notGradedReasonOf,
  objectiveMarksLost,
  readMarksLostByType,
  type GradeState,
  type NotGradedReason,
} from "../lib/mistakeDisplay";
import { recordAttempt, type PracticeAttempt } from "./practiceInsights";
import { recordMistake, type RecordMistakeOutcome } from "./mistakeIntelligence";
import { wrongPickFields } from "./mistakePick";
import { resolveCanonicalSlug } from "../data/syllabus/canonicalTopicSlug";
import {
  buildQuickPracticeSessionRecord,
  quickPracticeCode,
  stableHash8,
  writeSessionRecord,
  writeSessionPerQuestion,
  type QuickPracticeIdentity,
  type SessionSubject,
} from "./sessionRecords";

/** ONE canonical topic vocabulary — the P0 [FU-TOPICKEY-UNIVERSAL] authority. Mirrors
 *  progressStore's `canonicalKey`: BOTH sides of every compare resolve through
 *  `resolveCanonicalSlug`, never `resolveCanonicalTopicKey` (the resolver #363
 *  demoted). This is load-bearing here — `recordAttempt` stores
 *  `resolveCanonicalSlug(...) || topicLabel`, so an attempt's topicKey may be a
 *  canonical slug OR a raw label ("Real Numbers"), and comparing raw strings would
 *  silently match nothing ([FU-PROG-TOPIC-KEY-MISMATCH]). */
function canonicalKey(raw: string | null | undefined): string {
  const input = String(raw ?? "").trim();
  if (!input) return "";
  return String(resolveCanonicalSlug(input) || "").trim().toLowerCase();
}

/**
 * The seen-set: bank ids this student has already ATTEMPTED on this topic.
 *
 * Source is the `practiceInsights` attempts stream, NOT the new session record —
 * PracticeAttempt already carries `questionId` + `topicKey` + `timestamp`, which IS a
 * seen-set, and it is written on every QP answer (subjective grade AND bare MCQ click).
 * Reading it here means the unique-sets fix stands on its own: it needs no session
 * record, works for sessions that were abandoned before any finish, and covers HPQ
 * answers on the same topic too.
 *
 * Honest limits, stated because they shape the result rather than break it:
 *   · "seen" means ANSWERED. A question that was displayed and skipped is not in here —
 *     which is why the draw ALSO rotates the unseen partition (see selectInRangeFromPool).
 *   · a synthetic id (`ws:`/`ct:`/`fm:`/`ci:`) can never collide with a bank id, so
 *     other surfaces' attempts are naturally inert here.
 * Pure — the caller supplies the attempts.
 */
export function buildSeenQuestionIds(attempts: PracticeAttempt[], topicKey: string): Set<string> {
  const target = canonicalKey(topicKey);
  const seen = new Set<string>();
  if (!target) return seen;
  for (const a of attempts) {
    if (canonicalKey(a.topicKey || a.topicName) !== target) continue;
    const qid = String(a.questionId || "").trim();
    if (qid) seen.add(qid);
  }
  return seen;
}

/**
 * FRESH-SET-QP — the same seen-set WITH TIMES: bank id → when it was last answered on this topic.
 * The draw uses the time to bring back the LEAST recently answered question first once a chapter's
 * unseen questions run out (see lib/practice/servedHistory.ts). Pure — the caller supplies attempts.
 */
export function buildAnsweredAt(attempts: PracticeAttempt[], topicKey: string): Map<string, number> {
  const target = canonicalKey(topicKey);
  const out = new Map<string, number>();
  if (!target) return out;
  for (const a of attempts) {
    if (canonicalKey(a.topicKey || a.topicName) !== target) continue;
    const qid = String(a.questionId || "").trim();
    if (!qid) continue;
    const ts = Number(a.timestamp);
    const at = Number.isFinite(ts) ? ts : 0;
    out.set(qid, Math.max(out.get(qid) ?? 0, at));
  }
  return out;
}

/**
 * The per-session rotation offset — a deterministic function of the session's identity,
 * never `Math.random()` (CLAUDE.md §7). Same topic + same filters + same visit → the
 * same offset, so the set is stable while the student works; a new visit or a new
 * filter set → a different offset → a different combination.
 */
export function sessionRotationOffset(topicSlug: string, filterSignature: string, startedAt: number): number {
  const facts = `${canonicalKey(topicSlug)}|${filterSignature}|${startedAt}`;
  return parseInt(stableHash8(facts), 16);
}

/** One displayed question's outcome, as the page knows it at finish. */
export interface QuickPracticeEntry {
  /** The real bank question id (also the seen-set key). */
  questionId: string;
  /** The question's mark value (the MCQ path has no grader to report totalMarks). */
  marks: number;
  /** A full subjective grade, when the student checked written working. */
  graded?: CheckSolutionResponse;
  /** A bare MCQ click outcome, when there is no graded working. */
  mcq?: "correct" | "wrong";
  /** SCORECARD-MI-1 PR-2 (B8 + owner addendum) — the grader answered but did NOT grade this
   *  question: it could not read it, could not read the option, or the answer does not match
   *  the question. `graded` stays absent (never a 0, never an MI entry, never an attempt); the
   *  sheet names the state in the owner's words. Absent on every graded / unanswered entry. */
  notGraded?: Exclude<GradeState, "graded">;
  /** The server's own `notGraded` reason (A's PR-3; owner-approved 2026-10-05), kept so the sheet
   *  says THAT reason ("try again", "couldn't grade it reliably"). Absent unless the server sent one. */
  notGradedReason?: NotGradedReason;
  /** MISSING-PAGE-1 (owner ruling 10 Dec 2026, every surface) — this answer was NOT FOUND on the photo: `graded` holds its
   *  "Not attempted · 0" (in the total, never a mistake: the MI feed reads the RAW row, which is not graded). Absent otherwise. */
  notFoundOnPages?: true;
  /** FOLLOWUPS-1 C1 — the option text the student picked (an MCQ only). STORED ONLY: it rides
   *  the perQuestion payload so a reopened scorecard can say "Your answer"; nothing grades on it.
   *  Absent for an unpicked or written-only answer, and for a pick made in review mode. */
  pickedOption?: string;
  /** SCORECARD-SECTION-TYPE-1 - the bank row's own section and format, carried so the stored result can
   *  show its by-section / by-type lens. Display only; nothing grades on them. Absent on older entries. */
  section?: string;
  format?: string;
  /** REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) - the student chose "I didn't answer this — show the answer": Not attempted
   *  · 0, final, never a mistake; the answer shown is kept with it. Wins over any other outcome on the entry. */
  revealed?: { model: RevealedModel | null };
  /** SCORECARD-HONEST-1 R1 (owner ruling 10 Dec 2026, "when Finish is confirmed") - the set is FINAL and this question has no
   *  graded / MCQ / revealed outcome and no saved working: it is "Not attempted · 0", in the set's whole-marks total, never a
   *  mistake. Set by `finaliseQuickPracticeEntries`; a later graded answer (the upload box) replaces it. */
  notAttempted?: true;
}

/**
 * SCORECARD-HONEST-1 R1 - the set becomes FINAL when the student confirms Finish: every question with no graded / MCQ / revealed
 * outcome - written AND unanswered MCQ - and no working waiting to be checked becomes "Not attempted · 0" (the entry carries
 * `notAttempted`). `withWork` is the ids of the answers that DO carry working (the batch + the over-cap ones): they are checked,
 * not attempted-nothing. A question the grader answered but did not grade (`notGraded` / `notFoundOnPages`) keeps its own state
 * (DECISION_LOG ruling 13: an unreadable answer stays "not marked yet"). PURE; returns the same array when nothing changes.
 */
export function finaliseQuickPracticeEntries(
  entries: QuickPracticeEntry[],
  withWork: ReadonlySet<string>,
): QuickPracticeEntry[] {
  let changed = false;
  const out = entries.map((e) => {
    if (e.revealed || e.graded || e.mcq || e.notGraded || e.notFoundOnPages || e.notAttempted) return e;
    if (withWork.has(String(e.questionId))) return e;
    if (!((Number(e.marks) || 0) > 0)) return e;
    changed = true;
    return { ...e, notAttempted: true as const };
  });
  return changed ? out : entries;
}

/** True when the entry is a real outcome the student produced (not a final Not attempted · 0). */
export function hasQuickPracticeOutcome(e: QuickPracticeEntry): boolean {
  return !!(e.revealed || e.graded || e.mcq) && !e.notAttempted;
}

/**
 * Assemble the unified WorksheetGradeResponse for a finished QP session from the
 * page's own state. Pure; grade numbers pass through untouched.
 *
 * `qNumber` is the 1-based position in the DISPLAYED set (not in the attempted
 * subset), so it stays a valid index into the record's `questionIds` even though the
 * results are sparse.
 *
 * A question with BOTH a graded result and an MCQ click prefers the GRADED one: it is
 * strictly more informative (real working, real per-step marks, real mistake types)
 * and it is what the student actually submitted for grading.
 */
export function buildQuickPracticeResponse(entries: QuickPracticeEntry[]): WorksheetGradeResponse {
  const results: WorksheetQuestionGrade[] = [];
  let gradedMarksAwarded = 0;
  let gradedMarksTotal = 0;
  let worksheetTotalMarks = 0;

  entries.forEach((entry, index) => {
    const qNumber = index + 1;
    worksheetTotalMarks += Number(entry.marks) || 0;

    // REVEAL-ANSWER-1 - a revealed question: its final "Not attempted · 0" (in the graded total), with its answer.
    if (entry.revealed) {
      const row = asRevealedRow({ qNumber, couldNotRead: true, totalMarks: Number(entry.marks) || 0 } as WorksheetQuestionGrade, entry.revealed.model);
      results.push(row);
      gradedMarksTotal += Number(row.totalMarks) || 0;
      return;
    }

    if (entry.graded) {
      const totalMarks = Number(entry.graded.totalMarks) || 0;
      const marksAwarded = Number(entry.graded.marksAwarded) || 0;
      results.push({
        qNumber,
        couldNotRead: false,
        totalMarks,
        ok: true,
        marksAwarded,
        percentage: Number(entry.graded.percentage) || 0,
        annotatedSteps: entry.graded.annotatedSteps ?? [],
        mistakeSummary: entry.graded.mistakeSummary ?? {
          conceptual: 0,
          calculation: 0,
          silly: 0,
          presentation: 0,
        },
        teacherNote: entry.graded.teacherNote ?? "",
        ...(entry.graded.marksLostByType !== undefined ? { marksLostByType: entry.graded.marksLostByType } : {}),
        ...(entry.graded.rubric !== undefined ? { rubric: entry.graded.rubric } : {}),
      });
      gradedMarksAwarded += marksAwarded;
      gradedMarksTotal += totalMarks;
      return;
    }

    if (entry.mcq) {
      const totalMarks = Number(entry.marks) || 0;
      const marksAwarded = entry.mcq === "correct" ? totalMarks : 0;
      // No annotatedSteps, no mistakeSummary: a bare click showed no reasoning, so
      // there is nothing to classify and we never guess one (D-PROG-2).
      results.push({
        qNumber,
        couldNotRead: false,
        totalMarks,
        ok: true,
        marksAwarded,
        percentage: totalMarks > 0 ? Math.round((marksAwarded / totalMarks) * 100) : 0,
        // PR-2 (B7) — a clicked MCQ's loss in marks: reason not recorded (a click says right or
        // wrong, never why). Sums to the loss; never a type.
        marksLostByType: objectiveMarksLost({ totalMarks, marksAwarded, attempted: true }),
      });
      gradedMarksAwarded += marksAwarded;
      gradedMarksTotal += totalMarks;
      return;
    }

    // SCORECARD-HONEST-1 R1 - a FINAL set: the question left unanswered is "Not attempted · 0", in the whole set's marks.
    if (entry.notAttempted) {
      const totalMarks = Number(entry.marks) || 0;
      results.push({
        qNumber,
        couldNotRead: false,
        totalMarks,
        ok: true,
        marksAwarded: 0,
        percentage: 0,
        annotatedSteps: [],
        mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
        teacherNote: QP_NOT_ATTEMPTED_NOTE,
        // Never a mistake: the whole loss is in the `unattempted` bucket (Mistake Intelligence gets no entry).
        marksLostByType: objectiveMarksLost({ totalMarks, marksAwarded: 0, attempted: false }),
      });
      gradedMarksTotal += totalMarks;
      return;
    }

    // Unattempted and not final (a set being worked) - omitted entirely (see the header).
  });

  const built: WorksheetGradeResponse = {
    ok: true,
    results,
    totalQuestions: entries.length,
    gradedCount: results.length,
    // QP has no upload cycle: a question is attempted or it isn't. Nothing is "pending".
    pendingCount: 0,
    gradedMarksAwarded,
    gradedMarksTotal,
    worksheetTotalMarks,
  };
  // SCORECARD-SECTION-TYPE-1 - each result carries its question's bank section and format (display only).
  return stampLens(built, (r) => {
    const e = entries[r.qNumber - 1];
    return e && (e.section || e.format) ? { section: e.section, sectionBasis: "bank", format: e.format } : null;
  });
}

export type PersistQuickPracticeOutcome =
  | "recorded"
  | "skipped-nothing-attempted"
  | "skipped-no-user"
  | "skipped-error";

/**
 * Persist ONE finished Quick Practice session: the SessionRecord + its perQuestion
 * payload. Idempotent by id = the derived QP code (re-finishing the SAME set in the
 * SAME visit overwrites, never duplicates — the code is a pure function of the
 * session's own facts, so no counter is minted and an ABANDONED session writes
 * nothing). Honest-failure gated and best-effort: a persistence miss only logs — it
 * never surfaces an error, because nothing the student can see depends on it.
 */
export function persistQuickPracticeSession(args: {
  user: AuthUser | null | undefined;
  title: string;
  subject: SessionSubject;
  /** The canonical slug for this session's topic. For a multi-topic set this is the
   *  joined identity slug ("mixed:a+b"); `topicKeys` then carries the real per-topic list. */
  topicSlug: string;
  /** Multi-topic ONLY: every chosen topic's canonical slug, so the record carries each
   *  real topic. Omit for single-topic → the record derives `[topicSlug]` as before. */
  topicKeys?: string[];
  /** Stable string of the committed filters — part of the session identity. */
  filterSignature: string;
  /** When this VISIT began (ms epoch) — a new visit is a new session. */
  startedAt: number;
  entries: QuickPracticeEntry[];
  /** IQ-RESULTS-1: the set was started from Important Questions ("practise more like this"). A
   *  display tag on the record only — not part of the session identity, changes no count. */
  practiceSource?: "important-questions";
}): PersistQuickPracticeOutcome {
  const { user, title, subject, topicSlug, topicKeys, filterSignature, startedAt, entries, practiceSource } = args;

  const response = buildQuickPracticeResponse(entries);
  // Nothing attempted → no record. An opened-and-abandoned set leaves no history. (SCORECARD-HONEST-1: a final set's
  // "Not attempted · 0" rows are in `response` but are not an attempt - only a real outcome counts.)
  if (!entries.some(hasQuickPracticeOutcome)) return "skipped-nothing-attempted";

  const uid = user?.uid;
  if (!uid || user?.isLocalSession) return "skipped-no-user";

  try {
    const questionIds = entries.map((e) => e.questionId);
    const identity: QuickPracticeIdentity = { topicSlug, filterSignature, questionIds, startedAt };
    const code = quickPracticeCode(subject, identity);
    // ME-PROGRESS-4: the visit's recorded ACTIVE time (idle-safe, capped); none recorded -> the record carries none.
    const record = withRecordedDuration(
      buildQuickPracticeSessionRecord({
        code,
        title,
        subject,
        topicSlug,
        questionIds,
        response,
        startedAt,
        uid,
      }),
      quickPracticeActiveKey(startedAt),
    );
    // Multi-topic: carry EVERY chosen topic on the record. Done HERE (not in the record
    // builder) so `sessionRecords.ts` stays byte-unchanged — it is on the Tutor⇄C&I overlay
    // lane's forbidden-zero-diff guard (check_improve_overlay_additive_acceptance.mjs), and
    // the builder's single-`[slug]` default is the correct single-topic shape anyway. The
    // canonical-slug resolution mirrors the builder's own. Single-topic → untouched.
    const multiTopicKeys =
      topicKeys && topicKeys.length > 0
        ? Array.from(new Set(topicKeys.map((k) => resolveCanonicalSlug(k)).filter(Boolean)))
        : null;
    const topicRecord =
      multiTopicKeys && multiTopicKeys.length > 0
        ? { ...record, topicKeys: multiTopicKeys }
        : record;
    // IQ-RESULTS-1 - the source tag, only when there is one (every other record is byte-identical).
    // SCORECARD-HONEST-1 R1 - `wholeSet`: the record's total is the WHOLE set's marks (a final set), so the history chip may say
    // "full marks" truthfully. Absent on every older record (its total was the attempted marks only) - never claimed for those.
    const wholeSet = response.worksheetTotalMarks > 0 && response.gradedMarksTotal >= response.worksheetTotalMarks;
    const finalRecord = {
      ...topicRecord,
      ...(practiceSource ? { practiceSource } : {}),
      ...(wholeSet ? { wholeSet: true as const } : {}),
    };
    writeSessionRecord(user, finalRecord);
    noteFirstGraded(uid, finalRecord, "quick_practice"); // MEASURE-1 B — observe only
    writeSessionPerQuestion(user, {
      ref: record.perQuestionRef,
      code,
      worksheetId: record.worksheetId,
      surface: "quick-practice",
      gradedAt: record.gradedAt,
      response: withStoredPicks(response, entries),
    });
    return "recorded";
  } catch (error) {
    console.warn("[quickPracticeSessionService] session record write failed", error);
    return "skipped-error";
  }
}

/** FOLLOWUPS-1 C1 — the perQuestion payload's results with each MCQ pick STORED beside its
 *  result (`pickedOption`, additive + optional). Pure; marks, mistake data and counts pass
 *  through untouched, and a result whose entry carries no pick is returned as the same object.
 *  The join is the result's `qNumber` = 1-based DISPLAYED position (see the builder above).
 *  Exported (QP-GRADED-SHEET-1) so the live graded sheet joins the picks the SAME way. */
export function withStoredPicks(response: WorksheetGradeResponse, entries: QuickPracticeEntry[]): WorksheetGradeResponse {
  if (!entries.some((e) => e.pickedOption)) return response;
  return {
    ...response,
    results: response.results.map((r) => {
      const pick = entries[r.qNumber - 1]?.pickedOption;
      return pick ? { ...r, pickedOption: pick } : r;
    }),
  };
}

/* ══════════════════════════════════════════════════════════════════════════════
   BATCH-1b · THE COLLECT-AND-BATCH GRADE (the first caller of BATCH-1 / #578)
   ══════════════════════════════════════════════════════════════════════════════
   #578 taught the surface-agnostic structured grader (`gradeStructuredSet`, reached
   over POST /api/grade-worksheet) to accept PER-QUESTION answer images: each image is
   sent as its own part IMMEDIATELY after its own question's block, so the model is
   never asked to FIND "Q6" inside a document. Until this module nothing in the product
   had ever sent an `uploads` array — the capability shipped and sat unreachable.

   WHAT THIS ADDS: the client half. Answers accumulate as the student works, and at
   finish ONE call grades every answer that carries WRITTEN WORKING, in place of the
   N per-question calls Quick Practice issues today.

   ★★ INCLUSION IS BY WORKING, NEVER BY QUESTION TYPE. `classifyQuickPracticeAnswer`
   inspects what the student PRODUCED, never `section`/`format`/`objective`:
     · picked an option and nothing else       → scored LOCALLY, no API call, free;
     · picked an option AND showed working     → BATCHED (the working is real, and it
                                                 is what a mistake type is diagnosed
                                                 from — the mark stays the 0/1 clamp
                                                 the server already applies);
     · wrote/photographed a subjective answer  → BATCHED;
     · nothing at all                          → omitted (see this module's header —
                                                 an unattempted question is never a 0).
   Deciding by type is the defect: a student who shows working for an MCQ has produced
   real evidence, and a Section-C question they skipped has produced none.

   ★★ THE 1-MARKER RULING STANDS. A 1-mark Section-A item is 0/1 binary always — CBSE
   does not step-mark 1-markers. Nothing here awards a fraction: the server's
   deterministic objective clamp is untouched and this module never re-scores. Working
   photographed on a 1-marker serves MISTAKE DIAGNOSIS only, never the mark.

   ★★ WHAT THIS MODULE DELIBERATELY DOES NOT DO. It issues the call and shapes the
   result; it does not decide WHEN. Nothing in `lazytopper/src/` invokes
   `gradeQuickPracticeBatch` yet — the accumulate-and-finish trigger lives in
   PracticePage's grade loop, which is a later lane's file. Until that lane lands this
   is a REACHABLE-BUT-UNCALLED seam, and saying so in the header is deliberate: an
   unmounted capability that reads as shipped is exactly how #578 lay dead for four
   days. Do not read this comment as "wired".
   ══════════════════════════════════════════════════════════════════════════════ */

/**
 * ONE displayed question plus whatever the student actually produced for it, as the
 * page holds it at finish. The bank fields (marks/section/answer/options/…) are
 * passed straight through to the grader's question input — this module never invents
 * one and never re-derives a mark scale.
 */
export interface QuickPracticeSavedAnswer {
  /** The real bank question id (the seen-set key and the `QuickPracticeEntry` key). */
  questionId: string;
  /** 1-based position in the DISPLAYED set. This is the grader's `qNumber` and the
   *  ONLY join key in the reply, so it must be the displayed position — the same
   *  index `buildQuickPracticeResponse` uses — not a position in the attempted subset. */
  qNumber: number;
  marks: number;
  questionText: string;
  topicLabel?: string;
  /** The canonical topic key for this question, forwarded VERBATIM to the Mistake
   *  Intelligence front door. ★ Never re-derived here: `recordAttempt` stores
   *  `resolveCanonicalSlug(...) || topicLabel`, and a second resolution on this side
   *  would be a second vocabulary ([FU-PROG-TOPIC-KEY-MISMATCH]). */
  topicKey?: string | null;
  /** Objective signals, forwarded verbatim so the SERVER's deterministic 0/full clamp
   *  governs an MCQ's mark. Nothing in this module branches on them. */
  section?: string;
  format?: string;
  qType?: string;
  answer?: string | null;
  options?: string[] | null;
  objective?: boolean;
  solutionSteps?: string[] | null;
  finalAnswer?: string | null;
  /** The option the student picked, if they picked one. */
  pickedOption?: string | null;
  /** Whether that pick was correct — the page compares locally against the bank key,
   *  which is why a bare pick costs nothing. Null/undefined when nothing was picked. */
  pickedCorrect?: boolean | null;
  /** A photograph of this question's working. Photographed OR typed working puts a
   *  question in the batch — see `classifyQuickPracticeAnswer`. */
  imageBase64?: string | null;
  imageMimeType?: string | null;
  /** Typed working. ★★ AMEND-621 — this now RIDES THE BATCH. `WorksheetGradeQuestionInput`
   *  gained a `textAnswer` field in TYPED-1 (#625) and `blockFor()` emits it inside the
   *  question's own block, so typed working reaches the grader with no image at all.
   *  ★ Typed and photographed are not exclusive: an answer may carry both. */
  textAnswer?: string | null;
}

/**
 * What is to be done with one saved answer. Three dispositions.
 *
 * · `batch`     — working was PRODUCED (photographed or typed) → it rides the ONE
 *                 batched call. ★ AMEND-621: typed-only working is included. Before it,
 *                 typed working returned a fourth disposition `typed-no-channel`,
 *                 because `gradeWorksheet` had no field to carry it. TYPED-1 (#625)
 *                 added `WorksheetGradeQuestionInput.textAnswer` and the server's
 *                 `blockFor()` emission, so the channel exists and this opens it.
 *                 The disposition is GONE rather than kept unreachable — a branch
 *                 nothing can reach is a silent no-op that reads as coverage.
 * · `local-mcq` — a bare option pick, no working → scored locally, no API call.
 * · `skipped`   — nothing produced → omitted from the record entirely.
 */
export type QuickPracticeAnswerDisposition = "batch" | "local-mcq" | "skipped";

const nonEmpty = (v: string | null | undefined): boolean => String(v ?? "").trim().length > 0;

/**
 * PURE. Decide one answer's disposition FROM THE WORKING THE STUDENT PRODUCED.
 *
 * ★ Nothing here reads `section`, `format`, `qType` or `objective`. That is the whole
 * contract: an MCQ with working is batched and an untouched subjective question is not.
 */
export function classifyQuickPracticeAnswer(answer: QuickPracticeSavedAnswer): QuickPracticeAnswerDisposition {
  // ★★ AMEND-621 — PHOTOGRAPHED **OR TYPED**. The second half of this condition is the
  // whole client change: it replaced `if (nonEmpty(answer.textAnswer)) return
  // "typed-no-channel";`, which short-circuited typed working into an ungraded state
  // BEFORE it could reach the batch. TYPED-1 (#625) built the channel; this opens it.
  if (nonEmpty(answer.imageBase64) || nonEmpty(answer.textAnswer)) return "batch";
  if (nonEmpty(answer.pickedOption)) return "local-mcq";
  return "skipped";
}

export interface QuickPracticeBatchSelection {
  batch: QuickPracticeSavedAnswer[];
  localMcq: QuickPracticeSavedAnswer[];
  skipped: QuickPracticeSavedAnswer[];
  /** ★★ Answers whose working WOULD be batched but which carry the 13th (or later)
   *  answer PHOTO of the session. `MAX_BATCH_UPLOADS` is the server's cap and above it
   *  `/api/grade-worksheet` returns 400 and grades NOTHING — so without this bucket a
   *  13-photo session gets a bare error at the end and loses the other twelve grades.
   *
   *  ⚠ A COURTESY, NEVER THE GUARD. The server keeps its own 400 (`checkSolution.cjs`,
   *  pinned by `checkSolution.test.cjs` §7.13); a stale client, or one that is not ours,
   *  is still refused. This exists so the student is TOLD, and by name.
   *
   *  ★ TYPED WORKING COSTS NO UPLOAD BUDGET — the cap counts `uploads`, and typed
   *  working rides inside its question's text block. A typed-only answer is never
   *  excluded here however many photos the session carries. */
  overCap: QuickPracticeSavedAnswer[];
}

/** PURE. Partition a finished session's saved answers by disposition, preserving
 *  displayed order within each bucket, and hold the batch inside the server's own
 *  upload cap. */
export function selectQuickPracticeBatch(answers: QuickPracticeSavedAnswer[]): QuickPracticeBatchSelection {
  const selection: QuickPracticeBatchSelection = { batch: [], localMcq: [], skipped: [], overCap: [] };
  let uploadsTaken = 0;
  for (const answer of answers) {
    switch (classifyQuickPracticeAnswer(answer)) {
      case "batch": {
        // Only a PHOTO consumes the cap. Typed working is carried in the question's own
        // text block and adds no `uploads` entry, so it can never be capped out.
        if (nonEmpty(answer.imageBase64)) {
          if (uploadsTaken >= MAX_BATCH_UPLOADS) {
            selection.overCap.push(answer);
            break;
          }
          uploadsTaken += 1;
        }
        selection.batch.push(answer);
        break;
      }
      case "local-mcq":
        selection.localMcq.push(answer);
        break;
      default:
        selection.skipped.push(answer);
    }
  }
  return selection;
}

/** PURE. The grader's question input for one batched answer — a straight passthrough
 *  of the bank fields, so the server sees exactly what the worksheet path sees. */
export function buildBatchQuestionInput(answer: QuickPracticeSavedAnswer): WorksheetGradeQuestionInput {
  const input: WorksheetGradeQuestionInput = {
    qNumber: answer.qNumber,
    marks: Number(answer.marks) || 1,
    questionText: String(answer.questionText || ""),
  };
  if (nonEmpty(answer.topicLabel)) input.topicLabel = String(answer.topicLabel);
  if (nonEmpty(answer.section)) input.section = String(answer.section);
  if (answer.answer != null && nonEmpty(answer.answer)) input.answer = String(answer.answer);
  if (Array.isArray(answer.options) && answer.options.length > 0) input.options = answer.options.map(String);
  if (answer.objective === true) input.objective = true;
  if (Array.isArray(answer.solutionSteps) && answer.solutionSteps.length > 0) {
    input.solutionSteps = answer.solutionSteps.map(String);
  }
  if (answer.finalAnswer != null && nonEmpty(answer.finalAnswer)) input.finalAnswer = String(answer.finalAnswer);
  // ★★ AMEND-621 · THE CHANNEL, OPENED. TYPED-1 (#625) added this field and the server
  // emission behind it; this line is what actually SENDS a student's typed working.
  // Conditional on purpose: an absent/blank value omits the key entirely, which is what
  // keeps #578's byte-identical no-typed-answer prompt (and its sha256 pin) intact for
  // every existing caller.
  if (nonEmpty(answer.textAnswer)) input.textAnswer = String(answer.textAnswer).trim();
  // ★★★ THE STUDENT'S ANSWER, SENT TO THE THING THAT MARKS IT. Before this line the
  // grader received the question, the scheme and the working and NEVER the pick, so its
  // verdict on an MCQ judged the WORKING — a correct option with one flawed working line
  // scored 0 / 1. Conditional for the same reason `textAnswer` is: an absent/blank pick
  // omits the key entirely, which keeps #578's byte-identical prompt (and its sha256 pin,
  // checkSolution.test.cjs §7.1) intact for every caller that records no pick.
  // ⚠ DIAGNOSIS ONLY — `applyLocalObjectiveMark` below, never this, decides the mark.
  if (nonEmpty(answer.pickedOption)) input.pickedOption = String(answer.pickedOption).trim();
  return input;
}

/** PURE. Map ONE structured per-question grade onto the `CheckSolutionResponse` shape
 *  `QuickPracticeEntry.graded` carries. Numbers pass through untouched — this never
 *  re-scores, never clamps and never fills a blank with a 0.
 *
 *  Returns null for a `couldNotRead` result: the grader could not read that answer, so
 *  there is no grade. Scoring it 0 would be the fabrication (this module's header). */
export function batchGradeToCheckSolution(grade: WorksheetQuestionGrade): CheckSolutionResponse | null {
  // PR-2 — not graded (couldNotRead, an unread option, or an answer that does not match the
  // question) is NO grade: branch on the flags, never on the marks (a mismatch comes back 0).
  if (!isGradedQuestion(grade)) return null;
  const totalMarks = Number(grade.totalMarks) || 0;
  const marksAwarded = Number(grade.marksAwarded) || 0;
  return {
    ok: true,
    totalMarks,
    marksAwarded,
    percentage:
      Number.isFinite(Number(grade.percentage)) && grade.percentage != null
        ? Number(grade.percentage)
        : totalMarks > 0
          ? Math.round((marksAwarded / totalMarks) * 100)
          : 0,
    annotatedSteps: grade.annotatedSteps ?? [],
    mistakeSummary: grade.mistakeSummary ?? { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    teacherNote: grade.teacherNote ?? "",
    ...(grade.objective === true ? { objective: true } : {}),
    // PR-2 (B7/B8) — the v2 fields travel with the grade (absent on a legacy grade).
    ...(grade.marksLostByType !== undefined ? { marksLostByType: grade.marksLostByType } : {}),
    ...(grade.rubric !== undefined ? { rubric: grade.rubric } : {}),
    ...(grade.answerMismatch !== undefined ? { answerMismatch: grade.answerMismatch } : {}),
    ...(grade.objectiveResolved !== undefined ? { objectiveResolved: grade.objectiveResolved } : {}),
  };
}

/**
 * PURE. ★★★ THE OBJECTIVE MARK COMES FROM THE LOCAL COMPARE. The batch grade call does
 * DIAGNOSIS ONLY.
 *
 * THE OWNER'S RULING, and `objectiveScoring.cjs:4` has said it in prose the whole time:
 * an MCQ or 1-mark objective question is scored 0 or FULL **on the answer alone**, as in a
 * real CBSE exam. The uploaded working exists so a student can SEE THE GAP in their
 * understanding. It must never change the mark — it may not destroy a right answer nor
 * rescue a wrong one.
 *
 * ★ WHY A NUMBER HAD TO BE ADDED RATHER THAN WIRED UP. Nothing in this product computed
 * one. The page computes a BOOLEAN (`pickedCorrect`) and formats it into a STRING
 * ("Correct · 1 mark"); the only local-scoring branch, `localEntry` below, is gated on the
 * `"local-mcq"` disposition — which is FALSE for exactly the broken case, because an MCQ
 * WITH working classifies as `"batch"`. So a correct pick reached the grader, the grader
 * judged the working, and the sheet rendered `0 / 1` beneath the very sentence that
 * forbids it ("Whole mark or nothing — MCQs are never step-marked.").
 *
 * ⚠ A STEP'S STATUS MUST NEVER CONTRIBUTE TO AN OBJECTIVE MARK, BY ANY PATH. The diagnosis
 * fields (`annotatedSteps`, `mistakeSummary`, `teacherNote`) pass through UNTOUCHED so the
 * student still sees what their working shows; only the NUMBERS are replaced.
 *
 * ★ RETURNS null FOR AN UNRESOLVABLE PICK — absent, unreadable, or a question with no
 * stored answer key. Null means HONEST-UNGRADED, never 0: `absent means unknowable, not
 * wrong`. Callers already treat a null grade as "no grade" (the couldNotRead contract), so
 * the surface says the answer could not be read instead of presenting a derived 0 as a
 * graded one. Never invents a mark and never falls back to the working.
 *
 * ⚠ SUBJECTIVE QUESTIONS ARE RETURNED UNCHANGED, by identity — the guard that matters most.
 */
export function applyLocalObjectiveMark(
  answer: QuickPracticeSavedAnswer,
  graded: CheckSolutionResponse,
): CheckSolutionResponse | null {
  if (answer.objective !== true) return graded;
  // ★★ NO STORED ANSWER KEY ⇒ NO LOCAL COMPARE IS POSSIBLE ⇒ LEAVE THE GRADE ALONE.
  // The owner's ruling is "compare the student's option TO THE STORED ANSWER", which
  // presupposes there is one. `isObjectiveQuestion` also flags a Section-A item that has
  // NO options and NO key — a fill-in-the-blank, say — and for those the grader's reading
  // of the written answer is the only mechanism there has ever been. Returning
  // honest-ungraded for them would delete working grading rather than correct it.
  // ⚠ THIS CARVE-OUT WAS FOUND BY A PRE-EXISTING TEST, NOT BY DESIGN: the first version of
  // this function claimed every `objective` question and turned §8's key-less fixture into
  // a silent MI blackout. The guard was right and the code was wrong.
  if (!nonEmpty(answer.answer)) return graded;
  const totalMarks = Number(answer.marks) || 1;
  // The SHARED compare — the server's own twin, imported, never re-implemented.
  const score = scoreObjective({
    answerKey: answer.answer,
    studentPick: answer.pickedOption,
    options: Array.isArray(answer.options) ? answer.options : undefined,
    totalMarks,
  });
  if (!score.resolved) return null;
  // PR-2 (B7) — when the local compare replaces the mark, the marks-lost record must follow it
  // (it must still sum to the loss): the grader's diagnosed type when its working named one,
  // else "reason not recorded". Only for a grade that carried the v2 record at all.
  const typed = (graded.annotatedSteps ?? []).find((st) => st.mistakeType)?.mistakeType ?? null;
  const marksLostByType = readMarksLostByType(graded.marksLostByType)
    ? objectiveMarksLost({ totalMarks, marksAwarded: score.marksAwarded, attempted: true, type: typed })
    : undefined;
  return {
    ...graded,
    totalMarks,
    marksAwarded: score.marksAwarded,
    percentage: score.correct ? 100 : 0,
    objective: true,
    ...(marksLostByType ? { marksLostByType } : {}),
  };
}

/** The injectable grade seam. Defaults to `gradeWorksheet` — the SAME client function
 *  worksheets, chapter tests, full mocks and multi-question Check & Improve already
 *  post through — so this adds no second grade path and no second server route. */
export type QuickPracticeBatchGrader = (req: {
  worksheetId: string;
  subject?: string;
  questions: WorksheetGradeQuestionInput[];
  uploads?: WorksheetGradeUpload[];
}, opts?: PaidCallOptions) => Promise<WorksheetGradeResponse>;

export type QuickPracticeBatchOutcome =
  | "graded"
  /** ★★ WIRE-2 · THE 402, NAMED. The batched call is the ONLY paid call left in Quick
   *  Practice, so a free-past-trial student meets the Premium boundary HERE and nowhere
   *  else. It used to fall into `skipped-error` with the message swallowed by the catch
   *  below — the student pressed Finish and got silence: no grades, no explanation.
   *  It is its own outcome so the caller can open GATE-2's upgrade sheet instead of a
   *  red error box: a locked feature is not a fault the student committed (§4b). */
  | "skipped-premium-required"
  /** ★★ AUTH-GATE-MOVE-1 · NO VERIFIABLE CALLER — refused BEFORE the network, so it costs
   *  nothing. Quick Practice used to be behind a login wall, so this state could not
   *  exist: every student who reached Finish was signed in. That lane removed the wall
   *  (serving questions is free), which created a signed-out student who can batch
   *  answers and press Grade. Since `#787` the server DENIES an anonymous caller with a
   *  402, so letting the call go would spend a round-trip to be refused and hand the
   *  student an error at the exact moment of highest intent. It is its own outcome, not
   *  `skipped-premium-required`, because the two need different answers: this student
   *  needs the DOOR, not an upgrade — they may well be entitled once inside. */
  | "skipped-signin-required"
  | "skipped-nothing-to-batch"
  | "skipped-error";

/** ONE batched answer's trip through the Mistake Intelligence front door. */
export interface QuickPracticeMiOutcome {
  qNumber: number;
  /** The BANK question id — the same id the per-question path used, deliberately. */
  questionId: string;
  mistakeOutcome: RecordMistakeOutcome;
  bridged: boolean;
}

export interface QuickPracticeBatchResult {
  outcome: QuickPracticeBatchOutcome;
  /** ONE entry per DISPLAYED question, in displayed order — the exact shape
   *  `persistQuickPracticeSession` consumes. A question with no outcome carries neither
   *  `graded` nor `mcq`, so it stays omitted from the record's results. */
  entries: QuickPracticeEntry[];
  /** How many grade calls were issued. ★ 0 or 1, NEVER N — the assertion this whole
   *  module exists for. */
  calls: number;
  /** The qNumbers actually sent in the batch. */
  sentQNumbers: number[];
  /** ★ qNumbers the grader replied about that were NEVER SENT. Always empty against a
   *  correct server (which builds its results by mapping the SENT set), so a non-empty
   *  value is a real correctness signal and never a silently-accepted grade. */
  unsolicitedQNumbers: number[];
  /** ★ Questions held OUT of this batch because their answer photo was past the
   *  server's `MAX_BATCH_UPLOADS` cap. The caller must NAME these to the student —
   *  sending them would have earned a 400 that grades nothing at all. Empty in every
   *  session at or under the cap, which is very nearly all of them. */
  overCapQNumbers: number[];
  /** ★★ ONE ENTRY PER ANSWER FED TO MISTAKE INTELLIGENCE — §4a, the moat.
   *  Empty is a real answer (nothing legible came back, or no signed-in user); it is
   *  reported rather than assumed so a silent MI blackout is observable from the caller. */
  miOutcomes: QuickPracticeMiOutcome[];
  /** ★★ Present ONLY on `skipped-premium-required`. Carries the server's own
   *  student-facing fields straight through to `UpgradeSheet` — never a client-invented
   *  message, and never a date this side guessed. */
  premiumRequired?: { feature: string; trialEndedAt: string | null };
  /** BUGFIX-1 · on a `skipped-error` from a THROWN grade call, the thrown error's
   *  `name` (e.g. "SignInAgainError"), so the page can detect it BY NAME. Absent when
   *  nothing was thrown (a malformed response). */
  errorName?: string;
  error?: string;
  /** GRADING-JOBS-1 J2 — on a background grade the server interrupted (contract §6): its final
   *  rows and the questions to offer back as "grade the remaining N". Only with `skipped-error`. */
  jobInterrupted?: GradingJobInterruptedError;
}

/**
 * Grade ONE finished Quick Practice session in ONE call.
 *
 * ★ EXACTLY ONE `grade(...)` invocation, structurally: there is no loop and no
 * per-question await anywhere below — every photographed answer is one `uploads` entry
 * of a single request. N answers cost one call, which is the entire point of #578.
 *
 * Bare MCQ picks are folded in from the page's own local compare and cost nothing.
 * Honest-failure gated: a failed batch returns `skipped-error` with the LOCAL results
 * still intact, so a grader outage never erases what was scored for free — and it never
 * fabricates a grade for the answers that did not come back.
 */
/**
 * ONE graded Quick Practice answer → the MI front door (`recordMistake`) + its score twin (`recordAttempt`). Moved out of
 * gradeQuickPracticeBatch byte-for-byte (DURABLE-CI-1) so the batch AND the missing-page grade feed MI through the one path.
 * Returns the outcome, or null when nothing was recorded (no grade, a revealed answer, a review-mode answer).
 */
async function feedQuickPracticeMi(
  ctx: { user: AuthUser | null; subject?: string; worksheetId: string; record?: boolean | ((answer: QuickPracticeSavedAnswer) => boolean) },
  answer: QuickPracticeSavedAnswer,
  result: WorksheetQuestionGrade,
): Promise<QuickPracticeMiOutcome | null> {
  const { user, subject, worksheetId } = ctx;
  // REVEAL-ANSWER-1 — a question the student chose to see the answer to (the server returns its final 0) is not a mistake.
  if (result && result.revealedAnswer === true) return null;
  // ★★★ SITE 2 of 2 — WHAT MISTAKE INTELLIGENCE STORES. This loop re-derives its own
  // grade rather than reading `entries`, so the local objective mark MUST be applied
  // here too or `recordAttempt` writes the model's wrong number into the store the
  // tutor reads — invisibly, and forever. A RENDER SITE IS NOT A PRODUCTION SITE.
  const rawCsr = batchGradeToCheckSolution(result);
  const csr = rawCsr ? applyLocalObjectiveMark(answer, rawCsr) : null;
  // Unresolvable objective pick ⇒ no grade ⇒ NO MI WRITE, exactly as couldNotRead does.
  // Recording a 0 would be the fabrication this module's header forbids.
  if (!csr) return null;
  // PRACTICE-REVIEW-HONEST-1 — a review-mode answer is graded and shown, never recorded.
  const record = ctx.record ?? true;
  if (typeof record === "function" ? !record(answer) : !record) return null;
  const questionId = String(answer.questionId);
  const topic = String(answer.topicLabel || "");
  const pickFields = wrongPickFields(answer.options, answer.pickedOption, answer.answer);
  const rec = await recordMistake(user ?? null, csr, {
    subject: String(subject || ""),
    topic,
    topicKey: answer.topicKey ?? undefined,
    question: String(answer.questionText || ""),
    questionId,
    // SCORECARD-MI-1 (D5 / A2) — this practice session is the submission: re-grading the
    // same session replaces; a new session (a genuine retry) is a new entry.
    surface: "quick-practice",
    submissionId: worksheetId,
    // TUTOR-MEM-1 - the option the student tapped, when it was wrong (an MCQ with a stored pick only).
    ...pickFields,
  });
  recordAttempt(user ?? null, {
    subject: String(subject || ""),
    topic,
    topicKey: answer.topicKey ?? undefined,
    question: String(answer.questionText || ""),
    questionId,
    marksScored: csr.marksAwarded,
    marksAvailable: csr.totalMarks,
    mode: "graded",
    // H1 — the same submission identity as the MI entry: this practice session is the
    // submission; re-grading it replaces, a new session is a new attempt.
    surface: "quick-practice",
    submissionId: worksheetId,
    grade: csr,
    ...pickFields,
  });
  return { qNumber: answer.qNumber, questionId, mistakeOutcome: rec.outcome, bridged: rec.bridged };
}

export async function gradeQuickPracticeBatch(args: {
  /** The session's stable id — echoed by the server, not interpreted here. */
  worksheetId: string;
  subject?: string;
  answers: QuickPracticeSavedAnswer[];
  /** ★★ WIRE-2 · the signed-in student, for the MI feed (§4a). Omitted / signed out →
   *  `recordMistake` and `recordAttempt` self-refuse at their own policy gate and
   *  `miOutcomes` comes back empty. Nothing here duplicates that check. */
  user?: AuthUser | null;
  /** Test seam. Production omits it and gets `gradeWorksheet`. */
  grade?: QuickPracticeBatchGrader;
  /** GRADING-JOBS-1 J2 — a background job, used ONLY for a batch of MORE THAN ONE question
   *  (contract §11: a one-question batch is graded exactly as today). */
  job?: GradingJobOptions;
  /** GRADE-RESULT-COPY-1 - the page's stage listener (slow-retry copy). Optional and additive. */
  onStage?: PaidCallOptions["onStage"];
  /** PRACTICE-REVIEW-HONEST-1 (DECISION 27a / 30b) — whether a graded answer is fed to
   *  Mistake Intelligence (`recordMistake` + `recordAttempt`). Omitted / true ⇒ unchanged.
   *  false ⇒ nothing is recorded; the grades are still returned. A predicate decides per
   *  answer — a batch can mix answers saved before Finish (real attempts) with answers
   *  saved in review mode, after the steps were seen (not attempts). */
  record?: boolean | ((answer: QuickPracticeSavedAnswer) => boolean);
}): Promise<QuickPracticeBatchResult> {
  const { worksheetId, subject, answers, user } = args;
  const grade = args.grade ?? gradeWorksheet;
  const selection = selectQuickPracticeBatch(answers);
  const overCapQNumbers = selection.overCap.map((a) => a.qNumber);

  /** The local half — a bare pick the page already compared, plus nothing for anything
   *  else. Built first so it survives a grader failure. */
  const localEntry = (answer: QuickPracticeSavedAnswer): QuickPracticeEntry => {
    const base: QuickPracticeEntry = { questionId: answer.questionId, marks: Number(answer.marks) || 0 };
    if (classifyQuickPracticeAnswer(answer) === "local-mcq" && answer.pickedCorrect != null) {
      base.mcq = answer.pickedCorrect ? "correct" : "wrong";
    }
    if (nonEmpty(answer.section)) base.section = String(answer.section);
    if (nonEmpty(answer.format)) base.format = String(answer.format);
    if (nonEmpty(answer.pickedOption)) base.pickedOption = String(answer.pickedOption).trim(); // FOLLOWUPS-1 C1 — stored only
    return base;
  };
  const baseEntries = answers.map(localEntry);

  if (selection.batch.length === 0) {
    return {
      outcome: "skipped-nothing-to-batch",
      entries: baseEntries,
      calls: 0,
      sentQNumbers: [],
      unsolicitedQNumbers: [],
      overCapQNumbers,
      miOutcomes: [],
    };
  }

  /**
   * ★★ THE SIGN-IN BOUNDARY, CHECKED BEFORE THE CALL — `calls: 0`.
   *
   * The same rule `SolutionChecker` applies to its own CTA: a caller the server cannot
   * verify is one the server will refuse, so ask for the door instead of spending the
   * trip. `paidCallHeaders()` attaches a bearer token only for a real Firebase user, and
   * a local (non-Firebase) session sends none either — hence the identical test to the
   * one `persistQuickPracticeSession` already uses above.
   *
   * ⚠ Deliberately AFTER the nothing-to-batch return: a signed-out student who batched
   * nothing has nothing to be offered a sign-in FOR, and showing the offer there would be
   * a wall in front of an empty action.
   *
   * The local half is still returned, so MCQ marks the student earned for free survive
   * this exactly as they survive a grader outage.
   */
  if (!user?.uid || user.isLocalSession) {
    return {
      outcome: "skipped-signin-required",
      entries: baseEntries,
      calls: 0,
      sentQNumbers: [],
      unsolicitedQNumbers: [],
      overCapQNumbers,
      miOutcomes: [],
    };
  }

  const questions = selection.batch.map(buildBatchQuestionInput);
  // ★ ONLY PHOTOGRAPHED answers become uploads. A typed-only answer is in `questions`
  // and NOT here — mapping the whole batch would send `imageBase64: "undefined"` for it
  // and put a junk part in the prompt. `selectQuickPracticeBatch` has already held this
  // list at or below `MAX_BATCH_UPLOADS`.
  const uploads: WorksheetGradeUpload[] = selection.batch
    .filter((a) => nonEmpty(a.imageBase64))
    .map((a) => ({
      qNumber: a.qNumber,
      imageBase64: String(a.imageBase64),
      ...(nonEmpty(a.imageMimeType) ? { imageMimeType: String(a.imageMimeType) } : {}),
    }));
  const sentQNumbers = questions.map((q) => q.qNumber);

  const miOutcomes: QuickPracticeMiOutcome[] = [];
  // J2b (D30-2): rows already recorded from the interruption this grade continues.
  const alreadyRecorded = recordedQNumbersOf(args.job?.continueFrom);
  /** ONE graded answer → the MI front door + its score twin (see §4a below). */
  const feedMi = async (answer: QuickPracticeSavedAnswer, result: WorksheetQuestionGrade): Promise<void> => {
    const out = await feedQuickPracticeMi({ user: user ?? null, subject, worksheetId, record: args.record }, answer, result);
    if (out) miOutcomes.push(out);
  };

  let response: WorksheetGradeResponse;
  try {
    response = await grade(
      { worksheetId, subject, questions, uploads },
      { surface: "quick-practice", ...(args.onStage ? { onStage: args.onStage } : {}), ...(args.job && questions.length > 1 ? { job: args.job } : {}) },
    );
  } catch (error) {
    // ★★ §4b · THE 402 IS NOT AN ERROR AND MUST NOT BE SWALLOWED HERE. The catch used
    // to be unconditional, so a free-past-trial student pressing Finish got
    // `skipped-error` and a console warning — silence, on the only paid call left in
    // Quick Practice. It is now split: a Premium refusal is CARRIED OUT as its own
    // outcome (the caller opens GATE-2's upgrade sheet), and everything else behaves
    // exactly as before.
    //
    // ⚠ DETECTION IS BY `err.name`, NOT `isPremiumRequiredError` — the same reason
    // SolutionChecker's branch reads the name: `aiClient` is mocked as a COMPLETE
    // one-symbol replacement by suites that must pass unmodified, so any new VALUE
    // import from it throws "No X export is defined on the mock". A type-only import
    // is erased; `name` is set by the class constructor and needs no runtime import.
    if (error instanceof Error && error.name === "PremiumRequiredError") {
      const premium = error as Error & { feature?: string; trialEndedAt?: string | null };
      return {
        outcome: "skipped-premium-required",
        entries: baseEntries,
        calls: 1,
        sentQNumbers,
        unsolicitedQNumbers: [],
        overCapQNumbers,
        miOutcomes: [],
        premiumRequired: {
          feature: String(premium.feature || "unknown"),
          trialEndedAt: premium.trialEndedAt ?? null,
        },
        // The server's own student-facing copy, kept for the caller. It is NOT rendered
        // as an error — `UpgradeSheet` carries the boundary (SolutionChecker's ruling).
        error: error.message,
      };
    }
    // J2b (D30-2) — an interrupted background grade: its FINAL graded rows feed MI now, through
    // the same per-answer path as a graded batch (same ids, so idempotent). Not-graded rows
    // feed nothing; the batch result stays skipped-error (no paper totals exist, §6).
    if (isInterruptedJobError(error)) {
      const sentSet = new Set(sentQNumbers);
      const answerByQ = new Map(selection.batch.map((a) => [a.qNumber, a]));
      try {
        for (const { row } of recordableInterruptedRows(error)) {
          const answer = answerByQ.get(Number(row.qNumber));
          if (!answer || !sentSet.has(answer.qNumber) || alreadyRecorded.has(answer.qNumber)) continue;
          // eslint-disable-next-line no-await-in-loop
          await feedMi(answer, row);
        }
      } catch (recordErr) {
        console.warn("[quickPracticeSessionService] interrupted-row record failed", recordErr);
      }
    }
    console.warn("[quickPracticeSessionService] batched grade failed", error);
    return {
      outcome: "skipped-error",
      entries: baseEntries,
      calls: 1,
      sentQNumbers,
      unsolicitedQNumbers: [],
      overCapQNumbers,
      miOutcomes,
      error: error instanceof Error ? error.message : String(error),
      // BUGFIX-1 (P3): the thrown error's NAME, carried so the page can tell a
      // SignInAgainError apart by name. Read as a plain field, not by `instanceof`.
      ...(typeof (error as { name?: unknown } | null)?.name === "string"
        ? { errorName: (error as { name: string }).name }
        : {}),
      // J2 — read by NAME, like the errors above (aiClient is mocked whole in some suites).
      ...((error as { name?: unknown } | null)?.name === "GradingJobInterruptedError"
        ? { jobInterrupted: error as GradingJobInterruptedError }
        : {}),
    };
  }

  if (!response || response.ok !== true || !Array.isArray(response.results)) {
    return {
      outcome: "skipped-error",
      entries: baseEntries,
      calls: 1,
      sentQNumbers,
      unsolicitedQNumbers: [],
      overCapQNumbers,
      miOutcomes: [],
      error: (response && response.error) || "The batched grade did not come back.",
    };
  }

  // ★ EVERY RETURNED qNumber MUST BE ONE WE SENT. A reply about a question we did not
  // ask is a silent correctness failure no type check can see, so it is dropped and
  // REPORTED — never merged onto whichever displayed question happens to share the index.
  const sent = new Set(sentQNumbers);
  const unsolicitedQNumbers: number[] = [];
  const byQNumber = new Map<number, WorksheetQuestionGrade>();
  for (const result of response.results) {
    const qNumber = Number(result && result.qNumber);
    if (!Number.isFinite(qNumber) || !sent.has(qNumber)) {
      if (Number.isFinite(qNumber)) unsolicitedQNumbers.push(qNumber);
      continue;
    }
    if (!byQNumber.has(qNumber)) byQNumber.set(qNumber, result);
  }

  // MISSING-PAGE-1 (owner ruling 10 Dec 2026, every surface): an answer not found on the photo is "Not attempted · 0" on what the
  // set SHOWS and SAVES (the paper rule: only when something real was graded). The MI feed below keeps reading the RAW rows, so a
  // not-found answer is never a mistake and never an attempt.
  const shownRows = new Map(notFoundAsNotAttempted([...byQNumber.values()]).map((r) => [r.qNumber, r] as const));
  const entries = answers.map((answer) => {
    const entry = localEntry(answer);
    const sentRow = byQNumber.get(answer.qNumber);
    if (!sentRow) return entry;
    // REVIEW S2: an answer the student also gave IN THE APP (an MCQ pick, typed working) was not "missing from the photo" — it is
    // never converted or flagged (an MCQ is scored from its pick, as before).
    const inApp = nonEmpty(answer.pickedOption) || nonEmpty(answer.textAnswer);
    const result = inApp ? sentRow : shownRows.get(answer.qNumber) ?? sentRow;
    if (isNotFoundNotAttempted(result)) entry.notFoundOnPages = true;
    const raw = batchGradeToCheckSolution(result);
    // ★★★ SITE 1 of 2 — WHAT THE SCORECARD RENDERS. `entry.graded` is the value
    // `PracticePage` hands to `buildGradedAnswer`, so an objective question's mark is
    // replaced by the LOCAL compare HERE, before any renderer sees it. Fixing this in the
    // page instead would have left SITE 2 below feeding Mistake Intelligence a wrong mark
    // permanently — a correct screen over a corrupt store, which nothing would ever show.
    const graded = raw ? applyLocalObjectiveMark(answer, raw) : null;
    // PR-2 — the grader answered but did not grade it: keep the state so the sheet can say so.
    if (!raw) {
      const state = gradeStateOf(result);
      if (state !== "graded") entry.notGraded = state;
      const reason = notGradedReasonOf(result);
      if (reason) entry.notGradedReason = reason;
    }
    // couldNotRead → no grade at all. The question stays honestly unattempted-looking
    // rather than being recorded as a 0 the student did not earn. An objective question
    // whose pick could not be resolved arrives here as null for the SAME reason and is
    // treated identically: honest-ungraded, never a derived 0.
    if (graded) entry.graded = graded;
    return entry;
  });

  /* ══════════════════════════════════════════════════════════════════════════
     ★★ §4a · THE MI FEED — the moat, and the thing that goes dark silently.
     ══════════════════════════════════════════════════════════════════════════
     Before WIRE-2 every Quick Practice mistake reached Mistake Intelligence through
     SolutionChecker's `handleCheck` → `recordMistake` + `recordAttempt`. WIRE-2
     removes that call: the panel now SAVES and never grades, so `handleCheck` never
     runs on this surface. ⇒ if this loop is absent, Quick Practice — the highest-
     traffic surface in the product — stops feeding MI entirely, with nothing red
     anywhere: no throw, no type error, no failing gate. That is why it is here and
     why it is mutation-tested.

     ★ THE SAME FRONT DOOR, NOT A SECOND ONE. `recordMistake` + its score twin
     `recordAttempt` are the ONE ingestion pair every graded surface routes through
     (worksheet, chapter test, full mock, C&I). This mirrors `chapterTestGradeService`
     line for line, including the sequential await — `recordMistake` reads and writes
     a device-local dedup list, so a parallel fan-out would race it.

     ★★ AND THE QUESTION ID IS THE BARE BANK ID, DELIBERATELY. Every other batched
     surface namespaces its ids (`ct:`/`fm:`/`ws:`/`ci:`) because their questions are
     synthetic. Quick Practice's are REAL bank questions, and the per-question path
     this replaces wrote the bare id. Namespacing it here would (a) orphan the dedup
     against everything QP has already recorded and (b) break `buildSeenQuestionIds`,
     which reads `questionId` off the attempts stream to build the unique-sets
     seen-set. Same id in, same id out.

     ★ couldNotRead ⇒ NO MI WRITE. The grader could not read that answer, so there is
     no grade and nothing to classify. `batchGradeToCheckSolution` already returns null
     for it; recording a 0 would be the fabrication this module's header forbids. */
  for (const answer of selection.batch) {
    const result = byQNumber.get(answer.qNumber);
    if (!result) continue;
    // J2b (D30-2): a row recorded when the job was interrupted is not recorded twice.
    if (alreadyRecorded.has(answer.qNumber)) continue;
    // eslint-disable-next-line no-await-in-loop
    await feedMi(answer, result);
  }

  return {
    outcome: "graded",
    entries,
    calls: 1,
    sentQNumbers,
    unsolicitedQNumbers,
    overCapQNumbers,
    miOutcomes,
  };
}

/** QP-MISSING-PAGE-1 — what an "Upload the missing page" grade did on a Quick Practice set. */
export type QuickPracticeMissingPageOutcome =
  | { kind: "merged"; entries: QuickPracticeEntry[]; changed: number[]; earlierPage?: true }
  | { kind: "unread"; earlierPage?: true };

/**
 * QP-MISSING-PAGE-1 (DURABLE-CI-1 scope 2; owner rulings A of MISSING-PAGE-1, 10 Dec 2026) — "Upload the missing page" on a graded
 * Quick Practice set. ONLY the listed answers (no answer found on their photo / photo too blurry; `listed` = their qNumbers) are
 * graded, from the ONE page the student uploads (the document transport), under the SET's own id — so fair use and the charge count
 * ONLY those that come back graded (server/grading/charge.cjs), each once (the listed rows were not chargeable on the first grade).
 * The same job path as the paper surfaces (#2010 review N1): content-derived Idempotency-Key, the job kept per student + set in
 * sessionStorage (a reload or a retry resumes it, never a second charge), and a DIFFERENT page sent while an earlier one is still
 * stored waits for the earlier one.
 * MERGE: a listed answer takes its new grade only when it came back a real grade; still not found / still blurry keeps its row
 * (never a guessed mark). MI: only the newly graded answers, once each, through the batch's own MI path (bare bank ids). The page
 * re-writes the set's record from the merged entries (its record effect).
 */
export async function gradeQuickPracticeMissingPage(args: {
  worksheetId: string;
  subject?: string;
  answers: QuickPracticeSavedAnswer[];
  entries: QuickPracticeEntry[];
  listed: number[];
  image: { imageBase64: string; imageMimeType: string };
  user: AuthUser | null | undefined;
  /** Test seam. Production omits it and gets `gradeWorksheet`. */
  grade?: (req: Parameters<typeof gradeWorksheet>[0], opts?: PaidCallOptions) => Promise<WorksheetGradeResponse>;
}): Promise<QuickPracticeMissingPageOutcome> {
  const { worksheetId, subject, user, image } = args;
  const grade = args.grade ?? gradeWorksheet;
  const byQ = new Map(args.answers.map((a) => [a.qNumber, a] as const));
  let listed = [...new Set(args.listed)].filter((n) => byQ.has(n)).sort((a, b) => a - b);
  if (listed.length === 0) return { kind: "unread" };
  const { missingPageJob, missingPageKey, priorMissingPage } = await import("./missingPagePlan");
  let key = await missingPageKey(worksheetId, listed, image.imageBase64);
  const jobUid = user?.uid && !user.isLocalSession ? user.uid : null;
  // #2010 review N1: an earlier page of this set still stored -> finish IT first (its answers, its key; polled, nothing sent).
  const prior = priorMissingPage(jobUid, worksheetId, key);
  if (prior) {
    listed = prior.indexes.filter((n) => byQ.has(n));
    key = prior.key;
    if (listed.length === 0) return { kind: "unread", earlierPage: true };
  }
  const job = missingPageJob(worksheetId, { uid: jobUid, key, indexes: listed, resume: !!prior });
  const questions = listed.map((n) => buildBatchQuestionInput(byQ.get(n)!));
  const reply = await grade(
    { worksheetId, ...(subject ? { subject } : {}), questions, imageBase64: image.imageBase64, imageMimeType: image.imageMimeType },
    { surface: "quick-practice", job },
  );
  const earlier = prior ? { earlierPage: true as const } : {};
  if (!reply || reply.ok !== true || !Array.isArray(reply.results)) return { kind: "unread", ...earlier };
  const sent = new Set(listed);
  const rowByQ = new Map<number, WorksheetQuestionGrade>();
  for (const r of reply.results) {
    const n = Number(r && r.qNumber);
    if (sent.has(n) && !rowByQ.has(n)) rowByQ.set(n, r);
  }
  const changed: number[] = [];
  const entries = args.entries.map((e) => ({ ...e }));
  for (const n of listed) {
    const row = rowByQ.get(n);
    const answer = byQ.get(n)!;
    // only a REAL grade replaces the row: still not found / still blurry keeps it (never a guessed mark)
    if (!row || !isGradedQuestion(row) || isNotFoundOnPages(row)) continue;
    const raw = batchGradeToCheckSolution(row);
    const graded = raw ? applyLocalObjectiveMark(answer, raw) : null;
    if (!graded) continue;
    const i = entries.findIndex((e) => e.questionId === String(answer.questionId));
    if (i < 0) continue;
    const { notFoundOnPages: _nf, notGraded: _ng, notGradedReason: _nr, notAttempted: _na, ...rest } = entries[i];
    entries[i] = { ...rest, graded };
    changed.push(n);
    try {
      // eslint-disable-next-line no-await-in-loop
      await feedQuickPracticeMi({ user: user ?? null, subject, worksheetId }, answer, row);
    } catch (e) {
      console.warn("[quickPracticeSessionService] MI record for a missing-page answer failed (grade preserved)", e);
    }
  }
  if (changed.length === 0) return { kind: "unread", ...earlier };
  return { kind: "merged", entries, changed, ...earlier };
}
