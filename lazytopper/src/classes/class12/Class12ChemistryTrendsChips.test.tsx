/**
 * CHIPS-2027-1 - Chemistry (043), flag on: (1) /class-12/chemistry/exam-trends renders the SAME Exam Trends component as Class 12
 * Maths from the Chemistry trends data, with its footer link on the Chemistry Test Series page; flag off it is not served.
 * (2) The "Asked in" + "Important for 2027" chips render on a Chemistry paper on the runner (a pinned test paper of real bank ids).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const USER = { uid: "student-12c", isLocalSession: false, email: "s@x.com" };
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => ({
    tier: "free",
    isPremium: false,
    isTrialActive: false,
    isTrialExpired: false,
    daysLeftInTrial: 0,
    status: { tier: "free" },
    hydrated: true,
    startTrial: () => {},
    upgradeToPremium: () => {},
  }),
}));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: USER, loading: false }) }));
vi.mock("../../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));
vi.mock("../../services/firebaseClient", () => ({ firestoreDb: {} }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
  collection: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
  query: (r: unknown) => r,
  limit: () => undefined,
  where: () => undefined,
  setDoc: vi.fn(async () => {}),
  getDoc: vi.fn(async () => ({ exists: () => false, data: () => undefined, metadata: { fromCache: false } })),
  getDocs: vi.fn(async () => ({ docs: [], empty: true, metadata: { fromCache: false } })),
  deleteDoc: vi.fn(async () => {}),
}));
vi.mock("../../services/sessionRecords", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/sessionRecords")>()),
  getSessionRecordsFromCloud: async () => [],
  getSessionRecordsFromCloudIn: async () => [],
  getSessionPerQuestion: async () => null,
}));
// A pinned Chemistry chapter test 1 (Solutions) of real bank ids: trunk has no Chemistry paper pinned yet (CHEM-PAPERS lands later).
vi.mock("../../lib/testSeriesC12/c12ChemPaperIds.json", () => ({
  default: {
    "TS12C-CT-01": {
      ids: [
        "C12C-PYQ-2020-56-5-1-19", "C12C-PYQ-2023-56-1-1-02", "C12C-PYQ-2023-56-2-1-07", "C12C-PYQ-2023-56-2-2-07",
        "C12C-PYQ-2023-56-2-3-07", "C12C-PYQ-2023-56-3-1-09", "C12C-PYQ-2020-56-5-1-21", "C12C-PYQ-2023-56-1-2-19",
        "C12C-PYQ-2024-56-B-17", "C12C-PYQ-2025-56-1-1-17B", "C12C-PYQ-2020-56-2-1-34", "C12C-PYQ-2020-56-B-28B",
        "C12C-PYQ-2023-56-1-1-26", "C12C-PYQ-2018-56-B-24A", "C12C-PYQ-2020-56-3-1-37B",
      ],
      sections: "AAAAAABBBBCCCDD",
      family: "c12-chem",
    },
  },
}));

import Class12App from "./Class12App";
import { setMatchMediaMatches } from "../../test/setup";

const FIRST = "C12C-PYQ-2020-56-5-1-19";
const chemTags = JSON.parse(readFileSync(resolve(__dirname, "../../lib/testSeriesC12/trendTags/chemistry.json"), "utf8")) as {
  rows: Record<string, [string[], string?]>;
};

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
const on = () => {
  vi.stubEnv("VITE_TS_C12_ENABLED", "1");
  vi.stubEnv("VITE_C12_CHEM", "1");
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ packs: [], licensee: { name: "", email: "" }, c12: { chem: { owns: true } } }), { status: 200 })),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe("CHIPS-2027-1 · Chemistry Exam Trends", () => {
  it("flag on: the same Exam Trends component, Chemistry data (8 board exams, 2018-2026, 10 chapters in three bands)", async () => {
    on();
    const { container } = renderAt("/class-12/chemistry/exam-trends");
    const root = await screen.findByTestId("c12-exam-trends");
    expect(root.getAttribute("data-subject")).toBe("chemistry");
    await vi.waitFor(() => expect(container.querySelector("[data-exam-trends=class12-chemistry]")).not.toBeNull(), { timeout: 20000 });
    expect(container.textContent).toContain("8 CBSE board exams, 2018 to 2026");
    expect(container.querySelectorAll("[data-band]").length).toBe(3);
    // Must-crack is open by default: its chapters come from trends.json (Electrochemistry, d- and f-Block, Aldehydes ...)
    expect(container.querySelector('[data-topic-key="c12-chem-electrochemistry"]')).not.toBeNull();
    // the ONE Class 12 Exam Trends subject switcher: Maths | Chemistry (Physics / Biology not listed yet), Chemistry pressed
    const seg = screen.getByTestId("c12-subject-switcher").querySelector(".lt-et-seg")!;
    expect([...seg.querySelectorAll("button")].map((b) => [b.textContent, b.getAttribute("data-to"), b.getAttribute("aria-pressed")])).toEqual([
      ["Maths", "/class-12/maths/standard/exam-trends", "false"],
      ["Chemistry", "/class-12/chemistry/exam-trends", "true"],
    ]);
    const view = container.querySelector("[data-exam-trends]")!.cloneNode(true) as HTMLElement;
    view.querySelectorAll("style").forEach((n) => n.remove());
    expect(view.textContent).toContain("on a 70-mark scale");
    expect(view.textContent).not.toMatch(/80-mark|Calculus|Class 10/);
  }, 60000);

  it("flag off: not served - back to the coming-soon subject page", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    renderAt("/class-12/chemistry/exam-trends");
    expect((await screen.findByTestId("c12-coming-soon")).getAttribute("data-subject")).toBe("chemistry");
  });
});

describe("CHIPS-2027-1 · chips on a Chemistry paper (flag on)", () => {
  it("the Chemistry Test Series footer links its Exam Trends", async () => {
    on();
    renderAt("/class-12/chemistry/test-series");
    const f = await screen.findByTestId("c12-ts-footer", {}, { timeout: 30000 });
    const link = [...f.querySelectorAll("a")].find((a) => a.textContent === "Class 12 Chemistry exam trends");
    expect(link?.getAttribute("href")).toBe("/class-12/chemistry/exam-trends");
    expect(f.textContent).not.toContain("Class 12 Maths exam trends");
  }, 60000);

  it("chapter test 1: the first question shows 'Asked in' and 'Important for 2027' with its reason, from the JSON", async () => {
    on();
    const [years, reason] = chemTags.rows[FIRST];
    expect(years.length).toBeGreaterThan(0);
    expect(typeof reason).toBe("string");
    renderAt("/class-12/chemistry/test-series/ct/1");
    fireEvent.click(await screen.findByRole("button", { name: /Start the test/ }, { timeout: 60000 }));
    expect((await screen.findByTestId("c12-chip-asked", {}, { timeout: 20000 })).textContent).toBe(`Asked in ${years.map((y) => (y === "2020" ? "2020 (Set 56/5/1)" : y)).join(" · ")}`);
    expect(screen.getByTestId("c12-chip-important").textContent).toBe("Important for 2027");
    expect(screen.getByTestId("c12-chip-reason").textContent).toBe(reason);
  }, 90000);
});
