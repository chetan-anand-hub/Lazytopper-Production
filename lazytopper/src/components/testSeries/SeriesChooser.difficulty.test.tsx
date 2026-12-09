// TS-DIFF-2 (owner, 9 Dec 2026: "Test Series papers everywhere") - the Practice hub chooser shows each paper's Easier / Standard /
// Harder label and the All / Easier / Standard / Harder filter on BOTH tabs, from the REAL committed paperDifficulty.json, for every
// account (a Board Pass holder included). The kill switch restores today's chooser exactly. The fresh options are never labelled.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, act, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string; isLocalSession: boolean } }));
const sub = vi.hoisted(() => ({ paid: false }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => ({
    hydrated: true,
    status: sub.paid ? { tier: "premium", plan: "pass_till_boards" } : { tier: "free", plan: null },
    isPremium: sub.paid,
  }),
}));
vi.mock("../../services/sessionRecords", () => ({ getSessionRecordsFromCloud: async () => [] }));
vi.mock("./testSeriesOwnership", () => ({ useTestSeriesOwnership: () => ({ owns: false, status: null, phase: "ready", retry: () => {} }) }));

import SeriesChooser from "./SeriesChooser";
import { DIFFICULTY_EXPLAINER, type PaperDifficultyMap } from "../../lib/testSeries/paperDifficulty";
import difficultyJson from "../../lib/testSeries/paperDifficulty.json";
import { chapterPaperCode, fullMockSeriesHref, seriesChapters, seriesFullMocks } from "../../lib/testSeries/testSeries";
import { withReturnTo } from "../../lib/testSeries/seriesNav";

const MAP = difficultyJson as unknown as PaperDifficultyMap;

function Probe() {
  const loc = useLocation();
  return <div data-testid="probe" data-url={`${loc.pathname}${loc.search}`} />;
}
async function mount() {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={["/practice-hub"]}>
        <Routes>
          <Route path="/practice-hub" element={<SeriesChooser open onClose={() => {}} />} />
          <Route path="*" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    );
  });
}
const tileLabels = (container: HTMLElement) => within(container).getAllByRole("button").map((b) => within(b).queryByTestId("ts-tile-diff")?.textContent ?? null);
const tileNumbers = (container: HTMLElement) => within(container).getAllByRole("button").map((b) => Number(b.querySelector(".lt-tsc-tile__n")?.textContent));

beforeEach(() => {
  auth.user = { uid: "bp1", isLocalSession: false };
  sub.paid = true; // the owner's case: a Board Pass holder reaches the Test Series through this chooser
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("TS-DIFF-2 SeriesChooser - chapter papers", () => {
  it("every paper tile of every chapter carries its JSON label (Standard included); the explainer shows", async () => {
    await mount();
    await screen.findByTestId("ts-ch-diff-filter");
    expect(screen.getByTestId("ts-diff-note").textContent).toBe(DIFFICULTY_EXPLAINER);
    for (const subject of ["Maths", "Science"] as const) {
      fireEvent.click(screen.getByTestId(`ts-subject-${subject}`));
      for (const t of seriesChapters().filter((c) => c.subject === subject)) {
        fireEvent.click(screen.getByTestId(`ts-chapter-${t.topicKey}`));
        const want = [1, 2, 3, 4, 5].map((k) => MAP[`TS-${chapterPaperCode(t.baseCode, k)}`].label);
        expect(tileLabels(screen.getByTestId("ts-papers")), t.code).toEqual(want);
        expect(screen.getByTestId("ts-paper-1").getAttribute("aria-label")).toContain(`, ${want[0]}, `);
      }
    }
  });

  it("the filter narrows the tiles, the CTA follows; a chapter with no paper of that label keeps all five and says so", async () => {
    await mount();
    await screen.findByTestId("ts-ch-diff-filter");
    const group = screen.getByRole("group", { name: "Filter chapter papers by difficulty" });
    expect(within(group).getAllByRole("button").map((b) => b.textContent)).toEqual(["All", "Easier", "Standard", "Harder"]);
    let sawNone = false;
    for (const t of seriesChapters().filter((c) => c.subject === "Maths")) {
      fireEvent.click(screen.getByTestId(`ts-chapter-${t.topicKey}`));
      for (const label of ["Easier", "Standard", "Harder"] as const) {
        fireEvent.click(screen.getByTestId(`ts-ch-diff-${label}`));
        const want = [1, 2, 3, 4, 5].filter((k) => MAP[`TS-${chapterPaperCode(t.baseCode, k)}`].label === label);
        if (want.length) {
          expect(tileNumbers(screen.getByTestId("ts-papers")), `${t.code} ${label}`).toEqual(want);
          expect(screen.queryByTestId("ts-ch-diff-none")).toBeNull();
          expect(screen.getByTestId("ts-go").textContent).toContain(`Paper ${want[0]}`);
        } else {
          sawNone = true;
          expect(tileNumbers(screen.getByTestId("ts-papers"))).toEqual([1, 2, 3, 4, 5]);
          expect(screen.getByTestId("ts-ch-diff-none").textContent).toContain(`labelled ${label}`);
        }
      }
      fireEvent.click(screen.getByTestId("ts-ch-diff-all"));
      expect(tileNumbers(screen.getByTestId("ts-papers"))).toEqual([1, 2, 3, 4, 5]);
    }
    expect(sawNone, "Maths ch.11 is flat (all Standard): its Easier filter must say so").toBe(true);
  });
});

describe("TS-DIFF-2 SeriesChooser - full-length papers", () => {
  it("every tile carries its label; the filter narrows to exactly that label and the CTA opens a matching paper", async () => {
    await mount();
    fireEvent.click(screen.getByTestId("ts-tab-full"));
    await screen.findByTestId("ts-full-diff-filter");
    const fulls = screen.getByTestId("ts-fulls");
    const maths = seriesFullMocks().filter((m) => m.subject === "Maths");
    expect(within(fulls).getAllByTestId("ts-tile-diff").map((e) => e.textContent)).toEqual(maths.map((m) => MAP[`TS-${m.code}`].label));
    for (const label of ["Easier", "Standard", "Harder"] as const) {
      fireEvent.click(screen.getByTestId(`ts-full-diff-${label}`));
      const want = maths.filter((m) => MAP[`TS-${m.code}`].label === label);
      const shown = within(fulls).getAllByTestId(/^ts-mock-\d+$/);
      expect(shown.map((b) => Number(b.getAttribute("data-testid")!.slice(8)))).toEqual(want.map((m) => m.n));
      expect(screen.getByTestId("ts-go").textContent).toContain(`Full-Length Test ${want[0].n} `);
    }
    fireEvent.click(screen.getByTestId("ts-full-diff-Harder"));
    const want = maths.filter((m) => MAP[`TS-${m.code}`].label === "Harder");
    fireEvent.click(screen.getByTestId("ts-go"));
    expect((await screen.findByTestId("probe")).getAttribute("data-url")).toBe(withReturnTo(fullMockSeriesHref("Maths", want[0].n), "/practice-hub"));
  });

  it("switching subject resets the filters", async () => {
    await mount();
    fireEvent.click(screen.getByTestId("ts-tab-full"));
    fireEvent.click(await screen.findByTestId("ts-full-diff-Easier"));
    fireEvent.click(screen.getByTestId("ts-subject-Science"));
    expect(screen.getByTestId("ts-full-diff-all").getAttribute("aria-pressed")).toBe("true");
    expect(within(screen.getByTestId("ts-fulls")).getAllByTestId(/^ts-mock-\d+$/)).toHaveLength(seriesFullMocks().filter((m) => m.subject === "Science").length);
  });
});

describe("TS-DIFF-2 SeriesChooser - kill switch", () => {
  it("VITE_TS_DIFFICULTY_DISABLED: no label, no filter, no explainer on either tab", async () => {
    vi.stubEnv("VITE_TS_DIFFICULTY_DISABLED", "1");
    await mount();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });
    expect(screen.queryByTestId("ts-ch-diff-filter")).toBeNull();
    expect(screen.queryByTestId("ts-diff-note")).toBeNull();
    expect(screen.queryAllByTestId("ts-tile-diff")).toHaveLength(0);
    fireEvent.click(screen.getByTestId("ts-tab-full"));
    expect(screen.queryByTestId("ts-full-diff-filter")).toBeNull();
    expect(screen.queryAllByTestId("ts-tile-diff")).toHaveLength(0);
    expect(screen.getByTestId("ts-mock-1").getAttribute("aria-label")).toBe("Full-Length Test 1, Maths, next, not started");
  });
});
