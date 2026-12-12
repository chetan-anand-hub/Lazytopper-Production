/**
 * InAppGuardParent - PAY-DROPOFF-1. The parent hand-off inside the Android Instagram / Facebook guard sheet: "Forward link to parents"
 * (WhatsApp, then a QR another phone scans - PARENT-BESIDE-PAY-1's own button and panel, unchanged). Its own lazy chunk, so the guard
 * sheet does not pull the pack-name helpers into every page that mounts the guard. Renders nothing for the parents' own page (no item)
 * or when the parent hand-off is switched off (ParentBesidePay checks its switches itself).
 */
import type { InAppBuyTarget } from "../../utils/inAppPay";
import ParentBesidePay from "./ParentBesidePay";
import { INAPP_GUARD_PARENT_SURFACE, guardParentItem } from "./inAppGuardParentItem";

export default function InAppGuardParent({ buy }: { buy?: InAppBuyTarget }) {
  const item = guardParentItem(buy);
  if (!item) return null;
  return <ParentBesidePay item={item} surface={INAPP_GUARD_PARENT_SURFACE} testId="inapp-guard-parent" />;
}
