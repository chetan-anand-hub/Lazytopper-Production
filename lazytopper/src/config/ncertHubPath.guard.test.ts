import { describe, expect, it } from "vitest";

import { NCERT_CLASS10_CHAPTERS, NCERT_HUB_PATH as TABLE_HUB_PATH, ncertHubPathForSolutionsSlug, ncertHubSlug, ncertHubSubjectOf } from "./ncertBooks";
import { NCERT_HUB_PATH, NCERT_HUB_SLUG_SUBJECT_ENTRIES, ncertHubPathForSlugLight } from "./ncertHubPath";
import { resolveBackTarget } from "../lib/nav/routeParents";

describe("PERF3-TRIM-1 light NCERT hub lookup equals the table", () => {
  it("re-exports the same hub path", () => {
    expect(TABLE_HUB_PATH).toBe(NCERT_HUB_PATH);
  });

  it("slug->subject map equals the table, slug for slug", () => {
    expect([...NCERT_HUB_SLUG_SUBJECT_ENTRIES].sort()).toEqual(
      NCERT_CLASS10_CHAPTERS.map((r) => [ncertHubSlug(r), ncertHubSubjectOf(r.book)] as const).sort(),
    );
  });

  it("returns the exact same path as ncertHubPathForSolutionsSlug for every slug and odd inputs", () => {
    const slugs = NCERT_CLASS10_CHAPTERS.map((r) => ncertHubSlug(r));
    for (const s of [...slugs, " Real-Numbers ", "nope", "", "  ", null, undefined, "constructor", "__proto__"]) {
      expect(ncertHubPathForSlugLight(s)).toBe(ncertHubPathForSolutionsSlug(s));
    }
  });

  it("routeParents back target for solutions and exemplar pages equals the table's path, every slug", () => {
    for (const r of NCERT_CLASS10_CHAPTERS) {
      const s = ncertHubSlug(r);
      for (const base of ["/ncert-solutions/", "/ncert-exemplar/"]) {
        expect(resolveBackTarget(`${base}${s}`, 0)?.to).toBe(ncertHubPathForSolutionsSlug(s));
      }
    }
    expect(resolveBackTarget("/ncert-solutions/unknown-slug", 0)?.to).toBe(NCERT_HUB_PATH);
  });
});
