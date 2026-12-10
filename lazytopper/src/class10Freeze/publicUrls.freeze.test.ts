/**
 * C10-FREEZE-1 · PART D — CLASS 10 PUBLIC URLS.
 *
 * What was NOT already pinned (P11): src/config/sitemapUrls.guard.test.ts pins the committed
 * sitemap.xml to a FRESH derivation and pins the COUNT (plus a few memberships), and
 * src/config/prerenderedApply.guard.test.ts pins applicablePaths() == sitemapPaths() and the
 * 26/26 topic-hub/notes counts. Neither pins the LIST itself: renaming one slug, or swapping one
 * advertised page for another, stays green there. This file pins the list.
 *
 * FIXTURE: ./fixtures/publicUrls.json. SERIALIZATION RECIPE (also in the fixture's "_recipe"):
 *   sitemapPathsInOrder    = sitemapPaths()            (src/config/sitemapUrls.ts), emission order
 *   sitemapUrlsInOrder     = sitemapUrls("")           (production basename "" — vite base "/"), emission order
 *   prerenderedPathsSorted = applicablePaths().slice().sort()   (scripts/seo/applyPrerendered.ts)
 *
 * FIXTURE UPDATE RULE: a fixture under src/class10Freeze/fixtures may change ONLY in a PR whose
 * title contains `C10-FREEZE-UPDATE` and whose body states the owner approved that Class 10 change.
 */
import { describe, it, expect } from "vitest";
import { sitemapPaths, sitemapUrls } from "../config/sitemapUrls";
import { applicablePaths } from "../../scripts/seo/applyPrerendered";
import fixture from "./fixtures/publicUrls.json";

const RULE =
  "C10-FREEZE: live Class 10 behaviour no longer matches the committed fixture. A fixture under " +
  "src/class10Freeze/fixtures may change ONLY in a PR whose title contains C10-FREEZE-UPDATE and whose " +
  "body states the owner approved this Class 10 change.";

describe("C10-FREEZE Part D · public URLs", () => {
  it("the sitemap path list is pinned, in emission order", () => {
    expect(sitemapPaths(), `${RULE} [sitemapPaths]`).toEqual(fixture.sitemapPathsInOrder);
  });

  it("the absolute sitemap URL list is pinned, in emission order", () => {
    expect(sitemapUrls(""), `${RULE} [sitemapUrls]`).toEqual(fixture.sitemapUrlsInOrder);
  });

  it("the prerendered route list is pinned", () => {
    expect(applicablePaths().slice().sort(), `${RULE} [applicablePaths]`).toEqual(fixture.prerenderedPathsSorted);
  });

  it("non-vacuous: the fixture holds real URLs", () => {
    expect(fixture.sitemapPathsInOrder.length).toBeGreaterThan(100);
    expect(fixture.sitemapPathsInOrder).toContain("/");
    expect(fixture.prerenderedPathsSorted.length).toBe(fixture.sitemapPathsInOrder.length);
  });
});
