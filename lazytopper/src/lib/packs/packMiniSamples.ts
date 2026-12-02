/**
 * packMiniSamples - the FREE MINI-PACK SAMPLE of every PDF pack (SAMPLE-MINI-1, owner ruling 2 Dec 2026).
 *
 * The one-page samples (packSamples.ts, PACK-SAMPLE-1) were all page 1 of a question paper: Section A MCQs only, no solutions, so
 * every pack's sample looked the same and the CBQ sample showed no CBQs. A mini sample is a 5-6 page PDF: the pack's own cover, a
 * short mixed set of REAL questions from the pack's own file (one per section, so a student sees every question type), the
 * step-marked worked solutions of exactly those questions, and a last page saying what the full pack holds (6-7 pages). It sits behind a free
 * sign-in (the one-page sample stays open to everyone as the preview). 6-7 pages each.
 *
 * LIGHT on purpose (no bank, no jsPDF): the sample links import it. The files are produced by
 * `scripts/samples/generatePackSamples.ts --mini` through the SAME pipeline as the paid PDF (buildPackFiles -> exportWorksheetPdf)
 * and committed under `public/samples/mini/`. Anti-fabrication: every question and solution is a bank row the pack itself prints;
 * this module only chooses WHICH rows.
 *
 * Chapters (owner ruling 2 Dec 2026, 17:01 IST): the most-searched ones - Maths: Triangles and Trigonometry; Science: Life
 * Processes and Electricity. Science mocks use Full Mock 2 (Full Mock 1 holds a question the syllabus guard flags - see packPreviews).
 */
import { PACK_SAMPLES, type PackSampleSpec } from "./packSamples";
import type { PackSku, PackSubject } from "../../services/packs";

export interface PackMiniPart {
  subject: PackSubject;
  /** The chapter slug the questions come from; null for a mock paper. */
  chapter: string | null;
  /** End of the pack's QUESTIONS file id, without "-questions" (e.g. "ct1", "cbq-part-1", "mock-maths-1"). */
  file: string;
  /** How many questions to take from that file. */
  count: number;
}

export interface PackMiniSampleSpec {
  /** Same stem as the one-page sample: `public/samples/mini/<id>.pdf`. */
  id: string;
  sku: PackSku;
  target: PackSubject | "all";
  /** What the cover and the last page call the sample ("Triangles", "Maths Full Mock 1"). */
  title: string;
  parts: PackMiniPart[];
}

const part = (subject: PackSubject, chapter: string | null, file: string, count: number): PackMiniPart => ({ subject, chapter, file, count });

function stemOf(sku: PackSku, target: PackSubject | "all"): string {
  const one: PackSampleSpec | undefined = PACK_SAMPLES.find((s) => s.sku === sku && s.target === target);
  if (!one) throw new Error(`no one-page sample for ${sku}:${target}`);
  return one.id;
}

const mini = (sku: PackSku, target: PackSubject | "all", title: string, parts: PackMiniPart[]): PackMiniSampleSpec => ({
  id: stemOf(sku, target),
  sku,
  target,
  title,
  parts,
});

export const PACK_MINI_SAMPLES: readonly PackMiniSampleSpec[] = [
  mini("pack_chapter", "maths", "Triangles · Chapter Test", [part("maths", "triangles", "ct1", 5)]),
  mini("pack_chapter", "science", "Life Processes · Chapter Test", [part("science", "life-processes", "ct1", 4)]),
  mini("pack_mock", "maths", "Maths Full Mock 1", [part("maths", null, "mock-maths-1", 5)]),
  mini("pack_mock", "science", "Science Full Mock 2", [part("science", null, "mock-science-2", 5)]),
  mini("pack_subject", "maths", "Trigonometry · Chapter Test", [part("maths", "trigonometry", "ct1", 5)]),
  mini("pack_subject", "science", "Electricity · Chapter Test", [part("science", "electricity", "ct1", 5)]),
  mini("pack_bundle", "all", "Triangles + Electricity", [part("maths", "triangles", "ct1", 3), part("science", "electricity", "ct1", 2)]),
  mini("pack_cbq", "maths", "Trigonometry · Board CBQs", [part("maths", "trigonometry", "cbq-part-1", 5)]),
  mini("pack_cbq", "science", "Life Processes · Board CBQs", [part("science", "life-processes", "cbq-part-1", 5)]),
];

export const MINI_SAMPLES_DIR = "/samples/mini";

export function packMiniSampleById(id: string): PackMiniSampleSpec | null {
  return PACK_MINI_SAMPLES.find((s) => s.id === id) ?? null;
}

export function packMiniSampleHref(s: { id: string }): string {
  return `${MINI_SAMPLES_DIR}/${s.id}.pdf`;
}

/** The query parameter a signed-out tap carries through /login, so the page can offer the file the moment the student is back. */
export const MINI_SAMPLE_PARAM = "sample";

/** A question as the picker needs to see it (a PersistedWorksheetQuestion fits). */
export interface MiniPickable {
  section: string;
  bankSection?: string;
  format?: string;
  options?: string[];
  solutionSteps?: string[];
}

/** "A".."E" from "A", "Section A", "Section A (1 mark)"; "" when none. Prefers the bank row's own section. */
export function sectionLetter(q: Pick<MiniPickable, "section" | "bankSection">): string {
  for (const raw of [q.bankSection, q.section]) {
    const m = /(?:^|section\s*)([A-E])\b/i.exec((raw ?? "").trim());
    if (m) return m[1].toUpperCase();
  }
  return "";
}

const isAssertionReason = (q: MiniPickable): boolean => /assertion/i.test(q.format ?? "");
const hasSolution = (q: MiniPickable): boolean => (q.solutionSteps?.length ?? 0) > 0;

/**
 * Chooses `n` questions so the sample shows every kind of question the paper has, in paper order: one per section A..E (Section A
 * twice when n allows: an MCQ and, if the paper has one, an assertion-reason), preferring questions that carry worked solution
 * steps (the solutions page is the point of the sample). Then fills up in paper order. Deterministic: same paper, same picks.
 */
export function pickMiniQuestions<T extends MiniPickable>(questions: readonly T[], n: number): T[] {
  if (n <= 0) return [];
  const chosen = new Set<number>();
  const take = (pred: (q: T) => boolean): void => {
    if (chosen.size >= n) return;
    const order = questions.map((q, i) => ({ q, i })).filter(({ i }) => !chosen.has(i));
    const hit = order.find(({ q }) => pred(q) && hasSolution(q)) ?? order.find(({ q }) => pred(q));
    if (hit) chosen.add(hit.i);
  };
  const inSection = (s: string) => (q: T) => sectionLetter(q) === s;
  // Section A: an MCQ first (not an assertion-reason), then the assertion-reason if there is one.
  take((q) => inSection("A")(q) && !isAssertionReason(q));
  for (const s of ["E", "C", "D", "B"]) take(inSection(s));
  take((q) => inSection("A")(q) && isAssertionReason(q));
  // A paper with no sections (or fewer than n kinds): fill up in paper order, solutions first.
  take(() => true);
  while (chosen.size < Math.min(n, questions.length)) {
    const before = chosen.size;
    take(() => true);
    if (chosen.size === before) break;
  }
  return questions.filter((_, i) => chosen.has(i));
}

/** The last page's headline for a sample: names the sample, never a number it cannot back. */
export function miniSampleHeadline(spec: PackMiniSampleSpec): string {
  const n = spec.parts.reduce((s, p) => s + p.count, 0);
  return `You have just tried ${n} real questions from the ${spec.title} paper${spec.parts.length > 1 ? "s" : ""}.`;
}

/** The Crash Course 2027 files a pack includes free (the ladder on /class-10-crash-course-2027); null: the pack includes none. */
export function miniSampleBonusLine(sku: PackSku): string | null {
  switch (sku) {
    case "pack_bundle":
      return "Free bonus: both Crash Course 2027 books (Maths and Science) and every chapter sheet.";
    case "pack_subject":
      return "Free bonus: that subject's Crash Course 2027 book and all its chapter sheets.";
    case "pack_cbq":
      return "Free bonus: that subject's Crash Course 2027 book.";
    case "pack_chapter":
      return "Free bonus: that chapter's Crash Course 2027 sheet.";
    default:
      return null;
  }
}

/** The link's words: a sample PACK (cover, questions, marking steps), next to the one-page "Free sample page"; no page count promised. */
export const MINI_SAMPLE_LINK_TEXT = "Free sample pack";

/** Client kill switch: VITE_SAMPLE_MINI_DISABLED=1 hides the mini-sample links (the one-page samples stay exactly as before). */
export function miniSamplesEnabled(): boolean {
  return import.meta.env.VITE_SAMPLE_MINI_DISABLED !== "1";
}

/**
 * /login with a same-site return to THIS page plus `?sample=<id>`, so the student lands back where they tapped with the file
 * offered. A path that is not same-site (`//host`, no leading slash) is never sent (the login page validates it again).
 */
export function miniSampleSignInPath(pathname: string, search: string, id: string): string {
  const params = new URLSearchParams(search);
  params.set(MINI_SAMPLE_PARAM, id);
  const path = `${pathname || "/"}?${params.toString()}`;
  const safe = path.startsWith("/") && !path.startsWith("//") ? path : "/";
  return `/login?reason=login&redirect=${encodeURIComponent(safe)}`;
}

/** The sample id a page was returned to after sign-in (`?sample=<id>`), or null. */
export function miniSampleFromSearch(search: string): string | null {
  const id = new URLSearchParams(search).get(MINI_SAMPLE_PARAM);
  return id && packMiniSampleById(id) ? id : null;
}
