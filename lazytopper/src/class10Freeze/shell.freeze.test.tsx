/**
 * C10-FREEZE · PART F — THE SHELLS (C12 design parity, owner approval 11 Dec 2026).
 *
 * DesktopShell and App's BottomNav became class-aware through ONE switch, lib/nav/class12Nav.ts classForPath(): "12"
 * only under /class-12, "10" everywhere else. This file pins what a Class 10 page shows, so the switch can never leak:
 *   - the desktop sidebar's entries (label + href, in order), its "CBSE · Class 10" label and the Mistake Intel card;
 *   - the mobile tab bar's five tabs (label + target, in order).
 * Controls: the SAME render on a /class-12 path shows the Class 12 lists, the Class 12 label and no MI card, so the
 * pins above are not testing a constant.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { setMatchMediaMatches } from "../test/setup";

vi.mock("../context/AuthContext", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../context/AuthContext")>();
  return { ...actual, useAuth: () => ({ user: { uid: "u-freeze" }, loading: false, logout: vi.fn(async () => {}) }) as unknown as ReturnType<typeof actual.useAuth> };
});
vi.mock("../hooks/useSubscription", () => ({
  useSubscription: () => ({ tier: "free", isPremium: false, isTrialActive: false, isTrialExpired: false, daysLeftInTrial: 0, status: { tier: "free", plan: "none" } }),
}));
vi.mock("../components/desktop/MistakeIntelCard", () => ({ MistakeIntelCard: () => <div data-testid="mi-card" /> }));

const { DesktopShell } = await import("../components/desktop/DesktopShell");
const { BottomNav } = await import("../App");

afterEach(cleanup);

const RULE = "C10-FREEZE Part F: a Class 10 shell changed. Only paths under /class-12 may see the Class 12 shell lists.";

function sidebar(path: string) {
  const { container } = render(
    <MemoryRouter initialEntries={[path]}>
      <DesktopShell>
        <div>page</div>
      </DesktopShell>
    </MemoryRouter>,
  );
  const aside = container.querySelector("aside")!;
  const entries = [...aside.querySelectorAll("nav a, nav button")].map((el) => [el.textContent, el.getAttribute("href")]);
  return { entries, text: aside.textContent ?? "", mi: !!container.querySelector('[data-testid="mi-card"]') };
}

function tabs(path: string) {
  setMatchMediaMatches(false);
  const { container } = render(
    <MemoryRouter initialEntries={[path]}>
      <BottomNav />
    </MemoryRouter>,
  );
  return [...container.querySelectorAll("[data-lt-bottomnav] button")].map((b) => b.textContent);
}

// Read on trunk 769356b (pre-change DesktopShell) and on this branch: identical.
const C10_SIDEBAR = [
  ["Home", "/"],
  ["Tutor", null],
  ["Exam Trends", "/exam-trends"],
  ["Practice", "/practice-hub"],
  ["NCERT Hub", "/ncert-class-10"],
  ["Answer Checker", "/check-improve"],
  ["Pricing", "/pricing?source=sidebar"],
  ["Me / Progress", "/me"],
];
const C10_TABS = ["Home", "Exam Trends", "Practice", "Check", "Pricing"];

describe("C10-FREEZE Part F · DesktopShell on Class 10 pages", () => {
  for (const path of ["/", "/exam-trends", "/practice-hub", "/me", "/topic-hub/triangles"]) {
    it(`${path}: the Class 10 sidebar, label and Mistake Intel card`, () => {
      const s = sidebar(path);
      expect(s.entries, RULE).toEqual(C10_SIDEBAR);
      expect(s.text, RULE).toContain("CBSE · Class 10");
      expect(s.mi, RULE).toBe(true);
    });
  }
  it("control: on /class-12 the sidebar is the Class 12 one, labelled Class 12, with no MI card", () => {
    const s = sidebar("/class-12/maths");
    expect(s.entries).not.toEqual(C10_SIDEBAR);
    expect(s.text).toContain("CBSE · Class 12");
    expect(s.text).not.toContain("CBSE · Class 10");
    expect(s.mi).toBe(false);
  });
});

describe("C10-FREEZE Part F · BottomNav on Class 10 pages", () => {
  for (const path of ["/browse", "/exam-trends", "/practice-hub", "/check-improve", "/me"]) {
    it(`${path}: the five Class 10 tabs`, () => {
      expect(tabs(path), RULE).toEqual(C10_TABS);
    });
  }
  it("control: on /class-12 the tabs are the Class 12 ones", () => {
    expect(tabs("/class-12")).not.toEqual(C10_TABS);
  });
});
