// src/lib/gradedSheetObjective.ts
//
// GRADED-SHEET-V2 (owner ruling 8 Dec 2026, rule 2) - the options of an objective question (MCQ /
// Assertion-Reason) on the graded sheet, each marked "your choice" and / or "correct answer".
//
// DISPLAY ONLY. Nothing here reads or changes a mark: an objective question is still 0 or full, as the
// grade says. Pure and dependency-light (only the shared option compare), so it is unit-tested alone.
//
// HONEST-OR-SILENT (never guess):
//   - the CORRECT option is the bank's own key (`answer`), resolved with the SAME compare that scored it
//     (lib/objectiveScoring `resolveOptionIndex`); no key -> no "correct answer" marker;
//   - the student's CHOICE is the stored pick (`pickedOption`: Quick Practice, Chapter Test lost MCQs),
//     else the option letter the grader QUOTED from the student's own working (`annotatedSteps[].studentWork`,
//     e.g. "b", "(b)", "Option (b)") - only when exactly one letter is quoted; no pick -> no "your choice";
//   - a choice that contradicts the mark (picked the key but scored 0, or the reverse) is not drawn.

import { resolveOptionIndex } from "./objectiveScoring";

export interface SheetOption {
  /** "a", "b", ... */
  letter: string;
  /** The option text without a leading "(a)" label the bank row may already carry. */
  text: string;
  correct: boolean;
  chosen: boolean;
}

export interface SheetObjective {
  options: SheetOption[];
  /** Where the choice came from: the stored pick, the grader's quote of the working, or nowhere. */
  pickSource: "picked" | "working" | null;
  keyKnown: boolean;
  /** A stored or quoted pick named one of the options but contradicted the mark, so it is not drawn. A renderer must then
   *  print no "Your answer" for it either (it would name the option the mark says was not chosen). */
  pickDropped: boolean;
}

const LETTERS = "abcdefgh";

/** "(b) cos θ" / "b) cos θ" / "b. cos θ" at index 1 -> "cos θ". A label that is not this option's own letter stays. */
export function stripOptionLabel(option: string, index: number): string {
  const raw = String(option ?? "");
  const m = /^\s*\(?([a-hA-H])[).]\s+(.*)$/s.exec(raw);
  if (m && m[1].toLowerCase() === LETTERS[index]) return m[2].trim();
  return raw.trim();
}

const VERB = "(?:selected|chosen|chose|picked|marked|ticked|circled|answer(?:ed)?|ans|option|choice)";

/** The option letter ONE piece of working quotes, or null. Strict: a bare letter ("b", "(b)", "b)"), a parenthesised letter
 *  leading the line ("(b) cos θ"), or a labelled one ("Selected option (b)", "Answer: c"). Prose ("a student...") never matches. */
export function quotedOptionLetter(text: unknown): string | null {
  const s = String(text ?? "").trim();
  if (!s) return null;
  let m = /^\(?([a-h])\)?\.?$/i.exec(s);
  if (m) return m[1].toLowerCase();
  m = /^\(([a-h])\)(?=\s|$)/i.exec(s);
  if (m) return m[1].toLowerCase();
  m = new RegExp(`^${VERB}(?:\\s+${VERB})?\\s*(?:is\\s*)?[:\\-–—]?\\s*\\(?([a-h])\\)?(?=$|[\\s.,;:)\\-–—])`, "i").exec(s);
  if (m) return m[1].toLowerCase();
  return null;
}

/** The single option index the grader quoted across the marked working, or -1 (none, or two different letters). */
export function pickFromWorking(steps: ReadonlyArray<{ studentWork?: unknown; status?: unknown }> | null | undefined, optionCount: number): number {
  const found = new Set<string>();
  for (const s of steps ?? []) {
    if (s?.status === "withdrawn") continue; // crossed-out work is never the answer
    const l = quotedOptionLetter(s?.studentWork);
    if (l) found.add(l);
  }
  if (found.size !== 1) return -1;
  const idx = LETTERS.indexOf([...found][0]);
  return idx >= 0 && idx < optionCount ? idx : -1;
}

/**
 * The options as the sheet prints them, or null when the question has no option list (a written question, or an Answer
 * Checker question with nothing stored). `correct` = the question earned its marks (marksAwarded > 0 on a 0-or-full row).
 */
export function sheetObjective(args: {
  options: ReadonlyArray<unknown> | null | undefined;
  answerKey: unknown;
  pickedOption?: unknown;
  steps?: ReadonlyArray<{ studentWork?: unknown; status?: unknown }> | null;
  /** Whether the graded row scored its marks; null when the row was not graded (no consistency check possible). */
  scored: boolean | null;
}): SheetObjective | null {
  const options = (Array.isArray(args.options) ? args.options : []).map((o) => String(o ?? "")).filter((o) => o.trim());
  if (options.length < 2) return null;
  const key = String(args.answerKey ?? "").trim();
  const keyIndex = key ? resolveOptionIndex(key, options) : -1;
  const picked = String(args.pickedOption ?? "").trim();
  let pickIndex = picked ? resolveOptionIndex(picked, options) : -1;
  let pickSource: SheetObjective["pickSource"] = pickIndex >= 0 ? "picked" : null;
  if (pickIndex < 0 && !picked) {
    pickIndex = pickFromWorking(args.steps, options.length);
    pickSource = pickIndex >= 0 ? "working" : null;
  }
  // A choice that contradicts the mark is not drawn (the mark stands; the sheet never argues with it).
  let pickDropped = false;
  if (pickIndex >= 0 && keyIndex >= 0 && args.scored !== null && (pickIndex === keyIndex) !== args.scored) {
    pickIndex = -1;
    pickSource = null;
    pickDropped = true;
  }
  return {
    options: options.map((o, i) => ({
      letter: LETTERS[i] ?? String(i + 1),
      text: stripOptionLabel(o, i),
      correct: i === keyIndex,
      chosen: i === pickIndex,
    })),
    pickSource,
    keyKnown: keyIndex >= 0,
    pickDropped,
  };
}
