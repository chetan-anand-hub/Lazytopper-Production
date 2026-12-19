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
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import { class12MathsBank } from "../../data/questionBanks/class12/maths/index";
import { class12AppliedMathsBank } from "../../data/questionBanks/class12/applied-maths/index";
import { C12_MATHS_SOLVE_MINUTES } from "../../data/solveTime/class12Maths";
import { seriesKeyOfWorksheetId } from "../testSeries/testSeries";
import {
  C12_CHAPTER_TESTS_PER_PRODUCT,
  C12_FM_BLUEPRINT_OF,
  C12_FM_MAX_PAPERS_PER_ROW,
  C12_FM_MIN_CBQ_MARKS_OF,
  C12_FM_TOTAL_MARKS_OF,
  C12_FULL_PAPERS_PER_PRODUCT,
  C12_MATHS_PRODUCTS,
  C12_PRODUCTS,
  C12_UNITS,
  FAMILY_OF,
  c12ChapterTests,
  c12FullPapers,
  c12CaseSection,
  c12FmSections,
  c12SectionMarks,
  unitOfChapter,
  type C12MathsProduct,
  type C12Product,
} from "./c12Catalogue";
import { familyIndex, ineligibleReason } from "./c12Eligibility";
import { buildC12Manifest, serializeC12Manifest, serializeC12PaperIds, type C12ManifestEntry, type C12PaperIds } from "./c12Manifest";
import { C12_FM_OR_OF } from "./c12Assemble";

const SERVER_FILE = resolve(__dirname, "../../../server/data/testSeriesPapersC12.json");
const CLIENT_FILE = resolve(__dirname, "c12PaperIds.json");
// CHEM-PRODUCT-1: the Chemistry (043) pins - lane CHEM-PAPERS writes both (same shapes, family "c12-chem"); checked by the SAME rules.
const CHEM_SERVER_FILE = resolve(__dirname, "../../../server/data/testSeriesPapersC12Chem.json");
const CHEM_CLIENT_FILE = resolve(__dirname, "c12ChemPaperIds.json");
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
// CHEM-PRODUCT-1: the Chemistry bank (CHEM-INFRA), read through a glob so this guard runs before the folder exists (then: no rows).
const CHEM_BANK_MOD = import.meta.glob<{ class12ChemistryBank?: readonly CanonicalQuestion[] }>("../../data/questionBanks/class12/chemistry/index.ts", { eager: true });
const CHEM_BANK: readonly CanonicalQuestion[] = Object.values(CHEM_BANK_MOD)[0]?.class12ChemistryBank ?? [];
const ALL_BANKS: Record<C12Product, readonly CanonicalQuestion[]> = { ...BANKS, chemistry: CHEM_BANK };
const PRODUCT_OF_FAMILY = { "c12-std": "standard", "c12-app": "applied", "c12-chem": "chemistry" } as const;

type AppliedMinutes = { SOLVE_MINUTES: Readonly<Record<string, number>> };
const APPLIED_MAPS = import.meta.glob<AppliedMinutes>("../../data/questionBanks/class12/applied-maths/solveTime/*.minutes.ts", { eager: true });
const APPLIED_MINUTES: Record<string, number> = Object.assign({}, ...Object.values(APPLIED_MAPS).map((m) => m.SOLVE_MINUTES));
const SOLVE: Record<C12MathsProduct, Readonly<Record<string, number>>> = { standard: C12_MATHS_SOLVE_MINUTES, applied: APPLIED_MINUTES };
/** A row's solve time: Maths from its solve-time index; Chemistry from the row's own `minutes` (plan of record row JSON). */
const hasSolveTime = (product: C12Product, q: CanonicalQuestion): boolean =>
  product === "chemistry"
    ? typeof (q as CanonicalQuestion & { minutes?: unknown }).minutes === "number" && ((q as CanonicalQuestion & { minutes: number }).minutes > 0)
    : Object.prototype.hasOwnProperty.call(SOLVE[product], String(q.id));

const sha = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex");

const CT_SECTIONS = "AAAAAABBBBCCCDD";

/** Every rule violation of a set of papers (empty = PASS). Re-derives everything from the bank rows. */
function violations(entries: readonly C12ManifestEntry[], ids: C12PaperIds): string[] {
  const errs: string[] = [];
  const ctx = Object.fromEntries(
    C12_PRODUCTS.map((p) => {
      const bank = ALL_BANKS[p];
      return [p, { byId: new Map(bank.map((q) => [String(q.id), q])), fam: familyIndex(bank), units: unitOfChapter(p) }];
    }),
  ) as Record<C12Product, { byId: Map<string, CanonicalQuestion>; fam: Map<string, string>; units: Map<string, string> }>;
  const fmUse = new Map<string, number>();
  for (const e of entries) {
    const at = e.key;
    const product = (PRODUCT_OF_FAMILY as Partial<Record<string, C12Product>>)[e.family];
    if (!product) {
      errs.push(`${at}: unknown family ${String(e.family)}`);
      continue;
    }
    const { byId, fam, units } = ctx[product];
    const spec = ids[e.key];
    // TS-OR-CHOICE-1: the server lists each OR alternative AFTER the paper's own rows (questionIds, sectionBEQuestionIds, textHashes);
    // the client pins the paper's rows in `ids` and the pairs in `or`. A paper without choices has neither `or` nor `orPairs`.
    const pairs = Object.entries(e.orPairs ?? {});
    const paperIds = e.questionIds.slice(0, e.questionIds.length - pairs.length);
    const altIds = e.questionIds.slice(paperIds.length);
    if (!spec) errs.push(`${at}: missing from the client file`);
    else {
      if (JSON.stringify(spec.ids) !== JSON.stringify(paperIds)) errs.push(`${at}: client and server ids differ`);
      if (spec.family !== e.family) errs.push(`${at}: client and server family differ`);
      if (JSON.stringify(spec.or ?? {}) !== JSON.stringify(e.orPairs ?? {})) errs.push(`${at}: client and server OR pairs differ`);
    }
    const pairOrder = paperIds.filter((id) => e.orPairs && Object.prototype.hasOwnProperty.call(e.orPairs, id)).map((id) => (e.orPairs as Record<string, string>)[id]);
    if (JSON.stringify(altIds) !== JSON.stringify(pairOrder) || pairOrder.length !== pairs.length) errs.push(`${at}: OR alternatives are not listed after the paper's rows, in paper order`);
    const sections = spec?.sections ?? "";
    if (new Set(e.questionIds).size !== e.questionIds.length) errs.push(`${at}: duplicate row`);
    const rows: CanonicalQuestion[] = [];
    for (const id of paperIds) {
      const q = byId.get(id);
      if (!q) errs.push(`${at}: ${id} is not in the ${product} Class 12 bank`);
      else rows.push(q);
    }
    if (rows.length !== paperIds.length) continue;
    // TS-OR-CHOICE-1: every alternative is an eligible row of the SAME stored section, marks and case-ness as its slot's row, never in
    // Section A, of a family on no other row or alternative of the paper, from the slot's unit (full paper) / the test's chapters.
    const ctDef = e.kind === "chapter" ? c12ChapterTests(product).find((d) => d.key === e.key) : undefined;
    const famOnPaper = new Map(rows.map((q) => [fam.get(String(q.id)) as string, String(q.id)]));
    for (const [pid, aid] of pairs) {
      const p = byId.get(pid);
      const a = byId.get(aid);
      const i = paperIds.indexOf(pid);
      if (!p || i < 0) { errs.push(`${at}: OR pair names ${pid}, not a row of the paper`); continue; }
      if (!a) { errs.push(`${at}: OR alternative ${aid} is not in the ${product} Class 12 bank`); continue; }
      const why = ineligibleReason(a, product);
      if (why) errs.push(`${at}: OR alternative ${aid} is ineligible (${why})`);
      if (sections[i] === "A") errs.push(`${at}: Section A slot ${pid} has an OR alternative`);
      if (String(a.section) !== String(p.section) || Number(a.marks) !== Number(p.marks)) errs.push(`${at}: OR ${pid} (${p.section}/${p.marks}) vs ${aid} (${a.section}/${a.marks})`);
      if ((a.format === "Case-Based") !== (p.format === "Case-Based")) errs.push(`${at}: OR ${pid} / ${aid} mixes a case study with a non-case question`);
      if (e.kind === "mock" && units.get(a.topicKey) !== units.get(p.topicKey)) errs.push(`${at}: OR ${aid} is from another unit than ${pid}`);
      if (ctDef && !ctDef.topicKeys.includes(a.topicKey)) errs.push(`${at}: OR ${aid} is outside the test's chapters`);
      const f = fam.get(aid) as string;
      if (famOnPaper.has(f)) errs.push(`${at}: OR ${aid} and ${famOnPaper.get(f)} are one family`);
      famOnPaper.set(f, aid);
      if (!hasSolveTime(product, a)) errs.push(`${at}: OR ${aid} has no solve time`);
      if (e.kind === "mock") fmUse.set(`${product}|${aid}`, (fmUse.get(`${product}|${aid}`) ?? 0) + 1);
    }
    const famSeen = new Map<string, string>();
    rows.forEach((q, i) => {
      const id = String(q.id);
      const why = ineligibleReason(q, product);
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
      if (!hasSolveTime(product, q)) errs.push(`${at}: ${id} has no solve time`);
    });
    const written = [...rows.filter((_, i) => sections[i] !== "A").map((q) => String(q.id)), ...altIds];
    if (JSON.stringify(written) !== JSON.stringify(e.sectionBEQuestionIds)) errs.push(`${at}: written ids are not Sections B-E (then the OR alternatives)`);
    for (const id of written) {
      const h = serverChecks.canonicalQuestionTextHash((byId.get(id) as CanonicalQuestion).questionText);
      if (e.textHashes[id] !== h) errs.push(`${at}: ${id} text hash does not match the server's hash of the bank text`);
    }
    if (Object.keys(e.textHashes).length !== written.length) errs.push(`${at}: textHashes has extra ids`);
    const marks = rows.reduce((s, q) => s + Number(q.marks), 0);
    // CHEM-PRODUCT-1: the product's OWN pattern (Maths 80: A 18+2, B 5x2, C 6x3, D 4x5, E 3 case x4; Chemistry 70: A 12+4, B 5x2,
    // C 7x3, D 2 case x4, E 3x5), CBQ floor and total.
    const want = c12SectionMarks(product);
    const caseSec = c12CaseSection(product);
    if (e.kind === "mock") {
      if (sections !== c12FmSections(product)) errs.push(`${at}: sections ${sections}`);
      rows.forEach((q, i) => {
        if (q.section !== sections[i] || Number(q.marks) !== want[sections[i] as keyof typeof want]) errs.push(`${at}: ${q.id} section/marks ${q.section}/${q.marks} in slot ${sections[i]}`);
        if (sections[i] === caseSec && q.format !== "Case-Based") errs.push(`${at}: ${q.id} in ${caseSec} is not a case study`);
      });
      const a = rows.filter((_, i) => sections[i] === "A");
      const ar = a.filter((q) => q.format === "Assertion-Reasoning").length;
      const mcq = a.filter((q) => q.format === "MCQ").length;
      const bp = C12_FM_BLUEPRINT_OF[product];
      const wantAr = bp.find((x) => x.kind === "AR")?.count ?? 0;
      const wantMcq = bp.find((x) => x.kind === "MCQ")?.count ?? 0;
      if (ar !== wantAr || mcq !== wantMcq) errs.push(`${at}: Section A has ${mcq} MCQ + ${ar} A-R`);
      if (marks !== C12_FM_TOTAL_MARKS_OF[product]) errs.push(`${at}: ${marks} marks`);
      if (product === "chemistry") {
        // Difficulty mix (target 30/50/20 by marks): all three levels on the paper, none above 60% of the marks.
        const byDiff = new Map<string, number>();
        for (const q of rows) byDiff.set(String(q.difficulty), (byDiff.get(String(q.difficulty)) ?? 0) + Number(q.marks));
        for (const d of ["Easy", "Medium", "Hard"]) if (!byDiff.get(d)) errs.push(`${at}: no ${d} question`);
        for (const [d, m] of byDiff) if (m > 0.6 * marks) errs.push(`${at}: ${d} is ${m} of ${marks} marks`);
      }
      const byUnit = new Map<string, number>();
      for (const q of rows) byUnit.set(units.get(q.topicKey) ?? "?", (byUnit.get(units.get(q.topicKey) ?? "?") ?? 0) + Number(q.marks));
      for (const u of C12_UNITS[product]) if ((byUnit.get(u.unit) ?? 0) !== u.marks) errs.push(`${at}: unit ${u.unit} has ${byUnit.get(u.unit) ?? 0} marks, blueprint ${u.marks}`);
      if (byUnit.has("?")) errs.push(`${at}: a row outside the syllabus units`);
      const cbq = rows.filter((q) => q.isCompetencyBased === true).reduce((s, q) => s + Number(q.marks), 0);
      if (cbq < C12_FM_MIN_CBQ_MARKS_OF[product]) errs.push(`${at}: ${cbq} CBQ marks`);
      for (const q of rows) fmUse.set(`${product}|${q.id}`, (fmUse.get(`${product}|${q.id}`) ?? 0) + 1);
    } else {
      if (sections !== CT_SECTIONS) errs.push(`${at}: sections ${sections}`);
      const def = c12ChapterTests(product).find((d) => d.key === e.key);
      if (!def) errs.push(`${at}: not in the catalogue`);
      rows.forEach((q, i) => {
        const s = sections[i];
        // The CT "D" slot holds a long answer or a case study, each at its product's marks (the case one Case-Based).
        const ok =
          s === "D"
            ? (q.section === "D" || q.section === "E") && Number(q.marks) === want[q.section as "D" | "E"] && (q.section !== caseSec || q.format === "Case-Based")
            : q.section === s && Number(q.marks) === { A: 1, B: 2, C: 3 }[s as "A" | "B" | "C"];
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

const C12_CHAPTERS_TITLE_0 = c12ChapterTests("standard")[0].title;
const readServer = () => JSON.parse(readFileSync(SERVER_FILE, "utf8")) as C12ManifestEntry[];
const readClient = () => JSON.parse(readFileSync(CLIENT_FILE, "utf8")) as C12PaperIds;
/** CHEM-PRODUCT-1: the Chemistry server manifest ([] while absent) and client pins ({} until CHEM-PAPERS lands). */
const readChemServer = () => (existsSync(CHEM_SERVER_FILE) ? (JSON.parse(readFileSync(CHEM_SERVER_FILE, "utf8")) as C12ManifestEntry[]) : []);
const readChemClient = () => JSON.parse(readFileSync(CHEM_CLIENT_FILE, "utf8")) as C12PaperIds;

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
    // Maths style: paper 1 is the bare chapter name (as "Integrals"), then ", Paper 2" / ", Paper 3".
    expect(chem.slice(0, 3).map((d) => d.title)).toEqual(["Solutions", "Solutions, Paper 2", "Solutions, Paper 3"]);
    expect(c12ChapterTests("standard").slice(0, 2).map((d) => d.title)).toEqual([C12_CHAPTERS_TITLE_0, `${C12_CHAPTERS_TITLE_0}, Paper 2`]);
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

  it("TS-OR-CHOICE-1: with OR choices OFF a fresh Maths build is BYTE-IDENTICAL to the committed (pre-OR) Maths pins", () => {
    const b = buildC12Manifest(BANKS, serverChecks.canonicalQuestionTextHash, C12_MATHS_PRODUCTS, { orChoices: false });
    expect(serializeC12Manifest(b.entries)).toBe(readFileSync(SERVER_FILE, "utf8"));
    expect(serializeC12PaperIds(b.paperIds)).toBe(readFileSync(CLIENT_FILE, "utf8"));
  }, 120_000);

  it("TS-OR-CHOICE-1: a fresh build carries the SQP's internal choices (B-E only), each pair checked by the rules above", () => {
    const b = buildC12Manifest(BANKS, serverChecks.canonicalQuestionTextHash);
    for (const p of C12_MATHS_PRODUCTS) {
      const want = Object.values(C12_FM_OR_OF[p]).reduce((s, n) => s + (n ?? 0), 0);
      const fm = b.entries.filter((e) => e.kind === "mock" && PRODUCT_OF_FAMILY[e.family] === p);
      const ct = b.entries.filter((e) => e.kind === "chapter" && PRODUCT_OF_FAMILY[e.family] === p);
      const got = fm.map((e) => Object.keys(e.orPairs ?? {}).length);
      // Best effort per slot, but the Maths banks fill every one.
      expect(got.every((n) => n === want), `${p}: ${got.join(",")}`).toBe(true);
      expect(ct.every((e) => Object.keys(e.orPairs ?? {}).length === 3), p).toBe(true);
      for (const e of fm) {
        const spec = b.paperIds[e.key];
        for (const id of Object.keys(spec.or ?? {})) expect(spec.sections[spec.ids.indexOf(id)]).not.toBe("A");
      }
    }
    expect(violations(b.entries, b.paperIds)).toEqual([]);
    // The UNCHANGED server loader admits every paper with its alternatives as written ids (text-hash check per id).
    const tmp = resolve(mkdtempSync(resolve(tmpdir(), "c12or-")), "c12or.json");
    writeFileSync(tmp, serializeC12Manifest(b.entries));
    const loaded = serverChecks.loadManifest(tmp, quietLogger);
    expect([loaded.count, loaded.dropped]).toEqual([160, 0]);
  }, 120_000);

  it("WRITE CHEMISTRY (LT_WRITE_C12_CHEM_TEST_SERIES_MANIFEST=1 only): builds the 80 Chemistry papers from the Chemistry bank by the same assembler", () => {
    if (process.env.LT_WRITE_C12_CHEM_TEST_SERIES_MANIFEST !== "1") return;
    const before = [SERVER_FILE, CLIENT_FILE, ...CLASS10_FILES].map(sha);
    const b = buildC12Manifest({ chemistry: CHEM_BANK }, serverChecks.canonicalQuestionTextHash, ["chemistry"]);
    writeFileSync(CHEM_SERVER_FILE, serializeC12Manifest(b.entries));
    writeFileSync(CHEM_CLIENT_FILE, serializeC12PaperIds(b.paperIds));
    expect([SERVER_FILE, CLIENT_FILE, ...CLASS10_FILES].map(sha), "the Maths and Class 10 files are never touched").toEqual(before);
  }, 120_000);

  it("CHEMISTRY: the pinned papers (if any) meet every rule - 70-mark pattern (D case x4, E long x5), >= 35 CBQ marks, units, one row per family, row cap, difficulty mix", () => {
    const entries = readChemServer();
    const ids = readChemClient();
    expect(Object.keys(ids).sort(), "client pins and server manifest list the same papers").toEqual(entries.map((e) => e.key).sort());
    for (const e of entries) expect(e.family, e.key).toBe("c12-chem");
    expect(violations(entries, ids)).toEqual([]);
    if (entries.length > 0) {
      const want = [...c12ChapterTests("chemistry"), ...c12FullPapers("chemistry")];
      for (const e of entries) {
        const d = want.find((x) => x.key === e.key);
        expect(d, e.key).toBeTruthy();
        expect([e.worksheetIdPrefix, e.paperCode, e.number]).toEqual([d!.worksheetIdPrefix, d!.paperCode, d!.number]);
      }
      const alone = serverChecks.loadManifest(CHEM_SERVER_FILE, quietLogger);
      expect(alone.dropped).toBe(0);
      expect(alone.count).toBe(entries.length);
    }
  });

  it("CHEMISTRY: the rule checker bites on a synthetic 70-mark paper (wrong pattern, a Maths-shaped E, a repeated family, low CBQ)", () => {
    const sec = c12FmSections("chemistry");
    expect(sec).toBe("A".repeat(16) + "BBBBB" + "CCCCCCC" + "DD" + "EEE");
    expect(c12SectionMarks("chemistry")).toEqual({ A: 1, B: 2, C: 3, D: 4, E: 5 });
    expect(c12CaseSection("chemistry")).toBe("D");
    const ch = C12_UNITS.chemistry;
    let n = 0;
    const row = (section: string, marks: number, extra: Partial<CanonicalQuestion> = {}): CanonicalQuestion =>
      ({ id: `C12C-LT-X-${(n += 1)}`, topicKey: "c12-chem-solutions", subtopic: "s", section, marks, format: section === "A" ? "MCQ" : "Short",
        difficulty: "Medium", questionText: `Synthetic chemistry question ${n} long enough to stand on its own as a stem.`, options: section === "A" ? ["a", "b", "c", "d"] : undefined,
        answer: section === "A" ? "a" : "x", solutionSteps: ["[1 mark] x"], isCompetencyBased: false, minutes: 2, ...extra }) as unknown as CanonicalQuestion;
    const rows = [...sec].map((s) => row(s, c12SectionMarks("chemistry")[s as "A"]));
    // E rows as 4-mark case studies (the MATHS shape) must be reported.
    rows[rows.length - 1] = row("E", 4, { format: "Case-Based" });
    const qids = rows.map((q) => String(q.id));
    const e = { key: "TS12C-FM-01", subject: "Chemistry", kind: "mock", number: 1, paperCode: "C12C-FM-01", topicKey: null, worksheetIdPrefix: "fm-c12c-01--",
      questionIds: qids, sectionBEQuestionIds: [], textHashes: {}, family: "c12-chem" } as unknown as C12ManifestEntry;
    const saved = ALL_BANKS.chemistry;
    ALL_BANKS.chemistry = rows;
    try {
      const v = violations([e], { [e.key]: { ids: qids, sections: sec, family: "c12-chem" } });
      expect(v.some((x) => /section\/marks E\/4/.test(x)), v.join("\n")).toBe(true);
      expect(v.some((x) => /CBQ marks/.test(x))).toBe(true);
      expect(v.some((x) => /no Easy question|Medium is/.test(x))).toBe(true);
      expect(v.some((x) => /unit /.test(x)), "unit marks").toBe(ch.length > 1);
    } finally {
      ALL_BANKS.chemistry = saved;
    }
  });

  it("CHEMISTRY: the SAME assembler builds all 80 Chemistry papers from a (synthetic) bank, and every one passes the Chemistry rules", () => {
    const D = ["Easy", "Medium", "Medium", "Hard", "Easy", "Medium", "Medium", "Hard", "Medium", "Easy"];
    const bank: CanonicalQuestion[] = [];
    let n = 0;
    const add = (topicKey: string, section: string, marks: number, format: string, k: number) => {
      n += 1;
      const objective = section === "A";
      bank.push({
        id: `C12C-LT-SYN-${n}`, topicKey, subtopic: "s", section, marks, format, difficulty: D[k % D.length],
        questionText: `Synthetic ${topicKey} ${section} item ${n}: a stem that is unique to this row and long enough to read.`,
        ...(objective ? { options: [`p${n}`, `q${n}`, `r${n}`, `s${n}`], answer: `p${n}` } : { answer: "x" }),
        solutionSteps: ["[1 mark] x"], isCompetencyBased: k % 2 === 0, minutes: 2,
      } as unknown as CanonicalQuestion);
    };
    for (const c of c12ChapterTests("chemistry").filter((_, i) => i % 3 === 0)) {
      const t = c.topicKeys[0];
      for (let k = 0; k < 40; k += 1) add(t, "A", 1, "MCQ", k);
      for (let k = 0; k < 16; k += 1) add(t, "A", 1, "Assertion-Reasoning", k);
      for (let k = 0; k < 16; k += 1) add(t, "B", 2, "Short", k);
      for (let k = 0; k < 16; k += 1) add(t, "C", 3, "Short", k);
      for (let k = 0; k < 10; k += 1) add(t, "D", 4, "Case-Based", k);
      for (let k = 0; k < 10; k += 1) add(t, "E", 5, "Long", k);
    }
    const saved = ALL_BANKS.chemistry;
    ALL_BANKS.chemistry = bank;
    try {
      const b = buildC12Manifest({ chemistry: bank }, serverChecks.canonicalQuestionTextHash, ["chemistry"]);
      expect(b.entries).toHaveLength(80);
      expect(b.entries.every((e) => e.family === "c12-chem" && e.subject === "Chemistry")).toBe(true);
      const v = violations(b.entries, b.paperIds);
      expect(v, v.join("\n")).toEqual([]);
      const fm = b.entries.find((e) => e.kind === "mock")!;
      expect(b.paperIds[fm.key].sections).toBe(c12FmSections("chemistry"));
      // TS-OR-CHOICE-1: the Chemistry SQP's choices (B 1, C 1, D 2, E 3) on every full paper of the synthetic bank.
      expect(b.entries.filter((e) => e.kind === "mock").every((e) => Object.keys(e.orPairs ?? {}).length === 7)).toBe(true);
    } finally {
      ALL_BANKS.chemistry = saved;
    }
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
    // TS-OR-CHOICE-1: an OR "alternative" that is another paper's Section A row, offered for a Section B slot, is reported.
    const other = entries.find((e) => e.kind === "mock" && e.key !== fm.key) as C12ManifestEntry;
    const aRow = other.questionIds.find((id) => !fm.questionIds.includes(id) && !other.sectionBEQuestionIds.includes(id)) as string;
    const bSlot = fm.sectionBEQuestionIds[0];
    const withOr = { ...fm, questionIds: [...fm.questionIds, aRow], sectionBEQuestionIds: [...fm.sectionBEQuestionIds, aRow], textHashes: { ...fm.textHashes, [aRow]: "0".repeat(64) }, orPairs: { [bSlot]: aRow } };
    const v = violations([withOr], { [fm.key]: { ...ids[fm.key], or: { [bSlot]: aRow } } });
    expect(v.some((x) => /OR .*vs/.test(x)), v.join("\n")).toBe(true);
    expect(v.some((x) => /text hash/.test(x)), v.join("\n")).toBe(true);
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
