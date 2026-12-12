// src/components/grading/GradingJobRows.tsx
//
// GRADING-JOBS-1 J2 — the rows of a background grade, question by question, as they land
// (contract v1.0 §4): a `final: true` row shows its mark (or its honest not-graded reason); a
// `final: false` row is PROVISIONAL and shows NO mark — it may change at done. No whole-paper
// totals and no percentage: they exist only at done (§4), and the surface's own scorecard shows
// them then. On an interruption (§6) the final rows stay and the rest are offered back as "Grade
// the remaining N".
//
// ★ AMENDED by owner ruling 12 Dec 2026 17:53 IST (GRADING-SO-FAR-1): §4's "no totals until done"
// now has ONE exception here — a running "So far" line, e.g. "So far: 23 / 30 marks from 9
// answers marked", summing ONLY the rows that are `final: true` AND graded (`soFarMarks.ts`).
// Provisional, interrupted and not-graded rows never count; hidden until one answer is fully
// marked; kept on an interruption for the marked rows. Still never a whole-paper total or a
// percentage. The rows are the job's rows only: device-scored objective sections (Full Mock /
// Chapter Test MCQs, `scoreObjectiveSection`) are not sent to the job, so they are not in it.
//
// ★ Owner ruling 12 Dec 2026 18:07 IST: while the job is RUNNING (not after an interruption) two
// more lines may show above the rows — the expectation (per surface, `expectation`) and, ONLY when the job was sent with a record plan so the server saves
// the result into the account (`savedToAccount`), "You can close this page — …". See
// gradingJobNotes.ts for the timings and the resume path behind each line.
//
// Review of #2100 (coordinator, 12 Dec): the heading reads "Checked N of M" (it counts every row
// that came back, unreadable and not-graded included), so it never clashes with "from N answers
// marked"; aria-live sits on ONE summary node (heading + So far, aria-atomic), rows outside it.

import type { GradingJobInterruptedError, GradingJobProgress, GradingJobRow } from "../../ai/gradingJobs";
import { gradeRemainingLabel, isInterruptedRow } from "../../ai/gradingJobs";
import { gradeStateCopy, isGradedQuestion, NOT_GRADED_INTERRUPTED_COPY } from "../../lib/mistakeDisplay";
import { soFarLine, soFarMarks, type SoFarStyle } from "./soFarMarks";
import { expectationLine, LEAVE_PAGE_NOTE, type GradingExpectation } from "./gradingJobNotes";
import "./gradingJobRows.css";

function rowValue(row: GradingJobRow): { text: string; muted: boolean; provisional: boolean } {
  if (!row.final) return { text: "still checking", muted: true, provisional: true };
  if (isInterruptedRow(row)) return { text: NOT_GRADED_INTERRUPTED_COPY, muted: true, provisional: false };
  if (isGradedQuestion(row)) {
    return { text: `${Number(row.marksAwarded) || 0} / ${Number(row.totalMarks) || 0}`, muted: false, provisional: false };
  }
  return { text: gradeStateCopy(row) ?? "Not graded", muted: true, provisional: false };
}

export interface GradingJobRowsProps {
  progress?: GradingJobProgress | null;
  interrupted?: GradingJobInterruptedError | null;
  /** Present → the "Grade the remaining N" button (the document is still on this device). */
  onGradeRemaining?: () => void;
  busy?: boolean;
  /** The "So far" wording: "out-of" (shipped) adds the marks the counted answers carry. */
  soFarStyle?: SoFarStyle;
  /** The time expectation for this surface (absent → no line). Shown only while the job runs. */
  expectation?: GradingExpectation | null;
  /** True only when the server will save this job's result into the account (`jobSavesToAccount`). */
  savedToAccount?: boolean;
}

export default function GradingJobRows({ progress, interrupted, onGradeRemaining, busy, soFarStyle = "out-of", expectation = null, savedToAccount = false }: GradingJobRowsProps) {
  const rows = interrupted ? interrupted.rows : progress?.rows ?? [];
  if (!interrupted && !progress) return null;
  const total = interrupted ? interrupted.rows.length : progress?.total ?? 0;
  const done = interrupted ? interrupted.rows.length : progress?.done ?? 0;
  const remaining = interrupted ? interrupted.remaining.length : 0;
  const soFar = soFarLine(soFarMarks(rows), soFarStyle);
  const expectText = interrupted ? null : expectationLine(expectation);
  const leaveNote = !interrupted && savedToAccount ? LEAVE_PAGE_NOTE : null;
  return (
    <section className="lt-gj" data-testid="grading-job-rows">
      {/* One live summary (review N4): the heading and the So far line are announced together; the rows and the static notes
          stay outside the live region, so a screen reader is not read every row as it lands. */}
      <div aria-live="polite" aria-atomic="true" data-testid="grading-job-summary">
        <p className="lt-gj__head">
          {interrupted ? "The check was interrupted" : total > 0 ? `Checked ${done} of ${total}` : "Marking your answers…"}
        </p>
        {soFar ? (
          <p className="lt-gj__note" data-testid="grading-job-so-far">
            <strong>{soFar}</strong>
          </p>
        ) : null}
      </div>
      {expectText ? (
        <p className="lt-gj__note" data-testid="grading-job-expect">
          {expectText}
        </p>
      ) : null}
      {leaveNote ? (
        <p className="lt-gj__note" data-testid="grading-job-leave">
          {leaveNote}
        </p>
      ) : null}
      {interrupted ? (
        <p className="lt-gj__note">
          {remaining === 0
            ? "Every question that was marked is shown below."
            : `The marked questions are below. ${remaining === 1 ? "1 question was" : `${remaining} questions were`} not marked and you have not been charged for ${remaining === 1 ? "it" : "them"}.`}
        </p>
      ) : (
        <p className="lt-gj__note">Results land one by one. A provisional row may still change until the check finishes.</p>
      )}
      {rows.length > 0 && (
        <ul className="lt-gj__list">
          {rows.map((row) => {
            const v = rowValue(row);
            return (
              <li key={row.index} className="lt-gj__row" data-final={row.final ? "true" : "false"}>
                <span className="lt-gj__q">Q{row.qNumber}</span>
                <span className={v.muted ? "lt-gj__val lt-gj__val--muted" : "lt-gj__val"}>
                  {v.provisional ? <span className="lt-gj__prov">Provisional</span> : null} {v.text}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {interrupted && remaining > 0 ? (
        onGradeRemaining ? (
          <button type="button" className="lt-gj__btn" onClick={onGradeRemaining} disabled={busy}>
            {busy ? "Grading…" : gradeRemainingLabel(remaining)}
          </button>
        ) : (
          <p className="lt-gj__note">Upload your answers again to grade the remaining {remaining}.</p>
        )
      ) : null}
    </section>
  );
}
