/**
 * SCORECARD-HONEST-1 R4 / DELTA-NA-1 R4b (owner ruling 10 Dec 2026, 20:36 IST: "a student may not really know the answers, that's also a
 * drop") - the one rule for the arrow on a "change since last time" line (Chapter Test, Full Mock and its history rows).
 *
 *   · ▲ and ▼ both always show; ▲ never carries a note.
 *   · A ▼ on a paper with Not-attempted marks appends " · N marks not attempted"; where this paper's share is unknown there is no note.
 * "Unknown" is `null`: a count-only grade or an older record never has its share guessed. PURE: no imports.
 */

/** The Not-attempted marks a stored record carries (its versioned `marksLostByType.unattempted`), or null when it carries none.
 *  NA-INCOMPLETE-1: a record that also carries `marksLostIncomplete` (skipped parts of ANSWERED questions, merged into
 *  `unattempted`) has it taken out, so "not attempted" means whole blank questions; an older record reads exactly as before. */
export function recordNotAttemptedMarks(
  record:
    | { marksLostByType?: Partial<Record<string, number>> | null; marksLostByTypeVersion?: unknown; marksLostIncomplete?: number | null }
    | null
    | undefined,
): number | null {
  if (!record || record.marksLostByTypeVersion == null || !record.marksLostByType) return null;
  const n = Number(record.marksLostByType.unattempted);
  if (!Number.isFinite(n)) return null;
  const inc = Number(record.marksLostIncomplete);
  return Math.max(0, Math.round((n - (Number.isFinite(inc) && inc > 0 ? inc : 0)) * 100) / 100);
}

/** The arrow for a change of `delta` marks, or null when there is no change (R4b: a drop always shows its arrow). */
export function deltaArrow(delta: number): "▲" | "▼" | null {
  if (!Number.isFinite(delta) || delta === 0) return null;
  return delta > 0 ? "▲" : "▼";
}

/** R4b - the note a ▼ line carries when THIS paper has Not-attempted marks: " · 24 marks not attempted". Empty for ▲, for no
 *  Not-attempted marks, and when this paper's share is unknown (null) - never guessed. */
export function notAttemptedDeltaNote(arrow: "▲" | "▼" | null, currentNotAttempted: number | null): string {
  if (arrow !== "▼" || currentNotAttempted === null || !(currentNotAttempted > 0)) return "";
  const n = Math.round(currentNotAttempted * 100) / 100;
  return ` · ${n} mark${n === 1 ? "" : "s"} not attempted`;
}
