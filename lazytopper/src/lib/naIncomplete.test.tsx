// NA-INCOMPLETE-1 (owner ruling 19 Dec 2026) — live Class 12 Maths paper FM-C12S-02-S1: the student left only Q22 (2) and Q26 (3)
// blank, yet the scorecard and graded sheet said "Not attempted · 11.5 marks". The other 6.5 were STEPS the grader marked not
// attempted inside answered questions (Q30 part (ii) 1.5, Q34 crossed-out steps 4, Q37 part (ii) 1). "Not attempted" now counts
// whole blank questions only; skipped / crossed-out parts are "Left incomplete" — never a mistake, never a weak area. The HERO stays
// out of the paper total (38.5 / 80), exactly like a CBSE result (owner ruling update 19 Dec 19:30 IST).
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { WorksheetQuestionGrade } from "../ai/aiClient";
import {
  effectivePaperCounts,
  isLossOnlyNotAttempted,
  marksLostToWork,
  marksLostTotal,
  paperMarksLost,
} from "./mistakeDisplay";
import { questionNotAttemptedSplit, coachingLineWithIncomplete } from "./notAttemptedSplit";
import { notAttemptedMarksOf } from "./notAttemptedLine";
import { leftIncompleteLine } from "./leftIncompleteCopy";
import { SheetSummary, sheetAttemptedMarks } from "../components/results/GradedSheetParts";
import { attemptedMarksLine } from "./scorePercent";
import ResultsScorecard from "../components/results/ResultsScorecard";
import { aggregateMarksLost, type ScorecardVariant } from "../components/results/scorecardVariants";
import { recordFourTypeAndMarks } from "../services/sessionRecordBuilders";
import { recordNotAttemptedMarks } from "../components/results/scoreDelta";
import { recordNotAttemptedLine } from "./notAttemptedLine";
import { buildShareCardModel } from "../components/results/share/shareCardModel";

afterEach(() => cleanup());

const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const row = (qNumber: number, total: number, awarded: number, lost: Partial<Record<string, number>> = {}): WorksheetQuestionGrade =>
  ({
    qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: 0, annotatedSteps: [], mistakeSummary: zero,
    teacherNote: "", marksLostByType: { ...zero, unattempted: 0, untyped: 0, ...lost },
  }) as WorksheetQuestionGrade;

/** FM-C12S-02-S1 as the grader returned it: 38.5 / 80. */
function liveC12Paper(): WorksheetQuestionGrade[] {
  return [
    row(22, 2, 0, { unattempted: 2 }), // blank
    row(26, 3, 0, { unattempted: 3 }), // blank
    row(30, 5, 3.5, { unattempted: 1.5 }), // part (ii) skipped
    row(34, 6, 2, { unattempted: 4 }), // steps 3-5 after the differentiation was crossed out
    row(37, 4, 2, { unattempted: 1, calculation: 1 }), // part (ii) skipped + a slip
    row(1, 20, 15, { conceptual: 5 }),
    row(2, 20, 7, { conceptual: 13 }),
    row(3, 20, 9, { silly: 1, untyped: 10 }),
  ];
}

describe("NA-INCOMPLETE-1 — the live Class 12 example", () => {
  const rows = liveC12Paper();

  it("the rows add up to the live paper: 38.5 / 80", () => {
    expect(rows.reduce((s, r) => s + (r.marksAwarded ?? 0), 0)).toBe(38.5);
    expect(rows.reduce((s, r) => s + (r.totalMarks ?? 0), 0)).toBe(80);
  });

  it("paperMarksLost: Not attempted 5 (whole blanks only), Left incomplete 6.5, and byType + incomplete = lost", () => {
    const pm = paperMarksLost(rows)!;
    expect(pm.byType.unattempted).toBe(5);
    expect(pm.incomplete).toBe(6.5);
    expect(pm.lost).toBe(41.5);
    expect(marksLostTotal(pm.byType) + (pm.incomplete ?? 0)).toBe(pm.lost);
  });

  it("per question: a blank is Not attempted; a skipped part of an answered question is Left incomplete", () => {
    expect(questionNotAttemptedSplit(rows[0])).toEqual({ notAttempted: 2, incomplete: 0 });
    expect(questionNotAttemptedSplit(rows[2])).toEqual({ notAttempted: 0, incomplete: 1.5 });
    expect(notAttemptedMarksOf(rows[3])).toBe(0);
    expect(notAttemptedMarksOf(rows[1])).toBe(3);
    expect(leftIncompleteLine(6.5)).toBe("Left incomplete · 6.5 marks");
  });

  it("the attempted line: Of the 75 marks you attempted (80 − 5)", () => {
    expect(attemptedMarksLine(sheetAttemptedMarks(rows))).toBe("Of the 75 marks you attempted: 38.5 / 75 (51%)");
  });

  it("What to work on next: 5 not attempted, 6.5 left incomplete", () => {
    const pm = paperMarksLost(rows);
    const line = coachingLineWithIncomplete({ marksAwarded: 38.5, marksTotal: 80, counts: effectivePaperCounts(rows), marks: pm?.byType ?? null }, pm);
    expect(line).toContain("5 marks not attempted — not counted as a mistake.");
    expect(line).toContain("6.5 marks left incomplete — not counted as a mistake.");
    expect(line).not.toContain("11.5");
    // placed right after the not-attempted sentence
    expect(line).toContain("5 marks not attempted — not counted as a mistake. 6.5 marks left incomplete — not counted as a mistake.");
  });

  it("PDF graded sheet: hero 38.5 / 80, chips Not attempted · 5 marks and Left incomplete · 6.5 marks", () => {
    const { container } = render(<SheetSummary awarded={38.5} total={80} scoreLabel="MARKS" status={null} facts={[]} rows={rows} />);
    expect(container.querySelector(".lt-gp__scoren")?.textContent).toBe("38.5 / 80");
    expect(screen.getByTestId("gp-attempted").textContent).toBe("Of the 75 marks you attempted: 38.5 / 75 (51%)");
    expect(container.querySelector('[data-group="not-attempted"]')?.textContent).toBe("Not attempted · 5 marks");
    expect(container.querySelector('[data-group="left-incomplete"]')?.textContent).toBe("Left incomplete · 6.5 marks");
  });

  it("on-screen scorecard (live and re-opened build the same variant): hero 38.5 / 80, Not attempted 5, Left incomplete 6.5", () => {
    const variant = {
      surface: "full-mock",
      title: "Mathematics · Paper 2",
      subtitle: "FM-C12S-02-S1",
      score: { kind: "marks", awarded: 38.5, total: 80 },
      marksLost: aggregateMarksLost({ results: rows } as never),
      actions: [],
    } as unknown as ScorecardVariant;
    render(<ResultsScorecard variant={variant} onClose={() => {}} />);
    const container = document.body;
    expect(container.querySelector(".lt-sc__big")?.textContent).toBe("38.5 / 80");
    expect(screen.getByTestId("score-pct").textContent).toBe("48% of the total");
    expect(screen.getByTestId("score-attempted").textContent).toBe("Of the 75 marks you attempted: 38.5 / 75 (51%)");
    expect(container.querySelector('.lt-sc__row[data-group="not-attempted"]')?.getAttribute("data-marks")).toBe("5");
    expect(screen.getByTestId("sc-left-incomplete").textContent).toBe("Left incomplete6.5 marks");
  });

  it("the saved record keeps the MERGED split (sums to 80 − 38.5) and adds marksLostIncomplete; record readers show the whole-blank 5", () => {
    const { marks } = recordFourTypeAndMarks(rows as never);
    expect(marks.marksLostByType?.unattempted).toBe(11.5); // merged, exactly as before this lane
    expect(marks.marksLostIncomplete).toBe(6.5);
    expect(marksLostTotal(marks.marksLostByType!)).toBe(80 - 38.5);
    expect(recordNotAttemptedMarks(marks)).toBe(5);
    expect(recordNotAttemptedLine({ ...marks, marksTotal: 80 }, "Calculus")).toBeNull(); // 5 < 10% of 80 beside real mistakes
    // An OLDER record (no marksLostIncomplete) reads exactly as before.
    expect(recordNotAttemptedMarks({ marksLostByType: marks.marksLostByType, marksLostByTypeVersion: 1 })).toBe(11.5);
  });

  it("a record with no skipped parts carries no marksLostIncomplete", () => {
    const { marks } = recordFourTypeAndMarks([row(1, 2, 0, { unattempted: 2 }), row(2, 3, 1, { conceptual: 2 })] as never);
    expect(marks.marksLostByType?.unattempted).toBe(2);
    expect("marksLostIncomplete" in marks).toBe(false);
  });

  it("a COUNT-ONLY response (no v2 marksLostByType) gains no marks field at all — not even marksLostIncomplete", () => {
    const v1 = [{ ...row(1, 5, 2), marksLostByType: undefined }, { ...row(2, 3, 0), marksLostByType: undefined }];
    const { marks } = recordFourTypeAndMarks(v1 as never);
    expect(marks).toEqual({});
  });

  it("share card: Not attempted 5 and Left incomplete 6.5 rows — no marks vanish", () => {
    const variant = {
      surface: "full-mock", title: "Mathematics · Paper 2", subtitle: "FM-C12S-02-S1",
      score: { kind: "marks", awarded: 38.5, total: 80 }, marksLost: aggregateMarksLost({ results: rows } as never), actions: [],
    } as unknown as ScorecardVariant;
    const m = buildShareCardModel(variant, { dateLabel: "19 Dec" })!;
    expect(m.notAttemptedMarks).toBe(5);
    expect(m.incompleteMarks).toBe(6.5);
  });

  it("unchanged: Left incomplete is never a mistake and MI's not-attempted front door is untouched", () => {
    expect(marksLostToWork(rows[2])).toBe(0); // Q30 lost only a skipped part: no mistake marks
    expect(isLossOnlyNotAttempted(rows[2])).toBe(true); // still no MI entry (same as before)
    expect(marksLostToWork(rows[4])).toBe(1); // Q37's slip is still a mistake
  });
});

describe("NA-INCOMPLETE-1 — an objective question has no parts", () => {
  it("an unanswered MCQ is Not attempted, never Left incomplete (even if a grade odd-shapes it)", () => {
    const mcq = { ...row(5, 1, 0, { unattempted: 1 }), objective: true } as WorksheetQuestionGrade;
    expect(questionNotAttemptedSplit(mcq)).toEqual({ notAttempted: 1, incomplete: 0 });
    const odd = { ...row(6, 2, 1, { unattempted: 1 }), format: "MCQ" } as WorksheetQuestionGrade;
    expect(questionNotAttemptedSplit(odd)).toEqual({ notAttempted: 1, incomplete: 0 });
  });
});

describe("NA-INCOMPLETE-1 — a crossed-out-only paper", () => {
  it("no whole blank: no Not attempted, Left incomplete 4, no attempted line, hero untouched", () => {
    const rows = [row(1, 6, 2, { unattempted: 4 }), row(2, 4, 4)];
    const pm = paperMarksLost(rows)!;
    expect(pm.byType.unattempted).toBe(0);
    expect(pm.incomplete).toBe(4);
    expect(sheetAttemptedMarks(rows)).toBeNull();
    const { container } = render(<SheetSummary awarded={6} total={10} scoreLabel="MARKS" status={null} facts={[]} rows={rows} />);
    expect(container.querySelector(".lt-gp__scoren")?.textContent).toBe("6 / 10");
    expect(container.querySelector('[data-group="not-attempted"]')).toBeNull();
    expect(container.querySelector('[data-group="left-incomplete"]')?.textContent).toBe("Left incomplete · 4 marks");
  });
});

describe("NA-INCOMPLETE-1 — Class 10 control: only whole-question blanks, unchanged", () => {
  it("Not attempted is every blank; no Left incomplete line", () => {
    const rows = [row(1, 1, 0, { unattempted: 1 }), row(2, 3, 0, { unattempted: 3 }), row(3, 5, 3, { conceptual: 2 })];
    const pm = paperMarksLost(rows)!;
    expect(pm.byType.unattempted).toBe(4);
    expect(pm.incomplete).toBeUndefined();
    expect(attemptedMarksLine(sheetAttemptedMarks(rows))).toBe("Of the 5 marks you attempted: 3 / 5 (60%)");
    const line = coachingLineWithIncomplete({ marksAwarded: 3, marksTotal: 9, counts: effectivePaperCounts(rows), marks: pm.byType }, pm);
    expect(line).toContain("4 marks not attempted — not counted as a mistake.");
    expect(line).not.toContain("left incomplete");
    const { container } = render(<SheetSummary awarded={3} total={9} scoreLabel="MARKS" status={null} facts={[]} rows={rows} />);
    expect(container.querySelector('[data-group="left-incomplete"]')).toBeNull();
  });
});
