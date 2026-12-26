// src/components/results/scorecardVariants.ts
//
// Progress-Journey ARC · PR-2 — the four-surface variant SYSTEM for the Universal
// <ResultsScorecard>. ONE typed per-surface config covering all four surfaces' four
// flex-points (§2 of the locked scorecard spec):
//
//   1. score model   — worksheet: marks awarded/total · quick practice: "X of N attempted"
//   2. framing line   — the one honest sentence under the hero
//   3. actions        — worksheet: Read + Download graded sheet · QP: personalized what-next
//   4. graded-sheet?  — worksheet: yes · quick practice: no
//
// LIVE (fully populated here): all FIVE surfaces — worksheet + quick-practice (PR-2),
// chapter-test + full-mock (their surfaces shipped: CT #374/#380, FM #387), and
// check-improve (C&I PR-1 — the 5th surface; builders at the end of this file). The original
// chapter-test / full-mock `deferred: true` STUBS are retained below as the PR-2
// config seams + the render-guard's fixtures — still never handed to a live host.
//
// HONESTY (verbatim from the shipped worksheet scorecard — no fabricated numbers):
// pending is sacred (never a deflated 0); the four-type block renders ONLY when typed
// mistakes exist; a 0-attempted quick-practice session shows an honest empty state, never
// an invented insight. This module is PURE (no React, no I/O) so the flex-points are unit-
// testable; <ResultsScorecard> is the shell that renders a variant.

import { storedRecordForDisplay, storedResponseForDisplay } from "../../lib/storedNotFoundDisplay";
import { deltaArrow, notAttemptedDeltaNote } from "./scoreDelta";
import { notAttemptedMarksOf, notAttemptedNoteFor } from "../../lib/notAttemptedLine";
import { qpNotAttemptedLine } from "../../lib/notFoundNotAttempted";
import type { CheckSolutionAnnotatedStep, WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import { buildGradedAnswersFromWorksheetResponse } from "../../services/gradedAnswerAssembly";
import type {
  SessionFourType,
  SessionRecord,
  SessionTopicSource,
} from "../../services/sessionRecords";
import { deriveSectionLens, deriveTypeLens, paperSubjectOf, stampFromPaper, type PaperLensQuestion, type TypeLensRow } from "./sectionTypeLens";
import { resolveCanonicalSlug } from "../../data/syllabus/canonicalTopicSlug";
import { resolveTopicDisplayName } from "../../utils/topicResolver";
import { formatScoreNumber } from "./scoreNumber";
import { notFoundAddPageLine, notFoundLead, notFoundSummary } from "../../lib/notFoundNotAttempted";
import { missingPageSummary, notFoundBoxLine, unreadableBoxLine } from "../../lib/missingPage";
import { isRevealAnswerDisabled, isRevealedRow, revealableRows, revealedModelOf, type RevealedModel } from "../../lib/revealAnswer";
import { bankMarkableRows } from "../../services/markOnPhoto";
import type { BoardScoreView } from "../../lib/fullmock/boardEstimate";
import { awaitingSheetScore, paperGradeStatus, paperMarksScore, type ScoreNotMarked } from "./scoreTotals";
import {
  ANSWER_MISMATCH_COPY,
  NOT_GRADED_TRY_AGAIN_COPY,
  effectivePaperCounts,
  gradeStateCopy,
  gradeStateOf,
  isNotFoundOnPages,
  isCarelessType,
  isGradedQuestion,
  isQuestionNotAttempted,
  marksLostToWork,
  paperMarksLost,
  type GradeState,
  type MarksLostByType,
  type PaperMarksLost,
  type RubricPoint,
  UNTYPED_MARKS_NOTE,
} from "../../lib/mistakeDisplay";

export type ScorecardSurface =
  | "worksheet"
  | "quick-practice"
  | "chapter-test"
  | "full-mock"
  | "check-improve";

/**
 * Flex-point 1 — the score hero model. `marks` renders the big awarded/total hero
 * (worksheet / tests); `attempts` renders "X of N attempted" (quick practice — NOT a
 * marks/total, D-PROG-2). The shell derives the hero + descriptor line from this.
 */
export type ScorecardScore =
  | {
      kind: "marks";
      awarded: number;
      total: number;
      /** The "across G of T questions graded" descriptor. Both present on the LIVE
       *  worksheet variant; OMITTED on a stored re-open when the graded count can't be
       *  honestly reconstructed (a partial/older record) — the shell then shows the
       *  score without a fabricated count. */
      gradedCount?: number;
      totalQuestions?: number;
      /** TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, 19:59 IST) - Full Mock / Chapter Test: `total` is the paper's FULL marks and
       *  these are the marks that could NOT be marked yet (never scored 0, never lost, never earned). Absent everywhere else, and
       *  when every question was marked. Anything measuring "lost" uses `gradedTotalOf` (scoreTotals.ts). */
      notMarked?: ScoreNotMarked | null;
    }
  | {
      kind: "attempts";
      attempted: number;
      ofN: number;
      /** Pure-MCQ accuracy line (0 when no MCQs were checked). */
      mcqAnswered: number;
      mcqCorrect: number;
    };

/** Flex-point 3 — one footer / what-next action. */
export interface ScorecardAction {
  label: string;
  tone: "primary" | "secondary" | "ghost";
  onClick: () => void;
  disabled?: boolean;
  /** When true the shell shows `busyLabel` and disables the button (e.g. a PDF export). */
  busy?: boolean;
  busyLabel?: string;
  /** A tiny leading tag for the stacked what-next menu (e.g. "New", "Test"). */
  tag?: string;
  /** LIMITS-1 PR-2 — opens or prints the graded sheet (the per-answer detail). Hidden when the
   *  server has locked this result's breakdown. Absent on every other action. */
  detail?: boolean;
}

/** Worksheet pending strip — honest, never folded into a 0. */
export interface ScorecardPending {
  count: number;
  worksheetTotalMarks: number;
  /** SCORECARD-MI-1 PR-2 (owner addendum) — the questions in `count` that were NOT graded
   *  because the answer does not match the question ("Q4"), named apart from the unreadable
   *  ones and told the owner's sentence. Absent/empty → every pending question was unreadable. */
  mismatch?: string[];
  /** SCORECARD-MI-1 PR-2 (controller ruling) — EVERY question that was not graded, by number,
   *  with its honest state, so the paper reads "X of Y graded" with the rest listed. */
  items?: Array<{ label: string; state: Exclude<GradeState, "graded">; copy: string }>;
  /** GRADE-RESULT-COPY-1 — how many of `count` the grader found NO answer for on the uploaded pages
   *  (`isNotFoundOnPages`). Told apart from the genuinely unreadable ones; both stay pending. */
  notFound?: number;
}

/** All-pending honest message (worksheet, gradedCount === 0). */
export interface ScorecardAllPending {
  title: string;
  detail: string;
}

/** The MI four-type breakdown, from per-question mistakeSummary. Rendered ONLY when
 *  present and non-null (worksheet always when graded; quick practice only if
 *  checked-answers produced typed mistakes — today QP produces none, so it is null). */
export type ScorecardFourType = SessionFourType;

/** One row of the chapter-test BY-SECTION lens (spec §5) — awarded/total per CBSE
 *  board section. DERIVED at render (decision D3), never persisted. */
export interface ScorecardSectionLensRow {
  section: string;
  label: string;
  awarded: number;
  total: number;
  /** SCORECARD-SECTION-TYPE-1 — marks lost in the section (total - awarded), graded questions in it,
   *  and whether the section was only INFERRED by the paper read (shown with a "check" chip). */
  lost?: number;
  count?: number;
  check?: boolean;
}

/** SCORECARD-SECTION-TYPE-1 — one row of the by-question-type lens (bank `format`, or on the Answer
 *  Checker only "MCQ / Assertion-Reason" vs "Written" as the paper read reported them). */
export type ScorecardTypeLensRow = TypeLensRow;

/** The section + type lens fields of a variant, derived from a (stamped) grade response. ONE helper,
 *  so every surface's variant, live and restored, gets the same lens from the same data. Absent
 *  data → empty object → nothing renders (honest-or-silent). Presentation only. */
export function sectionTypeLensFields(
  response: WorksheetGradeResponse | null | undefined,
  /** CHEM-SECTION-LABELS-1 - the paper's subject; only Chemistry renames D / E (sectionTypeLens.sectionNameOf). */
  subject?: unknown,
): Pick<ScorecardVariant, "sectionLens" | "sectionLensNote" | "typeLens" | "typeLensNote"> {
  const sec = deriveSectionLens(response, subject);
  const typ = deriveTypeLens(response);
  // Only the fields that have data: a variant with no lens is byte-identical to what it was before.
  return {
    ...(sec ? { sectionLens: sec.rows, ...(sec.note ? { sectionLensNote: sec.note } : {}) } : {}),
    ...(typ ? { typeLens: typ.rows, ...(typ.note ? { typeLensNote: typ.note } : {}) } : {}),
  };
}

/** One row of the chapter-test BY-CONCEPT lens ([FU-CT-CONCEPT-LENS]) — the
 *  single-chapter analog of Full Mock's chapter lens: awarded/total per SUBTOPIC
 *  (the concept level), so a student sees which concept within this chapter cost
 *  marks. DERIVED at render (never persisted; sectionBreakdown stays null), from
 *  the graded per-question marks joined to the canonical bank's `subtopic`. */
export interface ScorecardConceptLensRow {
  /** The subtopic string — the concept, and the row's stable React key. */
  key: string;
  label: string;
  awarded: number;
  total: number;
  /** Marks lost on this concept (total − awarded, clamped ≥ 0) — drives the sort. */
  lost: number;
  /** LIVE-FIX-1 - the part of `lost` lost to MISTAKES (lib/mistakeDisplay `marksLostToWork`: the loss minus anything not
   *  attempted). Never a not-marked question (those are not in the row at all). Drives "the single biggest loss" line;
   *  absent -> the row never names a loss. */
  mistakeLost?: number;
  /** NOT-ATTEMPTED-LINE-1 - the part of `lost` NOT ATTEMPTED (blank, not found on the pages, revealed). Display only: never a
   *  weakness, never a mistake, never fed to MI. Absent -> 0. */
  notAttemptedLost?: number;
}

/** LIVE-FIX-1 - one graded result's marks lost to mistakes (never not-attempted; a not-marked result is 0). */
function mistakeLossOf(r: Parameters<typeof marksLostToWork>[0]): number {
  return isGradedQuestion(r) ? marksLostToWork(r) : 0;
}
const round2m = (x: number) => Math.round(x * 100) / 100;

/* ── BATCH-2 · THE QUICK PRACTICE GRADED ANSWER SHEET ────────────────────────────
 *
 * Quick Practice is moving to BATCH grading: nothing grades per question, ONE call at
 * Finish, and the student then sees a scorecard across the SET plus per-answer
 * board-style depth — the same depth Check & Improve gives today.
 *
 * ★ THESE SHAPES ARE DATA ONLY AND EVERY FIELD ON `ScorecardVariant` IS OPTIONAL, so a
 * variant that omits them renders byte-identically to today. Nothing here is wired: the
 * trigger flip, the batched call and the MI feed are WIRE-2's, and until WIRE-2 lands
 * NOTHING IN THE PRODUCT BUILDS ONE OF THESE. This is a dormant surface on purpose.
 *
 * ★★ HONEST-OR-SILENT IS STRUCTURAL HERE, NOT A CONVENTION. `awarded` / `available` are
 * INDEPENDENTLY nullable and the shell renders the fraction ONLY when both are real
 * numbers. There is no placeholder, no "—" standing in for a figure the grader did not
 * return, and no way to express "we got nothing back" as a 0 (CLAUDE.md §5).
 */

/** The four Mistake-Intelligence kinds.
 *
 *  ★★ `silly` and `presentation` are CARELESS MARK-LOSS ONLY — a slip on the final line,
 *  a missing unit, a step used but never stated. They may absolutely appear against an
 *  answer; they must NEVER be presented as "you are weak at this topic". That distinction
 *  is the product's moat, and it is why this is a typed field rather than free text: the
 *  shell decides its framing from the KIND, not from the label a grader happened to emit. */
export type ScorecardMistakeKind = "conceptual" | "calculation" | "silly" | "presentation";

/** True for the careless group (owner ruling: calculation + silly). The grouping itself lives
 *  in lib/mistakeDisplay — this is a named pass-through kept for existing importers. */
export function isCarelessMistakeKind(kind: ScorecardMistakeKind | null | undefined): boolean {
  return isCarelessType(kind);
}

/** One line of the set scorecard's MCQ/written split. `tone` is presentational only —
 *  the shell picks a colour from it and invents no number of its own. */
export interface ScorecardSplitRow {
  /** Stable React key + the small leading chip ("Q5"). */
  tag: string;
  /** The whole line, pre-composed by the caller ("Chose (b) · answer is (d) · 0 / 1").
   *  Composed upstream so this module never has to guess at a mark it was not given. */
  detail: string;
  tone: "good" | "miss" | "pending" | "diagnose";
}

/** The MCQ/written split. ★ The two headings are the prototype's, verbatim: MCQs are
 *  scored locally and cost nothing, written working is what the batch call reads. */
export interface ScorecardSplit {
  /** Scored locally, free — never sent to the grader. */
  markedNow: ScorecardSplitRow[];
  /** Written working that went into the batch call. */
  readyToGrade: ScorecardSplitRow[];
  /** Honest note for questions with nothing saved. Null when every question was
   *  answered — never a fabricated "0 unanswered" line. */
  nothingSavedNote?: string | null;
}

/** START-HERE-1 · "Ask the tutor why I lost this mark". The host owns the hop (it builds the
 *  tutor path from the stored record and fires `tutor_from_scorecard`); the shell only draws
 *  the button, and only on a question that lost marks. */
export interface ScorecardTutorAsk {
  onAsk: () => void;
  /** CI-TUTOR-RETURN-1 (optional, additive): the student already asked the tutor about this question
   *  (this browser session). The button stays tappable and only its label changes. */
  asked?: boolean;
}

/** START-HERE-1 · one MCQ the student got wrong. `yourAnswer` / `correctAnswer` are the option
 *  texts; `steps` are the bank's `solutionSteps` verbatim. Either answer may be null when the
 *  bank row has no readable option — it is then left out, never guessed. */
export interface ScorecardWrongAnswer {
  /** "Question 3" — also the row's stable key. */
  label: string;
  yourAnswer: string | null;
  correctAnswer: string | null;
  steps: string[];
  tutorAsk?: ScorecardTutorAsk | null;
}

/** One answer on the graded sheet — marks awarded over available, what the working
 *  shows, where the mark went, and the mistake type. */
export interface ScorecardGradedAnswer {
  /** START-HERE-1 · the tutor button for this answer; rendered only when it lost marks. */
  tutorAsk?: ScorecardTutorAsk | null;
  /** "Question 5" — also the row's stable key. */
  label: string;
  /** "MCQ · 1 mark" / "3 marks". Omitted → the head line is the label alone. */
  descriptor?: string | null;
  /** ★ BOTH must be numbers for the shell to render a fraction. Either one absent ⇒ no
   *  mark is shown AT ALL. This is the only honest representation of "not graded". */
  awarded?: number | null;
  available?: number | null;
  /** ★★ TRUE FOR AN OBJECTIVE QUESTION (MCQ / Assertion-Reason / Section A). CBSE does
   *  not step-mark a 1-marker: the mark is WHOLE OR NOTHING whatever the working shows,
   *  and the upload serves DIAGNOSIS ONLY. The builder enforces this — an objective
   *  answer whose awarded mark is neither 0 nor the full available mark is a fractional
   *  mark on a question that cannot have one, and it is rejected rather than rendered. */
  objective?: boolean;
  /** The one-line ruling under the head ("Whole mark or nothing — MCQs are never
   *  step-marked."). Honest-or-silent: omitted when the grader said nothing. */
  verdict?: string | null;
  /** "What your working shows:" / "Where the mark went:" — the lead-in, then the detail. */
  lostLabel?: string | null;
  lostDetail?: string | null;
  /** The chip ("Silly slip", "Calculation"). Rendered only when supplied. */
  mistakeType?: string | null;
  /** ★ The KIND behind the chip — drives the careless-vs-knowledge-gap framing. */
  mistakeKind?: ScorecardMistakeKind | null;
  /** MCQ-TYPE-2 — the chip is a 0-MARK HABIT (a right MCQ with flawed working; the mark was KEPT).
   *  The card draws it in the calm habit style, never the red loss / "gap" colour. */
  habit?: boolean;
  /** ★ THE HONEST UNGRADED STATE. A question the batch could not grade says so, in the
   *  student's words, and carries NO mark. Today's live reason is `typed-no-channel`:
   *  `WorksheetGradeQuestionInput` has no `textAnswer` field, so a typed answer has no
   *  channel to the batch grader at all ([FU-BATCH-TYPED-ANSWER-NO-CHANNEL]). `reason`
   *  is a free string on purpose — a closed set here would forbid the next reason. */
  ungraded?: { reason: string; title: string; detail: string } | null;
  /** GRADED-STEP-BLOCK - the student's OWN marked working, step by step: the working they
   *  wrote, the marks that step earned or lost, and the examiner annotation on it.
   *
   *  REUSED, NOT REINVENTED. This is `CheckSolutionAnnotatedStep` from `src/ai/aiClient.ts`,
   *  the exact shape the two per-step renderers already in the product consume - `StepRow`
   *  (components/worksheet/WorksheetGradePanel.tsx) and `AnnotatedStepRow`
   *  (pages/desktop/DesktopCheckImprovePage.tsx). Defining a second step type here would be
   *  the two-shapes-for-one-truth defect this arc exists to end.
   *
   *  ADDITIVE AND OPTIONAL. Absent or null renders NOTHING extra - not a placeholder, not an
   *  empty panel, not four zeros. Absent means unknowable. A surface that supplies no steps
   *  renders exactly as it did before this field existed. */
  steps?: CheckSolutionAnnotatedStep[] | null;
  /** SCORECARD-MI-1 PR-2 (B8) — crossed-out attempts (v2 `withdrawn` steps), shown APART from
   *  `steps` and struck, never marked. Absent on every legacy grade. */
  withdrawnSteps?: CheckSolutionAnnotatedStep[] | null;
  /** SCORECARD-MI-1 PR-2 (B8) — the grader's validated rubric, shown as "How this was marked",
   *  never inside the verdict. Absent → nothing renders. */
  rubric?: RubricPoint[] | null;
  /** SCORECARD-MI-1 PR-2 — "Where your marks went" for THIS answer, in marks (v2 grades only). */
  marksLost?: MarksLostByType | null;
  /** NA-INCOMPLETE-1 — this answer WAS attempted: its `marksLost.unattempted` is "Left incomplete" (skipped / crossed-out parts). */
  marksLostIncomplete?: boolean;
}

/**
 * The per-surface config the shell renders. Populated by the builders below. A
 * `deferred` variant is a legacy config-seam stub only — chapter-test / full-mock
 * have LIVE builders in this file — and is never handed to a live host.
 */
export interface ScorecardVariant {
  surface: ScorecardSurface;
  deferred?: boolean;
  /** Head title (worksheet: the worksheet name; QP: "Session scorecard"). */
  title: string;
  /** Head subtitle under the title (worksheet: "WS-… · graded just now"). */
  subtitle: string;
  score: ScorecardScore;
  /** Flex-point 2 — the one honest framing/empty line under the hero. */
  message?: string | null;
  /** A secondary honest note (QP: the MCQ nudge). */
  note?: string | null;
  fourType?: ScorecardFourType | null;
  /** SCORECARD-MI-1 PR-2 (B7) — "Where your marks went" in MARKS, from the grade's
   *  `marksLostByType`. When present the shell renders it INSTEAD of the count block; absent
   *  (a count-only grade or record) the count block renders as before, labelled as counts. */
  marksLost?: PaperMarksLost | null;
  /** Chapter-test BY-SECTION lens (A–D), rendered by the shell above the four-type
   *  block. Derived at render (D3); other surfaces leave it null. */
  sectionLens?: ScorecardSectionLensRow[] | null;
  /** SCORECARD-SECTION-TYPE-1 — the honest line under the by-section table ("Sections as read from your
   *  paper", the "check" explanation, questions with no section). Null/absent: no line. */
  sectionLensNote?: string | null;
  /** SCORECARD-SECTION-TYPE-1 — the by-question-type lens, rendered right after the section lens. */
  typeLens?: ScorecardTypeLensRow[] | null;
  typeLensNote?: string | null;
  /** Chapter-test BY-CONCEPT lens ([FU-CT-CONCEPT-LENS]), rendered by the shell
   *  BETWEEN the section lens and the four-type (the Full-Mock arrangement:
   *  section → concept → four-type). Derived at render; other surfaces leave it null. */
  conceptLens?: ScorecardConceptLensRow[] | null;
  /** Full-mock BY-CHAPTER lens (spec §5 — "the point of a mock"): per-chapter
   *  score bars, rendered by the shell between the section lens and the
   *  four-type. DERIVED at render (sectionBreakdown stays null — owner decision
   *  2026-07-12); other surfaces leave it null. Reuses the concept-row shape. */
  chapterLens?: ScorecardConceptLensRow[] | null;
  /** The one sentence under the chapter lens — "«X» cost you N marks — the
   *  biggest loss on this paper." Honest-or-silent: null when nothing was lost. */
  chapterLensNote?: string | null;
  /** NOT-ATTEMPTED-LINE-1 (owner ruling 10 Dec 2026) - "Not attempted: Trigonometry (12 marks), Statistics (8)" (lib/notAttemptedLine).
   *  Display only; absent / null -> nothing renders. */
  notAttemptedNote?: string | null;
  pending?: ScorecardPending | null;
  /** LIVE-FIX-1 #5 (owner ruling 23 Nov 2026, 23:05 IST) - Chapter Test / Full Mock: the questions not found on the uploaded pages,
   *  counted "Not attempted · 0" (lib/notFoundNotAttempted), with ONE helper line and the host's add-page action (the existing
   *  re-upload step). Absent/null -> nothing. */
  notFoundNotAttempted?: ScorecardNotFoundNotAttempted | null;
  /** MARK-ON-PHOTO-2 - Chapter Test / Full Mock / Worksheet: the questions the student may mark on their photo (not found,
   *  couldn't be read, answered as another question), each a button to the host's dialog. Absent/null -> nothing. */
  markOnPhoto?: ScorecardMarkOnPhoto | null;
  /** REVEAL-ANSWER-1 — "I didn't answer this — show the answer" on the questions not marked yet, and the answers revealed. */
  revealAnswer?: ScorecardRevealAnswer | null;
  /** MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — EVERY grading surface: "Q14, Q22 · No answer found on your pages" /
   *  "Q31 · Page too blurry to read" with ONE button, "Upload the missing / clearer page" (single question: "We couldn't find /
   *  read your answer — upload it again"). When present it REPLACES `notFoundNotAttempted`, and the "Mark it on your photo" and
   *  reveal rows render INSIDE it (one calm block). Absent/null -> nothing. */
  missingPage?: ScorecardMissingPage | null;
  allPending?: ScorecardAllPending | null;
  /** BATCH-2 · the set scorecard's MCQ/written split. Absent everywhere else. */
  split?: ScorecardSplit | null;
  /** BATCH-2 · the graded answer sheet — per-answer board-style depth, rendered
   *  under the summary. Absent everywhere else. */
  gradedAnswers?: ScorecardGradedAnswer[] | null;
  /** START-HERE-1 · the MCQs the student got wrong, with what they picked, the right option
   *  and the bank's own solution steps (never generated text). Absent everywhere else. */
  wrongAnswers?: ScorecardWrongAnswer[] | null;
  /** Optional footer heading for the stacked what-next menu (QP: "What next?"). */
  actionsHeading?: string;
  /** Render actions as a stacked what-next menu (QP) rather than the worksheet 2-up row. */
  stackActions?: boolean;
  /** A closing note under the actions (QP: what is / isn't saved). */
  footnote?: string;
  actions: ScorecardAction[];
  /** PARENT-REPORT-1 — the saved session record's id (its surface code) when this scorecard IS a
   *  saved result, so "Share with parents" can add a private link to it. Absent everywhere a
   *  result was not saved (signed out, not synced) and on every other surface. */
  parentResultRef?: string | null;
  /** GUIDE-SCORE-1 — where Byte's "practise" link goes: the host's OWN existing practice route
   *  for this result's single chapter (CT practiseTopic, FM worst chapter, C&I topic worksheet,
   *  QP / Worksheet weak-pattern practice). Absent → the Quick Practice hub. Display only. */
  guideTarget?: ScorecardGuideTarget | null;
  /** GUIDE-SCORE-1 — the objective part is scored and the written answer sheet is still awaited
   *  (a live partial Chapter Test / Full Mock, or a re-opened "⏳ Awaiting sheet" record). */
  awaitingSheet?: boolean;
  /** GUIDE-SCORE-1 — tap-only Quick Practice with missed MCQs: the host's IN-PAGE way back to
   *  the set (review, working box open) at the first missed question. Byte's button calls it.
   *  Absent → no link (Quick Practice never sends a student to Check & Improve — owner ruling
   *  23 Oct 17:57). Never changes a mark (CLAUDE.md §13). */
  onShowMissed?: (() => void) | null;
  /** GUIDE-SCORE-1 (owner ruling 23 Oct 17:57) — tap-only Quick Practice: the host's IN-PAGE way
   *  into the set's review, where the working box takes a written answer. Byte's button calls it.
   *  Quick Practice never sends a student to Check & Improve. */
  onAddWorking?: (() => void) | null;
  /** SALE-MOMENT-2 - a Full Mock result: the buying line offers that subject's Mock Pack. Set only by the Full Mock host, which
   *  knows its subject; absent otherwise. Display only. */
  saleMockSubject?: "maths" | "science";
  /** TS-UX-SCORE-1 - a live partial paper whose account may NOT upload written answers (the page underneath is the paywall): the
   *  shell shows the Test Series / Board Pass offer buttons instead of upload actions. Display only; never a mark. */
  writtenCheckOffers?: boolean;
  /** TS-UX-SCORE-1 - the series paper this scorecard is for (its worksheet id): lets the upsell line see a Test Series owner on a
   *  series paper. Display only. */
  seriesWorksheetId?: string | null;
  /** TS-BOARDSCORE-1 - a FULL-LENGTH test (Full Mock / Test Series full-length) that is fully graded out of 80: the honest
   *  full-paper score line, the trend across the student's own full tests of this subject, and the board estimate (owner
   *  ruling 23 Nov 2026). Built by lib/fullmock/boardEstimate from the student's own graded records; absent/null renders
   *  nothing. Display only - never a mark. */
  boardScore?: BoardScoreView | null;
}

/** SALE-MOMENT-2 - marks a Full Mock variant with its subject so the buying line offers that subject's Mock Pack. */
export function withSaleMock<V extends ScorecardVariant>(variant: V, subject: "maths" | "science" | "chemistry" | "physics" | "biology"): V {
  // CHEM-PRODUCT-1: a Class 12 Chemistry paper has no Class 10 Mock Pack to offer - the variant is returned unchanged. PHYS-PRODUCT-1: Physics too; BIO-PRODUCT-1: Biology too.
  if (subject === "chemistry" || subject === "physics" || subject === "biology") return variant;
  return { ...variant, saleMockSubject: subject };
}

/** GUIDE-SCORE-1 — an internal route (a host's existing practice link) and its chapter's name. */
export interface ScorecardGuideTarget {
  to: string;
  chapter?: string | null;
  /** FEEDBACK-2 — the set's REAL difficulty (Quick Practice's committed filter) when it is one step; the
   *  "Was this useful?" card steps from it. Absent / null: mixed or unknown. Display and navigation only. */
  difficulty?: "Easy" | "Medium" | "Hard" | null;
}

/** GUIDE-SCORE-1 — a host attaches its own practice route to a built variant (null → unchanged,
 *  Byte falls back to the Quick Practice hub). */
export function withGuideTarget<V extends ScorecardVariant>(variant: V, target: ScorecardGuideTarget | null | undefined): V {
  return target ? { ...variant, guideTarget: target } : variant;
}

/**
 * GUIDE-SCORE-1 — the chapter's weak-pattern Quick Practice (WeakAreaPracticePage's route shape,
 * `weakMode=1`), for a Quick Practice set or a worksheet whose questions are ALL from ONE chapter.
 * Several chapters (or none) → null: Byte falls back to the Quick Practice hub.
 */
export function singleChapterPracticeTarget(
  subject: string,
  topicKeys: ReadonlyArray<string | null | undefined>,
  chapterName?: (topicKey: string) => string,
): ScorecardGuideTarget | null {
  const distinct = Array.from(new Set(topicKeys.filter((k): k is string => typeof k === "string" && k.length > 0 && !k.startsWith("mixed:"))));
  if (distinct.length !== 1) return null;
  const subj = /sci/i.test(subject) ? "science" : "maths";
  const key = distinct[0];
  return {
    to: `/practice/10/${subj}?topic=${encodeURIComponent(key)}&weakMode=1`,
    chapter: chapterName ? chapterName(key) : resolveTopicDisplayName(subj, key),
  };
}

// ── Shared: four-type aggregation (identical to the shipped worksheet math) ───────

/** Aggregate the four-type breakdown over LEGIBLE questions (couldNotRead skipped,
 *  never fabricated into a mistake). SCORECARD-MI-1: through `effectivePaperCounts`, the ONE
 *  count function every surface shares — a full-mark question shows no type (owner ruling).
 *  These are mistake COUNTS, never marks (D2). */
export function aggregateFourType(response: WorksheetGradeResponse): ScorecardFourType {
  return effectivePaperCounts(response.results);
}

/** SCORECARD-MI-1 PR-2 (B7) — the paper's marks lost per bucket over its GRADED questions, or
 *  null when the grade is count-only (no question carries `marksLostByType`). */
export function aggregateMarksLost(response: WorksheetGradeResponse): PaperMarksLost | null {
  return paperMarksLost(response.results);
}

/** The pending strip for a response: unreadable and mismatched questions together (the
 *  server counts both in `pendingCount`), the mismatched ones named apart. Null when none. */
export function pendingStrip(response: WorksheetGradeResponse): ScorecardPending | null {
  if (!(response.pendingCount > 0)) return null;
  const mismatch = response.results.filter((r) => gradeStateOf(r) === "answer-mismatch").map((r) => `Q${r.qNumber}`);
  const items: NonNullable<ScorecardPending["items"]> = [];
  let notFound = 0;
  for (const r of response.results) {
    const state = gradeStateOf(r);
    if (state !== "graded") items.push({ label: `Q${r.qNumber}`, state, copy: gradeStateCopy(r) ?? "" });
    if (isNotFoundOnPages(r)) notFound += 1;
  }
  return {
    count: response.pendingCount,
    worksheetTotalMarks: response.worksheetTotalMarks,
    ...(notFound ? { notFound } : {}),
    ...(mismatch.length ? { mismatch } : {}),
    ...(items.length ? { items } : {}),
  };
}

/** The all-pending message: names the one state when every question shares it (a single
 *  C&I answer that did not match, say), else today's unreadable copy. */
export function allPendingMessage(response: WorksheetGradeResponse): ScorecardAllPending {
  const states = new Set(response.results.map((r) => gradeStateOf(r)));
  if (states.size === 1 && states.has("answer-mismatch")) {
    return { title: ANSWER_MISMATCH_COPY, detail: "Nothing has been marked, scored 0 or saved for it." };
  }
  // notGraded (withheld / timeout / error — owner-approved 2026-10-05): the server's own reason,
  // never "we couldn't read any answers". Mixed reasons fall back to the try-again sentence.
  if (states.size === 1 && states.has("not-graded")) {
    const copies = new Set(response.results.map((r) => gradeStateCopy(r)));
    return {
      title: (copies.size === 1 ? [...copies][0] : null) ?? NOT_GRADED_TRY_AGAIN_COPY,
      detail: "Nothing has been marked, scored 0 or saved for it.",
    };
  }
  return {
    title: "We couldn’t read any answers",
    detail:
      "None of the pages could be read clearly — re-upload clearer photos and we’ll grade them. Nothing has been scored 0.",
  };
}

// ── LIVE variant: WORKSHEET (behaviour-identical to the shipped WorksheetScorecard) ──

export interface WorksheetVariantInput {
  /** The worksheet nomenclature name (§A7). */
  name: string;
  /** The durable WS-{S}-{TOPIC}-{NN} code. */
  code: string;
  response: WorksheetGradeResponse;
  downloading: boolean;
  /** Read the graded sheet in-page (closes the scorecard). */
  onRead: () => void;
  /** Download the graded-sheet PDF. */
  onDownload: () => void;
  /** SCORECARD-SECTION-TYPE-1 - the worksheet's own questions (a worksheet's `section` IS the bank
   *  row's), so a grade stamped before this lane still gets its section and type lenses. Optional. */
  questions?: PaperLensQuestion[];
}

/**
 * Build the worksheet variant — the NON-REGRESSION gate: same four-type, pending strip,
 * WS- code, "Read your graded worksheet" + "Download graded sheet" actions, all-pending
 * handling. The strings are copied VERBATIM from the shipped WorksheetScorecard so the
 * rendered card is behaviour- and pixel-identical.
 */
export function worksheetScorecardVariant(input: WorksheetVariantInput): ScorecardVariant {
  const { name, code, response, downloading, onRead, onDownload } = input;
  const allPending = response.gradedCount === 0;
  return {
    surface: "worksheet",
    title: name,
    subtitle: `${code} · graded just now`,
    score: {
      kind: "marks",
      awarded: response.gradedMarksAwarded,
      total: response.gradedMarksTotal,
      gradedCount: response.gradedCount,
      totalQuestions: response.totalQuestions,
    },
    // The four-type block always shows when graded (even all-zero → a clean sheet);
    // hidden only in the all-pending case, exactly as the shipped card does.
    fourType: allPending ? null : aggregateFourType(response),
    marksLost: allPending ? null : aggregateMarksLost(response),
    ...(allPending ? {} : sectionTypeLensFields(stampFromPaper(response, input.questions, { blueprintFallback: true }), paperSubjectOf(input.questions))),
    pending: allPending ? null : pendingStrip(response),
    allPending: allPending ? allPendingMessage(response) : null,
    actions: [
      { label: "Read your graded worksheet", tone: "ghost", onClick: onRead, disabled: allPending, detail: true },
      {
        label: "Download graded sheet",
        detail: true,
        tone: "primary",
        onClick: onDownload,
        disabled: allPending || downloading,
        busy: downloading,
        busyLabel: "Preparing PDF…",
      },
    ],
  };
}

// ── LIVE variant: QUICK PRACTICE (§2.1) ───────────────────────────────────────────

export interface QuickPracticeVariantInput {
  /** SCORECARD-SECTION-TYPE-1 - the tapped-MCQ response (stamped with section and format), for the
   *  section and type lenses. Absent -> no lens. */
  response?: WorksheetGradeResponse | null;
  attempted: number;
  totalInSet: number;
  /** MCQs whose answer was checked in-session (0 for a set with no MCQ interactions). */
  mcqAnswered: number;
  mcqCorrect: number;
  /** Every question in the set attempted (the auto-offer, vs an explicit Finish tap). */
  allDone: boolean;
  /** Optional four-type — passed ONLY if checked-answers produced typed mistakes
   *  (D-PROG-2). Today Quick Practice's "check" flow is the tutor drawer and produces
   *  none, so hosts pass undefined and no MI block renders (honest). */
  fourType?: ScorecardFourType | null;
  /** PRACTICE-HONESTY-1 — the MCQ MARKS earned and available across the MCQs answered
   *  (each MCQ is whole mark or nothing). Omitted ⇒ one mark per MCQ (`mcqCorrect` /
   *  `mcqAnswered`), so an older caller still renders an honest figure. */
  mcqMarksAwarded?: number;
  mcqMarksTotal?: number;
  /** PRACTICE-HONESTY-1 — "Back to this set (see the steps)": reopen the SAME set with every
   *  step unlocked. The ONLY action on an attempted (MCQ-only) session. Omitted ⇒ falls back
   *  to `onKeepPracticing`. */
  onReviewSet?: () => void;
  /** What-next action closures the host wires (navigation / regenerate). */
  onKeepPracticing?: () => void;
  onFreshSet: () => void;
  onChapterTest: () => void;
  onPredicted: () => void;
  onStudy: () => void;
  /** Tutor⇄QP overlay host: when true, the three app-navigation what-next items (Chapter Test
   *  / Predicted / Study) are omitted — inside the tutor panel they would leave the thread.
   *  Only the in-panel-safe items (Keep practicing / Fresh set) remain. Default false ⇒ the
   *  full menu, byte-identical for every existing (hub / direct) caller. */
  overlayMode?: boolean;
  /** The way home, rendered as the menu's "Back"-tagged secondary row — the SAME machinery the
   *  C&I variant uses (`returnTicketAction`). Present ONLY when Quick Practice is hosted in the
   *  tutor overlay, where it reads "Back to your tutor" and closes the panel, so the student
   *  never has to infer that the bare ✕ is the return. Omitted (a direct / hub visit) ⇒ the
   *  what-next menu is byte-identical to today. */
  returnTicket?: { label: string; onReturn: () => void };
  /** START-HERE-1 — the wrong MCQs of this set, with the stored answer and bank steps. Only
   *  honoured on an attempted (MCQ-only) session; omitted ⇒ the scorecard is unchanged. */
  wrongAnswers?: ScorecardWrongAnswer[] | null;
  /** START-HERE-1 — extra what-next rows ("Try 5 more in this chapter", "See all your
   *  progress"), placed under the review action. Omitted ⇒ the menu is unchanged. */
  extraActions?: ScorecardAction[];
  /** QP-GRADED-SHEET-1 — "Download graded answer sheet (PDF)", honoured on an ATTEMPTED session
   *  only (the 0-attempted empty state has no sheet). Omitted ⇒ the menu is unchanged. */
  onDownloadGraded?: () => void;
  downloading?: boolean;
}

type MenuId ="keep" | "fresh" | "chapter" | "predicted" | "study";

/** The handlers of Quick Practice's fixed what-next floor (both QP variants and the stored
 *  re-open). */
export interface QuickPracticeMenuHandlers {
  allDone: boolean;
  onKeepPracticing?: () => void;
  onFreshSet: () => void;
  onChapterTest: () => void;
  onPredicted: () => void;
  onStudy: () => void;
  overlayMode?: boolean;
}

const QP_FLOOR_LABELS: Record<MenuId, string> = {
  keep: "Keep practicing this set",
  fresh: "Build a fresh set",
  chapter: "Chapter Test",
  predicted: "Important Questions",
  study: "Study this chapter",
};
const QP_FLOOR_TAGS: Record<MenuId, string> = {
  keep: "Back",
  fresh: "New",
  chapter: "Test",
  predicted: "Important Qs",
  study: "Hub",
};

/** The floor order (Keep only when there is a partial set to return to — matches the
 *  shipped menu, which omits it on the allDone auto-offer). The overlay (tutor panel) omits
 *  the app-navigation items — they would leave the tutor thread. */
function quickPracticeFloorIds(h: QuickPracticeMenuHandlers): MenuId[] {
  return [
    ...(!h.allDone && h.onKeepPracticing ? (["keep"] as MenuId[]) : []),
    "fresh",
    ...(h.overlayMode ? [] : (["chapter", "predicted", "study"] as MenuId[])),
  ];
}

function quickPracticeFloorAction(id: MenuId, tone: ScorecardAction["tone"], h: QuickPracticeMenuHandlers): ScorecardAction {
  const handlers: Record<MenuId, (() => void) | undefined> = {
    keep: h.onKeepPracticing,
    fresh: h.onFreshSet,
    chapter: h.onChapterTest,
    predicted: h.onPredicted,
    study: h.onStudy,
  };
  return {
    label: QP_FLOOR_LABELS[id],
    tag: QP_FLOOR_TAGS[id],
    tone,
    onClick: handlers[id] ?? (() => {}),
    disabled: !handlers[id],
  };
}

/** PRACTICE-HONESTY-1 — the owner's label for the review action, shared by both Quick
 *  Practice variants so the two cannot drift. */
export const QUICK_PRACTICE_REVIEW_LABEL = "Back to this set (see the steps)";

/** QP-GRADED-SHEET-1 — the graded-sheet download on a Quick Practice scorecard: the SAME label,
 *  tag, tone and busy state the Chapter Test / Full Mock what-next row uses
 *  ("Download graded answer sheet (PDF)", tag "Graded"). The host supplies the handler ONLY when
 *  the set has at least one graded question; absent ⇒ no row, the menu is byte-identical. */
export const QUICK_PRACTICE_DOWNLOAD_GRADED_LABEL = "Download graded answer sheet (PDF)";

/** Place the download right after the scorecard's primary (first) action. No handler ⇒ the SAME
 *  array, untouched. Display only. */
function withQuickPracticeDownload(
  actions: ScorecardAction[],
  onDownloadGraded: (() => void) | undefined,
  downloading: boolean | undefined,
): ScorecardAction[] {
  if (!onDownloadGraded) return actions;
  const busy = downloading === true;
  const row: ScorecardAction = {
    label: QUICK_PRACTICE_DOWNLOAD_GRADED_LABEL,
    detail: true,
    tag: "Graded",
    tone: "secondary",
    onClick: onDownloadGraded,
    disabled: busy,
    busy,
    busyLabel: "Preparing PDF…",
  };
  return [...actions.slice(0, 1), row, ...actions.slice(1)];
}

/**
 * Build the quick-practice variant: "X of N attempted" (never marks/total), an honest
 * MCQ-accuracy line, a 0-attempted empty state, a graded-sheet download ONLY when the host
 * supplies one for an attempted set (QP-GRADED-SHEET-1), and a what-next
 * menu. The menu is the FLOOR (Keep practicing / Fresh set / Chapter Test / Predicted /
 * Study); ONE item is elevated to the personalized primary, derived from the REAL session
 * signal (MCQ accuracy + attempted), never a generic upsell. No-signal (0 attempted) →
 * the fixed fallback menu with the floor default primary.
 */
export function quickPracticeScorecardVariant(input: QuickPracticeVariantInput): ScorecardVariant {
  const {
    attempted,
    totalInSet,
    mcqAnswered,
    mcqCorrect,
    allDone,
    fourType,
    mcqMarksAwarded,
    mcqMarksTotal,
    onReviewSet,
    onKeepPracticing,
    onFreshSet,
    onChapterTest,
    onPredicted,
    onStudy,
    overlayMode = false,
    returnTicket,
    wrongAnswers,
    extraActions,
  } = input;

  // The fixed floor menu (Keep / Fresh set / Chapter Test / Important Qs / Study) — the ONE
  // builder both the empty state below and the graded scorecard here use (no second copy).
  const menu: QuickPracticeMenuHandlers = { allDone, onKeepPracticing, onFreshSet, onChapterTest, onPredicted, onStudy, overlayMode };
  // (Kept literal here — the overlay acceptance guard pins this shape; `quickPracticeFloorIds`
  // is the same rule for the stored reopen.)
  const floor: MenuId[] = [
    ...(!allDone && onKeepPracticing ? (["keep"] as MenuId[]) : []),
    "fresh",
    // Overlay (tutor panel) omits the app-navigation items — they would leave the tutor thread.
    ...(overlayMode ? [] : (["chapter", "predicted", "study"] as MenuId[])),
  ];

  // ── PRACTICE-HONESTY-1 · an ATTEMPTED session reaching this variant is MCQ-only (any
  // saved written answer routes the host to the confirm card instead). On the Chapter Test /
  // Full Mock model it shows JUST the MCQ marks scored, with "Back to this set (see the
  // steps)" FIRST and primary — ALWAYS offered, even when every question was attempted.
  // QP-SCORECARD-2 A (owner ruling Oct 2026 05:00) reverses the "ONE action" part: the full
  // what-next menu follows it (the SAME floor the empty state uses, every item secondary so
  // the review keeps the primary slot), then the Start-here extras, then the return ticket.
  // The overlay rule is the empty state's own: inside the tutor panel the app-navigation
  // items are omitted (`quickPracticeFloorIds`). The empty state (0 attempted) falls through
  // to the shipped menu, unchanged.
  if (attempted > 0) {
    const review = onReviewSet ?? onKeepPracticing;
    const typedFourType =
      fourType && (fourType.conceptual || fourType.calculation || fourType.silly || fourType.presentation) ? fourType : null;
    const marksAwarded = mcqMarksAwarded ?? mcqCorrect;
    const marksTotal = mcqMarksTotal ?? mcqAnswered;
    return {
      surface: "quick-practice",
      title: "Session scorecard",
      subtitle: "Quick practice",
      score: {
        kind: "marks",
        awarded: marksAwarded,
        total: marksTotal,
        gradedCount: mcqAnswered,
        totalQuestions: totalInSet,
      },
      message: null,
      // SCORECARD-HONEST-1 R1 - a FINAL set: the questions left unanswered are named ("Not attempted: Q2, Q5 (3 marks)"), and their
      // marks are in the total above, so the hero says "Of the N marks you attempted" (lib/scorePercent). Absent otherwise.
      ...(input.response && qpNotAttemptedLine(input.response.results)
        ? { notAttemptedNote: qpNotAttemptedLine(input.response.results), marksLost: aggregateMarksLost(input.response) }
        : {}),
      // MI-COPY (owner ask, 16 Oct 2026) — ONE note per scorecard (never per row) when MCQ marks
      // were lost and no typed mistake is shown: why there is no mistake type, in the shared
      // sentence (lib/mistakeDisplay). Display only; the score and recording are unchanged.
      note: marksTotal - marksAwarded > 0 && !typedFourType ? UNTYPED_MARKS_NOTE : null,
      // The MI block stays honest-or-silent exactly as before: shown only when typed
      // mistakes are supplied (none are today), never invented.
      fourType: typedFourType,
      ...(input.response ? sectionTypeLensFields(input.response) : {}),
      pending: null,
      allPending: null,
      wrongAnswers: wrongAnswers && wrongAnswers.length > 0 ? wrongAnswers : null,
      actionsHeading: "What next?",
      stackActions: true,
      footnote:
        "MCQ results and answers you check are saved to your progress. Self-marked notes stay in this session.",
      // QP-GRADED-SHEET-1 — the graded-sheet download, second (after the review row), when given.
      actions: withQuickPracticeDownload([
        {
          label: QUICK_PRACTICE_REVIEW_LABEL,
          tag: "Set",
          tone: "primary",
          onClick: review ?? (() => {}),
          disabled: !review,
        },
        // "Keep practicing this set" is offered on a partial set ONLY when it is a different
        // action from the review row above (an older caller that passes no `onReviewSet`
        // gets the review row wired to `onKeepPracticing` — never the same action twice).
        ...floor
          .filter((id) => !(id === "keep" && !onReviewSet))
          .map((id) => quickPracticeFloorAction(id, "secondary", menu)),
        ...(extraActions ?? []),
        ...(returnTicket ? [returnTicketAction(returnTicket)] : []),
      ], input.onDownloadGraded, input.downloading),
    };
  }

  const mcqMissed = Math.max(0, mcqAnswered - mcqCorrect);
  const accuracy = mcqAnswered > 0 ? mcqCorrect / mcqAnswered : null;

  // ── flex-point 2: the honest framing / empty line ──
  const message =
    attempted === 0
      ? "You finished without attempting any questions yet — nothing is counted against you. Jump back in whenever you're ready."
      : !allDone
        ? `Here's how those ${attempted} went. The ${totalInSet - attempted} you didn't reach aren't counted — finish whenever you like.`
        : null;

  // One honest, locally-derived MI nudge — no fabricated insight.
  const note =
    mcqMissed > 0
      ? `You missed ${mcqMissed} MCQ${mcqMissed === 1 ? "" : "s"} — open "Check my answer" on those to log your working.`
      : mcqAnswered > 0
        ? `All ${mcqAnswered} MCQ${mcqAnswered === 1 ? "" : "s"} correct this session.`
        : null;

  // ── flex-point 3: the fixed floor menu (`floor`, above), with ONE item elevated to primary ──
  // Personalized primary, from the REAL signal only:
  //   strong (≥3 MCQs, ≥80%)  → elevate the Chapter Test (ready to be tested)
  //   dipping (≥3 MCQs, <50%) → elevate Study this chapter (revise first)
  //   otherwise / no-signal   → the floor default (keep practicing, else fresh set)
  const floorDefault: MenuId = floor.includes("keep") ? "keep" : "fresh";
  let primaryId: MenuId = floorDefault;
  if (!overlayMode && accuracy !== null && mcqAnswered >= 3) {
    if (accuracy >= 0.8) primaryId = "chapter";
    else if (accuracy < 0.5) primaryId = "study";
  }

  const toAction = (id: MenuId, tone: ScorecardAction["tone"]): ScorecardAction =>
    quickPracticeFloorAction(id, tone, menu);

  const actions: ScorecardAction[] = [
    toAction(primaryId, "primary"),
    ...floor.filter((id) => id !== primaryId).map((id) => toAction(id, "secondary")),
    // The way home last, as the "Back"-tagged secondary row — same placement and tone the C&I
    // variant uses, so the session's own next step keeps the primary slot. Overlay-only.
    ...(returnTicket ? [returnTicketAction(returnTicket)] : []),
  ];

  return {
    surface: "quick-practice",
    title: "Session scorecard",
    subtitle: "Quick practice",
    score: { kind: "attempts", attempted, ofN: totalInSet, mcqAnswered, mcqCorrect },
    message,
    note,
    // MI block only when checked-answers produced typed mistakes (else honest silence).
    fourType: fourType && (fourType.conceptual || fourType.calculation || fourType.silly || fourType.presentation) ? fourType : null,
    pending: null,
    allPending: null,
    actionsHeading: "What next?",
    stackActions: true,
    footnote:
      "MCQ results and answers you check are saved to your progress. Self-marked notes stay in this session.",
    actions,
  };
}

// ── BATCH-2 · the Quick Practice GRADED variant (the batch-grading results surface) ──

export interface QuickPracticeGradedVariantInput {
  /** The durable session subtitle the host formats (e.g. "Quick practice · just now"). */
  subtitle?: string;
  /** Marks earned, and marks available across the questions ACTUALLY graded. Both come
   *  straight from the grade response; neither is derived or defaulted here. */
  marksAwarded: number;
  marksTotal: number;
  /** How many of the set's questions came back graded, and how many there were. */
  gradedCount: number;
  totalQuestions: number;
  /** The CBSE section breakdown — the SAME row shape the chapter-test lens uses, so the
   *  shell's existing "By section" block renders it with no new markup. */
  sectionLens?: ScorecardSectionLensRow[] | null;
  /** The MCQ/written split rows. */
  markedNow?: ScorecardSplitRow[];
  readyToGrade?: ScorecardSplitRow[];
  /** Question labels with nothing saved (e.g. ["Q4", "Q9"]). Empty ⇒ no note at all. */
  nothingSaved?: string[];
  /** The graded answer sheet. */
  answers?: ScorecardGradedAnswer[];
  /** Four-type, ONLY when the batch produced typed mistakes — else honest silence. */
  fourType?: ScorecardFourType | null;
  /** SCORECARD-MI-1 PR-2 (B7) — the paper's marks lost per bucket (`aggregateMarksLost`); when
   *  present the shell shows "Where your marks went" in marks instead of the counts. */
  marksLost?: PaperMarksLost | null;
  onKeepPracticing?: () => void;
  onFreshSet?: () => void;
  /** The way home from the tutor overlay — the SAME `returnTicketAction` machinery C&I
   *  and the existing Quick Practice variant use. Omitted on a direct visit. */
  returnTicket?: { label: string; onReturn: () => void };
  /** QP-SCORECARD-2 A (owner ruling Oct 2026 05:00) — the rest of the what-next floor (Chapter
   *  Test / Important Questions / Study this chapter), after "Build a fresh set". Omitted, or
   *  `overlayMode` (inside the tutor panel these would leave the thread) ⇒ the menu is
   *  byte-identical to before. */
  appNav?: { onChapterTest: () => void; onPredicted: () => void; onStudy: () => void; overlayMode?: boolean };
  /** QP-GRADED-SHEET-1 — "Download graded answer sheet (PDF)", second in the menu. Omitted ⇒ the
   *  menu is byte-identical to before. */
  onDownloadGraded?: () => void;
  downloading?: boolean;
  /** SCORECARD-SECTION-TYPE-1 - the batch grade response (stamped with each question's bank section and
   *  format). When given, the section + type lenses come from it, replacing `sectionLens` below. */
  response?: WorksheetGradeResponse | null;
}

/** Thrown when an OBJECTIVE answer carries a mark that a 1-marker cannot have.
 *  ★ This is deliberately loud rather than silently clamped: a fractional mark on an
 *  MCQ means the caller mapped a step-marked response onto an objective question, and
 *  quietly rounding it would ship exactly the partial credit CBSE does not award. */
export class ObjectiveMarkNotBinaryError extends Error {}

/**
 * Build the Quick Practice GRADED variant — the batch-grading results surface: a marks
 * hero across the whole set, the section breakdown, the MCQ/written split, and the
 * per-answer graded sheet.
 *
 * ★★ THE MCQ RULE IS ENFORCED HERE, NOT HOPED FOR. An answer marked `objective` must
 * score 0 or its full available mark — CBSE never step-marks a 1-marker, and any working
 * the student uploaded for one is read ONLY to classify the mistake type. So an objective
 * answer keeps its mistake type AND its binary mark at the same time; that pairing is the
 * whole point, and a fractional objective mark throws rather than renders.
 *
 * ★ Everything else is honest-or-silent: no section lens ⇒ no "By section" heading, no
 * split rows ⇒ no split, no answers ⇒ no sheet, nothing unanswered ⇒ no note.
 */
export function quickPracticeGradedScorecardVariant(
  input: QuickPracticeGradedVariantInput,
): ScorecardVariant {
  const {
    subtitle = "Quick practice",
    marksAwarded,
    marksTotal,
    gradedCount,
    totalQuestions,
    sectionLens,
    markedNow = [],
    readyToGrade = [],
    nothingSaved = [],
    answers = [],
    fourType,
    onKeepPracticing,
    onFreshSet,
    returnTicket,
    appNav,
  } = input;

  for (const a of answers) {
    if (!a.objective) continue;
    if (typeof a.awarded !== "number" || typeof a.available !== "number") continue;
    if (a.awarded !== 0 && a.awarded !== a.available) {
      throw new ObjectiveMarkNotBinaryError(
        `${a.label}: an objective question scored ${a.awarded}/${a.available} — MCQs are whole mark or nothing.`,
      );
    }
  }

  const actions: ScorecardAction[] = [
    // ★ TAG "Set", NOT "Back". A 390px screenshot showed this row and the return ticket
    // BOTH tagged "Back" — two different destinations under one word, at the exact moment
    // a student in the tutor overlay is looking for the way out. `returnTicketAction`
    // owns "Back" (and #614's contract pins that it renders), so this row moves.
    // ⚠ The SAME collision exists today in `quickPracticeScorecardVariant`'s overlay menu
    // (`floorTags.keep === "Back"` plus the appended ticket). Deliberately NOT fixed here:
    // that variant is live and its menu is guaranteed byte-identical for existing callers.
    // [FU-QP-DOUBLE-BACK-TAG]
    ...(onKeepPracticing
      ? [{ label: QUICK_PRACTICE_REVIEW_LABEL, tag: "Set", tone: "primary", onClick: onKeepPracticing } as ScorecardAction]
      : []),
    ...(onFreshSet
      ? [
          {
            label: "Build a fresh set",
            tag: "New",
            tone: onKeepPracticing ? "secondary" : "primary",
            onClick: onFreshSet,
          } as ScorecardAction,
        ]
      : []),
    // QP-SCORECARD-2 A — the floor's app-navigation items, the SAME rows (labels, tags) the
    // MCQ-only scorecard and the empty state use; never inside the tutor overlay.
    ...(appNav && !appNav.overlayMode
      ? (["chapter", "predicted", "study"] as MenuId[]).map((id) =>
          quickPracticeFloorAction(id, "secondary", { allDone: true, onFreshSet: () => {}, ...appNav }),
        )
      : []),
    // The way home LAST, as the "Back"-tagged secondary row — the same placement and tone
    // C&I and the existing Quick Practice menu use, so the session's own next step keeps
    // the primary slot. Overlay-only; absent on a direct visit.
    ...(returnTicket ? [returnTicketAction(returnTicket)] : []),
  ];

  const hasSplit = markedNow.length > 0 || readyToGrade.length > 0;
  // QP-GRADED-SHEET-1 — the graded-sheet download, second (after the primary row), when given.
  const menuActions = withQuickPracticeDownload(actions, input.onDownloadGraded, input.downloading);

  return {
    surface: "quick-practice",
    title: "Session scorecard",
    subtitle,
    score: {
      kind: "marks",
      awarded: marksAwarded,
      total: marksTotal,
      gradedCount,
      totalQuestions,
    },
    // Honest-or-silent throughout: an absent input renders NOTHING, never a placeholder.
    sectionLens: sectionLens && sectionLens.length > 0 ? sectionLens : null,
    ...(input.response ? sectionTypeLensFields(input.response) : {}),
    split: hasSplit
      ? {
          markedNow,
          readyToGrade,
          nothingSavedNote:
            nothingSaved.length > 0
              ? `${nothingSaved.join(" and ")} ${nothingSaved.length === 1 ? "has" : "have"} nothing saved — ${nothingSaved.length === 1 ? "it counts" : "they count"} as Not attempted · 0 (never a mistake).`
              : null,
        }
      : null,
    gradedAnswers: answers.length > 0 ? answers : null,
    fourType:
      fourType && (fourType.conceptual || fourType.calculation || fourType.silly || fourType.presentation)
        ? fourType
        : null,
    marksLost: input.marksLost ?? null,
    // SCORECARD-HONEST-1 R1 - the questions left unanswered at Finish, named (their marks are in the total).
    ...(input.response && qpNotAttemptedLine(input.response.results) ? { notAttemptedNote: qpNotAttemptedLine(input.response.results) } : {}),
    pending: null,
    allPending: null,
    actionsHeading: "What next?",
    stackActions: true,
    actions: menuActions,
  };
}

// ── STORED re-open variant: a read-only worksheet scorecard from a SessionRecord (PR-3) ──

export interface StoredWorksheetVariantInput {
  /** A pre-formatted date label (the host formats `gradedAt`; keeps this builder pure). */
  gradedDateLabel: string;
  /** Close the read-only re-open. */
  onDone: () => void;
  /** Download the graded-sheet PDF. Present ONLY when the graded sheet is locally
   *  resolvable (the original worksheet + its grade response are still cached) — absent
   *  otherwise, so the affordance never promises a sheet it can't produce (honest, §3a). */
  onDownload?: () => void;
  downloading?: boolean;
  /** PENDING-UPLOAD-1: a pending record offers "Upload answer sheet" when the host can open it. */
  onUploadSheet?: () => void;
  /** SCORECARD-SECTION-TYPE-1 - the record's stored per-question grade (and, when the host has the
   *  worksheet, its questions), so a re-opened card shows the SAME section and type lenses the live
   *  card showed. Absent -> no lens (honest), exactly as before. */
  response?: WorksheetGradeResponse | null;
  questions?: PaperLensQuestion[];
}

/**
 * Rebuild a STORED `SessionRecord` into a READ-ONLY worksheet scorecard (PR-3 · §3a) —
 * score + four-type + code, ALL from the stored record (invent nothing). It does NOT
 * reconstruct per-question working (that heavier read-back is out of scope); the only
 * graded-sheet access is the optional download, wired by the host when the local caches
 * resolve. A `pending-upload` record (nothing graded yet) shows an honest "awaiting your
 * answer sheet" state, never a fabricated 0. A `partial` record shows its real graded
 * portion WITHOUT a fabricated graded-count.
 */
export function storedWorksheetScorecardVariant(
  storedRecord: SessionRecord,
  storedInput: StoredWorksheetVariantInput,
): ScorecardVariant {
  // STORED-NOT-FOUND-1: a paper saved before the not-found ruling shows today's "Not attempted · 0" (display only).
  const input: StoredWorksheetVariantInput = { ...storedInput, response: storedResponseForDisplay(storedInput.response) };
  const record = storedRecordForDisplay(storedRecord, storedInput.response);
  const { gradedDateLabel, onDone, onDownload, onUploadSheet, downloading = false } = input;
  const totalQuestions = record.questionIds?.length ?? 0;
  const pendingUpload = record.status === "pending-upload";
  const partial = record.status === "partial";

  const doneAction: ScorecardAction = { label: "Done", tone: "ghost", onClick: onDone };

  if (pendingUpload) {
    // Nothing was readable → there is NO graded sheet: honest "couldn't read" copy
    // (mirrors the LIVE all-pending state) and NO download action, only Done. A
    // pending-upload record exists only AFTER a scan that graded zero questions.
    return {
      surface: "worksheet",
      title: record.title,
      subtitle: `${record.id} · ${gradedDateLabel}`,
      score: { kind: "marks", awarded: 0, total: 0 }, // not rendered — allPending below
      fourType: null,
      pending: null,
      allPending: onUploadSheet
        ? {
            title: "Waiting for your answer sheet",
            detail:
              "Upload photos or a PDF of your written work and we’ll grade it. Nothing has been scored 0.",
          }
        : {
            title: "We couldn’t read any answers",
            detail:
              "None of the pages could be read clearly — re-upload clearer photos and we’ll grade them. Nothing has been scored 0.",
          },
      actions: onUploadSheet
        ? [{ label: "Upload answer sheet", tone: "primary", onClick: onUploadSheet }, doneAction]
        : [doneAction],
    };
  }

  // Graded / partial: a real graded sheet may exist → offer Download when the host
  // resolves one (onDownload present), always with Done.
  const actions: ScorecardAction[] = [];
  if (onDownload) {
    actions.push({
      label: "Download graded sheet",
      detail: true,
      tone: "primary",
      onClick: onDownload,
      disabled: downloading,
      busy: downloading,
      busyLabel: "Preparing PDF…",
    });
  }
  actions.push(doneAction);

  return {
    surface: "worksheet",
    title: record.title,
    subtitle: `${record.id} · graded ${gradedDateLabel}`,
    score: {
      kind: "marks",
      awarded: record.marksAwarded,
      total: record.marksTotal,
      // Claim a graded-count ONLY when the whole session was read (a full "graded" record) —
      // a partial/older record omits it rather than fabricate one.
      ...(!partial && totalQuestions > 0
        ? { gradedCount: totalQuestions, totalQuestions }
        : {}),
    },
    message: partial ? "Graded portion shown — some pages were pending on this session." : null,
    fourType: record.fourType,
    ...(input.response && input.response.ok
      ? sectionTypeLensFields(stampFromPaper(input.response, input.questions, { blueprintFallback: true }), paperSubjectOf(input.questions) ?? record.subject)
      : {}),
    pending: null,
    allPending: null,
    actions,
  };
}

// ── LEGACY deferred stubs: CHAPTER TEST + FULL MOCK (kept, still never rendered) ────
//
// HISTORICAL (PR-2): these stubs predate the rebuilt surfaces. Both are LIVE now —
// chapter test (#374/#380) and full mock (#387) build real variants via the §5
// builders below — so the stubs' remaining jobs are (a) the render-guard's test
// fixtures and (b) covering the defined-but-unrenderable state in the type. A
// deferred variant must never be handed to a live host; <ResultsScorecard>
// treats a rendered deferred variant as a no-op (returns null) as a guard.

export interface DeferredVariantInput {
  title: string;
  subtitle?: string;
}

/** LEGACY deferred stub — the LIVE chapter-test variant is built below (§5). Do not render. */
export function chapterTestScorecardVariantStub(input: DeferredVariantInput): ScorecardVariant {
  return {
    surface: "chapter-test",
    deferred: true,
    title: input.title,
    subtitle: input.subtitle ?? "Chapter test",
    score: { kind: "marks", awarded: 0, total: 0, gradedCount: 0, totalQuestions: 0 },
    fourType: null,
    pending: null,
    allPending: null,
    actions: [],
  };
}

/** LEGACY deferred stub — the LIVE full-mock variant is built below (§5). Do not render. */
export function fullMockScorecardVariantStub(input: DeferredVariantInput): ScorecardVariant {
  return {
    surface: "full-mock",
    deferred: true,
    title: input.title,
    subtitle: input.subtitle ?? "Full mock",
    score: { kind: "marks", awarded: 0, total: 0, gradedCount: 0, totalQuestions: 0 },
    fourType: null,
    pending: null,
    allPending: null,
    actions: [],
  };
}

// ── LIVE variant: CHAPTER TEST (fills PR-2's deferred seam — spec §5) ──────────────
//
// Two-phase on the SAME Universal shell: PARTIAL (objective only, NO four-type / MI —
// an MCQ is right/wrong, not a WHY) → FULL (total + BY-SECTION A–D lens + four-type
// from the written work) after the answer sheet is uploaded. It is CONFIG on the
// existing shell, not a re-architecture: the only new shell capability is the
// `sectionLens` block.

// SCORECARD-SECTION-TYPE-1 — the chapter test's by-section lens is now `sectionTypeLensFields`
// (sectionTypeLens.ts): the bank row's REAL section, A-E, with E no longer folded into D. The old
// marks-band proxy that lived here is gone.

// ── BY-CONCEPT lens ([FU-CT-CONCEPT-LENS]) ─────────────────────────────────────
//
// The single-chapter analog of Full Mock's chapter lens: "which concept WITHIN this
// chapter cost you marks." The grade response is keyed by qNumber and carries no
// subtopic, so we recover the concept by joining each graded question's canonical
// `id` (carried on the drawn paper question) → the canonical bank's `subtopic`
// (CanonicalQuestion carries it; subtopic IS the concept level). DERIVED at render —
// nothing persisted, `sectionBreakdown` stays null.

/** A graded question's identity for the concept join: its qNumber (to match a grade
 *  result) + its canonical questionId (to look up the subtopic). Satisfied structurally
 *  by a PersistedWorksheetQuestion (paper.questions) or a `{qNumber, id}` from a stored
 *  record's qNumber-ordered questionIds. */
export interface ConceptLensQuestion {
  qNumber: number;
  id: string;
  /** SCORECARD-SECTION-TYPE-1 - the bank row's own section and format when the paper carries them. */
  bankSection?: string;
  format?: string;
  /** CHEM-SECTION-LABELS-1 - the paper's subject, when the paper carries it (names Chemistry's D / E). */
  subject?: string;
}

// BANK-LEAN-1 (C3): the bank-backed concept join — `subtopicForQuestionId`,
// `deriveChapterTestConceptLens`, `chapterTestScorecardVariant` and
// `storedChapterTestScorecardVariant` — lives in ./scorecardBankLenses. Do not re-export
// it from here: this module is imported by Check & Improve, worksheet and quick-practice
// pages, and a re-export would put the question bank back in their static graph.

export interface ChapterTestVariantInput {
  /** The CT name — `{Topic} · Test #N`. */
  name: string;
  /** The durable `CT-{S}-{TOPIC}-{NN}` code. */
  code: string;
  /** The UNIFIED response (objective + subjective). In "partial" the subjective rows
   *  are pending; in "full" they carry grades. */
  response: WorksheetGradeResponse;
  phase: "partial" | "full";
  /** The test's questions (qNumber + canonical id) for the FULL-phase by-concept
   *  lens join. Omit in partial (objective-only — no concept lens). */
  questions?: ConceptLensQuestion[];
  downloading?: boolean;
  // Partial-phase handlers:
  onUpload?: () => void;
  onUploadLater?: () => void;
  /** TS-UX-SCORE-1 - partial phase: this account may not upload written answers; the scorecard offers the Test Series / Board Pass instead. */
  uploadNotAllowed?: boolean;
  // Full-phase handlers:
  onReadSheet?: () => void;
  onPractise?: () => void;
  onDownloadGraded?: () => void;
  onDownloadSolution?: () => void;
  onRevisit?: () => void;
  /** LIVE-FIX-1 #5 - FULL phase: the existing re-upload step, offered beside "If you answered these, upload all your pages again, including the missing one". */
  onAddPage?: () => void;
  /** GUIDE-SCORE-1 — FULL phase only: the honest change since the last graded test of the SAME
   *  chapter with the SAME paper total (`chapterTestDeltaLine`), shown under the hero. */
  deltaLine?: string | null;
}

/**
 * GUIDE-SCORE-1 — "▲ 4 marks since your last Light test": the change against the most recent
 * OTHER graded test of this chapter whose paper total equals this one (else null — a different
 * total is a different paper, never compared). `previous` is the host's already-loaded
 * chapter history, newest first (ChapterTestPage `topicRecords`); nothing is fetched.
 */
export function chapterTestDeltaLine(
  current: {
    code: string;
    awarded: number;
    total: number;
    /** SCORECARD-HONEST-1 R4 - this paper's Not-attempted marks (0 = none; absent / null = unknown). With any, a ▼ line carries the "N marks not attempted" note (R4b). */
    notAttemptedMarks?: number | null;
  },
  previous: ReadonlyArray<{
    id: string;
    status: string;
    marksAwarded: number;
    marksTotal: number;
    marksLostByType?: Partial<Record<string, number>> | null;
    marksLostByTypeVersion?: unknown;
  }>,
  chapter: string,
): string | null {
  if (!(current.total > 0)) return null;
  const prev = previous.find(
    (r) => r.status === "graded" && r.id !== current.code && r.marksTotal === current.total && r.marksTotal > 0,
  );
  if (!prev) return null;
  const d = Math.round((current.awarded - prev.marksAwarded) * 100) / 100;
  const arrow = deltaArrow(d);
  if (!arrow) return null;
  const n = Math.abs(d);
  return `${arrow} ${formatScoreNumber(n)} mark${n === 1 ? "" : "s"} since your last ${chapter} test${notAttemptedDeltaNote(arrow, current.notAttemptedMarks ?? null)}`;
}

// ── STORED re-open variant: read-only chapter-test scorecard from a SessionRecord ──

export interface StoredChapterTestVariantInput {
  gradedDateLabel: string;
  /** The resolved per-question payload response (objective + subjective), if the host
   *  could load it — enables the A–D lens + graded-sheet download. Absent → a lighter
   *  re-open (score + four-type from the stored record only). */
  response?: WorksheetGradeResponse | null;
  onDone: () => void;
  onDownloadGraded?: () => void;
  onDownloadSolution?: () => void;
  downloading?: boolean;
  /** LIVE-FIX-1 #5 - the existing re-upload step for a record with questions counted "Not attempted · 0" (not found on the pages). */
  onAddPage?: () => void;
}

// ── LIVE variant: FULL MOCK (fills PR-2's deferred seam — Full Mock spec §5) ───────
//
// Two-phase on the SAME Universal shell, the CT pattern extended by the lens that
// is the POINT of a mock: PARTIAL (objective only — NO four-type, an MCQ is
// right/wrong, not a WHY) → FULL (total + honest mock-to-mock delta + BY-SECTION
// A–E + BY-CHAPTER marks-lost bars + four-type from written answers). All lenses
// are DERIVED at render (sectionBreakdown stays null — owner decision 2026-07-12).
// TS-BOARDSCORE-1 — OWNER RULING (23 Nov 2026, 19:04 IST) supersedes the old "NO
// board-readiness projection, ever" line ([FU-BOARD-READINESS-MODEL]): build (a) the
// honest full-paper score line, (b) a trend across the student's full tests, and (c) a
// board-readiness ESTIMATE. The original harm (a fabricated "68/80" to a student who
// scores 52) stays ruled out by HOW it is built: only fully graded 80-mark papers of the
// same subject, only the student's own scores, never a partial paper extrapolated, a
// RANGE labelled "an estimate, not a promise", and only with >= 2 such papers (`boardScore`,
// lib/fullmock/boardEstimate.ts). Kill switch: VITE_BOARD_ESTIMATE_DISABLED.

/** A full-mock question's identity for the render-time lens joins: qNumber (to
 *  match a grade row) + the paper's REAL section + canonical chapter. Satisfied
 *  structurally by the drawn paper's PersistedWorksheetQuestion. */
export interface FullMockLensQuestion {
  qNumber: number;
  section?: string;
  /** SCORECARD-SECTION-TYPE-1 — the bank row's own section and format (display only). */
  bankSection?: string;
  format?: string;
  /** CHEM-SECTION-LABELS-1 - the paper's subject, when the paper carries it (names Chemistry's D / E). */
  subject?: string;
  topicKey?: string;
  topicLabel?: string;
}

/**
 * Derive the BY-CHAPTER lens from a full-mock response + the paper's questions —
 * the topic-level rollup a mock exists to show ("Trigonometry cost you 9 marks").
 * The drawn paper carries each question's canonical `topicKey` (BOTH sources —
 * predicted questions resolve too), so the live join is exact, no band proxy.
 * Only graded questions contribute; a question with no chapter is an honest
 * unknown (hero total only). Sorted by marks LOST, worst first.
 */
export function deriveFullMockChapterLens(
  response: WorksheetGradeResponse,
  questions: FullMockLensQuestion[],
): ScorecardConceptLensRow[] | null {
  const byQNumber = new Map<number, FullMockLensQuestion>();
  for (const q of questions) byQNumber.set(q.qNumber, q);

  const buckets = new Map<string, { label: string; awarded: number; total: number; mistakeLost: number; notAttemptedLost: number }>();
  for (const r of response.results) {
    if (!isGradedQuestion(r)) continue; // PR-2: not graded (unreadable / mismatch) is never a 0
    const q = byQNumber.get(r.qNumber);
    const slug = q?.topicKey ? resolveCanonicalSlug(q.topicKey) : "";
    if (!slug) continue; // honest unknown — never a fabricated chapter
    const b = buckets.get(slug) ?? {
      label: q?.topicLabel || resolveTopicDisplayName("", slug),
      awarded: 0,
      total: 0,
      mistakeLost: 0,
      notAttemptedLost: 0,
    };
    b.awarded += Number(r.marksAwarded) || 0;
    b.total += Number(r.totalMarks) || 0;
    b.mistakeLost = round2m(b.mistakeLost + mistakeLossOf(r));
    b.notAttemptedLost = round2m(b.notAttemptedLost + notAttemptedMarksOf(r));
    buckets.set(slug, b);
  }
  if (buckets.size === 0) return null;

  const rows: ScorecardConceptLensRow[] = [...buckets.entries()].map(([slug, b]) => ({
    key: slug,
    label: b.label,
    awarded: b.awarded,
    total: b.total,
    lost: Math.max(0, b.total - b.awarded),
    mistakeLost: b.mistakeLost,
    notAttemptedLost: b.notAttemptedLost,
  }));
  rows.sort((a, b) => b.lost - a.lost || b.total - a.total || a.key.localeCompare(b.key));
  return rows;
}

// BANK-LEAN-1 (C3): `topicKeyForQuestionId` + `deriveStoredFullMockChapterLens` (the
// stored re-open chapter join over the canonical bank) live in ./scorecardBankLenses.

/**
 * LIVE-FIX-1 (live run 23 Nov 2026: "Triangles cost you 3 marks" on a paper with NO mistakes - the 3 marks were questions left
 * unattempted) - the row whose marks lost to MISTAKES (`mistakeLost`) are the most, or null when no row lost a mark to a mistake.
 * Not-attempted marks and not-marked questions never make a chapter "the biggest loss". Ties keep the rows' own order.
 */
export function biggestMistakeLossRow(rows: ScorecardConceptLensRow[] | null | undefined): ScorecardConceptLensRow | null {
  let best: ScorecardConceptLensRow | null = null;
  for (const r of rows ?? []) {
    const m = Number(r.mistakeLost) || 0;
    if (m > 0 && (!best || m > (Number(best.mistakeLost) || 0))) best = r;
  }
  return best;
}

/** The one honest sentence under the chapter bars — the chapter with the most marks lost to MISTAKES (LIVE-FIX-1), only when a
 *  mark was lost to one (silent on a clean paper or one whose only losses were not attempted / not marked; never invented). */
export function fullMockChapterLensNote(rows: ScorecardConceptLensRow[] | null): string | null {
  const worst = biggestMistakeLossRow(rows);
  if (!worst) return null;
  const n = Number(worst.mistakeLost) || 0;
  return `${worst.label} cost you ${formatScoreNumber(n)} mark${n === 1 ? "" : "s"} — the single biggest loss on this paper.`;
}

/** Format the §8b focus aggregates into the neutral scorecard line —
 *  "Focus time (on-screen) · 2h 41m of 3h 0m · away 19m across 4 breaks".
 *  Measurement, not judgement; null when nothing was measured. */
export function fullMockFocusLine(focus: {
  activeMs: number;
  awayMs: number;
  awayEventCount: number;
}): string | null {
  const total = (Number(focus.activeMs) || 0) + (Number(focus.awayMs) || 0);
  if (total <= 0) return null;
  const fmt = (ms: number): string => {
    const mins = Math.round(ms / 60000);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };
  if ((Number(focus.awayMs) || 0) <= 0) {
    return `Focus time (on-screen) · ${fmt(focus.activeMs)} — you never left the exam screen.`;
  }
  const breaks = Number(focus.awayEventCount) || 0;
  return `Focus time (on-screen) · ${fmt(focus.activeMs)} of ${fmt(total)} · away ${fmt(focus.awayMs)} across ${breaks} break${breaks === 1 ? "" : "s"}.`;
}

export interface FullMockVariantInput {
  /** The FM name — `{Subject} · Mock #N`. */
  name: string;
  /** The durable `FM-{M|S}-{NN}` code. */
  code: string;
  /** The UNIFIED response (objective + subjective). */
  response: WorksheetGradeResponse;
  phase: "partial" | "full";
  /** The paper's questions (qNumber + section + topicKey) for the FULL-phase
   *  section + chapter joins. Omit in partial. */
  questions?: FullMockLensQuestion[];
  /** Honest-or-silent mock-to-mock delta line, computed by the host from the
   *  previous COMPLETED mock of the same subject (e.g. "▲ 9 marks vs Mock #3").
   *  null/omitted when there is no fair comparison — the shell then shows nothing. */
  deltaLine?: string | null;
  /** §8b focus line — measured aggregates only, neutral framing; null when
   *  unmeasured (see fullMockFocusLine). */
  focusLine?: string | null;
  /** TS-BOARDSCORE-1 - FULL phase only: the board view the host built (lib/fullmock/boardEstimate). null/omitted -> nothing. */
  boardScore?: BoardScoreView | null;
  downloading?: boolean;
  // Partial-phase handlers:
  onUpload?: () => void;
  onUploadLater?: () => void;
  /** TS-UX-SCORE-1 - partial phase: this account may not upload written answers; the scorecard offers the Test Series / Board Pass instead. */
  uploadNotAllowed?: boolean;
  // Full-phase handlers:
  onReadSheet?: () => void;
  /** Opens the worksheet builder targeted at the biggest-loss chapter. */
  onPractiseChapter?: () => void;
  onDownloadGraded?: () => void;
  onDownloadSolution?: () => void;
  /** LIVE-FIX-1 #5 - FULL phase: the existing re-upload step, offered beside "If you answered these, upload all your pages again, including the missing one". */
  onAddPage?: () => void;
}


/** MARK-ON-PHOTO-2 - the scorecard's "Mark it on your photo" row: one button per markable question. */
export interface ScorecardMarkOnPhoto {
  /** One per markable row: its index in the response's results and its label ("Q7"). */
  items: Array<{ index: number; label: string }>;
  onMark: (index: number) => void;
  /** A mark is in flight: the buttons wait. */
  busy?: boolean;
}

/** MARK-ON-PHOTO-2 - the variant with its "Mark it on your photo" row for `response`'s markable rows (bankMarkableRows), or the
 *  variant unchanged when there is none or no handler. PURE. */
export function withMarkOnPhoto<V extends ScorecardVariant>(
  variant: V,
  response: WorksheetGradeResponse | null | undefined,
  onMark: ((index: number) => void) | null | undefined,
  busy = false,
): V {
  if (!onMark) return variant;
  const items = bankMarkableRows(response).map((r) => ({ index: r.index, label: `Q${r.qNumber}` }));
  return items.length > 0 ? { ...variant, markOnPhoto: { items, onMark, ...(busy ? { busy } : {}) } } : variant;
}

/** REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) - the scorecard's "I didn't answer this — show the answer" block. */
export interface ScorecardRevealAnswer {
  /** One per question the student may give up (lib/revealAnswer.ts isRevealableRow): its index in the results and its label. */
  items: Array<{ index: number; label: string }>;
  /** The questions already given up: "Not attempted · 0 / N" and the answer (null = no answer on record — said honestly). */
  revealed: Array<{ label: string; total: number; model: RevealedModel | null }>;
  /** Called AFTER the student confirmed. The page records it on the server, then changes and saves the row. */
  onReveal?: ((index: number) => void) | null;
  /** Coordinator ruling (10 Dec 2026) - the paper-level "I didn't answer the written part — show all answers", for a paper whose
   *  written answers were never uploaded: every listed question at once (after the same confirm, listing them). */
  onRevealAll?: ((indexes: number[]) => void) | null;
  busy?: boolean;
  error?: string | null;
}

/** REVEAL-ANSWER-1 - the variant with its reveal block for `response` (nothing when there is nothing to offer or show). Buttons
 *  only with a handler (a signed-in student on a paper the page can save) and while the kill switch is off; the revealed
 *  answers are shown whenever there are some. PURE. */
export function withRevealAnswer<V extends ScorecardVariant>(
  variant: V,
  response: WorksheetGradeResponse | null | undefined,
  opts: {
    onReveal?: ((index: number) => void) | null;
    /** The paper-level reveal (a never-uploaded paper): offered when two or more questions are waiting. */
    onRevealAll?: ((indexes: number[]) => void) | null;
    /** The answer shown for a revealed row; default: the one saved with it (lib/revealAnswer.ts revealedModelOf). */
    modelFor?: (row: WorksheetQuestionGrade, index: number) => RevealedModel | null;
    busy?: boolean;
    error?: string | null;
  },
): V {
  if (!response || !Array.isArray(response.results)) return variant;
  const canReveal = !!opts.onReveal && !isRevealAnswerDisabled();
  const items = canReveal ? revealableRows(response).map((r) => ({ index: r.index, label: `Q${r.qNumber}` })) : [];
  const revealed = response.results.flatMap((r, i) =>
    isRevealedRow(r) ? [{ label: `Q${r.qNumber}`, total: Number(r.totalMarks) || 0, model: opts.modelFor ? opts.modelFor(r, i) : revealedModelOf(r) }] : [],
  );
  if (items.length === 0 && revealed.length === 0) return variant;
  return {
    ...variant,
    revealAnswer: {
      items,
      revealed,
      ...(canReveal ? { onReveal: opts.onReveal } : {}),
      ...(canReveal && opts.onRevealAll && items.length >= 2 ? { onRevealAll: opts.onRevealAll } : {}),
      ...(opts.busy ? { busy: true } : {}),
      ...(opts.error ? { error: opts.error } : {}),
    },
  };
}

/** MISSING-PAGE-1 — the box (lib/missingPage.ts). Lines are the box's own words; `onUpload` opens the host's one-page upload. */
export interface ScorecardMissingPage {
  /** "Q14, Q22 · No answer found on your pages" (null when none). */
  notFoundLine: string | null;
  /** "Q31 · Page too blurry to read" (null when none). */
  unreadableLine: string | null;
  /** Every not-found answer is counted "Not attempted · 0": the box says nothing is owed for them (owner UX ruling 10 Dec). */
  notFoundCounted?: boolean;
  /** The single-question surfaces: "We couldn't find / read your answer — upload it again". */
  single?: boolean;
  /** The host's upload of the ONE page; absent -> the box lists, with no button (a paper the page cannot grade again). */
  onUpload?: (() => void) | null;
  busy?: boolean;
  error?: string | null;
}

/** MISSING-PAGE-1 — the variant with its box for `response` (and the old LIVE-FIX-1 #5 block retired), or unchanged when nothing
 *  on the paper is missing or unreadable. PURE. */
export function withMissingPage<V extends ScorecardVariant>(
  variant: V,
  response: WorksheetGradeResponse | null | undefined,
  opts: { onUpload?: (() => void) | null; single?: boolean; busy?: boolean; error?: string | null } = {},
): V {
  const sum = missingPageSummary(response);
  if (!sum) return variant.notFoundNotAttempted ? { ...variant, notFoundNotAttempted: null } : variant;
  return {
    ...variant,
    notFoundNotAttempted: null,
    missingPage: {
      notFoundLine: sum.notFound.length ? notFoundBoxLine(sum.notFound, sum.notFoundCounted) : null,
      ...(sum.notFound.length && sum.notFoundCounted ? { notFoundCounted: true } : {}),
      unreadableLine: sum.unreadable.length ? unreadableBoxLine(sum.unreadable) : null,
      ...(opts.single ? { single: true } : {}),
      ...(opts.onUpload ? { onUpload: opts.onUpload } : {}),
      ...(opts.busy ? { busy: true } : {}),
      ...(opts.error ? { error: opts.error } : {}),
    },
  };
}

/** LIVE-FIX-1 #5 - the scorecard's block for the questions not found on the uploaded pages: "Not attempted · 0" when the check
 *  was counted, else still "not marked yet" (REVIEW S3), with the one helper line and the upload step. */
export interface ScorecardNotFoundNotAttempted {
  mode: "not-attempted" | "not-marked";
  /** "Q12", "Q15" - paper order. */
  questions: string[];
  /** The lead (notFoundLead): "Q12, Q15: Not attempted · 0 — not found on the pages you uploaded." */
  lead: string;
  /** "If you answered these, upload all your pages again, including the missing one" (notFoundAddPageLine). */
  line: string;
  /** The host's upload step; absent -> the line names no button. */
  onAddPage?: () => void;
}

/** LIVE-FIX-1 #5 - the block for a FULL-phase / re-opened Chapter Test or Full Mock response, or null when no question is
 *  missing from the pages. PURE. */
export function notFoundNotAttemptedBlock(
  response: WorksheetGradeResponse | null | undefined,
  onAddPage?: () => void,
): ScorecardNotFoundNotAttempted | null {
  const sum = notFoundSummary(response?.results);
  if (!sum) return null;
  return {
    mode: sum.mode,
    questions: sum.qNumbers.map((n) => `Q${n}`),
    lead: notFoundLead(sum.mode, sum.qNumbers),
    line: notFoundAddPageLine(sum.qNumbers.length),
    ...(onAddPage ? { onAddPage } : {}),
  };
}

/** TS-BOARDSCORE-1 - a paper with anything not marked yet keeps only the board view's score line (the "So far" line). */
export function boardScoreFor(view: BoardScoreView | null, incomplete: boolean): BoardScoreView | null {
  if (!view) return null;
  return incomplete ? { ...view, trend: null, estimate: null, estimateHint: null } : view;
}

/** TS-UX-SCORE-1 - tag a live scorecard with the paper's worksheet id so the upsell line can recognise a Test Series owner on a series paper. */
export function withSeriesWorksheet(variant: ScorecardVariant, worksheetId: string | null | undefined): ScorecardVariant {
  return worksheetId ? { ...variant, seriesWorksheetId: worksheetId } : variant;
}

/**
 * TS-UX-SCORE-1 - the partial scorecard's words and actions for an account that may NOT upload written answers (free / trial without a
 * Test Series or Board Pass). Names Section A's real marks and the paper's real written-section range; no upload buttons (they would
 * lead to the paywall underneath). Pure.
 */
export function noUploadPartial(objectiveMarks: string, sectionsLabel: string): Pick<ScorecardVariant, "message" | "footnote" | "actions" | "writtenCheckOffers"> {
  return {
    message: `Section A marked: ${objectiveMarks}. Your written answers (${sectionsLabel}) are checked with the Test Series or the Board Pass.`,
    footnote: "No mistake breakdown yet \u2014 MCQs only tell us right or wrong, not why. That view appears once your written work is graded.",
    actions: [],
    writtenCheckOffers: true,
  };
}

/**
 * Build the LIVE full-mock variant. PARTIAL: objective marks only, the upload
 * prompt, NO four-type (spec §5). FULL: whole-paper total + honest delta + the
 * three lenses in spec order (section → chapter → four-type "from written
 * answers") + the what-next menu LED by the MI-driven action ("Worksheet on
 * {chapter} — your biggest loss"). Pending pages surface honestly.
 */
export function fullMockScorecardVariant(input: FullMockVariantInput): ScorecardVariant {
  const { name, code, response, phase, downloading = false } = input;

  if (phase === "partial") {
    // REVEAL-ANSWER-1: a written question the student revealed is graded (a final 0) but is not part of the objective section.
    const revealedTotal = response.results.filter((r) => r.revealedAnswer === true).reduce((t, r) => t + (Number(r.totalMarks) || 0), 0);
    const objectiveMarks = `${response.gradedMarksAwarded}/${Math.round(((Number(response.gradedMarksTotal) || 0) - revealedTotal) * 2) / 2}`;
    const notYetGraded = Math.max(
      0,
      (Number(response.worksheetTotalMarks) || 0) - (Number(response.gradedMarksTotal) || 0),
    );
    // TS-THEMES-1: a paper with NO objective section (a Test Series focus set: written questions only) has no "0/0" to report and
    // no MCQs to explain - its awaiting-sheet card names only the written marks it is waiting for.
    const noObjective = (Number(response.gradedMarksTotal) || 0) - revealedTotal === 0 && notYetGraded > 0;
    const noUpload = input.uploadNotAllowed
      ? noObjective
        ? {
            ...noUploadPartial(objectiveMarks, "Sections B–E"),
            message: `Your written answers (${notYetGraded} marks) are checked with the Test Series or the Board Pass.`,
            footnote: "No mistake breakdown yet \u2014 that view appears once your written work is graded.",
          }
        : noUploadPartial(objectiveMarks, "Sections B–E")
      : null;
    // TS-BOARDSCORE-1 - out of the paper's FULL marks; the written sections are named as waiting for the answer sheet.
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
      surface: "full-mock",
      title: name,
      subtitle: `${code} · submitted & scored`,
      score: { kind: "marks", awarded: waiting.awarded, total: waiting.total, ...(waiting.notMarked ? { notMarked: waiting.notMarked } : {}) },
      awaitingSheet: true,
      message: noObjective
        ? `Upload your written answers (${notYetGraded} marks) for your score — with a chapter-wise breakdown and mistake analysis.`
        : `Objective section scored (${objectiveMarks}). Upload your written answers ` +
          `(Sections B–E, ${notYetGraded} marks) to complete your score — with a ` +
          `chapter-wise breakdown and mistake analysis.`,
      note: input.focusLine ?? null,
      fourType: null, // MCQs tell us right/wrong, not why (spec §5)
      sectionLens: null,
      chapterLens: null,
      chapterLensNote: null,
      pending: null,
      allPending: null,
      actionsHeading: "For now",
      stackActions: true,
      footnote: noObjective
        ? "No mistake breakdown yet — that view appears once your written work is graded."
        : "No mistake breakdown yet — MCQs only tell us right or wrong, not why. That view appears once your written work is graded.",
      actions: [
        {
          label: "Upload answer sheet for the full result",
          tag: "Upload",
          tone: "primary",
          onClick: input.onUpload ?? (() => {}),
          disabled: !input.onUpload,
        },
        {
          label: "Upload later — I’ll see “⏳ Awaiting sheet” in my mocks",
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
  const chapterLens = input.questions ? deriveFullMockChapterLens(response, input.questions) : null;
  const chapterLensNote = fullMockChapterLensNote(chapterLens);
  // LIVE-FIX-1 - "your biggest loss" is the same chapter the note names (marks lost to mistakes), never not-attempted marks.
  const worstChapter = biggestMistakeLossRow(chapterLens);
  const practiseLabel =
    worstChapter
      ? `Worksheet on ${worstChapter.label} — your biggest loss`
      : "Build a worksheet on this subject";

  const menu: ScorecardAction[] = [
    {
      label: "Read my graded answer sheet",
      detail: true,
      tag: "Sheet",
      tone: "primary",
      onClick: input.onReadSheet ?? (() => {}),
      disabled: !input.onReadSheet,
    },
    {
      label: practiseLabel,
      tag: "Practise",
      tone: "secondary",
      onClick: input.onPractiseChapter ?? (() => {}),
      disabled: !input.onPractiseChapter,
    },
    {
      label: "Download graded answer sheet (PDF)",
      detail: true,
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
  ];

  const fmGradedAnswers = buildGradedAnswersFromWorksheetResponse(response, input.questions);
  // TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, 19:59 IST) - out of the paper's FULL marks; unmarked questions listed apart.
  const paperScore = paperMarksScore(response);

  return {
    surface: "full-mock",
    title: name,
    // LIVE-FIX-1 - "fully graded" only when every mark was marked (paperGradeStatus, the result card's own word).
    subtitle: `${code} · ${paperGradeStatus(response)} · saved to your progress`,
    score: {
      kind: "marks",
      awarded: paperScore.awarded,
      total: paperScore.total,
      gradedCount: response.gradedCount,
      totalQuestions: response.totalQuestions,
      ...(paperScore.notMarked ? { notMarked: paperScore.notMarked } : {}),
    },
    message: input.deltaLine ?? null,
    note: input.focusLine ?? null,
    // TS-BOARDSCORE-1 - the host's board view. With anything not marked yet only the "So far" line may show: the trend and the
    // estimate use fully marked papers only (re-checked here, whatever the host passed).
    boardScore: boardScoreFor(input.boardScore ?? null, paperScore.notMarked != null || response.pendingCount > 0),
    fourType: aggregateFourType(response),
    marksLost: aggregateMarksLost(response),
    // SCORECARD-SECTION-TYPE-1 - the bank row's real A-E section and the question type, from the paper's
    // questions (a response stamped at grading time keeps its own). Same lens as every other surface.
    ...sectionTypeLensFields(stampFromPaper(response, input.questions, { blueprintFallback: true }), paperSubjectOf(input.questions)),
    // GRADED-STEP-BLOCK - see the chapter-test twin above. Full Mock shipped the SAME
    // defect and ships the SAME fix in the same lane: fixing one and not the other would
    // have been the seventh one-path-fixed-one-not in this arc.
    gradedAnswers: fmGradedAnswers.length > 0 ? fmGradedAnswers : null,
    chapterLens,
    chapterLensNote,
    notAttemptedNote: notAttemptedNoteFor(chapterLens, response),
    pending: pendingStrip(response),
    notFoundNotAttempted: notFoundNotAttemptedBlock(response, input.onAddPage),
    allPending: null,
    actionsHeading: "What next?",
    stackActions: true,
    actions: menu,
  };
}

// ── STORED re-open variant: read-only full-mock scorecard from a SessionRecord ──

export interface StoredFullMockVariantInput {
  gradedDateLabel: string;
  /** The resolved per-question payload, if the host could load it — enables the
   *  section + chapter lenses and the graded-sheet download. Absent → a lighter
   *  re-open (stored score + four-type only; honest, never guessed). */
  response?: WorksheetGradeResponse | null;
  onDone: () => void;
  onDownloadGraded?: () => void;
  /** C12-STORED-SHEET-1 - the reopened result's answer key ("Download worked solutions (PDF)"), wired as on the live card. */
  onDownloadSolution?: () => void;
  downloading?: boolean;
  /** Override for the awaiting-sheet detail — the host sets the honest
   *  cross-device line when this device has no cached paper to grade against. */
  awaitingDetail?: string;
  /** PAPER-REBUILD-1 (D103d): the no-paper state's "Start a new test". */
  onStartNew?: () => void;
  /** TS-BOARDSCORE-1 - the board view AS OF this record (only papers graded at or before it), so a re-opened card reads as the
   *  live one did. Rendered only on a fully graded record; null/omitted -> nothing. */
  boardScore?: BoardScoreView | null;
  /** LIVE-FIX-1 #5 - the existing re-upload step for a record with questions counted "Not attempted · 0" (not found on the pages). */
  onAddPage?: () => void;
}

// BANK-LEAN-1 (C3): `storedFullMockScorecardVariant` (it needs the bank-backed chapter
// join above) lives in ./scorecardBankLenses.

// ── LIVE variant: CHECK & IMPROVE (the 5th surface — C&I PR-1, locked spec §5) ──
//
// CONFIG on the existing shell — zero shell changes: title/subtitle/score/message/
// note/fourType/pending/allPending/actions all pre-exist. Lenses: FOUR-TYPE ONLY in
// PR-1 — the spec's by-topic lens is Step-2-gated (per-question topic doesn't exist
// yet: omitted entirely for single-topic papers, unknowable for MIX until PR-3).
// NO board-readiness projection (spec §5). TS-BOARDSCORE-1's owner ruling (23 Nov 2026) lifts
// that only for FULL-LENGTH 80-mark papers (Full Mock / Test Series full-length); a student's own
// questions here are not a CBSE-pattern paper, so this surface keeps none.
// The quiet provenance line is DISPLAY-ONLY in PR-1 (a post-grade "Change"
// affordance is PR-2's confirm-step scope). The page's bespoke graded views stay
// byte-intact underneath as "the graded sheet" behind the primary action.

/** The quiet provenance line (spec §5) — one provenance language across the
 *  surface, mirroring how marks show stated/inferred. `mixed` returns null: its
 *  honesty statement rides the message line instead. */
export function ciProvenanceLine(topicSource: SessionTopicSource | undefined): string | null {
  switch (topicSource) {
    case "confirmed":
      return "Topic confirmed by you";
    case "inferred":
      return "Topic detected automatically";
    case "bank-matched":
      return "Topic matched from the question bank";
    default:
      // mixed — or a record written before provenance existed (absent ≠ inferred,
      // spec §4.3: never backfilled into a claim).
      return null;
  }
}

/** The MIX honesty statement (spec §4.1) — a mixed paper contributes marks +
 *  mistake types and SAYS so; it never feeds a single topic's progress by guess. */
const CI_MIXED_MESSAGE =
  "This paper spans more than one topic — your marks and mistake types are saved, " +
  "but no single topic's progress is guessed from it.";

/**
 * Derive the Check & Improve BY-TOPIC lens (spec §5, lens 1) from a grade response
 * whose per-question results carry the PR-2 per-question topic (item A, client-resolved
 * via /detect-question). Exactly the Full-Mock chapter-lens shape — per-topic
 * awarded/total bars, sorted by marks lost — but the topic rides on each result, so no
 * external questions array is needed. Only GRADED questions with a RESOLVED topic
 * contribute; an unresolved question stays in the hero total (honest unknown, never a
 * fabricated topic). Returns null for a single-topic (or no-resolved-topic) paper —
 * the spec omits the lens entirely there ("Omit entirely for single-topic papers").
 */
export function deriveCheckImproveTopicLens(
  response: WorksheetGradeResponse,
): ScorecardConceptLensRow[] | null {
  const buckets = new Map<string, { label: string; awarded: number; total: number; mistakeLost: number; notAttemptedLost: number }>();
  for (const r of response.results) {
    if (!isGradedQuestion(r)) continue; // PR-2: not graded (unreadable / mismatch) is never a 0
    const raw = String(r.topicSlug || "").trim();
    if (!raw) continue; // honest unknown — never a fabricated topic
    const key = resolveCanonicalSlug(raw) || raw;
    const b = buckets.get(key) ?? {
      label: r.topicLabel || resolveTopicDisplayName("", key),
      awarded: 0,
      total: 0,
      mistakeLost: 0,
      notAttemptedLost: 0,
    };
    b.awarded += Number(r.marksAwarded) || 0;
    b.total += Number(r.totalMarks) || 0;
    b.mistakeLost = round2m(b.mistakeLost + mistakeLossOf(r)); // LIVE-FIX-1 - the shared note names mistake losses only
    b.notAttemptedLost = round2m(b.notAttemptedLost + notAttemptedMarksOf(r));
    buckets.set(key, b);
  }
  if (buckets.size < 2) return null; // single-topic (or none) → omit the lens (spec §5)

  const rows: ScorecardConceptLensRow[] = [...buckets.entries()].map(([key, b]) => ({
    key,
    label: b.label,
    awarded: b.awarded,
    total: b.total,
    lost: Math.max(0, b.total - b.awarded),
    mistakeLost: b.mistakeLost,
    notAttemptedLost: b.notAttemptedLost,
  }));
  rows.sort((a, b) => b.lost - a.lost || b.total - a.total || a.key.localeCompare(b.key));
  return rows;
}

// DURABLE-CI-1: `countResolvedTopics` and `ciPaperMixLabel` moved byte-for-byte to services/ciRecordBuilders.ts (pure — the grading
// server titles a mixed paper with them too); re-exported here, so no caller changes.
export { ciPaperMixLabel, countResolvedTopics } from "../../services/ciRecordBuilders";
import { ciPaperMixLabel, countResolvedTopics } from "../../services/ciRecordBuilders";

export interface CheckImproveVariantInput {
  /** The confirmed topic display name; "" when no single topic resolved (MIX). */
  topicName: string;
  /** The durable CI-{S}-{TOK}-{NN} code. */
  code: string;
  topicSource: SessionTopicSource;
  /** The unified response — the multi path's grade, or the single path adapted via
   *  singleCheckToWorksheetResponse. */
  response: WorksheetGradeResponse;
  /** True when the session record was persisted (signed-in, non-local) — drives the
   *  honest "saved to your progress" subtitle; never claimed otherwise. */
  saved: boolean;
  downloading?: boolean;
  /** Reveal the bespoke graded views underneath (closes the scorecard). */
  onReadSheet: () => void;
  onDownloadGraded?: () => void;
  /** Deep-link the worksheet builder to the confirmed topic. Omitted for MIX —
   *  there is no honest single-topic target to practise. */
  onPractiseTopic?: () => void;
  /** The RETURN TICKET (optional, additive). When the student was sent here from
   *  another surface, a row is PREPENDED to the what-next menu so they don't have to
   *  scroll up hunting for the way home at the exact moment they want to leave.
   *  Omitted (a direct visit) → the menu is byte-identical to before. */
  returnTicket?: { label: string; onReturn: () => void };
  /** FREE-CHECK-1b (optional, additive): a SIGNED-OUT visitor's free check. Adds the
   *  sign-in row to the what-next menu and replaces the "Not saved" footnote with the
   *  free-check save line. Omitted — every signed-in grade — the variant is
   *  byte-identical to before. */
  signUpToSave?: { label: string; footnote: string; onSignUp: () => void };
  /** TRIAL-PAPER-1 (optional, additive): a trial paper graded only up to today's checks.
   *  `total` is the paper's own question count (the head then reads "5 of 38 graded"),
   *  `line` the honest free-plan sentence shown as the scorecard's message. Omitted —
   *  every whole-paper grade — the variant is byte-identical to before. */
  trialPaper?: { total: number; line: string };
  /** START-HERE-1 (optional, additive): the tutor hop for a question that lost marks. Given a
   *  question's number it returns the button's handler, or null when that question has no honest
   *  hop (no single topic, or the paper was not saved). Omitted — a direct / overlay / signed-out
   *  grade — the variant is byte-identical to before. */
  tutorAskFor?: (qNumber: number) => ScorecardTutorAsk | null;
}

/** TUTOR-MI-FIX-1 A2 - the Answer Checker's one-question tutor hop label. */
export const TUTOR_ABOUT_THIS_LABEL = "Ask the tutor about this";

/** START-HERE-1 · one "Where marks slipped" row per GRADED question that lost marks and has a
 *  hop. A Check & Improve paper has no bank identity, so the row is the question number and the
 *  button only: nothing about the answer is invented. Empty → null (the shell omits the block). */
function ciTutorRows(
  response: WorksheetGradeResponse,
  tutorAskFor: ((qNumber: number) => ScorecardTutorAsk | null) | undefined,
): ScorecardWrongAnswer[] | null {
  if (!tutorAskFor) return null;
  const rows: ScorecardWrongAnswer[] = [];
  for (const r of [...response.results].sort((a, b) => a.qNumber - b.qNumber)) {
    if (!isGradedQuestion(r) || (Number(r.totalMarks) || 0) <= (Number(r.marksAwarded) || 0)) continue;
    if (isQuestionNotAttempted(r)) continue; // RESULT-LIST-HONEST-1: left blank is "not a mistake", never "slipped" (no data imports: keeps bankIdIndex out of this chunk)
    const ask = tutorAskFor(r.qNumber);
    if (ask) rows.push({ label: `Question ${r.qNumber}`, yourAnswer: null, correctAnswer: null, steps: [], tutorAsk: ask });
  }
  return rows.length > 0 ? rows : null;
}

/**
 * FOLLOWUPS-1 B · "Ask the tutor why I lost this mark" on a Chapter Test / Full Mock scorecard
 * (live or reopened from the saved record). Decorates an already-built CT/FM variant; it never
 * changes a mark, a lens, a row or an action. A variant with the graded answer sheet gets the
 * button on each sheet answer that lost marks (the shell draws it only when awarded < available);
 * a reopened variant with no sheet gets the C&I-style "Where marks slipped" rows (question number
 * + button only). No `tutorAskFor` / no response, or no question with a hop -> the SAME variant.
 */
export function withPaperTutorAsks(
  variant: ScorecardVariant,
  response: WorksheetGradeResponse | null | undefined,
  tutorAskFor: ((qNumber: number) => ScorecardTutorAsk | null) | undefined,
): ScorecardVariant {
  if (!tutorAskFor || !response || !Array.isArray(response.results)) return variant;
  if (variant.gradedAnswers && variant.gradedAnswers.length > 0) {
    const asks = new Map<string, ScorecardTutorAsk>();
    for (const r of response.results) {
      if (!isGradedQuestion(r) || (Number(r.totalMarks) || 0) <= (Number(r.marksAwarded) || 0)) continue;
      if (isQuestionNotAttempted(r)) continue; // RESULT-LIST-HONEST-1
      const ask = tutorAskFor(r.qNumber);
      // `Question N` is the sheet row's stable key (buildGradedAnswersFromWorksheetResponse).
      if (ask) asks.set(`Question ${r.qNumber}`, ask);
    }
    if (asks.size === 0) return variant;
    return {
      ...variant,
      gradedAnswers: variant.gradedAnswers.map((a) => (asks.has(a.label) ? { ...a, tutorAsk: asks.get(a.label)! } : a)),
    };
  }
  if (variant.wrongAnswers && variant.wrongAnswers.length > 0) return variant;
  const rows = ciTutorRows(response, tutorAskFor);
  return rows ? { ...variant, wrongAnswers: rows } : variant;
}

/** The return-ticket row. `tone: "secondary"` deliberately: the what-next menu's
 *  primary slot belongs to the session's own next step, and two primaries would leave
 *  neither reading as the emphasis. `tag` renders as the menu's small leading chip. */
function returnTicketAction(ticket: { label: string; onReturn: () => void }): ScorecardAction {
  return { label: ticket.label, tag: "Back", tone: "secondary", onClick: ticket.onReturn };
}

/**
 * Build the LIVE Check & Improve variant — the FM/CT shape with C&I's content:
 * marks hero over the honest graded subtotal, the pending strip for unreadable
 * pages (never a 0), four-type from written answers only (a bare wrong MCQ carries
 * no mistakeSummary — #348), the quiet provenance line, and a stacked what-next
 * menu with NO solution key (the questions are the student's own, spec §5).
 */
export function checkImproveScorecardVariant(input: CheckImproveVariantInput): ScorecardVariant {
  const { topicName, code, topicSource, response, saved, downloading = false } = input;
  const mixed = topicSource === "mixed";
  const allPending = response.gradedCount === 0;

  // C&I PR-2 (item A/B) — the by-topic lens + counted head, both from the per-question
  // topics the response now carries. Null lens / <2 count → the honest plain "mixed
  // topics" fallback (never a fabricated number). A single-topic paper omits the lens.
  const topicLens = deriveCheckImproveTopicLens(response);
  const topicCount = countResolvedTopics(response);

  const mixLabel = ciPaperMixLabel(response);
  const head = mixed
    ? mixLabel
      ? `${mixLabel} · ${code}`
      : topicCount >= 2
        ? `Uploaded paper · ${code} · ${topicCount} topics`
        : `Uploaded paper · ${code} · mixed topics`
    : `${topicName || "Checked paper"} · ${code}`;
  const subtitle = `${head} · graded just now${saved ? " · saved to your progress" : ""}`;

  if (allPending) {
    // Nothing was readable — an honest empty state, mirroring the worksheet copy.
    // (No session record is written for this state; the scorecard still says why.)
    return {
      surface: "check-improve",
      title: "Answer Checker paper",
      subtitle: `${head} · graded just now`,
      score: { kind: "marks", awarded: 0, total: 0 }, // not rendered — allPending below
      fourType: null,
      pending: null,
      // SCORECARD-MI-1 PR-2 — a single answer that did not match its question says so in the
      // owner's words; an unreadable paper keeps today's copy.
      allPending: allPendingMessage(response),
      // The ticket rides this branch too. It is a SEPARATE action array that doesn't
      // set stackActions (it renders as the 2-up row), so without this line the way
      // home would vanish at exactly the moment grading failed — the moment a stranded
      // student most wants it.
      actions: [
        ...(input.returnTicket ? [returnTicketAction(input.returnTicket)] : []),
        { label: "Back to my paper", tone: "ghost", onClick: input.onReadSheet },
      ],
    };
  }

  const menu: ScorecardAction[] = [
    // PREPENDED so the way home is the FIRST row of the what-next menu — the student
    // shouldn't scroll past everything else to find it at the moment they want to
    // leave. Absent on a direct visit → this menu is byte-identical to before.
    ...(input.returnTicket ? [returnTicketAction(input.returnTicket)] : []),
    ...(input.signUpToSave
      ? [{ label: input.signUpToSave.label, tag: "Save", tone: "secondary" as const, onClick: input.signUpToSave.onSignUp }]
      : []),
    {
      label: "Read my graded answer sheet",
      detail: true,
      tag: "Sheet",
      tone: "primary",
      onClick: input.onReadSheet,
    },
  ];
  // TUTOR-MI-FIX-1 A2 - a ONE-question check: "Ask the tutor about this" in the what-next menu, the same
  // hop as the per-question row (the tutor reads that question's working, step marks and mistake types).
  const singleAsk = input.tutorAskFor && response.results.length === 1 ? input.tutorAskFor(response.results[0].qNumber) : null;
  if (singleAsk) {
    menu.push({ label: TUTOR_ABOUT_THIS_LABEL, tag: "Tutor", tone: "secondary", onClick: singleAsk.onAsk });
  }
  if (!mixed && topicName && input.onPractiseTopic) {
    menu.push({
      label: `Practise ${topicName}`,
      tag: "Practise",
      tone: "secondary",
      onClick: input.onPractiseTopic,
    });
  }
  if (input.onDownloadGraded) {
    menu.push({
      label: "Download graded solution (PDF)",
      detail: true,
      tag: "Graded",
      tone: "secondary",
      onClick: input.onDownloadGraded,
      disabled: downloading,
      busy: downloading,
      busyLabel: "Preparing PDF…",
    });
  }

  return {
    surface: "check-improve",
    title: "Answer Checker paper",
    subtitle,
    score: {
      kind: "marks",
      awarded: response.gradedMarksAwarded,
      total: response.gradedMarksTotal,
      gradedCount: response.gradedCount,
      totalQuestions: input.trialPaper ? input.trialPaper.total : response.totalQuestions,
    },
    message: input.trialPaper
      ? [mixed ? CI_MIXED_MESSAGE : null, input.trialPaper.line].filter(Boolean).join(" ")
      : mixed ? CI_MIXED_MESSAGE : null,
    note: ciProvenanceLine(topicSource),
    // By-topic lens (spec §5 lens 1) — reuses the shell's chapter-lens slot, exactly
    // like Full Mock. Null (single-topic / unresolved) → the shell omits it.
    chapterLens: topicLens,
    chapterLensNote: fullMockChapterLensNote(topicLens),
    notAttemptedNote: notAttemptedNoteFor(topicLens, response),
    fourType: aggregateFourType(response),
    marksLost: aggregateMarksLost(response),
    // SCORECARD-SECTION-TYPE-1 - sections / types AS READ FROM THE PAPER (a single question has none).
    ...sectionTypeLensFields(response),
    pending: pendingStrip(response),
    allPending: null,
    wrongAnswers: ciTutorRows(response, input.tutorAskFor),
    actionsHeading: "What next?",
    stackActions: true,
    ...(input.signUpToSave
      ? { footnote: input.signUpToSave.footnote }
      : saved
        ? {}
        : {
            footnote:
              "Not saved — sign in to keep your checked papers in your history and progress.",
          }),
    actions: menu,
    // PARENT-REPORT-1 — only a SAVED paper has a record the server can read (its id IS the code).
    ...(saved && !input.signUpToSave ? { parentResultRef: code } : {}),
  };
}

// ── STORED re-open variant: read-only Check & Improve scorecard from a record ──

export interface StoredCheckImproveVariantInput {
  gradedDateLabel: string;
  onDone: () => void;
  /** The resolved per-question payload response, when the host loaded it (item A/B) —
   *  enables the by-topic lens on RE-OPEN. Absent → the lens is omitted (honest); the
   *  counted "N topics" head still shows from the record's stored topicCount. */
  response?: WorksheetGradeResponse | null;
  /** TUTOR-RETURN-SHEET-1 - download the graded sheet of the restored card. Present ONLY when the host
   *  can print it (something graded, detail lock open); flagged `detail` so a locked card drops it. */
  onDownloadGraded?: () => void;
  downloading?: boolean;
  /** CI-TUTOR-RETURN-1 - the tutor hop for a question of the restored paper (built by the host from the
   *  SAVED record, as the live card's is). With a resolved `response` it yields the same "Where marks
   *  slipped" rows the live card shows. Omitted -> no rows, byte-identical to before. */
  tutorAskFor?: (qNumber: number) => ScorecardTutorAsk | null;
  /** TUTOR-MI-FIX-1 A3 - open the saved paper's graded answer sheet on screen (a My results row opens
   *  the graded result itself). Present ONLY when the host can build the sheet; `detail` like the PDF. */
  onReadSheet?: () => void;
}

/**
 * Rebuild a STORED check-improve `SessionRecord` into a READ-ONLY scorecard:
 * stored score + four-type + the provenance line (absent provenance stays absent —
 * never backfilled into a claim). No graded-count is claimed: a C&I record's
 * `questionIds` is honestly [] (external uploads have no bank identity), so the
 * shell shows the score without a fabricated count. Read-only: Done only.
 */
export function storedCheckImproveScorecardVariant(
  storedRecord: SessionRecord,
  storedInput: StoredCheckImproveVariantInput,
): ScorecardVariant {
  // STORED-NOT-FOUND-1: a paper saved before the not-found ruling shows today's "Not attempted · 0" (display only).
  const input: StoredCheckImproveVariantInput = { ...storedInput, response: storedResponseForDisplay(storedInput.response) };
  const record = storedRecordForDisplay(storedRecord, storedInput.response);
  const mixed = record.topicSource === "mixed";
  const messages = [
    mixed ? CI_MIXED_MESSAGE : null,
    record.status === "partial"
      ? "Graded portion shown — some pages couldn’t be read on this session."
      : null,
  ].filter(Boolean);

  // C&I PR-2 (item A/B) on RE-OPEN — the counted head from the stored topicCount, and
  // the by-topic lens DERIVED from the resolved payload when the host loaded it (the
  // payload's per-question results carry the stored per-question topics). Absent
  // payload → lens omitted (honest); a pre-PR-2 record with no topicCount → the plain
  // "mixed topics" fallback.
  const topicLens = input.response ? deriveCheckImproveTopicLens(input.response) : null;
  const topicCount = record.topicCount ?? (input.response ? countResolvedTopics(input.response) : 0);
  const mixLabel = mixed ? (topicCount >= 2 ? ` · ${topicCount} topics` : " · mixed topics") : "";

  return {
    surface: "check-improve",
    title: record.title,
    subtitle: `${record.id} · graded ${input.gradedDateLabel}${mixLabel}`,
    score: { kind: "marks", awarded: record.marksAwarded, total: record.marksTotal },
    message: messages.length ? messages.join(" ") : null,
    note: ciProvenanceLine(record.topicSource),
    chapterLens: topicLens,
    chapterLensNote: fullMockChapterLensNote(topicLens),
    notAttemptedNote: input.response ? notAttemptedNoteFor(topicLens, input.response) : null,
    fourType: record.fourType,
    // PR-2 (B7) — marks when the stored payload carries them (a v2 grade); an old count-only
    // record (or no payload) keeps its counts, never converted (G5).
    marksLost: input.response ? aggregateMarksLost(input.response) : null,
    // SCORECARD-SECTION-TYPE-1 - the SAME lens the live card showed, from the stored (stamped) rows.
    ...(input.response ? sectionTypeLensFields(input.response) : {}),
    pending: null,
    allPending: null,
    // CI-TUTOR-RETURN-1 - the live card's per-question tutor rows, rebuilt from the saved record.
    wrongAnswers: input.response ? ciTutorRows(input.response, input.tutorAskFor) : null,
    actions: [
      ...(input.onReadSheet
        ? [{ label: "Read my graded answer sheet", detail: true, tag: "Sheet", tone: "primary" as const, onClick: input.onReadSheet }]
        : []),
      ...(() => {
        // TUTOR-MI-FIX-1 A2 - a ONE-question saved check keeps "Ask the tutor about this" on re-open too.
        const one = input.response && input.response.results.length === 1 && input.tutorAskFor ? input.tutorAskFor(input.response.results[0].qNumber) : null;
        return one ? [{ label: TUTOR_ABOUT_THIS_LABEL, tag: "Tutor", tone: "secondary" as const, onClick: one.onAsk }] : [];
      })(),
      ...(input.onDownloadGraded
        ? [{
            label: "Download graded solution (PDF)",
            detail: true,
            tag: "Graded",
            tone: "secondary" as const,
            onClick: input.onDownloadGraded,
            disabled: Boolean(input.downloading),
            busy: Boolean(input.downloading),
            busyLabel: "Preparing PDF…",
          }]
        : []),
      { label: "Done", tone: "ghost" as const, onClick: input.onDone },
    ],
  };
}

// ── STORED re-open variant: read-only Quick Practice scorecard from a record ──

export interface StoredQuickPracticeVariantInput {
  /** A pre-formatted date label (the host formats `gradedAt`; keeps this builder pure). */
  gradedDateLabel: string;
  /** Close the read-only re-open. */
  onDone: () => void;
  /** Download the graded-sheet PDF. Present ONLY when the host can actually resolve a
   *  sheet for this record — absent otherwise, so the affordance never promises a sheet
   *  it cannot produce. ⚠ A QP record's `worksheetId` is the synthetic `qp:{code}` and
   *  has NO PersistedWorksheet behind it, so the worksheet history's resolver returns
   *  nothing for QP; a QP host must supply its own. */
  onDownload?: () => void;
  downloading?: boolean;
  /** ★★ THE HONEST GRADED COUNT — how many of the record's questions were actually GRADED.
   *
   *  ⚠ SUPPLIED BY THE HOST, NEVER DERIVED HERE. A `SessionRecord` carries no graded count,
   *  so this builder has nothing honest to compute from. The real number lives in the
   *  per-question payload behind `record.perQuestionRef` — `persistQuickPracticeSession`
   *  writes the whole `WorksheetGradeResponse` there, `gradedCount` included — which a host
   *  reaches with `getSessionPerQuestion`, exactly as ChapterTestPage, FullMockPage and the
   *  tutor already do. Passing it IN keeps this builder pure and keeps ONE source of truth.
   *
   *  ★ ABSENT MEANS UNKNOWABLE, NOT ZERO. Omitted ⇒ the scorecard renders the question total
   *  and NO graded count at all. It is NEVER synthesised from the question-id list — doing
   *  that is what claimed unattempted questions as graded work.
   *  [FU-QP-STORED-GRADEDCOUNT-SYNTHESISED] */
  gradedCount?: number;
}

/**
 * Rebuild a STORED Quick Practice `SessionRecord` into a READ-ONLY scorecard — the FIFTH
 * stored variant, following the existing four exactly (score + four-type + code, all from
 * the stored record; invent nothing). Like its siblings it does NOT reconstruct
 * per-question working; the only graded-sheet access is the optional download.
 *
 * ★★ IT CANNOT INHERIT `ObjectiveMarkNotBinaryError`, STRUCTURALLY — and that is the point.
 * `quickPracticeGradedScorecardVariant` throws by looping over `answers[]`; a record-based
 * variant HAS no `answers[]`, so there is no loop to inherit. ⚠ This is STRUCTURALLY
 * SATISFIED, NOT FIXED: the live variant's throw is untouched and still correct there.
 * Do not record this as a fix, or the next lane will re-fix a bug that cannot occur here.
 *
 * ★ FRACTIONAL MARKS PASS THROUGH UNROUNDED. Half-marks are real in CBSE step marking
 * (CLAUDE.md §13), and the whole point of a stored variant is replaying history — so
 * `0.5` is carried to the shell as `0.5`, never rounded and never thrown on.
 *
 * ⚠ A QP record's `status` is ALWAYS "graded" (QP has no upload cycle), so there is no
 * pending-upload branch here. Adding one would render a state that cannot occur.
 */
export function storedQuickPracticeScorecardVariant(
  record: SessionRecord,
  input: StoredQuickPracticeVariantInput,
): ScorecardVariant {
  const { gradedDateLabel, onDone, onDownload, downloading = false, gradedCount } = input;
  const totalQuestions = record.questionIds?.length ?? 0;
  // ★ Only a real, finite number counts as KNOWN. Anything else is treated as ABSENT — and
  //   absent renders no graded count at all, never a synthesised one.
  const hasHonestCount = typeof gradedCount === "number" && Number.isFinite(gradedCount);

  const actions: ScorecardAction[] = [];
  if (onDownload) {
    actions.push({
      label: "Download graded answer sheet (PDF)",
      detail: true,
      tone: "primary",
      onClick: onDownload,
      disabled: downloading,
      busy: downloading,
      busyLabel: "Preparing PDF…",
    });
  }
  actions.push({ label: "Done", tone: "ghost", onClick: onDone });

  return {
    surface: "quick-practice",
    title: record.title,
    subtitle: `${record.id} · graded ${gradedDateLabel}`,
    score: {
      kind: "marks",
      awarded: record.marksAwarded,
      total: record.marksTotal,
      // ★★ THE GRADED COUNT IS SUPPLIED, NEVER SYNTHESISED — [FU-QP-STORED-GRADEDCOUNT-SYNTHESISED].
      //
      // WHAT THIS USED TO DO, AND WHY IT WAS A DOCTRINE VIOLATION RATHER THAN A COSMETIC BUG:
      // `totalQuestions` is the length of the record's stored question-id list — the whole
      // DISPLAYED set — and the same number was handed out as the graded count. So a session
      // where a student answered 6 of 10 rendered as "10 of 10 questions graded". That does not
      // merely score the other four zero; IT CLAIMS THEM AS GRADED WORK THE STUDENT NEVER DID,
      // which is the CLAUDE.md §5 no-fake-data line, not an empty-state question.
      //
      // ★ THE HONEST NUMBER IS NOT LOST — it was only out of reach FROM HERE. The grade response
      // knows both counts and they survive in the per-question payload behind
      // `record.perQuestionRef`. A host that has fetched that payload passes the real number in
      // as `input.gradedCount`; this builder stays pure and derives nothing.
      //
      // ⚠ ABSENT MEANS UNKNOWABLE, NOT ZERO. Older records were written before any host passed
      // the count, so the count will often be missing — and a missing count renders the question
      // TOTAL WITH NO GRADED COUNT AT ALL. The shell already does exactly this: `ResultsScorecard`
      // gates the "across G of T" line on `gradedCount != null && totalQuestions != null`, so
      // omitting the field removes the claim rather than printing a wrong one.
      //
      // ⚠ AND A RECORD WITH NO QUESTION IDS CLAIMS NOTHING — no "0 of 0", not even a total.
      ...(totalQuestions > 0
        ? hasHonestCount
          ? { gradedCount, totalQuestions }
          : { totalQuestions }
        : {}),
    },
    fourType: record.fourType,
    pending: null,
    allPending: null,
    actions,
  };
}

// ── QP-SCORECARD-2 B · a SAVED Quick Practice session, reopened read-only ─────────────

/** FOLLOWUPS-1 C2 — the option the student picked, as STORED on a Quick Practice perQuestion
 *  result (`pickedOption`, written by `persistQuickPracticeSession` from FOLLOWUPS-1 on). Null
 *  when absent (an older record, an unpicked or written-only answer) — never guessed. */
export function storedPickedOption(result: unknown): string | null {
  const raw = result && typeof result === "object" ? (result as { pickedOption?: unknown }).pickedOption : null;
  const text = typeof raw === "string" ? raw.trim() : "";
  return text ? text : null;
}

export interface ReopenedQuickPracticeVariantInput {
  /** A pre-formatted date label (the host formats `gradedAt`; keeps this builder pure). */
  gradedDateLabel: string;
  /** How many of the record's questions were graded — from the stored perQuestion payload's
   *  `gradedCount`. Absent ⇒ no graded count is claimed (see `storedQuickPracticeScorecardVariant`). */
  gradedCount?: number;
  /** "Where marks slipped" — the rows the host rebuilt from the stored results + the bank. */
  wrongAnswers?: ScorecardWrongAnswer[] | null;
  /** The SAME floor menu the live scorecard carries (A). A reopened session has no live set
   *  behind it, so "Keep practicing this set" never appears (`allDone` is forced). */
  menu: Omit<QuickPracticeMenuHandlers, "allDone" | "onKeepPracticing">;
  /** Start-here extras (E4 "Explore LazyTopper", …) — placed after the menu, as on A. */
  extraActions?: ScorecardAction[];
  /** FOLLOWUPS-4 D — marks lost on tap-the-answer questions, read from the stored payload
   *  (`storedTapMarksLost`). Absent ⇒ unknown ⇒ no untyped-marks note (never guessed). */
  tapMarksLost?: number;
  /** QP-GRADED-SHEET-1 — "Download graded answer sheet (PDF)", second in the menu; the host
   *  supplies it only when the stored payload resolves a graded sheet. Omitted ⇒ unchanged. */
  onDownloadGraded?: () => void;
  downloading?: boolean;
  /** SCORECARD-SECTION-TYPE-1 - the stored per-question grade, for the section and type lenses the
   *  live card showed. Absent -> no lens. */
  response?: WorksheetGradeResponse | null;
}

/** FOLLOWUPS-4 D [FU-QP-REOPEN-TAP-NOTE] — PURE. The marks a STORED Quick Practice payload lost
 *  on tap-the-answer questions. `buildQuickPracticeResponse` writes a tapped MCQ's result with NO
 *  `annotatedSteps` and a checked written answer's result WITH them (always an array), so that is
 *  the stored distinction; only graded results count (an unread one is never a loss). Read-only.
 *  No results array ⇒ undefined (unknown, never 0). */
export function storedTapMarksLost(results: unknown): number | undefined {
  if (!Array.isArray(results)) return undefined;
  let lost = 0;
  for (const raw of results) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as WorksheetGradeResponse["results"][number];
    if (!isGradedQuestion(r) || Array.isArray((r as { annotatedSteps?: unknown }).annotatedSteps)) continue;
    lost += Math.max(0, (Number(r.totalMarks) || 0) - (Number(r.marksAwarded) || 0));
  }
  return lost;
}

/**
 * QP-SCORECARD-2 B — reopen a SAVED Quick Practice session read-only, from the stored record
 * and its perQuestion payload: the record's own name + code + date, its stored marks, the
 * four-type, the "Where marks slipped" rows the host rebuilt, and A's what-next menu.
 *
 * ★ "Back to this set (see the steps)" is NOT offered here. It reopens the LIVE set with its
 *   answers in review mode; a saved session has no live set behind it, so the
 *   label would promise something the reopen cannot do. The bank's steps are on the rows.
 * ★ FOLLOWUPS-1 C2 — a row's "Your answer" is the STORED pick (`storedPickedOption`), present only
 *   on records written after the pick was stored; an older record's row simply omits the line.
 * ★ Pure: it records nothing and grades nothing. Every number comes from the stored record.
 */
export function reopenedQuickPracticeScorecardVariant(
  record: SessionRecord,
  input: ReopenedQuickPracticeVariantInput,
): ScorecardVariant {
  const menu: QuickPracticeMenuHandlers = { ...input.menu, allDone: true };
  const floor = quickPracticeFloorIds(menu);
  const totalQuestions = record.questionIds?.length ?? 0;
  const hasHonestCount = typeof input.gradedCount === "number" && Number.isFinite(input.gradedCount);
  const rows = input.wrongAnswers && input.wrongAnswers.length > 0 ? input.wrongAnswers : null;
  const typedFourType =
    record.fourType && (record.fourType.conceptual || record.fourType.calculation || record.fourType.silly || record.fourType.presentation)
      ? record.fourType
      : null;
  return {
    surface: "quick-practice",
    title: record.title,
    subtitle: `${record.id} · ${input.gradedDateLabel}`,
    score: {
      kind: "marks",
      awarded: record.marksAwarded,
      total: record.marksTotal,
      ...(totalQuestions > 0
        ? hasHonestCount
          ? { gradedCount: input.gradedCount, totalQuestions }
          : { totalQuestions }
        : {}),
    },
    message: null,
    // FOLLOWUPS-4 D [FU-QP-REOPEN-TAP-NOTE] — the live MCQ scorecard's ONE note (MI-COPY), under
    // its condition: tap-the-answer marks were lost and no typed mistake shows. Display only.
    note: (input.tapMarksLost ?? 0) > 0 && !typedFourType ? UNTYPED_MARKS_NOTE : null,
    fourType: typedFourType,
    ...(input.response ? sectionTypeLensFields(input.response) : {}),
    // SCORECARD-HONEST-1 R1 - a reopened FINAL set names its unanswered questions, and its hero says "Of the N marks you attempted".
    ...(input.response && qpNotAttemptedLine(input.response.results)
      ? { notAttemptedNote: qpNotAttemptedLine(input.response.results), marksLost: aggregateMarksLost(input.response) }
      : {}),
    pending: null,
    allPending: null,
    wrongAnswers: rows,
    actionsHeading: "What next?",
    stackActions: true,
    // QP-GRADED-SHEET-1 — the graded-sheet download, second (after the primary row), when given.
    actions: withQuickPracticeDownload([
      ...floor.map((id, i) => quickPracticeFloorAction(id, i === 0 ? "primary" : "secondary", menu)),
      ...(input.extraActions ?? []),
    ], input.onDownloadGraded, input.downloading),
  };
}
