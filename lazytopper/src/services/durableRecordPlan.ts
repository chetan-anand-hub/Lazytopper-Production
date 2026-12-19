// src/services/durableRecordPlan.ts
//
// DURABLE-RESULTS-1 (owner request 10 Dec 2026: "even if a student closes the window, his progress and grading gets saved
// on cloud … he can come back later and see his results").
//
// A background grade (GRADING-JOBS-1) used to reach the student's account ONLY through the page: the server graded, the
// page polled, and the page wrote the durable session record. Close the tab mid-grade and the result lived only in the
// 24-hour job record, reachable only from the same tab. Now the page sends, WITH the grade request, a RECORD PLAN: the
// facts it would itself use to build the record (the paper, its code, the objective score frozen at submit). When the job
// finishes, the SERVER calls `finalizeRecordPlan` — this file, loaded through the server's on-demand `.ts` transpile — and
// writes the record and its per-question payload into the student's account, in the same transaction that ends the job.
//
// ONE BUILDER. `finalizeRecordPlan` composes exactly the functions the grade services call (paperGradeResponse.ts +
// sessionRecordBuilders.ts), so the server's record is the page's record (parity pinned by durableRecordPlan.test.ts,
// which runs the real grade services against the same fixtures). Same doc id (the paper's code), so the page's own
// later write lands on the same document: never a duplicate, never counted twice.
//
// MISTAKE INTELLIGENCE, EXACTLY ONCE. MI intake is the page's (recordMistake / recordAttempt, on stable per-question ids,
// so a repeat REPLACES and never adds). A server-written record carries `miIntake: "pending"` and its payload carries the
// exact rows and question facts the page would have fed MI. If the page is still open it feeds MI itself and rewrites the
// record without the flag; if it was closed, the next app open (any device) feeds MI from the payload and clears the flag
// (services/gradedWhileAway.ts). Either way each question reaches MI on its stable id — once.
//
// TEXT ONLY: the plan carries the paper's printed questions and the objective score. NEVER an image (minors' data).
// PURE: no Firebase, no window, no fetch — the server runs it in plain Node.

import { mergeOrResponse } from "../lib/orChoiceMerge";
import type { CheckSolutionResponse, WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "./worksheetSessionStore";
import type { ObjectiveScore } from "./chapterTestGradeService";
import type { SessionFocusAggregates, SessionPerQuestionPayload, SessionRecord, SessionSubject, SessionSurface, SessionTopicSource } from "./sessionRecords";
import type { DetectionOverrideLog } from "./practiceInsights";
import type { CiQuestionFiling } from "../utils/checkImprovePaper";
import { ciPaperRecord, ciPaperShown, ciSingleRecord, type CiDetectedLite, type CiMiItem, type CiQuestionTopic, type CiSingleMi } from "./ciRecordBuilders";
import { isGradedQuestion, withEffectiveCounts } from "../lib/mistakeDisplay";
import { chapterTestFinalResponse, fullMockFinalResponse, worksheetFinalResponse } from "./paperGradeResponse";
import { buildChapterTestSessionRecord, buildFullMockSessionRecord, buildWorksheetSessionRecord } from "./sessionRecordBuilders";
import { isPlanCarry, mergeCarriedBody, type PlanCarry } from "./planCarry";

export const RECORD_PLAN_VERSION = 1 as const;
/** A plan larger than this is not sent (the request still grades; the page writes the record as before). */
export const RECORD_PLAN_MAX_BYTES = 400_000;
/** The value a server-written record carries until the page has fed its questions to Mistake Intelligence. */
export const MI_INTAKE_PENDING = "pending" as const;

/** Every plan carries a one-time `key` (newPlanKey): the server copies it onto the record as `miIntakeKey`, so the page that
 *  sent the grade can CLAIM the MI intake for exactly this grade (gradedWhileAway.claimMiIntake). */
/** MISSING-PAGE-1 (owner ruling D): a "grade the remaining N" subset carries the whole paper's plan with the rows already final
 *  (services/planCarry.ts); the server merges the subset into them before building the record. Absent on a whole-paper grade. */
interface CarriedPlan {
  carry?: PlanCarry;
}
export interface WorksheetRecordPlan extends CarriedPlan {
  v: typeof RECORD_PLAN_VERSION;
  key: string;
  kind: "worksheet";
  code: string;
  worksheet: PersistedWorksheet;
}
export interface ChapterTestRecordPlan extends CarriedPlan {
  v: typeof RECORD_PLAN_VERSION;
  key: string;
  kind: "chapter-test";
  code: string;
  subject: SessionSubject;
  topicKey: string;
  paper: PersistedWorksheet;
  objective: ObjectiveScore;
  /** The qNumbers sent to the grader, in the order they were sent (the job's question order). */
  subjectiveQNumbers: number[];
}
export interface FullMockRecordPlan extends CarriedPlan {
  v: typeof RECORD_PLAN_VERSION;
  key: string;
  kind: "full-mock";
  code: string;
  subject: SessionSubject;
  paper: PersistedWorksheet;
  objective: ObjectiveScore;
  subjectiveQNumbers: number[];
  focus?: SessionFocusAggregates;
}
/** DURABLE-CI-1 — an Answer Checker WHOLE PAPER (multi-question upload). The chapters are looked up BEFORE the grade is sent (the
 *  page's own per-question read), so the server files each question under its own subject and chapter, exactly as the page does. */
export interface CiPaperRecordPlan extends CarriedPlan {
  v: typeof RECORD_PLAN_VERSION;
  key: string;
  kind: "ci-paper";
  code: string;
  /** The session name minted with the code (the mixed title is derived from the graded paper, as on the page). */
  title: string;
  filing: CiQuestionFiling;
  /** The paper's provenance when it is not mixed (deriveTopicSource of the confirmed read). */
  topicSource: SessionTopicSource;
  topics: CiQuestionTopic[];
  detected: CiDetectedLite[];
  /** The earlier saved copy of this paper, only when it holds a revealed question (its worked solution is carried). */
  earlier?: { results: WorksheetQuestionGrade[] };
}
/** DURABLE-CI-1 — an Answer Checker SINGLE question (the one-question job's body is a single check reply). */
export interface CiSingleRecordPlan {
  v: typeof RECORD_PLAN_VERSION;
  key: string;
  kind: "ci-single";
  code: string;
  title: string;
  subject: "Maths" | "Science";
  topicName: string;
  topicSlug: string;
  topicSource: SessionTopicSource;
  question: string;
  marksSource?: string;
  detectionOverride?: DetectionOverrideLog | null;
}
export type RecordPlan = WorksheetRecordPlan | ChapterTestRecordPlan | FullMockRecordPlan | CiPaperRecordPlan | CiSingleRecordPlan;

/** The question facts the MI front door reads (`record*Question` reads exactly these). */
export type MiQuestion = Pick<PersistedWorksheetQuestion, "qNumber" | "id" | "subject" | "topicKey" | "topicLabel" | "questionText">;
/** What the page would have fed MI for this grade, kept on the server-written payload for the next app open. */
export interface ServerMiIntake {
  v: typeof RECORD_PLAN_VERSION;
  surface: Extract<SessionSurface, "worksheet" | "chapter-test" | "full-mock" | "check-improve">;
  /** The submission identity (`ws:` / `ct:` / `fm:` + worksheetId + qN are the stable MI ids). */
  worksheetId: string;
  items: Array<{ q: MiQuestion; g: WorksheetQuestionGrade }>;
  /** DURABLE-CI-1 — an Answer Checker paper: one item per recorded question (its own filing), fed in this order. */
  ci?: CiMiItem[];
  /** DURABLE-CI-1 — an Answer Checker single check: the one thing it feeds. */
  ciSingle?: CiSingleMi;
}

/** The list an MI reader feeds, in order (progress `miIntakeFed` indexes it): bank items, an Answer Checker paper's items, or the
 *  single check's one. PURE. */
export function intakeFeedList(mi: ServerMiIntake): ReadonlyArray<unknown> {
  if (Array.isArray(mi.ci)) return mi.ci;
  if (mi.ciSingle) return [mi.ciSingle];
  return mi.items;
}

export interface DurableResult {
  record: SessionRecord;
  payload: SessionPerQuestionPayload;
  mi: ServerMiIntake;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string" && v.length > 0;
/** A paper code is a Firestore-safe doc id the client minted (WS- / CT- / FM-): letters, digits, dashes, underscores. */
const CODE_RE = /^(WS|CT|FM|CI)-[A-Za-z0-9_-]{1,60}$/;
/** A plan key: 16-64 url-safe characters (newPlanKey makes 32 hex). */
const KEY_RE = /^[A-Za-z0-9_-]{16,64}$/;

/** A fresh one-time plan key: 32 hex from the platform's CSPRNG (never Math.random). */
export function newPlanKey(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function isPaper(v: unknown): v is PersistedWorksheet {
  if (!isObj(v) || !isStr(v.worksheetId) || !Array.isArray(v.questions) || v.questions.length === 0) return false;
  return v.questions.every((q) => isObj(q) && Number.isInteger(q.qNumber) && typeof q.questionText === "string");
}
function isObjective(v: unknown): v is ObjectiveScore {
  return isObj(v) && Array.isArray(v.results) && v.results.every((r) => isObj(r) && Number.isInteger(r.qNumber) && typeof r.awarded === "number" && typeof r.total === "number");
}
const isSubject = (v: unknown): v is SessionSubject => v === "maths" || v === "science";
const isTopicSource = (v: unknown): v is SessionTopicSource => v === "bank-matched" || v === "confirmed" || v === "inferred" || v === "mixed";

/**
 * Structural check of an UNTRUSTED plan (it arrives in the request body). A plan can only ever write into the verified
 * caller's OWN `sessionRecords/{uid}` (the server takes the uid from the verified token, never from the plan) — the same
 * documents the deployed rules already let that student write from the browser — so this guards shape, not privilege.
 */
export function isRecordPlan(v: unknown): v is RecordPlan {
  if (!isObj(v) || v.v !== RECORD_PLAN_VERSION || !isStr(v.code) || !CODE_RE.test(v.code)) return false;
  if (!isStr(v.key) || !KEY_RE.test(v.key)) return false;
  if (v.carry !== undefined && !isPlanCarry(v.carry)) return false;
  if (v.kind === "worksheet") return v.code.startsWith("WS-") && isPaper(v.worksheet);
  if (v.kind === "ci-paper" || v.kind === "ci-single") {
    if (!v.code.startsWith("CI-") || typeof v.title !== "string" || !isTopicSource(v.topicSource)) return false;
    if (v.kind === "ci-single") {
      return (v.subject === "Maths" || v.subject === "Science") && typeof v.topicName === "string" && typeof v.topicSlug === "string" && typeof v.question === "string";
    }
    const f = v.filing as Record<string, unknown> | undefined;
    if (!isObj(f) || (f.subject !== "Maths" && f.subject !== "Science") || typeof f.topicName !== "string" || typeof f.topicSlug !== "string") return false;
    if (!Array.isArray(v.topics) || !v.topics.every((t) => isObj(t) && Number.isInteger(t.qNumber) && typeof t.topicSlug === "string" && typeof t.topicName === "string")) return false;
    if (!Array.isArray(v.detected) || !v.detected.every((d) => isObj(d) && Number.isInteger(d.questionNumber) && typeof d.questionText === "string")) return false;
    if (v.earlier !== undefined && !(isObj(v.earlier) && Array.isArray(v.earlier.results))) return false;
    return true;
  }
  if (v.kind !== "chapter-test" && v.kind !== "full-mock") return false;
  if (!v.code.startsWith(v.kind === "chapter-test" ? "CT-" : "FM-")) return false;
  if (!isSubject(v.subject) || !isPaper(v.paper) || !isObjective(v.objective)) return false;
  if (!Array.isArray(v.subjectiveQNumbers) || !v.subjectiveQNumbers.every((n) => Number.isInteger(n))) return false;
  // a shape check of the plan's field (a string is required), never a chapter compare
  const topicKeyType = typeof v["topicKey"];
  if (v.kind === "chapter-test" && topicKeyType !== "string") return false;
  return true;
}

function miQuestionOf(q: PersistedWorksheetQuestion): MiQuestion {
  return { qNumber: q.qNumber, id: q.id, subject: q.subject, topicKey: q.topicKey, topicLabel: q.topicLabel, questionText: q.questionText };
}

/**
 * The record, its per-question payload and its MI intake for a finished grade — the page's own composition:
 *   worksheet    : worksheetFinalResponse → buildWorksheetSessionRecord        (worksheetGradeService.gradeWorksheetAndRecord)
 *   chapter-test : chapterTestFinalResponse → buildChapterTestSessionRecord     (chapterTestGradeService.gradeChapterTestUpload)
 *   full-mock    : fullMockFinalResponse → buildFullMockSessionRecord           (fullMockGradeService.gradeFullMockUpload)
 * `body` is the grade body the page would have received (the job's final v2 body, or the interrupted job's rows with
 * totals). Null when there is nothing honest to record (not ok / no rows / a plan that does not fit the body).
 */
export function finalizeRecordPlan(plan: RecordPlan, gradeBody: WorksheetGradeResponse | null | undefined, uid: string): DurableResult | null {
  // DURABLE-CI-1 — an Answer Checker single check: its body is the single check reply (never a paper's rows).
  if (plan.kind === "ci-single") {
    const graded = gradeBody as unknown as CheckSolutionResponse | null | undefined;
    if (!uid || !graded || Array.isArray((graded as { results?: unknown }).results)) return null;
    const built = ciSingleRecord({ ...plan, graded, uid });
    if (!built) return null;
    return { record: built.record, payload: built.payload, mi: { v: RECORD_PLAN_VERSION, surface: "check-improve", worksheetId: built.record.worksheetId, items: [], ciSingle: built.mi } };
  }
  // TS-OR-CHOICE-1: an internal choice's two rows become ONE (lib/orChoice) - the same merge the page applies to its reply, so the
  // server's record of a closed page agrees with the page. Identity for every paper without OR choices.
  const orBody = plan.kind === "ci-paper" ? gradeBody : mergeOrResponse(plan.kind === "worksheet" ? plan.worksheet.questions : plan.paper.questions, gradeBody);
  // MISSING-PAGE-1 (ruling D): a carried subset's rows go back into the paper first — the page's own merge (planCarry.ts).
  const body = plan.carry ? mergeCarriedBody(plan.carry, planWorksheetId(plan), orBody) : orBody;
  if (plan.kind === "ci-paper") {
    // DURABLE-CI-1 — an Answer Checker whole paper: the page's composition (ciRecordBuilders.ts), filed per question.
    if (!uid || !body || body.ok !== true || !Array.isArray(body.results) || body.results.length === 0) return null;
    const shown = ciPaperShown({ raw: body, topics: plan.topics, detected: plan.detected, earlier: plan.earlier ?? null });
    const built = ciPaperRecord({ code: plan.code, title: plan.title, filing: plan.filing, topicSource: plan.topicSource, shown, detected: plan.detected, uid });
    if (!built) return null;
    return { record: built.record, payload: built.payload, mi: { v: RECORD_PLAN_VERSION, surface: "check-improve", worksheetId: built.record.worksheetId, items: [], ci: built.items } };
  }
  if (!uid || !body || body.ok !== true || !Array.isArray(body.results) || body.results.length === 0) return null;
  if (plan.kind === "worksheet") {
    const ws = plan.worksheet;
    if (body.results.length !== ws.questions.length) return null;
    const response = worksheetFinalResponse(ws, body);
    const record = buildWorksheetSessionRecord(ws, response, { code: plan.code }, uid);
    const qBy = new Map(ws.questions.map((q) => [q.qNumber, q]));
    const items = response.results.flatMap((g) => {
      const q = qBy.get(g.qNumber);
      return q ? [{ q: miQuestionOf(q), g }] : [];
    });
    return {
      record,
      payload: { ref: record.perQuestionRef, code: plan.code, worksheetId: ws.worksheetId, surface: "worksheet", gradedAt: record.gradedAt, response },
      mi: { v: RECORD_PLAN_VERSION, surface: "worksheet", worksheetId: ws.worksheetId, items },
    };
  }
  const { paper, objective } = plan;
  const qBy = new Map(paper.questions.map((q) => [q.qNumber, q]));
  const subjectiveQuestions = plan.subjectiveQNumbers.map((n) => qBy.get(n)).filter((q): q is PersistedWorksheetQuestion => !!q);
  if (subjectiveQuestions.length !== plan.subjectiveQNumbers.length || body.results.length !== subjectiveQuestions.length) return null;
  const args = { paper, objective, subjectiveQuestions, subjectiveResponse: body };
  const response = plan.kind === "chapter-test" ? chapterTestFinalResponse(args) : fullMockFinalResponse(args);
  const record =
    plan.kind === "chapter-test"
      ? buildChapterTestSessionRecord({ paper, code: plan.code, subject: plan.subject, topicKey: plan.topicKey, response, uid })
      : buildFullMockSessionRecord({ paper, code: plan.code, subject: plan.subject, response, uid, ...(plan.focus ? { focus: plan.focus } : {}) });
  // The page feeds MI the SUBJECTIVE rows of the grade (objective picks never carry a mistake type).
  const subjBy = new Map(subjectiveQuestions.map((q) => [q.qNumber, q]));
  const items = withEffectiveCounts(body).results.flatMap((g) => {
    const q = subjBy.get(g.qNumber);
    return q ? [{ q: miQuestionOf(q), g }] : [];
  });
  return {
    record,
    payload: { ref: record.perQuestionRef, code: plan.code, worksheetId: paper.worksheetId, surface: plan.kind, gradedAt: record.gradedAt, response },
    mi: { v: RECORD_PLAN_VERSION, surface: plan.kind, worksheetId: paper.worksheetId, items },
  };
}

/** Totals the server's way, from an interrupted job's rows (the same reduction the job client uses for a merged paper). */
export function interruptedBody(worksheetId: string, results: WorksheetQuestionGrade[]): WorksheetGradeResponse {
  const graded = results.filter((r) => isGradedQuestion(r));
  const half = (n: number) => Math.round(n * 2) / 2;
  return {
    ok: true,
    worksheetId,
    results,
    totalQuestions: results.length,
    gradedCount: graded.length,
    pendingCount: results.length - graded.length,
    gradedMarksAwarded: half(graded.reduce((s, r) => s + (Number(r.marksAwarded) || 0), 0)),
    gradedMarksTotal: half(graded.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0)),
    worksheetTotalMarks: half(results.reduce((s, r) => s + (Number(r.totalMarks) || 0), 0)),
    summary: "",
  };
}

/** The plan's paper identity (the record's `worksheetId`): RECORD-SAFE-1 — a plan never replaces another paper's record. */
export function planWorksheetId(plan: RecordPlan): string {
  if (plan.kind === "ci-paper" || plan.kind === "ci-single") return `ci:${plan.code}`; // buildCheckImproveSessionRecord's anchor
  return plan.kind === "worksheet" ? plan.worksheet.worksheetId : plan.paper.worksheetId;
}

/** The plan to send, or undefined when it is too large to send (the page then saves the record itself, as before). PURE. */
export function planIfFits<P extends RecordPlan>(plan: P): P | undefined {
  try {
    return JSON.stringify(plan).length <= RECORD_PLAN_MAX_BYTES ? plan : undefined;
  } catch {
    return undefined;
  }
}
