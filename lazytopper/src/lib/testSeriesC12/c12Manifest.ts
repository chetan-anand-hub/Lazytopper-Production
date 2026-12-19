/**
 * C12-TS-PAPERS-1 - the Class 12 Test Series manifests, in the SAME shape as the Class 10 files plus `family`:
 *   server  server/data/testSeriesPapersC12.json  - SeriesPaperManifestEntry (src/lib/testSeries/paperManifest.ts:36-61) + family
 *   client  src/lib/testSeriesC12/c12PaperIds.json - SeriesPinnedSpec { ids, sections } (paperManifest.ts:101-104) + family
 * Text hashes are computed by the caller-supplied hasher, which MUST be the server's own `canonicalQuestionTextHash`
 * (server/services/testSeriesChecks.cjs:154) - the generator and the guard pass exactly that function; nothing here re-implements it.
 * Regenerate: `pnpm --filter lazytopper run gen:c12-test-series-manifest` (full, deterministic rebuild; re-runnable until launch).
 */
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { SeriesPaperManifestEntry, SeriesPinnedSpec } from "../testSeries/paperManifest";
import { assembleChapterTests, assembleFullPapers, buildPool, type C12DrawnPaper, type C12Pool } from "./c12Assemble";
import { C12_MATHS_PRODUCTS, type C12Family, type C12MathsProduct } from "./c12Catalogue";

export type C12ManifestEntry = Omit<SeriesPaperManifestEntry, "subject"> & { subject: "Maths" | "Chemistry"; family: C12Family };
export type C12PinnedSpec = SeriesPinnedSpec & { family: C12Family };
export type C12PaperIds = Record<string, C12PinnedSpec>;

/** The server's hash of a RAW question text (it canonicalises internally). */
export type RawTextHasher = (rawText: unknown) => string;

export interface C12Build {
  entries: C12ManifestEntry[];
  paperIds: C12PaperIds;
  pools: Record<C12MathsProduct, C12Pool>;
  /** key -> drawn paper (units, CBQ, family per question) for the report and the guard. */
  drawn: Map<string, C12DrawnPaper>;
  fmRowUse: Record<C12MathsProduct, Map<string, number>>;
  ctRowUse: Record<C12MathsProduct, Map<string, number>>;
}

/** The MATHS manifest (Standard 041 + Applied 241). CHEM-PRODUCT-1: Chemistry's papers are pinned by lane CHEM-PAPERS in their own
 *  files (c12ChemPaperIds.json / server/data/testSeriesPapersC12Chem.json, same shapes, family "c12-chem"), never by this build. */
export function buildC12Manifest(banks: Record<C12MathsProduct, readonly CanonicalQuestion[]>, hashText: RawTextHasher): C12Build {
  const entries: C12ManifestEntry[] = [];
  const paperIds: C12PaperIds = {};
  const drawn = new Map<string, C12DrawnPaper>();
  const pools = {} as Record<C12MathsProduct, C12Pool>;
  const fmRowUse = {} as Record<C12MathsProduct, Map<string, number>>;
  const ctRowUse = {} as Record<C12MathsProduct, Map<string, number>>;
  for (const product of C12_MATHS_PRODUCTS) {
    const pool = buildPool(product, banks[product]);
    pools[product] = pool;
    const ct = assembleChapterTests(pool);
    const fm = assembleFullPapers(pool);
    ctRowUse[product] = ct.rowUse;
    fmRowUse[product] = fm.rowUse;
    const push = (
      def: { key: string; family: C12Family; number: number; paperCode: string; worksheetIdPrefix: string },
      paper: C12DrawnPaper,
      topicKey: string | null,
    ) => {
      const written = paper.questions.filter((q) => q.section !== "A").map((q) => q.id);
      const textHashes: Record<string, string> = {};
      for (const id of written) textHashes[id] = hashText((pool.byId.get(id) as CanonicalQuestion).questionText);
      entries.push({
        key: def.key,
        subject: "Maths",
        kind: paper.kind,
        number: def.number,
        paperCode: def.paperCode,
        topicKey,
        worksheetIdPrefix: def.worksheetIdPrefix,
        questionIds: paper.questions.map((q) => q.id),
        sectionBEQuestionIds: written,
        textHashes,
        family: def.family,
      });
      paperIds[def.key] = { ids: paper.questions.map((q) => q.id), sections: paper.questions.map((q) => q.section).join(""), family: def.family };
      drawn.set(def.key, paper);
    };
    for (const { def, paper } of ct.papers) push(def, paper, def.topicKeys[0]);
    for (const { def, paper } of fm.papers) push(def, paper, null);
  }
  return { entries, paperIds, pools, drawn, fmRowUse, ctRowUse };
}

export function serializeC12PaperIds(ids: C12PaperIds): string {
  return `${JSON.stringify(ids)}\n`;
}

export function serializeC12Manifest(entries: readonly C12ManifestEntry[]): string {
  return `${JSON.stringify(entries, null, 2)}\n`;
}
