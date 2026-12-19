// TS-ANSWER-KEY-1 (owner report 19 Dec 2026, 19:47 IST) - every Test Series paper's START screen offers the answer key PDF next to
// "Download this test / paper (PDF)", for a student who sits the paper offline. It is the worked-solutions PDF of exactly the paper
// served (exportWorksheetPdf(<paper>, "answers", <code>)), gated exactly like the paper download: an owner downloads it; a free /
// trial / signed-out student on a Test Series paper gets the download paywall; nothing reveals answers until the student taps it.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const sub = vi.hoisted(() => ({ tier: "free" as "free" | "trial" | "premium" }));
vi.mock("../hooks/useSubscription", () => ({
  useSubscription: () => ({
    tier: sub.tier,
    isPremium: sub.tier !== "free",
    isTrialActive: sub.tier === "trial",
    isTrialExpired: false,
    daysLeftInTrial: sub.tier === "trial" ? 5 : 0,
    status: { tier: sub.tier, plan: sub.tier === "premium" ? "pass_till_boards" : "none" },
    hydrated: true,
    startTrial: () => {},
    upgradeToPremium: () => {},
  }),
}));
const auth = vi.hoisted(() => ({ signedIn: true }));
vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: auth.signedIn ? { uid: "student-1", isLocalSession: false, email: "s@x.com" } : null, loading: false }),
}));
vi.mock("../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../services/packs", async (orig) => {
  const actual = await orig<typeof import("../services/packs")>();
  return { ...actual, fetchMyPacks: async () => ({ packs: [], licensee: { name: "", email: "" }, boardPassCredit: null }) };
});
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../components/usage/useFairUse", () => ({
  useFairUse: () => ({ limit: null, clearLimit: () => {}, noteGraded: () => {}, handleRefusal: async () => false, blockPaperStart: () => false }),
}));
vi.mock("../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/sessionRecords")>();
  return { ...actual, getSessionRecordsFromCloud: async (uid?: string | null) => actual.loadLocalSessionRecords(uid) };
});
const served = vi.hoisted(() => ({ calls: [] as Array<{ surface: string; ids: string[] }> }));
vi.mock("../lib/freshSet/servedHistory", async (orig) => {
  const actual = await orig<typeof import("../lib/freshSet/servedHistory")>();
  return {
    ...actual,
    recordServed: vi.fn((owner: unknown, entry: { surface: string; ids: string[] }) => {
      served.calls.push(entry);
      return (actual.recordServed as (o: unknown, e: unknown) => unknown)(owner, entry);
    }),
  };
});
const pdf = vi.hoisted(() => ({ calls: [] as Array<{ paper: { worksheetId: string; questions: unknown[] }; kind: string; code?: string }> }));
vi.mock("../components/worksheet/worksheetPdfExport", async (orig) => {
  const actual = await orig<typeof import("../components/worksheet/worksheetPdfExport")>();
  return {
    ...actual,
    exportWorksheetPdf: vi.fn(async (paper: { worksheetId: string; questions: unknown[] }, kind: string, code?: string) => {
      pdf.calls.push({ paper, kind, code });
      return "x.pdf";
    }),
  };
});

import ChapterTestPage from "./ChapterTestPage";
import FullMockPage from "./FullMockPage";
import { resetTestSeriesOwnershipForTests } from "../components/testSeries/testSeriesOwnership";
import { resetOwnedPacksCache } from "../components/packs/useOwnedPacks";
import { sectionDisplayNameOf } from "../components/results/sectionTypeLens";

function mount(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/chapter-test/:grade/:subject/:topicKey" element={<ChapterTestPage />} />
        <Route path="/full-mock/:grade/:subject" element={<FullMockPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  pdf.calls = [];
  served.calls = [];
  auth.signedIn = true;
  resetTestSeriesOwnershipForTests();
  resetOwnedPacksCache();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ enforced: false }), { status: 200 })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const SURFACES = [
  { name: "Chapter Test (series)", url: "/chapter-test/10/Science/chemical-reactions-and-equations?series=1", start: /Start the test/, paper: /Download this test/ },
  { name: "Full Mock (series)", url: "/full-mock/10/maths?paper=1", start: /Start the mock/, paper: /Download this paper/ },
] as const;

describe.each(SURFACES)("TS-ANSWER-KEY-1 · Class 10 $name start screen", ({ url, start, paper }) => {
  it("an owner: '↓ Answer key (PDF)' beside the paper download; a tap exports the ANSWERS of the very paper served, with its code", async () => {
    sub.tier = "premium";
    mount(url);
    await screen.findByRole("button", { name: start }, { timeout: 60000 });
    const key = await screen.findByTestId("start-answer-key");
    expect(key.textContent).toMatch(/Answer key \(PDF\)/);
    expect(screen.queryByTestId("start-answer-key-paywall")).toBeNull();
    // nothing is exported (no answers revealed) until the student taps it
    expect(pdf.calls).toHaveLength(0);
    served.calls = [];
    fireEvent.click(key);
    await waitFor(() => expect(pdf.calls).toHaveLength(1));
    // Review nit 1: a key-only export records the paper as served, exactly like the paper download.
    await waitFor(() => expect(served.calls.map((c) => c.ids)).toContainEqual(pdf.calls[0].paper.questions.map((q) => String((q as { id?: unknown }).id ?? ""))));
    await waitFor(() => expect((screen.getByRole("button", { name: paper }) as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: paper }));
    await waitFor(() => expect(pdf.calls).toHaveLength(2));
    const [ans, qs] = pdf.calls;
    expect(ans.kind).toBe("answers");
    expect(qs.kind).toBe("questions");
    // the same paper and the same printed code as "Download this test / paper"
    expect(ans.paper.worksheetId).toBe(qs.paper.worksheetId);
    expect(ans.paper.questions).toEqual(qs.paper.questions);
    expect(ans.code).toBe(qs.code);
    expect(ans.code).toBeTruthy();
    // Scope extension (owner 19 Dec, 19:54 IST): the start screen names D / E by the rows actually in them.
    const qsOf = (sec: string) => (ans.paper.questions as Array<{ section?: string; format?: string; marks?: number }>).filter((q) => q.section === sec);
    for (const row of document.querySelectorAll(".lt-ct__bp-row")) {
      const sec = row.querySelector(".lt-ct__sec-tag")?.textContent ?? "";
      if (sec !== "D" && sec !== "E") continue;
      const want = sectionDisplayNameOf(sec, qsOf(sec).map((q) => ({ format: q.format, marks: q.marks })));
      if (want) expect(row.textContent, `section ${sec}`).toContain(want);
    }
  }, 90000);

  it("Class 10 Science chapter test 'Chemical reactions' (owner screenshot): D is named for its rows, never 'Long / case' over case studies", async () => {
    sub.tier = "premium";
    mount(SURFACES[0].url);
    await screen.findByRole("button", { name: /Start the test/ }, { timeout: 60000 });
    fireEvent.click(await screen.findByTestId("start-answer-key"));
    await waitFor(() => expect(pdf.calls).toHaveLength(1));
    const d = (pdf.calls[0].paper.questions as Array<{ section?: string; format?: string; marks?: number }>).filter((q) => q.section === "D");
    const name = sectionDisplayNameOf("D", d.map((q) => ({ format: q.format, marks: q.marks })));
    const row = [...document.querySelectorAll(".lt-ct__bp-row")].find((r) => r.querySelector(".lt-ct__sec-tag")?.textContent === "D")!;
    expect(row.textContent).toContain(name ?? "Long / case");
    if (d.length > 0 && d.every((q) => /case/i.test(String(q.format)) && q.marks === 4)) expect(row.textContent).toMatch(/Case-based/);
  }, 90000);

  it.each(["free", "trial"] as const)("a %s account: the answer key opens the download paywall, never the PDF", async (tier) => {
    sub.tier = tier;
    mount(url);
    await screen.findByRole("button", { name: start }, { timeout: 60000 });
    expect(screen.queryByTestId("start-answer-key")).toBeNull();
    fireEvent.click(await screen.findByTestId("start-answer-key-paywall"));
    expect(await screen.findByTestId("download-paywall")).toBeTruthy();
    expect(pdf.calls).toHaveLength(0);
  }, 90000);

  it("signed out: the answer key opens the download paywall, never the PDF", async () => {
    auth.signedIn = false;
    sub.tier = "free";
    mount(url);
    await screen.findByRole("button", { name: start }, { timeout: 60000 });
    expect(screen.queryByTestId("start-answer-key")).toBeNull();
    fireEvent.click(await screen.findByTestId("start-answer-key-paywall"));
    expect(await screen.findByTestId("download-paywall")).toBeTruthy();
    expect(pdf.calls).toHaveLength(0);
  }, 90000);
});
