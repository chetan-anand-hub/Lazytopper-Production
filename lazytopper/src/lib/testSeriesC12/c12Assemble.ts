/**
 * C12-TS-PAPERS-1 - deterministic assembly of the Class 12 Test Series papers (30 chapter tests + 50 full-length papers per product).
 *
 * Every draw is seeded by the paper key (attempt n retries with `<key>#<n>`), so a regeneration over the same bank is byte-stable.
 * Hard rules (a paper that cannot meet one is retried, never shipped): eligible rows only (c12Eligibility.ineligibleReason), the
 * section / kind counts of the blueprint, unit marks exactly (full papers), at most one row per family (familyIndex: variantFamily,
 * OR siblings, same stem), >= 40 CBQ marks (full papers), no row in more than C12_FM_MAX_PAPERS_PER_ROW full papers of a product.
 * Soft goals: difficulty about 30/50/20 by marks (Easy / Medium / Hard), spread repeats across papers.
 * Pure: the caller passes the bank rows (read from src/data/questionBanks/class12/** only).
 */
import type { CanonicalQuestion } from "../../data/predictionTypes";
import { getSolutionFigures } from "../../diagrams/registry/index";
import {
  C12_CHAPTERS,
  C12_CT_BLUEPRINT,
  C12_FM_BLUEPRINT_OF,
  C12_FM_MAX_PAPERS_PER_ROW,
  C12_FM_MIN_CBQ_MARKS_OF,
  C12_FM_TOTAL_MARKS_OF,
  C12_UNITS,
  c12ChapterTests,
  c12FullPapers,
  c12IsScienceProduct,
  unitOfChapter,
  type C12ChapterTestDef,
  type C12FullPaperDef,
  type C12Product,
  type FmSlotKind,
} from "./c12Catalogue";
import {
  C12_BIO_FM_MIN_DRAWING_QUESTIONS,
  C12_BIO_FM_MIN_FIGURE_QUESTIONS,
  C12_PHYS_FM_MIN_DIAGRAM_QUESTIONS,
  C12_PHYS_FM_MIN_DRAWING_QUESTIONS,
  C12_PHYS_FM_MIN_SOURCES,
  c12PhysSourceKind,
  c12RowSection,
  familyIndex,
  ineligibleReason,
  isAssertionReason,
  isCbqRow,
  isDiagramRow,
  isDrawingRow,
  isNearDup,
  mcqKeysBalanced,
  nearDupIndex,
  nearDupKey,
  sameIdeaIndex,
  showsFigure,
  type C12Section,
} from "./c12Eligibility";

/** FNV-1a 32-bit of a string -> mulberry32 stream in [0, 1). Deterministic; never Math.random. */
export function seededRng(seed: string): () => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(xs: readonly T[], rng: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A row's slot kind on a product's paper (CHEM-PAPERS-1: Chemistry reads the PRINTED section, c12RowSection). */
export const kindOf = (q: CanonicalQuestion, product: C12Product = "standard"): FmSlotKind => {
  const sec = c12RowSection(q, product);
  return sec === "A" ? (isAssertionReason(q) ? "AR" : "MCQ") : (sec as FmSlotKind);
};

export interface C12Pool {
  product: C12Product;
  /** Eligible rows only, bank order. */
  rows: CanonicalQuestion[];
  byId: Map<string, CanonicalQuestion>;
  /** Family of EVERY bank row (computed over the whole bank so a sibling's exclusion never splits a family). */
  famOf: Map<string, string>;
  unitOf: (q: CanonicalQuestion) => string;
  /** reason -> excluded row ids. */
  excluded: Record<string, string[]>;
  /** CHEM-PAPERS-1: row id -> eligible rows of its chapter it near-duplicates (Chemistry only; empty for Maths, whose pins stay
   *  byte-identical). A paper never holds two rows of one near-duplicate pair. */
  near: Map<string, Set<string>>;
}

/** The pairs a paper may not hold together: near-duplicate wording (the science products), plus Physics's and Biology's same-question pairs. */
function blockedPairs(product: C12Product, rows: readonly CanonicalQuestion[]): Map<string, Set<string>> {
  if (!c12IsScienceProduct(product)) return new Map(); // PHYS-PRODUCT-1: Physics as Chemistry
  const near = nearDupIndex(rows);
  if (product === "physics" || product === "biology") for (const [id, ids] of sameIdeaIndex(rows)) near.set(id, new Set([...(near.get(id) ?? []), ...ids]));
  return near;
}

/**
 * PHYS-PAPERS-1: a Physics row whose model answer has a marked "Diagram:" step is pinned only once its solution figure is bound
 * (solutionFigureCoverage.guard.test.ts: Physics has no allow-list, by design). It becomes eligible by itself when the figure lands.
 * Here and not in c12Eligibility, which ships to the browser: this reads the solution-figure registry.
 * BIO-PRODUCT-1: Biology by the same rule.
 */
export function lacksSolutionFigure(q: CanonicalQuestion, product: C12Product): boolean {
  return (product === "physics" || product === "biology") && (q.solutionSteps ?? []).some((s) => /\bDiagram:/.test(String(s))) && getSolutionFigures(String(q.id)).length === 0;
}

export function buildPool(product: C12Product, bank: readonly CanonicalQuestion[]): C12Pool {
  const units = unitOfChapter(product);
  const famOf = familyIndex(bank);
  const rows: CanonicalQuestion[] = [];
  const excluded: Record<string, string[]> = {};
  for (const q of bank) {
    const why = ineligibleReason(q, product, true) ?? (units.has(q.topicKey) ? null : "unknown-chapter") ?? (lacksSolutionFigure(q, product) ? "no-solution-figure" : null);
    if (why) (excluded[why] ??= []).push(String(q.id));
    else rows.push(q);
  }
  return {
    product,
    rows,
    byId: new Map(rows.map((q) => [String(q.id), q])),
    famOf,
    unitOf: (q) => units.get(q.topicKey) ?? "?",
    excluded,
    near: blockedPairs(product, rows),
  };
}

export interface C12DrawnQuestion {
  id: string;
  /** The paper section letter of the slot (a CT "D" slot may hold a 4-mark case study). */
  section: C12Section;
  kind: FmSlotKind;
  marks: number;
  unit: string;
  topicKey: string;
  cbq: boolean;
  difficulty: string;
  family: string;
}
export interface C12DrawnPaper {
  key: string;
  kind: "chapter" | "mock";
  questions: C12DrawnQuestion[];
  /** The seed attempt that produced the paper (0 = the key itself). */
  attempt: number;
}

const DIFF_TARGET: Readonly<Record<string, number>> = { Easy: 0.3, Medium: 0.5, Hard: 0.2 };

/** The difficulty with the largest marks deficit against 30/50/20, among those the candidates offer. */
function wantedDifficulty(got: Map<string, number>, total: number, offered: Set<string>): string | null {
  let best: string | null = null;
  let bestDef = -Infinity;
  for (const [d, share] of Object.entries(DIFF_TARGET)) {
    if (!offered.has(d)) continue;
    const def = share * total - (got.get(d) ?? 0);
    if (def > bestDef) {
      bestDef = def;
      best = d;
    }
  }
  return best;
}

/** CHEM-PRODUCT-1: all of Easy / Medium / Hard present and none above 60% of the paper's marks. PURE. */
export function difficultyMixOk(qs: ReadonlyArray<{ difficulty: string; marks: number }>): boolean {
  const total = qs.reduce((n, q) => n + q.marks, 0);
  const by = new Map<string, number>();
  for (const q of qs) by.set(q.difficulty, (by.get(q.difficulty) ?? 0) + q.marks);
  return ["Easy", "Medium", "Hard"].every((d) => (by.get(d) ?? 0) > 0) && [...by.values()].every((m) => m <= 0.6 * total);
}

/** PHYS-PAPERS-1: a Physics full paper holds >= 2 diagram-based questions, >= 2 with a drawing to make, rows from >= 5 source kinds, no
 *  near-duplicate pair and a balanced MCQ key. BIO-PRODUCT-1: a Biology one, >= 2 questions showing a figure, >= 2 with a drawing to make,
 *  the same pair and key rules (other products: no rule). */
function scienceMixOk(pool: C12Pool, qs: readonly C12DrawnQuestion[]): boolean {
  if (pool.product !== "physics" && pool.product !== "biology") return true;
  // pool.near compares rows of one chapter; the paper as a whole is compared here (the guard's test), so a cross-chapter pair retries.
  const keys = qs.map((d) => nearDupKey(pool.byId.get(d.id) as CanonicalQuestion));
  if (keys.some((a, i) => keys.slice(i + 1).some((b) => isNearDup(a, b)))) return false;
  const mcqs = qs.filter((d) => d.kind === "MCQ").map((d) => pool.byId.get(d.id) as CanonicalQuestion);
  const drawings = qs.filter((d) => isDrawingRow(pool.byId.get(d.id) as CanonicalQuestion)).length;
  if (pool.product === "biology") {
    const figures = qs.filter((d) => showsFigure(pool.byId.get(d.id) as CanonicalQuestion)).length;
    return figures >= C12_BIO_FM_MIN_FIGURE_QUESTIONS && drawings >= C12_BIO_FM_MIN_DRAWING_QUESTIONS && mcqKeysBalanced(mcqs);
  }
  if (drawings < C12_PHYS_FM_MIN_DRAWING_QUESTIONS) return false;
  const diagrams = qs.filter((d) => isDiagramRow(pool.byId.get(d.id) as CanonicalQuestion)).length;
  const sources = new Set(qs.map((d) => c12PhysSourceKind(d.id)).filter(Boolean)).size;
  return diagrams >= C12_PHYS_FM_MIN_DIAGRAM_QUESTIONS && sources >= C12_PHYS_FM_MIN_SOURCES && mcqKeysBalanced(mcqs);
}

function toDrawn(pool: C12Pool, q: CanonicalQuestion, section: C12Section): C12DrawnQuestion {
  return {
    id: String(q.id),
    section,
    kind: kindOf(q, pool.product),
    marks: Number(q.marks),
    unit: pool.unitOf(q),
    topicKey: q.topicKey,
    cbq: isCbqRow(q),
    difficulty: String(q.difficulty),
    family: pool.famOf.get(String(q.id)) as string,
  };
}

/** Paper order inside a section: syllabus (chapter) order, then draw order. */
function chapterRank(product: C12Product): Map<string, number> {
  return new Map(C12_CHAPTERS[product].map((c, i) => [c.key, i]));
}

// ------------------------------------------------------------------------------------------------------------------------------
// Full-length papers
// ------------------------------------------------------------------------------------------------------------------------------

const FM_KIND_ORDER: readonly FmSlotKind[] = ["MCQ", "AR", "B", "C", "D", "E"];
const FM_SECTION_OF: Readonly<Record<FmSlotKind, C12Section>> = { MCQ: "A", AR: "A", B: "B", C: "C", D: "D", E: "E" };
/** CHEM-PRODUCT-1: a slot kind's marks in a product's paper (Maths D 5 / E 4; Chemistry D 4 / E 5), from its blueprint. */
function fmMarksOf(product: C12Product): Readonly<Record<FmSlotKind, number>> {
  const out = {} as Record<FmSlotKind, number>;
  for (const s of C12_FM_BLUEPRINT_OF[product]) out[s.kind] = s.marksEach;
  return out;
}

/**
 * Give every slot a unit so the unit marks come out exactly. Randomised DFS over the 4/5/3/2-mark slots (largest first); the
 * 1-mark Section A slots then take each unit's remainder, two of them as A-R. Null when no assignment fits the pool.
 */
function assignUnits(
  product: C12Product,
  avail: (unit: string, kind: FmSlotKind) => number,
  rng: () => number,
): Array<{ kind: FmSlotKind; unit: string }> | null {
  const units = C12_UNITS[product];
  const C12_FM_BLUEPRINT = C12_FM_BLUEPRINT_OF[product];
  const FM_MARKS_OF = fmMarksOf(product);
  const rem = new Map(units.map((u) => [u.unit, u.marks]));
  const aSlots = C12_FM_BLUEPRINT.filter((s) => s.section === "A").reduce((n, s) => n + s.count, 0);
  const total = units.reduce((n, u) => n + u.marks, 0);
  const idealA = new Map(units.map((u) => [u.unit, (u.marks / total) * aSlots]));
  const big: FmSlotKind[] = [];
  for (const k of ["D", "E", "C", "B"] as const) {
    const spec = C12_FM_BLUEPRINT.find((s) => s.kind === k);
    for (let i = 0; i < (spec?.count ?? 0); i += 1) big.push(k);
  }
  const usedBy = new Map<string, number>();
  const out: Array<{ kind: FmSlotKind; unit: string }> = [];
  let nodes = 0;
  const leaf = (): Array<{ kind: FmSlotKind; unit: string }> | null => {
    // Section A: each unit's remaining marks as 1-mark slots; 2 of them A-R (distinct units when possible).
    const aUnits: string[] = [];
    for (const u of units) {
      const r = rem.get(u.unit) as number;
      if (r > avail(u.unit, "MCQ") + avail(u.unit, "AR")) return null;
      for (let i = 0; i < r; i += 1) aUnits.push(u.unit);
    }
    const arSpec = C12_FM_BLUEPRINT.find((s) => s.kind === "AR")?.count ?? 0;
    const arUnits = shuffled([...new Set(aUnits)].filter((u) => avail(u, "AR") > 0), rng);
    const chosen: string[] = [];
    for (const u of arUnits) if (chosen.length < arSpec) chosen.push(u);
    for (const u of arUnits) if (chosen.length < arSpec && avail(u, "AR") > 1 && aUnits.filter((x) => x === u).length > 1) chosen.push(u);
    if (chosen.length < arSpec) return null;
    const mcq = [...aUnits];
    for (const u of chosen) mcq.splice(mcq.indexOf(u), 1);
    const mcqCount = new Map<string, number>();
    for (const u of mcq) mcqCount.set(u, (mcqCount.get(u) ?? 0) + 1);
    for (const [u, n] of mcqCount) if (n > avail(u, "MCQ")) return null;
    return [...out, ...chosen.map((unit) => ({ kind: "AR" as const, unit })), ...mcq.map((unit) => ({ kind: "MCQ" as const, unit }))];
  };
  const dfs = (i: number): Array<{ kind: FmSlotKind; unit: string }> | null => {
    nodes += 1;
    if (nodes > 5000) return null;
    if (i === big.length) return leaf();
    const kind = big[i];
    const m = FM_MARKS_OF[kind];
    // Prefer the units furthest above their fair share of Section A (unit marks / total x A slots), with seeded noise, so the 1-mark
    // questions end up spread over the units roughly as the board spreads them (not 18 MCQs from one unit).
    const order = units
      .map((x) => ({ u: x.unit, w: (rem.get(x.unit) as number) - idealA.get(x.unit)! + rng() * 4 }))
      .sort((a, b) => b.w - a.w)
      .map((x) => x.u);
    for (const u of order) {
      const r = rem.get(u) as number;
      const k = `${u}|${kind}`;
      if (r < m || (usedBy.get(k) ?? 0) >= avail(u, kind)) continue;
      rem.set(u, r - m);
      usedBy.set(k, (usedBy.get(k) ?? 0) + 1);
      out.push({ kind, unit: u });
      const got = dfs(i + 1);
      if (got) return got;
      out.pop();
      usedBy.set(k, (usedBy.get(k) ?? 0) - 1);
      rem.set(u, r);
    }
    return null;
  };
  return dfs(0);
}

export interface FmAssemblyResult {
  papers: Array<{ def: C12FullPaperDef; paper: C12DrawnPaper }>;
  /** row id -> number of full papers holding it. */
  rowUse: Map<string, number>;
  /** The per-family cap that was applied (C12_FM_MAX_PAPERS_PER_ROW unless the pool forced it higher). */
  familyCap: number;
}

const MAX_ATTEMPTS = 400;

export function assembleFullPapers(pool: C12Pool): FmAssemblyResult {
  const defs = c12FullPapers(pool.product);
  const rank = chapterRank(pool.product);
  const famUse = new Map<string, number>();
  const rowUse = new Map<string, number>();
  const byUnitKind = new Map<string, CanonicalQuestion[]>();
  for (const q of pool.rows) {
    const k = `${pool.unitOf(q)}|${kindOf(q, pool.product)}`;
    const list = byUnitKind.get(k) ?? [];
    list.push(q);
    byUnitKind.set(k, list);
  }
  const papers: FmAssemblyResult["papers"] = [];
  const cap = C12_FM_MAX_PAPERS_PER_ROW;
  const minCbq = C12_FM_MIN_CBQ_MARKS_OF[pool.product];
  const totalMarks = C12_FM_TOTAL_MARKS_OF[pool.product];
  for (const def of defs) {
    let done: C12DrawnPaper | null = null;
    for (let attempt = 0; attempt < MAX_ATTEMPTS && !done; attempt += 1) {
      const rng = seededRng(attempt === 0 ? def.key : `${def.key}#${attempt}`);
      const open = (q: CanonicalQuestion) => (famUse.get(pool.famOf.get(String(q.id)) as string) ?? 0) < cap;
      const availCache = new Map<string, number>();
      const avail = (unit: string, kind: FmSlotKind) => {
        const k = `${unit}|${kind}`;
        if (!availCache.has(k)) availCache.set(k, new Set((byUnitKind.get(k) ?? []).filter(open).map((q) => pool.famOf.get(String(q.id)))).size);
        return availCache.get(k) as number;
      };
      const slots = assignUnits(pool.product, avail, rng);
      if (!slots) continue;
      // Draw order: E, D, C, B, A-R, MCQ (CBQ-heavy sections first, so the CBQ preference rarely has to reach into Section A).
      const order: FmSlotKind[] = ["E", "D", "C", "B", "AR", "MCQ"];
      const sorted = [...slots].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
      const fams = new Set<string>();
      const nearBlocked = new Set<string>();
      const diffGot = new Map<string, number>();
      let cbqMarks = 0;
      const drawn: C12DrawnQuestion[] = [];
      let failed = false;
      for (const s of sorted) {
        let cands = (byUnitKind.get(`${s.unit}|${s.kind}`) ?? []).filter(
          (q) => open(q) && !fams.has(pool.famOf.get(String(q.id)) as string) && !nearBlocked.has(String(q.id)),
        );
        if (cands.length === 0) {
          failed = true;
          break;
        }
        if (cbqMarks < minCbq) {
          const c = cands.filter(isCbqRow);
          if (c.length > 0) cands = c;
        }
        const want = wantedDifficulty(diffGot, totalMarks, new Set(cands.map((q) => String(q.difficulty))));
        let best: CanonicalQuestion | null = null;
        let bestScore = Infinity;
        for (const q of cands) {
          const score =
            (famUse.get(pool.famOf.get(String(q.id)) as string) ?? 0) + (String(q.difficulty) === want ? 0 : 1) + rng() * 0.9;
          if (score < bestScore) {
            bestScore = score;
            best = q;
          }
        }
        const q = best as CanonicalQuestion;
        const d = toDrawn(pool, q, FM_SECTION_OF[s.kind]);
        fams.add(d.family);
        for (const x of pool.near.get(d.id) ?? []) nearBlocked.add(x);
        diffGot.set(d.difficulty, (diffGot.get(d.difficulty) ?? 0) + d.marks);
        if (d.cbq) cbqMarks += d.marks;
        drawn.push(d);
      }
      if (failed || cbqMarks < minCbq) continue;
      // CHEM-PRODUCT-1: Chemistry's difficulty mix is a HARD rule (the guard re-checks it): Easy, Medium and Hard all on the paper,
      // none above 60% of its marks. Maths keeps its soft 30/50/20 preference (its committed papers are unchanged).
      // PHYS-PRODUCT-1: Physics takes Chemistry's hard rule.
      if (c12IsScienceProduct(pool.product) && !difficultyMixOk(drawn)) continue;
      if (!scienceMixOk(pool, drawn)) continue;
      drawn.sort(
        (a, b) =>
          FM_KIND_ORDER.indexOf(a.kind) - FM_KIND_ORDER.indexOf(b.kind) ||
          (rank.get(a.topicKey) ?? 99) - (rank.get(b.topicKey) ?? 99) ||
          (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
      );
      done = { key: def.key, kind: "mock", questions: drawn, attempt };
    }
    if (!done) throw new Error(`C12 Test Series: ${def.key} could not be assembled within ${MAX_ATTEMPTS} attempts`);
    for (const q of done.questions) {
      famUse.set(q.family, (famUse.get(q.family) ?? 0) + 1);
      rowUse.set(q.id, (rowUse.get(q.id) ?? 0) + 1);
    }
    papers.push({ def, paper: done });
  }
  return { papers, rowUse, familyCap: cap };
}

// ------------------------------------------------------------------------------------------------------------------------------
// Chapter tests
// ------------------------------------------------------------------------------------------------------------------------------

/** At most this many A-R rows among a chapter test's 6 objective questions (when MCQs remain). */
const CT_MAX_AR = 2;

export interface CtAssemblyResult {
  papers: Array<{ def: C12ChapterTestDef; paper: C12DrawnPaper }>;
  /** row id -> number of the product's chapter tests holding it. */
  rowUse: Map<string, number>;
}

export function assembleChapterTests(pool: C12Pool): CtAssemblyResult {
  const defs = c12ChapterTests(pool.product);
  const rank = chapterRank(pool.product);
  const rowUse = new Map<string, number>();
  const famUse = new Map<string, number>();
  const papers: CtAssemblyResult["papers"] = [];
  for (const def of defs) {
    const topics = new Set(def.topicKeys);
    const chapterRows = pool.rows.filter((q) => topics.has(q.topicKey));
    let done: C12DrawnPaper | null = null;
    for (let attempt = 0; attempt < MAX_ATTEMPTS && !done; attempt += 1) {
      const rng = seededRng(attempt === 0 ? def.key : `${def.key}#${attempt}`);
      const fams = new Set<string>();
      const nearBlocked = new Set<string>();
      const diffGot = new Map<string, number>();
      const drawn: C12DrawnQuestion[] = [];
      let failed = false;
      // Draw the scarce long sections first.
      for (const spec of [...C12_CT_BLUEPRINT].reverse()) {
        for (let i = 0; i < spec.count && !failed; i += 1) {
          let cands = chapterRows.filter(
            (q) =>
              spec.from.includes(c12RowSection(q, pool.product)) &&
              !fams.has(pool.famOf.get(String(q.id)) as string) &&
              !nearBlocked.has(String(q.id)),
          );
          // CHEM-PAPERS-1: a Chemistry chapter test's Section D is homogeneous (2 case studies x 4 OR 2 long answers x 5), so the
          // printed "N marks each" is true. Maths keeps its mixed D (its pins are unchanged).
          // PHYS-PRODUCT-1: Physics prints the same D, so the same rule.
          const firstD = spec.section === "D" && c12IsScienceProduct(pool.product) ? drawn.find((d) => d.section === "D") : undefined;
          if (firstD) cands = cands.filter((q) => kindOf(q, pool.product) === firstD.kind);
          if (spec.section === "A" && drawn.filter((d) => d.kind === "AR").length >= CT_MAX_AR) {
            const mcq = cands.filter((q) => !isAssertionReason(q));
            if (mcq.length > 0) cands = mcq;
          }
          if (cands.length === 0) {
            failed = true;
            break;
          }
          const want = wantedDifficulty(diffGot, 33, new Set(cands.map((q) => String(q.difficulty))));
          let best: CanonicalQuestion | null = null;
          let bestScore = Infinity;
          for (const q of cands) {
            const id = String(q.id);
            const score =
              (rowUse.get(id) ?? 0) * 4 +
              (famUse.get(pool.famOf.get(id) as string) ?? 0) * 2 +
              (String(q.difficulty) === want ? 0 : 1) +
              rng() * 0.9;
            if (score < bestScore) {
              bestScore = score;
              best = q;
            }
          }
          const d = toDrawn(pool, best as CanonicalQuestion, spec.section);
          fams.add(d.family);
          for (const x of pool.near.get(d.id) ?? []) nearBlocked.add(x);
          diffGot.set(d.difficulty, (diffGot.get(d.difficulty) ?? 0) + d.marks);
          drawn.push(d);
        }
        if (failed) break;
      }
      if (failed) continue;
      // PHYS-PAPERS-1: a Physics chapter test meets the difficulty mix too (Chemistry's and Maths's chapter tests are unchanged).
      if ((pool.product === "physics" || pool.product === "biology") && !difficultyMixOk(drawn)) continue; // BIO-PRODUCT-1: + Biology
      const secOrder = ["A", "B", "C", "D"];
      drawn.sort(
        (a, b) =>
          secOrder.indexOf(a.section) - secOrder.indexOf(b.section) ||
          (a.kind === "AR" ? 1 : 0) - (b.kind === "AR" ? 1 : 0) ||
          (rank.get(a.topicKey) ?? 99) - (rank.get(b.topicKey) ?? 99) ||
          (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
      );
      done = { key: def.key, kind: "chapter", questions: drawn, attempt };
    }
    if (!done) throw new Error(`C12 Test Series: ${def.key} (${def.title}) could not be filled from distinct families`);
    for (const q of done.questions) {
      rowUse.set(q.id, (rowUse.get(q.id) ?? 0) + 1);
      famUse.set(q.family, (famUse.get(q.family) ?? 0) + 1);
    }
    papers.push({ def, paper: done });
  }
  return { papers, rowUse };
}

// ------------------------------------------------------------------------------------------------------------------------------
// Swaps after the draw (PHYS-PAPERS-1)
// ------------------------------------------------------------------------------------------------------------------------------

export interface C12Swap {
  paper: string;
  out: string;
  in: string;
  reason: string;
}

/**
 * Replace single rows of drawn papers in place (c12PhysSwaps.json), so a hold found in review never re-draws the other questions. The new
 * row takes the old one's position; it must be eligible and match its section, kind, marks and chapter. Throws on a swap that no longer
 * fits; the papers guard then checks every paper rule on the result. Updates `r.papers` and `r.rowUse`.
 */
export function applySwaps(
  pool: C12Pool,
  r: { papers: Array<{ def: { key: string }; paper: C12DrawnPaper }>; rowUse: Map<string, number> },
  swaps: readonly C12Swap[],
): void {
  const rank = chapterRank(pool.product);
  for (const { def, paper } of r.papers)
    for (const s of swaps) {
      if (s.paper !== def.key) continue;
      const at = paper.questions.findIndex((q) => q.id === s.out);
      const row = pool.byId.get(s.in);
      if (at < 0) throw new Error(`C12 swap: ${s.out} is not on ${s.paper}`);
      if (!row || ineligibleReason(row, pool.product)) throw new Error(`C12 swap: ${s.in} may not be pinned`);
      const old = paper.questions[at];
      const next = toDrawn(pool, row, old.section);
      if (next.kind !== old.kind || next.marks !== old.marks || rank.get(next.topicKey) !== rank.get(old.topicKey)) throw new Error(`C12 swap: ${s.in} does not fit the slot of ${s.out}`);
      paper.questions[at] = next;
      const left = (r.rowUse.get(s.out) ?? 1) - 1;
      if (left > 0) r.rowUse.set(s.out, left);
      else r.rowUse.delete(s.out);
      r.rowUse.set(s.in, (r.rowUse.get(s.in) ?? 0) + 1);
    }
}
