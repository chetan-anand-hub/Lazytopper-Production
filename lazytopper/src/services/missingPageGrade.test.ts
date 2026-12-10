// MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — "Upload the missing / clearer page" on the bank surfaces (Chapter Test, Full Mock,
// Worksheet): ONLY the listed questions are sent (with the ONE page, document transport), under the paper's OWN id and pass (no mark
// header — an ordinary check of the same paper, so it rides the paper's slot / Test Series check and is charged only for what comes
// back graded); the reply MERGES (marks given stay); only the newly graded questions reach MI, once; the record is re-saved MERGED.
import { describe, it, expect, vi, beforeEach } from "vitest";

const gradeWorksheetMock = vi.fn();
const recordMistakeMock = vi.fn();
const recordAttemptMock = vi.fn();
const writtenRecords: Array<Record<string, unknown>> = [];
const writtenPayloads: Array<Record<string, unknown>> = [];

vi.mock("../ai/aiClient", () => ({ gradeWorksheet: (...a: unknown[]) => gradeWorksheetMock(...a) }));
vi.mock("./mistakeIntelligence", () => ({ recordMistake: (...a: unknown[]) => recordMistakeMock(...a) }));
vi.mock("./practiceInsights", () => ({ recordAttempt: (...a: unknown[]) => recordAttemptMock(...a) }));
vi.mock("./worksheetSessionStore", () => ({ saveWorksheetGrade: () => undefined, getWorksheetGrade: () => null, listStoredWorksheetsLite: () => [] }));
vi.mock("../analytics/firstGraded", () => ({ noteFirstGraded: () => undefined }));
vi.mock("./sessionRecords", async (orig) => {
  const real = await orig<typeof import("./sessionRecords")>();
  return {
    ...real,
    ensureWorksheetSessionCode: async () => ({ code: "WS-M-RN-03", name: "Real Numbers · Worksheet #3", kind: "topic", sequence: 3 }),
    currentCodeForPaper: (_u: unknown, _w: unknown, _s: unknown, code: string) => code,
    writeSessionRecord: (_u: unknown, r: Record<string, unknown>) => { writtenRecords.push(r); return "recorded"; },
    writeSessionRecordResolved: async (_u: unknown, r: Record<string, unknown>) => { writtenRecords.push(r); return { outcome: "recorded", code: r.id, record: r, resolved: true }; },
    writeSessionPerQuestion: (_u: unknown, p: Record<string, unknown>) => { writtenPayloads.push(p); return "recorded"; },
  };
});

import { gradeChapterTestMissingPage, buildChapterTestResponse } from "./chapterTestGradeService";
import { gradeFullMockMissingPage } from "./fullMockGradeService";
import { gradeWorksheetMissingPage } from "./worksheetGradeService";
import { missingPageSummary } from "../lib/missingPage";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "./worksheetSessionStore";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";

const USER = { uid: "u1", isLocalSession: false } as never;
const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const q = (qNumber: number, section: string, marks: number): PersistedWorksheetQuestion => ({
  qNumber, id: `bank-${qNumber}`, subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section, marks,
  questionText: `Question ${qNumber}`, solutionSteps: [`[${marks} mark] step`],
} as PersistedWorksheetQuestion);
const PAPER: PersistedWorksheet = {
  worksheetId: "ws-paper-1", createdAt: "2026-12-10T00:00:00.000Z", title: "Real Numbers · Test #2", name: "Real Numbers · Test #2",
  subject: "Maths", grade: "10", sectionFilter: "All", totalMarks: 11, questions: [q(1, "A", 1), q(2, "C", 3), q(3, "C", 3), q(4, "C", 3)],
};
const OBJECTIVE = { results: [{ qNumber: 1, id: "bank-1", selected: "4", correct: true, awarded: 1, total: 1 }], awarded: 1, total: 1, answeredCount: 1, totalQuestions: 1 };
const g = (qNumber: number, m: number): WorksheetQuestionGrade =>
  ({ qNumber, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: m, percentage: 0, annotatedSteps: [{ stepNumber: 1, description: "d", status: "incorrect", marksAwarded: 0, marksDeducted: 1, mistakeType: "conceptual" }], mistakeSummary: { ...zero, conceptual: m < 3 ? 1 : 0 }, teacherNote: "" }) as unknown as WorksheetQuestionGrade;
const nf = (qNumber: number) => ({ qNumber, couldNotRead: true, totalMarks: 3, note: "We couldn't find your answer to this question on the uploaded pages, so it has not been marked." }) as WorksheetQuestionGrade;
const blurry = (qNumber: number) => ({ qNumber, couldNotRead: true, totalMarks: 3, note: "The photo is too blurry to read" }) as WorksheetQuestionGrade;
const body = (results: WorksheetQuestionGrade[]) => ({ ok: true, worksheetId: PAPER.worksheetId, results, totalQuestions: results.length, gradedCount: 0, pendingCount: 0, gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 9, summary: "" }) as WorksheetGradeResponse;

// the paper on screen: Q2 graded 3/3 (stays), Q3 NOT FOUND ("Not attempted · 0"), Q4 too blurry (not graded)
const onScreen = () => buildChapterTestResponse({ paper: PAPER, objective: OBJECTIVE, subjectiveQuestions: PAPER.questions.slice(1), subjectiveResponse: body([g(2, 3), nf(3), blurry(4)]) });
const IMAGE = { imageBase64: "PAGE", imageMimeType: "image/jpeg" };

beforeEach(() => {
  vi.clearAllMocks();
  writtenRecords.length = 0;
  writtenPayloads.length = 0;
  recordMistakeMock.mockResolvedValue({ outcome: "logged", bridged: false });
});

describe("Chapter Test / Full Mock — only the listed questions, merged, MI once", () => {
  it("sends ONLY Q3 + Q4 with the one page under the paper's own id and pass (no mark header); merges; record graded", async () => {
    const response = onScreen();
    const sum = missingPageSummary(response)!;
    expect(sum).toMatchObject({ notFound: [3], unreadable: [4] });
    gradeWorksheetMock.mockResolvedValue(body([g(3, 2), g(4, 3)]));
    const out = await gradeChapterTestMissingPage({ user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers", response, indexes: sum.indexes, image: IMAGE });
    const [req, opts] = gradeWorksheetMock.mock.calls[0] as [Record<string, unknown>, Record<string, unknown>];
    expect((req.questions as Array<{ qNumber: number }>).map((x) => x.qNumber)).toEqual([3, 4]);
    expect(req.imageBase64).toBe("PAGE");
    expect(req.uploads).toBeUndefined();
    expect(req.worksheetId).toBe(PAPER.worksheetId);
    expect(opts).toMatchObject({ surface: "chapter-test", paperKey: PAPER.worksheetId }); // the paper's own pass; never a markQ
    expect(opts.markQ).toBeUndefined();
    expect((opts.job as { paperKey: string }).paperKey).toBe(`missing-page:${PAPER.worksheetId}`); // review S4: the job path
    expect(req.recordPlan).toBeUndefined(); // no frozen Section A score given -> no plan (still a job)
    expect(out.kind).toBe("merged");
    if (out.kind !== "merged") return;
    expect(out.response.results.find((r) => r.qNumber === 2)?.marksAwarded).toBe(3); // already marked: stays
    expect(out.response.results.find((r) => r.qNumber === 3)?.marksAwarded).toBe(2);
    expect(out.response.results.find((r) => r.qNumber === 4)?.marksAwarded).toBe(3);
    expect(out.response.gradedMarksAwarded).toBe(1 + 3 + 2 + 3);
    expect(out.response.pendingCount).toBe(0);
    // MI: ONLY the two newly graded questions, each once, on the stable ids
    expect(recordAttemptMock.mock.calls.map((c) => (c[1] as { questionId: string }).questionId).sort()).toEqual(["ct:ws-paper-1:q3", "ct:ws-paper-1:q4"].sort());
    expect(writtenRecords[0]).toMatchObject({ id: "CT-M-RN-02", status: "graded", marksAwarded: 9 });
    expect((writtenPayloads[0].response as WorksheetGradeResponse).gradedMarksAwarded).toBe(9);
  });

  it("still not found / still blurry -> 'unread': nothing merged, nothing recorded, nothing fed to MI", async () => {
    gradeWorksheetMock.mockResolvedValue(body([nf(3), blurry(4)]));
    const response = onScreen();
    const out = await gradeChapterTestMissingPage({ user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers", response, indexes: missingPageSummary(response)!.indexes, image: IMAGE });
    expect(out.kind).toBe("unread");
    expect(writtenRecords).toHaveLength(0);
    expect(recordAttemptMock).not.toHaveBeenCalled();
  });

  it("Full Mock: the same path (its own surface and focus aggregates)", async () => {
    gradeWorksheetMock.mockResolvedValue(body([g(3, 3)]));
    const response = onScreen();
    const focus = { activeMs: 1, awayMs: 0, awayEventCount: 0, longestAwayMs: 0 };
    const out = await gradeFullMockMissingPage({ user: USER, paper: PAPER, code: "FM-M-07", subject: "maths", response, indexes: missingPageSummary(response)!.indexes, image: IMAGE, focus });
    expect((gradeWorksheetMock.mock.calls[0][1] as Record<string, unknown>)).toMatchObject({ surface: "full-mock", paperKey: PAPER.worksheetId });
    expect(out.kind).toBe("merged");
    expect(writtenRecords[0]).toMatchObject({ id: "FM-M-07", focus, status: "partial" }); // Q4 still not graded: honest partial
    expect(recordAttemptMock).toHaveBeenCalledTimes(1);
  });
});

describe("Worksheet — the same rule", () => {
  it("only the listed rows are sent and merged; the worksheet record re-saved", async () => {
    const ws: PersistedWorksheet = { ...PAPER, worksheetId: "ws-w-1" };
    const response = { ...body([g(1, 1), g(2, 3), nf(3), blurry(4)]), gradedCount: 2, pendingCount: 2 };
    gradeWorksheetMock.mockResolvedValue(body([g(3, 1), blurry(4)]));
    const out = await gradeWorksheetMissingPage({ user: USER, worksheet: ws, response, indexes: missingPageSummary(response)!.indexes, image: IMAGE });
    expect((gradeWorksheetMock.mock.calls[0][0] as { questions: Array<{ qNumber: number }> }).questions.map((x) => x.qNumber)).toEqual([3, 4]);
    expect((gradeWorksheetMock.mock.calls[0][1] as Record<string, unknown>)).toMatchObject({ surface: "worksheet", paperKey: "ws-w-1" });
    expect(out.kind).toBe("merged");
    if (out.kind !== "merged") return;
    expect(out.changed).toEqual([2]);
    expect(out.response.results[3].couldNotRead).toBe(true); // still blurry: never a guessed mark
    expect(recordAttemptMock).toHaveBeenCalledTimes(1);
    expect(writtenRecords).toHaveLength(1);
  });
});

describe("review S4 — the carried plan: a closed tab still merges server-side, the same way the page does", () => {
  it("Chapter Test: the request carries the plan + carry; the server's finalize IS the page's merged paper and record", async () => {
    const { finalizeRecordPlan } = await import("./durableRecordPlan");
    const response = onScreen();
    const reply = body([g(3, 2), blurry(4)]); // Q3 graded now, Q4 still blurry (keeps its prior row)
    gradeWorksheetMock.mockResolvedValue(reply);
    const out = await gradeChapterTestMissingPage({ user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers", response, indexes: missingPageSummary(response)!.indexes, image: IMAGE, objective: OBJECTIVE });
    const req = gradeWorksheetMock.mock.calls[0][0] as { recordPlan: { key: string; carry: { total: number; kept: Array<{ index: number }>; remaining: number[]; prior: unknown[] } } };
    expect(req.recordPlan.key).toMatch(/^[0-9a-f]{32}$/);
    expect(req.recordPlan.carry).toMatchObject({ total: 3, remaining: [1, 2] });
    expect(req.recordPlan.carry.kept.map((k) => k.index)).toEqual([0]);
    expect(req.recordPlan.carry.prior).toHaveLength(2);
    const server = finalizeRecordPlan(JSON.parse(JSON.stringify(req.recordPlan)), reply, "u1")!;
    expect(out.kind).toBe("merged");
    if (out.kind !== "merged") return;
    expect(server.payload.response).toEqual(out.response); // one builder: the page's paper IS the server's
    const { gradedAt: _a, miIntakeKey: _b, ...pageRec } = writtenRecords[0] as Record<string, unknown>;
    const { gradedAt: _c, miIntakeKey: _d, ...serverRec } = server.record as unknown as Record<string, unknown>;
    expect(serverRec).toEqual(pageRec);
    expect(out.response.results.find((r) => r.qNumber === 4)?.couldNotRead).toBe(true); // still blurry: the prior row, never a 0
    expect((writtenRecords[0] as { miIntakeKey?: string }).miIntakeKey).toBe(req.recordPlan.key); // the page's save names its grade
  });
  it("the same page tapped again is the SAME request (content key): the job resumes instead of grading twice", async () => {
    gradeWorksheetMock.mockResolvedValue(body([g(3, 2), g(4, 1)]));
    const response = onScreen();
    const args = { user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths" as const, topicKey: "real-numbers", response, indexes: missingPageSummary(response)!.indexes, image: IMAGE, objective: OBJECTIVE };
    await gradeChapterTestMissingPage(args);
    await gradeChapterTestMissingPage(args);
    const [a, b] = gradeWorksheetMock.mock.calls.map((c) => JSON.stringify(c[0]));
    expect(a).toBe(b); // byte-identical -> gradingJobs' body fingerprint resumes the kept job (gradingJobs.test.ts S4)
  });
});

describe("#2010 review N1 — a DIFFERENT page while an earlier one is still being graded: the earlier one is finished first", () => {
  it("the second photo is not sent; the earlier job (its rows, its key) is polled and merged; no question is graded twice", async () => {
    const { missingPageJob, missingPageKey } = await import("./missingPagePlan");
    window.sessionStorage.clear();
    const response = onScreen();
    const indexes = missingPageSummary(response)!.indexes;
    // the first page's job is still stored (running, or its poll gave up) for this student and paper
    const key1 = await missingPageKey(PAPER.worksheetId, [3, 4], "FIRST");
    const first = missingPageJob(PAPER.worksheetId, { uid: "u1", key: key1, indexes });
    first.store.write({ v: 1, jobId: "j1", idempotencyKey: `mp-${key1}`, pollPath: "/api/grade-worksheet/jobs/j1", total: 2, submittedAt: Date.now(), paperKey: `missing-page:${PAPER.worksheetId}`, context: { key: key1, indexes } });
    gradeWorksheetMock.mockResolvedValue(body([g(3, 2), g(4, 1)])); // the FIRST job's result, polled
    const out = await gradeChapterTestMissingPage({ user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers", response, indexes, image: { imageBase64: "SECOND", imageMimeType: "image/jpeg" } });
    expect(gradeWorksheetMock).toHaveBeenCalledTimes(1);
    const [, opts] = gradeWorksheetMock.mock.calls[0] as [unknown, { job: { resumeOnly?: boolean; idempotencyKey?: string } }];
    expect(opts.job.resumeOnly).toBe(true); // polls the kept job: the second photo is never sent
    expect(opts.job.idempotencyKey).toBe(`mp-${key1}`);
    expect(out).toMatchObject({ kind: "merged", earlierPage: true });
    // each question reached MI once
    expect(recordAttemptMock.mock.calls.map((c) => (c[1] as { questionId: string }).questionId).sort()).toEqual(["ct:ws-paper-1:q3", "ct:ws-paper-1:q4"]);
  });

  it("the same page again is NOT treated as another page (the normal resume)", async () => {
    const { missingPageJob, missingPageKey } = await import("./missingPagePlan");
    window.sessionStorage.clear();
    const response = onScreen();
    const indexes = missingPageSummary(response)!.indexes;
    const key = await missingPageKey(PAPER.worksheetId, [3, 4], "PAGE");
    missingPageJob(PAPER.worksheetId, { uid: "u1", key, indexes }).store.write({ v: 1, jobId: "j1", idempotencyKey: `mp-${key}`, pollPath: "/api/grade-worksheet/jobs/j1", total: 2, submittedAt: Date.now(), paperKey: `missing-page:${PAPER.worksheetId}`, context: { key, indexes } });
    gradeWorksheetMock.mockResolvedValue(body([g(3, 2), g(4, 1)]));
    const out = await gradeChapterTestMissingPage({ user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers", response, indexes, image: IMAGE });
    const [, opts] = gradeWorksheetMock.mock.calls[0] as [unknown, { job: { resumeOnly?: boolean; idempotencyKey?: string } }];
    expect(opts.job.resumeOnly).toBeUndefined();
    expect(opts.job.idempotencyKey).toBe(`mp-${key}`);
    expect(out).not.toHaveProperty("earlierPage");
  });
});

describe("#2010 review N1 (any grade) — the record plan key comes from the CONTENT: a retry of the same sheet is the same request", () => {
  it("Chapter Test: the same sheet twice -> byte-identical requests (the kept job resumes, never a second charge); another sheet -> another key", async () => {
    const { gradeChapterTestUpload } = await import("./chapterTestGradeService");
    gradeWorksheetMock.mockResolvedValue(body([g(2, 3), g(3, 2), g(4, 1)]));
    const job = { store: { read: () => null, write: () => undefined, clear: () => undefined }, paperKey: PAPER.worksheetId };
    const args = { user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths" as const, topicKey: "real-numbers", objective: OBJECTIVE, subjectiveQuestions: PAPER.questions.slice(1), upload: IMAGE, job };
    await gradeChapterTestUpload(args);
    await gradeChapterTestUpload(args);
    await gradeChapterTestUpload({ ...args, upload: { imageBase64: "OTHER", imageMimeType: "image/jpeg" } });
    const reqs = gradeWorksheetMock.mock.calls.map((c) => c[0] as { recordPlan?: { key: string } });
    expect(reqs[0].recordPlan?.key).toMatch(/^[0-9a-f]{32}$/);
    expect(JSON.stringify(reqs[1])).toBe(JSON.stringify(reqs[0]));
    expect(reqs[2].recordPlan?.key).not.toBe(reqs[0].recordPlan?.key);
  });
});
