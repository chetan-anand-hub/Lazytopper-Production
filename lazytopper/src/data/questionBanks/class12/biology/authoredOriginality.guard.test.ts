// @vitest-environment node
// BIO-AUTHOR-1 (26 Dec 2026): LazyTopper-authored Class 12 Biology rows (C12B-LT-…) must not copy an official question nor duplicate
// another authored row, and each is complete. Rules: ./authoredRules.ts (the Physics engine plus `seq` and `phrase`), in words
// ./AUTHORING_RULES.md. The engine's own controls are in ../physics/authoredOriginality.guard.test.ts.
//
// CANDIDATE MODE (before the rows are in the bank): C12B_AUTHORED_ROWS=<rows folder or file>
//   C12B_AUTHORED_ROWS=/path/to/rows pnpm exec vitest run src/data/questionBanks/class12/biology/authored --maxWorkers=1
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { collectInputs, normaliseRow, parseRowsText, structuralErrors, toStored } from "../../../../../scripts/c12phys/rowsToTs.mjs";
import { STEP_MINIMUM as GEN_STEP_MINIMUM } from "../../../../../scripts/c12phys/authored.mjs";
import { BIOLOGY_AUTHORED as GEN_AUTHORED, BIOLOGY_PROFILE, biologyAuthoredErrors, INNER_OR, readBiologyCurriculum } from "../../../../../scripts/c12bio/rowsToTs.mjs";
import { getClass12BioFiguresForQuestion } from "../../../figures/class12BiologyFigureVisuals";
import { authoredRowErrors, BIOLOGY_AUTHORED, findCopies, isAuthored, keyReferenceErrors, sequences, sharesSequence, STEP_MINIMUM, type BioHit } from "./authoredRules";
import type { C12BRow } from "./chapters";
import { class12BiologyBank } from "./index";

/** Pairs a rule flags that are NOT copies, each with the reason, after reading both rows. */
export const ALLOWLIST: ReadonlyArray<{ authored: string; other: string; reason: string }> = [];
const allowed = (h: BioHit) => ALLOWLIST.some((e) => e.authored === h.authored && e.other === h.other);
const show = (hs: BioHit[]) => hs.map((h) => `${h.authored} ~ ${h.other} [${h.rules.join(", ")}]`);
const APP = resolve(__dirname, "../../../../..");
const figs = (id: string) => getClass12BioFiguresForQuestion(id).length;

const row = (id: string, questionText: string, o: Partial<C12BRow> = {}): C12BRow => ({
  id, classLevel: "12", subject: "Biology", topicKey: "c12-bio-molecular-basis-of-inheritance", subtopic: "Genetic code and mutations", section: "C", marks: 3,
  format: "Short", difficulty: "Medium", bloomSkill: "Applying", questionText, solutionSteps: ["[1 mark] a", "[1 mark] b", "[1 mark] c"], finalAnswer: "a", isCompetencyBased: true, sourcePaper: "LazyTopper", ...o,
});
const rulesFor = (official: string, authored: string) => findCopies([row("C12B-PYQ-2025-57-1-1-01", official), row("C12B-LT-MBI-901", authored)]).flatMap((h) => h.rules);

describe("Class 12 Biology authored rows: originality and completeness", () => {
  it("the bank: no authored row copies an official row or another authored row", () => {
    const bad = findCopies(class12BiologyBank).filter((h) => !allowed(h));
    expect(show(bad), show(bad).join("\n")).toEqual([]);
  }, 120_000);
  it("the bank: every authored row is complete, is competency-based by its own reason, and names one key", () => {
    expect(authoredRowErrors(class12BiologyBank, figs)).toEqual([]);
    expect(keyReferenceErrors(class12BiologyBank)).toEqual([]);
    expect(class12BiologyBank.filter((q) => isAuthored(q) && q.pinEligible === false).map((q) => q.id)).toEqual([]);
  });
  it("one rule, two places: the generator's subject side equals the guard's", () => {
    expect(BIOLOGY_AUTHORED.prefix).toBe(GEN_AUTHORED.prefix);
    expect(BIOLOGY_AUTHORED.id.source).toBe(GEN_AUTHORED.id.source);
    expect(BIOLOGY_AUTHORED.derivation).toBe(GEN_AUTHORED.derivation);
    expect(STEP_MINIMUM).toEqual(GEN_STEP_MINIMUM);
  });
  it("CONTROLS: a re-used sequence, one changed number and re-used wording fail; a new question passes", () => {
    const mrna = "Consider the mRNA 5′-UCAUUACCACGAUUCUUUAAAAGA-3′. How many amino acids will be formed from it?";
    expect(sequences(mrna)).toEqual(["TCATTACCACGATTCTTTAAAAGA"]);
    expect(rulesFor(mrna, "A template strand reads 3′-AGT AAT GGT GCT AAG AAA-5′. Name the property of the code used to read it.")).toContain("seq");
    expect(sharesSequence("the primer 5′-ATGCATGG-3′ is short", mrna)).toBe(false);
    const pct = "A sample of double-stranded DNA of a bacterium was found to have a thymine content of 27 per cent. What is its guanine content?";
    expect(rulesFor(pct, pct.replace("27", "31"))).toContain("oneconst");
    const story = "A farmer while working on his farm was bitten by a poisonous snake. He was rushed to a nearby health centre where the doctor gave him an injection to save his life. What did the doctor inject?";
    expect(rulesFor(story, story.replace("What did the doctor inject?", "Which kind of immunity did he get, and for how long will that protection last in his body?"))).toContain("phrase");
    expect(rulesFor(story, "Two groups of mice receive the same dose of tetanus toxin. Only one group was given antitoxin an hour earlier. Predict which group survives and say why it is not protected a year later.")).toEqual([]);
    expect(rulesFor(mrna, "An mRNA has 5′-AUGGGCAAAUGA-3′ between its untranslated regions. How many tRNAs are used?")).toEqual([]);
  });
  it("no OR inside a row: the generator refuses it, and wants both halves of an A / B pair; every pair in the bank shares its passage", () => {
    const cas = { id: "C12B-LT-MBI-990A", source: "authored", topicKey: "c12-bio-molecular-basis-of-inheritance", format: "Case-Based", marks: 4, questionText: "Passage.\n(a) x\n(b) y", solutionSteps: ["[1 mark] a", "[1 mark] b", "[1 mark] c", "[1 mark] d"], finalAnswer: "x", competencyReason: "y", isCompetencyBased: true };
    expect(biologyAuthoredErrors([cas, { ...cas, id: "C12B-LT-MBI-990B", questionText: "Passage.\n(a) x\n(b) z" }])).toEqual([]);
    expect(biologyAuthoredErrors([cas])).toEqual([expect.stringMatching(/other row is missing/)]);
    expect(biologyAuthoredErrors([{ ...cas, id: "C12B-LT-MBI-990", questionText: "Passage.\n(a) x\nOR\n(a) z" }])).toEqual([expect.stringMatching(/no "OR" inside/)]);
    const authored = class12BiologyBank.filter(isAuthored);
    expect(authored.filter((q) => INNER_OR.test([q.questionText, q.finalAnswer, ...(q.solutionSteps ?? [])].join("\n"))).map((q) => q.id)).toEqual([]);
    const passage = (q: C12BRow) => q.questionText.split("\n(a)")[0];
    for (const q of authored.filter((x) => x.id.endsWith("A"))) {
      const b = authored.find((x) => x.id === `${q.id.slice(0, -1)}B`)!;
      expect(passage(b), q.id).toBe(passage(q));
      expect(b.questionText, q.id).not.toBe(q.questionText);
    }
  });

  // Registered only when $C12B_AUTHORED_ROWS is set (CI's default run must skip nothing, so it is not a skipped test).
  const CAND = process.env.C12B_AUTHORED_ROWS;
  if (CAND) it("CANDIDATE MODE: the rows in $C12B_AUTHORED_ROWS pass the generator's checks and copy nothing", () => {
    const { chapters } = readBiologyCurriculum(APP);
    const raw = collectInputs(CAND.split(",").map((s) => resolve(s))).rows.flatMap((f: string) => parseRowsText(readFileSync(f, "utf8"), f).map((r: object) => ({ ...normaliseRow(r, {}, BIOLOGY_PROFILE), __file: f })));
    const errors = structuralErrors(raw, chapters, BIOLOGY_PROFILE) as string[];
    expect(errors, errors.join("\n")).toEqual([]);
    const rows = raw.map((r: object) => toStored(r, BIOLOGY_PROFILE)) as C12BRow[];
    expect(keyReferenceErrors(rows)).toEqual([]);
    const ids = new Set(rows.map((r) => r.id));
    const hits = findCopies([...class12BiologyBank.filter((q) => !ids.has(q.id)), ...rows]).filter((h) => !allowed(h) && ids.has(h.authored));
    expect(show(hits), show(hits).join("\n")).toEqual([]);
  }, 120_000);
});
