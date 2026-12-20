import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { setMatchMediaMatches } from "../../test/setup";

// MISTAKE-NOTEBOOK-PDF-1 - a signed-in student with a graded Class 12 paper opens the Mistake notebook from the Class 12 Test Series
// page (before this lane the page had no notebook at all), and the notebook carries "Download my mistake notebook (PDF)".

const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
vi.mock("../../services/checkout", async (orig) => ({ ...(await orig<typeof import("../../services/checkout")>()), authHeaders: async () => ({}) }));
const data = vi.hoisted(() => ({ records: [] as unknown[], payloads: [] as unknown[] }));
vi.mock("../../services/sessionRecords", async (orig) => ({
  ...(await orig<typeof import("../../services/sessionRecords")>()),
  getSessionRecordsFromCloudIn: vi.fn(async () => data.records),
  getAllSessionPerQuestionFromCloud: vi.fn(async () => data.payloads),
}));
vi.mock("../../lib/testSeriesC12/c12Paper", async (orig) => ({
  ...(await orig<typeof import("../../lib/testSeriesC12/c12Paper")>()),
  loadC12Bank: vi.fn(async () => [{ id: "S-1", topicKey: "x", questionText: "Q", solutionSteps: ["a"], finalAnswer: "b" }]),
}));

import Class12App from "./Class12App";
import { NOTEBOOK_PDF_LABEL } from "../../components/testAnalysis/NotebookPdfButton";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  auth.user = null;
  data.records = [];
  data.payloads = [];
});

describe("MISTAKE-NOTEBOOK-PDF-1 · the Class 12 Test Series page opens the Mistake notebook with its PDF download", () => {
  it("Standard (041): progress shows the link; the tap mounts the notebook with the download button", async () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ packs: [], licensee: { name: "", email: "" } }), { status: 200 })));
    setMatchMediaMatches(true);
    auth.user = { uid: "u1" };
    const rec = {
      id: "TS12S-FM-01", worksheetId: "fm-c12s-01--abc", surface: "full-mock", title: "Paper 1", subject: "maths", topicKeys: [], questionIds: ["S-1"],
      marksAwarded: 0, marksTotal: 4, status: "graded", fourType: {}, sectionBreakdown: null, gradedAt: 1, perQuestionRef: "r1", dedupKey: "d",
    };
    data.records = [rec];
    data.payloads = [{ ref: "r1", code: rec.id, worksheetId: rec.worksheetId, surface: "full-mock", gradedAt: 1, response: { ok: true, results: [{ qNumber: 1, couldNotRead: false, ok: true, totalMarks: 4, marksAwarded: 0, annotatedSteps: [{ status: "incorrect", studentWork: "x" }] }], totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 0, gradedMarksTotal: 4, worksheetTotalMarks: 4 } }];
    render(
      <MemoryRouter initialEntries={["/class-12/maths/standard/test-series"]}>
        <Routes>
          <Route path="/class-12/*" element={<Class12App />} />
        </Routes>
      </MemoryRouter>,
    );
    const link = await screen.findByTestId("c12-ts-notebook-link");
    expect(screen.queryByTestId("c12-ts-notebook")).toBeNull();
    fireEvent.click(link);
    expect(await screen.findByRole("button", { name: NOTEBOOK_PDF_LABEL }, { timeout: 5000 })).toBeTruthy();
    expect(screen.getByTestId("c12-ts-notebook").textContent).toContain("Mistake notebook");
  });
});
