// @vitest-environment node
/**
 * SOLUTION-DIAGRAMS-1 GUARD — every reference-diagram FILE bound to a model solution (registry/assetSolutionFigures.ts):
 *   1. its row exists (Class 10 or any Class 12 bank) and, when `step` is set, that step is a marked "Diagram:" step;
 *   2. the file is under /figures/solutions/, .svg / .png / .webp, at most 80 KB, and really is that format; an SVG has
 *      width, height and viewBox, a <title>, and no script, event handler or external reference;
 *   3. alt text, caption and verifiedBy are written; a source figure names its source;
 *   4. an AUTHORED figure has a generator entry (kit/authoredFigures.ts) that regenerates the committed file BYTE-FOR-BYTE,
 *      and passes its kit's check against the row — for "lpp": every constraint is quoted from the question text, the
 *      corner points computed from those constraints are exactly the corner points the row's Diagram step names, and every
 *      "through (p, q)" point the step gives lies on its line.
 * Regenerate the authored files: LT_WRITE_SOLUTION_FIGURES=1 npx vitest run src/diagrams/registry/solutionFigureAssets.guard.test.ts
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_ASSET_FIGURE_BINDINGS, ALL_SOLUTION_FIGURE_BINDINGS } from "./index";
import type { AssetFigureBinding } from "./computedFigureTypes";
import { guardRowsById, isDiagramStep } from "./solutionFigureGuardRows";
import { AUTHORED_BIOLOGY_FIGURES, AUTHORED_FIGURES, AUTHORED_PHYSICS_FIGURES, renderAuthored, type AuthoredFigure } from "../kit/authoredFigures";
import { boundaryLabel, lppCorners, parseConstraint, parsePoints } from "../kit/lpp";
import { drawBiology } from "./biologyFigures";
import { NOT_LABELS as BIO_NOT_LABELS, biologyHelpProblems, biologyRowProblems, type BioRow } from "./biologyLabelCheck";
import { BIOLOGY_COVERED_STEPS, BIOLOGY_HELP_FIGURES, BIOLOGY_SOLUTION_FIGURES } from "./biologySolutionFigures";
import { drawPhysics } from "./physicsFigures";
import { NOT_LABELS, physicsRowProblems, type PhysRow } from "./physicsLabelCheck";
import { PHYSICS_COVERED_STEPS, PHYSICS_SOLUTION_FIGURES } from "./physicsSolutionFigures";

const PUBLIC_DIR = join(process.cwd(), "public");
const MAX_BYTES = 80 * 1024;
const WRITE = process.env.LT_WRITE_SOLUTION_FIGURES === "1";

/** Every reason an asset binding is not acceptable ([] = acceptable). Exported shape is tested on fixtures below. */
function assetProblems(b: AssetFigureBinding, rows: Map<string, { solutionSteps?: string[] }>): string[] {
  const out: string[] = [];
  const row = rows.get(b.questionId);
  if (!row) out.push("row not found in any bank");
  if (b.step !== undefined) {
    const s = row?.solutionSteps?.[b.step - 1];
    if (s === undefined) out.push(`step ${b.step} does not exist`);
    else if (!isDiagramStep(s)) out.push(`step ${b.step} is not a Diagram: step`);
  }
  if (!b.filePath.startsWith("/figures/solutions/")) out.push("not under /figures/solutions/");
  const ext = /\.(svg|png|webp)$/i.exec(b.filePath)?.[1]?.toLowerCase();
  if (!ext) out.push("not .svg / .png / .webp");
  if (!b.alt.trim()) out.push("no alt text");
  if (!b.caption.trim()) out.push("no caption");
  if (!b.verifiedBy.trim()) out.push("no verifiedBy");
  if ((b.source.kind === "ncert" || b.source.kind === "cbse-ms") && !b.source.ref.trim()) out.push("source figure without its reference");
  if (b.source.kind === "authored" && ext !== "svg") out.push("authored figure is not an SVG");
  const abs = join(PUBLIC_DIR, b.filePath);
  if (!existsSync(abs)) {
    out.push("file missing");
    return out;
  }
  if (statSync(abs).size > MAX_BYTES) out.push("over 80 KB");
  const buf = readFileSync(abs);
  if (ext === "png" && buf.subarray(1, 4).toString("latin1") !== "PNG") out.push("not PNG content");
  if (ext === "webp" && (buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WEBP")) out.push("not WebP content");
  if (ext === "svg") {
    const svg = buf.toString("utf8");
    const open = /<svg\b[^>]*>/.exec(svg)?.[0] ?? "";
    if (!open) out.push("not SVG content");
    for (const attr of ["width", "height", "viewBox"]) if (!new RegExp(`\\s${attr}="[^"]+"`).test(open)) out.push(`svg has no ${attr}`);
    if (!/<title>[^<]+<\/title>/.test(svg)) out.push("svg has no <title>");
    if (/<script\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*"(?:https?:|\/\/)/i.test(svg)) out.push("svg has script / handler / external reference");
  }
  return out;
}

describe("solution figure ASSETS — rows, files, provenance", () => {
  const rows = guardRowsById();

  it("the seed set is bound (the pipeline is exercised end to end)", () => {
    expect(ALL_ASSET_FIGURE_BINDINGS.length).toBeGreaterThanOrEqual(3);
  });

  it("no (question, slot, part) is bound twice across computed, crop AND asset entries", () => {
    const keys = ALL_SOLUTION_FIGURE_BINDINGS.map((b) => `${b.questionId}|${b.slot}|${b.part ?? ""}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  for (const b of ALL_ASSET_FIGURE_BINDINGS) {
    it(`${b.questionId}: row + Diagram step, file rules, alt / caption / provenance`, () => {
      expect(assetProblems(b, rows)).toEqual([]);
    });
  }

  const base: AssetFigureBinding = {
    kind: "asset",
    questionId: "C12M-NCERT-12-1-5",
    slot: "solution",
    filePath: "/figures/solutions/none/MISSING.svg",
    alt: "a figure",
    caption: "c",
    source: { kind: "authored", kit: "lpp" },
    step: 1,
    verifiedBy: "test",
  };
  it("the checker REJECTS a missing file, an unknown row, a non-Diagram step, a bad folder / format, an unreferenced source", () => {
    expect(assetProblems(base, rows)).toContain("file missing");
    expect(assetProblems({ ...base, questionId: "NO-SUCH-ROW" }, rows)).toContain("row not found in any bank");
    expect(assetProblems({ ...base, step: 2 }, rows)).toContain("step 2 is not a Diagram: step");
    expect(assetProblems({ ...base, step: 99 }, rows)).toContain("step 99 does not exist");
    expect(assetProblems({ ...base, filePath: "/figures/c12-maths/x.gif" }, rows)).toEqual(
      expect.arrayContaining(["not under /figures/solutions/", "not .svg / .png / .webp"]),
    );
    expect(assetProblems({ ...base, source: { kind: "ncert", ref: " " } }, rows)).toContain("source figure without its reference");
    expect(assetProblems({ ...base, alt: "", caption: "" }, rows)).toEqual(expect.arrayContaining(["no alt text", "no caption"]));
  });
});

// ───────────── authored figures: regenerate + check against the row ─────────────

/** The kit "lpp" check. Returns every disagreement between the figure's spec and the row ([] = the figure is the row's). */
function lppProblems(f: AuthoredFigure, row: { questionText?: string; solutionSteps?: string[] }, step: number | undefined): string[] {
  const out: string[] = [];
  const q = String(row.questionText ?? "");
  const stepText = step ? String(row.solutionSteps?.[step - 1] ?? "") : "";
  for (const c of f.spec.constraints) {
    if (!q.includes(c)) out.push(`constraint not in the question text: ${c}`);
    if (!parseConstraint(c)) out.push(`constraint does not parse: ${c}`);
  }
  // Corner points: the spec's labels are the step's own, and the computed region's vertices are exactly those points.
  for (const c of f.spec.corners) if (!stepText.includes(c)) out.push(`corner not in the Diagram step: ${c}`);
  const named = parsePoints(stepText.slice(stepText.indexOf("corner points"))).map((x) => x.p);
  const computed = lppCorners(f.spec);
  const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
  const same = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9;
  if (named.length === 0) out.push("the Diagram step names no corner points");
  for (const p of computed) if (!named.some((x) => same(x, p))) out.push(`computed corner (${r6(p.x)}, ${r6(p.y)}) is not named by the row`);
  for (const p of named) if (!computed.some((x) => same(x, p))) out.push(`row's corner (${p.x}, ${p.y}) is not a vertex of the computed region`);
  // Every "line (through (p, q) and (r, s))" in the step lies on that line.
  for (const m of stepText.matchAll(/([^,;]*?=\s*[−-]?[\d./]+)\s*\(through ([^)]*\)[^)]*\))\)/g)) {
    const eq = m[1].replace(/^.*?(?:lines?|and)\s+/, "").trim();
    const cons = parseConstraint(eq.replace("=", "≤"));
    if (!cons || cons.length !== 1) continue;
    const [c] = cons;
    for (const pt of parsePoints(m[2])) if (Math.abs(c.a * pt.p.x + c.b * pt.p.y - c.c) > 1e-9) out.push(`(${pt.p.x}, ${pt.p.y}) is not on ${eq}`);
  }
  // Every boundary line the figure draws is one the step names.
  for (const c of f.spec.constraints) {
    const lab = boundaryLabel(c);
    if (/^[xy]\s*=\s*0$/.test(lab) || /^x, y/.test(lab)) continue;
    if (!stepText.includes(lab)) out.push(`drawn line not named in the Diagram step: ${lab}`);
  }
  return out;
}

describe("solution figure ASSETS — authored figures are generated and checked against the row", () => {
  const rows = guardRowsById();
  const byPath = new Map([...AUTHORED_FIGURES, ...AUTHORED_PHYSICS_FIGURES, ...AUTHORED_BIOLOGY_FIGURES].map((f) => [f.filePath, f] as const));

  it("every authored binding has its generator entry, and every generator entry is bound", () => {
    const authored = ALL_ASSET_FIGURE_BINDINGS.filter((b) => b.source.kind === "authored");
    for (const b of authored) expect(byPath.get(b.filePath)?.questionId, `${b.filePath}: no generator entry`).toBe(b.questionId);
    for (const f of [...AUTHORED_FIGURES, ...AUTHORED_PHYSICS_FIGURES, ...AUTHORED_BIOLOGY_FIGURES]) expect(authored.some((b) => b.filePath === f.filePath), `${f.filePath}: generated but not bound`).toBe(true);
  });

  for (const f of AUTHORED_FIGURES) {
    const binding = ALL_ASSET_FIGURE_BINDINGS.find((b) => b.filePath === f.filePath);
    it(`${f.questionId}: the ${f.kit} figure is the row's own (computed), and the committed file is byte-identical`, () => {
      const row = rows.get(f.questionId);
      expect(row, `${f.questionId} not found`).toBeDefined();
      expect(lppProblems(f, row!, binding?.step)).toEqual([]);
      const bytes = renderAuthored(f);
      const abs = join(PUBLIC_DIR, f.filePath);
      if (WRITE) {
        mkdirSync(dirname(abs), { recursive: true });
        writeFileSync(abs, bytes);
      }
      expect(existsSync(abs), `${f.filePath} missing - run with LT_WRITE_SOLUTION_FIGURES=1`).toBe(true);
      expect(readFileSync(abs, "utf8")).toBe(bytes);
    });
  }

  it("CONTROL: the lpp check rejects a wrong corner, a constraint the row does not state, and an off-line intercept", () => {
    const f = AUTHORED_FIGURES.find((x) => x.questionId === "C12M-NCERT-12-1-5")!;
    const row = rows.get(f.questionId)!;
    expect(lppProblems(f, row, 1)).toEqual([]);
    const wrongStep = { ...row, solutionSteps: [String(row.solutionSteps![0]).replace("(4, 3) and (0, 5) marked", "(4, 2) and (0, 5) marked")] };
    expect(lppProblems(f, wrongStep, 1).join(" | ")).toMatch(/computed corner \(4, 3\) is not named/);
    const wrongLine = { ...f, spec: { ...f.spec, constraints: ["x + 2y ≤ 12", "3x + y ≤ 15", "x, y ≥ 0"] } };
    expect(lppProblems(wrongLine, row, 1).join(" | ")).toMatch(/constraint not in the question text: x \+ 2y ≤ 12/);
    const offLine = { ...row, solutionSteps: [String(row.solutionSteps![0]).replace("(through (10, 0) and (0, 5))", "(through (10, 0) and (0, 6))")] };
    expect(lppProblems(f, offLine, 1).join(" | ")).toMatch(/\(0, 6\) is not on x \+ 2y = 10/);
  });
});

// ───────────── PHYS-SOLUTION-FIGURES-1: the kit "physics" ─────────────

describe("solution figure ASSETS — Class 12 Physics drawings are generated and checked against their rows", () => {
  const rows = guardRowsById() as Map<string, PhysRow>;
  const labelsOf = (drawing: string) => drawPhysics(drawing, "t", "d").labels;
  const boundTo = (id: string) => PHYSICS_SOLUTION_FIGURES.filter((b) => b.questionId === id);
  const ids = [...new Set(PHYSICS_SOLUTION_FIGURES.map((b) => b.questionId))];

  it("every row: chapter folder, every Diagram: step has its drawing, every letter the steps name is drawn, every number drawn is the row's", () => {
    const bad = ids.flatMap((id) => physicsRowProblems(id, rows.get(id) ?? {}, boundTo(id), PHYSICS_COVERED_STEPS.get(id) ?? [], labelsOf).map((p) => `${id}: ${p}`));
    expect(bad).toEqual([]);
  });

  it("every committed Physics file is byte-identical to the generator's output", () => {
    const stale: string[] = [];
    for (const f of AUTHORED_PHYSICS_FIGURES) {
      const bytes = renderAuthored(f);
      const abs = join(PUBLIC_DIR, f.filePath);
      if (WRITE) {
        mkdirSync(dirname(abs), { recursive: true });
        writeFileSync(abs, bytes);
      }
      if (!existsSync(abs) || readFileSync(abs, "utf8") !== bytes) stale.push(f.filePath);
    }
    expect(stale, "run with LT_WRITE_SOLUTION_FIGURES=1").toEqual([]);
  });

  it("every NOT_LABELS entry has a reason and belongs to a bound row", () => {
    for (const [id, [letters, why]] of Object.entries(NOT_LABELS)) {
      expect(ids, id).toContain(id);
      expect(letters.trim() && why.trim(), id).toBeTruthy();
    }
  });

  it("CONTROL: the check rejects a missing label, a number the row does not give, a wrong angle, an uncovered Diagram step and a wrong chapter", () => {
    const id = "C12P-PYQ-2023-55-3-1-33B";
    const row = rows.get(id)!;
    const run = (r: PhysRow, bound = boundTo(id)) => physicsRowProblems(id, r, bound, PHYSICS_COVERED_STEPS.get(id)!, labelsOf).join(" | ");
    expect(run(row)).toBe("");
    const s1 = String(row.solutionSteps![0]);
    expect(run({ ...row, solutionSteps: [`${s1} and K_7 marked`, ...row.solutionSteps!.slice(1)] })).toMatch(/not drawn: K_7/);
    expect(run({ ...row, solutionSteps: [`${s1}, i = 71°`, ...row.solutionSteps!.slice(1)] })).toMatch(/the angle 71°, which is not drawn/);
    expect(run({ ...row, solutionSteps: [...row.solutionSteps!, "[1 mark] Diagram: graph"] })).toMatch(/is a Diagram: step with no drawing/);
    expect(run({ ...row, topicKey: "c12-phys-atoms" })).toMatch(/not in the row's chapter folder/);
    expect(run(row, [{ ...boundTo(id)[0], drawing: "lens-convex-mirror-12-60-10" }])).toMatch(/draws the number 60, which the row does not give/);
  });
});

// ───────────── BIO-SOLUTION-FIGURES-1: the kit "biology" ─────────────

describe("solution figure ASSETS — Class 12 Biology drawings are generated and checked against their rows", () => {
  const rows = guardRowsById() as Map<string, BioRow>;
  const labelsOf = (drawing: string) => drawBiology(drawing, "t", "d").labels;
  const boundTo = (id: string) => BIOLOGY_SOLUTION_FIGURES.filter((b) => b.questionId === id);
  const ids = [...new Set(BIOLOGY_SOLUTION_FIGURES.map((b) => b.questionId))];

  it("every row: chapter folder, every Diagram: step has its drawing, every word the steps name is drawn, every number drawn is the row's", () => {
    const bad = ids.flatMap((id) => biologyRowProblems(id, rows.get(id) ?? {}, boundTo(id), BIOLOGY_COVERED_STEPS.get(id) ?? [], labelsOf).map((p) => `${id}: ${p}`));
    expect(bad).toEqual([]);
  });

  it("every Biology row with a Diagram: step is bound", () => {
    const missing = [...rows.values()].filter((r) => r.topicKey?.startsWith("c12-bio-") && r.solutionSteps?.some((s) => isDiagramStep(s)) && !ids.includes(r.id!)).map((r) => r.id);
    expect(missing).toEqual([]);
  });

  it("every help figure is display only: a 2+ mark row without a Diagram: step, no step number, solution slot, marked as a help", () => {
    expect(BIOLOGY_HELP_FIGURES.flatMap((b) => biologyHelpProblems(rows.get(b.questionId), b).map((p) => `${b.questionId}: ${p}`))).toEqual([]);
    // No figure outside the help table is marked as a help, so every other caption stays as it was.
    expect(ALL_ASSET_FIGURE_BINDINGS.filter((b) => b.help && !BIOLOGY_HELP_FIGURES.includes(b as never)).map((b) => b.questionId)).toEqual([]);
    // CONTROL: the same check refuses a row that asks for a drawing, a step number, a question slot, no help mark and no caption.
    const b = { ...BIOLOGY_HELP_FIGURES.find((h) => h.filePath.includes("/reproductive-health/"))!, step: 1, slot: "question", help: undefined, caption: "" };
    const p = biologyHelpProblems(rows.get("C12B-EXEMP-01-vsa-13"), b).join(" | ");
    for (const w of [/marked Diagram: step/, /chapter folder/, /names a step/, /solution slot/, /only a help/, /no caption/]) expect(p).toMatch(w);
  });

  it("every committed Biology file is byte-identical to the generator's output", () => {
    const stale: string[] = [];
    for (const f of AUTHORED_BIOLOGY_FIGURES) {
      const bytes = renderAuthored(f);
      const abs = join(PUBLIC_DIR, f.filePath);
      if (WRITE) {
        mkdirSync(dirname(abs), { recursive: true });
        writeFileSync(abs, bytes);
      }
      if (!existsSync(abs) || readFileSync(abs, "utf8") !== bytes) stale.push(f.filePath);
    }
    expect(stale, "run with LT_WRITE_SOLUTION_FIGURES=1").toEqual([]);
  });

  it("every Biology NOT_LABELS entry has a reason and belongs to a bound row", () => {
    for (const [id, [words, why]] of Object.entries(BIO_NOT_LABELS)) {
      expect(ids, id).toContain(id);
      expect(words.trim() && why.trim(), id).toBeTruthy();
    }
  });

  it("CONTROL: the check rejects a missing label, a number the row does not give, an uncovered Diagram step, a wrong chapter and a wrong drawing", () => {
    const id = "C12B-EXEMP-01-vsa-13";
    const row = rows.get(id)!;
    const run = (r: BioRow, bound = boundTo(id)) => biologyRowProblems(id, r, bound, BIOLOGY_COVERED_STEPS.get(id)!, labelsOf).join(" | ");
    expect(run(row)).toBe("");
    const [s1, s2] = row.solutionSteps!.map(String);
    expect(run({ ...row, solutionSteps: [s1, `${s2.replace(/\.$/, "")}, nucellus.`] })).toMatch(/not drawn: nucellu/);
    expect(run({ ...row, solutionSteps: [s1, s2, "[1 mark] Diagram: ovule"] })).toMatch(/step 3 is a Diagram: step with no drawing/);
    expect(run({ ...row, topicKey: "c12-bio-evolution" })).toMatch(/not in the row's chapter folder/);
    expect(run(row, [{ ...boundTo(id)[0], drawing: "embryo-sac-fertilised" }])).toMatch(/not drawn: .*synergid|not drawn: .*polar/);
    expect(run(row, [{ ...boundTo(id)[0], drawing: "embryo-sac-fertilised" }])).toMatch(/draws the number 3, which the row does not give/);
  });
});
