// @vitest-environment node
/**
 * GUARD — C12-SOLVE-TIME-1: every Class 12 Maths row has an approximate solve time.
 *
 * Design (./README.md): one map per bank file. The rows of `../<stem>.ts` that are in
 * `class12MathsBank` have their minutes in `./<stem>.minutes.ts` (SOLVE_MINUTES), and any
 * value that differs from the rule carries a one-line reason (SOLVE_MINUTES_OVERRIDES).
 *
 * Checks: (1) every bank row has an entry, in the map named after ITS bank file; (2) every
 * entry's id is a bank row of that file (no orphan, no misfiled id, no map without a bank file);
 * (3) every value is a positive integer within the bounds for its slot; (4) a value off the
 * rule has a reason, and a reason sits only on a value off the rule; (5) the index
 * (data/solveTime/class12Maths.ts) holds exactly the union of the maps. A self-test shows each
 * check bites. NO FILE IS EXEMPT — a lane adding `<chapter>.authored3.ts` adds its map too.
 */
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../../predictionTypes";
import { class12MathsBank } from "../index";
import { estimateSolveMinutes, solveMinutesBounds } from "../../../../../lib/solveTime/estimate";
import { C12_MATHS_SOLVE_MINUTES } from "../../../../solveTime/class12Maths";

type MinutesModule = {
  SOLVE_MINUTES?: Readonly<Record<string, number>>;
  SOLVE_MINUTES_OVERRIDES?: Readonly<Record<string, string>>;
};

const BANK_FILES = import.meta.glob<Record<string, unknown>>(["../*.ts", "!../index.ts", "!../*.test.ts"], { eager: true });
const MAP_FILES = import.meta.glob<MinutesModule>("./*.minutes.ts", { eager: true });

const DIR = "lazytopper/src/data/questionBanks/class12/maths/solveTime";
const stemOfBank = (key: string) => key.replace(/^\.\.\//, "").replace(/\.ts$/, "");
const stemOfMap = (key: string) => key.replace(/^\.\//, "").replace(/\.minutes\.ts$/, "");
const isChallenge = (id: string) => id.startsWith("C12M-CH-");
const ruleOf = (q: CanonicalQuestion) => estimateSolveMinutes({ ...q, challenge: isChallenge(q.id) });

interface SolveTimeInputs {
  /** bank stem -> its rows that are in class12MathsBank */
  bankRows: Map<string, CanonicalQuestion[]>;
  /** map stem -> its module */
  maps: Map<string, MinutesModule>;
}

function addHint(q: CanonicalQuestion, stem: string): string {
  return (
    `${q.id} (from ${stem}.ts) has no solve time. Add  ${JSON.stringify(q.id)}: ${ruleOf(q)},  to SOLVE_MINUTES in ` +
    `${DIR}/${stem}.minutes.ts (create the file if it does not exist), or run \`pnpm run gen:c12-solve-time\` from lazytopper/ ` +
    `to write every missing entry at the rule's value. A value off the rule needs a reason in SOLVE_MINUTES_OVERRIDES.`
  );
}

/** Every problem in the maps, as one message per problem. Empty means PASS. */
function solveTimeErrors({ bankRows, maps }: SolveTimeInputs): string[] {
  const errors: string[] = [];
  const homeOf = new Map<string, { q: CanonicalQuestion; stem: string }>();
  for (const [stem, rows] of bankRows) for (const q of rows) homeOf.set(q.id, { q, stem });

  // (1) every bank row has an entry in the map named after its bank file
  for (const [stem, rows] of bankRows) {
    const m = maps.get(stem)?.SOLVE_MINUTES ?? {};
    for (const q of rows) if (!Object.prototype.hasOwnProperty.call(m, q.id)) errors.push(addHint(q, stem));
  }

  const seen = new Map<string, string>();
  for (const [stem, mod] of maps) {
    const where = `${DIR}/${stem}.minutes.ts`;
    if (!mod.SOLVE_MINUTES) {
      errors.push(`${where} must export SOLVE_MINUTES`);
      continue;
    }
    if (!bankRows.has(stem)) errors.push(`${where} has no bank file ../${stem}.ts with rows in class12MathsBank; delete it or rename it to match its bank file`);
    for (const [id, v] of Object.entries(mod.SOLVE_MINUTES)) {
      // (2) the id is a bank row, of this map's bank file, listed once
      const prev = seen.get(id);
      if (prev) errors.push(`${id} is listed in both ${prev} and ${where}`);
      seen.set(id, where);
      const home = homeOf.get(id);
      if (!home) {
        errors.push(`${where}: ${id} is not a class12MathsBank row; remove the entry`);
        continue;
      }
      if (home.stem !== stem) errors.push(`${where}: ${id} lives in ../${home.stem}.ts; move its entry to ${DIR}/${home.stem}.minutes.ts`);
      // (3) positive integer within bounds
      const ch = isChallenge(id);
      const b = solveMinutesBounds({ ...home.q, challenge: ch });
      if (!Number.isInteger(v) || v <= 0) errors.push(`${where}: ${id} = ${v} must be a positive whole number of minutes`);
      else if (v < b.min || v > b.max)
        errors.push(`${where}: ${id} = ${v} min is outside ${b.min}–${b.max} for a ${home.q.marks}-mark Section ${home.q.section} row`);
      // (4) off the rule <=> reasoned
      const rule = ruleOf(home.q);
      const why = mod.SOLVE_MINUTES_OVERRIDES?.[id];
      if (v !== rule && !(typeof why === "string" && why.trim().length > 0))
        errors.push(`${where}: ${id} = ${v} differs from the rule (${rule}); add a one-line reason to SOLVE_MINUTES_OVERRIDES or set it to ${rule}`);
    }
    for (const id of Object.keys(mod.SOLVE_MINUTES_OVERRIDES ?? {})) {
      const v = mod.SOLVE_MINUTES[id];
      const home = homeOf.get(id);
      if (v === undefined) errors.push(`${where}: override for ${id} has no SOLVE_MINUTES entry`);
      else if (home && v === ruleOf(home.q)) errors.push(`${where}: ${id} has an override reason but equals the rule (${v}); drop the reason`);
    }
  }
  return errors;
}

function realInputs(): SolveTimeInputs {
  const inBank = new Set<CanonicalQuestion>(class12MathsBank);
  const bankRows = new Map<string, CanonicalQuestion[]>();
  for (const [key, mod] of Object.entries(BANK_FILES)) {
    const own: CanonicalQuestion[] = [];
    for (const v of Object.values(mod)) if (Array.isArray(v)) for (const r of v as CanonicalQuestion[]) if (inBank.has(r)) own.push(r);
    if (own.length) bankRows.set(stemOfBank(key), own);
  }
  const maps = new Map(Object.entries(MAP_FILES).map(([k, m]) => [stemOfMap(k), m]));
  return { bankRows, maps };
}

describe("C12-SOLVE-TIME-1 · every Class 12 Maths row has a solve time", () => {
  const inputs = realInputs();

  it("every class12MathsBank row is found in exactly one bank file", () => {
    const counted = [...inputs.bankRows.values()].reduce((s, r) => s + r.length, 0);
    expect(counted).toBe(class12MathsBank.length);
    expect(new Set(class12MathsBank.map((q) => q.id)).size).toBe(class12MathsBank.length);
  });

  it("every row has an entry; every entry is a bank row of its own file; values in bounds; deviations reasoned", () => {
    const errors = solveTimeErrors(inputs);
    expect(errors.slice(0, 40), `${errors.length} solve-time problem(s):\n${errors.slice(0, 40).join("\n")}`).toEqual([]);
  });

  it("the index holds exactly the union of the maps, one value per bank row", () => {
    expect(Object.keys(C12_MATHS_SOLVE_MINUTES).length).toBe(class12MathsBank.length);
    for (const q of class12MathsBank) expect(C12_MATHS_SOLVE_MINUTES[q.id], q.id).toBeGreaterThan(0);
  });

  it("every override reason is one line, and overrides stay a small minority", () => {
    const reasons = [...inputs.maps.values()].flatMap((m) => Object.values(m.SOLVE_MINUTES_OVERRIDES ?? {}));
    for (const r of reasons) expect(r).not.toMatch(/\n/);
    expect(reasons.length).toBeLessThanOrEqual(Math.ceil(class12MathsBank.length * 0.05));
  });
});

describe("C12-SOLVE-TIME-1 · self-test: each check bites", () => {
  const q = (id: string, over: Partial<CanonicalQuestion> = {}) =>
    ({ id, section: "C", marks: 3, format: "Short", difficulty: "Medium", ...over }) as CanonicalQuestion;
  const ok = (): SolveTimeInputs => ({
    bankRows: new Map([["x.authored3", [q("C12M-X-1"), q("C12M-X-2", { section: "A", marks: 1, format: "MCQ" })]]]),
    maps: new Map([["x.authored3", { SOLVE_MINUTES: { "C12M-X-1": 5, "C12M-X-2": 1 }, SOLVE_MINUTES_OVERRIDES: {} }]]),
  });

  it("the clean fixture passes", () => {
    expect(solveTimeErrors(ok())).toEqual([]);
  });

  it("(1) a missing entry names the exact file, the line to add and the generator", () => {
    const i = ok();
    i.maps.set("x.authored3", { SOLVE_MINUTES: { "C12M-X-1": 5 } });
    const e = solveTimeErrors(i);
    expect(e).toHaveLength(1);
    expect(e[0]).toContain(`${DIR}/x.authored3.minutes.ts`);
    expect(e[0]).toContain(`"C12M-X-2": 1,`);
    expect(e[0]).toContain("pnpm run gen:c12-solve-time");
  });

  it("(1) a whole new bank file with no map fails for every row", () => {
    const i = ok();
    i.bankRows.set("y.authored3", [q("C12M-Y-1"), q("C12M-Y-2")]);
    expect(solveTimeErrors(i).filter((m) => m.includes("y.authored3.minutes.ts"))).toHaveLength(2);
  });

  it("(2) an orphan id, a misfiled id, a duplicate and a map without a bank file all fail", () => {
    const i = ok();
    i.bankRows.set("y.authored3", [q("C12M-Y-1")]);
    i.maps.set("x.authored3", { SOLVE_MINUTES: { "C12M-X-1": 5, "C12M-X-2": 1, "C12M-GONE": 5, "C12M-Y-1": 5 } });
    i.maps.set("y.authored3", { SOLVE_MINUTES: { "C12M-Y-1": 5 } });
    i.maps.set("z.stale", { SOLVE_MINUTES: {} });
    const e = solveTimeErrors(i).join("\n");
    expect(e).toMatch(/C12M-GONE is not a class12MathsBank row/);
    expect(e).toMatch(/C12M-Y-1 lives in \.\.\/y\.authored3\.ts/);
    expect(e).toMatch(/C12M-Y-1 is listed in both/);
    expect(e).toMatch(/z\.stale\.minutes\.ts has no bank file/);
  });

  it("(3) zero, a fraction and an out-of-bounds value fail", () => {
    for (const bad of [0, 4.5, 30]) {
      const i = ok();
      i.maps.set("x.authored3", { SOLVE_MINUTES: { "C12M-X-1": bad, "C12M-X-2": 1 }, SOLVE_MINUTES_OVERRIDES: { "C12M-X-1": "test" } });
      expect(solveTimeErrors(i).join("\n"), String(bad)).toMatch(/positive whole number|outside/);
    }
  });

  it("(4) a value off the rule needs a reason; a reason on a rule value is stale", () => {
    const i = ok();
    i.maps.set("x.authored3", { SOLVE_MINUTES: { "C12M-X-1": 7, "C12M-X-2": 1 } });
    expect(solveTimeErrors(i).join("\n")).toMatch(/differs from the rule \(5\)/);
    i.maps.set("x.authored3", { SOLVE_MINUTES: { "C12M-X-1": 7, "C12M-X-2": 1 }, SOLVE_MINUTES_OVERRIDES: { "C12M-X-1": "long table" } });
    expect(solveTimeErrors(i)).toEqual([]);
    i.maps.set("x.authored3", { SOLVE_MINUTES: { "C12M-X-1": 5, "C12M-X-2": 1 }, SOLVE_MINUTES_OVERRIDES: { "C12M-X-1": "long table", "C12M-X-9": "x" } });
    const e = solveTimeErrors(i).join("\n");
    expect(e).toMatch(/equals the rule/);
    expect(e).toMatch(/override for C12M-X-9 has no SOLVE_MINUTES entry/);
  });

  it("(4) challenge ids are checked against the × 1.3 rule", () => {
    const i: SolveTimeInputs = {
      bankRows: new Map([["c.challenge", [q("C12M-CH-X-001", { section: "D", marks: 5, difficulty: "Hard" })]]]),
      maps: new Map([["c.challenge", { SOLVE_MINUTES: { "C12M-CH-X-001": 13 } }]]),
    };
    expect(solveTimeErrors(i)).toEqual([]);
    i.maps.set("c.challenge", { SOLVE_MINUTES: { "C12M-CH-X-001": 10 } });
    expect(solveTimeErrors(i).join("\n")).toMatch(/differs from the rule \(13\)/);
  });
});
