// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import PaperCheckExtras, { paperChecksView, type MineChecks } from "./PaperCheckExtras";
import ReportIssueSheet from "./ReportIssueSheet";
import { readBoardPassChecks, readTestSeriesStatus, testSeriesChecksLeftLine } from "../../services/packs";
import { reportStatusLine } from "./markingReportsClient";

const BP_V2: MineChecks = {
  boardPassChecks: { policy: "v2", checksPerFullPaper: 1, checksPerChapterPaper: 2, used: { "BP|fm-mz9k2a-x1y2z3": 1 }, recheckBaseInr: 29 },
};
const ROWS = [
  { qNumber: 21, marksAwarded: 1, totalMarks: 3, note: "Final answer wrong" },
  { qNumber: 26, marksAwarded: 5, totalMarks: 5, note: "" },
];
const noReports = async () => [];

describe("PaperCheckExtras (CHECKS-POLICY-1)", () => {
  it("a NEW Board Pass buyer's full mock with its one check used: '0 of 1' and 'Check again after fixing — ₹29 + GST'", async () => {
    render(<PaperCheckExtras worksheetId="fm-mz9k2a-x1y2z3" rows={ROWS} premium loadMine={async () => BP_V2} loadReports={noReports} />);
    expect(await screen.findByTestId("bp-checks-left")).toHaveTextContent("Checks left on this paper: 0 of 1");
    expect(screen.getByTestId("recheck-buy")).toHaveTextContent("Check again after fixing — ₹29 + GST (₹34 total)");
    expect(screen.getByTestId("report-issue-open")).toHaveTextContent("Report a marking issue");
  });

  it("an EXISTING (v1) Board Pass holder: no per-paper line, no ₹29 offer, no report button before go-live - exactly today's screen", async () => {
    const { container } = render(<PaperCheckExtras worksheetId="fm-mz9k2a-x1y2z3" rows={ROWS} premium loadMine={async () => ({})} loadReports={noReports} />);
    await waitFor(() => expect(container.querySelector("[data-testid='bp-checks-left']")).toBeNull());
    expect(screen.queryByTestId("recheck-buy")).toBeNull();
    expect(screen.queryByTestId("report-issue-open")).toBeNull();
  });

  it("an EXISTING (v1) Test Series owner with 1 of 2 used sees no ₹29 offer; a v2 owner with the full paper's check used does", async () => {
    const v1: MineChecks = { testSeries: { validUntilMs: 1, checksPerPaper: 2, used: { "TS-FM-M1": 1 } } };
    expect(paperChecksView(v1, "fm-ts1-m1--mz1abc-7f3", false)?.key).toBe("TS-FM-M1");
    const { unmount } = render(<PaperCheckExtras worksheetId="fm-ts1-m1--mz1abc-7f3" rows={ROWS} premium={false} loadMine={async () => v1} loadReports={noReports} />);
    await waitFor(() => expect(screen.queryByTestId("recheck-buy")).toBeNull());
    unmount();
    const v2: MineChecks = { testSeries: { validUntilMs: 1, checksPerPaper: 2, checksPerFullPaper: 1, checksPerChapterPaper: 2, used: { "TS-FM-M1": 1 }, policy: "v2", recheckBaseInr: 29 } };
    render(<PaperCheckExtras worksheetId="fm-ts1-m1--mz1abc-7f3" rows={ROWS} premium={false} loadMine={async () => v2} loadReports={noReports} />);
    expect(await screen.findByTestId("recheck-buy")).toBeInTheDocument();
    expect(screen.queryByTestId("bp-checks-left")).toBeNull(); // the Test Series line is SeriesChecksLeftLine's
  });

  it("dormant policy + a v1 student: the reports are never requested (no new /api call before go-live)", async () => {
    const loadReports = vi.fn(async () => []);
    const loadMine = vi.fn(async () => ({}));
    render(<PaperCheckExtras worksheetId="fm-mz9k2a-x1y2z3" rows={ROWS} premium loadMine={loadMine} loadReports={loadReports} />);
    await waitFor(() => expect(loadMine).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 20));
    expect(loadReports).not.toHaveBeenCalled();
  });

  it("the owner's reply to an earlier report shows on the scorecard", async () => {
    const reports = async () => [{ id: "r1", worksheetId: "fm-mz9k2a-x1y2z3", paperCode: "FM-M1", questions: [21], status: "resolved" as const, resolution: "no_change" as const, reply: "Step 2 has a sign error.", createdAtMs: 1 }];
    render(<PaperCheckExtras worksheetId="fm-mz9k2a-x1y2z3" rows={ROWS} premium loadMine={async () => BP_V2} loadReports={reports} />);
    expect(await screen.findByTestId("report-status")).toHaveTextContent("Q21: Step 2 has a sign error.");
    expect(reportStatusLine({ status: "open", resolution: null, reply: null, questions: [3, 5] })).toBe("Your report on Q3, Q5 is with us. We'll reply here.");
  });
});

describe("ReportIssueSheet", () => {
  it("needs a question and a reason; sends only the picked rows", async () => {
    const send = vi.fn(async () => ({ ok: true as const }));
    const onSent = vi.fn();
    render(
      <ReportIssueSheet
        worksheetId="fm-mz9k2a-x1y2z3"
        paperCode="FM-M1"
        rows={[{ q: 21, awarded: 1, total: 3, note: "x" }, { q: 26, awarded: 5, total: 5, note: "" }]}
        onClose={() => undefined}
        onSent={onSent}
        send={send}
      />,
    );
    const sendBtn = screen.getByTestId("report-send");
    expect(sendBtn).toBeDisabled();
    fireEvent.click(screen.getByTestId("report-q-21"));
    expect(sendBtn).toBeDisabled();
    fireEvent.change(screen.getByTestId("report-reason"), { target: { value: "My answer matches the key" } });
    expect(sendBtn).not.toBeDisabled();
    fireEvent.click(sendBtn);
    await waitFor(() => expect(onSent).toHaveBeenCalled());
    expect(send).toHaveBeenCalledWith({ worksheetId: "fm-mz9k2a-x1y2z3", paperCode: "FM-M1", questions: [21], reason: "My answer matches the key", rows: [{ q: 21, awarded: 1, total: 3, note: "x" }] });
  });

  it("sends the paper's title for the owner's notification when it is known", async () => {
    const send = vi.fn(async () => ({ ok: true as const }));
    render(<ReportIssueSheet worksheetId="fm-x-1" paperCode="FM-M1" paperTitle="Maths Full-Length Test 1" rows={[{ q: 21, awarded: 1, total: 3, note: "" }]} onClose={() => undefined} onSent={() => undefined} send={send} />);
    fireEvent.click(screen.getByTestId("report-q-21"));
    fireEvent.change(screen.getByTestId("report-reason"), { target: { value: "matches the key" } });
    fireEvent.click(screen.getByTestId("report-send"));
    await waitFor(() => expect(send).toHaveBeenCalledWith(expect.objectContaining({ paperTitle: "Maths Full-Length Test 1" })));
  });

  it("shows the server's refusal in words (e.g. too many open reports)", async () => {
    const send = vi.fn(async () => ({ ok: false as const, message: "You have 3 reports waiting for an answer. We'll reply to those first." }));
    render(<ReportIssueSheet worksheetId="ct-mz9k2a-a1" rows={[{ q: 6, awarded: 0, total: 2, note: "" }]} onClose={() => undefined} onSent={() => undefined} send={send} />);
    fireEvent.click(screen.getByTestId("report-q-6"));
    fireEvent.change(screen.getByTestId("report-reason"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByTestId("report-send"));
    expect(await screen.findByTestId("report-error")).toHaveTextContent("3 reports waiting");
  });
});

describe("packs readers (CHECKS-POLICY-1 fields)", () => {
  it("a Test Series status keeps the server's policy fields and counts above 2 (an extra check), and the line uses THIS paper's allowance", () => {
    const st = readTestSeriesStatus({ validUntilMs: 1, checksPerPaper: 2, used: { "TS-FM-M1": 2 }, policy: "v2", checksPerFullPaper: 1, checksPerChapterPaper: 2, extra: { "TS-FM-M1": 1 }, recheckBaseInr: 29 });
    expect(st?.policy).toBe("v2");
    expect(testSeriesChecksLeftLine(st, "TS-FM-M1")).toBe("Checks left on this paper: 0 of 2");
    expect(testSeriesChecksLeftLine(st, "TS-CT-M01")).toBe("Checks left on this paper: 2 of 2");
    const v1 = readTestSeriesStatus({ validUntilMs: 1, checksPerPaper: 2, used: { "TS-FM-M1": 1 } });
    expect(v1).toEqual({ validUntilMs: 1, checksPerPaper: 2, used: { "TS-FM-M1": 1 } });
    expect(testSeriesChecksLeftLine(v1, "TS-FM-M1")).toBe("Checks left on this paper: 1 of 2");
  });

  it("boardPassChecks: only a v2 answer with sane numbers and BP| keys", () => {
    expect(readBoardPassChecks({ policy: "v2", checksPerFullPaper: 1, checksPerChapterPaper: 2, used: { "BP|fm-a-1": 1, "TS-FM-M1": 3 } })?.used).toEqual({ "BP|fm-a-1": 1 });
    expect(readBoardPassChecks({ policy: "v1", checksPerFullPaper: 1, checksPerChapterPaper: 2, used: {} })).toBeNull();
    expect(readBoardPassChecks(null)).toBeNull();
  });
});
