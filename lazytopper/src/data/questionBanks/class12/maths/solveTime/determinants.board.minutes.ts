/**
 * Solve-time minutes for every row of ../determinants.board.ts that is in class12MathsBank (C12-SOLVE-TIME-1).
 * Rule: estimateSolveMinutes in src/lib/solveTime/estimate.ts. A value that differs from the rule
 * needs a one-line reason in SOLVE_MINUTES_OVERRIDES. Design and how to add rows: ./README.md.
 * Regenerate (keeps every existing value): pnpm run gen:c12-solve-time
 */
export const SOLVE_MINUTES: Readonly<Record<string, number>> = {
  "C12M-PYQ-2019-65-2-3-24a": 10,
  "C12M-PYQ-2019-65-2-3-24b": 10,
  "C12M-PYQ-2019-65-3-1-24a": 10,
  "C12M-PYQ-2019-65-4-1-26b": 8,
  "C12M-PYQ-2020-65-1-1-1": 1,
  "C12M-PYQ-2020-65-1-1-33": 10,
  "C12M-PYQ-2020-65-1-2-1": 1,
  "C12M-PYQ-2020-65-2-1-3": 1,
  "C12M-PYQ-2020-65-2-1-33a": 10,
  "C12M-PYQ-2020-65-3-1-3": 1,
  "C12M-PYQ-2020-65-3-1-33a": 8,
  "C12M-PYQ-2020-65-4-1-3": 1,
  "C12M-PYQ-2020-65-4-1-33b": 10,
  "C12M-PYQ-2020-65-4-3-9": 1,
  "C12M-PYQ-2020-65-5-1-1": 1,
  "C12M-PYQ-2020-65-5-1-2": 1,
  "C12M-PYQ-2020-65-5-1-36b": 8,
  "C12M-PYQ-2024-65-S-1-1": 2,
  "C12M-PYQ-2024-65-S-2-1": 1,
  "C12M-PYQ-2024-65-S-3-1": 2,
};

export const SOLVE_MINUTES_OVERRIDES: Readonly<Record<string, string>> = {
  "C12M-PYQ-2024-65-S-1-1": "MCQ needs a full 3x3 determinant expansion",
  "C12M-PYQ-2024-65-S-3-1": "MCQ needs a full 3x3 determinant expansion",
};
