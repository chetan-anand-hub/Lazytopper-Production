// src/components/seo/faqContent.ts
//
// SEO-QUICK-1 — the visible FAQ on /check-your-answer and /cbq-class-10, and the FAQPage JSON-LD that
// mirrors it. ONE source: the page renders `items`, `faqPageJsonLd(items)` serialises the same strings,
// so the structured data can never say something the page does not (Google requires the markup to match
// visible content).
//
// ★ NO RUPEE FIGURE HERE. The price depends on today's date (founding offer ends 30 Nov), and static
//   markup must be number-free (see config/pricing.ts and prerenderPrice.guard.test.ts). The answers
//   point at /pricing for the current price instead.
// ★ NO REACT, NO SERVICES: imported by the node script scripts/seo/writeStaticHeads.ts.
// ★ Every sentence restates something the page itself (or CLAUDE.md §13 / CBSE's published pattern) says.

import { BANK_CBQS_CLAIM, BANK_QUESTIONS_CLAIM, BUNDLE_NAME, CBQ_CHAPTER_CLAIM, CBQ_SUBJECT_CLAIM, MOCKS_PER_SUBJECT, REDOWNLOAD_UNTIL } from "../../lib/packs/packLabels";

export interface FaqItem {
  question: string;
  answer: string;
}

export const CHECK_ANSWER_FAQ: readonly FaqItem[] = [
  {
    question: "Is there a website that checks handwritten CBSE Class 10 answers?",
    answer:
      "Yes. LazyTopper's Answer Checker marks a handwritten Class 10 answer step by step, the way a CBSE examiner does. Write your answer on paper, photograph or upload it, and you see the marks for every step and where marks were lost. It covers CBSE Class 10 only, for Maths and Science.",
  },
  {
    question: "How do I get my Class 10 answer sheet checked with step marking?",
    answer:
      "Write the answer on paper as you would in the board exam, then photograph or upload it on LazyTopper. Each step is marked against CBSE's step-marking rules, so you see which steps earned marks and which lost them. Check one answer at a time, in Maths or Science.",
  },
  {
    // AI-VISIBILITY-2 (30 Nov 2026): the question is asked as "What is CBSE step marking?"; the answer is unchanged.
    question: "What is CBSE step marking, and how does it work in Class 10?",
    answer:
      "A Class 10 board answer worth 2, 3 or 5 marks is not marked as simply right or wrong. The marking scheme breaks it into value points and each one carries part of the marks, so writing the correct formula usually earns a step mark even if a later step goes wrong. A mistake is charged once, and your own correct method is accepted.",
  },
  {
    question: "What does the check show me?",
    answer:
      "The marks for every step and where marks were lost, so you know what to fix before the board exam. It is marked the way a CBSE examiner marks, and LazyTopper is not the official CBSE marking.",
  },
  {
    question: "Is it free to check my handwritten answer?",
    answer:
      "Yes, your first check is free without an account. A new account also gets a 3-day Premium trial with no card needed. After that you can keep the free Basic plan, or pay once for the Board Pass for regular checks; it is one payment, valid till 28 Feb 2027, and nothing renews. The current price is on the pricing page.",
  },
  {
    question: "Which subjects can I get checked?",
    answer: "CBSE Class 10 only, for Maths and Science. Class 9, 11 and 12 are not covered.",
  },
  {
    question: "Is LazyTopper the official CBSE marking?",
    answer:
      "No. LazyTopper (lazytopper.com) is a CBSE Class 10 Maths and Science preparation website. It is an independent platform and is not affiliated with CBSE. The marking principles on this page come from the general instructions printed with CBSE's published marking schemes.",
  },
];

export const CBQ_HUB_FAQ: readonly FaqItem[] = [
  {
    question: "What is a competency-based question (CBQ) in CBSE Class 10?",
    answer:
      "A CBQ asks you to use what you know in a new or real-life situation, not to repeat a definition. It can be a 1-mark MCQ or assertion-reason question, a case study, or a short or long answer of up to 5 marks.",
  },
  {
    question: "How much of the Class 10 paper is competency-based?",
    answer:
      "CBSE's Class 10 paper pattern sets about 50% of the paper as competency-focused questions (CBSE Circular Acad-30/2024). That is why CBQs are worth practising in every chapter.",
  },
  {
    question: "Is every CBQ explained step by step?",
    answer:
      "Yes. Each chapter page shows sample CBQs with step-by-step explanations and marks, so you can try a question on paper first and then see how the marks are earned.",
  },
  {
    question: "Are the CBQs free?",
    answer:
      "The chapter pages and CBQ practice are free to use. The CBQ Packs, printable question banks with worked steps, are a paid one-time purchase.",
  },
  {
    question: "Which classes and subjects are covered?",
    answer: "CBSE Class 10 only, for Maths and Science.",
  },
];

// CC27-SITE-1 - the Crash Course 2027 landing FAQ. Number-free (no price) and "free" appears only as "included free with".
export const CRASH_COURSE_FAQ: readonly FaqItem[] = [
  {
    question: "What is the Class 10 Crash Course 2027?",
    answer:
      "A revision set for CBSE Class 10 Maths and Science: a 1-page revision sheet for every chapter, NCERT diagrams, the most-asked board questions with marking schemes, and a 75-day plan to the boards. It is made by an IITian from IIT Kanpur.",
  },
  {
    question: "Can I buy the Crash Course on its own?",
    answer:
      "No. It is a bonus included free with the Board Pass, the Pre-Boards Test Series, the Maths + Science Bundle, a Subject Pack, a CBQ Pack or a Chapter Pack. A Chapter Pack includes that chapter's sheet(s).",
  },
  {
    question: "Which Crash Course files come with which purchase?",
    answer:
      "The Board Pass, the Test Series Pack and the Maths + Science Bundle include both subject books and every chapter sheet. A Subject Pack includes that subject's book and its chapter sheets. A CBQ Pack includes the book for its subject. A Chapter Pack includes that chapter's sheet(s).",
  },
  {
    question: "Does the Crash Course cover the 2026-27 syllabus?",
    answer:
      "Yes. It follows the CBSE 2026-27 Class 10 Maths and Science syllabus. Topics removed from that syllabus are not in it.",
  },
  {
    // AI-VISIBILITY-2: answers "free class 10 crash course 2027" - the two sample chapters are free; the full set is included, never sold alone.
    question: "Is there a free Class 10 crash course for 2027?",
    answer:
      "Two chapters of the Crash Course 2027 are free to download from this page with no sign-up: Maths (Triangles) and Science (Electricity), with the Start Here guide. The full Crash Course for both subjects is included with the Board Pass and the Pre-Boards Test Series.",
  },
];

// SEO-PAGES-1 — the FAQ on the three search-landing pages (src/components/seoPages/seoPages.ts). Number-free like the
// rest of this file: the pack prices are shown on the page from the pack helpers, never typed here.
export const MOCK_TEST_FAQ: readonly FaqItem[] = [
  {
    question: "What is a CBSE Class 10 mock test?",
    answer:
      "A mock test is a full practice paper in the board pattern, with the same sections and marks as the real paper, that you attempt in one sitting before the exam. LazyTopper has full mocks for Maths and for Science.",
  },
  {
    // AI-VISIBILITY-2 (30 Nov 2026): asked in the searcher's words, and says plainly what is free and what is paid.
    question: "Can I take a Class 10 Maths mock test free online?",
    answer:
      "Yes. On LazyTopper your first Class 10 Maths or Science test is free, and its written answers are marked step by step like a CBSE examiner. After that, the free plan opens a few Test Series papers each week with the MCQs marked, and written answers are checked with the Test Series or the Board Pass. The printable Mock Pack is a one-time paid PDF.",
  },
  {
    question: "Can I print the mock papers?",
    answer:
      "Yes. The Mock Pack is a printable PDF of eight board-pattern mock papers for one subject, with a marking guide. The Maths + Science Bundle adds every chapter question bank to the mocks for both subjects.",
  },
  {
    question: "How are my mock test answers marked?",
    answer:
      "Board answers are marked in steps, so the formula, the working, the final answer and the unit can each earn marks. The Answer Checker marks a photographed or uploaded handwritten answer step by step and shows where marks were lost.",
  },
  {
    question: "Can I practise CBSE Class 10 sample papers 2026-27 and get my answers checked?",
    answer:
      "Yes. Take a full board-pattern mock in Maths or Science, write your answers on paper, then upload a photo of a handwritten answer to the Answer Checker to see the marks for every step and where marks were lost. The first answer check is free without an account. CBSE publishes its own official sample papers on its website; LazyTopper's mocks are separate practice papers in the same pattern.",
  },
  {
    question: "Is this the real 2027 board paper?",
    answer:
      "No. A mock is practice in the board pattern, not the actual paper. LazyTopper is an independent platform and is not affiliated with CBSE.",
  },
];

// SEO-SELL-3 (owner, 28 Nov 2026) - the FAQ on /sample-paper-class-10 (src/pages/SamplePaperClass10Page.tsx). Number-free like the rest; the
// banned words (free, answer key, solutions, app) never appear. Every sentence restates the paper pattern or a rule the product already shows.
/** FREE-DL-1 - the free downloads page. Every fact here is a fact the page itself shows (sizes, sources, what is free). */
export const FREE_STUDY_FAQ: readonly FaqItem[] = [
  {
    question: "Are these Class 10 PDFs really free?",
    answer:
      "Yes. The formula sheets, the chapter-wise PYQ files, the syllabus weightage sheet, the must-write keywords for all 27 chapters, the examiner-style grading rubric and the Crash Course sample chapters download with no sign-up and no payment. Only the all-chapters PYQ file for a subject asks for a free sign-in.",
  },
  {
    question: "Where can I download a Class 10 formula sheet PDF for free?",
    answer:
      "On this page. The Maths formula sheet (7 pages, one per unit) and the Physics formula sheet (4 pages, one per chapter) cover the CBSE 2026-27 syllabus and download with no sign-up.",
  },
  {
    question: "Is there a free WhatsApp, Telegram or Discord channel for CBSE Class 10?",
    answer:
      "Yes. LazyTopper has a free WhatsApp channel, a free Telegram channel and a free Discord server for CBSE Class 10 Maths and Science. Each posts the Important Question of the Day with its step-marked answer. The Discord server also has rooms for free chapter MCQs, formula sheets, the official CBSE sample papers and doubts. The links are on this page.",
  },
  {
    question: "Which years do the chapter-wise PYQs cover?",
    answer:
      "Each chapter file has up to 30 real CBSE board questions from the 2018 to 2026 papers (there was no board exam in 2021), most-asked first, each with a worked solution showing the CBSE step marks. Questions on topics removed from the 2026-27 syllabus are left out.",
  },
  {
    question: "Are they for the 2026-27 syllabus and the 2027 boards?",
    answer:
      "Yes. The unit marks and chapters follow the CBSE Class 10 curriculum for 2026-27, the question types follow the CBSE 2026-27 sample papers, and the exam dates are from the CBSE date sheet for 2027. Topics removed from the syllabus are left out.",
  },
  {
    question: "Is the grading rubric an official CBSE document?",
    answer:
      "No. It is a LazyTopper revision guide based on CBSE marking schemes and the way examiners mark step by step. CBSE publishes its own marking schemes on its website.",
  },
  {
    question: "Can I get my own written answers checked?",
    answer:
      "Yes. Write an answer on paper, photograph it and upload it to the Answer Checker. It is marked step by step, the way a CBSE examiner marks, and shows where marks were lost. Your first check is free.",
  },
];

export const SAMPLE_PAPER_FAQ: readonly FaqItem[] = [
  {
    question: "Where can I find CBSE Class 10 sample papers for 2026-27?",
    answer: `CBSE publishes its own official sample papers and marking schemes on its website. LazyTopper adds ${MOCKS_PER_SUBJECT} separate board-pattern practice papers for Maths and ${MOCKS_PER_SUBJECT} for Science, each with the same sections and marks as the board paper.`,
  },
  {
    question: "What is the pattern of the Class 10 Maths sample paper?",
    answer:
      "Each Maths paper is 80 marks in five sections: Section A has 20 questions of 1 mark, Section B has 5 of 2 marks, Section C has 6 of 3 marks, Section D has 4 of 5 marks and Section E has 3 case-based questions of 4 marks. The Maths papers follow the Standard (041) pattern, and about half of each paper is competency-based.",
  },
  {
    question: "Is the Science sample paper built the same way?",
    answer:
      "Yes. Each Science paper is also 80 marks across Sections A to E with the same number of questions and marks in each section, and about half of the paper is competency-based.",
  },
  {
    question: "How is my sample paper marked?",
    answer:
      "Board answers are marked in steps, so the formula, the working, the final answer and the unit can each earn marks. Photograph your written answers and the paper is marked step by step like a CBSE examiner, with the lost marks shown. Section A questions score full marks or zero on the answer alone.",
  },
  {
    question: "Can I print the sample papers?",
    answer: `Yes. The Mock Pack is a printable PDF of ${MOCKS_PER_SUBJECT} board-pattern papers for one subject, each with a marking guide. The ${BUNDLE_NAME} adds every chapter question bank and both subjects' papers.`,
  },
  {
    question: "Is this the real 2027 board paper?",
    answer:
      "No. A sample paper is practice in the board pattern, not the actual paper. LazyTopper is an independent platform and is not affiliated with CBSE.",
  },
];

export const QUESTION_BANK_FAQ: readonly FaqItem[] = [
  {
    question: "What is in the LazyTopper Class 10 question bank?",
    answer:
      "Chapter-wise questions for every CBSE Class 10 Maths and Science chapter in the 2026-27 syllabus, with solutions, competency-based questions (CBQs) and chapter notes. Each chapter has its own pages.",
  },
  {
    question: "Is the Class 10 question bank free?",
    answer:
      "Chapter notes, CBQ pages, NCERT and Exemplar solutions and a free practice allowance are open without payment. The printable Chapter, Subject and Bundle packs are one-time paid PDFs.",
  },
  {
    question: "Are the questions chapter-wise?",
    answer:
      "Yes. Pick a chapter from the list on the page to open its notes, its CBQs and its NCERT solutions, or start practice for that chapter from the Practice hub.",
  },
  {
    question: "Is there a chapter-wise CBSE Class 10 question bank PDF?",
    answer:
      "Yes. The printable question bank packs put the chapter-wise Maths and Science question bank in PDF form with worked solutions: a Chapter Pack for one chapter, a Subject Pack for one whole subject, and a Maths + Science Bundle for both. They are one-time purchases and never renew; the price is shown on the PDF packs page.",
  },
  {
    question: "Does it cover the 2026-27 syllabus only?",
    answer:
      "Yes. Questions and chapters follow the CBSE 2026-27 Class 10 syllabus for Maths and Science, and topics removed from that syllabus are not included.",
  },
  {
    question: "Are the questions the real board questions?",
    answer:
      "The bank is practice material built around the CBSE pattern and past papers. LazyTopper is an independent platform and is not affiliated with CBSE.",
  },
];

export const MARKING_SCHEME_FAQ: readonly FaqItem[] = [
  {
    question: "How are CBSE Class 10 answers marked?",
    answer:
      "Every answer is marked against value points. A 1-mark MCQ is right or wrong on the answer alone, while a 2, 3 or 5-mark answer earns marks step by step: the formula, the working and the final answer are credited separately.",
  },
  {
    question: "What is error carried forward in CBSE marking?",
    answer:
      "If a step contains a calculation error but the later steps follow the correct method from that wrong value, the later steps still earn their marks. A mistake is charged once.",
  },
  {
    question: "Do I lose marks for a missing unit?",
    answer:
      "Yes. A final numerical answer without its SI unit loses half a mark.",
  },
  {
    question: "Are diagrams and chemical equations marked separately?",
    answer:
      "Yes. In Science a diagram's accuracy and its labels are marked separately, and a balanced chemical equation and its state symbols or catalyst can each earn half a mark.",
  },
  {
    question: "Where is the official CBSE marking scheme?",
    answer:
      "CBSE publishes its marking schemes on its website, cbse.gov.in. LazyTopper is an independent platform and is not affiliated with CBSE; this page explains the marking principles in plain words.",
  },
];

// SEO-LLM-2 (18 Nov 2026) — answer-first FAQs for the pages AI assistants and Google should name for "question bank PDF",
// "CBQ practice" and "important questions". Rendered with SeoFaq (always visible), serialised by faqPageJsonLd. Number-free
// except the pinned bank / CBQ claims: prices are shown on the pages from the pack helpers.
export const PACKS_ANSWER_FAQ: readonly FaqItem[] = [
  {
    question: "Is there a chapter-wise CBSE Class 10 question bank PDF?",
    answer: `Yes. LazyTopper covers CBSE Class 10 only (Maths and Science, 2027 boards), and its PDF packs are printable Class 10 question banks, chapter-wise, with a worked solution for every question. The bank has ${BANK_QUESTIONS_CLAIM} questions, including ${BANK_CBQS_CLAIM} competency-based questions. A Chapter Pack covers one chapter, a Subject Pack covers every chapter of one subject, and the ${BUNDLE_NAME} covers both subjects with the mock papers.`,
  },
  {
    question: "What does a PDF pack cost?",
    answer:
      "Each pack is a one-time payment, shown as the price plus GST on this page, and it never renews. A Chapter Pack is the smallest and cheapest; the Maths + Science Bundle covers everything. The CBQ Packs are sold separately, one per subject.",
  },
  {
    question: "What is free?",
    answer:
      "Each pack has a free one-page sample PDF with no sign-up. Chapter notes, NCERT solutions, free practice and a first answer check are also free, and every new account gets a 3-day free trial.",
  },
  {
    question: "Are there full mock papers in the PDF packs?",
    answer: `Yes. The Mock Pack has ${MOCKS_PER_SUBJECT} full board-pattern mock papers for one subject with marking guides, and the ${BUNDLE_NAME} has the mocks for both subjects.`,
  },
  {
    question: "Can I download the PDFs again?",
    answer: `Yes. Owned packs can be downloaded again from My packs until ${REDOWNLOAD_UNTIL}. Each file carries the buyer's name or contact on every page, so it is for your own use.`,
  },
];

export const CBQ_PACKS_ANSWER_FAQ: readonly FaqItem[] = [
  {
    question: "What are CBQ Packs?",
    answer: `CBQ Packs are printable PDFs of competency-based questions (CBQs) for CBSE Class 10 only (Maths and Science, 2027 boards), one pack for Maths and one for Science, with ${CBQ_SUBJECT_CLAIM} per subject. They cover every chapter, ${CBQ_CHAPTER_CLAIM}, with step-wise worked solutions.`,
  },
  {
    question: "Which question types are in a CBQ Pack?",
    answer:
      "MCQs, assertion-reason questions, short answer, case-study and long-answer questions, from 1 mark to 5 marks, so every section A to E of the board paper is covered.",
  },
  {
    question: "Why practise CBQs for the Class 10 boards?",
    answer:
      "CBSE sets about half of the 2026-27 Class 10 paper as competency-based questions, so regular CBQ practice matters for both Maths and Science.",
  },
  {
    question: "Is there a free CBQ sample?",
    answer:
      "Yes. Each CBQ Pack has a free sample, and every chapter's notes include free competency-based questions. The price of a pack is shown on this page as the price plus GST, a one-time payment.",
  },
  {
    question: "Are the Maths and Science CBQ Packs sold together?",
    answer:
      "No. Each subject has its own CBQ Pack, sold separately, and the CBQ Packs are not included in the Subject Pack or the Maths + Science Bundle.",
  },
];

/** The important-questions pages, one FAQ per subject (the page text and the JSON-LD both read this). */
export function importantQuestionsFaq(subject: "Maths" | "Science"): readonly FaqItem[] {
  return [
    {
      question: `What are Class 10 ${subject} important questions?`,
      answer: `Chapter-wise board-pattern ${subject} questions for the 2027 boards, written by LazyTopper and chosen by its prediction model from past CBSE paper trends and the 2026-27 syllabus. They are a guide to what to practise first, not the actual paper.`,
    },
    {
      question: `Are the ${subject} important questions chapter-wise?`,
      answer: `Yes. Pick a chapter on the page to practise that chapter's important questions, in the CBSE sections from 1-mark MCQs to 5-mark answers.`,
    },
    {
      question: "Will these questions come in the board exam?",
      answer:
        "Nobody can promise that. LazyTopper does not claim to know the questions of any upcoming exam; the questions are chosen from exam trends to help you spend your time on what matters most.",
    },
    {
      question: "Can I check my answers?",
      answer:
        "Yes. Try a question first, then see its step-wise solution. To have a handwritten answer marked step by step, use the Answer Checker; the first check is free without an account.",
    },
    {
      question: `Where can I get a Class 10 ${subject} question bank PDF?`,
      answer: `The printable question bank packs have every ${subject} chapter with worked solutions, as a one-time purchase. See the PDF packs page for the price plus GST.`,
    },
  ];
}

/** A schema.org FAQPage for exactly these items. */
export function faqPageJsonLd(items: readonly FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** The FAQ for a public path, or null. The path list is the whole set of pages that render an FAQ. */
export function faqItemsForPath(path: string): readonly FaqItem[] | null {
  if (path === "/check-your-answer") return CHECK_ANSWER_FAQ;
  if (path === "/cbq-class-10") return CBQ_HUB_FAQ;
  // SEO-PAGES-1 — the three search-landing pages.
  if (path === "/mock-test-class-10") return MOCK_TEST_FAQ;
  if (path === "/question-bank-class-10") return QUESTION_BANK_FAQ;
  if (path === "/sample-paper-class-10") return SAMPLE_PAPER_FAQ;
  if (path === "/free-study-material-class-10") return FREE_STUDY_FAQ;
  if (path === "/cbse-marking-scheme-class-10") return MARKING_SCHEME_FAQ;
  if (path === "/class-10-crash-course-2027") return CRASH_COURSE_FAQ; // CC27-SITE-1
  // SEO-LLM-2 — the pack pages and the two important-questions pages.
  if (path === "/packs") return PACKS_ANSWER_FAQ;
  if (path === "/cbq-packs") return CBQ_PACKS_ANSWER_FAQ;
  if (path === "/highly-probable/10/Maths") return importantQuestionsFaq("Maths");
  if (path === "/highly-probable/10/Science") return importantQuestionsFaq("Science");
  return null;
}

/** FAQPage JSON-LD for a path that renders an FAQ, else null. */
export function faqJsonLdForPath(path: string): Record<string, unknown> | null {
  const items = faqItemsForPath(path);
  return items ? faqPageJsonLd(items) : null;
}
