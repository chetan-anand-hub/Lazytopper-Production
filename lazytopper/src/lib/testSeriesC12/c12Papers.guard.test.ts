// @vitest-environment node
/**
 * C12-TS-PAPERS-1 GUARD - the Class 12 Maths Test Series papers (Standard 041 + Applied 241; 30 chapter tests + 50 full-length
 * papers each). Every rule is checked on EVERY committed paper (all 160) AND on a fresh build, re-derived from the bank rows (not from
 * the assembler's own metadata):
 *   full length  A 18 MCQ + 2 A-R (1 each), B 5x2, C 6x3, D 4x5, E 3 case x4 = 80; unit marks = the 2026-27 unit blueprint;
 *                >= 40 CBQ marks; no row in more than 12 of a product's 50 papers.
 *   chapter test A 6x1 objective, B 4x2, C 3x3, D 2 x (5 long | 4 case); every row from the test's own chapters.
 *   every paper  ids resolve in that product's Class 12 bank; eligible (no Challenge, no "[Figure", objective keys resolve); no
 *                duplicate row; one row per family (variantFamily / OR siblings / same stem); every row has a solve time.
 *   manifests    client and server agree; written ids = Sections B-E; text hashes = the SERVER's canonicalQuestionTextHash of the
 *                bank text; the server loader admits all 160 papers alone and together with the Class 10 files (no key / prefix
 *                collision); Class 10 worksheet-id parsing never claims a C12 prefix; the generator leaves the Class 10 files untouched.
 * Regenerate: `pnpm --filter lazytopper run gen:c12-test-series-manifest` (sets LT_WRITE_C12_TEST_SERIES_MANIFEST=1 for this file).
 */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import { class12MathsBank } from "../../data/questionBanks/class12/maths/index";
import { class12AppliedMathsBank } from "../../data/questionBanks/class12/applied-maths/index";
import { C12_MATHS_SOLVE_MINUTES } from "../../data/solveTime/class12Maths";
import { seriesKeyOfWorksheetId } from "../testSeries/testSeries";
import {
  C12_CHAPTER_TESTS_PER_PRODUCT,
  C12_FM_MAX_PAPERS_PER_ROW,
  C12_FM_MIN_CBQ_MARKS,
  C12_FULL_PAPERS_PER_PRODUCT,
  C12_MATHS_PRODUCTS,
  C12_PRODUCTS,
  C12_UNITS,
  FAMILY_OF,
  c12ChapterTests,
  c12FullPapers,
  unitOfChapter,
  type C12MathsProduct,
} from "./c12Catalogue";
import { familyIndex, ineligibleReason } from "./c12Eligibility";
import { buildC12Manifest, serializeC12Manifest, serializeC12PaperIds, type C12ManifestEntry, type C12PaperIds } from "./c12Manifest";

const SERVER_FILE = resolve(__dirname, "../../../server/data/testSeriesPapersC12.json");
const CLIENT_FILE = resolve(__dirname, "c12PaperIds.json");
const CLASS10_FILES = [
  resolve(__dirname, "../../../server/data/testSeriesPapers.json"),
  resolve(__dirname, "../../../server/data/testSeriesFocusSets.json"),
  resolve(__dirname, "../../../server/data/testSeriesPaperVersions.json"),
  resolve(__dirname, "../testSeries/seriesPaperIds.json"),
  resolve(__dirname, "../testSeries/focusSetIds.json"),
];

const serverChecks = createRequire(import.meta.url)("../../../server/services/testSeriesChecks.cjs") as {
  canonicalQuestionTextHash: (t: unknown) => string;
  loadManifest: (file: string | string[], logger: { error: (m: string) => void }) => { count: number; dropped: number };
};
const quietLogger = { error: () => undefined };

const BANKS: Record<C12MathsProduct, readonly CanonicalQuestion[]> = { standard: class12MathsBank, applied: class12AppliedMathsBank };
const PRODUCT_OF_FAMILY = { "c12-std": "standard", "c12-app": "applied" } as const;

type AppliedMinutes = { SOLVE_MINUTES: Readonly<Record<string, number>> };
const APPLIED_MAPS = import.meta.glob<AppliedMinutes>("../../data/questionBanks/class12/applied-maths/solveTime/*.minutes.ts", { eager: true });
const APPLIED_MINUTES: Record<string, number> = Object.assign({}, ...Object.values(APPLIED_MAPS).map((m) => m.SOLVE_MINUTES));
const SOLVE: Record<C12MathsProduct, Readonly<Record<string, number>>> = { standard: C12_MATHS_SOLVE_MINUTES, applied: APPLIED_MINUTES };

const sha = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex");

const FM_SECTIONS = "A".repeat(20) + "B".repeat(5) + "C".repeat(6) + "D".repeat(4) + "E".repeat(3);
const CT_SECTIONS = "AAAAAABBBBCCCDD";

/** Every rule violation of a set of papers (empty = PASS). Re-derives everything from the bank rows. */
function violations(entries: readonly C12ManifestEntry[], ids: C12PaperIds): string[] {
  const errs: string[] = [];
  const ctx = Object.fromEntries(
    C12_MATHS_PRODUCTS.map((p) => {
      const bank = BANKS[p];
      return [p, { byId: new Map(bank.map((q) => [String(q.id), q])), fam: familyIndex(bank), units: unitOfChapter(p) }];
    }),
  ) as Record<C12MathsProduct, { byId: Map<string, CanonicalQuestion>; fam: Map<string, string>; units: Map<string, string> }>;
  const fmUse = new Map<string, number>();
  for (const e of entries) {
    const at = e.key;
    const product = (PRODUCT_OF_FAMILY as Partial<Record<string, C12MathsProduct>>)[e.family];
    if (!product) {
      errs.push(`${at}: unknown family ${String(e.family)}`);
      continue;
    }
    const { byId, fam, units } = ctx[product];
    const spec = ids[e.key];
    if (!spec) errs.push(`${at}: missing from the client file`);
    else {
      if (JSON.stringify(spec.ids) !== JSON.stringify(e.questionIds)) errs.push(`${at}: client and server ids differ`);
      if (spec.family !== e.family) errs.push(`${at}: client and server family differ`);
    }
    const sections = spec?.sections ?? "";
    if (new Set(e.questionIds).size !== e.questionIds.length) errs.push(`${at}: duplicate row`);
    const rows: CanonicalQuestion[] = [];
    for (const id of e.questionIds) {
      const q = byId.get(id);
      if (!q) errs.push(`${at}: ${id} is not in the ${product} Class 12 bank`);
      else rows.push(q);
    }
    if (rows.length !== e.questionIds.length) continue;
    const famSeen = new Map<string, string>();
    rows.forEach((q, i) => {
      const id = String(q.id);
      const why = ineligibleReason(q);
      if (why) errs.push(`${at}: ${id} is ineligible (${why})`);
      if (/(^|-)CH-/.test(id)) errs.push(`${at}: ${id} is a Challenge row`);
      if (/\[Figure/i.test(q.questionText)) errs.push(`${at}: ${id} prints [Figure`);
      const f = fam.get(id) as string;
      if (famSeen.has(f)) errs.push(`${at}: ${id} and ${famSeen.get(f)} are one family`);
      famSeen.set(f, id);
      const vf = (q as CanonicalQuestion & { variantFamily?: string }).variantFamily;
      if (vf && rows.some((r, j) => j !== i && (r as CanonicalQuestion & { variantFamily?: string }).variantFamily === vf))
        errs.push(`${at}: ${id} shares variantFamily ${vf}`);
      const sib = id.replace(/(\d)[a-zA-Z]$/, "$1");
      if (sib !== id && rows.some((r, j) => j !== i && String(r.id) !== id && String(r.id).replace(/(\d)[a-zA-Z]$/, "$1") === sib))
        errs.push(`${at}: ${id} has its OR sibling on the paper`);
      if (!Object.prototype.hasOwnProperty.call(SOLVE[product], id)) errs.push(`${at}: ${id} has no solve time`);
    });
    const written = rows.filter((_, i) => sections[i] !== "A").map((q) => String(q.id));
    if (JSON.stringify(written) !== JSON.stringify(e.sectionBEQuestionIds)) errs.push(`${at}: written ids are not Sections B-E`);
    for (const id of written) {
      const h = serverChecks.canonicalQuestionTextHash((byId.get(id) as CanonicalQuestion).questionText);
      if (e.textHashes[id] !== h) errs.push(`${at}: ${id} text hash does not match the server's hash of the bank text`);
    }
    if (Object.keys(e.textHashes).length !== written.length) errs.push(`${at}: textHashes has extra ids`);
    const marks = rows.reduce((s, q) => s + Number(q.marks), 0);
    if (e.kind === "mock") {
      if (sections !== FM_SECTIONS) errs.push(`${at}: sections ${sections}`);
      const want: Record<string, number> = { A: 1, B: 2, C: 3, D: 5, E: 4 };
      rows.forEach((q, i) => {
        if (q.section !== sections[i] || Number(q.marks) !== want[sections[i]]) errs.push(`${at}: ${q.id} section/marks ${q.section}/${q.marks} in slot ${sections[i]}`);
        if (sections[i] === "E" && q.format !== "Case-Based") errs.push(`${at}: ${q.id} in E is not a case study`);
      });
      const a = rows.filter((_, i) => sections[i] === "A");
      const ar = a.filter((q) => q.format === "Assertion-Reasoning").length;
      const mcq = a.filter((q) => q.format === "MCQ").length;
      if (ar !== 2 || mcq !== 18) errs.push(`${at}: Section A has ${mcq} MCQ + ${ar} A-R`);
      if (marks !== 80) errs.push(`${at}: ${marks} marks`);
      const byUnit = new Map<string, number>();
      for (const q of rows) byUnit.set(units.get(q.topicKey) ?? "?", (byUnit.get(units.get(q.topicKey) ?? "?") ?? 0) + Number(q.marks));
      for (const u of C12_UNITS[product]) if ((byUnit.get(u.unit) ?? 0) !== u.marks) errs.push(`${at}: unit ${u.unit} has ${byUnit.get(u.unit) ?? 0} marks, blueprint ${u.marks}`);
      if (byUnit.has("?")) errs.push(`${at}: a row outside the syllabus units`);
      const cbq = rows.filter((q) => q.isCompetencyBased === true).reduce((s, q) => s + Number(q.marks), 0);
      if (cbq < C12_FM_MIN_CBQ_MARKS) errs.push(`${at}: ${cbq} CBQ marks`);
      for (const q of rows) fmUse.set(`${product}|${q.id}`, (fmUse.get(`${product}|${q.id}`) ?? 0) + 1);
    } else {
      if (sections !== CT_SECTIONS) errs.push(`${at}: sections ${sections}`);
      const def = c12ChapterTests(product).find((d) => d.key === e.key);
      if (!def) errs.push(`${at}: not in the catalogue`);
      rows.forEach((q, i) => {
        const s = sections[i];
        const ok =
          s === "D" ? (q.section === "D" && q.marks === 5) || (q.section === "E" && q.marks === 4 && q.format === "Case-Based") : q.section === s && Number(q.marks) === { A: 1, B: 2, C: 3 }[s as "A" | "B" | "C"];
        if (!ok) errs.push(`${at}: ${q.id} (${q.section}/${q.marks}) in slot ${s}`);
        if (def && !def.topicKeys.includes(q.topicKey)) errs.push(`${at}: ${q.id} is from ${q.topicKey}, outside the test's chapters`);
      });
      if (marks < 31 || marks > 33) errs.push(`${at}: ${marks} marks`);
    }
  }
  for (const [k, n] of fmUse) if (n > C12_FM_MAX_PAPERS_PER_ROW) errs.push(`${k} is on ${n} full papers (cap ${C12_FM_MAX_PAPERS_PER_ROW})`);
  return errs;
}

function catalogueErrors(entries: readonly C12ManifestEntry[]): string[] {
  const errs: string[] = [];
  const want = C12_MATHS_PRODUCTS.flatMap((p) => [...c12ChapterTests(p), ...c12FullPapers(p)]);
  if (entries.length !== want.length) errs.push(`${entries.length} entries, catalogue ${want.length}`);
  want.forEach((d, i) => {
    const e = entries[i];
    if (!e || e.key !== d.key || e.worksheetIdPrefix !== d.worksheetIdPrefix || e.paperCode !== d.paperCode || e.family !== d.family || e.number !== d.number)
      errs.push(`entry ${i} does not match catalogue ${d.key}`);
  });
  return errs;
}

const readServer = () => JSON.parse(readFileSync(SERVER_FILE, "utf8")) as C12ManifestEntry[];
const readClient = () => JSON.parse(readFileSync(CLIENT_FILE, "utf8")) as C12PaperIds;

describe("C12 Test Series papers", () => {
  it("WRITE (LT_WRITE_C12_TEST_SERIES_MANIFEST=1 only): rebuilds both C12 files and never touches a Class 10 file", () => {
    if (process.env.LT_WRITE_C12_TEST_SERIES_MANIFEST !== "1") return;
    const before = CLASS10_FILES.map(sha);
    const b = buildC12Manifest(BANKS, serverChecks.canonicalQuestionTextHash);
    writeFileSync(SERVER_FILE, serializeC12Manifest(b.entries));
    writeFileSync(CLIENT_FILE, serializeC12PaperIds(b.paperIds));
    expect(CLASS10_FILES.map(sha)).toEqual(before);
  });

  it("catalogue: 30 chapter tests + 50 full-length papers per product, unique keys and prefixes", () => {
    for (const p of C12_PRODUCTS) {
      expect(c12ChapterTests(p)).toHaveLength(C12_CHAPTER_TESTS_PER_PRODUCT);
      expect(c12FullPapers(p)).toHaveLength(C12_FULL_PAPERS_PER_PRODUCT);
      for (const d of [...c12ChapterTests(p), ...c12FullPapers(p)]) expect(d.family).toBe(FAMILY_OF[p]);
    }
    const all = C12_PRODUCTS.flatMap((p) => [...c12ChapterTests(p), ...c12FullPapers(p)]);
    // CHEM-PRODUCT-1: 3 products x 80 (Standard, Applied, Chemistry); no prefix is a prefix of another.
    expect(new Set(all.map((d) => d.key)).size).toBe(240);
    expect(new Set(all.map((d) => d.worksheetIdPrefix)).size).toBe(240);
    for (const a of all) for (const b of all) if (a !== b) expect(b.worksheetIdPrefix.startsWith(a.worksheetIdPrefix), `${a.key} / ${b.key}`).toBe(false);
    // Chemistry: every one of the 10 chapters 3x, "<Chapter>, Paper 1..3", codes C12C-CT-01..30 / C12C-FM-01..50, keys TS12C-.
    const chem = c12ChapterTests("chemistry");
    expect(chem.map((d) => d.paperCode)).toEqual(Array.from({ length: 30 }, (_, i) => `C12C-CT-${String(i + 1).padStart(2, "0")}`));
    expect(chem.slice(0, 3).map((d) => d.title)).toEqual(["Solutions, Paper 1", "Solutions, Paper 2", "Solutions, Paper 3"]);
    expect(chem[29].title).toBe("Biomolecules, Paper 3");
    expect(chem.every((d) => d.key.startsWith("TS12C-CT-") && d.worksheetIdPrefix.startsWith("ct-c12c-") && d.topicKeys.length === 1)).toBe(true);
    expect(c12FullPapers("chemistry").map((d) => d.paperCode)).toEqual(Array.from({ length: 50 }, (_, i) => `C12C-FM-${String(i + 1).padStart(2, "0")}`));
    expect(c12FullPapers("chemistry")[0].title).toBe("Chemistry (043) Full-Length Paper 1");
    expect(C12_UNITS.chemistry.reduce((s, u) => s + u.marks, 0)).toBe(70);
    // Standard: every chapter 2x, the four heaviest 3x.
    const std = new Map<string, number>();
    for (const d of c12ChapterTests("standard")) std.set(d.topicKeys[0], (std.get(d.topicKeys[0]) ?? 0) + 1);
    expect(std.size).toBe(13);
    expect([...std.values()].filter((n) => n === 3)).toHaveLength(4);
    // Applied: every one of the 23 chapters is in at least one test; a test's chapters share one unit. The one exception is
    // Unit V: inferential statistics is the unit's only chapter and has no 4/5-mark row, so it pairs with Unit VI (time series).
    const units = unitOfChapter("applied");
    expect(new Set(c12ChapterTests("applied").flatMap((d) => d.topicKeys)).size).toBe(units.size);
    for (const d of c12ChapterTests("applied")) {
      const us = [...new Set(d.topicKeys.map((k) => units.get(k)))].sort().join("+");
      expect(us === "V+VI" || !us.includes("+"), `${d.title}: ${us}`).toBe(true);
    }
  });

  it("unit blueprints total 80 (Standard read from the curriculum registry; Applied 11/10/15/10/5/6/15/8)", () => {
    expect(C12_UNITS.standard.map((u) => u.marks)).toEqual([8, 10, 35, 14, 5, 8]);
    expect(C12_UNITS.applied.map((u) => u.marks)).toEqual([11, 10, 15, 10, 5, 6, 15, 8]);
  });

  it("the COMMITTED 160 papers meet every rule over the current Class 12 banks", () => {
    const entries = readServer();
    expect(catalogueErrors(entries)).toEqual([]);
    expect(violations(entries, readClient())).toEqual([]);
    expect(Object.keys(readClient()).sort()).toEqual(entries.map((e) => e.key).sort());
  });

  it("a FRESH build meets every rule too, and is deterministic", () => {
    const h = serverChecks.canonicalQuestionTextHash;
    const a = buildC12Manifest(BANKS, h);
    const b = buildC12Manifest(BANKS, h);
    expect(serializeC12Manifest(a.entries)).toBe(serializeC12Manifest(b.entries));
    expect(catalogueErrors(a.entries)).toEqual([]);
    expect(violations(a.entries, a.paperIds)).toEqual([]);
  }, 120_000);

  it("the rule checker bites (synthetic breakages are reported)", () => {
    const entries = readServer();
    const ids = readClient();
    const fm = entries.find((e) => e.kind === "mock") as C12ManifestEntry;
    const dup = { ...fm, questionIds: [...fm.questionIds] };
    dup.questionIds[1] = dup.questionIds[0];
    const swap = { ...fm, textHashes: { ...fm.textHashes, [fm.sectionBEQuestionIds[0]]: "0".repeat(64) } };
    const alien = { ...fm, questionIds: [...fm.questionIds.slice(0, -1), "C12M-NOPE-1"] };
    for (const bad of [dup, swap, alien]) {
      const v = violations([bad], { [fm.key]: { ...ids[fm.key], ids: bad.questionIds } });
      expect(v.length, JSON.stringify(v)).toBeGreaterThan(0);
    }
  });

  it("server loader admits all 160 C12 papers, alone and together with the Class 10 manifests (no key / prefix collision)", () => {
    const alone = serverChecks.loadManifest(SERVER_FILE, quietLogger);
    expect(alone.count).toBe(160);
    expect(alone.dropped).toBe(0);
    const c10 = CLASS10_FILES.slice(0, 3);
    const c10Only = serverChecks.loadManifest(c10, quietLogger);
    const both = serverChecks.loadManifest([...c10, SERVER_FILE], quietLogger);
    expect(both.dropped).toBe(c10Only.dropped);
    expect(both.count).toBe(c10Only.count + 160);
  });

  it("no C12 prefix or key collides with a Class 10 one, and Class 10 id parsing never claims a C12 worksheet", () => {
    const c10 = CLASS10_FILES.slice(0, 3).flatMap((f) => JSON.parse(readFileSync(f, "utf8")) as Array<{ key: string; worksheetIdPrefix: string }>);
    const c12 = readServer();
    for (const e of c12) {
      for (const o of c10) {
        expect(e.worksheetIdPrefix.startsWith(o.worksheetIdPrefix) || o.worksheetIdPrefix.startsWith(e.worksheetIdPrefix)).toBe(false);
        expect(e.key).not.toBe(o.key);
      }
      expect(seriesKeyOfWorksheetId(`${e.worksheetIdPrefix}x-1`)).toBeNull();
    }
  });

  it("Class 12 rows are read only from the Class 12 bank indexes (no canonicalQuestionBank / Class 10 loader import here)", () => {
    for (const f of readdirSync(__dirname).filter((n) => /\.ts$/.test(n) && !n.endsWith(".test.ts"))) {
      const src = readFileSync(resolve(__dirname, f), "utf8");
      expect(src, f).not.toMatch(/(from|import\()\s*["'][^"']*(canonicalQuestionBank|bankChapters\/loader)/);
    }
    expect(existsSync(SERVER_FILE)).toBe(true);
  });
});
