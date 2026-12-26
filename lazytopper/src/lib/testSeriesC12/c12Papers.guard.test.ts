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
 * C12-CHEM-SAFEGUARD-1: both WRITE steps keep every PUBLISHED paper as committed (c12WritePlan); LT_ALLOW_RESHUFFLE (=1 every paper, or a comma list of keys) is the only
 * way to re-draw one, and then every replaced version is retired to server/data/testSeriesPapersC12History.json first.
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
import { C12_CHEM_PRINTED_SECTION } from "../../data/questionBanks/class12/chemistry/chapters";
import { C12_PHYS_MIN_CBQ_MARKS, C12_PHYS_PRINTED_SECTION } from "../../data/questionBanks/class12/physics/chapters";
import { DIAGRAM_STEP as PHYS_BANK_DIAGRAM_STEP, refersToFigure as physRefersToFigure } from "../../data/questionBanks/class12/physics/guards";
import { class12PhysicsBank } from "../../data/questionBanks/class12/physics/index";
import { CLASS12_PHYSICS } from "../../curriculum/class12Physics";
import { C12_BIO_MIN_CBQ_MARKS, C12_BIO_PRINTED_SECTION } from "../../data/questionBanks/class12/biology/chapters";
import { class12BiologyBank } from "../../data/questionBanks/class12/biology/index";
import { CLASS12_BIOLOGY } from "../../curriculum/class12Biology";
import { getFiguresForQuestion } from "../../data/visualConceptRegistry";
import { correctOptionIndex } from "../../components/worksheet/WorksheetPrintDoc";
import { seriesKeyOfWorksheetId } from "../testSeries/testSeries";
import {
  C12_BIO_THIRD_PAPER,
  C12_CHAPTER_TESTS_PER_PRODUCT,
  C12_FM_BLUEPRINT_OF,
  C12_FM_MAX_PAPERS_PER_ROW,
  C12_FM_MIN_CBQ_MARKS_OF,
  C12_FM_TOTAL_MARKS_OF,
  C12_FULL_PAPERS_PER_PRODUCT,
  C12_MATHS_PRODUCTS,
  C12_PRODUCTS,
  C12_PHYS_THIRD_PAPER,
  C12_UNITS,
  FAMILY_OF,
  c12ChapterTests,
  c12FullPapers,
  c12CaseSection,
  c12FmSections,
  c12IsScienceProduct,
  c12SectionMarks,
  unitOfChapter,
  type C12MathsProduct,
  type C12Product,
} from "./c12Catalogue";
import {
  C12_BIO_FM_MIN_DRAWING_QUESTIONS,
  C12_BIO_FM_MIN_FIGURE_QUESTIONS,
  C12_CHEM_PRINTED_SECTION_OF_STORED,
  C12_PHYS_DIAGRAM_STEP,
  C12_PHYS_FM_MIN_DIAGRAM_QUESTIONS,
  C12_PHYS_FM_MIN_DRAWING_CHAPTERS,
  C12_PHYS_FM_MIN_DRAWING_QUESTIONS,
  C12_PHYS_FM_MIN_SOURCES,
  C12_PHYS_HELD_AFTER_DRAW,
  C12_PHYS_HELD_ROWS,
  c12PhysSourceKind,
  c12RowSection,
  familyIndex,
  ineligibleReason,
  isDiagramRow,
  isDrawingRow,
  isNearDup,
  mcqKeysBalanced,
  nearDupKey,
  sameIdeaIndex,
  showsFigure,
} from "./c12Eligibility";
import physSwaps from "./c12PhysSwaps.json";
import { assembleChapterTests, assembleFullPapers, buildPool, difficultyMixOk, lacksSolutionFigure } from "./c12Assemble";
import { buildC12Manifest, c12RetiredVersions, c12WritePlan, serializeC12Manifest, serializeC12PaperIds, type C12ManifestEntry, type C12PaperIds, type C12RetiredVersion } from "./c12Manifest";

const SERVER_FILE = resolve(__dirname, "../../../server/data/testSeriesPapersC12.json");
const CLIENT_FILE = resolve(__dirname, "c12PaperIds.json");
// CHEM-PRODUCT-1: the Chemistry (043) pins - lane CHEM-PAPERS writes both (same shapes, family "c12-chem"); checked by the SAME rules.
const CHEM_SERVER_FILE = resolve(__dirname, "../../../server/data/testSeriesPapersC12Chem.json");
const CHEM_CLIENT_FILE = resolve(__dirname, "c12ChemPaperIds.json");
// PHYS-PRODUCT-1: the Physics (042) pins - lane PHYS-PAPERS-1 writes both (same shapes, family "c12-phys"); checked by the SAME rules.
const PHYS_SERVER_FILE = resolve(__dirname, "../../../server/data/testSeriesPapersC12Phys.json");
const PHYS_CLIENT_FILE = resolve(__dirname, "c12PhysPaperIds.json");
// BIO-PRODUCT-1: the Biology (044) pins - the Biology papers lane writes both (same shapes, family "c12-bio"); checked by the SAME rules.
const BIO_SERVER_FILE = resolve(__dirname, "../../../server/data/testSeriesPapersC12Bio.json");
const BIO_CLIENT_FILE = resolve(__dirname, "c12BioPaperIds.json");
// C12-PAPER-VERSION-1: the retired versions every re-pin appends to (the server admits old sittings against them).
const HISTORY_FILE = resolve(__dirname, "../../../server/data/testSeriesPapersC12History.json");
const readHistory = () => (existsSync(HISTORY_FILE) ? (JSON.parse(readFileSync(HISTORY_FILE, "utf8")) as C12RetiredVersion[]) : []);
/** Keep the versions this rebuild replaces (written BEFORE the new manifest, so a re-pin can never drop them). */
const retire = (prevFile: string, next: readonly C12ManifestEntry[]) => {
  const prev = existsSync(prevFile) ? (JSON.parse(readFileSync(prevFile, "utf8")) as C12ManifestEntry[]) : [];
  writeFileSync(HISTORY_FILE, `${JSON.stringify(c12RetiredVersions(prev, next, readHistory()), null, 2)}\n`);
};
/** C12-CHEM-SAFEGUARD-1: what the WRITE step for `products` writes (published papers kept; see c12WritePlan). */
const RESHUFFLE_ENV = (process.env.LT_ALLOW_RESHUFFLE ?? "").trim();
const ALLOW_RESHUFFLE: boolean | string[] = RESHUFFLE_ENV === "1" ? true : RESHUFFLE_ENV ? RESHUFFLE_ENV.split(",").map((k) => k.trim()).filter(Boolean) : false;
const writePlan = (products: readonly C12Product[], serverFile: string, clientFile: string, allowReshuffle: boolean | readonly string[] = ALLOW_RESHUFFLE) => {
  const banks: Partial<Record<C12Product, readonly CanonicalQuestion[]>> = Object.fromEntries(products.map((p) => [p, ALL_BANKS[p]]));
  const fresh = buildC12Manifest(banks, serverChecks.canonicalQuestionTextHash, products);
  const committed = existsSync(serverFile) ? (JSON.parse(readFileSync(serverFile, "utf8")) as C12ManifestEntry[]) : [];
  const committedIds = existsSync(clientFile) ? (JSON.parse(readFileSync(clientFile, "utf8")) as C12PaperIds) : {};
  const byId = new Map(products.flatMap((p) => ALL_BANKS[p].map((q) => [String(q.id), q] as const)));
  const hashOf = (id: string) => (byId.has(id) ? serverChecks.canonicalQuestionTextHash(byId.get(id)!.questionText) : null);
  return c12WritePlan(fresh, committed, committedIds, hashOf, allowReshuffle);
};
const CLASS10_FILES = [
  resolve(__dirname, "../../../server/data/testSeriesPapers.json"),
  resolve(__dirname, "../../../server/data/testSeriesFocusSets.json"),
  resolve(__dirname, "../../../server/data/testSeriesPaperVersions.json"),
  resolve(__dirname, "../testSeries/seriesPaperIds.json"),
  resolve(__dirname, "../testSeries/focusSetIds.json"),
];

const serverChecks = createRequire(import.meta.url)("../../../server/services/testSeriesChecks.cjs") as {
  canonicalQuestionTextHash: (t: unknown) => string;
  loadManifest: (file: string | string[], logger: { error: (m: string) => void }) => { count: number; dropped: number; byKey: Map<string, { retired?: Map<number, unknown> }> };
  ALL_MANIFEST_FILES: string[];
};
const quietLogger = { error: () => undefined };

const BANKS: Record<C12MathsProduct, readonly CanonicalQuestion[]> = { standard: class12MathsBank, applied: class12AppliedMathsBank };
// CHEM-PRODUCT-1: the Chemistry bank (CHEM-INFRA), read through a glob so this guard runs before the folder exists (then: no rows).
const CHEM_BANK_MOD = import.meta.glob<{ class12ChemistryBank?: readonly CanonicalQuestion[] }>("../../data/questionBanks/class12/chemistry/index.ts", { eager: true });
const CHEM_BANK: readonly CanonicalQuestion[] = Object.values(CHEM_BANK_MOD)[0]?.class12ChemistryBank ?? [];
// PHYS-PRODUCT-1: the Physics bank (PHYS-INFRA-1), imported directly (the folder exists on trunk).
const ALL_BANKS: Record<C12Product, readonly CanonicalQuestion[]> = { ...BANKS, chemistry: CHEM_BANK, physics: class12PhysicsBank, biology: class12BiologyBank };
const PRODUCT_OF_FAMILY = { "c12-std": "standard", "c12-app": "applied", "c12-chem": "chemistry", "c12-phys": "physics", "c12-bio": "biology" } as const;

type AppliedMinutes = { SOLVE_MINUTES: Readonly<Record<string, number>> };
const APPLIED_MAPS = import.meta.glob<AppliedMinutes>("../../data/questionBanks/class12/applied-maths/solveTime/*.minutes.ts", { eager: true });
const APPLIED_MINUTES: Record<string, number> = Object.assign({}, ...Object.values(APPLIED_MAPS).map((m) => m.SOLVE_MINUTES));
const SOLVE: Record<C12MathsProduct, Readonly<Record<string, number>>> = { standard: C12_MATHS_SOLVE_MINUTES, applied: APPLIED_MINUTES };
// CHEM-PAPERS-1: the Chemistry bank keeps solve times beside the rows, as Applied does (solveTime/<chapter>.<source>.minutes.ts,
// written by the CHEM-INFRA generator); the rows carry no `minutes` field.
const CHEM_MAPS = import.meta.glob<AppliedMinutes>("../../data/questionBanks/class12/chemistry/solveTime/*.minutes.ts", { eager: true });
const CHEM_MINUTES: Record<string, number> = Object.assign({}, ...Object.values(CHEM_MAPS).map((m) => m.SOLVE_MINUTES));
// PHYS-PRODUCT-1: the Physics bank keeps its solve times the same way (solveTime/<chapter>.<source>.minutes.ts, PHYS-INFRA-1).
const PHYS_MAPS = import.meta.glob<AppliedMinutes>("../../data/questionBanks/class12/physics/solveTime/*.minutes.ts", { eager: true });
const PHYS_MINUTES: Record<string, number> = Object.assign({}, ...Object.values(PHYS_MAPS).map((m) => m.SOLVE_MINUTES));
// BIO-PRODUCT-1: the Biology bank likewise.
const BIO_MAPS = import.meta.glob<AppliedMinutes>("../../data/questionBanks/class12/biology/solveTime/*.minutes.ts", { eager: true });
const BIO_MINUTES: Record<string, number> = Object.assign({}, ...Object.values(BIO_MAPS).map((m) => m.SOLVE_MINUTES));
/** A row's solve time: Maths from its solve-time index; Chemistry / Physics from their solve-time maps, or (synthetic rows) its own `minutes`. */
const hasSolveTime = (product: C12Product, q: CanonicalQuestion): boolean =>
  c12IsScienceProduct(product)
    ? ((product === "physics" ? PHYS_MINUTES : product === "biology" ? BIO_MINUTES : CHEM_MINUTES)[String(q.id)] ?? 0) > 0 ||
      (typeof (q as CanonicalQuestion & { minutes?: unknown }).minutes === "number" && (q as CanonicalQuestion & { minutes: number }).minutes > 0)
    : Object.prototype.hasOwnProperty.call(SOLVE[product], String(q.id));

const sha = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex");

/** PHYS-PAPERS-1: the same-question pairs of the eligible Physics rows (built once; the guard's synthetic Physics papers reuse the bank's ids). */
let physIdea: Map<string, Set<string>> | null = null;
const physSameIdea = () => (physIdea ??= sameIdeaIndex(buildPool("physics", class12PhysicsBank).rows));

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
    // PHYS-PAPERS-1: every figure a pinned Physics question refers to is bound, and every bound figure's file exists.
    if (product === "physics")
      for (const q of rows) {
        const figs = getFiguresForQuestion(String(q.id));
        if ((physRefersToFigure(q) || q.requiresDiagram === true) && figs.length === 0) errs.push(`${at}: ${q.id} refers to a figure and none is bound`);
        if (q.options?.length && correctOptionIndex(String(q.finalAnswer || q.answer || ""), q.options) !== q.options.findIndex((o) => o.trim().toLowerCase() === String(q.answer).trim().toLowerCase()))
          errs.push(`${at}: ${q.id} the printed key ticks the wrong option`);
        if (lacksSolutionFigure(q, product)) errs.push(`${at}: ${q.id} has a Diagram step and no solution figure`);
        for (const f of figs) if (!existsSync(resolve(__dirname, "../../../public", f.filePath.replace(/^\//, "")))) errs.push(`${at}: ${q.id} figure ${f.filePath} does not exist`);
      }
    // CHEM-PAPERS-1: no two rows of one Chemistry paper are near-duplicates (stem token Jaccard >= 0.5 AND character ratio >= 0.6,
    // the paper reviewer's test; e.g. the CT-06 Sn/Cr cell MCQ and the CT-11 lanthanoid-contraction pair of #2172's first pins).
    // PHYS-PRODUCT-1: Physics papers by the same rule (the assembler applies it to both).
    if (c12IsScienceProduct(product)) {
      const keys = rows.map(nearDupKey);
      for (let i = 0; i < rows.length; i += 1)
        for (let j = i + 1; j < rows.length; j += 1)
          if (isNearDup(keys[i], keys[j])) errs.push(`${at}: ${rows[i].id} and ${rows[j].id} are near-duplicates`);
    }
    // PHYS-PAPERS-1: nor the same question in other words (the index over today's eligible Physics rows, as the assembler builds it).
    if (product === "physics") {
      const same = physSameIdea();
      rows.forEach((q, i) => rows.slice(i + 1).forEach((r) => same.get(String(q.id))?.has(String(r.id)) && errs.push(`${at}: ${q.id} and ${r.id} ask the same question`)));
    }
    const written = rows.filter((_, i) => sections[i] !== "A").map((q) => String(q.id));
    if (JSON.stringify(written) !== JSON.stringify(e.sectionBEQuestionIds)) errs.push(`${at}: written ids are not Sections B-E`);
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
        // CHEM-PAPERS-1: a Chemistry row is read on its PRINTED letter (the bank stores D 5 long / E 4 case; c12RowSection).
        const rs = c12RowSection(q, product);
        if (rs !== sections[i] || Number(q.marks) !== want[sections[i] as keyof typeof want]) errs.push(`${at}: ${q.id} section/marks ${rs}/${q.marks} in slot ${sections[i]}`);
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
      // PHYS-PRODUCT-1: the difficulty mix is a hard rule for Physics too (the assembler enforces it for both science products).
      if (c12IsScienceProduct(product)) {
        // Difficulty mix (target 30/50/20 by marks): all three levels on the paper, none above 60% of the marks.
        const byDiff = new Map<string, number>();
        for (const q of rows) byDiff.set(String(q.difficulty), (byDiff.get(String(q.difficulty)) ?? 0) + Number(q.marks));
        for (const d of ["Easy", "Medium", "Hard"]) if (!byDiff.get(d)) errs.push(`${at}: no ${d} question`);
        for (const [d, m] of byDiff) if (m > 0.6 * marks) errs.push(`${at}: ${d} is ${m} of ${marks} marks`);
        // CHEM-PAPERS-1: every Chemistry full paper carries at least one diagram-based question (a figure bound to the row, served
        // by getFiguresForQuestion, so it renders on the paper). Synthetic banks (no bound figures) are exempt.
        // (Chemistry rows only: Physics has its own, stronger rule below.)
        if (rows.some((q) => /^C12C-(?!LT-X-|LT-SYN-)/.test(String(q.id))) && !rows.some((q) => getFiguresForQuestion(String(q.id)).length > 0))
          errs.push(`${at}: no diagram-based question`);
        // PHYS-PAPERS-1: a Physics full paper carries >= 2 diagram-based questions (a bound figure or a marked Diagram step), rows from
        // >= 5 of the 6 source kinds, and MCQ answers spread over all four options.
        if (product === "physics") {
          const dia = rows.filter(isDiagramRow).length;
          if (dia < C12_PHYS_FM_MIN_DIAGRAM_QUESTIONS) errs.push(`${at}: ${dia} diagram-based questions`);
          const drawing = rows.filter(isDrawingRow).length;
          if (drawing < C12_PHYS_FM_MIN_DRAWING_QUESTIONS) errs.push(`${at}: ${drawing} drawing questions`);
          const kinds = new Set(rows.map((q) => c12PhysSourceKind(String(q.id))));
          if (kinds.has(null)) errs.push(`${at}: a row of an unknown source`);
          if (kinds.size < C12_PHYS_FM_MIN_SOURCES) errs.push(`${at}: ${kinds.size} sources`);
          if (!mcqKeysBalanced(a.filter((q) => q.format === "MCQ"))) errs.push(`${at}: MCQ answer letters are not balanced`);
        }
      }
      // BIO-PRODUCT-1: a Biology full paper shows a figure on >= 2 questions, asks for a drawing on >= 2, and spreads its MCQ answers.
      if (product === "biology") {
        const shown = rows.filter(showsFigure).length;
        if (shown < C12_BIO_FM_MIN_FIGURE_QUESTIONS) errs.push(`${at}: ${shown} questions show a figure`);
        const drawing = rows.filter(isDrawingRow).length;
        if (drawing < C12_BIO_FM_MIN_DRAWING_QUESTIONS) errs.push(`${at}: ${drawing} drawing questions`);
        if (!mcqKeysBalanced(a.filter((q) => q.format === "MCQ"))) errs.push(`${at}: MCQ answer letters are not balanced`);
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
        const rs = c12RowSection(q, product);
        const ok =
          s === "D"
            ? (rs === "D" || rs === "E") && Number(q.marks) === want[rs as "D" | "E"] && (rs !== caseSec || q.format === "Case-Based")
            : rs === s && Number(q.marks) === { A: 1, B: 2, C: 3 }[s as "A" | "B" | "C"];
        if (!ok) errs.push(`${at}: ${q.id} (${rs}/${q.marks}) in slot ${s}`);
        if (def && !def.topicKeys.includes(q.topicKey)) errs.push(`${at}: ${q.id} is from ${q.topicKey}, outside the test's chapters`);
      });
      if (marks < 31 || marks > 33) errs.push(`${at}: ${marks} marks`);
      // CHEM-PAPERS-1: a Chemistry chapter test's Section D holds ONE kind (2 case x4 or 2 long x5), so its header is true.
      if (c12IsScienceProduct(product)) {
        const dMarks = new Set(rows.filter((_, i) => sections[i] === "D").map((q) => Number(q.marks)));
        if (dMarks.size > 1) errs.push(`${at}: Section D mixes ${[...dMarks].join(" and ")}-mark questions`);
      }
      // PHYS-PAPERS-1: a Physics chapter test meets the full papers' difficulty mix. BIO-PRODUCT-1: a Biology one too.
      if ((product === "physics" || product === "biology") && !difficultyMixOk(rows.map((q) => ({ difficulty: String(q.difficulty), marks: Number(q.marks) }))))
        errs.push(`${at}: difficulty mix`);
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
/** PHYS-PRODUCT-1: the Physics server manifest ([] while absent) and client pins ({} until PHYS-PAPERS-1 lands). */
const readPhysServer = () => (existsSync(PHYS_SERVER_FILE) ? (JSON.parse(readFileSync(PHYS_SERVER_FILE, "utf8")) as C12ManifestEntry[]) : []);
const readPhysClient = () => JSON.parse(readFileSync(PHYS_CLIENT_FILE, "utf8")) as C12PaperIds;

/** BIO-PRODUCT-1: the Biology server manifest ([] while absent) and client pins ({} until the papers lane lands). */
const readBioServer = () => (existsSync(BIO_SERVER_FILE) ? (JSON.parse(readFileSync(BIO_SERVER_FILE, "utf8")) as C12ManifestEntry[]) : []);
const readBioClient = () => JSON.parse(readFileSync(BIO_CLIENT_FILE, "utf8")) as C12PaperIds;

describe("C12 Test Series papers", () => {
  it("WRITE (LT_WRITE_C12_TEST_SERIES_MANIFEST=1 only): rebuilds both C12 files and never touches a Class 10 file", () => {
    if (process.env.LT_WRITE_C12_TEST_SERIES_MANIFEST !== "1") return;
    const before = CLASS10_FILES.map(sha);
    const b = writePlan(C12_MATHS_PRODUCTS, SERVER_FILE, CLIENT_FILE);
    if (b.reshuffled.length) console.warn(`C12 Maths: ${b.reshuffled.length} published paper(s) ${ALLOW_RESHUFFLE === true ? "RE-DRAWN (LT_ALLOW_RESHUFFLE=1)" : `kept as committed unless named in LT_ALLOW_RESHUFFLE`}: ${b.reshuffled.join(" ")}`);
    retire(SERVER_FILE, b.entries);
    writeFileSync(SERVER_FILE, serializeC12Manifest(b.entries));
    writeFileSync(CLIENT_FILE, serializeC12PaperIds(b.paperIds));
    expect(CLASS10_FILES.map(sha)).toEqual(before);
  });

  it("C12-CHEM-SAFEGUARD-1: the WRITE steps, run now, reproduce every published paper byte-for-byte (Maths 160, Chemistry 80, Physics 80)", () => {
    // RED before this lane: the write path was the bare fresh build, which re-draws 68 of the 80 committed Chemistry papers.
    for (const [products, server, client] of [[C12_MATHS_PRODUCTS, SERVER_FILE, CLIENT_FILE], [["chemistry"], CHEM_SERVER_FILE, CHEM_CLIENT_FILE], [["physics"], PHYS_SERVER_FILE, PHYS_CLIENT_FILE], [["biology"], BIO_SERVER_FILE, BIO_CLIENT_FILE]] as const) {
      if (!existsSync(server)) continue;
      const b = writePlan(products, server, client, false);
      expect(serializeC12Manifest(b.entries), `${server}: the write step would change a published paper`).toBe(readFileSync(server, "utf8"));
      expect(serializeC12PaperIds(b.paperIds), `${client}: the write step would change a published paper`).toBe(readFileSync(client, "utf8"));
      expect(c12RetiredVersions(JSON.parse(readFileSync(server, "utf8")), b.entries, [])).toEqual([]);
    }
  }, 120_000);

  it("C12-CHEM-SAFEGUARD-1: c12WritePlan keeps a published paper whose fresh draw differs, re-reads its hashes, fills unpublished keys, and re-draws only with allowReshuffle", () => {
    const prev = readChemServer().slice(0, 3);
    if (prev.length < 3) return;
    const ids = readChemClient();
    const [a, b, c] = prev;
    const committedIds = { [a.key]: ids[a.key], [b.key]: ids[b.key] };
    const redrawn = { ...a, questionIds: ["NEW", ...a.questionIds.slice(1)], sectionBEQuestionIds: ["NEW", ...a.sectionBEQuestionIds.slice(1)], textHashes: { NEW: "0".repeat(64) } };
    const fresh = { entries: [redrawn, b, c], paperIds: { [a.key]: { ...ids[a.key], ids: ["NEW", ...ids[a.key].ids.slice(1)] }, [b.key]: ids[b.key], [c.key]: ids[c.key] } };
    const edited = a.sectionBEQuestionIds[0];
    const hashOf = (id: string) => (id === edited ? "e".repeat(64) : null);
    const kept = c12WritePlan(fresh, [a, b], committedIds, hashOf, false);
    expect(kept.reshuffled).toEqual([a.key]);
    expect(kept.entries.map((e) => e.key)).toEqual([a.key, b.key, c.key]);
    expect(kept.entries[0].questionIds).toEqual(a.questionIds);
    expect(kept.paperIds[a.key]).toEqual(ids[a.key]);
    expect(kept.entries[0].textHashes[edited], "a text edit re-reads the hash (a same-ids re-pin)").toBe("e".repeat(64));
    expect(c12RetiredVersions([a, b], kept.entries, []).map((h) => h.key), "...and retires the old version").toEqual([a.key]);
    expect(kept.entries[2]).toBe(c);
    expect(c12WritePlan(fresh, [a, b, c], { ...committedIds, [c.key]: ids[c.key] }, () => null, false).entries.slice(1), "a published paper the fresh build drops is kept").toEqual([b, c]);
    expect(c12WritePlan({ entries: [b], paperIds: { [b.key]: ids[b.key] } }, [a, b], committedIds, () => null, false).entries.map((e) => e.key)).toEqual([b.key, a.key]);
    const one = c12WritePlan(fresh, [a, b], committedIds, hashOf, [a.key]);
    expect(one.entries[0], "a named key is re-drawn").toBe(redrawn);
    expect(one.paperIds[a.key]).toEqual(fresh.paperIds[a.key]);
    expect(one.entries[1].questionIds, "an unnamed published key stays").toEqual(b.questionIds);
    const re = c12WritePlan(fresh, [a, b], committedIds, hashOf, true);
    expect(re.entries[0]).toBe(redrawn);
    expect(re.reshuffled).toEqual([a.key]);
    expect(() => c12WritePlan(fresh, [a, b], { [b.key]: ids[b.key] }, () => null, false)).toThrow(/not in the client pins/);
  });

  it("C12-PAPER-VERSION-1: every retired version names a pinned Class 12 paper (same prefix + family) and the server admits it", () => {
    const history = readHistory();
    const live = new Map([...readServer(), ...readChemServer(), ...readPhysServer(), ...readBioServer()].map((e) => [e.key, e]));
    for (const h of history) {
      const e = live.get(h.key);
      expect(e, h.key).toBeTruthy();
      expect([h.worksheetIdPrefix, h.family]).toEqual([e!.worksheetIdPrefix, e!.family]);
    }
    const idx = serverChecks.loadManifest(serverChecks.ALL_MANIFEST_FILES, { error: () => {} });
    expect(idx.dropped).toBe(0);
    const retiredCount = [...idx.byKey.values()].reduce((s, p) => s + (p.retired?.size ?? 0), 0);
    expect(retiredCount).toBe(history.length);
  });

  it("C12-PAPER-VERSION-1: a rebuild that changes a paper's written ids retires the old entry (once); an unchanged paper retires nothing", () => {
    const prev = readChemServer().slice(0, 2);
    if (prev.length < 2) return;
    const [a, b] = prev;
    const swapped = { ...a, sectionBEQuestionIds: ["NEW", ...a.sectionBEQuestionIds.slice(1)], textHashes: { ...a.textHashes, NEW: "0".repeat(64) } };
    const h1 = c12RetiredVersions(prev, [swapped, b], []);
    expect(h1.map((h) => [h.key, h.retiredVersion])).toEqual([[a.key, 1]]);
    expect(h1[0].sectionBEQuestionIds).toEqual(a.sectionBEQuestionIds);
    expect(c12RetiredVersions(prev, [swapped, b], h1)).toEqual(h1);
    expect(c12RetiredVersions([swapped, b], [a, b], h1).map((h) => h.retiredVersion)).toEqual([1, 2]);
    expect(c12RetiredVersions(prev, prev, [])).toEqual([]);
  });

  it("catalogue: 30 chapter tests + 50 full-length papers per product, unique keys and prefixes", () => {
    for (const p of C12_PRODUCTS) {
      expect(c12ChapterTests(p)).toHaveLength(C12_CHAPTER_TESTS_PER_PRODUCT);
      expect(c12FullPapers(p)).toHaveLength(C12_FULL_PAPERS_PER_PRODUCT);
      for (const d of [...c12ChapterTests(p), ...c12FullPapers(p)]) expect(d.family).toBe(FAMILY_OF[p]);
    }
    const all = C12_PRODUCTS.flatMap((p) => [...c12ChapterTests(p), ...c12FullPapers(p)]);
    // CHEM-PRODUCT-1: 3 products x 80 (Standard, Applied, Chemistry); PHYS-PRODUCT-1: + Physics = 4 x 80; BIO-PRODUCT-1: + Biology = 5 x 80. No prefix is a prefix of another.
    expect(new Set(all.map((d) => d.key)).size).toBe(400);
    expect(new Set(all.map((d) => d.worksheetIdPrefix)).size).toBe(400);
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
    // PHYS-PRODUCT-1: Physics - its 14 chapters (the curriculum registry's, in syllabus order) each 2x, Current Electricity and Ray
    // Optics 3x = 30; codes C12P-CT-01..30 / C12P-FM-01..50, keys TS12P-, prefixes ct-c12p- / fm-c12p-; 70 marks over the five bands.
    const phys = c12ChapterTests("physics");
    expect(phys.map((d) => d.paperCode)).toEqual(Array.from({ length: 30 }, (_, i) => `C12P-CT-${String(i + 1).padStart(2, "0")}`));
    const physCount = new Map<string, number>();
    for (const d of phys) physCount.set(d.topicKeys[0], (physCount.get(d.topicKeys[0]) ?? 0) + 1);
    expect([...physCount.keys()]).toEqual(CLASS12_PHYSICS.chapters.map((c) => c.key));
    expect([...physCount].filter(([, n]) => n === 3).map(([k]) => k).sort()).toEqual([...C12_PHYS_THIRD_PAPER].sort());
    expect([...physCount.values()].every((n) => n === 2 || n === 3)).toBe(true);
    expect(phys.slice(0, 2).map((d) => d.title)).toEqual(["Electric Charges and Fields", "Electric Charges and Fields, Paper 2"]);
    expect(phys.every((d) => d.key.startsWith("TS12P-CT-") && d.worksheetIdPrefix.startsWith("ct-c12p-") && d.topicKeys.length === 1)).toBe(true);
    expect(c12FullPapers("physics").map((d) => d.paperCode)).toEqual(Array.from({ length: 50 }, (_, i) => `C12P-FM-${String(i + 1).padStart(2, "0")}`));
    expect(c12FullPapers("physics")[0].title).toBe("Physics (042) Full-Length Paper 1");
    expect(C12_UNITS.physics.map((u) => u.marks)).toEqual([16, 17, 18, 12, 7]);
    expect(C12_FM_TOTAL_MARKS_OF.physics).toBe(70);
    // BIO-PRODUCT-1: Biology - its 13 chapters in syllabus order each 2x, four of them 3x = 30; codes C12B-, keys TS12B-, prefixes ct-c12b-.
    const bio = c12ChapterTests("biology");
    expect(bio.map((d) => d.paperCode)).toEqual(Array.from({ length: 30 }, (_, i) => `C12B-CT-${String(i + 1).padStart(2, "0")}`));
    const bioCount = new Map<string, number>();
    for (const d of bio) bioCount.set(d.topicKeys[0], (bioCount.get(d.topicKeys[0]) ?? 0) + 1);
    expect([...bioCount.keys()]).toEqual(CLASS12_BIOLOGY.chapters.map((c) => c.key));
    expect(C12_BIO_THIRD_PAPER.size).toBe(4);
    expect([...bioCount].filter(([, n]) => n === 3).map(([k]) => k).sort()).toEqual([...C12_BIO_THIRD_PAPER].sort());
    expect([...bioCount.values()].every((n) => n === 2 || n === 3)).toBe(true);
    expect(bio.every((d) => d.key.startsWith("TS12B-CT-") && d.worksheetIdPrefix.startsWith("ct-c12b-") && d.topicKeys.length === 1)).toBe(true);
    expect(c12FullPapers("biology")[49]).toMatchObject({ key: "TS12B-FM-50", worksheetIdPrefix: "fm-c12b-50--", title: "Biology (044) Full-Length Paper 50" });
    expect(C12_UNITS.biology.map((u) => u.marks)).toEqual([16, 20, 12, 12, 10]);
    expect(C12_FM_TOTAL_MARKS_OF.biology).toBe(70);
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

  it("WRITE CHEMISTRY (LT_WRITE_C12_CHEM_TEST_SERIES_MANIFEST=1 only): builds the 80 Chemistry papers from the Chemistry bank by the same assembler", () => {
    if (process.env.LT_WRITE_C12_CHEM_TEST_SERIES_MANIFEST !== "1") return;
    const before = [SERVER_FILE, CLIENT_FILE, ...CLASS10_FILES].map(sha);
    const b = writePlan(["chemistry"], CHEM_SERVER_FILE, CHEM_CLIENT_FILE);
    if (b.reshuffled.length) console.warn(`C12 Chemistry: ${b.reshuffled.length} published paper(s) ${ALLOW_RESHUFFLE === true ? "RE-DRAWN (LT_ALLOW_RESHUFFLE=1)" : `kept as committed unless named in LT_ALLOW_RESHUFFLE`}: ${b.reshuffled.join(" ")}`);
    retire(CHEM_SERVER_FILE, b.entries);
    writeFileSync(CHEM_SERVER_FILE, serializeC12Manifest(b.entries));
    writeFileSync(CHEM_CLIENT_FILE, serializeC12PaperIds(b.paperIds));
    expect([SERVER_FILE, CLIENT_FILE, ...CLASS10_FILES].map(sha), "the Maths and Class 10 files are never touched").toEqual(before);
  }, 120_000);

  it("CHEMISTRY: the pinned papers (if any) meet every rule - 70-mark pattern (D case x4, E long x5), >= 39 CBQ marks, units, one row per family, row cap, difficulty mix", () => {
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

  it("CHEMISTRY: the paper reads a row on the bank's own printed letter (C12_CHEM_PRINTED_SECTION, chapters.ts)", () => {
    expect({ ...C12_CHEM_PRINTED_SECTION_OF_STORED }).toEqual({ ...C12_CHEM_PRINTED_SECTION });
  });

  it("PHYS-PAPERS-1 WRITE (LT_WRITE_C12_PHYS_TEST_SERIES_MANIFEST=1 only): builds the Physics files from class12PhysicsBank (the Maths and Chemistry files stay byte-identical)", () => {
    if (process.env.LT_WRITE_C12_PHYS_TEST_SERIES_MANIFEST !== "1") return;
    const others = [SERVER_FILE, CLIENT_FILE, CHEM_SERVER_FILE, CHEM_CLIENT_FILE, ...CLASS10_FILES];
    const before = others.map(sha);
    // C12-CHEM-SAFEGUARD-1: published papers stay as committed; only LT_ALLOW_RESHUFFLE re-draws them (retired first).
    const b = writePlan(["physics"], PHYS_SERVER_FILE, PHYS_CLIENT_FILE);
    if (b.reshuffled.length) console.warn(`C12 Physics: ${b.reshuffled.length} published paper(s) ${ALLOW_RESHUFFLE === true ? "RE-DRAWN (LT_ALLOW_RESHUFFLE=1)" : `kept as committed unless named in LT_ALLOW_RESHUFFLE`}: ${b.reshuffled.join(" ")}`);
    retire(PHYS_SERVER_FILE, b.entries);
    writeFileSync(PHYS_SERVER_FILE, serializeC12Manifest(b.entries));
    writeFileSync(PHYS_CLIENT_FILE, serializeC12PaperIds(b.paperIds));
    expect(others.map(sha), "the Maths, Chemistry and Class 10 files are never touched").toEqual(before);
  }, 120_000);

  it("PHYSICS: all 80 pinned papers meet every rule - 70-mark 042 pattern, units, >= 39 CBQ, >= 2 diagram questions, >= 5 sources, families, cap, figures", () => {
    const entries = readPhysServer();
    const ids = readPhysClient();
    const want = [...c12ChapterTests("physics"), ...c12FullPapers("physics")];
    expect(entries.map((e) => [e.key, e.worksheetIdPrefix, e.paperCode, e.number, e.family, e.subject])).toEqual(
      want.map((d) => [d.key, d.worksheetIdPrefix, d.paperCode, d.number, "c12-phys", "Physics"]),
    );
    expect(Object.keys(ids), "client pins and server manifest list the same papers").toEqual(entries.map((e) => e.key));
    expect(violations(entries, ids)).toEqual([]);
    // The 50 full papers together ask for a drawing in at least 8 of the 14 chapters.
    const rowOf = new Map(class12PhysicsBank.map((q) => [String(q.id), q]));
    const drawn = entries.filter((e) => e.kind === "mock").flatMap((e) => e.questionIds.map((id) => rowOf.get(id)!)).filter(isDrawingRow);
    expect(new Set(drawn.map((q) => q.topicKey)).size).toBeGreaterThanOrEqual(C12_PHYS_FM_MIN_DRAWING_CHAPTERS);
    // No row is on more than 12 papers of the whole product (chapter tests and full papers together).
    const use = new Map<string, number>();
    for (const e of entries) for (const id of e.questionIds) use.set(id, (use.get(id) ?? 0) + 1);
    expect(Math.max(...use.values())).toBeLessThanOrEqual(C12_FM_MAX_PAPERS_PER_ROW);
    const alone = serverChecks.loadManifest(PHYS_SERVER_FILE, quietLogger);
    expect(alone.dropped).toBe(0);
    expect(alone.count).toBe(80);
  }, 120_000);

  it("PHYSICS: a fresh build is deterministic and passes every rule", () => {
    const build = () => buildC12Manifest({ physics: class12PhysicsBank }, serverChecks.canonicalQuestionTextHash, ["physics"]);
    const [x, y] = [build(), build()];
    expect(serializeC12Manifest(x.entries)).toBe(serializeC12Manifest(y.entries));
    expect(serializeC12PaperIds(x.paperIds)).toBe(serializeC12PaperIds(y.paperIds));
    expect(violations(x.entries, x.paperIds)).toEqual([]);
  }, 120_000);

  it("PHYSICS: every reviewed-out row is swapped, in place, and nothing else moves", () => {
    const pins = readPhysClient();
    const on = new Set(Object.values(pins).flatMap((p) => p.ids));
    for (const id of C12_PHYS_HELD_AFTER_DRAW) expect(on.has(id), `${id} is held`).toBe(false);
    for (const s of physSwaps) {
      expect(pins[s.paper].ids, `${s.paper} has ${s.in}`).toContain(s.in);
      expect(pins[s.paper].ids, `${s.paper} no longer has ${s.out}`).not.toContain(s.out);
    }
    // The bare draw (no swaps) differs from the pins only in the swapped slots.
    const pool = buildPool("physics", class12PhysicsBank);
    let moved = 0;
    for (const { def, paper } of [...assembleChapterTests(pool).papers, ...assembleFullPapers(pool).papers])
      paper.questions.forEach((q, i) => {
        if (q.id === pins[def.key].ids[i]) return;
        moved += 1;
        expect(physSwaps.some((s) => s.paper === def.key && s.out === q.id && s.in === pins[def.key].ids[i]), `${def.key} ${q.id}`).toBe(true);
      });
    expect(moved).toBe(physSwaps.length);
  }, 120_000);

  it("PHYSICS: a stem that points at a question the paper does not print, and a held row, never reach a paper", () => {
    const byId = new Map(class12PhysicsBank.map((q) => [String(q.id), q]));
    const why = (id: string) => ineligibleReason(byId.get(id)!, "physics");
    for (const id of ["C12P-EXEMP-1-sa-21", "C12P-NCERT-3-eg-2", "C12P-EXEMP-6-mcq1-5", "C12P-PYQ-2026-55-1-1-13"]) expect(why(id), id).toBe("cross-reference");
    for (const id of ["C12P-PYQ-2026-55-1-1-22A", "C12P-PYQ-2024-55-1-1-23B", "C12P-SQP-2024-25-31B"]) expect(why(id), id).toBe("stray-label");
    expect(why("C12P-PYQ-2025-55-5-1-31B"), "E with a combining arrow prints an empty box").toBe("vector-glyph");
    expect(why("C12P-PYQ-2026-55-4-1-18A"), "'(a) ...' with no (b)").toBe("lone-part");
    expect(why("C12P-LT-SEM-058"), "released: ANSWER-KEY-TICK-1 ticks 'a conductor, ...' by its text").toBeNull();
    expect(why("C12P-PYQ-2024-55-5-3-28"), "'cross-section 1.0 mm^2' is not a reference").toBeNull();
    for (const id of Object.keys(C12_PHYS_HELD_ROWS)) expect(["held-row", "pin-ineligible"], `${id} is a bank row and is held`).toContain(why(id));
  });

  it("PHYSICS: the rule checker bites - no diagrams, few sources, low CBQ and one answer letter are each reported on a real pinned paper", () => {
    expect(String(C12_PHYS_DIAGRAM_STEP), "the restated pattern is the bank's own").toBe(String(PHYS_BANK_DIAGRAM_STEP));
    const e = readPhysServer().find((x) => x.key === "TS12P-FM-01")!;
    const ids = { [e.key]: readPhysClient()[e.key] };
    const on = new Set(e.questionIds);
    const saved = ALL_BANKS.physics;
    const withRows = (edit: (q: CanonicalQuestion, i: number) => CanonicalQuestion) => {
      ALL_BANKS.physics = saved.map((q) => (on.has(String(q.id)) ? edit(q, e.questionIds.indexOf(String(q.id))) : q));
      try {
        return violations([e], ids);
      } finally {
        ALL_BANKS.physics = saved;
      }
    };
    expect(withRows((q) => q)).toEqual([]);
    expect(withRows((q) => ({ ...q, isCompetencyBased: false })).some((x) => /: 0 CBQ marks/.test(x))).toBe(true);
    expect(withRows((q) => (q.format === "MCQ" ? { ...q, answer: q.options![0] } : q)).some((x) => /answer letters/.test(x))).toBe(true);
    expect(withRows((q) => ({ ...q, difficulty: "Medium" })).some((x) => /no Hard question/.test(x))).toBe(true);
    // Every slot refilled from authored rows without a figure or diagram step: the diagram and source rules both fire.
    const plain = saved.filter((q) => String(q.id).startsWith("C12P-LT-") && !isDiagramRow(q)).slice(0, e.questionIds.length).map((q) => String(q.id));
    const v = violations([{ ...e, questionIds: plain }], { [e.key]: { ...ids[e.key], ids: plain } });
    expect(v.some((x) => /: 0 diagram-based questions/.test(x))).toBe(true);
    expect(v.some((x) => /: 1 sources/.test(x))).toBe(true);
    expect(v.some((x) => /: 0 drawing questions/.test(x))).toBe(true);
  });

  it("BIO-PRODUCT-1: the 044 paper is the SQP 2026-27 pattern (16 / 5 / 7 / 2 case x4 / 3 long x5 = 70), CBQ floor 39, on the bank's printed letters", () => {
    expect(c12FmSections("biology")).toBe("A".repeat(16) + "BBBBB" + "CCCCCCC" + "DD" + "EEE");
    expect(c12SectionMarks("biology")).toEqual({ A: 1, B: 2, C: 3, D: 4, E: 5 });
    expect(c12CaseSection("biology")).toBe("D");
    const reg = CLASS12_BIOLOGY.paperDesign as { marks: number; sections: Array<{ section: string; count: number; marks: number }> };
    expect(reg.marks).toBe(C12_FM_TOTAL_MARKS_OF.biology);
    expect(reg.sections.map((x) => x.section.repeat(x.count)).join("")).toBe(c12FmSections("biology"));
    for (const x of reg.sections) expect(c12SectionMarks("biology")[x.section as "A"], x.section).toBe(x.marks);
    expect({ ...C12_CHEM_PRINTED_SECTION_OF_STORED }).toEqual({ ...C12_BIO_PRINTED_SECTION });
    expect(C12_FM_MIN_CBQ_MARKS_OF.biology).toBe(C12_BIO_MIN_CBQ_MARKS);
  });

  it("BIO-PRODUCT-1: no Biology paper is pinned yet on either side; once pinned, client and server agree and every rule holds", () => {
    const entries = readBioServer();
    expect(Object.keys(readBioClient()).sort()).toEqual(entries.map((e) => e.key).sort());
    expect(violations(entries, readBioClient())).toEqual([]);
  });

  it("PHYSICS: the 042 paper is the SQP 2026-27 pattern (A 12 MCQ + 4 A-R, B 5x2, C 7x3, D 2 case x4, E 3 long x5 = 70), read on the bank's printed letter", () => {
    expect(c12FmSections("physics")).toBe("A".repeat(16) + "BBBBB" + "CCCCCCC" + "DD" + "EEE");
    expect(c12SectionMarks("physics")).toEqual({ A: 1, B: 2, C: 3, D: 4, E: 5 });
    expect(c12CaseSection("physics")).toBe("D");
    expect(C12_FM_BLUEPRINT_OF.physics.filter((s) => s.section === "A").map((s) => [s.kind, s.count])).toEqual([["MCQ", 12], ["AR", 4]]);
    // The curriculum registry's own reading of the SQP (class12Physics.ts paper pattern) agrees, slot by slot (printed letters).
    const reg = CLASS12_PHYSICS.paperDesign as { marks: number; sections: Array<{ section: string; count: number; marks: number }> };
    expect(reg.marks).toBe(70);
    expect(reg.sections.map((x) => x.section.repeat(x.count)).join("")).toBe(c12FmSections("physics"));
    for (const x of reg.sections) expect(c12SectionMarks("physics")[x.section as "A"], x.section).toBe(x.marks);
    expect({ ...C12_CHEM_PRINTED_SECTION_OF_STORED }).toEqual({ ...C12_PHYS_PRINTED_SECTION });
    expect(C12_FM_MIN_CBQ_MARKS_OF.physics).toBe(C12_PHYS_MIN_CBQ_MARKS);
  });

  it("CHEMISTRY: pinEligible false, an OR internal choice, a case study in E, and the reviewer's near-duplicate pairs never reach a paper", () => {
    const base = { id: "C12C-X-1", topicKey: "c12-chem-solutions", subtopic: "s", section: "D", marks: 5, format: "Long", difficulty: "Medium",
      questionText: "Explain osmosis and reverse osmosis with one use of each, and state one difference between them.", answer: "x", solutionSteps: ["[5 marks] x"] } as unknown as CanonicalQuestion;
    expect(ineligibleReason(base, "chemistry")).toBeNull();
    expect(ineligibleReason({ ...base, pinEligible: false, pinNote: "internal-choice" } as unknown as CanonicalQuestion, "chemistry")).toBe("pin-ineligible");
    expect(ineligibleReason({ ...base, format: "Case-Based" } as CanonicalQuestion, "chemistry"), "5-mark case in printed E").toBe("shape");
    expect(ineligibleReason({ ...base, questionText: `${base.questionText}\nOR\nDescribe reverse osmosis.` } as CanonicalQuestion, "chemistry"), "an OR alternative").toBe("internal-choice");
    const byId = new Map(CHEM_BANK.map((q) => [String(q.id), q]));
    const fam = familyIndex(CHEM_BANK);
    for (const [a, b] of [["C12C-PYQ-2024-COMPTT-56S1-1", "C12C-PYQ-2025-56-1-1-02"], ["C12C-PYQ-2022-56-1-2-11B", "C12C-PYQ-2022-56-3-2-07"]]) {
      if (!byId.has(a) || !byId.has(b)) continue;
      expect(fam.get(a), `${a} / ${b} are one family (CHEM-CONTENT-2 variantFamily)`).toBe(fam.get(b));
    }
    expect(CHEM_BANK.filter((q) => (q as CanonicalQuestion & { pinEligible?: unknown }).pinEligible === false).every((q) => ineligibleReason(q, "chemistry") !== null)).toBe(true);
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
    // Rows carry the bank's STORED letters (printed D case x4 is stored E; printed E long x5 is stored D).
    const stored = (p: string) => ({ D: "E", E: "D" } as Record<string, string>)[p] ?? p;
    const rows = [...sec].map((s) => row(stored(s), c12SectionMarks("chemistry")[s as "A"], s === "D" ? { format: "Case-Based" } : {}));
    // A 4-mark case study in a printed E (long answer) slot (the MATHS shape) must be reported.
    rows[rows.length - 1] = row("E", 4, { format: "Case-Based" });
    const qids = rows.map((q) => String(q.id));
    const e = { key: "TS12C-FM-01", subject: "Chemistry", kind: "mock", number: 1, paperCode: "C12C-FM-01", topicKey: null, worksheetIdPrefix: "fm-c12c-01--",
      questionIds: qids, sectionBEQuestionIds: [], textHashes: {}, family: "c12-chem" } as unknown as C12ManifestEntry;
    const saved = ALL_BANKS.chemistry;
    ALL_BANKS.chemistry = rows;
    try {
      const v = violations([e], { [e.key]: { ids: qids, sections: sec, family: "c12-chem" } });
      expect(v.some((x) => /section\/marks D\/4 in slot E/.test(x)), v.join("\n")).toBe(true);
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
        // Distinct words per row (CHEM-PAPERS-1's near-duplicate check compares stems; numbered copies of one sentence are near-dupes).
        questionText: `Synthetic ${topicKey} ${section}: ${Array.from({ length: 8 }, (_, w) => `w${(n * 7919 + w * 104729) % 1000003}`).join(" ")}?`,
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
      // STORED letters (bank README): a 4-mark case study is stored E, a 5-mark long answer stored D.
      for (let k = 0; k < 10; k += 1) add(t, "E", 4, "Case-Based", k);
      for (let k = 0; k < 10; k += 1) add(t, "D", 5, "Long", k);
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
