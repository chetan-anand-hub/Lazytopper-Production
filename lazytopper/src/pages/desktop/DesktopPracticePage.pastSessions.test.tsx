// QP-HISTORY-1 (was QP-SCORECARD-2 B) - the Practice hub's "Your past sessions" list is REMOVED; one link
// opens the Quick Practice page's history panel.
//
//   · a signed-in student sees THEIR saved Quick Practice sessions, newest first, by name;
//   · another account's sessions never appear;
//   · a row goes to the Quick Practice page that reopens THAT scorecard (`review=<id>`);
//   · CONTROL: a signed-out visitor sees the hub exactly as before (no list).

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, act, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { setMatchMediaMatches } from "../../test/setup";

const { auth } = vi.hoisted(() => ({ auth: { user: null as null | { uid: string; isLocalSession?: boolean } } }));
// SPEED-HUB-3: the hub's CTAs navigate one frame after the tap (afterNextPaint). This suite pins
// WHERE they go, not when, so the deferral runs inline here; the timing is pinned in
// afterNextPaint.test.ts and DesktopPracticePage.multiTopicNav.test.tsx.
vi.mock("../../lib/afterNextPaint", () => ({
  afterNextPaint: (fn: () => void) => {
    fn();
    return () => {};
  },
}));
vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ user: auth.user, loading: false }),
}));
vi.mock("../../services/mistakeLogService", () => ({ getMistakeLogs: async () => [] }));
vi.mock("../../services/firebaseClient", () => ({ firestoreDb: null }));
// The real record store; only the clock-reading trend chip is silenced (it is not under test).
vi.mock("../../services/progressStore", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/progressStore")>();
  return { ...actual, getSubjectProgress: () => null };
});

import DesktopPracticePage from "./DesktopPracticePage";
import type { SessionRecord } from "../../services/sessionRecords";

function rec(uid: string, id: string, title: string, gradedAt: number): SessionRecord {
  return {
    id,
    worksheetId: `qp:${id}`,
    surface: "quick-practice",
    title,
    subject: "maths",
    topicKeys: ["real-numbers"],
    questionIds: ["q-1", "q-2"],
    marksAwarded: 2,
    marksTotal: 2,
    status: "graded",
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null,
    gradedAt,
    perQuestionRef: `qp:${id}`,
    dedupKey: `${uid}::${id}`,
  };
}
function seed(uid: string, records: SessionRecord[]) {
  window.localStorage.setItem(`lazytopper.user.${uid}.sessionRecords.v1`, JSON.stringify(records));
}

function Probe() {
  const loc = useLocation();
  return <div data-testid="probe" data-url={`${loc.pathname}${loc.search}`} />;
}
async function renderHub() {
  setMatchMediaMatches(true);
  await act(async () => {
    render(
      <MemoryRouter initialEntries={["/practice-hub"]}>
        <Routes>
          <Route path="/practice-hub" element={<DesktopPracticePage />} />
          <Route path="*" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    );
  });
}

beforeEach(() => {
  window.localStorage.clear();
  seed("u1", [
    rec("u1", "QP-M-REAL-00000001", "Real Numbers · Practice set", 1_000),
    rec("u1", "QP-M-REAL-00000002", "Real Numbers · Practice set", 5_000),
  ]);
  seed("u2", [rec("u2", "QP-M-POLY-00000009", "Polynomials · Practice set", 9_000)]);
});
afterEach(cleanup);

describe("Practice hub - past sessions moved to the Quick Practice page (QP-HISTORY-1)", () => {
  it("★★ the hub no longer lists past sessions (no list, no rows, any width)", async () => {
    auth.user = { uid: "u1" };
    await renderHub();
    expect(screen.queryByRole("region", { name: "Your past sessions" })).toBeNull();
    expect(screen.queryAllByRole("button", { name: /Re-open the .* scorecard/ })).toHaveLength(0);
    expect(screen.queryByText(/QP-M-REAL-0000000/)).toBeNull();
  });

  it("★★ HUB-UX-1: the Quick Practice card has no 'My results' link of its own — the page-level 'My results' button covers every set", async () => {
    auth.user = { uid: "u1" };
    await renderHub();
    expect(screen.queryByTestId("hub-qp-history-link")).toBeNull();
    const qpCard = document.querySelector<HTMLElement>('.lt-mode-card[data-mode="quick"]');
    expect(qpCard).not.toBeNull();
    expect(qpCard!.textContent).not.toMatch(/My results/);
    // The ONE "My results" entry on the hub: the page-level picker button (SESSIONS-PICKER-1).
    expect(screen.getByTestId("hub-sessions-button")).toHaveTextContent("My results");
    expect(screen.getAllByText("My results")).toHaveLength(1);
  });

  it("CONTROL: signed-out (and a local browse session) -> no link, hub exactly as before", async () => {
    for (const who of [null, { uid: "u1", isLocalSession: true }]) {
      auth.user = who;
      await renderHub();
      expect(screen.queryByTestId("hub-qp-history-link")).toBeNull();
      expect(screen.queryByRole("region", { name: "Your past sessions" })).toBeNull();
      cleanup();
    }
  });
});
