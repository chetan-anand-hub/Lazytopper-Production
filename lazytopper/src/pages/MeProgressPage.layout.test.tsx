/**
 * ME-PROGRESS-3 - the rebuilt /me Progress page (final mock-up, 14 Dec 2026): ONE navy "Where you stand" card, the awaiting strip,
 * Fix these first (concepts, weak = conceptual only), Easy marks, Left blank, Chapter coverage, This week, the Board Pass offer
 * (only without a Board Pass) and the fold; the first-run sample for a student with no graded work; a result opens in-page.
 *
 * ★ HARNESS NOTE (#490): the page is rendered inside ONE MemoryRouter (the app's always-present outer router); it never builds one.
 * Every "absent" assertion is paired with a control that renders the thing.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { RungTrend, WindowedProgress } from "../services/progressStore";
import type { SessionRecord } from "../services/sessionRecords";

const mockGetWindowedProgress = vi.fn();
vi.mock("../services/progressStore", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/progressStore")>()),
  getWindowedProgress: (...a: unknown[]) => mockGetWindowedProgress(...a),
  getRecentSessions: vi.fn(() => []),
  getActivitySummary: vi.fn(() => ({ worksheets: 0, chapterTests: 0, fullMocks: 0, practiceAttempts: 0 })),
  getTopicTrendFromCloud: vi.fn(async () => ({ window: "month", trend: null, points: [] })),
  isShortSpan: () => false,
}));
const mockMistakes = vi.hoisted(() => ({ entries: [] as unknown[] }));
vi.mock("../services/mistakeLogService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/mistakeLogService")>()),
  getMistakeLogHistoryFromCloud: vi.fn(async () => ({ entries: mockMistakes.entries, complete: true })),
}));
vi.mock("../services/adaptivePracticeEngine", () => ({ getWrongConceptsForTopic: () => [] }));
vi.mock("../components/subscription/UpgradeSheet", () => ({ UpgradeSheet: () => <div data-testid="upgrade-sheet" /> }));
vi.mock("../hooks/useIsDesktop", () => ({ useIsDesktop: () => true }));
const sub = vi.hoisted(() => ({ status: { tier: "free" } as { tier: string }, hydrated: true }));
vi.mock("../hooks/useSubscription", () => ({
  useSubscription: () => ({ status: sub.status, isPremium: sub.status.tier !== "free", hydrated: sub.hydrated }),
}));
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "u-1", displayName: "Asha" }, loading: false, mistakeLogsHydrated: true }),
}));
const read = vi.hoisted(() => ({ records: [] as unknown[] }));
// The real read runs (so every mount of the key and the page agree); only the device's saved records are seeded.
vi.mock("../services/sessionRecords", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/sessionRecords")>()),
  loadLocalSessionRecords: () => read.records,
}));
vi.mock("../services/firestoreSdk", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/firestoreSdk")>()),
  isFirestoreEnabled: () => false,
}));
vi.mock("../services/importantQuestionsResults", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/importantQuestionsResults")>()),
  loadIqChecks: async () => [],
}));
const pending = vi.hoisted(() => ({ papers: [] as Array<{ surface: string; href: string }> }));
vi.mock("../components/home/usePendingPapers", () => ({
  usePendingPapers: () => ({ uid: "u-1", papers: pending.papers }),
}));
vi.mock("../components/meResults/MeResultSheet", () => ({
  default: ({ row }: { row: { record: { id: string } } }) => <div data-testid="me-result-sheet-stub">{row.record.id}</div>,
}));

import MeProgressPage from "./MeProgressPage";
import { buildMeResults } from "../components/meResults/meResultsModel";
import { __resetMeResultsMemo } from "../components/meResults/meResultsData";
import { bankIndexEntries } from "../data/bankChapters/bankIdIndex";
import { dayTone, DAY_TONE_COLOUR, dailyQuestions } from "../components/meProgress/progressModel";
import { redoGroupsFrom } from "../components/meProgress/fixModel";
import { conceptSetPathFor } from "../lib/desktop/conceptSetPath";

const DAY = 86_400_000;

const rung = (key: string, label: string, over: Partial<RungTrend> & Record<string, unknown> = {}): RungTrend =>
  ({ key, label, before: 40, now: 55, delta: 15, sampleBefore: 6, sampleNow: 8, spanDays: 30, ...over }) as RungTrend;

const mathsRung = rung("maths", "Maths", { marksAvailable: 80, marksScored: 50, marksKnowledge: 12 });

function concept(key: string, label: string, chapter: string, knowledge: number): RungTrend {
  return rung(key, label, { marksAvailable: 10, marksScored: 5, marksKnowledge: knowledge, marksKnowledgeWonBack: 0, chapter, examConcept: true } as never);
}

function windowed(over: Record<string, unknown> = {}): WindowedProgress {
  return {
    window: "month",
    totals: null,
    subjectTotals: {},
    subjects: [mathsRung],
    topics: [],
    concepts: [],
    sections: [],
    mistakeTypes: [],
    activity: { worksheets: 0, chapterTests: 0, fullMocks: 0, checks: 0, practiceAttempts: 0, gradedAnswers: 0 },
    activitySpanDays: 30,
    ...over,
  } as unknown as WindowedProgress;
}

function rec(id: string, surface: SessionRecord["surface"], awarded: number, total: number, gradedAt: number, qs = 3): SessionRecord {
  return {
    id, worksheetId: `ws-${id}`, surface, title: `Maths ${id}`, subject: "maths", topicKeys: [], questionIds: Array.from({ length: qs }, (_, i) => `q${i}`),
    marksAwarded: awarded, marksTotal: total, status: "graded", fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null, gradedAt, perQuestionRef: id, dedupKey: `u-1::${id}`,
  } as unknown as SessionRecord;
}

const setRows = (records: SessionRecord[]) => {
  read.records = records;
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/me"]}>
      <MeProgressPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  sub.status = { tier: "free" };
  sub.hydrated = true;
  read.records = [];
  __resetMeResultsMemo();
  pending.papers = [];
  mockMistakes.entries = [];
  mockGetWindowedProgress.mockResolvedValue(windowed());
});

describe("no history: the whole layout as a clearly-marked sample", () => {
  beforeEach(() => {
    mockGetWindowedProgress.mockResolvedValue(windowed({ subjects: [] }));
  });

  it("fills every card with the example student, tags each, and offers ONE first-test CTA", async () => {
    renderPage();
    const first = await screen.findByTestId("me-first-run");
    // every card of the layout is there, filled with sample data ...
    for (const id of ["me-summary", "me-awaiting", "me-fix", "me-easy-marks", "me-left-blank", "me-coverage", "me-effort"]) {
      expect(within(first).getByTestId(id), id).toBeInTheDocument();
    }
    // ... and EACH is marked as not the student's own
    const tags = within(first).getAllByText("Example — not your marks");
    expect(tags.length).toBeGreaterThanOrEqual(7);
    expect(within(first).getByText(/Aarav/)).toBeInTheDocument();
    // one CTA, to the existing first-test route, carrying Me's back-nav
    const cta = screen.getByTestId("me-first-test-cta");
    expect(cta.textContent).toBe("Take your first test to see your own");
    expect(cta.getAttribute("href")).toContain("/practice/10/Maths");
    expect(cta.getAttribute("href")).toContain("source=me");
    // example links are inert, no Board Pass offer, no real share button
    expect(within(first).queryAllByRole("link")).toHaveLength(1);
    expect(screen.queryByTestId("me-board-pass-offer")).toBeNull();
    expect(screen.queryByText("Share full report with parents")).toBeNull();
  });

  it("CONTROL: a student WITH work gets real cards and no example tag", async () => {
    mockGetWindowedProgress.mockResolvedValue(windowed());
    renderPage();
    await screen.findByTestId("me-summary");
    expect(screen.queryByText("Example — not your marks")).toBeNull();
    expect(screen.queryByTestId("me-first-run")).toBeNull();
  });
});

describe("where you stand", () => {
  it("practice but no full mock: real cards plus the unlock state, never a sample estimate", async () => {
    renderPage();
    const locked = await screen.findByTestId("me-estimate-locked");
    expect(locked.textContent).toContain("1 more full mock unlocks your board estimate");
    const cta = screen.getByTestId("me-estimate-cta");
    expect(cta.getAttribute("href")).toContain("/full-mock/10/Maths");
    expect(cta.getAttribute("href")).toContain("returnTo=%2Fme");
    expect(screen.queryByTestId("me-estimate")).toBeNull();
  });

  it("2+ eligible full mocks: the predicted range, the 0-80 bar with the last mock, and 'See every test (N)' opens a row in-page", async () => {
    const now = Date.now();
    setRows([rec("FM-1", "full-mock", 60, 80, now - 5 * DAY), rec("FM-2", "full-mock", 52, 80, now - 3 * DAY), rec("FM-3", "full-mock", 56, 80, now - 1 * DAY)]);
    renderPage();
    expect((await screen.findByTestId("me-estimate-range")).textContent).toBe("51–59");
    expect(screen.getByTestId("me-estimate-band")).toBeInTheDocument();
    expect(screen.getAllByText("Last mock: 56").length).toBeGreaterThan(0);
    const toggle = await screen.findByTestId("me-trend-list-toggle");
    expect(toggle.textContent).toContain("See every test (3)");
    fireEvent.click(toggle);
    const list = screen.getByTestId("me-trend-list");
    // newest first
    expect(within(list).getAllByRole("button")[0].textContent).toContain("56/80");
    fireEvent.click(within(list).getAllByRole("button")[0]);
    expect((await screen.findByTestId("me-result-sheet-stub")).textContent).toBe("FM-3");
  });

  it("one full mock is not enough, and the share button is the full-report one", async () => {
    setRows([rec("FM-1", "full-mock", 60, 80, Date.now() - DAY)]);
    renderPage();
    expect(await screen.findByTestId("me-estimate-locked")).toBeInTheDocument();
    expect(screen.getByTestId("share-with-parents-me").textContent).toContain("Share full report with parents");
  });
});

describe("awaiting strip", () => {
  it("names the sheets waiting, per surface; hidden at zero", async () => {
    pending.papers = [
      { surface: "worksheet", href: "/practice/worksheets?upload=W1&source=home" },
      { surface: "worksheet", href: "/x" },
      { surface: "full-mock", href: "/y" },
    ];
    renderPage();
    const strip = await screen.findByTestId("me-awaiting");
    expect(strip.textContent).toContain("3 answer sheets waiting to be graded");
    expect(strip.textContent).toContain("2 worksheets");
    expect(strip.textContent).toContain("1 mock");
    expect(strip.getAttribute("href")).toContain("source=me");
  });

  it("CONTROL: nothing waiting -> no strip", async () => {
    renderPage();
    await screen.findByTestId("me-summary");
    expect(screen.queryByTestId("me-awaiting")).toBeNull();
  });
});

describe("Fix these first", () => {
  const chapterRung = (key: string, label: string, knowledge: number) =>
    rung(key, label, { marksAvailable: 10, marksScored: 5, marksKnowledge: knowledge, marksKnowledgeWonBack: key === "polynomials" ? 1 : 0 } as never);

  it("(a) lists every weak AREA (chapter) the sidebar counts, biggest open marks first, top 3 + Show all N; Ask tutor carries the chapter", async () => {
    mockGetWindowedProgress.mockResolvedValue(
      windowed({
        topics: [
          chapterRung("real-numbers", "Real Numbers", 6),
          chapterRung("polynomials", "Polynomials", 5),
          chapterRung("pair-of-linear-equations", "Pair of Linear Equations", 3),
          chapterRung("arithmetic-progressions", "Arithmetic Progressions", 2),
          chapterRung("triangles", "Triangles", 0),
        ],
        concepts: [concept("c1", "Fundamental Theorem of Arithmetic", "real-numbers", 6)],
      }),
    );
    renderPage();
    const list = await screen.findByTestId("me-fix-list");
    const names = within(list).getAllByText(/./, { selector: ".lt-pr__conceptname" }).map((n) => n.textContent);
    expect(names).toHaveLength(3);
    expect(names[0]).toMatch(/Real Numbers/);
    expect(within(list).queryByText(/^Triangles/)).toBeNull(); // careless-only marks never make an area weak
    const more = screen.getByTestId("me-show-more");
    expect(more.textContent).toBe("Show all 4");
    fireEvent.click(more);
    expect(within(screen.getByTestId("me-fix-list")).getAllByText(/./, { selector: ".lt-pr__conceptname" })).toHaveLength(4);
    const row = screen.getByTestId("me-fix-real-numbers");
    expect(row.textContent).toContain("6 marks");
    expect(row.textContent).toContain("Concept gap");
    expect(row.textContent).toContain("Weakest: Fundamental Theorem of Arithmetic");
    expect(screen.getByTestId("me-fix-polynomials").textContent).toContain("1 mark won back");
    const tutor = screen.getByTestId("me-fix-tutor-real-numbers").getAttribute("href") ?? "";
    expect(tutor.startsWith("/tutor/10/Maths/real-numbers?")).toBe(true);
    const q = new URLSearchParams(tutor.split("?")[1]);
    expect(q.get("source")).toBe("me");
    expect(q.get("returnTo")).toBe("/me#me-fix");
    expect(screen.getByTestId("me-fix-go-real-numbers").getAttribute("href")).toContain("returnTo=%2Fme");
  });

  it("(a2) Fix this on a chapter row opens the FOCUSED set of its weakest concept: href == click target, served ids are in the bank", async () => {
    mockGetWindowedProgress.mockResolvedValue(
      windowed({
        topics: [chapterRung("real-numbers", "Real Numbers", 6)],
        concepts: [concept("c1", "Fundamental Theorem of Arithmetic", "real-numbers", 6)],
      }),
    );
    renderPage();
    const go = await screen.findByTestId("me-fix-go-real-numbers");
    await waitFor(() => expect(go.getAttribute("href")).toContain("focusBankIds="));
    const q = new URLSearchParams((go.getAttribute("href") ?? "").split("?")[1]);
    expect(q.get("strictFocus")).toBe("true");
    const ids = (q.get("focusBankIds") ?? "").split(",").filter(Boolean);
    expect(ids.length).toBeGreaterThan(0);
    expect(Number(q.get("count"))).toBeGreaterThan(0);
    const inBank = new Set(Array.from(bankIndexEntries()).map(([id]) => String(id)));
    for (const id of ids) expect(inBank.has(id), id).toBe(true);
  });

  it("(b) the exact-set URL a concept's Fix this opens carries focusBankIds + strictFocus + count", () => {
    const href = conceptSetPathFor("Maths", { label: "Fundamental Theorem of Arithmetic", chapter: "real-numbers" }, { kind: "exact", ids: ["a1", "a2", "a3"], count: 3 }, { source: "me", returnTo: "/me", backLabel: "Back to Progress" });
    const q = new URLSearchParams(href.split("?")[1]);
    expect(q.get("focusBankIds")).toBe("a1,a2,a3");
    expect(q.get("strictFocus")).toBe("true");
    expect(q.get("count")).toBe("3");
    expect(q.get("source")).toBe("me");
  });

  it("every link on the page carries ?source=me&returnTo=/me", async () => {
    mockGetWindowedProgress.mockResolvedValue(windowed({ concepts: [concept("c1", "Fundamental Theorem of Arithmetic", "real-numbers", 6)], topics: [rung("real-numbers", "Real Numbers", { marksAvailable: 10, marksScored: 5, marksKnowledge: 6, marksKnowledgeWonBack: 0 } as never)] }));
    pending.papers = [{ surface: "worksheet", href: "/practice/worksheets?upload=W1&source=home&returnTo=%2F" }];
    renderPage();
    await screen.findByTestId("me-fix-list");
    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThan(5);
    for (const link of links) {
      const href = link.getAttribute("href") ?? "";
      expect(href, href).toContain("source=me");
      expect(href, href).toContain("returnTo=%2Fme");
    }
  });
});

describe("Easy marks: Re-do opens THOSE questions", () => {
  const ids = Array.from(bankIndexEntries())
    .filter(([, q]) => String(q.topicKey).toLowerCase() === "real-numbers")
    .slice(0, 2)
    .map(([id]) => id);
  const entry = (id: string, questionId: string, concept?: string) =>
    ({
      id, timestamp: new Date().toISOString(), questionText: "q", topic: "real-numbers", subject: "maths", totalMarks: 2, marksLost: 1,
      mistakeCounts: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 }, stepDetails: [{ stepNumber: 1, mistakeType: "calculation", marksDeducted: 1 }],
      questionId, ...(concept ? { concept } : {}),
    }) as never;

  it("(b) the entries' bank ids that resolve become focusBankIds (strict, exact count)", () => {
    expect(ids).toHaveLength(2);
    const groups = redoGroupsFrom([entry("e1", ids[0]), entry("e2", ids[1])], "Maths", { source: "me", returnTo: "/me" });
    expect(groups).toHaveLength(1);
    expect(groups[0].kind).toBe("exact");
    const q = new URLSearchParams((groups[0].path ?? "").split("?")[1]);
    expect(q.get("focusBankIds")).toBe(ids.join(","));
    expect(q.get("strictFocus")).toBe("true");
    expect(q.get("count")).toBe("2");
    expect(q.get("source")).toBe("me");
    expect(q.get("topic")).toBe("real-numbers");
  });

  it("(b) an entry that cannot resolve falls back to the concept at the EXACT numeric marks (never a coarse bucket)", () => {
    const groups = redoGroupsFrom([entry("e1", "ws:W1:q4", "Euclid division")], "Maths", { source: "me", returnTo: "/me" });
    expect(groups[0].kind).toBe("similar");
    const q = new URLSearchParams((groups[0].path ?? "").split("?")[1]);
    expect(q.get("marksMin")).toBe("2");
    expect(q.get("marksMax")).toBe("2");
    expect(q.get("focus")).toBe("Euclid division");
    expect(q.get("focusBankIds")).toBeNull();
  });

  it("the card shows the careless marks and a Re-do button on the page", async () => {
    mockGetWindowedProgress.mockResolvedValue(windowed({ subjects: [{ ...mathsRung, marksKnowledge: 0 } as RungTrend] }));
    mockMistakes.entries = [entry("e1", ids[0]), entry("e2", ids[1])];
    renderPage();
    const card = await screen.findByTestId("me-easy-marks");
    expect(card.textContent).toContain("2 marks");
    const go = within(card).getByTestId("me-easy-cta");
    expect(go.textContent).toBe("Re-do these 2 →");
    expect(go.getAttribute("href")).toContain("focusBankIds=");
  });
});

describe("This week", () => {
  it("(c) bar colours: 0 = red, 1-9 = amber, 10+ = green, with the count and the no-study line", async () => {
    expect([dayTone(0), dayTone(1), dayTone(9), dayTone(10), dayTone(40)]).toEqual(["none", "light", "light", "active", "active"]);
    expect(DAY_TONE_COLOUR).toEqual({ none: "#dc2626", light: "#f59e0b", active: "#34b277" });
    const now = Date.now();
    setRows([rec("WS-1", "worksheet", 5, 10, now, 12), rec("WS-2", "worksheet", 5, 10, now - 2 * DAY, 4)]);
    renderPage();
    const bars = await screen.findByTestId("me-week-bars");
    const cells = Array.from(bars.querySelectorAll<HTMLElement>("[data-tone]"));
    expect(cells).toHaveLength(7);
    const count = (i: number) => cells[i].parentElement?.querySelector(".lt-pr__daycount")?.textContent;
    expect(count(6)).toBe("12");
    expect(cells[6].getAttribute("data-color")).toBe("#34b277");
    expect(cells[4].getAttribute("data-color")).toBe("#f59e0b");
    expect(count(4)).toBe("4");
    expect(cells[0].getAttribute("data-color")).toBe("#dc2626");
    expect(screen.getByTestId("me-no-study").textContent).toBe("5 days with no study this week");
  });

  it("daily counts are real: a day's questions are the questions of that day's graded results", () => {
    const now = Date.UTC(2026, 11, 14, 6, 0, 0);
    setRows([rec("A", "worksheet", 1, 2, now, 7), rec("B", "worksheet", 1, 2, now - 1000, 5)]);
    const rows = buildMeResults(read.records as SessionRecord[], [], () => {
      throw new Error("no IQ check here");
    });
    const bars = dailyQuestions(rows, now);
    expect(bars[6].questions).toBe(12);
    expect(bars.slice(0, 6).every((b) => b.questions === 0)).toBe(true);
  });
});

describe("Board Pass offer", () => {
  it("(d) shown at the bottom to a student WITHOUT a Board Pass ...", async () => {
    renderPage();
    const offer = await screen.findByTestId("me-board-pass-offer");
    expect(within(offer).getByTestId("me-board-pass-cta").getAttribute("href")).toContain("/pricing");
  });

  it("(d) ... and hidden for a Board Pass holder (and while the entitlement is unread)", async () => {
    sub.status = { tier: "premium" };
    const { unmount } = renderPage();
    await screen.findByTestId("me-summary");
    expect(screen.queryByTestId("me-board-pass-offer")).toBeNull();
    unmount();
    sub.status = { tier: "free" };
    sub.hydrated = false;
    renderPage();
    await screen.findByTestId("me-summary");
    expect(screen.queryByTestId("me-board-pass-offer")).toBeNull();
  });
});

describe("what is gone", () => {
  it("has no packs card, old hero bar, journey line, deeper analysis or 'not yet traced' line; the folded explanation stays", async () => {
    renderPage();
    await screen.findByTestId("me-summary");
    for (const id of ["me-hero-bar", "me-journey", "me-deeper-toggle", "me-remainder", "me-drill-topics", "me-picker"]) {
      expect(screen.queryByTestId(id), id).toBeNull();
    }
    expect(screen.queryByText(/not yet traced/i)).toBeNull();
    expect(screen.getByTestId("me-footer").textContent).toContain("How do we count these marks?");
    // the 4-month chip is dropped
    expect(screen.queryByText("4 months")).toBeNull();
    expect(screen.getByText("1 week")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("me-results-button")).toBeInTheDocument());
  });
});

describe("ME-PROGRESS-4 follow-ups on the page", () => {
  it("Left blank opens a TIMED Quick Practice drill for the paper (timed=1), back to its own card", async () => {
    mockGetWindowedProgress.mockResolvedValue(windowed({ subjects: [{ ...mathsRung, marksNotAttempted: 6 } as RungTrend] }));
    mockMistakes.entries = [{ id: "b1", timestamp: new Date().toISOString(), questionText: "q", topic: "real-numbers", subject: "maths", totalMarks: 3, marksLost: 3, mistakeCounts: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, stepDetails: [{ stepNumber: 1, mistakeType: "not-attempted", marksDeducted: 3 }] }] as never;
    renderPage();
    const card = await screen.findByTestId("me-left-blank");
    const href = within(card).getByTestId("me-blank-cta").getAttribute("href") ?? "";
    expect(href.startsWith("/practice/10/Maths?")).toBe(true);
    const q = new URLSearchParams(href.split("?")[1]);
    expect(q.get("timed")).toBe("1");
    expect(q.get("source")).toBe("me");
    expect(q.get("returnTo")).toBe("/me#me-left-blank");
    expect(href).not.toContain("/full-mock/");
    mockMistakes.entries = [];
  });

  it("This week: 'study time' only when a recorded duration exists in the window, else 'days practised' (never an estimate)", async () => {
    const now = Date.now();
    setRows([rec("WS-1", "worksheet", 5, 10, now, 12)]);
    const first = renderPage();
    const effort = await screen.findByTestId("me-effort");
    expect(effort.textContent).toContain("days practised");
    expect(effort.textContent).not.toContain("study time");
    first.unmount();
    setRows([{ ...rec("WS-2", "worksheet", 5, 10, now, 12), durationSec: 5400 } as SessionRecord]);
    renderPage();
    const timed = await screen.findByTestId("me-effort");
    expect(timed.textContent).toContain("study time");
    expect(timed.textContent).toContain("1.5 h");
    expect(timed.textContent).not.toContain("days practised");
  });
});
