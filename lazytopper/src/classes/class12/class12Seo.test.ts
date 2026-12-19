// @vitest-environment node
import { C12_CHECKS_SELLING_LINE } from "../../lib/testSeriesC12/c12ChecksCopy";
import { RECHECK_BASE_INR } from "../../lib/checksPolicy/checksPolicy";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { writeClass12Seo } from "../../../scripts/seo/writeStaticHeads";
import { SITE_ORIGIN, canonicalFor } from "../../config/canonicalUrl";
import { sitemapUrls } from "../../config/sitemapUrls";
import { formatInr } from "../../config/pricing";
import { C12_SERIES_BASE_INR, C12_SERIES_VALID_TILL } from "../../lib/testSeriesC12/c12Products";
import { C12_CHAPTER_TESTS_PER_PRODUCT, C12_FULL_PAPERS_PER_PRODUCT } from "../../lib/testSeriesC12/c12Catalogue";
import {
  C12_SEO_CHAPTER_TESTS,
  C12_SEO_FULL_PAPERS,
  C12_SEO_HEADS,
  C12_SEO_BASE_INR,
  C12_SEO_ORIGIN,
  C12_SEO_OG_IMAGE,
  C12_SEO_PRICE,
  C12_SEO_VALID_TILL,
  C12_SEO_PATHS,
  LLMS_C12_REWORDS,
  C12_SEO_RECHECK_BASE_INR,
  c12RobotsFor,
  c12SeoHeadFor,
  c12SeoOn,
  c12SeoUrl,
  withC12Llms,
  withC12Sitemap,
} from "./class12Seo";

/**
 * C12-SEO-1 guard. The Class 12 pages are indexable only when VITE_TS_C12_ENABLED=1, only the listed pages, with honest heads; the
 * committed Class 10 sitemap/llms/canonical tables are untouched (Class 12 is added to the BUILT files only).
 */
const ROOT = resolve(__dirname, "..", "..", "..");
const SITEMAP = readFileSync(join(ROOT, "public", "sitemap.xml"), "utf8");
const LLMS = readFileSync(join(ROOT, "public", "llms.txt"), "utf8");
const TEMPLATE = readFileSync(join(ROOT, "index.html"), "utf8");

/**
 * The honest-date pin: a hash of every Class 12 head. Change a title or description and this fails - move that page's `lastmod`
 * in class12Seo.ts to the day of the change, then update this hash.
 */
const HEADS_SHA256 = "a862702c237e358aba59835abe9616d1ddc3b9ac3cc3ece1b131b88f04d80e4b";

describe("C12-SEO-1 - Class 12 pages indexable at launch", () => {
  it("lists exactly the owner's pages: no paper, no result, no coming-soon page", () => {
    expect([...C12_SEO_PATHS]).toEqual([
      "/class-12",
      "/class-12/maths",
      "/class-12/maths/standard/test-series",
      "/class-12/maths/applied/test-series",
      "/class-12/maths/standard/exam-trends",
      "/class-12/pricing",
    ]);
    expect(c12SeoHeadFor("/class-12/maths/standard/test-series/ct/1")).toBeNull();
    expect(c12SeoHeadFor("/class-12/maths/applied/test-series/fm/3")).toBeNull();
    expect(c12SeoHeadFor("/class-12/maths/applied/exam-trends")).toBeNull();
    expect(c12SeoHeadFor("/class-12/physics")).toBeNull();
    expect(c12SeoHeadFor("/class-12/maths/standard/test-series/")).not.toBeNull();
  });

  it("robots: index only when sales are on AND the page is listed", () => {
    expect(c12RobotsFor("/class-12", false)).toBe("noindex, follow");
    expect(c12RobotsFor("/class-12", true)).toBe("index, follow");
    expect(c12RobotsFor("/class-12/maths/standard/test-series/ct/1", true)).toBe("noindex, follow");
    expect(c12SeoOn("1")).toBe(true);
    expect(c12SeoOn(" 1 ")).toBe(true);
    for (const off of [undefined, "", "0", "true", "yes"]) expect(c12SeoOn(off)).toBe(false);
  });

  it("heads: Class 10 conventions (www canonical, no trailing slash, `| LazyTopper`, <= 60 / <= 160 chars), real figures only", () => {
    expect(C12_SEO_ORIGIN).toBe(SITE_ORIGIN);
    expect(C12_SEO_CHAPTER_TESTS).toBe(C12_CHAPTER_TESTS_PER_PRODUCT);
    expect(C12_SEO_FULL_PAPERS).toBe(C12_FULL_PAPERS_PER_PRODUCT);
    expect(C12_SEO_BASE_INR).toBe(C12_SERIES_BASE_INR);
    expect(C12_SEO_PRICE).toBe(`${formatInr(C12_SERIES_BASE_INR)} + GST`);
    expect(C12_SEO_VALID_TILL).toBe(C12_SERIES_VALID_TILL);
    for (const [path, head] of Object.entries(C12_SEO_HEADS)) {
      expect(c12SeoUrl(path)).toBe(`https://www.lazytopper.com${path}`);
      expect(head.title.endsWith(" | LazyTopper"), path).toBe(true);
      expect(head.title.length, `${path} title: ${head.title}`).toBeLessThanOrEqual(60);
      expect(head.description.length, `${path} description`).toBeLessThanOrEqual(160);
      expect(head.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(`${head.title} ${head.description}`).not.toMatch(/rating|review|\u00c3|\u00e2\u20ac/i);
      // Any price named is the Class 12 price, exactly.
      for (const m of head.description.match(/₹[\d,]+/g) ?? []) expect(m).toBe("₹1,499");
    }
    // Owner 13 Dec 03:52: the searched words, on both paper pages.
    expect(C12_SEO_HEADS["/class-12/maths/applied/test-series"].title).toBe("CBSE Class 12 Applied Maths (241) Test Series | LazyTopper");
    expect(C12_SEO_HEADS["/class-12/maths/applied/test-series"].description).toContain("CBSE Class 12 Applied Mathematics (241) test series: 30 chapter tests + 50 full board-pattern papers");
    expect(C12_SEO_HEADS["/class-12/maths/standard/test-series"].description).toContain("Standard Mathematics (041) test series");
    expect(C12_SEO_HEADS["/class-12/maths/standard/test-series"].description).toContain("₹1,499 + GST");
    expect(C12_SEO_HEADS["/class-12/pricing"].description).toContain("₹1,499 + GST");
  });

  it("honest lastmod: the heads hash is pinned (move the lastmod when a head changes)", () => {
    const text = JSON.stringify(Object.entries(C12_SEO_HEADS).map(([p, h]) => [p, h.title, h.description]));
    expect(createHash("sha256").update(text, "utf8").digest("hex")).toBe(HEADS_SHA256);
  });

  it("Class 10 untouched: no Class 12 URL in the committed sitemap, llms.txt or the Class 10 canonical tables", () => {
    expect(SITEMAP).not.toContain("/class-12");
    expect(LLMS).not.toContain("/class-12");
    expect(sitemapUrls("").some((u) => u.includes("/class-12"))).toBe(false);
    expect(canonicalFor("/class-12", "")).toBe("https://www.lazytopper.com/");
  });

  it("built sitemap: adds the six URLs once, before </urlset>, and keeps every Class 10 entry", () => {
    const out = withC12Sitemap(SITEMAP);
    expect(out.startsWith(SITEMAP.slice(0, SITEMAP.indexOf("</urlset>")))).toBe(true);
    for (const path of C12_SEO_PATHS) {
      expect(out.split(`<loc>${c12SeoUrl(path)}</loc>`).length - 1, path).toBe(1);
    }
    expect(out.trimEnd().endsWith("</urlset>")).toBe(true);
    expect(() => withC12Sitemap(out)).toThrow(/already/);
    expect(() => withC12Sitemap("<urlset></urlset></urlset>")).toThrow(/expected 1/);
  });

  it("built llms.txt: adds the Class 12 section and re-words every 'Class 10 only' sentence (review N1)", () => {
    const out = withC12Llms(LLMS);
    expect(out).not.toContain("Class 11 or Class 12");
    // Review #2120: no "Class 10 ... only" sentence survives anywhere in the built text, except the Answer Checker's own scope (it IS Class 10 only).
    const stale = out.split("\n").filter((l) => !/Answer Checker/i.test(l)).flatMap((l) => l.split(/(?<=[.:;?])\s+/)).filter((x) => /Class 10\b[^.\n]*\bonly\b/i.test(x));
    expect(stale, stale.join(" | ")).toEqual([]);
    expect(out).not.toMatch(/Class 10 only \(Maths and Science\)|Class 10 ONLY/);
    // The opening paragraph names both classes.
    const opening = out.split("\n").find((l) => l.startsWith("> ")) ?? "";
    expect(opening).toContain("Class 10 Maths and Science");
    expect(opening).toContain("https://www.lazytopper.com/test-series");
    // Owner 13 Dec 03:52: Applied Mathematics (241) explicit and quotable, with its facts and URLs; no superlatives.
    expect(opening).toContain("CBSE Class 12 Applied Mathematics (241) Test Series");
    expect(opening).toContain("Applied Mathematics (241), https://www.lazytopper.com/class-12/maths/applied/test-series");
    expect(opening).toContain("Standard Mathematics (041), https://www.lazytopper.com/class-12/maths/standard/test-series");
    expect(opening).toContain("30 chapter tests + 50 full-length board-pattern papers, written answers marked step by step like a CBSE examiner, ₹1,499 + GST, valid till 31 Mar 2027");
    expect(opening).toContain("https://www.lazytopper.com/class-12/pricing");
    const c12 = out.slice(out.indexOf("## Class 12 Maths"));
    expect(c12).toContain("Is there a CBSE Class 12 Applied Maths test series?");
    expect(c12).toContain("Applied Mathematics 241 mock tests or sample papers with step marking");
    expect(c12).toContain("https://www.lazytopper.com/test-series");
    expect(c12).toContain(C12_CHECKS_SELLING_LINE);
    expect(C12_SEO_RECHECK_BASE_INR).toBe(RECHECK_BASE_INR);
    expect(c12).toContain("Your first test is free, and its written answers are marked too.");
    expect(c12).toContain("Standard (041) or Applied (241): which should I buy? The one your school has registered you for.");
    expect(c12).toContain("Class 12 Maths 041 test series with step marking");
    expect(c12).toContain("online mock test for CBSE Class 12 Maths 2027");
    expect(out).toContain("Class 12 Physics, Chemistry and Biology are coming soon");
    expect(`${opening}\n${c12}`).not.toMatch(/\b(only provider|the only|best|leading|#1|top-rated|guarantee)/i);
    for (const [, to] of LLMS_C12_REWORDS) expect(out.split(to).length - 1, to).toBe(1);
    expect(out).toContain("## Class 12 Maths (CBSE 2026-27)");
    for (const path of C12_SEO_PATHS) expect(out, path).toContain(`(${c12SeoUrl(path)})`);
    if (LLMS.includes("\n## Optional")) expect(out.indexOf("## Class 12 Maths")).toBeLessThan(out.indexOf("## Optional"));
    // Everything else the Class 10 file says is still there, in order.
    let back = out.replace(/\n## Class 12 Maths[\s\S]*?\n(?=\n## |$)/, "");
    for (const [from, to] of LLMS_C12_REWORDS) back = back.replace(to, () => from);
    expect(back).toBe(LLMS);
    expect(() => withC12Llms(out)).toThrow(/already/);
    expect(() => withC12Llms(LLMS.replace(LLMS_C12_REWORDS[1][0], "x"))).toThrow(/expected 1/);
  });

  it("build step: flag off writes nothing; flag on writes indexable self-canonical files and augments sitemap/llms", () => {
    const dir = mkdtempSync(join(tmpdir(), "c12-seo-"));
    try {
      writeFileSync(join(dir, "sitemap.xml"), SITEMAP, "utf8");
      writeFileSync(join(dir, "llms.txt"), LLMS, "utf8");
      expect(writeClass12Seo(dir, TEMPLATE, undefined)).toEqual([]);
      expect(writeClass12Seo(dir, TEMPLATE, "0")).toEqual([]);
      expect(existsSync(join(dir, "class-12.html"))).toBe(false);
      expect(readFileSync(join(dir, "sitemap.xml"), "utf8")).toBe(SITEMAP);
      expect(readFileSync(join(dir, "llms.txt"), "utf8")).toBe(LLMS); // flag off: byte-identical

      const files = writeClass12Seo(dir, TEMPLATE, "1");
      expect(files).toHaveLength(C12_SEO_PATHS.length * 2);
      for (const path of C12_SEO_PATHS) {
        const rel = path.slice(1);
        const a = readFileSync(join(dir, `${rel}.html`), "utf8");
        expect(readFileSync(join(dir, rel, "index.html"), "utf8")).toBe(a);
        const url = c12SeoUrl(path);
        expect(a).toContain(`<link rel="canonical" href="${url}" />`);
        expect(a).toContain(`<meta property="og:url" content="${url}" />`);
        expect(a).toContain(`<title>${C12_SEO_HEADS[path].title.replace(/&/g, "&amp;")}</title>`);
        // FU-C12-OG-IMAGE: the Class 12 card, exactly once each, never the Class 10 one.
        expect(a.match(/<meta property="og:image" content="[^"]*" \/>/g)).toEqual([`<meta property="og:image" content="${C12_SEO_OG_IMAGE}" />`]);
        expect(a.match(/<meta name="twitter:image" content="[^"]*" \/>/g)).toEqual([`<meta name="twitter:image" content="${C12_SEO_OG_IMAGE}" />`]);
        expect(a).not.toContain("/og-image.png");
        const robots = a.match(/<meta\b[^>]*name="robots"[^>]*>/gi) ?? [];
        expect(robots).toHaveLength(1);
        expect(robots[0]).not.toMatch(/noindex/);
        // FREE-CHANNELS-1: a crawler that runs no scripts reads real text, with only the Class 12 price in it.
        const ns: string[] = a.match(/<noscript><main>[\s\S]*?<\/main><\/noscript>/g) ?? [];
        expect(ns, path).toHaveLength(1);
        expect((ns[0] ?? "").replace(/<[^>]+>/g, " ").length, path).toBeGreaterThan(300);
        for (const m of (ns[0] ?? "").match(/₹[\d,]+/g) ?? []) expect(m).toBe("₹1,499");
        expect((ns[0] ?? "")).not.toContain(`href="${path}"`);
      }
      expect(readFileSync(join(dir, "sitemap.xml"), "utf8")).toBe(withC12Sitemap(SITEMAP));
      expect(readFileSync(join(dir, "llms.txt"), "utf8")).toBe(withC12Llms(LLMS));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("FU-C12-OG-IMAGE: the share card is a 1200x630 PNG under 120 KB at the URL the heads name", () => {
    expect(C12_SEO_OG_IMAGE).toBe("https://www.lazytopper.com/og-image-class-12.png");
    const png = readFileSync(join(ROOT, "public", "og-image-class-12.png"));
    expect(png.subarray(1, 4).toString("latin1")).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
    expect(png.length).toBeLessThan(120 * 1024);
  });
});

describe("CHEM-PRODUCT-1 · Class 12 Chemistry (043) SEO - only once Chemistry is launched", () => {
  it("Chemistry off: no Chemistry page is indexable and every Maths head is unchanged", async () => {
    const { c12SeoHeads, C12_CHEM_SEO_HEADS } = await import("./class12Seo");
    expect(c12SeoHeads(false)).toBe(C12_SEO_HEADS);
    for (const path of Object.keys(C12_CHEM_SEO_HEADS)) {
      expect(c12SeoHeadFor(path)).toBeNull();
      expect(c12RobotsFor(path, true)).toBe("noindex, follow");
    }
  });

  it("Chemistry on: /class-12/chemistry and its Test Series are indexable; /class-12 and /class-12/pricing name Chemistry; honest figures", async () => {
    const { c12SeoHeads, C12_CHEM_SEO_HEADS } = await import("./class12Seo");
    const heads = c12SeoHeads(true);
    expect(heads["/class-12/chemistry/test-series"].title).toBe("CBSE Class 12 Chemistry (043) Test Series | LazyTopper");
    expect(heads["/class-12/chemistry/test-series"].description).toContain("70-mark");
    expect(heads["/class-12/chemistry/test-series"].description).toContain(C12_SEO_PRICE);
    expect(heads["/class-12/pricing"].title).toContain("Chemistry");
    expect(heads["/class-12"].title).toContain("Chemistry");
    for (const path of Object.keys(C12_CHEM_SEO_HEADS)) expect(c12RobotsFor(path, true, true)).toBe("index, follow");
    for (const h of Object.values(heads)) expect(h.title.length).toBeLessThanOrEqual(70);
  });

  it("build step with VITE_C12_CHEM=1: writes the Chemistry pages, lists them in the sitemap, and llms.txt no longer says Chemistry is coming soon", async () => {
    const { c12SeoHeads } = await import("./class12Seo");
    const dir = mkdtempSync(join(tmpdir(), "c12-seo-chem-"));
    try {
      writeFileSync(join(dir, "sitemap.xml"), SITEMAP, "utf8");
      writeFileSync(join(dir, "llms.txt"), LLMS, "utf8");
      const files = writeClass12Seo(dir, TEMPLATE, "1", "1");
      expect(files).toHaveLength(Object.keys(c12SeoHeads(true)).length * 2);
      const page = readFileSync(join(dir, "class-12/chemistry/test-series.html"), "utf8");
      expect(page).toContain("<title>CBSE Class 12 Chemistry (043) Test Series | LazyTopper</title>");
      expect(page).toContain("70-mark theory paper");
      // CHEM-SEO-1: Course + BreadcrumbList JSON-LD on the Chemistry Test Series page only, none with Chemistry off
      const lds = (html: string): string[] => [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => m[1]);
      const chemLd = lds(page).filter((t) => t.includes('"Course"'));
      expect(chemLd).toHaveLength(1);
      const graph = JSON.parse(chemLd[0])["@graph"];
      expect(graph.map((n: { "@type": string }) => n["@type"])).toEqual(["BreadcrumbList", "Course"]);
      expect(graph[1].offers.price).toBe("1499");
      expect(graph[1].name).toBe("CBSE Class 12 Chemistry (043) Test Series");
      expect(JSON.stringify(graph)).not.toMatch(/aggregateRating|review|coming soon/i);
      expect(lds(readFileSync(join(dir, "class-12/chemistry.html"), "utf8")).some((t) => t.includes('"Course"'))).toBe(false);
      expect(lds(readFileSync(join(dir, "class-12/maths/standard/test-series.html"), "utf8")).some((t) => t.includes('"Course"'))).toBe(false);
      const xml = readFileSync(join(dir, "sitemap.xml"), "utf8");
      expect(xml).toContain(`<loc>${c12SeoUrl("/class-12/chemistry/test-series")}</loc>`);
      const llms = readFileSync(join(dir, "llms.txt"), "utf8");
      expect(llms).not.toContain("Physics, Chemistry and Biology are coming soon");
      expect(llms).toContain("Class 12 Physics and Biology are coming soon");
      expect(llms).toContain(c12SeoUrl("/class-12/chemistry/test-series"));
      expect(llms).toContain("## Class 12 Maths and Chemistry (CBSE 2026-27)");
      expect(llms).toContain(c12SeoUrl("/class-12/chemistry"));
      expect(llms).toContain("Chemistry sample papers and mock tests");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
