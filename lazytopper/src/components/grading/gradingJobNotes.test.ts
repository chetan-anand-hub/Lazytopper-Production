/**
 * GRADING-SO-FAR-1 (owner ruling 12 Dec 2026 18:07 IST) — the expectation and leave-page lines, and WHICH surface shows
 * which. The leave-page line is true only where the server saves the result into the account (a record plan was sent):
 * the job store's `planKey` is that proof, and it survives a reload (a fresh store instance over the same tab storage).
 *   pnpm exec vitest run src/components/grading/gradingJobNotes.test.ts
 */
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  expectationLine,
  CHAPTER_TEST_EXPECTATION,
  FULL_MOCK_EXPECTATION,
  isClass12PaperKey,
  jobSavesToAccount,
  LEAVE_PAGE_NOTE,
  MARKS_AS_THEY_COME,
  SHORT_EXPECTATION,
} from "./gradingJobNotes";
import { sessionJobStore, type StoredGradingJob } from "../../ai/gradingJobs";

const rec = (planKey?: string, paperKey = "ws-1"): StoredGradingJob => ({
  v: 1,
  jobId: "a".repeat(40),
  idempotencyKey: "i".repeat(32),
  pollPath: `/api/grade-worksheet/jobs/${"a".repeat(40)}`,
  total: 3,
  submittedAt: 1_765_500_000_000,
  paperKey,
  ...(planKey ? { planKey } : {}),
});

afterEach(() => window.sessionStorage.clear());

describe("expectation copy", () => {
  it("Full Mock: 2–4 minutes, up to 8 for a long paper (LONG-PAPER-TIME-1 #2099 rescue wall)", () => {
    expect(expectationLine("full-mock")).toBe("Most full papers are marked in 2–4 minutes; a long one can take up to 8. You'll see each answer's marks as they come in.");
  });
  it("Chapter Test: 1–3 minutes", () => {
    expect(expectationLine("chapter-test")).toBe("This usually takes 1–3 minutes. You'll see each answer's marks as they come in.");
  });
  it("short sets: about a minute", () => {
    expect(expectationLine("short")).toBe("This usually takes about a minute. You'll see each answer's marks as they come in.");
  });
  it("unknown size: no time claimed", () => {
    expect(expectationLine("untimed")).toBe(MARKS_AS_THEY_COME);
    expect(expectationLine("untimed")).not.toMatch(/minute|second/);
  });
  it("absent → no line", () => {
    expect(expectationLine(null)).toBeNull();
    expect(expectationLine(undefined)).toBeNull();
  });
  it("the leave-page line is the owner's wording", () => {
    expect(LEAVE_PAGE_NOTE).toBe("You can close this page — your results will be saved and waiting for you.");
  });
});

describe("jobSavesToAccount — the leave-page line's proof", () => {
  it("true only for a job sent with a record plan; survives a reload (new store instance, same tab storage)", () => {
    const slot = "worksheet:ws-1";
    sessionJobStore(slot).write(rec("k".repeat(32)));
    expect(jobSavesToAccount(sessionJobStore(slot))).toBe(true); // a fresh instance = what a reloaded page builds
    sessionJobStore(slot).write(rec());
    expect(jobSavesToAccount(sessionJobStore(slot))).toBe(false);
    sessionJobStore(slot).clear();
    expect(jobSavesToAccount(sessionJobStore(slot))).toBe(false);
  });
  it("Class 12 papers NEVER get the line (no Home notice follows on dev/class12 yet); Class 10 ids unchanged", () => {
    const slot = "chapter-test:c12";
    for (const id of ["ct-c12s-rel-fn-01", "fm-c12a-mock-03", "fm-c12s-full-1", "CT-C12S-X"]) {
      expect(isClass12PaperKey(id)).toBe(true);
      sessionJobStore(slot).write(rec("k".repeat(32), id));
      expect(jobSavesToAccount(sessionJobStore(slot)), id).toBe(false);
    }
    for (const id of ["ws-1", "ct-maths-real-numbers-01", "fm-maths-mock-02", "ci:CI-M-01", "worksheet-c12-like-name"]) {
      expect(isClass12PaperKey(id), id).toBe(false);
      sessionJobStore(slot).write(rec("k".repeat(32), id));
      expect(jobSavesToAccount(sessionJobStore(slot)), id).toBe(true);
    }
  });
  it("never throws; no store → false", () => {
    expect(jobSavesToAccount(null)).toBe(false);
    expect(jobSavesToAccount({ read: () => { throw new Error("x"); }, write: () => {}, clear: () => {} })).toBe(false);
  });
});

/** Which surface shows which line — pinned at each host's <GradingJobRows …> call. */
describe("surfaces → lines", () => {
  const src = (p: string) => readFileSync(resolve(__dirname, "../..", p), "utf8");
  const call = (p: string, marker: string): string => {
    const s = src(p);
    const i = s.indexOf(marker);
    expect(i, `${p}: ${marker}`).toBeGreaterThan(-1);
    const start = s.lastIndexOf("<GradingJobRows", i);
    return s.slice(start, s.indexOf("/>", i) + 2);
  };
  const cases: Array<{ name: string; file: string; marker: string; expectation: string; saved: RegExp | null }> = [
    { name: "Full Mock", file: "pages/FullMockPage.tsx", marker: "progress={jobUi.progress}", expectation: "full-mock", saved: /savedToAccount=\{jobSavedToAccount\}/ },
    { name: "Chapter Test", file: "pages/ChapterTestPage.tsx", marker: "progress={jobUi.progress}", expectation: "chapter-test", saved: /savedToAccount=\{jobSavedToAccount\}/ },
    { name: "Worksheet", file: "components/worksheet/WorksheetGradePanel.tsx", marker: "progress={jobUi.progress}", expectation: "short", saved: /savedToAccount=\{wsSavesToAccount\}/ },
    { name: "Answer Checker (multi)", file: "pages/desktop/DesktopCheckImprovePage.tsx", marker: "progress={ciJob.progress}", expectation: "untimed", saved: /savedToAccount=\{ciJobSavedToAccount\}/ },
    { name: "Quick Practice", file: "pages/PracticePage.tsx", marker: "progress={qpJob.progress}", expectation: "short", saved: null },
    { name: "Quick Practice resume", file: "components/grading/QuickPracticeJobResume.tsx", marker: "progress={jobUi.progress}", expectation: "short", saved: null },
  ];
  for (const c of cases) {
    it(`${c.name}: expectation "${c.expectation}", leave-page line ${c.saved ? "only when the job saves to the account" : "NEVER (no record plan; tab-only job)"}`, () => {
      const jsx = call(c.file, c.marker);
      expect(jsx).toContain(`expectation="${c.expectation}"`);
      if (c.saved) expect(jsx).toMatch(c.saved);
      else expect(jsx).not.toContain("savedToAccount");
    });
  }
  it("Worksheet drops 'Please keep this page open.' only where the page may be closed", () => {
    const s = src("components/worksheet/WorksheetGradePanel.tsx");
    expect(s).toContain("const wsSavesToAccount = useMemo(() => !!jobUi.progress && jobSavesToAccount(jobStore), [jobUi.progress, jobStore]);");
    expect(s).toMatch(/jobUi\.progress && !jobUi\.interrupted && wsSavesToAccount\s*\?\s*"Reading each answer and marking it against the scheme\."\s*:\s*"Reading each answer and marking it against the scheme\. Please keep this page open\."/);
  });
  it("each host computes the saved flag once per progress update (useMemo), from its own job store", () => {
    expect(src("pages/FullMockPage.tsx")).toMatch(/const jobSavedToAccount = useMemo\(\s*\(\) => !!jobUi\.progress && !!activeMock && jobSavesToAccount\(fullMockJobStore\(sessionUid, activeMock\.code\)\),\s*\[jobUi\.progress, activeMock, sessionUid\],/);
    expect(src("pages/ChapterTestPage.tsx")).toContain("const jobSavedToAccount = useMemo(() => !!jobUi.progress && jobSavesToAccount(jobStore), [jobUi.progress, jobStore]);");
    expect(src("pages/desktop/DesktopCheckImprovePage.tsx")).toContain("const ciJobSavedToAccount = useMemo(() => !!ciJob.progress && jobSavesToAccount(ciJobStore), [ciJob.progress, ciJobStore]);");
  });
  it("copy constants are what the rows render", () => {
    expect(FULL_MOCK_EXPECTATION).toContain(MARKS_AS_THEY_COME);
    expect(CHAPTER_TEST_EXPECTATION).toContain(MARKS_AS_THEY_COME);
    expect(SHORT_EXPECTATION).toContain(MARKS_AS_THEY_COME);
  });
});
