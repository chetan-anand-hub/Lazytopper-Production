import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import type { SessionPerQuestionPayload, SessionRecord } from "../../services/sessionRecords";
import { bankIndexEntries } from "../../data/bankChapters/bankIdIndex";
import { C12_CHAPTERS } from "../../lib/testSeriesC12/c12Catalogue";
import { analyseHistory } from "./testAnalysisModel";
import { analyseC12History } from "./c12AnalysisModel";
import { notebookGradeIndex, notebookRowKey, type NotebookPdfSource } from "./notebookPdfSource";
import { buildNotebookReport, entryLoss, notebookPdfFilename, type BankContent, type NotebookReport } from "./mistakeNotebookReport";
import { MistakeNotebookPrintDoc } from "./MistakeNotebookPrintDoc";
import MistakeNotebook from "./MistakeNotebook";
import { NOTEBOOK_PDF_AGAIN, NOTEBOOK_PDF_LABEL } from "./NotebookPdfButton";
import { deliverPdfBlob, needsTapToDownload } from "../../services/downloadFile";

/* ── fixtures ─────────────────────────────────────────────────────────────────────────── */

type Bucket = "conceptual" | "calculation" | "silly" | "presentation" | "unattempted" | "untyped";
const lost = (parts: Partial<Record<Bucket, number>>) => ({ conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, ...parts });
const g = (qNumber: number, awarded: number, total: number, extra: Partial<WorksheetQuestionGrade> = {}): WorksheetQuestionGrade => ({
  qNumber,
  couldNotRead: false,
  ok: true,
  totalMarks: total,
  marksAwarded: awarded,
  annotatedSteps: [{ status: awarded > 0 ? "correct" : "incorrect", studentWork: "x" } as never],
  ...extra,
});
const resp = (results: WorksheetQuestionGrade[]): WorksheetGradeResponse => ({
  ok: true, results, totalQuestions: results.length, gradedCount: results.length, pendingCount: 0,
  gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 0,
});
const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 6); // 1 Dec 2026
const NOW = Date.UTC(2026, 11, 20, 6);

function rec(id: string, worksheetId: string, surface: "chapter-test" | "full-mock", subject: string, gradedAt: number, questionIds: string[], topic?: string): SessionRecord {
  return {
    id, worksheetId, surface, title: id, subject, topicKeys: topic ? [topic] : [], questionIds, marksAwarded: 0, marksTotal: 0,
    status: "graded", fourType: {}, sectionBreakdown: null, gradedAt, perQuestionRef: `ref-${id}`, dedupKey: id,
  } as unknown as SessionRecord;
}
const payload = (r: SessionRecord, response: WorksheetGradeResponse): SessionPerQuestionPayload =>
  ({ ref: r.perQuestionRef, code: r.id, worksheetId: r.worksheetId, surface: r.surface, gradedAt: r.gradedAt, response }) as SessionPerQuestionPayload;

function idsOf(topic: string, n: number): string[] {
  const out: string[] = [];
  for (const [id, m] of bankIndexEntries()) {
    if (m.topicKey === topic) out.push(id);
    if (out.length === n) break;
  }
  return out;
}

// Class 10 Maths (chapter test, Triangles) + Class 10 Science (full mock) — v2 grades and one count-only grade
const TRI = idsOf("triangles", 4);
const ELEC = idsOf("electricity", 3);
const c10Maths = rec("CT-M-TRI-01", "ws-tri", "chapter-test", "maths", T0, TRI, "triangles");
const c10Sci = rec("FM-S-01", "ws-fm-sci", "full-mock", "science", T0 + 3 * DAY, ELEC);
const c10MathsResp = resp([
  g(1, 1, 1),
  g(2, 0, 1, { objective: true, marksLostByType: lost({ silly: 1 }) }),
  g(3, 1, 3, { marksLostByType: lost({ conceptual: 1.5, presentation: 0.5 }) }),
  g(4, 0, 5, { annotatedSteps: [{ status: "missing" } as never] }), // not attempted: never in the notebook
]);
const c10SciResp = resp([
  g(1, 2, 5, { marksLostByType: lost({ calculation: 1, untyped: 1, unattempted: 1 }) }),
  g(2, 1, 3, { mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 } }), // count-only, one group
  g(3, 0, 2, { mistakeSummary: { conceptual: 1, calculation: 1, silly: 0, presentation: 0 }, modelSolution: { totalMarks: 2, steps: [{ description: "Use V = IR", working: "I = V/R", marks: 1 }, { description: "Answer", working: "with unit", marks: 1 }] } }),
]);
const c10Records = [c10Sci, c10Maths];
const c10Payloads = [payload(c10Maths, c10MathsResp), payload(c10Sci, c10SciResp)];
const C10_BANK = new Map<string, BankContent>(TRI.map((id, i) => [id, { questionText: `Triangle question ${i === 1 ? "two" : "x"}`, solutionSteps: ["Use similarity", "Write the ratio"], finalAnswer: "AB/DE" }]));

// Class 12 Maths (Standard) + Class 12 Chemistry
const [S_CH] = C12_CHAPTERS.standard.map((c) => c.key);
const [C_CH] = C12_CHAPTERS.chemistry.map((c) => c.key);
const bankRow = (id: string, topicKey: string): CanonicalQuestion =>
  ({ id, topicKey, questionText: `Question ${id}`, solutionSteps: ["Set up", "Solve"], finalAnswer: "k" }) as unknown as CanonicalQuestion;
const C12_BANK_STD = new Map([bankRow("S-1", S_CH), bankRow("S-2", S_CH), bankRow("S-3", S_CH)].map((q) => [String(q.id), q]));
const C12_BANK_CHEM = new Map([bankRow("C-1", C_CH), bankRow("C-2", C_CH)].map((q) => [String(q.id), q]));
const c12Std = rec("TS12S-FM-01", "fm-c12s-01--a", "full-mock", "maths", T0 + 5 * DAY, ["S-1", "S-2", "S-3"]);
const c12StdResp = resp([
  g(1, 0, 4, { marksLostByType: lost({ conceptual: 4 }) }),
  g(2, 3, 4, { marksLostByType: lost({ presentation: 1 }) }),
  g(3, 6, 6),
]);
const c12Chem = rec("TS12C-CT-01", "ct-c12c-01--a", "chapter-test", "chemistry", T0 + 6 * DAY, ["C-1", "C-2"]);
const c12ChemResp = resp([g(1, 1, 3, { marksLostByType: lost({ conceptual: 1, silly: 1 }) }), g(2, 0, 1, { objective: true, marksLostByType: lost({ untyped: 1 }) })]);

function c10Report(): NotebookReport {
  const rows = analyseHistory(c10Records, c10Payloads);
  const source: NotebookPdfSource = { classLevel: "10", productLabel: "Class 10", grades: notebookGradeIndex(c10Records, c10Payloads) };
  return buildNotebookReport({ rows, source, bank: C10_BANK, now: NOW });
}
function c12Report(product: "standard" | "chemistry"): NotebookReport {
  const r = product === "standard" ? c12Std : c12Chem;
  const records = [r];
  const payloads = [payload(r, product === "standard" ? c12StdResp : c12ChemResp)];
  const rows = analyseC12History(product, records, payloads, product === "standard" ? C12_BANK_STD : C12_BANK_CHEM);
  return buildNotebookReport({ rows, source: { classLevel: "12", productLabel: "Class 12", c12Product: product, grades: notebookGradeIndex(records, payloads) }, now: NOW });
}

/** Every number in the rendered PDF document's TEXT (its stylesheet aside). */
function renderedNumbers(report: NotebookReport): string[] {
  const { container } = render(<MistakeNotebookPrintDoc report={report} />);
  container.querySelectorAll("style").forEach((s) => s.remove());
  const out: string[] = [];
  const walk = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) out.push(...(n.nodeValue?.match(/\d+(?:\.\d+)?/g) ?? []));
  return out;
}
/** Every number the report model holds (in values and inside its strings). */
function modelNumbers(report: NotebookReport): Set<string> {
  return new Set(JSON.stringify(report).match(/\d+(?:\.\d+)?/g) ?? []);
}

beforeEach(() => vi.restoreAllMocks());

/* ── report model ─────────────────────────────────────────────────────────────────────── */

describe("MISTAKE-NOTEBOOK-PDF-1 report — Class 10 Maths + Science", () => {
  it("lists every attempted lost-marks question (never full marks, never not attempted), newest paper first", () => {
    const r = c10Report();
    expect(r.entries.map((e) => `${e.paperTitle} Q${e.qNumber}`)).toEqual(["FM-S-01 Q1", "FM-S-01 Q2", "FM-S-01 Q3", "CT-M-TRI-01 Q2", "CT-M-TRI-01 Q3"]);
    expect(r.notAttemptedQuestions).toBe(1);
    expect(r.entries.map((e) => e.subject)).toEqual(["Science", "Science", "Science", "Maths", "Maths"]);
  });

  it("MI groups follow §13: conceptual = knowledge gap; calculation + silly = careless; presentation = exam technique; untyped apart; left-blank parts never a mistake", () => {
    const r = c10Report();
    const by = Object.fromEntries(r.groups.map((x) => [x.key, x]));
    // knowledge: 1.5 (Maths Q3) + 2 (Sci Q2, count-only conceptual only) = 3.5
    expect(by.knowledge.marks).toBe(3.5);
    // careless: 1 silly (Maths Q2) + 1 calculation (Sci Q1) = 2
    expect(by.careless.marks).toBe(2);
    // technique: 0.5 presentation (Maths Q3)
    expect(by.technique.marks).toBe(0.5);
    // untyped: 1 (Sci Q1) + 2 (Sci Q3: count-only, two groups -> never split) = 3
    expect(by.untyped.marks).toBe(3);
    expect(r.leftBlankMarks).toBe(1);
    const sumGroups = r.groups.reduce((s, x) => s + x.marks, 0);
    expect(sumGroups + r.leftBlankMarks).toBe(r.totalLost);
    expect(r.groups.map((x) => x.label)).toEqual(["Knowledge gap", "Careless", "Exam technique", "Reason not recorded"]);
  });

  it("a count-only grade naming two groups keeps its types but splits no marks", () => {
    const e = c10Report().entries.find((x) => x.paperTitle === "FM-S-01" && x.qNumber === 3)!;
    expect(e.types.map((t) => [t.label, t.marks])).toEqual([["Concept gap", null], ["Calculation slip", null]]);
    expect(e.byGroup).toEqual({ knowledge: 0, careless: 0, technique: 0, untyped: 2 });
    expect(e.model?.from).toBe("graded");
  });

  it("model answer: the grade's step-marked solution, else the bank row's own steps; papers carry their graded marks and dates", () => {
    const r = c10Report();
    const tri = r.entries.find((x) => x.paperTitle === "CT-M-TRI-01" && x.qNumber === 2)!;
    expect(tri.question).toBe("Triangle question two");
    expect(tri.model).toEqual({ from: "bank", finalAnswer: "AB/DE", steps: [{ text: "Use similarity", marks: null }, { text: "Write the ratio", marks: null }] });
    expect(r.papers.map((p) => [p.title, p.kind, p.awarded, p.total, p.mistakes, p.date])).toEqual([
      ["FM-S-01", "Full Mock", 3, 10, 3, "4 Dec 2026"],
      ["CT-M-TRI-01", "Chapter Test", 2, 10, 2, "1 Dec 2026"],
    ]);
    expect([r.dateFrom, r.dateTo, r.madeOn]).toEqual(["1 Dec 2026", "4 Dec 2026", "20 Dec 2026"]);
  });

  it("no number in the PDF that is not in the notebook data", () => {
    const r = c10Report();
    const allowed = modelNumbers(r);
    for (const n of renderedNumbers(r)) expect(allowed, `PDF number ${n}`).toContain(n);
  });
});

describe("MISTAKE-NOTEBOOK-PDF-1 report — Class 12 Maths and Chemistry", () => {
  it("Class 12 Maths (Standard 041): the row's own model answer and the knowledge-gap weakest-chapter rule", () => {
    const r = c12Report("standard");
    expect(r.entries.map((e) => [e.qNumber, e.lost])).toEqual([[1, 4], [2, 1]]);
    expect(r.entries[0].question).toBe("Question S-1");
    expect(r.entries[0].model).toEqual({ from: "bank", finalAnswer: "k", steps: [{ text: "Set up", marks: null }, { text: "Solve", marks: null }] });
    expect(r.groups.find((x) => x.key === "knowledge")!.marks).toBe(4);
    expect(r.groups.find((x) => x.key === "technique")!.marks).toBe(1);
    expect(r.papers[0].kind).toBe("Full-Length Paper");
    expect(r.weakest).toHaveLength(1);
    expect(r.weakest[0].line).toContain("4 marks lost to knowledge gaps");
    for (const n of renderedNumbers(r)) expect(modelNumbers(r)).toContain(n);
  });

  it("Class 12 Chemistry (043): careless and untyped stay apart; never a weak chapter from careless marks", () => {
    const r = c12Report("chemistry");
    const by = Object.fromEntries(r.groups.map((x) => [x.key, x.marks]));
    expect(by).toEqual({ knowledge: 1, careless: 1, technique: 0, untyped: 1 });
    expect(r.entries.every((e) => e.subject === "Chemistry")).toBe(true);
    expect(r.papers[0].kind).toBe("Chapter Test");
    for (const n of renderedNumbers(r)) expect(modelNumbers(r)).toContain(n);
  });

  it("file name per class and product", () => {
    expect(notebookPdfFilename("12", NOW, "chemistry")).toBe("lazytopper-mistake-notebook-class-12-chemistry-2026-12-20.pdf");
    expect(notebookPdfFilename("10", NOW)).toBe("lazytopper-mistake-notebook-class-10-2026-12-20.pdf");
  });
});

describe("MISTAKE-NOTEBOOK-PDF-1 report — empty and long notebooks", () => {
  it("empty: papers sat are listed, an honest empty state, no invented insight", () => {
    const r0 = rec("CT-1", "ws-full", "chapter-test", "maths", T0, TRI.slice(0, 2), "triangles");
    const pl = [payload(r0, resp([g(1, 1, 1), g(2, 3, 3)]))];
    const r = buildNotebookReport({ rows: analyseHistory([r0], pl), source: { classLevel: "10", productLabel: "Class 10", grades: notebookGradeIndex([r0], pl) }, now: NOW });
    expect(r.entries).toEqual([]);
    expect(r.groups.every((x) => x.marks === 0 && x.questions === 0)).toBe(true);
    expect(r.weakest).toEqual([]);
    render(<MistakeNotebookPrintDoc report={r} />);
    expect(screen.getByTestId("nb-pdf-empty").textContent).toMatch(/No lost-marks questions/);
    expect(screen.queryAllByTestId("nb-pdf-entry")).toHaveLength(0);
    const none = buildNotebookReport({ rows: [], source: { classLevel: "10", productLabel: "Class 10", grades: new Map() }, now: NOW });
    expect([none.papers, none.dateFrom, none.totalLost]).toEqual([[], null, 0]);
  });

  it("many entries: every one rendered, sums still exact", () => {
    const ids = idsOf("trigonometry", 60);
    const records: SessionRecord[] = [];
    const payloads: SessionPerQuestionPayload[] = [];
    for (let p = 0; p < 6; p++) {
      const r = rec(`CT-T-${p}`, `ws-t-${p}`, "chapter-test", "maths", T0 + p * DAY, ids.slice(p * 10, p * 10 + 10), "trigonometry");
      records.push(r);
      payloads.push(payload(r, resp(Array.from({ length: 10 }, (_, i) => g(i + 1, 0.5, 2, { marksLostByType: lost({ [(["conceptual", "calculation", "silly", "presentation"] as const)[i % 4]]: 1.5 }) })))));
    }
    const r = buildNotebookReport({ rows: analyseHistory(records, payloads), source: { classLevel: "10", productLabel: "Class 10", grades: notebookGradeIndex(records, payloads) }, now: NOW });
    expect(r.entries).toHaveLength(60);
    expect(r.totalLost).toBe(90);
    expect(r.groups.map((x) => x.marks)).toEqual([27, 45, 18, 0]);
    render(<MistakeNotebookPrintDoc report={r} />);
    expect(screen.getAllByTestId("nb-pdf-entry")).toHaveLength(60);
  });

  it("entryLoss with no stored grade: the whole loss is 'reason not recorded'", () => {
    const row = analyseHistory([c10Maths], [payload(c10Maths, c10MathsResp)])[1];
    expect(entryLoss(row, null).byGroup).toEqual({ knowledge: 0, careless: 0, technique: 0, untyped: 1 });
  });
});

/* ── surfaces, lazy loading, download ─────────────────────────────────────────────────── */

const SRC = (p: string) => readFileSync(resolve(__dirname, p), "utf8");

describe("MISTAKE-NOTEBOOK-PDF-1 — the button on every notebook surface", () => {
  it("the notebook shows the download button when it has graded rows (and a pdf source)", () => {
    const rows = analyseHistory(c10Records, c10Payloads);
    render(
      <MemoryRouter>
        <MistakeNotebook rows={rows} returnTo="/test-series" pdf={{ classLevel: "10", productLabel: "Class 10", grades: new Map() }} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: NOTEBOOK_PDF_LABEL })).toBeTruthy();
  });

  it("every surface that renders the notebook hands it a pdf source", () => {
    for (const f of ["./MistakeNotebookSection.tsx", "./TestAnalysisPanel.tsx", "./C12TestAnalysisPanel.tsx", "./C12MistakeNotebookSection.tsx"]) {
      const src = SRC(f);
      const uses = src.match(/<MistakeNotebook\b[\s\S]*?\/>/g) ?? [];
      expect(uses.length, f).toBeGreaterThan(0);
      for (const u of uses) expect(u, f).toMatch(/\bpdf=\{/);
    }
    expect(SRC("../../classes/class12/Class12TestSeries.tsx")).toMatch(/lazy\(\(\) => import\("..\/..\/components\/testAnalysis\/C12MistakeNotebookSection"\)\)/);
  });

  it("the PDF code loads on the tap only: the button imports it dynamically, never statically", () => {
    const btn = SRC("./NotebookPdfButton.tsx");
    expect(btn).toMatch(/await import\("\.\/mistakeNotebookPdf"\)/);
    expect(btn).not.toMatch(/^import .*mistakeNotebookPdf|^import .*worksheetPdfExport|^import .*mistakeNotebookReport|^import .*MistakeNotebookPrintDoc/m);
    for (const f of ["./MistakeNotebook.tsx", "./notebookPdfSource.ts", "../../services/downloadFile.ts"]) {
      expect(SRC(f), f).not.toMatch(/^import [^;]*(worksheetPdfExport|mistakeNotebookPdf|mistakeNotebookReport|MistakeNotebookPrintDoc|jspdf|html2canvas)/m);
    }
  });
});

describe("MISTAKE-NOTEBOOK-PDF-1 — download delivery", () => {
  it("iOS and in-app WebViews get a tap-to-download link; desktop / Android Chrome download at once", () => {
    expect(needsTapToDownload("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1")).toBe(true);
    expect(needsTapToDownload("Mozilla/5.0 (Linux; Android 14; wv) Instagram 300")).toBe(true);
    expect(needsTapToDownload("Mozilla/5.0 (Linux; Android 14; SM-A146B; wv) AppleWebKit Chrome/120 Mobile")).toBe(true);
    expect(needsTapToDownload("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe(true);
    expect(needsTapToDownload("Mozilla/5.0 (Linux; Android 14; SM-A146B) AppleWebKit Chrome/120 Mobile Safari/537.36")).toBe(false);
    expect(needsTapToDownload("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120")).toBe(false);
  });

  it("deliverPdfBlob clicks an <a download> on desktop and returns a link to tap on iOS", () => {
    const create = vi.fn(() => "blob:x");
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const blob = new Blob(["%PDF"], { type: "application/pdf" });
    expect(deliverPdfBlob(blob, "a.pdf", { userAgent: "Windows Chrome", maxTouchPoints: 0 })).toEqual({ status: "saved", url: "blob:x", filename: "a.pdf" });
    expect(click).toHaveBeenCalledTimes(1);
    expect(deliverPdfBlob(blob, "a.pdf", { userAgent: "iPhone", maxTouchPoints: 5 })).toEqual({ status: "tap", url: "blob:x", filename: "a.pdf" });
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("the button shows progress and the ready link (iOS) from the real exporter call", async () => {
    vi.doMock("./mistakeNotebookPdf", () => ({
      exportMistakeNotebookPdf: async (a: { onProgress: (d: number, t: number) => void; deliver: (b: Blob, f: string) => void }) => {
        a.onProgress(0, 3);
        a.deliver(new Blob(["%PDF"]), "n.pdf");
        return "n.pdf";
      },
    }));
    Object.assign(URL, { createObjectURL: vi.fn(() => "blob:y"), revokeObjectURL: vi.fn() });
    const ua = vi.spyOn(navigator, "userAgent", "get").mockReturnValue("iPhone Safari");
    const rows = analyseHistory(c10Records, c10Payloads);
    render(
      <MemoryRouter>
        <MistakeNotebook rows={rows} returnTo="/" pdf={{ classLevel: "10", productLabel: "Class 10", grades: new Map() }} />
      </MemoryRouter>,
    );
    screen.getByRole("button", { name: NOTEBOOK_PDF_LABEL }).click();
    await waitFor(() => expect(screen.getByTestId("nb-pdf-ready").getAttribute("href")).toBe("blob:y"));
    expect(screen.getByTestId("nb-pdf-ready").textContent).toBe("Your PDF is ready — Download");
    ua.mockRestore();
    vi.doUnmock("./mistakeNotebookPdf");
  });
});

describe("MISTAKE-NOTEBOOK-PDF-1 — review fixes", () => {
  it("two sittings of one paper with NO graded time never collide: each row reads its own record's grade", () => {
    const a = rec("CT-A", "ws-same", "chapter-test", "maths", 0, TRI.slice(0, 1), "triangles");
    const b = rec("CT-B", "ws-same", "chapter-test", "maths", 0, TRI.slice(0, 1), "triangles");
    const pl = [
      payload(a, resp([g(1, 0, 2, { marksLostByType: lost({ conceptual: 2 }) })])),
      payload(b, resp([g(1, 1, 2, { marksLostByType: lost({ silly: 1 }) })])),
    ];
    const rows = analyseHistory([a, b], pl);
    const grades = notebookGradeIndex([a, b], pl);
    expect(new Set(rows.map(notebookRowKey)).size).toBe(2);
    const r = buildNotebookReport({ rows, source: { classLevel: "10", productLabel: "Class 10", grades }, now: NOW });
    expect(Object.fromEntries(r.groups.map((x) => [x.key, x.marks]))).toEqual({ knowledge: 2, careless: 1, technique: 0, untyped: 0 });
    expect(r.papers).toHaveLength(2);
  });

  it("object URLs: re-tap and unmount release the previous one; 'Download again' rebuilds a fresh one", async () => {
    let n = 0;
    const create = vi.fn(() => `blob:u${++n}`);
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const ua = vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Windows Chrome");
    vi.doMock("./mistakeNotebookPdf", () => ({
      exportMistakeNotebookPdf: async (a: { deliver: (b: Blob, f: string) => void }) => {
        a.deliver(new Blob(["%PDF"]), "n.pdf");
        return "n.pdf";
      },
    }));
    const rows = analyseHistory(c10Records, c10Payloads);
    const view = render(
      <MemoryRouter>
        <MistakeNotebook rows={rows} returnTo="/" pdf={{ classLevel: "10", productLabel: "Class 10", grades: new Map() }} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: NOTEBOOK_PDF_LABEL }));
    await screen.findByTestId("nb-pdf-again");
    expect(create).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId("nb-pdf-again"));
    expect(screen.getByTestId("nb-pdf-again").textContent).toBe(NOTEBOOK_PDF_AGAIN);
    expect(create).toHaveBeenCalledTimes(2);
    expect(revoke).toHaveBeenCalledWith("blob:u1");
    fireEvent.click(screen.getByRole("button", { name: NOTEBOOK_PDF_LABEL }));
    expect(revoke).toHaveBeenCalledWith("blob:u2");
    await waitFor(() => expect(create).toHaveBeenCalledTimes(3));
    view.unmount();
    expect(revoke).toHaveBeenCalledWith("blob:u3");
    ua.mockRestore();
    vi.doUnmock("./mistakeNotebookPdf");
  });
});
