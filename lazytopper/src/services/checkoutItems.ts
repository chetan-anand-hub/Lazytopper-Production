/**
 * checkoutItems - CHECKOUT-LEAK-1: which product an open order is for, told by every student checkout (payReturn.watchSheetForHang)
 * before its sheet opens and read by the outcome watch (./checkoutLeak). A bare Map with no imports, so the checkout path that is in
 * the entry chunk carries nothing else. A parent's checkout passes no item, so its orders are never remembered.
 */
export type CheckoutBuy = { kind: "pass" } | { kind: "pack"; sku: string; target?: string };
type CheckoutItem = { kind: "pass" | "pack"; sku?: string; target?: string };

const ID_RE = /^[A-Za-z0-9_]{1,64}$/;
const items = new Map<string, CheckoutBuy>();

export function noteCheckoutItem(orderId: string, item: CheckoutItem | undefined): void {
  if (!item || !ID_RE.test(orderId)) return;
  const buy: CheckoutBuy | undefined = item.kind === "pass" ? { kind: "pass" } : item.sku ? { kind: "pack", sku: item.sku, ...(item.target ? { target: item.target } : {}) } : undefined;
  if (!buy) return;
  items.set(orderId, buy);
  while (items.size > 20) items.delete(items.keys().next().value as string);
}

export function checkoutItemFor(orderId: string): CheckoutBuy | undefined {
  return items.get(orderId);
}

/** Test seam. */
export function resetCheckoutItemsForTests(): void {
  items.clear();
}
