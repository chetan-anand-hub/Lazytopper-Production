// SESSIONS-PICKER-1 - `?history=1` on the Worksheet page opens "My results" (worksheets) once on arrival
// (the Practice hub's "My results" picker lands here), then strips the flag. Signed-out: the
// link is kept (it survives the trip through login) and nothing opens. The header control wears the
// shared raised "sessions" key. Opening a list only - nothing is graded or recorded.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";

const USER = { uid: "student-1", isLocalSession: false, email: "s@x.com" };
const auth = vi.hoisted(() => ({ user: null as unknown, loading: false }));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: auth.loading }) }));
vi.mock("../../hooks/useSubjectContext", () => ({ useSubjectContext: () => ({ subject: "Maths" }) }));
vi.mock("../auth/RequireAuth", () => ({
  RequirePremium: ({ children }: { children: React.ReactNode }) => children,
  RequireAuth: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("./WorksheetGradePanel", () => ({ default: () => <div data-testid="grade-panel" /> }));
vi.mock("../usage/useFairUse", () => ({
  useFairUse: () => ({ limit: null, clearLimit: () => {}, noteGraded: () => {}, handleRefusal: async () => false, blockPaperStart: () => false }),
}));
vi.mock("./worksheetPdfExport", () => ({ exportWorksheetPdf: async () => {}, exportGradedWorksheetPdf: async () => {} }));
vi.mock("../../services/firebaseClient", () => ({ firestoreDb: {} }));
vi.mock("firebase/firestore", () => ({
  doc: (_db: unknown, ...path: string[]) => ({ path: path.join("/") }),
  setDoc: vi.fn(async () => {}),
  getDoc: vi.fn(async () => ({ exists: () => false, data: () => undefined, metadata: { fromCache: false } })),
  deleteDoc: vi.fn(async () => {}),
}));
vi.mock("../../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/sessionRecords")>();
  return { ...actual, getSessionRecordsFromCloud: async () => [] };
});

import WorksheetGenerator from "./WorksheetGenerator";

function Where() {
  const loc = useLocation();
  return <div data-testid="where" data-search={loc.search} />;
}
function mount(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <WorksheetGenerator />
      <Where />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  auth.user = USER;
  auth.loading = false;
});
afterEach(() => cleanup());

describe("SESSIONS-PICKER-1 - Worksheet ?history=1", () => {
  it("opens 'My results' on arrival and strips only the flag", async () => {
    mount("/practice/worksheets?subject=Maths&scope=full-subject&history=1");
    expect(await screen.findByRole("dialog", { name: "My results · Worksheets" })).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId("where").getAttribute("data-search")).toBe("?subject=Maths&scope=full-subject"));
  });

  it("CONTROL: without the flag the list stays closed", async () => {
    mount("/practice/worksheets?subject=Maths&scope=full-subject");
    await screen.findByTestId("ws-history-button");
    expect(screen.queryByRole("dialog", { name: "My results · Worksheets" })).toBeNull();
  });

  it("signed out: nothing opens and the link is kept for after login", async () => {
    auth.user = null;
    mount("/practice/worksheets?subject=Maths&scope=full-subject&history=1");
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByRole("dialog", { name: "My results · Worksheets" })).toBeNull();
    expect(screen.getByTestId("where").getAttribute("data-search")).toContain("history=1");
  });

  it("waits for auth to settle before opening", async () => {
    auth.loading = true;
    const view = mount("/practice/worksheets?subject=Maths&scope=full-subject&history=1");
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByRole("dialog", { name: "My results · Worksheets" })).toBeNull();
    auth.loading = false;
    view.rerender(
      <MemoryRouter initialEntries={["/practice/worksheets?subject=Maths&scope=full-subject&history=1"]}>
        <WorksheetGenerator />
        <Where />
      </MemoryRouter>,
    );
    expect(await screen.findByRole("dialog", { name: "My results · Worksheets" })).toBeTruthy();
  });

  it("the header control wears the shared raised 'sessions' key, count kept", async () => {
    mount("/practice/worksheets?subject=Maths&scope=full-subject");
    const btn = await screen.findByTestId("ws-history-button");
    expect(btn.className).toContain("lt-sesbtn");
    expect(btn.textContent).toContain("My results");
    expect(btn.textContent).not.toContain("Your worksheets");
    expect(btn.querySelector(".lt-sesbtn__cnt")?.textContent).toBe("· 0");
    expect(btn.querySelector(".lt-sesbtn__caret")?.getAttribute("aria-hidden")).toBe("true");
  });
});
