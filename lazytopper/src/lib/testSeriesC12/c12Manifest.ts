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
import { assembleChapterTests, assembleFullPapers, buildPool, type C12AssembleOptions, type C12DrawnPaper, type C12Pool } from "./c12Assemble";
import { C12_MATHS_PRODUCTS, type C12Family, type C12Product } from "./c12Catalogue";

/** TS-OR-CHOICE-1: `orPairs` (slot row id -> its OR alternative) when the paper has internal choices. Each alternative is a written
 *  question of the paper for the server (in questionIds, sectionBEQuestionIds and textHashes, AFTER the paper's own rows), so a
 *  grade request naming it is admitted by the unchanged per-id text-hash check. */
export type C12ManifestEntry = Omit<SeriesPaperManifestEntry, "subject"> & { subject: "Maths" | "Chemistry"; family: C12Family; orPairs?: Record<string, string> };
/** TS-OR-CHOICE-1: `or` maps a slot's row id to its OR alternative's row id (absent = a paper without internal choices). */
export type C12PinnedSpec = SeriesPinnedSpec & { family: C12Family; or?: Record<string, string> };
export type C12PaperIds = Record<string, C12PinnedSpec>;

/** The server's hash of a RAW question text (it canonicalises internally). */
export type RawTextHasher = (rawText: unknown) => string;

export interface C12Build {
  entries: C12ManifestEntry[];
  paperIds: C12PaperIds;
  pools: Partial<Record<C12Product, C12Pool>>;
  /** key -> drawn paper (units, CBQ, family per question) for the report and the guard. */
  drawn: Map<string, C12DrawnPaper>;
  fmRowUse: Partial<Record<C12Product, Map<string, number>>>;
  ctRowUse: Partial<Record<C12Product, Map<string, number>>>;
}

/** The manifest of `products` (default: the MATHS products, Standard 041 + Applied 241, the testSeriesPapersC12.json build).
 *  CHEM-PRODUCT-1: `["chemistry"]` builds the Chemistry papers by the SAME assembler and rules (its own 70-mark blueprint, CBQ >= 35,
 *  unit marks, one row per family, the row cap) for c12ChemPaperIds.json / server/data/testSeriesPapersC12Chem.json. */
export function buildC12Manifest(
  banks: Partial<Record<C12Product, readonly CanonicalQuestion[]>>,
  hashText: RawTextHasher,
  products: readonly C12Product[] = C12_MATHS_PRODUCTS,
  opts: C12AssembleOptions = {},
): C12Build {
  const entries: C12ManifestEntry[] = [];
  const paperIds: C12PaperIds = {};
  const drawn = new Map<string, C12DrawnPaper>();
  const pools = {} as Partial<Record<C12Product, C12Pool>>;
  const fmRowUse = {} as Partial<Record<C12Product, Map<string, number>>>;
  const ctRowUse = {} as Partial<Record<C12Product, Map<string, number>>>;
  for (const product of products) {
    const pool = buildPool(product, banks[product] ?? []);
    pools[product] = pool;
    const ct = assembleChapterTests(pool, opts);
    const fm = assembleFullPapers(pool, opts);
    ctRowUse[product] = ct.rowUse;
    fmRowUse[product] = fm.rowUse;
    const push = (
      def: { key: string; family: C12Family; number: number; paperCode: string; worksheetIdPrefix: string },
      paper: C12DrawnPaper,
      topicKey: string | null,
    ) => {
      const written = paper.questions.filter((q) => q.section !== "A").map((q) => q.id);
      // TS-OR-CHOICE-1: the alternatives, in paper order, after the paper's own rows (Section A never has one).
      const alts = paper.questions.flatMap((q) => (q.alt ? [{ id: q.id, alt: q.alt.id }] : []));
      const orPairs = Object.fromEntries(alts.map((a) => [a.id, a.alt]));
      const textHashes: Record<string, string> = {};
      for (const id of [...written, ...alts.map((a) => a.alt)]) textHashes[id] = hashText((pool.byId.get(id) as CanonicalQuestion).questionText);
      entries.push({
        key: def.key,
        subject: product === "chemistry" ? "Chemistry" : "Maths",
        kind: paper.kind,
        number: def.number,
        paperCode: def.paperCode,
        topicKey,
        worksheetIdPrefix: def.worksheetIdPrefix,
        questionIds: [...paper.questions.map((q) => q.id), ...alts.map((a) => a.alt)],
        sectionBEQuestionIds: [...written, ...alts.map((a) => a.alt)],
        textHashes,
        family: def.family,
        ...(alts.length > 0 ? { orPairs } : {}),
      });
      paperIds[def.key] = {
        ids: paper.questions.map((q) => q.id),
        sections: paper.questions.map((q) => q.section).join(""),
        family: def.family,
        ...(alts.length > 0 ? { or: orPairs } : {}),
      };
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
