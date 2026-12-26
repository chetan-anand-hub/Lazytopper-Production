// @vitest-environment node
// Class 12 Biology (044) bank guards (BIO-INFRA-1), the Biology twin of ../physics/index.test.ts. Rules: ./guards.ts. The self-tests
// prove each Biology rule bites; the subject-free rules are also self-tested in ../physics.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { canonicalQuestionBank } from "../../../canonicalQuestionBank";
import { class12MathsBank } from "../maths/index";
import { class12ChemistryBank } from "../chemistry/index";
import { class12PhysicsBank } from "../physics/index";
import { CLASS12_BIOLOGY } from "../../../../curriculum/class12Biology";
import { CLASS12_BIOLOGY_BANNED_SUBTOPICS } from "../../../../curriculum/class12BiologyBanned";
import { bankFileRows, cbqCapacity, MULTI_KEY_SEP, PHYS_MIN_CBQ_MARKS, PIN_NOTES } from "../../../../../scripts/c12phys/rowsToTs.mjs";
import { BIO_CHAPTER_CODES, BIOLOGY_PROFILE, diagramCapacity, readBiologyCurriculum } from "../../../../../scripts/c12bio/rowsToTs.mjs";
import {
  C12_BIO_CHAPTERS,
  C12_BIO_MIN_CBQ_MARKS,
  C12_BIO_MULTI_KEY_SEP,
  C12_BIO_PIN_NOTES,
  C12_BIO_PRINTED_SECTION,
  C12_BIO_STORED_SECTION,
  type C12BRow,
} from "./chapters";
import { CLASS12_BIO_FIGURE_VISUALS, getClass12BioFiguresForQuestion } from "../../../figures/class12BiologyFigureVisuals";
import { getFiguresForQuestion } from "../../../visualConceptRegistry";
import { C12_BIO_TABLE_IN_STEM, needsMissingFigure } from "../../../../lib/figureSafe";
import { familyIndex } from "../../../../lib/testSeriesC12/c12Eligibility";
import { checkC12BRows } from "./guards";
import { class12BiologyBank } from "./index";

const APP = resolve(__dirname, "../../../../..");
const PUBLIC = join(APP, "public");
const figs = (id: string) => getClass12BioFiguresForQuestion(id).length;

/** Non-test source files under src/ that import this bank folder or its figure bindings: the paper loader (bank) and the figure registry (figures). */
function servedImporters(): string[] {
  const SRC = join(APP, "src");
  const hits: string[] = [];
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) { if (n !== "node_modules") walk(p); continue; }
      if (!/\.(ts|tsx)$/.test(n) || /\.(test|spec)\.tsx?$/.test(n) || p.startsWith(resolve(__dirname))) continue;
      if (/(?:from|import\()\s*["'][^"']*(?:class12\/biology|class12BiologyFigureVisuals)/.test(readFileSync(p, "utf8"))) hits.push(relative(SRC, p));
    }
  };
  walk(SRC);
  return hits;
}

const good = (o: Partial<C12BRow> = {}): C12BRow => ({
  id: "C12B-PYQ-2026-57-1-1-22", classLevel: "12", subject: "Biology", topicKey: "c12-bio-evolution", subtopic: "Human evolution",
  section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying", questionText: "q", isCompetencyBased: false,
  pyqYear: "2026", pyqSet: "57/1/1", sourcePaper: "CBSE Board 2026 · 57/1/1 · Q22",
  solutionSteps: ["[1 mark] a", "[1½ marks] b", "[½ mark] c"], ...o,
});

describe("Class 12 Biology (044) bank guards", () => {
  it("the bank passes every guard (R3 Diagram steps, R5 figures, step sums, syllabus, provenance)", () => {
    expect(class12BiologyBank.length).toBeGreaterThan(0);
    expect(checkC12BRows(class12BiologyBank, figs)).toEqual([]);
  });
  it("isolated: only the Test Series paper loader reaches this bank, lazily, and only the figure registry serves its figures; no C12B row in another bank", () => {
    // BIO-PRODUCT-1: c12Paper.loadC12Bank("biology"), called only for a pinned Biology paper (none yet) behind VITE_C12_BIO.
    expect(servedImporters().map((p) => p.replace(/\\/g, "/")).sort()).toEqual(["data/visualConceptRegistry.ts", "lib/testSeriesC12/c12Paper.ts"]);
    const loader = readFileSync(join(APP, "src/lib/testSeriesC12/c12Paper.ts"), "utf8");
    expect(loader).toMatch(/await import\("[^"]*class12\/biology\/index"\)/);
    expect(loader).not.toMatch(/^import [^;]*class12\/biology/m);
    expect(canonicalQuestionBank.some((q) => q.id.startsWith("C12B-") || q.topicKey.startsWith("c12-bio-"))).toBe(false);
    for (const bank of [class12MathsBank, class12ChemistryBank, class12PhysicsBank]) expect(bank.some((q) => q.id.startsWith("C12B-"))).toBe(false);
    expect(class12BiologyBank.every((q) => q.id.startsWith("C12B-") && q.topicKey.startsWith("c12-bio-") && q.subject === "Biology")).toBe(true);
  });
  it("chapters: 13 keys; the generator's code table, pin notes, curriculum reading and CBQ floor equal the app's", () => {
    expect(Object.keys(C12_BIO_CHAPTERS)).toHaveLength(13);
    expect(Object.fromEntries(Object.values(C12_BIO_CHAPTERS).map((c) => [c.key, [...c.codes]]))).toEqual(BIO_CHAPTER_CODES);
    expect([...C12_BIO_PIN_NOTES]).toEqual(PIN_NOTES);
    expect(C12_BIO_MULTI_KEY_SEP).toBe(MULTI_KEY_SEP);
    expect(C12_BIO_MIN_CBQ_MARKS).toBe(PHYS_MIN_CBQ_MARKS);
    for (const [printed, stored] of Object.entries(C12_BIO_STORED_SECTION)) expect(C12_BIO_PRINTED_SECTION[stored]).toBe(printed);
    // the generator reads the TypeScript curriculum as text (comments stripped): its reading must be the module's
    const { chapters, bands } = readBiologyCurriculum(APP);
    expect(Object.fromEntries(Object.entries(chapters).map(([k, c]) => [k, (c as { in: string[] }).in]))).toEqual(
      Object.fromEntries(CLASS12_BIOLOGY.chapters.map((c) => [c.key, c.syllabus.in])),
    );
    expect(Object.fromEntries(Object.entries(bands))).toEqual(
      Object.fromEntries(CLASS12_BIOLOGY.chapters.map((c) => [c.key, [c.unit, CLASS12_BIOLOGY.units.find((u) => u.unit === c.unit)?.marks]])),
    );
    expect([...(chapters as unknown as { __banned: Set<string> }).__banned]).toEqual([...CLASS12_BIOLOGY_BANNED_SUBTOPICS]);
  });
  it("question figures (R4a/R5): bindings are rows, manifest == bindings, sha256 matches, every box reviewed", () => {
    const ids = new Set(class12BiologyBank.map((q) => q.id));
    expect(CLASS12_BIO_FIGURE_VISUALS.filter((f) => !ids.has(String(f.questionId))).map((f) => f.questionId)).toEqual([]);
    const manifest = JSON.parse(readFileSync(join(PUBLIC, "figures/c12-bio/manifest.json"), "utf8")) as { entries: { rowId: string; file: string; sourcePdf?: string; sha256: string | null }[] };
    expect(manifest.entries.map((e) => `${e.rowId} ${e.file}`).sort()).toEqual(CLASS12_BIO_FIGURE_VISUALS.map((f) => `${f.questionId} ${f.filePath}`).sort());
    for (const e of manifest.entries) {
      const abs = join(PUBLIC, e.file);
      expect(existsSync(abs), e.file).toBe(true);
      expect(createHash("sha256").update(readFileSync(abs)).digest("hex"), e.file).toBe(e.sha256);
      expect(e.sourcePdf, e.file).toMatch(/\.pdf$/);
    }
    const boxes = JSON.parse(readFileSync(join(APP, "scripts/c12bio/figureBoxes.json"), "utf8")) as Record<string, { reviewed: boolean }>;
    expect(Object.entries(boxes).filter(([, b]) => b.reviewed !== true).map(([id]) => id)).toEqual([]);
    expect(Object.keys(boxes).filter((id) => !ids.has(id))).toEqual([]);
    expect(getClass12BioFiguresForQuestion(undefined)).toEqual([]);
  });
  it("BIO-CASE-FIGURES-1: every bound figure is served, and no case study waits for one", () => {
    const served = (id: string) => getFiguresForQuestion(id).map((f) => f.filePath);
    for (const f of CLASS12_BIO_FIGURE_VISUALS) expect(served(String(f.questionId)), f.id).toContain(f.filePath);
    const cases = class12BiologyBank.filter((q) => q.format === "Case-Based");
    expect(cases.filter((q) => q.requiresDiagram && served(q.id).length === 0).map((q) => q.id)).toEqual([]);
    expect(class12BiologyBank.filter((q) => needsMissingFigure(q)).map((q) => q.id)).toEqual([]);
  });
  it("BIO-CASES-1: a row released because its table is in the stem really prints that table, is flagged by Rule 5 and has no figure", () => {
    const byId = new Map(class12BiologyBank.map((q) => [q.id, q]));
    for (const id of C12_BIO_TABLE_IN_STEM) {
      const q = byId.get(id)!;
      expect(q, id).toBeDefined();
      expect(q.requiresDiagram, id).toBeFalsy();
      expect(q.questionText.split("\n").filter((l) => l.includes(" | ")).length, id).toBeGreaterThanOrEqual(3);
      expect(getFiguresForQuestion(id), id).toEqual([]);
      expect(needsMissingFigure({ ...q, id: `${id}-NOT-LISTED` }), id).toBe(true); // CONTROL: the phrase rule itself is not loosened
    }
  });
  it("BIO-CASES-1: no pinnable case study prints an OR; each alternative is its own row, and a pair is one family (never both on a paper)", () => {
    const cases = class12BiologyBank.filter((q) => q.format === "Case-Based");
    expect(cases.filter((q) => q.pinEligible !== false && /(^|\s)OR(\s|$)/.test(`${q.questionText}\n${(q.solutionSteps ?? []).join("\n")}`)).map((q) => q.id)).toEqual([]);
    const fam = familyIndex(class12BiologyBank as never);
    const pairs = cases.filter((q) => /\dA$/.test(q.id));
    expect(pairs).toHaveLength(45);
    for (const a of pairs) {
      const b = `${a.id.slice(0, -1)}B`;
      expect(cases.some((q) => q.id === b), b).toBe(true);
      expect(fam.get(a.id), a.id).toBe(fam.get(b));
    }
  });
  it("CBQ_REPORT.md is current for the bank (sections, full-paper capacity, diagram questions)", () => {
    const report = readFileSync(join(__dirname, "CBQ_REPORT.md"), "utf8");
    const cap = cbqCapacity(class12BiologyBank, readBiologyCurriculum(APP).bands);
    expect(report).toContain(`Pinnable families (an OR pair is one): ${cap.families}; CBQ families: ${cap.cbqFamilies} (${cap.cbqFamilyMarks} marks).`);
    expect(report).toContain(`**${cap.maxPapers} of 50**`);
    const d = diagramCapacity(class12BiologyBank);
    expect(report).toContain(`ask for a drawing: ${d.families} (${d.drawn} ask for a drawing).`);
    for (const s of ["A", "B", "C", "D", "E"]) {
      const list = class12BiologyBank.filter((r) => C12_BIO_PRINTED_SECTION[r.section] === s);
      const cbq = list.filter((r) => r.isCompetencyBased);
      expect(report, s).toMatch(new RegExp(`\\| ${s} \\([^)]*\\) \\| ${list.length} \\| ${cbq.length} \\| ${cbq.reduce((a, r) => a + r.marks, 0)} \\|`));
    }
  });
  it("C12-CHEM-SAFEGUARD-1 contract: every committed bank file parses, so the overwrite check sees every row", () => {
    const files = readdirSync(__dirname).filter((n) => /\.(?:pyq|sqp|cbq|ncert|exemplar|authored)\.ts$/.test(n));
    expect(files.length).toBeGreaterThan(0);
    const rows = files.flatMap((n) => bankFileRows(readFileSync(join(__dirname, n), "utf8"), BIOLOGY_PROFILE) as C12BRow[]);
    expect(rows.map((r) => r.id).sort()).toEqual(class12BiologyBank.map((r) => r.id).sort());
  });
  it("each whole SQP is the 044 pattern: 33 main questions, 70 marks", () => {
    for (const s of ["2023-24", "2024-25", "2025-26", "2026-27"]) {
      const main = class12BiologyBank.filter((q) => q.id.startsWith(`C12B-SQP-${s}-`) && !q.id.endsWith("B"));
      expect([1, 2, 3, 4, 5].map((m) => main.filter((q) => q.marks === m).length), s).toEqual([16, 5, 7, 2, 3]);
    }
  });
  it("self-test: a valid row passes and each rule rejects its violation", () => {
    expect(checkC12BRows([good()])).toEqual([]);
    expect(checkC12BRows([good({ subject: "Physics" })])).toHaveLength(1);
    expect(checkC12BRows([good({ subtopic: "Ecological succession" })])).toHaveLength(2); // not IN, and banned
    expect(checkC12BRows([good({ id: "C12P-PYQ-2026-57-1-1-22" })])).not.toEqual([]);
    expect(checkC12BRows([good({ solutionSteps: ["[1 mark] a"] })])).toHaveLength(1);
    expect(checkC12BRows([good({ keyNote: "scheme says A" })])).toHaveLength(1);
    // R5: a figure in the stem needs a bound figure; a typeset table or sequence, or "any figures", does not
    for (const t of ["Study the given pedigree and name the trait.", "Observe the graph given below.", "The structure below shows pUC18.", "In the embryo sac shown in figure, name P.", "The image below shows two seeds."])
      expect(checkC12BRows([good({ questionText: t })]), t).toHaveLength(1);
    for (const t of ["Some results are shown in the table.", "A DNA strand is shown below:\n3′—TAC—5′", "Why are prokaryotes not given any figures for their diversity?"])
      expect(checkC12BRows([good({ questionText: t })]), t).toEqual([]);
    // R3: a draw ask needs a Diagram step and its spec
    for (const t of ["Draw a labelled diagram of a mature embryo sac.", "Construct an ideal pyramid of energy.", "With the help of a flow chart illustrate the life cycle.", "Explain with a neat, labelled diagram.", "Graphically illustrate the results."])
      expect(checkC12BRows([good({ questionText: t })]), t).toHaveLength(1);
    for (const t of ["What conclusions do you draw? Draw inferences from the data.", "Find the probability using a Punnett square", "With the help of a genetic cross explain the ratio."])
      expect(checkC12BRows([good({ questionText: t })]), t).toEqual([]);
    const drawn = { questionText: "Draw a labelled diagram of a sperm.", solutionSteps: ["[2 marks] (a) Diagram: sperm", "[1 mark] Labels: head, neck, middle piece, tail"] };
    expect(checkC12BRows([good(drawn)])).toHaveLength(1); // no solutionFigureSpec
    expect(checkC12BRows([good({ ...drawn, solutionFigureSpec: "NCERT Ch 2, structure of a sperm" })])).toEqual([]);
    expect(checkC12BRows([good({ solutionSteps: ["[3 marks] Labels: head"] })])).toHaveLength(1);
    // Unicode notation; genotypes and species names are left alone
    expect(checkC12BRows([good({ questionText: "Genotype I^A i" })])).toHaveLength(1);
    expect(checkC12BRows([good({ questionText: "Genotype Iᴬi × XᴴXʰ in E. coli, 10⁻⁹ m" })])).toEqual([]);
  });
});
