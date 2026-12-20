// @vitest-environment node
// CHEM-INFRA-1: the JSON -> TS pipeline, proven on four hand-made rows (scripts/c12chem/fixtures/rows.fixture.json: an MCQ, a
// Nernst numerical, a phenol row with a SMILES structure, a kinetics row with an app-drawn SVG graph) plus one duplicateOf row.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { bankFileRows, bankOverwrites, normaliseRow, run, sanitiseSvg, structuralErrors, toUnicodeCharges, toUnicodeFormulas } from "../../../../../scripts/c12chem/rowsToTs.mjs";
import { estimateSolveMinutes } from "../../../../lib/solveTime/estimate";
import type { C12CRow } from "./chapters";
import { checkC12CRows, N_CHARGE, N_SUB, notationErrors, rowNotationErrors } from "./guards";

const FIXTURE = resolve(__dirname, "../../../../../scripts/c12chem/fixtures/rows.fixture.json");
const tmp = mkdtempSync(join(tmpdir(), "c12chem-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe("CHEM-INFRA-1 generator", () => {
  const out = join(tmp, "bank");
  const pub = join(tmp, "public");
  const p = run([FIXTURE, "--out", out, "--public", pub, "--no-figures"]);

  it("writes one file per chapter + source, a minutes map each, index and figures; drops the duplicate", () => {
    expect(p.rowCount).toBe(4);
    expect(p.dropped).toBe(1);
    expect(readdirSync(out).sort()).toEqual([
      "alcohols-phenols-ethers.authored.ts", "chemical-kinetics.authored.ts", "electrochemistry.authored.ts", "figures.ts", "index.ts", "solutions.authored.ts", "solveTime",
    ]);
    expect(readdirSync(join(out, "solveTime")).sort()).toEqual([
      "alcohols-phenols-ethers.authored.minutes.ts", "chemical-kinetics.authored.minutes.ts", "electrochemistry.authored.minutes.ts", "solutions.authored.minutes.ts",
    ]);
  });
  it("the generated rows pass the bank and notation guards, and the minutes follow the rule or carry a reason", async () => {
    const { class12ChemistryBank: rows } = (await import(join(out, "index.ts"))) as { class12ChemistryBank: C12CRow[] };
    expect(rows.map((q) => q.id)).toEqual(["C12C-LT-ALC-001", "C12C-LT-KIN-001", "C12C-LT-ELC-001", "C12C-LT-SOL-001"]);
    expect(checkC12CRows(rows)).toEqual([]);
    expect(rows.flatMap(rowNotationErrors)).toEqual([]);
    expect(rows.every((q) => q.subject === "Chemistry" && q.classLevel === "12")).toBe(true);
    const alc = rows[0];
    expect(alc.requiresDiagram).toBe(true);
    expect(alc.diagramDescription).toBe("Phenol");
    const sol = (await import(join(out, "solveTime/solutions.authored.minutes.ts"))) as { SOLVE_MINUTES: Record<string, number> };
    expect(sol.SOLVE_MINUTES["C12C-LT-SOL-001"]).toBe(estimateSolveMinutes(rows[3]));
    const a = (await import(join(out, "solveTime/alcohols-phenols-ethers.authored.minutes.ts"))) as { SOLVE_MINUTES: Record<string, number>; SOLVE_MINUTES_OVERRIDES: Record<string, string> };
    expect(a.SOLVE_MINUTES["C12C-LT-ALC-001"]).toBe(7);
    expect(a.SOLVE_MINUTES_OVERRIDES["C12C-LT-ALC-001"]).toMatch(/fixture/);
    const fig = (await import(join(out, "figures.ts"))) as { CLASS12_CHEM_FIGURE_VISUALS: { questionId: string; filePath: string }[] };
    expect(fig.CLASS12_CHEM_FIGURE_VISUALS.map((f) => [f.questionId, f.filePath])).toEqual([
      ["C12C-LT-ALC-001", "/figures/c12-chem/C12C-LT-ALC-001.svg"],
      ["C12C-LT-KIN-001", "/figures/c12-chem/C12C-LT-KIN-001.svg"],
    ]);
    expect(rows[1]).toMatchObject({ requiresDiagram: true, diagramDescription: "Plot of ln[R] against t" });
  });
  it("app-drawn SVG (figure.kind \"svg\") is copied sanitised even with --no-figures, and pinned in the manifest", () => {
    const svg = readFileSync(join(pub, "figures/c12-chem/C12C-LT-KIN-001.svg"), "utf8");
    expect(svg.startsWith("<svg ")).toBe(true);
    expect(svg).toMatch(/viewBox="0 0 240 160"/);
    expect(svg).not.toMatch(/<script|onload|DOCTYPE|<\?xml|<metadata|example\.invalid|<!--/i);
    expect(svg).toMatch(/clip-path="url\(#p1\)"/); // same-document references survive
    const m = JSON.parse(readFileSync(join(pub, "figures/c12-chem/manifest.json"), "utf8"));
    const e = m.entries.find((x: { rowId: string }) => x.rowId === "C12C-LT-KIN-001");
    expect(e).toMatchObject({ kind: "svg", file: "/figures/c12-chem/C12C-LT-KIN-001.svg", sourceSvg: "fixtures/figs/fixture-graph.svg" });
    expect(e.sha256).toMatch(/^[0-9a-f]{64}$/);
  });
  it("sanitiseSvg rejects every bypass the review found (allowlist + final check)", () => {
    const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10">${inner}</svg>`;
    // stripped silently
    for (const inner of [
      "<script>alert(1)</script>", '<image href="https://x.invalid/a.png"/>', '<set attributeName="href" to="javascript:alert(1)"/>',
      '<animate attributeName="href" values="javascript:alert(1)"/>', '<foreignObject><div>x</div></foreignObject>', '<a href="https://x.invalid"><path d="M0 0"/></a>',
      '<path d="M0 0" onclick="x()"/>', '<svg xmlns:rdkit="http://www.rdkit.org/xml" viewBox="0 0 1 1"><path rdkit:atom="1" d="M0 0"/></svg>', '<use href=javascript:alert(1)/>', '<style>@import "https://x.invalid/a.css";</style><path style="fill:url(data:image/png;base64,AAA)"/>', '<use xlink:href="https://x.invalid/s.svg#a"/>', '<path style="fill:url(https://x.invalid/p)"/>',
    ]) {
      const out = sanitiseSvg(wrap(inner), inner);
      expect(out, inner).not.toMatch(/<script|<image|<set|<animate|<foreignObject|<a\b|onclick|x\.invalid|javascript|data:|@import|rdkit/i);
    }
    // fail loudly
    for (const [inner, why] of [
      ["<style>path{fill:\\75 rl(x)}</style>", /CSS escape/],
      ['<style>path{background:image-set("a.png" 1x)}</style>', /image-set|CSS image/],
      ['<text>see https://x.invalid</text>', /external URL/],
      ['<text>data:text/html,x</text>', /data: URI/],
      ["<iframe2/>", /not allowed/],
      ['<svg:script xmlns:svg="http://www.w3.org/2000/svg">alert(1)</svg:script>', /not allowed|namespaced/],
    ] as const)
      expect(() => sanitiseSvg(wrap(inner), inner), inner).toThrow(why);
    // same-document references survive
    expect(sanitiseSvg(wrap('<defs><path id="g1" d="M0 0"/></defs><use xlink:href="#g1"/><g clip-path="url(#c)"/>'))).toMatch(/xlink:href="#g1"[\s\S]*url\(#c\)/);
    // CHEM-PAPERS-1: ...and so does the xlink namespace they need (without it the SVG is not well-formed and an <img> shows nothing).
    expect(sanitiseSvg(wrap('<use xlink:href="#g1"/>'))).toMatch(/^<svg[^>]*\sxmlns:xlink="http:\/\/www\.w3\.org\/1999\/xlink"/);
  });
  it("sanitiseSvg fails loudly: not an svg, no size to derive a viewBox, over 60 KB", () => {
    expect(() => sanitiseSvg("<html></html>")).toThrow(/not an <svg>/);
    expect(() => sanitiseSvg("<svg><path d='M0 0'/></svg>")).toThrow(/no viewBox/);
    expect(() => sanitiseSvg(`<svg viewBox="0 0 1 1">${"<path d='M0 0 L1 1'/>".repeat(4000)}</svg>`)).toThrow(/60000-byte cap/);
    expect(sanitiseSvg('<svg viewBox="0 0 1 1"><a href="javascript:x()">t</a></svg>')).not.toMatch(/javascript/);
  });
  it("printed section letters are converted: printed D (4-mark case) -> stored E, printed E (5-mark long) -> stored D", () => {
    const rows = JSON.parse(readFileSync(FIXTURE, "utf8")) as Record<string, unknown>[];
    const base = { ...rows[1], id: "C12C-LT-ELC-002", duplicateOf: null };
    const caseRow = { ...base, id: "C12C-LT-ELC-003", section: "D", marks: 4, format: "Case-Based", solutionSteps: ["[4 marks] a"] };
    const longRow = { ...base, id: "C12C-LT-ELC-004", section: "E", marks: 5, format: "Long", solutionSteps: ["[5 marks] a"] };
    const tmpJson = join(tmp, "de.json");
    writeFileSync(tmpJson, JSON.stringify([caseRow, longRow]));
    const q = run([tmpJson, "--out", join(tmp, "de"), "--public", join(tmp, "depub"), "--no-figures"]);
    const text = readFileSync(join(tmp, "de", "electrochemistry.authored.ts"), "utf8");
    expect(q.rowCount).toBe(2);
    expect(text).toMatch(/"id": "C12C-LT-ELC-003",[\s\S]*?"section": "E",\s*"marks": 4/);
    expect(text).toMatch(/"id": "C12C-LT-ELC-004",[\s\S]*?"section": "D",\s*"marks": 5/);
  });
  it("normalisation: formulas to subscripts (never other numbers), option-letter keys, set codes, SQP tags, booklet case rows", () => {
    expect(toUnicodeFormulas("C4H11N, K2Cr2O7, 2H2O, Ca(OH)2, Fe2(SO4)3")).toBe("C₄H₁₁N, K₂Cr₂O₇, 2H₂O, Ca(OH)₂, Fe₂(SO₄)₃");
    for (const keep of ["Q12 and Q3", "SN1 and SN2", "2,4,6-tribromophenol", "10 mL of 0.1 M NaCl", "pH 7", "E°cell = 1.10 V", "\\(x^2\\) H2", "Section B2"])
      expect(toUnicodeFormulas(keep), keep).toBe(keep);
    for (const t of ["C4H11N", "K2Cr2O7 in H2SO4", "Ca(OH)2"]) {
      expect(notationErrors(t)).toContain(N_SUB); // the guard flags exactly what the converter fixes
      expect(notationErrors(toUnicodeFormulas(t))).toEqual([]);
    }
    expect(toUnicodeCharges("Fe2+ and Cr3+, MnO4-, SO42-, NO3-, NH4+, Cl- and I− ions")).toBe("Fe²⁺ and Cr³⁺, MnO₄⁻, SO₄²⁻, NO₃⁻, NH₄⁺, Cl⁻ and I⁻ ions");
    for (const keep of ["C- and N-terminal", "a 2-3 mark question", "Section B- end", "x + y", "Cl-substituted", "E°cell = +0.34 V"])
      expect(toUnicodeCharges(keep), keep).toBe(keep);
    for (const t of ["Fe2+ ion", "the Cl- ion", "I− ion"]) {
      expect(notationErrors(t), t).toContain(N_CHARGE);
      expect(notationErrors(toUnicodeCharges(t)), t).toEqual([]);
    }
    const opts = ["Ca(OH)₂", "NaOH", "LiOH", "CsOH"];
    expect(normaliseRow({ id: "C12C-CBQ-V2-21", options: opts, answer: "(B) NaOH" }).answer).toBe("NaOH");
    expect(normaliseRow({ id: "C12C-CBQ-V2-21", options: opts, answer: "B" }).answer).toBe("NaOH");
    expect(normaliseRow({ id: "C12C-CBQ-V2-21", options: opts, answer: "(B) KOH" }).answer).toBe("(B) KOH"); // mismatch left for the guard
    expect(normaliseRow({ id: "C12C-PYQ-2024-56-1-1-07B", pyqSet: "56-1-1" }).pyqSet).toBe("56/1/1");
    expect(normaliseRow({ id: "C12C-PYQ-2025-COMPTT-56S1-2", pyqSet: "56/S/1" }).pyqSet).toBe("56/S/1");
    expect(normaliseRow({ id: "C12C-PYQ-2023-COMPTT-5611-3" })).toMatchObject({ pyqSet: "56/1/1", pyqYear: "2023" });
    const sqp = normaliseRow({ id: "C12C-SQP-2025-26-5", pyqYear: "2025-26", pyqSet: "SQP" });
    expect("pyqYear" in sqp || "pyqSet" in sqp).toBe(false);
    expect(normaliseRow({ id: "C12C-CBQ-V2-36", source: "cbse-cbq", section: "D", marks: 4, format: "Short" }).format).toBe("Case-Based");
    expect(normaliseRow({ id: "C12C-PYQ-2024-56-1-1-30", source: "board", section: "D", marks: 4, format: "Short" }).format).toBe("Short");
  });
  it("atomic: a failing figure writes nothing; a relative page-crop needs --src-root", () => {
    const rows = JSON.parse(readFileSync(FIXTURE, "utf8")) as Record<string, unknown>[];
    const badSvg = join(tmp, "bad", "figs", "x.svg");
    mkdirSync(dirname(badSvg), { recursive: true });
    writeFileSync(badSvg, "<svg viewBox='0 0 1 1'><text>https://x.invalid</text></svg>");
    const j = join(tmp, "bad", "rows.json");
    writeFileSync(j, JSON.stringify([rows[0], { ...rows[3], figure: { kind: "svg", file: badSvg, caption: "x" } }]));
    const outB = join(tmp, "atomicBank");
    expect(() => run([j, "--out", outB, "--public", join(tmp, "atomicPub"), "--no-figures"])).toThrow(/external URL/);
    expect(existsSync(outB)).toBe(false);
    expect(existsSync(join(tmp, "atomicPub"))).toBe(false);
    writeFileSync(j, JSON.stringify([{ ...rows[0], figure: { kind: "page-crop", file: "4-sqp/x.pdf", page: 1, bbox: [0, 0, 10, 10] } }]));
    expect(() => run([j, "--out", outB, "--public", join(tmp, "atomicPub"), "--no-figures"])).toThrow(/--src-root/);
    expect(existsSync(outB)).toBe(false);
  });
  it("C12-CHEM-SAFEGUARD-1: a re-run never reverts a row the bank holds differently (hand-edited); it only adds rows, unless --force", () => {
    // RED before this lane: the second run below silently rewrote the hand-edited steps back to the fixture's.
    const bank = join(tmp, "guarded");
    const pubG = join(tmp, "guarded-public");
    cpSync(out, bank, { recursive: true });
    const file = join(bank, "electrochemistry.authored.ts");
    const text = readFileSync(file, "utf8");
    const rows = bankFileRows(text) as C12CRow[];
    const id = String(rows[0].id);
    const step = String(rows[0].solutionSteps?.[0]);
    const edited = text.replace(JSON.stringify(step), JSON.stringify(`${step} (reviewed)`));
    expect(edited).not.toBe(text);
    writeFileSync(file, edited);
    // Same inputs: the edited row would be reverted -> refused, nothing written.
    expect(() => run([FIXTURE, "--out", bank, "--public", pubG, "--no-figures"])).toThrow(new RegExp(`${id} \\(electrochemistry\\.authored\\.ts\\): changed`));
    expect(readFileSync(file, "utf8")).toBe(edited);
    expect(existsSync(pubG), "atomic: not even the figures folder").toBe(false);
    // A run that would drop a row the bank holds is refused too.
    // Derived inputs live in tmp: an app-drawn SVG path is made absolute (it is relative to the fixture's own folder).
    const fixture = (JSON.parse(readFileSync(FIXTURE, "utf8")) as { id: string; figure?: { kind: string; file?: string } }[]).map((r) =>
      r.figure?.kind === "svg" && r.figure.file ? { ...r, figure: { ...r.figure, file: resolve(dirname(FIXTURE), r.figure.file) } } : r);
    const fewer = join(tmp, "fewer.rows.json");
    writeFileSync(fewer, JSON.stringify(fixture.filter((r) => r.id !== "C12C-LT-KIN-001")));
    writeFileSync(file, text);
    expect(() => run([fewer, "--out", bank, "--public", pubG, "--no-figures"])).toThrow(/C12C-LT-KIN-001 \(chemical-kinetics\.authored\.ts\): removed/);
    // Unchanged rows plus a NEW row: allowed (adding is what the generator is for).
    const more = join(tmp, "more.rows.json");
    const sol = fixture.find((r) => r.id === "C12C-LT-SOL-001") as { id: string; questionText: string };
    writeFileSync(more, JSON.stringify([...fixture, { ...sol, id: "C12C-LT-SOL-003", variantFamily: "SOL-safeguard-new", questionText: `${sol.questionText} Give one reason.` }]));
    expect(bankOverwrites(bank, run([more, "--out", bank, "--public", pubG, "--no-figures"]).files)).toEqual([]);
    expect((bankFileRows(readFileSync(join(bank, "solutions.authored.ts"), "utf8")) as C12CRow[]).map((r) => r.id)).toEqual(["C12C-LT-SOL-001", "C12C-LT-SOL-003"]);
    // --force overwrites a hand edit.
    writeFileSync(file, edited);
    run([more, "--out", bank, "--public", pubG, "--no-figures", "--force"]);
    expect(readFileSync(file, "utf8")).toBe(text);
  });

  it("C12-CHEM-SAFEGUARD-1: every committed bank file parses, so the overwrite check sees every row", () => {
    const files = readdirSync(__dirname).filter((n) => /\.(?:pyq|sqp|cbq|ncert|exemplar|authored)\.ts$/.test(n));
    expect(files.length).toBeGreaterThan(0);
    for (const n of files) expect(Array.isArray(bankFileRows(readFileSync(join(__dirname, n), "utf8"))), n).toBe(true);
  });

  it("structural errors are reported, not written", () => {
    const r = { id: "C12C-LT-SOL-009", topicKey: "c12-chem-solid-state", section: "D", marks: 5, format: "Long", source: "web", solutionSteps: [], __file: "x" };
    const errs = structuralErrors([r, { ...r }, { ...r, id: "C12C-LT-SOL-010", duplicateOf: "C12C-NOPE" }]);
    expect(errs.join("\n")).toMatch(/duplicate id/);
    expect(errs.join("\n")).toMatch(/not one of the 10 c12-chem-\* keys/);
    expect(errs.join("\n")).toMatch(/printed section D carries 4/);
    expect(errs.join("\n")).toMatch(/source web/);
    expect(errs.join("\n")).toMatch(/duplicateOf C12C-NOPE/);
    const bad = structuralErrors([{ ...r, topicKey: "c12-chem-solutions", section: "C", marks: 3, format: "Short", source: "authored", figure: { kind: "svg", file: "/tmp/plot.png" } }]);
    expect(bad.join("\n")).toMatch(/svg figure needs file/);
  });
  // Live RDKit / PyMuPDF rendering needs Python packages CI does not have, so it is an opt-in check
  // (pnpm --filter lazytopper run test:c12chem:figures, scripts/c12chem/checkFigures.mjs). The default run checks the committed
  // RDKit output instead: checkFigures.mjs proves a live render is byte-identical to this fixture.
  it("the committed RDKit structure (phenol) is navy on white, has a viewBox, is small and passes the served-SVG sanitiser", () => {
    const svg = readFileSync(resolve(__dirname, "../../../../../scripts/c12chem/fixtures/phenol.rdkit.svg"), "utf8");
    expect(svg).toMatch(/viewBox='0 0 \d+ \d+'/);
    expect(new Set(svg.match(/#[0-9A-F]{6}/gi)?.map((c) => c.toUpperCase()))).toEqual(new Set(["#14213D", "#FFFFFF"]));
    expect(svg.length).toBeLessThan(40_000);
    expect(() => sanitiseSvg(svg, "phenol")).not.toThrow();
    expect(svg).not.toMatch(/<\?xml|<!--/);
  });
});
