// MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — the box's lists, the printed-sheet lines, and the merge of a one-page grade.
import { describe, it, expect } from "vitest";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import {
  MISSING_PAGE_ACTION,
  SINGLE_REUPLOAD_LINE,
  mergeMissingPageReply,
  missingPageSheetLines,
  missingPageSummary,
  notFoundBoxLine,
  unreadableBoxLine,
} from "./missingPage";
import { asNotFoundNotAttempted } from "./notFoundNotAttempted";
import { AWAITING_UPLOAD_NOTE } from "./revealAnswerCopy";

const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const graded = (qNumber: number, marksAwarded: number, totalMarks = 3, extra: Record<string, unknown> = {}): WorksheetQuestionGrade =>
  ({ qNumber, couldNotRead: false, ok: true, totalMarks, marksAwarded, percentage: 0, annotatedSteps: [], mistakeSummary: zero, teacherNote: "", ...extra }) as WorksheetQuestionGrade;
const notFound = (qNumber: number): WorksheetQuestionGrade =>
  ({ qNumber, couldNotRead: true, totalMarks: 3, note: "We couldn't find your answer to this question on the uploaded pages, so it has not been marked." }) as WorksheetQuestionGrade;
const unreadable = (qNumber: number): WorksheetQuestionGrade => ({ qNumber, couldNotRead: true, totalMarks: 3, note: "The photo is too blurry to read" }) as WorksheetQuestionGrade;
const resp = (results: WorksheetQuestionGrade[], worksheetTotalMarks = 30): WorksheetGradeResponse => {
  const done = results.filter((r) => !r.couldNotRead);
  return {
    ok: true, results, totalQuestions: results.length, gradedCount: done.length, pendingCount: results.length - done.length,
    gradedMarksAwarded: done.reduce((s, r) => s + (r.marksAwarded || 0), 0), gradedMarksTotal: done.reduce((s, r) => s + (r.totalMarks || 0), 0),
    worksheetTotalMarks, summary: "first reading",
  };
};

describe("the box lists (owner's words)", () => {
  it("not found (counted 'Not attempted · 0' or still not marked) and unreadable, apart; awaiting / revealed / mismatch never listed", () => {
    const r = resp([
      graded(13, 3),
      asNotFoundNotAttempted(notFound(14)),
      notFound(22),
      unreadable(31),
      { qNumber: 32, couldNotRead: true, totalMarks: 3, note: AWAITING_UPLOAD_NOTE } as WorksheetQuestionGrade,
      graded(33, 0, 3, { revealedAnswer: true }),
      graded(34, 0, 3, { answerMismatch: true }),
    ]);
    const sum = missingPageSummary(r)!;
    expect(sum.notFound).toEqual([14, 22]);
    expect(sum.unreadable).toEqual([31]);
    expect(sum.indexes).toEqual([1, 2, 3]);
    // owner UX ruling (10 Dec): the line says the answers are COUNTED — nothing is owed — and runs of 3+ read as a range
    expect(notFoundBoxLine(sum.notFound)).toBe("Q14, Q22 · No answer found on your pages — counted as Not attempted · 0.");
    expect(notFoundBoxLine(sum.notFound, false)).toBe("Q14, Q22 · No answer found on your pages — not marked yet.");
    expect(notFoundBoxLine([26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38])).toBe("Q26\u2013Q38 · No answer found on your pages — counted as Not attempted · 0.");
    expect(notFoundBoxLine([3, 26, 27, 28])).toBe("Q3, Q26\u2013Q28 · No answer found on your pages — counted as Not attempted · 0.");
    expect(unreadableBoxLine(sum.unreadable)).toBe("Q31 · Page too blurry to read");
    expect(MISSING_PAGE_ACTION).toBe("Upload the missing page");
    expect(SINGLE_REUPLOAD_LINE).toBe("We couldn't find / read your answer — upload it again");
    expect(missingPageSummary(resp([graded(1, 3)]))).toBeNull();
    expect(missingPageSummary(r.results)).toEqual(sum); // rows or the response
  });

  it("the printed sheet: summary lines only, no instruction", () => {
    const r = resp([asNotFoundNotAttempted(notFound(23)), asNotFoundNotAttempted(notFound(34)), asNotFoundNotAttempted(notFound(38)), unreadable(31), notFound(40)]);
    expect(missingPageSheetLines(r)).toEqual([
      "Q23, Q34, Q38 · Not attempted · 0 — no answer found on your pages",
      "Q40 · Not graded — no answer found on your pages",
      "Q31 · Not graded — page could not be read",
    ]);
    for (const l of missingPageSheetLines(r)) expect(l).not.toMatch(/upload/i);
  });
});

describe("the merge: only the listed questions move, only when graded; everything already marked stays", () => {
  const paper = () => resp([graded(13, 2), asNotFoundNotAttempted(notFound(14)), notFound(22), unreadable(31)]);
  it("a graded reply row replaces its listed row; a still-not-found row keeps the old row; totals recomputed, paper total kept", () => {
    const before = paper();
    const reply = resp([graded(14, 3), notFound(22), graded(31, 1)]);
    const { response, changed } = mergeMissingPageReply(before, [1, 2, 3], reply);
    expect(changed).toEqual([1, 3]);
    expect(response.results[0]).toEqual(before.results[0]); // Q13: already marked, untouched
    expect(response.results[1].marksAwarded).toBe(3);
    expect(response.results[2]).toEqual(before.results[2]); // Q22 still not found: as it was (never a guessed mark)
    expect(response.results[3].marksAwarded).toBe(1);
    expect(response.gradedMarksAwarded).toBe(2 + 3 + 1);
    expect(response.pendingCount).toBe(1);
    expect(response.worksheetTotalMarks).toBe(30);
    expect(response.summary).toBe("");
  });
  it("a row outside the listed indexes is never replaced, even when the reply carries its number", () => {
    const { response, changed } = mergeMissingPageReply(paper(), [2], resp([graded(13, 3), graded(22, 2)]));
    expect(changed).toEqual([2]);
    expect(response.results[0].marksAwarded).toBe(2);
  });
  it("nothing graded / a failed reply -> the SAME paper, nothing changed (nothing to feed MI, nothing charged)", () => {
    const before = paper();
    expect(mergeMissingPageReply(before, [1, 2, 3], resp([notFound(14), notFound(22), unreadable(31)]))).toEqual({ response: before, changed: [] });
    expect(mergeMissingPageReply(before, [1], { ok: false } as never).changed).toEqual([]);
    expect(mergeMissingPageReply(before, [1], null).response).toBe(before);
  });
});
