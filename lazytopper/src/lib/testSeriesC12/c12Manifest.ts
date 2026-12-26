/**
 * C12-TS-PAPERS-1 - the Class 12 Test Series manifests, in the SAME shape as the Class 10 files plus `family`:
 *   server  server/data/testSeriesPapersC12.json  - SeriesPaperManifestEntry (src/lib/testSeries/paperManifest.ts:36-61) + family
 *   client  src/lib/testSeriesC12/c12PaperIds.json - SeriesPinnedSpec { ids, sections } (paperManifest.ts:101-104) + family
 * Text hashes are computed by the caller-supplied hasher, which MUST be the server's own `canonicalQuestionTextHash`
 * (server/services/testSeriesChecks.cjs:154) - the generator and the guard pass exactly that function; nothing here re-implements it.
 * Regenerate: `pnpm --filter lazytopper run gen:c12-test-series-manifest`. C12-CHEM-SAFEGUARD-1: the WRITE steps go through
 * c12WritePlan, which keeps every PUBLISHED paper exactly as committed; a deliberate re-pin needs LT_ALLOW_RESHUFFLE (below).
 */
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { SeriesPaperManifestEntry, SeriesPinnedSpec } from "../testSeries/paperManifest";
import { applySwaps, assembleChapterTests, assembleFullPapers, buildPool, type C12DrawnPaper, type C12Pool } from "./c12Assemble";
import physSwaps from "./c12PhysSwaps.json";
import { C12_MATHS_PRODUCTS, type C12Family, type C12Product } from "./c12Catalogue";

export type C12ManifestEntry = Omit<SeriesPaperManifestEntry, "subject"> & { subject: "Maths" | "Chemistry" | "Physics" | "Biology"; family: C12Family };
export type C12PinnedSpec = SeriesPinnedSpec & { family: C12Family };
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
    const ct = assembleChapterTests(pool);
    const fm = assembleFullPapers(pool);
    // PHYS-PAPERS-1: the reviewed Physics papers keep every pin; only the listed rows are replaced, each in its own slot.
    if (product === "physics") for (const r of [ct, fm]) applySwaps(pool, r, physSwaps);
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
        subject: product === "chemistry" ? "Chemistry" : product === "physics" ? "Physics" : product === "biology" ? "Biology" : "Maths", // PHYS-PRODUCT-1: + Physics; BIO-PRODUCT-1: + Biology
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

/**
 * C12-PAPER-VERSION-1 - a RETIRED version of a Class 12 paper (server/data/testSeriesPapersC12History.json). A re-pin rewrites a
 * paper's manifest entry in place (same key and prefix); the entry it replaces is kept here so a sitting minted on the old pins can
 * still be checked and graded (server: testSeriesChecks verifySubmission). Append-only; never a paper of its own.
 */
export interface C12RetiredVersion {
  key: string;
  worksheetIdPrefix: string;
  family: C12Family;
  retiredVersion: number;
  questionIds: string[];
  sectionBEQuestionIds: string[];
  textHashes: Record<string, string>;
}

const sameWritten = (a: { sectionBEQuestionIds: readonly string[]; textHashes: Record<string, string> }, b: typeof a) =>
  a.sectionBEQuestionIds.length === b.sectionBEQuestionIds.length &&
  a.sectionBEQuestionIds.every((id, i) => id === b.sectionBEQuestionIds[i] && a.textHashes[id] === b.textHashes[id]);

/**
 * The history after a rebuild from `prev` to `next`: every paper whose written ids or hashes changed gets its `prev` entry appended
 * (version = 1 + the highest already retired for that key), unless that exact written set is already retired. PURE, deterministic.
 * The generator's WRITE steps call it, so no re-pin can land without keeping the version it replaces.
 */
export function c12RetiredVersions(
  prev: readonly C12ManifestEntry[],
  next: readonly C12ManifestEntry[],
  history: readonly C12RetiredVersion[],
): C12RetiredVersion[] {
  const out = [...history];
  const nextByKey = new Map(next.map((e) => [e.key, e]));
  for (const old of prev) {
    const now = nextByKey.get(old.key);
    if (!now || sameWritten(old, now)) continue;
    const mine = out.filter((h) => h.key === old.key);
    if (mine.some((h) => sameWritten(h, old))) continue;
    out.push({
      key: old.key,
      worksheetIdPrefix: old.worksheetIdPrefix,
      family: old.family,
      retiredVersion: mine.reduce((m, h) => Math.max(m, h.retiredVersion), 0) + 1,
      questionIds: [...old.questionIds],
      sectionBEQuestionIds: [...old.sectionBEQuestionIds],
      textHashes: Object.fromEntries(old.sectionBEQuestionIds.map((id) => [id, old.textHashes[id]])),
    });
  }
  return out;
}

/**
 * C12-CHEM-SAFEGUARD-1 - what a WRITE step may write. The assembler re-draws every paper from TODAY's bank, so any bank change
 * (a relabel, an eligibility flip, a new row) reshuffles papers students have already sat: on 20 Dec 2026 a fresh Chemistry build
 * changed 68 of the 80 pinned papers (18 chapter tests, all 50 full papers). So a paper already in the committed manifest
 * (PUBLISHED) keeps its committed questions and slots; only its text hashes are re-read from the bank (`hashOf`, null = row gone:
 * keep the committed hash), so a text edit is a same-ids re-pin whose old version c12RetiredVersions keeps. Papers not yet
 * published take the fresh build. `allowReshuffle` is a deliberate re-pin: true (LT_ALLOW_RESHUFFLE=1) takes the fresh build for
 * every paper, a key list (LT_ALLOW_RESHUFFLE=TS12C-FM-03,TS12C-FM-07) for those papers only; the WRITE step then retires every
 * replaced version first (server/data/testSeriesPapersC12History.json).
 * `reshuffled`: the published keys whose fresh draw differs from the committed one (kept unless allowReshuffle). PURE.
 */
export function c12WritePlan(
  fresh: Pick<C12Build, "entries" | "paperIds">,
  committed: readonly C12ManifestEntry[],
  committedIds: C12PaperIds,
  hashOf: (id: string) => string | null,
  allowReshuffle: boolean | readonly string[],
): { entries: C12ManifestEntry[]; paperIds: C12PaperIds; reshuffled: string[] } {
  const published = new Map(committed.map((e) => [e.key, e]));
  const reshuffled = fresh.entries
    .filter((e) => published.has(e.key) && JSON.stringify(fresh.paperIds[e.key]) !== JSON.stringify(committedIds[e.key]))
    .map((e) => e.key);
  if (allowReshuffle === true) return { entries: [...fresh.entries], paperIds: { ...fresh.paperIds }, reshuffled };
  // Published and not named for a re-pin: frozen.
  const redraw = new Set(Array.isArray(allowReshuffle) ? allowReshuffle : []);
  const frozen = (key: string) => published.has(key) && !redraw.has(key);
  const keep = (e: C12ManifestEntry): C12ManifestEntry => {
    if (!committedIds[e.key]) throw new Error(`c12WritePlan: ${e.key} is in the committed server manifest but not in the client pins`);
    const textHashes: Record<string, string> = {};
    for (const id of e.sectionBEQuestionIds) textHashes[id] = hashOf(id) ?? e.textHashes[id];
    return { ...e, textHashes };
  };
  const freshKeys = new Set(fresh.entries.map((e) => e.key));
  const entries = [
    ...fresh.entries.map((e) => (frozen(e.key) ? keep(published.get(e.key)!) : e)),
    // A published paper the fresh build no longer produces stays too (never dropped by a rebuild).
    ...committed.filter((e) => !freshKeys.has(e.key)).map(keep),
  ];
  const paperIds: C12PaperIds = {};
  for (const e of entries) paperIds[e.key] = frozen(e.key) || !fresh.paperIds[e.key] ? committedIds[e.key] : fresh.paperIds[e.key];
  return { entries, paperIds, reshuffled };
}
