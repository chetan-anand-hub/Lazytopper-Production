/**
 * TUTOR-STICKY-1 — the tutor's one-tap check: after an explanation, ONE similar objective question from the
 * bank, graded instantly on the device. No model call, no network beyond the bank chapter the tutor already
 * loads, no stored grade.
 *
 * Pure over a list of bank rows (the caller passes `selectBankQuestions(...)`):
 *   - only an auto-gradeable MCQ (its key resolves against its own options: the #352 bar every objective
 *     surface uses) — so "right" and "wrong" are never a guess;
 *   - never a question that needs a figure, never the anchor question the thread is already about, never one
 *     already offered in this thread;
 *   - same CONCEPT (the bank row's `subtopic`) when the concept is known and an objective sibling exists;
 *     otherwise another objective question from the same chapter, and `sameConcept` says so, so the card
 *     never claims more than it knows;
 *   - deterministic (no Math.random): the next candidate in bank order, rotated by how many were offered.
 */
import { isAutoGradeableObjective } from "../../components/practice/autoGradeableObjective";
import { resolveCorrectOptionIndex, scoreObjective } from "../objectiveScoring";

export interface CheckBankRow {
  id?: unknown;
  questionText?: unknown;
  format?: unknown;
  options?: unknown;
  answer?: unknown;
  correctOption?: unknown;
  explanation?: unknown;
  solutionSteps?: unknown;
  subtopic?: unknown;
  requiresDiagram?: unknown;
}

export interface CheckQuestion {
  id: string;
  questionText: string;
  options: string[];
  /** Index into `options` of the official key. */
  correctIndex: number;
  /** The bank's own one-line explanation, when it has one; else its worked steps (shown once the answer is revealed). */
  explanation: string | null;
  /** TUTOR-FIX-1219 — ONE hint for the first wrong tap, from the row's own first worked step, only when that step does not
   *  give the key away (checkHintOf). Null: no honest hint in the row, and the card asks the tutor for one instead. */
  hint: string | null;
  /** True when the question is on the same concept (subtopic) the tutor is on. */
  sameConcept: boolean;
  subtopic: string;
}

const LETTERS = "ABCDEFGH";
const MAX_TEXT = 360;

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const norm = (v: unknown): string => str(v).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const NEEDS_FIGURE = /\b(figure|diagram|graph shown|shown below|given below|image)\b/i;

export function letterOf(i: number): string {
  return LETTERS[i] ?? "";
}

const MARK_TAG = /^\s*\[[^\]]{0,20}marks?\]\s*/i;
function stepsOf(v: unknown): string[] {
  return Array.isArray(v) ? v.map((x) => str(x).replace(MARK_TAG, "").trim()).filter(Boolean) : [];
}

// A step that names the verdict, an option letter or ticks/crosses options is not a hint: it is the answer.
const GIVES_AWAY =
  /\b(answer|correct|right option|key|rules? out|therefore|hence|so the|option)\b|[✓✔✗✘]|\(\s*[a-h]\s*\)|(^|[^A-Za-z])[A-H](\)|\.)?\s*$/i;
const MAX_HINT = 220;

/**
 * TUTOR-FIX-1219 (owner ruling 16 Dec: one hint first, then the answer) — the hint for the first wrong tap: the row's own
 * FIRST worked step (the idea to recall), and only when it is honest to show before the answer: it must not name the
 * verdict or an option letter, and it must not contain the text of the key option or of any other option (a step that
 * walks through the options is an elimination, not a hint). Otherwise null — never a generic "think again".
 */
// Review of #2167: a short, numeric or symbolic option ("9", "√3", "25 m") cannot be checked for by words — "4 + 5 = 9"
// gives it away. Any such option means no row hint (the tutor gives the one hint instead, #2148 path).
const NOT_WORDY = /[0-9√π∞°²³⁻⁺/=+×÷^]/;
// Words of the key too common to betray it.
const KEY_STOP = new Set(["only", "both", "none", "more", "less", "than", "with", "from", "into", "that", "this", "these", "those", "which", "when", "also", "real", "same", "each", "some", "above", "below", "other", "their", "there", "will", "have", "does"]);
const stemOf = (w: string) => w.slice(0, Math.max(4, Math.min(5, w.length - 2)));

export function checkHintOf(steps: readonly string[], options: readonly string[], correctIndex: number): string | null {
  const first = steps[0];
  if (!first || steps.length < 2 || first.length > MAX_HINT) return null;
  if (GIVES_AWAY.test(first)) return null;
  if (options.some((o) => NOT_WORDY.test(o) || norm(o).length < 4)) return null;
  const hay = ` ${norm(first)} `;
  for (const o of options) {
    if (hay.includes(` ${norm(o)} `)) return null;
  }
  const key = norm(options[correctIndex]);
  if (!key) return null;
  // A stem of any main word of the key in the step betrays it ("Displacement" / "displaces", "equal roots").
  const words = hay.trim().split(" ");
  for (const kw of key.split(" ")) {
    if (kw.length < 4 || KEY_STOP.has(kw)) continue;
    const stem = stemOf(kw);
    if (words.some((w) => w.startsWith(stem))) return null;
  }
  return first;
}

export function selectCheckQuestion(args: {
  rows: readonly CheckBankRow[];
  /** The concept the tutor is on (URL `concept`, else the anchor question's subtopic). */
  concept?: string | null;
  excludeIds?: readonly string[];
}): CheckQuestion | null {
  const exclude = new Set((args.excludeIds ?? []).map(String));
  // TUTOR-PRACTICE-RETURN-1 (item 5) - the bank holds the same question under more than one id (a chapter row and
  // its exemplar copy), so a check already shown is excluded by its TEXT too: live, 19 Dec 2026, the same
  // "law of reflection" card came up twice in one chat.
  const textKey = (v: unknown) => str(v).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const shownTexts = new Set(args.rows.filter((r) => exclude.has(str(r.id))).map((r) => textKey(r.questionText)).filter(Boolean));
  const usable: CheckQuestion[] = [];
  const want = norm(args.concept);
  for (const r of args.rows) {
    const id = str(r.id);
    const text = str(r.questionText);
    if (!id || !text || exclude.has(id) || shownTexts.has(textKey(text))) continue;
    if (r.format !== "MCQ" || r.requiresDiagram === true || NEEDS_FIGURE.test(text)) continue;
    const options = Array.isArray(r.options) ? r.options.map((o) => String(o ?? "").trim()) : [];
    if (options.length < 2 || options.length > LETTERS.length || options.some((o) => !o)) continue;
    if (!isAutoGradeableObjective({ options, answer: str(r.answer) })) continue;
    const correctIndex = resolveCorrectOptionIndex(str(r.correctOption) || undefined, str(r.answer) || undefined, options);
    if (correctIndex < 0) continue;
    const sub = norm(r.subtopic);
    const sameConcept = Boolean(want && sub && (sub.includes(want) || want.includes(sub)));
    const steps = stepsOf(r.solutionSteps);
    usable.push({
      id,
      questionText: text,
      options,
      correctIndex,
      explanation: str(r.explanation) || (steps.length ? steps.join(" ") : null),
      hint: checkHintOf(steps, options, correctIndex),
      sameConcept,
      subtopic: str(r.subtopic),
    });
  }
  if (usable.length === 0) return null;
  const pool = (list: CheckQuestion[]) => {
    const short = list.filter((q) => q.questionText.length <= MAX_TEXT);
    return short.length > 0 ? short : list;
  };
  const same = usable.filter((q) => q.sameConcept);
  const candidates = pool(same.length > 0 ? same : usable);
  return candidates[exclude.size % candidates.length];
}

/** Instant, deterministic 0-or-full grade of one pick (the shared objective scorer). */
export function gradeCheckPick(q: CheckQuestion, pickIndex: number): boolean {
  const pick = q.options[pickIndex];
  if (pick === undefined) return false;
  return scoreObjective({ answerKey: q.options[q.correctIndex], studentPick: pick, options: q.options, totalMarks: 1 }).correct;
}
