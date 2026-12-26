// @vitest-environment node
import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import ts from "typescript";

/**
 * GUARD — FRICTION-FIX-1 (G1): no orphaned source under lazytopper/src.
 *
 * A file under src/ that nothing live imports is retired code: it is compiled, linted,
 * type-checked and searched by every agent, and it misleads all of them. This walker
 * starts at every LIVE ROOT and follows every edge that can load a module; any src file
 * it never reaches is an orphan, and the set of orphans must equal ALLOWED_ORPHANS.
 *
 * LIVE ROOTS: src/App.tsx (its lazy routes are string-literal import() edges),
 * src/main.tsx, vite.config.ts, lazytopper/scripts/**, repo scripts/**, lazytopper/server/**.
 *
 * EDGES FOLLOWED (a type-only import COUNTS as a use):
 *   - `import … from "x"`, `import "x"`, `import type … from "x"`, `export … from "x"`
 *   - `import("x")` with a string literal, and `import("x").T` type references
 *   - `require("x")`, and `require(path.join(__dirname, "a", "b"))` / `path.resolve(...)`
 *     with only string-literal parts — server/index.cjs loads five src/ modules this way
 *     at boot, so a walker blind to it would call live server code orphaned.
 * Relative specifiers only. Tests (*.test.*, *.spec.*) are neither roots nor candidates;
 * src/data/** is not a candidate but its imports are followed (data is live).
 */

const LT = process.cwd(); // vitest runs with cwd = lazytopper/
const REPO = resolve(LT, "..");
const SRC = resolve(LT, "src");
const DATA = resolve(SRC, "data");
const TEST_DIR = resolve(SRC, "test");

/** An entry needs a one-line reason. Paths relative to lazytopper/. */
// CLEANUP-2 (wave B-11): EMPTY. The 13 bank-consumer files FRICTION-FIX-1 kept here while
// BANK-SPLIT-1 ran (Daily Mix, the old Worksheets pages and their helpers) were deleted once
// that lane closed, by owner ruling. Every src file must now be reachable from a live root.
// The reason-required rule below still applies to any entry a future lane adds.
export const ALLOWED_ORPHANS: Record<string, string> = {
  // SOLUTION-DIAGRAMS-1 (20 Dec 2026): the diagram kit draws reference-diagram SVGs that are COMMITTED under public/figures/solutions/;
  // the app reads only those files (via registry/assetSolutionFigures.ts), never the kit. solutionFigureAssets.guard.test.ts runs the kit,
  // re-checks each figure against its row and pins the files byte-for-byte; kit.test.ts tests the kit. The guard-rows helper loads every bank for the guards.
  "src/diagrams/kit/authoredFigures.ts": "the diagram kit (SOLUTION-DIAGRAMS-1): GENERATOR of the committed reference-diagram SVGs; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/kit/lpp.ts": "the diagram kit (SOLUTION-DIAGRAMS-1): GENERATOR of the committed reference-diagram SVGs; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/kit/physics.ts": "the diagram kit (SOLUTION-DIAGRAMS-1): GENERATOR of the committed reference-diagram SVGs; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/kit/plot.ts": "the diagram kit (SOLUTION-DIAGRAMS-1): GENERATOR of the committed reference-diagram SVGs; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/kit/svgDoc.ts": "the diagram kit (SOLUTION-DIAGRAMS-1): GENERATOR of the committed reference-diagram SVGs; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  // PHYS-SOLUTION-FIGURES-1 (21 Dec 2026): the Physics drawings of the same kit, same route as the six kit files above.
  "src/diagrams/registry/physicsFigures/draw.ts": "PHYS-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Physics reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/physicsFigures/ray.ts": "PHYS-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Physics reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/physicsFigures/graphs.ts": "PHYS-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Physics reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/physicsFigures/circuits.ts": "PHYS-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Physics reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/physicsFigures/fields.ts": "PHYS-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Physics reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/physicsFigures/index.ts": "PHYS-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Physics reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/physicsLabelCheck.ts": "PHYS-SOLUTION-FIGURES-1 guard-test helper: checks each Physics drawing against its row's marking steps in solutionFigureAssets.guard.test.ts",
  // BIO-SOLUTION-FIGURES-1 (26 Dec 2026): the Biology drawings of the same kit, same route.
  "src/diagrams/registry/biologyFigures/bio.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/plants.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/human.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/molecular.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/genetics.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/graphs.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/biotech.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/health.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/repro.ts": "BIO-SOLUTION-FIGURES-2: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/reproHuman.ts": "BIO-SOLUTION-FIGURES-2: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/processes.ts": "BIO-SOLUTION-FIGURES-2: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/medicine.ts": "BIO-SOLUTION-FIGURES-2: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyFigures/index.ts": "BIO-SOLUTION-FIGURES-1: GENERATOR of the committed Class 12 Biology reference drawings, reached only from kit/authoredFigures.ts; the app reads only the files, solutionFigureAssets.guard.test.ts regenerates and pins them",
  "src/diagrams/registry/biologyLabelCheck.ts": "BIO-SOLUTION-FIGURES-1 guard-test helper: checks each Biology drawing against its row's marking steps in solutionFigureAssets.guard.test.ts",
  "src/diagrams/registry/solutionFigureGuardRows.ts": "SOLUTION-DIAGRAMS-1 guard-test helper: every bank row by id for solutionFigureAssets / solutionFigureCoverage guards (would pull every bank into the app)",
  // SESSIONS-PICKER-1 (9 Dec 2026): the CANONICAL "My results" key stylesheet. Each host carries a verbatim copy instead of
  // importing it (a module shared by five route chunks became its own chunk whose name cost the entry +46 B gz, PERF-3);
  // sessionsButtonStyle.test.tsx reads it and pins every host's copy to it byte-for-byte.
  "src/components/results/sessionsButtonStyle.ts": "canonical source of the shared 'My results' key CSS; hosts carry pinned verbatim copies (PERF-3), read by sessionsButtonStyle.test.tsx",
  // TS-VERSION-1 (9 Dec 2026): the SOURCE table of the Test Series paper versions. The app reads the GENERATED files (seriesPaperVersions.json,
  // server/data/testSeriesPaperVersions.json); this table is read only by paperVersions.guard.test.ts, which derives those files from it and proves they equal it.
  "src/lib/testSeries/paperVersionSwaps.ts": "source table of the Test Series paper versions; read by paperVersions.guard.test.ts, which generates and pins the JSON the app reads",
  // 2026-10-11 ME-CONCEPT-1 PR-B: Weak Area Practice and the Learning Path now read the study model, so nothing live imports
  // getWeakAreas any more. The module is still read by the weakAreaAggregator.* tests and by the ops acceptance scripts
  // (check_improve_convergence_acceptance, topickey_guard_acceptance), so it is registered rather than deleted here.
  // Retire both together with those readers: [FU-WEAKAREA-AGGREGATOR-RETIRE].
  "src/services/weakAreaAggregator.ts": "orphaned by ME-CONCEPT-1 PR-B (no live importer; tests + ops guards still read it); retire with [FU-WEAKAREA-AGGREGATOR-RETIRE]",
  "src/services/attemptOutcome.ts": "its only live importer was weakAreaAggregator (orphaned by ME-CONCEPT-1 PR-B); retire with [FU-WEAKAREA-AGGREGATOR-RETIRE]",
  "src/components/pricing/PacksStrip.tsx": "PRICING-B-1 (3 Nov 2026): /pricing no longer mounts the old packs strip (Option B shows the CBQ card + #packs itself); kept only so lane PACK-TERMS-1's open edit to it applies cleanly and its tests keep running; delete with [FU-PACKSSTRIP-RETIRE]",
  "src/lib/packs/EndedPacksNote.tsx": "REDOWNLOAD-ENFORCE-1 (4 Nov 2026): My packs' 're-download window ended' line, built and tested ahead of its mount; My packs lives in PacksShop.tsx (lane PARENT-PACKS-1 #1542 holds it). Mount it and drop this entry with [FU-REDOWNLOAD-ENDED-MOUNT] (before 31 Mar 2027)",
  "src/lib/packs/packEnded.ts": "REDOWNLOAD-ENFORCE-1: the parser/wording for the server's endedPacks; its only importer is EndedPacksNote (above); goes live with [FU-REDOWNLOAD-ENDED-MOUNT]",
  "src/components/startHere/startHereAvailabilitySource.ts": "QP-SCORECARD-2 D3: build-time source of startHereAvailability.generated.ts - read only by scripts/generateStartHereAvailability.mjs and the drift guard in startHereBank.test.ts; the live app imports the generated file",
  "src/lib/testSeries/focusSetDraw.ts": "TS-THEMES-1 (23 Nov 2026): the one-time draw + theme rules of the Test Series focus sets - read only by focusSets.guard.test.ts (write mode creates focusSetIds.json / server testSeriesFocusSets.json; guard mode re-checks every pinned set against the rules); the live app builds each set from its pins (pinnedFocusSet.ts)",
  // C12-CURRICULUM-1 (10 Dec 2026): Class 12 curriculum registry. No live importer until C12-SURFACE-1 wires it behind a flag; read by its own tests. Remove these entries when wired: [FU-C12-REGISTRY-WIRE].
  // C12-TS-UI-1: types.ts, class12Maths.ts and class12MathsBanned.ts are now live (the Class 12 Test Series catalogue reads the 041 unit marks).
  "src/curriculum/class10.ts": "Class 12 curriculum registry (C12-CURRICULUM-1); read by src/curriculum tests until C12-SURFACE-1 wires it; [FU-C12-REGISTRY-WIRE]",
  "src/curriculum/index.ts": "Class 12 curriculum registry (C12-CURRICULUM-1); read by src/curriculum tests until C12-SURFACE-1 wires it; [FU-C12-REGISTRY-WIRE]",
  // CHEM-INFRA-1 (19 Dec 2026): Class 12 Chemistry (043) registry entry, reached today only through index.ts (itself allow-listed above).
  // Goes live when the CHEM-PRODUCT lane's catalogue imports it, as c12Catalogue.ts does class12Maths.ts; remove these entries then.
  "src/curriculum/class12Chemistry.ts": "Class 12 Chemistry curriculum (CHEM-INFRA-1); live once the CHEM-PRODUCT catalogue imports it, as c12Catalogue.ts does class12Maths.ts",
  "src/curriculum/class12ChemistryBanned.ts": "Class 12 Chemistry banned list (CHEM-INFRA-1); live with class12Chemistry.ts via the CHEM-PRODUCT catalogue",
  // PHYS-INFRA-1 (20 Dec 2026): class12Physics.ts / class12PhysicsBanned.ts were allow-listed here until PHYS-PRODUCT-1's catalogue
  // imported them (c12Catalogue.ts reads the 042 unit marks and chapters); they are live now, so their entries are gone.
  // BIO-INFRA-1 (26 Dec 2026): Class 12 Biology (044) registry entry, reached today only through index.ts (allow-listed above).
  "src/curriculum/class12Biology.ts": "Class 12 Biology curriculum (BIO-INFRA-1); live once the Biology product's catalogue imports it, as c12Catalogue.ts does class12Physics.ts",
  "src/curriculum/class12BiologyBanned.ts": "Class 12 Biology banned list (BIO-INFRA-1); live with class12Biology.ts via the Biology product's catalogue",
};

const SKIP_DIRS = new Set(["node_modules", "dist", ".git"]);
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$/;
const isTest = (p: string) => /\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs)$/.test(p);
const inDir = (p: string, d: string) => p.startsWith(d + sep);
const toRel = (p: string) => relative(LT, p).split(sep).join("/");

function walkDir(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = resolve(dir, e.name);
    if (e.isDirectory()) walkDir(p, out);
    else out.push(p);
  }
  return out;
}

/** Every module specifier a file can load, per the rules in the header. */
export function moduleSpecifiers(source: string, fileName: string): string[] {
  const kind = /x$/.test(fileName)
    ? ts.ScriptKind.TSX
    : /\.(mjs|cjs|js)$/.test(fileName)
      ? ts.ScriptKind.JS
      : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, kind);
  const out: string[] = [];
  const lit = (n: ts.Node | undefined) => (n && ts.isStringLiteralLike(n) ? n.text : null);
  const visit = (n: ts.Node): void => {
    if (
      (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
      n.moduleSpecifier &&
      ts.isStringLiteral(n.moduleSpecifier)
    ) {
      out.push(n.moduleSpecifier.text);
    } else if (ts.isImportEqualsDeclaration(n) && ts.isExternalModuleReference(n.moduleReference)) {
      const s = lit(n.moduleReference.expression);
      if (s !== null) out.push(s);
    } else if (ts.isCallExpression(n)) {
      const a0 = n.arguments[0];
      if (n.expression.kind === ts.SyntaxKind.ImportKeyword) {
        const s = lit(a0);
        if (s !== null) out.push(s);
      } else if (ts.isIdentifier(n.expression) && n.expression.text === "require" && a0) {
        const s = lit(a0);
        if (s !== null) out.push(s);
        else if (
          ts.isCallExpression(a0) &&
          ts.isPropertyAccessExpression(a0.expression) &&
          /^(join|resolve)$/.test(a0.expression.name.text) &&
          a0.arguments.length >= 2 &&
          ts.isIdentifier(a0.arguments[0]) &&
          a0.arguments[0].text === "__dirname" &&
          a0.arguments.slice(1).every((x) => lit(x) !== null)
        ) {
          out.push("./" + a0.arguments.slice(1).map((x) => lit(x)).join("/"));
        }
      }
    } else if (
      ts.isImportTypeNode(n) &&
      ts.isLiteralTypeNode(n.argument) &&
      ts.isStringLiteral(n.argument.literal)
    ) {
      out.push(n.argument.literal.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

const EXTS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", "/index.ts", "/index.tsx", "/index.js"];
function resolveSpecifier(from: string, spec: string): string | null {
  const s = spec.split("?")[0];
  if (!s.startsWith(".")) return null;
  const base = resolve(dirname(from), s);
  const tries = EXTS.map((e) => base + e);
  if (/\.(js|jsx|mjs)$/.test(base)) {
    const b = base.replace(/\.(js|jsx|mjs)$/, "");
    tries.push(b + ".ts", b + ".tsx");
  }
  // ★ resolve() NORMALISES: "<dir>" + "/index.ts" is a mixed-separator path on Windows, and an
  // un-normalised key never equals the walkDir() path of the same file — every directory
  // import would read as "not reached" and its index.ts as an orphan (it did, once).
  for (const t of tries.map((x) => resolve(x))) if (existsSync(t) && statSync(t).isFile()) return t;
  return null;
}

export function liveRoots(): string[] {
  return [
    resolve(SRC, "App.tsx"),
    resolve(SRC, "main.tsx"),
    resolve(LT, "vite.config.ts"),
    ...walkDir(resolve(LT, "scripts")),
    ...walkDir(resolve(REPO, "scripts")),
    ...walkDir(resolve(LT, "server")),
  ].filter((p) => CODE.test(p) && !isTest(p));
}

export function findOrphans(roots: string[]): { files: number; orphans: string[] } {
  const seen = new Set<string>();
  const stack = [...roots];
  while (stack.length) {
    const f = stack.pop() as string;
    if (seen.has(f)) continue;
    seen.add(f);
    if (!CODE.test(f) || isTest(f)) continue;
    for (const spec of moduleSpecifiers(readFileSync(f, "utf8"), f)) {
      const r = resolveSpecifier(f, spec);
      if (r && !seen.has(r)) stack.push(r);
    }
  }
  const candidates = walkDir(SRC).filter(
    (p) => /\.(ts|tsx)$/.test(p) && !isTest(p) && !inDir(p, DATA) && !inDir(p, TEST_DIR),
  );
  const orphans = candidates
    .filter((c) => !seen.has(c))
    .map(toRel)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return { files: candidates.length, orphans };
}

/**
 * R2 (FRICTION-FIX-1 PR-1): the retired /api/mentor server modules, deleted whole after a
 * require-walk from server/index.cjs and every server, script and ops root found no
 * requirer. They stay deleted, and no live file may name one in a module specifier again.
 */
export const RETIRED_SERVER_MODULES = [
  "server/routes/mentorModeHandler.cjs",
  "server/routes/mentorClassifiers.cjs",
  "server/routes/mentorBsre.cjs",
  "server/routes/mentorTeachHelpers.cjs",
  "server/routes/mentorDiagramHelpers.cjs",
  "server/prompts/mentorPrompts.cjs",
  "server/prompts/promptGrind.cjs",
];

describe("R2 — retired mentor server modules stay deleted and unrequired", () => {
  it("no retired module exists, and no live root names one in a require/import", () => {
    const present = RETIRED_SERVER_MODULES.filter((p) => existsSync(resolve(LT, p)));
    expect(present, `retired server modules are back on disk:\n${present.join("\n")}`).toEqual([]);
    const names = RETIRED_SERVER_MODULES.map((p) => p.split("/").pop() as string);
    const hits: string[] = [];
    for (const f of liveRoots()) {
      for (const spec of moduleSpecifiers(readFileSync(f, "utf8"), f)) {
        const base = spec.split("/").pop() ?? "";
        if (names.includes(base) || names.includes(base + ".cjs")) hits.push(`${toRel(f)} -> ${spec}`);
      }
    }
    expect(hits, `a live file requires a retired mentor module:\n${hits.join("\n")}`).toEqual([]);
  });
});

describe("G1 — no orphaned source under src/", () => {
  it("every src file is reachable from a live root, or is in ALLOWED_ORPHANS with a reason", () => {
    for (const [p, reason] of Object.entries(ALLOWED_ORPHANS)) {
      expect(reason.trim(), `ALLOWED_ORPHANS["${p}"] needs a one-line reason`).not.toBe("");
    }
    const { files, orphans } = findOrphans(liveRoots());
    console.info(`NO_ORPHANS: files=${files} orphans=${orphans.length}`);
    const unexpected = orphans.filter((o) => !(o in ALLOWED_ORPHANS));
    const stale = Object.keys(ALLOWED_ORPHANS).filter((p) => !orphans.includes(p));
    expect(unexpected, `orphaned src files (nothing live imports them):\n${unexpected.join("\n")}`).toEqual([]);
    expect(stale, `ALLOWED_ORPHANS entries that are no longer orphans:\n${stale.join("\n")}`).toEqual([]);
  });
});
