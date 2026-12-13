// src/services/weakAreas.ts
//
// MI-FIX-1 — THE weak-area list, moved out of pages/WeakAreaPracticePage (which re-exports every
// name) so the MI card can count EXACTLY the chapters Weak Area Practice lists, from the same
// model, through the same gate and the ONE weak-marks rule (`weakMarksOf`, services/meSplit).
// Pure over the shared read model; no device-local input.

import {
  boardChapterKey,
  modelNamesWeakness,
  rungNamesWeakness,
  subjectRungOf,
  type StudyReadModel,
} from "./progressReadModel";
import { weakMarksOf } from "./meSplit";
import { desktopTopicForWeakAreaKey } from "../lib/desktop/topics";
import { chapterUnit } from "../config/syllabus2026-27";

/** A weak area named from the shared read model (never device-local data). */
export interface WeakArea {
  /** Board chapter key (one of the 26). */
  topicKey: string;
  topicName: string;
  subject: "Maths" | "Science";
  /** MI-FIX-1 — the chapter's OPEN knowledge-gap marks in the window (`weakMarksOf`): conceptual
   *  marks lost on attempted work minus those a later correct answer won back. Ordering only. */
  marksLost: number;
  /** The chapter's weakest Exam Trends concept rows (≤ 3), weakest first. Names only. */
  weakConcepts: Array<{ key: string; label: string }>;
}

/** At most this many weakest concepts are named per chapter (the Tutor brief's cap). */
export const MAX_WEAK_CONCEPTS = 3;

export type WeakAreaFilter = "All" | "Maths" | "Science";

/** The paper of a board chapter key, or null when it resolves to none. */
export function chapterSubject(key: string): "Maths" | "Science" | null {
  const meta = desktopTopicForWeakAreaKey(key);
  if (meta?.subject) return meta.subject;
  const unit = chapterUnit(key)?.subject;
  return unit === "science" ? "Science" : unit === "maths" ? "Maths" : null;
}

/**
 * ME-ENGINE-1 PR-2c — Me's gate for the paper ON SCREEN. A one-paper tab asks that paper's own
 * rung (`rungNamesWeakness`); "All" asks `modelNamesWeakness` (every paper with graded answers
 * must pass; none → false). No model (loading, signed out, failed read) → false.
 */
export function emptyListGateMet(model: Pick<StudyReadModel, "progress" | "subject"> | null, subjectFilter: WeakAreaFilter): boolean {
  if (!model) return false;
  if (subjectFilter === "All") return modelNamesWeakness(model);
  return rungNamesWeakness(subjectRungOf(model.progress, subjectFilter === "Maths" ? "maths" : "science"));
}

/**
 * THE weak-area list, from the shared read model only:
 *   - nothing unless Me's gate for the paper on screen is met (`emptyListGateMet`);
 *   - a chapter is listed when its own paper's rung passes (`rungNamesWeakness`), it has a gated
 *     topic rung, and the ONE rule names it weak (`weakMarksOf` > 0) — MI-FIX-1: a chapter that
 *     lost only careless, exam-technique, unrecorded or not-attempted marks is NOT weak, and a gap
 *     won back by a later correct answer on the same concept no longer counts;
 *   - most open knowledge-gap marks first (the chapter key breaks a tie);
 *   - each chapter's weakest concepts are its EXAM TRENDS concept rows the same rule names weak,
 *     most first (label breaks a tie). A kept, unmapped subtopic row is never named here.
 */
export function weakAreasFromModel(
  model: Pick<StudyReadModel, "progress" | "subject"> | null,
  subjectFilter: WeakAreaFilter,
): WeakArea[] {
  if (!model || !emptyListGateMet(model, subjectFilter)) return [];
  const progress = model.progress;
  const out: WeakArea[] = [];
  for (const rung of progress.topics ?? []) {
    const key = boardChapterKey(rung.key);
    if (!key) continue;
    const subject = chapterSubject(key);
    if (!subject) continue;
    if (subjectFilter !== "All" && subject !== subjectFilter) continue;
    if (!rungNamesWeakness(subjectRungOf(progress, subject === "Science" ? "science" : "maths"))) continue;
    const weak = weakMarksOf(rung);
    if (weak === null || weak <= 0) continue;
    const weakConcepts = (progress.concepts ?? [])
      .filter((c) => c.examConcept === true && boardChapterKey(c.chapter) === key)
      .map((c) => ({ key: c.key, label: c.label, weak: weakMarksOf(c) ?? 0 }))
      .filter((c) => c.weak > 0)
      .sort((a, b) => b.weak - a.weak || a.label.localeCompare(b.label))
      .slice(0, MAX_WEAK_CONCEPTS)
      .map(({ key: k, label }) => ({ key: k, label }));
    out.push({
      topicKey: key,
      topicName: desktopTopicForWeakAreaKey(key)?.name || rung.label || key,
      subject,
      marksLost: weak,
      weakConcepts,
    });
  }
  return out.sort((a, b) => (b.marksLost !== a.marksLost ? b.marksLost - a.marksLost : a.topicKey.localeCompare(b.topicKey)));
}
