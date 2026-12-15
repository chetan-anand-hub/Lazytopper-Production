// TUTOR-INLINE-FIG-1 - the figure-asset map: every NCERT file is mapped, every key exists, coverage is reported.
import { describe, it, expect } from "vitest";
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { conceptFigureCatalogue } from "./conceptVisualCatalogue.data";
import { NCERT_FIGURE_ASSETS, NCERT_PAGE_ASSETS, inlineFigureFor, pageAssetUrl } from "./tutorFigureAssets";

const ROOT = join(process.cwd(), "public/figures/solutions/ncert-science");
const walk = (d: string): string[] =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)).map((f) => `${e.name}/${f}`) : [e.name]));

describe("tutorFigureAssets", () => {
  it("maps every public NCERT science figure exactly once, and every mapped file exists", () => {
    const mapped = Object.values(NCERT_FIGURE_ASSETS).flat().map((a) => a.file);
    expect(new Set(mapped).size).toBe(mapped.length);
    expect([...mapped].sort()).toEqual(walk(ROOT).sort());
    for (const f of mapped) expect(existsSync(join(ROOT, f))).toBe(true);
  });
  it("every mapped key is a catalogue concept key", () => {
    const keys = new Set(conceptFigureCatalogue.map((r) => r.conceptKey));
    for (const k of Object.keys(NCERT_FIGURE_ASSETS)) expect(keys.has(k)).toBe(true);
  });
  it("coverage: concepts with an inline image vs without", () => {
    let withImg = 0;
    const without: string[] = [];
    for (const r of conceptFigureCatalogue) {
      const f = inlineFigureFor({ subject: r.subject, topicKey: r.topicKey, conceptKey: r.conceptKey });
      if (f) withImg++; else without.push(r.conceptKey);
    }
    console.log(`INLINE-FIG coverage: ${withImg}/${conceptFigureCatalogue.length} with image; without: ${without.join(", ")}`);
    expect(withImg).toBeGreaterThan(0);
  });
});

// TUTOR-AUTO-FIG-1 - the figures cropped from each page-only concept's own NCERT page.
describe("TUTOR-AUTO-FIG-1 · NCERT page crops", () => {
  it("every crop file exists, is used exactly once, and sits on its concept's curated NCERT page", () => {
    const files = readdirSync(join(process.cwd(), "src/pages/tutor/ncert-figures")).filter((f) => f.endsWith(".webp")).sort();
    const used = Object.values(NCERT_PAGE_ASSETS).flat().map((a) => a.file).sort();
    expect(used).toEqual(files);
    for (const [key, list] of Object.entries(NCERT_PAGE_ASSETS)) {
      const row = conceptFigureCatalogue.find((r) => r.conceptKey === key)!;
      expect(row, key).toBeTruthy();
      for (const a of list) {
        expect(pageAssetUrl(a.file), a.file).toBeTruthy();
        expect(a.page, key).toBe(row.ncertPage?.page);
        // a crop names its NCERT figure; a text-only page is a preview and never claims a figure number
        expect(Boolean(a.fig) !== Boolean(a.preview), key).toBe(true);
      }
    }
  });
  it("every catalogue concept with an NCERT page and no other image now renders an inline image", () => {
    for (const row of conceptFigureCatalogue) {
      if (!row.ncertPage) continue;
      expect(inlineFigureFor({ subject: row.subject, topicKey: row.topicKey, conceptKey: row.conceptKey }), row.conceptKey).not.toBeNull();
    }
  });
});
