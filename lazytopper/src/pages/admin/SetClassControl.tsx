/**
 * SetClassControl — ADMIN-SET-CLASS-1. A per-row "Set class" control on the admin Students table.
 *
 * Opens a confirm dialog that shows where the student came from (landing page, campaign), the class choice, the
 * "correct the sign-up class" checkbox (default OFF), what it does to a trial, and a REQUIRED reason. Nothing is sent
 * until the admin confirms; the server decides and audits everything. The table row is clickable (it opens the
 * detail panel), so every click and key inside this control stays inside it.
 */
import { useRef, useState } from "react";
import type { AdSourceFields } from "./adSourceNames";
import {
  SET_CLASS_MAX_REASON,
  cleanSetClassReason,
  postSetClass,
  setClassConfirmLine,
  setClassDoneLine,
  sourceEvidence,
  trialNote,
  type ClassValue,
} from "./adminSetClassModel";

type Step = { kind: "closed" } | { kind: "open" } | { kind: "sending" } | { kind: "done"; line: string };

export default function SetClassControl({
  uid,
  studentLabel,
  currentClass,
  signupClassSaved,
  source,
  getToken,
  onChanged,
}: {
  uid: string;
  /** How the student is named on screen (masked contact plus uid). */
  studentLabel: string;
  /** The stored class; null = no class saved (treated as Class 10). */
  currentClass: ClassValue | null;
  /** The record already carries a sign-up class (permanent): the checkbox is disabled. */
  signupClassSaved: boolean;
  source: AdSourceFields | null | undefined;
  getToken: () => Promise<string | null>;
  onChanged: () => void;
}) {
  const [step, setStep] = useState<Step>({ kind: "closed" });
  const [to, setTo] = useState<ClassValue>(currentClass === "12" ? "10" : "12");
  const [correctSignup, setCorrectSignup] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);

  const clean = cleanSetClassReason(reason);
  // The sign-up class can only be recorded while the record has none (it is permanent; the server refuses otherwise).
  const canCorrectSignup = !signupClassSaved;

  async function confirm() {
    if (inFlight.current || !clean) return;
    inFlight.current = true;
    setError(null);
    setStep({ kind: "sending" });
    const out = await postSetClass({ uid, studentClass: to, reason: clean, correctSignupClass: canCorrectSignup && correctSignup }, getToken);
    inFlight.current = false;
    if (out.ok) {
      setStep({ kind: "done", line: setClassDoneLine(studentLabel, out.result) });
      if (out.result.changed) onChanged();
    } else {
      setError(out.error);
      setStep({ kind: "open" });
    }
  }

  return (
    <div
      className="sa-setclass"
      data-testid="sa-setclass"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {step.kind === "closed" ? (
        <button type="button" className="sa-btn sa-btn-small" onClick={() => setStep({ kind: "open" })}>
          Set class
        </button>
      ) : step.kind === "done" ? (
        <p className="sa-setclass-done" role="status" data-testid="sa-setclass-done">
          {step.line}
        </p>
      ) : (
        <div className="sa-setclass-dialog" role="dialog" aria-label="Set class" data-testid="sa-setclass-dialog">
          <p className="sa-setclass-title">Set class — {studentLabel}</p>
          <ul className="sa-setclass-source" data-testid="sa-setclass-source">
            {sourceEvidence(source).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <fieldset className="sa-setclass-choice">
            <legend>New class</legend>
            {(["10", "12"] as const).map((c) => (
              <label key={c} className="sa-setclass-option">
                <input type="radio" name={`sa-setclass-${uid}`} value={c} checked={to === c} onChange={() => setTo(c)} />
                Class {c}
              </label>
            ))}
          </fieldset>
          <label className="sa-setclass-option">
            <input
              type="checkbox"
              checked={canCorrectSignup && correctSignup}
              disabled={!canCorrectSignup}
              onChange={(e) => setCorrectSignup(e.target.checked)}
            />
            Correct the sign-up class too
          </label>
          {!canCorrectSignup && <p className="sa-muted">The sign-up class is already recorded and cannot be changed.</p>}
          <p className="sa-muted" data-testid="sa-setclass-trial">
            {trialNote(to, canCorrectSignup && correctSignup)}
          </p>
          <label className="sa-setclass-reason">
            Reason (required)
            <input
              className="sa-extend-input"
              type="text"
              maxLength={SET_CLASS_MAX_REASON}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
          <p className="sa-setclass-confirm" data-testid="sa-setclass-confirm">
            {setClassConfirmLine(studentLabel, currentClass, to, canCorrectSignup && correctSignup)}
          </p>
          {error && (
            <p className="sa-error" role="alert">
              {error}
            </p>
          )}
          <div className="sa-setclass-actions">
            <button type="button" className="sa-btn" disabled={!clean || step.kind === "sending"} onClick={() => void confirm()}>
              {step.kind === "sending" ? "Saving…" : "Confirm"}
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-plain"
              disabled={step.kind === "sending"}
              onClick={() => {
                setError(null);
                setStep({ kind: "closed" });
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
