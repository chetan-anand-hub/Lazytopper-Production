// IQ-RESULTS-1 - the Important Questions results store.
//
// Pins: a FRESH graded check writes ONE record (device + cloud, sessionRecords/{uid}/iqChecks/{code});
// a cache restore, an ungraded check and a signed-out / local session write nothing; the same answer
// re-checked REPLACES its record and an identical grade writes nothing (no duplicate writes on
// re-render); a new answer is a new record; the code is the SAME submission identity recordAttempt
// files under (proven against the real recordAttempt); the device mirror is capped; older checks
// (attempts only, this checker's surface, this page's questions, no stored record) are marks-only rows.

import { describe, it, expect, beforeEach, vi } from "vitest";

const fsMock = vi.hoisted(() => ({
  enabled: true,
  writes: [] as Array<{ path: string; data: unknown }>,
  cloud: [] as unknown[],
}));
vi.mock("./firestoreSdk", () => ({
  isFirestoreEnabled: () => fsMock.enabled,
  withFirestore: async (use: (h: unknown) => unknown) =>
    use({
      db: {},
      fs: {
        doc: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
        collection: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
        query: (col: { path: string }) => col,
        orderBy: () => ({}),
        limit: () => ({}),
        where: () => ({}),
        setDoc: async (ref: { path: string }, data: unknown) => {
          fsMock.writes.push({ path: ref.path, data });
        },
        getDocs: async () => ({ docs: fsMock.cloud.map((d) => ({ data: () => d })) }),
      },
    }),
}));

import {
  MAX_LOCAL_IQ_CHECKS,
  buildIqCheckRecord,
  iqAttemptId,
  loadIqChecks,
  loadLocalIqChecks,
  olderIqAttemptRows,
  persistIqCheck,
  type IqCheckRecord,
} from "./importantQuestionsResults";
import type { CheckSolutionResponse } from "../ai/aiClient";
import { iqCheckToResponse } from "./importantQuestionsResults";
import { singleCheckToWorksheetResponse } from "./checkImproveGradeService";
import type { PracticeAttempt } from "./practiceInsights";

const USER = { uid: "stu-1", isLocalSession: false };
/** AC-SOLUTION-1 — the worked solution /api/check-solution returns on the single path (display only). */
const MODEL_SOLUTION = {
  steps: [
    { description: "Assume", working: "Let √2 = p/q in lowest terms.", marks: 1 },
    { description: "Contradiction", working: "Then p and q are both even, which contradicts lowest terms.", marks: 2 },
  ],
  totalMarks: 3,
};

function graded(awarded: number, total = 3, note = "ok"): CheckSolutionResponse {
  return {
    ok: true,
    totalMarks: total,
    marksAwarded: awarded,
    percentage: Math.round((awarded / total) * 100),
    annotatedSteps: [{ stepNumber: 1, studentText: "x", status: awarded >= total ? "correct" : "incorrect", marksAwarded: awarded, maxMarks: total, feedback: "f" }],
    mistakeSummary: { conceptual: awarded >= total ? 0 : 1, calculation: 0, silly: 0, presentation: 0 },
    teacherNote: note,
  } as unknown as CheckSolutionResponse;
}
const base = (over: Partial<Parameters<typeof persistIqCheck>[1]> = {}) => ({
  questionId: "rn-hpq-101",
  questionText: "Prove that √2 is irrational.",
  subject: "Maths",
  topic: "Real Numbers",
  result: graded(2),
  fromCache: false,
  answerKey: "t:abc",
  now: 1_000,
  ...over,
});

beforeEach(() => {
  window.localStorage.clear();
  fsMock.enabled = true;
  fsMock.writes = [];
  fsMock.cloud = [];
});

describe("persistIqCheck - one record per fresh graded check", () => {
  it("writes the device copy and ONE cloud doc under sessionRecords/{uid}/iqChecks/{code}", async () => {
    expect(persistIqCheck(USER, base())).toBe("recorded");
    const local = loadLocalIqChecks("stu-1");
    expect(local).toHaveLength(1);
    const r = local[0];
    expect(r.id).toMatch(/^IQ-M-[0-9A-F]{8}$/);
    expect(r).toMatchObject({ questionId: "rn-hpq-101", questionText: "Prove that √2 is irrational.", subject: "maths", topic: "Real Numbers", marksAwarded: 2, marksTotal: 3, gradedAt: 1_000 });
    expect(r.response.results).toHaveLength(1);
    expect(r.response.gradedMarksAwarded).toBe(2);
    await Promise.resolve();
    await Promise.resolve();
    expect(fsMock.writes.map((w) => w.path)).toEqual([`sessionRecords/stu-1/iqChecks/${r.id}`]);
  });

  it("a cache restore writes nothing (the same grade shown again)", () => {
    expect(persistIqCheck(USER, base({ fromCache: true }))).toBe("skipped-cache");
    expect(loadLocalIqChecks("stu-1")).toHaveLength(0);
    expect(fsMock.writes).toHaveLength(0);
  });

  it("a check that was not graded writes nothing (no fabricated history)", () => {
    const notGraded = { ...graded(0), couldNotRead: true } as unknown as CheckSolutionResponse;
    expect(persistIqCheck(USER, base({ result: notGraded }))).toBe("skipped-not-graded");
    expect(persistIqCheck(USER, base({ result: { ok: false } as unknown as CheckSolutionResponse }))).toBe("skipped-not-graded");
    expect(loadLocalIqChecks("stu-1")).toHaveLength(0);
  });

  it("signed out / a local browse session / anonymous write nothing", () => {
    expect(persistIqCheck(null, base())).toBe("skipped-no-user");
    expect(persistIqCheck({ uid: "stu-1", isLocalSession: true }, base())).toBe("skipped-no-user");
    expect(persistIqCheck({ uid: "anonymous", isLocalSession: false }, base())).toBe("skipped-no-user");
    expect(fsMock.writes).toHaveLength(0);
  });

  it("★ no duplicate writes: the same grade again (re-render, double callback) writes nothing", async () => {
    expect(persistIqCheck(USER, base())).toBe("recorded");
    expect(persistIqCheck(USER, base({ now: 2_000 }))).toBe("unchanged");
    await Promise.resolve();
    await Promise.resolve();
    expect(fsMock.writes).toHaveLength(1);
    expect(loadLocalIqChecks("stu-1")).toHaveLength(1);
  });

  it("★ the same answer re-checked REPLACES its record (latest wins); a new answer is a new record", () => {
    persistIqCheck(USER, base());
    expect(persistIqCheck(USER, base({ result: graded(3), now: 2_000 }))).toBe("recorded");
    let local = loadLocalIqChecks("stu-1");
    expect(local).toHaveLength(1);
    expect(local[0].marksAwarded).toBe(3);
    persistIqCheck(USER, base({ answerKey: "t:other", now: 3_000 }));
    local = loadLocalIqChecks("stu-1");
    expect(local).toHaveLength(2);
    expect(local[0].gradedAt).toBe(3_000);
  });

  it("a Science question gets an IQ-S code", () => {
    persistIqCheck(USER, base({ subject: "Science", questionId: "lp-hpq-101" }));
    expect(loadLocalIqChecks("stu-1")[0].id).toMatch(/^IQ-S-/);
  });

  it("the device mirror keeps the newest MAX_LOCAL_IQ_CHECKS only (the cloud keeps all)", () => {
    for (let i = 0; i < MAX_LOCAL_IQ_CHECKS + 5; i += 1) persistIqCheck(USER, base({ answerKey: `t:${i}`, now: 1_000 + i }));
    const local = loadLocalIqChecks("stu-1");
    expect(local).toHaveLength(MAX_LOCAL_IQ_CHECKS);
    expect(local[0].gradedAt).toBe(1_000 + MAX_LOCAL_IQ_CHECKS + 4);
  });

  it("the question text is bounded", () => {
    persistIqCheck(USER, base({ questionText: "x".repeat(9000) }));
    expect(loadLocalIqChecks("stu-1")[0].questionText.length).toBe(4000);
  });
});

describe("the code is the submission identity recordAttempt files under", () => {
  it("★ iqAttemptId equals the id the REAL recordAttempt stores for the checker's own call", async () => {
    vi.resetModules();
    fsMock.enabled = false;
    const pi = await import("./practiceInsights");
    const user = { uid: "stu-9", isLocalSession: false } as never;
    // SolutionChecker's call on the Important Questions page (no attemptIdentity: its own identity).
    pi.recordAttempt(user, {
      subject: "Maths", topic: "Real Numbers", question: "Prove that √2 is irrational.",
      marksScored: 2, marksAvailable: 3, mode: "graded",
      surface: "solution-checker", questionId: "rn-hpq-101", answerKey: "t:abc", timestamp: 1_000,
    } as never);
    const ids = pi.getAttempts().map((a) => a.id);
    expect(ids).toContain(iqAttemptId("stu-9", { questionId: "rn-hpq-101", question: "Prove that √2 is irrational.", topic: "Real Numbers", answerKey: "t:abc" }));
  });

  it("buildIqCheckRecord is pure: same inputs -> same code", () => {
    const a = buildIqCheckRecord({ uid: "u", questionId: "q", questionText: "t", subject: "Maths", topic: "T", answerKey: "t:1", result: graded(1), gradedAt: 5 });
    const b = buildIqCheckRecord({ uid: "u", questionId: "q", questionText: "t", subject: "Maths", topic: "T", answerKey: "t:1", result: graded(1), gradedAt: 9 });
    expect(a?.id).toBe(b?.id);
  });
});

describe("loadIqChecks - device first, then the newest cloud checks merged in", () => {
  it("merges another device's checks and keeps them locally", async () => {
    persistIqCheck(USER, base());
    const other = { ...loadLocalIqChecks("stu-1")[0], id: "IQ-M-0000AAAA", attemptId: "x", gradedAt: 5_000 } as IqCheckRecord;
    fsMock.cloud = [other, { junk: true }];
    const all = await loadIqChecks("stu-1");
    expect(all.map((r) => r.id)[0]).toBe("IQ-M-0000AAAA");
    expect(all).toHaveLength(2);
    expect(loadLocalIqChecks("stu-1")).toHaveLength(2);
  });
  it("no uid -> nothing, no read", async () => {
    expect(await loadIqChecks(null)).toEqual([]);
  });
});

describe("olderIqAttemptRows - checks from before results were kept: marks + date only", () => {
  const att = (id: string, questionId: string, scored: number, at: number): PracticeAttempt =>
    ({ id, questionId, topicKey: "real-numbers", subject: "Maths", difficulty: "medium", correct: false, marksScored: scored, marksAvailable: 3, mode: "graded", timestamp: at }) as unknown as PracticeAttempt;
  const page = new Set(["rn-hpq-101", "2026-MNM-02"]);

  it("only this checker's attempts, for this page's questions, without a stored record, newest first", () => {
    const rows = olderIqAttemptRows(
      [
        att("u::solution-checker::::rn-hpq-101::a:t:1", "rn-hpq-101", 1, 10),
        att("u::solution-checker::::2026-MNM-02::a:t:2", "2026-MNM-02", 2, 20),
        att("u::practice::::2026-MNM-02", "2026-MNM-02", 3, 30), // the practice card's identity -> not an IQ check
        att("u::solution-checker::::b1::a:t:3", "b1", 3, 40), // not a question on this page
        att("u::2026-MNM-02::2/3", "2026-MNM-02", 2, 50), // a legacy key: no surface, never guessed at
        att("u::solution-checker::::rn-hpq-101::a:t:9", "rn-hpq-101", 3, 60), // already a stored record
      ],
      page,
      [{ attemptId: "u::solution-checker::::rn-hpq-101::a:t:9" }],
    );
    expect(rows.map((r) => [r.questionId, r.marksAwarded, r.at])).toEqual([
      ["2026-MNM-02", 2, 20],
      ["rn-hpq-101", 1, 10],
    ]);
  });
});

describe("LOCK-STEP: iqCheckToResponse is the Answer Checker single-check adapter, output for output", () => {
  const cases: CheckSolutionResponse[] = [
    graded(2),
    graded(3),
    graded(0),
    { ...graded(1, 1), objective: true } as unknown as CheckSolutionResponse,
    { ...graded(0), couldNotRead: true } as unknown as CheckSolutionResponse,
    { ...graded(0), answerMismatch: true } as unknown as CheckSolutionResponse,
    { ...graded(2), marksLostByType: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 } } as unknown as CheckSolutionResponse,
    { ok: true, totalMarks: 2, marksAwarded: 1 } as unknown as CheckSolutionResponse,
    { ...graded(1), modelSolution: MODEL_SOLUTION } as unknown as CheckSolutionResponse,
  ];
  it("every case matches singleCheckToWorksheetResponse exactly", () => {
    for (const c of cases) expect(iqCheckToResponse(c)).toEqual(singleCheckToWorksheetResponse(c));
  });
});

// GRADED-SHEET-V2 (owner 9 Dec 21:18) — re-review blocker: the check's worked solution must survive the save, so the
// "My results" graded sheet prints it. Real path: persistIqCheck → the saved record → storedCheckImprovePrintProps → the sheet.
describe("GRADED-SHEET-V2 · the worked solution reaches the Important Questions graded sheet", () => {
  it("★ persisted → re-opened → printed under 'Model solution — learn this' with its step marks", async () => {
    const { createElement } = await import("react");
    const { render, cleanup } = await import("@testing-library/react");
    const { storedCheckImprovePrintProps, CheckImproveGradedPrintDoc } = await import("../components/checkimprove/CheckImproveGradedPrintDoc");
    expect(persistIqCheck(USER, base({ result: { ...graded(1), modelSolution: MODEL_SOLUTION } as unknown as CheckSolutionResponse }))).toBe("recorded");
    const rec = loadLocalIqChecks("stu-1")[0];
    expect((rec.response.results[0] as { modelSolution?: unknown }).modelSolution).toEqual(MODEL_SOLUTION);
    const props = storedCheckImprovePrintProps({ code: rec.id, name: "Real Numbers · Important question", response: rec.response, questionTexts: [rec.questionText], productLabel: "Important Questions", showCode: false })!;
    const { container } = render(createElement(CheckImproveGradedPrintDoc, props));
    const box = container.querySelector('[data-testid="gp-model-solution"]')!;
    expect(box.querySelector(".lt-gp__blk")!.textContent).toBe("Model solution — learn this");
    expect([...box.querySelectorAll(".lt-gp__solmk")].map((e) => e.textContent)).toEqual(["[1 mark]", "[2 marks]"]);
    cleanup();
  });

  it("CONTROL: a check returned without a solution saves none and the sheet prints none (nothing invented)", () => {
    persistIqCheck(USER, base());
    expect("modelSolution" in loadLocalIqChecks("stu-1")[0].response.results[0]).toBe(false);
  });
});
