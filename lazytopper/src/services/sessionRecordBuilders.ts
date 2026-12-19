// src/services/sessionRecordBuilders.ts
//
// DURABLE-RESULTS-1 (owner request 10 Dec 2026) — the PURE session-record builders, moved here
// byte-for-byte from sessionRecords.ts (which re-exports every one of them, so no caller changes).
//
// WHY A MODULE OF THEIR OWN. The grading server now writes a finished paper's durable record itself
// (server/grading/durableRecord.cjs), so a result reaches the student's account even when the tab
// was closed mid-grade. The server must build the record with THE SAME CODE the page uses — never a
// second, hand-ported builder that could drift. The server loads this file through its existing
// on-demand `.ts` transpile (server/index.cjs), and that is only safe for a module whose whole
// import graph is pure: sessionRecords.ts reaches the client Firebase SDK (firebaseClient.ts
// initialises a Firebase app at import time), so the builders could not stay there.
//
// RULE: this file (and everything it imports) must stay PURE — no Firebase, no window, no fetch.
// server/grading/durableRecord.test (the purity pin) loads it in plain Node and fails on any import
// outside the allow-list.

import { paperSessionSubject } from "../lib/paperSubject";
import { resolveCanonicalSlug } from "../data/syllabus/canonicalTopicSlug";
import type { WorksheetGradeResponse } from "../ai/aiClient";
import type { WorksheetNomenclature } from "../components/worksheet/worksheetNaming";
import type { PersistedWorksheet } from "./worksheetSessionStore";
import {
  MARKS_LOST_BY_TYPE_VERSION,
  effectiveTypeCounts,
  gradeStateOf,
  isGradedQuestion,
  isLossOnlyNotAttempted,
  paperMarksLost,
  roundMarks,
} from "../lib/mistakeDisplay";
import type {
  SessionFocusAggregates,
  SessionFourType,
  SessionQuestionTopic,
  SessionRecord,
  SessionStatus,
  SessionSubject,
  SessionTopicSource,
} from "./sessionRecords";

/** RESULT-LIST-HONEST-1 - true when the response has >=1 GRADED question that is not an objective
 *  item. Objective = Section A (the paper's own section for that qNumber, else the stamped
 *  `section`), the same predicate objectiveQuestions / subjectiveQuestions use. Pure. */
export function responseHasGradedWritten(
  paper: Pick<PersistedWorksheet, "questions">,
  response: Pick<WorksheetGradeResponse, "results">,
): boolean {
  const results = Array.isArray(response?.results) ? response.results : [];
  return results.some((r) => {
    if (!isGradedQuestion(r)) return false;
    const section = paper.questions[r.qNumber - 1]?.section ?? r.section;
    return String(section ?? "").toUpperCase() !== "A";
  });
}

/**
 * SCORECARD-MI-1 PR-2 (H10) — the ONE reduction every record builder uses, so the record's
 * four-type, the scorecard, the PDFs and Mistake Intelligence hold the same numbers (G3):
 *   - `fourType`: per question, `effectiveTypeCounts` — and NOTHING for a question that was
 *     not graded (could not be read, option unread, answer does not match the question; and any
 *     later not-graded state, through the one predicate `isGradedQuestion`) or whose every lost
 *     mark was NOT ATTEMPTED (`isLossOnlyNotAttempted` — the MI front door's own rule);
 *   - the versioned marks, ONLY when the response carries v2 `marksLostByType` (`paperMarksLost`
 *     over the graded questions); a count-only response gets none.
 */
export function recordFourTypeAndMarks(
  results: WorksheetGradeResponse["results"],
): { fourType: SessionFourType; marks: Pick<SessionRecord, "marksLostByType" | "marksLostByTypeVersion" | "marksLostIncomplete"> } {
  const fourType: SessionFourType = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
  for (const r of results) {
    if (!isGradedQuestion(r) || isLossOnlyNotAttempted(r)) continue;
    const c = effectiveTypeCounts(r);
    fourType.conceptual += c.conceptual;
    fourType.calculation += c.calculation;
    fourType.silly += c.silly;
    fourType.presentation += c.presentation;
  }
  // NA-INCOMPLETE-1 (cofounder review of #2187): the stored split stays MERGED, byte-identical to before (`unattempted` =
  // whole blanks + skipped parts, summing to the loss); the "Left incomplete" part rides beside it — on the versioned
  // path ONLY, and only when > 0. A count-only record gains no marks field.
  const pm = paperMarksLost(results);
  const inc = pm?.incomplete ?? 0;
  // `pm` is a fresh object from paperMarksLost: folding the skipped parts back into its own `unattempted` is safe.
  if (pm && inc > 0) pm.byType.unattempted = roundMarks(pm.byType.unattempted + inc);
  return {
    fourType,
    marks: pm ? { marksLostByType: pm.byType, marksLostByTypeVersion: MARKS_LOST_BY_TYPE_VERSION, ...(inc > 0 ? { marksLostIncomplete: inc } : {}) } : {},
  };
}

/**
 * Pure builder: assemble the §1 record from a worksheet + its grade response. The
 * response OMITS per-question topic/subject/section, so those are JOINED from
 * `worksheet.questions`. fourType is the server-reconciled mistakeSummary over
 * LEGIBLE questions only (couldNotRead never fabricated into a mistake or a 0).
 */
export function buildWorksheetSessionRecord(
  worksheet: PersistedWorksheet,
  response: WorksheetGradeResponse,
  nomen: Pick<WorksheetNomenclature, "code">,
  uid: string,
): SessionRecord {
  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const status: SessionStatus =
    response.gradedCount <= 0
      ? "pending-upload"
      : response.pendingCount > 0
        ? "partial"
        : "graded";

  const code = nomen.code;
  return {
    id: code,
    worksheetId: worksheet.worksheetId,
    surface: "worksheet",
    title: worksheet.title,
    subject: /sci/i.test(String(worksheet.subject || "")) ? "science" : "maths",
    topicKeys: Array.from(new Set(worksheet.questions.map((q) => resolveCanonicalSlug(q.topicKey)).filter(Boolean))),
    questionIds: worksheet.questions.map((q) => q.id).filter(Boolean),
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    status,
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `ws:${code}`,
    dedupKey: `${uid}::${code}`,
  };
}

/**
 * Assemble the §1 record for a chapter test from its UNIFIED response — objective
 * (Section A, graded on submit) + subjective (B–D) results in ONE
 * WorksheetGradeResponse (built by chapterTestGradeService). This mirrors
 * buildWorksheetSessionRecord: honest graded subtotal (pending excluded, never a
 * fabricated 0), fourType from per-question mistakeSummary (objective carries none —
 * MCQs are never an MI signal), status from graded/pending counts. Two phases fall
 * out of the same shape: at submit the subjective questions are `couldNotRead`
 * (pending) → status "partial"; after upload they carry real grades → "graded".
 * `sectionBreakdown` is ALWAYS null for chapter-test (decision D3 — the A–D lens is
 * DERIVED at render from the stored per-question marks, never denormalised here).
 */
export function buildChapterTestSessionRecord(args: {
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  topicKey: string;
  response: WorksheetGradeResponse;
  uid: string;
}): SessionRecord {
  const { paper, code, subject, topicKey, response, uid } = args;

  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const status: SessionStatus =
    response.gradedCount <= 0
      ? "pending-upload"
      : response.pendingCount > 0
        ? "partial"
        : "graded";

  return {
    id: code,
    worksheetId: paper.worksheetId,
    surface: "chapter-test",
    title: paper.name ?? paper.title,
    // REVEAL-SUBJECT-1: the PAPER's subject (the caller's — the page route's — only when the paper names none).
    subject: paperSessionSubject(paper, code, subject),
    topicKeys: Array.from(
      new Set(
        [
          resolveCanonicalSlug(topicKey),
          ...paper.questions.map((q) => resolveCanonicalSlug(q.topicKey)),
        ].filter(Boolean),
      ),
    ),
    questionIds: paper.questions.map((q) => q.id).filter(Boolean),
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    status,
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `ct:${code}`,
    dedupKey: `${uid}::${code}`,
    writtenGraded: responseHasGradedWritten(paper, response),
  };
}

/**
 * Assemble the §1 record for a Full Mock from its UNIFIED response (objective
 * Section A graded at submit + subjective B–E graded-or-pending) — the same
 * honest reduction as the chapter-test builder: graded subtotal excludes pending
 * (never a fabricated 0), fourType from per-question mistakeSummary (objective
 * carries none — MCQs are never an MI signal), status from graded/pending counts.
 * `sectionBreakdown` stays NULL (owner decision 3, 2026-07-12): both the section
 * and the chapter lens are DERIVED at render from questionIds/marks — §6
 * derive-don't-denormalize. `focus` carries the §8b aggregates when measured.
 */
export function buildFullMockSessionRecord(args: {
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  response: WorksheetGradeResponse;
  uid: string;
  focus?: SessionFocusAggregates;
}): SessionRecord {
  const { paper, code, subject, response, uid, focus } = args;

  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const status: SessionStatus =
    response.gradedCount <= 0
      ? "pending-upload"
      : response.pendingCount > 0
        ? "partial"
        : "graded";

  return {
    id: code,
    worksheetId: paper.worksheetId,
    surface: "full-mock",
    title: paper.name ?? paper.title,
    // REVEAL-SUBJECT-1: the PAPER's subject (the caller's — the page route's — only when the paper names none). A Maths mock
    // opened from "My results" on the Science route was saved as Science by its reveal-all / grade / mark.
    subject: paperSessionSubject(paper, code, subject),
    topicKeys: Array.from(
      new Set(paper.questions.map((q) => resolveCanonicalSlug(q.topicKey)).filter(Boolean)),
    ),
    questionIds: paper.questions.map((q) => q.id).filter(Boolean),
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    status,
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `fm:${code}`,
    dedupKey: `${uid}::${code}`,
    writtenGraded: responseHasGradedWritten(paper, response),
    ...(focus ? { focus } : {}),
  };
}

/**
 * Assemble the §1 record for a graded Check & Improve session from the SAME unified
 * response shape the other surfaces use (the multi-question path grades through the
 * shared worksheet grader; the single-question path is adapted by
 * checkImproveGradeService). Same honest reductions as the builders above: graded
 * subtotal excludes pending (never a fabricated 0), fourType over LEGIBLE questions
 * only (a bare wrong MCQ carries no mistakeSummary — #348 invariant, honestly null).
 *
 * `questionIds` is ALWAYS [] in PR-1: an externally uploaded question has no bank
 * `questionId`, so its concept (subtopic) is UNKNOWABLE — never fabricated (C&I
 * spec §8). Concept derivation stays bank-matched-only; the [] is the honest gap
 * the solution-cache PR closes later, not a bug.
 *
 * `topicKeys` carries the single confirmed/inferred topic — or [] for a `mixed`
 * session, which NEVER feeds single-topic progress by majority guess (spec §4.1).
 */
export function buildCheckImproveSessionRecord(args: {
  code: string;
  title: string;
  subject: SessionSubject;
  /** The confirmed canonical slug, or "" when no single topic resolved (MIX). */
  topicSlug: string;
  topicSource: SessionTopicSource;
  response: WorksheetGradeResponse;
  uid: string;
}): SessionRecord {
  const { code, title, subject, topicSlug, topicSource, response, uid } = args;

  // H10 — the ONE reduction: not-graded and not-attempted questions carry no type; a v2
  // response also records its versioned marks (recordFourTypeAndMarks).
  const { fourType, marks } = recordFourTypeAndMarks(response.results);

  const status: SessionStatus =
    response.gradedCount <= 0
      ? "pending-upload"
      : response.pendingCount > 0
        ? "partial"
        : "graded";

  const slug = topicSource === "mixed" ? "" : resolveCanonicalSlug(topicSlug);

  // C&I PR-2 (item A/B) — count DISTINCT per-question topics from the (client-enriched)
  // grade response. A DISPLAY count for the "N topics" chip only; it does NOT populate
  // topicKeys (a mixed paper still feeds no single-topic progress — spec §4.1). Empty
  // slugs (the honest unresolved) never count. Absent/0 → the plain "Mixed topics" chip.
  const distinctTopics = new Set<string>();
  for (const r of response.results) {
    const s = String(r.topicSlug || "").trim();
    if (s) distinctTopics.add(resolveCanonicalSlug(s) || s);
  }
  const topicCount = distinctTopics.size;

  // H5 (B2/A3) — each question's OWN subject and chapter, from the same client-enriched
  // per-question read, so a mixed Maths + Science paper is listed under both subjects. Written
  // only when at least one question resolved; an unresolved one is null (never the paper's).
  const questionTopics: SessionQuestionTopic[] = response.results.map((r) => {
    const named = r.topicSubject === "Science" ? "science" : r.topicSubject === "Maths" ? "maths" : null;
    const s = String(r.topicSlug || "").trim();
    return { qNumber: r.qNumber, subject: named, topicSlug: s ? resolveCanonicalSlug(s) || s : null };
  });
  const anyQuestionTopic = questionTopics.some((q) => q.subject !== null || q.topicSlug !== null);

  // W2 (controller ruling) — the history card says "Some pages couldn't be read" ONLY when every
  // not-graded question was an unreadable page; any other not-graded state reads "Some answers
  // weren't graded". Written only when something was not graded.
  const notGradedStates = response.results.filter((r) => !isGradedQuestion(r)).map((r) => gradeStateOf(r));

  return {
    id: code,
    // The same internal anchor the multi-question grade call already uses as its
    // grader worksheetId — never surfaced to the student.
    worksheetId: `ci:${code}`,
    surface: "check-improve",
    title,
    subject,
    topicKeys: slug ? [slug] : [],
    questionIds: [], // external uploads have no bank identity — see the doc comment
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    status,
    fourType,
    ...marks,
    sectionBreakdown: null,
    gradedAt: Date.now(),
    perQuestionRef: `ci:${code}`,
    dedupKey: `${uid}::${code}`,
    topicSource,
    ...(topicCount >= 2 ? { topicCount } : {}),
    ...(anyQuestionTopic ? { questionTopics } : {}),
    ...(notGradedStates.length ? { notGradedAllUnread: notGradedStates.every((s) => s === "could-not-read") } : {}),
  };
}
