/**
 * genC12SolveTime — writes the Class 12 Maths solve-time side maps (C12-SOLVE-TIME-1).
 *
 * One map per bank file: for `src/data/questionBanks/class12/maths/<stem>.ts` it writes
 * `src/data/questionBanks/class12/maths/solveTime/<stem>.minutes.ts`, holding a value for
 * every row of that file that is in `class12MathsBank`. See solveTime/README.md.
 *
 * It never overwrites a value that is already there: a new id gets the rule's value
 * (`estimateSolveMinutes`), an existing id keeps its value and its override reason, and an
 * id that has left the bank file is dropped. So a writing lane that adds `<chapter>.authored3.ts`
 * runs this once and gets only its own new map file; no other file changes.
 *
 * RUN FROM `lazytopper/`:
 *
 *     pnpm run gen:c12-solve-time            (writes)
 *     pnpm run gen:c12-solve-time -- --check (exit 1 if any map would change)
 *
 * Tooling only: not imported by the app, never ships.
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { estimateSolveMinutes } from "../src/lib/solveTime/estimate";

const HERE = dirname(fileURLToPath(import.meta.url));
const MATHS = resolve(HERE, "../src/data/questionBanks/class12/maths");
const MAPS = join(MATHS, "solveTime");

interface Row {
  id: string;
  section: string;
  marks: number;
  format: string;
  difficulty: string;
}

export function renderMinutesFile(stem: string, minutes: [string, number][], overrides: [string, string][]): string {
  const lines = [
    "/**",
    ` * Solve-time minutes for every row of ../${stem}.ts that is in class12MathsBank (C12-SOLVE-TIME-1).`,
    " * Rule: estimateSolveMinutes in src/lib/solveTime/estimate.ts. A value that differs from the rule",
    " * needs a one-line reason in SOLVE_MINUTES_OVERRIDES. Design and how to add rows: ./README.md.",
    " * Regenerate (keeps every existing value): pnpm run gen:c12-solve-time",
    " */",
    "export const SOLVE_MINUTES: Readonly<Record<string, number>> = {",
    ...minutes.map(([id, m]) => `  ${JSON.stringify(id)}: ${m},`),
    "};",
    "",
  ];
  if (overrides.length === 0) {
    lines.push("export const SOLVE_MINUTES_OVERRIDES: Readonly<Record<string, string>> = {};");
  } else {
    lines.push("export const SOLVE_MINUTES_OVERRIDES: Readonly<Record<string, string>> = {");
    for (const [id, why] of overrides) lines.push(`  ${JSON.stringify(id)}: ${JSON.stringify(why)},`);
    lines.push("};");
  }
  return lines.join("\n") + "\n";
}

async function main(): Promise<void> {
  const check = process.argv.includes("--check");
  const { class12MathsBank } = (await import(pathToFileURL(join(MATHS, "index.ts")).href)) as {
    class12MathsBank: Row[];
  };
  const inBank = new Set<Row>(class12MathsBank);
  const changed: string[] = [];
  let rows = 0;
  const stems = readdirSync(MATHS)
    .filter((f) => f.endsWith(".ts") && f !== "index.ts" && !/\.test\.ts$/.test(f))
    .map((f) => f.slice(0, -3))
    .sort();
  for (const stem of stems) {
    const mod = (await import(pathToFileURL(join(MATHS, `${stem}.ts`)).href)) as Record<string, unknown>;
    const own: Row[] = [];
    for (const v of Object.values(mod)) {
      if (Array.isArray(v)) for (const r of v as Row[]) if (inBank.has(r)) own.push(r);
    }
    if (own.length === 0) continue;
    rows += own.length;
    const path = join(MAPS, `${stem}.minutes.ts`);
    let prevMin: Record<string, number> = {};
    let prevWhy: Record<string, string> = {};
    if (existsSync(path)) {
      const m = (await import(pathToFileURL(path).href)) as {
        SOLVE_MINUTES?: Record<string, number>;
        SOLVE_MINUTES_OVERRIDES?: Record<string, string>;
      };
      prevMin = m.SOLVE_MINUTES ?? {};
      prevWhy = m.SOLVE_MINUTES_OVERRIDES ?? {};
    }
    const minutes: [string, number][] = own.map((q) => [
      q.id,
      prevMin[q.id] ?? estimateSolveMinutes({ ...q, challenge: q.id.startsWith("C12M-CH-") }),
    ]);
    const ids = new Set(own.map((q) => q.id));
    const overrides = Object.entries(prevWhy).filter(([id]) => ids.has(id));
    const text = renderMinutesFile(stem, minutes, overrides);
    const before = existsSync(path) ? readFileSync(path, "utf8") : null;
    if (before !== text) {
      changed.push(`solveTime/${stem}.minutes.ts`);
      if (!check) writeFileSync(path, text);
    }
  }
  const verb = check ? "would change" : "written";
  process.stdout.write(`genC12SolveTime: ${rows} rows; ${changed.length} map file(s) ${verb}\n`);
  for (const c of changed) process.stdout.write(`  ${c}\n`);
  if (check && changed.length > 0) process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  void main();
}
