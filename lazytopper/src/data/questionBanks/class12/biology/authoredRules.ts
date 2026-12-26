/**
 * BIO-AUTHOR-1 (26 Dec 2026): the rules for LazyTopper-AUTHORED Class 12 Biology rows (C12B-LT-<CH>-NNN) as PURE functions, used by
 * ./authoredOriginality.guard.test.ts and ./authoredKeyBalance.guard.test.ts. Not imported by served code; exports no row arrays.
 * The engine is the Physics one (../physics/authoredRules.ts): text rules, data atoms, key balance. Only what Biology needs is here:
 *   seq      an official row's nucleotide sequence used again (12 bases or more in a row, as DNA or RNA, either strand, either way);
 *   phrase   official wording re-used: a third or more of the row's 7-word phrases stand in one official row.
 * In words: ./AUTHORING_RULES.md. A clean result means "not found", never "original".
 */
import type { C12PRow } from "../physics/chapters";
import {
  authoredRowErrors as rowErrors, findCopies as findCopiesOf, keyReferenceErrors as keyErrors, LABELLED_ASK, LABELS_STEP, STEP_MINIMUM,
  type AuthoredSubject, type PhysHit,
} from "../physics/authoredRules";
import type { C12BRow } from "./chapters";
import { AUTHORED_ID, DRAW_ASK } from "./guards";

export { LABELLED_ASK, LABELS_STEP, STEP_MINIMUM };
export const BIOLOGY_AUTHORED: AuthoredSubject = { prefix: "C12B-LT-", id: AUTHORED_ID, derivation: null, drawAsk: DRAW_ASK };
export const isAuthored = (q: Pick<C12BRow, "id">): boolean => q.id.startsWith(BIOLOGY_AUTHORED.prefix);

/** The Physics row type differs only in the names of its pin notes. */
const asEngine = (rows: readonly C12BRow[]) => rows as unknown as readonly C12PRow[];
export const authoredRowErrors = (rows: readonly C12BRow[], figureCount?: (id: string) => number): string[] => rowErrors(asEngine(rows), figureCount, BIOLOGY_AUTHORED);
export const keyReferenceErrors = (rows: readonly C12BRow[]): string[] => keyErrors(asEngine(rows), isAuthored);

// ── Nucleotide sequences ──
export const SEQ_MIN = 12;
const COMP: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
/** Every sequence of SEQ_MIN or more bases printed in a text, as DNA letters without spaces or dashes. */
export function sequences(text: string): string[] {
  return [...text.matchAll(/(?<![A-Za-z])[ATGCU](?:[\s\-–—]{0,3}[ATGCU]){11,}(?![A-Za-z])/g)].map((m) => m[0].replace(/[^ATGCU]/g, "").replace(/U/g, "T"));
}
const forms = (s: string): string[] => {
  const c = [...s].map((b) => COMP[b]).join("");
  return [s, c, [...s].reverse().join(""), [...c].reverse().join("")];
};
/** `a` and `b` print a common run of SEQ_MIN bases (same strand, its complement, or either read backwards). */
export function sharesSequence(a: string, b: string): boolean {
  const B = sequences(b).flatMap(forms);
  if (!B.length) return false;
  return sequences(a).some((s) => Array.from({ length: s.length - SEQ_MIN + 1 }, (_, i) => s.slice(i, i + SEQ_MIN)).some((w) => new Set(w).size > 1 && B.some((x) => x.includes(w))));
}

// ── Re-used wording ──
export const PHRASE = 7;
export const PHRASE_SHARE = 1 / 3;
/** Printed on many papers, so never evidence of a copy: the case and option furniture. */
const FURNITURE = /read the (?:following )?passage (?:given below )?and answer the questions? that follows?|study the (?:graph|table|figure|data|diagram)[^.\n]{0,40}and answer the questions? that follows?|attempt either sub-?part \S+ or \S+/gi;
const phrases = (t: string): Set<string> => {
  const w = t.replace(FURNITURE, " ").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  return new Set(Array.from({ length: Math.max(0, w.length - PHRASE + 1) }, (_, i) => w.slice(i, i + PHRASE).join(" ")));
};

export type BioHit = PhysHit;
/** Every flagged (authored row, other row) pair: the Physics engine's rules plus `seq` and `phrase` against official rows. */
export function findCopies(rows: readonly C12BRow[]): BioHit[] {
  const hits = findCopiesOf(asEngine(rows), [], isAuthored);
  const text = (q: C12BRow) => `${q.questionText}\n${q.diagramDescription ?? ""}`;
  const off = rows.filter((q) => !isAuthored(q)).map((q) => ({ id: q.id, t: text(q), p: phrases(q.questionText) }));
  for (const q of rows.filter(isAuthored)) {
    const mine = phrases(q.questionText);
    for (const o of off) {
      const rules: string[] = [];
      if (sharesSequence(text(q), o.t)) rules.push("seq");
      if (mine.size >= 8 && [...mine].filter((x) => o.p.has(x)).length / mine.size >= PHRASE_SHARE) rules.push("phrase");
      if (!rules.length) continue;
      const known = hits.find((h) => h.authored === q.id && h.other === o.id);
      if (known) known.rules.push(...rules);
      else hits.push({ authored: q.id, other: o.id, rules });
    }
  }
  return hits;
}
