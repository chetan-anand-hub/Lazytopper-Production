/**
 * C10-FREEZE-UPDATE (S0 of the Class 12 surface plan; owner approval 11 Dec 2026).
 *
 * The Class 10 freeze used to pin the WHOLE route table and the WHOLE public URL list, so the
 * first `/class-12` route would have turned it red. The recipe is now a PARTITION:
 *   (a) every path under another class's tree (`/class-9`, `/class-11`, `/class-12`) is set
 *       aside, and the REMAINDER must equal today's Class 10 fixture byte for byte (same
 *       members, same order, same duplicates);
 *   (b) every path that is not in the Class 10 fixture must sit under one of those trees.
 * So a new class can add pages without a fixture edit, and any change to a Class 10 path (an
 * added, removed, renamed or reordered one) is still red.
 *
 * Pure functions, no React: src/class10Freeze/classPartition.test.ts proves each side can fire.
 */

/** A path under another class's tree: `/class-9`, `/class-11`, `/class-12`, alone or with a sub-path. */
export const OTHER_CLASS_PATH = /^\/class-(9|11|12)(\/|$)/;

/** The path part of a route path or an absolute URL (`https://host/x` -> `/x`). */
export function pathOf(pathOrUrl: string): string {
  const m = pathOrUrl.match(/^[a-z][a-z0-9+.-]*:\/\/[^/]+(\/.*)?$/i);
  if (m) return m[1] ?? "/";
  return pathOrUrl;
}

export function isOtherClassPath(pathOrUrl: string): boolean {
  return OTHER_CLASS_PATH.test(pathOf(pathOrUrl));
}

/** The live list with every other-class path removed. Order and duplicates are kept. */
export function class10Only(list: readonly string[]): string[] {
  return list.filter((p) => !isOtherClassPath(p));
}

/** Live entries that are not in the Class 10 fixture AND are not under another class's tree. */
export function strayNewPaths(live: readonly string[], fixture: readonly string[]): string[] {
  const known = new Set(fixture);
  return live.filter((p) => !known.has(p) && !isOtherClassPath(p));
}
