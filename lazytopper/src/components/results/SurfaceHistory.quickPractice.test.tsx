// QP-SCORECARD-2 B — "Your past sessions" on Quick Practice: the REAL SurfaceHistory over the
// REAL session-record store (local mirror; no cloud in the test).
//
//   · lists THIS uid's Quick Practice records, newest first, by their stored name + code;
//   · another uid's records never appear (and neither do this uid's other surfaces);
//   · no uid → nothing listed; no records → the honest empty line;
//   · tapping a graded row hands the record to the host (`onOpen`) — the host owns the reopen.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, within } from "@testing-library/react";

vi.mock("../../services/firebaseClient", () => ({ firestoreDb: null }));
// The real record store; only the clock-reading trend chip is silenced (it is not under test).
vi.mock("../../services/progressStore", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/progressStore")>();
  return { ...actual, getSubjectProgress: () => null };
});
// The real record store, with the cloud read wrapped in a spy (it still calls through) so the
// once-per-uid-per-tab cloud refresh can be counted.
const cloudReads = vi.hoisted(() => ({ uids: [] as string[] }));
vi.mock("../../services/sessionRecords", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/sessionRecords")>();
  return {
    ...actual,
    getSessionRecordsFromCloud: (uid: string) => {
      cloudReads.uids.push(uid);
      return actual.getSessionRecordsFromCloud(uid);
    },
  };
});

import SurfaceHistory from "./SurfaceHistory";
import type { SessionRecord } from "../../services/sessionRecords";

function rec(uid: string, id: string, title: string, gradedAt: number, over: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id,
    worksheetId: `qp:${id}`,
    surface: "quick-practice",
    title,
    subject: "maths",
    topicKeys: ["real-numbers"],
    questionIds: ["q-1", "q-2"],
    marksAwarded: 1,
    marksTotal: 2,
    status: "graded",
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null,
    gradedAt,
    perQuestionRef: `qp:${id}`,
    dedupKey: `${uid}::${id}`,
    ...over,
  };
}
function seed(uid: string, records: SessionRecord[]) {
  window.localStorage.setItem(`lazytopper.user.${uid}.sessionRecords.v1`, JSON.stringify(records));
}

beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

describe("SurfaceHistory · quick-practice (QP-SCORECARD-2 B)", () => {
  it("★★ lists the uid's QP records newest-first with their names; another uid's never appear", () => {
    seed("uid-a", [
      rec("uid-a", "QP-M-REAL-00000001", "Real Numbers · Practice set", 1_000),
      rec("uid-a", "QP-M-TRIG-00000002", "Trigonometry · Practice set", 3_000),
      rec("uid-a", "CT-M-REAL-01", "Real Numbers · Chapter Test #1", 2_000, { surface: "chapter-test" }),
    ]);
    seed("uid-b", [rec("uid-b", "QP-M-POLY-00000009", "Polynomials · Practice set", 9_000)]);
    render(<SurfaceHistory surface="quick-practice" uid="uid-a" cloud onOpen={() => {}} />);
    expect(screen.getByRole("heading", { name: "Your past sessions" })).toBeInTheDocument();
    const rows = screen.getAllByRole("button", { name: /Re-open the .* scorecard/ });
    expect(rows.map((r) => within(r).getByText(/Practice set$/).textContent)).toEqual([
      "Trigonometry · Practice set",
      "Real Numbers · Practice set",
    ]);
    expect(screen.getByText("QP-M-TRIG-00000002")).toBeInTheDocument();
    expect(screen.queryByText(/Polynomials/)).toBeNull();
    expect(screen.queryByText(/Chapter Test/)).toBeNull();
    // The score chip is the record's stored marks.
    expect(within(rows[0]).getByText("1/2")).toBeInTheDocument();
  });

  it("★★ tapping a graded row hands THAT record to the host (no built-in worksheet card)", () => {
    seed("uid-a", [rec("uid-a", "QP-M-REAL-00000001", "Real Numbers · Practice set", 1_000)]);
    const onOpen = vi.fn();
    render(<SurfaceHistory surface="quick-practice" uid="uid-a" cloud onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: /Re-open the Real Numbers · Practice set scorecard/ }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0][0].id).toBe("QP-M-REAL-00000001");
    expect(screen.queryByText("Download graded sheet")).toBeNull();
    expect(document.querySelector(".lt-sc__big")).toBeNull();
  });

  it("QP-HISTORY-1 ★★ `download` adds a per-row 'Download graded sheet' on GRADED rows only; it hands THAT record to the host and never reopens", () => {
    seed("uid-a", [
      rec("uid-a", "QP-M-REAL-00000001", "Real Numbers · Practice set", 1_000),
      rec("uid-a", "QP-M-TRIG-00000002", "Trigonometry · Practice set", 3_000, { status: "partial" }),
    ]);
    const onDownload = vi.fn();
    const onOpen = vi.fn();
    render(
      <SurfaceHistory
        surface="quick-practice"
        uid="uid-a"
        embedded
        cloud
        onOpen={onOpen}
        download={{ onDownload, busy: false, progress: null, error: null }}
      />,
    );
    const btns = screen.getAllByTestId("sh-row-download");
    expect(btns).toHaveLength(1); // the partial row has no graded sheet to offer
    fireEvent.click(btns[0]);
    expect(onDownload).toHaveBeenCalledTimes(1);
    expect(onDownload.mock.calls[0][0].id).toBe("QP-M-REAL-00000001");
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("QP-HISTORY-1: busy shows the host's progress on the tapped row and disables downloads; a failure shows the honest line on that row", () => {
    seed("uid-a", [rec("uid-a", "QP-M-REAL-00000001", "Real Numbers · Practice set", 1_000)]);
    const onDownload = vi.fn();
    const { rerender } = render(
      <SurfaceHistory surface="quick-practice" uid="uid-a" embedded cloud onOpen={() => {}} download={{ onDownload, busy: false, progress: null, error: null }} />,
    );
    fireEvent.click(screen.getByTestId("sh-row-download"));
    rerender(
      <SurfaceHistory surface="quick-practice" uid="uid-a" embedded cloud onOpen={() => {}} download={{ onDownload, busy: true, progress: "Making your PDF… page 1 of 2", error: null }} />,
    );
    expect(screen.getByTestId("sh-row-download")).toBeDisabled();
    expect(screen.getByTestId("sh-row-download").textContent).toBe("Making your PDF… page 1 of 2");
    rerender(
      <SurfaceHistory surface="quick-practice" uid="uid-a" embedded cloud onOpen={() => {}} download={{ onDownload, busy: false, progress: null, error: "Couldn't make the PDF on this device." }} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("Couldn't make the PDF");
  });

  it("CONTROL: without `download` (every other mount) no row action exists", () => {
    seed("uid-a", [rec("uid-a", "QP-M-REAL-00000001", "Real Numbers · Practice set", 1_000)]);
    render(<SurfaceHistory surface="quick-practice" uid="uid-a" cloud onOpen={() => {}} />);
    expect(screen.queryByTestId("sh-row-download")).toBeNull();
  });

  it("honest empty state: no records → the empty line; no uid → nothing listed", () => {
    render(<SurfaceHistory surface="quick-practice" uid="uid-a" cloud onOpen={() => {}} />);
    expect(screen.getByText("Your finished practice sessions will appear here.")).toBeInTheDocument();
    cleanup();
    seed("uid-a", [rec("uid-a", "QP-M-REAL-00000001", "Real Numbers · Practice set", 1_000)]);
    render(<SurfaceHistory surface="quick-practice" uid={null} cloud onOpen={() => {}} />);
    expect(screen.queryAllByRole("button", { name: /Re-open/ })).toHaveLength(0);
    expect(screen.getByText("Your finished practice sessions will appear here.")).toBeInTheDocument();
  });
});

// Decision pin (verifier verdict): `cloud` reads the student's WHOLE sessionRecords collection,
// and SurfaceHistory is mounted on the Practice Hub AND under every practice page — so the cloud
// refresh runs at most ONCE per uid per tab session, across all mounts (sequential or concurrent).
// Each case uses its own uid because the once-per-tab memory is module-level by design.
describe("SurfaceHistory · cloud refresh at most once per uid per tab session", () => {
  const readsFor = (uid: string) => cloudReads.uids.filter((u) => u === uid).length;
  const flush = () => new Promise<void>((r) => setTimeout(r, 0));

  it("★★ sequential cloud mounts for the same uid → one cloud read; later mounts use the local mirror", async () => {
    seed("uid-seq", [rec("uid-seq", "QP-M-REAL-00000001", "Real Numbers · Practice set", 1_000)]);
    render(<SurfaceHistory surface="quick-practice" uid="uid-seq" cloud onOpen={() => {}} />);
    await flush();
    cleanup();
    render(<SurfaceHistory surface="quick-practice" uid="uid-seq" cloud onOpen={() => {}} />);
    await flush();
    expect(readsFor("uid-seq")).toBe(1);
    // The later mount still lists from the (already refreshed) local mirror.
    expect(screen.getByRole("button", { name: /Re-open the Real Numbers · Practice set scorecard/ })).toBeInTheDocument();
  });

  it("★★ concurrent cloud mounts (hub + page) for the same uid → one in-flight read, not two", async () => {
    render(
      <>
        <SurfaceHistory surface="quick-practice" uid="uid-conc" cloud onOpen={() => {}} />
        <SurfaceHistory surface="quick-practice" uid="uid-conc" cloud onOpen={() => {}} />
      </>,
    );
    expect(readsFor("uid-conc")).toBe(1);
    await flush();
    render(<SurfaceHistory surface="quick-practice" uid="uid-conc" cloud onOpen={() => {}} />);
    await flush();
    expect(readsFor("uid-conc")).toBe(1);
  });

  it("a different uid gets its own one read; a mount without `cloud` never reads the cloud", async () => {
    render(<SurfaceHistory surface="quick-practice" uid="uid-x1" cloud onOpen={() => {}} />);
    await flush();
    const before = cloudReads.uids.length;
    render(<SurfaceHistory surface="quick-practice" uid="uid-x2" cloud onOpen={() => {}} />);
    await flush();
    expect(cloudReads.uids.length).toBe(before + 1);
    expect(readsFor("uid-x2")).toBe(1);
    render(<SurfaceHistory surface="quick-practice" uid="uid-nocloud" onOpen={() => {}} />);
    await flush();
    expect(readsFor("uid-nocloud")).toBe(0);
  });
});

// SCORECARD-HONEST-1 R1 (owner ruling 10 Dec 2026) - "full marks" is a claim about the WHOLE set.
// FIXTURE: a QP record 1 / 1 on an 8-question set written BEFORE the set was finalised (total = marks attempted, no `wholeSet`),
// beside a record 22 / 22 flagged `wholeSet` (a finalised set).
describe("SCORECARD-HONEST-1 R1 - the history chip", () => {
  const ids = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"];
  it("★ a QP record whose total is only the attempted marks (no wholeSet) shows NO '✓ full marks'; a whole-set record that lost nothing does", () => {
    seed("uid-a", [
      rec("uid-a", "QP-M-REAL-00000001", "Old attempted-only set", 1_000, { questionIds: ids, marksAwarded: 1, marksTotal: 1 }),
      rec("uid-a", "QP-M-REAL-00000002", "Whole set, all marks", 2_000, { questionIds: ids, marksAwarded: 22, marksTotal: 22, wholeSet: true }),
    ]);
    render(<SurfaceHistory surface="quick-practice" uid="uid-a" cloud onOpen={() => {}} />);
    const old = screen.getByText("Old attempted-only set").closest("li, button, div[role], article, section, div")!.parentElement!;
    expect(within(old).queryByText(/full marks/)).toBeNull();
    expect(document.body.textContent!.match(/full marks/g)).toHaveLength(1); // only the whole-set record
  });
  it("★ a finalised set that lost marks to blanks has no 'full marks' (1 / 22)", () => {
    seed("uid-a", [rec("uid-a", "QP-M-REAL-00000003", "One MCQ of eight", 3_000, { questionIds: ids, marksAwarded: 1, marksTotal: 22, wholeSet: true })]);
    render(<SurfaceHistory surface="quick-practice" uid="uid-a" cloud onOpen={() => {}} />);
    expect(document.body.textContent).not.toContain("full marks");
  });
});
