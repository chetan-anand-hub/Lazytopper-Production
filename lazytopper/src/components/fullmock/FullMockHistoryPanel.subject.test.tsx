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

// DELTA-NA-1 R4b (owner ruling 10 Dec 2026, 20:36 IST) - the history rows' "▲/▼ n vs <previous>" chip: ▼ always shows; a row whose paper
// has Not-attempted marks appends " · N marks not attempted"; ▲ never has a note.
// FIXTURE: FM-2 (this) vs FM-1 (previous), both out of 80; each carries its versioned Not-attempted marks, or none (an older record).
describe("DELTA-NA-1 R4b - Full Mock history delta chip", () => {
  const row = (id: string, gradedAt: number, awarded: number, na: number | null): SessionRecord =>
    rec({
      id, title: id, worksheetId: `fm-${id}`, marksAwarded: awarded, marksTotal: 80, gradedAt,
      ...(na === null ? {} : ({ marksLostByType: { unattempted: na }, marksLostByTypeVersion: 2 } as unknown as Partial<SessionRecord>)),
    });
  const panel = (records: SessionRecord[]) =>
    render(<FullMockHistoryPanel records={records} loading={false} defaultSubject="maths" onOpen={noop} onClose={noop} />);

  it("★ ▼ with Not-attempted marks carries the exact note; without NA no note; NA unknown no note; ▲ never a note", () => {
    panel([row("FM-2", 2000, 40, 12), row("FM-1", 1000, 45, 0)]);
    expect(document.body.textContent).toContain("▼ 5 vs FM-1 · 12 marks not attempted");
    cleanup();
    panel([row("FM-2", 2000, 40, 0), row("FM-1", 1000, 45, 0)]);
    expect(document.body.textContent).toContain("▼ 5 vs FM-1");
    expect(document.body.textContent).not.toContain("not attempted");
    cleanup();
    panel([row("FM-2", 2000, 40, null), row("FM-1", 1000, 45, 3)]); // this paper's share unknown
    expect(document.body.textContent).toContain("▼ 5 vs FM-1");
    expect(document.body.textContent).not.toContain("not attempted");
    cleanup();
    panel([row("FM-2", 2000, 50, 9), row("FM-1", 1000, 45, null)]); // ▲ with blanks
    expect(document.body.textContent).toContain("▲ 5 vs FM-1");
    expect(document.body.textContent).not.toContain("not attempted");
  });
});

// C12-RESULTS-PANEL-1 (19 Dec 2026, live test of the Chemistry Test Series): a Class 12 paper's "My results" showed the Class 10
// "Maths · 0 / Science · 0" tabs. With singleSubject the tabs and the filter line are gone and every record is listed.
describe("Full Mock My results — Class 12 (singleSubject)", () => {
  const chem = rec({ id: "FM-C12C-01-S1", title: "Chemistry (043) Full-Length Paper 1", subject: "chemistry" as SessionRecord["subject"], worksheetId: "fm-c12c-01--x" });
  it("no Maths / Science tabs, the Chemistry record is listed, neutral footer", () => {
    render(<FullMockHistoryPanel records={[chem]} loading={false} defaultSubject={"chemistry" as never} singleSubject onOpen={noop} onClose={noop} />);
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByRole("tab", { name: /Science/ })).toBeNull();
    const panel = screen.getByTestId("fm-history-panel");
    expect(panel.textContent).toContain("Chemistry (043) Full-Length Paper 1");
    expect(panel.textContent).toContain("Scrolls to as many papers as you sit.");
    expect(panel.textContent).not.toContain("Filter by subject");
  });
  it("Class 10 (default) keeps its tabs and footer", () => {
    render(<FullMockHistoryPanel records={[rec({})]} loading={false} defaultSubject="maths" onOpen={noop} onClose={noop} />);
    expect(screen.getByRole("tab", { name: "Maths · 1" })).toBeTruthy();
    expect(screen.getByTestId("fm-history-panel").textContent).toContain("Filter by subject above.");
  });
});
