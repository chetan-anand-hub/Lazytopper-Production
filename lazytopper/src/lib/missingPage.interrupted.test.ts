// GRADE-INTERRUPT-1 — the pure side: an interrupted question is re-uploadable (B + C), is never "Not attempted" / a mistake,
// merges into the saved paper when it is re-marked, and a paper that was NOT interrupted is byte-identical.
//
//   pnpm exec vitest run --maxWorkers=1 src/lib/missingPage.interrupted.test.ts
import { describe, it, expect } from "vitest";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { INTERRUPTED_FREE_LINE, interruptedBoxLine, isInterruptedPaperRow, mergeMissingPageReply, missingPageSheetLines, missingPageSummary, paperMissingSummary, remarkIsOnlyInterrupted } from "./missingPage";
import fs from "node:fs";
import path from "node:path";
import { gradeStateCopy, gradeStateOf, isGradedQuestion, NOT_MARKED_YET_INTERRUPTED_COPY } from "./mistakeDisplay";
import { isNotFoundNotAttempted } from "./notFoundNotAttempted";
import { interruptedSubjectiveResponse, withMissingPage } from "../components/grading/interruptedResult";
import { interruptedBody } from "../services/durableRecordPlan";
import { GradingJobInterruptedError, type GradingJobRow } from "../ai/gradingJobs";

const graded = (qNumber: number, total: number, awarded: number): WorksheetQuestionGrade => ({
  qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: Math.round((awarded / total) * 100),
  annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
}) as WorksheetQuestionGrade;
const interrupted = (qNumber: number, total: number) =>
  ({ qNumber, couldNotRead: true, totalMarks: total, marksAwarded: 0, notGraded: "interrupted", note: "Not graded — the check was interrupted." }) as unknown as WorksheetQuestionGrade;
const unreadable = (qNumber: number, total: number) => ({ qNumber, couldNotRead: true, totalMarks: total, note: "We couldn't read this answer." }) as WorksheetQuestionGrade;
const paper = (rows: WorksheetQuestionGrade[]): WorksheetGradeResponse => interruptedBody("ws-1", rows);

describe("GRADE-INTERRUPT-1 · an interrupted row", () => {
  it("is 'not-graded', never Not attempted, never a mistake — and says the free way forward", () => {
    const r = interrupted(3, 3);
    expect(isInterruptedPaperRow(r)).toBe(true);
    expect(gradeStateOf(r)).toBe("not-graded");
    expect(isGradedQuestion(r)).toBe(false);
    expect(isNotFoundNotAttempted(r)).toBe(false);
    expect(gradeStateCopy(r)).toBe(NOT_MARKED_YET_INTERRUPTED_COPY);
    expect(NOT_MARKED_YET_INTERRUPTED_COPY).toBe("Not marked yet — the check was interrupted. Upload these pages again to mark them (free).");
  });
  it("a graded row, an unreadable row and a revealed row are not interrupted", () => {
    expect(isInterruptedPaperRow(graded(1, 1, 1))).toBe(false);
    expect(isInterruptedPaperRow(unreadable(2, 3))).toBe(false);
    expect(isInterruptedPaperRow({ ...interrupted(2, 3), revealedAnswer: true } as WorksheetQuestionGrade)).toBe(false);
  });
});

describe("GRADE-INTERRUPT-1 · C — a reopened record with interrupted rows is re-uploadable", () => {
  const rows = [graded(1, 1, 1), graded(2, 3, 2), interrupted(3, 3), interrupted(4, 5)];
  it("★ the paper surfaces' summary lists them, and its indexes are what the one-page upload sends", () => {
    const sum = paperMissingSummary(paper(rows))!;
    expect(sum).not.toBeNull();
    expect(sum.interrupted).toEqual([3, 4]);
    expect(sum.indexes).toEqual([2, 3]);
    expect(sum.notFound).toEqual([]);
    expect(sum.unreadable).toEqual([]);
  });
  it("the default summary (Quick Practice, Answer Checker) is exactly what it was: null for an interrupted-only paper", () => {
    expect(missingPageSummary(paper(rows))).toBeNull();
    const mixed = missingPageSummary(paper([graded(1, 1, 1), unreadable(2, 3), interrupted(3, 3)]))!;
    expect(mixed.indexes).toEqual([1]);
    expect(mixed.unreadable).toEqual([2]);
  });
  it("a paper with NO interrupted row has the identical summary under both", () => {
    const p = paper([graded(1, 1, 1), unreadable(2, 3)]);
    expect(paperMissingSummary(p)).toEqual(missingPageSummary(p));
    expect(paperMissingSummary(paper([graded(1, 1, 1), graded(2, 3, 3)]))).toBeNull();
  });
  it("the box line and the printed sheet line", () => {
    expect(interruptedBoxLine([3, 4])).toBe("Q3, Q4 · Not marked yet — the check was interrupted. Upload these pages again to mark them (free).");
    expect(missingPageSheetLines(paper(rows))).toEqual(["Q3, Q4 · Not marked yet — the check was interrupted"]);
  });
  it("★ re-marking ONLY the interrupted questions merges into the saved paper: marks kept, totals recomputed, nothing left to upload", () => {
    const before = paper(rows);
    expect(before.pendingCount).toBe(2);
    const sum = paperMissingSummary(before)!;
    const reply = interruptedBody("ws-1", [graded(3, 3, 3), graded(4, 5, 4)]);
    const { response, changed } = mergeMissingPageReply(before, sum.indexes, reply);
    expect(changed).toEqual([2, 3]);
    expect(response.results.map((r) => r.marksAwarded)).toEqual([1, 2, 3, 4]);
    expect(response.pendingCount).toBe(0);
    expect(response.gradedMarksAwarded).toBe(10);
    expect(response.worksheetTotalMarks).toBe(12);
    expect(paperMissingSummary(response)).toBeNull();
  });
  it("a re-mark that is STILL interrupted changes nothing (never a guessed mark)", () => {
    const before = paper(rows);
    const { response, changed } = mergeMissingPageReply(before, paperMissingSummary(before)!.indexes, interruptedBody("ws-1", [interrupted(3, 3), interrupted(4, 5)]));
    expect(changed).toEqual([]);
    expect(response).toBe(before);
  });
});

describe("GRADE-INTERRUPT-1 · B — the interrupted job's rows become the paper's result", () => {
  const job = (): GradingJobRow[] =>
    [
      { ...graded(1, 3, 2), index: 0, final: true },
      { ...interrupted(2, 3), index: 1, final: true },
    ] as unknown as GradingJobRow[];
  it("every question present, totals the server's way, the job's bookkeeping dropped", () => {
    const err = new GradingJobInterruptedError(job(), "ws-1");
    const sub = interruptedSubjectiveResponse("ws-1", err)!;
    expect(sub.results).toHaveLength(2);
    expect("index" in sub.results[0]).toBe(false);
    expect(sub.gradedCount).toBe(1);
    expect(sub.pendingCount).toBe(1);
    expect(sub.gradedMarksAwarded).toBe(2);
    expect(sub.worksheetTotalMarks).toBe(6);
  });
  it("nothing to show without rows", () => {
    expect(interruptedSubjectiveResponse("ws-1", new Error("x"))).toBeNull();
    expect(interruptedSubjectiveResponse("ws-1", null)).toBeNull();
  });
  it("withMissingPage adds the interrupted line to a variant that had no box, with the host's upload; an uninterrupted paper is untouched", () => {
    const variant = { surface: "chapter-test" } as never;
    const onUpload = () => {};
    const out = withMissingPage(variant, paper([graded(1, 1, 1), interrupted(2, 3)]), { onUpload }) as unknown as { missingPage: { notFoundLine: string; notFoundCounted: boolean; onUpload: () => void } };
    expect(out.missingPage.notFoundLine).toBe("Q2 · Not marked yet — the check was interrupted. Upload these pages again to mark them (free).");
    expect(out.missingPage.notFoundCounted).toBe(false);
    expect(out.missingPage.onUpload).toBe(onUpload);
    const clean = withMissingPage(variant, paper([graded(1, 1, 1), graded(2, 3, 3)]), { onUpload }) as unknown as { missingPage?: unknown };
    expect(clean.missingPage).toBeUndefined();
  });
});

describe("GRADE-INTERRUPT-1 (c) · the copy says 'free' only when the server takes no check", () => {
  const notFoundRow = unreadable(4, 3); // a page too blurry to read: listed, and an ordinary check
  const resp = (rows: WorksheetQuestionGrade[]) => ({ results: rows }) as unknown as WorksheetGradeResponse;
  it("remarkIsOnlyInterrupted: only a list of interrupted questions (the one case the server takes no check for)", () => {
    expect(remarkIsOnlyInterrupted(paperMissingSummary(resp([graded(1, 2, 2), interrupted(2, 3), interrupted(3, 3)])))).toBe(true);
    expect(remarkIsOnlyInterrupted(paperMissingSummary(resp([graded(1, 2, 2), interrupted(2, 3), notFoundRow])))).toBe(false); // mixed: an ordinary check
    expect(remarkIsOnlyInterrupted(paperMissingSummary(resp([graded(1, 2, 2), notFoundRow])))).toBe(false);
    expect(remarkIsOnlyInterrupted(paperMissingSummary(resp([graded(1, 2, 2)])))).toBe(false);
    expect(remarkIsOnlyInterrupted(null)).toBe(false);
  });
  it("the line and the hosts: 'does not use one of this paper's checks' only behind remarkIsOnlyInterrupted; the uses-a-check line stays for everything else", () => {
    expect(INTERRUPTED_FREE_LINE).toBe("This does not use one of this paper's checks.");
    const root = path.resolve(__dirname, "..");
    for (const rel of ["pages/FullMockPage.tsx", "pages/ChapterTestPage.tsx"]) {
      const src = fs.readFileSync(path.join(root, rel), "utf8");
      // CHECKS-POLICY-1: once the policy is live, the not-read / not-received re-upload has its own capped free line (UNREAD_FREE_LINE);
      // the unconditional interrupted-free line still sits ONLY behind remarkIsOnlyInterrupted.
      expect(src, rel).toMatch(/remarkIsOnlyInterrupted\(paperMissingSummary\(markContext\(missing\)!\.response\)\) \? INTERRUPTED_FREE_LINE : checksPolicyLive\(\) \? UNREAD_FREE_LINE : ADD_PAGES_USES_CHECK_LINE/);
    }
  });
});

describe("GRADE-INTERRUPT-1 · a several-page upload re-grading NOT-FOUND questions (the 10 Dec box, any page count)", () => {
  const nf = (n: number) => ({ qNumber: n, couldNotRead: true, totalMarks: 3, note: "We couldn't find your answer to this question on the uploaded pages, so it has not been marked." }) as WorksheetQuestionGrade;
  it("★ one reply graded from a 3-page PDF merges the 4 listed questions; the marked ones stay; the summary lists nothing after", () => {
    const rows = [graded(1, 2, 2), nf(5), nf(6), graded(7, 2, 2), nf(8), nf(9)];
    const before = { ok: true, results: rows, totalQuestions: 6, gradedCount: 2, pendingCount: 4, gradedMarksAwarded: 5, gradedMarksTotal: 5, worksheetTotalMarks: 17, summary: "x" } as unknown as WorksheetGradeResponse;
    const sum = paperMissingSummary(before)!;
    expect(sum.notFound).toEqual([5, 6, 8, 9]);
    expect(sum.interrupted).toEqual([]);
    expect(remarkIsOnlyInterrupted(sum)).toBe(false); // an ordinary check, as ruled on 10 Dec
    const reply = { ok: true, results: [graded(5, 3, 2), graded(6, 3, 3), graded(8, 3, 1), graded(9, 3, 3)], totalQuestions: 4, gradedCount: 4, pendingCount: 0 } as unknown as WorksheetGradeResponse;
    const { response, changed } = mergeMissingPageReply(before, sum.indexes, reply);
    expect(changed).toEqual([1, 2, 4, 5]);
    expect(response.results[0]).toEqual(rows[0]);
    expect(response.results[3]).toEqual(rows[3]);
    expect(response.gradedCount).toBe(6);
    expect(response.gradedMarksAwarded).toBe(2 + 2 + 2 + 3 + 1 + 3);
    expect(paperMissingSummary(response)).toBeNull();
  });
});
