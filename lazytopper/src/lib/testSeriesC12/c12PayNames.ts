/**
 * C12-PAYFIRST-1 - the Class 12 Test Series SKUs as the SHARED pay-first screens see them (claim names, the receipt card, the
 * parent forward link, the after-payment landing, analytics). IMPORT-FREE on purpose: services/guestPay and the checkout-who
 * components read it, and none of them may pull Class 12 catalogue code (c12Products / c12Catalogue) into their chunks.
 * The values mirror c12Products.C12_PRODUCT_INFO; c12PayNames.test.ts fails if the two ever differ.
 * Never a Class 10 SKU: every function answers null / false for one, so a Class 10 screen is byte-identical.
 */
export type C12PaySku = "test_series_c12_std" | "test_series_c12_app";

const NAMES: Readonly<Record<C12PaySku, { short: string; slug: "standard" | "applied" }>> = {
  test_series_c12_std: { short: "Standard (041)", slug: "standard" },
  test_series_c12_app: { short: "Applied (241)", slug: "applied" },
};

export function isC12PaySku(sku: unknown): sku is C12PaySku {
  return sku === "test_series_c12_std" || sku === "test_series_c12_app";
}

/** "Class 12 Maths Test Series · Standard (041)", or null for any other SKU. */
export function c12PayName(sku: unknown): string | null {
  return isC12PaySku(sku) ? `Class 12 Maths Test Series · ${NAMES[sku].short}` : null;
}

/** "Standard (041)" / "Applied (241)", or null. */
export function c12PayShortName(sku: unknown): string | null {
  return isC12PaySku(sku) ? NAMES[sku].short : null;
}

/** The product's Test Series page ("/class-12/maths/standard/test-series"), or null for any other SKU. */
export function c12PayPath(sku: unknown): string | null {
  return isC12PaySku(sku) ? `/class-12/maths/${NAMES[sku].slug}/test-series` : null;
}

/** The validity the server grants (packTerms.cjs C12_TEST_SERIES_UNTIL, shown short as on the page). */
export const C12_PAY_VALID_TILL = "31 Mar 2027";
