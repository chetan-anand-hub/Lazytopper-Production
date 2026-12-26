// @vitest-environment node
// BIO-INFRA-1: the rows -> TS pipeline with the Biology profile (scripts/c12bio/rowsToTs.mjs; the code is the Physics generator, whose
// own pipeline.test.ts proves the shared steps). Fixture: scripts/c12bio/fixtures/booklet_rows.json. No figures rendered (no PyMuPDF in CI).
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { BIOLOGY_PROFILE, ASCII_NOTATION as G_ASCII, DRAW_ASK as G_DRAW, FIGURE_REF as G_FIG, LABELS_STEP as G_LABELS, oppositeStems, runBiology } from "../../../../../scripts/c12bio/rowsToTs.mjs";
import { DIAGRAM_STEP as G_DIAGRAM, INTERNAL_CHOICE as G_CHOICE } from "../../../../../scripts/c12phys/rowsToTs.mjs";
import type { C12BRow } from "./chapters";
import { ASCII_NOTATION, checkC12BRows, DIAGRAM_STEP, DRAW_ASK, FIGURE_REF, INTERNAL_CHOICE, LABELS_STEP } from "./guards";

const FIX = resolve(__dirname, "../../../../../scripts/c12bio/fixtures/booklet_rows.json");
const tmp = mkdtempSync(join(tmpdir(), "c12bio-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const args = (rows: string, out: string) => [rows, "--out", join(tmp, out), "--public", join(tmp, `${out}-public`), "--boxes", join(tmp, "none.json"), "--no-figures"];

describe("BIO-INFRA-1 generator (Biology profile)", () => {
  const p = runBiology(args(FIX, "bank"));
  it("the guard's patterns ARE the generator's (one rule, two places)", () => {
    for (const [a, b] of [[FIGURE_REF, G_FIG], [DRAW_ASK, G_DRAW], [LABELS_STEP, G_LABELS], [ASCII_NOTATION, G_ASCII], [DIAGRAM_STEP, G_DIAGRAM], [INTERNAL_CHOICE, G_CHOICE]] as const) {
      expect(a.source).toBe(b.source);
      expect(a.flags).toBe(b.flags);
    }
  });
  it("stems that differ by an opposite word are two questions; a typeset sequence below the stem is not a figure", () => {
    const q = (questionText: string) => ({ questionText });
    expect(oppositeStems(q("growth with limited resources"), q("growth with unlimited resources"))).toBe(true);
    expect(oppositeStems(q("growth with limited resources"), q("growth when resources are limited"))).toBe(false);
    expect(FIGURE_REF.test("a DNA molecule that is shown below and answer the questions.\n5′ – GAATTC – 3′")).toBe(false);
    expect(FIGURE_REF.test("Study the diagram shown below and answer the questions.")).toBe(true);
  });
  it("writes Biology rows, types and paths: key resolved, sections from content, provenance, exclusion, R3 / R5 pins", async () => {
    expect(p.rowCount).toBe(4);
    expect(p.excluded).toBe(1);
    const rows = ((await import(join(tmp, "bank/index.ts"))) as { class12BiologyBank: C12BRow[] }).class12BiologyBank;
    expect(checkC12BRows(rows)).toEqual([]);
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    expect(by["C12B-APQ-2023-24-S1-01"]).toMatchObject({ subject: "Biology", topicKey: "c12-bio-principles-of-inheritance-and-variation", answer: "Iᴬi and Iᴮi", authoredStepIdx: [0], sourcePaper: "CBSE Additional Practice Questions 2023-24 · Set 1 · Q1" });
    expect(by["C12B-CFPQ1-02"]).toMatchObject({ section: "D", marks: 5, format: "Long", sourcePaper: "CBSE Competency Focused Practice Questions Vol 1 (2023) · Q2" });
    expect(by["C12B-CFPQ1-02"].pinEligible).toBeUndefined();
    expect(by["C12B-CFPQ1-03"]).toMatchObject({ pinEligible: false, pinNote: "diagram-step-missing" });
    expect(by["C12B-CFPQ1-04"]).toMatchObject({ requiresDiagram: true, pinEligible: false, pinNote: "figure-missing" });
    expect(readFileSync(join(tmp, "bank/human-reproduction.cbq.ts"), "utf8").startsWith(BIOLOGY_PROFILE.marker)).toBe(true);
    expect(readFileSync(join(tmp, "bank/EXCLUDED_ROWS.md"), "utf8")).toMatch(/C12B-CFPQ1-05 .*Ozone depletion/);
  });
  it("refuses to change a row the bank holds, and rejects Biology errors", () => {
    const rows = JSON.parse(readFileSync(FIX, "utf8")) as Record<string, unknown>[];
    const file = join(tmp, "changed_rows.json");
    const with0 = (o: Record<string, unknown>) => writeFileSync(file, JSON.stringify([{ ...rows[0], ...o }, ...rows.slice(1)]));
    with0({ difficulty: "Hard" });
    expect(() => runBiology(args(file, "bank"))).toThrow(/C12B-APQ-2023-24-S1-01 .*changed/);
    with0({ questionText: "Genotypes I^A i" });
    expect(() => runBiology(args(file, "x1"))).toThrow(/ASCII notation/);
    with0({ source: "authored" });
    expect(() => runBiology(args(file, "x2"))).toThrow(/an authored row's id is C12B-LT-/);
    with0({ subtopic: "Ecological succession" });
    expect(() => runBiology(args(file, "x3"))).toThrow(/not an IN sub-topic[\s\S]*class12BiologyBanned/);
  });
});
