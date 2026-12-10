// src/services/worksheetGradeService.ts
//
// PR-E2b — the worksheet grade-loop orchestration (client side of the one-PDF
// structured grade). It is the seam between the persisted worksheet and the two
// shared moats:
//   1. the surface-agnostic structured grader (POST /api/grade-worksheet), and
//   2. Mistake Intelligence (the SINGLE front door `recordMistake`, + its score
//      twin `recordAttempt`).
//
// Responsibilities (kept out of the React component so they are unit-testable):
//   • build the grade request from a PersistedWorksheet (the caller owns the
//     getWorksheetSession fetch; this just maps it to the grader's input shape);
//   • persist the grade result by worksheetId so the student can revisit it;
//   • fan each LEGIBLE per-question result through `recordMistake` + `recordAttempt`
//     using a STABLE, worksheet-scoped questionId — so a re-upload that produces
//     the same result is deduped (idempotency) and weak-areas never double-count.
//
// MI routing itself (conceptual/calculation → weak-area; silly/presentation →
// careless insight) lives INSIDE recordMistake, derived from each result's
// per-step mistakeType — exactly as the wired Check & Improve path derives it.
// This module never writes an MI store directly and never re-classifies.

import { isNotFoundNotAttempted } from "../lib/notFoundNotAttempted";
import { noteFirstGraded } from "../analytics/firstGraded";
import type { AuthUser } from "../context/AuthContext";
import {
  gradeWorksheet,
  type CheckSolutionResponse,
  type PaidCallOptions,
  type WorksheetGradeResponse,
  type WorksheetQuestionGrade,
} from "../ai/aiClient";
import type { PersistedWorksheet } from "./worksheetSessionStore";
import { recordableInterruptedRows, recordedQNumbersOf } from "../ai/gradingJobRecords";
import { stampFromPaper } from "../components/results/sectionTypeLens";
import { saveWorksheetGrade, listStoredWorksheetsLite } from "./worksheetSessionStore";
import { recordMistake, type RecordMistakeOutcome } from "./mistakeIntelligence";
import { isGradedQuestion, v2GradeFields } from "../lib/mistakeDisplay";
import { conceptForBankQuestionId } from "./mistakeConcept";
import { applyReveal, bankModelOf, revealPick } from "../lib/revealAnswer";
import { worksheetFinalResponse } from "./paperGradeResponse";
import { contentPlanKey } from "./contentPlanKey";
import { finalizeRecordPlan, interruptedBody, newPlanKey, planIfFits, type ServerMiIntake, type WorksheetRecordPlan } from "./durableRecordPlan";
import { durablePlanWanted, noteGradeSaved, noteGradeSent, pageMiIntake, resumedPlanKey } from "./gradedWhileAway";
import { REVEAL_FAILED_COPY, isAwaitingUploadRow } from "../lib/revealAnswerCopy";
import { recordRevealOnServer } from "./revealAnswerClient";
import { adoptBankMark } from "./markOnPhoto";
import { mergeMissingPageReply } from "../lib/missingPage";
import { missingPageJob, missingPageKey, priorMissingPage, missingPageWorksheetPlan } from "./missingPagePlan";
import { recordAttempt } from "./practiceInsights";
import {
  ensureWorksheetSessionCode,
  writeSessionRecord,
  writeSessionPerQuestion,
  buildWorksheetSessionRecord,
} from "./sessionRecords";

/**
 * Stable per-question id for MI dedup / idempotency. STABLE across re-grades of
 * the SAME worksheet (so a re-upload with the same result is deduped) and
 * namespaced (`ws:`) so it never collides with another surface's question id.
 */
export function worksheetQuestionId(worksheetId: string, qNumber: number): string {
  return `ws:${worksheetId}:q${qNumber}`;
}

export interface WorksheetMiOutcome {
  qNumber: number;
  mistakeOutcome: RecordMistakeOutcome;
  /** Whether a weak-area (knowledge-gap) signal was written for this question. */
  bridged: boolean;
}

export interface WorksheetGradeOutcome {
  response: WorksheetGradeResponse;
  miOutcomes: WorksheetMiOutcome[];
  /** PR-1 — the DURABLE session code/name minted for this completed grade
   *  (`WS-{S}-{TOPIC}-{NN}`), so the scorecard + graded PDF can show the SAME
   *  cross-device id the persisted session record carries. Absent when signed out /
   *  local (no durable identity) or if code minting failed. */
  sessionCode?: string;
  sessionName?: string;
}

/** Adapt one legible per-question grade into the CheckSolutionResponse shape the
 *  MI front door consumes — the SAME shape Check & Improve feeds it, so routing
 *  and dedup behave identically. */
function toCheckSolutionResponse(g: WorksheetQuestionGrade): CheckSolutionResponse {
  return {
    ok: true,
    totalMarks: Number(g.totalMarks) || 0,
    marksAwarded: Number(g.marksAwarded) || 0,
    percentage: Number(g.percentage) || 0,
    annotatedSteps: g.annotatedSteps ?? [],
    mistakeSummary: g.mistakeSummary ?? {
      conceptual: 0,
      calculation: 0,
      silly: 0,
      presentation: 0,
    },
    teacherNote: g.teacherNote ?? "",
    // SCORECARD-MI-1 PR-2 — the v2 fields travel with the grade (marks per type, states).
    ...v2GradeFields(g),
  };
}

/** The ONE question of a worksheet as the grader is sent it — the SAME fields for the whole sheet and for a mark on the photo
 *  (MARK-ON-PHOTO-2). */
export function worksheetQuestionInput(q: PersistedWorksheet["questions"][number]) {
  return {
    qNumber: q.qNumber,
    marks: q.marks,
    topic: q.topicLabel,
    topicLabel: q.topicLabel,
    questionText: q.questionText,
    // Objective signals for the server's deterministic 0/full clamp + honesty guard.
    // `section` ("A" for MCQ/AR) classifies the question; `answer` is the canonical
    // bank answer key — the correct OPTION TEXT — and `options` is the option list,
    // so the server can bridge a letter pick to that text and score the MCQ
    // deterministically (0 or full, never fractional). All three are declared on
    // PersistedWorksheetQuestion, so this read is type-checked. This REPLACES the old
    // `correctOption` cast (`as unknown as`), which asserted a field the canonical /
    // persisted type never declares and so resolved to `undefined` for every real
    // bank MCQ — leaving the server's objective guard dead code.
    section: q.section,
    answer: q.answer,
    options: q.options,
    solutionSteps: q.solutionSteps,
    finalAnswer: q.finalAnswer,
  };
}

/** ONE graded question → the MI front door + its score twin, on its stable id (`ws:<worksheetId>:q<n>`): a re-upload or a mark
 *  on the photo REPLACES that question's entries. */
export async function recordWorksheetQuestion(
  user: AuthUser | null | undefined,
  worksheetId: string,
  q: PersistedWorksheet["questions"][number] | undefined,
  g: WorksheetQuestionGrade,
): Promise<WorksheetMiOutcome | null> {
  // REVEAL-ANSWER-1 — a question the student chose to see the answer to is not a mistake and not an attempt: nothing is recorded
  // (the not-found / not-attempted rule). The server returns such a row on a later grade of the paper; it never reaches MI.
  if (g && g.revealedAnswer === true) return null;
  // MISSING-PAGE-1 (owner ruling 10 Dec 2026): an answer NOT FOUND on the pages is "Not attempted · 0" — never a mistake, never an
  // attempt, never MI / weak. Its row is graded (it is in the total), so the graded-row gate below would let it through.
  if (isNotFoundNotAttempted(g)) return null;
  // PR-2 — not graded (unreadable, option unread, answer does not match its question) feeds
  // nothing: no MI entry, no attempt, never a 0.
  if (!isGradedQuestion(g) || !q) return null;

  const csr = toCheckSolutionResponse(g);
  const questionId = worksheetQuestionId(worksheetId, g.qNumber);

  // Sequential await: recordMistake reads+writes the device-local dedup list, so
  // grading question-by-question avoids a race on that list (and keeps the
  // existing front-door dedup the single idempotency layer — we add none).
  const rec = await recordMistake(user, csr, {
    subject: q.subject,
    topic: q.topicLabel,
    topicKey: q.topicKey,
    question: q.questionText,
    questionId,
    // SCORECARD-MI-1 (D5) — stable identity: a re-upload of this worksheet REPLACES its
    // entries; it never adds a second one per question.
    surface: "worksheet",
    submissionId: worksheetId,
    // MI-CONCEPT-1 — `questionId` above is the SYNTHETIC attempt id (`ws:…`), which
    // is not a bank id and cannot resolve. The BANK id is `q.id` on the persisted
    // question, so resolve here and hand the concept to the front door. Unresolvable
    // (withheld / deleted) → undefined, and the entry carries no concept.
    concept: conceptForBankQuestionId(q.id),
  });

  // Score-twin of the mistake door: every graded answer (full marks included)
  // is also an attempt, so worksheet scores feed accuracy / Me. H1 (owner ruling
  // 2026-10-05, re-grade replaces): keyed on the SAME submission identity as the MI entry,
  // so a re-upload of this worksheet REPLACES the attempt (latest wins), whatever the score.
  recordAttempt(user, {
    subject: q.subject,
    topic: q.topicLabel,
    topicKey: q.topicKey,
    question: q.questionText,
    questionId,
    marksScored: csr.marksAwarded,
    marksAvailable: csr.totalMarks,
    mode: "graded",
    surface: "worksheet",
    submissionId: worksheetId,
    grade: csr,
  });

  return { qNumber: g.qNumber, mistakeOutcome: rec.outcome, bridged: rec.bridged };
}

/**
 * THE record save of a graded worksheet — ONE seam for a fresh grade and a mark on the photo (MARK-ON-PHOTO-2): the record,
 * the first-graded report, and its per-question payload rewritten whole.
 */
function writeWorksheetRecord(
  user: AuthUser,
  uid: string,
  record: ReturnType<typeof buildWorksheetSessionRecord>,
  code: string,
  worksheetId: string,
  response: WorksheetGradeResponse,
  /** REVIEW R1: the page's MI claim could not be made — the record and payload carry the intake "pending" for the next open. */
  keepPending: { key: string; mi: ServerMiIntake } | null = null,
  /** REVIEW C1/C2: the plan key of the grade this save belongs to (a fresh background grade), so stored intake fields and rows
   *  are carried only from the SAME grade's record and payload. null = not a keyed grade (marks, reveals, legacy). */
  gradeKey: string | null = null,
): void {
  const toWrite: typeof record = {
    ...record,
    ...(gradeKey ? { miIntakeKey: gradeKey } : {}),
    ...(keepPending ? { miIntake: "pending" as const, miIntakeKey: keepPending.key } : {}),
  };
  writeSessionRecord(user, toWrite);
  noteFirstGraded(uid, toWrite, "worksheet"); // MEASURE-1 B — observe only
  writeSessionPerQuestion(user, {
    ref: record.perQuestionRef,
    code,
    worksheetId,
    surface: "worksheet",
    gradedAt: record.gradedAt,
    response,
    ...(gradeKey ? { miIntakeKey: gradeKey } : {}),
    ...(keepPending ? { miIntake: keepPending.mi, miIntakeKey: keepPending.key } : {}),
  });
}

/**
 * Grade an uploaded answer-PDF against a persisted worksheet, persist the result,
 * and feed Mistake Intelligence. The grade call maps the upload Q1…QN to the
 * KNOWN scheme (never blind-segmented); pending (couldNotRead) questions are
 * skipped for MI entirely — never fabricated into a mistake or a zero.
 */
export async function gradeWorksheetAndRecord(
  user: AuthUser | null | undefined,
  worksheet: PersistedWorksheet,
  upload: { imageBase64: string; imageMimeType: string },
  /** LOW-END-1 R2: the panel's stage listener (Uploading NN% -> Sent ✓ -> Grading… -> Done). */
  opts?: { onStage?: PaidCallOptions["onStage"]; job?: PaidCallOptions["job"] },
): Promise<WorksheetGradeOutcome> {
  const qByNumber = new Map(worksheet.questions.map((q) => [q.qNumber, q]));
  const miOutcomes: WorksheetMiOutcome[] = [];
  // J2b (D30-2): rows already recorded from the interruption this grade continues.
  const alreadyRecorded = recordedQNumbersOf(opts?.job?.continueFrom);

  /** ONE graded question → the MI front door + its score twin (the one per-question path). */
  const recordGraded = async (g: WorksheetQuestionGrade): Promise<void> => {
    const out = await recordWorksheetQuestion(user, worksheet.worksheetId, qByNumber.get(g.qNumber), g);
    if (out) miOutcomes.push(out);
  };


  // DURABLE-RESULTS-1: a fresh background grade carries the record plan, so the server saves this worksheet into the
  // student's account when it finishes, even if this page is closed by then. The plan needs the record's code BEFORE the
  // grade: it is minted once and frozen onto the worksheet (the same call below then returns the same code).
  let recordPlan: WorksheetRecordPlan | undefined;
  if (durablePlanWanted(user, opts?.job)) {
    try {
      const nomen = await ensureWorksheetSessionCode(worksheet, user, listStoredWorksheetsLite());
      // DURABLE-CI-1 (#2010 review N1): the key from the CONTENT, so a retry of the same sheet resumes the kept job (never charged twice).
      recordPlan = planIfFits<WorksheetRecordPlan>({ v: 1, key: await contentPlanKey("worksheet", [nomen.code, worksheet.worksheetId, upload.imageBase64]), kind: "worksheet", code: nomen.code, worksheet });
      if (recordPlan) noteGradeSent(user, { code: nomen.code, surface: "worksheet", title: worksheet.title, subject: /sci/i.test(String(worksheet.subject || "")) ? "science" : "maths" });
    } catch {
      recordPlan = undefined; // no plan: the page saves the record itself, exactly as before
    }
  }
  // REVIEW R1/N-b: the page's MI intake for this grade. The code is the plan's, or (a resumed job) the worksheet's frozen code;
  // the key is the plan's, or the one the resumed job was sent with.
  const intakeKey = recordPlan?.key ?? resumedPlanKey(opts?.job);
  const intakeCode = async (): Promise<string> => {
    if (recordPlan) return recordPlan.code;
    try {
      return (await ensureWorksheetSessionCode(worksheet, user, listStoredWorksheetsLite())).code;
    } catch {
      return "";
    }
  };
  const intakeItems = async (body: WorksheetGradeResponse | null) => {
    if (!user?.uid || !body) return null;
    const code = await intakeCode();
    if (!code) return null;
    return finalizeRecordPlan({ v: 1, key: intakeKey ?? "", kind: "worksheet", code, worksheet }, body, user.uid)?.mi ?? null;
  };
  let rawResponse: WorksheetGradeResponse;
  try {
    rawResponse = await gradeWorksheet({
    worksheetId: worksheet.worksheetId,
    subject: worksheet.subject,
    questions: worksheet.questions.map(worksheetQuestionInput),
    imageBase64: upload.imageBase64,
    imageMimeType: upload.imageMimeType,
    ...(recordPlan ? { recordPlan } : {}),
  }, {
    surface: "worksheet",
    paperKey: worksheet.worksheetId,
    ...(opts?.onStage ? { onStage: opts.onStage } : {}),
    // GRADING-JOBS-1 J2 — a background job when the panel opted in (rows land one by one).
    ...(opts?.job ? { job: opts.job } : {}),
  });
  } catch (err) {
    // J2b (D30-2) — an interrupted background grade: its FINAL graded rows are recorded now,
    // exactly as a normal graded row (same ids, so idempotent), then the interruption goes on
    // to the panel ("Grade the remaining N"). No paper-level record: there are no totals (§6).
    try {
      // DURABLE-RESULTS-1 (B1): the server saved the interrupted paper too: feed its final rows only on a won claim.
      const rows = (err as { rows?: WorksheetQuestionGrade[] } | null)?.rows;
      const mi = Array.isArray(rows) ? await intakeItems(interruptedBody(worksheet.worksheetId, rows)) : null;
      await pageMiIntake({
        user, code: await intakeCode(), job: opts?.job, key: intakeKey, sentPlan: !!recordPlan, items: mi?.items ?? null,
        feedOne: (it) => recordGraded(it.g),
        legacyFeed: async () => {
          for (const { row } of recordableInterruptedRows(err)) {
            if (alreadyRecorded.has(row.qNumber)) continue;
            // eslint-disable-next-line no-await-in-loop
            await recordGraded(row);
          }
        },
      });
    } catch (recordErr) {
      // A recording miss never hides the interruption from the student.
      console.warn("[worksheetGradeService] interrupted-row record failed", recordErr);
    }
    throw err;
  }

  if (!rawResponse.ok) return { response: rawResponse, miOutcomes: [] };
  // SCORECARD-MI-1 — ONE set of counts for every reader of this grade (scorecard, PDF,
  // session record, MI): no type on a full-mark question (owner ruling).
  // SCORECARD-SECTION-TYPE-1 - stamp each row with its bank section and question type (display only).
  // REVEAL-ANSWER-1: a revealed question the server returned on this grade gets its bank answer back from the worksheet.
  const response = worksheetFinalResponse(worksheet, rawResponse);

  // Persist so the student can revisit the grade later.
  saveWorksheetGrade(worksheet.worksheetId, response);

  // REVIEW R1: exactly one reader feeds MI; won → the plan's items with progress; error → nothing now, and the save below KEEPS
  // the intake pending for the next app open.
  const needsClaim = !!recordPlan || !!opts?.job?.resumeOnly;
  const mi = needsClaim ? await intakeItems(rawResponse) : null;
  const intake = await pageMiIntake({
    user, code: needsClaim ? await intakeCode() : "", job: opts?.job, key: intakeKey, sentPlan: !!recordPlan, items: mi?.items ?? null,
    feedOne: (it) => recordGraded(it.g),
    legacyFeed: async () => {
      for (const g of response.results) {
        // J2b (D30-2): a row recorded when the job was interrupted is not recorded twice.
        if (alreadyRecorded.has(g.qNumber)) continue;
        // eslint-disable-next-line no-await-in-loop
        await recordGraded(g);
      }
    },
  });
  const keepPending = intake.keepPending && mi ? { key: intakeKey ?? newPlanKey(), mi } : null;

  // ── Progress-Journey PR-1: write ONE durable session record ────────────────
  // The connectivity spine every progress surface reads. Mint the DURABLE code
  // (cross-device #NN from sessionRecords, frozen once), then persist the record +
  // the per-question payload the `perQuestionRef` points at. Idempotent (id = code)
  // and honest-failure gated inside the store (no record for a signed-out / local
  // session). Best-effort: a persistence miss NEVER breaks the grade UX.
  let sessionCode: string | undefined;
  let sessionName: string | undefined;
  try {
    const nomen = await ensureWorksheetSessionCode(worksheet, user, listStoredWorksheetsLite());
    sessionCode = nomen.code;
    sessionName = nomen.name;

    const uid = user?.uid;
    if (uid && !user?.isLocalSession) {
      writeWorksheetRecord(user, uid, buildWorksheetSessionRecord(worksheet, response, nomen, uid), nomen.code, worksheet.worksheetId, response, keepPending, intakeKey);
      noteGradeSaved(user, nomen.code);
    }
  } catch (error) {
    console.warn("[worksheetGradeService] session record write failed", error);
  }

  return { response, miOutcomes, sessionCode, sessionName };
}

/**
 * MARK-ON-PHOTO-2 — "Mark it on your photo" on a Worksheet result: ONE question graded from the ONE image the student pointed
 * to, with the SAME fields the worksheet sent (worksheetQuestionInput), under the worksheet's OWN id and paper pass (its
 * fair-use allowance and LIMITS-1 slot) and naming the question (X-Lazytopper-Mark-Q: the cap of 3). Synchronous, never a job.
 * A graded row replaces the old one, is fed to MI once on its stable id, and the worksheet is re-saved through the SAME save
 * path as a fresh grade (device cache, the record under the same code, its per-question payload rewritten whole).
 */
export async function markWorksheetQuestion(args: {
  user: AuthUser | null | undefined;
  worksheet: PersistedWorksheet;
  response: WorksheetGradeResponse;
  index: number;
  image: { imageBase64: string; imageMimeType: string };
}): Promise<{ kind: "marked"; response: WorksheetGradeResponse; sessionCode?: string; sessionName?: string } | { kind: "unread" }> {
  const { user, worksheet, response, index, image } = args;
  const row = response.results[index];
  const q = row ? worksheet.questions.find((x) => x.qNumber === row.qNumber) : undefined;
  if (!row || !q) return { kind: "unread" };
  const reply = await gradeWorksheet(
    {
      worksheetId: worksheet.worksheetId,
      subject: worksheet.subject,
      questions: [worksheetQuestionInput(q)],
      uploads: [{ qNumber: q.qNumber, imageBase64: image.imageBase64, imageMimeType: image.imageMimeType }],
    },
    { surface: "worksheet", paperKey: worksheet.worksheetId, markQ: q.qNumber },
  );
  const adopted = adoptBankMark(response, index, reply);
  if (!adopted) return { kind: "unread" };
  // The same lens stamp a fresh grade carries (section / type), so the scorecard reads the marked row like the others.
  const merged = stampFromPaper(adopted, worksheet.questions, { blueprintFallback: true });
  saveWorksheetGrade(worksheet.worksheetId, merged);
  try {
    await recordWorksheetQuestion(user, worksheet.worksheetId, q, merged.results[index]);
  } catch (e) {
    console.warn("[worksheetGradeService] MI record for a marked answer failed (grade preserved)", e);
  }
  let sessionCode: string | undefined;
  let sessionName: string | undefined;
  try {
    const nomen = await ensureWorksheetSessionCode(worksheet, user, listStoredWorksheetsLite());
    sessionCode = nomen.code;
    sessionName = nomen.name;
    const uid = user?.uid;
    if (uid && !user?.isLocalSession) {
      writeWorksheetRecord(user, uid, buildWorksheetSessionRecord(worksheet, merged, nomen, uid), nomen.code, worksheet.worksheetId, merged);
    }
  } catch (error) {
    console.warn("[worksheetGradeService] marked record write failed", error);
  }
  return { kind: "marked", response: merged, ...(sessionCode ? { sessionCode, sessionName } : {}) };
}

/**
 * MISSING-PAGE-1 (owner rulings A) — "Upload the missing / clearer page" on a Worksheet result: only the listed questions, from the
 * one page (the document transport), with the SAME fields the worksheet sent, under the worksheet's own id and paper pass (its
 * fair-use allowance and LIMITS-1 slot; only graded questions are counted). Merged (lib/missingPage.ts), stamped like a fresh grade,
 * MI once on the stable ids, re-saved through the SAME seam as a grade and a mark. Synchronous, never a job.
 */
export async function gradeWorksheetMissingPage(args: {
  user: AuthUser | null | undefined;
  worksheet: PersistedWorksheet;
  response: WorksheetGradeResponse;
  indexes: number[];
  image: { imageBase64: string; imageMimeType: string };
}): Promise<{ kind: "merged"; response: WorksheetGradeResponse; changed: number[]; sessionCode?: string; sessionName?: string; earlierPage?: true } | { kind: "unread"; earlierPage?: true }> {
  const { user, worksheet, response, image } = args;
  const listedOf = (idx: number[]) =>
    idx.flatMap((i) => {
      const row = response.results[i];
      const q = row ? worksheet.questions.find((x) => x.qNumber === row.qNumber) : undefined;
      return q ? [q] : [];
    });
  let indexes = args.indexes;
  let listed = listedOf(indexes);
  if (listed.length === 0) return { kind: "unread" };
  // REVIEW S4 — the job path (a retry resumes the same job, never a second charge) with the carried plan (a closed tab merges).
  let key = await missingPageKey(worksheet.worksheetId, listed.map((q) => q.qNumber), image.imageBase64);
  // #2010 review N1: a DIFFERENT page sent while an earlier missing-page grade of this paper is still stored (running, or its poll
  // gave up): the earlier grade is finished FIRST — its listed rows, its key, its job (polled, nothing sent) — so no question is
  // graded (or charged) twice. The student is told; the new page can be sent again for anything still missing.
  const jobUid = user?.uid && !user.isLocalSession ? user.uid : null;
  const prior = priorMissingPage(jobUid, worksheet.worksheetId, key);
  if (prior) {
    indexes = prior.indexes;
    listed = listedOf(indexes);
    key = prior.key;
    if (listed.length === 0) return { kind: "unread" };
  }
  const job = missingPageJob(worksheet.worksheetId, { uid: jobUid, key, indexes, resume: !!prior });
  let nomen: { code: string; name: string } | null = null;
  try {
    nomen = await ensureWorksheetSessionCode(worksheet, user, listStoredWorksheetsLite());
  } catch {
    nomen = null;
  }
  const plan = nomen && user?.uid && !user.isLocalSession ? missingPageWorksheetPlan({ key, code: nomen.code, worksheet, response, indexes }) : undefined;
  const reply = await gradeWorksheet(
    { worksheetId: worksheet.worksheetId, subject: worksheet.subject, questions: listed.map(worksheetQuestionInput), imageBase64: image.imageBase64, imageMimeType: image.imageMimeType, ...(plan ? { recordPlan: plan } : {}) },
    { surface: "worksheet", paperKey: worksheet.worksheetId, job },
  );
  const built = plan && user?.uid && reply && reply.ok !== false ? finalizeRecordPlan(plan, reply, user.uid) : null;
  const out = mergeMissingPageReply(response, indexes, reply);
  if (out.changed.length === 0) return { kind: "unread", ...(prior ? { earlierPage: true as const } : {}) };
  const merged = built ? built.payload.response : stampFromPaper(out.response, worksheet.questions, { blueprintFallback: true });
  saveWorksheetGrade(worksheet.worksheetId, merged);
  const qOf = (n: number) => worksheet.questions.find((x) => x.qNumber === n);
  const intake = await pageMiIntake({
    user, code: nomen?.code ?? "", job: undefined, key: plan ? key : null, sentPlan: !!plan, items: built?.mi.items ?? null,
    feedOne: (it) => recordWorksheetQuestion(user, worksheet.worksheetId, qOf(it.g.qNumber), it.g),
    legacyFeed: async () => {
      for (const i of out.changed) {
        try {
          // eslint-disable-next-line no-await-in-loop
          await recordWorksheetQuestion(user, worksheet.worksheetId, qOf(merged.results[i].qNumber), merged.results[i]);
        } catch (e) {
          console.warn("[worksheetGradeService] MI record for a missing-page answer failed (grade preserved)", e);
        }
      }
    },
  });
  const keepPending = intake.keepPending && built ? { key, mi: built.mi } : null;
  try {
    const uid = user?.uid;
    if (nomen && uid && !user?.isLocalSession) {
      writeWorksheetRecord(user, uid, buildWorksheetSessionRecord(worksheet, merged, nomen as never, uid), nomen.code, worksheet.worksheetId, merged, keepPending, plan ? key : null);
    }
  } catch (error) {
    console.warn("[worksheetGradeService] missing-page record write failed", error);
  }
  return { kind: "merged", response: merged, changed: out.changed, ...(prior ? { earlierPage: true as const } : {}), ...(nomen ? { sessionCode: nomen.code, sessionName: nomen.name } : {}) };
}

/**
 * REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer" on a Worksheet result. The server
 * records it first (the grade route then never marks this question of this worksheet again); only then is the row "Not attempted
 * · 0" (final) and the worksheet re-saved through the SAME save path as a grade and a mark (device cache, the record under the
 * same code, its per-question payload rewritten whole). No MI entry, no attempt, never a grade call or a charge.
 */
export async function revealWorksheetQuestion(args: {
  user: AuthUser | null | undefined;
  worksheet: PersistedWorksheet;
  response: WorksheetGradeResponse;
  /** One row, or several (the paper-level "show all answers"). */
  index: number | number[];
}): Promise<{ kind: "revealed"; response: WorksheetGradeResponse; sessionCode?: string; sessionName?: string } | { kind: "failed"; message: string }> {
  const { user, worksheet, response } = args;
  const picked = revealPick(response, args.index, worksheet.questions);
  if (!picked) return { kind: "failed", message: REVEAL_FAILED_COPY };
  const server = await recordRevealOnServer({ worksheetId: worksheet.worksheetId, questions: picked.questions });
  if (!server.ok) return { kind: "failed", message: server.message };
  // A worksheet nothing was uploaded for gets its section / type stamps like a graded one (the scorecard's lenses).
  const merged = stampFromPaper(applyReveal(response, picked.indexes, (r) => bankModelOf(worksheet.questions.find((x) => x.qNumber === r.qNumber))), worksheet.questions, { blueprintFallback: true });
  // The device's grade cache holds a GRADE: a worksheet with questions still waiting for their upload is not one yet (its reveals
  // live in the record's per-question payload until the rest is uploaded or revealed).
  if (!merged.results.some((r) => isAwaitingUploadRow(r))) saveWorksheetGrade(worksheet.worksheetId, merged);
  let sessionCode: string | undefined;
  let sessionName: string | undefined;
  try {
    const nomen = await ensureWorksheetSessionCode(worksheet, user, listStoredWorksheetsLite());
    sessionCode = nomen.code;
    sessionName = nomen.name;
    const uid = user?.uid;
    if (uid && !user?.isLocalSession) {
      writeWorksheetRecord(user, uid, buildWorksheetSessionRecord(worksheet, merged, nomen, uid), nomen.code, worksheet.worksheetId, merged);
    }
  } catch (error) {
    console.warn("[worksheetGradeService] revealed record write failed", error);
  }
  return { kind: "revealed", response: merged, ...(sessionCode ? { sessionCode, sessionName } : {}) };
}
