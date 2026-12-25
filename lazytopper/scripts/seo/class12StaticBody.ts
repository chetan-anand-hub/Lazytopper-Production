/**
 * FREE-CHANNELS-1 (owner 17 Dec 2026: AI tools and search engines must be able to read and recommend the Class 12 Test Series) - the
 * no-script text of the six indexable Class 12 pages.
 *
 * The Class 12 pages are client-rendered, so their served HTML had an EMPTY body: a crawler that runs no JavaScript (most AI
 * crawlers) saw a title and nothing else. The build adds this `<noscript>` block to those files. A browser with scripts never shows
 * it, so nothing on screen, no layout and no script budget changes. Every fact is one the page itself shows, read from class12Seo.ts
 * (whose figures class12Seo.test.ts pins to the product's own); no new claim is made here.
 */
import { C12_SEO_BASE_INR, C12_SEO_CHAPTER_TESTS, C12_SEO_FULL_PAPERS, C12_SEO_PRICE, C12_SEO_VALID_TILL, c12SeoHeads, c12SeoUrl, C12_CHEM_SEO_HEADS, C12_PHYS_SEO_HEADS } from "../../src/classes/class12/class12Seo";

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const p = (s: string): string => `<p>${esc(s)}</p>`;

const STANDARD = "/class-12/maths/standard/test-series";
const APPLIED = "/class-12/maths/applied/test-series";
const LINKS: ReadonlyArray<readonly [string, string]> = [
  [APPLIED, "CBSE Class 12 Applied Maths (241) Test Series"],
  [STANDARD, "CBSE Class 12 Standard Maths (041) Test Series"],
  ["/class-12/pricing", "Class 12 Maths Test Series pricing"],
  ["/class-12/maths/standard/exam-trends", "Class 12 Standard Maths Exam Trends"],
  ["/class-12/maths/applied/exam-trends", "Class 12 Applied Maths Exam Trends"],
  ["/class-12/maths", "Class 12 Maths: choose your paper"],
  ["/class-12", "Class 12 home"],
  ["/test-series", "CBSE Class 10 Test Series (Maths and Science)"],
];

const EACH = `${C12_SEO_CHAPTER_TESTS} chapter tests and ${C12_SEO_FULL_PAPERS} full-length board-pattern papers (80 marks, 3 hours)`;
const MARKING =
  "Section A (MCQs and Assertion-Reason) is marked the moment you submit. For Sections B to E you write on paper and upload a photo; each answer is marked step by step like a CBSE examiner.";
const PRICE = `Each Test Series is ${C12_SEO_PRICE}, one payment, valid till ${C12_SEO_VALID_TILL}. Nothing renews. Your first test is free, and its written answers are marked too.`;

/** CHEM-PRODUCT-1: the Chemistry (043) pages' text (written only once Chemistry is on). */
const CHEM_PATHS = new Set(["/class-12/chemistry", "/class-12/chemistry/test-series"]);
const CHEM_EACH = `${C12_SEO_CHAPTER_TESTS} chapter tests and ${C12_SEO_FULL_PAPERS} full-length board-pattern papers (the 70-mark theory paper, 3 hours)`;

/** PHYS-LAUNCH-1: the Physics (042) pages' text (written only once Physics is on). */
const PHYS_PATHS = new Set(["/class-12/physics", "/class-12/physics/test-series"]);

function paragraphs(path: string): string[] {
  if (PHYS_PATHS.has(path)) {
    return [
      `The CBSE Class 12 Physics (042) Test Series has ${CHEM_EACH} on the CBSE 2026-27 pattern, for the 2027 boards. It is its own product: it does not include Maths, and the Maths Test Series do not include it.`,
      MARKING,
      PRICE,
    ];
  }
  if (path === "/class-12/physics/exam-trends") {
    return ["Every CBSE Class 12 Physics (042) chapter, ranked into three priority bands from eight CBSE board exams (2018 to 2026), with recent years weighted more; chapter marks are scaled inside the marks CBSE prints for each group of units in its 2026-27 paper design."];
  }
  if (CHEM_PATHS.has(path)) {
    return [
      `The CBSE Class 12 Chemistry (043) Test Series has ${CHEM_EACH} on the CBSE 2026-27 pattern, for the 2027 boards. It is its own product: it does not include Maths, and the Maths Test Series do not include it.`,
      MARKING,
      PRICE,
    ];
  }
  if (path === STANDARD || path === APPLIED) {
    const paper = path === STANDARD ? "Standard Mathematics (041)" : "Applied Mathematics (241)";
    return [`The CBSE Class 12 ${paper} Test Series has ${EACH} on the CBSE 2026-27 pattern, for the 2027 boards.`, MARKING, PRICE];
  }
  // CHIPS-2027-1: the Chemistry Exam Trends tab (written only once Chemistry is on).
  if (path === "/class-12/chemistry/exam-trends") {
    return ["Every CBSE Class 12 Chemistry (043) chapter, ranked into three priority bands from eight CBSE board exams (2018 to 2026), with recent years weighted more; chapter marks are CBSE's own 2026-27 paper design."];
  }
  if (path === "/class-12/maths/standard/exam-trends") {
    return ["Every CBSE Class 12 Standard Maths (041) chapter, ranked into three priority bands from ten CBSE board exams, with recent years weighted more and adjusted for syllabus changes."];
  }
  if (path === "/class-12/maths/applied/exam-trends") {
    return ["Every CBSE Class 12 Applied Maths (241) chapter, ranked into three priority bands from five CBSE board exams (2022 to 2026; the subject was first examined in 2022), with recent years weighted more; chapter marks are scaled inside the marks CBSE prints for each unit in its 2026-27 paper design."];
  }
  return [
    `LazyTopper has two separate Class 12 Maths Test Series for the 2027 boards: Standard Mathematics (041) and Applied Mathematics (241). Each has ${EACH} on the CBSE 2026-27 pattern. Buy the one your school has registered you for; one does not include the other.`,
    MARKING,
    PRICE,
  ];
}

/** The `<noscript>` block for one indexable Class 12 page. THROWS for a path that is not one. */
export function class12NoscriptBody(path: string, chem = false, phys = false): string {
  const head = c12SeoHeads(chem, phys)[path];
  if (!head) throw new Error(`class12NoscriptBody: ${path} is not an indexable Class 12 page`);
  const links = [...LINKS, ...(chem ? ([["/class-12/chemistry/test-series", "CBSE Class 12 Chemistry (043) Test Series"], ["/class-12/chemistry/exam-trends", "Class 12 Chemistry Exam Trends"]] as const) : []), ...(phys ? ([["/class-12/physics/test-series", "CBSE Class 12 Physics (042) Test Series"], ["/class-12/physics/exam-trends", "Class 12 Physics Exam Trends"]] as const) : [])].filter(([to]) => to !== path).map(([to, label]) => `<li><a href="${to}">${esc(label)}</a></li>`);
  return `<noscript><main><h1>${esc(head.title.replace(/ \| LazyTopper$/, ""))}</h1>${paragraphs(path).map(p).join("")}<ul>${links.join("")}</ul></main></noscript>`;
}

/**
 * CHEM-SEO-1 - the JSON-LD of the Chemistry (043) Test Series page (written only once Chemistry is on): a BreadcrumbList and a Course
 * with one Offer, in one @graph. Every figure is the page's own (price and counts read from class12Seo.ts); no rating, no review count.
 * The Maths Test Series pages carry no JSON-LD; this is the first for a Class 12 page. `null` for any other path.
 */
export function class12ChemJsonLd(path: string): Record<string, unknown> | null {
  return subjectCourseJsonLd(path, "chemistry", "Chemistry", "043", C12_CHEM_SEO_HEADS);
}

/** PHYS-LAUNCH-1 - the same Course + BreadcrumbList for the Physics (042) Test Series page (Physics on only). `null` for any other path. */
export function class12PhysJsonLd(path: string): Record<string, unknown> | null {
  return subjectCourseJsonLd(path, "physics", "Physics", "042", C12_PHYS_SEO_HEADS);
}

function subjectCourseJsonLd(path: string, slug: string, subject: string, code: string, heads: Readonly<Record<string, { description: string }>>): Record<string, unknown> | null {
  if (path !== `/class-12/${slug}/test-series`) return null;
  const head = heads[path];
  const url = c12SeoUrl(path);
  const home = c12SeoUrl("/class-12").replace(/\/class-12$/, "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: home },
          { "@type": "ListItem", position: 2, name: "Class 12", item: c12SeoUrl("/class-12") },
          { "@type": "ListItem", position: 3, name: subject, item: c12SeoUrl(`/class-12/${slug}`) },
          { "@type": "ListItem", position: 4, name: "Test Series", item: url },
        ],
      },
      {
        "@type": "Course",
        name: `CBSE Class 12 ${subject} (${code}) Test Series`,
        description: head.description,
        url,
        educationalLevel: "Class 12",
        about: { "@type": "Thing", name: subject },
        inLanguage: "en",
        provider: { "@type": "Organization", name: "LazyTopper", url: home },
        offers: {
          "@type": "Offer",
          url,
          price: String(C12_SEO_BASE_INR),
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          description: `Excluding GST. One payment, valid till ${C12_SEO_VALID_TILL}; nothing renews.`,
        },
      },
    ],
  };
}
