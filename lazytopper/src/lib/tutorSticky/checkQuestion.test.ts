// TUTOR-STICKY-1 — the one-tap check: objective, key-resolving, same concept when possible, deterministic.
import { describe, expect, it } from "vitest";
import { checkHintOf, gradeCheckPick, selectCheckQuestion, type CheckBankRow } from "./checkQuestion";

const mcq = (id: string, subtopic: string, over: Partial<CheckBankRow> = {}): CheckBankRow => ({
  id,
  format: "MCQ",
  subtopic,
  questionText: `Question ${id}?`,
  options: ["alpha", "beta", "gamma", "delta"],
  answer: "gamma",
  ...over,
});

describe("selectCheckQuestion", () => {
  it("prefers the same concept and says so", () => {
    const q = selectCheckQuestion({ rows: [mcq("a", "Ohm's law"), mcq("b", "Resistance")], concept: "Resistance" });
    expect(q?.id).toBe("b");
    expect(q?.sameConcept).toBe(true);
  });

  it("falls back to the chapter and does not claim the concept", () => {
    const q = selectCheckQuestion({ rows: [mcq("a", "Ohm's law")], concept: "Resistance" });
    expect(q?.id).toBe("a");
    expect(q?.sameConcept).toBe(false);
  });

  it("only offers an objective whose key resolves, with no figure, never an excluded id", () => {
    const rows = [
      mcq("short", "x", { format: "Short" }),
      mcq("fig", "x", { requiresDiagram: true }),
      mcq("fig2", "x", { questionText: "In the figure shown, find the angle" }),
      mcq("badkey", "x", { answer: "not an option" }),
      mcq("one", "x", { options: ["only"] }),
      mcq("seen", "x"),
      mcq("ok", "x"),
    ];
    expect(selectCheckQuestion({ rows, excludeIds: ["seen"] })?.id).toBe("ok");
  });

  it("returns null when the bank has nothing honest to ask", () => {
    expect(selectCheckQuestion({ rows: [mcq("a", "x", { answer: "zzz" })] })).toBeNull();
    expect(selectCheckQuestion({ rows: [] })).toBeNull();
  });

  it("is deterministic and rotates with how many were offered", () => {
    const rows = [mcq("a", "x"), mcq("b", "x")];
    expect(selectCheckQuestion({ rows })?.id).toBe("a");
    expect(selectCheckQuestion({ rows })?.id).toBe("a");
    expect(selectCheckQuestion({ rows, excludeIds: ["zzz"] })?.id).toBe("b");
  });
});

describe("gradeCheckPick", () => {
  it("grades 0-or-full on the key alone", () => {
    const q = selectCheckQuestion({ rows: [mcq("a", "x")] })!;
    expect(q.correctIndex).toBe(2);
    expect(gradeCheckPick(q, 2)).toBe(true);
    expect(gradeCheckPick(q, 0)).toBe(false);
    expect(gradeCheckPick(q, 9)).toBe(false);
  });
});


describe("TUTOR-FIX-1219 checkHintOf (one hint before the answer)", () => {
  const options = ["Respiration", "Photosynthesis", "Transpiration", "Digestion"];
  const HINT = "Think about what chlorophyll does with sunlight, water and carbon dioxide.";
  it("the first worked step is the hint when it does not give the key away", () => {
    expect(checkHintOf([HINT, "Plants make glucose.", "Answer: (b)"], options, 1)).toBe(HINT);
  });
  it("no hint when the step names the verdict, an option letter, ticks options or names an option's text", () => {
    expect(checkHintOf(["The answer is photosynthesis.", "x"], options, 1)).toBeNull();
    expect(checkHintOf(["Option (b) is right.", "x"], options, 1)).toBeNull();
    expect(checkHintOf(["temperature increases (i) ✓", "x"], options, 1)).toBeNull();
    expect(checkHintOf(["Digestion happens in animals, not here.", "x"], options, 1)).toBeNull();
  });
  it("no hint from a single-step row (the step is the answer) or no steps", () => {
    expect(checkHintOf([HINT], options, 1)).toBeNull();
    expect(checkHintOf([], options, 1)).toBeNull();
  });
  // Review of #2167 — every leak the reviewer found returns null (the tutor gives the hint instead).
  it.each<[string, string[], number]>([
    ["Sum of zeroes = -b/a = 4 + 5 = 9", ["7", "9", "11", "13"], 1],
    ["HCF(12, 18) = 6", ["2", "3", "6", "9"], 2],
    ["tan 60° = √3", ["1", "√3", "1/√3", "2"], 1],
    ["Use sin 30° = 1/2, so height = 25 m", ["25 m", "50 m", "25√3 m", "100 m"], 0],
    ["Zinc is more reactive than copper, so it displaces copper", ["Displacement", "Combination", "Decomposition", "Double displacement"], 0],
    ["The discriminant b² − 4ac = 0 means equal roots", ["Two distinct real roots", "Two equal real roots", "No real roots", "More than two roots"], 1],
    ["To reverse it we need an acid.", ["Baking powder", "Lime", "Ammonium hydroxide solution", "Hydrochloric acid"], 3],
  ])("leak: %s -> null", (step, opts, key) => {
    expect(checkHintOf([step, "x"], opts, key)).toBeNull();
  });
});

describe("TUTOR-PRACTICE-RETURN-1 (item 5) — a check already shown is never shown again", () => {
  const LAW = "State the laws of reflection: which statement is correct?";
  it("excludes the same question under another bank id (text match, case/punctuation-blind)", () => {
    const rows = [mcq("law-1", "Reflection", { questionText: LAW }), mcq("law-2", "Reflection", { questionText: `${LAW.toUpperCase()}  ` }), mcq("other", "Reflection")];
    for (let i = 0; i < 4; i += 1) {
      const q = selectCheckQuestion({ rows, concept: "Reflection", excludeIds: ["law-1", ...Array.from({ length: i }, (_, k) => `pad${k}`)] });
      expect(q?.id).toBe("other");
    }
  });
  it("nothing left once the only text was shown -> no check (never a repeat)", () => {
    const rows = [mcq("law-1", "Reflection", { questionText: LAW }), mcq("law-2", "Reflection", { questionText: LAW })];
    expect(selectCheckQuestion({ rows, excludeIds: ["law-1"] })).toBeNull();
  });
});
