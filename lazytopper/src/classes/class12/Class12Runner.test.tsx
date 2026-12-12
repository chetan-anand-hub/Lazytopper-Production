// C12-TS-RUNNER-1 - a Class 12 full paper / chapter test on the CLASS 10 RUNNER (FullMockPage / ChapterTestPage), through Class12App's
// route and the class context: the pinned paper from its own Class 12 bank, the Class 12 record space, the product's own access (a Board
// Pass does NOT unlock it), no tutor / Class 10 offers. Page-level: no grading call is made here (c12Paper.test pins the request).
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const USER = { uid: "student-12", isLocalSession: false, email: "s@x.com" };
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => ({
    tier: "premium",
    isPremium: true,
    isTrialActive: false,
    isTrialExpired: false,
    daysLeftInTrial: 0,
    // a running Board Pass: it must NOT unlock a Class 12 paper
    status: { tier: "premium", plan: "pass_till_boards" },
    hydrated: true,
    startTrial: () => {},
    upgradeToPremium: () => {},
  }),
}));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: USER, loading: false }) }));
vi.mock("../../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));
vi.mock("../../services/firebaseClient", () => ({ firestoreDb: {} }));
const fs = vi.hoisted(() => ({ writes: [] as string[], reads: [] as string[] }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
  collection: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
  query: (r: unknown) => r,
  limit: () => undefined,
  where: () => undefined,
  setDoc: vi.fn(async (ref: { path: string }) => void fs.writes.push(ref.path)),
  getDoc: vi.fn(async (ref: { path: string }) => (fs.reads.push(ref.path), { exists: () => false, data: () => undefined, metadata: { fromCache: false } })),
  getDocs: vi.fn(async (ref: { path: string }) => (fs.reads.push(ref.path), { docs: [], empty: true, metadata: { fromCache: false } })),
  deleteDoc: vi.fn(async () => {}),
}));
const recordReads = vi.hoisted(() => ({ opts: [] as unknown[] }));
vi.mock("../../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/sessionRecords")>();
  return {
    ...actual,
    getSessionRecordsFromCloud: async () => {
      recordReads.opts.push("c10");
      return [];
    },
    getSessionRecordsFromCloudIn: async (_uid: unknown, ns: unknown) => {
      recordReads.opts.push(ns);
      return [];
    },
    getSessionPerQuestion: async () => null,
  };
});

import Class12App from "./Class12App";
import pinned from "../../lib/testSeriesC12/c12PaperIds.json";
import { class12MathsBank } from "../../data/questionBanks/class12/maths/index";
import { setMatchMediaMatches } from "../../test/setup";

const mine = { c12: { std: { owns: false, freeTest: { paperKey: null, checksPerPaper: 2, used: 0 } }, app: { owns: true } } as unknown };

function renderAt(url: string) {
  setMatchMediaMatches(true);
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.stubEnv("VITE_TS_C12_ENABLED", "1");
  fs.writes.length = 0;
  fs.reads.length = 0;
  recordReads.opts.length = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ packs: [{ packId: "test_series:all", sku: "test_series" }], licensee: { name: "", email: "" }, c12: mine.c12 }), { status: 200 })),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe("C12-TS-RUNNER-1 · a Class 12 paper on the Class 10 runner", () => {
  it("Standard full paper 1: the Class 10 Full Mock setup with the pinned C12 paper (38 questions, 80 marks, 3 h), Class 12 records only, no Class 10 offers", async () => {
    const { container } = renderAt("/class-12/maths/standard/test-series/fm/1");
    await screen.findByRole("button", { name: /Start the mock/ }, { timeout: 60000 });
    expect(screen.getByTestId("c12-runner").getAttribute("data-key")).toBe("TS12S-FM-01");
    expect(screen.getByTestId("fm-series-label").textContent).toBe("Test Series · Class 12 Standard (041)");
    expect(screen.getByTestId("fm-title").textContent).toBe("Mathematics (041) Full-Length Paper 1");
    const text = container.textContent ?? "";
    expect(text).toMatch(/38\s*questions/);
    expect(text).toMatch(/80\s*marks/);
    expect(text).toContain("Relations and Functions"); // the 041 unit legend
    // Class 12 record space only; never a Class 10 list read
    expect(recordReads.opts.length).toBeGreaterThan(0);
    expect(recordReads.opts.every((o) => o === "c12")).toBe(true);
    // a Board Pass and the Class 10 Test Series do NOT unlock it: no download, the Class 12 offer only
    expect(screen.queryByText(/Download this paper/)).toBeNull();
    expect(screen.getByTestId("download-with-plan").textContent).toContain("Test Series");
    expect(text).not.toMatch(/Board Pass|official marking scheme|Class 10/);
    // its sitting code is a Class 12 code; no record write went to Class 10's collection
    expect(fs.writes.every((p) => !p.startsWith("sessionRecords/"))).toBe(true);
  }, 90000);

  it("starting it opens the Class 10 sitting screen on the C12 paper (Class 12 rows, MathText)", async () => {
    const { container } = renderAt("/class-12/maths/standard/test-series/fm/1");
    fireEvent.click(await screen.findByRole("button", { name: /Start the mock/ }, { timeout: 60000 }));
    // the sitting shows the pinned paper's first question, from the Class 12 bank (its leading words; MathText splits the rest)
    const firstId = (pinned as Record<string, { ids: string[] }>)["TS12S-FM-01"].ids[0];
    const first = class12MathsBank.find((q) => q.id === firstId)!.questionText.replace(/\\\(|\\\)|\$/g, "");
    const words = first.split(/\s+/).slice(0, 3).join(" ");
    await vi.waitFor(() => expect(container.textContent).toContain(words), { timeout: 20000 });
    expect(container.querySelector(".lt-ct__fs, .lt-ct")).not.toBeNull();
  }, 90000);

  it("Applied chapter test 1 (owned): the Class 10 Chapter Test setup on the pinned C12 test", async () => {
    const { container } = renderAt("/class-12/maths/applied/test-series/ct/1");
    await screen.findByRole("button", { name: /Start the test/ }, { timeout: 60000 });
    expect(screen.getByTestId("ct-series-label").textContent).toBe("Test Series · Class 12 Applied (241)");
    expect(container.textContent).toMatch(/15\s*questions/);
    expect(container.textContent).not.toMatch(/Board Pass|Topic Hub|Class 10/);
    expect(recordReads.opts.every((o) => o === "c12")).toBe(true);
  }, 90000);

  it("an unknown paper number goes back to the product's Test Series page", async () => {
    renderAt("/class-12/maths/standard/test-series/fm/99");
    expect(await screen.findByTestId("c12-test-series", {}, { timeout: 30000 })).toBeTruthy();
  }, 60000);
});
