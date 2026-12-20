// src/lib/satPaperVersion.ts
//
// DOWNLOAD-ROBUST-1 (incident 20 Dec 2026, Class 12 Chemistry FM-2): a student sat a paper, the paper was re-pinned (#2195,
// C12-PAPER-VERSION-1), and the paper page's "Answer key (PDF)" then printed the CURRENT version - not the paper he wrote. This finds
// the student's own latest sitting of the SAME paper whose questions differ from the paper on the page, so the page can offer the
// answer key for the paper he sat beside the current one. Every Test Series family (Class 10 Maths / Science, Class 12 041 / 241 /
// 043): a paper is identified by its worksheetId prefix (`fm-ts1-m1--`, `ct-ts1-real-numbers--`, `fm-c12c-02--`, `ct-c12s-07--`).
// PURE.

export interface SatRecordLike {
  id: string;
  surface?: string;
  worksheetId?: string | null;
  questionIds?: ReadonlyArray<string | number> | null;
  gradedAt?: number | string | null;
  status?: string;
}

/** The paper part of a worksheetId: everything up to and including the first "--" (null when there is none). */
export function paperPrefixOf(worksheetId: string | null | undefined): string | null {
  const w = String(worksheetId ?? "");
  const i = w.indexOf("--");
  return i > 0 ? w.slice(0, i + 2) : null;
}

const timeOf = (v: SatRecordLike["gradedAt"]): number => {
  const n = typeof v === "number" ? v : Date.parse(String(v ?? ""));
  return Number.isFinite(n) ? n : 0;
};

/**
 * The latest Chapter Test / Full Mock sitting of the paper `current` is (same worksheetId prefix) whose written question set is NOT
 * the current paper's - i.e. the student sat an earlier version. Null when there is none, or when the sitting is this very paper.
 */
export function satEarlierVersion<R extends SatRecordLike>(
  records: ReadonlyArray<R>,
  current: { worksheetId: string; questions: ReadonlyArray<{ id?: string | number | null }> } | null | undefined,
): R | null {
  if (!current) return null;
  const prefix = paperPrefixOf(current.worksheetId);
  if (!prefix) return null;
  const now = new Set(current.questions.map((q) => String(q.id ?? "")));
  let best: R | null = null;
  for (const r of records) {
    if (r.surface !== "full-mock" && r.surface !== "chapter-test") continue;
    if (!r.worksheetId || paperPrefixOf(r.worksheetId) !== prefix || r.worksheetId === current.worksheetId) continue;
    const ids = Array.isArray(r.questionIds) ? r.questionIds.map(String) : [];
    if (ids.length === 0) continue;
    const same = ids.length === now.size && ids.every((id) => now.has(id));
    if (same) continue;
    if (!best || timeOf(r.gradedAt) > timeOf(best.gradedAt)) best = r;
  }
  return best;
}

/** The button for the sat version's key, and the current key's label beside it. */
export function satKeyLabel(code: string): string {
  return `⤓ Answer key for the paper you sat (${code})`;
}
export const CURRENT_KEY_LABEL = "⤓ Answer key — current version (PDF)";

/** DOWNLOAD-ROBUST-1 (review): the sat version's key could not be rebuilt (a question the bank no longer serves) - said plainly,
 *  never the generic "couldn't make the PDF". */
export const SAT_KEY_REBUILD_FAILED_LINE =
  "We couldn't rebuild the paper you sat to make its answer key. Its worked solutions are on that result in My results.";
