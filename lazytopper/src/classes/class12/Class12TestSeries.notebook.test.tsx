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

const PRODUCTS = [
  { product: "standard", url: "/class-12/maths/standard/test-series", wsId: "fm-c12s-01--abc", code: "TS12S-FM-01", title: "Standard paper 1" },
  { product: "applied", url: "/class-12/maths/applied/test-series", wsId: "fm-c12a-01--abc", code: "TS12A-FM-01", title: "Applied paper 1" },
  { product: "chemistry", url: "/class-12/chemistry/test-series", wsId: "fm-c12c-01--abc", code: "TS12C-FM-01", title: "Chemistry paper 1" },
] as const;

function graded(p: (typeof PRODUCTS)[number], i: number) {
  const ref = `r-${p.product}`;
  const rec = {
    id: p.code, worksheetId: p.wsId, surface: "full-mock", title: p.title, subject: p.product === "chemistry" ? "chemistry" : "maths", topicKeys: [],
    questionIds: ["S-1"], marksAwarded: 0, marksTotal: 4, status: "graded", fourType: {}, sectionBreakdown: null, gradedAt: 1 + i, perQuestionRef: ref, dedupKey: ref,
  };
  const pay = {
    ref, code: rec.id, worksheetId: rec.worksheetId, surface: "full-mock", gradedAt: rec.gradedAt,
    response: { ok: true, results: [{ qNumber: 1, couldNotRead: false, ok: true, totalMarks: 4, marksAwarded: 0, annotatedSteps: [{ status: "incorrect", studentWork: "x" }] }], totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 0, gradedMarksTotal: 4, worksheetTotalMarks: 4 },
  };
  return { rec, pay };
}

describe("MISTAKE-NOTEBOOK-PDF-1 · the Class 12 Test Series page opens the Mistake notebook with its PDF download", () => {
  it.each(PRODUCTS)("$product: progress shows the link; the tap mounts the notebook (this product's rows only) with the download button", async (p) => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ packs: [], licensee: { name: "", email: "" } }), { status: 200 })));
    setMatchMediaMatches(true);
    auth.user = { uid: "u1" };
    // the student has a graded paper in EVERY Class 12 product: only this page's product may reach its notebook
    const all = PRODUCTS.map(graded);
    data.records = all.map((x) => x.rec);
    data.payloads = all.map((x) => x.pay);
    render(
      <MemoryRouter initialEntries={[p.url]}>
        <Routes>
          <Route path="/class-12/*" element={<Class12App />} />
        </Routes>
      </MemoryRouter>,
    );
    const link = await screen.findByTestId("c12-ts-notebook-link");
    expect(screen.queryByTestId("c12-ts-notebook")).toBeNull();
    fireEvent.click(link);
    expect(await screen.findByRole("button", { name: NOTEBOOK_PDF_LABEL }, { timeout: 5000 })).toBeTruthy();
    const nb = screen.getByTestId("c12-ts-notebook");
    expect(nb.textContent).toContain(`Q1 · ${p.title}`);
    for (const other of PRODUCTS.filter((o) => o.product !== p.product)) expect(nb.textContent).not.toContain(other.title);
    expect(nb.querySelectorAll(".lt-tsa__row")).toHaveLength(1);
  });
});
