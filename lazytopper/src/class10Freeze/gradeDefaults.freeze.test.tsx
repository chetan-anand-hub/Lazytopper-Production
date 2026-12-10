/**
 * C10-FREEZE-1 · PART E — CLASS 10 GRADE DEFAULT on the Chapter Test page (P2).
 *
 * ChapterTestPage.tsx `const grade = params.grade || "10";` — the REAL page is mounted at a route with NO
 * :grade param, and the grade it resolved is read from its observable behaviour: the setup screen's back
 * button navigates to `/topic-hub/${grade}/${subject}/${topicKey}` (ChapterTestPage.tsx topicBackTo).
 * Expected: /topic-hub/10/maths/real-numbers. A control mounts the same page WITH a grade to prove the
 * button reads the param (so the pin is not a constant).
 *
 * The Mentor redirect default (P1) is pinned in routes.freeze.test.tsx (it needs App's route element).
 * The Full Mock default (P3) is NOT pinned here — see the C10-FREEZE-1 report: FullMockPage reads the wall
 * clock in a useState initializer on mount, and this lane may not add the file to
 * scripts/testClock/date-sensitive-tests.json.
 *
 * CLOCK ISOLATION (runtime CLOCK_GUARD, scripts/testClock/clockRecorder.setup.mjs): the bank hook reports
 * "not ready" so no paper is drawn (the draw mints a time-based id), the pack price tag and the draw seed
 * are fixed. None of them touches how the page resolves `grade`.
 *
 * No fixture file: the pinned value is the literal "10" in the expectation below.
 * PIN UPDATE RULE: this expectation may change ONLY in a PR whose title contains `C10-FREEZE-UPDATE` and
 * whose body states the owner approved that Class 10 change.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "c10-freeze-student", isLocalSession: false, email: "c10@example.test" }, loading: false }),
}));
vi.mock("../hooks/useSubscription", () => ({
  useSubscription: () => ({
    tier: "premium", isPremium: true, isTrialActive: false, isTrialExpired: false, daysLeftInTrial: 0,
    status: { tier: "premium", plan: "pass_till_boards" }, hydrated: true, startTrial: () => {}, upgradeToPremium: () => {},
  }),
}));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../services/packs", async (orig) => ({
  ...(await orig<typeof import("../services/packs")>()),
  fetchMyPacks: async () => ({ packs: [], licensee: { name: "", email: "" }, boardPassCredit: null }),
}));
vi.mock("../components/usage/useFairUse", () => ({
  useFairUse: () => ({ limit: null, clearLimit: () => {}, noteGraded: () => {}, handleRefusal: async () => false, blockPaperStart: () => false }),
}));
vi.mock("../lib/packs/packEntry", async (orig) => ({
  ...(await orig<typeof import("../lib/packs/packEntry")>()),
  chapterPackPriceTag: () => "₹49",
}));
vi.mock("../lib/freshSet/servedHistory", async (orig) => ({
  ...(await orig<typeof import("../lib/freshSet/servedHistory")>()),
  mintDrawSeed: () => 12345,
}));
vi.mock("../data/bankChapters/useBankChapters", async (orig) => ({
  ...(await orig<typeof import("../data/bankChapters/useBankChapters")>()),
  useBankChapters: () => ({ ready: false, error: null }),
  useBankSubject: () => ({ ready: false, error: null }),
}));

import ChapterTestPage from "../pages/ChapterTestPage";

const RULE =
  "C10-FREEZE: live Class 10 behaviour changed. This pin may change ONLY in a PR whose title contains " +
  "C10-FREEZE-UPDATE and whose body states the owner approved this Class 10 change.";

function LocationProbe() {
  return <p data-testid="c10-freeze-location">{useLocation().pathname}</p>;
}

async function backTargetFrom(pattern: string, url: string): Promise<string> {
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path={pattern} element={<ChapterTestPage />} />
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>,
  );
  await waitFor(() => expect(document.querySelector(".lt-ct__back")).not.toBeNull(), { timeout: 30000 });
  fireEvent.click(document.querySelector(".lt-ct__back") as HTMLElement);
  return (await screen.findByTestId("c10-freeze-location")).textContent ?? "";
}

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ enforced: false }), { status: 200 })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("C10-FREEZE Part E · Chapter Test grade default (ChapterTestPage params.grade || \"10\")", () => {
  it("with NO grade param, the page resolves grade 10", async () => {
    expect(await backTargetFrom("/c10-freeze-ct/:subject/:topicKey", "/c10-freeze-ct/Maths/real-numbers"), RULE).toBe(
      "/topic-hub/10/maths/real-numbers",
    );
  }, 60000);

  it("control (not a pin): a grade param IS read, so the test above is not testing a constant", async () => {
    expect(await backTargetFrom("/chapter-test/:grade/:subject/:topicKey", "/chapter-test/12/Maths/real-numbers")).toBe(
      "/topic-hub/12/maths/real-numbers",
    );
  }, 60000);
});
