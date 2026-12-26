/**
 * C12-TS-RUNNER-1 - a Class 12 product's catalogue in the Class 10 Test Series PICKER's own shapes (SeriesChapterTest / SeriesFullMock /
 * SeriesProgress), so the Class 12 page renders the actual Class 10 TestSeriesPaperPicker. Codes are the papers' own ("C12S-CT-01",
 * "C12A-FM-07"); difficulty keys their manifest keys ("TS12S-CT-01"). A chapter's several papers (Standard "Integrals, Paper 2") are
 * one picker chapter with papers 1..3. Progress comes ONLY from the student's real Class 12 records. PURE.
 */
import type { SeriesChapterTest, SeriesFullMock, SeriesMockRound, SeriesProgress, SeriesTestProgress } from "../testSeries/testSeries";
import { C12_PRODUCT_INFO } from "./c12Products";
import { c12PaperKeyOfWorksheetId } from "./c12Access";
import { c12ChapterTests, c12FullPapers, c12IsScienceProduct, type C12Product } from "./c12Catalogue";
import { c12PaperPath } from "./c12Products";

/** CHEM-PRODUCT-1: the picker's subject of a product - "Maths" for both Maths papers, "Chemistry" for 043 (never "Science"). */
export type C12PickerSubject = "Maths" | "Chemistry" | "Physics" | "Biology"; // PHYS-PRODUCT-1: + Physics (042); BIO-PRODUCT-1: + Biology (044)
export function c12PickerSubject(product: C12Product): C12PickerSubject {
  return C12_PRODUCT_INFO[product].subjectLabel;
}

/** "Integrals, Paper 2" -> { stem: "Integrals", paper: 2 }. */
function stemOf(title: string): { stem: string; paper: number } {
  const m = /^(.*), Paper (\d+)$/.exec(title);
  return m ? { stem: m[1], paper: Number(m[2]) } : { stem: title, paper: 1 };
}

export interface C12SeriesItems {
  chapters: SeriesChapterTest<C12PickerSubject>[];
  mocks: SeriesFullMock<C12PickerSubject>[];
  rounds: SeriesMockRound[];
}

export function c12SeriesItems(product: C12Product): C12SeriesItems {
  const stems = new Map<string, number>();
  const subject = c12PickerSubject(product);
  const chapters: SeriesChapterTest<C12PickerSubject>[] = c12ChapterTests(product).map((d) => {
    const { stem, paper } = stemOf(d.title);
    if (!stems.has(stem)) stems.set(stem, stems.size + 1);
    const index = stems.get(stem) as number;
    const baseCode = `${d.paperCode.slice(0, 4)}-CH${String(index).padStart(2, "0")}`;
    return { kind: "chapter", code: d.paperCode, baseCode, subject, index, paper, topicKey: baseCode, label: stem, href: c12PaperPath(product, "chapter", d.number) };
  });
  const fulls = c12FullPapers(product);
  const mocks: SeriesFullMock<C12PickerSubject>[] = fulls.map((d) => ({ kind: "mock", code: d.paperCode, subject, n: d.number, href: c12PaperPath(product, "mock", d.number) }));
  return { chapters, mocks, rounds: [{ id: "round1", from: 1, to: fulls.length }] };
}

/** The difficulty-label key of a picker code: "C12S-FM-01" -> "TS12S-FM-01". */
export function c12DifficultyKeyOf(code: string): string {
  return code.replace(/^C12/, "TS12");
}

type Rec = { surface: string; worksheetId?: string; status?: string; marksAwarded?: number; marksTotal?: number; gradedAt?: number };

/** The student's REAL progress on a product's 80 papers, from their Class 12 records (anything else is ignored). */
export function c12SeriesProgress(product: C12Product, records: readonly Rec[]): SeriesProgress {
  const { chapters, mocks } = c12SeriesItems(product);
  const byCode: Record<string, SeriesTestProgress> = {};
  for (const t of [...chapters, ...mocks]) byCode[t.code] = { status: "not-started", score: null };
  const sorted = [...records].sort((a, b) => (Number(a.gradedAt) || 0) - (Number(b.gradedAt) || 0));
  for (const r of sorted) {
    const key = c12PaperKeyOfWorksheetId(r.worksheetId);
    if (!key) continue;
    const code = key.replace(/^TS12/, "C12");
    if (!byCode[code]) continue;
    if (code.includes("-CT-") ? r.surface !== "chapter-test" : r.surface !== "full-mock") continue;
    if (r.status === "graded" && Number(r.marksTotal) > 0) {
      byCode[code] = { status: "graded", score: { awarded: Number(r.marksAwarded) || 0, total: Number(r.marksTotal) } };
    } else if (byCode[code].status === "not-started") {
      byCode[code] = { status: "attempted", score: null };
    }
  }
  const trend = mocks
    .filter((m) => byCode[m.code].status === "graded" && byCode[m.code].score)
    .map((m) => ({ n: m.n, code: m.code, percent: Math.round((byCode[m.code].score!.awarded / byCode[m.code].score!.total) * 100) }));
  return {
    byCode,
    done: Object.values(byCode).filter((p) => p.status !== "not-started").length,
    total: chapters.length + mocks.length,
    // The Class 10 shape carries Maths / Science only: a Maths product's trend under Maths; Chemistry's is not put under any Class 10 key.
    mockTrend: { Maths: c12IsScienceProduct(product) ? [] : trend, Science: [] },
  };
}
