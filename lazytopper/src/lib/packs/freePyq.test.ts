// @vitest-environment node
/**
 * FREE-PYQ-1 - the free chapterwise PYQ PDFs (owner, 2 Dec 2026): the pinned ranking points only at real, printable, step-marked
 * 2023-26 board rows that carry no banned 2026-27 text, at most 30 per chapter, and every chapter's PDF is committed.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FREE_PYQ_MAX, FREE_PYQ_RANK, freePyqChapters, freePyqHref, freePyqBundleHref, yearsLabel } from "./freePyq";
import { chapterPackRows, isStepMarked, loadChapter } from "./packContent";
import extraRows from "./freePyqExtra.json";
import { PACK_CHAPTER_SLUGS } from "../../services/packs";
import { SURFACE_BANNED_PHRASES, scanContentForPhrases } from "../../../../scripts/src/syllabusGuard";

describe("FREE-PYQ-1 ranking", () => {
  it("covers every pack chapter, at most 30 each, no id twice, years sorted and plausible", () => {
    expect(Object.keys(FREE_PYQ_RANK).sort()).toEqual([...PACK_CHAPTER_SLUGS].sort());
    const all = Object.values(FREE_PYQ_RANK).flat();
    expect(new Set(all.map((r) => r.id)).size).toBe(all.length);
    for (const [slug, rows] of Object.entries(FREE_PYQ_RANK)) {
      expect(rows.length, slug).toBeGreaterThan(0);
      expect(rows.length, slug).toBeLessThanOrEqual(FREE_PYQ_MAX);
      for (const r of rows) {
        expect([...r.years].sort((a, b) => a - b)).toEqual(r.years);
        expect(r.years.every((y) => y >= 2016 && y <= 2026 && y !== 2021), `${r.id} ${r.years}`).toBe(true);
      }
    }
    expect(yearsLabel([2023, 2019, 2020])).toBe("2019, 2020, 2023");
  });

  it("every ranked id is a printable, step-marked board row of its chapter, asked in its own year, with no banned 2026-27 text", async () => {
    const texts: string[] = [];
    for (const [slug, rows] of Object.entries(FREE_PYQ_RANK)) {
      await loadChapter(slug);
      const extras = extraRows as Array<{ id: string }>; // ids are unique (FPQ-*); the ranking decides the chapter
      const byId = new Map([...chapterPackRows(slug), ...extras].map((q) => [q.id, q as ReturnType<typeof chapterPackRows>[number]]));
      for (const r of rows) {
        const q = byId.get(r.id);
        expect(q, `${slug} ${r.id}`).toBeTruthy();
        expect(q!.pyqYear, r.id).toBeTruthy();
        expect(r.years).toContain(Number(q!.pyqYear));
        expect(isStepMarked(q!), r.id).toBe(true);
        texts.push(JSON.stringify([q!.questionText, q!.options, q!.solutionSteps, q!.finalAnswer, q!.answer]));
      }
    }
    const hits = scanContentForPhrases(texts.join("\n"), SURFACE_BANNED_PHRASES);
    expect([...hits.keys()]).toEqual([]);
  }, 300000);

  it("FREE-PYQ-3: every 2018-22 row is a step-marked board question of its own year with its paper reference, never a bank id", () => {
    const rows = extraRows as Array<{ id: string; pyqYear: string; marks: number; section: string; ncertRef: string; options?: string[]; answer: string; solutionSteps: string[] }>;
    expect(rows.length).toBeGreaterThan(0);
    for (const q of rows) {
      expect(q.id.startsWith("FPQ-"), q.id).toBe(true);
      expect(["2018", "2019", "2020", "2022"]).toContain(q.pyqYear);
      expect(isStepMarked(q), q.id).toBe(true);
      expect(q.ncertRef.startsWith("PYQ "), q.id).toBe(true);
      if (q.options) expect(q.options).toContain(q.answer);
      expect(JSON.stringify(q)).not.toMatch(/[\u0900-\u097F]|\\frac|\$/);
    }
  });

  it("every chapter's PDF is committed under public/free/pyq/", () => {
    const chapters = freePyqChapters();
    expect(chapters).toHaveLength(PACK_CHAPTER_SLUGS.length);
    for (const c of chapters) {
      expect(c.href).toBe(freePyqHref(c.slug));
      expect(fs.existsSync(path.join(process.cwd(), "public", c.href.slice(1))), c.href).toBe(true);
    }
    expect(fs.readdirSync(path.join(process.cwd(), "public/free/pyq")).sort()).toEqual(
      [...chapters.map((c) => c.href), freePyqBundleHref("maths"), freePyqBundleHref("science")].map((h) => path.basename(h)).sort(),
    );
  });
});
