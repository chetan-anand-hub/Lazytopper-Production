/**
 * SUBJECT-SCOPE-1 (9 Dec 2026) — owner report: a HISTORY question uploaded to the Answer Checker was read as
 * MATHEMATICS and graded. Detect can now say a question is from another subject (outOfScope); on the REAL page:
 *   · one question (or a whole read) from another subject → the honest message, NO grade request (so nothing
 *     is charged or recorded), at 360 px and 1280 px;
 *   · a mixed paper → graded; the other-subject question is SENT flagged (the server returns it notGraded
 *     "outOfScope", uncharged) and shown "Not checked — outside Maths and Science".
 * Harness: the FUNNEL-EVENTS-1 page harness (network edges stubbed only).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

const H = vi.hoisted(() => ({
  auth: { user: null as null | Record<string, unknown>, loading: false },
  sub: {
    isPremium: true,
    isTrialExpired: false,
    hydrated: true,
    tier: "premium",
    isTrialActive: false,
    daysLeftInTrial: 0,
    startTrial: (() => {}) as () => void,
    upgradeToPremium: () => {},
    status: { tier: "premium", plan: "none", trialStartDate: null, trialEndDate: null, premiumSince: null },
  },
  detectQuestion: vi.fn(),
  checkSolutionImage: vi.fn(),
  gradeWorksheet: vi.fn(),
  track: vi.fn(),
}));

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => H.auth,
}));
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => H.sub,
}));
vi.mock("../../hooks/useFreeCheckReturn", () => ({ useFreeCheckReturn: () => "none" }));
vi.mock("../../ai/aiClient", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../ai/aiClient")>();
  return {
    ...actual,
    detectQuestion: (...a: unknown[]) => H.detectQuestion(...a),
    checkSolutionImage: (...a: unknown[]) => H.checkSolutionImage(...a),
    gradeWorksheet: (...a: unknown[]) => H.gradeWorksheet(...a),
  };
});
vi.mock("../../analytics/analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../analytics/analytics")>();
  return { ...actual, trackNamedEvent: (...a: unknown[]) => H.track(...a) };
});
// The account writes a SIGNED-IN grade makes — stubbed so no Firestore is reached.
vi.mock("../../services/mistakeIntelligence", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/mistakeIntelligence")>();
  return { ...actual, recordMistake: () => Promise.resolve({ outcome: "logged", bridged: false }) };
});
vi.mock("../../services/practiceInsights", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/practiceInsights")>();
  return { ...actual, recordAttempt: () => "recorded" };
});
vi.mock("../../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/sessionRecords")>();
  return {
    ...actual,
    ensureCheckImproveSessionCode: (...a: unknown[]) => {
      const user = a[3] as { uid?: string } | null | undefined;
      if (!user?.uid) return (actual.ensureCheckImproveSessionCode as (...b: unknown[]) => unknown)(...a);
      return Promise.resolve({ code: "CI-M-REAL-02", name: "Real Numbers · Paper #2", sequence: 2 });
    },
    getSessionRecordsFromCloud: () => Promise.resolve([]),
  };
});
vi.mock("../../services/checkImproveGradeService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/checkImproveGradeService")>();
  return {
    ...actual,
    persistCheckImproveSession: (args: { user?: { uid?: string } | null }) =>
      args.user?.uid ? "recorded" : actual.persistCheckImproveSession(args as never),
  };
});

import DesktopCheckImprovePage from "./DesktopCheckImprovePage";

const SIGNED_IN = { uid: "u1", email: null, phoneNumber: "+919000000000", displayName: null };
const HISTORY_TEXT = "Explain any three causes of the revolt of 1857.";
const HISTORY_READ = {
  ok: true,
  detectedMarks: 3,
  detectedSubject: null,
  detectedTopic: null,
  marksSource: "inferred",
  detectedOutOfScope: true,
  detectedOtherSubject: "History",
  questions: [{ questionNumber: 1, questionText: HISTORY_TEXT, marks: 3, marksSource: "inferred", outOfScope: true, otherSubject: "History" }],
};
const MATHS_READ = {
  ok: true,
  detectedMarks: 3,
  detectedSubject: "Maths",
  detectedTopic: "real-numbers",
  marksSource: "stated",
  questions: [{ questionNumber: 1, questionText: "Prove that root 2 is irrational.", marks: 3, marksSource: "stated" }],
};
const MIXED_READ = {
  ok: true,
  detectedMarks: 2,
  detectedSubject: "Maths",
  detectedTopic: null,
  marksSource: "stated",
  questions: [
    { questionNumber: 1, questionText: "Solve 2x + 3 = 7.", marks: 2, marksSource: "stated" },
    { questionNumber: 2, questionText: "Describe the Salt March of 1930.", marks: 3, marksSource: "stated", outOfScope: true, otherSubject: "History" },
  ],
};
const MIXED_GRADED = {
  ok: true,
  results: [
    { qNumber: 1, couldNotRead: false, totalMarks: 2, marksAwarded: 2, annotatedSteps: [], mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "", notGraded: null },
    { qNumber: 2, couldNotRead: true, totalMarks: 3, marksAwarded: 0, note: "Not checked", notGraded: "outOfScope" },
  ],
  totalQuestions: 2,
  gradedCount: 1,
  pendingCount: 1,
  gradedMarksAwarded: 2,
  gradedMarksTotal: 2,
  worksheetTotalMarks: 5,
};
const MESSAGE = "LazyTopper checks Class 10 Maths and Science answers for now — this looks like a History question.";

function page() {
  return (
    <MemoryRouter initialEntries={["/check-improve"]}>
      <Routes>
        <Route path="/check-improve" element={<DesktopCheckImprovePage />} />
      </Routes>
    </MemoryRouter>
  );
}

function setWidth(px: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: px });
  vi.stubGlobal("matchMedia", (q: string) => {
    const m = /min-width:\s*(\d+)px/.exec(q);
    return {
      matches: m ? px >= Number(m[1]) : false,
      media: q, onchange: null,
      addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
    };
  });
}

async function typeAndReadQuestion(text: string) {
  fireEvent.change(screen.getByLabelText("Type the question"), { target: { value: text } });
  const before = H.detectQuestion.mock.calls.length;
  fireEvent.click(screen.getByRole("button", { name: /(Re-read|Read) the question/ }));
  await waitFor(() => expect(H.detectQuestion).toHaveBeenCalledTimes(before + 1));
  await act(async () => {});
}
function typeAnswer(value: string) {
  fireEvent.click(screen.getByRole("tab", { name: "Type answer" }));
  fireEvent.change(screen.getByLabelText("Type your answer"), { target: { value } });
}
const gradeButton = () => screen.getByRole("button", { name: /Grade my answer|Retry grading/ });

beforeEach(() => {
  window.localStorage.clear();
  H.auth = { user: SIGNED_IN, loading: false };
  H.sub.isPremium = true;
  H.detectQuestion.mockReset().mockResolvedValue(HISTORY_READ);
  H.checkSolutionImage.mockReset();
  H.gradeWorksheet.mockReset().mockResolvedValue(MIXED_GRADED);
  H.track.mockReset();
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 })));
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("SUBJECT-SCOPE-1 — a question from another subject is never graded (Answer Checker, mobile + desktop)", () => {
  for (const width of [360, 1280]) {
    it(`@${width}px: a History question shows the honest message, no Detected chip, and Grade stays off — nothing is sent`, async () => {
      setWidth(width);
      render(page());
      await typeAndReadQuestion(HISTORY_TEXT);
      const notice = await screen.findByTestId("ci-out-of-scope");
      expect(notice.textContent).toContain(MESSAGE);
      expect(notice.getAttribute("role")).toBe("status");
      expect(document.body.textContent).not.toContain("Detected:");
      typeAnswer("The revolt began because of the greased cartridges, annexation and heavy taxes.");
      await act(async () => {});
      expect(gradeButton()).toBeDisabled();
      expect(document.body.textContent).toContain("Only Maths and Science answers can be checked for now.");
      fireEvent.click(gradeButton());
      await act(async () => {});
      expect(H.checkSolutionImage).not.toHaveBeenCalled();
      expect(H.gradeWorksheet).not.toHaveBeenCalled();
    });
  }

  it("AC-TYPED-1: tapping Grade before reading reads the question, then grades NOTHING when it is another subject", async () => {
    setWidth(1280);
    render(page());
    fireEvent.change(screen.getByLabelText("Type the question"), { target: { value: HISTORY_TEXT } });
    typeAnswer("Because of the greased cartridges and annexation.");
    await act(async () => {});
    const grade = gradeButton();
    if (!(grade as HTMLButtonElement).disabled) {
      fireEvent.click(grade);
      await waitFor(() => expect(H.detectQuestion).toHaveBeenCalledTimes(1));
      await act(async () => {});
      await screen.findByTestId("ci-out-of-scope");
    }
    expect(H.checkSolutionImage).not.toHaveBeenCalled();
    expect(H.gradeWorksheet).not.toHaveBeenCalled();
  });

  it("CONTROL — a Maths read is unchanged: Detected chip, no notice, Grade enabled", async () => {
    setWidth(1280);
    H.detectQuestion.mockResolvedValue(MATHS_READ);
    render(page());
    await typeAndReadQuestion("Prove that root 2 is irrational.");
    expect(screen.queryByTestId("ci-out-of-scope")).toBeNull();
    expect(screen.queryByTestId("ci-out-of-scope-rows")).toBeNull();
    expect(document.body.textContent).toContain("Detected:");
    typeAnswer("Let root 2 = p/q in lowest terms ...");
    await waitFor(() => expect(gradeButton()).not.toBeDisabled());
  });

  for (const width of [360, 1280]) {
    it(`@${width}px: a mixed paper grades — the History question is sent flagged and shown "Not checked — outside Maths and Science"`, async () => {
      setWidth(width);
      H.detectQuestion.mockImplementation(async (req: { purpose?: string }) =>
        req.purpose ? { ok: true, topics: [] } : MIXED_READ,
      );
      const { container } = render(page());
      await typeAndReadQuestion("Two questions");
      const line = await screen.findByTestId("ci-out-of-scope-rows-line");
      expect(line.textContent).toBe("Q2: Not checked — outside Maths and Science. Only the Maths and Science answers will be marked.");
      expect(screen.queryByTestId("ci-out-of-scope")).toBeNull();
      const answerInput = container.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;
      fireEvent.change(answerInput, { target: { files: [new File(["png-bytes"], "answers.png", { type: "image/png" })] } });
      const grade = await screen.findByRole("button", { name: /Grade my answer|Retry grading/ });
      await waitFor(() => expect(grade).not.toBeDisabled());
      fireEvent.click(grade);
      await waitFor(() => expect(H.gradeWorksheet).toHaveBeenCalledTimes(1));
      const sent = H.gradeWorksheet.mock.calls[0][0] as { questions: Array<{ qNumber: number; outOfScope?: boolean }> };
      expect(sent.questions.map((q) => [q.qNumber, q.outOfScope])).toEqual([[1, undefined], [2, true]]);
      expect(Object.prototype.hasOwnProperty.call(sent.questions[0], "outOfScope")).toBe(false);
      await waitFor(() => expect(screen.getByTestId("not-graded-list").textContent).toContain("Q2: Not checked — outside Maths and Science"));
    });
  }

  it("★ review B1: a WRONG 'History' read of a real Maths question — 'It's Maths — check it anyway' re-enables Grade and GRADES it as Maths", async () => {
    setWidth(360);
    H.checkSolutionImage.mockResolvedValue({
      ok: true, totalMarks: 3, marksAwarded: 3, percentage: 100, annotatedSteps: [],
      mistakeSummary: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "Good.",
    });
    render(page());
    await typeAndReadQuestion(HISTORY_TEXT);
    typeAnswer("Working.");
    await act(async () => {});
    expect(gradeButton()).toBeDisabled();
    fireEvent.click(screen.getByText("It's Maths — check it anyway"));
    await act(async () => {});
    expect(screen.queryByTestId("ci-out-of-scope")).toBeNull();
    expect(document.body.textContent).toContain("Detected:");
    await waitFor(() => expect(gradeButton()).not.toBeDisabled());
    fireEvent.click(gradeButton());
    await waitFor(() => expect(H.checkSolutionImage).toHaveBeenCalledTimes(1));
    expect(JSON.stringify(H.checkSolutionImage.mock.calls[0][0])).toContain('"subject":"Maths"');
  });

  it("★ review B1: on a mixed paper a row's 'check it anyway' sends it UNFLAGGED (graded and charged like any other)", async () => {
    setWidth(1280);
    H.detectQuestion.mockImplementation(async (req: { purpose?: string }) => (req.purpose ? { ok: true, topics: [] } : MIXED_READ));
    const { container } = render(page());
    await typeAndReadQuestion("Two questions");
    fireEvent.click(await screen.findByTestId("ci-check-anyway-1-Science"));
    await act(async () => {});
    expect(screen.queryByTestId("ci-out-of-scope-rows")).toBeNull();
    const answerInput = container.querySelectorAll('input[type="file"]')[0] as HTMLInputElement;
    fireEvent.change(answerInput, { target: { files: [new File(["png-bytes"], "answers.png", { type: "image/png" })] } });
    const grade = await screen.findByRole("button", { name: /Grade my answer|Retry grading/ });
    await waitFor(() => expect(grade).not.toBeDisabled());
    fireEvent.click(grade);
    await waitFor(() => expect(H.gradeWorksheet).toHaveBeenCalledTimes(1));
    const sent = H.gradeWorksheet.mock.calls[0][0] as { questions: Array<Record<string, unknown>> };
    expect(sent.questions.map((q) => Object.prototype.hasOwnProperty.call(q, "outOfScope"))).toEqual([false, false]);
  });

  it("nit: a mixed paper's chip counts only the questions it will grade", async () => {
    setWidth(1280);
    H.detectQuestion.mockImplementation(async (req: { purpose?: string }) => (req.purpose ? { ok: true, topics: [] } : MIXED_READ));
    render(page());
    await typeAndReadQuestion("Two questions");
    await screen.findByTestId("ci-out-of-scope-rows");
    expect(document.body.textContent).toContain("Upload your answer sheet (image or PDF) below to grade the 1 Maths and Science question.");
  });
});
