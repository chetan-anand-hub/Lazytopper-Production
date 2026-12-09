// IQ-RESULTS-1 - the Important Questions "My results" button + panel.
//
// Pins: signed-in only; "My results · N" counts this subject's saved checks; the panel is portalled
// to <body> (out of a transformed <main>), labelled, heading focused; a saved check's row shows its
// question, date and marks (opening it as a scorecard / graded sheet is held for the PERF-3 decision -
// see IqResultsPanel.tsx); an older check (attempt only) is a marks-only row; nothing at all -> an
// honest empty line; Quick Practice sets
// tagged as started here link to Quick Practice's "My results"; `?history=1` opens it once and is
// stripped.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

vi.mock("../../services/firestoreSdk", () => ({ isFirestoreEnabled: () => false, withFirestore: async () => { throw new Error("off"); } }));
vi.mock("../../services/firebaseClient", () => ({ firestoreDb: null }));
import IqResultsButton from "./IqResultsButton";
import { persistIqCheck } from "../../services/importantQuestionsResults";
import { recordAttempt } from "../../services/practiceInsights";
import type { CheckSolutionResponse } from "../../ai/aiClient";

const UID = "stu-1";
const QUESTIONS = [
  { id: "rn-hpq-101", text: "Prove that √2 is irrational." },
  { id: "rn-hpq-102", text: "Find the HCF of 96 and 404." },
];

function graded(awarded: number, total = 3): CheckSolutionResponse {
  return {
    ok: true, totalMarks: total, marksAwarded: awarded, percentage: 50,
    annotatedSteps: [{ stepNumber: 1, studentText: "x", status: "incorrect", marksAwarded: awarded, maxMarks: total, feedback: "f" }],
    mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 },
    teacherNote: "n",
  } as unknown as CheckSolutionResponse;
}
function saveCheck(questionId: string, text: string, awarded: number, at: number, subject = "Maths") {
  persistIqCheck({ uid: UID, isLocalSession: false }, {
    questionId, questionText: text, subject, topic: "Real Numbers", result: graded(awarded), fromCache: false, answerKey: `t:${at}`, now: at,
  });
}

function Where() {
  const loc = useLocation();
  return <div data-testid="where" data-url={`${loc.pathname}${loc.search}`} />;
}
function mount(path = "/highly-probable/10/Maths", uid = UID) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/highly-probable/:grade/:subject"
          element={
            <main className="animate-float-up" data-testid="trap">
              <IqResultsButton uid={uid} subjectLabel="Maths" questions={QUESTIONS} practiceHistoryHref="/practice/10/Maths?history=1" />
            </main>
          }
        />
        <Route path="*" element={null} />
      </Routes>
      <Where />
    </MemoryRouter>,
  );
}
async function openPanel() {
  fireEvent.click(await screen.findByTestId("iq-history-button"));
  return screen.findByRole("dialog", { name: "My results · Important Questions" }, { timeout: 10000 });
}

beforeEach(() => {
  window.localStorage.clear();
});
afterEach(cleanup);

describe("IqResultsButton", () => {
  it("signed out -> no control at all", () => {
    mount("/highly-probable/10/Maths", "");
    expect(screen.queryByTestId("iq-history-button")).toBeNull();
  });

  it("'My results · N' counts THIS subject's saved checks, in the shared raised key", async () => {
    saveCheck("rn-hpq-101", QUESTIONS[0].text, 2, 1_000);
    saveCheck("rn-hpq-102", QUESTIONS[1].text, 1, 2_000);
    saveCheck("lp-hpq-101", "Science q", 1, 3_000, "Science");
    mount();
    const btn = screen.getByTestId("iq-history-button");
    expect(btn.className).toContain("lt-sesbtn");
    await waitFor(() => expect(btn.textContent?.replace(/\s+/g, " ")).toContain("My results · 2"));
  });

  it("?history=1 opens the panel once and strips only the flag", async () => {
    mount("/highly-probable/10/Maths?topic=all&history=1");
    expect(await screen.findByRole("dialog", { name: "My results · Important Questions" }, { timeout: 10000 })).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId("where").getAttribute("data-url")).toBe("/highly-probable/10/Maths?topic=all"));
  });

  it("signed out keeps ?history=1 (it survives the trip through login)", async () => {
    mount("/highly-probable/10/Maths?history=1", "");
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(screen.getByTestId("where").getAttribute("data-url")).toContain("history=1");
  });
});

describe("IqResultsPanel", () => {
  it("portalled out of the transformed <main>, heading focused, honest empty state", async () => {
    mount();
    const dlg = await openPanel();
    expect(screen.getByTestId("trap").contains(dlg)).toBe(false);
    expect(document.activeElement?.textContent).toBe("My results");
    expect(await screen.findByTestId("iq-history-empty")).toBeTruthy();
  });

  it("a saved check: its question, date and marks - newest first, this subject only", async () => {
    saveCheck("rn-hpq-101", QUESTIONS[0].text, 2, Date.UTC(2026, 11, 9, 6));
    saveCheck("rn-hpq-102", QUESTIONS[1].text, 3, Date.UTC(2026, 11, 9, 8));
    saveCheck("lp-hpq-101", "A Science question", 1, Date.UTC(2026, 11, 9, 9), "Science");
    mount();
    await openPanel();
    const rows = await screen.findAllByTestId("iq-result-row");
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain("Find the HCF of 96 and 404.");
    expect(rows[0].textContent).toContain("3/3");
    expect(rows[1].textContent).toContain("Prove that √2 is irrational.");
    expect(rows[1].textContent).toContain("2/3");
    expect(rows[1].textContent).toContain("Real Numbers");
    expect(rows[1].textContent).toContain("2026");
    expect(document.body.textContent).not.toContain("A Science question");
  });

  it("an older check (attempt only, this checker) is a marks-only row that opens nothing", async () => {
    recordAttempt({ uid: UID, isLocalSession: false } as never, {
      subject: "Maths", topic: "Real Numbers", question: QUESTIONS[1].text, marksScored: 1, marksAvailable: 3, mode: "graded",
      surface: "solution-checker", questionId: "rn-hpq-102", answerKey: "t:old", timestamp: 5_000,
    } as never);
    mount();
    await openPanel();
    expect(await screen.findByTestId("iq-older-head")).toBeTruthy();
    const old = screen.getByTestId("iq-older-row");
    expect(old.tagName).toBe("DIV");
    expect(old.textContent).toContain("Find the HCF of 96 and 404.");
    expect(old.textContent).toContain("1/3");
    expect(old.textContent).toContain("checked before results were saved");
    expect(screen.queryByTestId("iq-history-empty")).toBeNull();
  });

  it("Quick Practice sets started here link to Quick Practice's 'My results'", async () => {
    window.localStorage.setItem(`lazytopper.user.${UID}.sessionRecords.v1`, JSON.stringify([
      {
        id: "QP-M-REAL-00000001", worksheetId: "qp:QP-M-REAL-00000001", surface: "quick-practice", title: "Real Numbers · Practice set",
        subject: "maths", topicKeys: ["real-numbers"], questionIds: ["b1"], marksAwarded: 1, marksTotal: 2, status: "graded",
        fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, sectionBreakdown: null, gradedAt: 1_000,
        perQuestionRef: "qp:QP-M-REAL-00000001", dedupKey: `${UID}::QP-M-REAL-00000001`, practiceSource: "important-questions",
      },
    ]));
    mount();
    await openPanel();
    const link = await screen.findByTestId("iq-practice-sets-link");
    expect(link.textContent).toContain("1 practice set started here is in Quick Practice");
    fireEvent.click(link);
    await waitFor(() => expect(screen.getByTestId("where").getAttribute("data-url")).toBe("/practice/10/Maths?history=1"));
  });

  it("closes on Escape and on ✕", async () => {
    mount();
    await openPanel();
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByTestId("iq-history-panel")).toBeNull());
    await openPanel();
    fireEvent.click(screen.getByTestId("iq-history-close"));
    await waitFor(() => expect(screen.queryByTestId("iq-history-panel")).toBeNull());
  });
});
