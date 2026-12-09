// IQ-RESULTS-1 - the Important Questions "My results" button + panel.
//
// Pins: signed-in only; "My results · N" counts this subject's saved checks; the panel is portalled
// to <body> (out of a transformed <main>), labelled, heading focused; a saved check's row shows its
// question, date and marks, and (IQ-RESULTS-2) opens the Answer Checker's stored scorecard and downloads
// its stored graded sheet; a per-chapter summary sits on top and filters the list; an older check
// (attempt only) is a marks-only row that opens nothing; nothing at all -> an
// honest empty line; Quick Practice sets
// tagged as started here link to Quick Practice's "My results"; `?history=1` opens it once and is
// stripped.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

vi.mock("../../services/firestoreSdk", () => ({ isFirestoreEnabled: () => false, withFirestore: async () => { throw new Error("off"); } }));
vi.mock("../../services/firebaseClient", () => ({ firestoreDb: null }));
// IQ-RESULTS-2 - the PDF engine (html2canvas / jsPDF) is not run in jsdom: the REAL stored-sheet builder
// is kept, and the export is a spy that records the props it was handed.
const pdfCalls = vi.hoisted(() => ({ props: [] as unknown[], fail: false }));
vi.mock("../worksheet/worksheetPdfExport", async () => {
  const doc = await vi.importActual<typeof import("../checkimprove/CheckImproveGradedPrintDoc")>("../checkimprove/CheckImproveGradedPrintDoc");
  return {
    storedCheckImprovePrintProps: doc.storedCheckImprovePrintProps,
    exportGradedCheckImprovePdf: async (props: unknown) => {
      pdfCalls.props.push(props);
      if (pdfCalls.fail) throw new Error("no canvas");
      return "x.pdf";
    },
  };
});
import IqResultsButton from "./IqResultsButton";
import { persistIqCheck } from "../../services/importantQuestionsResults";
import { recordAttempt } from "../../services/practiceInsights";
import type { CheckSolutionResponse } from "../../ai/aiClient";

const UID = "stu-1";
const QUESTIONS = [
  { id: "rn-hpq-101", text: "Prove that √2 is irrational.", topic: "Real Numbers" },
  { id: "rn-hpq-102", text: "Find the HCF of 96 and 404.", topic: "Real Numbers" },
  { id: "pl-hpq-101", text: "Find the zeroes of x² − 3x + 2.", topic: "Polynomials" },
];

function graded(awarded: number, total = 3, lost?: Record<string, number>): CheckSolutionResponse {
  return {
    ok: true, totalMarks: total, marksAwarded: awarded, percentage: 50,
    annotatedSteps: [{ stepNumber: 1, studentText: "x", status: "incorrect", marksAwarded: awarded, maxMarks: total, feedback: "f" }],
    mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 },
    teacherNote: "n",
    ...(lost ? { marksLostByType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, ...lost } } : {}),
  } as unknown as CheckSolutionResponse;
}
function saveCheck(questionId: string, text: string, awarded: number, at: number, subject = "Maths", topic = "Real Numbers", lost?: Record<string, number>) {
  persistIqCheck({ uid: UID, isLocalSession: false }, {
    questionId, questionText: text, subject, topic, result: graded(awarded, 3, lost), fromCache: false, answerKey: `t:${at}`, now: at,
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
  pdfCalls.props = [];
  pdfCalls.fail = false;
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

  // ── IQ-RESULTS-2 ──────────────────────────────────────────────────────────────

  it("a saved row opens the Answer Checker's stored scorecard; Escape closes the card, not the panel", async () => {
    saveCheck("rn-hpq-101", QUESTIONS[0].text, 2, Date.UTC(2026, 11, 9, 6));
    mount();
    await openPanel();
    fireEvent.click(await screen.findByTestId("iq-result-open"));
    // ResultsScorecard (the stored Answer Checker card): title, the marks, and its graded-sheet action.
    const card = await screen.findByRole("dialog", { name: "Session scorecard" }, { timeout: 10000 });
    expect(card.textContent).toContain("Prove that √2 is irrational.");
    // IQ-RESULTS-3 - the student-facing line, never the internal id; the step-by-step result on screen.
    expect(card.textContent).toContain("Real Numbers · Important question · 3 marks · graded");
    expect(card.textContent).not.toContain("IQ-M-");
    expect(card.textContent).toContain("Your graded answers");
    expect(card.textContent).toContain("Your answer");
    expect(card.textContent).toContain("Your working, step by step");
    expect(card.textContent).toContain("Download graded solution (PDF)");
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Session scorecard" })).toBeNull());
    expect(screen.getByTestId("iq-history-panel")).toBeTruthy();
  });

  it("'Download graded sheet' prints the stored grade with the saved question text (the Answer Checker's sheet)", async () => {
    saveCheck("rn-hpq-101", QUESTIONS[0].text, 2, Date.UTC(2026, 11, 9, 6));
    mount();
    await openPanel();
    fireEvent.click(await screen.findByTestId("iq-result-download"));
    await waitFor(() => expect(pdfCalls.props).toHaveLength(1));
    const props = pdfCalls.props[0] as { code: string; name: string; metaLine: string; questions: Array<{ questionText: string; marksAwarded: number; totalMarks: number }>; gradedMarksAwarded: number; gradedMarksTotal: number };
    expect(props.code).toMatch(/^IQ-M-[0-9A-F]{8}$/);
    expect(props.name).toBe("Real Numbers · Important question");
    // IQ-RESULTS-3 - an Important Questions sheet: its own product name, no internal id in the header.
    expect(props.metaLine).toBe("Important Questions · 3 marks");
    expect((props as unknown as { productLabel?: string }).productLabel).toBe("Important Questions");
    expect((props as unknown as { showCode?: boolean }).showCode).toBe(false);
    expect(props.questions).toHaveLength(1);
    expect(props.questions[0].questionText).toBe("Prove that √2 is irrational.");
    expect(props.questions[0].marksAwarded).toBe(2);
    expect(props.gradedMarksAwarded).toBe(2);
    expect(props.gradedMarksTotal).toBe(3);
  });

  it("a failed PDF shows the honest line on that row", async () => {
    pdfCalls.fail = true;
    saveCheck("rn-hpq-101", QUESTIONS[0].text, 2, Date.UTC(2026, 11, 9, 6));
    mount();
    await openPanel();
    fireEvent.click(await screen.findByTestId("iq-result-download"));
    expect((await screen.findByRole("alert")).textContent).toMatch(/^Couldn't make the PDF on this device\./);
  });

  it("chapter summary: one card per chapter, marks with a bar, the costliest mistake type only from a marks split", async () => {
    saveCheck("rn-hpq-101", QUESTIONS[0].text, 2, Date.UTC(2026, 11, 9, 6), "Maths", "Real Numbers", { presentation: 1 });
    saveCheck("rn-hpq-102", QUESTIONS[1].text, 1, Date.UTC(2026, 11, 9, 7), "Maths", "Real Numbers", { presentation: 1, calculation: 1 });
    saveCheck("pl-hpq-101", QUESTIONS[2].text, 3, Date.UTC(2026, 11, 9, 9), "Maths", "Polynomials");
    mount();
    await openPanel();
    const cards = await screen.findAllByTestId("iq-chapter-card");
    expect(cards.map((c) => c.querySelector(".lt-iqr__chname")?.textContent)).toEqual(["Polynomials", "Real Numbers"]);
    const rn = cards[1];
    expect(rn.textContent).toContain("2 questions checked");
    expect(rn.textContent).toContain("3/6");
    expect(rn.textContent).toContain("Most marks lost to Presentation");
    const bar = rn.querySelector("progress")!;
    expect(bar.getAttribute("value")).toBe("3");
    expect(bar.getAttribute("max")).toBe("6");
    // Polynomials' grade carries no marks split: no mistake-type line, never a guess.
    expect(cards[0].textContent).toContain("1 question checked");
    expect(cards[0].querySelector("[data-testid=iq-chapter-loss]")).toBeNull();
  });

  it("tapping a chapter filters the list (aria-pressed); 'All chapters' resets", async () => {
    saveCheck("rn-hpq-101", QUESTIONS[0].text, 2, Date.UTC(2026, 11, 9, 6));
    saveCheck("pl-hpq-101", QUESTIONS[2].text, 3, Date.UTC(2026, 11, 9, 9), "Maths", "Polynomials");
    mount();
    await openPanel();
    expect(await screen.findAllByTestId("iq-result-row")).toHaveLength(2);
    const all = screen.getByTestId("iq-chapter-all");
    expect(all.getAttribute("aria-pressed")).toBe("true");
    const rnCard = screen.getAllByTestId("iq-chapter-card").find((c) => c.textContent?.includes("Real Numbers"))!;
    expect(rnCard.tagName).toBe("BUTTON");
    expect(rnCard.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(rnCard);
    expect(rnCard.getAttribute("aria-pressed")).toBe("true");
    expect(all.getAttribute("aria-pressed")).toBe("false");
    const rows = screen.getAllByTestId("iq-result-row");
    expect(rows).toHaveLength(1);
    expect(rows[0].textContent).toContain("Prove that √2 is irrational.");
    expect(screen.getByTestId("iq-chapter-filter-note").textContent).toBe("Showing Real Numbers only.");
    fireEvent.click(all);
    expect(screen.getAllByTestId("iq-result-row")).toHaveLength(2);
    expect(rnCard.getAttribute("aria-pressed")).toBe("false");
  });

  it("one check: one card, no 'All chapters' control; older checks count toward marks only and say so", async () => {
    saveCheck("rn-hpq-101", QUESTIONS[0].text, 2, Date.UTC(2026, 11, 9, 6));
    recordAttempt({ uid: UID, isLocalSession: false } as never, {
      subject: "Maths", topic: "Real Numbers", question: QUESTIONS[1].text, marksScored: 1, marksAvailable: 3, mode: "graded",
      surface: "solution-checker", questionId: "rn-hpq-102", answerKey: "t:old", timestamp: 5_000,
    } as never);
    mount();
    await openPanel();
    const cards = await screen.findAllByTestId("iq-chapter-card");
    expect(cards).toHaveLength(1);
    expect(screen.queryByTestId("iq-chapter-all")).toBeNull();
    expect(cards[0].textContent).toContain("2 questions checked · 1 earlier, marks only");
    expect(cards[0].textContent).toContain("3/6");
  });

  it("nothing saved: no summary at all (the honest empty line only)", async () => {
    mount();
    await openPanel();
    expect(await screen.findByTestId("iq-history-empty")).toBeTruthy();
    expect(screen.queryByTestId("iq-chapter-summary")).toBeNull();
  });
});
