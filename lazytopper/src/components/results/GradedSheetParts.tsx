import type { ReactNode } from "react";
import { isRecordKey, paperNameWithoutCode } from "../../lib/paperName";
import { attemptedMarksLine, attemptedMarksOf, scorePercentLabel } from "../../lib/scorePercent";
import { REVEALED_SHEET_LINE, isAwaitingUploadRow } from "../../lib/revealAnswerCopy";
import { MathText } from "../question/MathText";
import { StepAnnotation } from "./StepAnnotation";
import { RubricBlock, WithdrawnWorkBlock } from "./GradeStateParts";
import type { SectionLens } from "./sectionTypeLens";
import { sheetObjective, type SheetObjective } from "../../lib/gradedSheetObjective";
import {
  MISTAKE_TYPE_LABEL,
  NOT_ATTEMPTED,
  UNTYPED_MARKS_LABEL,
  countWithUnit,
  effectivePaperCounts,
  effectiveStepStatus,
  groupRows,
  effectiveTypeCounts,
  isGradedQuestion,
  isHabitOnlyQuestion,
  isOptionOnlyQuestion,
  isQuestionNotAttempted,
  marksGroupRows,
  marksWithUnit,
  mistakeGroupOf,
  mistakeTypeLabel,
  paperMarksLost,
  questionChipText,
  questionChipType,
  splitWithdrawnSteps,
  stepAnnotationText,
  stepDisplay,
  stepShowsType,
  type GradedQuestionLike,
} from "../../lib/mistakeDisplay";
import { LEFT_INCOMPLETE_HINT, leftIncompleteLine } from "../../lib/leftIncompleteCopy";
import type { CheckSolutionAnnotatedStep } from "../../ai/aiClient";

/**
 * GRADED-SHEET-V2 (owner rulings 8 Dec 2026) - the ONE graded-sheet design, shared by BOTH print docs:
 * WorksheetGradedPrintDoc (Worksheet, Chapter Test, Full Mock, Quick Practice) and CheckImproveGradedPrintDoc (Answer Checker
 * single + multi, and Important Questions' "My results"). Each doc keeps its own data wiring and passes plain view data here;
 * the structure and the CSS are this file's, so the seven surfaces print the same sheet:
 *   score summary first -> section A-E table (bank papers only) -> per question: a header with the marks, the question in a
 *   shaded box (with every option marked "your choice" / "correct answer" on an objective question), one row per step with
 *   a marks column and its mistake category, "Your answer" quoted then the examiner's comment, a green "Correct answer"
 *   wherever marks were lost, the model answer (bank rows), and the teacher's note.
 *
 * HONESTY (hard): every number is the grade already on screen - a snapshot, never a re-grade. Nothing here computes a mark;
 * per-step marks are the grader's own, and an objective question shows its 0-or-full mark only (CBSE: no method marks).
 * Every class is .lt-gp__* so the PDF exporter keeps whole lines together at a page cut (worksheetPdfExport ATOM_SELECTOR).
 */

/** GRADED-SHEET-V2 (owner ruling 8 Dec 2026) - the per-question tag for a wrong MCQ / Assertion-Reason pick with no working:
 *  what happened, never "reason not recorded". Display copy only. Kept HERE, not in lib/mistakeDisplay (which the entry chunk
 *  loads), so the PERF-3 entry chunk is byte-unchanged; it sits beside OPTION_ONLY_LABEL's meaning. */
export const WRONG_OPTION_LABEL = "Wrong option chosen";

export type SheetTone = "full" | "part" | "zero" | "pend";

/** Render a mark without inventing precision: 2 stays 2, 0.5 stays 0.5 (half-marks are real in CBSE step marking). */
export function formatMark(n: unknown): string {
  const v = Number(n);
  if (!Number.isFinite(v)) return "0";
  return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(2)));
}

export function sheetToneOf(q: GradedQuestionLike): SheetTone {
  if (!isGradedQuestion(q)) return "pend";
  const awarded = Number(q.marksAwarded) || 0;
  const total = Number(q.totalMarks) || 0;
  if (total > 0 && awarded >= total) return "full";
  if (awarded <= 0) return "zero";
  return "part";
}

/** A wrong MCQ / Assertion-Reason pick with no working: graded, lost its mark, attempted. */
export function isWrongOptionOnly(q: GradedQuestionLike): boolean {
  if (!isGradedQuestion(q) || !isOptionOnlyQuestion(q)) return false;
  if ((Number(q.marksAwarded) || 0) >= (Number(q.totalMarks) || 0)) return false;
  return !isQuestionNotAttempted(q);
}

/** The per-question tag: the ONE chip picker (screen and PDF name the same type), a kept-mark habit, or - on a wrong option
 *  pick with no working - "Wrong option chosen". Null on a question that lost nothing (owner ruling). */
export function sheetQuestionTag(q: GradedQuestionLike): { label: string; cls: string } | null {
  const label = questionChipText(q);
  const group = mistakeGroupOf(questionChipType(q));
  if (label && group) return { label, cls: isHabitOnlyQuestion(q) ? "habit" : group.cls };
  if (isWrongOptionOnly(q)) return { label: WRONG_OPTION_LABEL, cls: "na" };
  return null;
}

// Owner ruling (9 Dec 2026): pure name helpers live in a tiny module so a page that only needs them (SurfaceHistory) does not
// pull this sheet's components into its first load.
export { isRecordKey, paperNameWithoutCode };

export function sheetTitle(name: unknown, fallback: string, code?: string | null): string {
  const n = paperNameWithoutCode(name, code);
  return n && !isRecordKey(n) ? n : fallback;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** A header line with the product name taken out where the tag line already says it ("Real Numbers · Answer Checker" →
 *  "Real Numbers"; "Answer Checker · 3 marks" → "3 marks"), so the product is named ONCE. Empty when nothing else is left. */
export function withoutProduct(text: unknown, product: string): string {
  // "Important Questions" also matches its singular ("… · Important question").
  const p = `${escapeRe(product.trim().replace(/s$/i, ""))}s?`;
  if (new RegExp(`^\\s*${p}(?:\\s+paper)?\\s*$`, "i").test(String(text ?? ""))) return "";
  return String(text ?? "")
    .replace(new RegExp(`^\\s*${p}(?:\\s+paper)?\\s*·\\s*`, "i"), "")
    .replace(new RegExp(`\\s*·\\s*${p}(?:\\s+paper)?\\s*$`, "i"), "")
    .trim();
}

/** The small, de-emphasised paper reference under the title (owner R1: paper codes stay as a reference, never the title). */
export function SheetRef({ code }: { code: string | null | undefined }) {
  const c = String(code ?? "").trim();
  return c ? <span className="lt-gp__ref" data-testid="gp-ref">Ref {c}</span> : null;
}

/** GRADED-SHEET-V2 (owner ruling 9 Dec 21:07) — a question the student did not answer (blank, or not found on a full upload):
 *  graded 0, never a mistake. The sheet labels it and still teaches the model answer. Display only. */
export function isNotAnswered(q: GradedQuestionLike & { notFoundOnPages?: unknown }): boolean {
  return isGradedQuestion(q) && (Number(q.marksAwarded) || 0) <= 0 && (isQuestionNotAttempted(q) || isFoundMissing(q));
}

/** LIVE-FIX-1 — a Chapter Test / Full Mock question with NO answer on a full upload: graded 0 (client flag `notFoundOnPages`). */
export function isFoundMissing(q: { notFoundOnPages?: unknown }): boolean {
  return q.notFoundOnPages === true;
}

/** The honest line under a question the student did not answer. */
export function notAnsweredLine(q: { notFoundOnPages?: unknown; revealedAnswer?: unknown }): string {
  // REVEAL-ANSWER-1 — the student chose to see the answer: final, not attempted, never a mistake.
  if (q.revealedAnswer === true) return REVEALED_SHEET_LINE;
  return isFoundMissing(q) ? "Not found on the pages you uploaded — not counted as a mistake." : NOT_ATTEMPTED.note;
}

/* ── summary ─────────────────────────────────────────────────────────────── */

export interface SheetFact {
  label: string;
  value: string;
}

/** The facts under the score: full-mark questions, and the objective / written split when the paper has both. */
export function sheetFacts(rows: ReadonlyArray<GradedQuestionLike & { binary?: boolean }>): SheetFact[] {
  const graded = rows.filter((r) => isGradedQuestion(r));
  if (graded.length === 0) return [];
  const facts: SheetFact[] = [];
  const full = graded.filter((r) => sheetToneOf(r) === "full").length;
  facts.push({ label: "Questions with full marks", value: `${full} of ${graded.length}` });
  const obj = graded.filter((r) => r.binary);
  const wr = graded.filter((r) => !r.binary);
  if (obj.length > 0 && wr.length > 0) {
    const sum = (xs: typeof graded, k: "marksAwarded" | "totalMarks") => formatMark(xs.reduce((s, r) => s + (Number(r[k]) || 0), 0));
    facts.push({ label: `Objective (${countWithUnit(obj.length, "question")})`, value: `${sum(obj, "marksAwarded")} / ${sum(obj, "totalMarks")}` });
    facts.push({ label: `Written answers (${countWithUnit(wr.length, "question")})`, value: `${sum(wr, "marksAwarded")} / ${sum(wr, "totalMarks")}` });
  }
  return facts;
}

/** The step-type names inside a group chip ("Knowledge gap · 2 marks (Concept gap)"), so a student can map the summary's
 *  groups to the type on each step. Only types that occur; nothing when the group has one type and it is that one. */
function TypeNames({ parts }: { parts: ReadonlyArray<readonly [string, number]> }) {
  const names = parts.filter(([, n]) => n > 0).map(([l]) => l);
  return names.length > 0 ? <span className="lt-gp__chipsub"> ({names.join(", ")})</span> : null;
}

/** "Where your marks were lost": marks per group on a v2 paper (with option-only picks named), else counts. */
export function SheetLossChips({ rows }: { rows: ReadonlyArray<GradedQuestionLike> }) {
  const pm = paperMarksLost(rows);
  if (pm) {
    if (!(pm.lost > 0)) return null;
    const optionOnly = pm.optionOnly ?? 0;
    const untyped = Math.round((pm.byType.untyped - optionOnly) * 100) / 100;
    return (
      <div className="lt-gp__chips" data-testid="gp-marks-chips">
        {marksGroupRows(pm.byType)
          .filter((r) => r.marks > 0)
          .map(({ group, marks }) => (
            <span key={group.key} className={`lt-gp__chip lt-gp__chip--${group.cls}`} data-group={group.key} data-marks={marks}>
              {group.label} · {marksWithUnit(marks)}
              <TypeNames parts={group.types.map((t) => [MISTAKE_TYPE_LABEL[t], pm.byType[t]] as const)} />
            </span>
          ))}
        {pm.byType.unattempted > 0 && (
          <span className="lt-gp__chip lt-gp__chip--na" data-group="not-attempted" data-marks={pm.byType.unattempted}>
            {NOT_ATTEMPTED.label} · {marksWithUnit(pm.byType.unattempted)}
          </span>
        )}
        {(pm.incomplete ?? 0) > 0 && (
          <span className="lt-gp__chip lt-gp__chip--na" data-group="left-incomplete" data-marks={pm.incomplete} title={LEFT_INCOMPLETE_HINT}>
            {leftIncompleteLine(pm.incomplete ?? 0)}
          </span>
        )}
        {optionOnly > 0 && (
          <span className="lt-gp__chip lt-gp__chip--na" data-group="option-only" data-marks={optionOnly}>
            {WRONG_OPTION_LABEL} · {marksWithUnit(optionOnly)}
          </span>
        )}
        {untyped > 0 && (
          <span className="lt-gp__chip lt-gp__chip--na" data-group="untyped" data-marks={untyped}>
            {UNTYPED_MARKS_LABEL} · {marksWithUnit(untyped)}
          </span>
        )}
      </div>
    );
  }
  const groupChips = groupRows(effectivePaperCounts(rows)).filter((r) => r.count > 0);
  const notAttempted = rows.filter((q) => isQuestionNotAttempted(q)).length;
  if (groupChips.length === 0 && notAttempted === 0) return null;
  return (
    <div className="lt-gp__chips">
      {groupChips.map(({ group, count }) => (
        <span key={group.key} className={`lt-gp__chip lt-gp__chip--${group.cls}`} data-group={group.key}>
          {group.label} · {countWithUnit(count)}
          <TypeNames parts={group.types.map((t) => [MISTAKE_TYPE_LABEL[t], rows.reduce((n, q) => n + effectiveTypeCounts(q)[t], 0)] as const)} />
        </span>
      ))}
      {notAttempted > 0 && (
        <span className="lt-gp__chip lt-gp__chip--na">
          {NOT_ATTEMPTED.label} · {countWithUnit(notAttempted, "question")}
        </span>
      )}
    </div>
  );
}

/** The coaching line with option-only losses named for what they are. `coachingLine` (lib/mistakeDisplay, entry chunk — not
 *  edited) says "N marks lost, reason not recorded." for EVERY untyped loss; on a paper whose untyped loss is (partly) wrong
 *  option picks, that sentence is split here: "N marks lost to a wrong option." and only the rest stays "reason not recorded". */
export function sheetCoachingText(coaching: string, rows: ReadonlyArray<GradedQuestionLike>): string {
  const pm = paperMarksLost(rows);
  const optionOnly = pm?.optionOnly ?? 0;
  if (!pm || !(optionOnly > 0)) return coaching;
  const sentence = `${marksWithUnit(pm.byType.untyped)} lost, reason not recorded.`;
  if (!coaching.includes(sentence)) return coaching;
  const rest = Math.round((pm.byType.untyped - optionOnly) * 100) / 100;
  const wrong = `${marksWithUnit(optionOnly)} lost to a wrong option.`;
  return coaching.replace(sentence, rest > 0 ? `${wrong} ${marksWithUnit(rest)} lost, reason not recorded.` : wrong);
}

/** SCORE-PCT-1 — the attempted marks of a sheet's rows: the marked questions' marks, minus the not-attempted marks (the v2
 *  marks split's "not attempted"; a count-only paper: the whole marks of each question not answered / revealed). */
export function sheetAttemptedMarks(rows: ReadonlyArray<GradedQuestionLike & { revealedAnswer?: unknown; notFoundOnPages?: unknown }>) {
  const graded = rows.filter((r) => isGradedQuestion(r));
  const sum = (xs: typeof graded, k: "marksAwarded" | "totalMarks") => xs.reduce((n, r) => n + (Number(r[k]) || 0), 0);
  const pm = paperMarksLost(graded);
  const notAttempted = pm
    ? pm.byType.unattempted
    : sum(graded.filter((r) => r.revealedAnswer === true || isNotAnswered(r)), "totalMarks");
  const pending = sum(rows.filter((r) => !isGradedQuestion(r)), "totalMarks");
  // DURABLE-RESULTS-1 (review nit of #2008): "awaiting your sheet" only when a written answer really was never uploaded.
  const awaitingSheet = rows.some((r) => isAwaitingUploadRow(r));
  return attemptedMarksOf({ scored: sum(graded, "marksAwarded"), markedTotal: sum(graded, "totalMarks"), notAttempted, pending, questions: rows.length, awaitingSheet });
}

/** The score summary that opens every sheet. `notes` sit under the score; `status` is the read/pending lines. */
export function SheetSummary(props: {
  awarded: number;
  total: number;
  scoreLabel: string;
  notes?: ReactNode;
  status: ReactNode;
  facts: ReadonlyArray<SheetFact>;
  rows: ReadonlyArray<GradedQuestionLike>;
  /** "What to work on next" — on page 1, in the summary (design 5). */
  coaching?: { heading: string; text: string } | null;
}) {
  const { awarded, total, scoreLabel, notes, status, facts, rows, coaching } = props;
  const coachText = coaching ? sheetCoachingText(coaching.text, rows) : "";
  // SCORE-PCT-1 (owner ruling 10 Dec 2026): the % never reads wrong next to the score (1 / 80 -> 1.3%, not 1%), and a paper
  // with marks not attempted says what was scored on the marks that WERE attempted. One rule with the on-screen scorecard.
  const pct = scorePercentLabel(awarded, total);
  const attemptedLine = attemptedMarksLine(sheetAttemptedMarks(rows));
  return (
    <div className="lt-gp__summary" data-testid="gp-summary">
      <div className="lt-gp__hero">
        <div className="lt-gp__scorebox">
          <div className="lt-gp__scoren">
            {formatMark(awarded)}
            <span className="lt-gp__scoreden"> / {formatMark(total)}</span>
          </div>
          <div className="lt-gp__scorel">{scoreLabel}</div>
          {pct !== null && <div className="lt-gp__scorepct" data-testid="gp-score-pct">{pct}</div>}
          {attemptedLine && <div className="lt-gp__attempted" data-testid="gp-attempted">{attemptedLine}</div>}
          {notes}
        </div>
        <div className="lt-gp__heroright">
          {status}
          {facts.length > 0 && (
            <table className="lt-gp__facts">
              <tbody>
                {facts.map((f) => (
                  <tr key={f.label} className="lt-gp__fact">
                    <th scope="row">{f.label}</th>
                    <td>{f.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <SheetLossChips rows={rows} />
        </div>
      </div>
      {coaching && coachText.trim() ? <SheetCoaching heading={coaching.heading} text={coachText} /> : null}
    </div>
  );
}

/** Section A-E: Scored / Out of / Lost. Rendered only from a lens built on KNOWN sections (bank rows); never guessed. */
export function SheetSectionTable({ lens }: { lens: SectionLens | null | undefined }) {
  if (!lens || lens.rows.length === 0) return null;
  return (
    <div className="lt-gp__sec" data-testid="gp-section-table">
      <div className="lt-gp__blk lt-gp__seclbl">Marks by section</div>
      <table className="lt-gp__sectab">
        <thead>
          <tr className="lt-gp__secrow">
            <th scope="col">Section</th>
            <th scope="col">Scored</th>
            <th scope="col">Out of</th>
            <th scope="col">Lost</th>
          </tr>
        </thead>
        <tbody>
          {lens.rows.map((r) => (
            <tr key={r.section} className="lt-gp__secrow" data-section={r.section}>
              <th scope="row">{r.label}</th>
              <td>{formatMark(r.awarded)}</td>
              <td>{formatMark(r.total)}</td>
              <td className={r.lost > 0 ? "lt-gp__lost" : undefined}>{formatMark(r.lost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {lens.note && <div className="lt-gp__secnote">{lens.note}</div>}
    </div>
  );
}

export function SheetLegend() {
  return (
    <div className="lt-gp__legend">
      <span className="lt-gp__key lt-gp__key--full">✓ full marks</span>
      <span className="lt-gp__key lt-gp__key--part">½ part marks</span>
      <span className="lt-gp__key lt-gp__key--zero">× no marks</span>
      <span className="lt-gp__key lt-gp__key--pend">– not marked yet</span>
      <span className="lt-gp__legendt">Each step shows what you wrote, the examiner&rsquo;s comment, and the correct answer where marks were lost.</span>
    </div>
  );
}

/* ── one question ────────────────────────────────────────────────────────── */

export interface SheetQuestionGrade extends GradedQuestionLike {
  annotatedSteps?: CheckSolutionAnnotatedStep[] | null;
  teacherNote?: string | null;
  rubric?: unknown;
  pickedOption?: unknown;
  notFoundOnPages?: unknown;
  /** REVEAL-ANSWER-1 — the student chose to see the answer (Not attempted · 0, final). */
  revealedAnswer?: unknown;
  /** AC-SOLUTION-1 — the step-marked solution the Answer Checker's scheme writer produced for this question (the on-screen
   *  "See the full solution"). Display only; absent on bank surfaces and on older records. */
  modelSolution?: { steps?: ReadonlyArray<{ description?: string; working?: string; marks?: number }> | null; totalMarks?: number } | null;
}

/** The generated solution's usable steps (a step with no words is dropped; nothing is invented). */
function solutionSteps(g: SheetQuestionGrade) {
  return (Array.isArray(g.modelSolution?.steps) ? g.modelSolution!.steps! : []).filter(
    (x) => x && (String(x.working ?? "").trim() || String(x.description ?? "").trim()),
  );
}

export interface SheetQuestionProps {
  /** The number on the header chip ("3"), or null for a single-question sheet. */
  qNumber: number | string | null;
  /** "3 marks · Section C" */
  meta: string;
  /** The marks pill text ("2 / 3", "pending", "Not marked yet"). */
  pill: string;
  grade: SheetQuestionGrade;
  questionText?: string | null;
  figures?: ReactNode;
  /** The bank row's options and key (absent on an Answer Checker question: nothing is invented). */
  options?: ReadonlyArray<string> | null;
  answerKey?: string | null;
  /** 0-or-full by CBSE rule (MCQ / 1-mark): no step marks are printed. */
  binary: boolean;
  /** The bank's model answer (bank rows only). */
  model?: { steps: ReadonlyArray<string>; finalAnswer?: string | null; figure?: ReactNode } | null;
  /** A written answer the grader returned no steps for: the line printed (null = none), and the note printed when the
   *  grade carries no teacher note (absent = none). Each doc keeps its own long-standing copy. */
  noStepsLine?: string | null;
  fallbackNote?: string;
  /** For a row that was not graded: the doc's own honest line (a .lt-gp__pendnote element carrying its data-grade-state). */
  pendingNote?: ReactNode;
}

function StepTypeTag({ step, grade }: { step: CheckSolutionAnnotatedStep; grade: SheetQuestionGrade }) {
  const label = stepShowsType(step, grade) ? mistakeTypeLabel(step.mistakeType) : null;
  return label ? <span className="lt-gp__sttag" data-step-type={step.mistakeType ?? ""}>{label}</span> : null;
}

function stepAvailable(s: CheckSolutionAnnotatedStep): number | null {
  const avail = Number(s.marksAvailable);
  if (Number.isFinite(avail) && avail > 0) return avail;
  const a = Number(s.marksAwarded) || 0;
  const d = Number(s.marksDeducted) || 0;
  return a + d > 0 ? a + d : null;
}

/** A step lost marks: its effective state is partial / lost, or it earned less than it could. */
function stepLostMarks(s: CheckSolutionAnnotatedStep): boolean {
  const k = stepDisplay(effectiveStepStatus(s), s.mistakeType).kind;
  if (k === "partial" || k === "lost") return true;
  if (k === "correct") return (Number(s.marksDeducted) || 0) > 0;
  return k === "not-attempted";
}

/** An objective question's 0-or-full verdict, drawn on its answer row in place of a step mark (CBSE: no method marks). */
interface Verdict {
  correct: boolean;
  marks: string;
  /** The stored pick, as printed ("(c)" when it is one of the options, else the stored text). */
  pick: string;
  /** Not answered (blank / not found on a full upload): "Not attempted", never "Not correct". */
  notAnswered?: boolean;
}

function VerdictBadge({ v }: { v: Verdict }) {
  if (v.notAnswered) return <span className="lt-gp__bin lt-gp__bin--na">{NOT_ATTEMPTED.label}</span>;
  return <span className={`lt-gp__bin lt-gp__bin--${v.correct ? "yes" : "no"}`}>{v.correct ? "Correct" : "Not correct"}</span>;
}

function PickLine({ pick }: { pick: string }) {
  return pick ? (
    <div className="lt-gp__pick" data-testid="gp-picked">
      <span className="lt-gp__lbl">Your answer:</span> <span className="lt-gp__quote">“<MathText text={pick} />”</span>
    </div>
  ) : null;
}

function StepRow({ s, grade, marks, verdict }: { s: CheckSolutionAnnotatedStep; grade: SheetQuestionGrade; marks: boolean; verdict?: Verdict }) {
  const sd = stepDisplay(effectiveStepStatus(s), s.mistakeType);
  const rawAvail = stepAvailable(s);
  // A legacy partial / lost step that records no deduction and no `marksAvailable` cannot say what it could earn: an empty
  // cell, never "0.5/0.5" beside "Partial".
  const avail = rawAvail !== null && (sd.kind === "partial" || sd.kind === "lost") && rawAvail <= (Number(s.marksAwarded) || 0) ? null : rawAvail;
  const lost = verdict ? !verdict.correct || stepLostMarks(s) : stepLostMarks(s);
  const tone = verdict ? (verdict.correct ? "ok" : "bad") : sd.tone;
  return (
    <div className={`lt-gp__srow lt-gp__srow--${tone}`} data-step={s.stepNumber} {...(verdict ? { "data-testid": "gp-objective-row" } : {})}>
      <div className="lt-gp__sbody">
        <div className="lt-gp__stphead">
          <span className="lt-gp__stepn">
            {verdict ? "Answer" : `Step ${s.stepNumber}`}
            {s.part ? ` (${s.part})` : ""}
          </span>
          {verdict ? <VerdictBadge v={verdict} /> : <span className={`lt-gp__stbadge lt-gp__stbadge--${sd.tone}`}>{sd.label}</span>}
          <StepTypeTag step={s} grade={grade} />
        </div>
        {verdict && !s.studentWork && <PickLine pick={verdict.pick} />}
        {s.description && (
          <div className="lt-gp__stdesc"><MathText text={s.description} /></div>
        )}
        {s.studentWork && (
          <div className="lt-gp__stwork">
            <span className="lt-gp__lbl">Your answer:</span> <span className="lt-gp__quote">“<MathText text={s.studentWork} />”</span>
          </div>
        )}
        {s.teacherAnnotation && (
          <StepAnnotation tone={sd.tone} consequentialOf={s.consequentialOf} className="lt-gp__stann"><MathText text={stepAnnotationText(s)} /></StepAnnotation>
        )}
        {lost && s.correctedWorking && (
          <div className="lt-gp__stfix" data-testid="gp-correct-answer">
            <span className="lt-gp__lbl lt-gp__lbl--fix">Correct answer:</span> <MathText text={s.correctedWorking} />
          </div>
        )}
      </div>
      <div className={`lt-gp__smk lt-gp__smk--${tone}`}>
        {/* A not-attempted, crossed-out or unknown step carries no mark here (never a deduction): the question's total says it. */}
        {verdict ? verdict.marks : marks && sd.showDeduction && avail !== null ? `${formatMark(s.marksAwarded)}/${formatMark(avail)}` : ""}
      </div>
    </div>
  );
}

function OptionList({ obj }: { obj: SheetObjective }) {
  return (
    <ol className="lt-gp__opts" data-testid="gp-options">
      {obj.options.map((o) => (
        <li key={o.letter} className={`lt-gp__opt${o.correct ? " lt-gp__opt--key" : ""}${o.chosen ? " lt-gp__opt--pick" : ""}`} data-option={o.letter}>
          <span className="lt-gp__optl">({o.letter})</span> <MathText text={o.text} />
          {o.correct && <span className="lt-gp__optkey" data-testid="gp-option-correct"> ✓ correct answer</span>}
          {o.chosen && <span className="lt-gp__optpick" data-testid="gp-option-chosen"> ← your choice</span>}
        </li>
      ))}
    </ol>
  );
}

/** One question of a graded sheet (graded or not). */
export function SheetQuestion(props: SheetQuestionProps) {
  const { qNumber, meta, pill, grade, questionText, figures, options, answerKey, binary, model, pendingNote } = props;
  const noStepsLine = props.noStepsLine === undefined ? "No step-level annotation was returned for this answer." : props.noStepsLine;
  const graded = isGradedQuestion(grade);
  const tone = sheetToneOf(grade);
  const notAnswered = isNotAnswered(grade);
  const tag = graded && !notAnswered ? sheetQuestionTag(grade) : null;
  const { marked: steps, withdrawn } = splitWithdrawnSteps<CheckSolutionAnnotatedStep>((grade.annotatedSteps ?? []).filter(Boolean));
  const pickedText = typeof grade.pickedOption === "string" ? grade.pickedOption.trim() : "";
  const obj = sheetObjective({
    options,
    // A question still waiting for a page (not graded) shows its options but not the key: the answer is not handed over
    // before the re-upload it asks for. Every graded question — a blank one included — shows the key.
    answerKey: graded ? answerKey : null,
    pickedOption: pickedText,
    steps,
    scored: graded ? (Number(grade.marksAwarded) || 0) > 0 : null,
  });
  const header = (
    <div className="lt-gp__qhead">
      <span className="lt-gp__qn">{qNumber == null ? "Question" : `Question ${qNumber}`}</span>
      {meta && <span className="lt-gp__qmeta">{meta}</span>}
      {tag && (
        <span className="lt-gp__qcat">
          {tag.cls === "habit" ? null : <span className="lt-gp__qcatl">Marks lost to: </span>}
          <span className={`lt-gp__tag lt-gp__tag--${tag.cls}`}>{tag.label}</span>
        </span>
      )}
      <span className={`lt-gp__qmk lt-gp__qmk--${tone}`}>{notAnswered ? `${NOT_ATTEMPTED.label} · ${pill}` : pill}</span>
    </div>
  );
  const box =
    questionText || figures || obj ? (
      <div className="lt-gp__qbox">
        {questionText && <div className="lt-gp__qtext"><MathText text={questionText} /></div>}
        {figures}
        {obj && <OptionList obj={obj} />}
      </div>
    ) : null;

  if (!graded) {
    return (
      <div className="lt-gp__q lt-gp__q--pending" data-q={qNumber ?? ""}>
        {header}
        {box}
        {pendingNote}
      </div>
    );
  }

  const binaryCorrect = (Number(grade.marksAwarded) || 0) > 0;
  const solSteps = solutionSteps(grade);
  const lostAny = (Number(grade.marksAwarded) || 0) < (Number(grade.totalMarks) || 0);
  const chosen = obj?.pickSource === "picked" ? obj.options.find((o) => o.chosen) : undefined;
  const verdict: Verdict = {
    correct: binaryCorrect,
    marks: `${formatMark(grade.marksAwarded)}/${formatMark(grade.totalMarks)}`,
    // B1 — a stored pick the sheet did not draw (it contradicted the mark) is not printed as "Your answer" either.
    pick: chosen ? `(${chosen.letter})` : obj?.pickDropped ? "" : pickedText,
    notAnswered,
  };
  return (
    <div className="lt-gp__q" data-q={qNumber ?? ""}>
      {header}
      {box}
      {binary ? (
        <div className="lt-gp__steps">
          {/* An objective / 1-mark question: its 0-or-full mark on ONE answer row (CBSE awards no method marks). A single
              marked step IS that row; uploaded working beyond it is the diagnosis (mistake categories kept), never a tally. */}
          {steps.length === 1 ? (
            <StepRow s={steps[0]} grade={grade} marks={false} verdict={verdict} />
          ) : (
            <div className={`lt-gp__srow lt-gp__srow--${binaryCorrect ? "ok" : "bad"}`} data-testid="gp-objective-row">
              <div className="lt-gp__sbody">
                <div className="lt-gp__stphead">
                  <span className="lt-gp__stepn">Answer</span>
                  <VerdictBadge v={verdict} />
                </div>
                <PickLine pick={verdict.pick} />
              </div>
              <div className={`lt-gp__smk lt-gp__smk--${binaryCorrect ? "ok" : "bad"}`}>{verdict.marks}</div>
            </div>
          )}
          {/* Review (#2003): an objective question left blank says so, the same way a written one does. */}
          {notAnswered && <div className="lt-gp__nosteps" data-testid="gp-not-answered">{notAnsweredLine(grade)}</div>}
          {steps.length > 1 && (
            <div className="lt-gp__diag">
              <div className="lt-gp__blk">What went wrong in your working</div>
              {steps.map((s, i) => (
                <StepRow key={i} s={s} grade={grade} marks={false} />
              ))}
            </div>
          )}
        </div>
      ) : steps.length > 0 ? (
        <div className="lt-gp__steps">
          {steps.map((s, i) => (
            <StepRow key={i} s={s} grade={grade} marks />
          ))}
          {notAnswered && <div className="lt-gp__nosteps" data-testid="gp-not-answered">{notAnsweredLine(grade)}</div>}
        </div>
      ) : notAnswered ? (
        <div className="lt-gp__nosteps" data-testid="gp-not-answered">{notAnsweredLine(grade)}</div>
      ) : noStepsLine ? (
        <div className="lt-gp__nosteps">{noStepsLine}</div>
      ) : null}
      {model && (
        <div className="lt-gp__model" data-testid="gp-model">
          <div className="lt-gp__blk">{notAnswered ? "Model answer — learn this" : "Model answer"}</div>
          {model.steps.length > 0 ? (
            model.steps.map((s, i) => (
              <div key={i} className="lt-gp__step"><MathText text={s} /></div>
            ))
          ) : (
            <div className="lt-gp__step">Worked solution not available for this question.</div>
          )}
          {model.figure}
          {/* R2 — on an objective question the ✓ marker already names the answer; it is not repeated. */}
          {model.finalAnswer && !obj?.keyKnown && (
            <div className="lt-gp__final">Answer: <MathText text={model.finalAnswer} /></div>
          )}
        </div>
      )}
      {(grade.teacherNote || (!binary && !notAnswered && steps.length === 0 && props.fallbackNote)) && (
        <div className="lt-gp__note">
          <span className="lt-gp__notel">Teacher&rsquo;s note:</span> <span className="lt-gp__notet"><MathText text={grade.teacherNote || props.fallbackNote || ""} /></span>
        </div>
      )}
      {/* Owner rulings 28 Nov + 9 Dec 21:18 — a student's own question (Answer Checker, Important Questions) prints the full
          worked solution the check already carries, on every graded question; labelled as LazyTopper's, never as a CBSE key.
          A bank row prints the bank's model answer above instead. No solution on record -> nothing. */}
      {!model && solSteps.length > 0 && (
        <div className="lt-gp__model lt-gp__model--gen" data-testid="gp-model-solution">
          <div className="lt-gp__blk">{lostAny ? "Model solution — learn this" : "Model solution"}</div>
          {solSteps.map((x, i) => (
            <div key={i} className="lt-gp__step lt-gp__solstep">
              <span className="lt-gp__soltxt">
                {x.description ? <b><MathText text={String(x.description)} /></b> : null}
                {x.description && x.working ? " " : null}
                {x.working ? <MathText text={String(x.working)} /> : null}
              </span>
              {binary ? null : <span className="lt-gp__solmk">[{marksWithUnit(Number(x.marks) || 0)}]</span>}
            </div>
          ))}
          <div className="lt-gp__solnote">LazyTopper&rsquo;s worked solution, written to CBSE step marking — not an official CBSE answer key.</div>
        </div>
      )}
      <WithdrawnWorkBlock steps={withdrawn} />
      <RubricBlock rubric={grade.rubric} />
    </div>
  );
}

/** The coaching footer block. */
export function SheetCoaching({ heading, text }: { heading: string; text: string }) {
  return (
    <div className="lt-gp__coach">
      <div className="lt-gp__coachh">{heading}</div>
      <p>{text}</p>
    </div>
  );
}

/** The ONE graded-sheet stylesheet. Deep navy, soft white, green accent (CLAUDE.md §5 visual grammar). */
export const GRADED_SHEET_CSS = `
.lt-gp {
  --gp-green: hsl(152, 55%, 45%); --gp-green-d: hsl(152, 60%, 28%); --gp-green-bg: hsl(152, 55%, 96%);
  --gp-navy: #15233a; --gp-ink: #1d2735; --gp-muted: #5a6573; --gp-line: #e1e6ee; --gp-shade: #f3f5f9;
  --gp-rose: #c0392b; --gp-rose-bg: #fdeeee; --gp-amber: #c77c02; --gp-amber-bg: #fef6e8;
  --gp-grey: #8a94a3; --gp-grey-bg: #f1f4f7; --gp-blue: #1e3a8a;
  --gp-fd: "Fraunces", Georgia, serif; --gp-fb: "Inter", ui-sans-serif, system-ui, sans-serif;
  position: relative; background: #fff; color: var(--gp-ink); font-family: var(--gp-fb); font-size: 12.5px; line-height: 1.5;
}
.lt-gp__head { background: var(--gp-navy); color: #fff; padding: 20px 28px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.lt-gp__brand { display: flex; align-items: center; gap: 12px; }
.lt-gp__logo { width: 38px; height: 38px; border-radius: 11px; background: var(--gp-green); display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 15px; color: #fff; }
.lt-gp__nm { font-family: var(--gp-fd); font-weight: 700; font-size: 19px; display: block; line-height: 1; }
.lt-gp__tg { font-size: 10.5px; color: #aab4c4; letter-spacing: 0.04em; }
.lt-gp__meta { text-align: right; font-size: 12px; color: #cfd7e2; line-height: 1.55; display: flex; flex-direction: column; }
.lt-gp__meta b { color: #fff; font-size: 14.5px; font-family: var(--gp-fd); }
.lt-gp__ref { font-size: 10px; color: #8d99ab; letter-spacing: 0.03em; }

.lt-gp__body { padding: 22px 28px 4px; }
.lt-gp__hero { display: flex; align-items: stretch; gap: 16px; margin-bottom: 10px; }
.lt-gp__scorebox { background: var(--gp-green-bg); border: 1px solid hsl(152, 40%, 85%); border-radius: 14px; padding: 14px 20px; text-align: center; min-width: 150px; display: flex; flex-direction: column; justify-content: center; }
.lt-gp__scoren { font-family: var(--gp-fd); font-size: 38px; font-weight: 700; color: var(--gp-green-d); line-height: 1; }
.lt-gp__scoreden { font-size: 22px; color: var(--gp-muted); }
.lt-gp__scorel { font-size: 11px; color: var(--gp-green-d); margin-top: 4px; font-weight: 600; letter-spacing: 0.03em; }
.lt-gp__scorepct { font-size: 12px; color: var(--gp-muted); font-weight: 600; margin-top: 1px; }
.lt-gp__attempted { margin-top: 6px; font-size: 11.5px; line-height: 1.4; font-weight: 600; color: var(--gp-green-d); }
.lt-gp__notmarked { font-size: 11px; color: #8a5a12; margin-top: 6px; font-weight: 600; line-height: 1.4; max-width: 190px; }
.lt-gp__heroright { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
.lt-gp__pending { background: var(--gp-grey-bg); border-left: 4px solid var(--gp-grey); border-radius: 8px; padding: 8px 13px; font-size: 12.5px; color: #4f5966; line-height: 1.5; }
.lt-gp__pending--clean { border-left-color: var(--gp-green); color: var(--gp-green-d); background: var(--gp-green-bg); }
.lt-gp__pending b { color: var(--gp-navy); }
.lt-gp__facts { width: 100%; border-collapse: collapse; background: var(--gp-shade); border: 1px solid var(--gp-line); border-radius: 8px; font-size: 12px; }
.lt-gp__facts th { text-align: left; font-weight: 700; color: var(--gp-navy); padding: 4px 10px; }
.lt-gp__facts td { text-align: right; padding: 4px 10px; font-weight: 600; }
.lt-gp__chips { display: flex; gap: 8px; flex-wrap: wrap; }
.lt-gp__chip { font-size: 11.5px; font-weight: 600; padding: 4px 11px; border-radius: 20px; }
.lt-gp__chip--con { background: var(--gp-rose-bg); color: var(--gp-rose); }
.lt-gp__chip--care { background: #eef0f7; color: #5b63b0; }
.lt-gp__chip--tech { background: #e7f0fe; color: #2459a8; }
.lt-gp__chip--na { background: #f1f3f6; color: #4b5563; }
.lt-gp__chipsub { font-weight: 500; opacity: 0.85; }
.lt-gp__coach .lt-gp__coachh { font-size: 14px; }
.lt-gp__summary .lt-gp__coach { margin-top: 6px; padding: 11px 14px; }

.lt-gp__blk { font-size: 10.5px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--gp-muted); margin-bottom: 4px; }
.lt-gp__sec { margin: 12px 0 6px; }
.lt-gp__sectab { width: 100%; border-collapse: collapse; font-size: 12px; border: 1px solid var(--gp-line); }
.lt-gp__sectab th, .lt-gp__sectab td { padding: 4px 10px; border-bottom: 1px solid var(--gp-line); text-align: right; }
.lt-gp__sectab th:first-child { text-align: left; }
.lt-gp__sectab thead th { background: var(--gp-navy); color: #fff; font-size: 11px; font-weight: 700; letter-spacing: 0.03em; }
.lt-gp__sectab tbody th { font-weight: 600; color: var(--gp-navy); }
.lt-gp__lost { color: var(--gp-rose); font-weight: 700; }
.lt-gp__secnote { font-size: 11px; color: var(--gp-muted); margin-top: 4px; }

.lt-gp__legend { display: flex; gap: 12px; flex-wrap: wrap; font-size: 11px; color: var(--gp-muted); margin: 10px 0 4px; }
.lt-gp__legend span { display: inline-flex; align-items: center; gap: 5px; }
.lt-gp__key { font-weight: 700; }
.lt-gp__key--full { color: var(--gp-green-d); }
.lt-gp__key--part { color: var(--gp-amber); }
.lt-gp__key--zero { color: var(--gp-rose); }
.lt-gp__key--pend { color: var(--gp-grey); }
.lt-gp__legend .lt-gp__legendt { flex-basis: 100%; }

.lt-gp__qsec { margin-top: 18px; }
.lt-gp__qsech { font-size: 11.5px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--gp-muted); margin-bottom: 6px; padding-bottom: 4px; }
.lt-gp__q { margin: 14px 0 16px; }
.lt-gp__q--pending .lt-gp__qbox { border: 1px dashed var(--gp-grey); }
.lt-gp__qhead { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; border-bottom: 1.5px solid var(--gp-navy); padding-bottom: 4px; margin-bottom: 7px; }
.lt-gp__qn { font-weight: 700; font-size: 14px; color: var(--gp-navy); }
.lt-gp__qmeta { font-size: 11.5px; color: var(--gp-muted); }
.lt-gp__qmk { margin-left: auto; font-weight: 700; font-size: 14px; }
.lt-gp__qmk--full { color: var(--gp-green-d); }
.lt-gp__qmk--part { color: var(--gp-amber); }
.lt-gp__qmk--zero { color: var(--gp-rose); }
.lt-gp__qmk--pend { color: var(--gp-grey); }
.lt-gp__qbox { background: var(--gp-shade); border-radius: 6px; padding: 8px 11px; margin-bottom: 8px; }
.lt-gp__qtext { font-size: 12.5px; color: var(--gp-ink); white-space: pre-wrap; }
.lt-gp__opts { list-style: none; margin: 6px 0 0; padding: 0; }
.lt-gp__opt { padding: 1px 0; }
.lt-gp__optl { font-weight: 600; color: var(--gp-muted); }
.lt-gp__optkey { color: var(--gp-green-d); font-weight: 700; }
.lt-gp__optpick { color: #3f4856; font-weight: 700; }
/* The question's category is TEXT ("Marks lost to: Concept gap"); the step pills stay pills (design 8). */
.lt-gp__qcat { font-size: 11.5px; color: var(--gp-muted); max-width: 100%; }
.lt-gp__tag { display: inline; font-weight: 700; font-size: 11.5px; max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
.lt-gp__tag--con { color: var(--gp-rose); }
.lt-gp__tag--cal { color: var(--gp-amber); }
.lt-gp__tag--care { color: #5b63b0; }
.lt-gp__tag--tech { color: #2459a8; }
.lt-gp__tag--na { color: #4b5563; }
.lt-gp__tag--habit { color: #8a5a00; }

.lt-gp__steps { display: flex; flex-direction: column; }
.lt-gp__srow { display: grid; grid-template-columns: 1fr 58px; gap: 10px; padding: 5px 2px 6px; border-bottom: 1px solid var(--gp-line); }
.lt-gp__srow:last-child { border-bottom: 0; }
.lt-gp__sbody { min-width: 0; }
.lt-gp__smk { text-align: right; font-weight: 700; font-size: 12.5px; white-space: nowrap; }
.lt-gp__smk--ok { color: var(--gp-green-d); }
.lt-gp__smk--part { color: var(--gp-amber); }
.lt-gp__smk--bad { color: var(--gp-rose); }
.lt-gp__smk--na, .lt-gp__smk--unk, .lt-gp__smk--struck { color: var(--gp-grey); }
.lt-gp__stphead { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin-bottom: 2px; }
.lt-gp__stepn { font-size: 11.5px; font-weight: 700; color: var(--gp-navy); }
.lt-gp__stbadge, .lt-gp__bin { font-size: 10.5px; font-weight: 700; padding: 1px 8px; border-radius: 20px; }
.lt-gp__stbadge--ok, .lt-gp__bin--yes { background: var(--gp-green-bg); color: var(--gp-green-d); }
.lt-gp__stbadge--part { background: var(--gp-amber-bg); color: var(--gp-amber); }
.lt-gp__stbadge--bad, .lt-gp__bin--no { background: var(--gp-rose-bg); color: var(--gp-rose); }
.lt-gp__bin--na { background: #f1f3f6; color: #4b5563; }
.lt-gp__stbadge--na, .lt-gp__stbadge--unk { background: #f1f3f6; color: #4b5563; }
.lt-gp__sttag { font-size: 10.5px; font-weight: 600; padding: 1px 8px; border-radius: 20px; background: #eef0f7; color: #4a52a0; }
.lt-gp__stdesc { font-size: 12px; font-weight: 600; color: var(--gp-ink); }
.lt-gp__lbl { color: var(--gp-muted); }
.lt-gp__lbl--fix { color: var(--gp-green-d); font-weight: 700; }
.lt-gp__stwork, .lt-gp__pick { font-size: 12.5px; color: var(--gp-ink); white-space: pre-wrap; word-break: break-word; }
.lt-gp__quote { font-style: italic; }
.lt-gp__stann { font-size: 12px; margin: 1px 0; }
.lt-gp__stfix { font-size: 12px; color: var(--gp-ink); white-space: pre-wrap; word-break: break-word; }
.lt-gp__nosteps { font-size: 12.5px; color: var(--gp-muted); font-style: italic; }
.lt-gp__diag { margin-top: 2px; }
.lt-gp__diag .lt-gp__blk { margin: 6px 0 0; }

.lt-gp__model { background: var(--gp-green-bg); border-radius: 7px; padding: 7px 11px; color: #234; margin-top: 7px; }
.lt-gp__step { margin-bottom: 2px; }
.lt-gp__solstep { display: flex; justify-content: space-between; gap: 10px; }
.lt-gp__soltxt { min-width: 0; overflow-wrap: anywhere; white-space: pre-line; }
.lt-gp__solmk { white-space: nowrap; font-weight: 700; color: var(--gp-green-d); }
.lt-gp__solnote { margin-top: 5px; font-size: 10.5px; color: var(--gp-muted); font-style: italic; }
.lt-gp__final { margin-top: 4px; font-weight: 600; color: var(--gp-green-d); }
.lt-gp__note { margin-top: 7px; color: var(--gp-blue); font-size: 12.5px; }
.lt-gp__notel { font-weight: 700; }
.lt-gp__pendnote { font-size: 12.5px; color: #667; font-style: italic; }
.lt-gp__pendnote b { color: var(--gp-navy); font-style: normal; }

.lt-gp__coach { margin-top: 20px; background: linear-gradient(180deg, #fff, var(--gp-green-bg)); border: 1px solid hsl(152, 40%, 86%); border-radius: 13px; padding: 16px 18px; }
.lt-gp__coachh { font-family: var(--gp-fd); font-weight: 600; font-size: 15px; color: var(--gp-navy); margin-bottom: 5px; }
.lt-gp__coach p { font-size: 13px; color: #3c4654; line-height: 1.55; margin: 0; }


/* "Read on screen" on a phone: the header and the hero stack (the PDF rasterises at 760 px, so it never reaches this rule). */
@media (max-width: 560px) {
  .lt-gp__head { flex-direction: column; align-items: flex-start; }
  .lt-gp__meta { text-align: left; }
  .lt-gp__hero { flex-direction: column; }
  .lt-gp__scorebox { min-width: 0; }
  .lt-gp__body { padding: 18px 14px 4px; }
  .lt-gp__srow { grid-template-columns: 1fr 44px; gap: 6px; }
}
`;
