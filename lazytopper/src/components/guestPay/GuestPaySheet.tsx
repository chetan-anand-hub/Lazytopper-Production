/**
 * GuestPaySheet — "How do you want to pay?" for a SIGNED-OUT visitor who tapped a price (PAY-PHONE-1, owner 2 Nov 2026).
 *
 *   PRIMARY    "Pay now with your phone number" -> +91 field -> Razorpay with that number READ-ONLY -> success screen
 *              -> "Sign in with this number" (the existing phone sign-in, number prefilled via router state).
 *   SECONDARY  "Sign in with Google first" (today's flow, unchanged) and "Sign in with phone first".
 *
 * In an app's in-app browser (utils/inAppBrowser.ts), where Google sign-in fails, the phone options come first.
 * Mounted only by the callers while `isGuestPayClientEnabled()` is true and the visitor is signed out. Nothing here
 * grants anything: the purchase attaches when the account with this verified number signs in (services/guestPay.ts).
 * The number never goes into a URL, storage or an analytics event.
 */
import InAppPayRescue, { buyTargetFromItem } from "../payRescue/InAppPayRescue";
import ParentForwardGuest from "../payRescue/ParentForwardGuest";
import PayReturnHint from "../payReturn/PayReturnHint";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { newCheckoutAttemptId, trackNamedEvent, trackPurchase } from "../../analytics/analytics";
import { trackPackPurchase, type C12PackSkuName, type PackSkuName } from "../../lib/packs/packAnalytics";
import { inAppBrowser } from "../../utils/inAppBrowser";
import { buyAsGuest, maskIndianMobile, normaliseIndianMobile, tenDigits, type GuestBuyOutcome, type GuestItem } from "../../services/guestPay";
import { boardPassGstBreakdown, gstBreakdownFor } from "../../config/pricing";
import { isC12ComboSku, isC12PaySku } from "../../lib/testSeriesC12/c12PayNames";
import { PACK_SKUS, packGstBreakdown, type PackSku } from "../../services/packs";
import { useCheckoutSlow } from "../../hooks/useCheckoutSlow";
import { CHECKOUT_OPENING_COPY, CHECKOUT_SLOW_COPY } from "../../services/checkoutTiming";
import "./guestPaySheet.css";
import { normaliseTypedIndianMobile, TYPED_MOBILE_MAX_LENGTH } from "../../utils/indianMobileInput";

export const GUEST_PAY_TITLE = "How do you want to pay?";
export const GUEST_PAY_PHONE_CTA = "Pay now with your phone number";
export const GUEST_PAY_GOOGLE_FIRST = "Sign in with Google first";
export const GUEST_PAY_PHONE_FIRST = "Sign in with phone first";
export const GUEST_PAY_SAME_NUMBER = "You'll use this same number to sign in and get your purchase.";
export const GUEST_PAY_BAD_NUMBER = "Enter a 10-digit Indian mobile number.";
export const GUEST_PAY_FAILED = "We couldn't start the payment. You have not been charged. Please try again.";
export const GUEST_PAY_SIGNIN_CTA = "Sign in with this number";
/** Owner ruling 2 Nov 2026: a number that already has an account signs in (nothing about what it owns is said). */
export const GUEST_PAY_ACCOUNT_EXISTS = "This number already has a LazyTopper account. Sign in with it to continue.";
/** The small line on the number step. */
export const GUEST_PAY_BOUGHT_BEFORE = "Bought from LazyTopper before? Sign in with that number instead.";
/** Review fix 4: generic - the same words whatever the reason, so nobody learns whether a number has a purchase. */
export const GUEST_PAY_UNAVAILABLE = "We couldn't start a payment for this number. If you have paid with it before, sign in with it to get your purchase.";

/** "Now sign in with +91 98•••••948 to download it." / "... to switch on Premium." */
export function guestPaidLine(kind: GuestItem["kind"], phoneMasked: string, sku?: string): string {
  // C12-PAYFIRST-1: a Class 12 Test Series is started, not downloaded (no sku / a Class 10 sku: unchanged).
  if (kind === "pack" && isC12PaySku(sku)) return `Now sign in with ${phoneMasked} to start your Test Series.`;
  return `Now sign in with ${phoneMasked} to ${kind === "pack" ? "download it" : "switch on Premium"}.`;
}

/** C12-PAYFIRST-1: the Class 12 Test Series base price (c12Products C12_SERIES_BASE_INR; lib/testSeriesC12/c12PayFirst.test.ts keeps them equal). */
export const C12_GUEST_BASE_INR = 1499;
/** C12-PCM-1: the PCM combo's base (mirrors c12Products C12_COMBO_BASE_INR; a test keeps them equal). */
export const C12_GUEST_COMBO_INR = 2500;

export function formatRupees(inr: number | undefined): string {
  return typeof inr === "number" && Number.isFinite(inr) && inr > 0 ? `₹${inr.toLocaleString("en-IN")}` : "";
}

const PACK_SKU_NAMES: readonly (PackSkuName | C12PackSkuName)[] = [
  "pack_chapter",
  "pack_mock",
  "pack_subject",
  "pack_bundle",
  "pack_cbq",
  "test_series",
  // C12-PAYFIRST-1: a signed-out Class 12 Test Series purchase is a sale too (its own sku; Class 10 entries above unchanged).
  "test_series_c12_std",
  "test_series_c12_app",
  "test_series_c12_chem", // CHEM-PRODUCT-1
  "test_series_c12_phys", // PHYS-PRODUCT-1
  "test_series_c12_bio", // BIO-PRODUCT-1
  "test_series_c12_pcm_std", // C12-PCM-1
  "test_series_c12_pcm_app",
];

/**
 * BUY-PATH-1 - a pay-by-phone purchase counts as a sale in the funnel, exactly like a signed-in one: `purchase` (Board Pass) or
 * `pack_purchase` (a pack), each with its GA4 `purchase` and the Google Ads conversion, through the SAME once-per-transaction
 * helpers. Called ONLY for a SERVER-verified paid outcome (`confirmed`); the Razorpay order id is the transaction id (else the payment id,
 * else a per-attempt id, as the signed-in paths fall back), the server order's rupee amount the value. NOTHING about the phone number
 * is passed: the event carries the sku, the item name, the amount and the id only.
 */
export function trackGuestPurchase(item: GuestItem, outcome: { amountInr?: number; paymentId?: string; orderId?: string }, attemptId: string): void {
  // META-PURCHASE-DEDUP-1: the Razorpay ORDER id is the one id of the sale (else the payment id, else the attempt id).
  const transactionId = outcome.orderId || outcome.paymentId || attemptId;
  const valueInr = typeof outcome.amountInr === "number" && Number.isFinite(outcome.amountInr) && outcome.amountInr > 0 ? outcome.amountInr : null;
  if (item.kind === "pass") {
    trackPurchase({ passType: "till_boards", itemName: "Premium pass till your boards", valueInr, transactionId });
    return;
  }
  const sku = PACK_SKU_NAMES.find((s) => s === item.sku);
  if (!sku) return;
  trackPackPurchase({ sku, itemName: item.label, valueInr, transactionId });
}

export interface GuestPaySheetProps {
  item: GuestItem;
  /**
   * Signed-in "first" options: the caller's existing sign-in navigation (Google flow unchanged), returning to the
   * purchase. `tenDigits` (phone only) prefills the number - used when this number already has an account.
   */
  /** `existingAccount` (GUEST-SIGNIN-RETURNING-1): true when the student is already known to have an account (409 account_exists, or "bought before"), so /login opens on "Already have an account". */
  onSignInFirst: (method: "google" | "phone", tenDigits?: string, existingAccount?: boolean) => void;
  /** After payment: open the existing phone sign-in with this 10-digit number prefilled. */
  onSignInWithNumber: (tenDigitNumber: string) => void;
  onClose: () => void;
  /** Test seam. */
  buy?: (item: GuestItem, phone: string) => Promise<GuestBuyOutcome>;
  /** Test seam: the user agent (default navigator.userAgent). */
  userAgent?: string;
}

type Step =
  | { name: "choose" }
  | { name: "phone"; error?: string; closed?: boolean }
  | { name: "busy" }
  | { name: "paid"; phoneMasked: string; phone: string; amountInr?: number; confirmed: boolean }
  | { name: "already"; phoneMasked: string; phone: string }
  | { name: "exists"; phone: string };

function readUserAgent(): string {
  try {
    return typeof navigator !== "undefined" ? navigator.userAgent : "";
  } catch {
    return "";
  }
}

export default function GuestPaySheet({ item, onSignInFirst, onSignInWithNumber, onClose, buy = buyAsGuest, userAgent }: GuestPaySheetProps) {
  const [step, setStep] = useState<Step>({ name: "choose" });
  const [digits, setDigits] = useState("");
  const panelRef = useRef<HTMLDivElement | null>(null);
  const inApp = inAppBrowser(userAgent ?? readUserAgent()) !== null;
  const shown = useRef(false);
  const payingRef = useRef(false); // ORDER-DEDUP-1: synchronous in-flight flag

  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    trackNamedEvent("guest_pay_option_shown");
  }, []);

  useEffect(() => {
    panelRef.current?.focus();
  }, [step.name]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && step.name !== "busy") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step.name]);

  const valid = normaliseIndianMobile(digits) !== null && digits.length === 10;

  async function pay() {
    if (!valid || step.name === "busy" || payingRef.current) {
      if (!valid) setStep({ name: "phone", error: GUEST_PAY_BAD_NUMBER });
      return;
    }
    payingRef.current = true;
    trackNamedEvent("guest_pay_start");
    setStep({ name: "busy" });
    const attemptId = newCheckoutAttemptId();
    let outcome: Awaited<ReturnType<typeof buy>>;
    try {
      outcome = await buy(item, digits);
    } finally {
      payingRef.current = false;
    }
    if (outcome.status === "paid") {
      trackNamedEvent("guest_pay_paid");
      // BUY-PATH-1: the sale itself, only once the SERVER verified it (an unconfirmed success is recorded by the webhook,
      // and is not counted here).
      if (outcome.confirmed) trackGuestPurchase(item, outcome, attemptId);
      setStep({ name: "paid", phoneMasked: outcome.phoneMasked, phone: outcome.phone, amountInr: outcome.amountInr, confirmed: outcome.confirmed });
    } else if (outcome.status === "already_paid") {
      setStep({ name: "already", phoneMasked: outcome.phoneMasked, phone: outcome.phone });
    } else if (outcome.status === "account_exists") {
      setStep({ name: "exists", phone: outcome.phone });
    } else if (outcome.status === "invalid_phone") {
      setStep({ name: "phone", error: GUEST_PAY_BAD_NUMBER });
    } else if (outcome.status === "dismissed") {
      setStep({ name: "phone", closed: true });
    } else {
      setStep({ name: "phone", error: GUEST_PAY_FAILED });
    }
  }

  const secondary = inApp ? (["phone", "google"] as const) : (["google", "phone"] as const);
  const busy = step.name === "busy";
  const slowOpen = useCheckoutSlow(busy);

  let body;
  if (step.name === "choose") {
    body = (
      <>
        <button type="button" className="lt-gps__primary" onClick={() => setStep({ name: "phone" })} data-testid="guest-pay-phone">
          {GUEST_PAY_PHONE_CTA}
        </button>
        <p className="lt-gps__or">or</p>
        {secondary.map((m) => (
          <button key={m} type="button" className="lt-gps__secondary" onClick={() => onSignInFirst(m)} data-testid={`guest-pay-first-${m}`}>
            {m === "google" ? GUEST_PAY_GOOGLE_FIRST : GUEST_PAY_PHONE_FIRST}
          </button>
        ))}
      </>
    );
  } else if (step.name === "phone" || step.name === "busy") {
    const error = step.name === "phone" ? step.error : undefined;
    body = (
      <form
        className="lt-gps__panel-form"
        onSubmit={(e) => {
          e.preventDefault();
          void pay();
        }}
      >
        <label className="lt-gps__label" htmlFor="lt-gps-phone">Your mobile number</label>
        <div className="lt-gps__field">
          <span className="lt-gps__cc" aria-hidden="true">+91</span>
          <input
            id="lt-gps-phone"
            className="lt-gps__input"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={TYPED_MOBILE_MAX_LENGTH}
            value={digits}
            disabled={busy}
            onChange={(e) => setDigits(normaliseTypedIndianMobile(e.target.value))}
            aria-describedby="lt-gps-hint"
            data-testid="guest-pay-input"
          />
        </div>
        <p className="lt-gps__hint" id="lt-gps-hint">{GUEST_PAY_SAME_NUMBER}</p>
        <p className="lt-gps__fine">
          <button type="button" className="lt-gps__textlink" onClick={() => onSignInFirst("phone", undefined, true)} disabled={busy} data-testid="guest-pay-bought-before">
            {GUEST_PAY_BOUGHT_BEFORE}
          </button>
        </p>
        {error && <p className="lt-gps__error" role="alert">{error}</p>}
        {step.name === "phone" && step.closed && <p className="lt-gps__fine" role="status">Payment window closed. Tap Continue to try again.</p>}
        {step.name === "phone" && step.closed && <InAppPayRescue buy={buyTargetFromItem(item)} />}
        {/* PARENT-PAY-FIRST-1: number-first guest sheet - the parent opens the page, enters the child's number, then pays. */}
        {step.name === "phone" && step.closed && <ParentForwardGuest item={{ kind: item.kind, sku: item.sku, ...(item.kind === "pack" && item.target ? { target: item.target } : {}), label: item.label }} flow="number" />}
        <PayReturnHint />
        <button type="submit" className="lt-gps__primary" disabled={busy || !valid} aria-busy={busy} data-testid="guest-pay-continue">
          {busy ? CHECKOUT_OPENING_COPY : "Continue"}
        </button>
        {busy && slowOpen && <p className="lt-gps__fine" role="status" data-testid="guest-pay-slow-open">{CHECKOUT_SLOW_COPY}</p>}
      </form>
    );
  } else if (step.name === "paid") {
    const amount = formatRupees(step.amountInr);
    body = (
      <>
        <p className="lt-gps__ok" role="status" data-testid="guest-pay-paid">
          Payment received ✓ {amount ? `${amount} · ` : ""}{item.label}
        </p>
        <p className="lt-gps__line">{guestPaidLine(item.kind, step.phoneMasked, item.sku)}</p>
        {!step.confirmed && <p className="lt-gps__fine">We are still confirming it with the payment provider. It will be ready when you sign in.</p>}
        <button type="button" className="lt-gps__primary" onClick={() => onSignInWithNumber(tenDigits(step.phone))} data-testid="guest-pay-signin">
          {GUEST_PAY_SIGNIN_CTA}
        </button>
        <p className="lt-gps__fine">Use the same number. A different number won&rsquo;t find this purchase.</p>
      </>
    );
  } else if (step.name === "exists") {
    body = (
      <>
        <p className="lt-gps__line" role="status" data-testid="guest-pay-exists">{GUEST_PAY_ACCOUNT_EXISTS}</p>
        <button type="button" className="lt-gps__primary" onClick={() => onSignInFirst("phone", tenDigits(step.phone), true)} data-testid="guest-pay-exists-signin">
          {GUEST_PAY_SIGNIN_CTA}
        </button>
      </>
    );
  } else {
    body = (
      <>
        <p className="lt-gps__line" role="status" data-testid="guest-pay-already">
          {GUEST_PAY_UNAVAILABLE}
        </p>
        <button type="button" className="lt-gps__primary" onClick={() => onSignInWithNumber(tenDigits(step.phone))}>
          {GUEST_PAY_SIGNIN_CTA}
        </button>
      </>
    );
  }

  const title = step.name === "paid" ? "Thank you" : step.name === "choose" ? GUEST_PAY_TITLE : "Pay with your phone number";

  // GST-EXCL-1: the breakup before Razorpay opens ("₹1,917 + ₹345 GST (18%) = ₹2,262"); null before 7 Nov.
  // Review G4: packs too - the breakup of the pack the sheet is selling.
  const gstBreakdown =
    item.kind === "pass"
      ? boardPassGstBreakdown()
      : (PACK_SKUS as readonly string[]).includes(item.sku)
        ? packGstBreakdown(item.sku as PackSku)
        : isC12PaySku(item.sku)
          ? gstBreakdownFor(isC12ComboSku(item.sku) ? C12_GUEST_COMBO_INR : C12_GUEST_BASE_INR) // C12-PAYFIRST-1: the Class 12 series' own breakup (Rs 1,499 + GST)
          : null;
  return createPortal(
    <div className="lt-gps" data-testid="guest-pay-sheet" onClick={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="lt-gps__panel" role="dialog" aria-modal="true" aria-labelledby="lt-gps-title" tabIndex={-1} ref={panelRef}>
        <div className="lt-gps__head">
          <div>
            <h2 className="lt-gps__title" id="lt-gps-title">{title}</h2>
            {step.name !== "paid" && <p className="lt-gps__item">{item.label}</p>}
            {step.name !== "paid" && gstBreakdown && <p className="lt-gps__fine" data-testid="guest-pay-gst">{gstBreakdown}</p>}
          </div>
          <button type="button" className="lt-gps__close" onClick={onClose} disabled={busy} aria-label="Close">
            &times;
          </button>
        </div>
        {body}
      </div>
    </div>,
    document.body,
  );
}

/** Re-export for callers that show the masked number elsewhere. */
export { maskIndianMobile };
