// SESSIONS-PICKER-1 - the Practice hub's "My results" picker: its three choices, where each goes
// (that page with its history panel open), honest per-set counts from this device's records, the
// Important Questions -> its own "My results" (IQ-RESULTS-1), and closing.

import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import SessionsPicker, { sessionsPickerHref } from "./SessionsPicker";
import type { SessionRecord } from "../../services/sessionRecords";

function rec(uid: string, id: string, surface: SessionRecord["surface"]): SessionRecord {
  return {
    id,
    worksheetId: id,
    surface,
    title: id,
    subject: "maths",
    topicKeys: ["real-numbers"],
    questionIds: ["q-1"],
    marksAwarded: 1,
    marksTotal: 1,
    status: "graded",
    fourType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
    sectionBreakdown: null,
    gradedAt: 1_000,
    perQuestionRef: id,
    dedupKey: `${uid}::${id}`,
  };
}
function seed(uid: string, records: SessionRecord[]) {
  window.localStorage.setItem(`lazytopper.user.${uid}.sessionRecords.v1`, JSON.stringify(records));
}

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("sessionsPickerHref - each choice opens that page's history panel", () => {
  it("Worksheets -> the builder with a subject + whole-subject scope (else it bounces to the hub) + history=1", () => {
    expect(sessionsPickerHref("worksheet", "10", "Maths")).toBe("/practice/worksheets?subject=Maths&scope=full-subject&history=1");
    expect(sessionsPickerHref("worksheet", "10", "Science")).toBe("/practice/worksheets?subject=Science&scope=full-subject&history=1");
  });
  it("Quick Practice -> the practice page with history=1 (QP-HISTORY-1)", () => {
    expect(sessionsPickerHref("quick-practice", "10", "Maths")).toBe("/practice/10/Maths?history=1");
    expect(sessionsPickerHref("quick-practice", "10", "science")).toBe("/practice/10/Science?history=1");
  });
  it("IQ-RESULTS-1: Important Questions -> its own page with \"My results\" open", () => {
    expect(sessionsPickerHref("important-questions", "10", "Science")).toBe("/highly-probable/10/Science?history=1");
    expect(sessionsPickerHref("important-questions", "10", "Maths")).toBe("/highly-probable/10/Maths?history=1");
  });
  it("an unknown subject never builds a broken link (Maths)", () => {
    expect(sessionsPickerHref("quick-practice", "", "")).toBe("/practice/10/Maths?history=1");
  });
});

describe("<SessionsPicker>", () => {
  function mount(overrides: Partial<Parameters<typeof SessionsPicker>[0]> = {}) {
    const onChoose = vi.fn();
    const onClose = vi.fn();
    render(<SessionsPicker uid="u1" grade="10" subject="Maths" onChoose={onChoose} onClose={onClose} {...overrides} />);
    return { onChoose, onClose };
  }

  it("is a labelled dialog with the three practice sets, first choice focused", () => {
    mount();
    const dlg = screen.getByRole("dialog", { name: "My results" });
    expect(dlg.getAttribute("aria-modal")).toBe("true");
    const names = ["Worksheets", "Quick Practice", "Important Questions"];
    for (const n of names) expect(screen.getByText(n)).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByTestId("sessions-pick-worksheet"));
  });

  it("counts are this student's own records on this device, per set", () => {
    seed("u1", [rec("u1", "WS-1", "worksheet"), rec("u1", "WS-2", "worksheet"), rec("u1", "QP-1", "quick-practice")]);
    seed("u2", [rec("u2", "QP-9", "quick-practice"), rec("u2", "QP-8", "quick-practice")]);
    mount();
    expect(screen.getByTestId("sessions-count-worksheet").textContent).toBe("2 saved on this device");
    expect(screen.getByTestId("sessions-count-quick-practice").textContent).toBe("1 saved on this device");
  });

  it("honest empty state: nothing saved -> 'None saved on this device yet' (never a made-up number)", () => {
    mount();
    expect(screen.getByTestId("sessions-count-worksheet").textContent).toBe("None saved on this device yet");
    expect(screen.getByTestId("sessions-count-quick-practice").textContent).toBe("None saved on this device yet");
  });

  it("IQ-RESULTS-1: Important Questions counts ITS OWN saved checks on this device (honest zero)", () => {
    seed("u1", [rec("u1", "QP-1", "quick-practice")]);
    mount();
    expect(screen.getByTestId("sessions-count-important-questions").textContent).toBe("None saved on this device yet");
    cleanup();
    const iq = (id: string) => ({
      id, questionId: "ple-hpq-101", questionText: "q", subject: "maths", topic: "Real Numbers", marksAwarded: 1, marksTotal: 2,
      gradedAt: 1_000, attemptId: `u1::solution-checker::::${id}`, v: 1,
      response: { ok: true, results: [], totalQuestions: 1, gradedCount: 1, pendingCount: 0, gradedMarksAwarded: 1, gradedMarksTotal: 2, worksheetTotalMarks: 2 },
    });
    window.localStorage.setItem("lazytopper.user.u1.iqChecks.v1", JSON.stringify([iq("IQ-M-AAAAAAAA"), iq("IQ-M-BBBBBBBB")]));
    mount();
    expect(screen.getByTestId("sessions-count-important-questions").textContent).toBe("2 saved on this device");
  });

  it("a choice hands the host that page's link", () => {
    const { onChoose } = mount({ subject: "Science" });
    fireEvent.click(screen.getByTestId("sessions-pick-worksheet"));
    fireEvent.click(screen.getByTestId("sessions-pick-quick-practice"));
    fireEvent.click(screen.getByTestId("sessions-pick-important-questions"));
    expect(onChoose.mock.calls.map((c) => c[0])).toEqual([
      "/practice/worksheets?subject=Science&scope=full-subject&history=1",
      "/practice/10/Science?history=1",
      "/highly-probable/10/Science?history=1",
    ]);
  });

  it("closes on X, Escape and a tap on the dim - not on a tap inside the panel", () => {
    const { onClose } = mount();
    fireEvent.click(screen.getByRole("dialog"));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("sessions-picker-close"));
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(screen.getByTestId("sessions-picker"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
