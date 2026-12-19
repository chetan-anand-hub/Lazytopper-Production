/**
 * DEPLOY-MIDTEST-1 — "a sitting is on screen" for this tab: a test being taken, an answer sheet being picked or uploaded, a
 * grade in flight, or the just-graded result of that sitting. Each grading surface holds the guard while its sitting is
 * active (see `useSittingGuard` in sittingWarm.ts) and releases it when the sitting ends or the page unmounts.
 *
 * WHY. A production deploy mid-sitting (19 Dec 2026, Class 12 Maths full paper) made a lazy chunk of the results path 404:
 * the `__vdpl` asset pin is ONE cookie shared by every tab, so any page load on the new deployment re-pins the old tab too.
 * The throw reached the global ErrorBoundary, which replaced the whole sitting with a reload. While the guard is held, a
 * lost chunk in an optional part of the screen renders nothing instead (ChunkQuietBoundary) and never spends or triggers the
 * one automatic reload (chunkReload.ts, unchanged).
 *
 * This module imports nothing (it is read from the scorecard chunk and the surface pages; it must never pull code anywhere).
 */

let holds = 0;

/** Marks a sitting active until the returned release is called. Release is idempotent. */
export function holdSitting(): () => void {
  holds += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds = Math.max(0, holds - 1);
  };
}

/** True while any surface on this page holds a sitting. */
export function isSittingActive(): boolean {
  return holds > 0;
}

/** Tests only. */
export function resetSittingGuardForTest(): void {
  holds = 0;
}
