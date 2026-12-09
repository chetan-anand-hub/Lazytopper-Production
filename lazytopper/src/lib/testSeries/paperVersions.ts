/**
 * TS-VERSION-1 - the client's Test Series paper VERSIONS (seriesPaperVersions.json, generated from paperVersionSwaps.ts) and the one
 * rule for which version a NEW sitting gets. LAZY-ONLY: imported by the paper builders (pinnedChapterTest / pinnedFullMock /
 * pinnedFocusSet), which the pages dynamic-import, so the JSON never reaches a landing chunk.
 *
 * WHICH VERSION (`servedPaperVersion`): a student who has ALREADY sat this paper - any saved record, any in-progress sitting on this
 * device - is served the version they sat (the highest one they have), so their paper never changes under them. A student who has
 * never sat it gets the LATEST version. When their history could not be read (`sittings` null), the OLD paper (version 1) is served:
 * nothing is ever moved under a student we cannot see. A sitting ALREADY in progress or saved is never rebuilt at all - it restores
 * its own stored paper - so this rule only decides a NEW sitting.
 *
 * Kill switch: VITE_TS_PAPER_VERSIONS_DISABLED (any value but "", "0", "false") -> every NEW sitting is version 1, exactly as before
 * this lane. The server keeps admitting both versions either way (a version-2 sitting already taken stays checkable).
 */
import versions from "./seriesPaperVersions.json";
import type { SeriesPinnedSpec } from "./paperManifest";
import { seriesPaperKeyOfWorksheetId } from "./testSeries";
import { paperVersionOfWorksheetId, withPaperVersion } from "./paperVersionId";
import { tsPinDisabledFor } from "./tsPinFlag";

export { paperVersionOfWorksheetId, withPaperVersion };

export interface SeriesVersionSpec extends SeriesPinnedSpec {
  /** The version number (2, 3, …). */
  v: number;
  /** Focus sets only: the set's marks and time limit (as focusSetIds.json carries them). */
  marks?: number;
  minutes?: number;
}
export type SeriesPaperVersions = Record<string, SeriesVersionSpec[]>;

const ALL = versions as unknown as SeriesPaperVersions;

export function allPaperVersions(): SeriesPaperVersions {
  return ALL;
}

export function tsPaperVersionsDisabled(): boolean {
  const v = import.meta.env?.VITE_TS_PAPER_VERSIONS_DISABLED;
  if (typeof v !== "string") return false;
  const t = v.trim().toLowerCase();
  return t !== "" && t !== "0" && t !== "false";
}

function usable(spec: SeriesVersionSpec | undefined): spec is SeriesVersionSpec {
  return (
    !!spec &&
    Number.isInteger(spec.v) &&
    spec.v >= 2 &&
    Array.isArray(spec.ids) &&
    spec.ids.length > 0 &&
    typeof spec.sections === "string" &&
    spec.sections.length === spec.ids.length &&
    /^[A-E]+$/.test(spec.sections) &&
    new Set(spec.ids).size === spec.ids.length
  );
}

/**
 * TS-VERSION-1: what the pages pass the builders - the worksheet ids of the student's saved records and in-progress sittings, or null
 * when they could not be read. Absent (undefined) = the caller gave nothing: version 1 (the pinned paper), exactly as before.
 */
export interface SittingsInput {
  sittings?: ReadonlyArray<string | null | undefined> | null;
}

/** The version a builder serves for these inputs: absent input -> 1. */
export function versionForBuild(paperKey: string, input: SittingsInput | undefined): number {
  if (!input || input.sittings === undefined) return 1;
  return servedPaperVersion(paperKey, input.sittings);
}

/** The spec of version `v` (≥ 2) of a paper, or null. Version 1 is the pinned paper itself (pinnedSpec / focusSetSpecOf). */
export function paperVersionSpec(paperKey: string, v: number): SeriesVersionSpec | null {
  if (!Number.isInteger(v) || v < 2) return null;
  const spec = (ALL[paperKey] ?? []).find((s) => s.v === v);
  return usable(spec) ? spec : null;
}

/** The latest usable version of a paper (1 when it has none). */
export function latestPaperVersion(paperKey: string): number {
  let latest = 1;
  for (const s of ALL[paperKey] ?? []) if (usable(s) && s.v > latest) latest = s.v;
  return latest;
}

/**
 * The version a NEW sitting of `paperKey` gets. `sittings` = the worksheet ids of this student's saved records and in-progress
 * sittings (any paper; only this paper's count), or null when they could not be read.
 */
export function servedPaperVersion(paperKey: string, sittings: ReadonlyArray<string | null | undefined> | null): number {
  if (tsPaperVersionsDisabled() || tsPinDisabledFor(paperKey)) return 1;
  const latest = latestPaperVersion(paperKey);
  if (latest <= 1) return 1;
  if (sittings === null) return 1;
  let sat = 0;
  for (const id of sittings) {
    if (!id || seriesPaperKeyOfWorksheetId(id) !== paperKey) continue;
    sat = Math.max(sat, paperVersionOfWorksheetId(id));
  }
  if (sat === 0) return latest;
  // The version they sat; one this build no longer knows (cannot happen: versions are append-only) falls back to 1.
  return sat === 1 || paperVersionSpec(paperKey, sat) ? sat : 1;
}
