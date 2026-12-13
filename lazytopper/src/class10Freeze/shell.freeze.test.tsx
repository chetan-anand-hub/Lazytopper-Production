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
import { cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { setMatchMediaMatches } from "../test/setup";

vi.mock("../context/AuthContext", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../context/AuthContext")>();
  return { ...actual, useAuth: () => ({ user: { uid: "u-freeze" }, loading: false, logout: vi.fn(async () => {}) }) as unknown as ReturnType<typeof actual.useAuth> };
});
const FREE = { tier: "free", isPremium: false, isTrialActive: false, isTrialExpired: false, daysLeftInTrial: 0, status: { tier: "free", plan: "none" } };
const PASS = { tier: "premium", isPremium: true, isTrialActive: false, isTrialExpired: false, daysLeftInTrial: 0, status: { tier: "premium", plan: "pass_till_boards", passEnd: null } };
const sub = vi.hoisted(() => ({ value: {} as Record<string, unknown>, holds: false }));
vi.mock("../hooks/useSubscription", () => ({ useSubscription: () => sub.value }));
vi.mock("../lib/nav/boardPass", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/nav/boardPass")>();
  return { ...actual, useHoldsBoardPass: () => sub.holds };
});
const prefetched = vi.hoisted(() => ({ list: [] as string[] }));
vi.mock("../lib/nav/bottomNavPrefetch", () => ({ prefetchBottomNavPage: (to: string) => prefetched.list.push(to) }));
vi.mock("../components/desktop/MistakeIntelCard", () => ({ MistakeIntelCard: () => <div data-testid="mi-card" /> }));

const { DesktopShell } = await import("../components/desktop/DesktopShell");
const { BottomNav } = await import("../App");

afterEach(() => {
  cleanup();
  sub.value = FREE;
  sub.holds = false;
});
sub.value = FREE;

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

/** Each tab's [label, target]: the target is what the tab hands its prefetch on pointer-down (the route it opens). */
function tabs(path: string) {
  setMatchMediaMatches(false);
  const { container } = render(
    <MemoryRouter initialEntries={[path]}>
      <BottomNav />
    </MemoryRouter>,
  );
  return [...container.querySelectorAll("[data-lt-bottomnav] button")].map((b) => {
    prefetched.list = [];
    fireEvent.pointerDown(b);
    return [b.textContent, prefetched.list[0] ?? null];
  });
}

const C10_SIDEBAR = [
  ["Home", "/"],
  ["Tutor", null],
  ["Exam Trends", "/exam-trends"],
  ["Practice", "/practice-hub"],
  ["NCERT Hub", "/ncert-class-10"],
  ["Answer Checker", "/check-improve"],
  ["Pricing", "/pricing?source=sidebar"],
  ["Progress & results", "/me"],
  ["Class 12", "/class-12"], // C12-NAV-SWITCH-1: the only addition
];
const C10_TABS = [
  ["Home", "/browse"],
  ["Exam Trends", "/exam-trends"],
  ["Practice", "/practice-hub"],
  ["Check", "/check-improve"],
  ["Pricing", "/pricing?source=bottom-nav"],
];
// NAV-PRICING-1: a Board Pass holder gets "Me" for the 5th tab and no Pricing in the sidebar.
const C10_TABS_PASS = [...C10_TABS.slice(0, 4), ["Progress", "/me"]];
const C10_SIDEBAR_PASS_LABELS = ["Home", "Tutor", "Exam Trends", "Practice", "NCERT Hub", "Answer Checker", "Progress & results", "Class 12"];

describe("C10-FREEZE Part F · DesktopShell on Class 10 pages", () => {
  for (const path of ["/", "/exam-trends", "/practice-hub", "/me", "/topic-hub/triangles"]) {
    it(`${path}: the Class 10 sidebar, label and Mistake Intel card`, () => {
      const s = sidebar(path);
      expect(s.entries, RULE).toEqual(C10_SIDEBAR);
      expect(s.text, RULE).toContain("CBSE · Class 10");
      expect(s.mi, RULE).toBe(true);
    });
  }
  it("Board Pass holder on a Class 10 page: Pricing leaves the sidebar, the rest is unchanged", () => {
    sub.value = PASS;
    const s = sidebar("/exam-trends");
    expect(s.entries.map((e) => e[0]), RULE).toEqual(C10_SIDEBAR_PASS_LABELS);
    expect(s.text, RULE).toContain("CBSE · Class 10");
    expect(s.mi, RULE).toBe(true);
  });

  it("control: /class-120 is a Class 10 path (shell-level), not Class 12", () => {
    const s = sidebar("/class-120");
    expect(s.entries, RULE).toEqual(C10_SIDEBAR);
    expect(s.text, RULE).toContain("CBSE · Class 10");
  });

  it("control: on /class-12 the sidebar is the Class 12 one, labelled Class 12, with no MI card", () => {
    const s = sidebar("/class-12/maths");
    expect(s.entries).not.toEqual(C10_SIDEBAR);
    expect(s.text).toContain("CBSE · Class 12");
    expect(s.text).not.toContain("CBSE · Class 10");
    expect(s.mi).toBe(false);
    // C12-NAV-SWITCH-1: the Class 12 sidebar is unchanged - it still ends at "Class 10" and gains no "Class 12" item.
    expect(s.entries.map((e) => e[0])).toEqual(["Class 12 Home", "Exam Trends", "Test Series", "Class 10"]);
  });
});

describe("C10-FREEZE Part F · BottomNav on Class 10 pages", () => {
  for (const path of ["/browse", "/exam-trends", "/practice-hub", "/check-improve", "/me"]) {
    it(`${path}: the five Class 10 tabs and their targets`, () => {
      expect(tabs(path), RULE).toEqual(C10_TABS);
    });
  }
  it("Board Pass holder: the 5th tab is Me (-> /me)", () => {
    sub.holds = true;
    expect(tabs("/exam-trends"), RULE).toEqual(C10_TABS_PASS);
  });
  it("control: /class-120 keeps the Class 10 tabs", () => {
    expect(tabs("/class-120"), RULE).toEqual(C10_TABS);
  });
  it("control: on /class-12 the tabs are the Class 12 ones", () => {
    expect(tabs("/class-12")).not.toEqual(C10_TABS);
  });
});
