// FM-CUSTOM-1 (owner request + rulings 9 Dec 2026) — the Full Mock page's two options: "Full syllabus (board pattern)" (today's
// paper, unchanged) and "Choose chapters" (>= 3 chapters of one subject, still the 80-mark A-E paper). Flows at a 360px phone and a
// 1280px desktop; the trial account's existing limits; the kill switch; never on a Test Series paper.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import type { PersistedWorksheet } from "../services/worksheetSessionStore";
import { setMatchMediaMatches } from "../test/setup";

const sub = vi.hoisted(() => ({ tier: "premium" as "trial" | "premium" }));
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "student-1", isLocalSession: false, email: "s@x.com" }, loading: false }),
}));
vi.mock("../hooks/useSubscription", () => ({
  useSubscription: () => ({
    tier: sub.tier, isPremium: true, isTrialActive: sub.tier === "trial", isTrialExpired: false, daysLeftInTrial: sub.tier === "trial" ? 2 : 0,
    status: { tier: sub.tier, plan: sub.tier === "premium" ? "pass_till_boards" : "trial_7day" }, hydrated: true, startTrial: () => {}, upgradeToPremium: () => {},
  }),
}));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../services/packs", async (orig) => {
  const actual = await orig<typeof import("../services/packs")>();
  return { ...actual, fetchMyPacks: async () => ({ packs: [], licensee: { name: "", email: "" }, boardPassCredit: null }) };
});
vi.mock("../components/usage/useFairUse", () => ({
  useFairUse: () => ({
    limit: null, clearLimit: () => {}, noteGraded: () => {}, handleRefusal: async () => false,
    blockPaperStart: () => false, planGrade: () => ({ action: "go" }), showLimit: () => {},
  }),
}));
const records = vi.hoisted(() => ({ list: [] as unknown[] }));
vi.mock("../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/sessionRecords")>();
  return { ...actual, getSessionRecordsFromCloud: async () => records.list, getSessionPerQuestion: async () => null };
});
const writes = vi.hoisted(() => ({ calls: [] as Array<{ paper: PersistedWorksheet; code: string }> }));
vi.mock("../services/fullMockGradeService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/fullMockGradeService")>();
  return {
    ...actual,
    writeFullMockPartialRecord: vi.fn(async (args: { paper: PersistedWorksheet; code: string }) => {
      writes.calls.push(args);
      return args.code;
    }),
  };
});

import FullMockPage from "./FullMockPage";
import { buildFullMockSessionRecord } from "../services/sessionRecords";
import { resetTestSeriesOwnershipForTests } from "../components/testSeries/testSeriesOwnership";
import { resetOwnedPacksCache } from "../components/packs/useOwnedPacks";
import { customPaperOfWorksheetId, isCustomPaperRecord } from "../lib/fullmock/customPaper";
import { fullTestScores, isFullyGradedFullPaper } from "../lib/fullmock/boardEstimate";
import { FM_CSS } from "../components/fullmock/fullMockStyles";
import { seriesChapterWorksheetId } from "../lib/testSeries/testSeries";

const loc = { search: "", pathname: "" };
function LocationProbe() {
  const l = useLocation();
  loc.search = l.search;
  loc.pathname = l.pathname;
  return null;
}
function mount(entry: string) {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <LocationProbe />
      <Routes>
        <Route path="/full-mock/:grade/:subject" element={<FullMockPage />} />
      </Routes>
    </MemoryRouter>,
  );
}
const T = { timeout: 60000 };
const ONE_MOCK = [
  { id: "FM-M-01", surface: "full-mock", subject: "maths", status: "graded", title: "Maths · Mock #1", gradedAt: Date.parse("2026-11-20T10:00:00+05:30"), worksheetId: "fm-a", marksAwarded: 40, marksTotal: 80 },
];

function setWidth(px: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: px });
  setMatchMediaMatches(px >= 1024);
}

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.clear();
  sub.tier = "premium";
  records.list = [...ONE_MOCK];
  writes.calls = [];
  resetTestSeriesOwnershipForTests();
  resetOwnedPacksCache();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ enforced: false }), { status: 200 })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe.each([360, 1280])("FM-CUSTOM-1 · Full Mock page at %ipx", (width) => {
  it("both options are offered (side by side; stacked by CSS below 380px); Full syllabus is today's paper (unit-marks legend, 'Maths · Mock #2'), no picker", async () => {
    setWidth(width);
    mount("/full-mock/10/Maths");
    const modes = await screen.findByTestId("fm-modes", {}, T);
    expect(within(modes).getByTestId("fm-mode-full").getAttribute("aria-pressed")).toBe("true");
    expect(within(modes).getByTestId("fm-mode-custom").getAttribute("aria-pressed")).toBe("false");
    expect(modes.textContent).toContain("Full syllabus (board pattern)");
    expect(modes.textContent).toContain("Choose chapters");
    await waitFor(() => expect(screen.getByTestId("fm-title").textContent).toBe("Maths · Mock #2"), T);
    await screen.findByText(/Marks per unit/, {}, T);
    expect(screen.queryByTestId("fm-custom-picker")).toBeNull();
    expect(screen.queryByTestId("fm-custom-legend")).toBeNull();
  }, 300000);

  it("Choose chapters: pick 3 Maths chapters -> an 80-mark A-E paper from those chapters only, named 'Maths · Custom #1 · 3 chapters' (its own counter); its record is in the trend (marked), never the estimate", async () => {
    setWidth(width);
    mount("/full-mock/10/Maths");
    fireEvent.click(await screen.findByTestId("fm-mode-custom", {}, T));
    await screen.findByTestId("fm-custom-picker", {}, T);
    expect(loc.search).toContain("mode=custom");
    const build = screen.getByTestId("fm-custom-build") as HTMLButtonElement;
    fireEvent.click(screen.getByTestId("fm-custom-ch-polynomials"));
    fireEvent.click(screen.getByTestId("fm-custom-ch-triangles"));
    expect(screen.getByTestId("fm-custom-status").textContent).toBe("2 chosen · choose at least 3");
    expect(build.disabled).toBe(true);
    fireEvent.click(screen.getByTestId("fm-custom-ch-statistics"));
    await waitFor(() => expect(screen.getByTestId("fm-custom-status").textContent).toBe("3 chosen · a full 80-mark paper is ready"), T);
    expect(screen.queryByTestId("fm-custom-short")).toBeNull();
    expect(build.disabled).toBe(false);
    fireEvent.click(build);
    await waitFor(() => expect(loc.search).toMatch(/ch=[0-9a-c]{3}/), T);
    await waitFor(() => expect(screen.getByTestId("fm-title").textContent).toBe("Maths · Custom #1 · 3 chapters"), T);
    const legend = await screen.findByTestId("fm-custom-legend", {}, T);
    expect(legend.textContent).toContain("Custom: 3 chapters");
    for (const name of ["Polynomials", "Triangles", "Statistics"]) expect(legend.textContent).toContain(name);
    expect(screen.queryByText(/Marks per unit/)).toBeNull();
    expect(document.body.textContent).toMatch(/80\s*marks/);

    fireEvent.click(screen.getByRole("button", { name: /Start the mock/ }));
    await waitFor(() => expect(document.querySelector(".lt-ct__exit")).not.toBeNull());
    fireEvent.click(screen.getAllByRole("button", { name: /Submit & exit →/ })[0]);
    fireEvent.click(await screen.findByRole("button", { name: /Submit now →/ }));
    await waitFor(() => expect(writes.calls.length).toBe(1), { timeout: 30000 });
    const { paper, code } = writes.calls[0];
    expect(code).toBe("FM-M-02");
    expect(paper.totalMarks).toBe(80);
    expect(paper.questions.length).toBe(38);
    expect(customPaperOfWorksheetId(paper.worksheetId)?.chapters).toEqual(["polynomials", "triangles", "statistics"]);
    for (const q of paper.questions) expect(["polynomials", "triangles", "statistics"]).toContain(q.topicKey);
    const rec = buildFullMockSessionRecord({ paper, code, subject: "maths", response: { ok: true, results: [], gradedCount: 38, pendingCount: 0, gradedMarksAwarded: 60, gradedMarksTotal: 80 } as never, uid: "student-1" });
    expect(rec.title).toBe("Maths · Custom #1 · 3 chapters");
    expect(isCustomPaperRecord(rec)).toBe(true);
    expect(rec.status).toBe("graded");
    expect(isFullyGradedFullPaper(rec)).toBe(false);
    expect(fullTestScores([...ONE_MOCK, rec], "maths", { includeCustom: true }).map((x) => x.custom ?? null)).toEqual([null, "Custom: 3 chapters"]);
  }, 300000);
});

describe("FM-CUSTOM-1 · picker details", () => {
  it("Science works the same; the subject switch keeps custom mode; Full syllabus instead returns to today's paper", async () => {
    mount("/full-mock/10/Maths?mode=custom");
    await screen.findByTestId("fm-custom-picker", {}, T);
    fireEvent.click(screen.getByTestId("fm-custom-subject-Science"));
    await waitFor(() => expect(loc.pathname).toBe("/full-mock/10/Science"));
    expect(loc.search).toContain("mode=custom");
    await screen.findByTestId("fm-custom-ch-electricity", {}, T);
    expect(screen.queryByTestId("fm-custom-ch-polynomials")).toBeNull();
    for (const ch of ["electricity", "heredity", "life-processes", "our-environment"]) fireEvent.click(screen.getByTestId(`fm-custom-ch-${ch}`));
    await waitFor(() => expect((screen.getByTestId("fm-custom-build") as HTMLButtonElement).disabled).toBe(false), T);
    fireEvent.click(screen.getByTestId("fm-custom-build"));
    await waitFor(() => expect(screen.getByTestId("fm-title").textContent).toBe("Science · Custom #1 · 4 chapters"), T);
    // Change chapters reopens the picker with the same four ticked
    fireEvent.click(screen.getByTestId("fm-custom-change"));
    await screen.findByTestId("fm-custom-picker", {}, T);
    expect((screen.getByTestId("fm-custom-ch-heredity") as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByTestId("fm-custom-full"));
    await waitFor(() => expect(loc.search).not.toContain("mode=custom"));
    await screen.findByText(/Marks per unit/, {}, T);
  }, 300000);

  it("a bad chapter code in the URL opens the picker (never a broken paper)", async () => {
    mount("/full-mock/10/Maths?mode=custom&ch=021");
    await screen.findByTestId("fm-custom-picker", {}, T);
  }, 300000);

  it("TRIAL with its one test taken: a custom paper meets the SAME start wall as any non-series mock (existing trial limits)", async () => {
    sub.tier = "trial";
    // the one free test is a Test Series paper sitting (seriesAccess.countTestsTaken)
    records.list = [...ONE_MOCK, { ...ONE_MOCK[0], id: "CT-M-RN-01", surface: "chapter-test", worksheetId: seriesChapterWorksheetId("ct-old", "real-numbers", 1), gradedAt: Date.parse("2026-11-25T10:00:00+05:30") }];
    mount("/full-mock/10/Maths?mode=custom&ch=016");
    await waitFor(() => expect(screen.getByTestId("fm-title").textContent).toBe("Maths · Custom #1 · 3 chapters"), T);
    fireEvent.click(screen.getByRole("button", { name: /Start the mock/ }));
    await screen.findByTestId("series-start-wall", {}, T);
    expect(writes.calls.length).toBe(0);
  }, 300000);

  it("never on a Test Series paper (?paper=2): no options, the series paper as before", async () => {
    mount("/full-mock/10/Maths?paper=2&mode=custom&ch=016");
    await waitFor(() => expect(screen.getByTestId("fm-title").textContent).toBe("Maths · Full-Length Test 2"), T);
    expect(screen.queryByTestId("fm-modes")).toBeNull();
    expect(screen.queryByTestId("fm-custom-legend")).toBeNull();
  }, 300000);

  it("kill switch VITE_FM_CUSTOM_DISABLED: no options and ?mode=custom is ignored - today's full-syllabus paper", async () => {
    vi.stubEnv("VITE_FM_CUSTOM_DISABLED", "1");
    mount("/full-mock/10/Maths?mode=custom&ch=016");
    await waitFor(() => expect(screen.getByTestId("fm-title").textContent).toBe("Maths · Mock #2"), T);
    await screen.findByText(/Marks per unit/, {}, T);
    expect(screen.queryByTestId("fm-modes")).toBeNull();
    expect(screen.queryByTestId("fm-custom-picker")).toBeNull();
  }, 300000);

  it("layout is CSS-only: the options stack and the checklist is one column on a phone, two columns from 640px", () => {
    expect(FM_CSS).toContain(".lt-fmc__list { border: 0; padding: 0; margin: 0 0 10px; display: grid; grid-template-columns: 1fr;");
    expect(FM_CSS).toMatch(/@media \(min-width: 640px\) \{\s*\.lt-fmc__list \{ grid-template-columns: 1fr 1fr; \}/);
    expect(FM_CSS).toMatch(/@media \(max-width: 380px\) \{\s*\.lt-fm__modes \{ grid-template-columns: 1fr; \}/);
  });
});
