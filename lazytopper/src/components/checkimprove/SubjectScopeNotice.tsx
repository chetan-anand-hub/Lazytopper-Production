/**
 * SUBJECT-SCOPE-1 — the Answer Checker's honest notice when what the student sent is not a subject
 * LazyTopper checks (detect read it as "Other: <subject>", server/grading/subjectScope.cjs).
 *
 *   · every question is from another subject (one question, or a whole paper) → the message, and the
 *     page sends NO grade (nothing graded, nothing charged, nothing recorded);
 *   · a mixed paper → the Maths / Science questions are graded; the others are listed here as
 *     "Not checked — outside Maths and Science" and the grade route returns them uncharged.
 *   · review B1: a wrong read must never strand a real Maths / Science student — every flagged question
 *     carries "It's Maths / It's Science — check it anyway", which clears its flag (it is then graded and
 *     charged like any other question).
 *
 * Styling is class-based (a scoped <style> block, the PaperMarksEditor convention) — CLAUDE.md §7.
 */
import { OUT_OF_SCOPE_ROW_COPY, SUBJECT_SCOPE, SUBJECTS_PHRASE, outOfScopeMessage } from "../../config/subjectScope";

/** A subject LazyTopper checks (config/subjectScope.ts). */
export type ScopeSubject = (typeof SUBJECT_SCOPE.subjects)[number];

/** Review B1 — the student's way out of a wrong "another subject" read. */
export function checkAnywayLabel(subject: ScopeSubject): string {
  return `It's ${subject} — check it anyway`;
}

export interface ScopeReadQuestion {
  questionNumber: number;
  outOfScope?: boolean;
  otherSubject?: string;
}

export interface ScopeSplit {
  /** The questions the read placed in another subject, in paper order. */
  outOfScope: ScopeReadQuestion[];
  /** True when there is at least one question and EVERY one is out of scope → grade nothing. */
  allOutOfScope: boolean;
}

/** Pure: which read questions are out of scope. */
export function scopeSplit(questions: ReadonlyArray<ScopeReadQuestion> | null | undefined): ScopeSplit {
  const list = questions ?? [];
  const out = list.filter((q) => q.outOfScope === true);
  return { outOfScope: out, allOutOfScope: list.length > 0 && out.length === list.length };
}

/** The one subject every out-of-scope question shares, or null (none named, or they differ). */
function sharedSubject(qs: ScopeReadQuestion[]): string | null {
  const names = new Set(qs.map((q) => (q.otherSubject ?? "").trim()).filter(Boolean));
  return names.size === 1 && qs.every((q) => (q.otherSubject ?? "").trim()) ? [...names][0] : null;
}

const CSS = `
.lt-ssn{background:#fff8e6;border:1px solid #f0d9a6;border-radius:10px;padding:12px 14px;font-size:13px;line-height:1.5;color:#15233a;overflow-wrap:anywhere}
.lt-ssn-line{margin-top:4px;font-size:12.5px;color:#5b6475}
.lt-ssn-mixed{margin-top:6px;font-size:12.5px;color:#5b6475}
.lt-ssn-rows{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.lt-ssn-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.lt-ssn-acts{display:flex;flex-wrap:wrap;gap:6px}
.lt-ssn-btn{border:1px solid #c9d3e3;background:#ffffff;color:#15233a;border-radius:8px;padding:6px 10px;font:600 12px/1.2 inherit;cursor:pointer;min-height:32px}
.lt-ssn-btn:hover{border-color:#2fae6f}
`;

function Actions({ index, label, onCheckAnyway }: { index: number; label: string; onCheckAnyway?: (index: number, subject: ScopeSubject) => void }) {
  if (!onCheckAnyway) return null;
  return (
    <span className="lt-ssn-acts">
      {SUBJECT_SCOPE.subjects.map((subj) => (
        <button
          key={subj}
          type="button"
          className="lt-ssn-btn"
          aria-label={`${label}: ${checkAnywayLabel(subj)}`}
          data-testid={`ci-check-anyway-${index}-${subj}`}
          onClick={() => onCheckAnyway(index, subj)}
        >
          {checkAnywayLabel(subj)}
        </button>
      ))}
    </span>
  );
}

export default function SubjectScopeNotice({
  questions,
  onCheckAnyway,
}: {
  questions: ReadonlyArray<ScopeReadQuestion> | null | undefined;
  /** Review B1 — clears question `index`'s flag (index into `questions`) and files it under `subject`. */
  onCheckAnyway?: (index: number, subject: ScopeSubject) => void;
}) {
  const { outOfScope, allOutOfScope } = scopeSplit(questions);
  if (outOfScope.length === 0) return null;
  const flagged = (questions ?? []).map((q, index) => ({ q, index })).filter((x) => x.q.outOfScope === true);
  if (allOutOfScope) {
    return (
      <>
        <style>{CSS}</style>
        <div className="lt-ssn" role="status" data-testid="ci-out-of-scope">
          {outOfScopeMessage(sharedSubject(outOfScope), outOfScope.length)}
          <div className="lt-ssn-line">Nothing was marked.</div>
          {onCheckAnyway && flagged.length === 1 ? (
            <div className="lt-ssn-line"><Actions index={flagged[0].index} label="This question" onCheckAnyway={onCheckAnyway} /></div>
          ) : onCheckAnyway ? (
            <ul className="lt-ssn-rows">
              {flagged.map(({ q, index }) => (
                <li className="lt-ssn-row" key={index}>
                  <span>Q{q.questionNumber}</span>
                  <Actions index={index} label={`Q${q.questionNumber}`} onCheckAnyway={onCheckAnyway} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </>
    );
  }
  return (
    <>
      <style>{CSS}</style>
      <div className="lt-ssn-mixed" data-testid="ci-out-of-scope-rows">
        <div data-testid="ci-out-of-scope-rows-line">
          {outOfScope.map((q) => `Q${q.questionNumber}`).join(", ")}: {OUT_OF_SCOPE_ROW_COPY}. Only the {SUBJECTS_PHRASE} answers will be marked.
        </div>
        {onCheckAnyway ? (
          <ul className="lt-ssn-rows">
            {flagged.map(({ q, index }) => (
              <li className="lt-ssn-row" key={index}>
                <span>Q{q.questionNumber}</span>
                <Actions index={index} label={`Q${q.questionNumber}`} onCheckAnyway={onCheckAnyway} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </>
  );
}
