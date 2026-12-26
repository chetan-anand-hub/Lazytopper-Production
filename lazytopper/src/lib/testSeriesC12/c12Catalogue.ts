/**
 * C12-TS-PAPERS-1 - the Class 12 Maths Test Series CATALOGUE (owner rulings 12 Dec 2026): two SEPARATE products, Standard (041) and
 * Applied (241), each 30 chapter tests + 50 full-length papers. Ids never collide with the Class 10 series (`ct-ts1-` / `fm-ts1-` /
 * `fm-tsfs-`): keys `TS12S-CT-01` / `TS12A-FM-50`, worksheet-id prefixes `ct-c12s-01--` / `fm-c12a-50--`.
 *
 * Blueprints:
 *   Chapter test - the Class 10 CT shape (chapterTestBlueprint.ts:63-68): A 6 x 1 (MCQ / A-R), B 4 x 2, C 3 x 3, D 2 x (5-mark long
 *                  answer or 4-mark case study; Class 10's D admits 4..99, chapterTestBlueprint.ts:94).
 *   Full length  - the 2026-27 board pattern: A 18 MCQ + 2 A-R (1 each), B 5 x 2, C 6 x 3, D 4 x 5, E 3 case studies x 4 = 80, 3 h,
 *                  with marks per UNIT from the 2026-27 syllabus (Standard: src/curriculum/class12Maths.ts:21-52; Applied: the CBSE
 *                  2026-27 241 curriculum, Applied_Mathematics_SecP2_2026-27.pdf: I 11, II 10, III 15, IV 10, V 5, VI 6, VII 15,
 *                  VIII 8).
 */
import { CLASS12_MATHS } from "../../curriculum/class12Maths";
import { CLASS12_PHYSICS } from "../../curriculum/class12Physics";
import { CLASS12_BIOLOGY } from "../../curriculum/class12Biology";
import { C12_AMATH_CHAPTERS } from "../../data/questionBanks/class12/applied-maths/chapters";
import type { C12Section } from "./c12Eligibility";

/** CHEM-PRODUCT-1 (owner ruling 19 Dec 2026): + "chemistry", the Class 12 Chemistry Test Series (043), a THIRD separate product. */
/** PHYS-PRODUCT-1 (owner ruling 20 Dec 2026): + "physics", the Class 12 Physics Test Series (042), a FOURTH separate product. */
/** BIO-PRODUCT-1 (26 Dec 2026): + "biology", the Class 12 Biology Test Series (044), a FIFTH separate product. */
export type C12Product = "standard" | "applied" | "chemistry" | "physics" | "biology";
export type C12Family = "c12-std" | "c12-app" | "c12-chem" | "c12-phys" | "c12-bio";
/** The two Maths products (the Maths manifest generator and its guard build only these). */
export type C12MathsProduct = "standard" | "applied";

export const C12_PRODUCTS: readonly C12Product[] = ["standard", "applied", "chemistry", "physics", "biology"];
export const C12_MATHS_PRODUCTS: readonly C12MathsProduct[] = ["standard", "applied"];
export const FAMILY_OF: Readonly<Record<C12Product, C12Family>> = { standard: "c12-std", applied: "c12-app", chemistry: "c12-chem", physics: "c12-phys", biology: "c12-bio" };
/** Short tag inside keys / prefixes: S (041) / A (241) / C (Chemistry 043) / P (Physics 042) / B (Biology 044). */
export const C12_TAG: Readonly<Record<C12Product, "s" | "a" | "c" | "p" | "b">> = { standard: "s", applied: "a", chemistry: "c", physics: "p", biology: "b" };
/**
 * PHYS-PRODUCT-1: the two Class 12 SCIENCE products (Chemistry 043, Physics 042) share one paper shape - 70 marks, D = 2 x 4-mark case,
 * E = 3 x 5-mark long answer (both 2026-27 SQPs), the other way round from Maths. BIO-PRODUCT-1: Biology (044) prints the same paper. PURE.
 */
export function c12IsScienceProduct(product: C12Product): product is "chemistry" | "physics" | "biology" {
  return product === "chemistry" || product === "physics" || product === "biology";
}
const TAG = C12_TAG;

export const C12_CHAPTER_TESTS_PER_PRODUCT = 30;
export const C12_FULL_PAPERS_PER_PRODUCT = 50;
export const C12_FM_DURATION_MIN = 180;
export const C12_FM_TOTAL_MARKS = 80;
/** Owner ruling 12 Dec: at least 40 of 80 marks from `isCompetencyBased` rows. */
export const C12_FM_MIN_CBQ_MARKS = 40;
/** Spread rule: no row in more than ~25% of a product's full papers (when the pool allows). */
export const C12_FM_MAX_PAPERS_PER_ROW = Math.floor(C12_FULL_PAPERS_PER_PRODUCT / 4); // 12 of 50

/** One full-length slot kind: Section A splits into MCQ and A-R. */
export type FmSlotKind = "MCQ" | "AR" | "B" | "C" | "D" | "E";
export interface FmSectionSpec {
  section: C12Section;
  kind: FmSlotKind;
  count: number;
  marksEach: number;
}
/** Paper order: Q1-18 MCQ, Q19-20 A-R, then B, C, D, E (the 2026-27 SQP order). */
export const C12_FM_BLUEPRINT: readonly FmSectionSpec[] = [
  { section: "A", kind: "MCQ", count: 18, marksEach: 1 },
  { section: "A", kind: "AR", count: 2, marksEach: 1 },
  { section: "B", kind: "B", count: 5, marksEach: 2 },
  { section: "C", kind: "C", count: 6, marksEach: 3 },
  { section: "D", kind: "D", count: 4, marksEach: 5 },
  { section: "E", kind: "E", count: 3, marksEach: 4 },
];

/**
 * CHEM-PRODUCT-1 - the Chemistry (043) full paper, CBSE SQP 2026-27 (70 marks theory, 33 questions, 3 h): Q1-12 MCQ + Q13-16 A-R
 * (1 each), B 5 x 2, C 7 x 3, D 2 CASE-BASED x 4, E 3 LONG ANSWER x 5. Note D and E are the other way round from Maths (D 5-mark long
 * answer, E 4-mark case study).
 */
export const C12_CHEM_FM_BLUEPRINT: readonly FmSectionSpec[] = [
  { section: "A", kind: "MCQ", count: 12, marksEach: 1 },
  { section: "A", kind: "AR", count: 4, marksEach: 1 },
  { section: "B", kind: "B", count: 5, marksEach: 2 },
  { section: "C", kind: "C", count: 7, marksEach: 3 },
  { section: "D", kind: "D", count: 2, marksEach: 4 },
  { section: "E", kind: "E", count: 3, marksEach: 5 },
];
/**
 * PHYS-PRODUCT-1 - the Physics (042) full paper, CBSE SQP 2026-27 General Instructions (4)-(5) (src/curriculum/class12Physics.ts:13-15,
 * 308-315): 70 marks, 33 questions, 3 h - A 16 x 1 (12 MCQ + 4 A-R), B 5 x 2, C 7 x 3, D 2 CASE-BASED x 4, E 3 LONG ANSWER x 5. The same
 * shape as Chemistry (043).
 */
export const C12_PHYS_FM_BLUEPRINT: readonly FmSectionSpec[] = [
  { section: "A", kind: "MCQ", count: 12, marksEach: 1 },
  { section: "A", kind: "AR", count: 4, marksEach: 1 },
  { section: "B", kind: "B", count: 5, marksEach: 2 },
  { section: "C", kind: "C", count: 7, marksEach: 3 },
  { section: "D", kind: "D", count: 2, marksEach: 4 },
  { section: "E", kind: "E", count: 3, marksEach: 5 },
];
/**
 * BIO-PRODUCT-1 - the Biology (044) full paper, CBSE SQP 2026-27 General Instructions (ii)-(iii) (src/curriculum/class12Biology.ts): 70
 * marks, 33 questions, 3 h - A 16 x 1 (12 MCQ + 4 A-R), B 5 x 2, C 7 x 3, D 2 CASE-BASED x 4, E 3 LONG ANSWER x 5. Physics's shape.
 */
export const C12_BIO_FM_BLUEPRINT: readonly FmSectionSpec[] = C12_PHYS_FM_BLUEPRINT;
/** A product's full-paper blueprint. */
export const C12_FM_BLUEPRINT_OF: Readonly<Record<C12Product, readonly FmSectionSpec[]>> = {
  standard: C12_FM_BLUEPRINT,
  applied: C12_FM_BLUEPRINT,
  chemistry: C12_CHEM_FM_BLUEPRINT,
  physics: C12_PHYS_FM_BLUEPRINT,
  biology: C12_BIO_FM_BLUEPRINT,
};
/** Competency-based marks per full paper: Maths >= 40 of 80 (owner 12 Dec); Chemistry and Physics >= 39 of 70 (>= 55%, owner 20 Dec 2026;
 *  Physics: C12_PHYS_MIN_CBQ_MARKS in src/data/questionBanks/class12/physics/chapters.ts, restated here as the Chemistry value is). BIO-PRODUCT-1: Biology >= 39 of 70 too (C12_BIO_MIN_CBQ_MARKS). */
export const C12_FM_MIN_CBQ_MARKS_OF: Readonly<Record<C12Product, number>> = { standard: 40, applied: 40, chemistry: 39, physics: 39, biology: 39 };
/** The marks of a row in each section of a product's paper (Maths A1 B2 C3 D5 E4; Chemistry A1 B2 C3 D4 E5). PURE. */
export function c12SectionMarks(product: C12Product): Readonly<Record<C12Section, number>> {
  const out = {} as Record<C12Section, number>;
  for (const s of C12_FM_BLUEPRINT_OF[product]) out[s.section] = s.marksEach;
  return out;
}
/** The section that holds the 4-mark CASE study in a product's paper (Maths E; Chemistry, Physics and Biology D). */
export function c12CaseSection(product: C12Product): C12Section {
  return c12IsScienceProduct(product) ? "D" : "E";
}
/** The full paper's section string, slot by slot ("A" x 20 + "BBBBB" + ... for Maths; "A" x 16 + ... for Chemistry). */
export function c12FmSections(product: C12Product): string {
  return C12_FM_BLUEPRINT_OF[product].map((s) => s.section.repeat(s.count)).join("");
}

export interface CtSectionSpec {
  section: "A" | "B" | "C" | "D";
  count: number;
  /** The bank sections a row may come from (D takes a 5-mark long answer or a 4-mark case study). */
  from: readonly C12Section[];
}
export const C12_CT_BLUEPRINT: readonly CtSectionSpec[] = [
  { section: "A", count: 6, from: ["A"] },
  { section: "B", count: 4, from: ["B"] },
  { section: "C", count: 3, from: ["C"] },
  { section: "D", count: 2, from: ["D", "E"] },
];

export interface C12Unit {
  unit: string;
  name: string;
  marks: number;
}
/** Standard (041) unit marks, read from the curriculum registry (not restated). */
const STANDARD_UNITS: readonly C12Unit[] = CLASS12_MATHS.units.map((u) => ({ unit: u.unit, name: u.name, marks: u.marks }));
/** Applied (241) 2026-27 unit marks (CBSE curriculum 2026-27, Applied_Mathematics_SecP2_2026-27.pdf, course structure, Class XII). */
const APPLIED_UNITS: readonly C12Unit[] = [
  { unit: "I", name: "Numbers, Quantification and Numerical Applications", marks: 11 },
  { unit: "II", name: "Algebra", marks: 10 },
  { unit: "III", name: "Calculus", marks: 15 },
  { unit: "IV", name: "Probability Distributions", marks: 10 },
  { unit: "V", name: "Inferential Statistics", marks: 5 },
  { unit: "VI", name: "Time-based Data", marks: 6 },
  { unit: "VII", name: "Financial Mathematics", marks: 15 },
  { unit: "VIII", name: "Linear Programming", marks: 8 },
];
/**
 * CHEM-PRODUCT-1: Chemistry (043) 2026-27, 70 marks theory - one unit per chapter (plan of record C12_CHEM_PLAN_v1.0 §Syllabus). The
 * topicKeys are the CHEM-INFRA bank's (`c12-chem-*`); the chapter list lives here because src/data/** is outside this lane.
 */
const CHEMISTRY_CHAPTERS: ReadonlyArray<{ key: string; title: string; unit: string; marks: number }> = [
  { key: "c12-chem-solutions", title: "Solutions", unit: "I", marks: 7 },
  { key: "c12-chem-electrochemistry", title: "Electrochemistry", unit: "II", marks: 9 },
  { key: "c12-chem-chemical-kinetics", title: "Chemical Kinetics", unit: "III", marks: 7 },
  { key: "c12-chem-d-and-f-block", title: "The d- and f-Block Elements", unit: "IV", marks: 7 },
  { key: "c12-chem-coordination-compounds", title: "Coordination Compounds", unit: "V", marks: 7 },
  { key: "c12-chem-haloalkanes-and-haloarenes", title: "Haloalkanes and Haloarenes", unit: "VI", marks: 6 },
  { key: "c12-chem-alcohols-phenols-ethers", title: "Alcohols, Phenols and Ethers", unit: "VII", marks: 6 },
  { key: "c12-chem-aldehydes-ketones-carboxylic-acids", title: "Aldehydes, Ketones and Carboxylic Acids", unit: "VIII", marks: 8 },
  { key: "c12-chem-amines", title: "Amines", unit: "IX", marks: 6 },
  { key: "c12-chem-biomolecules", title: "Biomolecules", unit: "X", marks: 7 },
];
const CHEMISTRY_UNITS: readonly C12Unit[] = CHEMISTRY_CHAPTERS.map((c) => ({ unit: c.unit, name: c.title, marks: c.marks }));
/**
 * PHYS-PRODUCT-1: Physics (042) 2026-27 unit marks, read from the curriculum registry (not restated). The curriculum prints marks per
 * unit GROUP, so the units are its five mark bands (I-II 16, III-IV 17, V-VI 18, VII-VIII 12, IX 7) and a chapter's unit is its band.
 */
const PHYSICS_UNITS: readonly C12Unit[] = CLASS12_PHYSICS.units.map((u) => ({ unit: u.unit, name: u.name, marks: u.marks }));
export const C12_UNITS: Readonly<Record<C12Product, readonly C12Unit[]>> = {
  standard: STANDARD_UNITS,
  applied: APPLIED_UNITS,
  chemistry: CHEMISTRY_UNITS,
  physics: PHYSICS_UNITS,
  // BIO-PRODUCT-1: Biology (044) 2026-27 units VI-X (16 / 20 / 12 / 12 / 10), read from the curriculum registry.
  biology: CLASS12_BIOLOGY.units.map((u) => ({ unit: u.unit, name: u.name, marks: u.marks })),
};

/** CHEM-PRODUCT-1: a product's full paper - Maths 80 marks, Chemistry, Physics and Biology 70 marks (2026-27 SQPs), all 3 hours. */
export const C12_FM_TOTAL_MARKS_OF: Readonly<Record<C12Product, number>> = { standard: 80, applied: 80, chemistry: 70, physics: 70, biology: 70 };
/** CHEM-PRODUCT-1: chapter tests per chemistry chapter ("<Chapter>, Paper 1..3"; 10 x 3 = 30). */
export const C12_CHEM_PAPERS_PER_CHAPTER = 3;

export interface C12ChapterInfo {
  key: string;
  title: string;
  unit: string;
}
/** Chapters in syllabus order. */
export const C12_CHAPTERS: Readonly<Record<C12Product, readonly C12ChapterInfo[]>> = {
  standard: CLASS12_MATHS.chapters.map((c) => ({ key: c.key, title: c.title, unit: c.unit })),
  applied: Object.values(C12_AMATH_CHAPTERS).map((c) => ({ key: c.key, title: c.title, unit: c.unit })),
  chemistry: CHEMISTRY_CHAPTERS.map((c) => ({ key: c.key, title: c.title, unit: c.unit })),
  physics: CLASS12_PHYSICS.chapters.map((c) => ({ key: c.key, title: c.title, unit: c.unit })),
  biology: CLASS12_BIOLOGY.chapters.map((c) => ({ key: c.key, title: c.title, unit: c.unit })),
};

/** chapter key -> unit, for a product. */
export function unitOfChapter(product: C12Product): Map<string, string> {
  return new Map(C12_CHAPTERS[product].map((c) => [c.key, c.unit]));
}

const two = (n: number) => String(n).padStart(2, "0");

export interface C12ChapterTestDef {
  product: C12Product;
  family: C12Family;
  /** 1..30 in catalogue order. */
  number: number;
  key: string;
  paperCode: string;
  title: string;
  /** The chapters whose rows the test draws (one, or unit siblings). */
  topicKeys: readonly string[];
  unit: string;
  worksheetIdPrefix: string;
}
export interface C12FullPaperDef {
  product: C12Product;
  family: C12Family;
  number: number;
  key: string;
  paperCode: string;
  title: string;
  worksheetIdPrefix: string;
}

/** Standard: every chapter twice, plus a third paper for the four heaviest chapters by board marks. */
const STANDARD_THIRD_PAPER = new Set([
  "c12-math-integrals",
  "c12-math-continuity-and-differentiability",
  "c12-math-applications-of-derivatives",
  "c12-math-three-dimensional-geometry",
]);

/**
 * Applied: 23 chapters into exactly 30 tests. A chapter (or chapter group) is used only where its own rows fill A 6 / B 4 / C 3 /
 * D 2 with distinct families; thin chapters are grouped with unit siblings (bond valuation has only 3-mark rows; inferential
 * statistics has no 4/5-mark rows; modulo arithmetic and matrices have no 5-mark rows). Count per unit follows the unit's marks.
 */
const A = (s: string) => `c12-amath-${s}`;
const APPLIED_TESTS: ReadonlyArray<{ title: string; topics: string[] }> = [
  { title: "Modulo Arithmetic and Numerical Inequalities", topics: [A("modulo-arithmetic"), A("numerical-inequalities")] },
  { title: "Numerical Problems", topics: [A("numerical-problems")] },
  { title: "Alligation and Mixture with Numerical Problems", topics: [A("alligation-and-mixture"), A("numerical-problems")] },
  { title: "Unit I: Numbers, Quantification and Numerical Applications", topics: [A("modulo-arithmetic"), A("alligation-and-mixture"), A("numerical-problems"), A("numerical-inequalities")] },
  { title: "Determinants", topics: [A("determinants")] },
  { title: "Matrices and Determinants", topics: [A("matrices"), A("determinants")] },
  { title: "Unit II: Algebra (Matrices and Determinants), Paper 2", topics: [A("matrices"), A("determinants")] },
  { title: "Higher Order Derivatives, Applications of Derivatives and Integration", topics: [A("differentiation"), A("applications-of-derivatives"), A("integration")] },
  { title: "Integration and Applications of Integration", topics: [A("integration"), A("applications-of-integration")] },
  { title: "Applications of Integration and Differential Equations", topics: [A("applications-of-integration"), A("differential-equations")] },
  { title: "Applications of Derivatives and Differential Equations", topics: [A("differentiation"), A("applications-of-derivatives"), A("differential-equations")] },
  { title: "Unit III: Calculus", topics: [A("differentiation"), A("applications-of-derivatives"), A("integration"), A("applications-of-integration"), A("differential-equations")] },
  { title: "Probability Distributions and Binomial Distribution", topics: [A("probability-distributions"), A("binomial-distribution")] },
  { title: "Poisson and Normal Distributions", topics: [A("poisson-distribution"), A("normal-distribution")] },
  { title: "Unit IV: Probability Distributions", topics: [A("probability-distributions"), A("binomial-distribution"), A("poisson-distribution"), A("normal-distribution")] },
  { title: "Unit IV: Probability Distributions, Paper 2", topics: [A("probability-distributions"), A("binomial-distribution"), A("poisson-distribution"), A("normal-distribution")] },
  { title: "Inferential Statistics and Time-Based Data", topics: [A("inferential-statistics"), A("time-series")] },
  { title: "Inferential Statistics and Time-Based Data, Paper 2", topics: [A("inferential-statistics"), A("time-series")] },
  { title: "Time-Based Data", topics: [A("time-series")] },
  { title: "Time-Based Data, Paper 2", topics: [A("time-series")] },
  { title: "Perpetuity and Sinking Fund", topics: [A("perpetuity-and-sinking-fund")] },
  { title: "Perpetuity and Sinking Fund, Paper 2", topics: [A("perpetuity-and-sinking-fund")] },
  { title: "Calculation of EMI", topics: [A("emi")] },
  { title: "Calculation of EMI, Paper 2", topics: [A("emi")] },
  { title: "Unit VII: CAGR, Depreciation and Bonds", topics: [A("cagr"), A("linear-depreciation"), A("bond-valuation")] },
  { title: "Unit VII: Financial Mathematics", topics: [A("perpetuity-and-sinking-fund"), A("bond-valuation"), A("emi"), A("cagr"), A("linear-depreciation")] },
  { title: "Unit VII: Financial Mathematics, Paper 2", topics: [A("perpetuity-and-sinking-fund"), A("bond-valuation"), A("emi"), A("cagr"), A("linear-depreciation")] },
  { title: "Linear Programming", topics: [A("linear-programming")] },
  { title: "Linear Programming, Paper 2", topics: [A("linear-programming")] },
  { title: "Linear Programming, Paper 3", topics: [A("linear-programming")] },
];

function standardTests(): Array<{ title: string; topics: string[] }> {
  const out: Array<{ title: string; topics: string[] }> = [];
  for (const c of C12_CHAPTERS.standard) {
    const n = STANDARD_THIRD_PAPER.has(c.key) ? 3 : 2;
    for (let k = 1; k <= n; k += 1) out.push({ title: k === 1 ? c.title : `${c.title}, Paper ${k}`, topics: [c.key] });
  }
  return out;
}

/** CHEM-PRODUCT-1: every chemistry chapter three times ("Solutions", "Solutions, Paper 2", "…, Paper 3"), syllabus order (C12C-CT-01..30). */
function chemistryTests(): Array<{ title: string; topics: string[] }> {
  const out: Array<{ title: string; topics: string[] }> = [];
  for (const c of C12_CHAPTERS.chemistry) {
    // Maths style (standardTests): paper 1 is the bare chapter name ("Solutions"), then "Solutions, Paper 2" / "…, Paper 3".
    for (let k = 1; k <= C12_CHEM_PAPERS_PER_CHAPTER; k += 1) out.push({ title: k === 1 ? c.title : `${c.title}, Paper ${k}`, topics: [c.key] });
  }
  return out;
}

/**
 * PHYS-PRODUCT-1: Physics has 14 chapters, so every chapter twice (28) plus a third paper for two chapters (30), syllabus order
 * (C12P-CT-01..30), Maths style titles. The third papers go to Current Electricity and Ray Optics and Optical Instruments: the two
 * chapters with the most bank rows (522 and 401 at ec3c8bac), each in a mark band whose per-chapter share is among the highest
 * (I-II 16 / 3, V-VI 18 / 3). OPEN for the owner to re-rule; the count (30) is the ruling, the pair is this lane's call.
 */
export const C12_PHYS_THIRD_PAPER: ReadonlySet<string> = new Set(["c12-phys-current-electricity", "c12-phys-ray-optics"]);
/**
 * BIO-PRODUCT-1: Biology has 13 chapters, so every chapter twice (26) plus a third paper for four chapters (30), syllabus order
 * (C12B-CT-01..30). The four: a chapter of Unit VII carries 20 / 3 = 6.7 marks and one of Units VIII and IX 12 / 2 = 6, the highest
 * shares; among those seven these have the most paper-eligible rows and competency marks - Molecular Basis of Inheritance (205 eligible
 * rows) and Principles of Inheritance (177) in VII, Human Health and Diseases (198) in VIII, Biotechnology: Principles and Processes in
 * IX - and carried the most marks per paper in the bank's board and sample papers (6.6 to 8.7 of 70; Evolution, also in VII, 3.7).
 * OPEN for the coordinator / owner to re-rule until the papers are pinned; the count (30) is the ruling.
 */
export const C12_BIO_THIRD_PAPER: ReadonlySet<string> = new Set([
  "c12-bio-principles-of-inheritance-and-variation",
  "c12-bio-molecular-basis-of-inheritance",
  "c12-bio-human-health-and-diseases",
  "c12-bio-biotechnology-principles-and-processes",
]);
function twoOrThreeTests(chapters: readonly C12ChapterInfo[], third: ReadonlySet<string>): Array<{ title: string; topics: string[] }> {
  const out: Array<{ title: string; topics: string[] }> = [];
  for (const c of chapters) {
    const n = third.has(c.key) ? 3 : 2;
    for (let k = 1; k <= n; k += 1) out.push({ title: k === 1 ? c.title : `${c.title}, Paper ${k}`, topics: [c.key] });
  }
  return out;
}

/** The 30 chapter tests of a product, in catalogue order. */
export function c12ChapterTests(product: C12Product): C12ChapterTestDef[] {
  const list =
    product === "standard" ? standardTests()
      : product === "chemistry" ? chemistryTests()
        : product === "physics" ? twoOrThreeTests(C12_CHAPTERS.physics, C12_PHYS_THIRD_PAPER)
          : product === "biology" ? twoOrThreeTests(C12_CHAPTERS.biology, C12_BIO_THIRD_PAPER)
            : APPLIED_TESTS;
  const units = unitOfChapter(product);
  const t = TAG[product];
  return list.map((x, i) => {
    const n = i + 1;
    const unitSet = [...new Set(x.topics.map((k) => units.get(k) ?? "?"))];
    return {
      product,
      family: FAMILY_OF[product],
      number: n,
      key: `TS12${t.toUpperCase()}-CT-${two(n)}`,
      paperCode: `C12${t.toUpperCase()}-CT-${two(n)}`,
      title: x.title,
      topicKeys: [...x.topics],
      unit: unitSet.join("+"),
      worksheetIdPrefix: `ct-c12${t}-${two(n)}--`,
    };
  });
}

/** The 50 full-length papers of a product. */
export function c12FullPapers(product: C12Product): C12FullPaperDef[] {
  const t = TAG[product];
  const label =
    product === "standard" ? "Mathematics (041)" : product === "chemistry" ? "Chemistry (043)" : product === "physics" ? "Physics (042)" : product === "biology" ? "Biology (044)" : "Applied Mathematics (241)";
  return Array.from({ length: C12_FULL_PAPERS_PER_PRODUCT }, (_, i) => {
    const n = i + 1;
    return {
      product,
      family: FAMILY_OF[product],
      number: n,
      key: `TS12${t.toUpperCase()}-FM-${two(n)}`,
      paperCode: `C12${t.toUpperCase()}-FM-${two(n)}`,
      title: `${label} Full-Length Paper ${n}`,
      worksheetIdPrefix: `fm-c12${t}-${two(n)}--`,
    };
  });
}
