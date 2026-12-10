/**
 * C10-FREEZE-1 · PART B — CLASS 10 CONTENT IDENTITY.
 *
 * Pins, BY IMPORT (never by reading source text), the identity of the live Class 10 content:
 *   1. the canonical question bank (src/data/canonicalQuestionBank.ts `canonicalQuestionBank`):
 *      its length, its per-topicKey counts, and sha256 of its sorted id list;
 *   2. the exact ORDERED `BOARD_CHAPTER_KEYS` (src/config/syllabusUnits2026-27.ts);
 *   3. every topic `allDesktopTopics()` exports (src/lib/desktop/topics.ts) as {slug, subject, weight}.
 *
 * FIXTURE: ./fixtures/content.json. SERIALIZATION RECIPE (also stored in the fixture's "_recipe"):
 *   length          = canonicalQuestionBank.length
 *   perTopicKey     = { [topicKey]: count } over the bank, keys sorted with the default JS sort
 *   sortedIdsSha256 = sha256 hex of JSON.stringify(canonicalQuestionBank.map(q => q.id).sort())
 *                     (UTF-8, default JS sort, JSON.stringify with no spacing)
 *   boardChapterKeys = [...BOARD_CHAPTER_KEYS] in declared order
 *   desktopTopics   = allDesktopTopics().map(t => ({ slug: t.slug, subject: t.subject, weight: t.weight })) in returned order
 *
 * FIXTURE UPDATE RULE: a fixture under src/class10Freeze/fixtures may change ONLY in a PR whose
 * title contains `C10-FREEZE-UPDATE` and whose body states the owner approved that Class 10 change.
 * Class 11/12 (or Class 9) work must ADD content beside Class 10, never change these values.
 */
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { canonicalQuestionBank } from "../data/canonicalQuestionBank";
import { BOARD_CHAPTER_KEYS } from "../config/syllabusUnits2026-27";
import { allDesktopTopics } from "../lib/desktop/topics";
import fixture from "./fixtures/content.json";

const RULE =
  "C10-FREEZE: live Class 10 behaviour no longer matches the committed fixture. A fixture under " +
  "src/class10Freeze/fixtures may change ONLY in a PR whose title contains C10-FREEZE-UPDATE and whose " +
  "body states the owner approved this Class 10 change.";

describe("C10-FREEZE Part B · question bank identity", () => {
  it("bank length is pinned", () => {
    expect(canonicalQuestionBank.length, `${RULE} [bank length]`).toBe(fixture.length);
  });

  it("per-topicKey counts are pinned", () => {
    const counts: Record<string, number> = {};
    for (const q of canonicalQuestionBank) counts[q.topicKey] = (counts[q.topicKey] ?? 0) + 1;
    const sorted = Object.fromEntries(Object.keys(counts).sort().map((k) => [k, counts[k]]));
    expect(sorted, `${RULE} [per-topicKey counts]`).toEqual(fixture.perTopicKey);
  });

  it("sha256 of the sorted id list is pinned", () => {
    const ids = canonicalQuestionBank.map((q) => q.id).sort();
    const sha = createHash("sha256").update(JSON.stringify(ids)).digest("hex");
    expect(sha, `${RULE} [sorted id sha256]`).toBe(fixture.sortedIdsSha256);
  });
});

describe("C10-FREEZE Part B · syllabus and topic registry", () => {
  it("BOARD_CHAPTER_KEYS is pinned, in order", () => {
    expect([...BOARD_CHAPTER_KEYS], `${RULE} [BOARD_CHAPTER_KEYS]`).toEqual(fixture.boardChapterKeys);
  });

  it("every desktop topic {slug, subject, weight} is pinned, in order", () => {
    const live = allDesktopTopics().map((t) => ({ slug: t.slug, subject: t.subject, weight: t.weight }));
    expect(live, `${RULE} [allDesktopTopics]`).toEqual(fixture.desktopTopics);
  });

  it("non-vacuous: the fixture holds real data", () => {
    expect(fixture.length).toBeGreaterThan(1000);
    expect(fixture.boardChapterKeys.length).toBeGreaterThan(20);
    expect(fixture.desktopTopics.length).toBeGreaterThan(20);
  });
});
