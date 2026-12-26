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

/**
 * C12-TS-SUBJECT-TABS-1: the subject of the Class 12 Test Series page the student last opened ("maths" | "chemistry" | "physics" | "biology"), so the sidebar /
 * tab bar "Test Series" opens that subject's tab (Maths opens the remembered paper above). A UI preference only, like the paper: it
 * grants nothing. lib/nav/class12Nav.tsx reads the same key WITHOUT importing this module (key pinned equal in C12SubjectTabs.test.tsx).
 */
export const TS_SUBJECT_KEY = "lt.c12.tsSubject";

export function rememberTsSubject(subject: "maths" | "chemistry" | "physics" | "biology"): void { // PHYS-PRODUCT-1: + physics; BIO-PRODUCT-1: + biology
  try {
    window.localStorage.setItem(TS_SUBJECT_KEY, subject);
  } catch {
    /* private mode: the choice simply is not remembered */
  }
}
