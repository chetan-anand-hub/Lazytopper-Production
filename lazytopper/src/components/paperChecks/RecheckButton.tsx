/**
 * RecheckButton - CHECKS-POLICY-1 (owner ruling 5): "Check again after fixing — ₹29 + GST" where the upload would be, on a full paper
 * whose included check is used. Tiny on purpose: the purchase code (recheckBuy -> services/checkout) loads only on the tap. The SERVER
 * prices it, decides the paper and grants the check; `onPaid` re-reads the server's count so the upload comes back.
 */
import { useState } from "react";
import { RECHECK_OFFER_LABEL } from "../../lib/checksPolicy/checksPolicy";
import "./paperChecks.css";

export default function RecheckButton({ worksheetId, onPaid, testId = "recheck-buy" }: { worksheetId: string; onPaid?: () => void; testId?: string }) {
  const [state, setState] = useState<"idle" | "paying" | "pending" | "failed" | "paid">("idle");
  const buy = async () => {
    if (state === "paying") return;
    setState("paying");
    try {
      const { buyRecheck } = await import("./recheckBuy");
      const out = await buyRecheck(worksheetId);
      setState(out.status === "dismissed" ? "idle" : out.status);
      if (out.status === "paid" && onPaid) onPaid();
    } catch {
      setState("failed");
    }
  };
  if (state === "paid") {
    return (
      <p className="lt-wcg__line" role="status" data-testid={`${testId}-paid`}>
        Your extra check is ready. Upload your corrected answers.
      </p>
    );
  }
  return (
    <>
      <button type="button" className="lt-pcx__btn" onClick={buy} disabled={state === "paying"} data-testid={testId}>
        {state === "paying" ? "Opening payment…" : RECHECK_OFFER_LABEL}
      </button>
      {state === "pending" && <p className="lt-wcg__line" role="status">Your payment is being confirmed. Your extra check appears here in a minute.</p>}
      {state === "failed" && <p className="lt-wcg__line" role="alert">The payment didn't go through. Nothing was charged twice - please try again.</p>}
    </>
  );
}
