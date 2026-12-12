/**
 * GRADING-JOBS-1 J2 — rows land one by one (contract v1.0 §4): a `final: true` row is a mark, a
 * `final: false` row is PROVISIONAL and shows NO mark; an interruption (§6) keeps the marked rows
 * and offers "Grade the remaining N".
 *
 * MUTATION M2 (render final:false as marks) turns "a provisional row shows no mark" RED.
 *
 * Scoped run:
 *   pnpm exec vitest run src/components/grading/GradingJobRows.test.tsx
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import GradingJobRows from "./GradingJobRows";
import { GradingJobInterruptedError, type GradingJobRow } from "../../ai/gradingJobs";

afterEach(cleanup);

const row = (index: number, final: boolean, marksAwarded: number, extra: Partial<GradingJobRow> = {}): GradingJobRow =>
  ({
    index,
    final,
    qNumber: index + 1,
    totalMarks: 3,
    marksAwarded,
    percentage: 0,
    couldNotRead: false,
    annotatedSteps: [],
    ...extra,
  }) as GradingJobRow;

describe("GradingJobRows — provisional vs final", () => {
  it("renders nothing with no job", () => {
    const { container } = render(<GradingJobRows />);
    expect(container.textContent).toBe("");
  });

  it("a final row shows its mark; a provisional row shows NO mark, labelled Provisional", () => {
    render(
      <GradingJobRows
        progress={{ state: "running", total: 3, done: 2, rows: [row(0, true, 2), row(1, false, 1)] }}
      />,
    );
    expect(screen.getByText("Checked 2 of 3")).toBeTruthy();
    const items = screen.getAllByRole("listitem");
    expect(items[0].textContent).toContain("2 / 3");
    expect(items[0].getAttribute("data-final")).toBe("true");
    expect(items[1].getAttribute("data-final")).toBe("false");
    expect(items[1].textContent).toContain("Provisional");
    expect(items[1].textContent).not.toContain("1 / 3"); // M2
    expect(items[1].textContent).toContain("still checking");
  });

  it("a final not-graded row shows its honest reason, never a 0", () => {
    render(
      <GradingJobRows
        progress={{ state: "running", total: 1, done: 1, rows: [row(0, true, 0, { notGraded: "timeout", couldNotRead: true })] }}
      />,
    );
    const item = screen.getByRole("listitem");
    expect(item.textContent).not.toContain("0 / 3");
    expect(item.textContent).toContain("We couldn't grade this question this time");
  });
});

describe("GradingJobRows — interrupted (§6)", () => {
  const interrupted = () =>
    new GradingJobInterruptedError(
      [row(0, true, 3), row(1, true, 0, { notGraded: "interrupted" as never, couldNotRead: true }), row(2, true, 0, { notGraded: "interrupted" as never, couldNotRead: true })],
      "ws-1",
    );

  it("keeps the marked rows and offers 'Grade the remaining 2 questions'", () => {
    const onGradeRemaining = vi.fn();
    render(<GradingJobRows interrupted={interrupted()} onGradeRemaining={onGradeRemaining} />);
    expect(screen.getByText("The check was interrupted")).toBeTruthy();
    const items = screen.getAllByRole("listitem");
    expect(items[0].textContent).toContain("3 / 3");
    expect(items[1].textContent).toContain("Not graded — the check was interrupted");
    fireEvent.click(screen.getByRole("button", { name: "Grade the remaining 2 questions" }));
    expect(onGradeRemaining).toHaveBeenCalledTimes(1);
  });

  it("without the document (after a reload) it says how to grade the rest — no dead button", () => {
    render(<GradingJobRows interrupted={interrupted()} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Upload your answers again to grade the remaining 2.")).toBeTruthy();
  });
});

/**
 * GRADING-SO-FAR-1 — owner ruling 12 Dec 2026 17:53 IST: a running "So far" line counts ONLY
 * `final: true` AND graded rows. MUTATION M3 (count provisional rows) turns "provisional excluded" RED;
 * M4 (count not-graded / interrupted rows) turns those RED.
 */
describe("GradingJobRows — the So far line (GRADING-SO-FAR-1)", () => {
  const soFar = () => screen.queryByTestId("grading-job-so-far");

  it("is hidden until one answer is fully marked (only provisional rows so far)", () => {
    render(<GradingJobRows progress={{ state: "running", total: 3, done: 1, rows: [row(0, false, 2)] }} />);
    expect(soFar()).toBeNull();
  });

  it("is hidden with no rows yet", () => {
    render(<GradingJobRows progress={{ state: "queued", total: 3, done: 0, rows: [] }} />);
    expect(soFar()).toBeNull();
  });

  it("sums final graded rows only; provisional and not-graded rows excluded; half marks kept", () => {
    render(
      <GradingJobRows
        progress={{
          state: "running",
          total: 6,
          done: 5,
          rows: [
            row(0, true, 2.5),
            row(1, true, 3),
            row(2, false, 3), // provisional — excluded (M3)
            row(3, true, 0, { notGraded: "timeout", couldNotRead: true }), // not graded — excluded (M4)
            row(4, true, 0, { couldNotRead: true }), // could not read — excluded
          ],
        }}
      />,
    );
    expect(soFar()?.textContent).toBe("So far: 5.5 / 6 marks from 2 answers marked");
    expect(soFar()?.textContent).not.toMatch(/%/);
  });

  it("a graded 0 counts as a marked answer", () => {
    render(<GradingJobRows progress={{ state: "running", total: 2, done: 1, rows: [row(0, true, 0)] }} />);
    expect(soFar()?.textContent).toBe("So far: 0 / 3 marks from 1 answer marked");
  });

  it("the plain wording drops the out-of", () => {
    render(<GradingJobRows soFarStyle="plain" progress={{ state: "running", total: 3, done: 2, rows: [row(0, true, 2), row(1, true, 1.5)] }} />);
    expect(soFar()?.textContent).toBe("So far: 3.5 marks from 2 answers marked");
  });

  it("on an interruption it stays for the marked rows; interrupted rows are excluded (M4)", () => {
    const err = new GradingJobInterruptedError(
      [row(0, true, 3), row(1, true, 1.5), row(2, true, 0, { notGraded: "interrupted" as never, couldNotRead: true })],
      "ws-1",
    );
    render(<GradingJobRows interrupted={err} />);
    expect(soFar()?.textContent).toBe("So far: 4.5 / 6 marks from 2 answers marked");
  });
});

/** GRADING-SO-FAR-1 — owner ruling 12 Dec 2026 18:07 IST: the expectation and leave-page lines. */
describe("GradingJobRows — expectation and leave-page lines", () => {
  const running = { state: "running" as const, total: 3, done: 2, rows: [row(0, true, 2), row(1, false, 1)] };
  const expectEl = () => screen.queryByTestId("grading-job-expect");
  const leaveEl = () => screen.queryByTestId("grading-job-leave");

  it("all three lines while running: expectation, leave-page (saved to account), So far", () => {
    render(<GradingJobRows progress={running} expectation="full-mock" savedToAccount />);
    expect(expectEl()?.textContent).toBe("Most full papers are marked in 2–4 minutes; a long one can take up to 8. You'll see each answer's marks as they come in.");
    expect(leaveEl()?.textContent).toBe("You can close this page — your results will be saved and waiting for you.");
    expect(screen.getByTestId("grading-job-so-far").textContent).toBe("So far: 2 / 3 marks from 1 answer marked");
  });

  it("the expectation shows before any answer is marked", () => {
    render(<GradingJobRows progress={{ state: "running", total: 3, done: 0, rows: [] }} expectation="short" />);
    expect(expectEl()?.textContent).toBe("This usually takes about a minute. You'll see each answer's marks as they come in.");
    expect(screen.queryByTestId("grading-job-so-far")).toBeNull();
  });

  it("no leave-page line unless the job saves to the account", () => {
    render(<GradingJobRows progress={running} expectation="short" />);
    expect(leaveEl()).toBeNull();
  });

  it("no expectation prop → no expectation line", () => {
    render(<GradingJobRows progress={running} savedToAccount />);
    expect(expectEl()).toBeNull();
  });

  it("after an interruption neither line shows (the job is over); So far stays", () => {
    const err = new GradingJobInterruptedError([row(0, true, 3), row(1, true, 0, { notGraded: "interrupted" as never, couldNotRead: true })], "ws-1");
    render(<GradingJobRows interrupted={err} expectation="full-mock" savedToAccount />);
    expect(expectEl()).toBeNull();
    expect(leaveEl()).toBeNull();
    expect(screen.getByTestId("grading-job-so-far").textContent).toBe("So far: 3 / 3 marks from 1 answer marked");
  });
});

/** Review of #2100 (N3, N4): "Checked N of M" heading; ONE live summary node (heading + So far), rows outside it. */
describe("GradingJobRows — heading and live region (review N3/N4)", () => {
  it("the heading counts rows checked, so it never reads as 'marked' when some are unreadable", () => {
    render(
      <GradingJobRows
        progress={{ state: "running", total: 4, done: 3, rows: [row(0, true, 2), row(1, true, 0, { couldNotRead: true }), row(2, true, 1)] }}
      />,
    );
    expect(screen.getByText("Checked 3 of 4")).toBeTruthy();
    expect(screen.queryByText(/Marked \d+ of/)).toBeNull();
    expect(screen.getByTestId("grading-job-so-far").textContent).toBe("So far: 3 / 6 marks from 2 answers marked");
  });

  it("aria-live is on the summary only (heading + So far, atomic); the rows are outside it", () => {
    render(<GradingJobRows progress={{ state: "running", total: 3, done: 2, rows: [row(0, true, 2), row(1, false, 1)] }} expectation="short" savedToAccount />);
    const section = screen.getByTestId("grading-job-rows");
    expect(section.getAttribute("aria-live")).toBeNull();
    const live = section.querySelectorAll("[aria-live]");
    expect(live.length).toBe(1);
    const summary = screen.getByTestId("grading-job-summary");
    expect(summary.getAttribute("aria-live")).toBe("polite");
    expect(summary.getAttribute("aria-atomic")).toBe("true");
    expect(summary.textContent).toContain("Checked 2 of 3");
    expect(summary.contains(screen.getByTestId("grading-job-so-far"))).toBe(true);
    for (const li of screen.getAllByRole("listitem")) expect(summary.contains(li)).toBe(false);
    expect(summary.contains(screen.getByTestId("grading-job-expect"))).toBe(false);
  });
});
