/**
 * PERF3-TRIM-1 - the NCERT Hub's path constant and the back-arrow lookup, with NO table import, so
 * `lib/nav/routeParents.ts` (loaded in the entry chunk) no longer drags `ncertBooks.ts` in.
 * `ncertBooks.ts` re-exports `NCERT_HUB_PATH`; `ncertHubPath.guard.test.ts` pins `NCERT_HUB_SLUG_SUBJECT`
 * to the table (every hub slug, same subject) and `ncertHubPathForSlugLight` to `ncertHubPathForSolutionsSlug`.
 */

export const NCERT_HUB_PATH = "/ncert-class-10";

/** hub slug -> `?subject=` value, one per NCERT chapter (generated from the table; the guard test pins it). */
const NCERT_HUB_SLUG_SUBJECT: ReadonlyMap<string, "maths" | "science"> = new Map([
  ["real-numbers", "maths"],
  ["polynomials", "maths"],
  ["pair-of-linear-equations", "maths"],
  ["quadratic-equations", "maths"],
  ["arithmetic-progression", "maths"],
  ["triangles", "maths"],
  ["coordinate-geometry", "maths"],
  ["introduction-to-trigonometry", "maths"],
  ["some-applications-of-trigonometry", "maths"],
  ["circles", "maths"],
  ["areas-related-to-circles", "maths"],
  ["surface-areas-and-volumes", "maths"],
  ["statistics", "maths"],
  ["probability", "maths"],
  ["chemical-reactions-and-equations", "science"],
  ["acids-bases-and-salts", "science"],
  ["metals-and-non-metals", "science"],
  ["carbon-and-its-compounds", "science"],
  ["life-processes", "science"],
  ["control-and-coordination", "science"],
  ["how-do-organisms-reproduce", "science"],
  ["heredity", "science"],
  ["light-reflection-and-refraction", "science"],
  ["human-eye-and-colourful-world", "science"],
  ["electricity", "science"],
  ["magnetic-effects-of-electric-current", "science"],
  ["our-environment", "science"],
]);

/** Same output as `ncertHubPathForSolutionsSlug` (ncertBooks.ts): the hub chapter for a slug, or the bare hub. */
export function ncertHubPathForSlugLight(slug: string | null | undefined): string {
  const s = String(slug ?? "").trim().toLowerCase();
  const subject = s ? NCERT_HUB_SLUG_SUBJECT.get(s) : undefined;
  return subject ? `${NCERT_HUB_PATH}?subject=${subject}&ch=${encodeURIComponent(s)}` : NCERT_HUB_PATH;
}

/** For the guard test only. */
export const NCERT_HUB_SLUG_SUBJECT_ENTRIES: ReadonlyArray<readonly [string, "maths" | "science"]> = [...NCERT_HUB_SLUG_SUBJECT];
