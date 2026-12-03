/**
 * ParentBesidePay - PARENT-BESIDE-PAY-1 (owner ruling 3 Dec 2026, "yes and implement it").
 *
 * Production (GA4 23 Nov - 3 Dec): 153 Buy taps -> Razorpay's sheet shown for 136 -> 47 closed it (they see PayRescueCard) -> about 80
 * left the page or app with the sheet still open, so no rescue ever reached them. Razorpay: 24 of the latest 25 orders had 0 payment
 * attempts. payOrders 28 Nov - 3 Dec: 43 of 50 orders signed out. Mostly a student who cannot pay alone.
 *
 * So, for a SIGNED-OUT visitor, the parent hand-off is offered NEXT TO Pay, before Razorpay opens - not only after the sheet closes.
 * One secondary button ("Forward link to parents", the owner's wording) opens PARENT-PAY-FIRST-1's own panel (ParentForwardGuest:
 * WhatsApp first, then a QR the parent scans). It is a link, not a form: the one-tap Pay is unchanged and nothing is asked before it.
 * Signed-in students already get the per-account parent link beside Buy (PARENT-PACKS-1 / PaywallActions); this is the signed-out half.
 *
 * Shown only when the parent's payment can reach the child: pay-first "Who will use it?" with self + attach on (the panel's message says
 * "pay, then enter my mobile number"), and PARENT-PAY-FIRST-1 on. The panel is its own lazy chunk (loaded on the first tap).
 * Nothing here creates an order, touches a price the server charges, or grants access.
 *
 * Events: the panel's own parent_forward_shown / _clicked / _qr_shown with `surface` (bp = PassCheckout, packs = a pack's Buy), plus
 * paywall_action {ask, beside_pay} on the tap that OPENS the panel (as TS-PAYPATH-1 does).
 * Kill switch: VITE_PARENT_BESIDE_PAY_DISABLED=1 -> renders nothing (every Pay exactly as before).
 */
import { lazy, Suspense, useState } from "react";
import { trackPaywallAction } from "../../analytics/analytics";
import { isSelfAttachClientEnabled } from "../../services/checkoutWho";
import { FORWARD_TO_PARENTS_LABEL } from "../pricing/pricingPlansCopy";
import { isParentPayFirstDisabled, type ParentForwardItem } from "./parentForward";
import "./parentBesidePay.css";

const ParentForwardGuest = lazy(() => import("./ParentForwardGuest"));

export const PARENT_BESIDE_PAY_LABEL = FORWARD_TO_PARENTS_LABEL;
export const PARENT_BESIDE_PAY_SURFACE_PASS = "bp_beside_pay";
export const PARENT_BESIDE_PAY_SURFACE_PACK = "pack_beside_pay";

export function isParentBesidePayDisabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_PARENT_BESIDE_PAY_DISABLED;
    return /^(1|true|on|yes)$/i.test(raw === undefined || raw === null ? "" : String(raw).trim());
  } catch {
    return false;
  }
}

/** True when the beside-Pay parent action may show at all (switches only; the caller decides signed-out / idle). */
export function parentBesidePayOn(): boolean {
  return !isParentBesidePayDisabled() && !isParentPayFirstDisabled() && isSelfAttachClientEnabled();
}

export interface ParentBesidePayProps {
  item: ParentForwardItem;
  surface: string;
  testId?: string;
}

export default function ParentBesidePay({ item, surface, testId = "parent-beside-pay" }: ParentBesidePayProps) {
  const [open, setOpen] = useState(false);
  if (!parentBesidePayOn()) return null;
  return (
    <div className="lt-pbp" data-testid={testId}>
      <button
        type="button"
        className="lt-pbp__btn"
        aria-expanded={open}
        data-testid={`${testId}-btn`}
        onClick={() => {
          if (!open) {
            try {
              trackPaywallAction("ask", "beside_pay");
            } catch {
              /* analytics must never break a payment screen */
            }
          }
          setOpen((v) => !v);
        }}
      >
        {PARENT_BESIDE_PAY_LABEL}
      </button>
      {open && (
        <div className="lt-pbp__panel" data-testid={`${testId}-panel`}>
          <Suspense fallback={null}>
            <ParentForwardGuest item={item} flow="attach" surface={surface} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
