// IQ-RESULTS-2 - the "My results" model: the per-chapter summary at the top of Important Questions' "My results" (owner ruling
// 9 Dec 2026, "yes but make it good UI"). PURE, and built ONLY from what the student has saved:
//   - a SAVED check (importantQuestionsResults, `IqCheckRecord`): its chapter, its graded marks and, when
//     the stored grade carries the per-type marks split (`marksLostByType`, a v2 grade), where the marks
//     went;
//   - an OLDER check (an attempt made before results were kept, `IqOlderRow`): its marks only, under the
//     chapter this page lists its question in. It is counted as "marks only" and never gives a mistake
//     type (it has none).
// Nothing is invented: no chapter without a check, no 0 for a missing mark, no type without a split.
// Lives in the panel's lazy chunk (imported by IqResultsPanel only) - PERF-3.
import {
  MISTAKE_TYPE_LABEL,
  STORED_MISTAKE_TYPES,
  paperMarksLost,
  roundMarks,
  type StoredMistakeType,
} from "../../lib/mistakeDisplay";
import { buildCheckImproveSessionRecord, type SessionRecord } from "../../services/sessionRecords";
import { iqRowTitle, type IqCheckRecord, type IqOlderRow } from "../../services/importantQuestionsResults";

export interface IqChapterSummary {
  /** The chapter label as the page groups it (the saved record's `topic`). */
  chapter: string;
  /** Saved checks in this chapter. */
  savedCount: number;
  /** Older checks (marks only) in this chapter. */
  olderCount: number;
  /** savedCount + olderCount: "N questions checked". */
  checkedCount: number;
  marksAwarded: number;
  marksTotal: number;
  /** The newest check's time: chapters are listed newest-active first. */
  latestAt: number;
  /** The mistake type(s) that cost the most marks, from the saved checks whose grade carries the
   *  per-type marks split. Null when none does, or nothing typed was lost (the line is omitted). */
  topLoss: { types: StoredMistakeType[]; marks: number } | null;
}

/** A saved check with no chapter label still counts, under an honest name. */
export const IQ_NO_CHAPTER = "Other questions";

function chapterOf(label: string | null | undefined): string {
  const t = String(label ?? "").replace(/\s+/g, " ").trim();
  return t || IQ_NO_CHAPTER;
}

/**
 * One summary per chapter the student checked, newest-active first. `older` rows are placed by
 * `olderChapterOf(questionId)` (the page's own chapter for that question); one the page cannot place
 * is left out of the summary (it still shows in the list below).
 */
export function summariseIqChapters(
  saved: readonly IqCheckRecord[],
  older: readonly IqOlderRow[],
  olderChapterOf: (questionId: string) => string | null | undefined,
): IqChapterSummary[] {
  type Acc = IqChapterSummary & { lost: Record<StoredMistakeType, number>; split: boolean };
  const by = new Map<string, Acc>();
  const acc = (chapter: string): Acc => {
    let a = by.get(chapter);
    if (!a) {
      a = {
        chapter,
        savedCount: 0,
        olderCount: 0,
        checkedCount: 0,
        marksAwarded: 0,
        marksTotal: 0,
        latestAt: 0,
        topLoss: null,
        lost: { conceptual: 0, calculation: 0, silly: 0, presentation: 0 },
        split: false,
      };
      by.set(chapter, a);
    }
    return a;
  };

  for (const r of saved) {
    const a = acc(chapterOf(r.topic));
    a.savedCount += 1;
    a.marksAwarded = roundMarks(a.marksAwarded + (Number(r.marksAwarded) || 0));
    a.marksTotal = roundMarks(a.marksTotal + (Number(r.marksTotal) || 0));
    a.latestAt = Math.max(a.latestAt, Number(r.gradedAt) || 0);
    const pm = paperMarksLost(r.response?.results);
    if (pm) {
      a.split = true;
      for (const t of STORED_MISTAKE_TYPES) a.lost[t] = roundMarks(a.lost[t] + (Number(pm.byType[t]) || 0));
    }
  }

  for (const o of older) {
    const label = olderChapterOf(o.questionId);
    if (!label || !String(label).trim()) continue;
    const total = Number(o.marksTotal);
    if (!Number.isFinite(total) || total <= 0) continue; // marks only when it carries marks
    const a = acc(chapterOf(label));
    a.olderCount += 1;
    a.marksAwarded = roundMarks(a.marksAwarded + (Number(o.marksAwarded) || 0));
    a.marksTotal = roundMarks(a.marksTotal + total);
    a.latestAt = Math.max(a.latestAt, Number(o.at) || 0);
  }

  const out: IqChapterSummary[] = [];
  for (const a of by.values()) {
    let top: IqChapterSummary["topLoss"] = null;
    if (a.split) {
      const max = Math.max(...STORED_MISTAKE_TYPES.map((t) => a.lost[t]));
      if (max > 0) top = { types: STORED_MISTAKE_TYPES.filter((t) => a.lost[t] === max), marks: max };
    }
    out.push({
      chapter: a.chapter,
      savedCount: a.savedCount,
      olderCount: a.olderCount,
      checkedCount: a.savedCount + a.olderCount,
      marksAwarded: a.marksAwarded,
      marksTotal: a.marksTotal,
      latestAt: a.latestAt,
      topLoss: top,
    });
  }
  return out.sort((x, y) => y.latestAt - x.latestAt || x.chapter.localeCompare(y.chapter));
}

/** "Most marks lost to Presentation" (ties named together: "Concept gap and Calculation slip"). */
export function topLossLine(top: NonNullable<IqChapterSummary["topLoss"]>): string {
  const names = top.types.map((t) => MISTAKE_TYPE_LABEL[t]);
  const joined = names.length <= 1 ? names[0] ?? "" : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `Most marks lost to ${joined}`;
}

/** "2 questions checked" / "1 question checked". */
export function checkedLine(n: number): string {
  return `${n} question${n === 1 ? "" : "s"} checked`;
}

/** Marks as the scorecard shows them: halves kept, no trailing zeros. */
export function marksPair(a: number, t: number): string {
  return `${roundMarks(a)}/${roundMarks(t)}`;
}

/**
 * The saved check, in the record shape the Answer Checker's STORED card reads
 * (`storedCheckImproveScorecardVariant`). Built by the Answer Checker's own record builder from the
 * check's stored grade (same marks, same four-type reduction), then given the check's own date and
 * NO topic provenance (the provenance lines describe an uploaded paper's topic detection, which an
 * Important Questions check never had). In memory only: never written anywhere.
 */
export function iqScorecardRecord(r: IqCheckRecord): SessionRecord {
  const rec = buildCheckImproveSessionRecord({
    code: r.id,
    title: iqRowTitle(r.questionText, 90),
    subject: r.subject,
    topicSlug: "",
    topicSource: "bank-matched",
    response: r.response,
    uid: "",
  });
  const { topicSource: _omitProvenance, ...rest } = rec;
  void _omitProvenance;
  return { ...rest, gradedAt: r.gradedAt };
}

/** The graded sheet's title line (and file name): "Real Numbers · Important question". */
export function iqSheetName(r: Pick<IqCheckRecord, "topic">): string {
  const t = String(r.topic || "").trim();
  return t ? `${t} · Important question` : "Important question";
}

/** IQ-RESULTS-3 - the product name an Important Questions graded sheet carries (header tag, meta line,
 *  running header). Never "Answer Checker": the student checked an Important Question. */
export const IQ_PRODUCT_LABEL = "Important Questions";

/** "2 marks" / "1 mark" (halves kept). */
function marksWord(n: number): string {
  const v = roundMarks(n);
  return `${v} mark${v === 1 ? "" : "s"}`;
}

/**
 * IQ-RESULTS-3 - the line under the opened card's title, in the student's words: "Real Numbers ·
 * Important question · 2 marks · graded 9 Dec 2026". Replaces the internal storage id
 * (IQ-M-xxxxxxxx), which is never shown to a student.
 */
export function iqCardSubtitle(r: Pick<IqCheckRecord, "topic" | "marksTotal">, gradedDateLabel: string): string {
  const parts = [iqSheetName(r), marksWord(Number(r.marksTotal) || 0)];
  if (gradedDateLabel) parts.push(`graded ${gradedDateLabel}`);
  return parts.join(" · ");
}
