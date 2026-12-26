/**
 * C12-AMATH-TRENDS-1 - builds the Class 12 Applied Mathematics (241) Exam Trends data from the committed Applied Maths bank.
 * EVERY number is computed here; nothing is typed or estimated. Follows scripts/c12phys/buildExamTrends.ts.
 *
 *   npx tsx scripts/c12amath/buildExamTrends.ts      # writes src/lib/testSeriesC12/c12AmathTopicTrends.json
 *   (src/lib/testSeriesC12/amathTrends.test.ts re-derives it and fails if the committed file differs)
 *
 * METHOD
 *   * Papers: every main board exam 241 has had, 2022-2026, one set a year (the subject was first examined in 2022). 2022 was a 40-mark
 *     Term II paper on part of the syllabus: scaled to 40, shown beside the others and kept out of every average and range, exactly as
 *     the Physics and Chemistry pages do. Compartment and sample papers are not board exams and are not counted.
 *   * A question with internal choice counts as the MEAN of its alternatives in the bank (each carries 1/n).
 *   * The bank holds in-syllabus rows only (EXCLUDED_ROWS.md, owner rulings A1-A13), so a paper's marks are scaled to 80.
 *   * One in-syllabus question is not a bank row because its printed options were defective (2024 Q9, modulo arithmetic, 1 mark: every
 *     candidate got the mark, EXCLUDED_ROWS.md). It was still asked, so it is counted here (ASKED_NOT_IN_BANK).
 *   * avgMarks = recency-weighted mean (linear weights 1..4, 2026 the most).
 *   * weightagePercent = avgMarks scaled INSIDE its unit to CBSE's 2026-27 unit marks (I 11, II 10, III 15, IV 10, V 5, VI 6, VII 15,
 *     VIII 8), over 80. CBSE prints marks per unit only, so a chapter figure is an estimate from real papers, never a CBSE figure.
 *   * tier from the chapter's expected marks: >= 5 Must-crack, >= 2 High-ROI, else Good-to-do.
 *   * volatile = papers span >= 8 marks, or the coefficient of variation is >= 0.35 (the Maths page's rule).
 *   * confidence: "high" only when the chapter carries marks in all four papers and is not volatile, else "medium" (four papers is thin).
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { class12AppliedMathsBank } from "../../src/data/questionBanks/class12/applied-maths/index";
import { C12_AMATH_CHAPTERS } from "../../src/data/questionBanks/class12/applied-maths/chapters";

type Row = { id: string; topicKey: string; subtopic: string; marks: number };

const MAIN_RE = /^C12A-PYQ-(\d{4})-(?!COMPTT)[\w-]+?-(\d+)[A-Z]?$/;
const ASKED_NOT_IN_BANK: readonly Row[] = [
  { id: "C12A-PYQ-2024-465-SET4-9", topicKey: "c12-amath-modulo-arithmetic", subtopic: "Modulo arithmetic: modulus of an integer, modular addition and subtraction", marks: 1 },
];
const YEARS = [2023, 2024, 2025, 2026] as const;
const PAPER_MARKS = 80;
const TERM2_MARKS = 40;
/** CBSE 2026-27 unit marks and names, Applied Mathematics (241). */
export const AMATH_UNITS: Readonly<Record<string, { name: string; marks: number }>> = {
  I: { name: "Numbers, Quantification and Numerical Applications", marks: 11 },
  II: { name: "Algebra", marks: 10 },
  III: { name: "Calculus", marks: 15 },
  IV: { name: "Probability Distributions", marks: 10 },
  V: { name: "Inferential Statistics", marks: 5 },
  VI: { name: "Time-based Data", marks: 6 },
  VII: { name: "Financial Mathematics", marks: 15 },
  VIII: { name: "Linear Programming", marks: 8 },
};

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Largest-remainder rounding of shares (summing to 1) to integers summing to 100. */
function toPercents(shares: number[]): number[] {
  const raw = shares.map((s) => s * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((s, x) => s + x, 0);
  const order = raw.map((v, i) => ({ i, f: v - Math.floor(v) })).sort((a, b) => b.f - a.f || a.i - b.i);
  for (let k = 0; left > 0 && k < order.length; k++, left--) out[order[k].i] += 1;
  return out;
}

const formLabel = (m: number) => (m === 1 ? "1-mark MCQ" : m === 2 ? "2-mark VSA" : m === 3 ? "3-mark SA" : m === 4 ? "4-mark case study" : "5-mark LA");
const add = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v);

export function buildAmathTrends(rows: readonly Row[] = class12AppliedMathsBank as unknown as Row[]) {
  const readPaper = (year: number) => {
    const qs = new Map<string, Row[]>();
    for (const r of [...rows, ...ASKED_NOT_IN_BANK]) {
      const m = MAIN_RE.exec(r.id);
      if (m && Number(m[1]) === year) qs.set(m[2], [...(qs.get(m[2]) ?? []), r]);
    }
    const ch = new Map<string, number>();
    const sub = new Map<string, number>();
    const forms = new Map<string, number>();
    let total = 0;
    for (const list of qs.values())
      for (const r of list) {
        const w = 1 / list.length;
        total += r.marks * w;
        add(ch, r.topicKey, r.marks * w);
        add(sub, `${r.topicKey}\u0000${r.subtopic}`, r.marks * w);
        add(forms, `${r.topicKey}\u0000${formLabel(r.marks)}`, w);
      }
    return { year, total, ch, sub, forms };
  };
  const papers = YEARS.map(readPaper);
  const term2 = readPaper(2022);
  const scaled = (p: (typeof papers)[number], c: string) => ((p.ch.get(c) ?? 0) * PAPER_MARKS) / p.total;
  const weightSum = YEARS.reduce((s, _y, i) => s + i + 1, 0);
  const chapters = Object.values(C12_AMATH_CHAPTERS);
  const avg = new Map(chapters.map((c) => [c.key, papers.reduce((s, p, i) => s + (i + 1) * scaled(p, c.key), 0) / weightSum]));
  const unitSum = new Map<string, number>();
  for (const c of chapters) add(unitSum, c.unit, avg.get(c.key)!);

  const merged = (c: string, pick: "sub" | "forms") => {
    const out = new Map<string, number>();
    for (const p of papers) for (const [k, v] of p[pick]) if (k.startsWith(`${c}\u0000`)) add(out, k.slice(c.length + 1), v);
    return [...out].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  };

  const topics: Record<string, unknown> = {};
  for (const c of chapters) {
    const unit = AMATH_UNITS[c.unit];
    const expected = (unit.marks * avg.get(c.key)!) / unitSum.get(c.unit)!;
    const marks = papers.map((p) => scaled(p, c.key));
    const mu = marks.reduce((s, x) => s + x, 0) / marks.length;
    const sd = Math.sqrt(marks.reduce((s, x) => s + (x - mu) ** 2, 0) / marks.length);
    const lo = Math.min(...marks);
    const hi = Math.max(...marks);
    const volatile = hi - lo >= 8 || (mu > 0 && sd / mu >= 0.35);
    const subs = merged(c.key, "sub");
    const subTotal = subs.reduce((s, [, v]) => s + v, 0);
    const pct = toPercents(subs.map(([, v]) => v / subTotal));
    const forms = merged(c.key, "forms").map(([f, n]) => [f, r2(n / papers.length)] as const);
    const names = subs.slice(0, 3).map(([n]) => n);
    topics[c.key.replace(/^c12-amath-/, "")] = {
      topicKey: c.key,
      name: c.title,
      unit: c.unit,
      unitName: unit.name,
      cbseMarks: unit.marks,
      weightagePercent: r2((expected / PAPER_MARKS) * 100),
      tier: expected >= 5 ? "must-crack" : expected >= 2 ? "high-roi" : "good-to-do",
      volatile,
      summary: `In the 2023-26 board papers, a paper has on average ${forms.map(([f, n]) => `${n} \u00d7 ${f}`).join(", ")}.`,
      description: names.length > 1 ? `Most marks come from ${names.join("; ")}.` : `Marks come from ${names[0]}.`,
      subPattern: forms
        .slice(0, forms[1] && forms[1][1] >= 0.25 ? 2 : 1)
        .map(([f]) => f.replace("-mark", "-mk"))
        .join(" + "),
      conceptWeightage: Object.fromEntries(subs.map(([n], i) => [n, pct[i]])),
      evidence: {
        avgMarks10y: r2(avg.get(c.key)!),
        perYear: { "2022": null, ...Object.fromEntries(papers.map((p, i) => [String(p.year), r2(marks[i])])) },
        term2_2022_of40: term2.ch.has(c.key) ? r2((term2.ch.get(c.key)! * TERM2_MARKS) / term2.total) : null,
        papersWith5PlusMarksPct: Math.round((marks.filter((m) => m >= 5).length / marks.length) * 100),
        singlePaperRange: [r1(lo), r1(hi)],
        formsPerPaper: Object.fromEntries(forms),
        confidence: lo > 0 && !volatile ? "high" : "medium",
      },
    };
  }
  return {
    source: "scripts/c12amath/buildExamTrends.ts from the Applied Maths bank's main board rows, 2022-2026, one set a year, in-syllabus marks scaled to 80 (2022 Term II to 40)",
    examYears: ["2022", ...YEARS.map(String)],
    topics,
  };
}

const here = dirname(fileURLToPath(import.meta.url));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(join(here, "../../src/lib/testSeriesC12/c12AmathTopicTrends.json"), JSON.stringify(buildAmathTrends(), null, 1) + "\n");
  console.log("wrote c12AmathTopicTrends.json");
}
