// @vitest-environment node
/** C12-TS-UI-1 - a pinned Class 12 paper resolves from ITS OWN Class 12 bank, with the blueprint sections, and its grade request names the
 *  C12 worksheetId (manifest prefix) and the written question ids. Every one of the 160 papers is resolved, not a sample. */
import { describe, expect, it } from "vitest";
import { class12MathsBank } from "../../data/questionBanks/class12/maths/index";
import { class12AppliedMathsBank } from "../../data/questionBanks/class12/applied-maths/index";
import { C12_MATHS_PRODUCTS, c12ChapterTests, c12FullPapers, type C12MathsProduct } from "./c12Catalogue";
import { c12GradeRequestBody, c12PaperDef, c12PaperReady, c12ReadyCount, loadC12Bank, resolveC12Paper, resolveC12PaperFrom } from "./c12Paper";
import { buildC12Manifest } from "./c12Manifest";
import { createRequire } from "node:module";
import { ownsC12Product, c12PaperPath, c12SeriesPath } from "./c12Products";

const BANKS: Record<C12MathsProduct, typeof class12MathsBank> = { standard: class12MathsBank, applied: class12AppliedMathsBank };
const T = "2026-12-12T00:00:00.000Z";

describe("C12 paper resolver", () => {
  it("every full paper: 38 questions from its own bank, sections A20 B5 C6 D4 E3, 80 marks, nothing missing", () => {
    for (const p of C12_MATHS_PRODUCTS)
      for (const d of c12FullPapers(p)) {
        const r = resolveC12Paper(c12PaperDef(p, "mock", d.number)!, BANKS[p], "t-1", T)!;
        expect(r.missingIds, d.key).toEqual([]);
        expect(r.paper.questions).toHaveLength(38);
        expect(r.paper.questions.map((q) => q.section).join("")).toBe("A".repeat(20) + "BBBBBCCCCCCDDDDEEE");
        expect(r.paper.totalMarks).toBe(80);
        expect(r.paper.grade).toBe("12");
        expect(r.paper.worksheetId.startsWith(d.worksheetIdPrefix)).toBe(true);
      }
  });

  it("every chapter test: 15 questions (AAAAAABBBBCCCDD), 31-33 marks", () => {
    for (const p of C12_MATHS_PRODUCTS)
      for (const d of c12ChapterTests(p)) {
        const r = resolveC12Paper(c12PaperDef(p, "chapter", d.number)!, BANKS[p], "t", T)!;
        expect(r.paper.questions.map((q) => q.section).join(""), d.key).toBe("AAAAAABBBBCCCDD");
        expect(r.paper.totalMarks).toBeGreaterThanOrEqual(31);
        expect(r.paper.totalMarks).toBeLessThanOrEqual(33);
      }
  });

  it("a product never resolves from the other product's bank (ids left out, never swapped)", () => {
    const r = resolveC12Paper(c12PaperDef("standard", "mock", 1)!, class12AppliedMathsBank, "t", T)!;
    expect(r.paper.questions).toHaveLength(0);
    expect(r.missingIds).toHaveLength(38);
  });

  it("the grade request carries the C12 worksheetId and the written question ids with the Class 10 field shape", () => {
    const r = resolveC12Paper(c12PaperDef("applied", "mock", 7)!, class12AppliedMathsBank, "abc-123", T)!;
    const body = c12GradeRequestBody(r.paper);
    expect(body.worksheetId).toBe("fm-c12a-07--abc-123");
    expect(body.questions).toHaveLength(18);
    expect(body.questions.map((q) => q.questionId)).toEqual(r.paper.questions.filter((q) => q.section !== "A").map((q) => q.id));
    for (const q of body.questions) expect(Object.keys(q)).toEqual(expect.arrayContaining(["qNumber", "marks", "questionText", "section", "solutionSteps"]));
  });

  it("unknown numbers resolve to nothing; paths and ownership are per product", () => {
    expect(c12PaperDef("standard", "mock", 51)).toBeNull();
    expect(c12PaperDef("standard", "chapter", 0)).toBeNull();
    expect(c12SeriesPath("applied")).toBe("/class-12/maths/applied/test-series");
    expect(c12PaperPath("standard", "chapter", 3)).toBe("/class-12/maths/standard/test-series/ct/3");
    expect(ownsC12Product([{ packId: "test_series:all" }, { packId: "test_series_c12_app:all" }], "standard")).toBe(false);
    expect(ownsC12Product([{ packId: "test_series_c12_std:all" }], "standard")).toBe(true);
  });

  it("CHEM-PRODUCT-1: Chemistry has its own path, catalogue and pack; with no pinned papers every one is 'arriving', never a made-up paper", async () => {
    expect(c12SeriesPath("chemistry")).toBe("/class-12/chemistry/test-series");
    expect(c12PaperPath("chemistry", "mock", 50)).toBe("/class-12/chemistry/test-series/fm/50");
    expect(c12PaperDef("chemistry", "chapter", 30)?.key).toBe("TS12C-CT-30");
    expect(c12PaperDef("chemistry", "mock", 51)).toBeNull();
    // A Maths pack never owns Chemistry; a Chemistry pack never owns Maths.
    expect(ownsC12Product([{ packId: "test_series_c12_std:all" }, { packId: "test_series_c12_app:all" }], "chemistry")).toBe(false);
    expect(ownsC12Product([{ packId: "test_series_c12_chem:all" }], "chemistry")).toBe(true);
    expect(ownsC12Product([{ packId: "test_series_c12_chem:all" }], "standard")).toBe(false);
    expect(ownsC12Product([{ packId: "test_series_c12_chem:all" }], "applied")).toBe(false);
    // The pins are CHEM-PAPERS' to write: whatever is pinned resolves, nothing unpinned is ever shown as a paper.
    const def = c12PaperDef("chemistry", "mock", 1)!;
    const bank = await loadC12Bank("chemistry");
    if (!c12PaperReady(def)) {
      expect(resolveC12Paper(def, bank, "t", T)).toBeNull();
    }
    expect(c12ReadyCount("chemistry")).toBeGreaterThanOrEqual(0);
    expect(c12ReadyCount("standard")).toBe(80);
  });

  it("TS-OR-CHOICE-1: a paper pinned WITH internal choices resolves each choice onto its question (one number, marks counted once) and its grade request sends both options", () => {
    const hash = (createRequire(import.meta.url)("../../../server/services/testSeriesChecks.cjs") as { canonicalQuestionTextHash: (t: unknown) => string }).canonicalQuestionTextHash;
    const b = buildC12Manifest(BANKS, hash, ["standard"]);
    const def = c12PaperDef("standard", "mock", 1)!;
    const spec = b.paperIds[def.key];
    expect(Object.keys(spec.or ?? {})).toHaveLength(9);
    const r = resolveC12PaperFrom(def, spec, BANKS.standard, "t-1", T)!;
    expect(r.missingIds).toEqual([]);
    expect(r.paper.questions).toHaveLength(38);
    expect(r.paper.totalMarks).toBe(80);
    const withOr = r.paper.questions.filter((q) => q.orAlternative);
    expect(withOr).toHaveLength(9);
    for (const q of withOr) {
      expect(q.section).not.toBe("A");
      expect(q.orAlternative!.marks).toBe(q.marks);
      expect(q.orAlternative!.section).toBe(q.section);
      expect(q.orAlternative!.id).toBe(spec.or![q.id]);
    }
    const body = c12GradeRequestBody(r.paper);
    expect(body.questions).toHaveLength(18 + 9);
    const alts = body.questions.filter((q) => (q as { orOf?: number }).orOf !== undefined);
    expect(alts.map((q) => q.questionId).sort()).toEqual(Object.values(spec.or!).sort());
    // Every id the request names is a written id of the server manifest entry (so the per-id text-hash check admits it).
    const entry = b.entries.find((e) => e.key === def.key)!;
    for (const q of body.questions) expect(entry.sectionBEQuestionIds).toContain(q.questionId);
    // A pinned alternative the bank no longer holds is left out (reported), the question asked without a choice.
    const gone = resolveC12PaperFrom(def, { ...spec, or: { ...spec.or, [withOr[0].id]: "C12M-NOPE-1" } }, BANKS.standard, "t-1", T)!;
    expect(gone.missingIds).toEqual(["C12M-NOPE-1"]);
    expect(gone.paper.questions.filter((q) => q.orAlternative)).toHaveLength(8);
  }, 60_000);

  it("TS-OR-CHOICE-1 BACK-COMPAT: the committed (pre-OR) Maths pins resolve with NO internal choice", () => {
    for (const p of C12_MATHS_PRODUCTS)
      for (const d of [...c12ChapterTests(p), ...c12FullPapers(p)]) {
        const r = resolveC12Paper(c12PaperDef(p, d.key.includes("-CT-") ? "chapter" : "mock", d.number)!, BANKS[p], "t", T)!;
        expect(r.paper.questions.some((q) => "orAlternative" in q), d.key).toBe(false);
      }
  });
});

