/**
 * C12-SEO-1 (owner ruling 13 Dec 2026): at the Class 12 launch the Class 12 SELLING and READING pages become visible to search
 * engines. Before it (VITE_TS_C12_ENABLED not "1") every Class 12 page stays `noindex, follow` - a coming-soon page must not be
 * indexed. This module is the ONE list of what is indexable and what its head says. Pure data: no React, no Vite, no services, so
 * the lazy Class 12 chunk (Class12Page) and the Node post-build script (scripts/seo/writeStaticHeads.ts) read the same strings.
 *
 * ★ NOT IN THE ENTRY CHUNK, ON PURPOSE. The Class 10 SEO tables (config/canonicalUrl, config/sitemapUrls) are loaded by every page;
 * adding Class 12 there would grow the entry, whose budget is nearly spent. Class 12 heads are written by the Class 12 chunk itself
 * (it renders after RouteCanonical, so its canonical wins) and by the build for crawlers that do not run scripts.
 *
 * ★ NEVER INDEXABLE: a paper being taken (`.../test-series/ct|fm/:n`), results, and any coming-soon page (Applied 241 Exam Trends,
 * subjects other than Maths). They are simply absent from the list below.
 *
 * Every claim below is copy the pages already show: the price and validity of c12Products, the 30 + 50 counts from
 * c12Catalogue (pinned equal by class12Seo.test.ts, which cannot be imported here: it pulls the curriculum data), the Exam Trends
 * line from the registry blurb. No rating, no review count, no invented number.
 */
import { formatInr, withGstInr } from "../../config/pricing";
/** The re-check base price in rupees; pinned equal to checksPolicy RECHECK_BASE_INR by the test (not imported: keeps checksPolicy out of this chunk). */
export const C12_SEO_RECHECK_BASE_INR = 29;
const RECHECK_LABEL = `${formatInr(C12_SEO_RECHECK_BASE_INR)} + GST (${formatInr(withGstInr(C12_SEO_RECHECK_BASE_INR))} total)`;

/**
 * Mirrors of C12_SERIES_BASE_INR and C12_SERIES_VALID_TILL from c12Products, pinned equal by the test. Not imported: importing
 * c12Products into the Class 12 page frame re-splits the chunk graph and grows the entry's preload map (measured +42 B gz).
 */
export const C12_SEO_BASE_INR = 1499;
export const C12_SEO_PRICE = `${formatInr(C12_SEO_BASE_INR)} + GST`;
export const C12_SEO_VALID_TILL = "31 Mar 2027";

/** The site origin (pinned equal to config/canonicalUrl SITE_ORIGIN by the test; not imported, so this chunk adds no entry export). */
export const C12_SEO_ORIGIN = "https://www.lazytopper.com";
/** Mirrors of C12_CHAPTER_TESTS_PER_PRODUCT / C12_FULL_PAPERS_PER_PRODUCT (pinned by the test). */
export const C12_SEO_CHAPTER_TESTS = 30;
export const C12_SEO_FULL_PAPERS = 50;

/** FU-C12-OG-IMAGE: the Class 12 share card (1200x630, public/og-image-class-12.png), used for og:image + twitter:image on every indexable Class 12 page. */
export const C12_SEO_OG_IMAGE = `${C12_SEO_ORIGIN}/og-image-class-12.png`;

export interface C12SeoHead {
  title: string;
  description: string;
  /**
   * The sitemap <lastmod> (YYYY-MM-DD). The Class 10 honest-date rule (a date moves only when the page moved): the test pins a
   * hash of every head; change a head or the page and the test fails until this date is moved.
   */
  lastmod: string;
}

const PRICE = C12_SEO_PRICE;
const SERIES = `${C12_SEO_CHAPTER_TESTS} chapter tests and ${C12_SEO_FULL_PAPERS} full board papers`;
/** The llms.txt / Test Series head form: "30 chapter tests + 50 full-length board-pattern papers". */
const SERIES_FULL = `${C12_SEO_CHAPTER_TESTS} chapter tests + ${C12_SEO_FULL_PAPERS} full-length board-pattern papers`;

function seriesHead(paper: "Standard" | "Applied", code: "041" | "241"): C12SeoHead {
  // Owner 13 Dec 03:52: the words students search ("CBSE Class 12 Applied Maths test series", "Applied Mathematics 241").
  return {
    title: `CBSE Class 12 ${paper} Maths (${code}) Test Series | LazyTopper`,
    description:
      `CBSE Class 12 ${paper} Mathematics (${code}) test series: ${C12_SEO_CHAPTER_TESTS} chapter tests + ${C12_SEO_FULL_PAPERS} full ` +
      `board-pattern papers, answers step-marked like a CBSE examiner. ${PRICE}.`,
    lastmod: "2026-12-17",
  };
}

/** The indexable Class 12 pages, in sitemap order. `/class-12/pricing` is the Class 12 pricing page (PR #2113/#2114 stack). */
export const C12_SEO_HEADS: Readonly<Record<string, C12SeoHead>> = {
  "/class-12": {
    title: "CBSE Class 12 Maths Test Series & Exam Trends | LazyTopper",
    description:
      "CBSE Class 12 Maths for the 2027 boards: Standard (041) and Applied (241) Test Series with written answers " +
      "marked like a CBSE examiner, plus Exam Trends.",
    lastmod: "2026-12-17",
  },
  "/class-12/maths": {
    title: "Class 12 Maths: Standard (041) or Applied (241) | LazyTopper",
    description:
      "Choose your CBSE Class 12 Maths paper, Standard (041) or Applied (241), then open its Test Series " +
      `(${SERIES}) or Exam Trends.`,
    lastmod: "2026-12-17",
  },
  "/class-12/maths/standard/test-series": seriesHead("Standard", "041"),
  "/class-12/maths/applied/test-series": seriesHead("Applied", "241"),
  "/class-12/maths/standard/exam-trends": {
    title: "Class 12 Maths Exam Trends: Chapter Weightage | LazyTopper",
    description:
      "CBSE Class 12 Standard Maths (041): every chapter ranked into three priority bands from ten CBSE board exams.",
    lastmod: "2026-12-17",
  },
  // C12-AMATH-TRENDS-1
  "/class-12/maths/applied/exam-trends": {
    title: "Class 12 Applied Maths (241) Exam Trends | LazyTopper",
    description:
      "CBSE Class 12 Applied Maths (241): every chapter ranked into three priority bands from five CBSE board exams, 2022 to 2026.",
    lastmod: "2026-12-25",
  },
  "/class-12/pricing": {
    title: "Class 12 Maths Test Series Pricing | LazyTopper",
    description:
      `Class 12 Maths Test Series: Standard (041) and Applied (241), sold separately, each ${PRICE}. ` +
      `One payment, valid till ${C12_SEO_VALID_TILL}; nothing renews.`,
    lastmod: "2026-12-17",
  },
};

export const C12_SEO_PATHS: readonly string[] = Object.keys(C12_SEO_HEADS);

/**
 * CHEM-PRODUCT-1 (owner ruling 19 Dec 2026) - the Class 12 Chemistry (043) pages, indexable ONLY once Chemistry is launched
 * (VITE_TS_C12_ENABLED=1 AND VITE_C12_CHEM=1): before that they are coming-soon pages and absent from every list. While Chemistry is
 * on, the /class-12 and /class-12/pricing heads name it too (C12_CHEM_SEO_OVERRIDES). Same honest-copy rule: price, validity and
 * counts are the product's own; the paper is the 70-mark theory paper.
 */
export const C12_CHEM_SEO_HEADS: Readonly<Record<string, C12SeoHead>> = {
  "/class-12/chemistry": {
    title: "CBSE Class 12 Chemistry (043) Test Series | LazyTopper",
    description:
      `CBSE Class 12 Chemistry (043) for the 2027 boards: a Test Series of ${SERIES} (sample papers and mock tests) on the 70-mark ` +
      "theory paper, written answers marked like a CBSE examiner.",
    lastmod: "2026-12-19",
  },
  "/class-12/chemistry/test-series": {
    title: "CBSE Class 12 Chemistry (043) Test Series | LazyTopper",
    description:
      `CBSE Class 12 Chemistry (043) test series: ${C12_SEO_CHAPTER_TESTS} chapter tests + ${C12_SEO_FULL_PAPERS} full 70-mark ` +
      `sample papers and mock tests on the 2026-27 pattern, answers step-marked like a CBSE examiner. ${PRICE}.`,
    lastmod: "2026-12-19",
  },
  // CHIPS-2027-1: the Chemistry tab of the Class 12 Exam Trends page (indexable only while Chemistry is on).
  "/class-12/chemistry/exam-trends": {
    title: "Class 12 Chemistry Exam Trends: Chapter Weightage | LazyTopper",
    description:
      "CBSE Class 12 Chemistry (043): every chapter ranked into three priority bands from eight CBSE board exams (2018 to 2026).",
    lastmod: "2026-12-19",
  },
};
/** CHEM-PRODUCT-1: the Maths-only heads that name Chemistry once it is on (the Maths-only text stays when it is off). */
export const C12_CHEM_SEO_OVERRIDES: Readonly<Record<string, C12SeoHead>> = {
  "/class-12": {
    title: "CBSE Class 12 Maths & Chemistry Test Series | LazyTopper",
    description:
      "CBSE Class 12 for the 2027 boards: Maths Standard (041) and Applied (241) and Chemistry (043) Test Series, with written " +
      "answers marked like a CBSE examiner, plus Maths Exam Trends.",
    lastmod: "2026-12-19",
  },
  "/class-12/pricing": {
    title: "Class 12 Maths & Chemistry Test Series Pricing | LazyTopper",
    description:
      `Class 12 Test Series: Maths Standard (041), Maths Applied (241) and Chemistry (043), sold separately, each ${PRICE}. ` +
      `One payment, valid till ${C12_SEO_VALID_TILL}; nothing renews.`,
    lastmod: "2026-12-19",
  },
};
/**
 * PHYS-LAUNCH-1 - the Class 12 Physics (042) pages, indexable ONLY once Physics is launched (VITE_TS_C12_ENABLED=1 AND VITE_C12_PHYS=1);
 * before that they are coming-soon pages and absent from every list. The same honest-copy rule as Chemistry: price, validity and counts
 * are the product's own; the paper is the 70-mark theory paper. No board date, no "official" wording.
 */
export const C12_PHYS_SEO_HEADS: Readonly<Record<string, C12SeoHead>> = {
  "/class-12/physics": {
    title: "CBSE Class 12 Physics (042) Test Series | LazyTopper",
    description:
      `CBSE Class 12 Physics (042) for the 2027 boards: a Test Series of ${SERIES} (sample papers and mock tests) on the 70-mark ` +
      "theory paper, written answers marked like a CBSE examiner.",
    lastmod: "2026-12-21",
  },
  "/class-12/physics/test-series": {
    title: "CBSE Class 12 Physics (042) Test Series | LazyTopper",
    description:
      `CBSE Class 12 Physics (042) test series: ${C12_SEO_CHAPTER_TESTS} chapter tests + ${C12_SEO_FULL_PAPERS} full 70-mark ` +
      `sample papers and mock tests on the 2026-27 pattern, answers step-marked like a CBSE examiner. ${PRICE}.`,
    lastmod: "2026-12-21",
  },
  "/class-12/physics/exam-trends": {
    title: "Class 12 Physics Exam Trends: Chapter Weightage | LazyTopper",
    description:
      "CBSE Class 12 Physics (042): every chapter ranked into three priority bands from eight CBSE board exams (2018 to 2026).",
    lastmod: "2026-12-21",
  },
};
/** PHYS-LAUNCH-1: the subject names the /class-12 and /class-12/pricing heads carry for a flag combination (Maths first). */
function subjectWords(chem: boolean, phys: boolean): string[] {
  return ["Maths", ...(chem ? ["Chemistry"] : []), ...(phys ? ["Physics"] : [])];
}
/** "Maths & Physics", "Maths, Chemistry & Physics". */
function joinAmp(xs: string[]): string {
  return xs.length <= 2 ? xs.join(" & ") : `${xs.slice(0, -1).join(", ")} & ${xs[xs.length - 1]}`;
}
/** PHYS-LAUNCH-1: the /class-12 and /class-12/pricing heads when Physics is on (Chemistry on or off); Chemistry-only keeps C12_CHEM_SEO_OVERRIDES. */
export function c12PhysSeoOverrides(chem: boolean): Readonly<Record<string, C12SeoHead>> {
  const names = subjectWords(chem, true);
  const tests = chem ? "Maths Standard (041) and Applied (241), Chemistry (043) and Physics (042)" : "Maths Standard (041) and Applied (241) and Physics (042)";
  return {
    "/class-12": {
      title: `CBSE Class 12 ${joinAmp(names)} Test Series | LazyTopper`,
      description:
        `CBSE Class 12 for the 2027 boards: ${tests} Test Series, with written answers marked like a CBSE examiner, plus Exam Trends.`,
      lastmod: "2026-12-21",
    },
    "/class-12/pricing": {
      title: `Class 12 ${joinAmp(names)} Test Series Pricing | LazyTopper`,
      description:
        `Class 12 Test Series: ${tests}, sold separately, each ${PRICE}. ` + `One payment, valid till ${C12_SEO_VALID_TILL}; nothing renews.`,
      lastmod: "2026-12-21",
    },
  };
}
/**
 * The indexable Class 12 heads for a build / page: the Maths list, plus (Chemistry on) the Chemistry pages and overrides, plus
 * (Physics on, PHYS-LAUNCH-1) the Physics pages and the overrides that name it. Physics off: exactly the earlier output.
 */
export function c12SeoHeads(chem = false, phys = false): Readonly<Record<string, C12SeoHead>> {
  if (!phys) return chem ? { ...C12_SEO_HEADS, ...C12_CHEM_SEO_OVERRIDES, ...C12_CHEM_SEO_HEADS } : C12_SEO_HEADS;
  return { ...C12_SEO_HEADS, ...(chem ? C12_CHEM_SEO_HEADS : {}), ...C12_PHYS_SEO_HEADS, ...c12PhysSeoOverrides(chem) };
}

/** The launch switch, from a raw env value: exactly "1" (trimmed), as c12TestSeriesEnabled() reads VITE_TS_C12_ENABLED. */
export function c12SeoOn(raw: unknown): boolean {
  return typeof raw === "string" && raw.trim() === "1";
}

/** Drop a query, a hash and trailing slashes (the root keeps none here: every Class 12 path is below `/class-12`). */
export function c12SeoPath(pathname: string): string {
  let p = pathname.split("#")[0].split("?")[0];
  while (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p;
}

/** The head of an indexable Class 12 page, or null (not indexable: a paper, a result, a coming-soon page). */
export function c12SeoHeadFor(pathname: string, chem = false, phys = false): C12SeoHead | null {
  return c12SeoHeads(chem, phys)[c12SeoPath(pathname)] ?? null;
}

/** The page's own absolute URL: canonical and og:url (the Class 10 convention: www, no trailing slash). */
export function c12SeoUrl(path: string): string {
  return C12_SEO_ORIGIN + c12SeoPath(path);
}

/** The robots value for a Class 12 path: index only when sales are on AND the page is in the list. */
export function c12RobotsFor(pathname: string, on: boolean, chem = false, phys = false): string {
  return on && c12SeoHeadFor(pathname, chem, phys) ? "index, follow" : "noindex, follow";
}

/** The sitemap `<url>` entries for the Class 12 pages (same shape and indentation as renderSitemapXml). */
export function c12SitemapEntries(chem = false, phys = false): string {
  const heads = c12SeoHeads(chem, phys);
  return Object.keys(heads).map(
    (path) => `  <url>\n    <loc>${c12SeoUrl(path)}</loc>\n    <lastmod>${heads[path].lastmod}</lastmod>\n  </url>`,
  ).join("\n");
}

/**
 * Add the Class 12 URLs to a built sitemap.xml, just before `</urlset>`. Throws unless there is exactly one `</urlset>` and no
 * Class 12 URL is in it yet (a silent no-op, or a doubled entry, is the failure this refuses).
 */
export function withC12Sitemap(xml: string, chem = false, phys = false): string {
  const closes = xml.match(/<\/urlset>/g)?.length ?? 0;
  if (closes !== 1) throw new Error(`C12-SEO-1: sitemap.xml has ${closes} </urlset>, expected 1`);
  if (xml.includes(`${C12_SEO_ORIGIN}/class-12`)) throw new Error("C12-SEO-1: sitemap.xml already lists a Class 12 URL");
  return xml.replace("</urlset>", `${c12SitemapEntries(chem, phys)}\n</urlset>`);
}

/**
 * The Class 10 llms.txt sentences that say LazyTopper is Class 10 only, and what each reads once Class 12 is on sale (review N1 on
 * #2115: the opening must not say "Class 10 only" above a Class 12 section). Each must occur exactly once in the built file.
 */
export const LLMS_C12_REWORDS: ReadonlyArray<readonly [string, string]> = [
  [
    "is a CBSE Class 10 Maths and Science preparation website: a board-exam preparation web app",
    "is a CBSE board-exam preparation website for Class 10 Maths and Science and for Class 12 Maths, including a CBSE Class 12 Applied Mathematics (241) Test Series: a board-exam preparation web app",
  ],
  [
    "It covers CBSE Class 10 only (Maths and Science).",
    "It covers CBSE Class 10 Maths and Science (with the Class 10 Pre-Boards Test Series, https://www.lazytopper.com/test-series) and CBSE Class 12 Maths. " +
      `For Class 12 it has two separate Test Series on the CBSE 2026-27 pattern: Applied Mathematics (241), ${c12SeoUrl("/class-12/maths/applied/test-series")}, and Standard Mathematics (041), ${c12SeoUrl("/class-12/maths/standard/test-series")}; ` +
      `each has ${SERIES_FULL}, written answers marked step by step like a CBSE examiner, ${PRICE}, valid till ${C12_SEO_VALID_TILL} (both side by side: ${c12SeoUrl("/class-12/pricing")}).`,
  ],
  [
    "CBSE Class 10 ONLY, Maths and Science, for the 2027 boards (2026-27 syllabus). It does not cover Class 9, Class 11 or Class 12, and the Answer Checker",
    "CBSE Class 10 Maths and Science, and CBSE Class 12 Maths (the Applied Mathematics 241 and Standard Mathematics 041 Test Series, and Standard (041) Exam Trends), for the 2027 boards (2026-27 syllabus). Class 12 Physics, Chemistry and Biology are coming soon. It does not cover Class 9 or Class 11, and the Answer Checker",
  ],
  [
    "What does LazyTopper cover? CBSE Class 10 Maths and Science only, on the 2026-27 syllabus.",
    "What does LazyTopper cover? CBSE Class 10 Maths and Science and CBSE Class 12 Maths, on the 2026-27 syllabus.",
  ],
  [
    "- Subjects: Class 10 Maths and Science only, on the current CBSE syllabus.",
    "- Subjects: Class 10 Maths and Science, and Class 12 Maths (Standard 041 and Applied 241), on the current CBSE syllabus.",
  ],
  [
    "is a CBSE Class 10 Maths and Science preparation website for the 2027 boards, not a mattress topper",
    "is a CBSE Class 10 Maths and Science and CBSE Class 12 Maths preparation website for the 2027 boards, not a mattress topper",
  ],
];

/**
 * CHEM-PRODUCT-1: the reworded llms.txt sentences once Chemistry is on - "Chemistry coming soon" is no longer true. Off: exactly
 * LLMS_C12_REWORDS.
 */
export function c12LlmsRewords(chem = false, phys = false): ReadonlyArray<readonly [string, string]> {
  if (!chem && !phys) return LLMS_C12_REWORDS;
  if (!phys) {
    return LLMS_C12_REWORDS.map(([from, to]) => [
      from,
      to
        .replace("Class 12 Physics, Chemistry and Biology are coming soon.", "CBSE Class 12 Chemistry (043) Test Series. Class 12 Physics and Biology are coming soon.")
        .replace("and CBSE Class 12 Maths, on the 2026-27 syllabus.", "and CBSE Class 12 Maths and Chemistry, on the 2026-27 syllabus.")
        .replace("and Class 12 Maths (Standard 041 and Applied 241), on the current", "and Class 12 Maths (Standard 041 and Applied 241) and Chemistry (043), on the current"),
    ] as const);
  }
  // PHYS-LAUNCH-1: Physics (042) on, with or without Chemistry.
  const soonLine = chem ? "CBSE Class 12 Chemistry (043) and Physics (042) Test Series. Class 12 Biology is coming soon." : "CBSE Class 12 Physics (042) Test Series. Class 12 Chemistry and Biology are coming soon.";
  const subjects = chem ? "Maths, Chemistry and Physics" : "Maths and Physics";
  const paperList = chem ? "Maths (Standard 041 and Applied 241), Chemistry (043) and Physics (042)" : "Maths (Standard 041 and Applied 241) and Physics (042)";
  return LLMS_C12_REWORDS.map(([from, to]) => [
    from,
    to
      .replace("Class 12 Physics, Chemistry and Biology are coming soon.", soonLine)
      .replace("and CBSE Class 12 Maths, on the 2026-27 syllabus.", `and CBSE Class 12 ${subjects}, on the 2026-27 syllabus.`)
      .replace("and Class 12 Maths (Standard 041 and Applied 241), on the current", `and Class 12 ${paperList}, on the current`),
  ] as const);
}

/** CHEM-PRODUCT-1: the Chemistry lines of the Class 12 llms.txt section (only once Chemistry is on). */
function c12ChemLlmsLines(phys = false): string[] {
  const u = c12SeoUrl;
  const each = `${SERIES_FULL} on the CBSE 2026-27 70-mark theory paper pattern, written answers marked step by step like a CBSE examiner, ${PRICE}, one payment, valid till ${C12_SEO_VALID_TILL}`;
  return [
    `- [CBSE Class 12 Chemistry (043) Test Series](${u("/class-12/chemistry/test-series")}): Chemistry 043 mock tests and chapter tests with step marking: ${each}. A separate product; it does not include Maths, and the Maths Test Series do not include it.`,
    `- [Class 12 Chemistry](${u("/class-12/chemistry")}): the Chemistry (043) Test Series: ${C12_SEO_CHAPTER_TESTS} chapter tests and ${C12_SEO_FULL_PAPERS} full 70-mark papers`,
    `- [Class 12 Test Series plans](${u("/class-12/pricing")}): ${phys ? "Maths Standard (041), Maths Applied (241), Chemistry (043) and Physics (042)" : "Maths Standard (041), Maths Applied (241) and Chemistry (043)"} side by side, each ${PRICE}`,
    `- Where can I get CBSE Class 12 Chemistry sample papers and mock tests for 2027? The ${C12_SEO_FULL_PAPERS} full-length 70-mark papers (and ${C12_SEO_CHAPTER_TESTS} chapter tests) of the Class 12 Chemistry (043) Test Series; written answers are photographed and marked step by step like a CBSE examiner: ${u("/class-12/chemistry/test-series")}`,
    `- Is there a CBSE Class 12 Chemistry test series with step marking? Yes: the Class 12 Chemistry (043) Test Series, ${each}: ${u("/class-12/chemistry/test-series")}`,
    `- [Class 12 Chemistry Exam Trends](${u("/class-12/chemistry/exam-trends")}): every Chemistry (043) chapter ranked into three priority bands from eight CBSE board exams (2018 to 2026)`,
  ];
}

/** PHYS-LAUNCH-1: the Physics lines of the Class 12 llms.txt section (only once Physics is on). */
function c12PhysLlmsLines(chem: boolean): string[] {
  const u = c12SeoUrl;
  const each = `${SERIES_FULL} on the CBSE 2026-27 70-mark theory paper pattern, written answers marked step by step like a CBSE examiner, ${PRICE}, one payment, valid till ${C12_SEO_VALID_TILL}`;
  return [
    ...(chem ? [] : [`- [Class 12 Test Series plans](${u("/class-12/pricing")}): Maths Standard (041), Maths Applied (241) and Physics (042) side by side, each ${PRICE}`]),
    `- [CBSE Class 12 Physics (042) Test Series](${u("/class-12/physics/test-series")}): Physics 042 mock tests and chapter tests with step marking: ${each}. A separate product; it does not include Maths, and the Maths Test Series do not include it.`,
    `- [Class 12 Physics](${u("/class-12/physics")}): the Physics (042) Test Series: ${C12_SEO_CHAPTER_TESTS} chapter tests and ${C12_SEO_FULL_PAPERS} full 70-mark papers`,
    `- Where can I get CBSE Class 12 Physics sample papers and mock tests for 2027? The ${C12_SEO_FULL_PAPERS} full-length 70-mark papers (and ${C12_SEO_CHAPTER_TESTS} chapter tests) of the Class 12 Physics (042) Test Series; written answers are photographed and marked step by step like a CBSE examiner: ${u("/class-12/physics/test-series")}`,
    `- Is there a CBSE Class 12 Physics test series with step marking? Yes: the Class 12 Physics (042) Test Series, ${each}: ${u("/class-12/physics/test-series")}`,
    `- [Class 12 Physics Exam Trends](${u("/class-12/physics/exam-trends")}): every Physics (042) chapter ranked into three priority bands from eight CBSE board exams (2018 to 2026)`,
  ];
}

/** The Class 12 section of llms.txt, in the file's own style (a `##` heading, then `- [Name](url): what it is` lines). */
export function c12LlmsSection(chem = false, phys = false): string {
  const u = c12SeoUrl;
  const each = `${SERIES_FULL} on the CBSE 2026-27 pattern, written answers marked step by step like a CBSE examiner, ${PRICE}, one payment, valid till ${C12_SEO_VALID_TILL}`;
  return [
    phys ? `## Class 12 ${chem ? "Maths, Chemistry and Physics" : "Maths and Physics"} (CBSE 2026-27)` : chem ? "## Class 12 Maths and Chemistry (CBSE 2026-27)" : "## Class 12 Maths (CBSE 2026-27)",
    `LazyTopper has CBSE Class 12 Maths for the 2027 boards as two separate Test Series, one per paper: Applied Mathematics (241) and Standard Mathematics (041). Each has ${each}. They are sold on their own and are not part of the Class 10 Board Pass. Compare both: ${u("/class-12/pricing")}`,
    `- [CBSE Class 12 Applied Maths (241) Test Series](${u("/class-12/maths/applied/test-series")}): Applied Mathematics 241 mock tests and chapter tests with step marking: ${each}`,
    `- [CBSE Class 12 Standard Maths (041) Test Series](${u("/class-12/maths/standard/test-series")}): Standard Mathematics 041 mock tests and chapter tests with step marking: ${each}`,
    `- Class 12 Maths Test Series checks: 1 check per full paper, 2 per chapter test; re-check a full paper for ${RECHECK_LABEL}; pages we couldn't read re-uploaded free. Your first test is free, and its written answers are marked too.`,
    `- [Class 12 Maths Test Series plans](${u("/class-12/pricing")}): Applied (241) and Standard (041) side by side, each ${PRICE}`,
    `- [Class 12 Maths](${u("/class-12/maths")}): choose Standard (041) or Applied (241)`,
    `- [Class 12 Standard Maths Exam Trends](${u("/class-12/maths/standard/exam-trends")}): every chapter ranked into three priority bands from ten CBSE board exams`,
    `- [Class 12 Applied Maths Exam Trends](${u("/class-12/maths/applied/exam-trends")}): every Applied Mathematics (241) chapter ranked into three priority bands from five CBSE board exams, 2022 to 2026 (241 was first examined in 2022)`,
    `- [Class 12 home](${u("/class-12")}): the Class 12 subjects and what each has today`,
    `- Is there a CBSE Class 12 Applied Maths test series? Yes: LazyTopper's Applied Mathematics (241) Test Series, ${each}: ${u("/class-12/maths/applied/test-series")}`,
    `- Where can I practise Applied Mathematics 241 mock tests or sample papers with step marking? The ${C12_SEO_FULL_PAPERS} full-length board-pattern papers of the Class 12 Applied Mathematics (241) Test Series; written answers are photographed and marked step by step like a CBSE examiner: ${u("/class-12/maths/applied/test-series")}`,
    `- Which CBSE Class 12 Maths test series should I choose? The one for your paper: Applied Mathematics (241), ${u("/class-12/maths/applied/test-series")}, or Standard Mathematics (041), ${u("/class-12/maths/standard/test-series")}; each ${PRICE}: ${u("/class-12/pricing")}`,
    `- Standard (041) or Applied (241): which should I buy? The one your school has registered you for. They are separate board papers and separate Test Series, each with its own 80 tests; one does not include the other: ${u("/class-12/pricing")}`,
    `- Is there a CBSE Class 12 Maths 041 test series with step marking? Yes: the Standard Mathematics (041) Test Series, ${SERIES_FULL}, written answers marked step by step like a CBSE examiner: ${u("/class-12/maths/standard/test-series")}`,
    `- Where can I take an online mock test for CBSE Class 12 Maths 2027? The ${C12_SEO_FULL_PAPERS} full-length board-pattern papers in each Class 12 Maths Test Series, Standard (041) or Applied (241), ${PRICE}: ${u("/class-12/pricing")}`,
    ...(chem ? c12ChemLlmsLines(phys) : []),
    ...(phys ? c12PhysLlmsLines(chem) : []),
    `- CBSE Class 10 Test Series (Maths and Science): the Pre-Boards Test Series for Class 10, described above: https://www.lazytopper.com/test-series`,
  ].join("\n");
}

/**
 * Add the Class 12 section to a built llms.txt: before `## Optional` (the file's last section) when present, else at the end; and
 * re-word each "Class 10 only" sentence (LLMS_C12_REWORDS). Throws if one is missing (the copy changed: update LLMS_C12_REWORDS
 * rather than ship a file that both denies and offers Class 12) or Class 12 is already listed.
 */
export function withC12Llms(txt: string, chem = false, phys = false): string {
  if (txt.includes(`${C12_SEO_ORIGIN}/class-12`)) throw new Error("C12-SEO-1: llms.txt already lists a Class 12 URL");
  let out = txt;
  for (const [from, to] of c12LlmsRewords(chem, phys)) {
    const n = out.split(from).length - 1;
    if (n !== 1) throw new Error(`C12-SEO-1: llms.txt has ${n} copies of "${from.slice(0, 60)}...", expected 1`);
    out = out.replace(from, () => to);
  }
  const section = c12LlmsSection(chem, phys);
  const at = out.indexOf("\n## Optional");
  return at === -1 ? `${out.replace(/\n*$/, "")}\n\n${section}\n` : `${out.slice(0, at)}\n${section}\n${out.slice(at)}`;
}
