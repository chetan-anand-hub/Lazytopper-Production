/**
 * The student's remembered Class 12 Maths paper (Standard 041 / Applied 241). A UI preference only, never premium or
 * trial state (owner ruling 11 Dec 2026: "lt.c12.mathsPaper is fine"). It preselects the paper chooser and lets the
 * subject toggle open the paper directly; it grants nothing.
 */
export const MATHS_PAPER_KEY = "lt.c12.mathsPaper";
const VALID = new Set(["standard", "applied"]);

export function readMathsPaper(): "standard" | "applied" | null {
  try {
    const v = window.localStorage.getItem(MATHS_PAPER_KEY);
    return v && VALID.has(v) ? (v as "standard" | "applied") : null;
  } catch {
    return null;
  }
}

export function rememberMathsPaper(paper: string): void {
  if (!VALID.has(paper)) return;
  try {
    window.localStorage.setItem(MATHS_PAPER_KEY, paper);
  } catch {
    /* private mode: the choice simply is not remembered */
  }
}
