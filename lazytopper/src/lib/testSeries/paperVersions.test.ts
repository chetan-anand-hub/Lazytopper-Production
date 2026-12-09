/**
 * TS-VERSION-1 - version RESOLUTION and ADMISSION, end to end through the real lazy builders and the real server checks:
 *   - a student who already sat version 1 (a saved record or an in-progress sitting of that paper) gets version 1 again, built from
 *     the pinned ids, with a marker-free worksheet id - exactly the paper they had - and the server admits it against the OLD hashes;
 *   - a student who never sat it gets the latest version, its worksheet id carries `tsv2-`, and the server admits it against the NEW
 *     hashes (and refuses the old text on a version-2 sitting, and an unknown version);
 *   - history unreadable (null) / no input / kill switch -> version 1;
 *   - every id reader (series key, focus code, resume regex) reads a version-2 id as the same paper; client and server read the same marker.
 */
import { createRequire } from "node:module";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ensureAllBankChapters } from "../../data/bankChapters/loader";
import { fullMockSubjectiveQuestions } from "../../components/fullmock/fullMockBlueprint";
import { subjectiveQuestions } from "../../components/chaptertest/chapterTestBlueprint";
import { buildSeriesChapterTest } from "./pinnedChapterTest";
import { buildSeriesFullMock } from "./seriesFullMock";
import { buildFocusSet } from "./pinnedFocusSet";
import { pinnedSpecOf } from "./pinnedSpec";
import { focusSetCodeOfWorksheetId, focusSetOf, focusSetWorksheetId } from "./focusSets";
import { latestPaperVersion, paperVersionSpec, servedPaperVersion } from "./paperVersions";
import { paperVersionOfWorksheetId, withPaperVersion } from "./paperVersionId";
import { seriesChapterTestOf, seriesChapterWorksheetId, seriesMockWorksheetId, seriesPaperKeyOfWorksheetId } from "./testSeries";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";

const server = createRequire(import.meta.url)("../../../server/services/testSeriesChecks.cjs") as {
  loadManifest: (f: unknown, l: { error: (m: string) => void }) => unknown;
  MANIFEST_FILES: string[];
  seriesPaperOf: (body: unknown, m: unknown, opts?: unknown) => { key: string } | null;
  verifySubmission: (body: unknown, paper: unknown) => { ok: boolean; reason?: string };
  paperVersionOfWorksheetId: (id: unknown, prefix?: string) => number;
};
const manifest = server.loadManifest(server.MANIFEST_FILES, { error: () => {} });

beforeAll(async () => {
  await ensureAllBankChapters();
}, 120_000);
afterEach(() => vi.unstubAllEnvs());

/** The grading request a sitting sends for its written questions (the shape ChapterTestPage / FullMockPage send). */
function bodyOf(paper: PersistedWorksheet, written: ReadonlyArray<{ id?: unknown; questionText?: unknown }>) {
  return { worksheetId: paper.worksheetId, questions: written.map((q) => ({ questionId: String(q.id), questionText: q.questionText })) };
}
function admit(body: { worksheetId: string }) {
  const paper = server.seriesPaperOf(body, manifest);
  return paper ? { key: paper.key, ...server.verifySubmission(body, paper) } : null;
}

const CT_KEY = "TS-CT-S07-4";
const ct = seriesChapterTestOf("how-do-organisms-reproduce", 4)!;
const ctArgs = (worksheetId: string) => ({ subject: "Science" as const, topicKey: "how-do-organisms-reproduce", topicLabel: "Reproduction", worksheetId, code: "CT-S-HDOR-01", name: "x", createdAt: "2026-01-01T00:00:00.000Z" });
const OLD_CT_SITTING = seriesChapterWorksheetId("ct-mabc1234-xyz123", "how-do-organisms-reproduce", 4);

describe("TS-VERSION-1 which version a NEW sitting gets", () => {
  it("servedPaperVersion: never sat -> latest; sat v1 -> v1; sat v2 -> v2; another paper's sitting does not count; null -> v1", () => {
    expect(ct.code).toBe("CT-S07-4");
    expect(latestPaperVersion(CT_KEY)).toBe(2);
    expect(latestPaperVersion("TS-CT-S07")).toBe(1);
    expect(servedPaperVersion(CT_KEY, [])).toBe(2);
    expect(servedPaperVersion(CT_KEY, [OLD_CT_SITTING])).toBe(1);
    expect(servedPaperVersion(CT_KEY, [withPaperVersion(OLD_CT_SITTING, 2)])).toBe(2);
    expect(servedPaperVersion(CT_KEY, [withPaperVersion(OLD_CT_SITTING, 2), OLD_CT_SITTING])).toBe(2);
    expect(servedPaperVersion(CT_KEY, [seriesChapterWorksheetId("ct-mabc1234-xyz123", "how-do-organisms-reproduce", 3), null, undefined])).toBe(2);
    expect(servedPaperVersion(CT_KEY, null)).toBe(1);
    expect(servedPaperVersion("TS-FM-S1", [])).toBe(1); // a paper with no version
  });

  it("kill switch VITE_TS_PAPER_VERSIONS_DISABLED -> version 1 for everyone", () => {
    vi.stubEnv("VITE_TS_PAPER_VERSIONS_DISABLED", "1");
    expect(servedPaperVersion(CT_KEY, [])).toBe(1);
  });
});

describe("TS-VERSION-1 chapter paper TS-CT-S07-4 (written row corrected)", () => {
  it("a student who sat v1 gets EXACTLY the pinned paper again (marker-free id, old row) and the server admits the old text", async () => {
    const built = await buildSeriesChapterTest(CT_KEY, ctArgs(seriesChapterWorksheetId("ct-mnew0001-aaaaaa", "how-do-organisms-reproduce", 4)), { sittings: [OLD_CT_SITTING] });
    expect(built!.version).toBe(1);
    const paper = built!.drawn.paper;
    expect(paper.questions.map((q) => String(q.id))).toEqual(pinnedSpecOf(CT_KEY)!.ids);
    expect(paper.questions.map((q) => String(q.id))).toContain("REPR-EXMPLR-7-SA-009");
    expect(paperVersionOfWorksheetId(paper.worksheetId)).toBe(1);
    expect(paper.worksheetId).toBe(seriesChapterWorksheetId("ct-mnew0001-aaaaaa", "how-do-organisms-reproduce", 4));
    expect(admit(bodyOf(paper, subjectiveQuestions(paper)))).toEqual({ key: CT_KEY, ok: true });
  });

  it("no input / unreadable history -> v1 (never moves a paper under a student we cannot see)", async () => {
    for (const input of [undefined, { sittings: null }]) {
      const built = await buildSeriesChapterTest(CT_KEY, ctArgs(seriesChapterWorksheetId("ct-mnew0002-bbbbbb", "how-do-organisms-reproduce", 4)), input);
      expect(built!.version).toBe(1);
      expect(built!.drawn.paper.questions.map((q) => String(q.id))).toEqual(pinnedSpecOf(CT_KEY)!.ids);
    }
  });

  it("a NEW student gets v2: same slots, the corrected row, a tsv2- id, admitted on the NEW hashes; the old text on a v2 sitting is refused", async () => {
    const built = await buildSeriesChapterTest(CT_KEY, ctArgs(seriesChapterWorksheetId("ct-mnew0003-cccccc", "how-do-organisms-reproduce", 4)), { sittings: [] });
    expect(built!.version).toBe(2);
    expect(built!.missingIds).toEqual([]);
    const paper = built!.drawn.paper;
    expect(paper.questions.map((q) => String(q.id))).toEqual(paperVersionSpec(CT_KEY, 2)!.ids);
    expect(paper.questions.map((q) => q.section).join("")).toBe(pinnedSpecOf(CT_KEY)!.sections);
    const q13 = paper.questions[12];
    expect(String(q13.id)).toBe("REPR-EXMPLR-7-SA-009-R2");
    expect(q13.questionText).toContain("fruit fly 8");
    expect(paper.worksheetId.startsWith("ct-ts1p4-how-do-organisms-reproduce--tsv2-")).toBe(true);
    expect(seriesPaperKeyOfWorksheetId(paper.worksheetId)).toBe(CT_KEY);
    const written = subjectiveQuestions(paper);
    expect(admit(bodyOf(paper, written))).toEqual({ key: CT_KEY, ok: true });
    // The v2 sitting carrying the OLD row is refused (a valid id of the OTHER version is not this sitting's question).
    const oldRow = { id: "REPR-EXMPLR-7-SA-009", questionText: "From the internet, gather information" };
    expect(admit(bodyOf(paper, [oldRow]))?.ok).toBe(false);
    // The old sitting carrying the NEW row is refused too.
    expect(admit({ worksheetId: OLD_CT_SITTING, questions: [{ questionId: "REPR-EXMPLR-7-SA-009-R2", questionText: q13.questionText }] } as never)?.ok).toBe(false);
    // A version the paper does not have is refused (fail closed for that sitting only).
    expect(admit({ ...bodyOf(paper, written), worksheetId: paper.worksheetId.replace("--tsv2-", "--tsv3-") })).toEqual({ key: CT_KEY, ok: false, reason: "unknown_paper_version" });
  });
});

describe("TS-VERSION-1 full-length and focus papers", () => {
  it("TS-FM-S18: v1 for a student who sat it (old MCQ), v2 for a new one (replacement MCQ); written set and hashes unchanged; both admitted", async () => {
    const id = (t: string) => seriesMockWorksheetId(`fm-${t}-aaaaaa`, "Science", 18);
    const ident = (w: string) => ({ worksheetId: w, code: "FM-S-#01", name: "x", createdAt: "2026-01-01T00:00:00.000Z" });
    const v1 = await buildSeriesFullMock("Science", 18, ident(id("mnew0004")), { sittings: [id("mold0001")] });
    const v2 = await buildSeriesFullMock("Science", 18, ident(id("mnew0005")), { sittings: [] });
    expect(v1!.version).toBe(1);
    expect(v2!.version).toBe(2);
    const ids1 = v1!.drawn.paper.questions.map((q) => String(q.id));
    const ids2 = v2!.drawn.paper.questions.map((q) => String(q.id));
    expect(ids1).toEqual(pinnedSpecOf("TS-FM-S18")!.ids);
    expect(ids1[13]).toBe("LIGHT-EXMPLR-9-MCQ-003");
    expect(ids2[13]).toBe("LIGHT-NCERT-9-MCQ-002");
    expect(ids2.filter((x, i) => x !== ids1[i])).toEqual(["LIGHT-NCERT-9-MCQ-002"]);
    expect(v2!.drawn.paper.questions[13].answer).toBe("Between the pole of the mirror and its principal focus");
    expect(v2!.drawn.totalMarks).toBe(v1!.drawn.totalMarks);
    for (const b of [v1!, v2!]) {
      const p = b.drawn.paper;
      expect(admit(bodyOf(p, fullMockSubjectiveQuestions(p)))).toEqual({ key: "TS-FM-S18", ok: true });
    }
  });

  it("TS-FS-M-LA-4: v2 carries the corrected proof, same marks and time; admitted on the new hash; v1 for a student who sat it", async () => {
    const set = focusSetOf("FS-M-LA-4")!;
    const ident = (t: string) => ({ worksheetId: focusSetWorksheetId(`fm-${t}-aaaaaa`, set), code: "FM-M-#01", name: "x", createdAt: "2026-01-01T00:00:00.000Z" });
    const v1 = await buildFocusSet(set, ident("mnew0006"), { sittings: [focusSetWorksheetId("fm-mold0002-aaaaaa", set)] });
    const v2 = await buildFocusSet(set, ident("mnew0007"), { sittings: [] });
    expect(v1!.version).toBe(1);
    expect(v2!.version).toBe(2);
    expect(v1!.drawn.paper.questions[0].id).toBe("TRIG-N-EXMPLR-8-LA-001");
    expect(v2!.drawn.paper.questions[0].id).toBe("TRIG-N-EXMPLR-8-LA-001-R2");
    expect(v2!.drawn.paper.questions[0].questionText).not.toContain("Actually");
    expect(v2!.drawn.totalMarks).toBe(v1!.drawn.totalMarks);
    expect(v2!.durationMs).toBe(v1!.durationMs);
    expect(focusSetCodeOfWorksheetId(v2!.drawn.paper.worksheetId)).toBe("FS-M-LA-4");
    expect(seriesPaperKeyOfWorksheetId(v2!.drawn.paper.worksheetId)).toBe("TS-FS-M-LA-4");
    for (const b of [v1!, v2!]) {
      const p = b.drawn.paper;
      expect(admit(bodyOf(p, fullMockSubjectiveQuestions(p)))).toEqual({ key: "TS-FS-M-LA-4", ok: true });
    }
  });
});

describe("TS-VERSION-1 the marker", () => {
  it("client and server read the same version; ids minted before this lane are version 1; the marker is never doubled", () => {
    const cases = [
      "fm-ts1-s5--mabc1234-xyz123",
      "fm-ts1-s5--tsv2-mabc1234-xyz123",
      "ct-ts1p4-how-do-organisms-reproduce--tsv2-mabc-1",
      "fm-tsfs-mla4--tsv12-m-1",
      "fm-ts1-s5--tsv1-m-1",
      "fm-ts1-s5--v2-m-1",
      "fm-mabc-1",
      "",
    ];
    for (const c of cases) expect(server.paperVersionOfWorksheetId(c), c).toBe(paperVersionOfWorksheetId(c));
    expect(cases.map(paperVersionOfWorksheetId)).toEqual([1, 2, 2, 12, 1, 1, 1, 1]);
    // a real minted id: an 8-char base-36 timestamp can never read as a marker
    const minted = seriesMockWorksheetId(`fm-${(1796000000000).toString(36)}-abcdef`, "Science", 5);
    expect(paperVersionOfWorksheetId(minted)).toBe(1);
    expect(withPaperVersion(minted, 2)).toMatch(/^fm-ts1-s5--tsv2-/);
    expect(withPaperVersion(withPaperVersion(minted, 2), 2)).toBe(withPaperVersion(minted, 2));
    expect(withPaperVersion(minted, 1)).toBe(minted);
    // The resume reader (resumablePaper.ts) matches by prefix: a v2 sitting of paper 5 is still paper 5.
    expect(new RegExp("^fm-ts1-[ms]5--").test(withPaperVersion(minted, 2))).toBe(true);
  });
});
