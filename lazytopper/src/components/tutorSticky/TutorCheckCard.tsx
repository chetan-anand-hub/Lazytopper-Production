import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MathText } from "../question/MathText";
import { trackTutorSticky } from "../../analytics/analytics";
import { selectBankQuestions } from "../../data/bankQuery";
import { ensureBankChapters } from "../../data/bankChapters/loader";
import { gradeCheckPick, letterOf, selectCheckQuestion, type CheckQuestion } from "../../lib/tutorSticky/checkQuestion";
import { istDay, nextFix } from "../../lib/tutorSticky/dailyFix";
import { markFixClearedEverywhere } from "../../lib/tutorSticky/dailyFixCloud";
import { recordAttempt } from "../../services/practiceInsights";
import type { AuthUser } from "../../context/AuthContext";
import type { TutorTurnCheck } from "../../ai/tutorClient";

/** TUTOR-MI-FIX-1 S4 - the attempt surface of a correct one-tap tutor check. */
export const TUTOR_CHECK_SURFACE = "tutor-check";
import { useDailyFix } from "./useDailyFix";
import "./tutorSticky.css";

export const CHECK_RIGHT_COPY = "Right — nice recovery.";
export const CHECK_RIGHT_NEUTRAL_COPY = "Right — nice work.";
export const CHECK_WRONG_COPY = "Not this one — now you know it for the exam.";
/** TUTOR-FIX-1219 (owner ruling 16 Dec) — the FIRST wrong tap: one hint, then another try. */
export const CHECK_TRY_AGAIN_COPY = "Not this one — try once more.";
/** The first wrong tap on a row with no honest hint of its own: the tutor is asked for ONE hint (the #2148 hint path). */
export function checkHintAsk(picked: string): string {
  return `Quick check: I picked ${picked}. A hint please?`;
}

export interface TutorCheckCardProps {
  topicKey: string;
  topicLabel: string;
  subject: "maths" | "science" | "";
  /** The concept the tutor is on: the URL's `concept`, else the anchor question's subtopic. */
  concept?: string | null;
  /** The bank question the thread is about (URL `q`): its subtopic is the concept when none is given. */
  anchorId?: string | null;
  /** Bank ids already offered / anchored in this thread (never offered again). */
  excludeIds: readonly string[];
  /** TUTOR-LOOP-1 - show THIS check again (the student asked for a hint and has not answered it yet). */
  keepId?: string | null;
  /** The daily-fix item this thread is about (URL `fix`), if any: a right answer clears it. */
  fixKey?: string | null;
  uid?: string | null;
  /** TUTOR-MI-FIX-1 S4 - the signed-in student: a RIGHT answer is recorded to their account (absent: nothing recorded). */
  user?: AuthUser | null;
  /** The checked question was offered (its id), so the thread never repeats it. */
  onOffered: (id: string) => void;
  /** The student asks the tutor to explain the answer. */
  onAsk: (text: string) => void;
  /** TUTOR-QUICKCHECK-CTX-1 - the student tapped an option (its text and the verdict), so the tutor can be told. */
  onPicked?: (pick: string, correct: boolean) => void;
  /** The check finished (right, wrong) or there was nothing honest to ask (null). */
  onResolved: (correct: boolean | null) => void;
}

/**
 * TUTOR-STICKY-1 — "Every explanation ends in a one-tap check". Offered under the tutor's reply: ONE
 * similar bank question (objective, same concept when the bank has one), graded instantly on the device.
 * The bank's own key decides right and wrong; nothing is sent to a model. A RIGHT answer is recorded as a
 * graded attempt (TUTOR-MI-FIX-1 S4); a wrong one records nothing.
 */
export default function TutorCheckCard(props: TutorCheckCardProps) {
  const { topicKey, subject, concept, anchorId, excludeIds, keepId, fixKey, uid, user = null, onOffered, onPicked, onAsk, onResolved, topicLabel } = props;
  const [question, setQuestion] = useState<CheckQuestion | null | undefined>(undefined);
  const [picked, setPicked] = useState<number | null>(null);
  // TUTOR-FIX-1219 — the first wrong tap (its index): the hint shows and the student tries again.
  const [firstWrong, setFirstWrong] = useState<number | null>(null);
  // Held in refs so a parent re-render never re-runs the (once per mounted card) selection.
  const excludeRef = useRef(excludeIds);
  const onOfferedRef = useRef(onOffered);
  const onResolvedRef = useRef(onResolved);
  useEffect(() => {
    excludeRef.current = excludeIds;
    onOfferedRef.current = onOffered;
    onResolvedRef.current = onResolved;
  });

  useEffect(() => {
    let live = true;
    void (async () => {
      let chosen: CheckQuestion | null = null;
      try {
        await ensureBankChapters([topicKey]);
        const rows = selectBankQuestions({
          subject: subject === "maths" ? "Maths" : subject === "science" ? "Science" : undefined,
          topicKeys: [topicKey],
          format: "MCQ",
        });
        const anchorRow = anchorId ? rows.find((r) => String(r.id) === anchorId) : undefined;
        const kept = keepId ? rows.filter((r) => String(r.id) === keepId) : [];
        chosen = selectCheckQuestion({
          rows: kept.length > 0 ? kept : rows,
          concept: concept || (anchorRow ? String(anchorRow.subtopic ?? "") : ""),
          excludeIds: kept.length > 0 ? [] : anchorId ? [...excludeRef.current, anchorId] : excludeRef.current,
        });
      } catch {
        chosen = null; // no bank, no check: the tutor simply carries on
      }
      if (!live) return;
      setPicked(null); // a new question (the concept changed) never inherits the last one's tap
      setFirstWrong(null);
      setQuestion(chosen);
      if (chosen) {
        onOfferedRef.current(chosen.id);
        trackTutorSticky("tutor_check_shown", { surface: "tutor" });
      } else {
        onResolvedRef.current(null);
      }
    })();
    return () => {
      live = false;
    };
    // The selection runs once per mounted card (the parent keys the card by tutor turn).
  }, [topicKey, subject, concept, anchorId, keepId]);

  if (!question) return null;
  const answered = picked !== null;
  const correct = answered ? gradeCheckPick(question, picked) : false;

  // TUTOR-LOOP-1: the tutor already gave a hint on this very question (the card was kept for another try).
  const helped = !!keepId && question.id === keepId;
  const choose = (i: number) => {
    if (answered || i === firstWrong) return;
    const ok = gradeCheckPick(question, i);
    // TUTOR-FIX-1219 (owner ruling 16 Dec: one hint first, then the answer with a full explanation). The FIRST wrong
    // tap reveals nothing: the row's own hint shows and the student tries again. A row with no honest hint asks the
    // tutor for ONE (the TUTOR-LOOP-1 path: the same card comes back under the hint, kept, and `helped`). Nothing is
    // recorded and the card is not resolved yet. A wrong tap after any hint shows the key, as before.
    if (!ok && firstWrong === null && !helped) {
      setFirstWrong(i);
      if (!question.hint) onAsk(checkHintAsk(letterOf(i)));
      return;
    }
    setPicked(i);
    if (ok) {
      trackTutorSticky("tutor_check_correct", { surface: "tutor" });
      // TUTOR-MI-FIX-1 S4 (owner ruling 13 Dec) - a CORRECT check is a real graded answer: it is recorded to the
      // account through the same attempt front door graded practice uses (1/1, the bank id), so Mistake
      // Intelligence's won-back rule shrinks that concept's open gap. It never touches a past paper's marks.
      // A wrong pick records nothing (the check stays a check, not a grade).
      // TUTOR-LOOP-1: a right tap AFTER the tutor helped on this very question is not evidence of mastery: not recorded.
      // TUTOR-FIX-1219: likewise a right tap after the card's own hint.
      if (!helped && firstWrong === null) recordAttempt(user, {
        subject: subject === "science" ? "science" : "maths",
        topic: topicLabel,
        topicKey,
        question: question.questionText,
        questionId: question.id,
        marksScored: 1,
        marksAvailable: 1,
        mode: "mcq",
        surface: TUTOR_CHECK_SURFACE,
        submissionId: question.id,
      });
      // Only a question on the SAME concept counts as working through the lost mark; a chapter fallback does not.
      if (!helped && firstWrong === null && uid && fixKey && question.sameConcept) markFixClearedEverywhere(uid, fixKey, istDay(Date.now()));
    }
    onPicked?.(question.options[i], ok);
    onResolvedRef.current(ok);
  };

  return (
    <section className="lt-tchk" aria-label="Quick check" data-testid="tutor-check">
      <p className="lt-tchk__kicker">
        {question.sameConcept && question.subtopic ? `Quick check · ${question.subtopic}` : `Quick check · ${topicLabel}`}
      </p>
      <div className="lt-tchk__q">
        <MathText text={question.questionText} />
      </div>
      <ul className="lt-tchk__opts" role="list">
        {question.options.map((o, i) => {
          const state = !answered
            ? i === firstWrong ? " lt-tchk__opt--wrong" : ""
            : i === question.correctIndex ? " lt-tchk__opt--right" : i === picked || i === firstWrong ? " lt-tchk__opt--wrong" : "";
          return (
            <li key={i}>
              <button
                type="button"
                className={`lt-tchk__opt${state}`}
                disabled={answered || i === firstWrong}
                data-testid={`tutor-check-opt-${i}`}
                onClick={() => choose(i)}
              >
                <span className="lt-tchk__letter">{letterOf(i)}.</span>
                <span>
                  <MathText text={o} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {!answered && firstWrong !== null ? (
        <div role="status" data-testid="tutor-check-hint">
          <p className="lt-tchk__res lt-tchk__res--wrong">{CHECK_TRY_AGAIN_COPY}</p>
          {question.hint ? (
            <p className="lt-tchk__res">
              Hint: <MathText text={question.hint} />
            </p>
          ) : null}
        </div>
      ) : null}
      {answered ? (
        <div role="status" data-testid="tutor-check-result">
          <p className={`lt-tchk__res ${correct ? "lt-tchk__res--right" : "lt-tchk__res--wrong"}`}>
            {correct ? (question.sameConcept ? CHECK_RIGHT_COPY : CHECK_RIGHT_NEUTRAL_COPY) : `${CHECK_WRONG_COPY} The answer is ${letterOf(question.correctIndex)}.`}
          </p>
          {!correct && question.explanation && !/^the correct answer/i.test(question.explanation) ? (
            <p className="lt-tchk__res lt-tchk__res--wrong">
              <MathText text={question.explanation} />
            </p>
          ) : null}
          {!correct ? (
            <button
              type="button"
              className="lt-tchk__btn"
              data-testid="tutor-check-explain"
              onClick={() => onAsk(`Quick check: Why is the answer ${letterOf(question.correctIndex)}? Please explain simply.`)}
            >
              Explain this one
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/**
 * TUTOR-QUICKCHECK-CTX-1 - a check the student asked the tutor about, kept in the thread above their message
 * (the live card goes away when the thread moves on, which left "Why is the answer B?" with no question in
 * sight). Read-only. The key shows only when the student had tapped an option.
 */
export function TutorCheckRecap({ topicKey, check }: { topicKey: string; check: TutorTurnCheck }) {
  const [question, setQuestion] = useState<CheckQuestion | null>(null);
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        await ensureBankChapters([topicKey]);
        const row = selectBankQuestions({ topicKeys: [topicKey], format: "MCQ" }).find((r) => String(r.id) === check.q);
        if (live) setQuestion(row ? selectCheckQuestion({ rows: [row] }) : null);
      } catch {
        /* no bank, no recap: the message itself still shows */
      }
    })();
    return () => {
      live = false;
    };
  }, [topicKey, check.q]);
  if (!question) return null;
  const tapped = typeof check.correct === "boolean";
  return (
    <section className="lt-tchk" aria-label="Quick check you asked about" data-testid="tutor-check-recap">
      <p className="lt-tchk__kicker">Quick check{question.subtopic ? ` · ${question.subtopic}` : ""}</p>
      <div className="lt-tchk__q">
        <MathText text={question.questionText} />
      </div>
      <ul className="lt-tchk__opts" role="list">
        {question.options.map((o, i) => {
          const right = tapped && i === question.correctIndex;
          const wrong = tapped && !right && o === check.pick;
          return (
            <li key={i} className={`lt-tchk__opt lt-tchk__opt--static${right ? " lt-tchk__opt--right" : wrong ? " lt-tchk__opt--wrong" : ""}`}>
              <span className="lt-tchk__letter">{letterOf(i)}.</span>
              <span>
                <MathText text={o} />
                {right ? <span className="lt-tchk__tag"> (correct answer)</span> : wrong ? <span className="lt-tchk__tag"> (your pick)</span> : null}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * TUTOR-STICKY-1 — "after the tutor explains, offer the next". Rendered only on a thread opened from the
 * daily-fix card (URL `fix`), once the explanation and its check are done: a link to the next lost mark
 * the student has not cleared today. Renders nothing when there is no next one.
 */
export function TutorNextFix({ fixKey }: { fixKey: string }) {
  const state = useDailyFix();
  const next = state && state.access === "open" ? nextFix(state.items, fixKey) : null;
  if (!next) return null;
  return (
    <section className="lt-tnext" aria-label="Next lost mark" data-testid="tutor-next-fix">
      <p className="lt-tnext__p">Next lost mark: {next.line}</p>
      <Link
        to={next.path}
        className="lt-tnext__cta"
        data-testid="tutor-next-fix-go"
        onClick={() => trackTutorSticky("tutor_daily_fix_tap", { surface: "tutor", cta: "next" })}
      >
        Fix the next one
      </Link>
    </section>
  );
}
