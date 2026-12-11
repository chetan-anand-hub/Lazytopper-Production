/**
 * C12-SOLVE-TIME-1 — approximate solve time for a board-style question (SHAPE_PLAN_2 Part F).
 *
 * PURE and BANK-FREE: this module imports nothing. It maps a question's paper slot
 * (section, marks, format), its difficulty and an optional challenge flag to WHOLE minutes.
 * Students see one value, e.g. "~6 min". It is a guideline, not a timer.
 *
 * Base: 1.5 min per mark (a CBSE paper is 80 marks in 3 h; the plan budgets 120 min of
 * solving and leaves the rest for reading, checking and slack). Part F's table is in
 * half-minutes; this lib stores whole minutes, so each cell is rounded half-up, with one
 * exception: a Medium MCQ is 1 min, not 2. Eighteen MCQs dominate the paper, and rounding
 * them up would push an all-Medium paper to 135 min. With the table below an all-Medium
 * standard paper (18 MCQ, 2 A-R, 5 B, 6 C, 4 D, 3 E) sums to 117 min (plan: 120).
 *
 *   form            Easy  Medium  Hard   (Part F half-minutes)
 *   A · MCQ           1     1      2     (1 / 1.5 / 2)
 *   A · A-R           2     2      3     (1.5 / 1.5 / 2.5)
 *   B · 2 marks       2     3      4     (2 / 3 / 4)
 *   C · 3 marks       4     5      6     (3.5 / 4.5 / 6)
 *   D · 5 marks       6     8     10     (6 / 7.5 / 9.5)
 *   E · 4-mark case   5     6      8     (4.5 / 6 / 7.5)
 *   Challenge rows: × 1.3, rounded half-up.
 *
 * The same table serves Class 10 (also 80 marks in 3 h): see the README next to the
 * Class 12 maps (data/questionBanks/class12/maths/solveTime/README.md).
 */

export type SolveDifficulty = "Easy" | "Medium" | "Hard";
export type SolveForm = "A-MCQ" | "A-AR" | "B" | "C" | "D" | "E";

export interface SolveTimeInput {
  /** Paper section "A".."E". When absent or unknown, derived from marks. */
  section?: string;
  marks: number;
  /** Only distinguishes an Assertion-Reason item inside Section A. */
  format?: string;
  /** Unknown or absent difficulty is treated as Medium. */
  difficulty?: string;
  /** Challenge-set rows (C12M-CH-*) take the 1.3 multiplier. */
  challenge?: boolean;
}

export const SOLVE_MINUTES_TABLE: Readonly<Record<SolveForm, Readonly<Record<SolveDifficulty, number>>>> = {
  "A-MCQ": { Easy: 1, Medium: 1, Hard: 2 },
  "A-AR": { Easy: 2, Medium: 2, Hard: 3 },
  B: { Easy: 2, Medium: 3, Hard: 4 },
  C: { Easy: 4, Medium: 5, Hard: 6 },
  D: { Easy: 6, Medium: 8, Hard: 10 },
  E: { Easy: 5, Medium: 6, Hard: 8 },
};

export const CHALLENGE_MULTIPLIER = 1.3;

/**
 * Sensible bounds per form for a stored value (rule value or a reasoned override).
 * Integer versions of Part F's bands (A 0.5–3, B 1.5–5, C 2.5–8, D 5–13, E 3.5–10).
 * Challenge rows may reach the challenge-scaled ceiling.
 */
export const SOLVE_MINUTES_BOUNDS: Readonly<Record<SolveForm, { min: number; max: number; challengeMax: number }>> = {
  "A-MCQ": { min: 1, max: 3, challengeMax: 4 },
  "A-AR": { min: 1, max: 3, challengeMax: 4 },
  B: { min: 2, max: 5, challengeMax: 6 },
  C: { min: 3, max: 8, challengeMax: 10 },
  D: { min: 5, max: 13, challengeMax: 13 },
  E: { min: 4, max: 10, challengeMax: 11 },
};

const SECTION_BY_MARKS: Readonly<Record<number, "A" | "B" | "C" | "D" | "E">> = { 1: "A", 2: "B", 3: "C", 5: "D", 4: "E" };

function normDifficulty(d: string | undefined): SolveDifficulty {
  return d === "Easy" || d === "Hard" ? d : "Medium";
}

/** The form a question's slot belongs to, or null when neither section nor marks place it. */
export function solveForm(input: Pick<SolveTimeInput, "section" | "marks" | "format">): SolveForm | null {
  const s = input.section && /^[A-E]$/.test(input.section) ? input.section : SECTION_BY_MARKS[input.marks];
  if (!s) return null;
  if (s === "A") return input.format === "Assertion-Reasoning" || input.format === "Assertion-Reason" ? "A-AR" : "A-MCQ";
  return s as SolveForm;
}

/**
 * Whole minutes by the rule. Throws on a slot it cannot place (no section A–E and marks not
 * in 1/2/3/4/5), so a malformed row fails loudly in the guard rather than getting a guess.
 */
export function estimateSolveMinutes(input: SolveTimeInput): number {
  const form = solveForm(input);
  if (!form) throw new Error(`estimateSolveMinutes: cannot place section=${String(input.section)} marks=${input.marks}`);
  const base = SOLVE_MINUTES_TABLE[form][normDifficulty(input.difficulty)];
  return input.challenge ? Math.round(base * CHALLENGE_MULTIPLIER) : base;
}

/** Bounds a stored value must lie within for this slot. */
export function solveMinutesBounds(input: SolveTimeInput): { min: number; max: number } {
  const form = solveForm(input);
  if (!form) throw new Error(`solveMinutesBounds: cannot place section=${String(input.section)} marks=${input.marks}`);
  const b = SOLVE_MINUTES_BOUNDS[form];
  return { min: b.min, max: input.challenge ? b.challengeMax : b.max };
}

/**
 * The value a surface shows: the stored map value when there is one, else the rule's
 * estimate. Lets a surface show times before a backfill is complete (Class 10 later).
 */
export function solveMinutesFor(
  q: SolveTimeInput & { id: string },
  map: Readonly<Record<string, number>>,
): number {
  const v = map[q.id];
  return typeof v === "number" ? v : estimateSolveMinutes(q);
}

/** Display string: "~6 min". */
export function formatSolveMinutes(minutes: number): string {
  return `~${minutes} min`;
}
