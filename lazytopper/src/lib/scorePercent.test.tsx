// SCORE-PCT-1 (owner ruling 10 Dec 2026) — "1 / 80" beside "MARKS 1%" read as wrong. The percentage of the total is never made
// to look wrong by rounding, and a paper with marks not attempted says what was scored on the marks that WERE attempted —
// identically on the on-screen scorecard and the PDF graded sheet (one home: lib/scorePercent.ts).
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { WorksheetQuestionGrade } from "../ai/aiClient";
import { attemptedMarksLine, attemptedMarksOf, scorePercentLabel } from "./scorePercent";
import { SheetSummary, sheetAttemptedMarks } from "../components/results/GradedSheetParts";
import ResultsScorecard from "../components/results/ResultsScorecard";
import { asRevealedRow } from "./revealAnswer";
import { aggregateMarksLost, quickPracticeScorecardVariant } from "../components/results/scorecardVariants";
import { buildQuickPracticeResponse, finaliseQuickPracticeEntries, type QuickPracticeEntry } from "../services/quickPracticeSessionService";
import type { ScorecardVariant } from "../components/results/scorecardVariants";

afterEach(() => cleanup());

const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const mcq = (qNumber: number, right: boolean): WorksheetQuestionGrade =>
  ({
    qNumber, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: right ? 1 : 0, percentage: right ? 100 : 0,
    annotatedSteps: [], mistakeSummary: zero, teacherNote: "",
    marksLostByType: { ...zero, unattempted: 0, untyped: right ? 0 : 1 },
  }) as WorksheetQuestionGrade;
const blankMcq = (qNumber: number): WorksheetQuestionGrade =>
  ({
    qNumber, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: 0, percentage: 0, annotatedSteps: [], mistakeSummary: zero,
    teacherNote: "", marksLostByType: { ...zero, unattempted: 1, untyped: 0 },
  }) as WorksheetQuestionGrade;
const written = (qNumber: number, marks: number): WorksheetQuestionGrade =>
  ({ qNumber, couldNotRead: true, totalMarks: marks, note: "Written answer not uploaded yet." }) as WorksheetQuestionGrade;

/** FM-M-02 of the report: 20 one-mark MCQs (1 right, 19 wrong) + 60 written marks, every written question revealed. */
function fmM02(): WorksheetQuestionGrade[] {
  const rows: WorksheetQuestionGrade[] = [];
  for (let q = 1; q <= 20; q++) rows.push(mcq(q, q === 1));
  const writtenMarks = [2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 4, 4, 4];
  writtenMarks.forEach((m, i) => rows.push(asRevealedRow(written(21 + i, m))));
  return rows;
}

describe("scorePercentLabel — the % of the total, never made to look wrong by rounding", () => {
  it("one decimal under 10%, a whole number otherwise", () => {
    expect(scorePercentLabel(1, 80)).toBe("1.3%"); // 1.25%: the live case — never "1%"
    expect(scorePercentLabel(4, 80)).toBe("5.0%");
    expect(scorePercentLabel(7.5, 80)).toBe("9.4%");
    expect(scorePercentLabel(8, 80)).toBe("10%");
    expect(scorePercentLabel(36, 80)).toBe("45%");
    expect(scorePercentLabel(13, 20)).toBe("65%");
  });
  it("edges: none, full, almost-full, almost-nothing, no total", () => {
    expect(scorePercentLabel(0, 80)).toBe("0%");
    expect(scorePercentLabel(80, 80)).toBe("100%");
    expect(scorePercentLabel(79.5, 80)).toBe("99%"); // 99.4% short of full marks never reads 100%
    expect(scorePercentLabel(199.5, 200)).toBe("99%"); // 99.75% would round to 100
    expect(scorePercentLabel(7.968, 80)).toBe("10%"); // 9.96%: its one-decimal value is 10.0, so it reads "10%" (review nit)
    expect(scorePercentLabel(7.952, 80)).toBe("9.9%"); // 9.94%
    expect(scorePercentLabel(0.5, 1000)).toBe("under 0.1%"); // 0.05% never reads 0%
    expect(scorePercentLabel(1, 0)).toBeNull();
  });
});

describe("attempted marks — 'Of the N marks you attempted: S / N (P%)'", () => {
  it("only when something was not attempted", () => {
    expect(attemptedMarksOf({ scored: 30, markedTotal: 40, notAttempted: 0 })).toBeNull();
    expect(attemptedMarksLine(attemptedMarksOf({ scored: 30, markedTotal: 40, notAttempted: 0 }))).toBeNull();
    expect(attemptedMarksLine(attemptedMarksOf({ scored: 1, markedTotal: 80, notAttempted: 60 }))).toBe(
      "Of the 20 marks you attempted: 1 / 20 (5.0%)",
    );
    expect(attemptedMarksLine(attemptedMarksOf({ scored: 0, markedTotal: 80, notAttempted: 80 }))).toBe(
      "You didn't attempt any question on this paper.",
    );
    expect(attemptedMarksLine(attemptedMarksOf({ scored: 1.5, markedTotal: 3, notAttempted: 2 }))).toBe("Of the 1 mark you attempted: 1 / 1 (100%)");
  });

  it("the sheet's rows: revealed written questions and blank MCQs are not attempted; wrong MCQs are", () => {
    expect(sheetAttemptedMarks(fmM02())).toEqual({ scored: 1, attempted: 20, notAttempted: 60, pending: 0, questions: 38 });
    const withBlank = [mcq(1, true), blankMcq(2), mcq(3, false)];
    expect(sheetAttemptedMarks(withBlank)).toEqual({ scored: 1, attempted: 2, notAttempted: 1, pending: 0, questions: 3 });
    // A pending (not marked) question is neither attempted nor not attempted: it is not in either figure.
    expect(sheetAttemptedMarks([mcq(1, true), written(2, 3)])).toBeNull();
  });
});

describe("nothing marked was attempted — the words fit the paper (review nit)", () => {
  it("a single-question check: 'You didn't attempt this question.'", () => {
    const one = [asRevealedRow(written(1, 5))];
    expect(attemptedMarksLine(sheetAttemptedMarks(one))).toBe("You didn't attempt this question.");
  });
  it("an awaiting-sheet mock with blank MCQs: the written part is awaiting the sheet, not 'nothing attempted'", () => {
    const rows = [blankMcq(1), blankMcq(2), written(3, 3), written(4, 5)];
    expect(attemptedMarksLine(sheetAttemptedMarks(rows))).toBe("No objective answers given; written answers awaiting your sheet.");
  });
  it("a final paper where nothing was attempted", () => {
    const rows = [blankMcq(1), asRevealedRow(written(2, 3))];
    expect(attemptedMarksLine(sheetAttemptedMarks(rows))).toBe("You didn't attempt any question on this paper.");
  });
  it("the scorecard says the same for an awaiting paper (notMarked) and a one-question check", () => {
    const awaiting = attemptedMarksOf({ scored: 0, markedTotal: 2, notAttempted: 2, pending: 8, questions: 4, awaitingSheet: true });
    expect(attemptedMarksLine(awaiting)).toBe("No objective answers given; written answers awaiting your sheet.");
    expect(attemptedMarksLine(attemptedMarksOf({ scored: 0, markedTotal: 5, notAttempted: 5, questions: 1 }))).toBe("You didn't attempt this question.");
  });
});

describe("the PDF graded sheet and the on-screen scorecard say the SAME thing", () => {
  it("PDF summary: 1 / 80, 1.3%, the attempted line", () => {
    const rows = fmM02();
    render(<SheetSummary awarded={1} total={80} scoreLabel="MARKS" status={null} facts={[]} rows={rows} />);
    expect(screen.getByTestId("gp-score-pct").textContent).toBe("1.3%");
    expect(screen.getByTestId("gp-attempted").textContent).toBe("Of the 20 marks you attempted: 1 / 20 (5.0%)");
  });

  it("scorecard hero: the same percentage and line, the total still the headline", () => {
    const rows = fmM02();
    const variant = {
      surface: "full-mock",
      title: "Maths · Mock #2",
      subtitle: "FM-M-02",
      score: { kind: "marks", awarded: 1, total: 80 },
      marksLost: aggregateMarksLost({ results: rows } as never),
      actions: [],
    } as unknown as ScorecardVariant;
    render(<ResultsScorecard variant={variant} onClose={() => {}} />);
    expect(screen.getByTestId("score-pct").textContent).toBe("1.3% of the total");
    expect(screen.getByTestId("score-attempted").textContent).toBe("Of the 20 marks you attempted: 1 / 20 (5.0%)");
  });

  it("a paper with nothing left unattempted shows the % and no attempted line", () => {
    const rows = [mcq(1, true), mcq(2, false)];
    render(<SheetSummary awarded={1} total={2} scoreLabel="MARKS" status={null} facts={[]} rows={rows} />);
    expect(screen.getByTestId("gp-score-pct").textContent).toBe("50%");
    expect(screen.queryByTestId("gp-attempted")).toBeNull();
  });
});

describe("DURABLE-RESULTS-1 (review nit of #2008): 'awaiting your sheet' ONLY in the awaiting-sheet state", () => {
  const unreadable = (qNumber: number, marks: number): WorksheetQuestionGrade =>
    ({ qNumber, couldNotRead: true, totalMarks: marks, note: "We could not read this page." }) as WorksheetQuestionGrade;
  it("PDF rows: a graded paper whose only pending question was UNREADABLE falls back to the paper line", () => {
    const rows = [blankMcq(1), blankMcq(2), unreadable(3, 3)];
    expect(attemptedMarksLine(sheetAttemptedMarks(rows))).toBe("You didn't attempt any question on this paper.");
  });
  it("PDF rows: a written answer never uploaded keeps the awaiting line", () => {
    const rows = [blankMcq(1), written(2, 3), unreadable(3, 3)];
    expect(attemptedMarksLine(sheetAttemptedMarks(rows))).toBe("No objective answers given; written answers awaiting your sheet.");
  });
  it("scorecard: pending (notMarked) marks without the awaiting flag read as the paper line", () => {
    expect(attemptedMarksLine(attemptedMarksOf({ scored: 0, markedTotal: 2, notAttempted: 2, pending: 8, questions: 4 }))).toBe(
      "You didn't attempt any question on this paper.",
    );
    // the flag without any pending marks never claims a sheet is awaited
    expect(attemptedMarksLine(attemptedMarksOf({ scored: 0, markedTotal: 2, notAttempted: 2, pending: 0, questions: 4, awaitingSheet: true }))).toBe(
      "You didn't attempt any question on this paper.",
    );
  });
});

// SCORECARD-HONEST-1 R1 (owner ruling 10 Dec 2026) - the RENDERED tap-only Quick Practice card of a FINAL set.
// FIXTURE: an 8-question set, N_total = 22 (MCQ 1, MCQ 1, written 2, 2, 3, 3, 5, 5); only Q1 answered, correct. Before: "1 / 1".
describe("SCORECARD-HONEST-1 R1 - Quick Practice final set, rendered", () => {
  const MARKS = [1, 1, 2, 2, 3, 3, 5, 5];
  const entries = (): QuickPracticeEntry[] => MARKS.map((marks, i) => ({ questionId: `bank-${i + 1}`, marks, ...(i === 0 ? { mcq: "correct" as const } : {}) }));
  const noop = () => {};
  const qp = (list: QuickPracticeEntry[], answered: number) => {
    const r = buildQuickPracticeResponse(finaliseQuickPracticeEntries(list, new Set()));
    return quickPracticeScorecardVariant({
      response: r, attempted: answered, totalInSet: 8, mcqAnswered: answered, mcqCorrect: answered, allDone: answered === 8,
      mcqMarksAwarded: r.gradedMarksAwarded, mcqMarksTotal: r.gradedMarksTotal,
      onReviewSet: noop, onFreshSet: noop, onChapterTest: noop, onPredicted: noop, onStudy: noop,
    });
  };

  it("★ hero 1 / 22, 'Of the 1 mark you attempted: 1 / 1', and the unanswered questions named as Not attempted (the unanswered MCQ too)", () => {
    render(<ResultsScorecard variant={qp(entries(), 1)} onClose={noop} />);
    expect(document.querySelector(".lt-sc__big")!.textContent!.replace(/\s+/g, " ").trim()).toBe("1 / 22");
    expect(screen.getByTestId("score-attempted").textContent).toBe("Of the 1 mark you attempted: 1 / 1 (100%)");
    expect(screen.getByTestId("scorecard-not-attempted").textContent).toBe(
      "Not attempted: Q2, Q3, Q4, Q5, Q6, Q7, Q8 (21 marks) \u2014 counted as 0, never a mistake",
    );
  });

  it("CONTROL: a set with every question answered has no Not-attempted line and no attempted-marks line", () => {
    render(<ResultsScorecard variant={qp(MARKS.map((marks, i) => ({ questionId: `b${i}`, marks, mcq: "correct" as const })), 8)} onClose={noop} />);
    expect(screen.queryByTestId("scorecard-not-attempted")).toBeNull();
    expect(screen.queryByTestId("score-attempted")).toBeNull();
  });
});
