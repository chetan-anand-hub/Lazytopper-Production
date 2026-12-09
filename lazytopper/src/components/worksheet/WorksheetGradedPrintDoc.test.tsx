import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { WorksheetGradedPrintDoc, gradedSheetKindFor, GRADED_SHEET_KIND } from "./WorksheetGradedPrintDoc";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";

/**
 * SHEET-1v4 — the graded answer sheet renders the student's OWN marked working, and
 * renders an objective (MCQ / 1-mark) question BINARY rather than step-marked.
 *
 * FULL DISCIPLINE (standing rules): every case here pins a DECISION — the owner's CBSE
 * ruling that a 1-marker earns no method marks, and the product promise that we never
 * imply a student failed to do something CBSE never asked of them.
 */

function ws(marks: number): PersistedWorksheet {
  return {
    questions: [
      {
        qNumber: 1,
        section: marks === 1 ? "A" : "C",
        marks,
        questionText: "Question text here",
        solutionSteps: ["Model step one"],
        finalAnswer: "42",
      },
    ],
    totalMarks: marks,
    createdAt: "2026-08-16T00:00:00.000Z",
  } as unknown as PersistedWorksheet;
}

function resp(result: WorksheetQuestionGrade, total: number): WorksheetGradeResponse {
  return {
    ok: true,
    results: [result],
    totalQuestions: 1,
    gradedCount: 1,
    pendingCount: 0,
    gradedMarksAwarded: Number(result.marksAwarded) || 0,
    gradedMarksTotal: total,
    worksheetTotalMarks: total,
  };
}

const step = (over: Partial<Record<string, unknown>> = {}) => ({
  stepNumber: 1,
  description: "Find the discriminant",
  studentWork: "c = -3",
  status: "incorrect" as const,
  marksAwarded: 0,
  marksDeducted: 1,
  teacherAnnotation: "the equation gives +3",
  mistakeType: "calculation" as const,
  correctedWorking: "c = +3",
  ...over,
});

/** GRADED-SHEET-V2 — the objective answer row only (its verdict badge and its 0-or-full mark); the header mark pill
 *  renders the same marks, so a bare getByText would be ambiguous. */
function verdict(): string {
  return document.querySelector('[data-testid="gp-objective-row"]')?.textContent ?? "";
}

function paint(r: WorksheetQuestionGrade, marks: number) {
  render(
    <WorksheetGradedPrintDoc
      ws={ws(marks)}
      response={resp(r, marks)}
      name="Test Student"
      code="WS-01"
      coaching="Coaching line."
    />,
  );
}

describe("WorksheetGradedPrintDoc — rendering 1: written response WITH steps", () => {
  it("renders the student's own working, the annotation and the corrected working", () => {
    paint(
      { qNumber: 1, couldNotRead: false, totalMarks: 3, marksAwarded: 1, annotatedSteps: [step()] as never },
      3,
    );
    // The student's OWN writing — the thing that never appeared before this lane.
    expect(screen.getByText("c = -3")).toBeInTheDocument();
    expect(screen.getByText(/the equation gives \+3/)).toBeInTheDocument();
    expect(screen.getByText(/c = \+3/)).toBeInTheDocument();
    expect(screen.getByText("Step 1")).toBeInTheDocument();
    // CONTROL: the old teacher-note-only fallback must NOT be what we rendered.
    expect(screen.queryByText("Graded against the marking scheme.")).not.toBeInTheDocument();
  });

  it("renders a FRACTIONAL step mark in the marks column rather than rounding or throwing", () => {
    paint(
      {
        qNumber: 1,
        couldNotRead: false,
        totalMarks: 3,
        marksAwarded: 0.5,
        annotatedSteps: [step({ marksAwarded: 0.5, marksDeducted: 0.5, status: "partial" })] as never,
      },
      3,
    );
    // GRADED-SHEET-V2 — a marks column per step: awarded / what the step could earn.
    expect(document.querySelector(".lt-gp__smk")?.textContent).toBe("0.5/1");
  });

  it("GRADED-SHEET-V2 — 'Your answer' quoted, the examiner comment, a green 'Correct answer' on the lost step and its category", () => {
    paint(
      { qNumber: 1, couldNotRead: false, totalMarks: 3, marksAwarded: 1, annotatedSteps: [step(), step({ stepNumber: 2, status: "correct", marksAwarded: 1, marksDeducted: 0, mistakeType: null, correctedWorking: "should not print" })] as never },
      3,
    );
    const rows = [...document.querySelectorAll(".lt-gp__srow")];
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain("Your answer:");
    expect(rows[0].textContent).toContain("“c = -3”");
    expect(rows[0].querySelector('[data-testid="gp-correct-answer"]')?.textContent).toContain("Correct answer: c = +3");
    expect(rows[0].querySelector(".lt-gp__sttag")?.textContent).toBe("Calculation slip");
    expect(rows[0].querySelector(".lt-gp__smk")?.textContent).toBe("0/1");
    // a full-mark step carries no "Correct answer" line and no category
    expect(rows[1].querySelector('[data-testid="gp-correct-answer"]')).toBeNull();
    expect(rows[1].querySelector(".lt-gp__sttag")).toBeNull();
    expect(screen.queryByText(/should not print/)).not.toBeInTheDocument();
  });
});

describe("WorksheetGradedPrintDoc — rendering 2: objective, NO working uploaded", () => {
  const bare: WorksheetQuestionGrade = {
    qNumber: 1,
    couldNotRead: false,
    totalMarks: 1,
    marksAwarded: 0,
    objective: true,
  };

  it("shows a binary verdict", () => {
    paint(bare, 1);
    expect(verdict()).toContain("Not correct");
    expect(verdict()).toContain("0/1");
  });

  it("shows NO step block and NO placeholder implying working was expected", () => {
    paint(bare, 1);
    expect(screen.queryByText("Step 1")).not.toBeInTheDocument();
    expect(screen.queryByText(/What went wrong in your working/)).not.toBeInTheDocument();
    // The exact dishonest strings this ruling forbids.
    expect(screen.queryByText(/no working/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/not shown/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/No step-level annotation/i)).not.toBeInTheDocument();
  });

  it("marks a correct objective answer as correct", () => {
    paint({ ...bare, marksAwarded: 1 }, 1);
    expect(verdict()).toContain("Correct");
    expect(verdict()).toContain("1/1");
  });
});

describe("WorksheetGradedPrintDoc — rendering 3: objective WITH uploaded working", () => {
  const withWork: WorksheetQuestionGrade = {
    qNumber: 1,
    couldNotRead: false,
    totalMarks: 1,
    marksAwarded: 0,
    objective: true,
    annotatedSteps: [step()] as never,
  };

  it("shows the diagnosis so the student learns what went wrong (one step IS the answer row; its category kept)", () => {
    paint(withWork, 1);
    expect(screen.getByText("c = -3")).toBeInTheDocument();
    expect(screen.getByText(/the equation gives \+3/)).toBeInTheDocument();
    expect(verdict()).toContain("Calculation slip");
    expect(verdict()).toContain("Correct answer: c = +3");
  });

  it("several working lines: the answer row, then 'What went wrong in your working' with no step marks", () => {
    paint({ ...withWork, annotatedSteps: [step(), step({ stepNumber: 2, studentWork: "x = 2" })] as never }, 1);
    expect(screen.getByText(/What went wrong in your working/)).toBeInTheDocument();
    const diagMarks = [...document.querySelectorAll(".lt-gp__diag .lt-gp__smk")].map((e) => e.textContent);
    expect(diagMarks).toEqual(["", ""]);
  });

  it("keeps the mark BINARY and never renders a per-step mark tally", () => {
    paint(withWork, 1);
    expect(verdict()).toContain("Not correct");
    expect(verdict()).toContain("0/1");
    // A step tally on a 1-marker is the precise thing CBSE does not award.
    expect(screen.queryByText("Step 1")).not.toBeInTheDocument();
    expect(screen.queryByText(/^\+0$/)).not.toBeInTheDocument();
    expect(screen.queryByText("Incorrect")).not.toBeInTheDocument();
  });

  it("treats a 1-mark question as binary even when `objective` is absent", () => {
    paint({ qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, annotatedSteps: [step()] as never }, 1);
    expect(verdict()).toContain("Not correct");
    expect(screen.queryByText("Step 1")).not.toBeInTheDocument();
  });
});

describe("WorksheetGradedPrintDoc — backwards compatibility", () => {
  it("a written response with NO stored steps keeps the old teacher-note fallback", () => {
    paint({ qNumber: 1, couldNotRead: false, totalMarks: 3, marksAwarded: 2 }, 3);
    expect(screen.getByText("Graded against the marking scheme.")).toBeInTheDocument();
  });
});

/* GRADER-CONSEQUENTIAL-1 (D242) — the annotation arrow is an inline SVG, never the "↳" glyph (it printed
 * as "Ⅰ," in the PDF capture), coloured by verdict, and a consequential step says what it follows from. */
describe("WorksheetGradedPrintDoc — the annotation arrow and 'follows from step N'", () => {
  const q4 = () => ({
    qNumber: 1,
    couldNotRead: false,
    totalMarks: 5,
    marksAwarded: 2.5,
    annotatedSteps: [
      step({ stepNumber: 1, status: "correct", marksAwarded: 2, marksDeducted: 0, mistakeType: null, teacherAnnotation: "Good start.", correctedWorking: null }),
      step({ stepNumber: 2, status: "partial", marksAwarded: 0.5, marksDeducted: 0.5, mistakeType: "conceptual", teacherAnnotation: "Wrong AP-sum formula." }),
      step({ stepNumber: 3, status: "incorrect", marksAwarded: 0, marksDeducted: 1.5, mistakeType: null, teacherAnnotation: "Lost because of step 2.", consequentialOf: 2 }),
      step({ stepNumber: 4, status: "incorrect", marksAwarded: 0, marksDeducted: 0.5, mistakeType: null, teacherAnnotation: "Lost because of step 2.", consequentialOf: 2 }),
    ] as never,
  });

  it("★ one inline SVG arrow per annotation, coloured by verdict; no '↳' and no 'Ⅰ' in the document", () => {
    paint(q4() as never, 5);
    const text = document.body.textContent ?? "";
    expect(text).not.toContain("↳");
    expect(text).not.toContain("Ⅰ");
    const arrows = document.querySelectorAll("svg.lt-stann__arrow");
    expect(arrows).toHaveLength(4);
    expect(document.querySelectorAll(".lt-stann--ok")).toHaveLength(1);
    expect(document.querySelectorAll(".lt-stann--part")).toHaveLength(1);
    expect(document.querySelectorAll(".lt-stann--bad")).toHaveLength(2);
  });

  it("★ a consequential step says 'follows from step 2'; the origin and the credited step do not", () => {
    paint(q4() as never, 5);
    const lines = [...document.querySelectorAll(".lt-stann")].map((el) => el.textContent ?? "");
    expect(lines.filter((t) => t.includes("follows from step 2"))).toHaveLength(2);
    expect(lines[0]).not.toContain("follows from");
    expect(lines[1]).not.toContain("follows from");
  });

  it("CONTROL — with no consequentialOf, no line says 'follows from' (an old payload renders as before)", () => {
    const plain = q4();
    for (const s of plain.annotatedSteps as unknown as Array<Record<string, unknown>>) delete s.consequentialOf;
    paint(plain as never, 5);
    expect(document.body.textContent).not.toContain("follows from");
    expect(document.querySelectorAll("svg.lt-stann__arrow")).toHaveLength(4);
  });
});

/* SHEET-HEADER-1 (owner ruling 8 Nov 2026) — the header names the paper's real kind and the date its
 * answers were MARKED. The paper's own `createdAt` (first download) is never printed as that date. */
describe("WorksheetGradedPrintDoc — header kind and marking date", () => {
  const r = { qNumber: 1, couldNotRead: false, totalMarks: 3, marksAwarded: 2 } as WorksheetQuestionGrade;
  const meta = () => document.querySelector(".lt-gp__meta")?.textContent ?? "";
  const foot = () => document.querySelector(".lt-gp__foot")?.textContent ?? "";
  const paperDay = new Date("2026-08-16T00:00:00.000Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  it.each([
    ["Chapter Test", "2026-11-08T09:30:00.000Z"],
    ["Full Mock", Date.UTC(2026, 10, 7, 6, 0)],
    ["Worksheet", "2026-11-05T12:00:00.000Z"],
  ] as const)("%s: kind + 'Marked <date>' in the header, same date in the footer, never the paper's date", (kind, at) => {
    render(<WorksheetGradedPrintDoc ws={ws(3)} response={resp(r, 3)} name="N" code="PK-M-RN-CT1" coaching="" kindLabel={kind} gradedAt={at} />);
    const day = new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    expect(meta()).toContain(`${kind} · 1 question · 3 marks`);
    expect(meta()).toContain("PK-M-RN-CT1");
    expect(meta()).toContain(`Marked ${day}`);
    expect(foot()).toContain(day);
    expect(meta()).not.toContain(paperDay);
    expect(foot()).not.toContain(paperDay);
  });

  it("no gradedAt (or an invalid one) -> no date at all, never the paper's createdAt", () => {
    render(<WorksheetGradedPrintDoc ws={ws(3)} response={resp(r, 3)} name="N" code="C" coaching="" kindLabel="Chapter Test" />);
    expect(meta()).not.toContain("Marked");
    expect(meta()).not.toContain(paperDay);
    expect(foot()).not.toContain(paperDay);
    expect(document.querySelector("[data-graded-date]")).toBeNull();
  });

  it("an invalid gradedAt prints no date", () => {
    render(<WorksheetGradedPrintDoc ws={ws(3)} response={resp(r, 3)} name="N" code="C" coaching="" gradedAt="not a date" />);
    expect(document.querySelector("[data-graded-date]")).toBeNull();
  });

  it("gradedSheetKindFor maps every surface the doc prints; anything else stays 'Worksheet'", () => {
    expect(gradedSheetKindFor("worksheet")).toBe(GRADED_SHEET_KIND.worksheet);
    expect(gradedSheetKindFor("chapter-test")).toBe("Chapter Test");
    expect(gradedSheetKindFor("full-mock")).toBe("Full Mock");
    expect(gradedSheetKindFor("quick-practice")).toBe("Quick Practice");
    expect(gradedSheetKindFor(undefined)).toBe("Worksheet");
  });
});
