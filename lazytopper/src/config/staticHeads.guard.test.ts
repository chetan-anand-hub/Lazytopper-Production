// @vitest-environment node
import { describe, it, expect } from "vitest";

import {
  NOTE_SPECS_DIR,
  STATIC_PAGE_HEADS,
  applyHead,
  escapeAttr,
  escapeText,
  HEAD_DESCRIPTION_FLOOR,
  headForPath,
  ncertLabel,
  templateDescription,
  topicHubDescription,
  templateTitle,
} from "../../scripts/seo/writeStaticHeads";
import { canonicalFor } from "./canonicalUrl";
import { sitemapPaths } from "./sitemapUrls";
import { allDesktopTopics } from "../lib/desktop/topics";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * GUARD — the post-build static-head writer, `scripts/seo/writeStaticHeads.ts`.
 *
 * ★ WHAT THIS FILE EXISTS TO CATCH, AND WHY `head.guard.test.ts` CANNOT.
 * That guard reads `index.html` FROM DISK and asserts the head is well-formed.
 * Every one of its assertions was TRUE throughout the entire defect this lane
 * closes — the canonical was present, single, and byte-identical to `og:url`,
 * while naming the WRONG PAGE on 32 of 33 URLs. It checks FORM. This file checks
 * CORRESPONDENCE: that the string stamped into each page is THAT PAGE'S OWN
 * address, for every advertised URL, with none missing.
 *
 * ⚠ AND AFTER THIS LANE, `head.guard.test.ts` COVERS ONE URL OF THE 33.
 * `index.html` is still the file served for `/app/`, so its assertions remain
 * meaningful — for the home page. The other 32 URLs are served by files this
 * script writes, which that guard never opens. It is not vacuous and it is not
 * sufficient; this file is the half it does not reach.
 *
 * ★ THE SUBSTITUTION IS EXERCISED AGAINST A SYNTHETIC SHELL, not the build
 * output. A test that can only run after `vite build` does not run in CI's unit
 * step at all, and a test that reads a real artifact cannot be shown to FAIL on
 * a broken one. The fixture below is the head shape `index.html` actually ships,
 * including its FOUR-LINE description and social tags.
 */

/**
 * A stand-in for the built shell, carrying the eight tags the script rewrites in
 * the shapes they really appear in — the description and all four social tags
 * each across FOUR lines (open, attribute, content, close), which is the form
 * that broke naive single-line patterns in `head.guard.test.ts`'s own history.
 *
 * ⚠ WRITING THESE ON ONE LINE HERE WOULD MAKE THE FIXTURE LIE. A single-line
 * pattern would pass against a one-line fixture and then match zero tags on the
 * real build, which is the silent no-op this whole file exists to prevent.
 */

/** One four-line meta tag, the shape `index.html` ships. */
function fourLineTag(attr: "property" | "name", tag: string, content: string): string {
  return ["    <meta", `      ${attr}="${tag}"`, `      content="${content}"`, "    />"].join(
    "\n",
  );
}

/**
 * The shell's OWN social copy. Correct for the home page, and the exact strings
 * all 32 other pages carried before this lane — so asserting a page no longer
 * equals these is asserting the defect is gone, not merely that a value exists.
 */
const SHELL_OG_TITLE = "The CBSE Class 10 tutor that already knows your mistakes";
const SHELL_OG_DESCRIPTION = "Check any answer and see exactly where the marks went.";
const SHELL_TWITTER_TITLE = "LazyTopper — CBSE Class 10 Prep";
const SHELL_TWITTER_DESCRIPTION = "See exactly where your marks went. Start free.";

const OG_TITLE_BLOCK = fourLineTag("property", "og:title", SHELL_OG_TITLE);
const OG_DESCRIPTION_BLOCK = fourLineTag("property", "og:description", SHELL_OG_DESCRIPTION);
const TWITTER_TITLE_BLOCK = fourLineTag("name", "twitter:title", SHELL_TWITTER_TITLE);
const TWITTER_DESCRIPTION_BLOCK = fourLineTag(
  "name",
  "twitter:description",
  SHELL_TWITTER_DESCRIPTION,
);

/**
 * The site-wide tags — the same card and the same image on every page, and
 * correctly so. These are the CONTROLS: they must come through byte-identical,
 * which is what proves the assertions above flag a WRONG value rather than
 * flagging every tag they are pointed at.
 */
const SHARED_TAGS = [
  '    <meta property="og:image" content="https://lazytopper.com/og-image.png" />',
  '    <meta property="og:image:width" content="1200" />',
  '    <meta property="og:image:height" content="630" />',
  '    <meta name="twitter:card" content="summary_large_image" />',
];

const SHELL = [
  "<!doctype html>",
  '<html lang="en-IN">',
  "  <head>",
  '    <link rel="canonical" href="https://www.lazytopper.com/" />',
  "    <meta",
  '      name="description"',
  '      content="Free CBSE Class 10 Maths &amp; Science prep."',
  "    />",
  '    <meta property="og:url" content="https://www.lazytopper.com/" />',
  OG_TITLE_BLOCK,
  OG_DESCRIPTION_BLOCK,
  ...SHARED_TAGS,
  TWITTER_TITLE_BLOCK,
  TWITTER_DESCRIPTION_BLOCK,
  "    <title>LazyTopper — CBSE Class 10 Prep That Finds Lost Marks</title>",
  "  </head>",
  "  <body><div id=\"root\"></div></body>",
  "</html>",
].join("\n");

/** The tag readers, so assertions below read the OUTPUT rather than trust it. */
function canonicalOf(html: string): string | null {
  return html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] ?? null;
}
function ogUrlOf(html: string): string | null {
  return html.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i)?.[1] ?? null;
}
function titleOf(html: string): string | null {
  return html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? null;
}
function descriptionOf(html: string): string | null {
  return html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? null;
}
function ogTitleOf(html: string): string | null {
  return html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/i)?.[1] ?? null;
}
function ogDescriptionOf(html: string): string | null {
  return html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i)?.[1] ?? null;
}
function twitterTitleOf(html: string): string | null {
  return html.match(/<meta\s+name="twitter:title"\s+content="([^"]*)"/i)?.[1] ?? null;
}
function twitterDescriptionOf(html: string): string | null {
  return html.match(/<meta\s+name="twitter:description"\s+content="([^"]*)"/i)?.[1] ?? null;
}

/**
 * `&amp;` is five source characters and ONE rendered one. Count what renders.
 *
 * ⚠ THE AMPERSAND IS DECODED LAST, AND THAT IS THE EXACT MIRROR OF `escapeAttr`
 * ENCODING IT FIRST. Decoding `&amp;` first turns `&amp;lt;` — the correct
 * encoding of the literal text `&lt;` — into `&lt;`, which the very next
 * replacement then decodes again into `<`. One source entity, decoded twice, and
 * the count comes out short. CodeQL flags this shape as `js/double-escaping`;
 * it flagged this function, in this order, and it was right.
 */
function renderedLength(value: string): number {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&").length;
}

const BASENAME = ""; // ROOT-URL-1: the app is served at the domain root

describe("static heads — every advertised URL is stamped with its OWN address", () => {
  it("names its subject on every run, green included", () => {
    const paths = sitemapPaths();
    // eslint-disable-next-line no-console
    console.log(
      `STATIC_HEADS_GUARD_SCOPE: advertised=${paths.length} ` +
        `static_map=${Object.keys(STATIC_PAGE_HEADS).length} ` +
        `topics=${allDesktopTopics().length} shell_bytes=${SHELL.length}`,
    );
    // A guard whose corpus silently became empty passes everything below it.
    expect(paths.length, "the advertised URL set is empty").toBeGreaterThan(1);
  });

  it("stamps EVERY advertised path except the root, and the root is left alone", () => {
    const paths = sitemapPaths();
    const stamped = paths.filter((path) => path !== "/");

    // ★ THE COUNT IS DERIVED, NOT HARDCODED. Pinning 32 here would go stale the
    // first time a topic is added and would fail for the RIGHT reason with the
    // WRONG message. What must hold is that exactly one path — the root — is
    // skipped, and every other advertised path gets a file.
    expect(paths.filter((path) => path === "/"), "the root is advertised exactly once")
      .toHaveLength(1);
    expect(stamped.length).toBe(paths.length - 1);

    for (const path of stamped) {
      const url = canonicalFor(path, BASENAME);
      const head = headForPath(path);
      const html = applyHead(SHELL, {
        path,
        url,
        title: head ? head.title : templateTitle(SHELL),
        description: head ? head.description : templateDescription(SHELL),
      });

      // ★ THE WHOLE POINT: the canonical names THIS page, not the home page.
      expect(canonicalOf(html), `${path} was stamped with the wrong canonical`).toBe(url);
      expect(
        canonicalOf(html),
        `${path} still declares the home page as its canonical — the defect`,
      ).not.toBe("https://www.lazytopper.com/");

      // ★ BYTE-IDENTICAL, not merely equivalent — the same assertion
      // `head.guard.test.ts` makes about `index.html`, made about every page it
      // does not open.
      expect(ogUrlOf(html), `${path}: og:url and canonical disagree`).toBe(canonicalOf(html));
    }
  });

  it("gives every advertised page its own title and description, none the shell's", () => {
    const shellTitle = titleOf(SHELL);
    const shellDescription = descriptionOf(SHELL);
    const missing: string[] = [];

    for (const path of sitemapPaths().filter((p) => p !== "/")) {
      const head = headForPath(path);
      if (!head) {
        missing.push(path);
        continue;
      }
      const html = applyHead(SHELL, { path, url: canonicalFor(path, BASENAME), ...head });

      expect(titleOf(html), `${path} kept the shell title`).not.toBe(shellTitle);
      expect(descriptionOf(html), `${path} kept the shell description`).not.toBe(
        shellDescription,
      );
      expect(titleOf(html)?.length, `${path} has an empty title`).toBeGreaterThan(0);
      expect(descriptionOf(html)?.length, `${path} has an empty description`).toBeGreaterThan(0);

      // `src/config/domain.guard.test.ts` caps the shell's description at 155
      // RENDERED characters. A page-specific one is no different to a search
      // engine, so it is held to the same cap here, decoded the same way.
      expect(
        renderedLength(descriptionOf(html) as string),
        `${path} description exceeds 155 rendered characters`,
      ).toBeLessThanOrEqual(155);

      // ★ THE LINK PREVIEW READS THESE FOUR, AND A SCRAPER RUNS NO JAVASCRIPT.
      // Whatever is stamped here is what WhatsApp shows. Before this lane all 32
      // pages carried the shell's own marketing copy on all four, which is why a
      // shared chapter link previewed as the home page.
      expect(ogTitleOf(html), `${path} kept the shell og:title`).not.toBe(SHELL_OG_TITLE);
      expect(ogDescriptionOf(html), `${path} kept the shell og:description`).not.toBe(
        SHELL_OG_DESCRIPTION,
      );
      expect(twitterTitleOf(html), `${path} kept the shell twitter:title`).not.toBe(
        SHELL_TWITTER_TITLE,
      );
      expect(twitterDescriptionOf(html), `${path} kept the shell twitter:description`).not.toBe(
        SHELL_TWITTER_DESCRIPTION,
      );

      // ★ AND THE VALUE IS THIS PAGE'S OWN, read back out of the output.
      //
      // ⚠ COMPARED AGAINST ITS OWN CORRECT ESCAPING, NOT AGAINST `<title>`. The
      // escaper differs by position: `<title>` is element text and every social
      // tag is an attribute, so a title containing a double quote encodes
      // differently in each. Asserting og:title === titleOf(html) would pass
      // today and become wrong the first time a chapter title contains a quote.
      expect(ogTitleOf(html), `${path}: og:title is not this page's own title`).toBe(
        escapeAttr(head.title),
      );
      expect(twitterTitleOf(html), `${path}: twitter:title is not this page's own title`).toBe(
        escapeAttr(head.title),
      );
      expect(ogDescriptionOf(html), `${path}: og:description is not this page's own`).toBe(
        escapeAttr(head.description),
      );
      expect(twitterDescriptionOf(html), `${path}: twitter:description is not this page's own`).toBe(
        escapeAttr(head.description),
      );
    }

    // ⚠ REPORTED, NOT SILENTLY TOLERATED. A page with no honest copy keeps the
    // shell's — the brief's rule — but it must be VISIBLE that it did.
    expect(missing, `these advertised pages have no honest title/description: ${missing.join(", ")}`)
      .toEqual([]);
  });

  it("escapes the ampersands that seven chapter titles actually contain", () => {
    const withAmpersand = allDesktopTopics().filter((topic) => topic.name.includes("&"));
    expect(
      withAmpersand.length,
      "no chapter name contains an ampersand — this test no longer exercises escaping",
    ).toBeGreaterThan(0);

    for (const topic of withAmpersand) {
      const path = `/topic-hub/${topic.slug}`;
      const head = headForPath(path);
      expect(head, `${path} resolved to no head`).not.toBeNull();
      const html = applyHead(SHELL, {
        path,
        url: canonicalFor(path, BASENAME),
        ...(head as { title: string; description: string }),
      });
      // A raw `&` in the title would be an unescaped entity reference.
      expect(html).toContain(`<title>${escapeText(head?.title as string)}</title>`);
      expect(titleOf(html)).toContain("&amp;");
    }
  });
});

/* ------------------------------------------------------------------------- *
 * ★★ THE CONTROL — every detector above is proven to FIRE.
 *
 * The assertions above all read "the stamped value is right". If `applyHead`
 * silently did nothing, several of them would still need to fail — but a
 * substitution that matches ZERO tags is exactly the silent no-op this script
 * is most likely to become when Vite changes how it emits the head. These cases
 * feed it input it must REJECT, and assert that it does.
 * ------------------------------------------------------------------------- */
describe("static heads — the writer refuses to no-op silently", () => {
  const page = {
    path: "/pricing",
    url: "https://www.lazytopper.com/pricing",
    title: "T",
    description: "D",
  };

  it("THROWS when a tag it must rewrite is absent, rather than writing the shell unchanged", () => {
    const noCanonical = SHELL.replace(/<link\s+rel="canonical"[^>]*>/i, "");
    expect(() => applyHead(noCanonical, page), "a missing canonical passed silently").toThrow(
      /exactly ONE <link rel=canonical>/,
    );

    const noOgUrl = SHELL.replace(/<meta\s+property="og:url"[^>]*>/i, "");
    expect(() => applyHead(noOgUrl, page)).toThrow(/exactly ONE <meta property=og:url>/);

    const noTitle = SHELL.replace(/<title>[\s\S]*?<\/title>/i, "");
    expect(() => applyHead(noTitle, page)).toThrow(/exactly ONE <title>/);

    const noDescription = SHELL.replace(/<meta\s+name="description"[\s\S]*?\/>/i, "");
    expect(() => applyHead(noDescription, page)).toThrow(/exactly ONE <meta name=description>/);

    // The four social tags, added by SEO-SOCIAL-HEADS-1. Each block is removed
    // by its own constant rather than by a regex, so the removal cannot silently
    // fail to match and leave this case asserting nothing.
    const noOgTitle = SHELL.replace(OG_TITLE_BLOCK, "");
    expect(noOgTitle, "the og:title block was not actually removed").not.toBe(SHELL);
    expect(() => applyHead(noOgTitle, page)).toThrow(/exactly ONE <meta property=og:title>/);

    const noOgDescription = SHELL.replace(OG_DESCRIPTION_BLOCK, "");
    expect(noOgDescription, "the og:description block was not actually removed").not.toBe(SHELL);
    expect(() => applyHead(noOgDescription, page)).toThrow(
      /exactly ONE <meta property=og:description>/,
    );

    const noTwitterTitle = SHELL.replace(TWITTER_TITLE_BLOCK, "");
    expect(noTwitterTitle, "the twitter:title block was not actually removed").not.toBe(SHELL);
    expect(() => applyHead(noTwitterTitle, page)).toThrow(/exactly ONE <meta name=twitter:title>/);

    const noTwitterDescription = SHELL.replace(TWITTER_DESCRIPTION_BLOCK, "");
    expect(noTwitterDescription, "the twitter:description block was not removed").not.toBe(SHELL);
    expect(() => applyHead(noTwitterDescription, page)).toThrow(
      /exactly ONE <meta name=twitter:description>/,
    );
  });

  it("THROWS on a DUPLICATE tag, where replacing all would be as wrong as replacing none", () => {
    const twoCanonicals = SHELL.replace(
      '<link rel="canonical" href="https://www.lazytopper.com/" />',
      '<link rel="canonical" href="https://www.lazytopper.com/" />\n' +
        '    <link rel="canonical" href="https://www.lazytopper.com/pricing" />',
    );
    expect(() => applyHead(twoCanonicals, page)).toThrow(/found 2/);

    const twoOgTitles = SHELL.replace(OG_TITLE_BLOCK, `${OG_TITLE_BLOCK}\n${OG_TITLE_BLOCK}`);
    expect(twoOgTitles, "the og:title block was not actually duplicated").not.toBe(SHELL);
    expect(() => applyHead(twoOgTitles, page)).toThrow(/found 2/);
  });

  it("rewrites all five MULTI-LINE tags, the form index.html actually ships", () => {
    // A single-line-only pattern returns the shell's value here and the guard
    // above would report the page "kept the shell description" — but only if
    // this shape is in the fixture. It is, and this pins that it stays. The
    // four social tags ship in the same four-line shape, so each is pinned too.
    expect(SHELL).toMatch(/<meta\s*\n\s*name="description"/);
    expect(SHELL).toMatch(/<meta\s*\n\s*property="og:title"/);
    expect(SHELL).toMatch(/<meta\s*\n\s*property="og:description"/);
    expect(SHELL).toMatch(/<meta\s*\n\s*name="twitter:title"/);
    expect(SHELL).toMatch(/<meta\s*\n\s*name="twitter:description"/);

    const html = applyHead(SHELL, {
      ...page,
      title: "Per-page title.",
      description: "Per-page copy.",
    });
    expect(descriptionOf(html)).toBe("Per-page copy.");
    expect(ogTitleOf(html)).toBe("Per-page title.");
    expect(ogDescriptionOf(html)).toBe("Per-page copy.");
    expect(twitterTitleOf(html)).toBe("Per-page title.");
    expect(twitterDescriptionOf(html)).toBe("Per-page copy.");
  });

  it("does not touch the site-wide social tags, the bundle, or anything else", () => {
    const html = applyHead(SHELL, page);
    // ★ THE CONTROLS. og:image stays on the apex host per #612, and the image,
    // its dimensions and the card type are correctly identical on every page. A
    // greedy `og:` or `twitter:` pattern would rewrite these while every
    // assertion above still passed — so this is what tells a correct rewrite
    // from one that simply flags every tag it is pointed at.
    for (const shared of SHARED_TAGS) {
      const tag = shared.trim();
      expect(html, `a site-wide tag was rewritten: ${tag}`).toContain(tag);
    }
    expect(html).toContain('<html lang="en-IN">');
    expect(html).toContain('<div id="root"></div>');
  });

  it("treats a replacement containing $& literally, not as a replacement pattern", () => {
    const html = applyHead(SHELL, { ...page, description: "Costs $5 & up $& more" });
    expect(descriptionOf(html)).toBe("Costs $5 &amp; up $&amp; more");
  });

  it("escapeText / escapeAttr order the ampersand first", () => {
    expect(escapeText("A & B")).toBe("A &amp; B");
    expect(escapeText("<b>")).toBe("&lt;b&gt;");
    expect(escapeAttr('say "hi" & bye')).toBe("say &quot;hi&quot; &amp; bye");
    // The failure this ordering prevents: a quote escaped first would leave
    // `&amp;quot;` after the ampersand pass.
    expect(escapeAttr('"')).toBe("&quot;");
  });

  it("renderedLength decodes each entity EXACTLY ONCE", () => {
    // ★ THIS CASE DISCRIMINATES, which is the only reason it is worth writing.
    // The literal text `&lt;` encodes to `&amp;lt;`. Decoding the ampersand
    // FIRST — the order this helper originally used — collapses that to `&lt;`
    // and then to `<`, giving 1 instead of 4 and under-counting a description
    // by three characters per occurrence. Both orders agree on every input
    // WITHOUT a nested entity, so a test using only `a &amp; b` would pass on
    // the broken version.
    expect(renderedLength("&amp;lt;")).toBe(4);
    expect(renderedLength("a &amp; b")).toBe(5);
    expect(renderedLength("&quot;x&quot;")).toBe(3);
    expect(renderedLength("plain")).toBe(5);
  });

  it("★ SEO-PAGES-1 (B) — /highly-probable titles and descriptions are the owner's 'Important Questions' text, never 'Predicted'", () => {
    for (const subject of ["Maths", "Science"]) {
      const head = headForPath(`/highly-probable/10/${subject}`);
      // IMPQ-PAGE-1 (owner ruling 23 Oct 2026): the title matches the page's H1.
      expect(head?.title).toBe(`Class 10 ${subject} Important Questions for 2027 Boards | LazyTopper`);
      expect(head?.title).not.toMatch(/predicted/i);
      // IMPQ-PAGE-1 supersedes D106a: the description carries the page's honesty line.
      expect(head?.description).toBe(
        `Class 10 ${subject} important questions for the 2027 boards, chosen by our prediction model ` +
          "from 10 years of CBSE paper trends. A guide, not the actual paper.",
      );
      expect(head?.description).toContain("not the actual paper");
      expect(head?.description).not.toMatch(/predicted/i);
      expect(renderedLength(head?.description ?? "")).toBeLessThanOrEqual(155);
    }
  });

  it("headForPath returns null for a path it has no honest copy for", () => {
    expect(headForPath("/topic-hub/not-a-real-chapter")).toBeNull();
    expect(headForPath("/some-unrouted-path")).toBeNull();
    // And it does resolve a real one, so the null above is not the only answer
    // it can give.
    expect(headForPath("/topic-hub/trigonometry")?.title).toContain("Trigonometry");
    expect(headForPath("/pricing")?.title).toContain("Pricing");
  });

  it("SEO-NOTES-AND-LINKS-1 — every notes page is titled as NOTES, distinct from its topic hub", () => {
    const notes = sitemapPaths().filter((p) => p.startsWith("/notes/"));
    expect(notes.length, "no notes pages are advertised").toBe(allDesktopTopics().length);
    for (const path of notes) {
      const slug = path.slice("/notes/".length);
      const topic = allDesktopTopics().find((t) => t.slug === slug);
      const head = headForPath(path);
      expect(head, `${path} has no head`).not.toBeNull();
      // SEO-NOTES-LINK-2 — the title carries the NCERT file code. Checked independently of the
      // code under test: the chapter from NCERT_CHAPTER_PIN and the code rebuilt from subject +
      // chapter (pinnedFileCode), never from the writer's resolver.
      // NOTES-TITLE-NCERT-1 — "<chapter> [Class 10 ]Notes + [NCERT ]PDF (code) | LazyTopper".
      expect(head?.title.startsWith(`${topic?.name} `), `${path} title: ${head?.title}`).toBe(true);
      expect(head?.title.endsWith(` PDF (${pinnedFileCode(slug)}) | LazyTopper`), `${path} title: ${head?.title}`).toBe(true);
      expect((head?.title.length ?? 0) - " | LazyTopper".length, `${path} title over 60`).toBeLessThanOrEqual(60);
      // The description names the chapter number and code, rebuilt from the pin (not from the writer).
      // BING-FIX-1 — the lead (chapter number + code) is rebuilt from the pin, not from the writer.
      expect(head?.description.startsWith(
        `Read NCERT Class 10 ${topic?.subject} Ch ${NCERT_CHAPTER_PIN[slug]} (${pinnedFileCode(slug)}) online, then ` +
          `CBSE ${topic?.name} notes: `,
      ), `${path} description: ${head?.description}`).toBe(true);
      expect(head?.title, `${path} shares its topic hub's title`).not.toBe(
        headForPath(`/topic-hub/${slug}`)?.title,
      );
      const html = applyHead(SHELL, {
        path,
        url: canonicalFor(path, BASENAME),
        ...(head as { title: string; description: string }),
      });
      expect(html).toContain(
        `<link rel="canonical" href="https://www.lazytopper.com/notes/${slug}" />`,
      );
    }
    // CONTROL — an unknown chapter gets no invented head.
    expect(headForPath("/notes/does-not-exist")).toBeNull();
  });

  it("templateTitle / templateDescription read the shell's own values back", () => {
    expect(templateTitle(SHELL)).toBe("LazyTopper — CBSE Class 10 Prep That Finds Lost Marks");
    expect(templateDescription(SHELL)).toBe("Free CBSE Class 10 Maths &amp; Science prep.");
    expect(templateTitle("<head></head>")).toBe("");
    expect(templateDescription("<head></head>")).toBe("");
  });
});

/**
 * ROOT-URL-1 PR-2 (SEO-4, S2) — EVERY NOTES PAGE NAMES ITS NCERT CHAPTER.
 *
 * Two witnesses, so neither a writer bug nor a spec typo can pass:
 *   1. the note's own spec, `notes/specs/<slug>.json` `meta.chapter_no` + `meta.title`,
 *      read HERE independently of `ncertLabel` (the writer's reader);
 *   2. a pinned table of the NCERT 2026-27 chapter numbers (rationalised Class 10
 *      Mathematics and Science textbooks), which the spec must agree with.
 */
/** SEO-NOTES-LINK-2 — the NCERT file code rebuilt from the pin alone (jemh1NN Maths, jesc1NN Science). */
function pinnedFileCode(slug: string): string {
  const subject = allDesktopTopics().find((t) => t.slug === slug)?.subject;
  return `${subject === "Maths" ? "jemh1" : "jesc1"}${String(NCERT_CHAPTER_PIN[slug]).padStart(2, "0")}`;
}

const NCERT_CHAPTER_PIN: Readonly<Record<string, number>> = {
  "real-numbers": 1,
  polynomials: 2,
  "pair-of-linear-equations": 3,
  "quadratic-equations": 4,
  "arithmetic-progression": 5,
  triangles: 6,
  "coordinate-geometry": 7,
  trigonometry: 8,
  circles: 10,
  "areas-related-to-circles": 11,
  "surface-areas-and-volumes": 12,
  statistics: 13,
  probability: 14,
  "chemical-reactions-and-equations": 1,
  "acids-bases-and-salts": 2,
  "metals-and-non-metals": 3,
  "carbon-and-its-compounds": 4,
  "life-processes": 5,
  "control-and-coordination": 6,
  "how-do-organisms-reproduce": 7,
  heredity: 8,
  "light-reflection-and-refraction": 9,
  "human-eye-and-colourful-world": 10,
  electricity: 11,
  "magnetic-effects-of-electric-current": 12,
  "our-environment": 13,
};

describe("SEO-4 S2 — every notes page title and description names its NCERT chapter", () => {
  const notes = sitemapPaths().filter((p) => p.startsWith("/notes/"));

  it("names its subject on every run, green included", () => {
    // eslint-disable-next-line no-console
    console.log(`NOTES_NCERT_GUARD_SCOPE: notes=${notes.length} pinned=${Object.keys(NCERT_CHAPTER_PIN).length}`);
    expect(notes.length).toBe(26);
    expect(Object.keys(NCERT_CHAPTER_PIN).sort()).toEqual(notes.map((p) => p.slice(7)).sort());
  });

  it("each title carries the correct code and each description the correct NCERT Ch N (code), description ≤155", () => {
    for (const path of notes) {
      const slug = path.slice("/notes/".length);
      const spec = JSON.parse(readFileSync(join(NOTE_SPECS_DIR, `${slug}.json`), "utf8")) as {
        meta: { chapter_no: number; title: string };
      };
      expect(spec.meta.chapter_no, `${slug}: spec disagrees with the NCERT pin`).toBe(
        NCERT_CHAPTER_PIN[slug],
      );
      const head = headForPath(path);
      expect(head, `${path} has no head`).not.toBeNull();
      // NOTES-TITLE-NCERT-1 — the title names the code; the description names chapter + code.
      expect(head?.title.endsWith(`(${pinnedFileCode(slug)}) | LazyTopper`), `${path} title: ${head?.title}`).toBe(true);
      expect(
        head?.description.startsWith(`Read NCERT Class 10 `) &&
          head?.description.includes(` Ch ${NCERT_CHAPTER_PIN[slug]} (${pinnedFileCode(slug)}) online, `),
        `${path} desc: ${head?.description}`,
      ).toBe(true);

      const html = applyHead(SHELL, {
        path,
        url: canonicalFor(path, BASENAME),
        ...(head as { title: string; description: string }),
      });
      expect(titleOf(html), `${path} stamped title`).toBe(escapeText(head?.title ?? ""));
      expect(descriptionOf(html), `${path} stamped description`).toBe(escapeAttr(head?.description ?? ""));
      expect(
        renderedLength(descriptionOf(html) as string),
        `${path} description exceeds 155 rendered characters`,
      ).toBeLessThanOrEqual(155);
    }
  });

  it("CONTROL — a wrong chapter number is caught", () => {
    const head = headForPath("/notes/trigonometry");
    expect(head?.description.includes(" Ch 9 ")).toBe(false);
    expect(head?.description.startsWith("Read NCERT Class 10 Maths Ch 8 (jemh108) online, then CBSE Trigonometry notes")).toBe(true);
    expect(head?.title).toBe("Trigonometry Class 10 Notes + NCERT PDF (jemh108) | LazyTopper");
  });

  it("ncertLabel throws for a slug with no spec, rather than dropping the chapter", () => {
    expect(() => ncertLabel("does-not-exist")).toThrow(/no note spec/);
  });
});

/**
 * BING-FIX-1 (owner-approved 30 Nov 2026) — Bing Webmaster flagged "Meta descriptions too
 * short" on /topic-hub/{chemical-reactions-and-equations, trigonometry, heredity,
 * pair-of-linear-equations, areas-related-to-circles} and /notes/metals-and-non-metals. The
 * topic hubs carried the bare blurb (29–94 characters); the notes line ran 106–119. Every
 * topic-hub and notes description is now 120–155 rendered characters, and every claim in it
 * is checked against the COMMITTED prerender of that page, so the copy cannot promise a
 * section the page does not render.
 */
describe("BING-FIX-1 — topic-hub and notes descriptions are 120–155 characters and say only what the page has", () => {
  const ROOT = process.cwd(); // vitest runs with cwd = lazytopper/
  const topics = allDesktopTopics();
  const len = (v: string) => [...v].length;

  it("names its subject on every run", () => {
    // eslint-disable-next-line no-console
    console.log(`BING_FIX_SCOPE: topics=${topics.length} floor=${HEAD_DESCRIPTION_FLOOR} cap=155`);
    expect(topics.length).toBe(26);
    expect(HEAD_DESCRIPTION_FLOOR).toBe(120);
  });

  it.each(topics.map((t) => [t.slug]))("/topic-hub/%s and /notes/%s: 120–155, not the bare blurb, never \"free\"", (slug) => {
    const topic = topics.find((t) => t.slug === slug)!;
    for (const path of [`/topic-hub/${slug}`, `/notes/${slug}`]) {
      const d = headForPath(path)!.description;
      expect(len(d), `${path}: ${d}`).toBeGreaterThanOrEqual(120);
      expect(len(d), `${path}: ${d}`).toBeLessThanOrEqual(155);
      expect(d).not.toBe(topic.blurb);
      expect(d).not.toMatch(/\bfree\b/i);
      expect(d).toContain("CBSE");
      expect(d).toContain("Class 10");
      expect(d).toContain(topic.name);
    }
  });

  it.each(topics.map((t) => [t.slug]))("%s: every section the descriptions name is in the committed prerender", (slug) => {
    for (const variant of ["", "__desktop"]) {
      const hub = readFileSync(join(ROOT, "prerendered", variant, "topic-hub", `${slug}.html`), "utf8");
      // "board concepts with (their) marks" / "examiner's tips" / "notes" / "practice" / "worksheet" / "chapter test"
      for (const marker of ["Learn the ", "Examiner", "formulae · proofs", "Practise", "Worksheet", "Chapter test"]) {
        expect(hub, `${variant || "mobile"} /topic-hub/${slug} lacks "${marker}"`).toContain(marker);
      }
      const notes = readFileSync(join(ROOT, "prerendered", variant, "notes", `${slug}.html`), "utf8");
      // "what the board asks" / "formulae" / "competency-based questions"
      for (const marker of ["What the board actually asks", "Formulae", "Competency-based questions"]) {
        expect(notes, `${variant || "mobile"} /notes/${slug} lacks "${marker}"`).toContain(marker);
      }
    }
  });

  it("pins the six Bing-flagged pages verbatim", () => {
    const hubTail = "board concepts with their marks, examiner's tips, notes, practice, a worksheet and a chapter test.";
    expect(headForPath("/topic-hub/chemical-reactions-and-equations")!.description).toBe(
      `Chemical Reactions & Equations, CBSE Class 10 Science: ${hubTail}`,
    );
    expect(headForPath("/topic-hub/trigonometry")!.description).toBe(`Trigonometry, CBSE Class 10 Maths: ${hubTail}`);
    expect(headForPath("/topic-hub/heredity")!.description).toBe(`Heredity, CBSE Class 10 Science: ${hubTail}`);
    expect(headForPath("/topic-hub/pair-of-linear-equations")!.description).toBe(
      `Pair of Linear Equations, CBSE Class 10 Maths: ${hubTail}`,
    );
    expect(headForPath("/topic-hub/areas-related-to-circles")!.description).toBe(
      "Areas Related to Circles, CBSE Class 10 Maths: Area of sectors and segments. " +
        "Board concepts with marks, examiner's tips, practice and a chapter test.",
    );
    expect(headForPath("/notes/metals-and-non-metals")!.description).toBe(
      "Read NCERT Class 10 Science Ch 3 (jesc103) online, then CBSE Metals & Non-metals notes: " +
        "what the board asks, formulae and competency-based questions.",
    );
  });

  it("CONTROL — the ladder throws rather than ship a stub under the floor or a line over the cap", () => {
    const tiny = { slug: "x", name: "X", subject: "Maths", blurb: "Short." };
    expect(() => topicHubDescription(tiny)).toThrow(/under the 120 floor/);
    const huge = { slug: "y", name: "Y".repeat(80), subject: "Maths", blurb: "Short." };
    expect(() => topicHubDescription(huge)).toThrow(/155 cap/);
  });
});
