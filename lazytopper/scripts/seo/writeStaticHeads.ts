/**
 * WRITE STATIC HEADS — give every advertised URL a served file that names ITSELF.
 *
 *   pnpm --filter lazytopper run build     (chained after `vite build`)
 *   tsx scripts/seo/writeStaticHeads.ts    (standalone, after a build)
 *
 * ★ THE DEFECT THIS CLOSES, AND WHY `RouteCanonical` DID NOT CLOSE IT. This is a
 * SPA: every URL serves one `index.html`, and that file hardcodes
 * `<link rel="canonical" href="https://www.lazytopper.com/app/">`.
 * `src/components/seo/RouteCanonical.tsx` overwrites it per route — inside a
 * `useEffect`, i.e. ONLY IN A BROWSER THAT RUNS THE BUNDLE. A crawler that does
 * not execute JavaScript sees all 33 sitemap URLs claim to be the home page and
 * discards 32 of them as duplicates. Bing says so in as many words on
 * `/app/practice-hub`: "Not indexed as this page is an alternate version of a
 * canonical page", after a SUCCESSFUL crawl with indexing allowed.
 *
 * ★ THE SHAPE: a post-build file copy, and deliberately nothing cleverer. For
 * each advertised path this writes a copy of the built `index.html` with four
 * head tags substituted. Nothing executes at request time, no React renders at
 * build time, there is no hydration boundary, and THE BUNDLE IS NOT TOUCHED —
 * so product behaviour cannot change. Vercel checks the filesystem BEFORE
 * applying `rewrites`, so these files win over the `/:path(...)` shell fallback in
 * `vercel.json` and that rewrite keeps serving everything else.
 *
 * ⚠ BOTH FILE SHAPES ARE WRITTEN, ON PURPOSE. A request for `/pricing` is
 * resolved by a static host as either `pricing.html` or
 * `pricing/index.html` depending on whether clean-URL rewriting is on, and
 * that setting lives in Vercel project config rather than in this repo. Writing
 * one shape and guessing wrong fails SILENTLY — the rewrite serves the unmodified
 * shell and the canonical is wrong again, with a green build. Both shapes are
 * byte-identical, so whichever the host picks is the same answer.
 *
 * ★ ONE STRING FEEDS THE CANONICAL AND `og:url`. `src/config/head.guard.test.ts`
 * asserts the two are BYTE-identical. `applyHead` takes ONE `url` and writes it
 * into both tags, so that holds BY CONSTRUCTION rather than because two code
 * paths agree today.
 *
 * ⚠ EVERY SUBSTITUTION IS PROVEN TO HAVE APPLIED, EXACTLY ONCE, OR THIS THROWS.
 * The failure this guards against is the quiet one: Vite reformats the head, a
 * regex stops matching, and the script cheerfully writes 32 files that still name
 * the home page. A silent no-op here is indistinguishable from success at build
 * time and only shows up as lost indexing weeks later, so a miss is fatal.
 *
 * ⚠ THE BASENAME COMES FROM `vite.config.ts`, NEVER A `/app/` LITERAL — the same
 * rule `scripts/generateSitemap.ts` records. `canonicalFor` defaults it to
 * `appBasename()` (`import.meta.env.BASE_URL`), which is correct in the browser
 * and is `"/"` outside Vite's transform. It is imported DYNAMICALLY, inside
 * `main()`, so that importing this module for its pure functions (the guard does)
 * does not drag Vite into a jsdom test environment.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { canonicalFor } from "../../src/config/canonicalUrl";
import { boardPassPriceDisplay, displayPlusGst } from "../../src/config/pricing";
import { BANK_CBQS_CLAIM, BANK_QUESTIONS_CLAIM, CBQ_CHAPTER_CLAIM, CBQ_SUBJECT_CLAIM } from "../../src/lib/packs/packLabels";
import {
  solutionsBreadcrumbName,
  solutionsHeadDescription,
  solutionsHeadTitle,
  solutionsPageFor,
  solutionsPaths,
} from "../../src/config/solutionsPublishSafe";
import { sitemapPaths } from "../../src/config/sitemapUrls";
import { allDesktopTopics } from "../../src/lib/desktop/topics";
import { seriesTotals } from "../../src/lib/testSeries/testSeries";
import { ncertFileCodeFromSpec } from "../../src/lib/ncertFileCode";
import { cbqHeadForPath, cbqJsonLd } from "../../src/components/cbq/cbqSeo";
import { dailyHeadForPath, dailyJsonLd } from "../../src/components/dailyQuestion/dailyQuestions";
import { freeMcqHeadForPath, freeMcqJsonLd } from "../../src/components/freeMcq/freeMcqPages";
import { seoPageHeadForPath, seoPageJsonLd } from "../../src/components/seoPages/seoPages";
import { faqJsonLdForPath } from "../../src/components/seo/faqContent";
import { packsAnswerJsonLd } from "../../src/components/seo/packsProductLd";
import { testimonialVideoJsonLdFor } from "./testimonialVideoJsonLd";
import { C12_SEO_OG_IMAGE, c12SeoHeads, c12SeoOn, c12SeoUrl, withC12Llms, withC12Sitemap } from "../../src/classes/class12/class12Seo";
import { class12ChemJsonLd, class12NoscriptBody, class12PhysJsonLd } from "./class12StaticBody";

const here = dirname(fileURLToPath(import.meta.url));
const LAZYTOPPER_ROOT = resolve(here, "..", "..");

/** The two head strings that are page-specific, beyond the URL itself. */
export interface PageHead {
  title: string;
  description: string;
}

/** SOLUTIONS-2 — one head per published solutions page, from the ONE builder in solutionsPublishSafe.ts. */
export function solutionsStaticHeads(): Record<string, PageHead> {
  const out: Record<string, PageHead> = {};
  for (const path of solutionsPaths()) {
    const page = solutionsPageFor(path);
    if (!page) throw new Error(`writeStaticHeads: solutions path ${path} has no published chapter/book`);
    out[path] = { title: solutionsHeadTitle(page.book, page.ch), description: solutionsHeadDescription(page.book, page.ch) };
  }
  return out;
}

/**
 * PRICING-PAGES-2 F5 + R2 (owner, 11 Nov 2026) - the heads of the two sales pages, generated from the pinned constants: the Board
 * Pass price from src/config/pricing with the page's own date rule (₹1,917 + GST until 30 Nov, ₹2,499 + GST from 00:00 IST 1 Dec),
 * the bank and CBQ claims from lib/packs/packLabels, the CBQ pack price + GST from HEAD_CBQ_PACK_PRICE_INR. Never a typed figure.
 * ★ THE HEAD IS STAMPED AT BUILD: it changes on the first DEPLOY (any build) on/after 1 Dec 00:00 IST - no recapture is needed for
 * the head (the prerendered body's Pay label does need one; see prerenderPrice.guard).
 */
export const HEAD_NOW = Date.now();
/**
 * The CBQ pack's base price. services/packs.ts (PACK_PRICE_INR) cannot be imported by this Node script (it pulls a CSS file), so the
 * figure is mirrored here and staticHeads.guard.test.ts pins it EQUAL to PACK_PRICE_INR.pack_cbq: a price change turns CI red.
 */
export const HEAD_CBQ_PACK_PRICE_INR = 199;
/** "in 1 minute" is the Board Pass page's own tile (salesPagesCopy BP_MINUTE_TILE, pinned by the same guard). */
export function salesPageHeads(now: number): Record<string, PageHead> {
  return {
    "/board-pass": {
      title: "Board Pass: Class 10 Answers Marked Like CBSE | LazyTopper",
      description:
        `CBSE-style marking of your answer in 1 minute. Board Pass ${boardPassPriceDisplay(now)} once, valid till 28 Feb 2027: ` +
        `${BANK_QUESTIONS_CLAIM} questions, ${BANK_CBQS_CLAIM} CBQs, a personal tutor.`,
    },
    "/cbq-packs": {
      title: "Class 10 CBQs & Case Study Questions | LazyTopper",
      description:
        `Printable CBSE Class 10 CBQ packs: ${CBQ_SUBJECT_CLAIM} per subject, ${CBQ_CHAPTER_CLAIM}, step-wise worked solutions. ` +
        `${displayPlusGst(HEAD_CBQ_PACK_PRICE_INR, now)} per subject.`,
    },
  };
}

/**
 * THE SEVEN NON-CHAPTER PAGES.
 *
 * ⚠ EVERY STRING BELOW IS SOURCED FROM COPY THAT ALREADY SHIPS, and that
 * constraint is the point rather than a style note. A meta description is a
 * CLAIM the product makes to a search engine about itself; inventing one here —
 * a weightage percentage, a ranking, a success rate — would put a number in
 * front of students that no page can back up. Where a page has no honest
 * sentence available, the site default is used and the path is REPORTED, never
 * papered over. Sources, per entry:
 *
 *   /pricing        `src/pages/PricingPage.tsx` free/premium feature lists;
 *                   "how passes work" is OR-P7's wording (owner, 2026-09-26).
 *   /exam-trends    `src/pages/ExamTrendsRanked.tsx` tier captions, verbatim in
 *                   substance ("non-negotiables" / "if time permits").
 *   /practice-hub   the scope-builder hub `DesktopPracticePage` (App.tsx:1070)
 *                   plus the practice modes named on the pricing page.
 *   /legal/*        `src/pages/LegalPage.tsx` — the section headings and body of
 *                   each policy, compressed, with no term added.
 *
 * ⚠ `/` IS ABSENT DELIBERATELY. The root is served by the built `index.html`
 * itself, whose title, description and canonical are ALREADY correct for it —
 * that file is the template every entry here is stamped from, and re-stamping it
 * over itself is how a root page quietly acquires a chapter's description.
 */
export const STATIC_PAGE_HEADS: Readonly<Record<string, PageHead>> = {
  "/pricing": {
    // SELL-FIX-1 (owner 3 Dec 2026, audit): title and description name what is SOLD now (Board Pass, Test Series, CBQ Packs, PDF packs);
    // number-free (prices depend on the date), no free-trial claim, no "Premium". Replaces the SEO-QUICK-1 / OR-P7 wording.
    title: "Class 10 CBSE Pricing: Board Pass & Test Series | LazyTopper",
    description:
      "Class 10 CBSE prices: Board Pass, Pre-Boards Test Series, CBQ Packs and PDF packs (Chapter, Mock, Subject, Bundle). One payment, nothing renews.",
  },
  "/packs": {
    title: "Class 10 Sample Papers & Important Questions | LazyTopper",
    description:
      "CBSE Class 10 Maths & Science sample papers, important questions, worksheets, chapter-wise PYQs and mock tests as PDFs. From ₹49, one-time payment.",
  },
  // PRICING-PAGES-1 / PRICING-PAGES-2 F5 + R2: built from the pinned constants at BUILD time (salesPageHeads below).
  ...salesPageHeads(HEAD_NOW),
  "/exam-trends": {
    title: "CBSE Class 10 Exam Trends — Chapter Weightage | LazyTopper",
    description:
      "Every CBSE Class 10 chapter ranked by exam weightage — the non-negotiables, " +
      "the best marks-per-hour, and the ones to do if time permits.",
  },
  "/cbse/class-10": {
    title: "CBSE Class 10 Boards 2027 — Papers, Dates and Rules | LazyTopper",
    description:
      "Every official CBSE paper for Class 10 Maths and Science, free, plus " +
      "unit-wise marks and what the two-exam rule actually means for you.",
  },
  "/practice-hub": {
    // SEO-QUICK-1 (owner 1 Nov 2026): names the three things the hub offers.
    title: "Class 10 CBSE Practice Questions & Mock Tests | LazyTopper",
    description:
      "Practise CBSE Class 10 Maths and Science: pick a subject and topic, then choose questions, " +
      "worksheets, or predicted-question mocks.",
  },
  // SEO-3 — owner text (titles: SEO-3 §2 S2; descriptions: owner ruling D2, which
  // fits them inside the 155 cap). The description says honestly what the page is:
  // patterns to practise, not the 2027 paper.
  // SEO-PAGES-1 (owner ruling, 12 Oct 2026) REVERSES SEO-3's WORDING ONLY: the titles say
  // "Important Questions" instead of "Predicted Questions". Canonicals and self-canonical
  // behaviour are unchanged. The in-app labels (App.tsx etc.) are out of scope.
  // The descriptions were the owner's D106a text (DECISION 110 on #973; #1095 missed them).
  // IMPQ-PAGE-1 (owner ruling 23 Oct 2026) re-words both: title and H1 read "Class 10 {Subject}
  // Important Questions for 2027 Boards", and the description carries the page's honesty line
  // (our prediction model, 10 years of CBSE paper trends, a guide — never the actual paper).
  "/highly-probable/10/Maths": {
    title: "Class 10 Maths Important Questions for 2027 Boards | LazyTopper",
    description:
      "Class 10 Maths important questions for the 2027 boards, chosen by our prediction model " +
      "from 10 years of CBSE paper trends. A guide, not the actual paper.",
  },
  "/highly-probable/10/Science": {
    title: "Class 10 Science Important Questions for 2027 Boards | LazyTopper",
    description:
      "Class 10 Science important questions for the 2027 boards, chosen by our prediction model " +
      "from 10 years of CBSE paper trends. A guide, not the actual paper.",
  },
  // SEO-5 PR-3 — the answer-writing guide. Both strings restate the page's own h1 and
  // section headings (src/pages/CheckYourAnswerPage.tsx); nothing is added.
  "/check-your-answer": {
    // SEO-QUICK-1 (owner 1 Nov 2026): "step marking" is the searcher's phrase; the page explains it and
    // offers the free check (its own h1 / hero CTA).
    // AI-ANSWER-PAGES-1 (owner 30 Nov 2026): answers "check my handwritten CBSE Class 10 answers" first.
    title: "Check Handwritten CBSE Class 10 Answers Online | LazyTopper",
    description:
      "Photo-upload your handwritten Class 10 answer and get every step marked like a CBSE examiner. " +
      "First check free, no account. Maths and Science.",
  },
  // PARENTS-1 — the parent landing page. Both strings restate the page's own h1 and sub-line
  // (src/pages/ForParentsPage.tsx); nothing is added. Title kept to 60 characters or fewer.
  "/for-parents": {
    // SEO-QUICK-1 (owner 1 Nov 2026): leads with what a parent wants to know.
    title: "CBSE Class 10 for Parents: Find Lost Marks | LazyTopper",
    description:
      "Your Class 10 child photographs a written answer; LazyTopper marks every step like a CBSE " +
      "examiner and shows what to fix. First check free.",
  },
  // TEST-SERIES-1 (owner, 18 Nov 2026) — the Pre-Boards Test Series page. Title as the owner's spec words it; the counts in the
  // description are the page's own (lib/testSeries: seriesContentsLine(): 130 chapter tests = 26 syllabus chapters x 5 papers, 50 full-length tests = 25 per subject).
  "/test-series": {
    title: "CBSE Class 10 Test Series 2026-27 (Maths & Science) — Pre-Boards | LazyTopper",
    description:
      // TS-HERO-1 (owner, 23 Nov 2026): leads with the promise, as the page's hero does (<= 155 rendered characters).
      `Write on paper, upload a photo, get every step marked like a CBSE examiner in minutes. Class 10 Maths & Science, ${seriesTotals().total} tests, valid till 28 Feb 2027.`,
  },
  // CONTACT-INDEX-1 (owner ruling, 18 Oct 2026) — the contact page. Both strings are the page's
  // own CONTACT_TITLE / CONTACT_DESCRIPTION (src/pages/ContactPage.tsx), word for word; the
  // contact guard test pins the two equal. Nothing is added.
  "/contact": {
    title: "Contact LazyTopper | WhatsApp and Email",
    description:
      "Message LazyTopper on WhatsApp at +91 97145 68948 with your CBSE Class 10 doubts, questions " +
      "or suggestions, or email support@lazytopper.com.",
  },
  // NCERT-BOOKS-1 (lane G, D210/D213) — the NCERT Class 10 books, chapter-wise; NCERT-HUB-1 (owner,
  // 6 Nov 2026) — renamed the NCERT Hub: the page's h1 words ("NCERT Hub — Class 10 Books, NCERT &
  // Exemplar Solutions") as the title, and what the picker opens as the description. Title <= 60 chars.
  "/ncert-class-10": {
    title: "NCERT Hub Class 10: Books, NCERT & Exemplar Solutions",
    description:
      "Class 10 NCERT Hub: read every 2026-27 NCERT Maths and Science chapter, then open its NCERT " +
      "and Exemplar solutions, important questions and notes.",
  },
  // SOLUTIONS-1 (lane G, D259-D261) — the Triangles solutions pilot; SOLUTIONS-2 (owner 18 Oct
  // 2026) — every published solutions page, DERIVED from `solutionsPaths()`. The title is the
  // page's h1 (`solutionsTitle`, the searched head words) when it fits 60 characters, else the
  // first shorter form (`solutionsHeadTitle`); the description restates the page's sub-line.
  ...solutionsStaticHeads(),
  "/legal/privacy": {
    title: "Privacy Policy | LazyTopper",
    description:
      "What LazyTopper collects, how your learning progress is stored and used, " +
      "and how to request deletion of your account and its data.",
  },
  "/legal/terms": {
    title: "Terms of Service | LazyTopper",
    description:
      "The terms for using LazyTopper, an educational tool for CBSE Class 10 exam " +
      "preparation — accounts, passes, and what the predictions are not.",
  },
  "/legal/refund": {
    // PRICING-TB-1 · OR-P5 (owner, 2026-09-26): word for word — the page states a
    // no-refund policy (OR-P4), so the head may not promise a refund window.
    title: "Cancellation Policy | LazyTopper",
    description:
      "LazyTopper's cancellation policy — the 3-day free trial, month and " +
      "till-boards passes. All payments are final; LazyTopper does not give refunds.",
  },
};

/**
 * SEO-5 PR-2 (D4) — the route CHUNK each advertised page needs, named by its module.
 *
 * ★ A NAME, NEVER A HASH. Vite names a lazy route's chunk after its module file
 * (`lazy(() => import("./pages/desktop/DesktopNotesPage"))` emits
 * `assets/DesktopNotesPage-<hash>.js`). This table holds only the module name; the hashed
 * file is resolved against THE BUILD BEING STAMPED, at build time, by `applyPrerendered`
 * (`resolveRouteChunk` / `staticImportClosure`), so no hash is ever committed and a renamed
 * chunk can never 404 silently: a name that matches no emitted file, or more than one,
 * FAILS THE BUILD.
 *
 * ★ LIVES HERE, BESIDE `STATIC_PAGE_HEADS`, SO A NEW ADVERTISED PAGE ADDS BOTH IN ONE FILE.
 * A path with no entry also fails the build — a page that silently loses its preload is
 * the failure this exists to prevent. The root is the ONE page with no route chunk:
 * `Welcome` is a static import of `App.tsx`, already inside the entry chunk the shell
 * loads. `routeChunks.guard.test.ts` ties every name here to a `lazy(() => import(...))`
 * in `App.tsx` and to the route element that renders it.
 */
export interface RouteChunkEntry {
  readonly prefix: string;
  readonly exact: boolean;
  readonly modules: readonly string[];
}

export const ROUTE_CHUNK_MODULES: readonly RouteChunkEntry[] = [
  { prefix: "/", exact: true, modules: [] },
  { prefix: "/pricing", exact: true, modules: ["PricingPage"] },
  { prefix: "/packs", exact: true, modules: ["PacksPage"] },
  { prefix: "/board-pass", exact: true, modules: ["BoardPassPage"] },
  { prefix: "/cbq-packs", exact: true, modules: ["CbqPacksPage"] },
  { prefix: "/exam-trends", exact: true, modules: ["ExamTrendsRanked"] },
  { prefix: "/practice-hub", exact: true, modules: ["DesktopPracticePage"] },
  { prefix: "/cbse/class-10", exact: true, modules: ["Cbse2027Page"] },
  { prefix: "/check-your-answer", exact: true, modules: ["CheckYourAnswerPage"] },
  { prefix: "/for-parents", exact: true, modules: ["ForParentsPage"] },
  { prefix: "/contact", exact: true, modules: ["ContactPage"] },
  { prefix: "/test-series", exact: true, modules: ["TestSeriesPage"] },
  { prefix: "/ncert-class-10", exact: true, modules: ["NcertBooksPage"] },
  { prefix: "/ncert-solutions/", exact: false, modules: ["SolutionsPage"] },
  { prefix: "/ncert-exemplar/", exact: false, modules: ["SolutionsPage"] },
  { prefix: "/highly-probable/", exact: false, modules: ["HighlyProbableQuestions"] },
  { prefix: "/legal/", exact: false, modules: ["LegalPage"] },
  { prefix: "/topic-hub/", exact: false, modules: ["DesktopTopicHubPage"] },
  { prefix: "/notes/", exact: false, modules: ["DesktopNotesPage"] },
  // CBQ-SEO-1 — the hub is an exact path, the 26 chapter pages one prefix (both lazy routes in App.tsx).
  { prefix: "/cbq-class-10", exact: true, modules: ["CbqHubPage"] },
  { prefix: "/cbq-class-10/", exact: false, modules: ["CbqChapterPage"] },
  // SEO-DAILY-1 - the Important Question of the Day hub (exact) and its question pages (one prefix); both lazy routes in App.tsx.
  { prefix: "/important-question-of-the-day", exact: true, modules: ["DailyQuestionHubPage"] },
  { prefix: "/important-question-of-the-day/", exact: false, modules: ["DailyQuestionPage"] },
  // SEO-MCQ-1 - the free-MCQ hub (exact) and its chapter pages (one prefix); both lazy routes in App.tsx.
  { prefix: "/free-mcq-class-10", exact: true, modules: ["FreeMcqHubPage"] },
  { prefix: "/free-mcq-class-10/", exact: false, modules: ["FreeMcqChapterPage"] },
  // SEO-PAGES-1 — the three search-landing pages (lazy routes in App.tsx).
  { prefix: "/mock-test-class-10", exact: true, modules: ["MockTestClass10Page"] },
  { prefix: "/class-10-crash-course-2027", exact: true, modules: ["CrashCourse2027Page"] }, // CC27-SITE-1
  { prefix: "/question-bank-class-10", exact: true, modules: ["QuestionBankClass10Page"] },
  { prefix: "/cbse-marking-scheme-class-10", exact: true, modules: ["MarkingSchemeClass10Page"] },
  // SEO-SELL-3 - the sample-paper landing (lazy route in App.tsx).
  { prefix: "/sample-paper-class-10", exact: true, modules: ["SamplePaperClass10Page"] },
  // FREE-DL-1 - the free downloads page (lazy route in App.tsx).
  { prefix: "/free-study-material-class-10", exact: true, modules: ["FreeStudyMaterialClass10Page"] },
];

/** The route-chunk module names for one advertised path. THROWS for a path with no entry. */
export function routeChunkModulesFor(path: string): readonly string[] {
  for (const entry of ROUTE_CHUNK_MODULES) {
    if (entry.exact ? path === entry.prefix : path.startsWith(entry.prefix)) return entry.modules;
  }
  throw new Error(
    `writeStaticHeads: advertised path ${path} has no ROUTE_CHUNK_MODULES entry, so its ` +
      `prerendered page cannot preload its route chunk. Add the lazy page module's name.`,
  );
}

/** Escape a string for use as the text content of an element. */
export function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Escape a string for use inside a double-quoted attribute.
 *
 * ⚠ `&` FIRST, ALWAYS. Escaping the quote before the ampersand would re-escape
 * the `&` it introduces, turning `"` into `&amp;quot;`. Seven of the 26 chapter
 * titles contain a literal ampersand ("Acids Bases & Salts", "Metals &
 * Non-metals" and five more), so this is the common path, not the edge case.
 */
export function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, "&quot;");
}

/**
 * The head strings for one advertised path, or `null` when nothing honest is
 * available for it — in which case the caller keeps the template's own title and
 * description and REPORTS the path rather than inventing copy.
 */
export function headForPath(path: string): PageHead | null {
  const staticHead = STATIC_PAGE_HEADS[path];
  if (staticHead) return staticHead;

  // CBQ-SEO-1 — the CBQ hub and its chapter pages: strings built (and length-checked) by cbqSeo.ts.
  const cbqHead = cbqHeadForPath(path);
  if (cbqHead) return cbqHead;

  // SEO-DAILY-1 - the Important Question of the Day hub and its question pages: strings built (and length-checked) by dailyQuestions.ts.
  const dailyHead = dailyHeadForPath(path);
  if (dailyHead) return dailyHead;

  // SEO-MCQ-1 - the free-MCQ hub and its chapter pages: strings built (and length-checked) by freeMcqPages.ts.
  const freeMcqHead = freeMcqHeadForPath(path);
  if (freeMcqHead) return freeMcqHead;

  // SEO-PAGES-1 — the three search-landing pages: strings authored (and length-checked) in seoPages.ts.
  const seoPageHead = seoPageHeadForPath(path);
  if (seoPageHead) return seoPageHead;

  const topicPrefix = "/topic-hub/";
  if (path.startsWith(topicPrefix)) {
    const slug = path.slice(topicPrefix.length);
    const topic = allDesktopTopics().find((candidate) => candidate.slug === slug);
    // ⚠ A topic with an EMPTY blurb is treated exactly like a missing one. A
    // zero-length description is not an honest description; it is a tag that
    // tells Google nothing while looking deliberate.
    if (!topic || topic.blurb.trim().length === 0) return null;
    return {
      // ⚠ NOT "<Topic> Class 10 Notes". `/topic-hub/:topicName` renders a
      // ConceptSpine — the chapter's board concepts with practice and tutor
      // entries — and no notes surface. Titling it "Notes" would promise a page
      // that is not there, which is the search-result equivalent of fake data.
      title: `${topic.name} — CBSE Class 10 ${topic.subject} | LazyTopper`,
      description: topicHubDescription(topic),
    };
  }

  // SEO-NOTES-AND-LINKS-1 — `/notes/:topicSlug` DOES render the chapter note, so
  // "Notes" is the honest title here (and only here; see the topic-hub branch above).
  const notesPrefix = "/notes/";
  if (path.startsWith(notesPrefix)) {
    const slug = path.slice(notesPrefix.length);
    const topic = allDesktopTopics().find((candidate) => candidate.slug === slug);
    if (!topic || topic.blurb.trim().length === 0) return null;
    // NOTES-TITLE-NCERT-1 (owner-approved 15 Oct 2026, GROWTH-REQ-3LANES Lane 2) — the old
    // "NCERT Ch. N (code) · <spec title> — Class 10 Notes & Board Questions" ran ~100 characters,
    // was cut off in Google and never said "PDF". The title now leads with the chapter name and
    // ends with the NCERT file code (notesTitle, <= 60 visible characters); the description names
    // subject, chapter number and code. Chapter number and code still come from the note's own
    // spec (ncertLabel / ncertFileCode), so the head and the page cannot name different chapters.
    // ★ "NCERT PDF" is honest: every notes page links "Read NCERT Chapter N on LazyTopper (code)"
    // (NCERT-ENTRY-1, #1184, Note.tsx) and the official ncert.nic.in PDF (SEO-LLM-1); both are
    // pinned per page by notesHeads.guard / llmSurfaces.guard.
    const code = ncertFileCode(slug);
    const description = notesDescription(topic, ncertChapterNo(slug), code);
    return { title: notesTitle(topic.name, code), description };
  }

  return null;
}

/** The description cap `domain.guard` / `staticHeads.guard` hold every page to. */
const NOTES_DESCRIPTION_CAP = 155;

/**
 * BING-FIX-1 (owner-approved 30 Nov 2026) — the floor under every topic-hub and notes
 * description. Bing Webmaster flagged "Meta descriptions too short" on pages whose
 * description was the bare topic blurb (29–94 characters) or the short notes line
 * (106–119). Every description is now 120–155 rendered characters; a ladder that cannot
 * reach the floor THROWS, so a new chapter cannot quietly ship a stub.
 */
export const HEAD_DESCRIPTION_FLOOR = 120;

/** Rendered length in code points (an em-dash or `√` is one character, as a SERP shows it). */
function descriptionLength(value: string): number {
  return [...value].length;
}

/**
 * First rung of a ladder that fits the 155 cap, checked against the 120 floor. The ladder
 * is ordered richest-first, so a short chapter name keeps the most detail and a long one
 * steps down deterministically — never an ellipsis, never a cut word.
 */
function firstFittingDescription(path: string, ladder: readonly string[]): string {
  const fit = ladder.find((candidate) => descriptionLength(candidate) <= NOTES_DESCRIPTION_CAP);
  if (!fit) {
    throw new Error(
      `writeStaticHeads: no description for ${path} fits the ${NOTES_DESCRIPTION_CAP} cap ` +
        `(owner: shorter text, never a cap exception).`,
    );
  }
  if (descriptionLength(fit) < HEAD_DESCRIPTION_FLOOR) {
    throw new Error(
      `writeStaticHeads: ${path} description is ${descriptionLength(fit)} characters, under the ` +
        `${HEAD_DESCRIPTION_FLOOR} floor (Bing: "Meta descriptions too short").`,
    );
  }
  return fit;
}

type TopicForHead = { slug: string; name: string; subject: string; blurb: string };

/**
 * BING-FIX-1 — the `/topic-hub/<slug>` description. Factual to what the hub renders on
 * EVERY chapter (pinned by staticHeads.guard against the committed prerenders): the
 * chapter's board concepts each with its marks band, the examiner's tips, the Notes entry,
 * per-concept practice, and the Worksheet + Chapter test buttons. It never says "notes"
 * as the page's own content type — the title stays "<Topic> — CBSE Class 10 <Subject>".
 */
export function topicHubDescription(topic: TopicForHead): string {
  const blurb = topic.blurb.trim().replace(/\.?$/, ".");
  const lead = `${topic.name}, CBSE Class 10 ${topic.subject}:`;
  return firstFittingDescription(`/topic-hub/${topic.slug}`, [
    `${lead} ${blurb} Board concepts with marks, examiner's tips, practice and a chapter test.`,
    `${lead} board concepts with their marks, examiner's tips, notes, practice, a worksheet and a chapter test.`,
    `${lead} board concepts with marks, examiner's tips, notes, practice and a chapter test.`,
  ]);
}

/**
 * BING-FIX-1 — the `/notes/<slug>` description. Keeps the NCERT chapter number and file
 * code (llmSurfaces.guard requires the code in the description) and names what every
 * notes page renders: "What the board actually asks", Formulae & Tricks and
 * Competency-based questions.
 */
export function notesDescription(topic: TopicForHead, chapterNo: number, code: string): string {
  const lead = `Read NCERT Class 10 ${topic.subject} Ch ${chapterNo} (${code}) online, then CBSE ${topic.name} notes:`;
  return firstFittingDescription(`/notes/${topic.slug}`, [
    `${lead} what the board asks, formulae and competency-based questions.`,
    `${lead} formulae and competency-based questions.`,
  ]);
}

/** NOTES-TITLE-NCERT-1 — the most characters a notes title may show before " | LazyTopper". */
export const NOTES_TITLE_VISIBLE_CAP = 60;

/**
 * NOTES-TITLE-NCERT-1 — "<chapter> Class 10 Notes + NCERT PDF (<code>) | LazyTopper".
 * When the part before " | LazyTopper" is over NOTES_TITLE_VISIBLE_CAP, it is shortened
 * deterministically, first form that fits wins:
 *   1. `<chapter> Class 10 Notes + NCERT PDF (<code>)`
 *   2. `<chapter> Notes + NCERT PDF (<code>)`          — drop " Class 10"
 *   3. `<chapter> Notes + PDF (<code>)`                — then drop "NCERT " (the code stays)
 * Past step 3 it THROWS (owner: shorter text, never a cap exception). The chapter name and
 * the code are never cut.
 */
export function notesTitle(chapterName: string, code: string): string {
  const ladder = [
    `${chapterName} Class 10 Notes + NCERT PDF (${code})`,
    `${chapterName} Notes + NCERT PDF (${code})`,
    `${chapterName} Notes + PDF (${code})`,
  ];
  const fit = ladder.find((candidate) => candidate.length <= NOTES_TITLE_VISIBLE_CAP);
  if (!fit) {
    throw new Error(
      `writeStaticHeads: no notes title for "${chapterName}" (${code}) fits ${NOTES_TITLE_VISIBLE_CAP} ` +
        `characters; shortest is ${ladder[ladder.length - 1].length}.`,
    );
  }
  return `${fit} | LazyTopper`;
}

/** Where the note specs live: `<repo>/notes/specs/<slug>.json`. */
export const NOTE_SPECS_DIR = resolve(LAZYTOPPER_ROOT, "..", "notes", "specs");

/**
 * ROOT-URL-1 PR-2 (SEO-4, S2) — "NCERT Ch. 8 · Introduction to Trigonometry".
 *
 * ★ THE SOURCE OF TRUTH IS THE NOTE'S OWN SPEC, `notes/specs/<slug>.json`
 * (`meta.chapter_no`, `meta.title`). It is the file the notes page itself is built
 * from (`src/components/notes/noteSpecRegistry.ts` globs the same directory) and
 * that page already prints `Ch {meta.chapter_no}` (`Note.tsx`), so the head and the
 * page cannot name different chapters. Nothing is restated here.
 *
 * ⚠ A MISSING OR MALFORMED SPEC THROWS. Every advertised notes page has a spec; a
 * page whose head silently lost its chapter would be the quiet regression this
 * script refuses everywhere else.
 */
export function ncertLabel(slug: string, specsDir: string = NOTE_SPECS_DIR): string {
  const file = join(specsDir, `${slug}.json`);
  if (!existsSync(file)) {
    throw new Error(`writeStaticHeads: no note spec at ${file} for /notes/${slug}`);
  }
  const meta = (JSON.parse(readFileSync(file, "utf8")) as { meta?: Record<string, unknown> }).meta;
  const chapter = meta?.chapter_no;
  const title = meta?.title;
  if (meta?.topic_key !== slug || !Number.isInteger(chapter) || (chapter as number) < 1) {
    throw new Error(`writeStaticHeads: ${file} has no valid meta.topic_key/chapter_no for ${slug}`);
  }
  if (typeof title !== "string" || title.trim().length === 0) {
    throw new Error(`writeStaticHeads: ${file} has no meta.title`);
  }
  return `NCERT Ch. ${chapter} · ${title.trim()}`;
}

/**
 * SEO-NOTES-LINK-2 — the NCERT file code of the chapter a note covers, e.g. `jemh102`.
 * SEO-LLM-1 — the resolution logic moved to `src/lib/ncertFileCode.ts`, so the notes page
 * reads the SAME code for its visible link; this reads the spec file and delegates.
 * Anything unresolvable THROWS (never guesses).
 */
export function ncertFileCode(slug: string, specsDir: string = NOTE_SPECS_DIR): string {
  const file = join(specsDir, `${slug}.json`);
  if (!existsSync(file)) {
    throw new Error(`writeStaticHeads: no note spec at ${file} for /notes/${slug}`);
  }
  return ncertFileCodeFromSpec(JSON.parse(readFileSync(file, "utf8")), `writeStaticHeads: ${file}`);
}

/**
 * NOTES-TITLE-NCERT-1 — the NCERT chapter number of a note (`meta.chapter_no`), validated
 * exactly as ncertLabel validates it (that function is the reader; this only reads its number).
 */
export function ncertChapterNo(slug: string, specsDir: string = NOTE_SPECS_DIR): number {
  const match = /^NCERT Ch\. (\d+) · /.exec(ncertLabel(slug, specsDir));
  if (!match) throw new Error(`writeStaticHeads: no chapter number for /notes/${slug}`);
  return Number(match[1]);
}

/**
 * SEO-NOTES-LINK-2 — the JSON-LD for one notes page: a `BreadcrumbList`
 * (Home › Class 10 › Maths|Science › chapter) and one `LearningResource`, in one
 * `@graph`. Every URL comes from `canonicalFor`, so each is a canonical address with no
 * query. The subject crumb names `/exam-trends`, the page that lists every chapter of
 * both subjects (there is no per-subject page). `null` for any other path.
 */
export function notesJsonLd(path: string, basename: string): Record<string, unknown> | null {
  const notesPrefix = "/notes/";
  if (!path.startsWith(notesPrefix)) return null;
  const slug = path.slice(notesPrefix.length);
  const topic = allDesktopTopics().find((candidate) => candidate.slug === slug);
  if (!topic) return null;
  const home = canonicalFor("/", basename);
  const url = canonicalFor(path, basename);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: home },
          {
            "@type": "ListItem",
            position: 2,
            name: "Class 10",
            item: canonicalFor("/cbse/class-10", basename),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: topic.subject,
            item: canonicalFor("/exam-trends", basename),
          },
          { "@type": "ListItem", position: 4, name: topic.name, item: url },
        ],
      },
      {
        "@type": "LearningResource",
        name: `${topic.name} — Class 10 Notes`,
        url,
        educationalLevel: "Class 10",
        about: [
          { "@type": "Thing", name: topic.name },
          { "@type": "Thing", name: topic.subject === "Maths" ? "Mathematics" : topic.subject },
        ],
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: "LazyTopper", url: home },
        provider: { "@type": "Organization", name: "LazyTopper", url: home },
      },
    ],
  };
}

/**
 * SOLUTIONS-1 (lane G) — the JSON-LD for a solutions page: one `BreadcrumbList`
 * (Home › NCERT Hub › this page). The NCERT Hub is the real parent (it links here).
 * Google's "Practice problems" (Quiz) rich result is deprecated, so no Quiz markup; `QAPage`
 * is for user forums, so not that either. `null` for any path outside the published set.
 */
export function solutionsJsonLd(path: string, basename: string): Record<string, unknown> | null {
  // SOLUTIONS-2: the name comes from the one builder (`solutionsBreadcrumbName`), for every published page.
  const page = solutionsPageFor(path);
  if (!page) return null;
  const name = solutionsBreadcrumbName(page.book, page.ch);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalFor("/", basename) },
      { "@type": "ListItem", position: 2, name: NCERT_HUB_CRUMB, item: canonicalFor("/ncert-class-10", basename) },
      { "@type": "ListItem", position: 3, name, item: canonicalFor(path, basename) },
    ],
  };
}

/** NCERT-HUB-1 — the hub's name in every BreadcrumbList (the visible breadcrumb uses the same words). */
export const NCERT_HUB_CRUMB = "NCERT Hub";

/**
 * NCERT-HUB-1 — the hub's own BreadcrumbList (Home › NCERT Hub). Canonical URLs only: the hub's
 * subject / chapter states are `?subject=` / `?ch=` views of ONE canonical page, so they are never
 * breadcrumb items (a non-canonical URL in structured data invites a duplicate). `null` elsewhere.
 */
export function ncertHubJsonLd(path: string, basename: string): Record<string, unknown> | null {
  if (path !== "/ncert-class-10") return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: canonicalFor("/", basename) },
      { "@type": "ListItem", position: 2, name: NCERT_HUB_CRUMB, item: canonicalFor(path, basename) },
    ],
  };
}

/**
 * The JSON-LD a stamped page carries, or `null`: the notes pages' BreadcrumbList + LearningResource
 * (SEO-NOTES-LINK-2), or — VIDEO-EMBED-1 — the testimonial `VideoObject` on the two pages that carry
 * the video, from one shared builder. Exported so the guard exercises the SAME composition the build runs.
 */
export function pageJsonLd(path: string, basename: string, hasHead: boolean): Record<string, unknown> | null {
  return (
    (hasHead
      ? notesJsonLd(path, basename) ?? solutionsJsonLd(path, basename) ?? ncertHubJsonLd(path, basename) ?? cbqJsonLd(path, basename) ?? dailyJsonLd(path, basename) ?? freeMcqJsonLd(path, basename) ?? seoPageJsonLd(path, basename)
      : null) ??
    testimonialVideoJsonLdFor(path, canonicalFor("/", basename))
  );
}

/**
 * Insert one `<script type="application/ld+json">` block just before `</head>`.
 * `<` is written as `<`, so no value can close the script element early. Throws
 * unless the html has exactly one `</head>`.
 */
export function applyJsonLd(html: string, data: object, page: string): string {
  const closes = html.match(/<\/head>/gi)?.length ?? 0;
  if (closes !== 1) {
    throw new Error(
      `writeStaticHeads: expected exactly ONE </head> while writing JSON-LD for ${page}, found ${closes}.`,
    );
  }
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return html.replace(/<\/head>/i, () => `<script type="application/ld+json">${json}</script>\n</head>`);
}

/* ------------------------------------------------------------------------- *
 * THE SUBSTITUTION.
 *
 * ★ THE PATTERNS ARE EXPORTED THROUGH PURE FUNCTIONS so the guard can feed them
 * synthetic input and PROVE they fire. A detector that can only be pointed at
 * the real built file cannot be distinguished from one that never ran.
 *
 * ⚠ `\s+` MATCHES NEWLINES, and that is load-bearing. `index.html` writes the
 * description and all four social tags as FOUR-LINE tags (open, attribute,
 * content, close) and Vite may re-emit any of these on one line or several. A
 * pattern anchored to spaces would match the source and miss the build output,
 * or the reverse.
 * ------------------------------------------------------------------------- */

const CANONICAL_TAG = /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi;
const OG_URL_TAG = /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi;
const TITLE_TAG = /<title>[\s\S]*?<\/title>/gi;
const DESCRIPTION_TAG = /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/gi;

/* ⚠ `og:*` USES `property=`, `twitter:*` USES `name=`. They are not
 * interchangeable, and each is spelled out rather than loosened to `[^>]*`:
 * a permissive pattern would swallow the neighbouring tag and match twice,
 * and an attribute guess matches zero. Both throw by `replaceExactlyOnce`,
 * which is the designed outcome, but the tight pattern is the correct one. */
const OG_TITLE_TAG = /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/gi;
const OG_DESCRIPTION_TAG = /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/gi;
const OG_IMAGE_TAG = /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/gi;
const TWITTER_IMAGE_TAG = /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/gi;
const TWITTER_TITLE_TAG = /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/gi;
const TWITTER_DESCRIPTION_TAG = /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/gi;

/** Replace exactly one match of `pattern`, or throw naming what was not found. */
function replaceExactlyOnce(
  html: string,
  pattern: RegExp,
  replacement: string,
  what: string,
  page: string,
): string {
  const matches = html.match(pattern);
  const found = matches ? matches.length : 0;
  if (found !== 1) {
    throw new Error(
      `writeStaticHeads: expected exactly ONE ${what} in the built index.html ` +
        `while writing ${page}, found ${found}. The head shape changed, so this ` +
        `script would have written a page still naming the home page as its ` +
        `canonical — a silent regression with a green build. Fix the pattern in ` +
        `scripts/seo/writeStaticHeads.ts rather than skipping the page.`,
    );
  }
  // A literal replacement: `$&` and friends in a topic blurb must never be
  // interpreted as replacement patterns.
  return html.replace(pattern, () => replacement);
}

/**
 * Stamp one page's eight head tags into a copy of the built shell.
 *
 * ★ ONE `url`, TWO WRITES. The canonical and `og:url` are the same variable, so
 * `head.guard.test.ts`'s byte-identity assertion cannot be broken by editing one
 * of them alone — there is nothing to edit alone.
 *
 * ★ THE SAME INVARIANT CARRIES THE SOCIAL TAGS. `page.title` feeds `<title>`,
 * `og:title` and `twitter:title`; `page.description` feeds the description,
 * `og:description` and `twitter:description`. Six writes, two variables, so a
 * page cannot advertise one thing to a search engine and another to a link
 * preview. Before this, every emitted page kept the shell's own social copy and
 * a shared chapter link previewed as the home page.
 */
export function applyHead(
  html: string,
  page: { path: string; url: string; title: string; description: string },
): string {
  let out = html;
  out = replaceExactlyOnce(
    out,
    CANONICAL_TAG,
    `<link rel="canonical" href="${escapeAttr(page.url)}" />`,
    "<link rel=canonical>",
    page.path,
  );
  out = replaceExactlyOnce(
    out,
    OG_URL_TAG,
    `<meta property="og:url" content="${escapeAttr(page.url)}" />`,
    "<meta property=og:url>",
    page.path,
  );
  out = replaceExactlyOnce(
    out,
    TITLE_TAG,
    `<title>${escapeText(page.title)}</title>`,
    "<title>",
    page.path,
  );
  out = replaceExactlyOnce(
    out,
    DESCRIPTION_TAG,
    `<meta name="description" content="${escapeAttr(page.description)}" />`,
    "<meta name=description>",
    page.path,
  );
  out = replaceExactlyOnce(
    out,
    OG_TITLE_TAG,
    `<meta property="og:title" content="${escapeAttr(page.title)}" />`,
    "<meta property=og:title>",
    page.path,
  );
  out = replaceExactlyOnce(
    out,
    OG_DESCRIPTION_TAG,
    `<meta property="og:description" content="${escapeAttr(page.description)}" />`,
    "<meta property=og:description>",
    page.path,
  );
  out = replaceExactlyOnce(
    out,
    TWITTER_TITLE_TAG,
    `<meta name="twitter:title" content="${escapeAttr(page.title)}" />`,
    "<meta name=twitter:title>",
    page.path,
  );
  out = replaceExactlyOnce(
    out,
    TWITTER_DESCRIPTION_TAG,
    `<meta name="twitter:description" content="${escapeAttr(page.description)}" />`,
    "<meta name=twitter:description>",
    page.path,
  );
  return out;
}

/** The template's own `<title>` text, used when a page has no honest title. */
export function templateTitle(html: string): string {
  return (html.match(TITLE_TAG)?.[0] ?? "").replace(/<\/?title>/gi, "");
}

/** The template's own description, used when a page has no honest description. */
export function templateDescription(html: string): string {
  return (html.match(DESCRIPTION_TAG)?.[0] ?? "").match(/content="([^"]*)"/)?.[1] ?? "";
}

/**
 * Where `vite build` put the app, resolved the way `vite.config.ts` computes it
 * rather than restated. `outDir` is absolute under `NODE_ENV=production` and the
 * relative `"dist"` otherwise, so both are normalised against the app root.
 */
async function resolveOutDir(): Promise<string> {
  const override = process.argv.find((arg) => arg.startsWith("--out="));
  if (override) return resolve(override.slice("--out=".length));

  // ⚠ `vite build` SETS `NODE_ENV=production` INSIDE ITS OWN PROCESS, and
  // `vite.config.ts` branches `build.outDir` on exactly that value: production
  // writes to `artifacts/lazytopper-app/dist/public`, anything else to
  // `dist`. THIS SCRIPT IS A SEPARATE PROCESS in the build chain, where NODE_ENV
  // is whatever the shell happened to have — unset, in CI and on a dev box. So
  // importing the config without this line resolves `dist` while the build wrote
  // to `artifacts/...`, and the script reads a file that does not exist. That is
  // not a hypothetical: it is what the first run of this script did. Mirroring
  // what `vite build` does is the only way the two agree by construction rather
  // than by both happening to see the same environment.
  process.env.NODE_ENV = process.env.NODE_ENV || "production";

  const viteConfig = (await import("../../vite.config")).default;
  const outDir = (viteConfig as { build?: { outDir?: string } }).build?.outDir;
  if (typeof outDir !== "string" || outDir.length === 0) {
    throw new Error("writeStaticHeads: vite.config.ts declares no build.outDir");
  }
  return resolve(LAZYTOPPER_ROOT, outDir);
}

/** `/` -> `` (a based `/x/` -> `/x`), matching how `main.tsx` feeds `<BrowserRouter basename>`. */
async function resolveBasename(): Promise<string> {
  const viteConfig = (await import("../../vite.config")).default;
  const base = (viteConfig as { base?: string }).base;
  if (typeof base !== "string" || base.length === 0) {
    throw new Error("writeStaticHeads: vite.config.ts declares no base");
  }
  return base.endsWith("/") ? base.slice(0, -1) : base;
}

/**
 * C12-SEO-1 (owner 13 Dec 2026) - the Class 12 pages become visible to search engines at the launch, and not before.
 *
 * ★ GATED BY THE SAME FLAG AS CLASS 12 SALES, READ FROM THE BUILD'S ENV. VITE_TS_C12_ENABLED is a build-time variable (Vite inlines
 * it into the bundle from the same process env this script runs in), so the build that switches sales on is the build that makes
 * the pages indexable, and a build with it off emits nothing here: every /class-12 URL then keeps falling through vercel.json's
 * rewrite to the noindex `__shell.html`. With it on, for each page in class12Seo.ts this writes both file shapes (as the Class 10
 * heads above; Vercel serves a file before a rewrite) stamped from the indexable template, and adds the Class 12 URLs to the BUILT
 * sitemap.xml and llms.txt. The committed public/ files stay Class 10 only, so every Class 10 guard reads exactly what it read.
 * JSON-LD: none on the Maths pages (the Class 10 Test Series page carries none either); with Chemistry on, the Chemistry Test Series
 * page carries a Course + BreadcrumbList (CHEM-SEO-1). Returns the files written.
 */
export function writeClass12Seo(outDir: string, template: string, flag: string | undefined, chemFlag?: string | undefined, physFlag?: string | undefined): string[] {
  if (!c12SeoOn(flag)) {
    // eslint-disable-next-line no-console
    console.log("C12_SEO: off (VITE_TS_C12_ENABLED is not 1) - Class 12 pages stay noindex, sitemap/llms unchanged");
    return [];
  }
  // CHEM-PRODUCT-1: the Chemistry (043) pages join (and the /class-12 + pricing heads name Chemistry) only when VITE_C12_CHEM=1 too.
  const chem = c12SeoOn(chemFlag);
  // PHYS-LAUNCH-1: likewise the Physics (042) pages join (and the /class-12 + pricing heads name Physics) only when VITE_C12_PHYS=1 too.
  const phys = c12SeoOn(physFlag);
  const written: string[] = [];
  for (const [path, head] of Object.entries(c12SeoHeads(chem, phys))) {
    // FU-C12-OG-IMAGE: the Class 12 share card replaces the Class 10 og:image / twitter:image (exactly one of each in the shell).
    let html = applyHead(template, { path, url: c12SeoUrl(path), title: head.title, description: head.description });
    html = replaceExactlyOnce(html, OG_IMAGE_TAG, `<meta property="og:image" content="${C12_SEO_OG_IMAGE}" />`, "<meta property=og:image>", path);
    html = replaceExactlyOnce(html, TWITTER_IMAGE_TAG, `<meta name="twitter:image" content="${C12_SEO_OG_IMAGE}" />`, "<meta name=twitter:image>", path);
    // FREE-CHANNELS-1: readable text for crawlers that run no scripts (the page body is client-rendered).
    html = replaceExactlyOnce(html, /<\/body>/, `${class12NoscriptBody(path, chem, phys)}\n  </body>`, "</body>", path);
    // CHEM-SEO-1: the Chemistry Test Series page's Course + BreadcrumbList (Chemistry on only; the Maths pages carry none).
    const ld = (chem ? class12ChemJsonLd(path) : null) ?? (phys ? class12PhysJsonLd(path) : null);
    if (ld) html = applyJsonLd(html, ld, path);
    const relative = path.replace(/^\//, "");
    for (const target of [`${relative}.html`, join(relative, "index.html")]) {
      const file = join(outDir, target);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, html, "utf8");
      written.push(target.replace(/\\/g, "/"));
    }
  }
  for (const [name, add] of [["sitemap.xml", withC12Sitemap], ["llms.txt", withC12Llms]] as const) {
    const file = join(outDir, name);
    if (!existsSync(file)) throw new Error(`C12_SEO: no built ${name} at ${file} - the Class 12 URLs would be advertised nowhere`);
    writeFileSync(file, add(readFileSync(file, "utf8"), chem, phys), "utf8");
  }
  // eslint-disable-next-line no-console
  console.log(`C12_SEO: on - pages=${written.length / 2} files=${written.length} + sitemap.xml + llms.txt${chem ? " (Chemistry on)" : ""}${phys ? " (Physics on)" : ""}`);
  return written;
}

async function main(): Promise<void> {
  const outDir = await resolveOutDir();
  const basename = await resolveBasename();

  const templatePath = join(outDir, "index.html");
  if (!existsSync(templatePath)) {
    throw new Error(
      `writeStaticHeads: no built shell at ${templatePath}. This script runs AFTER ` +
        `vite build and stamps copies of its output; it cannot run on its own. If ` +
        `the build wrote somewhere else, pass --out=<dir> rather than guessing.`,
    );
  }
  const template = readFileSync(templatePath, "utf8");

  const written: string[] = [];
  const noHonestDescription: string[] = [];
  const advertised = sitemapPaths();

  for (const path of advertised) {
    // The root IS the template. See STATIC_PAGE_HEADS' note.
    if (path === "/") continue;

    const url = canonicalFor(path, basename);
    const head = headForPath(path);
    if (!head) noHonestDescription.push(path);

    const stamped = applyHead(template, {
      path,
      url,
      // No honest copy for this page: keep what the shell already says rather
      // than write a sentence nothing can back up.
      title: head ? head.title : templateTitle(template),
      description: head ? head.description : templateDescription(template),
    });
    // SEO-NOTES-LINK-2 — notes pages also carry their BreadcrumbList + LearningResource.
    const jsonLd = pageJsonLd(path, basename, head !== null);
    let html = jsonLd ? applyJsonLd(stamped, jsonLd, path) : stamped;
    // SEO-QUICK-1 — the FAQPage block, a SEPARATE script so the existing Breadcrumb / VideoObject block is untouched.
    const faqLd = head !== null ? faqJsonLdForPath(path) : null;
    if (faqLd) html = applyJsonLd(html, faqLd, path);
    // SEO-LLM-2 — Product + BreadcrumbList on /packs and /cbq-packs, Breadcrumb on the important-questions pages (own script block).
    const answerLd = head !== null ? packsAnswerJsonLd(path, basename) : null;
    if (answerLd) html = applyJsonLd(html, answerLd, path);

    const relative = path.replace(/^\//, "");
    for (const target of [`${relative}.html`, join(relative, "index.html")]) {
      const file = join(outDir, target);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, html, "utf8");
      written.push(target.replace(/\\/g, "/"));
    }
  }

  // C12-SEO-1: kept out of `written`, so the Class 10 STATIC_HEADS line below reads exactly as before.
  writeClass12Seo(outDir, template, process.env.VITE_TS_C12_ENABLED, process.env.VITE_C12_CHEM, process.env.VITE_C12_PHYS);

  // ★ NAMES ITS SUBJECT ON EVERY RUN, GREEN INCLUDED. A run that silently wrote
  // nothing — an empty path list, a template that stopped matching — must be
  // visible in the build log rather than reading as success.
  // eslint-disable-next-line no-console
  console.log(
    `STATIC_HEADS: outDir=${outDir} basename=${basename} ` +
      `advertised=${advertised.length} pages=${written.length / 2} ` +
      `files=${written.length} no_honest_description=${noHonestDescription.length}` +
      (noHonestDescription.length > 0 ? ` -> ${noHonestDescription.join(", ")}` : ""),
  );

  if (written.length === 0) {
    throw new Error(
      "writeStaticHeads: wrote ZERO files. The advertised URL set is empty, which " +
        "means every page is still served the home page's canonical.",
    );
  }
}

// Run only when invoked directly, so the guard can import the pure functions
// above without writing to the filesystem.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exitCode = 1;
  });
}
