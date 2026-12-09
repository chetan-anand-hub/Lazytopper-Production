// FM-CUSTOM-1 - "Choose chapters" full-length papers: the draw filter, its byte-identity guarantee for the full-syllabus draw, the
// worksheet-id identity and the board-trend separation.
import { setImmediate as yieldToEventLoop } from "node:timers/promises";
import { describe, it, expect } from "vitest";
import "../../test/preloadBankChapters";
import { FM_BLUEPRINT, customSectionAvailability, drawFullMock, fullMockChapterWeights, type FMSubject } from "./fullMockBlueprint";
import {
  CUSTOM_CHAPTERS,
  MIN_CUSTOM_CHAPTERS,
  chaptersOfCode,
  customChapterCode,
  customPaperLabel,
  customPaperName,
  isCustomPaperName,
  customPaperOfWorksheetId,
  customWorksheetId,
  isCustomPaperRecord,
} from "../../lib/fullmock/customPaper";
import {
  CUSTOM_ESTIMATE_NOTE,
  CUSTOM_TREND_LEGEND,
  buildBoardScoreView,
  fullTestScores,
  isFullyGradedCustomPaper,
  isFullyGradedFullPaper,
} from "../../lib/fullmock/boardEstimate";
import { isFocusSetRecord } from "../../lib/testSeries/focusSetFlags";
import { seriesPaperKeyOfWorksheetId } from "../../lib/testSeries/testSeries";

const SEEDS = [0, 1, 42, 99991, 0xffffffff];
const base = (subject: FMSubject, seed: number) => ({ subject, worksheetId: "fm-pin", code: "FM-P", name: "p", seed, createdAt: "2026-01-01T00:00:00.000Z" });

describe("drawFullMock - no chapter filter = the full-syllabus draw, unchanged", () => {
  it.each(["Maths", "Science"] as const)("%s: `chapters` absent / undefined, `writtenAllowed` without chapters -> identical papers", async (subject) => {
    for (const seed of SEEDS) {
      await yieldToEventLoop();
      const plain = drawFullMock(base(subject, seed));
      expect(drawFullMock({ ...base(subject, seed), chapters: undefined })).toEqual(plain);
      // a written filter is ignored without chapters (it can never narrow a full-syllabus paper)
      expect(drawFullMock({ ...base(subject, seed), writtenAllowed: () => false })).toEqual(plain);
      expect(plain.custom).toBeUndefined();
      expect("custom" in plain).toBe(false);
      expect(plain.unitMarks.length).toBeGreaterThan(0);
    }
  });
});

function combos(list: readonly string[], k: number): string[][] {
  const out: string[][] = [];
  const pick = (start: number, acc: string[]) => {
    if (acc.length === k) return void out.push([...acc]);
    for (let i = start; i < list.length; i += 1) pick(i + 1, [...acc, list[i]]);
  };
  pick(0, []);
  return out;
}

describe("drawFullMock({ chapters }) - a custom paper", () => {
  it.each(["Maths", "Science"] as const)("%s: every 3-chapter combo is a full 80-mark A-E paper drawn ONLY from those chapters", async (subject) => {
    const all = combos(CUSTOM_CHAPTERS[subject], 3);
    expect(all.length).toBe(286);
    for (const [i, chapters] of all.entries()) {
      if (i % 10 === 0) await yieldToEventLoop();
      const d = drawFullMock({ ...base(subject, i * 7919), chapters });
      expect(d.totalMarks, chapters.join("+")).toBe(80);
      expect(d.blueprint.map((r) => r.actualCount)).toEqual(FM_BLUEPRINT.map((s) => s.targetCount));
      for (const q of d.paper.questions) expect(chapters).toContain(q.topicKey);
      expect(new Set(d.paper.questions.map((q) => q.id)).size).toBe(d.paper.questions.length);
      expect(d.custom!.shortSections).toEqual([]);
      expect(d.custom!.chapters.map((c) => c.slug)).toEqual(fullMockChapterWeights(subject).map((c) => c.slug).filter((s) => chapters.includes(s)));
      expect(d.custom!.chapters.reduce((s, c) => s + c.marks, 0)).toBe(80);
      expect(d.unitMarks).toEqual([]);
    }
  }, 240_000);

  it("is deterministic for a seed and moves with the seed", () => {
    const ch = ["polynomials", "triangles", "statistics", "probability"];
    const a = drawFullMock({ ...base("Maths", 5), chapters: ch });
    expect(drawFullMock({ ...base("Maths", 5), chapters: ch })).toEqual(a);
    const b = drawFullMock({ ...base("Maths", 6), chapters: ch });
    expect(b.paper.questions.map((q) => q.id)).not.toEqual(a.paper.questions.map((q) => q.id));
  });

  it("an unknown or other-subject chapter is dropped (the registry is the only source of chapters)", () => {
    const d = drawFullMock({ ...base("Maths", 3), chapters: ["polynomials", "triangles", "statistics", "electricity", "constructions"] });
    expect(new Set(d.paper.questions.map((q) => q.topicKey))).toEqual(new Set(["polynomials", "triangles", "statistics"]));
  });

  it("chapters that cannot fill a section: the section is SHORT and reported, never padded or filled from another chapter", () => {
    const ch = ["real-numbers", "circles", "probability"];
    const noLong = (q: { marks: number }) => q.marks !== 5; // pretend no long-answer row is verifiable
    const d = drawFullMock({ ...base("Maths", 9), chapters: ch, writtenAllowed: noLong });
    expect(d.blueprint.find((r) => r.section === "D")!.actualCount).toBe(0);
    expect(d.custom!.shortSections).toEqual([{ section: "D", available: 0, target: 4 }]);
    expect(d.totalMarks).toBe(60);
    for (const q of d.paper.questions) expect(ch).toContain(q.topicKey);
    const avail = customSectionAvailability("Maths", ch, noLong);
    expect(avail.find((s) => s.section === "D")).toMatchObject({ available: 0, target: 4 });
    expect(avail.filter((s) => s.section !== "D").every((s) => s.available >= s.target)).toBe(true);
  });

  it("writtenAllowed never restricts Section A (auto-scored in the browser, never sent to the server)", () => {
    const d = drawFullMock({ ...base("Science", 2), chapters: ["electricity", "life-processes", "heredity"], writtenAllowed: () => false });
    expect(d.blueprint.find((r) => r.section === "A")!.actualCount).toBe(20);
    expect(d.paper.questions.every((q) => q.section === "A")).toBe(true);
    expect(d.custom!.shortSections.map((s) => s.section)).toEqual(["B", "C", "D", "E"]);
  });
});

describe("custom paper identity (customPaper.ts)", () => {
  it("encodes 3..13 chapters as an ascending base-36 code and decodes it back", () => {
    expect(MIN_CUSTOM_CHAPTERS).toBe(3);
    expect(customChapterCode("Maths", ["triangles", "real-numbers", "probability", "polynomials"])).toBe("016c");
    expect(chaptersOfCode("Maths", "016c")).toEqual(["real-numbers", "polynomials", "triangles", "probability"]);
    expect(customChapterCode("Maths", ["real-numbers", "polynomials"])).toBeNull(); // < 3
    expect(customChapterCode("Maths", ["real-numbers", "polynomials", "electricity"])).toBeNull(); // other subject
    expect(customChapterCode("Science", [...CUSTOM_CHAPTERS.Science])).toBe("0123456789abc");
    for (const bad of ["01", "021", "0011", "0d1", "ABC", "", null]) expect(chaptersOfCode("Maths", bad)).toBeNull();
  });

  it("a custom worksheet id is fm-cu1-<m|s>-<code>--<tail>; never a series paper or a focus set", () => {
    const id = customWorksheetId("Science", ["electricity", "heredity", "life-processes"], "fm-mz1abc-7f3a9c")!;
    expect(id).toBe("fm-cu1-s-47a--mz1abc-7f3a9c");
    expect(customPaperOfWorksheetId(id)).toEqual({ subject: "Science", chapters: ["life-processes", "heredity", "electricity"], code: "47a" });
    expect(isCustomPaperRecord({ worksheetId: id })).toBe(true);
    expect(isFocusSetRecord({ worksheetId: id })).toBe(false);
    expect(seriesPaperKeyOfWorksheetId(id)).toBeNull();
    for (const other of ["fm-mz1abc-7f3a9c", "fm-ts1-m1--mz1abc", "fm-tsfs-mla1--x", "fm-cu1-m-01--x", "fm-cu1-x-012--x", "fm-cu1-m-012--", "", undefined]) {
      expect(isCustomPaperRecord({ worksheetId: other })).toBe(false);
    }
    expect(customPaperLabel(4)).toBe("Custom: 4 chapters");
    expect(customPaperName("Maths", 2, 4)).toBe("Maths · Custom #2 · 4 chapters");
    expect(isCustomPaperName("Maths · Custom #2 · 4 chapters")).toBe(true);
    expect(isCustomPaperName("Maths · Mock #2")).toBe(false);
  });
});

describe("score trend (owner ruling 9 Dec 2026): custom papers JOIN the trend, marked; the board estimate stays full-syllabus only", () => {
  const rec = (id: string, worksheetId: string, marksAwarded: number, gradedAt: number) => ({
    id, worksheetId, surface: "full-mock", subject: "maths", status: "graded", marksAwarded, marksTotal: 80, gradedAt,
  });
  const full1 = rec("FM-M-01", "fm-mz1abc-1", 40, 1);
  const custom = rec("FM-M-02", "fm-cu1-m-016c--mz1abc-2", 70, 2);
  const full2 = rec("FM-M-03", "fm-mz1abc-3", 50, 3);

  it("fullTestScores: by default exactly as before (custom left out); with includeCustom the custom paper is listed, marked", () => {
    expect(isFullyGradedFullPaper(custom)).toBe(false);
    expect(isFullyGradedCustomPaper(custom)).toBe(true);
    expect(isFullyGradedCustomPaper(full1)).toBe(false);
    expect(isFullyGradedCustomPaper({ ...custom, status: "partial" })).toBe(false);
    expect(fullTestScores([custom, full1, full2], "maths").map((x) => x.id)).toEqual(["FM-M-01", "FM-M-03"]);
    expect(fullTestScores([custom, full1, full2], "maths", { includeCustom: true })).toEqual([
      { id: "FM-M-01", score: 40, gradedAt: 1 },
      { id: "FM-M-02", score: 70, gradedAt: 2, custom: "Custom: 4 chapters" },
      { id: "FM-M-03", score: 50, gradedAt: 3 },
    ]);
  });

  it("a full-syllabus scorecard: the trend shows the custom chip marked + the legend; the estimate reads ONLY full-syllabus papers and says so", () => {
    const scores = fullTestScores([custom, full1, full2], "maths", { includeCustom: true });
    const v = buildBoardScoreView({ paper: { awarded: 50, total: 80, pendingCount: 0 }, scores })!;
    expect(v.scoreLine).toBe("You scored 50 / 80 on a full CBSE-pattern paper.");
    expect(v.trend!.points).toEqual([40, 70, 50]);
    expect(v.trend!.custom).toEqual([null, "Custom: 4 chapters", null]);
    expect(v.trend!.customLegend).toBe(CUSTOM_TREND_LEGEND);
    // estimate from 40 and 50 only (weights 1, 2 -> centre 46.67, spread max(6, 10) = 10)
    const fullOnly = buildBoardScoreView({ paper: { awarded: 50, total: 80, pendingCount: 0 }, scores: scores.filter((x) => !x.custom) })!;
    expect(v.estimate!.line).toBe(fullOnly.estimate!.line);
    expect(v.estimate!.smallPrint).toContain(CUSTOM_ESTIMATE_NOTE);
    expect(fullOnly.estimate!.smallPrint).not.toContain(CUSTOM_ESTIMATE_NOTE);
    expect(fullOnly.trend!.custom).toBeUndefined();
    expect("customLegend" in fullOnly.trend!).toBe(false);
  });

  it("a custom scorecard: its own score line, in the trend, and no estimate from it - the hint says why", () => {
    const only = buildBoardScoreView({
      paper: { awarded: 70, total: 80, pendingCount: 0 },
      scores: [{ id: "FM-M-02", score: 70, gradedAt: 2, custom: "Custom: 4 chapters" }],
      customLabel: "Custom: 4 chapters",
    })!;
    expect(only.scoreLine).toBe("You scored 70 / 80 on a CBSE-pattern paper of your chosen chapters (Custom: 4 chapters).");
    expect(only.trend).toBeNull();
    expect(only.estimate).toBeNull();
    expect(only.estimateHint).toContain("Take two full-syllabus tests");
    expect(only.estimateHint).toContain(CUSTOM_ESTIMATE_NOTE);
    const withOneFull = buildBoardScoreView({
      paper: { awarded: 70, total: 80, pendingCount: 0 },
      scores: fullTestScores([full1], "maths", { current: { id: "FM-M-02", score: 70, gradedAt: 9, custom: "Custom: 4 chapters" }, includeCustom: true }),
      customLabel: "Custom: 4 chapters",
    })!;
    expect(withOneFull.trend!.custom).toEqual([null, "Custom: 4 chapters"]);
    expect(withOneFull.estimate).toBeNull();
    expect(withOneFull.estimateHint).toContain("Take one more full test");
  });

  it("with NO custom paper anywhere the view is exactly the old one (no new keys)", () => {
    const scores = fullTestScores([full1, full2], "maths", { includeCustom: true });
    expect(scores).toEqual(fullTestScores([full1, full2], "maths"));
    const v = buildBoardScoreView({ paper: { awarded: 50, total: 80, pendingCount: 0 }, scores })!;
    expect(v).toEqual(buildBoardScoreView({ paper: { awarded: 50, total: 80, pendingCount: 0 }, scores: fullTestScores([full1, full2], "maths") }));
    expect(Object.keys(v.trend!)).toEqual(["points", "changeLine"]);
  });
});

describe("score trend: a custom paper is never compared with a full-syllabus mock", () => {
  const rec = (id: string, worksheetId: string, marksAwarded: number, gradedAt: number) => ({
    id, worksheetId, surface: "full-mock", subject: "maths", status: "graded", marksAwarded, marksTotal: 80, gradedAt,
  });
  it("a fully graded 80-mark custom paper does not feed the board trend / estimate; full-syllabus papers still do", () => {
    const custom = rec("FM-M-02", "fm-cu1-m-016c--mz1abc-1", 70, 2);
    const full = rec("FM-M-01", "fm-mz1abc-2", 40, 1);
    expect(isFullyGradedFullPaper(custom)).toBe(false);
    expect(isFullyGradedFullPaper(full)).toBe(true);
    expect(fullTestScores([custom, full], "maths").map((s) => s.id)).toEqual(["FM-M-01"]);
  });
});
