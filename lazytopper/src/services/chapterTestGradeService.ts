// src/services/chapterTestGradeService.ts
//
// Chapter Test — the two-phase (spec §5) grade orchestration (decision D4, new file;
// worksheetGradeService.ts stays byte-unchanged). It is the CT twin of
// worksheetGradeService: the SAME sacred grader (gradeWorksheet → checkSolution.cjs,
// CALL-ONLY, byte-unchanged) and the SAME Mistake-Intelligence front door
// (recordMistake + its score twin recordAttempt), but it writes a
// surface:"chapter-test" SessionRecord under a CT- code.
//
// Two phases:
//   1. SUBMIT   — Section A objective is graded HERE, client-side, deterministic
//                 0-OR-FULL (PR-348 invariant, never fractional). No upload, no MI —
//                 an MCQ tells us right/wrong, not WHY (spec §5). A PARTIAL record is
//                 written so the history rail shows the pending card immediately.
//   2. UPLOAD   — Sections B–D (written on paper) are graded from ONE uploaded PDF
//                 through the shared structured grader; each legible result feeds MI;
//                 the FULL record (objective + subjective) overwrites the partial one
//                 (idempotent by id = code). Pending pages are never folded into a 0.
//
// The whole test is modelled as ONE UNIFIED WorksheetGradeResponse (objective folded
// in as graded rows, subjective graded-or-pending) so a single artifact drives the
// record, the scorecard hero + four-type + A–D lens, the graded PDF, and the re-open
// payload — exactly the shape the worksheet path already produces.

import { isNotFoundNotAttempted } from "../lib/notFoundNotAttempted";
import { noteFirstGraded } from "../analytics/firstGraded";
import type { AuthUser } from "../context/AuthContext";
import type { GradingJobOptions } from "../ai/gradingJobs";
import { recordableInterruptedRows, recordedQNumbersOf } from "../ai/gradingJobRecords";
import {
  gradeWorksheet,
  type AnswerSheetUpload,
  type CheckSolutionResponse,
  type PaidCallOptions,
  type WorksheetGradeResponse,
  type WorksheetQuestionGrade,
} from "../ai/aiClient";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "./worksheetSessionStore";
import { saveWorksheetGrade } from "./worksheetSessionStore";
import { recordMistake, type RecordMistakeOutcome } from "./mistakeIntelligence";
import { isGradedQuestion, v2GradeFields, withEffectiveCounts } from "../lib/mistakeDisplay";
// SCORECARD-MI-1 PR-2 (B9) — the ONE shared objective scorer (Controller A's module; called,
// never edited): its punctuation / option-letter bridging today, and GRADER-CORE-1 PR-2's case
// rule (options that differ only by case compared case-sensitively) once that lands there.
import { scoreObjective } from "../lib/objectiveScoring";
import { applyReveal, bankModelOf, revealPick } from "../lib/revealAnswer";
import { REVEAL_FAILED_COPY } from "../lib/revealAnswerCopy";
import { chapterTestFinalResponse } from "./paperGradeResponse";
import { contentPlanKey } from "./contentPlanKey";
import { finalizeRecordPlan, interruptedBody, planIfFits, type ChapterTestRecordPlan, type ServerMiIntake } from "./durableRecordPlan";
import { durablePlanWanted, noteGradeSaved, noteGradeSent, pageMiIntake, resumedPlanKey } from "./gradedWhileAway";
// C12-TS-RUNNER-1: a Class 12 Test Series paper (worksheetId ct-c12s- / fm-c12a- ...) NEVER feeds Class 10 Mistake Intelligence,
// practice attempts, the "graded while away" notice or the MI-intake claim. Every Class 10 worksheetId: unchanged.
import { isC12WorksheetId } from "../lib/testSeriesC12/c12PaperView";

/** pageMiIntake, except for a Class 12 paper: nothing is fed and nothing is kept pending. */
function pageMiIntakeUnlessC12<T>(worksheetId: string, args: Parameters<typeof pageMiIntake<T>>[0]): Promise<{ keepPending: boolean }> {
  return isC12WorksheetId(worksheetId) ? Promise.resolve({ keepPending: false }) : pageMiIntake(args);
}
import { recordRevealOnServer } from "./revealAnswerClient";
import { adoptBankMark } from "./markOnPhoto";
import { orRevealModel, orRevealQuestions, orShownQuestion, withOrAlternatives } from "../lib/orChoice";
import { mergeOrResponse, orJobProgress } from "../lib/orChoiceMerge";
import { mergeMissingPageReply } from "../lib/missingPage";
import { missingPageJob, missingPageKey, priorMissingPage, missingPagePlanFor } from "./missingPagePlan";
import { conceptForBankQuestionId } from "./mistakeConcept";
import { recordAttempt } from "./practiceInsights";
import {
  buildChapterTestSessionRecord,
  writeSessionRecordResolved,
  currentCodeForPaper,
  writeSessionPerQuestion,
  type SessionRecord,
  type SessionSubject,
} from "./sessionRecords";

/** Stable, surface-namespaced per-question id for MI dedup / idempotency — `ct:`
 *  so it never collides with the worksheet `ws:` namespace on the same bank id. */
export function chapterTestQuestionId(worksheetId: string, qNumber: number): string {
  return `ct:${worksheetId}:q${qNumber}`;
}

export interface ObjectiveQuestionResult {
  qNumber: number;
  id: string;
  selected: string | null;
  correct: boolean;
  awarded: number;
  total: number;
}

export interface ObjectiveScore {
  results: ObjectiveQuestionResult[];
  awarded: number;
  total: number;
  answeredCount: number;
  totalQuestions: number;
}

/**
 * Deterministic client-side scoring of the objective (Section A) questions — the
 * PARTIAL result revealed on submit. Graded 0-OR-FULL only, NEVER fractional
 * (PR-348 invariant): a pick is correct iff it equals the canonical answer key (the
 * correct OPTION TEXT). A question with no key or no answer scores 0 (honest — we
 * never award a mark we can't justify). No working, no upload, no MI. Pure.
 */
export function scoreObjectiveSection(
  questions: PersistedWorksheetQuestion[],
  answers: Record<number, string>,
): ObjectiveScore {
  const results: ObjectiveQuestionResult[] = [];
  let awarded = 0;
  let total = 0;
  let answeredCount = 0;
  for (const q of questions) {
    const marks = Number(q.marks) || 1;
    total += marks;
    const selected = answers[q.qNumber] ?? null;
    if (selected != null && selected !== "") answeredCount += 1;
    // B9 — the shared scorer (P4's local case-folding `norm` is gone). An unresolvable compare
    // (no key, no pick) scores 0, exactly as before — never a mark we cannot justify.
    const scored = scoreObjective({
      answerKey: q.answer || "",
      studentPick: selected ?? "",
      options: Array.isArray(q.options) ? q.options : undefined,
      totalMarks: marks,
    });
    const correct = scored.resolved && scored.correct;
    if (correct) awarded += marks;
    results.push({
      qNumber: q.qNumber,
      id: q.id,
      selected,
      correct,
      awarded: correct ? marks : 0,
      total: marks,
    });
  }
  return { results, awarded, total, answeredCount, totalQuestions: questions.length };
}

// DURABLE-RESULTS-1: objectiveGradeRows / pendingSubjectiveRows / buildChapterTestResponse moved, byte-for-byte, to the PURE
// module paperGradeResponse.ts (the grading server builds the same unified response when a test finishes while the tab is
// closed). Re-exported here, so every caller is unchanged.
export { buildChapterTestResponse } from "./paperGradeResponse";

/** Adapt one legible per-question grade into the CheckSolutionResponse shape the MI
 *  front door consumes — the SAME shape the worksheet + C&I paths feed it, so
 *  routing and dedup behave identically. */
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

/**
 * Phase 1 — write the PARTIAL record at submit (objective-only graded, subjective
 * pending), so the topic-scoped history rail shows the "⏳ Awaiting sheet" card the
 * moment the test is submitted, even if the student uploads later. Idempotent by
 * id = code. Honest-failure gated (no record for a signed-out / local session).
 * Best-effort — a persistence miss never blocks the scorecard.
 */
export function writeChapterTestPartialRecord(args: {
  user: AuthUser | null | undefined;
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  topicKey: string;
  response: WorksheetGradeResponse;
}): Promise<string> {
  const { user, paper, code, subject, topicKey, response } = args;
  const uid = user?.uid;
  if (!uid || user?.isLocalSession) return Promise.resolve(code);
  // RECORD-SAFE-1: the FINAL code is resolved once, before the write; the caller uses the returned code.
  return (async () => {
    try {
      const record = buildChapterTestSessionRecord({ paper, code, subject, topicKey, response, uid });
      const written = await writeSessionRecordResolved(user, record);
      noteFirstGraded(uid, written.record, "chapter_test"); // MEASURE-1 B — observe only
      return written.code;
    } catch (error) {
      console.warn("[chapterTestGradeService] partial record write failed", error);
      return code;
    }
  })();
}

export interface ChapterTestMiOutcome {
  qNumber: number;
  mistakeOutcome: RecordMistakeOutcome;
  bridged: boolean;
}

export interface ChapterTestGradeOutcome {
  /** true once the subjective sheet graded ok. */
  ok: boolean;
  /** The UNIFIED response (objective + subjective) on success; the failed subjective
   *  response (carrying `.error`) on failure. */
  response: WorksheetGradeResponse;
  miOutcomes: ChapterTestMiOutcome[];
  /** RECORD-SAFE-1: the code the full record was finally saved under (differs from the requested code only
   *  when that code belonged to another paper). Absent when nothing was written. */
  savedCode?: string;
}

/** The ONE question of a paper as the grader is sent it — the SAME fields for the whole sheet and for a mark on the photo
 *  (MARK-ON-PHOTO-2). TS-PACK-1: the bank id + the exact persisted text let the server verify a Test Series paper's questions. */
export function chapterTestQuestionInput(q: PersistedWorksheetQuestion) {
  return {
    qNumber: q.qNumber,
    ...(q.id !== undefined && q.id !== null && String(q.id) ? { questionId: String(q.id) } : {}),
    marks: q.marks,
    topic: q.topicLabel,
    topicLabel: q.topicLabel,
    questionText: q.questionText,
    section: q.section,
    answer: q.answer,
    options: q.options,
    solutionSteps: q.solutionSteps,
    finalAnswer: q.finalAnswer,
    // TS-OR-CHOICE-1: an internal choice's alternative names the question it is the OR of (absent on every other question).
    ...(typeof q.orOf === "number" ? { orOf: q.orOf } : {}),
  };
}

/** ONE graded question → the MI front door + its score twin, on the question's stable id (`ct:<worksheetId>:q<n>`), so a
 *  re-upload or a mark on the photo REPLACES that question's entries rather than adding a second. */
export async function recordChapterTestQuestion(
  user: AuthUser | null | undefined,
  worksheetId: string,
  q: PersistedWorksheetQuestion | undefined,
  g: WorksheetQuestionGrade,
): Promise<ChapterTestMiOutcome | null> {
  if (isC12WorksheetId(worksheetId)) return null; // C12-TS-RUNNER-1: never Class 10 MI / attempts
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
  const questionId = chapterTestQuestionId(worksheetId, g.qNumber);
  // Sequential await (callers loop): recordMistake reads+writes the device-local dedup list.
  const rec = await recordMistake(user, csr, {
    subject: q.subject,
    topic: q.topicLabel,
    topicKey: q.topicKey,
    question: q.questionText,
    questionId,
    // SCORECARD-MI-1 (D5) — stable identity: a re-upload of this paper REPLACES its entries.
    surface: "chapter-test",
    submissionId: worksheetId,
    // MI-CONCEPT-1 — `questionId` above is the SYNTHETIC attempt id (`ct:…`), which
    // is not a bank id and cannot resolve. The BANK id is `q.id` on the persisted
    // question, so resolve here and hand the concept to the front door. Unresolvable
    // (withheld / deleted) → undefined, and the entry carries no concept.
    concept: conceptForBankQuestionId(q.id),
  });
  recordAttempt(user, {
    subject: q.subject,
    topic: q.topicLabel,
    topicKey: q.topicKey,
    question: q.questionText,
    questionId,
    marksScored: csr.marksAwarded,
    marksAvailable: csr.totalMarks,
    mode: "graded",
    // H1 — the same submission identity as the MI entry: a re-upload replaces the attempt.
    surface: "chapter-test",
    submissionId: worksheetId,
    grade: csr,
  });
  return { qNumber: g.qNumber, mistakeOutcome: rec.outcome, bridged: rec.bridged };
}

/**
 * Phase 2 — grade the uploaded answer sheet (Sections B–D) against the KNOWN scheme
 * in one structured call, feed each legible result through MI, then overwrite the
 * partial record with the FULL one (idempotent by id = code). ONLY the subjective
 * questions are sent — the objective section was already scored on submit and MCQs
 * never carry working. Honest-failure gated.
 */
export async function gradeChapterTestUpload(args: {
  user: AuthUser | null | undefined;
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  topicKey: string;
  objective: ObjectiveScore;
  subjectiveQuestions: PersistedWorksheetQuestion[];
  upload: AnswerSheetUpload;
  /** GRADING-JOBS-1 J2 — grade as a background job (rows land one by one; resume after a reload). */
  job?: GradingJobOptions;
  /** GRADE-RESULT-COPY-1 - the page's stage listener, so a slow grade shows "Taking a little longer
   *  than usual - still checking..." instead of a frozen button. Optional and additive: absent = as before. */
  onStage?: PaidCallOptions["onStage"];
}): Promise<ChapterTestGradeOutcome> {
  const { user, paper, subject, topicKey, objective, subjectiveQuestions, upload } = args;
  // RECORD-SAFE-1: resolve the paper by identity - its record may have moved to a free code while no page was open
  const code = currentCodeForPaper(user, paper.worksheetId, "chapter-test", args.code);

  const qByNumber = new Map(subjectiveQuestions.map((q) => [q.qNumber, q]));
  const miOutcomes: ChapterTestMiOutcome[] = [];
  // J2b (D30-2): rows already recorded from the interruption this grade continues.
  const alreadyRecorded = recordedQNumbersOf(args.job?.continueFrom);

  /** ONE graded question → the MI front door + its score twin (the one per-question path). */
  const recordGraded = async (g: WorksheetQuestionGrade): Promise<void> => {
    const out = await recordChapterTestQuestion(user, paper.worksheetId, qByNumber.get(g.qNumber), g);
    if (out) miOutcomes.push(out);
  };

  // DURABLE-RESULTS-1: a fresh background grade carries the record plan, so the server saves this test into the student's
  // account when it finishes, even if this page is closed by then (never on a "grade the remaining N" subset or a resume).
  // REVIEW R1/N-b: the plan is built for every signed-in grade (the page's MI intake reads its items); it is SENT only with a
  // fresh background job. A resumed job finds the key it was sent with in its job store.
  // DURABLE-CI-1 (#2010 review N1 — never charged twice): the plan key comes from the CONTENT (paper, code, the uploaded sheet). A key
  // minted per tap made a retry after a poll give-up a DIFFERENT request body, so gradingJobs dropped the kept job and graded (and
  // charged) the same sheet again; the same sheet now resumes the kept job.
  const planKeyNow = await contentPlanKey("chapter-test", [code, paper.worksheetId, upload.imageBase64]);
  const planBody: ChapterTestRecordPlan = { v: 1 as const, key: planKeyNow, kind: "chapter-test" as const, code, subject, topicKey, paper, objective, subjectiveQNumbers: subjectiveQuestions.map((q) => q.qNumber) };
  const recordPlan = durablePlanWanted(user, args.job) ? planIfFits(planBody) : undefined;
  const intakeKey = recordPlan?.key ?? resumedPlanKey(args.job);
  const intakeItems = (body: WorksheetGradeResponse | null) =>
    user?.uid && body ? finalizeRecordPlan(planBody, body, user.uid)?.mi ?? null : null;
  if (recordPlan && !isC12WorksheetId(paper.worksheetId)) noteGradeSent(user, { code, surface: "chapter-test", title: paper.name ?? paper.title, subject, topicKey });
  // TS-OR-CHOICE-1: a background grade's progress counts the paper's questions, not each option of an internal choice.
  const sentAlternatives = withOrAlternatives(subjectiveQuestions).length - subjectiveQuestions.length;
  const orJob = (job: GradingJobOptions): GradingJobOptions => (sentAlternatives > 0 && job.onProgress ? { ...job, onProgress: orJobProgress(paper.questions, sentAlternatives, job.onProgress) } : job);
  let subjectiveResponse: WorksheetGradeResponse;
  try {
    subjectiveResponse = await gradeWorksheet({
    worksheetId: paper.worksheetId,
    subject: paper.subject,
    // TS-OR-CHOICE-1: an internal choice sends both options (lib/orChoice); the reply is merged back to one row each, below.
    questions: withOrAlternatives(subjectiveQuestions).map(chapterTestQuestionInput),
    imageBase64: upload.imageBase64,
    imageMimeType: upload.imageMimeType,
    ...(recordPlan ? { recordPlan } : {}),
    // C12-GRADER-CONSENSUS-1: the Class 12 tray's flagged pages (absent on every Class 10 upload).
    ...(upload.pageQuality && upload.pageQuality.length > 0 ? { pageQuality: upload.pageQuality } : {}),
  }, { surface: "chapter-test", paperKey: paper.worksheetId, ...(args.onStage ? { onStage: args.onStage } : {}), ...(args.job ? { job: orJob(args.job) } : {}) });
    // TS-OR-CHOICE-1: ONE row per internal-choice question before anything reads the reply (identity on a paper without one).
    subjectiveResponse = mergeOrResponse(paper.questions, subjectiveResponse);
  } catch (err) {
    // J2b (D30-2) — an interrupted background grade: its FINAL graded rows are recorded now,
    // exactly as a normal graded row (same ids, so idempotent), then the interruption goes on
    // to the page ("Grade the remaining N"). No paper-level record: there are no totals (§6).
    try {
      // DURABLE-RESULTS-1 (B1): the server saved this interrupted paper too (with its final rows for MI): feed them only if this
      // page WINS the claim — otherwise another reader already did (or will), and feeding again would count twice.
      const rows = (err as { rows?: WorksheetQuestionGrade[] } | null)?.rows;
      const mi = Array.isArray(rows) ? intakeItems(interruptedBody(paper.worksheetId, rows)) : null;
      await pageMiIntakeUnlessC12(paper.worksheetId, {
        user, code, job: args.job, key: intakeKey, sentPlan: !!recordPlan, items: mi?.items ?? null,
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
      console.warn("[chapterTestGradeService] interrupted-row record failed", recordErr);
    }
    throw err;
  }

  if (!subjectiveResponse.ok) return { ok: false, response: subjectiveResponse, miOutcomes: [] };

  // SCORECARD-MI-1 — ONE set of counts for every reader of this grade: no type on a
  // full-mark question (owner ruling).
  const response = chapterTestFinalResponse({
    paper,
    objective,
    subjectiveQuestions,
    subjectiveResponse,
  });

  // Cache the unified grade device-locally (same-session re-open); the durable
  // cross-device re-open reads the sessionRecords perQuestion payload written below.
  saveWorksheetGrade(paper.worksheetId, response);

  // DURABLE-RESULTS-1 (B1): exactly ONE reader feeds MI — this page only if it wins the claim on the server's record.
  // REVIEW R1: won → the plan's items with progress; error → nothing now, and the save below KEEPS the intake pending.
  const mi = intakeItems(subjectiveResponse);
  const intake = await pageMiIntakeUnlessC12(paper.worksheetId, {
    user, code, job: args.job, key: intakeKey, sentPlan: !!recordPlan, items: mi?.items ?? null,
    feedOne: (it) => recordGraded(it.g),
    legacyFeed: async () => {
      for (const g of withEffectiveCounts(subjectiveResponse).results) {
        // J2b (D30-2): a row recorded when the job was interrupted is not recorded twice.
        if (alreadyRecorded.has(g.qNumber)) continue;
        // eslint-disable-next-line no-await-in-loop
        await recordGraded(g);
      }
    },
  });
  const keepPending = intake.keepPending && mi ? { key: intakeKey ?? planBody.key, mi } : null;

  // Overwrite the partial record with the FULL one (idempotent by id = code).
  let savedCode: string | undefined;
  try {
    const uid = user?.uid;
    if (uid && !user?.isLocalSession) {
      const record = buildChapterTestSessionRecord({ paper, code, subject, topicKey, response, uid });
      const written = await writeFullRecord(user, uid, record, paper.worksheetId, response, keepPending, intakeKey);
      savedCode = written.code;
      if (!isC12WorksheetId(paper.worksheetId)) noteGradeSaved(user, code);
    }
  } catch (error) {
    console.warn("[chapterTestGradeService] full record write failed", error);
  }

  return { ok: true, response, miOutcomes, ...(savedCode ? { savedCode } : {}) };
}

/**
 * THE full-record save of a graded Chapter Test — ONE seam for a fresh grade and a mark on the photo (MARK-ON-PHOTO-2): the record
 * (RECORD-SAFE-1: its final code resolved first), the first-graded report on the record AS WRITTEN, and its per-question payload
 * rewritten whole under the code it landed on.
 */
async function writeFullRecord(
  user: AuthUser,
  uid: string,
  record: SessionRecord,
  worksheetId: string,
  response: WorksheetGradeResponse,
  /** REVIEW R1: the page's MI claim could not be made — the record and payload carry the intake "pending" for the next open. */
  keepPending: { key: string; mi: ServerMiIntake } | null = null,
  /** REVIEW C1/C2: the plan key of the grade this save belongs to (a fresh background grade), so stored intake fields and rows
   *  are carried only from the SAME grade's record and payload. null = not a keyed grade (marks, reveals, legacy). */
  gradeKey: string | null = null,
): Promise<{ code: string; record: SessionRecord }> {
  const toWrite: SessionRecord = {
    ...record,
    ...(gradeKey ? { miIntakeKey: gradeKey } : {}),
    ...(keepPending ? { miIntake: "pending" as const, miIntakeKey: keepPending.key } : {}),
  };
  const written = await writeSessionRecordResolved(user, toWrite);
  noteFirstGraded(uid, written.record, "chapter_test"); // MEASURE-1 B — observe only
  writeSessionPerQuestion(user, {
    ref: written.record.perQuestionRef,
    code: written.code,
    worksheetId,
    surface: "chapter-test",
    gradedAt: written.record.gradedAt,
    response,
    ...(gradeKey ? { miIntakeKey: gradeKey } : {}),
    ...(keepPending ? { miIntake: keepPending.mi, miIntakeKey: keepPending.key } : {}),
  });
  return written;
}

export type BankMarkOutcome =
  | { kind: "marked"; response: WorksheetGradeResponse; savedCode?: string; record?: SessionRecord }
  | { kind: "unread" };

/**
 * MARK-ON-PHOTO-2 (owner rulings 25 Nov 2026) — "Mark it on your photo" on a Chapter Test result: ONE question of the paper is
 * graded from the ONE image the student pointed to (the per-question upload transport), with the SAME fields the paper sent
 * (chapterTestQuestionInput), under the paper's OWN worksheetId and paper pass (so it rides the paper's fair-use allowance and
 * its LIMITS-1 slot) and naming the question (X-Lazytopper-Mark-Q: the cap of 3). Synchronous, never a job.
 *
 * A row that comes back graded replaces the old one (services/markOnPhoto.ts adoptBankMark), is fed to Mistake Intelligence
 * ONCE on its stable id, and the paper is re-saved through the SAME save path as a fresh grade (device cache, the record under
 * the same code, its per-question payload rewritten whole). A row that comes back not graded changes nothing. Errors throw
 * (the page shows them in the dialog).
 */
export async function markChapterTestQuestion(args: {
  user: AuthUser | null | undefined;
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  topicKey: string;
  /** The unified result on screen (objective + written rows). */
  response: WorksheetGradeResponse;
  /** The row's index in `response.results`. */
  index: number;
  image: { imageBase64: string; imageMimeType: string };
}): Promise<BankMarkOutcome> {
  const { user, paper, subject, topicKey, response, index, image } = args;
  const row = response.results[index];
  // TS-OR-CHOICE-1: an internal choice is marked as the option that was graded; when NEITHER was (the row was unread), the photo is
  // sent against BOTH options (one mark: the server admits the pair only as its manifest names it, markPass.cjs) and merged to one row.
  const rowQ = row ? paper.questions.find((x) => x.qNumber === row.qNumber) : undefined;
  const both = !!rowQ?.orAlternative && !row?.orChoice;
  const q = both ? rowQ : orShownQuestion(rowQ, row);
  if (!row || !q) return { kind: "unread" };
  const sent = both ? withOrAlternatives([q]) : [q];
  const rawReply = await gradeWorksheet(
    {
      worksheetId: paper.worksheetId,
      subject: paper.subject,
      questions: sent.map(chapterTestQuestionInput),
      uploads: sent.map((x) => ({ qNumber: x.qNumber, imageBase64: image.imageBase64, imageMimeType: image.imageMimeType })),
    },
    { surface: "chapter-test", paperKey: paper.worksheetId, markQ: q.qNumber },
  );
  const reply = mergeOrResponse(paper.questions, rawReply);
  const adopted = adoptBankMark(response, index, reply);
  // TS-OR-CHOICE-1: the marked row keeps which option it is.
  const merged = adopted && row.orChoice ? { ...adopted, results: adopted.results.map((r, i) => (i === index ? { ...r, orChoice: row.orChoice } : r)) } : adopted;
  if (!merged) return { kind: "unread" };
  saveWorksheetGrade(paper.worksheetId, merged);
  try {
    await recordChapterTestQuestion(user, paper.worksheetId, orShownQuestion(rowQ, merged.results[index]) ?? q, merged.results[index]);
  } catch (e) {
    console.warn("[chapterTestGradeService] MI record for a marked answer failed (grade preserved)", e);
  }
  let savedCode: string | undefined;
  // The record as re-saved (S1): a re-opened scorecard reads its score, types and status from the RECORD, so the page swaps it in.
  let savedRecord: SessionRecord | undefined;
  try {
    const uid = user?.uid;
    if (uid && !user?.isLocalSession) {
      const code = currentCodeForPaper(user, paper.worksheetId, "chapter-test", args.code);
      const record = buildChapterTestSessionRecord({ paper, code, subject, topicKey, response: merged, uid });
      savedRecord = record;
      const written = await writeFullRecord(user, uid, record, paper.worksheetId, merged);
      savedCode = written.code;
      savedRecord = written.record;
    }
  } catch (error) {
    console.warn("[chapterTestGradeService] marked record write failed", error);
  }
  return { kind: "marked", response: merged, ...(savedCode ? { savedCode } : {}), ...(savedRecord ? { record: savedRecord } : {}) };
}

/** MISSING-PAGE-1 — what an "Upload the missing / clearer page" grade did: the merged paper (rows `changed` took a new grade), or
 *  "unread" (nothing on that page could be graded: the paper is left exactly as it was). */
export type MissingPageOutcome =
  | { kind: "merged"; response: WorksheetGradeResponse; changed: number[]; savedCode?: string; record?: SessionRecord; earlierPage?: true }
  | { kind: "unread"; earlierPage?: true };

/**
 * MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — "Upload the missing / clearer page" on a Chapter Test result. ONLY the listed
 * questions (`indexes`: not found on the pages / page too blurry) are graded, from the ONE page the student uploads (the document
 * transport, so the grader finds them on the page), with the SAME fields the paper sent (chapterTestQuestionInput), under the
 * paper's OWN id and paper pass — so it rides the paper's LIMITS-1 slot and, on a Test Series paper, spends one of the paper's
 * checks ("Checks left: N of 2", its free re-check when the page is mostly unreadable) exactly like any check of the paper; fair
 * use and the charge count ONLY the questions that come back graded (server/grading/charge.cjs). No new charging path.
 *
 * Every mark already given stays; a question graded now MERGES into the same paper (lib/missingPage.ts mergeMissingPageReply), is fed
 * to MI once on its stable id, and the paper is re-saved through the SAME seam as a fresh grade and a mark (device cache, the
 * record under the same code, its per-question payload rewritten whole). Synchronous, never a job. Errors throw.
 */
export async function gradeChapterTestMissingPage(args: {
  user: AuthUser | null | undefined;
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  topicKey: string;
  response: WorksheetGradeResponse;
  indexes: number[];
  image: { imageBase64: string; imageMimeType: string };
  /** The paper's frozen Section A score (the saved copy's). With it the request carries the record plan (review S4: a closed tab
   *  still merges server-side); without it the grade is still a job (a retry never charges twice). */
  objective?: ObjectiveScore | null;
}): Promise<MissingPageOutcome> {
  const { user, paper, subject, topicKey, response, image } = args;
  const listedOf = (idx: number[]) =>
    idx.flatMap((i) => {
      const row = response.results[i];
      const q = row ? paper.questions.find((x) => x.qNumber === row.qNumber) : undefined;
      return q ? [q] : [];
    });
  let indexes = args.indexes;
  let listed = listedOf(indexes);
  if (listed.length === 0) return { kind: "unread" };
  // REVIEW S4 — the job path: the same page sent again resumes the same job (content-derived key), and the plan's carry lets the
  // server merge and save the paper even if this tab is closed.
  let key = await missingPageKey(paper.worksheetId, listed.map((q) => q.qNumber), image.imageBase64);
  // #2010 review N1: a DIFFERENT page sent while an earlier missing-page grade of this paper is still stored (running, or its poll
  // gave up): the earlier grade is finished FIRST — its listed rows, its key, its job (polled, nothing sent) — so no question is
  // graded (or charged) twice. The student is told; the new page can be sent again for anything still missing.
  const jobUid = user?.uid && !user.isLocalSession ? user.uid : null;
  const prior = priorMissingPage(jobUid, paper.worksheetId, key);
  if (prior) {
    indexes = prior.indexes;
    listed = listedOf(indexes);
    key = prior.key;
    if (listed.length === 0) return { kind: "unread" };
  }
  const job = missingPageJob(paper.worksheetId, { uid: jobUid, key, indexes, resume: !!prior });
  const plan = args.objective && user?.uid && !user.isLocalSession ? missingPagePlanFor("chapter-test", { key, code: args.code, subject, topicKey, paper, objective: args.objective, response, listed: listed.map((q) => q.qNumber) }) : undefined;
  const rawReply = await gradeWorksheet(
    { worksheetId: paper.worksheetId, subject: paper.subject, questions: withOrAlternatives(listed).map(chapterTestQuestionInput), imageBase64: image.imageBase64, imageMimeType: image.imageMimeType, ...(plan ? { recordPlan: plan } : {}) },
    { surface: "chapter-test", paperKey: paper.worksheetId, job },
  );
  const reply = mergeOrResponse(paper.questions, rawReply); // TS-OR-CHOICE-1
  // THE merge — the server's own when the plan is there (one builder: the page's paper IS the server's), else the page's.
  const built = plan && user?.uid && reply && reply.ok !== false ? finalizeRecordPlan(plan, reply, user.uid) : null;
  const local = mergeMissingPageReply(response, indexes, reply);
  if (local.changed.length === 0) return { kind: "unread", ...(prior ? { earlierPage: true as const } : {}) };
  const merged = built ? built.payload.response : local.response;
  const changed = local.changed;
  saveWorksheetGrade(paper.worksheetId, merged);
  // MI exactly once: the server's record (if it saved one) is claimed; else the page feeds just the newly graded questions.
  const intake = await pageMiIntakeUnlessC12(paper.worksheetId, {
    user, code: args.code, job: undefined, key: plan ? key : null, sentPlan: !!plan, items: built?.mi.items ?? null,
    feedOne: (it) => recordChapterTestQuestion(user, paper.worksheetId, paper.questions.find((x) => x.qNumber === it.g.qNumber), it.g),
    legacyFeed: async () => {
      for (const i of changed) {
        try {
          // eslint-disable-next-line no-await-in-loop
          await recordChapterTestQuestion(user, paper.worksheetId, paper.questions.find((x) => x.qNumber === merged.results[i].qNumber), merged.results[i]);
        } catch (e) {
          console.warn("[chapterTestGradeService] MI record for a missing-page answer failed (grade preserved)", e);
        }
      }
    },
  });
  const keepPending = intake.keepPending && built ? { key, mi: built.mi } : null;
  let savedCode: string | undefined;
  let savedRecord: SessionRecord | undefined;
  try {
    const uid = user?.uid;
    if (uid && !user?.isLocalSession) {
      const code = currentCodeForPaper(user, paper.worksheetId, "chapter-test", args.code);
      const record = buildChapterTestSessionRecord({ paper, code, subject, topicKey, response: merged, uid });
      savedRecord = record;
      const written = await writeFullRecord(user, uid, record, paper.worksheetId, merged, keepPending, plan ? key : null);
      savedCode = written.code;
      savedRecord = written.record;
    }
  } catch (error) {
    console.warn("[chapterTestGradeService] missing-page record write failed", error);
  }
  return { kind: "merged", response: merged, changed, ...(prior ? { earlierPage: true as const } : {}), ...(savedCode ? { savedCode } : {}), ...(savedRecord ? { record: savedRecord } : {}) };
}

/** REVEAL-ANSWER-1 — what a reveal did: the paper with the row revealed (and, signed in, the record as re-saved), or why not. */
export type RevealOutcome =
  | { kind: "revealed"; response: WorksheetGradeResponse; savedCode?: string; record?: SessionRecord }
  | { kind: "failed"; message: string };

/**
 * REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer" on a Chapter Test result. The reveal
 * is recorded on the SERVER first (the grade route then never marks this question of this paper again); only then is the row made
 * "Not attempted · 0" (final) and the paper re-saved through the SAME save path as a fresh grade and a mark (device cache, the
 * record under the same code, its per-question payload rewritten whole). NO Mistake Intelligence entry and no attempt: a revealed
 * question is not a mistake. Never a grade call, never charged.
 */
export async function revealChapterTestQuestion(args: {
  user: AuthUser | null | undefined;
  paper: PersistedWorksheet;
  code: string;
  subject: SessionSubject;
  topicKey: string;
  response: WorksheetGradeResponse;
  /** One row, or several (the paper-level "show all answers"). */
  index: number | number[];
}): Promise<RevealOutcome> {
  const { user, paper, subject, topicKey, response } = args;
  const picked = revealPick(response, args.index, paper.questions);
  if (!picked) return { kind: "failed", message: REVEAL_FAILED_COPY };
  // TS-OR-CHOICE-1: an internal choice is revealed as BOTH options (neither is marked again); the answer shown is the chosen option's, or both when none was chosen.
  const server = await recordRevealOnServer({ worksheetId: paper.worksheetId, questions: orRevealQuestions(picked.questions, paper.questions) });
  if (!server.ok) return { kind: "failed", message: server.message };
  const merged = applyReveal(response, picked.indexes, (r) => orRevealModel(paper.questions.find((x) => x.qNumber === r.qNumber), r, bankModelOf));
  saveWorksheetGrade(paper.worksheetId, merged);
  let savedCode: string | undefined;
  let savedRecord: SessionRecord | undefined;
  try {
    const uid = user?.uid;
    if (uid && !user?.isLocalSession) {
      const code = currentCodeForPaper(user, paper.worksheetId, "chapter-test", args.code);
      const record = buildChapterTestSessionRecord({ paper, code, subject, topicKey, response: merged, uid });
      savedRecord = record;
      const written = await writeFullRecord(user, uid, record, paper.worksheetId, merged);
      savedCode = written.code;
      savedRecord = written.record;
    }
  } catch (error) {
    console.warn("[chapterTestGradeService] revealed record write failed", error);
  }
  return { kind: "revealed", response: merged, ...(savedCode ? { savedCode } : {}), ...(savedRecord ? { record: savedRecord } : {}) };
}
