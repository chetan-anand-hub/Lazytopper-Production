/**
 * freePyq - the FREE chapterwise PYQ PDFs (FREE-PYQ-1, owner rulings 2 Dec 2026 18:17-18:2x IST).
 *
 * One PDF per chapter (26 chapters: Trigonometry covers NCERT Ch 8 + 9) under `public/free/pyq/<slug>.pdf`, free with no sign-up,
 * linked from /free-study-material-class-10. Each holds the chapter's top 30 board questions (fewer where the bank has fewer) from
 * the verified, step-marked 2023-2026 bank rows, with their worked solutions, made by the paid pipeline
 * (`scripts/freePyq/generateFreePyq.ts`). Owner: 2023-26 now; 2018-22 to be added once the older OCR text is cleaned and checked.
 *
 * The ranking is PINNED in freePyqRank.json (ids + the board years each question was asked in). It was made by matching each bank
 * row to the 2016-2026 repeat groups of the 27 Nov 2026 PYQ extraction (official CBSE papers); because that text is partly OCR,
 * "asked in" years are a FLOOR, never a claim of every year. Most-asked first, then newest; printed in section order.
 * LIGHT: names and paths only (the page imports it).
 */
import rank from "./freePyqRank.json";
import { PACK_CHAPTER_SLUGS, subjectOfChapter, type PackSubject } from "../../services/packs";
import { packChapterLabel } from "./packLabels";

export const FREE_PYQ_DIR = "/free/pyq";
export const FREE_PYQ_MAX = 30;
/** FREE-PYQ-3 (owner 2 Dec 2026): 2018-2026 (no board exam in 2021). */
export const FREE_PYQ_YEARS = "2018–2026";

export interface FreePyqRankRow {
  id: string;
  /** Board years the question was asked in (at least these). */
  years: number[];
}

export const FREE_PYQ_RANK: Readonly<Record<string, readonly FreePyqRankRow[]>> = rank as Record<string, FreePyqRankRow[]>;

export function freePyqHref(slug: string): string {
  return `${FREE_PYQ_DIR}/lazytopper-class-10-${slug}-pyqs.pdf`;
}

export interface FreePyqChapter {
  slug: string;
  subject: PackSubject;
  label: string;
  count: number;
  href: string;
}

/** Every chapter with its PDF, in the pack chapter order (Maths first). */
export function freePyqChapters(): FreePyqChapter[] {
  return PACK_CHAPTER_SLUGS.filter((s) => (FREE_PYQ_RANK[s]?.length ?? 0) > 0).map((slug) => ({
    slug,
    subject: subjectOfChapter(slug) ?? "maths",
    label: packChapterLabel(slug),
    count: FREE_PYQ_RANK[slug].length,
    href: freePyqHref(slug),
  }));
}

/** The source line for a question asked in two or more board years: "2019, 2020, 2023" (read by the print doc as the year). */
export function yearsLabel(years: readonly number[]): string {
  return [...years].sort((a, b) => a - b).join(", ");
}

/**
 * FREE-PYQ-2 (owner ruling 2 Dec 2026 19:01 IST): the whole subject in one file, "All Maths PYQs" / "All Science PYQs", behind a
 * FREE sign-in to bring in sign-ups; every chapter file stays open to everyone. Built by scripts/freePyq/buildFreePyqBundles.ts.
 * The files are public static files like the chapter PDFs: the sign-in is a sign-up nudge, not a lock, and nothing here grants
 * access to a paid file.
 */
export type FreePyqBundleSubject = "maths" | "science";
export const FREE_PYQ_BUNDLE_PARAM = "pyq";

export function freePyqBundleHref(subject: FreePyqBundleSubject): string {
  return `${FREE_PYQ_DIR}/lazytopper-class-10-${subject}-all-chapters-pyqs.pdf`;
}

/** /login, returning to `pathname` with `?pyq=<subject>` so the page can say the file is ready. Same-origin paths only. */
export function freePyqBundleSignInPath(pathname: string, search: string, subject: FreePyqBundleSubject): string {
  const params = new URLSearchParams(search);
  params.set(FREE_PYQ_BUNDLE_PARAM, subject);
  const path = `${pathname || "/"}?${params.toString()}`;
  const safe = path.startsWith("/") && !path.startsWith("//") ? path : "/";
  return `/login?reason=login&redirect=${encodeURIComponent(safe)}`;
}

/** The subject a page was returned to after sign-in (`?pyq=maths|science`), or null. */
export function freePyqBundleFromSearch(search: string): FreePyqBundleSubject | null {
  const v = new URLSearchParams(search).get(FREE_PYQ_BUNDLE_PARAM);
  return v === "maths" || v === "science" ? v : null;
}
