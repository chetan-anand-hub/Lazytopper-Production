// @vitest-environment node
// PHYS-AUTHORED-INFRA-1 (20 Dec 2026): MCQ answer keys of LazyTopper-authored Class 12 Physics files must not bunch on one letter.
// The Maths rule (../maths/authoredKeyBalance.guard.test.ts, C12-GUARDS-2): in any `*.authored.ts` file with n >= 8 four-option MCQs
// (Assertion-Reason items not counted: their options are a fixed list), no letter keys more than round(0.4 n) - 3 of 8, 4 of 10,
// 5 of 12, 12 of 30. Every authored MCQ also names ONE key: a "(X)" finalAnswer and every "Correct option: (X)" step name the option
// whose text is `answer`. Holds for zero files (no authored rows are committed yet); the self-test proves it bites.
//
// CANDIDATE MODE (authoring lanes, before a PR; the same variable as authoredOriginality.guard.test.ts): C12P_AUTHORED_ROWS=<rows
// folder or file>[,<more>] checks the candidate rows, grouped per chapter as the generator will write them (<chapter>.authored.ts),
// together with that chapter's committed authored rows the candidates do not replace:
//   C12P_AUTHORED_ROWS=/path/to/rows pnpm exec vitest run src/data/questionBanks/class12/physics/authoredKeyBalance.guard.test.ts --maxWorkers=1
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { collectInputs, normaliseRow, parseRowsText, readCurriculum, structuralErrors, toStored } from "../../../../../scripts/c12phys/rowsToTs.mjs";
import { MIN_MCQS, isAuthored, keyBalance, keyReferenceErrors, limitFor } from "./authoredRules";
import type { C12PRow } from "./chapters";

const FILES = import.meta.glob<Record<string, unknown>>(["./*.authored.ts"], { eager: true });
const rowsOf = (mod: Record<string, unknown>) =>
  Object.values(mod).filter(Array.isArray).flat().filter((q): q is C12PRow => typeof q === "object" && q !== null && "id" in q);

const APP = resolve(__dirname, "../../../../..");
/** Candidate rows (generator input format) -> stored rows, plus the generator's structural errors. */
function candidates(paths: string[]) {
  const { chapters } = readCurriculum(APP);
  const aliases = JSON.parse(readFileSync(join(APP, "scripts/c12phys/subtopicAliases.json"), "utf8"));
  const raw = collectInputs(paths).rows.flatMap((f: string) => parseRowsText(readFileSync(f, "utf8"), f).map((r: object) => ({ ...normaliseRow(r, aliases), __file: f })));
  return { errors: structuralErrors(raw, chapters) as string[], rows: raw.map((r: object) => toStored(r)) as C12PRow[] };
}
/** The files to check: the committed *.authored.ts files, or in candidate mode the candidates per chapter plus the committed rows they leave in place. */
export function filesToCheck(committed: Array<{ file: string; rows: C12PRow[] }>, cand: C12PRow[] | null) {
  if (!cand) return committed;
  const ids = new Set(cand.map((r) => r.id));
  const chapters = [...new Set(cand.map((r) => r.topicKey))];
  const kept = committed.filter((f) => !f.rows.some((r) => chapters.includes(r.topicKey)));
  const merged = chapters.map((k) => ({
    file: `${String(k).replace(/^c12-phys-/, "")}.authored.ts (candidate)`,
    rows: [...committed.flatMap((f) => f.rows).filter((r) => r.topicKey === k && !ids.has(r.id)), ...cand.filter((r) => r.topicKey === k)],
  }));
  return [...kept, ...merged];
}
const CAND = process.env.C12P_AUTHORED_ROWS;
const cand = CAND ? candidates(CAND.split(",").map((s) => resolve(s))) : null;

describe("Class 12 Physics authored MCQ key balance", () => {
  const files = filesToCheck(Object.entries(FILES).map(([path, mod]) => ({ file: path.replace(/^\.\//, ""), rows: rowsOf(mod) })), cand?.rows ?? null);
  if (cand) it("CANDIDATE MODE: the rows in $C12P_AUTHORED_ROWS pass the generator's structural checks", () => {
    expect(cand.errors, cand.errors.join("\n")).toEqual([]);
    expect(cand.rows.length).toBeGreaterThan(0);
  });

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
  it("candidate mode: candidates replace their chapter's committed rows by id and are grouped per chapter", () => {
    const r = (id: string, k: string) => ({ id, topicKey: k }) as unknown as C12PRow;
    const committed = [{ file: "ray-optics.authored.ts", rows: [r("C12P-LT-ROP-001", "c12-phys-ray-optics"), r("C12P-LT-ROP-002", "c12-phys-ray-optics")] }, { file: "atoms.authored.ts", rows: [r("C12P-LT-ATM-001", "c12-phys-atoms")] }];
    expect(filesToCheck(committed, null)).toBe(committed);
    const out = filesToCheck(committed, [r("C12P-LT-ROP-002", "c12-phys-ray-optics"), r("C12P-LT-ROP-003", "c12-phys-ray-optics"), r("C12P-LT-CUR-001", "c12-phys-current-electricity")]);
    expect(out.map((f) => [f.file, f.rows.map((x) => x.id)])).toEqual([
      ["atoms.authored.ts", ["C12P-LT-ATM-001"]],
      ["ray-optics.authored.ts (candidate)", ["C12P-LT-ROP-001", "C12P-LT-ROP-002", "C12P-LT-ROP-003"]],
      ["current-electricity.authored.ts (candidate)", ["C12P-LT-CUR-001"]],
    ]);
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
