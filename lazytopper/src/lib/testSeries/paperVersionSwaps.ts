/**
 * TS-VERSION-1 (owner rulings 8 Dec 2026 23:07 IST and 9 Dec 2026 03:12 IST) - the SOURCE of every Test Series paper VERSION.
 *
 * A pinned Test Series paper (seriesPaperIds.json / focusSetIds.json, server testSeriesPapers.json / testSeriesFocusSets.json) is
 * never edited: students are mid-attempt, and the server checks each written answer's question text against the pinned hash. A
 * paper whose question must change gets a NEW VERSION instead: version n = the previous version with exactly the swaps below.
 *   - seriesPaperVersions.json (client) and server/data/testSeriesPaperVersions.json (server) are GENERATED from this table
 *     (paperVersions.guard.test.ts, write mode LT_WRITE_TS_PAPER_VERSIONS=1) and the guard proves they equal it.
 *   - a sitting of version n carries `tsv<n>-` right after its worksheet-id prefix (`fm-ts1-s5--tsv2-<t>-<r>`); a sitting with no
 *     marker is version 1. The server admits a sitting against ITS version's written ids + hashes; the paper's key, check count and
 *     free-test pin are the SAME for every version (no extra checks, no new paper in the 180).
 *   - which version a NEW sitting gets: paperVersions.ts `servedPaperVersion` (the version this student already sat, else the latest).
 * Append-only: a version, once shipped, is never changed; a further fix is the next version.
 */

export interface PaperVersionSwap {
  /** The paper's manifest key ("TS-FM-S18", "TS-CT-S07-4", "TS-FS-M-LA-4"). */
  key: string;
  /** 2, 3, … (version 1 is the pinned paper itself). */
  version: number;
  /** old id -> new id, in place (same slot, so the paper keeps its order, sections and blueprint). */
  replace: Readonly<Record<string, string>>;
  /** Why (owner ruling + the defect). */
  why: string;
}

export const PAPER_VERSION_SWAPS: readonly PaperVersionSwap[] = [
  {
    key: "TS-FM-S18",
    version: 2,
    replace: { "LIGHT-EXMPLR-9-MCQ-003": "LIGHT-NCERT-9-MCQ-002" },
    why: "dropped: options (b) and (c) both give a magnified image (no single right option); replaced by a ledger-publish NCERT concave-mirror MCQ (Section A, 1 mark, same chapter)",
  },
  {
    key: "TS-FM-S5",
    version: 2,
    replace: { "METAL-NCERT-3-MCQ-002": "METAL-EXMPLR-3-MCQ-025" },
    why: "dropped: sources disagree on (c) zinc coating vs (d) all of the above, and none is safely right for a frying pan (no single right option); replaced by a ledger-publish Exemplar MCQ (Section A, 1 mark, same chapter). The pack's Mock 5 makes the same swap (PK-S-FULL-M5-V3)",
  },
  {
    key: "TS-FM-S16",
    version: 2,
    replace: { "HERED-EXMPLR-8-MCQ-002": "HERED-EXMPLR-8-MCQ-002-R2" },
    why: "key corrected (b) self pollination -> (c) cross fertilisation, the official NCERT Exemplar key: the progeny come from crossing two plants",
  },
  {
    key: "TS-FM-M13",
    version: 2,
    replace: { "TRIG-N-EXMPLR-8-AR-001": "TRIG-N-EXMPLR-8-AR-001-R2" },
    why: "Assertion corrected to every ACUTE angle (at 0° and 90° there is no right triangle, so 'R explains A' was overstated); key (A), now certain",
  },
  {
    key: "TS-CT-S07-4",
    version: 2,
    replace: { "REPR-EXMPLR-7-SA-009": "REPR-EXMPLR-7-SA-009-R2" },
    why: "part (c) key corrected (DNA content depends on chromosome size as well as number); the chromosome data are now given instead of an internet search",
  },
  {
    key: "TS-FS-M-LA-4",
    version: 2,
    replace: { "TRIG-N-EXMPLR-8-LA-001": "TRIG-N-EXMPLR-8-LA-001-R2" },
    why: "garbled stem ('[Actually prove:]') corrected to the one statement its steps prove: √(sec²θ + cosec²θ) = tan θ + cot θ for acute θ",
  },
];
