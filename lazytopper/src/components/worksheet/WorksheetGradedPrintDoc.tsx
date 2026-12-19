import { Fragment } from "react";
import {
  ANSWER_MISMATCH_COPY,
  COACHING_HEADING,
  countWithUnit,
  gradeStateCopy,
  gradeStateOf,
  isGradedQuestion,
  isQuestionNotAttempted,
  notGradedSummaryLine,
  pendingBreakdown,
} from "../../lib/mistakeDisplay";
import { paperMarksScore } from "../results/scoreTotals";
import { notFoundNotAttemptedQNumbers } from "../../lib/notFoundNotAttempted";
import { missingPageSheetLines } from "../../lib/missingPage";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "../../services/worksheetSessionStore";
import { PRINT_FIGURE_CSS, PrintQuestionFigures, type RenderSolutionFigure } from "./printFigures";
import { hasOrChoices, orChoiceLine, orOtherQuestion, orShownQuestion } from "../../lib/orChoice";

/** TS-OR-CHOICE-1: the folded "other option" of an internal choice - in the CSS ONLY of a sheet that has one (every other sheet is
 *  byte-identical). */
const GRADED_OR_CSS = `
.lt-gp__orother { margin: -4px 0 14px 34px; font-size: 12.5px; color: var(--gp-ink); }
.lt-gp__orother > summary { cursor: pointer; color: #667; }
.lt-gp__orstep { margin-top: 4px; white-space: pre-wrap; }
`;
import { MathText } from "../question/MathText";
import { BRAND_MARK_SRC } from "../../config/brandMark";
import { SECTION_LABEL as LENS_SECTION_LABEL, deriveSectionLens, stampFromPaper } from "../results/sectionTypeLens";
import {
  GRADED_SHEET_CSS,
  SheetLegend,
  SheetRef,
  SheetQuestion,
  SheetSectionTable,
  SheetSummary,
  sheetFacts,
  sheetTitle,
} from "../results/GradedSheetParts";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";

/**
 * WorksheetGradedPrintDoc — the branded GRADED answer sheet of the four BANK surfaces (Worksheet, Chapter Test, Full Mock,
 * Quick Practice), rendered for both the on-screen "Read" view and the downloadable PDF (the PDF rasterises THIS via the
 * html2canvas → jsPDF path in worksheetPdfExport.ts). Math renders through the shared <MathText> (KaTeX).
 *
 * GRADED-SHEET-V2 (owner rulings 8 Dec 2026): the layout and CSS are the ONE shared design in
 * components/results/GradedSheetParts (the Answer Checker sheet prints the same); this doc keeps only its data wiring — the
 * paper's questions, options and key, the bank's model answer, its sections (the A–E table) and its full-paper score rule.
 *
 * HONESTY (hard, §2): every number here equals the grade RESPONSE already on screen — this is a snapshot, never a re-grade.
 * A `couldNotRead` question is shown as "couldn’t read — not graded, not scored 0," never folded into a 0. No invented
 * numbers; the model answer is the worksheet's own persisted scheme; an option is marked "your choice" only from a stored
 * pick or the grader's quote of the student's working, never guessed.
 */

/** Design 4 — ONE section-label source: the A–E table's CBSE names (components/results/sectionTypeLens), used for the
 *  group headings too ("Section B · Very short"). */
const sectionHeading = (sec: string): string => (LENS_SECTION_LABEL[sec] ? `Section ${sec} · ${LENS_SECTION_LABEL[sec]}` : `Section ${sec}`);
const SECTION_ORDER = ["A", "B", "C", "D", "E"];

function formatDate(when: string | number | null | undefined): string {
  if (when === null || when === undefined || when === "") return "";
  const d = new Date(when);
  if (!Number.isFinite(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function markPill(g: WorksheetQuestionGrade, fullPaper = false): string {
  // TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, 19:59 IST) - a full paper names every unmarked row the same way.
  if (fullPaper && !isGradedQuestion(g)) return "Not marked yet";
  if (gradeStateOf(g) === "answer-mismatch") return "not marked";
  if (!isGradedQuestion(g)) return "pending";
  return `${g.marksAwarded ?? 0} / ${g.totalMarks}`;
}

/** ★★ THE OBJECTIVE (MCQ / 1-mark) RULE — CBSE awards no method marks on a 1-marker, so
 *  such a question is scored 0 or its full mark and is NEVER step-marked. A student may
 *  still have uploaded working on one; that upload exists ONLY so the mistake can be
 *  diagnosed, and it never converts into a step tally. */
function isBinaryScored(g: WorksheetQuestionGrade, q?: PersistedWorksheetQuestion): boolean {
  if (g.objective) return true;
  return Number(q?.marks) === 1 || Number(g.totalMarks) === 1;
}

/** The row as the sheet reads it: a question with an option list is an option pick (display only — `format` tells
 *  "Wrong option chosen" from "reason not recorded"; it never touches a mark or a type). */
function sheetRow(r: WorksheetQuestionGrade, q: PersistedWorksheetQuestion | undefined): WorksheetQuestionGrade {
  if (r.format || r.objective) return r;
  const format = q?.format || (Array.isArray(q?.options) && q!.options!.length >= 2 ? "MCQ" : null);
  return format ? { ...r, format } : r;
}

export interface WorksheetGradedPrintDocProps {
  /** FIGURES-ALL-SURFACES-1 PR-2 — draws a question's solution figure in "Model answer". Injected by the PDF exporter
   *  (loaded on demand); absent = no solution figures. */
  renderSolutionFigure?: RenderSolutionFigure;
  ws: PersistedWorksheet;
  response: WorksheetGradeResponse;
  name: string;
  code: string;
  /** Coaching footer line (product-voice, derived from counts — never raw model prose). */
  coaching: string;
  /** QP-GRADED-SHEET-1 — the surface word in the header ("Quick Practice"). Optional; absent ⇒
   *  "Worksheet", so the Worksheet / Chapter Test / Full Mock sheets print exactly as before. */
  kindLabel?: string;
  /** SHEET-HEADER-1 — when the answers were MARKED (the graded attempt's timestamp, ms or ISO). The
   *  header and footer print THIS date; absent or invalid ⇒ no date is printed at all (honest
   *  fallback), never the paper's own `ws.createdAt` (that is when the paper was first made). */
  gradedAt?: number | string | null;
}

/** SHEET-HEADER-1 — the header word per grading surface (the sessionRecords `surface` keys), so every
 *  caller names its own paper kind instead of falling back to the doc default "Worksheet". */
export const GRADED_SHEET_KIND = {
  worksheet: "Worksheet",
  "chapter-test": "Chapter Test",
  "full-mock": "Full Mock",
  "quick-practice": "Quick Practice",
} as const;

/** TS-BOARDSCORE-1 (owner ruling 23 Nov 2026, 19:59 IST) - the full-paper sheets (Full Mock, incl. Test Series full-length, and
 *  Chapter Test) print the total out of the paper's FULL marks, like a real CBSE result; unmarked rows read "Not marked yet".
 *  Worksheet and Quick Practice sheets print exactly as before. */
export function isFullPaperKind(kindLabel: string | null | undefined): boolean {
  return kindLabel === GRADED_SHEET_KIND["full-mock"] || kindLabel === GRADED_SHEET_KIND["chapter-test"];
}

/** The header word for a record's surface; "Worksheet" for any surface this doc does not print. */
export function gradedSheetKindFor(surface: string | null | undefined): string {
  return (GRADED_SHEET_KIND as Record<string, string>)[String(surface ?? "")] ?? GRADED_SHEET_KIND.worksheet;
}

export function WorksheetGradedPrintDoc({ ws, response, name, code, coaching, renderSolutionFigure, kindLabel = "Worksheet", gradedAt }: WorksheetGradedPrintDocProps) {
  const markedOn = formatDate(gradedAt);
  const fullPaper = isFullPaperKind(kindLabel);
  const paperScore = fullPaper ? paperMarksScore(response) : null;
  // LIVE-FIX-1 #5 - Chapter Test / Full Mock only (the rule never sets the flag elsewhere).
  const notFoundQs = fullPaper ? notFoundNotAttemptedQNumbers(response.results) : [];
  // SCORECARD-HONEST-1 R5 (cofounder call) - the header counts only questions with an ANSWER FOUND: a graded question whose whole
  // loss is "not attempted" (left blank, not found, revealed - an unanswered objective question included) is not one, on every kind.
  const notAnsweredQs = response.results.filter((r) => isQuestionNotAttempted(r)).map((r) => r.qNumber);
  const blankQs = notAnsweredQs.filter((n) => !notFoundQs.includes(n));
  const byNumber = new Map<number, PersistedWorksheetQuestion>(
    ws.questions.map((q) => [q.qNumber, q]),
  );
  const rows = response.results.map((r) => sheetRow(r, byNumber.get(r.qNumber)));
  // GRADED-SHEET-V2 — the A–E table, from KNOWN sections only: a row's own stamp, else the bank row's section. A live
  // Chapter Test's paper `section` is a marks-band SLOT, never the bank's, so it is not a fallback there (a restored one is
  // rebuilt from the bank rows themselves, `qp:` ids, whose section IS the bank's).
  const slotOnly = kindLabel === GRADED_SHEET_KIND["chapter-test"] && !String(ws.worksheetId ?? "").startsWith("qp:");
  const sectionLens = deriveSectionLens(stampFromPaper({ ...response, results: rows }, ws.questions, { blueprintFallback: !slotOnly }));
  // notGraded (owner-approved 2026-10-05) — never called an unreadable page, never "all read".
  const { unread: unreadCount, mismatch: mismatchCount, notGraded: notGradedCount, notFound: notFoundCount } = pendingBreakdown(
    response.results,
    Number(response.pendingCount) || 0,
  );

  // Group the per-question results by their worksheet section, A→E then other.
  const groups = new Map<string, WorksheetQuestionGrade[]>();
  for (const r of rows) {
    const sec = String(byNumber.get(r.qNumber)?.section || "").toUpperCase();
    const key = SECTION_ORDER.includes(sec) ? sec : "?";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  const orderedSecs = [...SECTION_ORDER.filter((s) => groups.has(s)), ...(groups.has("?") ? ["?"] : [])];

  const status =
    unreadCount > 0 || mismatchCount > 0 || notGradedCount > 0 || notFoundCount > 0 ? (
      <>
        {notFoundCount > 0 && (
          <div className="lt-gp__pending" data-grade-state="not-found">
            <b>{notFoundCount} {notFoundCount === 1 ? "question" : "questions"} not answered</b> on the pages you
            uploaded. <b>Not</b> graded and <b>not</b> scored 0.{unreadCount > 0 ? null : <> {kindLabel} is worth {response.worksheetTotalMarks} marks in total.</>}
          </div>
        )}
        {unreadCount > 0 && (
          <div className="lt-gp__pending">
            <b>{unreadCount} {unreadCount === 1 ? "question" : "questions"} pending</b> —
            couldn’t be read clearly. <b>Not</b> graded and <b>not</b> scored 0. {kindLabel} is worth {response.worksheetTotalMarks} marks in total.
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
      </>
    ) : (
      <div className="lt-gp__pending lt-gp__pending--clean">
        {notAnsweredQs.length > 0 ? (
          // Review (#2003) + SCORECARD-HONEST-1 R5: a paper with questions NOT ANSWERED (not found on the pages, or left blank) never
          // claims "All N read and graded" - it counts only the questions with an answer found, and names the rest.
          <>
            {countWithUnit(Math.max(0, response.gradedCount - notAnsweredQs.length), "answered question")} read and graded ·{" "}
            {[
              notFoundQs.length > 0 ? `${notFoundQs.length} not found on your pages` : null,
              blankQs.length > 0 ? `${blankQs.length} not attempted` : null,
            ].filter(Boolean).join(" · ")}{" "}
            (scored 0)
          </>
        ) : (
          <>All {response.gradedCount} question{response.gradedCount === 1 ? "" : "s"} read and graded.</>
        )}
      </div>
    );

  return (
    <div className="lt-gp">
      <style>{GRADED_SHEET_CSS + PRINT_FIGURE_CSS + (hasOrChoices(ws.questions) ? GRADED_OR_CSS : "")}</style>

      <div className="lt-gp__head">
        <div className="lt-gp__brand">
          <img className="lt-gp__logo" src={BRAND_MARK_SRC} alt="" aria-hidden="true" />
          <span>
            <span className="lt-gp__nm">LazyTopper</span>
            <span className="lt-gp__tg">{ws.grade === "12" ? "CBSE · CLASS 12 · GRADED ANSWER SHEET" : "CBSE · CLASS 10 · GRADED ANSWER SHEET"}</span>
          </span>
        </div>
        <div className="lt-gp__meta">
          <b>{sheetTitle(name, ws.title || kindLabel, code)}</b>
          <SheetRef code={code} />
          <span>
            {kindLabel} · {ws.questions.length} question{ws.questions.length === 1 ? "" : "s"} · {ws.totalMarks} marks
          </span>
          {markedOn ? <span data-graded-date="">Marked {markedOn}</span> : null}
        </div>
      </div>

      <div className="lt-gp__body">
        <SheetSummary
          awarded={response.gradedMarksAwarded}
          total={paperScore ? paperScore.total : response.gradedMarksTotal}
          scoreLabel={paperScore ? "MARKS" : "MARKS GRADED"}
          notes={
            <>
              {paperScore?.notMarked && (
                <div className="lt-gp__notmarked" data-testid="gp-not-marked">
                  {paperScore.notMarked.line}
                </div>
              )}
              {/* MISSING-PAGE-1 (owner rulings A) - the summary lines, NO instruction or button (a printed sheet cannot upload):
                  "Q23, Q34 · Not attempted · 0 — no answer found on your pages" / "Q31 · Not graded — page could not be read". */}
              {missingPageSheetLines(response).map((line) => (
                <div key={line} className="lt-gp__notmarked" data-testid="gp-missing-page-line">
                  {line}
                </div>
              ))}
            </>
          }
          status={status}
          facts={sheetFacts(rows.map((r) => ({ ...r, binary: isBinaryScored(r, byNumber.get(r.qNumber)) })))}
          rows={rows}
          coaching={{ heading: COACHING_HEADING, text: coaching }}
        />

        <SheetSectionTable lens={sectionLens} />
        <SheetLegend />

        {/* Per-question blocks by section */}
        {orderedSecs.map((sec) => (
          <div key={sec} className="lt-gp__qsec">
            <div className="lt-gp__qsech">{sec === "?" ? "Other questions" : sectionHeading(sec)}</div>
            {groups.get(sec)!.map((r) => {
              // TS-OR-CHOICE-1: an internal choice shows the option that was GRADED (its text and model solution); the other is
              // below it, folded. A question without one: q unchanged.
              const q = orShownQuestion(byNumber.get(r.qNumber), r) ?? undefined;
              const other = orOtherQuestion(byNumber.get(r.qNumber), r);
              const orLine = orChoiceLine(r);
              const graded = isGradedQuestion(r);
              const state = gradeStateOf(r);
              return (
                <Fragment key={r.qNumber}>
                <SheetQuestion
                  qNumber={r.qNumber}
                  meta={q ? `${q.marks} mark${q.marks === 1 ? "" : "s"}${orLine ? ` · ${orLine}` : ""}` : ""}
                  pill={markPill(r, fullPaper && !graded)}
                  grade={r}
                  questionText={q?.questionText}
                  figures={q ? <PrintQuestionFigures questionId={q.id} /> : null}
                  options={q?.options}
                  answerKey={q?.answer}
                  binary={isBinaryScored(r, q)}
                  noStepsLine={null}
                  fallbackNote="Graded against the marking scheme."
                  model={
                    graded
                      ? {
                          steps: (q?.solutionSteps ?? []).filter(Boolean),
                          finalAnswer: q?.finalAnswer || q?.answer || "",
                          figure: q ? renderSolutionFigure?.(q.id) : null,
                        }
                      : null
                  }
                  pendingNote={
                    <div className="lt-gp__pendnote" data-grade-state={state}>
                      ⚠ {gradeStateCopy(r)} — <b>not graded, not scored 0</b>
                      {/* MISSING-PAGE-1: a printed sheet carries no instruction (it cannot upload). */}.
                    </div>
                  }
                />
                {other ? (
                  <details className="lt-gp__orother" data-testid="gp-or-other">
                    <summary>The other option (OR) and its model solution</summary>
                    <div className="lt-gp__qtext"><MathText text={other.questionText} /></div>
                    <PrintQuestionFigures questionId={other.id} />
                    {(other.solutionSteps ?? []).filter(Boolean).map((st, si) => (
                      <div key={si} className="lt-gp__orstep"><MathText text={st} /></div>
                    ))}
                    {other.finalAnswer || other.answer ? (
                      <div className="lt-gp__orstep">Answer: <MathText text={String(other.finalAnswer || other.answer)} /></div>
                    ) : null}
                  </details>
                ) : null}
                </Fragment>
              );
            })}
          </div>
        ))}

      </div>
    </div>
  );
}

export default WorksheetGradedPrintDoc;
