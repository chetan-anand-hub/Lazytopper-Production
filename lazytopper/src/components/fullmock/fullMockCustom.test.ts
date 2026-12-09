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
  customPaperOfWorksheetId,
  customWorksheetId,
  isCustomPaperRecord,
} from "../../lib/fullmock/customPaper";
import { fullTestScores, isFullyGradedFullPaper } from "../../lib/fullmock/boardEstimate";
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
