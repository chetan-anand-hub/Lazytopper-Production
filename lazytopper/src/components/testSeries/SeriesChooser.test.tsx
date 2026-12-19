// HUB-TS-1 — the chooser itself: progress from the student's own records, P = 1 and P = 5 with no UI change, full-length rounds,
// the free-test tag, and the access tiers for the fresh options (no gate added: they are offered to everyone, the routes decide).
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string; isLocalSession: boolean } }));
const sub = vi.hoisted(() => ({ paid: false }));
const recs = vi.hoisted(() => ({ list: [] as unknown[] }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => ({
    hydrated: true,
    status: sub.paid ? { tier: "premium", plan: "pass_till_boards" } : { tier: "free", plan: null },
    isPremium: sub.paid,
  }),
}));
vi.mock("../../services/sessionRecords", () => ({ getSessionRecordsFromCloud: async () => recs.list }));
vi.mock("./testSeriesOwnership", () => ({ useTestSeriesOwnership: () => ({ owns: false, status: null, phase: "ready", retry: () => {} }) }));

import SeriesChooser from "./SeriesChooser";
import { withReturnTo } from "../../lib/testSeries/seriesNav";
import { testSeriesPriceLine } from "../../services/packs";
import { SERIES_MOCKS_PER_SUBJECT, seriesMockRounds, chapterTestSeriesHref } from "../../lib/testSeries/testSeries";

function Probe() {
  const loc = useLocation();
  return <div data-testid="probe" data-url={`${loc.pathname}${loc.search}`} />;
}
async function mount(props: Partial<React.ComponentProps<typeof SeriesChooser>> = {}) {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={["/practice-hub"]}>
        <Routes>
          <Route path="/practice-hub" element={<SeriesChooser open onClose={() => {}} {...props} />} />
          <Route path="*" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    );
  });
}
const gradedCt = (topicKey: string, awarded = 20, total = 40) => ({
  worksheetId: `ct-ts1-${topicKey}--1-1`, surface: "chapter-test", status: "graded", marksAwarded: awarded, marksTotal: total, gradedAt: 1_800_000_000_000,
});

beforeEach(() => {
  auth.user = null;
  sub.paid = false;
  recs.list = [];
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("SeriesChooser — progress (honest)", () => {
  it("signed in with no record: 'Not started'; a graded series paper: '1 of 5 done'; other chapters unchanged", async () => {
    auth.user = { uid: "s1", isLocalSession: false };
    recs.list = [gradedCt("real-numbers")];
    await mount();
    expect(await screen.findAllByText("Not started")).not.toHaveLength(0);
    expect(screen.getByTestId("ts-chapter-real-numbers").textContent).toContain("1 of 5 done");
    expect(screen.getByTestId("ts-chapter-polynomials").textContent).toContain("Not started");
  });

  it("signed out: no progress text and no records read", async () => {
    await mount();
    for (const el of screen.getAllByTestId("ts-chapter-progress")) expect(el.textContent).toBe("");
  });
});

describe("SeriesChooser — papers per chapter (P) from the prop, no other change", () => {
  it("P = 1: no paper tiles; the CTA names the chapter only and opens the series URL", async () => {
    await mount({ papersPerChapter: 1 });
    expect(screen.queryByTestId("ts-papers")).toBeNull();
    fireEvent.click(screen.getByTestId("ts-chapter-polynomials"));
    expect(screen.getByTestId("ts-go").textContent).toMatch(/^Start .+ →$/);
    expect(screen.getByTestId("ts-go").textContent).not.toMatch(/Paper/);
    fireEvent.click(screen.getByTestId("ts-go"));
    expect((await screen.findByTestId("probe")).getAttribute("data-url")).toBe(withReturnTo(chapterTestSeriesHref("Maths", "polynomials"), "/practice-hub"));
  });

  it("P = 5: five tiles, the CTA names the paper, the URL carries it; 'k of 5 done' counts papers with a record", async () => {
    auth.user = { uid: "s1", isLocalSession: false };
    recs.list = [gradedCt("real-numbers")];
    const paperHref = (s: string, t: string, k: number) => `/chapter-test/10/${s}/${t}?series=1&paper=${k}`;
    await mount({ papersPerChapter: 5, paperHref });
    expect(screen.getByTestId("ts-chapter-real-numbers").textContent).toContain("1 of 5 done");
    fireEvent.click(screen.getByTestId("ts-chapter-real-numbers"));
    expect(screen.getAllByTestId(/^ts-paper-\d$/)).toHaveLength(5);
    // paper 1 has a record, so the preselected paper is the first unstarted one (2)
    expect(screen.getByTestId("ts-go").textContent).toMatch(/· Paper 2 →$/);
    fireEvent.click(screen.getByTestId("ts-paper-4"));
    expect(screen.getByTestId("ts-go").textContent).toMatch(/· Paper 4 →$/);
    fireEvent.click(screen.getByTestId("ts-go"));
    expect((await screen.findByTestId("probe")).getAttribute("data-url")).toBe("/chapter-test/10/Maths/real-numbers?series=1&paper=4&returnTo=%2Fpractice-hub");
  });
});

describe("SeriesChooser — TS-MORE-1: P = 5 is live from code (no prop)", () => {
  it("CHAPTER_PAPERS_PER_CHAPTER is SERIES_PAPERS_PER_CHAPTER (5); five tiles; the URL is `?series=1&paper=k` (paper 1 is the original URL)", async () => {
    const m = await import("./seriesChooserModel");
    const c = await import("../../lib/testSeries/testSeries");
    expect(m.CHAPTER_PAPERS_PER_CHAPTER).toBe(c.SERIES_PAPERS_PER_CHAPTER);
    expect(m.CHAPTER_PAPERS_PER_CHAPTER).toBe(5);
    await mount();
    fireEvent.click(screen.getByTestId("ts-chapter-polynomials"));
    expect(screen.getAllByTestId(/^ts-paper-\d$/)).toHaveLength(5);
    fireEvent.click(screen.getByTestId("ts-paper-1"));
    fireEvent.click(screen.getByTestId("ts-go"));
    expect((await screen.findByTestId("probe")).getAttribute("data-url")).toBe(withReturnTo(chapterTestSeriesHref("Maths", "polynomials"), "/practice-hub"));
    expect(chapterTestSeriesHref("Maths", "polynomials", 1)).toBe("/chapter-test/10/Maths/polynomials?series=1");
    expect(chapterTestSeriesHref("Maths", "polynomials", 3)).toBe("/chapter-test/10/Maths/polynomials?series=1&paper=3");
  });
  it("paper 3 opens its own URL; its record (ct-ts1p3-…) counts toward 'k of 5 done' and marks tile 3 only", async () => {
    auth.user = { uid: "s1", isLocalSession: false };
    recs.list = [{ ...gradedCt("polynomials"), worksheetId: "ct-ts1p3-polynomials--1-1" }];
    await mount();
    expect(screen.getByTestId("ts-chapter-polynomials").textContent).toContain("1 of 5 done");
    fireEvent.click(screen.getByTestId("ts-chapter-polynomials"));
    expect(screen.getByTestId("ts-paper-3").getAttribute("aria-label")).toMatch(/done, 20 of 40 marks/);
    expect(screen.getByTestId("ts-paper-1").getAttribute("aria-label")).toMatch(/not started/);
    // TS-STATE-COLOUR-1: graded paper 3 is green with its score; paper 1 stays plain; the chapter row (1 of 5) is in progress
    expect(screen.getByTestId("ts-paper-3").className).toContain("lt-tsc-tile--done");
    expect(screen.getByTestId("ts-paper-3").textContent).toContain("20/40");
    expect(screen.getByTestId("ts-paper-1").className).toBe("lt-tsc-tile");
    expect(screen.getByTestId("ts-chapter-polynomials").className).toContain("lt-tsc-row--prog");
    expect(screen.getByTestId("ts-chapter-polynomials").getAttribute("aria-label")).toContain("in progress, 1 of 5 done");
    fireEvent.click(screen.getByTestId("ts-paper-3"));
    fireEvent.click(screen.getByTestId("ts-go"));
    expect((await screen.findByTestId("probe")).getAttribute("data-url")).toBe("/chapter-test/10/Maths/polynomials?series=1&paper=3&returnTo=%2Fpractice-hub");
  });
  it("kill switch VITE_TS_MORE_DISABLED: one paper per chapter, no tiles", async () => {
    vi.stubEnv("VITE_TS_MORE_DISABLED", "1");
    vi.resetModules();
    const m = await import("./seriesChooserModel");
    expect(m.CHAPTER_PAPERS_PER_CHAPTER).toBe(1);
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});

describe("SeriesChooser — full-length", () => {
  it("papers sit in the calendar's two rounds (same split as seriesSchedule), 'Next' marks the first unstarted", async () => {
    auth.user = { uid: "s1", isLocalSession: false };
    recs.list = [{ worksheetId: "fm-ts1-m1--1-1", surface: "full-mock", status: "graded", marksAwarded: 55, marksTotal: 80, gradedAt: 1_800_000_000_000 }];
    await mount({ initialTab: "full" });
    const rounds = seriesMockRounds();
    expect(screen.getAllByRole("region")).toHaveLength(rounds.length);
    expect(screen.getAllByTestId(/^ts-mock-\d+$/)).toHaveLength(SERIES_MOCKS_PER_SUBJECT);
    expect(await screen.findByText("55/80")).toBeInTheDocument();
    expect(screen.getByTestId("ts-mock-2").textContent).toContain("Next");
    expect(screen.getByTestId("ts-go").textContent).toBe("Start Maths · Full-Length Test 2 →");
  });
});

describe("SeriesChooser — price line (TS-PRICE-2 helpers, in a clock slot)", () => {
  afterEach(() => vi.useRealTimers());
  it.each([
    ["2026-11-19T10:00:00+05:30", /^₹999 \+ GST$/], // PRICE-HOLD-1: no deadline clause
    ["2026-12-02T10:00:00+05:30", /^₹999 \+ GST$/], // PRICE-HOLD-1: 999 after 1 Dec too
  ])("at %s", async (iso, re) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(iso));
    await mount();
    expect(screen.getByTestId("ts-price").textContent).toMatch(re);
  });
});

describe("SeriesChooser — access tiers (display only; routes keep their gates)", () => {
  it("signed-in free account that has not used its test: '1 free test' + price; the fresh options are offered", async () => {
    auth.user = { uid: "s1", isLocalSession: false };
    await mount();
    expect(await screen.findByText("1 free test")).toBeInTheDocument();
    expect(screen.getByTestId("ts-price").textContent).toBe(testSeriesPriceLine(Date.now()));
    expect(screen.getByTestId("ts-price-clock").closest(".lt-tsclk")).not.toBeNull(); // inside the clock slot
    expect(screen.getByTestId("ts-fresh")).toBeEnabled();
  });
  it("a free account that used its test: 'Free test used'", async () => {
    auth.user = { uid: "s1", isLocalSession: false };
    recs.list = [gradedCt("real-numbers")];
    await mount();
    expect(await screen.findByText("Free test used")).toBeInTheDocument();
  });
  it("a Board Pass holder: no free tag, no price; the fresh options are still offered", async () => {
    auth.user = { uid: "s1", isLocalSession: false };
    sub.paid = true;
    await mount();
    expect(screen.getByTestId("ts-free-tag").textContent).toBe("");
    expect(screen.getByTestId("ts-price").textContent).toBe("");
    expect(screen.getByTestId("ts-fresh")).toBeEnabled();
  });
});
