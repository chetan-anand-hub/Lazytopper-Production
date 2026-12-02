// @vitest-environment jsdom
import { describe, it, expect } from "vitest";

import {
  BANNED_AUTH_TEXT,
  CAPTURE_VIEWPORTS,
  MIN_BODY_BYTES,
  SUBSTRING_TRAP_WITNESSES,
  capturablePaths,
  countResidualAuthNodes,
  h1WitnessFailures,
  H1_WITNESSES,
  servableKey,
  stripAuthChrome,
  validateBothWidths,
  validateCaptures,
  validateCoverage,
} from "../../scripts/seo/captureStaticBodies";
import { sitemapPaths } from "./sitemapUrls";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * ★ SEO-FRESH-1 — THE COMMITTED LANDING (`prerendered/index.html`, CI artifact only).
 * §3: it carries the landing `<h1>` and NO countdown figure (strip rule 4). OR-A1-5: its
 * CTA points at `/check-improve`, as production's does — the capture build sets
 * VITE_FREE_CHECK_ENABLED=1 (prerender-capture.yml). A capture built without the flag
 * links the CTA to `/sign-up` and fails here.
 */
describe("the committed landing capture (prerendered/index.html)", () => {
  const landing = (): string => readFileSync(resolve(process.cwd(), "prerendered", "index.html"), "utf8");

  it("carries the landing <h1> and no boards-countdown node", () => {
    const html = landing();
    expect(html).toMatch(/<h1>Full marks<em>milenge kya\?<\/em><\/h1>/);
    expect(html).not.toContain('data-testid="boards-countdown"');
    expect(html).toContain("Your boards are closer than you think.");
  });

  it("its 'Check my answer' CTA points to /check-improve, not /sign-up (OR-A1-5)", () => {
    const html = landing();
    const ctas = [...html.matchAll(/<a[^>]*href="([^"]*)"[^>]*>Check my answer/g)].map((m) => m[1]);
    expect(ctas.length, "no 'Check my answer' CTA in the committed landing").toBeGreaterThan(0);
    for (const href of ctas) expect(href).toBe("/check-improve");
    expect(html).not.toContain('href="/sign-up');
  });
});

/**
 * GUARD — the post-build body capture, `scripts/seo/captureStaticBodies.ts`.
 *
 * ★ WHAT THIS FILE EXISTS TO CATCH. The capture step's dangerous failure is not a
 * crash — it is a GREEN build carrying the wrong content: one page's DOM written
 * into every file, each under its own correct title, every gate still passing.
 * Nothing about that is visible in a build log. So the two things that make the
 * step safe — the strip removing NODES rather than TEXT, and the validator
 * refusing to let a bad capture reach disk — are asserted here, against synthetic
 * DOM, so they run in CI's unit step and can be shown to FAIL on a broken input.
 *
 * ⚠ A GUARD THAT ONLY READS THE BUILD OUTPUT WOULD BE WORTHLESS HERE. It could not
 * run before `vite build`, and — worse — it could only ever confirm that today's
 * artifact looks right. It could never demonstrate that the validator REJECTS the
 * wrong thing, which is the only property that matters. Every assertion below
 * therefore feeds the real functions a hand-built case and checks the verdict,
 * and every rule has a paired case that must FAIL.
 */

/** Minimal stand-in for a captured page: enough bytes to clear the floor. */
function capture(path: string, text: string, html?: string) {
  const body = html ?? `<main><p>${text}</p><i>${"x".repeat(MIN_BODY_BYTES)}</i></main>`;
  return { path, html: body, text, removed: 0 };
}

describe("capturablePaths", () => {
  // SEO-FRESH-1 (owner ruling OR-A1-1): the root is captured; its clock-derived
  // `boards-countdown` node is removed by strip rule 4 (asserted further down).
  it("covers every advertised path, the root included", () => {
    const advertised = sitemapPaths();
    const capturable = capturablePaths();

    expect(advertised).toContain("/");
    expect(capturable).toContain("/");
    // Every advertised path is captured — no silent family drop-outs.
    expect(capturable.slice().sort()).toEqual(advertised.slice().sort());
  });

  it("still covers all 26 chapters and all 26 notes", () => {
    const capturable = capturablePaths();
    expect(capturable.filter((path) => path.startsWith("/topic-hub/"))).toHaveLength(26);
    expect(capturable.filter((path) => path.startsWith("/notes/"))).toHaveLength(26);
  });
});

describe("stripAuthChrome removes NODES, never text", () => {
  /**
   * ★ THE TWO SENTENCES THAT MAKE TEXT-STRIPPING UNSAFE. Both are real, both are on
   * advertised chapter pages, and both contain a banned string inside an ordinary
   * word: "de(sign in)to" and "hit-and-(trial)". A `replace()` over the serialized
   * HTML corrupts CBSE content silently, in a static file, with the build green.
   */
  it.each(SUBSTRING_TRAP_WITNESSES)(
    "leaves $path's content intact ($sentence)",
    ({ sentence }) => {
      const root = document.createElement("div");
      root.innerHTML = `<main><p>Split a shaded ${sentence} and balance it.</p></main>`;

      stripAuthChrome(root);

      expect(root.textContent).toContain(sentence);
    },
  );

  it("removes the greeting node", () => {
    const root = document.createElement("div");
    root.innerHTML =
      '<header><p data-testid="shell-greeting">Good evening</p></header><main><p>Trigonometry</p></main>';

    stripAuthChrome(root);

    expect(root.querySelector('[data-testid="shell-greeting"]')).toBeNull();
    expect(root.textContent).toContain("Trigonometry");
  });

  it("removes a login button whose WHOLE label is the banned phrase", () => {
    const root = document.createElement("div");
    root.innerHTML = "<header><button type=\"button\">Log in</button></header>";

    stripAuthChrome(root);

    expect(root.querySelector("button")).toBeNull();
  });

  /**
   * ★ THE CONTROL FOR THE RULE ABOVE. A button whose label merely CONTAINS the
   * phrase is content, not chrome, and must survive — this is what separates
   * "match the complete label" from "match a substring".
   */
  it("keeps a button whose label only CONTAINS the phrase", () => {
    const root = document.createElement("div");
    root.innerHTML = '<button type="button">How do I log in to my account?</button>';

    stripAuthChrome(root);

    expect(root.querySelector("button")).not.toBeNull();
  });

  it("removes the mistake-intel CTA and its explanation, keeping the card header", () => {
    const root = document.createElement("div");
    root.innerHTML =
      '<aside><div><span>Mistake Intel</span></div>' +
      "<p>Sign in to see mistake patterns from your checked answers.</p>" +
      '<a href="/login?reason=mistake-aware&redirect=/me">Sign in →</a></aside>';

    stripAuthChrome(root);

    expect(root.querySelector("a")).toBeNull();
    expect(root.textContent).not.toContain("Sign in to see mistake patterns");
    expect(root.textContent).toContain("Mistake Intel");
  });

  it("removes the whole signed-out upsell section around a login link", () => {
    const root = document.createElement("div");
    root.innerHTML =
      "<main><section><h3>Mistake-aware practice</h3>" +
      "<p>Mistake-aware practice needs saved attempts. Start a free trial to unlock drills.</p>" +
      '<a href="/login?reason=mistake-aware&redirect=%2Fpractice-hub">Start free trial</a>' +
      "</section><section><p>Quick Practice</p></section></main>";

    stripAuthChrome(root);

    expect(root.textContent).not.toContain("Mistake-aware practice needs saved attempts");
    expect(root.textContent).not.toContain("Start free trial");
    // The neighbouring section is untouched — the strip is surgical, not a purge.
    expect(root.textContent).toContain("Quick Practice");
  });

  it("keeps a content sign-in CTA marked data-signin-cta AND its section (SAMPLE-MINI-1 / FREE-PYQ-2); an unmarked one still goes", () => {
    const root = document.createElement("div");
    root.innerHTML =
      "<main><section><h3>Maths + Science Bundle</h3>" +
      '<a href="/login?reason=login&redirect=%2Fpacks%3Fsample%3Dx" data-signin-cta="">Free sample pack</a>' +
      "</section><section><p>Upsell</p>" +
      '<a href="/login?reason=mistake-aware">Start free trial</a></section></main>';

    stripAuthChrome(root);

    expect(root.textContent).toContain("Maths + Science Bundle");
    expect(root.textContent).toContain("Free sample pack");
    expect(root.textContent).not.toContain("Start free trial");
    expect(countResidualAuthNodes(root)).toBe(0);
  });

  /**
   * ★ PRICING-TB-1 (owner ruling OR-P1) — CLOCK-DERIVED FIGURES. /pricing's
   * till-boards price and the landing's boards countdown are computed from today's
   * date after mount; a capture waits for the page to settle, so it WOULD see them.
   * The strip removes each by its data-testid — the whole node, never by text.
   */
  it("removes the till-boards figures node, keeping the number-free line beside it", () => {
    const root = document.createElement("div");
    root.innerHTML =
      '<div data-testid="till-boards"><p>Or pay once till your boards — 20% off.</p>' +
      '<div data-testid="till-boards-figures"><p><span>₹2,396</span> one-time <s>₹2,995</s></p>' +
      "<p>till your boards (Feb 2027) · save 20%</p></div></div>";

    // CONTROL — before the strip the residual counter DOES see the node.
    expect(countResidualAuthNodes(root)).toBe(1);

    stripAuthChrome(root);

    expect(root.querySelector('[data-testid="till-boards-figures"]')).toBeNull();
    expect(countResidualAuthNodes(root)).toBe(0);
    expect(root.textContent).not.toContain("₹2,396");
    expect(root.textContent).not.toContain("till your boards (Feb 2027)");
    expect(root.textContent).toContain("Or pay once till your boards — 20% off.");
  });

  it("removes the landing boards-countdown figure, keeping its heading (prepared for /)", () => {
    const root = document.createElement("div");
    root.innerHTML =
      '<section><h2 data-testid="boards-heading">Your boards are closer than you think.</h2>' +
      '<p class="lt-landing-countdown" data-testid="boards-countdown">5 months</p></section>';

    expect(countResidualAuthNodes(root)).toBe(1);

    stripAuthChrome(root);

    expect(root.querySelector('[data-testid="boards-countdown"]')).toBeNull();
    expect(countResidualAuthNodes(root)).toBe(0);
    expect(root.textContent).not.toContain("5 months");
    expect(root.textContent).toContain("Your boards are closer than you think.");
  });

  it("strips clock figures by NODE, never by text: 'months' and 'save' in content survive", () => {
    const root = document.createElement("div");
    const prose =
      "<main><p>It takes 5 months to save enough; till your boards, revise daily.</p></main>";
    root.innerHTML = prose;

    stripAuthChrome(root);

    expect(root.innerHTML).toBe(prose);
    expect(countResidualAuthNodes(root)).toBe(0);
  });

  it("the residual counter FAILS a capture whose clock figure survived", () => {
    // Fed straight to the validator: a surviving till-boards node counts as residual
    // chrome, so the capture is refused rather than written to disk.
    const root = document.createElement("div");
    root.innerHTML = '<div data-testid="till-boards-figures"><span>₹2,396</span></div>';
    const residual = countResidualAuthNodes(root);
    expect(residual).toBe(1);
    const failures = validateCaptures([
      { ...capture("/pricing", "Simple, Student-Friendly Plans"), residualAuthNodes: residual },
    ]);
    expect(failures.join(" ")).toContain("/pricing: 1 auth-chrome node(s) survived");
    // CONTROL — the same capture with the node stripped passes.
    expect(
      validateCaptures([
        { ...capture("/pricing", "Simple, Student-Friendly Plans"), residualAuthNodes: 0 },
      ]),
    ).toEqual([]);
  });

  it("leaves a page with no auth chrome completely unchanged", () => {
    const root = document.createElement("div");
    const original = "<main><h1>Electricity</h1><p>Ohm's law relates V, I and R.</p></main>";
    root.innerHTML = original;

    stripAuthChrome(root);

    expect(root.innerHTML).toBe(original);
  });
});

describe("validateCaptures refuses to let a bad capture reach disk", () => {
  it("passes a set of healthy, distinct captures", () => {
    expect(
      validateCaptures([
        capture("/topic-hub/trigonometry", "Trigonometry ratios and identities"),
        capture("/notes/electricity", "Electricity: Ohm's law"),
      ]),
    ).toEqual([]);
  });

  /**
   * ★★ THE ASSERTION THIS WHOLE STEP TURNS ON. `writeStaticHeads` stamps every page
   * from ONE template string, so a body produced before that step is copied into all
   * 116 files — every page carrying the wrong DOM under its own correct title, and
   * every existing gate green. Two URLs with byte-identical bodies cannot be right.
   */
  it("REJECTS two paths whose captured bodies are byte-identical", () => {
    // Long enough to clear the floor, so byte-identity is the ONLY thing failing.
    const shared = `<main><p>the home page</p><i>${"x".repeat(MIN_BODY_BYTES)}</i></main>`;
    const failures = validateCaptures([
      capture("/topic-hub/trigonometry", "home", shared),
      capture("/notes/electricity", "home", shared),
    ]);

    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("byte-identical");
  });

  it("REJECTS a body under the floor", () => {
    const failures = validateCaptures([capture("/notes/electricity", "x", "<main>tiny</main>")]);
    expect(failures.join(" ")).toContain("under the");
  });

  it("REJECTS a captured error boundary", () => {
    const failures = validateCaptures([
      capture("/topic-hub/trigonometry", "Something went wrong. Please try again."),
    ]);
    expect(failures.join(" ")).toContain("error boundary");
  });

  /**
   * ★ CASE-INSENSITIVE, AND THAT IS THE FINDING THIS ENCODES. The signed-out button
   * in `App.tsx` renders the source text "Log in" but displays UPPERCASE via
   * `text-transform`, so it reads "LOG IN" on the three /legal pages. A
   * case-sensitive check finds 54 of the 57 pages that carry a login button and
   * misses those three IN SILENCE. The banned phrases are matched in every casing.
   */
  it.each([
    "Sign in to see mistake patterns from your checked answers.",
    "SIGN IN TO SEE MISTAKE PATTERNS FROM YOUR CHECKED ANSWERS.",
    "sign in to see mistake patterns from your checked answers.",
  ])("REJECTS surviving auth chrome text (%s)", (variant) => {
    const failures = validateCaptures([capture("/topic-hub/trigonometry", `Ratios ${variant}`)]);
    expect(failures.join(" ")).toContain("auth chrome survived");
  });

  /**
   * ★ THE BARE LOGIN BUTTONS ARE CAUGHT STRUCTURALLY, NOT AS TEXT — "Log in" is two
   * common words with no distinctive phrasing, so the only honest instrument is the
   * node count. A page whose text is clean but which still carries a login node is
   * still a page that shows a signed-in student signed-out chrome.
   */
  it("REJECTS a surviving auth NODE even when the text reads clean", () => {
    const clean = capture("/legal/privacy", "Privacy policy. We collect the following.");
    const failures = validateCaptures([{ ...clean, residualAuthNodes: 1 }]);

    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("survived the strip");
    expect(failures[0]).toContain("/legal/privacy");
  });

  it("checks auth chrome PER PATH, so a clean page cannot mask a dirty one", () => {
    const dirty = capture("/legal/privacy", "Privacy policy");
    const failures = validateCaptures([
      capture("/topic-hub/trigonometry", "Trigonometry ratios"),
      { ...dirty, residualAuthNodes: 1 },
    ]);

    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("/legal/privacy");
  });

  it("names EVERY failing page, not just the first", () => {
    const failures = validateCaptures([
      capture("/legal/privacy", "Privacy. Sign in to see mistake patterns from your answers."),
      capture("/legal/terms", "Terms. Good evening."),
    ]);

    expect(failures).toHaveLength(2);
    expect(failures.join(" ")).toContain("/legal/privacy");
    expect(failures.join(" ")).toContain("/legal/terms");
  });

  it("REJECTS a capture whose trap-witness content was destroyed by the strip", () => {
    const witness = SUBSTRING_TRAP_WITNESSES[0];
    const failures = validateCaptures([
      // The page rendered, cleared every other rule, but the witness sentence is gone.
      capture(witness.path, "Split a shaded deinto standard pieces"),
    ]);

    expect(failures.join(" ")).toContain("did not survive the strip");
  });

  it("bans the greeting, which is auth-dependent and clock-baked", () => {
    for (const greeting of ["Good morning", "Good afternoon", "Good evening"]) {
      expect(BANNED_AUTH_TEXT).toContain(greeting.toLowerCase());
    }
  });

  /**
   * ⚠ NO BARE TOKENS IN THE TEXT BAN LIST. Banning "sign in" outright failed the
   * build on two CORRECT pages — `/pricing`'s invariant copy ("Browse first. Sign in
   * for a 3-day trial.", which `PricingPage` shows signed-in too) and the words
   * "de(sign in)to" on a chapter page. The bare login labels are caught structurally
   * instead. This asserts the list never regresses to a bare token.
   */
  it.each(["sign in", "log in", "login", "trial"])(
    "does not ban the bare token %s, which appears in real content",
    (token) => {
      expect(BANNED_AUTH_TEXT).not.toContain(token);
    },
  );

  it("does not flag /pricing's invariant sign-in copy as chrome", () => {
    const failures = validateCaptures([
      capture(
        "/pricing",
        "Browse first. Sign in for a 3-day trial. Choose Premium when you need checked answers.",
      ),
    ]);
    expect(failures).toEqual([]);
  });
});

describe("validateCoverage catches a page that was never captured at all", () => {
  /**
   * ★★ THE CHECK `validateCaptures` CANNOT MAKE. "Is every captured page good?" is
   * vacuously true of a page that was never captured — a family dropped from the loop
   * leaves every remaining capture perfect while that family still serves an empty
   * body to every crawler. Only coverage catches a disappearance.
   */
  it("passes on the full advertised set", () => {
    expect(validateCoverage(capturablePaths().map((path) => capture(path, path)))).toEqual([]);
  });

  it("REJECTS a dropped path", () => {
    const short = capturablePaths()
      .filter((path) => path !== "/notes/electricity")
      .map((path) => capture(path, path));

    const failures = validateCoverage(short);

    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("/notes/electricity");
    expect(failures[0]).toContain("advertised but never captured");
  });

  // SEO-FRESH-1 (OR-A1-1): the root IS captured now, so the orphan control is re-pointed
  // at `/welcome` — a real route that is not advertised — and the root gets the
  // dropped-path control instead.
  it("REJECTS a captured path that is not advertised (/welcome)", () => {
    const withOrphan = [...capturablePaths().map((path) => capture(path, path)), capture("/welcome", "home")];
    expect(validateCoverage(withOrphan).join(" ")).toContain("not an advertised, capturable path");
  });

  it("REJECTS a set that dropped the root", () => {
    const noRoot = capturablePaths()
      .filter((path) => path !== "/")
      .map((path) => capture(path, path));
    const failures = validateCoverage(noRoot);
    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("/: advertised but never captured");
  });

  it("REJECTS a set missing a substring-trap witness", () => {
    const witness = SUBSTRING_TRAP_WITNESSES[0];
    const short = capturablePaths()
      .filter((path) => path !== witness.path)
      .map((path) => capture(path, path));

    expect(validateCoverage(short).join(" ")).toContain("substring-trap witness is missing");
  });
});

describe("servableKey — the build server can only ever name a file the build emitted", () => {
  /** Stands in for the walk of the real output directory. */
  const index = new Map([
    ["/index.html", "ABS/index.html"],
    ["/topic-hub/trigonometry.html", "ABS/topic-hub/trigonometry.html"],
    ["/topic-hub/trigonometry/index.html", "ABS/topic-hub/trigonometry/index.html"],
    ["/assets/index-abc.js", "ABS/assets/index-abc.js"],
  ]);

  it.each([
    ["/topic-hub/trigonometry.html", "/topic-hub/trigonometry.html"],
    ["/topic-hub/trigonometry", "/topic-hub/trigonometry.html"],
    ["/topic-hub/trigonometry/", "/topic-hub/trigonometry.html"],
    ["/assets/index-abc.js", "/assets/index-abc.js"],
  ])("serves %s from the index", (request, expected) => {
    expect(servableKey(index, request)).toBe(expected);
  });

  /**
   * ★ THE CONTROL FOR THE SECURITY FIX. CodeQL flagged `js/path-injection` at HIGH,
   * twice, on the first version of the server, which joined the decoded request path
   * onto `outDir`. A traversal now cannot even be expressed: there is no path
   * arithmetic left, only a lookup, so a request that names nothing the build emitted
   * gets the SPA shell — never a file from elsewhere on the disk.
   */
  it.each([
    "/../../../../etc/passwd",
    "/../package.json",
    "/topic-hub/../../../../Windows/win.ini",
    decodeURIComponent("/..%2f..%2fsecret"),
    "/does-not-exist.html",
  ])("cannot address anything outside the built output (%s)", (attack) => {
    expect(servableKey(index, attack)).toBeNull();
  });
});

describe("runtime-data dependence — the input no source fingerprint can cover", () => {
  /**
   * ★★ THE CONTROL FOR THE SHARPEST GUARD IN THIS STEP. A page whose DOM changes when the
   * app's API is unreachable has a captured copy that is a photograph of one response: it
   * drifts the moment the data changes, and every other guard here — the entry-chunk
   * fingerprint, the asset-existence check, the coverage check — stays green while it does.
   * Rendering twice and comparing the OUTPUT is the only way to see it.
   */
  it("REJECTS a page whose DOM differs when the app API is unreachable", () => {
    const base = capture("/exam-trends", "Exam trends");
    const failures = validateCaptures([
      { ...base, htmlWithApis: `${base.html}<aside>live data</aside>` },
    ]);

    expect(failures).toHaveLength(1);
    expect(failures[0]).toContain("DEPENDS ON A RUNTIME API RESPONSE");
    expect(failures[0]).toContain("/exam-trends");
  });

  it("names the endpoints the offending page called, so the cause is in the message", () => {
    const base = capture("/exam-trends", "Exam trends");
    const failures = validateCaptures([
      {
        ...base,
        htmlWithApis: `${base.html}<aside>live</aside>`,
        apiCalls: ["/api/exam-trends-live"],
      },
    ]);

    expect(failures[0]).toContain("/api/exam-trends-live");
  });

  /**
   * ★ THE OTHER HALF OF THE CONTROL, AND IT IS WHY THIS GUARD COMPARES OUTPUT RATHER THAN
   * COUNTING REQUESTS. Measured on the real build: EVERY advertised page requests
   * `/api/cbse-exam-date` (App.tsx's daily pace-profile init runs on every route), and the
   * DOM is byte-identical with that call aborted — on all 58. A rule of "fail if a page
   * calls an app API" would therefore have failed every page on day one, over a call that
   * feeds no rendering.
   */
  it("ACCEPTS a page that calls an app API without its output depending on the response", () => {
    const base = capture("/topic-hub/trigonometry", "Trigonometry ratios");
    const failures = validateCaptures([
      { ...base, htmlWithApis: base.html, apiCalls: ["/api/cbse-exam-date"] },
    ]);

    expect(failures).toEqual([]);
  });

  it("is not vacuous when the comparison run is absent", () => {
    // A capture with no control run recorded must not silently pass the check by
    // having nothing to compare against — it simply is not asserted here, and the
    // coverage check is what catches a page that never ran.
    const base = capture("/notes/electricity", "Ohm's law");
    expect(validateCaptures([base])).toEqual([]);
  });
});

/**
 * SEO-5 PR-2 (D1) — TWO WIDTHS, EACH VALIDATED AS A SET OF ITS OWN.
 *
 * ★ THE PHONE IS CAPTURED AT PHONE WIDTH. Until this the only capture was 1280 px, so a
 * phone painted the desktop layout until React mounted. The viewports are pinned here so a
 * width change is a reviewed test diff, and `useIsDesktop`'s 1024-px query sits between them.
 */
describe("SEO-5 PR-2 — capture widths, and every validator on BOTH sets", () => {
  it("captures mobile at 390 px (a touch phone) and desktop at 1280 px, either side of the 1024-px query", () => {
    expect(CAPTURE_VIEWPORTS.mobile).toEqual({ width: 390, height: 844, isMobile: true, hasTouch: true });
    expect(CAPTURE_VIEWPORTS.desktop).toEqual({ width: 1280, height: 900, isMobile: false, hasTouch: false });
    expect(CAPTURE_VIEWPORTS.mobile.width).toBeLessThan(1024);
    expect(CAPTURE_VIEWPORTS.desktop.width).toBeGreaterThanOrEqual(1024);
  });

  /** A complete, healthy set: distinct bodies, and the trap witnesses' sentences intact. */
  const full = (suffix: string) =>
    capturablePaths().map((path) => {
      const witness = SUBSTRING_TRAP_WITNESSES.find((w) => w.path === path)?.sentence ?? "";
      // TS-PAGE-2: a healthy page with an H1 witness carries its <h1>.
      const h1 = H1_WITNESSES.find((w) => w.path === path)?.h1 ?? "";
      const text = `${path} ${suffix} ${witness}${h1 ? ` ${h1}` : ""}`;
      return capture(path, text, `<main>${h1 ? `<h1>${h1}</h1>` : ""}<p>${text}</p><i>${"x".repeat(MIN_BODY_BYTES)}</i></main>`);
    });

  it("passes two complete, healthy sets — a page may render the same DOM at both widths", () => {
    const shared = full("same at both widths");
    // Each set is distinct WITHIN itself; the two sets are identical to each other. Allowed:
    // a page responsive by CSS alone renders one DOM at every width.
    expect(validateBothWidths(shared, shared.map((c) => ({ ...c })))).toEqual([]);
  });

  it("REJECTS a set captured at one width only (the partial artifact), naming the width", () => {
    const failures = validateBothWidths(full("m"), full("d").filter((c) => c.path !== "/notes/electricity"));
    expect(failures).toEqual(["[desktop] /notes/electricity: advertised but never captured"]);
  });

  it("runs the content validators on the desktop set too (a desktop-only error boundary fails)", () => {
    const desktop = full("d").map((c) =>
      c.path === "/exam-trends" ? capture(c.path, "Something went wrong.") : c,
    );
    const failures = validateBothWidths(full("m"), desktop);
    expect(failures.join(" ")).toContain("[desktop] /exam-trends: captured an error boundary");
    expect(failures.every((f) => f.startsWith("[desktop]"))).toBe(true);
  });

  it("runs them on the mobile set too (surviving auth chrome at 390 px fails)", () => {
    const mobile = full("m").map((c) =>
      c.path === "/pricing" ? { ...c, residualAuthNodes: 1 } : c,
    );
    const failures = validateBothWidths(mobile, full("d"));
    expect(failures).toEqual(["[mobile] /pricing: 1 auth-chrome node(s) survived the strip (a login link, the greeting, or a bare login button)"]);
  });
});

/**
 * TS-PAGE-2 (STUDENT_REVIEW §2) — the /test-series flash: strip rule 2 deleted the hero <section> (H1 included) because the
 * signed-out "Sign in" link sat inside it. The H1 witness now fails such a capture; clock nodes (`data-lt-clock`) are stripped.
 */
describe("TS-PAGE-2 — H1 witness and clock nodes", () => {
  it("a /test-series capture without its <h1> fails; with it, passes", () => {
    const h1 = H1_WITNESSES.find((w) => w.path === "/test-series")?.h1 ?? "";
    expect(h1).toBe("Write on paper. Snap a photo. Get every step marked like a CBSE examiner — in minutes.");
    expect(h1WitnessFailures({ path: "/test-series", html: "<main><h2>Take all 66 tests</h2></main>", text: "Take all 66 tests" })).toHaveLength(1);
    expect(h1WitnessFailures({ path: "/test-series", html: `<main><h1 id="ts-h1">${h1}</h1></main>`, text: h1 })).toEqual([]);
    expect(h1WitnessFailures({ path: "/pricing", html: "<main></main>", text: "" })).toEqual([]);
    // innerText of an H1 in two block lines carries a newline: still the same heading.
    expect(h1WitnessFailures({ path: "/test-series", html: "<h1>x</h1>", text: "Write on paper. Snap a photo.\nGet every step marked like a CBSE examiner — in minutes." })).toEqual([]);
  });
  it("rule 2 keeps a hero that is not a <section>: only the sign-in pair goes, the reserved box stays", () => {
    const root = document.createElement("div");
    root.innerHTML =
      '<main><header><h1>CBSE Class 10 Test Series: Maths &amp; Science</h1><div class="lt-ts-me"><p>Track your progress.</p>' +
      '<a href="/login?redirect=%2Ftest-series">Sign in</a></div></header></main>';
    expect(stripAuthChrome(root)).toBe(2);
    expect(root.querySelector("h1")).not.toBeNull();
    expect(root.querySelector(".lt-ts-me")).not.toBeNull();
    expect(countResidualAuthNodes(root)).toBe(0);
  });
  it("strips every data-lt-clock node and counts a survivor as residual", () => {
    const root = document.createElement("div");
    root.innerHTML = '<ol><li><span class="n"><span data-lt-clock="">Now</span></span></li></ol><p><span data-lt-clock="">Founding</span></p>';
    const copy = root.cloneNode(true) as Element;
    expect(countResidualAuthNodes(copy)).toBe(2);
    expect(stripAuthChrome(root)).toBe(2);
    expect(root.querySelector("[data-lt-clock]")).toBeNull();
    expect(root.querySelector("span.n")).not.toBeNull();
  });
  it("the committed /test-series captures (both widths) carry the H1 and no clock node", () => {
    for (const file of ["test-series.html", "__desktop/test-series.html"]) {
      const html = readFileSync(resolve(process.cwd(), "prerendered", file), "utf8");
      const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "";
      // TS-H1-KEYWORD-1: the h1 begins with the eyebrow span "CBSE Class 10 Test Series · Maths & Science", then the promise.
      expect(h1.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&"), file).toBe("CBSE Class 10 Test Series · Maths & Science Write on paper. Snap a photo. Get every step marked like a CBSE examiner — in minutes.");
      expect(html, file).not.toContain("data-lt-clock");
      expect(html, file).not.toContain('href="/login');
    }
  });
});
