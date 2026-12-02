/**
 * CAPTURE THE RENDERED BODY INTO EVERY ADVERTISED SHELL — so a crawler that does
 * not run JavaScript can read the page.
 *
 * ★ WHY THIS EXISTS. No major AI crawler executes JS. GPTBot, ClaudeBot,
 * PerplexityBot and OAI-SearchBot fetch raw HTML and stop, and every advertised
 * LazyTopper URL serves a body of `<div id="root"></div>`. Google renders and has
 * indexed the chapter pages; nobody else can read the site at all. This step
 * renders each advertised page in a real browser and writes the resulting DOM
 * into the emitted shell, so the content is in the HTML itself.
 *
 * ⚠ THIS STEP MUST RUN **AFTER** `writeStaticHeads`, AND THAT ORDER IS LOAD-BEARING.
 * `writeStaticHeads` reads the built shell ONCE and stamps every advertised page
 * from that one string. A body written into the template BEFORE that step is
 * therefore copied into all 116 files — every page carrying the home page's DOM
 * under its own correct title, which is a GREEN build with wrong content. Running
 * last is what makes each page's body its own. `PAIRWISE-DISTINCT` below is the
 * assertion that keeps it that way rather than trusting the order.
 *
 * ★ THE ROOT IS CAPTURED — owner ruling OR-A1-1 (SEO-FRESH-1, 2026-09-27), which
 * supersedes the 2026-09-16 exclusion. `RootEntry` (`src/App.tsx`) serves `Welcome`
 * to a signed-out visitor and `DesktopHome` to a signed-in one, so a signed-in student
 * loading `/app/` sees the landing body until React mounts; the owner accepted that
 * for the landing's `<h1>` reaching crawlers. What was NOT acceptable — the root's file
 * doubling as the SPA fallback for every other `/app/*` URL — is closed by
 * `applyPrerendered.ts` writing a clean `__shell.html` that `vercel.json`'s catch-all
 * now targets. `RootEntry` renders `Welcome` signed-out at EVERY width, so both captures
 * of the root carry the landing.
 *
 * ★ TWO WIDTHS — SEO-5 PR-2 (D1, owner ruling 2026-10-04). Every advertised page is captured
 * at 390 px (MOBILE — the default file at the page's own path) AND at 1280 px (DESKTOP — the
 * variant under `/__desktop/`, served to desktop clients by `middleware.ts`). Until this, the
 * only capture was 1280 px, so a phone painted the desktop layout until React mounted. Every
 * validator below runs on BOTH sets, each as a set of its own: coverage, the strip, the
 * floor, the error-boundary and auth bans, the data-dependence control, pairwise-distinct and
 * the substring-trap witnesses. A page whose two widths render the same DOM is allowed (a
 * page responsive by CSS alone does exactly that); two PATHS sharing a body within one width
 * is not.
 *
 * ★ AUTH-DEPENDENT CHROME IS REMOVED AS **DOM NODES**, NEVER AS TEXT, and that
 * distinction is not stylistic — it is the difference between a correct page and
 * silently corrupted CBSE content. Two advertised pages contain the target strings
 * INSIDE ORDINARY WORDS:
 *
 *   /topic-hub/areas-related-to-circles  "Split a shaded de(sign in)to standard pieces"
 *   /notes/chemical-reactions-and-equations  "Balance by the hit-and-(trial) method"
 *
 * A `replace("sign in")` / `replace("trial")` over the serialized HTML would mangle
 * both, in a static file, with every gate still green. So every strip below either
 * selects structurally (an `href`, a `data-testid`) or matches a node's COMPLETE
 * normalized text — never a substring of running prose. `SUBSTRING_TRAP_WITNESSES`
 * asserts both sentences survive the strip intact.
 *
 * ⚠ THE COMPONENTS ARE NOT MODIFIED TO MAKE THIS WORK. Everything under `src/` stays
 * byte-identical; the stripping happens on the captured DOM. React re-renders the
 * real chrome on boot for whoever the visitor actually is, so nobody is ever shown
 * a state that is false for them.
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { join, resolve, extname, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { AddressInfo } from "node:net";
import { chromium, type Browser, type Page } from "@playwright/test";
import { sitemapPaths } from "../../src/config/sitemapUrls";
import {
  DESKTOP_PREFIX,
  SPA_SHELL as SPA_SHELL_FILE,
  desktopFragmentPathFor,
  entryScriptOf,
  fragmentPathFor,
  resolveRouteChunk,
  staticImportClosure,
} from "./applyPrerendered";
import {
  PAINT_ATTR,
  PAINT_DIR,
  PAINT_PATHS,
  PAINT_ROUTE_KINDS,
  LOGIN_PATH,
  type LoginPaintDecision,
  type PaintKind,
  type PaintVariant,
  PAINT_RECORD,
  type PaintRecord,
  clockWindowAt,
  loginPaintApplySource,
  paintFragmentPathFor,
  loginPaintConfig,
  loginPaintDecisionSource,
  markTopLevel,
  withoutEmailCodeSlot,
} from "./loginPaint";
import {
  CHECK_IMPROVE_PATH,
  CHECK_IMPROVE_ROUTE_MODULE,
  CI_DEMO_PLACEHOLDER_HTML,
  buildCheckImprovePaintPage,
  firstCardProblems,
  withNeutralGreeting,
  checkImprovePaintConfig,
  checkImprovePaintDecisionSource,
  composeRouteShell,
  withoutRouteTemplates,
} from "./checkImprovePaint";

const LAZYTOPPER_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * Where the captured artifact is written, and then COMMITTED.
 *
 * Deliberately not the build output: root `.gitignore` carries a bare `dist`, which
 * matches `artifacts/lazytopper-app/dist/public/**`, so the emitted directory
 * cannot be committed at all. And deliberately not `public/`: `writeStaticHeads`
 * stamps all 116 files AFTER vite copies `public/`, so anything staged there is
 * silently overwritten.
 */
export const PRERENDERED_DIR = resolve(LAZYTOPPER_ROOT, "prerendered");

/**
 * The entry chunk this build produced, as `assets/index-XXXXXXXX.js`.
 *
 * ★ THIS IS THE STALENESS FINGERPRINT. Vite content-hashes the filename, and the entry
 * chunk embeds the hashed filenames of its lazy children (76 of them in the current
 * build), so a change anywhere in the render graph — a note spec, the question bank, a
 * component — renames a child, changes the entry's bytes, and moves this name.
 */
export function entryChunkOf(outDir: string): string {
  const shell = readFileSync(join(outDir, "index.html"), "utf8");
  const match = shell.match(/<script[^>]+src="[^"]*\/(assets\/[^"]+\.js)"/);
  if (!match) {
    throw new Error(
      `captureStaticBodies: no entry script found in ${join(outDir, "index.html")} — ` +
        `cannot record a staleness fingerprint for the artifact.`,
    );
  }
  return match[1];
}

/** The mount point in the built shell, replaced with the captured DOM. */
const EMPTY_ROOT = '<div id="root"></div>';

/** The two widths every advertised page is captured at (SEO-5 PR-2, D1). */
export type CaptureVariant = "mobile" | "desktop";

/**
 * ★ 390 IS A PHONE, 1280 IS A LAPTOP — and `useIsDesktop`'s 1024-px query sits between them,
 * so each capture renders the chrome its own device class gets (MobileSelfChrome + BottomNav
 * on the phone; DesktopShell on the laptop). The mobile context is a touch device with
 * `isMobile`, so `(pointer: coarse)` and the meta viewport behave as on a phone.
 */
export const CAPTURE_VIEWPORTS: Readonly<
  Record<CaptureVariant, { width: number; height: number; isMobile: boolean; hasTouch: boolean }>
> = {
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true },
  desktop: { width: 1280, height: 900, isMobile: false, hasTouch: false },
};

/**
 * Minimum captured body size, in bytes of serialized HTML.
 *
 * ★ CHOSEN FROM MEASUREMENT, NOT TASTE. Across all 58 advertised non-root paths the
 * smallest real body measured 8,221 bytes (`/legal/refund`); the median is ~29 kB.
 * A page that rendered nothing, or rendered an error boundary, produces a few
 * hundred bytes. 4,000 sits far below every real page and far above every failure,
 * so it catches an empty render without going red the first time a legal page is
 * shortened. It is a FLOOR, not a target: the per-path assertions below are what
 * actually prove each body is the right one.
 */
export const MIN_BODY_BYTES = 4000;

/** Rendered-text length required before a page counts as "has content". */
const MIN_BODY_TEXT = 200;

/** Substrings that mean React fell over instead of rendering. */
const ERROR_BOUNDARY_MARKERS = [
  "something went wrong",
  "failed to load",
  "error boundary",
  "unexpected error",
];

/**
 * ★ THE AUTH-CHROME BAN LIST — checked CASE-INSENSITIVELY, PER PATH.
 *
 * ⚠ CASE-INSENSITIVITY IS NOT DEFENSIVE PROGRAMMING HERE, IT IS THE WHOLE POINT.
 * The signed-out button in `App.tsx` renders the source text "Log in" but is
 * displayed UPPERCASE by a `text-transform: uppercase` style, so it reads "LOG IN"
 * on the three `/legal/*` pages. A case-sensitive grep for "Log in" returns 54 of
 * the 57 pages that carry a login button and misses those three IN SILENCE — a
 * hand-written list failing quietly, which is exactly what this list exists to
 * prevent. Per-path, never in aggregate: an aggregate count of zero can hide a
 * page that was skipped entirely.
 *
 * ⚠⚠ AND EVERY ENTRY IS A DISTINCTIVE, COMPLETE PHRASE — NEVER A BARE TOKEN LIKE
 * "sign in". An earlier draft of this list banned the bare phrase and FAILED THE
 * BUILD on two pages, both of them correct:
 *
 *   /pricing                             "Browse first. Sign in for a 3-day trial."
 *                                        — invariant copy. `PricingPage` never calls
 *                                        `useAuth`; a signed-in student reads exactly
 *                                        this. It is content, not chrome.
 *   /topic-hub/areas-related-to-circles  "Split a shaded de(sign in)to standard pieces"
 *                                        — the banned token INSIDE AN ORDINARY WORD.
 *
 * So the bare login labels are NOT matched as text at all. They have no distinctive
 * phrasing to match on, so they are caught STRUCTURALLY instead — see
 * `countResidualAuthNodes`, which asserts that zero login-targeting nodes survive.
 * Text bans here; node bans there; neither pretends to do the other's job.
 */
export const BANNED_AUTH_TEXT: readonly string[] = [
  "sign in to see mistake patterns",
  "sign in →",
  "mistake-aware practice needs saved attempts",
  "start free trial",
  "good morning",
  "good afternoon",
  "good evening",
];

/**
 * Content that MUST survive the strip, proving it removed chrome and not prose.
 * Both sentences contain a banned string inside an ordinary word.
 */
export const SUBSTRING_TRAP_WITNESSES: ReadonlyArray<{ path: string; sentence: string }> = [
  {
    path: "/topic-hub/areas-related-to-circles",
    sentence: "design into standard pieces",
  },
  {
    path: "/notes/chemical-reactions-and-equations",
    sentence: "hit-and-trial",
  },
];

/**
 * TS-PAGE-2 (STUDENT_REVIEW §2, root cause 1) — pages whose static body MUST keep its <h1>. /test-series lost its whole hero
 * (H1 included) to strip rule 2 because its sign-in link sat inside the hero <section>; nothing failed. Now it would.
 */
export const H1_WITNESSES: ReadonlyArray<{ path: string; h1: string }> = [
  { path: "/test-series", h1: "Write on paper. Snap a photo. Get every step marked like a CBSE examiner — in minutes." },
];

/** The <h1> witness failures for one capture (pure; the guard test drives it). */
export function h1WitnessFailures(capture: { path: string; html: string; text: string }): string[] {
  const witness = H1_WITNESSES.find((w) => w.path === capture.path);
  if (!witness) return [];
  // `text` is innerText: an H1 set in two block lines reads "…Series:\nMaths…", so whitespace is normalised first.
  if (!/<h1[\s>]/i.test(capture.html) || !capture.text.replace(/\s+/g, " ").includes(witness.h1)) {
    return [`${capture.path}: the static body has no <h1> "${witness.h1}" — the strip removed the page's hero`];
  }
  return [];
}

const MIME: Readonly<Record<string, string>> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
};

/** `build.outDir` from vite.config — the same upstream source `writeStaticHeads` reads. */
async function resolveOutDir(): Promise<string> {
  const override = process.argv.find((arg) => arg.startsWith("--out="));
  if (override) return resolve(LAZYTOPPER_ROOT, override.slice("--out=".length));

  // ⚠ SAME TRAP AS `writeStaticHeads`, AND IT CAUGHT THIS SCRIPT TOO. `vite build`
  // sets `NODE_ENV=production` INSIDE ITS OWN PROCESS, and `vite.config.ts` branches
  // `build.outDir` on exactly that: production writes to
  // `artifacts/lazytopper-app/dist/public`, anything else to `dist`. This is a
  // SEPARATE process in the build chain, where NODE_ENV is whatever the shell had —
  // unset, in CI and on a dev box. Without this line the script resolves `dist`, finds
  // no shell there, and FAILS THE BUILD while the real output sits untouched in
  // `artifacts/...`. Not hypothetical: it is what the first wired run of this script
  // did, a few lines below where `writeStaticHeads` records the identical scar.
  // Mirroring what `vite build` does is what makes the two agree by construction
  // rather than by both happening to see the same environment.
  process.env.NODE_ENV = process.env.NODE_ENV || "production";

  const viteConfig = (await import("../../vite.config")).default;
  const outDir = (viteConfig as { build?: { outDir?: string } }).build?.outDir;
  if (typeof outDir !== "string" || outDir.length === 0) {
    throw new Error("captureStaticBodies: vite.config.ts declares no build.outDir");
  }
  return resolve(LAZYTOPPER_ROOT, outDir);
}

/** `/` -> `` (a based `/x/` -> `/x`), matching how `main.tsx` feeds `<BrowserRouter basename>`. */
async function resolveBasename(): Promise<string> {
  const viteConfig = (await import("../../vite.config")).default;
  const base = (viteConfig as { base?: string }).base;
  if (typeof base !== "string" || base.length === 0) {
    throw new Error("captureStaticBodies: vite.config.ts declares no base");
  }
  return base.endsWith("/") ? base.slice(0, -1) : base;
}

/**
 * Index every file the build actually emitted: servable URL path -> absolute path.
 *
 * ★ THIS IS WHAT MAKES THE SERVER SAFE, AND IT IS A STRUCTURE, NOT A CHECK. The
 * first version joined the decoded request path onto `outDir` and asked whether the
 * result was still inside it. That is answerable, but it keeps untrusted input
 * flowing into a filesystem API and asks a guard to catch it — CodeQL flagged
 * `js/path-injection` at HIGH on it twice, and kept flagging it after a
 * resolve-and-confine fix, because `startsWith` is not a sanitizer it recognises.
 * Arguing with the analyser would have been the wrong move anyway: the real
 * improvement is that a request path is now only ever a KEY LOOKUP in a map built by
 * walking the output directory. Nothing from the request ever reaches `readFileSync`;
 * the values come from the walk. The server can serve exactly the files the build
 * emitted and, by construction, nothing else.
 */
function indexBuiltOutput(outDir: string): Map<string, string> {
  const index = new Map<string, string>();
  const walk = (dir: string, prefix: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const absolute = join(dir, entry.name);
      const key = `${prefix}/${entry.name}`;
      if (entry.isDirectory()) walk(absolute, key);
      else index.set(key, absolute);
    }
  };
  walk(outDir, "");
  return index;
}

/**
 * Serve the built output the way the host does: real files win, everything else
 * falls back to the SPA shell. Bound to loopback on an ephemeral port.
 */
function serveBuiltOutput(outDir: string, basename: string): Promise<Server> {
  const index = indexBuiltOutput(outDir);
  const fallback = index.get("/index.html");
  if (!fallback) {
    throw new Error(`captureStaticBodies: no index.html under ${outDir} to serve as the shell`);
  }

  const server = createServer((req, res) => {
    let pathname = decodeURIComponent((req.url ?? "/").split("?")[0]);
    if (pathname.startsWith(`${basename}/`)) pathname = pathname.slice(basename.length);
    else if (pathname === basename) pathname = "/";
    const bare = pathname.replace(/\/$/, "");

    // Lookups only — the request never becomes a path. Order mirrors the host:
    // an exact file, then `<path>.html`, then `<path>/index.html`, then the shell.
    // SPEED-LOGIN-1: a paint path is captured from the app as it renders from the CLEAN shell (what the
    // host served before paint pages existed). A build that already carries a paint page must not
    // feed its static markup into the capture of the next one.
    const file =
      (PAINT_PATHS.includes(bare) ? index.get(`/${SPA_SHELL_FILE}`) : undefined) ??
      index.get(pathname) ??
      index.get(`${bare}.html`) ??
      index.get(`${bare}/index.html`) ??
      fallback;

    res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  return new Promise((resolveServer, rejectServer) => {
    server.once("error", rejectServer);
    server.listen(0, "127.0.0.1", () => resolveServer(server));
  });
}

/**
 * Whether a request path can address a file in the built output at all.
 *
 * Kept as a named, tested predicate because the property it encodes — a request can
 * only ever name something the build emitted — is the whole security argument for
 * the server above, and a property with no test is a comment.
 */
export function servableKey(
  index: ReadonlyMap<string, string>,
  pathname: string,
): string | null {
  const bare = pathname.replace(/\/$/, "");
  for (const key of [pathname, `${bare}.html`, `${bare}/index.html`]) {
    if (index.has(key)) return key;
  }
  return null;
}

interface Capture {
  path: string;
  html: string;
  text: string;
  removed: number;
  residualAuthNodes?: number;
  /** App-API endpoints this page requested while rendering. */
  apiCalls?: string[];
  /** The same page rendered with app APIs REACHABLE, for the dependence check. */
  htmlWithApis?: string;
}

/**
 * Request patterns treated as "the app's own data layer" during capture.
 *
 * Fonts and static assets are not in here on purpose: a page loading Google Fonts is
 * not data-dependent, and a guard that flagged it would be noise.
 */
const APP_API_PATTERNS = ["**/api/**", "**/shared-api/**"];

function isAppApiUrl(url: string): boolean {
  try {
    const { pathname } = new URL(url);
    return pathname.startsWith("/api/") || pathname.startsWith("/shared-api/");
  } catch {
    return false;
  }
}

/**
 * Every advertised path this step captures — the sitemap's whole set, root included
 * (SEO-FRESH-1, owner ruling OR-A1-1; `applyPrerendered.ts` keeps the SPA fallback on a
 * clean `__shell.html`, which is what made the root safe to fill). The landing's one
 * clock-derived node, `boards-countdown`, is removed by strip rule 4 below.
 * Driven from `sitemapPaths()`, never from a directory listing: the build output
 * also contains 105 `visuals/*.html` copied from `public/`, which are not
 * advertised and must not be touched.
 */
export function capturablePaths(): string[] {
  return sitemapPaths();
}

/**
 * Remove auth-dependent chrome from a rendered page, in place. Returns how many
 * nodes were removed.
 *
 * ★ NODES, NEVER TEXT. Every rule below is either structural (an `href`, a
 * `data-testid`) or matches a node's COMPLETE normalized label. Nothing here does a
 * substring replacement on prose, because two advertised pages carry the target
 * strings inside ordinary words — "de(sign in)to" and "hit-and-(trial)" — and a
 * text-level strip would corrupt CBSE content in a static file with every gate green.
 *
 * ⚠ NO VARIABLE-ASSIGNED INNER FUNCTIONS IN THIS BODY. Its source is shipped into
 * the browser via `toString()`, so an inner `const f = () => …` would carry an
 * esbuild `__name` call into a context that may not define it.
 *
 * ⚠ AND THE COMPONENTS ARE NOT TOUCHED TO MAKE THIS WORK. Everything under `src/`
 * stays byte-identical; React re-renders the real chrome on boot for whoever the
 * visitor actually is.
 */
export function stripAuthChrome(root: Element): number {
  const doomed: Element[] = [];

  // 1. The time-of-day greeting. Auth-dependent (the student's first name is
  //    appended when signed in) AND baked from the BUILD machine's clock, so a
  //    build at 3pm would greet a 7am reader with "Good afternoon".
  for (const greeting of Array.from(root.querySelectorAll('[data-testid="shell-greeting"]'))) {
    doomed.push(greeting);
  }

  // 2. Everything that links to the login route: the Mistake Intel card's signed-out
  //    CTA and the practice-hub trial upsell. For the upsell the whole enclosing
  //    <section> goes, since its copy is signed-out-only; for the card the CTA and
  //    its explanatory <p> go, leaving the card's own header, which a signed-in
  //    visitor sees too.
  //    EXCEPT a content sign-in CTA marked `data-signin-cta` (FREE-PYQ-2 / SAMPLE-MINI-1, 2 Dec 2026): a "free sign-in to
  //    download" link that is part of the page's offer, which the app swaps for the download once it knows the visitor.
  //    Unmarked, its link took the WHOLE enclosing <section> (the /packs hero card, the free page's PYQ list) out of the
  //    captured page. The marker is opt-in, so every other login link is still stripped.
  for (const anchor of Array.from(root.querySelectorAll('a[href*="/login"]:not([data-signin-cta])'))) {
    const section = anchor.closest("section");
    if (section && section !== root && root.contains(section)) {
      doomed.push(section);
      continue;
    }
    const previous = anchor.previousElementSibling;
    if (previous && previous.tagName === "P") doomed.push(previous);
    doomed.push(anchor);
  }

  // 3. The signed-out header buttons. They carry no href and no test id, so match
  //    the node's COMPLETE normalized label — "log in" as the whole button text,
  //    never as a substring. A button reading "How do I log in to my account?" is
  //    content and survives.
  for (const button of Array.from(root.querySelectorAll("button"))) {
    const label = (button.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    if (label === "log in" || label === "login" || label === "sign in") doomed.push(button);
  }

  // 4. CLOCK-DERIVED FIGURES (PRICING-TB-1, owner ruling OR-P1). Not auth chrome, but
  //    the same hazard as the greeting: a value computed from the BUILD machine's
  //    clock would be frozen into a static file and read as true for months. The
  //    components write these figures only after mount and wrap every one of them in
  //    a single node carrying the test id, so the whole node goes — structurally,
  //    never by text ("months", "save" and "boards" are ordinary words in content).
  //      · till-boards-figures — /pricing's one-time price, struck full price, month
  //        label and saving (PricingPage `TillBoardsOffer`).
  //      · boards-countdown — the landing's "N months" figure (Welcome.tsx). Live
  //        since SEO-FRESH-1 captures the root.
  //      · boards-countdown-strip — URGENCY-1's "Boards in N days" line (BoardsCountdownStrip); its
  //        slot (boards-countdown-slot) stays so the reserved height is in the static file.
  //      · [data-lt-clock] — TS-PAGE-2: any other node a page writes from the clock after mount (/test-series: the
  //        founding-season line and the calendar's "Now"); its parent slot keeps the reserved size.
  //    ⚠ The selector is inlined, not a module constant: this body ships to the
  //    browser via `toString()` and cannot see module scope.
  for (const figure of Array.from(
    root.querySelectorAll('[data-testid="till-boards-figures"], [data-testid="boards-countdown"], [data-testid="boards-countdown-strip"], [data-lt-clock]'),
  )) {
    doomed.push(figure);
  }

  let removed = 0;
  for (const node of doomed) {
    if (node.parentNode) {
      node.remove();
      removed += 1;
    }
  }
  return removed;
}

/**
 * How many auth-chrome nodes are STILL present after the strip.
 *
 * ★ THIS IS THE CHECK THAT CATCHES THE BARE LOGIN BUTTONS. They have no distinctive
 * wording to grep for — "Log in" is two common words — so banning them as text would
 * mean banning a token that legitimately appears in content and inside other words.
 * Structure is the honest instrument for them: after a correct strip, ZERO nodes in
 * the captured DOM link to the login route, carry the greeting's test id, or read as
 * a bare login button.
 */
export function countResidualAuthNodes(root: Element): number {
  let residual = root.querySelectorAll('a[href*="/login"]:not([data-signin-cta])').length;
  residual += root.querySelectorAll('[data-testid="shell-greeting"]').length;
  // Clock-derived figures (strip rule 4, PRICING-TB-1 OR-P1) — none may survive.
  residual += root.querySelectorAll(
    '[data-testid="till-boards-figures"], [data-testid="boards-countdown"], [data-testid="boards-countdown-strip"], [data-lt-clock]',
  ).length;
  for (const button of Array.from(root.querySelectorAll("button"))) {
    const label = (button.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    if (label === "log in" || label === "login" || label === "sign in") residual += 1;
  }
  return residual;
}

/**
 * Remove auth-dependent chrome from the live DOM, then serialize.
 *
 * Runs inside the page. Every rule is structural (an `href`, a `data-testid`) or
 * matches a node's COMPLETE normalized text — never a substring of prose.
 */
async function captureBody(page: Page): Promise<{ html: string; text: string; removed: number }> {
  // ★ THE STRIP IS SHIPPED INTO THE PAGE AS SOURCE, so the function the browser runs
  // is THE SAME ONE the guard test drives under jsdom. A second, in-page copy of
  // these rules would agree with the tested one on the day it was written and drift
  // silently afterwards — and "silently" is the entire failure mode of this step.
  //
  // ⚠ `__name` IS PASSED IN DELIBERATELY. `tsx`/esbuild compiles with `keepNames`,
  // which can emit calls to a `__name` helper inside the function body; that helper
  // does not exist in the browser, and without this the page throws
  // `ReferenceError: __name is not defined` on every path with the build otherwise
  // healthy. Supplying it as a parameter makes the shipped source self-contained.
  return page.evaluate(
    ([stripSource, residualSource]) => {
      const root = document.getElementById("root");
      if (!root) return { html: "", text: "", removed: 0, residualAuthNodes: 0 };

      const strip = new Function("__name", `return (${stripSource})`)((fn: unknown) => fn);
      const countResidual = new Function("__name", `return (${residualSource})`)(
        (fn: unknown) => fn,
      );
      const removed = strip(root) as number;

      return {
        html: root.innerHTML,
        text: (root as HTMLElement).innerText || "",
        removed,
        residualAuthNodes: countResidual(root) as number,
      };
    },
    [stripAuthChrome.toString(), countResidualAuthNodes.toString()] as const,
  );
}

async function capturePath(
  browser: Browser,
  origin: string,
  basename: string,
  path: string,
  blockApis: boolean,
  variant: CaptureVariant,
): Promise<Capture> {
  // ★ A FRESH CONTEXT PER PATH. Contexts do not share storage, and these pages DO
  // write it while rendering (a daily-check key, a last-subject key, the local auth
  // key), so a reused context would let one page's writes change the next page's
  // render. Measured: 58 paths captured concurrently are byte-identical to the same
  // 58 captured serially, with a control proving the comparison detects a real
  // difference. Correctness is not what the concurrency is for.
  const { width, height, isMobile, hasTouch } = CAPTURE_VIEWPORTS[variant];
  const context = await browser.newContext({ viewport: { width, height }, isMobile, hasTouch });
  try {
    const page = await context.newPage();
    const apiCalls = new Set<string>();
    page.on("request", (request) => {
      if (isAppApiUrl(request.url())) apiCalls.add(new URL(request.url()).pathname);
    });
    // ★ WITH `blockApis`, THE APP'S DATA LAYER IS UNREACHABLE, so whatever renders
    // cannot have come from it. That is what makes the committed artifact provably a
    // function of source rather than of whatever the API returned the day it ran.
    if (blockApis) {
      for (const pattern of APP_API_PATTERNS) {
        await page.route(pattern, (route) => route.abort());
      }
    }
    const url = `${origin}${basename}${path}`;
    await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForFunction(
      (minText) => {
        const root = document.getElementById("root");
        return Boolean(
          root && root.children.length > 0 && (root as HTMLElement).innerText.trim().length > minText,
        );
      },
      MIN_BODY_TEXT,
      { timeout: 30_000 },
    );
    // ⚠ NETWORK-IDLE AND A TEXT FLOOR ARE NOT "FINISHED RENDERING", AND TRUSTING THEM
    // PRODUCED A WRONG ARTIFACT. The sidebar nav alone clears a 200-character floor, so on
    // a loaded machine the wait above can return while the page body is still empty — a
    // notes page captured at 7,977 bytes instead of 151,156. It surfaced only because the
    // data-dependence control renders twice and the two runs disagreed wildly; a
    // single-render capture would have committed the chrome-only page and every gate would
    // have stayed green.
    //
    // So wait for the rendered text to STOP CHANGING: three consecutive identical samples.
    // "Has it settled" is the actual question; "is it bigger than N" never was.
    let previous = -1;
    let settled = 0;
    for (let tick = 0; tick < 60 && settled < 3; tick += 1) {
      const length = await page.evaluate(
        () => (document.getElementById("root") as HTMLElement | null)?.innerText.length ?? 0,
      );
      if (length === previous) settled += 1;
      else {
        settled = 0;
        previous = length;
      }
      await page.waitForTimeout(150);
    }
    if (settled < 3) {
      throw new Error(
        `captureStaticBodies: ${path} never stopped re-rendering (last length ${previous}); ` +
          `capturing it would freeze an arbitrary intermediate frame.`,
      );
    }

    const captured = await captureBody(page);
    return { path, ...captured, apiCalls: [...apiCalls].sort() };
  } finally {
    await context.close();
  }
}

/**
 * The captured SET is exactly the set that should have been captured.
 *
 * ★ SEPARATE FROM `validateCaptures` ON PURPOSE. That function answers "is each
 * captured page good?", which is vacuously true of a page that was never captured
 * at all — a family silently dropped from the loop leaves every remaining capture
 * perfect and every page in that family still serving an empty body. This answers
 * "did we capture everything?", and it is the only check that can catch a
 * disappearance. It also guarantees the two substring-trap witnesses are present,
 * so their content assertions in `validateCaptures` can never go vacuous.
 */
export function validateCoverage(captures: readonly Capture[]): string[] {
  const failures: string[] = [];
  const captured = new Set(captures.map((capture) => capture.path));
  const expected = capturablePaths();

  for (const path of expected) {
    if (!captured.has(path)) failures.push(`${path}: advertised but never captured`);
  }
  for (const path of captured) {
    if (!expected.includes(path)) {
      failures.push(`${path}: captured but not an advertised, capturable path`);
    }
  }
  for (const witness of SUBSTRING_TRAP_WITNESSES) {
    if (!captured.has(witness.path)) {
      failures.push(
        `${witness.path}: the substring-trap witness is missing, so the check that the ` +
          `strip preserves content cannot run`,
      );
    }
  }
  return failures;
}

/**
 * SEO-5 PR-2 (D1) — every validator, on EACH width's set, each failure tagged with its width.
 *
 * ★ PER SET, NEVER POOLED. Pooling the two sets would make PAIRWISE-DISTINCT fail on every
 * page responsive by CSS alone (its two widths can render the same DOM, which is correct),
 * and would let coverage pass with a page captured at one width only — the partial artifact
 * that breaks the build downstream. So each set must independently cover every advertised
 * path and pass every check.
 */
export function validateBothWidths(
  mobile: readonly Capture[],
  desktop: readonly Capture[],
): string[] {
  const tagged = (variant: CaptureVariant, failures: string[]): string[] =>
    failures.map((failure) => `[${variant}] ${failure}`);
  return [
    ...tagged("mobile", [...validateCoverage(mobile), ...validateCaptures(mobile)]),
    ...tagged("desktop", [...validateCoverage(desktop), ...validateCaptures(desktop)]),
  ];
}

/** Every failure this step can detect, collected so the build reports ALL of them. */
export function validateCaptures(captures: readonly Capture[]): string[] {
  const failures: string[] = [];

  for (const capture of captures) {
    if ((capture.residualAuthNodes ?? 0) > 0) {
      failures.push(
        `${capture.path}: ${capture.residualAuthNodes} auth-chrome node(s) survived the ` +
          `strip (a login link, the greeting, or a bare login button)`,
      );
    }

    const bytes = Buffer.byteLength(capture.html, "utf8");
    if (bytes < MIN_BODY_BYTES) {
      failures.push(
        `${capture.path}: captured body is ${bytes} bytes, under the ${MIN_BODY_BYTES}-byte floor`,
      );
    }

    const haystack = `${capture.html}\n${capture.text}`.toLowerCase();
    for (const marker of ERROR_BOUNDARY_MARKERS) {
      if (haystack.includes(marker)) {
        failures.push(`${capture.path}: captured an error boundary ("${marker}")`);
      }
    }

    // Per path, case-insensitive — never an aggregate count, which can read zero
    // because a page was skipped rather than because it was clean.
    for (const banned of BANNED_AUTH_TEXT) {
      if (capture.text.toLowerCase().includes(banned)) {
        failures.push(`${capture.path}: auth chrome survived the strip ("${banned}")`);
      }
    }
  }

  // ★★ RUNTIME-DATA DEPENDENCE — the one input no source fingerprint can ever cover.
  // A page whose DOM changes when the app's API is unreachable is a page whose captured
  // copy is a photograph of one response, and it will drift silently while every other
  // guard here stays green. Rendering twice and comparing is the only way to see it.
  //
  // ⚠ MEASURED BEFORE THIS WAS WRITTEN, and it changed the design. Today EVERY page
  // requests `/api/cbse-exam-date` — App.tsx's daily pace-profile init runs on every
  // route — so the originally-specified rule, "fail if a page calls an app API", would
  // have failed all 58 pages on day one. The DOM is byte-identical with that call
  // aborted, on every page tested, so the call does not feed rendering. Comparing
  // OUTPUT rather than counting REQUESTS is what distinguishes the two.
  for (const capture of captures) {
    if (capture.htmlWithApis !== undefined && capture.htmlWithApis !== capture.html) {
      failures.push(
        `${capture.path}: rendered output DEPENDS ON A RUNTIME API RESPONSE — the DOM ` +
          `differs when the app's API is unreachable (${Buffer.byteLength(capture.html)} vs ` +
          `${Buffer.byteLength(capture.htmlWithApis)} bytes). A prerendered page must be a ` +
          `function of source, or its captured copy freezes one response and drifts in ` +
          `silence. Endpoints this page called: ${(capture.apiCalls ?? []).join(", ") || "none"}`,
      );
    }
  }

  // ★ PAIRWISE-DISTINCT. This is the assertion against the failure mode that makes
  // this whole step dangerous: one page's DOM propagated into every file, each under
  // its own correct title, with the build green. Identical bodies on two different
  // URLs cannot be right.
  const seen = new Map<string, string>();
  for (const capture of captures) {
    const previous = seen.get(capture.html);
    if (previous) {
      failures.push(
        `${capture.path}: captured body is byte-identical to ${previous} — one page's DOM ` +
          `has been written to another's file`,
      );
    } else {
      seen.set(capture.html, capture.path);
    }
  }

  for (const capture of captures) failures.push(...h1WitnessFailures(capture));

  // The strip removed chrome, not prose. Absence of a witness path is a COVERAGE
  // question, answered by `validateCoverage` — not a defect in a capture that is
  // simply not in this set.
  for (const witness of SUBSTRING_TRAP_WITNESSES) {
    const capture = captures.find((candidate) => candidate.path === witness.path);
    if (!capture) continue;
    if (!capture.text.includes(witness.sentence)) {
      failures.push(
        `${witness.path}: content "${witness.sentence}" did not survive the strip — the ` +
          `removal is matching text instead of nodes`,
      );
    }
  }

  return failures;
}

/* ------------------------------------------------------------------------------------------------ *
 * SPEED-LOGIN-1 — PAINT SHELLS. NOT ADVERTISED, NOT STRIPPED, VALIDATED ON THEIR OWN.
 *
 * `/login` is never in the sitemap and its signed-out door IS its content, so none of the rules above
 * (auth-chrome strip, advertised coverage) apply to it, and it is kept out of every set they check.
 * What is captured is React's FIRST COMMIT — the DOM React itself puts on screen first, observed by a
 * MutationObserver the moment it lands — because that is what the static paint must equal for React's
 * take-over to move nothing. (The settled DOM differs from it only by lazy chunks arriving, and by
 * SigningInScreen's status text, which an effect fills after the first frame.)
 *
 * ★ THE PARITY CHECK is the validator that matters. For every case below the app is loaded for real
 * (its URL, user agent, viewport, sessionStorage), the SHIPPED decision script is evaluated against
 * that environment before the app starts, and the SHIPPED apply step is run on the captured
 * fragments. Whatever it would leave on screen must be byte-identical to React's own first commit in
 * that environment, and the decision must be the one the case expects (so no case can pass by
 * quietly turning `off`).
 * ------------------------------------------------------------------------------------------------ */

/** A phone (Pixel 7, Chrome) and a desktop (Windows, Chrome): what middleware.ts sends each variant to. */
export const PAINT_USER_AGENTS = {
  phone:
    "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36",
  tablet: "Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
  desktop:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
  instagram:
    "Mozilla/5.0 (Linux; Android 14; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/141.0.0.0 Mobile Safari/537.36 Instagram 350.0.0.0",
  // SPEED-CI-3: the in-app browsers the Answer Checker's ads land in (utils/inAppBrowser.ts names each of them).
  youtube:
    "Mozilla/5.0 (Linux; Android 13; SM-A145F Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/141.0.0.0 Mobile Safari/537.36 com.google.android.youtube/19.44.38",
  youtubeIos:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 com.google.ios.youtube/19.45.4 (iPhone14,5; U; CPU iOS 17_5 like Mac OS X; en_IN)",
  facebook:
    "Mozilla/5.0 (Linux; Android 13; V2207 Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/141.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/480.0.0.39.108;]",
} as const;

interface PaintRender {
  path: string;
  search: string;
  width: number;
  height: number;
  touch: boolean;
  userAgent: string;
  /** Seed `lt.signinIntent` before the app loads: a fresh record (the Google return trip) or a stale one. */
  intent?: "fresh" | "stale";
  /** The capture the host would serve this client (middleware.ts), whose script decides. */
  served: PaintVariant;
}

export interface PaintCase extends PaintRender {
  name: string;
  expect: PaintKind | "off";
}

const PHONE = { width: 390, height: 844, touch: true, userAgent: PAINT_USER_AGENTS.phone, served: "mobile" as const };
const DESKTOP = { width: 1280, height: 900, touch: false, userAgent: PAINT_USER_AGENTS.desktop, served: "desktop" as const };

/** The two states captured per variant. */
export const PAINT_CAPTURES: ReadonlyArray<{ kind: PaintKind; variant: PaintVariant; render: PaintRender }> = [
  { kind: "door", variant: "mobile", render: { ...PHONE, path: "/login", search: "" } },
  { kind: "signing-in", variant: "mobile", render: { ...PHONE, path: "/login", search: "", intent: "fresh" } },
  { kind: "door", variant: "desktop", render: { ...DESKTOP, path: "/login", search: "" } },
  { kind: "signing-in", variant: "desktop", render: { ...DESKTOP, path: "/login", search: "", intent: "fresh" } },
];

/** The parity matrix: the URL shapes `withSigninRedirect` / the trial CTAs / the pay flows send to /login. */
export const PAINT_PARITY_CASES: readonly PaintCase[] = [
  { name: "phone 360, ?redirect", ...PHONE, width: 360, height: 740, path: "/login", search: "?redirect=%2Fpractice-hub", expect: "door" },
  { name: "phone, start-trial + redirect", ...PHONE, path: "/login", search: "?reason=start-trial&redirect=%2Fpricing%3Fsource%3Dlanding", expect: "door" },
  { name: "phone, /login/ (trailing slash)", ...PHONE, path: "/login/", search: "", expect: "door" },
  { name: "android tablet 800 (mobile file)", ...PHONE, width: 800, height: 1280, userAgent: PAINT_USER_AGENTS.tablet, path: "/login", search: "?redirect=%2Fnotes%2Freal-numbers", expect: "door" },
  { name: "desktop 1440, ?redirect", ...DESKTOP, width: 1440, path: "/login", search: "?redirect=%2Fcheck-improve%3Fsource%3Dx", expect: "door" },
  { name: "desktop, start-trial", ...DESKTOP, path: "/login", search: "?reason=start-trial", expect: "door" },
  { name: "phone, Google return", ...PHONE, width: 360, height: 740, path: "/login", search: "", intent: "fresh", expect: "signing-in" },
  { name: "desktop, Google return", ...DESKTOP, width: 1366, path: "/login", search: "?redirect=%2Fpricing", intent: "fresh", expect: "signing-in" },
  { name: "phone, stale intent record", ...PHONE, path: "/login", search: "", intent: "stale", expect: "off" },
  { name: "desktop UA in a 900-px window", ...DESKTOP, width: 900, path: "/login", search: "", expect: "off" },
  { name: "android tablet 1280 (mobile file, desktop layout)", ...PHONE, width: 1280, height: 800, touch: true, userAgent: PAINT_USER_AGENTS.tablet, path: "/login", search: "", expect: "off" },
  { name: "Instagram in-app", ...PHONE, userAgent: PAINT_USER_AGENTS.instagram, path: "/login", search: "", expect: "off" },
  { name: "buy intent", ...PHONE, path: "/login", search: "?redirect=%2Fpricing%3Fbuy%3Dboard_pass", expect: "off" },
  { name: "?method=phone", ...PHONE, path: "/login", search: "?method=phone", expect: "off" },
];

interface PaintRendered {
  first: string;
  topLevelElementsOnly: boolean;
  decision: LoginPaintDecision | null;
  apiCalls: string[];
}

/** Load the app for one environment and return React's first commit of `#root` (+ the shipped decision). */
async function renderPaintFirstCommit(
  browser: Browser,
  origin: string,
  basename: string,
  render: PaintRender,
  blockApis: boolean,
  clock: { from: number; until: number },
): Promise<PaintRendered> {
  const context = await browser.newContext({
    viewport: { width: render.width, height: render.height },
    isMobile: render.touch,
    hasTouch: render.touch,
    userAgent: render.userAgent,
  });
  try {
    const page = await context.newPage();
    const apiCalls = new Set<string>();
    page.on("request", (request) => {
      if (isAppApiUrl(request.url())) apiCalls.add(new URL(request.url()).pathname);
    });
    if (blockApis) {
      for (const pattern of APP_API_PATTERNS) await page.route(pattern, (route) => route.abort());
    }
    const intentAt = render.intent === "fresh" ? "Date.now()" : render.intent === "stale" ? "Date.now() - 31 * 60 * 1000" : "null";
    // ★ The init script mirrors what the paint page carries before the app runs — `<html data-theme="light">`
    // (applyPrerendered) — then records the SHIPPED decision for this environment and React's first commit.
    await page.addInitScript({
      content:
        `(function(){if(window.top!==window)return;` +
        `var at=${intentAt};if(at!==null){try{sessionStorage.setItem(${JSON.stringify(SIGNIN_INTENT_KEY_FOR_CAPTURE)},JSON.stringify({v:1,method:"google",target:"/",explicitTarget:null,from:null,startTrial:false,guestPayClaim:false,guestPayExisting:false,at:at}));}catch(e){}}` +
        `window.__ltFirst=null;window.__ltTopOk=null;window.__ltDecision=null;var decided=false;var watching=false;` +
        `var tick=function(){var html=document.documentElement;if(!html)return;` +
        `if(!html.hasAttribute("data-theme"))html.setAttribute("data-theme","light");` +
        `if(!decided){decided=true;try{window.__ltDecision=${loginPaintDecisionSource(loginPaintConfig(render.served, clock))};}catch(e){window.__ltDecision={kind:"error",reason:String(e)};}}` +
        `var root=document.getElementById("root");if(!root||watching)return;watching=true;docMo.disconnect();` +
        `var initial=root.innerHTML;new MutationObserver(function(r,mo){if(window.__ltFirst===null&&root.innerHTML!==initial){` +
        `window.__ltFirst=root.innerHTML;window.__ltTopOk=Array.prototype.every.call(root.childNodes,function(n){return n.nodeType===1;});mo.disconnect();}})` +
        `.observe(root,{childList:true,subtree:true,characterData:true,attributes:true});};` +
        `var docMo=new MutationObserver(tick);docMo.observe(document,{childList:true,subtree:true});tick();})();`,
    });
    await page.goto(`${origin}${basename}${render.path}${render.search}`, { waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForFunction(() => (window as unknown as { __ltFirst: string | null }).__ltFirst !== null, undefined, {
      timeout: 30_000,
    });
    const result = await page.evaluate(() => {
      const w = window as unknown as { __ltFirst: string; __ltTopOk: boolean; __ltDecision: LoginPaintDecision | null };
      return { first: w.__ltFirst, topLevelElementsOnly: w.__ltTopOk === true, decision: w.__ltDecision };
    });
    return { ...result, apiCalls: [...apiCalls].sort() };
  } finally {
    await context.close();
  }
}

/** The sessionStorage key the capture seeds (services/signinIntent.ts SIGNIN_INTENT_KEY, via loginPaint). */
const SIGNIN_INTENT_KEY_FOR_CAPTURE = loginPaintConfig("mobile", { from: 0, until: 1 }).intentKey;

export interface PaintCapture {
  path: string;
  kind: PaintKind;
  variant: PaintVariant;
  /** Artifact form: the email-code slot removed (the build re-inserts it per its own flag). */
  html: string;
  htmlWithApis: string;
  topLevelElementsOnly: boolean;
  apiCalls: string[];
}

export interface PaintParityResult {
  name: string;
  expect: PaintKind | "off";
  decided: string;
  shown: string;
  /** null when nothing is shown (`off`); otherwise whether the shown DOM equals React's first commit. */
  equal: boolean | null;
  detail?: string;
  /** SPEED-CI-2 (/check-improve): the static demo card shown, and the one the case expects. */
  demo?: string;
  expectDemo?: string;
}

/** Text every capture of a state must carry, and text it must not. */
export const PAINT_REQUIRED_TEXT: Readonly<Record<PaintKind, readonly string[]>> = {
  door: ["Sign in to LazyTopper", "Continue with Google", "Continue with phone", "Continue with email", "Use the same method every time."],
  "signing-in": ["Taking you back to where you were."],
};
export const PAINT_FORBIDDEN_TEXT: Readonly<Record<PaintKind, readonly string[]>> = {
  door: ["Signing you in"],
  "signing-in": ["Continue with", "lt-method", "lt-google", "Signing you in"],
};
const MIN_PAINT_BYTES: Readonly<Record<PaintKind, number>> = { door: 4000, "signing-in": 200 };

/** Every check on the paint captures and the parity matrix. Empty = good. */
export function validatePaintCaptures(
  captures: readonly PaintCapture[],
  parity: readonly PaintParityResult[],
  advertised: Readonly<Record<PaintVariant, readonly Capture[]>>,
): string[] {
  const failures: string[] = [];
  for (const path of PAINT_PATHS) {
    for (const variant of ["mobile", "desktop"] as const) {
      for (const kind of PAINT_ROUTE_KINDS[path]) {
        if (!captures.some((c) => c.path === path && c.kind === kind && c.variant === variant)) {
          failures.push(`[paint] ${path} ${kind} ${variant}: never captured`);
        }
      }
    }
  }
  const seen = new Map<string, string>();
  for (const c of captures) {
    const tag = `[paint] ${c.path} ${c.kind} ${c.variant}`;
    if (c.path === CHECK_IMPROVE_PATH) {
      failures.push(...validateCheckImproveCapture(c, tag));
      const prior = seen.get(c.html);
      if (prior) failures.push(`${tag}: byte-identical to ${prior}`);
      else seen.set(c.html, tag);
      continue;
    }
    if (Buffer.byteLength(c.html, "utf8") < MIN_PAINT_BYTES[c.kind]) failures.push(`${tag}: only ${Buffer.byteLength(c.html)} bytes`);
    const lower = c.html.toLowerCase();
    for (const marker of ERROR_BOUNDARY_MARKERS) if (lower.includes(marker)) failures.push(`${tag}: captured an error boundary ("${marker}")`);
    for (const text of PAINT_REQUIRED_TEXT[c.kind]) if (!c.html.includes(text)) failures.push(`${tag}: missing "${text}"`);
    for (const text of PAINT_FORBIDDEN_TEXT[c.kind]) if (c.html.includes(text)) failures.push(`${tag}: carries "${text}"`);
    if (!c.topLevelElementsOnly) failures.push(`${tag}: #root has a top-level text node (it could not be hidden or removed)`);
    if (c.html.includes("data-lt-route")) failures.push(`${tag}: carries route marks main.tsx would extract`);
    if (c.html.includes(`${PAINT_ATTR}=`)) failures.push(`${tag}: React's own DOM carries ${PAINT_ATTR}`);
    if (c.htmlWithApis !== c.html) failures.push(`${tag}: first commit DEPENDS ON A RUNTIME API RESPONSE`);
    try {
      markTopLevel(c.html, c.kind);
    } catch (error: unknown) {
      failures.push(`${tag}: cannot be marked (${String(error)})`);
    }
    if (c.kind === "door") {
      if ((c.html.match(/class="lt-login-back-link"/g) ?? []).length !== 1) failures.push(`${tag}: expected exactly one back link`);
      if (!c.html.includes('class="lt-offer-strip-link" href="/pricing?source=login"')) failures.push(`${tag}: plans link not at its default`);
      // Login's isPhoneClient: the phone capture leads with the phone door, the desktop one with Google.
      const phone = c.html.indexOf("Continue with phone");
      const google = c.html.indexOf("Continue with Google");
      if (c.variant === "mobile" ? !(phone < google) : !(google < phone)) failures.push(`${tag}: door order is not this variant's`);
    } else if (!/<p class="lt-signing-in__title"[^>]*><\/p>/.test(c.html)) {
      failures.push(`${tag}: the status line is not empty (React's first commit leaves it empty)`);
    }
    const prior = seen.get(c.html);
    if (prior) failures.push(`${tag}: byte-identical to ${prior}`);
    else seen.set(c.html, tag);
    for (const other of advertised[c.variant]) {
      if (other.html === c.html) failures.push(`${tag}: byte-identical to the advertised capture of ${other.path}`);
    }
  }
  const expectedCases = PAINT_PARITY_CASES.length + CI_PARITY_CASES.length;
  if (parity.length !== expectedCases) failures.push(`[paint] parity: ${parity.length} of ${expectedCases} cases ran`);
  for (const r of parity) {
    if (r.decided !== r.expect) failures.push(`[paint] parity "${r.name}": decided ${r.decided}, expected ${r.expect}`);
    if (r.shown !== r.decided) failures.push(`[paint] parity "${r.name}": decided ${r.decided} but the shipped apply left ${r.shown}`);
    if (r.equal === false) failures.push(`[paint] parity "${r.name}": the static ${r.shown} differs from React's first commit${r.detail ? ` — ${r.detail}` : ""}`);
    if (r.expectDemo !== undefined && r.demo !== r.expectDemo) failures.push(`[paint] parity "${r.name}": demo card ${r.demo}, expected ${r.expectDemo}`);
  }
  return failures;
}

/* ------------------------------------------------------------------------------------------------ *
 * SPEED-CI-1 — the Answer Checker (`/check-improve`). A LAZY route, so its static state is React's first
 * commit's chrome with the "Loading..." fallback replaced by the route's first content commit between the
 * route marks (checkImprovePaint.ts `composeRouteShell`). Its parity check serves that static page and
 * asserts React's first commit OF IT is the same DOM (route templates aside).
 * ------------------------------------------------------------------------------------------------ */

export interface CiCase {
  name: string;
  search: string;
  width: number;
  height: number;
  touch: boolean;
  userAgent: string;
  served: PaintVariant;
  /**
   * Seed storage before the load: a prior real visit (same context, other tab), or explicit keys. SPEED-CI-3:
   * "no-dom-storage" is an Android WebView with DOM storage off (`localStorage` / `sessionStorage` are null).
   */
  seed?: "prior-visit" | "no-dom-storage" | { session?: Record<string, string>; local?: Record<string, string> };
  expect: "door" | "off";
  /** SPEED-CI-2: a door's demo card — the first-visit card (fixed question) or today's placeholder. */
  expectDemo?: "first" | "placeholder";
}

const CI_PHONE = { width: 390, height: 844, touch: true, userAgent: PAINT_USER_AGENTS.phone, served: "mobile" as const };
const CI_DESKTOP = { width: 1280, height: 900, touch: false, userAgent: PAINT_USER_AGENTS.desktop, served: "desktop" as const };

export const CI_PARITY_CASES: readonly CiCase[] = [
  { name: "ci phone 390", ...CI_PHONE, search: "", expect: "door", expectDemo: "first" },
  { name: "ci phone 360, Google ads params", ...CI_PHONE, width: 360, height: 740, search: "?utm_source=google&utm_medium=cpc&utm_campaign=ci&gclid=x1", expect: "door", expectDemo: "first" },
  { name: "ci phone, returning signed-out visitor", ...CI_PHONE, search: "", seed: "prior-visit", expect: "door", expectDemo: "placeholder" },
  { name: "ci desktop 1280", ...CI_DESKTOP, search: "", expect: "door", expectDemo: "first" },
  { name: "ci desktop 1440, YouTube params", ...CI_DESKTOP, width: 1440, search: "?utm_source=youtube&utm_medium=video&utm_content=a", expect: "door", expectDemo: "first" },
  { name: "ci desktop, returning signed-out visitor", ...CI_DESKTOP, search: "", seed: "prior-visit", expect: "door", expectDemo: "placeholder" },
  // SPEED-CI-2: a Science ad opens on the same fixed starter; a CBQ ad (no ladder) keeps the placeholder.
  { name: "ci phone, Science ad (subject hint)", ...CI_PHONE, search: "?utm_source=youtube&utm_content=sci_light", expect: "door", expectDemo: "first" },
  { name: "ci phone, CBQ ad", ...CI_PHONE, search: "?utm_source=youtube&utm_content=cbq_short", expect: "door", expectDemo: "placeholder" },
  { name: "ci desktop, ladder seen in an earlier visit", ...CI_DESKTOP, search: "", seed: { local: { "lazytopper.ciLadder.seen.v1": "1" } }, expect: "door", expectDemo: "placeholder" },
  { name: "ci parent share link", ...CI_PHONE, search: "?utm_source=parent_share", expect: "off" },
  { name: "ci ?review= code", ...CI_DESKTOP, search: "?review=AB12CD", expect: "off" },
  { name: "ci ?from=for_parents", ...CI_PHONE, search: "?from=for_parents", expect: "off" },
  { name: "ci a session key (draft / visit source)", ...CI_PHONE, search: "", seed: { session: { "lazytopper.visitSource": "{}" } }, expect: "off" },
  { name: "ci signed-in trace (active uid)", ...CI_DESKTOP, search: "", seed: { local: { "lazytopper.progress.active_uid.v1": "u1" } }, expect: "off" },
  { name: "ci desktop UA in a 900-px window", ...CI_DESKTOP, width: 900, search: "", expect: "off" },
  { name: "ci android tablet 1280 (mobile file, desktop layout)", ...CI_PHONE, width: 1280, height: 800, userAgent: PAINT_USER_AGENTS.tablet, search: "", expect: "off" },
  // SPEED-CI-3: in-app browsers render the same first frame (nothing in it reads the user agent), so they get the door;
  // a web view without DOM storage cannot say "first visit" the way React does (ladderVisit.ts), so it stays off.
  { name: "ci Instagram in-app", ...CI_PHONE, userAgent: PAINT_USER_AGENTS.instagram, search: "?utm_source=ig&utm_medium=paid&fbclid=x", expect: "door", expectDemo: "first" },
  { name: "ci YouTube in-app 412", ...CI_PHONE, width: 412, height: 915, userAgent: PAINT_USER_AGENTS.youtube, search: "?utm_source=youtube&utm_medium=video&gclid=y", expect: "door", expectDemo: "first" },
  { name: "ci YouTube in-app 360, returning visitor", ...CI_PHONE, width: 360, height: 740, userAgent: PAINT_USER_AGENTS.youtube, search: "", seed: "prior-visit", expect: "door", expectDemo: "placeholder" },
  { name: "ci YouTube in-app, CBQ ad", ...CI_PHONE, userAgent: PAINT_USER_AGENTS.youtube, search: "?utm_source=youtube&utm_content=cbq_short", expect: "door", expectDemo: "placeholder" },
  { name: "ci YouTube iOS web view", ...CI_PHONE, userAgent: PAINT_USER_AGENTS.youtubeIos, search: "", expect: "door", expectDemo: "first" },
  { name: "ci Facebook in-app", ...CI_PHONE, userAgent: PAINT_USER_AGENTS.facebook, search: "?fbclid=z", expect: "door", expectDemo: "first" },
  { name: "ci web view without DOM storage", ...CI_PHONE, userAgent: PAINT_USER_AGENTS.youtube, search: "", seed: "no-dom-storage", expect: "off" },
];

/** Text the Answer Checker's static state must / must not carry. */
export const CI_REQUIRED_TEXT: Readonly<Record<PaintVariant, readonly string[]>> = {
  mobile: ["Answer Checker"],
  desktop: ["Grade your answer, examiner-style"],
};
export const CI_FORBIDDEN_TEXT: readonly string[] = ["Loading...", "Checking your session", "Check &amp; Improve", "Check & Improve"];

export function validateCheckImproveCapture(c: PaintCapture, tag: string): string[] {
  const failures: string[] = [];
  if (Buffer.byteLength(c.html, "utf8") < 4000) failures.push(`${tag}: only ${Buffer.byteLength(c.html)} bytes`);
  const lower = c.html.toLowerCase();
  for (const marker of ERROR_BOUNDARY_MARKERS) if (lower.includes(marker)) failures.push(`${tag}: captured an error boundary ("${marker}")`);
  for (const text of CI_REQUIRED_TEXT[c.variant]) if (!c.html.includes(text)) failures.push(`${tag}: missing "${text}"`);
  for (const text of CI_FORBIDDEN_TEXT) if (c.html.includes(text)) failures.push(`${tag}: carries "${text}"`);
  if (!c.topLevelElementsOnly) failures.push(`${tag}: #root has a top-level text node`);
  if (c.html.split('<template data-lt-route="start"></template>').length !== 2) failures.push(`${tag}: not exactly one route start mark`);
  if (c.html.split('<template data-lt-route="end"></template>').length !== 2) failures.push(`${tag}: not exactly one route end mark`);
  if (c.html.includes(`${PAINT_ATTR}=`)) failures.push(`${tag}: React's own DOM carries ${PAINT_ATTR}`);
  // SPEED-CI-2: the capture records the FIRST-VISIT card (the fixed starter); the script swaps today's placeholder in
  // for a returning visitor or a CBQ ad, so the placeholder itself must not be captured.
  for (const problem of firstCardProblems(c.html)) failures.push(`${tag}: ${problem}`);
  if (c.html.includes(CI_DEMO_PLACEHOLDER_HTML)) failures.push(`${tag}: carries the demo placeholder`);
  if (c.htmlWithApis !== c.html) {
    failures.push(`${tag}: the static state DEPENDS ON A RUNTIME API RESPONSE (or is not deterministic) — ${firstDifference(c.html, c.htmlWithApis)}`);
  }
  try {
    markTopLevel(c.html, "door");
  } catch (error: unknown) {
    failures.push(`${tag}: cannot be marked (${String(error)})`);
  }
  return failures;
}

function ciContext(browser: Browser, kase: Pick<CiCase, "width" | "height" | "touch" | "userAgent">) {
  return browser.newContext({
    viewport: { width: kase.width, height: kase.height },
    isMobile: kase.touch,
    hasTouch: kase.touch,
    userAgent: kase.userAgent,
  });
}

/** One load of the clean shell: React's first commit (F) and its first commit with the route content (C). */
async function renderCheckImproveCommits(
  browser: Browser,
  origin: string,
  basename: string,
  kase: Pick<CiCase, "width" | "height" | "touch" | "userAgent">,
  blockApis: boolean,
  eagerChunks: ReadonlySet<string>,
): Promise<{ first: string; content: string; topLevelElementsOnly: boolean; apiCalls: string[] }> {
  const context = await ciContext(browser, kase);
  try {
    const page = await context.newPage();
    // ★ DETERMINISM. The route's first content commit races its own lazy children (the demo card, the
    // offer slot, ...): when one resolves first, the commit carries it. Holding every chunk outside the
    // entry's and the route's STATIC import closure until the commit is recorded makes the captured
    // commit the one with all of them in their (same-box) Suspense fallbacks, on every run and platform.
    await page.route("**/assets/*.js", async (route) => {
      const file = new URL(route.request().url()).pathname.split("/").pop() ?? "";
      if (!eagerChunks.has(file)) {
        await page
          .waitForFunction(() => (window as unknown as { __ltC: string | null }).__ltC !== null, undefined, { timeout: 30_000 })
          .catch(() => undefined);
      }
      await route.continue().catch(() => undefined);
    });
    const apiCalls = new Set<string>();
    page.on("request", (request) => {
      if (isAppApiUrl(request.url())) apiCalls.add(new URL(request.url()).pathname);
    });
    if (blockApis) for (const pattern of APP_API_PATTERNS) await page.route(pattern, (route) => route.abort());
    await page.addInitScript({
      content:
        `(function(){if(window.top!==window)return;window.__ltF=null;window.__ltC=null;window.__ltTopOk=null;var watching=false;` +
        `var tick=function(){var html=document.documentElement;if(!html)return;if(!html.hasAttribute("data-theme"))html.setAttribute("data-theme","light");` +
        `var root=document.getElementById("root");if(!root||watching)return;watching=true;docMo.disconnect();var initial=root.innerHTML;` +
        `new MutationObserver(function(r,mo){if(window.__ltF===null&&root.innerHTML!==initial)window.__ltF=root.innerHTML;` +
        `if(window.__ltC===null&&root.querySelector('template[data-lt-route="start"]')){window.__ltC=root.innerHTML;` +
        `window.__ltTopOk=Array.prototype.every.call(root.childNodes,function(n){return n.nodeType===1;});mo.disconnect();}})` +
        `.observe(root,{childList:true,subtree:true,characterData:true,attributes:true});};` +
        `var docMo=new MutationObserver(tick);docMo.observe(document,{childList:true,subtree:true});tick();})();`,
    });
    await page.goto(`${origin}${basename}${CHECK_IMPROVE_PATH}`, { waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForFunction(() => (window as unknown as { __ltC: string | null }).__ltC !== null, undefined, { timeout: 30_000 });
    const r = await page.evaluate(() => {
      const w = window as unknown as { __ltF: string; __ltC: string; __ltTopOk: boolean };
      return { first: w.__ltF, content: w.__ltC, topLevelElementsOnly: w.__ltTopOk === true };
    });
    return { ...r, apiCalls: [...apiCalls].sort() };
  } finally {
    await context.close();
  }
}

/** The entry's and the Answer Checker route's static import closures: the chunks its first content commit needs. */
export function checkImproveEagerChunks(outDir: string): Set<string> {
  const assetsDir = join(outDir, "assets");
  const files = readdirSync(assetsDir);
  const shell = readFileSync(join(outDir, "index.html"), "utf8");
  const read = (file: string) => readFileSync(join(assetsDir, file), "utf8");
  const entry = entryScriptOf(shell).entry;
  return new Set([
    ...staticImportClosure(entry, read),
    ...staticImportClosure(resolveRouteChunk(CHECK_IMPROVE_ROUTE_MODULE, files), read),
  ]);
}

async function captureCheckImprove(browser: Browser, origin: string, basename: string, eager: ReadonlySet<string>): Promise<PaintCapture[]> {
  const out: PaintCapture[] = [];
  for (const [variant, kase] of [["mobile", CI_PHONE], ["desktop", CI_DESKTOP]] as const) {
    const blocked = await renderCheckImproveCommits(browser, origin, basename, kase, true, eager);
    const live = await renderCheckImproveCommits(browser, origin, basename, kase, false, eager);
    const compose = (r: { first: string; content: string }) => {
      try {
        // SPEED-CI-2: the greeting is the capture machine's hour; stored neutral, set per device by the script.
        return withNeutralGreeting(composeRouteShell(r.first, r.content));
      } catch (error: unknown) {
        return `<!-- compose failed: ${String(error)} -->`;
      }
    };
    out.push({
      path: CHECK_IMPROVE_PATH,
      kind: "door",
      variant,
      html: compose(blocked),
      htmlWithApis: compose(live),
      topLevelElementsOnly: blocked.topLevelElementsOnly && !blocked.first.includes("<!--"),
      apiCalls: [...new Set([...blocked.apiCalls, ...live.apiCalls])].sort(),
    });
  }
  return out;
}

/**
 * The Answer Checker parity matrix: serve the paint page built from the captured door (the SHIPPED script),
 * then compare the state the script leaves (S) with React's first commit (R) of that page.
 */
async function runCheckImproveParity(
  browser: Browser,
  origin: string,
  basename: string,
  clock: { from: number; until: number },
  captures: readonly PaintCapture[],
): Promise<PaintParityResult[]> {
  const shell = await (await fetch(`${origin}${basename}/${SPA_SHELL_FILE}`)).text();
  const results: PaintParityResult[] = [];
  for (const kase of CI_PARITY_CASES) {
    const door = captures.find((c) => c.path === CHECK_IMPROVE_PATH && c.variant === kase.served)?.html ?? "";
    const config = checkImprovePaintConfig(kase.served, clock);
    let page_html: string;
    try {
      page_html = buildCheckImprovePaintPage(shell, door, config, []);
    } catch (error: unknown) {
      results.push({ name: kase.name, expect: kase.expect, decided: "none", shown: "none", equal: false, detail: String(error) });
      continue;
    }
    const context = await ciContext(browser, kase);
    try {
      if (kase.seed === "prior-visit") {
        const prior = await context.newPage();
        for (const pattern of APP_API_PATTERNS) await prior.route(pattern, (route) => route.abort());
        await prior.goto(`${origin}${basename}${CHECK_IMPROVE_PATH}`, { waitUntil: "networkidle", timeout: 60_000 });
        await prior.waitForTimeout(500);
        await prior.close();
      }
      const page = await context.newPage();
      for (const pattern of APP_API_PATTERNS) await page.route(pattern, (route) => route.abort());
      await page.route(`**${basename}${CHECK_IMPROVE_PATH}*`, (route) =>
        route.request().resourceType() === "document"
          ? route.fulfill({ status: 200, contentType: "text/html", body: page_html })
          : route.continue(),
      );
      const seed = typeof kase.seed === "object" ? kase.seed : null;
      if (kase.seed === "no-dom-storage") {
        await page.addInitScript({
          content: `(function(){for(var n of ["localStorage","sessionStorage"])Object.defineProperty(window,n,{get:function(){return null;},configurable:true});})();`,
        });
      }
      await page.addInitScript({
        content:
          `(function(){if(window.top!==window)return;var seed=${JSON.stringify(seed)};` +
          `if(seed){try{for(var k in seed.session||{})sessionStorage.setItem(k,seed.session[k]);for(var j in seed.local||{})localStorage.setItem(j,seed.local[j]);}catch(e){}}` +
          `window.__ltDecision=null;window.__ltS=null;window.__ltR=null;var decided=false;var watching=false;` +
          `var tick=function(){if(!decided&&document.documentElement){decided=true;try{window.__ltDecision=${checkImprovePaintDecisionSource(config)};}catch(e){window.__ltDecision={kind:"error",reason:String(e)};}}` +
          `var root=document.getElementById("root");if(!root)return;` +
          `if(window.__ltS===null&&document.documentElement.hasAttribute("data-lt-paint-state")){window.__ltS=root.innerHTML;}` +
          `if(window.__ltS!==null&&!watching){watching=true;docMo.disconnect();var s=window.__ltS;` +
          `new MutationObserver(function(r,mo){if(root.innerHTML!==s){window.__ltR=root.innerHTML;mo.disconnect();}})` +
          `.observe(root,{childList:true,subtree:true,characterData:true,attributes:true});}};` +
          `var docMo=new MutationObserver(tick);docMo.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:["data-lt-paint-state"]});tick();})();`,
      });
      await page.goto(`${origin}${basename}${CHECK_IMPROVE_PATH}${kase.search}`, { waitUntil: "networkidle", timeout: 60_000 });
      await page.waitForFunction(() => (window as unknown as { __ltR: string | null }).__ltR !== null, undefined, { timeout: 30_000 });
      const r = await page.evaluate(() => {
        const w = window as unknown as { __ltDecision: { kind: string; reason: string } | null; __ltS: string; __ltR: string };
        return { decision: w.__ltDecision, s: w.__ltS, rr: w.__ltR };
      });
      const decided = r.decision ? r.decision.kind : "none";
      const shown = r.s === "" ? "off" : "door";
      const demo = shown === "off" ? undefined : r.s.includes("data-ci-first") ? "first" : r.s.includes(CI_DEMO_PLACEHOLDER_HTML) ? "placeholder" : "none";
      const a = withoutRouteTemplates(r.s);
      const b = withoutRouteTemplates(r.rr);
      const equal = shown === "off" ? null : a === b;
      results.push({
        name: kase.name,
        expect: kase.expect,
        decided: decided === "door" || decided === "off" ? decided : `${decided} (${r.decision?.reason})`,
        shown,
        equal,
        detail: equal === false ? firstDifference(a, b) : r.decision?.reason,
        demo,
        expectDemo: kase.expectDemo,
      });
    } catch (error: unknown) {
      results.push({ name: kase.name, expect: kase.expect, decided: "none", shown: "none", equal: false, detail: String(error) });
    } finally {
      await context.close();
    }
  }
  return results;
}

/** Index of the first differing character, with context, for a failure message. */
function firstDifference(a: string, b: string): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return `at ${i}: static "${a.slice(Math.max(0, i - 60), i + 60)}" vs react "${b.slice(Math.max(0, i - 60), i + 60)}"`;
}

/** Capture every paint state (blocked + live control) and run the parity matrix. */
async function capturePaintShells(
  browser: Browser,
  origin: string,
  basename: string,
  clock: { from: number; until: number },
  outDir: string,
): Promise<{ captures: PaintCapture[]; parity: PaintParityResult[]; markChecks: string[] }> {
  const captures: PaintCapture[] = [];
  for (const path of [LOGIN_PATH]) {
    for (const spec of PAINT_CAPTURES) {
      const render = { ...spec.render, path };
      const blocked = await renderPaintFirstCommit(browser, origin, basename, render, true, clock);
      const live = await renderPaintFirstCommit(browser, origin, basename, render, false, clock);
      captures.push({
        path,
        kind: spec.kind,
        variant: spec.variant,
        html: withoutEmailCodeSlot(blocked.first),
        htmlWithApis: withoutEmailCodeSlot(live.first),
        topLevelElementsOnly: blocked.topLevelElementsOnly,
        apiCalls: [...new Set([...blocked.apiCalls, ...live.apiCalls])].sort(),
      });
    }
  }

  const parity: PaintParityResult[] = [];
  for (const kase of PAINT_PARITY_CASES) {
    const fragment = (kind: PaintKind) =>
      captures.find((c) => c.path === "/login" && c.kind === kind && c.variant === kase.served)?.html ?? "";
    const rendered = await renderPaintFirstCommit(browser, origin, basename, kase, true, clock);
    const decision = rendered.decision;
    const decided = decision ? decision.kind : "none";
    if (!decision || (decision.kind !== "door" && decision.kind !== "signing-in" && decision.kind !== "off")) {
      parity.push({ name: kase.name, expect: kase.expect, decided, shown: "none", equal: false, detail: JSON.stringify(decision) });
      continue;
    }
    // Run the SHIPPED apply on the marked fragments, in a page, exactly as the paint page would.
    const page = await browser.newPage();
    try {
      const applied = await page.evaluate(
        ([applySource, html, dec, attr]) => {
          const apply = new Function(`return ${applySource}`)() as (root: Element, d: unknown) => string;
          const holder = document.createElement("div");
          holder.innerHTML = html;
          const shown = apply(holder, dec);
          for (const el of Array.from(holder.querySelectorAll(`[${attr}]`))) el.removeAttribute(attr);
          return { shown, html: holder.innerHTML };
        },
        [
          loginPaintApplySource(loginPaintConfig(kase.served, clock)),
          markTopLevel(fragment("door"), "door") + markTopLevel(fragment("signing-in"), "signing-in"),
          decision,
          PAINT_ATTR,
        ] as const,
      );
      const react = withoutEmailCodeSlot(rendered.first);
      const equal = applied.shown === "off" ? null : applied.html === react;
      parity.push({
        name: kase.name,
        expect: kase.expect,
        decided,
        shown: applied.shown,
        equal,
        detail: equal === false ? firstDifference(applied.html, react) : undefined,
      });
    } finally {
      await page.close();
    }
  }
  // SPEED-CI-1 — the Answer Checker's captures and parity matrix.
  captures.push(...(await captureCheckImprove(browser, origin, basename, checkImproveEagerChunks(outDir))));
  parity.push(...(await runCheckImproveParity(browser, origin, basename, clock, captures)));
  const markChecks = await runEarlyTapMarkChecks(browser, origin, basename, clock, captures);
  return { captures, parity, markChecks };
}

/**
 * SPEED-CI-3 (review of #1641, B1) — after an EARLY tap (on the static paint, before the app has run) the student's own
 * mark line ("✓ 1/1" / "✗ 0/1 Right answer: …") must be ON SCREEN once the verdict has landed and the page has done
 * its bring-into-view scroll. Real browser, shipped paint page, phone sizes from 360x640 to 412x915, in-app and Chrome.
 * Returns one line per case that fails (empty = all good).
 */
export const CI_MARK_CASES: ReadonlyArray<{ name: string; width: number; height: number; userAgent: string; option: number }> = [
  { name: "360x640 YouTube in-app, wrong", width: 360, height: 640, userAgent: PAINT_USER_AGENTS.youtube, option: 2 },
  { name: "360x740 Chrome, right", width: 360, height: 740, userAgent: PAINT_USER_AGENTS.phone, option: 0 },
  { name: "412x823 Instagram in-app, right", width: 412, height: 823, userAgent: PAINT_USER_AGENTS.instagram, option: 0 },
  { name: "412x915 YouTube in-app, wrong", width: 412, height: 915, userAgent: PAINT_USER_AGENTS.youtube, option: 2 },
];

async function runEarlyTapMarkChecks(
  browser: Browser,
  origin: string,
  basename: string,
  clock: { from: number; until: number },
  captures: readonly PaintCapture[],
): Promise<string[]> {
  const shell = await (await fetch(`${origin}${basename}/${SPA_SHELL_FILE}`)).text();
  const door = captures.find((c) => c.path === CHECK_IMPROVE_PATH && c.variant === "mobile")?.html ?? "";
  const pageHtml = buildCheckImprovePaintPage(shell, door, checkImprovePaintConfig("mobile", clock), []);
  const failures: string[] = [];
  for (const kase of CI_MARK_CASES) {
    const context = await ciContext(browser, { ...kase, touch: true });
    try {
      const page = await context.newPage();
      for (const pattern of APP_API_PATTERNS) await page.route(pattern, (route) => route.abort());
      let release: () => void = () => undefined;
      const held = new Promise<void>((done) => (release = done));
      // The entry waits for the tap, so the tap is made on the STATIC paint (an early tap), every run.
      await page.route(/\/assets\/index-[^/]*\.js$/, async (route) => {
        await held;
        await route.continue().catch(() => undefined);
      });
      await page.route(`**${basename}${CHECK_IMPROVE_PATH}*`, (route) =>
        route.request().resourceType() === "document"
          ? route.fulfill({ status: 200, contentType: "text/html", body: pageHtml })
          : route.continue(),
      );
      // "commit": the held entry is a module script, so DOMContentLoaded waits for it (it would never fire before the tap).
      await page.goto(`${origin}${basename}${CHECK_IMPROVE_PATH}?utm_source=youtube`, { waitUntil: "commit", timeout: 60_000 });
      const option = page.locator(`[data-lt-paint] [data-testid="one-min-opt-${kase.option}"]`);
      await option.waitFor({ timeout: 30_000 });
      await option.tap({ noWaitAfter: true });
      release();
      await page.locator('[data-testid="one-min-verdict"]').waitFor({ timeout: 45_000 });
      await page.waitForTimeout(2_000); // the smooth bring-into-view scroll
      const r = await page.evaluate(() => {
        const mark = document.querySelector('[data-testid="one-min-verdict"]') as HTMLElement | null;
        const box = mark ? mark.getBoundingClientRect() : null;
        return { top: box ? box.top : null, bottom: box ? box.bottom : null, height: window.innerHeight, text: mark ? mark.textContent || "" : "" };
      });
      const want = kase.option === 0 ? "✓ 1/1" : "✗ 0/1";
      if (r.top === null || r.bottom === null) failures.push(`[paint] mark "${kase.name}": no mark line`);
      else if (r.top < 0 || r.bottom > r.height) failures.push(`[paint] mark "${kase.name}": the mark line is off screen (top ${Math.round(r.top)}, bottom ${Math.round(r.bottom)}, screen ${r.height})`);
      if (!r.text.startsWith(want)) failures.push(`[paint] mark "${kase.name}": expected "${want}", got "${r.text.slice(0, 30)}"`);
    } catch (error: unknown) {
      failures.push(`[paint] mark "${kase.name}": ${String(error).slice(0, 200)}`);
    } finally {
      await context.close();
    }
  }
  return failures;
}

async function main(): Promise<void> {
  const outDir = await resolveOutDir();
  const basename = await resolveBasename();

  const templatePath = join(outDir, "index.html");
  if (!existsSync(templatePath)) {
    throw new Error(
      `captureStaticBodies: no built shell at ${templatePath}. This step runs AFTER ` +
        `vite build AND after writeStaticHeads, and captures into the files they emit.`,
    );
  }

  // The root is included (OR-A1-1) — see the header note.
  const advertised = capturablePaths();
  if (advertised.length === 0) {
    throw new Error(
      "captureStaticBodies: no advertised paths to capture. Every page would keep an " +
        "empty body, which is the condition this step exists to end.",
    );
  }

  const server = await serveBuiltOutput(outDir, basename);
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const captures: Capture[] = [];
  const desktopCaptures: Capture[] = [];
  // SPEED-LOGIN-1: the clock window the paint captures hold for (their OfferStrip copy follows the calendar).
  const paintClock = clockWindowAt(Date.now());
  let paint: { captures: PaintCapture[]; parity: PaintParityResult[]; markChecks: string[] } = { captures: [], parity: [], markChecks: [] };
  // ⚠ THE SERVER IS CLOSED ON EVERY PATH OUT OF HERE, INCLUDING A FAILED BROWSER
  // LAUNCH, AND THAT OUTER `try` IS NOT TIDINESS. `chromium.launch()` used to sit
  // OUTSIDE it: on a machine with no browser downloaded the launch threw in ONE
  // SECOND, printed the right error — and then the build HUNG, because the still
  // listening server kept the event loop alive so the process never exited on its
  // `exitCode = 1`. CI sat on that step for fifty minutes with the diagnosis already
  // in the log. A loud failure that never terminates is not a loud failure.
  try {
    const browser = await chromium.launch();
    try {
      const CONCURRENCY = 4;
      for (let index = 0; index < advertised.length; index += CONCURRENCY) {
        const batch = advertised.slice(index, index + CONCURRENCY);
        const settled = await Promise.all(
          batch.map(async (path) => {
            try {
              // ★ EVERY PAGE IS RENDERED TWICE, AND THAT IS THE DATA-DEPENDENCE CONTROL.
              // The committed artifact is the run with the app's APIs UNREACHABLE, so it
              // cannot contain runtime data. The second run, with them reachable, is the
              // control: if the two DOMs differ, this page's rendered output depends on
              // something no source fingerprint can cover, and the capture fails.
              // SEO-5 PR-2 (D1): the same pair, at each width.
              const variants = {} as Record<CaptureVariant, Capture>;
              for (const variant of ["mobile", "desktop"] as const) {
                const blocked = await capturePath(browser, origin, basename, path, true, variant);
                const live = await capturePath(browser, origin, basename, path, false, variant);
                variants[variant] = { ...blocked, htmlWithApis: live.html };
              }
              return variants;
            } catch (error: unknown) {
              throw new Error(`captureStaticBodies: ${path} failed to render — ${String(error)}`);
            }
          }),
        );
        captures.push(...settled.map((pair) => pair.mobile));
        desktopCaptures.push(...settled.map((pair) => pair.desktop));
      }
      paint = await capturePaintShells(browser, origin, basename, paintClock, outDir);
    } finally {
      await browser.close();
    }
  } finally {
    await new Promise<void>((done) => server.close(() => done()));
  }

  const failures = [
    ...validateBothWidths(captures, desktopCaptures),
    ...validatePaintCaptures(paint.captures, paint.parity, { mobile: captures, desktop: desktopCaptures }),
    ...paint.markChecks,
  ];
  if (failures.length > 0) {
    throw new Error(
      `captureStaticBodies: ${failures.length} page(s) failed validation. NOTHING WAS ` +
        `WRITTEN — a plausible-looking build with the wrong content in it is worse than ` +
        `no build.\n  - ${failures.join("\n  - ")}`,
    );
  }

  // ★ THE OUTPUT IS THE COMMITTED ARTIFACT, NOT THE BUILD. This step no longer writes
  // into `dist`: it writes body fragments that get COMMITTED, and `applyPrerendered`
  // puts them into the build on every platform. The split exists because a headless
  // browser cannot run on Vercel or in the Railway container (the system libraries are
  // absent and `--with-deps` shells out to apt-get, which Amazon Linux does not have),
  // while GitHub Actions runs it fine. So capture happens once, in CI; every build just
  // copies the result.
  //
  // ★ FRAGMENTS, NOT WHOLE PAGES, AND THE REASON IS CHURN. A whole page embeds the entry
  // bundle's content hash, which moves on ANY code change — committing pages would
  // rewrite all 116 files on every merge that touches `src/`, whether or not a word of
  // content changed, and the artifact would be permanent review noise. A fragment
  // carries no entry hash, so it changes only when the rendered content changes, which
  // also makes the diff readable: a notes PR shows the sentences that moved.
  //
  // One fragment per path, not two: the two files `writeStaticHeads` emits per path are
  // byte-identical (verified across all 58 pairs), so `applyPrerendered` fills both from
  // one fragment.
  // ⚠ `lastmod.json` SURVIVES THE WIPE (SEO-FRESH-1, F1). It is the date ledger
  // `gen:sitemap` compares these fragments against; deleting it here would make every
  // capture a "first run" and restamp every page with today's date.
  for (const entry of existsSync(PRERENDERED_DIR) ? readdirSync(PRERENDERED_DIR) : []) {
    if (entry === "lastmod.json") continue;
    rmSync(join(PRERENDERED_DIR, entry), { recursive: true, force: true });
  }
  let filesWritten = 0;
  for (const capture of captures) {
    // The root's fragment is `index.html` — the mapping `applyPrerendered` reads back.
    const file = fragmentPathFor(capture.path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, capture.html, "utf8");
    filesWritten += 1;
  }
  // SEO-5 PR-2 (D1): the 1280-px set, under the non-public prefix.
  for (const capture of desktopCaptures) {
    const file = desktopFragmentPathFor(capture.path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, capture.html, "utf8");
    filesWritten += 1;
  }

  // SPEED-LOGIN-1: the paint captures, under `__paint/` (never a public path, never advertised), and
  // their record. The clock window is what makes them byte-stable between instants and stale across one.
  for (const capture of paint.captures) {
    const file = paintFragmentPathFor(PRERENDERED_DIR, capture.path, capture.kind, capture.variant);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, capture.html, "utf8");
    filesWritten += 1;
  }
  const paintRecord: PaintRecord = { paths: [...PAINT_PATHS], clock: paintClock };
  writeFileSync(join(PRERENDERED_DIR, PAINT_DIR, PAINT_RECORD), `${JSON.stringify(paintRecord, null, 2)}\n`, "utf8");
  filesWritten += 1;

  // ★ THE MANIFEST RECORDS WHAT IS PLATFORM-STABLE, AND NOTHING ELSE.
  //
  // ⚠ IT USED TO CARRY THE ENTRY CHUNK'S CONTENT HASH AS A STALENESS FINGERPRINT, AND
  // THAT WAS WRONG — measured on this PR's first CI run. The 58 fragments captured on
  // Windows and on the Linux runner are BYTE-IDENTICAL, all 58 of them; the entry chunk's
  // hash is NOT (`index-BB9fgdcp.js` vs `index-B4La6Rbv.js`). The bundle is not
  // reproducible across platforms, so that field measured WHICH MACHINE BUILT THIS as
  // much as whether the source had moved, and it would have reported permanent, false
  // staleness for anyone capturing off the CI runner.
  //
  // It was also a PROXY for something the artifact already answers exactly. Freshness is
  // "do the committed fragments match what this source renders" — compare the fragments.
  // A source change that alters rendered output changes them and is caught; a source
  // change that alters no rendered output leaves the artifact CORRECT, and failing on it
  // would be noise. The fragment comparison is both platform-stable and more precise than
  // the fingerprint it replaced.
  //
  // What stays here is what review needs and what is stable everywhere: the path set, and
  // the app-API endpoints observed, so a newly-introduced one shows up as a diff line even
  // when it changes no rendering.
  writeFileSync(
    join(PRERENDERED_DIR, "manifest.json"),
    `${JSON.stringify(
      {
        note:
          "Generated by `pnpm seo:capture`. Do not edit by hand. Freshness is checked by " +
          "re-capturing and comparing the fragments, which are byte-identical across " +
          "platforms; the bundle hash is NOT, so it is deliberately not recorded here.",
        // ★ RECORDED SO A NEW ONE IS VISIBLE IN REVIEW. The DOM-equality check above is
        // what FAILS the build; this list is what makes a newly-introduced endpoint show
        // up as a diff line in the committed artifact, rather than passing unnoticed
        // because it happened not to change any rendering.
        appApiCallsObserved: [
          ...new Set([
            ...[...captures, ...desktopCaptures].flatMap((capture) => capture.apiCalls ?? []),
            ...paint.captures.flatMap((capture) => capture.apiCalls),
          ]),
        ].sort(),
        // ★ LOAD-BEARING SINCE SEO-5 PR-2: `middleware.ts` imports `paths` as the set of pages
        // that HAVE a desktop variant; `applyPrerendered` fails the build unless it equals the
        // advertised set. The viewports are recorded so a width change is a reviewed diff line.
        desktopPrefix: DESKTOP_PREFIX,
        viewports: CAPTURE_VIEWPORTS,
        paths: captures.map((capture) => capture.path).sort(),
        // SPEED-LOGIN-1 — non-advertised paths with a paint page at both widths; `middleware.ts` serves
        // desktop clients their `/__desktop/` file exactly as it does for `paths`.
        paintPaths: [...PAINT_PATHS],
      },
      null,
      2,
    )}
`,
    "utf8",
  );
  filesWritten += 1;

  const bytes = [...captures, ...desktopCaptures].map((capture) => Buffer.byteLength(capture.html, "utf8"));
  const removed = [...captures, ...desktopCaptures].reduce((total, capture) => total + capture.removed, 0);
  // ★ Names its subject on every run, green included: a run that silently captured
  // nothing must be visible in the build log rather than reading as success.
  // eslint-disable-next-line no-console
  console.log(
    `STATIC_BODIES_CAPTURE: artifact=${PRERENDERED_DIR} ` +
      `advertised=${sitemapPaths().length} captured_mobile=${captures.length} ` +
      `captured_desktop=${desktopCaptures.length} (root included) ` +
      `files=${filesWritten} auth_nodes_removed=${removed} ` +
      `body_bytes_min=${Math.min(...bytes)} body_bytes_max=${Math.max(...bytes)} ` +
      `entry=${entryChunkOf(outDir)}`,
  );
  // eslint-disable-next-line no-console
  console.log(
    `PAINT_SHELLS_CAPTURE: paths=${PAINT_PATHS.join(",")} captures=${paint.captures.length} ` +
      `parity_cases=${paint.parity.length} parity_shown=${paint.parity.filter((r) => r.equal === true).length} ` +
      `parity_off=${paint.parity.filter((r) => r.equal === null).length} mark_cases=${CI_MARK_CASES.length} clock=${paintClock.from}..${paintClock.until}`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exitCode = 1;
  });
}
