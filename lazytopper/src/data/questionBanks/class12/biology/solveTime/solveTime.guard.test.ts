// @vitest-environment node
/**
 * GUARD — BIO-INFRA-1: every Class 12 Biology (044) row has a solve time, one map per bank file (`../<stem>.ts` ->
 * `./<stem>.minutes.ts`), at estimateSolveMinutes' value unless SOLVE_MINUTES_OVERRIDES gives a one-line reason. Rows are stored
 * with the repo's slot letters (D = 5-mark, E = 4-mark case), so the shared rule applies unchanged. The generator writes these
 * maps (scripts/c12bio/rowsToTs.mjs); its copy of the rule table is pinned to the library's here. Empty-tolerant.
 */
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../../predictionTypes";
import { estimateSolveMinutes, solveMinutesBounds, SOLVE_MINUTES_TABLE } from "../../../../../lib/solveTime/estimate";
import { SOLVE_RULE } from "../../../../../../scripts/c12phys/rowsToTs.mjs"; // the generator Biology runs; from scripts/c12chem
import { class12BiologyBank } from "../index";

type MinutesModule = { SOLVE_MINUTES?: Readonly<Record<string, number>>; SOLVE_MINUTES_OVERRIDES?: Readonly<Record<string, string>> };
const BANK_FILES = import.meta.glob<Record<string, unknown>>(["../*.pyq.ts", "../*.sqp.ts", "../*.cbq.ts", "../*.ncert.ts", "../*.exemplar.ts", "../*.authored.ts"], { eager: true });
const MAP_FILES = import.meta.glob<MinutesModule>("./*.minutes.ts", { eager: true });
const stemOfBank = (k: string) => k.replace(/^\.\.\//, "").replace(/\.ts$/, "");
const stemOfMap = (k: string) => k.replace(/^\.\//, "").replace(/\.minutes\.ts$/, "");

describe("BIO-INFRA-1 · every Class 12 Biology row has a solve time", () => {
  const maps = new Map(Object.entries(MAP_FILES).map(([k, m]) => [stemOfMap(k), m]));
  const home = new Map<string, { q: CanonicalQuestion; stem: string }>();
  for (const [k, mod] of Object.entries(BANK_FILES))
    for (const v of Object.values(mod)) if (Array.isArray(v)) for (const q of v as CanonicalQuestion[]) home.set(q.id, { q, stem: stemOfBank(k) });

  it("the generator's rule table equals SOLVE_MINUTES_TABLE", () => {
    expect(SOLVE_RULE).toEqual(SOLVE_MINUTES_TABLE);
  });
  it("every bank row is in a bank file and has exactly one in-bounds value; off-rule values are reasoned", () => {
    const errs: string[] = [];
    for (const q of class12BiologyBank) if (!home.has(q.id)) errs.push(`${q.id}: not found in a bank file`);
    const seen = new Set<string>();
    for (const [stem, mod] of maps) {
      if (![...home.values()].some((h) => h.stem === stem)) errs.push(`${stem}.minutes.ts has no bank file with rows`);
      for (const [id, v] of Object.entries(mod.SOLVE_MINUTES ?? {})) {
        if (seen.has(id)) errs.push(`${id}: listed twice`);
        seen.add(id);
        const h = home.get(id);
        if (!h) { errs.push(`${stem}: ${id} is not a bank row`); continue; }
        if (h.stem !== stem) errs.push(`${id} lives in ../${h.stem}.ts, not ../${stem}.ts`);
        const b = solveMinutesBounds(h.q);
        if (!Number.isInteger(v) || v < b.min || v > b.max) errs.push(`${id} = ${v} outside ${b.min}–${b.max}`);
        const why = mod.SOLVE_MINUTES_OVERRIDES?.[id];
        if (v !== estimateSolveMinutes(h.q) && !(typeof why === "string" && why.trim() && !/\n/.test(why))) errs.push(`${id} = ${v} is off the rule with no reason`);
      }
    }
    for (const q of class12BiologyBank) if (!seen.has(q.id)) errs.push(`${q.id}: no solve time (re-run scripts/c12bio/rowsToTs.mjs)`);
    expect(errs.slice(0, 40)).toEqual([]);
  });
});
