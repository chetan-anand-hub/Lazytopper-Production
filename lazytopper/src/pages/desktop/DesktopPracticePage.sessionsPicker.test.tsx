// SESSIONS-PICKER-1 - the Practice hub's "My results" button opens a PICKER (lazy chunk); a
// choice takes the student to that page with its history panel open (`history=1`).
//   - signed-in only (a signed-out / local browse session sees the hub exactly as before);
//   - Worksheets -> the builder (subject + whole-subject scope, else it bounces to the hub);
//   - Quick Practice -> the practice page; Important Questions -> its own page (IQ-RESULTS-1);
//   - the subject follows the hub's subject pill.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { setMatchMediaMatches } from "../../test/setup";

const { auth } = vi.hoisted(() => ({ auth: { user: null as null | { uid: string; isLocalSession?: boolean } } }));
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
vi.mock("../../services/progressStore", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/progressStore")>();
  return { ...actual, getSubjectProgress: () => null };
});

import DesktopPracticePage from "./DesktopPracticePage";

function Probe() {
  const loc = useLocation();
  return <div data-testid="probe" data-url={`${loc.pathname}${loc.search}`} />;
}
async function renderHub(desktop = true) {
  setMatchMediaMatches(desktop);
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
async function openPicker() {
  const btn = screen.getByTestId("hub-sessions-button");
  expect(btn.getAttribute("aria-haspopup")).toBe("dialog");
  expect(btn.className).toContain("lt-sesbtn");
  fireEvent.click(btn);
  return screen.findByRole("dialog", { name: "My results" }, { timeout: 20000 });
}

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("Practice hub - 'My results' picker (SESSIONS-PICKER-1)", () => {
  for (const desktop of [true, false]) {
    const w = desktop ? "desktop" : "mobile";
    it(`${w}: Worksheets -> the worksheet page with its list open`, async () => {
      auth.user = { uid: "u1" };
      await renderHub(desktop);
      await openPicker();
      fireEvent.click(screen.getByTestId("sessions-pick-worksheet"));
      expect(screen.getByTestId("probe").getAttribute("data-url")).toBe(
        "/practice/worksheets?subject=Maths&scope=full-subject&history=1",
      );
    }, 30000);

    it(`${w}: Quick Practice -> the practice page with its list open`, async () => {
      auth.user = { uid: "u1" };
      await renderHub(desktop);
      await openPicker();
      fireEvent.click(screen.getByTestId("sessions-pick-quick-practice"));
      expect(screen.getByTestId("probe").getAttribute("data-url")).toBe("/practice/10/Maths?history=1");
    }, 30000);
  }

  it("IQ-RESULTS-1: Important Questions -> its own page with \"My results\" open", async () => {
    auth.user = { uid: "u1" };
    await renderHub();
    await openPicker();
    fireEvent.click(screen.getByTestId("sessions-pick-important-questions"));
    expect(screen.getByTestId("probe").getAttribute("data-url")).toBe("/highly-probable/10/Maths?history=1");
  }, 30000);

  it("the picker closes without navigating (Escape)", async () => {
    auth.user = { uid: "u1" };
    await renderHub();
    await openPicker();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "My results" })).toBeNull();
    expect(screen.queryByTestId("probe")).toBeNull();
  }, 30000);

  it("CONTROL: signed-out and a local browse session -> no button", async () => {
    for (const who of [null, { uid: "u1", isLocalSession: true }]) {
      auth.user = who;
      await renderHub();
      expect(screen.queryByTestId("hub-sessions-button")).toBeNull();
      cleanup();
    }
  });

  it("the old bottom 'Your past sessions' list stays removed (#1984)", async () => {
    auth.user = { uid: "u1" };
    await renderHub();
    expect(screen.queryByRole("region", { name: "Your past sessions" })).toBeNull();
  });
});
