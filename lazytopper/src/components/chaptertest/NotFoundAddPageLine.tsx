/**
 * MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — the Chapter Test / Full Mock result card's line for answers the grader could not
 * find or read: "Q14, Q22 · No answer found on your pages" / "Q31 · Page too blurry to read" with ONE button, "Upload the missing /
 * clearer page" (the page's one-page upload: only those questions are graded and merged into this paper). Replaces the LIVE-FIX-1 #5
 * line ("… If you answered these, upload all your pages again, including the missing one" + "Upload all pages again").
 * Renders nothing when nothing on the paper is missing or unreadable.
 */
import type { WorksheetGradeResponse } from "../../ai/aiClient";
import { gradeRemainingLabel } from "../../ai/gradingJobs";
import { CLEARER_PHOTO_ACTION, INTERRUPTED_UPLOAD_ACTION, MISSED_PAGE_LEAD, MISSED_PAGE_TAIL, MISSING_PAGE_ACTION, NOT_FOUND_NOTHING_OWED, interruptedBoxLine, paperMissingSummary, notFoundBoxLine, unreadableBoxLine } from "../../lib/missingPage";

export default function NotFoundAddPageLine({
  response,
  onAddPage,
  onGradeRemaining,
}: {
  response: WorksheetGradeResponse | null | undefined;
  onAddPage?: () => void;
  /** GRADE-INTERRUPT-1: present only while the upload is still in page memory — "Grade the remaining N" without choosing a file. */
  onGradeRemaining?: () => void;
}) {
  const sum = paperMissingSummary(response);
  if (!sum) return null;
  return (
    <p className="lt-ct__nfna" data-testid="ct-missing-page">
      {sum.notFound.length > 0 && <b data-testid="ct-missing-page-not-found">{notFoundBoxLine(sum.notFound, sum.notFoundCounted)}</b>}
      {sum.notFound.length > 0 && sum.notFoundCounted && <span className="lt-ct__nfna-sub"> {NOT_FOUND_NOTHING_OWED}</span>}
      {sum.notFound.length > 0 && onAddPage && (
        <span className="lt-ct__nfna-sub">
          {" "}{MISSED_PAGE_LEAD}{" "}
          <button type="button" className="lt-ct__nfna-btn" data-testid="ct-add-page" onClick={onAddPage}>
            {MISSING_PAGE_ACTION}
          </button>{" "}
          {MISSED_PAGE_TAIL}
        </span>
      )}
      {sum.notFound.length > 0 && sum.unreadable.length > 0 && <br />}
      {sum.unreadable.length > 0 && <b data-testid="ct-missing-page-unreadable">{unreadableBoxLine(sum.unreadable)}</b>}
      {sum.unreadable.length > 0 && onAddPage && (
        <>
          {" "}—{" "}
          <button type="button" className="lt-ct__nfna-btn" data-testid={sum.notFound.length > 0 ? "ct-add-clearer" : "ct-add-page"} onClick={onAddPage}>
            {CLEARER_PHOTO_ACTION}
          </button>
        </>
      )}
      {/* GRADE-INTERRUPT-1: questions an interrupted check never reached — not the student's doing; re-marking them is free. */}
      {sum.interrupted.length > 0 && (sum.notFound.length > 0 || sum.unreadable.length > 0) && <br />}
      {sum.interrupted.length > 0 && <b data-testid="ct-missing-page-interrupted">{interruptedBoxLine(sum.interrupted)}</b>}
      {sum.interrupted.length > 0 && onAddPage && (
        <>
          {" "}
          <button type="button" className="lt-ct__nfna-btn" data-testid="ct-add-interrupted" onClick={onAddPage}>
            {INTERRUPTED_UPLOAD_ACTION}
          </button>
        </>
      )}
      {sum.interrupted.length > 0 && onGradeRemaining && (
        <>
          {" "}
          <button type="button" className="lt-ct__nfna-btn" data-testid="ct-grade-remaining" onClick={onGradeRemaining}>
            {gradeRemainingLabel(sum.interrupted.length)}
          </button>
        </>
      )}
    </p>
  );
}
