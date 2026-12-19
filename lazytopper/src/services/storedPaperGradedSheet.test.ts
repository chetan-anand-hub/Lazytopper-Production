// TUTOR-RETURN-SHEET-1 - the restored CT/FM sheet's header total is the scorecard's, not the graded rows' sum.
import { describe, it, expect, vi, beforeEach } from "vitest";

const exp = vi.hoisted(() => ({ run: vi.fn(async () => "x.pdf") }));
vi.mock("../components/worksheet/worksheetPdfExport", () => ({ exportGradedWorksheetPdf: exp.run }));

import { downloadStoredPaperGradedSheet } from "./storedPaperGradedSheet";
import type { SessionRecord } from "./sessionRecords";

const row = (qNumber: number, totalMarks: number, marksAwarded: number) => ({
  qNumber, couldNotRead: false, ok: true, totalMarks, marksAwarded, percentage: 50,
});
const record = { id: "CT-M-X-01", surface: "chapter-test", title: "T", subject: "maths", questionIds: ["a", "b", "c"], marksTotal: 6, gradedAt: 1 } as unknown as SessionRecord;
// Q3 (2 marks) was never attempted: only two rows are on the response.
const response = (over: Record<string, unknown> = {}) =>
  ({ ok: true, results: [row(1, 1, 1), row(2, 3, 1)], gradedMarksAwarded: 2, gradedMarksTotal: 4, gradedCount: 2, totalQuestions: 3, pendingCount: 0, worksheetTotalMarks: 6, ...over }) as never;
const sent = () => (exp.run.mock.calls[0] as unknown as [{ ws: { totalMarks: number }; response: { worksheetTotalMarks: number } }])[0];

beforeEach(() => exp.run.mockClear());

describe("downloadStoredPaperGradedSheet - header total", () => {
  it("uses the stored paper total even when a row is unattempted (6, not the rows' 4)", async () => {
    await downloadStoredPaperGradedSheet(record, response());
    expect(sent().ws.totalMarks).toBe(6);
    expect(sent().response.worksheetTotalMarks).toBe(6);
  });
  it("falls back to the record's total when the response carries none", async () => {
    await downloadStoredPaperGradedSheet(record, response({ worksheetTotalMarks: undefined }));
    expect(sent().ws.totalMarks).toBe(6);
    expect(sent().response.worksheetTotalMarks).toBe(6);
  });
});

// SHEET-HEADER-1 — the restored card's sheet names the record's own kind and its marking time.
describe("downloadStoredPaperGradedSheet - header kind + marking date", () => {
  const args = () => (exp.run.mock.calls[0] as unknown as [{ kindLabel?: string; gradedAt?: unknown; ws: { createdAt: string } }])[0];
  it("a Chapter Test record -> 'Chapter Test' + record.gradedAt", async () => {
    const at = Date.UTC(2026, 10, 8, 9, 30);
    await downloadStoredPaperGradedSheet({ ...record, gradedAt: at } as SessionRecord, response());
    expect(args().kindLabel).toBe("Chapter Test");
    expect(args().gradedAt).toBe(at);
  });
  it("a Full Mock record -> 'Full Mock' + record.gradedAt", async () => {
    const at = Date.UTC(2026, 10, 7, 4, 0);
    await downloadStoredPaperGradedSheet({ ...record, id: "FM-M-01", surface: "full-mock", gradedAt: at } as SessionRecord, response());
    expect(args().kindLabel).toBe("Full Mock");
    expect(args().gradedAt).toBe(at);
  });
});

// C12-STORED-SHEET-1 (live defect 19 Dec 2026) - a reopened Class 12 sitting printed "CLASS 10" and no model answers: the restored
// sheet read only the Class 10 bank. It now rebuilds the paper the live runner builds, from the product's own Class 12 bank.
import pinnedMaths from "../lib/testSeriesC12/c12PaperIds.json";
import pinnedChem from "../lib/testSeriesC12/c12ChemPaperIds.json";
import { c12StoredPaperRefOf } from "./storedPaperGradedSheet";
import { c12PaperDef, loadC12Bank, resolveC12Paper } from "../lib/testSeriesC12/c12Paper";

type SentWs = { grade: string; subject: string; worksheetId: string; code?: string; totalMarks: number; questions: Array<{ qNumber: number; id: string; questionText: string; section: string; options?: string[]; solutionSteps?: string[]; finalAnswer?: string; answer?: string }> };
const sentWs = () => (exp.run.mock.calls[0] as unknown as [{ ws: SentWs; name: string; code: string }])[0];
const PINS = { ...(pinnedMaths as Record<string, { ids: string[] }>), ...(pinnedChem as Record<string, { ids: string[] }>) };

const CASES = [
  { label: "Maths (041) full paper", product: "standard", kind: "mock", n: 2, key: "TS12S-FM-02", id: "FM-C12S-02-S1", ws: "fm-c12s-02--abc", surface: "full-mock", subject: "Maths" },
  { label: "Applied Maths (241) chapter test", product: "applied", kind: "chapter", n: 1, key: "TS12A-CT-01", id: "CT-C12A-01-S1", ws: "ct-c12a-01--abc", surface: "chapter-test", subject: "Maths" },
  { label: "Chemistry (043) full paper", product: "chemistry", kind: "mock", n: 2, key: "TS12C-FM-02", id: "FM-C12C-02-S1", ws: "fm-c12c-02--abc", surface: "full-mock", subject: "Chemistry" },
  { label: "Chemistry (043) chapter test", product: "chemistry", kind: "chapter", n: 1, key: "TS12C-CT-01", id: "CT-C12C-01-S2", ws: "ct-c12c-01--abc", surface: "chapter-test", subject: "Chemistry" },
] as const;

describe("C12-STORED-SHEET-1 - a reopened Class 12 result prints the Class 12 sheet", () => {
  it("reads the paper ref from the worksheetId, else the sitting code; a Class 10 record is never Class 12", () => {
    expect(c12StoredPaperRefOf({ id: "FM-C12S-02-S1", worksheetId: "fm-c12s-02--x" })).toEqual({ product: "standard", kind: "mock", n: 2 });
    expect(c12StoredPaperRefOf({ id: "CT-C12C-07-S1", worksheetId: "" })).toEqual({ product: "chemistry", kind: "chapter", n: 7 });
    expect(c12StoredPaperRefOf({ id: "FM-M-01", worksheetId: "fm-abc" })).toBeNull();
    expect(c12StoredPaperRefOf({ id: "CT-M-X-01", worksheetId: "ct-m-x" })).toBeNull();
  });

  for (const c of CASES) {
    it(`${c.label}: header grade 12, subject ${c.subject}, every row resolved with the live paper's text and model answer`, async () => {
      const ids = PINS[c.key].ids;
      const results = ids.map((_, i) => row(i + 1, 1, 1));
      const rec = { id: c.id, worksheetId: c.ws, surface: c.surface, title: "Paper", subject: "maths", questionIds: ids, marksTotal: 0, gradedAt: Date.UTC(2026, 11, 19) } as unknown as SessionRecord;
      await downloadStoredPaperGradedSheet(rec, { ok: true, results, gradedMarksAwarded: 1, gradedMarksTotal: 1, gradedCount: ids.length, totalQuestions: ids.length, pendingCount: 0 } as never);
      const ws = sentWs().ws;
      expect(ws.grade).toBe("12");
      expect(ws.subject).toBe(c.subject);
      expect(ws.worksheetId).toBe(c.ws);
      expect(sentWs().code).toBe(c.id);
      // The live runner's paper for the same pins, question for question.
      const def = c12PaperDef(c.product, c.kind, c.n)!;
      const live = resolveC12Paper(def, await loadC12Bank(c.product), "abc", "2026-12-19T00:00:00.000Z")!.paper;
      expect(ws.questions.map((q) => q.id)).toEqual(ids);
      for (const q of ws.questions) {
        const l = live.questions.find((x) => x.id === q.id)!;
        expect(q.questionText).toBe(l.questionText);
        expect(q.questionText.trim().length).toBeGreaterThan(0);
        expect(q.section).toBe(l.section);
        expect(q.options).toEqual(l.options);
        expect(q.solutionSteps).toEqual(l.solutionSteps);
        expect(q.finalAnswer).toEqual(l.finalAnswer);
      }
      // Every written question carries a model answer (no "Worked solution not available").
      for (const q of ws.questions.filter((x) => x.section !== "A")) {
        expect((q.solutionSteps?.length ?? 0) > 0 || !!q.finalAnswer || !!q.answer).toBe(true);
      }
      expect(ws.totalMarks).toBe(live.totalMarks);
    });
  }

  it("Class 10 control: unchanged shape (grade 10, qp: id, bank rows only)", async () => {
    await downloadStoredPaperGradedSheet(record, response());
    const ws = sentWs().ws;
    expect(ws.grade).toBe("10");
    expect(ws.subject).toBe("Maths");
    expect(ws.worksheetId).toBe("qp:CT-M-X-01");
    expect(sentWs().code).toBe("CT-M-X-01");
    expect(ws.questions.map((q) => q.id)).toEqual(["a", "b"]);
  });
});

// C12-STORED-SHEET-1 (scope addition) - the reopened result's ANSWER KEY is the paper the student sat.
import { storedPaperForSolutionKey } from "./storedPaperGradedSheet";
import { bankIndexEntries } from "../data/bankChapters/bankIdIndex";
import { storedFullMockScorecardVariant, storedChapterTestScorecardVariant } from "../components/results/scorecardBankLenses";

describe("C12-STORED-SHEET-1 - storedPaperForSolutionKey", () => {
  for (const c of CASES.filter((x) => x.kind === "mock" || x.product === "chemistry")) {
    it(`${c.label}: the live runner's paper, grade 12, every question with its worked solution`, async () => {
      const ids = PINS[c.key].ids;
      const rec = { id: c.id, worksheetId: c.ws, surface: c.surface, title: "Paper", subject: "maths", questionIds: ids, gradedAt: 1 } as unknown as SessionRecord;
      const paper = (await storedPaperForSolutionKey(rec, null))!;
      expect(paper.grade).toBe("12");
      expect(paper.subject).toBe(c.subject);
      const live = resolveC12Paper(c12PaperDef(c.product, c.kind, c.n)!, await loadC12Bank(c.product), "abc", "x")!.paper;
      expect(paper.questions.map((q) => q.id)).toEqual(live.questions.map((q) => q.id));
      expect(paper.questions.map((q) => [q.section, q.questionText, q.solutionSteps, q.finalAnswer])).toEqual(live.questions.map((q) => [q.section, q.questionText, q.solutionSteps, q.finalAnswer]));
      expect(paper.code).toBe(c.id);
    });
  }

  // Real served Class 10 maths rows (served = in the generated id index), one per mark value.
  const servedRows = async () => {
    const loader = await import("../data/bankChapters/loader");
    await loader.ensureBankSubject("maths");
    const served = new Set([...bankIndexEntries()].map(([id]) => id));
    return loader.getBankRowsForSubject("maths").filter((q) => served.has(String(q.id)));
  };
  const byMarks = async (m: number) => (await servedRows()).find((q) => Number(q.marks) === m)?.id;
  it("Class 10 full mock: served rows in record order, each in its mark slot (1/2/3/5/4 -> A/B/C/D/E), grade 10", async () => {
    const ids = (await Promise.all([1, 2, 3, 5, 4].map(byMarks))).filter((x): x is string => !!x).map(String);
    expect(ids).toHaveLength(5);
    const rec = { id: "FM-M-03", worksheetId: "fm-xyz", surface: "full-mock", title: "Maths · Mock #3", subject: "maths", questionIds: ids, gradedAt: 1 } as unknown as SessionRecord;
    const paper = (await storedPaperForSolutionKey(rec, null))!;
    expect(paper.grade).toBe("10");
    expect(paper.worksheetId).toBe("fm-xyz");
    expect(paper.questions.map((q) => q.id)).toEqual(ids);
    const slot: Record<number, string> = { 1: "A", 2: "B", 3: "C", 4: "E", 5: "D" };
    for (const q of paper.questions) expect(q.section).toBe(slot[q.marks]);
    expect(paper.questions.every((q) => q.questionText.length > 0)).toBe(true);
  });
  it("Class 10: one id the bank no longer serves -> no key (never a key with a question missing)", async () => {
    const rec = { id: "CT-M-X-01", worksheetId: "ct-1", surface: "chapter-test", title: "T", subject: "maths", questionIds: [String(await byMarks(1)), "gone-zz"], gradedAt: 1 } as unknown as SessionRecord;
    expect(await storedPaperForSolutionKey(rec, null)).toBeNull();
  });
  it("this device's saved paper wins when it is the same paper", async () => {
    const saved = { worksheetId: "ct-1", createdAt: "x", title: "T", subject: "Maths", grade: "10", sectionFilter: "All", totalMarks: 1, questions: [{ qNumber: 1, id: "q1", subject: "Maths", topicKey: "", topicLabel: "", section: "A", marks: 1, questionText: "Q" }] };
    const rec = { id: "CT-M-X-01", worksheetId: "ct-1", surface: "chapter-test", title: "T", subject: "maths", questionIds: ["q1"], gradedAt: 1 } as unknown as SessionRecord;
    expect((await storedPaperForSolutionKey(rec, saved))!.questions[0].questionText).toBe("Q");
  });
  it("the stored scorecards carry the key action only when the host wires it", () => {
    const rec = { ...record, id: "FM-M-01", surface: "full-mock", status: "graded", fourType: null } as unknown as SessionRecord;
    const label = "Download worked solutions (PDF)";
    const fm = (on?: () => void) => storedFullMockScorecardVariant(rec, { gradedDateLabel: "x", response: response(), onDone: () => {}, ...(on ? { onDownloadSolution: on } : {}) });
    expect(fm(() => {}).actions.some((a) => a.label === label)).toBe(true);
    expect(fm().actions.some((a) => a.label === label)).toBe(false);
    const ct = storedChapterTestScorecardVariant({ ...record, status: "graded", fourType: null } as unknown as SessionRecord, { gradedDateLabel: "x", response: response(), onDone: () => {}, onDownloadSolution: () => {} });
    expect(ct.actions.some((a) => a.label === label)).toBe(true);
  });
});
