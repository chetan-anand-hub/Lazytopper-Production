/**
 * HUB-UX-1 (owner ask, 9 Dec 2026) — the Practice hub's step 1 ("What to work on") opens on the
 * subject, and the chapter when it is unambiguous, that the student LAST PRACTISED.
 *
 * The source is the student's own saved session records (services/sessionRecords — one record per
 * worksheet / chapter test / full mock / Answer Checker paper / Quick Practice set they finished),
 * newest first. Nothing is guessed:
 *   - no record (signed out, a new account) -> null, and the hub keeps its old default;
 *   - the chapter is pre-selected ONLY when the newest record names exactly one chapter that
 *     resolves to a hub topic of the SAME subject. A multi-chapter paper (a full mock, a mixed
 *     Answer Checker upload) gives the subject alone.
 */
import type { SessionRecord } from "../../services/sessionRecords";
import { desktopTopicForWeakAreaKey } from "../../lib/desktop/topics";

export interface LastPractisedScope {
  subject: "Maths" | "Science";
  /** A hub topic slug of `subject`, or null when the newest record does not name exactly one. */
  topicSlug: string | null;
}

type RecordLike = Pick<SessionRecord, "subject" | "topicKeys" | "gradedAt">;

export function lastPractisedScope(records: ReadonlyArray<RecordLike> | null | undefined): LastPractisedScope | null {
  if (!records || records.length === 0) return null;
  let newest: RecordLike | null = null;
  for (const r of records) {
    if (!r || (r.subject !== "maths" && r.subject !== "science")) continue;
    if (typeof r.gradedAt !== "number" || !Number.isFinite(r.gradedAt)) continue;
    if (!newest || r.gradedAt > newest.gradedAt) newest = r;
  }
  if (!newest) return null;
  const subject = newest.subject === "science" ? "Science" : "Maths";
  // Every key must resolve to a hub topic of this subject, and all to the SAME one: a key we
  // cannot place means the record covered something else too, so the chapter is left unpicked.
  const slugs = new Set<string>();
  let unplaced = false;
  for (const key of Array.isArray(newest.topicKeys) ? newest.topicKeys : []) {
    const topic = typeof key === "string" ? desktopTopicForWeakAreaKey(key) : undefined;
    if (topic && topic.subject === subject) slugs.add(topic.slug);
    else unplaced = true;
  }
  return { subject, topicSlug: !unplaced && slugs.size === 1 ? [...slugs][0] : null };
}
