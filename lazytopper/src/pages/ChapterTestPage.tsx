// src/pages/ChapterTestPage.tsx
//
// CHAPTER TEST — built to LazyTopper_ChapterTest_Design_Spec_LOCKED_2026-07-07 +
// mockup v4. The legacy practice-set implementation (generatePracticeSet + Math.random
// draw + self-marking + masteryLevelService) is fully REPLACED — those are abandoned
// concepts (D-PROG-10 + a past fabrication finding), not reused. The route/entry in
// App.tsx is untouched; this is the page it points at.
//
// Sourcing: the canonical bank via chapterTestBlueprint (decision D1, native path —
// no fabricated field). Grading: two-phase (spec §5) — Section A objective auto-graded
// 0-or-full on submit (PR-348 invariant); Sections B–D subjective via answer-sheet
// upload through the SHARED grader (chapterTestGradeService, byte-unchanged grader).
// Scorecard: the Universal <ResultsScorecard> chapter-test variant (partial → full with
// the by-section A–D lens). Records: sessionRecords surface "chapter-test" + durable
// CT-{S}-{TOPIC}-{NN}. ONE responsive component (pure-CSS reflow, no useIsDesktop twin).

import { meBackFromSearch } from "../lib/nav/meBack";
import { useActiveTime } from "../components/meProgress/useActiveTime";
import { withPaperSubjects } from "../lib/paperSubject";
import { isRevealAnswerDisabled, revealableRows } from "../lib/revealAnswer";
import { isAwaitingUploadRow, isRevealedRow } from "../lib/revealAnswerCopy";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
// DEPLOY-MIDTEST-1: a deploy mid-sitting never reloads the page (guard + chunk warm-up; optional lazy parts fail quietly).
import ChunkQuietBoundary from "../components/ChunkQuietBoundary";
import { useSittingGuard } from "../lib/sittingWarm";
import { Link, useNavigate, useParams, useSearchParams, useLocation } from "react-router-dom";
import { resolveTopicDisplayName, normalizeTopicKey } from "../utils/topicResolver";
import { resolveCanonicalSlug } from "../data/syllabus/canonicalTopicSlug";
import { useAuth } from "../context/AuthContext";
import { trackUxEvent } from "../services/uxTelemetry";
import { PageGuide } from "../components/guide/pages/pageGuides";
import { PreTestSlot } from "../components/guide/pages/preTestSlot";
import { MathText, loadKatex } from "../components/question/MathText";
import { QuestionVisualAid } from "../components/question/QuestionVisualAid";
import type { AnswerSheetUpload, WorksheetGradeResponse } from "../ai/aiClient";
import type { PersistedWorksheet } from "../services/worksheetSessionStore";
import {
  effectivePaperCounts,
  isQuestionNotAttempted,
  gradeStateOf,
  pendingBreakdown,
  paperMarksLost,
} from "../lib/mistakeDisplay";
import { coachingLineWithIncomplete } from "../lib/notAttemptedSplit";
import {
  getSessionRecordsFromCloud,
  getSessionRecordsFromCloudIn,
  getSessionPerQuestion,
  mintUniqueChapterTestNomenclature,
  nameForCode,
  onRecordRelocated,
  RecordCodeCheckError,
  RECORD_CODE_CHECK_FAILED_LINE,
  buildChapterTestSessionRecord,
  type SessionRecord,
  type SessionSubject,
} from "../services/sessionRecords";
import {
  drawChapterTest,
  describeChapterTestPaper,
  blueprintRowArithmetic,
  uniformMarksOf,
  type ChapterTestPaperFacts,
  objectiveQuestions,
  subjectiveQuestions,
  type DrawnChapterTest,
} from "../components/chaptertest/chapterTestBlueprint";
import { CbqShareNote } from "../lib/cbq/CbqShareNote";
import { cloudHistoryReadable } from "../services/recordsReadStatus";
import { CT_PROGRESS_PREFIX, paperRouteKey } from "../lib/papers/resumablePaper";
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
  scoreObjectiveSection,
  buildChapterTestResponse,
  writeChapterTestPartialRecord,
  gradeChapterTestUpload,
  markChapterTestQuestion,
  gradeChapterTestMissingPage,
  revealChapterTestQuestion,
  type ObjectiveScore,
} from "../services/chapterTestGradeService";
import { MARK_ON_PHOTO_ACTION, MARK_STILL_UNREAD_COPY, bankMarkableRows, markErrorMessage, uploadedPhotoPages } from "../services/markOnPhoto";
import {
  saveChapterTestPaper,
  loadChapterTestPaper,
  deleteChapterTestPaper,
  needsSectionAPicks,
  type ChapterTestPaperSnapshot,
} from "../services/chapterTestPaperStore";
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
// BANK-LEAN-1 (C3): the chapter-test variants join to the question bank (by-concept
// lens), so they live in scorecardBankLenses — scorecardVariants stays bank-free.
import {
  chapterTestScorecardVariant,
  storedChapterTestScorecardVariant,
} from "../components/results/scorecardBankLenses";
import ResultsScorecard, { revealGradedSheet } from "../components/results/ResultsScorecard";
import { useDetailLock } from "../components/results/useDetailLock";
import { downloadStoredPaperGradedSheet, hasStoredPaperSheet, storedPaperForSolutionKey } from "../services/storedPaperGradedSheet";
import { CURRENT_KEY_LABEL, SAT_KEY_REBUILD_FAILED_LINE, satEarlierVersion, satKeyLabel } from "../lib/satPaperVersion";
// FOLLOWUPS-1 B — the scorecard's tutor hop + the tutor's return to THIS saved scorecard.
import {
  chapterTestDeltaLine,
  withGuideTarget,
  withMarkOnPhoto,
  withRevealAnswer,
  withPaperTutorAsks,
  withSeriesWorksheet,
  type ScorecardTutorAsk,
} from "../components/results/scorecardVariants";
import { trackOnboardingEvent } from "../analytics/analytics";
import { buildTutorPath } from "./tutor/tutorPath";
// C12-TS-RUNNER-1: a Class 12 Test Series chapter test runs on THIS page through the class context (Class12App provides it). With no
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
import {
  SCORECARD_REVIEW_PARAM,
  recordBelongsToUid,
  savedPaperQuestionHop,
  searchWithoutReview,
  withScorecardReviewParam,
} from "./tutor/tutorRoundTrip";
import { exportWorksheetPdf, exportGradedWorksheetPdf, PDF_EXPORT_FAILED_LINE } from "../components/worksheet/worksheetPdfExport";
import { sectionDisplayNameOf } from "../components/results/sectionTypeLens";
import { PDF_MAKING_LINE, pdfFailedLineFor, pdfProgressLabel } from "../components/worksheet/pdfExportStatus";
import { usePdfPreload } from "../components/worksheet/pdfPreload";
import { GRADED_SHEET_KIND } from "../components/worksheet/WorksheetGradedPrintDoc";
import { resultCardParts } from "../components/results/scoreTotals";
import { CT_CSS } from "../components/chaptertest/chapterTestStyles";
import NotFoundAddPageLine from "../components/chaptertest/NotFoundAddPageLine";
import { MISSING_PAGE_EARLIER_COPY, MISSING_PAGE_STILL_COPY, interruptedBoxLine, INTERRUPTED_FREE_LINE, remarkIsOnlyInterrupted, paperMissingSummary, notFoundBoxLine, unreadableBoxLine } from "../lib/missingPage";
import { paperUploadPages } from "../services/paper24Flag";
import { ADD_PAGES_USES_CHECK_LINE, notCountedReasonOf } from "../lib/notFoundNotAttempted";
// CHECKS-POLICY-1 (owner ruling 3): from the cutoff, re-uploading answers we could not read / did not receive takes no check.
import { checksPolicyLive, UNREAD_FREE_LINE } from "../lib/checksPolicy/checksPolicy";
import ChapterTestNavigator from "../components/chaptertest/ChapterTestNavigator";
import ChapterTestResultsPanel, { ChapterTestResultsButton } from "../components/chaptertest/ChapterTestResultsPanel";
import { useQuestionTimes } from "../components/testAnalysis/questionTimes";
import { chapterTestSecondsPerMark } from "../components/testAnalysis/testAnalysisModel";
// TS-ANALYSIS-1 — after-test analysis, its own chunk, mounted at the END of the results body.
const TestAnalysisPanel = lazy(() => import("../components/testAnalysis/TestAnalysisPanel"));
// MARK-ON-PHOTO-2 — the "Mark it on your photo" dialog, its own chunk (fetched on the first tap).
const MarkOnPhotoDialog = lazy(() => import("../components/checkimprove/MarkOnPhoto").then((m) => ({ default: m.MarkOnPhotoDialog })));
// MISSING-PAGE-1 — the "Upload the missing / clearer page" dialog, its own chunk (fetched on the first tap).
const MissingPageDialog = lazy(() => import("../components/grading/MissingPageUploadDialog"));
// CHECKS-POLICY-1: the scorecard's re-check offer and "Report a marking issue" (lazy: only a signed-in result screen loads it).
const PaperCheckExtras = lazy(() => import("../components/paperChecks/PaperCheckExtras"));
import ChapterTestUploadPanel from "../components/chaptertest/ChapterTestUploadPanel";
import PreSubmitConfirm from "../components/chaptertest/PreSubmitConfirm";
import { useBankChapters } from "../data/bankChapters/useBankChapters";
// FAIR-USE-UI-1 — the fair-use panel (UI1 at grading, UI3 before the test starts).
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
import { resumableJob, sessionJobStore, type GradingJobInterruptedError } from "../ai/gradingJobs";
import GradingJobRows from "../components/grading/GradingJobRows";
import { jobSavesToAccount } from "../components/grading/gradingJobNotes";
import { useGradingJob } from "../components/grading/useGradingJob";
// GRADE-INTERRUPT-1: an interrupted paper always reaches its scorecard; `withMissingPage` here adds the interrupted line to the box.
import { interruptedSubjectiveResponse, withMissingPage } from "../components/grading/interruptedResult";
import { chapterTestFinalResponse } from "../services/paperGradeResponse";
import { saveWorksheetGrade } from "../services/worksheetSessionStore";
import { useScrollTopOnChange } from "../hooks/useScrollTopOnRouteChange";
import { ACCESS_CHECKING_LINE, ACCESS_FAILED_LINE, AccessChecking, AccessFailed, DownloadPaywall, DownloadWithPlanLink, downloadPaywallOn, FreeTestNote, ResultAccessSlot, SeriesChecksLeftLine, SeriesOwnerNotice, SeriesOfferButtons, SeriesStartWall, TutorBoardPassWall, WrittenCheckUpgradeCard, seriesFreeTestWritten, useBoardPassHolder, useSeriesAccess } from "../components/testSeries/WrittenCheckGate";
import { FREE_TESTS_ALLOWED, countTestsTaken, isBeforeSeriesRules, scorecardUploadNotAllowed, seriesStartDecision } from "../lib/testSeries/seriesAccess";
import SeriesCrumb from "../components/testSeries/SeriesCrumb";
import SeriesDifficultyChip from "../components/testSeries/SeriesDifficultyChip";
import { TEST_SERIES_NAV_PATH, seriesPaperBackTarget, seriesPaperPath, tsNavDisabled, withSeriesReturn } from "../lib/testSeries/seriesNav";
import { CT_PAPER_PARAM, CT_SERIES_PARAM, chapterTestSeriesLabel, chapterTestSeriesSeed, isChapterTestSeriesRequest, seriesChapterPaperNumber, seriesChapterTestOf, seriesChapterWorksheetId, seriesKeyOfWorksheetId, seriesPaperKeyOfWorksheetId } from "../lib/testSeries/testSeries";
import { tsPinDisabledFor } from "../lib/testSeries/tsPinFlag";
import { useDerivedWrittenGraded } from "../hooks/useDerivedWrittenGraded";
// TS-FREE-SIGNEDOUT — a signed-out visitor sits a Test Series paper; sign-in is asked for only to get it marked.
import SignInToMarkCard from "../components/testSeries/SignInToMarkCard";
import TimeUpSubmitCard from "../components/testSeries/TimeUpSubmitCard";
import {
  SIGNED_OUT_ATTEMPT_KEPT_LINE,
  SIGNED_OUT_ATTEMPT_RESTORED_LINE,
  SIGNED_OUT_TAKING_NOTE,
  TIME_UP_TITLE,
  clearSignedOutAttempt,
  paperQuestionIds,
  readSignedOutAttempt,
  saveSignedOutAttempt,
  signInToMarkPath,
  isC12SignedOutSample,
  isSignedOutSample,
  tsFreeSignedOutDisabled,
} from "../lib/testSeries/signedOutAttempt";

// "pick" (AWAIT-1): a downloaded paper's Section A picks, before its upload step.
type Phase = "setup" | "taking" | "results" | "pick";
// CHEM-PRODUCT-1: "Chemistry" only on a Class 12 Chemistry paper (from its PaperClassContext); Class 10 routes are Maths / Science.
type SubjectKey = "Maths" | "Science" | "Chemistry" | "Physics" | "Biology"; // PHYS-PRODUCT-1: + Physics; BIO-PRODUCT-1: + Biology

const SECTION_HEAD: Record<string, string> = {
  A: "Section A · Objective · 1 mark each",
  B: "Section B · Very short answer · 1–2 marks",
  C: "Section C · Short answer · 3 marks",
  D: "Section D · Long / case",
};
/** TS-ANSWER-KEY-1 - the formats of the paper's questions in section `section` (names D / E by what they hold; sectionDisplayNameOf). */
function sectionFormats(questions: ReadonlyArray<{ section?: unknown; format?: unknown; marks?: unknown }> | null | undefined, section: string): unknown[] {
  return (questions ?? []).filter((q) => q.section === section).map((q) => ({ format: q.format, marks: q.marks }));
}
/** TS-ANSWER-KEY-1 - the in-test header of a section: D named from its rows ("Section D · Case-based · 4 marks"), else SECTION_HEAD. */
function sectionHeadOf(questions: ReadonlyArray<{ section?: unknown; format?: unknown; marks?: unknown }> | null | undefined, section: string): string | undefined {
  const name = sectionDisplayNameOf(section, sectionFormats(questions, section));
  if (!name) return SECTION_HEAD[section];
  const rows = (questions ?? []).filter((q) => q.section === section);
  const m = uniformMarksOf(rows);
  return `Section ${section} · ${name}${m !== null ? ` · ${m} marks` : ""}`;
}
const SECTION_MARK_HINT: Record<string, string> = {
  B: "write on paper ✍️",
  C: "write on paper ✍️",
  D: "write on paper ✍️",
};

/** C12-TS-RUNNER-1: a Class 12 scorecard carries no Class 10 offer, guide link, chapter practice or tutor (owner ruling 12 Dec 2026). */
function forC12Scorecard<V extends object>(pc: { seriesPath: string } | null, v: V): V {
  if (!pc) return v;
  const { saleMockSubject: _s, guideTarget: _g, onPractiseChapter: _p, onPractise: _q, onRevisit: _r, ...rest } = v as V & { saleMockSubject?: unknown; guideTarget?: unknown; onPractiseChapter?: unknown; onPractise?: unknown; onRevisit?: unknown };
  return c12ScorecardContent(rest as V, pc.seriesPath);
}

function subjectFromParam(raw: string): SubjectKey {
  return raw?.toLowerCase().includes("science") ? "Science" : "Maths";
}
function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toString().padStart(2, "0")}`;
}
/** TS-VERSION-1: the worksheet ids of the chapter-test sittings this tab has saved in progress (CT-RELOAD-1 entries carry their paper). */
function savedCtSittingIds(): string[] {
  const out: string[] = [];
  if (typeof window === "undefined") return out;
  try {
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const key = window.sessionStorage.key(i);
      if (!key || !key.startsWith(CT_PROGRESS_PREFIX)) continue;
      try {
        const wid = (JSON.parse(window.sessionStorage.getItem(key) || "null") as { paper?: { worksheetId?: unknown } } | null)?.paper?.worksheetId;
        if (typeof wid === "string") out.push(wid);
      } catch {
        /* skip an unreadable entry */
      }
    }
  } catch {
    /* storage unavailable */
  }
  return out;
}
function mintChapterTestId(): string {
  return `ct-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
/** Product-voice coaching line for the graded PDF, from the counts (never raw model
 *  prose). Honest about what was lost, forward-pointing. */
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
    practiseWhat: "this chapter",
  }, paperMarksLost(resp.results));
}

/** J2 — what a Chapter Test background grade stores beside its job, to resume after a reload. */
interface ChapterTestJobContext {
  paper: PersistedWorksheet;
  objective: ObjectiveScore;
  code: string;
  name: string;
}

function readChapterTestJobContext(raw: unknown): ChapterTestJobContext | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<ChapterTestJobContext>;
  if (!c.paper || !Array.isArray(c.paper.questions) || typeof c.paper.worksheetId !== "string") return null;
  if (!c.objective || typeof c.code !== "string" || typeof c.name !== "string") return null;
  return c as ChapterTestJobContext;
}

/** PACKS-LIMIT-1 — the chapter a Chapter Test covers, as a canonical slug, for the download mint. */
function chapterCover(topicKey: string): { chapters: string[] } | undefined {
  const slug = resolveCanonicalSlug(topicKey);
  return slug ? { chapters: [slug] } : undefined;
}

export default function ChapterTestPage() {
  const params = useParams<"grade" | "subject" | "topicKey">();
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  const pc = usePaperClass();
  /** C12-TS-RUNNER-1: the student's records for THIS page: Class 10 as before; a Class 12 page only its own product's Class 12 records. */
  const readPageRecords = (uid: string | null | undefined) =>
    pc ? getSessionRecordsFromCloudIn(uid, "c12").then((rs) => rs.filter((r) => r.id.includes(`-C12${pc.tag}-`))) : getSessionRecordsFromCloud(uid);
  const grade = pc ? "12" : params.grade || "10";
  // CHEM-PRODUCT-1: a Class 12 paper's subject is its PRODUCT's (Chemistry 043 -> "Chemistry", never "Science"), not a hard-coded Maths.
  // PHYS-PRODUCT-1: Physics (042) -> "Physics" by the same rule. BIO-PRODUCT-1: Biology (044) -> "Biology".
  const subject: SubjectKey = pc
    ? pc.product === "chemistry" ? "Chemistry" : pc.product === "physics" ? "Physics" : pc.product === "biology" ? "Biology" : "Maths"
    : subjectFromParam(params.subject || sp.get("subject") || "Maths");
  const sessionSubject: SessionSubject =
    subject === "Science" ? "science" : subject === "Chemistry" ? "chemistry" : subject === "Physics" ? "physics" : subject === "Biology" ? "biology" : "maths";
  // The Class 10 helpers (series / random draws, tutor, Class 10 offers) only ever run on a Class 10 route: their Maths | Science key.
  const c10Subject: "Maths" | "Science" = subject === "Science" ? "Science" : "Maths";
  const c10SessionSubject: "maths" | "science" = c10Subject === "Science" ? "science" : "maths";
  const rawTopicKey = pc ? pc.paperKey : params.topicKey || sp.get("topic") || "";
  // C12-TS-RUNNER-1: a Class 12 test is keyed by its paper key (TS12S-CT-01): unique per test, never a Class 10 chapter slug.
  const topicKey = pc ? pc.paperKey : normalizeTopicKey(rawTopicKey) || rawTopicKey;
  const topicName = pc ? pc.title : resolveTopicDisplayName(subject, topicKey);
  // TEST-SERIES-1 — `?series=1` opens this chapter's FIXED Test Series paper (same questions for every student; served history
  // ignored). Kill switch: VITE_TEST_SERIES_DISABLED=1 (the param is then ignored and the fresh draw opens, as before).
  const seriesTopicKey = resolveCanonicalSlug(topicKey) || topicKey;
  // TS-MORE-1: `&paper=<k>` (2..5) opens the chapter's k-th fixed paper; absent / 1 = the original. An unknown k opens the fresh test.
  // VITE_TS_MORE_DISABLED: only paper 1 exists (seriesChapterPaperNumber returns null for k > 1).
  const seriesPaperK = seriesChapterPaperNumber(sp.get(CT_PAPER_PARAM));
  const seriesTest =
    !pc && import.meta.env?.VITE_TEST_SERIES_DISABLED !== "1" && seriesPaperK !== null && isChapterTestSeriesRequest(sp.get(CT_SERIES_PARAM), seriesTopicKey)
      ? seriesChapterTestOf(seriesTopicKey, seriesPaperK)
      : null;
  const isSignedIn = !!user?.uid && !user?.isLocalSession;
  // TS-FREE-SIGNEDOUT (owner ruling 26 Nov 2026, 19:23 IST): a SIGNED-OUT visitor may open and sit a Test Series paper; the account is
  // asked for only at "get my answers marked". Nothing is marked, written or recorded signed out. Kill switch VITE_TS_FREE_SIGNEDOUT_DISABLED.
  // Owner decision (26 Nov ~20:10 IST): only the fixed signed-out SAMPLE papers (SIGNED_OUT_SAMPLE_CODES) open signed out.
  // C12-FREE-SIGNEDOUT-1: a Class 12 chapter test 1 by the same rule.
  const signedOutSitting = !isSignedIn && (pc ? isC12SignedOutSample(pc) : !!seriesTest && isSignedOutSample(seriesTest.code) && !tsFreeSignedOutDisabled());
  const tsNav2Off = (() => {
    const v = import.meta.env?.VITE_TS_NAV2_DISABLED;
    return typeof v === "string" && !["", "0", "false"].includes(v.trim().toLowerCase());
  })();
  const fairUse = useFairUse("chapter-test", isSignedIn);
  // CT-RESUME-2: premium is unlimited on the daily paper gate — read live, so a student who pays
  // mid-session (or whose cloud status lands after the gate ran) is never refused a new paper.
  const { isPremium, status: subscriptionStatus } = useSubscription();
  const paidPremium = isPaidPremium(subscriptionStatus);

  const navState = (location.state as { back?: string; backLabel?: string } | null) || null;
  const topicBackTo = navState?.back || `/topic-hub/${grade}/${subject.toLowerCase()}/${topicKey}`;
  // TS-NAV-1 — a Test Series paper's parent is /test-series (child -> parent), not the chapter's Topic Hub. Kill switch
  // VITE_TS_NAV_DISABLED restores the Topic Hub target. "Revisit in Topic Hub" keeps going to the Topic Hub (its label says so).
  const seriesNavOn = !!seriesTest && !tsNavDisabled();
  /** C12-TS-RUNNER-1: a series paper (Class 10's catalogue, or any Class 12 paper). */
  const onSeries = !!seriesTest || !!pc;
  // TS-UX-SCORE-1: a paper opened from the Practice-hub chooser carries a safe `returnTo` and Back leads there; else /test-series.
  const seriesBack = seriesPaperBackTarget(location.search);
  // ME-PROGRESS-4: opened from Progress (`source=me&returnTo=/me#section`) -> ONE back, "← Progress", to that section.
  const meBack = pc ? null : meBackFromSearch(location.search);
  const backTo = meBack ? meBack.to : pc ? pc.seriesPath : seriesNavOn ? seriesBack.to : topicBackTo;
  const backLabel = meBack ? meBack.label : pc ? "Back to Test Series" : seriesNavOn ? `Back to ${seriesBack.word}` : navState?.backLabel || `Back to ${topicName} · Topic Hub`;
  // TS-NAV-1 — this paper's own URL (series param kept, one-shot review/upload dropped): what a link that leaves the paper returns to.
  const seriesPaperUrl = pc ? pc.paperPath : seriesNavOn ? seriesPaperPath(location.pathname, location.search) : null;

  // ── Durable identity + the fresh draw ────────────────────────────────────────
  const [mintedNomen, setMintedNomen] = useState<{ code: string; name: string } | null>(null);
  // RECORD-SAFE-1: the code a record was FINALLY saved under, when that differs from the minted one (the minted
  // one belonged to another paper). Everything the student sees (scorecard, graded sheet, detail lock, delta
  // line, downloads) reads the effective `nomen`; the DRAW stays keyed on the minted one so the paper never changes.
  const [codeOverride, setCodeOverride] = useState<{ code: string; name: string } | null>(null);
  const nomen = codeOverride ?? mintedNomen;
  const setNomen = useCallback((n: { code: string; name: string } | null) => {
    setCodeOverride(null);
    setMintedNomen(n);
  }, []);
  const adoptSavedCode = useCallback(
    (savedCode: string | undefined, current: { code: string; name: string }): { code: string; name: string } => {
      if (!savedCode || savedCode === current.code) return current;
      const next = { code: savedCode, name: nameForCode(current.name, savedCode) };
      setCodeOverride(next);
      return next;
    },
    [],
  );
  // FRESH-SET-TESTS — the served history + seed, snapshotted ONCE with the nomenclature so the
  // drawn paper never changes under the student (a later records reload must not redraw it).
  const [freshInputs, setFreshInputs] = useState<{ servedAt: ServedAt; seed: number } | null>(null);
  const [records, setRecords] = useState<SessionRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(true);
  // RECORD-SAFE-1: the code could not be checked against the student's saved papers; mintNonce retries.
  const [codeCheckFailed, setCodeCheckFailed] = useState(false);
  const [mintNonce, setMintNonce] = useState(0);
  const [drawNonce] = useState(0);

  // TS-VERSION-1: the student's sittings as last read (null = the read failed) - which Test Series paper VERSION a new sitting gets.
  const sittingRecordsRef = useRef<SessionRecord[] | null>(null);
  const loadRecords = useCallback(async () => {
    try {
      // TS-VERSION-1: alongside the (unchanged) read, whether the history could be read from the server; if not ("history unknown"),
      // the Test Series builders serve the paper's ORIGINAL version.
      const [all, readable] = await Promise.all([readPageRecords(user?.uid), cloudHistoryReadable(user?.uid)]);
      sittingRecordsRef.current = readable ? all : null;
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

  // On mount: read the cross-device records ONCE, mint the durable CT code/#NN from
  // them (mint-once, BEFORE any record is written), and populate the history rail.
  useEffect(() => {
    let live = true;
    (async () => {
      setRecordsLoading(true);
      const all = await loadRecords();
      if (!live) return;
      // RECORD-SAFE-1: the code is checked against the student's real records and saved papers before it is
      // used; a check that cannot be completed mints nothing and the page says so (with a retry).
      let nm: Awaited<ReturnType<typeof mintUniqueChapterTestNomenclature>>;
      try {
        // C12-TS-RUNNER-1: a Class 12 sitting's code (`CT-C12S-01-S1`), never a Class 10 CT code.
        nm = pc
          ? await mintUniqueC12SittingCode("chapter-test", pc.tag, pc.number, all, user).then((code) => ({ code, name: pc.title, sequence: 0 }) as Awaited<ReturnType<typeof mintUniqueChapterTestNomenclature>>)
          : await mintUniqueChapterTestNomenclature(sessionSubject, topicKey, topicName, all, user);
      } catch (error) {
        if (!(error instanceof RecordCodeCheckError)) console.warn("[ChapterTestPage] code mint failed", error);
        if (!live) return;
        setCodeCheckFailed(true);
        setRecordsLoading(false);
        return;
      }
      if (!live) return;
      setCodeCheckFailed(false);
      const seq = nm.sequence;
      const owner = servedOwner(isSignedIn ? user?.uid : null);
      const log = loadServedLog(owner);
      const scope = resolveCanonicalSlug(topicKey) || topicKey;
      setFreshInputs({
        servedAt: servedAtFor({ surface: "chapter-test", records: all, log }),
        seed: mintDrawSeed({
          owner,
          surface: "chapter-test",
          scope,
          attempt: seq + attemptsLogged(log, "chapter-test", scope),
        }),
      });
      // TS-NAV-2 (owner, 25 Nov 2026) - ONE name per paper: a NEW sitting of a series paper is named for the PAPER, in the picker's
      // words ("Real Numbers · Paper 2"), not the student's personal count ("Real Numbers · Test #3"). The code (CT-M-REAL-03) is
      // unchanged; a resumed / saved paper keeps the name it was saved with; a non-series test is unchanged. Kill switch VITE_TS_NAV2_DISABLED.
      setNomen({ code: nm.code, name: seriesTest && !tsNav2Off ? `${seriesTest.label} · Paper ${seriesTest.paper}` : nm.name });
      setRecordsLoading(false);
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, topicKey, sessionSubject, mintNonce, seriesTest?.code]);

  // BANK-SPLIT-1 PR-2 (L4): the draw reads this chapter from the per-chapter cache, so it
  // waits until the chapter chunk has loaded (the "Building your test…" state covers it).
  // C12-TS-RUNNER-1: a Class 12 test reads its own Class 12 bank (lazy, in its builder); no Class 10 chapter is loaded for it.
  const bank = useBankChapters(pc ? [] : [topicKey]);

  // TS-PIN-1 - a series paper is BUILT FROM ITS PINNED QUESTION IDS (lazy chunk), not re-drawn from the pool, so a bank edit never
  // moves it. A paper that cannot be built (no pinned entry, a failed chunk) falls back to the seeded draw below rather than a blank
  // page; VITE_TS_PIN_DISABLED restores the seeded draw outright.
  const pinKey = pc
    ? mintedNomen
      ? `${mintedNomen.code}|${pc.paperKey}`
      : null
    : seriesTest && !tsPinDisabledFor(`TS-${seriesTest.code}`) && mintedNomen && bank.ready ? `${mintedNomen.code}|${seriesTest.code}` : null;
  const [pinned, setPinned] = useState<{ key: string; drawn: DrawnChapterTest | null; missingIds: string[]; failed: boolean } | null>(null);
  useEffect(() => {
    if (!pinKey || !mintedNomen || !(seriesTest || pc)) return undefined;
    let live = true;
    const done = (drawn: DrawnChapterTest | null, missingIds: string[]) => {
      if (live) setPinned({ key: pinKey, drawn, missingIds, failed: !drawn });
    };
    if (pc) {
      // C12-TS-RUNNER-1: the pinned Class 12 test, from the product's own Class 12 bank.
      import("../lib/testSeriesC12/c12Runner")
        .then((m) =>
          m.buildC12Paper(pc.product, "chapter", pc.number, {
            worksheetId: mintChapterTestId().replace(/^ct-/, pc.worksheetIdPrefix),
            code: mintedNomen.code,
            name: mintedNomen.name,
          }),
        )
        .then((r) => done(r ? (r.drawn as DrawnChapterTest) : null, r ? r.missingIds : []))
        .catch(() => done(null, []));
      return () => {
        live = false;
      };
    }
    if (!seriesTest) return undefined;
    // TS-VERSION-1: this student's saved records + this tab's in-progress sittings (null when the records could not be read - the
    // builder then serves the paper's ORIGINAL version, never moving a paper under a student we cannot see).
    const sittingRecords = sittingRecordsRef.current;
    const versionInput = { sittings: sittingRecords ? [...sittingRecords.map((r) => r.worksheetId), ...savedCtSittingIds()] : null };
    import("../lib/testSeries/pinnedChapterTest")
      .then((m) =>
        m.buildSeriesChapterTest(`TS-${seriesTest.code}`, {
          subject: c10Subject,
          topicKey,
          topicLabel: topicName,
          grade,
          worksheetId: seriesChapterWorksheetId(mintChapterTestId(), seriesTest.topicKey, seriesTest.paper),
          code: mintedNomen.code,
          name: mintedNomen.name,
        }, versionInput),
      )
      .then((r) => done(r ? r.drawn : null, r ? r.missingIds : []))
      .catch(() => done(null, []));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinKey]);
  const pinState = pinned && pinned.key === pinKey ? pinned : null;
  const pinActive = pc ? true : !!seriesTest && !tsPinDisabledFor(`TS-${seriesTest.code}`) && !pinState?.failed;

  const draw: DrawnChapterTest | null = useMemo(() => {
    if (!mintedNomen || !bank.ready) return null;
    if (pinActive) return pinState?.drawn ?? null;
    return drawChapterTest({
      subject: c10Subject,
      topicKey,
      topicLabel: topicName,
      grade,
      worksheetId: seriesTest ? seriesChapterWorksheetId(mintChapterTestId(), seriesTest.topicKey, seriesTest.paper) : mintChapterTestId(),
      code: mintedNomen.code,
      name: mintedNomen.name,
      // FRESH-SET-TESTS — unseen questions first; seeded, never Math.random.
      seed: freshInputs?.seed,
      servedAt: freshInputs?.servedAt,
      // TEST-SERIES-1 — the fixed series paper (overrides seed + served history).
      ...(seriesTest ? { fixedSeed: chapterTestSeriesSeed(seriesTest.topicKey, seriesTest.paper) } : {}),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mintedNomen, bank.ready, subject, topicKey, grade, drawNonce, seriesTest?.code, pinActive, pinState]);

  /** FRESH-SET-TESTS — log this paper as served on this device (start / download). */
  const markServed = useCallback((p: PersistedWorksheet | null) => {
    if (!p || pc) return; // C12-TS-RUNNER-1: Class 10's served history never holds Class 12 rows
    recordServed(servedOwner(isSignedIn ? user?.uid : null), {
      surface: "chapter-test",
      scope: resolveCanonicalSlug(topicKey) || topicKey,
      ids: p.questions.map((q) => String(q.id ?? "")),
    });
  }, [isSignedIn, user?.uid, topicKey]);
  const freshLine = draw
    ? freshnessLine({
        repeats: draw.repeatCount,
        total: draw.paper.questions.length,
        hasHistory: draw.hasServedHistory,
        servedShare: draw.servedShare,
        repeatSections: draw.repeatSections,
        scopeNoun: "chapter",
        setNoun: "test",
      })
    : null;

  // TS-MORE-1: which Test Series paper a sitting was (CT-M01-3), read from its worksheet id; null for a non-series sitting.
  const seriesPaperTag = useCallback((r: { worksheetId?: string }): string | null => {
    const k = seriesKeyOfWorksheetId(r.worksheetId);
    return k && k.kind === "chapter" ? (seriesChapterTestOf(k.topicKey, k.paper)?.code ?? null) : null;
  }, []);

  const topicRecords = useMemo(() => {
    // C12-TS-RUNNER-1: "My results" of a Class 12 test = its own sittings (codes CT-C12S-01-S<k>).
    if (pc) {
      const head = `CT-C12${pc.tag}-${String(pc.number).padStart(2, "0")}-`;
      return records.filter((r) => r.surface === "chapter-test" && r.id.startsWith(head)).sort((a, b) => b.gradedAt - a.gradedAt);
    }
    const slug = resolveCanonicalSlug(topicKey);
    return records
      .filter(
        (r) =>
          r.surface === "chapter-test" &&
          r.subject === sessionSubject &&
          r.topicKeys.some((k) => resolveCanonicalSlug(k) === slug),
      )
      .sort((a, b) => b.gradedAt - a.gradedAt);
  }, [records, topicKey, sessionSubject]);
  // RESULT-LIST-BACKFILL-1: the rail's DISPLAY copy - a pre-#1802 partial whose stored payload proves the written
  // sheet was graded reads as graded (read-time only; nothing is written).
  const railRecords = useDerivedWrittenGraded(topicRecords, isSignedIn ? user?.uid : null);

  // ── Test-taking state ────────────────────────────────────────────────────────
  const [phase, setPhase] = useState<Phase>("setup");
  useScrollTopOnChange(phase); // SCROLL-TOP-1 — each phase/view opens at the top
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [currentQNumber, setCurrentQNumber] = useState(1);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  // TS-FREE-SIGNEDOUT: the signed-out visitor submitted (or ran out of time) - the sign-in card in place of the paper.
  const [signInAsk, setSignInAsk] = useState<{ timeUp: boolean } | null>(null);
  // TS-FREE-SIGNEDOUT: the kept signed-out attempt was put back on this paper after sign-in (cleared when the paper starts).
  const [signedOutRestored, setSignedOutRestored] = useState(false);
  // TS-FREE-SIGNEDOUT (review blocker): THIS sitting was started signed out - latched at Start, never re-derived from the live auth
  // state, so an account that appears mid-sitting (a sign-in in another tab) can never submit a paper its start rules never ran for.
  const signedOutLatch = useRef(false);
  const signedOutRestoreDone = useRef(false);
  // review nit 1 (PR #1897): a kept attempt back after sign-in with its time already run out - the answers are LOCKED (the time-up card
  // stands in place of the paper; the clock neither runs on nor auto-submits) and the student taps submit to get it marked.
  const [timeUpLocked, setTimeUpLocked] = useState(false);
  const timeUpLockedRef = useRef(false);
  timeUpLockedRef.current = timeUpLocked;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Results state (two-phase) ────────────────────────────────────────────────
  const [objective, setObjective] = useState<ObjectiveScore | null>(null);
  const [resultsPhase, setResultsPhase] = useState<"partial" | "full">("partial");
  // MISSING-PAGE-1 (owner rulings A): the LIVE-FIX-1 #5 "Upload all pages again" step is retired — the missing-page box uploads
  // just the missing / clearer page (only those questions are graded and merged).
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [fullResponse, setFullResponse] = useState<WorksheetGradeResponse | null>(null);
  // SHEET-HEADER-1 — when THIS fullResponse was marked (set beside it; it is only ever set from a fresh grade).
  const fullGradedAtRef = useRef<number | null>(null);
  const [grading, setGrading] = useState(false);
  /** GRADE-RESULT-COPY-1 - the grade call's transport stage; only a retry is shown. */
  const [gradeStage, setGradeStage] = useState<GradingStage | null>(null);
  const [gradeError, setGradeError] = useState<string | null>(null);
  // PAPER-WALLS-1: the upgrade sheet (Board Pass first, the Chapter Pack second) for a Basic 402 / spent trial allowance.
  const [paperWall, setPaperWall] = useState(false);
  // OFFERS-V2: the wall's buying block - this chapter's rows (Bundle, subject CBQ, Chapter Pack) under the Board Pass card.
  const paperOffers = useMemo(() => ({ kind: "chapter-test" as const, chapterSlug: resolveCanonicalSlug(topicKey) || null, chapterName: topicName }), [topicKey, topicName]);
  const [downloading, setDownloading] = useState(false);
  // LIMITS-1: the weekly download limit (dark until VITE_LIMITS_ENABLED). A paper + its solutions share one key.
  const { guard: guardDownload, wall: downloadWall } = useLimitedDownload();
  // TEST-SERIES-1 (owner ruling 18 Nov 19:31 IST) — written-answer checking and the paper download need the Test Series or the Board Pass here.
  // TS-PACK-1: a signed-in Test Series Pack owner gets through too (ownsTestSeries from /api/packs/mine).
  // MYPACKS-TS-1: three-state (checking / failed / decided); downloads also open for a PDF pack that covers this chapter.
  const c10SeriesAccess = useSeriesAccess(pc ? null : user?.uid ?? null, { kind: "chapter-test", chapterSlug: resolveCanonicalSlug(topicKey) || null });
  // C12-TS-RUNNER-1: a Class 12 paper is checked ONLY with its own product's pack (never a Board Pass or the Class 10 series).
  const c12SeriesAccess = useC12SeriesAccess(user?.uid ?? null, pc);
  const seriesAccess = pc ? c12SeriesAccess : c10SeriesAccess;
  const seriesPaperAccess = seriesAccess.canCheck;
  // LIVE-FIX-1 (live run 23 Nov 2026): on a Test Series paper the fair-use panel offers the Test Series beside its Board Pass - only
  // once access is DECIDED and the account can't check (a Board Pass holder or a Test Series owner never sees it; the panel itself
  // also draws it on a trial refusal only).
  const fairUseSeriesOffer =
    onSeries && !seriesAccess.checking && !seriesAccess.failed && !seriesAccess.canCheck ? <SeriesOfferButtons testIdPrefix="fair-use" only="test-series" showTotal /> : null;
  const seriesDownloadAccess = seriesAccess.canDownload;
  // FREE-TS-WEEKLY (owner addition 27 Nov 13:19 IST): a Test Series paper is view-only for Basic / trial / signed out; tapping Download
  // (the paper or its solutions) opens the Test Series + Board Pass offer instead of hiding the button. Kill switch VITE_FREE_TS_WEEKLY_DISABLED.
  const [dlPaywall, setDlPaywall] = useState(false);
  const dlPaywallOn = downloadPaywallOn() && onSeries && !seriesDownloadAccess && !seriesAccess.checking;
  const openDlPaywall = useCallback(() => setDlPaywall(true), []);
  // FAIRUSE-TS-OWNER-1: the trial paper wall is never drawn for a Board Pass holder, nor for a Test Series owner on a series
  // paper (the server mints both without the trial limit). `seriesPaper` is decided by the caller (this page's URL, or the saved
  // paper's worksheetId on the continue path). Kill switch VITE_FAIRUSE_TS_OWNER_EXEMPT_DISABLED.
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
  // FAIRUSE-TS-OWNER-1: a Test Series owner's series paper never downloads against the weekly count (limits.cjs), and a Board Pass
  // holder is not metered - so the LIMITS-1 "first download is free" chip is not theirs to read.
  const hideDownloadChip = !tsOwnerWallExemptDisabled() && (paidPremium || (onSeries && seriesAccess.ownsSeries));
  // TEST-SERIES-1 (owner 19:44 IST): one test in total for free / trial; the scorecard's tutor entry is Board Pass only.
  const boardPassHolder = useBoardPassHolder();
  const [startWall, setStartWall] = useState(false);
  const [tutorWall, setTutorWall] = useState(false);
  // AWAIT-1-PAPERS — the paper just downloaded (the confirmation card) and a downloaded paper
  // re-opened for its Section A picks.
  const [downloadedNote, setDownloadedNote] = useState<{ code: string; name: string } | null>(null);
  const [pickPaper, setPickPaper] = useState<ChapterTestPaperSnapshot | null>(null);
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
  // CT-RESUME-2: a daily-paper-limit refusal, shown right under the button that was tapped.
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  // `openStored` is declared further down; the picks guard reaches it through this ref.
  const openStoredRef = useRef<((record: SessionRecord) => Promise<void>) | null>(null);
  const [reopen, setReopen] = useState<{
    record: SessionRecord;
    response: WorksheetGradeResponse | null;
    awaitingDetail?: string;
    /** PAPER-REBUILD-1 (D102): the paper lookup already failed, so the modal offers no upload action. */
    noPaper?: boolean;
    /** REVIEW NIT4: this paper's saved copy is there, so "Upload all pages again" can open its upload step (else no button). */
    canAddPages?: boolean;
    /** MARK-ON-PHOTO-2: that saved copy's paper and chapter (only with canAddPages), so a question can be marked on its photo. */
    paper?: PersistedWorksheet;
    topicKey?: string;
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
  // REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — a paper submitted with NO sheet uploaded: the written questions the student
  // revealed, as the saved partial result of THIS paper (null = none revealed; the partial result is then built as before).
  const [partialRevealed, setPartialRevealed] = useState<{ worksheetId: string; response: WorksheetGradeResponse } | null>(null);
  // The result a mark belongs to: leaving it (another paper, another phase, the re-open closed) drops a reply still in flight
  // from the screen (the grade itself is real and is still saved).
  const markSeq = useRef(0);

  // TUTOR-RETURN-SHEET-1 - the restored card's graded-sheet download (the page re-mounted on the
  // tutor trip, so the live paper is gone: the sheet is rebuilt from the stored payload + the
  // record's bank ids). Offered only when something was graded and the detail lock is open.
  const [reopenDownloading, setReopenDownloading] = useState(false);
  // C12-STORED-SHEET-1 (review must-fix) - this page's download access is for ITS chapter; ?review=<id> can reopen another chapter's
  // test, which gets no graded sheet or answer key here. A Class 12 page reads only its own sittings.
  const reopenDownloadAccess = seriesDownloadAccess && !!reopen && (!!pc || topicRecords.some((r) => r.id === reopen.record.id));
  const reopenSheetOpen =
    useDetailLock(
      reopen ? { kind: "chapter-test", resultKey: reopen.record.id, worksheetId: reopen.record.worksheetId } : undefined,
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
      if (!(await guardDownload("chapter-test", paper.worksheetId, chapterCover(topicKey)))) return;
      await exportWorksheetPdf(paper, "answers", reopen.record.id);
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1, as the live download
    } finally {
      setReopenDownloading(false);
    }
  }, [reopen, reopenDownloading, reopenDownloadAccess, guardDownload, topicKey]);

  // GRADING-JOBS-1 J2 — a background grade of this chapter's test survives a reload: the paper,
  // its frozen objective score and its code are stored WITH the job (the answers were already
  // cleared at submit), and the page re-opens the upload step on that paper and resumes the poll.
  const jobUi = useGradingJob();
  const jobStore = useMemo(() => sessionJobStore(`chapter-test:${topicKey}`), [topicKey]);
  // GRADING-SO-FAR-1 (review N4): read the job store once per progress update, not on every render.
  const jobSavedToAccount = useMemo(() => !!jobUi.progress && jobSavesToAccount(jobStore), [jobUi.progress, jobStore]);
  const [resumedCt, setResumedCt] = useState<ChapterTestJobContext | null>(null);
  const [resumePending, setResumePending] = useState(false);
  const lastUploadRef = useRef<AnswerSheetUpload | null>(null);
  // CT-RELOAD-1 — the paper of an in-progress attempt, restored after a reload (see below).
  const [restoredPaper, setRestoredPaper] = useState<PersistedWorksheet | null>(null);
  const paper = resumedCt?.paper ?? restoredPaper ?? draw?.paper ?? null;
  useActiveTime(paper?.worksheetId ?? null);
  // TS-FREE-CHECK-1 (owner ruling 23 Nov 2026): a free / trial account's ONE free test includes written-answer checking on a Test
  // Series paper - this paper's key (the sitting's, else the series paper opened) against the server's free-test pin + the
  // one-test rule's records. The SERVER pins the free paper and refuses every other one; this only decides what the page SHOWS.
  const freeTestPaperKey = pc ? pc.paperKey : seriesPaperKeyOfWorksheetId(paper?.worksheetId) ?? (seriesTest ? `TS-${seriesTest.code}` : null);
  const freeWritten = isSignedIn && (pc ? c12FreeWritten(seriesAccess, pc.paperKey, records) : seriesFreeTestWritten(seriesAccess, freeTestPaperKey, records));
  // CT-RESUME-2 — the start screen describes the paper the student will actually sit: the SAVED
  // paper when one is being offered for resume (its counts, marks, sections and CBQ share), else
  // this visit's fresh draw. Never the hidden new draw behind a resume.
  const shownFacts: ChapterTestPaperFacts | null = useMemo(() => {
    if (restoredPaper) return bank.ready ? describeChapterTestPaper(restoredPaper) : null;
    if (!draw) return null;
    return {
      questionCount: draw.paper.questions.length,
      totalMarks: draw.totalMarks,
      blueprint: draw.blueprint,
      cbqMarks: draw.cbqMarks,
      cbqTarget: draw.cbqTarget,
      cbqShortfall: draw.cbqShortfall,
      plainMcqMarks: draw.plainMcqMarks,
      constructedMarks: draw.constructedMarks,
    };
  }, [restoredPaper, bank.ready, draw]);
  const timeLimitSeconds = useMemo(() => Math.max(15, Math.round((paper?.totalMarks ?? 40) * 1.2)) * 60, [paper]);
  // TS-FREE-PICKER (review nit, #1897): a kept or saved sitting is back on the start screen with its time ALREADY run out. The "Timed"
  // switch is locked on then - switching the clock off there would reopen a past-time paper editable.
  const keptTimeUp = (signedOutRestored || !!restoredPaper) && timerEnabled && elapsed >= timeLimitSeconds;
  // TS-MORE-1: a series paper 2..5 saves under its STABLE paper code (ts.CT-M01-3), never the chapter's attempt counter: that counter
  // moves on whenever any other sitting is saved, which would strand (and the cleanup below would delete) a paper in progress. Paper 1
  // and non-series sittings keep exactly today's key (the attempt code), so sittings already in progress still resume.
  const progressKey = nomen
    ? seriesTest && seriesTest.paper > 1
      ? `lazytopper.ct.progress.ts.${seriesTest.code}`
      : `lazytopper.ct.progress.${nomen.code}`
    : null;

  /** TS-FREE-SIGNEDOUT: a saved signed-out sitting (its in-tab autosave) -> the kept signed-out attempt, unless one is already kept. */
  const keepSignedOutSitting = (saved: unknown) => {
    const v = saved as { paper?: { questions?: Array<{ id?: unknown }> }; answers?: Record<number, string>; flags?: number[]; elapsed?: number; currentQNumber?: number; timerEnabled?: boolean } | null;
    const ids = paperQuestionIds(v?.paper && Array.isArray(v.paper.questions) ? { questions: v.paper.questions } : null);
    if (!ids.length || readSignedOutAttempt("chapter-test", ids)) return;
    saveSignedOutAttempt({
      surface: "chapter-test",
      path: location.pathname + location.search,
      ids,
      answers: v?.answers ?? {},
      flags: Array.isArray(v?.flags) ? v.flags : [],
      currentQNumber: Number(v?.currentQNumber) || 1,
      elapsedMs: (Number(v?.elapsed) || 0) * 1000,
      ...(typeof v?.timerEnabled === "boolean" ? { timerEnabled: v.timerEnabled } : {}),
    });
  };

  // Autosave restore (honest "✓ saved") — CT-RELOAD-1. A reload mid-test used to land on the
  // setup screen with a NEW draw and then restore the saved answers (keyed by question NUMBER)
  // onto it, so answers landed on the wrong questions. The in-progress attempt now saves ITS
  // paper (ids, order, text) beside the answers, and a reload restores exactly that paper with its
  // answers, offered as "Resume your test" on the start screen — the Full Mock resume model (an
  // explicit resume, never an automatic jump, and never counted as a new start). A saved
  // entry without its paper (written before this fix) is dropped: its answers belong to a
  // paper that no longer exists on this page, and guessing would put them on the wrong rows.
  useEffect(() => {
    if (!progressKey || typeof window === "undefined") return;
    try {
      // CT-RESUME-2: an older in-progress entry for THIS route under another test code (its
      // number moved on since) can never be resumed here; drop it, so the daily paper gate
      // never treats this visit as a resume of a paper this page will not offer.
      const route = paperRouteKey(location.pathname, location.search);
      // A series paper 2..5 has a stable key of its own: there is no moved-on code to clean up, and nothing here may delete a sitting.
      const stableKey = !!seriesTest && seriesTest.paper > 1;
      for (let i = stableKey ? -1 : window.sessionStorage.length - 1; i >= 0; i -= 1) {
        const key = window.sessionStorage.key(i);
        if (!key || key === progressKey || !key.startsWith(CT_PROGRESS_PREFIX)) continue;
        try {
          const other = JSON.parse(window.sessionStorage.getItem(key) || "null") as { route?: unknown; signedOut?: unknown } | null;
          if (other && typeof other.route === "string" && paperRouteKey(other.route) === route) {
            // TS-FREE-SIGNEDOUT: a signed-out sitting of this paper is KEPT (as the signed-out attempt), never thrown away here.
            if (isSignedIn && other.signedOut === true) keepSignedOutSitting(other);
            window.sessionStorage.removeItem(key);
          }
        } catch {
          /* leave an unreadable entry alone */
        }
      }
      const raw = window.sessionStorage.getItem(progressKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        answers?: Record<number, string>;
        flags?: number[];
        elapsed?: number;
        currentQNumber?: number;
        timerEnabled?: boolean;
        paper?: PersistedWorksheet;
      };
      const sp = saved.paper;
      if (!sp || !Array.isArray(sp.questions) || sp.questions.length === 0 || typeof sp.worksheetId !== "string") {
        window.sessionStorage.removeItem(progressKey);
        return;
      }
      // TS-FREE-SIGNEDOUT (review blocker): signed in, a sitting started SIGNED OUT is never resumed around the start rules - it becomes
      // the kept signed-out attempt (put back on the paper below), and Start then runs the signed-in rules.
      if (isSignedIn && (saved as { signedOut?: unknown }).signedOut === true) {
        keepSignedOutSitting(saved);
        window.sessionStorage.removeItem(progressKey);
        return;
      }
      setRestoredPaper(sp);
      setAnswers(saved.answers ?? {});
      setFlags(new Set(Array.isArray(saved.flags) ? saved.flags : []));
      if (typeof saved.elapsed === "number") setElapsed(saved.elapsed);
      if (typeof saved.timerEnabled === "boolean") setTimerEnabled(saved.timerEnabled);
      const qn = Number(saved.currentQNumber);
      setCurrentQNumber(sp.questions.some((q) => q.qNumber === qn) ? qn : 1);
    } catch {
      /* best-effort */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressKey, location.pathname, location.search, seriesTest?.code, isSignedIn]);

  // Autosave write while taking — the paper rides along so a reload restores THIS paper.
  useEffect(() => {
    if (phase !== "taking" || !progressKey || !paper || typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(
        progressKey,
        // CT-RESUME-2: `route` lets the daily paper gate (MockViewGate) recognise a reload of THIS
        // chapter's saved paper as a resume — not a new paper (lib/papers/resumablePaper).
        // TS-FREE-SIGNEDOUT: `signedOut` marks a sitting started signed out (a signed-in page converts it, never resumes it).
        JSON.stringify({ answers, flags: [...flags], elapsed, currentQNumber, timerEnabled, paper, route: paperRouteKey(location.pathname, location.search), ...(signedOutLatch.current ? { signedOut: true } : {}) }),
      );
    } catch {
      /* quota — best-effort */
    }
  }, [answers, flags, elapsed, currentQNumber, timerEnabled, phase, progressKey, paper, location.pathname, location.search]);

  const objectiveQs = useMemo(() => (paper ? objectiveQuestions(paper) : []), [paper]);
  const subjectiveQs = useMemo(() => (paper ? subjectiveQuestions(paper) : []), [paper]);
  // TS-ANALYSIS-1 (feature 2) — time on screen per question while the test is being taken (device-local).
  useQuestionTimes(paper?.worksheetId ?? null, phase === "taking", currentQNumber);

  const unansweredObjective = objectiveQs.filter((q) => !(answers[q.qNumber] && answers[q.qNumber] !== "")).length;

  // RECORD-SAFE-1 (D): a record that had to move to a free code takes the page and the saved paper copy with it.
  const moveCtPaper = useCallback(
    (from: { code: string; name: string }, to: string, p: PersistedWorksheet, obj: ObjectiveScore) => {
      const eff = adoptSavedCode(to, from);
      saveChapterTestPaper(user, { code: eff.code, name: eff.name, subject, topicKey, paper: p, objective: obj });
      deleteChapterTestPaper(user, from.code, p.worksheetId);
    },
    [adoptSavedCode, user, subject, topicKey],
  );
  const relocRef = useRef<{ paper: PersistedWorksheet | null; nomen: { code: string; name: string } | null; objective: ObjectiveScore | null }>({ paper: null, nomen: null, objective: null });
  relocRef.current = { paper, nomen, objective };
  useEffect(
    () =>
      onRecordRelocated((_from, to, worksheetId) => {
        const { paper: p, nomen: cur, objective: obj } = relocRef.current;
        if (!p || !cur || !obj || p.worksheetId !== worksheetId || cur.code === to) return;
        moveCtPaper(cur, to, p, obj);
      }),
    [moveCtPaper],
  );

  // ── Submit → partial ─────────────────────────────────────────────────────────
  const finishToPartial = useCallback(() => {
    if (!paper || !nomen) return;
    if (timerRef.current) clearInterval(timerRef.current);
    // TS-FREE-SIGNEDOUT: signed out, a submit marks NOTHING and writes nothing - the attempt is kept in this tab and the visitor is
    // asked to sign in to get it marked (the signed-in submit below then runs unchanged).
    if (signedOutLatch.current) {
      // An account appeared mid-sitting: back to the start screen with the answers kept (the signed-in start rules run first).
      if (isSignedIn) {
        bounceRef.current();
        return;
      }
      saveSignedOutAttempt({
        surface: "chapter-test",
        path: location.pathname + location.search,
        ids: paperQuestionIds(paper),
        answers,
        flags: [...flags],
        currentQNumber,
        elapsedMs: elapsed * 1000,
        timerEnabled,
      });
      setSignInAsk({ timeUp: timerEnabled && elapsed + 1 >= timeLimitSeconds });
      return;
    }
    const obj = scoreObjectiveSection(objectiveQs, answers);
    setObjective(obj);
    const partialResponse = buildChapterTestResponse({
      paper,
      objective: obj,
      subjectiveQuestions: subjectiveQs,
      subjectiveResponse: null,
    });
    const submitted = nomen;
    // RECORD-SAFE-1: the partial record and the paper copy are written NOW, under the requested code, with no wait on
    // any cloud read (as before). If that code turns out to belong to another paper, the cloud write saves it under a
    // free code and onRecordRelocated moves the page + the paper copy to it.
    const wrote = writeChapterTestPartialRecord({
      user,
      paper,
      code: submitted.code,
      subject: sessionSubject,
      topicKey,
      response: partialResponse,
    });
    // PENDING-UPLOAD-1: keep the SAME paper + frozen objective so "Upload later" can come
    // back to it, on this device or any other signed-in one (text only, never an image).
    saveChapterTestPaper(user, {
      code: submitted.code,
      name: submitted.name,
      subject,
      topicKey,
      paper,
      objective: obj,
    });
    // the device mirror may already have moved the record to a free code: follow it
    void wrote.then((savedCode) => {
      if (savedCode && savedCode !== submitted.code) moveCtPaper(submitted, savedCode, paper, obj);
    });
    if (progressKey && typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(progressKey);
      } catch {
        /* best-effort */
      }
    }
    // TS-FREE-PICKER (review nit, #1897): submitted - the time-up lock has done its job; the next sitting starts unlocked.
    setTimeUpLocked(false);
    setPartialRevealed(null);
    setResultsPhase("partial");
    setScorecardOpen(true);
    setPhase("results");
    void loadRecords();
  }, [paper, nomen, objectiveQs, subjectiveQs, answers, user, sessionSubject, subject, topicKey, progressKey, loadRecords, moveCtPaper, isSignedIn, location.pathname, location.search, flags, currentQNumber, elapsed, timerEnabled, timeLimitSeconds]);

  /** TS-FREE-SIGNEDOUT (review blocker): the signed-out sitting ends when an account appears - its answers are kept for this paper
   *  and the page returns to its start screen, where Start runs the signed-in rules (one free test, fair use) before anything is marked. */
  const bounceRef = useRef<() => void>(() => {});
  bounceRef.current = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (paper) {
      saveSignedOutAttempt({
        surface: "chapter-test",
        path: location.pathname + location.search,
        ids: paperQuestionIds(paper),
        answers,
        flags: [...flags],
        currentQNumber,
        elapsedMs: elapsed * 1000,
        timerEnabled,
      });
    }
    if (progressKey && typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(progressKey);
      } catch {
        /* best-effort */
      }
    }
    signedOutLatch.current = false;
    signedOutRestoreDone.current = false;
    setSignInAsk(null);
    setShowConfirm(false);
    setRestoredPaper(null);
    setPhase("setup");
  };
  useEffect(() => {
    if (isSignedIn && signedOutLatch.current && phase === "taking") bounceRef.current();
  }, [isSignedIn, phase]);

  /** TS-FREE-SIGNEDOUT: "Sign in to get my answers marked" - the kept attempt goes with the visitor; the in-tab autosave of this signed-out
   *  sitting is dropped so the signed-in page never resumes it around its own start rules. */
  const goSignInToMark = useCallback(() => {
    if (progressKey && typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(progressKey);
      } catch {
        /* best-effort */
      }
    }
    navigate(signInToMarkPath(location.pathname, location.search));
  }, [progressKey, navigate, location.pathname, location.search]);

  // Keep a LIVE ref to the latest finishToPartial so the timer's auto-submit scores
  // with CURRENT answers — the interval effect must NOT re-subscribe on every keystroke
  // (that would reset the clock), so it can't close over finishToPartial directly.
  const finishRef = useRef(finishToPartial);
  useEffect(() => {
    finishRef.current = finishToPartial;
  }, [finishToPartial]);

  // Timer.
  useEffect(() => {
    if (phase !== "taking" || signInAsk || timeUpLocked) return;
    timerRef.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 1;
        if (timerEnabled && next >= timeLimitSeconds) {
          // Time up → auto-submit (like a real exam), once, with current answers.
          if (timerRef.current) clearInterval(timerRef.current);
          setTimeout(() => finishRef.current(), 0);
        }
        return next;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timerEnabled, timeLimitSeconds, signInAsk, timeUpLocked]);

  // TS-FREE-SIGNEDOUT: back from sign-in - the attempt kept for THIS paper (same question ids) goes back on it, once. Nothing starts:
  // Start runs the signed-in start rules unchanged (one free test, fair use, the server's free-test state), and a refused start shows
  // the existing wall. An account's own saved sitting (restoredPaper) wins.
  useEffect(() => {
    if (!(isSignedIn ? onSeries : signedOutSitting) || tsFreeSignedOutDisabled() || signedOutRestoreDone.current || restoredPaper || phase !== "setup" || !draw) return;
    const kept = readSignedOutAttempt("chapter-test", paperQuestionIds(draw.paper));
    if (!kept) return;
    signedOutRestoreDone.current = true;
    setAnswers(kept.answers);
    setFlags(new Set(kept.flags));
    setElapsed(Math.round(kept.elapsedMs / 1000));
    if (typeof kept.timerEnabled === "boolean") setTimerEnabled(kept.timerEnabled);
    setSignedOutRestored(true);
  }, [isSignedIn, onSeries, signedOutSitting, restoredPaper, phase, draw]);

  // CT-KATEX-2 (LOW-END-1 L6/R6): the start screen shows no maths, so KaTeX is fetched on
  // the student's FIRST INTERACTION with it (pointerdown / touchstart / keydown / scroll —
  // passive, once), never by load, idle or a timer. On a budget phone (profile A) both a
  // mount-time fetch and a load+idle prefetch landed before the start screen was usable.
  // `startTest` below AWAITS it (starting it if no interaction did), so the first question
  // paints with KaTeX, never a plain-text swap.
  const katexAskedRef = useRef(false);
  useEffect(() => {
    if (phase !== "setup" || katexAskedRef.current || typeof window === "undefined") return;
    const events = ["pointerdown", "touchstart", "keydown", "scroll"] as const;
    const opts: AddEventListenerOptions = { capture: true, passive: true };
    const disarm = () => events.forEach((e) => window.removeEventListener(e, onFirst, opts));
    function onFirst() {
      disarm();
      if (katexAskedRef.current) return;
      katexAskedRef.current = true;
      loadKatex().catch(() => {
        /* Start (or MathText) fetches it again */
      });
    }
    events.forEach((e) => window.addEventListener(e, onFirst, opts));
    return disarm;
  }, [phase]);

  const [starting, setStarting] = useState(false);
  const startTest = useCallback(async () => {
    // TEST-SERIES-1 (owner 19:44 IST): a free / trial account takes ONE test in total; signed out signs in first.
    // LIVE-FIX-1 (live run 23 Nov 2026): decided BEFORE the daily fair-use check - a trial account that has used its one free
    // test is told THAT, with the Test Series AND the Board Pass, not the fair-use limit with the Board Pass alone.
    const startDecision = seriesStartDecision({ entitled: seriesPaperAccess, signedIn: isSignedIn, testsTaken: countTestsTaken(records), weeklyOpens: !freeTsWeeklyDisabled() && onSeries });
    if (startDecision === "upgrade" && seriesAccess.checking) {
      setLimitNotice(ACCESS_CHECKING_LINE);
      return;
    }
    if (startDecision === "sign-in" && signedOutSitting) {
      // TS-FREE-SIGNEDOUT: the paper opens signed out - no fair-use read, no ownership read, nothing served or recorded. The
      // day's paper view is the device's own count (MockViewGate), as for any signed-out paper; a kept sitting is a resume.
      if (!signedOutRestored && !claimNewPaperView(location.pathname, null, false, location.search)) {
        setLimitNotice(NEW_PAPER_LIMIT_LINE);
        return;
      }
      setStarting(true);
      try {
        await loadKatex();
      } catch {
        /* MathText fetches it again when a question needs it */
      }
      setStarting(false);
      signedOutLatch.current = true;
      setTimeUpLocked(false);
      setSignedOutRestored(false);
      // review nit (a): the kept time had already run out -> straight to the sign-in card (nothing is marked signed out)
      setSignInAsk(signedOutRestored && timerEnabled && elapsed >= timeLimitSeconds ? { timeUp: true } : null);
      setPhase("taking");
      setCurrentQNumber(1);
      trackUxEvent("chapter_test_start", "ChapterTestPage", { topicKey, subject, signedOut: true });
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
    // FAIR-USE-UI-1 (UI3): today's chapter test already used -> the panel, not the paper. FAIRUSE-TS-OWNER-1 (resolves
    // [FU-FAIRUSE-TS-OWNER-EXEMPT]): the server now mints a trial Test Series owner's series paper and a Board Pass holder's paper
    // without the trial limit, so neither is walled here; while ownership is unknown the page waits.
    const wall = wallVerdictFor(onSeries);
    if (wall === "wait") {
      setLimitNotice(ACCESS_CHECKING_LINE);
      return;
    }
    if (wall === "unconfirmed") {
      setStartWall(true);
      return;
    }
    // C12-TS-RUNNER-1: Class 10's weekly paper limit is not a Class 12 paper's (the server decides a Class 12 check by its product).
    if (!pc && wall !== "exempt" && fairUse.blockPaperStart()) return;
    // CT-RESUME-2: starting a paper is a NEW paper. A visit the daily gate let through uncounted
    // (it looked like a resume) is counted now — or refused at today's limit.
    if (!claimNewPaperView(location.pathname, user?.uid ?? null, isPremium || (seriesAccess.ownsSeries && onSeries), location.search)) {
      setLimitNotice(NEW_PAPER_LIMIT_LINE);
      return;
    }
    // LOW-END-1 R6 / CT-KATEX-2: the first question renders KaTeX on its FIRST paint. Usually
    // already in flight (the first interaction started it — pressing Start is one); if not,
    // this starts it. A failed fetch still starts the paper — MathText then retries.
    setStarting(true);
    try {
      await loadKatex();
    } catch {
      /* MathText fetches it again when a question needs it */
    }
    setStarting(false);
    markServed(paper);
    // TS-FREE-SIGNEDOUT: the kept signed-out attempt is now this sitting (the in-tab autosave takes over).
    signedOutLatch.current = false;
    setTimeUpLocked(false);
    if (signedOutRestored) {
      clearSignedOutAttempt();
      setSignedOutRestored(false);
      // review nit 1: the kept time had already run out - the answers are locked and the paper opens at its submit step (the time-up
      // card); no instant auto-submit, and the clock is NOT switched off (that let answers be changed past time).
      if (timerEnabled && elapsed >= timeLimitSeconds) {
        setShowConfirm(false);
        setTimeUpLocked(true);
      }
    }
    setPhase("taking");
    setCurrentQNumber(1);
    trackUxEvent("chapter_test_start", "ChapterTestPage", { topicKey, subject });
  }, [topicKey, subject, fairUse.blockPaperStart, wallVerdictFor, markServed, paper, location.pathname, location.search, user?.uid, isPremium, seriesPaperAccess, seriesAccess.checking, seriesAccess.ownsSeries, seriesTest, isSignedIn, records, navigate, signedOutSitting, signedOutRestored, timerEnabled, elapsed, timeLimitSeconds]);

  // CT-RELOAD-1 — continue the restored paper where it was left. A resume, not a new start:
  // never re-counted against the fair-use allowance.
  const resumeTest = useCallback(async () => {
    if (!restoredPaper) return;
    setStarting(true);
    try {
      await loadKatex();
    } catch {
      /* MathText fetches it again when a question needs it */
    }
    setStarting(false);
    // TS-FREE-SIGNEDOUT: a signed-out reload of a signed-out sitting stays signed out (latched); time already up -> the sign-in card.
    signedOutLatch.current = signedOutSitting;
    setTimeUpLocked(false);
    // TS-FREE-PICKER (review nit, #1897): signed in, a saved sitting whose time had already run out (a reload on the time-up card, or
    // a timed paper left past its time) opens straight into the time-up lock - the answers as saved, submit only. It used to open
    // the paper editable until the clock's next tick auto-submitted it (~1 s).
    if (!signedOutSitting && timerEnabled && elapsed >= timeLimitSeconds) {
      setShowConfirm(false);
      setTimeUpLocked(true);
    }
    if (signedOutSitting && timerEnabled && elapsed >= timeLimitSeconds) {
      saveSignedOutAttempt({
        surface: "chapter-test",
        path: location.pathname + location.search,
        ids: paperQuestionIds(restoredPaper),
        answers,
        flags: [...flags],
        currentQNumber,
        elapsedMs: elapsed * 1000,
        timerEnabled,
      });
      setSignInAsk({ timeUp: true });
    }
    setPhase("taking");
  }, [restoredPaper, signedOutSitting, timerEnabled, elapsed, timeLimitSeconds, location.pathname, location.search, answers, flags, currentQNumber]);
  /** Drop the restored attempt (unsubmitted, nothing graded) and show this visit's fresh draw. */
  const discardRestored = useCallback(() => {
    // CT-RESUME-2: this visit was let through as a RESUME (not counted). A new paper instead is
    // counted now — or refused when today's papers are used up (the saved test stays).
    if (!claimNewPaperView(location.pathname, user?.uid ?? null, isPremium, location.search)) {
      setLimitNotice(NEW_PAPER_LIMIT_SAVED_LINE);
      return;
    }
    if (progressKey && typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(progressKey);
      } catch {
        /* best-effort */
      }
    }
    setRestoredPaper(null);
    setAnswers({});
    setFlags(new Set());
    setElapsed(0);
    setCurrentQNumber(1);
  }, [progressKey, location.pathname, user?.uid, isPremium]);

  const pickOption = useCallback((qNumber: number, optionText: string) => {
    // review nit 1: past time on a kept attempt, the answers are locked (belt and braces - the paper is not rendered then).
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

  // ── Upload → full ────────────────────────────────────────────────────────────
  const handleGrade = useCallback(
    async (
      upload: AnswerSheetUpload,
      mode: { resume?: boolean; continueFrom?: GradingJobInterruptedError } = {},
    ) => {
      if (!paper || !nomen || !objective || grading) return;
      setGrading(true);
      setGradeStage(null);
      setGradeError(null);
      fairUse.clearLimit();
      if (!mode.resume) lastUploadRef.current = upload;
      if (!mode.continueFrom) jobUi.reset();
      try {
        const context: ChapterTestJobContext = { paper, objective, code: nomen.code, name: nomen.name };
        const outcome = await gradeChapterTestUpload({
          user,
          paper,
          code: nomen.code,
          subject: sessionSubject,
          topicKey,
          objective,
          subjectiveQuestions: subjectiveQs,
          upload,
          onStage: setGradeStage,
          job: {
            store: jobStore,
            paperKey: paper.worksheetId,
            context,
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
          // Fully graded: the record + per-question payload are the durable copy now.
          const gradedAs = adoptSavedCode(outcome.savedCode, nomen);
          // LIVE-FIX-1 #5: a paper with answers not found on the pages keeps its copy - "Upload all pages again" re-opens its upload step.
          if (outcome.response.pendingCount === 0 && paperMissingSummary(outcome.response.results) === null) {
            // only THIS paper's saved copy (by identity), under the code it was saved under and the one it was graded as
            deleteChapterTestPaper(user, nomen.code, paper.worksheetId);
            if (gradedAs.code !== nomen.code) deleteChapterTestPaper(user, gradedAs.code, paper.worksheetId);
          }
          trackUxEvent("chapter_test_complete", "ChapterTestPage", {
            topicKey,
            score: `${outcome.response.gradedMarksAwarded}/${outcome.response.gradedMarksTotal}`,
          });
          void loadRecords();
        }
      } catch (err) {
        // J2 §6: an interrupted background grade keeps its marked rows and offers the rest back.
        if (jobUi.captureInterrupted(err)) {
          // GRADE-INTERRUPT-1: ...and the paper STILL gets its scorecard, graded-sheet download and re-upload offer for the questions
          // that were marked, whether or not the upload is still in this page's memory (the server saved the same paper as "partial").
          const sub = interruptedSubjectiveResponse(paper.worksheetId, err);
          if (sub) {
            const response = chapterTestFinalResponse({ paper, objective, subjectiveQuestions: subjectiveQs, subjectiveResponse: sub });
            saveWorksheetGrade(paper.worksheetId, response);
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
    [paper, nomen, objective, grading, user, sessionSubject, topicKey, subjectiveQs, loadRecords, jobStore, jobUi.reset, jobUi.onProgress, jobUi.captureInterrupted, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal, adoptSavedCode],
  );

  // J2 — resume after a reload. Once the durable records have loaded (so the mount effect has
  // set its own code), re-open the stored paper on the upload step and poll the stored job.
  const resumeCheckedRef = useRef(false);
  useEffect(() => {
    if (resumeCheckedRef.current || recordsLoading || !nomen) return;
    resumeCheckedRef.current = true;
    const rec = resumableJob(jobStore);
    const ctx = rec ? readChapterTestJobContext(rec.context) : null;
    if (!rec || !ctx || ctx.paper.worksheetId !== rec.paperKey) return;
    setResumedCt(ctx);
    setObjective(ctx.objective);
    setResultsPhase("partial");
    setScorecardOpen(false);
    setPhase("results");
    setResumePending(true);
  }, [recordsLoading, nomen, jobStore]);
  // The resumed paper keeps ITS code, whatever the mount effect minted meanwhile.
  useEffect(() => {
    if (resumedCt && nomen && nomen.code !== resumedCt.code) setNomen({ code: resumedCt.code, name: resumedCt.name });
  }, [resumedCt, nomen]);
  useEffect(() => {
    if (!resumePending || !resumedCt || !objective || nomen?.code !== resumedCt.code || paper !== resumedCt.paper) return;
    setResumePending(false);
    void handleGrade({ imageBase64: "", imageMimeType: "application/pdf" }, { resume: true });
  }, [resumePending, resumedCt, objective, nomen, paper, handleGrade]);

  // ── Downloads ────────────────────────────────────────────────────────────────
  const downloadTest = useCallback(async () => {
    if (!paper || !nomen || downloading || !seriesDownloadAccess) return;
    // CT-RESUME-2: downloading THIS visit's draw is a new paper (the saved paper on offer is not).
    if (!restoredPaper && !claimNewPaperView(location.pathname, user?.uid ?? null, isPremium || (seriesAccess.ownsSeries && onSeries), location.search)) {
      setLimitNotice(NEW_PAPER_LIMIT_LINE);
      return;
    }
    setDownloading(true); // busy BEFORE the guard: it can take a moment, and a second tap must do nothing
    setPdfError(null);
    if (!(await guardDownload("chapter-test", paper.worksheetId, chapterCover(topicKey)))) {
      setDownloading(false);
      return;
    }
    let exported = false;
    try {
      await exportWorksheetPdf(paper, "questions", nomen.code);
      exported = true;
      markServed(paper);
      // AWAIT-1-PAPERS: the downloaded paper is kept under the code PRINTED on it — a
      // pending-upload record (nothing graded) + the paper with no Section A result yet — so
      // "Upload" can come back to THIS paper. Signed out: export only (the note says so).
      setDownloadedNote({ code: nomen.code, name: nomen.name });
      if (isSignedIn) {
        const dlPaper = paper;
        const dl = { code: nomen.code, name: nomen.name };
        void recordPaperDownload({
          user,
          code: dl.code,
          paper: dlPaper,
          buildRecord: (response, uid) =>
            buildChapterTestSessionRecord({ paper: dlPaper, code: dl.code, subject: sessionSubject, topicKey, response, uid }),
          saveSnapshot: () =>
            saveChapterTestPaper(user, {
              code: dl.code,
              name: dl.name,
              subject,
              topicKey,
              paper: dlPaper,
              objective: null,
              downloaded: true,
            }),
        })
          .then((outcome) => {
            if (outcome === "written") void loadRecords();
          })
          .catch(() => {
            /* best-effort: the PDF is already downloaded */
          });
      }
    } catch (pdfErr) {
      // PDF-BANDS-1: honest, never a silent no-op (the bookkeeping after a saved PDF stays best-effort)
      if (!exported) setPdfError(pdfFailedLineFor(pdfErr));
    } finally {
      setDownloading(false);
    }
  }, [paper, nomen, downloading, isSignedIn, user, sessionSubject, subject, topicKey, loadRecords, markServed, restoredPaper, location.pathname, isPremium, guardDownload, seriesDownloadAccess, seriesAccess.ownsSeries, seriesTest]);

  // AWAIT-1-PAPERS (owner ruling, option a): a downloaded paper's Section A was answered on
  // paper. The student taps those picks in; the EXISTING scorer scores them (0-or-full), and
  // from here the paper is exactly an in-app submitted test: the same partial record + paper
  // copy `finishToPartial` writes, then the existing upload step. No grader change.
  const continueFromPicks = useCallback(
    async (picks: Record<number, string>) => {
      const p = pickPaper;
      if (!p) return;
      // Server first: if this paper was already continued (Section A entered, or graded) on
      // another device, write NOTHING here — say so and open its current state instead.
      const status = await readPaperRecordStatus(user, p.code);
      if (!picksMayContinue(status)) {
        if (status === "unknown") {
          setPaperNotice(STATUS_UNKNOWN_LINE);
          return;
        }
        setPaperNotice(CONTINUED_ELSEWHERE_LINE);
        setPickPaper(null);
        setPhase("setup");
        const all = await loadRecords();
        const current = all.find((r) => r.id === p.code && r.surface === "chapter-test");
        if (current) await openStoredRef.current?.(current);
        return;
      }
      setPaperNotice(null);
      const obj = scoreObjectiveSection(objectiveQuestions(p.paper), picks);
      const savedCode = await writeChapterTestPartialRecord({
        user,
        paper: p.paper,
        code: p.code,
        subject: sessionSubject,
        topicKey: p.topicKey,
        response: buildChapterTestResponse({
          paper: p.paper,
          objective: obj,
          subjectiveQuestions: subjectiveQuestions(p.paper),
          subjectiveResponse: null,
        }),
      });
      const fin = savedCode && savedCode !== p.code ? { code: savedCode, name: nameForCode(p.name, savedCode) } : { code: p.code, name: p.name };
      saveChapterTestPaper(user, {
        code: fin.code,
        name: fin.name,
        subject: p.subject,
        topicKey: p.topicKey,
        paper: p.paper,
        objective: obj,
        downloaded: true,
      });
      setPickPaper(null);
      setFullResponse(null);
      setGradeError(null);
      setResumedCt({ paper: p.paper, objective: obj, code: fin.code, name: fin.name });
      setNomen({ code: fin.code, name: fin.name });
      setObjective(obj);
      setResultsPhase("partial");
      setScorecardOpen(false);
      setPhase("results");
      void loadRecords();
    },
    [pickPaper, user, sessionSubject, loadRecords],
  );
  const downloadSolution = useCallback(async () => {
    if (!paper || !nomen || downloading || !seriesDownloadAccess) return;
    setDownloading(true);
    setPdfError(null);
    if (!(await guardDownload("chapter-test", paper.worksheetId, chapterCover(topicKey)))) {
      setDownloading(false);
      return;
    }
    try {
      await exportWorksheetPdf(paper, "answers", nomen.code);
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1: honest, never a silent no-op
    } finally {
      setDownloading(false);
    }
  }, [paper, nomen, downloading, guardDownload, seriesDownloadAccess]);
  // TS-ANSWER-KEY-1 (owner report 19 Dec 2026): the answer key of the paper SERVED, offered on the start screen for a student
  // who sits it offline. Gated exactly like "Download this test": the same access, the same new-paper claim on a fresh draw,
  // and (inside downloadSolution) the same guardDownload key as the paper — a paper and its key share one download.
  const [startKeyBusy, setStartKeyBusy] = useState(false);
  const downloadKeyAtStart = useCallback(async () => {
    if (!paper || !nomen || downloading || !seriesDownloadAccess) return;
    if (!restoredPaper && !claimNewPaperView(location.pathname, user?.uid ?? null, isPremium || (seriesAccess.ownsSeries && onSeries), location.search)) {
      setLimitNotice(NEW_PAPER_LIMIT_LINE);
      return;
    }
    setStartKeyBusy(true);
    setDownloading(true);
    setPdfError(null);
    try {
      if (!(await guardDownload("chapter-test", paper.worksheetId, chapterCover(topicKey)))) return;
      await exportWorksheetPdf(paper, "answers", nomen.code);
      // Review nit 1: the paper is SERVED, as on "Download this test" (no pending-upload record: no question paper left the page).
      markServed(paper);
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1: honest, never a silent no-op
    } finally {
      setDownloading(false);
      setStartKeyBusy(false);
    }
  }, [paper, nomen, downloading, seriesDownloadAccess, restoredPaper, location.pathname, location.search, user, isPremium, seriesAccess.ownsSeries, onSeries, guardDownload, topicKey, markServed]);
  // DOWNLOAD-ROBUST-1 (incident 20 Dec 2026): the student's latest sitting of an EARLIER version of the paper on this page - its answer
  // key is offered beside the current one, built from the record (the paper he sat). Only on a fresh draw (not a resumed sitting).
  const satRecord = useMemo(
    () => (paper && draw?.paper && paper === draw.paper ? satEarlierVersion(records, draw.paper) : null),
    [paper, draw, records],
  );
  const [satKeyBusy, setSatKeyBusy] = useState(false);
  const downloadSatKey = useCallback(async () => {
    if (!satRecord || downloading || !seriesDownloadAccess) return;
    setSatKeyBusy(true);
    setDownloading(true);
    setPdfError(null);
    try {
      if (!(await guardDownload("chapter-test", String(satRecord.worksheetId ?? satRecord.id), chapterCover(topicKey)))) return;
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
  }, [satRecord, downloading, seriesDownloadAccess, guardDownload, topicKey, onPdfProgress]);
  // LIMITS-1 PR-2 — the graded sheet is the per-answer detail: the SAME server lock as the scorecard
  // (same kind + key) decides whether this page may print it. "open" when the flag is off.
  const gradedSheetOpen =
    useDetailLock(
      fullResponse && nomen ? { kind: "chapter-test", resultKey: nomen.code, ...(paper ? { worksheetId: paper.worksheetId } : {}) } : undefined,
      Boolean(fullResponse && fullResponse.gradedCount > 0),
    ) === "open";
  const downloadGraded = useCallback(async () => {
    if (!paper || !nomen || !fullResponse || downloading || !gradedSheetOpen) return;
    setDownloading(true);
    setPdfError(null);
    setPdfProgress(PDF_MAKING_LINE);
    try {
      await exportGradedWorksheetPdf({
        ws: paper,
        response: fullResponse,
        name: nomen.name,
        code: nomen.code,
        coaching: coachingLine(fullResponse),
        kindLabel: GRADED_SHEET_KIND["chapter-test"],
        gradedAt: fullGradedAtRef.current,
        onProgress: onPdfProgress,
      });
    } catch (pdfErr) {
      setPdfError(pdfFailedLineFor(pdfErr)); // PDF-BANDS-1: honest, never a silent no-op
    } finally {
      setDownloading(false);
      setPdfProgress(null);
    }
  }, [paper, nomen, fullResponse, downloading, gradedSheetOpen, onPdfProgress]);

  // GUIDE-SCORE-1 — ONE practice route for this chapter: the menu's "Practise the marks you
  // lost" and Byte's link on the scorecard both go here.
  const practiseTopicPath = seriesPaperUrl
    ? withSeriesReturn(`/practice/${grade}/${subject.toLowerCase()}?topic=${encodeURIComponent(topicKey)}`, seriesPaperUrl)
    : `/practice/${grade}/${subject.toLowerCase()}?topic=${encodeURIComponent(topicKey)}`;
  const practiseTopic = useCallback(() => {
    navigate(practiseTopicPath);
  }, [navigate, practiseTopicPath]);
  const ctGuideTarget = useMemo(() => ({ to: practiseTopicPath, chapter: topicName }), [practiseTopicPath, topicName]);
  // GUIDE-SCORE-1 — the honest change since the last same-total test of THIS chapter, from the
  // history this page already loaded (topicRecords); nothing is fetched.
  const ctDeltaLine = useMemo(
    () =>
      fullResponse && nomen
        ? chapterTestDeltaLine(
            {
              code: nomen.code,
              awarded: fullResponse.gradedMarksAwarded,
              total: fullResponse.gradedMarksTotal,
              // SCORECARD-HONEST-1 R4 - a paper with Not-attempted marks has no ▼ line (null = a count-only grade: unknown, ▲ only).
              notAttemptedMarks: paperMarksLost(fullResponse.results)?.byType.unattempted ?? null,
            },
            topicRecords,
            topicName,
          )
        : null,
    [fullResponse, nomen, topicRecords, topicName],
  );

  // ── Re-open a stored test read-only ──────────────────────────────────────────
  // PENDING-UPLOAD-1: a pending test re-opens ITS OWN paper on the upload step (this device's
  // copy, else the server snapshot). The grade then attaches to the existing record: same code,
  // same worksheetId (so the fair-use paper pass and MI identity are the same paper's).
  const openPendingUpload = useCallback(
    async (record: SessionRecord, revealed?: WorksheetGradeResponse | null) => {
      let snap = await loadChapterTestPaper(user, record.id);
      // AWAIT-1: this device may hold the DOWNLOADED copy of a paper whose Section A was since
      // entered on another device (the record is no longer pending): read the server copy.
      if (snap && needsSectionAPicks(snap) && record.status !== "pending-upload") {
        snap = await loadChapterTestPaper(user, record.id, { preferServer: true });
        // Still no Section A anywhere for a record that moved on: no paper to continue (honest line).
        if (snap && needsSectionAPicks(snap)) snap = null;
      }
      // AWAIT-1: a downloaded paper first takes its Section A picks (then continueFromPicks).
      if (snap && needsSectionAPicks(snap)) {
        // The same fair-use gate as an in-app start (UI3): an exhausted allowance is stopped
        // BEFORE a client-scored partial record could be written. FAIRUSE-TS-OWNER-1: "series" is the SAVED paper's own id.
        const wall = wallVerdictFor(seriesPaperKeyOfWorksheetId(snap.paper?.worksheetId) !== null);
        if (wall === "wait") {
          setLimitNotice(ACCESS_CHECKING_LINE);
          return;
        }
        if (wall === "unconfirmed") {
          setLimitNotice(`${ACCESS_FAILED_LINE} - please try again.`);
          seriesAccess.retry();
          return;
        }
        // C12-TS-RUNNER-1: Class 10's weekly paper limit is not a Class 12 paper's (the server decides a Class 12 check by its product).
    if (!pc && wall !== "exempt" && fairUse.blockPaperStart()) return;
        setReopen(null);
        setPickPaper(snap);
        setPhase("pick");
        return;
      }
      if (snap && snap.objective) {
        setReopen(null);
        setFullResponse(null);
        setGradeError(null);
        // REVEAL-ANSWER-1: the written questions already revealed on this paper (its saved partial result), else none.
        setPartialRevealed(revealed && revealed.results.some((r) => isRevealedRow(r)) ? { worksheetId: snap.paper.worksheetId, response: revealed } : null);
        setResumedCt({ paper: snap.paper, objective: snap.objective, code: snap.code, name: snap.name });
        setNomen({ code: snap.code, name: snap.name });
        setObjective(snap.objective);
        setResultsPhase("partial");
        setScorecardOpen(false);
        setPhase("results");
        return;
      }
      setReopen({
        record,
        response: null,
        noPaper: true,
        // PAPER-REBUILD-1 (D103a, owner copy verbatim): without the paper snapshot the Section A
        // result frozen at submit is gone, so the test cannot be rebuilt without inventing grade
        // inputs — it cannot be uploaded (FU-CT-FM-LEGACY-OBJECTIVE).
        awaitingDetail:
          "This test was taken before papers were saved, so it can't be uploaded. Start a new test to practise this chapter.",
      });
    },
    [user, fairUse.blockPaperStart, wallVerdictFor, seriesAccess.retry],
  );

  // SESSIONS-PICKER-2 - the "My results" panel (the history rail, moved behind the header control).
  const [resultsOpen, setResultsOpen] = useState(false);
  const openResults = useCallback(() => setResultsOpen(true), []);
  const closeResults = useCallback(() => setResultsOpen(false), []);

  const openStored = useCallback(
    async (record: SessionRecord) => {
      // A submitted-but-not-uploaded test is stored as "partial" (its objective rows count as
      // graded) with NO per-question payload; "pending-upload" is the zero-graded case. Either,
      // with nothing graded from the sheet yet, goes back to the upload step.
      if (record.status === "pending-upload") {
        await openPendingUpload(record);
        return;
      }
      const payload = await getSessionPerQuestion(user?.uid, record.perQuestionRef);
      if (record.status === "partial" && !payload?.response) {
        await openPendingUpload(record);
        return;
      }
      // REVEAL-ANSWER-1: an "Awaiting sheet" paper on which some written questions were revealed has a saved partial result; the
      // rest are still waiting for the sheet, so it opens on the upload step with those reveals in place.
      if (record.status !== "graded" && payload?.response && payload.response.results.some((r) => isAwaitingUploadRow(r))) {
        await openPendingUpload(record, payload.response);
        return;
      }
      // REVIEW NIT4: "Upload all pages again" only when this paper's saved copy is there to open (never the no-paper dead end).
      let canAddPages = false;
      if (paperMissingSummary(payload?.response?.results)) {
        const snap = await loadChapterTestPaper(user, record.id);
        canAddPages = Boolean(snap && snap.objective && !needsSectionAPicks(snap));
        if (canAddPages && snap) {
          setReopen({ record, response: payload?.response ?? null, canAddPages, paper: snap.paper, topicKey: snap.topicKey, objective: snap.objective ?? null });
          return;
        }
      }
      // REVEAL-ANSWER-1: a re-opened result with a question still not marked can reveal it — that needs this paper's saved copy
      // (the question, its bank answer). No saved copy -> no button (never a reveal without the answer to show).
      if (!canAddPages && revealableRows(payload?.response).length > 0) {
        const snap = await loadChapterTestPaper(user, record.id);
        if (snap) {
          setReopen({ record, response: payload?.response ?? null, paper: snap.paper, topicKey: snap.topicKey });
          return;
        }
      }
      setReopen({ record, response: payload?.response ?? null, ...(canAddPages ? { canAddPages } : {}) });
    },
    [user, openPendingUpload],
  );
  useEffect(() => {
    openStoredRef.current = openStored;
  }, [openStored]);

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
  }, [phase, resultsPhase, nomen?.code, reopenId]);

  /** The result a mark is made on: the paper, its code and chapter, and the rows on screen; null when it is not there. */
  const markContext = useCallback(
    (where: "fresh" | "reopen") => {
      if (where === "fresh") {
        return paper && nomen && fullResponse && resultsPhase === "full"
          ? { paper, code: nomen.code, subject: sessionSubject, topicKey, response: fullResponse, objective }
          : null;
      }
      return reopen && reopen.canAddPages && reopen.paper && reopen.response
        ? { paper: reopen.paper, code: reopen.record.id, subject: reopen.record.subject, topicKey: reopen.topicKey || topicKey, response: reopen.response, objective: reopen.objective ?? null }
        : null;
    },
    [paper, nomen, fullResponse, resultsPhase, sessionSubject, topicKey, reopen, objective],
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
        const out = await markChapterTestQuestion({ user, ...ctx, index: m.index, image });
        if (out.kind === "unread") {
          if (stillShowing()) setMarkError(MARK_STILL_UNREAD_COPY);
          return;
        }
        fairUse.noteGraded();
        void loadRecords();
        // As the fresh grade does: once no answer is missing from the pages and nothing is pending, this paper's saved copy has
        // done its job (only THIS paper's copy, by identity, under the code it was saved under and the one it now carries).
        if (out.response.pendingCount === 0 && paperMissingSummary(out.response.results) === null) {
          deleteChapterTestPaper(user, ctx.code, ctx.paper.worksheetId);
          if (out.savedCode && out.savedCode !== ctx.code) deleteChapterTestPaper(user, out.savedCode, ctx.paper.worksheetId);
        }
        if (!stillShowing()) return;
        if (m.where === "fresh") {
          setFullResponse(out.response);
          if (nomen) adoptSavedCode(out.savedCode, nomen);
        } else {
          // S1: a re-opened scorecard reads its score, types and status from the RECORD: swap in the one just re-saved.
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
    [mark, markContext, markBusy, user, nomen, adoptSavedCode, loadRecords, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal],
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
        const out = await gradeChapterTestMissingPage({ user, ...ctx, indexes: sum.indexes, image });
        if (out.kind === "unread") {
          if (stillShowing()) setMissingError(out.earlierPage ? MISSING_PAGE_EARLIER_COPY : MISSING_PAGE_STILL_COPY);
          return;
        }
        fairUse.noteGraded();
        void loadRecords();
        if (out.response.pendingCount === 0 && paperMissingSummary(out.response.results) === null) {
          deleteChapterTestPaper(user, ctx.code, ctx.paper.worksheetId);
          if (out.savedCode && out.savedCode !== ctx.code) deleteChapterTestPaper(user, out.savedCode, ctx.paper.worksheetId);
        }
        if (!stillShowing()) return;
        if (where === "fresh") {
          setFullResponse(out.response);
          if (nomen) adoptSavedCode(out.savedCode, nomen);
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
    [missing, markContext, missingBusy, user, nomen, adoptSavedCode, loadRecords, fairUse.clearLimit, fairUse.noteGraded, fairUse.handleRefusal],
  );

  // REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer", after the scorecard's confirm.
  // The result it is made on: the fresh one, or a re-opened one whose paper copy is there (weeks later included).
  const revealContext = useCallback(
    (where: "fresh" | "reopen") => {
      if (!user?.uid || user.isLocalSession) return null;
      if (where === "fresh") return markContext("fresh");
      return reopen && reopen.paper && reopen.response
        ? { paper: reopen.paper, code: reopen.record.id, subject: reopen.record.subject, topicKey: reopen.topicKey || topicKey, response: reopen.response }
        : null;
    },
    [user, markContext, reopen, topicKey],
  );
  const revealQuestion = useCallback(
    (where: "fresh" | "reopen") => async (index: number) => {
      const ctx = revealContext(where);
      if (!ctx || revealBusy) return;
      setRevealBusy(true);
      setRevealError(null);
      try {
        const out = await revealChapterTestQuestion({ user, ...ctx, index });
        if (out.kind === "failed") {
          setRevealError(out.message);
          return;
        }
        void loadRecords();
        // As a grade and a mark do: once nothing is missing or pending, this paper's saved copy has done its job.
        if (out.response.pendingCount === 0 && paperMissingSummary(out.response.results) === null) {
          deleteChapterTestPaper(user, ctx.code, ctx.paper.worksheetId);
          if (out.savedCode && out.savedCode !== ctx.code) deleteChapterTestPaper(user, out.savedCode, ctx.paper.worksheetId);
        }
        if (where === "fresh") {
          setFullResponse(out.response);
          if (nomen) adoptSavedCode(out.savedCode, nomen);
        } else {
          setReopen((r) => (r && r.record.id === ctx.code
            ? { ...r, ...(out.record ? { record: out.record } : {}), response: out.response, canAddPages: r.canAddPages && paperMissingSummary(out.response.results) !== null }
            : r));
        }
      } finally {
        setRevealBusy(false);
      }
    },
    [revealContext, revealBusy, user, loadRecords, nomen, adoptSavedCode],
  );

  // REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — the partial result of a paper submitted with NO sheet uploaded: Section A
  // scored + the written questions waiting (or revealed). One question, or the whole written part at once.
  const partialResult = useMemo(() => {
    if (!paper || !objective) return null;
    if (partialRevealed && partialRevealed.worksheetId === paper.worksheetId) return partialRevealed.response;
    // A resumed / stored objective may carry no per-question results (the TS-ANALYSIS note above): nothing to build from then.
    if (!Array.isArray(objective.results)) return null;
    return buildChapterTestResponse({ paper, objective, subjectiveQuestions: subjectiveQs, subjectiveResponse: null });
  }, [paper, objective, subjectiveQs, partialRevealed]);
  const canRevealPartial = !!user?.uid && !user.isLocalSession && !!paper && !!nomen && !!partialResult && resultsPhase === "partial";
  const revealPartial = useCallback(
    async (indexes: number | number[]) => {
      if (!canRevealPartial || !paper || !nomen || !partialResult || revealBusy) return;
      setRevealBusy(true);
      setRevealError(null);
      try {
        const out = await revealChapterTestQuestion({ user, paper, code: nomen.code, subject: sessionSubject, topicKey, response: partialResult, index: indexes });
        if (out.kind === "failed") {
          setRevealError(out.message);
          return;
        }
        void loadRecords();
        if (nomen) adoptSavedCode(out.savedCode, nomen);
        if (out.response.pendingCount === 0) {
          // Every written question revealed: the paper is final (Section A + 0s) — the full result, and its saved copy is done.
          deleteChapterTestPaper(user, nomen.code, paper.worksheetId);
          if (out.savedCode && out.savedCode !== nomen.code) deleteChapterTestPaper(user, out.savedCode, paper.worksheetId);
          setPartialRevealed(null);
          setFullResponse(out.response);
          setResultsPhase("full");
        } else {
          setPartialRevealed({ worksheetId: paper.worksheetId, response: out.response });
        }
      } finally {
        setRevealBusy(false);
      }
    },
    [canRevealPartial, paper, nomen, partialResult, revealBusy, user, sessionSubject, topicKey, loadRecords, adoptSavedCode],
  );

  // FOLLOWUPS-1 B — "Ask the tutor why I lost this mark" on a SAVED test's scorecard (the QP /
  // C&I hop): the tutor reads the student's OWN record (`from`) and the question (`q` = its bank
  // id), and its back arrow returns here with `review=<record id>`, which reopens THAT scorecard
  // through `openStored` above. Signed-in, own record, a single known chapter — else no button.
  const reviewUid = isSignedIn ? user!.uid : null;
  const ctTutorAskFor = useCallback(
    (record: SessionRecord | null | undefined, response: WorksheetGradeResponse | null | undefined) =>
      (qNumber: number): ScorecardTutorAsk | null => {
        // C12-TS-RUNNER-1: no tutor on a Class 12 scorecard (owner ruling 12 Dec 2026).
        if (pc || !reviewUid || !record || record.surface !== "chapter-test" || !recordBelongsToUid(record, reviewUid)) return null;
        const chapter = record.topicKeys.length === 1 ? record.topicKeys[0] : null;
        const hop = savedPaperQuestionHop(record, response, qNumber, () => chapter);
        if (!hop) return null;
        return {
          onAsk: () => {
            // TEST-SERIES-1 (owner 19:44 IST): the tutor is the Board Pass's; anyone else sees the wall (client only).
            if (!boardPassHolder) {
              setTutorWall(true);
              return;
            }
            trackOnboardingEvent("tutor_from_scorecard", { surface: "chapter_test" });
            // CI-TUTOR-RETURN-1 - name THIS saved paper on the entry we leave, so browser Back (not just the tutor's arrow) reopens it.
            navigate(withScorecardReviewParam(location.pathname + searchWithoutReview(location.search), record.id), { replace: true });
            navigate(
              buildTutorPath({
                subject: c10Subject,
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
  // The live (just graded) test's saved record — present only once it is in the student's store.
  // It must already hold THIS grade (same graded marks), so a failed write or the submit-time
  // objective-only record never gets a button; and the paper on screen must be the record's paper.
  const liveRecord = useMemo(
    () =>
      nomen && fullResponse
        ? records.find(
            (r) =>
              r.id === nomen.code &&
              r.surface === "chapter-test" &&
              r.status !== "pending-upload" &&
              r.marksAwarded === (Number(fullResponse.gradedMarksAwarded) || 0) &&
              r.marksTotal === (Number(fullResponse.gradedMarksTotal) || 0),
          ) ?? null
        : null,
    [records, nomen, fullResponse],
  );
  const liveTutorAskFor = useMemo(() => {
    if (!liveRecord || !fullResponse || !paper) return undefined;
    const ask = ctTutorAskFor(liveRecord, fullResponse);
    return (qNumber: number): ScorecardTutorAsk | null => {
      const q = paper.questions.find((pq) => pq.qNumber === qNumber);
      return q && String(q.id) === liveRecord.questionIds[qNumber - 1] ? ask(qNumber) : null;
    };
  }, [liveRecord, fullResponse, paper, ctTutorAskFor]);

  // The tutor's back arrow: `review=<record id>` reopens that saved test ONCE (read-only, through
  // `openStored`), and the param is stripped with `replace`. Signed-out / not this student's /
  // not a chapter test -> just stripped; the page is otherwise unchanged.
  const reviewParam = sp.get(SCORECARD_REVIEW_PARAM);
  const reviewConsumedRef = useRef<string | null>(null);
  // SEE-RESULTS-1 — as on the Full Mock page: while `review=` opens its paper the page says so (never the setup's Start), and a
  // paper that cannot be found says that in a plain sentence.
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
        const record = all.find((r) => r.id === reviewParam && r.surface === "chapter-test" && recordBelongsToUid(r, reviewUid));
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

  const currentQuestion = paper?.questions.find((q) => q.qNumber === currentQNumber) ?? null;
  const currentIsObjective = currentQuestion ? String(currentQuestion.section).toUpperCase() === "A" : false;

  // ══════════════════════════════════════════════════════════════════════════════
  //  RENDER
  // ══════════════════════════════════════════════════════════════════════════════

  return (
    <div className="lt-ct">
      <style>{CT_CSS}</style>
      <UsageWarning scope="chapter-test" snapshot={fairUse.snapshot} />
      {downloadWall}
      {dlPaywall && dlPaywallOn && (seriesTest || pc) && <DownloadPaywall paperCode={pc ? pc.paperKey : seriesTest?.code ?? ""} signedIn={isSignedIn} onClose={() => setDlPaywall(false)} />}
      {tutorWall && <TutorBoardPassWall onClose={() => setTutorWall(false)} />}
      {paperNotice && (
        <div className="lt-paper-dl lt-paper-dl--signedout" role="status" data-testid="paper-notice">
          {paperNotice}
        </div>
      )}

      {/* Read-only re-open scorecard (from a history card), any phase. */}
      {reopen && (
        <ResultsScorecard
          limitKey={{ kind: "chapter-test", resultKey: reopen.record.id, worksheetId: reopen.record.worksheetId }} // LIMITS-1 PR-2 — stored re-open
          pdfProgress={pdfProgress} // PDF-FEEDBACK-1
          pdfError={pdfError}
          variant={forC12Scorecard(pc, withMissingPage(withRevealAnswer(withMarkOnPhoto(withPaperTutorAsks(withGuideTarget(storedChapterTestScorecardVariant(reopen.record, {
            gradedDateLabel: new Date(reopen.record.gradedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
            response: reopen.response,
            awaitingDetail: reopen.awaitingDetail,
            ...(reopenDownloadAccess && reopenSheetOpen && hasStoredPaperSheet(reopen.response)
              ? { onDownloadGraded: () => void downloadReopenSheet(), downloading: reopenDownloading }
              : {}),
            // C12-STORED-SHEET-1 - the answer key, gated exactly as the live card's (an owner downloads; else the view-only paywall).
            ...(reopenDownloadAccess
              ? { onDownloadSolution: () => void downloadReopenSolution() }
              : dlPaywallOn
                ? { onDownloadSolution: openDlPaywall }
                : {}),
            // Awaiting-sheet records offer "Upload answer sheet" — never after the lookup just failed
            // (PAPER-REBUILD-1, D102: re-running it was the owner's dead loop).
            onUploadSheet:
              reopen.record.status !== "graded" && !reopen.response && !reopen.noPaper
                ? () => void openPendingUpload(reopen.record)
                : undefined,
            // MISSING-PAGE-1: the old "Upload all pages again" step is retired — the box below uploads just the missing page.
            // The no-paper state's way forward (D103a): a new test of this chapter, through the
            // same start as the setup button (fair-use gate included).
            onStartNew: reopen.noPaper
              ? () => {
                  setReopen(null);
                  void startTest();
                }
              : undefined,
            onDone: () => setReopen(null),
          }), ctGuideTarget), reopen.response, ctTutorAskFor(reopen.record, reopen.response)), reopen.response, markContext("reopen") ? openMark("reopen") : null, markBusy), reopen.response, {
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
              ← {backLabel}
            </button>
            <span className="lt-ct__pagetitle">Chapter Test</span>
            {!pc && seriesNavOn && seriesBack.to !== TEST_SERIES_NAV_PATH && <SeriesCrumb />}
            {/* GUIDE-PAGES-1 — Byte's "?" helper (first visit opens once; a fixed card, no shift). */}
            {!pc && <PageGuide id="ct_entry" step="page" uid={user && !user.isLocalSession ? user.uid : null} placement="end" bare />}
          </div>

          {/* SESSIONS-PICKER-2 - "My results": the history rail moved, unchanged, into this panel. */}
          {resultsOpen && (
            <ChapterTestResultsPanel
              topicLabel={topicName}
              records={railRecords}
              paperTag={seriesPaperTag}
              loading={recordsLoading}
              onOpen={(r) => {
                setResultsOpen(false);
                void openStored(r);
              }}
              onClose={closeResults}
            />
          )}
          <div className="lt-ct__setup lt-ct__setup--one">
            <div className="lt-ct__setup-main">
              <ChapterTestResultsButton records={railRecords} loading={recordsLoading} onOpen={openResults} />
              <div className="lt-ct__card">
                <div className="lt-ct__eyebrow" data-testid={seriesTest || pc ? "ct-series-label" : undefined}>
                  {pc ? `Test Series · Class 12 ${pc.productLabel}` : seriesTest ? `${chapterTestSeriesLabel(seriesTest)} · ${topicName}` : `Chapter Test · ${topicName}`}
                </div>
                <div className="lt-ct__title lt-ct__fr">Ready for a board-pattern test?</div>
                <div className="lt-ct__sub">
                  {seriesPaperAccess || freeWritten
                    ? "Objective questions are scored the moment you submit. Write the rest on paper, upload, and get your full graded result with a mistake breakdown."
                    : pc
                      ? "Objective questions (MCQs) are scored the moment you submit. Written answers are checked step by step with the Class 12 Test Series."
                      : "Objective questions (MCQs) are scored the moment you submit. Written answers are checked step by step with the Test Series or the Board Pass."}
                </div>

                {!shownFacts && bank.error ? (
                  <div className="lt-ct__empty">
                    We couldn’t load the {topicName} questions. Check your connection and reload the page.
                  </div>
                ) : !shownFacts && codeCheckFailed ? (
                  <div className="lt-ct__empty" role="alert">
                    {RECORD_CODE_CHECK_FAILED_LINE}{" "}
                    <button type="button" className="lt-ct__btn" onClick={() => setMintNonce((n) => n + 1)}>
                      Try again
                    </button>
                  </div>
                ) : !shownFacts ? (
                  <div className="lt-ct__empty lt-ct__empty--building">Building your test…</div>
                ) : !restoredPaper && draw && !draw.enoughQuestions ? (
                  <div className="lt-ct__empty">
                    We don’t have enough {topicName} questions in the bank to build a fair test yet. This
                    chapter is still being expanded — check back soon.
                  </div>
                ) : (
                  <>
                    <div className="lt-ct__metarow">
                      <span className="lt-ct__chip">
                        <b>{shownFacts.questionCount}</b> questions
                      </span>
                      <span className="lt-ct__chip">
                        <b>{shownFacts.totalMarks}</b> marks
                      </span>
                      <span className="lt-ct__chip">
                        <b>~{Math.round(timeLimitSeconds / 60)}</b> min
                      </span>
                      <span className="lt-ct__chip">
                        Sections <b>A–D</b>
                      </span>
                      {/* TS-DIFF-2: the pinned series paper's relative difficulty (null on a fresh draw / an unpinned paper -> nothing). */}
                      <SeriesDifficultyChip paperKey={pinActive ? seriesPaperKeyOfWorksheetId(paper?.worksheetId) : null} />
                    </div>

                    <div className="lt-ct__blueprint" data-testid="ct-blueprint">
                      {shownFacts.blueprint.map((row) => (
                        <div
                          key={row.section}
                          className={`lt-ct__bp-row${row.actualCount === 0 ? " lt-ct__bp-row--empty" : ""}`}
                        >
                          <span>
                            <span className="lt-ct__sec-tag">{row.section}</span>
                            {sectionDisplayNameOf(row.section, sectionFormats((restoredPaper ?? draw?.paper)?.questions, row.section)) ?? row.label}
                          </span>
                          <span className="lt-ct__bp-meta">
                            {row.actualCount > 0
                              ? `${blueprintRowArithmetic(row)} · ${
                                  row.autoGraded ? "scored instantly" : "write & upload"
                                }`
                              : "none available yet"}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* CBQ-1 PR-2: the paper's REAL CBQ share (target ≥ 50%; CBSE pattern 50% competency); an honest note when short. */}
                    <CbqShareNote
                      cbqMarks={shownFacts.cbqMarks}
                      totalMarks={shownFacts.totalMarks}
                      cbqShortfall={shownFacts.cbqShortfall}
                      plainMcqMarks={shownFacts.plainMcqMarks}
                      constructedMarks={shownFacts.constructedMarks}
                      scope="chapter"
                      scopeName={topicName}
                    />

                    <div className="lt-ct__toggle">
                      <div className="lt-ct__toggle-lab">
                        <b>⏱ Timed (board practice)</b>
                        <p>{Math.round(timeLimitSeconds / 60)}-min countdown. Turn off to practise without the clock.</p>
                        {/* #1898 review nit: why the switch is locked */}
                        {keptTimeUp && (
                          <p className="lt-ct__toggle-why" data-testid="ct-timer-locked">
                            {TIME_UP_TITLE}. The clock stays on.
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        className={`lt-ct__tg${timerEnabled ? "" : " lt-ct__tg--off"}`}
                        aria-pressed={timerEnabled}
                        aria-label="Toggle timer"
                        data-testid="ct-timer-toggle"
                        disabled={keptTimeUp}
                        onClick={() => {
                          if (!keptTimeUp) setTimerEnabled((p) => !p);
                        }}
                      />
                    </div>

                    {fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} onDismiss={fairUse.clearLimit} offers={paperOffers} seriesOffer={fairUseSeriesOffer} tsOwner={seriesAccess.ownsSeries} /> : null}

                    {restoredPaper && (
                      <div className="lt-ct__honest" data-testid="ct-resume-note">
                        <span>·</span>
                        <span>
                          You were part-way through this test — it&rsquo;s saved exactly as you left it (Q
                          {currentQNumber} of {restoredPaper.questions.length}, {Object.keys(answers).length} answered).{" "}
                          <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={discardRestored}>
                            Start a fresh test instead
                          </button>
                        </span>
                      </div>
                    )}
                    {/* GUIDE-PAGES-1 — reserved for COMPANION-1's optional pre-test "breathe" moment (renders nothing today). */}
                    <PreTestSlot surface="chapter_test" />
                    <div className="lt-ct__startrow">
                      {restoredPaper ? (
                        <button type="button" className="lt-ct__btn lt-ct__btn--primary" onClick={() => void resumeTest()} disabled={starting}>
                          Resume your test →
                        </button>
                      ) : (
                        <button type="button" className="lt-ct__btn lt-ct__btn--primary" onClick={() => void startTest()} disabled={starting}>
                          Start the test →
                        </button>
                      )}
                      {seriesDownloadAccess ? (
                        <button
                          type="button"
                          className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm"
                          onClick={downloadTest}
                          disabled={downloading}
                        >
                          {downloading && !startKeyBusy ? "Preparing…" : "↓ Download this test (PDF)"}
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
                          {startKeyBusy ? "Preparing…" : satRecord ? CURRENT_KEY_LABEL : "↓ Answer key (PDF)"}
                        </button>
                      ) : dlPaywallOn ? (
                        <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={openDlPaywall} data-testid="start-answer-key-paywall">
                          ↓ Answer key (PDF)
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
                    {isSignedIn && !seriesPaperAccess && !seriesAccess.checking && freeTestPaperKey !== null && countTestsTaken(records) < FREE_TESTS_ALLOWED && <FreeTestNote written={freeWritten} />}
                    {signedOutSitting && (
                      <p className="lt-wcg__line" data-testid="ts-signed-out-note">
                        {SIGNED_OUT_TAKING_NOTE}
                      </p>
                    )}
                    {signedOutRestored && (
                      <p className="lt-wcg__line" role="status" data-testid="ts-signed-out-restored">
                        {isSignedIn ? SIGNED_OUT_ATTEMPT_RESTORED_LINE : SIGNED_OUT_ATTEMPT_KEPT_LINE}
                      </p>
                    )}
                    {startWall && !seriesPaperAccess && (seriesAccess.failed ? <AccessFailed onRetry={seriesAccess.retry} /> : seriesAccess.checking ? <AccessChecking /> : <SeriesStartWall />)}
                    {limitNotice && (
                      <div className="lt-ct__honest" role="alert" data-testid="ct-limit-notice">
                        <span>·</span>
                        <span>{paperLimitLineFor(limitNotice, isSignedIn)}</span>
                      </div>
                    )}
                    {limitNotice === NEW_PAPER_LIMIT_LINE && !isSignedIn && (
                      <GuestPaperSignInLink pathname={location.pathname} search={location.search} />
                    )}

                    {downloadedNote && (
                      <PaperDownloadedNote
                        signedIn={isSignedIn}
                        code={downloadedNote.code}
                        label={topicName}
                        path={location.pathname}
                        surface="chapter_test"
                      />
                    )}
                    {/* PASS-OWNER-PACKS-1: a Board Pass owner who just downloaded this test - ONE quiet line, this chapter's Chapter Pack. */}
                    {!pc && downloadedNote && isSignedIn && (
                      <PassOwnerOfferLazy
                        placement="pass_download"
                        hint={{ chapterSlug: chapterCover(topicKey)?.chapters[0] ?? null, chapterName: topicName, subject: c10SessionSubject }}
                      />
                    )}

                    {/* CBSE-PAGE-1 — a real <Link>, and deliberately OUTSIDE
                        .lt-ct__startrow: that rule gives every .lt-ct__btn inside it
                        flex:1, so placing it in the row would have resized the two
                        existing buttons. Out here it keeps its natural width and the
                        start row renders exactly as it does on production. */}
                    {!pc && (
                    <Link
                      to={`/cbse/class-10?returnTo=${encodeURIComponent(seriesPaperUrl ?? location.pathname)}`
                        + (seriesPaperUrl ? "&from=test-series" : "")
                        + `&backLabel=${encodeURIComponent(`Back to the ${topicName} chapter test`)}`
                        + `&subject=${subject.toLowerCase()}#papers`}
                      className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm"
                    >
                      See CBSE’s official marking scheme →
                    </Link>
                    )}

                    <div className="lt-ct__honest">
                      <span>·</span>
                      <span>
                        {seriesDownloadAccess ? "Prefer paper? Download this test, solve it, and upload the whole thing. " : ""}Opens
                        full-screen so you can focus.{" "}
                        {restoredPaper ? null /* CT-RESUME-2: the freshness line describes the NEW draw — not shown while a saved paper is offered */ : seriesTest || pc ? (
                          // TEST-SERIES-1 — a fixed paper: not a fresh draw, so no freshness claim.
                          <span data-testid="ct-series-line">
                            <b>A Test Series paper</b> — every student gets the same {topicName} test ({pc ? pc.paperKey.replace(/^TS12/, "C12") : seriesTest?.code}).
                            {pinState && pinState.missingIds.length > 0 ? (
                              // TS-PIN-1 - a pinned question that no longer exists anywhere is left out, never swapped for another.
                              <span data-testid="ct-series-missing">
                                {" "}
                                {pinState.missingIds.length === 1 ? "One question" : `${pinState.missingIds.length} questions`} on this paper {pinState.missingIds.length === 1 ? "is" : "are"} no longer available and {pinState.missingIds.length === 1 ? "has" : "have"} been left out (not replaced).
                              </span>
                            ) : null}
                          </span>
                        ) : draw && draw.repeatCount > 0 ? (
                          // FRESH-SET-TESTS — the honest line when this chapter's unseen pool ran out.
                          <b data-testid="ct-fresh-line" data-tone="repeats">{freshLine?.text}</b>
                        ) : draw?.hasServedHistory ? (
                          <span data-testid="ct-fresh-line" data-tone="fresh">
                            <b>Each test is a fresh draw</b> — different questions from your last {topicName} test.
                          </span>
                        ) : (
                          // A first-ever test: no "last test" to compare against, so no such claim.
                          <span data-testid="ct-fresh-line" data-tone="first">
                            <b>Each test is a fresh draw</b> from this chapter&rsquo;s question bank.
                          </span>
                        )}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ─────────────── PICK (AWAIT-1: a downloaded paper's Section A) ─────────────── */}
      {phase === "pick" && pickPaper && (
        <>
          <div className="lt-ct__pagebar">
            <button type="button" className="lt-ct__back" onClick={() => navigate(backTo)}>
              ← {backLabel}
            </button>
            <span className="lt-ct__pagetitle">Chapter Test · Upload</span>
            {!pc && seriesNavOn && seriesBack.to !== TEST_SERIES_NAV_PATH && <SeriesCrumb />}
          </div>
          <SectionAPicker
            eyebrow={`Chapter Test · ${topicName}`}
            name={pickPaper.name}
            code={pickPaper.code}
            questions={objectiveQuestions(pickPaper.paper)}
            onContinue={continueFromPicks}
            onCancel={() => {
              setPickPaper(null);
              setPhase("setup");
            }}
          />
        </>
      )}

      {/* ─────────────── TAKING (full screen) ─────────────── */}
      {/* TS-FREE-SIGNEDOUT: a signed-out submit - sign in to get the kept answers marked (nothing is marked here). */}
      {phase === "taking" && signInAsk && (
        <div className="lt-ct__fs">
          <SignInToMarkCard onSignIn={goSignInToMark} onBack={signInAsk.timeUp ? null : () => setSignInAsk(null)} />
        </div>
      )}
      {/* review nit 1: a kept attempt back after sign-in with its time run out - answers locked; the student taps submit. */}
      {phase === "taking" && !signInAsk && timeUpLocked && paper && (
        <div className="lt-ct__fs">
          <TimeUpSubmitCard onSubmit={() => finishRef.current()} />
        </div>
      )}
      {phase === "taking" && !signInAsk && !timeUpLocked && paper && currentQuestion && (
        <div className="lt-ct__fs">
          <div className="lt-ct__fsbar">
            <div className="lt-ct__fsbar-l">
              {topicName} · Chapter Test
              <small>
                Section {currentQuestion.section} · Q{currentQNumber} of {paper.questions.length}
              </small>
            </div>
            <div className="lt-ct__timer">
              <span className="lt-ct__save">✓ saved</span>
              <button
                type="button"
                className="lt-ct__minitg"
                onClick={() => setTimerEnabled((p) => !p)}
                aria-pressed={timerEnabled}
              >
                <span className={`d${timerEnabled ? "" : " off"}`} />
                Timer
              </button>
              <span
                className={`lt-ct__clock${!timerEnabled ? " lt-ct__clock--off" : ""}${
                  timerEnabled && timeLimitSeconds - elapsed < 120 ? " lt-ct__clock--low" : ""
                }`}
              >
                {timerEnabled ? `⏱ ${formatClock(timeLimitSeconds - elapsed)}` : `⏱ ${formatClock(elapsed)} · off`}
              </span>
              <button type="button" className="lt-ct__exit" onClick={() => setShowConfirm(true)}>
                Submit &amp; exit →
              </button>
            </div>
          </div>

          {/* Class-driven segmented progress (no inline style — §7): one segment per
              question, filled up to the current question. */}
          <div className="lt-ct__track">
            {paper.questions.map((q) => (
              <span key={q.qNumber} className={`lt-ct__seg${q.qNumber <= currentQNumber ? " lt-ct__seg--on" : ""}`} />
            ))}
          </div>

          <div className="lt-ct__fsbody">
            <div className="lt-ct__fsq">
              <div className="lt-ct__sechead">
                {sectionHeadOf(paper?.questions, currentQuestion.section) ?? `Section ${currentQuestion.section}`}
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
                  : `${currentQuestion.marks}-mark · ${SECTION_MARK_HINT[currentQuestion.section] ?? "write on paper ✍️"}`}
              </span>
              {pc && <C12TrendChips questionId={String(currentQuestion.id)} own={{ year: (currentQuestion as { pyqYear?: string | number }).pyqYear, set: (currentQuestion as { pyqSet?: string | number }).pyqSet }} />}
              <div className="lt-ct__qtext">
                <MathText text={currentQuestion.questionText} />
              </div>

              {/* FIGURE-HONESTY-1 PR-2 — a question whose figure is BOUND renders it
                  here, exactly as Practice does (PracticeQuestionCard.tsx:549). With no
                  binding the component returns null (PR-1), so an unbound question
                  renders no extra node and this surface is unchanged from today. */}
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
                    <span>MCQs are scored instantly — no working needed (just like a real board paper).</span>
                  </div>
                </div>
              ) : (
                <div className="lt-ct__subjbox">
                  <b>Write this one on paper ✍️</b>
                  Label it “Q{currentQNumber}”. Upload all written answers at the end — shows as “to upload”
                  in the navigator.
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
                {currentQNumber < paper.questions.length ? (
                  <button
                    type="button"
                    className="lt-ct__btn lt-ct__btn--primary"
                    onClick={() => setCurrentQNumber((n) => Math.min(paper.questions.length, n + 1))}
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
              questions={paper.questions}
              currentQNumber={currentQNumber}
              answers={answers}
              flags={flags}
              onJump={setCurrentQNumber}
            />
          </div>

          {showConfirm && (
            <PreSubmitConfirm
              unanswered={unansweredObjective}
              flagged={flags.size}
              onKeepWorking={() => setShowConfirm(false)}
              onSubmit={() => {
                setShowConfirm(false);
                finishToPartial();
              }}
            />
          )}
        </div>
      )}

      {/* ─────────────── RESULTS (two-phase) ─────────────── */}
      {phase === "results" && paper && nomen && objective && (
        <>
          <div className="lt-ct__pagebar">
            <button type="button" className="lt-ct__back" onClick={() => navigate(backTo)}>
              ← {backLabel}
            </button>
            <span className="lt-ct__pagetitle">Chapter Test · Result</span>
            {!pc && seriesNavOn && seriesBack.to !== TEST_SERIES_NAV_PATH && <SeriesCrumb />}
          </div>

          {resultsPhase === "partial" && fairUse.limit ? <FairUseLimitPanel limit={fairUse.limit} offers={paperOffers} seriesOffer={fairUseSeriesOffer} tsOwner={seriesAccess.ownsSeries} /> : null}
          {paperWall && (seriesAccess.ownsSeries ? (
            <SeriesOwnerNotice onClose={() => setPaperWall(false)} worksheetId={paper.worksheetId} status={seriesAccess.status} />
          ) : (
            <UpgradeSheet featureLabel="Grading your chapter test" offers={paperOffers} onClose={() => setPaperWall(false)} />
          ))}

          {resultsPhase === "partial" ? (
            <ResultAccessSlot
              access={seriesAccess}
              uploadAllowed={seriesPaperAccess || freeWritten || isBeforeSeriesRules(Date.parse(paper.createdAt))}
              worksheetId={paper.worksheetId}
              upgrade={
                <WrittenCheckUpgradeCard
                  eyebrow="Chapter Test · Result"
                  name={nomen.name}
                  code={nomen.code}
                  objective={{ awarded: objective.awarded, total: objective.total }}
                  sectionsLabel="Sections B–D"
                  onDone={() => navigate(backTo)}
                />
              }
              upload={
                <>
                  {/* TS-PACK-1: a Test Series Pack owner sees how many checks this series paper has left. */}
                  <SeriesChecksLeftLine uid={user?.uid ?? null} worksheetId={paper.worksheetId} refreshKey={`${resultsPhase}:${grading}`} freeTest={freeWritten} notCountedReason={null} />
                  <ChapterTestUploadPanel
                    name={nomen.name}
                    code={nomen.code}
                    objective={{ awarded: objective.awarded, total: objective.total }}
                    grading={grading}
                    error={gradeError}
                    isSignedIn={isSignedIn}
                    onGrade={(upload) => void handleGrade(upload)}
                    stageLabel={grading && gradeStage?.kind === "retrying" ? gradingStageLabel(gradeStage) : null}
                    onSkip={() => navigate(backTo)}
                    {...(pc ? { photoQuality: C12_PHOTO_QUALITY } : {})}
                  />
                  {/* REVEAL-ANSWER-1 (coordinator ruling 10 Dec 2026) — never going to upload some written answers? The scorecard
                      offers "show the answer" per question and for the whole written part (it asks first). */}
                  {canRevealPartial && !isRevealAnswerDisabled() && revealableRows(partialResult).length > 0 && (
                    <p className="lt-ct__nfna" data-testid="ct-reveal-entry">
                      <b>Didn&rsquo;t answer some written questions?</b> You can see their answers — they then count as Not attempted · 0.
                      <button type="button" className="lt-ct__nfna-btn" data-testid="ct-reveal-open" onClick={() => setScorecardOpen(true)}>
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
                <div className="lt-ct__eyebrow">Chapter Test · Result</div>
                <div className="lt-ct__title lt-ct__fr">{nomen.name}</div>
                <div className="lt-ct__sub">
                  {/* TS-BOARDSCORE-1 - consistent with the hero: out of the paper's full marks; "fully graded" only when it is. */}
                  {nomen.code} · {fullResponse ? resultCardParts(fullResponse).status : "graded"} —{" "}
                  <b>{fullResponse ? resultCardParts(fullResponse).score : null}</b>
                  {fullResponse ? resultCardParts(fullResponse).tail : ""}
                </div>
                <SeriesChecksLeftLine uid={user?.uid ?? null} worksheetId={paper.worksheetId} refreshKey={`${resultsPhase}:${grading}`} freeTest={freeWritten} notCountedReason={notCountedReasonOf(fullResponse?.results)} />
                {/* CHECKS-POLICY-1: a new Board Pass buyer's checks left, the Rs 29 re-check of a full paper whose check is used, and
                    "Report a marking issue". Every number is the server's (lazy chunk; nothing shows for a signed-out student). */}
                {user?.uid && fullResponse && (
                  <ChunkQuietBoundary><Suspense fallback={null}>
                    <PaperCheckExtras
                      worksheetId={paper.worksheetId}
                      paperCode={nomen.code}
                      paperTitle={nomen.name}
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
                  <p className="lt-ct__nfna" data-testid="ct-mark-on-photo">
                    <b>{MARK_ON_PHOTO_ACTION}</b> — point to your answer on the photo; only that question is marked.
                    {bankMarkableRows(fullResponse).map((r) => (
                      <button
                        key={r.index}
                        type="button"
                        className="lt-ct__nfna-btn"
                        data-testid="ct-mark-on-photo-btn"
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
                    {downloading ? (pdfProgress ?? "Preparing…") : "↓ Graded sheet"}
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
                    ↓ Solution key
                  </button>
                  )}
                  {!seriesDownloadAccess && dlPaywallOn && (
                  <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={openDlPaywall} data-testid="solution-key-paywall">
                    ↓ Solution key
                  </button>
                  )}
                </div>
                {pdfError && (
                  <div className="lt-ct__honest" role="alert" data-testid="pdf-error">
                    <span>·</span>
                    <span>{pdfError}</span>
                  </div>
                )}
                {pc ? (
                <div className="lt-ct__startrow">
                  <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={() => navigate(pc.seriesPath)}>
                    All {pc.productLabel} tests
                  </button>
                </div>
                ) : (
                <div className="lt-ct__startrow">
                  <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={practiseTopic}>
                    Practise this chapter
                  </button>
                  <button type="button" className="lt-ct__btn lt-ct__btn--ghost lt-ct__btn--sm" onClick={() => navigate(topicBackTo)}>
                    Revisit in Topic Hub
                  </button>
                </div>
                )}
                <div className="lt-ct__honest">
                  <span>·</span>
                  <span>
                    Solution-key marks follow the <b>real CBSE scheme per step</b> (variable, not a flat
                    1/step). Saved as <b>{nomen.name}</b> — now in “Your {topicName} tests”.
                  </span>
                </div>
              </div>
            </div>
          )}

          {resultsPhase === "partial" && (
            <GradingJobRows
              progress={jobUi.progress}
              interrupted={jobUi.interrupted}
              expectation="chapter-test"
              savedToAccount={jobSavedToAccount}
              onGradeRemaining={
                jobUi.interrupted && lastUploadRef.current
                  ? () => void handleGrade(lastUploadRef.current!, { continueFrom: jobUi.interrupted! })
                  : undefined
              }
              busy={grading}
            />
          )}

          {/* TS-ANALYSIS-1 — re-attempt / time per question / weakest chapters / plan / notebook. C12-ANALYSIS-1: on a Class 12 paper the
              same panel reads ONLY Class 12 records of its product (`c12`); Class 10 unchanged. */}
          {(
          <ChunkQuietBoundary><Suspense fallback={null}>
            <TestAnalysisPanel
              c12={pc}
              surface="chapter-test"
              subject={subject === "Science" ? "Science" : "Maths"}
              uid={user?.uid ?? null}
              current={{
                worksheetId: paper.worksheetId,
                title: nomen.name,
                // A resumed/stored objective may carry no per-question results: then only a full grade feeds the panel.
                response:
                  resultsPhase === "full" && fullResponse
                    ? fullResponse
                    : Array.isArray(objective.results)
                      ? buildChapterTestResponse({ paper, objective, subjectiveQuestions: subjectiveQs, subjectiveResponse: null })
                      : null,
                questionIds: [...paper.questions].sort((x, y) => x.qNumber - y.qNumber).map((q) => String(q.id ?? "")),
                chapterTopicKey: topicKey,
              }}
              secondsPerMark={chapterTestSecondsPerMark(paper.totalMarks ?? 0)}
              returnTo={seriesPaperUrl ? withScorecardReviewParam(seriesPaperUrl, nomen.code) : location.pathname}
            />
          </Suspense></ChunkQuietBoundary>
          )}

          {scorecardOpen && resultsPhase === "partial" && (
            <ResultsScorecard
              askFirstFeedback // FIRST-FEEDBACK-1 — live, just-graded scorecard only
              variant={forC12Scorecard(pc, withRevealAnswer(withSeriesWorksheet(chapterTestScorecardVariant({
                // TS-UX-SCORE-1: the SAME allow-logic the paywall below uses (ResultAccessSlot `uploadAllowed`); while the read is
                // pending or failed the page shows neither paywall nor card, so the scorecard keeps today's upload prompt.
                uploadNotAllowed: scorecardUploadNotAllowed({ canCheck: seriesPaperAccess || freeWritten, createdMs: Date.parse(paper.createdAt), checking: seriesAccess.checking, failed: seriesAccess.failed }),
                name: nomen.name,
                code: nomen.code,
                phase: "partial",
                response: partialResult ?? buildChapterTestResponse({
                  paper,
                  objective,
                  subjectiveQuestions: subjectiveQs,
                  subjectiveResponse: null,
                }),
                onUpload: () => setScorecardOpen(false),
                onUploadLater: () => {
                  setScorecardOpen(false);
                  navigate(backTo);
                },
              }), paper.worksheetId), partialResult, {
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
              limitKey={{ kind: "chapter-test", resultKey: nomen.code, worksheetId: paper.worksheetId }} // LIMITS-1 PR-2 — Chapter Test surface
              variant={forC12Scorecard(pc, withMissingPage(withRevealAnswer(withMarkOnPhoto(withSeriesWorksheet(withPaperTutorAsks(withGuideTarget(chapterTestScorecardVariant({
                name: nomen.name,
                code: nomen.code,
                phase: "full",
                response: fullResponse,
                deltaLine: ctDeltaLine,
                // qNumber + canonical id per question → the by-concept lens join
                // ([FU-CT-CONCEPT-LENS]); PersistedWorksheetQuestion satisfies
                // ConceptLensQuestion structurally.
                questions: paper.questions,
                downloading,
                // GRADED-STEP-BLOCK - the read-sheet action now TAKES the student to their
                // graded answer sheet inside the open scorecard, instead of closing the panel.
                // It was never a dead handler: the identical call is CORRECT on Check & Improve,
                // which renders a bespoke graded view in the page body underneath. This surface
                // has no such view, so closing dropped the student onto a summary card whose only
                // primary action reopened the panel they had just left - a loop with no way on.
                onReadSheet: revealGradedSheet,
                onPractise: practiseTopic,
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
                onRevisit: () => navigate(topicBackTo),
              }), ctGuideTarget), fullResponse, liveTutorAskFor), paper.worksheetId), fullResponse, openMark("fresh"), markBusy), fullResponse, {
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
