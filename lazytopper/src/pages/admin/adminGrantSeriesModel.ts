/**
 * adminGrantSeriesModel - the pure half of the admin "Give a Test Series free" control (ADMIN-GRANT-SERIES-1).
 *
 * The SERVER decides everything that matters (POST /api/admin/grant-series, server/services/adminGrantSeries.cjs): who may give,
 * which series exist, price 0, the audit record. This sends only { uid, sku, requestId } - never a price.
 */
import { c12BioEnabled } from "../../lib/testSeriesC12/c12Flag";

export const GRANT_SERIES_API = "/api/admin/grant-series";

/** The five series, in the server's order (adminGrantSeries.cjs GRANTABLE_SERIES_SKUS; the test compares the two lists). */
export const GRANT_SERIES_OPTIONS = [
  { sku: "test_series", name: "Class 10 Test Series (Maths + Science)" },
  { sku: "test_series_c12_std", name: "Class 12 Maths Test Series (Standard, 041)" },
  { sku: "test_series_c12_app", name: "Class 12 Maths Test Series (Applied, 241)" },
  { sku: "test_series_c12_chem", name: "Class 12 Chemistry Test Series (043)" },
  { sku: "test_series_c12_phys", name: "Class 12 Physics Test Series (042)" },
] as const;
/** BIO-PRODUCT-1: Biology (044), offered only on a build with VITE_C12_BIO=1 (the server gives it only with TS_C12_BIO_ENABLED=1). */
const GRANT_BIO_OPTION = { sku: "test_series_c12_bio", name: "Class 12 Biology Test Series (044)" } as const;
export type GrantSeriesSku = (typeof GRANT_SERIES_OPTIONS)[number]["sku"] | typeof GRANT_BIO_OPTION.sku;

/** The series the control offers on this build. */
export function grantSeriesOptions(): ReadonlyArray<{ sku: GrantSeriesSku; name: string }> {
  return c12BioEnabled() ? [...GRANT_SERIES_OPTIONS, GRANT_BIO_OPTION] : GRANT_SERIES_OPTIONS;
}

export function seriesName(sku: GrantSeriesSku): string {
  return [...GRANT_SERIES_OPTIONS, GRANT_BIO_OPTION].find((o) => o.sku === sku)?.name ?? sku;
}

export function grantConfirmLine(maskedStudent: string, sku: GrantSeriesSku): string {
  return `Give ${maskedStudent} the ${seriesName(sku)} free? No charge, no invoice — not a sale.`;
}

export interface GrantSeriesResult {
  sku: GrantSeriesSku;
  validUntil: string;
}
export type GrantSeriesOutcome =
  | { ok: true; replayed: boolean; alreadyOwned: boolean; grant: GrantSeriesResult }
  | { ok: false; status: number | null; error: string };

/** What the server did, in its own terms: given, given already by this same request, or owned before (nothing changed). */
export function grantDoneLine(maskedStudent: string, out: Extract<GrantSeriesOutcome, { ok: true }>): string {
  const name = seriesName(out.grant.sku);
  if (out.alreadyOwned) return `${maskedStudent} already has the ${name}. Nothing was changed.`;
  return `${out.replayed ? "Already done" : "Done"}: ${maskedStudent} has the ${name} until ${out.grant.validUntil} (free, not a sale).`;
}

/** POST the grant with the signed-in admin's ID token. Never throws. */
export async function postGrantSeries(
  body: { uid: string; sku: GrantSeriesSku; requestId: string },
  getToken: () => Promise<string | null>,
): Promise<GrantSeriesOutcome> {
  const token = await getToken().catch(() => null);
  if (!token) return { ok: false, status: null, error: "Not signed in as an admin." };
  try {
    const res = await fetch(GRANT_SERIES_API, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const json = (await res.json().catch(() => null)) as
      | { ok?: boolean; replayed?: boolean; alreadyOwned?: boolean; grant?: GrantSeriesResult; error?: string }
      | null;
    if (res.ok && json?.ok === true && json.grant) {
      return { ok: true, replayed: json.replayed === true, alreadyOwned: json.alreadyOwned === true, grant: json.grant };
    }
    if (res.status === 401 || res.status === 403) return { ok: false, status: res.status, error: "Not authorised." };
    // A 200 we cannot read may have been applied: status null keeps the same-request retry available.
    return { ok: false, status: res.ok ? null : res.status, error: json?.error || "The series could not be given." };
  } catch {
    return { ok: false, status: null, error: "The series could not be given (network)." };
  }
}
