// @vitest-environment node
// PHYS-INFRA-1: the rows -> TS pipeline (scripts/c12phys/rowsToTs.mjs), proven on a booklet fixture (scripts/c12phys/fixtures/:
// an MCQ with "(A)" prefixes, a figure question with a reviewed box, a draw question with no Diagram step, a 4-mark case and a
// 5-mark long printed with the OLDER letters, an out-of-syllabus row, a stem that refers to a figure with none bound, and the same
// MCQ printed in a second booklet). Figures are not rendered here (--no-figures; CI has no PyMuPDF).
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  applyCbqOverrides,
  DIAGRAM_STEP as GEN_DIAGRAM_STEP,
  DRAW_ASK as GEN_DRAW_ASK,
  FIGURE_REF as GEN_FIGURE_REF,
  INTERNAL_CHOICE as GEN_INTERNAL_CHOICE,
  bankFileRows,
  bankOverwrites,
  collectInputs,
  CFPQ1_BOOKLET,
  CFPQ1_CHUNK_START,
  CFPQ2_BOOKLET,
  CFPQ2_CHUNK_START,
  bookletDocOf,
  figureSource,
  findDuplicates,
  normaliseRow,
  plan,
  parseRowsText,
  readCurriculum,
  run,
  sourcePaperOf as sourcePaperOfRow,
  stepMark as genStepMark,
  structuralErrors,
} from "../../../../../scripts/c12phys/rowsToTs.mjs";
import { estimateSolveMinutes } from "../../../../lib/solveTime/estimate";
import type { C12PRow } from "./chapters";
import { DIAGRAM_STEP, DRAW_ASK, FIGURE_REF, INTERNAL_CHOICE, checkC12PRows, stepMark } from "./guards";
import { class12PhysicsBank } from "./index";

const FIX = resolve(__dirname, "../../../../../scripts/c12phys/fixtures");
const ROWS = join(FIX, "booklet_rows.json");
const BOXES = join(FIX, "figureBoxes.fixture.json");
const tmp = mkdtempSync(join(tmpdir(), "c12phys-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const APP = resolve(__dirname, "../../../../..");

describe("PHYS-INFRA-1 generator", () => {
  const out = join(tmp, "bank");
  const pub = join(tmp, "public");
  const p = run([ROWS, "--out", out, "--public", pub, "--boxes", BOXES, "--no-figures"]);
  const load = async () => ((await import(join(out, "index.ts"))) as { class12PhysicsBank: C12PRow[] }).class12PhysicsBank;

  it("the guard's patterns ARE the generator's (one rule, two places)", () => {
    for (const [a, b] of [[FIGURE_REF, GEN_FIGURE_REF], [DRAW_ASK, GEN_DRAW_ASK], [DIAGRAM_STEP, GEN_DIAGRAM_STEP], [INTERNAL_CHOICE, GEN_INTERNAL_CHOICE]] as const) {
      expect(a.source).toBe(b.source);
      expect(a.flags).toBe(b.flags);
    }
    for (const s of ["[½ mark] a", "[1½ marks] a", "[1 ½ marks] a", "[0.5 mark] a", "[2 marks] a", "a"]) expect(stepMark(s), s).toBe(genStepMark(s));
  });
  it("writes the bank: 6 rows (1 out of syllabus, 1 cross-booklet duplicate merged), files per chapter, minutes, reports", () => {
    expect(p.rowCount).toBe(6);
    expect(p.excluded).toBe(1);
    expect(p.duplicates).toEqual([{ keep: "C12P-APQ-2-01", drop: "C12P-CFPQ-1-01", score: 1 }]);
    expect(readdirSync(out).sort()).toEqual([
      "CBQ_REPORT.md", "EXCLUDED_ROWS.md", "current-electricity.cbq.ts", "dual-nature.cbq.ts", "electrostatic-potential-and-capacitance.cbq.ts", "figures.ts", "index.ts",
      "moving-charges-and-magnetism.cbq.ts", "ray-optics.cbq.ts", "semiconductor-electronics.cbq.ts", "solveTime",
    ]);
    const ex = readFileSync(join(out, "EXCLUDED_ROWS.md"), "utf8");
    expect(ex).toMatch(/C12P-CFPQ-1-06 \| CBSE CFPQ fixture booklet 1 · Q6 \| out of the 2026-27 syllabus: Potentiometer/);
    expect(ex).toMatch(/C12P-CFPQ-1-01 \| .* \| duplicate of C12P-APQ-2-01/);
  });
  it("the rows pass the bank guard; normalisation, provenance, sections from content, pins (R3/R5) and minutes are right", async () => {
    const rows = await load();
    const figs = ((await import(join(out, "figures.ts"))) as { getClass12PhysFiguresForQuestion: (id: string) => unknown[] }).getClass12PhysFiguresForQuestion;
    expect(checkC12PRows(rows, (id) => figs(id).length)).toEqual([]);
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    // "(A) " prefixes stripped, letter key -> option text, the copy's booklet in alsoIn
    expect(by["C12P-APQ-2-01"]).toMatchObject({ options: ["10 N/C along +x", "10 N/C along −x", "50 N/C along +x", "50 N/C along −x"], answer: "50 N/C along +x", sourcePaper: "CBSE APQ fixture booklet 2 · Q1", alsoIn: ["CBSE CFPQ fixture booklet 1 · Q1"], solutionSteps: ["[1 mark] E = −dV/dx = +50 N/C along +x."], authoredStepIdx: [0] });
    // sub-topic alias, figure bound, solution-figure spec kept (squashed) for SOLUTION-DIAGRAMS-1, Bloom spelling
    expect(by["C12P-CFPQ-1-02"]).toMatchObject({ subtopic: "Wheatstone bridge", requiresDiagram: true, diagramDescription: "resistor network between A and B", solutionFigureSpec: "Simplified network: 2R, R, 3R in series.", bloomSkill: "Analysing", format: "Short" });
    expect(by["C12P-CFPQ-1-02"].pinEligible).toBeUndefined();
    expect(figs("C12P-CFPQ-1-02")).toHaveLength(1);
    // R3: a draw ask with no Diagram step is kept for practice, never pinned
    expect(by["C12P-CFPQ-1-03"]).toMatchObject({ pinEligible: false, pinNote: "diagram-step-missing", difficulty: "Easy", bloomSkill: "Understanding" });
    expect(by["C12P-CFPQ-1-05"].pinEligible).toBeUndefined(); // its Diagram step is "(a) Diagram: ..."
    // R5: a stem that refers to a figure, none bound -> requiresDiagram + figure-missing pin
    expect(by["C12P-CFPQ-1-07"]).toMatchObject({ requiresDiagram: true, pinEligible: false, pinNote: "figure-missing" });
    // sections from CONTENT: the 4-mark case printed "E" and the 5-mark long printed "D" (older pattern) are stored E and D
    expect(by["C12P-CFPQ-1-04"]).toMatchObject({ section: "E", marks: 4, format: "Case-Based" });
    expect(by["C12P-CFPQ-1-05"]).toMatchObject({ section: "D", marks: 5, format: "Long" });
    const m = (await import(join(out, "solveTime/ray-optics.cbq.minutes.ts"))) as { SOLVE_MINUTES: Record<string, number> };
    expect(m.SOLVE_MINUTES["C12P-CFPQ-1-05"]).toBe(estimateSolveMinutes(by["C12P-CFPQ-1-05"]));
    expect(readFileSync(join(out, "CBQ_REPORT.md"), "utf8")).toMatch(/\| CBSE CFPQ fixture booklet 1 \| 7 \| 19 \| 9 \| 47% \|/);
  });
  it("reads a folder: the highest _vN of a paper wins, sidecars pair by name, Gemini preambles are skipped", () => {
    const dir = join(tmp, "in");
    cpSync(FIX, dir, { recursive: true });
    writeFileSync(join(dir, "x_2025_55-6-1_rows.txt"), "Here are the rows:\n[]");
    writeFileSync(join(dir, "x_2025_55-6-1_rows_v2.txt"), "[]");
    writeFileSync(join(dir, "x_2025_55-6-1_figs.txt"), "[]");
    const got = collectInputs([dir]);
    expect(got.rows.map((f: string) => f.replace(`${dir}/`, ""))).toEqual(["booklet_rows.json", "x_2025_55-6-1_rows_v2.txt"]);
    expect([...got.figs.keys()]).toEqual(["x_2025_55-6-1"]);
    expect(parseRowsText('Sure! ```json\n[{"id": "a"}]\n```')).toEqual([{ id: "a" }]);
  });
  it("normalises ids, formats, keys and figures; validates board-paper patterns (2024+ and the older 2023 one)", () => {
    const { chapters } = readCurriculum(APP);
    expect(normaliseRow({ id: "C12P-PYQ-2026-55-1-1-7", pyqYear: 2026 })).toMatchObject({ id: "C12P-PYQ-2026-55-1-1-07", pyqYear: "2026", pyqSet: "55/1/1" });
    expect(normaliseRow({ id: "C12P-PYQ-2026-55-1-1-22B" }).id).toBe("C12P-PYQ-2026-55-1-1-22B");
    expect(normaliseRow({ id: "C12P-PYQ-2026-55-1-1-01", solutionSteps: ["[½ mark] a", "[½ mark] E = 50 N/C along +x. (authored)"] })).toMatchObject({
      solutionSteps: ["[½ mark] a", "[½ mark] E = 50 N/C along +x."], authoredStepIdx: [1] });
    expect("authoredStepIdx" in normaliseRow({ id: "C12P-PYQ-2026-55-1-1-01", solutionSteps: ["[1 mark] a"] })).toBe(false);
    expect(normaliseRow({ id: "C12P-PYQ-2025-55-6-1-03", figure: { needed: true, page: 5, description: "arc" } }).figure).toEqual({ description: "arc", page: 5 });
    expect(normaliseRow({ id: "C12P-PYQ-2023-55-1-1-03", figure: "loop", figurePage: 7 }).figure).toEqual({ description: "loop", page: 7 });
    expect(normaliseRow({ id: "C12P-PYQ-2023-55-1-1-30", section: "E", marks: 4, format: "CASE" })).toMatchObject({ section: "D", printedSection: "E", format: "Case-Based" });
    expect(normaliseRow({ id: "C12P-PYQ-2023-55-1-1-31A", section: "D", marks: 5, format: "LA" })).toMatchObject({ section: "E", format: "Long" });
    // a board paper's pattern: build one from the fixture MCQ and check both known patterns and a broken one
    const base = parseRowsText(readFileSync(ROWS, "utf8"))[0];
    const paper = (counts: Record<number, number>, year = "2025") => {
      const rows: Record<string, unknown>[] = [];
      let n = 0;
      const shape: Record<number, Record<string, unknown>> = {
        1: {}, 2: { format: "VSA", options: null, answer: null, solutionSteps: ["[2 marks] a"] }, 3: { format: "SA", options: null, answer: null, solutionSteps: ["[3 marks] a"] },
        4: { format: "CASE", options: null, answer: null, solutionSteps: ["[4 marks] a"] }, 5: { format: "LA", options: null, answer: null, solutionSteps: ["[5 marks] a"] },
      };
      for (const [m, c] of Object.entries(counts)) for (let i = 0; i < c; i++) { n++; rows.push({ ...base, ...shape[Number(m)], marks: Number(m), subtopic: "Electric potential and potential difference", id: `C12P-PYQ-${year}-55-9-1-${String(n).padStart(2, "0")}`, source: "board", sourceDoc: undefined, pyqYear: year, pyqSet: "55/9/1" }); }
      return rows.map((r) => ({ ...normaliseRow(r), __file: "t" }));
    };
    expect(structuralErrors(paper({ 1: 16, 2: 5, 3: 7, 4: 2, 5: 3 }), chapters)).toEqual([]);
    expect(structuralErrors(paper({ 1: 18, 2: 7, 3: 5, 4: 2, 5: 3 }, "2023"), chapters)).toEqual([]);
    expect(structuralErrors(paper({ 1: 16, 2: 5, 3: 8, 4: 2, 5: 3 }), chapters).join("\n")).toMatch(/match no known 042 pattern/);
    // PHYS-INGEST-3: a set the lane cut short (its reprints merged into set x/1) fits inside a pattern and passes; a pre-2023 paper is not checked.
    expect(structuralErrors(paper({ 1: 16, 2: 5, 3: 6, 4: 2, 5: 3 }), chapters)).toEqual([]);
    expect(structuralErrors(paper({ 1: 20, 2: 7, 3: 7, 4: 0, 5: 3 }, "2020"), chapters)).toEqual([]);
  });
  it("PHYS-INGEST-2: booklet / SQP provenance from the id, content-classified formats, off-pattern rows practice-only", () => {
    const { chapters } = readCurriculum(APP);
    expect(bookletDocOf("C12P-APQ-2023-24-S1-07")).toBe("CBSE Additional Practice Questions 2023-24 · Set 1");
    expect(bookletDocOf("C12P-APQ-2022-23-26")).toBe("CBSE Additional Practice Questions 2022-23");
    expect(bookletDocOf("C12P-CFPQ1-033")).toBe("CBSE Competency Focused Practice Questions Vol 1 (2023)");
    expect(bookletDocOf("C12P-CFPQ2-097")).toBe("CBSE Competency Focused Practice Questions Vol 2");
    expect(bookletDocOf("C12P-PYQ-2025-55-6-1-01")).toBeNull();
    const base = { ...parseRowsText(readFileSync(ROWS, "utf8"))[1], subtopic: "Wheatstone bridge" }; // a 3-mark SA
    const apq = normaliseRow({ ...base, id: "C12P-APQ-2023-24-S2-07", qNo: "7", sourceDoc: undefined, pyqSet: "APQ 2023-24 Set 2" });
    expect(apq).toMatchObject({ sourceDoc: "CBSE Additional Practice Questions 2023-24 · Set 2", nonStandard: false });
    expect(apq.pyqSet).toBeUndefined();
    expect(sourcePaperOfRow(apq)).toBe("CBSE Additional Practice Questions 2023-24 · Set 2 · Q7");
    const sqp = normaliseRow({ ...base, id: "C12P-SQP-2026-27-07", qNo: "7", source: "sqp", sourceDoc: undefined, pyqSet: "SQP 2026-27" });
    expect(sqp.session).toBe("2026-27");
    expect(sourcePaperOfRow(sqp)).toBe("CBSE Sample Question Paper 2026-27 · Q7");
    // a 2-mark question printed under Section C ("SA") is a 2-mark written answer: VSA, pinnable
    const q26 = normaliseRow({ ...base, id: "C12P-APQ-2022-23-26", marks: 2, section: "C", format: "SA", sourceDoc: undefined, questionText: "Find the net resistance of three 2 Ω resistors in parallel.", figure: null, solutionSteps: ["[1 mark] a", "[1 mark] b"] });
    expect(q26).toMatchObject({ format: "VSA", section: "B", nonStandard: false });
    // off the slot pattern: a 4-mark long answer, a 1-mark written answer, printed marks outside 1-5 (the scheme's steps decide marks)
    const la4 = normaliseRow({ ...base, id: "C12P-CFPQ1-012", marks: 4, section: "D", format: "LA", sourceDoc: undefined, solutionSteps: ["[2 marks] a", "[2 marks] b"] });
    expect(la4).toMatchObject({ format: "Long", section: "D", nonStandard: true });
    const six = normaliseRow({ ...base, id: "C12P-CFPQ1-033", marks: 6, section: "E", format: "LA", sourceDoc: undefined, solutionSteps: ["[2 marks] a", "[3 marks] b"] });
    expect(six).toMatchObject({ marks: 5, printedMarks: 6, format: "Long", section: "E", nonStandard: true });
    const rows = [la4, six, q26].map((r) => ({ ...r, __file: "gemini_physics_cfpq1_c01_rows.txt" }));
    expect(structuralErrors(rows, chapters)).toEqual([]);
    const p2 = plan(rows, { chapters, bands: readCurriculum(APP).bands, figs: new Map() });
    const st = Object.fromEntries(p2.stored.map((r: C12PRow) => [r.id, r]));
    expect(st["C12P-CFPQ1-012"]).toMatchObject({ section: "E", marks: 4, format: "Long", pinEligible: false, pinNote: "non-standard-pattern" });
    expect(st["C12P-CFPQ1-033"]).toMatchObject({ section: "D", marks: 5, printedMarks: 6, pinEligible: false, pinNote: "non-standard-pattern" });
    expect(st["C12P-APQ-2022-23-26"].pinEligible).toBeUndefined();
    expect(checkC12PRows(p2.stored)).toEqual([]);
    // a board / SQP row never takes a non-standard format
    expect(structuralErrors([{ ...la4, id: "C12P-SQP-2026-27-30", source: "sqp", __file: "x" }], chapters).join("\n")).toMatch(/a 4-mark question must be Case-Based, is Long/);
  });
  it("PHYS-INGEST-2: figure sources for booklet rows; CFPQ chunk pages map to the whole booklet; noFigure", () => {
    const root = join(tmp, "src");
    mkdirSync(root, { recursive: true });
    for (const n of ["QP_2025_55-6-1.pdf", "MS_2025_55-6.pdf", "C12_Physics_APQ_2023-24_Set1.pdf", "C12_Physics_APQ_2023-24_Set1_MS.pdf", "C12_Physics_APQ_2022-23.pdf", "SQP_2026-27.pdf", "MS_SQP_2026-27.pdf", "CFPQ1_c03_ch3.pdf", CFPQ1_BOOKLET, "CFPQ2_c05.pdf", CFPQ2_BOOKLET]) writeFileSync(join(root, n), "");
    const at = (file: string, o: Record<string, unknown> = {}) => figureSource(root, { source: "cbse-practice", __file: file, ...o });
    expect(figureSource(root, { source: "board", pyqYear: "2025", pyqSet: "55/6/1" })).toEqual({ find: "QP_2025_55-6-1.pdf", store: "QP_2025_55-6-1.pdf", offset: 0, layout: "board" });
    expect(at("gemini_physics_apq_2023-24_s1_rows.txt")).toEqual({ find: "C12_Physics_APQ_2023-24_Set1.pdf", store: "C12_Physics_APQ_2023-24_Set1.pdf", offset: 0, layout: "booklet" });
    expect(at("gemini_physics_apq_2022-23_rows.txt")?.find).toBe("C12_Physics_APQ_2022-23.pdf");
    expect(at("gemini_physics_sqp_2026-27_rows.txt", { source: "sqp" })?.find).toBe("SQP_2026-27.pdf");
    expect(at("gemini_physics_cfpq1_c03_rows.txt")).toEqual({ find: "CFPQ1_c03_ch3.pdf", store: CFPQ1_BOOKLET, offset: CFPQ1_CHUNK_START.c03, layout: "booklet" });
    expect(at("gemini_physics_cfpq1_c04_rows.txt")).toBeNull(); // chunk PDF not under the root
    expect(at("gemini_physics_cfpq2_c05_rows.txt")).toEqual({ find: "CFPQ2_c05.pdf", store: CFPQ2_BOOKLET, offset: CFPQ2_CHUNK_START.c05, layout: "booklet" });
    expect(at("gemini_physics_apq_2023-24_s2_rows.txt")).toBeNull();
    expect(Object.keys(CFPQ1_CHUNK_START)).toHaveLength(12);
    // noFigure: the extraction's "figure" is a typeset table the stem carries -> no figure, no figure-missing pin
    const { chapters, bands } = readCurriculum(APP);
    const t = { ...normaliseRow({ ...parseRowsText(readFileSync(ROWS, "utf8"))[1], id: "C12P-APQ-2023-24-S1-28B", sourceDoc: undefined, questionText: "Given below are a few characteristics of solenoids p and q.", figure: "table: solenoids" }), __file: "x" };
    expect(plan([t], { chapters, bands, figs: new Map() }).stored[0]).toMatchObject({ requiresDiagram: true, pinNote: "figure-missing" });
    const s2 = plan([t], { chapters, bands, figs: new Map(), noFigure: new Set([t.id]) }).stored[0];
    expect(s2.requiresDiagram).toBeUndefined();
    expect(s2.pinEligible).toBeUndefined();
  });
  it("structural errors are reported, nothing written", () => {
    const { chapters } = readCurriculum(APP);
    const r = { ...normaliseRow(parseRowsText(readFileSync(ROWS, "utf8"))[1]), __file: "x" };
    const errs = structuralErrors([
      { ...r, solutionSteps: ["[1 mark] a", "[1 mark] b"] },
      { ...r, id: "C12P-CFPQ-1-90", subtopic: "Hall effect", subtopicRaw: "Hall effect" },
      { ...r, id: "C12P-CFPQ-1-91", format: "Long" },
      { ...r, id: "C12P-CFPQ-1-92", source: "web" },
      { ...r, id: "C12P-CFPQ-1-93", sourceDoc: undefined },
      { ...r, id: "C12P-CFPQ-1-94", subtopic: "Potentiometer", subtopicRaw: "Potentiometer" },
      { ...r, id: "X-1" },
    ], chapters).join("\n");
    expect(errs).toMatch(/step marks sum to 2, the question carries 3/);
    expect(errs).toMatch(/"Hall effect" is not an IN sub-topic .*subtopicAliases\.json/);
    expect(errs).toMatch(/a 3-mark question must be Short, is Long/);
    expect(errs).toMatch(/source web/);
    expect(errs).toMatch(/needs sourceDoc/);
    expect(errs).toMatch(/OUT for 2026-27/);
    expect(errs).toMatch(/id must start with C12P-/);
    const bad = join(tmp, "bad_rows.json");
    writeFileSync(bad, JSON.stringify([{ ...parseRowsText(readFileSync(ROWS, "utf8"))[1], solutionSteps: ["[1 mark] a"] }]));
    expect(() => run([bad, "--out", join(tmp, "badBank"), "--public", join(tmp, "badPub"), "--boxes", BOXES, "--no-figures"])).toThrow(/structural error/);
    expect(existsSync(join(tmp, "badBank"))).toBe(false);
  });
  it("de-duplication needs the same marks, format and key, and a different paper", () => {
    const a = { id: "C12P-CFPQ-1-01", source: "cbse-practice", sourceDoc: "b1", marks: 1, format: "MCQ", questionText: "The electric field in the region is", options: ["a", "b", "c", "d"], answer: "c" };
    expect(findDuplicates([a, { ...a, id: "C12P-APQ-2-01", sourceDoc: "b2" }])).toHaveLength(1);
    expect(findDuplicates([a, { ...a, id: "C12P-CFPQ-1-02" }])).toHaveLength(0); // same booklet: two questions, not one
    expect(findDuplicates([a, { ...a, id: "C12P-APQ-2-01", sourceDoc: "b2", answer: "d" }])).toHaveLength(0);
    expect(findDuplicates([a, { ...a, id: "C12P-APQ-2-01", sourceDoc: "b2", questionText: "The magnetic field in the coil is" }])).toHaveLength(0);
    // PHYS-INGEST-2: the board paper's copy is kept over a booklet's or an SQP's, whatever the ids sort to
    const board = { ...a, id: "C12P-PYQ-2025-55-6-1-01", source: "board", pyqYear: "2025", pyqSet: "55/6/1", sourceDoc: undefined };
    expect(findDuplicates([a, board])).toEqual([{ keep: "C12P-PYQ-2025-55-6-1-01", drop: "C12P-CFPQ-1-01", score: 1 }]);
    expect(findDuplicates([{ ...a, id: "C12P-SQP-2026-27-01", source: "sqp", session: "2026-27", sourceDoc: undefined }, a])[0].keep).toBe("C12P-SQP-2026-27-01");
  });
  it("C12-CHEM-SAFEGUARD-1: a re-run never reverts a hand-edited row or drops one; it only adds rows, unless --force", () => {
    const bank = join(tmp, "guarded");
    const pubG = join(tmp, "guarded-public");
    cpSync(out, bank, { recursive: true });
    const file = join(bank, "current-electricity.cbq.ts");
    const text = readFileSync(file, "utf8");
    const step = String((bankFileRows(text) as C12PRow[])[0].solutionSteps?.[0]);
    const edited = text.replace(JSON.stringify(step), JSON.stringify(`${step} (reviewed)`));
    writeFileSync(file, edited);
    expect(() => run([ROWS, "--out", bank, "--public", pubG, "--boxes", BOXES, "--no-figures"])).toThrow(/C12P-CFPQ-1-02 \(current-electricity\.cbq\.ts\): changed/);
    expect(readFileSync(file, "utf8")).toBe(edited);
    expect(existsSync(pubG)).toBe(false);
    writeFileSync(file, text);
    const fewer = join(tmp, "fewer_rows.json");
    writeFileSync(fewer, JSON.stringify(parseRowsText(readFileSync(ROWS, "utf8")).filter((r: { id: string }) => r.id !== "C12P-CFPQ-1-04")));
    expect(() => run([fewer, "--out", bank, "--public", pubG, "--boxes", BOXES, "--no-figures"])).toThrow(/C12P-CFPQ-1-04 \(dual-nature\.cbq\.ts\): removed/);
    const more = join(tmp, "more_rows.json");
    const extra = { ...parseRowsText(readFileSync(ROWS, "utf8"))[2], id: "C12P-CFPQ-1-08", qNo: "8", questionText: "Explain the working of a half-wave rectifier." };
    writeFileSync(more, JSON.stringify([...parseRowsText(readFileSync(ROWS, "utf8")), extra]));
    expect(bankOverwrites(bank, run([more, "--out", bank, "--public", pubG, "--boxes", BOXES, "--no-figures"]).files)).toEqual([]);
    writeFileSync(file, edited);
    run([more, "--out", bank, "--public", pubG, "--boxes", BOXES, "--no-figures", "--force"]);
    expect(readFileSync(file, "utf8")).toBe(text);
  });
  it("PHYS-CBQ-AUDIT-1: cbqOverrides.json relabels non-board rows only, and a stale or foreign entry stops the run", () => {
    const rows = [
      { id: "C12P-CFPQ1-001", source: "cbse-practice", isCompetencyBased: true },
      { id: "C12P-PYQ-2025-55-6-1-01", source: "board", isCompetencyBased: true },
    ];
    const ok = applyCbqOverrides(rows, { overrides: { "C12P-CFPQ1-001": { cbq: false, reason: "textbook A-R" } } });
    expect(ok.errors).toEqual([]);
    expect(ok.applied).toBe(1);
    expect(ok.rows.map((r: { isCompetencyBased: boolean }) => r.isCompetencyBased)).toEqual([false, true]);
    expect(rows[0].isCompetencyBased).toBe(true); // pure
    // A map naming none of the inputs is another bank's (a fixture run): ignored.
    expect(applyCbqOverrides(rows, { overrides: { "C12P-CFPQ2-999": { cbq: false, reason: "x" } } }).applied).toBe(0);
    const bad = applyCbqOverrides(rows, {
      overrides: {
        "C12P-CFPQ1-001": { cbq: true, reason: "no change" },
        "C12P-PYQ-2025-55-6-1-01": { cbq: false, reason: "board" },
        "C12P-CFPQ2-999": { cbq: false, reason: "gone" },
      },
    });
    expect(bad.errors.join("\n")).toMatch(/C12P-CFPQ1-001: .*stale/);
    expect(bad.errors.join("\n")).toMatch(/C12P-PYQ-2025-55-6-1-01: board rows/);
    expect(bad.errors.join("\n")).toMatch(/C12P-CFPQ2-999: .*not in the inputs/);
    // Through run(): the fixture's CBQ row comes out false, and the report counts it.
    const map = join(tmp, "cbq_overrides.json");
    writeFileSync(map, JSON.stringify({ overrides: { "C12P-CFPQ-1-02": { cbq: false, reason: "standard network reduction" } } }));
    const p = run([ROWS, "--out", join(tmp, "cbq-out"), "--public", join(tmp, "cbq-public"), "--boxes", BOXES, "--no-figures", "--cbq-overrides", map]);
    expect(p.cbqOverridden).toBe(1);
    expect(p.stored.find((r: { id: string }) => r.id === "C12P-CFPQ-1-02").isCompetencyBased).toBe(false);
  });
  it("PHYS-CBQ-AUDIT-1: the committed bank carries every reviewed label in cbqOverrides.json", () => {
    const file = JSON.parse(readFileSync(resolve(__dirname, "../../../../../scripts/c12phys/cbqOverrides.json"), "utf8"));
    const byId = new Map(class12PhysicsBank.map((r) => [r.id, r]));
    const entries = Object.entries(file.overrides as Record<string, { cbq: boolean; reason: string }>);
    expect(entries.length).toBeGreaterThan(0);
    for (const [id, o] of entries) {
      expect(id, id).not.toMatch(/^C12P-PYQ-/);
      expect(byId.get(id)?.isCompetencyBased, id).toBe(o.cbq);
      expect(o.reason.trim().length, id).toBeGreaterThan(10);
    }
  });
});
