// src/components/grading/interruptedResult.ts
//
// GRADE-INTERRUPT-1 (owner ruling 12 Dec 2026) — "a restart never leaves a student without a result".
//
// A background grade ended by a server restart used to leave the page on a bare "The check was interrupted" panel with a
// "Grade the remaining N" button that only existed while the upload was still in page memory. A student who had navigated away
// and back had no scorecard, no download and no button. These helpers turn the interrupted job's rows into the SAME result
// every other grade shows: the rows that were marked keep their marks, the others are "Not marked yet — the check was
// interrupted", re-uploadable through the missing-page machinery (lib/missingPage.ts), never "Not attempted" and never a mistake.
//
// PURE: no React, no Firebase.
import type { WorksheetGradeResponse, WorksheetQuestionGrade } from "../../ai/aiClient";
import { interruptedBody } from "../../services/durableRecordPlan";
import { interruptedBoxLine, paperMissingSummary } from "../../lib/missingPage";
import { withMissingPage as withMissingPageBase, type ScorecardVariant } from "../results/scorecardVariants";

/** The rows of an interrupted-job error, as plain grade rows (the job's own bookkeeping — `index`, `final` — dropped). Null when
 *  the error carries none. PURE. */
export function interruptedRowsOf(err: unknown): WorksheetQuestionGrade[] | null {
  const rows = (err as { rows?: unknown } | null)?.rows;
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return rows.map((r) => {
    const { index: _i, final: _f, ...rest } = r as Record<string, unknown>;
    return rest as unknown as WorksheetQuestionGrade;
  });
}

/** The interrupted paper's subjective response — every question present, the unmarked ones "not graded · interrupted", totals
 *  the server's way (durableRecordPlan.interruptedBody, the SAME reduction the server saves the record with). Null with no rows. */
export function interruptedSubjectiveResponse(worksheetId: string, err: unknown): WorksheetGradeResponse | null {
  const rows = interruptedRowsOf(err);
  return rows ? interruptedBody(worksheetId, rows) : null;
}

/**
 * `withMissingPage` plus the interrupted line. The box (results/MissingPageBox) is rendered from `notFoundLine` / `unreadableLine`
 * strings and a host `onUpload`; an interrupted question is listed in the not-found slot (the button there reads "Upload the
 * missing page" — only these questions are checked), in the interrupted wording, and never says "nothing is owed" for it (the
 * student DID answer it). PURE; unchanged when no question was interrupted.
 */
export function withMissingPage<V extends ScorecardVariant>(
  variant: V,
  response: WorksheetGradeResponse | null | undefined,
  opts: { onUpload?: (() => void) | null; single?: boolean; busy?: boolean; error?: string | null } = {},
): V {
  const out = withMissingPageBase(variant, response, opts);
  const sum = paperMissingSummary(response);
  if (!sum || sum.interrupted.length === 0) return out;
  const line = interruptedBoxLine(sum.interrupted);
  // The base wrapper sees only missing / unreadable rows; with none of those it left the variant without a box — make one.
  const box = out.missingPage ?? {
    notFoundLine: null,
    unreadableLine: null,
    ...(opts.onUpload ? { onUpload: opts.onUpload } : {}),
    ...(opts.busy ? { busy: true } : {}),
    ...(opts.error ? { error: opts.error } : {}),
  };
  return {
    ...out,
    notFoundNotAttempted: null,
    missingPage: {
      ...box,
      notFoundLine: box.notFoundLine ? `${box.notFoundLine} ${line}` : line,
      // The "nothing to do" sentence is about answers that were not found; it must not read as covering interrupted ones.
      notFoundCounted: false,
    },
  };
}
