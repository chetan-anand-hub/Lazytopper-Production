// C12-FREE-SIGNEDOUT-1 (owner ruling 26 Dec 2026) - a signed-out visitor opens and sits a Class 12 product's first chapter test and first
// full paper without signing in (Class 10's TS-FREE-SIGNEDOUT flow, unchanged): submit marks, writes and sends nothing and asks for sign-in;
// after sign-in the same paper has the answers back. Every other Class 12 paper, and the kill switch, keep the sign-in-first path.
// MUTATIONS: M1 drop the `pc` branch of signedOutSitting -> the two flow tests red; M2 drop `number === 1` -> "paper 2" red;
//            M3 restore on `!!seriesTest` only -> the chapter flow's "answers back" red.
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string; isLocalSession: boolean; email: string } }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => ({
    tier: "free",
    isPremium: false,
    isTrialActive: false,
    isTrialExpired: false,
    daysLeftInTrial: 0,
    status: { tier: "free", plan: "none" },
    hydrated: true,
    startTrial: () => {},
    upgradeToPremium: () => {},
  }),
}));
vi.mock("../../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));
vi.mock("../../services/firebaseClient", () => ({ firestoreDb: null }));
vi.mock("../../components/usage/useFairUse", () => ({
  useFairUse: () => ({ limit: null, clearLimit: () => {}, noteGraded: () => {}, handleRefusal: async () => false, blockPaperStart: () => false }),
}));

import Class12App from "./Class12App";
import { loadLocalSessionRecords } from "../../services/sessionRecords";
import { isC12SignedOutSample, SIGNED_OUT_ATTEMPT_KEY } from "../../lib/testSeries/signedOutAttempt";
import { setMatchMediaMatches } from "../../test/setup";

const SIGNED_IN = { uid: "student-12-new", isLocalSession: false, email: "n@x.com" };
const CT1 = "/class-12/maths/standard/test-series/ct/1";
const FM1 = "/class-12/maths/standard/test-series/fm/1";

function LoginProbe() {
  return <p data-testid="login-page">{new URLSearchParams(useLocation().search).get("redirect")}</p>;
}
function mount(url: string) {
  setMatchMediaMatches(true);
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/class-12/*" element={<Class12App />} />
        <Route path="/login" element={<LoginProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}
const c12 = Object.fromEntries(["std", "app", "chem", "phys"].map((k) => [k, { owns: false, freeTest: { paperKey: null, checksPerPaper: 2, used: 0 } }]));
const fetchSpy = vi.fn(
  async (_u: unknown, _init?: RequestInit) => new Response(JSON.stringify({ packs: [], licensee: { name: "", email: "" }, c12, enforced: false }), { status: 200 }),
);
const START = /Start the (test|mock)/;
const selected = () => (document.querySelector(".lt-ct__opt--sel")?.textContent ?? "").trim();

beforeEach(() => {
  auth.user = null;
  localStorage.clear();
  sessionStorage.clear();
  fetchSpy.mockClear();
  vi.stubEnv("VITE_TS_C12_ENABLED", "1");
  vi.stubEnv("VITE_C12_CHEM", "1");
  vi.stubEnv("VITE_C12_PHYS", "1");
  vi.stubGlobal("fetch", fetchSpy);
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("C12-FREE-SIGNEDOUT-1", () => {
  it.each([
    ["chapter test 1", CT1],
    ["full paper 1", FM1],
  ])("%s: sits signed out, submit sends nothing and asks for sign-in, the answers are back after sign-in", async (_n, url) => {
    mount(url);
    expect((await screen.findByTestId("ts-signed-out-note", {}, { timeout: 60000 })).textContent).toMatch(/not signed in/);
    fireEvent.click(await screen.findByRole("button", { name: START }, { timeout: 60000 }));
    await waitFor(() => expect(document.querySelector(".lt-ct__opt")).not.toBeNull(), { timeout: 30000 });
    fireEvent.click(document.querySelectorAll<HTMLButtonElement>(".lt-ct__opt")[1]);
    const picked = selected();
    expect(picked).not.toBe("");
    fireEvent.click(document.querySelector(".lt-ct__exit") as HTMLElement);
    fireEvent.click(await screen.findByRole("button", { name: /Submit now/ }));
    expect(await screen.findByTestId("ts-sign-in-to-mark")).toBeTruthy();
    expect(loadLocalSessionRecords(null)).toHaveLength(0);
    expect(fetchSpy.mock.calls.filter(([, init]) => (init?.method ?? "GET").toUpperCase() !== "GET")).toHaveLength(0);
    expect(sessionStorage.getItem(SIGNED_OUT_ATTEMPT_KEY)).not.toBeNull();
    fireEvent.click(screen.getByTestId("ts-sign-in-to-mark-go"));
    expect((await screen.findByTestId("login-page")).textContent).toBe(url);
    cleanup();

    auth.user = SIGNED_IN;
    mount(url);
    expect(await screen.findByTestId("ts-signed-out-restored", {}, { timeout: 60000 })).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: START }));
    await waitFor(() => expect(document.querySelector(".lt-ct__opt")).not.toBeNull(), { timeout: 30000 });
    expect(selected()).toBe(picked);
    expect(screen.queryByTestId("login-page")).toBeNull();
  }, 180000);

  it.each([
    ["chemistry chapter test 1", "/class-12/chemistry/test-series/ct/1"],
    ["physics full paper 1", "/class-12/physics/test-series/fm/1"],
    ["applied chapter test 1", "/class-12/maths/applied/test-series/ct/1"],
  ])("%s opens signed out", async (_n, url) => {
    mount(url);
    expect(await screen.findByTestId("ts-signed-out-note", {}, { timeout: 60000 })).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: START }, { timeout: 60000 }));
    await waitFor(() => expect(document.querySelector(".lt-ct__opt")).not.toBeNull(), { timeout: 30000 });
    expect(screen.queryByTestId("login-page")).toBeNull();
  }, 120000);

  it.each([
    ["chapter test 2", "/class-12/maths/standard/test-series/ct/2"],
    ["full paper 2", "/class-12/maths/standard/test-series/fm/2"],
  ])("paper 2 is not a sample: %s still signs in first", async (_n, url) => {
    mount(url);
    fireEvent.click(await screen.findByRole("button", { name: START }, { timeout: 60000 }));
    expect((await screen.findByTestId("login-page")).textContent).toBe(url);
    expect(screen.queryByTestId("ts-signed-out-note")).toBeNull();
  }, 90000);

  it("kill switches: Class 12's own, and the shared one, restore sign-in first on the page and in the free-test line", async () => {
    const paper = { classLevel: "12" as const, number: 1 };
    expect(isC12SignedOutSample(paper)).toBe(true);
    expect(isC12SignedOutSample({ ...paper, number: 2 })).toBe(false);
    expect(isC12SignedOutSample(null)).toBe(false);
    mount("/class-12/maths/standard/test-series");
    expect((await screen.findByTestId("c12-ts-free", {}, { timeout: 60000 })).textContent).toContain("no sign-in needed");
    cleanup();
    vi.stubEnv("VITE_TS_FREE_SIGNEDOUT_DISABLED", "1");
    expect(isC12SignedOutSample(paper)).toBe(false);
    vi.stubEnv("VITE_TS_FREE_SIGNEDOUT_DISABLED", "");
    vi.stubEnv("VITE_C12_FREE_SIGNEDOUT_DISABLED", "1");
    expect(isC12SignedOutSample(paper)).toBe(false);
    mount("/class-12/maths/standard/test-series");
    expect((await screen.findByTestId("c12-ts-free", {}, { timeout: 60000 })).textContent).toContain("Sign in, then take your first test free");
    cleanup();
    mount(CT1);
    fireEvent.click(await screen.findByRole("button", { name: START }, { timeout: 60000 }));
    expect((await screen.findByTestId("login-page")).textContent).toBe(CT1);
  }, 150000);
});
