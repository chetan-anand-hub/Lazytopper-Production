/**
 * GUARD — PHOTO-QUALITY-1 (owner ruling 12 Dec 2026): the "too blurry or small" page check is ON for the Class 12 Test Series
 * uploads only. Class 10 surfaces must never show it:
 *   - the Chapter Test / Full Mock upload panel and the several-page dialog show the original-photo tip ONLY when the host
 *     turned the check on, and render exactly as before without it;
 *   - the two shared runner pages pass the option ONLY behind `pc ?` (usePaperClass(): null on every Class 10 route);
 *   - no other upload host (Worksheet, Answer Checker, QR phone page, desktop Answer Checker, tutor, one-photo dialog) passes it.
 *
 *   pnpm exec vitest run --maxWorkers=1 src/components/upload/photoQuality.class10.guard.test.tsx
 */
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

vi.mock("../../context/AuthContext", async (orig) => ({ ...(await orig<object>()), useAuth: () => ({ user: null, loading: false }) }));
import { render, screen } from "@testing-library/react";
import ChapterTestUploadPanel from "../chaptertest/ChapterTestUploadPanel";
import MissingPagesDialog from "../grading/MissingPagesDialog";
import { PHOTO_ORIGINAL_TIP } from "../../services/photoQuality";
import { interruptedBoxLine } from "../../lib/missingPage";

const ROOT = resolve(__dirname, "../../..");
const src = (p: string) => readFileSync(resolve(ROOT, p), "utf8");

const panelProps = {
  name: "Quadratic Equations · Test #4",
  code: "CT-M-QE-04",
  objective: { awarded: 1, total: 6 },
  grading: false,
  error: null,
  isSignedIn: true,
  onGrade: () => {},
  onSkip: () => {},
};

describe("PHOTO-QUALITY-1 · Class 10 never shows the photo check", () => {
  it("★ the Chapter Test / Full Mock panel without the option: no tip, and the same markup as before", () => {
    const { container } = render(<ChapterTestUploadPanel {...panelProps} />);
    expect(screen.queryByTestId("photo-original-tip")).toBeNull();
    expect(container.textContent).not.toContain("WhatsApp");
    expect(container.querySelector('[data-testid^="page-quality"]')).toBeNull();
  });

  it("the same panel WITH the option (Class 12) shows the original-photo tip", () => {
    render(<ChapterTestUploadPanel {...panelProps} photoQuality={{ check: () => { throw new Error("unused"); } }} />);
    expect(screen.getByTestId("photo-original-tip").textContent).toBe(PHOTO_ORIGINAL_TIP);
    expect(PHOTO_ORIGINAL_TIP).toContain("original photo");
  });

  it("the several-page dialog shows the tip only with the option", () => {
    const base = { lines: [interruptedBoxLine([6, 7])], maxPages: 8, busy: false, error: null, onSubmit: () => {}, onClose: () => {} };
    const { unmount } = render(<MissingPagesDialog {...base} />);
    expect(screen.queryByTestId("photo-original-tip")).toBeNull();
    unmount();
    render(<MissingPagesDialog {...base} trayOptions={{ quality: { check: () => { throw new Error("unused"); } } }} />);
    expect(screen.getByTestId("photo-original-tip").textContent).toBe(PHOTO_ORIGINAL_TIP);
  });

  it("★ the shared runner pages pass the option ONLY behind the Class 12 paper context (`pc ?`)", () => {
    for (const page of ["src/pages/ChapterTestPage.tsx", "src/pages/FullMockPage.tsx"]) {
      const text = src(page);
      expect(text).toMatch(/const pc = usePaperClass\(\);/);
      const uses = text.split("\n").filter((l) => l.includes("C12_PHOTO_QUALITY") && !l.trim().startsWith("import"));
      expect(uses).toHaveLength(2);
      for (const l of uses) expect(l.trim()).toMatch(/^\{\.\.\.\(pc \? \{ (photoQuality|trayOptions: \{ quality): C12_PHOTO_QUALITY/);
    }
  });

  it("C12-GRADER-CONSENSUS-1: the panel sends pageQuality only with the option on and a tray-photo sheet; the grade services forward it only when non-empty", () => {
    const panel = src("src/components/chaptertest/ChapterTestUploadPanel.tsx");
    expect(panel).toContain("const flagged = photoQuality && fromTrayPhotos ? tray.qualitySummary().pageQuality : [];");
    expect(panel).toContain("...(flagged.length > 0 ? { pageQuality: flagged } : {})");
    for (const svc of ["src/services/fullMockGradeService.ts", "src/services/chapterTestGradeService.ts"]) {
      expect(src(svc), svc).toContain("...(upload.pageQuality && upload.pageQuality.length > 0 ? { pageQuality: upload.pageQuality } : {}),");
    }
    for (const host of ["src/components/worksheet/WorksheetGradePanel.tsx", "src/components/question/SolutionChecker.tsx", "src/pages/desktop/DesktopCheckImprovePage.tsx"]) {
      expect(src(host), host).not.toMatch(/pageQuality/);
    }
  });

  it("no other upload host turns the check on", () => {
    for (const host of [
      "src/components/worksheet/WorksheetGradePanel.tsx",
      "src/components/question/SolutionChecker.tsx",
      "src/pages/QrAnswerUploadPage.tsx",
      "src/pages/desktop/DesktopCheckImprovePage.tsx",
      "src/pages/tutor/TutorPage.tsx",
      "src/components/results/MissingPageDialog.tsx",
    ]) {
      const text = src(host);
      expect(text, host).not.toMatch(/photoQuality|PHOTO_QUALITY|measurePhotoQuality|\bquality:\s*\{/);
    }
  });
});
