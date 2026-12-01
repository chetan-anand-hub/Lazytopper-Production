/**
 * PDF-FEEDBACK-1 - ResultsScorecard's two additive slots: `pdfProgress` (the busy download button's "page X of N") and `pdfError`
 * (the honest "couldn't make the PDF" line under the actions). Absent -> the card is unchanged.
 */
import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { PDF_EXPORT_FAILED_LINE } from "../worksheet/pdfExportStatus";
import ResultsScorecard from "./ResultsScorecard";
import type { ScorecardVariant } from "./scorecardVariants";

afterEach(() => cleanup());

describe("ResultsScorecard - PDF-FEEDBACK-1 slots", () => {
  const variant = (busy: boolean): ScorecardVariant =>
    ({
      surface: "worksheet",
      title: "Real Numbers",
      code: "WS-M-RN-01",
      score: { kind: "marks", awarded: 3, total: 5 },
      actions: [{ label: "Download graded sheet (PDF)", tone: "primary", onClick: () => {}, busy, busyLabel: "Preparing PDF…" }],
    }) as unknown as ScorecardVariant;
  const show = (v: ScorecardVariant, extra: Record<string, unknown> = {}) =>
    render(
      <MemoryRouter>
        <ResultsScorecard variant={v} onClose={() => {}} {...extra} />
      </MemoryRouter>,
    );

  it("absent -> unchanged: the busy button keeps its own label and no error line renders", () => {
    show(variant(true));
    expect(screen.getByRole("button", { name: "Preparing PDF…" })).toBeTruthy();
    expect(screen.queryByTestId("scorecard-pdf-error")).toBeNull();
  });

  it("pdfProgress replaces the busy label of the busy action only", () => {
    show(variant(true), { pdfProgress: "Making your PDF… page 2 of 7" });
    const b = screen.getByRole("button", { name: "Making your PDF… page 2 of 7" }) as HTMLButtonElement;
    expect(b.disabled).toBe(true);
  });

  it("pdfProgress does not touch an idle action", () => {
    show(variant(false), { pdfProgress: "Making your PDF… page 2 of 7" });
    expect(screen.getByRole("button", { name: "Download graded sheet (PDF)" })).toBeTruthy();
  });

  it("pdfError renders the honest line as an alert", () => {
    show(variant(false), { pdfError: PDF_EXPORT_FAILED_LINE });
    const a = screen.getByTestId("scorecard-pdf-error");
    expect(a.getAttribute("role")).toBe("alert");
    expect(a.textContent).toBe(PDF_EXPORT_FAILED_LINE);
  });
});
