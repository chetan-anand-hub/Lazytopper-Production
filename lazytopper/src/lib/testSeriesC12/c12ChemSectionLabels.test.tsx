/**
 * CHEM-SECTION-LABELS-1 - a Class 12 Chemistry (043) paper prints D = 4-mark CASE-BASED and E = 5-mark LONG answer; the bank stores
 * the Maths letters (D 5 long / E 4 case). Every surface must show the PRINTED letter with the right name: the start screen's
 * blueprint, the scorecard's "By section" table, and the graded sheet's table and headings. Class 12 Maths and Class 10 output is
 * unchanged. PRESENTATION ONLY: no mark, mistake type, prompt or grader input is read or changed here.
 */
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import { CT_BLUEPRINT } from "../../components/chaptertest/chapterTestBlueprint";
import { FM_BLUEPRINT } from "../../components/fullmock/fullMockBlueprint";
import { SECTION_LABEL, deriveSectionLens, sectionNameOf, stampFromPaper } from "../../components/results/sectionTypeLens";
import { sectionTypeLensFields } from "../../components/results/scorecardVariants";
import { WorksheetGradedPrintDoc } from "../../components/worksheet/WorksheetGradedPrintDoc";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import { class12MathsBank } from "../../data/questionBanks/class12/maths/index";
import { buildC12ChapterTestFrom, buildC12FullMockFrom } from "./c12Runner";
import { c12GradeRequestBody, c12PaperDef, loadC12Bank } from "./c12Paper";

const ID = { worksheetId: "t-1", code: "X", name: "Paper", createdAt: "2026-12-19T00:00:00.000Z" };

/** Every question graded: awarded = full marks minus 1 on written ones (a value the lens just adds up). */
function gradeAll(paper: PersistedWorksheet): WorksheetGradeResponse {
  const results: WorksheetQuestionGrade[] = paper.questions.map((q) => ({
    qNumber: q.qNumber,
    couldNotRead: false,
    ok: true,
    totalMarks: q.marks,
    marksAwarded: q.section === "A" ? q.marks : q.marks - 1,
    annotatedSteps: [],
  }));
  const total = results.reduce((s, r) => s + r.totalMarks, 0);
  const awarded = results.reduce((s, r) => s + (r.marksAwarded ?? 0), 0);
  return { ok: true, results, totalQuestions: results.length, gradedCount: results.length, pendingCount: 0, gradedMarksAwarded: awarded, gradedMarksTotal: total, worksheetTotalMarks: total };
}

const lensOf = (paper: PersistedWorksheet) => deriveSectionLens(stampFromPaper(gradeAll(paper), paper.questions, { blueprintFallback: true }), paper.subject)!;
const rowOf = (paper: PersistedWorksheet, s: string) => lensOf(paper).rows.find((r) => r.section === s)!;

function sheet(paper: PersistedWorksheet, kindLabel?: string) {
  const { container } = render(
    <WorksheetGradedPrintDoc ws={paper} response={gradeAll(paper)} name="N" code="X" coaching="c" {...(kindLabel ? { kindLabel } : {})} />,
  );
  return {
    headings: [...container.querySelectorAll(".lt-gp__qsech")].map((e) => e.textContent),
    table: [...container.querySelectorAll("tr[data-section]")].map((e) => e.querySelector("th")?.textContent),
  };
}

describe("CHEM-SECTION-LABELS-1 - Chemistry full paper (TS12C-FM-01)", async () => {
  const chem = await loadC12Bank("chemistry");
  const fm = buildC12FullMockFrom({ ...c12PaperDef("chemistry", "mock", 1)! }, chem, ID)!.drawn;

  it("the paper files each question under its PRINTED letter (D = the 4-mark cases, E = the 5-mark long answers)", () => {
    for (const q of fm.paper.questions) expect(q.bankSection, `Q${q.qNumber}`).toBe(q.section);
    const d = fm.paper.questions.filter((q) => q.section === "D");
    const e = fm.paper.questions.filter((q) => q.section === "E");
    expect(d.map((q) => [q.marks, q.format])).toEqual([[4, "Case-Based"], [4, "Case-Based"]]);
    expect(e.every((q) => q.marks === 5 && q.format !== "Case-Based")).toBe(true);
  });

  it("start screen: D Case-based 2 x 4 = 8, E Long answer 3 x 5 = 15", () => {
    const d = fm.blueprint.find((r) => r.section === "D")!;
    const e = fm.blueprint.find((r) => r.section === "E")!;
    expect([d.label, d.actualCount, d.uniformMarks, d.actualMarks, d.marksEach]).toEqual(["Case-based", 2, 4, 8, 4]);
    expect([e.label, e.actualCount, e.uniformMarks, e.actualMarks, e.marksEach]).toEqual(["Long answer", 3, 5, 15, 5]);
    // A-C keep the shared rows.
    expect(fm.blueprint.slice(0, 3).map((r) => r.label)).toEqual(FM_BLUEPRINT.slice(0, 3).map((r) => r.label));
  });

  it("scorecard 'By section': D · Case study 6/8, E · Long 12/15", () => {
    expect(rowOf(fm.paper, "D")).toMatchObject({ label: "D · Case study", total: 8, awarded: 6, count: 2 });
    expect(rowOf(fm.paper, "E")).toMatchObject({ label: "E · Long", total: 15, awarded: 12, count: 3 });
    const fields = sectionTypeLensFields(stampFromPaper(gradeAll(fm.paper), fm.paper.questions, { blueprintFallback: true }), "Chemistry");
    expect(fields.sectionLens!.map((r) => r.label)).toEqual(["A · Objective", "B · Very short", "C · Short", "D · Case study", "E · Long"]);
  });

  it("graded sheet: the table and the headings agree with the printed paper", () => {
    const s = sheet(fm.paper, "Full Mock");
    expect(s.table).toEqual(["A · Objective", "B · Very short", "C · Short", "D · Case study", "E · Long"]);
    expect(s.headings).toEqual(["Section A · Objective", "Section B · Very short", "Section C · Short", "Section D · Case study", "Section E · Long"]);
  });

  it("the grade request is unchanged by this lane (section = the printed slot; no bankSection is sent)", () => {
    const body = c12GradeRequestBody(fm.paper);
    for (const q of body.questions) expect(Object.keys(q)).not.toContain("bankSection");
  });

  it("a result saved BEFORE this lane (rows stamped with the stored letter) keeps its letters and is named for its contents", () => {
    // The stamp made at grading time wins (stampLens fills gaps only), so the stored letters stay; the names follow the rows.
    const stored: Record<string, string> = { D: "E", E: "D" };
    const old = gradeAll(fm.paper);
    old.results = old.results.map((r) => {
      const q = fm.paper.questions.find((x) => x.qNumber === r.qNumber)!;
      return { ...r, section: stored[q.section] ?? q.section, sectionBasis: "bank", format: q.format };
    });
    const lens = deriveSectionLens(stampFromPaper(old, fm.paper.questions, { blueprintFallback: true }), "Chemistry")!;
    expect(lens.rows.find((r) => r.section === "D")).toMatchObject({ label: "D · Long", total: 15 });
    expect(lens.rows.find((r) => r.section === "E")).toMatchObject({ label: "E · Case study", total: 8 });
  });
});

describe("CHEM-SECTION-LABELS-1 - Chemistry chapter test (TS12C-CT-01)", async () => {
  const chem = await loadC12Bank("chemistry");
  const ct = buildC12ChapterTestFrom({ ...c12PaperDef("chemistry", "chapter", 1)! }, chem, ID)!.drawn;

  it("start screen: D Case-based 2 x 4 = 8", () => {
    const d = ct.blueprint.find((r) => r.section === "D")!;
    expect([d.label, d.actualCount, d.uniformMarks, d.actualMarks]).toEqual(["Case-based", 2, 4, 8]);
  });

  it("scorecard and sheet: the two 4-mark cases are D · Case study (never E)", () => {
    expect(lensOf(ct.paper).rows.map((r) => r.label)).toEqual(["A · Objective", "B · Very short", "C · Short", "D · Case study"]);
    const s = sheet(ct.paper, "Chapter Test");
    expect(s.table).toEqual(["A · Objective", "B · Very short", "C · Short", "D · Case study"]);
    expect(s.headings.at(-1)).toBe("Section D · Case study");
  });
});

describe("CHEM-SECTION-LABELS-1 - Class 12 Maths and Class 10 are unchanged", () => {
  it("Maths full paper 1: bankSection is the bank row's own letter; blueprint rows are the shared FM_BLUEPRINT's", () => {
    const fm = buildC12FullMockFrom({ ...c12PaperDef("standard", "mock", 1)! }, class12MathsBank, ID)!.drawn;
    const byId = new Map(class12MathsBank.map((q) => [String(q.id), q]));
    for (const q of fm.paper.questions) expect(q.bankSection).toBe(String(byId.get(q.id)!.section));
    expect(fm.blueprint.map(({ section, label, targetCount, marksEach, autoGraded }) => ({ section, label, targetCount, marksEach, autoGraded }))).toEqual(
      FM_BLUEPRINT.map((s) => ({ ...s })),
    );
    expect(lensOf(fm.paper).rows.map((r) => r.label)).toEqual(["A · Objective", "B · Very short", "C · Short", "D · Long", "E · Case study"]);
    const s = sheet(fm.paper, "Full Mock");
    expect(s.headings).toEqual(["Section A · Objective", "Section B · Very short", "Section C · Short", "Section D · Long", "Section E · Case study"]);
  });

  it("Maths chapter test 1 (two case studies in slot D): blueprint and headings exactly as before", () => {
    const ct = buildC12ChapterTestFrom({ ...c12PaperDef("standard", "chapter", 1)! }, class12MathsBank, ID)!.drawn;
    expect(ct.blueprint.map(({ section, label, targetCount, marksEach, autoGraded }) => ({ section, label, targetCount, marksEach, autoGraded }))).toEqual(
      CT_BLUEPRINT.map((s) => ({ ...s })),
    );
    // TS-ANSWER-KEY-1 (owner 19 Dec 2026, 19:54 IST): a section is named for the rows in it on EVERY subject - slot D holds two
    // 4-mark case studies, so it reads "Case study" (it read "Long" by letter alone before).
    expect(sheet(ct.paper, "Chapter Test").headings.at(-1)).toBe("Section D · Case study");
  });

  // TS-ANSWER-KEY-1: was "SECTION_LABEL whatever the formats" off Chemistry - the owner ruled (19 Dec, 19:54 IST) that D / E are
  // named for their rows on every subject; A-C and rows that do not settle it keep SECTION_LABEL.
  it("sectionNameOf on every subject: D / E by contents, A-C and unknown rows by letter", () => {
    for (const subject of [undefined, "Maths", "Science", "maths", "science", "Chemistry"]) {
      for (const s of ["A", "B", "C"]) for (const formats of [[], ["Case-Based"], ["Long"]]) expect(sectionNameOf(s, formats, subject)).toBe(SECTION_LABEL[s]);
      for (const s of ["D", "E"]) {
        expect(sectionNameOf(s, ["Case-Based", "Case-Based"], subject)).toBe("Case study");
        expect(sectionNameOf(s, ["Long"], subject)).toBe("Long");
        expect(sectionNameOf(s, ["Long", "Case-Based"], subject)).toBe("Long / case");
        // a 5-mark "Case-Based" row (a situation-based long answer, e.g. C12M-CBSECB-54) is a long answer
        expect(sectionNameOf(s, [{ format: "Long", marks: 5 }, { format: "Case-Based", marks: 5 }], subject)).toBe("Long");
        expect(sectionNameOf(s, [{ format: "Case-Based", marks: 4 }], subject)).toBe("Case study");
      }
      expect(sectionNameOf("D", [], subject)).toBe(subject === "Chemistry" ? "Case study" : SECTION_LABEL.D);
      expect(sectionNameOf("E", ["mcq"], subject)).toBe(subject === "Chemistry" ? "Long" : SECTION_LABEL.E);
    }
  });

  it("a Class 10 lens with no subject names D / E by their rows (TS-ANSWER-KEY-1; it read D · Long / E · Case study by letter before)", () => {
    const rows = [
      { qNumber: 1, section: "D", format: "Case-Based", totalMarks: 4 },
      { qNumber: 2, section: "E", format: "Long", totalMarks: 5 },
      { qNumber: 3, section: "C", format: "Short", totalMarks: 3 },
    ].map((r) => ({ ...r, couldNotRead: false, ok: true, marksAwarded: 1 }) as WorksheetQuestionGrade);
    const lens = deriveSectionLens({ results: rows })!;
    expect(lens.rows.map((r) => r.label)).toEqual(["C · Short", "D · Case study", "E · Long"]);
  });
});

describe("TS-ANSWER-KEY-1 - Chemistry chapter test D is named by the rows in it (owner screenshot: CT-02 read 'D Case-based 2 x 5')", async () => {
  const chem = await loadC12Bank("chemistry");
  it("CT-02 (two 5-mark long answers): start screen 'Long answer' 2 x 5 = 10, scorecard / sheet 'D · Long'", () => {
    const ct = buildC12ChapterTestFrom({ ...c12PaperDef("chemistry", "chapter", 2)! }, chem, ID)!.drawn;
    const d = ct.blueprint.find((r) => r.section === "D")!;
    expect([d.label, d.actualCount, d.uniformMarks, d.actualMarks, d.marksEach]).toEqual(["Long answer", 2, 5, 10, 5]);
    expect(lensOf(ct.paper).rows.at(-1)!.label).toBe("D · Long");
    expect(sheet(ct.paper, "Chapter Test").headings.at(-1)).toBe("Section D · Long");
  });
  it("all 30 Chemistry chapter tests: D's start-screen name matches its rows (case 4 -> Case-based, long 5 -> Long answer)", () => {
    for (let n = 1; n <= 30; n++) {
      const ct = buildC12ChapterTestFrom({ ...c12PaperDef("chemistry", "chapter", n)! }, chem, ID)!.drawn;
      const rows = ct.paper.questions.filter((q) => q.section === "D");
      const d = ct.blueprint.find((r) => r.section === "D")!;
      const want = rows.every((q) => /case/i.test(String(q.format)) && q.marks === 4) ? "Case-based" : rows.every((q) => /long/i.test(String(q.format))) ? "Long answer" : "Long / case";
      expect(d.label, `CT-${n}`).toBe(want);
    }
  });
});
