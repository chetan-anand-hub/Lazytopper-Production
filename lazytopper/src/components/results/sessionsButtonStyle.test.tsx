// SESSIONS-PICKER-1 - ONE raised green "sessions" key for every history control (owner ask, 9 Dec
// 2026: "give it a color and 3d design so that students dont miss it").
//
// Pins: the shared stylesheet carries the 3D look (gradient + bottom edge + pressed state), a visible
// focus ring, a >=44px tap target, readable count / awaiting badge, and reduced-motion; the Quick
// Practice control renders with it; and every surface's control uses it (Worksheet, Quick Practice,
// Full Mock, Answer Checker, the Practice hub, and - SESSIONS-PICKER-2 - Chapter Test).

import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, fireEvent } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SESSIONS_BTN, SESSIONS_BTN_CSS } from "./sessionsButtonStyle";

const qp = vi.hoisted(() => ({ papers: [] as unknown[] }));
vi.mock("../../services/quickPracticePaperStore", () => ({ listQuickPracticePapers: async () => qp.papers }));
vi.mock("../../services/progressStore", () => ({
  getSurfaceHistory: (surface: string, uid: string) => (surface === "quick-practice" && uid === "u1" ? [{}, {}, {}] : []),
}));

import QuickPracticeHistoryButton from "../practice/QuickPracticeHistoryButton";

afterEach(cleanup);

/** One CSS rule's body (first match), whitespace collapsed. */
function rule(selector: string): string {
  const i = SESSIONS_BTN_CSS.indexOf(`${selector} {`);
  if (i < 0) return "";
  const body = SESSIONS_BTN_CSS.slice(i + selector.length + 2, SESSIONS_BTN_CSS.indexOf("}", i));
  return body.replace(/\s+/g, " ");
}

describe("the shared stylesheet", () => {
  it("the class name is lt-sesbtn", () => {
    expect(SESSIONS_BTN).toBe("lt-sesbtn");
  });
  it("coloured + raised: a green gradient and a darker bottom edge", () => {
    const base = rule(".lt-sesbtn");
    expect(base).toMatch(/background: linear-gradient\(180deg, hsl\(152, 55%, 33%\) 0%, hsl\(155, 64%, 26%\) 100%\)/);
    expect(base).toMatch(/0 4px 0 hsl\(157, 70%, 18%\)/);
    expect(base).toMatch(/color: #fff/);
  });
  it("pressed state sinks onto the edge", () => {
    expect(rule(".lt-sesbtn:active")).toMatch(/transform: translateY\(4px\)/);
  });
  it("a visible focus ring for keyboard users", () => {
    expect(rule(".lt-sesbtn:focus-visible")).toMatch(/outline: 3px solid/);
  });
  it("a 44px minimum tap target", () => {
    expect(rule(".lt-sesbtn")).toMatch(/min-height: 44px/);
  });
  it("count and the 'N awaiting' badge stay readable on the green (white badge, navy text)", () => {
    expect(rule(".lt-sesbtn .lt-sesbtn__await")).toMatch(/background: #fff/);
    expect(rule(".lt-sesbtn .lt-sesbtn__await")).toMatch(/color: hsl\(222/);
    expect(rule(".lt-sesbtn .lt-sesbtn__cnt")).toMatch(/color: rgba\(255, 255, 255, 0\.9\)/);
  });
  it("prefers-reduced-motion: no transition, no movement", () => {
    const at = SESSIONS_BTN_CSS.indexOf("@media (prefers-reduced-motion: reduce)");
    expect(at).toBeGreaterThan(0);
    const block = SESSIONS_BTN_CSS.slice(at);
    expect(block).toMatch(/\.lt-sesbtn \{ transition: none; \}/);
    expect(block).toMatch(/\.lt-sesbtn:hover, \.lt-sesbtn:active \{ transform: none; \}/);
  });
});

describe("<QuickPracticeHistoryButton> wears it", () => {
  it("class, count and awaiting badge", async () => {
    qp.papers = [{}, {}];
    const onOpen = vi.fn();
    render(<QuickPracticeHistoryButton user={{ uid: "u1" } as never} onOpen={onOpen} />);
    const btn = screen.getByTestId("qp-history-button");
    expect(btn.className.split(" ")).toEqual(expect.arrayContaining(["lt-qphb", "lt-sesbtn"]));
    expect(btn.querySelector(".lt-sesbtn__cnt")?.textContent).toBe("· 3");
    await waitFor(() => expect(btn.querySelector(".lt-sesbtn__await")?.textContent).toBe("2 awaiting"));
    expect(btn.querySelector(".lt-sesbtn__caret")?.getAttribute("aria-hidden")).toBe("true");
    // its own <style> carries the shared sheet (the page has no other copy)
    expect(document.querySelector("style")?.textContent).toContain(".lt-sesbtn:active");
    fireEvent.click(btn);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
  it("CONTROL: signed out -> no button at all", () => {
    render(<QuickPracticeHistoryButton user={null} onOpen={() => {}} />);
    expect(screen.queryByTestId("qp-history-button")).toBeNull();
  });
});

describe("every surface's history control uses the shared key", () => {
  const src = (rel: string) =>
    readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", rel), "utf8");
  const HOSTS: Array<[string, string, RegExp]> = [
    ["Worksheet", "components/worksheet/WorksheetGenerator.tsx", /className=\{`lt-ws__histbtn \$\{SESSIONS_BTN\}`\}/],
    ["Quick Practice", "components/practice/QuickPracticeHistoryButton.tsx", /className=\{`lt-qphb \$\{SESSIONS_BTN\}`\}/],
    ["Full Mock", "pages/FullMockPage.tsx", /className="lt-fm__hctl lt-sesbtn"/],
    ["Answer Checker", "pages/desktop/DesktopCheckImprovePage.tsx", /className=\{SESSIONS_BTN\} data-testid="ci-history-button"/],
    ["Practice hub", "pages/desktop/DesktopPracticePage.tsx", /className=\{`lt-hub-sesbtn \$\{SESSIONS_BTN\}`\}/],
    ["Chapter Test", "components/chaptertest/ChapterTestResultsPanel.tsx", /className=\{`lt-ctr__btn \$\{SESSIONS_BTN\}`\}/],
    ["Important Questions", "components/importantQuestions/IqResultsButton.tsx", /className=\{`lt-iqrb \$\{SESSIONS_BTN\}`\}/],
    // ME-RESULTS-1 - Me / Progress "My results" (every surface's results in one place).
    ["Me / Progress", "components/meResults/MeResultsEntry.tsx", /className=\{`lt-mer__btn \$\{SESSIONS_BTN\}`\}/],
  ];
  for (const [name, file, re] of HOSTS) {
    it(`${name}: the control carries the class`, () => {
      expect(src(file)).toMatch(re);
    });
  }
  it("★ LOCK-STEP: every host carries the canonical sheet byte-for-byte (copied, not imported - PERF-3)", () => {
    const copy = "const SESSIONS_BTN_CSS = `" + SESSIONS_BTN_CSS + "`;";
    for (const file of [
      "components/worksheet/WorksheetGenerator.tsx",
      "components/practice/QuickPracticeHistoryButton.tsx",
      "components/fullmock/fullMockStyles.ts",
      "pages/desktop/DesktopCheckImprovePage.tsx",
      "pages/desktop/DesktopPracticePage.tsx",
      "components/chaptertest/ChapterTestResultsPanel.tsx",
      "components/importantQuestions/IqResultsButton.tsx",
      "components/meResults/MeResultsEntry.tsx",
    ]) {
      const text = src(file);
      expect(text.includes(copy), `${file}: its SESSIONS_BTN_CSS copy differs from sessionsButtonStyle.ts`).toBe(true);
      expect(text, `${file} must not import the canonical module (a shared chunk name in the entry)`).not.toMatch(
        /from "[./]+(components\/)?results\/sessionsButtonStyle"/,
      );
    }
  });
  it("CONTROL: the lock-step matcher fires on a one-character drift", () => {
    const drifted = "const SESSIONS_BTN_CSS = `" + SESSIONS_BTN_CSS.replace("min-height: 44px", "min-height: 40px") + "`;";
    expect(src("components/practice/QuickPracticeHistoryButton.tsx").includes(drifted)).toBe(false);
  });
  it("each host injects the shared sheet (Full Mock through its FM_CSS)", () => {
    expect(src("components/worksheet/WorksheetGenerator.tsx")).toContain("${SESSIONS_BTN_CSS}");
    expect(src("components/practice/QuickPracticeHistoryButton.tsx")).toContain("${SESSIONS_BTN_CSS}");
    expect(src("components/fullmock/fullMockStyles.ts")).toContain("${SESSIONS_BTN_CSS}");
    expect(src("pages/desktop/DesktopCheckImprovePage.tsx")).toContain("<style>{SESSIONS_BTN_CSS}</style>");
    expect(src("pages/desktop/DesktopPracticePage.tsx")).toContain("${SESSIONS_BTN_CSS}");
  });
  it("SESSIONS-PICKER-2: every control reads 'My results' (owner ruling), none the old names", () => {
    const LABELS: Array<[string, RegExp]> = [
      ["components/worksheet/WorksheetGenerator.tsx", /<span className="lt-ws__histmain">My results<\/span>/],
      ["components/practice/QuickPracticeHistoryButton.tsx", /<span className="lt-qphb__main">My results<\/span>/],
      ["pages/FullMockPage.tsx", /<span>My results<\/span>/],
      ["pages/desktop/DesktopCheckImprovePage.tsx", /My results · \{ciRecordsLoading/],
      ["pages/desktop/DesktopPracticePage.tsx", /<span>My results<\/span>/],
      ["components/chaptertest/ChapterTestResultsPanel.tsx", /<span>My results<\/span>/],
      ["components/importantQuestions/IqResultsButton.tsx", /<span>My results<\/span>/],
      ["components/meResults/MeResultsEntry.tsx", /<span>My results<\/span>/],
    ];
    for (const [file, re] of LABELS) {
      const text = src(file);
      expect(text, file).toMatch(re);
      expect(text, file).not.toMatch(/>\s*Your (sessions|worksheets|mocks|papers)\b/);
    }
  });
  it("the old flat looks are gone (no competing base rule)", () => {
    expect(src("components/fullmock/fullMockStyles.ts")).not.toMatch(/\.lt-fm__hctl \{ display: inline-flex/);
    expect(src("components/worksheet/WorksheetGenerator.tsx")).not.toMatch(/\.lt-ws__histbtn \{\s*flex-shrink: 0; display: inline-flex/);
    expect(src("components/practice/QuickPracticeHistoryButton.tsx")).not.toMatch(/background: #fff; border: 1px solid/);
  });
});
