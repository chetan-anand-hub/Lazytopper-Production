/**
 * packMiniSampleBuild - makes the pieces of ONE mini-pack sample (SAMPLE-MINI-1). HEAVY and LAZY-ONLY (bank, html2canvas, jsPDF):
 * imported only by the generator page (`scripts/samples/gen.html`), never by the app.
 *
 * It is the paid pipeline, not a copy of it: each part's paper comes from the pack's own file builders (`chapterFiles` /
 * `cbqFiles` / `mockFiles`, the functions `buildPackFiles` calls), the questions are a subset of that real paper chosen by
 * `pickMiniQuestions`, and the pages are rendered by `exportWorksheetPdf` with `sample.full` (cover + every page, "Sample" marking,
 * the price line, no buyer, no paper code or QR - a sample is not a registered paper). Nothing is typed into a question.
 *
 * The browser saves, in order: part 1 questions (with the cover), part 2 questions, ..., part 1 answers, part 2 answers, ...
 * The generator script merges them with the last page and writes `public/samples/mini/<id>.pdf`.
 */
import { chapterFiles, cbqFiles, mockFiles, type PackFile } from "./buildPackFiles";
import { pickMiniQuestions, type PackMiniPart, type PackMiniSampleSpec } from "./packMiniSamples";
import { sampleLine, sampleMeta } from "./packSamples";
import { packIdOf, PACK_PRICE_INR, type PackSubject } from "../../services/packs";
import type { PersistedWorksheet } from "../../services/worksheetSessionStore";

type ExportFn = NonNullable<Parameters<typeof chapterFiles>[3]["exportPdf"]>;

async function filesFor(spec: PackMiniSampleSpec, p: PackMiniPart): Promise<PackFile[]> {
  const subject: PackSubject = p.subject;
  const packTarget = spec.sku === "pack_chapter" ? p.chapter ?? "" : spec.sku === "pack_bundle" ? "all" : subject;
  const packId = packIdOf(spec.sku, packTarget);
  const noExport: ExportFn = async () => {
    throw new Error("mini sample: the pack file is read, never built");
  };
  const ctx = { licensee: { name: "LazyTopper sample", email: "sample@lazytopper.com" }, owned: [], exportPdf: noExport };
  if (spec.sku === "pack_mock") return mockFiles(subject, packId, spec.sku, ctx);
  if (spec.sku === "pack_cbq") return cbqFiles(subject, packId, spec.sku, ctx);
  if (!p.chapter) throw new Error(`mini sample ${spec.id}: a chapter part needs a chapter`);
  return chapterFiles(p.chapter, packId, spec.sku, ctx);
}

/** The real paper a part is taken from (its first set, for a CBQ part file), and the file's own cover. */
export async function miniPartPaper(spec: PackMiniSampleSpec, p: PackMiniPart): Promise<{ ws: PersistedWorksheet; file: PackFile }> {
  const files = await filesFor(spec, p);
  const want = p.chapter ? `|${p.chapter}|${p.file}-questions` : `|${p.file}-questions`;
  const file = files.find((f) => f.id.endsWith(want));
  if (!file) throw new Error(`mini sample ${spec.id}: no pack file ends with ${want}`);
  const make = file.source.papers[0]?.ws ?? file.source.ws;
  if (!make) throw new Error(`mini sample ${spec.id}: ${file.id} has no worksheet`);
  return { ws: make(), file };
}

export interface MiniPiece {
  ws: PersistedWorksheet;
  cover?: NonNullable<Parameters<ExportFn>[3]>["cover"];
}

/** The sample worksheet of one part: the chosen questions renumbered 1..n, its own marks total, no paper code. */
export function miniWorksheet(paper: PersistedWorksheet, p: PackMiniPart, title: string, nowIso: string): PersistedWorksheet {
  const picked = pickMiniQuestions(paper.questions, p.count).map((q, i) => ({ ...q, qNumber: i + 1 }));
  const { code: _code, sequence: _seq, ...rest } = paper;
  return {
    ...rest,
    worksheetId: `${paper.worksheetId}-mini`,
    createdAt: nowIso,
    title,
    name: title,
    sectionFilter: "Sample",
    questions: picked,
    totalMarks: picked.reduce((s, q) => s + (Number(q.marks) || 0), 0),
  };
}

/** Builds every piece and has the browser save them in merge order; resolves to the saved file names. */
export async function buildMiniSample(spec: PackMiniSampleSpec, nowIso: string): Promise<string[]> {
  const mod = await import("../../components/worksheet/worksheetPdfExport");
  const sample = { line: sampleLine(spec.sku, spec.target), meta: sampleMeta(spec.sku, spec.target, PACK_PRICE_INR[spec.sku]), full: true };
  const pieces: MiniPiece[] = [];
  for (const [i, p] of spec.parts.entries()) {
    const { ws: paper, file } = await miniPartPaper(spec, p);
    const partTitle = spec.parts.length > 1 ? `${paper.subject} · ${paper.title.split(" · ")[0]} · Free sample` : `${spec.title} · Free sample`;
    const ws = miniWorksheet(paper, p, partTitle, nowIso);
    const marks = ws.totalMarks;
    const n = spec.parts.reduce((s, x) => s + x.count, 0);
    const own = file.source.cover;
    pieces.push({
      ws,
      ...(i === 0 && own
        ? {
            cover: {
              ...own,
              kicker: `${own.kicker} · FREE SAMPLE`,
              title: `${spec.title} · Free sample`,
              subtitle: `${n} real board-pattern questions from the pack, with step-by-step worked solutions and the marks for each step.`,
              // A paper's cover counts ITS questions; the sample's cover counts the sample's (the CBQ cover's pack facts stay).
              ...(own.headline ? {} : { stats: [{ value: String(n), label: "questions" }, ...(spec.parts.length === 1 ? [{ value: String(marks), label: "marks" }] : [])] }),
            },
          }
        : {}),
    });
  }
  const names: string[] = [];
  for (const mode of ["questions", "answers"] as const) {
    for (const [i, piece] of pieces.entries()) {
      const filename = `${spec.id}--${mode}-${i + 1}.pdf`;
      await mod.exportWorksheetPdf(piece.ws, mode, undefined, { filename, sample, ...(mode === "questions" && piece.cover ? { cover: piece.cover } : {}) });
      names.push(filename);
    }
  }
  return names;
}
