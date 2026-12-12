/**
 * C12-TS-RUNNER-1 - the Class 12 twins of the Class 10 free-test helpers (lib/testSeries/seriesAccess.ts), for ONE product: the paper
 * key of a Class 12 sitting, the counted Class 12 tests, and whether THIS paper is the account's free test with written checking.
 * The SERVER pins and decides every free check (testSeriesChecks.cjs, family c12-std / c12-app); this only decides what the page SHOWS.
 * PURE.
 */
import { freeTestWrittenAllowed, freeWrittenCheckDisabled } from "../testSeries/seriesAccess";
import { c12ChapterTests, c12FullPapers, C12_PRODUCTS } from "./c12Catalogue";

const PREFIXES: ReadonlyArray<{ prefix: string; key: string }> = C12_PRODUCTS.flatMap((p) =>
  [...c12ChapterTests(p), ...c12FullPapers(p)].map((d) => ({ prefix: d.worksheetIdPrefix, key: d.key })),
);

/** "fm-c12s-01--abc" -> "TS12S-FM-01"; null for anything else (every Class 10 worksheet id). */
export function c12PaperKeyOfWorksheetId(worksheetId: string | null | undefined): string | null {
  const id = String(worksheetId ?? "");
  return PREFIXES.find((x) => id.startsWith(x.prefix))?.key ?? null;
}

type Rec = { surface: string; gradedAt?: number; worksheetId?: string };
const counted = (r: Rec) => (r.surface === "chapter-test" || r.surface === "full-mock") && c12PaperKeyOfWorksheetId(r.worksheetId) !== null;

/** Class 12 tests sat (records of the caller's product, already filtered by the page). */
export function countC12TestsTaken(records: readonly Rec[]): number {
  return records.filter(counted).length;
}

function firstC12PaperKey(records: readonly Rec[]): string | null {
  let best: { at: number; key: string | null } | null = null;
  for (const r of records) {
    if (!counted(r)) continue;
    const at = typeof r.gradedAt === "number" && Number.isFinite(r.gradedAt) ? r.gradedAt : Number.POSITIVE_INFINITY;
    if (!best || at < best.at) best = { at, key: c12PaperKeyOfWorksheetId(r.worksheetId) };
  }
  return best ? best.key : null;
}

/** May this signed-in, non-owner account upload written answers on THIS Class 12 paper as the product's ONE free test? */
export function c12FreeWritten(
  access: { canCheck: boolean; freeTest?: { paperKey: string | null } | null },
  paperKey: string,
  records: readonly Rec[],
): boolean {
  if (access.canCheck) return false;
  return freeTestWrittenAllowed({
    disabled: freeWrittenCheckDisabled(),
    paperKey,
    server: access.freeTest ?? null,
    testsTaken: countC12TestsTaken(records),
    firstTestPaperKey: firstC12PaperKey(records),
  });
}
