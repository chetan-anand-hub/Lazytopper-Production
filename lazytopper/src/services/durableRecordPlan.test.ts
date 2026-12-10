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
// REVIEW R1: the page's intake gate. By default the REAL one (no cloud in this test → the page owns its grade); a test can make
// the claim LOST (feeds nothing) or ERROR (feeds nothing, keeps the intake pending in the page's own save).
const pageMode: { mode: "real" | "lost" | "error" } = { mode: "real" };
const pageCalls: Array<Record<string, unknown>> = [];
vi.mock("./gradedWhileAway", async (orig) => {
  const real = await orig<typeof import("./gradedWhileAway")>();
  return {
    ...real,
    pageMiIntake: async (a: Parameters<typeof real.pageMiIntake>[0]) => {
      pageCalls.push(a as unknown as Record<string, unknown>);
      if (pageMode.mode === "real") return real.pageMiIntake(a);
      return { keepPending: pageMode.mode === "error" };
    },
  };
});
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
  // gradedAt: two clocks. miIntakeKey: the page tags its save with the grade's key (C1); the server adds it in its writer.
  const { gradedAt: _g, miIntakeKey: _k, ...rest } = r as Record<string, unknown>;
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
  pageMode.mode = "real";
  pageCalls.length = 0;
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
  it("no plan without a background job, or on a resume (a 'grade the remaining N' subset carries one: MISSING-PAGE-1 below)", async () => {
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

describe("MISSING-PAGE-1 live finding FM-M-07 — not found on the pages = 'Not attempted · 0' on the server record AND the page", () => {
  // The live case: a Full Mock with 18 written questions; answers uploaded for Q21-25 only; Q26-38 not on the pages.
  const writtenQs = Array.from({ length: 18 }, (_, k) => q(21 + k, k < 5 ? "B" : "C", k < 5 ? 2 : 3));
  const FM_PAPER: PersistedWorksheet = { ...PAPER, worksheetId: "ws-fm-7", title: "Maths · Mock #7", name: "Maths · Mock #7", totalMarks: 2 + 5 * 2 + 13 * 3, questions: [q(1, "A", 1), q(2, "A", 1), ...writtenQs] };
  const body = (): WorksheetGradeResponse => ({
    ok: true, worksheetId: FM_PAPER.worksheetId, totalQuestions: 18, gradedCount: 5, pendingCount: 13, gradedMarksAwarded: 8, gradedMarksTotal: 10, worksheetTotalMarks: 49, summary: "",
    results: writtenQs.map((wq, k) => k < 5
      ? { qNumber: wq.qNumber, couldNotRead: false, ok: true, totalMarks: 2, marksAwarded: k === 0 ? 0 : 2, percentage: k === 0 ? 0 : 100, annotatedSteps: [], mistakeSummary: zero, teacherNote: "", marksLostByType: { ...zero, unattempted: 0, untyped: k === 0 ? 2 : 0 } }
      : { qNumber: wq.qNumber, couldNotRead: true, totalMarks: 3, note: "No answer found on the uploaded pages — not found on the uploaded pages." }),
  }) as unknown as WorksheetGradeResponse;
  it("the server-written record and the page's record agree: graded, the 13 questions 'Not attempted · 0', the notice says 'is graded'", async () => {
    gradeWorksheetMock.mockResolvedValue(body());
    await gradeFullMockUpload({ user: USER, paper: FM_PAPER, code: "FM-M-07", subject: "maths", objective: OBJECTIVE, subjectiveQuestions: writtenQs, upload: { imageBase64: "x", imageMimeType: "image/jpeg" }, job: JOB as never });
    const plan = sentPlan();
    const server = finalizeRecordPlan(plan, body(), "u1")!;
    const page = writtenRecords[0] as { status: string; marksAwarded: number; marksTotal: number };
    expect(withoutClock(server.record)).toEqual(withoutClock(page));
    expect(server.record.status).toBe("graded");
    expect(page.status).toBe("graded");
    const notFound = server.payload.response.results.filter((r) => (r as { notFoundOnPages?: boolean }).notFoundOnPages === true);
    expect(notFound.map((r) => r.qNumber)).toEqual(writtenQs.slice(5).map((x) => x.qNumber));
    expect(notFound.every((r) => r.marksAwarded === 0 && r.couldNotRead === false)).toBe(true);
    expect(server.payload.response.pendingCount).toBe(0);
    // never MI: the not-found rows are not fed (only the 5 graded written answers)
    expect(server.mi.items.filter((it) => it.g.couldNotRead !== true).map((it) => it.q.qNumber)).toEqual([21, 22, 23, 24, 25]);
    const { noticeForRecord, awayNoticeLine } = await import("./gradedWhileAway");
    expect(awayNoticeLine(noticeForRecord(server.record)!)).toBe("Your Maths · Mock #7 is graded — see results");
  });
});

describe("MISSING-PAGE-1 (owner ruling D) — 'grade the remaining N': the account ends with the MERGED paper, never the partial", () => {
  const plan: RecordPlan = { v: 1, key: "k".repeat(32), kind: "chapter-test", code: "CT-M-RN-02", subject: "maths", topicKey: "real-numbers", paper: PAPER, objective: OBJECTIVE, subjectiveQNumbers: [3, 4, 5] };
  const full = subjectiveBody();
  const carry = { total: 3, kept: [{ index: 0, row: full.results[0] }], remaining: [1, 2] };
  const subset = { ...full, results: full.results.slice(1), totalQuestions: 2 } as WorksheetGradeResponse;
  it("the carried subset's record is the record of the whole grade (same builders, same MI rows)", () => {
    const carried = finalizeRecordPlan(JSON.parse(JSON.stringify({ ...plan, carry })), subset, "u1")!;
    const whole = finalizeRecordPlan(plan, { ...full, summary: "" }, "u1")!;
    expect(withoutClock(carried.record)).toEqual(withoutClock(whole.record));
    expect(carried.payload.response).toEqual(whole.payload.response);
    expect(carried.mi.items).toEqual(whole.mi.items);
  });
  it("an interrupted subset still merges: the newly final rows join the kept ones; the rest stay 'not graded'", () => {
    const rows = [full.results[1], { qNumber: 5, couldNotRead: true, totalMarks: 3, note: "Not graded — the check was interrupted", notGraded: "interrupted" } as never];
    const built = finalizeRecordPlan({ ...plan, carry }, interruptedBody(PAPER.worksheetId, rows), "u1")!;
    expect(built.record.status).toBe("partial");
    expect(built.record.marksAwarded).toBe(1 + 1 + 3); // objective 1 + the kept Q3 + the newly graded Q4
  });
  it("a carry that does not fit the plan or the subset records nothing", () => {
    expect(isRecordPlan({ ...plan, carry: { ...carry, remaining: [1] } })).toBe(false); // an index neither kept nor re-graded
    expect(isRecordPlan({ ...plan, carry: { ...carry, remaining: [0, 1, 2] } })).toBe(false); // an index both
    expect(finalizeRecordPlan({ ...plan, carry }, { ...subset, results: subset.results.slice(0, 1) }, "u1")).toBeNull();
  });
});

describe("REVIEW B1/R1 — the page feeds MI only when it WINS the claim; an ERROR keeps the intake pending", () => {
  const ctArgs = () => ({
    user: USER, paper: PAPER, code: "CT-M-RN-02", subject: "maths" as const, topicKey: "real-numbers", objective: OBJECTIVE,
    subjectiveQuestions: PAPER.questions.filter((x) => x.section !== "A"), upload: { imageBase64: "x", imageMimeType: "image/jpeg" },
    job: JOB as never,
  });
  it("done, claim LOST: feeds nothing; the record is still saved WITHOUT resetting the intake", async () => {
    gradeWorksheetMock.mockResolvedValue(subjectiveBody());
    pageMode.mode = "lost";
    await gradeChapterTestUpload(ctArgs());
    expect(recordMistakeMock).not.toHaveBeenCalled();
    expect(recordAttemptMock).not.toHaveBeenCalled();
    expect(writtenRecords.length).toBe(1);
    expect((writtenRecords[0] as { miIntake?: unknown }).miIntake).toBeUndefined(); // the stored flag is carried at write time
    // the claim is made for THIS grade: the page's code and the key it sent, with the plan's own MI items
    const plan = (gradeWorksheetMock.mock.calls[0][0] as { recordPlan: { key: string } }).recordPlan;
    expect(pageCalls[0].code).toBe("CT-M-RN-02");
    expect(pageCalls[0].key).toBe(plan.key);
    expect((pageCalls[0].items as unknown[]).length).toBe(3);
  });
  it("done, claim ERROR (offline): feeds nothing, and the page's own save KEEPS the intake pending with its MI rows", async () => {
    gradeWorksheetMock.mockResolvedValue(subjectiveBody());
    pageMode.mode = "error";
    await gradeChapterTestUpload(ctArgs());
    expect(recordMistakeMock).not.toHaveBeenCalled();
    const plan = (gradeWorksheetMock.mock.calls[0][0] as { recordPlan: { key: string } }).recordPlan;
    const rec = writtenRecords[0] as { miIntake?: string; miIntakeKey?: string };
    expect(rec.miIntake).toBe("pending");
    expect(rec.miIntakeKey).toBe(plan.key);
    const pay = writtenPayloads[0] as { miIntake?: { items: unknown[] } };
    expect(pay.miIntake?.items.length).toBe(3); // the next app open feeds exactly these, once
  });
  it("interrupted: the final rows are fed only through the gate (lost → none; real/owned → fed)", async () => {
    const { GradingJobInterruptedError } = await import("../ai/gradingJobs");
    const rows = [{ ...subjectiveBody().results[0], index: 0, final: true }] as never;
    for (const mode of ["lost", "real"] as const) {
      vi.clearAllMocks();
      recordMistakeMock.mockResolvedValue({ outcome: "recorded", bridged: false });
      pageMode.mode = mode;
      gradeWorksheetMock.mockRejectedValue(new GradingJobInterruptedError(rows, PAPER.worksheetId));
      await expect(gradeFullMockUpload({ ...ctArgs(), code: "FM-M-04" })).rejects.toThrow();
      expect(recordMistakeMock.mock.calls.length).toBe(mode === "lost" ? 0 : 1);
    }
  });
});
