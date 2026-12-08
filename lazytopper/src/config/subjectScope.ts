/**
 * SUBJECT-SCOPE-1 (9 Dec 2026) — WHAT LAZYTOPPER CHECKS. Client mirror of
 * server/grading/subjectScope.cjs: the supported board / class / subjects, and the student copy built
 * from them. `subjectScope.parity.test.ts` fails if this drifts from the server.
 *
 * Adding a subject or a class later is a change HERE and in the server module (+ its content) —
 * not a hunt through prompts and copy. Do not add one without its banks, topics and grading rules.
 */
export const SUBJECT_SCOPE = {
  board: "CBSE",
  classLevels: [10],
  subjects: ["Maths", "Science"],
} as const;

function joinAnd(list: readonly string[]): string {
  if (list.length <= 1) return list.join("");
  return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
}

/** "Maths and Science" */
export const SUBJECTS_PHRASE = joinAnd(SUBJECT_SCOPE.subjects);
/** "Class 10" */
export const CLASS_PHRASE = `Class ${joinAnd(SUBJECT_SCOPE.classLevels.map(String))}`;

/** A short, clean subject name the detect read gave ("History"), or null. Same rule as the server. */
export function cleanOtherName(rest: string | null | undefined): string | null {
  const t = String(rest ?? "").replace(/[)\].]+\s*$/, "").replace(/\s+/g, " ").trim();
  if (!t || t.length > 40 || !/^[A-Za-z][A-Za-z &/,'-]*$/.test(t)) return null;
  if (/^(?:subject|unknown|none|n\/?a|null)$/i.test(t)) return null;
  return t;
}

const article = (name: string) => (/^[aeiou]/i.test(name) ? "an" : "a");

/**
 * The honest message when what the student sent is not a subject LazyTopper checks.
 *   one question:  "LazyTopper checks Class 10 Maths and Science answers for now — this looks like a History question."
 *   a whole paper: "… for now — these look like History questions."
 * Nothing was graded; the caller never sends a grade for it.
 */
export function outOfScopeMessage(otherSubject?: string | null, count = 1): string {
  const name = cleanOtherName(otherSubject);
  const head = `LazyTopper checks ${CLASS_PHRASE} ${SUBJECTS_PHRASE} answers for now — `;
  if (count > 1) {
    return head + (name ? `these look like ${name} questions.` : "these questions look like they are from other subjects.");
  }
  return head + (name ? `this looks like ${article(name)} ${name} question.` : "this question looks like it is from another subject.");
}

/** A mixed paper's row for a question from another subject (not graded, not charged). */
export const OUT_OF_SCOPE_ROW_COPY = `Not checked — outside ${SUBJECTS_PHRASE}`;
