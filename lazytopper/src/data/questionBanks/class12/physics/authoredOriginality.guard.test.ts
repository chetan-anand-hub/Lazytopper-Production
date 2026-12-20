// @vitest-environment node
// PHYS-AUTHORED-INFRA-1 (20 Dec 2026): LazyTopper-authored Class 12 Physics rows (C12P-LT-…) must not copy an official question (board,
// SQP, CBSE booklet, NCERT, Exemplar) - by text or by physics data - nor duplicate another authored row; and every authored row
// carries a complete worked solution. Rules: ./authoredRules.ts, in words ./AUTHORING_RULES.md. The physics twin of
// ../maths/authoredOriginality.guard.test.ts + ../maths/authoredDataOriginality.guard.test.ts.
//
// CANDIDATE MODE (authoring lanes, before a PR): C12P_AUTHORED_ROWS=<rows folder or file> runs the candidate rows through the
// generator's checks and the originality guard against the committed bank and the reference fixture:
//   C12P_AUTHORED_ROWS=/path/to/rows pnpm exec vitest run src/data/questionBanks/class12/physics/authoredOriginality.guard.test.ts --maxWorkers=1
//
// Calibration (20 Dec 2026, 912 official rows, every row judged against every row of ANOTHER paper as if it were authored): the text
// rules (exact, near, oneconst, mask, story, axes) fire on no pair; the data rules fire on 7 ordered pairs (4 distinct): a compound
// microscope numerical reused with one length changed (2025 55/6/1 Q32 ~ APQ 2023-24 Set 2 Q32), a glass-sphere numerical (radius
// 6 cm vs 10 cm, n = 1.5), and the diode network of CFPQ Vol 1 printed again in the 2026 board paper (55/1/1 Q25). Each is a real
// one-constant or same-data pair: the rules are calibrated to what the owner rule calls a copy.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  AUTHORED_ID as GEN_AUTHORED_ID,
  DERIVATION_ASK as GEN_DERIVATION_ASK,
  LABELLED_ASK as GEN_LABELLED_ASK,
  LABELS_STEP as GEN_LABELS_STEP,
  RAY_ASK as GEN_RAY_ASK,
  STEP_MINIMUM as GEN_STEP_MINIMUM,
  authoredQuotas,
  parseReferenceArgs,
  referenceEntries,
  referenceFixtureTs,
} from "../../../../../scripts/c12phys/authored.mjs";
import { collectInputs, normaliseRow, parseRowsText, readCurriculum, run, structuralErrors, toStored } from "../../../../../scripts/c12phys/rowsToTs.mjs";
import { getClass12PhysFiguresForQuestion } from "../../../figures/class12PhysicsFigureVisuals";
import { NCERT_EXEMPLAR_COVERAGE, NCERT_EXEMPLAR_REFERENCE } from "./__fixtures__/ncertExemplarReference";
import {
  AUTHORED_ID,
  DERIVATION_ASK,
  LABELLED_ASK,
  LABELS_STEP,
  RAY_ASK,
  STEP_MINIMUM,
  authoredRowErrors,
  findCopies,
  fullReference,
  isAuthored,
  referenceFromBank,
  keyReferenceErrors,
  quantities,
  type PhysHit,
  type PhysReferenceEntry,
} from "./authoredRules";
import type { C12PRow } from "./chapters";
import { AUTHORED_ID as GUARD_AUTHORED_ID, checkC12PRows } from "./guards";
import { class12PhysicsBank } from "./index";

/**
 * The reference set the guard compares against: the bank's NCERT / Exemplar rows read off the bank itself (never stale) plus the
 * committed fixture's entries the bank does not hold (rows out of the 2026-27 syllabus or merged as duplicates, EXCLUDED_ROWS.md).
 */
const REFERENCE = fullReference(class12PhysicsBank, NCERT_EXEMPLAR_REFERENCE);

/** Pairs a rule flags that are NOT copies, each with the reason, after reading both rows. Exact ids; both orders accepted. */
export const ALLOWLIST: ReadonlyArray<{ authored: string; other: string; reason: string }> = [];
const allowed = (h: PhysHit) => ALLOWLIST.some((e) => (e.authored === h.authored && e.other === h.other) || (e.authored === h.other && e.other === h.authored));
const show = (hs: PhysHit[]) => [...new Set(hs.map((h) => `${h.authored} ~ ${h.other} [${h.rules.join(", ")}]`))];

const APP = resolve(__dirname, "../../../../..");
const FIX = join(APP, "scripts/c12phys/fixtures/authored");
const tmp = mkdtempSync(join(tmpdir(), "c12phys-lt-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const figs = (id: string) => getClass12PhysFiguresForQuestion(id).length;

/** Candidate rows (generator input format) -> stored rows, plus the generator's structural errors. */
function candidates(paths: string[]) {
  const { chapters } = readCurriculum(APP);
  const aliases = JSON.parse(readFileSync(join(APP, "scripts/c12phys/subtopicAliases.json"), "utf8"));
  const raw = collectInputs(paths).rows.flatMap((f: string) => parseRowsText(readFileSync(f, "utf8"), f).map((r: object) => ({ ...normaliseRow(r, aliases), __file: f })));
  return { errors: structuralErrors(raw, chapters) as string[], rows: raw.map((r: object) => toStored(r)) as C12PRow[] };
}

const base = { classLevel: "12", subject: "Physics", subtopic: "x", section: "C", marks: 3, format: "Short", difficulty: "Medium", bloomSkill: "Applying", solutionSteps: [], isCompetencyBased: false } as unknown as C12PRow;
const off = (id: string, topicKey: string, questionText: string): C12PRow => ({ ...base, id, topicKey, questionText });
const lt = (id: string, topicKey: string, questionText: string): C12PRow => ({ ...base, id, topicKey, questionText });
const CUR = "c12-phys-current-electricity", ROP = "c12-phys-ray-optics", DUA = "c12-phys-dual-nature", EPC = "c12-phys-electrostatic-potential-and-capacitance";
/** Rules that fire for one authored text against one official text (same chapter unless given). */
const rulesFor = (o: string, a: string, oKey = CUR, aKey = oKey) => findCopies([off("C12P-PYQ-2025-55-1-1-01", oKey, o), lt("C12P-LT-CUR-901", aKey, a)]).flatMap((h) => h.rules);

describe("Class 12 Physics authored rows: originality and completeness", () => {
  it("the bank: no authored row copies an official row, the reference fixture, or another authored row", () => {
    const bad = findCopies(class12PhysicsBank, REFERENCE).filter((h) => !allowed(h));
    expect(show(bad), show(bad).join("\n")).toEqual([]);
  });
  it("the bank: every authored row is complete (worked solution, step minimum, no derivation ask, Diagram / Labels, its own figure) and keys are consistent", () => {
    expect(authoredRowErrors(class12PhysicsBank, figs)).toEqual([]);
    expect(keyReferenceErrors(class12PhysicsBank)).toEqual([]);
    expect(class12PhysicsBank.filter(isAuthored).every((q) => GUARD_AUTHORED_ID.test(q.id))).toBe(true);
  });
  it("every allowlist entry names real rows, has a reason, and is still flagged", () => {
    const hits = findCopies(class12PhysicsBank, REFERENCE);
    const ids = new Set([...class12PhysicsBank.map((q) => q.id), ...REFERENCE.map((r) => r.src)]);
    for (const e of ALLOWLIST) {
      expect(ids.has(e.authored) && ids.has(e.other), `${e.authored} / ${e.other}`).toBe(true);
      expect(e.reason.length).toBeGreaterThan(20);
      expect(hits.some((h) => allowed(h) && [h.authored, h.other].includes(e.authored) && [h.authored, h.other].includes(e.other))).toBe(true);
    }
  });
  it("one rule, two places: the generator's authored rules (scripts/c12phys/authored.mjs) equal the guard's", () => {
    for (const [a, b] of [[AUTHORED_ID, GEN_AUTHORED_ID], [AUTHORED_ID, GUARD_AUTHORED_ID], [DERIVATION_ASK, GEN_DERIVATION_ASK], [LABELLED_ASK, GEN_LABELLED_ASK], [RAY_ASK, GEN_RAY_ASK], [LABELS_STEP, GEN_LABELS_STEP]] as const) {
      expect(a.source).toBe(b.source);
      expect(a.flags).toBe(b.flags);
    }
    expect(STEP_MINIMUM).toEqual(GEN_STEP_MINIMUM);
  });

  describe("fixture (scripts/c12phys/fixtures/authored: 6 test-only rows, 2 chapters) through the generator", () => {
    const out = join(tmp, "bank");
    const pub = join(tmp, "public");
    const p = run([FIX, "--out", out, "--public", pub, "--no-figures"]);
    const load = async () => ((await import(join(out, "index.ts"))) as { class12PhysicsBank: C12PRow[] }).class12PhysicsBank;
    const loadFigs = async () => ((await import(join(out, "figures.ts"))) as { getClass12PhysFiguresForQuestion: (id: string) => unknown[] }).getClass12PhysFiguresForQuestion;

    it("writes <chapter>.authored.ts and binds the authored figure as a sanitised SVG", () => {
      expect(p.rowCount).toBe(6);
      expect([...p.files.keys()].filter((k: string) => /\.authored\.ts$/.test(k)).sort()).toEqual(["current-electricity.authored.ts", "ray-optics.authored.ts"]);
      expect(p.figures).toEqual([expect.objectContaining({ rowId: "C12P-LT-CUR-002", kind: "svg" })]);
      const svg = readFileSync(join(pub, "figures/c12-phys/C12P-LT-CUR-002.svg"), "utf8");
      expect(svg.startsWith("<svg")).toBe(true);
      const manifest = JSON.parse(readFileSync(join(pub, "figures/c12-phys/manifest.json"), "utf8"));
      expect(manifest.entries).toEqual([expect.objectContaining({ rowId: "C12P-LT-CUR-002", kind: "svg", file: "/figures/c12-phys/C12P-LT-CUR-002.svg", sourceSvg: "figs/fixture-cur-002.svg" })]);
    });
    it("the rows pass the bank guard and the authored-row rules; sourcePaper, variantFamily and the solution-figure spec are stored", async () => {
      const rows = await load();
      const f = await loadFigs();
      expect(checkC12PRows(rows, (id) => f(id).length)).toEqual([]);
      expect(authoredRowErrors(rows, (id) => f(id).length)).toEqual([]);
      expect(keyReferenceErrors(rows)).toEqual([]);
      const by = Object.fromEntries(rows.map((r) => [r.id, r]));
      expect(by["C12P-LT-CUR-002"]).toMatchObject({ sourcePaper: "LazyTopper", requiresDiagram: true, variantFamily: "CUR-series-parallel-pair", isCompetencyBased: true });
      expect(by["C12P-LT-ROP-002"].solutionFigureSpec).toMatch(/arrows/);
      expect(by["C12P-LT-ROP-003"]).toMatchObject({ section: "E", marks: 4, format: "Case-Based" }); // stored slot letter: 4-mark case = E
      expect(rows.every((r) => r.pinEligible === undefined)).toBe(true);
    });
    it("genuinely new questions pass against the WHOLE committed bank and each other", async () => {
      const rows = await load();
      expect(show(findCopies([...class12PhysicsBank, ...rows], REFERENCE))).toEqual([]);
    });
    it("NEGATIVE CONTROLS against the real bank: a one-constant copy and a re-dressed copy of committed rows fail", async () => {
      const rows = await load();
      const cells = class12PhysicsBank.find((q) => q.questionText.startsWith("Three cells A, B and C of emfs 2 V, 3 V and 5 V"));
      expect(cells, "control row (2023+ board: three cells in parallel) present").toBeDefined();
      const oneConst = { ...rows[0], id: "C12P-LT-CUR-090", topicKey: cells!.topicKey, questionText: cells!.questionText.replace("5 Ω, 5 Ω and 1 Ω", "5 Ω, 5 Ω and 2 Ω") };
      const hit1 = findCopies([...class12PhysicsBank, oneConst]).filter((h) => h.authored === "C12P-LT-CUR-090");
      expect(hit1.map((h) => h.other)).toContain(cells!.id);
      expect(hit1.flatMap((h) => h.rules)).toEqual(expect.arrayContaining(["oneconst", "data-1"]));
      const lens = class12PhysicsBank.find((q) => q.questionText.includes("A convex lens of focal length 10 cm, a concave lens of focal length 15 cm"));
      expect(lens).toBeDefined();
      // same three lenses, re-worded, in metres
      const redressed = { ...rows[3], id: "C12P-LT-ROP-090", questionText: "Three thin lenses touch along one axis: a converging lens (f = 0.10 m), a diverging lens (f = 0.15 m) and an unknown lens. The combination behaves as a converging lens of focal length 0.12 m. Identify the unknown lens and its focal length." };
      const hit2 = findCopies([...class12PhysicsBank, redressed]).filter((h) => h.authored === "C12P-LT-ROP-090");
      expect(hit2.map((h) => h.other)).toContain(lens!.id);
      expect(hit2.flatMap((h) => h.rules)).toContain("data");
    });
  });

  it("NEGATIVE CONTROLS (the owner rule's copy patterns) fail; genuinely different questions pass", () => {
    const cir = "Three resistors of 2 Ω, 3 Ω and 6 Ω are connected in parallel across a 12 V battery of negligible internal resistance. Find the current drawn from the battery.";
    // same circuit topology, one resistor changed (text + data)
    expect(rulesFor(cir, cir.replace("6 Ω", "4 Ω"))).toEqual(expect.arrayContaining(["oneconst", "data-1"]));
    // same circuit re-worded, one resistor changed (data only)
    expect(rulesFor(cir, "A 12 V source with no internal resistance feeds a parallel bank of 2 Ω, 3 Ω and 4 Ω resistors. How much current leaves the source?")).toContain("data-1");
    // same numerical, units rescaled
    expect(rulesFor("A convex lens of focal length 20 cm forms an image of an object placed 30 cm from it. Find the image distance.", "An object is 0.30 m from a convex lens whose focal length is 0.20 m. Where is the image?", ROP)).toContain("data");
    // same lens set-up, one distance changed
    expect(rulesFor("A convex lens of focal length 20 cm forms an image of an object placed 30 cm from it. Find the image distance.", "An object stands 25 cm from a convex lens of focal length 20 cm. Locate its image.", ROP)).toContain("data-1");
    // same mirror set-up, one distance changed, sign convention written in
    expect(rulesFor("An object is placed 30 cm in front of a concave mirror of focal length 20 cm. Find the position of the image.", "For a concave mirror, f = −20 cm and u = −45 cm. Find v.", ROP)).toContain("data-1");
    // the same circuit with every resistance doubled (rescaled duplicate)
    expect(rulesFor(cir, "Three resistors of 4 Ω, 6 Ω and 12 Ω are joined in parallel across a 12 V battery. What current does the battery supply?")).toContain("data-scaled");
    // the official story with all its numbers changed
    const story = "A student connects a resistance box, a galvanometer and a cell of emf 2 V in series. With 400 Ω in the box the galvanometer shows a full-scale deflection of 30 divisions; with 900 Ω it shows 15 divisions. Find the galvanometer resistance.";
    expect(rulesFor(story, story.replace("2 V", "3 V").replace("400 Ω", "300 Ω").replace("900 Ω", "700 Ω"))).toContain("mask");
    // the same graph with the axes relabelled
    expect(rulesFor("In a photoelectric experiment the graph of stopping potential versus frequency of the incident light is a straight line. What does its slope give?", "In a photoelectric experiment the graph of frequency of the incident light versus stopping potential is a straight line. What does its slope give?", DUA)).toContain("axes");
    // the same data set with a different ask (sub-task of the official data)
    expect(rulesFor("Capacitors of 2 μF, 3 μF and 6 μF are connected in series across a 100 V supply. Find (a) the equivalent capacitance (b) the charge on each (c) the energy stored.", "Capacitors of 2 μF, 3 μF and 6 μF are joined in series. Find their equivalent capacitance.", EPC)).toContain("data-sub");
    // verbatim, and a verbatim stock question with no numbers
    expect(rulesFor(cir, cir)).toContain("exact");
    expect(rulesFor("Draw a labelled ray diagram of an astronomical telescope in normal adjustment.", "Draw a labelled ray diagram of an astronomical telescope in normal adjustment.", ROP)).toContain("exact");
    // NOT copies: a different circuit, a different set-up with a shared value, a shared stem with new data, another chapter
    expect(rulesFor(cir, "A 9 V battery of internal resistance 1 Ω is connected to two resistors of 4 Ω and 12 Ω in parallel. Find the terminal voltage.")).toEqual([]);
    expect(rulesFor("A convex lens of focal length 20 cm forms an image of an object placed 30 cm from it. Find the image distance.", "A concave mirror of focal length 20 cm forms an image three times the size of the object. Find the two possible object distances.", ROP)).toEqual([]);
    expect(rulesFor("A convex lens of focal length 20 cm forms an image of an object placed 30 cm from it. Find the image distance.", "A convex lens of focal length 15 cm forms an image of an object placed 40 cm from it. Find the image distance and the magnification.", ROP)).toEqual([]);
    expect(rulesFor("A 2 μF capacitor is charged to 100 V. Find the energy stored.", "A coil of inductance 2 mH carries a current of 100 mA. Find the energy stored.", EPC, "c12-phys-electromagnetic-induction")).toEqual([]);
    // angles alone are commonplace data
    expect(rulesFor("A ray is incident at 60° on a prism of angle 60°. Find the angle of emergence if the refractive index is √3.", "Light falls at 60° on one face of an equilateral prism, 60° apex. Explain why it may emerge grazing.", ROP)).not.toContain("data");
  });

  it("between AUTHORED rows: practice variants pass; an exact or rescaled duplicate fails (owner ruling 11 Dec 2026), family or not", () => {
    const a = "Three resistors of 2 Ω, 3 Ω and 6 Ω are connected in parallel across a 12 V battery. Find the current drawn.";
    const pair = (x: string, y: string) => findCopies([lt("C12P-LT-CUR-801", CUR, x), lt("C12P-LT-CUR-802", CUR, y)]).flatMap((h) => h.rules);
    expect(pair(a, a.replace("6 Ω", "4 Ω"))).toEqual([]); // a variant: one value changed is practice between OUR rows
    expect(pair(a, "A 12 V battery drives three parallel resistors, 3 Ω, 4 Ω and 12 Ω. Find the battery current.")).toEqual([]);
    expect(pair(a, "A 12 V battery drives three parallel resistors of 2 Ω, 3 Ω and 6 Ω. How much current flows from it?")).toContain("data");
    expect(pair(a, a.replace("2 Ω, 3 Ω and 6 Ω", "4 Ω, 6 Ω and 12 Ω"))).toContain("data-scaled");
    expect(pair(a, a)).toContain("exact");
    // internal-choice siblings of one authored question are one item
    expect(findCopies([lt("C12P-LT-CUR-803A", CUR, a), lt("C12P-LT-CUR-803B", CUR, a)])).toEqual([]);
  });

  it("units and data atoms: SI canonical values, prefixes, powers of ten, eV, indices and turns", () => {
    expect(quantities("20 cm, 0.2 m, 200 mm")).toEqual(["L:2.000e-1", "L:2.000e-1", "L:2.000e-1"]);
    expect(quantities("2 μF; 2 µF; 3.0 × 10⁸ m/s; 10⁻⁶ C; 5 kΩ; 2 eV; 600 nm; refractive index 1.5; 100 turns")).toEqual(
      ["Cap:2.000e-6", "Cap:2.000e-6", "E:3.204e-19", "L:6.000e-7", "N:1.000e+2", "Q:1.000e-6", "R:5.000e+3", "Speed:3.000e+8", "n:1.500e+0"],
    );
    expect(quantities("Options (A) and (D); R₁ = 4 Ω")).toEqual(["R:4.000e+0"]);
  });

  it("reference fixture: typed, test-only, built by the loader from NCERT / Exemplar rows, and guarded against", () => {
    expect(Array.isArray(NCERT_EXEMPLAR_REFERENCE)).toBe(true);
    expect(typeof NCERT_EXEMPLAR_COVERAGE).toBe("object");
    // the loader: rows (generator format) -> entries -> the fixture module text
    const rows = [
      { id: "C12P-NCERT-3-eg-7", source: "ncert", topicKey: CUR, questionText: "A network of four 10 Ω resistors is connected to a 20 V battery as shown. Find the current in each resistor." },
      { id: "C12P-EXEMP-9-sa-4", source: "ncert-exemplar", topicKey: ROP, questionText: "An  object is placed  15 cm from a concave mirror of radius of curvature 20 cm." },
      { id: "C12P-PYQ-2025-55-1-1-01", source: "board", topicKey: CUR, questionText: "not reference" },
    ];
    const entries = referenceEntries(rows) as PhysReferenceEntry[];
    expect(entries.map((e) => [e.src, e.kind])).toEqual([["C12P-EXEMP-9-sa-4", "exemplar"], ["C12P-NCERT-3-eg-7", "ncert"]]);
    expect(entries[0].text).toBe("An object is placed 15 cm from a concave mirror of radius of curvature 20 cm.");
    const ts = referenceFixtureTs(entries);
    expect(ts).toMatch(/export const NCERT_EXEMPLAR_REFERENCE: ReadonlyArray<PhysReferenceEntry> = \[/);
    expect(ts).toMatch(/"c12-phys-current-electricity": \{\s*"ncert": 1,\s*"exemplar": 0\s*\}/);
    // an authored row that copies a reference entry (not a bank row) is caught; one that does not, passes
    const copy = lt("C12P-LT-ROP-950", ROP, "A concave mirror has radius of curvature 20 cm. An object stands 25 cm in front of it. Find the image.");
    expect(findCopies([copy], entries).map((h) => [h.other, h.rules])).toEqual([["C12P-EXEMP-9-sa-4", ["data-1"]]]);
    expect(findCopies([lt("C12P-LT-ROP-951", ROP, "A convex mirror of focal length 30 cm gives an image one-third the size of the object. Find the object distance.")], entries)).toEqual([]);
    // the committed fixture is the loader's output and is imported by tests only
    const committed = readFileSync(join(__dirname, "__fixtures__/ncertExemplarReference.ts"), "utf8");
    expect(committed).toBe(referenceFixtureTs([...NCERT_EXEMPLAR_REFERENCE]));
  });

  it("reference set: non-empty, derived from the bank's NCERT / Exemplar rows, covers both kinds and every chapter, and the fixture is not empty", () => {
    const bankNcert = class12PhysicsBank.filter((q) => q.id.startsWith("C12P-NCERT-"));
    const bankExemp = class12PhysicsBank.filter((q) => q.id.startsWith("C12P-EXEMP-"));
    expect(bankNcert.length).toBeGreaterThan(0);
    expect(bankExemp.length).toBeGreaterThan(0);
    const fromBank = referenceFromBank(class12PhysicsBank);
    expect(fromBank).toHaveLength(bankNcert.length + bankExemp.length);
    expect(REFERENCE.length).toBeGreaterThanOrEqual(fromBank.length);
    expect(new Set(REFERENCE.map((e) => e.src)).size).toBe(REFERENCE.length);
    const ids = new Set(REFERENCE.map((e) => e.src));
    for (const q of [...bankNcert, ...bankExemp]) expect(ids.has(q.id), q.id).toBe(true);
    for (const kind of ["ncert", "exemplar"] as const) expect(REFERENCE.some((e) => e.kind === kind), kind).toBe(true);
    const chapters = new Set(class12PhysicsBank.map((q) => q.topicKey));
    for (const k of chapters) for (const kind of ["ncert", "exemplar"] as const) expect(REFERENCE.some((e) => e.topicKey === k && e.kind === kind), `${k} ${kind}`).toBe(true);
    // the committed fixture (rows incl. the out-of-syllabus / merged ones the bank does not hold) is never empty either
    expect(NCERT_EXEMPLAR_REFERENCE.length).toBeGreaterThan(0);
    expect(Object.keys(NCERT_EXEMPLAR_COVERAGE).length).toBeGreaterThan(0);
    for (const kind of ["ncert", "exemplar"] as const) expect(NCERT_EXEMPLAR_REFERENCE.some((e) => e.kind === kind), `fixture ${kind}`).toBe(true);
  });

  it("NEGATIVE CONTROL against the NCERT text: Example 12.2 (alpha closest approach) with only the energy changed is flagged", () => {
    const eg = class12PhysicsBank.find((q) => q.id === "C12P-NCERT-12-eg-2");
    expect(eg, "NCERT Example 12.2 in the bank").toBeDefined();
    expect(eg!.questionText).toContain("7.7 MeV");
    const copy = lt("C12P-LT-ATM-990", eg!.topicKey, eg!.questionText.replace("7.7 MeV", "5.5 MeV"));
    const viaBank = findCopies([...class12PhysicsBank, copy]).filter((h) => h.authored === copy.id);
    expect(viaBank.map((h) => h.other)).toContain(eg!.id);
    expect(viaBank.flatMap((h) => h.rules)).toContain("oneconst");
    // and through the reference set alone (no bank rows): the fixture / derived reference catches it too
    const viaRef = findCopies([copy], REFERENCE).filter((h) => h.other === eg!.id);
    expect(viaRef.flatMap((h) => h.rules)).toContain("oneconst");
    // same example, energy changed AND a lightly re-worded stem: still the NCERT story
    const reworded = lt("C12P-LT-ATM-991", eg!.topicKey, "In a Geiger-Marsden experiment, find the distance of closest approach to the nucleus of a 5.5 MeV α-particle before it comes momentarily to rest and reverses its direction.");
    expect(findCopies([reworded], REFERENCE).filter((h) => h.other === eg!.id).length, "re-worded NCERT example").toBeGreaterThan(0);
  });

  it("authored.mjs reference: every input path is kept (the first too), --out is optional, and an empty result fails loudly", () => {
    expect(parseReferenceArgs(["a", "b"])).toEqual({ inputs: ["a", "b"], out: null });
    expect(parseReferenceArgs(["a", "--out", "o.ts", "b"])).toEqual({ inputs: ["a", "b"], out: "o.ts" });
    expect(parseReferenceArgs(["--out=o.ts", "a"])).toEqual({ inputs: ["a"], out: "o.ts" });
    expect(() => parseReferenceArgs([])).toThrow(/at least one/);
    expect(() => parseReferenceArgs(["--out", "o.ts"])).toThrow(/at least one/);
    expect(() => parseReferenceArgs(["a", "--out"])).toThrow(/--out needs/);
    expect(() => parseReferenceArgs(["a", "--oot", "x"])).toThrow(/unknown option/);
    const cli = (...a: string[]) => spawnSync(process.execPath, [join(APP, "scripts/c12phys/authored.mjs"), "reference", ...a], { encoding: "utf8" });
    // a folder that holds no NCERT / Exemplar rows: non-zero exit, nothing written
    const none = join(tmp, "no-ncert");
    mkdirSync(none, { recursive: true });
    writeFileSync(join(none, "x_rows.json"), "[]");
    const out = join(tmp, "empty-ref.ts");
    const r = cli(none, "--out", out);
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/0 NCERT \/ Exemplar entries/);
    expect(() => readFileSync(out)).toThrow();
    expect(cli().status).toBe(2);
  });

  it("the generator refuses an incomplete or mis-filed authored row (nothing written)", () => {
    const good = JSON.parse(readFileSync(join(FIX, "ray-optics_authored_rows.json"), "utf8"));
    const dir = join(tmp, "bad");
    mkdirSync(dir, { recursive: true });
    cpSync(join(FIX, "figs"), join(dir, "figs"), { recursive: true });
    const tryRows = (rows: object[]) => {
      writeFileSync(join(dir, "x_authored_rows.json"), JSON.stringify(rows));
      return () => run([dir, "--out", join(tmp, "bad-out"), "--public", join(tmp, "bad-pub"), "--no-figures"]);
    };
    const r = good[1];
    expect(tryRows([{ ...r, id: "C12P-LT-CUR-002" }])).toThrow(/chapter code CUR is not c12-phys-ray-optics/);
    expect(tryRows([{ ...r, id: "C12P-LT-ROP-2" }])).toThrow(/C12P-LT-<CH>-NNN/);
    expect(tryRows([{ ...r, source: "board" }])).toThrow(/source must be "authored"/);
    expect(tryRows([{ ...r, finalAnswer: "" }])).toThrow(/needs finalAnswer/);
    expect(tryRows([{ ...r, questionText: "Derive the mirror equation and use it for an object 18 cm from a concave mirror of focal length 12 cm. Draw a ray diagram." }])).toThrow(/standard derivation/);
    expect(tryRows([{ ...r, solutionFigure: "concave mirror and the image" }])).toThrow(/rays and its arrow|every required ray/);
    expect(tryRows([{ ...r, solutionFigure: null }])).toThrow(/solutionFigure .* is required/);
    expect(tryRows([{ ...r, questionText: r.questionText.replace("Draw a ray diagram", "Draw a labelled ray diagram") }])).toThrow(/Labels:/);
    expect(tryRows([{ ...r, solutionSteps: ["[3 marks] all of it"] }])).toThrow(/at least 3 solution step/);
    expect(tryRows([{ ...good[2], figure: "a lens", figureSvg: null }])).toThrow(/figureSvg/);
    expect(tryRows([{ ...good[0], answer: "A" }])).toThrow(/finalAnswer names \(C\) but the key is \(A\)|Correct option \(C\) but the key is \(A\)/);
  });

  it("quotas: ~1,600 authored rows over 14 chapters by the 2026-27 blueprint, sections by the paper's question counts", () => {
    const { chapters, bands } = readCurriculum(APP);
    const q = authoredQuotas(chapters, bands, 1600) as unknown as { rows: number; A: number; B: number; C: number; D: number; E: number; band: string }[];
    expect(q).toHaveLength(14);
    expect(q.reduce((a, r) => a + r.rows, 0)).toBe(1600);
    for (const r of q) expect(r.A + r.B + r.C + r.D + r.E).toBe(r.rows);
    const band = (b: string) => q.filter((r) => r.band === b).reduce((a, r) => a + r.rows, 0);
    expect(Math.abs(band("I-II") - (1600 * 16) / 70)).toBeLessThanOrEqual(2);
    expect(Math.abs(band("IX") - (1600 * 7) / 70)).toBeLessThanOrEqual(2);
  });

  // Registered only when $C12P_AUTHORED_ROWS is set (CI's default run must skip nothing, so it is not a skipped test).
  const CAND = process.env.C12P_AUTHORED_ROWS;
  if (CAND) it("CANDIDATE MODE: the rows in $C12P_AUTHORED_ROWS pass the generator's checks and copy nothing", () => {
    const { errors, rows } = candidates(CAND!.split(",").map((s) => resolve(s)));
    expect(errors, errors.join("\n")).toEqual([]);
    expect(authoredRowErrors(rows.map((r) => ({ ...r, requiresDiagram: false })))).toEqual([]);
    expect(keyReferenceErrors(rows)).toEqual([]);
    const ids = new Set(rows.map((r) => r.id));
    const hits = findCopies([...class12PhysicsBank.filter((q) => !ids.has(q.id)), ...rows], REFERENCE).filter((h) => !allowed(h) && ids.has(h.authored));
    expect(show(hits), show(hits).join("\n")).toEqual([]);
  });
});
