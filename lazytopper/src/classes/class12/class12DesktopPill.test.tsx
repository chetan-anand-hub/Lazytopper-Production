/** C12 review M2 (desktop): with an expired Class 10 trial, the header status pill routes to /pricing on a Class 10 page
 *  and NOT on a Class 12 page (it opens the account menu there). */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "pill-uid", displayName: "Asha", email: "a@x.com" }, loading: false, logout: vi.fn(async () => {}) }),
}));
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => ({ tier: "free", isPremium: false, isTrialActive: false, isTrialExpired: true, daysLeftInTrial: 0, status: { tier: "free", plan: "none" } }),
}));
vi.mock("../../components/desktop/MistakeIntelCard", () => ({ MistakeIntelCard: () => <div /> }));

const { DesktopShell } = await import("../../components/desktop/DesktopShell");

afterEach(cleanup);

function Loc() {
  return <p data-testid="loc">{useLocation().pathname}</p>;
}
function mount(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <DesktopShell>
        <Loc />
      </DesktopShell>
    </MemoryRouter>,
  );
}

describe("C12 review M2 (desktop) · status pill", () => {
  it("Class 10 page: the expired-trial pill goes to /pricing (unchanged)", () => {
    mount("/exam-trends");
    fireEvent.click(screen.getByRole("button", { name: /Trial ended/ }));
    expect(screen.getByTestId("loc").textContent).toBe("/pricing");
  });
  it("Class 12 page: it does not route to /pricing", () => {
    mount("/class-12/maths");
    fireEvent.click(screen.getByRole("button", { name: /Trial ended/ }));
    expect(screen.getByTestId("loc").textContent).toBe("/class-12/maths");
  });
});

describe("C12-LOGO-HOME-1 · the logo", () => {
  const logo = () => screen.getAllByRole("link").find((a) => /LazyTopper/.test(a.textContent ?? ""))!;
  it("opens the Class 12 home on a Class 12 page and the usual home elsewhere", () => {
    mount("/class-12/maths");
    expect(logo().getAttribute("href")).toBe("/class-12");
    cleanup();
    mount("/exam-trends");
    expect(logo().getAttribute("href")).toBe("/");
  });
});
