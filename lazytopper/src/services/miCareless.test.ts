/**
 * MI-CARELESS-1 — careless marks (Me's easy-marks card) and a chapter's gap type are read from
 * the entry's own v2 marks (`marksLostByType`), falling back to the step deductions ONLY for a
 * count-only legacy entry. Read side only: grading, the objective clamp and every mark are
 * untouched.
 *
 * Why: the per-step deductions UNDER-state a v2 loss —
 *   - a wrong MCQ / 1-mark answer WITH working, typed by the grader: the objective clamp keeps
 *     the step's type but strips its marks (0), while the 1 mark lost is typed in the v2 split
 *     (owner rule, 23 Oct: it belongs under its category; the score never changes);
 *   - a consequential slip: inherited marks are typed only in the v2 split;
 *   - departure-zeroed work: the typed step carries 0.
 * So Me's "Take these marks back" card (shown only when careless marks > 0) could stay hidden,
 * breaking the Act leg of the loop for careless mistakes, and a concept-gap chapter lost its tag.
 */
import { describe, it, expect } from "vitest";
import { summarizeCareless } from "./mistakeInsightsService";
import { buildChapters } from "./meHomeSummary";
import { mistakeLossByGroup } from "./progressReadModel";
import type { MistakeLogEntry } from "./mistakeLogService";
import type { RungTrend } from "./progressStore";
import { zeroMarksLost, type MarksLostByType } from "../lib/mistakeDisplay";

let n = 0;
function entry(v2: Partial<MarksLostByType> | null, steps: Array<[string, number]>, topic = "Real Numbers"): MistakeLogEntry {
  n += 1;
  const m = v2 ? { ...zeroMarksLost(), ...v2 } : null;
  const counts = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 } as Record<string, number>;
  for (const [t] of steps) if (t in counts) counts[t] += 1;
  return {
    id: `e${n}`,
    timestamp: "2026-10-20T06:00:00.000Z",
    questionText: `q${n}`,
    topic,
    subject: "Maths",
    totalMarks: 3,
    marksLost: m ? Object.values(m).reduce((s, v) => s + v, 0) : steps.reduce((s, [, d]) => s + d, 0),
    mistakeCounts: counts,
    stepDetails: steps.map(([mistakeType, marksDeducted], i) => ({ stepNumber: i + 1, mistakeType, marksDeducted })),
    ...(m ? { marksLostByType: m, marksLostByTypeVersion: 1 } : {}),
  } as unknown as MistakeLogEntry;
}

describe("easy marks (summarizeCareless) — the entry's own marks, the SAME rule as Me's hero split", () => {
  it("★ a wrong MCQ WITH working, typed silly: the step is clamped to 0, the 1 mark still counts as careless", () => {
    const s = summarizeCareless([entry({ silly: 1 }, [["silly", 0]])]);
    expect(s.marksLost).toBe(1);
    // The card's own condition (MeProgressPage: careless.hasData && careless.marksLost > 0).
    expect(s.hasData && s.marksLost > 0).toBe(true);
  });

  it("★ a consequential slip: one step deducts 1, the v2 split types 3 → 3 careless marks", () => {
    expect(summarizeCareless([entry({ calculation: 3 }, [["calculation", 1]])]).marksLost).toBe(3);
  });

  it("★ departure-zeroed slips (typed steps carrying 0) still count by their v2 marks", () => {
    expect(summarizeCareless([entry({ silly: 1, calculation: 2 }, [["silly", 0], ["calculation", 0]])]).marksLost).toBe(3);
  });

  it("★ equals Me's hero 'careless' figure for the same entries (one rule, two readers)", () => {
    const entries = [
      entry({ silly: 1 }, [["silly", 0]]),
      entry({ calculation: 3 }, [["calculation", 1]]),
      entry({ conceptual: 2, untyped: 1 }, [["conceptual", 2]]),
      entry({ presentation: 1, unattempted: 1 }, [["presentation", 1]]),
    ];
    expect(summarizeCareless(entries).marksLost).toBe(mistakeLossByGroup(entries).careless);
    expect(summarizeCareless(entries).marksLost).toBe(4);
  });

  it("CONTROL — not-careless losses never count: concept, presentation, not attempted, reason not recorded", () => {
    expect(summarizeCareless([entry({ conceptual: 2, presentation: 1, unattempted: 1, untyped: 1 }, [["conceptual", 2], ["presentation", 1]])]).marksLost).toBe(0);
  });

  it("CONTROL — a count-only LEGACY entry keeps today's rule: its careless step deductions, as stored", () => {
    expect(summarizeCareless([entry(null, [["calculation", 1.5], ["silly", 0.5], ["conceptual", 2]])]).marksLost).toBe(2);
  });

  // MI-CARELESS-1 review — the LEGACY step path follows the split's rule exactly (mistakeLossByGroup).
  it("★ legacy: a step type in another case ('Silly', ' Calculation ') is still careless — as in Me's split", () => {
    const entries = [entry(null, [["Silly", 1], [" Calculation ", 0.5]])];
    expect(summarizeCareless(entries).marksLost).toBe(1.5);
    expect(summarizeCareless(entries).marksLost).toBe(mistakeLossByGroup(entries).careless);
  });

  it("★ legacy: a negative or non-numeric deduction never subtracts or counts — as in Me's split", () => {
    const entries = [entry(null, [["silly", -2], ["calculation", Number.NaN], ["silly", 1]])];
    expect(summarizeCareless(entries).marksLost).toBe(1);
    expect(summarizeCareless(entries).marksLost).toBe(mistakeLossByGroup(entries).careless);
  });

  it("★ an entry without mistakeCounts still counts its MARKS (as in Me's split) — and adds no count", () => {
    const bare = { ...entry({ silly: 1 }, [["silly", 0]]) } as unknown as Record<string, unknown>;
    delete bare.mistakeCounts;
    const entries = [bare as unknown as MistakeLogEntry];
    const s = summarizeCareless(entries);
    expect(s.marksLost).toBe(1);
    expect(s.marksLost).toBe(mistakeLossByGroup(entries).careless);
    expect(s.count).toBe(0);
  });

  it("CONTROL — the counts are unchanged (they come from mistakeCounts, never from marks)", () => {
    const s = summarizeCareless([entry({ silly: 1 }, [["silly", 0]]), entry({ calculation: 3 }, [["calculation", 1]])]);
    expect({ calculationCount: s.calculationCount, sillyCount: s.sillyCount, count: s.count }).toEqual({ calculationCount: 1, sillyCount: 1, count: 2 });
  });
});

describe("a chapter's gap type (buildChapters) — MI-FIX-1: the ONE weak-area rule over the rung", () => {
  // Owner rulings 13 Dec 2026 (R1-R3): ONLY open knowledge-gap marks tag a chapter. The rung carries
  // the attempted loss by group (progressStore / miLossLedger — the grade's v2 marks, else the
  // mistake-log entry's, as stored); the log entries passed here no longer decide the tag.
  const rung = (g: Partial<RungTrend>): RungTrend[] => [{
    key: "real-numbers", label: "Real Numbers", before: 50, now: 50, delta: 0, sampleBefore: 3, sampleNow: 3, spanDays: 5,
    marksScored: 5, marksAvailable: 10, ...g,
  }];
  const gapOf = (g: Partial<RungTrend>) => buildChapters(rung(g), "Maths", { "real-numbers": [entry({ calculation: 3 }, [["calculation", 3]])] })[0];
  const full = { marksKnowledge: 0, marksTechnique: 0, marksCareless: 0, marksUnrecorded: 0, marksKnowledgeWonBack: 0 };

  it.each([
    ["only careless (calculation + silly) marks", { ...full, marksCareless: 5 }, null, 0],
    ["only exam-technique (presentation) marks", { ...full, marksTechnique: 5 }, null, 0],
    ["only unrecorded marks (a wrong tap, no reason given)", { ...full, marksUnrecorded: 5 }, null, 0],
    ["knowledge gap, even when careless marks outweigh it (R3)", { ...full, marksKnowledge: 2, marksCareless: 3 }, "conceptual", 2],
    ["knowledge gap partly won back (R5)", { ...full, marksKnowledge: 4, marksKnowledgeWonBack: 3, marksCareless: 1 }, "conceptual", 1],
    ["knowledge gap fully won back (R5)", { ...full, marksKnowledge: 4, marksKnowledgeWonBack: 4, marksCareless: 1 }, null, 0],
    ["a rung with no by-group figure (not built by the cloud read): names nothing", {}, null, 0],
  ] as const)("%s", (_name, g, tag, weak) => {
    const c = gapOf(g as Partial<RungTrend>);
    expect(c.gapType).toBe(tag);
    expect(c.weakMarks).toBe(weak);
    expect(c.lost).toBe(5); // Me's "marks on the table" figure is unchanged — only the tag reads the rule
  });
});
