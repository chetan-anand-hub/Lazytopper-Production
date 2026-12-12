// @vitest-environment node
// Class 12 Applied Mathematics (241) bank guards (C12-AMATH-OFFICIAL-1), adapted from ../maths/index.test.ts.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { canonicalQuestionBank } from "../../../canonicalQuestionBank";
import type { CanonicalQuestion } from "../../../predictionTypes";
import { class12MathsBank } from "../maths/index";
import { C12_AMATH_CHAPTERS } from "./chapters";
import { class12AppliedMathsBank } from "./index";
import { C12A_KEY_CORRECTIONS, C12A_SELF_WRITTEN_SCHEME } from "./schemeProvenance";

const SECTION_MARKS: Record<string, number> = { A: 1, B: 2, C: 3, D: 5, E: 4 };
const STEP = /^\s*\[(\d+(?:\.\d+)?)\s*marks?\]/i;
const ID = /^C12A-(?:PYQ-20(?:2[2-6])(?:-COMPTT)?-465(?:-SET4)?(?:-[CS7])?|SQP-20\d\d-\d\d(?:-Term[12]|-VIC)?)-\d{1,2}[AB]?$/;
// C12-AMATH-AUTHORED-1: LazyTopper-authored rows (*.authored.ts).
const AUTHORED_ID = /^C12A-LT-(?:PSF|EMI|LPP|DET|TS|INF|NP|MOD|MAT|POI|PD|DE|NI|BIN|NRM|CAGR|DEP|ALG|BND|AOD|INT|AOI|DIF)-\d{3}$/; // -2 adds NP, MOD, MAT, POI, PD, DE; -3 lane B adds NI, BIN, NRM, CAGR, DEP, ALG, BND; lane A adds AOD, INT, AOI, DIF
// Board papers with no official marking scheme staged: their steps are LazyTopper's and must be declared.
const NO_SCHEME = /^C12A-PYQ-(?:2022-COMPTT|2023-COMPTT)-/;

/** Every 241 bank rule, as a pure function so the self-test below can prove each one bites. */
export function checkC12ARows(rows: readonly CanonicalQuestion[]): string[] {
  const errs: string[] = [];
  const seen = new Set<string>();
  for (const q of rows) {
    const at = q.id;
    if (q.classLevel !== "12") errs.push(`${at}: classLevel must be "12"`);
    if (q.subject !== "Maths") errs.push(`${at}: subject must be "Maths"`);
    const ch = C12_AMATH_CHAPTERS[q.topicKey];
    if (!ch) errs.push(`${at}: topicKey ${q.topicKey} not a 241 chapter key`);
    else if (!ch.subtopics.includes(q.subtopic)) errs.push(`${at}: subtopic "${q.subtopic}" not in ${q.topicKey}`);
    const authored = q.questionProvenance === "authored" || q.origin === "lt-generated" || q.id.startsWith("C12A-LT-");
    if (authored) {
      if (!AUTHORED_ID.test(q.id)) errs.push(`${at}: an authored id must be C12A-LT-<PSF|EMI|LPP|DET|TS|INF|NP|MOD|MAT|POI|PD|DE|NI|BIN|NRM|CAGR|DEP|ALG|BND|AOD|INT|AOI|DIF>-NNN`);
      if (q.origin !== "lt-generated" || q.questionProvenance !== "authored") errs.push(`${at}: authored rows carry origin "lt-generated" and questionProvenance "authored"`);
      if (!q.shapedFrom || !ID.test(String(q.shapedFrom)) || q.modelledOn !== `Class 12 Applied Maths official bank row ${q.shapedFrom}`)
        errs.push(`${at}: shapedFrom must be an official 241 id and modelledOn must name it`);
      const fam = (q as CanonicalQuestion & { variantFamily?: unknown }).variantFamily;
      if (typeof fam !== "string" || fam.trim() === "") errs.push(`${at}: authored rows carry a variantFamily`);
      if (q.format === "Assertion-Reasoning" && q.isCompetencyBased) errs.push(`${at}: an A-R row is never flagged competency-based`);
    } else if (!ID.test(q.id)) errs.push(`${at}: id must be C12A-PYQ-<year>[-COMPTT]-<set>-<qno> or C12A-SQP-<session>-<qno>`);
    if (seen.has(q.id)) errs.push(`${at}: duplicate id`);
    seen.add(q.id);
    const want = SECTION_MARKS[q.section];
    if (want === undefined) errs.push(`${at}: section ${q.section} not A-E`);
    else if (q.marks !== want) errs.push(`${at}: section ${q.section} expects ${want} mark(s), has ${q.marks}`);
    if (q.section === "A" && !(q.format === "MCQ" || q.format === "Assertion-Reasoning")) errs.push(`${at}: section A must be MCQ/AR`);
    if (q.section === "E" && q.format !== "Case-Based") errs.push(`${at}: section E must be Case-Based`);
    if (q.competencyVerified !== undefined) errs.push(`${at}: competencyVerified is set only by a verification lane`);
    if (!q.solutionSteps?.length) errs.push(`${at}: no solutionSteps`);
    else {
      let sum = 0;
      for (const s of q.solutionSteps) {
        const m = STEP.exec(s);
        if (!m) errs.push(`${at}: step without [N mark] prefix`);
        else sum += Number(m[1]);
      }
      if (sum !== q.marks) errs.push(`${at}: step marks sum ${sum} != marks ${q.marks}`);
    }
    if (q.id.startsWith("C12A-LT-")) {
      if (q.pyqYear !== undefined || q.pyqSet !== undefined) errs.push(`${at}: an authored row carries no PYQ tag`);
    } else if (q.id.startsWith("C12A-PYQ-")) {
      if (!/^20\d\d$/.test(q.pyqYear ?? "") || !q.id.includes(`-${q.pyqYear}-`)) errs.push(`${at}: pyqYear must be the paper's year`);
      if (!/^465(?:-SET4)?(?:-[CS7])?$/.test(q.pyqSet ?? "")) errs.push(`${at}: pyqSet must be the 465 paper code`);
    } else if (q.pyqYear !== undefined || q.pyqSet !== undefined) errs.push(`${at}: SQP rows carry no board year/set`);
    if (q.section === "A") {
      if (q.options?.length !== 4) errs.push(`${at}: section A needs 4 options`);
      else if (!q.options.includes(q.answer ?? "")) errs.push(`${at}: answer not among options`);
    }
  }
  return errs;
}

const good = (o: Partial<CanonicalQuestion> = {}): CanonicalQuestion => ({
  id: "C12A-SQP-2026-27-21", subject: "Maths", topicKey: "c12-amath-emi", subtopic: "EMI: flat-rate method",
  section: "B", marks: 2, format: "VSA", difficulty: "Medium", bloomSkill: "Applying", questionText: "q", classLevel: "12",
  solutionSteps: ["[1 mark] a", "[1 mark] b"], ...o,
});

/** Non-test source files anywhere under src/ that import the 241 bank folder (it must be imported by tests only). */
function servedImporters(): string[] {
  const SRC = resolve(__dirname, "../../../..");
  const hits: string[] = [];
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) { if (n !== "node_modules") walk(p); continue; }
      if (!/\.(ts|tsx)$/.test(n) || /\.(test|spec)\.tsx?$/.test(n)) continue;
      if (p.startsWith(resolve(__dirname))) continue;
      // Owner ruling 12 Dec 2026: the Class 12 Test Series (its own catalogue, never canonicalQuestionBank) serves these rows.
      if (p.startsWith(join(SRC, "lib", "testSeriesC12"))) continue;
      if (/class12\/applied-maths/.test(readFileSync(p, "utf8"))) hits.push(relative(SRC, p));
    }
  };
  walk(SRC);
  return hits;
}

describe("Class 12 Applied Maths (241) bank guards", () => {
  it("the bank passes every guard", () => {
    expect(checkC12ARows(class12AppliedMathsBank)).toEqual([]);
    expect(class12AppliedMathsBank.length).toBeGreaterThan(0);
  });
  it("isolation: no served file imports this bank; no 241 row in the Class 10 or 041 banks", () => {
    expect(servedImporters()).toEqual([]);
    expect(canonicalQuestionBank.some((q) => q.id.startsWith("C12A-") || q.topicKey.startsWith("c12-amath-"))).toBe(false);
    expect(class12MathsBank.some((q) => q.id.startsWith("C12A-") || q.topicKey.startsWith("c12-amath-"))).toBe(false);
    expect(class12AppliedMathsBank.every((q) => q.topicKey.startsWith("c12-amath-") && q.id.startsWith("C12A-"))).toBe(true);
  });
  it("authored rows: every shapedFrom is a real official 241 row of the same chapter", () => {
    const byId = new Map(class12AppliedMathsBank.map((q) => [q.id, q]));
    const bad = class12AppliedMathsBank
      .filter((q) => q.id.startsWith("C12A-LT-"))
      .filter((q) => { const t = byId.get(String(q.shapedFrom)); return !t || t.id.startsWith("C12A-LT-") || t.topicKey !== q.topicKey; })
      .map((q) => `${q.id} -> ${q.shapedFrom}`);
    expect(bad).toEqual([]);
    expect(class12AppliedMathsBank.filter((q) => q.id.startsWith("C12A-LT-")).length).toBeGreaterThan(0);
  });
  it("scheme provenance: every no-scheme row is declared, and each declared id is a bank row", () => {
    const ids = new Set(class12AppliedMathsBank.map((q) => q.id));
    const declared = Object.keys(C12A_SELF_WRITTEN_SCHEME);
    expect(declared.filter((id) => !ids.has(id))).toEqual([]);
    expect(class12AppliedMathsBank.filter((q) => NO_SCHEME.test(q.id) && !(q.id in C12A_SELF_WRITTEN_SCHEME)).map((q) => q.id)).toEqual([]);
    expect(declared.filter((id) => !NO_SCHEME.test(id))).toEqual([]);
    expect(Object.keys(C12A_KEY_CORRECTIONS).filter((id) => !ids.has(id))).toEqual([]);
  });
  it("self-test: a valid row passes and each rule rejects its violation", () => {
    expect(checkC12ARows([good()])).toEqual([]);
    expect(checkC12ARows([good({ classLevel: undefined })])).toHaveLength(1);
    expect(checkC12ARows([good({ topicKey: "c12-math-matrices" })])).toHaveLength(1);
    expect(checkC12ARows([good({ subtopic: "Annuities" })])).toHaveLength(1);
    expect(checkC12ARows([good({ id: "C12M-PYQ-2024-65-1-1-3" })])).toHaveLength(1);
    expect(checkC12ARows([good(), good()])).toHaveLength(1);
    expect(checkC12ARows([good({ section: "C" })])).toHaveLength(1);
    expect(checkC12ARows([good({ solutionSteps: ["[1 mark] a"] })])).toHaveLength(1);
    expect(checkC12ARows([good({ competencyVerified: true })])).toHaveLength(1);
    expect(checkC12ARows([good({ pyqYear: "2026" })])).toHaveLength(1);
    expect(checkC12ARows([good({ id: "C12A-PYQ-2026-465-21" })])).toHaveLength(2); // a PYQ row without year/set
    expect(checkC12ARows([good({ section: "A", marks: 1, format: "MCQ", solutionSteps: ["[1 mark] a"], options: ["1", "2", "3", "4"], answer: "5" })])).toHaveLength(1);
    // authored rows (C12-AMATH-AUTHORED-1)
    const lt = (o: Partial<CanonicalQuestion> = {}) =>
      ({ ...good({ id: "C12A-LT-EMI-001", origin: "lt-generated", questionProvenance: "authored", shapedFrom: "C12A-PYQ-2026-465-25", modelledOn: "Class 12 Applied Maths official bank row C12A-PYQ-2026-465-25", ...o }), variantFamily: "EMI-x" }) as CanonicalQuestion;
    expect(checkC12ARows([lt()])).toEqual([]);
    expect(checkC12ARows([lt({ id: "C12A-LT-EMI-1" })])).toHaveLength(1);
    expect(checkC12ARows([lt({ origin: undefined })])).toHaveLength(1);
    expect(checkC12ARows([lt({ shapedFrom: "C12A-LT-EMI-002", modelledOn: "Class 12 Applied Maths official bank row C12A-LT-EMI-002" })])).toHaveLength(1);
    expect(checkC12ARows([{ ...lt(), variantFamily: "" } as CanonicalQuestion])).toHaveLength(1);
    expect(checkC12ARows([lt({ pyqYear: "2026" })])).toHaveLength(1);
    expect(checkC12ARows([lt({ section: "A", marks: 1, format: "Assertion-Reasoning", solutionSteps: ["[1 mark] a"], options: ["1", "2", "3", "4"], answer: "1", isCompetencyBased: true })])).toHaveLength(1);
  });
});
