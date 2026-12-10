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
import { memoryJobStore, resumableJob, sessionJobStore, type GradingJobOptions, type GradingJobStore } from "../ai/gradingJobs";
import type { PlanCarry } from "./planCarry";

/** A plan key from the submission's CONTENT (paper, listed questions, the page itself): the same page sent again is the same key,
 *  so its request is byte-identical and resumes the same job. 32 hex (durableRecordPlan KEY_RE). */
export async function missingPageKey(worksheetId: string, qNumbers: ReadonlyArray<number>, imageBase64: string): Promise<string> {
  const text = `missing-page|${worksheetId}|${qNumbers.join(",")}|${imageBase64}`;
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** What a missing-page job keeps beside it (text only): its content key and the result rows it re-grades. */
export interface MissingPageJobContext {
  key: string;
  indexes: number[];
}
function isMissingPageJobContext(v: unknown): v is MissingPageJobContext {
  const c = v as MissingPageJobContext;
  return !!c && typeof c.key === "string" && /^[0-9a-f]{32}$/.test(c.key) && Array.isArray(c.indexes) && c.indexes.every((i) => Number.isInteger(i) && i >= 0);
}

/** DURABLE-CI-1 (#2010 review N1): the per-student, per-paper job slot. sessionStorage (this tab, survives a reload) when there is
 *  a signed-in uid, else in memory. */
function missingPageStore(uid: string | null | undefined, worksheetId: string): GradingJobStore {
  return uid ? sessionJobStore(`missing-page:${uid}:${worksheetId}`) : memoryJobStore(`missing-page:${worksheetId}`);
}

/**
 * The per-paper job options (#2010 review N1 — never charged twice):
 *   • the job reference is kept in sessionStorage, keyed by uid + worksheetId, so a RELOAD mid-job resumes the same job;
 *   • the Idempotency-Key is derived from the content key (`mp-` + missingPageKey): the same page sent again — after a reload, a poll
 *     give-up, or a reply lost on the way — is the same request to the server's idempotency layer, which replays it (no new charge);
 *   • `resume` polls the stored job and sends nothing (a different page sent while an earlier one is still being graded waits for it).
 */
export function missingPageJob(worksheetId: string, opts: { uid?: string | null; key?: string; indexes?: number[]; resume?: boolean } = {}): GradingJobOptions {
  return {
    store: missingPageStore(opts.uid, worksheetId),
    paperKey: `missing-page:${worksheetId}`,
    ...(opts.key ? { idempotencyKey: `mp-${opts.key}`, context: { key: opts.key, indexes: opts.indexes ?? [] } satisfies MissingPageJobContext } : {}),
    ...(opts.resume ? { resumeOnly: true } : {}),
  };
}

/**
 * #2010 review N1 — a DIFFERENT page sent while an earlier missing-page grade of this paper is still stored (running, or its poll
 * gave up): the earlier one is finished first — its rows and key — instead of grading the same listed questions twice (and
 * charging both). Returns the earlier grade's key and rows, or null (none stored, or it is this very page: the normal resume). PURE
 * apart from the job store read.
 */
export function priorMissingPage(uid: string | null | undefined, worksheetId: string, key: string): MissingPageJobContext | null {
  const rec = resumableJob(missingPageStore(uid, worksheetId), `missing-page:${worksheetId}`);
  const ctx = rec?.context;
  return isMissingPageJobContext(ctx) && ctx.key !== key ? ctx : null;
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
