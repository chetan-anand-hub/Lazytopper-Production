// TS-OR-CHOICE-1 - the internal choice is shown as the CBSE paper shows it (one number, "OR", the alternative) on the runner and on the
// printed question paper / answer key; a question without one renders exactly as before.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { OrAlternativeBlock, OrAnswerOneNote } from "./OrAlternativeBlock";
import { WorksheetPrintDoc } from "../worksheet/WorksheetPrintDoc";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "../../services/worksheetSessionStore";

afterEach(cleanup);
const base = { subject: "Chemistry", topicKey: "c12-chem-solutions", topicLabel: "Solutions", section: "C", marks: 3 };
const withOr: PersistedWorksheetQuestion = {
  ...base, qNumber: 24, id: "P-24", questionText: "Primary question text.", solutionSteps: ["[3] primary step"], finalAnswer: "P key",
  orAlternative: { ...base, id: "ALT-24", questionText: "Alternative question text.", solutionSteps: ["[3] alternative step"], finalAnswer: "ALT key" },
};
const plain: PersistedWorksheetQuestion = { ...base, qNumber: 25, id: "P-25", questionText: "Plain question text." };
const paper = (qs: PersistedWorksheetQuestion[]): PersistedWorksheet => ({ worksheetId: "fm-c12c-01--t", createdAt: "x", title: "T", subject: "Chemistry", grade: "12", sectionFilter: "All", totalMarks: 6, questions: qs });

describe("runner", () => {
  it("shows OR and the alternative under its question, with the answer-one note; nothing for a plain question", () => {
    const a = render(<><OrAlternativeBlock question={withOr} /><OrAnswerOneNote question={withOr} /></>);
    expect(a.getByTestId("or-alternative").textContent).toContain("OR");
    expect(a.getByTestId("or-alternative").textContent).toContain("Alternative question text.");
    expect(a.getByTestId("or-answer-one")).toBeTruthy();
    cleanup();
    const b = render(<><OrAlternativeBlock question={plain} /><OrAnswerOneNote question={plain} /></>);
    expect(b.container.innerHTML).toBe("");
  });
});

describe("printed paper and key", () => {
  it("question paper: one Q24, then OR, then the alternative; the key gives both solutions", () => {
    const q = render(<WorksheetPrintDoc ws={paper([withOr, plain])} kind="questions" />);
    const html = q.container.innerHTML;
    expect((html.match(/>Q24\.</g) ?? []).length).toBe(1);
    expect(html.indexOf("Primary question text.")).toBeLessThan(html.indexOf("class=\"lt-wsp__or\""));
    expect(html.indexOf("class=\"lt-wsp__or\"")).toBeLessThan(html.indexOf("Alternative question text."));
    cleanup();
    const k = render(<WorksheetPrintDoc ws={paper([withOr, plain])} kind="answers" />).container.innerHTML;
    expect(k).toContain("P key");
    expect(k).toContain("ALT key");
    expect(k).toContain("class=\"lt-wsp__or lt-wsp__or--key\"");
  });
  it("a paper without choices carries no OR markup or OR CSS", () => {
    const html = render(<WorksheetPrintDoc ws={paper([plain])} kind="questions" />).container.innerHTML;
    expect(html).not.toContain("lt-wsp__or");
  });
});
