// TS-ANSWER-KEY-1 (owner report 19 Dec 2026, 19:47 IST) - the Class 12 Test Series start screens (Maths Standard / Applied, Chemistry;
// chapter tests and full papers) offer "Answer key (PDF)" beside the paper download: the "answers" export of the very paper served,
// gated like the paper (an owner of THAT product downloads it; a non-owner gets the paywall; a Board Pass never unlocks it).
// Harness copied from Class12Runner.test.tsx.
// route and the class context: the pinned paper from its own Class 12 bank, the Class 12 record space, the product's own access (a Board
// Pass does NOT unlock it), no tutor / Class 10 offers. Page-level: no grading call is made here (c12Paper.test pins the request).
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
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

const pdf = vi.hoisted(() => ({ calls: [] as Array<{ paper: { worksheetId: string; questions: Array<{ section?: string; format?: string; marks?: number }> }; kind: string; code?: string }> }));
vi.mock("../../components/worksheet/worksheetPdfExport", async (orig) => {
  const actual = await orig<typeof import("../../components/worksheet/worksheetPdfExport")>();
  return {
    ...actual,
    exportWorksheetPdf: vi.fn(async (paper: never, kind: string, code?: string) => {
      pdf.calls.push({ paper, kind, code });
      return "x.pdf";
    }),
  };
});

import Class12App from "./Class12App";
import { setMatchMediaMatches } from "../../test/setup";

// Applied and Chemistry owned; Standard NOT owned (a Board Pass is running - it must not unlock a Class 12 paper).
const mine = { c12: { std: { owns: false, freeTest: { paperKey: null, checksPerPaper: 2, used: 0 } }, app: { owns: true }, chem: { owns: true } } as unknown };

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
  vi.stubEnv("VITE_C12_CHEM", "1");
  pdf.calls = [];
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

describe("TS-ANSWER-KEY-1 · Class 12 start screens", () => {
  it.each([
    ["Applied chapter test 1", "/class-12/maths/applied/test-series/ct/1", /Start the test/, /Download this test/],
    ["Applied full paper 1", "/class-12/maths/applied/test-series/fm/1", /Start the mock/, /Download this paper/],
    ["Chemistry chapter test 2", "/class-12/chemistry/test-series/ct/2", /Start the test/, /Download this test/],
    ["Chemistry full paper 1", "/class-12/chemistry/test-series/fm/1", /Start the mock/, /Download this paper/],
  ] as const)("%s (owned): the answer key exports the 'answers' of the served paper, with its code", async (_n, url, start, paper) => {
    renderAt(url);
    await screen.findByRole("button", { name: start }, { timeout: 150000 });
    expect(screen.queryByTestId("start-answer-key-paywall")).toBeNull();
    fireEvent.click(await screen.findByTestId("start-answer-key"));
    await waitFor(() => expect(pdf.calls).toHaveLength(1), { timeout: 20000 });
    await waitFor(() => expect((screen.getByRole("button", { name: paper }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: paper }));
    await waitFor(() => expect(pdf.calls).toHaveLength(2), { timeout: 20000 });
    const [ans, qs] = pdf.calls;
    expect([ans.kind, qs.kind]).toEqual(["answers", "questions"]);
    expect(ans.paper.worksheetId).toBe(qs.paper.worksheetId);
    expect(ans.code).toBe(qs.code);
  }, 200000);

  it("Standard full paper 1 (not owned; a Board Pass is running): no answer key download - the paywall control only", async () => {
    renderAt("/class-12/maths/standard/test-series/fm/1");
    await screen.findByRole("button", { name: /Start the mock/ }, { timeout: 150000 });
    expect(screen.queryByTestId("start-answer-key")).toBeNull();
    expect(screen.queryByText(/Download this paper/)).toBeNull();
    const pay = screen.queryByTestId("start-answer-key-paywall");
    if (pay) fireEvent.click(pay);
    expect(pdf.calls).toHaveLength(0);
  }, 200000);

  it("Chemistry chapter test 2 (owner screenshot): D reads 'Long answer' 2 x 5 = 10, never 'Case-based'", async () => {
    const { container } = renderAt("/class-12/chemistry/test-series/ct/2");
    await screen.findByRole("button", { name: /Start the test/ }, { timeout: 150000 });
    const row = [...container.querySelectorAll(".lt-ct__bp-row")].find((r) => r.querySelector(".lt-ct__sec-tag")?.textContent === "D")!;
    expect(row.textContent).toContain("Long answer");
    expect(row.textContent).toContain("2 × 5 = 10");
    expect(row.textContent).not.toMatch(/Case-based/);
  }, 200000);
});
