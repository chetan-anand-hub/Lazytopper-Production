import { describe, expect, it } from "vitest";
import { IDLE_UPGRADE_PATHS, ISLAND_PATH_PREFIXES, isIslandPath } from "./islandConfig";

/**
 * SPEED-SEO-ISLANDS-1 - the five SEO landing pages are islands (they paint from their prerendered body, the full app loads later),
 * and four of them idle-upgrade (hero Buy via SeoBuyCta: the app adds the ad ids to its href; pack price lines; app-owned events).
 * /cbse-marking-scheme-class-10 sells nothing, so it upgrades like the content pages (tap, peek, footer), not on idle.
 */
const IDLE = ["/mock-test-class-10", "/question-bank-class-10", "/sample-paper-class-10", "/class-10-crash-course-2027"];
const NOT_IDLE = ["/cbse-marking-scheme-class-10"];

describe("SPEED-SEO-ISLANDS-1 - the five SEO landings", () => {
  it("are islands (exact paths, never a family)", () => {
    for (const p of [...IDLE, ...NOT_IDLE]) {
      expect(ISLAND_PATH_PREFIXES).toContain(p);
      expect(isIslandPath(p)).toBe(true);
      expect(isIslandPath(`${p}/x`)).toBe(false);
    }
  });

  it("the four with a hero Buy idle-upgrade; the marking-scheme page does not", () => {
    for (const p of IDLE) expect(IDLE_UPGRADE_PATHS).toContain(p);
    for (const p of NOT_IDLE) expect(IDLE_UPGRADE_PATHS).not.toContain(p);
  });

  it("every idle-upgrade path is an island path", () => {
    for (const p of IDLE_UPGRADE_PATHS) expect(isIslandPath(p)).toBe(true);
  });
});
