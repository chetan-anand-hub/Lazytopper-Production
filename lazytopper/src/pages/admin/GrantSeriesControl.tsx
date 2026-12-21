/**
 * GrantSeriesControl - ADMIN-GRANT-SERIES-1. "Give a Test Series free" on one student's admin detail panel, next to Extend Premium.
 *
 * Two steps: pick the series, then confirm one line naming the series and the (always masked) account. The request id is minted when
 * that line appears and reused for a retry, so a double-click or a retry is the same request and the server applies it once.
 */
import { useRef, useState } from "react";
import { newRequestId } from "./adminExtendModel";
import {
  GRANT_SERIES_OPTIONS,
  grantConfirmLine,
  grantDoneLine,
  postGrantSeries,
  type GrantSeriesSku,
} from "./adminGrantSeriesModel";

type Request = { sku: GrantSeriesSku; requestId: string };
type Step =
  | { kind: "edit" }
  | { kind: "confirm"; sku: GrantSeriesSku; requestId: string }
  | { kind: "sending"; sku: GrantSeriesSku; requestId: string }
  | { kind: "done"; line: string }
  | { kind: "error"; message: string; retry: Request | null };

export default function GrantSeriesControl({
  uid,
  maskedLabel,
  getToken,
}: {
  uid: string;
  /** The account, masked even when the admin pressed Reveal, plus uid. */
  maskedLabel: string;
  getToken: () => Promise<string | null>;
}) {
  const [sku, setSku] = useState<GrantSeriesSku | "">("");
  const [step, setStep] = useState<Step>({ kind: "edit" });
  const inFlight = useRef(false);

  async function send(req: Request) {
    if (inFlight.current) return;
    inFlight.current = true;
    setStep({ kind: "sending", sku: req.sku, requestId: req.requestId });
    const out = await postGrantSeries({ uid, sku: req.sku, requestId: req.requestId }, getToken);
    inFlight.current = false;
    if (out.ok) setStep({ kind: "done", line: grantDoneLine(maskedLabel, out) });
    // A network failure or a 5xx may have applied it: retrying with the SAME id is safe.
    else setStep({ kind: "error", message: out.error, retry: out.status === null || out.status >= 500 ? req : null });
  }

  const back = () => setStep({ kind: "edit" });
  return (
    <section className="sa-extend" aria-label="Give a Test Series free" data-testid="sa-grant-series">
      <h3 className="sa-extend-title">Give a Test Series (free)</h3>
      <div className="sa-extend-row">
        {step.kind === "edit" ? (
          <>
            <label className="sa-extend-field sa-extend-grow">
              Series
              <select className="sa-extend-input" value={sku} onChange={(e) => setSku(e.target.value as GrantSeriesSku | "")}>
                <option value="">Choose a series</option>
                {GRANT_SERIES_OPTIONS.map((o) => (
                  <option key={o.sku} value={o.sku}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            {/* Keyed: without keys React reuses this DOM button as Confirm, keyboard focus stays on it and a second Enter would grant. */}
            <button
              key="give"
              type="button"
              className="sa-btn"
              disabled={!sku}
              onClick={() => sku && setStep({ kind: "confirm", sku, requestId: newRequestId() })}
            >
              Give free
            </button>
          </>
        ) : step.kind === "confirm" || step.kind === "sending" ? (
          <>
            <p className="sa-extend-confirm sa-extend-full" data-testid="sa-grant-series-confirm">
              {grantConfirmLine(maskedLabel, step.sku)}
            </p>
            <button key="confirm" type="button" className="sa-btn" disabled={step.kind === "sending"} onClick={() => void send(step)}>
              {step.kind === "sending" ? "Giving…" : "Confirm"}
            </button>
            <button type="button" className="sa-btn sa-btn-plain" disabled={step.kind === "sending"} onClick={back}>
              Cancel
            </button>
          </>
        ) : step.kind === "done" ? (
          <>
            <p className="sa-extend-done sa-extend-full" role="status" data-testid="sa-grant-series-done">
              {step.line}
            </p>
            <button type="button" className="sa-btn sa-btn-plain" onClick={back}>
              Give another
            </button>
          </>
        ) : (
          <>
            <p className="sa-error sa-extend-full" role="alert">
              {step.message}
            </p>
            {step.retry && (
              <button key="retry" type="button" className="sa-btn" onClick={() => step.retry && void send(step.retry)}>
                Retry (same request)
              </button>
            )}
            <button type="button" className="sa-btn sa-btn-plain" onClick={back}>
              Back
            </button>
          </>
        )}
      </div>
    </section>
  );
}
