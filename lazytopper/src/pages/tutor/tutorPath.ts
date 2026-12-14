// src/pages/tutor/tutorPath.ts
// Path builder for the fresh /tutor route. Kept in the tutor's OWN module (not
// lib/desktop/**, which is forbidden to edit) but mirrors the exact grade/subject/
// topicKey encoding used by lib/desktop/navigation.ts so the route table stays
// consistent: `/tutor/${grade}/${subject}/${encodeURIComponent(topicKey)}` with an
// optional `?concept=` (per-row "Stuck?") + source/returnTo for back-nav.

export interface TutorPathInput {
  /** "Maths" | "Science" — the URL subject segment (matches the other desktop routes). */
  subject: "Maths" | "Science";
  /** Topic slug (topics.ts). The tutor page canonicalizes it via resolveCanonicalSlug. */
  topicKey: string;
  /** Defaults to "10" — mirrors navigation.ts. */
  grade?: string;
  /** Sub-topic the student is stuck on (per-row "Stuck?") — pre-loads the tutor. */
  concept?: string;
  /** "chapter" = the whole chapter, no concept (a Progress row with no named weakest concept): written as `scope=chapter`. */
  scope?: "chapter";
  /**
   * The specific bank `questionId` the student came from (e.g. a Practice question they
   * got stuck on). OPTIONAL and additive (Stage 3): when present, the tutor's explanation
   * panel prefers that question's real exam figure over the concept's generic one
   * (D-TUT-14 #2 — "bank figures via questionId when a specific question is in play").
   * Absent/undefined → no `?q=` segment and byte-identical behaviour to before this param
   * existed, so every existing caller that omits it is unaffected.
   */
  questionId?: string;
  /** Origin marker, e.g. "topicHub". */
  source?: string;
  /** Safe in-app URL to return to on "back" (validated by the caller). */
  returnTo?: string;
  /**
   * START-HERE-1 — the id of the student's OWN SessionRecord a scorecard hop came from
   * (with `questionId` as `q`). The tutor reads that record to open on the question that lost
   * marks. An id only: never an answer, never text.
   */
  from?: string;
  /**
   * TUTOR-STICKY-1 — the key of the daily "Fix 3 lost marks" item this hop is about (a mistake-log entry id,
   * an id only). The tutor uses it to offer the NEXT lost mark after it has explained this one.
   */
  fix?: string;
}

export function buildTutorPath(input: TutorPathInput): string {
  const grade = input.grade || "10";
  const params = new URLSearchParams();
  if (input.concept) params.set("concept", input.concept);
  else if (input.scope === "chapter") params.set("scope", "chapter");
  if (input.questionId) params.set("q", input.questionId);
  if (input.source) params.set("source", input.source);
  if (input.returnTo) params.set("returnTo", input.returnTo);
  if (input.from) params.set("from", input.from);
  if (input.fix) params.set("fix", input.fix);
  const query = params.toString();
  const path = `/tutor/${grade}/${encodeURIComponent(input.subject)}/${encodeURIComponent(input.topicKey)}`;
  return query ? `${path}?${query}` : path;
}

/**
 * Reject any non-relative / protocol-bearing redirect (safe-redirect doctrine —
 * mirrors DesktopTopicHubPage.safeInternalReturnTo). Returns the value only when it
 * is a plain in-app path.
 */
export function safeInternalReturnTo(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  // A backslash is read as "/" by browsers ("/\\evil.com" is protocol-relative): never an in-app path.
  if (value.includes("\\")) return null;
  if (/[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) return null;
  return value;
}
