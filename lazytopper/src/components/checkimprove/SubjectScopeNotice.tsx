/**
 * SUBJECT-SCOPE-1 — the Answer Checker's honest notice when what the student sent is not a subject
 * LazyTopper checks (detect read it as "Other: <subject>", server/grading/subjectScope.cjs).
 *
 *   · every question is from another subject (one question, or a whole paper) → the message, and the
 *     page sends NO grade (nothing graded, nothing charged, nothing recorded);
 *   · a mixed paper → the Maths / Science questions are graded; the others are listed here as
 *     "Not checked — outside Maths and Science" and the grade route returns them uncharged.
 *
 * Styling is class-based (a scoped <style> block, the PaperMarksEditor convention) — CLAUDE.md §7.
 */
import { OUT_OF_SCOPE_ROW_COPY, SUBJECTS_PHRASE, outOfScopeMessage } from "../../config/subjectScope";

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
`;

export default function SubjectScopeNotice({ questions }: { questions: ReadonlyArray<ScopeReadQuestion> | null | undefined }) {
  const { outOfScope, allOutOfScope } = scopeSplit(questions);
  if (outOfScope.length === 0) return null;
  if (allOutOfScope) {
    return (
      <>
        <style>{CSS}</style>
        <div className="lt-ssn" role="status" data-testid="ci-out-of-scope">
          {outOfScopeMessage(sharedSubject(outOfScope), outOfScope.length)}
          <div className="lt-ssn-line">Nothing was marked.</div>
        </div>
      </>
    );
  }
  return (
    <>
      <style>{CSS}</style>
      <div className="lt-ssn-mixed" data-testid="ci-out-of-scope-rows">
        {outOfScope.map((q) => `Q${q.questionNumber}`).join(", ")}: {OUT_OF_SCOPE_ROW_COPY}. Only the {SUBJECTS_PHRASE} answers will be marked.
      </div>
    </>
  );
}
