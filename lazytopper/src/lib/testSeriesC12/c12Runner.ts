/**
 * C12-TS-RUNNER-1 - a pinned Class 12 paper in the Class 10 RUNNER's own shapes (DrawnFullMock for FullMockPage, DrawnChapterTest for
 * ChapterTestPage), so the Class 10 timer, answering, upload, scorecard and graded sheet run it unchanged. Built from the product's
 * own Class 12 bank (c12Paper.resolveC12Paper - never canonicalQuestionBank). The CBQ share is read from the Class 12 rows' own
 * `isCompetencyBased` (the flag the papers were assembled on, #2077); unit marks from the 2026-27 unit blueprint of the product.
 * LAZY-ONLY: the pages dynamic-import this module.
 */
import type { CTBlueprintRow, DrawnChapterTest } from "../../components/chaptertest/chapterTestBlueprint";
import { CT_BLUEPRINT, uniformMarksOf } from "../../components/chaptertest/chapterTestBlueprint";
import { FM_BLUEPRINT, type DrawnFullMock, type FMBlueprintRow, type FMChapterWeight, type FMUnitMarks } from "../../components/fullmock/fullMockBlueprint";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { PersistedWorksheetQuestion } from "../../services/worksheetSessionStore";
import { C12_CHAPTERS, C12_UNITS, c12IsScienceProduct, unitOfChapter, type C12Product } from "./c12Catalogue";
import { isGeneratedOrAuthoredRow } from "../boardQuestions/selectionRule";
import { c12PaperDef, loadC12Bank, resolveC12Paper, type C12PaperDef } from "./c12Paper";
import { sectionContentOf } from "../../components/results/sectionTypeLens";

export interface C12Identity {
  worksheetId: string;
  code: string;
  name: string;
  createdAt?: string;
}

function cbqOf(bank: ReadonlyMap<string, CanonicalQuestion>, questions: readonly PersistedWorksheetQuestion[], totalMarks: number) {
  let cbqMarks = 0;
  let plainMcqMarks = 0;
  let constructedMarks = 0;
  for (const q of questions) {
    const row = bank.get(q.id);
    if (row?.isCompetencyBased === true) cbqMarks += q.marks;
    else if (q.section === "A") plainMcqMarks += q.marks;
    else constructedMarks += q.marks;
  }
  const cbqTarget = Math.ceil(totalMarks / 2);
  return { cbqMarks, cbqTarget, cbqShortfall: Math.max(0, cbqTarget - cbqMarks), plainMcqMarks, constructedMarks };
}

function pyqCountOf(bank: ReadonlyMap<string, CanonicalQuestion>, questions: readonly PersistedWorksheetQuestion[]): number {
  return questions.filter((q) => {
    const row = bank.get(q.id);
    return row !== undefined && Boolean(row.pyqYear) && !isGeneratedOrAuthoredRow(row);
  }).length;
}

/**
 * CHEM-SECTION-LABELS-1 - the start screen's section names. Chemistry (043) prints D = case-based (4 marks) and E = long answer
 * (5 marks); the shared FM_BLUEPRINT / CT_BLUEPRINT name them the Maths way (D long, E case). Maths papers keep the shared rows.
 */
const CHEM_FM_SECTION: Readonly<Record<string, { label: string; marksEach: number }>> = {
  D: { label: "Case-based", marksEach: 4 },
  E: { label: "Long answer", marksEach: 5 },
};
/**
 * TS-ANSWER-KEY-1 - a Chemistry CHAPTER TEST's section D is named from the rows actually in it (it holds 5-mark long answers on
 * most chapter tests, 4-mark case studies on some): all case-based -> "Case-based" (4 each), all long -> "Long answer" (5 each);
 * mixed or empty keeps the shared CT_BLUEPRINT row ("Long / case"). #2180 had set "Case-based" unconditionally.
 */
function chemCtSection(section: string, rows: readonly PersistedWorksheetQuestion[]): { label: string; marksEach: number } | undefined {
  if (section !== "D") return undefined;
  const c = sectionContentOf(rows.map((q) => ({ format: q.format, marks: q.marks })));
  if (c === "case") return { label: "Case-based", marksEach: 4 };
  if (c === "long") return { label: "Long answer", marksEach: 5 };
  return undefined;
}

function resolved(def: C12PaperDef, bank: readonly CanonicalQuestion[], id: C12Identity) {
  const tail = id.worksheetId.startsWith(def.worksheetIdPrefix) ? id.worksheetId.slice(def.worksheetIdPrefix.length) : id.worksheetId;
  const r = resolveC12Paper(def, bank, tail, id.createdAt ?? new Date().toISOString());
  if (!r) return null;
  r.paper.code = id.code;
  r.paper.name = id.name;
  r.paper.title = id.name;
  return r;
}

/** A Class 12 full paper as a DrawnFullMock (A-E, 80 marks, 3 h), or null (no pin / wrong product / nothing resolvable). */
export function buildC12FullMockFrom(def: C12PaperDef, bank: readonly CanonicalQuestion[], id: C12Identity): { drawn: DrawnFullMock; missingIds: string[] } | null {
  if (def.kind !== "mock") return null;
  const r = resolved(def, bank, id);
  if (!r || r.paper.questions.length === 0) return null;
  const qs = r.paper.questions;
  const byId = new Map(bank.map((q) => [String(q.id), q]));
  const units = unitOfChapter(def.product);
  const unitMarks: FMUnitMarks[] = C12_UNITS[def.product].map((u) => ({
    unit: u.unit,
    name: u.name,
    target: u.marks,
    actual: qs.filter((q) => units.get(q.topicKey) === u.unit).reduce((s, q) => s + q.marks, 0),
  }));
  const unitTotal = C12_UNITS[def.product].reduce((s, u) => s + u.marks, 0);
  const perUnit = new Map(C12_UNITS[def.product].map((u) => [u.unit, u.marks]));
  const chaptersPerUnit = new Map<string, number>();
  for (const c of C12_CHAPTERS[def.product]) chaptersPerUnit.set(c.unit, (chaptersPerUnit.get(c.unit) ?? 0) + 1);
  // An honest ESTIMATE per chapter (CBSE publishes marks per unit only): the unit's share split evenly over its chapters.
  const chapterWeights: FMChapterWeight[] = C12_CHAPTERS[def.product].map((c) => ({
    slug: c.key,
    label: c.title,
    unit: c.unit,
    percent: Math.round(((perUnit.get(c.unit) ?? 0) / unitTotal / (chaptersPerUnit.get(c.unit) ?? 1)) * 1000) / 10,
  }));
  const totalMarks = qs.reduce((s, q) => s + q.marks, 0);
  const blueprint: FMBlueprintRow[] = FM_BLUEPRINT.map((s) => {
    const rows = qs.filter((q) => q.section === s.section);
    // PHYS-PRODUCT-1: Physics (042) prints the same D / E as Chemistry; BIO-PRODUCT-1: Biology (044) too.
    return { ...s, ...(c12IsScienceProduct(def.product) ? CHEM_FM_SECTION[s.section] : undefined), actualCount: rows.length, actualMarks: rows.reduce((a, q) => a + q.marks, 0), uniformMarks: uniformMarksOf(rows) };
  });
  const objectiveCount = qs.filter((q) => q.section === "A").length;
  const pyqCount = pyqCountOf(byId, qs);
  r.paper.sectionFilter = "A-E";
  return {
    missingIds: r.missingIds,
    drawn: {
      paper: r.paper,
      blueprint,
      chapterWeights,
      unitMarks,
      unitMarksExact: unitMarks.every((u) => u.actual === u.target),
      objectiveCount,
      subjectiveCount: qs.length - objectiveCount,
      totalMarks,
      pyqCount,
      freshCount: qs.length - pyqCount,
      enoughQuestions: qs.length >= 15,
      ...cbqOf(byId, qs, totalMarks),
      repeatCount: 0,
      hasServedHistory: false,
      servedShare: 0,
      repeatSections: 0,
    },
  };
}

/** A Class 12 chapter test as a DrawnChapterTest (A 6, B 4, C 3, D 2), or null. */
export function buildC12ChapterTestFrom(def: C12PaperDef, bank: readonly CanonicalQuestion[], id: C12Identity): { drawn: DrawnChapterTest; missingIds: string[] } | null {
  if (def.kind !== "chapter") return null;
  const r = resolved(def, bank, id);
  if (!r || r.paper.questions.length === 0) return null;
  const qs = r.paper.questions;
  const byId = new Map(bank.map((q) => [String(q.id), q]));
  const totalMarks = qs.reduce((s, q) => s + q.marks, 0);
  const blueprint: CTBlueprintRow[] = CT_BLUEPRINT.map((s) => {
    const rows = qs.filter((q) => q.section === s.section);
    return { ...s, ...(c12IsScienceProduct(def.product) ? chemCtSection(s.section, rows) : undefined), actualCount: rows.length, actualMarks: rows.reduce((a, q) => a + q.marks, 0), uniformMarks: uniformMarksOf(rows) };
  });
  const objectiveCount = qs.filter((q) => q.section === "A").length;
  return {
    missingIds: r.missingIds,
    drawn: {
      paper: r.paper,
      blueprint,
      objectiveCount,
      subjectiveCount: qs.length - objectiveCount,
      totalMarks,
      enoughQuestions: qs.length >= 6,
      ...cbqOf(byId, qs, totalMarks),
      repeatCount: 0,
      hasServedHistory: false,
      servedShare: 0,
      repeatSections: 0,
    },
  };
}

/** The pages' entry: load the product's bank (lazy chunk) and build. */
export async function buildC12Paper(
  product: C12Product,
  kind: "chapter" | "mock",
  n: number,
  id: C12Identity,
): Promise<{ drawn: DrawnFullMock | DrawnChapterTest; missingIds: string[] } | null> {
  const def = c12PaperDef(product, kind, n);
  if (!def) return null;
  const bank = await loadC12Bank(product);
  return kind === "mock" ? buildC12FullMockFrom(def, bank, id) : buildC12ChapterTestFrom(def, bank, id);
}
