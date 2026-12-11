/**
 * C12-SURFACE S1 — is this pathname inside the Class 12 tree (`/class-12` or `/class-12/...`)?
 * Exact segment match: `/class-12x`, `/class-120` and `/x/class-12` are not Class 12. Ships in the entry chunk
 * (App.tsx reads it), so it stays one regex.
 */
const CLASS12_ROUTE = /^\/class-12(\/|$)/;

export function isClass12Route(pathname: string): boolean {
  return CLASS12_ROUTE.test(pathname);
}
