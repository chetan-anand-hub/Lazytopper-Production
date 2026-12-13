import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { markMeSeen } from "../lib/nav/meSeen";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useIsDesktop } from "../hooks/useIsDesktop";
import { useSubscription } from "../hooks/useSubscription";
import {
  isShortSpan,
  type ConceptMistakes,
  type ProgressWindow,
  type WindowedProgress,
  type RungTrend,
  type WindowedProgressScope,
} from "../services/progressStore";
import type { MistakeLogEntry } from "../services/mistakeLogService";
// ME-ENGINE-1 PR-1 — every number on this page comes from the ONE shared read model (the
// one the sidebar Mistake Intelligence widget joins next, [FU-ME1-WIDGET-GATE]), with its one topic canonicaliser
// and its one mistake group split.
import {
  ME_DEFAULT_WINDOW,
  boardChapterKey,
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
  meConceptRowsFrom,
  mePaperOf,
} from "../services/meHomeSummary";
// eslint-disable-next-line react-refresh/only-export-components
export { buildChapters };
import { weakAreasFromModel } from "../services/weakAreas";
import { summarizeCareless } from "../services/mistakeInsightsService";
import {
  MISTAKES_BY_KIND_HEADING,
  MISTAKE_GROUPS,
  MISTAKE_TYPE_LABEL,
  NOT_ATTEMPTED,
  countWithUnit,
  mistakeGroupByKey,
  mistakeGroupOf,
  UNTYPED_MARKS_ACTION,
  UNTYPED_MARKS_HOW_LEAD,
  UNTYPED_MARKS_NOTE,
  UNTYPED_MARKS_WHY,
} from "../lib/mistakeDisplay";
import { planMistakeRetry, retryCopyFor } from "../services/mistakeRetry";
import { buildActionableDesktopTopicHubContent } from "../lib/desktop/topicHubContent";
import {
  buildDesktopTopicHubPath,
  buildDesktopConceptPracticePath,
  buildDesktopPracticePath,
  buildDesktopWorksheetPath,
  withQuery,
  type DesktopRouteContext,
  type DesktopSubject,
} from "../lib/desktop/navigation";
import { conceptSetClick, type ConceptSetContext } from "../lib/desktop/conceptSetPath";
import { UpgradeSheet } from "../components/subscription/UpgradeSheet";
// SETTINGS-USAGE-1: the fair-use card moved to Settings; an old /me#usage link opens it there.
import { PacksEntry } from "../lib/packs/packEntryLazy";
import PassOwnerOfferLazy from "../components/passOwnerOffers/PassOwnerOfferLazy";
import { requestOpenSettings } from "../components/account/settingsDoor";
import ShareWithParentsButton from "../components/parentReport/ShareWithParentsButton";
// ME-RESULTS-1 - "My results · N": every graded result in one place (the key only; its read and panel load lazily).
import MeResultsEntry, { useMeResults } from "../components/meResults/MeResultsEntry";
// ME-PROGRESS-2 - the summary card, score trend, chapter coverage and weekly effort (approved mock-up, 13 Dec 2026).
import {
  ChapterCoverage,
  PROGRESS_CSS,
  ScoreTrend,
  SummaryCard,
  WeekEffort,
} from "../components/meProgress/ProgressSections";
import { coverageFor, lastTestOf, testPointsFor, weeklyEffort, type CoverageRow, type TestPoint } from "../components/meProgress/progressModel";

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
const CONCEPT_CTX: ConceptSetContext = ME_CONCEPT_CTX;

const WINDOWS: Array<{ value: ProgressWindow; label: string }> = [
  { value: "week", label: "Week" },
  { value: "2wk", label: "2 weeks" },
  { value: "month", label: "Month" },
  { value: "4mo", label: "4 months" },
];

const WINDOW_PHRASE: Record<ProgressWindow, string> = {
  week: "the last week",
  "2wk": "the last two weeks",
  month: "the last month",
  "4mo": "the last four months",
};

/** The two papers. Two separate 80-mark exams - nothing below the switch mixes them. */
const PAPERS: DesktopSubject[] = ["Maths", "Science"];

/** `SessionSubject` is LOWERCASE ("maths" | "science") - the scope key, not the label. */
type PaperScopeKey = NonNullable<WindowedProgressScope["subject"]>;
const paperScopeKey = (paper: DesktopSubject): PaperScopeKey =>
  paper === "Science" ? "science" : "maths";

/* SCORECARD-MI-1 — the page-local CARELESS_TYPES / KNOWLEDGE_TYPES sets are gone (P7: they
 * grouped presentation as careless and calculation as a knowledge gap, the reverse of the
 * owner's ruling). Every grouping below asks lib/mistakeDisplay. */

/**
 * The four-type palette. Page-local and NOT exported: the scorecard colours its
 * swatches with CSS classes and the MI panel owns a separate `TYPE_TONE` with
 * different values, so this map has exactly one consumer - this file.
 *
 * TONED FOR CONTRAST, NOT FOR TASTE. Every value here must carry a
 * var(--me-navy) numeral at 4.5:1 - the NORMAL-text threshold - because the bar
 * prints its marks inside the segment. Navy is the darker colour of the pair, so
 * the tone has to be LIGHT enough, not dark enough: a segment needs relative
 * luminance >= 0.3238 to clear 4.5 against navy's 0.0331. Saturation is raised
 * alongside lightness so the hue stays definite instead of washing out.
 *
 * Measured, alpha-composited, navy-on-tone:
 *   conceptual 4.84 - calculation 6.24 - silly 4.84 - presentation 4.91
 *
 * If you change a value here, re-measure it and update the matching legend
 * swatch in ME_CSS, which repeats these colours literally.
 */
const MISTAKE_TONE: Record<string, string> = {
  conceptual: "hsl(215, 85%, 68%)",
  calculation: "hsl(38, 80%, 58%)",
  silly: "hsl(0, 80%, 72%)",
  presentation: "hsl(280, 65%, 72%)",
};

/**
 * The three group headings, VERBATIM from lib/mistakeDisplay — the same words the
 * scorecard, both PDFs and the C&I chips print (owner rulings). No invented synonyms.
 */
const GROUP_HEADING = {
  knowledge: mistakeGroupByKey("knowledge").heading,
  technique: mistakeGroupByKey("technique").heading,
  careless: mistakeGroupByKey("careless").heading,
} as const;

/**
 * The two non-mistake segments. Both already clear 4.5:1 against var(--me-navy)
 * unchanged - secured 4.68, unclassified 6.16, both measured with the same
 * alpha-compositing probe - so neither is retoned. Do not darken them: navy is
 * the text, so darkening a segment REDUCES the numeral's contrast.
 */
const SECURED_TONE = "hsl(152, 55%, 45%)";
const UNCLASSIFIED_TONE = "hsl(215, 15%, 72%)";
/** SCORECARD-MI-1 PR-2 — "Not attempted" (never a mistake). A light warm neutral, apart from
 *  every mistake tone and from the remainder grey; navy-on-tone ≈ 8.3:1 (relative luminance
 *  ≈ 0.64 against navy's 0.0331), so it clears 4.5:1 with room. Repeated in ME_CSS. */
const NOT_ATTEMPTED_TONE = "hsl(40, 25%, 80%)";

/** The remainder row's label — lost marks with no mistake type on record (OR-LIVE L5). */
const REMAINDER_LABEL = "no reason recorded";
/** The remainder row's label when the two streams disagree and the split is withheld. */
const REMAINDER_WITHHELD_LABEL = "reason not shown";

/**
 * The share a segment needs PER CHARACTER of its numeral before that numeral is
 * printed inside the bar. Below it the segment stays silent and the legend - which
 * prints every number in full - carries it.
 *
 * DERIVED, NOT CHOSEN. Measured in a real browser at 360px, the narrowest width the
 * product supports and therefore the one that governs:
 *   - the bar's content box is 248px;
 *   - .lt-me__seg renders at 16px/700 there, where one digit advances 9.2035px;
 *   - a numeral reads as belonging to its segment only while colour remains on both
 *     sides of it, so it may fill at most about 70% of the segment.
 *   9.2035 / 0.70 / 248 = 0.0530 per character.
 *
 * PER CHARACTER, because one flat share cannot serve both ends: a one-character
 * numeral needs 5.3% and a three-character one needs 15.9%. A flat threshold either
 * hides numerals that would have fitted, or lets a three-digit numeral overflow a
 * segment whose overflow is hidden - which would clip 100 into a DIFFERENT, WRONG
 * number on screen. String length, not digit count, so a value like 7.5 is measured
 * as the three characters it actually renders.
 *
 * This REPLACES a flat 0.12 sized for an 18.66px bold numeral, i.e. for the
 * large-text contrast workaround. That workaround is gone - the segment tones now
 * clear 4.5:1 at normal text size. (Its 18.66px premise never held below 1024px in
 * any case: .lt-me--mobile .lt-me__seg has always rendered 16px.)
 */
const SEGMENT_NUMERAL_MIN_SHARE_PER_CHAR = 0.053;

/** How many chapter cards "Start here" shows before Show more. */
const START_HERE_VISIBLE = 3;

/* ------------------ query helpers - BOTH nav mechanisms ------------------ */

/** Appends the query half of the back-nav contract to a plain internal path. */
function withMeQuery(path: string): string {
  const params = new URLSearchParams();
  if (ROUTE_CTX.source) params.set("source", ROUTE_CTX.source);
  if (ROUTE_CTX.returnTo) params.set("returnTo", ROUTE_CTX.returnTo);
  return withQuery(path, params);
}

/* ------------------ pure derivation (real data only) ------------------ */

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

// The tag under a chapter renders only when `stepDetails` actually carried that type (the gap type is derived in services/meHomeSummary).
const GAP_LABEL: Record<"conceptual" | "calculation", string> = {
  conceptual: MISTAKE_TYPE_LABEL.conceptual,
  calculation: MISTAKE_TYPE_LABEL.calculation,
};

/* ------------------ inline glyphs ------------------ */

const glyph = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const ChevronGlyph = () => (
  <svg {...glyph} width={16} height={16}>
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const LockGlyph = ({ size = 14 }: { size?: number }) => (
  <svg {...glyph} width={size} height={size}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0110 0v4" />
  </svg>
);

const ArrowRightGlyph = ({ size = 15 }: { size?: number }) => (
  <svg {...glyph} width={size} height={size}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const TrendUpGlyph = () => (
  <svg {...glyph} width={18} height={18}>
    <path d="M4 17 10 11l4 4 6-6" />
    <polyline points="15 5 20 5 20 10" />
  </svg>
);

const TrendDownGlyph = () => (
  <svg {...glyph} width={18} height={18}>
    <path d="M4 7 10 13l4-4 6 6" />
    <polyline points="15 19 20 19 20 14" />
  </svg>
);

/* ------------------ atoms ------------------ */

/**
 * LockedCta - the GATE-3 (#602) locked treatment, matched not re-derived: a visibly
 * disabled control that stays FOCUSABLE and is announced as unavailable
 * (`aria-disabled`, never the `disabled` attribute), with the Board Pass badge adjacent,
 * and TAPPING IT OPENS THE UPGRADE SHEET rather than doing nothing.
 */
const LockedCta = ({
  label,
  onOpenPremium,
  testId,
}: {
  label: string;
  onOpenPremium: () => void;
  testId?: string;
}) => (
  <button
    type="button"
    className="lt-me__cta lt-me__cta--locked"
    aria-disabled="true"
    data-testid={testId}
    onClick={onOpenPremium}
  >
    <span className="lt-me__lock-icon" aria-hidden="true">
      <LockGlyph />
    </span>
    <span>{label}</span>
    <span className="lt-me__badge">Board Pass</span>
  </button>
);

/** An outbound CTA carrying BOTH back-nav mechanisms. Never a bare <a href>. */
const NavCta = ({
  to,
  label,
  variant = "outline",
  testId,
}: {
  to: string;
  label: string;
  variant?: "outline" | "accent";
  testId?: string;
}) => (
  <Link
    to={to}
    state={BACK_STATE}
    data-testid={testId}
    className={`lt-me__cta lt-me__cta--${variant}`}
  >
    <span>{label}</span>
    <ArrowRightGlyph />
  </Link>
);

/** A quiet in-row action - the ONE action a deeper-analysis row is allowed. */
const RowCta = ({
  to,
  label,
  testId,
  onClick,
}: {
  to: string;
  label: string;
  testId?: string;
  onClick?: (e: ReactMouseEvent<HTMLAnchorElement>) => void;
}) => (
  <Link to={to} state={BACK_STATE} data-testid={testId} className="lt-me__rowcta" onClick={onClick}>
    {label}
  </Link>
);

const MarksWord = ({ value }: { value: number }) => (
  <>
    {value} mark{value === 1 ? "" : "s"}
  </>
);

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
  // status is UNKNOWN (a brand-new trial student's cache can still read free), never "Basic".
  const { isPremium, hydrated } = useSubscription();

  // The cross-device reads need a REAL account. A local/browse session has no
  // server-side progress, and we say so rather than inventing one.
  const realUid = user && !user.isLocalSession ? user.uid : null;

  const [windowSel, setWindowSel] = useState<ProgressWindow>(ME_DEFAULT_WINDOW);
  const [paper, setPaper] = useState<DesktopSubject>("Maths");
  const [paperTouched, setPaperTouched] = useState(false);
  const [slicer, setSlicer] = useState<"concepts" | "chapters" | "sections">("concepts");
  const [openChapter, setOpenChapter] = useState<string | null>(null);
  const [showAllChapters, setShowAllChapters] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  // ME-PROGRESS-2 - progressive disclosure: the explanations sit one tap behind the numbers they explain.
  const [legendOpen, setLegendOpen] = useState(false);
  const [deeperOpen, setDeeperOpen] = useState(false);

  const [all, setAll] = useState<WindowedProgress | null>(null);
  // Tracks the UNSCOPED read specifically. Without it, the window between the two
  // reads resolving renders "you have no work yet" to a student who does.
  const [allLoading, setAllLoading] = useState(true);
  const [data, setData] = useState<WindowedProgress | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [openConcepts, setOpenConcepts] = useState<RungTrend[]>([]);
  // ME-ENGINE-1 PR-1 — the live mistakes of the window from the SAME shared read: both papers
  // (the has-data decision) and the chosen paper (the split, chapters, retry candidates).
  const [mistakeLogs, setMistakeLogs] = useState<MistakeLogEntry[]>([]);
  const [paperMistakes, setPaperMistakes] = useState<MistakeView | null>(null);
  // ME-PROGRESS-2 (MI-FIX-1) - the chosen paper's whole read model, so "weak" is asked of the ONE shared rule (services/weakAreas).
  const [paperModel, setPaperModel] = useState<StudyReadModel | null>(null);
  const [premiumBlock, setPremiumBlock] = useState<string | null>(null);

  const openPremium = useCallback((feature: string) => {
    setPremiumBlock(feature);
  }, []);

  /* -- the UNSCOPED read: both papers' totals for the switch + the has-data decision -- */
  useEffect(() => {
    let cancelled = false;
    setAllLoading(true);
    void (async () => {
      try {
        const next = await readStudyModel(realUid, { window: windowSel });
        if (!cancelled) {
          setAll(next.progress);
          setMistakeLogs(next.mistakes.entries);
        }
      } catch {
        // Honest degradation: no data beats a guessed number.
        if (!cancelled) {
          setAll(null);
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

  /* -- the open chapter's concepts. ME-CONCEPT-1: an Exam Trends concept row now carries its
        chapter, but an UNMAPPED label keeps its subtopic row (keyed by the label alone, and
        with no chapter when two chapters share it), so this view still puts the scope INTO
        the read rather than filtering afterwards. Kept deliberately. -- */
  useEffect(() => {
    if (!openChapter) {
      setOpenConcepts([]);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const scoped = await readStudyModel(realUid, {
          window: windowSel,
          topicKey: openChapter,
          mistakes: false,
        });
        const concepts = scoped.progress.concepts;
        if (!cancelled) setOpenConcepts(Array.isArray(concepts) ? concepts : []);
      } catch {
        if (!cancelled) setOpenConcepts([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [openChapter, windowSel, realUid]);

  /* -- mistake logs: read INSIDE the two reads above (GA-19: the SAME window the hero shows),
        from the synced history only — the careless/knowledge split and the retry candidates -- */

  /* -- derived -- */

  const subjectRungs = useMemo(() => all?.subjects ?? [], [all]);

  const lostByPaper = useMemo(() => {
    const out: Record<string, number | null> = {};
    for (const p of PAPERS) {
      const rung = subjectRungs.find((r) => r.key.toLowerCase() === paperScopeKey(p));
      out[p] = rung ? lostMarksOf(rung) : null;
    }
    return out;
  }, [subjectRungs]);

  // The paper the student most likely came for: the one with more marks on the table.
  // Once they touch the switch it is theirs and we never move it under them.
  useEffect(() => {
    if (paperTouched || subjectRungs.length === 0) return;
    // MI-HOME-SYNC — the same choice Home makes (services/meHomeSummary `mePaperOf`, moved here).
    const best = mePaperOf(subjectRungs);
    if (best) setPaper(best);
  }, [subjectRungs, paperTouched]);

  // The chosen paper's live mistakes, scoped by the read model's ONE subject split (a
  // "Mathematics" entry is a Maths mistake; the old exact `=== "maths"` dropped it).
  const paperLogs = useMemo(() => paperMistakes?.entries ?? [], [paperMistakes]);
  const paperByChapter = useMemo(() => paperMistakes?.byChapter ?? {}, [paperMistakes]);

  const paperRung = useMemo(
    () => subjectRungs.find((r) => r.key.toLowerCase() === paperScopeKey(paper)) ?? null,
    [subjectRungs, paper],
  );

  const split = useMemo(() => splitPaperMarks(paperRung, paperLogs), [paperRung, paperLogs]);

  // MCQ-TYPE-2 — the careless-HABIT counts include the 0-mark habits (a right MCQ with flawed
  // working); their marks are 0, so the careless marks (and the card's gate on them) are unchanged.
  const paperHabits = useMemo(() => paperMistakes?.habits ?? [], [paperMistakes]);
  const careless = useMemo(() => summarizeCareless([...paperLogs, ...paperHabits]), [paperLogs, paperHabits]);

  const chapters = useMemo(
    () => buildChapters(data?.topics ?? [], paper, paperByChapter),
    [data, paper, paperByChapter],
  );

  // MI-FIX-1 - the chapters the ONE weak-area rule names (open knowledge-gap marks, most first): what "Fix next" and "Start here" list.
  // Careless, exam-technique and not-attempted marks never make a chapter weak. Not re-derived here: `weakAreasFromModel` decides.
  const weakChapters = useMemo(() => {
    const order = new Map(weakAreasFromModel(paperModel, paper).map((w, i) => [w.topicKey, i]));
    return chapters
      .filter((c) => order.has(boardChapterKey(c.key)))
      .sort((a, b) => order.get(boardChapterKey(a.key))! - order.get(boardChapterKey(b.key))!);
  }, [paperModel, paper, chapters]);

  const mistakeRungs = useMemo(() => data?.mistakeTypes ?? [], [data]);
  // SCORECARD-MI-1 — the mix, grouped by lib/mistakeDisplay in the owner's order.
  const mixGroups = useMemo(
    () =>
      MISTAKE_GROUPS.map((group) => ({
        group,
        rungs: mistakeRungs.filter((m) => mistakeGroupOf(m.key.toLowerCase())?.key === group.key),
      })),
    [mistakeRungs],
  );

  // WEAK-AREA-DIRECT — the same rows, each with its chapter, so its Practise opens the concept's set.
  const conceptRows = useMemo(() => meConceptRowsFrom(data?.concepts ?? []), [data]);
  // ME-CONCEPT-1 — the per-concept mistakes the read model put on the SAME rows (above Me's
  // weakness gate only; below it no row carries any, and no note is printed).
  const conceptNotes = useMemo(() => {
    const out = new Map<string, string>();
    for (const r of data?.concepts ?? []) {
      const note = conceptMistakesNote(r.mistakes);
      if (note) out.set(r.key, note);
    }
    return out;
  }, [data]);
  const sectionRows = useMemo(() => viewRowsFrom(data?.sections ?? []), [data]);
  const chapterRows = useMemo<ViewRow[]>(
    () => chapters.map((c) => ({ key: c.key, label: c.label, lost: c.lost })).filter((r) => r.lost > 0),
    [chapters],
  );

  const heroLost = split?.lost ?? 0;

  /* ME-PROGRESS-2 - the saved results behind the summary card, the trend and the weekly effort (the SAME read "My results"
     lists; real records only). `resultsState` is "loading" until it lands, so nothing is drawn from a guess. */
  const { state: resultsState } = useMeResults(realUid);
  const resultRows = useMemo(() => (resultsState.status === "ready" ? resultsState.rows : []), [resultsState]);
  const testPoints = useMemo(() => testPointsFor(resultRows, paperScopeKey(paper)), [resultRows, paper]);
  const lastTest = useMemo(() => lastTestOf(testPoints), [testPoints]);
  const effort = useMemo(() => weeklyEffort(resultRows, Date.now()), [resultRows]);
  const coverage = useMemo(() => coverageFor(data?.topics ?? [], paper), [data, paper]);

  const shortSpan = useMemo(
    () => (data ? isShortSpan(windowSel, data.activitySpanDays) : false),
    [data, windowSel],
  );

  const booting = dataLoading || allLoading;

  const hasAnyWork =
    (all?.subjects.length ?? 0) > 0 ||
    (all?.topics.length ?? 0) > 0 ||
    (all?.concepts.length ?? 0) > 0 ||
    (all?.sections.length ?? 0) > 0 ||
    (all?.mistakeTypes.length ?? 0) > 0 ||
    mistakeLogs.length > 0;

  const worksheetPath = buildDesktopWorksheetPath({
    scope: "full-subject",
    subject: paper,
    mistakeAware: true,
    ...ROUTE_CTX,
  });
  const quickPracticePath = withMeQuery(`/practice/10/${paper}`);

  /* ME-PROGRESS-2 - the summary card's inputs. "Fix next" is Mistake Intelligence's own chapter ranking (marks lost to a real
     knowledge gap, never a slip); the next step is the easy-marks picker when slips are on record, else the top chapter's Practise. */
  const showWork = hasAnyWork && !booting;
  const easyMarksShown = rungNamesWeakness(paperRung) && careless.hasData && careless.marksLost > 0;
  const topChapters = weakChapters.slice(0, 3);
  const fixNext = topChapters.map((c) => c.label);
  const nextStep = easyMarksShown
    ? { label: "Take these marks back", onClick: () => setPickerOpen(true) }
    : topChapters[0]
      ? {
          label: `Practise ${topChapters[0].label}`,
          onClick: () => navigate(meChapterPractisePath(topChapters[0], ROUTE_CTX), { state: BACK_STATE }),
        }
      : null;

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
      {PAPERS.map((p) => {
        const lost = lostByPaper[p];
        return (
          <button
            key={p}
            type="button"
            className={`lt-me__paper${paper === p ? " lt-me__paper--on" : ""}`}
            aria-pressed={paper === p}
            data-testid={`me-paper-${p.toLowerCase()}`}
            onClick={() => {
              setPaper(p);
              setPaperTouched(true);
              setOpenChapter(null);
              setShowAllChapters(false);
            }}
          >
            {p}
            <small>
              {lost === null
                ? "no graded marks yet"
                : `${lost} mark${lost === 1 ? "" : "s"} on the table`}
            </small>
          </button>
        );
      })}
    </div>
  );

  /* ---------- the hero bar ---------- */
  const segments = split
    ? [
        { key: "secured", value: split.secured, tone: SECURED_TONE },
        { key: "knowledge", value: split.knowledge, tone: MISTAKE_TONE.conceptual },
        { key: "technique", value: split.technique, tone: MISTAKE_TONE.presentation },
        { key: "careless", value: split.careless, tone: MISTAKE_TONE.silly },
        // PR-2 — its own segment, never folded into a mistake group (only v2 entries feed it).
        { key: NOT_ATTEMPTED.key, value: split.notAttempted, tone: NOT_ATTEMPTED_TONE },
        { key: "unclassified", value: split.unclassified, tone: UNCLASSIFIED_TONE },
      ].filter((s) => s.value > 0)
    : [];

  // OR-LIVE L5 — the label claims no cause it does not know: the remainder is "no reason
  // recorded", and not-attempted marks are named as such, never as a mistake.
  const barLabel = split
    ? `Of ${split.available} marks in your ${paper} paper: ${split.secured} secured, ` +
      `${split.knowledge} marks lost to knowledge gaps, ${split.technique} marks lost to exam technique, ` +
      `${split.careless} marks lost to careless slips, ` +
      (split.notAttempted > 0
        ? `${split.notAttempted} marks not attempted (not counted as a mistake), `
        : "") +
      `${split.unclassified} marks lost with ${split.splitKnown ? REMAINDER_LABEL : REMAINDER_WITHHELD_LABEL}.`
    : "";

  /* ---------- deeper analysis ---------- */
  const activeRows =
    slicer === "concepts" ? conceptRows : slicer === "sections" ? sectionRows : chapterRows;
  const remainder = remainderOf(heroLost, activeRows);
  const remainderNoun =
    slicer === "concepts" ? "a concept" : slicer === "sections" ? "a section" : "a chapter";
  const remainderNoteText = remainderNote(
    remainder,
    activeRows,
    data?.lostMatched?.[slicer === "concepts" ? "concepts" : slicer === "sections" ? "sections" : "chapters"],
    remainderNoun,
  );

  const visibleChapters = showAllChapters ? chapters : chapters.slice(0, START_HERE_VISIBLE);

  return (
    <div className={`lt-me${isDesktop ? " lt-me--desktop" : " lt-me--mobile"}`}>
      <style>{ME_CSS}{PROGRESS_CSS}</style>

      <header className="lt-me__header">
        {/* Rename (13 Dec 2026): "Me" is "Progress" on a phone and "Progress & results" on a desktop. */}
        <h1 className="lt-me__title">{isDesktop ? "Progress & results" : "Progress"}</h1>
        {/* PARENT-REPORT-1 - before there is any work the share button sits here; with work it rides on the summary card. */}
        {booting || hasAnyWork ? null : (
          <div className="lt-me__parents">
            <ShareWithParentsButton placement="me" />
          </div>
        )}
      </header>

      {/* MY-PACKS-VISIBLE-1 — owners only; renders nothing otherwise. Lives in the lazy pack-entry chunk. */}
      {realUid && <PacksEntry kind="me-card" uid={realUid} />}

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
      </div>

      {/* ME-PROGRESS-2 - ONE summary card at the very top (parent feedback 13 Dec 2026): the last test, how it moved, the three
          chapters to fix first (Mistake Intelligence's own ranking) and the one next step. "My results" follows it. */}
      {showWork ? (
        <SummaryCard
          paper={paper}
          last={lastTest}
          fixNext={fixNext}
          next={nextStep}
          share={<ShareWithParentsButton placement="me" />}
        />
      ) : null}

      {/* ME-RESULTS-1 (owner ruling 13 Dec 2026) - "My results · N": every graded sheet and scorecard from every surface, one
          compact key whose panel lists them. Signed-in only (renders nothing otherwise); a row opens that surface's own result. */}
      <div className="lt-me__results">
        <MeResultsEntry uid={realUid} onNavigate={(href) => navigate(href, { state: BACK_STATE })} />
      </div>

      {booting ? (
        <p className="lt-me__empty-body" data-testid="me-booting">
          Reading your saved work&hellip;
        </p>
      ) : !hasAnyWork ? (
        <FirstRun
          practiceAttempts={all?.activity.practiceAttempts ?? 0}
          quickPracticePath={quickPracticePath}
        />
      ) : (
        <>
          {/* ---- score trend: each graded test's % over time ---- */}
          <ScoreTrend paper={paper} points={testPoints} />

          {/* ---- start here: one card per chapter ---- */}
          <section className="lt-me__section" aria-label="Start here">
            <div className="lt-me__eyebrow">
              {chapters.length > 0
                ? `Start here — your ${chapters.length} biggest win${chapters.length === 1 ? "" : "s"}`
                : "Start here"}
            </div>
            {chapters.length === 0 ? (
              <div className="lt-me__card">
                <p className="lt-me__empty-body">
                  Your topics appear here after you practise. We only name a chapter once
                  there is real graded work behind it.
                </p>
                <NavCta
                  to={withMeQuery("/practice-hub")}
                  label="Start practice"
                  variant="accent"
                  testId="me-cta-empty-practice"
                />
              </div>
            ) : (
              <>
                <ul className="lt-me__chapters" data-testid="me-drill-topics">
                  {visibleChapters.map((c, index) => {
                    const learnPath = c.slug
                      ? buildDesktopTopicHubPath(c.slug, ROUTE_CTX)
                      : withMeQuery("/exam-trends");
                    // MI-HOME-SYNC — the one builder Home's Practise also calls.
                    const practisePath = meChapterPractisePath(c, ROUTE_CTX);
                    const plan = c.retryEntry ? planMistakeRetry(c.retryEntry) : null;
                    // The module decides the words AND whether there is a control at all.
                    // `null` means the entry carries no question identity, so nothing can
                    // honestly be re-served: we render NO affordance, not a fallback.
                    const retryCopy = plan ? retryCopyFor(plan) : null;
                    const retryPath =
                      plan && retryCopy && c.slug && c.subject
                        ? buildDesktopConceptPracticePath({
                            subject: c.subject,
                            topic: c.slug,
                            focus: plan.kind === "none" ? undefined : (plan.concept ?? undefined),
                            markBand:
                              plan.kind !== "none" && plan.marks !== null
                                ? String(plan.marks)
                                : undefined,
                            backLabel: `Back to ${c.label}`,
                            ...ROUTE_CTX,
                          })
                        : null;
                    return (
                      <li key={c.key} className="lt-me__card lt-me__chapter">
                        <div className="lt-me__rank" aria-hidden="true">
                          {index + 1}
                        </div>
                        <div className="lt-me__chapter-main">
                          <p className="lt-me__chapter-name">{c.label}</p>
                          <p className="lt-me__chapter-meta">
                            {c.gapType ? (
                              <span className="lt-me__tag" data-tone={c.gapType}>
                                {GAP_LABEL[c.gapType]}
                              </span>
                            ) : null}
                            <span className="lt-me__worth">
                              <MarksWord value={c.lost} /> on the table
                            </span>
                          </p>
                        </div>
                        <div className="lt-me__chapter-ctas">
                          {isPremium ? (
                            <NavCta
                              to={learnPath}
                              label="Learn"
                              testId={`me-cta-learn-${c.key}`}
                            />
                          ) : hydrated ? (
                            <LockedCta
                              label="Learn"
                              onOpenPremium={() => openPremium("Topic Hub")}
                              testId={`me-cta-learn-locked-${c.key}`}
                            />
                          ) : (
                            // EARLY-PAYWALL-1 — entitlement still loading: hold the Learn button's space (no lock,
                            // no link) so Practise does not jump when hydration lands.
                            <span
                              className="lt-me__cta lt-me__cta--ghost"
                              aria-hidden="true"
                              data-testid={`me-cta-learn-pending-${c.key}`}
                            />
                          )}
                          <NavCta
                            to={practisePath}
                            label="Practise"
                            variant="accent"
                            testId={`me-cta-practise-${c.key}`}
                          />
                          {retryCopy && retryPath ? (
                            <NavCta
                              to={retryPath}
                              label={retryCopy}
                              testId={`me-cta-retry-${c.key}`}
                            />
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {chapters.length > START_HERE_VISIBLE ? (
                  showAllChapters ? (
                    <button
                      type="button"
                      className="lt-me__more"
                      data-testid="me-show-less"
                      onClick={() => setShowAllChapters(false)}
                    >
                      Show less
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="lt-me__more"
                      data-testid="me-show-more"
                      onClick={() => setShowAllChapters(true)}
                    >
                      Show {chapters.length - START_HERE_VISIBLE} more
                    </button>
                  )
                ) : null}
              </>
            )}
          </section>

          {/* ---- easy marks ----
              ME-ENGINE-1 PR-2d [ME-EASYMARKS-BELOW-GATE]: a per-group figure (the Careless marks and
              slip counts) is printed only above Me's ONE gate for this paper (`rungNamesWeakness`,
              imported, never copied) — the same gate the hero split asks. Below it the hero
              already says why nothing is named; this card stays silent. */}
          {rungNamesWeakness(paperRung) && careless.hasData && careless.marksLost > 0 ? (
            <section className="lt-me__section" aria-label="Easy marks">
              <div className="lt-me__easy" data-testid="me-easy-marks">
                <div className="lt-me__easy-n">{careless.marksLost}</div>
                <div className="lt-me__easy-body">
                  <p className="lt-me__easy-head">
                    <MarksWord value={careless.marksLost} /> you already knew
                  </p>
                  <p className="lt-me__easy-sub">
                    {countWithUnit(careless.calculationCount, "calculation slip")} &middot;{" "}
                    {countWithUnit(careless.sillyCount, "silly slip")}
                  </p>
                  <button
                    type="button"
                    className="lt-me__cta lt-me__cta--accent"
                    data-testid="me-easy-cta"
                    onClick={() => setPickerOpen(true)}
                  >
                    <span>Take these marks back</span>
                    <ArrowRightGlyph />
                  </button>
                </div>
              </div>
            </section>
          ) : null}


          {/* ---- chapter coverage + this week ---- */}
          <div className="lt-mp__pair">
            <ChapterCoverage paper={paper} rows={coverage} windowPhrase={WINDOW_PHRASE[windowSel]} />
            <WeekEffort thisWeek={effort.thisWeek} lastWeek={effort.lastWeek} />
          </div>

          {/* ---- paper switch + hero ---- */}
          <section className="lt-me__hero" aria-label="Marks on the table">
            {!split ? (
              <p className="lt-me__lede">
                Your {paper} sheet fills in as answers are graded. We will not name a weakness from one or two
                questions.
              </p>
            ) : null}

            {split ? (
              <div className="lt-me__card lt-mp__fold" data-open={legendOpen ? "" : undefined}>
                <h2 className="lt-me__cardhead" data-testid="me-hero-head">
                  {split.lost === 1 ? "There is " : "There are "}
                  <MarksWord value={split.lost} /> on the table.
                </h2>
                <div className="lt-me__barcap">
                  <span>
                    Your last <MarksWord value={split.available} />
                  </span>
                  <span>{split.secured} secured</span>
                </div>
                <div className="lt-me__bar" role="img" aria-label={barLabel} data-testid="me-hero-bar">
                  {segments.map((seg) => {
                    const share = seg.value / split.available;
                    const numeral = String(seg.value);
                    const fits = share >= numeral.length * SEGMENT_NUMERAL_MIN_SHARE_PER_CHAR;
                    return (
                      <div
                        key={seg.key}
                        className="lt-me__seg"
                        data-segment={seg.key}
                        style={{ width: `${(share * 100).toFixed(1)}%`, background: seg.tone }}
                      >
                        {fits ? seg.value : ""}
                      </div>
                    );
                  })}
                </div>

                <p className="lt-me__lede lt-mp__hide">
                  In your {paper} paper, out of <MarksWord value={split.available} /> we have graded in{" "}
                  {WINDOW_PHRASE[windowSel]}. {paper === "Maths" ? "Science" : "Maths"} is counted separately &mdash; it is a
                  different exam.
                </p>
                <ul className="lt-me__legend">
                  <li className="lt-me__lg">
                    <span className="lt-me__sw" data-tone="secured" aria-hidden="true" />
                    <span>
                      <b>{split.secured} secured</b>
                      <span className="lt-mp__hide">You got these right.</span>
                    </span>
                  </li>
                  {/* SCORECARD-MI-1 (GA-19) — these figures are MARKS (step deductions), so
                      they are printed as marks, never under a count noun. */}
                  <li className="lt-me__lg">
                    <span className="lt-me__sw" data-tone="knowledge" aria-hidden="true" />
                    <span>
                      <b>
                        <MarksWord value={split.knowledge} /> &middot; {mistakeGroupByKey("knowledge").label}
                      </b>
                      <span className="lt-mp__hide">{GROUP_HEADING.knowledge}. These need the idea first.</span>
                    </span>
                  </li>
                  <li className="lt-me__lg">
                    <span className="lt-me__sw" data-tone="technique" aria-hidden="true" />
                    <span>
                      <b>
                        <MarksWord value={split.technique} /> &middot; {mistakeGroupByKey("technique").label}
                      </b>
                      <span className="lt-mp__hide">
                        {GROUP_HEADING.technique}. Formula, units and conclusion &mdash; write them every time.
                      </span>
                    </span>
                  </li>
                  <li className="lt-me__lg">
                    <span className="lt-me__sw" data-tone="careless" aria-hidden="true" />
                    <span>
                      <b>
                        <MarksWord value={split.careless} /> &middot; {mistakeGroupByKey("careless").label}
                      </b>
                      <span className="lt-mp__hide">{GROUP_HEADING.careless}. A slip in copying or in working.</span>
                    </span>
                  </li>
                  {/* PR-2 — "Not attempted" is its own state (lib/mistakeDisplay), never a
                      mistake. Shown only when v2 entries actually recorded such marks. */}
                  {split.notAttempted > 0 ? (
                    <li className="lt-me__lg" data-testid="me-not-attempted">
                      <span className="lt-me__sw" data-tone={NOT_ATTEMPTED.key} aria-hidden="true" />
                      <span>
                        <b>
                          <MarksWord value={split.notAttempted} /> &middot; {NOT_ATTEMPTED.label}
                        </b>
                        <span className="lt-mp__hide">Work you did not attempt &mdash; not counted as a mistake.</span>
                      </span>
                    </li>
                  ) : null}
                  <li className="lt-me__lg" data-testid="me-remainder-reason">
                    <span className="lt-me__sw" data-tone="unclassified" aria-hidden="true" />
                    <span>
                      <b>
                        <MarksWord value={split.unclassified} /> &middot;{" "}
                        {split.splitKnown ? REMAINDER_LABEL : REMAINDER_WITHHELD_LABEL}
                      </b>
                      {/* P8 + OR-LIVE L5 — only what is true: no mistake type is on record for
                          these marks (some may not have been attempted), or the two streams
                          disagree. Never "the grader took these marks". MI-COPY: the known
                          split's text is remainderSentence's, with the action words a link. */}
                      <span className="lt-mp__hide">
                        {split.splitKnown ? (
                          <>
                            {REMAINDER_KNOWN_LEAD} {UNTYPED_MARKS_WHY} {UNTYPED_MARKS_HOW_LEAD}{" "}
                            <Link to={withMeQuery("/check-improve")} data-testid="me-remainder-check">
                              {UNTYPED_MARKS_ACTION}
                            </Link>
                            .
                          </>
                        ) : (
                          remainderSentence(split)
                        )}
                      </span>
                    </span>
                  </li>
                </ul>
                <button
                  type="button"
                  className="lt-mp__link lt-mp__link--left"
                  aria-expanded={legendOpen}
                  data-testid="me-legend-toggle"
                  onClick={() => setLegendOpen((v) => !v)}
                >
                  {legendOpen ? "Hide details" : "What do these mean?"}
                </button>
              </div>
            ) : null}

            {mistakeRungs.length > 0 ? (
              <div className="lt-me__card">
                <div className="lt-me__eyebrow">{MISTAKES_BY_KIND_HEADING}</div>
                <div className="lt-me__mix" data-testid="me-mistake-mix">
                  {mixGroups.map(({ group, rungs }) => (
                    <div key={group.key} className="lt-me__mixgroup" data-group={group.key}>
                      <div className="lt-me__mixhead">{group.heading}</div>
                      {rungs.length > 0 ? (
                        <ul className="lt-me__mixlist">
                          {rungs.map((m) => (
                            <li key={m.key}>
                              <span
                                className="lt-me__dot"
                                style={{ background: MISTAKE_TONE[m.key.toLowerCase()] }}
                                aria-hidden="true"
                              />
                              {MISTAKE_TYPE_LABEL[m.key.toLowerCase() as keyof typeof MISTAKE_TYPE_LABEL] ?? m.label}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="lt-me__empty-body">Nothing logged here yet.</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {shortSpan ? (
              <p className="lt-me__note" data-testid="me-short-span">
                Based on a short stretch of practice.
              </p>
            ) : null}
          </section>

          {/* ---- journey ---- */}
          <JourneyLine rung={paperRung} />

          {/* ---- deeper analysis ---- */}
          <section className="lt-me__section lt-mp__fold" aria-label="Deeper analysis" data-open={deeperOpen ? "" : undefined}>
            <button
              type="button"
              className="lt-mp__acc"
              aria-expanded={deeperOpen}
              data-testid="me-deeper-toggle"
              onClick={() => setDeeperOpen((v) => !v)}
            >
              <span>Deeper analysis</span>
              <span aria-hidden="true">{deeperOpen ? "▾" : "▸"}</span>
            </button>
            <div className="lt-me__card lt-mp__hide">
              <div className="lt-me__tabs" role="group" aria-label="Slice by">
                <button
                  type="button"
                  className={`lt-me__tab${slicer === "concepts" ? " lt-me__tab--on" : ""}`}
                  aria-pressed={slicer === "concepts"}
                  data-testid="me-slicer-concepts"
                  onClick={() => {
                    setSlicer("concepts");
                    setOpenChapter(null);
                  }}
                >
                  By concept
                </button>
                <button
                  type="button"
                  className={`lt-me__tab${slicer === "chapters" ? " lt-me__tab--on" : ""}`}
                  aria-pressed={slicer === "chapters"}
                  data-testid="me-slicer-chapters"
                  onClick={() => setSlicer("chapters")}
                >
                  By chapter
                </button>
                <button
                  type="button"
                  className={`lt-me__tab${slicer === "sections" ? " lt-me__tab--on" : ""}`}
                  aria-pressed={slicer === "sections"}
                  data-testid="me-slicer-sections"
                  onClick={() => {
                    setSlicer("sections");
                    setOpenChapter(null);
                  }}
                >
                  By CBSE section
                </button>
              </div>

              {slicer === "concepts" ? (
                <ul className="lt-me__rows" data-testid="me-view-concepts">
                  {conceptRows.map((row) => (
                    <li key={row.key} className="lt-me__row">
                      <span className="lt-me__row-name">
                        {row.label}
                        {conceptNotes.get(row.key) ? (
                          <>
                            {" "}
                            <span className="lt-me__row-note" data-testid={`me-concept-note-${row.key}`}>
                              {conceptNotes.get(row.key)}
                            </span>
                          </>
                        ) : null}
                      </span>
                      <span className="lt-me__row-marks">
                        <MarksWord value={row.lost} />
                      </span>
                      <RowCta
                        to={meConceptPractisePath(paper, row, CONCEPT_CTX)}
                        onClick={conceptSetClick(navigate, paper, row, CONCEPT_CTX, BACK_STATE)}
                        label="Practise"
                        testId={`me-practise-concept-${row.key}`}
                      />
                    </li>
                  ))}
                  <RemainderRow marks={remainder} noun={remainderNoun} note={remainderNoteText} />
                </ul>
              ) : slicer === "sections" ? (
                <ul className="lt-me__rows" data-testid="me-view-sections">
                  {sectionRows.map((row) => (
                    <li key={row.key} className="lt-me__row">
                      <span className="lt-me__row-name">{row.label}</span>
                      <span className="lt-me__row-marks">
                        <MarksWord value={row.lost} />
                      </span>
                      <RowCta
                        to={buildDesktopPracticePath({
                          scope: "full-subject",
                          subject: paper,
                          section: row.key,
                          ...ROUTE_CTX,
                        })}
                        label="Practise"
                        testId={`me-practise-section-${row.key}`}
                      />
                    </li>
                  ))}
                  <RemainderRow marks={remainder} noun={remainderNoun} note={remainderNoteText} />
                </ul>
              ) : (
                <ul className="lt-me__rows" data-testid="me-view-chapters">
                  {chapters
                    .filter((c) => c.lost > 0)
                    .map((c) => {
                      const isOpen = openChapter === c.key;
                      const arrivalConcept = isOpen
                        ? resolveArrivalConcept(
                            c.slug,
                            viewRowsFrom(openConcepts).map((r) => r.label),
                          )
                        : null;
                      return (
                        <li key={c.key} className="lt-me__accrow">
                          <button
                            type="button"
                            className="lt-me__acchead"
                            aria-expanded={isOpen}
                            data-testid={`me-chapter-${c.key}`}
                            onClick={() => setOpenChapter(isOpen ? null : c.key)}
                          >
                            <span className="lt-me__row-name">{c.label}</span>
                            <span className="lt-me__row-marks">
                              <MarksWord value={c.lost} />
                            </span>
                            <span
                              className={`lt-me__chev${isOpen ? " lt-me__chev--open" : ""}`}
                              aria-hidden="true"
                            >
                              <ChevronGlyph />
                            </span>
                          </button>
                          {isOpen ? (
                            <div className="lt-me__accbody" data-testid={`me-chapter-body-${c.key}`}>
                              {viewRowsFrom(openConcepts).length > 0 ? (
                                <ul className="lt-me__rows">
                                  {viewRowsFrom(openConcepts).map((row) => (
                                    <li key={row.key} className="lt-me__row">
                                      <span className="lt-me__row-name">{row.label}</span>
                                      <span className="lt-me__row-marks">
                                        <MarksWord value={row.lost} />
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="lt-me__empty-body">
                                  No per-concept marks for this chapter in this window yet.
                                </p>
                              )}
                              {c.slug ? (
                                <NavCta
                                  to={buildDesktopTopicHubPath(
                                    c.slug,
                                    ROUTE_CTX,
                                    arrivalConcept ? { concept: arrivalConcept } : {},
                                  )}
                                  label={`Learn ${c.label}`}
                                  testId={`me-cta-learn-chapter-${c.key}`}
                                />
                              ) : null}
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  <RemainderRow marks={remainder} noun={remainderNoun} note={remainderNoteText} />
                </ul>
              )}
            </div>
          </section>
        </>
      )}

      {/* SETTINGS-1 (owner ruling 24 Oct 2026): this page shows only progress. The
          mascots switch and the DPDP controls (download my data / delete my account)
          moved to Settings in the avatar menu (components/account/SettingsModal.tsx), and
          so did the fair-use "Your limits" card (SETTINGS-USAGE-1). */}

      {/* PASS-OWNER-PACKS-1 — ONE small pack card for a Board Pass owner, at the END of the page (never above the progress).
          Renders nothing for anyone else, for an owned pack, while the owned list loads, or for a day after "Not now". */}
      {realUid && !booting && <PassOwnerOfferLazy placement="pass_me" />}

      <details className="lt-mp__about" data-testid="me-footer">
        <summary>Where do these numbers come from?</summary>
        <p className="lt-me__footer">
          Every number here comes from your saved attempts and graded answers. An empty card
          means there is no data yet &mdash; never a sample number.
        </p>
      </details>

      {pickerOpen
        ? createPortal(
            <PickerSheet
              paper={paper}
              worksheetPath={worksheetPath}
              quickPracticePath={quickPracticePath}
              onClose={() => setPickerOpen(false)}
            />,
            document.body,
          )
        : null}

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

/* ------------------ sub-views ------------------ */

/**
 * The "not yet traced" row. Renders only when there really is an unattributed
 * remainder - a zero remainder row would be noise, and a negative one is impossible
 * because every view is a partition of the same graded stream.
 */
function RemainderRow({ marks, noun, note }: { marks: number; noun: string; note: string }) {
  const [open, setOpen] = useState(false);
  if (marks <= 0) return null;
  return (
    <li className="lt-me__row lt-me__row--rest lt-mp__fold" data-testid="me-remainder" data-open={open ? "" : undefined}>
      <span className="lt-me__row-name">
        <MarksWord value={marks} /> not yet traced to {noun}{" "}
        <button type="button" className="lt-mp__link lt-mp__link--left" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? "Hide" : "Why?"}
        </button>
      </span>
      <span className="lt-me__row-note lt-mp__hide">
        {note}
      </span>
    </li>
  );
}

/**
 * The journey line. Marks, never percentages - `RungTrend.delta` is a marks-PERCENTAGE
 * and turning it into "N marks a paper" would multiply a rate by an 80-mark paper the
 * student has not sat. That is a performance projection, so we state the real movement
 * instead: what they secured earlier in the window against what they secure now.
 */
function JourneyLine({ rung }: { rung: RungTrend | null }) {
  const beforeScored = rung?.marksScoredBefore;
  const beforeAvailable = rung?.marksAvailableBefore;
  const nowScored = rung?.marksScoredNow;
  const nowAvailable = rung?.marksAvailableNow;
  if (
    typeof beforeScored !== "number" ||
    typeof beforeAvailable !== "number" ||
    typeof nowScored !== "number" ||
    typeof nowAvailable !== "number" ||
    beforeAvailable <= 0 ||
    nowAvailable <= 0
  ) {
    return null;
  }
  // COPY-FIXES-2 — a "keeping more/less of what you attempt" claim needs work from at least two
  // different days; two attempts minutes apart are one sitting, not a trend (no premature insight).
  if (typeof rung?.activeDays === "number" && rung.activeDays < 2) return null;
  const rising = nowScored / nowAvailable > beforeScored / beforeAvailable;
  const level = nowScored / nowAvailable === beforeScored / beforeAvailable;
  return (
    <section className="lt-me__section" aria-label="Your journey">
      <div className="lt-me__card lt-me__journey" data-testid="me-journey">
        <span className={`lt-me__jico${rising ? " lt-me__jico--up" : ""}`} aria-hidden="true">
          {rising ? <TrendUpGlyph /> : <TrendDownGlyph />}
        </span>
        <p className="lt-me__empty-body">
          <b>
            {nowScored} of {nowAvailable} marks
          </b>{" "}
          secured in your recent work, against {beforeScored} of {beforeAvailable} earlier
          in this window.{" "}
          {level
            ? "Holding steady."
            : rising
              ? "You are keeping more of what you attempt."
              : "You are keeping less of what you attempt than you were."}
        </p>
      </div>
    </section>
  );
}

/**
 * The first-run sheet. A NAMED EXAMPLE student behind a dashed frame, tagged
 * "Example - not your marks", so a new student can see the shape of the page without
 * ever being shown an invented number as their own.
 *
 * The example's tag and its sentence describe the SAME mistake type. An earlier
 * prototype iteration tagged a dropped-state-symbols slip as a conceptual gap - a
 * contradiction in the first sentence a new student ever reads. Dropped state symbols
 * are Presentation; this example is a genuine conceptual gap and says so.
 */
/* ME-PROGRESS-2 - ONE fixed, named example student for the first-run preview. Marks only (no %), never the student's own name or
   numbers; it is drawn inside the dashed "Example - not your marks" frame and never reaches a real block. */
const EXAMPLE_DAY = 86_400_000;
const EXAMPLE_T0 = Date.UTC(2026, 10, 18);
const EXAMPLE_POINTS: TestPoint[] = [
  { id: "ex1", kind: "full-mock", at: EXAMPLE_T0, awarded: 38, total: 80, pct: 48 },
  { id: "ex2", kind: "chapter-test", at: EXAMPLE_T0 + 7 * EXAMPLE_DAY, awarded: 11, total: 20, pct: 55 },
  { id: "ex3", kind: "full-mock", at: EXAMPLE_T0 + 14 * EXAMPLE_DAY, awarded: 46, total: 80, pct: 58 },
  { id: "ex4", kind: "full-mock", at: EXAMPLE_T0 + 23 * EXAMPLE_DAY, awarded: 52, total: 80, pct: 65 },
];
const EXAMPLE_LAST = lastTestOf(EXAMPLE_POINTS);
const EXAMPLE_FIX = ["Chemical Reactions", "Life Processes", "Electricity"];
const EXAMPLE_COVERAGE: CoverageRow[] = [
  { key: "e1", label: "Light", practised: true, pct: 82, tone: "good" },
  { key: "e2", label: "Metals", practised: true, pct: 60, tone: "mid" },
  { key: "e3", label: "Electricity", practised: true, pct: 34, tone: "low" },
  { key: "e4", label: "Our Environment", practised: false, pct: null, tone: "none" },
];
const EXAMPLE_WEEK = { days: 4, tests: 3, answers: 18 };
const EXAMPLE_LAST_WEEK = { days: 2, tests: 2, answers: 11 };

function FirstRun({
  practiceAttempts,
  quickPracticePath,
}: {
  practiceAttempts: number;
  quickPracticePath: string;
}) {
  const done = Math.max(0, Math.min(5, practiceAttempts));
  return (
    <section className="lt-me__section" aria-label="What this page will show" data-testid="me-first-run">
      <h2 className="lt-me__cardhead">This is where your marks will show up.</h2>

      <div className="lt-me__example">
        <span className="lt-me__extag">Example &mdash; not your marks</span>
        <p className="lt-me__exnote">
          A made-up student, <b>Aarav</b>. None of these are your marks.
        </p>
        <div className="lt-me__exin" aria-hidden="true" data-testid="me-example-preview">
          <SummaryCard paper="Science" last={EXAMPLE_LAST} fixNext={EXAMPLE_FIX} next={null} share={null} />
          <ScoreTrend paper="Science" points={EXAMPLE_POINTS} example />
          <ChapterCoverage paper="Science" rows={EXAMPLE_COVERAGE} windowPhrase="" example />
          <WeekEffort thisWeek={EXAMPLE_WEEK} lastWeek={EXAMPLE_LAST_WEEK} />
        </div>
      </div>

      <p className="lt-me__empty-body" data-testid="me-first-run-line">
        This fills in with your own results after your first graded test.
      </p>

      <div className="lt-me__card lt-me__unlock">
        <div className="lt-me__stepc">{done} of 5 answers graded</div>
        <div className="lt-me__pips" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className={`lt-me__pip${i < done ? " lt-me__pip--on" : ""}`} />
          ))}
        </div>
        <p className="lt-me__unlock-head">Get five answers graded and this page becomes yours.</p>
        <p className="lt-me__empty-body">Five graded answers is enough to name the first thing to fix.</p>
        <div className="lt-me__chapter-ctas">
          <NavCta
            to={withMeQuery("/check-improve")}
            label="Check my first answer"
            variant="accent"
            testId="me-cta-first-check"
          />
          <NavCta
            to={quickPracticePath}
            label="Try a quick practice set"
            testId="me-cta-empty-practice"
          />
        </div>
      </div>
    </section>
  );
}

/**
 * The picker sheet behind the easy-marks CTA. Two honest destinations for the same
 * slips, because slips span several chapters and a single-chapter set would drop most
 * of them: a mistake-aware worksheet across the whole paper (`mistakeAware=1`, read by
 * `studyContext.ts` and mapped by `savedWorksheets.ts`), or an on-screen practice set.
 *
 * Mirrors `TutorPickerModal` (role="dialog" + aria-modal + click-out + Escape). It is
 * PORTALLED by its caller - see the file header.
 */
function PickerSheet({
  paper,
  worksheetPath,
  quickPracticePath,
  onClose,
}: {
  paper: DesktopSubject;
  worksheetPath: string;
  quickPracticePath: string;
  onClose: () => void;
}) {
  return (
    <div
      className="lt-me-mask"
      data-testid="me-picker"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <style>{ME_CSS}</style>
      <div
        className="lt-me-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="How would you like to take these marks back"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
      >
        <h2 className="lt-me-sheet__h">How would you like to take them back?</h2>
        <p className="lt-me__empty-body">
          Your slips are spread across your whole {paper} paper, so both of these cover
          all of them.
        </p>
        <Link
          to={worksheetPath}
          state={BACK_STATE}
          className="lt-me-sheet__opt"
          data-testid="me-picker-worksheet"
          onClick={onClose}
        >
          <b>A slip-fixing worksheet</b>
          <span>
            A printable set across your whole {paper} paper. Write full working, then
            upload it to be marked.
          </span>
        </Link>
        <Link
          to={quickPracticePath}
          state={BACK_STATE}
          className="lt-me-sheet__opt"
          data-testid="me-picker-practice"
          onClick={onClose}
        >
          <b>A quick practice session</b>
          <span>Answer on screen, marked as you go.</span>
        </Link>
        <button type="button" className="lt-me-sheet__x" onClick={onClose}>
          Not now
        </button>
      </div>
    </div>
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
  padding: 20px 16px 56px;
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
  font-family: inherit; min-height: 36px;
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
