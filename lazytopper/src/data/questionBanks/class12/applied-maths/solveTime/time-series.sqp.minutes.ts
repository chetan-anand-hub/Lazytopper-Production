/**
 * Solve-time minutes for every row of ../time-series.sqp.ts (C12-AMATH-OFFICIAL-1).
 * Rule: estimateSolveMinutes in src/lib/solveTime/estimate.ts. A value that differs from the rule
 * needs a one-line reason in SOLVE_MINUTES_OVERRIDES. See ./README.md.
 */
export const SOLVE_MINUTES: Readonly<Record<string, number>> = {
  "C12A-SQP-2021-22-Term2-5": 3,
  "C12A-SQP-2021-22-Term2-8A": 5,
  "C12A-SQP-2021-22-Term2-8B": 5,
  "C12A-SQP-2022-23-10": 1,
  "C12A-SQP-2022-23-17": 1,
  "C12A-SQP-2022-23-37A": 6,
  "C12A-SQP-2022-23-37B": 6,
  "C12A-SQP-2023-24-10": 1,
  "C12A-SQP-2023-24-17": 1,
  "C12A-SQP-2023-24-38A": 6,
  "C12A-SQP-2023-24-38B": 6,
  "C12A-SQP-2024-25-13": 1,
  "C12A-SQP-2024-25-32A": 8,
  "C12A-SQP-2024-25-32B": 8,
  "C12A-SQP-2025-26-4": 1,
  "C12A-SQP-2025-26-34A": 8,
  "C12A-SQP-2025-26-34B": 8,
  "C12A-SQP-2026-27-14": 1,
  "C12A-SQP-2026-27-35A": 8,
  "C12A-SQP-2026-27-35B": 8,
};

export const SOLVE_MINUTES_OVERRIDES: Readonly<Record<string, string>> = {};
