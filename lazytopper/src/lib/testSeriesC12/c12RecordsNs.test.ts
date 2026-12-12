import { describe, expect, it } from "vitest";
import { recordsNamespaceOf } from "./c12RecordsNs";
import { c12ScorecardContent, isC12WorksheetId } from "./c12PaperView";

describe("C12-TS-RUNNER-1 c12RecordsNs", () => {
  it("routes by code / worksheetId prefix only", () => {
    expect(recordsNamespaceOf("FM-C12S-01-S1")).toBe("c12");
    expect(recordsNamespaceOf("fm:CT-C12A-07-S2")).toBe("c12");
    expect(recordsNamespaceOf("FM-M-01-S1")).toBe("c10");
    expect(isC12WorksheetId("fm-c12s-01--x")).toBe(true);
    expect(isC12WorksheetId("fm-abc")).toBe(false);
  });

  it("keeps the Class 10 scorecard and changes only Class 12 content", () => {
    const v = {
      surface: "full-mock",
      subtitle: "FM-C12S-01-S1 · fully graded · saved to your progress",
      actions: [{ tag: "Sheet" }, { tag: "Practise" }, { tag: "Graded" }, { tag: "Key" }, { tag: "Study" }],
      score: { awarded: 1 },
    };
    const out = c12ScorecardContent(v);
    expect(out.subtitle).toBe("FM-C12S-01-S1 · fully graded · saved to your Class 12 results");
    expect(out.actions.map((a) => a.tag)).toEqual(["Sheet", "Graded", "Key"]);
    expect(out.score).toBe(v.score);
    expect(v.actions).toHaveLength(5); // input untouched
    expect(c12ScorecardContent(v, "/class-12/maths/standard/test-series")).toMatchObject({ guideTarget: { to: "/class-12/maths/standard/test-series" } });
    expect("guideTarget" in out).toBe(false);
    expect(c12ScorecardContent({ message: "Section A marked: 15/20. Your written answers (Sections B–E) are checked with the Test Series or the Board Pass." }).message).toBe(
      "Section A marked: 15/20. Your written answers (Sections B–E) are checked with the Class 12 Test Series (the Board Pass does not include Class 12).",
    );
  });
});
