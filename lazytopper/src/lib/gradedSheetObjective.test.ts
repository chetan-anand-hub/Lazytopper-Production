// GRADED-SHEET-V2 (owner ruling 8 Dec 2026, rule 2) — an objective question's options on the graded sheet, marked
// "your choice" / "correct answer". Display only; the pick is never guessed and never argues with the mark.
import { describe, expect, it } from "vitest";
import { pickFromWorking, quotedOptionLetter, sheetObjective, stripOptionLabel } from "./gradedSheetObjective";

const OPTS = ["sin θ", "cos θ", "tan θ", "cot θ"];

describe("quotedOptionLetter — strict: only a quoted option letter, never prose", () => {
  it.each([
    ["a", "a"],
    ["(b)", "b"],
    ["c)", "c"],
    ["D", "d"],
    ["(b) cos θ", "b"],
    ["Selected option (c)", "c"],
    ["Option b", "b"],
    ["Answer: (d)", "d"],
    ["chose option a", "a"],
  ])("%s → %s", (text, letter) => expect(quotedOptionLetter(text)).toBe(letter));

  it.each(["a student wrote the formula", "b^2 - 4ac = 0", "x = 2", "", "Because cos θ = 6/10", "(z)"])("%s → null", (text) => {
    expect(quotedOptionLetter(text)).toBeNull();
  });
});

describe("pickFromWorking", () => {
  it("one quoted letter across the working → its index", () => {
    expect(pickFromWorking([{ studentWork: "cos = adj/hyp" }, { studentWork: "(b)" }], 4)).toBe(1);
  });
  it("two different letters → none (never guess)", () => {
    expect(pickFromWorking([{ studentWork: "(a)" }, { studentWork: "(b)" }], 4)).toBe(-1);
  });
  it("a crossed-out pick is not the answer", () => {
    expect(pickFromWorking([{ studentWork: "(a)", status: "withdrawn" }, { studentWork: "c" }], 4)).toBe(2);
  });
  it("a letter past the option list → none", () => {
    expect(pickFromWorking([{ studentWork: "(e)" }], 4)).toBe(-1);
  });
});

describe("stripOptionLabel", () => {
  it("drops the option's OWN leading label only", () => {
    expect(stripOptionLabel("(b) cos θ", 1)).toBe("cos θ");
    expect(stripOptionLabel("b) cos θ", 1)).toBe("cos θ");
    expect(stripOptionLabel("(a) cos θ", 1)).toBe("(a) cos θ");
    expect(stripOptionLabel("cos θ", 1)).toBe("cos θ");
  });
});

describe("sheetObjective", () => {
  const marks = (o: ReturnType<typeof sheetObjective>) => o!.options.map((x) => `${x.letter}${x.correct ? "✓" : ""}${x.chosen ? "←" : ""}`);

  it("stored pick (option text) + key: both marked", () => {
    const o = sheetObjective({ options: OPTS, answerKey: "cos θ", pickedOption: "tan θ", scored: false });
    expect(marks(o)).toEqual(["a", "b✓", "c←", "d"]);
    expect(o!.pickSource).toBe("picked");
  });

  it("right pick: one option carries both markers", () => {
    expect(marks(sheetObjective({ options: OPTS, answerKey: "cos θ", pickedOption: "cos θ", scored: true }))).toEqual(["a", "b✓←", "c", "d"]);
  });

  it("no stored pick → the grader's quote of the working", () => {
    const o = sheetObjective({ options: OPTS, answerKey: "cos θ", steps: [{ studentWork: "Option (d)" }], scored: false });
    expect(marks(o)).toEqual(["a", "b✓", "c", "d←"]);
    expect(o!.pickSource).toBe("working");
  });

  it("★ no pick at all → only 'correct answer' (never guessed)", () => {
    const o = sheetObjective({ options: OPTS, answerKey: "cos θ", steps: [], scored: false });
    expect(marks(o)).toEqual(["a", "b✓", "c", "d"]);
    expect(o!.pickSource).toBeNull();
  });

  it("★ a pick that contradicts the mark is not drawn (the mark stands)", () => {
    expect(marks(sheetObjective({ options: OPTS, answerKey: "cos θ", pickedOption: "cos θ", scored: false }))).toEqual(["a", "b✓", "c", "d"]);
    expect(marks(sheetObjective({ options: OPTS, answerKey: "cos θ", steps: [{ studentWork: "(a)" }], scored: true }))).toEqual(["a", "b✓", "c", "d"]);
  });

  it("a stored pick that matches no option does not fall back to the working (it is the student's record)", () => {
    const o = sheetObjective({ options: OPTS, answerKey: "cos θ", pickedOption: "something else", steps: [{ studentWork: "(a)" }], scored: false });
    expect(marks(o)).toEqual(["a", "b✓", "c", "d"]);
  });

  it("no key → no 'correct answer' marker; the pick still shows", () => {
    const o = sheetObjective({ options: OPTS, answerKey: "", pickedOption: "(c)", scored: false });
    expect(marks(o)).toEqual(["a", "b", "c←", "d"]);
    expect(o!.keyKnown).toBe(false);
  });

  it("no option list → null (a written question, or an Answer Checker question)", () => {
    expect(sheetObjective({ options: undefined, answerKey: "x", scored: true })).toBeNull();
    expect(sheetObjective({ options: ["only one"], answerKey: "x", scored: true })).toBeNull();
  });
});
