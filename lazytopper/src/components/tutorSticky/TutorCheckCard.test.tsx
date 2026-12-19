// TUTOR-STICKY-1 — the one-tap check: graded on the device, "Right — nice recovery." on success,
// the daily-fix item cleared on success only, and silent when the bank has no honest question.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const bank = vi.hoisted(() => ({ rows: [] as unknown[] }));
vi.mock("../../data/bankChapters/loader", () => ({ ensureBankChapters: vi.fn(async () => undefined) }));
vi.mock("../../data/bankQuery", () => ({ selectBankQuestions: vi.fn(() => bank.rows) }));
vi.mock("../question/MathText", () => ({ MathText: ({ text }: { text: string }) => <span>{text}</span> }));
vi.mock("../../analytics/analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../analytics/analytics")>();
  return { ...actual, trackTutorSticky: vi.fn() };
});
const fix = vi.hoisted(() => ({ state: null as unknown }));
vi.mock("./useDailyFix", () => ({ useDailyFix: () => fix.state }));
// TUTOR-MI-FIX-1 S4 - the attempt front door is observed, never run.
const recordAttemptMock = vi.hoisted(() => vi.fn((..._args: unknown[]) => "recorded"));
vi.mock("../../services/practiceInsights", () => ({ recordAttempt: recordAttemptMock }));

import TutorCheckCard, { CHECK_RIGHT_COPY, CHECK_RIGHT_NEUTRAL_COPY, CHECK_TRY_AGAIN_COPY, TutorNextFix, checkHintAsk } from "./TutorCheckCard";
import * as analytics from "../../analytics/analytics";
import { readClearedFixes, istDay } from "../../lib/tutorSticky/dailyFix";

const track = analytics.trackTutorSticky as unknown as ReturnType<typeof vi.fn>;

const row = {
  id: "Q-NEW",
  format: "MCQ",
  subtopic: "Ohm's law",
  questionText: "Which unit measures resistance?",
  options: ["volt", "ohm", "ampere", "watt"],
  answer: "ohm",
  explanation: "Resistance is measured in ohm.",
};

function mount(over: Partial<React.ComponentProps<typeof TutorCheckCard>> = {}) {
  const cb = { onOffered: vi.fn(), onAsk: vi.fn(), onResolved: vi.fn() };
  render(
    <MemoryRouter>
      <TutorCheckCard
        topicKey="electricity"
        topicLabel="Electricity"
        subject="science"
        concept="Ohm's law"
        excludeIds={[]}
        fixKey="m1"
        uid="u1"
        {...cb}
        {...over}
      />
    </MemoryRouter>,
  );
  return cb;
}

beforeEach(() => {
  localStorage.clear();
  bank.rows = [row];
});
afterEach(() => {
  cleanup();
  track.mockClear();
  fix.state = null;
});

describe("TutorCheckCard", () => {
  it("offers one similar question and says it is on the concept", async () => {
    const cb = mount();
    await screen.findByTestId("tutor-check");
    expect(screen.getByText("Quick check · Ohm's law")).toBeTruthy();
    expect(cb.onOffered).toHaveBeenCalledWith("Q-NEW");
    expect(track).toHaveBeenCalledWith("tutor_check_shown", { surface: "tutor" });
  });

  it("a right tap: 'Right — nice recovery.', counted, and the daily-fix item cleared today", async () => {
    const cb = mount();
    await screen.findByTestId("tutor-check");
    fireEvent.click(screen.getByTestId("tutor-check-opt-1"));
    expect(screen.getByTestId("tutor-check-result").textContent).toContain(CHECK_RIGHT_COPY);
    expect(cb.onResolved).toHaveBeenCalledWith(true);
    expect(track).toHaveBeenCalledWith("tutor_check_correct", { surface: "tutor" });
    expect(readClearedFixes("u1")).toEqual({ m1: istDay(Date.now()) });
    // locked once answered
    expect((screen.getByTestId("tutor-check-opt-0") as HTMLButtonElement).disabled).toBe(true);
  });

  it("TUTOR-MI-FIX-1 S4: a right tap is recorded as a graded 1/1 attempt on the bank id; a wrong tap records nothing", async () => {
    recordAttemptMock.mockClear();
    const user = { uid: "u1", isLocalSession: false } as unknown as NonNullable<React.ComponentProps<typeof TutorCheckCard>["user"]>;
    mount({ user });
    await screen.findByTestId("tutor-check");
    fireEvent.click(screen.getByTestId("tutor-check-opt-1"));
    expect(recordAttemptMock).toHaveBeenCalledTimes(1);
    expect(recordAttemptMock.mock.calls[0][0]).toBe(user);
    expect(recordAttemptMock.mock.calls[0][1]).toMatchObject({ marksScored: 1, marksAvailable: 1, mode: "mcq", surface: "tutor-check" });
    cleanup();
    recordAttemptMock.mockClear();
    mount({ user });
    await screen.findByTestId("tutor-check");
    fireEvent.click(screen.getByTestId("tutor-check-opt-0"));
    expect(recordAttemptMock).not.toHaveBeenCalled();
  });

  it("TUTOR-LOOP-1: after the tutor helped on it, the same card comes back; a right tap is not recorded as mastery", async () => {
    recordAttemptMock.mockClear();
    mount({ keepId: "Q-NEW", excludeIds: ["Q-NEW"] });
    await screen.findByTestId("tutor-check");
    fireEvent.click(screen.getByTestId("tutor-check-opt-1"));
    expect(screen.getByTestId("tutor-check-result").textContent).toContain("Right");
    expect(recordAttemptMock).not.toHaveBeenCalled();
    expect(readClearedFixes("u1")).toEqual({});
  });

  it("a right tap on a chapter-fallback question: neutral line, the daily-fix item is NOT ticked", async () => {
    bank.rows = [{ ...row, subtopic: "Something else" }];
    mount();
    await screen.findByTestId("tutor-check");
    expect(screen.getByText("Quick check · Electricity")).toBeTruthy();
    fireEvent.click(screen.getByTestId("tutor-check-opt-1"));
    expect(screen.getByTestId("tutor-check-result").textContent).toContain(CHECK_RIGHT_NEUTRAL_COPY);
    expect(screen.getByTestId("tutor-check-result").textContent).not.toContain(CHECK_RIGHT_COPY);
    expect(readClearedFixes("u1")).toEqual({});
  });

  it("TUTOR-FIX-1219: the FIRST wrong tap gives the row's own hint, reveals nothing, and lets the student try again", async () => {
    recordAttemptMock.mockClear();
    bank.rows = [{
      ...row,
      questionText: "Which process makes food in green plants?",
      options: ["Respiration", "Photosynthesis", "Transpiration", "Digestion"],
      answer: "Photosynthesis",
      solutionSteps: ["Think about what chlorophyll does with sunlight, water and carbon dioxide.", "Plants make glucose this way.", "Answer: (b)"],
    }];
    const cb = mount({ user: { uid: "u1", isLocalSession: false } as never });
    await screen.findByTestId("tutor-check");
    fireEvent.click(screen.getByTestId("tutor-check-opt-0"));
    const hint = screen.getByTestId("tutor-check-hint").textContent ?? "";
    expect(hint).toContain(CHECK_TRY_AGAIN_COPY);
    expect(hint).toContain("Hint: Think about what chlorophyll does");
    expect(hint).not.toMatch(/answer is|photosynthesis/i);
    expect(screen.queryByTestId("tutor-check-result")).toBeNull();
    expect(cb.onAsk).not.toHaveBeenCalled();
    expect(cb.onResolved).not.toHaveBeenCalled();
    // the wrong option is locked; the others stay open
    expect((screen.getByTestId("tutor-check-opt-0") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByTestId("tutor-check-opt-2") as HTMLButtonElement).disabled).toBe(false);
    // second try right: the result shows; not recorded as mastery (a hint was given)
    fireEvent.click(screen.getByTestId("tutor-check-opt-1"));
    expect(screen.getByTestId("tutor-check-result").textContent).toContain("Right");
    expect(cb.onResolved).toHaveBeenCalledWith(true);
    expect(recordAttemptMock).not.toHaveBeenCalled();
  });

  it("TUTOR-FIX-1219: a row with no honest hint asks the tutor for ONE hint (the hint path), never a generic line", async () => {
    const cb = mount();
    await screen.findByTestId("tutor-check");
    fireEvent.click(screen.getByTestId("tutor-check-opt-2"));
    expect(cb.onAsk).toHaveBeenCalledWith(checkHintAsk("C"));
    expect(screen.getByTestId("tutor-check-hint").textContent).toBe(CHECK_TRY_AGAIN_COPY);
    expect(screen.queryByTestId("tutor-check-result")).toBeNull();
    expect(cb.onResolved).not.toHaveBeenCalled();
  });

  it("TUTOR-FIX-1219: after the tutor's hint (card kept), a wrong tap shows the answer straight away", async () => {
    const cb = mount({ keepId: "Q-NEW", excludeIds: ["Q-NEW"] });
    await screen.findByTestId("tutor-check");
    fireEvent.click(screen.getByTestId("tutor-check-opt-0"));
    expect(screen.getByTestId("tutor-check-result").textContent).toContain("The answer is B.");
    expect(cb.onAsk).not.toHaveBeenCalled();
  });

  it("a wrong tap after the hint: shows the key, never clears the fix, offers to explain", async () => {
    const cb = mount();
    await screen.findByTestId("tutor-check");
    fireEvent.click(screen.getByTestId("tutor-check-opt-0"));
    expect(screen.queryByTestId("tutor-check-result")).toBeNull();
    cb.onAsk.mockClear();
    fireEvent.click(screen.getByTestId("tutor-check-opt-2"));
    expect(screen.getByTestId("tutor-check-result").textContent).toContain("The answer is B.");
    // the explanation is shown with the answer
    expect(screen.getByTestId("tutor-check-result").textContent).toContain("Resistance is measured in ohm.");
    expect(cb.onResolved).toHaveBeenCalledWith(false);
    expect(track).not.toHaveBeenCalledWith("tutor_check_correct", expect.anything());
    expect(readClearedFixes("u1")).toEqual({});
    fireEvent.click(screen.getByTestId("tutor-check-explain"));
    expect(cb.onAsk).toHaveBeenCalledWith(expect.stringContaining("Why is the answer B?"));
  });

  it("never offers the question the thread is about", async () => {
    const cb = mount({ anchorId: "Q-NEW" });
    await waitFor(() => expect(cb.onResolved).toHaveBeenCalledWith(null));
    expect(screen.queryByTestId("tutor-check")).toBeNull();
  });

  it("with no honest question it renders nothing and reports null", async () => {
    bank.rows = [];
    const cb = mount();
    await waitFor(() => expect(cb.onResolved).toHaveBeenCalledWith(null));
    expect(screen.queryByTestId("tutor-check")).toBeNull();
    expect(track).not.toHaveBeenCalled();
  });
});

describe("TutorNextFix", () => {
  const item = (key: string, done = false) => ({
    key,
    line: `Light — concept gap, 1 mark (${key})`,
    path: `/tutor/10/Science/light?fix=${key}`,
    done,
  });
  it("offers the next undone lost mark, never the current one", () => {
    fix.state = { access: "open", uid: "u1", items: [item("m1"), item("m2"), item("m3", true)] };
    render(
      <MemoryRouter>
        <TutorNextFix fixKey="m1" />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("tutor-next-fix-go").getAttribute("href")).toBe("/tutor/10/Science/light?fix=m2");
  });
  it("renders nothing when there is no next one", () => {
    fix.state = { access: "open", uid: "u1", items: [item("m1")] };
    const { container } = render(
      <MemoryRouter>
        <TutorNextFix fixKey="m1" />
      </MemoryRouter>,
    );
    expect(container.innerHTML).toBe("");
  });
});
