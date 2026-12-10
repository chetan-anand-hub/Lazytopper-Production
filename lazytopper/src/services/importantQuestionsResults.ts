// src/services/importantQuestionsResults.ts
//
// IQ-RESULTS-1 (owner-approved design, 9 Dec 2026) — "My results" for Important Questions.
//
// WHAT IS STORED. Every FRESH answer check on the Important Questions page (never a cache restore,
// never a check that was not graded) writes ONE durable document holding what the "My results"
// panel needs to re-open it: the question text, the subject and chapter, the marks, the date, and
// the graded response (the one-question shape the Answer Checker single path already produces -
// `singleCheckToWorksheetResponse`, copied here as `iqCheckToResponse` for PERF-3) — enough for the stored scorecard and the graded sheet.
//
// WHERE. `sessionRecords/{uid}/iqChecks/{code}` — inside the student's own `sessionRecords/{uid}`
// tree, so the deployed rule (`match /sessionRecords/{uid} { match /{document=**} { owner } }`)
// already covers it: NO rules change. Mapped in studentDataMap.ts, so account export and erasure
// reach it.
//
// WHY A SUB-COLLECTION OF ITS OWN, NOT A NEW `SessionSurface` IN `records` (a deliberate refinement
// of the approved design, same intent, same tree). A new surface in `records` would have to:
//   - widen `VALID_SURFACES` in sessionRecords.ts, which two CI gates freeze byte-for-byte
//     (check_improve_overlay_additive_acceptance / quick_practice_overlay_additive_acceptance:
//     "the read predicate and the VALID_SURFACES allow-list are unchanged");
//   - share the device mirror's 200-record / 25-payload caps, so a student checking 150 important
//     questions would push their worksheets and tests out of the fast local list;
//   - be filtered out again by every reader of `records` that iterates all surfaces (Home, Me,
//     the guide, feedback, admin), each a place to get it wrong.
// Kept apart, none of that is touched, and NOTHING here feeds progress or Mistake Intelligence: the
// check's marks and mistakes already reach them through recordAttempt + recordMistake (surface
// "solution-checker"), exactly as before. This store is a history artifact only.
//
// IDENTITY / NO DUPLICATES. The code is derived from the SAME submission identity recordAttempt uses
// (`attemptDedupKey`, surface "solution-checker" + question id + the answer's own key), so re-checking
// the same answer REPLACES its record (latest wins, like the attempt) and a new answer is a new one.
// A cache restore re-renders the card but never writes. The device copy is checked first: an
// identical grade writes nothing.
//
// OLDER CHECKS. A check made before this store existed has only its attempt. Those are listed as
// marks + date only (`olderIqAttemptRows`), from this device's attempts, never with a scorecard.

import { singleNotFoundAsNotAttempted } from "../lib/notFoundNotAttempted";
import type { AuthUser } from "../context/AuthContext";
import type { CheckSolutionResponse, WorksheetGradeResponse } from "../ai/aiClient";
import { isFirestoreEnabled, withFirestore } from "./firestoreSdk";
import { attemptDedupKey } from "./attemptDedupKey";
import { stableHash8, type SessionSubject } from "./sessionRecords";
import type { PracticeAttempt } from "./practiceInsights";
import { isGradedQuestion, v2GradeFields } from "../lib/mistakeDisplay";

// PERF-3 — this module imports ONLY modules that already live in the app's entry chunk
// (firestoreSdk, attemptDedupKey, sessionRecords, mistakeDisplay; practiceInsights as a type).
// Importing a module that sits inside a route's shared chunk (checkImproveGradeService, the
// scorecard, the print doc) from a NEW lazy chunk makes Rollup split that module out, and the
// split chunk's name lands in the entry's preload map (measured: +340 B raw, over budget). The
// scorecard and the graded sheet are therefore reached through their EXISTING lazy entries
// (SurfaceHistoryReopen, worksheetPdfExport), and the one-question adapter is a copy, below.

/**
 * A COPY of `singleCheckToWorksheetResponse` (services/checkImproveGradeService.ts) - the Answer
 * Checker single path's one-question adapter - kept here for PERF-3 (see above). Pinned to the
 * original output-for-output by importantQuestionsResults.test.ts (LOCK-STEP): a change there
 * fails CI until this copy matches. Pure; grade numbers pass through untouched.
 */
export function iqCheckToResponse(graded: CheckSolutionResponse): WorksheetGradeResponse {
  const totalMarks = Number(graded.totalMarks) || 0;
  const marksAwarded = Number(graded.marksAwarded) || 0;
  // MISSING-PAGE-1 (owner ruling 10 Dec 2026, every surface): the answer not found on the page is "Not attempted · 0" (MI is fed
  // from the RAW check, which stays not graded — so never a mistake); an unreadable answer stays not graded.
  const result = singleNotFoundAsNotAttempted({
    qNumber: 1,
    couldNotRead: false,
    totalMarks,
    ok: true,
    marksAwarded,
    percentage: Number(graded.percentage) || 0,
    annotatedSteps: graded.annotatedSteps ?? [],
    mistakeSummary: graded.mistakeSummary ?? {
      conceptual: 0,
      calculation: 0,
      silly: 0,
      presentation: 0,
    },
    teacherNote: graded.teacherNote ?? "",
    ...(graded.objective === true ? { objective: true } : {}),
    ...v2GradeFields(graded),
    // MISSING-PAGE-1: the grader's note on a not-graded answer travels, so "not found on the page" is told from "could not read".
    ...(graded.couldNotRead === true && typeof (graded as { note?: unknown }).note === "string" ? { note: (graded as { note?: string }).note } : {}),
    // GRADED-SHEET-V2 (owner 9 Dec 21:18) — the full worked solution the check returned (AC-SOLUTION-1) is kept on the
    // saved result, so a re-opened check's graded sheet prints it too. Display only: no mark, type or MI reads it.
    ...(graded.modelSolution ? { modelSolution: graded.modelSolution } : {}),
  } as WorksheetGradeResponse["results"][number]);
  if (!isGradedQuestion(result)) {
    return {
      ok: true,
      results: [result],
      totalQuestions: 1,
      gradedCount: 0,
      pendingCount: 1,
      gradedMarksAwarded: 0,
      gradedMarksTotal: 0,
      worksheetTotalMarks: totalMarks,
    };
  }
  return {
    ok: true,
    results: [result],
    totalQuestions: 1,
    gradedCount: 1,
    pendingCount: 0,
    gradedMarksAwarded: Number(result.marksAwarded) || 0,
    gradedMarksTotal: totalMarks,
    worksheetTotalMarks: totalMarks,
  };
}

/** One line of the question for a row / card title (the full text is kept on the record). */
export function iqRowTitle(text: string, max = 110): string {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (!t) return "Important question";
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

export function iqDateLabel(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

/** The sub-collection under `sessionRecords/{uid}` (studentDataMap: sessionRecords.iqChecks). */
export const IQ_CHECKS_COLLECTION = "iqChecks";
/** The attempt surface the Important Questions checker records under (SolutionChecker's default). */
export const IQ_ATTEMPT_SURFACE = "solution-checker";
/** Device mirror: the newest checks only. The cloud holds every one. */
export const MAX_LOCAL_IQ_CHECKS = 40;
/** The cloud read on opening the panel: the newest only (one indexed query, no full scan). */
export const IQ_CLOUD_READ_LIMIT = 100;
const QUESTION_TEXT_MAX_CHARS = 4000;

export interface IqCheckRecord {
  /** IQ-{M|S}-{8 hex}: the doc id. */
  id: string;
  /** The Important Questions row id (`ple-hpq-101`, `2026-MNM-02`, …). */
  questionId: string;
  /** The question as the student saw it (bounded). */
  questionText: string;
  subject: SessionSubject;
  /** The chapter label the page grouped it under. */
  topic: string;
  /** Graded marks (a check that was not graded is never stored). */
  marksAwarded: number;
  marksTotal: number;
  /** ms epoch of the grade. */
  gradedAt: number;
  /** The practice attempt's doc id this check also wrote — older rows are de-duplicated against it. */
  attemptId: string;
  /** The graded response, one question, for the scorecard and the graded sheet. */
  response: WorksheetGradeResponse;
  v: 1;
}

/** The attempt doc id recordAttempt writes for an Important Questions check (its exact rule). */
export function iqAttemptId(
  uid: string,
  ctx: { questionId: string; question: string; topic: string; answerKey?: string },
): string {
  const key = attemptDedupKey(uid, {
    surface: IQ_ATTEMPT_SURFACE,
    questionId: ctx.questionId,
    question: ctx.question,
    topic: ctx.topic,
    answerKey: ctx.answerKey,
  });
  return key.replace(/[/.#$[\]\s]/g, "_");
}

/** IQ-{M|S}-{hash}: a pure function of the submission identity (never random). */
export function iqCheckCode(subject: SessionSubject, attemptId: string): string {
  return `IQ-${subject === "science" ? "S" : "M"}-${stableHash8(attemptId).toUpperCase()}`;
}

function toSubject(subject: string): SessionSubject {
  return /sci/i.test(String(subject || "")) ? "science" : "maths";
}

/** PURE. The record for one graded check, or null when nothing was graded (no fabricated entry). */
export function buildIqCheckRecord(args: {
  uid: string;
  questionId: string;
  questionText: string;
  subject: string;
  topic: string;
  answerKey?: string;
  result: CheckSolutionResponse;
  gradedAt: number;
}): IqCheckRecord | null {
  const { uid, questionId, questionText, subject, topic, answerKey, result, gradedAt } = args;
  if (!uid || !questionId || !result || result.ok === false) return null;
  if (!isGradedQuestion(result)) return null;
  const response = iqCheckToResponse(result);
  if (response.gradedCount <= 0) return null;
  const sub = toSubject(subject);
  const attemptId = iqAttemptId(uid, { questionId, question: questionText, topic, answerKey });
  return {
    id: iqCheckCode(sub, attemptId),
    questionId,
    questionText: String(questionText || "").trim().slice(0, QUESTION_TEXT_MAX_CHARS),
    subject: sub,
    topic: String(topic || "").trim(),
    marksAwarded: Number(response.gradedMarksAwarded) || 0,
    marksTotal: Number(response.gradedMarksTotal) || 0,
    gradedAt,
    attemptId,
    response,
    v: 1,
  };
}

// ── Device mirror ────────────────────────────────────────────────────────────

function localKey(uid: string): string {
  return `lazytopper.user.${uid}.iqChecks.v1`;
}

export function isIqCheckRecord(v: unknown): v is IqCheckRecord {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    /^IQ-[MS]-/.test(r.id) &&
    typeof r.questionId === "string" &&
    typeof r.gradedAt === "number" &&
    typeof r.marksAwarded === "number" &&
    typeof r.marksTotal === "number" &&
    !!r.response &&
    typeof r.response === "object" &&
    Array.isArray((r.response as { results?: unknown }).results)
  );
}

function readableUid(uid: string | null | undefined): string | null {
  return uid && uid !== "anonymous" ? uid : null;
}

/** This device's checks for `uid`, newest first. */
export function loadLocalIqChecks(uid: string | null | undefined): IqCheckRecord[] {
  const id = readableUid(uid);
  if (!id || typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(localKey(id));
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return (Array.isArray(parsed) ? parsed.filter(isIqCheckRecord) : []).sort((a, b) => b.gradedAt - a.gradedAt);
  } catch {
    return [];
  }
}

function writeLocal(uid: string, list: IqCheckRecord[]): void {
  try {
    const byId = new Map<string, IqCheckRecord>();
    for (const r of list) {
      const prev = byId.get(r.id);
      if (!prev || r.gradedAt >= prev.gradedAt) byId.set(r.id, r);
    }
    const trimmed = Array.from(byId.values())
      .sort((a, b) => b.gradedAt - a.gradedAt)
      .slice(0, MAX_LOCAL_IQ_CHECKS);
    window.localStorage.setItem(localKey(uid), JSON.stringify(trimmed));
  } catch {
    /* quota / SSR — best-effort mirror; Firestore is the durable copy */
  }
}

/** The same grade already stored under this code (re-render / double callback): nothing to write. */
function sameGrade(a: IqCheckRecord, b: IqCheckRecord): boolean {
  return a.id === b.id && a.marksAwarded === b.marksAwarded && a.marksTotal === b.marksTotal && JSON.stringify(a.response) === JSON.stringify(b.response);
}

export type PersistIqCheckOutcome = "recorded" | "unchanged" | "skipped-cache" | "skipped-not-graded" | "skipped-no-user";

/**
 * Persist ONE fresh Important Questions check. Honest-failure gated (signed-out / local / anonymous
 * write nothing), best-effort (a failure only logs — the grade is already on screen), idempotent by
 * code. Never grades, never charges, never records an attempt or a mistake.
 */
export function persistIqCheck(
  user: Pick<AuthUser, "uid" | "isLocalSession"> | null | undefined,
  args: {
    questionId: string;
    questionText: string;
    subject: string;
    topic: string;
    result: CheckSolutionResponse;
    fromCache: boolean;
    answerKey?: string;
    now?: number;
  },
): PersistIqCheckOutcome {
  if (args.fromCache) return "skipped-cache";
  const uid = user?.uid;
  if (!uid || user?.isLocalSession || uid === "anonymous") return "skipped-no-user";
  const record = buildIqCheckRecord({ ...args, uid, gradedAt: args.now ?? Date.now() });
  if (!record) return "skipped-not-graded";
  const local = loadLocalIqChecks(uid);
  const prev = local.find((r) => r.id === record.id);
  if (prev && sameGrade(prev, record)) return "unchanged";
  writeLocal(uid, [record, ...local.filter((r) => r.id !== record.id)]);
  if (isFirestoreEnabled()) {
    void withFirestore(({ fs, db }) => fs.setDoc(fs.doc(db, "sessionRecords", uid, IQ_CHECKS_COLLECTION, record.id), record)).catch(
      (error) => console.warn("[importantQuestionsResults] cloud write failed", error),
    );
  }
  return "recorded";
}

/** Device copy first, then the newest cloud checks merged in (cross-device). Never throws. */
export async function loadIqChecks(uid: string | null | undefined): Promise<IqCheckRecord[]> {
  const id = readableUid(uid);
  if (!id) return [];
  const local = loadLocalIqChecks(id);
  if (!isFirestoreEnabled()) return local;
  try {
    const snap = await withFirestore(({ fs, db }) =>
      fs.getDocs(
        fs.query(
          fs.collection(db, "sessionRecords", id, IQ_CHECKS_COLLECTION),
          fs.orderBy("gradedAt", "desc"),
          fs.limit(IQ_CLOUD_READ_LIMIT),
        ),
      ),
    );
    const cloud = snap.docs.map((d) => d.data()).filter(isIqCheckRecord);
    if (!cloud.length) return local;
    writeLocal(id, [...cloud, ...local]);
    const byId = new Map<string, IqCheckRecord>();
    for (const r of [...cloud, ...local]) {
      const prev = byId.get(r.id);
      if (!prev || r.gradedAt >= prev.gradedAt) byId.set(r.id, r);
    }
    return Array.from(byId.values()).sort((a, b) => b.gradedAt - a.gradedAt);
  } catch (error) {
    console.warn("[importantQuestionsResults] cloud read failed", error);
    return local;
  }
}

// ── Older checks: attempts only (marks + date, never a scorecard) ─────────────

export interface IqOlderRow {
  attemptId: string;
  questionId: string;
  marksAwarded: number;
  marksTotal: number;
  at: number;
}

/**
 * PURE. The Important Questions checks this device recorded as attempts but that have NO stored
 * result: an attempt under the checker's own surface ("solution-checker" — only the Important
 * Questions page grades through that identity; the practice card and the Quick Practice gate carry
 * their own), for a question on this page, not already listed as a stored result. Newest first.
 * A pre-identity (legacy) attempt has no surface in its id and is never guessed at.
 */
export function olderIqAttemptRows(
  attempts: readonly PracticeAttempt[],
  pageQuestionIds: ReadonlySet<string>,
  stored: readonly Pick<IqCheckRecord, "attemptId">[],
): IqOlderRow[] {
  const have = new Set(stored.map((r) => r.attemptId));
  const out: IqOlderRow[] = [];
  for (const a of attempts) {
    if (!a || typeof a.id !== "string" || !a.id.includes(`::${IQ_ATTEMPT_SURFACE}::`)) continue;
    if (!pageQuestionIds.has(a.questionId) || have.has(a.id)) continue;
    const total = Number(a.marksAvailable);
    if (!Number.isFinite(total) || total <= 0) continue;
    out.push({
      attemptId: a.id,
      questionId: a.questionId,
      marksAwarded: Number(a.marksScored) || 0,
      marksTotal: total,
      at: Number(a.timestamp) || 0,
    });
  }
  return out.sort((x, y) => y.at - x.at);
}
