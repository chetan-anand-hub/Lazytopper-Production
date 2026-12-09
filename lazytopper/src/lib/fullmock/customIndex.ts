/**
 * FM-CUSTOM-1 - the SERVER-VERIFIABLE index of written (Sections B-E) questions a "Choose chapters" paper may carry.
 *
 * WHY. A Test Series Pack owner who is not a Board Pass holder gets custom papers checked on the pack (server/services/
 * testSeriesChecks.cjs). The server has no question bank (the banks are TypeScript under src/data), so - exactly like the Test Series
 * manifest - it checks each submitted written question against a generated list: its id, its chapter, its marks and a hash of its
 * canonical text. That list is customIndex.generated.json, written by `pnpm --filter lazytopper run gen:fm-custom-index` and read
 * by BOTH sides (the server requires the same file).
 *
 * The page draws a custom paper's written questions ONLY from rows in this index whose text still hashes to the indexed value
 * (`verifiedWrittenIds`), for every student - so a custom paper is always one the server can check, and the draw does not depend on
 * who is signed in. A row added or edited after the last regeneration simply is not drawn into custom papers until the index is
 * regenerated (customIndex.guard.test.ts reports the coverage and fails only when it falls below its floor). Section A rows are
 * auto-scored in the browser and never sent to the server, so they are not restricted.
 *
 * Loaded lazily (dynamic import) only on the "Choose chapters" path - never in the entry chunk.
 */
import type { FMPoolQuestion, FMSubject } from "../../components/fullmock/fullMockBlueprint";

/** Hex characters of the sha256 kept per row (64 bits: collision- and forgery-safe for this use, a third of the size). */
export const CUSTOM_HASH_HEX = 16;

export interface CustomIndexFile {
  version: 1;
  hashHex: number;
  /** Per subject, the chapter slugs in CUSTOM_CHAPTERS order (a row's chapter is an index into this list). */
  chapters: Record<FMSubject, string[]>;
  /** Per subject: [question id, chapter index, marks, text hash]. */
  rows: Record<FMSubject, Array<[string, number, number, string]>>;
}

/** THE canonical text: Unicode NFC, every whitespace run as one space, trimmed (the server's canonicalQuestionText, parity-tested). */
export function canonicalQuestionText(text: unknown): string {
  return String(text == null ? "" : text).normalize("NFC").replace(/\s+/g, " ").trim();
}

/** sha256 hex of the canonical text, first CUSTOM_HASH_HEX characters (WebCrypto - async). */
export async function customTextHash(text: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(canonicalQuestionText(text));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, CUSTOM_HASH_HEX);
}

let indexPromise: Promise<CustomIndexFile> | null = null;
/** The generated index (one lazy chunk, fetched once). */
export function loadCustomIndex(): Promise<CustomIndexFile> {
  if (!indexPromise) {
    indexPromise = import("./customIndex.generated.json").then((m) => (m.default ?? m) as unknown as CustomIndexFile);
    indexPromise.catch(() => {
      indexPromise = null; // a failed chunk fetch may be retried
    });
  }
  return indexPromise;
}

/**
 * The ids of `pool`'s written rows that the server will accept: in the index for `subject`, same chapter, same marks, and the row's
 * text hashes to the indexed hash. Section A (1-mark) rows are not considered (never sent to the server).
 */
export async function verifiedWrittenIds(
  subject: FMSubject,
  pool: ReadonlyArray<Pick<FMPoolQuestion, "id" | "topicSlug" | "marks" | "questionText">>,
  index: CustomIndexFile,
): Promise<Set<string>> {
  const chapters = index.chapters[subject] ?? [];
  const byId = new Map<string, [string, number, number, string]>();
  for (const row of index.rows[subject] ?? []) byId.set(row[0], row);
  const candidates = pool.filter((q) => {
    if (q.marks === 1) return false;
    const row = byId.get(String(q.id));
    return !!row && chapters[row[1]] === q.topicSlug && row[2] === q.marks;
  });
  const hashes = await Promise.all(candidates.map((q) => customTextHash(q.questionText)));
  const out = new Set<string>();
  candidates.forEach((q, i) => {
    if (hashes[i] === byId.get(String(q.id))![3]) out.add(String(q.id));
  });
  return out;
}
