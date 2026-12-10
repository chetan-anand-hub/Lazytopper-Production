// src/services/miIntakeRefresh.ts
//
// #2009 REVIEW N1 (owner, 10 Dec 2026) — a stored MI intake never carries a STALE row over a newer grade.
//
// A grade the server saved carries its MI rows (`miIntake.items`) on the per-question payload, for the one reader that wins the
// claim to feed (services/gradedWhileAway.ts). When the page's own claim ERRORED, the intake stays "pending" and every later
// whole-payload write carries those rows forward (sessionRecords.ts setPayloadGuarded). A later UNKEYED save of the same paper —
// "Mark it on your photo", "I didn't answer this — show the answer", or an "Upload the missing / clearer page" grade — changes
// some questions' rows. Carrying the intake unchanged would feed the PRE-mark row of such a question on the next app open.
//
// So the carried items are refreshed from the response being written: a question whose stored item was NOT graded and whose row
// in the new response is now GRADED (a real mark) or REVEALED takes the new row. A revealed row feeds nothing (every record*Question
// path skips it), a graded row feeds the new grade on the same stable id. Nothing else moves: an item already graded keeps its row
// (a mark only ever replaces a row that was not graded), and a row counted "Not attempted · 0" because its answer was not found on
// the pages stays un-fed (never a mistake, never MI). PURE.

import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../ai/aiClient";
import { isGradedQuestion } from "../lib/mistakeDisplay";
import type { ServerMiIntake } from "./durableRecordPlan";

/** A row of the new response that should replace a stored, not-graded intake item of the same question. */
function supersedes(row: WorksheetQuestionGrade | undefined): row is WorksheetQuestionGrade {
  if (!row) return false;
  if (row.revealedAnswer === true) return true;
  return isGradedQuestion(row) && (row as { notFoundOnPages?: unknown }).notFoundOnPages !== true;
}

/** The intake with each stale item replaced by its question's newer row in `response`; the SAME object when nothing changes. */
export function refreshIntakeItems(mi: ServerMiIntake, response: WorksheetGradeResponse | null | undefined): ServerMiIntake {
  if (!mi || !Array.isArray(mi.items) || !response || !Array.isArray(response.results)) return mi;
  const byQ = new Map<number, WorksheetQuestionGrade>();
  for (const r of response.results) if (r && Number.isInteger(r.qNumber) && !byQ.has(r.qNumber)) byQ.set(r.qNumber, r);
  let changed = false;
  const items = mi.items.map((it) => {
    if (!it || !it.q || isGradedQuestion(it.g)) return it;
    const row = byQ.get(it.q.qNumber);
    if (!supersedes(row)) return it;
    changed = true;
    return { q: it.q, g: row };
  });
  return changed ? { ...mi, items } : mi;
}
