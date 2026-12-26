/**
 * REVEAL-SUBJECT-1 (live bug 10 Dec 2026) — a paper's subject is the PAPER's, never the page's.
 *
 * Full Mock's "My results" lists every mock of both subjects, so a Maths mock (FM-M-02) can be opened while the route is
 * /full-mock/10/Science. Its reveal-all finalisation, its upload grade and its marks then saved the record with the ROUTE's
 * subject: "My results" filed it under Science and its stored graded sheet read "Science · Maths · Mock #2".
 *
 * Two pure helpers, no imports (sessionRecords loads with the entry chunk):
 *   · `paperSessionSubject` — the subject a record of THIS paper is written with: the paper's own subject, else what its id /
 *     code encodes, else the caller's fallback (the page's subject — only ever reached by a paper that names none).
 *   · `repairRecordSubject` — read-time repair of a record already saved wrong: when its worksheet id or its code CLEARLY
 *     encodes a subject and the stored one disagrees, the code wins (display + filters). Nothing is written to Firestore.
 *     Applied where records are SHOWN and FILTERED (Full Mock / Chapter Test "My results", Home's awaiting-sheet rows, the
 *     next FM / CT number, the stored graded sheet) — never inside sessionRecords' read functions, whose read of an old
 *     record is frozen by the overlay acceptance gates (check_improve_ / quick_practice_overlay_additive_acceptance.mjs).
 */

/** CHEM-PRODUCT-1 (owner ruling 19 Dec 2026): + "chemistry", the Class 12 Chemistry (043) papers - never "science". Only a paper
 *  whose own subject label says Chemistry is one; no Class 10 id or code letter ever encodes it. */
/** PHYS-PRODUCT-1 (owner ruling 20 Dec 2026): + "physics", the Class 12 Physics (042) papers - never "science", by the same rule. */
/** BIO-PRODUCT-1: + "biology", the Class 12 Biology (044) papers - never "science", by the same rule. */
export type PaperSubject = "maths" | "science" | "chemistry" | "physics" | "biology";

/** "Maths" / "Mathematics" / "maths" -> maths; "Science" -> science; "Chemistry" -> chemistry; "Physics" -> physics; "Biology" -> biology; else null. PURE. */
export function subjectFromLabel(label: unknown): PaperSubject | null {
  const s = String(label ?? "").trim().toLowerCase();
  if (!s) return null;
  if (/^sci/.test(s)) return "science";
  if (/^math/.test(s)) return "maths";
  if (/^chem/.test(s)) return "chemistry";
  if (/^phys/.test(s)) return "physics"; // PHYS-PRODUCT-1
  if (/^bio/.test(s)) return "biology"; // BIO-PRODUCT-1
  return null;
}

/** Worksheet ids that carry their subject letter: Test Series mocks `fm-ts1-m3--…`, focus sets `fm-tsfs-mla1--…`, custom
 *  chapter papers `fm-cu1-m-…--…`. A freshly drawn mock (`fm-<time>-<rand>`) carries none. */
const WORKSHEET_ID_SUBJECT = /^fm-(?:ts1|tsfs|cu1)-([ms])/i;
/** Record codes of ONE-subject papers that carry their subject letter: FM-M-02, CT-S-LIFE-01, WS-M-RN-03, PK-M-RN-CT1.
 *  Answer Checker (CI-), Important Questions (IQ-) and Quick Practice (QP-) records are left out on purpose: an Answer Checker
 *  paper can mix Maths and Science (its record lists both via questionTopics), so its code letter is not a paper-wide fact. */
const CODE_SUBJECT = /^(?:FM|CT|WS|PK)-([MS])-/;

const fromLetter = (l: string): PaperSubject => (l.toLowerCase() === "s" ? "science" : "maths");

/** The subject a worksheet id encodes, or null. PURE. */
export function subjectOfWorksheetId(worksheetId: unknown): PaperSubject | null {
  const m = WORKSHEET_ID_SUBJECT.exec(String(worksheetId ?? ""));
  return m ? fromLetter(m[1]) : null;
}

/** The subject a record code encodes, or null. PURE. */
export function subjectOfCode(code: unknown): PaperSubject | null {
  const m = CODE_SUBJECT.exec(String(code ?? ""));
  return m ? fromLetter(m[1]) : null;
}

/** The subject a paper's identity encodes: its worksheet id first (the paper itself), then its code. Null when neither does. */
export function encodedSubject(worksheetId: unknown, code: unknown): PaperSubject | null {
  return subjectOfWorksheetId(worksheetId) ?? subjectOfCode(code);
}

/**
 * The subject to write a record of this paper with. The paper's own subject wins; then its id / code; the fallback (the
 * page's route subject) only when the paper names none. PURE.
 */
export function paperSessionSubject(
  paper: { subject?: unknown; worksheetId?: unknown } | null | undefined,
  code: unknown,
  fallback: PaperSubject,
): PaperSubject {
  return subjectFromLabel(paper?.subject) ?? encodedSubject(paper?.worksheetId, code) ?? fallback;
}

/**
 * Read-time repair: a record whose worksheet id / code clearly encodes a subject that its stored `subject` disagrees with is
 * returned with the encoded subject (a new object); every other record is returned AS IS (same object). PURE — the caller
 * decides where the repaired copy is used; this never writes.
 */
export function repairRecordSubject<T extends { id?: unknown; worksheetId?: unknown; subject?: unknown }>(record: T): T {
  if (!record) return record;
  const encoded = encodedSubject(record.worksheetId, record.id);
  if (!encoded || record.subject === encoded) return record;
  return { ...record, subject: encoded };
}

/** `repairRecordSubject` over a list (a record that needs no repair is the same object). PURE. */
export function withPaperSubjects<T extends { id?: unknown; worksheetId?: unknown; subject?: unknown }>(records: readonly T[]): T[] {
  return records.map((r) => repairRecordSubject(r));
}
