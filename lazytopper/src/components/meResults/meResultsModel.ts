// src/components/meResults/meResultsModel.ts
//
// ME-RESULTS-1 (owner ruling 13 Dec 2026: "parents are finding it hard to locate the graded sheet and scorecards ... create a
// my results section on me/progress page also, it should store all the graded sheets and scorecards a child has taken.
// maintain the design grammar of my results button/dropdown and its functionality").
//
// PURE. Turns the student's saved results into the ONE list Me / Progress shows. Nothing here reads, writes, grades or scores:
//   - Class 10 session records (sessionRecords/{uid}/records + this device's mirror): Worksheet, Chapter Test (Test Series
//     chapter papers included - they are Chapter Test records), Full Mock (Test Series full papers included), Answer Checker,
//     Quick Practice. A Class 12 record lives in its own store (sessionRecordsC12) and is never read here; a C12-coded record
//     that somehow reached this list is dropped all the same.
//   - Important Questions checks (sessionRecords/{uid}/iqChecks), shown as the Answer Checker card shape that page's own
//     "My results" uses (`iqScorecardRecord`).
//
// WHERE A ROW OPENS - each surface's OWN saved-result entry, never a second renderer:
//   Worksheet / Chapter Test / Full Mock / Answer Checker -> `awayResultHref` (the `review=<code>` link Home's "See results" uses:
//   that page re-opens the stored scorecard, with its "Download graded sheet"); Quick Practice -> `buildQuickPracticeReviewHref`
//   (the Practice hub's past-session link); Important Questions -> that page's own "My results" (`?history=1`, the Practice
//   hub picker's link), where the saved check opens with its graded sheet.
import { isGradedPaperRecord, recordsNamespaceOf, type SessionRecord, type SessionSubject, type SessionSurface } from "../../services/sessionRecords";
import { awayResultHref } from "../../services/gradedWhileAway";
import { buildQuickPracticeReviewHref } from "../../pages/tutor/scorecardReviewHref";
import type { IqCheckRecord } from "../../services/importantQuestionsResults";

export type MeResultKind = SessionSurface | "important-questions";

/** The surface names the student sees on each page (Answer Checker is the /check-improve page's name - CLAUDE.md §1). */
export const ME_RESULT_LABEL: Record<MeResultKind, string> = {
  worksheet: "Worksheet",
  "chapter-test": "Chapter Test",
  "full-mock": "Full Mock",
  "check-improve": "Answer Checker",
  "quick-practice": "Quick Practice",
  "important-questions": "Important Questions",
};

export interface MeResultRow {
  /** The record the row shows (an Important Questions check in the Answer Checker card shape). */
  record: SessionRecord;
  kind: MeResultKind;
  /** The subject filter(s) the row belongs to - an Answer Checker paper with both subjects is listed under both. */
  subjects: SessionSubject[];
  /** Where a tap goes (the surface's own saved-result entry), with Me's back-nav query. */
  href: string;
}

/** Me's back-nav query (MeProgressPage BACK-NAV CONTRACT: `?source=me&returnTo=/me`), kept with the link's own query. */
export function withMeSource(href: string): string {
  const at = href.indexOf("?");
  const path = at < 0 ? href : href.slice(0, at);
  const sp = new URLSearchParams(at < 0 ? "" : href.slice(at + 1));
  sp.set("source", "me");
  sp.set("returnTo", "/me");
  return `${path}?${sp.toString()}`;
}

/** A Class 10 record that holds a graded result (a scorecard to open). A paper still waiting for its answer sheet is not one:
 *  Chapter Test / Full Mock use the surfaces' own rule (`isGradedPaperRecord`); the others count once anything was graded
 *  (`partial` = graded with some questions left, shown with its "partial" tag, as on the surface). */
export function isMeGradedResult(r: SessionRecord): boolean {
  if (!r || typeof r.id !== "string" || recordsNamespaceOf(r.id) !== "c10") return false;
  if (r.surface === "chapter-test" || r.surface === "full-mock") return isGradedPaperRecord(r);
  return r.status === "graded" || r.status === "partial";
}

/** The record's subjects for the filter: an Answer Checker paper's own per-question subjects when it stored them. */
function subjectsOf(r: SessionRecord): SessionSubject[] {
  const set = new Set<SessionSubject>();
  for (const t of r.questionTopics ?? []) if (t && (t.subject === "maths" || t.subject === "science")) set.add(t.subject);
  if (set.size === 0) set.add(r.subject === "science" ? "science" : "maths");
  return Array.from(set);
}

function subjectSegment(s: SessionSubject): "Maths" | "Science" {
  return s === "science" ? "Science" : "Maths";
}

/** Where a session record's result opens (its surface's own entry). */
export function meResultHref(r: SessionRecord): string {
  if (r.surface === "quick-practice") return withMeSource(buildQuickPracticeReviewHref(r));
  return withMeSource(awayResultHref({ code: r.id, surface: r.surface, subject: r.subject, topicKeys: r.topicKeys }));
}

/** Where an Important Questions check opens: that page's own "My results" for its subject. */
export function meIqHref(subject: SessionSubject): string {
  return withMeSource(`/highly-probable/10/${subjectSegment(subject)}?history=1`);
}

/**
 * The whole list, newest first: every graded Class 10 result, one row per record code. `records` should already be shown the
 * way the surfaces show them (subject repaired from the code, stored partials read as today); `iqAsRecord` is the Important
 * Questions page's own card mapping (`iqScorecardRecord`), passed in so this module stays pure and light.
 */
export function buildMeResults(
  records: readonly SessionRecord[],
  iqChecks: readonly IqCheckRecord[],
  iqAsRecord: (c: IqCheckRecord) => SessionRecord,
): MeResultRow[] {
  const byId = new Map<string, MeResultRow>();
  for (const r of records) {
    if (!isMeGradedResult(r)) continue;
    const prev = byId.get(r.id);
    if (prev && prev.record.gradedAt >= r.gradedAt) continue;
    byId.set(r.id, { record: r, kind: r.surface, subjects: subjectsOf(r), href: meResultHref(r) });
  }
  for (const c of iqChecks) {
    if (!c || typeof c.id !== "string" || byId.has(c.id)) continue;
    const subject: SessionSubject = c.subject === "science" ? "science" : "maths";
    byId.set(c.id, { record: iqAsRecord(c), kind: "important-questions", subjects: [subject], href: meIqHref(subject) });
  }
  return Array.from(byId.values()).sort((a, b) => (Number(b.record.gradedAt) || 0) - (Number(a.record.gradedAt) || 0));
}

/** The line above a row's title: the surface name, then the paper code (an Important Questions check has no code to show -
 *  that page never prints its internal id). */
export function meResultCodeLine(row: Pick<MeResultRow, "kind" | "record">): string {
  return row.kind === "important-questions" ? ME_RESULT_LABEL[row.kind] : `${ME_RESULT_LABEL[row.kind]} · ${row.record.id}`;
}

export type MeResultsTab = SessionSubject | "all";

export function rowsForTab(rows: readonly MeResultRow[], tab: MeResultsTab): MeResultRow[] {
  return tab === "all" ? rows.slice() : rows.filter((r) => r.subjects.includes(tab));
}
