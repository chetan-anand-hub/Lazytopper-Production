import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import type { C12PaperClass } from "../testSeries/paperClassContext";

const store = vi.hoisted(() => ({ c10: [] as unknown[], c12: [] as unknown[], c12Payloads: [] as unknown[], calls: [] as string[] }));
vi.mock("../../services/sessionRecords", () => ({
  getSessionRecordsFromCloud: vi.fn(async () => {
    store.calls.push("c10-records");
    return store.c10;
  }),
  getSessionRecordsFromCloudIn: vi.fn(async (_uid: string, ns: string) => {
    store.calls.push(`${ns}-records`);
    return ns === "c12" ? store.c12 : [];
  }),
  getAllSessionPerQuestionFromCloud: vi.fn(async (_uid: string, opts?: { ns?: string }) => {
    store.calls.push(`${opts?.ns ?? "c10"}-payloads`);
    return opts?.ns === "c12" ? store.c12Payloads : [];
  }),
}));
vi.mock("../../lib/testSeriesC12/c12Paper", async () => {
  const { C12_CHAPTERS } = await import("../../lib/testSeriesC12/c12Catalogue");
  const [a, b] = C12_CHAPTERS.standard.map((c) => c.key);
  const row = (id: string, topicKey: string) => ({ id, topicKey, questionText: `Question text ${id}`, solutionSteps: [`Step one of ${id}`], finalAnswer: "x = 2" });
  return { loadC12Bank: vi.fn(async () => [row("S-A1", a), row("S-A2", a), row("S-B1", b), row("S-B2", b)]) };
});

import TestAnalysisPanel from "./TestAnalysisPanel";

const PC: C12PaperClass = {
  classLevel: "12", product: "standard", tag: "S", kind: "chapter", number: 1, paperKey: "TS12S-CT-01", title: "Paper", worksheetIdPrefix: "ct-c12s-01--",
  seriesPath: "/class-12/maths/standard/test-series", fullMarks: 80, subjectLabel: "Maths", seriesName: "Class 12 Maths Test Series · Standard (041)", productLabel: "Standard (041)", paperPath: "/class-12/maths/standard/test-series/ct/1",
};
const lost = (k: string, n: number) => ({ conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, [k]: n });
const g = (qNumber: number, awarded: number, total: number, by: ReturnType<typeof lost>): WorksheetQuestionGrade => ({
  qNumber, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, annotatedSteps: [{ status: "incorrect" } as never], marksLostByType: by,
});
const resp = (results: WorksheetQuestionGrade[]): WorksheetGradeResponse => ({
  ok: true, results, totalQuestions: results.length, gradedCount: results.length, pendingCount: 0, gradedMarksAwarded: 0, gradedMarksTotal: 0, worksheetTotalMarks: 0,
});

function renderC12(uid: string | null) {
  return render(
    <MemoryRouter>
      <TestAnalysisPanel
        c12={PC}
        surface="chapter-test"
        subject="Maths"
        uid={uid}
        current={{
          worksheetId: "ct-c12s-01--now",
          title: "Relations · Chapter test",
          response: resp([g(1, 1, 5, lost("conceptual", 4)), g(2, 1, 5, lost("conceptual", 4)), g(3, 0, 5, lost("calculation", 5)), g(4, 0, 5, lost("silly", 5))]),
          questionIds: ["S-A1", "S-A2", "S-B1", "S-B2"],
        }}
        secondsPerMark={72}
        returnTo="/class-12/maths/standard/test-series/ct/1"
      />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  store.c10 = [];
  store.c12 = [];
  store.c12Payloads = [];
  store.calls = [];
  localStorage.clear();
});

describe("C12-ANALYSIS-1 panel on a Class 12 paper", () => {
  it("reads ONLY Class 12 records; no re-attempt card; weak = knowledge gaps; plan and links stay in Class 12; notebook opens the model answer", async () => {
    store.c12 = [
      // an Applied record in the same namespace: never part of a Standard analysis
      { id: "CT-C12A-01-S1", worksheetId: "ct-c12a-01--x", surface: "chapter-test", title: "Applied", subject: "maths", topicKeys: [], questionIds: ["S-B1"], status: "graded", gradedAt: 1, perQuestionRef: "ct:CT-C12A-01-S1" },
    ];
    store.c12Payloads = [{ ref: "ct:CT-C12A-01-S1", response: resp([g(1, 0, 5, lost("conceptual", 5))]) }];
    const { container } = renderC12("u1");
    expect(await screen.findByText("Your 3 weakest chapters")).toBeTruthy();
    await screen.findByText(/marks lost to knowledge gaps ·/);
    expect(store.calls).toEqual(expect.arrayContaining(["c12-records", "c12-payloads"]));
    expect(store.calls).not.toContain("c10-records");
    expect(store.calls).not.toContain("c10-payloads");
    expect(screen.queryByText("Fix what cost you marks")).toBeNull();
    // only CH_A (conceptual) is weak; the careless-only chapter and the Applied record's chapter are not
    expect(container.querySelectorAll(".lt-tsa__list")[0].querySelectorAll("li").length).toBe(1);
    expect(screen.getAllByText(/8 marks lost to knowledge gaps/).length).toBe(2); // the weak list + the plan
    for (const a of Array.from(container.querySelectorAll("a"))) expect(a.getAttribute("href")).toMatch(/^\/class-12\/maths\/standard\//);
    expect(container.innerHTML).not.toMatch(/practice\/10|chapter-test\/10|Science/);
    // notebook: the 4 attempted lost-marks questions of THIS product, each opening with its model answer
    fireEvent.click(screen.getByText("Open my mistake notebook (4)"));
    expect(screen.queryByText("Subject")).toBeNull();
    const opens = screen.getAllByTestId("c12-notebook-open");
    expect(opens.length).toBe(4);
    expect(opens[0].textContent).toMatch(/Question text S-A1/);
    expect(opens[0].textContent).toMatch(/Step one of S-A1/);
  });

  it("signed out: time card + sign-in line, no history read", async () => {
    renderC12(null);
    expect(await screen.findByText("Sign in to see your weakest chapters across all your tests.")).toBeTruthy();
    expect(store.calls).toEqual([]);
  });
});

// SOLUTION-DIAGRAMS-1 — the notebook's "Open question" shows the row's reference diagram under its model answer.
describe("C12QuestionOpen — reference diagram", () => {
  const base = {
    worksheetId: "ct-c12s-01--x", testTitle: "T", surface: "chapter-test", subject: "Maths", gradedAt: 1, qNumber: 7,
    chapter: null, chapterLabel: null, subtopic: null, awarded: 1, total: 3, miss: "conceptual", knowledgeMarks: 2,
    questionText: "Solve graphically", modelSolution: null, bankSteps: ["Diagram: ..."], finalAnswer: "Maximum Z = 18 at (4, 3)",
  };
  it("a bound row shows its figure (lazy); CONTROL: an unbound row shows none", async () => {
    const { C12QuestionOpen } = await import("./C12TestAnalysisPanel");
    const bound = render(<C12QuestionOpen row={{ ...base, id: "C12M-NCERT-12-1-5" } as never} />);
    const img = await screen.findByRole("img", { name: /corner points O\(0, 0\)/ });
    expect(img.getAttribute("src")).toMatch(/C12M-NCERT-12-1-5\.svg$/);
    bound.unmount();
    const ctl = render(<C12QuestionOpen row={{ ...base, id: "C12M-NO-SUCH-ROW" } as never} />);
    await new Promise((r) => setTimeout(r, 50));
    expect(ctl.container.querySelector("figure.lt-solfig")).toBeNull();
  });
});
