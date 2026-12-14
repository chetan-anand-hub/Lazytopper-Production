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

const SURFACE_LABEL: Record<string, string> = {
  worksheet: "Worksheet",
  "chapter-test": "Chapter Test",
  "full-mock": "Full Mock",
  "check-improve": "Answer Checker",
  "quick-practice": "Quick Practice",
};

const shortDay = (iso: string | undefined): string | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ""));
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
};

/** The arrival opener for a CHAPTER opened from Progress with no concept: the chapter row of the brief, honest fallback otherwise. */
export function composeProgressChapterOpener(
  brief: TutorBrief | null,
  topicLabel: string,
): { text: string; follow: { label: string; send: string } } {
  const ch = brief?.chapter;
  const follow = { label: `Explain ${topicLabel} simply`, send: `Explain ${topicLabel} simply.` };
  if (!ch || typeof ch.marksLost !== "number") {
    return {
      text: `You opened ${topicLabel} from Progress. I can't see your record for this chapter right now, so let's start with the idea itself. What feels shaky?`,
      follow,
    };
  }
  const gap = ch.byGroup?.knowledge;
  const gapPart =
    typeof gap === "number"
      ? gap > 0
        ? ` You have ${marks(gap)} open as a concept gap here`
        : ` None of the marks lost here are a concept gap`
      : ` You lost ${marks(ch.marksLost)} here`;
  const r = ch.recent?.[0];
  let last = "";
  if (r) {
    const label = SURFACE_LABEL[String(r.surface)] ?? null;
    const where = /^Q\d+$/.test(String(r.id)) && label ? `${label} ${r.id}` : label;
    const day = shortDay(r.date);
    const bits = [where, day ? `(${day})` : null].filter(Boolean).join(" ");
    if (bits) last = `; your last mistake was ${bits}`;
  }
  return { text: `You opened ${topicLabel} from Progress.${gapPart}${last}. Want to go through it?`, follow: { label: "Where did I lose them?", send: `In ${topicLabel}: where did I lose my marks?` } };
}
