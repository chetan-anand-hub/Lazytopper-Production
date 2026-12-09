// FM-CUSTOM-1 - the generator AND the guard of customIndex.generated.json (the written rows a "Choose chapters" paper may carry,
// which the server checks a Test Series owner's custom paper against). Write mode: `pnpm --filter lazytopper run gen:fm-custom-index`
// (LT_WRITE_FM_CUSTOM_INDEX=1). Guard mode (CI): the committed file is well formed, its chapter lists are CUSTOM_CHAPTERS, and it
// still covers most of today's eligible rows. It does NOT fail on every bank edit (that would turn content lanes red): a row added or
// edited since the last regeneration is simply not drawn into custom papers; below the coverage floor this test fails and says to
// regenerate.
import { describe, it, expect } from "vitest";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import "../../test/preloadBankChapters";
import { FM_BLUEPRINT, buildUnionPool, fullMockChapterWeights, sectionPool, type FMSubject } from "../../components/fullmock/fullMockBlueprint";
import { CUSTOM_CHAPTERS } from "./customPaper";
import { CUSTOM_HASH_HEX, canonicalQuestionText, customTextHash, verifiedWrittenIds, type CustomIndexFile } from "./customIndex";
import committed from "./customIndex.generated.json";
import { WITHHELD_QUESTION_IDS } from "../../data/canonicalQuestionBank";
import { bannedSubtopicsFor, foldForCompare } from "../../../../scripts/src/syllabusGuard";

const SUBJECTS: FMSubject[] = ["Maths", "Science"];
const FILE = resolve(__dirname, "customIndex.generated.json");
/** Below this share of today's eligible written rows still verifiable, the index must be regenerated. */
const COVERAGE_FLOOR = 0.9;

const nodeHash = (text: string) => createHash("sha256").update(canonicalQuestionText(text), "utf8").digest("hex").slice(0, CUSTOM_HASH_HEX);

/** A row whose sub-topic the 2026-27 syllabus guard bans (read LIVE from scripts/src/syllabusGuard.ts, never from memory). */
function bannedSubtopic(subject: FMSubject, subtopic: string | undefined): boolean {
  const banned = new Set(bannedSubtopicsFor(subject).map(foldForCompare));
  return typeof subtopic === "string" && banned.has(foldForCompare(subtopic));
}

function eligibleWritten(subject: FMSubject) {
  const weights = fullMockChapterWeights(subject);
  const pool = buildUnionPool(subject, new Set(weights.map((c) => c.slug)));
  const seen = new Set<string>();
  const out: typeof pool = [];
  for (const spec of FM_BLUEPRINT) {
    if (spec.section === "A") continue;
    for (const q of sectionPool(pool, spec.section)) {
      if (seen.has(q.id) || WITHHELD_QUESTION_IDS.has(q.id) || bannedSubtopic(subject, q.subtopic)) continue;
      seen.add(q.id);
      out.push(q);
    }
  }
  return out;
}

function build(): CustomIndexFile {
  const file: CustomIndexFile = {
    version: 1,
    hashHex: CUSTOM_HASH_HEX,
    chapters: { Maths: [...CUSTOM_CHAPTERS.Maths], Science: [...CUSTOM_CHAPTERS.Science] },
    rows: { Maths: [], Science: [] },
  };
  for (const subject of SUBJECTS) {
    const list: string[] = file.chapters[subject];
    for (const q of eligibleWritten(subject)) {
      const ch = list.indexOf(q.topicSlug);
      if (ch < 0 || !q.id) continue;
      file.rows[subject].push([String(q.id), ch, q.marks, nodeHash(q.questionText)]);
    }
  }
  return file;
}

describe("FM-CUSTOM-1 custom-paper index (customIndex.generated.json)", () => {
  if (process.env.LT_WRITE_FM_CUSTOM_INDEX === "1") {
    it("writes the index", () => {
      const file = build();
      writeFileSync(FILE, `${JSON.stringify(file)}\n`);
      expect(file.rows.Maths.length + file.rows.Science.length).toBeGreaterThan(0);
    });
    return;
  }

  const index = committed as unknown as CustomIndexFile;

  it("is well formed: version, hash width, chapter lists = CUSTOM_CHAPTERS (append-only), every row valid and unique", () => {
    expect(index.version).toBe(1);
    expect(index.hashHex).toBe(CUSTOM_HASH_HEX);
    for (const subject of SUBJECTS) {
      expect(index.chapters[subject]).toEqual([...CUSTOM_CHAPTERS[subject]]);
      const ids = new Set<string>();
      for (const [id, ch, marks, h] of index.rows[subject]) {
        expect(typeof id === "string" && id.length > 0 && id.length <= 200).toBe(true);
        expect(ids.has(id)).toBe(false);
        ids.add(id);
        expect(Number.isInteger(ch) && ch >= 0 && ch < index.chapters[subject].length).toBe(true);
        expect([2, 3, 4, 5]).toContain(marks);
        expect(h).toMatch(new RegExp(`^[0-9a-f]{${CUSTOM_HASH_HEX}}$`));
      }
      expect(index.rows[subject].length).toBeGreaterThan(500);
    }
  });

  it("REVERSE GUARD (review nit 1): every indexed row is STILL eligible - in today's Full Mock pool (same chapter, same marks), not withheld, not a banned sub-topic - else regenerate (pnpm --filter lazytopper run gen:fm-custom-index)", () => {
    for (const subject of SUBJECTS) {
      const now = new Map(eligibleWritten(subject).map((q) => [String(q.id), q]));
      const stale: string[] = [];
      for (const [id, ch, marks] of index.rows[subject]) {
        const q = now.get(id);
        const why = !q
          ? "not in today's pool (removed, withheld, or no longer a written row)"
          : WITHHELD_QUESTION_IDS.has(id)
            ? "withheld"
            : bannedSubtopic(subject, q.subtopic)
              ? "banned sub-topic"
              : index.chapters[subject][ch] !== q.topicSlug
                ? `chapter moved to ${q.topicSlug}`
                : marks !== q.marks
                  ? `marks now ${q.marks}`
                  : null;
        if (why) stale.push(`${id}: ${why}`);
      }
      expect(stale, `${subject}: indexed rows that are no longer eligible`).toEqual([]);
    }
  });

  it("CUSTOM_CHAPTERS is the Full Mock chapter registry (the syllabus-guarded 13 board chapters per subject)", () => {
    for (const subject of SUBJECTS) {
      expect([...CUSTOM_CHAPTERS[subject]]).toEqual(fullMockChapterWeights(subject).map((c) => c.slug));
    }
  });

  it(`still covers >= ${COVERAGE_FLOOR * 100}% of today's eligible written rows per subject (else: pnpm --filter lazytopper run gen:fm-custom-index)`, async () => {
    for (const subject of SUBJECTS) {
      const eligible = eligibleWritten(subject);
      const ok = await verifiedWrittenIds(subject, eligible, index);
      const share = ok.size / eligible.length;
      // eslint-disable-next-line no-console
      console.info(`[fm-custom-index] ${subject}: ${ok.size} of ${eligible.length} eligible written rows verifiable (${(share * 100).toFixed(1)}%)`);
      expect(share).toBeGreaterThanOrEqual(COVERAGE_FLOOR);
    }
  });

  it("the browser hash (WebCrypto) equals the node hash the generator and the server use", async () => {
    for (const t of ["Prove that √2 is irrational.", "  Find   the HCF\nof 96 and 404. ", "Ｅ = mc²", ""]) {
      expect(await customTextHash(t)).toBe(nodeHash(t));
    }
  });
});
