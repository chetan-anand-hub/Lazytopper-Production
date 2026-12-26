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

/**
 * CHEM-PRODUCT-1 (owner ruling 19 Dec 2026): the Class 12 Chemistry Test Series (043) launch flag, on top of VITE_TS_C12_ENABLED.
 * Dark until VITE_C12_CHEM is exactly "1" (the server's own switch is TS_C12_CHEM_ENABLED); the literal expression Vite rewrites.
 */
export function c12ChemEnabled(): boolean {
  if (!c12TestSeriesEnabled()) return false;
  try {
    const raw: unknown = import.meta.env.VITE_C12_CHEM;
    return typeof raw === "string" && raw.trim() === "1";
  } catch {
    return false;
  }
}

/**
 * PHYS-PRODUCT-1 (owner ruling 20 Dec 2026): the Class 12 Physics Test Series (042) launch flag, on top of VITE_TS_C12_ENABLED, exactly
 * as Chemistry's. Dark until VITE_C12_PHYS is exactly "1" (the server's own switch is TS_C12_PHYS_ENABLED); default OFF.
 */
export function c12PhysEnabled(): boolean {
  if (!c12TestSeriesEnabled()) return false;
  try {
    const raw: unknown = import.meta.env.VITE_C12_PHYS;
    return typeof raw === "string" && raw.trim() === "1";
  } catch {
    return false;
  }
}

/** BIO-PRODUCT-1: the Class 12 Biology Test Series (044) launch flag, exactly as Physics's. Dark until VITE_C12_BIO is exactly "1" (the
 *  server's own switch is TS_C12_BIO_ENABLED); default OFF. */
export function c12BioEnabled(): boolean {
  if (!c12TestSeriesEnabled()) return false;
  try {
    const raw: unknown = import.meta.env.VITE_C12_BIO;
    return typeof raw === "string" && raw.trim() === "1";
  } catch {
    return false;
  }
}

/** CHEM-PRODUCT-1: is this Class 12 product's Test Series open on this build? Maths: VITE_TS_C12_ENABLED; Chemistry: that AND VITE_C12_CHEM;
 *  Physics (PHYS-PRODUCT-1): that AND VITE_C12_PHYS; Biology (BIO-PRODUCT-1): that AND VITE_C12_BIO. */
export function c12ProductEnabled(product: "standard" | "applied" | "chemistry" | "physics" | "biology"): boolean {
  return product === "chemistry" ? c12ChemEnabled() : product === "physics" ? c12PhysEnabled() : product === "biology" ? c12BioEnabled() : c12TestSeriesEnabled();
}

/** C12-PCM-1: the PCM combo is offered only while all three subjects are open on this build. Kill switch: VITE_C12_PCM_DISABLED=1. */
export function c12ComboEnabled(): boolean {
  try {
    const off: unknown = import.meta.env.VITE_C12_PCM_DISABLED;
    if (typeof off === "string" && off.trim() === "1") return false;
  } catch {
    return false;
  }
  return c12ChemEnabled() && c12PhysEnabled();
}
