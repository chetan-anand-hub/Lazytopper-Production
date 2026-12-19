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
  unitOfChapter,
  type C12ChapterTestDef,
  type C12FullPaperDef,
  type C12Product,
  type FmSlotKind,
} from "./c12Catalogue";
import { familyIndex, ineligibleReason, isAssertionReason, isCbqRow, type C12Section } from "./c12Eligibility";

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

export const kindOf = (q: CanonicalQuestion): FmSlotKind =>
  q.section === "A" ? (isAssertionReason(q) ? "AR" : "MCQ") : (String(q.section) as FmSlotKind);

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
}

export function buildPool(product: C12Product, bank: readonly CanonicalQuestion[]): C12Pool {
  const units = unitOfChapter(product);
  const famOf = familyIndex(bank);
  const rows: CanonicalQuestion[] = [];
  const excluded: Record<string, string[]> = {};
  for (const q of bank) {
    const why = ineligibleReason(q, product) ?? (units.has(q.topicKey) ? null : "unknown-chapter");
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
  /** TS-OR-CHOICE-1: the slot's OR alternative (same section and marks; never in Section A). Absent = no internal choice here. */
  alt?: C12DrawnQuestion;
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

function toDrawn(pool: C12Pool, q: CanonicalQuestion, section: C12Section): C12DrawnQuestion {
  return {
    id: String(q.id),
    section,
    kind: kindOf(q),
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
// TS-OR-CHOICE-1 - internal choices (OR)
// ------------------------------------------------------------------------------------------------------------------------------

/**
 * How many questions of each section carry an internal choice, mirroring each product's CBSE 2026-27 Sample Question Paper. Counted
 * from the SQP's own OR questions as the banks transcribe them (an OR pair is two rows "<n>a"/"<n>b" or "<n>A"/"<n>B"):
 *   Standard 041 (Q1-20 A, 21-25 B, 26-31 C, 32-35 D, 36-38 E): C12M-SQP-2026-27-21/23 (B), -28/29/30 (C), -32/34 (D), -36/37 (E).
 *   Applied 241 (same numbering):                                  C12A-SQP-2026-27-21/24 (B), -26/28 (C), -33/35 (D), -36/37 (E).
 *   Chemistry 043 (Q1-16 A, 17-21 B, 22-28 C, 29-30 D, 31-33 E):   C12C-SQP-2026-27-17 (B), -27 (C), -29/30 (D), -31/32/33 (E);
 *                                                                   the SQP PDF (2026-27/Chemistry-SQP.pdf) prints "OR" 9 times:
 *                                                                   once each in 17 and 27, twice in each case's part (III), once in 31-33.
 * Section A never has one. A case study's SQP choice is inside its part (iii); a Test Series slot offers a whole second case study
 * (owner design 19 Dec: "case with case, long with long"). A chapter test (no SQP of its own) carries one choice each in B, C and D.
 * Best effort per slot: a slot with no eligible alternative is asked without a choice (the paper is never failed for it).
 */
export const C12_FM_OR_OF: Readonly<Record<C12Product, Readonly<Partial<Record<C12Section, number>>>>> = {
  standard: { B: 2, C: 3, D: 2, E: 2 },
  applied: { B: 2, C: 2, D: 2, E: 2 },
  chemistry: { B: 1, C: 1, D: 2, E: 3 },
};
export const C12_CT_OR: Readonly<Partial<Record<C12Section, number>>> = { B: 1, C: 1, D: 1 };

export interface C12AssembleOptions {
  /** TS-OR-CHOICE-1: draw OR alternatives (default true). */
  orChoices?: boolean;
}

/**
 * Give up to `perSection[s]` written slots of a drawn paper an OR alternative (mutates `drawn[i].alt`). An alternative is an
 * eligible row (the pool) of the SAME bank section and marks as the slot's row (so a case study with a case study, a long answer
 * with a long answer), from `candidatesOf(slot)` (the slot's unit for a full paper, the test's chapters for a chapter test), of a
 * family on no other row of the paper; the same difficulty is preferred, then the least-used family. Seeded by `rng` (its own
 * stream, so the paper's own rows draw exactly as without choices). PURE apart from the mutation.
 */
function addOrAlternatives(
  pool: C12Pool,
  drawn: C12DrawnQuestion[],
  perSection: Readonly<Partial<Record<C12Section, number>>>,
  rng: () => number,
  candidatesOf: (slot: C12DrawnQuestion) => readonly CanonicalQuestion[],
  useOf: (q: CanonicalQuestion) => number,
): void {
  const fams = new Set(drawn.map((d) => d.family));
  for (const sec of ["B", "C", "D", "E"] as const) {
    let want = perSection[sec] ?? 0;
    if (want <= 0) continue;
    const slots = shuffled(drawn.filter((d) => d.section === sec), rng);
    for (const d of slots) {
      if (want <= 0) break;
      const own = pool.byId.get(d.id) as CanonicalQuestion;
      const cands = candidatesOf(d).filter(
        (q) =>
          String(q.id) !== d.id &&
          String(q.section) === String(own.section) &&
          Number(q.marks) === d.marks &&
          (q.format === "Case-Based") === (own.format === "Case-Based") &&
          !fams.has(pool.famOf.get(String(q.id)) as string),
      );
      if (cands.length === 0) continue;
      let best: CanonicalQuestion | null = null;
      let bestScore = Infinity;
      for (const q of cands) {
        const score = useOf(q) + (String(q.difficulty) === d.difficulty ? 0 : 1) + (q.topicKey === d.topicKey ? 0 : 0.5) + rng() * 0.9;
        if (score < bestScore) {
          bestScore = score;
          best = q;
        }
      }
      const alt = toDrawn(pool, best as CanonicalQuestion, d.section);
      d.alt = alt;
      fams.add(alt.family);
      want -= 1;
    }
  }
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

export function assembleFullPapers(pool: C12Pool, opts: C12AssembleOptions = {}): FmAssemblyResult {
  const defs = c12FullPapers(pool.product);
  const rank = chapterRank(pool.product);
  const famUse = new Map<string, number>();
  const rowUse = new Map<string, number>();
  const byUnitKind = new Map<string, CanonicalQuestion[]>();
  for (const q of pool.rows) {
    const k = `${pool.unitOf(q)}|${kindOf(q)}`;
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
      const diffGot = new Map<string, number>();
      let cbqMarks = 0;
      const drawn: C12DrawnQuestion[] = [];
      let failed = false;
      for (const s of sorted) {
        let cands = (byUnitKind.get(`${s.unit}|${s.kind}`) ?? []).filter((q) => open(q) && !fams.has(pool.famOf.get(String(q.id)) as string));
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
        diffGot.set(d.difficulty, (diffGot.get(d.difficulty) ?? 0) + d.marks);
        if (d.cbq) cbqMarks += d.marks;
        drawn.push(d);
      }
      if (failed || cbqMarks < minCbq) continue;
      // CHEM-PRODUCT-1: Chemistry's difficulty mix is a HARD rule (the guard re-checks it): Easy, Medium and Hard all on the paper,
      // none above 60% of its marks. Maths keeps its soft 30/50/20 preference (its committed papers are unchanged).
      if (pool.product === "chemistry" && !difficultyMixOk(drawn)) continue;
      // TS-OR-CHOICE-1: alternatives AFTER every hard rule passed on the paper's own rows (marks, units, CBQ share and difficulty mix
      // are the PRIMARY rows' - the alternative is the same unit, section and marks, so the unit marks hold whichever is answered).
      if (opts.orChoices !== false) {
        addOrAlternatives(
          pool,
          drawn,
          C12_FM_OR_OF[pool.product],
          seededRng(`${def.key}|or#${attempt}`),
          (d) => (byUnitKind.get(`${d.unit}|${d.kind}`) ?? []).filter(open),
          (q) => famUse.get(pool.famOf.get(String(q.id)) as string) ?? 0,
        );
      }
      drawn.sort(
        (a, b) =>
          FM_KIND_ORDER.indexOf(a.kind) - FM_KIND_ORDER.indexOf(b.kind) ||
          (rank.get(a.topicKey) ?? 99) - (rank.get(b.topicKey) ?? 99) ||
          (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
      );
      done = { key: def.key, kind: "mock", questions: drawn, attempt };
    }
    if (!done) throw new Error(`C12 Test Series: ${def.key} could not be assembled within ${MAX_ATTEMPTS} attempts`);
    // TS-OR-CHOICE-1: an alternative counts toward the reuse caps exactly like a row of the paper.
    for (const q of done.questions.flatMap((x) => (x.alt ? [x, x.alt] : [x]))) {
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

export function assembleChapterTests(pool: C12Pool, opts: C12AssembleOptions = {}): CtAssemblyResult {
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
      const diffGot = new Map<string, number>();
      const drawn: C12DrawnQuestion[] = [];
      let failed = false;
      // Draw the scarce long sections first.
      for (const spec of [...C12_CT_BLUEPRINT].reverse()) {
        for (let i = 0; i < spec.count && !failed; i += 1) {
          let cands = chapterRows.filter(
            (q) => spec.from.includes(String(q.section) as C12Section) && !fams.has(pool.famOf.get(String(q.id)) as string),
          );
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
          diffGot.set(d.difficulty, (diffGot.get(d.difficulty) ?? 0) + d.marks);
          drawn.push(d);
        }
        if (failed) break;
      }
      if (failed) continue;
      if (opts.orChoices !== false) {
        addOrAlternatives(
          pool,
          drawn,
          C12_CT_OR,
          seededRng(`${def.key}|or#${attempt}`),
          () => chapterRows,
          (q) => (rowUse.get(String(q.id)) ?? 0) * 4 + (famUse.get(pool.famOf.get(String(q.id)) as string) ?? 0) * 2,
        );
      }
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
    for (const q of done.questions.flatMap((x) => (x.alt ? [x, x.alt] : [x]))) {
      rowUse.set(q.id, (rowUse.get(q.id) ?? 0) + 1);
      famUse.set(q.family, (famUse.get(q.family) ?? 0) + 1);
    }
    papers.push({ def, paper: done });
  }
  return { papers, rowUse };
}
