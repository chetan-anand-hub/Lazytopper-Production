import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CLEARER_PHOTO_ACTION, INTERRUPTED_UPLOAD_ACTION, MISSED_PAGE_LEAD, MISSED_PAGE_TAIL, MISSING_PAGE_ACTION, MISSING_PAGE_EARLIER_COPY, NOT_FOUND_NOTHING_OWED, MISSING_PAGE_STILL_COPY, interruptedBoxLine, paperMissingSummary, notFoundBoxLine, unreadableBoxLine } from "../../lib/missingPage";
import { getSurfaceHistory } from "../../services/progressStore";
import { getSessionPerQuestion } from "../../services/sessionRecords";
import { StandaloneRevealAnswerBlock } from "../results/RevealAnswerBlock";
import { awaitingUploadResponse, isRevealAnswerDisabled, revealableRows } from "../../lib/revealAnswer";
import { isAwaitingUploadRow, isRevealedRow } from "../../lib/revealAnswerCopy";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import { getWorksheetGrade, listStoredWorksheetsLite } from "../../services/worksheetSessionStore";
import { worksheetNomenclature } from "./worksheetModel";
import { exportGradedWorksheetPdf } from "./worksheetPdfExport";
import { usePdfDownload } from "./pdfExportStatus";
import { usePdfPreload } from "./pdfPreload";
import { useSittingGuard } from "../../lib/sittingWarm"; // DEPLOY-MIDTEST-1
import { GRADED_SHEET_KIND } from "./WorksheetGradedPrintDoc";
import ResultsScorecard from "../results/ResultsScorecard";
import LockedDetailLazy from "../results/LockedDetailLazy";
import { useDetailLock } from "../results/useDetailLock";
import {
  singleChapterPracticeTarget,
  withGuideTarget,
  withMarkOnPhoto,
  withRevealAnswer,
  type ScorecardVariant,
  withPaperTutorAsks,
  worksheetScorecardVariant,
  type ScorecardTutorAsk,
} from "../results/scorecardVariants";
import {
  MISTAKE_TYPE_LABEL,
  effectivePaperCounts,
  isQuestionNotAttempted,
  stepDisplay,
  effectiveStepStatus,
  stepAnnotationText,
  stepForDisplay,
  gradeStateOf,
  paperMarksLost,
  gradeStateCopy,
  isGradedQuestion,
  mismatchSummaryLine,
  notGradedSummaryLine,
  pendingBreakdown,
  questionMarksLost,
  splitWithdrawnSteps,
} from "../../lib/mistakeDisplay";
import { questionNotAttemptedSplit, coachingLineWithIncomplete } from "../../lib/notAttemptedSplit";
import { MarksLostLines, RubricBlock, WithdrawnWorkBlock } from "../results/GradeStateParts";
import { MathText } from "../question/MathText";
import QrAnswerHandoff from "../qr/QrAnswerHandoff";
// FAIR-USE-UI-1 (UI1) — dark unless /api/usage/me says `enforced: true`.
import FairUseLimitPanel from "../usage/FairUseLimitPanel";
import UsageWarning from "../usage/UsageWarning";
import { useFairUse } from "../usage/useFairUse";
import { MAX_UPLOAD_PAGES, UPLOAD_LIMIT_SENTENCE, checkUploadFile } from "../../services/uploadLimits";
import PageTray, { PhotoSourceButtons, useCoarsePointer, usePageTray } from "../upload/PageTray";
import { gradingErrorMessage, gradingStageLabel, type GradingStage } from "../../ai/gradingTransport";
import { UpgradeSheet } from "../subscription/UpgradeSheet";
import { subjectOfChapter } from "../../services/packs";
import { isPremiumRequiredRefusal, isTrialLimitRefusal } from "../limits/limitsCopy";
import { resolveCanonicalSlug } from "../../data/syllabus/canonicalTopicSlug";
import { gradeRemainingLabel, resumableJob, sessionJobStore, type GradingJobInterruptedError } from "../../ai/gradingJobs";
import GradingJobRows from "../grading/GradingJobRows";
import { jobSavesToAccount } from "../grading/gradingJobNotes";
import { useGradingJob } from "../grading/useGradingJob";
// GRADE-INTERRUPT-1: an interrupted worksheet always reaches its scorecard; `withMissingPage` here adds the interrupted line to the box.
import { interruptedSubjectiveResponse, withMissingPage } from "../grading/interruptedResult";
import { worksheetFinalResponse } from "../../services/paperGradeResponse";
import { saveWorksheetGrade } from "../../services/worksheetSessionStore";
import {
  gradeWorksheetAndRecord,
  markWorksheetQuestion,
  gradeWorksheetMissingPage,
  revealWorksheetQuestion,
  type WorksheetGradeOutcome,
} from "../../services/worksheetGradeService";
import { MARK_ON_PHOTO_ACTION, MARK_STILL_UNREAD_COPY, isBankMarkableRow, markErrorMessage } from "../../services/markOnPhoto";

// MARK-ON-PHOTO-2 — the "Mark it on your photo" dialog, its own chunk (fetched on the first tap).
const MarkOnPhotoDialog = lazy(() => import("../checkimprove/MarkOnPhoto").then((m) => ({ default: m.MarkOnPhotoDialog })));
// MISSING-PAGE-1 — the "Upload the missing / clearer page" dialog, its own chunk (fetched on the first tap).
const MissingPageDialog = lazy(() => import("../grading/MissingPageUploadDialog"));
import type {
  CheckSolutionAnnotatedStep,
  MistakeType,
  WorksheetGradeResponse,
  WorksheetQuestionGrade,
} from "../../ai/aiClient";
import { finalMarksSummary } from "../results/finalMarksSummary";

/**
 * WorksheetGradePanel — PR-E2b: the one-PDF structured grade loop on the
 * generated-worksheet view. The student uploads ONE PDF (or photo) of all their
 * handwritten answers, labelled Q1, Q2 …; it is graded against the worksheet's
 * KNOWN scheme in a single call, results render per-question with HONEST totals
 * (graded subtotal kept separate from the worksheet total; unreadable pages shown
 * as "pending — re-upload", never folded into a 0), and each graded mistake feeds
 * Mistake Intelligence (the moat) via the single front door.
 *
 * Class-driven scoped styling (own `lt-wg` prefix), pure-CSS mobile reflow, no
 * inline style objects — the worksheet grammar. The file <input> is hard-scoped
 * (display:none, button-triggered) so the global input{width:100%} rule can't
 * touch it.
 */

// Limits now live in services/uploadLimits.ts — ONE definition shared by every upload
// affordance, so the number enforced and the number promised cannot drift apart again.

/** ONE name per stored type — from lib/mistakeDisplay (SCORECARD-MI-1). */
const MISTAKE_LABEL: Readonly<Record<MistakeType, string>> = MISTAKE_TYPE_LABEL;

const SECTION_ORDER = ["A", "B", "C", "D", "E"];
const SECTION_LABEL: Record<string, string> = {
  A: "Section A · objective",
  B: "Section B · short answer",
  C: "Section C · short answer",
  D: "Section D · long answer",
  E: "Section E · case-based",
};

/**
 * Suppress a model-meta `summary` (display-only, §A6). The grader's `summary` can
 * carry first-person meta-prose — most often a refusal when the whole PDF is
 * unreadable ("I am unable to access the PDF…"). Never render that to a student:
 * hide it when nothing was graded, or when it reads as model meta/refusal text.
 */
function isLeakySummary(summary: string | undefined, gradedCount: number): boolean {
  if (!summary || !summary.trim()) return true;
  if (gradedCount === 0) return true; // all-pending → never show raw summary
  return /\b(I am|I'm|I cannot|I can't|I could not|unable to|as an AI|the (PDF|image|document|file)|access the)\b/i.test(
    summary,
  );
}

/** Product-voice coaching line — SCORECARD-MI-1: the ONE `coachingLine` in lib/mistakeDisplay
 *  (owner's three groups, counts in mistakes, never "Clean" while marks were lost — GA-24). */
function buildCoaching(response: WorksheetGradeResponse): string {
  return coachingLineWithIncomplete({
    marksAwarded: response.gradedMarksAwarded,
    marksTotal: response.gradedMarksTotal,
    counts: effectivePaperCounts(response.results),
    // SCORECARD-MI-1 PR-2 (B7) — in MARKS when the grade carries them (else counts, unit-labelled).
    marks: paperMarksLost(response.results)?.byType ?? null,
    mismatchCount: response.results.filter((r) => gradeStateOf(r) === "answer-mismatch").length,
    notGradedCount: pendingBreakdown(response.results, response.pendingCount).notGraded,
    pendingCount: response.pendingCount,
    notAttemptedCount: response.results.filter((r) => isQuestionNotAttempted(r)).length,
  }, paperMarksLost(response.results));
}

type MiBanner = "saved" | "no-mistakes" | "local-only" | "none";

/** Collapse the per-question MI outcomes into one honest banner state. */
function miBannerFrom(outcome: WorksheetGradeOutcome | null): MiBanner {
  if (!outcome || outcome.miOutcomes.length === 0) return "none";
  const outcomes = outcome.miOutcomes.map((o) => o.mistakeOutcome);
  if (outcomes.some((o) => o === "logged" || o === "duplicate")) return "saved";
  if (outcomes.some((o) => o === "skipped-no-user" || o === "skipped-local")) return "local-only";
  if (outcomes.every((o) => o === "skipped-clean" || o === "skipped-not-attempted")) return "no-mistakes";
  return "none";
}

function StepRow({ step, objective }: { step: CheckSolutionAnnotatedStep; objective?: boolean }) {
  // SCORECARD-MI-1 — step state from the ONE module ("missing" = Not attempted, no "−N";
  // an unknown status is neutral, never "Incorrect").
  const display = stepDisplay(effectiveStepStatus(step), step.mistakeType);
  const cls =
    display.kind === "correct"
      ? "ok"
      : display.kind === "lost"
        ? "bad"
        : display.kind === "not-attempted" || display.kind === "unknown"
          ? "miss"
          : "part";
  return (
    <li className={`lt-wg__step lt-wg__step--${cls}`}>
      <div className="lt-wg__stephead">
        {/* GA-40 — maths through the shared renderer, never raw x^2 / a_20. */}
        <span className="lt-wg__stepdesc"><MathText text={step.description || ""} /></span>
        {step.mistakeType && MISTAKE_LABEL[step.mistakeType] && (
          <span className="lt-wg__steptag">{MISTAKE_LABEL[step.mistakeType]}</span>
        )}
        {(display.kind === "not-attempted" || display.kind === "unknown") && (
          <span className="lt-wg__steptag">{display.label}</span>
        )}
        {/* Objective question → per-step marks are zeroed by design; suppress the
            misleading "0" chip, keep the annotation. */}
        {!objective && display.showDeduction && (
          <span className="lt-wg__stepmk">
            {step.marksAwarded > 0 ? `+${step.marksAwarded}` : step.marksDeducted > 0 ? `−${step.marksDeducted}` : "0"}
          </span>
        )}
      </div>
      {step.teacherAnnotation && <div className="lt-wg__stepnote"><MathText text={stepAnnotationText(step)} /></div>}
      {step.correctedWorking && (
        <div className="lt-wg__stepfix">Should be: <MathText text={step.correctedWorking} /></div>
      )}
    </li>
  );
}

function QuestionResult({ ws, g, onMark, markBusy }: { ws: PersistedWorksheet; g: WorksheetQuestionGrade; onMark?: () => void; markBusy?: boolean }) {
  const q = ws.questions.find((x) => x.qNumber === g.qNumber);
  // SCORECARD-MI-1 PR-2 (B8 + owner addendum) — not graded: the owner's sentence, no mark.
  if (!isGradedQuestion(g)) {
    const state = gradeStateOf(g);
    return (
      <div className="lt-wg__q lt-wg__q--pending" data-grade-state={state}>
        <div className="lt-wg__qhead">
          <span className="lt-wg__qn">Q{g.qNumber}</span>
          <span className="lt-wg__qpending">{gradeStateCopy(g)}</span>
        </div>
        <p className="lt-wg__qnote">
          {state === "answer-mismatch" || state === "not-graded"
            ? "Nothing has been marked, scored 0 or saved for it."
            : g.note || "We couldn’t read your answer for this question clearly. Re-scan that page and upload again — it isn’t counted as wrong."}
        </p>
        {/* MARK-ON-PHOTO-2 — point to this answer on the photo; only this question is marked. */}
        {onMark && isBankMarkableRow(g) && (
          <button
            type="button"
            className="lt-wg__mop"
            data-testid="wg-mark-on-photo"
            aria-label={`${MARK_ON_PHOTO_ACTION} for Q${g.qNumber}`}
            disabled={markBusy}
            onClick={onMark}
          >
            {MARK_ON_PHOTO_ACTION}
          </button>
        )}
      </div>
    );
  }
  // B8 — crossed-out attempts are drawn apart, struck; never inside the marked working.
  const { marked } = splitWithdrawnSteps(g.annotatedSteps ?? []);
  const qMarks = questionMarksLost(g);
  const pct = Number(g.percentage) || 0;
  const tone = pct >= 80 ? "good" : pct >= 50 ? "mid" : "low";
  return (
    <div className="lt-wg__q">
      <div className="lt-wg__qhead">
        <span className="lt-wg__qn">Q{g.qNumber}</span>
        {q?.topicLabel && <span className="lt-wg__qtopic">{q.topicLabel}</span>}
        <span className={`lt-wg__qscore lt-wg__qscore--${tone}`}>
          {g.marksAwarded}/{g.totalMarks}
        </span>
      </div>
      {q?.questionText && <p className="lt-wg__qtext"><MathText text={q.questionText} /></p>}
      {marked.length > 0 && (
        <ul className="lt-wg__steps">
          {marked.map((s) => (
            <StepRow key={s.stepNumber} step={stepForDisplay(s, g)} objective={g.objective} />
          ))}
        </ul>
      )}
      <WithdrawnWorkBlock steps={g.annotatedSteps} />
      {g.teacherNote && <div className="lt-wg__qexaminer"><MathText text={g.teacherNote} /></div>}
      <RubricBlock rubric={g.rubric} />
      {qMarks && <MarksLostLines marks={qMarks} incomplete={questionNotAttemptedSplit(g).incomplete > 0} />}
    </div>
  );
}

/** TUTOR-FIX-2 T9 — the tutor's back arrow (`review=<code>`) reopened THIS worksheet's saved record:
 *  its stored grade (the record's own payload; null when it could not be read) and a token that
 *  changes per reopen. Display only — nothing is graded or recorded. */
export interface WorksheetReopenGrade {
  response: WorksheetGradeResponse | null;
  nonce: number;
}

export default function WorksheetGradePanel({
  ws,
  reopen,
  tutorAskFor,
}: {
  ws: PersistedWorksheet;
  /** TUTOR-FIX-2 T9 (optional, additive): show the saved scorecard on a review= reopen. */
  reopen?: WorksheetReopenGrade | null;
  /** TUTOR-FIX-2 T9 (optional, additive): the "Ask the tutor why I lost this mark" hop for a
   *  graded worksheet with this code + grade, or undefined when it has none (signed out, unsaved). */
  tutorAskFor?: (code: string, response: WorksheetGradeResponse) => ((qNumber: number) => ScorecardTutorAsk | null) | undefined;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isSignedIn = !!user?.uid && !user?.isLocalSession;
  const fairUse = useFairUse("worksheet", isSignedIn);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>("application/pdf");
  const [grading, setGrading] = useState(false);
  // LOW-END-1 R2: Uploading NN% -> Sent ✓ -> Grading… -> Done (or offline).
  const [stage, setStage] = useState<GradingStage | null>(null);
  const [error, setError] = useState<string | null>(null);
  // PAPER-WALLS-1: the upgrade sheet (Board Pass first, a pack second) for a Basic 402 / spent trial allowance.
  const [paperWall, setPaperWall] = useState(false);
  // OFFERS-V2: the wall's buying block - rows for the ONE chapter a worksheet covers (else the Bundle only; never a guess).
  const paperOffers = useMemo(() => {
    const unique = Array.from(new Set(ws.questions.map((q) => resolveCanonicalSlug(q.topicKey) || "")));
    // One subject across every chapter -> that subject (the CBQ row); mixed or unknown subjects are never guessed.
    const subjects = new Set(unique.map((c) => (c ? subjectOfChapter(c) : null)));
    const only = subjects.size === 1 ? Array.from(subjects)[0] : null;
    return { kind: "worksheet" as const, chapterSlug: unique.length === 1 && unique[0] ? unique[0] : null, subject: only };
  }, [ws.questions]);
  const [outcome, setOutcome] = useState<WorksheetGradeOutcome | null>(null);
  const [fromCache, setFromCache] = useState(false);
  // SHEET-HEADER-1 — when a FRESH grade on this panel was marked. A restored (cached / reopened) grade
  // carries no marking time here, so its sheet prints no date rather than a wrong one.
  const freshGradedAtRef = useRef<number | null>(null);
  // PR-A: the auto scorecard popup + the tap-to-reveal sheet state.
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [openSecs, setOpenSecs] = useState<Record<string, boolean>>({});
  // PDF-FEEDBACK-1: one download at a time, "page X of N" while it is made, the honest line when it cannot be.
  const gradedPdf = usePdfDownload();
  const downloading = gradedPdf.busy;
  const downloadError = gradedPdf.error;
  const clearDownloadError = gradedPdf.clearError;
  const runGradedPdf = gradedPdf.run;
  // GRADING-JOBS-1 J2 — a background grade: rows as they land, resume after a reload, and
  // "grade the remaining N" after an interruption. One slot per worksheet (sessionStorage).
  const jobUi = useGradingJob();
  const jobStore = useMemo(() => sessionJobStore(`worksheet:${ws.worksheetId}`), [ws.worksheetId]);
  // GRADING-SO-FAR-1 (owner 18:07 IST): the server saves this grade into the account only when it was sent with a record plan.
  const wsSavesToAccount = useMemo(() => !!jobUi.progress && jobSavesToAccount(jobStore), [jobUi.progress, jobStore]);

  // Restore a previously-saved grade for this worksheet (revisit). The scorecard
  // does NOT auto-open on a cache restore (it would be jarring on mount); a "View
  // scorecard" affordance reopens it. It auto-opens only after a FRESH grade.
  useEffect(() => {
    const saved = getWorksheetGrade<WorksheetGradeResponse>(ws.worksheetId);
    if (saved && saved.ok) {
      setOutcome({ response: saved, miOutcomes: [] });
      setFromCache(true);
    }
  }, [ws.worksheetId]);

  // TUTOR-FIX-2 T9 — a review= reopen (the tutor's back arrow) shows THAT record's saved grade and
  // opens its scorecard. The record's payload is the grade the tutor read; this device's cached grade
  // is the fallback. No grade at all -> the panel stays exactly as the restore above left it.
  useEffect(() => {
    if (!reopen) return;
    const cached = getWorksheetGrade<WorksheetGradeResponse>(ws.worksheetId);
    const grade = reopen.response && reopen.response.ok ? reopen.response : cached && cached.ok ? cached : null;
    if (!grade) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot restore per review= nonce, same shape as the restore above
    setOutcome({ response: grade, miOutcomes: [] });
    setFromCache(true);
    setScorecardOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reopen?.nonce, ws.worksheetId]);

  const response = outcome?.response ?? null;
  // PDF-LIGHT-1: a grade on screen -> fetch the PDF engine when idle on a fast connection (never on a slow / metered one).
  usePdfPreload(Boolean(response));
  // DEPLOY-MIDTEST-1: an answer sheet picked / uploading / grading, or its result on screen -> hold the sitting guard + warm its chunks.
  useSittingGuard(fileName !== null || imageBase64 !== null || grading || Boolean(response));

  // MARK-ON-PHOTO-2 (owner rulings 25 Nov 2026) — "Mark it on your photo" on a FRESH grade (a restored grade has no pages and
  // this surface offers no "Upload all pages again" on it). `index` is the row in the result on screen.
  const [markIndex, setMarkIndex] = useState<number | null>(null);
  const [markBusy, setMarkBusy] = useState(false);
  const [markError, setMarkError] = useState<string | null>(null);
  const markSeq = useRef(0);
  const canMark = !!response && response.ok && !fromCache;
  useEffect(() => {
    // A new grade, a reset or a restore: the dialog closes and a reply still in flight stays off this screen.
    markSeq.current += 1;
    setMarkIndex(null);
    setMarkBusy(false);
    setMarkError(null);
  }, [canMark, ws.worksheetId]);
  const openMark = useCallback((index: number) => {
    setMarkError(null);
    setMarkIndex(index);
  }, []);
  const submitMark = useCallback(
    async (image: { imageBase64: string; imageMimeType: string }) => {
      const index = markIndex;
      if (index === null || !response || !canMark || markBusy) return;
      const token = ++markSeq.current;
      const stillShowing = () => markSeq.current === token;
      setMarkBusy(true);
      setMarkError(null);
      fairUse.clearLimit();
      try {
        const out = await markWorksheetQuestion({ user, worksheet: ws, response, index, image });
        if (out.kind === "unread") {
          if (stillShowing()) setMarkError(MARK_STILL_UNREAD_COPY);
          return;
        }
        fairUse.noteGraded();
        if (!stillShowing()) return;
        setOutcome((prev) => (prev ? {
          ...prev,
          response: out.response,
          ...(out.sessionCode ? { sessionCode: out.sessionCode, sessionName: out.sessionName } : {}),
        } : prev));
        setMarkIndex(null);
      } catch (e) {
        if (!stillShowing()) return;
        // A fair-use limit shows the calm limit panel inside the dialog; anything else reads its own sentence.
        if (await fairUse.handleRefusal(e)) return;
        setMarkError(markErrorMessage(e));
      } finally {
        if (stillShowing()) setMarkBusy(false);
      }
    },
    [markIndex, response, canMark, markBusy, user, ws, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal],
  );

  // MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — "Upload the missing / clearer page": on a fresh grade AND a restored one (the
  // worksheet itself is here, so only the ONE new page is needed). ONLY the listed questions are graded; the marks given stay.
  const [missingOpen, setMissingOpen] = useState(false);
  const [missingBusy, setMissingBusy] = useState(false);
  const [missingError, setMissingError] = useState<string | null>(null);
  const missingSum = response && response.ok ? paperMissingSummary(response) : null;
  useEffect(() => {
    setMissingOpen(false);
    setMissingBusy(false);
    setMissingError(null);
  }, [ws.worksheetId]);
  const openMissing = useCallback(() => {
    setMissingError(null);
    fairUse.clearLimit();
    setScorecardOpen(false);
    setMissingOpen(true);
  }, [fairUse.clearLimit]);
  const submitMissing = useCallback(
    async (image: { imageBase64: string; imageMimeType: string }) => {
      if (!response || !missingSum || missingBusy) return;
      const token = ++markSeq.current;
      const stillShowing = () => markSeq.current === token;
      setMissingBusy(true);
      setMissingError(null);
      fairUse.clearLimit();
      try {
        const out = await gradeWorksheetMissingPage({ user, worksheet: ws, response, indexes: missingSum.indexes, image });
        if (out.kind === "unread") {
          if (stillShowing()) setMissingError(out.earlierPage ? MISSING_PAGE_EARLIER_COPY : MISSING_PAGE_STILL_COPY);
          return;
        }
        fairUse.noteGraded();
        if (!stillShowing()) return;
        setOutcome((prev) => (prev ? {
          ...prev,
          response: out.response,
          ...(out.sessionCode ? { sessionCode: out.sessionCode, sessionName: out.sessionName } : {}),
        } : prev));
        // #2010 review N1: the earlier page was finished first — the dialog stays, saying so, for this page to be sent again.
        if (out.earlierPage && paperMissingSummary(out.response.results)) setMissingError(MISSING_PAGE_EARLIER_COPY);
        else {
          setMissingOpen(false);
          setScorecardOpen(true);
        }
      } catch (e) {
        if (!stillShowing()) return;
        if (await fairUse.handleRefusal(e)) return;
        setMissingError(markErrorMessage(e));
      } finally {
        if (stillShowing()) setMissingBusy(false);
      }
    },
    [response, missingSum, missingBusy, user, ws, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal],
  );

  // REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer", after the scorecard's confirm: on a
  // fresh grade AND on a restored one (My results, weeks later included). Signed-in only (the server must record it first).
  const [revealBusy, setRevealBusy] = useState(false);
  const [revealError, setRevealError] = useState<string | null>(null);
  const canReveal = !!response && response.ok && !!user?.uid && !user?.isLocalSession;
  useEffect(() => {
    setRevealError(null);
  }, [ws.worksheetId]);
  const revealQuestion = useCallback(
    async (index: number) => {
      if (!response || !canReveal || revealBusy) return;
      setRevealBusy(true);
      setRevealError(null);
      try {
        const out = await revealWorksheetQuestion({ user, worksheet: ws, response, index });
        if (out.kind === "failed") {
          setRevealError(out.message);
          return;
        }
        setOutcome((prev) => (prev ? {
          ...prev,
          response: out.response,
          ...(out.sessionCode ? { sessionCode: out.sessionCode, sessionName: out.sessionName } : {}),
        } : prev));
      } finally {
        setRevealBusy(false);
      }
    },
    [response, canReveal, revealBusy, user, ws],
  );

  // REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — a worksheet downloaded and never uploaded ("⏳ Awaiting sheet"): before any
  // grade, each question (or all of them) can be given up. The reveals live in the record's per-question payload (restored here
  // on any device) until the rest is uploaded or revealed; once nothing is left waiting the worksheet is final (a grade).
  const [pendingReveal, setPendingReveal] = useState<WorksheetGradeResponse | null>(null);
  const [pendingRevealOpen, setPendingRevealOpen] = useState(false);
  const awaitingRecord = useMemo(
    () => (user?.uid && !user.isLocalSession
      ? getSurfaceHistory("worksheet", user.uid).find((r) => r.worksheetId === ws.worksheetId && (r.status === "pending-upload" || r.status === "partial")) ?? null
      : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.uid, user?.isLocalSession, ws.worksheetId, pendingReveal],
  );
  useEffect(() => {
    setPendingReveal(null);
    setPendingRevealOpen(false);
    if (!awaitingRecord || awaitingRecord.status !== "partial" || !user?.uid) return;
    let live = true;
    void getSessionPerQuestion(user.uid, awaitingRecord.perQuestionRef)
      .then((payload) => {
        const r = payload?.response;
        if (live && r && r.results.some((x) => isRevealedRow(x)) && r.results.some((x) => isAwaitingUploadRow(x))) setPendingReveal(r);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws.worksheetId, awaitingRecord?.id]);
  const pendingBase = useMemo(
    () => pendingReveal ?? awaitingUploadResponse(ws.worksheetId, ws.questions, ws.totalMarks),
    [pendingReveal, ws],
  );
  const canRevealPending = !response && !!awaitingRecord && !!user?.uid && !user?.isLocalSession;
  const revealPending = useCallback(
    async (indexes: number | number[]) => {
      if (!canRevealPending || revealBusy) return;
      setRevealBusy(true);
      setRevealError(null);
      try {
        const out = await revealWorksheetQuestion({ user, worksheet: ws, response: pendingBase, index: indexes });
        if (out.kind === "failed") {
          setRevealError(out.message);
          return;
        }
        if (out.response.results.some((r) => isAwaitingUploadRow(r))) {
          setPendingReveal(out.response);
        } else {
          // Nothing left waiting: the worksheet is final — shown as its grade (saved to the device cache by the service).
          setPendingReveal(null);
          setOutcome({ response: out.response, miOutcomes: [], ...(out.sessionCode ? { sessionCode: out.sessionCode, sessionName: out.sessionName } : {}) });
          setFromCache(true);
          setScorecardOpen(true);
        }
      } finally {
        setRevealBusy(false);
      }
    },
    [canRevealPending, revealBusy, user, ws, pendingBase],
  );

  const miBanner = useMemo(() => miBannerFrom(outcome), [outcome]);

  // Worksheet nomenclature (name + code) for this worksheet (§A7). PR-1 makes the
  // code DURABLE + cross-device: prefer the code minted for the completed grade
  // (outcome.sessionCode), then the frozen value on the worksheet, else the
  // device-local compute — so the scorecard, graded PDF, and header all agree with
  // the persisted session-record id.
  const nomen = useMemo(() => {
    const local = worksheetNomenclature(ws, listStoredWorksheetsLite());
    return {
      ...local,
      code: outcome?.sessionCode ?? ws.code ?? local.code,
      name: outcome?.sessionName ?? ws.name ?? local.name,
    };
  }, [ws, outcome?.sessionCode, outcome?.sessionName]);

  // Group the per-question results into collapsible sections (tap-to-reveal §A4).
  // LIMITS-1 PR-2 — the SAME server lock as the scorecard (same kind + key) on this panel's own
  // per-question results and graded-sheet download, so closing the scorecard reveals nothing it
  // withheld. The score stays visible. "open" when the flag is off.
  const detailLock = useDetailLock(
    response?.ok ? { kind: "worksheet", resultKey: nomen.code } : undefined,
    Boolean(response?.ok && response.results.some(isGradedQuestion)),
  );
  const detailOpen = detailLock === "open";
  const sections = useMemo(() => {
    if (!response) return [] as Array<{ sec: string; label: string; rows: WorksheetQuestionGrade[] }>;
    const secOf = new Map(ws.questions.map((q) => [q.qNumber, String(q.section || "").toUpperCase()]));
    const groups = new Map<string, WorksheetQuestionGrade[]>();
    for (const r of response.results) {
      const sec = secOf.get(r.qNumber) || "";
      const key = SECTION_ORDER.includes(sec) ? sec : "?";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(r);
    }
    const ordered = [...SECTION_ORDER.filter((s) => groups.has(s)), ...(groups.has("?") ? ["?"] : [])];
    return ordered.map((sec) => ({
      sec,
      label: sec === "?" ? "Other questions" : SECTION_LABEL[sec] || `Section ${sec}`,
      rows: groups.get(sec)!,
    }));
  }, [response, ws.questions]);

  // First section open by default so the student sees something; rest tap-to-reveal.
  useEffect(() => {
    if (sections.length > 0) setOpenSecs({ [sections[0].sec]: true });
  }, [sections]);

  const handleDownload = useCallback(async () => {
    if (!response) return;
    await runGradedPdf((onProgress) =>
      exportGradedWorksheetPdf({
        ws,
        response,
        name: nomen.name,
        code: nomen.code,
        coaching: buildCoaching(response),
        kindLabel: GRADED_SHEET_KIND.worksheet,
        gradedAt: fromCache ? null : freshGradedAtRef.current,
        onProgress,
      }),
    );
  }, [response, runGradedPdf, ws, nomen, fromCache]);

  const handlePractise = useCallback(() => {
    const subjectLower = /sci/i.test(ws.subject) ? "science" : "maths";
    const distinct = Array.from(new Set(ws.questions.map((q) => q.topicKey).filter(Boolean)));
    if (distinct.length === 1) {
      navigate(`/practice/10/${subjectLower}?topic=${encodeURIComponent(distinct[0])}`);
    } else {
      navigate(`/practice-hub`);
    }
  }, [navigate, ws]);

  // UPLOAD-2 — the shared upload step replaces this panel's inline size wall: a photo
  // is cropped (optional), turned upright and compressed BEFORE the one guard
  // (`checkUploadFile`) runs, and several photos — one per page — are assembled on the
  // device into the ONE PDF this panel has always asked for.
  const coarsePointer = useCoarsePointer();
  const tray = usePageTray({
    check: (file) => checkUploadFile(file, "answers"),
    onPayload: (p) => {
      if (!p) {
        setFileName(null);
        setImageBase64(null);
        return;
      }
      setError(null);
      setOutcome(null);
      setFromCache(false);
      setFileName(p.name);
      setImageMimeType(p.imageMimeType);
      setImageBase64(p.imageBase64);
    },
    onError: setError,
  });

  const handleFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];
      e.target.value = "";
      tray.addFiles(files, { replace: true });
    },
    [tray.addFiles],
  );

  const runGrade = useCallback(async (mode: { resume?: boolean; continueFrom?: GradingJobInterruptedError } = {}) => {
    // J2: a resume after a reload polls the stored job — it needs no file (it never re-sends).
    if ((!imageBase64 && !mode.resume) || grading) return;
    setGrading(true);
    setStage(null);
    setError(null);
    fairUse.clearLimit();
    if (!mode.continueFrom) jobUi.reset();
    try {
      const result = await gradeWorksheetAndRecord(
        user,
        ws,
        { imageBase64: imageBase64 ?? "", imageMimeType },
        {
          onStage: setStage,
          job: {
            store: jobStore,
            paperKey: ws.worksheetId,
            onProgress: jobUi.onProgress,
            ...(mode.resume ? { resumeOnly: true } : {}),
            ...(mode.continueFrom ? { continueFrom: mode.continueFrom } : {}),
          },
        },
      );
      jobUi.reset();
      if (!result.response.ok) {
        // The grader REFUSES rather than guessing a mark — correct, and never to be
        // softened. But "couldn't grade it" leaves a student with nothing to act on, so
        // say what to actually check.
        //
        // WHY ONE MESSAGE AND NOT TWO: we cannot honestly distinguish "unreadable"
        // (blurry/corrupt) from "wrong file" here. A whole-file refusal returns a bare
        // `{ ok: false }` with no reason (checkSolution.cjs) — the per-question
        // `couldNotRead`/`note` signal only exists once a file HAS been read. Inventing
        // a specific cause from no signal would be a guess dressed as a diagnosis, so
        // this names both possibilities and lets the student tell them apart.
        setError(
          result.response.error ||
            "We couldn’t read that file — check it’s a clear photo or PDF of your answer sheet for this worksheet, then try again. We never guess a mark.",
        );
      } else {
        freshGradedAtRef.current = Date.now();
        setOutcome(result);
        setFromCache(false);
        setScorecardOpen(true); // auto scorecard popup on grade-complete (§A2)
        fairUse.noteGraded();
      }
    } catch (err) {
      // J2 §6: an interrupted background grade keeps its marked rows and offers the rest back.
      if (jobUi.captureInterrupted(err)) {
        setStage(null);
        // GRADE-INTERRUPT-1: ...and the worksheet STILL gets its scorecard, graded-sheet download and re-upload offer for the
        // questions that were marked (the server saved the same paper as a "partial" record; this is its own reduction).
        const sub = interruptedSubjectiveResponse(ws.worksheetId, err);
        if (sub) {
          const interruptedResponse = worksheetFinalResponse(ws, sub);
          saveWorksheetGrade(ws.worksheetId, interruptedResponse);
          freshGradedAtRef.current = Date.now();
          setOutcome({ response: interruptedResponse, miOutcomes: [] });
          setFromCache(false);
          setScorecardOpen(true);
        }
        return;
      }
      // FAIR-USE-UI-1 (UI1): a fair-use refusal shows the calm panel instead of the error.
      // PAPER-WALLS-1: a Basic 402 is the upgrade sheet, never red text.
      if (isPremiumRequiredRefusal(err)) {
        setStage(null);
        setPaperWall(true);
        return;
      }
      if (await fairUse.handleRefusal(err)) return;
      if (isTrialLimitRefusal(err)) {
        setStage(null);
        setPaperWall(true);
        return;
      }
      // LOW-END-1 R2: never the raw message ("Failed to fetch") — a plain sentence.
      setStage(null);
      setError(gradingErrorMessage(err, "We couldn’t grade your worksheet just now. Your file is still here — please try again."));
    } finally {
      setGrading(false);
    }
  }, [imageBase64, imageMimeType, grading, user, ws, jobStore, jobUi.reset, jobUi.onProgress, jobUi.captureInterrupted, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal]);

  const handleGrade = useCallback(() => {
    void runGrade();
  }, [runGrade]);

  // J2 — resume after a reload: a background grade of THIS worksheet is still stored, so poll
  // it (never re-submit). Once per mount.
  const resumedRef = useRef(false);
  useEffect(() => {
    if (resumedRef.current) return;
    resumedRef.current = true;
    if (resumableJob(jobStore, ws.worksheetId)) void runGrade({ resume: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = useCallback(() => {
    tray.clear();
    setFileName(null);
    setImageBase64(null);
    setOutcome(null);
    setFromCache(false);
    setStage(null);
    setError(null);
    setScorecardOpen(false);
    clearDownloadError();
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [tray.clear, clearDownloadError]);

  const hasFile = !!imageBase64;

  return (
    <div className="lt-wg">
      <style>{WG_CSS}</style>
      <UsageWarning scope="worksheet-grade" snapshot={fairUse.snapshot} />

      <h2 className="lt-wg__h">Check your answers</h2>
      <p className="lt-wg__lead">
        Solved it on paper? Upload <strong>one PDF</strong> of all your answers (labelled Q1, Q2 …) and
        get every question graded against this worksheet’s marking scheme — your mistakes feed your
        Mistake Intelligence.
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,application/pdf"
        multiple
        onChange={handleFile}
        className="lt-wg__file"
      />

      {/* REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — never going to upload some answers? See them (asks first). */}
      {canRevealPending && !isRevealAnswerDisabled() && (revealableRows(pendingBase).length > 0 || pendingBase.results.some((r) => isRevealedRow(r))) && (
        <div className="lt-wg__reveal" data-testid="wg-reveal-entry">
          {!pendingRevealOpen ? (
            <button type="button" className="lt-wg__drop" data-testid="wg-reveal-open" onClick={() => setPendingRevealOpen(true)}>
              <span className="lt-wg__dropt">Didn&rsquo;t answer some questions? See the answers</span>
              <span className="lt-wg__dropd">They then count as Not attempted · 0 — and can&rsquo;t be uploaded afterwards.</span>
            </button>
          ) : (
            (() => {
              const v = withRevealAnswer({ surface: "worksheet" } as unknown as ScorecardVariant, pendingBase, {
                onReveal: (i: number) => void revealPending(i),
                onRevealAll: (ix: number[]) => void revealPending(ix),
                busy: revealBusy,
                error: revealError,
              });
              return v.revealAnswer ? <StandaloneRevealAnswerBlock block={v.revealAnswer} /> : null;
            })()
          )}
        </div>
      )}

      {/* ── Upload + grade controls (hidden once results show) ── */}
      {!response && (
        <>
          {!hasFile && tray.pages.length === 0 ? (
            coarsePointer ? (
              // A phone: camera and gallery are two choices — the input above carries
              // `multiple`, which on Android takes the camera away (UPLOAD-2-FIX-1).
              <PhotoSourceButtons
                onCameraChange={handleFile}
                onGallery={() => fileInputRef.current?.click()}
                hint={`${UPLOAD_LIMIT_SENTENCE} · label each answer Q1, Q2 …`}
                testIdPrefix="wg-photo"
                acceptsFiles
              />
            ) : (
              <button type="button" className="lt-wg__drop" onClick={() => fileInputRef.current?.click()}>
                <span className="lt-wg__dropt">Upload your answers — one PDF, or a photo of each page</span>
                <span className="lt-wg__dropd">{UPLOAD_LIMIT_SENTENCE} · label each answer Q1, Q2 …</span>
              </button>
            )
          ) : (
            <div className="lt-wg__filerow">
              <span className="lt-wg__filenm">{fileName ?? "Preparing your pages…"}</span>
              <button type="button" className="lt-wg__filex" onClick={handleReset} aria-label="Remove file">✕</button>
            </div>
          )}

          {/* "Solved it on paper?" (the lead above) is exactly the moment this
              helps: send the photo from your phone instead of emailing it to
              yourself. Desktop-only + signed-in-only; renders nothing otherwise,
              so the upload path above behaves exactly as before when QR is unused.
              It fills the SAME state the file input fills — handleGrade is untouched. */}
          {/* The crop step + page tray (UPLOAD-2): one photo per page, sent as ONE PDF. */}
          <PageTray tray={tray} disabled={grading} />

          {!hasFile && tray.pages.length === 0 && (
            <QrAnswerHandoff
              // "document": the lead above asks for ONE PDF of all answers, so the phone
              // must lead with the PDF too — a single photo would send one page of it.
              mode="document"
              disabled={grading}
              onImageReceived={({ imageBase64: b64, imageMimeType: mime }) => {
                setError(null);
                setFileName(mime === "application/pdf" ? "PDF from your phone" : "Photo from your phone");
                setImageMimeType(mime);
                setImageBase64(b64);
              }}
            />
          )}

          {hasFile && (
            <button type="button" className="lt-wg__grade" onClick={handleGrade} disabled={grading}>
              {grading ? (stage ? gradingStageLabel(stage) : "Grading your worksheet… ~30–60s") : "Grade my answers →"}
            </button>
          )}
          {grading && (
            <p className="lt-wg__progress">
              {/* GRADING-SO-FAR-1: "keep this page open" is dropped only where the rows say the page may be closed (the result is
                  saved to the account); everywhere else it stays true and stays. */}
              {jobUi.progress && !jobUi.interrupted && wsSavesToAccount
                ? "Reading each answer and marking it against the scheme."
                : "Reading each answer and marking it against the scheme. Please keep this page open."}
            </p>
          )}
          <GradingJobRows
            progress={jobUi.progress}
            interrupted={jobUi.interrupted}
            expectation="short"
            savedToAccount={wsSavesToAccount}
            onGradeRemaining={
              jobUi.interrupted && imageBase64 ? () => void runGrade({ continueFrom: jobUi.interrupted! }) : undefined
            }
            busy={grading}
          />
          {error && <div className="lt-wg__err" role="alert">{error}</div>}
          {fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} offers={paperOffers} /> : null}
          {paperWall && <UpgradeSheet featureLabel="Grading your worksheet" offers={paperOffers} onClose={() => setPaperWall(false)} />}
          <p className="lt-wg__tip">
            Tip: a clear, upright scan of each page grades best. If a page is blurry we’ll tell you which question to re-upload — we never guess a mark.
          </p>
        </>
      )}

      {/* ── Auto scorecard popup (on grade-complete) — the Universal <ResultsScorecard>,
             worksheet variant (behaviour-identical to the shipped WorksheetScorecard) ── */}
      {response && response.ok && scorecardOpen && (
        <ResultsScorecard
          askFirstFeedback // FIRST-FEEDBACK-1 — live, just-graded scorecard only
          limitKey={{ kind: "worksheet", resultKey: nomen.code }} // LIMITS-1 PR-2 — Worksheet surface
          pdfProgress={gradedPdf.progress} // PDF-FEEDBACK-1
          pdfError={gradedPdf.error}
          variant={withMissingPage(withRevealAnswer(withMarkOnPhoto(withPaperTutorAsks(
            withGuideTarget(
              worksheetScorecardVariant({
                name: nomen.name,
                code: nomen.code,
                response,
                questions: ws.questions, // SCORECARD-SECTION-TYPE-1 - fills section / type for a grade stamped before this lane
                downloading,
                onRead: () => setScorecardOpen(false),
                onDownload: () => {
                  setScorecardOpen(false);
                  void handleDownload();
                },
              }),
              // GUIDE-SCORE-1 — a one-chapter worksheet: Byte points at that chapter's weak-pattern
              // practice; a mixed worksheet falls back to the Quick Practice hub.
              singleChapterPracticeTarget(ws.subject, ws.questions.map((q) => q.topicKey)),
            ),
            response,
            tutorAskFor?.(nomen.code, response),
          ), response, canMark ? openMark : null, markBusy), response, {
            onReveal: canReveal ? (i: number) => void revealQuestion(i) : null,
            busy: revealBusy,
            error: revealError,
          }), response, { onUpload: openMissing, busy: missingBusy })}
          onClose={() => setScorecardOpen(false)}
        />
      )}

      {/* MISSING-PAGE-1 — upload just the missing / clearer page; only the listed questions are graded and merged in. */}
      {missingOpen && missingSum && (
        <Suspense fallback={null}>
          <MissingPageDialog
            lines={[missingSum.notFound.length ? notFoundBoxLine(missingSum.notFound) : "", missingSum.unreadable.length ? unreadableBoxLine(missingSum.unreadable) : "", missingSum.interrupted.length ? interruptedBoxLine(missingSum.interrupted) : ""].filter(Boolean)}
            busy={missingBusy}
            error={missingError}
            notice={fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} offers={paperOffers} /> : null}
            // GRADE-INTERRUPT-1: every listed row takes SEVERAL pages (a missed answer often spans pages), up to this surface's own tray cap (8), sent as one request.
            multiPageMax={MAX_UPLOAD_PAGES}
            hasInterrupted={missingSum.interrupted.length > 0}
            onSubmit={(image) => void submitMissing(image)}
            onClose={() => {
              if (!missingBusy) {
                setMissingOpen(false);
                setMissingError(null);
              }
            }}
          />
        </Suspense>
      )}

      {/* MARK-ON-PHOTO-2 — point to one answer on the photo; only that question is graded and slotted back into this worksheet. */}
      {markIndex !== null && response && response.results[markIndex] && (
        <Suspense fallback={null}>
          <MarkOnPhotoDialog
            onTop
            label={`Q${response.results[markIndex].qNumber}`}
            pages={tray.pages.map((p) => ({ id: p.id, prepared: p.prepared, thumbUrl: p.thumbUrl }))}
            busy={markBusy}
            error={markError}
            notice={fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} offers={paperOffers} /> : null}
            onSubmit={(image) => void submitMark(image)}
            onClose={() => {
              if (!markBusy) {
                setMarkIndex(null);
                setMarkError(null);
              }
            }}
          />
        </Suspense>
      )}

      {/* ── The graded sheet (behind the popup; revealed on dismiss) ── */}
      {response && response.ok && (
        <div className="lt-wg__results">
          {/* LOW-END-1 R2: the last stage — the grade came back. */}
          {!fromCache && stage?.kind === "done" && (
            <p className="lt-wg__done" role="status">✓ {gradingStageLabel(stage)}</p>
          )}
          {fromCache && (
            <div className="lt-wg__cache">
              Showing your last graded result for this worksheet.
              <button type="button" className="lt-wg__regrade" onClick={handleReset}>Grade again</button>
            </div>
          )}

          {/* Nomenclature header */}
          <div className="lt-wg__sheethead">
            <div className="lt-wg__sheetname">{nomen.name}</div>
            <div className="lt-wg__sheetcode">{nomen.code}</div>
          </div>

          {/* Honest totals — graded subtotal kept SEPARATE from the worksheet total */}
          <div className="lt-wg__totals">
            <div className="lt-wg__totmain">
              <span className="lt-wg__totscore">{response.gradedMarksAwarded}/{response.gradedMarksTotal}</span>
              <span className="lt-wg__totlbl">
                across {response.gradedCount} of {response.totalQuestions} question{response.totalQuestions === 1 ? "" : "s"} graded
              </span>
              <button type="button" className="lt-wg__viewsc" onClick={() => setScorecardOpen(true)}>
                View scorecard
              </button>
            </div>
            {response.pendingCount > 0 && (
              <div className="lt-wg__totpending">
                {/* PR-2 — an answer that does not match its question was read: it is not "unreadable". */}
                {(() => {
                  // notGraded (owner-approved 2026-10-05) — never called an unreadable page.
                  const { unread, mismatch, notGraded, notFound } = pendingBreakdown(response.results, response.pendingCount);
                  return (
                    <>
                      {/* MISSING-PAGE-1: the box's own lines and its one button replace the two re-upload sentences. */}
                      {missingSum && (
                        <span className="lt-wg__missing" data-testid="wg-missing-page">
                          {missingSum.notFound.length > 0 && <b>{notFoundBoxLine(missingSum.notFound, missingSum.notFoundCounted)} </b>}
                          {missingSum.notFound.length > 0 && missingSum.notFoundCounted && <>{NOT_FOUND_NOTHING_OWED} </>}
                          {missingSum.notFound.length > 0 && (
                            <>
                              {MISSED_PAGE_LEAD}{" "}
                              <button type="button" className="lt-wg__viewsc" data-testid="wg-missing-page-btn" disabled={missingBusy} onClick={openMissing}>
                                {MISSING_PAGE_ACTION}
                              </button>{" "}
                              {MISSED_PAGE_TAIL}{" "}
                            </>
                          )}
                          {missingSum.unreadable.length > 0 && (
                            <>
                              <b>{unreadableBoxLine(missingSum.unreadable)}</b> —{" "}
                              <button type="button" className="lt-wg__viewsc" data-testid={missingSum.notFound.length > 0 ? "wg-missing-page-clearer-btn" : "wg-missing-page-btn"} disabled={missingBusy} onClick={openMissing}>
                                {CLEARER_PHOTO_ACTION}
                              </button>{" "}
                            </>
                          )}
                          {/* GRADE-INTERRUPT-1: questions an interrupted check never reached — free to mark by uploading those pages. */}
                          {missingSum.interrupted.length > 0 && (
                            <>
                              <b data-testid="wg-missing-page-interrupted">{interruptedBoxLine(missingSum.interrupted)}</b>{" "}
                              <button type="button" className="lt-wg__viewsc" data-testid="wg-missing-page-interrupted-btn" disabled={missingBusy} onClick={openMissing}>
                                {INTERRUPTED_UPLOAD_ACTION}
                              </button>{" "}
                              {/* The upload is still in this page's memory: re-mark the rest without choosing a file again. */}
                              {jobUi.interrupted && imageBase64 && (
                                <button type="button" className="lt-wg__viewsc" data-testid="wg-grade-remaining-btn" disabled={grading} onClick={() => void runGrade({ continueFrom: jobUi.interrupted! })}>
                                  {gradeRemainingLabel(missingSum.interrupted.length)}
                                </button>
                              )}
                            </>
                          )}
                        </span>
                      )}
                      {/* GRADE-RESULT-COPY-1 — no answer found on the uploaded pages is not an unreadable page. */}
                      {notFound > 0 && !missingSum && (
                        <>
                          {notFound} question{notFound === 1 ? "" : "s"} not answered on your pages — if you did answer{" "}
                          {notFound === 1 ? "it" : "them"}, upload that page.{" "}
                        </>
                      )}
                      {unread > 0 && !missingSum && (
                        <>
                          {unread} question{unread === 1 ? "" : "s"} couldn’t be read — re-upload those pages to complete your score.{" "}
                        </>
                      )}
                      {mismatch > 0 && (
                        <>
                          {/* N7 — the owner's sentence, verbatim (never paraphrased). */}
                          {mismatchSummaryLine(mismatch)}{" "}
                        </>
                      )}
                      {notGraded > 0 && <>{notGradedSummaryLine(notGraded)} </>}
                      The worksheet is worth {response.worksheetTotalMarks} marks in total.
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          {/* MI evidence line */}
          {!fromCache && miBanner !== "none" && (
            <div className={`lt-wg__mi lt-wg__mi--${miBanner}`}>
              {miBanner === "saved"
                ? "✓ Saved to your Mistake Intelligence — these feed your Progress and personalise your next worksheet."
                : miBanner === "no-mistakes"
                  ? "✓ Graded — no mistakes to save on the questions we could read. Well done."
                  : "○ Graded on this device — sign in to save these to your Mistake Intelligence."}
            </div>
          )}

          {/* Summary — suppressed when it is model meta-prose (§A6, display-only) */}
          {/* GRADE-MARKS-1 — never a model-written score that disagrees with the final marks. */}
          {!isLeakySummary(response.summary, response.gradedCount) && (
            <div className="lt-wg__summary"><MathText text={finalMarksSummary(response)} /></div>
          )}

          {/* Tap-to-reveal per-section question list (LIMITS-1 PR-2: held back while the breakdown is locked) */}
          {detailLock === "locked" && (
            <LockedDetailLazy scoreLine={`${response.gradedMarksAwarded} of ${response.gradedMarksTotal}`} />
          )}
          {detailOpen && (
          <div className="lt-wg__seclist">
            {sections.map(({ sec, label, rows }) => {
              const open = !!openSecs[sec];
              return (
                <div key={sec} className="lt-wg__sec">
                  <button
                    type="button"
                    className="lt-wg__sectoggle"
                    aria-expanded={open}
                    onClick={() => setOpenSecs((prev) => ({ ...prev, [sec]: !prev[sec] }))}
                  >
                    <span className="lt-wg__seccaret" aria-hidden="true">{open ? "▾" : "▸"}</span>
                    <span className="lt-wg__seclbl">{label}</span>
                    <span className="lt-wg__seccount">{rows.length} Q</span>
                  </button>
                  {open && (
                    <div className="lt-wg__qlist">
                      {rows.map((g) => {
                        const index = response.results.indexOf(g);
                        return (
                          <QuestionResult
                            key={g.qNumber}
                            ws={ws}
                            g={g}
                            markBusy={markBusy}
                            {...(canMark && index >= 0 ? { onMark: () => openMark(index) } : {})}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}

          {/* Action row — Download (primary) + Practise (ghost) */}
          <div className="lt-wg__actions">
            {detailOpen && (
            <button type="button" className="lt-wg__act lt-wg__act--primary" onClick={handleDownload} disabled={downloading}>
              {downloading ? (gradedPdf.progress ?? "Preparing PDF…") : "↓ Download graded sheet (PDF)"}
            </button>
            )}
            <button type="button" className="lt-wg__act lt-wg__act--ghost" onClick={handlePractise}>
              Practise this topic
            </button>
          </div>
          {/* PDF-FEEDBACK-2: ONE failure line at a time - the scorecard shows its own while it is open, this one otherwise. */}
          {downloadError && !scorecardOpen && <div className="lt-wg__err" role="alert" data-testid="wg-pdf-error">{downloadError}</div>}

          <button type="button" className="lt-wg__again" onClick={handleReset}>
            Upload a different scan
          </button>
        </div>
      )}

      {!isSignedIn && !response && (
        <p className="lt-wg__signin">You can grade signed-out, but sign in to save your mistakes and personalise future worksheets.</p>
      )}
    </div>
  );
}

const WG_CSS = `
.lt-wg {
  --wg-green: hsl(152, 55%, 45%);
  --wg-green-soft: hsl(152, 55%, 96%);
  --wg-green-b: hsl(152, 45%, 80%);
  --wg-green-fg: hsl(152, 55%, 28%);
  --wg-navy: hsl(220, 25%, 12%);
  --wg-fg: hsl(220, 25%, 12%);
  --wg-muted: hsl(220, 15%, 42%);
  --wg-line: hsl(220, 18%, 90%);
  --wg-surface-2: hsl(210, 33%, 97%);
  --wg-amber-bg: hsl(38, 92%, 95%);
  --wg-amber-b: hsl(38, 60%, 82%);
  --wg-amber-fg: hsl(33, 70%, 32%);
  --wg-fb: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --wg-fd: "Fraunces", Georgia, serif;
  font-family: var(--wg-fb);
  color: var(--wg-fg);
}
.lt-wg__h { font-family: var(--wg-fd); font-weight: 600; font-size: 17px; margin: 0 0 6px; }
.lt-wg__lead { font-size: 13px; color: var(--wg-muted); margin: 0 0 14px; line-height: 1.55; }
.lt-wg__lead strong { color: var(--wg-fg); }

.lt-wg__file { display: none; }

.lt-wg__drop {
  width: 100%; border: 2px dashed var(--wg-green-b); background: var(--wg-green-soft);
  border-radius: 12px; padding: 20px 16px; cursor: pointer; display: flex; flex-direction: column;
  align-items: center; gap: 6px; font-family: var(--wg-fb); text-align: center;
}
.lt-wg__dropt { font-size: 14px; font-weight: 700; color: var(--wg-green-fg); }
.lt-wg__dropd { font-size: 11.5px; color: var(--wg-muted); line-height: 1.4; }

.lt-wg__filerow {
  display: flex; align-items: center; gap: 10px; border: 1px solid var(--wg-line);
  border-radius: 10px; padding: 11px 14px; background: var(--wg-surface-2);
}
.lt-wg__filenm { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lt-wg__filex { flex-shrink: 0; width: 24px; height: 24px; border-radius: 50%; border: none;
  background: rgba(0,0,0,0.12); color: var(--wg-muted); cursor: pointer; font-size: 12px; }

.lt-wg__grade {
  width: 100%; margin-top: 12px; border: none; background: var(--wg-green); color: #fff;
  border-radius: 10px; padding: 13px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: var(--wg-fd);
}
.lt-wg__grade:disabled { background: hsl(152, 25%, 72%); cursor: not-allowed; }
.lt-wg__progress { font-size: 12px; color: var(--wg-muted); margin: 8px 0 0; line-height: 1.5; }
.lt-wg__done { font-size: 12px; font-weight: 700; color: hsl(152, 55%, 32%); margin: 0 0 8px; }
.lt-wg__tip { font-size: 11.5px; color: hsl(220, 12%, 58%); margin: 10px 0 0; line-height: 1.5; }
.lt-wg__signin { font-size: 11.5px; color: hsl(220, 12%, 58%); margin: 10px 0 0; line-height: 1.5; }

/* MARK-ON-PHOTO-2 — the row's "Mark it on your photo" action (the Answer Checker's button, in this sheet's grammar). */
.lt-wg__mop {
  margin-top: 8px; background: none; border: 1px solid var(--wg-green); color: var(--wg-green-fg);
  border-radius: 8px; padding: 6px 12px; font-size: 12.5px; font-weight: 600; cursor: pointer;
}
.lt-wg__mop:disabled { opacity: 0.6; cursor: default; }

.lt-wg__err {
  margin-top: 10px; font-size: 12.5px; border-radius: 9px; padding: 9px 12px;
  background: hsl(0, 75%, 97%); border: 1px solid hsl(0, 70%, 88%); color: hsl(0, 65%, 38%);
}

/* ── Results ── */
.lt-wg__results { margin-top: 4px; }
.lt-wg__cache {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  font-size: 12px; color: var(--wg-muted); background: var(--wg-surface-2);
  border: 1px solid var(--wg-line); border-radius: 9px; padding: 8px 12px; margin-bottom: 12px;
}
.lt-wg__regrade { border: 1px solid var(--wg-green); background: var(--wg-green-soft); color: var(--wg-green-fg);
  border-radius: 999px; padding: 4px 12px; font-size: 11.5px; font-weight: 700; cursor: pointer; }

.lt-wg__totals { background: var(--wg-navy); border-radius: 12px; padding: 16px 18px; margin-bottom: 12px; }
.lt-wg__totmain { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
.lt-wg__totscore { font-family: var(--wg-fd); font-size: 26px; font-weight: 600; color: #fff; }
.lt-wg__totlbl { font-size: 12.5px; color: hsl(220, 18%, 82%); }
.lt-wg__totpending {
  margin-top: 10px; font-size: 12px; line-height: 1.5; color: hsl(38, 80%, 78%);
  border-top: 1px solid hsl(220, 20%, 24%); padding-top: 10px;
}

.lt-wg__mi { font-size: 12.5px; font-weight: 600; border-radius: 9px; padding: 9px 12px; margin-bottom: 12px; line-height: 1.45; }
.lt-wg__mi--saved { background: var(--wg-green-soft); border: 1px solid var(--wg-green-b); color: var(--wg-green-fg); }
.lt-wg__mi--no-mistakes { background: var(--wg-green-soft); border: 1px solid var(--wg-green-b); color: var(--wg-green-fg); }
.lt-wg__mi--local-only { background: hsl(215, 75%, 96%); border: 1px solid hsl(215, 65%, 86%); color: hsl(215, 65%, 34%); }

.lt-wg__summary {
  font-size: 13px; color: var(--wg-fg); line-height: 1.6; background: var(--wg-surface-2);
  border: 1px solid var(--wg-line); border-radius: 10px; padding: 12px 14px; margin-bottom: 14px;
}

.lt-wg__qlist { display: flex; flex-direction: column; gap: 10px; }
.lt-wg__q { border: 1px solid var(--wg-line); border-radius: 11px; padding: 12px 14px; background: #fff; }
.lt-wg__q--pending { border-color: var(--wg-amber-b); background: var(--wg-amber-bg); }
.lt-wg__qhead { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.lt-wg__qn { font-weight: 800; font-size: 13px; color: var(--wg-navy); }
.lt-wg__qtopic { font-size: 11px; color: var(--wg-muted); }
.lt-wg__qpending { font-size: 12px; font-weight: 700; color: var(--wg-amber-fg); }
.lt-wg__qscore { margin-left: auto; font-size: 12.5px; font-weight: 800; padding: 2px 9px; border-radius: 999px; }
.lt-wg__qscore--good { color: var(--wg-green-fg); background: var(--wg-green-soft); }
.lt-wg__qscore--mid { color: hsl(38, 80%, 32%); background: hsl(38, 92%, 93%); }
.lt-wg__qscore--low { color: hsl(0, 65%, 42%); background: hsl(0, 75%, 96%); }
.lt-wg__qtext { font-size: 12px; color: var(--wg-muted); margin: 7px 0 0; line-height: 1.5; }
.lt-wg__qnote { font-size: 12px; color: var(--wg-amber-fg); margin: 7px 0 0; line-height: 1.5; }
.lt-wg__qexaminer { font-size: 12px; color: var(--wg-fg); margin-top: 9px; padding-top: 9px;
  border-top: 1px solid var(--wg-line); line-height: 1.55; }

.lt-wg__steps { list-style: none; margin: 9px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.lt-wg__step { border-radius: 8px; padding: 7px 10px; border: 1px solid var(--wg-line); }
.lt-wg__step--ok { border-color: var(--wg-green-b); background: var(--wg-green-soft); }
.lt-wg__step--part { border-color: hsl(38, 60%, 82%); background: hsl(38, 92%, 96%); }
.lt-wg__step--bad { border-color: hsl(0, 70%, 88%); background: hsl(0, 75%, 98%); }
.lt-wg__step--miss { border-color: var(--wg-line); background: var(--wg-surface-2); }
.lt-wg__stephead { display: flex; align-items: center; gap: 8px; }
.lt-wg__stepdesc { flex: 1; min-width: 0; font-size: 12px; font-weight: 600; }
.lt-wg__steptag { font-size: 9.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.03em;
  color: hsl(0, 65%, 45%); background: hsl(0, 75%, 96%); padding: 1px 6px; border-radius: 999px; }
.lt-wg__stepmk { font-size: 11.5px; font-weight: 800; color: var(--wg-fg); }
.lt-wg__stepnote { font-size: 11.5px; color: var(--wg-muted); margin-top: 3px; line-height: 1.45; }
.lt-wg__stepfix { font-size: 11.5px; color: var(--wg-green-fg); margin-top: 3px; line-height: 1.45; }

.lt-wg__again {
  width: 100%; margin-top: 14px; border: 1px solid var(--wg-line); background: #fff; color: var(--wg-fg);
  border-radius: 10px; padding: 11px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: var(--wg-fb);
}

/* ── PR-A: nomenclature header + scorecard re-open + tap-to-reveal + actions ── */
.lt-wg__sheethead { margin-bottom: 10px; }
.lt-wg__sheetname { font-family: var(--wg-fd); font-weight: 700; font-size: 16px; color: var(--wg-navy); }
.lt-wg__sheetcode { font-size: 11px; color: var(--wg-muted); letter-spacing: 0.04em; margin-top: 2px; }

.lt-wg__totmain { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
.lt-wg__viewsc {
  margin-left: auto; border: 1px solid hsl(220, 20%, 30%); background: transparent; color: #fff;
  border-radius: 999px; padding: 4px 12px; font-size: 11.5px; font-weight: 700; cursor: pointer; font-family: var(--wg-fb);
}

.lt-wg__seclist { display: flex; flex-direction: column; gap: 8px; }
.lt-wg__sec { border: 1px solid var(--wg-line); border-radius: 11px; overflow: hidden; }
.lt-wg__sectoggle {
  width: 100%; display: flex; align-items: center; gap: 10px; padding: 11px 14px; cursor: pointer;
  background: var(--wg-surface-2); border: none; font-family: var(--wg-fb); text-align: left;
}
.lt-wg__seccaret { color: var(--wg-muted); font-size: 11px; }
.lt-wg__seclbl { flex: 1; min-width: 0; font-size: 12.5px; font-weight: 700; color: var(--wg-fg);
  text-transform: uppercase; letter-spacing: 0.04em; }
.lt-wg__seccount { font-size: 11.5px; font-weight: 700; color: var(--wg-muted); }
.lt-wg__sec .lt-wg__qlist { padding: 10px 12px; }

.lt-wg__actions { display: flex; gap: 12px; margin-top: 16px; }
.lt-wg__act {
  flex: 1; border-radius: 11px; padding: 12px 14px; font-size: 13.5px; font-weight: 700; cursor: pointer;
  font-family: var(--wg-fb); text-align: center; border: none;
}
.lt-wg__act--primary { background: var(--wg-green); color: #fff; }
.lt-wg__act--primary:disabled { background: hsl(152, 25%, 72%); cursor: not-allowed; }
.lt-wg__act--ghost { background: #fff; color: var(--wg-fg); border: 1.5px solid var(--wg-line); }

@media (max-width: 1023px) {
  .lt-wg__actions { flex-direction: column; }
}
`;
