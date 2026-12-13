// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

/**
 * ENV-OBJECT-1 (C12-LAUNCH-FLAGS-1, 13 Dec 2026) — no NEW `import.meta.env?.X` in src.
 *
 * Vite statically replaces only the plain `import.meta.env.X` (with that one value). Written with optional chaining,
 * `import.meta.env?.X` makes Vite inline the WHOLE env object (every VITE_* key of the build, ~700 chars) into the chunk.
 * Two such reads in the entry chunk (mockViewLimits.ts, metaIcFlag.ts) carried two copies, so every new production flag
 * grew the entry twice and pushed it over the PERF-3 budget. Those two now use the plain form inside their try/catch.
 *
 * KNOWN_REMAINING are the uses that existed then. They are all outside the entry chunk, and several are not inside a
 * try, so changing them could throw where a non-Vite runtime (plain node) imports them; they are left as they were.
 * This list may only SHRINK: a file not on it that uses `import.meta.env?.` fails here. Write `import.meta.env.X`
 * (inside a try/catch if plain node can reach the module) instead.
 */
const KNOWN_REMAINING = new Set<string>([
  "src/components/grading/gradeProgressFlag.ts",
  "src/components/salesPages/salesPagesCopy.ts",
  "src/components/testSeries/TestSeriesPaperPicker.tsx",
  "src/components/testSeries/TsFreeSamplePicker.tsx",
  "src/components/testSeries/WrittenCheckGate.tsx",
  "src/components/testSeries/hubTsFlag.ts",
  "src/components/testSeries/testSeriesOwnership.ts",
  "src/components/urgency/BoardsCountdownStrip.tsx",
  "src/components/usage/fairUseGate.ts",
  "src/config/pricingCompare.ts",
  "src/data/highlyProbableQuestions.ts",
  "src/data/predictionCore.ts",
  "src/data/predictionScoring.ts",
  "src/lib/fullmock/boardEstimateFlag.ts",
  "src/lib/fullmock/customPaper.ts",
  "src/lib/packs/cbqPins.ts",
  "src/lib/packs/packPins.ts",
  "src/lib/practice/qpWrittenGate.ts",
  "src/lib/testSeries/focusSetFlags.ts",
  "src/lib/testSeries/freeTsWeekly.ts",
  "src/lib/testSeries/paperDifficulty.ts",
  "src/lib/testSeries/paperVersions.ts",
  "src/lib/testSeries/seriesAccess.ts",
  "src/lib/testSeries/seriesCounts.ts",
  "src/lib/testSeries/seriesNav.ts",
  "src/lib/testSeries/signedOutAttempt.ts",
  "src/lib/testSeries/tsPinFlag.ts",
  "src/pages/BoardPassPage.tsx",
  "src/pages/ChapterTestPage.tsx",
  "src/pages/FullMockPage.tsx",
  "src/pages/TestSeriesPage.tsx",
  "src/pages/pricingHub/PricingHub.tsx",
  "src/prediction/hpqConfidence.ts",
  "src/services/paper24Flag.ts",
  "src/utils/checkImproveDetection.ts",
]);

const SRC = resolve(__dirname, "..");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

const rel = (p: string) => "src/" + relative(SRC, p).split(sep).join("/");
/** Code lines only: a comment may name the pattern (as the two fixed files do, to explain it). */
const usesOptionalEnv = (text: string) =>
  text.split("\n").some((l) => !/^\s*(\/\/|\*|\/\*)/.test(l) && /import\.meta\.env\?\./.test(l));
const USES = walk(SRC).filter((p) => usesOptionalEnv(readFileSync(p, "utf8"))).map(rel).sort();

describe("ENV-OBJECT-1 · no new `import.meta.env?.` (it inlines the whole env object)", () => {
  it("the entry-chunk kill switches use the plain form", () => {
    expect(USES).not.toContain("src/config/mockViewLimits.ts");
    expect(USES).not.toContain("src/analytics/metaIcFlag.ts");
  });

  it("no file outside the known list uses `import.meta.env?.`", () => {
    expect(USES.filter((f) => !KNOWN_REMAINING.has(f))).toEqual([]);
  });
});
