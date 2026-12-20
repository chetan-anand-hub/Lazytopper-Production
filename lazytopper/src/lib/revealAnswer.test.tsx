// REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — "I didn't answer this — show the answer".
// The pure rule (which rows, the revealed row, the totals), the scorecard block (confirm first; the answers), and the four grade
// services' reveal (server first — nothing changes when it refuses; no Mistake Intelligence; the paper re-saved).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";

const recordRevealOnServer = vi.fn(async (_a: unknown) => ({ ok: true }) as { ok: true } | { ok: false; message: string });
vi.mock("../services/revealAnswerClient", () => ({ recordRevealOnServer: (a: unknown) => recordRevealOnServer(a) }));
const recordMistake = vi.fn(async () => ({ outcome: "logged", bridged: false }));
vi.mock("../services/mistakeIntelligence", async (orig) => ({ ...(await orig<typeof import("../services/mistakeIntelligence")>()), recordMistake: (...a: unknown[]) => recordMistake(...(a as [])) }));
const recordAttempt = vi.fn();
vi.mock("../services/practiceInsights", async (orig) => ({ ...(await orig<typeof import("../services/practiceInsights")>()), recordAttempt: (...a: unknown[]) => recordAttempt(...(a as [])) }));
const saveWorksheetGrade = vi.fn();
vi.mock("../services/worksheetSessionStore", async (orig) => ({ ...(await orig<typeof import("../services/worksheetSessionStore")>()), saveWorksheetGrade: (...a: unknown[]) => saveWorksheetGrade(...(a as [])) }));

import {
  REVEALED_NOTE,
  applyReveal,
  awaitingUploadResponse,
  carryRevealedAnswers,
  revealPick,
  asRevealedRow,
  bankModelOf,
  isRevealableRow,
  revealableRows,
  revealedModelOf,
  withRevealedModels,
} from "./revealAnswer";
import { REVEAL_ANSWER_ACTION, REVEAL_CONFIRM_COPY } from "./revealAnswerCopy";
import { asNotFoundNotAttempted, notFoundAsNotAttempted } from "./notFoundNotAttempted";
import { isGradedQuestion, isQuestionNotAttempted } from "./mistakeDisplay";
import { isBankMarkableRow } from "../services/markOnPhoto";
import { withRevealAnswer } from "../components/results/scorecardVariants";
import RevealAnswerBlock from "../components/results/RevealAnswerBlock";
import { buildChapterTestResponse, recordChapterTestQuestion, revealChapterTestQuestion, scoreObjectiveSection } from "../services/chapterTestGradeService";
import { buildQuickPracticeResponse } from "../services/quickPracticeSessionService";
import { chapterTestScorecardVariant } from "../components/results/scorecardBankLenses";
import { isAwaitingUploadRow } from "./revealAnswerCopy";
import { revealFullMockQuestion } from "../services/fullMockGradeService";
import { revealWorksheetQuestion } from "../services/worksheetGradeService";
import type { PersistedWorksheet } from "../services/worksheetSessionStore";
import { notAnsweredLine } from "../components/results/GradedSheetParts";
import { WorksheetGradedPrintDoc } from "../components/worksheet/WorksheetGradedPrintDoc";
import { CheckImproveGradedPrintDoc, storedCheckImprovePrintProps } from "../components/checkimprove/CheckImproveGradedPrintDoc";
import { REVEALED_SHEET_LINE } from "./revealAnswerCopy";

const graded = (qNumber: number, awarded: number, total: number): WorksheetQuestionGrade => ({
  qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: 0,
  annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
});
const unread = (qNumber: number, total: number, note = "We couldn't read this answer."): WorksheetQuestionGrade =>
  ({ qNumber, couldNotRead: true, totalMarks: total, note }) as WorksheetQuestionGrade;
const notFound = (qNumber: number, total: number) => unread(qNumber, total, "Answer not found on the uploaded pages.");

const PAPER = {
  worksheetId: "ct-1-quadratic-equations--abc",
  createdAt: "2026-12-09T10:00:00.000Z",
  title: "Quadratic Equations",
  subject: "Maths",
  grade: "10",
  sectionFilter: "All",
  totalMarks: 7,
  questions: [
    { qNumber: 1, id: "qe-a-1", subject: "Maths", topicKey: "quadratic-equations", topicLabel: "Quadratic Equations", section: "A", marks: 1, questionText: "Which is a root of x^2 - 4 = 0?", options: ["1", "2", "3", "4"], answer: "2" },
    { qNumber: 2, id: "qe-c-4", subject: "Maths", topicKey: "quadratic-equations", topicLabel: "Quadratic Equations", section: "C", marks: 3, questionText: "Solve x^2 - 5x + 6 = 0.", solutionSteps: ["Factorise: (x-2)(x-3)=0", "Roots"], finalAnswer: "x = 2, 3" },
    { qNumber: 3, id: "qe-c-5", subject: "Maths", topicKey: "quadratic-equations", topicLabel: "Quadratic Equations", section: "C", marks: 3, questionText: "Find k.", solutionSteps: ["D = 0"], finalAnswer: "k = 4" },
  ],
} as unknown as PersistedWorksheet;

const paper = (rows: WorksheetQuestionGrade[]): WorksheetGradeResponse => ({
  ok: true, worksheetId: PAPER.worksheetId, results: rows, totalQuestions: rows.length,
  gradedCount: rows.filter(isGradedQuestion).length, pendingCount: rows.filter((r) => !isGradedQuestion(r)).length,
  gradedMarksAwarded: 1, gradedMarksTotal: 1, worksheetTotalMarks: 7,
});

beforeEach(() => {
  recordRevealOnServer.mockReset();
  recordRevealOnServer.mockResolvedValue({ ok: true });
  recordMistake.mockClear();
  recordAttempt.mockClear();
  saveWorksheetGrade.mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("which rows can be revealed", () => {
  it("R2 (SCORECARD-HONEST-1): not marked (unread / mismatch / not graded) only - a 'Not attempted · 0' row (not found, blank) has NO reveal; never graded, out-of-scope or already revealed", () => {
    const mismatch = { ...graded(4, 0, 3), answerMismatch: true } as WorksheetQuestionGrade;
    const outOfScope = { qNumber: 5, couldNotRead: false, totalMarks: 3, notGraded: "outOfScope" } as unknown as WorksheetQuestionGrade;
    const rows = [graded(1, 1, 1), unread(2, 3), asNotFoundNotAttempted(notFound(3, 3)), mismatch, outOfScope, asRevealedRow(unread(6, 2))];
    expect(rows.map(isRevealableRow)).toEqual([false, true, false, true, false, false]);
    expect(revealableRows(paper(rows)).map((r) => r.qNumber)).toEqual([2, 4]);
  });
});

describe("the revealed row", () => {
  it("is Not attempted · 0, final (graded), never a mistake, never markable again, and keeps an Answer Checker solution", () => {
    const sol = { steps: [{ description: "Factorise", working: "(x-2)(x-3)=0", marks: 2 }], totalMarks: 3 };
    const row = asRevealedRow({ ...unread(2, 3), modelSolution: sol } as WorksheetQuestionGrade);
    expect(isGradedQuestion(row)).toBe(true);
    expect(isQuestionNotAttempted(row)).toBe(true);
    expect(row.marksAwarded).toBe(0);
    expect(row.teacherNote).toBe(REVEALED_NOTE);
    expect(row.marksLostByType?.unattempted).toBe(3);
    expect(row.mistakeSummary).toEqual({ conceptual: 0, calculation: 0, silly: 0, presentation: 0 });
    expect(row.couldNotRead).toBe(false);
    expect((row as { note?: unknown }).note).toBeUndefined();
    expect(isBankMarkableRow(row)).toBe(false);
    expect(row.modelSolution).toEqual(sol);
    expect(revealedModelOf(row)?.steps).toEqual(["Factorise — (x-2)(x-3)=0"]);
    expect(notAnsweredLine(row)).toMatch(/chose to see the answer/);
  });

  it("applyReveal: only that row, the 0 counts in the graded total (final), the paper's own full marks kept", () => {
    const resp = paper([graded(1, 1, 1), unread(2, 3), unread(3, 3)]);
    const next = applyReveal(resp, [1], () => bankModelOf(PAPER.questions[1]));
    expect(next.results[1].revealedAnswer).toBe(true);
    expect(next.results[1].revealedModel).toEqual({ steps: ["Factorise: (x-2)(x-3)=0", "Roots"], finalAnswer: "x = 2, 3", options: null, questionId: "qe-c-4" });
    expect(next.results[2]).toBe(resp.results[2]);
    expect([next.gradedCount, next.pendingCount, next.gradedMarksAwarded, next.gradedMarksTotal, next.worksheetTotalMarks]).toEqual([2, 1, 1, 4, 7]);
    expect(applyReveal(resp, [0])).toBe(resp); // a graded row is never revealed
  });

  it("SOLUTION-DIAGRAMS-1: the model carries its bank row id (for the reference diagram); CONTROL: no id, no questionId key", () => {
    expect(bankModelOf(PAPER.questions[1])?.questionId).toBe("qe-c-4");
    const { id: _drop, ...noId } = PAPER.questions[1];
    expect(bankModelOf(noId)).not.toHaveProperty("questionId");
  });

  it("an MCQ's answer is its options with the ✓ on the key", () => {
    const m = bankModelOf(PAPER.questions[0])!;
    expect(m.options?.map((o) => [o.letter, o.text, o.correct])).toEqual([["a", "1", false], ["b", "2", true], ["c", "3", false], ["d", "4", false]]);
  });

  it("a later grade's server row gets its bank answer back from the paper (by number)", () => {
    const serverRow = { ...graded(2, 0, 3), revealedAnswer: true as const };
    const back = withRevealedModels(paper([serverRow]), PAPER.questions);
    expect(back.results[0].revealedModel?.finalAnswer).toBe("x = 2, 3");
  });

  it("a revealed row stays revealed; a not-found row is 'Not attempted · 0' (MISSING-PAGE-1 ruling: no share gate for not-found)", () => {
    const rows = [graded(1, 2, 3), notFound(2, 3), asRevealedRow(unread(3, 3)), asRevealedRow(unread(4, 3))];
    const out = notFoundAsNotAttempted(rows);
    expect(out[1].notFoundOnPages).toBe(true);
    expect(out[2]).toEqual(rows[2]);
    expect(out[3]).toEqual(rows[3]);
  });
});

describe("the scorecard block", () => {
  const resp = () => paper([graded(1, 1, 1), unread(2, 3), asRevealedRow(unread(3, 3), bankModelOf(PAPER.questions[2]))]);

  it("asks first; only 'Show the answer' reveals, 'Cancel' changes nothing", () => {
    const onReveal = vi.fn();
    const v = withRevealAnswer({ surface: "chapter-test" } as never, resp(), { onReveal }) as { revealAnswer?: Parameters<typeof RevealAnswerBlock>[0]["block"] };
    expect(v.revealAnswer?.items).toEqual([{ index: 1, label: "Q2" }]);
    render(<RevealAnswerBlock block={v.revealAnswer!} />);
    fireEvent.click(screen.getByRole("button", { name: `${REVEAL_ANSWER_ACTION} for Q2` }));
    expect(screen.getByTestId("sc-reveal-confirm").textContent).toContain(REVEAL_CONFIRM_COPY);
    fireEvent.click(screen.getByTestId("sc-reveal-no"));
    expect(screen.queryByTestId("sc-reveal-confirm")).toBeNull();
    expect(onReveal).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: `${REVEAL_ANSWER_ACTION} for Q2` }));
    fireEvent.click(screen.getByTestId("sc-reveal-yes"));
    expect(onReveal).toHaveBeenCalledWith(1);
  });

  it("shows each revealed answer with Not attempted · 0 / N", () => {
    const v = withRevealAnswer({ surface: "chapter-test" } as never, resp(), { onReveal: vi.fn() }) as { revealAnswer?: Parameters<typeof RevealAnswerBlock>[0]["block"] };
    render(<RevealAnswerBlock block={v.revealAnswer!} />);
    const shown = screen.getByTestId("sc-revealed").textContent ?? "";
    expect(shown).toContain("Q3");
    expect(shown).toContain("Not attempted · 0 / 3 marks");
    expect(shown).toContain("k = 4");
  });

  it("SOLUTION-DIAGRAMS-1: a revealed bank answer shows its row's reference diagram (lazy); CONTROL: an unbound row shows none", async () => {
    const lpp = { qNumber: 9, id: "C12M-NCERT-12-1-5", marks: 3, solutionSteps: ["Diagram: ..."], finalAnswer: "Maximum Z = 18 at (4, 3)" };
    const row = asRevealedRow(unread(9, 3), bankModelOf(lpp));
    const v = withRevealAnswer({ surface: "chapter-test" } as never, paper([row]), { onReveal: null }) as { revealAnswer?: Parameters<typeof RevealAnswerBlock>[0]["block"] };
    const { container } = render(<RevealAnswerBlock block={v.revealAnswer!} />);
    const img = await screen.findByRole("img", { name: /corner points O\(0, 0\)/ });
    expect(img.getAttribute("src")).toMatch(/C12M-NCERT-12-1-5\.svg$/);
    cleanup();
    const plain = withRevealAnswer({ surface: "chapter-test" } as never, resp(), { onReveal: null }) as { revealAnswer?: Parameters<typeof RevealAnswerBlock>[0]["block"] };
    const ctl = render(<RevealAnswerBlock block={plain.revealAnswer!} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(ctl.container.querySelector("figure.lt-solfig")).toBeNull();
    expect(container).toBeDefined();
  });

  it("no handler (signed out / no paper copy) or the kill switch: no buttons, the revealed answers still shown", () => {
    const none = withRevealAnswer({ surface: "chapter-test" } as never, resp(), { onReveal: null }) as { revealAnswer?: { items: unknown[]; revealed: unknown[] } };
    expect(none.revealAnswer?.items).toEqual([]);
    expect(none.revealAnswer?.revealed).toHaveLength(1);
    vi.stubEnv("VITE_REVEAL_ANSWER_DISABLED", "1");
    const off = withRevealAnswer({ surface: "chapter-test" } as never, resp(), { onReveal: vi.fn() }) as { revealAnswer?: { items: unknown[] } };
    expect(off.revealAnswer?.items).toEqual([]);
    const nothing = withRevealAnswer({ surface: "chapter-test" } as never, paper([graded(1, 1, 1)]), { onReveal: vi.fn() }) as { revealAnswer?: unknown };
    expect(nothing.revealAnswer).toBeUndefined();
  });
});

describe("the grade services' reveal", () => {
  const user = null;
  it("Chapter Test: the server is told FIRST (the paper id + the question's text); the row is revealed and saved; no MI, no attempt", async () => {
    const out = await revealChapterTestQuestion({ user, paper: PAPER, code: "CT-M-QE-01", subject: "maths", topicKey: "quadratic-equations", response: paper([graded(1, 1, 1), unread(2, 3)]), index: 1 });
    expect(recordRevealOnServer).toHaveBeenCalledWith({ worksheetId: PAPER.worksheetId, questions: [{ qNumber: 2, questionText: "Solve x^2 - 5x + 6 = 0." }] });
    expect(out.kind).toBe("revealed");
    if (out.kind !== "revealed") return;
    expect(out.response.results[1].revealedAnswer).toBe(true);
    expect(saveWorksheetGrade).toHaveBeenCalledWith(PAPER.worksheetId, out.response);
    expect(recordMistake).not.toHaveBeenCalled();
    expect(recordAttempt).not.toHaveBeenCalled();
  });

  it("a server refusal changes NOTHING (no answer shown, nothing saved) and says so", async () => {
    recordRevealOnServer.mockResolvedValue({ ok: false, message: "We couldn't save that — nothing has changed. Please try again." });
    const resp = paper([graded(1, 1, 1), unread(2, 3)]);
    for (const out of [
      await revealChapterTestQuestion({ user, paper: PAPER, code: "C", subject: "maths", topicKey: "q", response: resp, index: 1 }),
      await revealFullMockQuestion({ user, paper: PAPER, code: "C", subject: "maths", response: resp, index: 1 }),
      await revealWorksheetQuestion({ user, worksheet: PAPER, response: resp, index: 1 }),
    ]) {
      expect(out).toEqual({ kind: "failed", message: "We couldn't save that — nothing has changed. Please try again." });
    }
    expect(saveWorksheetGrade).not.toHaveBeenCalled();
  });

  it("Full Mock and Worksheet reveal the same way; a graded row is never sent", async () => {
    const fm = await revealFullMockQuestion({ user, paper: PAPER, code: "FM-M-01", subject: "maths", response: paper([unread(2, 3)]), index: 0 });
    expect(fm.kind).toBe("revealed");
    const ws = await revealWorksheetQuestion({ user, worksheet: PAPER, response: paper([unread(3, 3)]), index: 0 });
    expect(ws.kind).toBe("revealed");
    recordRevealOnServer.mockClear();
    const no = await revealWorksheetQuestion({ user, worksheet: PAPER, response: paper([graded(1, 1, 1)]), index: 0 });
    expect(no.kind).toBe("failed");
    expect(recordRevealOnServer).not.toHaveBeenCalled();
  });

  it("a revealed row the server returns on a later grade never reaches Mistake Intelligence", async () => {
    const out = await recordChapterTestQuestion(null, PAPER.worksheetId, PAPER.questions[1] as never, { ...graded(2, 0, 3), revealedAnswer: true });
    expect(out).toBeNull();
    expect(recordMistake).not.toHaveBeenCalled();
    expect(recordAttempt).not.toHaveBeenCalled();
  });
});

describe("the graded sheet shows a revealed question's answer", () => {
  it("bank paper (Worksheet / Chapter Test / Full Mock family): Not attempted · 0, the honest line, the model answer and the MCQ key", () => {
    const resp = applyReveal(paper([unread(1, 1), graded(2, 3, 3), unread(3, 3)]), [0, 2]);
    const { container } = render(<WorksheetGradedPrintDoc ws={PAPER} response={resp} name="Quadratic Equations" code="CT-M-QE-01" coaching="" kindLabel="Chapter Test" />);
    const q3 = container.querySelector('.lt-gp__q[data-q="3"]')!;
    expect(q3.textContent).toContain("Not attempted");
    expect(q3.textContent).toContain(REVEALED_SHEET_LINE);
    expect(q3.querySelector('[data-testid="gp-model"]')!.textContent).toContain("Model answer — learn this");
    expect(q3.textContent).toContain("D = 0");
    const q1 = container.querySelector('.lt-gp__q[data-q="1"]')!;
    expect(q1.querySelector('[data-testid="gp-option-correct"]')).not.toBeNull(); // the key, once revealed
  });

  it("Answer Checker paper: the stored worked solution is printed on the revealed question", () => {
    const sol = { steps: [{ description: "Factorise", working: "(x-2)(x-3)=0", marks: 3 }], totalMarks: 3 };
    const resp = applyReveal(paper([graded(1, 1, 1), { ...unread(2, 3), modelSolution: sol } as WorksheetQuestionGrade]), [1]);
    const props = storedCheckImprovePrintProps({ code: "CI-M-1", name: "Algebra", response: resp, questionTexts: ["Q1", "Solve."] })!;
    const { container } = render(<CheckImproveGradedPrintDoc {...props} />);
    const q2 = container.querySelector('.lt-gp__q[data-q="2"]')!;
    expect(q2.textContent).toContain(REVEALED_SHEET_LINE);
    expect(q2.querySelector('[data-testid="gp-model-solution"]')!.textContent).toContain("(x-2)(x-3)=0");
  });
});

describe("never uploaded (coordinator ruling 10 Dec 2026): the partial result, the whole written part, Quick Practice, the Answer Checker re-check", () => {
  const objective = () => scoreObjectiveSection([PAPER.questions[0]] as never, { 1: "2" } as never);
  const partial = () => buildChapterTestResponse({ paper: PAPER, objective: objective(), subjectiveQuestions: PAPER.questions.slice(1), subjectiveResponse: null });

  it("a submitted paper's written questions are 'awaiting upload' and revealable; Section A is not", () => {
    const p = partial();
    expect(p.results.map((r) => isAwaitingUploadRow(r))).toEqual([false, true, true]);
    expect(revealableRows(p).map((r) => r.qNumber)).toEqual([2, 3]);
  });

  it("revealing ONE leaves the rest awaiting (partial); the objective line counts only Section A", async () => {
    const out = await revealChapterTestQuestion({ user: null, paper: PAPER, code: "CT-1", subject: "maths", topicKey: "q", response: partial(), index: 2 });
    expect(out.kind).toBe("revealed");
    if (out.kind !== "revealed") return;
    expect(out.response.pendingCount).toBe(1);
    expect(out.response.results[2].revealedAnswer).toBe(true);
    const v = chapterTestScorecardVariant({ name: "T", code: "CT-1", phase: "partial", response: out.response } as never);
    expect(v.message).toContain("Objective section scored (1/1)");
  });

  it("'show all answers' reveals the whole written part in ONE server call; the paper is final: Section A + 0s, no MI", async () => {
    const out = await revealChapterTestQuestion({ user: null, paper: PAPER, code: "CT-1", subject: "maths", topicKey: "q", response: partial(), index: [1, 2] });
    expect(recordRevealOnServer).toHaveBeenCalledTimes(1);
    expect((recordRevealOnServer.mock.calls[0][0] as { questions: Array<{ qNumber: number }> }).questions.map((q) => q.qNumber)).toEqual([2, 3]);
    if (out.kind !== "revealed") throw new Error("not revealed");
    expect([out.response.pendingCount, out.response.gradedMarksAwarded, out.response.gradedMarksTotal]).toEqual([0, 1, 7]);
    expect(recordMistake).not.toHaveBeenCalled();
    expect(recordAttempt).not.toHaveBeenCalled();
  });

  it("revealPick keeps only revealable rows and names each question's text", () => {
    const p = partial();
    expect(revealPick(p, [0, 1, 1], PAPER.questions)).toEqual({ indexes: [1], questions: [{ qNumber: 2, questionText: "Solve x^2 - 5x + 6 = 0." }] });
    expect(revealPick(p, 0, PAPER.questions)).toBeNull();
  });

  it("a Worksheet nothing was uploaded for: every question awaiting; the device grade cache is written only once nothing is left waiting", async () => {
    const base = awaitingUploadResponse(PAPER.worksheetId, PAPER.questions, 7);
    expect([base.pendingCount, base.gradedCount, base.worksheetTotalMarks]).toEqual([3, 0, 7]);
    const one = await revealWorksheetQuestion({ user: null, worksheet: PAPER, response: base, index: 0 });
    if (one.kind !== "revealed") throw new Error("not revealed");
    expect(saveWorksheetGrade).not.toHaveBeenCalled();
    const all = await revealWorksheetQuestion({ user: null, worksheet: PAPER, response: one.response, index: [1, 2] });
    if (all.kind !== "revealed") throw new Error("not revealed");
    expect(all.response.pendingCount).toBe(0);
    expect(saveWorksheetGrade).toHaveBeenCalledTimes(1);
  });

  it("the scorecard offers 'show all answers' for two or more waiting questions; its confirm lists them and reveals them together", () => {
    const onRevealAll = vi.fn();
    const v = withRevealAnswer({ surface: "chapter-test" } as never, partial(), { onReveal: vi.fn(), onRevealAll }) as { revealAnswer?: Parameters<typeof RevealAnswerBlock>[0]["block"] };
    render(<RevealAnswerBlock block={v.revealAnswer!} />);
    fireEvent.click(screen.getByTestId("sc-reveal-all"));
    expect(screen.getByTestId("sc-reveal-confirm").textContent).toContain("Q2, Q3:");
    expect(screen.getByTestId("sc-reveal-confirm").textContent).toContain("You won't be able to upload an answer for these questions afterwards.");
    fireEvent.click(screen.getByTestId("sc-reveal-yes"));
    expect(onRevealAll).toHaveBeenCalledWith([1, 2]);
    cleanup();
    const one = withRevealAnswer({ surface: "chapter-test" } as never, paper([unread(2, 3)]), { onReveal: vi.fn(), onRevealAll }) as { revealAnswer?: { onRevealAll?: unknown } };
    expect(one.revealAnswer?.onRevealAll).toBeUndefined();
    vi.stubEnv("VITE_REVEAL_ANSWER_DISABLED", "1");
    const off = withRevealAnswer({ surface: "chapter-test" } as never, partial(), { onReveal: vi.fn(), onRevealAll }) as { revealAnswer?: { onRevealAll?: unknown; items: unknown[] } };
    expect(off.revealAnswer).toBeUndefined();
  });

  it("Quick Practice: a revealed entry is its final Not attempted · 0, in the graded total, with its answer", () => {
    const r = buildQuickPracticeResponse([
      { questionId: "a", marks: 1, mcq: "correct" },
      { questionId: "b", marks: 3, revealed: { model: bankModelOf(PAPER.questions[1]) } },
      { questionId: "c", marks: 2 },
    ]);
    expect(r.results.map((x) => [x.qNumber, x.marksAwarded, x.revealedAnswer === true])).toEqual([[1, 1, false], [2, 0, true]]);
    expect([r.gradedMarksAwarded, r.gradedMarksTotal, r.worksheetTotalMarks]).toEqual([1, 4, 6]);
    expect(r.results[1].revealedModel?.finalAnswer).toBe("x = 2, 3");
  });

  it("an Answer Checker re-check carries the earlier row's stored worked solution onto the server's revealed row", () => {
    const sol = { steps: [{ description: "Factorise", working: "(x-2)(x-3)=0", marks: 3 }], totalMarks: 3 };
    const earlier = paper([{ ...asRevealedRow(unread(2, 3)), modelSolution: sol } as WorksheetQuestionGrade]);
    const next = paper([{ ...graded(2, 0, 3), revealedAnswer: true }]);
    expect(carryRevealedAnswers(earlier, next).results[0].modelSolution).toEqual(sol);
    expect(carryRevealedAnswers(null, next)).toBe(next);
  });
});

describe("REVIEW B1 — two different questions printed with the same number", () => {
  it("the carry-forward goes by occurrence and only from a row revealed before: the OTHER Q5 never takes the first one's solution", () => {
    const solA = { steps: [{ description: "Ohm", working: "V = IR", marks: 1 }], totalMarks: 1 };
    const solB = { steps: [{ description: "Mirror", working: "ray diagram", marks: 3 }], totalMarks: 3 };
    const earlier = paper([
      { ...asRevealedRow(unread(5, 1)), modelSolution: solA } as WorksheetQuestionGrade,
      { ...graded(5, 2, 3), modelSolution: solB } as WorksheetQuestionGrade,
    ]);
    const next = paper([{ ...graded(5, 0, 1), revealedAnswer: true }, { ...graded(5, 0, 3), revealedAnswer: true }]);
    const out = carryRevealedAnswers(earlier, next);
    expect(out.results[0].modelSolution).toEqual(solA); // the revealed first Q5
    expect(out.results[1].modelSolution).toBeUndefined(); // the second Q5 was not revealed before: nothing is guessed
  });

  it("a bank answer is never restored onto a number two questions share", () => {
    const dup = [{ ...PAPER.questions[1], qNumber: 5 }, { ...PAPER.questions[2], qNumber: 5 }];
    const back = withRevealedModels(paper([{ ...graded(5, 0, 3), revealedAnswer: true }]), dup as never);
    expect(back.results[0].revealedModel).toBeUndefined();
  });
});
