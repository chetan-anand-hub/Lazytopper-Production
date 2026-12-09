// PDF-TEXT-1 - the real-text graded-sheet renderer's pure parts (pdfTextSheet.ts / pdfTextFonts.ts): CSS font matching, colour /
// gradient / radius parsing, the shipped font files (coverage of the sheet's glyphs, licences), a real jsPDF document carrying the
// embedded subset font with a ToUnicode map, and the module boundaries that keep fonts and the text renderer out of the entry chunk.
// The end-to-end proof (seven surfaces + a maths sheet in real Chromium, sizes, fallback) is tests/e2e/pdf-text.spec.ts.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsPDF } from "jspdf";
import {
  PDF_BODY_FAMILY,
  PDF_FACES,
  PDF_FALLBACK_FACES,
  PDF_FONT_STALL_MS,
  PDF_HEAD_FAMILY,
  PDF_MATH_FALLBACK_CHARS,
  PDF_SYMBOL_FALLBACK_CHARS,
  bytesToBase64,
  fallbacksFor,
  installPdfFaces,
  matchFace,
  pdfFamilyOf,
  withTimeout,
  type LoadedFace,
} from "./pdfTextFonts";
import {
  FIT_TOLERANCE_EM,
  PDF_FONT_VARS,
  PDF_TEXT_HOST_CSS,
  blend,
  boxRadii,
  drawPage,
  faceRuns,
  parseCssColor,
  runMisfit,
  parseFontMetrics,
  parseVerticalGradient,
  registerPdfFaces,
  type DisplayList,
} from "./pdfTextSheet";

const HERE = dirname(fileURLToPath(import.meta.url));
const FONT_DIR = join(HERE, "..", "..", "assets", "pdf-fonts");
const SRC = join(HERE, "..", "..");
const fileOf = (f: { pdfName: string }) => {
  if (f.pdfName.startsWith("LTMath")) return join(FONT_DIR, "NotoSansMath-fallback.ttf");
  if (f.pdfName.startsWith("LTSymbols")) return join(FONT_DIR, "NotoSansSymbols2-fallback.ttf");
  const [fam, rest] = f.pdfName.split("-");
  const weight = rest.replace("i", "");
  return join(FONT_DIR, `${fam === "LTInter" ? "Inter" : "Fraunces"}-${weight}${rest.endsWith("i") ? "-italic" : ""}.ttf`);
};
const loaded = (f: (typeof PDF_FACES)[number]): LoadedFace => ({ ...f, bytes: new Uint8Array(readFileSync(fileOf(f))) });

describe("CSS font matching (the face drawn is the face the browser laid the line out in)", () => {
  const faces = [400, 500, 600, 700].map((weight) => ({ weight, italic: false })).concat([400, 600, 700].map((weight) => ({ weight, italic: true })));
  it("exact weights and styles match themselves", () => {
    for (const f of faces) expect(matchFace(faces, f.weight, f.italic)).toEqual(f);
  });
  it("400..500 looks up to 500, then down, then up past 500", () => {
    expect(matchFace([{ weight: 300, italic: false }, { weight: 600, italic: false }], 450, false)?.weight).toBe(300);
    expect(matchFace([{ weight: 600, italic: false }], 400, false)?.weight).toBe(600);
    expect(matchFace(faces, 500, true)?.weight).toBe(400); // italic 500 -> italic 400 (below, before 600)
  });
  it("below 400 looks down first; above 500 looks up first", () => {
    expect(matchFace(faces, 300, false)?.weight).toBe(400);
    expect(matchFace([{ weight: 200, italic: false }, { weight: 400, italic: false }], 300, false)?.weight).toBe(200);
    expect(matchFace(faces, 800, false)?.weight).toBe(700);
    expect(matchFace(faces, 650, false)?.weight).toBe(700);
  });
  it("italic falls back to the upright faces when a family has none (Fraunces)", () => {
    const fraunces = PDF_FACES.filter((f) => f.family === PDF_HEAD_FAMILY);
    expect(matchFace(fraunces, 700, true)?.pdfName).toBe("LTFraunces-700");
    expect(matchFace(fraunces, 400, false)?.pdfName).toBe("LTFraunces-600");
  });
  it("only the PDF's own families are drawn as text", () => {
    expect(pdfFamilyOf(`"${PDF_BODY_FAMILY}", sans-serif`)).toBe(PDF_BODY_FAMILY);
    expect(pdfFamilyOf(`"${PDF_HEAD_FAMILY}", serif`)).toBe(PDF_HEAD_FAMILY);
    expect(pdfFamilyOf(`Inter, ui-sans-serif`)).toBeNull();
    expect(pdfFamilyOf(`KaTeX_Main, serif`)).toBeNull();
  });
  it("the sheet's two font variables point at the PDF faces; the host CSS turns kerning / ligatures / synthesis off", () => {
    expect(Object.fromEntries(PDF_FONT_VARS)).toEqual({
      "--gp-fb": `"${PDF_BODY_FAMILY}", "LT PDF Math", "LT PDF Symbols", sans-serif`,
      "--gp-fd": `"${PDF_HEAD_FAMILY}", "LT PDF Math", "LT PDF Symbols", serif`,
    });
    expect(PDF_TEXT_HOST_CSS).not.toMatch(/\.lt-gp/); // the graded sheet's namespace has ONE stylesheet (gradedSheetCssNamespace.test.ts)
    expect(PDF_TEXT_HOST_CSS).toMatch(/font-kerning: none/);
    expect(PDF_TEXT_HOST_CSS).toMatch(/font-synthesis: none/);
    expect(PDF_TEXT_HOST_CSS).toMatch(/:not\(\.katex, \.katex \*\)/);
  });
});

describe("CSS values", () => {
  it("colours", () => {
    expect(parseCssColor("rgb(21, 35, 58)")).toEqual({ rgb: [21, 35, 58], a: 1 });
    expect(parseCssColor("rgba(0, 0, 0, 0.5)")).toEqual({ rgb: [0, 0, 0], a: 0.5 });
    expect(parseCssColor("rgb(1 2 3 / 50%)")).toEqual({ rgb: [1, 2, 3], a: 0.5 });
    expect(parseCssColor("transparent")?.a).toBe(0);
    expect(parseCssColor("color(display-p3 1 0 0)")).toBeNull();
    expect(blend([0, 0, 0], 0.85, [255, 255, 255])).toEqual([38, 38, 38]);
  });
  it("vertical gradients only", () => {
    expect(parseVerticalGradient("linear-gradient(rgb(255, 255, 255), rgb(243, 252, 247))")).toEqual([
      { at: 0, c: { rgb: [255, 255, 255], a: 1 } },
      { at: 1, c: { rgb: [243, 252, 247], a: 1 } },
    ]);
    expect(parseVerticalGradient("linear-gradient(180deg, rgb(1, 1, 1) 10%, rgb(2, 2, 2) 90%)")?.map((s) => s.at)).toEqual([0.1, 0.9]);
    expect(parseVerticalGradient("linear-gradient(90deg, rgb(1, 1, 1), rgb(2, 2, 2))")).toBeNull();
    expect(parseVerticalGradient("url(x.png)")).toBeNull();
  });
  it("radii are scaled down when they overlap, as CSS does", () => {
    const cs = { borderTopLeftRadius: "20px", borderTopRightRadius: "20px", borderBottomRightRadius: "20px", borderBottomLeftRadius: "20px" };
    expect(boxRadii(cs, 100, 20)).toEqual([[10, 10], [10, 10], [10, 10], [10, 10]]);
    expect(boxRadii({ ...cs, borderTopLeftRadius: "50%" }, 40, 100)[0]).toEqual([20, 50]);
  });
});

describe("the shipped font files", () => {
  it("every face is a file, with its OFL licence beside it", () => {
    for (const f of PDF_FACES) expect(existsSync(fileOf(f)), fileOf(f)).toBe(true);
    expect(readFileSync(join(FONT_DIR, "Inter-OFL.txt"), "utf8")).toMatch(/SIL Open Font License, Version 1\.1/);
    expect(readFileSync(join(FONT_DIR, "Fraunces-OFL.txt"), "utf8")).toMatch(/SIL Open Font License, Version 1\.1/);
    expect(readFileSync(join(FONT_DIR, "Noto-OFL.txt"), "utf8")).toMatch(/SIL Open Font License, Version 1\.1/);
    for (const f of PDF_FALLBACK_FACES) expect(existsSync(fileOf(f)), fileOf(f)).toBe(true);
    // nothing else in the folder (a font added without a face entry would never load; one removed would 404)
    const ttf = readdirSync(FONT_DIR).filter((n) => n.endsWith(".ttf")).sort();
    expect(ttf).toEqual([...PDF_FACES, ...PDF_FALLBACK_FACES].map((f) => fileOf(f).split(/[\\/]/).pop()).sort());
  });
  it("Inter holds every glyph the graded sheet prints, incl. the glyph key ✓ ½ × – and ⚠ ₹ √ π", () => {
    for (const f of PDF_FACES.filter((x) => x.family === PDF_BODY_FAMILY)) {
      const m = parseFontMetrics(new Uint8Array(readFileSync(fileOf(f))));
      expect(m.unitsPerEm).toBe(2048);
      for (const ch of "Aa0 ·—–“”’✓✗½×⚠₹√π≤≥→°²λΩ") expect(m.advance(ch.codePointAt(0)!), `${f.pdfName} ${ch}`).toBeGreaterThan(0);
      expect(m.advance(0x0915)).toBe(-1); // Devanagari: not in the font, so such a line is drawn as an image
    }
  });
  it("Fraunces holds the headings' Latin", () => {
    for (const f of PDF_FACES.filter((x) => x.family === PDF_HEAD_FAMILY)) {
      const m = parseFontMetrics(new Uint8Array(readFileSync(fileOf(f))));
      expect(m.unitsPerEm).toBe(2000);
      for (const ch of "LazyTopper What to work on next 1.5/3") expect(m.advance(ch.codePointAt(0)!)).toBeGreaterThan(0);
    }
  });
  it("the per-glyph fallbacks carry exactly the CBSE maths / tick characters Inter lacks (∴ ∵ ∠ ⊥ ∥ ∈ ∉ ⊂ ∪ ∩ ∛ ⇌ ✔ ✘)", () => {
    const inter = parseFontMetrics(new Uint8Array(readFileSync(join(FONT_DIR, "Inter-400.ttf"))));
    for (const ch of "∴∵∠⊥∥∈∉⊂∪∩∛⇌✔✘") {
      expect(inter.advance(ch.codePointAt(0)!), `${ch} not in Inter`).toBe(-1);
      expect(PDF_MATH_FALLBACK_CHARS + PDF_SYMBOL_FALLBACK_CHARS).toContain(ch);
    }
    expect(inter.advance(0x02bc)).toBeGreaterThan(0); // ʼ
    for (const f of PDF_FALLBACK_FACES) {
      const m = parseFontMetrics(new Uint8Array(readFileSync(fileOf(f))));
      for (const ch of f.chars) {
        expect(m.advance(ch.codePointAt(0)!), `${f.pdfName} ${ch}`).toBeGreaterThan(0);
        expect(inter.advance(ch.codePointAt(0)!), `${ch} is Inter's own`).toBe(-1);
      }
      expect(readFileSync(fileOf(f)).length, f.pdfName).toBeLessThan(12_000);
    }
    expect(fallbacksFor("Hence x ∈ A ∴ proved").map((f) => f.pdfName)).toEqual(["LTMath-400"]);
    expect(fallbacksFor("✔ done").map((f) => f.pdfName)).toEqual(["LTSymbols-400"]);
    expect(fallbacksFor("plain text ✓ ½")).toEqual([]);
  });
  it("small: every face under 60 KB (subset)", () => {
    for (const f of PDF_FACES) expect(readFileSync(fileOf(f)).length, f.pdfName).toBeLessThan(60_000);
  });
});

describe("a real jsPDF document", () => {
  const body = loaded(PDF_FACES.find((f) => f.pdfName === "LTInter-400")!);
  const bold = loaded(PDF_FACES.find((f) => f.pdfName === "LTInter-700")!);

  it("embeds the faces as subset TrueType with a ToUnicode map (text is selectable / searchable)", () => {
    const pdf = new jsPDF({ unit: "mm", format: "a4", compress: false });
    registerPdfFaces(pdf, [body, bold]);
    pdf.setFont(body.pdfName, "normal");
    pdf.text("Correct answer ✓ ½ × –", 10, 20);
    const out = pdf.output();
    expect(out).toMatch(/\/FontFile2/);
    expect(out).toMatch(/\/ToUnicode/);
    expect(out).toMatch(/\/Encoding \/Identity-H/);
    // the embedded program is a subset: far smaller than the 56 KB face
    const lengths = Array.from(out.matchAll(/\/Length1 (\d+)/g)).map((m) => Number(m[1]));
    expect(Math.max(...lengths)).toBeLessThan(30_000);
  });

  it("jsPDF's advance for a line equals the font's own (the fit check and the drawing agree)", () => {
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    registerPdfFaces(pdf, [body]);
    pdf.setFont(body.pdfName, "normal");
    pdf.setFontSize(10);
    const s = "Selective reabsorption: urea is not reabsorbed.";
    const m = parseFontMetrics(body.bytes);
    const units = Array.from(s).reduce((t, ch) => t + m.advance(ch.codePointAt(0)!), 0);
    const mm = (units / m.unitsPerEm) * 10 * (25.4 / 72);
    expect(Math.abs(pdf.getTextWidth(s) - mm)).toBeLessThan(0.05);
    expect(FIT_TOLERANCE_EM).toBeLessThan(0.1);
  });

  it("drawPage clips to the page body, fits each line's width with Tc (never leaving one line's spacing on the next), draws text over boxes", () => {
    const pdf = new jsPDF({ unit: "mm", format: "a4", compress: false });
    registerPdfFaces(pdf, [body]);
    const run = (text: string, y: number, width: number) => ({ kind: "text" as const, face: body, sizePx: 12, rgb: [21, 35, 58] as [number, number, number], text, x: 10, baseline: y, width, top: y - 10, bottom: y + 3 });
    const list: DisplayList = {
      items: [run("A spaced line", 20, 120), { kind: "shape", top: 0, bottom: 50, shape: { kind: "fill", box: { x: 0, y: 0, w: 100, h: 50 }, radii: [[6, 6], [6, 6], [6, 6], [6, 6]], rgb: [243, 245, 249] } }, run("Plain", 40, 0)],
      hostWidth: 760,
      hostHeight: 60,
      refusal: null,
      stats: { lines: 2, unfitLines: 0, islands: 0, islandShare: 0, chars: 16, drawnChars: 16, reasons: {}, largest: [], unfit: [] },
    };
    drawPage(pdf, list, { y0: 0, y1: 60, map: { x: (c) => 12 + c * 0.25, y: (c) => 15 + c * 0.25, k: 0.25 }, clip: { x: 12, y: 15, w: 186, h: 263 } });
    const content = pdf.output();
    const ops = content.slice(content.indexOf("W"), content.lastIndexOf("Q"));
    expect(content).toMatch(/re\s*\nW\s*\nn/); // the clip rectangle
    const tcs = Array.from(ops.matchAll(/(-?[\d.]+) Tc/g)).map((m) => Number(m[1]));
    expect(tcs.length).toBe(2); // one per line: the second line resets the first one's spacing
    expect(ops.indexOf(" f")).toBeLessThan(ops.indexOf("Tj")); // the box (filled first) never covers the text
  });

  it("bytesToBase64 round-trips", () => {
    const b = new Uint8Array([0, 1, 2, 250, 255, 128]);
    expect(Buffer.from(bytesToBase64(b), "base64")).toEqual(Buffer.from(b));
  });
});

describe("module boundaries (nothing of the text path on a landing page or in the entry chunk)", () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : /\.(ts|tsx|css)$/.test(d.name) ? [join(dir, d.name)] : []));
  const files = walk(SRC).filter((f) => !/\.test\.tsx?$/.test(f));
  it("the font files are referenced by pdfTextFonts.ts only", () => {
    const refs = files.filter((f) => readFileSync(f, "utf8").includes("pdf-fonts/"));
    expect(refs.map((f) => f.split(/[\\/]/).pop())).toEqual(["pdfTextFonts.ts"]);
  });
  it("pdfTextSheet / pdfTextFonts are imported only on demand, from the (tap-loaded) exporter and from each other", () => {
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      const name = f.split(/[\\/]/).pop()!;
      const staticImport = /^\s*import\s+(?!type)[^;]*from\s+["'][^"']*pdfText(Sheet|Fonts)["']/m.test(src);
      if (staticImport) expect(name, `${name} imports the text path statically`).toBe("pdfTextSheet.ts");
    }
    expect(readFileSync(join(HERE, "worksheetPdfExport.ts"), "utf8")).toMatch(/import\("\.\/pdfTextSheet"\)/);
  });
});

describe("never a hung download (review of #2007)", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it("withTimeout rejects a promise that never settles", async () => {
    vi.useFakeTimers();
    const p = withTimeout(new Promise(() => undefined), 8000, "x");
    const done = expect(p).rejects.toThrow(/x_timeout_8000ms/);
    await vi.advanceTimersByTimeAsync(8000);
    await done;
  });
  it("a font whose bytes stop arriving is aborted after PDF_FONT_STALL_MS (the text path then throws -> raster)", async () => {
    vi.useFakeTimers();
    let aborted = false;
    vi.stubGlobal("fetch", (_url: string, init?: { signal?: AbortSignal }) => {
      init?.signal?.addEventListener("abort", () => (aborted = true));
      // headers arrive, then one chunk, then nothing - ever
      const body = new ReadableStream<Uint8Array>({ start: (c) => c.enqueue(new Uint8Array([0, 1, 0, 0])) });
      return Promise.resolve(new Response(body, { status: 200 }));
    });
    const p = installPdfFaces([{ ...PDF_FACES[0], url: "/stall-test-1.ttf" }]);
    const done = expect(p).rejects.toThrow(/pdf_font_stalled_8000ms/);
    await vi.advanceTimersByTimeAsync(PDF_FONT_STALL_MS + 10);
    await done;
    expect(aborted).toBe(true);
  });
  it("a fetch that never even answers is aborted too", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", () => new Promise(() => undefined));
    const p = installPdfFaces([{ ...PDF_FACES[0], url: "/stall-test-2.ttf" }]);
    const done = expect(p).rejects.toThrow(/pdf_font_stalled/);
    await vi.advanceTimersByTimeAsync(PDF_FONT_STALL_MS + 10);
    await done;
  });
});

describe("fallback-face runs never swallow a space (re-review of #2007)", () => {
  const inter = parseFontMetrics(new Uint8Array(readFileSync(join(FONT_DIR, "Inter-400.ttf"))));
  const math = parseFontMetrics(new Uint8Array(readFileSync(join(FONT_DIR, "NotoSansMath-fallback.ttf"))));
  const faceOf = (cp: number) => (inter.advance(cp) >= 0 ? "inter" : math.advance(cp) >= 0 ? "math" : "none");
  const runsOf = (t: string) => faceRuns(t, 0, t.length, "inter", faceOf).map((r) => ({ face: r.face, text: t.slice(r.start, r.end) }));
  it("'Proof ∴∵∴∵∴∵∴∵ ∴∵∴∵∴∵∴∵ done': two maths runs, the space between them is NOT in either", () => {
    expect(runsOf("Proof ∴∵∴∵∴∵∴∵ ∴∵∴∵∴∵∴∵ done")).toEqual([
      { face: "inter", text: "Proof" },
      { face: "math", text: "∴∵∴∵∴∵∴∵" },
      { face: "math", text: "∴∵∴∵∴∵∴∵" },
      { face: "inter", text: "done" },
    ]);
  });
  it("'Dots ⋯⋯⋯⋯⋯⋯⋯⋯ ⋯⋯⋯⋯⋯⋯⋯⋯ end': the same", () => {
    expect(runsOf("Dots ⋯⋯⋯⋯⋯⋯⋯⋯ ⋯⋯⋯⋯⋯⋯⋯⋯ end").map((r) => r.text)).toEqual(["Dots", "⋯⋯⋯⋯⋯⋯⋯⋯", "⋯⋯⋯⋯⋯⋯⋯⋯", "end"]);
  });
  it("the sheet's own face keeps its spaces inside a run; every run holds only characters its face has", () => {
    const t = "so AB ⊥ BC hence x ∈ A";
    const runs = runsOf(t);
    expect(runs.map((r) => r.text)).toEqual(["so AB", "⊥", "BC hence x", "∈", "A"]);
    for (const r of runs) for (const ch of r.text.replace(/ /g, r.face === "inter" ? "" : " ")) expect(faceOf(ch.codePointAt(0)!), `${ch} in ${r.face}`).toBe(r.face);
  });
  it("a character with no glyph in its run's face is a misfit (the line becomes an image), never a 0-width glyph", () => {
    expect(math.advance(0x20)).toBe(-1); // the fallback carries no space
    expect(runMisfit(math, "LTMath-400", "∴∵ ∴∵", 40, 12, 0)).toMatch(/U\+0020 has no glyph in LTMath-400/);
    const w = ((math.advance(0x2234) * 2) / math.unitsPerEm) * 12;
    expect(runMisfit(math, "LTMath-400", "∴∴", w, 12, 0)).toBeNull();
  });
});

describe("font downloads leave nothing behind (re-review)", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it("a completed download clears its stall and cap timers", async () => {
    vi.useFakeTimers();
    const bytes = new Uint8Array(readFileSync(join(FONT_DIR, "Inter-400.ttf")));
    vi.stubGlobal("fetch", () => Promise.resolve(new Response(bytes, { status: 200 })));
    const p = installPdfFaces([{ ...PDF_FACES[0], url: "/timers-test.ttf" }]).catch((e) => e);
    await vi.advanceTimersByTimeAsync(10);
    await p; // (jsdom has no FontFaceSet: installing stops after the download; only the download's timers matter here)
    expect(vi.getTimerCount()).toBe(0);
  });
});
