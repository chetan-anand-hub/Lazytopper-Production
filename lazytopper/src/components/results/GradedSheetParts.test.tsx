// GRADED-SHEET-V2 (owner rulings 8 Dec 2026) — ONE graded-sheet design on both print docs, so the seven surfaces that give a
// graded sheet (Answer Checker single + multi, Worksheet, Chapter Test, Full Mock, Quick Practice, Important Questions) print
// the same structure: summary first, the A–E table where sections are KNOWN, the question in a shaded box with every option
// marked, a marks column per step with its mistake category, "Your answer" quoted, a green "Correct answer" where marks were
// lost, and the teacher's note. Nothing here changes a mark.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WorksheetGradedPrintDoc } from "../worksheet/WorksheetGradedPrintDoc";
import { CheckImproveGradedPrintDoc, storedCheckImprovePrintProps } from "../checkimprove/CheckImproveGradedPrintDoc";
import { isRecordKey, sheetTitle } from "./GradedSheetParts";
import { WRONG_OPTION_LABEL } from "../../lib/mistakeDisplay";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "../../services/worksheetSessionStore";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";

afterEach(cleanup);

const OPTS = ["sin θ", "cos θ", "tan θ", "cot θ"];
const mlb = (o: Record<string, number> = {}) => ({ conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, ...o });
const z = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };

function q(n: number, over: Partial<PersistedWorksheetQuestion> = {}): PersistedWorksheetQuestion {
  return { qNumber: n, id: `q${n}`, subject: "Maths", topicKey: "trig", topicLabel: "Trigonometry", section: "A", marks: 1, questionText: `Question ${n}`, ...over };
}
function paper(questions: PersistedWorksheetQuestion[], worksheetId = "ws-1"): PersistedWorksheet {
  return { worksheetId, createdAt: "2026-12-08T00:00:00Z", title: "Trig", subject: "Maths", grade: "10", sectionFilter: "All", totalMarks: questions.reduce((s, x) => s + x.marks, 0), questions };
}
function resp(results: WorksheetQuestionGrade[]): WorksheetGradeResponse {
  const awarded = results.reduce((s, r) => s + (r.marksAwarded ?? 0), 0);
  const total = results.reduce((s, r) => s + r.totalMarks, 0);
  return { ok: true, results, totalQuestions: results.length, gradedCount: results.length, pendingCount: 0, gradedMarksAwarded: awarded, gradedMarksTotal: total, worksheetTotalMarks: total };
}
const qEl = (n: number) => document.querySelector(`.lt-gp__q[data-q="${n}"]`)!;
const chosen = (n: number) => [...qEl(n).querySelectorAll('[data-testid="gp-option-chosen"]')].map((e) => e.closest("li")!.getAttribute("data-option"));
const correct = (n: number) => [...qEl(n).querySelectorAll('[data-testid="gp-option-correct"]')].map((e) => e.closest("li")!.getAttribute("data-option"));

describe("objective rows — every option, 'your choice' / 'correct answer' (rule 2)", () => {
  const mcq = (n: number) => q(n, { options: OPTS, answer: "cos θ", format: "MCQ" });

  it("★ stored pick (Quick Practice / Chapter Test), the grader's quote of the working (Worksheet / Full Mock), and no pick", () => {
    const results: WorksheetQuestionGrade[] = [
      { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, pickedOption: "tan θ", marksLostByType: mlb({ untyped: 1 }) } as WorksheetQuestionGrade,
      { qNumber: 2, couldNotRead: false, totalMarks: 1, marksAwarded: 1, objective: true, annotatedSteps: [{ stepNumber: 1, description: "Option chosen", studentWork: "b", status: "correct", marksAwarded: 0, marksDeducted: 0, teacherAnnotation: "Right.", mistakeType: null, correctedWorking: null }] },
      { qNumber: 3, couldNotRead: false, totalMarks: 1, marksAwarded: 1, annotatedSteps: [] },
    ];
    render(<WorksheetGradedPrintDoc ws={paper([mcq(1), mcq(2), mcq(3)])} response={resp(results)} name="Trig" code="WS-M-TRIG-01" coaching="" />);
    expect(chosen(1)).toEqual(["c"]);
    expect(correct(1)).toEqual(["b"]);
    expect(chosen(2)).toEqual(["b"]);
    expect(correct(2)).toEqual(["b"]);
    // ★ no pick → only "correct answer", never a guessed choice
    expect(chosen(3)).toEqual([]);
    expect(correct(3)).toEqual(["b"]);
    expect(qEl(1).querySelectorAll(".lt-gp__opt")).toHaveLength(4);
  });

  it("★ marks unchanged: an objective row prints its 0-or-full mark and no step tally", () => {
    const results = [{ qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, pickedOption: "tan θ" } as WorksheetQuestionGrade];
    render(<WorksheetGradedPrintDoc ws={paper([mcq(1)])} response={resp(results)} name="Trig" code="C" coaching="" />);
    expect(qEl(1).querySelector(".lt-gp__qmk")!.textContent).toBe("0 / 1");
    expect(qEl(1).querySelector('[data-testid="gp-objective-row"] .lt-gp__smk')!.textContent).toBe("0/1");
    expect(qEl(1).textContent).not.toContain("Step 1");
  });

  it("★ a wrong pick with no working reads 'Wrong option chosen', never 'reason not recorded'; a right one carries no tag", () => {
    const results = [
      { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, pickedOption: "tan θ", marksLostByType: mlb({ untyped: 1 }) } as WorksheetQuestionGrade,
      { qNumber: 2, couldNotRead: false, totalMarks: 1, marksAwarded: 1, pickedOption: "cos θ", marksLostByType: mlb() } as WorksheetQuestionGrade,
    ];
    render(<WorksheetGradedPrintDoc ws={paper([mcq(1), mcq(2)])} response={resp(results)} name="Trig" code="C" coaching="" />);
    expect(qEl(1).querySelector(".lt-gp__tag")!.textContent).toBe(WRONG_OPTION_LABEL);
    expect(qEl(2).querySelector(".lt-gp__tag")).toBeNull();
    const chips = document.querySelector('[data-testid="gp-marks-chips"]')!;
    expect(chips.querySelector('[data-group="option-only"]')?.getAttribute("data-marks")).toBe("1");
    expect(chips.querySelector('[data-group="untyped"]')).toBeNull();
  });

  it("CONTROL: a not-attempted MCQ (no pick, every mark unattempted) is not called a wrong option", () => {
    const results = [{ qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, marksLostByType: mlb({ unattempted: 1 }) } as WorksheetQuestionGrade];
    render(<WorksheetGradedPrintDoc ws={paper([mcq(1)])} response={resp(results)} name="Trig" code="C" coaching="" />);
    expect(document.body.textContent).not.toContain(WRONG_OPTION_LABEL);
  });
});

describe("section A–E table (rule 3/4): only where sections are KNOWN", () => {
  const written = (n: number, section: string, over: Partial<PersistedWorksheetQuestion> = {}) => q(n, { section, marks: 3, ...over });
  const rows: WorksheetQuestionGrade[] = [
    { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 1 },
    { qNumber: 2, couldNotRead: false, totalMarks: 3, marksAwarded: 1, annotatedSteps: [], mistakeSummary: z },
  ];

  it("★ Worksheet: Scored / Out of / Lost per section", () => {
    render(<WorksheetGradedPrintDoc ws={paper([q(1), written(2, "C")])} response={resp(rows)} name="T" code="C" coaching="" />);
    const t = document.querySelector('[data-testid="gp-section-table"]')!;
    const cells = (s: string) => [...t.querySelectorAll(`[data-section="${s}"] td`)].map((e) => e.textContent);
    expect(cells("A")).toEqual(["1", "1", "0"]);
    expect(cells("C")).toEqual(["1", "3", "2"]);
  });

  it("★ live Chapter Test: the paper's slot is a marks band, never used — only the bank's own section", () => {
    const ws = paper([q(1, { bankSection: "A" }), written(2, "C")], "ct-1");
    render(<WorksheetGradedPrintDoc ws={ws} response={resp(rows)} name="T" code="C" coaching="" kindLabel="Chapter Test" />);
    const t = document.querySelector('[data-testid="gp-section-table"]')!;
    expect(t.querySelector('[data-section="A"]')).not.toBeNull();
    expect(t.querySelector('[data-section="C"]')).toBeNull();
    expect(t.textContent).toContain("no section on record");
  });

  it("★ Answer Checker (free upload) and Important Questions: no table", () => {
    render(
      <CheckImproveGradedPrintDoc code="CI-M-X" name="Paper" questions={[{ qNumber: 1, totalMarks: 3, marksAwarded: 1, couldNotRead: false }, { qNumber: 2, totalMarks: 2, marksAwarded: 2, couldNotRead: false }]} gradedMarksAwarded={3} gradedMarksTotal={5} pendingCount={0} coaching="" />,
    );
    expect(document.querySelector('[data-testid="gp-section-table"]')).toBeNull();
    cleanup();
    const props = storedCheckImprovePrintProps({ code: "IQ-M-1A2B3C4D", name: "IQ-M-1A2B3C4D", response: resp([rows[1]]), questionTexts: ["Q"] })!;
    render(<CheckImproveGradedPrintDoc {...props} />);
    expect(document.querySelector('[data-testid="gp-section-table"]')).toBeNull();
  });
});

describe("one design on both docs (rule 1/4/5)", () => {
  const steps = [
    { stepNumber: 1, description: "Formula", studentWork: "cos = adj/hyp", status: "correct" as const, marksAwarded: 1, marksDeducted: 0, teacherAnnotation: "Right.", mistakeType: null, correctedWorking: null },
    { stepNumber: 2, description: "Substitute", studentWork: "6/8", status: "incorrect" as const, marksAwarded: 0, marksDeducted: 1, teacherAnnotation: "Hypotenuse is 10.", mistakeType: "silly" as const, correctedWorking: "6/10" },
  ];
  const g = { couldNotRead: false, totalMarks: 2, marksAwarded: 1, annotatedSteps: steps, mistakeSummary: { ...z, silly: 1 }, teacherNote: "Copy the numbers carefully." };

  it("★ both docs: question box, step rows with a marks column and category, quoted answer, green correct answer, teacher's note", () => {
    const check = (root: Element) => {
      expect(root.querySelector(".lt-gp__qbox .lt-gp__qtext")).not.toBeNull();
      const r = [...root.querySelectorAll(".lt-gp__srow")];
      expect(r.map((e) => e.querySelector(".lt-gp__smk")!.textContent)).toEqual(["1/1", "0/1"]);
      expect(r[1].querySelector(".lt-gp__sttag")!.textContent).toBe("Silly slip");
      expect(r[1].textContent).toContain("Your answer: “6/8”");
      expect(r[1].querySelector('[data-testid="gp-correct-answer"]')!.textContent).toBe("Correct answer: 6/10");
      expect(root.querySelector(".lt-gp__tag")!.textContent).toBe("Silly slip");
      expect(root.querySelector(".lt-gp__note")!.textContent).toBe("Teacher’s note: Copy the numbers carefully.");
      expect(root.querySelector('[data-testid="gp-summary"]')).not.toBeNull();
    };
    const a = render(<WorksheetGradedPrintDoc ws={paper([q(1, { marks: 2, section: "B" })])} response={resp([{ qNumber: 1, ...g }])} name="T" code="C" coaching="" />);
    check(a.container);
    a.unmount();
    const b = render(<CheckImproveGradedPrintDoc code="CI-M-1" name="T" questions={[{ questionText: "Q", ...g }]} gradedMarksAwarded={1} gradedMarksTotal={2} pendingCount={0} coaching="" />);
    check(b.container);
  });

  it("★ Answer Checker: a student's own question — no options and no key are invented", () => {
    render(<CheckImproveGradedPrintDoc code="CI-M-1" name="T" questions={[{ questionText: "Pick: (a) 1 (b) 2", totalMarks: 1, marksAwarded: 0, couldNotRead: false, objective: true }]} gradedMarksAwarded={0} gradedMarksTotal={1} pendingCount={0} coaching="" />);
    expect(document.querySelector('[data-testid="gp-options"]')).toBeNull();
    expect(document.querySelector('[data-testid="gp-option-correct"]')).toBeNull();
    expect(document.querySelector(".lt-gp__model")).toBeNull();
  });

  it("★ an internal record key is never the sheet's title", () => {
    expect(isRecordKey("IQ-M-1A2B3C4D")).toBe(true);
    expect(isRecordKey("CI-S-LIFE-03")).toBe(true);
    expect(isRecordKey("Real Numbers · Answer Checker")).toBe(false);
    expect(sheetTitle("IQ-M-1A2B3C4D", "Answer Checker")).toBe("Answer Checker");
    render(<CheckImproveGradedPrintDoc code="IQ-M-1A2B3C4D" name="IQ-M-1A2B3C4D" questions={[{ questionText: "Q", ...g }]} gradedMarksAwarded={1} gradedMarksTotal={2} pendingCount={0} coaching="" />);
    expect(document.querySelector(".lt-gp__meta b")!.textContent).toBe("Answer Checker");
  });

  it("both docs import the ONE stylesheet; neither carries its own", () => {
    const here = path.dirname(fileURLToPath(import.meta.url));
    for (const f of ["../worksheet/WorksheetGradedPrintDoc.tsx", "../checkimprove/CheckImproveGradedPrintDoc.tsx"]) {
      const src = readFileSync(path.join(here, f), "utf8");
      expect(src, f).toContain("GRADED_SHEET_CSS");
      expect(src, f).not.toMatch(/const \w+_CSS = `/);
      expect(src, f).not.toContain("lt-cigp");
    }
  });
});
