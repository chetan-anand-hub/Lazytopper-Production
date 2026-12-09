/**
 * REVEAL-ANSWER-1 (owner ruling 9 Dec 2026, 22:41) — the scorecard's "I didn't answer this — show the answer" block.
 *
 * One button per question not marked yet. A tap asks first, in place: "You won't be able to upload an answer for this question
 * afterwards." — and only "Show the answer" goes on (the page then records it on the server and saves the row). The questions
 * already given up are listed with "Not attempted · 0 / N" and their answer: the bank's model answer (an MCQ's options with the
 * ✓ correct answer), or the Answer Checker's stored worked solution — or, when none is on record, that plainly.
 *
 * Styling: the scorecard's own .lt-sc__nfna / .lt-sc__rv* classes (ResultsScorecard's stylesheet).
 */
import { useState } from "react";
import { MathText } from "../question/MathText";
import {
  REVEAL_ALL_ACTION,
  REVEAL_ANSWER_ACTION,
  REVEAL_CONFIRM_ALL_COPY,
  REVEAL_CONFIRM_COPY,
  REVEAL_CONFIRM_NO,
  REVEAL_CONFIRM_YES,
} from "../../lib/revealAnswerCopy";
import type { ScorecardRevealAnswer } from "./scorecardVariants";

const marks = (n: number) => `${n} mark${n === 1 ? "" : "s"}`;

export default function RevealAnswerBlock({ block }: { block: ScorecardRevealAnswer }) {
  // The question being confirmed (its index), or "all" for the paper-level choice.
  const [asking, setAsking] = useState<number | "all" | null>(null);
  const askingItem = asking === "all" ? null : block.items.find((it) => it.index === asking) ?? null;
  const allLabels = block.items.map((it) => it.label).join(", ");
  return (
    <div className="lt-sc__nfna lt-sc__rv" data-testid="sc-reveal-answer">
      {block.items.length > 0 && (
        <>
          <b>Didn&rsquo;t answer {block.items.length === 1 ? "this question" : "some of these"}?</b> You can see the answer now — the
          question then counts as Not attempted · 0.
          <div className="lt-sc__mop-row">
            {block.items.map((it) => (
              <button
                key={it.index}
                type="button"
                className="lt-sc__nfna-btn lt-sc__rv-btn"
                data-testid="sc-reveal-btn"
                aria-label={`${REVEAL_ANSWER_ACTION} for ${it.label}`}
                aria-expanded={asking === it.index}
                disabled={block.busy === true}
                onClick={() => setAsking(it.index)}
              >
                {it.label}: {REVEAL_ANSWER_ACTION}
              </button>
            ))}
          </div>
          {block.onRevealAll && (
            <button
              type="button"
              className="lt-sc__nfna-btn lt-sc__rv-btn lt-sc__rv-all"
              data-testid="sc-reveal-all"
              aria-expanded={asking === "all"}
              disabled={block.busy === true}
              onClick={() => setAsking("all")}
            >
              {REVEAL_ALL_ACTION}
            </button>
          )}
          {asking === "all" && block.onRevealAll && (
            <div className="lt-sc__rv-ask" role="alertdialog" aria-label={REVEAL_ALL_ACTION} data-testid="sc-reveal-confirm">
              <p>
                <b>{allLabels}:</b> {REVEAL_CONFIRM_ALL_COPY}
              </p>
              <div className="lt-sc__mop-row">
                <button
                  type="button"
                  className="lt-sc__nfna-btn lt-sc__rv-yes"
                  data-testid="sc-reveal-yes"
                  disabled={block.busy === true}
                  onClick={() => {
                    setAsking(null);
                    block.onRevealAll?.(block.items.map((it) => it.index));
                  }}
                >
                  {block.busy ? "Saving…" : "Show all answers"}
                </button>
                <button type="button" className="lt-sc__nfna-btn" data-testid="sc-reveal-no" onClick={() => setAsking(null)}>
                  {REVEAL_CONFIRM_NO}
                </button>
              </div>
            </div>
          )}
          {askingItem && (
            <div className="lt-sc__rv-ask" role="alertdialog" aria-label={`${REVEAL_ANSWER_ACTION} for ${askingItem.label}`} data-testid="sc-reveal-confirm">
              <p>
                <b>{askingItem.label}:</b> {REVEAL_CONFIRM_COPY}
              </p>
              <div className="lt-sc__mop-row">
                <button
                  type="button"
                  className="lt-sc__nfna-btn lt-sc__rv-yes"
                  data-testid="sc-reveal-yes"
                  disabled={block.busy === true}
                  onClick={() => {
                    const i = askingItem.index;
                    setAsking(null);
                    block.onReveal?.(i);
                  }}
                >
                  {block.busy ? "Saving…" : REVEAL_CONFIRM_YES}
                </button>
                <button type="button" className="lt-sc__nfna-btn" data-testid="sc-reveal-no" onClick={() => setAsking(null)}>
                  {REVEAL_CONFIRM_NO}
                </button>
              </div>
            </div>
          )}
          {block.error && (
            <p className="lt-sc__rv-err" role="alert" data-testid="sc-reveal-error">
              {block.error}
            </p>
          )}
        </>
      )}
      {block.revealed.map((r) => (
        <div key={r.label} className="lt-sc__rv-ans" data-testid="sc-revealed">
          <div className="lt-sc__rv-head">
            <b>{r.label}</b> <span className="lt-sc__rv-mk">Not attempted · 0 / {marks(r.total)}</span>
          </div>
          {r.model ? (
            <>
              {r.model.options && r.model.options.length > 0 && (
                <ol className="lt-sc__rv-opts">
                  {r.model.options.map((o) => (
                    <li key={o.letter} className={o.correct ? "lt-sc__rv-key" : undefined} data-option={o.letter}>
                      ({o.letter}) <MathText text={o.text} />
                      {o.correct && <span data-testid="sc-revealed-correct"> ✓ correct answer</span>}
                    </li>
                  ))}
                </ol>
              )}
              {r.model.steps.length > 0 && (
                <div className="lt-sc__rv-steps">
                  <div className="lt-sc__rv-lbl">{r.model.generated ? "Model solution" : "Model answer"}</div>
                  {r.model.steps.map((s, i) => (
                    <div key={i} className="lt-sc__rv-step">
                      <MathText text={s} />
                    </div>
                  ))}
                </div>
              )}
              {r.model.finalAnswer && (
                <div className="lt-sc__rv-final">
                  Answer: <MathText text={r.model.finalAnswer} />
                </div>
              )}
              {r.model.generated && (
                <div className="lt-sc__rv-note">LazyTopper&rsquo;s worked solution, written to CBSE step marking — not an official CBSE answer key.</div>
              )}
            </>
          ) : (
            <div className="lt-sc__rv-note">The worked answer for this question isn&rsquo;t on record.</div>
          )}
        </div>
      ))}
    </div>
  );
}
