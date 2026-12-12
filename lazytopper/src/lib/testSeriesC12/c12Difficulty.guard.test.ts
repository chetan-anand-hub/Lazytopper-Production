// @vitest-environment node
/**
 * C12-TS-UI-1 - c12PaperDifficulty.json is exactly the Class 10 difficulty rule applied to the pinned Class 12 papers.
 * Regenerate (after #2077's manifest moves): LT_WRITE_C12_DIFFICULTY=1 pnpm exec vitest run src/lib/testSeriesC12/c12Difficulty.guard.test.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { class12MathsBank } from "../../data/questionBanks/class12/maths/index";
import { class12AppliedMathsBank } from "../../data/questionBanks/class12/applied-maths/index";
import { computeC12Difficulty } from "./c12Difficulty";
import type { C12PaperIds } from "./c12Manifest";

const FILE = resolve(__dirname, "c12PaperDifficulty.json");
const ids = JSON.parse(readFileSync(resolve(__dirname, "c12PaperIds.json"), "utf8")) as C12PaperIds;

describe("C12 paper difficulty labels", () => {
  it("are the Class 10 rule over the pinned C12 papers (160 labels)", () => {
    const fresh = computeC12Difficulty(ids, { standard: class12MathsBank, applied: class12AppliedMathsBank });
    if (process.env.LT_WRITE_C12_DIFFICULTY === "1") writeFileSync(FILE, `${JSON.stringify(fresh)}\n`);
    expect(Object.keys(fresh)).toHaveLength(160);
    expect(JSON.parse(readFileSync(FILE, "utf8"))).toEqual(fresh);
  });
});
