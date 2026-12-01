/**
 * ReturnParentForward - CHECKOUT-LEAK-1: PayReturnResume's failed view (back from the UPI app, not paid) shows the same parent hand-off
 * as after a closed sheet. Its own lazy chunk: it is needed only on that rare view. Kill switch VITE_CHECKOUT_LEAK_DISABLED=1 -> nothing.
 */
import ParentForwardGuest from "../payRescue/ParentForwardGuest";
import { parentPackName } from "../../services/parentPayPack";
import type { PackSku } from "../../services/packs";
import { isCheckoutLeakDisabled } from "../../services/checkoutLeak";
import type { InAppBuyTarget } from "../../utils/inAppPay";

/** The parent hand-off's item for a pending order's product. */
export function forwardItemOf(buy: InAppBuyTarget): { kind: "pass" | "pack"; sku: string; target?: string; label: string } {
  if (buy.kind === "pass") return { kind: "pass", sku: "till_boards", label: "Board Pass" };
  return { kind: "pack", sku: buy.sku, ...(buy.target ? { target: buy.target } : {}), label: parentPackName(buy.sku as PackSku, buy.target) };
}

export default function ReturnParentForward({ buy }: { buy: InAppBuyTarget }) {
  if (isCheckoutLeakDisabled()) return null;
  return <ParentForwardGuest item={forwardItemOf(buy)} flow="attach" surface="pay_return" />;
}
