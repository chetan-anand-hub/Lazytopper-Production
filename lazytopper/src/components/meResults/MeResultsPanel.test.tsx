// ME-RESULTS-1 - Me / Progress "My results": the key (the shared raised green key, honest count), the panel (portalled, the
// per-surface rows, subject tabs, honest reading / unread / empty states), and the read (Class 10 only, an unreadable account
// is never "0 results").
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import type { SessionRecord, SessionSurface } from "../../services/sessionRecords";

vi.mock("../../services/firebaseClient", () => ({ firestoreDb: null }));

const io = vi.hoisted(() => ({
  records: [] as unknown[],
  probe: true as boolean | null,
  iq: [] as unknown[],
  recordsCalls: 0,
}));
vi.mock("../../services/sessionRecords", async (orig) => {
  const real = await orig<typeof import("../../services/sessionRecords")>();
  return {
    ...real,
    getSessionRecordsFromCloud: async () => {
      io.recordsCalls += 1;
      return io.records;
    },
    cloudHasAnySessionRecord: async () => io.probe,
  };
});
vi.mock("../../services/importantQuestionsResults", async (orig) => {
  const real = await orig<typeof import("../../services/importantQuestionsResults")>();
  return { ...real, loadIqChecks: async () => io.iq };
});

import MeResultsEntry, { meResultsCountLabel } from "./MeResultsEntry";
import MeResultsPanel, { ME_RESULTS_EMPTY_LINE, ME_RESULTS_UNREAD_LINE, ME_RESULTS_DEVICE_ONLY_LINE } from "./MeResultsPanel";
import { readMeResults, __resetMeResultsMemo } from "./meResultsData";
import { buildMeResults } from "./meResultsModel";

/** A stand-in for buildMeResults' IQ mapping in the panel tests (none of them lists a check). */
const iqScorecardRecord = (): SessionRecord => {
  throw new Error("no Important Questions check in this test");
};

function rec(id: string, surface: SessionSurface, over: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id, worksheetId: `ws-${id}`, surface, title: `${surface} paper`, subject: "maths", topicKeys: ["real-numbers"],
    questionIds: ["q1"], marksAwarded: 7, marksTotal: 10, status: "graded",
    fourType: { conceptual: 0, calculation: 1, silly: 0, presentation: 0 }, sectionBreakdown: null, gradedAt: 1_000,
    perQuestionRef: id, dedupKey: `u1::${id}`, ...over,
  };
}

beforeEach(() => {
  __resetMeResultsMemo();
  io.records = [];
  io.probe = true;
  io.iq = [];
  io.recordsCalls = 0;
});
afterEach(cleanup);

describe("<MeResultsEntry> - the key", () => {
  it("wears the shared 'My results' key and counts every graded Class 10 result once read", async () => {
    io.records = [
      rec("WS-M-01", "worksheet", { gradedAt: 3 }),
      rec("CT-M-RN-01", "chapter-test", { gradedAt: 2 }),
      rec("CT-C12S-01-S1", "chapter-test", { gradedAt: 9 }),
      rec("FM-M-01", "full-mock", { status: "pending-upload", gradedAt: 1 }),
    ];
    render(<MeResultsEntry uid="u1" onNavigate={() => {}} />);
    const btn = screen.getByTestId("me-results-button");
    expect(btn.className.split(" ")).toEqual(expect.arrayContaining(["lt-mer__btn", "lt-sesbtn"]));
    expect(btn.textContent).toContain("My results");
    expect(btn.querySelector(".lt-sesbtn__cnt")?.textContent).toBe("· …");
    await waitFor(() => expect(btn.querySelector(".lt-sesbtn__cnt")?.textContent).toBe("· 2"));
    expect(document.querySelector("style")?.textContent).toContain(".lt-sesbtn:active");
  });

  it("opens the panel with every result; a row's tap goes to its surface's own saved result", async () => {
    io.records = [rec("CT-M-RN-01", "chapter-test", { gradedAt: 2 }), rec("QP-M-01", "quick-practice", { gradedAt: 5 })];
    const onNavigate = vi.fn();
    render(<MeResultsEntry uid="u1" onNavigate={onNavigate} />);
    await waitFor(() => expect(screen.getByTestId("me-results-button").textContent).toContain("· 2"));
    fireEvent.click(screen.getByTestId("me-results-button"));
    const panel = await screen.findByTestId("me-results-panel");
    expect(panel.parentElement).toBe(document.body);
    const rows = panel.querySelectorAll(".lt-sh__row");
    expect(rows).toHaveLength(2);
    expect(rows[0].querySelector(".lt-sh__rcode")?.textContent).toBe("Quick Practice · QP-M-01");
    expect(rows[1].querySelector(".lt-sh__rcode")?.textContent).toBe("Chapter Test · CT-M-RN-01");
    expect(rows[1].querySelector(".lt-sh__chip")?.textContent).toBe("7/10");
    fireEvent.click(rows[1]);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    const href = String(onNavigate.mock.calls[0][0]);
    expect(href.startsWith("/chapter-test/10/Maths/real-numbers?")).toBe(true);
    expect(new URLSearchParams(href.split("?")[1]).get("review")).toBe("CT-M-RN-01");
    // the panel closes as the student leaves for the scorecard
    await waitFor(() => expect(screen.queryByTestId("me-results-panel")).toBeNull());
  });

  it("signed out / local session: no key at all", () => {
    render(<MeResultsEntry uid={null} onNavigate={() => {}} />);
    expect(screen.queryByTestId("me-results-button")).toBeNull();
  });

  it("the account could not be read and nothing is on this device: no number (never a '0' that is not known)", async () => {
    io.probe = null;
    render(<MeResultsEntry uid="u1" onNavigate={() => {}} />);
    await waitFor(() => expect(io.recordsCalls).toBe(1));
    await waitFor(() => expect(screen.getByTestId("me-results-button").querySelector(".lt-sesbtn__cnt")).toBeNull());
    expect(meResultsCountLabel({ status: "ready", rows: [], accountRead: false })).toBeNull();
    expect(meResultsCountLabel({ status: "ready", rows: [], accountRead: true })).toBe("0");
    expect(meResultsCountLabel({ status: "loading" })).toBe("…");
  });
});

describe("<MeResultsPanel> - honest states", () => {
  const base = { uid: "u1", onRetry: () => {}, onClose: () => {}, onNavigate: () => {} };

  it("reading: says so, lists nothing, no tabs", () => {
    render(<MeResultsPanel {...base} state={{ status: "loading" }} />);
    expect(screen.getByTestId("me-results-reading").textContent).toBe("Reading your saved results…");
    expect(screen.queryByTestId("me-results-empty")).toBeNull();
    expect(screen.queryByTestId("me-results-tab-all")).toBeNull();
  });

  it("none yet: one plain line pointing to where tests are taken", () => {
    const onNavigate = vi.fn();
    render(<MeResultsPanel {...base} onNavigate={onNavigate} state={{ status: "ready", rows: [], accountRead: true }} />);
    expect(screen.getByTestId("me-results-empty").textContent).toContain(ME_RESULTS_EMPTY_LINE);
    fireEvent.click(screen.getByText("Go to Practice"));
    expect(String(onNavigate.mock.calls[0][0]).startsWith("/practice-hub")).toBe(true);
  });

  it("unreadable account, nothing here: says it could not reach them, offers Try again, never the empty line", () => {
    const onRetry = vi.fn();
    render(<MeResultsPanel {...base} onRetry={onRetry} state={{ status: "ready", rows: [], accountRead: false }} />);
    expect(screen.getByTestId("me-results-unread").textContent).toContain(ME_RESULTS_UNREAD_LINE);
    expect(screen.queryByTestId("me-results-empty")).toBeNull();
    fireEvent.click(screen.getByTestId("me-results-retry"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("unreadable account with results on this device: lists them, says another device's may be missing", () => {
    const rows = buildMeResults([rec("WS-M-01", "worksheet")], [], iqScorecardRecord);
    render(<MeResultsPanel {...base} state={{ status: "ready", rows, accountRead: false }} />);
    expect(screen.getByTestId("me-results-unread").textContent).toContain(ME_RESULTS_DEVICE_ONLY_LINE);
    expect(document.querySelectorAll(".lt-sh__row")).toHaveLength(1);
  });

  it("subject tabs filter the list (the Full Mock panel's tabs)", () => {
    const rows = buildMeResults(
      [rec("WS-M-01", "worksheet", { gradedAt: 2 }), rec("FM-S-01", "full-mock", { subject: "science", gradedAt: 1 })],
      [],
      iqScorecardRecord,
    );
    render(<MeResultsPanel {...base} state={{ status: "ready", rows, accountRead: true }} />);
    expect(screen.getByTestId("me-results-tab-all").textContent).toBe("All · 2");
    expect(screen.getByTestId("me-results-tab-maths").textContent).toBe("Maths · 1");
    fireEvent.click(screen.getByTestId("me-results-tab-science"));
    const codes = Array.from(document.querySelectorAll(".lt-sh__rcode")).map((n) => n.textContent);
    expect(codes).toEqual(["Full Mock · FM-S-01"]);
  });

  it("Escape and ✕ close", () => {
    const onClose = vi.fn();
    render(<MeResultsPanel {...base} onClose={onClose} state={{ status: "ready", rows: [], accountRead: true }} />);
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(screen.getByTestId("me-results-close"));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("readMeResults - the one read", () => {
  it("Class 12 records never appear; Important Questions checks do; one read per tab unless asked again", async () => {
    io.records = [rec("CT-C12S-01-S1", "chapter-test"), rec("CI-M-01", "check-improve", { gradedAt: 2 })];
    io.iq = [
      {
        id: "IQ-M-1a2b3c4d", questionId: "q", questionText: "Prove that √2 is irrational.", subject: "maths", topic: "Real Numbers",
        marksAwarded: 2, marksTotal: 3, gradedAt: 5, attemptId: "a",
        response: { ok: true, results: [] }, v: 1,
      },
    ];
    const read = await readMeResults("u1");
    expect(read.accountRead).toBe(true);
    expect(read.rows.map((r) => [r.kind, r.record.id])).toEqual([
      ["important-questions", "IQ-M-1a2b3c4d"],
      ["check-improve", "CI-M-01"],
    ]);
    await readMeResults("u1");
    expect(io.recordsCalls).toBe(1);
    await readMeResults("u1", { fresh: true });
    expect(io.recordsCalls).toBe(2);
  });

  it("the probe could not tell: accountRead false (the local list is not 'all of them')", async () => {
    io.probe = null;
    io.records = [rec("WS-M-01", "worksheet")];
    const read = await readMeResults("u1");
    expect(read.accountRead).toBe(false);
    expect(read.rows).toHaveLength(1);
  });
});
