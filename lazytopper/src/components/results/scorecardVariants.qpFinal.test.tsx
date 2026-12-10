// SCORECARD-HONEST-1 R1 (owner ruling 10 Dec 2026) - the Quick Practice scorecard of a FINAL set, rendered.
// FIXTURE: an 8-question set, N_total = 22 (MCQ 1, MCQ 1, written 2, 2, 3, 3, 5, 5); only Q1 answered, correct. The student read "1 / 1"
// (the old tap-only card: total = the marks of the MCQs answered); the ruling: "1 / 22", "Of the 1 mark you attempted", the rest named.
// (The RENDERED card is asserted in lib/scorePercent.test.tsx - the clock-listed file that already renders the scorecard.)
import { afterEach, describe, expect, it } from "vitest";
import { cleanup } from "@testing-library/react";

import { aggregateMarksLost, quickPracticeGradedScorecardVariant, quickPracticeScorecardVariant } from "./scorecardVariants";
import { buildQuickPracticeResponse, finaliseQuickPracticeEntries, type QuickPracticeEntry } from "../../services/quickPracticeSessionService";

afterEach(cleanup);
const noop = () => {};
const MARKS = [1, 1, 2, 2, 3, 3, 5, 5];
const entries = (): QuickPracticeEntry[] =>
  MARKS.map((marks, i) => ({ questionId: `bank-${i + 1}`, marks, ...(i === 0 ? { mcq: "correct" as const } : {}) }));

describe("R1 - the tap-only Quick Practice scorecard of a final set", () => {
  const response = () => buildQuickPracticeResponse(finaliseQuickPracticeEntries(entries(), new Set()));
  const variant = () =>
    quickPracticeScorecardVariant({
      response: response(), attempted: 1, totalInSet: 8, mcqAnswered: 1, mcqCorrect: 1, allDone: false,
      mcqMarksAwarded: response().gradedMarksAwarded, mcqMarksTotal: response().gradedMarksTotal,
      onReviewSet: noop, onFreshSet: noop, onChapterTest: noop, onPredicted: noop, onStudy: noop,
    });

  it("★ the where-your-marks-went block files the 21 marks under 'Not attempted', never under a mistake type", () => {
    const pm = aggregateMarksLost(response())!;
    expect([pm.byType.unattempted, pm.byType.conceptual, pm.byType.calculation, pm.byType.silly, pm.byType.presentation]).toEqual([21, 0, 0, 0, 0]);
    expect(variant().marksLost?.byType.unattempted).toBe(21);
  });

});

describe("R1 - the graded Quick Practice scorecard of a final set", () => {
  it("★ graded: the same Not-attempted line, and the nothing-saved note now says Not attempted, never 'nothing has been scored 0'", () => {
    const r = buildQuickPracticeResponse(finaliseQuickPracticeEntries(entries(), new Set()));
    const v = quickPracticeGradedScorecardVariant({
      marksAwarded: r.gradedMarksAwarded, marksTotal: r.gradedMarksTotal, gradedCount: r.gradedCount, totalQuestions: r.totalQuestions,
      response: r, marksLost: aggregateMarksLost(r), markedNow: [{ tag: "Q1", detail: "Correct · 1 mark", tone: "good" }],
      nothingSaved: ["Q4", "Q9"], onKeepPracticing: noop, onFreshSet: noop,
    });
    expect(v.notAttemptedNote).toContain("Not attempted: Q2, Q3");
    expect(v.split?.nothingSavedNote).toBe("Q4 and Q9 have nothing saved — they count as Not attempted · 0 (never a mistake).");
    expect(v.split?.nothingSavedNote).not.toMatch(/scored 0/);
    expect([v.score.kind === "marks" && v.score.awarded, v.score.kind === "marks" && v.score.total]).toEqual([1, 22]);
  });
});
