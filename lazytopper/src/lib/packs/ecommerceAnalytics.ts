/**
 * ecommerceAnalytics - TRACK-1A (owner approved 1 Dec 2026): GA4's recommended ecommerce top-of-funnel steps, `view_item` and `select_item`.
 *
 * GA4 ONLY (no first-party log, Vercel or Meta copy), never on /admin, never throws, behind the same `analyticsEnabled()` switch as every hit.
 * The item ids are the ones `begin_checkout` / `purchase` already send (item_id = the pack sku; the Board Pass = `till_boards`), so GA4's item
 * funnel joins view -> select -> checkout -> purchase. Prices are the BASE rupee price those events use; an unknown price is left out, never invented.
 *
 * Its own module on purpose: `packAnalytics` is mocked wholesale by ~30 tests, and a new export there would have to be added to every one of them.
 * Lazy-only, like packAnalytics (never in the entry chunk).
 */
import { CHECKOUT_CURRENCY, analyticsEnabled, packIsAdminHit, sendGa4Hit } from "../../analytics/analytics";
import { packBaseInr, packDescription, type PackSku } from "../../services/packs";

/** A GA4-only hit: the vendor-recommended name, with no first-party / Vercel / Meta copy. Never on /admin. */
function sendGa4Only(name: string, params: Record<string, unknown>): void {
  if (!analyticsEnabled()) return;
  let adminHit = true;
  try {
    adminHit = packIsAdminHit("event", { name });
  } catch {
    adminHit = true;
  }
  if (adminHit) return;
  sendGa4Hit("event", { name }, params);
}

/** TRACK-1A: GA4 `item_category` per sku (a coarse product family; never a person). */
const PACK_ITEM_CATEGORY: Readonly<Record<PackSku, string>> = {
  pack_chapter: "pdf_pack",
  pack_mock: "pdf_pack",
  pack_subject: "pdf_pack",
  pack_bundle: "pdf_pack",
  pack_cbq: "cbq_pack",
  test_series: "test_series",
};

/** The GA4 ecommerce item for a catalogue sku: the id begin_checkout / purchase use, the product name, the BASE rupee price, a category. */
function catalogueItem(sku: PackSku): Record<string, unknown> {
  return { item_id: sku, item_name: packDescription(sku, undefined), price: packBaseInr(sku), item_category: PACK_ITEM_CATEGORY[sku] };
}

/** The packs a sales page shows when a `pack_view` names no single pack: /cbq-packs sells the CBQ Pack; /packs and /pricing sell all six. */
export const ALL_PACK_SKUS: readonly PackSku[] = ["pack_chapter", "pack_mock", "pack_subject", "pack_bundle", "pack_cbq", "test_series"];

/**
 * TRACK-1A: GA4 `view_item` for the given packs (GA4 only, never on /admin, never throws). The caller guarantees once per view:
 * a mount ref, as `pack_view` already does. `trackPackEvent("pack_view")` calls this; /test-series (which sends no `pack_view`) calls it directly.
 */
export function trackPackViewItem(skus: readonly PackSku[]): void {
  try {
    if (skus.length === 0) return;
    sendGa4Only("view_item", { currency: CHECKOUT_CURRENCY, items: skus.map(catalogueItem) });
  } catch {
    /* analytics must never break the page */
  }
}

/** TRACK-1A: GA4 `view_item` for the Board Pass card. `item_id` is the pass type begin_checkout / purchase send (`till_boards`). */
export function trackBoardPassViewItem(d: { itemName: string; valueInr: number | null }): void {
  try {
    const price = typeof d.valueInr === "number" && Number.isFinite(d.valueInr) && d.valueInr > 0 ? d.valueInr : null;
    sendGa4Only("view_item", {
      currency: CHECKOUT_CURRENCY,
      ...(price === null ? {} : { value: price }),
      items: [{ item_id: "till_boards", item_name: d.itemName, ...(price === null ? {} : { price }), item_category: "board_pass" }],
    });
  } catch {
    /* analytics must never break the page */
  }
}

/** TRACK-1A: GA4 `select_item` - a tap on a card that opens ONE pack's pop-up. (Not the entry links: they name no pack.) */
export function trackPackSelectItem(sku: PackSku): void {
  try {
    sendGa4Only("select_item", { items: [catalogueItem(sku)] });
  } catch {
    /* analytics must never break the page */
  }
}

