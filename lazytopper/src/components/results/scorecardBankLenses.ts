// src/components/results/scorecardBankLenses.ts
//
// BANK-LEAN-1 (C3) — the scorecard pieces that READ THE QUESTION BANK, moved verbatim
// out of scorecardVariants.ts. Two lookups join a graded question to its bank row —
// `subtopicForQuestionId` (the chapter-test BY-CONCEPT lens) and `topicKeyForQuestionId`
// (the stored full-mock BY-CHAPTER lens) — and these are the functions that need them:
//
//   deriveChapterTestConceptLens · chapterTestScorecardVariant ·
//   storedChapterTestScorecardVariant · deriveStoredFullMockChapterLens ·
//   storedFullMockScorecardVariant
//
// WHY A SEPARATE MODULE. scorecardVariants is imported by surfaces that serve no bank
// question (Check & Improve — the main landing page — plus worksheet and quick-practice
// scorecards). Its one `import { canonicalQuestionBank }` put the ~8.6 MB bank chunk on
// all of them. The Chapter Test and Full Mock pages, which DO serve bank questions,
// import these from here; nothing else needs them. Behaviour is byte-for-byte the same.
//
// ⚠ scorecardVariants must NOT re-export anything from this file (that would restore the
// static edge). `bankReach.guard.test.ts` (src/config) goes red, naming the chain, if a
// protected page reaches canonicalQuestionBank.ts again.

import { storedRecordForDisplay, storedResponseForDisplay } from "../../lib/storedNotFoundDisplay";
import { notAttemptedMarksOf, notAttemptedNoteFor } from "../../lib/notAttemptedLine";
import { isGradedQuestion } from "../../lib/mistakeDisplay";
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import { buildGradedAnswersFromWorksheetResponse } from "../../services/gradedAnswerAssembly";
import type { SessionRecord } from "../../services/sessionRecords";
// BANK-SPLIT-1 PR-2 (L2): both lookups read the generated id index (ids + tags of every
// served row, no question content) instead of the bank, so this module leaves the bank graph.
import { bankIndexEntries, bankRowMeta } from "../../data/bankChapters/bankIdIndex";
import { isC12ScienceSubject, paperSubjectOf, stampFromPaper, stampLens } from "./sectionTypeLens";
import { sectionFromTotalMarks } from "../worksheet/worksheetMiSelector";
import {
  aggregateFourType,
  aggregateMarksLost,
  pendingStrip,
  deriveFullMockChapterLens,
  sectionTypeLensFields,
  fullMockChapterLensNote,
  fullMockFocusLine,
  type ChapterTestVariantInput,
  type ConceptLensQuestion,
  type FullMockLensQuestion,
  type ScorecardAction,
  type ScorecardConceptLensRow,
  type ScorecardVariant,
  type StoredChapterTestVariantInput,
  type StoredFullMockVariantInput,
  noUploadPartial,
  boardScoreFor,
  notFoundNotAttemptedBlock,
  type ScorecardScore,
} from "./scorecardVariants";
import { awaitingSheetScore, paperGradeStatus, paperMarksScore } from "./scoreTotals";

/** Lazily-built canonical questionId → subtopic index (built once on first use; the
 *  bank is a static in-memory array, so this stays pure/synchronous). */
let _subtopicByQuestionId: Map<string, string> | null = null;

function subtopicForQuestionId(id: string): string | null {
  if (!_subtopicByQuestionId) {
    const map = new Map<string, string>();
    for (const [id, q] of bankIndexEntries()) {
      if (id && q.subtopic.trim()) {
        map.set(id, q.subtopic.trim());
      }
    }
    _subtopicByQuestionId = map;
  }
  return _subtopicByQuestionId.get(id) ?? null;
}

/**
 * Derive the BY-CONCEPT (subtopic) lens from a chapter-test response + the test's
 * questions. Only GRADED (legible) questions contribute; each is joined qNumber →
 * questionId → canonical `subtopic`, and awarded/total are aggregated per subtopic.
 *
 * ANTI-FABRICATION: a question whose subtopic can't be resolved (no matching id / a
 * blank bank subtopic) is an HONEST UNKNOWN — it still counts in the total score (the
 * hero) but sits in NO concept row, never a fabricated concept. When NO question
 * resolves to any subtopic the lens is null (honest absence) and the shell omits it.
 *
 * Rows cover ALL resolved concepts (owner decision — mirror the by-section lens),
 * sorted by marks LOST descending so the concept that cost the most reads first.
 */
export function deriveChapterTestConceptLens(
  response: WorksheetGradeResponse,
  questions: ConceptLensQuestion[],
): ScorecardConceptLensRow[] | null {
  const idByQNumber = new Map<number, string>();
  for (const q of questions) idByQNumber.set(q.qNumber, q.id);

  const buckets = new Map<string, { awarded: number; total: number; notAttemptedLost: number }>();
  for (const r of response.results) {
    if (!isGradedQuestion(r)) continue; // PR-2: not graded is never a 0
    const id = idByQNumber.get(r.qNumber);
    if (!id) continue; // no matching paper question — skip (still in the hero total)
    const subtopic = subtopicForQuestionId(id);
    if (!subtopic) continue; // honest unknown — never a fabricated concept
    const b = buckets.get(subtopic) ?? { awarded: 0, total: 0, notAttemptedLost: 0 };
    b.awarded += Number(r.marksAwarded) || 0;
    b.total += Number(r.totalMarks) || 0;
    b.notAttemptedLost = Math.round((b.notAttemptedLost + notAttemptedMarksOf(r)) * 100) / 100; // NOT-ATTEMPTED-LINE-1
    buckets.set(subtopic, b);
  }
  if (buckets.size === 0) return null; // no concept resolved — honest absence

  const rows: ScorecardConceptLensRow[] = [...buckets.entries()].map(([subtopic, b]) => ({
    key: subtopic,
    label: subtopic,
    awarded: b.awarded,
    total: b.total,
    lost: Math.max(0, b.total - b.awarded),
    notAttemptedLost: b.notAttemptedLost,
  }));
  // Marks lost, worst first; ties → larger section first, then A→Z for a stable order.
  rows.sort((a, b) => b.lost - a.lost || b.total - a.total || a.key.localeCompare(b.key));
  return rows;
}


/**
 * SCORECARD-SECTION-TYPE-1 - fill any row that still has no section from the bank's id index, joined
 * on the question id (`{qNumber, id}` from the live paper, or the record's qNumber-ordered
 * `questionIds`). Only fills GAPS: a row stamped at grading time, or by the paper's own bank section,
 * keeps it. A predicted-sourced id has no bank row -> no section (honest, never a marks-band guess).
 */
export function stampSectionFromBankIndex(
  response: WorksheetGradeResponse,
  questions: ReadonlyArray<{ qNumber: number; id: string }> | null | undefined,
): WorksheetGradeResponse {
  if (!questions || questions.length === 0) return response;
  const idByQ = new Map<number, string>();
  for (const q of questions) if (q.id) idByQ.set(q.qNumber, q.id);
  return stampLens(response, (r) => {
    const id = idByQ.get(r.qNumber);
    const section = id ? bankRowMeta(id)?.section : null;
    return section ? { section, sectionBasis: "bank" } : null;
  });
}

/** The live Chapter Test / stored lens response: row stamps, then the paper's bank fields, then the id index. */
function chapterTestLensResponse(
  response: WorksheetGradeResponse,
  questions: ReadonlyArray<ConceptLensQuestion> | null | undefined,
): WorksheetGradeResponse {
  return stampSectionFromBankIndex(stampFromPaper(response, questions, { blueprintFallback: false }), questions);
}

/**
 * Build the LIVE chapter-test variant. PARTIAL: objective marks only, an honest
 * "upload to complete" prompt, and NO four-type block (spec §5 — MCQs are not an MI
 * signal). FULL: the whole-test total, the BY-SECTION A–D lens, the four-type "from
 * written answers", and the what-next menu. Pending pages surface honestly; nothing
 * is fabricated.
 */
/** TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, 19:59 IST) - the live Chapter Test score: out of the paper's FULL marks, with the
 *  marks that could not be marked listed apart (the Full Mock rule; both share the hero and the graded sheet). */
function liveCtScore(response: WorksheetGradeResponse): ScorecardScore {
  const ps = paperMarksScore(response);
  return {
    kind: "marks",
    awarded: ps.awarded,
    total: ps.total,
    gradedCount: response.gradedCount,
    totalQuestions: response.totalQuestions,
    ...(ps.notMarked ? { notMarked: ps.notMarked } : {}),
  };
}

/** TS-BOARDSCORE-1 - a re-opened Chapter Test / Full Mock score. The record's own awarded marks; out of the paper's FULL marks
 *  when the stored payload is there to say what they are (and what could not be marked); else the record's total (a graded
 *  record is fully marked, so its total IS the paper's). */
function storedPaperScore(record: SessionRecord, response: WorksheetGradeResponse | null | undefined, totalQuestions: number): ScorecardScore {
  const counts = record.status === "graded" && totalQuestions > 0 ? { gradedCount: totalQuestions, totalQuestions } : {};
  if (!response) return { kind: "marks", awarded: record.marksAwarded, total: record.marksTotal, ...counts };
  const ps = paperMarksScore({ ...response, gradedMarksAwarded: record.marksAwarded });
  return { kind: "marks", awarded: record.marksAwarded, total: ps.total, ...counts, ...(ps.notMarked ? { notMarked: ps.notMarked } : {}) };
}

export function chapterTestScorecardVariant(input: ChapterTestVariantInput): ScorecardVariant {
  const { name, code, response, phase, downloading = false } = input;

  if (phase === "partial") {
    // REVEAL-ANSWER-1: a written question the student revealed is graded (a final 0) but is not part of the objective section.
    const revealedTotal = response.results.filter((r) => r.revealedAnswer === true).reduce((t, r) => t + (Number(r.totalMarks) || 0), 0);
    const objectiveMarks = `${response.gradedMarksAwarded}/${Math.round((response.gradedMarksTotal - revealedTotal) * 2) / 2}`;
    const noUpload = input.uploadNotAllowed ? noUploadPartial(objectiveMarks, "Sections B–D") : null;
    // TS-BOARDSCORE-1 - out of the test's FULL marks; the written sections are named as waiting for the answer sheet.
    const waiting = awaitingSheetScore(
      {
        awarded: response.gradedMarksAwarded,
        gradedTotal: response.gradedMarksTotal,
        paperTotal: response.worksheetTotalMarks,
        writtenQuestions: Math.max(0, (Number(response.totalQuestions) || 0) - (Number(response.gradedCount) || 0)),
      },
      !input.uploadNotAllowed,
    );
    return {
      surface: "chapter-test",
      title: name,
      subtitle: `${code} · submitted & scored`,
      score: { kind: "marks", awarded: waiting.awarded, total: waiting.total, ...(waiting.notMarked ? { notMarked: waiting.notMarked } : {}) },
      awaitingSheet: true,
      message:
        `Objective section scored (${objectiveMarks}). Upload your written answers ` +
        `(Sections B–D) to complete your score — with a full mistake breakdown.`,
      // NO four-type in partial: MCQs tell us right/wrong, not why (spec §5).
      fourType: null,
      sectionLens: null,
      conceptLens: null,
      pending: null,
      allPending: null,
      actionsHeading: "For now",
      stackActions: true,
      footnote:
        "No mistake breakdown yet — the “where your marks went” view appears once your written work is graded.",
      actions: [
        {
          label: "Upload written answers for full result",
          tag: "Upload",
          tone: "primary",
          onClick: input.onUpload ?? (() => {}),
          disabled: !input.onUpload,
        },
        {
          label: "Upload later — I’ll see “⏳ Awaiting sheet” in my history",
          tag: "Later",
          tone: "secondary",
          onClick: input.onUploadLater ?? (() => {}),
          disabled: !input.onUploadLater,
        },
      ],
      ...(noUpload ?? {}),
    };
  }

  // FULL
  const menu: ScorecardAction[] = [
    {
      label: "Read my graded answer sheet",
      tag: "Sheet",
      tone: "primary",
      onClick: input.onReadSheet ?? (() => {}),
      disabled: !input.onReadSheet,
    },
    {
      label: "Practise the marks you lost",
      tag: "Practise",
      tone: "secondary",
      onClick: input.onPractise ?? (() => {}),
      disabled: !input.onPractise,
    },
    {
      label: "Download graded answer sheet (PDF)",
      tag: "Graded",
      tone: "secondary",
      onClick: input.onDownloadGraded ?? (() => {}),
      disabled: !input.onDownloadGraded || downloading,
      busy: downloading,
      busyLabel: "Preparing PDF…",
    },
    {
      label: "Download worked solutions (PDF)",
      tag: "Key",
      tone: "secondary",
      onClick: input.onDownloadSolution ?? (() => {}),
      disabled: !input.onDownloadSolution,
    },
    {
      label: "Revisit this chapter in the Topic Hub",
      tag: "Study",
      tone: "secondary",
      onClick: input.onRevisit ?? (() => {}),
      disabled: !input.onRevisit,
    },
  ];

  const ctGradedAnswers = buildGradedAnswersFromWorksheetResponse(response, input.questions);

  return {
    surface: "chapter-test",
    title: name,
    // LIVE-FIX-1 - "fully graded" only when every mark was marked (paperGradeStatus, the result card's own word).
    subtitle: `${code} · ${paperGradeStatus(response)}`,
    // TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, 19:59 IST) - out of the paper's FULL marks; unmarked questions listed apart.
    score: liveCtScore(response),
    fourType: aggregateFourType(response),
    marksLost: aggregateMarksLost(response),
    // SCORECARD-SECTION-TYPE-1 - the bank row's REAL section (A-E, E no longer folded into D) and type.
    ...sectionTypeLensFields(chapterTestLensResponse(response, input.questions), paperSubjectOf(input.questions)),
    conceptLens: input.questions ? deriveChapterTestConceptLens(response, input.questions) : null,
    // NOT-ATTEMPTED-LINE-1 - a Chapter Test is one chapter: the line names its CONCEPTS with the most not-attempted marks.
    notAttemptedNote: input.questions ? notAttemptedNoteFor(deriveChapterTestConceptLens(response, input.questions), response) : null,
    // GRADED-STEP-BLOCK - the per-answer sheet, with the student's own per-step working.
    // Before this lane the chapter test emitted NO gradedAnswers at all, so the shell's
    // GradedSheetBlock could never mount here however the shell was written, and the
    // "Read my graded answer sheet" action had nothing to lead to. Built through the
    // SHARED assembly, the same one Quick Practice uses - one shape, one clamp, one set
    // of honest-ungraded rules.
    gradedAnswers: ctGradedAnswers.length > 0 ? ctGradedAnswers : null,
    pending: pendingStrip(response),
    // LIVE-FIX-1 #5 - questions not found on the pages: "Not attempted · 0" + "If you answered these, upload all your pages again, including the missing one".
    notFoundNotAttempted: notFoundNotAttemptedBlock(response, input.onAddPage),
    allPending: null,
    // GUIDE-SCORE-1 — the honest change since the last same-total test of this chapter.
    ...(input.deltaLine ? { message: input.deltaLine } : {}),
    actionsHeading: "What next?",
    stackActions: true,
    actions: menu,
  };
}

/**
 * Rebuild a STORED chapter-test `SessionRecord` into a READ-ONLY scorecard (spec §2 —
 * the PR-3 light re-open). A pending-upload / not-yet-uploaded partial shows an honest
 * "awaiting your answer sheet" state (never a fabricated 0). A graded record shows the
 * stored total + four-type; the A–D lens is DERIVED from the resolved payload when the
 * host supplies it (else omitted — honest, never guessed).
 */
export function storedChapterTestScorecardVariant(
  storedRecord: SessionRecord,
  // PENDING-UPLOAD-1: `onUploadSheet` is optional and local to this variant, so every
  // other caller of the stored chapter-test variant is unchanged.
  // PAPER-REBUILD-1 (D103d): `onStartNew` is optional too — the no-paper state's "Start a new test".
  input: StoredChapterTestVariantInput & { onUploadSheet?: () => void; awaitingDetail?: string; onStartNew?: () => void },
): ScorecardVariant {
  const { gradedDateLabel, response: storedResponse, onDone, onDownloadGraded, onDownloadSolution, onUploadSheet, awaitingDetail, onStartNew, downloading = false } = input;
  // STORED-NOT-FOUND-1: a paper saved before the not-found ruling shows today's "Not attempted · 0" (display only).
  const response = storedResponseForDisplay(storedResponse);
  const record = storedRecordForDisplay(storedRecord, storedResponse);
  const doneAction: ScorecardAction = { label: "Done", tone: "ghost", onClick: onDone };
  const pendingUpload = record.status === "pending-upload";
  const awaitingWritten = record.status === "partial" && !response;

  if (pendingUpload || awaitingWritten) {
    return {
      surface: "chapter-test",
      title: record.title,
      subtitle: `${record.id} · ${gradedDateLabel}`,
      score: { kind: "marks", awarded: record.marksAwarded, total: record.marksTotal },
      awaitingSheet: true,
      message:
        awaitingDetail ??
        "Objective section scored — upload your written answers (Sections B–D) to complete this test.",
      fourType: null,
      sectionLens: null,
      pending: null,
      allPending: null,
      actions: onUploadSheet
        ? [{ label: "Upload answer sheet", tone: "primary", onClick: onUploadSheet }, doneAction]
        : onStartNew
          ? [{ label: "Start a new test", tone: "primary", onClick: onStartNew }, doneAction]
          : [doneAction],
    };
  }

  const totalQuestions = response?.totalQuestions ?? record.questionIds?.length ?? 0;
  const actions: ScorecardAction[] = [];
  if (onDownloadGraded && response) {
    actions.push({
      label: "Download graded answer sheet",
      // TUTOR-RETURN-SHEET-1 - the per-answer sheet is detail: a LIMITS-locked card drops it.
      detail: true,
      tone: "primary",
      onClick: onDownloadGraded,
      disabled: downloading,
      busy: downloading,
      busyLabel: "Preparing PDF…",
    });
  }
  if (onDownloadSolution) {
    actions.push({ label: "Download worked solutions (PDF)", tone: "secondary", onClick: onDownloadSolution });
  }
  actions.push(doneAction);

  // By-concept lens on re-open — only when the resolved payload's per-question results
  // align 1:1 with the record's qNumber-ordered `questionIds` (paper order), so the
  // index → qNumber → id map is trustworthy. Otherwise omit rather than risk
  // mis-attributing a concept (anti-fabrication).
  const conceptQuestions: ConceptLensQuestion[] | null =
    response && Array.isArray(record.questionIds) && record.questionIds.length === response.results.length
      ? record.questionIds.map((id, i) => ({ qNumber: i + 1, id }))
      : null;

  return {
    surface: "chapter-test",
    title: record.title,
    subtitle: `${record.id} · graded ${gradedDateLabel}`,
    score: storedPaperScore(record, response, totalQuestions),
    message: record.status === "partial" ? "Graded portion shown — some pages were pending on this test." : null,
    fourType: record.fourType,
    // PR-2 (B7) — marks when the stored payload carries them; a count-only record stays counts (G5).
    marksLost: response ? aggregateMarksLost(response) : null,
    ...(response ? sectionTypeLensFields(chapterTestLensResponse(response, conceptQuestions), record.subject) : {}),
    conceptLens: conceptQuestions ? deriveChapterTestConceptLens(response!, conceptQuestions) : null,
    notAttemptedNote: conceptQuestions && response ? notAttemptedNoteFor(deriveChapterTestConceptLens(response, conceptQuestions), response) : null,
    pending: null,
    // LIVE-FIX-1 #5 - the re-open reads the SAME stored payload the live card did, so it lists the same questions.
    notFoundNotAttempted: notFoundNotAttemptedBlock(response, input.onAddPage),
    allPending: null,
    actions,
  };
}

/** Lazily-built canonical questionId → topicKey index for the STORED re-open
 *  chapter join (the paper is gone; only `questionIds` survive). A
 *  predicted-sourced id has no bank row → honest unknown, skipped. */
let _topicKeyByQuestionId: Map<string, string> | null = null;

function topicKeyForQuestionId(id: string): string | null {
  if (!_topicKeyByQuestionId) {
    const map = new Map<string, string>();
    for (const [id, q] of bankIndexEntries()) {
      if (id && q.topicKey) map.set(id, q.topicKey);
    }
    _topicKeyByQuestionId = map;
  }
  return _topicKeyByQuestionId.get(id) ?? null;
}

/**
 * STORED-re-open chapter lens: rebuild `{qNumber, topicKey}` from the record's
 * qNumber-ordered `questionIds` via the canonical bank. Only trustworthy when the
 * payload's rows align 1:1 with the stored ids (checked by the caller). A
 * predicted-sourced id doesn't join — it stays in the hero total with no chapter
 * row (honest unknown), exactly the spec §6 rule.
 */
export function deriveStoredFullMockChapterLens(
  response: WorksheetGradeResponse,
  questionIds: string[],
): ScorecardConceptLensRow[] | null {
  const questions: FullMockLensQuestion[] = questionIds.map((id, i) => {
    const topicKey = topicKeyForQuestionId(id) ?? undefined;
    return { qNumber: i + 1, topicKey };
  });
  return deriveFullMockChapterLens(response, questions);
}

/**
 * Rebuild a STORED full-mock `SessionRecord` into a READ-ONLY scorecard. An
 * awaiting-sheet mock shows its real objective score + an honest upload state
 * (never a fabricated 0). A graded record shows the stored total + four-type +
 * §8b focus line; lenses derive from the resolved payload when present (the
 * chapter join uses the canonical bank — a predicted-sourced id is an honest
 * unknown). Nothing is invented.
 */
export function storedFullMockScorecardVariant(
  storedRecord: SessionRecord,
  input: StoredFullMockVariantInput,
): ScorecardVariant {
  const { gradedDateLabel, response: storedResponse, onDone, onDownloadGraded, onDownloadSolution, downloading = false } = input;
  // STORED-NOT-FOUND-1: a paper saved before the not-found ruling shows today's "Not attempted · 0" (display only).
  const response = storedResponseForDisplay(storedResponse);
  const record = storedRecordForDisplay(storedRecord, storedResponse);
  const doneAction: ScorecardAction = { label: "Done", tone: "ghost", onClick: onDone };
  const pendingUpload = record.status === "pending-upload";
  const awaitingWritten = record.status === "partial" && !response;

  const focusLine = record.focus ? fullMockFocusLine(record.focus) : null;

  if (pendingUpload || awaitingWritten) {
    return {
      surface: "full-mock",
      title: record.title,
      subtitle: `${record.id} · ${gradedDateLabel}`,
      score: { kind: "marks", awarded: record.marksAwarded, total: record.marksTotal },
      awaitingSheet: true,
      message:
        input.awaitingDetail ??
        "Objective section scored — upload your written answers (Sections B–E) to complete this mock.",
      note: focusLine,
      fourType: null,
      sectionLens: null,
      chapterLens: null,
      chapterLensNote: null,
      pending: null,
      allPending: null,
      actions: input.onStartNew
        ? [{ label: "Start a new test", tone: "primary", onClick: input.onStartNew }, doneAction]
        : [doneAction],
    };
  }

  const totalQuestions = response?.totalQuestions ?? record.questionIds?.length ?? 0;
  const actions: ScorecardAction[] = [];
  if (onDownloadGraded && response) {
    actions.push({
      label: "Download graded answer sheet",
      // TUTOR-RETURN-SHEET-1 - the per-answer sheet is detail: a LIMITS-locked card drops it.
      detail: true,
      tone: "primary",
      onClick: onDownloadGraded,
      disabled: downloading,
      busy: downloading,
      busyLabel: "Preparing PDF…",
    });
  }
  // C12-STORED-SHEET-1 - the answer key, as the stored chapter test already offers it (the host gates it like the live button).
  if (onDownloadSolution) {
    actions.push({ label: "Download worked solutions (PDF)", tone: "secondary", onClick: onDownloadSolution });
  }
  actions.push(doneAction);

  // Chapter lens on re-open — only when the payload's rows align 1:1 with the
  // record's qNumber-ordered questionIds (paper order), so the index → qNumber →
  // id map is trustworthy. Otherwise omit rather than mis-attribute a chapter.
  const chapterLens =
    response && Array.isArray(record.questionIds) && record.questionIds.length === response.results.length
      ? deriveStoredFullMockChapterLens(response, record.questionIds)
      : null;

  return {
    surface: "full-mock",
    title: record.title,
    subtitle: `${record.id} · graded ${gradedDateLabel}`,
    score: storedPaperScore(record, response, totalQuestions),
    message: record.status === "partial" ? "Graded portion shown — some pages were pending on this mock." : null,
    note: focusLine,
    // TS-BOARDSCORE-1 - the same board view the live card showed, as of this record. A record with anything not marked keeps
    // only the "So far" line (re-checked here, whatever the host passed).
    boardScore: boardScoreFor(input.boardScore ?? null, record.status !== "graded"),
    fourType: record.fourType,
    // PR-2 (B7) — marks when the stored payload carries them; a count-only record stays counts (G5).
    marksLost: response ? aggregateMarksLost(response) : null,
    // SCORECARD-SECTION-TYPE-1 - row stamps, then the bank id index, then (FULL MOCK REOPEN ONLY, coordinator
    // ruling 5 Nov) the mark slot, which is exact for a mock paper (1->A, 2->B, 3->C, 5->D, 4->E). A Chapter
    // Test keeps no such fallback: its slots are bands, not the bank's section.
    ...(response
      ? sectionTypeLensFields(
          stampLens(
            stampSectionFromBankIndex(
              response,
              Array.isArray(record.questionIds) && record.questionIds.length === response.results.length
                ? record.questionIds.map((id, i) => ({ qNumber: i + 1, id }))
                : null,
            ),
            (r) => {
              const slot = sectionFromTotalMarks(r.totalMarks);
              // CHEM-SECTION-LABELS-1 - Chemistry (043) prints the 4-mark case studies as D and the 5-mark long answers as E.
              // PHYS-PRODUCT-1: Physics (042) prints the same D / E as Chemistry; BIO-PRODUCT-1: Biology (044) too.
              const printed = slot && isC12ScienceSubject(record.subject) ? (slot === "D" ? "E" : slot === "E" ? "D" : slot) : slot;
              return printed ? { section: printed, sectionBasis: "bank" } : null;
            },
          ),
          record.subject,
        )
      : {}),
    chapterLens,
    chapterLensNote: fullMockChapterLensNote(chapterLens),
    notAttemptedNote: response ? notAttemptedNoteFor(chapterLens, response) : null,
    pending: null,
    // LIVE-FIX-1 #5 - the re-open reads the SAME stored payload the live card did, so it lists the same questions.
    notFoundNotAttempted: notFoundNotAttemptedBlock(response, input.onAddPage),
    allPending: null,
    actions,
  };
}
