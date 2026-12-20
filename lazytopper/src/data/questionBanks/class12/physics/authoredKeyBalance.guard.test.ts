// @vitest-environment node
// PHYS-AUTHORED-INFRA-1 (20 Dec 2026): MCQ answer keys of LazyTopper-authored Class 12 Physics files must not bunch on one letter.
// The Maths rule (../maths/authoredKeyBalance.guard.test.ts, C12-GUARDS-2): in any `*.authored.ts` file with n >= 8 four-option MCQs
// (Assertion-Reason items not counted: their options are a fixed list), no letter keys more than round(0.4 n) - 3 of 8, 4 of 10,
// 5 of 12, 12 of 30. Every authored MCQ also names ONE key: a "(X)" finalAnswer and every "Correct option: (X)" step name the option
// whose text is `answer`. Holds for zero files (no authored rows are committed yet); the self-test proves it bites.
import { describe, expect, it } from "vitest";
import { MIN_MCQS, isAuthored, keyBalance, keyReferenceErrors, limitFor } from "./authoredRules";
import type { C12PRow } from "./chapters";

const FILES = import.meta.glob<Record<string, unknown>>(["./*.authored.ts"], { eager: true });
const rowsOf = (mod: Record<string, unknown>) =>
  Object.values(mod).filter(Array.isArray).flat().filter((q): q is C12PRow => typeof q === "object" && q !== null && "id" in q);

describe("Class 12 Physics authored MCQ key balance", () => {
  const files = Object.entries(FILES).map(([path, mod]) => ({ file: path.replace(/^\.\//, ""), rows: rowsOf(mod) }));

  it("every *.authored.ts file holds authored rows only (C12P-LT- ids)", () => {
    expect(files.filter((f) => !f.rows.length || !f.rows.every(isAuthored)).map((f) => f.file)).toEqual([]);
  });
  it(`no letter keys more than round(0.4 n) of a file's n four-option MCQs (files with n >= ${MIN_MCQS})`, () => {
    const bad = files.map((f) => ({ f, b: keyBalance(f.rows) })).filter(({ b }) => !b.ok)
      .map(({ f, b }) => `${f.file}: ${b.max} of ${b.n} on one letter (limit ${limitFor(b.n)}) ${JSON.stringify(b.counts)}`);
    expect(bad, bad.join("\n")).toEqual([]);
  });
  it("every authored MCQ names one key (answer is an option; finalAnswer and 'Correct option' steps agree)", () => {
    const bad = files.flatMap((f) => keyReferenceErrors(f.rows));
    expect(bad, bad.join("\n")).toEqual([]);
  });
  it("self-test: a bunched file fails, a balanced file passes; small files and A-R items are not counted; a wrong key reference fails", () => {
    const mcq = (id: string, k: number): C12PRow =>
      ({ id, format: "MCQ", questionText: "Q", options: ["p", "q", "r", "s"], answer: ["p", "q", "r", "s"][k], finalAnswer: ["p", "q", "r", "s"][k], solutionSteps: [] }) as unknown as C12PRow;
    const ar = (id: string): C12PRow =>
      ({ id, format: "Assertion-Reasoning", questionText: "Assertion (A): … Reason (R): …", options: ["Both (A) and (R) are true …", "b", "c", "d"], answer: "b", finalAnswer: "b", solutionSteps: [] }) as unknown as C12PRow;
    expect(keyBalance([...Array.from({ length: 29 }, (_, i) => mcq(`C12P-LT-CUR-${i}`, 0)), mcq("C12P-LT-CUR-99", 2)]).ok).toBe(false);
    expect(keyBalance(Array.from({ length: 12 }, (_, i) => mcq(`M${i}`, i % 4))).ok).toBe(true);
    expect(keyBalance([0, 0, 0, 0, 0, 1, 2, 3, 1, 2, 3, 1].map((k, i) => mcq(`X${i}`, k))).ok).toBe(true); // 5 of 12
    expect(keyBalance([0, 0, 0, 0, 0, 0, 2, 3, 1, 2, 3, 1].map((k, i) => mcq(`X${i}`, k))).ok).toBe(false); // 6 of 12
    expect(keyBalance([0, 0, 0, 0, 1, 2, 3].map((k, i) => mcq(`S${i}`, k))).ok).toBe(true); // 7 MCQs: not checked
    expect(keyBalance([...[0, 1, 2, 3, 0, 1, 2, 3].map((k, i) => mcq(`B${i}`, k)), ...Array.from({ length: 6 }, (_, i) => ar(`R${i}`))]).n).toBe(8);
    expect([8, 10, 12, 30].map(limitFor)).toEqual([3, 4, 5, 12]);
    const ok = mcq("C12P-LT-ROP-001", 2);
    expect(keyReferenceErrors([ok])).toEqual([]);
    expect(keyReferenceErrors([{ ...ok, finalAnswer: "(B) r" }])).toHaveLength(1);
    expect(keyReferenceErrors([{ ...ok, solutionSteps: ["[1 mark] … Correct option: (A)"] }])).toHaveLength(1);
    expect(keyReferenceErrors([{ ...ok, answer: "z" }])).toHaveLength(1);
  });
});
