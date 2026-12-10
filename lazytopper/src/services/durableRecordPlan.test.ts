// DURABLE-RESULTS-1 — PARITY: the record the grading SERVER writes from a record plan (finalizeRecordPlan) is the record the
// PAGE writes for the same grade, field for field (gradedAt aside: two clocks), and the MI rows it keeps are exactly the rows
// the page fed Mistake Intelligence. Drives the REAL grade services (worksheet / chapter test / full mock) with only the
// network, MI and the cloud writes mocked; the plan used is the one the page itself SENT with the grade (captured from the
// gradeWorksheet call), passed through JSON the way the server receives it.
import { describe, it, expect, vi, beforeEach } from "vitest";

const gradeWorksheetMock = vi.fn();
const recordMistakeMock = vi.fn();
const recordAttemptMock = vi.fn();
const writtenRecords: unknown[] = [];
const writtenPayloads: unknown[] = [];

vi.mock("../ai/aiClient", () => ({ gradeWorksheet: (...a: unknown[]) => gradeWorksheetMock(...a) }));
vi.mock("./mistakeIntelligence", () => ({ recordMistake: (...a: unknown[]) => recordMistakeMock(...a) }));
vi.mock("./practiceInsights", () => ({ recordAttempt: (...a: unknown[]) => recordAttemptMock(...a) }));
vi.mock("./worksheetSessionStore", () => ({
  saveWorksheetGrade: () => undefined,
  getWorksheetGrade: () => null,
  listStoredWorksheetsLite: () => [],
}));
vi.mock("../analytics/firstGraded", () => ({ noteFirstGraded: () => undefined }));
const ownsMock = vi.fn(async (..._a: unknown[]) => true);
vi.mock("./gradedWhileAway", async (orig) => ({
  ...(await orig<typeof import("./gradedWhileAway")>()),
  pageOwnsMiIntake: (...a: unknown[]) => ownsMock(...a),
}));
vi.mock("./sessionRecords", async (orig) => {
  const real = await orig<typeof import("./sessionRecords")>();
  return {
    ...real,
    ensureWorksheetSessionCode: async () => ({ code: "WS-M-RN-03", name: "Real Numbers · Worksheet #3", kind: "topic", sequence: 3 }),
    currentCodeForPaper: (_u: unknown, _w: unknown, _s: unknown, code: string) => code,
    writeSessionRecord: (_u: unknown, r: unknown) => {
      writtenRecords.push(r);
      return "recorded";
    },
    writeSessionRecordResolved: async (_u: unknown, r: { id: string }) => {
      writtenRecords.push(r);
      return { outcome: "recorded", code: r.id, record: r, resolved: true };
    },
    writeSessionPerQuestion: (_u: unknown, p: unknown) => {
      writtenPayloads.push(p);
      return "recorded";
    },
  };
});

import { finalizeRecordPlan, isRecordPlan, interruptedBody, type RecordPlan } from "./durableRecordPlan";
import { gradeWorksheetAndRecord, recordWorksheetQuestion } from "./worksheetGradeService";
import { gradeChapterTestUpload, recordChapterTestQuestion } from "./chapterTestGradeService";
import { gradeFullMockUpload, recordFullMockQuestion } from "./fullMockGradeService";
import type { PersistedWorksheet, PersistedWorksheetQuestion } from "./worksheetSessionStore";
import type { WorksheetGradeResponse } from "../ai/aiClient";

const USER = { uid: "u1", isLocalSession: false } as never;
const JOB = { store: { read: () => null, write: () => undefined, clear: () => undefined }, paperKey: "k" };
const zero = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };

const q = (qNumber: number, section: string, marks: number, topicKey = "real-numbers"): PersistedWorksheetQuestion => ({
  qNumber, id: `bank-${qNumber}`, subject: "Maths", topicKey, topicLabel: topicKey === "polynomials" ? "Polynomials" : "Real Numbers",
  section, marks, questionText: `Question ${qNumber}`, solutionSteps: [`[${marks} mark] step`], answer: section === "A" ? "4" : undefined,
  options: section === "A" ? ["2", "4", "6", "8"] : undefined,
});
const PAPER: PersistedWorksheet = {
  worksheetId: "ws-paper-1", createdAt: "2026-12-10T00:00:00.000Z", title: "Real Numbers · Test #2", name: "Real Numbers · Test #2",
  subject: "Maths", grade: "10", sectionFilter: "All", totalMarks: 10,
  questions: [q(1, "A", 1), q(2, "A", 1), q(3, "B", 2, "polynomials"), q(4, "C", 3), q(5, "D", 3)],
};
const OBJECTIVE = {
  results: [
    { qNumber: 1, id: "bank-1", selected: "4", correct: true, awarded: 1, total: 1 },
    { qNumber: 2, id: "bank-2", selected: null, correct: false, awarded: 0, total: 1 },
  ],
  awarded: 1, total: 2, answeredCount: 1, totalQuestions: 2,
};
/** The final v2 body of the SUBJECTIVE job: Q3 wrong (conceptual, v2 marks), Q4 full, Q5 not found on the pages. */
function subjectiveBody(): WorksheetGradeResponse {
  return {
    ok: true, worksheetId: PAPER.worksheetId, totalQuestions: 3, gradedCount: 2, pendingCount: 1,
    gradedMarksAwarded: 4, gradedMarksTotal: 5, worksheetTotalMarks: 8, summary: "ok",
    results: [
      { qNumber: 3, couldNotRead: false, ok: true, totalMarks: 2, marksAwarded: 1, percentage: 50, annotatedSteps: [{ stepNumber: 1, description: "d", studentWork: "w", status: "incorrect", marksAwarded: 0, marksDeducted: 1, teacherAnnotation: "t", mistakeType: "conceptual" }], mistakeSummary: { ...zero, conceptual: 1 }, teacherNote: "n", marksLostByType: { ...zero, conceptual: 1, unattempted: 0, untyped: 0 } },
      { qNumber: 4, couldNotRead: false, ok: true, totalMarks: 3, marksAwarded: 3, percentage: 100, annotatedSteps: [], mistakeSummary: zero, teacherNote: "good", marksLostByType: { ...zero, unattempted: 0, untyped: 0 } },
      { qNumber: 5, couldNotRead: true, totalMarks: 3, note: "No answer found on the uploaded pages.", notFoundOnPages: true, notGraded: "notFound" },
    ],
  } as unknown as WorksheetGradeResponse;
}
/** The worksheet's final body: every question of the paper. */
function worksheetBody(): WorksheetGradeResponse {
  const subj = subjectiveBody();
  return {
    ...subj, totalQuestions: 5, gradedCount: 4, pendingCount: 1, gradedMarksAwarded: 5, gradedMarksTotal: 7, worksheetTotalMarks: 10,
    results: [
      { qNumber: 1, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: 1, percentage: 100, annotatedSteps: [], mistakeSummary: zero, teacherNote: "", objective: true },
      { qNumber: 2, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: 0, percentage: 0, annotatedSteps: [], mistakeSummary: zero, teacherNote: "", objective: true, marksLostByType: { ...zero, unattempted: 1, untyped: 0 } },
      ...subj.results,
    ],
  } as unknown as WorksheetGradeResponse;
}

const withoutClock = (r: unknown) => {
  const { gradedAt: _g, ...rest } = r as Record<string, unknown>;
  return rest;
};
const sentPlan = (): RecordPlan => {
  const req = gradeWorksheetMock.mock.calls[0][0] as { recordPlan?: unknown };
  expect(isRecordPlan(req.recordPlan)).toBe(true);
  return JSON.parse(JSON.stringify(req.recordPlan)) as RecordPlan; // what the server receives
};
const miCalls = () => ({ mistakes: recordMistakeMock.mock.calls.map((c) => [c[1], c[2]]), attempts: recordAttemptMock.mock.calls.map((c) => c[1]) });

beforeEach(() => {
  vi.clearAllMocks();
  writtenRecords.length = 0;
  writtenPayloads.length = 0;
  recordMistakeMock.mockResolvedValue({ outcome: "recorded", bridged: false });
  ownsMock.mockResolvedValue(true);
  window.localStorage.clear();
});

async function replayMi(plan: RecordPlan, body: WorksheetGradeResponse) {
  const built = finalizeRecordPlan(plan, body, "u1");
  expect(built).not.toBeNull();
  vi.clearAllMocks();
  recordMistakeMock.mockResolvedValue({ outcome: "recorded", bridged: false });
  const feed = plan.kind === "worksheet" ? recordWorksheetQuestion : plan.kind === "chapter-test" ? recordChapterTestQuestion : recordFullMockQuestion;
  for (const { q: mq, g } of built!.mi.items) await feed(USER, built!.mi.worksheetId, mq as PersistedWorksheetQuestion, g);
  return { built: built!, mi: miCalls() };
}

describe("DURABLE-RESULTS-1 — the server's record is the page's record", () => {
  it("Chapter Test: record, payload and MI rows match the page's own save", async () => {
    gradeWorksheetMock.mockResolvedValue(subjectiveBody());
    const subjectiveQuestions = PAPER.questions.filter((x) => x.section !== "A");
    await gradeChapterTestUpload({
      user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers", objective: OBJECTIVE,
      subjectiveQuestions, upload: { imageBase64: "x", imageMimeType: "image/jpeg" }, job: JOB as never,
    });
    const plan = sentPlan();
    expect(plan.kind).toBe("chapter-test");
    const pageMi = miCalls();
    const { built, mi } = await replayMi(plan, subjectiveBody());
    expect(withoutClock(built.record)).toEqual(withoutClock(writtenRecords[0]));
    expect(built.payload.response).toEqual((writtenPayloads[0] as { response: unknown }).response);
    expect(built.payload.ref).toBe((writtenPayloads[0] as { ref: string }).ref);
    expect(mi).toEqual(pageMi); // the same rows reach MI, in the same order, on the same stable ids
    expect(built.record.writtenGraded).toBe(true);
  });

  it("Full Mock: the same, focus aggregates included", async () => {
    gradeWorksheetMock.mockResolvedValue(subjectiveBody());
    const focus = { activeMs: 1000, awayMs: 10, awayEventCount: 1, longestAwayMs: 10 };
    await gradeFullMockUpload({
      user: USER, paper: PAPER, code: "FM-M-04", subject: "maths", objective: OBJECTIVE,
      subjectiveQuestions: PAPER.questions.filter((x) => x.section !== "A"), upload: { imageBase64: "x", imageMimeType: "image/jpeg" },
      focus, job: JOB as never,
    });
    const plan = sentPlan();
    const pageMi = miCalls();
    const { built, mi } = await replayMi(plan, subjectiveBody());
    expect(withoutClock(built.record)).toEqual(withoutClock(writtenRecords[0]));
    expect(built.record.focus).toEqual(focus);
    expect(built.payload.response).toEqual((writtenPayloads[0] as { response: unknown }).response);
    expect(mi).toEqual(pageMi);
  });

  it("Worksheet: the same (the code is minted before the grade and reused after)", async () => {
    gradeWorksheetMock.mockResolvedValue(worksheetBody());
    await gradeWorksheetAndRecord(USER, PAPER, { imageBase64: "x", imageMimeType: "image/jpeg" }, { job: JOB as never });
    const plan = sentPlan();
    expect(plan.code).toBe("WS-M-RN-03");
    const pageMi = miCalls();
    const { built, mi } = await replayMi(plan, worksheetBody());
    expect(withoutClock(built.record)).toEqual(withoutClock(writtenRecords[0]));
    expect(built.payload.response).toEqual((writtenPayloads[0] as { response: unknown }).response);
    expect(mi).toEqual(pageMi);
  });
});

describe("DURABLE-RESULTS-1 — when a plan is sent, and when nothing is recorded", () => {
  it("no plan without a background job, on a resume, or on a 'grade the remaining N' subset", async () => {
    gradeWorksheetMock.mockResolvedValue(subjectiveBody());
    const base = {
      user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths" as const, topicKey: "real-numbers", objective: OBJECTIVE,
      subjectiveQuestions: PAPER.questions.filter((x) => x.section !== "A"), upload: { imageBase64: "x", imageMimeType: "image/jpeg" },
    };
    await gradeChapterTestUpload(base);
    await gradeChapterTestUpload({ ...base, job: { ...JOB, resumeOnly: true } as never });
    for (const call of gradeWorksheetMock.mock.calls) expect((call[0] as { recordPlan?: unknown }).recordPlan).toBeUndefined();
  });

  it("a signed-out / device-only student never sends one", async () => {
    gradeWorksheetMock.mockResolvedValue(subjectiveBody());
    await gradeChapterTestUpload({
      user: { uid: "local", isLocalSession: true } as never, paper: PAPER, code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers",
      objective: OBJECTIVE, subjectiveQuestions: PAPER.questions.filter((x) => x.section !== "A"),
      upload: { imageBase64: "x", imageMimeType: "image/jpeg" }, job: JOB as never,
    });
    expect((gradeWorksheetMock.mock.calls[0][0] as { recordPlan?: unknown }).recordPlan).toBeUndefined();
  });

  it("a failed grade, a body that does not fit the plan, or an invalid plan records nothing", () => {
    const plan: RecordPlan = { v: 1, key: "k".repeat(32), kind: "chapter-test", code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers", paper: PAPER, objective: OBJECTIVE, subjectiveQNumbers: [3, 4, 5] };
    expect(finalizeRecordPlan(plan, { ok: false } as never, "u1")).toBeNull();
    expect(finalizeRecordPlan(plan, { ...subjectiveBody(), results: subjectiveBody().results.slice(0, 2) }, "u1")).toBeNull();
    expect(finalizeRecordPlan(plan, subjectiveBody(), "")).toBeNull();
    expect(isRecordPlan({ ...plan, code: "../x" })).toBe(false);
    expect(isRecordPlan({ ...plan, code: "FM-M-01" })).toBe(false); // the code must match the kind
    expect(isRecordPlan({ ...plan, paper: { worksheetId: "w", questions: [] } })).toBe(false);
    expect(isRecordPlan({ ...plan, v: 2 })).toBe(false);
    expect(isRecordPlan({ ...plan, key: "short" })).toBe(false); // every plan carries its one-time key
  });

  it("an interrupted job: final rows recorded, the rest 'not graded' (never a 0), status partial", () => {
    const plan: RecordPlan = { v: 1, key: "k".repeat(32), kind: "full-mock", code: "FM-M-04", subject: "maths", paper: PAPER, objective: OBJECTIVE, subjectiveQNumbers: [3, 4, 5] };
    const rows = subjectiveBody().results.slice(0, 2).concat([
      { qNumber: 5, couldNotRead: true, totalMarks: 3, marksAwarded: 0, note: "Not graded — the check was interrupted", notGraded: "interrupted" } as never,
    ]);
    const built = finalizeRecordPlan(plan, interruptedBody(PAPER.worksheetId, rows), "u1")!;
    expect(built.record.status).toBe("partial");
    expect(built.record.writtenGraded).toBe(true);
    expect(built.record.marksAwarded).toBe(1 + 1 + 3); // objective 1 + Q3 1 + Q4 3; Q5 is not in the graded subtotal
    expect(built.payload.response.pendingCount).toBe(1);
  });
});

describe("REVIEW B1 — the page feeds MI only when it WINS the claim", () => {
  const ctArgs = () => ({
    user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths" as const, topicKey: "real-numbers", objective: OBJECTIVE,
    subjectiveQuestions: PAPER.questions.filter((x) => x.section !== "A"), upload: { imageBase64: "x", imageMimeType: "image/jpeg" },
    job: JOB as never,
  });
  it("done: a lost claim feeds nothing (the record is still saved)", async () => {
    gradeWorksheetMock.mockResolvedValue(subjectiveBody());
    ownsMock.mockResolvedValue(false);
    await gradeChapterTestUpload(ctArgs());
    expect(recordMistakeMock).not.toHaveBeenCalled();
    expect(recordAttemptMock).not.toHaveBeenCalled();
    expect(writtenRecords.length).toBe(1);
    // the claim is made for THIS grade: the page's code and the key it sent
    const plan = (gradeWorksheetMock.mock.calls[0][0] as { recordPlan: { key: string } }).recordPlan;
    expect(ownsMock.mock.calls[0][1]).toBe("CT-M-RN-02");
    expect(ownsMock.mock.calls[0][3]).toBe(plan);
  });
  it("interrupted: the final rows are fed only on a won claim", async () => {
    const { GradingJobInterruptedError } = await import("../ai/gradingJobs");
    const rows = [{ ...subjectiveBody().results[0], index: 0, final: true }] as never;
    for (const owns of [false, true]) {
      vi.clearAllMocks();
      recordMistakeMock.mockResolvedValue({ outcome: "recorded", bridged: false });
      ownsMock.mockResolvedValue(owns);
      gradeWorksheetMock.mockRejectedValue(new GradingJobInterruptedError(rows, PAPER.worksheetId));
      await expect(gradeFullMockUpload({ ...ctArgs(), code: "FM-M-04" })).rejects.toThrow();
      expect(recordMistakeMock.mock.calls.length).toBe(owns ? 1 : 0);
    }
  });
});
