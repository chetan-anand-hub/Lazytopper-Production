import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isNotFoundNotAttempted } from "../../lib/notFoundNotAttempted";
import { missingPageSummary, SINGLE_REUPLOAD_ACTION, SINGLE_REUPLOAD_LINE } from "../../lib/missingPage";
import { flushSync } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ReturnTicketStrip, useReturnTicket } from "../../components/navigation/ReturnTicket";
import {
  checkSolutionImage,
  detectQuestion,
  gradeWorksheet,
  MARK_LIMIT_COPY,
  type CheckSolutionResponse,
  type CheckSolutionAnnotatedStep,
  type MistakeType,
  type DetectedQuestion,
  type WorksheetGradeResponse,
  type WorksheetQuestionGrade,
  isPremiumRequiredError,
  type PaidCallOptions,
} from "../../ai/aiClient";
import { recordMistake } from "../../services/mistakeIntelligence";
import { recordAttempt, type DetectionOverrideLog } from "../../services/practiceInsights";
import { useAuth } from "../../context/AuthContext";
import PackPromo from "../../components/packs/PackPromoLazy";
import LandingOffer from "../../components/packs/LandingOfferLazy";
import { RequirePremium } from "../../components/auth/RequireAuth";
import { EquationInput, EquationRender } from "../../components/equation";
import { checkUploadFile, UPLOAD_LIMIT_SENTENCE } from "../../services/uploadLimits";
import QrAnswerHandoff from "../../components/qr/QrAnswerHandoff";
import PageTray, { PhotoSourceButtons, useCoarsePointer, usePageTray } from "../../components/upload/PageTray";
import { gradingStageLabel, type GradingStage } from "../../ai/gradingTransport";
import { resumableJob, sessionJobStore, type GradingJobInterruptedError } from "../../ai/gradingJobs";
import { recordableInterruptedRows, recordedIndicesOf } from "../../ai/gradingJobRecords";
import GradingJobRows from "../../components/grading/GradingJobRows";
import { jobSavesToAccount } from "../../components/grading/gradingJobNotes";
import { PDF_EXPORT_FAILED_LINE, PDF_EXPORT_FAILED_LINE_DESKTOP, usePdfDownload } from "../../components/worksheet/pdfExportStatus";
import { usePdfPreload } from "../../components/worksheet/pdfPreload";
import { useSittingGuard } from "../../lib/sittingWarm"; // DEPLOY-MIDTEST-1
import { isGradingJobGone, useGradingJob } from "../../components/grading/useGradingJob";
import MobileShell from "../../components/mobile/MobileShell";
import MobileSignUpButton from "../../components/mobile/MobileSignUpButton";
import { useIsDesktop } from "../../hooks/useIsDesktop";
import { desktopTopicsBySubject } from "../../lib/desktop/topics";
import ParentReturnLink from "../../components/parents/ParentReturnLink";
import "./checkImproveParentReturn.css";
import GradeProgressPanel from "../../components/grading/GradeProgressPanel";
import { gradeProgressDisabled } from "../../components/grading/gradeProgressFlag";
import {
  buildConfirmedDetection,
  withSubjectCorrected,
  ciQuestionIds,
  clampDetectedMarks,
  isMixedPaper,
  perQuestionFiling,
  resolveCiQuestionText,
  resolvePerQuestionGradeTopics,
  questionSetSignature,
  SHOW_DETECTION_META,
  detectedTextForResult,
  detectedItemForResult,
  type ConfirmedDetection,
  type PerQuestionTopic,
} from "../../utils/checkImproveDetection";
import PaperChaptersLine from "../../components/checkimprove/PaperChaptersLine";
// SCORECARD-MI-1 — every group, label, step state and count on this page comes from the ONE
// display module (owner rulings 5 Oct 2026).
import {
  MISTAKE_TYPE_LABEL,
  NOT_ATTEMPTED,
  countWithUnit,
  effectiveTypeCounts,
  groupRows,
  isQuestionNotAttempted,
  mistakeGroupOf,
  stepDisplay,
  effectiveStepStatus,
  stepAnnotationText,
  stepForDisplay,
  withEffectiveCounts,
  WITHDRAWN_LABEL,
  UNTYPED_MARKS_LABEL,
  OPTION_ONLY_LABEL,
  isOptionOnlyQuestion,
  effectivePaperCounts,
  gradeStateOf,
  pendingBreakdown,
  isGradedQuestion,
  marksGroupRows,
  marksWithUnit,
  paperMarksLost,
  questionMarksLost,
  splitWithdrawnSteps,
  v2GradeFields,
} from "../../lib/mistakeDisplay";
import { questionNotAttemptedSplit } from "../../lib/notAttemptedSplit";
import {
  GradeStateNotice,
  MarksLostLines,
  NotGradedList,
  RubricBlock,
  WithdrawnWorkBlock,
} from "../../components/results/GradeStateParts";
import {
  buildDesktopPracticePath,
  buildDesktopWorksheetPath,
  buildDesktopTopicHubPath,
  buildDesktopMePath,
  withQuery,
  type DesktopRouteContext,
  type DesktopSubject,
} from "../../lib/desktop/navigation";
// BANK-SPLIT-1 PR-2 (T2): the PDF export is imported on click (downloadGraded), not on load.
import {
  CheckImproveGradedPrintDoc,
  buildCiCoaching,
  storedCheckImprovePrintProps,
  type CiGradedQuestion,
  type CheckImproveGradedPrintDocProps,
} from "../../components/checkimprove/CheckImproveGradedPrintDoc";
// C&I PR-1 — the SessionSurface plumbing: durable code + session record + the 5th
// scorecard variant + the history panel. The detection/correction/MI paths above
// this seam are byte-unchanged; these imports only ADD persistence around them.
import {
  buildCheckImproveSessionRecord,
  ensureCheckImproveSessionCode,
  getSessionRecordsFromCloud,
  getSessionPerQuestion,
  boundedQuestionTexts,
  noteSessionQuestionTexts,
  type SessionRecord,
  type SessionTopicSource,
} from "../../services/sessionRecords";
import {
  deriveTopicSource,
  persistCheckImproveSession,
  persistCiBuilt,
  recordCiMiItem,
  recordCiSingleMi,
  revealCheckImproveQuestion,
  singleCheckToWorksheetResponse,
  toSessionSubject,
} from "../../services/checkImproveGradeService";
// DURABLE-CI-1 — the Answer Checker's result, record and MI items built by the SAME pure builders the grading server uses.
import { ciPaperRecord, ciPaperShown, ciSingleRecord, type CiMiItem } from "../../services/ciRecordBuilders";
import { finalizeRecordPlan, interruptedBody, planIfFits, type CiPaperRecordPlan, type CiSingleRecordPlan, type ServerMiIntake } from "../../services/durableRecordPlan";
import { contentPlanKey } from "../../services/contentPlanKey";
import { durablePlanWanted, noteGradeSaved, noteGradeSent, pageMiIntake, resumedPlanKey } from "../../services/gradedWhileAway";
import ResultsScorecard from "../../components/results/ResultsScorecard";
import SubjectScopeNotice, { scopeSplit } from "../../components/checkimprove/SubjectScopeNotice";
import { SUBJECTS_PHRASE } from "../../config/subjectScope";
import LockedDetailLazy from "../../components/results/LockedDetailLazy";
import { useDetailLock } from "../../components/results/useDetailLock";
import { StepAnnotation } from "../../components/results/StepAnnotation";
import {
  checkImproveScorecardVariant,
  withGuideTarget,
  ciPaperMixLabel,
  storedCheckImproveScorecardVariant,
  withRevealAnswer,
  withMissingPage,
  TUTOR_ABOUT_THIS_LABEL,
} from "../../components/results/scorecardVariants";
// FREE-CHECK-1b — one free marked upload for a signed-out visitor. Every import below is
// reached only when VITE_FREE_CHECK_ENABLED is on and nobody is signed in (or a signed-in
// student has a free result waiting to be saved); with the flag off none of it renders.
import { clearCiDraft, saveCiDraft, sweepExpiredCiDraftImages, takeCiDraft } from "../../services/checkImproveDraft";
import EmailVerifyReminder from "../../components/auth/EmailVerifyReminder";
import StartHereCard from "../../components/startHere/StartHereCard";
import { clearCheckOneLadder, peekCheckOneLadder } from "../../components/startHere/startHereModel";
// CI-SOFT-1 — "Pick a board question, watch it get marked": the eager door + the audience rule only.
// Every line, sample and drawing is in the lazy ciDemoChunk. Display only: no grader / AI call.
import CiDemoCard, { type CiDemoOwnPick, type CiDemoLadderPick, type LadderAnswer } from "../../components/ciDemo/CiDemoCard";
import { secondsSinceLadderStart } from "../../components/ciDemo/ladderClock";
import LadderPhotoCta from "../../components/ciDemo/LadderPhotoCta";
import { launchMoreLikeThis } from "../../components/ciDemo/ladderMore";
import { recordLadderTap } from "../../components/ciDemo/ladderAttempt";
import { useCiDemoAudience } from "../../components/ciDemo/ciDemoModel";
import { reportFirstActionShown, reportFirstActionTap } from "../../components/startHere/firstAction";
import { buildSingleGradeRequest, detectedKeyFields, seedConfirmedFromBank } from "../../components/ciDemo/ladderGradeRequest";
import { typeFirstAnswerMode, useZeroGraded } from "../../components/startHere/zeroGraded";
// MOMENTS-1 — Byte & Ziggy moments (display only; the drawing is a lazy chunk).
import {
  GuideMomentSlot,
  cameFromSharedLink,
  firstSessionAudience,
  inGuideArm,
  isUnreadAllPending,
  usePublicMomentAudience,
} from "../../components/guide/moments/moments";
import { gradeHint, isAcTypedAutoreadDisabled, typedAnswerCounts } from "./acTypedGate";
import {
  FREE_CHECK_COPY,
  FREE_CHECK_SIGNIN_PATH,
  ensureFreeCheckAppCheck,
  hasUsedFreeCheck,
  isFreeCheckClientEnabled,
  isFreeCheckOneQuestionEnabled,
  firstGradableQuestionIndex,
  isGradableQuestionRow,
  freeCheckQuestionRange,
  isFreeCheckRefusedError,
  markFreeCheckSigninIntent,
  recordFreeCheckSuccess,
  type FreeCheckRefusalReason,
  type PendingFreeCheck,
} from "../../services/freeCheckClient";
import { clearAllSavedFreeCheckResults, clearSavedFreeCheckResult, getSavedFreeCheckResult } from "../../services/freeCheckReplay";
import { FreeCheckRestoredResult } from "../../components/checkimprove/FreeCheckRestoredResult";
import { FreeCheckLockedRows, FreeCheckOneQuestionLine } from "../../components/checkimprove/FreeCheckLockedRows";
import PaperMarksEditor, { isLockedObjective, LockedMarksNote, sendAsObjective } from "../../components/checkimprove/PaperMarksEditor";
import { MarkOnPhotoButton, MarkOnPhotoDialog } from "../../components/checkimprove/MarkOnPhoto";
import { isMarkableRow, mergeMarkedRow } from "../../services/markOnPhoto";
import { isRevealedRow } from "../../lib/revealAnswerCopy";
import { isTrialLimitRefusal } from "../../components/limits/limitsCopy";
import { finalMarksSummary } from "../../components/results/finalMarksSummary";
import { showPackLine } from "../../components/limits/packLine";
import {
  FreeCheckRefusalPanel,
  FreeCheckResultBar,
  FreeCheckSavePrompt,
  FreeCheckSavingPanel,
  FreeCheckTrialConfirmation,
  FreeCheckTrialOffer,
  FreeCheckUsedPanel,
} from "../../components/checkimprove/FreeCheckPanels";
import { wasTrialStartedAtSignUp } from "../../services/newAccountTrial";
import { useSubscription } from "../../hooks/useSubscription";
import { useFreeCheckReturn } from "../../hooks/useFreeCheckReturn";
import { trackNamedEvent, trackOneMinute, trackOnboardingEvent, type NamedAnalyticsEvent } from "../../analytics/analytics";
import { buildTutorPath } from "../tutor/tutorPath";
import {
  SCORECARD_REVIEW_PARAM,
  buildCheckImproveReviewHref,
  positionalQuestionId,
  recordBelongsToUid,
  searchWithoutReview,
  withScorecardReviewParam,
} from "../tutor/tutorRoundTrip";
import type { ScorecardTutorAsk } from "../../components/results/scorecardVariants";
import { askedQuestionsOf, markQuestionAsked } from "../tutor/scorecardAsked";
import { trialDaysForStart } from "../../services/subscriptionService";
// FAIR-USE-UI-1 - UI1 (the limit panel) and UI2 (confirm, then mark only the first R).
// Dark unless /api/usage/me says `enforced: true`; never asked in free-check mode.
import FairUseLimitPanel from "../../components/usage/FairUseLimitPanel";
import UsageWarning from "../../components/usage/UsageWarning";
import FairUseConfirm from "../../components/usage/FairUseConfirm";
import { useFairUse } from "../../components/usage/useFairUse";
// ALL-AI-METERING-1 - a question-detection refusal shows the limit panel by the Read button.
import { limitFromAiRefusal, type LimitState } from "../../components/usage/fairUseGate";
import { readFairUseLimit } from "../../services/usageClient";
// TRIAL-PAPER-1 - a trial paper graded only up to today's checks: the rest listed as
// not graded, with an honest upgrade note.
import TrialPaperNote from "../../components/usage/TrialPaperNote";
import { trialPaperCut, trialPaperNoteCopy } from "../../components/usage/fairUseGate";
import { ModelSolutionCard } from "../../components/results/ModelSolutionCard";
import { prefetchKatexWhenIdle } from "../../components/question/MathText";

// SESSIONS-PICKER-1 - a VERBATIM copy of SESSIONS_BTN_CSS (components/results/sessionsButtonStyle.ts),
// pinned byte-for-byte by sessionsButtonStyle.test.tsx. Copied, not imported: a module shared by
// several route chunks becomes its own chunk, whose name lands in the entry's preload map (PERF-3).
const SESSIONS_BTN = "lt-sesbtn";
const SESSIONS_BTN_CSS = `
.lt-sesbtn {
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  min-height: 44px; padding: 10px 15px 10px 13px; margin: 0 0 4px;
  border: 1px solid hsl(156, 68%, 21%); border-radius: 13px;
  background: linear-gradient(180deg, hsl(152, 55%, 33%) 0%, hsl(155, 64%, 26%) 100%);
  color: #fff; font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 13.5px; font-weight: 700; line-height: 1.1; letter-spacing: 0.005em; white-space: nowrap;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.18); cursor: pointer;
  -webkit-tap-highlight-color: transparent; user-select: none;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 4px 0 hsl(157, 70%, 18%),
    0 7px 14px rgba(14, 48, 34, 0.28);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.lt-sesbtn::before {
  content: ""; flex: none; width: 16px; height: 16px; background: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center / contain no-repeat;
}
.lt-sesbtn:hover {
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 5px 0 hsl(157, 70%, 18%),
    0 10px 18px rgba(14, 48, 34, 0.3);
}
.lt-sesbtn:active {
  transform: translateY(4px);
  box-shadow:
    inset 0 2px 3px rgba(0, 0, 0, 0.22),
    0 0 0 hsl(157, 70%, 18%),
    0 2px 4px rgba(14, 48, 34, 0.22);
}
.lt-sesbtn:focus { outline: none; }
.lt-sesbtn:focus-visible { outline: 3px solid hsl(222, 52%, 20%); outline-offset: 3px; }
.lt-sesbtn .lt-sesbtn__cnt { color: rgba(255, 255, 255, 0.9); font-weight: 600; }
.lt-sesbtn .lt-sesbtn__await {
  font-size: 11px; font-weight: 800; color: hsl(222, 58%, 26%); background: #fff;
  padding: 3px 7px; border-radius: 7px; text-shadow: none; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.18);
}
.lt-sesbtn .lt-sesbtn__caret { color: rgba(255, 255, 255, 0.9); font-size: 12px; }
@media (prefers-reduced-motion: reduce) {
  .lt-sesbtn { transition: none; }
  .lt-sesbtn:hover, .lt-sesbtn:active { transform: none; }
}
`;

// CT-KATEX-2: KaTeX's background idle prefetch is no longer armed by MathText for every
// importer; Check & Improve arms it itself, here at module evaluation — the same moment it
// was armed before (when this page's graph first evaluated MathText), so the first maths a
// student meets here still renders without a wait.
prefetchKatexWhenIdle();

// BANK-SPLIT-1 PR-2 (T3): the "Your checked papers" panel is its own chunk, fetched the
// first time the student opens it (it renders only while `panelOpen`).
const CheckImproveHistoryPanel = lazy(() => import("../../components/checkimprove/CheckImproveHistoryPanel"));
// GRADE-ROUTE-1 - offer to grade the student's OWN worksheet on its worksheet page (own chunk; renders nothing otherwise).
const PaperCodeRouteBanner = lazy(() => import("../../components/checkimprove/PaperCodeRouteBanner"));

/**
 * DesktopCheckImprovePage — real desktop Check & Improve workflow.
 *
 * Replaces the previous static/illustrative graded preview with a workflow
 * that calls the production grading API (`checkSolutionImage`) and writes
 * real mistake logs (`logMistakes`) when a signed-in / local-session user
 * successfully grades an answer.
 *
 * Behaviour summary (locked-prototype contract):
 *   - Default view is the real input/upload state (no fake graded sample,
 *     no fake 3/5 score, no fake mistake category counts, no fake trend
 *     bars, no fake personalised insight).
 *   - Claim 2 (auto-detect): the student no longer picks marks/subject/topic.
 *     The grader determines them from the question (`detectMarks: true`), with the
 *     canonical `topics.ts` vocabulary (`CANONICAL_TOPIC_VOCAB`) passed so the
 *     detected topic is a real key. The detected topic is canonicalised via
 *     `desktopTopicForWeakAreaKey` before storing, keeping MI attribution clean.
 *   - Answer-method tabs: Upload image (real `<input type="file">` +
 *     `FileReader` -> `imageBase64` + MIME) and Type answer (textarea ->
 *     `textAnswer`).
 *   - Grade CTA is disabled until a question and an answer (image or text)
 *     are present. Pressing it calls `checkSolutionImage(...)` once and
 *     stores grading / loading / error / result in local React state.
 *   - On `result.ok === false` or any thrown error the page shows an
 *     honest "Grading unavailable — please try again" notice with a Retry
 *     button. No synthesised grade is ever rendered.
 *   - Result UI renders ONLY real `CheckSolutionResponse` fields: score,
 *     percentage, annotated steps (status, marksAwarded, marksDeducted,
 *     teacherAnnotation, mistakeType, correctedWorking), mistake summary
 *     counts, and teacher note.
 *   - Mistake logging: only when `useAuth().user` exists do we call
 *     `logMistakes(user.uid, entry)`. `mistakeCounts` is mapped from
 *     `result.mistakeSummary`, `marksLost = max(0, totalMarks -
 *     marksAwarded)`, and `stepDetails` includes only steps with a real
 *     `mistakeType` and `marksDeducted > 0`. Failures show a non-blocking
 *     "Result shown, save unavailable" note — the result is never failed.
 *   - Signed-out / no-user state shows honest copy ("Sign in to save
 *     mistake history") and a CTA to /login that preserves redirect back
 *     to /check-improve. Saved history is never claimed without a user.
 *   - All next-action CTAs route via production paths only
 *     (`/practice-hub`, `/practice/worksheets`, `/topic-hub/:slug`,
 *     `/exam-trends`, `/me`, `/login?...`) and always preserve
 *     `source=check` and `returnTo=/check-improve`. No `/app/*` routes.
 *   - Visual language: the same light desktop tokens used by Home /
 *     Practice / Exam Trends / Topic Hub. Inline styles only. Two-column
 *     layout on wide desktops; single-column stack on narrow widths with
 *     no horizontal overflow.
 */

const PRIMARY_GREEN = "hsl(152, 55%, 45%)";
const TEXT_FG = "hsl(220, 25%, 12%)";
const TEXT_MUTED = "hsl(220, 15%, 42%)";
const BORDER = "hsl(220, 18%, 90%)";
const CARD_BG = "#ffffff";
const MUTED_BG = "hsl(220, 20%, 97%)";
const SECONDARY_BG = "hsl(150, 35%, 94%)";

const ACCENT_FG = "hsl(152, 55%, 30%)"; // UI-FIX-1: was 35% (4.30:1 on white, 3.85 on #eaf5f0); now #22774f = 5.50 / 4.93
const ACCENT_SOFT = "hsl(150, 60%, 92%)";

/* ── CONVERGENCE (§2.1) — the fluid layout constants ─────────────────────────
   This surface renders at EVERY width from one component: there is no desktop /
   mobile twin any more, and no window-derived value drives layout. It reflows
   because the BOX runs out of room, never because something asked the window how
   wide it is — which is why it survives being rendered inside an 820px overlay
   panel, not just at 820px of window.

   CARD_BASIS is the whole mechanism. 340 is not arbitrary: the shell sidebar is
   260px (DesktopShell.tsx:203) and this page adds 64px of padding, so at a 1024px
   window the content box is 1024 − 260 − 64 = 700px. Two cards + a 16px gap must
   fit in 700 ⇒ basis ≤ 342. At 420 (the first draft) the cards needed a 1180px
   window and STACKED on every 1024/1152 laptop — the opposite of the intent.

   NOTE on clamp(): `vw` is window-relative, so type/padding scale to the window
   even inside an overlay panel. That is deliberate and harmless — it sizes TYPE,
   not structure. The LAYOUT (which card sits where, and when they wrap) is driven
   only by flex-basis against the real container. */
const CARD_BASIS = 340;
const CARD_GAP = 16;
const PAGE_PADDING = "clamp(20px, 3vw, 32px) clamp(16px, 3vw, 32px) 56px";

/* HEADER_TITLE_BASIS — the same mechanism as CARD_BASIS, one level up, fixing the
   same class of bug. The header row (title block | actions) had the title block on
   `flex: 1`, which is `flex: 1 1 0%` — a ZERO basis never demands width, so the row
   can never overflow and `flexWrap` is unreachable. The title just shrank to whatever
   was left after "Your papers · N ⌄" took its ~140px; at 360px that starved it to
   ~190px and the 30px display face wrapped to five lines.

   A real basis makes the wrap reachable. The row wraps when
     TITLE_BASIS + actions(~140) + gap(24) > content width.
   Content width per breakpoint (page padding is ~16px each side at 360, sidebar only
   at ≥1024): 360→~328 · 768→~722 · 820 overlay→~756 · 1024→~700 · 1440→~1116.
   Any basis in (154, 526] wraps at 360 (actions drop below, title gets the full row)
   AND stays one row at ≥768 including the 1024 desktop the owner verified. 320 sits
   mid-window with margin on both ends — desktop is provably UNCHANGED (484 ≤ 700). */
const HEADER_TITLE_BASIS = 320;
const WARNING_FG = "hsl(35, 80%, 35%)";
const WARNING_SOFT = "hsl(43, 90%, 92%)";
const DANGER_FG = "hsl(0, 70%, 45%)";
const DANGER_SOFT = "hsl(0, 80%, 96%)";
const INFO_FG = "hsl(212, 70%, 42%)";
const INFO_SOFT = "hsl(212, 80%, 95%)";

const FONT_DISPLAY =
  '"Source Serif Pro", "Source Serif 4", Georgia, "Times New Roman", serif';
const FONT_SANS =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const FONT_SERIF = 'Georgia, "Times New Roman", serif';

const ROUTE_CTX: DesktopRouteContext = {
  source: "check",
  returnTo: "/check-improve",
};

// Canonical topic vocabulary (Maths + Science) from topics.ts — the single source
// of truth. Passed to the grader so the AI's detected topic is constrained to a
// real `topics.ts` key (never free text), keeping MI attribution clean (Fix A).
const CANONICAL_TOPIC_VOCAB = [
  ...desktopTopicsBySubject("Maths"),
  ...desktopTopicsBySubject("Science"),
].map((t) => ({ slug: t.slug, name: t.name, subject: t.subject }));

// Meta label for the mark scale (gated by SHOW_DETECTION_META — hides the HOW,
// never the values). Calm phrasing, never anxious "AI low-confidence".
function detectionSourceLabel(
  source: "stated" | "inferred" | "fallback" | "user" | null,
): string {
  switch (source) {
    case "stated":
      return "read from the question";
    case "inferred":
      return "estimated from the question";
    case "user":
      return "you set this";
    default:
      return "";
  }
}

/** A group's colour key (from lib/mistakeDisplay) on this page's palette. */
const GROUP_TONE: Record<"gap" | "technique" | "careless", { fg: string; bg: string }> = {
  gap: { fg: DANGER_FG, bg: DANGER_SOFT },
  technique: { fg: INFO_FG, bg: INFO_SOFT },
  careless: { fg: WARNING_FG, bg: WARNING_SOFT },
};
const typeTone = (t: MistakeType) => GROUP_TONE[mistakeGroupOf(t)?.colorKey ?? "gap"];

// SCORECARD-MI-1 — names from the module; key order follows the owner's group order
// (knowledge, exam technique, careless) so the summary card reads in that order.
const MISTAKE_LABELS: Record<MistakeType, { label: string; fg: string; bg: string }> = {
  conceptual: { label: MISTAKE_TYPE_LABEL.conceptual, ...typeTone("conceptual") },
  presentation: { label: MISTAKE_TYPE_LABEL.presentation, ...typeTone("presentation") },
  calculation: { label: MISTAKE_TYPE_LABEL.calculation, ...typeTone("calculation") },
  silly: { label: MISTAKE_TYPE_LABEL.silly, ...typeTone("silly") },
};

type AnswerTab = "upload" | "type";

/** FU-CHECKIMPROVE-TABS-ARIA — Left/Right/Home/End move between the tabs of a tablist (selection follows focus). */
function onTablistKeyDown(e: React.KeyboardEvent<HTMLDivElement>): void {
  const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
  if (!keys.includes(e.key)) return;
  const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const at = tabs.indexOf(e.target as HTMLButtonElement);
  if (at < 0 || tabs.length === 0) return;
  e.preventDefault();
  const next =
    e.key === "Home" ? 0
    : e.key === "End" ? tabs.length - 1
    : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (at - 1 + tabs.length) % tabs.length
    : (at + 1) % tabs.length;
  tabs[next].focus();
  tabs[next].click();
}
type GradeStatus = "idle" | "loading" | "error" | "ready";
type SaveStatus = "idle" | "saving" | "saved" | "save-failed" | "no-user";

interface GradedContext {
  subject: DesktopSubject;
  topicName: string;
  topicSlug: string;
  question: string;
  marks: number;
  /** How the mark scale was set (detect-then-confirm). */
  marksSource: "stated" | "inferred" | "fallback" | "user" | null;
  /** Non-null only when the student corrected the AI's detection. */
  detectionOverride: DetectionOverrideLog | null;
  /** SCORECARD-MI-1 (D5) — the session code: the submission half of the stable MI identity. */
  sessionCode?: string;
}

/* ──────────── multi-question (Check & Improve) helpers ──────────── */

// The device-local CI sequence (`lt:ci-multi-seq` + nextCiMultiSequence +
// buildCiSessionCode) is RETIRED (owner decision 2026-07-13, no shadow path): it
// was the cross-device collision bug — the same paper graded on phone + laptop
// minted the same #NN. The code is now minted ONCE per session at grade time via
// `ensureCheckImproveSessionCode` (sessionRecords.ts — counts this student's
// existing check-improve records under the same subject+topic-token prefix,
// cross-device) and frozen in `ciCode`, exactly like the CT/FM surfaces.

// DURABLE-CI-1: a byte-for-byte copy lives in services/ciRecordBuilders.ts (the server's durable record uses it); the two are pinned
// LOCK-STEP by ciRecordBuilders.test.ts, and this one stays here (the MI moat anchors its lines on this page).
// Adapt one legible per-question grade into the CheckSolutionResponse shape the
// MI front door consumes — the SAME shape single-question Check & Improve feeds
// it, so routing + dedup behave identically (mirror of worksheetGradeService).
function multiQuestionToCsr(g: WorksheetQuestionGrade): CheckSolutionResponse {
  return {
    ok: true,
    totalMarks: Number(g.totalMarks) || 0,
    marksAwarded: Number(g.marksAwarded) || 0,
    percentage: Number(g.percentage) || 0,
    annotatedSteps: g.annotatedSteps ?? [],
    mistakeSummary: g.mistakeSummary ?? { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    teacherNote: g.teacherNote ?? "",
    // SCORECARD-MI-1 PR-2 — the v2 fields (marks per type, grade state) travel to MI.
    ...v2GradeFields(g),
  };
}

/* ────────────────── inline SVG glyphs ────────────────── */

const glyphProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const UploadGlyph = ({ size = 28, color = PRIMARY_GREEN }: { size?: number; color?: string }) => (
  <svg {...glyphProps} width={size} height={size} style={{ color }}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const ChevronRightGlyph = ({ size = 16 }: { size?: number }) => (
  <svg {...glyphProps} width={size} height={size}>
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const ArrowLeftGlyph = () => (
  <svg {...glyphProps} width={16} height={16}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const CheckGlyph = ({ color }: { color: string }) => (
  <svg {...glyphProps} width={16} height={16} style={{ color }}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="9 12 12 15 16 10" />
  </svg>
);

const AlertGlyph = ({ color }: { color: string }) => (
  <svg {...glyphProps} width={16} height={16} style={{ color }}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const XCircleGlyph = ({ color }: { color: string }) => (
  <svg {...glyphProps} width={16} height={16} style={{ color }}>
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const SpinnerGlyph = ({ color = PRIMARY_GREEN }: { color?: string }) => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" style={{ color }}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
    <path
      d="M21 12a9 9 0 0 0-9-9"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="0 12 12"
        to="360 12 12"
        dur="0.9s"
        repeatCount="indefinite"
      />
    </path>
  </svg>
);

/* ────────────────── shared building blocks ────────────────── */

const PageHeader: React.FC<{
  eyebrow: string;
  title: string;
  description?: string;
  showBack?: boolean;
  onBack?: () => void;
  actions?: React.ReactNode;
}> = ({ eyebrow, title, description, showBack, onBack, actions }) => (
  // Fluid: the actions block wraps under the title when the ROW runs out of room.
  // `flexWrap` measures this box, not the window — so it reflows identically inside
  // an 820px overlay panel and at 820px of window. (Convergence rule, §2.1.)
  // The title block carries HEADER_TITLE_BASIS, NOT `flex: 1`: a zero-basis item
  // never demands width, so the wrap could never actually fire (see the constant).
  <div
    style={{
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 24,
      marginBottom: 24,
      flexWrap: "wrap",
    }}
  >
    <div style={{ minWidth: 0, flex: `1 1 ${HEADER_TITLE_BASIS}px` }}>
      {showBack && (
        <button
          type="button"
          onClick={onBack}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 10px 4px 6px",
            marginBottom: 10,
            border: "none",
            background: "transparent",
            color: TEXT_MUTED,
            fontFamily: FONT_SANS,
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            borderRadius: 6,
          }}
        >
          <ArrowLeftGlyph /> Back
        </button>
      )}
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: TEXT_MUTED,
          marginBottom: 8,
        }}
      >
        {eyebrow}
      </div>
      <h1
        style={{
          margin: 0,
          fontFamily: FONT_DISPLAY,
          // Floor 22, TWO lines at 360px — owner ruling, and the measurement is why.
          // Fitting ONE line at 360px needs ~16px (headless Chromium, Fraunces 600: the
          // title is 270px at 16px; the real content is 288px — 360 − MobileShell's
          // 20px×2 − this page's 16px×2, the 40px the first estimate missed). But 16px
          // EQUALS MobileShell's own 16px chrome title directly above it, so the page H1
          // stops reading as a title and becomes a label — a display serif rendered at
          // body size. The owner's complaint was "extending in a paragraph form" (five
          // lines); two lines at 22px cures that, and Fix A + the deleted lede reclaim
          // the fold regardless. MAX stays 30 (hit at ≥500px viewport) so 768 / 820 /
          // 1024 / 1440 are pinned at 30 and desktop is byte-for-byte UNCHANGED.
          fontSize: "clamp(22px, 6vw, 30px)",
          fontWeight: 600,
          lineHeight: 1.2,
          color: TEXT_FG,
        }}
      >
        {title}
      </h1>
      {description && (
        <p
          style={{
            margin: "10px 0 0",
            fontFamily: FONT_SANS,
            fontSize: 14,
            lineHeight: 1.55,
            color: TEXT_MUTED,
            maxWidth: 720,
          }}
        >
          {description}
        </p>
      )}
    </div>
    {actions && (
      <div
        style={{
          display: "flex",
          gap: 10,
          flexShrink: 0,
          paddingTop: 4,
          flexWrap: "wrap",
        }}
      >
        {actions}
      </div>
    )}
  </div>
);

const cardStyle: React.CSSProperties = {
  background: CARD_BG,
  border: `1px solid ${BORDER}`,
  borderRadius: 14,
  boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
};

const chipBase: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  padding: "3px 9px",
  borderRadius: 999,
  fontFamily: FONT_SANS,
  fontSize: 11,
  fontWeight: 600,
  border: `1px solid ${BORDER}`,
  background: MUTED_BG,
  color: TEXT_FG,
};

const buttonOutline: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "8px 14px",
  borderRadius: 8,
  border: `1px solid ${BORDER}`,
  background: CARD_BG,
  color: TEXT_FG,
  fontFamily: FONT_SANS,
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

const buttonAccent: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "8px 14px",
  borderRadius: 8,
  border: `1px solid ${PRIMARY_GREEN}`,
  background: PRIMARY_GREEN,
  color: "#ffffff",
  fontFamily: FONT_SANS,
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

const sectionEyebrow: React.CSSProperties = {
  fontFamily: FONT_SANS,
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: TEXT_MUTED,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  height: 40,
  borderRadius: 10,
  border: `1px solid ${BORDER}`,
  background: CARD_BG,
  color: TEXT_FG,
  fontFamily: FONT_SANS,
  fontSize: 14,
  padding: "0 12px",
  boxSizing: "border-box",
  outline: "none",
};

/* ────────────────── status / step rendering ────────────────── */

const STATUS_META: Record<
  CheckSolutionAnnotatedStep["status"],
  { label: string; fg: string; bg: string; Icon: React.FC<{ color: string }> }
> = {
  correct: { label: "Correct", fg: ACCENT_FG, bg: ACCENT_SOFT, Icon: CheckGlyph },
  partial: { label: "Partial", fg: WARNING_FG, bg: WARNING_SOFT, Icon: AlertGlyph },
  incorrect: { label: "Incorrect", fg: DANGER_FG, bg: DANGER_SOFT, Icon: XCircleGlyph },
  missing: { label: NOT_ATTEMPTED.label, fg: TEXT_MUTED, bg: MUTED_BG, Icon: AlertGlyph },
  // PR-2 (B8) — the v2 grader's not-attempted state reads exactly like "missing"; a crossed-out
  // attempt is never drawn here (it is shown apart, struck) but is typed for completeness.
  unattempted: { label: NOT_ATTEMPTED.label, fg: TEXT_MUTED, bg: MUTED_BG, Icon: AlertGlyph },
  withdrawn: { label: WITHDRAWN_LABEL, fg: TEXT_MUTED, bg: MUTED_BG, Icon: AlertGlyph },
};
/** D4 — a status this page does not know (e.g. a future "withdrawn") renders neutrally. */
const UNKNOWN_STATUS_META = { label: stepDisplay("unknown").label, fg: TEXT_MUTED, bg: MUTED_BG, Icon: AlertGlyph };

const AnnotatedStepRow: React.FC<{ step: CheckSolutionAnnotatedStep; objective?: boolean }> = ({ step, objective }) => {
  const display = stepDisplay(effectiveStepStatus(step), step.mistakeType);
  const meta = STATUS_META[effectiveStepStatus(step) as CheckSolutionAnnotatedStep["status"]] ?? UNKNOWN_STATUS_META;
  const Icon = meta.Icon;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        padding: 14,
        borderRadius: 10,
        border: `1px solid ${BORDER}`,
        background: MUTED_BG,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Icon color={meta.fg} />
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 12,
              fontWeight: 700,
              color: TEXT_MUTED,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Step {step.stepNumber}
          </span>
          <span
            style={{
              ...chipBase,
              background: meta.bg,
              color: meta.fg,
              border: `1px solid ${meta.bg}`,
            }}
          >
            {meta.label}
          </span>
          {step.mistakeType && MISTAKE_LABELS[step.mistakeType] && (
            <span
              style={{
                ...chipBase,
                background: MISTAKE_LABELS[step.mistakeType].bg,
                color: MISTAKE_LABELS[step.mistakeType].fg,
                border: `1px solid ${MISTAKE_LABELS[step.mistakeType].bg}`,
              }}
            >
              {MISTAKE_LABELS[step.mistakeType].label}
            </span>
          )}
        </div>
        {/* Objective question → per-step marks are zeroed by design; suppress the
            misleading "+0" chip, keep the status + annotation. */}
        {!objective && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: FONT_SANS, fontSize: 12, color: TEXT_MUTED }}>
              +{step.marksAwarded}
            </span>
            {step.marksDeducted > 0 && display.showDeduction && (
              <span style={{ fontFamily: FONT_SANS, fontSize: 12, color: DANGER_FG }}>
                −{step.marksDeducted}
              </span>
            )}
          </div>
        )}
      </div>

      {step.description && (
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 13,
            fontWeight: 600,
            color: TEXT_FG,
            lineHeight: 1.45,
          }}
        >
          <EquationRender text={step.description} />
        </div>
      )}

      {step.studentWork && (
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 14,
            color: TEXT_FG,
            background: CARD_BG,
            border: `1px solid ${BORDER}`,
            borderRadius: 8,
            padding: "8px 10px",
            lineHeight: 1.5,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          <EquationRender text={step.studentWork} />
        </div>
      )}

      {step.teacherAnnotation && (
        <StepAnnotation tone={display.tone} consequentialOf={step.consequentialOf} className="lt-stann--screen">
          <EquationRender text={stepAnnotationText(step)} />
        </StepAnnotation>
      )}

      {step.correctedWorking && (
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 13,
            color: ACCENT_FG,
            background: ACCENT_SOFT,
            borderRadius: 8,
            padding: "8px 10px",
            lineHeight: 1.5,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          ✓ <EquationRender text={step.correctedWorking} />
        </div>
      )}
    </div>
  );
};

/* ────────────────── data helpers ────────────────── */

// Entry building + persistence now live behind the single front door
// `recordMistake` (src/services/mistakeIntelligence.ts). The previous local
// buildLogEntry was removed so desktop + mobile can no longer diverge.

/* ────────────────── page ────────────────── */

/**
 * The tutor⇄C&I overlay host contract (build v1.1, Option A). This prop is present ONLY
 * when the page is mounted inside the tutor overlay (`TutorCheckImproveOverlay`); it is
 * ABSENT on every direct `/check-improve` route visit, where the page is byte-identical to
 * today. The additive guarantee (default-off) is asserted by
 * `scripts/ops/check_improve_overlay_additive_acceptance.mjs`.
 *
 * There is NO `seedQuestion` — GAP-1 is topicKey-only at offer time (the tutor holds no
 * clean question text and has no image channel; investigation report §3), so the panel
 * opens with the question field EMPTY and the student enters it, exactly as on the direct
 * page. A true pre-fill is a future prompt lane.
 */
export interface CheckImproveOverlayProps {
  /**
   * Overlay-mode close/return — called INSTEAD of navigate() on the return-home paths.
   * Post-grade it carries the freshly-BUILT SessionRecord (constructed in-process via the
   * same `buildCheckImproveSessionRecord` the persist path uses, so the tutor injects the
   * reframed return-opener WITHOUT a cloud re-read — the record is NOT re-persisted here)
   * and the RAW question the student entered (`text`/`imageBase64`, read from this page's
   * OWN live state). The question is IN-MEMORY only — never persisted, never added to
   * SessionRecord, so `checkSolution.cjs` / the grader / the record shape stay byte-identical
   * (owner ruling (a)). Pre-grade (escape) it carries neither.
   *
   * `gradedResponse` (build lane — the tutor sees the graded work) is the SAME whole-paper
   * `WorksheetGradeResponse` this page just graded (Option 2b — already in `wsResult` state and
   * already the record's `.response`), handed in-hand so the tutor composes the RICH return-opener
   * and the returnedWork context WITHOUT a cloud re-read. Read-only: it is NOT re-persisted and
   * changes no grading/record/payload (byte-identical). Absent on a pre-grade escape.
   */
  onClose: (
    gradedRecord?: SessionRecord,
    question?: { text: string; imageBase64: string | null },
    gradedResponse?: WorksheetGradeResponse,
  ) => void;
}

/**
 * FREE-CHECK-1b — how the wrapper is using the inner page for a free check. ABSENT on
 * every other visit (a signed-in student, the tutor overlay, the flag off), and then
 * every path below is exactly as before.
 *   free    a signed-out visitor's one free check
 *   return  a signed-in student whose free result is being saved (R8), then offered
 *           the trial (R9) — rendered through this page's own chrome (N11)
 */
/** ACT-FREECHECK-1 — the saved free result shown before the next action (null result: said honestly). */
interface FreeCheckRestoredProps {
  result: PendingFreeCheck | null;
  showBuy: boolean;
}
type FreeCheckInnerMode = (
  | { mode: "free" }
  | { mode: "return"; step: "result"; onContinue: () => void }
  | { mode: "return"; step: "saving" }
  | {
      mode: "return";
      step: "offer";
      endsOn: string;
      onStartTrial: () => void;
      onMaybeLater: () => void;
    }
  | {
      // TRIAL-ON-SIGNUP-1 · T2 — a NEW account: its trial started at sign-up.
      mode: "return";
      step: "confirmed";
      endsOn: string;
      onContinue: () => void;
    }
) & { restored?: FreeCheckRestoredProps };

/** The per-call opt-in that makes aiClient send the marker + a fresh App Check token. */
const FREE_CHECK_CALL: PaidCallOptions = { freeCheck: true };
// FAIR-USE-2 (F3): a signed-in C&I grade names its true surface (counted per question).
const CI_GRADE_CALL: PaidCallOptions = { surface: "check-improve" };
// GRADE-SINGLE-JOB-1: the signed-in ONE-question check asks for a background job (the server decides, switch
// GRADING_SINGLE_JOBS); the result, the stages and every screen are the same as the synchronous check.
const CI_SINGLE_GRADE_CALL: PaidCallOptions = { ...CI_GRADE_CALL, singleJob: true };

/** GRADING-JOBS-1 J2 — what a C&I paper's background grade stores beside its job (text only,
 *  never the answer image) so a reload can restore the session and resume the poll. */
interface CiPaperJobContext {
  confirmed: ConfirmedDetection;
  detectedQuestions: DetectedQuestion[];
  ciCode: string;
  ciName: string | null;
  topicTouched: boolean;
  limitTo: number | null;
  imageMime: string;
}

function readCiPaperJobContext(raw: unknown): CiPaperJobContext | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<CiPaperJobContext>;
  if (!c.confirmed || typeof c.confirmed !== "object") return null;
  if (!Array.isArray(c.detectedQuestions) || c.detectedQuestions.length < 2) return null;
  if (typeof c.ciCode !== "string" || !c.ciCode) return null;
  return {
    confirmed: c.confirmed,
    detectedQuestions: c.detectedQuestions,
    ciCode: c.ciCode,
    ciName: typeof c.ciName === "string" ? c.ciName : null,
    topicTouched: c.topicTouched === true,
    limitTo: typeof c.limitTo === "number" ? c.limitTo : null,
    imageMime: typeof c.imageMime === "string" ? c.imageMime : "image/jpeg",
  };
}

/** HOME-LADDER-2: is this text one of the ladder's own 2-mark starter questions (never a student's own)? */
const LADDER_QUESTION_KEY = "lazytopper.ladderQuestion";
/** The graded ladder pair (question AND typed answer), written when its grade arrives; this tab only. */
function writeLadderMarker(q: string, a: string): void {
  try {
    window.sessionStorage.setItem(LADDER_QUESTION_KEY, JSON.stringify({ q, a }));
  } catch {
    /* private mode: the graded-input guard still covers the common path */
  }
}
function clearLadderMarker(): void {
  try {
    window.sessionStorage.removeItem(LADDER_QUESTION_KEY);
  } catch {
    /* nothing to clear */
  }
}
/** Is the restored draft EXACTLY the graded ladder pair (and nothing a student added, no photos)? */
function isGradedLadderPair(d: { fields: { question: string; textAnswer: string }; images: { qImageBase64: string | null; imageBase64: string | null } }): boolean {
  try {
    const raw = window.sessionStorage.getItem(LADDER_QUESTION_KEY);
    if (!raw) return false;
    const m = JSON.parse(raw) as { q?: string; a?: string };
    return (
      !!m.q &&
      d.fields.question.trim() === m.q &&
      d.fields.textAnswer.trim() === (m.a ?? "") &&
      !d.images.imageBase64 &&
      !d.images.qImageBase64
    );
  } catch {
    return false;
  }
}

/** HOME-LADDER-1b: how long a Home-requested ladder waits for auth / eligibility to settle before giving up. */
const LADDER_ARRIVAL_WAIT_MS = 5000;

const DesktopCheckImprovePageInner: React.FC<{
  overlay?: CheckImproveOverlayProps;
  freeCheck?: FreeCheckInnerMode;
}> = ({ overlay, freeCheck }) => {
  const navigate = useNavigate();
  // The return ticket (Section C). Null on a direct visit — this page then renders
  // exactly as it always has. ROUTE_CTX below is the OUTBOUND context this page hands
  // to the surfaces it links to; it is not, and was never, a way back INTO here.
  const returnTicket = useReturnTicket();
  const returnTicketInput = useMemo(
    () => (returnTicket ? { label: returnTicket.label, onReturn: () => navigate(returnTicket.path) } : undefined),
    [returnTicket, navigate],
  );
  const { user, loading: authLoading } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── FREE-CHECK-1b: the signed-out free check (inert unless the wrapper says so) ──
  const isFreeMode = freeCheck?.mode === "free";
  // FAIR-USE-UI-1 - fair limits for a signed-in student (the free check is not metered).
  const fairUse = useFairUse("checks", !!user?.uid && !user?.isLocalSession && !isFreeMode);
  /** UI2 - R, while the student is being asked "we'll mark the first R". */
  const [fairUseConfirm, setFairUseConfirm] = useState<number | null>(null);
  // Passed to the three C&I calls. Undefined on every other visit → the calls are the
  // same as before (paid identity headers, no marker, no App Check).
  const freeCallOpts: PaidCallOptions | undefined = isFreeMode ? FREE_CHECK_CALL : undefined;
  const [freeRefusal, setFreeRefusal] = useState<FreeCheckRefusalReason | null>(null);
  // App Check loads HERE — on /check-improve, for a signed-out visitor — and nowhere
  // else (R4). BANK-SPLIT-1 PR-2 (T1): warmed on the visitor's FIRST INTENT — focusing the
  // answer box, or opening the camera / file picker — instead of on mount, so a visitor
  // who only reads the page never downloads reCAPTCHA (~1 MB decoded). reCAPTCHA still
  // gets signals before the first request in the normal flow, and a request made with
  // no intent at all is still attested: every free-check request mints its token through
  // freshLimitedUseToken(), which awaits ensureFreeCheckAppCheck() first.
  const warmAppCheck = useCallback(() => {
    if (isFreeMode) void ensureFreeCheckAppCheck();
  }, [isFreeMode]);
  // A refusal the free check must SHOW (its own copy), rather than the generic error the
  // catch blocks below would otherwise swallow it into (N13). Null outside free mode.
  function freeRefusalFor(e: unknown): FreeCheckRefusalReason | null {
    if (!isFreeMode) return null;
    if (isFreeCheckRefusedError(e)) return e.reason;
    // The server's free check is off (FREE_CHECK_ENABLED unset): it answers a signed-out
    // grade with the ordinary 402. For this visitor that means "no free check here".
    if (isPremiumRequiredError(e)) return "unavailable";
    return null;
  }
  const freeSignUpToSave = {
    label: FREE_CHECK_COPY.signUpCta,
    footnote: FREE_CHECK_COPY.afterResult,
    // OR-18 — the sign-in marker is written on the click, before navigating.
    onSignUp: () => {
      markFreeCheckSigninIntent();
      navigate(FREE_CHECK_SIGNIN_PATH);
    },
  };

  // ── DEVICE CAPABILITY — not layout (§2.1) ────────────────────────
  // This replaced a `matchMedia("(max-width: 960px)")` listener that drove an
  // `isNarrow` flag through 13 sites, including BOTH layout grids. That flag asked
  // the WINDOW, so the page rendered a two-column grid inside an 820px overlay
  // panel on a 1440px screen — it could not see the box it was actually in. Layout
  // is now fluid (flex-wrap + clamp) and measures the container.
  //
  // What survives here is the ONLY question that is genuinely about the device and
  // not about the box: does this thing have a camera worth offering, and who owns
  // the chrome? A phone gets Camera/Files and MobileShell; a desktop gets the QR
  // affordance and DesktopShell. Both are true regardless of how wide the render
  // box happens to be — which is exactly what makes them legitimate.
  const isDesktop = useIsDesktop();
  // UPLOAD-2-FIX-1: the camera choice is gated on the POINTER, not the width — a touch
  // device gets "Take photo" + "Choose from gallery" (see PhotoSourceButtons).
  const coarsePointer = useCoarsePointer();

  // CHROME OWNERSHIP — the same convention ExamTrendsRanked established when it
  // converged (pages/ExamTrendsRanked.tsx:1274-1282), and the reason App.tsx needs
  // no chrome change: "/check-improve" is ALREADY in `isMobileSelfChromedRoute`
  // (App.tsx:217), which suppresses the old global brand bar for routes whose page
  // owns its own header. The retired twin owned that header; now this page does.
  //
  // Desktop: bare — DesktopShell already wraps this route (isDesktopShellRoute:536).
  // Mobile: this page carries the shared MobileShell header (the app-wide account
  // avatar-dropdown), REUSED and never forked. Back is left to the in-page
  // PageHeader, which already has it, so a student never meets two back controls.
  const ciMobileSignUp = () => (
    <MobileSignUpButton
      onBeforeNavigate={() => {
        pendingDraftSave.current?.();
        if (isFreeMode) markFreeCheckSigninIntent();
      }}
    />
  );
  const withChrome = (pageBody: React.ReactNode, subtitle: string) => {
    // PARENTS-CTA-1 — the back link (renders nothing for anyone not from /for-parents) is the
    // first child of the page body on the two NON-overlay paths only: inside DesktopShell's
    // content area on a desktop, inside MobileShell's <main> on a phone. Never in the overlay.
    const body = overlay ? pageBody : (
      <>
        <ParentReturnLink className="lt-ci-parent-return" testId="ci-parent-return" />
        {pageBody}
      </>
    );
    return overlay ? (
      // OVERLAY MODE (build v1.1): the tutor host owns the sheet frame, so render the page
      // BARE — no MobileShell, even at mobile width. A MobileShell here would put the app's
      // account header + bottom NAV inside a full-screen sheet, giving the student a way to
      // navigate OUT of the tutor mid-overlay; suppressing it is what makes "no shell to
      // escape" true. This branch is overlay-GATED: when `overlay` is undefined the two
      // branches below are byte-identical to today (isDesktop alone decides chrome), so the
      // direct-visit path is unchanged (additive guarantee). `useIsDesktop` still governs
      // camera-vs-QR in the body — a phone in the overlay correctly gets Camera/Files. The
      // pinned bar carries the ✕; its handler is payload-aware off `scorecardOpen` (§4.1).
      <>
        <div style={overlayCloseBarStyle}>
          <span style={overlayCloseEyebrowStyle}>Answer Checker</span>
          <button
            type="button"
            style={overlayCloseButtonStyle}
            aria-label="Close and return to your tutor"
            onClick={overlayReturn}
          >
            &times;
          </button>
        </div>
        {body}
      </>
    ) : isDesktop ? (
      <>{body}</>
    ) : (
      // ACTIVATION-2 B — rightSlot: a signed-out visitor's compact "Sign up" (nothing when signed
      // in). The in-progress draft is flushed on the way out, and the free check's sign-in marker
      // is set exactly as its own sign-in links set it (OR-18).
      <MobileShell title="Answer Checker" subtitle={subtitle} showNav rightSlot={ciMobileSignUp()}>
        {body}
      </MobileShell>
    );
  };

  // ── input form state ─────────────────────────────────────────────
  // Subject / topic / marks are NO LONGER student-picked — the grader determines
  // them from the question (Claim 2). The student supplies only the question + the
  // answer; the detected values come back on the graded result.
  // Question input — type/paste OR upload a photo of the QUESTION (distinct from
  // the answer photo). The photo lets the grader read the printed "[3]" directly.
  const [question, setQuestion] = useState<string>("");
  const [questionTab, setQuestionTab] = useState<"type" | "upload">("type");
  const [qImageBase64, setQImageBase64] = useState<string | null>(null);
  const [qImageMime, setQImageMime] = useState<string>("image/jpeg");
  const [qImageName, setQImageName] = useState<string>("");
  const qFileInputRef = useRef<HTMLInputElement>(null);
  /** ACTIVATION-2 A — the question card, so Start here's "Check one answer" can bring it in. */
  const questionCardRef = useRef<HTMLElement | null>(null);
  /** CI-SOFT-1b — the answer card, so "Check my own answer" focuses THIS page instance's answer box. */
  const answerCardRef = useRef<HTMLElement | null>(null);

  // ── ACTIVATION-2 D — "Try a board question" (a REAL bank question; nothing spent on fill) ──
  const [boardSource, setBoardSource] = useState<{ id: string; text: string; label: string } | null>(null);
  const [boardBusy, setBoardBusy] = useState(false);
  const [boardError, setBoardError] = useState<string | null>(null);
  /** Taps so far: even → Science, odd → Maths (alternating, never Math.random). */
  const boardTurnRef = useRef(0);
  /** Ids already offered on this page, so the next tap brings a different question. */
  const boardSeenRef = useRef<Set<string>>(new Set());

  // Answer input (unchanged).
  const [tab, setTab] = useState<AnswerTab>("upload");
  const [textAnswer, setTextAnswer] = useState<string>("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>("image/jpeg");
  const [imageName, setImageName] = useState<string>("");

  // SHW-2 TYPE-FIRST DEFAULT (owner ruling, 16 Oct) — a signed-in student with ZERO graded answers
  // starts on "Type answer"; both tabs always show. A signed-out visitor (free check / ad landing,
  // `freeCheck` set) and a student with graded work keep "Upload image". The signal is the
  // Start-here card's own read on this page (./zeroGraded shares it per uid: no second read);
  // inside the tutor overlay (no card) it never starts one. While unknown: Upload, unchanged.
  // Display only — grading, scoring and recording are untouched.
  const ciZeroGraded = useZeroGraded(
    !freeCheck && user?.uid && !user.isLocalSession ? user.uid : null,
    { cloud: !overlay },
  );
  /** The student picked a tab / a draft or paste filled the box: the default never moves it after. */
  const ciAnswerTouchedRef = useRef(false);

  // Detect-then-confirm: `detected` is the AI's read (immutable record for the
  // override log); `confirmed` is what grading runs against (the student may
  // correct it). `editing` toggles the inline correction.
  const [detecting, setDetecting] = useState<boolean>(false);
  const [detectError, setDetectError] = useState<string | null>(null);
  // UPLOAD-READ-1 - how many questions a CUT-OFF read recovered (null on a complete read).
  const [detectPartialCount, setDetectPartialCount] = useState<number | null>(null);
  // ALL-AI-METERING-1 - a fair-use refusal of detection (scope `checks`), shown in place of detectError.
  const [detectLimit, setDetectLimit] = useState<LimitState | null>(null);

  // Picker refusals — DELIBERATELY separate from `errorMessage` (the grade-failure
  // channel). `errorMessage`'s surface hard-codes "No score has been generated. Press
  // Retry to call the grader again." A file refused HERE never reached the grader, so
  // that sub-line would be a lie and "Retry" would re-run a call that never happened.
  // Two different failures, two different truths, two different states.
  const [answerFileError, setAnswerFileError] = useState<string | null>(null);
  const [questionFileError, setQuestionFileError] = useState<string | null>(null);
  const [detected, setDetected] = useState<ConfirmedDetection | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedDetection | null>(null);
  const [editing, setEditing] = useState<boolean>(false);

  // ── FUNNEL-EVENTS-1: three Check & Improve funnel counts, names only ──────────
  // check_question_read → check_answer_added → check_graded, each sent AT MOST ONCE per
  // question attempt. An attempt is the exact input a successful read sent to
  // detectQuestion (question tab + typed text + question file): a successful read of
  // DIFFERENT input starts a new attempt and resets all three; re-reading the same input,
  // re-typing, re-grading or re-rendering sends nothing new. The bare name is the whole
  // payload (no question, answer, subject, marks or uid — the trackSignUp rule). Direct
  // visits only: the tutor overlay is another surface and sends nothing.
  const funnelRef = useRef<{
    attempt: { tab: string; text: string; image: string | null } | null;
    sent: Set<NamedAnalyticsEvent>;
  }>({ attempt: null, sent: new Set() });
  const funnelOff = Boolean(overlay);
  const trackFunnelStep = useCallback(
    (name: NamedAnalyticsEvent) => {
      if (funnelOff || funnelRef.current.sent.has(name)) return;
      funnelRef.current.sent.add(name);
      trackNamedEvent(name);
    },
    [funnelOff],
  );
  // An answer is added by an accepted file (handleFileChosen sets imageBase64 only after
  // checkUploadFile passed and the file was read) or a typed answer becoming non-empty.
  // It counts once a question has been read, so an answer given BEFORE the read counts
  // at the read and each attempt's steps arrive in order.
  const hasAnswerContent = Boolean(imageBase64) || textAnswer.trim().length > 0;
  useEffect(() => {
    if (confirmed && hasAnswerContent) trackFunnelStep("check_answer_added");
  }, [confirmed, hasAnswerContent, trackFunnelStep]);

  // ── grading + result state ───────────────────────────────────────
  const [status, setStatus] = useState<GradeStatus>("idle");
  // LOW-END-1 R2: Uploading NN% -> Sent ✓ -> Grading… -> Done (or offline), from the
  // grade call's own transport. Null before a grade starts and after a reset / failure.
  const [gradeStage, setGradeStage] = useState<GradingStage | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // MOMENTS-1 M8 — the failure on screen is a dropped connection (GradingNetworkError: the
  // transport's own "connection dropped / timed out" after its retries). Display only.
  const [connectionDropped, setConnectionDropped] = useState(false);
  const [result, setResult] = useState<CheckSolutionResponse | null>(null);
  const [resultCtx, setResultCtx] = useState<GradedContext | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  // ── multi-question detect (additive; single-question path untouched) ──
  // Every question read from the upload. `length > 1` switches the UI to the
  // multi-question grade path (grade ALL via the worksheet structured grader).
  const [detectedQuestions, setDetectedQuestions] = useState<DetectedQuestion[] | null>(null);
  // CI-READ-TOPICS-1 — each question's OWN chapter, looked up right after a paid whole-paper read
  // (the same per-question reads the grade used to make afterwards), keyed to the read question SET
  // (questionSetSignature) so a marks edit keeps it and a new paper drops it. The grade reuses the
  // lookup for the same set instead of repeating it.
  const [readTopics, setReadTopics] = useState<{ sig: string; topics: PerQuestionTopic[] | null } | null>(null);
  const readTopicsRef = useRef<{ sig: string; promise: Promise<PerQuestionTopic[]> } | null>(null);

  // SHW-2 type-first move (see ciZeroGraded above). SHW-4: it happens only on a page nobody has
  // started - once the student typed / uploaded a question, a read is running or done (a whole paper
  // detected as multi grades from the answer PHOTO), or any answer exists, a late signal (slow
  // network) never moves the tab under them.
  useEffect(() => {
    if (typeFirstAnswerMode(ciZeroGraded) !== "type" || ciAnswerTouchedRef.current) return;
    if (textAnswer.length > 0 || imageBase64 !== null) return;
    if (question.length > 0 || qImageBase64 !== null) return;
    if (detecting || detected !== null || confirmed !== null || detectedQuestions !== null) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot move when the zero-graded signal arrives, guarded by the touched ref above
    setTab("type");
    // Only the signal's arrival may move the tab; the page's own state is read, not watched.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ciZeroGraded]);

  // ── ACTIVATION-1 · L2 — the in-progress question + answer survive sign-in (THIS TAB only) ──
  // A signed-out visitor's input is autosaved (debounced) to the tab's sessionStorage + IndexedDB
  // (services/checkImproveDraft.ts), so EVERY way out to sign-in — the shell's header button, the
  // mobile header, a /login link — finds it saved, not just the buttons on this page. A signed-in
  // student gets it back ONCE, un-submitted, at the step they left; the student taps Check. It is
  // cleared on restore, on submit (any status past "idle") and after 30 minutes, and is never sent
  // anywhere. Multi-question uploads are not preserved (they clear the draft instead).
  const isMultiDetected = (detectedQuestions?.length ?? 0) > 1;
  const pendingDraftSave = useRef<(() => void) | null>(null);
  // HOME-LADDER-2 — what the visitor already SUBMITTED. A graded question is finished, not "in progress":
  // returning to the input view (the ladder's photo CTA, "check another") leaves it on screen, and it must
  // not be autosaved as a draft and then restored after sign-up (it blocked Byte's ladder for a new account).
  const gradedInputRef = useRef<{ question: string; textAnswer: string } | null>(null);
  useEffect(() => {
    // Every early return drops any queued flush: a stale snapshot must never be written back.
    if (user || funnelOff || status !== "idle") {
      pendingDraftSave.current = null;
      return;
    }
    if (isMultiDetected) {
      pendingDraftSave.current = null;
      clearCiDraft();
      return;
    }
    const graded = gradedInputRef.current;
    if (
      graded &&
      question.trim() === graded.question &&
      !imageBase64 &&
      !qImageBase64 &&
      (textAnswer.trim() === "" || textAnswer.trim() === graded.textAnswer)
    ) {
      // Already graded, nothing new typed against it: not a draft.
      pendingDraftSave.current = null;
      clearCiDraft();
      return;
    }
    const flush = () => {
      pendingDraftSave.current = null;
      saveCiDraft(
        {
          questionTab,
          question,
          qImageMime,
          qImageName,
          tab,
          textAnswer,
          imageMime,
          imageName,
          detected,
          confirmed,
        },
        { qImageBase64, imageBase64 },
      );
    };
    pendingDraftSave.current = flush;
    const t = window.setTimeout(flush, 800);
    return () => window.clearTimeout(t);
  }, [
    user, funnelOff, status, isMultiDetected, questionTab, question, qImageBase64, qImageMime,
    qImageName, tab, textAnswer, imageBase64, imageMime, imageName, detected, confirmed,
  ]);
  // Leaving the page (the sign-in navigation) flushes an edit still inside the debounce window.
  useEffect(() => () => pendingDraftSave.current?.(), []);
  useEffect(() => {
    if (status !== "idle") {
      pendingDraftSave.current = null;
      // Only a REAL grade makes the input "graded"; loading / error / refusals leave it an ordinary draft.
      if (status === "ready") {
        gradedInputRef.current = { question: question.trim(), textAnswer: textAnswer.trim() };
        if (ladderTyped) writeLadderMarker(question.trim(), textAnswer.trim());
      }
      clearCiDraft();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- snapshot taken when the status leaves idle
  }, [status]);
  // A photo left by a tab that died mid-draft is swept on the next load once it has expired.
  useEffect(() => {
    void sweepExpiredCiDraftImages();
  }, []);
  // QP-SCORECARD-2 E2 — whether the ACTIVATION-1 draft restore below has SETTLED, and whether it
  // restored anything: the Start-here focused surface waits for it (never flashes over a draft).
  const [ciDraftCheck, setCiDraftCheck] = useState<"pending" | "none" | "restored">("pending");
  useEffect(() => {
    if (!user || funnelOff) return;
    let cancelled = false;
    setCiDraftCheck("pending");
    void takeCiDraft(undefined, { keep: true })
      .catch(() => null)
      .then((d) => {
      if (cancelled) return;
      // HOME-LADDER-2 — Byte asked for the ladder and the draft is only the ladder's own starter question left
      // over from a signed-out ladder: drop it so it can never block the ladder (a student's OWN draft stays).
      if (d && ladderPending && isGradedLadderPair(d)) {
        clearCiDraft();
        setCiDraftCheck("none");
        return;
      }
      setCiDraftCheck(d ? "restored" : "none");
      if (!d) return;
      pendingDraftSave.current = null;
      clearCiDraft();
      setQuestionTab(d.fields.questionTab);
      setQuestion(d.fields.question);
      setQImageBase64(d.images.qImageBase64);
      setQImageMime(d.fields.qImageMime);
      setQImageName(d.fields.qImageName);
      ciAnswerTouchedRef.current = true; // SHW-2: the restored draft's tab wins
      setTab(d.fields.tab as AnswerTab);
      setTextAnswer(d.fields.textAnswer);
      setImageBase64(d.images.imageBase64);
      setImageMime(d.fields.imageMime);
      setImageName(d.fields.imageName);
      setDetected(d.fields.detected);
      setConfirmed(d.fields.confirmed);
      });
    return () => {
      cancelled = true;
    };
    // Once per sign-in: the draft is cleared as it is taken, so a re-run finds nothing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, funnelOff]);
  // The whole-paper grade result + its session code (CI-{S}-{TOPIC}-{NN}).
  const [wsResult, setWsResult] = useState<WorksheetGradeResponse | null>(null);
  // MARK-ON-PHOTO-1 — the whole-paper row the student is pointing to, and that one-question grade's state.
  const [markIndex, setMarkIndex] = useState<number | null>(null);
  const [markBusy, setMarkBusy] = useState(false);
  const [markError, setMarkError] = useState<string | null>(null);
  // REVEAL-ANSWER-1 (owner ruling 9 Dec 2026) — "I didn't answer this — show the answer" on a whole-paper check (fresh or re-opened).
  const previousPaperRef = useRef<{ code: string; response: WorksheetGradeResponse } | null>(null);
  const [revealBusy, setRevealBusy] = useState(false);
  const [revealError, setRevealError] = useState<string | null>(null);
  // Bumped whenever the paper on screen is cleared, so a mark still in flight never puts it back.
  const markPaperSeq = useRef(0);
  const leaveMarkedPaper = () => {
    markPaperSeq.current += 1;
    setMarkIndex(null);
    setMarkError(null);
    setMarkBusy(false);
  };
  const [ciCode, setCiCode] = useState<string | null>(null);
  // LIMITS-1 PR-2 — the SAME server lock as the scorecard (same kind + key), applied to this page's own
  // per-question detail, so closing the scorecard does not reveal what it withheld. "open" when the flag is off.
  const ciDetailLock = useDetailLock(
    ciCode ? { kind: "check-improve", resultKey: ciCode } : undefined,
    Boolean(wsResult ? wsResult.results.some(isGradedQuestion) : result && result.annotatedSteps.length > 0),
  );
  const ciLockOpen = ciDetailLock === "open";
  const ciLockLocked = ciDetailLock === "locked";

  // ── C&I PR-1: SessionSurface plumbing state (additive — around the flows above) ──
  // The durable nomenclature's friendly name (minted with ciCode, frozen together).
  const [ciName, setCiName] = useState<string | null>(null);
  // Topic provenance, stamped at grade time from the detect-then-confirm flow.
  const [ciTopicSource, setCiTopicSource] = useState<SessionTopicSource | null>(null);
  // True once the student touches the topic/subject correction — the ONLY signal
  // that upgrades "inferred" to "confirmed" (provenance tag, not a new picker).
  const [topicTouched, setTopicTouched] = useState(false);
  // Whether THIS session's record was persisted (drives the honest "saved" copy).
  const [ciSaved, setCiSaved] = useState(false);
  // The 5th <ResultsScorecard> variant, opened on every completed grade.
  const [scorecardOpen, setScorecardOpen] = useState(false);
  // GRADING-JOBS-1 J2 — the paper's background grade (signed-in only): landed rows, an
  // interruption to offer back, and the limit the grade was sent with (for the remaining N).
  const ciJob = useGradingJob();
  const ciJobStore = useMemo(() => sessionJobStore("check-improve-paper"), []);
  // GRADING-SO-FAR-1 (review N4): read the job store once per progress update, not on every render.
  const ciJobSavedToAccount = useMemo(() => !!ciJob.progress && jobSavesToAccount(ciJobStore), [ciJob.progress, ciJobStore]);
  const ciLastLimitRef = useRef<number | null>(null);
  // TRIAL-PAPER-1 — the R the paper on screen was graded with (null = the whole paper).
  const [ciPaperLimit, setCiPaperLimit] = useState<number | null>(null);

  // ── OVERLAY RETURN (tutor⇄C&I overlay, build v1.1) — present only when hosted ──────
  // Build the just-graded SessionRecord IN-PROCESS with the SAME builder the persist path
  // uses, from whichever grade is on screen (whole-paper `wsResult` or single `result`),
  // mirroring EXACTLY the args the scorecard variant already computes. This record is handed
  // straight back to the tutor host — it is NOT re-persisted (C&I's own persist already
  // wrote the durable copy at grade time), so nothing about SessionRecord / the grader
  // changes. Returns undefined until a grade + code exist (defensive; then close = a bare
  // escape). `overlay`-gated end to end: never runs on a direct visit.
  const buildOverlayReturnRecord = (): SessionRecord | undefined => {
    if (!overlay || !user?.uid || !ciCode) return undefined;
    if (wsResult && confirmed) {
      return buildCheckImproveSessionRecord({
        code: ciCode,
        title: ciName ?? ciCode,
        subject: toSessionSubject(confirmed.subject),
        topicSlug: confirmed.topicSlug,
        topicSource: ciTopicSource ?? deriveTopicSource(confirmed.topicSlug, topicTouched),
        response: wsResult,
        uid: user.uid,
      });
    }
    if (result && resultCtx) {
      return buildCheckImproveSessionRecord({
        code: ciCode,
        title: ciName ?? ciCode,
        subject: toSessionSubject(resultCtx.subject),
        topicSlug: resultCtx.topicSlug,
        topicSource: ciTopicSource ?? deriveTopicSource(resultCtx.topicSlug, topicTouched),
        response: singleCheckToWorksheetResponse(result),
        uid: user.uid,
      });
    }
    return undefined;
  };
  // The SAME WorksheetGradeResponse `buildOverlayReturnRecord` fed to the builder as `.response`
  // — handed in-hand so the tutor composes the rich opener + returnedWork with no cloud re-read
  // (Option 2b). Kept in exact lock-step with the record above (same whole-paper-vs-single split,
  // same guards) so the response and the record never diverge. Read-only; not re-persisted.
  const buildOverlayReturnResponse = (): WorksheetGradeResponse | undefined => {
    if (!overlay || !user?.uid || !ciCode) return undefined;
    if (wsResult && confirmed) return wsResult;
    if (result && resultCtx) return singleCheckToWorksheetResponse(result);
    return undefined;
  };
  // The single close path for the overlay (the pinned ✕ AND the scorecard's "Back to your
  // tutor" both call this). Keyed off the page's OWN `scorecardOpen` (never a new signal,
  // §4.1): post-grade hands back the record + the in-memory question + the graded response;
  // pre-grade is a bare escape with no payload. The tutor NEVER grades (D-TUT-8) — it just
  // receives the numbers.
  const overlayReturn = () => {
    if (!overlay) return;
    if (scorecardOpen) {
      overlay.onClose(
        buildOverlayReturnRecord(),
        { text: typedQuestion, imageBase64: qImageBase64 },
        buildOverlayReturnResponse(),
      );
    } else {
      overlay.onClose();
    }
  };
  // Pinned close-bar chrome for the overlay-hosted page (inline styles: this file is
  // inline-styled throughout — the "no inline styles" rule is for NEW component files).
  const overlayCloseBarStyle: React.CSSProperties = {
    position: "sticky",
    top: 0,
    zIndex: 5,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px clamp(14px, 4vw, 24px)",
    background: "#fff",
    borderBottom: `1px solid ${BORDER}`,
  };
  const overlayCloseEyebrowStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    color: TEXT_MUTED,
  };
  const overlayCloseButtonStyle: React.CSSProperties = {
    border: "none",
    background: "none",
    padding: "2px 8px",
    fontSize: 22,
    lineHeight: 1,
    cursor: "pointer",
    color: TEXT_MUTED,
  };
  // "Your checked papers" — durable cross-device records + the overlay panel +
  // the read-only stored-scorecard reopen.
  const [ciRecords, setCiRecords] = useState<SessionRecord[]>([]);
  const [ciRecordsLoading, setCiRecordsLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  // "How it works" open state, controlled so the chevron can reflect it (this file is
  // inline-styles only — there is no CSS `details[open]` selector to lean on). `null`
  // = untouched, so it falls back to the first-run default (open when no papers yet);
  // once the student toggles, their choice sticks.
  const [howItWorksOpen, setHowItWorksOpen] = useState<boolean | null>(null);
  // ACTIVATION-2 E — on a phone it starts collapsed (the question box comes first); desktop keeps
  // the first-run default above (open when no papers yet).
  const howItWorksDefaultOpen = isDesktop && ciRecords.length === 0;
  const [reopen, setReopen] = useState<SessionRecord | null>(null);
  // TUTOR-MI-FIX-1 A3 - a My results row opens the graded result: the scorecard, and from it the graded
  // answer sheet ON the page (the card closes; the sheet stays until the student closes it).
  const [reopenReading, setReopenReading] = useState(false);
  // ABSORBED FROM THE RETIRED TWIN — and the reason matters. The two twins had
  // DRIFTED here, and the mobile one was AHEAD: it lazily loaded a re-opened paper's
  // per-question payload so the by-topic lens could render on re-open (C&I PR-2
  // item A/B), while this file never fetched it and silently showed no lens.
  // Converging on the desktop file wholesale would therefore have REGRESSED a
  // student on a phone. The richer path wins — honest-null until the payload
  // arrives, and `storedCheckImproveScorecardVariant` omits the lens when it is
  // absent rather than inventing one.
  const [reopenResponse, setReopenResponse] = useState<WorksheetGradeResponse | null>(null);
  // TUTOR-RETURN-SHEET-1 - the stored question texts (absent on an older payload) and the restored
  // card's graded-sheet download, gated by the same server lock as the card.
  const [reopenTexts, setReopenTexts] = useState<string[] | null>(null);
  // PDF-FEEDBACK-1: the re-opened card's download - busy, "page X of N", and the honest failure line (was a silent catch).
  // PDF-FEEDBACK-2: on a laptop / desktop the line is "Please try again." (no "use a laptop"); a phone keeps the phone wording.
  const pdfFailedLine = coarsePointer ? PDF_EXPORT_FAILED_LINE : PDF_EXPORT_FAILED_LINE_DESKTOP;
  const reopenPdf = usePdfDownload(pdfFailedLine);
  const reopenDownloading = reopenPdf.busy;
  const reopenSheetOpen =
    useDetailLock(
      reopen ? { kind: "check-improve", resultKey: reopen.id } : undefined,
      Boolean(reopen && reopenResponse && reopenResponse.results.some(isGradedQuestion)),
    ) === "open";

  const loadCiRecords = useCallback(async () => {
    try {
      const all = await getSessionRecordsFromCloud(user?.uid);
      setCiRecords(all.filter((r) => r.surface === "check-improve"));
    } catch {
      /* honest-degrade — the store already fell back to the local mirror */
    } finally {
      setCiRecordsLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    setCiRecordsLoading(true);
    void loadCiRecords();
  }, [loadCiRecords]);

  // QP-SCORECARD-2 C (law 6, Check & Improve) — the tutor's back arrow from a SAVED paper's
  // "Ask the tutor why I lost this mark" lands on `/check-improve?review=<paper code>`: reopen
  // THAT paper read-only through the page's existing reopen-by-record (`openReopen`, the same
  // one "Your checked papers" uses), ONCE, and strip the param with `replace`. The record is the
  // student's own (uid-scoped, local-first then cloud via `loadCiRecords`); an unreadable one, or
  // a signed-out / overlay visit, leaves the plain page, silently.
  const ciLocation = useLocation();

  // MOMENTS-1 — who sees Byte & Ziggy here (components/guide/moments). DISPLAY ONLY: nothing below
  // reads or changes a grade, a mark, a prompt or a mistake type, on either grading path.
  //   M4 / M5 (first session): a signed-in GUIDE-arm student with ZERO graded results on the
  //     SERVER's answer (`ciMomentGraded` below); never in the tutor overlay.
  //   M6 / M8 (problems): any signed-in GUIDE-arm student, every time.
  //   M9 (signed out): the free check opened from a shared link, public guide arm (device arm).
  const ciMomentUid = !freeCheck && user?.uid && !user.isLocalSession ? user.uid : null;
  // A result shown on this mount ends the first session here too (the zero-graded read is per mount).
  const [ciShownResultHere, setCiShownResultHere] = useState(false);
  useEffect(() => {
    if (status === "ready") setCiShownResultHere(true);
  }, [status]);
  // MOMENTS-1 (owner ruling, 22 Oct) — the SERVER's zero-graded answer, never the account-age guess
  // the answer box falls back to: a failed read stays "loading" → no moment. Guide arm only (it joins
  // the Start-here card's read; the control arm reads nothing new).
  const ciMomentGraded = useZeroGraded(!overlay && inGuideArm(ciMomentUid) ? ciMomentUid : null, { serverOnly: true });
  const ciFirstMoments = !overlay && !ciShownResultHere && firstSessionAudience(ciMomentUid, ciMomentGraded);
  const ciProblemMoments = inGuideArm(ciMomentUid);
  const ciSharedVisit = useMemo(() => cameFromSharedLink(ciLocation.search), [ciLocation.search]);
  const ciSharedMoment = usePublicMomentAudience(isFreeMode && !overlay && ciSharedVisit, true);
  const ciReviewCode = overlay ? null : new URLSearchParams(ciLocation.search).get(SCORECARD_REVIEW_PARAM);
  const ciReviewConsumedRef = useRef<string | null>(null);
  // CI-TUTOR-RETURN-1 - the tutor's way back must not give up early. The old effect marked the code
  // consumed and STRIPPED `?review` before it knew the paper existed, and it did not wait for sign-in: on
  // the remount `user` is still null for a moment, the records read comes back empty, and the miss was
  // silent and final (empty upload form, query gone). Now: wait for auth AND the records read, strip only
  // once the paper is found (or is honestly not findable), retry the read ONCE, and say so when it cannot
  // be reopened.
  const ciReviewRetryRef = useRef<string | null>(null);
  const [ciReviewRetried, setCiReviewRetried] = useState<string | null>(null);
  const [ciReviewMissed, setCiReviewMissed] = useState(false);
  useEffect(() => {
    if (!ciReviewCode || authLoading || ciRecordsLoading) return;
    if (ciReviewConsumedRef.current === ciReviewCode) return;
    const stripReview = () => {
      const sp = new URLSearchParams(ciLocation.search);
      sp.delete(SCORECARD_REVIEW_PARAM);
      const search = sp.toString();
      navigate({ pathname: ciLocation.pathname, search: search ? `?${search}` : "" }, { replace: true, state: ciLocation.state });
    };
    const uid = user?.uid && !user.isLocalSession ? user.uid : null;
    if (!uid) {
      // Signed out (auth has settled): nothing of theirs to reopen - the plain page, silently.
      ciReviewConsumedRef.current = ciReviewCode;
      stripReview();
      return;
    }
    const record = ciRecords.find((r) => r.id === ciReviewCode && recordBelongsToUid(r, uid));
    if (record) {
      ciReviewConsumedRef.current = ciReviewCode;
      stripReview();
      void openReopen(record);
      return;
    }
    if (ciReviewRetryRef.current !== ciReviewCode) {
      // Not there yet (the just-graded record may not have reached this read): read once more.
      ciReviewRetryRef.current = ciReviewCode;
      void loadCiRecords().finally(() => setCiReviewRetried(ciReviewCode));
      return;
    }
    if (ciReviewRetried !== ciReviewCode) return; // the retry read is still in flight
    ciReviewConsumedRef.current = ciReviewCode;
    stripReview();
    setCiReviewMissed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ciReviewCode, authLoading, ciRecordsLoading, ciRecords, ciReviewRetried, user?.uid, user?.isLocalSession]);

  // QP-SCORECARD-2 E2 — the student has something in progress here, so the Start-here FOCUSED
  // surface is not offered (the inline card is unaffected): a return-path / deep-link ticket, the
  // ACTIVATION-1 draft restore still pending or having restored work, a grade under way or
  // interrupted, a read paper, a saved-paper reopen, or any question / answer / image entered.
  const ciInProgress =
    returnTicket !== null ||
    // CI-SOFT-1: the draft restore only runs for a signed-in student (the effect above returns for
    // `!user`), so for a signed-out visitor it sits at "pending" for ever; that is NOT work in progress.
    (!!user && ciDraftCheck !== "none") ||
    status !== "idle" ||
    (detectedQuestions?.length ?? 0) > 0 ||
    !!ciJob.interrupted ||
    !!ciReviewCode ||
    reopen !== null ||
    question.trim() !== "" ||
    !!qImageBase64 ||
    textAnswer.trim() !== "" ||
    !!imageBase64;

  // CI-SOFT-1 — the sample-marking card for an ad arrival who has not checked an answer yet. While it
  // shows, Start-here is not rendered (one Byte per screen); once closed, Start-here comes back.
  const ciDemo = useCiDemoAudience({
    overlay: !!overlay,
    uid: ciMomentUid,
    freeMode: isFreeMode,
    inProgress: ciInProgress,
    resultSeen: ciShownResultHere || status !== "idle",
  });

  // ACT-FIRST-1 — the first-action card (the ladder) was shown to a signed-in student: why (server_zero | new_by_signal).
  useEffect(() => {
    if (ciDemo.show && ciDemo.reason) reportFirstActionShown("answer_checker", ciDemo.reason);
  }, [ciDemo.show, ciDemo.reason]);

  // HOME-LADDER-1b — Home's Byte left a one-shot "start the ladder" note. The page's inputs (auth, the
  // zero-graded read) are not settled at mount, so `startLadder()` is RETRIED as they settle, for up to
  // LADDER_ARRIVAL_WAIT_MS, and never falls through to focusing the question box meanwhile. On timeout the
  // page is simply as today's handover arrival leaves it. Read once at mount; the key is deleted at once.
  const [ladderPending, setLadderPending] = useState<boolean>(() => !overlay && peekCheckOneLadder());
  useEffect(() => {
    clearCheckOneLadder();
    if (!ladderPending) return;
    const t = setTimeout(() => setLadderPending(false), LADDER_ARRIVAL_WAIT_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- armed once per mount
  }, []);
  useEffect(() => {
    if (!ladderPending) return;
    if (ciDemo.startLadder()) {
      clearLadderMarker(); // the ladder has started from it
      setLadderPending(false);
    }
    // startLadder is a fresh closure each render; re-try only when what it reads changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ladderPending, ciMomentUid, ciInProgress, ciShownResultHere, status, isFreeMode, overlay]);

  // ── PART B: graded-solution download + read-on-screen (both C&I paths) ──
  // PDF-FEEDBACK-1: one download at a time, "page X of N" while it is made, PDF_EXPORT_FAILED_LINE when it cannot be.
  const livePdf = usePdfDownload(pdfFailedLine);
  // PDF-LIGHT-1: a grade (live or re-opened) on screen -> fetch the PDF engine when idle on a fast connection.
  usePdfPreload(result !== null || wsResult !== null || reopenResponse !== null);
  // DEPLOY-MIDTEST-1: an answer sheet picked / uploading / grading, or its result on screen -> hold the sitting guard + warm its chunks.
  useSittingGuard(imageBase64 !== null || status !== "idle" || detecting || result !== null || wsResult !== null);
  const downloading = livePdf.busy;
  const downloadError = livePdf.error;
  const [readProps, setReadProps] = useState<CheckImproveGradedPrintDocProps | null>(null);
  // ── PART A: which multi-question cards are expanded to show per-step working ──
  const [expandedQ, setExpandedQ] = useState<Record<number, boolean>>({});

  // CI-UPLOAD-Q-1: on the Upload tab the typed text (e.g. a ladder-seeded demo question the Type box no longer
  // shows) is NEVER sent or used - the uploaded paper alone is the question. The `question` state is kept so
  // switching back to Type restores what the student typed.
  const typedQuestion = questionTab === "type" ? question : "";
  const hasQuestion =
    questionTab === "type" ? question.trim().length > 0 : Boolean(qImageBase64);
  // Two or more questions were read from the upload → grade the whole paper.
  const isMultiQuestion = Boolean(detectedQuestions && detectedQuestions.length > 1);
  // FREECHECK-ONEQ-1: a signed-out free check marks ONLY the first question of a multi-question page.
  const freeOneQuestion = isFreeMode && isMultiQuestion && isFreeCheckOneQuestionEnabled();
  // GRADE-MARKS-1 (§13) — the single question is a detect-objective one: its marks chip is locked at 1.
  const singleObjectiveLocked = !isMultiQuestion && Boolean(detectedQuestions?.[0] && isLockedObjective(detectedQuestions[0]));
  const hasAnswer =
    tab === "upload" ? Boolean(imageBase64) : typedAnswerCounts(textAnswer);
  // SCORECARD-MI-1 (B1/D6) — what a single-question grade will send as the question: the typed
  // text, else the text read from the photo / PDF / QR upload. Empty → the student is asked to
  // type the question (the grader is never handed the chapter name instead of the question).
  const singleQuestionText = resolveCiQuestionText(typedQuestion, detectedQuestions);
  // Grade only after the question has been read + confirmed AND an answer exists.
  // Multi-question grading REQUIRES an uploaded answer sheet (image or PDF) — the
  // whole-paper grader reads the answers from that one upload.
  // SUBJECT-SCOPE-1 — the read placed EVERY question in a subject LazyTopper does not check (one
  // question, or a whole paper): nothing is graded (no grade request, so nothing charged or recorded).
  // A mixed paper grades: its other-subject rows are sent flagged and come back "Not checked", uncharged.
  const scope = scopeSplit(detectedQuestions);
  const scopeBlocked = Boolean(confirmed) && scope.allOutOfScope;
  const canGradeConfirmed =
    Boolean(confirmed) &&
    !scopeBlocked &&
    (isMultiQuestion ? Boolean(imageBase64) : hasAnswer && singleQuestionText.length > 0) &&
    status !== "loading";
  // AC-TYPED-1: an unread question no longer blocks Grade - the tap reads it first (see handleGradeTap).
  const canGradeUnread =
    !isAcTypedAutoreadDisabled() &&
    !confirmed &&
    hasQuestion &&
    (tab === "upload" ? Boolean(imageBase64) : typedAnswerCounts(textAnswer)) &&
    !detecting &&
    status !== "loading";
  const canGrade = canGradeConfirmed;
  const gradeEnabled = canGradeConfirmed || canGradeUnread;
  const [gradeAfterRead, setGradeAfterRead] = useState(false);
  const gradeHintText = gradeEnabled
    ? null
    : scopeBlocked
      ? `Only ${SUBJECTS_PHRASE} answers can be checked for now.`
      : gradeHint({
        confirmed: Boolean(confirmed),
        hasQuestion,
        hasAnswer,
        isMultiQuestion,
        questionCount: detectedQuestions?.length ?? 0,
        hasAnswerPhoto: Boolean(imageBase64),
        hasTypedAnswer: textAnswer.trim().length > 0,
        singleQuestionTextMissing: !singleQuestionText,
      });

  // UPLOAD-2 — the shared upload step for the ANSWER. A photo is cropped (optional),
  // turned upright and compressed BEFORE the guard, so a phone photo never meets a size
  // error; several photos (one per page) are assembled on the device into ONE PDF, which
  // /check-solution and /grade-worksheet both read natively. A PDF still meets the hard
  // wall. The guard itself is unchanged and still the ONE refusal on this input — it
  // just runs on what will actually be sent.
  const answerTray = usePageTray({
    check: (file) => checkUploadFile(file, "answers"),
    onPayload: (p) => {
      if (!p) {
        setImageBase64(null);
        setImageName("");
        return;
      }
      setAnswerFileError(null);
      setImageBase64(p.imageBase64);
      setImageMime(p.imageMimeType);
      setImageName(p.name);
    },
    onError: setAnswerFileError,
  });

  function handleFilesChosen(files: FileList | File[] | null) {
    // The answer's own picker / paste / camera starts over ("choose a different file");
    // the tray's "Add another page" is what appends.
    answerTray.addFiles(files, { replace: true });
  }

  function handleFileChosen(file: File) {
    handleFilesChosen([file]);
  }

  function clearImage() {
    answerTray.clear();
    setImageBase64(null);
    setImageName("");
    setAnswerFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // MIRROR 4 — paste, on BOTH cards. A desktop student who screenshotted their question
  // (Win+Shift+S) or answer can drop it straight in with Ctrl/Cmd+V, no save-then-upload
  // detour. It reuses the EXISTING file handlers, so checkUploadFile refuses a bad
  // type/size pasted file EXACTLY as a picked one — the guard is untouched. Text paste is
  // deliberately left alone: with no file on the clipboard we return WITHOUT
  // preventDefault, so pasting text into an EquationInput textarea behaves normally. Bound
  // at the CARD level: the `paste` event bubbles from whatever is focused inside, and the
  // focused card disambiguates which side the file belongs to — the one genuine upside of
  // two cards sharing one screen. Switches to the upload tab so the pasted file is visible
  // and gradeable (on the type tab, hasQuestion/hasAnswer read the textarea, not the file).
  function handleCardPaste(e: React.ClipboardEvent, target: "question" | "answer") {
    const file = e.clipboardData?.files?.[0];
    if (!file) return; // text / non-file paste — let the browser handle it normally
    e.preventDefault();
    if (target === "question") {
      setQuestionTab("upload");
      handleQuestionFile(file);
    } else {
      ciAnswerTouchedRef.current = true; // SHW-2
      setTab("upload");
      handleFileChosen(file);
    }
  }

  // Question photo → base64. Reading a new question invalidates any prior detection.
  // UPLOAD-2: through the same shared step as the answer — crop, upright, compress, then
  // the guard. "question" (not "answers"): the copy must name what THIS input wants.
  const questionTray = usePageTray({
    check: (file) => checkUploadFile(file, "question"),
    onPayload: (p) => {
      if (!p) {
        setQImageBase64(null);
        setQImageName("");
        clearDetection();
        return;
      }
      setQuestionFileError(null);
      setQImageBase64(p.imageBase64);
      setQImageMime(p.imageMimeType);
      setQImageName(p.name);
      clearDetection();
    },
    onError: setQuestionFileError,
  });

  function handleQuestionFiles(files: FileList | File[] | null) {
    questionTray.addFiles(files, { replace: true });
  }

  function handleQuestionFile(file: File) {
    handleQuestionFiles([file]);
  }

  function clearDetection() {
    // ONE-MINUTE-1: a new / edited question ends the ladder's typed step (no type_graded or photo CTA for an unrelated answer).
    setLadderTyped(false);
    setDetected(null);
    setConfirmed(null);
    setEditing(false);
    setDetectError(null);
    // A NEW question read starts a fresh session — drop the prior multi-question
    // detection, its grade, and its code (the next grade gets a new CI sequence).
    setDetectedQuestions(null);
    leaveMarkedPaper();
    setWsResult(null);
    previousPaperRef.current = null; // REVEAL-ANSWER-1: a new paper carries nothing from the last one
    setCiCode(null);
    // C&I PR-1: the fresh session also resets its nomenclature + provenance state.
    setCiName(null);
    setCiTopicSource(null);
    setTopicTouched(false);
    setCiSaved(false);
    setScorecardOpen(false);
  }

  // ACTIVATION-2 D — fill ONE real board question (Science / Maths alternating). The bank is
  // reached here, on the tap, through import(). Fills the box only: the student still reads,
  // answers and grades, so no check is used by the fill itself.
  async function tryBoardQuestion() {
    if (boardBusy) return;
    setBoardBusy(true);
    setBoardError(null);
    const subject = boardTurnRef.current % 2 === 0 ? "Science" : "Maths";
    boardTurnRef.current += 1;
    try {
      const { pickBoardTryQuestion } = await import("../../components/checkimprove/boardQuestionPick");
      // The rotation only varies the pick between visits; an elapsed (monotonic) reading is enough.
      const rotation = Math.floor(performance.now());
      const q = await pickBoardTryQuestion({ subject, exclude: boardSeenRef.current, rotation });
      if (!q) {
        setBoardError("We couldn't load a board question just now. Type or upload your own question.");
        return;
      }
      boardSeenRef.current.add(q.id);
      setQuestionTab("type");
      clearDetection();
      setQuestion(q.text);
      setBoardSource({ id: q.id, text: q.text, label: q.label });
    } catch {
      setBoardError("We couldn't load a board question just now. Type or upload your own question.");
    } finally {
      setBoardBusy(false);
    }
  }

  // CI-SOFT-1 — "Check my own answer" after a sample: fill the question exactly like "Try a board
  // question" (the row's text and its marks, the same provenance line), close the card for this tab,
  // put the answer on Type, and focus the answer box INSIDE the tap (flushSync commits the new tab
  // first, so iOS still raises the keyboard). Nothing is graded until the student taps Check.
  function ciDemoCheckOwn(pick: CiDemoOwnPick) {
    flushSync(() => {
      setQuestionTab("type");
      clearDetection();
      setQuestion(pick.text);
      setBoardSource({ id: pick.bankId, text: pick.text, label: pick.label });
      ciAnswerTouchedRef.current = true;
      setTab("type");
      ciDemo.close();
    });
    const box = answerCardRef.current?.querySelector<HTMLTextAreaElement>('textarea[aria-label="Type your answer"]');
    box?.focus({ preventScroll: true });
    box?.scrollIntoView?.({ behavior: "smooth", block: "center" });
  }

  // ONE-MINUTE-1 step 2 (TYPE) — the ladder hands on a 2-mark board question. Like "Check my own answer" it fills
  // the question, closes the card, puts the answer on Type and focuses the box inside the tap; UNLIKE it, the
  // "Read the question" detect call is skipped: `confirmed` is seeded from the bank row's own marks / subject / chapter
  // through the SAME builder the detect path uses (components/ciDemo/ladderGradeRequest.ts; its test asserts the grade
  // request is identical). Nothing is graded until the student taps Check.
  const [ladderTyped, setLadderTyped] = useState(false);
  // AD-LANDING-OFFER-1: the ladder MCQ was tapped in this view, so its verdict carries the buying block; the landing line steps aside.
  const [ladderAnsweredHere, setLadderAnsweredHere] = useState(false);
  const ladderGradedSent = useRef(false);
  // R4 — the typed answer was graded inside the ladder: one event, with the seconds since the ladder's tap step first showed.
  useEffect(() => {
    if (!ladderTyped || status !== "ready" || ladderGradedSent.current) return;
    ladderGradedSent.current = true;
    // Measured from the moment the ladder's tap step first showed (its own stopwatch), not from page load.
    const sec = secondsSinceLadderStart();
    trackOneMinute("one_min_type_graded", sec === null ? undefined : { seconds_since_ladder_start: sec });
  }, [ladderTyped, status]);
  function ciDemoLadderType(pick: CiDemoLadderPick) {
    const cd = seedConfirmedFromBank({ ...pick.seed });
    flushSync(() => {
      setQuestionTab("type");
      clearDetection();
      setQuestion(pick.text);
      setBoardSource({ id: pick.bankId, text: pick.text, label: pick.label });
      setDetected(cd);
      setConfirmed(cd);
      ciAnswerTouchedRef.current = true;
      setTab("type");
      setLadderTyped(true);
      ladderGradedSent.current = false;
      ciDemo.close();
    });
    funnelRef.current = { attempt: { tab: "type", text: pick.text.trim(), image: null }, sent: new Set() };
    trackFunnelStep("check_question_read");
    const box = answerCardRef.current?.querySelector<HTMLTextAreaElement>('textarea[aria-label="Type your answer"]');
    box?.focus({ preventScroll: true });
    box?.scrollIntoView?.({ behavior: "smooth", block: "center" });
  }

  // ONE-MINUTE-1 step 1 — the tap is a real MCQ attempt for a signed-in student (the Practice card's own door and
  // identity, so "Tried practice" counts it once); nothing is persisted signed out. No mistake type: a tap has no working.
  function ciLadderAnswered(a: LadderAnswer, meta?: { early: true }) {
    reportFirstActionTap("answer_checker");
    recordLadderTap(user, a);
    // SPEED-CI-2: a tap made before the card was in is recorded at once, but the landing line steps aside only once the
    // student's next tap has completed (ciLadderSettled): seconds after the tap it would shift the page under them.
    if (!meta?.early) setLadderAnsweredHere(true);
  }
  function ciLadderSettled() {
    setLadderAnsweredHere(true);
  }

  // FIVE-MORE-1 - "5 more like this": a ready Quick Practice set for the same chapter (signed out: via login, never a guest).
  function ciLadderMore(c: { subject: DesktopSubject; chapter: string }) {
    void launchMoreLikeThis({ navigate: (to) => navigate(to), signedIn: !!user, subject: c.subject, chapter: c.chapter });
  }

  // ONE-MINUTE-1 step 3 (PHOTO) — after the typed result: the existing Upload tab, nothing new behind it.
  function ciLadderPhoto() {
    resetToInput();
    flushSync(() => {
      ciAnswerTouchedRef.current = true;
      setTab("upload");
      setLadderTyped(false);
    });
    answerCardRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  // ACTIVATION-2 A — Start here's "Check one answer": focus the question box SYNCHRONOUSLY, inside
  // the tap (iOS raises the keyboard only for a focus made in the user gesture; the takeover has
  // released its focus trap and will not restore focus over the box), then smooth-scroll the card
  // in once the takeover's scroll lock is gone. If the box is not mounted yet (upload tab), it is
  // focused on the next tick instead.
  const focusQuestionBox = useCallback(() => {
    const box = () =>
      questionCardRef.current?.querySelector<HTMLTextAreaElement>('textarea[aria-label="Type the question"]') ?? null;
    const now = box();
    now?.focus({ preventScroll: true });
    setQuestionTab("type");
    window.setTimeout(() => {
      questionCardRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      if (!now) box()?.focus({ preventScroll: true });
    }, 0);
  }, []);

  // Read the question ALONE (one deliberate, cheap call) → show the detected chip.
  async function handleReadQuestion() {
    if (detecting) return;
    const q = typedQuestion.trim();
    if (questionTab === "type" && !q) return;
    if (questionTab === "upload" && !qImageBase64) return;
    setDetecting(true);
    setDetectError(null);
    setDetectPartialCount(null);
    setDetectLimit(null);
    try {
      const detectReq = {
        question: q || undefined,
        ...(questionTab === "upload" && qImageBase64
          ? { imageBase64: qImageBase64, imageMimeType: qImageMime }
          : {}),
        topicVocabulary: CANONICAL_TOPIC_VOCAB,
        // MCQ-KEY-TRUST-1 — ask detect where each MCQ key came from ("printed" | "derived"), so a key
        // it worked out never overrides the grader (detectedKeyFields). Paid reads only: the free
        // check never sends a key, and its request shape is fixed [FU-B15-FREECHECK-V2].
        ...(freeCallOpts ? {} : { keySource: true }),
        // GRADE-MARKS-1 — a question with no printed mark takes its section header's mark (carried
        // across page breaks) before any guess. Paid reads only, like keySource: the free check's
        // request shape is fixed.
        ...(freeCallOpts ? {} : { sectionMarks: true }),
      };
      const d = await detectQuestion(detectReq, freeCallOpts);
      if (!d || d.ok === false) {
        setDetectError(d?.error ?? "We couldn't read the question — please try again.");
        return;
      }
      // GRADE-MARKS-1 (§13, S1) — an objective question that PRINTS its options (detect's
      // `offersOptions`, the server's own test) is a 1-mark, 0-or-full question: shown, totalled and SENT
      // as 1 on the single chip and the whole-paper editor alike (the server forces the same). Any other
      // detect-objective question keeps its read marks and stays editable (sendAsObjective).
      const readQs = d.questions?.map((x) => (isLockedObjective(x) && x.marks !== 1 ? { ...x, marks: 1 } : x));
      const cd0 = buildConfirmedDetection(d, q || d.questions?.[0]?.questionText);
      const cd = (readQs?.length ?? 0) <= 1 && readQs?.[0] && isLockedObjective(readQs[0]) ? { ...cd0, marks: 1 } : cd0;
      setDetected(cd);
      setConfirmed(cd);
      const image = questionTab === "upload" ? qImageBase64 : null;
      const prev = funnelRef.current.attempt;
      if (!prev || prev.tab !== questionTab || prev.text !== q || prev.image !== image) {
        funnelRef.current = { attempt: { tab: questionTab, text: q, image }, sent: new Set() };
      }
      trackFunnelStep("check_question_read");
      setEditing(false);
      // A fresh read = a fresh, untouched detection (provenance starts "inferred").
      setTopicTouched(false);
      // Multi-question: keep every detected question. A single-item (or absent)
      // array leaves the existing single-question flow exactly as before.
      setDetectedQuestions(readQs && readQs.length > 0 ? readQs : null);
      // CI-READ-TOPICS-1 — a paid whole-paper read looks up each question's own chapter now, while
      // the student adds the answer sheet. The free check keeps its fixed request shape (one graded
      // question; its chapter is read at grade time, as before).
      if (!freeCallOpts && readQs && readQs.length > 1) {
        const sig = questionSetSignature(readQs);
        const promise = resolvePerQuestionGradeTopics(
          readQs.map((x) => ({ questionNumber: x.questionNumber, questionText: x.questionText })),
          CANONICAL_TOPIC_VOCAB,
        );
        readTopicsRef.current = { sig, promise };
        setReadTopics({ sig, topics: null });
        void promise.then(
          (topics) => { if (readTopicsRef.current?.sig === sig) setReadTopics({ sig, topics }); },
          () => { if (readTopicsRef.current?.sig === sig) setReadTopics({ sig, topics: [] }); },
        );
      } else {
        readTopicsRef.current = null;
        setReadTopics(null);
      }
      // FU-CI-TYPEFIRST-MULTI: a WHOLE PAPER grades from the answer PHOTO, so a type-first default
      // (SHW-2) moves to "Upload image" - never when the student picked a tab or typed an answer.
      if ((d.questions?.length ?? 0) > 1 && tab === "type" && !ciAnswerTouchedRef.current && textAnswer.trim().length === 0) {
        setTab("upload");
      }
      // UPLOAD-READ-1: a cut-off read keeps every complete question and says how many it got.
      setDetectPartialCount(d.partial === true && d.questions && d.questions.length > 0 ? d.questions.length : null);
    } catch (e) {
      const refused = freeRefusalFor(e);
      // ALL-AI-METERING-1: a detection limit is the limit panel, never "we couldn't read".
      const limit = refused ? null : limitFromAiRefusal(readFairUseLimit(e), "checks", fairUse.snapshot);
      if (refused) setFreeRefusal(refused);
      else if (limit) setDetectLimit(limit);
      // ALL-AI-METERING-1: a signed-in free student's detection 402 reads the server's own plain copy.
      else if (isPremiumRequiredError(e)) setDetectError(e.message);
      else setDetectError("We couldn't read the question — please try again.");
    } finally {
      setDetecting(false);
    }
  }

  // Constrained corrections — topic stays a canonical key; marks 1–6; subject
  // toggle CLEARS the topic ("(no specific topic)" - TOPIC-FIX-1: it used to seed the subject's FIRST chapter, a
  // guess the student never made, filed as their weak area). A corrected mark is flagged marksSource "user".
  function correctSubject(next: DesktopSubject) {
    setConfirmed((c) => (c ? withSubjectCorrected(c, next) : c));
    setTopicTouched(true); // provenance tag: the student engaged the topic (C&I PR-1)
  }
  // SUBJECT-SCOPE-1 (review B1) — the read said "another subject" but the student says it IS Maths / Science:
  // clear that question's flag (it is then graded, and charged, exactly like any other) and, when nothing on
  // the read was in scope before, file the check under the subject the student named.
  function checkAnyway(index: number, subject: DesktopSubject) {
    const wasAllOut = scope.allOutOfScope;
    setDetectedQuestions((qs) =>
      qs ? qs.map((q, i) => (i === index ? { ...q, outOfScope: undefined, otherSubject: undefined } : q)) : qs,
    );
    if (wasAllOut) {
      setConfirmed((c) => (c ? withSubjectCorrected(c, subject) : c));
      setTopicTouched(true);
    }
  }
  function correctTopic(slug: string) {
    const t = CANONICAL_TOPIC_VOCAB.find((x) => x.slug === slug);
    setConfirmed((c) =>
      c
        ? {
            ...c,
            topicSlug: t?.slug ?? "",
            topicName: t?.name ?? "",
            subject: (t?.subject as DesktopSubject) ?? c.subject,
          }
        : c,
    );
    setTopicTouched(true); // provenance tag: confirmed/corrected by the student (C&I PR-1)
  }
  function correctMarks(m: number) {
    if (singleObjectiveLocked) return; // §13: an MCQ that prints its options stays at 1 mark
    setConfirmed((c) => (c ? { ...c, marks: clampDetectedMarks(m), marksSource: "user", readMarksSource: c.readMarksSource ?? c.marksSource } : c));
  }
  // GRADE-MARKS-1 — the whole-paper confirm step: a student's correction of one question's marks.
  // `detectedQuestions` IS what the grade request sends (q.marks), so the edit is what is graded.
  function correctPaperMarks(index: number, marks: number) {
    setDetectedQuestions((qs) =>
      // §13: an MCQ that prints its options is never re-marked here (the editor shows it read-only).
      qs ? qs.map((q, i) => (i === index && !isLockedObjective(q) ? { ...q, marks, marksSource: "user" as const, readMarksSource: q.readMarksSource ?? q.marksSource } : q)) : qs,
    );
  }

  function resetToInput() {
    leaveMarkedPaper();
    setStatus("idle");
    setGradeStage(null);
    setErrorMessage(null);
    setResult(null);
    setResultCtx(null);
    setSaveStatus("idle");
    // REVEAL-ANSWER-1: the paper on screen, kept so a re-check of the SAME paper can carry a revealed question's worked solution.
    if (wsResult && ciCode) previousPaperRef.current = { code: ciCode, response: wsResult };
    // Drop the multi-question grade but KEEP ciCode/detectedQuestions so a re-grade
    // of the SAME session reuses the same code + stable MI ids (dedup). A brand-new
    // question (clearDetection) is what resets the code.
    setWsResult(null);
    // Clear the graded-solution download/read state for the next grade.
    setReadProps(null);
    livePdf.clearError();
    setExpandedQ({});
    // C&I PR-1: never carry an open scorecard back to the input view. The session
    // nomenclature/provenance state stays (same-session re-grade reuses the code).
    setScorecardOpen(false);
  }

  // ── PART B helpers: build the branded graded-solution props (single OR multi),
  // then download it as a PDF or reveal it on screen. BOTH paths feed the SAME
  // <CheckImproveGradedPrintDoc> and the SAME worksheet PDF-export core, so the
  // two stay consistent (a bridge toward the Universal <ResultsScorecard>). The
  // grade shown is a snapshot of what is already on screen — never a re-grade.
  function buildSinglePrintProps(): CheckImproveGradedPrintDocProps | null {
    if (!result || !resultCtx) return null;
    // The durable code is minted at grade time now (C&I PR-1) — by the time this
    // sheet is built, ciCode is always frozen; "CI" is the same defensive fallback
    // the multi sheet uses.
    const code = ciCode ?? "CI";
    const ms = result.mistakeSummary ?? { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
    const shownCounts = effectiveTypeCounts({ ...result, mistakeSummary: ms });
    const singleGraded = isGradedQuestion(result);
    return {
      code,
      name: `${resultCtx.topicName || resultCtx.subject} · Answer Checker`,
      metaLine: `Answer Checker · ${resultCtx.marks} mark${resultCtx.marks === 1 ? "" : "s"}`,
      questions: [
        {
          questionText: resultCtx.question,
          totalMarks: result.totalMarks,
          marksAwarded: result.marksAwarded,
          couldNotRead: false,
          annotatedSteps: result.annotatedSteps,
          mistakeSummary: result.mistakeSummary,
          teacherNote: result.teacherNote,
          objective: result.objective,
          ...v2GradeFields(result),
          // GRADED-SHEET-V2 — the full worked solution the result already carries prints on the sheet too.
          ...(result.modelSolution ? { modelSolution: result.modelSolution } : {}),
        },
      ],
      gradedMarksAwarded: singleGraded ? result.marksAwarded : 0,
      gradedMarksTotal: singleGraded ? result.totalMarks : 0,
      pendingCount: singleGraded ? 0 : 1,
      coaching: buildCiCoaching({
        gradedMarksAwarded: singleGraded ? result.marksAwarded : 0,
        gradedMarksTotal: singleGraded ? result.totalMarks : 0,
        counts: shownCounts,
        // PR-2 (B7) — in marks when the grade carries them.
        marks: questionMarksLost(result),
        notAttemptedCount: isQuestionNotAttempted(result) ? 1 : 0,
        mismatchCount: gradeStateOf(result) === "answer-mismatch" ? 1 : 0,
        notGradedCount: gradeStateOf(result) === "not-graded" ? 1 : 0,
        pendingCount: singleGraded ? 0 : 1,
      }),
    };
  }

  function buildMultiPrintProps(): CheckImproveGradedPrintDocProps | null {
    if (!wsResult) return null;
    const ws = wsResult;
    const code = ciCode ?? "CI";
    const questions: CiGradedQuestion[] = ws.results.map((g, gi) => ({
      qNumber: g.qNumber,
      // OR-LIVE L1 — by occurrence, so two questions printed "Q5" keep their own text.
      questionText: detectedTextForResult(detectedQuestions, ws.results, gi),
      totalMarks: g.totalMarks,
      marksAwarded: g.marksAwarded,
      couldNotRead: g.couldNotRead,
      annotatedSteps: g.annotatedSteps,
      mistakeSummary: g.mistakeSummary,
      teacherNote: g.teacherNote,
      objective: g.objective,
      ...v2GradeFields(g),
      ...(g.modelSolution ? { modelSolution: g.modelSolution } : {}),
      ...(g.revealedAnswer === true ? { revealedAnswer: true as const } : {}),
    }));
    // PR-2 (B7) — a v2 paper's coaching speaks in MARKS through the one coaching function.
    const pm = paperMarksLost(ws.results);
    return {
      code,
      name: `${ciPaperMixLabel(ws) || confirmed?.topicName || confirmed?.subject || "Answer Checker"} · Answer Checker paper`,
      metaLine: `Answer Checker · ${ws.totalQuestions} question${ws.totalQuestions === 1 ? "" : "s"} · ${ws.worksheetTotalMarks} marks`,
      questions,
      gradedMarksAwarded: ws.gradedMarksAwarded,
      gradedMarksTotal: ws.gradedMarksTotal,
      pendingCount: ws.pendingCount,
      coaching: buildCiCoaching({
        gradedMarksAwarded: ws.gradedMarksAwarded,
        gradedMarksTotal: ws.gradedMarksTotal,
        // H2 (GA-14 / GA-32) — superseded by owner ruling 2026-10-05 (taxonomy and wording): the
        // pre-ruling two-bucket split (conceptual + calculation / silly + presentation) is gone.
        // The paper's counts — and on a v2 paper its marks — go through the ONE coaching
        // function, which names the owner's three groups (lib/mistakeDisplay).
        counts: effectivePaperCounts(ws.results),
        ...(pm ? { marks: pm.byType, paperMarks: pm } : {}),
        notAttemptedCount: ws.results.filter((g) => isQuestionNotAttempted(g)).length,
        mismatchCount: ws.results.filter((g) => gradeStateOf(g) === "answer-mismatch").length,
        notGradedCount: pendingBreakdown(ws.results, ws.pendingCount).notGraded,
        outOfScopeCount: pendingBreakdown(ws.results, ws.pendingCount).outOfScope,
        pendingCount: ws.pendingCount,
      }),
    };
  }

  // TUTOR-RETURN-SHEET-1 - the graded sheet of a RESTORED card (after a tutor trip), from the stored
  // record + payload only. A snapshot of the stored grade, never a re-grade. A paper saved before the
  // question texts were stored prints each question as "Question text not saved for this older paper".
  function buildReopenPrintProps(): CheckImproveGradedPrintDocProps | null {
    // IQ-RESULTS-2 - the ONE stored-result builder (CheckImproveGradedPrintDoc), shared with
    // Important Questions' "My results"; moved there verbatim from here.
    if (!reopen) return null;
    return storedCheckImprovePrintProps({ code: reopen.id, name: reopen.title, response: reopenResponse, questionTexts: reopenTexts });
  }
  async function downloadReopenSheet() {
    const props = buildReopenPrintProps();
    if (!props) return;
    await reopenPdf.run(async (onProgress) => {
      const { exportGradedCheckImprovePdf } = await import("../../components/worksheet/worksheetPdfExport");
      await exportGradedCheckImprovePdf(props, { onProgress });
    });
  }

  // Download the branded graded-solution PDF. Never blocks the shown grade: a
  // failure only surfaces a small inline notice.
  async function downloadGraded(props: CheckImproveGradedPrintDocProps | null) {
    if (!props) return;
    await livePdf.run(async (onProgress) => {
      const { exportGradedCheckImprovePdf } = await import("../../components/worksheet/worksheetPdfExport");
      await exportGradedCheckImprovePdf(props, { onProgress });
    });
  }

  // Toggle the on-screen "Read" view of the same branded graded solution. `build`
  // is invoked OUTSIDE the state updater (it may setCiCode) so the updater stays
  // pure and StrictMode's double-invoke can't run it twice.
  function toggleRead(build: () => CheckImproveGradedPrintDocProps | null) {
    if (readProps) {
      setReadProps(null);
      return;
    }
    setReadProps(build());
  }

  async function persistMistakeLog(
    ctx: GradedContext,
    graded: CheckSolutionResponse,
  ) {
    setSaveStatus("saving");
    // Recording is DECOUPLED from the shown grade: the grade is already on screen
    // (setResult ran before this fire-and-forget call), so a persistence failure must
    // only downgrade the save status — never surface a grading error, and never leave
    // the status stuck on "saving" via an unhandled rejection.
    try {
      const rec = await recordMistake(user, graded, {
        subject: ctx.subject,
        topic: ctx.topicName,
        topicKey: ctx.topicSlug, // canonical slug → aligns the weak-area bridge
        question: ctx.question,
        // SCORECARD-MI-1 (D5) — stable identity: this session + this question. A re-grade of
        // the same answer replaces its entry; it never adds a second.
        surface: "check-improve",
        submissionId: ctx.sessionCode,
      });
      // Score-twin: persist the graded score as an attempt (feeds the Me
      // scorecard / accuracy). Every graded answer, including full marks. Carries the
      // detect-then-confirm telemetry (mark-scale source + any student override).
      recordAttempt(user, {
        subject: ctx.subject,
        topic: ctx.topicName,
        topicKey: ctx.topicSlug,
        question: ctx.question,
        marksScored: graded.marksAwarded,
        marksAvailable: graded.totalMarks,
        mode: "graded",
        marksSource: ctx.marksSource ?? undefined,
        detectionOverride: ctx.detectionOverride,
        // H1 — the SAME submission identity as the MI entry: a re-grade replaces this attempt.
        surface: "check-improve",
        submissionId: ctx.sessionCode,
        grade: graded,
      });
      switch (rec.outcome) {
        case "logged":
        case "duplicate":
        case "skipped-clean":
        case "skipped-not-attempted":
          setSaveStatus("saved");
          break;
        case "skipped-no-user":
        case "skipped-local":
          setSaveStatus("no-user");
          break;
        default:
          setSaveStatus("save-failed");
      }
    } catch (e) {
      console.warn("[check-improve] MI recording failed (grade preserved):", e);
      setSaveStatus("save-failed");
    }
  }

  // Multi-question grade: grade the WHOLE detected paper in one structured call
  // (the surface-agnostic worksheet grader), then fan each legible result through
  // Mistake Intelligence exactly as the worksheet grade loop does.
  /**
   * MARK-ON-PHOTO-1 (owner, 25 Nov 2026) — grade ONE question of the paper on screen from the part of the photo the
   * student pointed to, and slot it back into the same paper. Sent as that question's own answer image (the per-question
   * upload transport), so the grader is never asked to find a number. A grade that does not come back graded changes
   * nothing. The paper record is re-written under the SAME code and the question's MI entry keeps its stable id, so
   * nothing is counted twice.
   */
  async function submitMarkedAnswer(image: { imageBase64: string; imageMimeType: string }) {
    const gi = markIndex;
    if (gi === null || !wsResult || !confirmed || !ciCode || !detectedQuestions || isFreeMode) return;
    const row = wsResult.results[gi];
    const dq = detectedItemForResult(detectedQuestions, wsResult.results, gi);
    if (!row || !dq) return;
    setMarkBusy(true);
    setMarkError(null);
    // The paper this mark belongs to: if the student leaves it while the mark is in flight, the reply still saves
    // (the grade is real) but never puts the old paper back on screen.
    const paperToken = ++markPaperSeq.current;
    const stillShowing = () => markPaperSeq.current === paperToken;
    try {
      const q0 = sendAsObjective(dq) ? dq : { ...dq, objective: false };
      const response = await gradeWorksheet({
        worksheetId: `ci:${ciCode}:mark:${gi}`,
        subject: confirmed.subject,
        questions: [{
          qNumber: dq.questionNumber,
          marks: dq.marks,
          topic: confirmed.topicName || undefined,
          topicLabel: confirmed.topicName || undefined,
          questionText: dq.questionText,
          objective: q0.objective === true,
          ...detectedKeyFields(dq, false),
        }],
        uploads: [{ qNumber: dq.questionNumber, imageBase64: image.imageBase64, imageMimeType: image.imageMimeType }],
        // The paper's mark pass (owner ruling 25 Nov): the mark rides this paper's weekly slot, not a new one.
      }, wsResult.markPass ? { ...CI_GRADE_CALL, markPass: wsResult.markPass, markQ: dq.questionNumber } : CI_GRADE_CALL);
      const one = response && response.ok !== false && response.results?.[0] ? withEffectiveCounts(response).results[0] : null;
      if (!one || !isGradedQuestion(one)) {
        if (stillShowing()) setMarkError("We still couldn't mark this answer from that part of the photo. Try a tighter box, or a clearer photo of just this answer.");
        return;
      }
      const merged = mergeMarkedRow(wsResult, gi, one);
      fairUse.noteGraded();
      if (stillShowing()) {
        setWsResult(merged);
        setMarkIndex(null);
        setReadProps(null); // the "Read on screen" sheet was built from the paper before this mark
      }
      const paperMixed = isMixedPaper(merged.results);
      const mixLabel = ciPaperMixLabel(merged);
      // TUTOR-RETURN-SHEET-1 - the payload write replaces the saved copy whole, so the question texts ride it again.
      noteSessionQuestionTexts(
        `ci:${ciCode}`,
        boundedQuestionTexts(merged.results.map((_, i) => detectedTextForResult(detectedQuestions, merged.results, i))),
      );
      const persistOutcome = persistCheckImproveSession({
        user,
        code: ciCode,
        title: mixLabel ? `${mixLabel} · ${ciCode}` : ciName ?? `Answer Checker · ${ciCode}`,
        subject: toSessionSubject(confirmed.subject),
        topicSlug: paperMixed ? "" : confirmed.topicSlug,
        topicSource: paperMixed ? "mixed" : ciTopicSource ?? deriveTopicSource(confirmed.topicSlug, topicTouched),
        response: merged,
        path: "multi",
      });
      if (persistOutcome === "recorded") void loadCiRecords();
      if (stillShowing() && persistOutcome === "recorded") setCiSaved(true);
      try {
        const filing = { subject: confirmed.subject, topicName: confirmed.topicName, topicSlug: confirmed.topicSlug };
        await recordCiQuestion(merged.results[gi], gi, merged.results, ciQuestionIds(ciCode, merged.results), ciCode, filing, paperMixed);
      } catch (e) {
        console.warn("[check-improve] MI record for a marked answer failed (grade preserved):", e);
      }
    } catch (e) {
      if (!stillShowing()) return;
      // A refusal is told in the dialog, in its own words — never "try again" for something a retry cannot fix.
      // A fair-use limit shows the calm limit panel inside the dialog (fairUse.limit); a paid-access refusal reads the
      // server's own plain sentence, as the detection step on this page does.
      if (await fairUse.handleRefusal(e)) return;
      if (isPremiumRequiredError(e) || isTrialLimitRefusal(e)) {
        setMarkError(e instanceof Error && e.message ? e.message : "Marking this answer needs a pass that includes the Answer Checker.");
        return;
      }
      if (e instanceof Error && e.name === "SignInAgainError") {
        setMarkError(e.message);
        return;
      }
      setMarkError(e instanceof Error && (e.name === "GradingNetworkError" || e.name === "UploadTooLargeError" || e.message === MARK_LIMIT_COPY) ? e.message : "Marking didn't go through — please try again.");
    } finally {
      if (stillShowing()) setMarkBusy(false);
    }
  }

  /**
   * REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — the student confirmed "I didn't answer this — show the answer" on question
   * `gi` of the paper on screen. Recorded on the server first (paper `ci:<code>`), then the row is "Not attempted · 0" with its
   * stored worked solution, and the paper is re-saved under the same code. No MI entry (not a mistake), never a charge.
   */
  async function revealCiAnswer(gi: number) {
    if (revealBusy || !wsResult || !confirmed || !ciCode || !detectedQuestions || isFreeMode || !user?.uid || user.isLocalSession) return;
    setRevealBusy(true);
    setRevealError(null);
    try {
      const paperMixed = isMixedPaper(wsResult.results);
      const mixLabel = ciPaperMixLabel(wsResult);
      const texts = boundedQuestionTexts(wsResult.results.map((_, i) => detectedTextForResult(detectedQuestions, wsResult.results, i)));
      const out = await revealCheckImproveQuestion({
        user,
        code: ciCode,
        title: mixLabel ? `${mixLabel} · ${ciCode}` : ciName ?? `Answer Checker · ${ciCode}`,
        subject: toSessionSubject(confirmed.subject),
        topicSlug: paperMixed ? "" : confirmed.topicSlug,
        topicSource: paperMixed ? "mixed" : ciTopicSource ?? deriveTopicSource(confirmed.topicSlug, topicTouched),
        response: wsResult,
        index: gi,
        questionText: detectedTextForResult(detectedQuestions, wsResult.results, gi),
        questionTexts: texts,
      });
      if (out.kind === "failed") {
        setRevealError(out.message);
        return;
      }
      setWsResult(out.response);
      setReadProps(null); // the "Read on screen" sheet was built from the paper before this reveal
      if (out.persisted === "recorded") {
        void loadCiRecords();
        setCiSaved(true);
      }
    } finally {
      setRevealBusy(false);
    }
  }

  /** REVEAL-ANSWER-1 — the same, on a paper re-opened from My results (weeks later included). */
  async function revealReopenAnswer(gi: number) {
    if (revealBusy || !reopen || !reopenResponse || isFreeMode || !user?.uid || user.isLocalSession) return;
    setRevealBusy(true);
    setRevealError(null);
    try {
      const out = await revealCheckImproveQuestion({
        user,
        code: reopen.id,
        title: reopen.title,
        subject: reopen.subject,
        topicSlug: reopen.topicKeys.length === 1 ? reopen.topicKeys[0] : "",
        topicSource: reopen.topicSource ?? (reopen.topicKeys.length === 1 ? "inferred" : "mixed"),
        response: reopenResponse,
        index: gi,
        questionText: reopenTexts?.[gi] ?? null,
        questionTexts: reopenTexts ? [...reopenTexts] : null,
      });
      if (out.kind === "failed") {
        setRevealError(out.message);
        return;
      }
      setReopenResponse(out.response);
      if (out.persisted === "recorded") void loadCiRecords();
    } finally {
      setRevealBusy(false);
    }
  }

  /** ONE graded C&I paper question → the MI front door + its score twin. Returns whether the
   *  front door took it (the save-status signal). Shared by a finished grade and, J2b (D30-2),
   *  by the FINAL graded rows of an interrupted background grade. */
  async function recordCiQuestion(
    g: WorksheetGradeResponse["results"][number],
    gi: number,
    results: WorksheetGradeResponse["results"],
    questionIds: string[],
    sessionCode: string,
    paperFilingArg: { subject: ConfirmedDetection["subject"]; topicName: string; topicSlug: string },
    paperMixedArg: boolean,
  ): Promise<boolean> {
    if (!detectedQuestions) return false;
      if (g.couldNotRead) return false;
      // MISSING-PAGE-1: "Not attempted · 0" (not found on the pages) — never MI, never an attempt.
      if (isNotFoundNotAttempted(g)) return false;
      // PR-2 — an answer that was not graded (option unread, or it does not match its
      // question) records nothing anywhere: no MI entry, no attempt (owner addendum).
      if (!isGradedQuestion(g)) return false;
      // REVEAL-ANSWER-1 — a question the student chose to see the answer to is not a mistake and not an attempt.
      if (isRevealedRow(g)) return false;
      const csr = multiQuestionToCsr(g);
      const questionId = questionIds[gi];
      // OR-LIVE L1 — the text of THIS question (two questions printed "Q5" keep their own).
      const qText =
        detectedTextForResult(detectedQuestions, results, gi) ||
        `${sessionCode} · Q${g.qNumber}`;
      // B2 (GA-16) — this question's OWN subject and chapter, never the first question's.
      const filing = perQuestionFiling(g, paperFilingArg, paperMixedArg);
      // eslint-disable-next-line no-await-in-loop
      const rec = await recordMistake(user, csr, {
        subject: filing.subject,
        topic: filing.topicName,
        topicKey: filing.topicSlug,
        question: qText,
        questionId,
        surface: "check-improve",
        submissionId: sessionCode,
      });
      recordAttempt(user, {
        subject: filing.subject,
        topic: filing.topicName,
        topicKey: filing.topicSlug,
        question: qText,
        questionId,
        marksScored: csr.marksAwarded,
        marksAvailable: csr.totalMarks,
        mode: "graded",
        // H1 — the same submission identity as the MI entry above.
        surface: "check-improve",
        submissionId: sessionCode,
        grade: csr,
      });
      return (
        rec.outcome === "logged" ||
        rec.outcome === "duplicate" ||
        rec.outcome === "skipped-clean" ||
        rec.outcome === "skipped-not-attempted"
      );
  }

  async function gradeMultiQuestion(
    limitTo: number | null = null,
    mode: { resume?: boolean; continueFrom?: GradingJobInterruptedError } = {},
  ) {
    // J2: a resume after a reload polls the stored job — it needs no file (it never re-sends).
    if (!confirmed || !detectedQuestions || (!imageBase64 && !mode.resume)) return;
    setErrorMessage(null);
    fairUse.clearLimit();
    setConnectionDropped(false);
    setStatus("loading");
    setGradeStage(null);
    setSaveStatus("idle");
    ciLastLimitRef.current = limitTo;
    setCiPaperLimit(limitTo);
    if (!mode.continueFrom) ciJob.reset();
    // FAIR-USE-UI-1 (UI2): the student agreed to "we'll mark the first R" - EXACTLY the
    // first R questions of the paper, in its own order, are sent. Null = all, as before.
    // FREECHECK-ONEQ-1: a free check's one question is the first GRADABLE row (the server's rule), not row 0.
    // SUBJECT-SCOPE-1: "the first R" are the first R IN-SCOPE questions; other-subject rows ride along flagged
    // (never graded or charged; the server returns them "Not checked").
    const firstRInScope = limitTo !== null ? new Set(detectedQuestions.filter((q) => q.outOfScope !== true).slice(0, limitTo)) : null;
    const questionsToGrade =
      limitTo !== null
        ? isFreeMode && limitTo === 1
          ? [detectedQuestions[firstGradableQuestionIndex(detectedQuestions)]]
          : detectedQuestions.filter((q) => q.outOfScope === true || firstRInScope?.has(q))
        : detectedQuestions;

    // One code per session; reuse it if this session was already graded once. The code is the
    // submission half of each question's stable MI identity, so a re-grade REPLACES those
    // entries (SCORECARD-MI-1, D5) instead of adding new ones.
    // Minted DURABLY (cross-device record count) — the retired device-local
    // localStorage sequence collided across devices (C&I PR-1).
    const sessionSubject = toSessionSubject(confirmed.subject);
    let sessionCode = ciCode;
    let sessionTitle = ciName;
    if (!sessionCode) {
      const nomen = await ensureCheckImproveSessionCode(
        sessionSubject,
        confirmed.topicSlug,
        confirmed.topicName,
        user,
      );
      sessionCode = nomen.code;
      sessionTitle = nomen.name;
      setCiCode(nomen.code);
      setCiName(nomen.name);
    }

    // CI-READ-TOPICS-1 — reuse the chapters looked up at "Read the question" for this SAME question set (never for a different
    // paper); otherwise look them up, as before.
    const preTopics = !freeCallOpts && readTopicsRef.current && readTopicsRef.current.sig === questionSetSignature(detectedQuestions)
      ? readTopicsRef.current.promise
      : null;
    const lookUpTopics = (): Promise<PerQuestionTopic[]> =>
      preTopics
        ? preTopics.catch(() => [] as PerQuestionTopic[])
        : resolvePerQuestionGradeTopics(
          questionsToGrade.map((q) => ({ questionNumber: q.questionNumber, questionText: q.questionText })),
          CANONICAL_TOPIC_VOCAB,
          freeCallOpts,
        );
    // DURABLE-CI-1 (owner ruling 10 Dec 2026: every graded result is saved to the account even if the tab closes). A signed-in
    // background grade carries the RECORD PLAN, so the grading server saves this paper when the job ends — filed per question exactly
    // as below. The per-question chapters are what the plan needs, so they are looked up BEFORE the grade is sent (the "Read the
    // question" lookup is normally already done); the same chapters are then used on this page, so the two records agree.
    const jobOpts = freeCallOpts
      ? undefined
      : { store: ciJobStore, paperKey: `ci:${sessionCode}`, ...(mode.resume ? { resumeOnly: true as const } : {}) };
    const intakeKeyResumed = resumedPlanKey(jobOpts);
    let planTopics: PerQuestionTopic[] | null = null;
    let recordPlan: CiPaperRecordPlan | undefined;
    const planEarlier = previousPaperRef.current && previousPaperRef.current.code === sessionCode && previousPaperRef.current.response.results.some((r) => isRevealedRow(r))
      ? previousPaperRef.current.response
      : null;
    if (durablePlanWanted(user, jobOpts) && user?.uid && sessionCode) {
      try {
        planTopics = await lookUpTopics();
      } catch {
        planTopics = [];
      }
      try {
        recordPlan = planIfFits<CiPaperRecordPlan>({
          v: 1,
          // the content decides the key: the same paper and photo sent again is the same request (a kept job resumes, never charged twice)
          key: await contentPlanKey("ci-paper", [sessionCode, JSON.stringify(questionsToGrade.map((q) => [q.questionNumber, q.questionText, q.marks])), imageBase64 ?? ""]),
          kind: "ci-paper",
          code: sessionCode,
          title: sessionTitle ?? `Answer Checker · ${sessionCode}`,
          filing: { subject: confirmed.subject, topicName: confirmed.topicName, topicSlug: confirmed.topicSlug },
          topicSource: deriveTopicSource(confirmed.topicSlug, topicTouched),
          topics: planTopics.map((t) => ({ qNumber: t.qNumber, topicSlug: t.topicSlug, topicName: t.topicName, subject: t.subject })),
          detected: detectedQuestions.map((d) => ({
            questionNumber: d.questionNumber,
            questionText: d.questionText,
            ...(d.section != null ? { section: d.section } : {}),
            ...(d.readMarksSource != null ? { readMarksSource: d.readMarksSource } : {}),
            ...(d.marksSource != null ? { marksSource: d.marksSource } : {}),
            ...(typeof d.objective === "boolean" ? { objective: d.objective } : {}),
          })),
          ...(planEarlier ? { earlier: { results: planEarlier.results } } : {}),
        });
      } catch {
        recordPlan = undefined; // no plan: the page saves the record itself, exactly as before
      }
      if (recordPlan) noteGradeSent(user, { code: sessionCode, surface: "check-improve", title: recordPlan.title, subject: toSessionSubject(confirmed.subject) });
    }
    const intakeKey = recordPlan?.key ?? intakeKeyResumed;

    try {
      const response = await gradeWorksheet({
        worksheetId: `ci:${sessionCode}`,
        subject: confirmed.subject,
        // GRADE-MARKS-1 (S1): an objective read the student raised above 1 mark is graded as written.
        questions: questionsToGrade.map((q0) => sendAsObjective(q0) ? q0 : { ...q0, objective: false }).map((q) => ({
          qNumber: q.questionNumber,
          marks: q.marks,
          topic: confirmed.topicName || undefined,
          topicLabel: confirmed.topicName || undefined,
          questionText: q.questionText,
          // Keyless objective flag from the detect step — the grader clamps a ≤1-mark
          // objective question to 0/full off the model's binary verdict (no key here).
          objective: q.objective === true,
          // PR-2 (B9) — the answer key detect read for an objective question (#704) is forwarded,
          // so the MCQ is scored on the option alone. Never on the signed-out free check, whose
          // request shape is fixed (spec §1). [FU-B15-FREECHECK-V2]
          // MCQ-KEY-TRUST-1 — with its source: a "derived" key never overrides the grader's verdict.
          ...detectedKeyFields(q, Boolean(freeCallOpts)),
          // SUBJECT-SCOPE-1 — another subject: the server does not grade it (notGraded "outOfScope", uncharged).
          ...(q.outOfScope === true ? { outOfScope: true } : {}),
        })),
        imageBase64: imageBase64 ?? "",
        imageMimeType: imageMime,
        ...(recordPlan ? { recordPlan } : {}),
      }, {
        ...(freeCallOpts ?? CI_GRADE_CALL),
        onStage: setGradeStage,
        // GRADING-JOBS-1 J2 — the signed-in paper grades as a background job (rows land one by
        // one; resume after a reload). NEVER the free check (contract §2, §11).
        ...(freeCallOpts
          ? {}
          : {
              job: {
                store: ciJobStore,
                paperKey: `ci:${sessionCode}`,
                context: {
                  confirmed,
                  detectedQuestions,
                  ciCode: sessionCode,
                  ciName: sessionTitle ?? null,
                  topicTouched,
                  limitTo,
                  imageMime,
                } satisfies CiPaperJobContext,
                onProgress: ciJob.onProgress,
                ...(mode.resume ? { resumeOnly: true } : {}),
                ...(mode.continueFrom ? { continueFrom: mode.continueFrom } : {}),
              },
            }),
      });
      ciJob.reset();
      // FREECHECK-ONEQ-1: a server that cut an admitted free check to its first question says so; show the rest as
      // locked even when this client (kill switch, or a cached old bundle) sent them all.
      if (isFreeMode && limitTo === null && response?.freeCheckGradedOf && response.freeCheckGradedOf.graded >= 1) {
        ciLastLimitRef.current = response.freeCheckGradedOf.graded;
        setCiPaperLimit(response.freeCheckGradedOf.graded);
      }
      // FREECHECK-ONEQ-1: stamp the cut on a free check this client cut itself, so the saved result restores 1 graded + locked.
      if (isFreeMode && limitTo !== null && response && response.ok !== false && !response.freeCheckGradedOf) {
        response.freeCheckGradedOf = { graded: questionsToGrade.length, total: detectedQuestions.length };
      }
      if (!response || response.ok === false) {
        setErrorMessage("Grading unavailable — please try a clearer scan, or try again.");
        setStatus("error");
        return;
      }

      // C&I PR-2 (item A) — resolve a per-QUESTION topic by re-running the EXISTING
      // /detect-question read once per question (route A2 — no grader edit), then attach
      // it to each graded result. Unresolved stays empty (honest, never guessed). This
      // enriches the response the record + payload + scorecard all consume, lighting up
      // the by-topic lens + counted "N topics" chip for a mixed paper. Best-effort: a
      // detect miss leaves that question's topic empty and NEVER blocks the shown grade.
      // DURABLE-CI-1: with a record plan the chapters were looked up before the grade (the SAME ones the server files by).
      let perQTopics: PerQuestionTopic[] = planTopics ?? [];
      try {
        if (!planTopics) perQTopics = await lookUpTopics();
        const topicByQ = new Map(perQTopics.map((t) => [t.qNumber, t]));
        for (const r of response.results) {
          const t = topicByQ.get(r.qNumber);
          if (t && t.topicSlug) {
            r.topicSlug = t.topicSlug;
            r.topicLabel = t.topicName;
            // SCORECARD-MI-1 (B2) — the question's OWN subject, so a mixed paper is filed and
            // titled per question, never under the first question's subject.
            if (t.subject) r.topicSubject = t.subject;
          } else if (t && t.subject) {
            // W4 — no chapter resolved, but this question's own detect named its subject.
            r.topicSubject = t.subject;
          }
        }
      } catch (e) {
        console.warn("[check-improve] per-question topic resolution failed (grade preserved):", e);
      }

      // FREE-CHECK-1b — R1 + R8, on a SUCCESSFUL whole-paper grade only: the result waits
      // on the device (text only) for sign-in, then the browser's one free check is spent.
      if (isFreeMode) {
        recordFreeCheckSuccess({
          v: 1,
          kind: "multi",
          gradedAt: Date.now(),
          subject: confirmed.subject,
          topicName: confirmed.topicName,
          topicSlug: confirmed.topicSlug,
          topicTouched,
          questions: detectedQuestions.map((q) => ({
            questionNumber: q.questionNumber,
            questionText: q.questionText,
          })),
          response,
        });
      }

      // SCORECARD-MI-1 — ONE set of counts for every reader of this grade (scorecard, PDF,
      // session record, MI): no type on a full-mark question, the grader's max-reconcile.
      // SCORECARD-SECTION-TYPE-1 - stamp each row with the section and question type the paid READ found on
      // the student's paper ("as read from your paper"; a section the read only inferred is flagged
      // "check"). Display only: it is NOT sent to the grader, so no mark and no mistake type can move.
      // The stamp rides the saved response, so the restored card shows the same lens.
      // MISSING-PAGE-1 (owner ruling 10 Dec 2026, every surface): an answer not found on the pages is "Not attempted · 0" (in the
      // total, never a mistake, never MI); only an unreadable answer stays not graded.
      // DURABLE-CI-1: ONE composition for the page and the server (services/ciRecordBuilders.ciPaperShown): the chapters attached,
      // not found counted "Not attempted · 0", one set of counts, the read's section / type lens, a revealed answer's stored solution.
      let earlier: WorksheetGradeResponse | null = previousPaperRef.current && previousPaperRef.current.code === ciCode ? previousPaperRef.current.response : null;
      if (!earlier && user?.uid && !user.isLocalSession && ciCode && response.results.some((r) => isRevealedRow(r))) {
        try {
          earlier = (await getSessionPerQuestion(user.uid, `ci:${ciCode}`))?.response ?? null;
        } catch {
          earlier = null;
        }
      }
      const shown = ciPaperShown({ raw: response, topics: perQTopics, detected: detectedQuestions, earlier });
      const paperMixed = isMixedPaper(shown.results);
      const paperFiling = { subject: confirmed.subject, topicName: confirmed.topicName, topicSlug: confirmed.topicSlug };
      setWsResult(shown);
      trackFunnelStep("check_graded");
      setStatus("ready");
      setCiReviewMissed(false);
      setSaveStatus("saving");
      fairUse.noteGraded();

      // C&I PR-1 — the session record (idempotent by id = the frozen code): every
      // graded session persists; a session where NOTHING was read writes no record
      // (the service gates on gradedCount). Provenance is derived from the EXISTING
      // detect-then-confirm flow; a MIX session writes topicKeys [] — never a
      // majority-guessed topic. Decoupled from the grade AND from MI below.
      // B2 — a paper whose questions span two or more chapters is recorded as MIXED: titled with
      // its real mix ("Maths + Science · 10 chapters") and fed to no single chapter's progress.
      const topicSource = paperMixed ? "mixed" : deriveTopicSource(confirmed.topicSlug, topicTouched);
      setCiTopicSource(topicSource);
      // DURABLE-CI-1: the record, its payload (with the detected question texts) and the MI items — ciRecordBuilders.ciPaperRecord,
      // the server's own builder for a paper graded while away.
      const built = user?.uid && !user.isLocalSession
        ? ciPaperRecord({
          code: sessionCode,
          title: sessionTitle ?? `Answer Checker · ${sessionCode}`,
          filing: paperFiling,
          topicSource: deriveTopicSource(confirmed.topicSlug, topicTouched),
          shown,
          detected: detectedQuestions,
          uid: user.uid,
        })
        : null;

      // MI recording is DECOUPLED from the shown grade: a persistence failure must
      // NEVER wipe the graded result. The recording work runs in its OWN try/catch,
      // so a thrown recordMistake only downgrades the save status (grade preserved)
      // and never reaches the outer catch (reserved for genuine grade-call failures).
      // DURABLE-CI-1 (review R1 of #2009): exactly ONE reader feeds MI. A grade sent with a plan (or resumed after a reload) CLAIMS
      // first; won → the plan's items; error → nothing now, and the save below keeps the intake pending for the next app open.
      let keepPending: { key: string; mi: ServerMiIntake } | null = null;
      try {
        let anyRecorded = false;
        const intake = await pageMiIntake<CiMiItem>({
          user,
          code: sessionCode,
          job: jobOpts,
          key: intakeKey,
          sentPlan: !!recordPlan,
          items: (recordPlan || mode.resume) && built ? built.items : null,
          feedOne: async (it) => {
            if (await recordCiMiItem(user, sessionCode, it)) anyRecorded = true;
          },
          legacyFeed: async () => {
            // MI parity with the worksheet loop: every LEGIBLE per-question grade feeds
            // the SINGLE front door (recordMistake) + its score twin (recordAttempt) on a
            // stable, session-scoped id. couldNotRead (pending) is skipped — never a 0,
            // never a fabricated mistake.
            // B5 — stable per-question ids, unique even when detected numbers repeat.
            const questionIds = ciQuestionIds(sessionCode, shown.results);
            // J2b (D30-2): rows recorded when the job was interrupted are not recorded twice.
            const alreadyRecordedIdx = recordedIndicesOf(mode.continueFrom ?? null);
            for (const [gi, g] of shown.results.entries()) {
              if (alreadyRecordedIdx.has(gi)) continue;
              // eslint-disable-next-line no-await-in-loop
              if (await recordCiQuestion(g, gi, shown.results, questionIds, sessionCode, paperFiling, paperMixed)) anyRecorded = true;
            }
          },
        });
        if (intake.keepPending && built) keepPending = { key: intakeKey ?? recordPlan?.key ?? "", mi: { v: 1, surface: "check-improve", worksheetId: built.record.worksheetId, items: [], ci: built.items } };
        setSaveStatus(anyRecorded || keepPending ? "saved" : "no-user");
      } catch (e) {
        console.warn("[check-improve] MI recording failed (grade preserved):", e);
        setSaveStatus("save-failed");
      }

      const persistOutcome = built
        ? persistCiBuilt({
          user,
          record: built.record,
          payload: built.payload,
          path: "multi", // MEASURE-1 B — analytics label only
          gradeKey: intakeKey,
          keepPending: keepPending && keepPending.key ? keepPending : null,
        })
        : "skipped-no-user";
      noteGradeSaved(user, sessionCode);
      setCiSaved(persistOutcome === "recorded");
      if (persistOutcome === "recorded") void loadCiRecords();
      setScorecardOpen(true);
    } catch (e) {
      // J2 §6: an interrupted background grade keeps its marked rows and offers the rest back.
      if (ciJob.captureInterrupted(e)) {
        setGradeStage(null);
        setStatus("idle");
        // J2b (D30-2) — the FINAL graded rows of the interrupted job are recorded now, exactly
        // as a finished grade records them (same ids, so idempotent). No session record: an
        // interrupted job has no totals (§6). A recording miss never hides the interruption.
        const recordable = recordableInterruptedRows(e);
        if (recordable.length > 0 && sessionCode) {
          const code = sessionCode;
          const allRows = [...(e as GradingJobInterruptedError).rows].sort((a, b) => a.index - b.index);
          const ids = ciQuestionIds(code, allRows);
          const skip = recordedIndicesOf(mode.continueFrom ?? null);
          const filingBase = { subject: confirmed.subject, topicName: confirmed.topicName, topicSlug: confirmed.topicSlug };
          const mixed = isMixedPaper(allRows);
          try {
            let any = false;
            // DURABLE-CI-1: the server saved the interrupted paper too (its final rows): feed them only on a WON claim — the plan's
            // own items (the server's list, same order); a grade the server did not record stays the page's alone (legacy loop).
            const mi = recordPlan && user?.uid
              ? finalizeRecordPlan(recordPlan, interruptedBody(`ci:${code}`, allRows.map(({ index: _i, final: _f, ...row }) => row as WorksheetQuestionGrade)), user.uid)?.mi.ci ?? null
              : null;
            await pageMiIntake<CiMiItem>({
              user, code, job: jobOpts, key: intakeKey, sentPlan: !!recordPlan, items: mi,
              feedOne: async (it) => {
                if (await recordCiMiItem(user, code, it)) any = true;
              },
              legacyFeed: async () => {
                for (const { index, row } of recordable) {
                  if (skip.has(index)) continue;
                  // eslint-disable-next-line no-await-in-loop
                  if (await recordCiQuestion(row, index, allRows, ids, code, filingBase, mixed)) any = true;
                }
              },
            });
            setSaveStatus(any ? "saved" : "no-user");
          } catch (recordErr) {
            console.warn("[check-improve] interrupted-row record failed:", recordErr);
            setSaveStatus("save-failed");
          }
        }
        return;
      }
      const refused = freeRefusalFor(e);
      if (refused) {
        setFreeRefusal(refused);
        setStatus("idle");
        return;
      }
      // FAIR-USE-UI-1 (UI1): a fair-use refusal shows the calm limit panel, not the error.
      if (await fairUse.handleRefusal(e)) {
        setStatus("idle");
        return;
      }
      // FREECHECK-2 · F4 — a signed-in student whose sign-in could not be confirmed is
      // told so, in the error's own words (paidCallHeaders' SignInAgainError).
      if (e instanceof Error && e.name === "SignInAgainError") {
        setErrorMessage(e.message);
        setStatus("error");
        return;
      }
      // LOW-END-1 R2: a dropped connection / timeout (after the transport's retries) says
      // so in a plain sentence; everything else keeps today's copy.
      setGradeStage(null);
      setConnectionDropped(e instanceof Error && e.name === "GradingNetworkError");
      // J2b (verifier N2): a background grade that is gone (404 / past 24 h after a reload) says
      // so in its own honest sentence (isGradingJobGone), as Worksheets does.
      setErrorMessage(
        e instanceof Error && (e.name === "GradingNetworkError" || e.name === "UploadTooLargeError" || isGradingJobGone(e))
          ? e.message
          : "Grading unavailable — please try again.",
      );
      setStatus("error");
    }
  }

  // J2 — resume after a reload: a background paper grade still stored for this tab restores
  // the confirmed read + detected questions + session code, then polls the SAME job.
  const ciResumeCheckedRef = useRef(false);
  const [ciResumePending, setCiResumePending] = useState(false);
  useEffect(() => {
    if (ciResumeCheckedRef.current || isFreeMode || !user?.uid) return;
    ciResumeCheckedRef.current = true;
    const rec = resumableJob(ciJobStore);
    const ctx = rec ? readCiPaperJobContext(rec.context) : null;
    if (!rec || !ctx || rec.paperKey !== `ci:${ctx.ciCode}`) return;
    setConfirmed(ctx.confirmed);
    setDetectedQuestions(ctx.detectedQuestions);
    setCiCode(ctx.ciCode);
    if (ctx.ciName) setCiName(ctx.ciName);
    setTopicTouched(ctx.topicTouched);
    setImageMime(ctx.imageMime);
    ciLastLimitRef.current = ctx.limitTo;
    setCiResumePending(true);
  }, [isFreeMode, user?.uid, ciJobStore]);
  useEffect(() => {
    if (!ciResumePending || !confirmed || !detectedQuestions || !ciCode) return;
    setCiResumePending(false);
    void gradeMultiQuestion(ciLastLimitRef.current, { resume: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ciResumePending, confirmed, detectedQuestions, ciCode]);

  // AC-TYPED-1: tapping Grade with the question not yet read runs the SAME read as "Read the question",
  // takes what it detected as confirmed, then grades (effect below). A failed read never grades.
  function handleGradeTap() {
    if (canGradeUnread) {
      setGradeAfterRead(true);
      void handleReadQuestion();
      return;
    }
    void handleGrade();
  }
  useEffect(() => {
    if (!gradeAfterRead || detecting) return;
    setGradeAfterRead(false);
    if (confirmed && canGrade) void handleGrade();
    // handleGrade is a fresh closure each render; re-run only when the read settles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeAfterRead, detecting, confirmed]);

  async function handleGrade() {
    if (!canGrade || !confirmed) return;
    // FAIR-USE-UI-1 (UI2): fewer checks left than questions -> ask first; none left ->
    // the limit panel, and nothing is sent. Reads the snapshot already on the page.
    // SUBJECT-SCOPE-1 — a question from another subject is never graded or charged, so it is not counted.
    const plan = fairUse.planGrade(isMultiQuestion && detectedQuestions ? detectedQuestions.filter((q) => q.outOfScope !== true).length : 1);
    if (plan.action === "blocked") {
      fairUse.showLimit(plan.limit);
      return;
    }
    if (plan.action === "confirm") {
      setFairUseConfirm(plan.remaining);
      return;
    }
    // Multi-question paper → grade the whole set via the structured grader.
    if (isMultiQuestion) {
      // FREECHECK-ONEQ-1: the existing "mark the first R" path with R = 1 (the server enforces the same rule).
      void gradeMultiQuestion(freeOneQuestion ? 1 : null);
      return;
    }
    setErrorMessage(null);
    fairUse.clearLimit();
    setConnectionDropped(false);
    setStatus("loading");
    setGradeStage(null);
    setSaveStatus("idle");

    const trimmedQuestion = singleQuestionText;

    // The override log: detected vs confirmed, only when the student changed it (read before the grade: the plan carries it).
    const overrideLog: DetectionOverrideLog | null =
      detected &&
      (detected.marks !== confirmed.marks ||
        detected.subject !== confirmed.subject ||
        detected.topicSlug !== confirmed.topicSlug)
        ? {
            detected: {
              marks: detected.marks,
              subject: detected.subject,
              topicKey: detected.topicSlug,
            },
            confirmed: {
              marks: confirmed.marks,
              subject: confirmed.subject,
              topicKey: confirmed.topicSlug,
            },
          }
        : null;
    const sessionSubject = toSessionSubject(confirmed.subject);
    let sessionCode = ciCode;
    let sessionTitle = ciName;

    try {
      // Detect-then-confirm: grade against the CONFIRMED (possibly corrected)
      // marks/subject/topic via the trusted-marks path (no re-detection at grade
      // time). SCORECARD-MI-1 (B1): the question is sent as TEXT — typed text when the
      // student typed it, otherwise the text detect-question read from the photo / PDF /
      // QR upload. It is never the chapter name: with neither, grading is not offered
      // (canGrade) and the student is asked to type the question.
      const answerPart =
        tab === "upload" && imageBase64
          ? { imageBase64, imageMimeType: imageMime }
          : { textAnswer: textAnswer.trim() };

      // DURABLE-CI-1 (owner ruling 10 Dec 2026): a signed-in check carries the RECORD PLAN, so the grading server saves it into the
      // student's account when its background job ends, even if this page was closed. The plan needs the record's code BEFORE the
      // grade, so a signed-in check mints it now (a check that is not graded still writes no record — the server's builder refuses
      // it exactly as the page does). The key comes from the content: the same answer sent again resumes the kept job.
      let singlePlan: CiSingleRecordPlan | undefined;
      if (!freeCallOpts && user?.uid && !user.isLocalSession) {
        try {
          if (!sessionCode) {
            const nomen = await ensureCheckImproveSessionCode(sessionSubject, confirmed.topicSlug, confirmed.topicName, user);
            sessionCode = nomen.code;
            sessionTitle = nomen.name;
            setCiCode(nomen.code);
            setCiName(nomen.name);
          }
          const answerContent = "imageBase64" in answerPart ? answerPart.imageBase64 : answerPart.textAnswer;
          const plan: CiSingleRecordPlan = {
            v: 1,
            key: await contentPlanKey("ci-single", [sessionCode, trimmedQuestion, String(confirmed.marks), confirmed.subject, confirmed.topicSlug, answerContent ?? ""]),
            kind: "ci-single",
            code: sessionCode,
            title: sessionTitle ?? `Answer Checker · ${sessionCode}`,
            subject: confirmed.subject,
            topicName: confirmed.topicName,
            topicSlug: confirmed.topicSlug,
            topicSource: deriveTopicSource(confirmed.topicSlug, topicTouched),
            question: trimmedQuestion,
            ...(confirmed.marksSource ? { marksSource: confirmed.marksSource } : {}),
            detectionOverride: overrideLog,
          };
          singlePlan = planIfFits(plan);
          if (singlePlan) noteGradeSent(user, { code: sessionCode, surface: "check-improve", title: singlePlan.title, subject: sessionSubject });
        } catch {
          singlePlan = undefined; // no plan: the page saves the record itself, exactly as before
        }
      }

      const graded = await checkSolutionImage({
        ...buildSingleGradeRequest({
          question: trimmedQuestion,
          confirmed,
          // GRADE-MARKS-1 (S1): a single objective read the student raised above 1 mark is graded as written.
          firstDetected: detectedQuestions?.[0] && confirmed.marks > 1 && !sendAsObjective({ ...detectedQuestions[0], marks: confirmed.marks })
            ? { ...detectedQuestions[0], objective: false }
            : detectedQuestions?.[0],
          freeCall: Boolean(freeCallOpts),
          answerPart,
        }),
        ...(singlePlan ? { recordPlan: singlePlan } : {}),
      }, { ...(freeCallOpts ?? CI_SINGLE_GRADE_CALL), onStage: setGradeStage });
      if (!graded || graded.ok === false) {
        if (singlePlan && sessionCode) noteGradeSaved(user, sessionCode); // nothing was graded: no "still being graded" notice
        setErrorMessage(
          graded?.error
            ? `Grading unavailable — ${graded.error}`
            : "Grading unavailable — please try again.",
        );
        setStatus("error");
        return;
      }

      const ctx: GradedContext = {
        subject: confirmed.subject,
        topicName: confirmed.topicName,
        topicSlug: confirmed.topicSlug,
        question: trimmedQuestion,
        marks: graded.totalMarks,
        marksSource: confirmed.marksSource,
        detectionOverride: overrideLog,
      };

      // C&I PR-1 — mint the durable code at GRADE time (owner decision 2026-07-13:
      // the lazy export-time mint is retired — every graded session gets a record,
      // so singles no longer vanish on close). NOTE (SCORECARD-MI-1): an illegible answer
      // can still come back ok:true with a 0 from today's single-question grader — the
      // honest "couldn't read" state arrives with GRADER-CORE-1 (GA-04).
      if (!sessionCode) {
        const nomen = await ensureCheckImproveSessionCode(
          sessionSubject,
          confirmed.topicSlug,
          confirmed.topicName,
          user,
        );
        sessionCode = nomen.code;
        sessionTitle = nomen.name;
        setCiCode(nomen.code);
        setCiName(nomen.name);
      }
      ctx.sessionCode = sessionCode;
      const code = sessionCode;

      // FREE-CHECK-1b — R1 + R8, on a SUCCESSFUL single grade only (the grader said ok).
      if (isFreeMode) {
        recordFreeCheckSuccess({
          v: 1,
          kind: "single",
          gradedAt: Date.now(),
          subject: ctx.subject,
          topicName: ctx.topicName,
          topicSlug: ctx.topicSlug,
          topicTouched,
          question: ctx.question,
          marksSource: ctx.marksSource,
          detectionOverride: ctx.detectionOverride,
          graded,
        });
      }

      setResult(graded);
      trackFunnelStep("check_graded");
      setResultCtx(ctx);
      setStatus("ready");
      setCiReviewMissed(false);
      fairUse.noteGraded();
      // PR-2 (B8 + owner addendum) — a single answer that was NOT graded (could not be read,
      // option unread, answer does not match the question) records NOTHING: no MI entry, no
      // attempt, no session record. The screen says why, in the owner's words.
      if (!isGradedQuestion(graded)) {
        if (singlePlan) noteGradeSaved(user, code);
        setSaveStatus("idle");
        setCiSaved(false);
        setScorecardOpen(false);
        return;
      }

      // The session record — the single grade adapted into the same unified
      // one-question response shape the record store + stored scorecard consume.
      const topicSource = deriveTopicSource(confirmed.topicSlug, topicTouched);
      setCiTopicSource(topicSource);
      // DURABLE-CI-1: the record, payload (with the question text) and MI facts — ciRecordBuilders.ciSingleRecord, the server's own
      // builder for a check graded while away (GA-38: one set of counts, the objective flag and v2 fields carried by the adapter).
      const built = user?.uid && !user.isLocalSession
        ? ciSingleRecord({
          code,
          title: sessionTitle ?? `Answer Checker · ${code}`,
          subject: confirmed.subject,
          topicName: confirmed.topicName,
          topicSlug: confirmed.topicSlug,
          topicSource,
          question: trimmedQuestion,
          ...(confirmed.marksSource ? { marksSource: confirmed.marksSource } : {}),
          detectionOverride: overrideLog,
          graded,
          uid: user.uid,
        })
        : null;
      setScorecardOpen(true);
      setSaveStatus("saving");
      // A check sent WITHOUT a plan (signed out / local, or a plan that did not fit): the page's own MI feed, exactly as before.
      if (!singlePlan) {
        void persistMistakeLog(ctx, graded);
      }
      void (async () => {
        // MI exactly once (review R1 of #2009): a check sent with a plan CLAIMS the intake first; won → the plan's one item; the server
        // saved nothing for it → the page's own feed (persistMistakeLog, as before); error → the save keeps it pending.
        let keepPending: { key: string; mi: ServerMiIntake } | null = null;
        if (singlePlan) try {
          const intake = await pageMiIntake({
            user,
            code,
            job: undefined,
            key: singlePlan?.key ?? null,
            sentPlan: !!singlePlan,
            items: singlePlan && built ? [built.mi] : null,
            feedOne: async (mi) => {
              const outcome = await recordCiSingleMi(user, code, mi);
              setSaveStatus(
                outcome === "logged" || outcome === "duplicate" || outcome === "skipped-clean" || outcome === "skipped-not-attempted"
                  ? "saved"
                  : outcome === "skipped-no-user" || outcome === "skipped-local"
                    ? "no-user"
                    : "save-failed",
              );
            },
            legacyFeed: () => persistMistakeLog(ctx, graded),
          });
          if (intake.keepPending && built && singlePlan) {
            keepPending = { key: singlePlan.key, mi: { v: 1, surface: "check-improve", worksheetId: built.record.worksheetId, items: [], ciSingle: built.mi } };
            setSaveStatus("saved");
          }
        } catch (e) {
          console.warn("[check-improve] MI recording failed (grade preserved):", e);
          setSaveStatus("save-failed");
        }
        const persistOutcome = built
          ? persistCiBuilt({
            user,
            record: built.record,
            payload: built.payload,
            path: "single", // MEASURE-1 B — analytics label only
            gradeKey: singlePlan?.key ?? null,
            keepPending,
          })
          : "skipped-no-user";
        noteGradeSaved(user, code);
        setCiSaved(persistOutcome === "recorded");
        if (persistOutcome === "recorded") void loadCiRecords();
        setSaveStatus((cur) => (cur === "saving" ? (persistOutcome === "recorded" ? "saved" : "no-user") : cur));
      })();
    } catch (e) {
      // DURABLE-CI-1: a check that was refused or failed outright is not being graded — no "still being graded" notice. A dropped
      // connection keeps it: the job may still finish on the server and save the check into the account.
      if (sessionCode && !(e instanceof Error && e.name === "GradingNetworkError")) noteGradeSaved(user, sessionCode);
      const refused = freeRefusalFor(e);
      if (refused) {
        setFreeRefusal(refused);
        setStatus("idle");
        return;
      }
      // FAIR-USE-UI-1 (UI1): a fair-use refusal shows the calm limit panel, not the error.
      if (await fairUse.handleRefusal(e)) {
        setStatus("idle");
        return;
      }
      // FREECHECK-2 · F4 — a signed-in student whose sign-in could not be confirmed is
      // told so, in the error's own words (paidCallHeaders' SignInAgainError).
      if (e instanceof Error && e.name === "SignInAgainError") {
        setErrorMessage(e.message);
        setStatus("error");
        return;
      }
      // LOW-END-1 R2: a dropped connection / timeout (after the transport's retries) says
      // so in a plain sentence; everything else keeps today's copy.
      setGradeStage(null);
      setConnectionDropped(e instanceof Error && e.name === "GradingNetworkError");
      setErrorMessage(
        e instanceof Error && (e.name === "GradingNetworkError" || e.name === "UploadTooLargeError")
          ? e.message
          : "Grading unavailable — please try again.",
      );
      setStatus("error");
    }
  }

  // ── route helpers ────────────────────────────────────────────────
  function gotoPracticeForResult() {
    if (!resultCtx) return;
    navigate(
      buildDesktopPracticePath({
        scope: resultCtx.topicSlug ? "topic" : "full-subject",
        subject: resultCtx.subject,
        topic: resultCtx.topicSlug || undefined,
        ...ROUTE_CTX,
      }),
    );
  }
  function gotoWorksheetForResult() {
    if (!resultCtx) return;
    navigate(
      buildDesktopWorksheetPath({
        scope: resultCtx.topicSlug ? "topic" : "full-subject",
        subject: resultCtx.subject,
        topic: resultCtx.topicSlug || undefined,
        mistakeAware: true,
        ...ROUTE_CTX,
      }),
    );
  }
  // C&I PR-1: the scorecard's "Practise {topic}" deep-link for the multi-question
  // path (no resultCtx there) — the same worksheet-builder link the single path's
  // gotoWorksheetForResult produces. Only offered when a single topic resolved.
  // START-HERE-1 (spec 2.5) — "Ask the tutor why I lost this mark" on a question that lost marks.
  // The tutor reads the student's OWN saved record (`from` = the paper's code, `q` = the question's
  // position: a C&I paper has no bank identity). So: only for a SAVED paper, never inside the
  // tutor's own overlay, and only when a single chapter is known for that question.
  function ciTutorAsk(subject: DesktopSubject, topicSlug: string | null | undefined, qNumber: number): ScorecardTutorAsk | null {
    if (overlay || !ciSaved || !ciCode || !topicSlug) return null;
    const liveUid = user?.uid && !user.isLocalSession ? user.uid : null;
    return ciTutorHop(liveUid, ciCode, subject, topicSlug, qNumber);
  }
  // CI-TUTOR-RETURN-1 - the ONE hop to the tutor, shared by the live card and the card restored from a
  // saved record. Two things make "come back and ask about another mistake" work:
  //   1. BEFORE leaving, THIS history entry is replaced with `?review=<code>`. The tutor's back arrow
  //      already pushed that URL, but the browser's Back button returns to the entry we left - which
  //      had no query (the live result is gone after the remount) and so showed an empty form.
  //   2. The question's number is remembered (sessionStorage, numbers only) so the returned card can
  //      mark it "Asked the tutor - ask again". The button stays tappable.
  function ciTutorHop(uid: string | null, code: string, subject: DesktopSubject, topicSlug: string, qNumber: number): ScorecardTutorAsk {
    const reviewHref = buildCheckImproveReviewHref(code);
    return {
      asked: askedQuestionsOf(uid, code).includes(qNumber),
      onAsk: () => {
        trackOnboardingEvent("tutor_from_scorecard", { surface: "check_improve" });
        markQuestionAsked(uid, code, qNumber);
        // Keep the rest of the URL and the router state (returnTo / backLabel), add only `review`.
        navigate(withScorecardReviewParam(ciLocation.pathname + searchWithoutReview(ciLocation.search), code), {
          replace: true,
          state: ciLocation.state,
        });
        navigate(
          buildTutorPath({
            subject,
            topicKey: topicSlug,
            source: "scorecard",
            // QP-SCORECARD-2 C — the back arrow reopens THIS saved paper (was "/check-improve":
            // a fresh upload page, the graded paper gone).
            returnTo: reviewHref,
            questionId: positionalQuestionId(qNumber),
            from: code,
          }),
        );
      },
    };
  }
  // CI-TUTOR-RETURN-1 - the restored card's tutor hop, from the SAVED record + payload only (never the
  // live `ciSaved` / `ciCode`, which are fresh after the remount). Each question uses its own resolved
  // chapter, else the record's single chapter; no chapter -> no button (never a guess).
  function ciTutorAskForRecord(record: SessionRecord, response: WorksheetGradeResponse | null) {
    if (overlay || !response) return undefined;
    const uid = user?.uid && !user.isLocalSession ? user.uid : null;
    if (!uid || !recordBelongsToUid(record, uid)) return undefined;
    const single = record.topicKeys.filter((k) => k && !k.startsWith("mixed:"));
    const recordTopic = record.topicSource !== "mixed" && single.length === 1 ? single[0] : null;
    const recordSubject: DesktopSubject = record.subject === "science" ? "Science" : "Maths";
    return (qNumber: number): ScorecardTutorAsk | null => {
      const r = response.results.find((x) => x.qNumber === qNumber);
      const slug = r?.topicSlug || recordTopic;
      if (!slug) return null;
      return ciTutorHop(uid, record.id, r?.topicSubject ?? recordSubject, slug, qNumber);
    };
  }
  // GUIDE-SCORE-1 — ONE topic-worksheet route: the scorecard's "Practise {topic}" action and
  // Byte's link both use it.
  function worksheetForTopicPath(subject: DesktopSubject, topicSlug: string) {
    return buildDesktopWorksheetPath({
      scope: "topic",
      subject,
      topic: topicSlug,
      mistakeAware: true,
      ...ROUTE_CTX,
    });
  }
  function gotoWorksheetForTopic(subject: DesktopSubject, topicSlug: string) {
    navigate(worksheetForTopicPath(subject, topicSlug));
  }
  function gotoTopicHubForResult() {
    if (!resultCtx) return;
    if (resultCtx.topicSlug) {
      navigate(buildDesktopTopicHubPath(resultCtx.topicSlug, ROUTE_CTX));
    } else {
      navigate(
        withQuery(
          "/exam-trends",
          new URLSearchParams({
            source: "check",
            returnTo: "/check-improve",
          }),
        ),
      );
    }
  }
  function gotoExamTrends() {
    navigate(
      withQuery(
        "/exam-trends",
        new URLSearchParams({
          source: "check",
          returnTo: "/check-improve",
        }),
      ),
    );
  }
  function gotoMe() {
    navigate(buildDesktopMePath(ROUTE_CTX));
  }
  function gotoLogin() {
    const params = new URLSearchParams({
      reason: "grade-answer",
      redirect: "/check-improve",
    });
    navigate(withQuery("/login", params));
  }

  // Re-open a stored checked paper read-only; lazily load its per-question payload so
  // the by-topic lens can render on re-open (C&I PR-2 item A/B) — honest-null until it
  // arrives, and honestly ABSENT if the fetch fails. Absorbed verbatim in behaviour
  // from the retired mobile twin, which was ahead of this file here.
  async function openReopen(r: SessionRecord, opts?: { sheet?: boolean }) {
    setCiReviewMissed(false);
    setPanelOpen(false);
    setReopen(r);
    // A3: a row opens the graded answer sheet itself once the saved payload is read (and the detail lock is
    // open); until then - or when no sheet can be built (a locked card, an unreadable payload) - the scorecard.
    setReopenReading(opts?.sheet === true);
    setReopenResponse(null);
    setReopenTexts(null);
    try {
      const payload = await getSessionPerQuestion(user?.uid, r.perQuestionRef);
      setReopenResponse(payload?.response ?? null);
      setReopenTexts(Array.isArray(payload?.questionTexts) ? payload.questionTexts : null);
    } catch {
      setReopenResponse(null);
    }
  }

  /* ──────────── FREE-CHECK-1b — the free-check states (absent on every other visit) ──────────── */

  if (freeCheck?.mode === "return") {
    // ACT-FREECHECK-1 — the result they signed up to keep comes FIRST, then the next action.
    const restored = freeCheck.restored ? (
      <FreeCheckRestoredResult
        result={freeCheck.restored.result}
        showBuy={freeCheck.restored.showBuy}
        // FREECHECK-ONEQ-1: "Mark the rest now" opens the Answer Checker (the page is not kept on the device), where
        // the student adds the page again. Only on the steps that carry a way on; the trial offer has its own buttons.
        onMarkRest={freeCheck.step === "result" || freeCheck.step === "confirmed" ? freeCheck.onContinue : undefined}
      />
    ) : null;
    const next =
      freeCheck.step === "result" ? (
        <div className="lt-fc" data-testid="free-check-continue">
          <div className="lt-fc__actions">
            <button type="button" className="lt-fc__btn lt-fc__btn--primary" onClick={freeCheck.onContinue}>
              {FREE_CHECK_COPY.confirmCta}
            </button>
          </div>
        </div>
      ) : freeCheck.step === "confirmed" ? (
        <FreeCheckTrialConfirmation endsOn={freeCheck.endsOn} onContinue={freeCheck.onContinue} />
      ) : freeCheck.step === "offer" ? (
        <FreeCheckTrialOffer
          endsOn={freeCheck.endsOn}
          onStartTrial={freeCheck.onStartTrial}
          onMaybeLater={freeCheck.onMaybeLater}
        />
      ) : (
        <FreeCheckSavingPanel />
      );
    return withChrome(
      <>
        {restored}
        {next}
      </>,
      "Your answer",
    );
  }
  if (isFreeMode && freeRefusal) {
    return withChrome(<FreeCheckRefusalPanel reason={freeRefusal} />, "Free check");
  }
  // R1 — this browser's one free check is spent. A result on screen stays on screen;
  // "Grade another" (or any later visit) lands here instead of the form.
  if (isFreeMode && status !== "ready" && hasUsedFreeCheck()) {
    return withChrome(<FreeCheckUsedPanel />, "Free check");
  }

  /* ────────────────── INPUT VIEW ────────────────── */

  const reopenSheetShown = Boolean(reopen && reopenReading && reopenSheetOpen && reopenResponse && buildReopenPrintProps());

  if (status !== "ready" || (!wsResult && (!result || !resultCtx))) {
    return withChrome(
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: PAGE_PADDING,
          fontFamily: FONT_SANS,
          minWidth: 0,
        }}
      >
        <UsageWarning scope="check-improve" snapshot={fairUse.snapshot} />
        {/* ACTIVATION-1 · L1 — the non-blocking "verify your email" strip (unverified email accounts only). */}
        {!overlay && <EmailVerifyReminder />}
        {/* The return ticket's contextual strip (Section C) — a quiet line, never a
            modal, never blocking. Renders nothing on a direct visit. */}
        <ReturnTicketStrip ticket={returnTicket} onNavigate={(p) => navigate(p)} />
        {/* START-HERE-1 — a signed-in student with no graded result yet; nothing for anyone
            else. Never inside the tutor overlay. */}
        {!overlay && ciDemo.show && (
          <CiDemoCard
            onClose={ciDemo.close}
            onCheckOwn={ciDemoCheckOwn}
            onJumpToOwn={focusQuestionBox}
            signedOut={!ciMomentUid}
            uid={ciMomentUid}
            ladderForced={ciDemo.ladderForced}
            onLadderAnswered={ciLadderAnswered}
            onLadderSettled={ciLadderSettled}
            onLadderType={ciDemoLadderType}
            onLadderMore={ciLadderMore}
          />
        )}
        {/* AD-LANDING-OFFER-1 - signed-out only (the card checks): Board Pass first, then PDF packs, right under the one-tap try.
            Hidden once the ladder is answered here (its verdict already shows the full buying block). */}
        {!overlay && ciDemo.show && !ciMomentUid && !ladderAnsweredHere ? <LandingOffer variant="check" /> : null}
        {!overlay && !ciDemo.show && (
          <StartHereCard
            uid={user?.uid ?? null}
            surface="check_improve"
            returnTo="/check-improve"
            // CI-SOFT-1b: a student who has just closed the sample card is not met at once by a
            // full-screen Byte; the inline Start-here card may still show. Untouched where the card never showed.
            focus={!ciDemo.closedHere}
            inProgress={ciInProgress}
            // ONE-MINUTE-1 (A1): Byte's "Check one answer" starts the first-minute ladder when it can show
            // (nothing typed yet, no result yet); otherwise today's behaviour, the question box.
            checkOneAnswer={() => {
              if (!ciDemo.startLadder()) focusQuestionBox();
            }}
          />
        )}
        {/* No lede here — deleted at both widths (owner-decided). Every clause it
            carried already ships better elsewhere: "How it works" step 3 says the same
            with the D4 noun ("image", not "photo"), step 4 names annotated steps, and
            "We never invent a score" sits under the Grade CTA where the decision to
            spend effort happens. Dropping this "photo" plus the QR-delivery label
            below (the two remaining student-visible "photo"s) completes D4. */}
        <PageHeader
          eyebrow="Answer Checker"
          title="Grade your answer, examiner-style"
          actions={
            // SESSIONS-PICKER-1: the shared raised green key (sessionsButtonStyle), the same look as every
            // other surface's history control. CSS class only; the <style> rides this page's chunk.
            <>
              <style>{SESSIONS_BTN_CSS}</style>
              <button type="button" className={SESSIONS_BTN} data-testid="ci-history-button" onClick={() => setPanelOpen(true)}>
                <span>
                  My results · {ciRecordsLoading ? "…" : ciRecords.length}
                </span>
                <span className="lt-sesbtn__caret" aria-hidden="true">⌄</span>
              </button>
            </>
          }
        />
        {/* AD-LANDING-OFFER-1 - with no sample card on screen, the same compact line sits under the page title (signed-out only); never
            after the ladder's tap or "type your answer" (the page has just scrolled to the answer box: no shift above it). */}
        {!overlay && !ciDemo.show && !ciMomentUid && !ladderAnsweredHere && !ladderTyped ? <LandingOffer variant="check" /> : null}
        {/* MOMENTS-1 M9 — the signed-out free check (no sign-up by construction: free mode
            renders only for a signed-out visitor) opened from a shared link. */}
        {/* CI-SOFT-1: one Byte per screen: the shared-link moment waits while the sample card shows. */}
        <GuideMomentSlot show={ciSharedMoment && !ciDemo.show} moment="m9" step="shared" />

        {/* C&I PR-1 — "Your checked papers": the overlay history panel (spec §6
            volume rule) + the read-only stored-scorecard reopen. Fixed-inset
            overlays — DOM placement here is presentation-neutral. */}
        {panelOpen && (
          <Suspense fallback={null}>
            <CheckImproveHistoryPanel
              records={ciRecords}
              loading={ciRecordsLoading}
              defaultSubject={ciRecords[0]?.subject ?? "maths"}
              onOpen={(r) => void openReopen(r, { sheet: true })}
              onClose={() => setPanelOpen(false)}
            />
          </Suspense>
        )}
        {ciReviewMissed && !reopen && (
          <div role="status" data-testid="ci-review-missed" style={{ ...cardStyle, marginBottom: 16 }}>
            We couldn’t reopen that paper.{" "}
            <button
              type="button"
              style={buttonOutline}
              onClick={() => {
                setCiReviewMissed(false);
                setPanelOpen(true);
              }}
            >
              Open My results
            </button>
          </div>
        )}
        {reopenSheetShown && reopen && (
          <div data-testid="ci-reopen-sheet" style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" style={buttonOutline} onClick={() => setReopenReading(false)}>
                Back to the scorecard
              </button>
              <button
                type="button"
                style={buttonOutline}
                disabled={reopenDownloading}
                onClick={() => void downloadReopenSheet()}
              >
                {reopenDownloading ? (reopenPdf.progress ?? "Preparing PDF…") : "↓ Download graded solution (PDF)"}
              </button>
              <button
                type="button"
                style={buttonOutline}
                onClick={() => {
                  setReopen(null);
                  setReopenReading(false);
                  setReopenResponse(null);
                }}
              >
                Close {reopen.title}
              </button>
            </div>
            {reopenPdf.error && <div role="status" style={{ fontSize: 12.5, color: DANGER_FG }}>{reopenPdf.error}</div>}
            <div style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
              <CheckImproveGradedPrintDoc {...buildReopenPrintProps()!} />
            </div>
          </div>
        )}
        {reopen && !reopenSheetShown && (
          <ResultsScorecard
            limitKey={{ kind: "check-improve", resultKey: reopen.id }} // LIMITS-1 PR-2 — stored re-open
            reopened
            pdfProgress={reopenPdf.progress} // PDF-FEEDBACK-1
            pdfError={reopenPdf.error}
            variant={withMissingPage(withRevealAnswer(storedCheckImproveScorecardVariant(reopen, {
              gradedDateLabel: new Date(reopen.gradedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
              onDone: () => {
                setReopen(null);
                setReopenResponse(null);
              },
              response: reopenResponse,
              tutorAskFor: ciTutorAskForRecord(reopen, reopenResponse),
              ...(reopenSheetOpen && buildReopenPrintProps()
                ? {
                    onDownloadGraded: () => void downloadReopenSheet(),
                    downloading: reopenDownloading,
                    onReadSheet: () => {
                      setReopenReading(true);
                      if (typeof window !== "undefined") window.scrollTo({ top: 0 });
                    },
                  }
                : {}),
            }), reopenResponse, {
              onReveal: !isFreeMode && user?.uid && !user.isLocalSession && reopenResponse && reopenResponse.results.length > 1 ? (i: number) => void revealReopenAnswer(i) : null,
              busy: revealBusy,
              error: revealError,
            // MISSING-PAGE-1: a re-opened check LISTS what was missing / unreadable (honest); it offers no upload — the stored paper
            // keeps no question inputs to grade against (a new check of the paper does).
            }), reopenResponse, { single: !!reopenResponse && reopenResponse.results.length === 1 })}
            onClose={() => {
              setReopen(null);
              setReopenResponse(null);
            }}
          />
        )}

        {/* ── HOW IT WORKS — collapsible (§2.2). Permanent rail space was being
            spent on a one-time need; it now opens on demand and defaults open only
            for a student who has never checked a paper. The anti-fabrication
            promise that used to live in this card has MOVED to the grade bar, where
            the decision to spend effort actually happens (§2.2, F5).

            Fix D (2026-07-18): it was white-on-near-white AND `listStyle:"none"`
            stripped the disclosure triangle without replacing it — invisible, and it
            didn't even look expandable, worst of all for the RETURNING student who
            sees it collapsed. Now it wears the file's own informational tint
            (SECONDARY_BG / ACCENT_SOFT / ACCENT_FG — the same pairing the deleted
            Mistake-history card used) and carries the existing ChevronRightGlyph,
            rotated 90° when open. No new token, no native triangle: the accent green
            is the CTA weight, so an explainer gets the TINT, never the full accent. */}
        <details
          open={howItWorksOpen ?? howItWorksDefaultOpen}
          onToggle={(e) => setHowItWorksOpen(e.currentTarget.open)}
          style={{
            ...cardStyle,
            background: SECONDARY_BG,
            borderColor: ACCENT_SOFT,
            padding: "12px 20px",
            marginBottom: 16,
            minWidth: 0,
          }}
        >
          <summary
            style={{
              ...sectionEyebrow,
              color: ACCENT_FG,
              cursor: "pointer",
              listStyle: "none",
              padding: "6px 0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            How it works
            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                color: ACCENT_FG,
                transition: "transform 0.15s ease",
                transform: (howItWorksOpen ?? howItWorksDefaultOpen) ? "rotate(90deg)" : "rotate(0deg)",
              }}
            >
              <ChevronRightGlyph size={15} />
            </span>
          </summary>
          <ol
            style={{
              margin: "8px 0 12px",
              paddingLeft: 18,
              fontSize: 13,
              lineHeight: 1.65,
              color: TEXT_FG,
            }}
          >
            <li>Add the question (type, paste, or an image) and tap “Read the question”.</li>
            <li>Check what we read — marks, subject, chapter — and change it if it’s off.</li>
            <li>Upload an image of your written answer or type it out, then grade.</li>
            <li>
              We call our examiner-style grader and show the real score,
              annotated steps and where marks were lost.
            </li>
          </ol>
        </details>

        {/* ★★ THE CONVERGENCE (§2.1) — one fluid row, rendered at every width.
            DOM order is QUESTION then ANSWER, always. The inverted-flow bug the
            mobile twin shipped (answer above question) is now STRUCTURALLY
            IMPOSSIBLE: there is only one order, and no branch that could reverse
            it. The cards sit side by side while they fit and wrap when they do
            not — because flex-basis ran out of room in THIS box, not because
            anything asked the window. */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: CARD_GAP,
            alignItems: "flex-start",
            minWidth: 0,
          }}
        >
          {/* 1 · THE QUESTION — always first in the DOM */}
          <section
            ref={questionCardRef}
            onPaste={(e) => handleCardPaste(e, "question")}
            style={{
              ...cardStyle,
              flex: `1 1 ${CARD_BASIS}px`,
              minWidth: 0,
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={sectionEyebrow}>1 · The question</div>
              <div style={{ display: "flex", gap: 8 }} role="tablist" aria-label="How you give the question" onKeyDown={onTablistKeyDown}>
                {(["type", "upload"] as const).map((t) => {
                  const active = questionTab === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => {
                        // CI-UPLOAD-Q-1: a STUDENT tab switch drops the other tab's "Detected:" chip + board source.
                        if (t !== questionTab) { clearDetection(); setBoardSource(null); }
                        setQuestionTab(t);
                      }}
                      style={{
                        flex: 1, height: 34, borderRadius: 8,
                        border: active ? "none" : `1px solid ${BORDER}`,
                        background: active ? TEXT_FG : CARD_BG,
                        color: active ? "#ffffff" : TEXT_FG,
                        fontFamily: FONT_SANS, fontWeight: 600, fontSize: 12.5, cursor: "pointer",
                      }}
                    >
                      {t === "type" ? "Type / paste" : "Upload question(s)"}
                    </button>
                  );
                })}
              </div>

              {questionTab === "type" ? (
                // MIRROR 1 — the question gets the answer's hands: the plain single-line
                // <input> becomes <EquationInput>, the same math-palette control the
                // answer already uses (:2152). A CBSE question is as full of powers,
                // roots and fractions as its answer, and had no way to type them.
                // clearDetection() STILL fires on every edit — an edited question must
                // drop its stale detection chip, exactly as before.
                <EquationInput
                  value={question}
                  onChange={(v) => {
                    setQuestion(v);
                    clearDetection();
                    // ACTIVATION-2 D: edited → no longer the board's words, so the source line goes.
                    if (boardSource && v !== boardSource.text) setBoardSource(null);
                  }}
                  placeholder="e.g. Find the 10th term of the AP 3, 7, 11, … [3]"
                  rows={3}
                  autoGrow
                  maxRows={8}
                  ariaLabel="Type the question"
                />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <input
                    ref={qFileInputRef}
                    type="file"
                    /* Tight accept, matching QrAnswerUploadPage:163 and the guard's real
                       contract. `image/*` OFFERED a student's iPhone picker HEIC, which
                       checkUploadFile then refused — an avoidable refusal manufactured by
                       our own hint. accept is a HINT, not a guard: checkUploadFile below
                       is unchanged and still refuses type AND size at the picker (§2.5). */
                    accept="image/jpeg,image/png,application/pdf"
                    multiple
                    style={{ display: "none" }}
                    onClick={warmAppCheck}
                    onChange={(e) => {
                      const files = e.target.files ? Array.from(e.target.files) : [];
                      e.target.value = "";
                      handleQuestionFiles(files);
                    }}
                  />
                  <button type="button" style={buttonOutline} onClick={() => qFileInputRef.current?.click()}>
                    {qImageName ? `Question file: ${qImageName}` : "Upload question paper — PDF or image"}
                  </button>
                  <div style={{ fontSize: 12, color: TEXT_MUTED }}>
                    {isFreeMode && isFreeCheckOneQuestionEnabled()
                      ? FREE_CHECK_COPY.uploadHintFree
                      : <>Upload an image or PDF of your question paper. We&rsquo;ll read all questions. Then upload your answer below.</>}
                  </div>

                  {/* MIRROR 2 — QR handoff for the QUESTION, mirroring the answer's
                      (:2068). A desktop student whose question paper is on their phone no
                      longer has to email it to themselves: scan, pick the file, and it
                      lands in the same qImageBase64 tuple handleQuestionFile fills.
                      mode="question" — its OWN mode (not "document", whose copy says "your
                      answers"): question-voice words, PDF-or-photo file picker (no
                      camera-first). It mints/persists/round-trips through the server
                      (qrUploadChannel accepts "question"), so the phone reads question copy.
                      Desktop-AND-signed-in gating is inherited free (QrAnswerHandoff:192)
                      — NO useIsDesktop branch here. Retires once the file lands. */}
                  {/* UPLOAD-2 — the crop step + page tray for the question. */}
                  <PageTray tray={questionTray} disabled={detecting} />

                  {!qImageBase64 && questionTray.pages.length === 0 && (
                    <QrAnswerHandoff
                      mode="question"
                      label="Question paper on your phone?"
                      disabled={detecting}
                      onImageReceived={({ imageBase64: b64, imageMimeType: mime }) => {
                        setQuestionFileError(null);
                        setQImageBase64(b64);
                        setQImageMime(mime);
                        // "Image", not "Photo" (D4) — the noun stays complete across the
                        // surface now that the question side has a delivery of its own.
                        setQImageName(
                          mime === "application/pdf" ? "PDF from your phone" : "Image from your phone",
                        );
                      }}
                    />
                  )}

                  {/* MIRROR 3 — Take photo / Choose from gallery for the QUESTION on a
                      touch device, mirroring the answer's. UPLOAD-2-FIX-1: the old
                      "Camera" button set `capture` on qFileInputRef, but that input
                      carries `multiple` and a PDF in `accept` — on Android Chrome either
                      one keeps the camera away. "Take photo" now opens its OWN input
                      (image/*, capture, never `multiple`); "Choose from gallery" opens
                      qFileInputRef unchanged. Hidden once a file exists. */}
                  {coarsePointer && !qImageBase64 && questionTray.pages.length === 0 && (
                    <PhotoSourceButtons
                      onCameraClick={warmAppCheck}
                      onCameraChange={(e) => {
                        const files = e.target.files ? Array.from(e.target.files) : [];
                        e.target.value = "";
                        handleQuestionFiles(files);
                      }}
                      onGallery={() => qFileInputRef.current?.click()}
                      testIdPrefix="ci-question-photo"
                      acceptsFiles
                    />
                  )}
                </div>
              )}

              {/* ACTIVATION-2 D — "Try a board question": ONE real CBSE board question from the
                  canonical bank (components/checkimprove/boardQuestionPick.ts, loaded with
                  import() so this page stays bank-free), filled as plain text with its honest
                  source line. Nothing is read, graded or spent until the student does it. */}
              {questionTab === "type" && !overlay && (
                <>
                  {!question.trim() && (
                    <button
                      type="button"
                      onClick={() => void tryBoardQuestion()}
                      disabled={boardBusy}
                      style={{
                        ...buttonOutline,
                        alignSelf: "flex-start",
                        opacity: boardBusy ? 0.55 : 1,
                        // a 44px tap target on a phone (desktop keeps the outline button's size)
                        ...(isDesktop ? null : { minHeight: 44 }),
                      }}
                    >
                      {boardBusy ? "Getting a board question…" : "Try a board question"}
                    </button>
                  )}
                  {boardSource && question === boardSource.text && (
                    <div data-testid="ci-board-source" style={{ fontSize: 12, color: TEXT_MUTED }}>
                      {boardSource.label}
                    </div>
                  )}
                  {boardError && <div style={{ fontSize: 12.5, color: TEXT_MUTED }}>{boardError}</div>}
                </>
              )}

              <button
                type="button"
                onClick={handleReadQuestion}
                disabled={!hasQuestion || detecting}
                style={{
                  ...buttonAccent,
                  opacity: !hasQuestion || detecting ? 0.55 : 1,
                  cursor: !hasQuestion || detecting ? "not-allowed" : "pointer",
                  alignSelf: "flex-start",
                }}
              >
                {detecting ? "Reading…" : confirmed ? "Re-read the question" : "Read the question →"}
              </button>
              {detectError && (
                <div style={{ fontSize: 12.5, color: DANGER_FG }}>{detectError}</div>
              )}
              {detectLimit ? <FairUseLimitPanel limit={detectLimit} /> : null}
              {/* Picker refusal for the QUESTION photo — mirrors detectError's shape so
                  the two read as one voice. Deliberately NOT the grade-failure channel:
                  nothing was graded, so "Retry the grader" would be a lie. */}
              {questionFileError && (
                <div style={{ fontSize: 12.5, color: DANGER_FG }}>{questionFileError}</div>
              )}

              {(confirmed || qImageBase64 || imageBase64) && user?.uid && !user.isLocalSession ? (
                <Suspense fallback={null}>
                  <PaperCodeRouteBanner
                    uid={user.uid}
                    texts={[typedQuestion, qImageName, imageName, ...(detectedQuestions ?? []).map((q) => q.questionText)]}
                    files={[{ base64: qImageBase64, mime: qImageMime }, { base64: imageBase64, mime: imageMime }]}
                  />
                </Suspense>
              ) : null}

              {/* UPLOAD-READ-1 — the read was CUT OFF: say how many questions we got and what to do.
                  Same note style as the sibling chips; shown for one question or many. */}
              {confirmed && detectPartialCount !== null && (
                <div
                  data-testid="ci-partial-read"
                  role="status"
                  style={{
                    background: MUTED_BG,
                    border: `1px solid ${BORDER}`,
                    borderRadius: 10,
                    padding: "10px 14px",
                    fontSize: 13,
                    color: TEXT_FG,
                    lineHeight: 1.5,
                  }}
                >
                  We read the first {detectPartialCount} {detectPartialCount === 1 ? "question" : "questions"} of this
                  paper. Upload the remaining pages separately to check them.
                </div>
              )}

              {/* SUBJECT-SCOPE-1 — every question read is from another subject: the honest message, and
                  no Detected chip (nothing will be graded). */}
              {confirmed && scopeBlocked && <SubjectScopeNotice questions={detectedQuestions} onCheckAnyway={checkAnyway} />}

              {/* Multi-question summary chip — N questions detected; grade the whole
                  paper. Replaces the single-question correctable chip in this mode. */}
              {confirmed && isMultiQuestion && detectedQuestions && !scopeBlocked && (
                <div
                  style={{
                    background: MUTED_BG,
                    border: `1px solid ${BORDER}`,
                    borderRadius: 10,
                    padding: "12px 14px",
                    fontSize: 13,
                    color: TEXT_FG,
                    lineHeight: 1.5,
                  }}
                >
                  <strong>{detectedQuestions.length} questions detected</strong>
                  <PaperChaptersLine
                    questionNumbers={detectedQuestions.map((q) => q.questionNumber)}
                    topics={readTopics && readTopics.sig === questionSetSignature(detectedQuestions) ? readTopics.topics : undefined}
                  />
                  {/* GRADE-MARKS-1 — each question's marks, editable before grading; guesses flagged. */}
                  <PaperMarksEditor questions={detectedQuestions} onMarksChange={correctPaperMarks} />
                  {/* SUBJECT-SCOPE-1 — a mixed paper names its other-subject questions (not checked, not charged). */}
                  <SubjectScopeNotice questions={detectedQuestions} onCheckAnyway={checkAnyway} />
                  <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 4 }}>
                    {scope.outOfScope.length > 0
                      ? `Upload your answer sheet (image or PDF) below to grade the ${detectedQuestions.length - scope.outOfScope.length} ${SUBJECTS_PHRASE} ${detectedQuestions.length - scope.outOfScope.length === 1 ? "question" : "questions"}.`
                      : `Upload your answer sheet (image or PDF) below to grade all ${detectedQuestions.length}.`}
                  </div>
                </div>
              )}

              {/* Confirmation chip — the detected values, always visible + correctable */}
              {confirmed && !isMultiQuestion && !scopeBlocked && (
                <div
                  style={{
                    background: MUTED_BG,
                    border: `1px solid ${BORDER}`,
                    borderRadius: 10,
                    padding: "12px 14px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 13, color: TEXT_FG, lineHeight: 1.5 }}>
                    <strong>Detected:</strong> {confirmed.subject}
                    {confirmed.topicName ? ` · ${confirmed.topicName}` : ""} ·{" "}
                    {confirmed.marks} mark{confirmed.marks === 1 ? "" : "s"}
                    {SHOW_DETECTION_META && detectionSourceLabel(confirmed.marksSource) ? (
                      <span style={{ color: TEXT_MUTED }}>
                        {" "}({detectionSourceLabel(confirmed.marksSource)})
                      </span>
                    ) : null}
                  </div>
                  {!editing ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 12.5, color: TEXT_MUTED }}>Looks right?</span>
                      <button
                        type="button"
                        onClick={() => setEditing(true)}
                        style={{
                          background: "none", border: "none", padding: 0,
                          color: PRIMARY_GREEN, fontFamily: FONT_SANS, fontWeight: 600,
                          fontSize: 12.5, cursor: "pointer",
                        }}
                      >
                        Change
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        {(["Maths", "Science"] as DesktopSubject[]).map((s) => {
                          const active = confirmed.subject === s;
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => correctSubject(s)}
                              style={{
                                flex: 1, height: 32, borderRadius: 8,
                                border: active ? "none" : `1px solid ${BORDER}`,
                                background: active ? TEXT_FG : CARD_BG,
                                color: active ? "#ffffff" : TEXT_FG,
                                fontFamily: FONT_SANS, fontWeight: 600, fontSize: 12, cursor: "pointer",
                              }}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                      <select
                        value={confirmed.topicSlug}
                        onChange={(e) => correctTopic(e.target.value)}
                        style={inputStyle}
                      >
                        <option value="">(no specific topic)</option>
                        {CANONICAL_TOPIC_VOCAB.filter((t) => t.subject === confirmed.subject).map((t) => (
                          <option key={t.slug} value={t.slug}>{t.name}</option>
                        ))}
                      </select>
                      {singleObjectiveLocked ? (
                        <LockedMarksNote />
                      ) : (
                      <div style={{ display: "flex", gap: 6 }}>
                        {[1, 2, 3, 4, 5, 6].map((m) => {
                          const active = confirmed.marks === m;
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => correctMarks(m)}
                              style={{
                                flex: 1, height: 32, borderRadius: 8,
                                border: active ? "none" : `1px solid ${BORDER}`,
                                background: active ? PRIMARY_GREEN : CARD_BG,
                                color: active ? "#ffffff" : TEXT_FG,
                                fontFamily: FONT_SANS, fontWeight: 700, fontSize: 12, cursor: "pointer",
                              }}
                            >
                              {m}
                            </button>
                          );
                        })}
                      </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        style={{ ...buttonOutline, alignSelf: "flex-start" }}
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>
              )}
          </section>

          {/* 2 · YOUR ANSWER — always second in the DOM (upload an image of YOUR
              work, or type it). Same fluid basis as the question, so the two share
              the row evenly and wrap together. */}
          <section
            ref={answerCardRef}
            onPaste={(e) => handleCardPaste(e, "answer")}
            style={{
              ...cardStyle,
              flex: `1 1 ${CARD_BASIS}px`,
              minWidth: 0,
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <div style={sectionEyebrow}>2 · Your answer</div>
              <div
                style={{
                  display: "flex",
                  background: MUTED_BG,
                  borderRadius: 10,
                  padding: 4,
                  gap: 4,
                  border: `1px solid ${BORDER}`,
                }}
                role="tablist"
                aria-label="How you give your answer"
                onKeyDown={onTablistKeyDown}
              >
                {(["upload", "type"] as AnswerTab[]).map((t) => {
                  const active = tab === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => {
                        ciAnswerTouchedRef.current = true; // SHW-2
                        setTab(t);
                      }}
                      style={{
                        flex: 1,
                        height: 34,
                        borderRadius: 7,
                        border: "none",
                        background: active ? CARD_BG : "transparent",
                        color: active ? TEXT_FG : TEXT_MUTED,
                        fontFamily: FONT_SANS,
                        fontWeight: 600,
                        fontSize: 13,
                        cursor: "pointer",
                        boxShadow: active ? "0 1px 2px rgba(15,23,42,0.06)" : "none",
                      }}
                    >
                      {t === "upload" ? "Upload image" : "Type answer"}
                    </button>
                  );
                })}
              </div>

              {/* MOMENTS-1 M4 — first session: Byte's one line for the selected answer tab. */}
              {/* CI-SOFT-1: one Byte per screen: the answer-step moment waits while the sample card shows. */}
              <GuideMomentSlot show={ciFirstMoments && !ciDemo.show} moment="m4" step={tab === "upload" ? "upload" : "type"} />

              {tab === "upload" ? (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    /* C&I PR-2 (item C) — the solution upload now accepts a PDF for
                       BOTH single- and multi-question, mirroring the question upload.
                       handleFileChosen already derives the PDF mime from the file, and
                       /check-solution reads a PDF natively (same as SolutionChecker).
                       Tight accept per §2.5 — see the question input above. */
                    accept="image/jpeg,image/png,application/pdf"
                    multiple
                    style={{ display: "none" }}
                    onClick={warmAppCheck}
                    onChange={(e) => {
                      const files = e.target.files ? Array.from(e.target.files) : [];
                      e.target.value = "";
                      handleFilesChosen(files);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      width: "100%",
                      minHeight: 140,
                      borderRadius: 12,
                      border: imageBase64
                        ? `2px solid ${PRIMARY_GREEN}`
                        : `2px dashed ${BORDER}`,
                      background: imageBase64 ? SECONDARY_BG : MUTED_BG,
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      padding: 16,
                    }}
                  >
                    {imageBase64 ? (
                      <>
                        <CheckGlyph color={PRIMARY_GREEN} />
                        <div style={{ fontSize: 13, fontWeight: 700, color: ACCENT_FG }}>
                          Image loaded
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: TEXT_MUTED,
                            maxWidth: "100%",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {imageName}
                        </div>
                        <div style={{ fontSize: 11, color: TEXT_MUTED }}>
                          {/* A phone is tapped, not clicked — the SAME coarse-pointer
                              test the UPLOAD-2-FIX-1 pickers use (useCoarsePointer). */}
                          {coarsePointer ? "Tap" : "Click"} to choose a different file
                        </div>
                      </>
                    ) : (
                      <>
                        <UploadGlyph />
                        <div style={{ fontSize: 14, fontWeight: 600, color: TEXT_FG }}>
                          Choose your answer — PDF or image
                        </div>
                        {/* The canonical promise, rendered from the constant that the
                            guard enforces — never hand-written. This box used to say
                            "PNG or JPG", which hid PDF: the very path checkUploadFile's
                            own refusal calls RECOMMENDED. A student with a 3-page
                            solution read that and concluded PDF was not allowed.
                            [FU-CI-UPLOAD-COPY-CANONICAL] */}
                        <div style={{ fontSize: 12, color: TEXT_MUTED }}>
                          {UPLOAD_LIMIT_SENTENCE}
                        </div>
                      </>
                    )}
                  </button>

                  {/* Solved it on paper? Send it from your phone instead of emailing it
                      to yourself. A QR handoff produces a FILE — the same
                      imageBase64/imageMime/imageName tuple handleFileChosen fills — so
                      it is a SUB-MODE OF UPLOAD, attached inside this panel and never a
                      third peer beside the Upload/Type control.

                      Desktop-only + signed-in-only; renders nothing otherwise, so when
                      QR is unused this panel behaves exactly as it did before. Hidden
                      once a file exists, so the QR session cannot outlive its own
                      purpose: delivery unmounts it (its cleanup cancels polling) and
                      `clearImage` remounts a fresh idle instance. */}
                  {/* UPLOAD-2 — the crop step + page tray for the answer: "Add another
                      page" builds ONE PDF on the device. */}
                  <PageTray tray={answerTray} disabled={status === "loading"} />

                  {!imageBase64 && answerTray.pages.length === 0 && (
                    <QrAnswerHandoff
                      /* ★ C&I IS BIMODAL — the ONE host so far that is not a single
                         shape, so a fixed mode would misdescribe one of its two real
                         states.
                           multi-question -> "document": the answers to a WHOLE PAPER,
                             one multi-page PDF. Camera-first copy here is precisely the
                             failure QrAnswerHandoff's `mode` exists to prevent — its own
                             docblock: "'photograph your answer' makes a student shoot
                             page 1 of a 20-question mock and walk away believing they
                             are done."
                           single-question -> "photo": one handwritten answer; the photo
                             IS the answer.
                         `isMultiQuestion` derives from the QUESTION upload's detection,
                         which settles BEFORE the answer upload is reachable — so this
                         always holds a real value by the time the QR renders. */
                      mode={isMultiQuestion ? "document" : "photo"}
                      disabled={status === "loading"}
                      onImageReceived={({ imageBase64: b64, imageMimeType: mime }) => {
                        // C&I's dropzone renders a glyph + filename for ANY accepted
                        // type — there is no `!isPdf`-gated <img> here — so a delivered
                        // PDF needs no extra state. (SolutionChecker DID need a
                        // five-field tuple for exactly that reason: do not assume a
                        // sibling wire's shape transfers, in either direction.)
                        setAnswerFileError(null);
                        setImageBase64(b64);
                        setImageMime(mime);
                        setImageName(
                          // "Image", not "Photo" (D4). This is the filename label the
                          // dropzone renders after a QR delivery — a SECOND
                          // student-visible "photo" the header spec's D4 audit missed.
                          // The lede is not the last one; this is. Now it is complete.
                          mime === "application/pdf" ? "PDF from your phone" : "Image from your phone",
                        );
                      }}
                    />
                  )}

                  {/* TAKE PHOTO / CHOOSE FROM GALLERY — absorbed from the retired mobile
                      twin. It asks "does this DEVICE have a camera worth offering?" — a
                      question about the device (a coarse pointer), not about how wide
                      this box is. UPLOAD-2-FIX-1: the old "Camera" button set `capture`
                      on fileInputRef, but that input carries `multiple` and a PDF in
                      `accept`, and on Android Chrome either one keeps the camera away.
                      "Take photo" now opens its OWN input (image/*, capture, never
                      `multiple`) into the same handleFilesChosen and the same guard;
                      "Choose from gallery" opens fileInputRef unchanged. Hidden once a
                      file exists, so it cannot compete with "Remove image". */}
                  {coarsePointer && !imageBase64 && answerTray.pages.length === 0 && (
                    <PhotoSourceButtons
                      onCameraClick={warmAppCheck}
                      onCameraChange={(e) => {
                        const files = e.target.files ? Array.from(e.target.files) : [];
                        e.target.value = "";
                        handleFilesChosen(files);
                      }}
                      onGallery={() => fileInputRef.current?.click()}
                      testIdPrefix="ci-answer-photo"
                      acceptsFiles
                    />
                  )}

                  {imageBase64 && (
                    <div style={{ marginTop: 10, display: "flex", justifyContent: "flex-end" }}>
                      <button type="button" onClick={clearImage} style={buttonOutline}>
                        Remove image
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                // T1: focus anywhere in the answer box is a first intent (warms App Check).
                <div onFocus={warmAppCheck}>
                <EquationInput
                  value={textAnswer}
                  onChange={setTextAnswer}
                  placeholder="Type your answer here. Include each step on a new line — examiners award method marks even when the final answer slips."
                  // Both boxes now START at the same min-3 height (owner: "the default
                  // untyped box sizes same — this makes the initial look clean"). Typing
                  // is the minority path, so the old fixed 8-row rectangle over-provisioned
                  // the rare case. It grows with the answer up to 14 rows, then scrolls.
                  rows={3}
                  autoGrow
                  maxRows={14}
                  ariaLabel="Type your answer"
                />
                </div>
              )}

              {/* Picker refusal for the ANSWER file. Sits ABOVE the grade-failure box
                  and is a separate state on purpose — this file never reached the
                  grader, so it must not borrow that box's "Press Retry to call the
                  grader again." No score was attempted; there is nothing to retry. */}
              {answerFileError && (
                <div style={{ fontSize: 12.5, color: DANGER_FG }}>{answerFileError}</div>
              )}

              {/* THE TIP — inline at the uploader. The rail used to hold this; on
                  this ONE detail the retired mobile twin was the northstar, because
                  advice about photographing a page belongs beside the thing that
                  takes the photo, not in a column the student's eye never reaches.
                  Carries the multi-page line (§2.4 / D5). It used to send the student to
                  their phone's scan feature for a PDF; UPLOAD-2's page tray now takes one
                  photo per page and sends them as ONE PDF, so the line names that button
                  instead (LOW-END-1 PR-2, owner copy — closes FU-CI-MULTIPAGE-TIP-COPY). */}
              <div
                style={{
                  borderRadius: 9,
                  padding: "9px 11px",
                  background: INFO_SOFT,
                  border: `1px solid ${INFO_SOFT}`,
                  fontSize: 12,
                  lineHeight: 1.5,
                  color: TEXT_FG,
                }}
              >
                <strong style={{ color: INFO_FG }}>Tip:</strong> even lighting and a
                flat page give the grader the best chance. Include each working step,
                not just the final answer — examiners reward method.
                <br />
                More than one page? Tap Add another page after your first photo.
                <br />
                {/* SEO-5 PR-4 — under the upload box: how the marks are given. */}
                <Link to="/check-your-answer">How marks are given →</Link>
              </div>
          </section>
        </div>

        {/* ── THE GRADE BAR ───────────────────────────────────────────────
            The action, and the two things a student deserves to read AT the moment
            they decide to spend effort — not in a rail beside it.

            "We never invent a score" moved here from the How-it-works card (§2.2):
            it is the anti-fabrication promise, and it means most where the score is
            about to be produced.

            The signed-out disclosure + the only gotoLogin on this surface also moved
            here — owner decision (c), 2026-07-17. The rail card that held them is
            deleted. This matters more than it looks: the QR affordance is
            desktop-AND-signed-in only (QrAnswerHandoff:192), so without this a
            signed-out student on desktop would meet no QR and no way to sign in —
            a dead end. It renders only when signed out, and it never blocks grading:
            we still grade for a signed-out student, and say so plainly. */}
        <div
          style={{
            ...cardStyle,
            marginTop: 16,
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            gap: 14,
            flexWrap: "wrap",
            minWidth: 0,
          }}
        >
          <div style={{ flex: "1 1 220px", minWidth: 0 }}>
            <div style={{ fontSize: 12, color: TEXT_MUTED, lineHeight: 1.5 }}>
              <strong style={{ color: ACCENT_FG }}>We never invent a score.</strong>{" "}
              If grading fails, you&rsquo;ll see an honest error and can retry.
            </div>
            {!user && !isFreeMode && (
              <div style={{ marginTop: 8, fontSize: 12, color: TEXT_MUTED, lineHeight: 1.5 }}>
                Sign in to save mistake history. Without an account we&rsquo;ll still
                grade your answer, but the result won&rsquo;t be remembered after you
                leave.
              </div>
            )}
          </div>

          {!user && !isFreeMode && (
            <button type="button" style={buttonOutline} onClick={gotoLogin}>
              Sign in to save history <ChevronRightGlyph />
            </button>
          )}

          {freeOneQuestion && status !== "loading" && (
            <FreeCheckOneQuestionLine
              questionNumber={detectedQuestions?.[firstGradableQuestionIndex(detectedQuestions)]?.questionNumber ?? 1}
            />
          )}

          {gradeHintText && status !== "loading" && (
            <span role="status" style={{ fontSize: 13, color: "hsl(220, 25%, 25%)", lineHeight: 1.45, fontWeight: 600 }}>
              {gradeHintText}
            </span>
          )}
          <button
            type="button"
            onClick={handleGradeTap}
            disabled={!gradeEnabled}
            style={{
              ...buttonAccent,
              background: gradeEnabled ? PRIMARY_GREEN : "hsl(220, 18%, 85%)",
              border: `1px solid ${gradeEnabled ? PRIMARY_GREEN : "hsl(220, 18%, 85%)"}`,
              cursor: gradeEnabled ? "pointer" : "not-allowed",
              opacity: gradeEnabled ? 1 : 0.85,
              paddingLeft: 18,
              paddingRight: 18,
            }}
          >
            {status === "loading" ? (
              <>
                <SpinnerGlyph color="#ffffff" /> {gradeStage && !(gradeStage.kind === "retrying" && gradeStage.reason === "slow" && !isMultiQuestion && !gradeProgressDisabled()) ? gradingStageLabel(gradeStage) : "Grading…"}
              </>
            ) : status === "error" ? (
              <>Retry grading <ChevronRightGlyph /></>
            ) : (
              <>Grade my answer <ChevronRightGlyph /></>
            )}
          </button>
        </div>

        {/* GRADE-PROGRESS-1 - honest waiting panel, single-question grade only (a paper shows rows arriving). */}
        {status === "loading" && !isMultiQuestion && !gradeProgressDisabled() && (
          <GradeProgressPanel
            slowLabel={gradeStage?.kind === "retrying" && gradeStage.reason === "slow" ? gradingStageLabel(gradeStage) : null}
          />
        )}

        {/* MOMENTS-1 M5 — first session, while the grader works: Ziggy, then Byte in his place. */}
        <GuideMomentSlot
          show={ciFirstMoments && status === "loading"}
          moment="m5"
          step={detectedQuestions && detectedQuestions.length > 0 && detectedQuestions.every((q) => q.objective === true) ? "mcq" : "written"}
        />

        {/* The grade-failure box — beside the action that failed, and unchanged:
            no score was invented, and Retry calls the grader again. */}
        {errorMessage && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              marginTop: 12,
              padding: "12px 14px",
              borderRadius: 10,
              background: DANGER_SOFT,
              border: `1px solid ${DANGER_SOFT}`,
              color: DANGER_FG,
              fontSize: 13,
            }}
          >
            <AlertGlyph color={DANGER_FG} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, marginBottom: 2 }}>{errorMessage}</div>
              <div style={{ fontSize: 12, color: DANGER_FG, opacity: 0.85 }}>
                No score has been generated. Press Retry to call the grader again.
              </div>
            </div>
          </div>
        )}
        {/* MOMENTS-1 M8 — a dropped connection (guide arm, every time). "Your answer is safe" is
            TRUE here: no failure path clears the typed answer or the uploaded image, and Retry
            grading re-sends exactly what is on screen (pinned by the MOMENTS-1 page test). */}
        <GuideMomentSlot show={ciProblemMoments && status === "error" && !!errorMessage && connectionDropped} moment="m8" step="safe" />
        <GradingJobRows
          progress={ciJob.progress}
          interrupted={ciJob.interrupted}
          expectation="untimed"
          savedToAccount={ciJobSavedToAccount}
          onGradeRemaining={
            ciJob.interrupted && imageBase64
              ? () => void gradeMultiQuestion(ciLastLimitRef.current, { continueFrom: ciJob.interrupted! })
              : undefined
          }
          busy={status === "loading"}
        />
        {fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} /> : null}
        {fairUseConfirm !== null ? (
          <FairUseConfirm
            remaining={fairUseConfirm}
            onConfirm={() => {
              const r = fairUseConfirm;
              setFairUseConfirm(null);
              void gradeMultiQuestion(r);
            }}
            onCancel={() => setFairUseConfirm(null)}
          />
        ) : null}
        {/* PACKS-VISIBLE-1 - below the check box and demo; never inside the tutor overlay. */}
        {!overlay && <PackPromo surface="check_improve" />}
      </div>,
      "CBSE step marking",
    );
  }

  /* ──────────── MULTI-QUESTION RESULT VIEW (whole paper) ──────────── */

  if (wsResult) {
    const ws = wsResult;
    // TRIAL-PAPER-1 — a trial paper sent with "the first R": the questions after R were
    // never sent (never graded, charged or counted). Null for every whole-paper grade.
    // SUBJECT-SCOPE-1: the cut is over the IN-SCOPE questions (other-subject rows are never graded or counted).
    const cutRows = detectedQuestions ? detectedQuestions.filter((q) => q.outOfScope !== true) : null;
    const paperCut = cutRows ? trialPaperCut(cutRows.length, ciPaperLimit) : null;
    const paperAllowance = fairUse.snapshot?.trial?.limits.checksPerDay ?? null;
    const paperNote = paperCut ? trialPaperNoteCopy(paperCut, paperAllowance) : null;
    // FREECHECK-ONEQ-1: a signed-out free check cut to its first question lists the rest as locked rows
    // (and says so in the scorecard's line) instead of the signed-in trial note.
    // From what was actually graded (the response rows), never from array positions.
    const freeGradedNumbers = new Set(ws.results.map((r) => r.qNumber));
    const freeLocked =
      isFreeMode && paperCut && detectedQuestions
        ? detectedQuestions.filter((q) => isGradableQuestionRow(q) && !freeGradedNumbers.has(q.questionNumber))
        : [];
    const freeLockedLine =
      freeLocked.length > 0
        ? FREE_CHECK_COPY.lockedLine(freeCheckQuestionRange(freeLocked.map((q) => q.questionNumber)), freeLocked.length > 1)
        : null;
    const finalSummary = finalMarksSummary(ws);
    return withChrome(
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: PAGE_PADDING,
          fontFamily: FONT_SANS,
          minWidth: 0,
        }}
      >
        {isFreeMode && <FreeCheckResultBar />}
        {/* LOW-END-1 R2: the last stage — the grade came back. */}
        {gradeStage?.kind === "done" && (
          <div role="status" data-testid="ci-grade-stage-done" style={{ fontSize: 12, fontWeight: 700, color: PRIMARY_GREEN, margin: "0 0 6px" }}>
            &#10003; {gradingStageLabel(gradeStage)}
          </div>
        )}
        <PageHeader
          showBack
          onBack={resetToInput}
          eyebrow="Answer Checker · Graded paper"
          title={`${ciCode ?? "Graded paper"} · ${ws.gradedCount}/${paperCut ? paperCut.total : ws.totalQuestions} graded`}
          description="Examiner-style grading of your whole question paper. Any page we couldn't read is marked pending — it is never scored 0."
          actions={
            <>
              <button type="button" style={buttonOutline} onClick={resetToInput}>
                Grade another
              </button>
              <button type="button" style={buttonAccent} onClick={gotoMe}>
                See your progress <ChevronRightGlyph />
              </button>
            </>
          }
        />

        {/* MARK-ON-PHOTO-1 — the student points to one answer; only that question is graded and slotted back. */}
        {markIndex !== null && ws.results[markIndex] && (
          <MarkOnPhotoDialog
            label={`Q${ws.results[markIndex].qNumber}`}
            pages={answerTray.pages.map((p) => ({ id: p.id, prepared: p.prepared, thumbUrl: p.thumbUrl }))}
            busy={markBusy}
            error={markError}
            notice={fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} /> : null}
            onSubmit={(image) => void submitMarkedAnswer(image)}
            onClose={() => { if (!markBusy) { setMarkIndex(null); setMarkError(null); } }}
          />
        )}

        {/* C&I PR-1 — the 5th <ResultsScorecard> variant, opened on grade. The
            bespoke graded views below stay byte-intact underneath as "the graded
            sheet" behind the primary action. */}
        {scorecardOpen && confirmed && ciCode && (
          <ResultsScorecard
            askFirstFeedback={!overlay} // FIRST-FEEDBACK-1 — live, just-graded scorecard only
            limitKey={{ kind: "check-improve", resultKey: ciCode }} // LIMITS-1 PR-2 — multi-question upload
            pdfProgress={livePdf.progress} // PDF-FEEDBACK-1
            pdfError={livePdf.error}
            // MOMENTS-1 M6 — "We couldn't read any answers": Ziggy, then Byte (guide arm, every time).
            allPendingSlot={(ap) => <GuideMomentSlot show={ciProblemMoments && isUnreadAllPending(ap)} moment="m6" step="unread" />}
            variant={withMissingPage(withRevealAnswer(withGuideTarget(checkImproveScorecardVariant({
              returnTicket: overlay
                ? { label: "Back to your tutor", onReturn: overlayReturn }
                : returnTicketInput,
              topicName: ciTopicSource === "mixed" ? "" : confirmed.topicName,
              code: ciCode,
              topicSource: ciTopicSource ?? deriveTopicSource(confirmed.topicSlug, topicTouched),
              response: ws,
              saved: ciSaved,
              ...(isFreeMode ? { signUpToSave: freeSignUpToSave } : {}),
              ...(paperCut && paperNote
                ? {
                    trialPaper: {
                      total: paperCut.total,
                      line: freeLockedLine
                        ? `${FREE_CHECK_COPY.oneQuestionMarked(ws.results[0]?.qNumber ?? 1)} ${freeLockedLine}`
                        : `${paperNote.lead} ${paperNote.upgrade}`,
                    },
                  }
                : {}),
              downloading,
              onReadSheet: () => setScorecardOpen(false),
              onDownloadGraded: () => void downloadGraded(buildMultiPrintProps()),
              ...(confirmed.topicSlug && ciTopicSource !== "mixed"
                ? {
                    onPractiseTopic: () =>
                      gotoWorksheetForTopic(confirmed.subject, confirmed.topicSlug),
                  }
                : {}),
              // START-HERE-1 — each question's OWN chapter when the paper resolved one, else the confirmed one.
              tutorAskFor: (n) => {
                const r = ws.results.find((x) => x.qNumber === n);
                return ciTutorAsk(r?.topicSubject ?? confirmed.subject, r?.topicSlug || confirmed.topicSlug, n);
              },
            }),
            // GUIDE-SCORE-1 — Byte's link: the same topic worksheet as "Practise {topic}".
            confirmed.topicSlug && ciTopicSource !== "mixed"
              ? { to: worksheetForTopicPath(confirmed.subject, confirmed.topicSlug), chapter: confirmed.topicName }
              : null), ws, {
              onReveal: !isFreeMode && user?.uid && !user.isLocalSession ? (i: number) => void revealCiAnswer(i) : null,
              busy: revealBusy,
              error: revealError,
            // MISSING-PAGE-1 (owner rulings A): the Answer Checker's partial-grade path is "Mark it on your photo" (MARK-ON-PHOTO-1: the
            // paper's mark pass — the mark rides THIS paper's slot, charged only when graded, 3 per question). The box's one button
            // opens it on the first listed question with a photo of just that page; the box shrinks as each is marked.
            }), ws, (() => {
              const first = isFreeMode ? -1 : (missingPageSummary(ws)?.indexes.find((i) => isMarkableRow(ws.results[i]) || isNotFoundNotAttempted(ws.results[i])) ?? -1);
              return {
                onUpload: first >= 0 ? () => { setScorecardOpen(false); setMarkError(null); setMarkIndex(first); } : null,
                busy: markBusy,
              };
            })())}
            onClose={() => setScorecardOpen(false)}
          />
        )}

        {/* Honest totals — the graded subtotal excludes pending pages. */}
        <div style={{ ...cardStyle, padding: 24, marginTop: 20 }}>
          <div style={sectionEyebrow}>Score (graded questions)</div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 36,
              fontWeight: 700,
              color: TEXT_FG,
              lineHeight: 1.1,
              marginTop: 6,
            }}
          >
            {ws.gradedMarksAwarded}
            <span style={{ fontSize: 18, color: TEXT_MUTED, fontWeight: 500 }}>
              /{ws.gradedMarksTotal}
            </span>
          </div>
          {/* PR-2 — "X of Y graded", every question that was not graded listed with its
              honest state (never folded into the score). */}
          <NotGradedList results={ws.results} />
          {freeLocked.length > 0 ? (
            <FreeCheckLockedRows
              rows={freeLocked.map((q) => ({ questionNumber: q.questionNumber, questionText: q.questionText }))}
            />
          ) : paperCut && detectedQuestions ? (
            <TrialPaperNote
              cut={paperCut}
              allowance={paperAllowance}
              labels={(cutRows ?? detectedQuestions).map((q) => `Q${q.questionNumber}`)}
            />
          ) : null}
          {/* GRADE-MARKS-1 — the model's summary never states a score that disagrees with the final marks. */}
          {finalSummary && (
            <p style={{ margin: "12px 0 0", fontSize: 13.5, color: TEXT_FG, lineHeight: 1.6 }}>
              <EquationRender text={finalSummary} />
            </p>
          )}
        </div>

        {ciLockOpen && (
          <>
        {/* PART B — graded-solution actions: download the branded PDF + read the
            same branded sheet on screen (mirrors the worksheet, shares the export). */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <button
            type="button"
            style={{ ...buttonAccent, opacity: downloading ? 0.7 : 1 }}
            disabled={downloading}
            onClick={() => void downloadGraded(buildMultiPrintProps())}
          >
            {downloading ? (livePdf.progress ?? "Preparing PDF…") : "↓ Download graded solution"}
          </button>
          <button type="button" style={buttonOutline} onClick={() => toggleRead(buildMultiPrintProps)}>
            {readProps ? "Hide graded sheet" : "Read on screen"}
          </button>
        </div>
        {downloadError && (
          <div style={{ fontSize: 12.5, color: DANGER_FG, marginTop: 8 }}>{downloadError}</div>
        )}
        {readProps && (
          <div style={{ ...cardStyle, padding: 0, marginTop: 14, overflowX: "auto" }}>
            <CheckImproveGradedPrintDoc {...readProps} />
          </div>
        )}

          </>
        )}

        {/* Per-question list — marks + honest pending + mistake grouping + per-step working. */}
        {ciLockOpen ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
          {ws.results.map((g, qi) => {
            const m = g.mistakeSummary ?? { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
            // SCORECARD-MI-1 — the owner's three groups over the ONE count function.
            const chips = groupRows(effectiveTypeCounts({ ...g, mistakeSummary: m })).filter((r) => r.count > 0);
            const notAttemptedQ = isQuestionNotAttempted(g);
            // PR-2 (B7) — this question's chips in MARKS when the grade carries them.
            const qMarks = questionMarksLost(g);
            const markChips = qMarks ? marksGroupRows(qMarks).filter((r) => r.marks > 0) : [];
            const graded = isGradedQuestion(g);
            // PART A: per-question steps (same AnnotatedStepRow as single-Q),
            // expandable so a multi-question paper isn't a wall of steps. Keyed by
            // array index (not qNumber) so a grader-mislabelled duplicate qNumber
            // can't collide the React key or expand two cards in lockstep.
            // B8 — crossed-out attempts are drawn apart, struck; never inside the marked working.
            const { marked: steps, withdrawn } = splitWithdrawnSteps(g.annotatedSteps ?? []);
            // REVEAL-ANSWER-1 — a question the student chose to see the answer to opens on its stored worked solution.
            const canExpand = graded && (steps.length + withdrawn.length > 0 || (isRevealedRow(g) && !!g.modelSolution));
            const open = !!expandedQ[qi];
            // OR-LIVE L1 — by occurrence, so two questions printed "Q5" keep their own text.
            const qText = detectedTextForResult(detectedQuestions, ws.results, qi);
            const toggle = () => setExpandedQ((p) => ({ ...p, [qi]: !p[qi] }));
            return (
              <div key={qi} style={{ ...cardStyle, padding: 16 }}>
                <div
                  role={canExpand ? "button" : undefined}
                  tabIndex={canExpand ? 0 : undefined}
                  aria-expanded={canExpand ? open : undefined}
                  onClick={canExpand ? toggle : undefined}
                  onKeyDown={
                    canExpand
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggle();
                          }
                        }
                      : undefined
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    flexWrap: "wrap",
                    cursor: canExpand ? "pointer" : "default",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, color: TEXT_FG }}>
                    {canExpand && (
                      <span style={{ color: TEXT_MUTED, fontSize: 12 }}>{open ? "▾" : "▸"}</span>
                    )}
                    Q{g.qNumber}
                  </div>
                  {!graded ? (
                    <span style={{ ...chipBase, color: WARNING_FG }} data-grade-state={gradeStateOf(g)}>
                      Not marked
                    </span>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      {markChips.map(({ group, marks }) => (
                        <span key={group.key} data-group={group.key} data-marks={marks} style={{ ...chipBase, color: GROUP_TONE[group.colorKey].fg }}>
                          {group.label} · {marksWithUnit(marks)}
                        </span>
                      ))}
                      {qMarks && qMarks.unattempted > 0 && (
                        <span data-group="not-attempted" data-marks={qMarks.unattempted} style={{ ...chipBase, color: TEXT_MUTED }}>
                          {NOT_ATTEMPTED.label} · {marksWithUnit(qMarks.unattempted)}
                        </span>
                      )}
                      {qMarks && qMarks.untyped > 0 && (
                        <span data-group="untyped" data-marks={qMarks.untyped} style={{ ...chipBase, color: TEXT_MUTED }}>
                          {isOptionOnlyQuestion(g) ? OPTION_ONLY_LABEL : UNTYPED_MARKS_LABEL} · {marksWithUnit(qMarks.untyped)}
                        </span>
                      )}
                      {!qMarks && chips.map(({ group, count }) => (
                        <span key={group.key} data-group={group.key} style={{ ...chipBase, color: GROUP_TONE[group.colorKey].fg }}>
                          {group.label} · {countWithUnit(count)}
                        </span>
                      ))}
                      {notAttemptedQ && !qMarks && (
                        <span style={{ ...chipBase, color: TEXT_MUTED }}>{NOT_ATTEMPTED.label}</span>
                      )}
                      <span
                        style={{
                          fontFamily: FONT_DISPLAY,
                          fontWeight: 700,
                          fontSize: 16,
                          color: TEXT_FG,
                        }}
                      >
                        {g.marksAwarded}
                        <span style={{ fontSize: 13, color: TEXT_MUTED, fontWeight: 500 }}>
                          /{g.totalMarks}
                        </span>
                      </span>
                    </div>
                  )}
                </div>
                {/* PR-2 (B8) — a question that was not graded says so in the owner's words. */}
                <GradeStateNotice question={g} />
                {/* MARK-ON-PHOTO-1 — point to the answer instead of re-uploading the paper (signed-in only). */}
                {!isFreeMode && (isMarkableRow(g) || isNotFoundNotAttempted(g)) && (
                  <MarkOnPhotoButton label={`Q${g.qNumber}`} disabled={markBusy} onClick={() => { setMarkError(null); setMarkIndex(qi); }} />
                )}
                {graded && g.teacherNote && (
                  <p style={{ margin: "10px 0 0", fontSize: 13, color: TEXT_MUTED, lineHeight: 1.55 }}>
                    <EquationRender text={g.teacherNote} />
                  </p>
                )}
                {canExpand && !open && (
                  <button
                    type="button"
                    onClick={toggle}
                    style={{
                      marginTop: 10,
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: PRIMARY_GREEN,
                      fontFamily: FONT_SANS,
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Show step-by-step working ▸
                  </button>
                )}
                {canExpand && open && (
                  <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                    {qText && (
                      <div style={{ fontSize: 13, color: TEXT_FG, lineHeight: 1.5, fontFamily: FONT_SERIF }} data-testid="ci-q-text">
                        {/* SCORECARD-MI-1 W3 — the question's maths renders like its steps (GA-40). */}
                        <EquationRender text={qText} />
                      </div>
                    )}
                    {steps.map((step) => (
                      <AnnotatedStepRow key={step.stepNumber} step={stepForDisplay(step, g)} objective={g.objective} />
                    ))}
                    <WithdrawnWorkBlock steps={withdrawn} />
                    <RubricBlock rubric={g.rubric} />
                    <ModelSolutionCard modelSolution={g.modelSolution} question={g} steps={steps} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        ) : ciLockLocked ? (
          <LockedDetailLazy scoreLine={`${ws.gradedMarksAwarded} of ${ws.gradedMarksTotal}`} />
        ) : null}

        {saveStatus === "save-failed" && (
          <div style={{ fontSize: 12.5, color: DANGER_FG, marginTop: 14 }}>
            Result shown, save unavailable. Your grading is fine — we just
            couldn't write to your mistake history this time.
          </div>
        )}
        {saveStatus === "no-user" && isFreeMode && <FreeCheckSavePrompt inline />}
        {saveStatus === "no-user" && !isFreeMode && (
          <div style={{ fontSize: 12.5, color: TEXT_MUTED, marginTop: 14 }}>
            Sign in to save these mistakes to your progress.
          </div>
        )}
      </div>,
      "Graded paper",
    );
  }

  /* ────────────────── RESULT VIEW ────────────────── */

  // Defensive: the gate above guarantees result+resultCtx here (wsResult already
  // returned), but the compound condition no longer narrows them for the compiler.
  if (!result || !resultCtx) return null;

  // PR-2 (B8 + owner addendum) — an answer that was NOT graded gets no score ring, no mistake
  // summary and no save line: only its honest state, in the owner's words. Nothing was marked,
  // scored 0 or recorded (no MI entry, no attempt, no session record).
  if (!isGradedQuestion(result)) {
    return withChrome(
      <div
        className="lt-ci-notgraded"
        data-testid="ci-single-not-graded"
        style={{ maxWidth: 1500, margin: "0 auto", padding: PAGE_PADDING, fontFamily: FONT_SANS, minWidth: 0 }}
      >
        <PageHeader
          showBack
          onBack={resetToInput}
          eyebrow="Answer Checker · Not graded"
          title={`${resultCtx.topicName || resultCtx.subject} · ${
            resultCtx.question.length > 60 ? resultCtx.question.slice(0, 57) + "…" : resultCtx.question
          }`}
          // MISSING-PAGE-1 (review S1): a single answer not found / not read stays NOT GRADED (never a final 0), with the owner's
          // single-question line and "Upload it again".
          description="Nothing was marked, scored 0 or saved for this answer."
          actions={
            <button type="button" style={buttonAccent} onClick={resetToInput}>
              {SINGLE_REUPLOAD_ACTION}
            </button>
          }
        />
        <div style={{ ...cardStyle, padding: 24 }} data-testid="ci-single-reupload">
          <GradeStateNotice question={result} />
          <p><b>{SINGLE_REUPLOAD_LINE}</b></p>
        </div>
      </div>,
      "Graded result",
    );
  }

  const totalMarks = result.totalMarks;
  const marksAwarded = result.marksAwarded;
  const pct = Math.round(result.percentage ?? 0);
  const ringColor =
    pct >= 70 ? ACCENT_FG : pct >= 40 ? WARNING_FG : DANGER_FG;
  const summary = result.mistakeSummary ?? {
    conceptual: 0,
    calculation: 0,
    silly: 0,
    presentation: 0,
  };
  // SCORECARD-MI-1 — what this answer may show: no type on full marks; counts, never marks.
  const shownCounts = effectiveTypeCounts({ ...result, mistakeSummary: summary });
  const singleNotAttempted = isQuestionNotAttempted(result);
  // PR-2 (B8) — a crossed-out attempt is never "where you lost marks" (it was not marked).
  const markedSteps = splitWithdrawnSteps(result.annotatedSteps).marked;
  const lostSteps = markedSteps.filter((s) => s.status !== "correct");
  const singleTutorAsk = ciTutorAsk(resultCtx.subject, resultCtx.topicSlug, 1);

  return withChrome(
    <div
      style={{
        maxWidth: 1500,
        margin: "0 auto",
        padding: PAGE_PADDING,
        fontFamily: FONT_SANS,
        minWidth: 0,
      }}
    >
      {isFreeMode && <FreeCheckResultBar />}
      {/* LOW-END-1 R2: the last stage — the grade came back. */}
      {gradeStage?.kind === "done" && (
        <div role="status" data-testid="ci-grade-stage-done" style={{ fontSize: 12, fontWeight: 700, color: PRIMARY_GREEN, margin: "0 0 6px" }}>
          &#10003; {gradingStageLabel(gradeStage)}
        </div>
      )}
      <PageHeader
        showBack
        onBack={resetToInput}
        eyebrow="Answer Checker · Graded result"
        title={`${resultCtx.topicName || resultCtx.subject} · ${
          resultCtx.question.length > 60
            ? resultCtx.question.slice(0, 57) + "…"
            : resultCtx.question
        } (${resultCtx.marks} marks)`}
        description={`Examiner-style grading from the live grader — marks${
          resultCtx.marksSource === "stated"
            ? ", subject & topic read from the question"
            : resultCtx.marksSource === "inferred"
              ? " estimated from the question, plus subject & topic"
              : ", subject & topic"
        } auto-detected. Mistakes categorised. Next action queued.`}
        actions={
          <>
            <button type="button" style={buttonOutline} onClick={resetToInput}>
              Grade another
            </button>
            <button type="button" style={buttonAccent} onClick={gotoPracticeForResult}>
              Practice this mistake type <ChevronRightGlyph />
            </button>
          </>
        }
      />

      {/* C&I PR-1 — the 5th <ResultsScorecard> variant on the single-question
          path (the grade adapted into the same unified one-question shape). The
          bespoke graded view below stays byte-intact as "the graded sheet". */}
      {scorecardOpen && ciCode && (
        <ResultsScorecard
          askFirstFeedback={!overlay} // FIRST-FEEDBACK-1 — live, just-graded scorecard only
          limitKey={{ kind: "check-improve", resultKey: ciCode }} // LIMITS-1 PR-2 — single question
          pdfProgress={livePdf.progress} // PDF-FEEDBACK-1
          pdfError={livePdf.error}
          // MOMENTS-1 M6 — "We couldn't read any answers": Ziggy, then Byte (guide arm, every time).
          allPendingSlot={(ap) => <GuideMomentSlot show={ciProblemMoments && isUnreadAllPending(ap)} moment="m6" step="unread" />}
          variant={withMissingPage(withGuideTarget(checkImproveScorecardVariant({
              returnTicket: overlay
                ? { label: "Back to your tutor", onReturn: overlayReturn }
                : returnTicketInput,
            topicName: resultCtx.topicName,
            code: ciCode,
            topicSource: ciTopicSource ?? deriveTopicSource(resultCtx.topicSlug, topicTouched),
            response: withEffectiveCounts(singleCheckToWorksheetResponse(result)),
            saved: ciSaved,
            ...(isFreeMode ? { signUpToSave: freeSignUpToSave } : {}),
            downloading,
            onReadSheet: () => setScorecardOpen(false),
            onDownloadGraded: () => void downloadGraded(buildSinglePrintProps()),
            ...(resultCtx.topicSlug ? { onPractiseTopic: gotoWorksheetForResult } : {}),
            tutorAskFor: (n) => ciTutorAsk(resultCtx.subject, resultCtx.topicSlug, n),
          }),
          // GUIDE-SCORE-1 — Byte's link: the same topic worksheet as "Practise {topic}".
          resultCtx.topicSlug
            ? { to: worksheetForTopicPath(resultCtx.subject, resultCtx.topicSlug), chapter: resultCtx.topicName }
            : null),
          // MISSING-PAGE-1 (owner rulings A): a single answer not found / not read — "We couldn't find / read your answer — upload it
          // again": back to the input with the SAME question and code (stable MI ids). The unread check charged nothing.
          withEffectiveCounts(singleCheckToWorksheetResponse(result)), { single: true, onUpload: resetToInput })}
          // ONE-MINUTE-1 step 3: under the typed result, one line to the existing Upload tab.
          belowScore={!overlay && ladderTyped ? <LadderPhotoCta
              onTap={ciLadderPhoto}
              onMore={resultCtx?.topicSlug ? () => ciLadderMore({ subject: resultCtx.subject, chapter: resultCtx.topicSlug }) : undefined}
            /> : undefined}
          onClose={() => setScorecardOpen(false)}
        />
      )}

      {/* The RESULT view reflows on the same rule as the input view (§2.1): fluid,
          container-relative, no window-derived value. The 7:5 proportion the old grid
          had is preserved by flex-GROW (7 vs 5) while both bases fit; when they do
          not, the summary rail wraps under the score instead of being crushed.
          Unlike the input view, this rail STAYS — it carries the mistake summary and
          the save state (§4.8), which are the student's result, not help text. */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 24,
          alignItems: "flex-start",
          minWidth: 0,
        }}
      >
        {/* LEFT — score + annotated steps + teacher note */}
        <div style={{ display: "flex", flex: "7 1 400px", flexDirection: "column", gap: 20, minWidth: 0 }}>
          <div style={{ ...cardStyle, padding: 24 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div style={sectionEyebrow}>Score</div>
                <div
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: 36,
                    fontWeight: 700,
                    color: TEXT_FG,
                    lineHeight: 1.1,
                    marginTop: 6,
                  }}
                >
                  {marksAwarded}
                  <span style={{ fontSize: 18, color: TEXT_MUTED, fontWeight: 500 }}>
                    /{totalMarks}
                  </span>
                </div>
              </div>
              <div
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: "50%",
                  border: `4px solid ${ringColor}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 700,
                  fontSize: 18,
                  color: ringColor,
                }}
              >
                {pct}%
              </div>
            </div>
          </div>

          {ciLockOpen ? (
            <>
          {/* PART B — graded-solution actions: download the branded PDF + read the
              same branded sheet on screen (shares the worksheet export core). */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              style={{ ...buttonAccent, opacity: downloading ? 0.7 : 1 }}
              disabled={downloading}
              onClick={() => void downloadGraded(buildSinglePrintProps())}
            >
              {downloading ? (livePdf.progress ?? "Preparing PDF…") : "↓ Download graded solution"}
            </button>
            <button type="button" style={buttonOutline} onClick={() => toggleRead(buildSinglePrintProps)}>
              {readProps ? "Hide graded sheet" : "Read on screen"}
            </button>
          </div>
          {downloadError && <div style={{ fontSize: 12.5, color: DANGER_FG }}>{downloadError}</div>}
          {readProps && (
            <div style={{ ...cardStyle, padding: 0, overflowX: "auto" }}>
              <CheckImproveGradedPrintDoc {...readProps} />
            </div>
          )}

          <div style={{ ...cardStyle, padding: 24 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
                gap: 12,
              }}
            >
              <div style={sectionEyebrow}>Annotated steps</div>
              <span style={chipBase}>
                {markedSteps.length} step
                {markedSteps.length === 1 ? "" : "s"}
              </span>
            </div>
            {result.annotatedSteps.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13, color: TEXT_MUTED, lineHeight: 1.55 }}>
                The grader did not return any annotated steps for this answer.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {splitWithdrawnSteps(result.annotatedSteps).marked.map((step) => (
                  <AnnotatedStepRow key={step.stepNumber} step={stepForDisplay(step, result)} objective={result.objective} />
                ))}
                {/* PR-2 (B8) — crossed-out work apart, struck; the marking scheme apart from the note. */}
                <WithdrawnWorkBlock steps={result.annotatedSteps} />
                <RubricBlock rubric={result.rubric} />
              </div>
            )}
          </div>

          {/* AC-SOLUTION-1 — the complete correct solution (display only); nothing when the server had none. */}
          <ModelSolutionCard modelSolution={result.modelSolution} question={result} steps={markedSteps} />

          {result.teacherNote && (
            <div style={{ ...cardStyle, padding: 24 }}>
              <div style={{ ...sectionEyebrow, marginBottom: 12 }}>Examiner note</div>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: TEXT_FG,
                  whiteSpace: "pre-wrap",
                }}
              >
                <EquationRender text={result.teacherNote} />
              </p>
            </div>
          )}
            </>
          ) : ciLockLocked ? (
            <LockedDetailLazy scoreLine={`${marksAwarded} of ${totalMarks}`} />
          ) : null}
        </div>

        {/* RIGHT — mistake summary + save status + next actions */}
        <div style={{ display: "flex", flex: "5 1 260px", flexDirection: "column", gap: 20, minWidth: 0 }}>
          <div style={{ ...cardStyle, padding: 24 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
                gap: 12,
              }}
            >
              <div style={sectionEyebrow}>Mistake summary</div>
              <span style={chipBase}>This answer</span>
            </div>
            {/* PR-2 (B7) — where this answer's marks went, in MARKS (v2 grades only). */}
            {questionMarksLost(result) && <MarksLostLines marks={questionMarksLost(result)!} incomplete={questionNotAttemptedSplit(result).incomplete > 0} />}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {(Object.keys(MISTAKE_LABELS) as MistakeType[]).map((key) => {
                const meta = MISTAKE_LABELS[key];
                const count = shownCounts[key] ?? 0;
                const group = mistakeGroupOf(key);
                return (
                  <div
                    key={key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: 12,
                      borderRadius: 10,
                      background: MUTED_BG,
                    }}
                  >
                    <div
                      style={{
                        height: 10,
                        width: 10,
                        borderRadius: "50%",
                        background: meta.fg,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: TEXT_FG,
                          lineHeight: 1.3,
                        }}
                      >
                        {meta.label}
                      </div>
                      <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 2 }}>
                        {group ? `${group.label} · ${group.heading}` : ""}
                      </div>
                      <div style={{ fontSize: 12, color: TEXT_MUTED, marginTop: 2 }}>
                        {count === 0
                          ? "No mistakes of this type"
                          : `${countWithUnit(count)} on this answer`}
                      </div>
                    </div>
                    <span
                      style={{
                        ...chipBase,
                        background: count > 0 ? meta.bg : MUTED_BG,
                        color: count > 0 ? meta.fg : TEXT_MUTED,
                        border: `1px solid ${count > 0 ? meta.bg : BORDER}`,
                      }}
                    >
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
            {singleNotAttempted && (
              <p data-testid="ci-not-attempted" style={{ margin: "12px 0 0", fontSize: 12.5, color: TEXT_FG, lineHeight: 1.5 }}>
                {NOT_ATTEMPTED.note}
              </p>
            )}
            <p style={{ margin: "12px 0 0", fontSize: 12, color: TEXT_MUTED, lineHeight: 1.5 }}>
              These are counts of mistakes the grader named, not marks — no synthesised
              trends or invented categories.
            </p>
          </div>

          <div
            style={{
              ...cardStyle,
              padding: 20,
              background:
                saveStatus === "save-failed"
                  ? DANGER_SOFT
                  : saveStatus === "saved"
                    ? SECONDARY_BG
                    : MUTED_BG,
              borderColor:
                saveStatus === "save-failed"
                  ? DANGER_SOFT
                  : saveStatus === "saved"
                    ? ACCENT_SOFT
                    : BORDER,
            }}
          >
            <div style={sectionEyebrow}>Mistake history</div>
            {saveStatus === "saved" && (
              <p style={{ margin: "10px 0 0", fontSize: 13, color: ACCENT_FG, lineHeight: 1.55 }}>
                ✓ Saved to your mistake history.
              </p>
            )}
            {saveStatus === "saving" && (
              <p style={{ margin: "10px 0 0", fontSize: 13, color: TEXT_MUTED, lineHeight: 1.55 }}>
                Saving to your mistake history…
              </p>
            )}
            {saveStatus === "save-failed" && (
              <p style={{ margin: "10px 0 0", fontSize: 13, color: DANGER_FG, lineHeight: 1.55 }}>
                Result shown, save unavailable. Your grading is fine — we just
                couldn't write to your mistake history this time.
              </p>
            )}
            {saveStatus === "no-user" && isFreeMode && <FreeCheckSavePrompt inline />}
            {saveStatus === "no-user" && !isFreeMode && (
              <>
                <p
                  style={{
                    margin: "10px 0 0",
                    fontSize: 13,
                    color: TEXT_FG,
                    lineHeight: 1.55,
                  }}
                >
                  Sign in to save mistake history. This grading is shown for
                  this session only.
                </p>
                <div style={{ marginTop: 12 }}>
                  <button type="button" style={buttonOutline} onClick={gotoLogin}>
                    Sign in to save history <ChevronRightGlyph />
                  </button>
                </div>
              </>
            )}
            {saveStatus === "idle" && (
              <p style={{ margin: "10px 0 0", fontSize: 13, color: TEXT_MUTED, lineHeight: 1.55 }}>
                Preparing to update your mistake history…
              </p>
            )}
          </div>

          <div style={{ ...cardStyle, padding: 20 }}>
            <div style={sectionEyebrow}>Next actions</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
              {/* TUTOR-MI-FIX-1 A2 - the tutor opens on THIS answer: its working, step marks and mistake types. */}
              {singleTutorAsk && (
                <button
                  type="button"
                  data-testid="ci-ask-tutor-about-this"
                  onClick={singleTutorAsk.onAsk}
                  style={{
                    ...buttonAccent,
                    width: "100%",
                    justifyContent: "space-between",
                    height: 44,
                  }}
                >
                  <span>{TUTOR_ABOUT_THIS_LABEL}</span>
                  <ChevronRightGlyph />
                </button>
              )}
              <button
                type="button"
                onClick={gotoPracticeForResult}
                style={{
                  ...buttonOutline,
                  width: "100%",
                  justifyContent: "space-between",
                  height: 44,
                }}
              >
                <span>Practice this topic</span>
                <ChevronRightGlyph />
              </button>
              <button
                type="button"
                onClick={gotoWorksheetForResult}
                style={{
                  ...buttonOutline,
                  width: "100%",
                  justifyContent: "space-between",
                  height: 44,
                }}
              >
                <span>Generate a targeted worksheet</span>
                <ChevronRightGlyph />
              </button>
              <button
                type="button"
                onClick={gotoTopicHubForResult}
                style={{
                  ...buttonOutline,
                  width: "100%",
                  justifyContent: "space-between",
                  height: 44,
                }}
              >
                <span>
                  {resultCtx.topicSlug ? "Open Topic Hub" : "Open Exam Trends"}
                </span>
                <ChevronRightGlyph />
              </button>
              <button
                type="button"
                onClick={gotoExamTrends}
                style={{
                  ...buttonOutline,
                  width: "100%",
                  justifyContent: "space-between",
                  height: 44,
                }}
              >
                <span>See exam trends</span>
                <ChevronRightGlyph />
              </button>
              <button
                type="button"
                onClick={gotoMe}
                style={{
                  ...buttonOutline,
                  width: "100%",
                  justifyContent: "space-between",
                  height: 44,
                }}
              >
                <span>See full progress in Me</span>
                <ChevronRightGlyph />
              </button>
            </div>
            <p style={{ margin: "12px 0 0", fontSize: 12, color: TEXT_MUTED, lineHeight: 1.5 }}>
              All links route inside the production app and remember you came
              from Answer Checker.
            </p>
          </div>

          {lostSteps.length > 0 && (
            <div style={{ ...cardStyle, padding: 20 }}>
              <div style={sectionEyebrow}>Where you lost marks</div>
              <ul style={{ margin: "10px 0 0", paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: TEXT_FG }}>
                {lostSteps.map((s) => (
                  <li key={s.stepNumber}>
                    <strong>Step {s.stepNumber}:</strong>{" "}
                    {stepDisplay(effectiveStepStatus(s), s.mistakeType).kind === "not-attempted"
                      ? NOT_ATTEMPTED.label
                      : <EquationRender text={stepAnnotationText(s) || s.description || "Marks deducted"} />}
                    {s.marksDeducted > 0 && stepDisplay(effectiveStepStatus(s), s.mistakeType).showDeduction && (
                      <span style={{ color: DANGER_FG }}> · −{s.marksDeducted}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>,
    "Your result",
  );
};

/**
 * Entitlement gate — IN-COMPONENT, never route-level.
 *
 * `/check-improve` was a bare <Route> and this component read only `useAuth`, so a
 * SIGNED-OUT visitor could trigger Gemini vision grading — the most expensive call
 * the product makes — while the pricing page lists "Solution Checker / Check &
 * Improve" as excluded from Free (PricingPage:39) and sold in Premium (:58). The
 * product contradicted its own published packaging.
 *
 * The gate lives here rather than on the route because `App.tsx` is frozen: two ops
 * gates assert it shows zero diff against the PR base, and the overlay acceptance
 * gate pins the route element as a BARE `<DesktopCheckImprovePage />` (GUARD 5).
 * In-component gating reaches the identical outcome with no `App.tsx` change.
 *
 * ★ THE WRAPPER MUST FORWARD `overlay`, and this is not cosmetic. Three gate
 * assertions constrain the exported symbol, not just its name:
 *   GUARD 6 — the type is `React.FC<{ overlay?: CheckImproveOverlayProps }>`
 *   GUARD 5 — App renders `<DesktopCheckImprovePage />` with NO props
 *   HOST    — TutorCheckImproveOverlay renders `<DesktopCheckImprovePage overlay={{ onClose }} />`
 * A wrapper that dropped the prop would still satisfy a reading of the spec and
 * still pass typecheck, but would silently break the tutor's C&I overlay at
 * runtime by swallowing `onClose`. Forwarding keeps all three green and the
 * overlay working; the render test below is the proof, not this comment.
 *
 * Gating the COMPONENT also gates the overlay, which is correct: the overlay only
 * opens from the tutor, which is itself premium-gated, so a premium user reaching
 * it passes this gate too.
 */
const DesktopCheckImprovePage: React.FC<{ overlay?: CheckImproveOverlayProps }> = ({ overlay }) =>
  // FREE-CHECK-1b branches HERE, in the C&I wrapper — never inside the shared
  // RequirePremium (N11). Flag off, or the tutor overlay: exactly the gate below, as
  // before. The flag is a build-time constant, so this branch never flips on a mount.
  !overlay && isFreeCheckClientEnabled() ? (
    <FreeCheckCheckImprovePage />
  ) : (
    <RequirePremium featureLabel="Answer Checker">
      <DesktopCheckImprovePageInner overlay={overlay} />
    </RequirePremium>
  );

const FREE_CHECK_MODE: FreeCheckInnerMode = { mode: "free" };

/**
 * "Ends <date>" ("8 October 2026"): the end of a trial window that starts at `startMs`.
 * The R9 offer passes now (the window the tap would start); the T2 confirmation passes
 * the stored start of the trial that already began.
 */
function trialEndsOnLabel(startMs: number): string {
  return new Date(startMs + trialDaysForStart(startMs) * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * FREE-CHECK-1b — the wrapper when the client flag is on (direct visits only).
 *
 *   auth loading          → the gate, exactly as today (its "Checking your session…")
 *   signed OUT            → the page, in free-check mode: one upload (R1–R4)
 *   signed IN, result
 *   waiting on the device → saved through recordMistake + recordAttempt (R8), then —
 *                           once the subscription has HYDRATED, and only for a student
 *                           who is neither premium nor an expired trial — the trial offer
 *                           (R9). Nothing starts a trial but the tap.
 *   everyone else         → the gate, exactly as today (the lock stays, P16)
 *
 * ★ N15 — "Start my free trial" calls `startTrial()` on THIS component's
 * useSubscription, then REMOUNTS the gate: RequirePremium is not mounted while the
 * offer shows, so it mounts fresh and reads the trial `activateTrial` just cached.
 * The shell chrome's own instances (App.tsx / DesktopShell.tsx, both forbidden here)
 * stay stale until their next mount — pre-existing, and noted in the report.
 */
const FreeCheckCheckImprovePage: React.FC = () => {
  const { user, loading } = useAuth();
  const subscription = useSubscription();
  const navigate = useNavigate();
  const phase = useFreeCheckReturn(loading ? null : user, true);
  const [offerClosed, setOfferClosed] = useState(false);
  // ACT-FREECHECK-1 — the result the replay just saved (in memory), shown before the next action.
  const restored: FreeCheckRestoredProps | undefined =
    phase === "saved" && user
      ? {
          result: getSavedFreeCheckResult(user.uid),
          showBuy: showPackLine(subscription.status, subscription.hydrated),
        }
      : undefined;
  // Sign-out (or auth settled with nobody): forget any held result so the next account never sees it.
  const signedOut = !loading && !user;
  useEffect(() => {
    if (signedOut) clearAllSavedFreeCheckResults();
  }, [signedOut]);
  const closeRestored = () => {
    clearSavedFreeCheckResult(user?.uid);
    setOfferClosed(true);
  };

  const gated = (
    <RequirePremium featureLabel="Answer Checker">
      <DesktopCheckImprovePageInner />
    </RequirePremium>
  );

  if (loading) return gated;
  if (!user) return <DesktopCheckImprovePageInner freeCheck={FREE_CHECK_MODE} />;
  if (phase === "saving" || (phase === "saved" && !offerClosed && !subscription.hydrated)) {
    return <DesktopCheckImprovePageInner freeCheck={{ mode: "return", step: "saving" }} />;
  }
  // TRIAL-ON-SIGNUP-1 · T2 — a NEW account whose trial THIS session started at sign-up
  // gets the confirmation instead of the offer. The date is the trial's REAL end, derived
  // from the hydrated record's stored start (start + the trial's length), never from today.
  // "Check my next answer" closes it: the gate remounts fresh, open (the trial is cached).
  const trialStartMsForLabel = subscription.status.trialStartDate
    ? Date.parse(subscription.status.trialStartDate)
    : NaN;
  if (
    phase === "saved" &&
    !offerClosed &&
    subscription.hydrated &&
    subscription.isTrialActive &&
    Number.isFinite(trialStartMsForLabel) &&
    wasTrialStartedAtSignUp(user.uid)
  ) {
    return (
      <DesktopCheckImprovePageInner
        freeCheck={{
          mode: "return",
          step: "confirmed",
          endsOn: trialEndsOnLabel(trialStartMsForLabel),
          onContinue: closeRestored,
          restored,
        }}
      />
    );
  }
  if (
    phase === "saved" &&
    !offerClosed &&
    subscription.hydrated &&
    !subscription.isPremium &&
    !subscription.isTrialExpired
  ) {
    return (
      <DesktopCheckImprovePageInner
        freeCheck={{
          mode: "return",
          step: "offer",
          endsOn: trialEndsOnLabel(Date.now()),
          onStartTrial: () => {
            // TRIAL-CTA-1 — the offer renders only when hydrated, not premium and never
            // trialled (the condition above), which is the existing eligibility rule, so
            // this call takes effect. free_check_trial_start still counts the TAP;
            // trial_start counts the start.
            subscription.startTrial();
            trackNamedEvent("trial_start");
            trackNamedEvent("free_check_trial_start");
            closeRestored();
          },
          // TRIAL-ON-SIGNUP-1 · T2 — an existing account that declines goes HOME, never
          // to a locked page (it used to fall through to the Premium lock).
          onMaybeLater: () => {
            closeRestored();
            navigate("/");
          },
          restored,
        }}
      />
    );
  }
  // ACT-FREECHECK-1 — saved, but neither the confirmation nor the offer applies (a paid pass, an expired
  // trial): the result still comes first, then the way on. Only when there is a result to show.
  if (phase === "saved" && !offerClosed && subscription.hydrated && restored?.result) {
    return (
      <DesktopCheckImprovePageInner
        freeCheck={{ mode: "return", step: "result", onContinue: closeRestored, restored }}
      />
    );
  }
  return gated;
};

export default DesktopCheckImprovePage;
