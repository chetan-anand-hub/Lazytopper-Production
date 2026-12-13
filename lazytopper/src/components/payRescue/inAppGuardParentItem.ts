/**
 * PAY-DROPOFF-1 - the parent hand-off item for the Android Instagram / Facebook guard sheet: the guard's `?buy=` target -> the
 * ParentForwardItem the existing parent panel takes (label = the same pack names the shop's own parent hand-off uses). Loaded only
 * with InAppGuardParent's lazy chunk.
 */
import type { InAppBuyTarget } from "../../utils/inAppPay";
import { parentPackName } from "../../services/parentPayPack";
import type { PackSku } from "../../services/packs";
import type { ParentForwardItem } from "./parentForward";
import { c12PayName } from "../../lib/testSeriesC12/c12PayNames";

export const INAPP_GUARD_PARENT_SURFACE = "inapp_guard";

export function guardParentItem(buy: InAppBuyTarget | undefined): ParentForwardItem | null {
  if (!buy) return null;
  if (buy.kind === "pass") return { kind: "pass", sku: "till_boards", label: "Board Pass" };
  // C12-PAYFIRST-1: a Class 12 Test Series is named as itself ("Class 12 Maths Test Series · Standard (041)"), never "PDF pack".
  const c12 = c12PayName(buy.sku);
  if (c12) return { kind: "pack", sku: buy.sku, label: c12 };
  return { kind: "pack", sku: buy.sku, ...(buy.target ? { target: buy.target } : {}), label: parentPackName(buy.sku as PackSku, buy.target) };
}

