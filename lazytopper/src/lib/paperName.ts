/**
 * Paper-name helpers (pure, dependency-free). GRADED-SHEET-V2 + the 9 Dec 2026 owner ruling: a paper code is only ever the
 * small "Ref" line of a graded sheet, never its title or running header.
 */
/** An internal record key ("IQ-M-1A2B3C4D", "CI-S-LIFE-03") is never a sheet's title. */
export function isRecordKey(s: unknown): boolean {
  return /^[A-Z]{2,4}(?:-[A-Z0-9]+){1,4}$/.test(String(s ?? "").trim());
}

/** Owner ruling (9 Dec 2026, REVEAL-ANSWER-1 add): a paper code is only ever the small "Ref" line, never part of the title or
 *  the running header. A stored paper name that carries its code ("Maths + Science · 2 chapters · CI-S-CHEM-03") loses that
 *  trailing "· <code>" (the given code, or any record-key-shaped last part). Everything else is kept as it is. PURE. */
export function paperNameWithoutCode(name: unknown, code?: string | null): string {
  let n = String(name ?? "").trim();
  const c = String(code ?? "").trim();
  for (let i = 0; i < 2; i += 1) {
    const m = /^(.*\S)\s*·\s*([^·]+?)\s*$/.exec(n);
    if (!m) break;
    const last = m[2].trim();
    if ((c && last.toLowerCase() === c.toLowerCase()) || isRecordKey(last)) n = m[1].trim();
    else break;
  }
  return n;
}

