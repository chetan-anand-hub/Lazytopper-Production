// ME-PROGRESS-4 - Quick Practice arrivals from Progress: the timer param, the exact-ids banner, ONE set across chapters, the ONE back.
// (Harness copied from PracticePage.strictFocusExact.test.tsx.)
//
// The Topic Hub's concept Practise and Weak Area's targeted session send `focusBankIds` +
// `strictFocus=true` + a `count` the ids cover, and NO `marks`. On that URL PracticePage used to run
// its marks="all" BLUEPRINT branch (one builder call per section, then takeBlueprintShare) and the
// display step's seen-first rotation, so the served set was NOT the requested set (probe on b9edc2ce:
// Alloys 26 requested -> 22 served, 4 outside the concept) and the concept did not reliably lead.
// The builder-only proof (practiceQuestionBuilder.conceptExact.test.ts) could not see either.
//
// These tests mount the REAL page with the REAL engine and read the set the page DISPLAYS through
// its own "copy a shareable link to this exact question set" control (the displayed ids, in order).
//   1. Hub URL shape: served == requested, as a set.
//   2. Weak Area URL shape: the first served question belongs to the chosen concept (D85a).
//   3. CONTROL: the ordinary chapter draw (no strictFocus) is unchanged — same seed (Date + Math.random),
//      pinned ids recorded on trunk 11e7614c.

import { describe, it, expect, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { setMatchMediaMatches } from "../test/setup";

vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock("../hooks/useSubscription", () => ({
  useSubscription: () => ({ isPremium: false, status: { tier: "free" } }),
}));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../services/adaptivePracticeEngine", () => ({
  computeAdaptiveDifficultyMix: () => undefined,
  getWrongConceptsForTopic: () => [],
}));
vi.mock("../services/guidedJourneyService", () => ({ recordDetour: () => {} }));
vi.mock("../services/practiceInsights", () => ({
  getAttempts: () => [],
  getAttemptsFromCloud: async () => [],
  recordAttempt: () => {},
}));

import PracticePage, { timerParamOn } from "./PracticePage";
import { ensureBankChapters } from "../data/bankChapters/loader";
import { bankIndexEntries } from "../data/bankChapters/bankIdIndex";

const C1 = "real-numbers";
const C2 = "polynomials";
const FIXED_NOW = new Date("2026-12-14T00:00:00Z");
let copied: string[] = [];

const idsOf = (chapter: string, n: number): string[] =>
  Array.from(bankIndexEntries())
    .filter(([, q]) => String(q.topicKey).toLowerCase() === chapter)
    .slice(0, n)
    .map(([id]) => id);

async function mount(url: string) {
  setMatchMediaMatches(true);
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/practice/:grade/:subject" element={<PracticePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function displayedIds(url: string): Promise<string[]> {
  await mount(url);
  const copy = await screen.findByTitle("Copy a shareable link to this exact question set", undefined, { timeout: 60000 });
  fireEvent.click(copy);
  await waitFor(() => expect(copied.length).toBeGreaterThan(0));
  return (new URL(copied[copied.length - 1]).searchParams.get("focusBankIds") ?? "").split(",").filter(Boolean);
}

beforeAll(async () => {
  await ensureBankChapters([C1, C2]);
});
beforeEach(() => {
  window.localStorage.clear();
  copied = [];
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(FIXED_NOW);
  let seed = 20261214;
  vi.spyOn(Math, "random").mockImplementation(() => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648));
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (s: string) => { copied.push(s); } } });
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const ME = "source=me&returnTo=%2Fme%23me-easy-marks";

describe("ME-PROGRESS-4 Quick Practice arrivals", () => {
  it("?timed=1 (the hub's own 'Add a timer' param) starts with the timer ON; absent -> off", async () => {
    expect(timerParamOn("1")).toBe(true);
    await mount(`/practice/10/Maths?scope=full-subject&timed=1&${ME}`);
    const on = await screen.findByRole("button", { name: /timer/i }, { timeout: 60000 });
    expect(on.getAttribute("aria-pressed")).toBe("true");
    cleanup();
    await mount("/practice/10/Maths?scope=full-subject");
    const off = await screen.findByRole("button", { name: /timer/i }, { timeout: 60000 });
    expect(off.getAttribute("aria-pressed")).toBe("false");
  }, 120000);

  it("a focusBankIds arrival shows the 'Practising ... from Progress' banner and serves ONLY those ids", async () => {
    const ids = idsOf(C1, 3);
    expect(ids).toHaveLength(3);
    const q = new URLSearchParams({ topic: C1, focus: "Euclid division", focusBankIds: ids.join(","), strictFocus: "true", count: "3" });
    const served = await displayedIds(`/practice/10/Maths?${q.toString()}&${ME}`);
    const banner = screen.getByTestId("qp-focus-banner");
    expect(banner.textContent).toContain("Practising Euclid division");
    expect(banner.textContent).toContain("3 questions");
    expect(banner.textContent).toContain("from Progress");
    expect(served.length).toBeGreaterThan(0);
    expect(served.filter((id) => !ids.includes(id)), "served ids outside focusBankIds").toEqual([]);
  }, 120000);

  it("ONE set across chapters: every served id is one of the asked ids, from both chapters", async () => {
    const ids = [...idsOf(C1, 2), ...idsOf(C2, 2)];
    expect(ids).toHaveLength(4);
    const q = new URLSearchParams({ topic: C1, topics: `${C1},${C2}`, focusBankIds: ids.join(","), strictFocus: "true", count: "4" });
    const served = await displayedIds(`/practice/10/Maths?${q.toString()}&${ME}`);
    expect(served.filter((id) => !ids.includes(id)), "served ids outside focusBankIds").toEqual([]);
    expect(new Set(served)).toEqual(new Set(ids));
    expect(screen.getByTestId("qp-focus-banner").textContent).toContain("Practising the questions you slipped on");
  }, 120000);

  it("from Progress there is NO second Back in the page (the ONE '← Progress' is the page-level row)", async () => {
    await mount(`/practice/10/Maths?topic=${C1}&${ME}`);
    await screen.findByTitle("Copy a shareable link to this exact question set", undefined, { timeout: 60000 });
    expect(screen.queryByRole("button", { name: /^Back/ })).toBeNull();
    expect(screen.queryByText("Back to Practice")).toBeNull();
    expect(screen.queryByText("Back to Progress")).toBeNull();
  }, 120000);
});
