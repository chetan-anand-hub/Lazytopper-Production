/**
 * GRADING-SO-FAR-1 — the sum behind the "So far" line (owner ruling 12 Dec 2026 17:53 IST).
 *   pnpm exec vitest run src/components/grading/soFarMarks.test.ts
 */
import { describe, it, expect } from "vitest";
import { fmtMarks, soFarLine, soFarMarks } from "./soFarMarks";
import type { GradingJobRow } from "../../ai/gradingJobs";

const row = (index: number, final: boolean, marksAwarded: number, totalMarks = 3, extra: Partial<GradingJobRow> = {}): GradingJobRow =>
  ({ index, final, qNumber: index + 1, totalMarks, marksAwarded, percentage: 0, couldNotRead: false, annotatedSteps: [], ...extra }) as GradingJobRow;

describe("soFarMarks", () => {
  it("none yet → 0 answers, line hidden", () => {
    expect(soFarMarks([])).toEqual({ awarded: 0, outOf: 0, answers: 0 });
    expect(soFarMarks(undefined).answers).toBe(0);
    expect(soFarLine(soFarMarks([]))).toBeNull();
    expect(soFarLine(soFarMarks([row(0, false, 3)]))).toBeNull();
  });

  it("excludes provisional rows", () => {
    expect(soFarMarks([row(0, true, 2), row(1, false, 3)])).toEqual({ awarded: 2, outOf: 3, answers: 1 });
  });

  it("excludes every not-graded kind", () => {
    const s = soFarMarks([
      row(0, true, 2),
      row(1, true, 0, 3, { notGraded: "unreadable" as never }),
      row(2, true, 0, 3, { notGraded: "withheld" as never }),
      row(3, true, 0, 3, { notGraded: "timeout" as never }),
      row(4, true, 0, 3, { notGraded: "error" as never }),
      row(5, true, 0, 3, { couldNotRead: true }),
      row(6, true, 0, 3, { answerMismatch: true }),
      row(7, true, 0, 1, { objectiveResolved: false }),
    ]);
    expect(s).toEqual({ awarded: 2, outOf: 3, answers: 1 });
  });

  it("excludes interrupted rows and keeps the marked ones", () => {
    const s = soFarMarks([row(0, true, 3), row(1, true, 0, 5, { notGraded: "interrupted" as never, couldNotRead: true }), row(2, true, 4, 5)]);
    expect(s).toEqual({ awarded: 7, outOf: 8, answers: 2 });
  });

  it("keeps half marks", () => {
    const s = soFarMarks([row(0, true, 2.5), row(1, true, 4.5, 5), row(2, true, 0.5, 2), row(3, true, 5, 5)]);
    expect(s).toEqual({ awarded: 12.5, outOf: 15, answers: 4 });
    expect(soFarLine(s)).toBe("So far: 12.5 / 15 marks from 4 answers marked");
    expect(soFarLine(s, "plain")).toBe("So far: 12.5 marks from 4 answers marked");
  });

  it("singular wording", () => {
    expect(soFarLine(soFarMarks([row(0, true, 1, 1)]))).toBe("So far: 1 / 1 mark from 1 answer marked");
    expect(soFarLine(soFarMarks([row(0, true, 1, 1)]), "plain")).toBe("So far: 1 mark from 1 answer marked");
  });

  it("fmtMarks matches the scorecard's half-mark display", () => {
    expect(fmtMarks(23)).toBe("23");
    expect(fmtMarks(12.5)).toBe("12.5");
    expect(fmtMarks(0)).toBe("0");
  });
});
