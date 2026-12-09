/**
 * TS-VERSION-1 - the VERSION a Test Series sitting belongs to, read from its worksheet id. PURE; no JSON import (safe anywhere).
 *
 * Every series worksheet id is `<prefix>--<tail>` (`fm-ts1-s5--<t>-<r>`, `ct-ts1p4-<topic>--<t>-<r>`, `fm-tsfs-mla4--<t>-<r>`): the
 * prefix names the paper and ends at the FIRST "--" (no topic key or code has a double hyphen). A version-n sitting (n ≥ 2) carries
 * `tsv<n>-` at the start of the tail: `fm-ts1-s5--tsv2-<t>-<r>`. The prefix is unchanged, so every existing prefix reader (the
 * series key, the focus-set code, resume matching, the server's startsWith admission) reads a version-2 sitting as the same paper.
 * A minted tail starts with an 8-character base-36 timestamp, so it can never begin `tsv<n>-`: every id minted before this lane is
 * version 1, for good. The server reads the SAME marker (testSeriesChecks.cjs `paperVersionOfWorksheetId`; parity test).
 */

const MARK = /^tsv([2-9]|[1-9][0-9])-/;

/** The tail of a series worksheet id (after its first "--"), or null when the id has no "--". */
function tailOf(id: string): { head: string; tail: string } | null {
  const i = id.indexOf("--");
  return i < 0 ? null : { head: id.slice(0, i + 2), tail: id.slice(i + 2) };
}

/** The paper version a worksheet id was minted for: n for a `tsv<n>-` marker, else 1. */
export function paperVersionOfWorksheetId(id: string | null | undefined): number {
  const parts = tailOf(String(id ?? ""));
  if (!parts) return 1;
  const m = MARK.exec(parts.tail);
  return m ? Number(m[1]) : 1;
}

/** The worksheet id of a version-`v` sitting: `v` ≤ 1 (or an id with no "--") returns the id unchanged; an existing marker is never doubled. */
export function withPaperVersion(id: string, v: number): string {
  if (!Number.isInteger(v) || v <= 1) return id;
  const parts = tailOf(id);
  if (!parts || MARK.test(parts.tail)) return id;
  return `${parts.head}tsv${v}-${parts.tail}`;
}
