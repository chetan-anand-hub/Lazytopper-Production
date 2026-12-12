import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent, cleanup } from "@testing-library/react";
import MarkingReportsCard, { reportPaperLabel } from "./MarkingReportsCard";

// CHECKS-POLICY-1 - the admin "Marking reports" card: paper, questions, reason, student, graded rows; free re-mark / no change.
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const item = (over = {}) => ({
  id: "u1_abc_1", uid: "u1", student: "student@example.com", worksheetId: "fm-ts1-m1--mz1abc-7f3", paperCode: "FM-M1", paperKey: "TS-FM-M1",
  product: "test_series", kind: "full-mock", questions: [21, 26], reason: "Q21 matches the key", rows: [{ q: 21, awarded: 1, total: 3, note: "Final answer wrong" }],
  status: "open", resolution: null, reply: null, createdAtMs: 1765000000000, resolvedAtMs: null, ...over,
});

describe("MarkingReportsCard", () => {
  it("loads on request: open count, paper, questions, reason, student and the graded rows", async () => {
    const fetchMock = vi.fn(async (..._a: unknown[]) => ({ ok: true, status: 200, json: async () => ({ ok: true, items: [item()], open: 1 }) }));
    vi.stubGlobal("fetch", fetchMock);
    render(<MarkingReportsCard getToken={async () => "tok"} />);
    expect(fetchMock).not.toHaveBeenCalled();
    // The owner's Telegram link lands on /admin/students#marking-reports.
    expect(screen.getByTestId("marking-reports").id).toBe("marking-reports");
    fireEvent.click(screen.getByTestId("mr-load"));
    await waitFor(() => expect(screen.getByTestId("mr-list")).toBeTruthy());
    expect(screen.getByTestId("mr-open-count").textContent).toBe("1 open");
    expect(screen.getByText(/Test Series · FM-M1 \(Full Mock\)/)).toBeTruthy();
    expect(screen.getByTestId("mr-reason-u1_abc_1").textContent).toContain("Q21 matches the key");
    expect(screen.getByText(/student@example.com/)).toBeTruthy();
    expect(screen.getByText(/Final answer wrong/)).toBeTruthy();
  });

  it("free re-mark posts the action and the row turns answered; 'No change' needs a reply", async () => {
    const calls: unknown[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: { body?: string }) => {
      if (String(url).endsWith("/resolve")) {
        calls.push(JSON.parse(String(init?.body)));
        return { ok: true, status: 200, json: async () => ({ ok: true, extraCheckGranted: true }) };
      }
      return { ok: true, status: 200, json: async () => ({ ok: true, items: [item()], open: 1 }) };
    }));
    render(<MarkingReportsCard getToken={async () => "tok"} />);
    fireEvent.click(screen.getByTestId("mr-load"));
    await waitFor(() => expect(screen.getByTestId("mr-free-u1_abc_1")).toBeTruthy());
    expect(screen.getByTestId("mr-nochange-u1_abc_1")).toBeDisabled();
    fireEvent.click(screen.getByTestId("mr-free-u1_abc_1"));
    await waitFor(() => expect(calls).toEqual([{ id: "u1_abc_1", action: "free_remark", reply: "" }]));
    fireEvent.click(screen.getByLabelText(/Show answered/));
    await waitFor(() => expect(screen.getByTestId("mr-resolved-u1_abc_1").textContent).toContain("Free re-mark given"));
  });

  it("labels a Board Pass chapter test paper", () => {
    expect(reportPaperLabel({ product: "board_pass", paperCode: null, kind: "chapter-test", worksheetId: "ct-mz9k2a-a1" })).toBe("Board Pass · ct-mz9k2a-a1 (Chapter Test)");
  });
});
