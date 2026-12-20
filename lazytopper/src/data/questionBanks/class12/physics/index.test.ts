// @vitest-environment node
// Class 12 Physics (042) bank guards (PHYS-INFRA-1), the Physics twin of ../chemistry/index.test.ts. Rules: ./guards.ts. Every rule
// holds for an empty bank, and the self-tests prove each rule bites.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { canonicalQuestionBank } from "../../../canonicalQuestionBank";
import { class12MathsBank } from "../maths/index";
import { class12ChemistryBank } from "../chemistry/index";
import { C12_FM_MAX_PAPERS_PER_ROW, C12_FM_MIN_CBQ_MARKS_OF } from "../../../../lib/testSeriesC12/c12Catalogue";
import { CLASS12_PHYSICS } from "../../../../curriculum/class12Physics";
import { CLASS12_PHYSICS_BANNED_SUBTOPICS } from "../../../../curriculum/class12PhysicsBanned";
import {
  CHAPTER_CODES,
  MAX_PAPERS_PER_ROW,
  PHYS_MIN_CBQ_MARKS,
  MULTI_KEY_SEP,
  PIN_NOTES,
  bankFileRows,
  cbqCapacity,
  findDuplicates,
  KEY_NOTE_PREFIX,
  LEGACY_BEFORE,
  numbersOf,
  readCurriculum,
} from "../../../../../scripts/c12phys/rowsToTs.mjs";
import {
  C12_PHYS_CHAPTERS,
  C12_PHYS_MIN_CBQ_MARKS,
  C12_PHYS_MULTI_KEY_SEP,
  C12_PHYS_PIN_NOTES,
  C12_PHYS_PRINTED_SECTION,
  C12_PHYS_STORED_SECTION,
  type C12PRow,
} from "./chapters";
import { CLASS12_PHYS_FIGURE_VISUALS, getClass12PhysFiguresForQuestion } from "../../../figures/class12PhysicsFigureVisuals";
import { checkC12PRows, KEY_NOTE_PREFIX as GUARD_KEY_NOTE_PREFIX, LEGACY_BEFORE as GUARD_LEGACY_BEFORE, stepMark } from "./guards";
import { class12PhysicsBank } from "./index";

const PUBLIC = resolve(__dirname, "../../../../../public");
const BOXES = resolve(__dirname, "../../../../../scripts/c12phys/figureBoxes.json");
const figs = (id: string) => getClass12PhysFiguresForQuestion(id).length;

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
      if (/(?:from|import\()\s*["'][^"']*class12\/physics/.test(readFileSync(p, "utf8"))) hits.push(relative(SRC, p));
    }
  };
  walk(SRC);
  return hits;
}

const good = (o: Partial<C12PRow> = {}): C12PRow => ({
  id: "C12P-PYQ-2025-55-6-1-22", classLevel: "12", subject: "Physics", topicKey: "c12-phys-current-electricity", subtopic: "Kirchhoff's rules",
  section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying", questionText: "q", isCompetencyBased: false,
  pyqYear: "2025", pyqSet: "55/6/1", sourcePaper: "CBSE Board 2025 · 55/6/1 · Q22",
  solutionSteps: ["[1 mark] a", "[1½ marks] b", "[½ mark] c"], ...o,
});

describe("Class 12 Physics (042) bank guards", () => {
  it("the bank passes every guard (R3 Diagram steps, R5 figures, step sums, syllabus, provenance)", () => {
    expect(checkC12PRows(class12PhysicsBank, figs)).toEqual([]);
  });
  it("isolation: no served file imports this bank; no C12P row in the Class 10, 041 or 043 banks", () => {
    expect(servedImporters()).toEqual([]);
    expect(canonicalQuestionBank.filter((q) => q.id.startsWith("C12P-") || q.topicKey.startsWith("c12-phys-")).length).toBe(0);
    expect(class12MathsBank.some((q) => q.id.startsWith("C12P-"))).toBe(false);
    expect(class12ChemistryBank.some((q) => q.id.startsWith("C12P-"))).toBe(false);
    expect(class12PhysicsBank.every((q) => q.id.startsWith("C12P-") && q.topicKey.startsWith("c12-phys-") && q.subject === "Physics")).toBe(true);
  });
  it("chapters: 14 keys; the generator's code table, pin notes, curriculum reading and CBQ constants equal the app's", () => {
    expect(Object.keys(C12_PHYS_CHAPTERS)).toHaveLength(14);
    expect(Object.fromEntries(Object.values(C12_PHYS_CHAPTERS).map((c) => [c.key, [...c.codes]]))).toEqual(CHAPTER_CODES);
    expect([...C12_PHYS_PIN_NOTES]).toEqual(PIN_NOTES);
    expect(C12_PHYS_MULTI_KEY_SEP).toBe(MULTI_KEY_SEP);
    expect(GUARD_KEY_NOTE_PREFIX).toBe(KEY_NOTE_PREFIX);
    expect(GUARD_LEGACY_BEFORE).toBe(LEGACY_BEFORE);
    for (const [printed, stored] of Object.entries(C12_PHYS_STORED_SECTION)) expect(C12_PHYS_PRINTED_SECTION[stored]).toBe(printed);
    // rowsToTs.mjs reads the TypeScript curriculum as text: its reading must be the module's.
    const { chapters, bands } = readCurriculum(resolve(__dirname, "../../../../.."));
    expect(Object.fromEntries(Object.entries(chapters).map(([k, c]) => [k, (c as { in: string[] }).in]))).toEqual(
      Object.fromEntries(CLASS12_PHYSICS.chapters.map((c) => [c.key, c.syllabus.in])),
    );
    expect(Object.fromEntries(Object.entries(bands))).toEqual(
      Object.fromEntries(CLASS12_PHYSICS.chapters.map((c) => [c.key, [c.unit, CLASS12_PHYSICS.units.find((u) => u.unit === c.unit)?.marks]])),
    );
    expect([...(chapters as unknown as { __banned: Set<string> }).__banned]).toEqual([...CLASS12_PHYSICS_BANNED_SUBTOPICS]);
    expect(C12_PHYS_MIN_CBQ_MARKS).toBe(PHYS_MIN_CBQ_MARKS);
    expect(C12_PHYS_MIN_CBQ_MARKS).toBe(C12_FM_MIN_CBQ_MARKS_OF.chemistry); // owner ruling 20 Dec 2026: Chemistry's floor
    expect(MAX_PAPERS_PER_ROW).toBe(C12_FM_MAX_PAPERS_PER_ROW);
  });
  it("question figures (R4a/R5): bindings are rows, manifest == bindings, sha256 matches, every box reviewed", () => {
    const ids = new Set(class12PhysicsBank.map((q) => q.id));
    expect(CLASS12_PHYS_FIGURE_VISUALS.filter((f) => !ids.has(String(f.questionId))).map((f) => f.questionId)).toEqual([]);
    // never pinned (pinNote figure-missing, or an earlier reason such as non-standard-pattern, which the generator lists first)
    expect(class12PhysicsBank.filter((q) => q.requiresDiagram && figs(q.id) === 0 && q.pinEligible !== false).map((q) => q.id)).toEqual([]);
    const manifest = JSON.parse(readFileSync(join(PUBLIC, "figures/c12-phys/manifest.json"), "utf8")) as { entries: { rowId: string; kind?: string; file: string; sourcePdf?: string; sourceSvg?: string; sha256: string | null }[] };
    expect(manifest.entries.map((e) => `${e.rowId} ${e.file}`).sort()).toEqual(CLASS12_PHYS_FIGURE_VISUALS.map((f) => `${f.questionId} ${f.filePath}`).sort());
    for (const e of manifest.entries) {
      const abs = join(PUBLIC, e.file);
      expect(existsSync(abs), e.file).toBe(true);
      expect(createHash("sha256").update(readFileSync(abs)).digest("hex"), e.file).toBe(e.sha256);
      // a page crop names its official PDF; an authored row's own figure (PHYS-AUTHORED-INFRA-1) names its SVG source
      if (e.kind === "svg") expect(`${e.rowId} ${e.sourceSvg}`, e.file).toMatch(/^C12P-LT-\S+ figs\/[^/]+\.svg$/);
      else expect(e.sourcePdf, e.file).toMatch(/QP.*\.pdf$|\.pdf$/);
    }
    const boxes = JSON.parse(readFileSync(BOXES, "utf8")) as Record<string, { reviewed: boolean; figures: unknown[] }>;
    expect(Object.entries(boxes).filter(([, b]) => b.reviewed !== true).map(([id]) => id)).toEqual([]);
    expect(Object.keys(boxes).filter((id) => !ids.has(id))).toEqual([]);
    expect(getClass12PhysFiguresForQuestion(undefined)).toEqual([]);
  });
  it("CBQ_REPORT.md is current for the bank (sections, chapters, full-paper capacity)", () => {
    const report = readFileSync(join(__dirname, "CBQ_REPORT.md"), "utf8");
    const { bands } = readCurriculum(resolve(__dirname, "../../../../.."));
    const cap = cbqCapacity(class12PhysicsBank, bands);
    expect(report).toContain(`Pinnable families (an OR pair is one): ${cap.families}; CBQ families: ${cap.cbqFamilies} (${cap.cbqFamilyMarks} marks).`);
    expect(report).toContain(`**${cap.maxPapers} of 50**`);
    for (const s of ["A", "B", "C", "D", "E"]) {
      const list = class12PhysicsBank.filter((r) => C12_PHYS_PRINTED_SECTION[r.section] === s);
      const cbq = list.filter((r) => r.isCompetencyBased);
      expect(report, s).toMatch(new RegExp(`\\| ${s} \\([^)]*\\) \\| ${list.length} \\| ${cbq.length} \\| ${cbq.reduce((a, r) => a + r.marks, 0)} \\|`));
    }
  });
  it('no student-visible text in the bank carries the "(authored)" marker; authoredStepIdx keeps the provenance', () => {
    const shown = (q: C12PRow) => [q.questionText, q.answer, q.finalAnswer, ...(q.options ?? []), ...(q.solutionSteps ?? [])].filter((x): x is string => typeof x === "string");
    expect(class12PhysicsBank.filter((q) => shown(q).some((t) => /authored/i.test(t))).map((q) => q.id)).toEqual([]);
    expect(class12PhysicsBank.some((q) => (q.authoredStepIdx ?? []).length > 0)).toBe(true);
  });
  it("C12-CHEM-SAFEGUARD-1 contract: every committed bank file parses, so the overwrite check sees every row", () => {
    const files = readdirSync(__dirname).filter((n) => /\.(?:pyq|sqp|cbq|ncert|exemplar|authored)\.ts$/.test(n));
    expect(files.length).toBeGreaterThan(0);
    for (const n of files) expect(Array.isArray(bankFileRows(readFileSync(join(__dirname, n), "utf8"))), n).toBe(true);
  });
  it("self-test: a valid row passes and each rule rejects its violation", () => {
    expect(stepMark("[½ mark] x")).toBe(0.5);
    expect(stepMark("[1½ marks] x")).toBe(1.5);
    expect(stepMark("[1 ½ marks] x")).toBe(1.5);
    expect(stepMark("[0.5 mark] x")).toBe(0.5);
    expect(stepMark("no prefix")).toBeNull();
    expect(checkC12PRows([good()])).toEqual([]);
    expect(checkC12PRows([good({ subject: "Chemistry" })])).toHaveLength(1);
    expect(checkC12PRows([good({ topicKey: "c12-phys-communication-systems" })])).toHaveLength(1);
    expect(checkC12PRows([good({ subtopic: "Potentiometer" })])).toHaveLength(2); // not IN, and banned
    expect(checkC12PRows([good(), good()])).toHaveLength(1);
    expect(checkC12PRows([good({ sourcePaper: undefined })])).toHaveLength(1);
    expect(checkC12PRows([good({ isCompetencyBased: undefined })])).toHaveLength(1);
    expect(checkC12PRows([good({ pyqSet: "55/5/1" })])).toHaveLength(1);
    expect(checkC12PRows([good({ pyqSet: "55-6-1" })])).toHaveLength(1);
    expect(checkC12PRows([good({ id: "C12P-PYQ-2025-55-6-1-22B" })])).toEqual([]);
    expect(checkC12PRows([good({ id: "C12P-CFPQ-3-12", pyqYear: undefined, pyqSet: undefined })])).toEqual([]);
    expect(checkC12PRows([good({ id: "C12P-CFPQ-3-12" })])).toHaveLength(1); // a booklet row carries no pyqYear / pyqSet
    expect(checkC12PRows([good({ id: "C12P-WHAT-1", pyqYear: undefined, pyqSet: undefined })])).toHaveLength(1);
    expect(checkC12PRows([good({ solutionSteps: ["[1 mark] a"] })])).toHaveLength(1);
    expect(checkC12PRows([good({ solutionSteps: ["[3 marks] a", "b"] })])).toHaveLength(1);
    expect(checkC12PRows([good({ section: "D" })])).toHaveLength(2); // stored D is 5-mark Long
    expect(checkC12PRows([good({ section: "E", marks: 4, format: "Case-Based", solutionSteps: ["[4 marks] a"] })])).toEqual([]);
    expect(checkC12PRows([good({ section: "D", marks: 5, format: "Long", solutionSteps: ["[5 marks] a"] })])).toEqual([]);
    const mcq = { section: "A", marks: 1, format: "MCQ" as const, solutionSteps: ["[1 mark] a"], options: ["1", "2", "3", "4"] };
    expect(checkC12PRows([good({ ...mcq, answer: "2" })])).toEqual([]);
    expect(checkC12PRows([good({ ...mcq, answer: "B" })])).toHaveLength(1);
    // R5: a stem that refers to a figure needs requiresDiagram, and a bound figure or the figure-missing pin
    const fig = { questionText: "Find the current in the circuit shown in the figure." };
    expect(checkC12PRows([good(fig)])).toHaveLength(1);
    expect(checkC12PRows([good({ ...fig, requiresDiagram: true })])).toHaveLength(1);
    expect(checkC12PRows([good({ ...fig, requiresDiagram: true, pinEligible: false, pinNote: "figure-missing" })])).toEqual([]);
    expect(checkC12PRows([good({ ...fig, requiresDiagram: true })], () => 1)).toEqual([]);
    expect(checkC12PRows([good({ ...fig, requiresDiagram: true, pinEligible: false, pinNote: "figure-missing" })], () => 1)).toHaveLength(1);
    expect(checkC12PRows([good()], () => 1)).toHaveLength(1); // bound but not marked requiresDiagram
    // R3: a draw ask needs a Diagram step (part labels allowed before it), else the diagram-step-missing pin
    const draw = { questionText: "Draw a labelled ray diagram of a compound microscope." };
    expect(checkC12PRows([good(draw)])).toHaveLength(1);
    expect(checkC12PRows([good({ ...draw, solutionSteps: ["[1 mark] (i) Diagram: microscope", "[2 marks] b"] })])).toEqual([]);
    expect(checkC12PRows([good({ ...draw, pinEligible: false, pinNote: "diagram-step-missing" })])).toEqual([]);
    expect(checkC12PRows([good({ questionText: "With the help of a suitable diagram, explain the depletion layer." })])).toHaveLength(1);
    expect(checkC12PRows([good({ questionText: "Plot a graph of V against I." })])).toHaveLength(1);
    expect(checkC12PRows([good({ questionText: "Derive the expression for the field." })])).toEqual([]);
    // pins
    expect(checkC12PRows([good({ pinEligible: false })])).toHaveLength(1);
    expect(checkC12PRows([good({ pinNote: "internal-choice" })])).toHaveLength(1);
    expect(checkC12PRows([good({ questionText: "Attempt any two of the following : (a) x (b) y (c) z" })])).toHaveLength(1);
    // the "(authored)" provenance marker never reaches student-visible text; its place is authoredStepIdx
    expect(checkC12PRows([good({ solutionSteps: ["[1 mark] a (authored)", "[1½ marks] b", "[½ mark] c"] })])).toHaveLength(1);
    expect(checkC12PRows([good({ authoredStepIdx: [0, 2] })])).toEqual([]);
    expect(checkC12PRows([good({ authoredStepIdx: [3] })])).toHaveLength(1);
    expect(checkC12PRows([good({ authoredStepIdx: [] })])).toHaveLength(1);
    expect(checkC12PRows([good({ alsoIn: [] })])).toHaveLength(1);
    expect(checkC12PRows([good({ alsoIn: ["CBSE Board 2025 · 55/5/1 · Q21"] })])).toEqual([]);
    // PHYS-INGEST-2: CFPQ Vol 1 ids; a booklet row off the slot pattern is practice-only and keeps its own format
    const booklet = { id: "C12P-CFPQ1-012", pyqYear: undefined, pyqSet: undefined, sourcePaper: "CBSE Competency Focused Practice Questions Vol 1 (2023) · Q12" };
    expect(checkC12PRows([good(booklet)])).toEqual([]);
    const la4 = { ...booklet, section: "E", marks: 4, format: "Long" as const, solutionSteps: ["[4 marks] a"] };
    expect(checkC12PRows([good(la4)])).toHaveLength(1);
    expect(checkC12PRows([good({ ...la4, pinEligible: false, pinNote: "non-standard-pattern" })])).toEqual([]);
    expect(checkC12PRows([good({ ...la4, id: "C12P-PYQ-2025-55-6-1-22", pyqYear: "2025", pyqSet: "55/6/1", pinEligible: false, pinNote: "non-standard-pattern" })])).toHaveLength(1);
    expect(checkC12PRows([good({ ...booklet, section: "D", marks: 5, format: "Long", solutionSteps: ["[5 marks] a"], printedMarks: 6, pinEligible: false, pinNote: "non-standard-pattern" })])).toEqual([]);
    // PHYS-NCERT-EXEMP-1: NCERT / Exemplar ids (Exemplar kinds mcq1 / mcq2); an MCQ II keeps every correct option, practice only
    const book = { pyqYear: undefined, pyqSet: undefined, sourcePaper: "NCERT Exemplar Physics Class 12, Ch 1, Q1.8 (MCQ II)" };
    expect(checkC12PRows([good({ ...book, id: "C12P-EXEMP-1-mcq1-3" }), good({ ...book, id: "C12P-NCERT-1-ex-12a" })])).toEqual([]);
    const multi = { ...book, ...mcq, id: "C12P-EXEMP-1-mcq2-8", answer: "1 | 3" };
    expect(checkC12PRows([good({ ...multi, pinEligible: false, pinNote: "multiple-correct" })])).toEqual([]);
    expect(checkC12PRows([good(multi)])).toHaveLength(1); // a joined key without the pin is not a key
    expect(checkC12PRows([good({ ...multi, answer: "1 | 5", pinEligible: false, pinNote: "multiple-correct" })])).toHaveLength(1);
    expect(checkC12PRows([good({ ...multi, answer: "1", pinEligible: false, pinNote: "multiple-correct" })])).toHaveLength(1);
    expect(checkC12PRows([good({ ...booklet, section: "D", marks: 5, format: "Long", solutionSteps: ["[5 marks] a"], printedMarks: 6 })])).toHaveLength(1);
    // PHYS-INGEST-3: a pre-2023 board / SQP paper's off-slot row (1-mark written answer, 4-mark long) is practice-only; 2023+ papers are the pattern
    const vsa1 = { section: "A", marks: 1, format: "VSA" as const, options: undefined, answer: undefined, solutionSteps: ["[1 mark] a"], pinEligible: false as const, pinNote: "non-standard-pattern" as const };
    expect(checkC12PRows([good({ ...vsa1, id: "C12P-PYQ-2019-55-1-1-02", pyqYear: "2019", pyqSet: "55/1/1" })])).toEqual([]);
    expect(checkC12PRows([good({ ...vsa1, id: "C12P-PYQ-2020-COMPTT-55-6-1-02", pyqYear: "2020", pyqSet: "55/6/1" })])).toEqual([]);
    expect(checkC12PRows([good({ ...vsa1, id: "C12P-SQP-2021-22T1-02", pyqYear: undefined, pyqSet: undefined, sourcePaper: "CBSE Sample Question Paper 2021-22 Term 1 · Q2" })])).toEqual([]);
    expect(checkC12PRows([good({ ...vsa1, id: "C12P-PYQ-2023-55-1-1-02", pyqYear: "2023", pyqSet: "55/1/1" })])).toHaveLength(1);
    expect(checkC12PRows([good({ ...vsa1, id: "C12P-SQP-2023-24-02", pyqYear: undefined, pyqSet: undefined, sourcePaper: "CBSE Sample Question Paper 2023-24 · Q2" })])).toHaveLength(1);
    // ruling 1: a corrected official key says what the board printed
    expect(checkC12PRows([good({ keyNote: "Official CBSE key differs: (A) attract each other" })])).toEqual([]);
    expect(checkC12PRows([good({ keyNote: "scheme says A" })])).toHaveLength(1);
    expect(checkC12PRows([good({ pinEligible: false, pinNote: "key-doubtful" })])).toEqual([]);
    // PHYS-INGEST-3b: official content beyond the 2026-27 depth is kept for practice; a stem that asks the student to draw a
    // figure, or names "a given circuit" in general, refers to no printed figure (and "show it in figure" is a draw ask)
    expect(checkC12PRows([good({ pinEligible: false, pinNote: "syllabus-depth" })])).toEqual([]);
    expect(checkC12PRows([good({ questionText: "Find the field midway between them (drawing a figure)." })])).toHaveLength(1);
    expect(checkC12PRows([good({ questionText: "Why can a galvanometer not measure the current in a given circuit?" })])).toEqual([]);
    expect(checkC12PRows([good({ questionText: "Deduce the force and show it in figure.", solutionSteps: ["[1 mark] Diagram: the wires", "[2 marks] b"] })])).toEqual([]);
    expect(checkC12PRows([good({ questionText: "Find the current in the given circuit." })])).toHaveLength(1);
  });
  it("PHYS-INGEST-3: a changed number is a new question (never merged); the lanes' reprints are named in alsoIn", () => {
    const a = { id: "C12P-PYQ-2020-55-4-1-22", source: "board", pyqYear: "2020", pyqSet: "55/4/1", marks: 3, format: "Short", questionText: "The self inductance of a coil is L0 and resistance R0. When the length is made 2 L0, find the new resistance." };
    expect(findDuplicates([a, { ...a, id: "C12P-PYQ-2020-55-4-3-22", pyqSet: "55/4/3", questionText: a.questionText.replace("2 L0", "1·5 L0") }])).toEqual([]);
    expect(findDuplicates([a, { ...a, id: "C12P-PYQ-2020-55-4-3-22", pyqSet: "55/4/3" }])).toHaveLength(1);
    expect(numbersOf({ questionText: "a 1·5 m rod, 1.50 T" })).toBe(numbersOf({ questionText: "1.5 T and a 1.5 m rod" }));
    const reprints = JSON.parse(readFileSync(resolve(__dirname, "../../../../../scripts/c12phys/reprints.json"), "utf8")).reprints as Record<string, string[]>;
    const byId = new Map(class12PhysicsBank.map((q) => [q.id, q]));
    for (const [id, papers] of Object.entries(reprints)) {
      expect(byId.has(id), id).toBe(true);
      for (const p of papers) expect(byId.get(id)?.alsoIn ?? [], id).toContain(p);
    }
  });
});
