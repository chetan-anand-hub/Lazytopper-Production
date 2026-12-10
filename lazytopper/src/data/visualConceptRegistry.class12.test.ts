import { describe, expect, it } from "vitest";
import {
  CLASS12_MATHS_FIGURE_VISUALS,
  MATHS_FIGURE_VISUALS,
  SCIENCE_FIGURE_VISUALS,
  getFiguresForQuestion,
} from "./visualConceptRegistry";

const class10Only = (id: string) =>
  [...MATHS_FIGURE_VISUALS, ...SCIENCE_FIGURE_VISUALS].filter((f) => f.questionId === id);

describe("getFiguresForQuestion — Class 12 wiring (C12-FIG-WIRE-1)", () => {
  it("serves a known Class 12 row's figure(s)", () => {
    const id = CLASS12_MATHS_FIGURE_VISUALS[0].questionId as string;
    const got = getFiguresForQuestion(id);
    expect(got.length).toBeGreaterThan(0);
    expect(got).toEqual(CLASS12_MATHS_FIGURE_VISUALS.filter((f) => f.questionId === id));
  });

  it("serves every Class 12 figure by its questionId", () => {
    for (const f of CLASS12_MATHS_FIGURE_VISUALS) {
      expect(getFiguresForQuestion(f.questionId)).toContain(f);
    }
  });

  it("leaves Class 10 lookups unchanged", () => {
    const ids = new Set(
      [...MATHS_FIGURE_VISUALS, ...SCIENCE_FIGURE_VISUALS].map((f) => f.questionId as string)
    );
    expect(ids.size).toBeGreaterThan(0);
    for (const id of ids) expect(getFiguresForQuestion(id)).toEqual(class10Only(id));
  });

  it("has no id overlap between Class 12 and Class 10 figure lists", () => {
    const c10q = new Set([...MATHS_FIGURE_VISUALS, ...SCIENCE_FIGURE_VISUALS].map((f) => f.questionId));
    const c10id = new Set([...MATHS_FIGURE_VISUALS, ...SCIENCE_FIGURE_VISUALS].map((f) => f.id));
    for (const f of CLASS12_MATHS_FIGURE_VISUALS) {
      expect(f.questionId).toMatch(/^C12M-/);
      expect(c10q.has(f.questionId)).toBe(false);
      expect(c10id.has(f.id)).toBe(false);
    }
  });
});
