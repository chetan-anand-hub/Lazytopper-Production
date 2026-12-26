/**
 * C12-PAYFIRST-1 - the Class 12 Test Series SKUs as the SHARED pay-first screens see them (claim names, the receipt card, the
 * parent forward link, the after-payment landing, analytics). IMPORT-FREE on purpose: services/guestPay and the checkout-who
 * components read it, and none of them may pull Class 12 catalogue code (c12Products / c12Catalogue) into their chunks.
 * The values mirror c12Products.C12_PRODUCT_INFO; c12PayFirst.test.ts fails if the two ever differ.
 * Never a Class 10 SKU: every function answers null / false for one, so a Class 10 screen is byte-identical.
 */
export type C12PaySku = "test_series_c12_std" | "test_series_c12_app" | "test_series_c12_chem" | "test_series_c12_phys" | "test_series_c12_bio" | C12ComboSku;
/** C12-PCM-1: the PCM combos (Physics + Chemistry + one Maths paper). Bought, and landed on, the Class 12 plans page. */
export type C12ComboSku = "test_series_c12_pcm_std" | "test_series_c12_pcm_app";

/** `path` = the product's Test Series page; `name` = its full product name on the pay screens. */
const NAMES: Readonly<Record<C12PaySku, { short: string; name: string; path: string }>> = {
  test_series_c12_std: { short: "Standard (041)", name: "Class 12 Maths Test Series · Standard (041)", path: "/class-12/maths/standard/test-series" },
  test_series_c12_app: { short: "Applied (241)", name: "Class 12 Maths Test Series · Applied (241)", path: "/class-12/maths/applied/test-series" },
  // CHEM-PRODUCT-1 (owner ruling 19 Dec 2026): the product's own name, "Class 12 Chemistry Test Series (043)".
  test_series_c12_chem: { short: "Chemistry (043)", name: "Class 12 Chemistry Test Series (043)", path: "/class-12/chemistry/test-series" },
  // PHYS-PRODUCT-1 (owner ruling 20 Dec 2026): "Class 12 Physics Test Series (042)".
  test_series_c12_phys: { short: "Physics (042)", name: "Class 12 Physics Test Series (042)", path: "/class-12/physics/test-series" },
  test_series_c12_bio: { short: "Biology (044)", name: "Class 12 Biology Test Series (044)", path: "/class-12/biology/test-series" }, // BIO-PRODUCT-1
  test_series_c12_pcm_std: { short: "PCM with Standard Maths", name: "Class 12 PCM Test Series · Physics, Chemistry, Maths Standard", path: "/class-12/pricing" },
  test_series_c12_pcm_app: { short: "PCM with Applied Maths", name: "Class 12 PCM Test Series · Physics, Chemistry, Applied Maths", path: "/class-12/pricing" },
};

export function isC12PaySku(sku: unknown): sku is C12PaySku {
  return sku === "test_series_c12_std" || sku === "test_series_c12_app" || sku === "test_series_c12_chem" || sku === "test_series_c12_phys" || sku === "test_series_c12_bio" || isC12ComboSku(sku);
}

/** C12-PCM-1: a combo SKU (three series in one payment). */
export function isC12ComboSku(sku: unknown): sku is C12ComboSku {
  return sku === "test_series_c12_pcm_std" || sku === "test_series_c12_pcm_app";
}

/** "Class 12 Maths Test Series · Standard (041)" / "Class 12 Chemistry Test Series (043)", or null for any other SKU. */
export function c12PayName(sku: unknown): string | null {
  return isC12PaySku(sku) ? NAMES[sku].name : null;
}

/** "Standard (041)" / "Applied (241)" / "Chemistry (043)", or null. */
export function c12PayShortName(sku: unknown): string | null {
  return isC12PaySku(sku) ? NAMES[sku].short : null;
}

/** The product's Test Series page ("/class-12/maths/standard/test-series"), or null for any other SKU. */
export function c12PayPath(sku: unknown): string | null {
  return isC12PaySku(sku) ? NAMES[sku].path : null;
}

/** The validity the server grants (packTerms.cjs C12_TEST_SERIES_UNTIL, shown short as on the page). */
export const C12_PAY_VALID_TILL = "31 Mar 2027";
