// src/pages/tutor/scorecardReviewHref.ts
// ENTRY-SLIM-1: the three `review=<id>` helpers the always-loaded Pending papers bell needs, moved
// VERBATIM out of tutorRoundTrip.ts (which re-exports them, so every importer is unchanged). A module
// that sits in the entry chunk carries EVERY export any lazy page uses from it; importing these from
// tutorRoundTrip kept all ~19 KB of the tutor openers in first load. Pure string helpers, no imports
// beyond a type.
import type { SessionRecord } from "../../services/sessionRecords";

/** The query param that names the saved scorecard to reopen. */
export const SCORECARD_REVIEW_PARAM = "review";

/** `pathWithSearch` with `review=<recordId>` set (any earlier `review` replaced). */
export function withScorecardReviewParam(pathWithSearch: string, recordId: string): string {
  const at = pathWithSearch.indexOf("?");
  const path = at < 0 ? pathWithSearch : pathWithSearch.slice(0, at);
  const sp = new URLSearchParams(at < 0 ? "" : pathWithSearch.slice(at + 1));
  sp.set(SCORECARD_REVIEW_PARAM, recordId);
  return `${path}?${sp.toString()}`;
}

/** The Quick Practice page that reopens a saved session (the "Your past sessions" row on the
 *  Practice hub): the record's own subject and first topic, plus `review=<id>`. */
export function buildQuickPracticeReviewHref(record: Pick<SessionRecord, "id" | "subject" | "topicKeys">): string {
  const subject = record.subject === "science" ? "Science" : "Maths";
  const sp = new URLSearchParams();
  const topic = (record.topicKeys || []).find((k) => k && !k.startsWith("mixed:"));
  if (topic) sp.set("topic", topic);
  sp.set(SCORECARD_REVIEW_PARAM, record.id);
  return `/practice/10/${subject}?${sp.toString()}`;
}
