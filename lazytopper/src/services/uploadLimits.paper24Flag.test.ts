// src/services/uploadLimits.paper24Flag.test.ts
//
// GRADE-INTERRUPT-1 (coordinator ruling, 12 Dec 2026 — grader quality rule): the 24-page paper tray SHIPS DARK. Only
// VITE_PAPER_24_PAGES=1 (exactly "1") turns it on; unset = today's 8-page tray on every surface, byte for byte. We enable it after a
// real-handwriting eval of a long, harder-compressed PDF.
//
//   pnpm exec vitest run --maxWorkers=1 src/services/uploadLimits.paper24Flag.test.ts

import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { MAX_PAPER_UPLOAD_PAGES, MAX_UPLOAD_PAGES, tooManyPagesMessage, TOO_MANY_PAGES_MESSAGE } from "./uploadLimits";
import { paper24PagesOn, paperUploadPages } from "./paper24Flag";

afterEach(() => vi.unstubAllEnvs());

describe("VITE_PAPER_24_PAGES — the 24-page tray ships dark", () => {
  it("★ unset: every tray is the 8-page tray (the paper tray too), with the original too-many-pages line", () => {
    vi.stubEnv("VITE_PAPER_24_PAGES", "");
    expect(paper24PagesOn()).toBe(false);
    expect(paperUploadPages()).toBe(MAX_UPLOAD_PAGES);
    expect(paperUploadPages()).toBe(8);
    expect(tooManyPagesMessage(paperUploadPages())).toBe(TOO_MANY_PAGES_MESSAGE);
  });

  it("only exactly \"1\" enables it — \"0\", \"true\", \"on\", \" 1\" do not", () => {
    for (const v of ["0", "true", "on", "yes", " 1", "1 ", "2", "false"]) {
      vi.stubEnv("VITE_PAPER_24_PAGES", v);
      expect(paper24PagesOn(), v).toBe(false);
      expect(paperUploadPages(), v).toBe(8);
    }
    vi.stubEnv("VITE_PAPER_24_PAGES", "1");
    expect(paper24PagesOn()).toBe(true);
    expect(paperUploadPages()).toBe(MAX_PAPER_UPLOAD_PAGES);
    expect(paperUploadPages()).toBe(24);
  });

  it("the Chapter Test / Full Mock upload panel sizes its tray with paperUploadPages() — never the bare 24", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "..", "components/chaptertest/ChapterTestUploadPanel.tsx"), "utf8");
    expect(src).toMatch(/maxPages:\s*paperUploadPages\(\)/);
    expect(src).not.toMatch(/maxPages:\s*MAX_PAPER_UPLOAD_PAGES/);
  });
});
