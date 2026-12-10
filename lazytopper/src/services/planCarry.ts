// src/services/planCarry.ts
//
// MISSING-PAGE-1 (owner ruling D, 10 Dec 2026) — "after 'grade the remaining N' the account record must end up as the MERGED
// graded record, never left as the interrupted partial."
//
// A background grade that was interrupted keeps its final rows, and the server saved the paper with them (DURABLE-RESULTS-1). "Grade
// the remaining N" then sends ONLY the interrupted questions (ai/gradingJobs.ts). Its rows are not the whole paper, so until now it
// carried no record plan: if the student closed the tab while those questions were being graded, the account kept the interrupted
// partial for good. Now the subset carries the whole paper's plan PLUS a CARRY: the rows already graded, each at its paper index,
// and the indexes this subset grades. When the subset ends, the server merges its rows into the carry — the SAME merge the page
// does (`mergeCarriedBody` is that merge; gradingJobs.ts uses it too) — and saves the merged paper through the same builders.
//
// TEXT ONLY (grade rows), PURE: loaded by the job client (lazy) and by the server's plan transpile.

import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { isGradedQuestion, isNotFoundOnPages } from "../lib/mistakeDisplay";

export interface PlanCarry {
  /** Every question of the paper's grade request (the job's question count). */
  total: number;
  /** The rows already final, at their 0-based index in the request. */
  kept: Array<{ index: number; row: WorksheetQuestionGrade }>;
  /** The 0-based indexes this subset grades, in the order it sends them (subset row k → paper index remaining[k]). */
  remaining: number[];
  /** MISSING-PAGE-1 ("Upload the missing / clearer page"): the rows the re-graded indexes HAD. A re-graded row replaces its prior
   *  row only when it came back a real grade; still not found / still unreadable keeps the prior row (never a guessed mark) —
   *  lib/missingPage.ts mergeMissingPageReply, the page's own merge. Absent ("grade the remaining N") = the new row always. */
  prior?: Array<{ index: number; row: WorksheetQuestionGrade }>;
}

const half = (n: number) => Math.round(n * 2) / 2;

/** Structural check of an untrusted carry. */
export function isPlanCarry(v: unknown): v is PlanCarry {
  const c = v as PlanCarry;
  if (!c || typeof c !== "object" || !Number.isInteger(c.total) || c.total <= 0 || c.total > 200) return false;
  if (!Array.isArray(c.kept) || !Array.isArray(c.remaining)) return false;
  const seen = new Set<number>();
  for (const k of c.kept) {
    if (!k || !Number.isInteger(k.index) || k.index < 0 || k.index >= c.total || !k.row || typeof k.row !== "object") return false;
    if (seen.has(k.index)) return false;
    seen.add(k.index);
  }
  for (const i of c.remaining) {
    if (!Number.isInteger(i) || i < 0 || i >= c.total || seen.has(i)) return false;
    seen.add(i);
  }
  if (c.prior !== undefined) {
    if (!Array.isArray(c.prior)) return false;
    const remaining = new Set(c.remaining);
    for (const p of c.prior) if (!p || !Number.isInteger(p.index) || !remaining.has(p.index) || !p.row || typeof p.row !== "object") return false;
  }
  return seen.size === c.total;
}

/**
 * The whole paper's body: the kept rows at their index, subset row k at `remaining[k]`, totals the server's way
 * (gradingJobs.ts totalsOf). Null when the subset body does not fit the carry. PURE.
 */
export function mergeCarriedBody(carry: PlanCarry, worksheetId: string, subset: WorksheetGradeResponse | null | undefined): WorksheetGradeResponse | null {
  if (!subset || subset.ok !== true || !Array.isArray(subset.results) || subset.results.length !== carry.remaining.length) return null;
  const byIndex = new Map<number, WorksheetQuestionGrade>();
  for (const k of carry.kept) byIndex.set(k.index, k.row);
  const prior = new Map((carry.prior ?? []).map((p) => [p.index, p.row] as const));
  subset.results.forEach((r, pos) => {
    const idx = carry.remaining[pos];
    if (idx === undefined) return;
    const was = prior.get(idx);
    byIndex.set(idx, was && !(isGradedQuestion(r) && !isNotFoundOnPages(r)) ? was : r);
  });
  const results: WorksheetQuestionGrade[] = [];
  for (let i = 0; i < carry.total; i += 1) {
    const r = byIndex.get(i);
    if (!r) return null;
    results.push(r);
  }
  const done = results.filter((r) => isGradedQuestion(r));
  return {
    ok: true,
    worksheetId,
    results,
    totalQuestions: results.length,
    gradedCount: done.length,
    pendingCount: results.length - done.length,
    gradedMarksAwarded: half(done.reduce((s, r) => s + (Number(r.marksAwarded) || 0), 0)),
    gradedMarksTotal: half(done.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0)),
    worksheetTotalMarks: half(results.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0)),
    // No summary: the server wrote none for the merged paper, and none is invented here.
    summary: "",
  };
}
