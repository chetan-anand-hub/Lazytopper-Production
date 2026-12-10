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

import { noteFirstGraded } from "../analytics/firstGraded";
import type { AuthUser } from "../context/AuthContext";
import type { WorksheetGradeResponse } from "../ai/aiClient";
import {
  buildCheckImproveSessionRecord,
  writeSessionRecord,
  writeSessionPerQuestion,
  noteSessionQuestionTexts,
  type SessionPerQuestionPayload,
  type SessionRecord,
  type SessionSubject,
  type SessionTopicSource,
} from "./sessionRecords";
import type { CiMiItem, CiSingleMi } from "./ciRecordBuilders";
import type { ServerMiIntake } from "./durableRecordPlan";
import { applyReveal, isRevealableRow } from "../lib/revealAnswer";
import { REVEAL_FAILED_COPY } from "../lib/revealAnswerCopy";
import { recordRevealOnServer } from "./revealAnswerClient";

/** The page's DesktopSubject ("Maths" | "Science") → the record store's subject. */
export function toSessionSubject(subject: string): SessionSubject {
  return /sci/i.test(String(subject || "")) ? "science" : "maths";
}

// DURABLE-CI-1: `deriveTopicSource` and `singleCheckToWorksheetResponse` moved byte-for-byte to ./ciRecordBuilders (pure — the
// grading server builds the durable Answer Checker record with them too); re-exported here, so no caller changes.
export { deriveTopicSource, singleCheckToWorksheetResponse } from "./ciRecordBuilders";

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

/* ── DURABLE-CI-1 — the Answer Checker's MI calls and its durable save, shared by the page and the app-open reconciler ── */

/** ONE recorded question of an Answer Checker paper → the MI front door + its score twin (the page's recordCiQuestion, moved here
 *  so the next app open feeds a paper graded while away through the SAME calls, on the same stable ids). Returns whether MI took it. */
export async function recordCiMiItem(user: AuthUser | null | undefined, code: string, it: CiMiItem): Promise<boolean> {
  const { recordMistake } = await import("./mistakeIntelligence");
  const { recordAttempt } = await import("./practiceInsights");
  const rec = await recordMistake(user ?? null, it.csr, {
    subject: it.filing.subject,
    topic: it.filing.topicName,
    topicKey: it.filing.topicSlug,
    question: it.question,
    questionId: it.questionId,
    surface: "check-improve",
    submissionId: code,
  });
  recordAttempt(user ?? null, {
    subject: it.filing.subject,
    topic: it.filing.topicName,
    topicKey: it.filing.topicSlug,
    question: it.question,
    questionId: it.questionId,
    marksScored: it.csr.marksAwarded,
    marksAvailable: it.csr.totalMarks,
    mode: "graded",
    // H1 — the same submission identity as the MI entry above.
    surface: "check-improve",
    submissionId: code,
    grade: it.csr,
  });
  return rec.outcome === "logged" || rec.outcome === "duplicate" || rec.outcome === "skipped-clean" || rec.outcome === "skipped-not-attempted";
}

/** A single check → the MI front door + its score twin (the page's persistMistakeLog, moved here). Returns the MI outcome. */
export async function recordCiSingleMi(user: AuthUser | null | undefined, code: string | undefined, mi: CiSingleMi): Promise<string> {
  const { recordMistake } = await import("./mistakeIntelligence");
  const { recordAttempt } = await import("./practiceInsights");
  const rec = await recordMistake(user ?? null, mi.graded, {
    subject: mi.subject,
    topic: mi.topicName,
    topicKey: mi.topicSlug, // canonical slug → aligns the weak-area bridge
    question: mi.question,
    // SCORECARD-MI-1 (D5) — stable identity: this session + this question. A re-grade replaces its entry.
    surface: "check-improve",
    submissionId: code,
  });
  recordAttempt(user ?? null, {
    subject: mi.subject,
    topic: mi.topicName,
    topicKey: mi.topicSlug,
    question: mi.question,
    marksScored: mi.graded.marksAwarded,
    marksAvailable: mi.graded.totalMarks,
    mode: "graded",
    marksSource: (mi.marksSource as never) ?? undefined,
    detectionOverride: mi.detectionOverride,
    surface: "check-improve",
    submissionId: code,
    grade: mi.graded,
  });
  return rec.outcome;
}

/**
 * Save an Answer Checker result built by ciRecordBuilders (the record + its payload, the same documents persistCheckImproveSession
 * writes). `gradeKey` names the grade the save belongs to (a fresh background grade with a plan), so stored MI-intake fields are
 * carried only from the SAME grade; `keepPending` keeps the intake "pending" when the page could not claim it (review R1).
 */
export function persistCiBuilt(args: {
  user: AuthUser | null | undefined;
  record: SessionRecord;
  payload: SessionPerQuestionPayload;
  path: "single" | "multi";
  gradeKey?: string | null;
  keepPending?: { key: string; mi: ServerMiIntake } | null;
}): PersistCheckImproveOutcome {
  const { user, record, payload, path, gradeKey = null, keepPending = null } = args;
  if (!payload.response || payload.response.gradedCount <= 0) return "skipped-nothing-graded";
  const uid = user?.uid;
  if (!uid || user?.isLocalSession) return "skipped-no-user";
  try {
    const toWrite: SessionRecord = {
      ...record,
      ...(gradeKey ? { miIntakeKey: gradeKey } : {}),
      ...(keepPending ? { miIntake: "pending" as const, miIntakeKey: keepPending.key } : {}),
    };
    writeSessionRecord(user, toWrite);
    noteFirstGraded(uid, toWrite, path === "single" ? "check_improve_single" : "check_improve_multi");
    writeSessionPerQuestion(user, {
      ...payload,
      ...(gradeKey ? { miIntakeKey: gradeKey } : {}),
      ...(keepPending ? { miIntake: keepPending.mi, miIntakeKey: keepPending.key } : {}),
    });
    return "recorded";
  } catch (error) {
    console.warn("[checkImproveGradeService] session record write failed", error);
    return "skipped-error";
  }
}
