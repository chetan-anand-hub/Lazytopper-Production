import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { markMeSeen } from "../lib/nav/meSeen";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useIsDesktop } from "../hooks/useIsDesktop";
import { useSubscription } from "../hooks/useSubscription";
import {
  type ConceptMistakes,
  type ProgressWindow,
  type WindowedProgress,
  type WindowedProgressScope,
} from "../services/progressStore";
import type { MistakeLogEntry } from "../services/mistakeLogService";
// ME-ENGINE-1 PR-1 — every number on this page comes from the ONE shared read model (the
// one the sidebar Mistake Intelligence widget joins next, [FU-ME1-WIDGET-GATE]), with its one topic canonicaliser
// and its one mistake group split.
import {
  ME_DEFAULT_WINDOW,
  mistakeLossByGroup,
  readStudyModel,
  rungNamesWeakness,
  type MistakeView,
  type StudyReadModel,
} from "../services/progressReadModel";
// TUTOR-FIX-2 (T2) — Me's pure marks derivations live in services/meSplit (moved verbatim so the
// Tutor brief applies the SAME functions); re-exported so every existing import is unchanged.
import { lostMarksOf, splitPaperMarks, viewRowsFrom, type PaperSplit, type ViewRow } from "../services/meSplit";
// eslint-disable-next-line react-refresh/only-export-components
export { lostMarksOf, splitPaperMarks, viewRowsFrom };
export type { PaperSplit, ViewRow };
// MI-HOME-SYNC — the chapter list, the paper choice and the Practise href builders live in
// services/meHomeSummary (moved verbatim) so Home, the sidebar and Quick Practice show exactly
// Me's numbers and hrefs; re-exported so every existing import is unchanged.
import {
  ME_CONCEPT_CTX,
  ME_ROUTE_CTX,
  buildChapters,
  meChapterPractisePath,
  meConceptPractisePath,
  mePaperOf,
  mistakeLossByType,
} from "../services/meHomeSummary";
// eslint-disable-next-line react-refresh/only-export-components
export { buildChapters };
import { summarizeCareless } from "../services/mistakeInsightsService";
import { MISTAKE_TYPE_LABEL, UNTYPED_MARKS_NOTE } from "../lib/mistakeDisplay";
import { buildActionableDesktopTopicHubContent } from "../lib/desktop/topicHubContent";
import { meReturnTo, meSectionFromHash } from "../lib/nav/meBack";
import { withQuery, type DesktopRouteContext, type DesktopSubject } from "../lib/desktop/navigation";
import { conceptSetClick, resolveConceptSetPath, type ConceptSetContext } from "../lib/desktop/conceptSetPath";
import { UpgradeSheet } from "../components/subscription/UpgradeSheet";
// SETTINGS-USAGE-1: the fair-use card moved to Settings; an old /me#usage link opens it there.
import { requestOpenSettings } from "../components/account/settingsDoor";
import ShareWithParentsButton from "../components/parentReport/ShareWithParentsButton";
import { FULL_MAX_FIX, FULL_MAX_TESTS, type ParentFullReport } from "../components/parentReport/parentReportModel";
// ME-RESULTS-1 - "My results · N": every graded result in one place (the key only; its read and panel load lazily).
import MeResultsEntry, { useMeResults } from "../components/meResults/MeResultsEntry";
import { ME_RESULT_LABEL, withMeSource, type MeResultRow } from "../components/meResults/meResultsModel";
import { lazySheet } from "../lib/lazySheet";
import type { MeResultSheetProps } from "../components/meResults/MeResultSheet";
import { usePendingPapers } from "../components/home/usePendingPapers";
import { boardEstimateDisabled } from "../lib/fullmock/boardEstimateFlag";
import { boardPassPriceLine } from "../config/pricing";
import { isPaidPremium } from "../services/subscriptionService";
import { paperNameWithoutCode } from "../lib/paperName";
// ME-PROGRESS-3 - the rebuilt Progress layout (approved mock-up, 14 Dec 2026).
import {
  AwaitingStrip,
  BoardPassOffer,
  ChapterCoverage,
  EasyMarks,
  ExamTechnique,
  FixFirst,
  FixHeld,
  HowWeCount,
  LeftBlank,
  PROGRESS_CSS,
  WeekEffort,
  WhereYouStand,
  type NavState,
} from "../components/meProgress/ProgressSections";
import {
  boardEstimateLockedLine,
  awaitingCounts,
  boardPredictionFor,
  coverageFor,
  dailyQuestions,
  lastTestOf,
  testPointsFor,
  weeklyEffort,
  type BoardPrediction,
  type CoverageRow,
  type DayBar,
  type TestPoint,
} from "../components/meProgress/progressModel";
import { selectMiCard } from "../lib/mi/miCardSummary";
import { paperLookupFromRecords } from "../services/mistakeRetry";
import { fixAreasFrom, miSummaryLine, redoGroupsFrom, redoPlanFrom, tutorPathForConcept, type FixConcept } from "../components/meProgress/fixModel";

// The graded sheet / scorecard of a result opens IN this page (a lazy chunk; nothing here reaches Me's first load).
const MeResultSheet = lazySheet<MeResultSheetProps>(() => import("../components/meResults/MeResultSheet"));


/**
 * MeProgressPage - ONE responsive Me / Progress surface for every width.
 *
 * ME-2 (Wave ME-C) rebuilt this page's PRESENTATION on the v7.1 prototype. #631's
 * convergence (one page file, `useIsDesktop()` at 1024px, never two page files) is
 * kept, not re-done. This surface is presentation + wiring ONLY: it reads existing
 * services and changes no counting rule, no store and no grader.
 *
 * ONE STREAM, SO THE NUMBERS RECONCILE (owner-ruled).
 *   Every marks figure on this page comes from ONE read - `getWindowedProgress`.
 *   The hero is the truth; the three deeper views are partitions of it, and each
 *   carries an explicit "not yet traced" remainder so all three add up to the hero.
 *   The remainders are REAL holes in the data, not padding:
 *     - `buildTopicRung` drops a point whose topicKey is unresolvable,
 *     - `concepts` is bank-matched only (C&I and chapter-echo rows stay silent),
 *     - `marksTrend` stays silent below 3 measurable points per half.
 *   The mistake log is used for ONE thing only: SPLITTING the already-known lost
 *   marks into the owner's three groups (lib/mistakeDisplay). When the two streams disagree (the log
 *   attributes more than the graded stream lost) we say WHAT was lost and refuse to
 *   say WHY - see `splitPaperMarks`.
 *
 * TWO PAPERS, NEVER MIXED. Maths and Science are two separate 80-mark exams.
 *   Subject purity is achieved by SCOPING THE READ (`getWindowedProgress(uid, w,
 *   { subject })`), not by filtering afterwards - `concepts` and `sections` rungs
 *   carry no subject of their own and could not be filtered after the fact.
 *
 * HONEST-OR-SILENT, AT SENTENCE LEVEL:
 *   - No sample data. A block renders only when its read returns data; the first-run
 *     state shows a NAMED EXAMPLE student behind a dashed frame and an explicit
 *     "Example - not your marks" tag, and never the student's own name.
 *   - SCORECARD-MI-1 (owner rulings 5 Oct): knowledge gap = conceptual, exam technique =
 *     presentation, careless = calculation + silly. Only a knowledge gap may tag a chapter;
 *     careless and exam-technique losses are named in the mix and the easy-marks card and
 *     are NEVER a chapter weakness. That is the moat. The grouping lives in ONE module.
 *   - MARKS, NEVER PERCENTAGES. `RungTrend` carries `marksScored`/`marksAvailable`;
 *     the before/now percentages exist but are not a student-facing unit here.
 *
 * BACK-NAV CONTRACT: every outbound CTA carries BOTH mechanisms -
 *   `?source=me&returnTo=/me` AND `state:{ back, backLabel }`. Never a bare <a href>:
 *   a plain href drops location.state and the destination loses its Back button.
 *
 * THE PICKER SHEET IS PORTALLED TO `document.body` ON PURPOSE. The page renders
 *   inside `<main class="animate-float-up">`, whose `transform` becomes the
 *   containing block for `position: fixed` descendants. Without the portal the sheet
 *   is trapped under the mobile BottomNav while every wording assertion still passes.
 *   `AccountDataControls` documents the same defect; do not "tidy" either portal away.
 *
 * No new dependency, no Tailwind, inline SVG only. Static styling is class-driven
 * from one injected stylesheet; the only inline style objects are DATA-DRIVEN values
 * (a bar segment's width and tone), per the CLAUDE.md section 7 ruling for this page.
 */

const ROUTE_CTX: DesktopRouteContext = ME_ROUTE_CTX;
const BACK_LABEL = "Back to Progress";
const BACK_STATE = { back: "/me", backLabel: BACK_LABEL } as const;
// WEAK-AREA-DIRECT: a concept row's Practise also carries `?backLabel=` (as the Topic Hub's concept
// rows do), so Back reads right even where nav-state is lost (a reload, a shared link).
/** ME-PROGRESS-4 - every card puts ITS OWN `#section` on the returnTo, so Back ("← Progress") lands on the card the student left. */
const sectionCtx = (id: string): DesktopRouteContext => ({ ...ROUTE_CTX, returnTo: meReturnTo(id) });
const FIX_CTX: ConceptSetContext = { ...ME_CONCEPT_CTX, returnTo: meReturnTo("me-fix") };
const EASY_CTX = sectionCtx("me-easy-marks");
const COVERAGE_CTX = sectionCtx("me-coverage");


const WINDOWS: Array<{ value: ProgressWindow; label: string }> = [
  { value: "week", label: "1 week" },
  { value: "2wk", label: "2 weeks" },
  { value: "month", label: "Month" },
];

const WINDOW_PHRASE: Record<ProgressWindow, string> = {
  week: "the last week",
  "2wk": "the last two weeks",
  month: "the last month",
  "4mo": "the last four months",
};

/** The navy card's title word: "Maths · this month". */
const WINDOW_WORD: Record<ProgressWindow, string> = {
  week: "this week",
  "2wk": "last 2 weeks",
  month: "this month",
  "4mo": "last 4 months",
};

/** The two papers. Two separate 80-mark exams - nothing below the switch mixes them. */
const PAPERS: DesktopSubject[] = ["Maths", "Science"];

/** `SessionSubject` is LOWERCASE ("maths" | "science") - the scope key, not the label. */
type PaperScopeKey = NonNullable<WindowedProgressScope["subject"]>;
const paperScopeKey = (paper: DesktopSubject): Extract<PaperScopeKey, "maths" | "science"> =>
  paper === "Science" ? "science" : "maths";

/* ------------------ query helpers - BOTH nav mechanisms ------------------ */

/** Appends the query half of the back-nav contract to a plain internal path. */
function withMeQuery(path: string): string {
  const params = new URLSearchParams();
  if (ROUTE_CTX.source) params.set("source", ROUTE_CTX.source);
  if (ROUTE_CTX.returnTo) params.set("returnTo", ROUTE_CTX.returnTo);
  return withQuery(path, params);
}



const round1 = (n: number): number => Math.round(n * 10) / 10;

/**
 * The remainder row's sentence — OR-LIVE L5 (binding): it says ONLY what is true. It never
 * names a cause it does not know (the old "The grader took these marks…" was false for marks
 * that were simply not attempted, e.g. an unanswered MCQ).
 */
export function remainderSentence(split: Pick<PaperSplit, "splitKnown">): string {
  return split.splitKnown
    ? `${REMAINDER_KNOWN_LEAD} ${UNTYPED_MARKS_NOTE}`
    : "We can see which marks went, but not yet why, so we are not going to guess.";
}

/** MI-COPY (owner ask, 16 Oct 2026) — the known-split remainder's own first sentence; the shared
 *  tap-the-answer sentence (lib/mistakeDisplay) follows it, "check a written answer" a link. */
const REMAINDER_KNOWN_LEAD = "No mistake type is recorded for these marks — some may be questions you did not attempt.";

/**
 * ME-CONCEPT-1 — the small note on a concept row: its live mistakes by type (COUNTS, as the
 * grader wrote them — never a %) and how many were won back. Null when the row carries no
 * per-concept mistakes (below Me's weakness gate the read model fills none) or none to print.
 */
export function conceptMistakesNote(m: ConceptMistakes | null | undefined): string | null {
  if (!m || !(m.live > 0)) return null;
  const parts: string[] = [];
  for (const t of ["conceptual", "calculation", "silly", "presentation"] as const) {
    const n = Number(m.byType?.[t]) || 0;
    if (n > 0) parts.push(`${MISTAKE_TYPE_LABEL[t]} ${n}`);
  }
  if (m.wonBack.count > 0) parts.push(`${m.wonBack.count} won back`);
  return parts.length ? parts.join(" · ") : null;
}

/**
 * The marks a view cannot yet attribute. The hero is the truth and is never shrunk to
 * match the finest grain - the difference is stated in words instead. A student will
 * add the rows up, so this row is what makes the sum come out right.
 */
export function remainderOf(heroLost: number, rows: ViewRow[]): number {
  const sum = rows.reduce((total, r) => total + r.lost, 0);
  return Math.max(0, round1(heroLost - sum));
}

/**
 * COPY-FIXES-2 — WHY marks are not traced to a row, said truthfully. `matchedLost` is the marks
 * lost on answers that DID match a bank row (read model `lostMatched`); the part of it the listed
 * rows do not cover is "too few answers yet", and only the rest of the remainder is "no bank match".
 * No matched figure (an older read) keeps the original line: it claims nothing new.
 */
export function remainderNote(remainder: number, rows: ViewRow[], matchedLost: number | undefined, noun: string): string {
  const NO_MATCH = "These count in the total above. They come from answers we could not match to a bank question.";
  if (typeof matchedLost !== "number") return NO_MATCH;
  const listed = rows.reduce((total, r) => total + r.lost, 0);
  const tooFew = Math.min(remainder, Math.max(0, round1(matchedLost - listed)));
  if (tooFew <= 0.05) return NO_MATCH;
  if (remainder - tooFew <= 0.05) {
    return `Not enough answers yet to name ${noun} \u2014 keep practising and it will appear.`;
  }
  return (
    `Some of these come from answers we could not match to a bank question; the rest do not yet ` +
    `have enough answers to name ${noun} \u2014 keep practising and they will appear.`
  );
}

/**
 * The `?concept=` value for a Topic Hub arrival, or null.
 *
 * `BoardConcept` is `{name, oneLineUse, marks}` - it has NO key field, so a concept's
 * identity IS its name, and `DesktopTopicHubPage` (#647) resolves the param with a
 * full-string `boardEssentials.find((c) => c.name === raw)`. Anything slugified,
 * canonicalised or lower-cased silently fails to match.
 *
 * So this does not TRANSFORM a candidate - it CONFIRMS one. A candidate that is not
 * verbatim a `boardEssentials` name yields null and the link then carries no `concept`
 * at all: an honest arrival with no highlight beats a param that quietly never matches.
 */
export function resolveArrivalConcept(
  topicSlug: string | null | undefined,
  candidates: Array<string | null | undefined>,
): string | null {
  if (!topicSlug) return null;
  const essentials = buildActionableDesktopTopicHubContent(topicSlug)?.boardEssentials;
  if (!essentials || essentials.length === 0) return null;
  for (const candidate of candidates) {
    const raw = typeof candidate === "string" ? candidate.trim() : "";
    if (!raw) continue;
    const hit = essentials.find((c) => c.name === raw);
    if (hit) return hit.name;
  }
  return null;
}

// MI-HOME-SYNC — `Chapter` and `buildChapters` moved VERBATIM to services/meHomeSummary
// (imported and re-exported above), so Home reads the same chapter list as this page.


/* ------------------ inline glyphs ------------------ */

const LockGlyph = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width={size} height={size}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0110 0v4" />
  </svg>
);

const ArrowRightGlyph = ({ size = 15 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width={size} height={size}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const NAV_STATE: NavState = BACK_STATE;

/* ------------------ page ------------------ */

export default function MeProgressPage() {
  const navigate = useNavigate();
  const location = useLocation();
  // SETTINGS-USAGE-1: old "See usage" links (/me#usage) open Settings at the limits ONCE, then the
  // hash is cleared so back / refresh does not reopen it.
  const usageHashHandled = useRef(false);
  useEffect(() => {
    if (location.hash !== "#usage") {
      usageHashHandled.current = false;
      return;
    }
    if (usageHashHandled.current) return;
    usageHashHandled.current = true;
    requestOpenSettings("usage");
    // Clear the hash THROUGH THE ROUTER (not raw history): a remount (resize across the desktop
    // breakpoint swaps the shell) and router-built links must no longer see #usage.
    navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: location.state });
  }, [location.hash, location.pathname, location.search, location.state, navigate]);
  const isDesktop = useIsDesktop();
  const { user, loading } = useAuth();
  // NAV-PRICING-1 — opening Me marks any graded paper seen (clears the phone avatar's "new" dot).
  const meUid = user?.uid;
  useEffect(() => {
    markMeSeen(meUid);
  }, [meUid]);
  // EARLY-PAYWALL-1 — `hydrated` = this uid's cloud entitlement has been read. Until then a free-looking
  // status is UNKNOWN (never "no Board Pass"), so the Board Pass offer waits for it.
  const { status, hydrated } = useSubscription();
  const holdsBoardPass = isPaidPremium(status);

  // The cross-device reads need a REAL account. A local/browse session has no
  // server-side progress, and we say so rather than inventing one.
  const realUid = user && !user.isLocalSession ? user.uid : null;

  const [windowSel, setWindowSel] = useState<ProgressWindow>(ME_DEFAULT_WINDOW);
  const [paper, setPaper] = useState<DesktopSubject>("Maths");
  const [paperTouched, setPaperTouched] = useState(false);
  const [openRow, setOpenRow] = useState<MeResultRow | null>(null);

  const [all, setAll] = useState<WindowedProgress | null>(null);
  // Tracks the UNSCOPED read specifically. Without it, the window between the two
  // reads resolving renders "you have no work yet" to a student who does.
  const [allLoading, setAllLoading] = useState(true);
  const [data, setData] = useState<WindowedProgress | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  // ME-ENGINE-1 PR-1 — the live mistakes of the window from the SAME shared read: both papers
  // (the has-data decision) and the chosen paper (the split, chapters, retry candidates).
  const [mistakeLogs, setMistakeLogs] = useState<MistakeLogEntry[]>([]);
  const [paperMistakes, setPaperMistakes] = useState<MistakeView | null>(null);
  // The chosen paper's whole read model, so "weak" is asked of the ONE shared rule (services/weakAreas).
  const [paperModel, setPaperModel] = useState<StudyReadModel | null>(null);
  // The UNSCOPED window read as a whole: the MI card (the sidebar's own model) is selected from it, so the page reconciles to it.
  const [allModel, setAllModel] = useState<StudyReadModel | null>(null);
  const [premiumBlock, setPremiumBlock] = useState<string | null>(null);

  /* -- the UNSCOPED read: both papers' totals for the switch + the has-data decision -- */
  useEffect(() => {
    let cancelled = false;
    setAllLoading(true);
    void (async () => {
      try {
        const next = await readStudyModel(realUid, { window: windowSel });
        if (!cancelled) {
          setAll(next.progress);
          setAllModel(next);
          setMistakeLogs(next.mistakes.entries);
        }
      } catch {
        // Honest degradation: no data beats a guessed number.
        if (!cancelled) {
          setAll(null);
          setAllModel(null);
          setMistakeLogs([]);
        }
      } finally {
        if (!cancelled) setAllLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [realUid, windowSel]);

  /* -- the SCOPED read: everything below the paper switch, for ONE paper only -- */
  useEffect(() => {
    let cancelled = false;
    setDataLoading(true);
    void (async () => {
      try {
        const next = await readStudyModel(realUid, { window: windowSel, subject: paperScopeKey(paper) });
        if (!cancelled) {
          setData(next.progress);
          setPaperMistakes(next.mistakes);
          setPaperModel(next);
        }
      } catch {
        if (!cancelled) {
          setData(null);
          setPaperMistakes(null);
          setPaperModel(null);
        }
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [realUid, windowSel, paper]);

  /* -- derived -- */

  const subjectRungs = useMemo(() => all?.subjects ?? [], [all]);

  // The paper the student most likely came for: the one with more marks on the table.
  // Once they touch the switch it is theirs and we never move it under them.
  useEffect(() => {
    if (paperTouched || subjectRungs.length === 0) return;
    // MI-HOME-SYNC — the same choice Home makes (services/meHomeSummary `mePaperOf`, moved here).
    const best = mePaperOf(subjectRungs);
    if (best) setPaper(best);
  }, [subjectRungs, paperTouched]);

  // The chosen paper's live mistakes, scoped by the read model's ONE subject split.
  const paperLogs = useMemo(() => paperMistakes?.entries ?? [], [paperMistakes]);
  const paperByChapter = useMemo(() => paperMistakes?.byChapter ?? {}, [paperMistakes]);
  const paperHabits = useMemo(() => paperMistakes?.habits ?? [], [paperMistakes]);

  const paperRung = useMemo(
    () => subjectRungs.find((r) => r.key.toLowerCase() === paperScopeKey(paper)) ?? null,
    [subjectRungs, paper],
  );
  const split = useMemo(() => splitPaperMarks(paperRung, paperLogs), [paperRung, paperLogs]);

  // MCQ-TYPE-2 — the careless-HABIT counts include the 0-mark habits; their marks are 0.
  const careless = useMemo(() => summarizeCareless([...paperLogs, ...paperHabits]), [paperLogs, paperHabits]);

  /* The saved results behind the trend, the estimate, the test list and the weekly effort (the SAME read "My results" lists;
     real records only). `resultsState` is "loading" until it lands, so nothing is drawn from a guess. */
  const { state: resultsState } = useMeResults(realUid);
  const resultsReady = resultsState.status === "ready";
  const resultRows = useMemo(() => (resultsState.status === "ready" ? resultsState.rows : []), [resultsState]);
  const rowById = useMemo(() => new Map(resultRows.map((r) => [r.record.id, r])), [resultRows]);
  const testPoints = useMemo(() => testPointsFor(resultRows, paperScopeKey(paper)), [resultRows, paper]);
  const lastTest = useMemo(() => lastTestOf(testPoints), [testPoints]);
  const windowStart = paperModel?.range?.start ?? 0;
  const windowTests = useMemo(() => testPoints.filter((p) => p.at >= windowStart).slice().reverse(), [testPoints, windowStart]);
  const nowMs = Date.now();
  const effort = useMemo(() => weeklyEffort(resultRows, nowMs), [resultRows, nowMs]);
  const dayBars = useMemo(() => dailyQuestions(resultRows, nowMs), [resultRows, nowMs]);
  const coverage = useMemo(() => coverageFor(data?.topics ?? [], paper), [data, paper]);
  const prediction = useMemo<BoardPrediction>(() => {
    const p = boardPredictionFor(resultRows, paperScopeKey(paper), boardEstimateDisabled());
    return resultsReady ? p : { ...p, state: "loading" };
  }, [resultRows, paper, resultsReady]);

  /* "N answer sheets waiting to be graded" - the Home strip's own read (papers still waiting for an answer sheet). */
  const { papers: waitingPapers } = usePendingPapers(user);
  const awaiting = useMemo(() => awaitingCounts(waitingPapers), [waitingPapers]);
  const awaitingHref = waitingPapers[0] ? withMeSource(waitingPapers[0].href) : withMeQuery("/practice-hub");

  const booting = dataLoading || allLoading;

  const hasAnyWork =
    (all?.subjects.length ?? 0) > 0 ||
    (all?.topics.length ?? 0) > 0 ||
    (all?.concepts.length ?? 0) > 0 ||
    (all?.sections.length ?? 0) > 0 ||
    (all?.mistakeTypes.length ?? 0) > 0 ||
    mistakeLogs.length > 0 ||
    resultRows.length > 0;

  const quickPracticePath = withMeQuery(`/practice/10/${paper}`);
  const mockPath = withMeQuery(`/full-mock/10/${paper}`);
  // LEFT BLANK is time and exam strategy: a TIMED drill (Quick Practice, timer on) for this paper, back to this card.
  const blankDrillPath = withQuery(`/practice/10/${paper}`, new URLSearchParams({ scope: "full-subject", timed: "1", source: "me", returnTo: meReturnTo("me-left-blank") }));

  const showWork = hasAnyWork && !booting;
  // ME-PROGRESS-4 - back from a card's page ("← Progress" -> /me#me-easy-marks) restores the student's place: once the page has
  // content, scroll to that card. Once per section, so it never fights the student's own scrolling.
  const returnSection = meSectionFromHash(location.hash);
  const scrolledSection = useRef<string | null>(null);
  useEffect(() => {
    if (!returnSection || !showWork || !resultsReady || scrolledSection.current === returnSection) return;
    const el = document.getElementById(returnSection);
    if (!el) return;
    scrolledSection.current = returnSection;
    el.scrollIntoView?.({ block: "start" });
  }, [returnSection, showWork, resultsReady]);
  // Me's ONE gate for this paper: below it nothing names a weakness (an easy-marks figure, a concept).
  const gate = rungNamesWeakness(paperRung);

  // FIX THESE FIRST - the weak areas the ONE weak rule names (open conceptual marks), biggest first: the SAME list, from the SAME
  // unscoped window read, the sidebar MI card counts as "N weak areas" (ME-PROGRESS-5).
  const fixConcepts = useMemo<FixConcept[]>(
    () => (gate && all ? fixAreasFrom(all, paper, paperByChapter) : []),
    [gate, all, paper, paperByChapter],
  );
  // "Fix this" opens the FOCUSED set (topic + focus + focusBankIds + strictFocus) of the area's weakest open concept, so practice stays
  // auto-filtered to the weakness; only an area with no resolvable concept falls back to the chapter practice path.
  const weakestRef = useCallback(
    (c: FixConcept) => (c.concepts?.[0] ? { label: c.concepts[0], ...(c.chapterKey ? { chapter: c.chapterKey } : {}) } : null),
    [],
  );
  const [fixResolved, setFixResolved] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    fixConcepts.slice(0, 12).forEach((c) => {
      const ref = weakestRef(c);
      if (!ref) return;
      const k = `${paper}|${c.key}`;
      resolveConceptSetPath(paper, ref, FIX_CTX).then(
        (to) => { if (live) setFixResolved((m) => (m[k] === to ? m : { ...m, [k]: to })); },
        () => undefined,
      );
    });
    return () => { live = false; };
  }, [fixConcepts, paper, weakestRef]);
  const fixHref = useCallback(
    (c: FixConcept) => {
      const ref = weakestRef(c);
      if (ref) return fixResolved[`${paper}|${c.key}`] ?? meConceptPractisePath(paper, ref, FIX_CTX);
      return c.slug ? meChapterPractisePath({ slug: c.slug, subject: paper, label: c.label }, FIX_CTX) : meConceptPractisePath(paper, { label: c.label, ...(c.chapterKey ? { chapter: c.chapterKey } : {}) }, FIX_CTX);
    },
    [paper, weakestRef, fixResolved],
  );
  const onFix = useCallback(
    (c: FixConcept) => {
      const ref = weakestRef(c);
      return ref ? conceptSetClick(navigate, paper, ref, FIX_CTX, BACK_STATE) : undefined;
    },
    [navigate, paper, weakestRef],
  );
  const topConcept = fixConcepts[0] ?? null;
  const doNext = topConcept
    ? { label: topConcept.label, marks: topConcept.marks, to: fixHref(topConcept), onClick: onFix(topConcept) }
    : null;

  // The sidebar MI card's own selection for this paper (same model, same selector): every figure on this page reconciles to it.
  const miCard = useMemo(
    () => (allModel && gate ? selectMiCard(allModel, paper === "Maths" ? "maths" : "science", FIX_CTX) : null),
    [allModel, paper, gate],
  );
  const miRow = (k: string) => miCard?.rows.find((r) => r.key === k)?.marks ?? 0;
  const presentationMarks = Math.round(miRow("presentation") * 10) / 10;
  const wrongTapMarks = Math.round(miRow("wrongTap") * 10) / 10;
  const techniqueShown = gate && presentationMarks + wrongTapMarks > 0;
  const summaryLine = miSummaryLine(miCard, WINDOW_WORD[windowSel], fixConcepts);

  // EASY MARKS - careless (calculation + silly) marks, with the exact questions to re-do.
  // Careless = calculation + silly MARKS: the ONE per-type rule Home's tiles read (services/meHomeSummary mistakeLossByType); the
  // per-slip summary is the fallback for an entry that carries no per-type marks.
  const typeMarks = useMemo(() => mistakeLossByType(paperLogs), [paperLogs]);
  const easy = useMemo(() => {
    const byGroup = Math.round(mistakeLossByGroup(paperLogs).careless * 10) / 10;
    return byGroup > 0
      ? { marks: byGroup, calculation: typeMarks.calculation, silly: typeMarks.silly }
      : { marks: careless.marksLost, calculation: careless.calculationCount, silly: careless.sillyCount };
  }, [typeMarks, paperLogs, careless]);
  const easyShown = gate && easy.marks > 0;
  // A paper question's mistake id is paper-scoped (`fm:<paper>:q30`); the saved record of that paper lists its bank ids in order.
  const paperLookup = useMemo(() => paperLookupFromRecords(resultRows.map((r) => r.record)), [resultRows]);
  const redoGroups = useMemo(
    () => (easyShown ? redoGroupsFrom([...paperLogs, ...paperHabits], paper, { ...EASY_CTX, backLabel: BACK_LABEL }, paperLookup) : []),
    [easyShown, paperLogs, paperHabits, paper, paperLookup],
  );
  const redoPlan = useMemo(() => redoPlanFrom(redoGroups, paper, { ...EASY_CTX, backLabel: BACK_LABEL }), [redoGroups, paper]);
  // LEFT BLANK - not-attempted marks, never counted as weak.
  const blankMarks = split?.notAttempted ?? 0;

  const testName = useCallback(
    (p: TestPoint): string => {
      const row = rowById.get(p.id);
      if (!row) return p.kind === "full-mock" ? "Full Mock" : "Chapter Test";
      return paperNameWithoutCode(row.record.title, row.record.id) || ME_RESULT_LABEL[row.kind];
    },
    [rowById],
  );
  const openTest = useCallback(
    (id: string) => {
      const row = rowById.get(id);
      if (row) setOpenRow(row);
    },
    [rowById],
  );

  /* "Share full report with parents" - the WHOLE page as one parent report, from the same figures the page shows. */
  const fullReport = useMemo<ParentFullReport | null>(() => {
    if (!showWork) return null;
    const strong = coverage.filter((r) => r.tone === "good").length;
    const needsWork = coverage.filter((r) => r.tone === "mid" || r.tone === "low").length;
    return {
      title: `${paper} · ${WINDOW_WORD[windowSel]}`,
      windowLabel: WINDOW_WORD[windowSel],
      estimateLockedLine: boardEstimateLockedLine(prediction.n),
      estimate: prediction.state === "ready" ? { low: prediction.low, high: prediction.high } : null,
      lastMock: prediction.lastMock,
      tests: windowTests.slice(0, FULL_MAX_TESTS).map((p) => ({ name: testName(p), score: `${p.awarded}/${p.total}` })),
      fix: fixConcepts.slice(0, FULL_MAX_FIX).map((c) => ({ concept: c.label, chapter: c.chapterLabel, marks: c.marks })),
      easyMarks: easyShown ? { marks: easy.marks, calculation: easy.calculation, silly: easy.silly } : null,
      leftBlank: blankMarks > 0 ? blankMarks : null,
      coverage: { practised: coverage.filter((r) => r.practised).length, total: coverage.length, strong, needsWork },
      week: {
        questions: effort.thisWeek.questions,
        tests: effort.thisWeek.tests,
        days: effort.thisWeek.days,
        bars: dayBars.map((b) => ({ label: b.label, questions: b.questions, tone: b.tone })),
        noStudyDays: dayBars.filter((b) => b.tone === "none").length,
      },
    };
  }, [showWork, paper, windowSel, prediction, windowTests, testName, fixConcepts, easyShown, careless, blankMarks, coverage, effort, dayBars]);

  /* -- the signed-out locked hero --
     NOTE, verified on trunk: `/me` is wrapped in <RequireAuth>, which redirects a
     user-less visitor to /login, so this branch is not reachable THROUGH THE ROUTE
     today. It is retained deliberately: it is the surface's honesty contract, it is
     the only correct render if the page is ever mounted outside RequireAuth, and
     deleting it would silently drop a locked-state guarantee. */
  if (!loading && !user) {
    return (
      <div className="lt-me lt-me--locked">
        <style>{ME_CSS}</style>
        <div className="lt-me__card lt-me__signin">
          <div className="lt-me__lock-badge" aria-hidden="true">
            <LockGlyph size={18} />
          </div>
          <div>
            <div className="lt-me__eyebrow">Sign in to see your progress</div>
            <h1 className="lt-me__signin-title">
              Your study mirror needs saved attempts.
            </h1>
            <p className="lt-me__empty-body">
              Sign in to save your practice attempts and graded answers. Your marks,
              your weak chapters and your before&rarr;now trend all derive from real
              saved data &mdash; nothing is invented while you&rsquo;re signed out.
            </p>
            <button
              type="button"
              className="lt-me__cta lt-me__cta--accent"
              data-testid="me-login-cta"
              onClick={() =>
                navigate(
                  withQuery(
                    "/login",
                    new URLSearchParams({
                      reason: "open-progress",
                      redirect: "/me",
                    }),
                  ),
                )
              }
            >
              <span>Sign in to open progress</span>
              <ArrowRightGlyph />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- the paper switch ---------- */
  const paperSwitch = (
    <div className="lt-me__papers" role="group" aria-label="Which paper">
      {PAPERS.map((p) => (
        <button
          key={p}
          type="button"
          className={`lt-me__paper${paper === p ? " lt-me__paper--on" : ""}`}
          aria-pressed={paper === p}
          data-testid={`me-paper-${p.toLowerCase()}`}
          onClick={() => {
            setPaper(p);
            setPaperTouched(true);
          }}
        >
          {p}
        </button>
      ))}
    </div>
  );

  const showBoardPassOffer = !!realUid && hydrated && !holdsBoardPass && !booting;

  return (
    <div className={`lt-me${isDesktop ? " lt-me--desktop" : " lt-me--mobile"}`}>
      <style>{ME_CSS}{PROGRESS_CSS}</style>

      {/* 1) HEADER: title, Maths / Science, window chips, and the existing "My results" dropdown (green key). */}
      <header className="lt-me__header lt-pr__header">
        {/* Rename (13 Dec 2026): "Me" is "Progress" on a phone and "Progress & results" on a desktop. */}
        <h1 className="lt-me__title">{isDesktop ? "Progress & results" : "Progress"}</h1>
        <div className="lt-me__controls">
          {hasAnyWork ? paperSwitch : null}
          <div className="lt-me__windows" role="group" aria-label="Progress window">
            {WINDOWS.map((w) => (
              <button
                key={w.value}
                type="button"
                className={`lt-me__chip${windowSel === w.value ? " lt-me__chip--on" : ""}`}
                aria-pressed={windowSel === w.value}
                onClick={() => setWindowSel(w.value)}
              >
                {w.label}
              </button>
            ))}
          </div>
          {/* ME-RESULTS-1 - "My results · N": every graded sheet and scorecard from every surface, one compact key whose panel lists
              them. ME-PROGRESS-3: a row opens its graded sheet IN this page (no navigation). */}
          <div className="lt-me__results">
            <MeResultsEntry
              uid={realUid}
              onNavigate={(href) => navigate(href, { state: BACK_STATE })}
              onOpenResult={(row) => setOpenRow(row)}
            />
          </div>
        </div>
      </header>

      {booting ? (
        <p className="lt-me__empty-body" data-testid="me-booting">
          Reading your saved work&hellip;
        </p>
      ) : !hasAnyWork ? (
        <FirstRun practiceAttempts={all?.activity.practiceAttempts ?? 0} quickPracticePath={quickPracticePath} paper={paper} />
      ) : (
        <>
          {/* 2) ONE navy "Where you stand" card: predicted board score + score trend + every graded test. */}
          <WhereYouStand
            paper={paper}
            windowWord={WINDOW_WORD[windowSel]}
            prediction={prediction}
            points={testPoints}
            windowTests={windowTests}
            testName={testName}
            onOpenTest={openTest}
            last={lastTest}
            doNext={doNext}
            mockPath={mockPath}
            state={NAV_STATE}
            share={
              <ShareWithParentsButton placement="me" label="Share full report with parents" full={fullReport} className="lt-pr__btn" />
            }
          />

          {/* 3) answer sheets waiting to be graded (hidden at 0). */}
          <AwaitingStrip counts={awaiting} to={awaitingHref} state={NAV_STATE} />

          {/* 4 + 5 + 6) The reconciling line, Fix these first (full width), then Easy marks | Exam technique | Left blank. */}
          {summaryLine ? (
            <p className="lt-pr__summary" data-testid="me-mi-summary">
              {summaryLine}
            </p>
          ) : null}
          {fixConcepts.length === 0 && !gate ? <FixHeld /> : null}
          {fixConcepts.length > 0 ? (
            <FixFirst
              concepts={fixConcepts}
              fixHref={fixHref}
              onFix={onFix}
              tutorHref={(c) => tutorPathForConcept(paper, c, FIX_CTX)}
              state={NAV_STATE}
              windowPhrase={WINDOW_PHRASE[windowSel].replace("the last", "in the last")}
            />
          ) : null}
          {easyShown || techniqueShown || blankMarks > 0 ? (
            <div className="lt-pr__trio" data-testid="me-trio">
              {easyShown ? (
                <EasyMarks marks={easy.marks} calculation={easy.calculation} silly={easy.silly} plan={redoPlan} state={NAV_STATE} />
              ) : null}
              {techniqueShown ? (
                <ExamTechnique
                  presentation={presentationMarks}
                  wrongTaps={wrongTapMarks}
                  checkerPath={withMeQuery("/check-improve")}
                  mcqPath={quickPracticePath}
                  state={NAV_STATE}
                />
              ) : null}
              {blankMarks > 0 ? <LeftBlank marks={blankMarks} to={blankDrillPath} label="Start a timed drill →" state={NAV_STATE} /> : null}
            </div>
          ) : null}

          {/* 7) Chapter coverage + This week. */}
          <div className="lt-pr__rows">
            <div className="lt-pr__big">
              <ChapterCoverage
                rows={coverage}
                hrefFor={(r: CoverageRow) => meChapterPractisePath({ slug: r.slug, subject: paper, label: r.label }, COVERAGE_CTX)}
                state={NAV_STATE}
              />
            </div>
            <div className="lt-pr__small">
              <WeekEffort thisWeek={effort.thisWeek} lastWeek={effort.lastWeek} bars={dayBars} />
            </div>
          </div>

          {/* 8) Board Pass offer - ONLY for a student without a Board Pass. */}
          {showBoardPassOffer ? <BoardPassOffer priceLine={`${boardPassPriceLine()}`} to={withMeQuery("/pricing")} state={NAV_STATE} /> : null}

          {/* 9) folded explanation. */}
          <HowWeCount />
        </>
      )}

      {/* SETTINGS-1 (owner ruling 24 Oct 2026): this page shows only progress. The mascots switch and the DPDP controls
          moved to Settings in the avatar menu, and so did the fair-use "Your limits" card (SETTINGS-USAGE-1). */}

      {/* ME-PROGRESS-3: a result's graded sheet / scorecard opens HERE, over Progress (Close, Download graded sheet). */}
      {openRow && realUid ? <MeResultSheet uid={realUid} row={openRow} onClose={() => setOpenRow(null)} onFailed={() => setOpenRow(null)} /> : null}

      {premiumBlock ? (
        <UpgradeSheet
          featureLabel={premiumBlock}
          trialEndedAt={null}
          onClose={() => setPremiumBlock(null)}
        />
      ) : null}
    </div>
  );
}

/* ------------------ first run ------------------ */

/**
 * The first-run page: a brand-new student (no graded work) sees the WHOLE new layout as a SAMPLE - every card filled with the
 * example student "Aarav"'s numbers and tagged "Example - not your marks", behind a dashed frame, with one CTA at the top.
 * Nothing here is the student's own; the moment a real record exists the page renders real cards only (a card with no data of
 * its own is hidden, never filled with a sample). Marks only, never a percentage claimed as real.
 */
const EXAMPLE_DAY = 86_400_000;
const EXAMPLE_T0 = Date.UTC(2026, 10, 18);
const EXAMPLE_POINTS: TestPoint[] = [
  { id: "ex1", kind: "full-mock", at: EXAMPLE_T0, awarded: 38, total: 80, pct: 48 },
  { id: "ex2", kind: "chapter-test", at: EXAMPLE_T0 + 7 * EXAMPLE_DAY, awarded: 11, total: 20, pct: 55 },
  { id: "ex3", kind: "full-mock", at: EXAMPLE_T0 + 14 * EXAMPLE_DAY, awarded: 46, total: 80, pct: 58 },
  { id: "ex4", kind: "full-mock", at: EXAMPLE_T0 + 23 * EXAMPLE_DAY, awarded: 52, total: 80, pct: 65 },
];
const EXAMPLE_PREDICTION: BoardPrediction = { state: "ready", low: 56, high: 64, n: 3, lastMock: 52, leftOut: 0 };
const EXAMPLE_FIX: FixConcept[] = [
  { key: "ex-a", label: "Chemical equations and balancing", chapterKey: null, chapterLabel: "Chemical Reactions and Equations", slug: null, marks: 6, last: null },
  { key: "ex-b", label: "Digestion in humans", chapterKey: null, chapterLabel: "Life Processes", slug: null, marks: 4.5, last: null },
  { key: "ex-c", label: "Series and parallel circuits", chapterKey: null, chapterLabel: "Electricity", slug: null, marks: 3, last: null },
];
const EXAMPLE_COVERAGE: CoverageRow[] = [
  { key: "e1", label: "Light", slug: "light", practised: true, pct: 82, tone: "good" },
  { key: "e2", label: "Metals and Non-metals", slug: "metals", practised: true, pct: 60, tone: "mid" },
  { key: "e3", label: "Electricity", slug: "electricity", practised: true, pct: 34, tone: "low" },
  { key: "e4", label: "Our Environment", slug: "environment", practised: false, pct: null, tone: "none" },
];
const EXAMPLE_BARS: DayBar[] = [6, 14, 0, 18, 4, 4, 0].map((q, i) => ({
  day: `ex-d${i}`,
  label: ["M", "T", "W", "T", "F", "S", "S"][i],
  questions: q,
  tone: q === 0 ? "none" : q < 10 ? "light" : "active",
}));
const EXAMPLE_COUNTS = { total: 3, worksheets: 2, chapterTests: 0, mocks: 1, practiceSets: 0 };

function FirstRun({
  practiceAttempts,
  quickPracticePath,
  paper,
}: {
  practiceAttempts: number;
  quickPracticePath: string;
  paper: DesktopSubject;
}) {
  const done = Math.max(0, Math.min(5, practiceAttempts));
  const noop = () => undefined;
  return (
    <section className="lt-me__section" aria-label="What this page will show" data-testid="me-first-run">
      <div className="lt-me__card lt-me__unlock lt-pr__firstcta">
        <h2 className="lt-me__cardhead">This is where your marks will show up.</h2>
        <p className="lt-me__empty-body" data-testid="me-first-run-line">
          Everything below is a sample, so you can see the shape of the page. It fills in with your own results after your first graded test.
          {done > 0 ? ` ${done} of 5 answers graded so far.` : ""}
        </p>
        <Link className="lt-pr__btn" to={quickPracticePath} state={BACK_STATE} data-testid="me-first-test-cta">
          Take your first test to see your own
        </Link>
      </div>

      <div className="lt-me__example" data-testid="me-example-preview">
        <p className="lt-me__exnote">
          A made-up student, <b>Aarav</b>. None of these are your marks.
        </p>
        <div className="lt-pr__exstack" aria-hidden="true">
          <WhereYouStand
            paper={paper}
            windowWord="this month"
            prediction={EXAMPLE_PREDICTION}
            points={EXAMPLE_POINTS}
            windowTests={[]}
            testName={() => ""}
            onOpenTest={noop}
            last={lastTestOf(EXAMPLE_POINTS)}
            doNext={{ label: EXAMPLE_FIX[0].label, marks: EXAMPLE_FIX[0].marks, to: "#" }}
            mockPath="#"
            state={BACK_STATE}
            share={null}
            example
          />
          <AwaitingStrip counts={EXAMPLE_COUNTS} to="#" state={BACK_STATE} example />
          <div className="lt-pr__rows lt-pr__rows--top">
            <div className="lt-pr__big">
              <FixFirst concepts={EXAMPLE_FIX} fixHref={() => "#"} onFix={() => undefined} tutorHref={() => "#"} state={BACK_STATE} windowPhrase="in the last month" example />
            </div>
            <div className="lt-pr__small lt-pr__stack">
              <EasyMarks marks={4} calculation={3} silly={1} plan={{ path: null, included: [], fallbacks: [], marks: 0, count: 0 }} state={BACK_STATE} example />
              <LeftBlank marks={12} to="#" label="Take a timed full mock →" state={BACK_STATE} example />
            </div>
          </div>
          <div className="lt-pr__rows">
            <div className="lt-pr__big">
              <ChapterCoverage rows={EXAMPLE_COVERAGE} hrefFor={() => "#"} state={BACK_STATE} example />
            </div>
            <div className="lt-pr__small">
              <WeekEffort
                thisWeek={{ days: 5, tests: 3, answers: 18, questions: 46, studySeconds: 0, recordedDays: 0 }}
                lastWeek={{ days: 4, tests: 3, answers: 11, questions: 34, studySeconds: 0, recordedDays: 0 }}
                bars={EXAMPLE_BARS}
                example
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------ styles ------------------
   Class-driven. One injected stylesheet, no new dependency.

   WARNING: this is a TEMPLATE LITERAL. A single backtick anywhere inside it - even in
   a CSS comment - terminates the literal and kills the build. This repo has been bitten
   by exactly that twice. Do not add one.

   --me-navy is defined HERE and nowhere else: it is page-local, so it dies with any
   rebuild that forgets to carry it forward. */

const ME_CSS = `
.lt-me {
  --me-bg: hsl(210, 33%, 96%);
  --me-card: #ffffff;
  --me-border: hsl(215, 25%, 90%);
  --me-fg: hsl(220, 45%, 14%);
  --me-muted: hsl(220, 15%, 45%);
  --me-accent: hsl(152, 55%, 45%);
  --me-navy: hsl(222, 47%, 24%);
  --me-display: 'Fraunces', Georgia, serif;
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: var(--me-bg);
  color: var(--me-fg);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  padding: 20px 16px 120px; /* clears the floating WhatsApp button at bottom-right on phones */
  /* The surface owns its background to the fold - without this the page tint stops at
     the content and leaves a white band above the mobile BottomNav. */
  min-height: 100vh;
}
.lt-me--desktop { max-width: 1060px; margin: 0 auto; padding: 32px 32px 64px; gap: 24px; }

.lt-me__header { display: flex; flex-direction: column; gap: 6px; }
.lt-me__eyebrow {
  font-size: 11px; font-weight: 700; letter-spacing: 0.13em;
  text-transform: uppercase; color: var(--me-muted);
}
.lt-me__title {
  font-family: var(--me-display);
  font-size: clamp(22px, 5vw, 31px); font-weight: 700;
  margin: 4px 0 0; letter-spacing: -0.015em; line-height: 1.18;
}
.lt-me__lede { margin: 0; font-size: 14px; color: var(--me-muted); line-height: 1.55; }
.lt-me__parents { margin-top: 12px; }
.lt-me__parents:empty { display: none; }
.lt-me__results { margin: 0 0 12px; }
.lt-me__results:empty { display: none; }

.lt-me__windows, .lt-me__tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.lt-me__chip {
  padding: 7px 13px; border-radius: 999px;
  border: 1px solid var(--me-border); background: var(--me-card);
  color: var(--me-muted); font-size: 12.5px; font-weight: 600; cursor: pointer;
  font-family: inherit; min-height: 44px;
}
.lt-me__chip--on { background: var(--me-navy); border-color: var(--me-navy); color: #fff; }

.lt-me__hero, .lt-me__section { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.lt-me__card {
  background: var(--me-card); border: 1px solid var(--me-border);
  border-radius: 16px; padding: 18px;
  display: flex; flex-direction: column; gap: 12px; min-width: 0;
}
.lt-me__cardhead { font-size: 15px; font-weight: 700; }

/* --- paper switch --- */
.lt-me__papers {
  display: flex; gap: 6px; padding: 5px; background: hsl(210, 28%, 92%);
  border-radius: 12px; width: fit-content; max-width: 100%;
}
.lt-me__paper {
  font-family: inherit; font-size: 14px; font-weight: 700;
  padding: 8px 18px; border-radius: 9px; border: 1px solid transparent;
  background: transparent; color: var(--me-muted); cursor: pointer; min-height: 44px;
}
.lt-me__paper--on {
  background: var(--me-card); border-color: var(--me-border); color: var(--me-fg);
  box-shadow: 0 2px 6px rgba(7, 26, 61, 0.09);
}
.lt-me__paper small { display: block; font-size: 10.5px; font-weight: 600; color: var(--me-muted); margin-top: 1px; }
.lt-me__paper--on small { color: hsl(152, 55%, 30%); }

/* --- the bar. Numerals are var(--me-navy) at 700 weight, 19px on desktop and 16px
       below 1024px. They are NORMAL text at that size, so every segment tone has to
       clear 4.5:1 against navy on its own - measured live at 360px: secured 4.67,
       careless 4.82, gaps 4.84, unclassified 6.15. Nothing here leans on the
       large-text 3:1 exemption, which 16px/700 never qualified for anyway.
       A segment too narrow for its numeral prints nothing and the legend, which
       prints every number, carries it - see SEGMENT_NUMERAL_MIN_SHARE_PER_CHAR. --- */
.lt-me__barcap {
  display: flex; justify-content: space-between; align-items: baseline;
  font-size: 12px; color: var(--me-muted); font-weight: 600;
}
.lt-me__bar {
  display: flex; height: 50px; border-radius: 11px; overflow: hidden;
  border: 1px solid var(--me-border);
}
.lt-me__seg {
  display: flex; align-items: center; justify-content: center;
  font-size: 19px; font-weight: 700; color: var(--me-navy);
  min-width: 0; overflow: hidden;
}
.lt-me__legend {
  list-style: none; margin: 0; padding: 0;
  display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px;
}
.lt-me__lg { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 1.5; color: var(--me-muted); }
.lt-me__lg b { display: block; font-weight: 700; color: var(--me-fg); }
.lt-me__sw { width: 11px; height: 11px; border-radius: 3px; flex: none; margin-top: 4px; }
/* These four repeat SECURED_TONE, MISTAKE_TONE.silly, MISTAKE_TONE.conceptual and
   UNCLASSIFIED_TONE literally. A legend swatch that does not match its segment
   stops binding the legend to the bar, so they move together or not at all. */
.lt-me__sw[data-tone="secured"] { background: hsl(152, 55%, 45%); }
.lt-me__sw[data-tone="careless"] { background: hsl(0, 80%, 72%); }
.lt-me__sw[data-tone="knowledge"] { background: hsl(215, 85%, 68%); }
.lt-me__sw[data-tone="technique"] { background: hsl(280, 65%, 72%); }
.lt-me__sw[data-tone="unclassified"] { background: hsl(215, 15%, 72%); }
.lt-me__sw[data-tone="not-attempted"] { background: hsl(40, 25%, 80%); }

/* --- the four-type mix --- */
.lt-me__mix { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.lt-me__mixhead { font-size: 12px; font-weight: 700; color: var(--me-muted); margin-bottom: 7px; }
.lt-me__mixlist { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 7px; }
.lt-me__mixlist li { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 600; }
.lt-me__dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }

/* --- easy marks --- */
.lt-me__easy {
  background: hsl(152, 55%, 97%); border: 1px solid hsl(152, 45%, 84%);
  border-left: 5px solid hsl(0, 70%, 62%);
  border-radius: 16px; padding: 18px 20px;
  display: flex; gap: 16px; align-items: flex-start; flex-wrap: wrap;
}
.lt-me__easy-n {
  font-family: var(--me-display); font-size: 38px; font-weight: 700;
  line-height: 1; color: hsl(152, 55%, 30%); flex: none;
}
.lt-me__easy-body { display: flex; flex-direction: column; gap: 8px; min-width: 0; flex: 1; }
.lt-me__easy-head { margin: 0; font-size: 15px; font-weight: 700; line-height: 1.45; }

/* --- chapter cards --- */
.lt-me__chapters { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 11px; }
.lt-me__chapter { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; }
.lt-me__chapter--flat { border: none; padding: 0; grid-template-columns: 1fr; }
.lt-me__rank {
  width: 30px; height: 30px; border-radius: 50%; flex: none;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700; color: #fff; background: var(--me-navy);
}
.lt-me__chapter-main { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.lt-me__chapter-name { margin: 0; font-size: 15px; font-weight: 700; overflow-wrap: anywhere; }
.lt-me__chapter-meta { margin: 0; display: flex; flex-wrap: wrap; gap: 7px; align-items: center; }
.lt-me__tag {
  display: inline-flex; padding: 3px 9px; border-radius: 999px;
  font-size: 11px; font-weight: 700;
}
.lt-me__tag[data-tone="conceptual"] { background: hsl(215, 75%, 96%); color: hsl(215, 68%, 34%); }
.lt-me__tag[data-tone="calculation"] { background: hsl(38, 80%, 95%); color: hsl(38, 68%, 30%); }
.lt-me__worth { font-size: 12.5px; font-weight: 700; color: var(--me-muted); }
.lt-me__chapter-ctas { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
.lt-me__more {
  width: 100%; padding: 12px; border-radius: 12px;
  border: 1px dashed var(--me-border); background: var(--me-card);
  font-family: inherit; font-size: 13px; font-weight: 700; color: var(--me-navy);
  cursor: pointer; min-height: 46px;
}

/* --- journey --- */
.lt-me__journey { flex-direction: row; align-items: center; gap: 14px; }
.lt-me__jico {
  width: 34px; height: 34px; border-radius: 10px; flex: none;
  display: flex; align-items: center; justify-content: center;
  background: hsl(210, 25%, 94%); color: var(--me-muted);
}
.lt-me__jico--up { background: hsl(152, 55%, 94%); color: hsl(152, 55%, 30%); }

/* --- deeper analysis --- */
.lt-me__tab {
  font-family: inherit; font-size: 13px; font-weight: 700;
  padding: 9px 14px; border-radius: 8px; border: 1px solid transparent;
  background: hsl(210, 28%, 93%); color: var(--me-muted); cursor: pointer; min-height: 42px;
}
.lt-me__tab--on { background: var(--me-card); border-color: var(--me-border); color: var(--me-fg); }
.lt-me__rows { list-style: none; margin: 0; padding: 0; }
.lt-me__row {
  display: grid; grid-template-columns: 1fr auto auto; gap: 12px; align-items: center;
  padding: 13px 0; border-top: 1px solid var(--me-border);
}
.lt-me__rows > .lt-me__row:first-child, .lt-me__rows > .lt-me__accrow:first-child { border-top: none; }
.lt-me__row--rest { grid-template-columns: 1fr; gap: 4px; color: var(--me-muted); }
.lt-me__row-name { font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.lt-me__row-marks { font-size: 13px; font-weight: 700; white-space: nowrap; }
.lt-me__row-note { font-size: 12px; color: var(--me-muted); line-height: 1.5; }
.lt-me__rowcta {
  font-family: inherit; font-size: 13px; font-weight: 700; color: var(--me-navy);
  text-decoration: underline; text-underline-offset: 3px;
  padding: 8px 2px; min-height: 40px; display: inline-flex; align-items: center;
}
.lt-me__accrow { border-top: 1px solid var(--me-border); }
.lt-me__acchead {
  display: grid; grid-template-columns: 1fr auto auto; gap: 12px; align-items: center;
  width: 100%; text-align: left; font-family: inherit; color: inherit;
  padding: 14px 0; background: none; border: none; cursor: pointer; min-height: 52px;
}
.lt-me__chev { color: var(--me-muted); display: inline-flex; transition: transform 0.18s; }
.lt-me__chev--open { transform: rotate(90deg); }
.lt-me__accbody {
  padding: 2px 0 14px 14px; border-left: 2px solid var(--me-border);
  margin: 0 0 4px 4px; display: flex; flex-direction: column; gap: 12px;
}

/* --- first run --- */
.lt-me__example {
  position: relative; border: 2px dashed hsl(215, 40%, 78%);
  border-radius: 18px; padding: 16px; background: hsl(214, 44%, 97%);
}
.lt-me__extag {
  position: absolute; top: -11px; left: 18px;
  background: var(--me-navy); color: #fff; font-size: 10.5px; font-weight: 700;
  letter-spacing: 0.09em; text-transform: uppercase; padding: 4px 11px; border-radius: 999px;
}
.lt-me__exnote { margin: 4px 0 13px; font-size: 13.5px; line-height: 1.6; color: hsl(222, 40%, 32%); }
.lt-me__exin { opacity: 0.75; pointer-events: none; }
.lt-me__unlock { gap: 10px; }
.lt-me__stepc { font-size: 12px; font-weight: 700; color: var(--me-muted); }
.lt-me__pips { display: flex; gap: 6px; }
.lt-me__pip { flex: 1; height: 7px; border-radius: 4px; background: hsl(210, 25%, 90%); }
.lt-me__pip--on { background: var(--me-accent); }
.lt-me__unlock-head { margin: 0; font-size: 16px; font-weight: 700; }

/* --- shared atoms --- */
.lt-me__empty-body { margin: 0; font-size: 13px; color: var(--me-muted); line-height: 1.55; }
.lt-me__note { margin: 0; font-size: 12px; color: var(--me-muted); line-height: 1.5; font-style: italic; }
.lt-me__footer { margin: 0; font-size: 11.5px; color: var(--me-muted); line-height: 1.55; text-align: center; }

.lt-me__cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  padding: 10px 15px; border-radius: 10px; cursor: pointer;
  font-family: inherit; font-size: 13px; font-weight: 700;
  text-decoration: none; border: 1px solid var(--me-border);
  background: var(--me-card); color: var(--me-fg);
  max-width: 100%; text-align: left; overflow-wrap: anywhere;
  align-self: flex-start; min-height: 44px;
}
.lt-me__cta--accent { background: var(--me-navy); border-color: var(--me-navy); color: #fff; }
.lt-me__cta--locked { background: hsl(220, 20%, 96%); border-color: var(--me-border); color: var(--me-muted); }
.lt-me__cta--ghost { visibility: hidden; pointer-events: none; min-width: 150px; }
.lt-me__lock-icon { display: inline-flex; flex-shrink: 0; }
.lt-me__badge {
  font-size: 10.5px; font-weight: 700; letter-spacing: 0.04em;
  padding: 2px 7px; border-radius: 999px;
  background: var(--me-navy); color: #fff; flex-shrink: 0;
}

.lt-me__signin { flex-direction: row; align-items: flex-start; gap: 16px; }
.lt-me__lock-badge {
  width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: hsl(150, 35%, 94%); color: hsl(152, 55%, 35%);
}
.lt-me__signin-title { font-family: var(--me-display); font-size: 20px; font-weight: 600; margin: 4px 0 8px; line-height: 1.3; }

/* --- the picker sheet. Rendered through a document.body portal, so it is styled
       OUTSIDE .lt-me and its selectors must not depend on that ancestor. --- */
.lt-me-mask {
  position: fixed; inset: 0; background: rgba(7, 26, 61, 0.45);
  display: flex; align-items: center; justify-content: center; padding: 18px; z-index: 60;
}
.lt-me-sheet {
  background: #fff; border-radius: 20px; max-width: 460px; width: 100%;
  padding: 24px 22px; box-shadow: 0 24px 60px rgba(7, 26, 61, 0.3);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  color: hsl(220, 45%, 14%);
  display: flex; flex-direction: column; gap: 10px;
}
.lt-me-sheet__h { margin: 0; font-family: 'Fraunces', Georgia, serif; font-size: 20px; font-weight: 700; }
.lt-me-sheet__opt {
  display: flex; flex-direction: column; gap: 3px; text-align: left;
  padding: 15px 16px; border-radius: 14px; border: 1px solid hsl(215, 25%, 90%);
  background: #fff; text-decoration: none; color: inherit; min-height: 44px;
}
.lt-me-sheet__opt b { font-size: 15px; font-weight: 700; }
.lt-me-sheet__opt span { font-size: 13px; color: hsl(220, 15%, 45%); line-height: 1.5; }
.lt-me-sheet__x {
  width: 100%; padding: 12px; border-radius: 12px; border: none; background: transparent;
  color: hsl(220, 15%, 45%); font-family: inherit; font-weight: 700; cursor: pointer; min-height: 44px;
}

/* --- MOBILE. ONE responsive design, not two: the chapter list is a stacked grid by
       default and becomes a horizontal snap rail ONLY below the 1024px breakpoint. --- */
.lt-me--mobile .lt-me__chapter { grid-template-columns: auto 1fr; }
.lt-me--mobile .lt-me__chapter-ctas {
  grid-column: 1 / -1; flex-direction: column; align-items: stretch;
}
/* Full width, one per line. Splitting a ~300px row three ways left ~95px per control,
   which is narrower than the word "Premium" - the label then broke to one letter per
   line. Again: caught by a screenshot, not by an assertion. */
.lt-me--mobile .lt-me__chapter-ctas > * { width: 100%; align-self: stretch; justify-content: center; }
.lt-me--mobile .lt-me__papers { width: 100%; }
.lt-me--mobile .lt-me__paper { flex: 1; }
.lt-me--mobile .lt-me__bar { height: 44px; }
.lt-me--mobile .lt-me__seg { font-size: 16px; }
.lt-me--mobile .lt-me__row, .lt-me--mobile .lt-me__acchead { grid-template-columns: 1fr auto; }
/* The remainder row is a SENTENCE, not a two-column row. Without this it inherits the
   rule above (equal specificity, earlier in the sheet) and renders one letter per line.
   Found only by a 390px screenshot - every assertion about it still passed. */
.lt-me--mobile .lt-me__row--rest { grid-template-columns: 1fr; }
.lt-me--mobile .lt-me__row .lt-me__rowcta { grid-column: 2; }
.lt-me--mobile .lt-me__journey { align-items: flex-start; }

@media (prefers-reduced-motion: reduce) {
  .lt-me__chev { transition: none; }
}
`;
