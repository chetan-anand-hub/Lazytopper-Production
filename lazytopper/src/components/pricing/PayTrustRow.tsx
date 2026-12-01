/**
 * PayTrustRow - CHECKOUT-LEAK-2 (1 Dec 2026). One quiet line ABOVE a Pay / Buy button that opens Razorpay, on the selling pages
 * (/packs, /cbq-packs, /board-pass, /test-series, /pricing): who handles the money, and that access is instant. Text only: no new
 * field, step or tap between Buy and Razorpay.
 *
 * Every claim is true for every buyer: Razorpay processes every payment (services/checkout.ts loads checkout.js); access is granted
 * the moment the server verifies the payment (grantPass / the pack grant on /verify and the webhook). "Receipt by email" was
 * proposed and LEFT OUT: a signed-out buyer may pay with a phone number only, so no email of ours reaches them.
 * Kill switch: VITE_PAY_TRUST_ROW_DISABLED=1 -> renders nothing.
 */
import "./payTrustRow.css";

export const PAY_TRUST_LINE = "Secured by Razorpay · Instant access";

export function isPayTrustRowDisabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_PAY_TRUST_ROW_DISABLED;
    return /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return false;
  }
}

export default function PayTrustRow({ testId = "pay-trust" }: { testId?: string }) {
  if (isPayTrustRowDisabled()) return null;
  return (
    <p className="lt-pay-trust" data-testid={testId}>
      <span className="lt-pay-trust__lock" aria-hidden="true">
        {"\u{1F512}"}
      </span>
      {PAY_TRUST_LINE}
    </p>
  );
}
