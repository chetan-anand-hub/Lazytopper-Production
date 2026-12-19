import { useEffect, useState } from "react";

import {
  IMPORTANT_2027_LABEL,
  askedInLabel,
  c12TrendTagFor,
  isC12TrendLoaded,
  loadC12TrendTags,
  trendSubjectOf,
} from "../../lib/testSeriesC12/c12TrendTags";
import "./c12TrendChips.css";

/**
 * CHIPS-2027-1 - "Asked in <papers>" and "Important for 2027" (with its reason) on a Class 12 Test Series question.
 * Renders nothing for a Class 10 id (no data is loaded), an untagged id, or while the subject's data is loading.
 * `print` is the calm, ink-light form for the question paper and graded sheet PDFs (the reason is always a visible line there).
 */
export function C12TrendChips({
  questionId,
  variant = "screen",
  own,
}: {
  questionId: string | number;
  variant?: "screen" | "print";
  /** The row's own board paper (pyqYear + pyqSet), named in the Asked-in chip where the bank has a set. */
  own?: { year?: string | number | null; set?: string | number | null };
}) {
  const subject = trendSubjectOf(questionId);
  const [, setVersion] = useState(0);
  useEffect(() => {
    if (!subject || isC12TrendLoaded(subject)) return;
    let live = true;
    void loadC12TrendTags(subject).then(() => {
      if (live) setVersion((v) => v + 1);
    });
    return () => {
      live = false;
    };
  }, [subject]);
  const tag = c12TrendTagFor(questionId);
  if (!tag) return null;
  const asked = askedInLabel(tag.askedIn, own);
  return (
    <div className={`lt-c12chips lt-c12chips--${variant}`} data-testid="c12-trend-chips">
      <div className="lt-c12chips__row">
        {asked && (
          <span className="lt-c12chip lt-c12chip--asked" title={asked} data-testid="c12-chip-asked">
            {asked}
          </span>
        )}
        {tag.important && (
          <span
            className="lt-c12chip lt-c12chip--imp"
            title={tag.important}
            aria-label={`${IMPORTANT_2027_LABEL}: ${tag.important}`}
            data-testid="c12-chip-important"
          >
            {IMPORTANT_2027_LABEL}
          </span>
        )}
      </div>
      {tag.important && (
        <div className="lt-c12chips__why" data-testid="c12-chip-reason">
          {tag.important}
        </div>
      )}
    </div>
  );
}

export default C12TrendChips;
