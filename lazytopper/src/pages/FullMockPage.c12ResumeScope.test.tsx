/**
 * C12-RESUME-SCOPE-1 (live defect, 19 Dec 2026) - /class-12/chemistry/test-series/fm/1 opened the scorecard of "Mathematics (041)
 * Full-Length Paper 2" (sitting FM-C12S-02-S1, waiting for its grade), auto-resumed and completed THAT grade, and offered the Maths
 * paper as "in progress" with a Resume that would run it inside the Chemistry URL. Every Class 12 sitting shares the "c12" device
 * namespace; a Class 12 paper page now considers ONLY its own paper's sitting (worksheet-id prefix `fm-c12c-01--`).
 *
 * Scoped run:
 *   pnpm exec vitest run src/pages/FullMockPage.c12ResumeScope.test.tsx
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, waitFor, act, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const gradeFullMockUpload = vi.fn();

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "student-1", isLocalSession: false, email: "s@x.com" }, loading: false }),
}));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../components/usage/useFairUse", () => ({
  useFairUse: () => ({
    limit: null, clearLimit: () => {}, noteGraded: () => {}, handleRefusal: async () => false,
    blockPaperStart: () => false, planGrade: () => ({ action: "go" }), showLimit: () => {},
  }),
}));
vi.mock("../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/sessionRecords")>();
  return { ...actual, getSessionRecordsFromCloud: async () => [], getSessionRecordsFromCloudIn: async () => [] };
});
vi.mock("../services/fullMockGradeService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/fullMockGradeService")>();
  return { ...actual, gradeFullMockUpload: (...a: unknown[]) => gradeFullMockUpload(...a) };
});

import FullMockPage from "./FullMockPage";
import { PaperClassContext, type C12PaperClass } from "../components/testSeries/paperClassContext";
import { findInProgressSession, listFullMockSessions, sessionIsOfPaper } from "../components/fullmock/fullMockSession";
import { __setGradingJobTimersForTests, type StoredGradingJob } from "../ai/gradingJobs";
import type { PersistedWorksheet } from "../services/worksheetSessionStore";

const JOB_ID = "e".repeat(40);
const OBJ = { awarded: 1, total: 1, perQuestion: [] };
const paperOf = (worksheetId: string, subject: string) =>
  ({
    worksheetId,
    createdAt: "2026-12-19T00:00:00.000Z",
    title: "Stored paper",
    subject,
    grade: "12",
    sectionFilter: "All",
    totalMarks: 3,
    questions: [{ qNumber: 1, id: "q1", subject, topicKey: "t", topicLabel: "T", section: "C", marks: 3, questionText: "Q?" }],
  }) as PersistedWorksheet;
const job = (paperKey: string): StoredGradingJob => ({
  v: 1, jobId: JOB_ID, idempotencyKey: "k-1", pollPath: `/api/grade-worksheet/jobs/${JOB_ID}`, total: 1, submittedAt: 4_000, paperKey,
});
const never = () => new Promise(() => {});

/** A device sitting: awaiting-upload with a stored background grade (J2-resumable), or "taking" (the in-progress banner). */
function seed(code: string, name: string, subject: string, worksheetId: string, phase: "awaiting-upload" | "taking", updatedAt = 1) {
  window.localStorage.setItem(
    `lazytopper.fm.session.v1.student-1.${code}`,
    JSON.stringify({
      code, name, subject, grade: "12", paper: paperOf(worksheetId, subject),
      startedAt: Date.now(), durationMs: 3 * 3600_000, answers: {}, flags: [], currentQNumber: 1, focus: {}, phase,
      ...(phase === "awaiting-upload" ? { objective: OBJ, gradingJob: job(worksheetId) } : {}),
      updatedAt,
    }),
  );
}
const MATHS_FM02 = { code: "FM-C12S-02-S1", name: "Mathematics (041) Full-Length Paper 2", subject: "Maths", wid: "fm-c12s-02--abc" };
const CHEM_FM02 = { code: "FM-C12C-02-S1", name: "Chemistry (043) Full-Length Paper 2", subject: "Chemistry", wid: "fm-c12c-02--abc" };
const CHEM_FM10 = { code: "FM-C12C-10-S1", name: "Chemistry (043) Full-Length Paper 10", subject: "Chemistry", wid: "fm-c12c-10--abc" };
const CHEM_FM01 = { code: "FM-C12C-01-S1", name: "Chemistry (043) Full-Length Paper 1", subject: "Chemistry", wid: "fm-c12c-01--abc" };

function pcOf(product: "chemistry" | "standard", n: number): C12PaperClass {
  const t = product === "chemistry" ? "c" : "s";
  const two = String(n).padStart(2, "0");
  const label = product === "chemistry" ? "Chemistry (043)" : "Mathematics (041)";
  return {
    classLevel: "12", product, tag: product === "chemistry" ? "C" : "S", kind: "mock", number: n,
    paperKey: `TS12${t.toUpperCase()}-FM-${two}`, title: `${label} Full-Length Paper ${n}`, worksheetIdPrefix: `fm-c12${t}-${two}--`,
    seriesPath: "/class-12/test-series", productLabel: label, paperPath: `/class-12/x/fm/${n}`,
    fullMarks: product === "chemistry" ? 70 : 80, subjectLabel: product === "chemistry" ? "Chemistry" : "Maths", seriesName: "S",
  };
}
const mountC12 = (pc: C12PaperClass) =>
  render(
    <MemoryRouter initialEntries={[pc.paperPath]}>
      <PaperClassContext.Provider value={pc}>
        <Routes>
          <Route path="*" element={<FullMockPage />} />
        </Routes>
      </PaperClassContext.Provider>
    </MemoryRouter>,
  );
const mountC10 = () =>
  render(
    <MemoryRouter initialEntries={["/full-mock/10/maths"]}>
      <Routes>
        <Route path="/full-mock/:grade/:subject" element={<FullMockPage />} />
      </Routes>
    </MemoryRouter>,
  );
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 300)); });

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  gradeFullMockUpload.mockReset().mockImplementation(never);
  __setGradingJobTimersForTests({ now: () => 5_000 });
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  __setGradingJobTimersForTests({ now: null });
  window.sessionStorage.clear();
  window.localStorage.clear();
});

describe("C12-RESUME-SCOPE-1 · session helpers scope a Class 12 page to its own paper", () => {
  it("sessionIsOfPaper matches by the paper prefix; paper 1 never matches paper 10; no prefix = every sitting", () => {
    expect(sessionIsOfPaper({ paper: paperOf("fm-c12c-01--x", "Chemistry") }, "fm-c12c-01--")).toBe(true);
    expect(sessionIsOfPaper({ paper: paperOf("fm-c12c-10--x", "Chemistry") }, "fm-c12c-01--")).toBe(false);
    expect(sessionIsOfPaper({ paper: paperOf("fm-c12s-01--x", "Maths") }, "fm-c12c-01--")).toBe(false);
    expect(sessionIsOfPaper({ paper: paperOf("anything", "Maths") })).toBe(true);
  });

  it("★ the in-progress banner source: Chemistry FM-1 sees no Maths FM-02 / Chemistry FM-02 / FM-10 sitting, but sees its own", () => {
    seed(MATHS_FM02.code, MATHS_FM02.name, MATHS_FM02.subject, MATHS_FM02.wid, "taking", 3);
    seed(CHEM_FM02.code, CHEM_FM02.name, CHEM_FM02.subject, CHEM_FM02.wid, "taking", 2);
    seed(CHEM_FM10.code, CHEM_FM10.name, CHEM_FM10.subject, CHEM_FM10.wid, "taking", 2);
    expect(findInProgressSession("student-1", undefined, "c12", "fm-c12c-01--")).toBeNull();
    seed(CHEM_FM01.code, CHEM_FM01.name, CHEM_FM01.subject, CHEM_FM01.wid, "taking", 1);
    expect(findInProgressSession("student-1", undefined, "c12", "fm-c12c-01--")?.code).toBe(CHEM_FM01.code);
    // The Maths FM-02 page still finds its own sitting.
    expect(findInProgressSession("student-1", undefined, "c12", "fm-c12s-02--")?.code).toBe(MATHS_FM02.code);
    // No prefix: the namespace-wide list exactly as before (newest first).
    expect(listFullMockSessions("student-1", "c12").map((s) => s.code)[0]).toBe(MATHS_FM02.code);
  });
});

describe("C12-RESUME-SCOPE-1 · the real Full Mock page", () => {
  it("★ (a) Chemistry FM-1 does NOT resume or grade an awaiting Maths FM-02 or Chemistry FM-02 sitting, and shows no banner for them", async () => {
    seed(MATHS_FM02.code, MATHS_FM02.name, MATHS_FM02.subject, MATHS_FM02.wid, "awaiting-upload");
    seed(CHEM_FM02.code, CHEM_FM02.name, CHEM_FM02.subject, CHEM_FM02.wid, "awaiting-upload");
    seed("FM-C12S-03-S1", "Mathematics (041) Full-Length Paper 3", "Maths", "fm-c12s-03--abc", "taking", 9);
    mountC12(pcOf("chemistry", 1));
    await settle();
    expect(gradeFullMockUpload).not.toHaveBeenCalled();
    expect(screen.queryByText(/is in progress/)).toBeNull();
    expect(screen.queryByText(/Mathematics \(041\) Full-Length Paper/)).toBeNull();
  });

  it("★ (b) Chemistry FM-1 still resumes ITS OWN awaiting FM-1 sitting (same job, resumeOnly)", async () => {
    seed(MATHS_FM02.code, MATHS_FM02.name, MATHS_FM02.subject, MATHS_FM02.wid, "awaiting-upload", 5);
    seed(CHEM_FM01.code, CHEM_FM01.name, CHEM_FM01.subject, CHEM_FM01.wid, "awaiting-upload", 1);
    mountC12(pcOf("chemistry", 1));
    await waitFor(() => expect(gradeFullMockUpload).toHaveBeenCalledTimes(1), { timeout: 8000 });
    const args = gradeFullMockUpload.mock.calls[0][0] as { paper: PersistedWorksheet; code: string; job: { resumeOnly?: boolean } };
    expect(args.code).toBe(CHEM_FM01.code);
    expect(args.paper.worksheetId).toBe(CHEM_FM01.wid);
    expect(args.job.resumeOnly).toBe(true);
  });

  it("★ (c) the Maths FM-02 page still resumes the Maths FM-02 sitting (it stays resumable on its own page)", async () => {
    seed(CHEM_FM01.code, CHEM_FM01.name, CHEM_FM01.subject, CHEM_FM01.wid, "awaiting-upload", 5);
    seed(MATHS_FM02.code, MATHS_FM02.name, MATHS_FM02.subject, MATHS_FM02.wid, "awaiting-upload", 1);
    mountC12(pcOf("standard", 2));
    await waitFor(() => expect(gradeFullMockUpload).toHaveBeenCalledTimes(1), { timeout: 8000 });
    const args = gradeFullMockUpload.mock.calls[0][0] as { paper: PersistedWorksheet; code: string };
    expect(args.code).toBe(MATHS_FM02.code);
    expect(args.paper.worksheetId).toBe(MATHS_FM02.wid);
  });

  it("CONTROL (e): Class 10 Full Mock resumes any of its own awaiting sittings exactly as before (no paper scoping)", async () => {
    window.localStorage.setItem(
      "lazytopper.fm.session.v1.student-1.FM-M-03",
      JSON.stringify({
        code: "FM-M-03", name: "Maths Mock 3", subject: "Maths", grade: "10", paper: paperOf("fm-stored-3", "Maths"),
        startedAt: 1, durationMs: 1, answers: {}, flags: [], currentQNumber: 1, focus: {}, phase: "awaiting-upload",
        objective: OBJ, updatedAt: 1, gradingJob: job("fm-stored-3"),
      }),
    );
    // A Class 12 sitting is never a Class 10 page's (namespace rule, unchanged).
    seed(MATHS_FM02.code, MATHS_FM02.name, MATHS_FM02.subject, MATHS_FM02.wid, "awaiting-upload", 9);
    mountC10();
    await waitFor(() => expect(gradeFullMockUpload).toHaveBeenCalledTimes(1), { timeout: 8000 });
    expect((gradeFullMockUpload.mock.calls[0][0] as { code: string }).code).toBe("FM-M-03");
  });
});
