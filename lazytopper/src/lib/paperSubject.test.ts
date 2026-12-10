// REVEAL-SUBJECT-1 (live bug 10 Dec 2026) — Maths Full Mock #2 (FM-M-02, awaiting sheet) opened from "My results" on
// /full-mock/10/Science, "show all answers" confirmed: the paper finalised right, but its record was saved as SCIENCE ("My
// results" Maths·2/Science·1 -> Maths·1/Science·2) and its stored graded sheet read "Science · Maths · Mock #2". And the
// results banner said "Weakest: Trigonometry" for a paper whose every written question was revealed (not attempted).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import type { PersistedWorksheet } from "../services/worksheetSessionStore";
import type { SessionRecord } from "../services/sessionRecords";

const written: SessionRecord[] = [];
const recordRevealOnServer = vi.fn(async (_a: unknown) => ({ ok: true }) as { ok: true } | { ok: false; message: string });
vi.mock("../services/revealAnswerClient", () => ({ recordRevealOnServer: (a: unknown) => recordRevealOnServer(a) }));
vi.mock("../services/sessionRecords", async (orig) => {
  const real = await orig<typeof import("../services/sessionRecords")>();
  return {
    ...real,
    // The authenticated save path, captured: what the reveal / grade would have written.
    writeSessionRecordResolved: async (_u: unknown, record: SessionRecord) => {
      written.push(record);
      return { code: record.id, record };
    },
    writeSessionPerQuestion: () => undefined,
  };
});
vi.mock("../services/worksheetSessionStore", async (orig) => ({
  ...(await orig<typeof import("../services/worksheetSessionStore")>()),
  saveWorksheetGrade: () => undefined,
}));

import {
  encodedSubject,
  paperSessionSubject,
  repairRecordSubject,
  withPaperSubjects,
  subjectFromLabel,
  subjectOfCode,
  subjectOfWorksheetId,
} from "./paperSubject";
import { buildChapterTestSessionRecord, buildFullMockSessionRecord, fullMockSequence, loadLocalSessionRecords } from "../services/sessionRecords";
import { pendingFromSessionRecords } from "../components/home/pendingPapers";
import { revealFullMockQuestion } from "../services/fullMockGradeService";
import { revealChapterTestQuestion } from "../services/chapterTestGradeService";
import { applyReveal, awaitingUploadResponse } from "./revealAnswer";
import { biggestMistakeLossRow, deriveFullMockChapterLens } from "../components/results/scorecardVariants";
import { isGradedQuestion } from "./mistakeDisplay";

const MATHS_MOCK = {
  worksheetId: "fm-mj2k3-abc123",
  createdAt: "2026-12-09T10:00:00.000Z",
  title: "Maths · Mock #2",
  name: "Maths · Mock #2",
  subject: "Maths",
  grade: "10",
  sectionFilter: "A-E",
  totalMarks: 7,
  questions: [
    { qNumber: 1, id: "tr-a-1", subject: "Maths", topicKey: "trigonometry", topicLabel: "Trigonometry", section: "A", marks: 1, questionText: "sin 30?", options: ["1/2", "1", "0", "2"], answer: "1/2" },
    { qNumber: 2, id: "tr-c-1", subject: "Maths", topicKey: "trigonometry", topicLabel: "Trigonometry", section: "C", marks: 3, questionText: "Prove the identity.", solutionSteps: ["LHS", "RHS"], finalAnswer: "proved" },
    { qNumber: 3, id: "rn-c-1", subject: "Maths", topicKey: "real-numbers", topicLabel: "Real Numbers", section: "C", marks: 3, questionText: "HCF?", solutionSteps: ["Euclid"], finalAnswer: "6" },
  ],
} as unknown as PersistedWorksheet;

const objectiveRight: WorksheetQuestionGrade = {
  qNumber: 1, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: 1, percentage: 100,
  annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
};

/** Section A scored + the written part awaiting its sheet: exactly the "Awaiting sheet" mock of the report. */
function awaitingMock(): WorksheetGradeResponse {
  const waiting = awaitingUploadResponse(MATHS_MOCK.worksheetId, [{ qNumber: 2, marks: 3 }, { qNumber: 3, marks: 3 }]);
  const results = [objectiveRight, ...waiting.results];
  return {
    ...waiting,
    results,
    totalQuestions: results.length,
    gradedCount: results.filter(isGradedQuestion).length,
    pendingCount: results.filter((r) => !isGradedQuestion(r)).length,
    gradedMarksAwarded: 1,
    gradedMarksTotal: 1,
    worksheetTotalMarks: 7,
  };
}

const user = { uid: "u-test", isLocalSession: false } as never;

beforeEach(() => {
  written.length = 0;
  recordRevealOnServer.mockReset();
  recordRevealOnServer.mockResolvedValue({ ok: true });
});
afterEach(() => {
  window.localStorage.clear();
});

describe("the subject a paper's identity encodes", () => {
  it("labels, codes and worksheet ids", () => {
    expect(subjectFromLabel("Maths")).toBe("maths");
    expect(subjectFromLabel("Mathematics")).toBe("maths");
    expect(subjectFromLabel("science")).toBe("science");
    expect(subjectFromLabel("")).toBeNull();
    expect(subjectFromLabel(undefined)).toBeNull();
    expect(subjectOfCode("FM-M-02")).toBe("maths");
    expect(subjectOfCode("FM-S-11")).toBe("science");
    expect(subjectOfCode("CT-S-LIFE-01")).toBe("science");
    expect(subjectOfCode("WS-M-RN-03")).toBe("maths");
    expect(subjectOfCode("PK-S-FULL-M3")).toBe("science");
    expect(subjectOfCode("PK-M-RN-CT1")).toBe("maths");
    // Answer Checker / IQ / Quick Practice codes are not paper-wide facts (a checked paper can mix subjects): never read.
    expect(subjectOfCode("CI-S-MIX-01")).toBeNull();
    expect(subjectOfCode("IQ-M-1A2B3C4D")).toBeNull();
    expect(subjectOfCode("QP-M-REAL-1a2b3c4d")).toBeNull();
    expect(subjectOfCode("fm-m-02")).toBeNull();
    expect(subjectOfWorksheetId("fm-cu1-m-abc--xyz")).toBe("maths");
    expect(subjectOfWorksheetId("fm-cu1-s-abc--xyz")).toBe("science");
    expect(subjectOfWorksheetId("fm-ts1-s3--abc")).toBe("science");
    expect(subjectOfWorksheetId("fm-tsfs-mla1--abc")).toBe("maths");
    expect(subjectOfWorksheetId("fm-mj2k3-abc123")).toBeNull(); // a freshly drawn mock carries none
    expect(encodedSubject("fm-mj2k3-abc123", "FM-M-02")).toBe("maths");
    expect(encodedSubject("fm-cu1-s-x--y", "FM-M-02")).toBe("science"); // the paper's own id first
  });

  it("paperSessionSubject: the paper's subject, then its id / code, the route only when the paper names none", () => {
    expect(paperSessionSubject(MATHS_MOCK, "FM-M-02", "science")).toBe("maths");
    expect(paperSessionSubject({ worksheetId: "fm-x" }, "FM-M-02", "science")).toBe("maths");
    expect(paperSessionSubject({ worksheetId: "fm-ts1-s2--x" }, "FM-M-02", "maths")).toBe("science");
    expect(paperSessionSubject({ worksheetId: "fm-x" }, "custom", "science")).toBe("science");
    expect(paperSessionSubject(null, null, "maths")).toBe("maths");
  });
});

describe("the record of a paper keeps the PAPER's subject", () => {
  it("Full Mock / Chapter Test builders ignore a route subject that disagrees with the paper", () => {
    const resp = awaitingMock();
    expect(buildFullMockSessionRecord({ paper: MATHS_MOCK, code: "FM-M-02", subject: "science", response: resp, uid: "u" }).subject).toBe("maths");
    expect(
      buildChapterTestSessionRecord({ paper: MATHS_MOCK, code: "CT-M-TRIG-01", subject: "science", topicKey: "trigonometry", response: resp, uid: "u" }).subject,
    ).toBe("maths");
    // A paper that names no subject keeps the caller's (today's behaviour).
    const bare = { ...MATHS_MOCK, subject: "" } as unknown as PersistedWorksheet;
    expect(buildFullMockSessionRecord({ paper: bare, code: "custom-code", subject: "science", response: resp, uid: "u" }).subject).toBe("science");
  });

  it("LIVE REPRO: reveal-all on Maths FM-M-02 opened on the Science route saves a MATHS record", async () => {
    const out = await revealFullMockQuestion({
      user,
      paper: MATHS_MOCK,
      code: "FM-M-02",
      subject: "science", // what FullMockPage passed: the ROUTE's subject
      response: awaitingMock(),
      index: [1, 2],
    });
    expect(out.kind).toBe("revealed");
    if (out.kind !== "revealed") return;
    expect(out.response.pendingCount).toBe(0); // finalised: Section A + 0s
    expect(out.response.gradedMarksAwarded).toBe(1);
    expect(written).toHaveLength(1);
    expect(written[0].id).toBe("FM-M-02");
    expect(written[0].subject).toBe("maths");
    expect(written[0].status).toBe("graded");
  });

  it("the Chapter Test reveal path is guarded the same way", async () => {
    const out = await revealChapterTestQuestion({
      user,
      paper: MATHS_MOCK,
      code: "CT-M-TRIG-01",
      subject: "science",
      topicKey: "trigonometry",
      response: awaitingMock(),
      index: [1, 2],
    });
    expect(out.kind).toBe("revealed");
    expect(written.at(-1)?.subject).toBe("maths");
  });
});

describe("one-time read repair of a record saved under the wrong subject", () => {
  const wrong = {
    id: "FM-M-02",
    worksheetId: "fm-mj2k3-abc123",
    surface: "full-mock",
    title: "Maths · Mock #2",
    subject: "science",
    topicKeys: ["trigonometry"],
    questionIds: ["tr-a-1"],
    marksAwarded: 1,
    marksTotal: 7,
    status: "graded",
    fourType: null,
    sectionBreakdown: null,
    gradedAt: 1765350000000,
    perQuestionRef: "fm:FM-M-02",
    dedupKey: "u::FM-M-02",
  } as unknown as SessionRecord;

  it("the code wins; agreeing and un-encoded records are returned untouched (same object)", () => {
    expect(repairRecordSubject(wrong).subject).toBe("maths");
    expect(wrong.subject).toBe("science"); // pure: the input is not mutated
    const right = { ...wrong, subject: "maths" } as SessionRecord;
    expect(repairRecordSubject(right)).toBe(right);
    const ci = { ...wrong, id: "CI-S-MIX-01", worksheetId: "ci-1", subject: "maths" } as SessionRecord;
    expect(repairRecordSubject(ci)).toBe(ci); // never read off an Answer Checker code
    const custom = { ...wrong, id: "FM-S-04", worksheetId: "fm-cu1-m-abc--x", subject: "science" } as SessionRecord;
    expect(repairRecordSubject(custom).subject).toBe("maths"); // the paper's own id first
  });

  it("the frozen reads stay unchanged; the display / filter layer lists, counts and links it as Maths", () => {
    window.localStorage.setItem("lazytopper.user.u-test.sessionRecords.v1", JSON.stringify([wrong, { ...wrong, id: "FM-S-01", worksheetId: "fm-q", subject: "science" }]));
    // sessionRecords' read of an old record is frozen (overlay acceptance gates): it returns what was stored...
    const raw = loadLocalSessionRecords("u-test");
    expect(raw.find((r) => r.id === "FM-M-02")?.subject).toBe("science");
    // ...and everything that SHOWS or FILTERS records goes through the repair.
    const rows = withPaperSubjects(raw);
    expect(rows.filter((r) => r.subject === "maths").map((r) => r.id)).toEqual(["FM-M-02"]);
    expect(rows.filter((r) => r.subject === "science").map((r) => r.id)).toEqual(["FM-S-01"]);
    const { subject: _a, ...restRepaired } = rows.find((r) => r.id === "FM-M-02")!;
    const { subject: _b, ...restStored } = wrong;
    expect(restRepaired).toEqual(restStored);
    // The next mock numbers count it under Maths.
    expect(fullMockSequence(raw, "maths")).toBe(2);
    expect(fullMockSequence(raw, "science")).toBe(2);
    // Home's "Awaiting sheet" row of a mislabelled Maths paper links to the MATHS route.
    const pending = pendingFromSessionRecords([{ ...wrong, status: "partial" } as SessionRecord]);
    expect(pending[0].subject).toBe("maths");
    expect(pending[0].href).not.toMatch(/Science/i);
  });
});

describe("revealed (not attempted) questions are never a weakness", () => {
  it("a paper whose written part was all revealed has NO weakest chapter (the 'Weakest: Trigonometry' line)", () => {
    const final = applyReveal(awaitingMock(), [1, 2]);
    const lens = deriveFullMockChapterLens(final, MATHS_MOCK.questions);
    // The chapter bars still show marks not earned (honest)...
    expect(lens?.find((r) => r.key === "trigonometry")?.lost).toBeGreaterThan(0);
    // ...but no mark was lost to a MISTAKE, so there is no "weakest" chapter to name.
    expect(lens?.every((r) => (Number(r.mistakeLost) || 0) === 0)).toBe(true);
    expect(biggestMistakeLossRow(lens)).toBeNull();
    // And the record carries no mistake types for them (Mistake Intelligence's four-type split stays empty).
    const rec = buildFullMockSessionRecord({ paper: MATHS_MOCK, code: "FM-M-02", subject: "maths", response: final, uid: "u" });
    const ft = rec.fourType as unknown as Record<string, number> | null;
    expect(ft === null || Object.values(ft).every((n) => n === 0)).toBe(true);
  });
});
