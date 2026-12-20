// src/components/testAnalysis/mistakeNotebookReport.ts
//
// MISTAKE-NOTEBOOK-PDF-1 — the Mistake notebook as a PDF REPORT: the pure model the print doc renders. Loaded on the tap only
// (through mistakeNotebookPdf.ts), never in a page's first load.
//
// ★ REAL DATA ONLY (CLAUDE.md §5). Every number is read off the notebook's own rows (the analysed, already-graded questions) and
//   the student's stored grade of each question; sums are sums of those. Nothing is re-graded, re-typed or estimated. A loss whose
//   reason the grader did not record stays "Reason not recorded" — never assigned to a group.
// ★ MI GROUPS (§13, MI-FIX-1): conceptual = KNOWLEDGE GAP (the only weakness); calculation + silly = CARELESS; presentation =
//   EXAM TECHNIQUE; plus the honest fourth line, reason not recorded. Not attempted is never a mistake: a question left unanswered
//   is not an entry, and marks of parts left unanswered are named apart, outside the four groups.
// ★ PURE: no React, no storage, no clock (`now` is passed in).

import type { WorksheetQuestionGrade } from "../../ai/aiClient";
import {
  effectiveTypeCounts,
  isStoredMistakeType,
  MISTAKE_TYPE_LABEL,
  mistakeGroupByKey,
  mistakeGroupOf,
  type MistakeGroupKey,
  marksLostToWork,
  questionMarksLost,
  roundMarks,
  STORED_MISTAKE_TYPES,
  type StoredMistakeType,
} from "../../lib/mistakeDisplay";
import { c12WeakestChapters, type C12AnalysedQuestion } from "./c12AnalysisModel";
import { missLabel, notebookEntries, weakestChapters, type AnalysedQuestion } from "./testAnalysisModel";
import { notebookGradeKey, type NotebookPdfSource } from "./notebookPdfSource";

export type ReportGroupKey = "knowledge" | "careless" | "technique" | "untyped";

const NOTES: Record<ReportGroupKey, string> = {
  knowledge: "Concept not yet understood: the only kind that makes a chapter weak",
  careless: "Slips in work you know: you know the method",
  technique: "CBSE format: units, labels, steps, state symbols",
  untyped: "The examiner did not record why these marks were lost",
};
const groupDef = (key: MistakeGroupKey) => mistakeGroupByKey(key);

/** The four lines of the MI summary, in display order (§13): the three Mistake Intelligence groups of lib/mistakeDisplay (the one
 *  owner of the grouping), then the honest fourth line. */
export const REPORT_GROUPS: ReadonlyArray<{ key: ReportGroupKey; label: string; note: string; types: readonly StoredMistakeType[] }> = [
  ...(["knowledge", "careless", "technique"] as const).map((k) => ({ key: k, label: groupDef(k).label, note: NOTES[k], types: groupDef(k).types })),
  { key: "untyped", label: "Reason not recorded", note: NOTES.untyped, types: [] },
];

/** A stored type's report group: read off lib/mistakeDisplay's MISTAKE_GROUPS, never a second table. */
const groupKeyOf = (t: StoredMistakeType): ReportGroupKey => (mistakeGroupOf(t)?.key ?? "untyped") as ReportGroupKey;

/** Bank content of a Class 10 row (loaded on the tap): the question and its stored solution. */
export interface BankContent {
  questionText?: string | null;
  solutionSteps?: readonly string[] | null;
  finalAnswer?: string | null;
}

export interface ReportEntryType {
  type: StoredMistakeType;
  label: string;
  /** null = the grader named the type but did not split the marks by type. */
  marks: number | null;
}

export interface ReportModelStep {
  text: string;
  /** The step's marks when the stored solution carries them (the server's step-marked solution). */
  marks: number | null;
}

export interface ReportEntry {
  key: string;
  subject: string;
  paperKey: string;
  paperTitle: string;
  qNumber: number;
  chapterLabel: string | null;
  subtopic: string | null;
  awarded: number;
  total: number;
  lost: number;
  /** "Wrong" / "Part marks". */
  missLabel: string;
  types: ReportEntryType[];
  /** Marks per group for this question (sum = lost - leftBlank). */
  byGroup: Record<ReportGroupKey, number>;
  /** Marks of PARTS of this question left unanswered: not a mistake. */
  leftBlank: number;
  question: string | null;
  model: { steps: ReportModelStep[]; finalAnswer: string | null; from: "graded" | "bank" } | null;
}

export interface ReportPaper {
  key: string;
  title: string;
  kind: string;
  date: string | null;
  awarded: number;
  total: number;
  /** Lost-marks questions of this paper in the notebook. */
  mistakes: number;
}

export interface ReportGroupRow {
  key: ReportGroupKey;
  label: string;
  note: string;
  marks: number;
  questions: number;
}

export interface NotebookReport {
  classLevel: "10" | "12";
  productLabel: string;
  madeOn: string;
  /** First and last graded date among the papers, or null when none carries a date. */
  dateFrom: string | null;
  dateTo: string | null;
  papers: ReportPaper[];
  groups: ReportGroupRow[];
  /** Marks lost on the notebook's questions (sum over entries). */
  totalLost: number;
  leftBlankMarks: number;
  /** Questions wholly left unanswered across the papers: never in the notebook. */
  notAttemptedQuestions: number;
  weakest: Array<{ label: string; line: string }>;
  weakestRule: string;
  entries: ReportEntry[];
}

/** "2", "2.5", "0.25": marks exactly as stored (on the CBSE half grid), never rounded to a number the data does not hold. */
export function fmtMarks(n: number): string {
  return String(roundMarks(n));
}

const IST_DATE = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

/** A real graded time, else null (the paper on screen is keyed MAX_SAFE_INTEGER = "now"; 0 = unknown). */
function realTime(ms: number, now: number): number | null {
  if (ms === Number.MAX_SAFE_INTEGER) return now;
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}

function dateOf(ms: number | null): string | null {
  return ms === null ? null : IST_DATE.format(new Date(ms));
}

function kindOf(row: AnalysedQuestion, classLevel: "10" | "12"): string {
  if (row.surface === "chapter-test") return "Chapter Test";
  return classLevel === "12" ? "Full-Length Paper" : "Full Mock";
}

const zeroGroups = (): Record<ReportGroupKey, number> => ({ knowledge: 0, careless: 0, technique: 0, untyped: 0 });

/**
 * One lost-marks question's marks by MI group, read off its stored grade:
 *   - a grade with per-type marks (v2): those marks exactly (conceptual / calculation+silly / presentation / not recorded); parts
 *     left unanswered are named apart;
 *   - a count-only grade: the marks lost to the work go to the ONE group its named types belong to; named types of more than one
 *     group (or none) = "reason not recorded" (the marks were never split, so they are not split here);
 *   - no stored grade: "reason not recorded".
 */
export function entryLoss(row: AnalysedQuestion, grade: WorksheetQuestionGrade | null | undefined): {
  byGroup: Record<ReportGroupKey, number>;
  types: ReportEntryType[];
  leftBlank: number;
} {
  const lost = roundMarks(Math.max(0, row.total - row.awarded));
  const byGroup = zeroGroups();
  const types: ReportEntryType[] = [];
  const m = grade ? questionMarksLost(grade) : null;
  if (m) {
    for (const t of STORED_MISTAKE_TYPES) {
      if (m[t] > 0) {
        byGroup[groupKeyOf(t)] = roundMarks(byGroup[groupKeyOf(t)] + m[t]);
        types.push({ type: t, label: MISTAKE_TYPE_LABEL[t], marks: roundMarks(m[t]) });
      }
    }
    byGroup.untyped = roundMarks(m.untyped);
    return { byGroup, types, leftBlank: roundMarks(m.unattempted) };
  }
  if (!grade) {
    byGroup.untyped = lost;
    return { byGroup, types, leftBlank: 0 };
  }
  const work = roundMarks(marksLostToWork(grade));
  const counts = effectiveTypeCounts(grade);
  const named = STORED_MISTAKE_TYPES.filter((t) => isStoredMistakeType(t) && counts[t] > 0);
  const groups = new Set(named.map((t) => groupKeyOf(t)));
  if (groups.size === 1) {
    const g = [...groups][0];
    byGroup[g] = work;
    if (named.length === 1) types.push({ type: named[0], label: MISTAKE_TYPE_LABEL[named[0]], marks: work });
    else for (const t of named) types.push({ type: t, label: MISTAKE_TYPE_LABEL[t], marks: null });
  } else {
    byGroup.untyped = work;
    for (const t of named) types.push({ type: t, label: MISTAKE_TYPE_LABEL[t], marks: null });
  }
  return { byGroup, types, leftBlank: roundMarks(Math.max(0, lost - work)) };
}

const isC12Row = (r: AnalysedQuestion): r is C12AnalysedQuestion => Array.isArray((r as Partial<C12AnalysedQuestion>).bankSteps);

/** The model answer the notebook already holds: the grade's step-marked solution, else the bank row's own steps. */
function modelOf(row: AnalysedQuestion, grade: WorksheetQuestionGrade | null | undefined, bank: BankContent | null): ReportEntry["model"] {
  const sol = (isC12Row(row) ? row.modelSolution : null) ?? grade?.modelSolution ?? null;
  if (sol && Array.isArray(sol.steps) && sol.steps.length > 0) {
    return {
      from: "graded",
      finalAnswer: null,
      steps: sol.steps.map((s) => ({
        text: [s.description, s.working].map((x) => String(x ?? "").trim()).filter(Boolean).join(": "),
        marks: typeof s.marks === "number" && Number.isFinite(s.marks) ? roundMarks(s.marks) : null,
      })),
    };
  }
  const steps = isC12Row(row) ? row.bankSteps : (bank?.solutionSteps ?? []).map(String);
  const finalAnswer = isC12Row(row) ? row.finalAnswer : bank?.finalAnswer != null ? String(bank.finalAnswer) : null;
  const kept = steps.map((s) => s.trim()).filter(Boolean);
  if (kept.length === 0 && !finalAnswer) return null;
  return { from: "bank", finalAnswer: finalAnswer && finalAnswer.trim() ? finalAnswer : null, steps: kept.map((text) => ({ text, marks: null })) };
}

export function buildNotebookReport(args: {
  rows: readonly AnalysedQuestion[];
  source: NotebookPdfSource;
  /** Class 10: bank content by question id (loaded on the tap). */
  bank?: ReadonlyMap<string, BankContent> | null;
  now: number;
}): NotebookReport {
  const { rows, source, now } = args;
  const classLevel = source.classLevel;
  const gradeOf = (r: AnalysedQuestion) => source.grades.get(notebookGradeKey(r.worksheetId, r.gradedAt, r.qNumber)) ?? null;
  const paperKey = (r: AnalysedQuestion) => `${r.worksheetId}|${r.gradedAt}`;

  const listed = notebookEntries(rows, { subject: "all", chapter: "all" });
  const entries: ReportEntry[] = listed.map((r) => {
    const grade = gradeOf(r);
    const loss = entryLoss(r, grade);
    const bank = !isC12Row(r) && r.id ? args.bank?.get(r.id) ?? null : null;
    const question = isC12Row(r) ? r.questionText : bank?.questionText ? String(bank.questionText) : null;
    return {
      key: `${paperKey(r)}|${r.qNumber}`,
      subject: String(r.subject),
      paperKey: paperKey(r),
      paperTitle: r.testTitle,
      qNumber: r.qNumber,
      chapterLabel: r.chapterLabel,
      subtopic: r.subtopic,
      awarded: roundMarks(r.awarded),
      total: roundMarks(r.total),
      lost: roundMarks(r.total - r.awarded),
      missLabel: r.miss ? missLabel(r.miss) : "",
      types: loss.types,
      byGroup: loss.byGroup,
      leftBlank: loss.leftBlank,
      question: question && question.trim() ? question : null,
      model: modelOf(r, grade, bank),
    };
  });

  // papers sat: every paper the rows come from, its graded marks (sum of its graded questions), newest first
  const byPaper = new Map<string, ReportPaper & { at: number | null; sort: number }>();
  for (const r of rows) {
    const k = paperKey(r);
    const at = realTime(r.gradedAt, now);
    const p = byPaper.get(k) ?? { key: k, title: r.testTitle, kind: kindOf(r, classLevel), date: dateOf(at), awarded: 0, total: 0, mistakes: 0, at, sort: r.gradedAt };
    p.awarded = roundMarks(p.awarded + r.awarded);
    p.total = roundMarks(p.total + r.total);
    byPaper.set(k, p);
  }
  for (const e of entries) {
    const p = byPaper.get(e.paperKey);
    if (p) p.mistakes += 1;
  }
  const paperList = [...byPaper.values()].sort((a, b) => b.sort - a.sort || a.title.localeCompare(b.title));
  const times = paperList.map((p) => p.at).filter((t): t is number => t !== null);
  const papers: ReportPaper[] = paperList.map(({ key, title, kind, date, awarded, total, mistakes }) => ({ key, title, kind, date, awarded, total, mistakes }));

  const groups: ReportGroupRow[] = REPORT_GROUPS.map((g) => {
    const hit = entries.filter((e) => e.byGroup[g.key] > 0);
    return { key: g.key, label: g.label, note: g.note, marks: roundMarks(hit.reduce((s, e) => s + e.byGroup[g.key], 0)), questions: hit.length };
  });

  let weakest: NotebookReport["weakest"];
  let weakestRule: string;
  if (classLevel === "12" && source.c12Product) {
    const c12rows = rows.filter(isC12Row);
    weakest = c12WeakestChapters(source.c12Product, c12rows, c12rows.map((r) => r.worksheetId)).map((w) => ({
      label: w.label,
      line: `${fmtMarks(w.knowledgeMarks)} marks lost to knowledge gaps · ${w.pct}% (${fmtMarks(w.awarded)}/${fmtMarks(w.total)})`,
    }));
    weakestRule = "Ranked by marks lost to knowledge gaps. Careless slips and exam-technique marks never make a chapter weak.";
  } else {
    weakest = weakestChapters(rows).map((w) => ({
      label: `${w.label} (${w.subject})`,
      line: `${w.pct}% (${fmtMarks(w.awarded)}/${fmtMarks(w.total)}) on attempted questions`,
    }));
    weakestRule = "Lowest score on attempted questions, as on your results page. Questions you did not attempt are not counted.";
  }

  return {
    classLevel,
    productLabel: source.productLabel,
    madeOn: IST_DATE.format(new Date(now)),
    dateFrom: times.length ? IST_DATE.format(new Date(Math.min(...times))) : null,
    dateTo: times.length ? IST_DATE.format(new Date(Math.max(...times))) : null,
    papers,
    groups,
    totalLost: roundMarks(entries.reduce((s, e) => s + e.lost, 0)),
    leftBlankMarks: roundMarks(entries.reduce((s, e) => s + e.leftBlank, 0)),
    notAttemptedQuestions: rows.filter((r) => r.miss === "not-attempted").length,
    weakest,
    weakestRule,
    entries,
  };
}

/** The saved file's name: lazytopper-mistake-notebook-class-10-2026-12-20.pdf (IST date of the download). */
export function notebookPdfFilename(classLevel: "10" | "12", now: number, productSlug?: string): string {
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
  return `lazytopper-mistake-notebook-class-${classLevel}${productSlug ? `-${productSlug}` : ""}-${iso}.pdf`;
}
