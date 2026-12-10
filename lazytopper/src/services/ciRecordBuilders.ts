// src/services/ciRecordBuilders.ts
//
// DURABLE-CI-1 (owner ruling 10 Dec 2026: "every graded result is saved to the student's account even if the tab closes") — the PURE
// builders of an Answer Checker result, for the WHOLE PAPER (multi-question upload) and the SINGLE QUESTION check. The page calls them
// for what it shows, saves and feeds Mistake Intelligence; the grading server calls the SAME functions (through durableRecordPlan.ts and
// its `.ts` transpile) to save the result into the student's account when the job ends, even if the tab was closed. One builder, so the
// server's record IS the page's record (parity pinned by ciRecordBuilders.test.ts).
//
//   • deriveTopicSource / singleCheckToWorksheetResponse — moved byte-for-byte from checkImproveGradeService.ts (re-exported there).
//   • countResolvedTopics / ciPaperMixLabel — moved byte-for-byte from components/results/scorecardVariants.ts (re-exported there).
//   • multiQuestionToCsr — moved byte-for-byte from pages/desktop/DesktopCheckImprovePage.tsx.
//   • ciPaperShown — the page's own composition after a whole-paper grade (per-question chapters attached, not found counted
//     "Not attempted · 0", one set of counts, the read's section / type lens, a revealed answer's stored worked solution carried).
//   • ciPaperRecord / ciSingleRecord — the record, its per-question payload, and the MI items (each question filed under ITS OWN
//     subject and chapter — a mixed-subject paper exactly as the page files it).
//
// PURE: no Firebase, no window, no fetch.

import type { CheckSolutionResponse, WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import type { DetectionOverrideLog } from "./practiceInsights";
import type { SessionPerQuestionPayload, SessionRecord, SessionSubject, SessionTopicSource } from "./sessionRecords";
import { isGradedQuestion, v2GradeFields, withEffectiveCounts } from "../lib/mistakeDisplay";
import { isNotFoundNotAttempted, withNotFoundAsNotAttempted } from "../lib/notFoundNotAttempted";
import { isRevealedRow } from "../lib/revealAnswerCopy";
import { carryRevealedAnswers } from "../lib/revealAnswer";
import { readTypeOf, sectionBasisOfRead, stampLens } from "../components/results/sectionTypeLens";
import { resolveCanonicalSlug } from "../data/syllabus/canonicalTopicSlug";
import { buildCheckImproveSessionRecord } from "./sessionRecordBuilders";
import { boundedQuestionTexts } from "./questionTexts";
import {
  ciQuestionIds,
  detectedItemForResult,
  detectedTextForResult,
  isMixedPaper,
  perQuestionFiling,
  type CiQuestionFiling,
} from "../utils/checkImprovePaper";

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
  const result = {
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
    // GRADED-SHEET-V2 (owner 9 Dec 21:18) — the full worked solution the check returned (AC-SOLUTION-1) is kept on the
    // saved result, so a re-opened check's graded sheet prints it too. Display only: no mark, type or MI reads it.
    ...(graded.modelSolution ? { modelSolution: graded.modelSolution } : {}),
  };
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
    gradedMarksAwarded: marksAwarded,
    gradedMarksTotal: totalMarks,
    worksheetTotalMarks: totalMarks,
  };
}

/** Count DISTINCT resolved per-question topics on a graded response (empty slugs — the
 *  honest unresolved — never count). Drives the counted "N topics" head/chip. */
export function countResolvedTopics(response: WorksheetGradeResponse): number {
  const seen = new Set<string>();
  for (const r of response.results) {
    if (!isGradedQuestion(r)) continue; // PR-2: not graded (unreadable / mismatch) is never a 0
    const raw = String(r.topicSlug || "").trim();
    if (raw) seen.add(resolveCanonicalSlug(raw) || raw);
  }
  return seen.size;
}

/**
 * SCORECARD-MI-1 (B2) — the honest name of a mixed paper: its real subjects and chapter
 * count ("Maths + Science · 10 chapters"), from the per-question topics the response
 * carries. Null when fewer than two chapters resolved (a single-topic paper keeps its
 * topic name). Never the first question's chapter for all.
 */
export function ciPaperMixLabel(response: WorksheetGradeResponse): string | null {
  const chapters = countResolvedTopics(response);
  const subjects: string[] = [];
  for (const r of response.results) {
    if (!isGradedQuestion(r)) continue; // PR-2: not graded (unreadable / mismatch) is never a 0
    const s = r.topicSubject;
    if ((s === "Maths" || s === "Science") && !subjects.includes(s)) subjects.push(s);
  }
  subjects.sort((a, b) => (a === "Maths" ? -1 : b === "Maths" ? 1 : 0));
  if (chapters < 2 && subjects.length < 2) return null;
  const chapterPart = chapters >= 2 ? `${chapters} chapters` : null;
  return [subjects.length ? subjects.join(" + ") : null, chapterPart].filter(Boolean).join(" · ");
}


// Adapt one legible per-question grade into the CheckSolutionResponse shape the
// MI front door consumes — the SAME shape single-question Check & Improve feeds
// it, so routing + dedup behave identically (mirror of worksheetGradeService).
export function multiQuestionToCsr(g: WorksheetQuestionGrade): CheckSolutionResponse {
  return {
    ok: true,
    totalMarks: Number(g.totalMarks) || 0,
    marksAwarded: Number(g.marksAwarded) || 0,
    percentage: Number(g.percentage) || 0,
    annotatedSteps: g.annotatedSteps ?? [],
    mistakeSummary: g.mistakeSummary ?? { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    teacherNote: g.teacherNote ?? "",
    // SCORECARD-MI-1 PR-2 — the v2 fields (marks per type, grade state) travel to MI.
    ...v2GradeFields(g),
  };
}

/* ── the whole paper ─────────────────────────────────────────────────────────────────────────── */

/** One question's chapter as looked up for the paper (utils/checkImproveDetection PerQuestionTopic). */
export interface CiQuestionTopic {
  qNumber: number;
  topicSlug: string;
  topicName: string;
  subject: "Maths" | "Science" | "";
}
/** The parts of a detected question the result reads (text only). */
export interface CiDetectedLite {
  questionNumber: number;
  questionText: string;
  section?: string | null;
  readMarksSource?: string | null;
  marksSource?: string | null;
  objective?: boolean | null;
}

/**
 * The paper as the page SHOWS and SAVES it after a whole-paper grade (DesktopCheckImprovePage.gradeMultiQuestion, moved here):
 *   1. each question's OWN chapter (and subject) attached (C&I PR-2 item A / SCORECARD-MI-1 B2 / W4);
 *   2. not found = "Not attempted · 0" (MISSING-PAGE-1), one set of counts (SCORECARD-MI-1);
 *   3. the read's section and question type stamped (SCORECARD-SECTION-TYPE-1, display only);
 *   4. a revealed question keeps the worked solution stored on the earlier saved row of this paper (REVEAL-ANSWER-1).
 * PURE: `raw` is never mutated.
 */
export function ciPaperShown(a: {
  raw: WorksheetGradeResponse;
  topics: ReadonlyArray<CiQuestionTopic>;
  detected: ReadonlyArray<CiDetectedLite>;
  earlier: { results: ReadonlyArray<WorksheetQuestionGrade> } | null | undefined;
}): WorksheetGradeResponse {
  const topicByQ = new Map(a.topics.map((t) => [t.qNumber, t]));
  const withTopics: WorksheetGradeResponse = {
    ...a.raw,
    results: a.raw.results.map((r0) => {
      const r = { ...r0 };
      const t = topicByQ.get(r.qNumber);
      if (t && t.topicSlug) {
        r.topicSlug = t.topicSlug;
        r.topicLabel = t.topicName;
        if (t.subject) r.topicSubject = t.subject;
      } else if (t && t.subject) {
        r.topicSubject = t.subject;
      }
      return r;
    }),
  };
  const counted = withEffectiveCounts(withNotFoundAsNotAttempted(withTopics));
  const shownLens = stampLens(counted, (_r, i) => {
    const d = detectedItemForResult(a.detected, counted.results, i);
    if (!d) return null;
    return {
      section: d.section ?? null,
      sectionBasis: sectionBasisOfRead(d.readMarksSource ?? d.marksSource),
      format: readTypeOf(d.objective),
    };
  });
  return carryRevealedAnswers(a.earlier ?? null, shownLens);
}

/** What ONE question of a paper feeds Mistake Intelligence (the page's recordCiQuestion, as data). */
export interface CiMiItem {
  questionId: string;
  question: string;
  filing: CiQuestionFiling;
  csr: CheckSolutionResponse;
}

/** The MI item for row `gi`, or null when nothing is recorded for it (DesktopCheckImprovePage.recordCiQuestion's rules). PURE. */
export function ciMiItem(
  g: WorksheetQuestionGrade,
  gi: number,
  results: ReadonlyArray<WorksheetQuestionGrade>,
  questionIds: ReadonlyArray<string>,
  code: string,
  paperFiling: CiQuestionFiling,
  paperMixed: boolean,
  detected: ReadonlyArray<CiDetectedLite> | null,
): CiMiItem | null {
  if (!detected) return null;
  if (g.couldNotRead) return null;
  // MISSING-PAGE-1: "Not attempted · 0" (not found on the pages) — never MI, never an attempt.
  if (isNotFoundNotAttempted(g)) return null;
  // PR-2 — an answer that was not graded records nothing anywhere.
  if (!isGradedQuestion(g)) return null;
  // REVEAL-ANSWER-1 — a question the student chose to see the answer to is not a mistake and not an attempt.
  if (isRevealedRow(g)) return null;
  return {
    questionId: questionIds[gi],
    // OR-LIVE L1 — the text of THIS question (two questions printed "Q5" keep their own).
    question: detectedTextForResult(detected, results, gi) || `${code} · Q${g.qNumber}`,
    // B2 (GA-16) — this question's OWN subject and chapter, never the first question's.
    filing: perQuestionFiling(g, paperFiling, paperMixed),
    csr: multiQuestionToCsr(g),
  };
}

const sessionSubjectOf = (s: string): SessionSubject => (s === "Science" || s === "science" ? "science" : "maths");

/**
 * The whole paper's record, payload and MI items — persistCheckImproveSession's record + payload (the page's title / mixed rule:
 * "Maths + Science · 10 chapters · CI-…" and no single chapter for a mixed paper) and the per-question MI items. Null when nothing was
 * graded (no record, as on the page). PURE.
 */
export function ciPaperRecord(a: {
  code: string;
  /** The session name minted with the code ("Answer Checker · CI-…" when none). */
  title: string;
  filing: CiQuestionFiling;
  /** The paper's provenance when it is NOT mixed (deriveTopicSource of the confirmed read). */
  topicSource: SessionTopicSource;
  shown: WorksheetGradeResponse;
  detected: ReadonlyArray<CiDetectedLite>;
  uid: string;
}): { record: SessionRecord; payload: SessionPerQuestionPayload; items: CiMiItem[] } | null {
  const { code, shown } = a;
  if (!shown || shown.gradedCount <= 0) return null;
  const paperMixed = isMixedPaper(shown.results);
  const mixLabel = ciPaperMixLabel(shown);
  const record = buildCheckImproveSessionRecord({
    code,
    title: mixLabel ? `${mixLabel} · ${code}` : a.title,
    subject: sessionSubjectOf(a.filing.subject),
    topicSlug: paperMixed ? "" : a.filing.topicSlug,
    topicSource: paperMixed ? "mixed" : a.topicSource,
    response: shown,
    uid: a.uid,
  });
  const questionTexts = boundedQuestionTexts(shown.results.map((_, gi) => detectedTextForResult(a.detected, shown.results, gi)));
  const payload: SessionPerQuestionPayload = {
    ref: record.perQuestionRef,
    code,
    worksheetId: record.worksheetId,
    surface: "check-improve",
    gradedAt: record.gradedAt,
    response: shown,
    ...(questionTexts ? { questionTexts } : {}),
  };
  const ids = ciQuestionIds(code, shown.results);
  const items = shown.results.flatMap((g, gi) => {
    const it = ciMiItem(g, gi, shown.results, ids, code, a.filing, paperMixed, a.detected);
    return it ? [it] : [];
  });
  return { record, payload, items };
}

/* ── the single question ─────────────────────────────────────────────────────────────────────── */

/** What a single check feeds MI (DesktopCheckImprovePage.persistMistakeLog, as data). */
export interface CiSingleMi {
  subject: "Maths" | "Science";
  topicName: string;
  topicSlug: string;
  question: string;
  marksSource?: string;
  detectionOverride?: DetectionOverrideLog | null;
  graded: CheckSolutionResponse;
}

/**
 * A single check's record, payload and MI facts — the page's persistCheckImproveSession(path "single") + persistMistakeLog. Null when
 * the answer was not graded (PR-2 B8: nothing is recorded anywhere). PURE.
 */
export function ciSingleRecord(a: {
  code: string;
  title: string;
  subject: "Maths" | "Science";
  topicName: string;
  topicSlug: string;
  topicSource: SessionTopicSource;
  question: string;
  marksSource?: string;
  detectionOverride?: DetectionOverrideLog | null;
  graded: CheckSolutionResponse;
  uid: string;
}): { record: SessionRecord; payload: SessionPerQuestionPayload; mi: CiSingleMi } | null {
  if (!a.graded || a.graded.ok === false || !isGradedQuestion(a.graded)) return null;
  const response = withEffectiveCounts(singleCheckToWorksheetResponse(a.graded));
  if (response.gradedCount <= 0) return null;
  const record = buildCheckImproveSessionRecord({
    code: a.code,
    title: a.title,
    subject: sessionSubjectOf(a.subject),
    topicSlug: a.topicSlug,
    topicSource: a.topicSource,
    response,
    uid: a.uid,
  });
  const questionTexts = boundedQuestionTexts([a.question]);
  return {
    record,
    payload: {
      ref: record.perQuestionRef,
      code: a.code,
      worksheetId: record.worksheetId,
      surface: "check-improve",
      gradedAt: record.gradedAt,
      response,
      ...(questionTexts ? { questionTexts } : {}),
    },
    mi: {
      subject: a.subject,
      topicName: a.topicName,
      topicSlug: a.topicSlug,
      question: a.question,
      ...(a.marksSource ? { marksSource: a.marksSource } : {}),
      ...(a.detectionOverride !== undefined ? { detectionOverride: a.detectionOverride } : {}),
      graded: a.graded,
    },
  };
}
