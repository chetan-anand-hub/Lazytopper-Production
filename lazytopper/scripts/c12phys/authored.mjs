#!/usr/bin/env node
/**
 * PHYS-AUTHORED-INFRA-1 (20 Dec 2026) - LazyTopper-AUTHORED Class 12 Physics rows (id C12P-LT-<CH>-NNN[A|B], source "authored").
 * The rules the generator (rowsToTs.mjs) applies to an authored row on top of its own, the authored-row quota table, and the builder of
 * the NCERT / Exemplar reference fixture the originality guard reads. Rules: src/data/questionBanks/class12/physics/AUTHORING_RULES.md;
 * lane spec for authoring builders: ./AUTHORING_LANE_SPEC.md. The bank guard re-checks every rule here
 * (src/data/questionBanks/class12/physics/authoredRules.ts; authoredOriginality.guard.test.ts pins the two equal).
 *
 *   node lazytopper/scripts/c12phys/authored.mjs quotas [N=1600]              per-chapter x section quota table (markdown)
 *   node lazytopper/scripts/c12phys/authored.mjs reference <rows folder|file> [...] [--out <fixture.ts>]
 *        writes src/data/questionBanks/class12/physics/__fixtures__/ncertExemplarReference.ts from NCERT / Exemplar rows files
 *        (source ncert | ncert-exemplar, the generator's row format; solved examples that are not bank rows included)
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = resolve(HERE, "../..");

/** C12P-LT-<CH>-NNN[A|B]; a diagram-led row may be C12P-LT-DGM-<CH>-NNN[A|B] (as Chemistry). <CH>: CHAPTER_CODES in rowsToTs.mjs. */
export const AUTHORED_ID = /^C12P-LT-(?:DGM-)?([A-Z]{3})-\d{3}[AB]?$/;
/** CLAUDE.md §13: the fewest solution steps a row of each mark value carries (1 MCQ/A-R, 2 VSA, 3 SA, 4 case, 5 LA). */
export const STEP_MINIMUM = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };
/** A standard derivation ask. Standard derivations are NCERT text: an authored row never asks one (AUTHORING_RULES.md, rule 7). */
export const DERIVATION_ASK = /\bderiv(?:e|es|ing|ation)\b|\b(?:obtain|deduce|establish|arrive at)\s+(?:an?\s+|the\s+)?(?:general\s+)?(?:expression|relation|formula|equation)\b/i;
/** The stem asks for a LABELLED diagram: the scheme marks the labels as their own step. */
export const LABELLED_ASK = /\blabell?ed\b/i;
/** A ray-diagram ask: the solution figure spec must name the rays and their arrows. */
export const RAY_ASK = /\bray\s+diagram\b|\btrace the path\b/i;
export const LABELS_STEP = /^\s*\[[^\]]+\]\s*(?:\([^)]*\)\s*)*Labels\s*:/i;
const present = (v) => v !== undefined && v !== null && v !== "";

/** What the authored-row rules need to know about a subject (BIO-AUTHOR-1, 26 Dec 2026: scripts/c12bio/rowsToTs.mjs passes its own).
 *  `derivation`: a stem ask that is never authored, or null. */
export const PHYSICS_AUTHORED = { prefix: "C12P-LT-", id: AUTHORED_ID, derivation: DERIVATION_ASK };
/**
 * Errors for the authored rows among `rows` (normalised rows, the generator's shape). `codeOf`: topicKey -> [codes]. Patterns the
 * generator owns (DRAW_ASK, DIAGRAM_STEP, FIGURE_REF) are passed in so this file never keeps a second copy of them.
 */
export function authoredErrors(rows, codeOf, { DRAW_ASK, DIAGRAM_STEP, FIGURE_REF }, A = PHYSICS_AUTHORED) {
  const errs = [];
  for (const r of rows) {
    const lt = A.id.exec(String(r.id));
    const isLt = String(r.id).startsWith(A.prefix);
    if (r.source !== "authored" && !isLt) continue;
    const at = `${r.id || "<no id>"} (${r.__file ?? "?"})`;
    if (r.source !== "authored") { errs.push(`${at}: a ${A.prefix} id is an authored row: source must be "authored"`); continue; }
    if (!lt) { errs.push(`${at}: an authored row's id is ${A.prefix}<CH>-NNN[A|B] (or ${A.prefix}DGM-<CH>-NNN[A|B])`); continue; }
    if (codeOf[r.topicKey] && !codeOf[r.topicKey].includes(lt[1])) errs.push(`${at}: chapter code ${lt[1]} is not ${r.topicKey}'s (${codeOf[r.topicKey].join("/")})`);
    if (r.inSyllabus2026_27 === false) errs.push(`${at}: an authored row is never out of syllabus (write it on an IN sub-topic)`);
    if (present(r.duplicateOf)) errs.push(`${at}: an authored row is never a duplicateOf (write a new question)`);
    if (present(r.variantFamily) && (typeof r.variantFamily !== "string" || !r.variantFamily.trim())) errs.push(`${at}: variantFamily, when present, is a non-empty string`);
    if (typeof r.finalAnswer !== "string" || !r.finalAnswer.trim()) errs.push(`${at}: an authored row needs finalAnswer (the worked solution's result, with its SI unit)`);
    if (!present(r.competencyReason)) errs.push(`${at}: an authored row needs competencyReason (one line: why isCompetencyBased is ${r.isCompetencyBased})`);
    const min = STEP_MINIMUM[r.marks];
    if (min && Array.isArray(r.solutionSteps) && r.solutionSteps.length < min) errs.push(`${at}: a ${r.marks}-mark row carries at least ${min} solution step(s) (CLAUDE.md §13), has ${r.solutionSteps.length}`);
    const text = String(r.questionText ?? "");
    if (A.derivation?.test(text)) errs.push(`${at}: asks a standard derivation; derivations are NCERT text and only NCERT-sourced rows ask them (AUTHORING_RULES.md rule 7)`);
    const steps = Array.isArray(r.solutionSteps) ? r.solutionSteps.map(String) : [];
    if (DRAW_ASK.test(text)) {
      if (!steps.some((s) => DIAGRAM_STEP.test(s))) errs.push(`${at}: the stem asks to draw: a "[N mark] Diagram: ..." step is required on an authored row`);
      if (LABELLED_ASK.test(text) && !steps.some((s) => LABELS_STEP.test(s))) errs.push(`${at}: the stem asks for a labelled diagram: a separate "[N mark] Labels: ..." step is required`);
      if (!present(r.solutionFigure)) errs.push(`${at}: the stem asks to draw: solutionFigure (the exact spec of the model diagram) is required`);
      else if (RAY_ASK.test(text) && !(/\brays?\b/i.test(r.solutionFigure) && /\barrows?\b/i.test(r.solutionFigure)))
        errs.push(`${at}: a ray-diagram solutionFigure names every required ray and its arrow direction`);
    }
    // A question figure on an authored row is an exact SVG drawn from its spec (never a crop, never an image model).
    const shows = Boolean(r.figure) || FIGURE_REF.test(text);
    if (shows && !present(r.figureSvg)) errs.push(`${at}: the question shows a figure: figureSvg (an .svg under figs/, drawn exactly from the figure spec) is required`);
    if (present(r.figureSvg)) {
      if (!shows) errs.push(`${at}: figureSvg given but the row has no figure (set figure to its spec)`);
      if (typeof r.figureSvg !== "string" || !/\.svg$/i.test(r.figureSvg) || !/(^|[\\/])figs[\\/]/.test(r.figureSvg)) errs.push(`${at}: figureSvg must be an .svg under a figs/ folder next to the rows file`);
    }
    if (r.format === "MCQ" && Array.isArray(r.options) && typeof r.answer === "string") {
      const L = "ABCD"[r.options.indexOf(r.answer)];
      const named = steps.flatMap((s) => [...s.matchAll(/Correct option:\s*\(([A-D])\)/g)].map((m) => m[1]));
      if (L && named.some((x) => x !== L)) errs.push(`${at}: a step names Correct option (${named.join(", ")}) but the key is (${L})`);
      const fl = /^\s*\(([A-D])\)/.exec(String(r.finalAnswer ?? ""));
      if (L && fl && fl[1] !== L) errs.push(`${at}: finalAnswer names (${fl[1]}) but the key is (${L})`);
    }
    for (const s of steps) if (/\bmarking\s+(?:policy|scheme)\b/i.test(s.replace(/^\s*\[[^\]]*\]/, ""))) errs.push(`${at}: no marking-policy text in a step`);
  }
  return errs;
}

// ── Quotas ──
/** 2026-27 paper (SQP 2026-27, curriculum p.12): main questions per paper by PRINTED section. */
export const PAPER_SLOTS = { A: 16, B: 5, C: 7, D: 2, E: 3 };
export const PRINTED_MARKS = { A: 1, B: 2, C: 3, D: 4, E: 5 };
/** Largest-remainder rounding of `total` over weights (deterministic: ties by order). */
function apportion(total, weights) {
  const sum = weights.reduce((a, w) => a + w, 0);
  const raw = weights.map((w) => (total * w) / sum);
  const out = raw.map(Math.floor);
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const short = total - out.reduce((a, v) => a + v, 0);
  for (let k = 0; k < short; k++) out[order[k][1]]++;
  return out;
}
/**
 * Authored quotas matched to the 2026-27 unit blueprint: a chapter's share of `total` is its band's marks (16/17/18/12/7 of 70) split
 * over the band's chapters by their IN sub-topic counts; within a chapter, rows go to sections by the paper's question count per
 * section (A 16, B 5, C 7, D 2, E 3 of 33). `chapters`: rowsToTs readCurriculum() output; `bands`: its bands.
 * Returns [{ topicKey, title, band, rows, A, B, C, D, E, cbqMin }] in NCERT order (D = 4-mark case, E = 5-mark long, PRINTED letters).
 */
export function authoredQuotas(chapters, bands, total = 1600, cbqShare = 0.55) {
  const keys = Object.keys(chapters);
  const bandMarks = {};
  const bandTopics = {};
  for (const k of keys) {
    const [b, m] = bands[k];
    bandMarks[b] = m;
    bandTopics[b] = (bandTopics[b] ?? 0) + chapters[k].in.length;
  }
  const weights = keys.map((k) => (bandMarks[bands[k][0]] * chapters[k].in.length) / bandTopics[bands[k][0]]);
  const perChapter = apportion(total, weights);
  const secs = Object.keys(PAPER_SLOTS);
  return keys.map((k, i) => {
    const split = apportion(perChapter[i], secs.map((s) => PAPER_SLOTS[s]));
    return { topicKey: k, title: chapters[k].title, band: bands[k][0], rows: perChapter[i], ...Object.fromEntries(secs.map((s, j) => [s, split[j]])), cbqMin: Math.ceil(perChapter[i] * cbqShare) };
  });
}
export function quotasMarkdown(q, total) {
  const L = [`Authored quotas for ${total} rows (2026-27 blueprint; printed sections: D = 4-mark case, E = 5-mark long).`, "",
    "| Chapter | Band | Rows | A (1) | B (2) | C (3) | D (4 case) | E (5) | CBQ ≥ |", "|---|---|---|---|---|---|---|---|---|"];
  for (const r of q) L.push(`| ${r.title} | ${r.band} | ${r.rows} | ${r.A} | ${r.B} | ${r.C} | ${r.D} | ${r.E} | ${r.cbqMin} |`);
  const s = (f) => q.reduce((a, r) => a + r[f], 0);
  L.push(`| **Total** | | **${s("rows")}** | ${s("A")} | ${s("B")} | ${s("C")} | ${s("D")} | ${s("E")} | ${s("cbqMin")} |`);
  return `${L.join("\n")}\n`;
}

// ── NCERT / Exemplar reference fixture ──
export const REFERENCE_FIXTURE = "src/data/questionBanks/class12/physics/__fixtures__/ncertExemplarReference.ts";
export const REFERENCE_MARKER = "// GENERATED by lazytopper/scripts/c12phys/authored.mjs reference - do not edit by hand.";
const KIND = { ncert: "ncert", "ncert-exemplar": "exemplar" };
/** Reference entries from NCERT / Exemplar rows (any rows file; other sources ignored): { src, topicKey, kind, text }. */
export function referenceEntries(rows) {
  const out = [];
  const seen = new Set();
  for (const r of rows) {
    if (!(r.source in KIND) || typeof r.questionText !== "string" || !r.questionText.trim()) continue;
    const src = String(r.id);
    if (seen.has(src)) continue;
    seen.add(src);
    out.push({ src, topicKey: typeof r.topicKey === "string" ? r.topicKey : null, kind: KIND[r.source], text: r.questionText.replace(/\s+/g, " ").trim() });
  }
  return out.sort((a, b) => a.src.localeCompare(b.src, "en", { numeric: true }));
}
export function referenceFixtureTs(entries, header = "") {
  const cov = {};
  for (const e of entries) {
    const k = e.topicKey ?? "(no chapter)";
    cov[k] ??= { ncert: 0, exemplar: 0 };
    cov[k][e.kind]++;
  }
  return (
    `${REFERENCE_MARKER}\n// TEST-ONLY reference fixture for authoredOriginality.guard.test.ts (PHYS-AUTHORED-INFRA-1). NEVER import it from a served path.\n` +
    `// Holds the question text of NCERT Class 12 Physics examples / exercises and NCERT Exemplar items that are NOT (or not yet) bank\n` +
    `// rows, so an authored row can be checked against them. Built from rows files: node lazytopper/scripts/c12phys/authored.mjs reference <rows>.\n` +
    (header ? `// ${header}\n` : "") +
    `import type { PhysReferenceEntry } from "../authoredRules";\n\n` +
    `/** Entries per chapter and kind: a clean guard result for a chapter with no entries means "not found", never "original". */\n` +
    `export const NCERT_EXEMPLAR_COVERAGE: Readonly<Record<string, { ncert: number; exemplar: number }>> = ${JSON.stringify(cov, null, 2)};\n\n` +
    `export const NCERT_EXEMPLAR_REFERENCE: ReadonlyArray<PhysReferenceEntry> = ${JSON.stringify(entries, null, 2)};\n`
  );
}

function rowsOf(paths, parseRowsText) {
  const rows = [];
  for (const p of paths) {
    const files = statSync(p).isDirectory() ? readdirSync(p).filter((n) => /_rows(?:_v\d+)?\.(?:txt|json)$/.test(n)).map((n) => join(p, n)) : [p];
    for (const f of files.sort()) rows.push(...parseRowsText(readFileSync(f, "utf8"), f));
  }
  return rows;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // No top-level await: rowsToTs.mjs imports this module, so it is loaded once this one has finished evaluating.
  import("./rowsToTs.mjs").then((gen) => cli(gen, process.argv.slice(2)));
}
/** `reference` arguments: every non-flag argument is an input path (the first included); `--out <file>` / `--out=<file>` is the only flag. */
export function parseReferenceArgs(args) {
  const inputs = [];
  let out = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--out") {
      if (i + 1 >= args.length || args[i + 1].startsWith("--")) throw new Error("reference: --out needs a file path");
      out = args[++i];
    } else if (a.startsWith("--out=")) out = a.slice(6);
    else if (a.startsWith("--")) throw new Error(`reference: unknown option ${a}`);
    else inputs.push(a);
  }
  if (!inputs.length) throw new Error("reference: give at least one rows folder or file");
  return { inputs, out };
}
function cli(gen, [cmd, ...rest]) {
  if (cmd === "quotas") {
    const total = Number(rest[0] ?? 1600);
    const { chapters, bands } = gen.readCurriculum();
    process.stdout.write(quotasMarkdown(authoredQuotas(chapters, bands, total), total));
  } else if (cmd === "reference") {
    let parsed;
    try { parsed = parseReferenceArgs(rest); } catch (e) { process.stderr.write(`${e.message}\n`); process.exit(2); }
    const { inputs: ins, out: outArg } = parsed;
    const out = outArg ? resolve(outArg) : join(APP, REFERENCE_FIXTURE);
    const inputs = ins.map((p) => resolve(p));
    const { chapters } = gen.readCurriculum();
    const rows = rowsOf(inputs, gen.parseRowsText).map((r) => gen.normaliseRow(r));
    const bad = rows.filter((r) => r.source in KIND && !chapters[r.topicKey]);
    if (bad.length) { process.stderr.write(`reference: ${bad.length} row(s) with no c12-phys chapter: ${bad.slice(0, 10).map((r) => r.id).join(", ")}\n`); process.exit(1); }
    const entries = referenceEntries(rows);
    if (!entries.length) { process.stderr.write(`reference: 0 NCERT / Exemplar entries from ${inputs.join(", ")} - refusing to write an empty fixture (nothing written)\n`); process.exit(1); }
    writeFileSync(out, referenceFixtureTs(entries));
    process.stdout.write(`reference: ${entries.length} entr${entries.length === 1 ? "y" : "ies"} -> ${out}\n`);
  } else {
    process.stderr.write("usage: authored.mjs quotas [N] | reference <rows folder|file> [...] [--out <file>]\n");
    process.exit(2);
  }
}
