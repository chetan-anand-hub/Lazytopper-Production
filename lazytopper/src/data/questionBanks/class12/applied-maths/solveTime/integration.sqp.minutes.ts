/**
 * Solve-time minutes for every row of ../integration.sqp.ts (C12-AMATH-OFFICIAL-1).
 * Rule: estimateSolveMinutes in src/lib/solveTime/estimate.ts. A value that differs from the rule
 * needs a one-line reason in SOLVE_MINUTES_OVERRIDES. See ./README.md.
 */
export const SOLVE_MINUTES: Readonly<Record<string, number>> = {
  "C12A-SQP-2022-23-9": 1,
  "C12A-SQP-2022-23-28A": 5,
  "C12A-SQP-2022-23-28B": 5,
  "C12A-SQP-2023-24-9": 1,
  "C12A-SQP-2023-24-26A": 5,
  "C12A-SQP-2023-24-26B": 5,
  "C12A-SQP-2024-25-1": 1,
};

export const SOLVE_MINUTES_OVERRIDES: Readonly<Record<string, string>> = {};
