// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { writeClass12Seo } from "../../../scripts/seo/writeStaticHeads";
import { C12_PHYS_SEO_HEADS, C12_SEO_PRICE, C12_SEO_VALID_TILL, c12RobotsFor, c12SeoHeads, c12SeoUrl } from "./class12Seo";

/**
 * PHYS-LAUNCH-1 - Physics (042) SEO, gated on VITE_C12_PHYS exactly as Chemistry's is on VITE_C12_CHEM: flag off is byte-identical to
 * the earlier output; flag on lists the Physics pages, names Physics in the /class-12 and pricing heads and drops "coming soon".
 */
const ROOT = resolve(__dirname, "..", "..", "..");
const SITEMAP = readFileSync(join(ROOT, "public", "sitemap.xml"), "utf8");
const LLMS = readFileSync(join(ROOT, "public", "llms.txt"), "utf8");
const TEMPLATE = readFileSync(join(ROOT, "index.html"), "utf8");

function build(chem: string | undefined, phys: string | undefined) {
  const dir = mkdtempSync(join(tmpdir(), "c12-seo-phys-"));
  writeFileSync(join(dir, "sitemap.xml"), SITEMAP, "utf8");
  writeFileSync(join(dir, "llms.txt"), LLMS, "utf8");
  const files = writeClass12Seo(dir, TEMPLATE, "1", chem, phys);
  return { dir, files };
}

describe("PHYS-LAUNCH-1 · Physics SEO", () => {
  it("Physics off: no Physics page is listed and the heads are exactly the earlier ones", () => {
    for (const chem of [false, true]) {
      const heads = c12SeoHeads(chem, false);
      for (const path of Object.keys(C12_PHYS_SEO_HEADS)) {
        expect(heads[path]).toBeUndefined();
        expect(c12RobotsFor(path, true, chem, false)).toBe("noindex, follow");
      }
      expect(JSON.stringify(heads)).not.toContain("Physics");
    }
  });

  it("Physics on: the three Physics pages are indexable with honest figures; /class-12 and pricing name Physics", () => {
    for (const chem of [false, true]) {
      const heads = c12SeoHeads(chem, true);
      for (const path of Object.keys(C12_PHYS_SEO_HEADS)) expect(c12RobotsFor(path, true, chem, true)).toBe("index, follow");
      expect(heads["/class-12/physics/test-series"].description).toContain(C12_SEO_PRICE);
      expect(heads["/class-12/physics/test-series"].description).toContain("70-mark");
      expect(heads["/class-12/pricing"].description).toContain(C12_SEO_VALID_TILL);
      expect(heads["/class-12/pricing"].title).toContain("Physics");
      expect(heads["/class-12"].title).toContain("Physics");
      expect(heads["/class-12/pricing"].title.includes("Chemistry")).toBe(chem);
      for (const h of Object.values(heads)) {
        expect(h.title.length).toBeLessThanOrEqual(70);
        expect(`${h.title} ${h.description}`).not.toMatch(/official|confirmed|16 Feb|39 of the 70|free test series/i);
      }
    }
  });

  it("build with VITE_C12_PHYS=1: Physics pages, JSON-LD on its Test Series page only, sitemap + llms; flag off writes none", () => {
    const off = build("1", undefined);
    try {
      expect(readFileSync(join(off.dir, "sitemap.xml"), "utf8")).not.toContain("/class-12/physics");
      expect(readFileSync(join(off.dir, "llms.txt"), "utf8")).not.toContain("/class-12/physics");
      expect(off.files.some((f) => f.includes("physics"))).toBe(false);
    } finally {
      rmSync(off.dir, { recursive: true, force: true });
    }
    for (const chem of [undefined, "1"]) {
      const { dir, files } = build(chem, "1");
      try {
        expect(files).toHaveLength(Object.keys(c12SeoHeads(chem === "1", true)).length * 2);
        const page = readFileSync(join(dir, "class-12/physics/test-series.html"), "utf8");
        expect(page).toContain("<title>CBSE Class 12 Physics (042) Test Series | LazyTopper</title>");
        const lds = (html: string): string[] => [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => m[1]);
        const course = lds(page).filter((t) => t.includes('"Course"'));
        expect(course).toHaveLength(1);
        const graph = JSON.parse(course[0])["@graph"];
        expect(graph[1].name).toBe("CBSE Class 12 Physics (042) Test Series");
        expect(graph[1].offers.price).toBe("1499");
        expect(JSON.stringify(graph)).not.toMatch(/aggregateRating|review|coming soon/i);
        expect(lds(readFileSync(join(dir, "class-12/physics.html"), "utf8")).some((t) => t.includes('"Course"'))).toBe(false);
        expect(readFileSync(join(dir, "class-12/physics/exam-trends.html"), "utf8")).toContain("<noscript>");
        const xml = readFileSync(join(dir, "sitemap.xml"), "utf8");
        for (const path of Object.keys(C12_PHYS_SEO_HEADS)) expect(xml).toContain(`<loc>${c12SeoUrl(path)}</loc>`);
        const llms = readFileSync(join(dir, "llms.txt"), "utf8");
        expect(llms).not.toContain("Physics, Chemistry and Biology are coming soon");
        expect(llms).not.toContain("Class 12 Physics and Biology are coming soon");
        expect(llms).toContain("Physics sample papers and mock tests");
        expect(llms).toContain(c12SeoUrl("/class-12/physics/exam-trends"));
        expect(llms).toContain(chem ? "## Class 12 Maths, Chemistry and Physics (CBSE 2026-27)" : "## Class 12 Maths and Physics (CBSE 2026-27)");
        expect(llms).toContain(chem ? "Class 12 Biology is coming soon" : "Class 12 Chemistry and Biology are coming soon");
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  });
});
