// src/services/storedPaperGradedSheet.ts
//
// TUTOR-RETURN-SHEET-1 — the "Download graded answer sheet" on a RESTORED Chapter Test / Full Mock
// scorecard (the card the tutor's back arrow reopens from `?review=<record id>`).
//
// The page re-mounts on that trip, so the live paper + grade state is gone. The sheet is rebuilt
// from what is durable: the stored grade payload (`response`) and the record's own `questionIds`
// (paper order), mapped through the served bank exactly as the Quick Practice reopen does. It is
// printed by the SAME shared `exportGradedWorksheetPdf` / `WorksheetGradedPrintDoc` as the live
// download, with the SAME `coachingLine`.
//
// ★ DISPLAY / EXPORT ONLY. Nothing here grades, scores, types a mistake or writes anything: every
//   number is the stored response, a snapshot, never a re-grade.
// ★ HONEST-OR-ABSENT. A question the bank no longer serves prints its stored result WITHOUT text
//   (never an invented one); a response with nothing graded has no sheet (`hasStoredPaperSheet`).
// ★ BANK-LEAN-1: the bank lookups load on click (dynamic), never with the page chunk.

import { paperNameWithoutCode } from "../lib/paperName";
import { repairRecordSubject } from "../lib/paperSubject";
import type { WorksheetGradeResponse } from "../ai/aiClient";
import type { SessionRecord } from "./sessionRecords";
import type { CanonicalQuestion } from "../data/predictionTypes";
import { getWorksheetSession, type PersistedWorksheet, type PersistedWorksheetQuestion } from "./worksheetSessionStore";
import { buildQuickPracticeGradedSheet, quickPracticeHasGradedSheet } from "./quickPracticeGradedSheet";
import {
  effectivePaperCounts,
  gradeStateOf,
  isQuestionNotAttempted,
  paperMarksLost,
  pendingBreakdown,
} from "../lib/mistakeDisplay";
import { coachingLineWithIncomplete } from "../lib/notAttemptedSplit";

/** The live Chapter Test / Full Mock coaching footer, input for input (each page's own `coachingLine`). */
function storedCoaching(record: SessionRecord, resp: WorksheetGradeResponse): string {
  return coachingLineWithIncomplete({
    marksAwarded: resp.gradedMarksAwarded,
    marksTotal: resp.gradedMarksTotal,
    counts: effectivePaperCounts(resp.results),
    marks: paperMarksLost(resp.results)?.byType ?? null,
    mismatchCount: resp.results.filter((r) => gradeStateOf(r) === "answer-mismatch").length,
    notGradedCount: pendingBreakdown(resp.results, resp.pendingCount).notGraded,
    pendingCount: resp.pendingCount,
    notAttemptedCount: resp.results.filter((r) => isQuestionNotAttempted(r)).length,
    practiseWhat: record.surface === "full-mock" ? "the chapters that cost you marks" : "this chapter",
  }, paperMarksLost(resp.results));
}

/** Whether a stored response has a graded sheet at all (the live pages' own `gradedCount > 0` gate). */
export function hasStoredPaperSheet(response: WorksheetGradeResponse | null | undefined): boolean {
  return quickPracticeHasGradedSheet(response);
}

/** The served bank rows of a record's questions, by id. A row that is no longer served is simply absent. */
async function servedRowsFor(record: SessionRecord): Promise<Map<string, CanonicalQuestion>> {
  const byId = new Map<string, CanonicalQuestion>();
  const ids = Array.isArray(record.questionIds) ? record.questionIds.map(String) : [];
  if (ids.length === 0) return byId;
  try {
    const [{ bankRowMeta }, loader] = await Promise.all([
      import("../data/bankChapters/bankIdIndex"),
      import("../data/bankChapters/loader"),
    ]);
    const topicKeys = [...new Set(ids.map((id) => bankRowMeta(id)?.topicKey).filter((k): k is string => !!k))];
    if (topicKeys.length === 0) return byId;
    await loader.ensureBankChapters(topicKeys);
    for (const q of loader.getBankRows(loader.bankChaptersFor(topicKeys))) byId.set(String(q.id), q);
  } catch {
    /* the bank could not load (offline, not cached): the sheet prints the stored results without text */
  }
  return byId;
}

/**
 * C12-STORED-SHEET-1 - which Class 12 Test Series paper a record is a sitting of, or null for every Class 10 record. Read from the
 * paper's worksheetId (`fm-c12s-02--...`), else the sitting code (`FM-C12S-02-S1`). Pure; no Class 12 module is loaded here.
 */
// PHYS-PRODUCT-1: + Physics (042), tag p / P. BIO-PRODUCT-1: + Biology (044), tag b / B.
export type C12StoredPaperRef = { product: "standard" | "applied" | "chemistry" | "physics" | "biology"; kind: "chapter" | "mock"; n: number };
const C12_WS = /^(ct|fm)-c12([sacpb])-(\d+)--/;
const C12_CODE = /^(?:(?:fm|ct):)?(CT|FM)-C12([SACPB])-(\d+)(?:-|$)/;
const C12_PRODUCT: Readonly<Record<string, C12StoredPaperRef["product"]>> = { s: "standard", a: "applied", c: "chemistry", p: "physics", b: "biology" };
export function c12StoredPaperRefOf(record: Pick<SessionRecord, "id" | "worksheetId">): C12StoredPaperRef | null {
  const m = C12_WS.exec(String(record.worksheetId ?? "")) ?? C12_CODE.exec(String(record.id ?? ""));
  if (!m) return null;
  const product = C12_PRODUCT[m[2].toLowerCase()];
  const n = Number(m[3]);
  if (!product || !Number.isInteger(n) || n < 1) return null;
  return { product, kind: m[1].toLowerCase() === "fm" ? "mock" : "chapter", n };
}

/**
 * C12-STORED-SHEET-1 - a restored Class 12 sitting's paper, rebuilt EXACTLY as the live runner builds it (c12Paper.resolveC12Paper
 * over the product's own Class 12 bank - never the Class 10 loaders), in the record's own question order. So the sheet carries the
 * live sheet's question text, options, solutions, model answers, printed sections and grade "12". An id a re-pin swapped out of
 * the paper is read from the product's own bank (C12-PAPER-VERSION-1); an id the bank no longer serves at all keeps its stored
 * result with no text (honest-or-absent, as Class 10). Lazy: the Class 12 bank loads on click, in its own chunk.
 */
async function c12StoredPaper(record: SessionRecord, ref: C12StoredPaperRef, response: WorksheetGradeResponse): Promise<PersistedWorksheet | null> {
  try {
    const c12 = await import("../lib/testSeriesC12/c12Paper");
    const def = c12.c12PaperDef(ref.product, ref.kind, ref.n);
    if (!def) return null;
    const bank = await c12.loadC12Bank(ref.product);
    const wsId = String(record.worksheetId ?? "");
    const tail = wsId.startsWith(def.worksheetIdPrefix) ? wsId.slice(def.worksheetIdPrefix.length) : record.id;
    const resolved = c12.resolveC12Paper(def, bank, tail, new Date(record.gradedAt).toISOString());
    if (!resolved) return null;
    const paper = resolved.paper;
    const byId = new Map(paper.questions.map((q) => [q.id, q]));
    const totalByQ = new Map(response.results.map((r) => [r.qNumber, Number(r.totalMarks) || 0]));
    const ids = Array.isArray(record.questionIds) && record.questionIds.length > 0 ? record.questionIds.map(String) : paper.questions.map((q) => q.id);
    // C12-PAPER-VERSION-1: an id a later re-pin swapped out of this paper is read from the SAME product's full Class 12 bank (never
    // another product, never Class 10) and filed in its own printed section, exactly as the live runner built it on the old pins.
    const swapped = ids.filter((id) => !byId.has(id));
    if (swapped.length > 0) {
      const rows = new Map(bank.map((q) => [String(q.id), q]));
      const { c12RowSection } = await import("../lib/testSeriesC12/c12Eligibility");
      for (const id of swapped) {
        const row = rows.get(id);
        // A Chapter Test has no E slot: its "D" slot holds the D and E rows (c12Assemble C12_CT_BLUEPRINT; c12Papers.guard).
        if (!row) continue;
        const sec = c12RowSection(row, ref.product);
        byId.set(id, c12.c12PaperQuestion(ref.product, row, ref.kind === "chapter" && sec === "E" ? "D" : sec, 0));
      }
    }
    const questions: PersistedWorksheetQuestion[] = ids.map((id, i) => {
      const q = byId.get(id);
      if (q) return { ...q, qNumber: i + 1 };
      return { qNumber: i + 1, id, subject: paper.subject, topicKey: "", topicLabel: "", section: "", marks: totalByQ.get(i + 1) ?? 0, questionText: "" };
    });
    return {
      ...paper,
      // The live runner's own fields (c12Runner.resolved / buildC12FullMockFrom): the sitting's code, its name, A-E on a full paper.
      worksheetId: wsId || paper.worksheetId,
      code: record.id,
      name: record.title,
      title: record.title,
      sectionFilter: ref.kind === "mock" ? "A-E" : paper.sectionFilter,
      questions,
      totalMarks: questions.reduce((s, q) => s + (Number(q.marks) || 0), 0),
    };
  } catch {
    return null; /* the Class 12 bank could not load: the Class 10-shaped fallback below prints the stored results without text */
  }
}

/** Download the restored Chapter Test / Full Mock's graded sheet. Resolves quietly when there is no sheet. */
export async function downloadStoredPaperGradedSheet(
  record: SessionRecord,
  response: WorksheetGradeResponse | null | undefined,
  /** PDF-FEEDBACK-1: the download button's "page X of N". */
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  if (!response || !hasStoredPaperSheet(response)) return;
  const c12Ref = c12StoredPaperRefOf(record);
  const c12Paper = c12Ref ? await c12StoredPaper(record, c12Ref, response) : null;
  if (c12Paper) return exportStoredSheet(record, response, c12Paper, response, c12Paper.title, onProgress);
  // A Class 12 record never reads the Class 10 bank (its ids are not there): its rows print the stored results without text.
  const rows = c12Ref ? new Map<string, CanonicalQuestion>() : await servedRowsFor(record);
  const ids = Array.isArray(record.questionIds) ? record.questionIds.map(String) : [];
  const sheet = buildQuickPracticeGradedSheet({
    questions: ids.map((id) => rows.get(id) ?? { id }),
    response,
    name: record.title,
    code: record.id,
    // REVEAL-SUBJECT-1: the subject the paper's own code encodes wins over a stored one saved from the wrong page ("Science ·
    // Maths · Mock #2" on the running header).
    subject: c12Ref ? (c12Ref.product === "chemistry" ? "Chemistry" : c12Ref.product === "physics" ? "Physics" : c12Ref.product === "biology" ? "Biology" : "Maths") : repairRecordSubject(record).subject === "science" ? "Science" : "Maths",
    grade: c12Ref ? "12" : "10",
    createdAt: new Date(record.gradedAt).toISOString(),
  });
  if (!sheet) return;
  await exportStoredSheet(record, response, sheet.ws, sheet.response, sheet.name, onProgress);
}

/** Print a restored sheet through the SHARED live export (one path for Class 10 and Class 12). */
async function exportStoredSheet(
  record: SessionRecord,
  response: WorksheetGradeResponse,
  sheetWs: PersistedWorksheet,
  sheetResponse: WorksheetGradeResponse,
  sheetName: string,
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  // The scorecard's own paper total (stored with the grade, else on the record): the header and the
  // pending line must agree with it even when rows are unattempted or ungraded.
  const storedTotal = Number(response.worksheetTotalMarks) || Number(record.marksTotal) || 0;
  const ws = storedTotal > 0 ? { ...sheetWs, totalMarks: storedTotal } : sheetWs;
  const printedResponse = storedTotal > 0 ? { ...sheetResponse, worksheetTotalMarks: storedTotal } : sheetResponse;
  const { exportGradedWorksheetPdf } = await import("../components/worksheet/worksheetPdfExport");
  await exportGradedWorksheetPdf({
    ws,
    response: printedResponse,
    // Owner ruling (9 Dec 2026): the paper code is the sheet's Ref line only, never in its title or running header.
    name: paperNameWithoutCode(sheetName, record.id),
    code: record.id,
    // The live Chapter Test / Full Mock download prints the shared coaching line of the response.
    coaching: storedCoaching(record, response),
    // SHEET-HEADER-1 — the record's own kind (Chapter Test / Full Mock, never the doc default) and marking time.
    kindLabel: record.surface === "full-mock" ? "Full Mock" : record.surface === "quick-practice" ? "Quick Practice" : record.surface === "worksheet" ? "Worksheet" : "Chapter Test",
    gradedAt: record.gradedAt,
    ...(onProgress ? { onProgress } : {}),
  });
}

/**
 * C12-STORED-SHEET-1 (scope addition, owner 19 Dec 2026) - the ANSWER KEY of a reopened Chapter Test / Full Mock: the paper the
 * student sat, rebuilt from its record so the reopened card's "Download worked solutions (PDF)" prints what the live "Solution key"
 * printed. Order of preference:
 *   1. this device still holds the paper (the live one, byte for byte);
 *   2. a Class 12 sitting -> the live runner's own build over its Class 12 bank (lazy), in the record's order;
 *   3. a Class 10 sitting -> its served bank rows in the record's order, each filed in the paper's mark slot (Full Mock 1/2/3/5/4 ->
 *      A/B/C/D/E; Chapter Test 1/2/3 -> A/B/C, 4-5 -> D), exactly as the blueprints slot them.
 * HONEST-OR-ABSENT: a key is never printed with a question missing - one id the bank no longer serves -> null (the host shows its
 * honest "could not make the PDF" line). Display only: nothing graded, scored or written.
 */
export async function storedPaperForSolutionKey(
  record: SessionRecord,
  savedPaper: PersistedWorksheet | null = record.worksheetId ? getWorksheetSession(record.worksheetId) : null,
): Promise<PersistedWorksheet | null> {
  if (record.surface !== "full-mock" && record.surface !== "chapter-test") return null;
  const ids = Array.isArray(record.questionIds) ? record.questionIds.map(String) : [];
  if (savedPaper && ids.length > 0 && savedPaper.questions.length === ids.length && savedPaper.questions.every((q, i) => String(q.id) === ids[i])) {
    return { ...savedPaper, code: savedPaper.code ?? record.id };
  }
  const c12Ref = c12StoredPaperRefOf(record);
  if (c12Ref) {
    const paper = await c12StoredPaper(record, c12Ref, { ok: true, results: [] } as unknown as WorksheetGradeResponse);
    return paper && paper.questions.every((q) => q.questionText.trim()) ? paper : null;
  }
  if (ids.length === 0) return null;
  const rows = await servedRowsFor(record);
  if (!ids.every((id) => rows.has(id))) return null;
  const subject = repairRecordSubject(record).subject === "science" ? "Science" : "Maths";
  let labelOf = (k: string) => k;
  try {
    const { resolveTopicDisplayName } = await import("../utils/topicResolver");
    labelOf = (k: string) => resolveTopicDisplayName(subject, k);
  } catch {
    /* the label is display only: the topic key stands in */
  }
  const fm = record.surface === "full-mock";
  const slotOf = (marks: number): string =>
    marks <= 1 ? "A" : marks === 2 ? "B" : marks === 3 ? "C" : fm ? (marks === 4 ? "E" : "D") : "D";
  const questions: PersistedWorksheetQuestion[] = ids.map((id, i) => {
    const q = rows.get(id)!;
    const marks = Number(q.marks) || 0;
    return {
      qNumber: i + 1,
      id,
      subject,
      topicKey: q.topicKey,
      topicLabel: labelOf(q.topicKey),
      section: slotOf(marks),
      marks,
      questionText: q.questionText,
      ...(Array.isArray(q.options) && q.options.length > 0 ? { options: [...q.options] } : {}),
      ...(Array.isArray(q.solutionSteps) ? { solutionSteps: [...q.solutionSteps] } : {}),
      ...(q.finalAnswer !== undefined ? { finalAnswer: q.finalAnswer } : {}),
      ...(q.answer !== undefined ? { answer: q.answer } : {}),
      ...(typeof q.section === "string" && q.section ? { bankSection: String(q.section).toUpperCase() } : {}),
      ...(q.format ? { format: String(q.format) } : {}),
    };
  });
  return {
    worksheetId: record.worksheetId,
    createdAt: new Date(record.gradedAt).toISOString(),
    title: record.title,
    subject,
    grade: "10",
    sectionFilter: fm ? "A-E" : "All",
    totalMarks: questions.reduce((s, q) => s + q.marks, 0),
    questions,
    code: record.id,
    name: record.title,
  };
}
