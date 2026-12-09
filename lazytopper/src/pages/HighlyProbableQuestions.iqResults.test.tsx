// IQ-RESULTS-1 - the Important Questions page keeps a FRESH graded check for "My results".
// The checker is stubbed to its contract (onResult(result, { fromCache, answerKey })); the REAL store
// runs (device copy; Firestore off). Pins: a fresh graded check is saved once with the page's own
// question / chapter / subject; a cache restore and a signed-out visitor save nothing; the page shows
// "My results" for a signed-in student only.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, within, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const auth = vi.hoisted(() => ({ user: null as null | { uid: string; isLocalSession?: boolean } }));
vi.mock("../context/AuthContext", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../context/AuthContext")>();
  return { ...actual, useAuth: () => ({ user: auth.user, loading: false }) };
});
vi.mock("../services/firestoreSdk", () => ({ isFirestoreEnabled: () => false, withFirestore: async () => { throw new Error("off"); } }));
vi.mock("../services/uxTelemetry", () => ({ trackUxEvent: () => {} }));
vi.mock("../ai/aiClient", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../ai/aiClient")>();
  return { ...actual, fetchStepSolution: vi.fn(async () => ({ totalMarks: 3, steps: [] })) };
});
const GRADED = {
  ok: true, totalMarks: 3, marksAwarded: 2, percentage: 67,
  annotatedSteps: [{ stepNumber: 1, studentText: "x", status: "incorrect", marksAwarded: 2, maxMarks: 3, feedback: "f" }],
  mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "n",
};
vi.mock("../components/question/SolutionChecker", () => ({
  SolutionChecker: ({ onResult }: { onResult?: (r: unknown, meta?: { fromCache: boolean; answerKey?: string }) => void }) => (
    <>
      <button type="button" data-testid="stub-fresh" onClick={() => onResult?.(GRADED, { fromCache: false, answerKey: "t:abc" })}>fresh</button>
      <button type="button" data-testid="stub-restore" onClick={() => onResult?.(GRADED, { fromCache: true, answerKey: "t:abc" })}>restore</button>
    </>
  ),
}));
vi.mock("../data/highlyProbableQuestions", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../data/highlyProbableQuestions")>();
  return {
    ...actual,
    getHighlyProbableQuestions: () => [
      {
        topic: "Real Numbers",
        subject: "Maths",
        questions: [
          {
            id: "hpq-written-1", subject: "Maths", topic: "Real Numbers", section: "C", type: "Short",
            marks: 3, likelihood: "High", question: "Prove that the square root of 5 is irrational.",
          },
        ],
      },
    ],
  };
});

import HighlyProbableQuestions from "./HighlyProbableQuestions";
import { loadLocalIqChecks } from "../services/importantQuestionsResults";

beforeEach(() => {
  window.localStorage.clear();
  auth.user = { uid: "stu-1", isLocalSession: false };
});
afterEach(cleanup);

async function openChecker() {
  render(
    <MemoryRouter initialEntries={["/hpq?subject=maths"]}>
      <HighlyProbableQuestions />
    </MemoryRouter>,
  );
  const q = await screen.findByText(/square root of 5 is irrational/);
  let row: HTMLElement | null = q;
  while (row && !within(row).queryByRole("button", { name: "Check my answer" })) row = row.parentElement;
  fireEvent.click(within(row as HTMLElement).getByRole("button", { name: "Check my answer" }));
}

describe("IQ-RESULTS-1 · the page keeps a fresh check", () => {
  it("★★ a FRESH graded check is saved once, with the page's question, chapter and subject", async () => {
    await openChecker();
    fireEvent.click(await screen.findByTestId("stub-fresh"));
    await waitFor(() => expect(loadLocalIqChecks("stu-1")).toHaveLength(1));
    const r = loadLocalIqChecks("stu-1")[0];
    expect(r).toMatchObject({ questionId: "hpq-written-1", questionText: "Prove that the square root of 5 is irrational.", topic: "Real Numbers", subject: "maths", marksAwarded: 2, marksTotal: 3 });
    // the same grade again (a re-render / double callback) is not a second record
    fireEvent.click(screen.getByTestId("stub-fresh"));
    await new Promise((res) => setTimeout(res, 20));
    expect(loadLocalIqChecks("stu-1")).toHaveLength(1);
    // the button counts it
    await waitFor(() => expect(screen.getByTestId("iq-history-button").textContent?.replace(/\s+/g, " ")).toContain("My results · 1"));
  });

  it("★ a cache RESTORE saves nothing", async () => {
    await openChecker();
    fireEvent.click(await screen.findByTestId("stub-restore"));
    await new Promise((res) => setTimeout(res, 30));
    expect(loadLocalIqChecks("stu-1")).toHaveLength(0);
  });

  it("CONTROL: signed out -> no button, nothing saved", async () => {
    auth.user = null;
    await openChecker();
    expect(screen.queryByTestId("iq-history-button")).toBeNull();
    fireEvent.click(await screen.findByTestId("stub-fresh"));
    await new Promise((res) => setTimeout(res, 30));
    expect(window.localStorage.getItem("lazytopper.user.stu-1.iqChecks.v1")).toBeNull();
  });
});
