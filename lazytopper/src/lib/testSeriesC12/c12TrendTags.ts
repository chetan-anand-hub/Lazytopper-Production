/**
 * CHIPS-2027-1 (owner ruling 19 Dec 2026) - the two exam-trend chips a Class 12 Test Series question carries:
 *   "Asked in 2019 · 2023 · Comptt 2024 · SQP 2026-27"   the papers this exact question was set in (empty: no chip)
 *   "Important for 2027"                                 with the transparent rule's reason as a second line / tooltip
 *
 * The data is BUILT, never hand-tagged: ./trendTags/<subject>.json is generated from the trends lane's askedIn.json and
 * important2027.json (Chemistry 043, Mathematics 041, Applied Mathematics 241), keeping only ids that exist in the bank on trunk.
 * A row is `[askedIn]` or `[askedIn, reason]`.
 *
 * CLASS 12 ONLY BY CONSTRUCTION: a question is looked up only when its id starts with a Class 12 bank prefix (C12C- / C12M- /
 * C12A-). Every Class 10 id returns null without loading anything. LAZY: each subject's JSON is its own chunk, loaded on demand.
 */
export type C12TrendSubject = "chemistry" | "maths" | "applied" | "physics";

export interface C12TrendTag {
  /** Exam papers the question itself was set in, oldest first ("2023", "Comptt 2024", "SQP 2026-27"). */
  askedIn: readonly string[];
  /** The "Important for 2027" rule's reason, or null when the question is not tagged important. */
  important: string | null;
}

type Row = readonly [readonly string[]] | readonly [readonly string[], string];
type Rows = Readonly<Record<string, Row>>;

export const IMPORTANT_2027_LABEL = "Important for 2027";

const PREFIXES: ReadonlyArray<readonly [string, C12TrendSubject]> = [
  ["C12C-", "chemistry"],
  ["C12M-", "maths"],
  ["C12A-", "applied"],
  ["C12P-", "physics"], // PHYS-LAUNCH-1: Physics (042), built by scripts/c12phys/buildExamTrends.ts
];

const LOADERS: Readonly<Record<C12TrendSubject, () => Promise<{ default: unknown }>>> = {
  chemistry: () => import("./trendTags/chemistry.json"),
  maths: () => import("./trendTags/maths.json"),
  applied: () => import("./trendTags/applied.json"),
  physics: () => import("./trendTags/physics.json"),
};

const cache = new Map<C12TrendSubject, Rows>();
const inflight = new Map<C12TrendSubject, Promise<void>>();

/** The Class 12 subject whose trend data covers this question id, or null (every Class 10 id). */
export function trendSubjectOf(id: string | number | null | undefined): C12TrendSubject | null {
  const s = String(id ?? "");
  for (const [p, subject] of PREFIXES) if (s.startsWith(p)) return subject;
  return null;
}

export function isC12TrendLoaded(subject: C12TrendSubject): boolean {
  return cache.has(subject);
}

/** Load one subject's tags (once). A failed load leaves the subject unloaded: no chips, never an invented one. */
export function loadC12TrendTags(subject: C12TrendSubject): Promise<void> {
  if (cache.has(subject)) return Promise.resolve();
  let p = inflight.get(subject);
  if (!p) {
    p = LOADERS[subject]()
      .then((m) => {
        const rows = (m.default as { rows?: Rows } | undefined)?.rows;
        if (rows && typeof rows === "object") cache.set(subject, rows);
      })
      .catch(() => undefined)
      .finally(() => inflight.delete(subject));
    inflight.set(subject, p);
  }
  return p;
}

/** Load the tags for every Class 12 subject these ids belong to. No Class 12 id: resolves at once, loads nothing. */
export async function preloadC12TrendTagsFor(ids: Iterable<string | number | null | undefined>): Promise<void> {
  const subjects = new Set<C12TrendSubject>();
  for (const id of ids) {
    const s = trendSubjectOf(id);
    if (s) subjects.add(s);
  }
  await Promise.all([...subjects].map(loadC12TrendTags));
}

/** The question's tag from the loaded data (synchronous), or null: a Class 10 id, an untagged id, or data not loaded yet. */
export function c12TrendTagFor(id: string | number | null | undefined): C12TrendTag | null {
  const subject = trendSubjectOf(id);
  if (!subject) return null;
  const row = cache.get(subject)?.[String(id)];
  if (!row) return null;
  const askedIn = Array.isArray(row[0]) ? row[0].filter((y) => typeof y === "string" && y.trim() !== "") : [];
  const reason = typeof row[1] === "string" && row[1].trim() !== "" ? row[1].trim() : null;
  if (askedIn.length === 0 && !reason) return null;
  return { askedIn, important: reason };
}

/**
 * "Asked in 2019 · 2023 · Comptt 2024 · SQP 2026-27", or "" when the question was not set in any paper. `own` is the row's own
 * board paper (bank pyqYear + pyqSet): its entry carries the set code, "2023 (Set 56/1/1)" - only where the bank has a set.
 */
export function askedInLabel(years: readonly string[], own?: { year?: string | number | null; set?: string | number | null }): string {
  if (years.length === 0) return "";
  const y = String(own?.year ?? "").trim();
  const set = String(own?.set ?? "").trim();
  let at = -1;
  if (y && set) {
    at = years.indexOf(y);
    if (at < 0) at = years.indexOf(`Comptt ${y}`);
  }
  return `Asked in ${years.map((l, i) => (i === at ? `${l} (Set ${set})` : l)).join(" \u00b7 ")}`;
}

/** Tests only: put rows in the cache for a subject (null clears it). */
export function __setC12TrendRowsForTest(subject: C12TrendSubject, rows: Rows | null): void {
  if (rows) cache.set(subject, rows);
  else cache.delete(subject);
}
