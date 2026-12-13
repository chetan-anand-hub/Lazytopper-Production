// src/services/weakMarks.ts — MI-FIX-1: the ONE weak-area rule, a dependency-free leaf (PERF-3: eager
// readers import it without pulling services/miLossLedger into the entry chunk).
import type { RungTrend } from "./progressStore";

const r1 = (n: number): number => Math.round(n * 10) / 10;

/**
 * MI-FIX-1 — THE ONE WEAK-AREA RULE (owner rulings 13 Dec 2026, R1-R5). The marks that make a
 * chapter or concept WEAK: the knowledge-gap (conceptual) marks it lost on attempted work, minus
 * the knowledge marks a later correct answer on that concept won back (progressStore rung fields,
 * services/miLossLedger). Careless marks (calculation, silly) are NOT a weakness (R1); exam
 * technique (presentation) has its own group and is NOT a weakness (R2); not-attempted, blank,
 * revealed, unreadable and interrupted marks are no mistake at all (R4).
 *
 * Every surface that names a weak area asks THIS: Weak Area Practice (list + concepts), Quick
 * Practice's "My weak areas" card, Me's chapter tag, the tutor's weak concepts and the MI card's
 * weak-area count and concept-gap chapter.
 *
 * null when the rung has no marks base, or carries no by-group figure (a rung not built by the
 * cloud read) — the reader then names nothing, never a guess.
 */
export function weakMarksOf(rung: RungTrend | null | undefined): number | null {
  if (!rung) return null;
  const available = rung.marksAvailable;
  const scored = rung.marksScored;
  if (typeof available !== "number" || typeof scored !== "number") return null;
  if (!Number.isFinite(available) || !Number.isFinite(scored)) return null;
  const knowledge = rung.marksKnowledge;
  if (typeof knowledge !== "number" || !Number.isFinite(knowledge)) return null;
  const won = Number(rung.marksKnowledgeWonBack) || 0;
  return Math.max(0, r1(knowledge - Math.max(0, won)));
}

/** MI-FIX-1 — true when the ONE rule names this rung weak (open knowledge-gap marks > 0). */
export function isWeakRung(rung: RungTrend | null | undefined): boolean {
  return (weakMarksOf(rung) ?? 0) > 0;
}
