/**
 * packManifest - what a pack contains, as plain data for the "What you get" slide of the pack pop-up (PACKS-UX-1).
 *
 * PURE and bank-free: it reads only the chapter list and the labels, so it can run on first paint without fetching the
 * question bank. It lists the KINDS of files (and how many papers there are), never a question count: exact counts need the
 * bank and come from `countChapterQuestions` in packContent (lazy). Mirrors what `buildPackFiles` builds:
 *   chapter  Section A-E question sheets + answer keys, Chapter Test 1 and 2, Worksheet (each paper with a key)
 *   mock     MOCKS_PER_SUBJECT full papers per subject (each with a key)
 *   subject  its chapters (grouped by chapter) + that subject's mock papers
 *   bundle   both subjects
 */
import {
  PACK_CHAPTER_SLUGS,
  PACK_PRICE_INR,
  PACK_SUBJECTS,
  chaptersOfSubject,
  subjectLabel,
  type PackSku,
  type PackSubject,
} from "../../services/packs";
import {
  ALL_NCERT_CHAPTERS,
  BUNDLE_NAME,
  MATHS_MOCK_PATTERN,
  MATHS_NCERT_CHAPTERS,
  MOCKS_PER_SUBJECT,
  SCIENCE_NCERT_CHAPTERS,
  packChapterLabel,
  CBQ_SUBJECT_CLAIM,
  TEST_SERIES_CHECKS_PER_PAPER_COPY,
  TEST_SERIES_VALIDITY,
  TEST_SERIES_WRITTEN_SECTIONS,
  TEST_SERIES_NAME,
} from "./packLabels";
import { seriesTotals } from "../testSeries/testSeries";

export interface PackManifestItem {
  /** Display name, e.g. "Chapter Test 1". */
  label: string;
  /** One short line under the name. */
  detail: string;
  /** True when the item ships with its own answer key file. */
  withKey: boolean;
}

export interface PackManifestGroup {
  /** "Real Numbers", "Maths mock papers" ... */
  heading: string;
  /** Present for chapter groups: the chapter slug. */
  chapter?: string;
  items: PackManifestItem[];
}

export interface PackManifest {
  title: string;
  groups: PackManifestGroup[];
  /** Chapter packs in the pack (a chapter pack is 1; Trigonometry is one pack covering Ch 8 + 9). */
  chapterPacks: number;
  /** Full mock papers in the pack. */
  mockPapers: number;
  /** Paper-shaped files you can print and solve: chapter tests, worksheets and mocks (each with a key). */
  papers: number;
}

const CHAPTER_ITEMS: readonly PackManifestItem[] = [
  { label: "Question sheets, Sections A to E", detail: "Every question of the chapter in board order, each section with worked solutions", withKey: true },
  { label: "Chapter Test 1", detail: "A full test drawn from the chapter, with worked solutions", withKey: true },
  { label: "Chapter Test 2", detail: "A second test with different questions, with worked solutions", withKey: true },
  { label: "Worksheet", detail: "Mixed practice from all sections, with worked solutions", withKey: true },
];
/** Of the chapter's items, those that are papers (tests + worksheet). */
const CHAPTER_PAPERS = 3;

function chapterGroup(slug: string): PackManifestGroup {
  return { heading: packChapterLabel(slug), chapter: slug, items: CHAPTER_ITEMS.map((i) => ({ ...i })) };
}

const CBQ_CHAPTER_ITEMS: readonly PackManifestItem[] = [
  { label: "Competency-based questions", detail: "1- to 5-mark questions, MCQ to long answer, in board order, with marks shown on each question", withKey: true },
];

function cbqChapterGroup(slug: string): PackManifestGroup {
  return { heading: packChapterLabel(slug), chapter: slug, items: CBQ_CHAPTER_ITEMS.map((i) => ({ ...i })) };
}

function mockGroup(subject: PackSubject): PackManifestGroup {
  const name = subjectLabel(subject);
  const pattern = subject === "maths" ? ` at ${MATHS_MOCK_PATTERN} level` : "";
  return {
    heading: `${name} mock papers`,
    items: Array.from({ length: MOCKS_PER_SUBJECT }, (_, i) => ({
      label: `Mock paper ${i + 1}`,
      detail: `${name} full board pattern${pattern}, 80 marks, with worked solutions`,
      withKey: true,
    })),
  };
}

/** The manifest of a pack. `target` is a chapter slug (chapter) or "maths" | "science" (mock, subject); ignored for the bundle. */
export function packManifest(sku: PackSku, target?: string): PackManifest {
  switch (sku) {
    case "pack_chapter": {
      const slug = target && PACK_CHAPTER_SLUGS.includes(target) ? target : "";
      return {
        title: slug ? `Chapter Pack · ${packChapterLabel(slug)}` : "Chapter Pack",
        groups: slug ? [chapterGroup(slug)] : [{ heading: "Your chapter", items: CHAPTER_ITEMS.map((i) => ({ ...i })) }],
        chapterPacks: 1,
        mockPapers: 0,
        papers: CHAPTER_PAPERS,
      };
    }
    case "pack_mock": {
      const subject: PackSubject = target === "science" ? "science" : "maths";
      return { title: `Mock Pack · ${subjectLabel(subject)}`, groups: [mockGroup(subject)], chapterPacks: 0, mockPapers: MOCKS_PER_SUBJECT, papers: MOCKS_PER_SUBJECT };
    }
    case "pack_subject": {
      const subject: PackSubject = target === "science" ? "science" : "maths";
      const chapters = chaptersOfSubject(subject);
      return {
        title: `Subject Pack · ${subjectLabel(subject)}`,
        groups: [...chapters.map(chapterGroup), mockGroup(subject)],
        chapterPacks: chapters.length,
        mockPapers: MOCKS_PER_SUBJECT,
        papers: chapters.length * CHAPTER_PAPERS + MOCKS_PER_SUBJECT,
      };
    }
    case "pack_cbq": {
      const subject: PackSubject = target === "science" ? "science" : "maths";
      const chapters = chaptersOfSubject(subject);
      return {
        title: `${subjectLabel(subject)} CBQ Pack`,
        groups: [
          { heading: "Start here", items: [{ label: "How examiners mark a CBQ", detail: "Step marks, half marks, error carried forward and units: one page", withKey: false }] },
          ...chapters.map(cbqChapterGroup),
        ],
        chapterPacks: chapters.length,
        mockPapers: 0,
        papers: 0,
      };
    }
    case "pack_bundle": {
      const groups: PackManifestGroup[] = [];
      for (const s of PACK_SUBJECTS) groups.push(...chaptersOfSubject(s).map(chapterGroup), mockGroup(s));
      return {
        title: BUNDLE_NAME,
        groups,
        chapterPacks: PACK_CHAPTER_SLUGS.length,
        mockPapers: MOCKS_PER_SUBJECT * PACK_SUBJECTS.length,
        papers: PACK_CHAPTER_SLUGS.length * CHAPTER_PAPERS + MOCKS_PER_SUBJECT * PACK_SUBJECTS.length,
      };
    }
    case "test_series":
      // TS-PACK-1: not a PDF pack - no files; its papers are the Test Series pages.
      return { title: TEST_SERIES_NAME, groups: [], chapterPacks: 0, mockPapers: 0, papers: seriesTotals().total };
  }
}

/**
 * What a Subject Pack saves against buying its chapter packs and its mock pack singly:
 * (chapter packs in the subject x chapter price + mock price) - subject price. Maths has 13 chapter packs (Trigonometry
 * is one pack covering Ch 8 + 9), so it is 13 x 49 + 99 - 199 = 537, the same as Science.
 */
export function subjectSaving(subject: PackSubject): number {
  return chaptersOfSubject(subject).length * PACK_PRICE_INR.pack_chapter + PACK_PRICE_INR.pack_mock - PACK_PRICE_INR.pack_subject;
}

/** The Bundle against two Subject Packs. */
export function bundleSavingBase(): number {
  return PACK_PRICE_INR.pack_subject * PACK_SUBJECTS.length;
}

export interface PackSummaryRow {
  label: string;
  value: string;
}

const rupees = (n: number): string => `\u20b9${n}`;

/** PACKS-CLS-1: the value of the "Questions" row while the bank is still being counted (never a guessed number). */
export const PACK_QUESTIONS_COUNTING = "Counting\u2026";

/** SELL-FIX-1: why the NCERT chapter count is one more than the chapter-pack count (packLabels: Trigonometry = Ch 8 + Ch 9, one pack). */
const TRIG_NOTE = "Trigonometry is 2 NCERT chapters, 1 pack";

/**
 * The short "What you get" rows of the pop-up: a label and a value, in the order the owner approved. `questions` is the exact
 * question count when the bank has been read (lazy), otherwise null and the row shows the sections instead of a made-up number.
 * PACKS-CLS-1: `counting` = the count is still loading. The Subject / Bundle "Questions" row is then already in place with an
 * honest "Counting…" value, so the rows below it do not jump down when the number arrives (it is dropped only if counting fails).
 */
export function packSummaryRows(sku: PackSku, target?: string, questions: number | null = null, counting = false): PackSummaryRow[] {
  const subject: PackSubject = target === "science" ? "science" : "maths";
  const nf = (n: number): string => n.toLocaleString("en-IN");
  const questionsRow: PackSummaryRow[] =
    questions !== null ? [{ label: "Questions", value: nf(questions) }] : counting ? [{ label: "Questions", value: PACK_QUESTIONS_COUNTING }] : [];
  switch (sku) {
    case "pack_chapter":
      return [
        { label: "Question sheets, Sections A to E", value: questions !== null ? `${nf(questions)} questions` : "A\u2013E" },
        { label: "Worked solutions, step by step", value: "A\u2013E" },
        { label: "Chapter tests with marking guide", value: "2" },
        { label: "Worksheet with marking guide", value: "1" },
      ];
    case "pack_mock":
      return [
        { label: "Full board-pattern papers", value: String(MOCKS_PER_SUBJECT) },
        { label: "Worked solutions, step by step", value: String(MOCKS_PER_SUBJECT) },
        { label: "Marks per paper", value: "80" },
        ...(subject === "maths" ? [{ label: "Maths level", value: MATHS_MOCK_PATTERN }] : []),
      ];
    case "pack_subject": {
      const ncert = subject === "maths" ? MATHS_NCERT_CHAPTERS : SCIENCE_NCERT_CHAPTERS;
      return [
        { label: `Chapter packs (${ncert} NCERT chapters)`, value: subject === "maths" ? `${chaptersOfSubject(subject).length} (${TRIG_NOTE})` : String(chaptersOfSubject(subject).length) },
        ...questionsRow,
        { label: "Mock papers with marking guide", value: String(MOCKS_PER_SUBJECT) },
        { label: "You save", value: rupees(subjectSaving(subject)) },
      ];
    }
    case "pack_cbq":
      return [
        { label: "Competency questions", value: CBQ_SUBJECT_CLAIM },
        { label: "Chapters", value: String(chaptersOfSubject(subject).length) },
        { label: "Formats", value: "MCQ \u00b7 Assertion-Reason \u00b7 Short answer \u00b7 Case study \u00b7 Long answer" },
        { label: "Step-wise worked solutions", value: "Included in the pack" },
      ];
    case "pack_bundle":
      return [
        { label: "Chapter packs, both subjects", value: String(PACK_CHAPTER_SLUGS.length) },
        { label: "NCERT chapters covered", value: `${ALL_NCERT_CHAPTERS} (${TRIG_NOTE})` },
        ...questionsRow,
        { label: "Mock papers with marking guide", value: String(MOCKS_PER_SUBJECT * PACK_SUBJECTS.length) },
        { label: `Instead of 2 \u00d7 ${rupees(PACK_PRICE_INR.pack_subject)}`, value: rupees(bundleSavingBase()) },
      ];
    case "test_series":
      return [
        { label: "Numbered chapter tests", value: String(seriesTotals().chapterTests) },
        { label: "Full-length tests", value: String(seriesTotals().fullMocks) },
        { label: `Written answers checked, ${TEST_SERIES_WRITTEN_SECTIONS}`, value: TEST_SERIES_CHECKS_PER_PAPER_COPY },
        { label: "Subjects", value: "Maths + Science" },
        { label: "Validity", value: TEST_SERIES_VALIDITY },
      ];
  }
}
