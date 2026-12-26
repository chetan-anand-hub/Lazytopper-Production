// @vitest-environment node
// BIO-AUTHOR-1: MCQ keys of LazyTopper-authored Class 12 Biology files do not bunch on one letter (the Maths and Physics rule, whose
// self-test is ../physics/authoredKeyBalance.guard.test.ts), and a student cannot find the key by its length.
import { describe, expect, it } from "vitest";
import type { C12PRow } from "../physics/chapters";
import { isFourOptionMcq, keyBalance, limitFor, MIN_MCQS } from "../physics/authoredRules";
import { isAuthored } from "./authoredRules";
import type { C12BRow } from "./chapters";

const FILES = import.meta.glob<Record<string, unknown>>("./*.authored.ts", { eager: true });
const files = Object.entries(FILES).map(([path, mod]) => ({ file: path, rows: Object.values(mod).filter(Array.isArray).flat() as C12BRow[] }));
const engine = (rows: C12BRow[]) => rows as unknown as C12PRow[];
/** MCQs whose key is longer than every other option by a quarter or more. */
export const longKeys = (rows: C12BRow[]): string[] =>
  rows.filter((q) => isFourOptionMcq(q as unknown as C12PRow)).filter((q) => q.options!.every((o) => o === q.answer || q.answer!.length >= 1.25 * o.length)).map((q) => q.id);

describe("Class 12 Biology authored MCQ keys", () => {
  it("every *.authored.ts file holds authored rows only", () => {
    expect(files.filter((f) => !f.rows.length || !f.rows.every(isAuthored)).map((f) => f.file)).toEqual([]);
  });
  it(`no letter keys more than round(0.4 n) of a file's n MCQs (n >= ${MIN_MCQS})`, () => {
    const bad = files.map((f) => ({ f, b: keyBalance(engine(f.rows)) })).filter(({ b }) => !b.ok).map(({ f, b }) => `${f.file}: ${b.max} of ${b.n} on one letter (limit ${limitFor(b.n)})`);
    expect(bad).toEqual([]);
  });
  it("the key is clearly the longest option in at most a quarter of a file's MCQs", () => {
    const bad = files.filter((f) => longKeys(f.rows).length > f.rows.filter((q) => isFourOptionMcq(q as unknown as C12PRow)).length / 4).map((f) => `${f.file}: ${longKeys(f.rows).join(", ")}`);
    expect(bad).toEqual([]);
    const q = (answer: string) => ({ format: "MCQ", id: "x", questionText: "Q", options: ["short", "brief", "small", answer], answer }) as unknown as C12BRow;
    expect(longKeys([q("tiny!"), q("a much longer option")])).toHaveLength(1);
  });
});
