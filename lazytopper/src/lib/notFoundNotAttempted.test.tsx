/**
 * LIVE-FIX-1 #5 (owner ruling 23 Nov 2026, 23:05 IST; review rulings B2 / S3 / NIT4, 24 Nov) - on a Chapter Test / Full Mock a
 * written question NOT FOUND on the uploaded pages is "Not attempted · 0" (like a CBSE board paper) - graded, in the paper's total,
 * never a mistake - ONLY when the server COUNTED the check: the share of written questions it could not support is below its
 * TS-RECHECK-1 UNREADABLE_SHARE and real written work was graded. Otherwise nothing converts (not marked yet, record partial, the
 * free re-check note). The helper line asks for ALL the pages (a new upload replaces the last check). Pins the shared builder
 * (buildChapterTestResponse -> buildFullMockResponse), the SessionRecord status the board trend / estimate read, the scorecard
 * (live + re-open), the result-card line and the graded PDF.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "../services/worksheetSessionStore";

vi.mock("../components/packs/PackPromoLazy", () => ({ default: () => null }));
vi.mock("../components/results/ScorecardUpgradeLine", () => ({ default: () => null }));

import { buildChapterTestResponse, scoreObjectiveSection } from "../services/chapterTestGradeService";
import { buildFullMockResponse } from "../services/fullMockGradeService";
import { buildChapterTestSessionRecord, buildFullMockSessionRecord } from "../services/sessionRecords";
import { isFullyGradedFullPaper, buildBoardScoreView } from "./fullmock/boardEstimate";
import { gradeStateOf, isGradedQuestion, isLossOnlyNotAttempted, isNotFoundOnPages, paperMarksLost } from "./mistakeDisplay";
import {
  ADD_PAGES_USES_CHECK_LINE,
  NOT_FOUND_ADD_PAGE_ACTION,
  NOT_FOUND_NOT_ATTEMPTED_NOTE,
  SERVER_NO_ANSWER_ON_PAGE_NOTE,
  UNREADABLE_SHARE,
  isNotFoundNotAttempted,
  notCountedReasonOf,
  notFoundAddPageLine,
  notFoundNotAttemptedQNumbers,
  notFoundSummary,
} from "./notFoundNotAttempted";
import { checkNotCountedLine } from "../services/packs";
import { paperGradeStatus, paperMarksScore, resultCardParts } from "../components/results/scoreTotals";
import { boardScoreFor, fullMockChapterLensNote, deriveFullMockChapterLens, fullMockScorecardVariant, withMissingPage } from "../components/results/scorecardVariants";
import { chapterTestScorecardVariant, storedChapterTestScorecardVariant, storedFullMockScorecardVariant } from "../components/results/scorecardBankLenses";
import ResultsScorecard from "../components/results/ResultsScorecard";
import NotFoundAddPageLine from "../components/chaptertest/NotFoundAddPageLine";
import { WorksheetGradedPrintDoc } from "../components/worksheet/WorksheetGradedPrintDoc";

afterEach(() => cleanup());

const NOT_FOUND_SERVER =
  "We couldn't find your answer to this question on the uploaded pages, so it has not been marked — if you answered it, add that page (with the question number beside it) and check again.";

const mcq = (qNumber: number): PersistedWorksheetQuestion => ({
  qNumber, id: `nf-${qNumber}`, subject: "Maths", topicKey: "triangles", topicLabel: "Triangles", section: "A", marks: 1,
  questionText: `MCQ ${qNumber}`, options: ["(a) 1", "(b) 2", "(c) 3", "(d) 4"], answer: "(b)",
} as unknown as PersistedWorksheetQuestion);
const written = (qNumber: number, marks: number): PersistedWorksheetQuestion => ({
  qNumber, id: `nf-${qNumber}`, subject: "Maths", topicKey: "triangles", topicLabel: "Triangles", section: marks >= 4 ? "E" : "C", marks,
  questionText: `Written ${qNumber}`,
} as unknown as PersistedWorksheetQuestion);

// An 80-mark full-length paper like the live run's: 20 MCQs (Q1-Q20) + 18 written questions (Q21-Q38: 12 x 3 + 6 x 4 = 60 marks).
const WRITTEN = Array.from({ length: 18 }, (_, i) => written(21 + i, i < 12 ? 3 : 4));
const MARKS = new Map(WRITTEN.map((q) => [q.qNumber, Number(q.marks)]));
const PAPER = {
  worksheetId: "fm-ts1-m1--live-fix-1", subject: "Maths", totalMarks: 80, createdAt: "2026-11-23T17:30:00.000Z",
  questions: [...Array.from({ length: 20 }, (_, i) => mcq(i + 1)), ...WRITTEN],
} as unknown as PersistedWorksheet;
const OBJECTIVE = scoreObjectiveSection(PAPER.questions.filter((q) => q.section === "A"), { 1: "(b)" }); // Q1 right, Q2-Q20 blank

const graded = (q: number, awarded: number): WorksheetQuestionGrade => {
  const total = MARKS.get(q) ?? 3;
  return {
    qNumber: q, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: Math.round((awarded / total) * 100),
    annotatedSteps: [{ stepNumber: 1, description: "x", status: awarded === total ? "correct" : "partial", marksAwarded: awarded, marksDeducted: total - awarded } as never],
    mistakeSummary: { conceptual: awarded === total ? 0 : 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
  };
};
const blank = (q: number): WorksheetQuestionGrade => {
  const total = MARKS.get(q) ?? 3;
  return { qNumber: q, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: 0, annotatedSteps: [], marksLostByType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: total, untyped: 0 } };
};
const notFound = (q: number): WorksheetQuestionGrade =>
  ({ qNumber: q, couldNotRead: true, totalMarks: MARKS.get(q) ?? 3, marksAwarded: 0, note: NOT_FOUND_SERVER, notGraded: "unreadable", _reason: "notInInventory" } as unknown as WorksheetQuestionGrade);
const unreadable = (q: number): WorksheetQuestionGrade =>
  ({ qNumber: q, couldNotRead: true, totalMarks: MARKS.get(q) ?? 3, marksAwarded: 0, note: "The photo is too blurry to read", notGraded: "unreadable" } as WorksheetQuestionGrade);
// As postprocess.cjs `unattempted(R.NO_ANSWER_ON_PAGE_NOTE, 'firstLineNotInWork')` sends it (`_reason` is not sent).
const noAnswerOnPage = (q: number): WorksheetQuestionGrade => ({ ...blank(q), teacherNote: SERVER_NO_ANSWER_ON_PAGE_NOTE });
const mismatch = (q: number): WorksheetQuestionGrade => ({ ...graded(q, 0), answerMismatch: true } as WorksheetQuestionGrade);

/** The 18 written rows: `pick(q)` decides each one (default: graded full marks). */
const sheet = (pick: (q: number) => WorksheetQuestionGrade | null = () => null): WorksheetQuestionGrade[] =>
  WRITTEN.map((w) => pick(w.qNumber) ?? graded(w.qNumber, MARKS.get(w.qNumber)!));
const subjective = (results: WorksheetQuestionGrade[]): WorksheetGradeResponse => ({
  ok: true, worksheetId: PAPER.worksheetId, results, totalQuestions: results.length,
  gradedCount: results.filter((r) => isGradedQuestion(r)).length, pendingCount: results.filter((r) => !isGradedQuestion(r)).length,
  gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 80,
});
const fm = (rows: WorksheetQuestionGrade[]) =>
  buildFullMockResponse({ paper: PAPER, objective: OBJECTIVE, subjectiveQuestions: WRITTEN, subjectiveResponse: subjective(rows) });
const ct = (rows: WorksheetQuestionGrade[]) =>
  buildChapterTestResponse({ paper: PAPER, objective: OBJECTIVE, subjectiveQuestions: WRITTEN, subjectiveResponse: subjective(rows) });

// 2 / 18 not found (Q33, Q34: 4 marks each), Q21 part-marked 1 / 3, the rest full marks.
const TWO = () => fm(sheet((q) => (q === 33 || q === 34 ? notFound(q) : q === 21 ? graded(21, 1) : null)));
// The live run: only Q21 on the page (2 / 3), 17 / 18 not found.
const SEVENTEEN = () => fm(sheet((q) => (q === 21 ? graded(21, 2) : notFound(q))));

describe("the server's rule decides (REVIEW S3)", () => {
  it("pinned to what the server SENDS: its not-found note is read as not found, its no-answer note counts as unsupported, the share is its constant", () => {
    const require = createRequire(import.meta.url);
    const R = require("../../server/grading/rules.cjs") as Record<string, unknown>;
    // RE-REVIEW SF1: the client's mirror IS the server's string, and a row carrying it (as postprocess.cjs `unattempted` sends it:
    // graded 0, its whole loss not attempted) pushes the share up.
    expect(SERVER_NO_ANSWER_ON_PAGE_NOTE).toBe(R.NO_ANSWER_ON_PAGE_NOTE);
    expect(isNotFoundOnPages({ qNumber: 1, couldNotRead: true, totalMarks: 3, note: String(R.NOT_FOUND_ON_PAGE_NOTE), notGraded: "unreadable" } as WorksheetQuestionGrade)).toBe(true);
    expect(notCountedReasonOf([noAnswerOnPage(21), graded(22, 3)])).toBe("not-found");
    // The share is the server's TS-RECHECK-1 constant (testSeriesChecks.cjs is not required here: it loads Firestore wiring).
    const checks = readFileSync(resolve(__dirname, "../../server/services/testSeriesChecks.cjs"), "utf8");
    expect(checks).toContain(`const UNREADABLE_SHARE = ${UNREADABLE_SHARE};`);
  });

  it("MISSING-PAGE-1 (owner ruling 10 Dec, supersedes REVIEW S3's share gate for not-found): 4 not found + 1 no-answer-on-page out of 10 -> the 4 convert", () => {
    const ten = (rows: WorksheetQuestionGrade[]) =>
      buildFullMockResponse({ paper: PAPER, objective: OBJECTIVE, subjectiveQuestions: WRITTEN, subjectiveResponse: subjective(rows) });
    const rows = [notFound(21), notFound(22), notFound(23), notFound(24), noAnswerOnPage(25), graded(26, 3), graded(27, 3), graded(28, 3), graded(29, 2), graded(30, 3)];
    const r = ten(rows);
    expect(notFoundNotAttemptedQNumbers(r.results)).toEqual([21, 22, 23, 24]);
    expect(r.pendingCount).toBe(0);
    expect(buildFullMockSessionRecord({ paper: PAPER, code: "FM-M-05", subject: "maths", response: r, uid: "u1" }).status).toBe("graded");
  });

  it("2 / 18 not found -> those 2 are GRADED 'Not attempted · 0' in the total: X / 80 final, nothing pending", () => {
    const r = TWO();
    for (const n of [33, 34]) {
      const row = r.results.find((x) => x.qNumber === n)!;
      expect(isNotFoundNotAttempted(row)).toBe(true);
      expect(row.marksAwarded).toBe(0);
      expect(row.marksLostByType?.unattempted).toBe(4);
      expect(isLossOnlyNotAttempted(row)).toBe(true); // never a mistake
      expect(row.teacherNote).toBe(NOT_FOUND_NOT_ATTEMPTED_NOTE);
    }
    expect(r.pendingCount).toBe(0);
    expect(r.gradedMarksTotal).toBe(80);
    expect(r.gradedMarksAwarded).toBe(51); // Q1 (1) + Q21 (1) + the other 15 written at full marks (49)
    expect(paperMarksScore(r).notMarked).toBeNull();
    expect(paperGradeStatus(r)).toBe("fully graded");
    expect(resultCardParts(r)).toEqual({ status: "fully graded", score: "51 / 80", tail: "" });
    expect(notFoundSummary(r.results)).toEqual({ mode: "not-attempted", qNumbers: [33, 34] });
    const pm = paperMarksLost(r.results)!;
    expect(pm.byType.unattempted).toBe(19 + 8); // the blank MCQs + the two missing answers: not attempted, never a mistake type
  });

  it("17 / 18 not found (the LIVE-FIX-1 run; and FM-M-07): every not-found answer is 'Not attempted · 0'; the record is graded; whether the SERVER counted the check is still told", () => {
    const r = SEVENTEEN();
    expect(notFoundNotAttemptedQNumbers(r.results)).toHaveLength(17);
    expect(r.pendingCount).toBe(0);
    expect(paperGradeStatus(r)).toBe("fully graded");
    expect(paperMarksScore(r).notMarked).toBeNull();
    const rec = buildFullMockSessionRecord({ paper: PAPER, code: "FM-M-01", subject: "maths", response: r, uid: "u1" });
    expect(rec.status).toBe("graded");
    expect(notFoundSummary(r.results)?.mode).toBe("not-attempted");
    expect(notCountedReasonOf(r.results)).toBe("not-found"); // TS-RECHECK-1's own copy is unchanged
    expect(checkNotCountedLine(notCountedReasonOf(r.results))).toBe("This check wasn't counted — half or more of the answers couldn't be found or read on the pages. Add all your pages and check again. This free re-check is given once per paper.");
  });

  it("missing + unreadable + another question's answer: the missing ones convert, the unreadable and the mismatch stay not marked", () => {
    const r = fm(sheet((q) => (q <= 25 ? notFound(q) : q <= 28 ? unreadable(q) : q === 29 ? mismatch(q) : null)));
    expect(notFoundNotAttemptedQNumbers(r.results)).toEqual([21, 22, 23, 24, 25]);
    expect(gradeStateOf(r.results.find((x) => x.qNumber === 26)!)).toBe("could-not-read"); // unreadable stays not marked
    expect(gradeStateOf(r.results.find((x) => x.qNumber === 29)!)).toBe("answer-mismatch"); // and the mismatch too
    expect(r.pendingCount).toBe(4);
    expect(paperGradeStatus(r)).toBe("graded");
  });

  it("an all-blank sheet (nothing really written was graded) -> nothing converts", () => {
    const r = fm(sheet((q) => (q === 38 ? notFound(q) : blank(q))));
    expect(r.results.some((x) => isNotFoundNotAttempted(x))).toBe(false);
    expect(r.pendingCount).toBe(1);
  });

  it("Chapter Test: the same builder, the same rule, and its record is 'graded'", () => {
    const r = ct(sheet((q) => (q === 33 ? notFound(q) : null)));
    expect(r.pendingCount).toBe(0);
    expect(notFoundNotAttemptedQNumbers(r.results)).toEqual([33]);
    expect(buildChapterTestSessionRecord({ paper: PAPER, code: "CT-M-TRI-01", subject: "maths", topicKey: "triangles", response: r, uid: "u1" }).status).toBe("graded");
  });
});

describe("the saved record and the board view", () => {
  it("a counted check with missing answers -> status graded, 80-mark total -> eligible for the trend / estimate", () => {
    const rec = buildFullMockSessionRecord({ paper: PAPER, code: "FM-M-01", subject: "maths", response: TWO(), uid: "u1" });
    expect(rec).toMatchObject({ status: "graded", marksTotal: 80, marksAwarded: 51 });
    expect(isFullyGradedFullPaper(rec as never)).toBe(true);
    const view = buildBoardScoreView({ paper: { awarded: 51, total: 80, pendingCount: TWO().pendingCount, notMarkedMarks: 0 }, scores: [{ id: "a", score: 40, gradedAt: 1 }, { id: "FM-M-01", score: 51, gradedAt: 2 }] });
    expect(view?.scoreLine).toBe("You scored 51 / 80 on a full CBSE-pattern paper.");
    expect(view?.estimate).not.toBeNull();
  });
});

describe("MISSING-PAGE-1 — the scorecard (live + re-open), the result card and the PDF: the box replaces 'upload all your pages again'", () => {
  const view = { scoreLine: "You scored 51 / 80 on a full CBSE-pattern paper.", trend: { points: [40, 51], changeLine: "x" }, estimate: { line: "e", smallPrint: "s" }, estimateHint: null };
  const LINE = "If you answered these, upload all your pages again, including the missing one";

  it("Full Mock live: fully graded, final X / 80, the board view kept whole, the box + 'Upload the missing / clearer page'", () => {
    const onUpload = vi.fn();
    const v = withMissingPage(fullMockScorecardVariant({ name: "Maths · Full-Length Test 1", code: "FM-M-01", phase: "full", response: TWO(), questions: PAPER.questions, boardScore: view }), TWO(), { onUpload });
    expect(v.subtitle).toBe("FM-M-01 · fully graded · saved to your progress");
    expect(v.score).toMatchObject({ kind: "marks", awarded: 51, total: 80 });
    expect(v.boardScore).toEqual(boardScoreFor(view, false));
    expect(v.notFoundNotAttempted).toBeNull();
    render(<ResultsScorecard variant={v} onClose={() => {}} />);
    expect(screen.getByTestId("sc-missing-page-not-found").textContent).toBe("Q33, Q34 · No answer found on your pages — counted as Not attempted · 0.");
    // owner UX ruling (10 Dec): nothing is owed for an answer the student simply did not know
    expect(screen.getByTestId("sc-missing-page-nothing-owed").textContent).toBe("Didn't answer these? Nothing to do — the model answers are in your graded sheet.");
    expect(screen.getByTestId("sc-missing-page-not-found-sec").textContent).toContain("Missed a page? Upload the missing page — only these questions will be checked.");
    expect(screen.queryByTestId("sc-not-found-not-attempted")).toBeNull();
    expect(document.body.textContent).not.toContain("upload all your pages again");
    expect(document.body.textContent).not.toContain("Upload all pages again");
    expect(screen.getByTestId("sc-missing-page-btn").textContent).toBe("Upload the missing page");
    fireEvent.click(screen.getByTestId("sc-missing-page-btn"));
    expect(onUpload).toHaveBeenCalledTimes(1);
  });

  it("a page too blurry: listed apart ('Page too blurry to read'), still not marked; the strip does not repeat it", () => {
    const r = fm(sheet((q) => (q === 33 ? notFound(q) : q === 34 ? unreadable(q) : null)));
    const v = withMissingPage(fullMockScorecardVariant({ name: "M", code: "FM-M-01", phase: "full", response: r, questions: PAPER.questions }), r, { onUpload: () => {} });
    render(<ResultsScorecard variant={v} onClose={() => {}} />);
    expect(screen.getByTestId("sc-missing-page-not-found").textContent).toBe("Q33 · No answer found on your pages — counted as Not attempted · 0.");
    expect(screen.getByTestId("sc-missing-page-unreadable").textContent).toBe("Q34 · Page too blurry to read — ");
    // its own section and button: "Q34 · Page too blurry to read — [upload a clearer photo]" (still not graded)
    expect(screen.getByTestId("sc-missing-page-clearer-btn").textContent).toBe("upload a clearer photo");
    expect(document.querySelector('[data-grade-state="not-found"]')).toBeNull();
    expect(document.body.textContent).not.toContain("re-upload those pages");
  });

  it("the biggest-loss line ignores the not-found marks (not attempted)", () => {
    const lens = deriveFullMockChapterLens(fm(sheet((q) => (q === 33 ? notFound(q) : null))), PAPER.questions);
    expect(lens?.[0].lost).toBeGreaterThan(0);
    expect(fullMockChapterLensNote(lens)).toBeNull();
  });

  it("re-opened Full Mock / Chapter Test records read the stored payload the same way; no handler -> no button", () => {
    const r = TWO();
    const rec = buildFullMockSessionRecord({ paper: PAPER, code: "FM-M-01", subject: "maths", response: r, uid: "u1" });
    const fmStored = storedFullMockScorecardVariant(rec, { gradedDateLabel: "23 Nov 2026", response: r, onDone: () => {} });
    expect(fmStored.notFoundNotAttempted).toMatchObject({ questions: ["Q33", "Q34"] });
    expect(fmStored.notFoundNotAttempted?.onAddPage).toBeUndefined();
    expect(fmStored.score).toMatchObject({ awarded: 51, total: 80 });
    const c = ct(sheet((q) => (q === 33 ? notFound(q) : null)));
    const ctRec = buildChapterTestSessionRecord({ paper: PAPER, code: "CT-M-TRI-01", subject: "maths", topicKey: "triangles", response: c, uid: "u1" });
    const ctStored = storedChapterTestScorecardVariant(ctRec, { gradedDateLabel: "23 Nov 2026", response: c, onDone: () => {} });
    expect(ctStored.notFoundNotAttempted).toMatchObject({ questions: ["Q33"], line: "If you answered this, upload all your pages again, including the missing one" });
    const ctLive = chapterTestScorecardVariant({ name: "Triangles · Test #1", code: "CT-M-TRI-01", phase: "full", response: c });
    expect(ctLive.subtitle).toBe("CT-M-TRI-01 · fully graded");
  });

  it("the result card's line, and nothing on a paper with no missing answer", () => {
    const onAddPage = vi.fn();
    render(<NotFoundAddPageLine response={TWO()} onAddPage={onAddPage} />);
    expect(screen.getByTestId("ct-missing-page").textContent).toBe("Q33, Q34 · No answer found on your pages — counted as Not attempted · 0. Didn't answer these? Nothing to do — the model answers are in your graded sheet. Missed a page? Upload the missing page — only these questions will be checked.");
    fireEvent.click(screen.getByTestId("ct-add-page"));
    expect(onAddPage).toHaveBeenCalled();
    cleanup();
    const { container } = render(<NotFoundAddPageLine response={fm(sheet())} />);
    expect(container.textContent).toBe("");
    expect(ADD_PAGES_USES_CHECK_LINE).toBe("It uses one of this paper's checks."); // RE-REVIEW SF2: no promise of a free re-check
  });

  it("the graded PDF: the summary lines, NO instruction or button (a printed sheet cannot upload)", () => {
    const r = fm(sheet((q) => (q === 33 || q === 35 ? notFound(q) : q === 34 ? unreadable(q) : null)));
    render(<WorksheetGradedPrintDoc ws={PAPER} response={r} name="Maths · Full-Length Test 1" code="FM-M-01" coaching="" kindLabel="Full Mock" />);
    expect(screen.getAllByTestId("gp-missing-page-line").map((e) => e.textContent)).toEqual([
      "Q33, Q35 · Not attempted · 0 — no answer found on your pages",
      "Q34 · Not graded — page could not be read",
    ]);
    const text = document.body.textContent || "";
    expect(text).not.toContain("upload all your pages");
    expect(text).not.toContain("Re-upload");
    expect(text).not.toContain("Upload the missing");
  });
});

describe("the not-counted note's reason (TS-RECHECK-1 copy)", () => {
  it("missing answers only -> not-found; an unreadable page only -> unreadable; both / mismatch / no check -> null (neutral)", () => {
    expect(notCountedReasonOf(SEVENTEEN().results)).toBe("not-found");
    expect(notCountedReasonOf(fm(sheet((q) => (q <= 30 ? unreadable(q) : null))).results)).toBe("unreadable");
    expect(notCountedReasonOf(fm(sheet((q) => (q <= 25 ? notFound(q) : q <= 30 ? unreadable(q) : null))).results)).toBeNull();
    expect(notCountedReasonOf(fm(sheet((q) => (q <= 30 ? mismatch(q) : null))).results)).toBeNull();
    expect(notCountedReasonOf(null)).toBeNull();
    expect(checkNotCountedLine(null)).toBe("This check wasn't counted — add any missing or unclear pages and check again. This free re-check is given once per paper.");
  });
});
