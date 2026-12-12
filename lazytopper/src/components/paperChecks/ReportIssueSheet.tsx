/**
 * ReportIssueSheet - CHECKS-POLICY-1 (owner ruling 4): "Report a marking issue". The student ticks the question(s) (at most 10) and
 * writes a short reason; the report goes to the owner's admin list. Nothing is promised here: the owner answers (a free re-mark, or
 * no change with a short reply) and the answer shows on the scorecard.
 */
import { useEffect, useRef, useState } from "react";
import { REPORT_QUESTIONS_MAX, REPORT_REASON_MAX, sendMarkingReport, type MarkingReportRow } from "./markingReportsClient";
import { REPORT_ISSUE_ACTION } from "../../lib/checksPolicy/checksPolicy";

export const REPORT_SHEET_LEAD = "Tick the question(s) you think were marked wrongly and tell us why in a line. We'll look at it and reply here.";
export const REPORT_SENT_LINE = "Sent. We'll reply on this scorecard.";

export default function ReportIssueSheet({
  worksheetId,
  paperCode = null,
  paperTitle = null,
  rows,
  onClose,
  onSent,
  send = sendMarkingReport,
}: {
  worksheetId: string;
  paperCode?: string | null;
  paperTitle?: string | null;
  rows: ReadonlyArray<MarkingReportRow>;
  onClose: () => void;
  onSent: () => void;
  send?: typeof sendMarkingReport;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const first = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toggle = (q: number) =>
    setPicked((p) => (p.includes(q) ? p.filter((x) => x !== q) : p.length >= REPORT_QUESTIONS_MAX ? p : [...p, q].sort((a, b) => a - b)));
  const ready = picked.length > 0 && reason.trim().length >= 3 && !busy;

  const submit = async () => {
    if (!ready) return;
    setBusy(true);
    setError(null);
    const r = await send({ worksheetId, paperCode, ...(paperTitle ? { paperTitle } : {}), questions: picked, reason: reason.trim(), rows: rows.filter((x) => picked.includes(x.q)) });
    setBusy(false);
    if (r.ok) onSent();
    else setError(r.message);
  };

  return (
    <div className="lt-pcx-sheet" role="dialog" aria-modal="true" aria-labelledby="lt-pcx-sheet-h" data-testid="report-issue-sheet">
      <div className="lt-pcx-sheet__card">
        <h2 id="lt-pcx-sheet-h" className="lt-pcx-sheet__h">
          {REPORT_ISSUE_ACTION}
          {paperCode ? <span className="lt-pcx-sheet__code"> · {paperCode}</span> : null}
        </h2>
        <p className="lt-pcx-sheet__lead">{REPORT_SHEET_LEAD}</p>
        <fieldset className="lt-pcx-sheet__qs">
          <legend className="lt-pcx-sheet__legend">Questions</legend>
          {rows.map((r, i) => (
            <button
              key={r.q}
              ref={i === 0 ? first : undefined}
              type="button"
              className={`lt-pcx-sheet__q${picked.includes(r.q) ? " is-on" : ""}`}
              aria-pressed={picked.includes(r.q)}
              onClick={() => toggle(r.q)}
              data-testid={`report-q-${r.q}`}
            >
              <span className="lt-pcx-sheet__qn">Q{r.q}</span>
              {r.awarded !== null && r.total !== null && <span className="lt-pcx-sheet__qm">{r.awarded}/{r.total}</span>}
            </button>
          ))}
        </fieldset>
        <label className="lt-pcx-sheet__label" htmlFor="lt-pcx-reason">
          Why do you think it's wrong?
        </label>
        <textarea
          id="lt-pcx-reason"
          className="lt-pcx-sheet__reason"
          rows={3}
          maxLength={REPORT_REASON_MAX}
          value={reason}
          placeholder="For example: my final answer matches, but step 2 was marked wrong."
          onChange={(e) => setReason(e.target.value)}
          data-testid="report-reason"
        />
        <p className="lt-pcx-sheet__count">{reason.length}/{REPORT_REASON_MAX}</p>
        {error && (
          <p className="lt-pcx-sheet__error" role="alert" data-testid="report-error">
            {error}
          </p>
        )}
        <div className="lt-pcx-sheet__actions">
          <button type="button" className="lt-pcx__btn" disabled={!ready} onClick={submit} data-testid="report-send">
            {busy ? "Sending…" : "Send report"}
          </button>
          <button type="button" className="lt-pcx__link" onClick={onClose} data-testid="report-cancel">
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
