import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";

// Worksheet BUILDER redesign ("A · Smart default") + FIX A (scope-relative Mistake
// Intelligence with SPLIT honest states). Asserts against the real rendered DOM.
// Runs in CI/Codespaces vitest.

const useAuthMock = vi.fn();
vi.mock("../../context/AuthContext", () => ({ useAuth: () => useAuthMock() }));
vi.mock("../../hooks/useSubjectContext", () => ({ useSubjectContext: () => ({ subject: "Maths" }) }));
// PR-G2a: WorksheetGenerator's default export is now wrapped in RequirePremium.
// This suite runs signed out (useAuthMock returns { user: null }), so the gate
// renders <Navigate to="/login">, MemoryRouter re-renders the same element, and
// the redirect loops SYNCHRONOUSLY - no timeout can fire because the event loop
// never yields, and the worker dies at the heap ceiling.
// Stub the gate: this suite is about Mistake Intelligence, not entitlement.
// Gate behaviour is covered by components/auth/entitlementGating.render.test.tsx.
vi.mock("../auth/RequireAuth", () => ({
  RequirePremium: ({ children }: { children: React.ReactNode }) => children,
  RequireAuth: ({ children }: { children: React.ReactNode }) => children,
}));

// MI-FIX-1 — the worksheet's weak topics now come from the SHARED weak-area rule (loaded on demand);
// here every seeded loss stands for a knowledge gap, so the shared list names the seeded topics.
vi.mock("./worksheetWeakAreas", () => ({
  loadWorksheetWeakMarks: async (_uid: string, topics: Array<{ key: string }>) => {
    const raw = JSON.parse(localStorage.getItem("lazytopper.mistakeLogs.v1:u1") || "[]") as Array<{ topic: string; marksLost: number }>;
    const out = new Map<string, number>();
    for (const e of raw) if (topics.some((t) => t.key === e.topic)) out.set(e.topic, (out.get(e.topic) ?? 0) + e.marksLost);
    return out;
  },
}));
import { act } from "react";
/** Let the lazily-loaded weak areas land (MI-FIX-1). */
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
import WorksheetGenerator from "./WorksheetGenerator";
// BANK-SPLIT-1 PR-2: this suite calls the bank's sync APIs directly, so it preloads every chapter.
import "../../test/preloadBankChapters";

const MISTAKE_KEY = "lazytopper.mistakeLogs.v1:u1";
const signedIn = { user: { uid: "u1", isLocalSession: false } };
const now = () => new Date().toISOString();

/** Surfaces the live router search string so URL-sync assertions can read it. */
function LocationProbe() {
  const loc = useLocation();
  return <div data-testid="loc">{loc.search}</div>;
}
/** Find the drawer topic CHIP (not an MI-box mention) for a topic label. */
const chip = (els: HTMLElement[]) => els.find((el) => el.classList.contains("lt-ws__chip"))!;

// FIX-1 — the builder never invents a topic; it opens from a valid subject + topic in the
// URL (else it redirects to the hub). Every render below supplies real entry context — the
// default single-topic Real Numbers, matching the pre-FIX-1 topics[0] default the suite assumed.
const SINGLE_ENTRY = "/practice/worksheets?subject=Maths&scope=topic&topic=real-numbers";

/** Seed the real Mistake-Intelligence log the selector reads. */
function seedMistakes(entries: Array<Record<string, unknown>>) {
  localStorage.setItem(
    MISTAKE_KEY,
    JSON.stringify(entries.map((e) => ({ id: Math.random().toString(36), timestamp: now(), ...e }))),
  );
}

beforeEach(() => {
  localStorage.clear();
  useAuthMock.mockReturnValue({ user: null });
});
afterEach(cleanup);

describe("WorksheetGenerator — smart-default hero + honest MI toggle", () => {
  it("leads with the smart-default hero + a Preview CTA (nothing generated yet)", () => {
    const { getByText, getAllByText, queryByText } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    expect(getByText(/Board exam mix ·/)).toBeTruthy();
    // The hero carries the Preview CTA (the drawer-foot one appears when Customise opens;
    // the old sticky bar was removed in FIX-4).
    expect(getAllByText(/Preview worksheet/i).length).toBeGreaterThanOrEqual(1);
    expect(queryByText(/worksheet is ready/i)).toBeNull();
  });

  it("MI toggle is always visible (outside the Customise drawer), titled + explained", () => {
    const { getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    const mi = getByTestId("mi-enrich-box");
    expect(mi.closest(".lt-ws__drawer")).toBeNull();
    expect(mi.textContent).toContain("Personalise this worksheet");
    expect(mi.textContent).toContain("Mistake Intelligence");
  });

  it("signed-out: shows a Sign-in CTA that returns to the worksheet (no bare checkbox)", () => {
    const { getByTestId } = render(
      <MemoryRouter initialEntries={["/practice/worksheets?subject=Maths&scope=topic&topic=real-numbers"]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    const mi = getByTestId("mi-enrich-box");
    const cta = mi.querySelector("a.lt-ws__mi-cta") as HTMLAnchorElement | null;
    expect(cta).not.toBeNull();
    expect(cta?.getAttribute("href")).toContain("/login");
    expect(cta?.getAttribute("href")).toContain("redirect=");
    expect(mi.querySelector('[role="switch"]')).toBeNull();
  });

  it("signed-in + NO mistake data at all: the honest 'do it first' copy (locked, no toggle)", () => {
    useAuthMock.mockReturnValue(signedIn); // localStorage cleared → no MI data
    const { getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    const mi = getByTestId("mi-enrich-box");
    expect(mi.className).toContain("locked");
    expect(mi.textContent).toMatch(/Answer Checker|grade a worksheet/i);
    expect(mi.querySelector('[role="switch"]')).toBeNull();
  });
});

describe("WorksheetGenerator — FIX A: scope-relative MI with split honest states", () => {
  it("single topic IS a weak area (with section signal): shows the section-skew toggle", async () => {
    useAuthMock.mockReturnValue(signedIn);
    // Default single-topic scope selects the first Maths topic (Real Numbers).
    seedMistakes([
      { topic: "real-numbers", subject: "Maths", totalMarks: 3, marksLost: 2 }, // → Section C
      { topic: "real-numbers", subject: "Maths", totalMarks: 3, marksLost: 1 },
    ]);
    const { getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    await flush();
    const mi = getByTestId("mi-enrich-box");
    expect(mi.className).not.toContain("locked");
    expect(mi.querySelector('[role="switch"]')).not.toBeNull(); // a real, live toggle
    expect(mi.textContent).toMatch(/weak spots in/i);
    expect(mi.textContent).toContain("Section C");
    expect(mi.textContent).toContain("Real Numbers");
  });

  it("single topic is NOT the weak area: names the TRUE weak topic + one-tap remedy (never 'grade a worksheet first')", async () => {
    useAuthMock.mockReturnValue(signedIn);
    // The weak area is Circles, but the default selected topic is Real Numbers.
    seedMistakes([{ topic: "circles", subject: "Maths", totalMarks: 3, marksLost: 6 }]);
    const { getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    await flush();
    const mi = getByTestId("mi-enrich-box");
    // It must NAME the real weak area, not falsely claim the student has no MI data.
    expect(mi.textContent).toMatch(/your weak area is/i);
    expect(mi.textContent).toContain("Circles");
    expect(mi.textContent).not.toMatch(/grade a worksheet or use check/i);
    // A one-tap remedy (button), not a live enrich toggle.
    const cta = mi.querySelector("button.lt-ws__mi-cta");
    expect(cta).not.toBeNull();
    expect(cta?.textContent).toMatch(/Focus on Circles/i);
    expect(mi.querySelector('[role="switch"]')).toBeNull();
  });

  it("the one-tap remedy focuses the worksheet on the real weak topic", async () => {
    useAuthMock.mockReturnValue(signedIn);
    seedMistakes([{ topic: "circles", subject: "Maths", totalMarks: 3, marksLost: 6 }]);
    const { getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    await flush();
    const mi = getByTestId("mi-enrich-box");
    fireEvent.click(mi.querySelector("button.lt-ws__mi-cta")!);
    // After switching to Circles it becomes the selected topic → its own weak area.
    const after = getByTestId("mi-enrich-box");
    expect(after.textContent).not.toMatch(/your weak area is/i);
  });

  it("(2b) topic IS a weak area but only unknown-band loss: 'already targets it', locked, no toggle", async () => {
    useAuthMock.mockReturnValue(signedIn);
    // Real Numbers (default topic) has loss, but from a non-band totalMarks (unknown section).
    seedMistakes([{ topic: "real-numbers", subject: "Maths", totalMarks: 0, marksLost: 4 }]);
    const { getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    await flush();
    const mi = getByTestId("mi-enrich-box");
    expect(mi.className).toContain("locked");
    expect(mi.textContent).toMatch(/already targets it/i);
    expect(mi.textContent).toContain("Real Numbers");
    expect(mi.querySelector('[role="switch"]')).toBeNull(); // never a section toggle with no signal
  });

  it("(3a) multi-topic: the cross-topic toggle names the weakest IN-SCOPE topic (scope-relative)", async () => {
    useAuthMock.mockReturnValue(signedIn);
    seedMistakes([{ topic: "circles", subject: "Maths", totalMarks: 3, marksLost: 5 }]);
    const { getAllByText, getByText, getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    await flush();
    fireEvent.click(getByText("Customise")); // open the drawer (unified topic picker lives there)
    // Ticking a 2nd topic DERIVES multi-topic scope — no separate Scope control anymore.
    // (Click the drawer CHIP, not the MI-box mention of "Circles".)
    fireEvent.click(getAllByText("Circles").find((el) => el.classList.contains("lt-ws__chip"))!);
    const mi = getByTestId("mi-enrich-box");
    expect(mi.className).not.toContain("locked");
    expect(mi.querySelector('[role="switch"]')).not.toBeNull(); // live cross-topic toggle
    expect(mi.textContent).toMatch(/weight toward/i);
    expect(mi.textContent).toContain("Circles");
  });

  it("(3b) multi-topic excluding the weak area: names it + one-tap 'Add {topic}', then it enriches", async () => {
    useAuthMock.mockReturnValue(signedIn);
    seedMistakes([{ topic: "triangles", subject: "Maths", totalMarks: 3, marksLost: 5 }]);
    const { getByText, getAllByText, getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    await flush();
    fireEvent.click(getByText("Customise"));
    // Tick a NON-weak 2nd topic → derives multi-topic scope, weak area (Triangles) out of scope.
    fireEvent.click(getAllByText("Polynomials").find((el) => el.classList.contains("lt-ws__chip"))!);
    const mi = getByTestId("mi-enrich-box");
    expect(mi.textContent).toMatch(/your weak area is/i);
    expect(mi.textContent).toContain("Triangles");
    const add = mi.querySelector("button.lt-ws__mi-cta");
    expect(add?.textContent).toMatch(/Add Triangles/i);
    expect(mi.querySelector('[role="switch"]')).toBeNull();
    // The one-tap Add brings Triangles into scope → it becomes the in-scope weak topic (3a).
    fireEvent.click(add!);
    expect(getByTestId("mi-enrich-box").textContent).toMatch(/weight toward/i);
  });
});

describe("WorksheetGenerator — Preview step + view-aware Back", () => {
  it("Build → Preview → Generate lands on the ready view; Back returns to the builder", () => {
    const { getByText, getAllByText, queryByText } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    expect(getByText(/Board exam mix ·/)).toBeTruthy();

    fireEvent.click(getAllByText(/Preview worksheet/i)[0]);
    expect(getByText(/Here.s what will be generated/)).toBeTruthy();

    fireEvent.click(getByText(/Generate worksheet/i));
    expect(getByText("Back to generator")).toBeTruthy();
    expect(queryByText(/Here.s what will be generated/)).toBeNull();

    fireEvent.click(getByText("Back to generator"));
    expect(getByText(/Board exam mix ·/)).toBeTruthy();
  });
});

describe("WorksheetGenerator — FIX-1 context-aware entry (the invariant)", () => {
  it("opens autofiltered to the URL topic (never a guessed topics[0])", () => {
    const { getByText } = render(
      <MemoryRouter initialEntries={["/practice/worksheets?subject=Maths&scope=topic&topic=quadratic-equations"]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    // Hero + title reflect the URL topic, not the first catalogue entry (Real Numbers).
    expect(getByText(/Board exam mix · Quadratic Equations/)).toBeTruthy();
    expect(getByText(/Quadratic Equations worksheet/)).toBeTruthy();
  });

  it("no valid subject+topic in the URL → redirects once to the hub (no invented topic)", () => {
    const { getByText, queryByText } = render(
      <MemoryRouter initialEntries={["/practice/worksheets"]}>
        <Routes>
          <Route path="/practice/worksheets" element={<WorksheetGenerator />} />
          <Route path="/practice-hub" element={<div>HUB LANDING</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(getByText("HUB LANDING")).toBeTruthy();
    expect(queryByText(/Board exam mix/)).toBeNull(); // the builder never rendered a guess
  });

  it("drops unknown topic keys and redirects when none survive", () => {
    const { getByText } = render(
      <MemoryRouter initialEntries={["/practice/worksheets?subject=Maths&scope=topic&topic=not-a-real-topic"]}>
        <Routes>
          <Route path="/practice/worksheets" element={<WorksheetGenerator />} />
          <Route path="/practice-hub" element={<div>HUB LANDING</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(getByText("HUB LANDING")).toBeTruthy();
  });
});

describe("WorksheetGenerator — FIX-3 multi-topic MI names the FULL weak set", () => {
  it("names every in-scope weak topic (not just the single weakest)", async () => {
    useAuthMock.mockReturnValue(signedIn);
    seedMistakes([
      { topic: "real-numbers", subject: "Maths", totalMarks: 3, marksLost: 6 },
      { topic: "circles", subject: "Maths", totalMarks: 3, marksLost: 4 },
    ]);
    const { getByText, getAllByText, getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    await flush();
    fireEvent.click(getByText("Customise"));
    // Tick a 2nd topic → multi-topic scope derived from the selection (both topics in scope).
    fireEvent.click(getAllByText("Circles").find((el) => el.classList.contains("lt-ws__chip"))!);
    const mi = getByTestId("mi-enrich-box");
    expect(mi.textContent).toMatch(/weight toward/i);
    // BOTH weak in-scope topics are named — the honest aggregate, not a single hotspot.
    expect(mi.textContent).toContain("Real Numbers");
    expect(mi.textContent).toContain("Circles");
    expect(mi.querySelector('[role="switch"]')).not.toBeNull();
  });
});

describe("WorksheetGenerator — FIX (derive-scope): scope follows the selection, never a stale control", () => {
  it("ticking a 2nd topic promotes to multi-topic; unticking back to one reverts to single", () => {
    const { getByText, getAllByText } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    fireEvent.click(getByText("Customise"));
    // Entry is a single topic (Real Numbers) — the derived label says so.
    expect(getByText(/1 selected .* single topic/i)).toBeTruthy();
    // Tick a 2nd topic WITHOUT touching any scope control → derives multi-topic.
    fireEvent.click(chip(getAllByText("Polynomials")));
    expect(getByText(/2 selected .* multi-topic/i)).toBeTruthy();
    // Untick it → reverts to single topic (never stuck in multi).
    fireEvent.click(chip(getAllByText("Polynomials")));
    expect(getByText(/1 selected .* single topic/i)).toBeTruthy();
  });

  it("keeps the URL in sync with the derived scope — no ticked topic is dropped", () => {
    const { getByText, getAllByText, getByTestId } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
        <LocationProbe />
      </MemoryRouter>,
    );
    fireEvent.click(getByText("Customise"));
    fireEvent.click(chip(getAllByText("Polynomials")));
    const search = getByTestId("loc").textContent ?? "";
    expect(search).toMatch(/scope=multi-topic/);
    // BOTH ticked topics survive into the URL (the #357 live-verify defect: a subset was dropped).
    expect(search).toContain("real-numbers");
    expect(search).toContain("polynomials");
  });

  it("'All topics' derives full-subject scope (every topic in scope)", () => {
    const { getByText } = render(
      <MemoryRouter initialEntries={[SINGLE_ENTRY]}>
        <WorksheetGenerator />
      </MemoryRouter>,
    );
    fireEvent.click(getByText("Customise"));
    fireEvent.click(getByText(/^All topics/));
    expect(getByText(/full subject/i)).toBeTruthy();
  });
});
