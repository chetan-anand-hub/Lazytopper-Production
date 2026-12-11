/**
 * Solve-time minutes for every row of ../determinants.exemplar.ts that is in class12MathsBank (C12-SOLVE-TIME-1).
 * Rule: estimateSolveMinutes in src/lib/solveTime/estimate.ts. A value that differs from the rule
 * needs a one-line reason in SOLVE_MINUTES_OVERRIDES. Design and how to add rows: ./README.md.
 * Regenerate (keeps every existing value): pnpm run gen:c12-solve-time
 */
export const SOLVE_MINUTES: Readonly<Record<string, number>> = {
  "C12M-EXEMP-4-1": 2,
  "C12M-EXEMP-4-3": 5,
  "C12M-EXEMP-4-5": 5,
  "C12M-EXEMP-4-11": 5,
  "C12M-EXEMP-4-12": 10,
  "C12M-EXEMP-4-13": 6,
  "C12M-EXEMP-4-15": 5,
  "C12M-EXEMP-4-17": 7,
  "C12M-EXEMP-4-20": 10,
  "C12M-EXEMP-4-21": 6,
  "C12M-EXEMP-4-24": 1,
  "C12M-EXEMP-4-26": 1,
  "C12M-EXEMP-4-28": 2,
  "C12M-EXEMP-4-29": 2,
  "C12M-EXEMP-4-30": 2,
  "C12M-EXEMP-4-31": 2,
  "C12M-EXEMP-4-32": 2,
  "C12M-EXEMP-4-33": 2,
  "C12M-EXEMP-4-34": 1,
  "C12M-EXEMP-4-35": 2,
  "C12M-EXEMP-4-37": 2,
  "C12M-EXEMP-4-38": 1,
  "C12M-EXEMP-4-39": 1,
  "C12M-EXEMP-4-42": 1,
  "C12M-EXEMP-4-43": 1,
  "C12M-EXEMP-4-44": 1,
  "C12M-EXEMP-4-45": 4,
  "C12M-EXEMP-4-46": 4,
  "C12M-EXEMP-4-47": 1,
  "C12M-EXEMP-4-48": 1,
  "C12M-EXEMP-4-49": 1,
  "C12M-EXEMP-4-50": 1,
  "C12M-EXEMP-4-51": 1,
  "C12M-EXEMP-4-52": 2,
  "C12M-EXEMP-4-54": 2,
  "C12M-EXEMP-4-58": 2,
};

export const SOLVE_MINUTES_OVERRIDES: Readonly<Record<string, string>> = {
  "C12M-EXEMP-4-33": "MCQ needs a full 3x3 determinant expansion",
  "C12M-EXEMP-4-17": "a full 3x3 adjoint and inverse plus A squared to verify A^-1 = (A^2 - 3I)/2",
};
