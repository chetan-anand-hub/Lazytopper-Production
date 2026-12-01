/**
 * UnpaidOrderNudge - CHECKOUT-LEAK-1 (1 Dec 2026). The NEXT visit to a selling page after this browser left an order unpaid (sheet
 * closed, payment failed, or back from the UPI app without paying - see services/checkoutLeak) within the last 48 h: the existing
 * parent hand-off, shown once at the top of the page.
 *   signed in  -> PayRescueCard (forward link to parents / QR / Try again / Not now) - the same card as after a closed sheet.
 *   signed out -> ParentForwardGuest (forward / QR) + Pay + Not now.
 * "Try again" / "Pay" reopen the SAME checkout through the `?buy=` arrival every host already reads (one tap to Razorpay, no new step).
 * The browser keeps only `{ orderId, at }`; the SERVER is asked whether the order is still unpaid and what it is for (POST
 * /api/pay/order-open); paid, a parent's order, unknown, or no answer -> nothing is shown (a payer is never nudged to pay twice).
 * Loaded lazily by ./UnpaidOrderNudgeSlot only when a note exists. "Not now" and a paid answer drop the note. Mounted beside PayReturnResume on
 * /pricing, /board-pass, /cbq-packs, /packs and /test-series; only ONE instance on a page acts. Never while a sheet is open here,
 * and never for an order PayReturnResume is already answering. Kill switch: VITE_CHECKOUT_LEAK_DISABLED=1 -> nothing.
 */
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { checkOrderOpen, forgetUnpaidOrder, isUnpaidNudgeDisabled, noteIsFor, readRecentUnpaidOrder, type OrderOpenAnswer } from "../../services/unpaidNote";
import { isCheckoutSheetOpen, readPendingOrders } from "../../services/payReturn";
import { parentPackName } from "../../services/parentPayPack";
import type { PackSku } from "../../services/packs";
import { inAppRescueUrl, type InAppBuyTarget } from "../../utils/inAppPay";
import PayRescueCard, { PAY_RESCUE_CLOSE_LABEL } from "./PayRescueCard";
import ParentForwardGuest from "./ParentForwardGuest";
import "./payRescue.css";

export const UNPAID_NUDGE_PAY_LABEL = "Pay";
export const UNPAID_NUDGE_SURFACE = "next_visit";

/** Only one mounted instance acts (several hosts can share a page). */
let owner: symbol | null = null;

interface Shown {
  orderId: string;
  buy: InAppBuyTarget;
}

function labelOf(o: Shown): string {
  return o.buy.kind === "pass" ? "Board Pass" : parentPackName(o.buy.sku as PackSku, o.buy.target);
}

function retryHref(o: Shown): string | null {
  if (typeof window === "undefined") return null;
  const url = inAppRescueUrl(window.location.href, o.buy);
  if (!url) return null;
  try {
    const u = new URL(url);
    return `${u.pathname}${u.search}${u.hash}`;
  } catch {
    return null;
  }
}

export interface UnpaidOrderNudgeProps {
  /** Test seams. */
  check?: (orderId: string) => Promise<OrderOpenAnswer>;
  navigate?: (path: string) => void;
}

export default function UnpaidOrderNudge({ check = checkOrderOpen, navigate }: UnpaidOrderNudgeProps) {
  const { user, loading } = useAuth();
  const [me] = useState(() => Symbol("unpaid-nudge"));
  const [order, setOrder] = useState<Shown | null>(null);

  useEffect(() => {
    if (isUnpaidNudgeDisabled()) return undefined;
    if (owner === null) owner = me;
    return () => {
      if (owner === me) owner = null;
    };
  }, [me]);

  useEffect(() => {
    if (loading || owner !== me || isUnpaidNudgeDisabled()) return undefined;
    const found = readRecentUnpaidOrder();
    if (!found || isCheckoutSheetOpen()) return undefined;
    // Review N6: another account's (or a signed-out visitor's) order is never shown; the note stays for its owner.
    if (!noteIsFor(found, user?.uid)) return undefined;
    // PayReturnResume (signed out, 30 min) is already answering this order: it owns the moment.
    if (!user && readPendingOrders().some((p) => p.orderId === found.orderId)) return undefined;
    let live = true;
    void check(found.orderId).then((answer) => {
      if (!live || answer === null) return;
      if (!answer.open) forgetUnpaidOrder(found.orderId);
      else if (!isCheckoutSheetOpen()) setOrder({ orderId: found.orderId, buy: answer.buy });
    });
    return () => {
      live = false;
    };
  }, [loading, user, me, check]);

  if (!order) return null;

  const close = () => {
    forgetUnpaidOrder(order.orderId);
    setOrder(null);
  };
  const retry = () => {
    const path = retryHref(order);
    forgetUnpaidOrder(order.orderId);
    setOrder(null);
    if (!path) return;
    if (navigate) navigate(path);
    else window.location.assign(path);
  };
  const label = labelOf(order);

  if (user) {
    return (
      <div className="lt-unpaid-nudge" data-testid="unpaid-nudge" data-signed-in="true">
        <PayRescueCard
          kind={order.buy.kind}
          buy={order.buy}
          {...(order.buy.kind === "pack" ? { packLabel: label, product: { kind: "pack" as const, sku: order.buy.sku as PackSku, ...(order.buy.target ? { target: order.buy.target } : {}), name: label } } : {})}
          onRetry={retry}
          onClose={close}
        />
      </div>
    );
  }
  const item = { kind: order.buy.kind, sku: order.buy.kind === "pass" ? "till_boards" : order.buy.sku, ...(order.buy.kind === "pack" && order.buy.target ? { target: order.buy.target } : {}), label };
  return (
    <div className="lt-unpaid-nudge lt-pay-rescue" data-testid="unpaid-nudge" data-signed-in="false">
      <ParentForwardGuest item={item} flow="attach" surface={UNPAID_NUDGE_SURFACE} />
      <div className="lt-pay-rescue__actions">
        <button type="button" className="lt-pay-rescue__retry" data-testid="unpaid-nudge-pay" onClick={retry}>
          {UNPAID_NUDGE_PAY_LABEL}
        </button>
        <button type="button" className="lt-pay-rescue__close" data-testid="unpaid-nudge-close" onClick={close}>
          {PAY_RESCUE_CLOSE_LABEL}
        </button>
      </div>
    </div>
  );
}

/** Test seam. */
export function resetUnpaidNudgeOwnerForTests(): void {
  owner = null;
}
