/**
 * C10-FREEZE-UPDATE — the partition recipe can fire on both sides (vacuity controls).
 */
import { describe, it, expect } from "vitest";
import { OTHER_CLASS_PATH, class10Only, isOtherClassPath, pathOf, strayNewPaths } from "../test/classPartition";
import routes from "./fixtures/routes.json";
import publicUrls from "./fixtures/publicUrls.json";

describe("C10-FREEZE-UPDATE · the other-class prefix", () => {
  it("matches the Class 9, 11 and 12 trees, alone or with a sub-path", () => {
    for (const p of ["/class-9", "/class-11", "/class-12", "/class-12/", "/class-12/*", "/class-12/maths/exam-trends"]) {
      expect(isOtherClassPath(p), p).toBe(true);
    }
    expect(isOtherClassPath("https://www.lazytopper.com/class-12/maths")).toBe(true);
  });

  it("does NOT match Class 10 paths or look-alikes", () => {
    for (const p of [
      "/",
      "/cbse/class-10",
      "/class-10-crash-course-2027",
      "/class-10",
      "/class-120",
      "/class-12x",
      "/class-1",
      "/practice/12/Maths",
      "/chapter-test/12/maths/x",
      "/x/class-12",
      "https://www.lazytopper.com/",
      "https://www.lazytopper.com/sample-paper-class-10",
    ]) {
      expect(isOtherClassPath(p), p).toBe(false);
    }
  });

  it("pathOf strips an origin and leaves a route path alone", () => {
    expect(pathOf("https://www.lazytopper.com")).toBe("/");
    expect(pathOf("https://www.lazytopper.com/class-12")).toBe("/class-12");
    expect(pathOf("/class-12/*")).toBe("/class-12/*");
  });

  it("the committed Class 10 fixtures hold no other-class path (filtering cannot hide a Class 10 change)", () => {
    const all = [
      ...routes.routePathsSorted,
      ...publicUrls.sitemapPathsInOrder,
      ...publicUrls.sitemapUrlsInOrder,
      ...publicUrls.prerenderedPathsSorted,
    ];
    expect(all.length).toBeGreaterThan(300);
    expect(all.filter((p) => OTHER_CLASS_PATH.test(pathOf(p)))).toEqual([]);
  });
});

describe("C10-FREEZE-UPDATE · the partition stays red on any Class 10 change", () => {
  const fixture = ["/", "/a", "/b", "/b"];

  it("a Class 12 addition leaves the Class 10 part equal and reports no stray", () => {
    const live = ["/", "/a", "/class-12/*", "/b", "/b", "/class-12"];
    expect(class10Only(live)).toEqual(fixture);
    expect(strayNewPaths(live, fixture)).toEqual([]);
  });

  it("an added Class 10 path is caught by both checks", () => {
    const live = [...fixture, "/new-class-10-page"];
    expect(class10Only(live)).not.toEqual(fixture);
    expect(strayNewPaths(live, fixture)).toEqual(["/new-class-10-page"]);
  });

  it("a removed, renamed, reordered or de-duplicated Class 10 path is caught", () => {
    expect(class10Only(["/", "/a", "/b"])).not.toEqual(fixture);
    expect(class10Only(["/", "/a2", "/b", "/b"])).not.toEqual(fixture);
    expect(class10Only(["/a", "/", "/b", "/b"])).not.toEqual(fixture);
  });

  it("a look-alike prefix is NOT set aside", () => {
    const live = [...fixture, "/class-120"];
    expect(class10Only(live)).not.toEqual(fixture);
    expect(strayNewPaths(live, fixture)).toEqual(["/class-120"]);
  });
});
