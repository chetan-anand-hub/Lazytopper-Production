// ME-PROGRESS-5 - the page reconciles to the sidebar MI card: same weak-area list (count), same totals, one summary line.
import { describe, expect, it } from "vitest";
import { miSummaryLine } from "./fixModel";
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
});

