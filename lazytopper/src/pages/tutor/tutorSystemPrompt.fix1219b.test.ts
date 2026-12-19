// TUTOR-FIX-1219b — live 19 Dec on production: "You lost 7 marks ... 2.5 careless, 2.5 exam technique, 0.5 concept gap"
// (= 5.5). Every split the tutor is handed now sums to the total it is told, in code. Plus the prompt lines of 2 and 5.
import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { buildTutorSystemPrompt, splitParts } = require("../../../server/prompts/tutorSystemPrompt.cjs");

const sum = (parts: Array<[string, number]>) => Math.round(parts.reduce((s, [, v]) => s + v, 0) * 10) / 10;
const build = (chapter: Record<string, unknown>) =>
  buildTutorSystemPrompt({
    topicLabel: "Trigonometry",
    subject: "maths",
    brief: { hasData: true, windowLabel: "last 30 days", chapter: { name: "Trigonometry", ...chapter } },
    nowMs: 1796000000000, // a fixed instant: this test never reads the clock
  }) as string;

describe("(3) every split sums to the total the student is told", () => {
  it.each<[Record<string, number>, number | null, number]>([
    [{ knowledge: 0.5, careless: 2.5, examTechnique: 2.5 }, 7, 7], // the live case: the 1.5 shortfall is named
    [{ knowledge: 0.5, careless: 2.5, examTechnique: 2.5, unrecorded: 1.5 }, 7, 7],
    [{ knowledge: 0.5, careless: 2.5, examTechnique: 2.5, notAttempted: 3 }, 7, 8.5],
    [{ careless: 1.25, examTechnique: 0.35 }, null, 1.7], // parts are rounded first (1.3 + 0.4), so the shown parts sum
  ])("byGroup %j, chapter %s -> parts sum to %s", (byGroup, ch, total) => {
    const out = splitParts(byGroup, ch);
    expect(out.total).toBe(total);
    expect(sum(out.parts)).toBe(out.total);
  });

  it("the live brief: the whole-split line names the missing 1.5 and totals exactly 7", () => {
    const p = build({ marksLost: 7, byGroup: { knowledge: 0.5, careless: 2.5, examTechnique: 2.5 } });
    expect(p).toContain(
      "- The WHOLE split, every part (together exactly 7 marks): knowledge gap 0.5, careless slips 2.5, exam technique 2.5, not covered by any recorded group 1.5.",
    );
    expect(p).toContain("- 1.5 marks: part of this chapter's total that no recorded group covers");
  });

  // Review of #2169: one source of truth — every number the brief shows agrees with the whole-split line.
  it.each<[Record<string, number>, number]>([
    [{ knowledge: 0.5, careless: 2.5, examTechnique: 2.5 }, 7],
    [{ knowledge: 0.5, careless: 2.5, examTechnique: 2.5, unrecorded: 1.5 }, 7],
    [{ knowledge: 2, careless: 1, notAttempted: 1, unrecorded: 0.5 }, 6],
    [{ careless: 3, examTechnique: 1 }, 4],
  ])("brief numbers agree: byGroup %j, chapter %s", (byGroup, marksLost) => {
    const p = build({ marksLost, byGroup });
    const whole = /- The WHOLE split, every part \(together exactly ([\d.]+) marks?[^)]*\)?\)?: ([^\n]*?)\. When you tell/.exec(p);
    expect(whole).not.toBeNull();
    const parts = Object.fromEntries(
      whole![2].split(", ").map((x) => { const m = /^(.*) ([\d.]+)$/.exec(x)!; return [m[1], Number(m[2])]; }),
    );
    // the whole line sums to its stated total
    expect(Math.round(Object.values(parts).reduce((a, b) => a + b, 0) * 10) / 10).toBe(Number(whole![1]));
    // the recorded-types line uses the same numbers
    const rec = /- Recorded mistake types for these chapter marks: ([^\n]*)\./.exec(p)!;
    const LABEL: Record<string, string> = {
      "concept/knowledge gaps": "knowledge gap", "careless slips": "careless slips",
      "exam technique (presentation, steps, units)": "exam technique", "not attempted": "not attempted",
    };
    for (const m of rec[1].matchAll(/(.+?) ([\d.]+)(?:, |$)/g)) {
      expect(parts[LABEL[m[1]]], m[0]).toBe(Number(m[2]));
    }
    // the unrecorded and shortfall lines too
    const un = /- ([\d.]+) marks?: no mistake type recorded/.exec(p);
    if (un) expect(parts["no mistake type recorded"]).toBe(Number(un[1]));
    const sf = /- ([\d.]+) marks?: part of this chapter's total that no recorded group covers/.exec(p);
    if (sf) expect(parts["not covered by any recorded group"]).toBe(Number(sf[1]));
    // the buckets are never changed from what was sent
    expect(parts["knowledge gap"] ?? 0).toBe(byGroup.knowledge ?? 0);
    expect(parts["no mistake type recorded"] ?? 0).toBe(byGroup.unrecorded ?? 0);
  });

  it("a concept row's 'of which' parts also add up to its total", () => {
    const p = build({
      concepts: [{ name: "Heights and distances", marksLost: 7, attempts: 4, knowledgeGapMarks: 0.5, carelessMarks: 2.5, examTechniqueMarks: 2.5 }],
    });
    expect(p).toContain(
      "Heights and distances (7 marks lost IN TOTAL, of which open concept gap 0.5, careless 2.5, exam technique 2.5, not covered by any recorded group 1.5 (these add up to 7)",
    );
  });
});

describe("prompt lines (2) no invented step marks, (5) no fake NCERT quotes", () => {
  const p = build({});
  it("(2) a mark figure on a step only when the question states its marks, summing to it", () => {
    expect(p).toContain("Put a mark figure on a step only when the question states its marks, and then the step marks add up to exactly that total.");
    expect(p).not.toContain("half- and one-mark steps");
    expect(p).not.toContain("naming where the marks sit");
  });
  it("(5) never quotes words as NCERT's exact wording", () => {
    expect(p).toContain("never put words in quotes as NCERT's exact wording or definition");
    expect(p).not.toContain("this is the wording CBSE wants");
  });
});
