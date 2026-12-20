import { stripStepMarks } from "../../lib/marks/objectiveSteps";
import { pdfProgressFraction } from "../worksheet/pdfExportStatus";
import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { attemptedMarksLine, attemptedMarksOf, scorePercentLabel } from "../../lib/scorePercent";
import { createPortal } from "react-dom";
import type { CheckSolutionAnnotatedStep } from "../../ai/aiClient";
import { MathText } from "../question/MathText";
// DEPLOY-MIDTEST-1: a lost lazy chunk renders nothing here instead of reloading the page mid-sitting.
import ChunkQuietBoundary from "../ChunkQuietBoundary";
import {
  ANSWER_MISMATCH_COPY,
  COULD_NOT_READ_COPY,
  UNREAD_OPTION_COPY,
  MARKS_HEADING,
  MISTAKES_BY_KIND_HEADING,
  NOT_ATTEMPTED,
  UNTYPED_MARKS_LABEL,
  OPTION_ONLY_LABEL,
  countWithUnit,
  groupRows,
  marksGroupRows,
  marksWithUnit,
  mistakeGroupOf,
  stepDisplay,
  effectiveStepStatus,
  stepAnnotationText,
  type PaperMarksLost,
} from "../../lib/mistakeDisplay";
import { LEFT_INCOMPLETE_HINT, LEFT_INCOMPLETE_LABEL } from "../../lib/leftIncompleteCopy";
import { MarksLostLines, RubricBlock, WithdrawnWorkBlock } from "./GradeStateParts";
import ShareScoreButton from "./share/ShareScoreButton";
import { canShareScore } from "./share/shareCardModel";
import ShareWithParentsButton, { CHECK_IMPROVE_PARENTS_LABEL } from "../parentReport/ShareWithParentsButton";
import FirstGradedAsk from "../feedback/FirstGradedAsk";
import ScorecardUpgradeLine from "./ScorecardUpgradeLine";
// TS-UX-SCORE-1 - the two offer buttons for a partial paper whose account may not upload; lazy so the shell keeps its light graph.
const WrittenCheckOffers = lazy(() => import("../testSeries/WrittenCheckGate").then((m) => ({ default: m.SeriesOfferButtons })));
import PackPromo from "../packs/PackPromoLazy";
import { ScorecardGuide } from "../guide/lazyGuide";
import { formatScoreNumber } from "./scoreNumber";
import { MARK_ON_PHOTO_ACTION } from "../../services/markOnPhoto";
import RevealAnswerBlock from "./RevealAnswerBlock";
import MissingPageBox from "./MissingPageBox";
import { useDetailLock, type DetailLimitKey } from "./useDetailLock";
import type {
  ScorecardAllPending,
  ScorecardVariant,
  ScorecardScore,
  ScorecardFourType,
  ScorecardGradedAnswer,
  ScorecardMistakeKind,
  ScorecardSplit,
  ScorecardSplitRow,
  ScorecardTutorAsk,
  ScorecardWrongAnswer,
} from "./scorecardVariants";

/**
 * ResultsScorecard — Progress-Journey ARC · PR-2: the ONE Universal <ResultsScorecard>,
 * extracted from the shipped WorksheetScorecard (PR-A). It is the shared SHELL — the
 * navy `#15233a` body + white footer, the responsive centered modal (~540px) on desktop
 * that reflows to a grab-handled bottom sheet on mobile at 1024px, Escape / ✕ / dim /
 * action all close (a summary, not a gate) — and it renders a per-surface VARIANT
 * (scorecardVariants.ts) for the four flex-points: score model, framing line, the MI
 * four-type block, and the actions.
 *
 * It only PRESENTS a variant: no numbers are invented here, pending stays honest (never
 * a deflated 0), the four-type block renders only when typed mistakes exist, and a
 * 0-attempted quick-practice session shows an honest empty state. The durable session
 * record is written UPSTREAM by the grading service (worksheets) — Quick Practice writes
 * none (LOCKED §1a) — so this component performs no writes.
 *
 * All FOUR LIVE variants are wired: Quick Practice, Worksheet, Chapter Test (#374/#380)
 * and Full Mock (#387). The legacy `deferred` stubs remain defined in
 * scorecardVariants.ts; a deferred variant is still treated as a no-op here (the guard).
 */

interface ResultsScorecardProps {
  variant: ScorecardVariant;
  onClose: () => void;
  /** QP-GUEST-SIGNIN-1 — optional content shown right under the score (a guest's sign-in
   *  card). Absent on every other caller, so their scorecards are unchanged. */
  belowScore?: ReactNode;
  /** SHARE-SCORE-1 — a host that knows the viewer is signed out (a preview) hides "Share my
   *  score". Passed by PracticePage's MCQ-only scorecard as `hideShare={isGuest}`; absent on
   *  every other host. The shell's own rule (canShareScore) applies either way. */
  hideShare?: boolean;
  /** FIRST-FEEDBACK-1 — set ONLY by a host's LIVE, just-graded scorecard (never a stored
   *  re-open, never inside the tutor overlay): may ask "Was this useful?" once ever.
   *  Absent on every other caller, so their scorecards are unchanged. */
  askFirstFeedback?: boolean;
  /** MOMENTS-1 M6 — optional host content INSIDE the all-pending block (above its message), given
   *  that message. Check & Improve passes Byte & Ziggy's "couldn't read" moment (guide arm only; it
   *  renders nothing otherwise, or with the mascots hidden). Absent on every other caller, so their
   *  scorecards are unchanged. Display only: no score, mark or action is touched. */
  allPendingSlot?: (allPending: ScorecardAllPending) => ReactNode;
  /** LIMITS-1 PR-2 — identifies this RESULT to the server so a Basic student's answer-by-answer
   *  breakdown (wrong answers + graded sheet) can be locked after the first of each kind. Absent
   *  on every caller that is not a graded result; with the limits flag off it does nothing. */
  limitKey?: DetailLimitKey;
  /** ASK-FIX-1 — set by a history RE-OPEN of a stored result: the upgrade line may still show, but its
   *  "shown" event is not counted (it would inflate the funnel with old results). */
  reopened?: boolean;
  /** PDF-FEEDBACK-1 — while the host is making a graded-sheet PDF: the busy download button reads this
   *  ("Making your PDF… page X of N") instead of its fixed busy label. Absent → unchanged. */
  pdfProgress?: string | null;
  /** PDF-FEEDBACK-1 — the host's honest "couldn't make the PDF" line, shown under the actions (the sheet
   *  covers the page, so a line on the page itself would be hidden). Absent → unchanged. */
  pdfError?: string | null;
}

// The locked card is its own lazy chunk (PERF-3 entry budget); it loads only when a lock shows.
const LockedDetail = lazy(() => import("./LockedDetail"));
// SCORECARD-SECTION-TYPE-1 - the by-section / by-type tables load on demand (entry-chunk budget).
const SectionTypeLens = lazy(() => import("./SectionTypeLens"));
// TS-BOARDSCORE-1 - the full-length board view (score line, trend, board estimate) loads on demand (entry-chunk budget).
const BoardScoreBlock = lazy(() => import("./BoardScoreBlock"));

/** "11 of 20" / "7 of 10" from the card's own numbers, for the locked-detail card. */
function scoreLine(score: ScorecardScore): string {
  return score.kind === "marks"
    ? `${formatScoreNumber(score.awarded)} of ${formatScoreNumber(score.total)}`
    : `${score.mcqCorrect} of ${score.mcqAnswered}`;
}

/** The score hero + descriptor — marks (worksheet/tests) or attempts (quick practice). */
function ScoreHero({ score, marksLost }: { score: ScorecardScore; marksLost?: PaperMarksLost | null }) {
  if (score.kind === "marks") {
    // SCORE-PCT-1 (owner ruling 10 Dec 2026) — the SAME percentage and attempted-marks line as the PDF graded sheet
    // (lib/scorePercent.ts): X / total stays the headline; 1 / 80 reads 1.3%, never a rounded 1%.
    const pct = scorePercentLabel(score.awarded, score.total);
    const attemptedLine = attemptedMarksLine(
      attemptedMarksOf({
        scored: score.awarded,
        markedTotal: score.total - (score.notMarked?.marks ?? 0),
        notAttempted: marksLost?.byType.unattempted ?? null,
        pending: score.notMarked?.marks ?? 0,
        questions: score.totalQuestions ?? null,
        // DURABLE-RESULTS-1 (review nit of #2008): only the awaiting-sheet score says "awaiting your sheet".
        awaitingSheet: score.notMarked?.awaitingSheet === true,
      }),
    );
    const pctLines =
      pct !== null || attemptedLine ? (
        <div className="lt-sc__pctlines">
          {pct !== null && (
            <p className="lt-sc__pct" data-testid="score-pct">
              {pct} of the total
            </p>
          )}
          {attemptedLine && (
            <p className="lt-sc__attempted" data-testid="score-attempted">
              {attemptedLine}
            </p>
          )}
        </div>
      ) : null;
    // The "across G of T graded" descriptor renders only when both counts are present
    // (the LIVE worksheet variant always passes them; a stored re-open may omit them to
    // avoid a fabricated count — honest-or-silent).
    const hasCounts = score.gradedCount != null && score.totalQuestions != null;
    const top = (
      <div className="lt-sc__top">
        <div className="lt-sc__big">
          {/* GUIDE-SCORE-1 — one number format for the hero and the guide's lines (no float noise). */}
          {formatScoreNumber(score.awarded)}
          <small> / {formatScoreNumber(score.total)}</small>
        </div>
        {hasCounts && (
          <div className="lt-sc__desc">
            across {score.gradedCount} of {score.totalQuestions}
            <br />
            question{score.totalQuestions === 1 ? "" : "s"} graded
          </div>
        )}
      </div>
    );
    // TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, 19:59 IST) — Full Mock / Chapter Test: the hero is out of the paper's FULL
    // marks, and the marks that could not be marked are named right under it (never scored 0, never lost).
    if (!score.notMarked)
      return (
        <>
          {top}
          {pctLines}
        </>
      );
    return (
      <>
        {top}
        {pctLines}
        <p className="lt-sc__notmarked" data-testid="score-not-marked">{score.notMarked.line}</p>
      </>
    );
  }
  // attempts — "X of N attempted" (never marks/total, D-PROG-2).
  const accuracy = score.mcqAnswered > 0 ? Math.round((score.mcqCorrect / score.mcqAnswered) * 100) : null;
  return (
    <div className="lt-sc__top">
      <div className="lt-sc__big">
        {score.attempted}
        <small> of {score.ofN}</small>
      </div>
      <div className="lt-sc__desc">
        question{score.ofN === 1 ? "" : "s"}
        <br />
        attempted
        {score.mcqAnswered > 0 && (
          <>
            <br />
            <span className="lt-sc__mcq">
              {score.mcqCorrect}/{score.mcqAnswered} MCQ{score.mcqAnswered === 1 ? "" : "s"} correct
              {accuracy !== null ? ` · ${accuracy}% accuracy` : ""}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

/** One row of a scorecard lens (by-section A–D, or by-concept subtopics). */
interface LensRow {
  id: string;
  label: string;
  awarded: number;
  total: number;
}

/** A scorecard lens block — the shared "label · awarded/total" grid used by BOTH the
 *  chapter-test BY-SECTION lens (spec §5) and the BY-CONCEPT lens ([FU-CT-CONCEPT-LENS]).
 *  Derived at render (D3); presentational only, writes nothing. */
function LensBlock({ heading, rows }: { heading: string; rows: LensRow[] }) {
  return (
    <>
      <div className="lt-sc__mbk">{heading}</div>
      <div className="lt-sc__seclens">
        {rows.map((r) => (
          <div className="lt-sc__seclens-row" key={r.id}>
            <span className="lt-sc__seclens-lbl">{r.label}</span>
            <span className="lt-sc__seclens-mk">
              {r.awarded}/{r.total}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

/** The full-mock BY-CHAPTER lens (spec §5): per-chapter score BARS + the one
 *  honest sentence ("Trigonometry cost you 9 marks — the biggest loss"). Fully
 *  class-driven (§7 — no inline style objects): the fill width is the real
 *  awarded/total ratio quantised to 5% width classes (visually lossless on a
 *  6px bar), the tone by the same ratio. Derived upstream; renders only what it
 *  is given. */
function ChapterLensBlock({
  rows,
  note,
}: {
  rows: Array<{ id: string; label: string; awarded: number; total: number }>;
  note?: string | null;
}) {
  return (
    <>
      <div className="lt-sc__mbk">
        By chapter <span className="lt-sc__mbk-soft">· where the paper hurt</span>
      </div>
      <div className="lt-sc__chlens">
        {rows.map((r) => {
          const ratio = r.total > 0 ? Math.max(0, Math.min(1, r.awarded / r.total)) : 0;
          const tone = ratio < 0.5 ? "low" : ratio < 0.75 ? "mid" : "good";
          const step = Math.round(ratio * 20) * 5; // 0..100 in 5% steps
          return (
            <div className="lt-sc__chb" key={r.id}>
              <div className="lt-sc__chb-hd">
                <span>{r.label}</span>
                <b>
                  {r.awarded}/{r.total}
                </b>
              </div>
              <div className="lt-sc__chtrack">
                <i className={`lt-sc__chfill lt-sc__chfill--${tone} lt-sc__chw-${step}`} />
              </div>
            </div>
          );
        })}
      </div>
      {note && <div className="lt-sc__chnote">{note}</div>}
    </>
  );
}

/**
 * SCORECARD-MI-1 — the careless framing now comes from lib/mistakeDisplay (owner ruling:
 * careless = calculation + silly, "Marks to gain — you already know this"). A careless slip
 * is never a weak topic, so the graded sheet still says so once, in the owner's words.
 */
const CARELESS_NOT_A_WEAKNESS = "Careless slips are not weak topics — you already know this; slow down and check each line.";

/** The colour key behind an answer's chip, from the ONE grouping module. */
const chipColorKey = (kind: ScorecardMistakeKind | null | undefined) => mistakeGroupOf(kind)?.colorKey ?? "gap";
const isCareless = (kind: ScorecardMistakeKind | null | undefined) => mistakeGroupOf(kind)?.key === "careless";

/** One line of the set scorecard's MCQ/written split. */
function SplitRow({ row }: { row: ScorecardSplitRow }) {
  return (
    <div className={`lt-sc__splitrow lt-sc__splitrow--${row.tone}`}>
      <span className="lt-sc__splittag">{row.tag}</span>
      <span className="lt-sc__splitdet">{row.detail}</span>
    </div>
  );
}

/**
 * BATCH-2 · the MCQ/written split. ★ The two headings are the prototype's, verbatim:
 * MCQs are scored locally and cost the student nothing, written working is what the one
 * batch call reads. Each half renders only when it has rows — an empty group is silence,
 * never an empty heading.
 */
function SplitBlock({ split }: { split: ScorecardSplit }) {
  return (
    <>
      {split.markedNow.length > 0 && (
        <>
          <div className="lt-sc__mbk">Marked now · free</div>
          <div className="lt-sc__splitlist">
            {split.markedNow.map((r) => (
              <SplitRow key={`now-${r.tag}`} row={r} />
            ))}
          </div>
        </>
      )}
      {split.readyToGrade.length > 0 && (
        <>
          <div className="lt-sc__mbk">Diagnosed from your working</div>
          <div className="lt-sc__splitlist">
            {split.readyToGrade.map((r) => (
              <SplitRow key={`grade-${r.tag}`} row={r} />
            ))}
          </div>
        </>
      )}
      {split.nothingSavedNote && <p className="lt-sc__splitnote">{split.nothingSavedNote}</p>}
    </>
  );
}

/**
 * BATCH-2 · ONE answer on the graded sheet — the same depth Check & Improve gives today.
 *
 * ★★ THE MARK IS RENDERED ONLY WHEN BOTH FIGURES ARE REAL NUMBERS. There is no
 * placeholder branch, no "—", and no `?? 0`: a question the batch could not grade shows
 * its honest ungraded state and NO mark at all (CLAUDE.md §5 — no fake data).
 *
 * ★ An OBJECTIVE question is whole-mark-or-nothing whatever its working shows — and it
 * still carries a mistake type, because the working is read for DIAGNOSIS. Both facts
 * render together here; the builder is what makes a fraction impossible.
 */
/**
 * GRADED-STEP-BLOCK - the student's own marked working, step by step.
 *
 * SHAPE REUSED, NOT REINVENTED: `CheckSolutionAnnotatedStep` (src/ai/aiClient.ts), the same
 * shape `StepRow` (worksheet) and `AnnotatedStepRow` (C&I) already consume. The status ->
 * tone mapping and the objective mark-chip suppression are deliberately IDENTICAL to
 * `StepRow`'s, so one truth reads the same way wherever a student meets it.
 *
 * ONE DELIBERATE ADDITION over `StepRow`: this renders `studentWork`. The whole point of the
 * block on a Chapter Test / Full Mock scorecard is that the student sees WHAT THEY WROTE
 * beside the mark it earned; the worksheet panel shows it in the page around the steps.
 *
 * ONE DELIBERATE OMISSION: no per-step mistake-type tag. `StepRow` renders one via a label
 * map local to the worksheet panel, and importing that map here would couple the universal
 * shell to a worksheet component for a chip the card already shows at answer level.
 *
 * HALF MARKS ARE REAL and render as halves - CBSE awards 0.5 for a correct formula alone.
 * No rounding, anywhere in this block.
 */
function GradedStepRow({ step, objective }: { step: CheckSolutionAnnotatedStep; objective?: boolean }) {
  // SCORECARD-MI-1 (D3/D4) — the step's state from the ONE module: "missing" reads
  // "Not attempted" with no "−N" against it, and an unknown status never crashes and never
  // reads "Incorrect".
  const display = stepDisplay(effectiveStepStatus(step), step.mistakeType);
  const tone =
    display.kind === "correct"
      ? "ok"
      : display.kind === "lost"
        ? "bad"
        : display.kind === "not-attempted"
          ? "miss"
          : display.kind === "partial"
            ? "part"
            : display.kind === "withdrawn"
              ? "struck"
              : "unk";
  return (
    <li className={`lt-sc__gst lt-sc__gst--${tone}`}>
      <div className="lt-sc__gst-head">
        <span className="lt-sc__gst-n">Step {step.stepNumber}</span>
        <span className="lt-sc__gst-desc"><MathText text={step.description || ""} /></span>
        {(display.kind === "not-attempted" || display.kind === "unknown") && (
          <span className="lt-sc__gst-state">{display.label}</span>
        )}
        {/* Objective question -> per-step marks are zeroed BY DESIGN (the whole mark lives
            at answer level), so the "0" chip would be misleading. Suppress the chip, keep
            every annotation. Same rule as `StepRow`. */}
        {!objective && display.showDeduction && (
          <span className="lt-sc__gst-mk">
            {step.marksAwarded > 0
              ? `+${step.marksAwarded}`
              : step.marksDeducted > 0
                ? `−${step.marksDeducted}`
                : "0"}
          </span>
        )}
      </div>
      {/* GA-40 — maths renders through the shared renderer, never as raw x^2 / a_20. */}
      {step.studentWork && <div className="lt-sc__gst-work"><MathText text={step.studentWork} /></div>}
      {step.teacherAnnotation && <div className="lt-sc__gst-note"><MathText text={stepAnnotationText(step)} /></div>}
      {step.correctedWorking && (
        <div className="lt-sc__gst-fix">Should be: <MathText text={step.correctedWorking} /></div>
      )}
    </li>
  );
}

/** HONEST EMPTY STATE. No steps -> this renders NOTHING AT ALL: no heading, no panel, no
 *  zeros. Absent means unknowable, and a surface that supplies no steps looks exactly as it
 *  did before the field existed. */
function GradedStepBlock({ answer }: { answer: ScorecardGradedAnswer }) {
  if (!Array.isArray(answer.steps) || answer.steps.length === 0) return null;
  return (
    <div className="lt-sc__gsteps">
      <div className="lt-sc__gst-hd">Your working, step by step</div>
      <ol className="lt-sc__gstlist">
        {answer.steps.map((s) => (
          <GradedStepRow key={s.stepNumber} step={s} objective={answer.objective} />
        ))}
      </ol>
    </div>
  );
}

function GradedAnswerCard({ answer }: { answer: ScorecardGradedAnswer }) {
  const hasMark = typeof answer.awarded === "number" && typeof answer.available === "number";
  const tone = !hasMark
    ? "none"
    : answer.awarded === 0
      ? "zero"
      : answer.awarded === answer.available
        ? "full"
        : "part";
  const colorKey = chipColorKey(answer.mistakeKind);
  return (
    <div className="lt-sc__ga">
      <div className="lt-sc__ga-top">
        <span className="lt-sc__ga-n">
          {answer.label}
          {answer.descriptor ? ` · ${answer.descriptor}` : ""}
        </span>
        {hasMark && (
          <span className={`lt-sc__ga-score lt-sc__ga-score--${tone}`}>
            {answer.awarded} / {answer.available}
          </span>
        )}
      </div>
      {answer.verdict && <p className="lt-sc__ga-verdict"><MathText text={answer.verdict} /></p>}
      {answer.ungraded && (
        <div className="lt-sc__ga-ungraded">
          <b>{answer.ungraded.title}</b> {answer.ungraded.detail}
        </div>
      )}
      {answer.lostDetail && (
        // MCQ-TYPE-2 design ruling — on a FULL-mark answer (a kept-mark habit included) the
        // working note is not a loss: calm habit styling, never the red "lost" box.
        <div className={answer.habit || tone === "full" ? "lt-sc__ga-lost lt-sc__ga-lost--kept" : "lt-sc__ga-lost"}>
          {answer.lostLabel && <b>{answer.lostLabel}</b>}
          {answer.lostLabel ? " " : ""}
          <MathText text={answer.lostDetail} />
        </div>
      )}
      <GradedStepBlock answer={answer} />
      {/* SCORECARD-MI-1 PR-2 (B8) — crossed-out work apart and struck; the marking scheme apart
          from the note; this answer's lost marks in marks. Each renders nothing when absent. */}
      <WithdrawnWorkBlock steps={answer.withdrawnSteps} dark />
      <RubricBlock rubric={answer.rubric} dark />
      {answer.marksLost && <MarksLostLines marks={answer.marksLost} incomplete={answer.marksLostIncomplete === true} dark />}
      {answer.mistakeType && (
        <div
          className={answer.habit ? "lt-sc__ga-mtype lt-sc__ga-mtype--habit" : `lt-sc__ga-mtype lt-sc__ga-mtype--${colorKey}`}
          data-mistake-kind={answer.mistakeKind ?? undefined}
          data-habit={answer.habit ? "true" : undefined}
        >
          {answer.mistakeType}
        </div>
      )}
      {/* START-HERE-1 — only on an answer that lost marks. */}
      {answer.tutorAsk && hasMark && (answer.awarded as number) < (answer.available as number) && (
        <TutorAskButton ask={answer.tutorAsk} />
      )}
    </div>
  );
}

/** START-HERE-1 — "Ask the tutor why I lost this mark". The host owns the hop. */
export const TUTOR_ASK_LABEL = "Ask the tutor why I lost this mark";
/** CI-TUTOR-RETURN-1 - a question already asked about: still tappable, label says so. */
export const TUTOR_ASKED_LABEL = "Asked the tutor \u2713 \u00b7 ask again";
function TutorAskButton({ ask }: { ask: ScorecardTutorAsk }) {
  return (
    <button type="button" className="lt-sc__tutorask" data-testid="sc-tutor-ask" onClick={ask.onAsk} data-asked={ask.asked ? "true" : undefined}>
      {ask.asked ? TUTOR_ASKED_LABEL : TUTOR_ASK_LABEL}
    </button>
  );
}

/** START-HERE-1 — the wrong MCQs: what the student picked, the right option, and the bank's
 *  own solution steps. Nothing is generated; an absent option is left out, never guessed. */
function WrongAnswersBlock({ answers }: { answers: ScorecardWrongAnswer[] }) {
  return (
    <>
      <div className="lt-sc__mbk" data-testid="sc-wrong-heading">Where marks slipped</div>
      <div className="lt-sc__galist">
        {answers.map((a) => (
          <div className="lt-sc__ga" key={a.label} data-testid="sc-wrong-answer">
            <div className="lt-sc__ga-top">
              <span className="lt-sc__ga-n">{a.label}</span>
            </div>
            {a.yourAnswer && (
              <div className="lt-sc__ga-lost">
                <b>Your answer:</b> <MathText text={a.yourAnswer} />
              </div>
            )}
            {a.correctAnswer && (
              <div className="lt-sc__wr-right">
                <b>Correct answer:</b> <MathText text={a.correctAnswer} />
              </div>
            )}
            {a.steps.length > 0 && (
              <ol className="lt-sc__wr-steps">
                {a.steps.map((s, i) => (
                  <li key={i}>
                    <MathText text={stripStepMarks(s)} />
                  </li>
                ))}
              </ol>
            )}
            {a.tutorAsk && <TutorAskButton ask={a.tutorAsk} />}
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * The id the "Read my graded answer sheet" action scrolls to.
 *
 * WHY AN ANCHOR AND NOT A STATE FLAG: the sheet is ALREADY rendered inside the scorecard
 * whenever the surface supplies graded answers. The affordance was never asking for the
 * sheet to be BUILT - it was asking to be TAKEN there. Scrolling is therefore the whole
 * job, and it keeps the student inside the panel they were reading.
 */
export const GRADED_SHEET_ANCHOR_ID = "lt-sc-graded-sheet";

/**
 * Take the student to their graded answer sheet inside the open scorecard.
 *
 * ⚠ THIS REPLACES A `setScorecardOpen(false)` CALL ON CHAPTER TEST AND FULL MOCK. That call
 * was never a "dead" handler: on Check & Improve the identical call is CORRECT, because C&I
 * renders a bespoke graded view in the page body underneath and closing the modal is how a
 * student reaches it (see DesktopCheckImprovePage.tsx, "the bespoke graded views below stay
 * byte-intact underneath"). Chapter Test and Full Mock have no such view underneath, so the
 * same call dropped the student onto a summary card whose only primary action reopened the
 * panel they had just left. A WORKING PATTERN WITH NO DESTINATION, not a dead call.
 */
export function revealGradedSheet(): void {
  if (typeof document === "undefined") return;
  const el = document.getElementById(GRADED_SHEET_ANCHOR_ID);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** The graded answer sheet. The careless sentence renders ONCE, under the sheet, and
 *  only when a careless mistake type actually appeared — an honest footnote rather than
 *  a per-card refrain. */
function GradedSheetBlock({ answers }: { answers: ScorecardGradedAnswer[] }) {
  const anyCareless = answers.some((a) => isCareless(a.mistakeKind));
  return (
    <>
      <div id={GRADED_SHEET_ANCHOR_ID} className="lt-sc__mbk lt-sc__mbk--sheet">Your graded answers</div>
      <div className="lt-sc__galist">
        {answers.map((a) => (
          <GradedAnswerCard key={a.label} answer={a} />
        ))}
      </div>
      {anyCareless && <p className="lt-sc__ga-carenote">{CARELESS_NOT_A_WEAKNESS}</p>}
    </>
  );
}

/**
 * The mistakes block — SCORECARD-MI-1 (B3/D2). The owner's three groups, in the owner's
 * words, from lib/mistakeDisplay. Every number is a COUNT of mistakes and says so ("2
 * mistakes"): marks per type arrive with GRADER-CORE-1 (PR-2), so this block may not claim
 * marks yet — hence the heading.
 */
function FourTypeBlock({ ft }: { ft: ScorecardFourType }) {
  const rows = groupRows(ft);
  return (
    <>
      <div className="lt-sc__mbk">{MISTAKES_BY_KIND_HEADING}</div>
      <div className="lt-sc__groups">
        {rows.map(({ group, count, types }) => (
          <div key={group.key} className={`lt-sc__col lt-sc__col--${group.colorKey}`} data-group={group.key}>
            <div className="lt-sc__gh">{group.heading}</div>
            <div className="lt-sc__gsub">
              {group.label} · {countWithUnit(count)}
            </div>
            {types.map((t) => (
              <div key={t.type} className="lt-sc__row">
                <span className={`lt-sc__sw lt-sc__sw--${t.type}`} />
                {t.label}
                <span className="lt-sc__ct">{countWithUnit(t.count)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="lt-sc__care-note">{NOT_ATTEMPTED.note}</div>
    </>
  );
}

/**
 * "Where your marks went" — SCORECARD-MI-1 PR-2 (B7). The owner's three groups in MARKS from the
 * grade's `marksLostByType`, then "Not attempted" (never a mistake) and "Marks lost, reason not
 * recorded" — the parts sum to the marks lost on the graded questions (G3). Rendered INSTEAD of
 * the count block whenever the grade carries marks.
 */
function MarksBlock({ pm }: { pm: PaperMarksLost }) {
  const rows = marksGroupRows(pm.byType);
  return (
    <>
      <div className="lt-sc__mbk" data-testid="sc-marks-heading">{MARKS_HEADING}</div>
      <div className="lt-sc__groups" data-testid="sc-marks-lost" data-lost={pm.lost}>
        {rows.map(({ group, marks, types }) => (
          <div key={group.key} className={`lt-sc__col lt-sc__col--${group.colorKey}`} data-group={group.key} data-marks={marks}>
            <div className="lt-sc__gh">{group.heading}</div>
            <div className="lt-sc__gsub">
              {group.label} · {marksWithUnit(marks)}
            </div>
            {types.map((t) => (
              <div key={t.type} className="lt-sc__row">
                <span className={`lt-sc__sw lt-sc__sw--${t.type}`} />
                {t.label}
                <span className="lt-sc__ct">{marksWithUnit(t.marks)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      {pm.byType.unattempted > 0 && (
        <div className="lt-sc__row lt-sc__row--na" data-group="not-attempted" data-marks={pm.byType.unattempted}>
          {NOT_ATTEMPTED.label} — not counted as a mistake
          <span className="lt-sc__ct">{marksWithUnit(pm.byType.unattempted)}</span>
        </div>
      )}
      {(pm.incomplete ?? 0) > 0 && (
        <>
          <div className="lt-sc__row lt-sc__row--na" data-group="left-incomplete" data-marks={pm.incomplete} data-testid="sc-left-incomplete">
            {LEFT_INCOMPLETE_LABEL}
            <span className="lt-sc__ct">{marksWithUnit(pm.incomplete ?? 0)}</span>
          </div>
          <div className="lt-sc__care-note">{LEFT_INCOMPLETE_HINT}</div>
        </>
      )}
      {(pm.optionOnly ?? 0) > 0 && (
        <div className="lt-sc__row lt-sc__row--na" data-group="option-only" data-marks={pm.optionOnly}>
          {OPTION_ONLY_LABEL}
          <span className="lt-sc__ct">{marksWithUnit(pm.optionOnly ?? 0)}</span>
        </div>
      )}
      {pm.byType.untyped - (pm.optionOnly ?? 0) > 0 && (
        <div className="lt-sc__row lt-sc__row--na" data-group="untyped" data-marks={pm.byType.untyped - (pm.optionOnly ?? 0)}>
          {UNTYPED_MARKS_LABEL}
          <span className="lt-sc__ct">{marksWithUnit(Math.round((pm.byType.untyped - (pm.optionOnly ?? 0)) * 100) / 100)}</span>
        </div>
      )}
    </>
  );
}

/** GRADE-RESULT-COPY-1 — the surface's own noun for "X is worth N marks in total" (never "Worksheet"
 *  on a Chapter Test). A surface with no entry reads "This paper". */
const PAPER_NOUN: Partial<Record<ScorecardVariant["surface"], string>> = {
  worksheet: "worksheet",
  "chapter-test": "test",
  "full-mock": "mock paper",
};

export default function ResultsScorecard({ variant, onClose, belowScore, hideShare, askFirstFeedback, allPendingSlot, limitKey, reopened, pdfProgress, pdfError }: ResultsScorecardProps) {
  // FEEDBACK-2 - the in-flow slot BELOW the buttons where "Was this useful?" sits on a phone, so it can
  // never cover the scorecard's own buttons. Empty (and hidden) unless the card is portaled into it.
  const feedbackSlotRef = useRef<HTMLDivElement | null>(null);
  // LIMITS-1 PR-2 — open / pending / locked, decided by the server. "open" whenever the flag is off.
  const hasAnswerDetail = Boolean(variant.wrongAnswers?.length || variant.gradedAnswers?.length);
  const detailLock = useDetailLock(limitKey, hasAnswerDetail && !variant.deferred);
  const detailLocked = detailLock === "locked";
  // Close on Escape — modal etiquette without a modal library.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Guard: a deferred (chapter-test / full-mock) config seam is never rendered live.
  if (variant.deferred) return null;

  // A locked card also drops the actions that open or print the graded sheet (the same detail).
  const shownActions = detailLocked ? variant.actions.filter((a) => !a.detail) : variant.actions;
  const allPending = variant.allPending;
  const ariaLabel = variant.surface === "worksheet" ? "Worksheet scorecard" : "Session scorecard";

  const sheet = (
    <div
      className="lt-sc__dim"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={onClose}
    >
      <style>{SC_CSS}</style>
      {/* FIRST-FEEDBACK-1 / FEEDBACK-2 — fire-and-forget, after the scorecard is up; renders nothing. It
          sits here, inside the router, so the card's buttons navigate with the router's own navigate. */}
      <FirstGradedAsk
        input={{ ask: askFirstFeedback, deferred: variant.deferred, allPending: !!variant.allPending, score: variant.score }}
        variant={variant}
        slotRef={feedbackSlotRef}
      />
      <div className="lt-sc__card" onClick={(e) => e.stopPropagation()}>
        <div className="lt-sc__grab" aria-hidden="true" />
        <div className="lt-sc__body">
          <div className="lt-sc__head">
            <div>
              <div className="lt-sc__nm">{variant.title}</div>
              <div className="lt-sc__code">{variant.subtitle}</div>
            </div>
            <button type="button" className="lt-sc__x" onClick={onClose} aria-label="Close">✕</button>
          </div>
          {/* GUIDE-1 §3D + GUIDE-SCORE-1 — the character slot. The FIRST graded result keeps
              Ziggy's first-result strip; every other graded scorecard (all six surfaces, this one
              call site) gets Ziggy's reaction, then Byte's one next step, from THIS variant's own
              numbers. Guide arm only; the component decides and renders nothing otherwise. In the
              flow, above the score: never over a number, never a modal. Display only — no grade,
              mark or prompt is touched. */}
          <ScorecardGuide variant={variant} ask={askFirstFeedback} hostOwnsUnreadAllPending={!!allPendingSlot} />

          {allPending ? (
            <div className="lt-sc__allpend">
              {allPendingSlot ? allPendingSlot(allPending) : null}
              <div className="lt-sc__allpend-t">{allPending.title}</div>
              <p className="lt-sc__allpend-d">{allPending.detail}</p>
            </div>
          ) : (
            <>
              <ScoreHero score={variant.score} marksLost={variant.marksLost} />
              {belowScore}
              {/* SHARE-SCORE-1 — a real graded score only; the image is drawn from an
                  allow-listed model on tap, never from this DOM. */}
              {!hideShare && canShareScore(variant) && <ShareScoreButton variant={variant} />}
              {/* PARENT-REPORT-1 — after a graded Check & Improve score: the weekly parent
                  report (the button renders nothing without a real signed-in account). */}
              {variant.surface === "check-improve" && canShareScore(variant) && (
                <ShareWithParentsButton
                  placement="check_improve"
                  label={CHECK_IMPROVE_PARENTS_LABEL}
                  resultRef={variant.parentResultRef ?? null}
                />
              )}

              {variant.pending && (() => {
                // SCORECARD-MI-1 PR-2 — an answer that does not match its question is NOT an
                // unreadable page: it is named apart, in the owner's words.
                const mismatch = variant.pending.mismatch ?? [];
                // notGraded (owner-approved 2026-10-05) — a question the server did not grade is
                // listed below with its own sentence; it is never counted as an unreadable page.
                const notGraded = (variant.pending.items ?? []).filter((it) => it.state === "not-graded").length;
                // GRADE-RESULT-COPY-1 — a question with NO answer on the uploaded pages is told apart from
                // one that could not be read: both stay pending (never a 0), neither says the other's thing.
                const notFound = Math.min(variant.pending.notFound ?? 0, Math.max(0, variant.pending.count - mismatch.length - notGraded));
                const unread = Math.max(0, variant.pending.count - mismatch.length - notGraded - notFound);
                const total = variant.pending.worksheetTotalMarks;
                const noun = PAPER_NOUN[variant.surface];
                const worth = (
                  <>
                    {noun ? `The ${noun}` : "This paper"} is worth {total} marks in total.
                  </>
                );
                return (
                  <>
                    {notFound > 0 && !variant.missingPage && variant.notFoundNotAttempted?.mode !== "not-marked" && (
                      <div className="lt-sc__pend" data-grade-state="not-found">
                        <b>
                          {notFound} question{notFound === 1 ? "" : "s"} not answered on your pages
                        </b>
                        {unread > 0 ? "." : <> — if you did answer {notFound === 1 ? "it" : "them"}, upload that page. {worth}</>}
                      </div>
                    )}
                    {unread > 0 && !variant.missingPage && (
                      <div className="lt-sc__pend">
                        <b>
                          {unread} question{unread === 1 ? "" : "s"} couldn’t be read
                        </b>{" "}
                        — re-upload those pages to complete your score. {worth}
                      </div>
                    )}
                    {mismatch.map((q) => (
                      <div key={q} className="lt-sc__pend" data-grade-state="answer-mismatch">
                        <b>{q}:</b> {ANSWER_MISMATCH_COPY}
                      </div>
                    ))}
                    {/* Controller ruling — every other question that was not graded is named too,
                        with its honest state (unreadable answer, unread option). */}
                    {(variant.pending.items ?? [])
                      // MISSING-PAGE-1: an unreadable / unread-option question is named in the box below, not twice.
                      .filter((it) => it.state !== "answer-mismatch" && !(variant.missingPage && (it.state === "could-not-read" || it.state === "unread-option")))
                      .map((it) => (
                        <div key={`${it.label}-${it.state}`} className="lt-sc__pend lt-sc__pend--item" data-grade-state={it.state}>
                          <b>{it.label}:</b> {it.copy || (it.state === "unread-option" ? UNREAD_OPTION_COPY : COULD_NOT_READ_COPY)}
                        </div>
                      ))}
                  </>
                );
              })()}

              {/* MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) - EVERY grading surface: the questions with no answer found / a page too
                  blurry, ONE button to upload just that page; "Mark it on your photo" and the reveal sit inside it (one calm block). */}
              {variant.missingPage && (
                <MissingPageBox
                  box={variant.missingPage}
                  markOnPhoto={variant.markOnPhoto ?? null}
                  reveal={variant.revealAnswer && !detailLocked ? variant.revealAnswer : null}
                />
              )}

              {/* MISSING-PAGE-1: the LIVE-FIX-1 #5 copy ("… upload all your pages again" + "Upload all pages again") is retired. A variant
                  that still carries only the old block (a host not wrapped by withMissingPage) shows the new box's lines, no button. */}
              {!variant.missingPage && variant.notFoundNotAttempted && variant.notFoundNotAttempted.questions.length > 0 && (
                <MissingPageBox
                  box={{ notFoundLine: `${variant.notFoundNotAttempted.questions.join(", ")} · No answer found on your pages — ${variant.notFoundNotAttempted.mode === "not-attempted" ? "counted as Not attempted · 0." : "not marked yet."}`, unreadableLine: null, ...(variant.notFoundNotAttempted.mode === "not-attempted" ? { notFoundCounted: true } : {}) }}
                  markOnPhoto={null}
                  reveal={null}
                />
              )}

              {/* MARK-ON-PHOTO-2 - Chapter Test / Full Mock / Worksheet: point to an answer on the photo; only that question is marked. */}
              {!variant.missingPage && variant.markOnPhoto && variant.markOnPhoto.items.length > 0 && (
                <div className="lt-sc__nfna lt-sc__mop" data-testid="sc-mark-on-photo">
                  <b>{MARK_ON_PHOTO_ACTION}</b> — point to your answer on the photo; only that question is marked.
                  <div className="lt-sc__mop-row">
                    {variant.markOnPhoto.items.map((it) => (
                      <button
                        key={it.index}
                        type="button"
                        className="lt-sc__nfna-btn lt-sc__mop-btn"
                        data-testid="sc-mark-on-photo-btn"
                        aria-label={`${MARK_ON_PHOTO_ACTION} for ${it.label}`}
                        disabled={variant.markOnPhoto?.busy === true}
                        onClick={() => variant.markOnPhoto?.onMark(it.index)}
                      >
                        {it.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* REVEAL-ANSWER-1 (owner ruling 9 Dec 2026) - "I didn't answer this — show the answer" on the questions not marked
                  yet (asks first), and the answers already revealed. Held with the rest of the answer detail when it is locked. */}
              {!variant.missingPage && variant.revealAnswer && !detailLocked && (variant.revealAnswer.items.length > 0 || variant.revealAnswer.revealed.length > 0) && (
                <RevealAnswerBlock block={variant.revealAnswer} />
              )}

              {variant.message && <p className="lt-sc__msg">{variant.message}</p>}
              {variant.note && <p className="lt-sc__note">{variant.note}</p>}

              {/* TS-BOARDSCORE-1 (owner ruling 23 Nov 2026) - a fully graded full-length paper only; absent renders nothing. */}
              {variant.boardScore && (
                <ChunkQuietBoundary><Suspense fallback={null}>
                  <BoardScoreBlock view={variant.boardScore} />
                </Suspense></ChunkQuietBoundary>
              )}

              {variant.sectionLens && variant.sectionLens.length > 0 && (
                <ChunkQuietBoundary><Suspense fallback={null}>
                  <SectionTypeLens
                    kind="section"
                    heading="By section"
                    rows={variant.sectionLens.map((r) => ({
                      id: r.section,
                      label: r.label,
                      awarded: r.awarded,
                      total: r.total,
                      lost: r.lost ?? Math.max(0, Math.round((r.total - r.awarded) * 100) / 100),
                      check: r.check,
                    }))}
                    note={variant.sectionLensNote}
                  />
                </Suspense></ChunkQuietBoundary>
              )}
              {variant.typeLens && variant.typeLens.length > 0 && (
                <ChunkQuietBoundary><Suspense fallback={null}>
                  <SectionTypeLens
                    kind="type"
                    heading="By question type"
                    rows={variant.typeLens.map((r) => ({
                      id: r.key,
                      label: r.label,
                      awarded: r.awarded,
                      total: r.total,
                      lost: r.lost,
                    }))}
                    note={variant.typeLensNote}
                  />
                </Suspense></ChunkQuietBoundary>
              )}
              {variant.chapterLens && variant.chapterLens.length > 0 && (
                <ChapterLensBlock
                  rows={variant.chapterLens.map((r) => ({
                    id: r.key,
                    label: r.label,
                    awarded: r.awarded,
                    total: r.total,
                  }))}
                  note={variant.chapterLensNote}
                />
              )}
              {/* NOT-ATTEMPTED-LINE-1 (owner ruling 10 Dec 2026) - where the not-attempted marks sit; never called weak. */}
              {variant.notAttemptedNote ? (
                <p className="lt-sc__na-note" data-testid="scorecard-not-attempted">
                  {variant.notAttemptedNote}
                </p>
              ) : null}
              {variant.conceptLens && variant.conceptLens.length > 0 && (
                <LensBlock
                  heading="By concept"
                  rows={variant.conceptLens.map((r) => ({
                    id: r.key,
                    label: r.label,
                    awarded: r.awarded,
                    total: r.total,
                  }))}
                />
              )}
              {variant.split && <SplitBlock split={variant.split} />}
              {variant.marksLost && variant.marksLost.lost > 0 ? (
                <MarksBlock pm={variant.marksLost} />
              ) : variant.marksLost ? null : (
                variant.fourType && <FourTypeBlock ft={variant.fourType} />
              )}
              {/* LIMITS-1 PR-2 — the per-answer breakdown. The mistake-type summary above (MI) and the
                  score stay open; only the answer-by-answer detail is held back for Basic, and the
                  server's word is awaited first so a locked card never flashes its detail. */}
              {detailLock === "open" && variant.wrongAnswers && variant.wrongAnswers.length > 0 && (
                <WrongAnswersBlock answers={variant.wrongAnswers} />
              )}
              {detailLock === "open" && variant.gradedAnswers && variant.gradedAnswers.length > 0 && (
                <GradedSheetBlock answers={variant.gradedAnswers} />
              )}
              {detailLocked && (
                <ChunkQuietBoundary><Suspense fallback={null}>
                  <LockedDetail scoreLine={scoreLine(variant.score)} />
                </Suspense></ChunkQuietBoundary>
              )}
              {/* ASK-FIX-1 - one calm upgrade line for non-Premium students, from this result's own marks. */}
              {/* OFFERS-V2 - on a FRESH result it is the one buying block (headline, Board Pass card, pack rows) on all six grading surfaces;
                  a re-opened old result or the locked breakdown keeps the quiet one line, no block. */}
              <ScorecardUpgradeLine variant={variant} countShown={!reopened} block={!reopened && !detailLocked} />
              {/* PACKS-VISIBLE-1 - Quick Practice results: its own pack card stays BELOW the block (Bundle and CBQ rows sit above it). */}
              {variant.surface === "quick-practice" ? <PackPromo surface="quick_practice" /> : null}
            </>
          )}
        </div>

        {variant.stackActions ? (
          <div className="lt-sc__menu">
            {variant.actionsHeading && <div className="lt-sc__what">{variant.actionsHeading}</div>}
            <div className="lt-sc__menulist">
              {shownActions.map((a, i) => (
                <button
                  key={`${a.label}-${i}`}
                  type="button"
                  className={`lt-sc__mi ${a.tone === "primary" ? "lt-sc__mi--primary" : "lt-sc__mi--plain"}`}
                  onClick={a.onClick}
                  disabled={a.disabled || a.busy}
                >
                  {a.tag && <span className="lt-sc__mitag">{a.tag}</span>}
                  <span className="lt-sc__milbl">{a.busy ? (pdfProgress || a.busyLabel) : a.label}</span>
                </button>
              ))}
            </div>
            {variant.writtenCheckOffers && (
              <ChunkQuietBoundary><Suspense fallback={null}>
                <WrittenCheckOffers testIdPrefix="scorecard-wc" />
              </Suspense></ChunkQuietBoundary>
            )}
            {variant.footnote && <p className="lt-sc__foot">{variant.footnote}</p>}
          </div>
        ) : (
          <div className="lt-sc__actions">
            {shownActions.map((a, i) => (
              <button
                key={`${a.label}-${i}`}
                type="button"
                className={`lt-sc__btn ${a.tone === "primary" ? "lt-sc__btn--primary" : "lt-sc__btn--ghost"}`}
                onClick={a.onClick}
                disabled={a.disabled || a.busy}
              >
                {a.busy ? (pdfProgress || a.busyLabel) : a.label}
              </button>
            ))}
          </div>
        )}
        {/* DOWNLOAD-ROBUST-1: a bar under the busy download (figures, then pages) - a long sheet never looks frozen. */}
        {pdfProgress && pdfProgressFraction(pdfProgress) !== null ? (
          <progress className="lt-sc__pdfbar" max={1} value={pdfProgressFraction(pdfProgress) ?? 0} aria-label="PDF progress" data-testid="scorecard-pdf-progress" />
        ) : null}
        {pdfError ? (
          <p className="lt-sc__pdferr" role="alert" data-testid="scorecard-pdf-error">
            {pdfError}
          </p>
        ) : null}
        <div ref={feedbackSlotRef} className="lt-sc__fbslot" data-lt-feedback-slot="" />
      </div>
    </div>
  );
  // SCORECARD-MOBILE-1 (DECISION 30c): portal to <body>. At 390 px a page wrapper keeps a
  // computed transform (an entry animation's end state), and a transformed ancestor is the
  // containing block for position:fixed — the sheet was laid out ~3,100 px down the page.
  // On <body> no ancestor can capture it; on desktop nothing moves.
  return typeof document === "undefined" ? sheet : createPortal(sheet, document.body);
}

const SC_CSS = `
.lt-sc__dim {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(20, 35, 58, 0.5);
  -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px);
  display: flex; align-items: center; justify-content: center; padding: 24px;
  font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.lt-sc__card {
  background: #fff; border-radius: 22px; width: 100%; max-width: 540px;
  box-shadow: 0 30px 80px rgba(20, 35, 58, 0.5); overflow: hidden;
  animation: lt-sc-pop 0.22s ease;
  /* ★ DESKTOP SCROLL CEILING. The dim is position:fixed, so a card taller than the
     viewport put its own head AND its footer out of reach with nothing to scroll — found
     by a 1024px screenshot of the graded answer sheet, which is the first variant long
     enough to hit it. A no-op for every short variant (a ceiling only bites when the
     content reaches it), and the mobile bottom-sheet rules below still override. The dim
     padding is 24px a side, hence the 48px. */
  max-height: calc(100vh - 48px); overflow-y: auto;
}
@keyframes lt-sc-pop { from { transform: scale(0.94); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.lt-sc__grab { display: none; }

.lt-sc__body { background: #15233a; color: #fff; padding: 30px 34px 28px; }
.lt-sc__head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; gap: 12px; }
.lt-sc__nm { font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 18px; }
.lt-sc__code { font-size: 11.5px; color: #9fb0c6; letter-spacing: 0.05em; margin-top: 5px; }
/* GUIDE-SCORE-2 — a 44 x 44 tap target (was 27 x 28 on a phone); the glyph is unchanged, the
   negative margin keeps the head row's layout where it was. */
.lt-sc__x { color: #8090a6; font-size: 18px; cursor: pointer; padding: 0; background: none; border: none; flex-shrink: 0;
  min-width: 44px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; margin: -8px -10px -8px 0; }

/* GUIDE-SCORE-1 — the character slot, RESERVED from the first frame (no layout shift when Byte or
   Ziggy fills it): the height of the tallest beat (character + bubble + link + Hide mascots). */
/* Reserved PER WIDTH at the tallest thing that can fill it — Ziggy's beat, Byte's longest line
   with its link and "Hide mascots", or COMPANION-1's duet — measured with Playwright at
   320/360/390/768/1366 (PR #1305 body): 199 / 227 (duet) / 181 / 141 / 173 px. */
/* GUIDE-SCORE-2 — the content sits at the BOTTOM of the reserved height, next to the score: any
   spare reserved space is above the character, never a gap between Byte and the score. */
.lt-sc__guide { min-height: 200px; margin: 0 0 12px; display: flex; flex-direction: column; justify-content: flex-end; }
/* A flex box does not collapse its children's margins, so the beat's own margins are dropped here
   (the slot's margin gives the gap to the score) — the reserved height is the content's. */
.lt-sc__guide > * { margin-top: 0; margin-bottom: 0; }
@media (min-width: 360px) { .lt-sc__guide { min-height: 228px; } }
@media (min-width: 420px) { .lt-sc__guide { min-height: 184px; } }
@media (min-width: 600px) { .lt-sc__guide { min-height: 144px; } }
@media (min-width: 1024px) { .lt-sc__guide { min-height: 176px; } }
/* Every tap target in the slot is at least 44 x 44 px — the duet's (COMPANION-1) included, which
   draws here with the moments grammar. */
/* GUIDE-SCORE-2 — every tap target on the card is at least 44 px tall: Share result (was 42), the
   what-next menu rows (was 43) and the 2-up actions, alongside the moments below. */
.lt-sc__card .lt-ss__btn, .lt-sc__mi, .lt-sc__btn { min-height: 44px; box-sizing: border-box; }
/* GUIDE-SCORE-2 — and on any moment drawn elsewhere on the card (M11 below the score, M6). */
.lt-sc__guide .lt-mom__cta, .lt-sc__guide .lt-mom__hide, .lt-sc__guide .lt-cmp__close,
.lt-sc__card .lt-mom__cta, .lt-sc__card .lt-mom__hide {
  min-height: 44px; min-width: 44px; display: inline-flex; align-items: center; box-sizing: border-box; }

.lt-sc__top { display: flex; align-items: baseline; gap: 16px; margin-bottom: 14px; }
.lt-sc__big { font-family: "Fraunces", Georgia, serif; font-size: 58px; font-weight: 700; line-height: 0.95; }
.lt-sc__big small { font-size: 28px; color: #8294ad; }
.lt-sc__desc { font-size: 14px; color: #cfd7e2; padding-bottom: 6px; line-height: 1.3; }
.lt-sc__mcq { color: #9fb0c6; }
.lt-sc__pctlines { margin: -8px 0 14px; }
.lt-sc__pct { margin: 0; font-size: 13px; line-height: 1.5; font-weight: 600; opacity: 0.8; }
.lt-sc__attempted { margin: 2px 0 0; font-size: 13px; line-height: 1.5; font-weight: 600; color: #9fe0bd; }
.lt-sc__na-note { margin: 8px 0 0; font-size: 13px; line-height: 1.5; color: hsl(215, 20%, 38%); }
.lt-sc__notmarked { margin: -6px 0 16px; font-size: 13px; line-height: 1.5; font-weight: 600; color: #f0cf9a; }

.lt-sc__pend {
  background: rgba(232, 183, 101, 0.12); border-left: 3px solid #e8b765; border-radius: 8px;
  padding: 11px 15px; font-size: 12.5px; color: #f0cf9a; margin-bottom: 26px; line-height: 1.55;
}
.lt-sc__pend b { color: #f6dcab; }
/* LIVE-FIX-1 #5 - "Not attempted · 0" for questions not found on the pages: calm (not a warning), with the add-page step. */
.lt-sc__nfna {
  background: rgba(255, 255, 255, 0.06); border-left: 3px solid #8294ad; border-radius: 8px;
  padding: 11px 15px; font-size: 12.5px; color: #cfd7e2; margin-bottom: 26px; line-height: 1.55;
}
.lt-sc__nfna b { color: #e3e9f1; }
.lt-sc__nfna-btn {
  display: block; min-height: 44px; margin-top: 10px; padding: 10px 14px; border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.28); background: transparent; color: #fff;
  font-size: 13px; font-weight: 700; cursor: pointer;
}
.lt-sc__nfna-btn:hover { border-color: rgba(255, 255, 255, 0.6); }
.lt-sc__mop-row { display: flex; flex-wrap: wrap; gap: 8px; }
/* MISSING-PAGE-1 - the one box: its lines, the one button, and the quieter "or" rows inside it. */
.lt-sc__mp-line { display: block; margin: 0 0 2px; color: #e3e9f1; font-weight: 600; }
.lt-sc__mp-btn { border-color: hsl(152, 55%, 45%); background: hsl(152, 55%, 32%); }
.lt-sc__mp-btn:hover { border-color: hsl(152, 55%, 60%); }
.lt-sc__mp-btn:disabled { opacity: 0.6; cursor: default; }
.lt-sc__mp-err { margin: 8px 0 0; color: #f6b3a8; }
.lt-sc__mp-sec + .lt-sc__mp-sec { margin-top: 10px; }
.lt-sc__mp-sub { display: block; margin: 4px 0 0; color: #c9d3e0; font-size: 13px; }
.lt-sc__mp-sub .lt-sc__mp-btn { margin: 4px 4px 0 0; }
.lt-sc__mp-more { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.12); font-size: 13px; }
.lt-sc__mp-more-h { display: block; margin-bottom: 4px; color: #9fb0c4; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
.lt-sc__mp-more .lt-sc__mp-or, .lt-sc__mp-more .lt-sc__rv--nested { margin-top: 6px; padding-top: 0; border-top: 0; }
.lt-sc__mp-or { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.12); }
.lt-sc__rv--nested { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.12); }
.lt-sc__mop-btn { display: inline-block; min-width: 56px; }
.lt-sc__mop-btn:disabled { opacity: 0.6; cursor: default; }
/* REVEAL-ANSWER-1 - "I didn't answer this — show the answer": the confirm in place, and each revealed answer. */
.lt-sc__rv-btn { display: inline-block; text-align: left; }
.lt-sc__rv-all { display: block; margin-top: 12px; border-color: rgba(232, 183, 101, 0.6); }
.lt-sc__rv-btn:disabled, .lt-sc__rv-yes:disabled { opacity: 0.6; cursor: default; }
.lt-sc__rv-ask { margin-top: 12px; padding: 10px 12px; border-radius: 8px; background: rgba(232, 183, 101, 0.12); border-left: 3px solid #e8b765; color: #f6dcab; }
.lt-sc__rv-ask p { margin: 0; }
.lt-sc__rv-yes { display: inline-block; background: #3daa6e; border-color: #3daa6e; }
.lt-sc__rv-err { margin: 10px 0 0; color: #f2d3d8; }
.lt-sc__rv-ans { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.1); }
.lt-sc__rv-head { display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline; }
.lt-sc__rv-mk { color: #9fb0c6; font-weight: 600; }
.lt-sc__rv-opts { margin: 8px 0 0; padding-left: 0; list-style: none; }
.lt-sc__rv-opts li { margin: 3px 0; }
.lt-sc__rv-key { color: #cfeedd; font-weight: 700; }
.lt-sc__rv-steps { margin-top: 8px; }
.lt-sc__rv-lbl { font-size: 11px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #9fb0c6; margin-bottom: 4px; }
.lt-sc__rv-step { margin: 3px 0; color: #e3e9f1; overflow-wrap: anywhere; }
.lt-sc__rv-final { margin-top: 6px; color: #cfeedd; font-weight: 600; }
.lt-sc__rv-note { margin-top: 6px; font-size: 11.5px; color: #9fb0c6; }

/* Quick-practice honest framing + nudge (navy body). */
.lt-sc__msg { font-size: 13.5px; color: #e3e9f1; margin: 0 0 10px; line-height: 1.55; font-weight: 600; }
.lt-sc__note { font-size: 13px; color: #cfd7e2; margin: 0 0 4px; line-height: 1.55; }

.lt-sc__mbk { font-size: 11px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; color: #8294ad; margin-bottom: 16px; }

/* Chapter-test by-section lens (A–D). */
.lt-sc__seclens { display: grid; grid-template-columns: 1fr 1fr; gap: 9px 22px; margin-bottom: 24px; }
.lt-sc__seclens-row { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.lt-sc__seclens-lbl { font-size: 13.5px; color: #cfd7e2; }
.lt-sc__seclens-mk { font-weight: 700; color: #fff; font-size: 15px; font-variant-numeric: tabular-nums; }

/* Full-mock by-chapter lens — score bars (§7: fully class-driven; 5% width steps). */
.lt-sc__mbk-soft { font-weight: 500; text-transform: none; letter-spacing: 0; }
.lt-sc__chlens { margin-bottom: 8px; }
.lt-sc__chb { margin-bottom: 11px; }
.lt-sc__chb-hd { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 12.5px; color: #c7d0dd; margin-bottom: 5px; }
.lt-sc__chb-hd b { color: #fff; font-variant-numeric: tabular-nums; }
.lt-sc__chtrack { height: 6px; background: rgba(255,255,255,.12); border-radius: 4px; overflow: hidden; }
.lt-sc__chfill { display: block; height: 100%; border-radius: 4px; }
.lt-sc__chfill--good { background: #34c78a; }
.lt-sc__chfill--mid { background: #e0912f; }
.lt-sc__chfill--low { background: #e0495f; }
.lt-sc__chw-0 { width: 0%; } .lt-sc__chw-5 { width: 5%; } .lt-sc__chw-10 { width: 10%; }
.lt-sc__chw-15 { width: 15%; } .lt-sc__chw-20 { width: 20%; } .lt-sc__chw-25 { width: 25%; }
.lt-sc__chw-30 { width: 30%; } .lt-sc__chw-35 { width: 35%; } .lt-sc__chw-40 { width: 40%; }
.lt-sc__chw-45 { width: 45%; } .lt-sc__chw-50 { width: 50%; } .lt-sc__chw-55 { width: 55%; }
.lt-sc__chw-60 { width: 60%; } .lt-sc__chw-65 { width: 65%; } .lt-sc__chw-70 { width: 70%; }
.lt-sc__chw-75 { width: 75%; } .lt-sc__chw-80 { width: 80%; } .lt-sc__chw-85 { width: 85%; }
.lt-sc__chw-90 { width: 90%; } .lt-sc__chw-95 { width: 95%; } .lt-sc__chw-100 { width: 100%; }
.lt-sc__chnote { font-size: 11.5px; color: #8695ac; font-style: italic; margin: 2px 0 22px; line-height: 1.5; }

.lt-sc__groups { display: flex; gap: 24px; flex-wrap: wrap; }
/* basis 0 + min-width: three columns on a wide card, and NO forced height when the phone
   layout turns the row into a column (a 160px basis became a 160px height there). */
.lt-sc__col { flex: 1 1 0; min-width: 150px; }
.lt-sc__gh { font-size: 12.5px; font-weight: 700; margin-bottom: 13px; }
.lt-sc__col--gap .lt-sc__gh { color: #ff9d9d; }
.lt-sc__col--technique .lt-sc__gh { color: #9cc3ff; }
.lt-sc__col--careless .lt-sc__gh { color: #ffd28a; }
.lt-sc__gsub { font-size: 11.5px; color: #8294ad; margin: -8px 0 10px; }
.lt-sc__row { display: flex; align-items: center; gap: 10px; font-size: 13.5px; color: #e3e9f1; margin-bottom: 11px; }
.lt-sc__sw { width: 11px; height: 11px; border-radius: 3px; flex-shrink: 0; }
.lt-sc__sw--conceptual { background: #ef4444; }
.lt-sc__sw--calculation { background: #e8930c; }
.lt-sc__sw--silly { background: #f97316; }
.lt-sc__sw--presentation { background: #3b82f6; }
.lt-sc__ct { margin-left: auto; font-weight: 700; color: #fff; font-size: 13px; white-space: nowrap; }
.lt-sc__care-note { font-size: 11px; color: #8294ad; font-style: italic; margin-top: 8px; line-height: 1.5; }

/* ── BATCH-2 · the MCQ/written split (navy body; the shell's own grammar, not the
      mockup's white cards — the prototype draws these on paper, the product does not). ── */
.lt-sc__splitlist { margin-bottom: 22px; }
.lt-sc__splitrow {
  display: flex; align-items: flex-start; gap: 11px; padding: 9px 12px; margin-bottom: 7px;
  border-radius: 9px; font-size: 13px; line-height: 1.45; color: #e3e9f1;
  background: rgba(255, 255, 255, 0.05); border-left: 3px solid #4a5c78;
}
.lt-sc__splitrow--good { background: rgba(52, 199, 138, 0.11); border-left-color: #34c78a; }
.lt-sc__splitrow--miss { background: rgba(224, 73, 95, 0.12); border-left-color: #e0495f; }
.lt-sc__splitrow--pending { background: rgba(232, 183, 101, 0.12); border-left-color: #e8b765; }
.lt-sc__splitrow--diagnose { background: rgba(139, 122, 237, 0.14); border-left-color: #8b7aed; }
.lt-sc__splittag {
  font-size: 10.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
  color: #9fb0c6; min-width: 26px; flex-shrink: 0; padding-top: 1px;
}
.lt-sc__splitdet { flex: 1; min-width: 0; }
.lt-sc__splitnote { font-size: 11.5px; color: #8695ac; font-style: italic; margin: -12px 0 22px; line-height: 1.5; }

/* ── BATCH-2 · the graded answer sheet ── */
/* The four-type block's careless note is the last thing in its right-hand column, so the
   sheet heading rode up beside it (1024px screenshot). Modifier only — no existing
   element carries it, so every other block keeps its current spacing exactly. */
.lt-sc__mbk--sheet { margin-top: 26px; }
.lt-sc__galist { margin-bottom: 6px; }
.lt-sc__ga {
  background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 11px; padding: 13px 15px; margin-bottom: 10px;
}
.lt-sc__ga-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 6px; }
.lt-sc__ga-n {
  font-size: 10.5px; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #9fb0c6;
}
.lt-sc__ga-score {
  font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 17px;
  font-variant-numeric: tabular-nums; flex-shrink: 0; white-space: nowrap;
}
.lt-sc__ga-score--full { color: #4fd6a0; }
.lt-sc__ga-score--part { color: #f0b45e; }
.lt-sc__ga-score--zero { color: #ff8a9c; }
.lt-sc__ga-verdict { font-size: 13.5px; color: #e3e9f1; margin: 0; line-height: 1.5; }
.lt-sc__ga-lost {
  background: rgba(224, 73, 95, 0.12); border-left: 3px solid #e0495f; border-radius: 0 8px 8px 0;
  padding: 9px 12px; margin-top: 9px; font-size: 12.5px; color: #f2d3d8; line-height: 1.55;
}
.lt-sc__ga-lost b { color: #ff9aa8; }
/* MCQ-TYPE-2 design ruling: the working note on a FULL-mark answer (a kept-mark habit) — neutral, not red. */
.lt-sc__ga-lost--kept {
  background: rgba(255, 255, 255, 0.04); border-left-color: rgba(232, 183, 101, 0.55); color: #dfe5ee;
}
.lt-sc__ga-lost--kept b { color: #f0cf9a; }
.lt-sc__ga-ungraded {
  background: rgba(232, 183, 101, 0.12); border-left: 3px solid #e8b765; border-radius: 0 8px 8px 0;
  padding: 9px 12px; margin-top: 9px; font-size: 12.5px; color: #f0cf9a; line-height: 1.55;
}
.lt-sc__ga-ungraded b { color: #f6dcab; }
.lt-sc__ga-mtype {
  display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 0.02em;
  padding: 3px 9px; border-radius: 6px; margin-top: 9px;
  /* MCQ-TYPE-2: the habit chip is a short sentence — it wraps inside the card, never scrolls. */
  max-width: 100%; white-space: normal; overflow-wrap: anywhere; line-height: 1.45;
}
.lt-sc__ga-mtype--gap { background: rgba(239, 68, 68, 0.16); color: #ffb3b3; }
.lt-sc__ga-mtype--technique { background: rgba(59, 130, 246, 0.16); color: #b6d2ff; }
.lt-sc__ga-mtype--careless { background: rgba(232, 147, 12, 0.16); color: #ffd28a; }
/* MCQ-TYPE-2 design ruling: a KEPT-mark habit is a habit to fix, not a loss — calm amber outline,
   never the red loss / "gap" fill, whatever its type. */
.lt-sc__ga-mtype--habit {
  background: rgba(232, 183, 101, 0.08); color: #f0cf9a;
  box-shadow: inset 0 0 0 1px rgba(232, 183, 101, 0.38);
}
.lt-sc__gst-state { font-size: 10.5px; font-weight: 700; padding: 1px 7px; border-radius: 10px; background: rgba(148, 163, 184, 0.18); color: #c9d4e3; }
.lt-sc__wr-right {
  background: rgba(61, 170, 110, 0.12); border-left: 3px solid #3daa6e; border-radius: 0 8px 8px 0;
  padding: 9px 12px; margin-top: 9px; font-size: 12.5px; color: #cfeedd; line-height: 1.55;
}
.lt-sc__wr-right b { color: #8fe0b2; }
.lt-sc__wr-steps { margin: 9px 0 0; padding-left: 20px; font-size: 12.5px; color: #d6dee9; line-height: 1.55; }
.lt-sc__wr-steps li { margin-bottom: 4px; }
.lt-sc__tutorask {
  display: block; width: 100%; min-height: 44px; margin-top: 11px; padding: 11px 14px; border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.28); background: transparent; color: #fff;
  font-size: 13.5px; font-weight: 700; cursor: pointer; text-align: center;
}
.lt-sc__tutorask:hover { border-color: rgba(255, 255, 255, 0.6); }
.lt-sc__ga-carenote { font-size: 11.5px; color: #8695ac; font-style: italic; margin: 4px 0 0; line-height: 1.5; }
/* GRADED-STEP-BLOCK - the student's own marked working inside a graded answer card.
   Tones mirror the worksheet panel's step states so one truth reads the same everywhere.
   No rule here renders when steps is absent: the block returns null before any of it.
   (No backticks in this comment - the whole stylesheet is a template literal.) */
.lt-sc__gsteps { margin-top: 9px; }
.lt-sc__gst-hd {
  font-size: 10.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
  color: #9fb0c6; margin-bottom: 6px;
}
.lt-sc__gstlist { list-style: none; margin: 0; padding: 0; }
.lt-sc__gst {
  border-left: 2px solid rgba(255, 255, 255, 0.14);
  padding: 6px 0 6px 10px; margin-bottom: 7px;
}
.lt-sc__gst--ok { border-left-color: #4fd6a0; }
.lt-sc__gst--part { border-left-color: #f2c879; }
.lt-sc__gst--bad { border-left-color: #ef8686; }
.lt-sc__gst--miss { border-left-color: #8695ac; }
.lt-sc__gst--struck { border-left-color: #5b6b82; opacity: 0.8; }
.lt-sc__row--na { color: #a9b8cc; font-size: 12.5px; margin: 4px 0 6px; }
.lt-sc__gst-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.lt-sc__gst-n {
  font-size: 10px; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase;
  color: #8695ac; flex-shrink: 0;
}
.lt-sc__gst-desc { font-size: 12.5px; color: #d7e0ec; line-height: 1.45; flex: 1 1 auto; }
.lt-sc__gst-mk {
  font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 13px;
  font-variant-numeric: tabular-nums; color: #cfd9e6; flex-shrink: 0; white-space: nowrap;
}
.lt-sc__gst-work {
  font-family: "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace;
  font-size: 12px; color: #eaf1f8; background: rgba(255, 255, 255, 0.05);
  border-radius: 7px; padding: 6px 9px; margin-top: 5px; line-height: 1.5;
  white-space: pre-wrap; overflow-wrap: anywhere;
}
.lt-sc__gst-note { font-size: 12px; color: #a9b8cc; margin-top: 5px; line-height: 1.5; }
.lt-sc__gst-fix { font-size: 12px; color: #9ee6c4; margin-top: 4px; line-height: 1.5; }

/* The step block reflows with the sheet on the mobile bottom-sheet breakpoint - the mark
   chip drops under the description rather than squeezing it to one word per line. */
@media (max-width: 1023px) {
  .lt-sc__gst-head { gap: 6px; }
  .lt-sc__gst-desc { flex: 1 1 100%; order: 3; }
}


.lt-sc__allpend { padding: 8px 0 18px; }
.lt-sc__allpend-t { font-family: "Fraunces", Georgia, serif; font-weight: 700; font-size: 22px; margin-bottom: 8px; }
.lt-sc__allpend-d { font-size: 13.5px; color: #cfd7e2; line-height: 1.55; }

.lt-sc__actions { display: flex; gap: 13px; padding: 20px 26px; background: #fff; }
.lt-sc__btn {
  flex: 1; font-family: "Inter", ui-sans-serif, system-ui, sans-serif; font-weight: 600; font-size: 14.5px;
  border-radius: 13px; padding: 15px 16px; cursor: pointer; border: none; text-align: center;
}
.lt-sc__btn--ghost { background: #fff; color: #15233a; border: 1.5px solid hsl(152, 55%, 45%); }
.lt-sc__btn--primary { background: var(--lt-green-fill, #257e55); color: #fff; box-shadow: 0 4px 12px hsla(152, 55%, 45%, 0.32); }
.lt-sc__btn:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }

/* Quick-practice what-next menu (white footer). */
.lt-sc__menu { padding: 20px 26px 22px; background: #fff; }
.lt-sc__what { font-size: 11px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; color: #6b7a90; margin-bottom: 12px; }
.lt-sc__menulist { display: flex; flex-direction: column; gap: 10px; }
.lt-sc__mi {
  display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; cursor: pointer;
  font-family: "Inter", ui-sans-serif, system-ui, sans-serif; font-weight: 600; font-size: 14px;
  border-radius: 12px; padding: 13px 15px;
}
.lt-sc__mi--plain { background: #f2f5f9; color: #15233a; border: 1px solid #e4e9f0; }
.lt-sc__mi--primary { background: var(--lt-green-fill, #257e55); color: #fff; border: none; box-shadow: 0 4px 12px hsla(152, 55%, 45%, 0.28); }
.lt-sc__mi:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }
.lt-sc__mitag { font-size: 10.5px; font-weight: 800; letter-spacing: 0.04em; min-width: 34px; opacity: 0.7; }
.lt-sc__mi--primary .lt-sc__mitag { opacity: 0.85; }
.lt-sc__milbl { flex: 1; }
.lt-sc__fbslot:empty { display: none; }
.lt-sc__foot { font-size: 11.5px; color: #6b7a90; margin: 14px 0 0; line-height: 1.5; }
.lt-sc__pdferr { font-size: 13px; color: #b42318; margin: 12px 0 0; line-height: 1.45; }
.lt-sc__pdfbar { display: block; width: 100%; height: 6px; margin: 10px 0 0; accent-color: hsl(152, 55%, 45%); }

/* ── Mobile: bottom sheet + stacked groups/buttons (reflow at 1024px) ── */
@media (max-width: 1023px) {
  .lt-sc__dim { align-items: flex-end; padding: 0; }
  .lt-sc__card { max-width: 100%; border-radius: 24px 24px 0 0; max-height: 92%; overflow-y: auto; animation: lt-sc-up 0.28s ease; }
  @keyframes lt-sc-up { from { transform: translateY(40px); opacity: 0.4; } to { transform: translateY(0); opacity: 1; } }
  .lt-sc__grab { display: block; width: 38px; height: 4px; background: rgba(255, 255, 255, 0.3); border-radius: 99px; margin: 10px auto 0; }
  .lt-sc__body { padding: 8px 24px 24px; }
  .lt-sc__head { margin: 14px 0 18px; }
  .lt-sc__big { font-size: 50px; }
  .lt-sc__big small { font-size: 24px; }
  .lt-sc__seclens { grid-template-columns: 1fr; gap: 8px; }
  .lt-sc__groups { flex-direction: column; gap: 18px; }
  .lt-sc__actions { flex-direction: column; gap: 10px; padding: 16px 20px 22px; }
  .lt-sc__btn--primary { order: 1; }
  .lt-sc__btn--ghost { order: 2; }
  .lt-sc__menu { padding: 16px 20px 22px; }
}
`;
