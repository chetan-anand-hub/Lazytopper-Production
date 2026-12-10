// src/services/missingPagePlan.ts
//
// MISSING-PAGE-1 (review S4, 10 Dec 2026) — an "Upload the missing / clearer page" grade can list many questions (FM-M-07 listed 13).
// As ONE synchronous call, a slow grade could time out on the device AFTER the server graded and charged it: nothing merged, and
// tapping again graded (and charged) a second time. So the grade goes through the EXISTING background-job path
// (ai/gradingJobs.ts, `Prefer: respond-async` + poll):
//
//   • RETRY NEVER CHARGES TWICE. The job is kept in a per-paper store; the same page sent again is the SAME request body — its
//     plan key is derived from the content (`missingPageKey`), never minted fresh — so gradingJobs' body fingerprint RESUMES the
//     stored job (no second POST, no second charge) instead of submitting a new one.
//   • A CLOSED TAB STILL MERGES. The request carries the paper's record plan with a CARRY (services/planCarry.ts): every other row
//     of the paper as it stands, and the listed rows' current rows (`prior`). When the job ends, the server merges exactly as the
//     page does and saves the merged paper (DURABLE-RESULTS-1), MI flagged "pending" for exactly one reader.
//
// PURE apart from the platform digest (crypto.subtle) and the in-memory job store.

import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import type { ObjectiveScore } from "./chapterTestGradeService";
import type { PersistedWorksheet } from "./worksheetSessionStore";
import type { SessionFocusAggregates, SessionSubject } from "./sessionRecords";
import { planIfFits, type ChapterTestRecordPlan, type FullMockRecordPlan, type WorksheetRecordPlan } from "./durableRecordPlan";
import { memoryJobStore, type GradingJobOptions } from "../ai/gradingJobs";
import type { PlanCarry } from "./planCarry";

/** A plan key from the submission's CONTENT (paper, listed questions, the page itself): the same page sent again is the same key,
 *  so its request is byte-identical and resumes the same job. 32 hex (durableRecordPlan KEY_RE). */
export async function missingPageKey(worksheetId: string, qNumbers: ReadonlyArray<number>, imageBase64: string): Promise<string> {
  const text = `missing-page|${worksheetId}|${qNumbers.join(",")}|${imageBase64}`;
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** The per-paper job options: an in-memory store (this tab) — a retry of the same page resumes its job; after a reload the
 *  server has already merged the paper into the account (the carried plan). */
export function missingPageJob(worksheetId: string): GradingJobOptions {
  return { store: memoryJobStore(`missing-page:${worksheetId}`), paperKey: `missing-page:${worksheetId}` };
}

/** The carry for a missing-page grade over `rows` (the paper's rows in the plan's grading order): the listed indexes are
 *  re-graded (in that order), their current rows kept as `prior`; every other row is kept as it is. PURE. */
export function missingPageCarry(rows: ReadonlyArray<WorksheetQuestionGrade>, listed: ReadonlyArray<number>): PlanCarry {
  const set = new Set(listed);
  return {
    total: rows.length,
    kept: rows.flatMap((row, index) => (set.has(index) ? [] : [{ index, row }])),
    remaining: [...listed],
    prior: listed.map((index) => ({ index, row: rows[index] })),
  };
}

/**
 * The record plan a missing-page grade carries, or undefined when the paper cannot be laid out as its original grade (a row
 * missing, a listed question not in the written part) or the plan is too large to send — the grade then still runs as a job and
 * the page saves the merge itself. Chapter Test / Full Mock: the written questions in paper order (the complement of the frozen
 * Section A score). Worksheet: every question, in the result's order. PURE.
 */
export function missingPagePlanFor(
  kind: "chapter-test" | "full-mock",
  a: { key: string; code: string; subject: SessionSubject; topicKey?: string; paper: PersistedWorksheet; objective: ObjectiveScore; response: WorksheetGradeResponse; listed: number[]; focus?: SessionFocusAggregates },
): ChapterTestRecordPlan | FullMockRecordPlan | undefined {
  const objectiveQs = new Set(a.objective.results.map((r) => r.qNumber));
  const subj = a.paper.questions.map((q) => q.qNumber).filter((n) => !objectiveQs.has(n));
  const rows = subj.map((n) => a.response.results.find((r) => r.qNumber === n));
  if (rows.some((r) => !r)) return undefined;
  const listedIdx = a.listed.map((n) => subj.indexOf(n));
  if (listedIdx.some((i) => i < 0)) return undefined;
  const carry = missingPageCarry(rows as WorksheetQuestionGrade[], listedIdx);
  const base = { v: 1 as const, key: a.key, code: a.code, subject: a.subject, paper: a.paper, objective: a.objective, subjectiveQNumbers: subj, carry };
  return kind === "chapter-test"
    ? planIfFits<ChapterTestRecordPlan>({ ...base, kind: "chapter-test", topicKey: a.topicKey ?? "" })
    : planIfFits<FullMockRecordPlan>({ ...base, kind: "full-mock", ...(a.focus ? { focus: a.focus } : {}) });
}

/** The Worksheet's plan: the worksheet whole, its result rows in order, the listed indexes re-graded. PURE. */
export function missingPageWorksheetPlan(a: { key: string; code: string; worksheet: PersistedWorksheet; response: WorksheetGradeResponse; indexes: number[] }): WorksheetRecordPlan | undefined {
  const qs = a.worksheet.questions.map((q) => q.qNumber);
  if (a.response.results.length !== qs.length || a.response.results.some((r, i) => r.qNumber !== qs[i])) return undefined;
  return planIfFits<WorksheetRecordPlan>({ v: 1, key: a.key, kind: "worksheet", code: a.code, worksheet: a.worksheet, carry: missingPageCarry(a.response.results, a.indexes) });
}
