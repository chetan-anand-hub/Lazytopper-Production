import { describe, expect, it } from "vitest";
import {
  SOLVE_MINUTES_BOUNDS,
  SOLVE_MINUTES_TABLE,
  estimateSolveMinutes,
  formatSolveMinutes,
  solveForm,
  solveMinutesBounds,
  solveMinutesFor,
  type SolveTimeInput,
} from "./estimate";

const slot = (section: string, marks: number, format: string, n: number): SolveTimeInput[] =>
  Array.from({ length: n }, () => ({ section, marks, format }));

/** CBSE Class 12 Maths 2026-27 paper: 80 marks, 38 questions. */
const PAPER: SolveTimeInput[] = [
  ...slot("A", 1, "MCQ", 18),
  ...slot("A", 1, "Assertion-Reasoning", 2),
  ...slot("B", 2, "VSA", 5),
  ...slot("C", 3, "Short", 6),
  ...slot("D", 5, "Long", 4),
  ...slot("E", 4, "Case-Based", 3),
];

const total = (qs: SolveTimeInput[]) => qs.reduce((s, q) => s + estimateSolveMinutes(q), 0);

describe("estimateSolveMinutes — the Part F rule in whole minutes", () => {
  it("the standard paper is 80 marks", () => {
    expect(PAPER.reduce((s, q) => s + q.marks, 0)).toBe(80);
    expect(PAPER).toHaveLength(38);
  });

  it("an all-Medium standard paper sums to about 120 min (1.5 min per mark)", () => {
    const t = total(PAPER.map((q) => ({ ...q, difficulty: "Medium" })));
    expect(t).toBe(117);
    expect(Math.abs(t - 120)).toBeLessThanOrEqual(6);
  });

  it("a typical mixed paper lands inside the 3-hour budget less reading time", () => {
    // A typical board paper: about 30% Easy, 50% Medium, 20% Hard, spread across sections.
    const mix = ["Easy", "Medium", "Medium", "Hard", "Medium", "Easy", "Medium", "Hard", "Easy", "Medium"];
    const t = total(PAPER.map((q, i) => ({ ...q, difficulty: mix[i % mix.length] })));
    expect(t).toBeGreaterThanOrEqual(105);
    expect(t).toBeLessThanOrEqual(180 - 15); // 3 h, less 15 min reading time
    // all-Hard is the worst case and still fits the writing time
    expect(total(PAPER.map((q) => ({ ...q, difficulty: "Hard" })))).toBeLessThanOrEqual(165);
    // all-Easy leaves plenty of time to check
    expect(total(PAPER.map((q) => ({ ...q, difficulty: "Easy" })))).toBeLessThan(117);
  });

  it("every table cell is a positive integer, Easy ≤ Medium ≤ Hard, and inside its bounds", () => {
    for (const [form, row] of Object.entries(SOLVE_MINUTES_TABLE)) {
      const b = SOLVE_MINUTES_BOUNDS[form as keyof typeof SOLVE_MINUTES_BOUNDS];
      for (const v of Object.values(row)) {
        expect(Number.isInteger(v) && v > 0).toBe(true);
        expect(v).toBeGreaterThanOrEqual(b.min);
        expect(v).toBeLessThanOrEqual(b.max);
      }
      expect(row.Easy).toBeLessThanOrEqual(row.Medium);
      expect(row.Medium).toBeLessThanOrEqual(row.Hard);
    }
  });

  it("rounds each Part F half-minute cell half-up, except the Medium MCQ (1.5 → 1)", () => {
    const partF: Record<string, [number, number, number]> = {
      "A-MCQ": [1, 1.5, 2], "A-AR": [1.5, 1.5, 2.5], B: [2, 3, 4], C: [3.5, 4.5, 6], D: [6, 7.5, 9.5], E: [4.5, 6, 7.5],
    };
    for (const [form, [e, m, h]] of Object.entries(partF)) {
      const row = SOLVE_MINUTES_TABLE[form as keyof typeof SOLVE_MINUTES_TABLE];
      expect(row.Easy).toBe(Math.round(e));
      expect(row.Hard).toBe(Math.round(h));
      expect(row.Medium).toBe(form === "A-MCQ" ? 1 : Math.round(m));
    }
  });

  it("Section A splits MCQ from Assertion-Reason by format; other sections ignore format", () => {
    expect(solveForm({ section: "A", marks: 1, format: "MCQ" })).toBe("A-MCQ");
    expect(solveForm({ section: "A", marks: 1, format: "Assertion-Reasoning" })).toBe("A-AR");
    expect(solveForm({ section: "D", marks: 5, format: "Case-Based" })).toBe("D");
    expect(estimateSolveMinutes({ section: "A", marks: 1, format: "Assertion-Reasoning", difficulty: "Hard" })).toBe(3);
    expect(estimateSolveMinutes({ section: "D", marks: 5, format: "Case-Based", difficulty: "Hard" })).toBe(10);
  });

  it("derives the section from marks when it is missing, and defaults difficulty to Medium", () => {
    expect(estimateSolveMinutes({ marks: 3 })).toBe(5);
    expect(estimateSolveMinutes({ section: "", marks: 4, difficulty: "Hard" })).toBe(8);
    expect(estimateSolveMinutes({ section: "C", marks: 3, difficulty: "unknown" })).toBe(5);
  });

  it("throws on a slot it cannot place, rather than guessing", () => {
    expect(() => estimateSolveMinutes({ marks: 6 })).toThrow(/cannot place/);
    expect(() => solveMinutesBounds({ section: "F", marks: 0 })).toThrow(/cannot place/);
  });

  it("challenge rows take × 1.3, rounded half-up, and get the wider ceiling", () => {
    expect(estimateSolveMinutes({ section: "D", marks: 5, difficulty: "Hard", challenge: true })).toBe(13);
    expect(estimateSolveMinutes({ section: "C", marks: 3, difficulty: "Hard", challenge: true })).toBe(8);
    expect(estimateSolveMinutes({ section: "A", marks: 1, difficulty: "Hard", challenge: true })).toBe(3);
    expect(solveMinutesBounds({ section: "D", marks: 5, challenge: true }).max).toBe(13);
    for (const form of ["A-MCQ", "A-AR", "B", "C", "D", "E"] as const) {
      const b = SOLVE_MINUTES_BOUNDS[form];
      expect(Math.round(SOLVE_MINUTES_TABLE[form].Hard * 1.3)).toBeLessThanOrEqual(b.challengeMax);
    }
  });

  it("solveMinutesFor prefers the map value and falls back to the rule", () => {
    const q = { id: "X-1", section: "B", marks: 2, difficulty: "Hard" };
    expect(solveMinutesFor(q, { "X-1": 5 })).toBe(5);
    expect(solveMinutesFor(q, {})).toBe(4);
  });

  it("formats one value for students", () => {
    expect(formatSolveMinutes(6)).toBe("~6 min");
  });
});
