/**
 * TS-VERSION-1 - the Test Series paper VERSIONS. Proves, on the committed files:
 *   1. seriesPaperVersions.json (client) and server/data/testSeriesPaperVersions.json (server) are EXACTLY what paperVersionSwaps.ts
 *      derives from the pinned papers - each version differs from the version before it ONLY in the declared swaps, slot for slot;
 *   2. the pinned papers themselves are untouched (the original files still give 180 + 30 papers, and every version-1 written hash
 *      still matches the raw row text a student already sat);
 *   3. the server loads every version, attached to its paper, with the paper count unchanged (180 + 30), none dropped;
 *   4. every row a version adds is sound for its slot: same chapter, section, marks and format as the row it replaces; a replacement
 *      for a DROPPED row is ledger "publish" and served; a corrected row is a series-only TS-VERSION-1 row; no syllabus hit;
 *   5. the no-repeat rules of the series hold on the LATEST versions (no id or question repeats across a subject's full-length papers
 *      or a chapter's papers).
 * WRITE (regenerate the two files from the swaps table): LT_WRITE_TS_PAPER_VERSIONS=1 pnpm exec vitest run src/lib/testSeries/paperVersions.guard.test.ts
 */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { SYLLABUS_2026_27 } from "../../config/syllabus2026-27";
import { SURFACE_BANNED_PHRASES, bannedSubtopicsFor, buildSyllabusMatcher, foldForCompare, matchFreeText, matchLabel, scanContentForPhrases } from "../../../../scripts/src/syllabusGuard";
import { ensureAllBankChapters } from "../../data/bankChapters/loader";
import { RAW_CANONICAL_QUESTION_BANK, WITHHELD_QUESTION_IDS, canonicalQuestionBank } from "../../data/canonicalQuestionBank";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import { TEST_SERIES_REVISION_ROWS } from "../../data/questionBanks/class10/testSeriesRevisions";
import { SOLUTIONS_SCI_LEDGER } from "../../config/solutionsSciLedger";
import { SOLUTIONS_2_LEDGER } from "../../config/solutions2Ledger";
import { SOLUTIONS_3_BOARD_LEDGER } from "../../config/solutions3BoardLedger";
import { PACK_LEDGER_HELD_IDS, PACK_SYLLABUS_EXCLUDED } from "../packs/packContent";
import { questionKey } from "../../utils/questionKey";
import { canonicalQuestionText, type SeriesPaperIds, type SeriesPaperManifestEntry } from "./paperManifest";
import { PAPER_VERSION_SWAPS } from "./paperVersionSwaps";
import type { FocusSetIds } from "./pinnedFocusSet";
import { focusSetMinutes } from "./focusSets";
import { SERIES_MAX_MOCKS_PER_SUBJECT, seriesChapterTests, seriesTotals } from "./testSeries";
import type { SeriesPaperVersions, SeriesVersionSpec } from "./paperVersions";

const DIR = __dirname;
const SERVER_DIR = resolve(DIR, "../../../server/data");
const CLIENT_VERSIONS = resolve(DIR, "seriesPaperVersions.json");
const SERVER_VERSIONS = resolve(SERVER_DIR, "testSeriesPaperVersions.json");
const readJson = <T,>(f: string) => JSON.parse(readFileSync(f, "utf8")) as T;
const seriesIds = readJson<SeriesPaperIds>(resolve(DIR, "seriesPaperIds.json"));
const focusIds = readJson<FocusSetIds>(resolve(DIR, "focusSetIds.json"));
const serverPapers = readJson<SeriesPaperManifestEntry[]>(resolve(SERVER_DIR, "testSeriesPapers.json"));
const serverFocus = readJson<SeriesPaperManifestEntry[]>(resolve(SERVER_DIR, "testSeriesFocusSets.json"));
const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
const serverChecks = createRequire(import.meta.url)("../../../server/services/testSeriesChecks.cjs") as {
  loadManifest: (file: string | string[], logger: { error: (m: string) => void }) => {
    count: number;
    dropped: number;
    papers: Array<{ key: string; written: Map<string, string>; versions: Map<number, Map<string, string>> }>;
    byKey: Map<string, { key: string; written: Map<string, string>; versions: Map<number, Map<string, string>> }>;
  };
  MANIFEST_FILES: string[];
  canonicalQuestionTextHash: (t: unknown) => string;
};
const rawById = new Map(RAW_CANONICAL_QUESTION_BANK.map((q) => [String(q.id), q] as const));
const LEDGER: Record<string, { status: string }> = { ...SOLUTIONS_SCI_LEDGER, ...SOLUTIONS_2_LEDGER, ...SOLUTIONS_3_BOARD_LEDGER };
const REVISION_IDS = new Set(TEST_SERIES_REVISION_ROWS.map((q) => q.id));

interface VersionServerEntry extends SeriesPaperManifestEntry {
  version: number;
  replaces: Record<string, string>;
}

/** The version-1 spec of a key (the pinned paper). */
function baseSpec(key: string): SeriesVersionSpec {
  const focus = focusIds[key];
  if (focus) return { v: 1, ids: focus.ids, sections: focus.sections, marks: focus.marks, minutes: focus.minutes };
  const s = seriesIds[key];
  if (!s) throw new Error(`no pinned paper ${key}`);
  return { v: 1, ids: s.ids, sections: s.sections };
}
function baseServerEntry(key: string): SeriesPaperManifestEntry {
  const e = [...serverPapers, ...serverFocus].find((x) => x.key === key);
  if (!e) throw new Error(`no server paper ${key}`);
  return e;
}

/** Derive both files from PAPER_VERSION_SWAPS (pure function of the committed pins + the raw bank). */
function derive(): { client: SeriesPaperVersions; server: VersionServerEntry[] } {
  const client: SeriesPaperVersions = {};
  const server: VersionServerEntry[] = [];
  for (const sw of PAPER_VERSION_SWAPS) {
    const list = client[sw.key] ?? [];
    const prev = list.length ? list[list.length - 1] : baseSpec(sw.key);
    if (sw.version !== prev.v + 1) throw new Error(`${sw.key}: version ${sw.version} must follow ${prev.v}`);
    const ids = prev.ids.map((id) => sw.replace[id] ?? id);
    const spec: SeriesVersionSpec = { v: sw.version, ids, sections: prev.sections };
    if (prev.marks !== undefined) {
      const marks = ids.reduce((s, id) => s + (Number(rawById.get(id)?.marks) || 0), 0);
      spec.marks = marks;
      spec.minutes = focusSetMinutes(marks);
    }
    list.push(spec);
    client[sw.key] = list;
    const base = baseServerEntry(sw.key);
    const written = ids.filter((_, i) => spec.sections[i] !== "A");
    const textHashes: Record<string, string> = {};
    // A written row the version KEEPS keeps the pinned hash (same row, same text - a Full-Length row may be a predicted row the raw
    // bank does not hold); only a swapped-in row is hashed, from its raw bank row's text (exactly what the builder serves).
    const swappedIn = new Set(Object.values(sw.replace));
    const prevHashes = list.length > 1 ? server[server.length - 1].textHashes : base.textHashes;
    for (const id of written) {
      if (!swappedIn.has(id) && prevHashes[id]) textHashes[id] = prevHashes[id];
      else {
        const row = rawById.get(id);
        if (!row) throw new Error(`${sw.key}: swapped-in written row ${id} is not in the raw bank`);
        textHashes[id] = sha256(canonicalQuestionText(row.questionText));
      }
    }
    server.push({
      key: base.key,
      version: sw.version,
      subject: base.subject,
      kind: base.kind,
      number: base.number,
      paperCode: base.paperCode,
      topicKey: base.topicKey,
      worksheetIdPrefix: base.worksheetIdPrefix,
      questionIds: ids,
      sectionBEQuestionIds: written,
      textHashes,
      replaces: { ...sw.replace },
    });
  }
  return { client, server };
}

describe("TS-VERSION-1 paper versions", () => {
  beforeAll(async () => {
    await ensureAllBankChapters();
  }, 120_000);

  it("WRITE (LT_WRITE_TS_PAPER_VERSIONS=1 only): regenerates both files from paperVersionSwaps.ts", () => {
    if (process.env.LT_WRITE_TS_PAPER_VERSIONS !== "1") return;
    const { client, server } = derive();
    writeFileSync(CLIENT_VERSIONS, `${JSON.stringify(client)}\n`);
    writeFileSync(SERVER_VERSIONS, `${JSON.stringify(server, null, 2)}\n`);
  });

  it("the committed files are exactly the swaps table's derivation", () => {
    const { client, server } = derive();
    expect(readJson(CLIENT_VERSIONS)).toEqual(client);
    expect(readJson(SERVER_VERSIONS)).toEqual(server);
  });

  it("each version differs from the one before it ONLY in its declared swaps, slot for slot (same length, order and sections)", () => {
    const client = readJson<SeriesPaperVersions>(CLIENT_VERSIONS);
    expect(Object.keys(client).sort()).toEqual(["TS-CT-S07-4", "TS-FM-M13", "TS-FM-S16", "TS-FM-S18", "TS-FM-S5", "TS-FS-M-LA-4"]);
    for (const sw of PAPER_VERSION_SWAPS) {
      const list = client[sw.key];
      const idx = list.findIndex((s) => s.v === sw.version);
      const prev = idx > 0 ? list[idx - 1] : baseSpec(sw.key);
      const cur = list[idx];
      expect(cur.ids.length, sw.key).toBe(prev.ids.length);
      expect(cur.sections, sw.key).toBe(prev.sections);
      const changed = cur.ids.map((id, i) => [prev.ids[i], id] as const).filter(([a, b]) => a !== b);
      expect(Object.fromEntries(changed), sw.key).toEqual(sw.replace);
      for (const old of Object.keys(sw.replace)) expect(prev.ids, `${sw.key} had ${old}`).toContain(old);
    }
  });

  it("the pinned papers are untouched: 180 numbered papers + 30 focus sets, and every version-1 hash still matches the row a student sat", () => {
    expect(serverPapers.length).toBe(180);
    expect(serverPapers.length).toBe(seriesTotals().total);
    expect(serverFocus.length).toBe(30);
    expect(Object.keys(seriesIds).length).toBe(180);
    expect(Object.keys(focusIds).length).toBe(30);
    for (const sw of PAPER_VERSION_SWAPS) {
      const base = baseServerEntry(sw.key);
      for (const id of base.sectionBEQuestionIds) {
        // (a Full-Length row may be a predicted row, which the raw canonical bank does not hold; those rows are not touched here)
        const row = rawById.get(id);
        if (row) expect(base.textHashes[id], `${sw.key} ${id}`).toBe(sha256(canonicalQuestionText(row.questionText)));
      }
      // The old rows are still in the raw bank, unchanged in place, so a version-1 sitting rebuilds and grades as before.
      for (const old of Object.keys(sw.replace)) expect(rawById.has(old), old).toBe(true);
    }
  });

  it("the SERVER loads every version, attached to its paper; papers stay 180 + 30; none dropped; no error", () => {
    const errors: string[] = [];
    const m = serverChecks.loadManifest(serverChecks.MANIFEST_FILES, { error: (e) => errors.push(e) });
    expect(errors).toEqual([]);
    expect(m.count).toBe(210);
    expect(m.dropped).toBe(0);
    const server = readJson<VersionServerEntry[]>(SERVER_VERSIONS);
    for (const e of server) {
      const p = m.byKey.get(e.key);
      expect(p, e.key).toBeTruthy();
      const w = p!.versions.get(e.version);
      expect(w, `${e.key} v${e.version}`).toBeTruthy();
      expect([...w!.keys()]).toEqual(e.sectionBEQuestionIds);
      const swappedIn = new Set(Object.values(e.replaces));
      for (const id of e.sectionBEQuestionIds) {
        // a kept written row keeps the pinned hash; a swapped-in one hashes its raw row's text
        if (swappedIn.has(id)) expect(w!.get(id), id).toBe(serverChecks.canonicalQuestionTextHash(rawById.get(id)?.questionText));
        else expect(w!.get(id), id).toBe(baseServerEntry(e.key).textHashes[id]);
      }
      // Version 1 of the same paper is exactly the pinned entry (old sittings keep their hashes).
      const base = baseServerEntry(e.key);
      expect([...p!.written.entries()]).toEqual(base.sectionBEQuestionIds.map((id) => [id, base.textHashes[id]]));
    }
  });

  it("every swapped-in row is sound for its slot (same chapter, section, marks, format); drop replacements are ledger publish and served; corrections are series-only revision rows", () => {
    const served = new Set(canonicalQuestionBank.map((q) => String(q.id)));
    for (const sw of PAPER_VERSION_SWAPS) {
      for (const [oldId, newId] of Object.entries(sw.replace)) {
        const a = rawById.get(oldId) as CanonicalQuestion;
        const b = rawById.get(newId) as CanonicalQuestion;
        expect(b, newId).toBeTruthy();
        expect([b.subject, b.topicKey, b.section, Number(b.marks), b.format], `${sw.key} ${newId}`).toEqual([a.subject, a.topicKey, a.section, Number(a.marks), a.format]);
        expect(PACK_SYLLABUS_EXCLUDED.has(newId), newId).toBe(false);
        if (REVISION_IDS.has(newId)) {
          expect(newId, "a corrected row is the old id + -R2").toBe(`${oldId}-R2`);
          expect(WITHHELD_QUESTION_IDS.has(newId), `${newId} is series-only`).toBe(true);
        } else {
          expect(LEDGER[newId]?.status, `${newId} ledger`).toBe("publish");
          expect(served.has(newId), `${newId} served`).toBe(true);
          expect(PACK_LEDGER_HELD_IDS.has(newId), newId).toBe(false);
        }
        if (b.options) expect(b.options, `${newId} key is an option`).toContain(b.answer);
      }
    }
    // Every revision row is used by exactly one version (no orphan).
    const used = new Set(PAPER_VERSION_SWAPS.flatMap((s) => Object.values(s.replace)));
    for (const id of REVISION_IDS) expect(used.has(id), id).toBe(true);
  });

  it("no syllabus hit on any swapped-in row (banned sub-topic, OUT item, OUT phrase, surface phrase)", () => {
    const matcher = buildSyllabusMatcher(SYLLABUS_2026_27 as never);
    for (const sw of PAPER_VERSION_SWAPS) {
      for (const newId of Object.values(sw.replace)) {
        const q = rawById.get(newId) as CanonicalQuestion;
        const banned = new Set(bannedSubtopicsFor(q.subject as "Maths" | "Science").map(foldForCompare));
        const hits: string[] = [];
        const sub = String(q.subtopic ?? "");
        if (banned.has(foldForCompare(sub))) hits.push(`banned ${sub}`);
        if (sub && matchLabel(sub, matcher, q.topicKey)) hits.push(`OUT ${sub}`);
        for (const t of [q.questionText, ...(q.options ?? []), ...(q.solutionSteps ?? []), q.finalAnswer ?? "", q.answer ?? ""]) {
          for (const h of matchFreeText(String(t), matcher, q.topicKey)) hits.push(`OUT phrase ${h.term.term}`);
          for (const [p] of scanContentForPhrases(String(t), SURFACE_BANNED_PHRASES)) hits.push(`surface ${p}`);
        }
        expect(hits, newId).toEqual([]);
      }
    }
  });

  it("the series' no-repeat rules hold on the LATEST versions (full-length per subject; a chapter's 5 papers), by id and by question", () => {
    const client = readJson<SeriesPaperVersions>(CLIENT_VERSIONS);
    const latest = (key: string) => {
      const l = client[key];
      return l && l.length ? l[l.length - 1].ids : seriesIds[key].ids;
    };
    const swappedIn = new Set(PAPER_VERSION_SWAPS.flatMap((x) => Object.values(x.replace)));
    for (const s of ["M", "S"]) {
      const seen = new Map<string, string>();
      const rows: Array<[string, string]> = [];
      for (let n = 1; n <= SERIES_MAX_MOCKS_PER_SUBJECT; n += 1) {
        const key = `TS-FM-${s}${n}`;
        for (const id of latest(key)) {
          expect(seen.has(id), `${key} repeats ${id} from ${seen.get(id)}`).toBe(false);
          seen.set(id, key);
          rows.push([id, key]);
        }
      }
      // A swapped-in row is not the same QUESTION (normalised text) as any other row on the subject's full-length papers.
      for (const [id, key] of rows) {
        if (!swappedIn.has(id)) continue;
        const qk = questionKey(rawById.get(id) as CanonicalQuestion);
        const clash = rows.filter(([o]) => o !== id && rawById.get(o) && questionKey(rawById.get(o) as CanonicalQuestion) === qk);
        expect(clash, `${key} ${id}`).toEqual([]);
      }
    }
    for (const c of seriesChapterTests().filter((t) => t.paper === 1)) {
      const seen = new Set<string>();
      for (let k = 1; k <= 5; k += 1) {
        const key = k === 1 ? `TS-${c.code}` : `TS-${c.code}-${k}`;
        for (const id of latest(key)) {
          expect(seen.has(id), `${key} repeats ${id}`).toBe(false);
          seen.add(id);
        }
      }
    }
    // The focus set's version keeps its marks (a dropped LA is replaced by an LA of the same marks).
    expect(client["TS-FS-M-LA-4"][0].marks).toBe(focusIds["TS-FS-M-LA-4"].marks);
    expect(client["TS-FS-M-LA-4"][0].minutes).toBe(focusIds["TS-FS-M-LA-4"].minutes);
  });
});
