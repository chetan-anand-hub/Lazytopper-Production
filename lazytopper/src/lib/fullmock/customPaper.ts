/**
 * FM-CUSTOM-1 (owner request 9 Dec 2026) - a "Choose chapters" full-length paper: the SAME 80-mark CBSE paper (Sections A-E,
 * 3 hours, the normal full-mock blueprint), with every question drawn ONLY from the chapters the student picked (at least 3, one
 * subject). Its identity lives in its worksheet id, so every reader (history, the board trend, the server) can tell it from a
 * full-syllabus mock without a new record field:
 *
 *     fm-cu1-<m|s>-<chapters>--<sitting tail>          e.g. fm-cu1-m-0137--mz1abc-7f3a9c
 *
 * `<chapters>` is one base-36 character per chosen chapter - its index in CUSTOM_CHAPTERS[subject] - strictly ascending, 3..13 of
 * them. The tag `cu1` is not `ts1` / `tsfs`, so a custom paper can never be read as a Test Series paper or a focus set.
 *
 * ★ CUSTOM_CHAPTERS IS APPEND-ONLY. A saved record's chapters are decoded from these indices for good: never reorder or remove
 *   an entry (fullMockCustom.test.ts pins the lists against the Full Mock chapter registry, and the server reads the same order
 *   from the generated index, src/lib/fullmock/customIndex.generated.json - a parity test pins the two).
 *
 * Import-free on purpose (like focusSetFlags.ts): eager code (the board estimate, the history list) asks "is this a custom paper?"
 * without pulling the draw into the entry chunk (PERF-3).
 */

/** The 13 board chapters of each subject, in the Full Mock registry's CBSE unit order (fullMockChapterWeights). APPEND-ONLY. */
export const CUSTOM_CHAPTERS = {
  Maths: [
    "real-numbers",
    "polynomials",
    "pair-of-linear-equations",
    "quadratic-equations",
    "arithmetic-progression",
    "coordinate-geometry",
    "triangles",
    "circles",
    "trigonometry",
    "areas-related-to-circles",
    "surface-areas-and-volumes",
    "statistics",
    "probability",
  ],
  Science: [
    "chemical-reactions-and-equations",
    "acids-bases-and-salts",
    "metals-and-non-metals",
    "carbon-and-its-compounds",
    "life-processes",
    "control-and-coordination",
    "how-do-organisms-reproduce",
    "heredity",
    "light-reflection-and-refraction",
    "human-eye-and-colourful-world",
    "electricity",
    "magnetic-effects-of-electric-current",
    "our-environment",
  ],
} as const;

export type CustomSubject = keyof typeof CUSTOM_CHAPTERS;

/** Owner ruling (9 Dec 2026): at least three chapters, one subject per paper. */
export const MIN_CUSTOM_CHAPTERS = 3;

/** The URL param that opens the Full Mock page in "Choose chapters" mode (`?mode=custom`), and the chosen chapters (`&ch=0137`). */
export const FM_MODE_PARAM = "mode";
export const FM_MODE_CUSTOM = "custom";
export const FM_CHAPTERS_PARAM = "ch";

const CUSTOM_ID = /^fm-cu1-([ms])-([0-9a-c]{3,13})--[a-z0-9][a-z0-9-]{0,59}$/;
const CODE_CHARS = "0123456789abc";

/**
 * Kill switch VITE_FM_CUSTOM_DISABLED (any value but "", "0", "false"): no "Choose chapters" option anywhere - the Full Mock page is
 * exactly today's full-syllabus page. (Server twin: FM_CUSTOM_DISABLED.)
 */
export function fmCustomDisabled(): boolean {
  const v = import.meta.env?.VITE_FM_CUSTOM_DISABLED;
  if (typeof v !== "string") return false;
  const t = v.trim().toLowerCase();
  return t !== "" && t !== "0" && t !== "false";
}

/** The chapter code for a set of chapter slugs of `subject` (ascending, deduped), or null when any slug is unknown / < 3 chapters. */
export function customChapterCode(subject: CustomSubject, slugs: readonly string[]): string | null {
  const list: readonly string[] = CUSTOM_CHAPTERS[subject];
  const idx = Array.from(new Set(slugs)).map((s) => list.indexOf(s));
  if (idx.some((i) => i < 0) || idx.length < MIN_CUSTOM_CHAPTERS) return null;
  return idx
    .sort((a, b) => a - b)
    .map((i) => CODE_CHARS[i])
    .join("");
}

/** The chapter slugs a chapter code names (canonical order), or null when the code is not a valid one for `subject`. */
export function chaptersOfCode(subject: CustomSubject, code: string | null | undefined): string[] | null {
  const c = String(code ?? "");
  if (!/^[0-9a-c]{3,13}$/.test(c)) return null;
  const list: readonly string[] = CUSTOM_CHAPTERS[subject];
  const idx = [...c].map((ch) => CODE_CHARS.indexOf(ch));
  for (let i = 1; i < idx.length; i += 1) if (idx[i] <= idx[i - 1]) return null; // strictly ascending = canonical, no repeats
  if (idx.some((i) => i < 0 || i >= list.length)) return null;
  return idx.map((i) => list[i]);
}

/** A custom paper's worksheet id from a fresh sitting id (`fm-<ts>-<rand>`): `fm-cu1-<m|s>-<code>--<ts>-<rand>`. */
export function customWorksheetId(subject: CustomSubject, slugs: readonly string[], freshId: string): string | null {
  const code = customChapterCode(subject, slugs);
  if (!code) return null;
  const tail = String(freshId).replace(/^fm-/, "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60) || "x";
  return `fm-cu1-${subject === "Science" ? "s" : "m"}-${code}--${tail}`;
}

/** { subject, chapters, code } of a custom paper's worksheet id, or null for any other id. PURE. */
export function customPaperOfWorksheetId(
  id: string | null | undefined,
): { subject: CustomSubject; chapters: string[]; code: string } | null {
  const m = CUSTOM_ID.exec(String(id ?? ""));
  if (!m) return null;
  const subject: CustomSubject = m[1] === "s" ? "Science" : "Maths";
  const chapters = chaptersOfCode(subject, m[2]);
  return chapters ? { subject, chapters, code: m[2] } : null;
}

/** Is this saved record a "Choose chapters" paper? Never compared with a full-syllabus mock (board trend / estimate, the delta line). */
export function isCustomPaperRecord(r: { worksheetId?: string | null } | null | undefined): boolean {
  return customPaperOfWorksheetId(r?.worksheetId) !== null;
}

/** The short label a custom paper carries in its name and in history: "Custom: 4 chapters". */
export function customPaperLabel(chapterCount: number): string {
  return `Custom: ${chapterCount} chapters`;
}

/**
 * FM-CUSTOM-1 (review nit, 9 Dec 2026): a custom paper's NAME has its own counter, so it never reads as the next full-syllabus mock:
 * "Maths · Custom #2 · 4 chapters". (The record CODE, FM-M-NN, stays the one per-subject sequence every full-mock record shares.)
 */
export function customPaperName(subject: CustomSubject, ordinal: number, chapterCount: number): string {
  return `${subject} · Custom #${Math.max(1, Math.floor(ordinal))} · ${chapterCount} chapters`;
}

/** Does this paper/record name read as a custom paper's ("… · Custom #2 · 4 chapters")? For copy only (the id is the identity). */
export function isCustomPaperName(name: string | null | undefined): boolean {
  return /· Custom #\d+ · \d+ chapters$/.test(String(name ?? ""));
}
