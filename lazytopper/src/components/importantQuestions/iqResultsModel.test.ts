// IQ-RESULTS-2 - the "My results" model: per-chapter summary (built only from saved checks and this
// device's older attempts), the scorecard record and the graded sheet's name.
import { describe, expect, it } from "vitest";
import type { IqCheckRecord, IqOlderRow } from "../../services/importantQuestionsResults";
import {
  IQ_NO_CHAPTER,
  checkedLine,
  iqCardSubtitle,
  iqScorecardRecord,
  iqSheetName,
  marksPair,
  summariseIqChapters,
  topLossLine,
} from "./iqResultsModel";

type Lost = Partial<Record<"conceptual" | "calculation" | "silly" | "presentation" | "unattempted" | "untyped", number>>;

function check(id: string, topic: string, awarded: number, total: number, at: number, lost?: Lost): IqCheckRecord {
  const result = {
    qNumber: 1, couldNotRead: false, ok: true, totalMarks: total, marksAwarded: awarded, percentage: 0,
    annotatedSteps: [], mistakeSummary: { conceptual: 1, calculation: 0, silly: 0, presentation: 0 }, teacherNote: "",
    ...(lost
      ? { marksLostByType: { conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, ...lost } }
      : {}),
  };
  return {
    id, questionId: `q-${id}`, questionText: `Question ${id}`, subject: "maths", topic, marksAwarded: awarded, marksTotal: total,
    gradedAt: at, attemptId: `a-${id}`, v: 1,
    response: {
      ok: true, results: [result], totalQuestions: 1, gradedCount: 1, pendingCount: 0,
      gradedMarksAwarded: awarded, gradedMarksTotal: total, worksheetTotalMarks: total,
    },
  } as unknown as IqCheckRecord;
}
const older = (q: string, a: number, t: number, at: number): IqOlderRow => ({ attemptId: `o-${q}`, questionId: q, marksAwarded: a, marksTotal: t, at });

describe("summariseIqChapters", () => {
  it("one card per chapter: questions checked, marks summed, newest-active first", () => {
    const out = summariseIqChapters(
      [check("1", "Real Numbers", 2, 3, 100), check("2", "Polynomials", 5, 5, 300), check("3", "Real Numbers", 1.5, 3, 200)],
      [],
      () => null,
    );
    expect(out.map((c) => c.chapter)).toEqual(["Polynomials", "Real Numbers"]);
    const rn = out[1];
    expect(rn.checkedCount).toBe(2);
    expect(rn.savedCount).toBe(2);
    expect(rn.olderCount).toBe(0);
    expect(marksPair(rn.marksAwarded, rn.marksTotal)).toBe("3.5/6");
    expect(rn.latestAt).toBe(200);
  });

  it("the mistake type that cost the most marks comes ONLY from grades that carry the per-type split", () => {
    const withSplit = summariseIqChapters(
      [check("1", "Real Numbers", 1, 3, 1, { presentation: 1.5, calculation: 0.5 }), check("2", "Real Numbers", 2, 3, 2, { presentation: 0.5, calculation: 0.5 })],
      [],
      () => null,
    );
    expect(withSplit[0].topLoss).toEqual({ types: ["presentation"], marks: 2 });
    expect(topLossLine(withSplit[0].topLoss!)).toBe("Most marks lost to Presentation");

    // Counts only (an older grade): no line - never a guess from counts.
    const countsOnly = summariseIqChapters([check("3", "Real Numbers", 1, 3, 3)], [], () => null);
    expect(countsOnly[0].topLoss).toBeNull();

    // Full marks with a split: nothing typed was lost -> no line.
    const clean = summariseIqChapters([check("4", "Real Numbers", 3, 3, 4, {})], [], () => null);
    expect(clean[0].topLoss).toBeNull();

    // Only "reason not recorded" lost: never named as a type.
    const untyped = summariseIqChapters([check("5", "Real Numbers", 2, 3, 5, { untyped: 1 })], [], () => null);
    expect(untyped[0].topLoss).toBeNull();
  });

  it("ties are named together", () => {
    const out = summariseIqChapters([check("1", "Light", 1, 3, 1, { conceptual: 1, calculation: 1 })], [], () => null);
    expect(out[0].topLoss?.types).toEqual(["conceptual", "calculation"]);
    expect(topLossLine(out[0].topLoss!)).toBe("Most marks lost to Concept gap and Calculation slip");
  });

  it("older checks count toward marks only, under the page's chapter; one the page cannot place is left out", () => {
    const out = summariseIqChapters(
      [check("1", "Real Numbers", 2, 3, 100)],
      [older("q-old-1", 1, 3, 50), older("q-old-2", 2, 2, 400), older("q-unknown", 1, 1, 60)],
      (id) => ({ "q-old-1": "Real Numbers", "q-old-2": "Triangles" } as Record<string, string>)[id] ?? null,
    );
    expect(out.map((c) => c.chapter)).toEqual(["Triangles", "Real Numbers"]);
    const rn = out.find((c) => c.chapter === "Real Numbers")!;
    expect(rn.checkedCount).toBe(2);
    expect(rn.olderCount).toBe(1);
    expect(marksPair(rn.marksAwarded, rn.marksTotal)).toBe("3/6");
    const tri = out.find((c) => c.chapter === "Triangles")!;
    expect(tri.savedCount).toBe(0);
    expect(tri.topLoss).toBeNull();
  });

  it("nothing saved -> no chapters; a check without a chapter gets an honest name", () => {
    expect(summariseIqChapters([], [], () => null)).toEqual([]);
    expect(summariseIqChapters([check("1", "  ", 1, 2, 1)], [], () => null)[0].chapter).toBe(IQ_NO_CHAPTER);
  });

  it("copy helpers", () => {
    expect(checkedLine(1)).toBe("1 question checked");
    expect(checkedLine(3)).toBe("3 questions checked");
  });
});

describe("iqScorecardRecord / iqSheetName", () => {
  it("the Answer Checker's stored-card record from the saved grade: same marks, the check's date, no provenance claim", () => {
    const r = check("IQ-M-1A2B3C4D", "Real Numbers", 2, 3, 1_700_000_000_000);
    const rec = iqScorecardRecord(r);
    expect(rec.id).toBe("IQ-M-1A2B3C4D");
    expect(rec.surface).toBe("check-improve");
    expect(rec.marksAwarded).toBe(2);
    expect(rec.marksTotal).toBe(3);
    expect(rec.gradedAt).toBe(1_700_000_000_000);
    expect(rec.status).toBe("graded");
    expect(rec.fourType).toEqual({ conceptual: 1, calculation: 0, silly: 0, presentation: 0 });
    expect(rec.title).toBe("Question IQ-M-1A2B3C4D");
    expect("topicSource" in rec).toBe(false);
  });

  it("the graded sheet is named by its chapter", () => {
    expect(iqSheetName({ topic: "Real Numbers" })).toBe("Real Numbers · Important question");
    expect(iqSheetName({ topic: "" })).toBe("Important question");
  });

  it("IQ-RESULTS-3: the opened card's line is in the student's words, never the internal id", () => {
    expect(iqCardSubtitle({ topic: "Real Numbers", marksTotal: 2 }, "9 Dec 2026")).toBe("Real Numbers · Important question · 2 marks · graded 9 Dec 2026");
    expect(iqCardSubtitle({ topic: "", marksTotal: 1 }, "")).toBe("Important question · 1 mark");
  });
});
