// src/pages/tutor/practiceHandback.ts
// TUTOR-PRACTICE-RETURN-1 — what the student did in the tutor's Quick Practice panel, handed back IN MEMORY
// when the panel closes, so the tutor can teach to the student's OWN pick and words.
//
// Live finding (owner, 19 Dec 2026): after "Practise this chapter" the tutor knew the score ("0 of 1") but, on
// "Go through them", explained the key without ever saying the student had picked C, or touching the belief
// the student had typed ("the angle of incidence along the normal is 90 degrees"). The attempts leg it read
// carries marks only; the picks and the typed working lived in the panel's state and were dropped on close.
//
// The handback rides the overlay's close (never a URL, never storage, never a log): the page reports a getter,
// the host calls it once on close, and the tutor keeps the result only for the return turns of this visit, as
// the Answer Checker overlay does with its graded response. The tutor NEVER grades (D-TUT-8): `workMarked` is
// true only when the session's own grader marked that working, and the marks are the grader's.
//
// Pure — no React, no network, no storage.

import type { CheckSolutionResponse, WorksheetGradeResponse } from "../../ai/aiClient";
import type { TutorPracticeItem, TutorReturnedWork } from "../../ai/tutorClient";
import { isGradedQuestion } from "../../lib/mistakeDisplay";
import { MAX_STEP_WORK, MAX_TOTAL_WORK, RETURNED_WORK_DIGEST_ENABLED, buildReturnedWork } from "./tutorRoundTrip";

/** At most this many questions are handed back (a tutor set is short; QP caps the count at 10). */
export const MAX_HANDBACK_ITEMS = 10;
/** One question's text and one option's text, as the tutor reads them. */
const MAX_QUESTION_CHARS = 600;
const MAX_OPTION_CHARS = 160;

/** One displayed question of the panel's set, as the page knows it at close. */
export interface PracticeHandbackQuestion {
  qNumber: number;
  questionId: string;
  questionText: string;
  options: readonly string[] | null;
  /** The option index the student tapped (null: no tap). */
  pickIndex: number | null;
  /** The bank key's option index (-1 / null: the key cannot be told — never guessed). */
  keyIndex: number | null;
  /** The card's verdict on the tap (null: no tap). */
  pickCorrect: boolean | null;
  /** The student's TYPED working (saved, else the unsaved draft). Never a photo. */
  typedWorking: string | null;
  /** TUTOR-PRACTICE-PHOTO-1 - true when the student uploaded a photo / PDF of working for this question (saved or
   *  draft). Only the FACT rides the handback: the image itself never leaves the page. */
  uploadedWorking?: boolean;
  /** The session grader's result for this question, when the set was finished and its working graded. */
  graded: CheckSolutionResponse | null;
}

export interface PracticeHandback {
  /** The bank ids of the set (so the tutor's quick check never repeats one the student just answered). */
  questionIds: string[];
  items: TutorPracticeItem[];
  /** The grader's step digest of the questions that WERE marked (the shipped returnedWork `steps`). */
  graded: WorksheetGradeResponse | null;
}

const clip = (v: unknown, max: number): string => {
  const t = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}\u2026` : t;
};

/** "(c) Both A and R are true …" — the letter the student saw and the option's text. */
export function optionLabel(options: readonly string[] | null | undefined, index: number | null | undefined): string {
  if (!Array.isArray(options) || typeof index !== "number" || index < 0 || index >= options.length || index >= 26) return "";
  const text = clip(String(options[index] ?? ""), MAX_OPTION_CHARS);
  return text ? `(${String.fromCharCode(97 + index)}) ${text}` : "";
}

/** The option's letter alone, upper-case, as the card shows it ("C"); "" when there is none. */
export function optionLetterOf(label: string | undefined): string {
  const m = /^\(([a-z])\)/.exec(label || "");
  return m ? m[1].toUpperCase() : "";
}

/**
 * Build the handback from the panel's questions. A question the student did not touch (no tap, no working,
 * no grade) is left out: there is nothing of theirs to teach from. Working is bounded per question
 * (MAX_STEP_WORK) and in total (MAX_TOTAL_WORK) — the server re-caps both. Returns null when nothing is left.
 */
export function buildPracticeHandback(questions: readonly PracticeHandbackQuestion[]): PracticeHandback | null {
  const items: TutorPracticeItem[] = [];
  const results: Array<CheckSolutionResponse & { qNumber: number }> = [];
  let budget = MAX_TOTAL_WORK;
  const questionIds: string[] = [];
  for (const q of [...questions].sort((a, b) => a.qNumber - b.qNumber)) {
    if (q.questionId) questionIds.push(String(q.questionId));
    if (items.length >= MAX_HANDBACK_ITEMS) continue;
    const pick = typeof q.pickIndex === "number" ? optionLabel(q.options, q.pickIndex) : "";
    const key = optionLabel(q.options, q.keyIndex);
    const graded = q.graded && isGradedQuestion(q.graded) ? q.graded : null;
    let work = clip(q.typedWorking, MAX_STEP_WORK);
    if (work.length > budget) work = "";
    const uploaded = q.uploadedWorking === true;
    if (!pick && !work && !graded && !uploaded) continue;
    const item: TutorPracticeItem = { q: q.qNumber };
    const question = clip(q.questionText, MAX_QUESTION_CHARS);
    if (question) item.question = question;
    if (pick && typeof q.pickCorrect === "boolean") {
      item.pick = pick;
      item.correct = q.pickCorrect;
      if (key) item.key = key;
    }
    if (work) {
      item.work = work;
      budget -= work.length;
      item.workMarked = !!graded;
    }
    if (uploaded) {
      item.uploaded = true;
      item.workMarked = !!graded;
    }
    if (graded) {
      const total = Number(graded.totalMarks);
      const awarded = Number(graded.marksAwarded);
      if (Number.isFinite(total) && total > 0 && Number.isFinite(awarded) && awarded >= 0 && awarded <= total) {
        item.marks = { awarded, total };
      }
      results.push({ ...graded, qNumber: q.qNumber });
    }
    items.push(item);
  }
  if (items.length === 0) return null;
  return {
    questionIds,
    items,
    graded: results.length ? ({ results } as unknown as WorksheetGradeResponse) : null,
  };
}

/** The one-shot model context for the return turns: the per-question picks + working, and the grader's step
 *  digest of whatever was marked. Null when there is nothing. */
export function practiceReturnedWork(handback: PracticeHandback | null | undefined): TutorReturnedWork | null {
  if (!handback || handback.items.length === 0) return null;
  const digest = handback.graded
    ? buildReturnedWork({ response: handback.graded, includeDigest: RETURNED_WORK_DIGEST_ENABLED })
    : null;
  const out: TutorReturnedWork = { practice: handback.items.map((i) => ({ ...i })) };
  if (digest?.steps?.length) out.steps = digest.steps;
  return out;
}

/** The questions the student got wrong, with the pick named — the ones the opener can name. */
export function wrongPicks(handback: PracticeHandback | null | undefined): TutorPracticeItem[] {
  return (handback?.items || []).filter((i) => i.pick && i.correct === false);
}

/** The questions whose typed or uploaded working was NOT marked (the set was not finished, or not graded). */
export function unmarkedWorking(handback: PracticeHandback | null | undefined): TutorPracticeItem[] {
  return (handback?.items || []).filter((i) => (i.work || i.uploaded) && i.workMarked !== true);
}
