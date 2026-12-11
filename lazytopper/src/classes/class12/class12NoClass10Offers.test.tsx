/**
 * C12 review M1-M3: no Class 10 offer surfaces on Class 12 pages (no TrialAsk strip/countdown/trial-ended screen,
 * no mobile "Choose plan" -> /pricing chip, no "PDF packs" / "My packs" rows). Class 10 paths unchanged (controls).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { trialAskRouteAllowed } from "../../components/trial/trialAskRoutes";

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "c12-offers", displayName: "Asha", email: "a@x.com" }, logout: vi.fn(async () => {}) }),
}));
vi.mock("../../hooks/useSubscription", () => ({
  // An EXPIRED trial: the state in which Class 10 shows the actionable "Choose plan" chip.
  useSubscription: () => ({ tier: "free", isTrialActive: false, isPremium: false, isTrialExpired: true, daysLeftInTrial: 0, status: { tier: "free", plan: "none" } }),
}));
vi.mock("../../services/sessionRecords", () => ({ loadLocalSessionRecords: () => [] }));
vi.mock("../../lib/packs/PacksEntryPoint", () => ({ default: () => <span data-testid="packs-entry">packs</span> }));

const { MobileAccountMenu } = await import("../../components/mobile/MobileAccountMenu");
const { PacksEntry } = await import("../../lib/packs/packEntryLazy");

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  window.history.replaceState(null, "", "/");
});

describe("C12 review M1 · TrialAsk stays off Class 12", () => {
  it.each(["/class-12", "/class-12/maths", "/class-12/maths/standard/exam-trends"])("%s: not allowed", (p) => {
    expect(trialAskRouteAllowed(p)).toBe(false);
  });
  it.each(["/class-120", "/class-12x", "/exam-trends", "/practice-hub", "/"])("control %s: allowed as before", (p) => {
    expect(trialAskRouteAllowed(p)).toBe(true);
  });
});

describe("C12 review M2 (mobile) · no 'Choose plan' chip on Class 12", () => {
  const mount = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <MobileAccountMenu />
      </MemoryRouter>,
    );
  it("hidden on /class-12 and /class-12/maths", () => {
    for (const p of ["/class-12", "/class-12/maths"]) {
      const v = mount(p);
      expect(screen.queryByText("Choose plan"), p).toBeNull();
      v.unmount();
    }
  });
  it("the menu's status row does not route to /pricing on Class 12 (still does on Class 10)", () => {
    for (const [p, live] of [["/class-12/maths", false], ["/exam-trends", true]] as const) {
      const v = mount(p);
      fireEvent.click(screen.getByRole("button", { name: "Open account menu" }));
      const row = [...document.querySelectorAll("button[aria-disabled]")][0] as HTMLButtonElement;
      expect(row.getAttribute("aria-disabled"), p).toBe(live ? "false" : "true");
      v.unmount();
    }
  });
  it("control: still shown on a Class 10 page and on /class-120", () => {
    for (const p of ["/exam-trends", "/class-120"]) {
      const v = mount(p);
      expect(screen.queryByText("Choose plan"), p).not.toBeNull();
      v.unmount();
    }
  });
});

describe("C12 review M3 · PacksEntry renders nothing on Class 12", () => {
  it("flag on: renders on a Class 10 page, not under /class-12, renders again on /class-120", async () => {
    vi.stubEnv("VITE_PACKS_ENABLED", "1");
    for (const [path, shown] of [
      ["/exam-trends", true],
      ["/class-12/maths", false],
      ["/class-12", false],
      ["/class-120", true],
    ] as const) {
      window.history.replaceState(null, "", path);
      const v = render(<PacksEntry kind="footer-link" href="/packs" />);
      if (shown) expect(await screen.findByTestId("packs-entry"), path).toBeTruthy();
      else expect(screen.queryByTestId("packs-entry"), path).toBeNull();
      v.unmount();
    }
  });
});
