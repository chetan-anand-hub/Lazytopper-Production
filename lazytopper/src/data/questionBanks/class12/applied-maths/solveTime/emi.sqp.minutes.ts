/**
 * Solve-time minutes for every row of ../emi.sqp.ts (C12-AMATH-OFFICIAL-1).
 * Rule: estimateSolveMinutes in src/lib/solveTime/estimate.ts. A value that differs from the rule
 * needs a one-line reason in SOLVE_MINUTES_OVERRIDES. See ./README.md.
 */
export const SOLVE_MINUTES: Readonly<Record<string, number>> = {
  "C12A-SQP-2021-22-Term2-13A": 5,
  "C12A-SQP-2022-23-30": 5,
  "C12A-SQP-2023-24-30": 5,
  "C12A-SQP-2024-25-37A": 6,
  "C12A-SQP-2024-25-37B": 6,
  "C12A-SQP-2025-26-18": 1,
  "C12A-SQP-2025-26-35": 8,
  "C12A-SQP-2026-27-9": 1,
  "C12A-SQP-2026-27-38": 6,
};

export const SOLVE_MINUTES_OVERRIDES: Readonly<Record<string, string>> = {};
