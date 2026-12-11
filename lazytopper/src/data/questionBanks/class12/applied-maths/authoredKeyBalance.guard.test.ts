// @vitest-environment node
// C12-AMATH-AUTHORED-1 (11 Dec 2026): MCQ answer keys of the Applied Maths (241) authored files must not bunch or form a pattern.
// Adapted from ../maths/authoredKeyBalance.guard.test.ts (same 40% rule, same finalAnswer / "Correct option" check) and tightened
// for this lane's brief: in each authored file, taken in file order over its four-option MCQs (Assertion-Reason items excluded):
//   * no letter keys more than round(0.4 · n) of the file's n MCQs (files with n ≥ 8);
//   * no run longer than 2 (three consecutive MCQs keyed alike);
//   * no cycle: no stretch of 2p keys that repeats a pattern of period p = 2, 3 or 4 (ABAB, ABCABC, ABCDABCD).
// Assertion-Reason rows: every Reason is written TRUE (owner rule), so the key is (A), (B) or (D), never (C); the options are the
// canonical four, in order.
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";

const FILES = import.meta.glob<Record<string, unknown>>(["./*.authored*.ts"], { eager: true });
export const MIN_MCQS = 8;
export const SHARE = 0.4;
export const limitFor = (n: number) => Math.round(SHARE * n);
const LETTERS = ["A", "B", "C", "D"] as const;
const AR_OPTIONS = [
  "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A).",
  "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A).",
  "Assertion (A) is true and Reason (R) is false.",
  "Assertion (A) is false and Reason (R) is true.",
];
export const isAssertionReason = (q: CanonicalQuestion) =>
  q.format === "Assertion-Reasoning" || /^\s*Assertion/.test(q.questionText ?? "") || (q.options ?? []).some((o) => /\(R\)|Reason/.test(o));
export const isFourOptionMcq = (q: CanonicalQuestion) => q.format === "MCQ" && (q.options ?? []).length === 4 && !isAssertionReason(q);
export const keyLetter = (q: CanonicalQuestion) => { const i = (q.options ?? []).indexOf(q.answer ?? ""); return i >= 0 ? LETTERS[i] : null; };
/** Every problem with one file's key sequence (empty = PASS). */
export function keyProblems(keys: readonly string[]): string[] {
  const out: string[] = [];
  const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  for (const k of keys) counts[k]++;
  const max = Math.max(...Object.values(counts));
  if (keys.length >= MIN_MCQS && max > limitFor(keys.length)) out.push(`${max} of ${keys.length} on one letter (limit ${limitFor(keys.length)}) ${JSON.stringify(counts)}`);
  for (let i = 0; i + 2 < keys.length; i++) if (keys[i] === keys[i + 1] && keys[i + 1] === keys[i + 2]) { out.push(`run of 3 at MCQ ${i + 1}: ${keys[i]}${keys[i]}${keys[i]}`); break; }
  for (const p of [2, 3, 4]) {
    for (let i = 0; i + 2 * p <= keys.length; i++) {
      const w = keys.slice(i, i + 2 * p);
      if (new Set(w.slice(0, p)).size > 1 && w.every((k, j) => j < p || k === w[j - p])) { out.push(`cycle of period ${p} at MCQ ${i + 1}: ${w.join("")}`); break; }
    }
  }
  return out;
}
const rowsOf = (mod: Record<string, unknown>) =>
  Object.values(mod).filter(Array.isArray).flat().filter((q): q is CanonicalQuestion => typeof q === "object" && q !== null && "id" in q);

describe("Class 12 Applied Maths (241) authored MCQ key balance", () => {
  const files = Object.entries(FILES).map(([path, mod]) => ({ file: path.replace(/^\.\//, ""), rows: rowsOf(mod) }));
  it("finds the authored files", () => {
    expect(files.length).toBeGreaterThanOrEqual(5);
    expect(files.every((f) => f.rows.length > 0 && f.rows.every((q) => q.questionProvenance === "authored"))).toBe(true);
  });
  it("per file: no letter above 40%, no run longer than 2, no cycle", () => {
    const bad = files.flatMap((f) => keyProblems(f.rows.filter(isFourOptionMcq).map((q) => keyLetter(q) ?? "?")).map((p) => `${f.file}: ${p}`));
    expect(bad, bad.join("\n")).toEqual([]);
  });
  it("every MCQ answer is an option, and finalAnswer and the 'Correct option' step name its letter", () => {
    const bad: string[] = [];
    for (const { rows } of files) for (const q of rows) {
      if (!(q.format === "MCQ" || q.format === "Assertion-Reasoning")) continue;
      const L = keyLetter(q);
      if (!L) { bad.push(`${q.id}: answer is not an option`); continue; }
      if (!(q.finalAnswer ?? "").startsWith(`(${L})`)) bad.push(`${q.id}: finalAnswer does not start with (${L})`);
      const named = (q.solutionSteps ?? []).flatMap((s) => [...s.matchAll(/Correct option:\s*\(([A-D])\)/g)].map((m) => m[1]));
      if (named.length !== 1 || named[0] !== L) bad.push(`${q.id}: 'Correct option' step names (${named.join(", ")}) but the key is (${L})`);
    }
    expect(bad, bad.join("\n")).toEqual([]);
  });
  it("Assertion-Reason rows: canonical options and a key of (A), (B) or (D) — the Reason is always true", () => {
    const bad: string[] = [];
    for (const { rows } of files) for (const q of rows.filter(isAssertionReason)) {
      if (JSON.stringify(q.options) !== JSON.stringify(AR_OPTIONS)) bad.push(`${q.id}: non-canonical A-R options`);
      if (keyLetter(q) === "C") bad.push(`${q.id}: keyed (C), i.e. a false Reason`);
      if (q.isCompetencyBased) bad.push(`${q.id}: an A-R row is never competency-based`);
    }
    expect(bad, bad.join("\n")).toEqual([]);
  });
  it("calibration: a bunched file, a run of three and each cycle fail; the lane's own sequences pass", () => {
    const bunched = keyProblems("AAAAAABDCBCD".split("")); // 6 of 12 on (A) and a run of 3
    expect(bunched.some((p) => p.startsWith("6 of 12")) && bunched.some((p) => p.startsWith("run of 3"))).toBe(true);
    expect(keyProblems("ABDDDCABCADB".split("")).some((p) => p.startsWith("run of 3"))).toBe(true);
    expect(keyProblems("ABABCDCADBDC".split("")).some((p) => p.includes("period 2"))).toBe(true);
    expect(keyProblems("CABCABDDACBD".split("")).some((p) => p.includes("period 3"))).toBe(true);
    expect(keyProblems("ABCDABCDBDAC".split("")).some((p) => p.includes("period 4"))).toBe(true);
    expect(keyProblems("ABDDCBAADDBBCDABCDDBBABCCADACBACCA".split(""))).toEqual([]);
    expect([8, 10, 12, 30].map(limitFor)).toEqual([3, 4, 5, 12]);
  });
});
