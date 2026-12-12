/**
 * C12-TS-UI-1 - the two Class 12 Maths Test Series PRODUCTS as the browser sees them (owner rulings 12 Dec 2026): Standard (041) and
 * Applied (241), each Rs 1,499 + GST (C12-PRICE-1499, owner 12 Dec 2026 19:35 IST; was 999), valid till 31 March 2027, SEPARATE products. The SKUs, packIds and validity mirror the server
 * (PR #2078: packProducts.cjs C12_SERIES, packTerms.cjs C12_TEST_SERIES_UNTIL). Never a Class 10 SKU, never the Board Pass: nothing
 * here reads or offers either. Pure data + the dark-launch flag.
 */
import type { C12Family, C12Product } from "./c12Catalogue";
import { formatInr } from "../../config/pricing";
import { checksPolicyLive, NEW_BUYER_CHECKS_SHORT, RECHECK_PRICE_LABEL } from "../checksPolicy/checksPolicy";

export type C12SeriesSku = "test_series_c12_std" | "test_series_c12_app";

export interface C12ProductInfo {
  product: C12Product;
  /** The registry paper slug (`/class-12/maths/<slug>/...`). */
  paperSlug: "standard" | "applied";
  sku: C12SeriesSku;
  /** `<sku>:all` - the packEntitlements doc id the server grants. */
  packId: string;
  family: C12Family;
  code: "041" | "241";
  label: string;
  /** "Standard (041)". */
  shortLabel: string;
  baseInr: number;
}

export const C12_SERIES_BASE_INR = 1499;
export const C12_SERIES_VALID_TILL = "31 Mar 2027";

export const C12_PRODUCT_INFO: Readonly<Record<C12Product, C12ProductInfo>> = {
  standard: {
    product: "standard",
    paperSlug: "standard",
    sku: "test_series_c12_std",
    packId: "test_series_c12_std:all",
    family: "c12-std",
    code: "041",
    label: "Standard Mathematics",
    shortLabel: "Standard (041)",
    baseInr: C12_SERIES_BASE_INR,
  },
  applied: {
    product: "applied",
    paperSlug: "applied",
    sku: "test_series_c12_app",
    packId: "test_series_c12_app:all",
    family: "c12-app",
    code: "241",
    label: "Applied Mathematics",
    shortLabel: "Applied (241)",
    baseInr: C12_SERIES_BASE_INR,
  },
};

/** The product of a registry paper slug, or null. */
export function c12ProductOfPaper(slug: string | undefined | null): C12Product | null {
  return slug === "standard" || slug === "applied" ? slug : null;
}

/** "₹1,499 + GST · valid till 31 Mar 2027" - one price line for both products (one flat price, no founding rule). */
export function c12PriceLine(): string {
  return `${formatInr(C12_SERIES_BASE_INR)} + GST · valid till ${C12_SERIES_VALID_TILL}`;
}

/** Dark until launch: VITE_TS_C12_ENABLED must be exactly "1" (read as the literal expression Vite rewrites). */
export function c12TestSeriesEnabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_TS_C12_ENABLED;
    return typeof raw === "string" && raw.trim() === "1";
  } catch {
    return false;
  }
}

/** The product's Test Series page. */
export function c12SeriesPath(product: C12Product): string {
  return `/class-12/maths/${C12_PRODUCT_INFO[product].paperSlug}/test-series`;
}
/** A chapter test (`ct`) or full paper (`fm`), 1-based number. */
export function c12PaperPath(product: C12Product, kind: "chapter" | "mock", n: number): string {
  return `${c12SeriesPath(product)}/${kind === "chapter" ? "ct" : "fm"}/${n}`;
}

/** Does the server's owned-pack list hold THIS product? Only its own packId counts (never test_series:all, never a Board Pass). */
export function ownsC12Product(packs: ReadonlyArray<{ packId: string }>, product: C12Product): boolean {
  const id = C12_PRODUCT_INFO[product].packId;
  return packs.some((p) => p.packId === id);
}

/**
 * C12-CHECKS-1 (owner, 12 Dec 2026): Class 12 has no buyer from before the checks-policy cutoff, so once it passes EVERY Class 12 buyer
 * gets 1 check per full paper and 2 per chapter test (server: checksPolicy.cjs versionForProduct). These are the SELLING words; the
 * same switch as Class 10 (VITE_CHECKS_POLICY_CUTOFF_MS). Before the cutoff the server still allows 2 per paper, so the words say so.
 */
export const C12_CHECKS_SELLING_LINE =
  `1 check per full paper, 2 per chapter test; re-check a full paper for ${RECHECK_PRICE_LABEL}; pages we couldn't read re-uploaded free`;
export const C12_CHECKS_V1_SHORT = "2 checks per paper";
export function c12ChecksShort(live: boolean = checksPolicyLive()): string {
  return live ? NEW_BUYER_CHECKS_SHORT : C12_CHECKS_V1_SHORT;
}
