// @vitest-environment node
// C12-GUARDS-2 (11 Dec 2026): MCQ answer keys must not bunch on one letter.
//
// An examiner found 29 of 30 MCQs in one authored batch keyed (A): a student who always picks (A) scores 97%. The generator
// wrote the correct option first and never shuffled. This guard checks every LazyTopper-authored file (*.authored*.ts) that
// holds at least MIN_MCQS four-option MCQs. Assertion-Reason items are left out (their four options are a fixed, canonical
// list, so their key letter is the verdict, not a position), including A-R items filed with format "MCQ".
//
// Threshold: no letter may key more than round(0.4 · n) of a file's n MCQs.
// Why 40%: a fair spread puts 25% on each letter, and the author chooses the key, so a balanced file is always reachable;
// 40% (1.6 × a fair share) leaves room for the natural lumpiness of small files without letting a "keep it first" habit
// through. In practice that is 3 of 8 (37.5%), 4 of 10, 5 of 12 (41.7%), 12 of 30. The 29-of-30 batch (97%) and the trunk
// outlier matrices.authored2.ts (7 of 12 = 58%, shuffled in this lane) fail; every other trunk file passes. Files with fewer
// than 8 MCQs are too small for a percentage to mean much; AUTHORING_RULES.md asks authors to spread them by hand.
// Also checked for every authored MCQ: the key letter in finalAnswer and in the "Correct option: (X)" step is the letter of
// the option whose text is `answer` — so a shuffle that moves options must remap every reference, mechanically.
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../../predictionTypes";

const FILES = import.meta.glob<Record<string, unknown>>(["./*.authored*.ts"], { eager: true });
export const MIN_MCQS = 8;
export const SHARE = 0.4;
export const limitFor = (n: number) => Math.round(SHARE * n);

const LETTERS = ["A", "B", "C", "D"] as const;
export const isAssertionReason = (q: CanonicalQuestion) =>
  q.format === "Assertion-Reasoning" || /^\s*Assertion/.test(q.questionText ?? "") || (q.options ?? []).some((o) => /\(R\)|Reason/.test(o));
export const isFourOptionMcq = (q: CanonicalQuestion) => q.format === "MCQ" && (q.options ?? []).length === 4 && !isAssertionReason(q);
export const keyLetter = (q: CanonicalQuestion) => {
  const i = (q.options ?? []).indexOf(q.answer ?? "");
  return i >= 0 ? LETTERS[i] : null;
};
/** Letter counts of a file's four-option MCQ keys, and the verdict. */
export function balance(rows: readonly CanonicalQuestion[]) {
  const mcqs = rows.filter(isFourOptionMcq);
  const counts: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  for (const q of mcqs) { const L = keyLetter(q); if (L) counts[L]++; }
  const max = Math.max(...Object.values(counts));
  return { n: mcqs.length, counts, max, ok: mcqs.length < MIN_MCQS || max <= limitFor(mcqs.length) };
}
const rowsOf = (mod: Record<string, unknown>) =>
  Object.values(mod).filter(Array.isArray).flat().filter((q): q is CanonicalQuestion => typeof q === "object" && q !== null && "id" in q);

describe("Class 12 Maths authored MCQ key balance", () => {
  const files = Object.entries(FILES).map(([path, mod]) => ({ file: path.replace(/^\.\//, ""), rows: rowsOf(mod) }));

  it("finds the authored files", () => {
    expect(files.length).toBeGreaterThan(20);
    expect(files.every((f) => f.rows.length > 0 && f.rows.every((q) => q.questionProvenance === "authored"))).toBe(true);
  });

  it(`no letter keys more than round(${SHARE} · n) of a file's n four-option MCQs (files with n ≥ ${MIN_MCQS})`, () => {
    const bad = files.map((f) => ({ f, b: balance(f.rows) })).filter(({ b }) => !b.ok)
      .map(({ f, b }) => `${f.file}: ${b.max} of ${b.n} on one letter (limit ${limitFor(b.n)}) ${JSON.stringify(b.counts)}`);
    expect(bad, bad.join("\n")).toEqual([]);
  });

  it("every authored MCQ's answer is one of its options, and finalAnswer and the 'Correct option' step name that option's letter", () => {
    const bad: string[] = [];
    for (const { rows } of files) for (const q of rows) {
      if (!(q.format === "MCQ" || q.format === "Assertion-Reasoning") || !(q.options ?? []).length) continue;
      const L = keyLetter(q);
      if (!L) { bad.push(`${q.id}: answer is not an option`); continue; }
      const fa = q.finalAnswer ?? "";
      if (!fa.startsWith(`(${L})`)) bad.push(`${q.id}: finalAnswer ${fa.slice(0, 4)} but the key is (${L})`);
      const named = (q.solutionSteps ?? []).flatMap((s) => [...s.matchAll(/Correct option:\s*\(([A-D])\)/g)].map((m) => m[1]));
      if (named.some((x) => x !== L)) bad.push(`${q.id}: a step says Correct option (${named.join(", ")}) but the key is (${L})`);
    }
    expect(bad, bad.join("\n")).toEqual([]);
  });

  it("self-test: the bunched batch fails, a balanced file passes, small files and A-R items are not counted", () => {
    const mcq = (id: string, k: number): CanonicalQuestion =>
      ({ id, format: "MCQ", questionText: "Q", options: ["p", "q", "r", "s"], answer: ["p", "q", "r", "s"][k], finalAnswer: "", solutionSteps: [] }) as unknown as CanonicalQuestion;
    const ar = (id: string): CanonicalQuestion =>
      ({ id, format: "MCQ", questionText: "Assertion (A): … Reason (R): …", options: ["Both (A) and (R) are true …", "b", "c", "d"], answer: "Both (A) and (R) are true …", finalAnswer: "", solutionSteps: [] }) as unknown as CanonicalQuestion;
    const batch = [...Array.from({ length: 29 }, (_, i) => mcq(`A${i}`, 0)), mcq("C0", 2)];
    expect(balance(batch).ok).toBe(false);
    expect(balance(Array.from({ length: 12 }, (_, i) => mcq(`M${i}`, i % 4))).ok).toBe(true);
    expect(balance([0, 0, 0, 0, 0, 1, 2, 3, 1, 2, 3, 1].map((k, i) => mcq(`X${i}`, k))).ok).toBe(true); // 5 of 12
    expect(balance([0, 0, 0, 0, 0, 0, 2, 3, 1, 2, 3, 1].map((k, i) => mcq(`X${i}`, k))).ok).toBe(false); // 6 of 12
    expect(balance([0, 0, 0, 0, 1, 2, 3].map((k, i) => mcq(`S${i}`, k))).ok).toBe(true); // 7 MCQs: not checked
    expect(balance([...[0, 1, 2, 3, 0, 1, 2, 3].map((k, i) => mcq(`B${i}`, k)), ...Array.from({ length: 6 }, (_, i) => ar(`R${i}`))]).n).toBe(8);
    expect([8, 10, 12, 30].map(limitFor)).toEqual([3, 4, 5, 12]);
  });
});
