import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";

/**
 * MobileAccountMenu — the quiet legal row (Lane C), mobile parity with the
 * DesktopShell dropdown. [FU-LEGAL-FOOTER-LINK].
 */
const authState = vi.hoisted(() => ({
  user: null as null | { uid: string; displayName?: string; email?: string; phoneNumber?: string },
  logout: vi.fn(async () => {}),
}));
vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ user: authState.user, logout: authState.logout }),
}));
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => ({
    tier: "free",
    isTrialActive: false,
    isPremium: false,
    isTrialExpired: false,
    daysLeftInTrial: 0,
  }),
}));

import { MobileAccountMenu } from "./MobileAccountMenu";

// Warm the lazy Settings chunks once so no findBy window pays the cold transform.
beforeAll(async () => {
  await import("../account/SettingsModal");
  await import("../signinLink/SigninMethodsSection");
}, 60_000);

afterEach(() => {
  cleanup();
  authState.user = null;
});

function LocationProbe() {
  const loc = useLocation();
  return <div data-testid="pathname">{loc.pathname}</div>;
}

function signInAndOpenMenu() {
  authState.user = { uid: "test-uid", displayName: "Asha Rao", email: "asha@example.com" };
  render(
    <MemoryRouter initialEntries={["/me"]}>
      <MobileAccountMenu />
      <LocationProbe />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Open account menu" }));
}

const LEGAL = [
  ["Privacy", "/legal/privacy"],
  ["Terms", "/legal/terms"],
  // COPY-2 · K6 (owner, 2026-09-27): matches the page tab and title.
  ["Cancellation Policy", "/legal/refund"],
] as const;

describe("MobileAccountMenu — legal row (Lane C)", () => {
  it("renders all three legal links inside the dropdown", () => {
    signInAndOpenMenu();
    const menu = screen.getByRole("menu", { name: "Account menu" });
    for (const [label] of LEGAL) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: label }).closest("[role='menu']")).toBe(menu);
    }
  });

  it.each(LEGAL)("routes %s to %s and closes the dropdown", (label, slug) => {
    signInAndOpenMenu();
    expect(screen.getByRole("menu", { name: "Account menu" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: label }));

    expect(screen.getByTestId("pathname").textContent).toBe(slug);
    expect(screen.queryByRole("menu", { name: "Account menu" })).toBeNull();
  });
});

describe("MobileAccountMenu account dropdown — SETTINGS-1 · one Settings entry" , () => {
  it("lists exactly Me / Progress, Switch to Class 12, Settings, Log out, in that order (C12-NAV-SWITCH-1)", () => {
    signInAndOpenMenu();
    const menu = screen.getByRole("menu", { name: "Account menu" });
    const names = Array.from(menu.querySelectorAll("[role='menuitem']")).map((n) => n.textContent);
    expect(names).toEqual(["Progress & results", "Switch to Class 12", "Settings", "Log out"]);
    expect(menu.textContent).not.toMatch(/subscription/i);
  });

  it("C12-NAV-SWITCH-1: 'Switch to Class 12' goes to /class-12 and closes the menu", () => {
    signInAndOpenMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Switch to Class 12" }));
    expect(screen.getByTestId("pathname").textContent).toBe("/class-12");
    expect(screen.queryByRole("menu", { name: "Account menu" })).toBeNull();
  });

  it("C12-NAV-SWITCH-1: no 'Switch to Class 12' row on a Class 12 page (its tab bar has Class 10)", () => {
    authState.user = { uid: "test-uid", displayName: "Asha Rao", email: "asha@example.com" };
    render(
      <MemoryRouter initialEntries={["/class-12/maths"]}>
        <MobileAccountMenu />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open account menu" }));
    expect(screen.queryByRole("menuitem", { name: "Switch to Class 12" })).toBeNull();
  });

  it("LINK-SIGNIN-1: Settings offers 'Ways to sign in' (removing the section turns this red)", async () => {
    signInAndOpenMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Settings" }));
    await screen.findByRole("dialog", { name: "Settings" });
    expect(await screen.findByRole("heading", { name: "Ways to sign in" })).toBeTruthy();
    expect(screen.getAllByRole("heading", { name: "Ways to sign in" })).toHaveLength(1);
    expect(screen.queryByRole("heading", { name: "Sign-in methods" })).toBeNull();
  });

  it("Settings closes the menu and opens the Settings window", async () => {
    signInAndOpenMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Settings" }));
    expect(screen.queryByRole("menu", { name: "Account menu" })).toBeNull();
    expect(await screen.findByRole("dialog", { name: "Settings" })).toBeTruthy();
  });

  it("Me / Progress, Settings and Log out are each at least 44 px tall", () => {
    signInAndOpenMenu();
    for (const name of ["Progress & results", "Settings", "Log out"]) {
      const item = screen.getByRole("menuitem", { name });
      expect(item.style.minHeight).toBe("44px");
      expect(item.style.boxSizing).toBe("border-box");
      expect(item.style.display).toBe("flex");
      expect(item.style.alignItems).toBe("center");
    }
  });
});
