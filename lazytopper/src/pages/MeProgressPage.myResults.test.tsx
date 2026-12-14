// ME-PROGRESS-3: a row now opens its graded sheet inside /me (no navigation).
// ME-RESULTS-1 (owner ruling 13 Dec 2026) - Me / Progress carries "My results · N": every graded sheet and scorecard in one
// place, at the very top of the page (above the title) on phone and desktop. A row opens that surface's own saved
// result with Me's back-nav (`?source=me&returnTo=/me` + state). Signed out / a local session: no key. The list and its read
// are covered by components/meResults/MeResultsPanel.test.tsx; this file pins the MOUNT.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import type { SessionRecord } from "../services/sessionRecords";

vi.mock("../services/progressStore", async (importOriginal) => ({
  // ME-ENGINE-1 PR-1 — the page reads the REAL shared read model (services/progressReadModel),
  // which uses the REAL window / canonicaliser helpers; only the cloud aggregation is mocked.
  ...(await importOriginal<typeof import("../services/progressStore")>()),
  // the full WindowedProgress shape — a partial one makes the page throw on
  // `data?.sections.length` and would again produce a FALSE reachability red
  getWindowedProgress: vi.fn(async () => ({
    window: "month",
    subjects: [],
    topics: [],
    concepts: [],
    sections: [],
    mistakeTypes: [],
    activity: { worksheets: 0, chapterTests: 0, fullMocks: 0, practiceAttempts: 0 },
    activitySpanDays: 30,
    mistakeLog: { loggedInWindow: 0 },
  })),
  getRecentSessions: vi.fn(() => []),
  getActivitySummary: vi.fn(() => ({
    worksheets: 0,
    chapterTests: 0,
    fullMocks: 0,
    practiceAttempts: 0,
  })),
  getTopicTrendFromCloud: vi.fn(async () => ({ window: "month", trend: null, points: [] })),
  isShortSpan: () => false,
}));
vi.mock("../services/mistakeLogService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/mistakeLogService")>()),
  getMistakeLogHistoryFromCloud: vi.fn(async () => ({ entries: [], complete: true })),
}));
vi.mock("../services/mistakeInsightsService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/mistakeInsightsService")>()),
  summarizeCareless: () => ({
    calculationCount: 0,
    sillyCount: 0,
    count: 0,
    marksLost: 0,
    hasData: false,
  }),
}));
vi.mock("../services/adaptivePracticeEngine", () => ({ getWrongConceptsForTopic: () => [] }));
vi.mock("../components/progress/ProgressWindowArc", () => ({
  ProgressWindowArc: () => <div data-testid="progress-window-arc" />,
  progressArcStateKind: () => "rungs",
}));
vi.mock("../components/subscription/UpgradeSheet", () => ({
  UpgradeSheet: () => <div data-testid="upgrade-sheet" />,
}));

let mockIsDesktop = false;
vi.mock("../hooks/useIsDesktop", () => ({ useIsDesktop: () => mockIsDesktop }));
vi.mock("../hooks/useSubscription", () => ({ useSubscription: () => ({ isPremium: true }) }));

let mockUser: { uid: string; displayName?: string; isLocalSession?: boolean } | null = { uid: "u-1", displayName: "Asha" };
vi.mock("../context/AuthContext", () => ({
  // ★ NOTE the omitted `logout` — this mirrors the ~25 suites that replace this module
  // with a partial factory. AccountDataControls must not throw when it is missing.
  useAuth: () => ({ user: mockUser, loading: false, mistakeLogsHydrated: true }),
}));

vi.mock("../services/usageClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/usageClient")>()),
  fetchUsageMe: vi.fn(async () => ({ enforced: true, tier: "premium", premium: null })),
}));


const read = vi.hoisted(() => ({ rows: [] as unknown[] }));
vi.mock("../components/meResults/meResultsData", () => ({
  readMeResults: async () => ({ rows: read.rows, accountRead: true }),
}));

vi.mock("../components/meResults/MeResultSheet", () => ({
  default: ({ row, onClose }: { row: { record: { id: string } }; onClose: () => void }) => (
    <div data-testid="me-result-sheet-stub">
      {row.record.id}
      <button type="button" onClick={onClose}>
        Close sheet
      </button>
    </div>
  ),
}));

import MeProgressPage from "./MeProgressPage";
import { buildMeResults } from "../components/meResults/meResultsModel";

function rec(id: string): SessionRecord {
  return {
    id, worksheetId: `ws-${id}`, surface: "full-mock", title: "Maths · Mock #2", subject: "maths", topicKeys: [], questionIds: ["q1"],
    marksAwarded: 52, marksTotal: 80, status: "graded", fourType: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null, gradedAt: 1_000, perQuestionRef: id, dedupKey: `u-1::${id}`,
  };
}

function Landing() {
  const l = useLocation();
  return <div data-testid="landed">{`${l.pathname}${l.search}|${(l.state as { back?: string } | null)?.back ?? ""}`}</div>;
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/me"]}>
      <Routes>
        <Route path="/me" element={<MeProgressPage />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  mockUser = { uid: "u-1", displayName: "Asha" };
  mockIsDesktop = false;
  read.rows = buildMeResults([rec("FM-M-02")], [], () => {
    throw new Error("no IQ check here");
  });
});

describe("Me / Progress - My results", () => {
  for (const desktop of [false, true]) {
    it(`${desktop ? "desktop" : "phone"}: the key is near the top of the page, with the count`, async () => {
      mockIsDesktop = desktop;
      renderPage();
      const btn = await screen.findByTestId("me-results-button");
      // ME-PROGRESS-2: with no progress yet the key sits right under the header (with work it follows the summary card)
      const page = btn.closest(".lt-me")!;
      expect(page.querySelector("header")!.compareDocumentPosition(btn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      await waitFor(() => expect(btn.textContent).toContain("My results · 1"));
    });
  }

  it("a row opens that result's graded sheet IN the page (no navigation), and Close returns to Progress", async () => {
    renderPage();
    const btn = await screen.findByTestId("me-results-button");
    await waitFor(() => expect(btn.textContent).toContain("· 1"));
    fireEvent.click(btn);
    const panel = await screen.findByTestId("me-results-panel");
    fireEvent.click(panel.querySelector(".lt-sh__row")!);
    // the sheet for THAT record is on screen, the panel is closed and the router never left /me
    const sheet = await screen.findByTestId("me-result-sheet-stub");
    expect(sheet.textContent).toContain("FM-M-02");
    expect(screen.queryByTestId("landed")).toBeNull();
    expect(screen.queryByTestId("me-results-panel")).toBeNull();
    fireEvent.click(screen.getByText("Close sheet"));
    await waitFor(() => expect(screen.queryByTestId("me-result-sheet-stub")).toBeNull());
    expect(screen.getByTestId("me-results-button")).toBeInTheDocument();
  });

  it("signed out / a local session: no key", async () => {
    mockUser = { uid: "local-1", isLocalSession: true };
    renderPage();
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByTestId("me-results-button")).toBeNull();
  });
});
