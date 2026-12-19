// TS-OR-CHOICE-1 - the internal-choice (OR) model: request expansion, the ONE-row merge and its rule, and back-compat identity.
import { describe, expect, it } from "vitest";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import type { PersistedWorksheetQuestion } from "../services/worksheetSessionStore";
import {
  OR_BOTH_ATTEMPTED_RULE,
  orAltQNumber,
  orAlternativeQuestion,
  orChoiceLine,
  orChoiceTag,
  orOtherQuestion,
  orShownQuestion,
  withOrAlternatives,
} from "./orChoice";
import { mergeOrResponse } from "./orChoiceMerge";
import { buildChapterTestResponse } from "../services/paperGradeResponse";
import { finalizeRecordPlan } from "../services/durableRecordPlan";

const base = { subject: "Chemistry", topicKey: "c12-chem-solutions", topicLabel: "Solutions", section: "C", marks: 3 };
const alt = { ...base, id: "ALT-24", questionText: "Alternative: explain Raoult's law.", solutionSteps: ["[1] a", "[1] b", "[1] c"], finalAnswer: "alt key" };
const q24: PersistedWorksheetQuestion = { ...base, qNumber: 24, id: "P-24", questionText: "Primary: calculate the molality.", solutionSteps: ["[3] x"], orAlternative: alt };
const q25: PersistedWorksheetQuestion = { ...base, qNumber: 25, id: "P-25", questionText: "Plain question." };
const paperQs = [q24, q25];

const graded = (qNumber: number, marksAwarded: number, totalMarks = 3): WorksheetQuestionGrade => ({
  qNumber,
  couldNotRead: false,
  ok: true,
  totalMarks,
  marksAwarded,
  percentage: Math.round((marksAwarded / totalMarks) * 100),
  annotatedSteps: [{ step: "s", status: marksAwarded > 0 ? "correct" : "incorrect", marksAwarded, marksAvailable: totalMarks, comment: "", studentWork: "w" } as never],
  mistakeSummary: { conceptual: marksAwarded < totalMarks ? 1 : 0, calculation: 0, silly: 0, presentation: 0 },
  teacherNote: `graded ${qNumber}`,
});
const notFound = (qNumber: number, totalMarks = 3): WorksheetQuestionGrade => ({ qNumber, couldNotRead: true, totalMarks, note: "not found on the uploaded pages" });
const unreadable = (qNumber: number, totalMarks = 3): WorksheetQuestionGrade => ({ qNumber, couldNotRead: true, totalMarks, note: "handwriting could not be read" });

function body(results: WorksheetQuestionGrade[]): WorksheetGradeResponse {
  const g = results.filter((r) => !r.couldNotRead);
  return {
    ok: true,
    worksheetId: "fm-c12c-01--t",
    results,
    totalQuestions: results.length,
    gradedCount: g.length,
    pendingCount: results.length - g.length,
    gradedMarksAwarded: g.reduce((s, r) => s + (r.marksAwarded ?? 0), 0),
    gradedMarksTotal: g.reduce((s, r) => s + r.totalMarks, 0),
    worksheetTotalMarks: results.reduce((s, r) => s + r.totalMarks, 0),
    summary: "s",
  };
}

describe("request: each internal choice is sent as two questions", () => {
  it("adds the alternative right after its question, numbered 100 + n, with orOf: n and its OWN id / text / scheme", () => {
    const sent = withOrAlternatives(paperQs);
    expect(sent.map((q) => [q.qNumber, q.id, q.orOf ?? null])).toEqual([[24, "P-24", null], [orAltQNumber(24), "ALT-24", 24], [25, "P-25", null]]);
    expect(sent[1].questionText).toBe(alt.questionText);
    expect(sent[1].solutionSteps).toEqual(alt.solutionSteps);
    expect(sent[1].marks).toBe(3);
  });
  it("BACK-COMPAT: a paper without choices is returned as the SAME array", () => {
    const plain = [q25];
    expect(withOrAlternatives(plain)).toBe(plain);
  });
});

describe("merge: ONE row per internal choice, marks never added", () => {
  it("only the ALTERNATIVE answered -> it is graded, numbered n, and the unattempted option is dropped (never 'Not attempted', never MI)", () => {
    const m = mergeOrResponse(paperQs, body([notFound(24), graded(orAltQNumber(24), 2), graded(25, 3)]));
    expect(m.results.map((r) => r.qNumber)).toEqual([24, 25]);
    expect(m.results[0]).toMatchObject({ marksAwarded: 2, teacherNote: "graded 124", orChoice: { graded: "alternative", questionId: "ALT-24", otherQuestionId: "P-24", bothAttempted: false } });
    expect([m.totalQuestions, m.gradedCount, m.pendingCount, m.gradedMarksAwarded, m.gradedMarksTotal, m.worksheetTotalMarks]).toEqual([2, 2, 0, 5, 6, 6]);
  });
  it("only the FIRST option answered -> it is graded", () => {
    const m = mergeOrResponse(paperQs, body([graded(24, 1), notFound(orAltQNumber(24)), graded(25, 3)]));
    expect(m.results[0]).toMatchObject({ qNumber: 24, marksAwarded: 1, orChoice: { graded: "primary", bothAttempted: false } });
    expect(m.worksheetTotalMarks).toBe(6);
  });
  it(`BOTH answered -> the HIGHER score is kept (${OR_BOTH_ATTEMPTED_RULE}, CBSE 2026 GI 17) and the row says so; never the sum`, () => {
    const m = mergeOrResponse(paperQs, body([graded(24, 1), graded(orAltQNumber(24), 2.5), graded(25, 3)]));
    expect(m.results[0]).toMatchObject({ qNumber: 24, marksAwarded: 2.5, orChoice: { graded: "alternative", bothAttempted: true } });
    expect(m.gradedMarksAwarded).toBe(5.5);
    expect(m.gradedMarksTotal).toBe(6);
    expect(orChoiceLine(m.results[0])).toMatch(/both options/);
    expect(orChoiceTag(m.results[0])).toBe("Both OR options answered · higher score kept");
  });
  it("BOTH answered with equal scores -> the first option", () => {
    const m = mergeOrResponse(paperQs, body([graded(24, 2), graded(orAltQNumber(24), 2), graded(25, 3)]));
    expect(m.results[0].orChoice).toMatchObject({ graded: "primary", bothAttempted: true });
  });
  it("NEITHER answered -> one row; an unreadable answer is kept over 'not found' (the student wrote something)", () => {
    const a = mergeOrResponse(paperQs, body([notFound(24), notFound(orAltQNumber(24)), graded(25, 3)]));
    expect(a.results.map((r) => r.qNumber)).toEqual([24, 25]);
    expect(a.results[0].note).toMatch(/not found/);
    expect(a.results[0].orChoice).toBeUndefined();
    expect([a.totalQuestions, a.pendingCount, a.worksheetTotalMarks]).toEqual([2, 1, 6]);
    const b = mergeOrResponse(paperQs, body([notFound(24), unreadable(orAltQNumber(24)), graded(25, 3)]));
    expect(b.results[0]).toMatchObject({ qNumber: 24, note: "handwriting could not be read" });
  });
  it("is idempotent and is the IDENTITY (same object) on a paper or reply without choices", () => {
    const once = mergeOrResponse(paperQs, body([notFound(24), graded(orAltQNumber(24), 2), graded(25, 3)]));
    expect(mergeOrResponse(paperQs, once)).toBe(once);
    const plainReply = body([graded(25, 3)]);
    expect(mergeOrResponse(paperQs, plainReply)).toBe(plainReply);
    expect(mergeOrResponse([q25], plainReply)).toBe(plainReply);
    expect(mergeOrResponse(paperQs, null)).toBeNull();
  });
  it("Chapter Test / Full Mock builder after the merge: the not-found rule converts only the KEPT row; the dropped option leaves no trace", () => {
    const paper = { worksheetId: "ct-c12c-01--t", createdAt: "x", title: "T", subject: "Chemistry", grade: "12", sectionFilter: "All", totalMarks: 6, questions: paperQs };
    const merged = mergeOrResponse(paperQs, body([notFound(24), graded(orAltQNumber(24), 2), notFound(25)]));
    const r = buildChapterTestResponse({ paper, objective: { results: [], awarded: 0, total: 0, answeredCount: 0, totalQuestions: 0 } as never, subjectiveQuestions: paperQs, subjectiveResponse: merged });
    expect(r.results.map((x) => [x.qNumber, x.marksAwarded ?? null, x.notFoundOnPages ?? false])).toEqual([[24, 2, false], [25, 0, true]]);
    expect(r.worksheetTotalMarks).toBe(6);
  });
});

describe("display: the graded option, and the other on tap", () => {
  const row = { orChoice: { graded: "alternative" as const, questionId: "ALT-24", otherQuestionId: "P-24", bothAttempted: false } };
  it("orShownQuestion gives the alternative numbered like its question; the other option is the first", () => {
    expect(orShownQuestion(q24, row)).toMatchObject({ qNumber: 24, id: "ALT-24", questionText: alt.questionText, finalAnswer: "alt key" });
    expect(orOtherQuestion(q24, row)).toMatchObject({ qNumber: 24, id: "P-24" });
    expect(orShownQuestion(q24, { orChoice: { ...row.orChoice, graded: "primary" } })).toBe(q24);
    expect(orOtherQuestion(q24, { orChoice: { ...row.orChoice, graded: "primary" } })).toMatchObject({ id: "ALT-24", qNumber: 24 });
    expect(orAlternativeQuestion(q25)).toBeNull();
    expect(orShownQuestion(q25, row)).toBe(q25);
    expect(orChoiceTag({})).toBeNull();
  });
});

describe("the server's durable record (finalizeRecordPlan) merges the SAME way, so a closed page's record agrees with the page", () => {
  it("full-mock plan + a raw two-row reply -> a record with ONE row for the choice and the right total", () => {
    const paper = { worksheetId: "fm-c12c-01--t", createdAt: "2026-12-19T00:00:00.000Z", title: "T", subject: "Chemistry", grade: "12", sectionFilter: "All", totalMarks: 6, questions: paperQs, code: "FM-C-01", name: "T" };
    const plan = { v: 1 as const, key: "k".repeat(32), kind: "full-mock" as const, code: "FM-C-01", subject: "science" as const, paper, objective: { results: [], awarded: 0, total: 0, answeredCount: 0, totalQuestions: 0 } as never, subjectiveQNumbers: [24, 25] };
    const built = finalizeRecordPlan(plan, body([notFound(24), graded(orAltQNumber(24), 2), graded(25, 3)]), "uid-1");
    expect(built).not.toBeNull();
    const rows = built!.payload.response.results;
    expect(rows.map((r) => [r.qNumber, r.marksAwarded])).toEqual([[24, 2], [25, 3]]);
    expect(rows[0].orChoice?.graded).toBe("alternative");
  });
});
