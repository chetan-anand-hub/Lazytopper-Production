import { MathText } from "../question/MathText";
import {
  ANSWER_MISMATCH_COPY,
  COACHING_HEADING,
  NOT_ATTEMPTED,
  UNTYPED_MARKS_LABEL,
  coachingLine,
  countWithUnit,
  effectivePaperCounts,
  gradeStateCopy,
  gradeStateOf,
  isNotFoundOnPages,
  groupRows,
  isGradedQuestion,
  isHabitOnlyQuestion,
  isQuestionNotAttempted,
  marksGroupRows,
  marksWithUnit,
  mistakeTypeLabel,
  notGradedSummaryLine,
  outOfScopeSummaryLine,
  paperMarksLost,
  pendingBreakdown,
  questionChipText,
  splitWithdrawnSteps,
  stepDisplay,
  effectiveStepStatus,
  stepAnnotationText,
  stepShowsType,
  v2GradeFields,
  type MarksLostByType,
  type MistakeTypeCounts,
} from "../../lib/mistakeDisplay";
import { RubricBlock, WithdrawnWorkBlock } from "../results/GradeStateParts";
import { StepAnnotation } from "../results/StepAnnotation";
import { BRAND_MARK_SRC } from "../../config/brandMark";
import type {
  CheckSolutionAnnotatedStep,
  CheckSolutionMistakeSummary,
  WorksheetGradeResponse,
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

type Tone = "full" | "part" | "zero" | "pend";

function toneFor(q: CiGradedQuestion): Tone {
  if (!isGradedQuestion(q)) return "pend";
  const awarded = Number(q.marksAwarded) || 0;
  const total = Number(q.totalMarks) || 0;
  if (total > 0 && awarded >= total) return "full";
  if (awarded <= 0) return "zero";
  return "part";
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
  const line = coachingLine({
    marksAwarded: gradedMarksAwarded,
    marksTotal: gradedMarksTotal,
    counts: args.counts,
    marks: args.marks ?? null,
    pendingCount,
    notAttemptedCount: args.notAttemptedCount,
    mismatchCount: args.mismatchCount,
    notGradedCount: args.notGradedCount,
    outOfScopeCount: args.outOfScopeCount,
  });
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
  }));
  const pm = paperMarksLost(ws.results);
  return {
    code,
    name,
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
      ...(pm ? { marks: pm.byType } : {}),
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
  // SCORECARD-MI-1 — the header chips: the owner's three groups over the SAME counts the
  // scorecard shows (`effectivePaperCounts`: no type on a full-mark question), in mistakes.
  const groupChips = groupRows(effectivePaperCounts(questions)).filter((r) => r.count > 0);
  const notAttempted = questions.filter((q) => isQuestionNotAttempted(q)).length;
  // PR-2 (B7) — a v2 grade's chips are in MARKS and sum to the marks lost; a count-only grade
  // (the free check, an old payload) keeps its counts.
  const pm = paperMarksLost(questions);
  const markChips = pm ? marksGroupRows(pm.byType).filter((r) => r.marks > 0) : [];
  // notGraded (owner-approved 2026-10-05) — never called an unreadable page, never "all read".
  const { unread: unreadCount, mismatch: mismatchCount, notGraded: notGradedCount, notFound: notFoundCount, outOfScope: outOfScopeCount } = pendingBreakdown(questions, pendingCount);

  return (
    <div className="lt-cigp">
      <style>{CIGP_CSS}</style>

      <div className="lt-cigp__head">
        <div className="lt-cigp__brand">
          <img className="lt-cigp__logo" src={BRAND_MARK_SRC} alt="" aria-hidden="true" />
          <span>
            <span className="lt-cigp__nm">LazyTopper</span>
            <span className="lt-cigp__tg">CBSE · CLASS 10 · {(productLabel || "Answer Checker").toUpperCase()}</span>
          </span>
        </div>
        <div className="lt-cigp__meta">
          <b>{name}</b>
          {showCode ? <span>{code}</span> : null}
          {metaLine && <span>{metaLine}</span>}
        </div>
      </div>

      <div className="lt-cigp__body">
        {/* Score hero */}
        <div className="lt-cigp__hero">
          <div className="lt-cigp__scorebox">
            <div className="lt-cigp__scoren">
              {gradedMarksAwarded}
              <span className="lt-cigp__scoreden"> / {gradedMarksTotal}</span>
            </div>
            <div className="lt-cigp__scorel">MARKS GRADED</div>
          </div>
          <div className="lt-cigp__heroright">
            {unreadCount > 0 || mismatchCount > 0 || notGradedCount > 0 || notFoundCount > 0 || outOfScopeCount > 0 ? (
              <>
                {notFoundCount > 0 && (
                  <div className="lt-cigp__pending" data-grade-state="not-found">
                    <b>{notFoundCount} {notFoundCount === 1 ? "question" : "questions"} not answered</b> on the pages you
                    uploaded. <b>Not</b> graded and <b>not</b> scored 0.
                  </div>
                )}
                {unreadCount > 0 && (
                  <div className="lt-cigp__pending">
                    <b>{unreadCount} {unreadCount === 1 ? "page" : "pages"} pending</b> — couldn&rsquo;t be read
                    clearly. <b>Not</b> graded and <b>not</b> scored 0. Re-upload a clearer photo to grade
                    {unreadCount === 1 ? " it" : " them"}.
                  </div>
                )}
                {mismatchCount > 0 && (
                  <div className="lt-cigp__pending" data-grade-state="answer-mismatch">
                    {/* N7 — the owner's sentence, verbatim (never paraphrased). */}
                    <b>{countWithUnit(mismatchCount, "answer")} not marked</b>: {ANSWER_MISMATCH_COPY}.
                    {" "}<b>Not</b> graded, <b>not</b> scored 0 and <b>not</b> saved.
                  </div>
                )}
                {notGradedCount > 0 && (
                  <div className="lt-cigp__pending" data-grade-state="not-graded">
                    {notGradedSummaryLine(notGradedCount)}
                  </div>
                )}
                {/* SUBJECT-SCOPE-1 — questions from another subject: not checked, not charged, never "try again". */}
                {outOfScopeCount > 0 && (
                  <div className="lt-cigp__pending" data-grade-state="out-of-scope">
                    {outOfScopeSummaryLine(outOfScopeCount)}
                  </div>
                )}
              </>
            ) : (
              <div className="lt-cigp__pending lt-cigp__pending--clean">
                All answers read and graded.
              </div>
            )}
            {pm && pm.lost > 0 && (
              <div className="lt-cigp__chips" data-testid="cigp-marks-chips">
                {markChips.map(({ group, marks }) => (
                  <span key={group.key} className={`lt-cigp__chip lt-cigp__chip--${group.cls}`} data-group={group.key} data-marks={marks}>
                    {group.label} · {marksWithUnit(marks)}
                  </span>
                ))}
                {pm.byType.unattempted > 0 && (
                  <span className="lt-cigp__chip lt-cigp__chip--na" data-group="not-attempted" data-marks={pm.byType.unattempted}>
                    {NOT_ATTEMPTED.label} · {marksWithUnit(pm.byType.unattempted)}
                  </span>
                )}
                {pm.byType.untyped > 0 && (
                  <span className="lt-cigp__chip lt-cigp__chip--na" data-group="untyped" data-marks={pm.byType.untyped}>
                    {UNTYPED_MARKS_LABEL} · {marksWithUnit(pm.byType.untyped)}
                  </span>
                )}
              </div>
            )}
            {!pm && (groupChips.length > 0 || notAttempted > 0) && (
              <div className="lt-cigp__chips">
                {groupChips.map(({ group, count }) => (
                  <span key={group.key} className={`lt-cigp__chip lt-cigp__chip--${group.cls}`} data-group={group.key}>
                    {group.label} · {countWithUnit(count)}
                  </span>
                ))}
                {notAttempted > 0 && (
                  <span className="lt-cigp__chip lt-cigp__chip--na">
                    {NOT_ATTEMPTED.label} · {countWithUnit(notAttempted, "question")}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lt-cigp__legend">
          <span><i className="lt-cigp__dot lt-cigp__dot--ok" />correct</span>
          <span><i className="lt-cigp__dot lt-cigp__dot--part" />partial</span>
          <span><i className="lt-cigp__dot lt-cigp__dot--bad" />lost</span>
          <span><i className="lt-cigp__dot lt-cigp__dot--pend" />pending</span>
        </div>

        {/* Per-question blocks */}
        {questions.map((q, qi) => {
          const tone = toneFor(q);
          const label = q.qNumber != null ? `Q${q.qNumber}` : "Q";
          if (!isGradedQuestion(q)) {
            const state = gradeStateOf(q);
            return (
              <div key={qi} className="lt-cigp__q lt-cigp__q--pending">
                <div className="lt-cigp__qtop">
                  <span className="lt-cigp__qn">{q.qNumber ?? "–"}</span>
                  <span className="lt-cigp__qmeta">{q.totalMarks} mark{q.totalMarks === 1 ? "" : "s"}</span>
                  <span className="lt-cigp__qmk lt-cigp__qmk--pend">{markPill(q)}</span>
                </div>
                {q.questionText && (
                  <div className="lt-cigp__qtext"><MathText text={q.questionText} /></div>
                )}
                <div className="lt-cigp__pendnote" data-grade-state={state}>
                  ⚠ {gradeStateCopy(q)} — <b>not graded, not scored 0</b>
                  {state === "could-not-read" && !isNotFoundOnPages(q) ? <>. Re-upload a clearer photo of {label} to grade it.</> : "."}
                </div>
              </div>
            );
          }
          // B8 — crossed-out attempts are drawn APART (struck), never inside the marked working.
          const { marked: steps, withdrawn } = splitWithdrawnSteps(q.annotatedSteps ?? []);
          return (
            <div key={qi} className="lt-cigp__q">
              <div className="lt-cigp__qtop">
                <span className="lt-cigp__qn">{q.qNumber ?? "–"}</span>
                <span className="lt-cigp__qmeta">{q.totalMarks} mark{q.totalMarks === 1 ? "" : "s"}</span>
                <span className={`lt-cigp__qmk lt-cigp__qmk--${tone}`}>{markPill(q)}</span>
              </div>
              {q.questionText && (
                <div className="lt-cigp__qtext"><MathText text={q.questionText} /></div>
              )}
              {/* MCQ-TYPE-2 — a right MCQ with flawed working: the habit, with the kept mark. */}
              {isHabitOnlyQuestion(q) && <div className="lt-cigp__habit">{questionChipText(q)}</div>}

              {steps.length === 0 ? (
                <div className="lt-cigp__nosteps">No step-level annotation was returned for this answer.</div>
              ) : (
                <div className="lt-cigp__steps">
                  {steps.map((s, si) => {
                    const sd = stepDisplay(effectiveStepStatus(s), s.mistakeType);
                    const typeLabel = stepShowsType(s, q) ? mistakeTypeLabel(s.mistakeType) : null;
                    return (
                      <div key={si} className="lt-cigp__step">
                        <div className="lt-cigp__stephead">
                          <span className="lt-cigp__stepn">Step {s.stepNumber}</span>
                          <span className={`lt-cigp__stbadge lt-cigp__stbadge--${sd.tone}`}>
                            {sd.label}
                          </span>
                          {typeLabel && <span className="lt-cigp__sttag">{typeLabel}</span>}
                          {/* Objective → per-step marks zeroed by design; suppress the
                              misleading "+0" chip, keep the status + annotation. A not-attempted
                              or unknown step carries no "−N". */}
                          {!q.objective && sd.showDeduction && (
                            <span className="lt-cigp__stmk">
                              +{s.marksAwarded}
                              {s.marksDeducted > 0 && <span className="lt-cigp__stmkd"> −{s.marksDeducted}</span>}
                            </span>
                          )}
                        </div>
                        {s.description && (
                          <div className="lt-cigp__stdesc"><MathText text={s.description} /></div>
                        )}
                        {s.studentWork && (
                          <div className="lt-cigp__stwork"><MathText text={s.studentWork} /></div>
                        )}
                        {s.teacherAnnotation && (
                          <StepAnnotation tone={sd.tone} consequentialOf={s.consequentialOf} className="lt-cigp__stann"><MathText text={stepAnnotationText(s)} /></StepAnnotation>
                        )}
                        {s.correctedWorking && (
                          <div className="lt-cigp__stfix">✓ <MathText text={s.correctedWorking} /></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <WithdrawnWorkBlock steps={withdrawn} />
              <RubricBlock rubric={q.rubric} />

              {q.teacherNote && (
                <div className="lt-cigp__note">
                  <span className="lt-cigp__notel">Examiner note</span>
                  <span className="lt-cigp__notet"><MathText text={q.teacherNote} /></span>
                </div>
              )}
            </div>
          );
        })}

        {/* Coaching footer */}
        <div className="lt-cigp__coach">
          <div className="lt-cigp__coachh">{COACHING_HEADING}</div>
          <p>{coaching}</p>
        </div>
      </div>

      <div className="lt-cigp__foot">
        <span>Generated by <b>LazyTopper</b> · lazytopper.com</span>
        <span>Marks shown match your on-screen result.</span>
      </div>
    </div>
  );
}

const CIGP_CSS = `
.lt-cigp {
  --cg-green: hsl(152, 55%, 45%); --cg-green-d: hsl(152, 55%, 30%); --cg-green-bg: hsl(152, 55%, 96%);
  --cg-navy: #15233a; --cg-ink: #1d2735; --cg-muted: #5a6573; --cg-line: #e6ebf0;
  --cg-rose: #d9534f; --cg-rose-bg: #fdeeee; --cg-amber: #e8930c; --cg-amber-bg: #fef6e8;
  --cg-grey: #9aa4b2; --cg-grey-bg: #f1f4f7;
  --cg-fd: "Fraunces", Georgia, serif; --cg-fb: "Inter", ui-sans-serif, system-ui, sans-serif;
  position: relative; background: #fff; color: var(--cg-ink); font-family: var(--cg-fb); font-size: 12.5px; line-height: 1.5;
}
.lt-cigp__head { background: var(--cg-navy); color: #fff; padding: 20px 28px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.lt-cigp__brand { display: flex; align-items: center; gap: 12px; }
.lt-cigp__logo { width: 38px; height: 38px; border-radius: 11px; background: var(--cg-green); display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 15px; color: #fff; }
.lt-cigp__nm { font-family: var(--cg-fd); font-weight: 700; font-size: 19px; display: block; line-height: 1; }
.lt-cigp__tg { font-size: 10px; color: #aab4c4; letter-spacing: 0.04em; }
.lt-cigp__meta { text-align: right; font-size: 12px; color: #cfd7e2; line-height: 1.55; display: flex; flex-direction: column; }
.lt-cigp__meta b { color: #fff; font-size: 14.5px; font-family: var(--cg-fd); }

.lt-cigp__body { padding: 22px 28px 4px; }
.lt-cigp__hero { display: flex; align-items: stretch; gap: 16px; margin-bottom: 10px; }
.lt-cigp__scorebox { background: var(--cg-green-bg); border: 1px solid hsl(152, 40%, 85%); border-radius: 14px; padding: 14px 20px; text-align: center; min-width: 140px; display: flex; flex-direction: column; justify-content: center; }
.lt-cigp__scoren { font-family: var(--cg-fd); font-size: 38px; font-weight: 700; color: var(--cg-green-d); line-height: 1; }
.lt-cigp__scoreden { font-size: 22px; color: var(--cg-muted); }
.lt-cigp__scorel { font-size: 11px; color: var(--cg-green-d); margin-top: 4px; font-weight: 600; letter-spacing: 0.03em; }
.lt-cigp__heroright { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; }
.lt-cigp__pending { background: var(--cg-grey-bg); border-left: 4px solid var(--cg-grey); border-radius: 8px; padding: 9px 14px; font-size: 12.5px; color: #566; line-height: 1.5; }
.lt-cigp__pending--clean { border-left-color: var(--cg-green); color: var(--cg-green-d); background: var(--cg-green-bg); }
.lt-cigp__pending b { color: var(--cg-navy); }
.lt-cigp__chips { display: flex; gap: 8px; flex-wrap: wrap; }
.lt-cigp__chip { font-size: 11.5px; font-weight: 600; padding: 4px 11px; border-radius: 20px; }
.lt-cigp__chip--con { background: var(--cg-rose-bg); color: var(--cg-rose); }
.lt-cigp__chip--care { background: #eef0f7; color: #5b63b0; }
.lt-cigp__chip--tech { background: #e7f0fe; color: #2459a8; }
.lt-cigp__chip--na { background: #f1f3f6; color: #4b5563; }

/* SCORECARD-MI-1 PR-2 — "Read on screen" on a phone: the hero and the header stack (the PDF
   export rasterises at 760 px, so it never reaches this rule). */
@media (max-width: 560px) {
  .lt-cigp__head { flex-direction: column; align-items: flex-start; }
  .lt-cigp__meta { text-align: left; }
  .lt-cigp__hero { flex-direction: column; }
  .lt-cigp__scorebox { min-width: 0; }
  .lt-cigp__body { padding: 18px 16px 4px; }
}
.lt-cigp__legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: 11.5px; color: var(--cg-muted); margin: 8px 0 4px; }
.lt-cigp__legend span { display: inline-flex; align-items: center; gap: 5px; }
.lt-cigp__dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.lt-cigp__dot--ok { background: var(--cg-green); }
.lt-cigp__dot--part { background: var(--cg-amber); }
.lt-cigp__dot--bad { background: var(--cg-rose); }
.lt-cigp__dot--pend { background: var(--cg-grey); }

.lt-cigp__q { border: 1px solid var(--cg-line); border-radius: 13px; padding: 14px 16px; margin-top: 12px; }
.lt-cigp__q--pending { background: var(--cg-grey-bg); border-style: dashed; }
.lt-cigp__qtop { display: flex; align-items: center; gap: 11px; margin-bottom: 9px; }
.lt-cigp__qn { width: 26px; height: 26px; border-radius: 8px; background: var(--cg-navy); color: #fff; font-weight: 700; font-size: 12px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.lt-cigp__qmeta { font-size: 11.5px; color: var(--cg-muted); }
.lt-cigp__qmk { margin-left: auto; font-weight: 700; font-size: 13px; padding: 3px 11px; border-radius: 20px; }
.lt-cigp__qmk--full { background: var(--cg-green-bg); color: var(--cg-green-d); }
.lt-cigp__qmk--part { background: var(--cg-amber-bg); color: var(--cg-amber); }
.lt-cigp__qmk--zero { background: var(--cg-rose-bg); color: var(--cg-rose); }
.lt-cigp__qmk--pend { background: var(--cg-grey-bg); color: var(--cg-grey); }
.lt-cigp__qtext { font-size: 13px; color: var(--cg-ink); margin-bottom: 11px; }

.lt-cigp__steps { display: flex; flex-direction: column; gap: 8px; }
.lt-cigp__step { border: 1px solid var(--cg-line); border-radius: 10px; padding: 10px 12px; background: #fbfcfd; }
.lt-cigp__stephead { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 5px; }
.lt-cigp__stepn { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--cg-muted); }
.lt-cigp__stbadge { font-size: 10.5px; font-weight: 700; padding: 1px 8px; border-radius: 20px; }
.lt-cigp__stbadge--ok { background: var(--cg-green-bg); color: var(--cg-green-d); }
.lt-cigp__stbadge--part { background: var(--cg-amber-bg); color: var(--cg-amber); }
.lt-cigp__stbadge--bad { background: var(--cg-rose-bg); color: var(--cg-rose); }
.lt-cigp__stbadge--na { background: #f1f3f6; color: #4b5563; }
.lt-cigp__stbadge--unk { background: #f1f3f6; color: #4b5563; }
.lt-cigp__habit { display: inline-block; max-width: 100%; white-space: normal; overflow-wrap: anywhere; font-size: 11px; font-weight: 700; padding: 2px 9px; margin: 0 0 8px; border-radius: 20px; background: #fff4e0; color: #8a5a00; }
.lt-cigp__sttag { font-size: 10.5px; font-weight: 700; padding: 1px 8px; border-radius: 20px; background: #eef0f7; color: #5b63b0; }
.lt-cigp__stmk { margin-left: auto; font-size: 11.5px; font-weight: 700; color: var(--cg-green-d); }
.lt-cigp__stmkd { color: var(--cg-rose); }
.lt-cigp__stdesc { font-size: 12.5px; font-weight: 600; color: var(--cg-ink); margin-bottom: 4px; }
.lt-cigp__stwork { font-family: var(--cg-fd); font-size: 12.5px; color: var(--cg-ink); background: #fff; border: 1px solid var(--cg-line); border-radius: 7px; padding: 6px 9px; margin-bottom: 4px; white-space: pre-wrap; word-break: break-word; }
.lt-cigp__stann { font-size: 11.5px; font-style: italic; color: var(--cg-muted); margin-bottom: 4px; }
.lt-cigp__stfix { font-size: 12px; color: var(--cg-green-d); background: var(--cg-green-bg); border-radius: 7px; padding: 6px 9px; white-space: pre-wrap; word-break: break-word; }
.lt-cigp__nosteps { font-size: 12.5px; color: var(--cg-muted); font-style: italic; }

.lt-cigp__note { margin-top: 10px; background: var(--cg-grey-bg); border-radius: 9px; padding: 9px 12px; }
.lt-cigp__notel { display: block; font-size: 10px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--cg-muted); margin-bottom: 3px; }
.lt-cigp__notet { font-size: 12.5px; color: var(--cg-ink); line-height: 1.5; }

.lt-cigp__coach { margin-top: 20px; background: linear-gradient(180deg, #fff, var(--cg-green-bg)); border: 1px solid hsl(152, 40%, 86%); border-radius: 13px; padding: 16px 18px; }
.lt-cigp__coachh { font-family: var(--cg-fd); font-weight: 600; font-size: 15px; color: var(--cg-navy); margin-bottom: 5px; }
.lt-cigp__coach p { font-size: 13px; color: #3c4654; line-height: 1.55; }
.lt-cigp__pendnote { font-size: 12.5px; color: #667; font-style: italic; }
.lt-cigp__pendnote b { color: var(--cg-navy); font-style: normal; }

.lt-cigp__foot { border-top: 1px solid var(--cg-line); margin-top: 16px; padding: 14px 28px; display: flex; justify-content: space-between; gap: 12px; font-size: 11px; color: var(--cg-grey); }
.lt-cigp__foot b { color: var(--cg-muted); }
`;

export default CheckImproveGradedPrintDoc;
