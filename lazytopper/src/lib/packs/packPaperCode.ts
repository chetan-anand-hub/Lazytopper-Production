/**
 * Pack paper codes (PACKS-GRADE-1). A paper-shaped pack file prints a stable code so it can be uploaded for
 * grading through the existing path: `PK-<M|S>-<TOPIC|FULL>-<CT1|CT2|WS|M1..M8|CBQ1..CBQn>`.
 * BRIDGE-CODES-1 (8 Nov 2026): a CBQ Pack chapter is divided into gradable sets of about 10-15 questions (cbqSets.ts); set k is
 * `PK-<M|S>-<TOPIC>-CBQ<k>` and is filed and graded as a worksheet, exactly as the Chapter Pack's `-WS` paper.
 * The `PK-` prefix cannot collide with in-app codes (`WS-`, `CT-`, `FM-`). The code is a function of the
 * paper alone, never of the pack that sold it, so every re-download (and every covering pack) is one paper.
 */
import { chaptersOfSubject, subjectOfChapter, type PackSubject } from "../../services/packs";
import { topicAbbr } from "../../components/worksheet/worksheetNaming";

export type PackPaperCodeInput =
  | { kind: "ct1" | "ct2" | "ws"; chapter: string }
  | { kind: "mock"; subject: PackSubject; n: number }
  /** BRIDGE-CODES-1: a CBQ Pack set of a chapter; `set` is 1-based ("Set k of n"). */
  | { kind: "cbq"; chapter: string; set: number };

const letter = (s: PackSubject | null): "M" | "S" => (s === "science" ? "S" : "M");

/**
 * PACK-SYLLABUS-1 (owner ruling 5 Nov 2026): the graded papers whose questions changed when syllabus-excluded rows left them (three here; CBQ-PACK-HOLDS adds 20 below).
 * registerPackPaper stores each student's own snapshot under the printed code at download, so a student holding the OLD PDF keeps
 * grading against that saved copy under the OLD code, and a re-download of the corrected paper must not overwrite it. Each of these
 * therefore prints `<old code>-V2` (same characters as every other pack code, so every consumer that treats a code as an opaque
 * id accepts it; `-V2` cannot collide with a WS-/CT-/FM-/PK- code). Every other paper keeps its code for good.
 *
 * KEY-ONLY CORRECTIONS THAT KEEP THEIR CODE (HELD-KEYS-1, 8 Dec 2026, owner authorisation to correct held bank keys):
 * PK-S-LP-WS (LIFE-NCERT-5-VSA-006: amylase gives simple sugar, not glucose; pepsin/trypsin digest proteins, finally to amino acids) and
 * PK-S-CRAE-WS (CHEM-EXMPLR-1-SA-011: part (c) written without the contradictory I₂(s) state symbol). Same question ids, stems, options
 * and order; only the stored answer text changed, and the old text was wrong. Keeping the code lets a re-download replace the wrong key.
 */
export const REVISED_PACK_PAPER_CODES: ReadonlyMap<string, string> = new Map([
  ["PK-M-PO-WS", "PK-M-PO-WS-V2"],
  // TS-VERSION-1 (owner ruling 8 Dec 2026 23:07 IST, "drop them if they are wrong"): Mock 5's Q4, METAL-NCERT-3-MCQ-002, has no single right option
  // (sources split between (c) zinc coating and (d) all of the above, and none is safely right for a frying pan); swapped in place for
  // METAL-EXMPLR-3-MCQ-025 (same chapter, Section A, 1-mark MCQ; ledger "publish"), the same swap as Test Series FM-S5 version 2. Buyers holding
  // the -V2 PDF keep grading against their saved copy under -V2.
  ["PK-S-FULL-M5", "PK-S-FULL-M5-V3"],
  ["PK-S-MEOE-WS", "PK-S-MEOE-WS-V2"],
  // CBQ-PACK-HOLDS (cofounder ruling 27 Nov 2026): 14 ledger-held rows left the packs (PACK_LEDGER_HELD_IDS). Each paper or CBQ set that held
  // one drops a question, which renumbers the questions after it, so a student grading the OLD PDF must keep its saved copy under the OLD code.
  ["PK-M-FULL-M8", "PK-M-FULL-M8-V2"],
  ["PK-S-CRAE-CT2", "PK-S-CRAE-CT2-V2"],
  ["PK-S-ABAS-CT2", "PK-S-ABAS-CT2-V2"],
  ["PK-S-MANM-CT1", "PK-S-MANM-CT1-V2"],
  // HELD-KEYS-2 (owner ruling 8 Dec 2026 23:07 IST, "drop them if they are wrong"): the Worksheet's Q3, METAL-EXMPLR-3-MCQ-011, has two defensible
  // options (NCERT 2026-27 §3.4 names copper as found free, so (i) and (ii) is as right as (ii) and (iv)); it is swapped in place for METAL-NCERT-3-MCQ-001
  // (same chapter, Section A, 1-mark MCQ; ledger "publish"). Buyers holding the -V2 PDF keep grading against their saved copy under -V2.
  ["PK-S-MANM-WS", "PK-S-MANM-WS-V3"],
  ["PK-S-ELE-CT2", "PK-S-ELE-CT2-V2"],
  ["PK-M-SV-CBQ2", "PK-M-SV-CBQ2-V2"],
  ["PK-M-SV-CBQ3", "PK-M-SV-CBQ3-V2"],
  ["PK-M-SV-CBQ4", "PK-M-SV-CBQ4-V2"],
  ["PK-M-SV-CBQ5", "PK-M-SV-CBQ5-V2"],
  ["PK-M-SV-CBQ6", "PK-M-SV-CBQ6-V2"],
  ["PK-M-SV-CBQ7", "PK-M-SV-CBQ7-V2"],
  ["PK-M-SV-CBQ8", "PK-M-SV-CBQ8-V2"],
  ["PK-S-CRAE-CBQ2", "PK-S-CRAE-CBQ2-V2"],
  ["PK-S-ABAS-CBQ1", "PK-S-ABAS-CBQ1-V2"],
  ["PK-S-ABAS-CBQ4", "PK-S-ABAS-CBQ4-V2"],
  ["PK-S-MANM-CBQ1", "PK-S-MANM-CBQ1-V2"],
  ["PK-S-MANM-CBQ2", "PK-S-MANM-CBQ2-V2"],
  ["PK-S-MANM-CBQ3", "PK-S-MANM-CBQ3-V2"],
  ["PK-S-ELE-CBQ3", "PK-S-ELE-CBQ3-V2"],
]);

export function packPaperCode(input: PackPaperCodeInput): string {
  const base = baseCode(input);
  return REVISED_PACK_PAPER_CODES.get(base) ?? base;
}

function baseCode(input: PackPaperCodeInput): string {
  if (input.kind === "mock") return `PK-${letter(input.subject)}-FULL-M${input.n}`;
  if (input.kind === "cbq") return `PK-${letter(subjectOfChapter(input.chapter))}-${topicAbbr(input.chapter)}-CBQ${input.set}`;
  const tail = input.kind === "ct1" ? "CT1" : input.kind === "ct2" ? "CT2" : "WS";
  return `PK-${letter(subjectOfChapter(input.chapter))}-${topicAbbr(input.chapter)}-${tail}`;
}

/**
 * BRIDGE-CODES-1: the example code a CBQ Pack's own pages print ("e.g. PK-M-RN-CBQ1"): the subject's first chapter, Part 1 -
 * Set 1 - a code that pack really prints. Pure; no bank load.
 */
export function cbqPackExampleCode(subject: PackSubject): string {
  return packPaperCode({ kind: "cbq", chapter: chaptersOfSubject(subject)[0], set: 1 });
}
