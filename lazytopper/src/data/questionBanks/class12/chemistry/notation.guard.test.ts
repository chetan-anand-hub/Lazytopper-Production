// @vitest-environment node
// Class 12 Chemistry (043) notation guard (CHEM-INFRA-1). Student-visible fields (questionText, options, answer, solutionSteps,
// finalAnswer, subtopic) use Unicode as Class 10 Science does: H₂SO₄, Cu²⁺, 10⁻³ mol L⁻¹, →, ⇌, Δ. Never a raw ^ or _, an ASCII
// arrow, an ASCII-digit formula, an ASCII charge or "× 10-3". Rules live in ./guards.ts; the self-tests prove each one bites.
import { describe, expect, it } from "vitest";
import { N_ARROW, N_CHARGE, N_GLYPH, N_POW, N_RAW, N_SUB, notationErrors, rowNotationErrors } from "./guards";
import { class12ChemistryBank } from "./index";

describe("Class 12 Chemistry notation", () => {
  it("every student-visible field of every row is clean (empty-tolerant)", () => {
    const errs = class12ChemistryBank.flatMap(rowNotationErrors);
    expect(errs.slice(0, 40), `${errs.length} notation problem(s)`).toEqual([]);
  });
  it("self-test: proper notation passes", () => {
    for (const ok of [
      "H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O",
      "N₂(g) + 3H₂(g) ⇌ 2NH₃(g); ΔH = −92 kJ mol⁻¹",
      "[Fe(CN)₆]³⁻ and Cu²⁺(aq)",
      "k = 2.3 × 10⁻³ s⁻¹",
      "SN1 and SN2 mechanisms; E°cell = 1.10 V",
      "2,4,6-tribromophenol; Section C, Q2; pH = 7",
      "Fe, Co and Ni",
    ])
      expect(notationErrors(ok), ok).toEqual([]);
  });
  it("self-test: each improvised form is rejected", () => {
    expect(notationErrors("10^-3 mol")).toContain(N_RAW);
    expect(notationErrors("K_b of water")).toContain(N_RAW);
    expect(notationErrors("A -> B")).toContain(N_ARROW);
    expect(notationErrors("N2 + 3H2 <=> 2NH3")).toContain(N_ARROW);
    expect(notationErrors("H2SO4 is a strong acid")).toContain(N_SUB);
    expect(notationErrors("CO2 is released")).toContain(N_SUB);
    expect(notationErrors("Cu2+ ions")).toContain(N_CHARGE);
    expect(notationErrors("the Cl- ion")).toContain(N_CHARGE);
    expect(notationErrors("k = 2.3 × 10-3 s⁻¹")).toContain(N_POW);
    expect(notationErrors("costs $5")).toContain(N_GLYPH);
    expect(rowNotationErrors({ id: "X", questionText: "H2O", options: ["a -> b"], solutionSteps: ["[1 mark] ok"] } as never)).toHaveLength(2);
  });
});
