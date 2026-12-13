/**
 * C12-TS-RUNNER-1 - the Class 12 twin of `useSeriesAccess` (WrittenCheckGate.tsx): the SAME SeriesAccess shape the runner pages read,
 * decided ONLY by the Class 12 product's own pack (owner ruling 12 Dec 2026: a Board Pass or the Class 10 Test Series never unlocks
 * Class 12). With `pc` null (every Class 10 route) it asks nothing and returns a fixed value the page never reads.
 */
import { useC12Ownership } from "../../lib/testSeriesC12/c12Ownership";
import type { TestSeriesFreeTest, TestSeriesStatus } from "../../services/packs";
import type { C12PaperClass } from "./paperClassContext";
import type { SeriesAccess } from "./WrittenCheckGate";

export function useC12SeriesAccess(uid: string | null | undefined, pc: C12PaperClass | null): SeriesAccess {
  const { state, refresh } = useC12Ownership(pc ? uid ?? null : null, pc ? pc.product : null);
  const owns = state.phase === "ready" && state.owns;
  return {
    canCheck: owns,
    canDownload: owns,
    checking: Boolean(pc && uid) && state.phase === "loading",
    failed: Boolean(pc && uid) && state.phase === "error",
    ownsSeries: owns,
    // The C12 shapes are the Class 10 ones (paper keys TS12S-... instead of TS-...).
    status: state.phase === "ready" ? (state.status as TestSeriesStatus | null) : null,
    freeTest: state.phase === "ready" && !state.owns ? (state.freeTest as TestSeriesFreeTest | null) : null,
    retry: refresh,
  };
}
