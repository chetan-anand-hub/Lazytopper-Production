// src/services/uploadLimits.paper24Flag.test.ts
//
// PAPER-UPLOAD-24-1 (20 Dec 2026): the 24-page paper tray is ON BY DEFAULT (production has set VITE_PAPER_24_PAGES=1 since 12 Dec;
// a build without the variable must not silently fall back to 8 — the 20 Dec incident). VITE_PAPER_24_PAGES=0 / false / off / no
// is the off-switch: today's 8-page tray on every surface, with the original too-many-pages line.
//
//   pnpm exec vitest run --maxWorkers=1 src/services/uploadLimits.paper24Flag.test.ts

import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { MAX_PAPER_UPLOAD_PAGES, MAX_UPLOAD_PAGES, tooManyPagesMessage, TOO_MANY_PAGES_MESSAGE } from "./uploadLimits";
import { paper24PagesOn, paperUploadPages } from "./paper24Flag";

afterEach(() => vi.unstubAllEnvs());

describe("VITE_PAPER_24_PAGES — the 24-page paper tray is on by default", () => {
  it("★ unset: the paper tray takes 24 pages, and its full-tray line never says \"then the rest\"", () => {
    vi.stubEnv("VITE_PAPER_24_PAGES", "");
    expect(paper24PagesOn()).toBe(true);
    expect(paperUploadPages()).toBe(MAX_PAPER_UPLOAD_PAGES);
    expect(paperUploadPages()).toBe(24);
    expect(tooManyPagesMessage(paperUploadPages())).not.toMatch(/then the rest/);
    expect(tooManyPagesMessage(paperUploadPages())).toMatch(/24-page limit/);
  });

  it("\"1\" (production today) and any other value keep it on; only an explicit off turns it off", () => {
    for (const v of ["1", "true", "on", "yes", " 1", "2"]) {
      vi.stubEnv("VITE_PAPER_24_PAGES", v);
      expect(paperUploadPages(), v).toBe(24);
    }
    for (const v of ["0", "false", "off", "no", " OFF ", "False"]) {
      vi.stubEnv("VITE_PAPER_24_PAGES", v);
      expect(paper24PagesOn(), v).toBe(false);
      expect(paperUploadPages(), v).toBe(MAX_UPLOAD_PAGES);
      expect(tooManyPagesMessage(paperUploadPages()), v).toBe(TOO_MANY_PAGES_MESSAGE);
    }
  });

  it("the Chapter Test / Full Mock upload panel sizes its tray with paperUploadPages() — never the bare 24", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "..", "components/chaptertest/ChapterTestUploadPanel.tsx"), "utf8");
    expect(src).toMatch(/maxPages:\s*paperUploadPages\(\)/);
    expect(src).not.toMatch(/maxPages:\s*MAX_PAPER_UPLOAD_PAGES/);
  });
});

describe("PAPER-UPLOAD-24-1 — every full-paper upload path carries the paper cap", () => {
  const read = (rel: string) => fs.readFileSync(path.resolve(__dirname, "..", rel), "utf8");
  it("the panel's QR handoff is minted with the paper's page cap", () => {
    expect(read("components/chaptertest/ChapterTestUploadPanel.tsx")).toMatch(/<QrAnswerHandoff[\s\S]*?maxPages=\{paperUploadPages\(\)\}/);
  });
  it("the QR phone page sizes its tray from the slot, never the bare 8", () => {
    const src = read("pages/QrAnswerUploadPage.tsx");
    expect(src).toMatch(/maxPages:\s*slotMaxPages/);
    expect(src).not.toMatch(/up to \$\{MAX_UPLOAD_PAGES\}/);
  });
});
