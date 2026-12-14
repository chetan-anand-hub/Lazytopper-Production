// TUTOR-INLINE-FIG-1 - the figure-asset map: every NCERT file is mapped, every key exists, coverage is reported.
import { describe, it, expect } from "vitest";
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { conceptFigureCatalogue } from "./conceptVisualCatalogue.data";
import { NCERT_FIGURE_ASSETS, inlineFigureFor } from "./tutorFigureAssets";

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
