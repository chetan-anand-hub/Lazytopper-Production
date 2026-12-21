/**
 * DEPLOY-MIDTEST-1 — while a sitting is on screen, (1) hold the sitting guard (sittingGuard.ts) and (2) once per page load, when
 * the browser is idle, fetch the lazy chunks the upload -> grade -> scorecard path otherwise requests ON DEMAND.
 *
 * WHY (19 Dec 2026). A tab keeps the hashed chunks of the deployment that served it only while the shared `__vdpl` cookie still
 * names that deployment; any page load in another tab (or Rolling Releases moving traffic) re-pins every tab to the new one,
 * whose files carry new hashes. A chunk first requested AFTER that moment 404s and the global ErrorBoundary replaces the sitting
 * with a reload. Fetched while the sitting starts, the same modules are already in this document's module map, so the later
 * `import()` (React.lazy or a plain dynamic import - the same URL) resolves with no network at all.
 *
 * ★ These are the SAME import specifiers the surfaces use, so nothing is fetched twice and no new chunk is created. All small
 *   (~90 KB raw together); the PDF makers come through pdfPreload.ts, which fetches them only on a fast network or a desktop
 *   (21 Dec 2026: five deploys in one morning, and the graded sheet and notebook of a 3-hour mock could not be downloaded in its tab).
 * ★ Every failure is swallowed (the on-demand load then runs as before); a failed loader is retried at the next sitting.
 * ★ Not in the entry chunk: only the surface pages import this file (PERF-3 entry budget unchanged).
 */
import { useEffect } from "react";
import { holdSitting } from "./sittingGuard";

export type ChunkLoader = () => Promise<unknown>;

/** The on-demand chunks of the upload -> grade -> scorecard path, shared by the six grading surfaces. */
export const SITTING_CHUNKS: readonly ChunkLoader[] = [
  // grade (aiClient's on-demand imports)
  () => import("../ai/gradingJobs"),
  () => import("../ai/gradingTransport"),
  () => import("../services/uploadLimits"),
  () => import("../services/freeCheckClient"),
  // upload tray (PageTray's on-demand imports)
  () => import("../services/assemblePagesPdf"),
  () => import("../services/shrinkPdf"),
  () => import("../services/uxTelemetry"),
  // the scorecard's own lazy parts (ResultsScorecard, PackPromoLazy)
  () => import("../components/results/BoardScoreBlock"),
  () => import("../components/results/SectionTypeLens"),
  () => import("../components/results/LockedDetail"),
  () => import("../components/testSeries/WrittenCheckGate"),
  () => import("../components/packs/PackPromoCard"),
  // the results screen's lazy extras (FullMockPage / ChapterTestPage / WorksheetGradePanel)
  () => import("../components/paperChecks/PaperCheckExtras"),
  () => import("../components/testAnalysis/TestAnalysisPanel"),
  () => import("../components/testAnalysis/C12TestAnalysisPanel"),
  () => import("../components/grading/MissingPageUploadDialog"),
  // its own inner lazy dialogs, and the one PracticePage loads directly (opened at upload)
  () => import("../components/results/MissingPageDialog"),
  () => import("../components/grading/MissingPagesDialog"),
  () => import("../components/checkimprove/MarkOnPhoto"),
  // DOWNLOAD-AFTER-UPDATE-1: the graded-sheet and mistake-notebook PDF makers (fast network / desktop only, pdfPreload.ts)
  () => import("../components/worksheet/pdfPreload").then((m) => m.preloadPdfEngineIfAllowed()),
];

const warmed = new WeakSet<ChunkLoader>();

/** Runs every loader not yet loaded on this page; never rejects. Resolves to how many loaded now. */
export async function warmSittingChunks(loaders: readonly ChunkLoader[] = SITTING_CHUNKS): Promise<number> {
  const todo = loaders.filter((l) => !warmed.has(l));
  todo.forEach((l) => warmed.add(l));
  const results = await Promise.all(
    todo.map((l) => {
      try {
        return Promise.resolve(l()).then(
          () => true,
          () => {
            warmed.delete(l);
            return false;
          },
        );
      } catch {
        warmed.delete(l);
        return Promise.resolve(false);
      }
    }),
  );
  return results.filter(Boolean).length;
}

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * Hold the sitting guard while `active`, and fetch the sitting chunks at the first idle moment after it turns on.
 * `active` = a test is being taken, an answer sheet is picked / uploading, a grade is in flight, or this sitting's result is on screen.
 */
export function useSittingGuard(active: boolean, loaders: readonly ChunkLoader[] = SITTING_CHUNKS): void {
  useEffect(() => {
    if (!active) return undefined;
    const release = holdSitting();
    let cancel: () => void = () => undefined;
    if (typeof window !== "undefined") {
      const w = window as IdleWindow;
      if (typeof w.requestIdleCallback === "function") {
        const id = w.requestIdleCallback(() => void warmSittingChunks(loaders), { timeout: 4000 });
        cancel = () => w.cancelIdleCallback?.(id);
      } else {
        const t = window.setTimeout(() => void warmSittingChunks(loaders), 1500);
        cancel = () => window.clearTimeout(t);
      }
    }
    return () => {
      cancel();
      release();
    };
  }, [active, loaders]);
}
