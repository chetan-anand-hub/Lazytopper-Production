// src/pages/FullMockPage.tsx
//
// FULL MOCK — built to LazyTopper_FullMock_Design_Spec_LOCKED_2026-07-09 +
// mockup v1, inheriting the merged Chapter Test (#374/#380) and building only
// the DELTAS: whole-subject board paper (A–E, ~38Q/80mk) · DUAL-SOURCE draw
// (predicted + canonical via fullMockBlueprint → drawBalancedSet) · ALWAYS-ON
// 3-hour PERSISTED WALL-CLOCK timer (§8a — startedAt + durationMs, remaining
// computed from Date.now(); never a ticking counter that dies with the tab) ·
// per-interaction autosave + resume + guarded exit · §8b focus aggregates ·
// subject-scoped history OVERLAY panel + pending banner (worksheet pattern) ·
// scorecard with the section AND chapter lenses. TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, superseding the old
// "NO board-readiness projection"): a fully graded 80-mark paper also shows the full-paper line, the trend across the
// student's own full tests and a labelled board ESTIMATE range (lib/fullmock/boardEstimate.ts).
//
// Reused byte-unchanged: ChapterTestNavigator, PreSubmitConfirm +
// ChapterTestUploadPanel (additive copy props only), scoreObjectiveSection +
// buildChapterTestResponse (via fullMockGradeService), the shared grader, the
// Universal <ResultsScorecard>, the worksheet PDF exporters, and CT_CSS (the
// page renders inside `.lt-ct.lt-fm`; FM_CSS carries only the deltas).
// ONE responsive component — pure-CSS reflow, 360px verified.

import { meBackFromSearch } from "../lib/nav/meBack";
import { useActiveTime } from "../components/meProgress/useActiveTime";
import { notAttemptedNoteFor } from "../lib/notAttemptedLine";
import { deltaArrow, notAttemptedDeltaNote } from "../components/results/scoreDelta";
import { isRevealAnswerDisabled, revealableRows } from "../lib/revealAnswer";
import { paperSessionSubject, repairRecordSubject, withPaperSubjects } from "../lib/paperSubject";
import { isAwaitingUploadRow, isRevealedRow } from "../lib/revealAnswerCopy";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
// DEPLOY-MIDTEST-1: a deploy mid-sitting never reloads the page (guard + chunk warm-up; optional lazy parts fail quietly).
import ChunkQuietBoundary from "../components/ChunkQuietBoundary";
import { useSittingGuard } from "../lib/sittingWarm";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { trackUxEvent } from "../services/uxTelemetry";
import { PageGuide } from "../components/guide/pages/pageGuides";
import { PreTestSlot } from "../components/guide/pages/preTestSlot";
import { MathText } from "../components/question/MathText";
// LOW-END-1: maths on the first screen — KaTeX up front, never a plain-text stand-in.
import "../components/question/katexEager";
import { QuestionVisualAid } from "../components/question/QuestionVisualAid";
import type { AnswerSheetUpload, WorksheetGradeResponse } from "../ai/aiClient";
import {
  effectivePaperCounts,
  isQuestionNotAttempted,
  gradeStateOf,
  pendingBreakdown,
  paperMarksLost,
} from "../lib/mistakeDisplay";
import { coachingLineWithIncomplete } from "../lib/notAttemptedSplit";
import type { PersistedWorksheet } from "../services/worksheetSessionStore";
import {
  getSessionRecordsFromCloud,
  getSessionRecordsFromCloudIn,
  getSessionPerQuestion,
  mintUniqueFullMockNomenclature,
  nameForCode,
  onRecordRelocated,
  RecordCodeCheckError,
  RECORD_CODE_CHECK_FAILED_LINE,
  isGradedPaperRecord,
  buildFullMockSessionRecord,
  type SessionRecord,
  type SessionSubject,
  type SessionFocusAggregates,
} from "../services/sessionRecords";
import { scoreObjectiveSection, type ObjectiveScore } from "../services/chapterTestGradeService";
import {
  buildFullMockResponse,
  writeFullMockPartialRecord,
  gradeFullMockUpload,
  markFullMockQuestion,
  gradeFullMockMissingPage,
  revealFullMockQuestion,
} from "../services/fullMockGradeService";
import { MARK_ON_PHOTO_ACTION, MARK_STILL_UNREAD_COPY, bankMarkableRows, markErrorMessage, uploadedPhotoPages } from "../services/markOnPhoto";
import {
  saveFullMockPaperSnapshot,
  fetchFullMockPaperSnapshot,
  deleteFullMockPaperSnapshot,
  type FullMockPaperSnapshot,
} from "../services/fullMockPaperStore";
// AWAIT-1-PAPERS — a downloaded paper is kept, its code shown, and Section A tapped in at upload.
import {
  CONTINUED_ELSEWHERE_LINE,
  STATUS_UNKNOWN_LINE,
  picksMayContinue,
  readPaperRecordStatus,
  recordPaperDownload,
} from "../components/papers/paperDownloadRecord";
import PaperDownloadedNote from "../components/papers/PaperDownloadedNote";
import PassOwnerOfferLazy from "../components/passOwnerOffers/PassOwnerOfferLazy";
import SectionAPicker from "../components/papers/SectionAPicker";
import {
  FM_DURATION_MS,
  blueprintRowArithmetic,
  drawFullMock,
  fullMockObjectiveQuestions,
  fullMockSubjectiveQuestions,
  type DrawnFullMock,
  type FMSubject,
} from "../components/fullmock/fullMockBlueprint";
import { CbqShareNote } from "../lib/cbq/CbqShareNote";
import { freeTsWeeklyDisabled } from "../config/mockViewLimits";
import { claimNewPaperView, NEW_PAPER_LIMIT_LINE, NEW_PAPER_LIMIT_SAVED_LINE } from "../components/auth/MockViewGate";
import { GuestPaperSignInLink, paperLimitLineFor } from "../components/auth/GuestPaperSignIn";
import { useSubscription } from "../hooks/useSubscription";
import { useLimitedDownload } from "../hooks/useLimitedDownload";
import LimitChip from "../components/limits/LimitChip";
import {
  attemptsLogged,
  freshnessLine,
  loadServedLog,
  mintDrawSeed,
  recordServed,
  servedAtFor,
  servedOwner,
  type ServedAt,
} from "../lib/freshSet/servedHistory";
import {
  saveFullMockSession,
  loadFullMockSession,
  clearFullMockSession,
  findInProgressSession,
  submittedSittingCodes,
  fullMockJobStore,
  listFullMockSessions,
  remainingMs,
  formatRemaining,
  type FullMockSessionState,
} from "../components/fullmock/fullMockSession";
import {
  useFocusAggregates,
  EMPTY_FOCUS,
} from "../components/fullmock/useFocusAggregates";
import {
  fullMockScorecardVariant,
  deriveFullMockChapterLens,
  biggestMistakeLossRow,
  fullMockFocusLine,
  withPaperTutorAsks,
  withGuideTarget,
  withMarkOnPhoto,
  withRevealAnswer,
  type ScorecardTutorAsk,
  withSaleMock,
  withSeriesWorksheet,
} from "../components/results/scorecardVariants";
// FOLLOWUPS-1 B — the scorecard's tutor hop + the tutor's return to THIS saved scorecard.
import { trackOnboardingEvent } from "../analytics/analytics";
import { buildTutorPath } from "./tutor/tutorPath";
import {
  SCORECARD_REVIEW_PARAM,
  recordBelongsToUid,
  savedPaperQuestionHop,
  searchWithoutReview,
  withScorecardReviewParam,
} from "./tutor/tutorRoundTrip";
import { getSurfaceHistory } from "../services/progressStore";
import { bankRowMeta } from "../data/bankChapters/bankIdIndex";
import { resolveCanonicalSlug } from "../data/syllabus/canonicalTopicSlug";
// BANK-LEAN-1 (C3): the stored re-open chapter join reads the question bank, so it
// lives in scorecardBankLenses — scorecardVariants stays bank-free.
import {
  storedFullMockScorecardVariant,
  deriveStoredFullMockChapterLens,
} from "../components/results/scorecardBankLenses";
import ResultsScorecard, { revealGradedSheet } from "../components/results/ResultsScorecard";
import { useDetailLock } from "../components/results/useDetailLock";
import { downloadStoredPaperGradedSheet, hasStoredPaperSheet, storedPaperForSolutionKey } from "../services/storedPaperGradedSheet";
import { CURRENT_KEY_LABEL, SAT_KEY_REBUILD_FAILED_LINE, satEarlierVersion, satKeyLabel } from "../lib/satPaperVersion";
import { exportWorksheetPdf, exportGradedWorksheetPdf, PDF_EXPORT_FAILED_LINE } from "../components/worksheet/worksheetPdfExport";
import { sectionDisplayNameOf } from "../components/results/sectionTypeLens";
import { uniformMarksOf } from "../components/chaptertest/chapterTestBlueprint";
import { PDF_MAKING_LINE, pdfFailedLineFor, pdfProgressLabel } from "../components/worksheet/pdfExportStatus";
import { usePdfPreload } from "../components/worksheet/pdfPreload";
import { GRADED_SHEET_KIND } from "../components/worksheet/WorksheetGradedPrintDoc";
import { buildDesktopWorksheetPath } from "../lib/desktop/navigation";
import { formatScoreNumber } from "../components/results/scoreNumber";
import { buildBoardScoreView, fullTestScores } from "../lib/fullmock/boardEstimate";
import { paperMarksScore, resultCardParts } from "../components/results/scoreTotals";
import { boardEstimateDisabled } from "../lib/fullmock/boardEstimateFlag";
import { CT_CSS } from "../components/chaptertest/chapterTestStyles";
import NotFoundAddPageLine from "../components/chaptertest/NotFoundAddPageLine";
import { ADD_PAGES_USES_CHECK_LINE, notCountedReasonOf } from "../lib/notFoundNotAttempted";
// CHECKS-POLICY-1 (owner ruling 3): from the cutoff, re-uploading answers we could not read / did not receive takes no check.
import { checksPolicyLive, UNREAD_FREE_LINE } from "../lib/checksPolicy/checksPolicy";
import { MISSING_PAGE_EARLIER_COPY, MISSING_PAGE_STILL_COPY, interruptedBoxLine, INTERRUPTED_FREE_LINE, remarkIsOnlyInterrupted, paperMissingSummary, notFoundBoxLine, unreadableBoxLine } from "../lib/missingPage";
import { paperUploadPages } from "../services/paper24Flag";
import { FM_CSS } from "../components/fullmock/fullMockStyles";
// TS-FREE-SIGNEDOUT — a signed-out visitor sits a Test Series paper; sign-in is asked for only to get it marked.
import SignInToMarkCard from "../components/testSeries/SignInToMarkCard";
import TimeUpSubmitCard from "../components/testSeries/TimeUpSubmitCard";
import {
  SIGNED_OUT_ATTEMPT_RESTORED_LINE,
  SIGNED_OUT_TAKING_NOTE,
  clearSignedOutAttempt,
  paperQuestionIds,
  readSignedOutAttempt,
  saveSignedOutAttempt,
  signInToMarkPath,
  SIGNED_OUT_ATTEMPT_KEPT_LINE,
  isC12SignedOutSample,
  isSignedOutSample,
  tsFreeSignedOutDisabled,
  type SignedOutAttempt,
} from "../lib/testSeries/signedOutAttempt";
import ChapterTestNavigator from "../components/chaptertest/ChapterTestNavigator";
import ChapterTestUploadPanel from "../components/chaptertest/ChapterTestUploadPanel";
import PreSubmitConfirm from "../components/chaptertest/PreSubmitConfirm";
import FullMockHistoryPanel from "../components/fullmock/FullMockHistoryPanel";
// FM-CUSTOM-1 — "Choose chapters" full-length papers: the id/flag helpers are tiny and import-free; the picker, the draw and the
// server-verifiable index are lazy chunks fetched only in custom mode.
import {
  FM_CHAPTERS_PARAM,
  FM_MODE_CUSTOM,
  FM_MODE_PARAM,
  chaptersOfCode,
  customChapterCode,
  customPaperLabel,
  customPaperName,
  customPaperOfWorksheetId,
  customWorksheetId,
  fmCustomDisabled,
  isCustomPaperRecord,
} from "../lib/fullmock/customPaper";
const FullMockChapterPicker = lazy(() => import("../components/fullmock/FullMockChapterPicker"));
const loadCustomDraw = () => import("../components/fullmock/customDraw");
const customAvailabilityLazy: (typeof import("../components/fullmock/customDraw"))["customAvailability"] = (subject, chapters) =>
  loadCustomDraw().then((m) => m.customAvailability(subject, chapters));
import { useQuestionTimes } from "../components/testAnalysis/questionTimes";
import { FULL_MOCK_SECONDS_PER_MARK } from "../components/testAnalysis/testAnalysisModel";
// TS-ANALYSIS-1 — after-test analysis, its own chunk, mounted at the END of the results body.
const TestAnalysisPanel = lazy(() => import("../components/testAnalysis/TestAnalysisPanel"));
// MARK-ON-PHOTO-2 — the "Mark it on your photo" dialog, its own chunk (fetched on the first tap).
const MarkOnPhotoDialog = lazy(() => import("../components/checkimprove/MarkOnPhoto").then((m) => ({ default: m.MarkOnPhotoDialog })));
// MISSING-PAGE-1 — the "Upload the missing / clearer page" dialog, its own chunk (fetched on the first tap).
const MissingPageDialog = lazy(() => import("../components/grading/MissingPageUploadDialog"));
// CHECKS-POLICY-1: the scorecard's re-check offer and "Report a marking issue" (lazy: only a signed-in result screen loads it).
const PaperCheckExtras = lazy(() => import("../components/paperChecks/PaperCheckExtras"));
import FullMockPendingBanner from "../components/fullmock/FullMockPendingBanner";
import { pendingMockRecords } from "../components/fullmock/pendingMocks";
// FAIR-USE-UI-1 — the fair-use panel (UI1 at grading, UI3 before the mock starts).
// Dark unless /api/usage/me says `enforced: true`: with it off this page is unchanged.
import FairUseLimitPanel from "../components/usage/FairUseLimitPanel";
import UsageWarning from "../components/usage/UsageWarning";
import { useFairUse } from "../components/usage/useFairUse";
// FAIRUSE-TS-OWNER-1 - who the trial paper wall is not for (a Board Pass holder; a Test Series owner on a series paper).
import { paperWallVerdict, tsOwnerWallExemptDisabled } from "../components/usage/fairUseGate";
import { isPaidPremium } from "../services/subscriptionService";
import { gradingErrorMessage, gradingStageLabel, type GradingStage } from "../ai/gradingTransport";
import { UpgradeSheet } from "../components/subscription/UpgradeSheet";
import { isPremiumRequiredRefusal, isTrialLimitRefusal } from "../components/limits/limitsCopy";
import { resumableJob, type GradingJobInterruptedError } from "../ai/gradingJobs";
import GradingJobRows from "../components/grading/GradingJobRows";
import { jobSavesToAccount } from "../components/grading/gradingJobNotes";
import { useGradingJob } from "../components/grading/useGradingJob";
// GRADE-INTERRUPT-1: an interrupted paper always reaches its scorecard; `withMissingPage` here adds the interrupted line to the box.
import { interruptedSubjectiveResponse, withMissingPage } from "../components/grading/interruptedResult";
import { fullMockFinalResponse } from "../services/paperGradeResponse";
import { saveWorksheetGrade } from "../services/worksheetSessionStore";
import { useBankSubject } from "../data/bankChapters/useBankChapters";
import { useScrollTopOnChange } from "../hooks/useScrollTopOnRouteChange";
import { ACCESS_CHECKING_LINE, ACCESS_FAILED_LINE, AccessChecking, AccessFailed, DownloadPaywall, DownloadWithPlanLink, downloadPaywallOn, FreeTestNote, ResultAccessSlot, SeriesOwnerNotice, SeriesOfferButtons, SeriesStartWall, TutorBoardPassWall, WrittenCheckUpgradeCard, seriesFreeTestWritten, useBoardPassHolder, useSeriesAccess, SeriesChecksLeftLine } from "../components/testSeries/WrittenCheckGate";
import { FREE_TESTS_ALLOWED, countTestsTaken, isBeforeSeriesRules, scorecardUploadNotAllowed, seriesStartDecision } from "../lib/testSeries/seriesAccess";
import SeriesCrumb from "../components/testSeries/SeriesCrumb";
import { TEST_SERIES_NAV_PATH, seriesPaperBackTarget, seriesPaperPath, tsNavDisabled, withSeriesReturn } from "../lib/testSeries/seriesNav";
import { cloudHistoryReadable } from "../services/recordsReadStatus";
import { FM_PAPER_PARAM, fullMockSeriesLabel, seriesMockNumber, seriesMockWorksheetId, seriesPaperKeyOfWorksheetId } from "../lib/testSeries/testSeries";
import SeriesDifficultyChip from "../components/testSeries/SeriesDifficultyChip";
// C12-TS-RUNNER-1: a Class 12 Test Series full paper runs on THIS page through the class context (Class12App provides it). With no
// provider (every Class 10 route) `pc` is null and every line below behaves exactly as before.
import { usePaperClass } from "../components/testSeries/paperClassContext";
// CHIPS-2027-1: "Asked in" + "Important for 2027" on a Class 12 question (pc only; never on a Class 10 route).
import { C12TrendChips } from "../components/testSeries/C12TrendChips";
import { useC12SeriesAccess } from "../components/testSeries/c12SeriesAccess";
import { c12FreeWritten } from "../lib/testSeriesC12/c12Access";
import { c12ScorecardContent } from "../lib/testSeriesC12/c12PaperView";
// PHOTO-QUALITY-1 (owner ruling 12 Dec 2026): the "too blurry or small" page check — ON for a Class 12 paper only (Class 10 passes nothing).
import { C12_PHOTO_QUALITY } from "../lib/testSeriesC12/c12PhotoQuality";
import { mintUniqueC12SittingCode } from "../services/sessionRecordsC12";
import { tsPinDisabledFor } from "../lib/testSeries/tsPinFlag";
import { FOCUS_PARAM, focusSectionsLabel, focusSetCodeOfWorksheetId, focusSetLabel, focusSetOf, focusSetWorksheetId } from "../lib/testSeries/focusSets";
import { useDerivedWrittenGraded } from "../hooks/useDerivedWrittenGraded";

// "pick" (AWAIT-1): a downloaded paper's Section A picks, before its upload step.
type Phase = "setup" | "taking" | "results" | "pick";

const SECTION_HEAD: Record<string, string> = {
  A: "Section A · Objective · 1 mark each",
  B: "Section B · Very short answer · 2 marks",
  C: "Section C · Short answer · 3 marks",
  D: "Section D · Long answer · 5 marks",
  E: "Section E · Case-based · 4 marks",
};
/** CHEM-SECTION-LABELS-1: Chemistry (043) PRINTS D = case-based (4 marks) and E = long answer (5 marks), the reverse of Maths. */
const SECTION_HEAD_CHEMISTRY: Record<string, string> = {
  D: "Section D · Case-based · 4 marks",
  E: "Section E · Long answer · 5 marks",
};

/** TS-ANSWER-KEY-1 - the formats of the paper's questions in section `section` (names D / E by what they hold; sectionDisplayNameOf). */
function sectionFormats(questions: ReadonlyArray<{ section?: unknown; format?: unknown; marks?: unknown }> | null | undefined, section: string): unknown[] {
  return (questions ?? []).filter((q) => q.section === section).map((q) => ({ format: q.format, marks: q.marks }));
}
/** TS-ANSWER-KEY-1 - the in-test header of a section: D / E named from their rows ("Section E · Case-based · 4 marks"); rows that
 *  do not settle it keep the printed tables (Chemistry's own first). */
function sectionHeadOf(
  questions: ReadonlyArray<{ section?: unknown; format?: unknown; marks?: unknown }> | null | undefined,
  section: string,
  chemistry: boolean,
): string | undefined {
  const name = sectionDisplayNameOf(section, sectionFormats(questions, section));
  if (!name) return (chemistry ? SECTION_HEAD_CHEMISTRY[section] : undefined) ?? SECTION_HEAD[section];
  const m = uniformMarksOf((questions ?? []).filter((q) => q.section === section));
  return `Section ${section} · ${name}${m !== null ? ` · ${m} marks` : ""}`;
}

/** Bar segment grow class (lt-fm__g1..g20) for a unit: its marks scaled so the largest
 *  unit is g20 — proportional across the bar (presentation only). */
function unitBarGrow(marks: number, units: ReadonlyArray<{ target: number }>): number {
  const max = units.reduce((m, u) => Math.max(m, u.target), 1);
  return Math.max(1, Math.min(20, Math.round((marks / max) * 20)));
}

/** The weightage-bar palette (presentation only — cycled by index). */
const WBAR_CLASSES = 8;

function subjectFromParam(raw: string): FMSubject {
  return raw?.toLowerCase().includes("science") ? "Science" : "Maths";
}
function mintFullMockId(): string {
  return `fm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
/** Product-voice coaching line for the graded PDF (mirrors the CT page's local
 *  helper — a page-level presentation string, not shared logic). */
/** TS-BOARDSCORE-1 - a re-opened result's paper for the board view: out of the paper's full marks (owner ruling 23 Nov 2026,
 *  19:59 IST). With the stored payload, its own full/graded totals; without it, the record (a graded record is fully marked). */
function reopenBoardPaper(record: SessionRecord, response: WorksheetGradeResponse | null | undefined) {
  if (response) {
    const ps = paperMarksScore(response);
    return { awarded: record.marksAwarded, total: ps.total, pendingCount: Number(response.pendingCount) || 0, notMarkedMarks: ps.notMarked?.marks ?? 0 };
  }
  return { awarded: record.marksAwarded, total: record.marksTotal, pendingCount: record.status === "graded" ? 0 : 1 };
}

function coachingLine(resp: WorksheetGradeResponse): string {
  // SCORECARD-MI-1 — the ONE coaching function (lib/mistakeDisplay): owner's groups, counts in
  // mistakes, and never "Clean" while marks were lost (GA-24).
  return coachingLineWithIncomplete({
    marksAwarded: resp.gradedMarksAwarded,
    marksTotal: resp.gradedMarksTotal,
    counts: effectivePaperCounts(resp.results),
    // SCORECARD-MI-1 PR-2 (B7) — in MARKS when the grade carries them (else counts, unit-labelled).
    marks: paperMarksLost(resp.results)?.byType ?? null,
    mismatchCount: resp.results.filter((r) => gradeStateOf(r) === "answer-mismatch").length,
    notGradedCount: pendingBreakdown(resp.results, resp.pendingCount).notGraded,
    pendingCount: resp.pendingCount,
    notAttemptedCount: resp.results.filter((r) => isQuestionNotAttempted(r)).length,
    practiseWhat: "the chapters that cost you marks",
  }, paperMarksLost(resp.results));
}

/** C12-TS-RUNNER-1: a Class 12 scorecard carries no Class 10 offer, guide link, chapter practice or tutor (owner ruling 12 Dec 2026). */
function forC12Scorecard<V extends object>(pc: { seriesPath: string } | null, v: V): V {
  if (!pc) return v;
  const { saleMockSubject: _s, guideTarget: _g, onPractiseChapter: _p, ...rest } = v as V & { saleMockSubject?: unknown; guideTarget?: unknown; onPractiseChapter?: unknown };
  return c12ScorecardContent(rest as V, pc.seriesPath);
}

/** The active mock — a fresh draw or a resumed/rehydrated session. */
interface ActiveMock {
  paper: PersistedWorksheet;
  code: string;
  name: string;
  startedAt: number;
  durationMs: number;
  pyqCount?: number;
  freshCount?: number;
}

export default function FullMockPage() {
  const params = useParams<"grade" | "subject">();
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  const pc = usePaperClass();
  /** C12-TS-RUNNER-1: the record space this page reads ("c10" = today's everywhere). */
  const recNs = pc ? ("c12" as const) : ("c10" as const);
  /** C12-RESUME-SCOPE-1: a Class 12 page resumes / offers / grades ONLY its own paper's device sitting (undefined on Class 10 = as before). */
  const ownPaperPrefix = pc ? pc.worksheetIdPrefix : undefined;
  /** C12-TS-RUNNER-1: the student's records for THIS page: Class 10 as before; a Class 12 page only its own product's Class 12 records. */
  const readPageRecords = (uid: string | null | undefined) =>
    pc ? getSessionRecordsFromCloudIn(uid, "c12").then((rs) => rs.filter((r) => r.id.includes(`-C12${pc.tag}-`))) : getSessionRecordsFromCloud(uid);
  const grade = pc ? "12" : params.grade || "10";
  // `subject` keys the Class 10 blueprints / draws (Maths | Science). CHEM-PRODUCT-1: a Class 12 paper's OWN subject comes from its
  // product (Chemistry 043 -> "Chemistry", never "Science") and is what its record, sitting and analysis carry.
  const subject = pc ? "Maths" : subjectFromParam(params.subject || sp.get("subject") || "Maths");
  // PHYS-PRODUCT-1: Physics (042) -> "Physics" by the same rule. BIO-PRODUCT-1: Biology (044) -> "Biology".
  const paperClassSubject: FMSubject | "Chemistry" | "Physics" | "Biology" =
    pc?.product === "chemistry" ? "Chemistry" : pc?.product === "physics" ? "Physics" : pc?.product === "biology" ? "Biology" : subject;
  const sessionSubject: SessionSubject =
    paperClassSubject === "Chemistry" ? "chemistry" : paperClassSubject === "Physics" ? "physics" : paperClassSubject === "Biology" ? "biology" : subject === "Science" ? "science" : "maths";
  /** The Class 10 Maths | Science key the Class 10-only helpers (download limits, Board Pass offers) take. */
  const c10SessionSubject: "maths" | "science" = subject === "Science" ? "science" : "maths";
  // TEST-SERIES-1 — `?paper=<n>` opens series Full Mock #n: the SAME paper as PDF Mock #n, for every student.
  // Kill switch: VITE_TEST_SERIES_DISABLED=1 (the param is then ignored and the fresh mock opens, as before).
  // C12-TS-RUNNER-1: a Class 12 paper's number comes from its route (always a series paper).
  const seriesN = pc ? (pc.kind === "mock" ? pc.number : null) : import.meta.env?.VITE_TEST_SERIES_DISABLED === "1" ? null : seriesMockNumber(sp.get(FM_PAPER_PARAM));
  // TS-THEMES-1 — `?focus=FS-M-LA-1` opens a Test Series FOCUS SET (a short one-question-type paper, pinned) on this page: the same
  // grading, access rules and server admission as a series Full-Length Test. A `?paper=` wins; VITE_TS_FOCUS_SETS_DISABLED (inside
  // focusSetOf) or VITE_TEST_SERIES_DISABLED -> the param is ignored and the ordinary fresh mock opens.
  const focusSet = seriesN !== null || import.meta.env?.VITE_TEST_SERIES_DISABLED === "1" ? null : focusSetOf(sp.get(FOCUS_PARAM), subject);
  const onSeriesPaper = seriesN !== null || focusSet !== null;
  // FM-CUSTOM-1 (owner request + rulings 9 Dec 2026): beside the full-syllabus mock, a "Choose chapters" mode - `?mode=custom`, the
  // chosen chapters in `&ch=<code>` (customPaper.ts). Never on a Test Series paper / focus set. Kill switch VITE_FM_CUSTOM_DISABLED:
  // no option, no param read - the page is exactly today's.
  const customOn = !fmCustomDisabled() && !onSeriesPaper;
  const customMode = customOn && sp.get(FM_MODE_PARAM) === FM_MODE_CUSTOM;
  const customChaptersCode = customMode ? sp.get(FM_CHAPTERS_PARAM) : null;
  const customChapters = useMemo(
    () => (customChaptersCode ? chaptersOfCode(subject, customChaptersCode) : null),
    [customChaptersCode, subject],
  );
  /** FM-CUSTOM-1: move between the two modes / chapter sets by URL (replace - Back still leaves the page). */
  const setCustomUrl = useCallback(
    (next: { mode: "full" | "custom"; chapters?: readonly string[] | null; subject?: FMSubject }) => {
      const params = new URLSearchParams(location.search);
      params.delete(FM_MODE_PARAM);
      params.delete(FM_CHAPTERS_PARAM);
      params.delete("from-ch");
      const targetSubject = next.subject ?? subject;
      if (next.mode === "custom") {
        params.set(FM_MODE_PARAM, FM_MODE_CUSTOM);
        const code = next.chapters ? customChapterCode(targetSubject, next.chapters) : null;
        if (code) params.set(FM_CHAPTERS_PARAM, code);
      }
      const q = params.toString();
      navigate(`/full-mock/${grade}/${targetSubject}${q ? `?${q}` : ""}`, { replace: true });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [location.search, subject, grade, navigate],
  );
  // TS-NAV-2 (owner, 25 Nov 2026) - ONE name per paper: on a series paper the page and the record it saves name the PAPER
  // ("Maths · Full-Length Test 2"; a focus set "Maths · Long answers · Set 2"), never the student's personal attempt count
  // ("Maths · Mock #3"). The record CODE (FM-M-03) is unchanged; old records keep their names; a non-series mock is unchanged.
  // Kill switch VITE_TS_NAV2_DISABLED -> the personal name, as before.
  const tsNav2Off = (() => {
    const v = import.meta.env?.VITE_TS_NAV2_DISABLED;
    return typeof v === "string" && !["", "0", "false"].includes(v.trim().toLowerCase());
  })();
  const seriesPaperName = pc ? pc.title : tsNav2Off ? null : seriesN !== null ? `${subject} · Full-Length Test ${seriesN}` : focusSet ? `${subject} · ${focusSet.themeTitle} · Set ${focusSet.n}` : null;
  const isSignedIn = !!user?.uid && !user?.isLocalSession;
  // TS-FREE-SIGNEDOUT (owner ruling 26 Nov 2026, 19:23 IST): a SIGNED-OUT visitor may open and sit a Test Series paper (a full-length
  // test or a focus set); the account is asked for only at "get my answers marked". Nothing is marked, written or recorded signed out.
  // Kill switch VITE_TS_FREE_SIGNEDOUT_DISABLED.
  // Owner decision (26 Nov ~20:10 IST): only the fixed signed-out SAMPLE papers (SIGNED_OUT_SAMPLE_CODES: Full-Length Test 1 of each
  // subject) open signed out; every other paper and every focus set keeps the sign-in-first path.
  const signedOutSitting =
    !isSignedIn &&
    // C12-FREE-SIGNEDOUT-1: a Class 12 full paper 1 by the same rule.
    (pc ? seriesN !== null && isC12SignedOutSample(pc) : seriesN !== null && !focusSet && isSignedOutSample(`FM-${subject === "Science" ? "S" : "M"}${seriesN}`) && !tsFreeSignedOutDisabled());
  const fairUse = useFairUse("full-mock", isSignedIn);
  // CT-RESUME-2: premium is unlimited on the daily paper gate — read live (see ChapterTestPage).
  const { isPremium, status: subscriptionStatus } = useSubscription();
  const paidPremium = isPaidPremium(subscriptionStatus);
  // TEST-SERIES-1 (owner ruling 18 Nov 19:31 IST) — written-answer checking and the paper download need the Test Series or the Board Pass here.
  // TS-PACK-1: a signed-in Test Series Pack owner gets through too (ownsTestSeries from /api/packs/mine).
  // MYPACKS-TS-1: three-state (checking / failed / decided); downloads also open for a PDF pack that covers this subject's mocks.
  const c10SeriesAccess = useSeriesAccess(pc ? null : user?.uid ?? null, { kind: "full-mock", subject: subject === "Science" ? "science" : "maths" });
  // C12-TS-RUNNER-1: a Class 12 paper is checked ONLY with its own product's pack (never a Board Pass or the Class 10 series).
  const c12SeriesAccess = useC12SeriesAccess(user?.uid ?? null, pc);
  const seriesAccess = pc ? c12SeriesAccess : c10SeriesAccess;
  const seriesPaperAccess = seriesAccess.canCheck;
  // LIVE-FIX-1 (live run 23 Nov 2026): on a Test Series paper the fair-use panel offers the Test Series beside its Board Pass - only
  // once access is DECIDED and the account can't check (a Board Pass holder or a Test Series owner never sees it; the panel itself
  // also draws it on a trial refusal only).
  const fairUseSeriesOffer =
    onSeriesPaper && !seriesAccess.checking && !seriesAccess.failed && !seriesAccess.canCheck ? <SeriesOfferButtons testIdPrefix="fair-use" only="test-series" showTotal /> : null;
  const seriesDownloadAccess = seriesAccess.canDownload;
  // FREE-TS-WEEKLY (owner addition 27 Nov 13:19 IST): see ChapterTestPage - the same view-only paywall on a series full-length test / focus set.
  const [dlPaywall, setDlPaywall] = useState(false);
  const dlPaywallOn = downloadPaywallOn() && onSeriesPaper && !seriesDownloadAccess && !seriesAccess.checking;
  const dlPaywallCode = pc ? pc.paperKey : focusSet ? focusSet.code : seriesN !== null ? `FM-${subject === "Science" ? "S" : "M"}${seriesN}` : "";
  const openDlPaywall = useCallback(() => setDlPaywall(true), []);
  // FAIRUSE-TS-OWNER-1: the trial paper wall is never drawn for a Board Pass holder, nor for a Test Series owner on a series
  // paper / focus set (the server mints both without the trial limit). `seriesPaper` is decided by the caller (this page's URL,
  // or the saved paper's worksheetId on the continue path). Kill switch VITE_FAIRUSE_TS_OWNER_EXEMPT_DISABLED.
  const wallVerdictFor = useCallback(
    (seriesPaper: boolean) =>
      paperWallVerdict({
        disabled: tsOwnerWallExemptDisabled(),
        paidPremium,
        seriesPaper,
        ownsSeries: seriesAccess.ownsSeries,
        checking: seriesAccess.checking,
        failed: seriesAccess.failed,
      }),
    [paidPremium, seriesAccess.ownsSeries, seriesAccess.checking, seriesAccess.failed],
  );
  // FAIRUSE-TS-OWNER-1: a Test Series owner on a series paper never downloads against the weekly count (limits.cjs), and a Board
  // Pass holder is not metered - so the LIMITS-1 "first download is free" chip is not theirs to read.
  const hideDownloadChip = !tsOwnerWallExemptDisabled() && (paidPremium || (onSeriesPaper && seriesAccess.ownsSeries));
  // TEST-SERIES-1 (owner 19:44 IST): one test in total for free / trial; the scorecard's tutor entry is Board Pass only.
  const boardPassHolder = useBoardPassHolder();
  const [startWall, setStartWall] = useState(false);
  const [tutorWall, setTutorWall] = useState(false);
  const sessionUid = user?.uid ?? null;
  // TS-NAV-1 — a Test Series paper's parent is /test-series, not Practice (kill switch VITE_TS_NAV_DISABLED -> Practice, as before).
  const seriesNavOn = onSeriesPaper && !tsNavDisabled();
  // TS-UX-SCORE-1: a paper opened from the Practice-hub chooser carries a safe `returnTo` and Back leads there; else /test-series.
  const seriesBack = pc ? { to: pc.seriesPath, word: "Test Series" } : seriesPaperBackTarget(location.search);
  // ME-PROGRESS-4: opened from Progress (`source=me&returnTo=/me#section`) -> ONE back, "← Progress", to that section.
  const meBack = pc ? null : meBackFromSearch(location.search);
  const backTo = meBack ? meBack.to : pc ? pc.seriesPath : seriesNavOn ? seriesBack.to : "/practice-hub";
  const backWord = meBack ? meBack.label : pc ? "Test Series" : seriesNavOn ? seriesBack.word : "Practice";
  // This paper's own URL (`?paper=<n>` kept, one-shot review/upload dropped): where a link that leaves the paper returns to.
  const seriesPaperUrl = pc ? pc.paperPath : seriesNavOn ? seriesPaperPath(location.pathname, location.search) : null;

  // ── Records (history panel · pending banner · durable #NN) ──────────────────
  const [records, setRecords] = useState<SessionRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(true);
  // RECORD-SAFE-1: the code could not be checked against the student's saved papers; mintNonce retries.
  const [codeCheckFailed, setCodeCheckFailed] = useState(false);
  const [mintNonce, setMintNonce] = useState(0);
  // TS-VERSION-1: the student's sittings as last read (null = the read failed) - which Test Series paper VERSION a new sitting gets.
  const sittingRecordsRef = useRef<SessionRecord[] | null>(null);
  const loadRecords = useCallback(async () => {
    try {
      // TS-VERSION-1: alongside the (unchanged) read, whether the history could be read from the server; if not ("history unknown"),
      // the Test Series builders serve the paper's ORIGINAL version.
      // C12-TS-RUNNER-1: a Class 12 page reads ONLY its own product's Class 12 records (sessionRecordsC12); Class 10 reads as before.
      const [all, readable] = await Promise.all([
        readPageRecords(user?.uid),
        cloudHistoryReadable(user?.uid),
      ]);
      sittingRecordsRef.current = readable ? all : null;
      // MISSING-PAGE-1 (live finding FM-M-07): a sitting the account holds as SUBMITTED is never "in progress" on this device.
      setInProgress((cur) =>
        cur && submittedSittingCodes(user?.uid, all, recNs).has(cur.code)
          ? findInProgressSession(user?.uid, submittedSittingCodes(user?.uid, all, recNs), recNs, ownPaperPrefix)
          : cur,
      );
      // REVEAL-SUBJECT-1: a record saved under the wrong subject (a Maths mock as science) is listed, counted and re-opened under
      // the subject its own code encodes (display + filters only; nothing is written).
      setRecords(withPaperSubjects(all));
      return all;
    } catch {
      sittingRecordsRef.current = null;
      setRecords([]);
      return [] as SessionRecord[];
    }
    // pc is fixed for the page's life (its route provides it)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const [nomen, setNomen] = useState<{ code: string; name: string } | null>(null);
  const [drawNonce] = useState(0);
  // FRESH-SET-TESTS — the served history + seed, snapshotted with each nomenclature mint (mount,
  // and the re-mint after a submit) so a drawn paper never changes under the student.
  const [freshInputs, setFreshInputs] = useState<{ servedAt: ServedAt; seed: number } | null>(null);
  const servedOwnerId = servedOwner(isSignedIn ? user?.uid : null);
  const snapshotFresh = (all: SessionRecord[], seq: number) => {
    const log = loadServedLog(servedOwnerId);
    setFreshInputs({
      servedAt: servedAtFor({ surface: "full-mock", records: all, log }),
      seed: mintDrawSeed({
        owner: servedOwnerId,
        surface: "full-mock",
        scope: sessionSubject,
        attempt: seq + attemptsLogged(log, "full-mock", sessionSubject),
      }),
    });
  };

  useEffect(() => {
    let live = true;
    (async () => {
      setRecordsLoading(true);
      const all = await loadRecords();
      if (!live) return;
      // RECORD-SAFE-1: checked against the student's real records and saved papers; unknown -> mint nothing.
      let nm: Awaited<ReturnType<typeof mintUniqueFullMockNomenclature>>;
      try {
        // C12-TS-RUNNER-1: a Class 12 sitting's code (`FM-C12S-01-S1`), never Class 10's FM-M-#NN sequence.
        nm = pc
          ? await mintUniqueC12SittingCode("full-mock", pc.tag, pc.number, all, user).then((code) => ({ code, name: pc.title, sequence: 0 }) as Awaited<ReturnType<typeof mintUniqueFullMockNomenclature>>)
          : await mintUniqueFullMockNomenclature(sessionSubject, all, user);
      } catch (error) {
        if (!(error instanceof RecordCodeCheckError)) console.warn("[FullMockPage] code mint failed", error);
        if (!live) return;
        setCodeCheckFailed(true);
        setRecordsLoading(false);
        return;
      }
      if (!live) return;
      setCodeCheckFailed(false);
      snapshotFresh(all, nm.sequence);
      setNomen({ code: nm.code, name: nm.name });
      setRecordsLoading(false);
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, sessionSubject, mintNonce]);

  const mockRecords = useMemo(
    () => records.filter((r) => r.surface === "full-mock").sort((a, b) => b.gradedAt - a.gradedAt),
    [records],
  );
  // RESULT-LIST-BACKFILL-1: the DISPLAY copy for the history panel and the awaiting banner - a pre-#1802 partial
  // whose stored payload proves the written sheet was graded is not "awaiting" (read-time only; nothing is written).
  const listedMockRecords = useDerivedWrittenGraded(mockRecords, isSignedIn ? user?.uid : null);

  // ── The fresh draw (only for a NEW mock; resume restores its own paper) ─────
  // BANK-SPLIT-1 PR-2 (L4): the draw reads every chapter of this subject from the
  // per-chapter cache, so it waits until they have loaded ("Building your mock…").
  // C12-TS-RUNNER-1: a Class 12 paper reads its own Class 12 bank (lazy, in its builder); no Class 10 chapter is loaded for it.
  const bank = useBankSubject(pc ? "class-12" : subject);
  // TEST-SERIES-1 — the series paper is drawn by the pack's own code (lazy chunk, after a paint so "Building your mock…" shows).
  // A paper that cannot be drawn falls back to the ordinary fresh mock rather than a blank page.
  // TS-PIN-1 - the paper is built from its PINNED question ids (seriesFullMock.buildSeriesFullMock); `missingIds` are pinned ids that no
  // longer exist anywhere (left out, never swapped). VITE_TS_PIN_DISABLED / no pinned entry -> today's seeded draw.
  // TS-THEMES-1: a focus set rides the same state (its own builder, lazy chunk) and carries its own time limit (`durationMs`).
  const [series, setSeries] = useState<{ key: string; drawn: DrawnFullMock | null; failed: boolean; missingIds: string[]; durationMs?: number } | null>(null);
  const seriesKey = nomen && (seriesN || focusSet) ? `${nomen.code}|${subject}|${seriesN ?? focusSet?.code}` : null;
  useEffect(() => {
    if (!seriesKey || !nomen || !(seriesN || focusSet) || !bank.ready) return undefined;
    let live = true;
    // TS-VERSION-1: this student's saved records + this device's saved sittings (null when the records could not be read - the
    // builders then serve the paper's ORIGINAL version, never moving a paper under a student we cannot see).
    const records = sittingRecordsRef.current;
    const versionInput = {
      sittings: records ? [...records.map((r) => r.worksheetId), ...listFullMockSessions(sessionUid, recNs).map((x) => x.paper?.worksheetId)] : null,
    };
    const timer = setTimeout(() => {
      const build: Promise<{ drawn: DrawnFullMock; missingIds: string[]; durationMs?: number } | null> = focusSet
        ? import("../lib/testSeries/pinnedFocusSet").then((m) =>
            m.buildFocusSet(focusSet, {
              worksheetId: focusSetWorksheetId(mintFullMockId(), focusSet),
              code: nomen.code,
              name: seriesPaperName ?? nomen.name,
            }, versionInput),
          )
        : pc
          ? import("../lib/testSeriesC12/c12Runner").then((m) =>
              m.buildC12Paper(pc.product, "mock", pc.number, {
                worksheetId: mintFullMockId().replace(/^fm-/, pc.worksheetIdPrefix),
                code: nomen.code,
                name: pc.title,
              }) as Promise<{ drawn: DrawnFullMock; missingIds: string[] } | null>,
            )
          : import("../lib/testSeries/seriesFullMock").then((m) =>
            m.buildSeriesFullMock(subject, seriesN as number, {
              worksheetId: seriesMockWorksheetId(mintFullMockId(), subject, seriesN as number),
              code: nomen.code,
              name: seriesPaperName ?? nomen.name,
            }, versionInput),
          );
      build
        .then((r) => {
          if (!live) return;
          setSeries({ key: seriesKey, drawn: r ? r.drawn : null, failed: !r, missingIds: r ? r.missingIds : [], ...(r?.durationMs ? { durationMs: r.durationMs } : {}) });
        })
        .catch(() => {
          if (live) setSeries({ key: seriesKey, drawn: null, failed: true, missingIds: [] });
        });
    }, 0);
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seriesKey, bank.ready]);
  const seriesState = series && series.key === seriesKey ? series : null;
  const seriesActive = onSeriesPaper && !seriesState?.failed;
  // TS-DIFF-2: the key of the series full-length paper on screen, only when it is the PINNED paper (the labels describe pins).
  const seriesFullDiffKey = (() => {
    if (seriesN === null || focusSet || !seriesActive) return null;
    const k = seriesPaperKeyOfWorksheetId(seriesState?.drawn?.paper.worksheetId);
    return k && !tsPinDisabledFor(k) ? k : null;
  })();
  // TS-THEMES-1: the focus set is what is on screen (not its fresh-mock fallback).
  const focusActive = !!focusSet && seriesActive;
  // TS-NAV-2: the name on screen and on the NEXT record - the paper's name while the series paper is what is drawn (its fresh-mock
  // fallback keeps the personal name).
  const basePaperName = seriesActive && seriesPaperName ? seriesPaperName : nomen?.name;
  // FM-CUSTOM-1: the chosen-chapters paper (lazy chunk; written questions only from server-verifiable rows - customDraw.ts).
  const [customState, setCustomState] = useState<{ key: string; drawn: DrawnFullMock | null; failed: boolean } | null>(null);
  const customKey =
    customMode && customChapters && nomen && freshInputs ? `${nomen.code}|${subject}|${customChaptersCode}|${freshInputs.seed}` : null;
  useEffect(() => {
    if (!customKey || !customChapters || !nomen || !bank.ready || seriesActive) return undefined;
    let live = true;
    const worksheetId = customWorksheetId(subject, customChapters, mintFullMockId());
    if (!worksheetId) return undefined;
    loadCustomDraw()
      .then((m) =>
        m.drawCustomFullMock({
          subject,
          grade,
          chapters: customChapters,
          worksheetId,
          code: nomen.code,
          // review nit: its own counter ("Maths · Custom #2 · 4 chapters"), never the next full-syllabus "Mock #N".
          name: customPaperName(
            subject,
            records.filter((r) => r.surface === "full-mock" && r.subject === sessionSubject && isCustomPaperRecord(r)).length + 1,
            customChapters.length,
          ),
          seed: freshInputs?.seed ?? mintDrawSeed({ owner: servedOwnerId, surface: "full-mock", scope: sessionSubject, attempt: 0 }),
          servedAt: freshInputs?.servedAt,
        }),
      )
      .then((drawn) => live && setCustomState({ key: customKey, drawn, failed: false }))
      .catch(() => live && setCustomState({ key: customKey, drawn: null, failed: true }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customKey, bank.ready, seriesActive]);
  const customDraw = customState && customState.key === customKey ? customState : null;
  const freshDraw: DrawnFullMock | null = useMemo(() => {
    // FM-CUSTOM-1: not drawn in custom mode (the custom paper is); with custom mode off this line is exactly as before.
    if (customMode) return null;
    if (!nomen || !bank.ready || seriesActive) return null;
    return drawFullMock({
      subject,
      grade,
      worksheetId: mintFullMockId(),
      code: nomen.code,
      name: nomen.name,
      // FRESH-SET-TESTS — a seeded paper (owner + attempt + clock, never Math.random) that
      // draws questions this student has not had in an earlier mock first.
      seed: freshInputs?.seed ?? mintDrawSeed({ owner: servedOwnerId, surface: "full-mock", scope: sessionSubject, attempt: 0 }),
      servedAt: freshInputs?.servedAt,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nomen, bank.ready, subject, grade, drawNonce, seriesActive, customMode]);
  const draw: DrawnFullMock | null = seriesActive ? seriesState?.drawn ?? null : customMode ? customDraw?.drawn ?? null : freshDraw;
  // FM-CUSTOM-1: a custom paper's name carries its own label ("Maths · Custom #2 · 4 chapters") - on screen and on its record.
  const paperName = customMode && draw?.custom ? draw.paper.name : basePaperName;

  // ── Test-taking state ────────────────────────────────────────────────────────
  const [phase, setPhase] = useState<Phase>("setup");
  useScrollTopOnChange(phase); // SCROLL-TOP-1 — each phase/view opens at the top
  const [activeMock, setActiveMock] = useState<ActiveMock | null>(null);
  useActiveTime(activeMock?.paper.worksheetId ?? null);
  // REVEAL-SUBJECT-1 (live bug 10 Dec 2026): "My results" lists BOTH subjects' mocks, so the mock on screen can be a Maths paper
  // on the Science route. Everything about THAT paper (its record, its scorecard comparisons, its practise link) uses the
  // paper's own subject; the route's subject stays for what the route itself draws and mints.
  const paperSubject: SessionSubject = activeMock ? paperSessionSubject(activeMock.paper, activeMock.code, sessionSubject) : sessionSubject;
  const paperSubjectLabel = paperSubject === "science" ? "Science" : "Maths";
  // TS-FREE-CHECK-1 (owner ruling 23 Nov 2026): a free / trial account's ONE free test includes written-answer checking on a Test
  // Series paper - this paper's key (the sitting's, else the series paper opened) against the server's free-test pin + the
  // one-test rule's records. The SERVER pins the free paper and refuses every other one; this only decides what the page SHOWS.
  const freeTestPaperKey = pc ? pc.paperKey :
    seriesPaperKeyOfWorksheetId(activeMock?.paper.worksheetId) ??
    (seriesN !== null
      ? seriesPaperKeyOfWorksheetId(seriesMockWorksheetId("fm-0-0", subject === "Science" ? "Science" : "Maths", seriesN))
      : // TS-THEMES-1: a focus set can be the free test too (its server key "TS-FS-M-LA-1").
        focusSet
        ? seriesPaperKeyOfWorksheetId(focusSetWorksheetId("fm-0-0", focusSet))
        : null);
  const freeWritten = isSignedIn && (pc ? c12FreeWritten(seriesAccess, pc.paperKey, records) : seriesFreeTestWritten(seriesAccess, freeTestPaperKey, records));
  // RECORD-SAFE-1: when a record had to be saved under a different code than the paper was drawn with (that code
  // belonged to another paper), the sitting follows it - scorecard, graded sheet, detail lock, delta line and
  // downloads all read `activeMock.code`.
  const adoptFmCode = useCallback((savedCode: string | undefined, a: { code: string; name: string; paper: PersistedWorksheet }): { code: string; name: string } => {
    if (!savedCode || savedCode === a.code) return { code: a.code, name: a.name };
    const next = { code: savedCode, name: nameForCode(a.name, savedCode) };
    setActiveMock((m) => (m && m.paper.worksheetId === a.paper.worksheetId ? { ...m, ...next } : m));
    return next;
  }, []);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [currentQNumber, setCurrentQNumber] = useState(1);
  const [focusSeed, setFocusSeed] = useState<SessionFocusAggregates>(EMPTY_FOCUS);
  // TS-FREE-SIGNEDOUT: the signed-out visitor submitted (or the clock ran out) - the sign-in card in place of the paper.
  const [signInAsk, setSignInAsk] = useState<{ timeUp: boolean } | null>(null);
  // TS-FREE-SIGNEDOUT: the kept signed-out attempt for this paper, back after sign-in (used, then cleared, when the paper starts).
  const [signedOutKept, setSignedOutKept] = useState<SignedOutAttempt | null>(null);
  // TS-FREE-SIGNEDOUT (review blocker): THIS sitting was started signed out - latched at Start, never re-derived from the live auth
  // state, so an account that appears mid-sitting (a sign-in in another tab) can never submit a paper its start rules never ran for.
  const signedOutLatch = useRef(false);
  // review nit (a): a kept sitting whose time had run out opens at its submit step - the clock does not auto-submit it.
  const noAutoSubmitRef = useRef(false);
  // review nit 1 (PR #1897): ...and its answers are LOCKED - the time-up card stands in place of the paper (no option, flag or
  // question is rendered), so nothing can be changed past time; the student taps submit to get it marked.
  const [timeUpLocked, setTimeUpLocked] = useState(false);
  // TS-FREE-PICKER (review nit, #1897): the lock as a ref, the one thing pickOption reads (as on the Chapter Test page).
  const timeUpLockedRef = useRef(false);
  timeUpLockedRef.current = timeUpLocked;
  const signedOutRestoreDone = useRef(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Latest values for the autosave writer (avoids stale closures in callbacks).
  const answersRef = useRef(answers);
  // RECORD-SAFE-1 (D): a record that had to move to a free code takes the page, the device session and the server
  // paper copy with it. Called with the code the page holds NOW, so a record that moves twice ends on the final one.
  const moveFmPaper = useCallback(
    (from: string, to: string, a: ActiveMock, obj: ObjectiveScore, focus: SessionFocusAggregates) => {
      const eff = adoptFmCode(to, a);
      const sess = loadFullMockSession(sessionUid, from);
      if (sess) {
        saveFullMockSession(sessionUid, { ...sess, code: eff.code, name: eff.name });
        clearFullMockSession(sessionUid, from);
      }
      saveFullMockPaperSnapshot(user, {
        code: eff.code,
        name: eff.name,
        subject: paperClassSubject,
        grade,
        paper: a.paper,
        startedAt: a.startedAt,
        durationMs: a.durationMs,
        objective: obj,
        focus,
        pyqCount: a.pyqCount,
        freshCount: a.freshCount,
      });
      deleteFullMockPaperSnapshot(user, from, a.paper.worksheetId);
    },
    [adoptFmCode, sessionUid, user, subject, grade],
  );
  const flagsRef = useRef(flags);
  const currentQRef = useRef(currentQNumber);
  const focusRef = useRef<SessionFocusAggregates>(EMPTY_FOCUS);
  const phaseRef = useRef(phase);
  const activeRef = useRef<ActiveMock | null>(null);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  useEffect(() => {
    flagsRef.current = flags;
  }, [flags]);
  useEffect(() => {
    currentQRef.current = currentQNumber;
  }, [currentQNumber]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    activeRef.current = activeMock;
  }, [activeMock]);

  /** §8a autosave — the WHOLE session state (incl. the paper) per interaction. */
  const persistTaking = useCallback(() => {
    const a = activeRef.current;
    if (!a || phaseRef.current !== "taking") return;
    // TS-FREE-SIGNEDOUT (review nit b): a signed-out sitting is kept in THIS TAB only (the signed-out attempt), never on the device.
    if (signedOutLatch.current) {
      saveSignedOutAttempt({
        surface: "full-mock",
        path: window.location.pathname + window.location.search,
        ids: paperQuestionIds(a.paper),
        answers: answersRef.current,
        flags: [...flagsRef.current],
        currentQNumber: currentQRef.current,
        elapsedMs: Math.max(0, Math.min(a.durationMs, Date.now() - a.startedAt)),
      });
      return;
    }
    saveFullMockSession(sessionUid, {
      code: a.code,
      name: a.name,
      subject: paperClassSubject,
      grade,
      paper: a.paper,
      startedAt: a.startedAt,
      durationMs: a.durationMs,
      answers: answersRef.current,
      flags: [...flagsRef.current],
      currentQNumber: currentQRef.current,
      focus: focusRef.current,
      phase: "taking",
      pyqCount: a.pyqCount,
      freshCount: a.freshCount,
      updatedAt: Date.now(),
    });
  }, [sessionUid, subject, grade]);

  useEffect(() => {
    if (phase === "taking") persistTaking();
  }, [answers, flags, currentQNumber, phase, persistTaking]);

  // ── §8b focus aggregates (timed surface only; the clock never pauses) ───────
  const focusCtl = useFocusAggregates(
    phase === "taking" && !!activeMock,
    focusSeed,
    useCallback(
      (f: SessionFocusAggregates) => {
        focusRef.current = f;
        persistTaking();
      },
      [persistTaking],
    ),
  );

  // ── In-progress resume (§8a) ─────────────────────────────────────────────────
  const [inProgress, setInProgress] = useState<FullMockSessionState | null>(null);
  useEffect(() => {
    if (phase === "setup") setInProgress(findInProgressSession(sessionUid, submittedSittingCodes(sessionUid, records, recNs), recNs, ownPaperPrefix));
  }, [phase, sessionUid, records, recNs, ownPaperPrefix]);

  // ── Results state (two-phase) ────────────────────────────────────────────────
  const [objective, setObjective] = useState<ObjectiveScore | null>(null);
  const objectiveRef = useRef<ObjectiveScore | null>(null);
  objectiveRef.current = objective;
  useEffect(
    () =>
      onRecordRelocated((_from, to, worksheetId) => {
        const a = activeRef.current;
        const obj = objectiveRef.current;
        if (!a || !obj || a.paper.worksheetId !== worksheetId || a.code === to) return;
        moveFmPaper(a.code, to, a, obj, focusRef.current);
      }),
    [moveFmPaper],
  );
  const [resultsPhase, setResultsPhase] = useState<"partial" | "full">("partial");
  // MISSING-PAGE-1 (owner rulings A): the LIVE-FIX-1 #5 "Upload all pages again" step is retired — the missing-page box uploads
  // just the missing / clearer page (only those questions are graded and merged).
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [fullResponse, setFullResponse] = useState<WorksheetGradeResponse | null>(null);
  // TS-ANALYSIS-1 (feature 2) — time on screen per question while the mock is being taken (device-local).
  useQuestionTimes(activeMock?.paper.worksheetId ?? null, phase === "taking", currentQNumber);
  // SHEET-HEADER-1 — when THIS fullResponse was marked (set beside it; it is only ever set from a fresh grade).
  const fullGradedAtRef = useRef<number | null>(null);
  const [grading, setGrading] = useState(false);
  /** GRADE-RESULT-COPY-1 - the grade call's transport stage; only a retry is shown. */
  const [gradeStage, setGradeStage] = useState<GradingStage | null>(null);
  const [gradeError, setGradeError] = useState<string | null>(null);
  // PAPER-WALLS-1: the upgrade sheet (Board Pass first, the Mock Pack second) for a Basic 402 / spent trial allowance.
  const [paperWall, setPaperWall] = useState(false);
  // OFFERS-V2: the wall's buying block - this mock's subject rows (Bundle, CBQ, Mock Pack) under the Board Pass card. An unknown subject keeps the Bundle only.
  const paperOffers = useMemo(() => {
    const subject = String(sessionSubject ?? "").toLowerCase();
    return { kind: "full-mock" as const, subject: subject === "maths" || subject === "science" ? (subject as "maths" | "science") : null };
  }, [sessionSubject]);
  const [downloading, setDownloading] = useState(false);
  // AWAIT-1-PAPERS — the paper just downloaded (the confirmation card), a downloaded paper
  // re-opened for its Section A picks, and whether the ACTIVE mock was sat on paper: a
  // downloaded mock has no in-app timer, so no time or focus figure is recorded or shown.
  const [downloadedNote, setDownloadedNote] = useState<{ code: string; name: string } | null>(null);
  const [pickSnap, setPickSnap] = useState<FullMockPaperSnapshot | null>(null);
  const [paperNotice, setPaperNotice] = useState<string | null>(null);
  // PDF-BANDS-1: a PDF that could not be made says so (was a silent catch: the student saw nothing, or an empty file).
  const [pdfError, setPdfError] = useState<string | null>(null);
  // PDF-FEEDBACK-1: "Making your PDF… page X of N" on the graded-sheet buttons while the sheet is made.
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);
  // DOWNLOAD-ROBUST-1: the figures phase gets its own count (a long sheet's first minute), so the button never sits on "page 1 of N".
  const onPdfProgress = useCallback((done: number, total: number, phase?: "figures") => setPdfProgress(pdfProgressLabel(done, total, phase)), []);
  // PDF-LIGHT-1: a graded paper on screen -> fetch the PDF engine (html2canvas + jsPDF) when idle on a fast connection.
  // DEPLOY-MIDTEST-1: taking / picking / awaiting upload / grading / this sitting's result -> hold the sitting guard + warm its chunks.
  useSittingGuard(phase !== "setup" || grading);
  const downloadedRef = useRef(false);
  const [reopen, setReopen] = useState<{
    record: SessionRecord;
    response: WorksheetGradeResponse | null;
    awaitingDetail?: string;
    /** PAPER-REBUILD-1 (D103a): the paper lookup failed; the scorecard offers "Start a new test". */
    noPaper?: boolean;
    /** REVIEW NIT4: this paper's saved copy is there, so "Upload all pages again" can open its upload step (else no button). */
    canAddPages?: boolean;
    /** MARK-ON-PHOTO-2: that saved copy's paper and the sitting's focus figures (only with canAddPages), so a question can be
     *  marked on its photo and the record re-saved as it was. */
    paper?: PersistedWorksheet;
    focus?: SessionFocusAggregates;
    /** MISSING-PAGE-1 (review S4): the saved copy's frozen Section A score, so a missing-page grade carries the record plan. */
    objective?: ObjectiveScore | null;
  } | null>(null);
  usePdfPreload(fullResponse !== null || reopen !== null); // DOWNLOAD-AFTER-UPDATE-1: a result reopened from My results too

  // MARK-ON-PHOTO-2 (owner rulings 25 Nov 2026) — "Mark it on your photo" on a fresh result and on a re-opened one that offers
  // "Upload all pages again". `index` is the row in the result on screen; `where` says which result that is.
  const [mark, setMark] = useState<{ index: number; where: "fresh" | "reopen" } | null>(null);
  // MISSING-PAGE-1 (owner rulings A) — "Upload the missing / clearer page": which result it is for, its busy state and honest failure.
  const [missing, setMissing] = useState<"fresh" | "reopen" | null>(null);
  const [missingBusy, setMissingBusy] = useState(false);
  const [missingError, setMissingError] = useState<string | null>(null);
  const [markBusy, setMarkBusy] = useState(false);
  const [markError, setMarkError] = useState<string | null>(null);
  // REVEAL-ANSWER-1 (owner ruling 9 Dec 2026) — "I didn't answer this — show the answer": one reveal at a time, its honest failure.
  const [revealBusy, setRevealBusy] = useState(false);
  const [revealError, setRevealError] = useState<string | null>(null);
  // REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — a mock submitted with NO sheet uploaded: the written questions revealed,
  // as the saved partial result of THIS paper (null = none; the partial result is then built as before).
  const [partialRevealed, setPartialRevealed] = useState<{ worksheetId: string; response: WorksheetGradeResponse } | null>(null);
  const markSeq = useRef(0);

  // TUTOR-RETURN-SHEET-1 - the restored card's graded-sheet download (the page re-mounted on the
  // tutor trip, so the live paper is gone: the sheet is rebuilt from the stored payload + the
  // record's bank ids). Offered only when something was graded and the detail lock is open.
  const [reopenDownloading, setReopenDownloading] = useState(false);
  // C12-STORED-SHEET-1 (review must-fix) - this page's download access is for ITS paper's subject; a reopened record of another
  // subject (the history lists every subject) gets no graded sheet or answer key here. A Class 12 page reads only its own sittings.
  const reopenDownloadAccess = seriesDownloadAccess && !!reopen && (!!pc || repairRecordSubject(reopen.record).subject === c10SessionSubject);
  const reopenSheetOpen =
    useDetailLock(
      reopen ? { kind: "full-mock", resultKey: reopen.record.id, worksheetId: reopen.record.worksheetId } : undefined,
      Boolean(reopen && hasStoredPaperSheet(reopen.response)),
    ) === "open";
  const downloadReopenSheet = useCallback(async () => {
    if (!reopen || reopenDownloading || !reopenDownloadAccess) return;
    setReopenDownloading(true);
    setPdfError(null);
    setPdfProgress(PDF_MAKING_LINE);
    try {
      await downloadStoredPaperGradedSheet(reopen.record, reopen.response, onPdfProgress);
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1, as the live download
    } finally {
      setReopenDownloading(false);
      setPdfProgress(null);
    }
  }, [reopen, reopenDownloading, reopenDownloadAccess, onPdfProgress]);

  // ── History panel + banner ───────────────────────────────────────────────────
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelPendingOnly, setPanelPendingOnly] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [latestWeakLine, setLatestWeakLine] = useState<string | null>(null);
  // NOT-ATTEMPTED-LINE-1 (owner ruling 10 Dec 2026): the chapters with the most not-attempted marks, on the same card.
  const [latestNotAttemptedLine, setLatestNotAttemptedLine] = useState<string | null>(null);
  const [latestWeakFor, setLatestWeakFor] = useState<string | null>(null); // REVEAL-SUBJECT-1: the record the line belongs to

  // Honest weakest-chapter line for the latest COMPLETED mock — derived from its
  // stored per-question payload; silent when it can't be derived.
  useEffect(() => {
    let live = true;
    const latest = mockRecords.find((r) => r.status === "graded");
    if (!latest) {
      setLatestWeakLine(null);
      setLatestNotAttemptedLine(null);
      setLatestWeakFor(null);
      return undefined;
    }
    setLatestWeakFor(latest.id);
    (async () => {
      const payload = await getSessionPerQuestion(user?.uid, latest.perQuestionRef);
      if (!live) return;
      const resp = payload?.response;
      if (
        resp &&
        Array.isArray(latest.questionIds) &&
        latest.questionIds.length === resp.results.length
      ) {
        const lens = deriveStoredFullMockChapterLens(resp, latest.questionIds);
        // REVEAL-SUBJECT-1 (LIVE-FIX-1's rule, which this line missed): "Weakest" is the chapter that lost the most marks to
        // MISTAKES. Not-attempted marks — a revealed answer, a question left blank or not found — never make a chapter weakest
        // (a paper whose written part was all revealed showed "Weakest: Trigonometry").
        const worst = biggestMistakeLossRow(lens);
        setLatestWeakLine(worst ? `Weakest: ${worst.label} ·` : null);
        setLatestNotAttemptedLine(notAttemptedNoteFor(lens, resp));
      } else {
        setLatestWeakLine(null);
        setLatestNotAttemptedLine(null);
      }
    })();
    return () => {
      live = false;
    };
  }, [mockRecords, user?.uid]);

  // ── The persisted wall clock (§8a.3) ─────────────────────────────────────────
  const remaining = activeMock ? remainingMs(activeMock, nowTick) : FM_DURATION_MS;
  const submittedRef = useRef(false);

  useEffect(() => {
    // Tick while taking (the clock display) AND while a resume strip is visible
    // (its "left" label must stay honest). The wall-clock deadline is the truth;
    // this interval only drives the re-render.
    if (phase !== "taking" && !inProgress) return undefined;
    const t = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [phase, inProgress]);

  /** Submit — from the confirm, the expiring clock, or an expired resume. Scores
   *  the objective section deterministically, writes the PARTIAL record (with
   *  the §8b aggregates), flips the persisted session to awaiting-upload. */
  const doSubmit = useCallback(
    (a: ActiveMock, currentAnswers: Record<number, string>, focus: SessionFocusAggregates) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      // TS-FREE-SIGNEDOUT: signed out, a submit marks NOTHING and writes nothing - the attempt is kept in this tab and the visitor is
      // asked to sign in to get it marked (the signed-in submit below then runs unchanged).
      if (signedOutLatch.current) {
        // An account appeared mid-sitting: back to the start screen with the answers kept (the signed-in start rules run first).
        if (isSignedIn) {
          submittedRef.current = false;
          bounceRef.current();
          return;
        }
        saveSignedOutAttempt({
          surface: "full-mock",
          path: location.pathname + location.search,
          ids: paperQuestionIds(a.paper),
          answers: currentAnswers,
          flags: [...flagsRef.current],
          currentQNumber: currentQRef.current,
          elapsedMs: Math.max(0, Math.min(a.durationMs, Date.now() - a.startedAt)),
        });
        setSignInAsk({ timeUp: remainingMs(a, Date.now()) <= 0 });
        return;
      }
      const objQs = fullMockObjectiveQuestions(a.paper);
      const subjQs = fullMockSubjectiveQuestions(a.paper);
      const obj = scoreObjectiveSection(objQs, currentAnswers);
      setPartialRevealed(null);
      const partialResponse = buildFullMockResponse({
        paper: a.paper,
        objective: obj,
        subjectiveQuestions: subjQs,
        subjectiveResponse: null,
      });
      // RECORD-SAFE-1: the partial record, the device session and the server paper copy are written NOW, under the
      // requested code, with no wait on any cloud read (as before). If that code turns out to belong to another paper
      // the cloud write saves it under a free code and onRecordRelocated moves the page + these copies to it.
      const wrote = writeFullMockPartialRecord({
        user,
        paper: a.paper,
        code: a.code,
        subject: sessionSubject,
        response: partialResponse,
        focus,
      });
      // Keep the paper + frozen objective for a later upload on THIS device.
      saveFullMockSession(sessionUid, {
        code: a.code,
        name: a.name,
        subject: paperClassSubject,
        grade,
        paper: a.paper,
        startedAt: a.startedAt,
        durationMs: a.durationMs,
        answers: currentAnswers,
        flags: [...flagsRef.current],
        currentQNumber: currentQRef.current,
        focus,
        phase: "awaiting-upload",
        objective: obj,
        pyqCount: a.pyqCount,
        freshCount: a.freshCount,
        updatedAt: Date.now(),
      });
      // …and persist the SAME paper server-side (text only — never an answer
      // image, not even the typed answers) so a later upload from ANY signed-in
      // device re-grades the REAL paper [FU-FM-CROSS-DEVICE-UPLOAD]. Best-effort:
      // a miss keeps the device-local path and the honest cross-device fallback.
      saveFullMockPaperSnapshot(user, {
        code: a.code,
        name: a.name,
        subject: paperClassSubject,
        grade,
        paper: a.paper,
        startedAt: a.startedAt,
        durationMs: a.durationMs,
        objective: obj,
        focus,
        pyqCount: a.pyqCount,
        freshCount: a.freshCount,
      });
      // the device mirror may already have moved the record to a free code: follow it
      const written = wrote.then((savedCode) => {
        if (savedCode && savedCode !== a.code) moveFmPaper(a.code, savedCode, a, obj, focus);
      });
      focusRef.current = focus;
      setObjective(obj);
      // TS-FREE-PICKER (review nit, #1897): submitted - the time-up lock has done its job; the next sitting starts unlocked.
      noAutoSubmitRef.current = false;
      timeUpLockedRef.current = false;
      setTimeUpLocked(false);
      setResultsPhase("partial");
      setScorecardOpen(true);
      setPhase("results");
      setInProgress(null);
      trackUxEvent("full_mock_submit", "FullMockPage", {
        subject,
        objective: `${obj.awarded}/${obj.total}`,
      });
      // Re-mint the NEXT mock's nomenclature off the fresh records (this mock's
      // record now exists) — otherwise a same-visit second mock would reuse this
      // code and overwrite this record.
      void written.then(() => loadRecords()).then(async (all) => {
        try {
          const nm = await mintUniqueFullMockNomenclature(sessionSubject, all, user);
          snapshotFresh(all, nm.sequence);
          setNomen({ code: nm.code, name: nm.name });
        } catch {
          // Unknown -> no new code is minted; the page asks the student to retry (the submitted mock is safe).
          setNomen(null);
          setCodeCheckFailed(true);
        }
      });
    },
    [user, sessionSubject, sessionUid, subject, grade, loadRecords, moveFmPaper, isSignedIn, location.pathname, location.search],
  );

  /** TS-FREE-SIGNEDOUT (review blocker): an account appeared mid-sitting - the answers are kept for this paper and the page returns to
   *  its start screen, where Start runs the signed-in rules (one free test, the focus-set rule, fair use) before anything is marked. */
  const bounceRef = useRef<() => void>(() => {});
  bounceRef.current = () => {
    const a = activeRef.current;
    if (a) {
      saveSignedOutAttempt({
        surface: "full-mock",
        path: location.pathname + location.search,
        ids: paperQuestionIds(a.paper),
        answers: answersRef.current,
        flags: [...flagsRef.current],
        currentQNumber: currentQRef.current,
        elapsedMs: Math.max(0, Math.min(a.durationMs, Date.now() - a.startedAt)),
      });
    }
    signedOutLatch.current = false;
    signedOutRestoreDone.current = false;
    phaseRef.current = "setup";
    activeRef.current = null;
    setActiveMock(null);
    setSignInAsk(null);
    setShowConfirm(false);
    setPhase("setup");
  };
  useEffect(() => {
    if (isSignedIn && signedOutLatch.current && phase === "taking") bounceRef.current();
  }, [isSignedIn, phase]);

  /** TS-FREE-SIGNEDOUT: back to the paper from the sign-in card (the clock never paused - the exam-hall rule). */
  const backToPaperSignedOut = useCallback(() => {
    submittedRef.current = false;
    setSignInAsk(null);
  }, []);
  /** TS-FREE-SIGNEDOUT: "Sign in to get my answers marked" - the kept attempt goes with the visitor; this device's signed-out autosave
   *  of the sitting is dropped (nothing of it stays on the device). */
  const goSignInToMark = useCallback(() => {
    // the sitting ends here: no later autosave (focus flush on unmount) may write it again; the kept attempt goes with the visitor
    phaseRef.current = "setup";
    activeRef.current = null;
    navigate(signInToMarkPath(location.pathname, location.search));
  }, [navigate, location.pathname, location.search]);

  // TS-FREE-SIGNEDOUT: back from sign-in - the attempt kept for THIS paper (same question ids) is held for Start, once. Nothing starts
  // here: Start runs the signed-in start rules unchanged (one free test, the focus-set rule, fair use), and a refused start shows the
  // existing wall. A saved sitting of the account's own (inProgress) wins.
  useEffect(() => {
    if (!(isSignedIn ? onSeriesPaper : signedOutSitting) || !onSeriesPaper || tsFreeSignedOutDisabled() || signedOutRestoreDone.current || inProgress || phase !== "setup" || !draw) return;
    const kept = readSignedOutAttempt("full-mock", paperQuestionIds(draw.paper));
    if (!kept) return;
    signedOutRestoreDone.current = true;
    setSignedOutKept(kept);
  }, [isSignedIn, onSeriesPaper, signedOutSitting, inProgress, phase, draw]);

  const finishToPartial = useCallback(() => {
    const a = activeRef.current;
    if (!a) return;
    doSubmit(a, answersRef.current, focusCtl.snapshot());
  }, [doSubmit, focusCtl]);

  // Auto-submit when the wall clock runs out — like the board hall, once.
  useEffect(() => {
    if (phase !== "taking" || !activeMock) return;
    if (remaining <= 0 && !submittedRef.current && !noAutoSubmitRef.current && !timeUpLocked) finishToPartial();
  }, [phase, activeMock, remaining, finishToPartial, timeUpLocked]);

  // Guarded exit (§8a): confirm before the tab closes mid-test. Answers + timer
  // are saved, but a silent loss of the sitting flow deserves a stop.
  useEffect(() => {
    if (phase !== "taking") return undefined;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [phase]);

  // ── Start / resume ───────────────────────────────────────────────────────────
  const startTest = useCallback(() => {
    if (!draw || !nomen || !draw.enoughQuestions) return;
    // TEST-SERIES-1 (owner 19:44 IST): a free / trial account takes ONE test in total; signed out signs in first.
    // LIVE-FIX-1 (live run 23 Nov 2026): decided BEFORE the weekly fair-use check. A trial account that has used its one free
    // test is told THAT ("You've used your 1 free test") with the Test Series AND the Board Pass - not the weekly mock limit
    // with the Board Pass alone (the week resetting would not let it start anyway). Entitled accounts decide "start" here.
    const startDecision = seriesStartDecision({ entitled: seriesPaperAccess, signedIn: isSignedIn, testsTaken: countTestsTaken(records), weeklyOpens: !freeTsWeeklyDisabled() && onSeriesPaper });
    if (startDecision === "upgrade" && seriesAccess.checking) {
      setPaperNotice(ACCESS_CHECKING_LINE);
      return;
    }
    if (startDecision === "sign-in" && signedOutSitting) {
      // TS-FREE-SIGNEDOUT: the paper opens signed out - no fair-use read, no ownership read, nothing served or recorded. The day's
      // paper view is the device's own count (MockViewGate), as for any signed-out paper.
      // a signed-out reload of this sitting: its kept answers and time (this tab only) - a RESUME, never counted as a new paper
      const soKept = signedOutKept && signedOutKept.ids.join("|") === paperQuestionIds(draw.paper).join("|") ? signedOutKept : null;
      if (!soKept && !claimNewPaperView(location.pathname, null, false, location.search)) {
        setPaperNotice(inProgress ? NEW_PAPER_LIMIT_SAVED_LINE : NEW_PAPER_LIMIT_LINE);
        return;
      }
      submittedRef.current = false;
      downloadedRef.current = false;
      noAutoSubmitRef.current = false;
      setTimeUpLocked(false);
      const so: ActiveMock = {
        paper: draw.paper,
        code: nomen.code,
        name: paperName ?? nomen.name,
        startedAt: Date.now() - (soKept ? soKept.elapsedMs : 0),
        durationMs: focusActive && seriesState?.durationMs ? seriesState.durationMs : FM_DURATION_MS,
        pyqCount: draw.pyqCount,
        freshCount: draw.freshCount,
      };
      setActiveMock(so);
      activeRef.current = so;
      setAnswers(soKept ? soKept.answers : {});
      answersRef.current = soKept ? soKept.answers : {};
      setFlags(new Set(soKept ? soKept.flags : []));
      setCurrentQNumber(soKept && draw.paper.questions.some((q) => q.qNumber === soKept.currentQNumber) ? soKept.currentQNumber : 1);
      setFocusSeed({ ...EMPTY_FOCUS });
      focusRef.current = { ...EMPTY_FOCUS };
      setSignedOutKept(null);
      signedOutLatch.current = true;
      // review nit (a): the kept time had already run out -> straight to the sign-in card (nothing is marked signed out)
      setSignInAsk(soKept && remainingMs(so, Date.now()) <= 0 ? { timeUp: true } : null);
      if (soKept && remainingMs(so, Date.now()) <= 0) submittedRef.current = true;
      setPhase("taking");
      trackUxEvent("full_mock_start", "FullMockPage", { subject, code: nomen.code, signedOut: true });
      return;
    }
    if (startDecision === "sign-in") {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    if (startDecision === "upgrade") {
      setStartWall(true);
      return;
    }
    // TS-THEMES-1 (review fix): a focus set has NO Section A, so as a free / trial account's one free test it is worth taking only when
    // its WRITTEN answers will be marked (TS-FREE-CHECK-1). When they will not (server switch off, the free test pinned elsewhere, or
    // the access read not settled) the set never becomes the free test: the upgrade card, not a sitting where nothing is marked.
    if (focusActive && !seriesPaperAccess && !freeWritten) {
      if (seriesAccess.checking) {
        setPaperNotice(ACCESS_CHECKING_LINE);
        return;
      }
      setStartWall(true);
      return;
    }
    // FAIR-USE-UI-1 (UI3): this week's mock already used -> the panel, not the paper. A RESUME is not a start and is never blocked.
    // FAIRUSE-TS-OWNER-1 (resolves [FU-FAIRUSE-TS-OWNER-EXEMPT]): the server now mints a trial Test Series owner's series paper and
    // a Board Pass holder's paper without the trial limit, so neither is walled here; while ownership is unknown the page waits.
    const wall = wallVerdictFor(onSeriesPaper);
    if (wall === "wait") {
      setPaperNotice(ACCESS_CHECKING_LINE);
      return;
    }
    if (wall === "unconfirmed") {
      setStartWall(true);
      return;
    }
    // C12-TS-RUNNER-1: Class 10's weekly mock limit is not a Class 12 paper's (the server decides a Class 12 check by its product).
    if (!pc && wall !== "exempt" && fairUse.blockPaperStart()) return;
    // CT-RESUME-2: a visit let through as a RESUME of a saved mock was not counted. Starting a NEW
    // mock instead is counted now — or refused when today's papers are used up.
    if (!claimNewPaperView(location.pathname, user?.uid ?? null, isPremium || (seriesAccess.ownsSeries && onSeriesPaper), location.search)) {
      setPaperNotice(inProgress ? NEW_PAPER_LIMIT_SAVED_LINE : NEW_PAPER_LIMIT_LINE);
      return;
    }
    submittedRef.current = false;
    downloadedRef.current = false;
    // TS-FREE-SIGNEDOUT: the attempt kept from before sign-in (this paper's ids) becomes this sitting - its answers, and the time it
    // had already used (the clock is not reset by signing in).
    const kept = signedOutKept && signedOutKept.ids.join("|") === paperQuestionIds(draw.paper).join("|") ? signedOutKept : null;
    const a: ActiveMock = {
      paper: draw.paper,
      code: nomen.code,
      name: paperName ?? nomen.name,
      startedAt: Date.now() - (kept ? kept.elapsedMs : 0),
      // TS-THEMES-1: a focus set is timed at the Full Mock's pace for ITS marks (80 marks in 3 hours), e.g. 20 marks -> 45 minutes.
      durationMs: focusActive && seriesState?.durationMs ? seriesState.durationMs : FM_DURATION_MS,
      pyqCount: draw.pyqCount,
      freshCount: draw.freshCount,
    };
    setActiveMock(a);
    activeRef.current = a;
    setAnswers(kept ? kept.answers : {});
    answersRef.current = kept ? kept.answers : {};
    setFlags(new Set(kept ? kept.flags : []));
    setCurrentQNumber(kept && draw.paper.questions.some((q) => q.qNumber === kept.currentQNumber) ? kept.currentQNumber : 1);
    signedOutLatch.current = false;
    // review nit (a): the kept time had already run out - the paper opens at its submit step, not an instant auto-submit.
    noAutoSubmitRef.current = !!kept && remainingMs(a, Date.now()) <= 0;
    // review nit 1: answers locked, no "keep working" - the time-up card (not the dismissible confirm) is the only way on.
    setTimeUpLocked(noAutoSubmitRef.current);
    setShowConfirm(false);
    if (signedOutKept) {
      clearSignedOutAttempt();
      setSignedOutKept(null);
    }
    setFocusSeed({ ...EMPTY_FOCUS });
    focusRef.current = { ...EMPTY_FOCUS };
    // C12-TS-RUNNER-1: Class 10's served-question history (fresh draws) never holds Class 12 rows.
    if (!pc)
      recordServed(servedOwnerId, {
        surface: "full-mock",
        scope: sessionSubject,
        ids: draw.paper.questions.map((q) => String(q.id ?? "")),
      });
    setPhase("taking");
    trackUxEvent("full_mock_start", "FullMockPage", { subject, code: nomen.code });
  }, [draw, nomen, paperName, subject, fairUse.blockPaperStart, wallVerdictFor, servedOwnerId, sessionSubject, location.pathname, location.search, user?.uid, isPremium, inProgress, seriesPaperAccess, seriesAccess.checking, seriesAccess.ownsSeries, onSeriesPaper, focusActive, freeWritten, seriesState?.durationMs, isSignedIn, records, navigate, signedOutSitting, signedOutKept]);

  const resumeMock = useCallback(() => {
    // MISSING-PAGE-1 (FM-M-07): a sitting the account holds as submitted is never resumed.
    const s = inProgress ?? findInProgressSession(sessionUid, submittedSittingCodes(sessionUid, records, recNs), recNs, ownPaperPrefix);
    if (!s) return;
    signedOutLatch.current = false;
    noAutoSubmitRef.current = false;
    setTimeUpLocked(false);
    setPanelOpen(false);
    downloadedRef.current = false;
    const a: ActiveMock = {
      paper: s.paper,
      code: s.code,
      name: s.name,
      startedAt: s.startedAt,
      durationMs: s.durationMs,
      pyqCount: s.pyqCount,
      freshCount: s.freshCount,
    };
    setActiveMock(a);
    activeRef.current = a;
    setAnswers(s.answers || {});
    answersRef.current = s.answers || {};
    setFlags(new Set(s.flags || []));
    setCurrentQNumber(s.currentQNumber || 1);
    setFocusSeed({ ...EMPTY_FOCUS, ...s.focus });
    focusRef.current = { ...EMPTY_FOCUS, ...s.focus };
    submittedRef.current = false;
    if (remainingMs(s) <= 0) {
      // The clock ran out while away — the exam-hall rule: submit what is saved.
      doSubmit(a, s.answers || {}, { ...EMPTY_FOCUS, ...s.focus });
    } else {
      setNowTick(Date.now());
      setPhase("taking");
      trackUxEvent("full_mock_resume", "FullMockPage", { subject, code: s.code });
    }
  }, [inProgress, sessionUid, doSubmit, subject, records, recNs, ownPaperPrefix]);

  const pickOption = useCallback((qNumber: number, optionText: string) => {
    // review nit 1: past time on a kept attempt, the answers are locked (belt and braces - the paper is not rendered then).
    // TS-FREE-PICKER: reads the LOCK (timeUpLockedRef), as the Chapter Test page does - not noAutoSubmitRef, which only stops the
    // clock's auto-submit.
    if (timeUpLockedRef.current) return;
    setAnswers((prev) => ({ ...prev, [qNumber]: optionText }));
  }, []);
  const toggleFlag = useCallback((qNumber: number) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(qNumber)) next.delete(qNumber);
      else next.add(qNumber);
      return next;
    });
  }, []);

  // ── Upload → full (same sitting, or rehydrated from the pending banner) ─────
  // GRADING-JOBS-1 J2 — a background grade: rows as they land; the job lives on the persisted
  // awaiting-upload session, so a reload resumes it; "grade the remaining N" after an interruption.
  const jobUi = useGradingJob();
  // GRADING-SO-FAR-1 (review N4): read the job store once per progress update, not on every render.
  const jobSavedToAccount = useMemo(
    () => !!jobUi.progress && !!activeMock && jobSavesToAccount(fullMockJobStore(sessionUid, activeMock.code)),
    [jobUi.progress, activeMock, sessionUid],
  );
  const lastUploadRef = useRef<AnswerSheetUpload | null>(null);
  const handleGrade = useCallback(
    async (
      upload: AnswerSheetUpload,
      mode: { resume?: boolean; continueFrom?: GradingJobInterruptedError } = {},
    ) => {
      const a = activeRef.current;
      if (!a || !objective || grading) return;
      setGrading(true);
      setGradeStage(null);
      setGradeError(null);
      fairUse.clearLimit();
      if (!mode.resume) lastUploadRef.current = upload;
      if (!mode.continueFrom) jobUi.reset();
      try {
        const outcome = await gradeFullMockUpload({
          user,
          paper: a.paper,
          code: a.code,
          subject: paperSessionSubject(a.paper, a.code, sessionSubject), // REVEAL-SUBJECT-1: the paper's subject, not the route's
          objective,
          subjectiveQuestions: fullMockSubjectiveQuestions(a.paper),
          upload,
          onStage: setGradeStage,
          // AWAIT-1: a mock sat on paper has no measured focus — none is recorded (never zeros).
          focus: downloadedRef.current ? undefined : focusRef.current,
          job: {
            store: fullMockJobStore(sessionUid, a.code),
            paperKey: a.paper.worksheetId,
            onProgress: jobUi.onProgress,
            ...(mode.resume ? { resumeOnly: true } : {}),
            ...(mode.continueFrom ? { continueFrom: mode.continueFrom } : {}),
          },
        });
        jobUi.reset();
        if (!outcome.ok) {
          setGradeError(outcome.response.error || "We couldn’t grade your answers. Try a clearer scan, or try again.");
        } else {
          fullGradedAtRef.current = Date.now();
          setFullResponse(outcome.response);
          setResultsPhase("full");
          setScorecardOpen(true);
          fairUse.noteGraded();
          const gradedAs = adoptFmCode(outcome.savedCode, a);
          clearFullMockSession(sessionUid, a.code);
          // Fully graded — the durable record + perQuestion payload exist; the
          // cross-device paper snapshot has done its job. Only THIS paper's copy (by identity).
          // LIVE-FIX-1 #5: a paper with answers not found on the pages keeps its snapshot - "Upload all pages again" re-opens its upload step.
          if (paperMissingSummary(outcome.response.results) === null) {
            deleteFullMockPaperSnapshot(user, a.code, a.paper.worksheetId);
            if (gradedAs.code !== a.code) deleteFullMockPaperSnapshot(user, gradedAs.code, a.paper.worksheetId);
          }
          trackUxEvent("full_mock_complete", "FullMockPage", {
            subject,
            score: `${outcome.response.gradedMarksAwarded}/${outcome.response.gradedMarksTotal}`,
          });
          void loadRecords();
        }
      } catch (err) {
        // J2 §6: an interrupted background grade keeps its marked rows and offers the rest back.
        if (jobUi.captureInterrupted(err)) {
          // GRADE-INTERRUPT-1: ...and the paper STILL gets its scorecard, graded-sheet download and re-upload offer for the questions
          // that were marked (the upload being gone from this page's memory, or a reload, changes nothing). The server saved the same
          // paper as a "partial" record; this is that record's own reduction (interruptedBody), shown now.
          const sub = interruptedSubjectiveResponse(a.paper.worksheetId, err);
          if (sub) {
            const response = fullMockFinalResponse({
              paper: a.paper,
              objective,
              subjectiveQuestions: fullMockSubjectiveQuestions(a.paper),
              subjectiveResponse: sub,
            });
            saveWorksheetGrade(a.paper.worksheetId, response);
            fullGradedAtRef.current = Date.now();
            setFullResponse(response);
            setResultsPhase("full");
            setScorecardOpen(true);
            void loadRecords();
          }
          return;
        }
        // FAIR-USE-UI-1 (UI1): a fair-use refusal shows the calm panel instead of the error.
        // PAPER-WALLS-1: a Basic 402 is the upgrade sheet, never red text.
        if (isPremiumRequiredRefusal(err)) {
          setPaperWall(true);
          return;
        }
        if (await fairUse.handleRefusal(err)) return;
        if (isTrialLimitRefusal(err)) {
          setPaperWall(true);
          return;
        }
        // LOW-END-1 R2: never a raw platform message ("Failed to fetch") — a plain sentence.
        setGradeError(gradingErrorMessage(err, "We couldn't grade your answers just now. Your answers are still here — please try again."));
      } finally {
        setGrading(false);
        setGradeStage(null);
      }
    },
    [objective, grading, user, sessionSubject, sessionUid, subject, loadRecords, jobUi.reset, jobUi.onProgress, jobUi.captureInterrupted, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal, adoptFmCode],
  );

  // J2 — resume after a reload: an awaiting-upload mock on this device with a background grade
  // still stored re-opens on its upload step and polls the SAME job. Once, for a signed-in uid.
  const [resumeCode, setResumeCode] = useState<string | null>(null);
  const resumeCheckedRef = useRef(false);
  useEffect(() => {
    if (resumeCheckedRef.current || !sessionUid) return;
    resumeCheckedRef.current = true;
    const s = listFullMockSessions(sessionUid, recNs, ownPaperPrefix).find(
      (x) => x.phase === "awaiting-upload" && !!x.objective && !!resumableJob(fullMockJobStore(sessionUid, x.code), x.paper.worksheetId),
    );
    if (!s || !s.objective) return;
    const a: ActiveMock = {
      paper: s.paper,
      code: s.code,
      name: s.name,
      startedAt: s.startedAt,
      durationMs: s.durationMs,
      pyqCount: s.pyqCount,
      freshCount: s.freshCount,
    };
    setActiveMock(a);
    activeRef.current = a;
    setObjective(s.objective);
    focusRef.current = { ...EMPTY_FOCUS, ...s.focus };
    submittedRef.current = true; // already submitted — the grade only
    downloadedRef.current = s.downloaded === true;
    setFullResponse(null);
    setResultsPhase("partial");
    setScorecardOpen(false);
    setPhase("results");
    setResumeCode(s.code);
  }, [sessionUid]);
  useEffect(() => {
    if (!resumeCode || !objective || activeRef.current?.code !== resumeCode) return;
    setResumeCode(null);
    void handleGrade({ imageBase64: "", imageMimeType: "application/pdf" }, { resume: true });
  }, [resumeCode, objective, handleGrade]);

  // ── Pending deep-link (banner / panel): attach to the EXISTING record ────────
  const openPendingUpload = useCallback(
    async (record: SessionRecord) => {
      setPanelOpen(false);
      let s = loadFullMockSession(sessionUid, record.id);
      if (!(s && s.phase === "awaiting-upload" && s.objective)) {
        // Not on this device (or evicted): retrieve the SAME drawn paper from
        // the server-side snapshot so the upload grades the REAL paper
        // [FU-FM-CROSS-DEVICE-UPLOAD]. No snapshot → the honest fallback below.
        const snap = await fetchFullMockPaperSnapshot(user, record.id);
        // AWAIT-1: a downloaded paper first takes its Section A picks (then continueFromPicks).
        if (snap && snap.downloaded === true && !snap.objective) {
          // The same fair-use gate as an in-app start (UI3): an exhausted allowance is stopped
          // BEFORE a client-scored partial record could be written. FAIRUSE-TS-OWNER-1: "series" is the SAVED paper's own id.
          const wall = wallVerdictFor(seriesPaperKeyOfWorksheetId(snap.paper?.worksheetId) !== null);
          if (wall === "wait") {
            setPaperNotice(ACCESS_CHECKING_LINE);
            return;
          }
          if (wall === "unconfirmed") {
            setPaperNotice(`${ACCESS_FAILED_LINE} - please try again.`);
            seriesAccess.retry();
            return;
          }
          // C12-TS-RUNNER-1: Class 10's weekly mock limit is not a Class 12 paper's (the server decides a Class 12 check by its product).
    if (!pc && wall !== "exempt" && fairUse.blockPaperStart()) return;
          setReopen(null);
          setPickSnap(snap);
          setPhase("pick");
          return;
        }
        if (snap) {
          s = {
            code: snap.code,
            name: snap.name,
            subject: snap.subject,
            grade: snap.grade,
            paper: snap.paper,
            startedAt: snap.startedAt,
            durationMs: snap.durationMs,
            answers: {},
            flags: [],
            currentQNumber: 1,
            focus: { ...EMPTY_FOCUS, ...snap.focus },
            phase: "awaiting-upload",
            objective: snap.objective,
            pyqCount: snap.pyqCount,
            freshCount: snap.freshCount,
            ...(snap.downloaded ? { downloaded: true } : {}),
            updatedAt: Date.now(),
          };
          // Re-seed this device's session so the rest of the upload flow (and
          // a later revisit) behaves exactly like the sitting device.
          saveFullMockSession(sessionUid, s);
        }
      }
      if (s && s.phase === "awaiting-upload" && s.objective) {
        const a: ActiveMock = {
          paper: s.paper,
          code: s.code,
          name: s.name,
          startedAt: s.startedAt,
          durationMs: s.durationMs,
          pyqCount: s.pyqCount,
          freshCount: s.freshCount,
        };
        setActiveMock(a);
        activeRef.current = a;
        setObjective(s.objective);
        focusRef.current = { ...EMPTY_FOCUS, ...s.focus };
        submittedRef.current = true; // already submitted — upload only
        downloadedRef.current = s.downloaded === true;
        setFullResponse(null);
        // REVEAL-ANSWER-1: the written questions already revealed on this paper (its saved partial result), else none.
        let revealedPartial: WorksheetGradeResponse | null = null;
        if (record.status !== "pending-upload" || record.perQuestionRef) {
          try {
            const payload = await getSessionPerQuestion(user?.uid, record.perQuestionRef);
            const r = payload?.response ?? null;
            if (r && r.results.some((x) => isRevealedRow(x)) && r.results.some((x) => isAwaitingUploadRow(x))) revealedPartial = r;
          } catch {
            /* no saved partial result: none revealed */
          }
        }
        setPartialRevealed(revealedPartial ? { worksheetId: s.paper.worksheetId, response: revealedPartial } : null);
        setResultsPhase("partial");
        setScorecardOpen(false);
        setPhase("results");
      } else {
        // The paper is genuinely unavailable (pre-snapshot mock, offline, or a
        // failed snapshot write) — say so plainly; never fabricate a paper to
        // grade against (owner-ratified).
        // PAPER-REBUILD-1 (D103a): the Section A result frozen at submit lives only with the paper,
        // so a mock cannot be rebuilt here; the way forward is a new mock. The sitting device may
        // still hold its local copy (§8a), so the line says "here", not "never".
        setReopen({
          record,
          response: null,
          noPaper: true,
          awaitingDetail:
            "This mock's saved paper isn't on this device or online, so it can't be uploaded here. " +
            "If you sat it on another device, open LazyTopper there; otherwise start a new mock.",
        });
      }
    },
    [sessionUid, user, fairUse.blockPaperStart, wallVerdictFor, seriesAccess.retry],
  );

  // ── Re-open a stored mock read-only ──────────────────────────────────────────
  const openStored = useCallback(
    async (record: SessionRecord) => {
      let response: WorksheetGradeResponse | null = null;
      if (record.status !== "pending-upload") {
        const payload = await getSessionPerQuestion(user?.uid, record.perQuestionRef);
        response = payload?.response ?? null;
      }
      // REVEAL-ANSWER-1: an "Awaiting sheet" mock on which some written questions were revealed has a saved partial result; the rest
      // still wait for the sheet, so it opens on the upload step with those reveals in place.
      // ME-PROGRESS-4: a GRADED paper (`partial` with its written sheet graded, RESULT-LIST-HONEST-1) opens its result even with rows still
      // awaiting - it used to be sent to the upload step, which on a device without the saved paper ended on the start page.
      if (!isGradedPaperRecord(record) && response && response.results.some((r) => isAwaitingUploadRow(r))) {
        await openPendingUpload(record);
        return;
      }
      // REVIEW NIT4: "Upload all pages again" only when this paper's saved copy is there to open (never the no-paper dead end).
      let canAddPages = false;
      // MARK-ON-PHOTO-2: the saved copy's paper (and the sitting's focus figures, as the record carries them) for a mark.
      let saved: { paper: PersistedWorksheet; focus?: SessionFocusAggregates; objective?: ObjectiveScore | null } | null = null;
      if (paperMissingSummary(response?.results)) {
        const local = loadFullMockSession(sessionUid, record.id);
        if (local && local.phase === "awaiting-upload" && local.objective) {
          canAddPages = true;
          saved = { paper: local.paper, objective: local.objective ?? null };
        } else {
          const snap = await fetchFullMockPaperSnapshot(user, record.id);
          canAddPages = Boolean(snap?.objective);
          if (snap && snap.objective) saved = { paper: snap.paper, objective: snap.objective };
        }
        if (saved && record.focus) saved.focus = record.focus;
      }
      // REVEAL-ANSWER-1: a re-opened result with a question still not marked can reveal it — that needs this paper's saved copy
      // (the question, its bank answer). No saved copy -> no button.
      if (!canAddPages && revealableRows(response).length > 0) {
        const local = loadFullMockSession(sessionUid, record.id);
        const snap = local && local.paper ? null : await fetchFullMockPaperSnapshot(user, record.id);
        const paperCopy = local?.paper ?? snap?.paper ?? null;
        if (paperCopy) {
          setPanelOpen(false);
          setReopen({ record, response, paper: paperCopy, ...(record.focus ? { focus: record.focus } : {}) });
          return;
        }
      }
      setPanelOpen(false);
      setReopen({ record, response, ...(canAddPages ? { canAddPages, ...(saved ? saved : {}) } : {}) });
    },
    [user, sessionUid],
  );

  // MARK-ON-PHOTO-2 — leaving the result the mark belongs to closes the dialog and drops a reply still in flight from the screen.
  const reopenId = reopen?.record.id ?? null;
  useEffect(() => {
    markSeq.current += 1;
    setMark(null);
    setMarkBusy(false);
    setMarkError(null);
    setMissing(null);
    setMissingBusy(false);
    setMissingError(null);
    setRevealError(null);
  }, [phase, resultsPhase, activeMock?.code, reopenId]);

  /** The result a mark is made on: the paper, its code, and the rows on screen; null when it is not there. */
  const markContext = useCallback(
    (where: "fresh" | "reopen") => {
      if (where === "fresh") {
        return activeMock && fullResponse && resultsPhase === "full"
          ? {
              paper: activeMock.paper,
              code: activeMock.code,
              subject: paperSubject, // REVEAL-SUBJECT-1
              response: fullResponse,
              // AWAIT-1: a mock sat on paper has no measured focus — none is recorded (never zeros), as on its grade.
              focus: downloadedRef.current ? undefined : focusRef.current,
              objective,
            }
          : null;
      }
      return reopen && reopen.canAddPages && reopen.paper && reopen.response
        ? { paper: reopen.paper, code: reopen.record.id, subject: reopen.record.subject, response: reopen.response, focus: reopen.focus, objective: reopen.objective ?? null }
        : null;
    },
    [activeMock, fullResponse, resultsPhase, paperSubject, reopen, objective],
  );

  const submitMark = useCallback(
    async (image: { imageBase64: string; imageMimeType: string }) => {
      const m = mark;
      const ctx = m ? markContext(m.where) : null;
      if (!m || !ctx || markBusy) return;
      const token = ++markSeq.current;
      const stillShowing = () => markSeq.current === token;
      setMarkBusy(true);
      setMarkError(null);
      fairUse.clearLimit();
      try {
        const out = await markFullMockQuestion({ user, ...ctx, index: m.index, image });
        if (out.kind === "unread") {
          if (stillShowing()) setMarkError(MARK_STILL_UNREAD_COPY);
          return;
        }
        fairUse.noteGraded();
        void loadRecords();
        // As the fresh grade does: once no answer is missing from the pages, this paper's snapshot has done its job (by identity).
        if (paperMissingSummary(out.response.results) === null) {
          deleteFullMockPaperSnapshot(user, ctx.code, ctx.paper.worksheetId);
          if (out.savedCode && out.savedCode !== ctx.code) deleteFullMockPaperSnapshot(user, out.savedCode, ctx.paper.worksheetId);
        }
        if (!stillShowing()) return;
        if (m.where === "fresh") {
          setFullResponse(out.response);
          if (activeMock) adoptFmCode(out.savedCode, activeMock);
        } else {
          // S1: a re-opened scorecard reads its score, types, status and board view from the RECORD: swap in the one just re-saved.
          setReopen((r) => (r && r.record.id === ctx.code ? { ...r, ...(out.record ? { record: out.record } : {}), response: out.response } : r));
        }
        setMark(null);
      } catch (e) {
        if (!stillShowing()) return;
        // A fair-use limit shows the calm limit panel inside the dialog; anything else reads its own sentence.
        if (await fairUse.handleRefusal(e)) return;
        setMarkError(markErrorMessage(e));
      } finally {
        if (stillShowing()) setMarkBusy(false);
      }
    },
    [mark, markContext, markBusy, user, activeMock, adoptFmCode, loadRecords, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal],
  );
  const openMark = useCallback(
    (where: "fresh" | "reopen") => (index: number) => {
      setMarkError(null);
      fairUse.clearLimit();
      setMark({ index, where });
    },
    [fairUse.clearLimit],
  );

  // MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — "Upload the missing / clearer page": ONLY the listed questions are graded from
  // the one page, merged into this paper (marks given stay), then saved and fed to MI through the SAME seam as a mark.
  const openMissing = useCallback(
    (where: "fresh" | "reopen") => () => {
      setMissingError(null);
      fairUse.clearLimit();
      setScorecardOpen(false);
      setMissing(where);
    },
    [fairUse.clearLimit],
  );
  const submitMissing = useCallback(
    async (image: { imageBase64: string; imageMimeType: string }) => {
      const where = missing;
      const ctx = where ? markContext(where) : null;
      const sum = ctx ? paperMissingSummary(ctx.response) : null;
      if (!where || !ctx || !sum || missingBusy) return;
      const token = ++markSeq.current;
      const stillShowing = () => markSeq.current === token;
      setMissingBusy(true);
      setMissingError(null);
      fairUse.clearLimit();
      try {
        const out = await gradeFullMockMissingPage({ user, ...ctx, indexes: sum.indexes, image });
        if (out.kind === "unread") {
          if (stillShowing()) setMissingError(out.earlierPage ? MISSING_PAGE_EARLIER_COPY : MISSING_PAGE_STILL_COPY);
          return;
        }
        fairUse.noteGraded();
        void loadRecords();
        if (paperMissingSummary(out.response.results) === null) {
          deleteFullMockPaperSnapshot(user, ctx.code, ctx.paper.worksheetId);
          if (out.savedCode && out.savedCode !== ctx.code) deleteFullMockPaperSnapshot(user, out.savedCode, ctx.paper.worksheetId);
        }
        if (!stillShowing()) return;
        if (where === "fresh") {
          setFullResponse(out.response);
          if (activeMock) adoptFmCode(out.savedCode, activeMock);
          setScorecardOpen(true);
        } else {
          setReopen((r) => (r && r.record.id === ctx.code ? { ...r, ...(out.record ? { record: out.record } : {}), response: out.response } : r));
        }
        // #2010 review N1: the earlier page was finished first — the dialog stays, saying so, for this page to be sent again.
        if (out.earlierPage && paperMissingSummary(out.response.results)) setMissingError(MISSING_PAGE_EARLIER_COPY);
        else setMissing(null);
      } catch (e) {
        if (!stillShowing()) return;
        if (await fairUse.handleRefusal(e)) return;
        setMissingError(markErrorMessage(e));
      } finally {
        if (stillShowing()) setMissingBusy(false);
      }
    },
    [missing, markContext, missingBusy, user, activeMock, adoptFmCode, loadRecords, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal],
  );

  // REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer", after the scorecard's confirm, on
  // the fresh result or a re-opened one (Test Series papers included) whose paper copy is there, weeks later included.
  const revealContext = useCallback(
    (where: "fresh" | "reopen") => {
      if (!user?.uid || user.isLocalSession) return null;
      if (where === "fresh") return markContext("fresh");
      return reopen && reopen.paper && reopen.response
        ? { paper: reopen.paper, code: reopen.record.id, subject: reopen.record.subject, response: reopen.response, focus: reopen.focus }
        : null;
    },
    [user, markContext, reopen],
  );
  const revealQuestion = useCallback(
    (where: "fresh" | "reopen") => async (index: number) => {
      const ctx = revealContext(where);
      if (!ctx || revealBusy) return;
      setRevealBusy(true);
      setRevealError(null);
      try {
        const out = await revealFullMockQuestion({ user, ...ctx, index });
        if (out.kind === "failed") {
          setRevealError(out.message);
          return;
        }
        void loadRecords();
        if (paperMissingSummary(out.response.results) === null && out.response.pendingCount === 0) {
          deleteFullMockPaperSnapshot(user, ctx.code, ctx.paper.worksheetId);
          if (out.savedCode && out.savedCode !== ctx.code) deleteFullMockPaperSnapshot(user, out.savedCode, ctx.paper.worksheetId);
        }
        if (where === "fresh") {
          setFullResponse(out.response);
          if (activeMock) adoptFmCode(out.savedCode, activeMock);
        } else {
          setReopen((r) => (r && r.record.id === ctx.code
            ? { ...r, ...(out.record ? { record: out.record } : {}), response: out.response, canAddPages: r.canAddPages && paperMissingSummary(out.response.results) !== null }
            : r));
        }
      } finally {
        setRevealBusy(false);
      }
    },
    [revealContext, revealBusy, user, loadRecords, activeMock, adoptFmCode],
  );

  // REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — the partial result of a mock submitted with NO sheet uploaded (Test Series
  // full-length papers included): Section A scored + the written questions waiting (or revealed). One, or the whole written part.
  const partialResult = useMemo(() => {
    if (!activeMock || !objective) return null;
    if (partialRevealed && partialRevealed.worksheetId === activeMock.paper.worksheetId) return partialRevealed.response;
    // A resumed / stored objective may carry no per-question results (the TS-ANALYSIS note above): nothing to build from then.
    if (!Array.isArray(objective.results)) return null;
    return buildFullMockResponse({ paper: activeMock.paper, objective, subjectiveQuestions: fullMockSubjectiveQuestions(activeMock.paper), subjectiveResponse: null });
  }, [activeMock, objective, partialRevealed]);
  const canRevealPartial = !!user?.uid && !user.isLocalSession && !!activeMock && !!partialResult && resultsPhase === "partial";
  const revealPartial = useCallback(
    async (indexes: number | number[]) => {
      if (!canRevealPartial || !activeMock || !partialResult || revealBusy) return;
      setRevealBusy(true);
      setRevealError(null);
      try {
        const out = await revealFullMockQuestion({
          user,
          paper: activeMock.paper,
          code: activeMock.code,
          subject: paperSubject, // REVEAL-SUBJECT-1: the reveal-all finalisation wrote the route's subject
          response: partialResult,
          index: indexes,
          focus: downloadedRef.current ? undefined : focusRef.current,
        });
        if (out.kind === "failed") {
          setRevealError(out.message);
          return;
        }
        void loadRecords();
        adoptFmCode(out.savedCode, activeMock);
        if (out.response.pendingCount === 0) {
          // Every written question revealed: the mock is final (Section A + 0s) — the full result; its saved copy is done.
          deleteFullMockPaperSnapshot(user, activeMock.code, activeMock.paper.worksheetId);
          if (out.savedCode && out.savedCode !== activeMock.code) deleteFullMockPaperSnapshot(user, out.savedCode, activeMock.paper.worksheetId);
          setPartialRevealed(null);
          setFullResponse(out.response);
          setResultsPhase("full");
        } else {
          setPartialRevealed({ worksheetId: activeMock.paper.worksheetId, response: out.response });
        }
      } finally {
        setRevealBusy(false);
      }
    },
    [canRevealPartial, activeMock, partialResult, revealBusy, user, paperSubject, loadRecords, adoptFmCode],
  );

  // FOLLOWUPS-1 B — "Ask the tutor why I lost this mark" on a SAVED mock's scorecard (the QP /
  // C&I hop): the tutor reads the student's OWN record (`from`) and the question (`q` = its bank
  // id), and its back arrow returns here with `review=<record id>`, which reopens THAT scorecard
  // through `openStored` above. Signed-in, own record, and the question's ONE chapter known from
  // the served bank (a predicted-sourced id has none -> no button) — else no button.
  const reviewUid = isSignedIn ? user!.uid : null;
  const fmTutorAskFor = useCallback(
    (record: SessionRecord | null | undefined, response: WorksheetGradeResponse | null | undefined) =>
      (qNumber: number): ScorecardTutorAsk | null => {
        // C12-TS-RUNNER-1: no tutor on a Class 12 scorecard (owner ruling 12 Dec 2026).
        if (pc || !reviewUid || !record || record.surface !== "full-mock" || !recordBelongsToUid(record, reviewUid)) return null;
        const hop = savedPaperQuestionHop(record, response, qNumber, (id) => resolveCanonicalSlug(bankRowMeta(id)?.topicKey) || null);
        if (!hop) return null;
        return {
          onAsk: () => {
            // TEST-SERIES-1 (owner 19:44 IST): the tutor is the Board Pass's; anyone else sees the wall (client only).
            if (!boardPassHolder) {
              setTutorWall(true);
              return;
            }
            trackOnboardingEvent("tutor_from_scorecard", { surface: "full_mock" });
            // CI-TUTOR-RETURN-1 - name THIS saved paper on the entry we leave, so browser Back (not just the tutor's arrow) reopens it.
            navigate(withScorecardReviewParam(location.pathname + searchWithoutReview(location.search), record.id), { replace: true });
            navigate(
              buildTutorPath({
                subject,
                topicKey: hop.topicKey,
                grade: String(grade),
                source: "scorecard",
                returnTo: withScorecardReviewParam(location.pathname + searchWithoutReview(location.search), record.id),
                questionId: hop.questionId,
                from: record.id,
              }),
            );
          },
        };
      },
    [reviewUid, navigate, subject, grade, location.pathname, location.search, boardPassHolder],
  );

  // The tutor's back arrow: `review=<record id>` reopens that saved mock ONCE (read-only, through
  // `openStored`), and the param is stripped with `replace`. Signed-out / not this student's /
  // not a full mock -> just stripped; the page is otherwise unchanged.
  const reviewParam = sp.get(SCORECARD_REVIEW_PARAM);
  const reviewConsumedRef = useRef<string | null>(null);
  // SEE-RESULTS-1 (live finding: "See results" from Home landed on the start page of the NEXT mock). While the paper named by
  // `review=` is being opened, the page says so instead of showing the setup (whose Start would begin a new mock); a paper that
  // cannot be found says that, in a plain sentence — never a silent start page.
  const [reviewOpening, setReviewOpening] = useState<"idle" | "opening" | "missing">(() => (reviewParam ? "opening" : "idle"));
  useEffect(() => {
    if (!reviewParam || authLoading) return;
    if (reviewConsumedRef.current === reviewParam) return;
    reviewConsumedRef.current = reviewParam;
    navigate({ pathname: location.pathname, search: searchWithoutReview(location.search) }, { replace: true, state: location.state });
    if (!reviewUid) {
      setReviewOpening("idle");
      return;
    }
    setReviewOpening("opening");
    void (async () => {
      let opened = false;
      try {
        const all = await readPageRecords(reviewUid);
        // MISSING-PAGE-1 (live finding FM-M-07): "See results" from Home opens THIS paper's result — and a sitting it closed is
        // kept off the resume card first, so no stale "in progress" card stands in front of it.
        setInProgress((cur) => (cur && submittedSittingCodes(reviewUid, all, recNs).has(cur.code) ? findInProgressSession(reviewUid, submittedSittingCodes(reviewUid, all, recNs), recNs, ownPaperPrefix) : cur));
        const record = all.find((r) => r.id === reviewParam && r.surface === "full-mock" && recordBelongsToUid(r, reviewUid));
        if (record) {
          await openStored(record);
          opened = true;
        }
      } catch {
        /* honest fallback: the plain page, with the line below */
      }
      setReviewOpening(opened ? "idle" : "missing");
    })();
  }, [reviewParam, authLoading, reviewUid, location.pathname, location.search, location.state, navigate, openStored]);

  // GRADE-ROUTE-1 - `?upload=<code>` opens THAT pending mock's upload, exactly like the pending banner's
  // Upload button (`openPendingUpload`: attaches to the EXISTING record, never a new one). Used by Home, the
  // bell and the Answer Checker's "grade it on its own page" offer. Consumed once and stripped with `replace`.
  // Signed out (kept for after login) / unknown / not this student's / already graded -> the normal page.
  const uploadParam = sp.get("upload");
  const uploadConsumedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!uploadParam || authLoading || !reviewUid) return;
    if (uploadConsumedRef.current === uploadParam) return;
    uploadConsumedRef.current = uploadParam;
    const rest = new URLSearchParams(location.search);
    rest.delete("upload");
    const q = rest.toString();
    navigate({ pathname: location.pathname, search: q ? `?${q}` : "" }, { replace: true, state: location.state });
    void (async () => {
      try {
        const own = (r: SessionRecord) =>
          r.id === uploadParam && r.surface === "full-mock" && r.status !== "graded" && recordBelongsToUid(r, reviewUid);
        // This device's records first (a mock the Answer Checker found only locally), then the cloud list.
        let record = pc ? undefined : getSurfaceHistory("full-mock", reviewUid).find(own);
        if (!record) {
          try {
            record = (await readPageRecords(reviewUid)).find(own);
          } catch {
            /* offline: nothing more to look at */
          }
        }
        if (record) await openPendingUpload(record);
      } catch {
        /* honest fallback: the plain page */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploadParam, authLoading, reviewUid]);

  // The live (just graded) mock's saved record — only once it is in the student's store and holds
  // THIS grade (same graded marks), and only while the paper on screen is the record's paper.
  const liveRecord = useMemo(
    () =>
      activeMock && fullResponse
        ? records.find(
            (r) =>
              r.id === activeMock.code &&
              r.surface === "full-mock" &&
              r.status !== "pending-upload" &&
              r.marksAwarded === (Number(fullResponse.gradedMarksAwarded) || 0) &&
              r.marksTotal === (Number(fullResponse.gradedMarksTotal) || 0),
          ) ?? null
        : null,
    [records, activeMock, fullResponse],
  );
  const liveTutorAskFor = useMemo(() => {
    if (!liveRecord || !fullResponse || !activeMock) return undefined;
    const ask = fmTutorAskFor(liveRecord, fullResponse);
    return (qNumber: number): ScorecardTutorAsk | null => {
      const q = activeMock.paper.questions.find((pq) => pq.qNumber === qNumber);
      return q && String(q.id) === liveRecord.questionIds[qNumber - 1] ? ask(qNumber) : null;
    };
  }, [liveRecord, fullResponse, activeMock, fmTutorAskFor]);

  // ── Downloads (the triad — name + code on all three) ─────────────────────────
  const paperForExport = activeMock?.paper ?? draw?.paper ?? null;
  const codeForExport = activeMock?.code ?? nomen?.code;
  const nameForExport = activeMock?.name ?? paperName;
  // LIMITS-1: the weekly download limit (dark until VITE_LIMITS_ENABLED). A paper + its solutions share one key.
  const { guard: guardDownload, wall: downloadWall } = useLimitedDownload();
  // C12-STORED-SHEET-1 (owner, 19 Dec 2026) - the reopened result's answer key: the SAME worked-solutions PDF the live "Solution key"
  // prints, for the paper rebuilt from its record (Class 12 from its own bank, lazy), under the SAME access gate and download guard.
  const downloadReopenSolution = useCallback(async () => {
    if (!reopen || reopenDownloading || !reopenDownloadAccess) return;
    setReopenDownloading(true);
    setPdfError(null);
    try {
      const paper = await storedPaperForSolutionKey(reopen.record);
      if (!paper) {
        setPdfError(PDF_EXPORT_FAILED_LINE); // honest: a question of this paper is no longer served, so no key is printed
        return;
      }
      if (!(await guardDownload("full-mock", paper.worksheetId, { subject: c10SessionSubject }))) return;
      await exportWorksheetPdf(paper, "answers", reopen.record.id);
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1, as the live download
    } finally {
      setReopenDownloading(false);
    }
  }, [reopen, reopenDownloading, reopenDownloadAccess, guardDownload, c10SessionSubject]);
  const downloadPaper = useCallback(async () => {
    if (!paperForExport || downloading || !seriesDownloadAccess) return;
    // CT-RESUME-2: downloading the NEW draw (not the mock being sat) is a new paper.
    if (!activeMock && !claimNewPaperView(location.pathname, user?.uid ?? null, isPremium || (seriesAccess.ownsSeries && onSeriesPaper), location.search)) {
      setPaperNotice(inProgress ? NEW_PAPER_LIMIT_SAVED_LINE : NEW_PAPER_LIMIT_LINE);
      return;
    }
    setDownloading(true); // busy BEFORE the guard: it can take a moment, and a second tap must do nothing
    setPdfError(null);
    if (!(await guardDownload("full-mock", paperForExport.worksheetId, { subject: c10SessionSubject }))) {
      setDownloading(false);
      return;
    }
    let exported = false;
    try {
      await exportWorksheetPdf(paperForExport, "questions", codeForExport);
      exported = true;
      if (!pc)
        recordServed(servedOwnerId, {
          surface: "full-mock",
          scope: sessionSubject,
          ids: paperForExport.questions.map((q) => String(q.id ?? "")),
        });
      // AWAIT-1-PAPERS: the downloaded paper is kept under the code PRINTED on it — a
      // pending-upload record (nothing graded) + the paper with no Section A result, no
      // timer and no focus — so "Upload now" can come back to THIS paper. Signed out: export
      // only (the note says so). A mock already submitted in the app is never replaced.
      if (codeForExport && nameForExport) {
        setDownloadedNote({ code: codeForExport, name: nameForExport });
        if (isSignedIn) {
          const dlPaper = paperForExport;
          const dl = { code: codeForExport, name: nameForExport };
          const mix =
            activeMock && activeMock.paper === dlPaper
              ? { pyqCount: activeMock.pyqCount, freshCount: activeMock.freshCount }
              : draw && draw.paper === dlPaper
                ? { pyqCount: draw.pyqCount, freshCount: draw.freshCount }
                : {};
          void recordPaperDownload({
            user,
            code: dl.code,
            paper: dlPaper,
            buildRecord: (response, uid) =>
              buildFullMockSessionRecord({ paper: dlPaper, code: dl.code, subject: paperSessionSubject(dlPaper, dl.code, sessionSubject), response, uid }),
            saveSnapshot: () =>
              saveFullMockPaperSnapshot(user, {
                code: dl.code,
                name: dl.name,
                subject: paperClassSubject,
                grade,
                paper: dlPaper,
                // Not a sitting: the download moment, and no in-app duration.
                startedAt: Date.now(),
                durationMs: 0,
                objective: null,
                downloaded: true,
                ...mix,
              }),
          })
            .then((outcome) => {
              if (outcome === "written") void loadRecords();
            })
            .catch(() => {
              /* best-effort: the PDF is already downloaded */
            });
        }
      }
    } catch (pdfErr) {
      // PDF-BANDS-1: honest, never a silent no-op (the bookkeeping after a saved PDF stays best-effort)
      if (!exported) setPdfError(pdfFailedLineFor(pdfErr));
    } finally {
      setDownloading(false);
    }
  }, [paperForExport, codeForExport, nameForExport, downloading, isSignedIn, activeMock, draw, user, sessionSubject, subject, grade, loadRecords, servedOwnerId, location.pathname, isPremium, inProgress, guardDownload, seriesDownloadAccess, seriesAccess.ownsSeries, onSeriesPaper]);

  // AWAIT-1-PAPERS (owner ruling, option a): a downloaded mock's Section A was answered on
  // paper. The student taps those picks in; the EXISTING scorer scores them (0-or-full), and
  // from here it is an in-app submitted mock (partial record + paper copy + this device's
  // awaiting-upload session), minus anything timed: no focus is recorded or shown.
  const continueFromPicks = useCallback(
    async (picks: Record<number, string>) => {
      const snap = pickSnap;
      if (!snap) return;
      // Server first: if this mock was already continued (Section A entered, or graded) on
      // another device, write NOTHING here — say so and open its current state instead.
      const status = await readPaperRecordStatus(user, snap.code);
      if (!picksMayContinue(status)) {
        if (status === "unknown") {
          setPaperNotice(STATUS_UNKNOWN_LINE);
          return;
        }
        setPaperNotice(CONTINUED_ELSEWHERE_LINE);
        setPickSnap(null);
        setPhase("setup");
        const all = await loadRecords();
        const current = all.find((r) => r.id === snap.code && r.surface === "full-mock");
        if (current) await (current.status === "graded" ? openStored(current) : openPendingUpload(current));
        return;
      }
      setPaperNotice(null);
      const obj = scoreObjectiveSection(fullMockObjectiveQuestions(snap.paper), picks);
      const savedCode = await writeFullMockPartialRecord({
        user,
        paper: snap.paper,
        code: snap.code,
        subject: paperSessionSubject(snap.paper, snap.code, sessionSubject), // REVEAL-SUBJECT-1
        response: buildFullMockResponse({
          paper: snap.paper,
          objective: obj,
          subjectiveQuestions: fullMockSubjectiveQuestions(snap.paper),
          subjectiveResponse: null,
        }),
      });
      const fin = savedCode && savedCode !== snap.code ? { code: savedCode, name: nameForCode(snap.name, savedCode) } : { code: snap.code, name: snap.name };
      saveFullMockSession(sessionUid, {
        code: fin.code,
        name: fin.name,
        subject: snap.subject,
        grade: snap.grade,
        paper: snap.paper,
        startedAt: snap.startedAt,
        durationMs: snap.durationMs,
        answers: {},
        flags: [],
        currentQNumber: 1,
        focus: { ...EMPTY_FOCUS },
        phase: "awaiting-upload",
        objective: obj,
        pyqCount: snap.pyqCount,
        freshCount: snap.freshCount,
        downloaded: true,
        updatedAt: Date.now(),
      });
      saveFullMockPaperSnapshot(user, {
        code: fin.code,
        name: fin.name,
        subject: snap.subject,
        grade: snap.grade,
        paper: snap.paper,
        startedAt: snap.startedAt,
        durationMs: snap.durationMs,
        objective: obj,
        downloaded: true,
        pyqCount: snap.pyqCount,
        freshCount: snap.freshCount,
      });
      const a: ActiveMock = {
        paper: snap.paper,
        code: fin.code,
        name: fin.name,
        startedAt: snap.startedAt,
        durationMs: snap.durationMs,
        pyqCount: snap.pyqCount,
        freshCount: snap.freshCount,
      };
      setActiveMock(a);
      activeRef.current = a;
      focusRef.current = { ...EMPTY_FOCUS };
      downloadedRef.current = true;
      submittedRef.current = true; // Section A entered — upload only
      setPickSnap(null);
      setObjective(obj);
      setFullResponse(null);
      setGradeError(null);
      setResultsPhase("partial");
      setScorecardOpen(false);
      setPhase("results");
      void loadRecords();
    },
    [pickSnap, user, sessionSubject, sessionUid, loadRecords, openStored, openPendingUpload],
  );
  const downloadSolution = useCallback(async () => {
    if (!paperForExport || downloading || !seriesDownloadAccess) return;
    setDownloading(true);
    setPdfError(null);
    if (!(await guardDownload("full-mock", paperForExport.worksheetId, { subject: c10SessionSubject }))) {
      setDownloading(false);
      return;
    }
    try {
      await exportWorksheetPdf(paperForExport, "answers", codeForExport);
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1: honest, never a silent no-op
    } finally {
      setDownloading(false);
    }
  }, [paperForExport, codeForExport, downloading, guardDownload, seriesDownloadAccess]);
  // TS-ANSWER-KEY-1 (owner report 19 Dec 2026): the answer key of the paper SERVED, offered on the start screen for a student
  // who sits it offline. Gated exactly like "Download this paper": the same access, the same new-paper claim on a fresh draw,
  // and (inside downloadSolution) the same guardDownload key as the paper — a paper and its key share one download.
  const [startKeyBusy, setStartKeyBusy] = useState(false);
  const downloadKeyAtStart = useCallback(async () => {
    if (!paperForExport || downloading || !seriesDownloadAccess) return;
    if (!activeMock && !claimNewPaperView(location.pathname, user?.uid ?? null, isPremium || (seriesAccess.ownsSeries && onSeriesPaper), location.search)) {
      setPaperNotice(inProgress ? NEW_PAPER_LIMIT_SAVED_LINE : NEW_PAPER_LIMIT_LINE);
      return;
    }
    setStartKeyBusy(true);
    setDownloading(true);
    setPdfError(null);
    try {
      if (!(await guardDownload("full-mock", paperForExport.worksheetId, { subject: c10SessionSubject }))) return;
      await exportWorksheetPdf(paperForExport, "answers", codeForExport);
      // Review nit 1: the paper is SERVED, as on "Download this paper" (no pending-upload record: no question paper left the page).
      if (!pc)
        recordServed(servedOwnerId, {
          surface: "full-mock",
          scope: sessionSubject,
          ids: paperForExport.questions.map((q) => String(q.id ?? "")),
        });
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1: honest, never a silent no-op
    } finally {
      setDownloading(false);
      setStartKeyBusy(false);
    }
  }, [paperForExport, codeForExport, downloading, seriesDownloadAccess, activeMock, location.pathname, location.search, user, isPremium, seriesAccess.ownsSeries, onSeriesPaper, inProgress, guardDownload, c10SessionSubject, pc, servedOwnerId, sessionSubject]);
  // DOWNLOAD-ROBUST-1 (incident 20 Dec 2026): the student's latest sitting of an EARLIER version of the paper on this page (a re-pin
  // since) - its answer key is offered beside the current one, built from the record (the paper he sat), never the current draw.
  const satRecord = useMemo(() => (activeMock ? null : satEarlierVersion(mockRecords, draw?.paper ?? null)), [activeMock, mockRecords, draw]);
  const [satKeyBusy, setSatKeyBusy] = useState(false);
  const downloadSatKey = useCallback(async () => {
    if (!satRecord || downloading || !seriesDownloadAccess) return;
    setSatKeyBusy(true);
    setDownloading(true);
    setPdfError(null);
    try {
      if (!(await guardDownload("full-mock", String(satRecord.worksheetId ?? satRecord.id), { subject: c10SessionSubject }))) return;
      const sat = await storedPaperForSolutionKey(satRecord);
      if (!sat) {
        setPdfError(SAT_KEY_REBUILD_FAILED_LINE); // review: say WHAT failed - the paper he sat could not be rebuilt
        return;
      }
      setPdfProgress(PDF_MAKING_LINE);
      await exportWorksheetPdf(sat, "answers", satRecord.id, { onProgress: onPdfProgress });
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // honest, never a silent no-op
    } finally {
      setDownloading(false);
      setSatKeyBusy(false);
      setPdfProgress(null);
    }
  }, [satRecord, downloading, seriesDownloadAccess, guardDownload, c10SessionSubject, onPdfProgress]);
  // LIMITS-1 PR-2 — the graded sheet is the per-answer detail: the SAME server lock as the scorecard
  // (same kind + key) decides whether this page may print it. "open" when the flag is off.
  const gradedSheetOpen =
    useDetailLock(
      fullResponse && activeMock ? { kind: "full-mock", resultKey: activeMock.code, worksheetId: activeMock.paper.worksheetId } : undefined,
      Boolean(fullResponse && fullResponse.gradedCount > 0),
    ) === "open";
  const downloadGraded = useCallback(async () => {
    const a = activeRef.current;
    if (!a || !fullResponse || downloading || !gradedSheetOpen) return;
    setDownloading(true);
    setPdfError(null);
    setPdfProgress(PDF_MAKING_LINE);
    try {
      await exportGradedWorksheetPdf({
        ws: a.paper,
        response: fullResponse,
        name: a.name,
        code: a.code,
        coaching: coachingLine(fullResponse),
        kindLabel: GRADED_SHEET_KIND["full-mock"],
        gradedAt: fullGradedAtRef.current,
        onProgress: onPdfProgress,
      });
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1: honest, never a silent no-op
    } finally {
      setDownloading(false);
      setPdfProgress(null);
    }
  }, [fullResponse, downloading, gradedSheetOpen, onPdfProgress]);

  // ── Scorecard inputs (delta honest-or-silent · §8b focus line) ───────────────
  const deltaLine = useMemo(() => {
    if (!fullResponse || !activeMock) return null;
    const prev = mockRecords.find(
      (r) =>
        r.subject === paperSubject && // REVEAL-SUBJECT-1: compared with this PAPER's subject
        r.status === "graded" &&
        r.id !== activeMock.code &&
        r.marksTotal === fullResponse.gradedMarksTotal &&
        r.marksTotal > 0 &&
        // TS-THEMES-1: a full mock compares only with full mocks, a focus set only with an earlier sitting of the SAME set.
        focusSetCodeOfWorksheetId(r.worksheetId) === focusSetCodeOfWorksheetId(activeMock.paper.worksheetId) &&
        // FM-CUSTOM-1: a custom paper compares only with an earlier paper of the SAME chosen chapters; a full mock never with one.
        (customPaperOfWorksheetId(r.worksheetId)?.code ?? null) === (customPaperOfWorksheetId(activeMock.paper.worksheetId)?.code ?? null),
    );
    if (!prev) return null;
    const d = fullResponse.gradedMarksAwarded - prev.marksAwarded;
    // DELTA-NA-1 R4b - ▼ always shows; with Not-attempted marks it carries "· N marks not attempted".
    const arrow = deltaArrow(d);
    if (!arrow) return null;
    const naNote = notAttemptedDeltaNote(arrow, paperMarksLost(fullResponse.results)?.byType.unattempted ?? null);
    // GUIDE-SCORE-1 — the hero's number format (no float noise), so Ziggy's line quotes it exactly.
    return `${arrow} ${formatScoreNumber(Math.abs(d))} mark${Math.abs(d) === 1 ? "" : "s"} vs ${prev.title || prev.id}${naNote}`;
  }, [fullResponse, activeMock, mockRecords, paperSubject]);

  // TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, 19:04 IST) - the board view: the honest full-paper line, the trend and the board
  // estimate, from THIS student's fully graded 80-mark full tests of THIS subject (graded SessionRecords - never
  // mockScoreHistory, which this page does not write). The paper on screen is the newest point; null unless it is fully graded
  // out of 80. Read-only: nothing is written.
  const boardScore = useMemo(() => {
    if (!fullResponse || !activeMock) return null;
    // C12-TS-RUNNER-1: no Class 10 board estimate / trend on a Class 12 scorecard (Class 12 progress is out of scope today).
    if (pc) return null;
    // TS-THEMES-1: a focus set is not a full board paper - no full-paper line, trend or board estimate on its scorecard.
    if (focusSetCodeOfWorksheetId(activeMock.paper.worksheetId)) return null;
    // FM-CUSTOM-1 (owner ruling 9 Dec 2026): a chosen-chapters paper JOINS the trend, marked "Custom: N chapters", and never the
    // board estimate (a full-syllabus projection - the card says so). Kill switch off -> exactly as before (custom papers stay out).
    const customOnCard = !fmCustomDisabled();
    const custom = customPaperOfWorksheetId(activeMock.paper.worksheetId);
    if (custom && !customOnCard) return null;
    const current = {
      id: activeMock.code,
      score: fullResponse.gradedMarksAwarded,
      gradedAt: Number.MAX_SAFE_INTEGER, // always the newest point (fullTestScores appends it last)
      // ESTIMATE-NA-1: this paper's Not-attempted marks (known from the grade) - the estimate skips a mostly-blank paper.
      ...(paperMarksLost(fullResponse.results) ? { notAttempted: paperMarksLost(fullResponse.results)!.byType.unattempted ?? 0 } : {}),
      ...(custom ? { custom: customPaperLabel(custom.chapters.length) } : {}),
    };
    // Owner ruling 23 Nov 2026, 19:59 IST: out of the paper's FULL marks; marks not marked yet are listed, never extrapolated.
    const ps = paperMarksScore(fullResponse);
    return buildBoardScoreView({
      paper: { awarded: ps.awarded, total: ps.total, pendingCount: fullResponse.pendingCount, notMarkedMarks: ps.notMarked?.marks ?? 0 },
      scores: fullTestScores(mockRecords, paperSubject, { current, includeCustom: customOnCard }), // REVEAL-SUBJECT-1
      estimateDisabled: boardEstimateDisabled(),
      customLabel: current.custom ?? null,
    });
  }, [fullResponse, activeMock, mockRecords, paperSubject]);

  // Cheap per-render read: focusRef is frozen once the test ends, which is the
  // only time this line renders (partial + full scorecards).
  // AWAIT-1: a mock sat on paper shows no on-screen time line (none was measured).
  const focusLine = downloadedRef.current ? null : fullMockFocusLine(focusRef.current);

  // GUIDE-SCORE-1 — ONE worst-chapter route: the menu's practise action and Byte's link both use
  // it. Byte's link exists only when there IS a worst chapter (a single topic); else his
  // fallback is the Quick Practice hub.
  const worstChapterPractice = () => {
    const a = activeRef.current;
    const lens =
      a && fullResponse ? deriveFullMockChapterLens(fullResponse, a.paper.questions) : null;
    // LIVE-FIX-1 #4 - the SAME chapter the scorecard names as "your biggest loss": marks lost to mistakes, never not attempted.
    const worst = biggestMistakeLossRow(lens);
    const single = !!worst;
    const built = buildDesktopWorksheetPath({
      ...(single ? { scope: "topic" as const, topic: worst!.key } : { scope: "full-subject" as const }),
      subject: paperSubjectLabel, // REVEAL-SUBJECT-1: a Maths paper's chapter is practised in Maths
      source: "full-mock",
      returnTo: seriesPaperUrl ?? `/full-mock/${grade}/${subject}`,
    });
    // TS-NAV-1: the worksheet page's Back row also reads `from=test-series` (returnTo is the paper itself, set above).
    const to = seriesPaperUrl ? withSeriesReturn(built, seriesPaperUrl) : built;
    return { to, target: single ? { to, chapter: worst!.label } : null };
  };
  const practiseWorstChapter = useCallback(() => {
    navigate(worstChapterPractice().to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, subject, paperSubjectLabel, grade, fullResponse, seriesPaperUrl]);

  // TS-THEMES-1 (review nit): the written section(s) the upload / upgrade cards name - a focus set's own (e.g. "Section D"), else B–E.
  const writtenSectionsLabel =
    activeMock && focusSetCodeOfWorksheetId(activeMock.paper.worksheetId)
      ? focusSectionsLabel(fullMockSubjectiveQuestions(activeMock.paper).map((q) => String(q.section)))
      : "Sections B–E";
  const currentQuestion = activeMock?.paper.questions.find((q) => q.qNumber === currentQNumber) ?? null;
  const currentIsObjective = currentQuestion ? String(currentQuestion.section).toUpperCase() === "A" : false;
  const unansweredObjective = activeMock
    ? fullMockObjectiveQuestions(activeMock.paper).filter(
        (q) => !(answers[q.qNumber] && answers[q.qNumber] !== ""),
      ).length
    : 0;

  // TS-FIX-2: a graded sitting never keeps the "awaiting your answer sheet" banner alive.
  const pendingRecords = pendingMockRecords(listedMockRecords, fullResponse && activeMock ? activeMock.code : null);
  const awaitingCount = pendingRecords.length;

  // ══════════════════════════════════════════════════════════════════════════════
  //  RENDER
  // ══════════════════════════════════════════════════════════════════════════════

  return (
    <div className="lt-ct lt-fm">
      <style>{CT_CSS}</style>
      <style>{FM_CSS}</style>
      <UsageWarning scope="full-mock" snapshot={fairUse.snapshot} />
      {downloadWall}
      {dlPaywall && dlPaywallOn && <DownloadPaywall paperCode={dlPaywallCode} signedIn={isSignedIn} onClose={() => setDlPaywall(false)} />}
      {tutorWall && <TutorBoardPassWall onClose={() => setTutorWall(false)} />}
      {paperNotice && (
        <div className="lt-paper-dl lt-paper-dl--signedout" role="status" data-testid="paper-notice">
          {paperLimitLineFor(paperNotice, isSignedIn)}
          {paperNotice === NEW_PAPER_LIMIT_LINE && !isSignedIn && (
            <div>
              <GuestPaperSignInLink pathname={location.pathname} search={location.search} />
            </div>
          )}
        </div>
      )}

      {/* Read-only re-open scorecard (history card / cross-device pending). */}
      {reopen && (
        <ResultsScorecard
          limitKey={{ kind: "full-mock", resultKey: reopen.record.id, worksheetId: reopen.record.worksheetId }} // LIMITS-1 PR-2 — stored re-open
          pdfProgress={pdfProgress} // PDF-FEEDBACK-1
          pdfError={pdfError}
          variant={forC12Scorecard(pc, withMissingPage(withRevealAnswer(withMarkOnPhoto(withPaperTutorAsks(storedFullMockScorecardVariant(reopen.record, {
            gradedDateLabel: new Date(reopen.record.gradedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
            response: reopen.response,
            awaitingDetail: reopen.awaitingDetail,
            // TS-BOARDSCORE-1 - the board view as of THIS record (papers graded at or before it), so it reads as the live card did.
            boardScore: pc || focusSetCodeOfWorksheetId(reopen.record.worksheetId) || (fmCustomDisabled() && customPaperOfWorksheetId(reopen.record.worksheetId))
              ? null // TS-THEMES-1: a re-opened focus set has no board view either (FM-CUSTOM-1: nor a custom paper with the switch off).
              : buildBoardScoreView({
                  paper: reopenBoardPaper(reopen.record, reopen.response),
                  // FM-CUSTOM-1: custom papers are in the trend (marked), never in the estimate - as on the live card.
                  scores: fullTestScores(mockRecords, reopen.record.subject, { asOf: { id: reopen.record.id, gradedAt: reopen.record.gradedAt }, includeCustom: !fmCustomDisabled() }),
                  estimateDisabled: boardEstimateDisabled(),
                  customLabel: (() => {
                    const c = customPaperOfWorksheetId(reopen.record.worksheetId);
                    return c ? customPaperLabel(c.chapters.length) : null;
                  })(),
                }),
            ...(reopenDownloadAccess && reopenSheetOpen && hasStoredPaperSheet(reopen.response)
              ? { onDownloadGraded: () => void downloadReopenSheet(), downloading: reopenDownloading }
              : {}),
            // C12-STORED-SHEET-1 - the answer key, gated exactly as the live card's (an owner downloads; else the view-only paywall).
            ...(reopenDownloadAccess
              ? { onDownloadSolution: () => void downloadReopenSolution() }
              : dlPaywallOn
                ? { onDownloadSolution: openDlPaywall }
                : {}),
            onDone: () => setReopen(null),
            // MISSING-PAGE-1: the old "Upload all pages again" step is retired — the box uploads just the missing page.
            // PAPER-REBUILD-1 (D103a): the no-paper state's way forward, through the setup's own start.
            onStartNew: reopen.noPaper
              ? () => {
                  setReopen(null);
                  startTest();
                }
              : undefined,
          }), reopen.response, fmTutorAskFor(reopen.record, reopen.response)), reopen.response, markContext("reopen") ? openMark("reopen") : null, markBusy), reopen.response, {
            onReveal: revealContext("reopen") ? revealQuestion("reopen") : null,
            busy: revealBusy,
            error: revealError,
          }), reopen.response, { onUpload: markContext("reopen") ? openMissing("reopen") : null, busy: missingBusy }))}
          onClose={() => setReopen(null)}
        />
      )}

      {/* MISSING-PAGE-1 — upload just the missing / clearer page; only the listed questions are graded and merged into this paper. */}
      {missing && markContext(missing) && paperMissingSummary(markContext(missing)!.response) && (
        <Suspense fallback={null}>
          <MissingPageDialog
            lines={(() => {
              const sum = paperMissingSummary(markContext(missing)!.response)!;
              return [sum.notFound.length ? notFoundBoxLine(sum.notFound) : "", sum.unreadable.length ? unreadableBoxLine(sum.unreadable) : "", sum.interrupted.length ? interruptedBoxLine(sum.interrupted) : ""].filter(Boolean);
            })()}
            busy={missingBusy}
            error={missingError}
            notice={fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} offers={paperOffers} seriesOffer={fairUseSeriesOffer} tsOwner={seriesAccess.ownsSeries} /> : null}
            usesCheckLine={!boardPassHolder && seriesPaperKeyOfWorksheetId(markContext(missing)!.paper.worksheetId) !== null ? (remarkIsOnlyInterrupted(paperMissingSummary(markContext(missing)!.response)) ? INTERRUPTED_FREE_LINE : checksPolicyLive() ? UNREAD_FREE_LINE : ADD_PAGES_USES_CHECK_LINE) : null}
            // GRADE-INTERRUPT-1: every listed row takes SEVERAL pages (a missed answer often spans pages) (this surface's own tray cap), sent as one request.
            multiPageMax={paperUploadPages()}
            {...(pc ? { trayOptions: { quality: C12_PHOTO_QUALITY } } : {})}
            hasInterrupted={paperMissingSummary(markContext(missing)!.response)!.interrupted.length > 0}
            onSubmit={(image) => void submitMissing(image)}
            onClose={() => {
              if (!missingBusy) {
                setMissing(null);
                setMissingError(null);
              }
            }}
          />
        </Suspense>
      )}

      {/* MARK-ON-PHOTO-2 — point to one answer on the photo; only that question is graded and slotted back into this paper. */}
      {mark && markContext(mark.where)?.response.results[mark.index] && (
        <Suspense fallback={null}>
          <MarkOnPhotoDialog
            onTop
            label={`Q${markContext(mark.where)!.response.results[mark.index].qNumber}`}
            pages={mark.where === "fresh" ? uploadedPhotoPages(lastUploadRef.current) : []}
            busy={markBusy}
            error={markError}
            notice={
              fairUse.limit ? (
                <FairUseLimitPanel limit={fairUse.limit} offers={paperOffers} seriesOffer={fairUseSeriesOffer} tsOwner={seriesAccess.ownsSeries} />
              ) : !boardPassHolder && seriesPaperKeyOfWorksheetId(markContext(mark.where)!.paper.worksheetId) !== null ? (
                <p className="lt-mop-sub" data-testid="mark-uses-check">{ADD_PAGES_USES_CHECK_LINE}</p>
              ) : null
            }
            onSubmit={(image) => void submitMark(image)}
            onClose={() => {
              if (!markBusy) {
                setMark(null);
                setMarkError(null);
              }
            }}
          />
        </Suspense>
      )}

      {/* History overlay panel (worksheet pattern — spec §4). */}
      {panelOpen && (
        <FullMockHistoryPanel
          records={listedMockRecords}
          loading={recordsLoading}
          defaultSubject={sessionSubject}
          singleSubject={Boolean(pc)}
          pendingOnly={panelPendingOnly}
          latestWeakLine={latestWeakLine}
          latestNotAttemptedLine={latestNotAttemptedLine}
          latestWeakFor={latestWeakFor}
          inProgress={
            inProgress
              ? {
                  code: inProgress.code,
                  name: inProgress.name,
                  remainingLabel: formatRemaining(remainingMs(inProgress)),
                }
              : null
          }
          onResume={resumeMock}
          onOpen={openStored}
          onUpload={openPendingUpload}
          onClose={() => {
            setPanelOpen(false);
            setPanelPendingOnly(false);
          }}
        />
      )}

      {/* ─────────────── SETUP ─────────────── */}
      {reviewOpening !== "idle" && (
        <div className="lt-paper-dl" role="status" data-testid="review-opening">
          {reviewOpening === "opening" ? "Opening your result…" : "We couldn’t open that result just now — it is saved in My results."}
        </div>
      )}
      {phase === "setup" && reviewOpening !== "opening" && (
        <>
          <div className="lt-ct__pagebar">
            <button type="button" className="lt-ct__back" onClick={() => navigate(backTo)}>
              ← {backWord}
            </button>
            <span className="lt-ct__pagetitle">Full Mock</span>
            {!pc && seriesNavOn && seriesBack.to !== TEST_SERIES_NAV_PATH && <SeriesCrumb />}
            {/* GUIDE-PAGES-1 — Byte's "?" helper (first visit opens once; a fixed card, no shift). Class 10's guide only. */}
            {!pc && <PageGuide id="fm_entry" step="page" uid={user && !user.isLocalSession ? user.uid : null} placement="end" bare />}
          </div>

          <div className="lt-ct__setup">
            <div className="lt-ct__setup-main">
              <div className="lt-fm__headrow">
                <div>
                  <div className="lt-ct__eyebrow" data-testid={seriesActive ? "fm-series-label" : undefined}>
                    {pc
                      ? `Test Series · Class 12 ${pc.productLabel}`
                      : focusActive && focusSet
                      ? `${focusSetLabel(focusSet)} · ${subject}`
                      : seriesActive && seriesN
                        ? tsNav2Off
                          ? `${fullMockSeriesLabel(seriesN)} · ${subject}`
                          : `Test Series · ${subject}`
                        : `Full mock · ${subject}`}
                  </div>
                  <h1 className="lt-ct__fr" data-testid="fm-title">{paperName ?? `${subject} · Mock`}</h1>
                </div>
                <button type="button" className="lt-fm__hctl lt-sesbtn" data-testid="fm-history-button" onClick={() => setPanelOpen(true)}>
                  <span>My results</span>
                  <span className="lt-fm__hctl-cnt lt-sesbtn__cnt">· {mockRecords.length}</span>
                  {/* TS-NAV-2: "My results · 2 · 1 awaiting" - not "· 21 awaiting". */}
                  {awaitingCount > 0 && !tsNav2Off && (
                    <span className="lt-fm__hctl-cnt lt-sesbtn__cnt" data-testid="fm-hctl-sep">
                      {" "}·{" "}
                    </span>
                  )}
                  {awaitingCount > 0 && (
                    <span className="lt-fm__hctl-await lt-sesbtn__await">{awaitingCount} awaiting</span>
                  )}
                  <span className="lt-fm__hctl-caret lt-sesbtn__caret" aria-hidden="true">⌄</span>
                </button>
              </div>

              {inProgress && (
                <div className="lt-fm__resume">
                  <span>
                    ⏸ <b>{inProgress.name}</b> is in progress · {formatRemaining(remainingMs(inProgress, nowTick))} left.
                    Your answers and timer are saved.
                  </span>
                  <button type="button" className="lt-fm__resume-act" onClick={resumeMock}>
                    Resume →
                  </button>
                </div>
              )}

              {!bannerDismissed && (
                <FullMockPendingBanner
                  pending={pendingRecords}
                  onUpload={openPendingUpload}
                  onSeeAll={() => {
                    setPanelPendingOnly(true);
                    setPanelOpen(true);
                  }}
                  onDismiss={() => setBannerDismissed(true)}
                />
              )}

              <div className="lt-ct__card">
                {/* FM-CUSTOM-1 (owner, 9 Dec 2026): two clear options side by side - today's full-syllabus board paper, unchanged, or a
                    board-pattern paper from chosen chapters. Not on a Test Series paper; absent with VITE_FM_CUSTOM_DISABLED. */}
                {customOn && (
                  <div className="lt-fm__modes" role="group" aria-label="Kind of paper" data-testid="fm-modes">
                    <button
                      type="button"
                      className="lt-fm__mode"
                      aria-pressed={!customMode}
                      data-testid="fm-mode-full"
                      onClick={() => customMode && setCustomUrl({ mode: "full" })}
                    >
                      <b>Full syllabus (board pattern)</b>
                      <span>Every chapter, CBSE&rsquo;s unit marks</span>
                    </button>
                    <button
                      type="button"
                      className="lt-fm__mode"
                      aria-pressed={customMode}
                      data-testid="fm-mode-custom"
                      onClick={() => !customMode && setCustomUrl({ mode: "custom" })}
                    >
                      <b>Choose chapters</b>
                      <span>3 or more chapters · still 80 marks, A–E</span>
                    </button>
                  </div>
                )}
                {customMode && !customChapters ? (
                  <Suspense fallback={<div className="lt-ct__empty">Loading the chapters…</div>}>
                    {bank.ready ? (
                      <FullMockChapterPicker
                        key={subject}
                        subject={subject}
                        initial={chaptersOfCode(subject, sp.get("from-ch")) ?? undefined}
                        onSubject={(s) => setCustomUrl({ mode: "custom", subject: s })}
                        onConfirm={(chapters) => setCustomUrl({ mode: "custom", chapters })}
                        onFullSyllabus={() => setCustomUrl({ mode: "full" })}
                        availability={customAvailabilityLazy}
                      />
                    ) : bank.error ? (
                      <div className="lt-ct__empty">
                        We couldn’t load the {subject} questions. Check your connection and reload the page.
                      </div>
                    ) : (
                      <div className="lt-ct__empty">Loading the chapters…</div>
                    )}
                  </Suspense>
                ) : (
                <>
                {focusActive ? (
                  // TS-THEMES-1 — a focus set is one question type, written answers only: say so (no full-paper claims).
                  <div className="lt-ct__sub" data-testid="fm-focus-sub">
                    A short Test Series focus set: one question type, from different chapters, timed at board pace. Write your
                    answers on paper and upload them for step-by-step marking.
                  </div>
                ) : customMode ? (
                  <div className="lt-ct__sub" data-testid="fm-custom-sub">
                    A complete board paper from the chapters you chose — Sections A–E, 80 marks, real timing. Objective is scored
                    the moment you submit; write the rest on paper and upload for the full result.
                  </div>
                ) : (
                <div className="lt-ct__sub">
                  A complete board paper — every chapter, CBSE&rsquo;s unit marks, real timing. Objective is
                  scored the moment you submit; write the rest on paper and upload for the full result.
                </div>
                )}

                {!draw && bank.error ? (
                  <div className="lt-ct__empty">
                    We couldn’t load the {subject} questions. Check your connection and reload the page.
                  </div>
                ) : !draw && codeCheckFailed ? (
                  <div className="lt-ct__empty" role="alert">
                    {RECORD_CODE_CHECK_FAILED_LINE}{" "}
                    <button type="button" className="lt-ct__btn" onClick={() => setMintNonce((n) => n + 1)}>
                      Try again
                    </button>
                  </div>
                ) : !draw && customMode && customDraw?.failed ? (
                  <div className="lt-ct__empty" role="alert" data-testid="fm-custom-failed">
                    We couldn’t build your paper just now. Check your connection and reload the page.
                  </div>
                ) : !draw ? (
                  <div className="lt-ct__empty">Building your mock…</div>
                ) : !draw.enoughQuestions ? (
                  <div className="lt-ct__empty">
                    We don’t have enough {subject} questions in the bank to build a fair board mock
                    yet. This subject is still being expanded — check back soon.
                  </div>
                ) : (
                  <>
                    <div className="lt-ct__metarow">
                      <span className="lt-ct__chip">
                        <b>{draw.paper.questions.length}</b> questions
                      </span>
                      <span className="lt-ct__chip">
                        <b>{draw.totalMarks}</b> marks
                      </span>
                      {focusActive ? (
                        <span className="lt-ct__chip" data-testid="fm-focus-minutes">
                          <b>{Math.round((seriesState?.durationMs ?? FM_DURATION_MS) / 60000)}</b> minutes
                        </span>
                      ) : (
                        <span className="lt-ct__chip">
                          <b>3</b> hours
                        </span>
                      )}
                      <span className="lt-ct__chip">
                        {focusActive ? "Written answers" : <>Sections <b>A–E</b></>}
                      </span>
                      <span className="lt-ct__chip">⏱ always timed</span>
                      {/* TS-DIFF-2: a pinned series full-length paper's relative difficulty (fresh draws / focus sets / unpinned -> nothing). */}
                      <SeriesDifficultyChip paperKey={seriesFullDiffKey} />
                    </div>

                    <div className="lt-ct__blueprint">
                      {draw.blueprint.filter((row) => !focusActive || row.actualCount > 0).map((row) => (
                        <div
                          key={row.section}
                          className={`lt-ct__bp-row${row.actualCount === 0 ? " lt-ct__bp-row--empty" : ""}`}
                        >
                          <span>
                            <span className="lt-ct__sec-tag">{row.section}</span>
                            {sectionDisplayNameOf(row.section, sectionFormats(draw.paper.questions, row.section)) ?? row.label}
                          </span>
                          <span className="lt-ct__bp-meta">
                            {row.actualCount > 0
                              ? `${blueprintRowArithmetic(row)} · ${
                                  row.autoGraded ? "instant" : "upload"
                                }`
                              : "none available yet"}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* FM-CUSTOM-1: a custom paper's legend is ITS chapters, with the marks this paper really puts on each (no CBSE
                        unit claim - it covers only some units) - and a short section, if any, said plainly (Start stays off). */}
                    {draw.custom && (
                      <div data-testid="fm-custom-legend">
                        <div className="lt-ct__histrail-h">
                          Your chapters <span className="lt-fm__lbl-soft">— {customPaperLabel(draw.custom.chapters.length)}</span>
                        </div>
                        <div className="lt-fm__wlegend">
                          {draw.custom.chapters.map((c, i) => (
                            <div className="lt-fm__wlegend-item" key={c.slug}>
                              <span className={`lt-fm__wlegend-sw lt-fm__c${i % WBAR_CLASSES}`} />
                              {c.label} {c.marks} marks
                            </div>
                          ))}
                        </div>
                        {draw.custom.shortSections.length > 0 && (
                          <div className="lt-fmc__short" role="alert" data-testid="fm-custom-short">
                            {draw.custom.shortSections.map((r) => (
                              <div key={r.section}>
                                Section {r.section}: these chapters have {r.available} of the {r.target} questions a board paper needs.
                              </div>
                            ))}
                            <div>Add another chapter to make a full 80-mark paper.</div>
                          </div>
                        )}
                        <button
                          type="button"
                          className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm lt-fm__change"
                          data-testid="fm-custom-change"
                          onClick={() => {
                            const params = new URLSearchParams(location.search);
                            params.delete(FM_CHAPTERS_PARAM);
                            params.set("from-ch", customChaptersCode ?? "");
                            navigate(`${location.pathname}?${params.toString()}`, { replace: true });
                          }}
                        >
                          Change chapters
                        </button>
                      </div>
                    )}

                    {/* TS-THEMES-1: a one-type focus set has no unit-marks or CBQ-share target - those lines are for the full paper. */}
                    {!focusActive && !draw.custom && (
                    <>
                    {/* SYLLABUS-FIX-CODE F3: marks per CBSE UNIT, the only split CBSE publishes
                        (src/config/syllabus2026-27.ts). No per-chapter claim. A unit the bank
                        could not fill shows its real marks against CBSE's, never a padded total. */}
                    <div className="lt-ct__histrail-h">
                      Marks per unit{" "}
                      <span className="lt-fm__lbl-soft">— by CBSE&rsquo;s unit marks</span>
                    </div>
                    <div className="lt-fm__wbar" aria-hidden="true">
                      {draw.unitMarks.map((u, i) => (
                        <i
                          key={u.unit}
                          className={`lt-fm__wseg lt-fm__g${unitBarGrow(u.target, draw.unitMarks)} lt-fm__c${i % WBAR_CLASSES}`}
                        />
                      ))}
                    </div>
                    <div className="lt-fm__wlegend">
                      {draw.unitMarks.map((u, i) => (
                        <div className="lt-fm__wlegend-item" key={u.unit}>
                          <span className={`lt-fm__wlegend-sw lt-fm__c${i % WBAR_CLASSES}`} />
                          {u.name}{" "}
                          {u.actual === u.target ? `${u.target} marks` : `${u.actual} of ${u.target} marks`}
                        </div>
                      ))}
                    </div>
                    </>
                    )}

                    <div className="lt-fm__mix">
                      This draw: <b>{draw.pyqCount}</b> past-year board question
                      {draw.pyqCount === 1 ? "" : "s"} · <b>{draw.freshCount}</b> fresh from the
                      LazyTopper bank.
                    </div>

                    {/* CBQ-1 PR-2: the paper's REAL CBQ share (target ≥ 40 of 80; CBSE pattern 50% competency); an honest note when short. */}
                    {!focusActive && (
                    <CbqShareNote
                      cbqMarks={draw.cbqMarks}
                      totalMarks={draw.totalMarks}
                      cbqShortfall={draw.cbqShortfall}
                      plainMcqMarks={draw.plainMcqMarks}
                      constructedMarks={draw.constructedMarks}
                      scope="subject"
                      scopeName={subject}
                    />
                    )}

                    {fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} onDismiss={fairUse.clearLimit} offers={paperOffers} seriesOffer={fairUseSeriesOffer} tsOwner={seriesAccess.ownsSeries} /> : null}

                    {/* GUIDE-PAGES-1 — reserved for COMPANION-1's optional pre-test "breathe" moment (renders nothing today). */}
                    <PreTestSlot surface="full_mock" />
                    <div className="lt-ct__startrow">
                      <button
                        type="button"
                        className="lt-ct__btn lt-ct__btn--primary"
                        onClick={startTest}
                        disabled={!!draw.custom && draw.custom.shortSections.length > 0}
                      >
                        Start the mock →
                      </button>
                      {seriesDownloadAccess ? (
                        <button
                          type="button"
                          className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm"
                          onClick={downloadPaper}
                          disabled={downloading}
                        >
                          {downloading && !startKeyBusy ? "Preparing…" : focusActive ? "⤓ Download this paper (PDF)" : "⤓ Download this paper (PDF) — recommended for a 3-hour sitting"}
                        </button>
                      ) : seriesAccess.checking ? (
                        <AccessChecking />
                      ) : (
                        <DownloadWithPlanLink onPaywall={dlPaywallOn ? openDlPaywall : undefined} />
                      )}
                      {seriesDownloadAccess ? (
                        <button
                          type="button"
                          className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm"
                          onClick={() => void downloadKeyAtStart()}
                          disabled={downloading}
                          data-testid="start-answer-key"
                        >
                          {startKeyBusy ? "Preparing…" : satRecord ? CURRENT_KEY_LABEL : "⤓ Answer key (PDF)"}
                        </button>
                      ) : dlPaywallOn ? (
                        <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={openDlPaywall} data-testid="start-answer-key-paywall">
                          ⤓ Answer key (PDF)
                        </button>
                      ) : null}
{seriesDownloadAccess && satRecord ? (
                        <button
                          type="button"
                          className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm"
                          onClick={() => void downloadSatKey()}
                          disabled={downloading}
                          data-testid="start-sat-answer-key"
                        >
                          {satKeyBusy ? pdfProgress || PDF_MAKING_LINE : satKeyLabel(satRecord.id)}
                        </button>
                      ) : null}
                      {seriesDownloadAccess && !hideDownloadChip && <LimitChip />}
                    </div>
                    {pdfError && (
                      <div className="lt-ct__honest" role="alert" data-testid="pdf-error">
                        <span>·</span>
                        <span>{pdfError}</span>
                      </div>
                    )}
                    {/* TS-THEMES-1: on a focus set the free-test note shows only when its written answers WILL be marked (no "MCQs marked free"
                        line on a paper with no MCQs); otherwise starting it shows the upgrade card below. */}
                    {isSignedIn && !seriesPaperAccess && !seriesAccess.checking && freeTestPaperKey !== null && countTestsTaken(records) < FREE_TESTS_ALLOWED && (!focusActive || freeWritten) && <FreeTestNote written={freeWritten} />}
                    {signedOutSitting && (
                      <p className="lt-wcg__line" data-testid="ts-signed-out-note">
                        {SIGNED_OUT_TAKING_NOTE}
                      </p>
                    )}
                    {signedOutKept && (
                      <p className="lt-wcg__line" role="status" data-testid="ts-signed-out-restored">
                        {isSignedIn ? SIGNED_OUT_ATTEMPT_RESTORED_LINE : SIGNED_OUT_ATTEMPT_KEPT_LINE}
                      </p>
                    )}
                    {startWall && !seriesPaperAccess && focusActive && !freeWritten && !seriesAccess.checking && !seriesAccess.failed && (
                      <p className="lt-wcg__line" data-testid="fm-focus-free-unavailable">
                        A focus set has only written answers, and written marking for a free test is not available on it right now.
                      </p>
                    )}
                    {startWall && !seriesPaperAccess && (seriesAccess.failed ? <AccessFailed onRetry={seriesAccess.retry} /> : seriesAccess.checking ? <AccessChecking /> : <SeriesStartWall />)}

                    {downloadedNote && (
                      <PaperDownloadedNote
                        signedIn={isSignedIn}
                        code={downloadedNote.code}
                        label={downloadedNote.name}
                        path={location.pathname}
                        surface="full_mock"
                      />
                    )}
                    {/* PASS-OWNER-PACKS-1: a Board Pass owner who just downloaded this paper - ONE quiet line, this subject's Mock Pack. */}
                    {!pc && downloadedNote && isSignedIn && (
                      <PassOwnerOfferLazy placement="pass_download" hint={{ subject: c10SessionSubject }} />
                    )}

                    {/* CBSE-PAGE-1 — a real <Link>, deliberately OUTSIDE
                        .lt-ct__startrow (that rule gives buttons inside it flex:1,
                        so an extra child would have resized the existing two). */}
                    {!pc && (
                    <Link
                      to={`/cbse/class-10?returnTo=${encodeURIComponent(seriesPaperUrl ?? `/full-mock/${grade}/${subject}`)}${seriesPaperUrl ? "&from=test-series" : ""}`
                        + `&backLabel=${encodeURIComponent(`Back to the ${subject} full mock`)}`
                        + `&subject=${subject.toLowerCase()}#papers`}
                      className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm"
                    >
                      See CBSE’s official marking scheme →
                    </Link>
                    )}

                    <div className="lt-ct__honest">
                      <span>·</span>
                      <span>
                        {focusActive ? `This is a ${Math.round((seriesState?.durationMs ?? FM_DURATION_MS) / 60000)}-minute paper.` : "This is a 3-hour paper."} Your answers and timer are saved — if you’re
                        interrupted you can resume exactly where you left off. Your on-screen time is
                        recorded, like the real exam hall; leaving doesn’t pause the clock.{" "}
                        {seriesActive ? (
                          // TEST-SERIES-1 — a fixed paper: not a fresh draw, so no freshness claim.
                          <span data-testid="fm-series-line">
                            {focusActive && focusSet ? (
                              <>
                                <b>A Test Series focus set</b> — every student gets the same {subject} {focusSet.themeTitle.toLowerCase()} set {focusSet.n} ({focusSet.code}).
                              </>
                            ) : (
                              <>
                                <b>A Test Series paper</b> — every student gets the same {pc ? pc.title : `${subject} Full-Length Test ${seriesN}`}.
                              </>
                            )}
                            {seriesState && seriesState.missingIds.length > 0 ? (
                              // TS-PIN-1 - a pinned question that no longer exists anywhere is left out, never swapped for another.
                              <span data-testid="fm-series-missing">
                                {" "}
                                {seriesState.missingIds.length === 1 ? "One question" : `${seriesState.missingIds.length} questions`} on this paper {seriesState.missingIds.length === 1 ? "is" : "are"} no longer available and {seriesState.missingIds.length === 1 ? "has" : "have"} been left out (not replaced).
                              </span>
                            ) : null}
                          </span>
                        ) : draw && draw.repeatCount > 0 ? (
                          // FRESH-SET-TESTS — the honest line when a section's unseen pool ran out.
                          <b data-testid="fm-fresh-line" data-tone="repeats">
                            {freshnessLine({
                              repeats: draw.repeatCount,
                              total: draw.paper.questions.length,
                              hasHistory: draw.hasServedHistory,
                              servedShare: draw.servedShare,
                              repeatSections: draw.repeatSections,
                              scopeNoun: "subject",
                              setNoun: "mock",
                            })?.text}
                          </b>
                        ) : draw?.hasServedHistory ? (
                          <span data-testid="fm-fresh-line" data-tone="fresh">
                            <b>Each mock is a fresh draw</b> — different from your last.
                          </span>
                        ) : (
                          // A first-ever mock: no "last" to compare against, so no such claim.
                          <span data-testid="fm-fresh-line" data-tone="first">
                            <b>Each mock is a fresh draw</b> from the {subject} question bank.
                          </span>
                        )}
                      </span>
                    </div>
                  </>
                )}
                </>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ─────────────── PICK (AWAIT-1: a downloaded paper's Section A) ─────────────── */}
      {phase === "pick" && pickSnap && (
        <>
          <div className="lt-ct__pagebar">
            <button type="button" className="lt-ct__back" onClick={() => navigate(backTo)}>
              ← {backWord}
            </button>
            <span className="lt-ct__pagetitle">Mock · Upload</span>
            {!pc && seriesNavOn && seriesBack.to !== TEST_SERIES_NAV_PATH && <SeriesCrumb />}
          </div>
          <SectionAPicker
            eyebrow={`Full mock · ${subject}`}
            name={pickSnap.name}
            code={pickSnap.code}
            questions={fullMockObjectiveQuestions(pickSnap.paper)}
            onContinue={continueFromPicks}
            onCancel={() => {
              setPickSnap(null);
              setPhase("setup");
            }}
          />
        </>
      )}

      {/* ─────────────── TAKING (full screen, always timed) ─────────────── */}
      {/* TS-FREE-SIGNEDOUT: a signed-out submit - sign in to get the kept answers marked (nothing is marked here). */}
      {phase === "taking" && signInAsk && (
        <div className="lt-ct__fs">
          <SignInToMarkCard onSignIn={goSignInToMark} onBack={signInAsk.timeUp ? null : backToPaperSignedOut} />
        </div>
      )}
      {/* review nit 1: a kept attempt back after sign-in with its time run out - answers locked; the student taps submit. */}
      {phase === "taking" && !signInAsk && timeUpLocked && activeMock && (
        <div className="lt-ct__fs">
          {/* the lock is cleared by the submit itself (doSubmit, as it leaves "taking" for the results); every Start / resume resets it too */}
          <TimeUpSubmitCard onSubmit={finishToPartial} />
        </div>
      )}
      {phase === "taking" && !signInAsk && !timeUpLocked && activeMock && currentQuestion && (
        <div className="lt-ct__fs">
          <div className="lt-ct__fsbar">
            <div className="lt-ct__fsbar-l">
              {activeMock.name}
              <small>
                Section {currentQuestion.section} · Q{currentQNumber} of {activeMock.paper.questions.length}
              </small>
            </div>
            <div className="lt-ct__timer">
              <span className="lt-ct__save">✓ saved</span>
              <button type="button" className="lt-fm__pausebtn" onClick={focusCtl.pause}>
                ⏸ Pause
              </button>
              <span
                className={`lt-ct__clock${remaining < 10 * 60 * 1000 ? " lt-ct__clock--low" : ""}`}
              >
                ⏱ {formatRemaining(remaining)}
              </span>
              <button type="button" className="lt-ct__exit" onClick={() => setShowConfirm(true)}>
                Submit &amp; exit →
              </button>
              <button
                type="button"
                className="lt-ct__flag"
                onClick={() => setShowExitConfirm(true)}
                aria-label="Leave the mock"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="lt-ct__track">
            {activeMock.paper.questions.map((q) => (
              <span key={q.qNumber} className={`lt-ct__seg${q.qNumber <= currentQNumber ? " lt-ct__seg--on" : ""}`} />
            ))}
          </div>

          {focusCtl.awayNotice && (
            <div className="lt-fm__away" role="status">
              <span>{focusCtl.awayNotice}</span>
              <button type="button" onClick={focusCtl.dismissAwayNotice} aria-label="Dismiss">
                ✕
              </button>
            </div>
          )}

          <div className="lt-ct__fsbody">
            <div className="lt-ct__fsq">
              <div className="lt-ct__sechead">
                {sectionHeadOf(activeMock?.paper.questions, currentQuestion.section, pc?.product === "chemistry" || pc?.product === "physics" || pc?.product === "biology") ?? `Section ${currentQuestion.section}`}
              </div>
              <div className="lt-ct__qhead">
                <div className="lt-ct__qnum lt-ct__fr">Q{currentQNumber}.</div>
                <button
                  type="button"
                  className={`lt-ct__flag${flags.has(currentQNumber) ? " lt-ct__flag--on" : ""}`}
                  onClick={() => toggleFlag(currentQNumber)}
                >
                  ⚑ {flags.has(currentQNumber) ? "Flagged" : "Flag for review"}
                </button>
              </div>
              <span className={`lt-ct__qtag${currentIsObjective ? "" : " lt-ct__qtag--sa"}`}>
                {currentIsObjective
                  ? `Objective · ${currentQuestion.marks} mark · auto-graded`
                  : `${currentQuestion.marks}-mark · write on paper ✍️`}
              </span>
              {pc && <C12TrendChips questionId={String(currentQuestion.id)} own={{ year: (currentQuestion as { pyqYear?: string | number }).pyqYear, set: (currentQuestion as { pyqSet?: string | number }).pyqSet }} />}
              <div className="lt-ct__qtext">
                <MathText text={currentQuestion.questionText} />
              </div>

              {/* FIGURE-HONESTY-1 PR-2 — see ChapterTestPage. Bound figure renders here;
                  unbound renders nothing, so this surface is unchanged from today. */}
              <QuestionVisualAid
                subject={currentQuestion.subject}
                topicKey={currentQuestion.topicKey}
                questionText={currentQuestion.questionText}
                marks={currentQuestion.marks}
                questionId={String(currentQuestion.id)}
              />

              {currentIsObjective && currentQuestion.options ? (
                <div>
                  {currentQuestion.options.map((opt, oi) => {
                    const sel = answers[currentQNumber] === opt;
                    return (
                      <button
                        key={oi}
                        type="button"
                        className={`lt-ct__opt${sel ? " lt-ct__opt--sel" : ""}`}
                        onClick={() => pickOption(currentQNumber, opt)}
                      >
                        <span className="lt-ct__opt-k">{String.fromCharCode(65 + oi)}</span>
                        <MathText text={opt} />
                      </button>
                    );
                  })}
                  <div className="lt-ct__honest">
                    <span>·</span>
                    <span>MCQs are scored instantly — no working needed, exactly like the board.</span>
                  </div>
                </div>
              ) : (
                <div className="lt-ct__subjbox">
                  <b>Write this one on paper ✍️</b>
                  Label it “Q{currentQNumber}”. Upload all written answers at the end — shows as “to
                  upload” in the navigator.
                </div>
              )}

              <div className="lt-ct__fsactions">
                <button
                  type="button"
                  className="lt-ct__btn lt-ct__btn--ghost"
                  onClick={() => setCurrentQNumber((n) => Math.max(1, n - 1))}
                  disabled={currentQNumber <= 1}
                >
                  ← Previous
                </button>
                {currentQNumber < activeMock.paper.questions.length ? (
                  <button
                    type="button"
                    className="lt-ct__btn lt-ct__btn--primary"
                    onClick={() =>
                      setCurrentQNumber((n) => Math.min(activeMock.paper.questions.length, n + 1))
                    }
                  >
                    Next →
                  </button>
                ) : (
                  <button type="button" className="lt-ct__btn lt-ct__btn--primary" onClick={() => setShowConfirm(true)}>
                    Submit &amp; exit →
                  </button>
                )}
              </div>
            </div>

            <ChapterTestNavigator
              questions={activeMock.paper.questions}
              currentQNumber={currentQNumber}
              answers={answers}
              flags={flags}
              onJump={setCurrentQNumber}
            />
          </div>

          {focusCtl.paused && (
            <div className="lt-fm__pause" role="dialog" aria-modal="true" aria-label="Paused">
              <div className="lt-fm__pause-box">
                <div className="lt-fm__pause-h lt-ct__fr">Paused — but the clock isn’t</div>
                <p className="lt-fm__pause-p">
                  Like the real exam hall, the clock keeps running while you’re away. Come back when
                  you’re ready — your answers are saved.
                </p>
                <div className="lt-fm__pause-clock">⏱ {formatRemaining(remaining)} left</div>
                <button type="button" className="lt-ct__btn lt-ct__btn--primary" onClick={focusCtl.resumeFromPause}>
                  Back to the paper →
                </button>
              </div>
            </div>
          )}

          {showConfirm && (
            <PreSubmitConfirm
              title="Submit your mock?"
              timeLeftLabel={remaining > 0 ? formatRemaining(remaining) : undefined}
              unanswered={unansweredObjective}
              flagged={flags.size}
              onKeepWorking={() => setShowConfirm(false)}
              onSubmit={() => {
                setShowConfirm(false);
                finishToPartial();
              }}
            />
          )}

          {showExitConfirm && (
            <div
              className="lt-ct__confirm"
              role="dialog"
              aria-modal="true"
              aria-label="Leave the mock"
              onClick={() => setShowExitConfirm(false)}
            >
              <div className="lt-ct__confirm-box" onClick={(e) => e.stopPropagation()}>
                <h3 className="lt-ct__confirm-h lt-ct__fr">Leave the mock?</h3>
                <p className="lt-ct__confirm-p">
                  Your answers and timer are saved — you can resume exactly where you left off from
                  “My results”. <b>The clock keeps running</b>, just like the exam hall.
                </p>
                <div className="lt-ct__confirm-row">
                  <button type="button" className="lt-ct__btn lt-ct__btn--ghost" onClick={() => setShowExitConfirm(false)}>
                    Keep working
                  </button>
                  <button
                    type="button"
                    className="lt-ct__btn lt-ct__btn--primary"
                    onClick={() => {
                      setShowExitConfirm(false);
                      persistTaking();
                      setPhase("setup");
                    }}
                  >
                    Save &amp; leave →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─────────────── RESULTS (two-phase) ─────────────── */}
      {phase === "results" && activeMock && objective && (
        <>
          <div className="lt-ct__pagebar">
            <button type="button" className="lt-ct__back" onClick={() => navigate(backTo)}>
              ← {backWord}
            </button>
            <span className="lt-ct__pagetitle">Mock · Result</span>
            {!pc && seriesNavOn && seriesBack.to !== TEST_SERIES_NAV_PATH && <SeriesCrumb />}
          </div>

          {resultsPhase === "partial" && fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} offers={paperOffers} seriesOffer={fairUseSeriesOffer} tsOwner={seriesAccess.ownsSeries} /> : null}
          {paperWall && (seriesAccess.ownsSeries ? (
            <SeriesOwnerNotice onClose={() => setPaperWall(false)} worksheetId={activeMock.paper.worksheetId} status={seriesAccess.status} />
          ) : (
            <UpgradeSheet featureLabel="Grading your full mock" offers={paperOffers} onClose={() => setPaperWall(false)} />
          ))}

          {resultsPhase === "partial" && (
            <GradingJobRows
              progress={jobUi.progress}
              interrupted={jobUi.interrupted}
              expectation="full-mock"
              savedToAccount={jobSavedToAccount}
              onGradeRemaining={
                jobUi.interrupted && lastUploadRef.current
                  ? () => void handleGrade(lastUploadRef.current!, { continueFrom: jobUi.interrupted! })
                  : undefined
              }
              busy={grading}
            />
          )}
          {resultsPhase === "partial" ? (
            <ResultAccessSlot
              access={seriesAccess}
              uploadAllowed={seriesPaperAccess || freeWritten || isBeforeSeriesRules(Date.parse(activeMock.paper.createdAt))}
              worksheetId={activeMock.paper.worksheetId}
              upgrade={
                <WrittenCheckUpgradeCard
                  eyebrow="Full Mock · Result"
                  name={activeMock.name}
                  code={activeMock.code}
                  objective={{ awarded: objective.awarded, total: objective.total }}
                  sectionsLabel={writtenSectionsLabel}
                  onDone={() => setPhase("setup")}
                />
              }
              upload={
                <>
                  {/* TS-PACK-1: a Test Series Pack owner sees how many checks this series paper has left. */}
                  <SeriesChecksLeftLine uid={user?.uid ?? null} worksheetId={activeMock.paper.worksheetId} refreshKey={`${resultsPhase}:${grading}`} freeTest={freeWritten} notCountedReason={null} />
                  <ChapterTestUploadPanel
                    eyebrow="Full Mock · Result"
                    sectionsLabel={writtenSectionsLabel}
                    name={activeMock.name}
                    code={activeMock.code}
                    objective={{ awarded: objective.awarded, total: objective.total }}
                    grading={grading}
                    error={gradeError}
                    isSignedIn={isSignedIn}
                    onGrade={(upload) => void handleGrade(upload)}
                    stageLabel={grading && gradeStage?.kind === "retrying" ? gradingStageLabel(gradeStage) : null}
                    onSkip={() => setPhase("setup")}
                    {...(pc ? { photoQuality: C12_PHOTO_QUALITY } : {})}
                  />
                  {/* REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — never going to upload some written answers? The scorecard
                      offers "show the answer" per question and for the whole written part (it asks first). */}
                  {canRevealPartial && !isRevealAnswerDisabled() && revealableRows(partialResult).length > 0 && (
                    <p className="lt-ct__nfna" data-testid="fm-reveal-entry">
                      <b>Didn&rsquo;t answer some written questions?</b> You can see their answers — they then count as Not attempted · 0.
                      <button type="button" className="lt-ct__nfna-btn" data-testid="fm-reveal-open" onClick={() => setScorecardOpen(true)}>
                        See the answers
                      </button>
                    </p>
                  )}
                </>
              }
            />
          ) : (
            <div className="lt-ct__upload">
              <div className="lt-ct__uploadcard">
                <div className="lt-ct__eyebrow">Full Mock · Result</div>
                <div className="lt-ct__title lt-ct__fr">{activeMock.name}</div>
                <div className="lt-ct__sub">
                  {/* TS-BOARDSCORE-1 - consistent with the hero: out of the paper's full marks; "fully graded" only when it is. */}
                  {activeMock.code} · {fullResponse ? resultCardParts(fullResponse).status : "graded"} —{" "}
                  <b>{fullResponse ? resultCardParts(fullResponse).score : null}</b>
                  {fullResponse ? resultCardParts(fullResponse).tail : ""}
                </div>
                <SeriesChecksLeftLine uid={user?.uid ?? null} worksheetId={activeMock.paper.worksheetId} refreshKey={`${resultsPhase}:${grading}`} freeTest={freeWritten} notCountedReason={notCountedReasonOf(fullResponse?.results)} />
                {/* CHECKS-POLICY-1: a new Board Pass buyer's checks left, the Rs 29 re-check of a full paper whose check is used, and
                    "Report a marking issue". Every number is the server's (lazy chunk; nothing shows for a signed-out student). */}
                {user?.uid && fullResponse && (
                  <ChunkQuietBoundary><Suspense fallback={null}>
                    <PaperCheckExtras
                      worksheetId={activeMock.paper.worksheetId}
                      paperCode={activeMock.code}
                      paperTitle={activeMock.name}
                      premium={boardPassHolder}
                      refreshKey={`${resultsPhase}:${grading}`}
                      rows={(fullResponse.results ?? []).map((r) => ({ qNumber: r.qNumber, marksAwarded: r.marksAwarded ?? null, totalMarks: r.totalMarks, note: r.teacherNote ?? null }))}
                    />
                  </Suspense></ChunkQuietBoundary>
                )}
                <NotFoundAddPageLine
                  response={fullResponse}
                  onAddPage={markContext("fresh") ? openMissing("fresh") : undefined}
                  onGradeRemaining={
                    jobUi.interrupted && lastUploadRef.current && !grading
                      ? () => void handleGrade(lastUploadRef.current!, { continueFrom: jobUi.interrupted! })
                      : undefined
                  }
                />
                {/* MARK-ON-PHOTO-2 — the same action as the scorecard's, for each question that can be pointed to on the photo. */}
                {bankMarkableRows(fullResponse).length > 0 && (
                  <p className="lt-ct__nfna" data-testid="fm-mark-on-photo">
                    <b>{MARK_ON_PHOTO_ACTION}</b> — point to your answer on the photo; only that question is marked.
                    {bankMarkableRows(fullResponse).map((r) => (
                      <button
                        key={r.index}
                        type="button"
                        className="lt-ct__nfna-btn"
                        data-testid="fm-mark-on-photo-btn"
                        aria-label={`${MARK_ON_PHOTO_ACTION} for Q${r.qNumber}`}
                        disabled={markBusy}
                        onClick={() => openMark("fresh")(r.index)}
                      >
                        Q{r.qNumber}
                      </button>
                    ))}
                  </p>
                )}
                <div className="lt-ct__startrow">
                  <button type="button" className="lt-ct__btn lt-ct__btn--primary" onClick={() => setScorecardOpen(true)}>
                    View scorecard
                  </button>
                  {seriesDownloadAccess && (
                  <>
                  {gradedSheetOpen && (
                  <button
                    type="button"
                    className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm"
                    onClick={downloadGraded}
                    disabled={downloading}
                  >
                    {downloading ? (pdfProgress ?? "Preparing…") : "⤓ Graded sheet"}
                  </button>
                  )}
                  </>
                  )}
                  {seriesDownloadAccess && (
                  <button
                    type="button"
                    className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm"
                    onClick={downloadSolution}
                    disabled={downloading}
                  >
                    ⤓ Solution key
                  </button>
                  )}
                  {!seriesDownloadAccess && dlPaywallOn && (
                  <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={openDlPaywall} data-testid="solution-key-paywall">
                    ⤓ Solution key
                  </button>
                  )}
                </div>
                {pdfError && (
                  <div className="lt-ct__honest" role="alert" data-testid="pdf-error">
                    <span>·</span>
                    <span>{pdfError}</span>
                  </div>
                )}
                <div className="lt-ct__honest">
                  <span>·</span>
                  <span>
                    Solution-key marks follow the <b>real CBSE scheme per step</b> (variable, not a
                    flat 1/step). Saved as <b>{activeMock.name}</b> — now in “My results”{pc ? "." : " and feeding Me / Progress."}
                  </span>
                </div>
              </div>
              {/* PASS-OWNER-PACKS-1: a fully graded mock - ONE card under the result, this subject's Mock Pack (Board Pass owners only). */}
              {!pc && <PassOwnerOfferLazy placement="pass_mock" hint={{ subject: c10SessionSubject }} />}
            </div>
          )}

          {/* TS-ANALYSIS-1 — re-attempt / time per question / weakest chapters / plan / notebook. C12-ANALYSIS-1: on a Class 12 paper the
              same panel reads ONLY Class 12 records of its product (`c12`); Class 10 unchanged. */}
          {(
          <ChunkQuietBoundary><Suspense fallback={null}>
            <TestAnalysisPanel
              c12={pc}
              surface="full-mock"
              subject={subject === "Science" ? "Science" : "Maths"}
              uid={user?.uid ?? null}
              current={{
                worksheetId: activeMock.paper.worksheetId,
                title: activeMock.name,
                // A resumed/stored objective may carry no per-question results: then only a full grade feeds the panel.
                response:
                  resultsPhase === "full" && fullResponse
                    ? fullResponse
                    : !Array.isArray(objective.results)
                      ? null
                      : buildFullMockResponse({
                        paper: activeMock.paper,
                        objective,
                        subjectiveQuestions: fullMockSubjectiveQuestions(activeMock.paper),
                        subjectiveResponse: null,
                      }),
                questionIds: [...activeMock.paper.questions].sort((x, y) => x.qNumber - y.qNumber).map((q) => String(q.id ?? "")),
              }}
              secondsPerMark={pc ? (180 * 60) / pc.fullMarks : FULL_MOCK_SECONDS_PER_MARK}
              returnTo={seriesPaperUrl ? withScorecardReviewParam(seriesPaperUrl, activeMock.code) : location.pathname}
            />
          </Suspense></ChunkQuietBoundary>
          )}

          {scorecardOpen && resultsPhase === "partial" && (
            <ResultsScorecard
              askFirstFeedback // FIRST-FEEDBACK-1 — live, just-graded scorecard only
              variant={forC12Scorecard(pc, withRevealAnswer(withSeriesWorksheet(fullMockScorecardVariant({
                // TS-UX-SCORE-1: the SAME allow-logic the paywall below uses (ResultAccessSlot `uploadAllowed`); while the read is
                // pending or failed the page shows neither paywall nor card, so the scorecard keeps today's upload prompt.
                uploadNotAllowed: scorecardUploadNotAllowed({ canCheck: seriesPaperAccess || freeWritten, createdMs: Date.parse(activeMock.paper.createdAt), checking: seriesAccess.checking, failed: seriesAccess.failed }),
                name: activeMock.name,
                code: activeMock.code,
                phase: "partial",
                response: partialResult ?? buildFullMockResponse({
                  paper: activeMock.paper,
                  objective,
                  subjectiveQuestions: fullMockSubjectiveQuestions(activeMock.paper),
                  subjectiveResponse: null,
                }),
                focusLine,
                onUpload: () => setScorecardOpen(false),
                onUploadLater: () => {
                  setScorecardOpen(false);
                  setPhase("setup");
                },
              }), activeMock.paper.worksheetId), partialResult, {
                onReveal: canRevealPartial ? (i: number) => void revealPartial(i) : null,
                onRevealAll: canRevealPartial ? (ix: number[]) => void revealPartial(ix) : null,
                busy: revealBusy,
                error: revealError,
              }))}
              onClose={() => setScorecardOpen(false)}
            />
          )}

          {scorecardOpen && resultsPhase === "full" && fullResponse && (
            <ResultsScorecard
              askFirstFeedback // FIRST-FEEDBACK-1 — live, just-graded scorecard only
              limitKey={{ kind: "full-mock", resultKey: activeMock.code, worksheetId: activeMock.paper.worksheetId }} // LIMITS-1 PR-2 — Full Mock surface
              variant={forC12Scorecard(pc, withMissingPage(withRevealAnswer(withMarkOnPhoto(withSeriesWorksheet(withSaleMock(withPaperTutorAsks(withGuideTarget(fullMockScorecardVariant({
                name: activeMock.name,
                code: activeMock.code,
                phase: "full",
                response: fullResponse,
                questions: activeMock.paper.questions,
                deltaLine,
                focusLine,
                boardScore,
                downloading,
                // GRADED-STEP-BLOCK - the read-sheet action now TAKES the student to their
                // graded answer sheet inside the open scorecard, instead of closing the panel.
                // It was never a dead handler: the identical call is CORRECT on Check & Improve,
                // which renders a bespoke graded view in the page body underneath. This surface
                // has no such view, so closing dropped the student onto a summary card whose only
                // primary action reopened the panel they had just left - a loop with no way on.
                onReadSheet: revealGradedSheet,
                onPractiseChapter: () => {
                  setScorecardOpen(false);
                  practiseWorstChapter();
                },
                // TEST-SERIES-1: the PDFs are for a Test Series / Board Pass holder.
                ...(seriesDownloadAccess
                  ? {
                      onDownloadGraded: () => {
                        setScorecardOpen(false);
                        void downloadGraded();
                      },
                      onDownloadSolution: () => {
                        setScorecardOpen(false);
                        void downloadSolution();
                      },
                    }
                  : dlPaywallOn
                    ? { onDownloadSolution: openDlPaywall }
                    : {}),
              }), worstChapterPractice().target), fullResponse, liveTutorAskFor), paperSubject), activeMock.paper.worksheetId), fullResponse, openMark("fresh"), markBusy), fullResponse, {
                onReveal: revealContext("fresh") ? revealQuestion("fresh") : null,
                busy: revealBusy,
                error: revealError,
              }), fullResponse, { onUpload: markContext("fresh") ? openMissing("fresh") : null, busy: missingBusy }))}
              onClose={() => setScorecardOpen(false)}
            />
          )}
        </>
      )}
    </div>
  );
}
