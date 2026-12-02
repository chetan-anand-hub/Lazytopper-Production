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
      const byId = new Map(chapterPackRows(slug).map((q) => [q.id, q]));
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
