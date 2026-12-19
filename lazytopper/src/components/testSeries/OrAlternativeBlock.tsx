/**
 * TS-OR-CHOICE-1 - an internal choice on the paper, printed as the CBSE board paper prints it: the question, a centred "OR", then
 * its alternative (with its own figure). ONE question number. Renders NOTHING for a question without an alternative, so every paper
 * without OR choices (every Class 10 paper today) is unchanged. Used by the Chapter Test and Full Mock runners.
 */
import { MathText } from "../question/MathText";
import { QuestionVisualAid } from "../question/QuestionVisualAid";
import type { PersistedWorksheetQuestion } from "../../services/worksheetSessionStore";
import { orAlternativeQuestion } from "../../lib/orChoice";
import "./orChoice.css";

export function OrAlternativeBlock({ question }: { question: PersistedWorksheetQuestion }) {
  const alt = orAlternativeQuestion(question);
  if (!alt) return null;
  return (
    <div className="lt-or" data-testid="or-alternative">
      <div className="lt-or__divider" role="separator" aria-label="or">
        <span className="lt-or__word">OR</span>
      </div>
      <div className="lt-ct__qtext">
        <MathText text={alt.questionText} />
      </div>
      <QuestionVisualAid subject={alt.subject} topicKey={alt.topicKey} questionText={alt.questionText} marks={alt.marks} questionId={String(alt.id)} />
    </div>
  );
}

/** The runner's line under an internal-choice question. */
export const OR_ANSWER_ONE_LINE = "Internal choice: answer EITHER the question OR its alternative — not both. Label your answer with this question's number.";

export function OrAnswerOneNote({ question }: { question: PersistedWorksheetQuestion }) {
  if (!question.orAlternative) return null;
  return (
    <div className="lt-or__note" data-testid="or-answer-one">
      {OR_ANSWER_ONE_LINE}
    </div>
  );
}
