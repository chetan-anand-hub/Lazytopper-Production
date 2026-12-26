/**
 * BIO-SOLUTION-FIGURES-2 - a help figure is never in the question view and never reaches the grader.
 *   1. every help binding is in the "solution" slot only, and no question-figure list holds its file;
 *   2. the practice card and the printed question sheet, given a help row, draw no solution figure until the solution is shown;
 *   3. the bindings are read by the listed display files and by the paper assembler only: no grading, AI-client or server file reads them.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("../../hooks/useSubscription", () => ({
  useSubscription: () => ({
    tier: "free", isPremium: false, isTrialActive: false, isTrialExpired: false,
    daysLeftInTrial: 0, status: { tier: "free" }, startTrial: () => {}, upgradeToPremium: () => {},
  }),
}));
vi.mock("../../services/practiceInsights", () => ({ recordAttempt: () => "logged" }));
vi.mock("../../services/mistakeIntelligence", () => ({ recordMistake: async () => ({ outcome: "logged", bridged: false }), isSavedOutcome: () => true }));
// The PDF-pack price line reads the clock when it loads; it has no part in this test.
vi.mock("../../lib/packs/packEntry", async (real) => ({ ...(await real<typeof import("../../lib/packs/packEntry")>()), chapterPackPriceTag: () => "" }));
vi.mock("../../components/qr/QrAnswerHandoff", () => ({ default: () => null }));

import { PracticeQuestionCard } from "../../components/practice/PracticeQuestionCard";
import { WorksheetPrintDoc } from "../../components/worksheet/WorksheetPrintDoc";
import { getFiguresForQuestion } from "../../data/visualConceptRegistry";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";
import type { PracticeQuestion } from "../../data/predictionDataService";
import type { StepSolutionResponse } from "../../ai/aiClient";
import { renderPrintSolutionFigure } from "../printSolutionFigure";
import { SOLUTION_AUTHORED_CAPTION, SOLUTION_HELP_CAPTION } from "../SolutionFigure";
import { BIOLOGY_HELP_FIGURES } from "./biologySolutionFigures";
import { getSolutionFigures } from "./index";

afterEach(cleanup);
const B = BIOLOGY_HELP_FIGURES[0];
const shown = () => [...document.querySelectorAll("img")].map((i) => i.getAttribute("src") ?? "").filter((s) => s.includes("/figures/solutions/"));

const Q = { id: B.questionId, marks: 3, section: "C", difficulty: "Medium", questionText: "Expand and explain.", solutionSteps: ["One.", "Two."], finalAnswer: "Done.", subject: "Biology", topicKey: "c12-bio-reproductive-health" } as unknown as PracticeQuestion;
const SOLUTION = { totalMarks: 3, steps: [{ stepNumber: 1, description: "One.", working: "", marks: 3 }] } as unknown as StepSolutionResponse;
const card = (isOpen: boolean) =>
  render(
    <MemoryRouter>
      <PracticeQuestionCard
        q={Q} idx={0} subjectKey="Science" topicLabel="Reproductive Health" isOpen={isOpen} solutionLoading={false} solutionError={undefined} solutionData={SOLUTION}
        mcqSelection={undefined} mcqResult={undefined} onSetActiveQuestion={() => {}} onToggleAnswer={() => {}} onMcqSelect={() => {}} onMcqResult={() => {}}
      />
    </MemoryRouter>,
  );

describe("Biology help figures are shown only with the model solution", () => {
  it("every help figure is in the solution slot, and no question figure is one of its files", () => {
    for (const b of BIOLOGY_HELP_FIGURES) {
      expect(getSolutionFigures(b.questionId, "question"), b.questionId).toEqual([]);
      expect(getFiguresForQuestion(b.questionId).map((v) => v.filePath), b.questionId).not.toContain(b.filePath);
    }
  });

  it("practice card: nothing while the solution is closed, the figure and its caption once it is open", async () => {
    const closed = card(false);
    await act(async () => { await new Promise((r) => setTimeout(r, 80)); });
    expect(shown()).toEqual([]);
    closed.unmount();
    card(true);
    await vi.waitFor(() => expect(shown().join()).toContain(B.filePath), { timeout: 10000 });
    expect(document.body.textContent).toContain(SOLUTION_HELP_CAPTION);
    expect(document.body.textContent).not.toContain(SOLUTION_AUTHORED_CAPTION);
  });

  it("printed sheet: nothing on the question paper even with the renderer passed in, the figure in the answer key", () => {
    const ws = {
      worksheetId: "ws", createdAt: "2026-12-26T00:00:00Z", title: "Reproductive Health", subject: "Biology", grade: "12", sectionFilter: "All", totalMarks: 3,
      questions: [{ qNumber: 1, id: B.questionId, subject: "Biology", topicKey: "x", topicLabel: "x", section: "C", marks: 3, questionText: "Expand.", solutionSteps: ["One"], finalAnswer: "a" }],
    } as unknown as PersistedWorksheet;
    render(<WorksheetPrintDoc ws={ws} kind="questions" renderSolutionFigure={renderPrintSolutionFigure} />);
    expect(shown()).toEqual([]);
    cleanup();
    render(<WorksheetPrintDoc ws={ws} kind="answers" renderSolutionFigure={renderPrintSolutionFigure} />);
    expect(shown().join()).toContain(B.filePath);
    expect(document.body.textContent).toContain(SOLUTION_HELP_CAPTION);
    expect(document.body.textContent).not.toContain(SOLUTION_AUTHORED_CAPTION);
  });

  it("only these files read the solution-figure bindings: display components, and the paper assembler (Physics rows with a Diagram: step)", () => {
    const readers: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) {
          if (!/node_modules|questionBanks|^diagrams$/.test(e.name)) walk(p);
        } else if (/\.(tsx?|cjs|mjs|js)$/.test(e.name) && !/\.test\./.test(e.name) && /(?:from|import\(|require\()\s*["'][^"']*diagrams\/(?:SolutionFigure|printSolutionFigure|registry|kit)/.test(readFileSync(p, "utf8"))) readers.push(p.replace(`${process.cwd()}/`, "").replace(/\\/g, "/"));
      }
    };
    walk(join(process.cwd(), "src"));
    walk(join(process.cwd(), "server"));
    expect(readers.sort()).toEqual([
      "src/components/practice/PracticeQuestionCard.tsx",
      "src/components/results/RevealAnswerBlock.tsx",
      "src/components/testAnalysis/C12TestAnalysisPanel.tsx",
      "src/components/worksheet/worksheetPdfExport.ts",
      "src/lib/testSeriesC12/c12Assemble.ts",
      "src/pages/HighlyProbableQuestions.tsx",
      "src/pages/SolutionsPage.tsx",
      "src/pages/desktop/DesktopPracticePage.tsx",
    ]);
  });
});
