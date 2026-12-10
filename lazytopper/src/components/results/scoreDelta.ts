/**
 * SCORECARD-HONEST-1 R4 (owner ruling 10 Dec 2026, "hide the down arrow when this paper has unattempted marks") - the one rule for the
 * arrow on a "change since last time" line (Chapter Test, Full Mock and its history rows).
 *
 *   · ▲ always shows: a higher score is higher whatever was left blank.
 *   · ▼ shows ONLY when the CURRENT paper has no Not-attempted marks (a paper with blanks scores lower because of what was not
 *     attempted - calling that a drop is not honest) AND the previous paper's attempted share is KNOWN (it carries the versioned marks
 *     split). Where the previous paper's share is unknown, the line is ▲ only.
 * "Unknown" is `null`: a count-only grade or an older record never has its share guessed. PURE: no imports.
 */

/** The Not-attempted marks a stored record carries (its versioned `marksLostByType.unattempted`), or null when it carries none. */
export function recordNotAttemptedMarks(
  record: { marksLostByType?: Partial<Record<string, number>> | null; marksLostByTypeVersion?: unknown } | null | undefined,
): number | null {
  if (!record || record.marksLostByTypeVersion == null || !record.marksLostByType) return null;
  const n = Number(record.marksLostByType.unattempted);
  return Number.isFinite(n) ? Math.max(0, n) : null;
}

/** The arrow for a change of `delta` marks, or null when the line must not be shown. `current` / `previous` are the papers'
 *  Not-attempted marks (null = unknown). */
export function deltaArrow(delta: number, current: number | null, previous: number | null): "▲" | "▼" | null {
  if (!(Number(delta) !== 0) || !Number.isFinite(delta)) return null;
  if (delta > 0) return "▲";
  return current === 0 && previous !== null ? "▼" : null;
}
