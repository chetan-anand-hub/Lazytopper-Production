/**
 * C12-ANNOUNCE-1: the Class 12 Test Series launch flag, in a module with NO imports so the landing page and /pricing
 * (entry chunk) can read it without pulling c12Products / checksPolicy in. c12Products re-exports it.
 *
 * Dark until launch: VITE_TS_C12_ENABLED must be exactly "1". Read as the literal expression Vite rewrites at build time
 * (unchanged from c12Products, where it lived until now).
 */
export function c12TestSeriesEnabled(): boolean {
  try {
    const raw: unknown = import.meta.env.VITE_TS_C12_ENABLED;
    return typeof raw === "string" && raw.trim() === "1";
  } catch {
    return false;
  }
}
