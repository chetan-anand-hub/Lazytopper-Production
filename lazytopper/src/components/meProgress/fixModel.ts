// src/components/meProgress/fixModel.ts
//
// ME-PROGRESS-3 - the PURE derivations behind "Fix these first" (concepts), "Easy marks" (the exact questions to re-do) and
// "Left blank". Nothing here grades, counts a new rule or invents a line:
//   - a concept is named ONLY by the ONE weak-area rule (services/weakMarks via meWeakConceptRowsFrom): open conceptual marks.
//     Careless, exam-technique and not-attempted marks never make a concept weak.
//   - the "last mistake" line comes from the newest live mistake-log entry of that CHAPTER that lost conceptual marks, and only
//     when the record carries what the line needs; absent otherwise.
//   - "Re-do these" serves the EXACT bank questions the student slipped on (the entries' questionIds that resolve in the bank,
//     via planMistakeRetry); a chapter with none resolvable falls back to the concept at the exact numeric marks, never a coarse bucket.
import { buildDesktopConceptPracticePath, withQuery, type DesktopRouteContext, type DesktopSubject } from "../../lib/desktop/navigation";
import { desktopTopicForWeakAreaKey } from "../../lib/desktop/topics";
import type { StudyReadModel } from "../../services/progressReadModel";
import { weakAreasFromModel } from "../../services/weakAreas";
import { weakMarksOf } from "../../services/weakMarks";
import type { MiCardSummary } from "../../lib/mi/miCardSummary";
import { boardChapterKey, mistakeLossByGroup } from "../../services/progressReadModel";
import { meWeakConceptRowsFrom } from "../../services/meHomeSummary";
import { planMistakeRetry, type PaperQuestionLookup } from "../../services/mistakeRetry";
import { summarizeCareless } from "../../services/mistakeInsightsService";
import type { MistakeLogEntry } from "../../services/mistakeLogService";
import type { ConceptRung } from "../../services/progressStore";
import { buildTutorPath } from "../../pages/tutor/tutorPath";

const round1 = (n: number): number => Math.round(n * 10) / 10;

export interface FixConcept {
  key: string;
  /** The concept's full name, as Exam Trends names it. */
  label: string;
  chapterKey: string | null;
  chapterLabel: string;
  slug: string | null;
  /** Open conceptual marks (the ONE weak rule). */
  marks: number;
  /** "Last mistake in this chapter: Full Mock Q29 · 10 Dec", or null when the record does not carry it. */
  last: string | null;
  /** Marks of this gap a later fully-correct answer already won back (0 / absent = none). */
  wonBack?: number;
  /** The weakest concepts named inside this weak area (the ONE weak rule), for the row's detail line. */
  concepts?: string[];
}

const SURFACE_OF_PREFIX: Record<string, string> = {
  ws: "Worksheet",
  ct: "Chapter Test",
  fm: "Full Mock",
  ci: "Answer Checker",
};

const shortDate = (iso: string): string | null => {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
};

/** "Full Mock Q29 · 10 Dec" from an entry's own question id and timestamp; null when it names neither. */
export function lastMistakeLine(entry: MistakeLogEntry | undefined): string | null {
  if (!entry) return null;
  const qid = String(entry.questionId ?? "").trim();
  const m = /^(ws|ct|fm|ci):.+:q(\d+)(?:#\d+)?$/.exec(qid);
  const where = m ? `${SURFACE_OF_PREFIX[m[1]]} Q${m[2]}` : qid ? "Quick Practice" : null;
  const when = shortDate(entry.timestamp);
  if (!where && !when) return null;
  return `Last mistake in this chapter: ${[where, when].filter(Boolean).join(" · ")}`;
}

/** The weak concept rows (conceptual marks only), biggest first, each with its chapter and last-mistake line. */
export function fixConceptsFrom(
  concepts: readonly ConceptRung[],
  paper: DesktopSubject,
  byChapter: Record<string, MistakeLogEntry[]>,
): FixConcept[] {
  const examOnly = concepts.filter((c) => c.examConcept !== false);
  const out: FixConcept[] = [];
  for (const row of meWeakConceptRowsFrom(examOnly)) {
    const chapterKey = row.chapter ? boardChapterKey(row.chapter) || null : null;
    const meta = chapterKey ? desktopTopicForWeakAreaKey(chapterKey) : undefined;
    if (meta?.subject && meta.subject !== paper) continue;
    const entries = chapterKey ? byChapter[chapterKey] ?? [] : [];
    const newest = entries.find((e) => mistakeLossByGroup([e]).knowledge > 0);
    out.push({
      key: row.key,
      label: row.label,
      chapterKey,
      chapterLabel: meta?.name ?? "",
      slug: meta?.slug ?? null,
      marks: row.lost,
      last: lastMistakeLine(newest),
    });
  }
  return out;
}

/** The tutor entry for a Progress row. Rows are CHAPTER-level: `concept` is passed ONLY when the row names a real weakest concept
 *  (the first of `concepts`); otherwise `scope=chapter` and no concept, so the tutor opens on the chapter - never on the chapter
 *  name posing as a concept. */
export function tutorPathForConcept(paper: DesktopSubject, c: Pick<FixConcept, "slug" | "label" | "concepts">, ctx: DesktopRouteContext): string | null {
  if (!c.slug) return null;
  const concept = c.concepts?.find((n) => typeof n === "string" && n.trim())?.trim();
  return buildTutorPath({ subject: paper, topicKey: c.slug, ...(concept ? { concept } : { scope: "chapter" as const }), source: ctx.source, returnTo: ctx.returnTo });
}

/* ------------------------------------------------------------ easy marks */

export interface RedoGroup {
  chapterKey: string;
  chapterLabel: string;
  slug: string | null;
  /** Careless marks (calculation + silly) in this chapter. */
  marks: number;
  /** Bank ids of the careless entries' questions that resolve in the bank - the EXACT questions to re-do. */
  exactIds: string[];
  /** Where "Re-do" goes: the exact ids when there are any, else the concept at the exact numeric marks, else null. */
  path: string | null;
  kind: "exact" | "similar" | "none";
  /** Careless marks of the slips that DO resolve to a bank row (exact) / that do not (leftover). marks = exactMarks + leftoverMarks. */
  exactMarks: number;
  leftoverMarks: number;
  /** "One just like it" for the slips that cannot be re-served exactly (concept + exact numeric marks band); null when none / no concept. */
  similarPath: string | null;
}

/** Careless entries (calculation / silly), grouped by chapter, biggest first, each with the practice href that re-serves them. */
export function redoGroupsFrom(
  entries: readonly MistakeLogEntry[],
  paper: DesktopSubject,
  ctx: DesktopRouteContext & { backLabel?: string },
  lookup?: PaperQuestionLookup,
): RedoGroup[] {
  interface Acc { marks: number; exactMarks: number; ids: string[]; fallback: { concept: string; marks: number | null } | null }
  const byChapter = new Map<string, Acc>();
  for (const e of entries) {
    const slip = summarizeCareless([e]);
    if (slip.marksLost <= 0 && slip.count <= 0) continue;
    const key = boardChapterKey(e.topic);
    if (!key) continue;
    const acc = byChapter.get(key) ?? { marks: 0, exactMarks: 0, ids: [], fallback: null };
    acc.marks = round1(acc.marks + slip.marksLost);
    const plan = planMistakeRetry(e, lookup);
    if (plan.kind === "exact") {
      if (!acc.ids.includes(plan.bankQuestionId)) acc.ids.push(plan.bankQuestionId);
      acc.exactMarks = round1(acc.exactMarks + slip.marksLost);
    } else if (plan.kind === "similar" && plan.concept && !acc.fallback) {
      acc.fallback = { concept: plan.concept, marks: plan.marks };
    }
    byChapter.set(key, acc);
  }
  const groups: RedoGroup[] = [];
  for (const [chapterKey, acc] of byChapter) {
    const meta = desktopTopicForWeakAreaKey(chapterKey);
    if (meta?.subject && meta.subject !== paper) continue;
    const slug = meta?.slug ?? null;
    let path: string | null = null;
    let kind: RedoGroup["kind"] = "none";
    const similarPath =
      slug && acc.fallback
        ? buildDesktopConceptPracticePath({
            subject: paper,
            topic: slug,
            focus: acc.fallback.concept,
            markBand: acc.fallback.marks !== null ? String(acc.fallback.marks) : undefined,
            ...ctx,
          })
        : null;
    if (slug && acc.ids.length > 0) {
      kind = "exact";
      path = buildDesktopConceptPracticePath({ subject: paper, topic: slug, focusBankIds: acc.ids, count: acc.ids.length, ...ctx });
    } else if (similarPath) {
      kind = "similar";
      path = similarPath;
    }
    groups.push({
      chapterKey, chapterLabel: meta?.name ?? chapterKey, slug, marks: acc.marks, exactIds: acc.ids, path, kind,
      exactMarks: acc.exactMarks, leftoverMarks: round1(acc.marks - acc.exactMarks), similarPath,
    });
  }
  return groups.sort((a, b) => b.marks - a.marks || a.chapterKey.localeCompare(b.chapterKey));
}

/* ---------------------------------------------------- one set across chapters */

export interface RedoPlan {
  /** The ONE practice href that serves every chapter's exact slipped questions together; null when no chapter has one. */
  path: string | null;
  /** Chapters folded into that set. */
  included: RedoGroup[];
  /** Chapters with no resolvable exact question: each keeps its own "one just like it" link (concept + exact numeric marks band). */
  fallbacks: RedoGroup[];
  /** Careless marks across the included chapters. */
  marks: number;
  /** How many EXACT questions "Re-do these" serves (the button's N): bank ids only, never a fallback. */
  count: number;
}

/**
 * "Re-do these": ONE practice set across chapters (multi-chapter `focusBankIds`), not a button per chapter. Exact ids keep their exact
 * question ids; a chapter that has none resolvable keeps the concept + exact numeric marks-band fallback as its own link. One chapter
 * with exact ids is the same single-chapter href as before; with none at all, the biggest fallback becomes the primary.
 */
export function redoPlanFrom(groups: readonly RedoGroup[], paper: DesktopSubject, ctx: DesktopRouteContext & { backLabel?: string }): RedoPlan {
  const exact = groups.filter((g) => g.kind === "exact" && g.slug);
  // "One just like it" lists ONLY what cannot be re-served exactly: a chapter with no exact id, or the leftover slips of a chapter
  // that has some. Each is its own link (concept + exact numeric marks band), with the leftover marks.
  const leftovers = groups
    .filter((g) => g.similarPath && (g.kind === "similar" || (g.kind === "exact" && g.leftoverMarks > 0)))
    .map((g): RedoGroup => ({ ...g, kind: "similar", path: g.similarPath, marks: g.kind === "exact" ? g.leftoverMarks : g.marks, exactIds: [] }));
  if (exact.length === 0) {
    const [first, ...rest] = leftovers;
    return first ? { path: first.path, included: [first], fallbacks: rest, marks: first.marks, count: 0 } : { path: null, included: [], fallbacks: [], marks: 0, count: 0 };
  }
  const marks = round1(exact.reduce((n, g) => n + g.exactMarks, 0));
  const ids: string[] = [];
  for (const g of exact) for (const id of g.exactIds) if (!ids.includes(id)) ids.push(id);
  if (exact.length === 1) return { path: exact[0].path, included: exact, fallbacks: leftovers, marks, count: ids.length };
  const slugs = Array.from(new Set(exact.map((g) => g.slug as string)));
  const params = new URLSearchParams();
  params.set("topic", slugs[0]);
  params.set("topics", slugs.join(","));
  params.set("focusBankIds", ids.join(","));
  params.set("strictFocus", "true");
  params.set("count", String(ids.length));
  if (ctx.backLabel) params.set("backLabel", ctx.backLabel);
  if (ctx.source) params.set("source", ctx.source);
  if (ctx.returnTo) params.set("returnTo", ctx.returnTo);
  return { path: withQuery(`/practice/10/${paper}`, params), included: exact, fallbacks: leftovers, marks, count: ids.length };
}

/**
 * ME-PROGRESS-5 - "Fix these first" lists the SAME weak areas the sidebar MI card counts: the chapters the ONE weak rule names
 * (`weakAreasFromModel`, over the same unscoped window read the card uses), biggest open marks first - each row with its open marks,
 * the marks already won back, and the weakest concepts inside it. The row count therefore equals the card's "N weak areas".
 */
export function fixAreasFrom(
  progress: StudyReadModel["progress"],
  paper: DesktopSubject,
  byChapter: Record<string, MistakeLogEntry[]>,
): FixConcept[] {
  const areas = weakAreasFromModel({ progress, subject: null } as never, paper);
  return areas.map((a) => {
    const meta = desktopTopicForWeakAreaKey(a.topicKey);
    const rung = (progress.topics ?? []).find((t) => boardChapterKey(t.key) === a.topicKey);
    const won = Number(rung?.marksKnowledgeWonBack) || 0;
    const newest = (byChapter[a.topicKey] ?? []).find((e) => mistakeLossByGroup([e]).knowledge > 0);
    return {
      key: a.topicKey,
      label: a.topicName,
      chapterKey: a.topicKey,
      chapterLabel: "",
      slug: meta?.slug ?? null,
      marks: round1(a.marksLost),
      last: lastMistakeLine(newest),
      wonBack: won > 0 && rung && weakMarksOf(rung) !== null ? round1(won) : 0,
      concepts: a.weakConcepts.map((c) => c.label),
    };
  });
}

const marksWord = (n: number): string => `${n} mark${n === 1 ? "" : "s"}`;

export interface ConceptSplit {
  /** The line's concept-gap figure (the MI card's conceptual row). */
  total: number;
  /** Open marks across the listed weak areas. */
  open: number;
  /** Marks already won back across the listed weak areas. */
  wonBack: number;
  /** Concept-gap marks in chapters the weak rule does not name (not gated / fully won back): total - open - wonBack, never negative. */
  unnamed: number;
}

/** Splits the line's concept-gap figure into the parts the Fix rows show: open + won back + not yet named == total (to 0.1). */
export function conceptSplit(card: MiCardSummary, areas: readonly FixConcept[]): ConceptSplit {
  const total = round1(card.rows.find((r) => r.key === "conceptual")?.marks ?? 0);
  const open = round1(areas.reduce((n, a) => n + a.marks, 0));
  const wonBack = round1(areas.reduce((n, a) => n + (a.wonBack ?? 0), 0));
  return { total, open, wonBack, unnamed: Math.max(0, round1(total - open - wonBack)) };
}

const conceptPart = (card: MiCardSummary, areas: readonly FixConcept[] | undefined, n: number): string => {
  if (!areas || areas.length === 0 || n <= 0) return `${n} concept gap`;
  const sp = conceptSplit(card, areas);
  const bits = [`${sp.open} still open`];
  if (sp.wonBack > 0) bits.push(`${sp.wonBack} won back`);
  if (sp.unnamed > 0) bits.push(`${sp.unnamed} in chapters not yet named`);
  return `${n} concept gap (${bits.join(" \u00b7 ")})`;
};

/** The reconciling line at the top of the action area, from the MI card's OWN rows: every figure below it is one of these parts. */
export function miSummaryLine(card: MiCardSummary | null, windowWord: string, areas?: readonly FixConcept[]): string | null {
  if (!card || card.state !== "ready" || card.splitWithheld || card.lost <= 0) return null;
  const by = (k: string) => card.rows.find((r) => r.key === k)?.marks ?? 0;
  const easy = round1(by("calculation") + by("silly"));
  const technique = round1(by("presentation") + by("wrongTap"));
  const parts = [
    [round1(by("conceptual")), "concept gap"],
    [easy, "easy"],
    [technique, "exam technique"],
    [round1(by("unrecorded")), "no reason"],
  ] as const;
  const text = parts.filter(([n]) => n > 0).map(([n, l]) => (l === "concept gap" ? conceptPart(card, areas, n) : `${n} ${l}`)).join(" · ");
  const blank = card.blank > 0 ? ` \u2014 plus ${card.blank} left blank` : "";
  return `${marksWord(card.lost)} lost ${windowWord}: ${text}${blank}`;
}
