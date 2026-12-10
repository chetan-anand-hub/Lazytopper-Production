// src/services/checkImproveGradeService.ts
//
// Check & Improve — the session PERSISTENCE seam (C&I PR-1): the thin service that
// makes a graded C&I session a first-class SessionSurface, mirroring
// fullMockGradeService. It does NOT grade — the page's existing grade calls
// (checkSolutionImage / gradeWorksheet) and its MI feed (recordMistake +
// recordAttempt, stable ids, re-grade dedup) are byte-unchanged; this module only
// writes the durable record + per-question payload AFTER a successful grade, via
// the SAME writeSessionRecord / writeSessionPerQuestion every surface uses
// (idempotent by id = code; honest-failure gated; never blocks the shown grade).
//
// HONESTY (locked C&I spec §4):
//   • a `mixed` session (no single topic resolved) writes topicKeys: [] — marks +
//     four-type only, NEVER single-topic progress by majority guess;
//   • a session where NOTHING was graded (couldNotRead everything / a failed call)
//     writes NO record — no grade → no fabricated history entry;
//   • an externally uploaded question has no bank questionId → its concept is
//     unknowable → questionIds stays [] (concept derivation is bank-matched-only);
//   • topicSource is stamped at write time from the LIVE session — never backfilled.

import { singleNotFoundAsNotAttempted } from "../lib/notFoundNotAttempted";
import { noteFirstGraded } from "../analytics/firstGraded";
import type { AuthUser } from "../context/AuthContext";
import type { CheckSolutionResponse, WorksheetGradeResponse } from "../ai/aiClient";
import {
  buildCheckImproveSessionRecord,
  writeSessionRecord,
  writeSessionPerQuestion,
  noteSessionQuestionTexts,
  type SessionSubject,
  type SessionTopicSource,
} from "./sessionRecords";
import { applyReveal, isRevealableRow } from "../lib/revealAnswer";
import { REVEAL_FAILED_COPY } from "../lib/revealAnswerCopy";
import { recordRevealOnServer } from "./revealAnswerClient";
import { isGradedQuestion, v2GradeFields } from "../lib/mistakeDisplay";

/** The page's DesktopSubject ("Maths" | "Science") → the record store's subject. */
export function toSessionSubject(subject: string): SessionSubject {
  return /sci/i.test(String(subject || "")) ? "science" : "maths";
}

/**
 * Derive the session's topic provenance from the EXISTING detect-then-confirm flow
 * (this tags the flow's output — the correction UI itself is untouched):
 *   no single topic resolved (empty slug / the MIX code) → "mixed";
 *   the student touched the topic/subject correction        → "confirmed";
 *   accepted the AI's read without touching it              → "inferred".
 * "bank-matched" is intentionally NOT derivable here — C&I has no bank-match path
 * yet (reserved in the union, emitted by no writer; see SessionTopicSource).
 */
export function deriveTopicSource(topicSlug: string, topicTouched: boolean): SessionTopicSource {
  if (!String(topicSlug || "").trim()) return "mixed";
  return topicTouched ? "confirmed" : "inferred";
}

/**
 * Adapt a SINGLE-question C&I grade (a CheckSolutionResponse) into the unified
 * one-question WorksheetGradeResponse shape the record builder + stored scorecard
 * consume — the exact inverse of the page's `multiQuestionToCsr`. Pure; grade
 * numbers pass through untouched (nothing re-derived, nothing invented).
 *
 * SCORECARD-MI-1 PR-2 (H4/H9) — superseded by owner ruling 2026-10-05 (taxonomy and wording;
 * marks not counts). The adapter itself now carries what the grade says, so EVERY reader of
 * the adapted response — the stored record and payload, the scorecard, the tutor overlay's
 * in-hand response — sees the same thing through ONE path (the caller-side `withObjectiveEcho`
 * / `withV2Echo` patches are retired):
 *   - GA-38: the grader's `objective: true` echo (a re-opened single MCQ never shows "0 marks"
 *     step chips again); absent on the grade → absent here, never invented;
 *   - the GRADER-CORE-1 v2 fields (`answerMismatch`, `objectiveResolved`, `marksLostByType`,
 *     `rubric`, a true `couldNotRead`) — only those actually present, so a legacy grade's
 *     shape is byte-identical;
 *   - an answer that was NOT graded (could not be read, option unread, answer does not match
 *     the question) makes the paper say so honestly: nothing graded, one pending — never a
 *     graded 0.
 */
export function singleCheckToWorksheetResponse(graded: CheckSolutionResponse): WorksheetGradeResponse {
  const totalMarks = Number(graded.totalMarks) || 0;
  const marksAwarded = Number(graded.marksAwarded) || 0;
  // MISSING-PAGE-1 (owner ruling 10 Dec 2026, every surface): the answer not found on the page is "Not attempted · 0" (MI is fed
  // from the RAW check, which stays not graded — so never a mistake); an unreadable answer stays not graded.
  const result = singleNotFoundAsNotAttempted({
    qNumber: 1,
    couldNotRead: false,
    totalMarks,
    ok: true,
    marksAwarded,
    percentage: Number(graded.percentage) || 0,
    annotatedSteps: graded.annotatedSteps ?? [],
    mistakeSummary: graded.mistakeSummary ?? {
      conceptual: 0,
      calculation: 0,
      silly: 0,
      presentation: 0,
    },
    teacherNote: graded.teacherNote ?? "",
    ...(graded.objective === true ? { objective: true } : {}),
    ...v2GradeFields(graded),
    // MISSING-PAGE-1: the grader's note on a not-graded answer travels, so "not found on the page" is told from "could not read".
    ...(graded.couldNotRead === true && typeof (graded as { note?: unknown }).note === "string" ? { note: (graded as { note?: string }).note } : {}),
    // GRADED-SHEET-V2 (owner 9 Dec 21:18) — the full worked solution the check returned (AC-SOLUTION-1) is kept on the
    // saved result, so a re-opened check's graded sheet prints it too. Display only: no mark, type or MI reads it.
    ...(graded.modelSolution ? { modelSolution: graded.modelSolution } : {}),
  } as WorksheetGradeResponse["results"][number]);
  if (!isGradedQuestion(result)) {
    return {
      ok: true,
      results: [result],
      totalQuestions: 1,
      gradedCount: 0,
      pendingCount: 1,
      gradedMarksAwarded: 0,
      gradedMarksTotal: 0,
      worksheetTotalMarks: totalMarks,
    };
  }
  return {
    ok: true,
    results: [result],
    totalQuestions: 1,
    gradedCount: 1,
    pendingCount: 0,
    gradedMarksAwarded: Number(result.marksAwarded) || 0,
    gradedMarksTotal: totalMarks,
    worksheetTotalMarks: totalMarks,
  };
}

export type PersistCheckImproveOutcome =
  | "recorded"
  | "skipped-nothing-graded"
  | "skipped-no-user"
  | "skipped-error";

/**
 * Persist ONE graded C&I session: the SessionRecord + its perQuestion payload.
 * Idempotent by id = the durable CI code (a re-grade under the frozen code
 * overwrites, never duplicates — the same contract as the MI dedup). Honest-failure
 * gated and best-effort: a persistence miss only logs, never surfaces a grading
 * error (the grade is already on screen).
 */
export function persistCheckImproveSession(args: {
  user: AuthUser | null | undefined;
  code: string;
  title: string;
  subject: SessionSubject;
  /** The confirmed canonical slug, or "" when no single topic resolved (MIX). */
  topicSlug: string;
  topicSource: SessionTopicSource;
  response: WorksheetGradeResponse;
  /** MEASURE-1 B — which C&I path graded this (analytics label only; changes nothing persisted). */
  path?: "single" | "multi";
}): PersistCheckImproveOutcome {
  const { user, code, title, subject, topicSlug, topicSource, response, path } = args;
  // No grade → no record: a session where nothing could be read leaves no
  // fabricated history entry (couldNotRead singles never even reach here).
  if (!response || response.gradedCount <= 0) return "skipped-nothing-graded";
  const uid = user?.uid;
  if (!uid || user?.isLocalSession) return "skipped-no-user";
  try {
    const record = buildCheckImproveSessionRecord({
      code,
      title,
      subject,
      topicSlug,
      topicSource,
      response,
      uid,
    });
    writeSessionRecord(user, record);
    // MEASURE-1 B — observe only. The caller names its path; absent, a one-question paper is "single".
    const ciPath = path ?? (response.results.length === 1 ? "single" : "multi");
    noteFirstGraded(uid, record, ciPath === "single" ? "check_improve_single" : "check_improve_multi");
    writeSessionPerQuestion(user, {
      ref: record.perQuestionRef,
      code,
      worksheetId: record.worksheetId,
      surface: "check-improve",
      gradedAt: record.gradedAt,
      response,
    });
    return "recorded";
  } catch (error) {
    console.warn("[checkImproveGradeService] session record write failed", error);
    return "skipped-error";
  }
}

/**
 * REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer" on an Answer Checker whole-paper check
 * (fresh, or re-opened from My results). The server records it first (paper `ci:<code>`; it then never marks that question of the
 * paper again, "Mark it on your photo" included); only then is the row "Not attempted · 0" (final), its stored worked solution
 * kept on it, and the paper re-saved under the SAME code (persistCheckImproveSession: the record + its per-question payload, with
 * the question texts riding again). No MI entry, no attempt, never a grade call or a charge.
 */
export async function revealCheckImproveQuestion(args: {
  user: AuthUser | null | undefined;
  code: string;
  title: string;
  subject: SessionSubject;
  topicSlug: string;
  topicSource: SessionTopicSource;
  response: WorksheetGradeResponse;
  index: number;
  questionText: string | null | undefined;
  /** Every question's text in result order, re-noted for the payload write (TUTOR-RETURN-SHEET-1). */
  questionTexts?: string[] | null;
}): Promise<{ kind: "revealed"; response: WorksheetGradeResponse; persisted: PersistCheckImproveOutcome } | { kind: "failed"; message: string }> {
  const row = args.response.results[args.index];
  if (!row || !isRevealableRow(row)) return { kind: "failed", message: REVEAL_FAILED_COPY };
  const server = await recordRevealOnServer({ worksheetId: `ci:${args.code}`, questions: [{ qNumber: row.qNumber, questionText: args.questionText }] });
  if (!server.ok) return { kind: "failed", message: server.message };
  const merged = applyReveal(args.response, [args.index]);
  if (args.questionTexts) noteSessionQuestionTexts(`ci:${args.code}`, args.questionTexts);
  const persisted = persistCheckImproveSession({
    user: args.user,
    code: args.code,
    title: args.title,
    subject: args.subject,
    topicSlug: args.topicSlug,
    topicSource: args.topicSource,
    response: merged,
    path: "multi",
  });
  return { kind: "revealed", response: merged, persisted };
}
