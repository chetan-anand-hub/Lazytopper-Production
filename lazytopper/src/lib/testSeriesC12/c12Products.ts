/**
 * C12-TS-UI-1 - the two Class 12 Maths Test Series PRODUCTS as the browser sees them (owner rulings 12 Dec 2026): Standard (041) and
 * Applied (241), each Rs 1,499 + GST (C12-PRICE-1499, owner 12 Dec 2026 19:35 IST; was 999), valid till 31 March 2027, SEPARATE products. The SKUs, packIds and validity mirror the server
 * (PR #2078: packProducts.cjs C12_SERIES, packTerms.cjs C12_TEST_SERIES_UNTIL). Never a Class 10 SKU, never the Board Pass: nothing
 * here reads or offers either. Pure data + the dark-launch flag.
 * C12-ENTRY-DIET-1 (PERF-3): the checks SELLING words moved to ./c12ChecksCopy.ts, so this module never imports checksPolicy.ts. The
 * Class 10 Chapter Test / Full Mock pages reach this file (through c12Runner) and PaperCheckExtras loads it dynamically (through
 * c12Ownership); a checksPolicy import here split checksPolicy.ts out of its packLabels chunk and added a chunk to ~44 lazy routes
 * in the ENTRY's preload table.
 */
import type { C12Family, C12Product } from "./c12Catalogue";
import { formatInr } from "../../config/pricing";
// CHEM-PRODUCT-1: re-exported, never called here - a call would make this chunk depend on c12Flag's and add an entry to the ENTRY
// chunk's preload map (PERF-3). c12ProductEnabled lives in c12Flag for the same reason.
export { c12BioEnabled, c12ChemEnabled, c12PhysEnabled, c12ProductEnabled, c12TestSeriesEnabled } from "./c12Flag";

export type C12SeriesSku = "test_series_c12_std" | "test_series_c12_app" | "test_series_c12_chem" | "test_series_c12_phys" | "test_series_c12_bio";

export interface C12ProductInfo {
  product: C12Product;
  /** The registry paper slug (`/class-12/maths/<slug>/...`); Chemistry has one paper, so its slug is the subject's own. */
  paperSlug: "standard" | "applied" | "chemistry" | "physics" | "biology";
  /** CHEM-PRODUCT-1: the registry subject slug (`/class-12/<subject>`) and the subject's name in copy. */
  subjectSlug: "maths" | "chemistry" | "physics" | "biology";
  subjectLabel: "Maths" | "Chemistry" | "Physics" | "Biology";
  sku: C12SeriesSku;
  /** `<sku>:all` - the packEntitlements doc id the server grants. */
  packId: string;
  family: C12Family;
  code: "041" | "241" | "043" | "042" | "044";
  label: string;
  /** "Standard (041)". */
  shortLabel: string;
  baseInr: number;
}

export const C12_SERIES_BASE_INR = 1499;
/** C12-PCM-1 (owner ruling 25 Dec 2026): the PCM combo's base price; mirrors packProducts.cjs test_series_c12_pcm_*. */
export const C12_COMBO_BASE_INR = 2500;
export const C12_SERIES_VALID_TILL = "31 Mar 2027";

export const C12_PRODUCT_INFO: Readonly<Record<C12Product, C12ProductInfo>> = {
  standard: {
    product: "standard",
    paperSlug: "standard",
    subjectSlug: "maths",
    subjectLabel: "Maths",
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
    subjectSlug: "maths",
    subjectLabel: "Maths",
    sku: "test_series_c12_app",
    packId: "test_series_c12_app:all",
    family: "c12-app",
    code: "241",
    label: "Applied Mathematics",
    shortLabel: "Applied (241)",
    baseInr: C12_SERIES_BASE_INR,
  },
  // CHEM-PRODUCT-1 (owner ruling 19 Dec 2026): "Class 12 Chemistry Test Series (043)", Rs 1,499 + GST, valid till 31 Mar 2027. Mirrors
  // the server (packProducts.cjs C12_SERIES test_series_c12_chem, family c12-chem). Dark until VITE_C12_CHEM=1 (c12ProductEnabled).
  chemistry: {
    product: "chemistry",
    paperSlug: "chemistry",
    subjectSlug: "chemistry",
    subjectLabel: "Chemistry",
    sku: "test_series_c12_chem",
    packId: "test_series_c12_chem:all",
    family: "c12-chem",
    code: "043",
    label: "Chemistry",
    shortLabel: "Chemistry (043)",
    baseInr: C12_SERIES_BASE_INR,
  },
  // PHYS-PRODUCT-1 (owner ruling 20 Dec 2026): "Class 12 Physics Test Series (042)", Rs 1,499 + GST, valid till 31 Mar 2027, exactly as
  // Chemistry. Mirrors the server (packProducts.cjs C12_SERIES test_series_c12_phys, family c12-phys). Dark until VITE_C12_PHYS=1.
  physics: {
    product: "physics",
    paperSlug: "physics",
    subjectSlug: "physics",
    subjectLabel: "Physics",
    sku: "test_series_c12_phys",
    packId: "test_series_c12_phys:all",
    family: "c12-phys",
    code: "042",
    label: "Physics",
    shortLabel: "Physics (042)",
    baseInr: C12_SERIES_BASE_INR,
  },
  // BIO-PRODUCT-1: "Class 12 Biology Test Series (044)", Rs 1,499 + GST, valid till 31 Mar 2027, exactly as Physics. Mirrors the server
  // (packProducts.cjs C12_SERIES test_series_c12_bio, family c12-bio). Dark until VITE_C12_BIO=1.
  biology: {
    product: "biology",
    paperSlug: "biology",
    subjectSlug: "biology",
    subjectLabel: "Biology",
    sku: "test_series_c12_bio",
    packId: "test_series_c12_bio:all",
    family: "c12-bio",
    code: "044",
    label: "Biology",
    shortLabel: "Biology (044)",
    baseInr: C12_SERIES_BASE_INR,
  },
};


/** CHEM-PRODUCT-1: the product of a Class 12 route (`/class-12/maths/<paper>/...` or `/class-12/chemistry/...`), or null. */
export function c12ProductOfRoute(subject: string | undefined | null, paper?: string | null): C12Product | null {
  if (subject === "chemistry") return "chemistry";
  if (subject === "physics") return "physics"; // PHYS-PRODUCT-1
  if (subject === "biology") return "biology"; // BIO-PRODUCT-1
  if (subject === "maths") return c12ProductOfPaper(paper);
  return null;
}

/** The product of a registry paper slug, or null. */
export function c12ProductOfPaper(slug: string | undefined | null): C12Product | null {
  return slug === "standard" || slug === "applied" ? slug : null;
}

/** "₹1,499 + GST · valid till 31 Mar 2027" - one price line for both products (one flat price, no founding rule). */
export function c12PriceLine(): string {
  return `${formatInr(C12_SERIES_BASE_INR)} + GST · valid till ${C12_SERIES_VALID_TILL}`;
}

/** The product's Test Series page (Maths: `/class-12/maths/<paper>/test-series`; Chemistry: `/class-12/chemistry/test-series`). */
export function c12SeriesPath(product: C12Product): string {
  const info = C12_PRODUCT_INFO[product];
  return info.subjectSlug === "maths" ? `/class-12/maths/${info.paperSlug}/test-series` : `/class-12/${info.subjectSlug}/test-series`;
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

/* ── C12-PCM-1: the PCM combo (Physics + Chemistry + Maths Standard or Applied) ─────────────────────────────── */

export type C12Combo = "pcm-standard" | "pcm-applied";
/** What a Class 12 Buy can sell: one series, or a combo of three. */
export type C12Buyable = C12Product | C12Combo;

export interface C12ComboInfo {
  combo: C12Combo;
  sku: "test_series_c12_pcm_std" | "test_series_c12_pcm_app";
  packId: string;
  /** "Standard Maths" / "Applied Maths" - the choice on the card. */
  mathsLabel: string;
  shortLabel: string;
  baseInr: number;
  components: readonly [C12Product, C12Product, C12Product];
}

export const C12_COMBO_INFO: Readonly<Record<C12Combo, C12ComboInfo>> = {
  "pcm-standard": {
    combo: "pcm-standard",
    sku: "test_series_c12_pcm_std",
    packId: "test_series_c12_pcm_std:all",
    mathsLabel: "Standard Maths",
    shortLabel: "PCM with Standard Maths",
    baseInr: C12_COMBO_BASE_INR,
    components: ["physics", "chemistry", "standard"],
  },
  "pcm-applied": {
    combo: "pcm-applied",
    sku: "test_series_c12_pcm_app",
    packId: "test_series_c12_pcm_app:all",
    mathsLabel: "Applied Maths",
    shortLabel: "PCM with Applied Maths",
    baseInr: C12_COMBO_BASE_INR,
    components: ["physics", "chemistry", "applied"],
  },
};

export function isC12Combo(b: C12Buyable): b is C12Combo {
  return b === "pcm-standard" || b === "pcm-applied";
}
/** The SKU / packId / base price of anything a Class 12 Buy sells. */
export function c12BuyInfo(b: C12Buyable): { sku: C12SeriesSku | C12ComboInfo["sku"]; packId: string; shortLabel: string; baseInr: number } {
  return isC12Combo(b) ? C12_COMBO_INFO[b] : C12_PRODUCT_INFO[b];
}
/** The page a purchase lands on: the series' own page, or (a combo) the plans page, where each subject shows "Open your tests". */
export function c12BuyPath(b: C12Buyable): string {
  return isC12Combo(b) ? "/class-12/pricing" : c12SeriesPath(b);
}
/** "₹2,500 + GST · valid till 31 Mar 2027". */
export function c12ComboPriceLine(): string {
  return `${formatInr(C12_COMBO_BASE_INR)} + GST · valid till ${C12_SERIES_VALID_TILL}`;
}
/** What the three series cost bought one by one, less the combo (base prices): 4,497 - 2,500 = 1,997. */
export const C12_COMBO_SAVING_INR = 3 * C12_SERIES_BASE_INR - C12_COMBO_BASE_INR;
