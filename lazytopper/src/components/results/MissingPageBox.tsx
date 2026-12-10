/**
 * MISSING-PAGE-1 (owner rulings A, 10 Dec 2026) — the scorecard's ONE block for answers the grader could not find or read, on
 * every grading surface (the Universal <ResultsScorecard>):
 *
 *     Q14, Q22 · No answer found on your pages
 *     Q31 · Page too blurry to read
 *     [ Upload the missing / clearer page ]
 *
 * A single-question check says "We couldn't find / read your answer — upload it again" with "Upload it again". The existing
 * "Mark it on your photo" row and "I didn't answer this — show the answer" sit INSIDE the same block, under a quiet rule — one
 * coherent block, never three stacked boxes. Nothing here grades: the host's `onUpload` opens the one-page upload.
 *
 * Styling: the scorecard's own .lt-sc__nfna / .lt-sc__mp* / .lt-sc__mop* classes (ResultsScorecard's stylesheet).
 */
import { MISSING_PAGE_ACTION, SINGLE_REUPLOAD_ACTION, SINGLE_REUPLOAD_LINE } from "../../lib/missingPage";
import { MARK_ON_PHOTO_ACTION } from "../../services/markOnPhoto";
import RevealAnswerBlock from "./RevealAnswerBlock";
import type { ScorecardMarkOnPhoto, ScorecardMissingPage, ScorecardRevealAnswer } from "./scorecardVariants";

export default function MissingPageBox({
  box,
  markOnPhoto,
  reveal,
}: {
  box: ScorecardMissingPage;
  markOnPhoto: ScorecardMarkOnPhoto | null;
  reveal: ScorecardRevealAnswer | null;
}) {
  const showMark = !!markOnPhoto && markOnPhoto.items.length > 0;
  const showReveal = !!reveal && (reveal.items.length > 0 || reveal.revealed.length > 0);
  return (
    <div className="lt-sc__nfna lt-sc__mp" data-testid="sc-missing-page">
      {box.single ? (
        <b className="lt-sc__mp-line" data-testid="sc-missing-page-single">{SINGLE_REUPLOAD_LINE}</b>
      ) : (
        <>
          {box.notFoundLine && <span className="lt-sc__mp-line" data-testid="sc-missing-page-not-found">{box.notFoundLine}</span>}
          {box.unreadableLine && <span className="lt-sc__mp-line" data-testid="sc-missing-page-unreadable">{box.unreadableLine}</span>}
        </>
      )}
      {box.onUpload && (
        <button
          type="button"
          className="lt-sc__nfna-btn lt-sc__mp-btn"
          data-testid="sc-missing-page-btn"
          disabled={box.busy === true}
          onClick={() => box.onUpload?.()}
        >
          {box.busy ? "Marking…" : box.single ? SINGLE_REUPLOAD_ACTION : MISSING_PAGE_ACTION}
        </button>
      )}
      {box.error && <p className="lt-sc__mp-err" role="alert">{box.error}</p>}
      {showMark && (
        <div className="lt-sc__mp-or" data-testid="sc-mark-on-photo">
          Or <b>{MARK_ON_PHOTO_ACTION.toLowerCase()}</b> — point to the answer on a page you already sent:
          <div className="lt-sc__mop-row">
            {markOnPhoto!.items.map((it) => (
              <button
                key={it.index}
                type="button"
                className="lt-sc__nfna-btn lt-sc__mop-btn"
                data-testid="sc-mark-on-photo-btn"
                aria-label={`${MARK_ON_PHOTO_ACTION} for ${it.label}`}
                disabled={markOnPhoto!.busy === true}
                onClick={() => markOnPhoto!.onMark(it.index)}
              >
                {it.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {showReveal && <RevealAnswerBlock block={reveal!} nested />}
    </div>
  );
}
