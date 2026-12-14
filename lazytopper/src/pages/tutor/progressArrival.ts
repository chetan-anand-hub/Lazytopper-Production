// src/pages/tutor/progressArrival.ts
//
// TUTOR-MI-FIX-1 A4 — the Progress page's "Ask tutor" on a concept lands on the chapter's tutor with
// `concept` + `source=me` + `returnTo=/me`. Pure helpers only:
//   - the concept is accepted ONLY when it is one of that chapter's concepts (Exam Trends names or the
//     chapter's bank subtopics), returned in the chapter's own spelling; anything else is dropped;
//   - the opener names the concept and the student's LAST graded work on it, from the brief the tutor
//     already assembles (the same read Progress shows) — totals labelled as totals, a concept gap only
//     when the open concept-gap marks are above 0 (MI-FIX-1's one weak rule). No row -> says so honestly.
import type { TutorBrief } from "../../ai/tutorClient";

const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[‘’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** The chapter's own spelling of `raw`, or null when it is not one of `candidates`. */
export function matchChapterConcept(raw: string | null | undefined, candidates: readonly string[]): string | null {
  const want = norm(String(raw ?? ""));
  if (!want || want.length > 160) return null;
  for (const c of candidates) {
    if (typeof c === "string" && c.trim() && norm(c) === want) return c.trim();
  }
  return null;
}

/** True when the tutor's back link returns to the Progress page. */
export function returnsToProgress(returnTo: string | null | undefined): boolean {
  const r = String(returnTo ?? "");
  return r === "/me" || r.startsWith("/me?") || r.startsWith("/me/progress") || r.startsWith("/me#");
}

export const PROGRESS_BACK_LABEL = "Progress";

const marks = (n: number): string => `${n} ${n === 1 ? "mark" : "marks"}`;

/** The arrival opener for a concept opened from Progress. */
export function composeProgressConceptOpener(
  concept: string,
  brief: TutorBrief | null,
  topicLabel: string,
): { text: string; follow: { label: string; send: string } } {
  const rows = brief?.chapter?.concepts ?? [];
  const row = rows.find((r) => norm(r.name) === norm(concept)) ?? null;
  const window = brief?.windowLabel ? ` in the ${brief.windowLabel.replace(/^the\s+/i, "")}` : "";
  const explain = { label: `Explain ${concept} simply`, send: `Explain ${concept} simply.` };
  // "No graded question" ONLY when the brief itself lists the concept as having none (its `untouched` list).
  // No brief, a brief trimmed for size, or a concept beyond the brief's list is NOT "none": we can't see it.
  const untouched = (brief?.chapter?.untouched ?? []).some((n) => norm(n) === norm(concept));
  if (!row && untouched) {
    return {
      text: `You opened ${concept} (${topicLabel}) from Progress. No graded question on it is recorded${window} yet, so let's start with the idea itself. What feels shaky?`,
      follow: explain,
    };
  }
  if (!row || !(row.attempts && row.attempts > 0)) {
    return {
      text: `You opened ${concept} (${topicLabel}) from Progress. I can't see your record for this concept right now, so let's start with the idea itself. What feels shaky?`,
      follow: explain,
    };
  }
  const when = row.lastSeen ? ` Your last graded question on it was on ${row.lastSeen}.` : "";
  if (row.marksLost <= 0) {
    return {
      text: `You opened ${concept} (${topicLabel}) from Progress.${when} You have not lost marks on it${window}. Want a harder one, or to go over anything?`,
      follow: explain,
    };
  }
  const gap = row.knowledgeGapMarks ?? null;
  const slips = (row.carelessMarks ?? 0) + (row.examTechniqueMarks ?? 0);
  let split = "";
  if (gap !== null && gap > 0) split = ` ${marks(gap)} of that is still a concept gap — that's the part worth fixing.`;
  else if (gap !== null && slips > 0) split = ` None of it is a concept gap: the marks went to slips, not to the concept.`;
  return {
    text: `You opened ${concept} (${topicLabel}) from Progress.${when} You lost ${marks(row.marksLost)} on it in total${window}.${split} Want to go through where it slipped?`,
    follow: { label: "Where did I lose them?", send: `On ${concept}: where did I lose those marks?` },
  };
}
