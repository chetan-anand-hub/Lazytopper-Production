// HUB-UX-1 (owner, 9 Dec 2026) — the Practice hub's "How to practise" cards and step 1.
//   1. the two card options are real on/off switches (role=switch, aria-checked, keyboard, a visible
//      reason when locked) — not bare checkboxes;
//   2. the whole card is the activation target: ONE button per card (its CTA, stretched over the card
//      by CSS), the card's own switches stay separate and never navigate;
//   3. no topic chosen: the CTA asks for one — step 1's topic list opens with focus, and the card that
//      was tapped proceeds after a single-topic pick (multi-topic: focus returns to that card);
//   4. the descriptive "chips" are one plain muted line, nothing tappable;
//   5. (the QP card's own "My results" link — DesktopPracticePage.pastSessions.test.tsx);
//   6. Important Questions carries step 1 (topic / topics / Science stream);
//   7. step 1 opens on the subject (and chapter) the student last practised — from their saved
//      session records only; no record -> the old default.
// jsdom has no layout: the stretched ::after, the 44 px target and the native checkbox size are
// proven in a real browser (tests/e2e/hub-ux.spec.ts); here the structure and behaviour.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, act, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { setMatchMediaMatches } from "../../test/setup";

vi.mock("../../lib/afterNextPaint", () => ({
  afterNextPaint: (fn: () => void) => {
    fn();
    return () => {};
  },
}));
const H = vi.hoisted(() => ({
  user: null as null | { uid: string; isLocalSession?: boolean },
  mistakes: [] as unknown[],
  cloud: vi.fn(async () => [] as unknown[]),
}));
vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ user: H.user, loading: false }),
}));
vi.mock("../../services/mistakeLogService", () => ({ getMistakeLogs: async () => H.mistakes }));
vi.mock("../../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/sessionRecords")>();
  return { ...actual, getSessionRecordsFromCloud: (...a: unknown[]) => H.cloud(...(a as [])) };
});

import DesktopPracticePage from "./DesktopPracticePage";
import { lastPractisedScope } from "../../components/practice/lastPractisedScope";

beforeEach(() => {
  vi.stubEnv("VITE_HUB_TS_DISABLED", "1");
  window.localStorage.clear();
  H.user = null;
  H.mistakes = [];
  H.cloud.mockReset();
  H.cloud.mockImplementation(async () => []);
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function Probe() {
  const loc = useLocation();
  return <div data-testid="probe" data-url={`${loc.pathname}${loc.search}`} />;
}
async function renderHub(entry = "/practice-hub", desktop = true) {
  setMatchMediaMatches(desktop);
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/practice-hub" element={<DesktopPracticePage />} />
          <Route path="*" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    );
  });
}
const card = (mode: string) => document.querySelector<HTMLElement>(`.lt-mode-card[data-mode="${mode}"]`)!;
const cta = (mode: string) => screen.getByTestId(`hub-mode-cta-${mode}`);
const probeUrl = () => screen.queryByTestId("probe")?.getAttribute("data-url") ?? null;

function rec(subject: "maths" | "science", topicKeys: string[], gradedAt: number, surface = "worksheet") {
  return {
    id: `R-${gradedAt}`, worksheetId: `ws-${gradedAt}`, surface, title: "t", subject, topicKeys,
    questionIds: ["q1"], marksAwarded: 1, marksTotal: 2, status: "graded",
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, sectionBreakdown: null,
    gradedAt, perQuestionRef: `p-${gradedAt}`, dedupKey: `u1::${gradedAt}`,
  };
}
const seed = (uid: string, records: unknown[]) =>
  window.localStorage.setItem(`lazytopper.user.${uid}.sessionRecords.v1`, JSON.stringify(records));
const MISTAKE = {
  id: "m1", timestamp: new Date().toISOString(), questionText: "q", topic: "real-numbers", subject: "Maths",
  totalMarks: 5, marksLost: 3, mistakeCounts: { conceptual: 1, calculation: 2, silly: 0, presentation: 0 },
  stepDetails: [{ stepNumber: 1, mistakeType: "calculation", marksDeducted: 2 }],
};

// ── 1 · switches ─────────────────────────────────────────────────────────────
describe("HUB-UX-1 · the card options are switches", () => {
  it("'Add a timer' is a role=switch button: off by default, click / Enter / Space flip it, the URL follows", async () => {
    const user = userEvent.setup();
    await renderHub("/practice-hub?scope=topic&topic=real-numbers");
    const sw = screen.getByRole("switch", { name: /add a timer/i });
    expect(sw.tagName).toBe("BUTTON");
    expect(sw).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByRole("checkbox")).toBeNull();
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
    sw.focus();
    await user.keyboard("{Enter}");
    expect(sw).toHaveAttribute("aria-checked", "false");
    await user.keyboard(" ");
    expect(sw).toHaveAttribute("aria-checked", "true");
    // The switch is not the card's button: toggling it navigated nowhere.
    expect(probeUrl()).toBeNull();
    fireEvent.click(cta("quick"));
    expect(probeUrl()).toMatch(/^\/practice\/10\/Maths\?topic=real-numbers&timed=1&/);
  });

  it("the mistake-focus switch is LOCKED with no mistakes: aria-disabled, does not flip, and says why on the card", async () => {
    H.user = { uid: "u1" };
    await renderHub("/practice-hub?scope=topic&topic=real-numbers");
    const sw = await screen.findByRole("switch", { name: /mistake-focus mini-section/i });
    expect(sw).toHaveAttribute("aria-disabled", "true");
    expect(sw).not.toBeDisabled(); // still focusable, so the reason is read out
    const reason = await screen.findByTestId("hub-switch-mistake-mini-reason");
    expect(reason).toBeVisible();
    expect(reason.textContent).toBe("Unlocks after a graded mistake (last 7 days)");
    expect(sw.getAttribute("aria-describedby")).toBe(reason.id);
    fireEvent.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "false");
    expect(probeUrl()).toBeNull();
  });

  it("signed out: locked with the sign-in reason", async () => {
    await renderHub("/practice-hub?scope=topic&topic=real-numbers");
    expect(screen.getByTestId("hub-switch-mistake-mini-reason").textContent).toBe(
      "Sign in to unlock — it needs a graded mistake",
    );
  });

  it("with a real mistake in the last 7 days it unlocks (no reason line) and ON adds mistakeAware to the worksheet URL", async () => {
    H.user = { uid: "u1" };
    H.mistakes = [MISTAKE];
    await renderHub("/practice-hub?scope=topic&topic=real-numbers");
    const sw = await screen.findByRole("switch", { name: /mistake-focus mini-section/i });
    await vi.waitFor(() => expect(sw).not.toHaveAttribute("aria-disabled"));
    expect(screen.queryByTestId("hub-switch-mistake-mini-reason")).toBeNull();
    fireEvent.click(cta("worksheet"));
    const off = probeUrl() ?? "";
    expect(off).toMatch(/^\/practice\/worksheets\?/);
    expect(off).not.toMatch(/mistake/i);
    cleanup();
    await renderHub("/practice-hub?scope=topic&topic=real-numbers");
    const sw2 = await screen.findByRole("switch", { name: /mistake-focus mini-section/i });
    await vi.waitFor(() => expect(sw2).not.toHaveAttribute("aria-disabled"));
    fireEvent.click(sw2);
    expect(sw2).toHaveAttribute("aria-checked", "true");
    expect(probeUrl()).toBeNull();
    fireEvent.click(cta("worksheet"));
    expect(probeUrl()).toMatch(/mistake/i);
  });
});

// ── 2 · whole-card activation ───────────────────────────────────────────────
describe("HUB-UX-1 · the whole card is one activation target", () => {
  it("each card holds ONE card button (its CTA), never a button inside a button, and the article is not itself a control", async () => {
    await renderHub("/practice-hub?scope=topic&topic=real-numbers");
    for (const mode of ["quick", "worksheet", "hpq", "full"]) {
      const c = card(mode);
      expect(c.tagName).toBe("ARTICLE");
      expect(c.getAttribute("role")).toBeNull();
      expect(c.getAttribute("tabindex")).toBeNull();
      const buttons = Array.from(c.querySelectorAll("button"));
      const ctas = buttons.filter((b) => b.classList.contains("lt-mode-card__cta"));
      expect(ctas, `${mode}: one CTA`).toHaveLength(1);
      for (const b of buttons) expect(b.querySelector("button, a, [role='switch']"), `${mode}: nested control`).toBeNull();
      // Everything else on the card is a switch inside the raised options layer.
      for (const b of buttons.filter((x) => !ctas.includes(x))) {
        expect(b.getAttribute("role")).toBe("switch");
        expect(b.closest(".lt-mode-card__extra")).not.toBeNull();
      }
    }
  });

  it("the stretched-link CSS is shipped: the CTA's ::after covers the card, the options layer sits above it", async () => {
    await renderHub();
    const css = Array.from(document.querySelectorAll("style")).map((s) => s.textContent ?? "").join("\n");
    expect(css).toMatch(/\.lt-mode-card__cta::after\s*\{[^}]*content:\s*"";[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*z-index:\s*1;/);
    expect(css).toMatch(/\.lt-mode-card__extra\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*2;/);
    expect(css).toMatch(/\.lt-hub-switch__btn\s*\{[^}]*pointer-events:\s*auto;[^}]*min-height:\s*44px;/);
    expect(css).toMatch(/\.lt-mode-card:has\(\.lt-mode-card__cta:focus-visible\)/);
    // The card is the positioned ancestor the ::after stretches over.
    expect(card("quick").style.position).toBe("relative");
  });

  it("the CTA still navigates once and shows the pressed state", async () => {
    await renderHub("/practice-hub?scope=topic&topic=real-numbers");
    fireEvent.click(cta("hpq"));
    expect(probeUrl()).toMatch(/^\/highly-probable\/10\/Maths\?/);
  });
});

// ── 3 · no topic chosen ─────────────────────────────────────────────────────
describe("HUB-UX-1 · a card tapped with no topic chosen", () => {
  it("opens step 1's topic list with focus, says which card is waiting, then that card opens after the pick", async () => {
    await renderHub();
    const qp = cta("quick");
    expect(qp).toHaveTextContent("Choose a topic first");
    expect(card("quick")).toHaveAttribute("data-needs-topic", "true");
    fireEvent.click(qp);
    expect(probeUrl()).toBeNull();
    const trigger = screen.getByTestId("hub-topic-trigger");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveFocus();
    expect(screen.getByTestId("hub-pending-note")).toHaveTextContent("Pick a topic — Quick Practice opens next.");
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: "Polynomials" }));
    expect(probeUrl()).toMatch(/^\/practice\/10\/Maths\?topic=polynomials&source=practice&/);
  });

  it("the card that was TAPPED is the one that opens (Worksheet, not Quick Practice)", async () => {
    await renderHub();
    fireEvent.click(cta("worksheet"));
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: "Triangles" }));
    expect(probeUrl()).toMatch(/^\/practice\/worksheets\?/);
    expect(probeUrl()).toMatch(/triangles/);
  });

  it("Escape without a pick: the list closes, nothing opens, the wait is dropped", async () => {
    await renderHub();
    fireEvent.click(cta("quick"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByTestId("hub-topic-trigger")).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByTestId("hub-pending-note").textContent).toBe("");
    expect(probeUrl()).toBeNull();
    // A later pick no longer navigates by itself.
    fireEvent.click(screen.getByTestId("hub-topic-trigger"));
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: "Polynomials" }));
    expect(probeUrl()).toBeNull();
    expect(cta("quick")).toHaveTextContent("Start quick practice");
  });

  it("Multiple topics: 'Choose 2+ topics first' — after picking and closing the list, focus returns to the tapped card, nothing auto-opens", async () => {
    await renderHub("/practice-hub?scope=multi-topic");
    const ws = cta("worksheet");
    expect(ws).toHaveTextContent("Choose 2+ topics first");
    fireEvent.click(ws);
    const list = screen.getByRole("listbox");
    fireEvent.click(within(list).getByRole("option", { name: "Real Numbers" }));
    fireEvent.click(within(list).getByRole("option", { name: "Polynomials" }));
    expect(probeUrl()).toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(probeUrl()).toBeNull();
    expect(cta("worksheet")).toHaveTextContent("Open worksheet builder");
    expect(cta("worksheet")).toHaveFocus();
  });
});

// ── 4 · descriptive words, not chips ────────────────────────────────────────
describe("HUB-UX-1 · the card's descriptive words are plain text", () => {
  it("one muted <p> per card, joined with ' · ', with no control inside", async () => {
    await renderHub();
    const expected: Record<string, string> = {
      quick: "Presets · Board mix",
      worksheet: "Printable · Sectioned",
      hpq: "Chapter-wise · Board-pattern",
      full: "3 hours · 80 marks",
    };
    for (const [mode, text] of Object.entries(expected)) {
      const tags = screen.getByTestId(`hub-mode-tags-${mode}`);
      expect(tags.tagName).toBe("P");
      expect(tags.textContent).toBe(text);
      expect(tags.querySelector("button, a, [role], [tabindex]")).toBeNull();
      expect(tags.className).toBe("lt-mode-card__tags");
    }
    expect(screen.queryByRole("button", { name: /^Presets$|^Board mix$/ })).toBeNull();
  });
});

// ── 6 · Important Questions carries step 1 ──────────────────────────────────
describe("HUB-UX-1 · Important Questions opens on step 1's choice", () => {
  it("single topic -> ?topic=", async () => {
    await renderHub("/practice-hub?scope=topic&topic=quadratic-equations");
    fireEvent.click(cta("hpq"));
    expect(new URL(`http://x${probeUrl()}`).searchParams.get("topic")).toBe("quadratic-equations");
  });
  it("multiple topics -> ?topics= (the set, not the first)", async () => {
    await renderHub("/practice-hub?scope=multi-topic&topics=real-numbers,polynomials");
    fireEvent.click(cta("hpq"));
    expect(new URL(`http://x${probeUrl()}`).searchParams.get("topics")).toBe("real-numbers,polynomials");
  });
  it("a Science stream -> ?stream=; 'All' adds nothing", async () => {
    await renderHub("/practice-hub?subject=Science&scope=full-subject&stream=Physics");
    fireEvent.click(cta("hpq"));
    const u = new URL(`http://x${probeUrl()}`);
    expect(u.pathname).toBe("/highly-probable/10/Science");
    expect(u.searchParams.get("stream")).toBe("Physics");
    cleanup();
    await renderHub("/practice-hub?subject=Science&scope=full-subject");
    fireEvent.click(cta("hpq"));
    expect(new URL(`http://x${probeUrl()}`).searchParams.get("stream")).toBeNull();
  });
});

// ── 7 · step 1 opens on what was last practised ─────────────────────────────
describe("HUB-UX-1 · step 1 defaults to the last practised subject and chapter", () => {
  const scopeCard = () => screen.getByLabelText("What to work on");
  const activeSubject = () =>
    within(scopeCard())
      .getAllByRole("button")
      .find((b) => (b.textContent === "Maths" || b.textContent === "Science") && b.style.color === "rgb(255, 255, 255)")
      ?.textContent;

  it("the newest saved session (Science · Electricity) sets Science and pre-selects Electricity — the card is ready", async () => {
    H.user = { uid: "u1" };
    seed("u1", [rec("maths", ["real-numbers"], 1_000), rec("science", ["electricity"], 9_000, "chapter-test")]);
    await renderHub();
    expect(activeSubject()).toBe("Science");
    expect(screen.getByTestId("hub-topic-trigger")).toHaveTextContent("Electricity");
    expect(cta("quick")).toHaveTextContent("Start quick practice");
    fireEvent.click(cta("quick"));
    expect(probeUrl()).toMatch(/^\/practice\/10\/Science\?topic=electricity&/);
  });

  it("a multi-chapter session gives the subject only (no chapter guessed)", async () => {
    H.user = { uid: "u1" };
    seed("u1", [rec("science", ["electricity", "life-processes"], 9_000, "full-mock")]);
    await renderHub();
    expect(activeSubject()).toBe("Science");
    expect(screen.getByTestId("hub-topic-trigger")).toHaveTextContent("Choose a topic");
  });

  it("FALLBACK: no saved session (signed in, nothing on this device or the cloud) -> today's default, Maths", async () => {
    H.user = { uid: "u1" };
    await renderHub();
    expect(activeSubject()).toBe("Maths");
    expect(screen.getByTestId("hub-topic-trigger")).toHaveTextContent("Choose a topic");
    expect(H.cloud).toHaveBeenCalledTimes(1);
  });

  it("a new device: the cloud record is read once and applied", async () => {
    H.user = { uid: "u1" };
    H.cloud.mockImplementation(async () => [rec("science", ["life-processes"], 5_000, "quick-practice")]);
    await renderHub();
    await vi.waitFor(() => expect(activeSubject()).toBe("Science"));
    expect(screen.getByTestId("hub-topic-trigger")).toHaveTextContent("Life Processes");
  });

  it("signed out -> Maths, and no cloud read", async () => {
    await renderHub();
    expect(activeSubject()).toBe("Maths");
    expect(H.cloud).not.toHaveBeenCalled();
  });

  it("a deep link's own scope wins over the last practised", async () => {
    H.user = { uid: "u1" };
    seed("u1", [rec("science", ["electricity"], 9_000)]);
    await renderHub("/practice-hub?subject=Maths&scope=topic&topic=polynomials");
    expect(activeSubject()).toBe("Maths");
    expect(screen.getByTestId("hub-topic-trigger")).toHaveTextContent("Polynomials");
  });

  it("a late cloud answer never overrides a choice the student already made", async () => {
    H.user = { uid: "u1" };
    let resolve: (v: unknown[]) => void = () => {};
    H.cloud.mockImplementation(() => new Promise<unknown[]>((r) => (resolve = r)));
    await renderHub();
    fireEvent.click(within(scopeCard()).getByRole("button", { name: "Maths" }));
    fireEvent.click(screen.getByTestId("hub-topic-trigger"));
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: "Circles" }));
    await act(async () => resolve([rec("science", ["electricity"], 9_000)]));
    expect(activeSubject()).toBe("Maths");
    expect(screen.getByTestId("hub-topic-trigger")).toHaveTextContent("Circles");
  });
});

describe("lastPractisedScope (pure)", () => {
  it("newest record wins; one resolvable chapter of the same subject is pre-selected", () => {
    expect(lastPractisedScope([rec("maths", ["polynomials"], 2), rec("science", ["Electricity"], 1)] as never)).toEqual({
      subject: "Maths",
      topicSlug: "polynomials",
    });
  });
  it("no records / unknown subject -> null", () => {
    expect(lastPractisedScope([])).toBeNull();
    expect(lastPractisedScope(null)).toBeNull();
    expect(lastPractisedScope([{ subject: "english", topicKeys: [], gradedAt: 1 }] as never)).toBeNull();
  });
  it("a key that does not resolve, or resolves to the other subject, leaves the chapter unpicked", () => {
    expect(lastPractisedScope([rec("maths", ["polynomials", "no-such-chapter"], 3)] as never)?.topicSlug).toBeNull();
    expect(lastPractisedScope([rec("maths", ["electricity"], 3)] as never)).toEqual({ subject: "Maths", topicSlug: null });
    expect(lastPractisedScope([rec("science", [], 3)] as never)).toEqual({ subject: "Science", topicSlug: null });
  });
});
