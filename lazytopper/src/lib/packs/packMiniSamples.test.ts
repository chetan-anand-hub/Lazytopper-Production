// @vitest-environment node
/**
 * SAMPLE-MINI-1 - the mini-pack samples (owner ruling 2 Dec 2026).
 *   1. the picker: one question per section, an MCQ before an assertion-reason, paper order, deterministic
 *   2. every one-page sample has a mini twin, and its committed file exists
 *   3. the REAL papers: each part yields its count, every picked question carries worked solution steps (the solutions are the
 *      point of the sample), and none carries banned 2026-27 text (same scan as the preview test)
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PACK_SAMPLES } from "./packSamples";
import {
  MINI_SAMPLES_DIR,
  PACK_MINI_SAMPLES,
  miniSampleBonusLine,
  miniSampleHeadline,
  packMiniSampleById,
  packMiniSampleHref,
  pickMiniQuestions,
  sectionLetter,
  type MiniPickable,
} from "./packMiniSamples";
import { SURFACE_BANNED_PHRASES, scanContentForPhrases } from "../../../../scripts/src/syllabusGuard";

const q = (section: string, extra: Partial<MiniPickable> & { id?: string } = {}) => ({ section, solutionSteps: ["[1 mark] step"], ...extra });

describe("pickMiniQuestions", () => {
  it("reads the section letter from 'A', 'Section B' and the bank's own section first", () => {
    expect(sectionLetter({ section: "A" })).toBe("A");
    expect(sectionLetter({ section: "Section C" })).toBe("C");
    expect(sectionLetter({ section: "Section A", bankSection: "E" })).toBe("E");
    expect(sectionLetter({ section: "Competency-based" })).toBe("");
  });

  it("takes one per section, an MCQ before an assertion-reason, and returns them in paper order", () => {
    const paper = [
      q("A", { id: "a-ar", format: "Assertion-Reason" }),
      q("A", { id: "a1" }),
      q("A", { id: "a2" }),
      q("B", { id: "b1" }),
      q("B", { id: "b2" }),
      q("C", { id: "c1" }),
      q("D", { id: "d1" }),
      q("E", { id: "e1" }),
    ];
    const ids = (n: number) => pickMiniQuestions(paper, n).map((x) => x.id);
    expect(ids(6)).toEqual(["a-ar", "a1", "b1", "c1", "d1", "e1"]);
    // five: the assertion-reason is the one dropped; three: MCQ, the case study and the short answer
    expect(ids(5)).toEqual(["a1", "b1", "c1", "d1", "e1"]);
    expect(ids(3)).toEqual(["a1", "c1", "e1"]);
    expect(ids(6)).toEqual(ids(6));
  });

  it("prefers a question with worked steps, never returns more than asked or more than the paper has", () => {
    const paper = [q("A", { id: "bare", solutionSteps: [] }), q("A", { id: "steps" }), q("B", { id: "b" })];
    expect(pickMiniQuestions(paper, 1).map((x) => x.id)).toEqual(["steps"]);
    expect(pickMiniQuestions(paper, 10)).toHaveLength(3);
    expect(pickMiniQuestions(paper, 0)).toEqual([]);
  });

  it("fills up in paper order when a paper has no section letters", () => {
    const paper = [q("Competency-based", { id: "x" }), q("Competency-based", { id: "y" }), q("Competency-based", { id: "z" })];
    expect(pickMiniQuestions(paper, 2).map((x) => x.id)).toEqual(["x", "y"]);
  });
});

describe("the mini samples", () => {
  it("every one-page sample has exactly one mini twin under /samples/mini/, and its file is committed", () => {
    expect(PACK_MINI_SAMPLES.map((s) => s.id).sort()).toEqual(PACK_SAMPLES.map((s) => s.id).sort());
    for (const s of PACK_MINI_SAMPLES) {
      expect(packMiniSampleById(s.id)).toBe(s);
      expect(packMiniSampleHref(s)).toBe(`${MINI_SAMPLES_DIR}/${s.id}.pdf`);
      expect(fs.existsSync(path.join(process.cwd(), "public", packMiniSampleHref(s).slice(1))), s.id).toBe(true);
    }
  });

  it("names the owner's chapters: Triangles and Trigonometry; Life Processes and Electricity", () => {
    const chapters = new Set(PACK_MINI_SAMPLES.flatMap((s) => s.parts.map((p) => p.chapter)).filter(Boolean));
    expect([...chapters].sort()).toEqual(["electricity", "life-processes", "triangles", "trigonometry"]);
  });

  it("the last page's lines: a headline with the real count, the Crash Course bonus only where the ladder gives one", () => {
    expect(miniSampleHeadline(PACK_MINI_SAMPLES[0])).toMatch(/^You have just tried \d+ real questions from the /);
    expect(miniSampleBonusLine("pack_mock")).toBeNull();
    for (const sku of ["pack_chapter", "pack_subject", "pack_cbq", "pack_bundle"] as const) expect(miniSampleBonusLine(sku)).toMatch(/^Free bonus: /);
  });
});

describe("the real papers behind the mini samples", () => {
  it("each part yields its count, every picked question has worked steps, and none carries banned 2026-27 text", async () => {
    const { miniPartPaper, miniWorksheet } = await import("./packMiniSampleBuild");
    const texts: string[] = [];
    for (const spec of PACK_MINI_SAMPLES) {
      for (const p of spec.parts) {
        const { ws } = await miniPartPaper(spec, p);
        const mini = miniWorksheet(ws, p, "t", "2026-12-02T00:00:00.000Z");
        expect(mini.questions, `${spec.id} ${p.chapter ?? p.file}`).toHaveLength(p.count);
        expect(mini.questions.map((x) => x.qNumber)).toEqual(mini.questions.map((_, i) => i + 1));
        expect(mini.questions.every((x) => (x.solutionSteps?.length ?? 0) > 0), `${spec.id}: a picked question has no worked steps`).toBe(true);
        expect(mini.code).toBeUndefined();
        texts.push(JSON.stringify(mini.questions));
      }
    }
    const hits = scanContentForPhrases(texts.join("\n"), SURFACE_BANNED_PHRASES);
    expect([...hits.keys()]).toEqual([]);
  }, 240000);
});
