// src/utils/checkImprovePaper.ts
//
// DURABLE-CI-1 — the PURE half of the Answer Checker whole-paper filing (moved byte-for-byte from utils/checkImproveDetection.ts,
// which re-exports every name): how a paper's questions are counted, filed (subject + chapter, per question), identified (stable
// MI ids) and matched to their detected text. The grading server's durable record (services/ciRecordBuilders.ts, loaded through
// the server's `.ts` transpile) files a paper with THESE functions, so a mixed-subject paper is filed per question exactly as the page
// files it. PURE: no fetch, no Firebase, no window.

import type { DesktopSubject } from "../lib/desktop/navigation";

/** Count the DISTINCT resolved topics across a per-question set (empty slugs — the
 *  honest unresolved — never count). Powers the "N topics" counted chip + the
 *  by-topic lens gate. */
export function countDistinctTopics(perQuestion: Array<{ topicSlug?: string | null }>): number {
  const seen = new Set<string>();
  for (const q of perQuestion) {
    const slug = String(q.topicSlug || "").trim();
    if (slug) seen.add(slug);
  }
  return seen.size;
}

/** Where one question of a multi-question paper is filed (subject + chapter). */
export interface CiQuestionFiling {
  subject: DesktopSubject;
  topicName: string;
  topicSlug: string;
}

/** True when a graded paper's per-question topics span two or more chapters. */
export function isMixedPaper(results: ReadonlyArray<{ topicSlug?: string | null; couldNotRead?: boolean }>): boolean {
  return countDistinctTopics(results.filter((r) => !r.couldNotRead)) >= 2;
}

/**
 * B2 (D7, GA-16) — file each question of a multi-question paper under ITS OWN subject and
 * chapter: the per-question topic resolved after grading. A question whose topic did not
 * resolve inherits the paper's topic ONLY when the paper is single-topic; on a mixed paper it
 * stays unfiled (topic "", honest unknown) rather than taking the first question's chapter.
 * Its subject there is the one its own detect named (W4), else the paper's (unchanged).
 */
export function perQuestionFiling(
  g: { topicSlug?: string | null; topicLabel?: string | null; topicSubject?: "Maths" | "Science" | null },
  paper: CiQuestionFiling,
  paperIsMixed: boolean,
): CiQuestionFiling {
  const slug = String(g.topicSlug ?? "").trim();
  if (slug) {
    return {
      subject: g.topicSubject === "Science" || g.topicSubject === "Maths" ? g.topicSubject : paper.subject,
      topicName: String(g.topicLabel ?? "").trim(),
      topicSlug: slug,
    };
  }
  if (!paperIsMixed) return paper;
  const named = g.topicSubject === "Science" || g.topicSubject === "Maths" ? g.topicSubject : null;
  return { subject: named ?? paper.subject, topicName: "", topicSlug: "" };
}

/**
 * B5 (D5) — the stable per-question ids of a multi-question paper: `ci:{code}:q{n}`, unique even
 * when the detected numbers repeat (the second "Q10" becomes `ci:{code}:q10#2`). Derived from
 * the session code and the question order only — never from a score or a count.
 */
export function ciQuestionIds(code: string, results: ReadonlyArray<{ qNumber: number }>): string[] {
  const seen = new Map<number, number>();
  return results.map((r) => {
    const n = Number(r.qNumber);
    const k = (seen.get(n) ?? 0) + 1;
    seen.set(n, k);
    return k === 1 ? `ci:${code}:q${n}` : `ci:${code}:q${n}#${k}`;
  });
}

/**
 * OR-LIVE L1 (PR-1 finding) — the detected question text for the result at `index`, matched by
 * OCCURRENCE, never by printed number alone: two questions both printed "Q5" are the 1st and 2nd
 * "5" in the detected list and in the results, so each keeps its own text. Undefined when the
 * occurrence has no detected twin (honest — never another question's text).
 */
export function detectedTextForResult(
  detected: ReadonlyArray<{ questionNumber: number; questionText: string }> | null | undefined,
  results: ReadonlyArray<{ qNumber: number }>,
  index: number,
): string | undefined {
  return detectedItemForResult(detected, results, index)?.questionText;
}

/** The detected question itself for the result at `index`, matched by the SAME occurrence rule as
 *  `detectedTextForResult` (SCORECARD-SECTION-TYPE-1 reads its section / objective flag this way). */
export function detectedItemForResult<D extends { questionNumber: number }>(
  detected: ReadonlyArray<D> | null | undefined,
  results: ReadonlyArray<{ qNumber: number }>,
  index: number,
): D | undefined {
  const r = results[index];
  if (!r) return undefined;
  let occurrence = 0;
  for (let i = 0; i < index; i += 1) if (results[i]?.qNumber === r.qNumber) occurrence += 1;
  const same = (detected ?? []).filter((q) => q.questionNumber === r.qNumber);
  return same[occurrence];
}
