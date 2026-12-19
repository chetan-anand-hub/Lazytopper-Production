// @vitest-environment node
// Class 12 Chemistry (043) bank guards (CHEM-INFRA-1), adapted from ../applied-maths/index.test.ts. Empty-tolerant: every rule
// holds for an empty bank, and the self-tests prove each rule bites before content arrives.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { canonicalQuestionBank } from "../../../canonicalQuestionBank";
import { class12MathsBank } from "../maths/index";
import { class12AppliedMathsBank } from "../applied-maths/index";
import { CHAPTER_CODES, PIN_NOTES } from "../../../../../scripts/c12chem/rowsToTs.mjs";
import { C12_CHEM_CHAPTERS, C12_CHEM_PIN_NOTES, C12_CHEM_PRINTED_SECTION, C12_CHEM_STORED_SECTION, type C12CRow } from "./chapters";
import { CLASS12_CHEM_FIGURE_VISUALS, getClass12ChemFiguresForQuestion } from "../../../figures/class12ChemistryFigureVisuals";
import { checkC12CRows, stepMark } from "./guards";
import { class12ChemistryBank } from "./index";

const PUBLIC = resolve(__dirname, "../../../../../public");

/** Non-test source files under src/ that import this bank folder (only the Class 12 Test Series may, later). */
function servedImporters(): string[] {
  const SRC = resolve(__dirname, "../../../..");
  const hits: string[] = [];
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) { if (n !== "node_modules") walk(p); continue; }
      if (!/\.(ts|tsx)$/.test(n) || /\.(test|spec)\.tsx?$/.test(n)) continue;
      if (p.startsWith(resolve(__dirname))) continue;
      if (p.startsWith(join(SRC, "lib", "testSeriesC12"))) continue;
      // BANK-LEAN-1: the figure bindings live outside this folder (src/data/figures/class12ChemistryFigureVisuals.ts), so EVERY
      // import of this folder from outside it is a hit - the registry included.
      if (/(?:from|import\()\s*["'][^"']*class12\/chemistry/.test(readFileSync(p, "utf8"))) hits.push(relative(SRC, p));
    }
  };
  walk(SRC);
  return hits;
}

const good = (o: Partial<C12CRow> = {}): C12CRow => ({
  id: "C12C-SQP-2026-27-20", classLevel: "12", subject: "Chemistry", topicKey: "c12-chem-electrochemistry", subtopic: "Nernst equation",
  section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying", questionText: "q",
  solutionSteps: ["[1 mark] a", "[½ mark] b", "[½ mark] c"], ...o,
});

describe("Class 12 Chemistry (043) bank guards", () => {
  it("the bank passes every guard (empty-tolerant)", () => {
    expect(checkC12CRows(class12ChemistryBank)).toEqual([]);
  });
  it("isolation: no served file imports this bank; 0 C12C rows in the Class 10, 041 and 241 banks", () => {
    expect(servedImporters()).toEqual([]);
    expect(canonicalQuestionBank.filter((q) => q.id.startsWith("C12C-") || q.topicKey.startsWith("c12-chem-")).length).toBe(0);
    expect(class12MathsBank.some((q) => q.id.startsWith("C12C-"))).toBe(false);
    expect(class12AppliedMathsBank.some((q) => q.id.startsWith("C12C-"))).toBe(false);
    expect(class12ChemistryBank.every((q) => q.id.startsWith("C12C-") && q.topicKey.startsWith("c12-chem-") && q.subject === "Chemistry")).toBe(true);
    // Owner ruling 19 Dec 2026: Chemistry / Physics / Biology are Class 11/12 subjects only; no Class 10 row ever carries one.
    const C12_SUBJECTS = new Set<string>(["Chemistry", "Physics", "Biology"]);
    expect(canonicalQuestionBank.filter((q) => C12_SUBJECTS.has(q.subject)).map((q) => q.id)).toEqual([]);
    expect(canonicalQuestionBank.every((q) => q.subject === "Maths" || q.subject === "Science")).toBe(true);
  });
  it("chapters: 10 keys, the generator's code table equals chapters.ts, D/E maps are inverse", () => {
    expect(Object.keys(C12_CHEM_CHAPTERS)).toHaveLength(10);
    expect(Object.fromEntries(Object.values(C12_CHEM_CHAPTERS).map((c) => [c.key, [...c.codes]]))).toEqual(CHAPTER_CODES);
    expect([...C12_CHEM_PIN_NOTES]).toEqual(PIN_NOTES);
    for (const [printed, stored] of Object.entries(C12_CHEM_STORED_SECTION)) expect(C12_CHEM_PRINTED_SECTION[stored]).toBe(printed);
  });
  it("figures: every requiresDiagram row is bound; every binding is a row; manifest == bindings; sha256, viewBox, no colours", () => {
    const ids = new Set(class12ChemistryBank.map((q) => q.id));
    expect(class12ChemistryBank.filter((q) => q.requiresDiagram && getClass12ChemFiguresForQuestion(q.id).length === 0).map((q) => q.id)).toEqual([]);
    expect(CLASS12_CHEM_FIGURE_VISUALS.filter((f) => !ids.has(String(f.questionId))).map((f) => f.questionId)).toEqual([]);
    const manifest = JSON.parse(readFileSync(join(PUBLIC, "figures/c12-chem/manifest.json"), "utf8")) as { entries: { rowId: string; kind: string; file: string; sha256: string | null }[] };
    expect(manifest.entries.map((e) => `${e.rowId} ${e.file}`).sort()).toEqual(CLASS12_CHEM_FIGURE_VISUALS.map((f) => `${f.questionId} ${f.filePath}`).sort());
    for (const e of manifest.entries) {
      const abs = join(PUBLIC, e.file);
      expect(existsSync(abs), e.file).toBe(true);
      const buf = readFileSync(abs);
      expect(createHash("sha256").update(buf).digest("hex"), e.file).toBe(e.sha256);
      if (e.file.endsWith(".svg")) {
        const svg = buf.toString("utf8");
        expect(svg, e.file).toMatch(/viewBox=/);
        expect(svg, e.file).not.toMatch(/<script|\son[a-z]+\s*=|javascript:|(?:xlink:)?href\s*=\s*["'](?!#)/i);
        expect(buf.length, e.file).toBeLessThanOrEqual(60_000);
        if (e.kind === "structure")
          expect(new Set((svg.match(/#[0-9A-Fa-f]{6}\b/g) ?? []).map((c) => c.toUpperCase())), e.file).toEqual(new Set(["#14213D", "#FFFFFF"]));
      }
    }
    expect(getClass12ChemFiguresForQuestion(undefined)).toEqual([]);
  });
  it("self-test: a valid row passes and each rule rejects its violation", () => {
    expect(stepMark("[½ mark] x")).toBe(0.5);
    expect(stepMark("[1½ marks] x")).toBe(1.5);
    expect(stepMark("[0.5 mark] x")).toBe(0.5);
    expect(stepMark("no prefix")).toBeNull();
    expect(checkC12CRows([good()])).toEqual([]);
    expect(checkC12CRows([good({ classLevel: undefined })])).toHaveLength(1);
    expect(checkC12CRows([good({ subject: "Maths" })])).toHaveLength(1);
    expect(checkC12CRows([good({ subject: "Science" })])).toHaveLength(1);
    expect(checkC12CRows([good({ topicKey: "c12-chem-solid-state" })])).toHaveLength(1);
    expect(checkC12CRows([good({ subtopic: "Colloids" })])).toHaveLength(2); // not IN, and banned
    expect(checkC12CRows([good({ id: "C12M-PYQ-2024-65-1-1-3" })])).toHaveLength(1);
    expect(checkC12CRows([good(), good()])).toHaveLength(1);
    expect(checkC12CRows([{ ...good(), duplicateOf: "C12C-SQP-2026-27-19" } as C12CRow])).toHaveLength(1);
    expect(checkC12CRows([good({ section: "C" })])).toHaveLength(1);
    expect(checkC12CRows([good({ solutionSteps: ["[1 mark] a"] })])).toHaveLength(1);
    expect(checkC12CRows([good({ solutionSteps: ["[1 mark] a", "b"] })])).toHaveLength(2);
    expect(checkC12CRows([good({ competencyVerified: true })])).toHaveLength(1);
    expect(checkC12CRows([good({ pyqYear: "2025" })])).toHaveLength(1);
    expect(checkC12CRows([good({ id: "C12C-PYQ-2025-56-1-1-07" })])).toHaveLength(2);
    expect(checkC12CRows([good({ id: "C12C-PYQ-2025-56-1-1-07", pyqYear: "2025", pyqSet: "56/1/1" })])).toEqual([]);
    expect(checkC12CRows([good({ id: "C12C-PYQ-2024-COMPTT-56-C-1-12B", pyqYear: "2024", pyqSet: "56/C/1" })])).toEqual([]);
    expect(checkC12CRows([good({ id: "C12C-PYQ-2025-COMPTT-56S1-2", pyqYear: "2025", pyqSet: "56/S/1" })])).toEqual([]);
    expect(checkC12CRows([good({ id: "C12C-PYQ-2025-56-1-1-07", pyqYear: "2025", pyqSet: "56-1-1" })])).toHaveLength(1); // dash form
    expect(checkC12CRows([good({ id: "C12C-PYQ-2025-56-1-1-07", pyqYear: "2025", pyqSet: "56/2/1" })])).toHaveLength(1);
    for (const id of ["C12C-CBQ-V2-21", "C12C-CBQ-V2-145-146", "C12C-CBQ-QB-9", "C12C-CFPQ-3-12", "C12C-CASE-4A", "C12C-PQ-7", "C12C-NCERT-1-ex-10", "C12C-NCERT-10-in-3", "C12C-NCERT-2-eg-4", "C12C-EXEMP-1-ar-52", "C12C-EXEMP-12-sa-7"])
      expect(checkC12CRows([good({ id })]), id).toEqual([]);
    expect(checkC12CRows([good({ id: "C12C-NCERT-1-zz-2" })])).toHaveLength(1);
    const mcq = { section: "A", marks: 1, format: "MCQ" as const, solutionSteps: ["[1 mark] a"], options: ["1", "2", "3", "4"] };
    expect(checkC12CRows([good({ ...mcq, answer: "2" })])).toEqual([]);
    expect(checkC12CRows([good({ ...mcq, answer: "5" })])).toHaveLength(1);
    expect(checkC12CRows([good({ ...mcq, options: ["1", "2"], answer: "2" })])).toHaveLength(1);
    // stored letters: E = 4-mark case-based, D = 5-mark long answer
    expect(checkC12CRows([good({ section: "E", marks: 4, format: "Case-Based", solutionSteps: ["[4 marks] a"] })])).toEqual([]);
    expect(checkC12CRows([good({ section: "D", marks: 5, format: "Long", solutionSteps: ["[5 marks] a"] })])).toEqual([]);
    // CHEM-CONTENT-2: a 5-mark case study must carry pinEligible false + pinNote "case-5-mark" (no 5-mark case slot on a 2026-27 paper)
    const case5 = { section: "D", marks: 5, format: "Case-Based" as const, solutionSteps: ["[5 marks] a"] };
    expect(checkC12CRows([good({ ...case5, pinEligible: false, pinNote: "case-5-mark" })])).toEqual([]);
    expect(checkC12CRows([good(case5)])).toHaveLength(1);
    expect(checkC12CRows([good({ ...case5, pinEligible: false, pinNote: "internal-choice" })])).toHaveLength(1);
    // pinEligible: only false, always with a known pinNote; never a pinNote alone; case-5-mark only on a 5-mark case
    expect(checkC12CRows([good({ pinEligible: false, pinNote: "internal-choice" })])).toEqual([]);
    expect(checkC12CRows([good({ pinEligible: false })])).toHaveLength(1);
    expect(checkC12CRows([good({ pinEligible: true as unknown as false, pinNote: "internal-choice" })])).toHaveLength(2);
    expect(checkC12CRows([good({ pinNote: "internal-choice" })])).toHaveLength(1);
    expect(checkC12CRows([good({ pinEligible: false, pinNote: "case-5-mark" })])).toHaveLength(1);
    // thin-5-mark (CHEM-PAPERS-1): only on a 5-mark long answer
    const long5 = { section: "D", marks: 5, format: "Long" as const, solutionSteps: ["[5 marks] a"] };
    expect(checkC12CRows([good({ ...long5, pinEligible: false, pinNote: "thin-5-mark" })])).toEqual([]);
    expect(checkC12CRows([good({ pinEligible: false, pinNote: "thin-5-mark" })])).toHaveLength(1);
    // internal choice printed inside one stem must be kept off the papers
    const choice = "Attempt any five of the following : (a) x (b) y";
    expect(checkC12CRows([good({ questionText: choice })])).toHaveLength(1);
    expect(checkC12CRows([good({ questionText: choice, pinEligible: false, pinNote: "internal-choice" })])).toEqual([]);
    expect(checkC12CRows([good({ questionText: "Predict the products : (any two) (i) a (ii) b (iii) c" })])).toHaveLength(1);
    expect(checkC12CRows([good({ questionText: "What are the consequences (any two) of lanthanoid contraction ?" })])).toEqual([]);
    // variantFamily is checked on every row (near-duplicate official rows share one)
    expect(checkC12CRows([good({ variantFamily: "NEAR-PYQ-2022-56-1-2-11B" })])).toEqual([]);
    expect(checkC12CRows([good({ variantFamily: " " })])).toHaveLength(1);
    expect(checkC12CRows([good({ section: "A", marks: 1, format: "VSA", solutionSteps: ["[1 mark] a"] })])).toEqual([]);
    expect(checkC12CRows([good({ section: "D", marks: 4, format: "Case-Based", solutionSteps: ["[4 marks] a"] })])).toHaveLength(1);
    // authored rows
    const lt = (o: Partial<C12CRow> = {}) => good({ id: "C12C-LT-ELC-001", variantFamily: "ELC-x", ...o });
    expect(checkC12CRows([lt()])).toEqual([]);
    expect(checkC12CRows([lt({ id: "C12C-LT-SOL-001" })])).toHaveLength(1);
    expect(checkC12CRows([lt({ id: "C12C-LT-DGM-ELC-004B" })])).toEqual([]);
    expect(checkC12CRows([lt({ id: "C12C-LT-AKC-001", topicKey: "c12-chem-aldehydes-ketones-carboxylic-acids", subtopic: "Nucleophilic addition reactions" })])).toEqual([]);
    expect(checkC12CRows([lt({ id: "C12C-LT-ELC-1" })])).toHaveLength(1);
    expect(checkC12CRows([lt({ variantFamily: "" })])).toHaveLength(1);
    expect(checkC12CRows([lt({ variantFamily: undefined })])).toEqual([]); // optional, as in Class 12 Maths
    expect(checkC12CRows([lt({ ...mcq, format: "Assertion-Reasoning", answer: "1", isCompetencyBased: true })])).toHaveLength(1);
  });
});
