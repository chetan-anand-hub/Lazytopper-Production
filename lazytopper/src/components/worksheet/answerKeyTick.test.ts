// ANSWER-KEY-TICK-1: the answer-key PDF ticked option (a) for every answer that starts with the word "A" / "a"
// ("A is false, R is true.", "a symmetric matrix"). About 100 stored rows were ticked on the wrong option, 458 on none.
import { describe, expect, it } from "vitest";
import { stripOptionLabels } from "./worksheetPrintText";
import { correctOptionIndex } from "./WorksheetPrintDoc";

const AR = [
  "Both A and R are true, and R is the correct explanation of A.",
  "Both A and R are true, but R is not the correct explanation of A.",
  "A is true, R is false.",
  "A is false, R is true.",
];

describe("correctOptionIndex", () => {
  it.each([
    ["A is false, R is true.", AR, 3],
    ["A is true, R is false.", AR, 2],
    ["a symmetric matrix", ["a skew symmetric matrix", "a symmetric matrix", "a null matrix", "an identity matrix"], 1],
    ["b > 0 and c > 0", ["b > 0 and c > 0", "b < 0 and c > 0", "b > 0 and c < 0", "b < 0 and c < 0"], 0],
    ["A concave lens.", ["A glass prism.", "A concave lens.", "A convex lens", "A slab."], 1],
    ["330.", ["330", "320", "340", "350"], 0],
    ["a = 3, b = 1 — option (c).", ["3 and 5", "5 and 3", "3 and 1", "−1 and −3"], 2],
  ])("%s", (answer, options, want) => expect(correctOptionIndex(answer, options)).toBe(want));

  it.each([
    ["(d)", 3], ["d", 3], ["d)", 3], ["(d) something else", 3], ["B. two", 1], ["b: two", 1], ["c three", 2], ["Option B", 1],
  ])("a labelled letter still names its option: %s", (answer, want) => expect(correctOptionIndex(answer, ["one", "two", "three", "four"])).toBe(want));

  it("a list of statements is matched as text, not read as its first letter", () => {
    const options = stripOptionLabels(["(A) and (B)", "(B), (C) and (D)", "Only (B)", "(A), (C) and (D)"]);
    expect(correctOptionIndex("Only (B)", options)).toBe(2);
    expect(correctOptionIndex("(B), (C) and (D)", options)).not.toBe(3);
  });

  it("no option matched: nothing is ticked", () => {
    expect(correctOptionIndex("A certain event always occurs", ["0", "0.5", "1", ">1"])).toBe(-1);
    expect(correctOptionIndex("", ["one", "two"])).toBe(-1);
  });
});
