/**
 * PHYS-LAUNCH-1 - builds the Class 12 Physics (042) Exam Trends data and the "Asked in" / "Important for 2027" chip tags
 * from the committed Physics bank. EVERY number is computed here; nothing is typed or estimated.
 *
 *   npx tsx scripts/c12phys/buildExamTrends.ts           # writes the two files below
 *   (src/lib/testSeriesC12/physicsTrends.test.ts re-derives both and fails if the committed files differ)
 *
 * Outputs
 *   src/lib/testSeriesC12/c12PhysTopicTrends.json     the Exam Trends page (same shape as c12ChemTopicTrends.json)
 *   src/lib/testSeriesC12/trendTags/physics.json      per-question chips (same shape as trendTags/chemistry.json)
 *
 * METHOD (follows the Chemistry page; every choice is stated so it can be checked)
 *   * A "paper" is one CBSE main board paper (compartment papers are not board exams and are not counted). A question printed in
 *     several sets is ONE bank row whose `alsoIn` names the other papers, so only the FIRST set of each series is complete in the
 *     bank (2023 55/1/1 = 70 marks, 55/1/2 = 17): papers used are 55/n/1 (2019 onwards) and 55/1 (2018, one set). 37 papers.
 *   * A question with internal choice (rows 25A / 25B, 31(a) / 31(b), 22 / 22 OR: every row sharing a question number in a paper) counts as the MEAN of its alternatives: each alternative carries 1/n.
 *   * The bank holds in-syllabus rows only (out-of-2026-27 questions are in EXCLUDED_ROWS.md), so a paper's in-syllabus marks are
 *     scaled to the 70-mark theory paper, exactly as the Chemistry page does ("syllabus-adjusted"). 2022 was a 35-mark Term II paper
 *     on part of the syllabus: it is scaled to 35, shown beside the others and kept out of every average and range.
 *   * 8 board exams: 2018, 2019, 2020, 2022, 2023, 2024, 2025, 2026 (no exam in 2021). A year's figure is the mean over its papers.
 *   * avgMarks = recency-weighted mean of the year figures (linear weights 1..7 by exam order over the 7 full-paper exams), as the
 *     Maths page does.
 *   * weightagePercent = the chapter's avgMarks scaled INSIDE its unit band to the marks CBSE prints for that band
 *     (curriculum/class12Physics.ts units: I-II 16, III-IV 17, V-VI 18, VII-VIII 12, IX 7), over 70. CBSE prints marks per band only,
 *     so a chapter figure is an estimate from real papers, never a CBSE figure (same rule as Class 10 and Class 12 Maths).
 *   * tier from the chapter's expected marks (weightagePercent x 70): >= 6 Must-crack, >= 4 High-ROI, else Good-to-do. 6 and 4 are
 *     1.2x and 0.8x of the 5-mark average chapter (70 / 14 chapters).
 *   * singlePaperRange / volatile / forms / conceptWeightage use the CURRENT paper pattern: the 21 papers of 2023-2026.
 *     volatile = single papers span >= 8 marks, or the coefficient of variation is >= 0.35 (the Maths page's rule).
 *   * confidence: "high" when the chapter carries marks in at least 6 of the 7 full-paper exams, else "medium".
 *   * No competency-based share is claimed, and nothing here predicts the 2027 paper.
 *
 * CHIPS (the Chemistry chips' code path: lib/testSeriesC12/c12TrendTags)
 *   * askedIn: the board / compartment / SQP papers this exact question was printed in (own source + alsoIn), oldest first:
 *     "2023", "Comptt 2024", "SQP 2026-27".
 *   * "Important for 2027" (a row with an askedIn entry), by one of two stated rules:
 *       R1  this exact question was printed in board or compartment papers of two or more exam years from 2023 on;
 *       R2  its sub-topic is in the top 10% of all sub-topics by expected marks (chapter expected marks x the sub-topic's share) and
 *           was set in the SQP 2025-26 or 2026-27.
 *     The Chemistry data also carries a "Same type asked in" rule from the trends lane's question-similarity matching; that matcher is
 *     not in the repo, so Physics has no such rule (a question is never tagged on a guess).
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { CLASS12_PHYSICS } from "../../src/curriculum/class12Physics";
import { class12PhysicsBank } from "../../src/data/questionBanks/class12/physics/index";

type Row = {
  id: string;
  topicKey: string;
  subtopic: string;
  marks: number;
  sourcePaper?: string;
  alsoIn?: string[];
};

const PAPER_RE = /^CBSE (Board|Compartment) (\d{4}) \u00b7 ([\w/]+) \u00b7 Q(\d+)/;
const SQP_RE = /^CBSE Sample Question Paper (\d{4}-\d{2}) \u00b7/;
const FULL_PAPER_MARKS = 70;
const TERM2_MARKS = 35;
const CURRENT_PATTERN_FROM = 2023;

export interface PhysTrendsBuild {
  trends: Record<string, unknown>;
  tags: { source: string; rows: Record<string, [string[]] | [string[], string]> };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;
const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

/** The papers a row was printed in: own source first, then alsoIn. */
function refsOf(r: Row): string[] {
  return [r.sourcePaper, ...(r.alsoIn ?? [])].filter((x): x is string => typeof x === "string");
}

/** Largest-remainder rounding of shares (summing to 1) to integers summing to 100. */
function toPercents(shares: number[]): number[] {
  const raw = shares.map((s) => s * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((s, x) => s + x, 0);
  const order = raw.map((v, i) => ({ i, f: v - Math.floor(v) })).sort((a, b) => b.f - a.f || a.i - b.i);
  for (let k = 0; left > 0 && k < order.length; k++, left--) out[order[k].i] += 1;
  return out;
}

function formLabel(marks: number): string {
  return marks === 1 ? "1-mark MCQ" : marks === 2 ? "2-mark SA" : marks === 3 ? "3-mark SA" : marks === 4 ? "4-mark case study" : "5-mark LA";
}

export function buildPhysicsTrends(rows: readonly Row[] = class12PhysicsBank as unknown as Row[]): PhysTrendsBuild {
  const chapters = CLASS12_PHYSICS.chapters;
  const units = new Map(CLASS12_PHYSICS.units.map((u) => [u.unit, u]));
  const chapterOf = new Map(chapters.map((c) => [c.key, c]));

  // ---- 1. papers: per (year, code): question number -> the entries (alternatives share a number)
  type Entry = { id: string; chapter: string; sub: string; marks: number };
  const papers = new Map<string, { year: number; code: string; qs: Map<string, Entry[]> }>();
  for (const r of rows) {
    for (const ref of refsOf(r)) {
      const m = PAPER_RE.exec(ref);
      if (!m || m[1] !== "Board") continue;
      const year = Number(m[2]);
      const code = m[3];
      const parts = code.split("/");
      // first set of each series only (2018 prints a single series: 55/1)
      const first = parts.length === 3 ? parts[2] === "1" : code === "55/1";
      if (!first) continue;
      const key = `${year} ${code}`;
      let p = papers.get(key);
      if (!p) papers.set(key, (p = { year, code, qs: new Map() }));
      const list = p.qs.get(m[4]) ?? [];
      if (!list.some((e) => e.id === r.id)) list.push({ id: r.id, chapter: r.topicKey, sub: r.subtopic, marks: r.marks });
      p.qs.set(m[4], list);
    }
  }
  const paperList = [...papers.values()].sort((a, b) => a.year - b.year || a.code.localeCompare(b.code));

  // ---- 2. per paper: chapter marks (unscaled and scaled), sub-topic marks, forms
  interface PaperStat {
    year: number;
    inSyllabus: number;
    scale: number;
    ch: Map<string, number>;
    sub: Map<string, number>;
    forms: Map<string, Map<string, number>>;
  }
  const stats: PaperStat[] = paperList.map((p) => {
    const ch = new Map<string, number>();
    const sub = new Map<string, number>();
    const forms = new Map<string, Map<string, number>>();
    let total = 0;
    for (const list of p.qs.values()) {
      // Every row sharing a base question number within one paper is an internal-choice alternative ("Q25A", "Q31(a)", "Q22 OR").
      const w = 1 / list.length;
      for (const e of list) {
        const marks = e.marks * w;
        total += marks;
        ch.set(e.chapter, (ch.get(e.chapter) ?? 0) + marks);
        const sk = `${e.chapter}\u0000${e.sub}`;
        sub.set(sk, (sub.get(sk) ?? 0) + marks);
        const fm = forms.get(e.chapter) ?? new Map<string, number>();
        fm.set(formLabel(e.marks), (fm.get(formLabel(e.marks)) ?? 0) + w);
        forms.set(e.chapter, fm);
      }
    }
    const target = p.year === 2022 ? TERM2_MARKS : FULL_PAPER_MARKS;
    return { year: p.year, inSyllabus: total, scale: total > 0 ? target / total : 0, ch, sub, forms };
  });

  const examYears = [...new Set(stats.map((s) => s.year))].sort((a, b) => a - b);
  const fullYears = examYears.filter((y) => y !== 2022);
  const yearWeight = new Map(fullYears.map((y, i) => [y, i + 1]));
  const current = stats.filter((s) => s.year >= CURRENT_PATTERN_FROM);
  const fullPapers = stats.filter((s) => s.year !== 2022);

  const scaled = (s: PaperStat, c: string) => (s.ch.get(c) ?? 0) * s.scale;
  const yearMean = (c: string, y: number) => mean(stats.filter((s) => s.year === y).map((s) => scaled(s, c)));

  // ---- 3. per-chapter figures
  const avg = new Map<string, number>();
  for (const c of chapters) {
    let num = 0;
    let den = 0;
    for (const y of fullYears) {
      const w = yearWeight.get(y)!;
      num += w * yearMean(c.key, y);
      den += w;
    }
    avg.set(c.key, num / den);
  }
  const bandSum = new Map<string, number>();
  for (const c of chapters) bandSum.set(c.unit, (bandSum.get(c.unit) ?? 0) + avg.get(c.key)!);

  const weightage = new Map<string, number>();
  for (const c of chapters) weightage.set(c.key, ((units.get(c.unit)!.marks * avg.get(c.key)! / bandSum.get(c.unit)!) / FULL_PAPER_MARKS) * 100);

  // sub-topic expected marks (chapter expected marks x share of the sub-topic in the current pattern)
  const subShare = new Map<string, Map<string, number>>();
  const topics: Record<string, unknown> = {};
  for (const c of chapters) {
    const curSub = new Map<string, number>();
    for (const s of current) for (const [k, v] of s.sub) if (k.startsWith(`${c.key}\u0000`)) curSub.set(k.slice(c.key.length + 1), (curSub.get(k.slice(c.key.length + 1)) ?? 0) + v);
    const order = new Map(c.syllabus.in.map((t, i) => [t, i]));
    const ranked = [...curSub].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1] || (order.get(a[0]) ?? 99) - (order.get(b[0]) ?? 99));
    const totalSub = ranked.reduce((s, [, v]) => s + v, 0);
    const pct = toPercents(ranked.map(([, v]) => v / totalSub));
    const conceptWeightage: Record<string, number> = {};
    ranked.forEach(([name], i) => {
      conceptWeightage[name] = pct[i];
    });
    subShare.set(c.key, new Map(ranked.map(([name, v]) => [name, v / totalSub])));

    const perYear: Record<string, number | null> = {};
    for (const y of examYears) {
      if (y === 2022) {
        perYear[String(y)] = null;
        continue;
      }
      perYear[String(y)] = r2(yearMean(c.key, y));
    }
    const t2 = stats.filter((s) => s.year === 2022);
    const term2 = t2.length ? mean(t2.map((s) => scaled(s, c.key))) : 0;

    const curMarks = current.map((s) => scaled(s, c.key));
    const lo = Math.min(...curMarks);
    const hi = Math.max(...curMarks);
    const mu = mean(curMarks);
    const sd = Math.sqrt(mean(curMarks.map((x) => (x - mu) ** 2)));
    const volatile = hi - lo >= 8 || (mu > 0 && sd / mu >= 0.35);

    const forms = new Map<string, number>();
    for (const s of current) for (const [f, n] of s.forms.get(c.key) ?? []) forms.set(f, (forms.get(f) ?? 0) + n);
    const formsPerPaper: Record<string, number> = {};
    [...forms].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).forEach(([f, n]) => (formsPerPaper[f] = r2(n / current.length)));
    const formKeys = Object.keys(formsPerPaper);
    const summary =
      formKeys.length === 0
        ? "No question from this chapter in the 2023-26 board papers."
        : `In the current paper pattern (2023-26 board papers), a paper has on average ${formKeys
            .slice(0, 5)
            .map((f) => `${formsPerPaper[f].toFixed(2).replace(/0$/, "")} \u00d7 ${f}`)
            .join(", ")}.`;
    const subPattern = formKeys
      .slice(0, formsPerPaper[formKeys[1]] >= 0.25 ? 2 : 1)
      .map((f) => f.replace("-mark", "-mk"))
      .join(" + ");
    const top3 = Object.keys(conceptWeightage).slice(0, 3);

    const yearsWithMarks = fullYears.filter((y) => yearMean(c.key, y) > 0).length;
    const e = weightage.get(c.key)! * 0.7;
    topics[c.key.replace(/^c12-phys-/, "")] = {
      topicKey: c.key,
      name: c.title,
      unit: c.unit,
      unitName: units.get(c.unit)!.name,
      cbseMarks: units.get(c.unit)!.marks,
      weightagePercent: r2(weightage.get(c.key)!),
      tier: e >= 6 ? "must-crack" : e >= 4 ? "high-roi" : "good-to-do",
      volatile,
      summary,
      description: top3.length ? `Most marks come from ${top3.join("; ")}.` : "No sub-topic data in the 2023-26 board papers.",
      subPattern,
      conceptWeightage,
      evidence: {
        avgMarks10y: r2(avg.get(c.key)!),
        perYear,
        term2_2022_of35: term2 > 0 ? r2(term2) : null,
        papersWith5PlusMarksPct: Math.round((fullPapers.filter((s) => scaled(s, c.key) >= 5).length / fullPapers.length) * 100),
        singlePaperRange: [r1(lo), r1(hi)],
        formsPerPaper,
        confidence: yearsWithMarks >= 6 ? "high" : "medium",
      },
    };
  }

  // ---- 4. chips
  const subExpected: Array<{ chapter: string; sub: string; mk: number }> = [];
  for (const c of chapters) for (const [name, share] of subShare.get(c.key)!) subExpected.push({ chapter: c.key, sub: name, mk: weightage.get(c.key)! * 0.7 * share });
  subExpected.sort((a, b) => b.mk - a.mk || a.sub.localeCompare(b.sub));
  const topN = Math.ceil(subExpected.length * 0.1);
  const topSubs = new Map(subExpected.slice(0, topN).map((s) => [`${s.chapter}\u0000${s.sub}`, s.mk]));

  // sub-topic -> the SQP sessions (2025-26, 2026-27) that set it
  const sqpOf = new Map<string, Set<string>>();
  for (const r of rows) {
    for (const ref of refsOf(r)) {
      const m = SQP_RE.exec(ref);
      if (m && (m[1] === "2025-26" || m[1] === "2026-27")) {
        const k = `${r.topicKey}\u0000${r.subtopic}`;
        (sqpOf.get(k) ?? sqpOf.set(k, new Set()).get(k)!).add(m[1]);
      }
    }
  }

  const tagRows: Record<string, [string[]] | [string[], string]> = {};
  for (const r of rows) {
    const labels = new Map<string, { sortKey: number; label: string }>();
    const boardYears = new Map<number, string>();
    for (const ref of refsOf(r)) {
      let m = PAPER_RE.exec(ref);
      if (m) {
        const y = Number(m[2]);
        const comptt = m[1] === "Compartment";
        const label = comptt ? `Comptt ${y}` : String(y);
        labels.set(label, { sortKey: y * 10 + (comptt ? 1 : 0), label });
        if (y >= CURRENT_PATTERN_FROM) boardYears.set(y * 10 + (comptt ? 1 : 0), label);
        continue;
      }
      m = SQP_RE.exec(ref);
      if (m) {
        const label = `SQP ${m[1]}`;
        labels.set(label, { sortKey: Number(m[1].slice(0, 4)) * 10 + 2, label });
      }
    }
    if (labels.size === 0) continue;
    const askedIn = [...labels.values()].sort((a, b) => a.sortKey - b.sortKey).map((x) => x.label);
    const years = new Set([...boardYears.keys()].map((k) => Math.floor(k / 10)));
    let reason: string | null = null;
    if (years.size >= 2) {
      reason = `This question asked in ${[...boardYears.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(" \u00b7 ")} board papers`;
    } else {
      const k = `${r.topicKey}\u0000${r.subtopic}`;
      const sqp = sqpOf.get(k);
      if (topSubs.has(k) && sqp && sqp.size > 0) {
        reason = `Top-10% sub-topic (${r.subtopic}, ~${r2(topSubs.get(k)!)} mk expected) and in SQP ${[...sqp].sort().join(" & ")}`;
      }
    }
    tagRows[r.id] = reason ? [askedIn, reason] : [askedIn];
  }
  void chapterOf;

  return {
    trends: {
      source:
        "scripts/c12phys/buildExamTrends.ts from the Physics bank's board rows: papers=" +
        stats.length +
        ", first set of each series, in-syllabus marks scaled to 70 (2022 Term II to 35)",
      examYears: examYears.map(String),
      papersPerYear: Object.fromEntries(examYears.map((y) => [String(y), stats.filter((s) => s.year === y).length])),
      topics,
    },
    tags: { source: "scripts/c12phys/buildExamTrends.ts (the bank's own source + alsoIn papers; rules R1 / R2 in that file)", rows: tagRows },
  };
}

const here = dirname(fileURLToPath(import.meta.url));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = buildPhysicsTrends();
  const lib = join(here, "../../src/lib/testSeriesC12");
  writeFileSync(join(lib, "c12PhysTopicTrends.json"), JSON.stringify(out.trends, null, 1) + "\n");
  writeFileSync(join(lib, "trendTags/physics.json"), JSON.stringify(out.tags) + "\n");
  console.log("wrote c12PhysTopicTrends.json and trendTags/physics.json");
}
