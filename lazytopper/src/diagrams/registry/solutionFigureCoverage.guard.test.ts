// @vitest-environment node
/**
 * SOLUTION-DIAGRAMS-1 CI CHECK (Content Standard R4: every "draw" question has a reference diagram in its model solution).
 *
 * Every question on a Test Series paper (every server/data/testSeriesPaper*.json except the retired-version history) whose
 * model solution has a marked "Diagram:" step must EITHER have a solution figure bound (registry: computed, crop or asset)
 * OR be on the explicit, dated allow-list solutionFigureAllowList.json for its product.
 *   - The allow-list holds only the rows that existed unbound on 20 Dec 2026 for Class 10, Class 12 Maths and Class 12
 *     Chemistry, so those products do not block today. It may only SHRINK: an entry that is now bound, no longer on a paper,
 *     or no longer has a Diagram step fails here and must be removed.
 *   - Class 12 PHYSICS (and any product not named in the list) has NO allow-list: a Physics row with a Diagram step must
 *     ship with its figure. A Physics paper row that cannot be found in any bank fails too (nothing is skipped silently).
 * Re-baseline (owner-approved only; the diff shows every id added): LT_WRITE_SOLUTION_FIGURE_ALLOWLIST=1 npx vitest run <this file>
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { getSolutionFigures } from "./index";
import { guardRowsById, isDiagramStep } from "./solutionFigureGuardRows";
import allowList from "./solutionFigureAllowList.json";

const SERVER_DATA = resolve(__dirname, "../../../server/data");
const ALLOW_FILE = resolve(__dirname, "solutionFigureAllowList.json");
const WRITE = process.env.LT_WRITE_SOLUTION_FIGURE_ALLOWLIST === "1";

/** Products that MAY carry an allow-list (the baseline of 20 Dec 2026). Physics is deliberately absent. */
export const ALLOW_LISTABLE_PRODUCTS = ["class10", "c12-maths", "c12-chemistry"] as const;

interface AllowList {
  asOf: string;
  lane: string;
  note: string;
  products: Record<string, string[]>;
}
const ALLOW = allowList as AllowList;

/** The Test Series product a paper belongs to. */
function productOf(file: string, subject: unknown): string {
  if (file === "testSeriesPapers.json" || file === "testSeriesPaperVersions.json") return "class10";
  return `c12-${String(subject ?? "unknown").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

interface PaperRow {
  product: string;
  id: string;
  paper: string;
}

function seriesRows(): PaperRow[] {
  const files = readdirSync(SERVER_DATA).filter((f) => /^testSeriesPaper.*\.json$/.test(f) && !/History/.test(f));
  const out: PaperRow[] = [];
  for (const f of files) {
    const papers = JSON.parse(readFileSync(join(SERVER_DATA, f), "utf8")) as Array<{ key: string; subject?: string; questionIds?: string[] }>;
    for (const p of papers) for (const id of p.questionIds ?? []) out.push({ product: productOf(f, p.subject), id, paper: p.key });
  }
  return out;
}

describe("Test Series model solutions — every Diagram step has its reference diagram (or is allow-listed)", () => {
  const rows = guardRowsById();
  const paperRows = seriesRows();
  // product -> ids with a Diagram step (and whether bound)
  const need = new Map<string, Map<string, boolean>>();
  const unresolved = new Map<string, Set<string>>();
  for (const r of paperRows) {
    const row = rows.get(r.id);
    if (!row) {
      if (!unresolved.has(r.product)) unresolved.set(r.product, new Set());
      unresolved.get(r.product)!.add(r.id);
      continue;
    }
    if (!(row.solutionSteps ?? []).some(isDiagramStep)) continue;
    if (!need.has(r.product)) need.set(r.product, new Map());
    need.get(r.product)!.set(r.id, getSolutionFigures(r.id).length > 0);
  }

  it("reads the committed papers (the check is not vacuous)", () => {
    expect(paperRows.length).toBeGreaterThan(400);
    expect(need.get("class10")?.size ?? 0).toBeGreaterThan(0);
    expect(need.get("c12-maths")?.size ?? 0).toBeGreaterThan(0);
  });

  it("the allow-list is dated and names only the baseline products (never Physics)", () => {
    expect(ALLOW.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const p of Object.keys(ALLOW.products)) expect(ALLOW_LISTABLE_PRODUCTS as readonly string[], `product "${p}" may not be allow-listed`).toContain(p);
  });

  if (WRITE) {
    it("WRITE: re-baselines the allow-list from the unbound rows of the allow-listable products", () => {
      const products: Record<string, string[]> = {};
      for (const p of ALLOW_LISTABLE_PRODUCTS) {
        products[p] = [...(need.get(p) ?? new Map<string, boolean>()).entries()].filter(([, bound]) => !bound).map(([id]) => id).sort();
      }
      writeFileSync(ALLOW_FILE, `${JSON.stringify({ ...ALLOW, products }, null, 2)}\n`);
    });
  }

  it("every Diagram-step row on a paper has a solution figure or is allow-listed for its product", () => {
    const missing: string[] = [];
    for (const [product, ids] of need) {
      const allowed = new Set(ALLOW.products[product] ?? []);
      for (const [id, bound] of ids) if (!bound && !allowed.has(id)) missing.push(`${product}: ${id}`);
    }
    expect(missing, "bind a solution figure (src/diagrams/registry) — see src/diagrams/kit/README.md").toEqual([]);
  });

  it("the allow-list only shrinks: every entry is on a paper, still has a Diagram step and is still unbound", () => {
    const stale: string[] = [];
    for (const [product, ids] of Object.entries(ALLOW.products)) {
      const live = need.get(product) ?? new Map<string, boolean>();
      for (const id of ids) {
        if (!live.has(id)) stale.push(`${product}: ${id} (not a Diagram-step row on any paper)`);
        else if (live.get(id)) stale.push(`${product}: ${id} (now bound — remove it)`);
      }
      expect(new Set(ids).size, `${product}: duplicate entries`).toBe(ids.length);
      // Frozen ceiling: the list may only shrink. Lower a number when figures land; never raise it.
      const CEILING: Record<string, number> = { class10: 16, "c12-maths": 84, "c12-chemistry": 2 };
      expect(CEILING[product], `${product}: no frozen ceiling — new products may not be allow-listed`).toBeDefined();
      expect(ids.length, `${product}: allow-list grew past its frozen ceiling`).toBeLessThanOrEqual(CEILING[product]);
    }
    expect(stale).toEqual([]);
  });

  it("no Physics (or other non-baseline) paper row is unresolved — its Diagram steps could not be checked", () => {
    const bad = [...unresolved.entries()].filter(([p]) => !(ALLOW_LISTABLE_PRODUCTS as readonly string[]).includes(p)).flatMap(([p, ids]) => [...ids].map((id) => `${p}: ${id}`));
    expect(bad).toEqual([]);
  });

  it("reports coverage per product", () => {
    const lines = [...need.entries()].sort().map(([p, ids]) => {
      const bound = [...ids.values()].filter(Boolean).length;
      return `${p}: ${ids.size} Diagram-step rows · ${bound} with a figure · ${(ALLOW.products[p] ?? []).length} allow-listed`;
    });
    // A dated reading for the CI log (never asserted as a number — the lists move as figures land).
    console.info(`[SOLUTION-DIAGRAMS-1] allow-list as of ${ALLOW.asOf}\n  ${lines.join("\n  ")}`);
    expect(lines.length).toBeGreaterThan(0);
  });
});
