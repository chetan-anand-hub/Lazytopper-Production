// REVEAL-SUBJECT-1 — the Full Mock "My results" panel: a Maths mock is counted and listed under Maths (its record read back
// through the subject repair), and the "Weakest: …" line sits only on the card of the record it was derived from.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import FullMockHistoryPanel from "./FullMockHistoryPanel";
import { repairRecordSubject } from "../../lib/paperSubject";
import type { SessionRecord } from "../../services/sessionRecords";

afterEach(() => cleanup());
const rec = (o: Partial<SessionRecord>): SessionRecord =>
  ({
    id: "FM-M-01", title: "Maths · Mock #1", surface: "full-mock", subject: "maths", status: "graded", marksAwarded: 40, marksTotal: 80,
    gradedAt: 1_700_000_000_000, topicKeys: [], questionIds: [], worksheetId: "fm-a", fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 }, ...o,
  }) as unknown as SessionRecord;

const noop = () => {};

describe("Full Mock My results — subject and the Weakest line", () => {
  // The live state of the report: FM-M-02 (a Maths mock) saved as science by the reveal-all on the Science route.
  const stored = [
    rec({ id: "FM-M-02", title: "Maths · Mock #2", worksheetId: "fm-b", subject: "science", marksAwarded: 1, gradedAt: 1_700_000_300_000 }),
    rec({ id: "FM-M-01", title: "Maths · Mock #1", worksheetId: "fm-a", gradedAt: 1_700_000_100_000 }),
    rec({ id: "FM-S-01", title: "Science · Mock #1", worksheetId: "fm-c", subject: "science", gradedAt: 1_700_000_200_000 }),
  ];

  it("read back through the repair, the tabs read Maths · 2 / Science · 1 (not Maths · 1 / Science · 2)", () => {
    render(<FullMockHistoryPanel records={stored.map((r) => repairRecordSubject(r))} loading={false} defaultSubject="science" onOpen={noop} onClose={noop} />);
    expect(screen.getByRole("tab", { name: "Maths · 2" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Science · 1" })).toBeTruthy();
    // The Science tab lists only the Science mock.
    const panel = screen.getByTestId("fm-history-panel");
    expect(panel.textContent).toContain("Science · Mock #1");
    expect(panel.textContent).not.toContain("Maths · Mock #2");
  });

  it("the Weakest line derived from FM-M-02 never sits on the Science tab's 'Last completed' card", () => {
    const records = stored.map((r) => repairRecordSubject(r));
    render(
      <FullMockHistoryPanel
        records={records}
        loading={false}
        defaultSubject="science"
        latestWeakLine="Weakest: Real Numbers ·"
        latestWeakFor="FM-M-02"
        onOpen={noop}
        onClose={noop}
      />,
    );
    expect(screen.queryByText(/Weakest:/)).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "Maths · 2" }));
    expect(screen.getByText(/Weakest: Real Numbers/)).toBeTruthy();
  });

  it("without latestWeakFor the panel behaves as before (the line on the latest completed card)", () => {
    render(<FullMockHistoryPanel records={[rec({})]} loading={false} defaultSubject="maths" latestWeakLine="Weakest: Triangles ·" onOpen={noop} onClose={noop} />);
    expect(screen.getByText(/Weakest: Triangles/)).toBeTruthy();
  });
});
