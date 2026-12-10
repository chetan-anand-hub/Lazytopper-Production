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
import { WRONG_OPTION_LABEL, isRecordKey, paperNameWithoutCode, sheetCoachingText, sheetTitle, withoutProduct } from "./GradedSheetParts";
import { gradedRunningHeader } from "../worksheet/worksheetPdfExport";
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
    expect(document.querySelector(".lt-gp__meta b")!.textContent).toBe("Graded answer sheet"); // design 9: the product is in the tag line only
  });

  it("★ owner ruling 9 Dec: a paper code baked into the paper name is stripped from the title and the running header (both docs)", () => {
    const name = "Maths + Science · 2 chapters · CI-S-CHEM-03";
    expect(paperNameWithoutCode(name, "CI-S-CHEM-03")).toBe("Maths + Science · 2 chapters");
    expect(paperNameWithoutCode(name, null)).toBe("Maths + Science · 2 chapters"); // a record-key-shaped last part, code unknown
    expect(paperNameWithoutCode("Real Numbers · Chapter Test", "CT-M-REAL-02")).toBe("Real Numbers · Chapter Test"); // nothing to strip
    expect(paperNameWithoutCode("Light · Quiz 2", "CT-S-LIGHT-01")).toBe("Light · Quiz 2"); // an ordinary last part stays
    expect(sheetTitle(name, "Answer Checker", "CI-S-CHEM-03")).toBe("Maths + Science · 2 chapters");
    // Answer Checker family: the re-opened paper (title + running header both come from the builder's name).
    const props = storedCheckImprovePrintProps({ code: "CI-S-CHEM-03", name, response: resp([{ qNumber: 1, ...g }]), questionTexts: ["Q"] })!;
    expect(props.name).toBe("Maths + Science · 2 chapters");
    expect(gradedRunningHeader(["Answer Checker", props.name])).not.toContain("CI-S-CHEM-03");
    const ci = render(<CheckImproveGradedPrintDoc {...props} />);
    expect(ci.container.querySelector(".lt-gp__meta b")!.textContent).toBe("Maths + Science · 2 chapters");
    expect(ci.container.querySelector('[data-testid="gp-ref"]')!.textContent).toBe("Ref CI-S-CHEM-03"); // the code stays as the Ref line
    cleanup();
    // Worksheet family (Worksheet / Chapter Test / Full Mock / Quick Practice).
    const ws = render(<WorksheetGradedPrintDoc ws={paper([q(1, { marks: 2, section: "B" })])} response={resp([{ qNumber: 1, ...g }])} name="Real Numbers · CT-M-REAL-02" code="CT-M-REAL-02" coaching="" kindLabel="Chapter Test" />);
    expect(ws.container.querySelector(".lt-gp__meta b")!.textContent).toBe("Real Numbers");
    expect(ws.container.querySelector('[data-testid="gp-ref"]')!.textContent).toBe("Ref CT-M-REAL-02");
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

describe("review round (#2003) — blocking + medium", () => {
  const mcq = (n: number) => q(n, { options: OPTS, answer: "cos θ", format: "MCQ" });
  const objStep = (over: Record<string, unknown> = {}) => ({ stepNumber: 1, description: "Option chosen", studentWork: "", status: "incorrect" as const, marksAwarded: 0, marksDeducted: 0, teacherAnnotation: "", mistakeType: null, correctedWorking: null, ...over });

  it("★ B1: a stored pick that contradicts the mark is neither marked nor printed as 'Your answer'", () => {
    // stored pick = the key, but the row scored 0: the pick is dropped, and its text (the key) must not print as the answer
    const results = [{ qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, pickedOption: "cos θ", marksLostByType: mlb({ untyped: 1 }) } as WorksheetQuestionGrade];
    render(<WorksheetGradedPrintDoc ws={paper([mcq(1)])} response={resp(results)} name="T" code="C" coaching="" />);
    expect(chosen(1)).toEqual([]);
    expect(correct(1)).toEqual(["b"]);
    expect(document.querySelector('[data-testid="gp-picked"]')).toBeNull();
    expect(qEl(1).querySelector('[data-testid="gp-objective-row"]')!.textContent).not.toContain("cos θ");
  });

  it("CONTROL B1: a stored pick that is not one of the options still prints as the student's answer", () => {
    const results = [{ qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, pickedOption: "none of these" } as WorksheetQuestionGrade];
    render(<WorksheetGradedPrintDoc ws={paper([mcq(1)])} response={resp(results)} name="T" code="C" coaching="" />);
    expect(document.querySelector('[data-testid="gp-picked"]')!.textContent).toBe("Your answer: “none of these”");
  });

  it("★ one 'Your answer' when a stored pick and the single answer step's own quote both exist", () => {
    const results = [{ qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, objective: true, pickedOption: "tan θ", annotatedSteps: [objStep({ studentWork: "(c)" })] } as WorksheetQuestionGrade];
    render(<WorksheetGradedPrintDoc ws={paper([mcq(1)])} response={resp(results)} name="T" code="C" coaching="" />);
    expect((qEl(1).textContent!.match(/Your answer:/g) ?? []).length).toBe(1);
  });

  it("★ step marks: a real fractional step prints 0.5/1; a legacy partial with no deduction prints an empty cell, never 0.5/0.5", () => {
    const step = (o: Record<string, unknown>) => ({ stepNumber: 1, description: "d", studentWork: "w", status: "partial" as const, marksAwarded: 0.5, marksDeducted: 0, teacherAnnotation: "", mistakeType: null, correctedWorking: null, ...o });
    const results = [
      { qNumber: 1, couldNotRead: false, totalMarks: 3, marksAwarded: 0.5, annotatedSteps: [step({ marksAvailable: 1 })] },
      { qNumber: 2, couldNotRead: false, totalMarks: 3, marksAwarded: 0.5, annotatedSteps: [step({})] },
    ] as WorksheetQuestionGrade[];
    render(<WorksheetGradedPrintDoc ws={paper([q(1, { marks: 3, section: "C" }), q(2, { marks: 3, section: "C" })])} response={resp(results)} name="T" code="C" coaching="" />);
    expect(qEl(1).querySelector(".lt-gp__smk")!.textContent).toBe("0.5/1");
    expect(qEl(2).querySelector(".lt-gp__smk")!.textContent).toBe("");
  });

  it("★ B3: the coaching names option-only losses for what they are; the rest stays 'reason not recorded'", () => {
    const rows = [
      { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, format: "MCQ", marksLostByType: mlb({ untyped: 1 }) },
      { qNumber: 2, couldNotRead: false, totalMarks: 3, marksAwarded: 1, marksLostByType: mlb({ untyped: 2 }), annotatedSteps: [{ studentWork: "a" }, { studentWork: "b" }] },
    ];
    expect(sheetCoachingText("You scored 1 of 4. 3 marks lost, reason not recorded.", rows as never)).toBe(
      "You scored 1 of 4. 1 mark lost to a wrong option. 2 marks lost, reason not recorded.",
    );
    expect(sheetCoachingText("1 mark lost, reason not recorded.", [rows[0]] as never)).toBe("1 mark lost to a wrong option.");
    expect(sheetCoachingText("Keep going.", rows as never)).toBe("Keep going.");
  });

  it("★ R1 + design 9: the paper code is a small reference (never the title), the product is named once, IQ hides its id", () => {
    render(<CheckImproveGradedPrintDoc code="CI-S-MIX-02" name="Life Processes · Answer Checker paper" metaLine="Answer Checker · 3 questions · 6 marks" questions={[{ questionText: "Q", totalMarks: 2, marksAwarded: 2, couldNotRead: false }]} gradedMarksAwarded={2} gradedMarksTotal={2} pendingCount={0} coaching="" />);
    const head = document.querySelector(".lt-gp__head")!.textContent!;
    expect(head.match(/answer checker/gi)).toHaveLength(1);
    expect(document.querySelector(".lt-gp__meta b")!.textContent).toBe("Life Processes");
    expect(document.querySelector('[data-testid="gp-ref"]')!.textContent).toBe("Ref CI-S-MIX-02");
    expect(head).toContain("3 questions · 6 marks");
    cleanup();
    render(<CheckImproveGradedPrintDoc code="IQ-M-1A2B3C4D" name="Real Numbers · Important question" productLabel="Important Questions" showCode={false} questions={[{ questionText: "Q", totalMarks: 2, marksAwarded: 2, couldNotRead: false }]} gradedMarksAwarded={2} gradedMarksTotal={2} pendingCount={0} coaching="" />);
    expect(document.querySelector('[data-testid="gp-ref"]')).toBeNull();
    expect(document.body.textContent).not.toContain("IQ-M-1A2B3C4D");
    expect(withoutProduct("Answer Checker", "Answer Checker")).toBe("");
    expect(withoutProduct("Real Numbers · Important question", "Important Questions")).toBe("Real Numbers");
  });

  it("design 1: the running header never repeats a part", () => {
    expect(gradedRunningHeader(["Science", "Science · Full Mock 3", "Graded sheet"])).toBe("Science · Full Mock 3 · Graded sheet");
    expect(gradedRunningHeader(["Answer Checker", "Real Numbers · Answer Checker paper"])).toBe("Real Numbers · Answer Checker paper");
    expect(gradedRunningHeader(["Maths", "Real Numbers · Worksheet", "Graded sheet"])).toBe("Maths · Real Numbers · Worksheet · Graded sheet");
  });

  it("design 2/3/4/5: one option-only label; step types inside group chips; CBSE section names; coaching on page 1 and no footer", () => {
    const steps = [{ stepNumber: 1, description: "d", studentWork: "w", status: "incorrect" as const, marksAwarded: 0, marksDeducted: 2, teacherAnnotation: "", mistakeType: "conceptual" as const, correctedWorking: null }];
    const results = [
      { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, pickedOption: "tan θ", marksLostByType: mlb({ untyped: 1 }) },
      { qNumber: 2, couldNotRead: false, totalMarks: 3, marksAwarded: 1, annotatedSteps: steps, mistakeSummary: { ...z, conceptual: 1 }, marksLostByType: mlb({ conceptual: 2 }) },
    ] as WorksheetQuestionGrade[];
    render(<WorksheetGradedPrintDoc ws={paper([mcq(1), q(2, { marks: 3, section: "B" })])} response={resp(results)} name="T" code="WS-M-T-01" coaching="You scored 1 of 4. 1 mark lost, reason not recorded." />);
    const chips = document.querySelector('[data-testid="gp-marks-chips"]')!;
    expect(chips.querySelector('[data-group="option-only"]')!.textContent).toBe(`${WRONG_OPTION_LABEL} · 1 mark`);
    expect(chips.querySelector('[data-group="knowledge"]')!.textContent).toBe("Knowledge gap · 2 marks (Concept gap)");
    expect([...document.querySelectorAll(".lt-gp__qsech")].map((e) => e.textContent)).toEqual(["Section A · Objective", "Section B · Very short"]);
    const summary = document.querySelector('[data-testid="gp-summary"]')!;
    expect(summary.querySelector(".lt-gp__coach")!.textContent).toContain("1 mark lost to a wrong option.");
    expect(document.querySelector(".lt-gp__foot")).toBeNull();
    expect(qEl(2).querySelector(".lt-gp__qcat")!.textContent).toBe("Marks lost to: Concept gap");
  });
});

describe("owner rulings 9 Dec 21:07 / 21:18 — model answers on every graded question, blanks labelled honestly", () => {
  const blankMcq = { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, marksLostByType: mlb({ unattempted: 1 }) } as WorksheetQuestionGrade;
  const blankWritten = { qNumber: 2, couldNotRead: false, totalMarks: 3, marksAwarded: 0, marksLostByType: mlb({ unattempted: 3 }) } as WorksheetQuestionGrade;
  const pending = { qNumber: 3, couldNotRead: true, totalMarks: 1 } as WorksheetQuestionGrade;
  const ws = paper([
    q(1, { options: OPTS, answer: "cos θ", format: "MCQ", solutionSteps: ["cos = adj/hyp"], finalAnswer: "(b)" }),
    q(2, { marks: 3, section: "C", solutionSteps: ["Step one", "Step two"], finalAnswer: "42" }),
    q(3, { options: OPTS, answer: "cos θ", format: "MCQ", solutionSteps: ["hidden"], finalAnswer: "(b)" }),
  ]);

  it("★ a blank question: 'Not attempted · 0 / N', the options with ✓, and 'Model answer — learn this'; marks unchanged", () => {
    render(<WorksheetGradedPrintDoc ws={ws} response={{ ...resp([blankMcq, blankWritten, pending]), gradedCount: 2, pendingCount: 1 }} name="T" code="C" coaching="" kindLabel="Full Mock" />);
    expect(qEl(1).querySelector(".lt-gp__qmk")!.textContent).toBe("Not attempted · 0 / 1");
    expect(correct(1)).toEqual(["b"]);
    expect(qEl(1).querySelector('[data-testid="gp-model"]')!.textContent).toContain("Model answer — learn this");
    // R2: on an MCQ the ✓ marker names the answer; "Answer: (b)" is not repeated
    expect(qEl(1).querySelector(".lt-gp__final")).toBeNull();
    expect(qEl(1).textContent).not.toContain("Not correct");
    expect(qEl(1).querySelector(".lt-gp__qcat")).toBeNull(); // not a mistake
    expect(qEl(2).querySelector(".lt-gp__qmk")!.textContent).toBe("Not attempted · 0 / 3");
    expect(qEl(2).querySelector('[data-testid="gp-model"]')!.textContent).toContain("Answer: 42");
    expect(qEl(2).querySelector('[data-testid="gp-not-answered"]')).not.toBeNull();
  });

  it("★ a question still PENDING (page not read) is not 'not attempted': no 0, no key, no model answer before the re-upload", () => {
    render(<WorksheetGradedPrintDoc ws={ws} response={{ ...resp([blankMcq, blankWritten, pending]), gradedCount: 2, pendingCount: 1 }} name="T" code="C" coaching="" kindLabel="Full Mock" />);
    expect(qEl(3).querySelector(".lt-gp__qmk")!.textContent).toBe("Not marked yet");
    expect(qEl(3).querySelectorAll(".lt-gp__opt")).toHaveLength(4);
    expect(correct(3)).toEqual([]);
    expect(qEl(3).querySelector('[data-testid="gp-model"]')).toBeNull();
  });

  const sol = { steps: [{ description: "Filtration", working: "Blood is filtered in the glomerulus.", marks: 1 }, { description: "Reabsorption", working: "Useful substances return to blood.", marks: 2 }], totalMarks: 3 };
  const acQ = (o: Record<string, unknown>) => ({ questionText: "Describe urine formation.", totalMarks: 3, couldNotRead: false, modelSolution: sol, ...o });

  it.each([
    ["wrong / part-wrong", { marksAwarded: 1, annotatedSteps: [{ stepNumber: 1, description: "d", studentWork: "w", status: "incorrect", marksAwarded: 0, marksDeducted: 2, teacherAnnotation: "", mistakeType: "conceptual", correctedWorking: null }] }, "Model solution — learn this"],
    ["blank", { marksAwarded: 0, marksLostByType: mlb({ unattempted: 3 }) }, "Model solution — learn this"],
    ["full marks", { marksAwarded: 3 }, "Model solution"],
  ])("★ Answer Checker / Important Questions, %s: the stored worked solution with its step marks, labelled as LazyTopper's", (_k, o, heading) => {
    render(<CheckImproveGradedPrintDoc code="CI-S-1" name="T" questions={[acQ(o) as never]} gradedMarksAwarded={Number((o as { marksAwarded: number }).marksAwarded)} gradedMarksTotal={3} pendingCount={0} coaching="" />);
    const box = document.querySelector('[data-testid="gp-model-solution"]')!;
    expect(box.querySelector(".lt-gp__blk")!.textContent).toBe(heading);
    expect([...box.querySelectorAll(".lt-gp__solmk")].map((e) => e.textContent)).toEqual(["[1 mark]", "[2 marks]"]);
    expect(box.textContent).toContain("not an official CBSE answer key");
  });

  it("★ the stored builder carries it (Important Questions / reopened Answer Checker); none on record -> nothing invented", () => {
    const g = { qNumber: 1, couldNotRead: false, totalMarks: 3, marksAwarded: 1, modelSolution: sol } as WorksheetQuestionGrade;
    const props = storedCheckImprovePrintProps({ code: "IQ-M-1", name: "N", response: resp([g]), questionTexts: ["Q"] })!;
    render(<CheckImproveGradedPrintDoc {...props} />);
    expect(document.querySelector('[data-testid="gp-model-solution"]')).not.toBeNull();
    cleanup();
    render(<CheckImproveGradedPrintDoc code="CI-S-1" name="T" questions={[acQ({ marksAwarded: 1, modelSolution: undefined }) as never]} gradedMarksAwarded={1} gradedMarksTotal={3} pendingCount={0} coaching="" />);
    expect(document.querySelector('[data-testid="gp-model-solution"]')).toBeNull();
    expect(document.querySelector('[data-testid="gp-model"]')).toBeNull();
  });
});

describe("re-review (#2003) — not found on a full upload (Full Mock / Chapter Test)", () => {
  const nf = (n: number, marks: number) => ({ qNumber: n, couldNotRead: false, totalMarks: marks, marksAwarded: 0, notFoundOnPages: true, marksLostByType: mlb({ unattempted: marks }) }) as WorksheetQuestionGrade;
  it("★ the status line counts answered vs not found; each row says so; the MCQ row carries the same line as the written one", () => {
    const ws = paper([q(1, { options: OPTS, answer: "cos θ", format: "MCQ" }), q(2, { marks: 3, section: "C", solutionSteps: ["s"] }), q(3, { marks: 1 })]);
    const results = [nf(1, 1), nf(2, 3), { qNumber: 3, couldNotRead: false, totalMarks: 1, marksAwarded: 1 } as WorksheetQuestionGrade];
    render(<WorksheetGradedPrintDoc ws={ws} response={resp(results)} name="FM" code="FM-M-01" coaching="" kindLabel="Full Mock" />);
    const status = document.querySelector(".lt-gp__pending--clean")!.textContent!;
    expect(status).toBe("1 answered question read and graded · 2 not found on your pages (scored 0)");
    for (const n of [1, 2]) {
      expect(qEl(n).querySelector('[data-testid="gp-not-answered"]')!.textContent).toBe("Not found on the pages you uploaded — not counted as a mistake.");
      expect(qEl(n).querySelector(".lt-gp__qmk")!.textContent).toMatch(/^Not attempted · 0 \/ /);
    }
  });
});

// SCORECARD-HONEST-1 R5 (cofounder call, 10 Dec 2026) - the graded-sheet header counts only questions with an ANSWER FOUND.
// FIXTURE: a 4-question sheet - Q1 answered (1/1), Q2 an unanswered MCQ graded 0 "unattempted", Q3 answered (2/3), Q4 not found on the pages.
describe("R5 (SCORECARD-HONEST-1) - 'N answered questions read and graded', never counting a question with no answer", () => {
  const na = (n: number, marks: number, extra: Record<string, unknown> = {}) =>
    ({ qNumber: n, couldNotRead: false, totalMarks: marks, marksAwarded: 0, marksLostByType: mlb({ unattempted: marks }), ...extra }) as WorksheetQuestionGrade;
  const ok = (n: number, marks: number, awarded: number) =>
    ({ qNumber: n, couldNotRead: false, totalMarks: marks, marksAwarded: awarded, annotatedSteps: [], marksLostByType: mlb({ untyped: marks - awarded }) }) as WorksheetQuestionGrade;
  const ws4 = () => paper([q(1), q(2, { options: OPTS, answer: "cos θ", format: "MCQ" }), q(3, { marks: 3, section: "C" }), q(4, { marks: 2, section: "B" })]);

  it("★ Worksheet / Quick Practice: an unanswered question is named, not read-and-graded", () => {
    const results = [ok(1, 1, 1), na(2, 1), ok(3, 3, 2), na(4, 2)];
    render(<WorksheetGradedPrintDoc ws={ws4()} response={resp(results)} name="WS" code="WS-M-01" coaching="" kindLabel="Worksheet" />);
    expect(document.querySelector(".lt-gp__pending--clean")!.textContent).toBe("2 answered questions read and graded · 2 not attempted (scored 0)");
  });

  it("★ Full Mock: not-found and blank are told apart, each counted once", () => {
    const results = [ok(1, 1, 1), na(2, 1), ok(3, 3, 2), na(4, 2, { notFoundOnPages: true })];
    render(<WorksheetGradedPrintDoc ws={ws4()} response={resp(results)} name="FM" code="FM-M-01" coaching="" kindLabel="Full Mock" />);
    expect(document.querySelector(".lt-gp__pending--clean")!.textContent).toBe("2 answered questions read and graded · 1 not found on your pages · 1 not attempted (scored 0)");
  });

  it("CONTROL: every question answered -> the line is unchanged ('All 4 questions read and graded.')", () => {
    render(<WorksheetGradedPrintDoc ws={ws4()} response={resp([ok(1, 1, 1), ok(2, 1, 0), ok(3, 3, 2), ok(4, 2, 2)])} name="WS" code="WS-M-01" coaching="" kindLabel="Worksheet" />);
    expect(document.querySelector(".lt-gp__pending--clean")!.textContent).toBe("All 4 questions read and graded.");
  });

  it("★ the Answer Checker sheet never says 'All answers read and graded' over a question that was not answered", () => {
    const base = { name: "AC", code: "CI-M-01", metaLine: "m", gradedMarksAwarded: 3, gradedMarksTotal: 6, pendingCount: 0, coaching: "" };
    const mk = (n: number, marks: number, awarded: number, notAttempted: boolean) =>
      ({ qNumber: n, questionText: `Q${n}`, couldNotRead: false, totalMarks: marks, marksAwarded: awarded, annotatedSteps: [], marksLostByType: mlb(notAttempted ? { unattempted: marks } : { untyped: marks - awarded }) }) as never;
    render(<CheckImproveGradedPrintDoc {...base} questions={[mk(1, 3, 3, false), mk(2, 3, 0, true)]} />);
    expect(document.querySelector(".lt-gp__pending--clean")!.textContent).toBe("1 answered question read and graded · 1 not attempted (scored 0)");
    cleanup();
    render(<CheckImproveGradedPrintDoc {...base} questions={[mk(1, 3, 3, false), mk(2, 3, 2, false)]} />);
    expect(document.querySelector(".lt-gp__pending--clean")!.textContent).toBe("All answers read and graded.");
  });
});
