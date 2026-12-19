import {
  ANSWER_MISMATCH_COPY,
  COACHING_HEADING,
  countWithUnit,
  effectivePaperCounts,
  gradeStateCopy,
  gradeStateOf,
  isGradedQuestion,
  isQuestionNotAttempted,
  notGradedSummaryLine,
  outOfScopeSummaryLine,
  paperMarksLost,
  pendingBreakdown,
  v2GradeFields,
  type MarksLostByType,
  type PaperMarksLost,
  type MistakeTypeCounts,
} from "../../lib/mistakeDisplay";
import { coachingLineWithIncomplete } from "../../lib/notAttemptedSplit";
import { missingPageSheetLines } from "../../lib/missingPage";
import { BRAND_MARK_SRC } from "../../config/brandMark";
import {
  GRADED_SHEET_CSS,
  SheetLegend,
  SheetRef,
  SheetQuestion,
  SheetSummary,
  sheetFacts,
  sheetTitle,
  paperNameWithoutCode,
  withoutProduct,
} from "../results/GradedSheetParts";
import type {
  CheckSolutionAnnotatedStep,
  CheckSolutionMistakeSummary,
  WorksheetGradeResponse,
  WorksheetQuestionGrade,
} from "../../ai/aiClient";

/**
 * CheckImproveGradedPrintDoc — the branded GRADED solution sheet for Check &
 * Improve, rendered for BOTH the on-screen "Read on screen" view and the
 * downloadable PDF (the PDF rasterises THIS via the shared html2canvas → jsPDF
 * path in worksheetPdfExport.ts — no new PDF mechanism). Math renders through the
 * shared <MathText> (KaTeX), matching WorksheetGradedPrintDoc.
 *
 * WHY a C&I-specific doc (not WorksheetGradedPrintDoc): the worksheet doc needs a
 * PersistedWorksheet and prints the BANK model answer. Check & Improve has no bank
 * — the questions are detected from the student's own uploaded paper — so this doc
 * prints the STUDENT'S per-step annotation + the corrected working the grader
 * produced (annotatedSteps[].correctedWorking), which IS the corrected solution.
 *
 * HONESTY (hard): every number equals the grade already on screen — a snapshot,
 * never a re-grade. A couldNotRead question is shown "couldn't read — not graded,
 * not scored 0," never folded into a 0.
 *
 * Normalised shape: single-question C&I passes ONE question; multi-question passes
 * one per detected question. Both feed the same doc so the two paths stay
 * consistent (a bridge toward the Universal <ResultsScorecard>).
 *
 * GRADED-SHEET-V2 (owner rulings 8 Dec 2026): the layout and CSS are the ONE shared design in
 * components/results/GradedSheetParts — the bank surfaces' sheet prints the same. A student's own
 * question has no stored options, key or section, so this sheet prints what exists (the question
 * text, the marked steps, the grader's corrected working, the rubric) and never invents a key or
 * a section table.
 */

export interface CiGradedQuestion {
  /** Present for a multi-question paper; omitted for a single-question grade. */
  qNumber?: number;
  questionText?: string;
  totalMarks: number;
  marksAwarded?: number;
  couldNotRead?: boolean;
  annotatedSteps?: CheckSolutionAnnotatedStep[];
  mistakeSummary?: CheckSolutionMistakeSummary;
  teacherNote?: string;
  /** Objective verdict echo — when true the printed per-step mark chip is suppressed
   *  (the marks were zeroed by design; the whole mark is at answer level). */
  objective?: boolean;
  /** SCORECARD-MI-1 PR-2 · v2 fields (absent on a legacy grade / the free check). */
  answerMismatch?: boolean | null;
  objectiveResolved?: boolean | null;
  marksLostByType?: unknown;
  rubric?: unknown;
  /** AC-SOLUTION-1 — the full worked solution the check carries (printed as "Model solution"; display only). */
  modelSolution?: WorksheetQuestionGrade["modelSolution"];
  /** REVEAL-ANSWER-1 — the student chose to see the answer (Not attempted · 0, final; the sheet says so). */
  revealedAnswer?: true;
  /** A's PR-3 · non-null = the server did not grade it (owner-approved 2026-10-05). */
  notGraded?: "unreadable" | "withheld" | "timeout" | "error" | "outOfScope" | null;
}

export interface CheckImproveGradedPrintDocProps {
  /** Nomenclature code — CI-{S}-{TOPIC}-{NN}. */
  code: string;
  /** Friendly title, e.g. "Real Numbers · Check & Improve". */
  name: string;
  /** Sub-line under the title, e.g. "Check & Improve · 3 questions · 12 marks". */
  metaLine?: string;
  questions: CiGradedQuestion[];
  gradedMarksAwarded: number;
  gradedMarksTotal: number;
  pendingCount: number;
  /** Product-voice coaching footer (derived from counts — never raw model prose). */
  coaching: string;
  /** IQ-RESULTS-3 - the product named in the header tag and the PDF's running header. Absent ->
   *  "Answer Checker" (every Answer Checker sheet is unchanged). Important Questions passes its own. */
  productLabel?: string;
  /** IQ-RESULTS-3 - false hides the internal code line under the title (an Important Questions check's
   *  code is a storage id, never shown to a student). Absent -> shown, as before. */
  showCode?: boolean;
}

function markPill(q: CiGradedQuestion): string {
  if (gradeStateOf(q) === "answer-mismatch") return "not marked";
  if (!isGradedQuestion(q)) return "pending";
  return `${q.marksAwarded ?? 0} / ${q.totalMarks}`;
}

/* SCORECARD-MI-1 — step states, type names and groups come from lib/mistakeDisplay (the
 * ONE display module). The PDF and the screen read the same functions, so a step that says
 * "Not attempted" on screen says it here too, and an unknown status never reads "Incorrect". */

/**
 * Product-voice coaching line (GA-24, B3). From `counts` (the paper's four-type counts, through
 * `effectiveTypeCounts`) — and `marks` on a v2 paper — it speaks the owner's three groups from
 * lib/mistakeDisplay. It never says "Clean" while marks were lost.
 *
 * SCORECARD-MI-1 PR-2 (H2, GA-14 / GA-32) — superseded by owner ruling 2026-10-05 (taxonomy and
 * wording): the LEGACY two-bucket input (`knowledge` = conceptual + calculation, `careless` =
 * silly + presentation) is GONE. Its one caller, the multi-question C&I page, now passes the
 * paper's counts like every other caller, so `counts` is required and no pre-ruling split can
 * reach a student.
 */
export function buildCiCoaching(args: {
  gradedMarksAwarded: number;
  gradedMarksTotal: number;
  /** Paper-level four-type counts (through `effectiveTypeCounts`); null = none recorded. */
  counts: Partial<MistakeTypeCounts> | null;
  /** PR-2 (B7) — the paper's marks lost per bucket; when present the coaching speaks in marks. */
  marks?: MarksLostByType | null;
  /** NA-INCOMPLETE-1 — the paper's marks split, for its "Left incomplete" marks (skipped / crossed-out parts). */
  paperMarks?: PaperMarksLost | null;
  /** Questions not graded because the answer does not match the question (owner addendum). */
  mismatchCount?: number;
  /** Questions the server did not grade (notGraded withheld / timeout / error). */
  notGradedCount?: number;
  /** SUBJECT-SCOPE-1 — questions from another subject (not graded, not charged). */
  outOfScopeCount?: number;
  pendingCount: number;
  /** Questions not attempted (today's data: every step "missing"). Never a mistake. */
  notAttemptedCount?: number;
  /** `mistakeSummary.departure` — 0 or 1. The server charges a departure ONCE and
   *  files it under its OWN kind, never `silly` (checkSolution.cjs
   *  `buildMistakeSummary`). Optional so every existing caller is unchanged. */
  departure?: number;
}): string {
  const { gradedMarksAwarded, gradedMarksTotal, pendingCount } = args;
  const departure = args.departure ?? 0;
  const parts: string[] = [];
  if (gradedMarksTotal > 0) {
    parts.push(`You scored ${gradedMarksAwarded} of ${gradedMarksTotal} on the work we could read.`);
  }
  if (departure > 0) {
    // ⚠ A departure student DID show their working — they answered a DIFFERENT
    // question. Telling them to "show every step" is the OPPOSITE of the correct
    // instruction. [FU-GRD-DEPARTURE-VOICE-NEEDS-SRC]
    parts.push(
      "From one step on you were solving a different question — check each line against the question as you go.",
    );
  }
  const line = coachingLineWithIncomplete({
    marksAwarded: gradedMarksAwarded,
    marksTotal: gradedMarksTotal,
    counts: args.counts,
    marks: args.marks ?? null,
    pendingCount,
    notAttemptedCount: args.notAttemptedCount,
    mismatchCount: args.mismatchCount,
    notGradedCount: args.notGradedCount,
    outOfScopeCount: args.outOfScopeCount,
  }, args.paperMarks);
  if (line) parts.push(line);
  return parts.join(" ");
}

/**
 * TUTOR-RETURN-SHEET-1 - the graded sheet of a STORED Answer Checker result, from the stored response
 * (and its question texts) only: a snapshot of the stored grade, never a re-grade. Null when nothing
 * was graded (there is no graded sheet to print). A result saved before the question texts were stored
 * prints each question as "Question text not saved for this older paper".
 * IQ-RESULTS-2: moved VERBATIM out of DesktopCheckImprovePage (`buildReopenPrintProps`) so the Answer
 * Checker's re-opened card and Important Questions' "My results" print the SAME sheet from ONE builder.
 */
export function storedCheckImprovePrintProps(args: {
  code: string;
  name: string;
  response: WorksheetGradeResponse | null | undefined;
  questionTexts: ReadonlyArray<string> | null | undefined;
  /** IQ-RESULTS-3 - the product named on the sheet (header tag, meta line, running header) and whether the
   *  code line shows. Absent -> "Answer Checker", code shown: the Answer Checker's sheet, unchanged. */
  productLabel?: string;
  showCode?: boolean;
}): CheckImproveGradedPrintDocProps | null {
  const { code, name, response, questionTexts } = args;
  const product = args.productLabel || "Answer Checker";
  if (!response || !response.results.some(isGradedQuestion)) return null;
  const ws = response;
  const single = ws.results.length === 1;
  const questions: CiGradedQuestion[] = ws.results.map((g, gi) => ({
    ...(single ? {} : { qNumber: g.qNumber }),
    questionText: questionTexts?.[gi]?.trim() || "Question text not saved for this older paper",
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
  const pm = paperMarksLost(ws.results);
  return {
    code,
    // Owner ruling (9 Dec 2026): the code is the Ref line only - never in the title, nor the running header built from `name`.
    name: paperNameWithoutCode(name, code),
    metaLine: single
      ? `${product} · ${ws.results[0].totalMarks} mark${ws.results[0].totalMarks === 1 ? "" : "s"}`
      : `${product} · ${ws.totalQuestions} question${ws.totalQuestions === 1 ? "" : "s"} · ${ws.worksheetTotalMarks} marks`,
    ...(args.productLabel ? { productLabel: args.productLabel } : {}),
    ...(args.showCode === false ? { showCode: false } : {}),
    questions,
    gradedMarksAwarded: ws.gradedMarksAwarded,
    gradedMarksTotal: ws.gradedMarksTotal,
    pendingCount: ws.pendingCount,
    coaching: buildCiCoaching({
      gradedMarksAwarded: ws.gradedMarksAwarded,
      gradedMarksTotal: ws.gradedMarksTotal,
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

export function CheckImproveGradedPrintDoc({
  code,
  name,
  metaLine,
  questions,
  gradedMarksAwarded,
  gradedMarksTotal,
  pendingCount,
  coaching,
  productLabel,
  showCode = true,
}: CheckImproveGradedPrintDocProps) {
  const product = productLabel || "Answer Checker";
  // notGraded (owner-approved 2026-10-05) — never called an unreadable page, never "all read".
  const { unread: unreadCount, mismatch: mismatchCount, notGraded: notGradedCount, notFound: notFoundCount, outOfScope: outOfScopeCount } = pendingBreakdown(questions, pendingCount);
  const notAnsweredCount = questions.filter((q) => isQuestionNotAttempted(q)).length;

  const status =
    unreadCount > 0 || mismatchCount > 0 || notGradedCount > 0 || notFoundCount > 0 || outOfScopeCount > 0 ? (
      <>
        {/* MISSING-PAGE-1 (owner rulings A) - the summary lines (no instruction): "Q3 · Not graded — page could not be read". */}
        {missingPageSheetLines({ results: questions } as unknown as WorksheetGradeResponse).map((line) => (
          <div key={line} className="lt-gp__pending" data-testid="gp-missing-page-line">{line}</div>
        ))}
        {notFoundCount > 0 && (
          <div className="lt-gp__pending" data-grade-state="not-found">
            <b>{notFoundCount} {notFoundCount === 1 ? "question" : "questions"} not answered</b> on the pages you
            uploaded. <b>Not</b> graded and <b>not</b> scored 0.
          </div>
        )}
        {unreadCount > 0 && (
          <div className="lt-gp__pending">
            <b>{unreadCount} {unreadCount === 1 ? "page" : "pages"} pending</b> — couldn&rsquo;t be read
            clearly. <b>Not</b> graded and <b>not</b> scored 0.
          </div>
        )}
        {mismatchCount > 0 && (
          <div className="lt-gp__pending" data-grade-state="answer-mismatch">
            {/* N7 — the owner's sentence, verbatim (never paraphrased). */}
            <b>{countWithUnit(mismatchCount, "answer")} not marked</b>: {ANSWER_MISMATCH_COPY}.
            {" "}<b>Not</b> graded, <b>not</b> scored 0 and <b>not</b> saved.
          </div>
        )}
        {notGradedCount > 0 && (
          <div className="lt-gp__pending" data-grade-state="not-graded">
            {notGradedSummaryLine(notGradedCount)}
          </div>
        )}
        {/* SUBJECT-SCOPE-1 — questions from another subject: not checked, not charged, never "try again". */}
        {outOfScopeCount > 0 && (
          <div className="lt-gp__pending" data-grade-state="out-of-scope">
            {outOfScopeSummaryLine(outOfScopeCount)}
          </div>
        )}
      </>
    ) : (
      <div className="lt-gp__pending lt-gp__pending--clean">
        {notAnsweredCount > 0 ? (
          // SCORECARD-HONEST-1 R5 - never "All answers read and graded" over a question that was not answered (left blank / given up).
          <>
            {countWithUnit(Math.max(0, questions.length - notAnsweredCount), "answered question")} read and graded · {notAnsweredCount} not attempted (scored 0)
          </>
        ) : (
          <>All answers read and graded.</>
        )}
      </div>
    );

  return (
    <div className="lt-gp lt-gp--ci">
      <style>{GRADED_SHEET_CSS}</style>

      <div className="lt-gp__head">
        <div className="lt-gp__brand">
          <img className="lt-gp__logo" src={BRAND_MARK_SRC} alt="" aria-hidden="true" />
          <span>
            <span className="lt-gp__nm">LazyTopper</span>
            <span className="lt-gp__tg">CBSE · CLASS 10 · {product.toUpperCase()}</span>
          </span>
        </div>
        <div className="lt-gp__meta">
          {/* Design 9 — the product is named ONCE (the tag line); R1 — the paper code is a small reference, hidden for an
              Important Questions storage id (showCode false), never the title. */}
          <b>{sheetTitle(withoutProduct(name, product), "Graded answer sheet", code)}</b>
          {showCode ? <SheetRef code={code} /> : null}
          {withoutProduct(metaLine, product) && <span>{withoutProduct(metaLine, product)}</span>}
        </div>
      </div>

      <div className="lt-gp__body">
        <SheetSummary
          awarded={gradedMarksAwarded}
          total={gradedMarksTotal}
          scoreLabel="MARKS GRADED"
          status={status}
          facts={questions.length > 1 ? sheetFacts(questions.map((q) => ({ ...q, binary: q.objective === true }))) : []}
          rows={questions}
          coaching={{ heading: COACHING_HEADING, text: coaching }}
        />
        {/* No A–E table: a student's own paper has no bank sections (never guessed). */}
        <SheetLegend />

        {questions.map((q, qi) => {
          const state = gradeStateOf(q);
          return (
            <SheetQuestion
              key={qi}
              qNumber={q.qNumber ?? null}
              meta={`${q.totalMarks} mark${q.totalMarks === 1 ? "" : "s"}`}
              pill={markPill(q)}
              grade={q}
              questionText={q.questionText}
              binary={q.objective === true}
              pendingNote={
                <div className="lt-gp__pendnote" data-grade-state={state}>
                  ⚠ {gradeStateCopy(q)} — <b>not graded, not scored 0</b>
                  {/* MISSING-PAGE-1: a printed sheet carries no instruction (it cannot upload). */}.
                </div>
              }
            />
          );
        })}

      </div>
    </div>
  );
}

export default CheckImproveGradedPrintDoc;
