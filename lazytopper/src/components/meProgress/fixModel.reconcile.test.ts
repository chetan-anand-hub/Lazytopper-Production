// ME-PROGRESS-5 - the page reconciles to the sidebar MI card: same weak-area list (count), same totals, one summary line.
import { describe, expect, it } from "vitest";
import { conceptSplit, miSummaryLine, type FixConcept } from "./fixModel";
import type { MiCardSummary } from "../../lib/mi/miCardSummary";

describe("miSummaryLine", () => {
  const card = (over: Partial<MiCardSummary> = {}): MiCardSummary => ({
    scope: "maths", state: "ready", lost: 44, blank: 224, typed: 30, chance: null, withheld: [], splitWithheld: false, conceptGaps: 6,
    rows: [
      { key: "conceptual", label: "Concept gap", marks: 16 },
      { key: "calculation", label: "Calculation", marks: 5.5 },
      { key: "silly", label: "Silly", marks: 3.5 },
      { key: "presentation", label: "Presentation", marks: 5 },
      { key: "wrongTap", label: "Wrong MCQ taps", marks: 13 },
      { key: "unrecorded", label: "No reason recorded", marks: 1 },
    ],
    ...over,
  });
  it("prints the card's own rows: parts add up to the headline, blanks are 'plus'", () => {
    expect(miSummaryLine(card(), "this month")).toBe("44 marks lost this month: 16 concept gap · 9 easy · 18 exam technique · 1 no reason \u2014 plus 224 left blank");
  });
  it("says nothing when the split is withheld or nothing was lost", () => {
    expect(miSummaryLine(card({ splitWithheld: true }), "this month")).toBeNull();
    expect(miSummaryLine(card({ lost: 0 }), "this month")).toBeNull();
    expect(miSummaryLine(null, "this month")).toBeNull();
  });
  it("the rows' open + won back + not-yet-named equals the line's concept-gap figure", () => {
    const mk = (marks: number, wonBack: number, i: number): FixConcept => ({ key: `k${i}`, label: `C${i}`, chapterKey: `k${i}`, chapterLabel: "", slug: null, marks, last: null, wonBack });
    const areas = [mk(2.5, 3, 1), mk(2, 1, 2), mk(1, 2, 3), mk(1, 0.5, 4), mk(1, 0, 5), mk(0.5, 0, 6)];
    const sp = conceptSplit(card(), areas);
    expect(sp).toEqual({ total: 16, open: 8, wonBack: 6.5, unnamed: 1.5 });
    expect(Math.round((sp.open + sp.wonBack + sp.unnamed) * 10) / 10).toBe(sp.total);
    expect(miSummaryLine(card(), "this month", areas)).toContain("16 concept gap (8 still open \u00b7 6.5 won back \u00b7 1.5 in chapters not yet named)");
  });
  it.each([["maths" as const, ["Quadratic Equations", "Arithmetic Progressions"]], ["science" as const, ["Chemical Reactions and Equations", "Life Processes", "Magnetic Effects of Electric Current", "Our Environment"]]])(
    "reconciles for the %s paper too (rows + unnamed == line, line == card total)",
    (scope, names) => {
      const c = card({ scope, lost: 30, rows: [
        { key: "conceptual", label: "Concept gap", marks: 10 },
        { key: "calculation", label: "Calculation", marks: 4 },
        { key: "silly", label: "Silly", marks: 3 },
        { key: "presentation", label: "Presentation", marks: 5 },
        { key: "wrongTap", label: "Wrong MCQ taps", marks: 7 },
        { key: "unrecorded", label: "No reason recorded", marks: 1 },
      ] });
      const areas: FixConcept[] = names.map((n, i) => ({ key: n, label: n, chapterKey: n, chapterLabel: "", slug: null, marks: 1 + i * 0.5, last: null, wonBack: 0.5 }));
      const sp = conceptSplit(c, areas);
      expect(Math.round((sp.open + sp.wonBack + sp.unnamed) * 10) / 10).toBe(sp.total);
      const line = miSummaryLine(c, "this month", areas) as string;
      expect(line).toContain(`${sp.total} concept gap (`);
      expect(line).toMatch(/^30 marks lost this month: 10 concept gap .* · 7 easy · 12 exam technique · 1 no reason/);
    },
  );
});
