// SESSIONS-PICKER-2 (owner, 9 Dec 2026): "when i click your sessions button on mobile, the card doesnt
// open right there, i have to scroll down". Cause: the app renders pages inside
// <main class="animate-float-up">, whose entrance animation leaves an identity `transform`, and a
// `position: fixed` box inside a transformed ancestor is positioned against THAT ancestor - so the
// bottom sheet sat at the bottom of <main>, below the fold.
//
// Pins, for every "My results" panel:
//   - Worksheet, Quick Practice, Answer Checker and the hub picker render into <body> (a portal), so a
//     transformed ancestor cannot trap them; Full Mock stays in place (a bare full-screen route with
//     no transformed ancestor, and its styles read the page's --ct-* tokens);
//   - each is headed "My results", labelled "My results · <surface>", and moves focus to that heading.
// The real-browser proof that the first row is on screen at 360px is tests/e2e/signed-in.sessions-picker.spec.ts.

import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import type { ReactNode } from "react";

vi.mock("../../services/firebaseClient", () => ({ firestoreDb: null }));

import WorksheetHistoryPanel from "../worksheet/WorksheetHistoryPanel";
import QuickPracticeHistoryPanel from "../practice/QuickPracticeHistoryPanel";
import CheckImproveHistoryPanel from "../checkimprove/CheckImproveHistoryPanel";
import FullMockHistoryPanel from "../fullmock/FullMockHistoryPanel";
import SessionsPicker from "../practice/SessionsPicker";
import ChapterTestResultsPanel, { ChapterTestResultsButton } from "../chaptertest/ChapterTestResultsPanel";
import { fireEvent } from "@testing-library/react";
import type { SessionRecord } from "../../services/sessionRecords";

function ctRec(id: string, status: SessionRecord["status"], title: string): SessionRecord {
  return {
    id, worksheetId: id, surface: "chapter-test", title, subject: "maths", topicKeys: ["real-numbers"], questionIds: ["q-1"],
    marksAwarded: status === "graded" ? 6 : 0, marksTotal: status === "graded" ? 10 : 0, status,
    fourType: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, sectionBreakdown: null, gradedAt: 1_000,
    perQuestionRef: id, dedupKey: `u1::${id}`,
  };
}

afterEach(cleanup);

/** The trap, reproduced: a transformed <main> like the app's animate-float-up shell. */
function TransformedMain({ children }: { children: ReactNode }) {
  return (
    <main data-testid="trap" className="animate-float-up">
      {children}
    </main>
  );
}

const noop = () => {};
const download = { onDownload: noop, busy: false, progress: null, error: null };

describe("My results panels open in the viewport (SESSIONS-PICKER-2)", () => {
  const PORTALLED: Array<[string, () => ReactNode, string]> = [
    ["Worksheet", () => <WorksheetHistoryPanel uid="u1" count={0} pendingOnly={false} onClose={noop} />, "My results · Worksheets"],
    ["Quick Practice", () => <QuickPracticeHistoryPanel uid="u1" onClose={noop} onOpen={noop} download={download} />, "My results · Quick Practice"],
    ["Answer Checker", () => <CheckImproveHistoryPanel records={[]} loading={false} defaultSubject="maths" onOpen={noop} onClose={noop} />, "My results · Answer Checker"],
  ];

  for (const [name, el, label] of PORTALLED) {
    it(`${name}: portalled out of the transformed <main> into <body>, labelled, heading focused`, () => {
      render(<TransformedMain>{el()}</TransformedMain>);
      const dlg = screen.getByRole("dialog", { name: label });
      expect(screen.getByTestId("trap").contains(dlg)).toBe(false);
      expect(document.body.contains(dlg)).toBe(true);
      const heading = screen.getByText("My results", { exact: true });
      expect(dlg.contains(heading)).toBe(true);
      expect(document.activeElement).toBe(heading);
      expect(heading.getAttribute("tabindex")).toBe("-1");
    });
  }

  it("Full Mock: stays in place (no transformed ancestor on its route), labelled, heading focused", () => {
    render(
      <div data-testid="host">
        <FullMockHistoryPanel records={[]} loading={false} defaultSubject="maths" onOpen={noop} onClose={noop} />
      </div>,
    );
    const dlg = screen.getByRole("dialog", { name: "My results · Full mocks" });
    expect(screen.getByTestId("host").contains(dlg)).toBe(true);
    const heading = screen.getByText("My results", { exact: true });
    expect(document.activeElement).toBe(heading);
  });

  it("Chapter Test: 'My results · N' + awaiting on the button; the panel holds the same rail cards, tap -> host", () => {
    const records = [ctRec("CT-1", "graded", "Real Numbers · Test A"), ctRec("CT-2", "pending-upload", "Real Numbers · Test B")];
    const opened = vi.fn();
    render(<ChapterTestResultsButton records={records} loading={false} onOpen={opened} />);
    const btn = screen.getByTestId("ct-history-button");
    expect(btn.className).toContain("lt-sesbtn");
    expect(btn.textContent?.replace(/\s+/g, " ")).toContain("My results · 2");
    expect(btn.querySelector(".lt-sesbtn__await")?.textContent).toBe("1 awaiting");
    fireEvent.click(btn);
    expect(opened).toHaveBeenCalledTimes(1);
    cleanup();

    const onOpen = vi.fn();
    render(
      <div data-testid="host">
        <ChapterTestResultsPanel topicLabel="Real Numbers" records={records} loading={false} onOpen={onOpen} onClose={noop} />
      </div>,
    );
    const dlg = screen.getByRole("dialog", { name: "My results · Chapter tests" });
    expect(screen.getByTestId("host").contains(dlg)).toBe(true);
    expect(document.activeElement).toBe(screen.getByText("My results", { exact: true }));
    fireEvent.click(screen.getByText("Real Numbers · Test B"));
    expect(onOpen).toHaveBeenCalledWith(records[1]);
  });

  it("Chapter Test: honest empty state and loading, unchanged from the rail", () => {
    render(<ChapterTestResultsPanel topicLabel="Real Numbers" records={[]} loading={false} onOpen={noop} onClose={noop} />);
    expect(screen.getByText(/No Real Numbers chapter tests yet/)).toBeTruthy();
    cleanup();
    render(<ChapterTestResultsButton records={[]} loading onOpen={noop} />);
    expect(screen.getByTestId("ct-history-button").textContent).toContain("· …");
  });

  it("the hub picker: portalled too, titled 'My results'", () => {
    render(
      <TransformedMain>
        <SessionsPicker uid="u1" grade="10" subject="Maths" onClose={noop} onChoose={noop} />
      </TransformedMain>,
    );
    const dlg = screen.getByRole("dialog", { name: "My results" });
    expect(screen.getByTestId("trap").contains(dlg)).toBe(false);
    expect(dlg.textContent).toContain("Pick a practice set to see its scorecards and download graded sheets.");
  });

  it("no panel still says the old names", () => {
    for (const [, el] of PORTALLED) {
      render(el());
      expect(document.body.textContent).not.toMatch(/Your (sessions|worksheets|mocks|papers|checked papers)/);
      cleanup();
    }
  });
});
