// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve, relative, sep } from "node:path";
// ★ THE APP'S OWN MATCHER, NOT A MODEL OF IT. `resolvePath` below had to model
// Vercel because Vercel is not importable; React Router IS. Re-implementing route
// matching would put a second, drifting copy of the rules in the repo — and a
// matcher that disagrees with the router is worse than no matcher, because it
// disagrees silently. `matchPath` is a pure function and runs in the node env.
import { matchPath } from "react-router-dom";

/**
 * GUARD — every absolute URL this app ADVERTISES must actually RESOLVE.
 *
 * WHY THIS EXISTS
 * The same defect has now shipped four times in one file family, and every guard
 * we had missed all four — because each one checked the VALUE of a metadata
 * string and none of them checked whether the URL that string names could be
 * FETCHED.
 *
 *   - `robots.txt`, `sitemap.xml`, `llms.txt` and `favicon.svg` were all 404 at
 *     the site root. Vite builds with `base: "/app/"` and outputs into
 *     `dist/public/app/`, so every file in `public/` is served under `/app/`,
 *     and NOTHING is ever placed at the deployment root. Crawlers fetch
 *     `/robots.txt` and `/sitemap.xml` from the root by protocol and will never
 *     look under `/app/` — so no robots directive and no sitemap this project
 *     has ever written has reached a single crawler.
 *   - `og:image` was the identical defect, fixed separately in #612 by pointing
 *     the meta tag at `/app/og-image.png`.
 *
 * Every one of those was a correct string pointing at a path nothing served.
 *
 * WHAT THIS GUARD DOES DIFFERENTLY
 * It builds a model of what the deployment actually serves — the files that ship,
 * plus `vercel.json`'s redirect and rewrite tables — and then RESOLVES every
 * absolute URL the product advertises against that model. It is the difference
 * between "the string says /sitemap.xml" and "/sitemap.xml is served".
 *
 * ★ WHAT IT CANNOT CATCH is enumerated at the bottom of this file and is not
 * short. Read it before trusting a green run.
 */

const ROOT = process.cwd(); // vitest runs with cwd = lazytopper/
const REPO_ROOT = resolve(ROOT, "..");
const VERCEL_JSON = resolve(REPO_ROOT, "vercel.json");
const INDEX_HTML = resolve(ROOT, "index.html");
const PUBLIC_ROOT = resolve(ROOT, "public");
/** Read-only. This guard inspects the route table; it never edits App.tsx. */
const APP_TSX = resolve(ROOT, "src", "App.tsx");

/**
 * The host the product advertises. Note this is the host written into the files,
 * NOT necessarily the host the CDN canonicalises to — see LIMITS §6.
 */
const PRODUCT_HOST = "lazytopper.com";

/**
 * ★ THE BUILD MAPPING, AND WHY IT WAS ONCE THE WHOLE BUG.
 *
 * Until ROOT-URL-1 Vite built with a `/app/` base into a `dist/public/app` sub-folder
 * of the deployment's static root, so every `public/` file shipped under `/app/` and
 * NOTHING sat at the root — the four crawler files needed root rewrites to exist at all.
 *
 * ROOT-URL-1 (M1): `lazytopper/vite.config.ts` sets `base: "/"` and, in production,
 * `outDir: "../artifacts/lazytopper-app/dist/public"` — the Vercel project's Output
 * Directory itself. Therefore:
 *
 *     lazytopper/public/robots.txt   ->  /robots.txt
 *     lazytopper/index.html          ->  /index.html
 *
 * Derived from `vite.config.ts` (and pinned to the root below), so the model cannot
 * drift from what the build does. Every old `/app/...` URL is a permanent redirect in
 * vercel.json; RETIRED_BASE reads that prefix from the redirect rule itself.
 */
const VITE_BASE = /^\s*base:\s*"([^"]*)"/m.exec(readFileSync(resolve(ROOT, "vite.config.ts"), "utf8"))?.[1];
const SERVED_PREFIX = (VITE_BASE ?? "MISSING-BASE").replace(/\/$/, "");

/**
 * ★ SEO-FRESH-1 (owner ruling OR-A1-1) — THE SPA FALLBACK IS `__shell.html`, NOT
 * `index.html`. The root is now prerendered: `index.html` carries the landing body, so
 * it can no longer be what `/app/login` or `/app/me` are served. `applyPrerendered.ts`
 * writes a byte copy of the CLEAN built shell to `/app/__shell.html` on every build, and
 * the catch-all rewrite targets it. It is a BUILD-EMITTED file (not in `public/`), so
 * the model below adds it explicitly — exactly as it models `index.html`.
 */
const SPA_SHELL_SERVED = `${SERVED_PREFIX}/__shell.html`;

/** Both files that boot the SPA rather than being a page of their own. */
function isSpaShell(path: string): boolean {
  return path === `${SERVED_PREFIX}/index.html` || path === SPA_SHELL_SERVED;
}

// --------------------------------------------------------------------------
// 1 · THE MODEL OF WHAT IS SERVED
// --------------------------------------------------------------------------

const SKIP_DIRS = new Set(["node_modules", "dist", ".git", "coverage", ".vite"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** Every URL path the deployment serves as a real static file. */
function servedFiles(): Set<string> {
  const paths = new Set<string>();
  if (existsSync(INDEX_HTML)) {
    paths.add(`${SERVED_PREFIX}/index.html`);
    // Emitted from index.html by applyPrerendered.ts on every build (see SPA_SHELL_SERVED).
    paths.add(SPA_SHELL_SERVED);
  }
  if (existsSync(PUBLIC_ROOT)) {
    for (const abs of walk(PUBLIC_ROOT)) {
      const rel = relative(PUBLIC_ROOT, abs).split(sep).join("/");
      paths.add(`${SERVED_PREFIX}/${rel}`);
    }
  }
  return paths;
}

interface Rule {
  source: string;
  destination: string;
}

/**
 * STAGING-API-ORIGIN-1 — true ONLY for a rule gated on BOTH a `.vercel.app` host suffix AND the
 * `lt_api_staging=1` cookie (the two preview-only staging proxies). Such a rule can never apply to a
 * production request (host www.lazytopper.com), so the model leaves it out. Every OTHER conditional
 * rule — e.g. one keyed on host www — stays in the model and is checked like any other rule.
 */
function isPreviewOnlyStagingRule(rule: { has?: unknown; missing?: unknown }): boolean {
  if (rule.missing !== undefined || !Array.isArray(rule.has)) return false;
  const has = rule.has as Array<{ type?: unknown; key?: unknown; value?: unknown }>;
  const val = (v: unknown, k: string) => (v && typeof v === "object" ? (v as Record<string, unknown>)[k] : undefined);
  const hostGate = has.some((c) => c.type === "host" && val(c.value, "suf") === ".vercel.app");
  const cookieGate = has.some((c) => c.type === "cookie" && c.key === "lt_api_staging" && val(c.value, "eq") === "1");
  return hostGate && cookieGate;
}

function readVercelConfig(): { redirects: Rule[]; rewrites: Rule[] } {
  const raw = JSON.parse(readFileSync(VERCEL_JSON, "utf8"));
  return {
    redirects: (raw.redirects ?? []) as Rule[],
    rewrites: ((raw.rewrites ?? []) as Array<Rule & { has?: unknown; missing?: unknown }>).filter(
      (w) => !isPreviewOnlyStagingRule(w),
    ),
  };
}

/**
 * ROOT-URL-1 — the retired base, read from the permanent redirect whose job it is (the
 * rule whose destination is the root), never restated as a literal here. Every probe of
 * an old URL below is built from it.
 */
const RETIRED_BASE: string = (() => {
  const rule = readVercelConfig().redirects.find((r) => r.destination === "/");
  if (!rule) throw new Error("vercel.json has no redirect to the root — the retired base is unknown");
  return rule.source;
})();

/**
 * Match a Vercel `source` pattern against a path.
 *
 * Supports the two forms this repo uses: a literal path, and a `:name*`
 * catch-all. `:name` (single segment) is supported for completeness. Returns the
 * captured params, or null when the pattern does not match.
 *
 * ⚠ This is a MODEL of Vercel's matcher, not Vercel's matcher. It is deliberately
 * strict: an unsupported pattern construct throws rather than silently failing to
 * match, because a silent non-match would make an unreachable path look reachable.
 *
 * ★★★ THIS MODEL ONCE DIVERGED FROM VERCEL, AND THE DIVERGENCE SHIPPED A 404.
 * It modelled `:name*` as `(.*)`, which matches a trailing slash. Vercel compiles
 * `source` with path-to-regexp, where `:name*` matches a sequence of SEGMENTS and
 * does NOT match a path ending in "/". So the model called
 * `/questions/class-10/science/light-reflection-and-refraction/` reachable while
 * the real preview returned 404 (X-Vercel-Error: NOT_FOUND, X-Vercel-Id: bom1) —
 * a green guard over a dead URL. The direction of the error is the dangerous one:
 * the model was MORE PERMISSIVE than Vercel, so it could only ever hide a 404,
 * never invent one.
 *
 * `:name*` is therefore modelled as segments-with-no-trailing-slash. Proof that
 * the SOURCE is what fails to match, rather than the destination failing to
 * resolve: `/app/practice/` also 404s, and `/app/:path*`'s destination is the
 * LITERAL, existing file `/app/index.html`.
 */
function matchSource(source: string, path: string): Record<string, string> | null {
  if (!source.startsWith("/")) {
    throw new Error(`unsupported vercel source (must start with "/"): ${source}`);
  }
  // ROOT-URL-1: a small tokenizer, not a split on "/". A `:name(pattern)` group may now
  // carry a lookahead that itself contains "/" and parentheses — the retired-base redirect
  // `/app/:path((?!assets/).*)` and the root catch-all
  // `/:path((?!_vercel/|__asset-not-found__).*)` — so the group is read by balancing its
  // parentheses. Anything outside a group that is regex syntax still THROWS.
  const names: string[] = [];
  let regexSrc = "";
  let i = 0;
  while (i < source.length) {
    const c = source[i];
    if (c === ":") {
      const name = /^:([A-Za-z0-9_]+)/.exec(source.slice(i));
      if (!name) throw new Error(`unsupported vercel source construct ":" in "${source}"`);
      names.push(name[1]);
      i += name[0].length;
      if (source[i] === "(") {
        let depth = 0;
        let j = i;
        for (; j < source.length; j++) {
          if (source[j] === "\\") {
            j++;
            continue;
          }
          if (source[j] === "(") depth++;
          else if (source[j] === ")" && --depth === 0) break;
        }
        if (depth !== 0) throw new Error(`unbalanced :param(pattern) group in "${source}"`);
        const pattern = source.slice(i + 1, j);
        // A capturing group inside the pattern would shift every param index below.
        if (/\((?!\?)/.test(pattern)) {
          throw new Error(`capturing group inside :param(pattern) in "${source}" — use (?:...)`);
        }
        regexSrc += `(${pattern})`;
        i = j + 1;
      } else if (source[i] === "*") {
        // ★ SEGMENTS, AND NEVER A TRAILING SLASH — see the divergence note above.
        regexSrc += "((?:[^/]+(?:/[^/]+)*)?)";
        i++;
      } else {
        regexSrc += "([^/]+)";
      }
      continue;
    }
    if (/[()^$?+*[\]{}|\\]/.test(c)) {
      throw new Error(
        `unsupported vercel source construct (regex) in "${source}" — this guard ` +
          `models literal, :param, :param* and :param(pattern) only. Extend ` +
          `matchSource() or the guard will mis-report reachability.`,
      );
    }
    regexSrc += c === "." ? "\\." : c;
    i++;
  }

  const m = new RegExp(`^${regexSrc}$`).exec(path);
  if (!m) return null;
  const params: Record<string, string> = {};
  names.forEach((n, idx) => {
    params[n] = m[idx + 1];
  });
  return params;
}

function applyParams(destination: string, params: Record<string, string>): string {
  return destination.replace(/:([A-Za-z0-9_]+)\*?/g, (whole, name: string) =>
    name in params ? params[name] : whole,
  );
}

type Resolution =
  | { kind: "file"; path: string }
  | { kind: "proxy"; destination: string }
  | { kind: "redirect"; to: string; then: Resolution }
  | { kind: "unreachable"; path: string; reason: string };

/**
 * ★★ RESOLUTION ORDER — verified against Vercel's current documentation, not
 * assumed.
 *
 * `vercel.json` reference, §rewrites: "The `source` property should NOT be a file
 * because PRECEDENCE IS GIVEN TO THE FILESYSTEM PRIOR TO REWRITES BEING APPLIED."
 * The same page describes `rewrites` as the replacement for the legacy
 * `handle: "filesystem"` phase, "which checks the filesystem by default", and
 * states that rules are processed in array order, so catch-alls belong last.
 *
 * So: redirects -> filesystem -> rewrites (first match wins) -> 404.
 *
 * ★ THIS ORDER IS ALSO PROVEN LIVE BY THIS VERY DEPLOYMENT. `/app/robots.txt`
 * returns 200 with the real robots body even though the rewrite
 * `/app/:path* -> /app/index.html` would otherwise swallow it. The filesystem
 * beat the rewrite. That is the ordering, observed rather than believed — and it
 * is why rewriting a ROOT path to an `/app/` file works: the destination is a
 * real file, so the SPA catch-all never sees it.
 */
function resolvePath(path: string, depth = 0): Resolution {
  if (depth > 5) {
    return { kind: "unreachable", path, reason: "redirect/rewrite loop" };
  }
  const { redirects, rewrites } = readVercelConfig();
  const files = servedFiles();

  // Directory requests serve index.html.
  const asFile = path.endsWith("/") ? `${path}index.html` : path;

  // 1 · redirects
  for (const r of redirects) {
    const params = matchSource(r.source, path);
    if (params) {
      const to = applyParams(r.destination, params);
      return { kind: "redirect", to, then: resolvePath(to, depth + 1) };
    }
  }

  // 2 · filesystem — beats every rewrite
  if (files.has(asFile)) return { kind: "file", path: asFile };

  // 3 · rewrites, first match wins
  for (const w of rewrites) {
    const params = matchSource(w.source, path);
    if (params) {
      const dest = applyParams(w.destination, params);
      if (/^https?:\/\//.test(dest)) return { kind: "proxy", destination: dest };
      const destFile = dest.endsWith("/") ? `${dest}index.html` : dest;
      if (files.has(destFile)) return { kind: "file", path: destFile };
      return {
        kind: "unreachable",
        path,
        reason: `rewrite -> ${dest}, which is not a file that ships`,
      };
    }
  }

  // 4 · nothing served it
  return {
    kind: "unreachable",
    path,
    reason: "no redirect, no file, no rewrite matched",
  };
}

/** Flatten a resolution to a yes/no, following redirects to their end. */
function isReachable(r: Resolution): boolean {
  if (r.kind === "file" || r.kind === "proxy") return true;
  if (r.kind === "redirect") return isReachable(r.then);
  return false;
}

function describeResolution(r: Resolution): string {
  if (r.kind === "file") return `file ${r.path}`;
  if (r.kind === "proxy") return `proxy ${r.destination}`;
  if (r.kind === "redirect") return `redirect -> ${r.to} => ${describeResolution(r.then)}`;
  return `UNREACHABLE (${r.reason})`;
}

// --------------------------------------------------------------------------
// 2 · WHAT THE APP ADVERTISES
// --------------------------------------------------------------------------

interface Advertised {
  url: string;
  path: string;
  origin: string; // which file advertised it
}

function toAdvertised(url: string, origin: string): Advertised | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  return { url, path: u.pathname, origin };
}

/**
 * ★ index.html is read from SOURCE, but the URLs that matter are the ones Vite
 * EMITS. Vite rewrites root-relative asset attributes through `base`, so the
 * source `href="/favicon.svg"` ships as `href="/app/favicon.svg"` (confirmed
 * against the live build). Absolute `https://` URLs in `content="..."` are NOT
 * touched by Vite and ship verbatim. This function therefore collects only the
 * absolute URLs, which are the ones that pass through unchanged — see LIMITS §5.
 */
function advertisedFromIndexHtml(): Advertised[] {
  const html = readFileSync(INDEX_HTML, "utf8");
  const out: Advertised[] = [];
  const patterns: Array<[RegExp, string]> = [
    [/<link\s+rel="canonical"\s+href="([^"]+)"/i, "index.html rel=canonical"],
    [/<meta\s+property="og:image"\s+content="([^"]+)"/i, "index.html og:image"],
    [/<meta\s+name="twitter:image"\s+content="([^"]+)"/i, "index.html twitter:image"],
    [/<meta\s+property="og:url"\s+content="([^"]+)"/i, "index.html og:url"],
  ];
  for (const [re, origin] of patterns) {
    const m = html.match(re);
    if (m) {
      const a = toAdvertised(m[1], origin);
      if (a) out.push(a);
    }
  }
  return out;
}

function advertisedFromRobots(): Advertised[] {
  const file = join(PUBLIC_ROOT, "robots.txt");
  if (!existsSync(file)) return [];
  const out: Advertised[] = [];
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*Sitemap:\s*(\S+)/i);
    if (m) {
      const a = toAdvertised(m[1], "robots.txt Sitemap:");
      if (a) out.push(a);
    }
  }
  return out;
}

function advertisedFromSitemap(): Advertised[] {
  const file = join(PUBLIC_ROOT, "sitemap.xml");
  if (!existsSync(file)) return [];
  const xml = readFileSync(file, "utf8");
  const out: Advertised[] = [];
  for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    const a = toAdvertised(m[1], "sitemap.xml <loc>");
    if (a) out.push(a);
  }
  return out;
}

function advertisedFromLlms(): Advertised[] {
  const file = join(PUBLIC_ROOT, "llms.txt");
  if (!existsSync(file)) return [];
  const txt = readFileSync(file, "utf8");
  const out: Advertised[] = [];
  for (const m of txt.matchAll(/https?:\/\/[^\s<>")]+/gi)) {
    const a = toAdvertised(m[0].replace(/[.,]$/, ""), "llms.txt");
    if (a) out.push(a);
  }
  return out;
}

function allAdvertised(): Advertised[] {
  return [
    ...advertisedFromIndexHtml(),
    ...advertisedFromRobots(),
    ...advertisedFromSitemap(),
    ...advertisedFromLlms(),
  ];
}

/** Only our own host is this guard's business; third-party URLs are not ours to serve. */
function ownHost(a: Advertised): boolean {
  const h = new URL(a.url).hostname.toLowerCase();
  return h === PRODUCT_HOST || h === `www.${PRODUCT_HOST}`;
}

/**
 * ★★ QUARANTINE — paths this project ADVERTISES that DO NOT RESOLVE, recorded
 * rather than fixed, because which routes belong in a sitemap is the owner's
 * ruling and not a guard's.
 *
 * ★★ IT IS NOW EMPTY, AND THAT IS THE POINT — the self-cleaning mechanism worked.
 *
 * #613 quarantined three `sitemap.xml` <loc> entries that pointed at ROOT paths
 * for routes existing only under `/app/`. Measured live 2026-08-05 against
 * `www.lazytopper.com`, each returned 404 while its `/app/` twin returned 200:
 *
 *   /topic-hub                  404   ( /app/topic-hub                 200 )
 *   /highly-probable/10/Maths   404   ( /app/highly-probable/10/Maths  200 )
 *   /practice/10/Maths          404   ( /app/practice/10/Maths         200 )
 *
 * META-3 fixed the sitemap, so nothing advertises those three paths any more —
 * and the "quarantine may only contain paths something actually advertises"
 * assertion below went RED on the stale entries and demanded their deletion. The
 * exemption could not quietly outlive the defect. That is exactly the decay mode
 * this list was shaped to prevent, caught by its own guard on the first run.
 *
 * ⚠ KEEP THE MECHANISM. An empty Map costs nothing and the next owner-ruling-
 * pending defect has somewhere honest to live. Both assertions below still run.
 */
const QUARANTINE = new Map<string, string>([]);

// --------------------------------------------------------------------------
// 2b · THE ROUTE TABLE — the layer HTTP status cannot see
// --------------------------------------------------------------------------

/**
 * ★★★ WHY THIS SECTION EXISTS: "IT RETURNS 200" IS NOT "THE ROUTE EXISTS".
 *
 * LIMITS §8 of this file (see the bottom) named this as its biggest hole, proven
 * by mutation: #613 pointed a sitemap <loc> at `/app/this-route-does-not-exist`
 * and this guard stayed GREEN. It was not a modelling error — production returns
 * 200 there too. `/app/:path(.*) -> /app/index.html` means EVERY path under `/app/`
 * serves the SPA shell, so an HTTP check, a `resolvePath` check, and a live curl
 * all agree on 200 for a route that does not exist. Google would index an empty
 * shell and count it against the site.
 *
 * The only thing that can tell a real route from the shell is the ROUTE TABLE.
 * So this section reads `src/App.tsx` and resolves each advertised path against
 * the `<Route path="...">` declarations, using React Router's own `matchPath`.
 *
 * ★★ AND THE ROUTER HAS THE IDENTICAL TRAP ONE LAYER UP.
 * `<Route path="*" element={<HomeRedirect />} />` is a catch-all: ask React
 * Router "does /complete-nonsense match a route?" and the honest answer is YES.
 * A guard that used the raw route list would be exactly as blind as the HTTP
 * check it replaces — it would just fail one layer higher up. The catch-all is
 * therefore EXCLUDED from the matchable set, and the test below PROVES the
 * exclusion is load-bearing by asserting that `"*"` really does match nonsense.
 */

/**
 * ★ main.tsx: `<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>`,
 * and `vite.config.ts` sets `base: "/"` (ROOT-URL-1). So the router's basename is
 * empty and every `<Route path>` in App.tsx IS the URL path: `/exam-trends` is the
 * route `/exam-trends`. This mirrors SERVED_PREFIX and is derived from the same vite
 * `base` — they move together or both are wrong.
 */
const ROUTER_BASENAME = SERVED_PREFIX;

/**
 * ★ THE HOST THE CDN ACTUALLY SERVES, recorded as a MEASUREMENT, not derived.
 *
 * The apex-to-www 308 is a Vercel *dashboard* rule — it runs before `vercel.json`
 * and is invisible to this repo (LIMITS §2). So this constant cannot be computed
 * from anything checked in; it is an observation, and it is written down here
 * with the observation attached so the next reader can re-run it rather than
 * trust it. Measured 2026-08-05, `curl -sL -o /dev/null -w '%{num_redirects}'`:
 *
 *     https://lazytopper.com/         200, 2 redirects -> www.lazytopper.com/app/
 *     https://www.lazytopper.com/     200, 1 redirect  -> www.lazytopper.com/app/
 *     https://www.lazytopper.com/app/ 200, 0 redirects
 *
 * (Those are the PRE-ROOT-URL-1 measurements, kept as the record they are. After it,
 * the www host is unchanged and `/` serves with 0 redirects; `/app/` is one 308 to `/`.)
 */
const CANONICAL_HOST = `www.${PRODUCT_HOST}`;

/**
 * Comments removed, for ROUTE COUNTING ONLY.
 *
 * ⚠ THIS IS NOT OPTIONAL TIDYING — IT IS THE DIFFERENCE BETWEEN A REAL AND A
 * PHANTOM ROUTE. App.tsx's own header prose says "alongside their <Route>
 * entries below", and a naive scan counts that sentence as a route. The first
 * run of this guard found exactly that: 51 `<Route` occurrences, 50 real ones.
 *
 * A phantom route is the DANGEROUS direction of error. A missed route makes a
 * live URL look dead — loud, and someone fixes it. A phantom route invented from
 * a comment could make a DEAD <loc> look alive, which is the precise failure this
 * whole section exists to prevent.
 *
 * The stripper is crude on purpose: it never has to preserve semantics, only to
 * stop prose from being read as JSX. The `[^:]` guard keeps `https://` intact so
 * a URL in a string literal is not mistaken for a line comment.
 */
function stripComments(src: string): string {
  return src
    // Block comments, including the JSX `{/* … */}` form.
    //
    // ⚠⚠ THE `(^|[\s{])` PREFIX IS LOAD-BEARING, AND IT WAS LEARNED THE HARD WAY.
    // Without it, the ROUTE PATH `"/login/*"` contains a literal `/*` that opens a
    // fake block comment, which then runs to the next `*/` and swallows every
    // route in between. Measured on the first attempt: 12 real routes silently
    // deleted, and `/app/pricing` — a URL this very sitemap advertises — reported
    // as a dead route. A real block comment is always preceded by start-of-line,
    // whitespace, or `{`; `/login/*` is preceded by `n`.
    .replace(/(^|[\s{])\/\*[\s\S]*?\*\//gm, "$1")
    // Line comments. The `[^:]` guard keeps `https://` inside a string literal
    // from being read as one.
    .replace(/(^|[^:])\/\/[^\n]*/gm, "$1");
}

/**
 * Every `path="..."` literal declared on a `<Route>` element.
 *
 * ⚠ A STATIC PARSE, deliberately. Importing App.tsx would drag in ~80 lazy page
 * modules, Firebase, and a DOM. Two rules keep it honest:
 *
 *   - `<Route` must be followed by WHITESPACE. A real element always has
 *     attributes after it; the prose form `<Route>` does not. Combined with the
 *     comment strip above, this is what separates elements from sentences.
 *   - the caller pins `paths.length === routeTags`, so a `<Route>` this parser
 *     cannot read is RED rather than silently absent.
 *
 * ★ Pure and exported-by-argument so the test below can run it on a fixture. A
 * parser only ever exercised on the real file cannot be shown to reject anything.
 */
function parseRoutePaths(src: string): { paths: string[]; routeTags: number } {
  const chunks = stripComments(src).split(/<Route(?=\s)/).slice(1);
  const paths: string[] = [];
  for (const chunk of chunks) {
    // Stop at `element=`: a <Route>'s path is always its first attribute in this
    // file, and cutting there stops a nested <Route> inside an element prop from
    // leaking its path into the parent's slot.
    const head = chunk.split(/\belement\s*=/)[0];
    const m = head.match(/\bpath="([^"]+)"/);
    if (m) paths.push(m[1]);
  }
  return { paths, routeTags: chunks.length };
}

function declaredRoutePaths(): { paths: string[]; routeTags: number } {
  return parseRoutePaths(readFileSync(APP_TSX, "utf8"));
}

/** The catch-all, which matches everything and therefore proves nothing. */
const CATCH_ALL = "*";

/** Route patterns a URL may legitimately resolve to. `"*"` is NOT one of them. */
function matchableRoutePatterns(): string[] {
  return declaredRoutePaths().paths.filter((p) => p !== CATCH_ALL);
}

/** URL path -> router path. `/app/` is the router's `/`. Null if outside the basename. */
function toRouterPath(urlPath: string): string | null {
  if (urlPath === ROUTER_BASENAME) return "/";
  if (!urlPath.startsWith(`${ROUTER_BASENAME}/`)) return null;
  const rest = urlPath.slice(ROUTER_BASENAME.length);
  return rest === "/" ? "/" : rest;
}

interface RouteVerdict {
  ok: boolean;
  routerPath: string | null;
  pattern?: string;
  reason?: string;
}

function resolveAgainstRouteTable(urlPath: string): RouteVerdict {
  const routerPath = toRouterPath(urlPath);
  if (routerPath === null) {
    return {
      ok: false,
      routerPath: null,
      reason:
        `"${urlPath}" is outside the router basename "${ROUTER_BASENAME}" — no ` +
        `<Route> can ever match it, whatever the CDN returns`,
    };
  }
  for (const pattern of matchableRoutePatterns()) {
    if (matchPath(pattern, routerPath)) return { ok: true, routerPath, pattern };
  }
  return {
    ok: false,
    routerPath,
    reason:
      `no <Route path> in src/App.tsx matches "${routerPath}". The "${CATCH_ALL}" ` +
      `catch-all is deliberately excluded: it matches everything, so counting it ` +
      `would make a dead route look alive — the exact defect this check exists for`,
  };
}

/**
 * ★★ THE STATIC-PAGE ESCAPE, AND WHY THE ROUTE CHECK NEEDS ONE (ENGINE-0).
 *
 * The route-table check above exists for ONE stated reason:
 * `/app/:path(.*) -> /app/index.html` makes EVERY path under `/app/` return the SPA
 * shell, so a 200 proves nothing and only React Router's table can tell a real
 * route from an empty shell.
 *
 * That reasoning is about the SHELL. It does not reach a URL that resolves to a
 * REAL STATIC FILE, because there is no shell in the picture: the bytes on the
 * wire ARE the page. ENGINE-0 shipped exactly that — pre-rendered question pages
 * under `public/questions/**`, reached at the root through a dedicated rewrite,
 * whose entire purpose was to be readable by a crawler that runs no JavaScript.
 *
 * ★★ THAT ARC WAS RETIRED (RETIRE-1). The pages, the rewrite and the sitemap
 * entry are all gone, so nothing is classified as a static page today and the
 * loop below iterates an EMPTY list — honestly, not vacuously: no assertion here
 * ever required it to be non-empty. The escape is KEPT because it is generic,
 * keying on "a real file that is not the SPA shell" rather than on any URL
 * prefix, and the notes route that supersedes the arc is expected to be
 * pre-rendered in the same way. Such a URL has no
 * `<Route>` and must never have one; demanding it prove otherwise would be this
 * check firing outside the defect it was built for.
 *
 * ⚠ THE EXEMPTION IS DELIBERATELY NARROW, AND THE SECOND CLAUSE IS THE WHOLE
 * POINT. Without `!== /app/index.html`, every SPA path would qualify — the
 * catch-all rewrite lands them all on index.html as `kind: "file"` — and this
 * one function would exempt the entire site, re-opening LIMITS §8 in a single
 * line. It returns true ONLY for a file that is not the shell.
 */
function servedAsStaticPage(urlPath: string): boolean {
  const r = resolvePath(urlPath);
  return r.kind === "file" && !isSpaShell(r.path);
}

// --------------------------------------------------------------------------
// 3 · THE ASSERTIONS
// --------------------------------------------------------------------------

describe("crawler reachability — every URL the app advertises resolves to something served", () => {
  it("the resolver is not dead — it distinguishes served from unserved, and filesystem beats rewrite", () => {
    // ★ A CONTROL. Without this, a resolver that returned "reachable" for
    // everything would sit green forever and this whole file would assert nothing.

    // ROOT-URL-1: the model reads the root base from vite.config.ts — pin it, so a
    // config the model mis-parses cannot quietly re-introduce a prefix.
    expect(VITE_BASE, "vite.config.ts base").toBe("/");
    expect(SERVED_PREFIX).toBe("");

    // Known-served: a real file at the served root.
    expect(resolvePath("/robots.txt").kind).toBe("file");

    // ★ FILESYSTEM BEATS REWRITE. The root catch-all `/:path(...) -> /__shell.html`
    // would swallow this if rewrites ran first. It resolves to the real file.
    const robots = resolvePath("/robots.txt");
    expect(robots.kind === "file" && robots.path).toBe("/robots.txt");

    // A ROUTED path with no file behind it still reaches the shell (SOFT404-1: the shell
    // rules are generated from the router's table).
    const spa = resolvePath("/login");
    expect(spa.kind === "file" && spa.path).toBe(SPA_SHELL_SERVED);

    // Known-UNSERVED: proves the resolver can actually say no. SOFT404-1 removed the root
    // catch-all, so a path the app does not route is unserved (HTTP 404 + 404.html), as is
    // a missing hashed asset and the 404 sentinel itself.
    for (const unserved of [
      "/assets/definitely-not-a-real-chunk.js",
      "/__asset-not-found__",
      "/some-client-route",
      "/this-does-not-exist-xyz",
      "/llms-full.txt",
      "/cbse/class-99",
    ]) {
      expect(resolvePath(unserved).kind, unserved).toBe("unreachable");
      expect(isReachable(resolvePath(unserved)), unserved).toBe(false);
    }

    // The external proxies resolve as proxies, not as files or 404s.
    expect(resolvePath("/api/health").kind).toBe("proxy");
    expect(resolvePath("/shared-api/anything").kind).toBe("proxy");
  });

  it("the extractors are not dead — each source really yields the URLs it should", () => {
    // A reachability check over an EMPTY list of advertised URLs passes vacuously.
    // Name the subject on every run, green included.
    const ads = allAdvertised();
    // eslint-disable-next-line no-console
    console.log(
      `CRAWLER_REACHABILITY_SCOPE: advertised=${ads.length} ` +
        `served_files=${servedFiles().size} quarantined=${QUARANTINE.size} ` +
        `sources=index.html,robots.txt,sitemap.xml,llms.txt`,
    );

    expect(advertisedFromIndexHtml().length, "no absolute URLs found in index.html").toBeGreaterThan(0);
    expect(advertisedFromRobots().length, "robots.txt advertises no Sitemap:").toBeGreaterThan(0);
    expect(advertisedFromSitemap().length, "sitemap.xml yielded no <loc>").toBeGreaterThan(0);
    expect(advertisedFromLlms().length, "llms.txt yielded no URLs").toBeGreaterThan(0);

    // Every advertised URL must be on our own host — a URL we do not serve is one
    // we cannot make resolve.
    for (const a of ads) {
      expect(ownHost(a), `${a.origin} advertises a foreign host: ${a.url}`).toBe(true);
    }
  });

  it("★ THE POINT — the four crawler-facing files resolve AT THE ROOT, where crawlers look", () => {
    // Crawlers fetch these from `/` by protocol and never look under a sub-path.
    // Before CRAWL-1 all four were 404 at the root while their prefixed twins
    // returned 200 — correct files on an unreachable path.
    //
    // ★ ROOT-URL-1: "reachable" is no longer enough. With the catch-all at the root, a
    // MISSING robots.txt would still be "reachable" — as the HTML shell, with 200. Each
    // must resolve to ITS OWN FILE.
    for (const p of ["/robots.txt", "/sitemap.xml", "/llms.txt", "/favicon.svg"]) {
      const r = resolvePath(p);
      expect(
        r.kind === "file" && r.path,
        `${p} does not resolve to its own file — crawlers fetch this from the site ROOT. ` +
          `Resolution: ${describeResolution(r)}`,
      ).toBe(p);
    }
  });

  it("every advertised URL resolves, except the quarantined ones", () => {
    const broken: string[] = [];
    for (const a of allAdvertised()) {
      if (!ownHost(a)) continue;
      if (QUARANTINE.has(a.path)) continue;
      const r = resolvePath(a.path);
      if (!isReachable(r)) {
        broken.push(`  ${a.origin}  ${a.url}\n      ${describeResolution(r)}`);
      }
    }
    expect(
      broken,
      `the app advertises ${broken.length} URL(s) that nothing serves. A correct ` +
        `string pointing at a path that 404s is this project's most-repeated ` +
        `defect:\n${broken.join("\n")}`,
    ).toEqual([]);
  });

  it("⚠ the quarantine is honest and self-cleaning — every entry is still genuinely broken", () => {
    // ★ A quarantine nobody re-checks becomes a permanent exemption, which is
    // exactly how the previous guards decayed into passing on a broken tree.
    const stale: string[] = [];
    for (const [path, why] of QUARANTINE) {
      if (isReachable(resolvePath(path))) {
        stale.push(`  ${path} — recorded as broken (${why}) but now RESOLVES`);
      }
    }
    expect(
      stale,
      `${stale.length} quarantine entr(y/ies) are stale — the path now resolves, so ` +
        `delete the entry from QUARANTINE and let the real assertion cover it:\n${stale.join("\n")}`,
    ).toEqual([]);

    // And the quarantine may only contain paths something actually advertises —
    // otherwise it silently accumulates entries for URLs nobody references.
    const advertisedPaths = new Set(allAdvertised().map((a) => a.path));
    for (const path of QUARANTINE.keys()) {
      expect(
        advertisedPaths.has(path),
        `${path} is quarantined but nothing advertises it — delete the entry`,
      ).toBe(true);
    }
  });

  it("★★ the load-bearing backend proxies are present and unshadowed", () => {
    // `/api/*` and `/shared-api/*` proxy the live backend. A new rewrite placed
    // above them, or a literal rule that captured their prefix, would take the
    // product down. Assert both still resolve as proxies AND that nothing earlier
    // in the array claims them.
    const { rewrites } = readVercelConfig();
    for (const probe of ["/api/health", "/shared-api/anything"]) {
      const firstMatch = rewrites.find((w) => matchSource(w.source, probe) !== null);
      expect(firstMatch, `no rewrite matches ${probe}`).toBeDefined();
      expect(
        /^https?:\/\//.test((firstMatch as Rule).destination),
        `${probe} is claimed by "${(firstMatch as Rule).source}" -> ` +
          `"${(firstMatch as Rule).destination}", which is not the external backend ` +
          `proxy. A rewrite is shadowing the API.`,
      ).toBe(true);
    }
  });

  it("★★ a routed path matches WITH a trailing slash (SLASH-1, kept by SOFT404-1)", () => {
    // SLASH-1. `/app/:path*` compiled to SEGMENTS and did not match a path ending in "/", so
    // every SPA deep link 404d when written with a trailing slash (measured live 2026-08-31).
    // The cure was the `(.*)` form. SOFT404-1 replaced the catch-all with one rule per
    // ROUTER path, each ending `/?)`, so the trailing slash must still resolve.
    //
    // ★ The destination could not have been at fault: the shell is a LITERAL, always-present
    // file. If it cannot fail and the request still 404s, the SOURCE failed to match.
    for (const probe of ["/pricing/", "/exam-trends/", "/practice-hub/", "/me/"]) {
      const r = resolvePath(probe);
      expect(r.kind === "file", `${probe} must resolve to a file`).toBe(true);
    }
    // The ones with no prerendered file land on the clean shell.
    for (const probe of ["/me/", "/login/", "/tutor/10/Maths/"]) {
      const r = resolvePath(probe);
      expect(r.kind === "file" && r.path, `${probe} must resolve to the SPA shell`).toBe(SPA_SHELL_SERVED);
    }

    // ★ CONTROL — the slashless twins already worked and must NOT regress. Without
    // this, a rule that matched nothing would still fail the loop above for the
    // wrong reason, and a rule that matched everything would look like a fix.
    for (const probe of ["/me", "/login", "/tutor/10/Maths"]) {
      const r = resolvePath(probe);
      expect(r.kind === "file" && r.path, `CONTROL ${probe} regressed`).toBe(SPA_SHELL_SERVED);
    }

    // ★ CONTROL THE OTHER WAY — a trailing slash must not rescue a path the app does not route.
    for (const probe of ["/this-does-not-exist-xyz/", "/practice/", "/notes/"]) {
      expect(isReachable(resolvePath(probe)), probe).toBe(false);
    }
  });
});

/**
 * ★★ ROOT-URL-1 (M2) — EVERY OLD `/app/...` URL IS ONE PERMANENT REDIRECT TO ITS ROOT TWIN.
 *
 * Ads, sitelinks, Google's index, QR hand-offs, emails and Razorpay URLs all carry the old
 * base, so these redirects must keep working forever. Exactly ONE hop (no chain through
 * the shell), permanent (308), and the old hashed-asset URLs are the ONE exception: they
 * must 404 into chunk recovery, never redirect — an old tab that asked for an old chunk
 * and got a redirect to a missing root chunk would loop rather than recover.
 *
 * The query string is not modelled here (Vercel passes it through a redirect); that half
 * is proven on the Vercel preview with a `gclid` probe.
 */
describe("ROOT-URL-1 — the retired base redirects, once, permanently", () => {
  const raw = JSON.parse(readFileSync(VERCEL_JSON, "utf8")) as {
    redirects: Array<Rule & { permanent?: boolean; statusCode?: number }>;
  };

  it("the retired-base redirects are exactly two, both permanent (plus the SOCIAL-1 share links, temporary)", () => {
    expect(RETIRED_BASE, "the retired base is a single path segment").toMatch(/^\/[a-z]+$/);
    expect(raw.redirects.map((r) => [r.source, r.destination, r.permanent])).toEqual([
      // SOCIAL-1 — owner's short share links, temporary so the targets can change
      ["/whatsapp", "https://whatsapp.com/channel/0029Vb8hcIcKmCPVMpgEwi1P", false],
      ["/telegram", "https://telegram.me/lazytopper_cbse", false],
      ["/discord", "https://discord.gg/rqv5vGxwYX", false],
      [RETIRED_BASE, "/", true],
      [`${RETIRED_BASE}/:path((?!assets/).*)`, "/:path", true],
    ]);
    for (const r of raw.redirects) expect(r.statusCode, "a statusCode would override the 308").toBeUndefined();
  });

  it("★ each old page URL resolves in ONE hop to its root twin, which is then served", () => {
    const cases: Array<[string, string]> = [
      [RETIRED_BASE, "/"],
      [`${RETIRED_BASE}/`, "/"],
      [`${RETIRED_BASE}/pricing`, "/pricing"],
      [`${RETIRED_BASE}/pricing/`, "/pricing/"],
      [`${RETIRED_BASE}/check-improve`, "/check-improve"],
      [`${RETIRED_BASE}/notes/trigonometry`, "/notes/trigonometry"],
      [`${RETIRED_BASE}/legal/terms`, "/legal/terms"],
      [`${RETIRED_BASE}/u/abc123`, "/u/abc123"],
      [`${RETIRED_BASE}/robots.txt`, "/robots.txt"],
      [`${RETIRED_BASE}/sitemap.xml`, "/sitemap.xml"],
      [`${RETIRED_BASE}/version.json`, "/version.json"],
      [`${RETIRED_BASE}/visuals/maths/x.html`, "/visuals/maths/x.html"],
    ];
    for (const [from, to] of cases) {
      const r = resolvePath(from);
      expect(r.kind, `${from} must redirect`).toBe("redirect");
      if (r.kind !== "redirect") continue;
      expect(r.to, from).toBe(to);
      expect(r.then.kind, `${from} -> ${to} must not redirect AGAIN (one hop)`).not.toBe("redirect");
    }
    // ★ CONTROL — paths that merely start with the same letters are not the retired base.
    for (const notRetired of [`${RETIRED_BASE}lication`, `${RETIRED_BASE}s/x`]) {
      expect(resolvePath(notRetired).kind, notRetired).not.toBe("redirect");
    }
  });

  it("★★ an old hashed-asset URL is NOT redirected — it dead-ends in a 404", () => {
    for (const probe of [`${RETIRED_BASE}/assets/index-Bsujrqdi.js`, `${RETIRED_BASE}/assets/x.css`]) {
      const r = resolvePath(probe);
      expect(r.kind, `${probe} must never redirect: ${describeResolution(r)}`).toBe("unreachable");
      const claimed = readVercelConfig().rewrites.find((w) => matchSource(w.source, probe) !== null);
      expect(claimed?.destination, probe).toBe("/__asset-not-found__");
    }
  });
});

describe("route reachability — every advertised URL names a REAL route, not just a 200", () => {
  it("★★ THE CONTROL — the catch-all really does match nonsense, which is why it is excluded", () => {
    // ★ THIS IS THE LOAD-BEARING TEST OF THIS WHOLE SECTION. If `"*"` did NOT
    // match everything, excluding it would be decoration and the route check
    // below would be passing for the wrong reason. Assert the trap is real
    // BEFORE relying on the defence against it.
    expect(
      matchPath(CATCH_ALL, "/complete-nonsense-no-route-exists"),
      `<Route path="${CATCH_ALL}"> is expected to match ANY path — that is why ` +
        `matchableRoutePatterns() drops it. If this is null, React Router changed ` +
        `and the exclusion may no longer be needed.`,
    ).not.toBeNull();

    // And the catch-all is genuinely present in App.tsx, or the exclusion is
    // guarding against something that no longer exists.
    expect(declaredRoutePaths().paths, "App.tsx no longer declares a catch-all route")
      .toContain(CATCH_ALL);

    // ★ THE RESOLVER SAYS NO. Without the exclusion this would be `true`, and
    // this file would repeat the HTTP-200 blindness one layer up.
    const nonsense = resolveAgainstRouteTable("/complete-nonsense-no-route-exists");
    expect(
      nonsense.ok,
      `a path with no <Route> behind it must NOT resolve. It returns HTTP 200 in ` +
        `production (SPA shell) — that is precisely why status code is not evidence.`,
    ).toBe(false);

    // ★ AND IT SAYS YES to real ones, or "no" would be a resolver that rejects
    // everything — the mirror-image dead test.
    expect(resolveAgainstRouteTable("/").ok, "/ is the router's own /").toBe(true);
    expect(resolveAgainstRouteTable("/pricing").ok).toBe(true);
    expect(resolveAgainstRouteTable("/exam-trends").ok).toBe(true);
    // A parameterised route matches through its params, not by literal spelling.
    expect(resolveAgainstRouteTable("/highly-probable/10/Maths").ok).toBe(true);

    // ROOT-URL-1: a path under the retired base is NOT a route (vercel.json redirects it
    // before the router could ever see it), so it must not be advertised.
    expect(
      resolveAgainstRouteTable(`${RETIRED_BASE}/exam-trends`).ok,
      "retired-base paths are not routes",
    ).toBe(false);
  });

  it("the route-table PARSER is not dead — it reads elements and rejects prose", () => {
    // ★ RUN IT ON A FIXTURE, NOT ONLY ON THE REAL FILE. A parser exercised solely
    // against App.tsx can be shown to accept, never to reject — and "rejects a
    // route that is not there" is the half this guard's correctness rests on.
    const fixture = [
      '// see their <Route> entries below — prose, NOT a route',
      '{/* a JSX comment mentioning <Route path="/ghost" /> */}',
      '/* a block comment with <Route path="/phantom" /> */',
      '<Routes>',
      '  <Route path="/real" element={<A />} />',
      // ★ THE `/*` TRAP, PINNED. This path contains a literal `/*`. A comment
      // stripper that treats it as the start of a block comment eats every route
      // after it until the next `*/` — which is what happened, costing 12 routes.
      '  <Route path="/login/*" element={<L />} />',
      '  <Route',
      '    path="/multi/:line"',
      '    element={<B />}',
      '  />',
      '  <Route path="*" element={<C />} />',
      '</Routes>',
    ].join("\n");
    const fx = parseRoutePaths(fixture);
    expect(fx.paths, "parser read prose or a comment as a route").toEqual([
      "/real",
      "/login/*",
      "/multi/:line",
      "*",
    ]);
    expect(fx.routeTags, "element count and path count must agree").toBe(4);
    // And explicitly: neither commented-out route leaked in. A phantom route is
    // the direction that makes a DEAD <loc> look alive.
    expect(fx.paths).not.toContain("/ghost");
    expect(fx.paths).not.toContain("/phantom");
    // `<Routes>` is not a `<Route>`.
    expect(parseRoutePaths("<Routes></Routes>").routeTags).toBe(0);

    const { paths, routeTags } = declaredRoutePaths();

    // eslint-disable-next-line no-console
    console.log(
      `ROUTE_TABLE_SCOPE: source=src/App.tsx route_tags=${routeTags} ` +
        `paths=${paths.length} matchable=${matchableRoutePatterns().length} ` +
        `basename=${ROUTER_BASENAME} excluded=${JSON.stringify([CATCH_ALL])}`,
    );

    // A zero-route table would make every <loc> fail loudly rather than silently,
    // but a HALF-read table is the dangerous shape: it fails only the routes it
    // missed. Pin that every <Route tag yielded a path.
    expect(routeTags, "no <Route> elements found in App.tsx — the parse is broken")
      .toBeGreaterThan(30);
    expect(
      paths.length,
      `${routeTags} <Route> tags but only ${paths.length} path attributes parsed — ` +
        `an attribute order this parser does not handle. Fix declaredRoutePaths().`,
    ).toBe(routeTags);

    // Name the subject: prove the parse reaches literal, parameterised and
    // splat forms, and both single-line and multi-line <Route> declarations.
    for (const mustFind of [
      "/",                              // single-line literal
      "/pricing",                       // the route this sitemap advertises
      "/exam-trends",                   // multi-line declaration
      "/topic-hub/:grade/:subject",     // parameterised
      "/login/*",                       // a real route that happens to use a splat
      CATCH_ALL,                        // the trap
    ]) {
      expect(paths, `route table is missing ${mustFind}`).toContain(mustFind);
    }
  });

  it("★★ THE POINT — every sitemap <loc> maps to a registered route, not just to a 200", () => {
    const locs = advertisedFromSitemap();

    // Non-vacuous: a sitemap that parsed to zero <loc> would pass everything below.
    expect(locs.length, "sitemap.xml yielded no <loc> — this check would be vacuous")
      .toBeGreaterThan(0);

    const dead: string[] = [];
    const staticPages: string[] = [];
    const routed: string[] = [];
    for (const a of locs) {
      // ★ ENGINE-0: a <loc> served as a real static file is content in itself and
      // has no route to name. Classified, not waved through — and COUNTED below,
      // so the split is visible on a green run instead of silently absorbing a
      // URL that stopped resolving.
      if (servedAsStaticPage(a.path)) {
        staticPages.push(a.url);
        continue;
      }
      const v = resolveAgainstRouteTable(a.path);
      if (v.ok) routed.push(a.url);
      else dead.push(`  ${a.url}\n      ${v.reason}`);
    }
    // eslint-disable-next-line no-console
    console.log(
      `SITEMAP_LOC_CLASSIFICATION: total=${locs.length} routed=${routed.length} ` +
        `static_pages=${staticPages.length} dead=${dead.length} ` +
        `static=${JSON.stringify(staticPages)}`,
    );
    // ★ THE ESCAPE CANNOT BECOME A BLANKET. Every static <loc> must be a file that
    // is NOT the SPA shell — assert it a second way, from the resolution itself,
    // so a future change that made `servedAsStaticPage` return true for shell
    // paths goes red here rather than quietly exempting the whole sitemap.
    for (const url of staticPages) {
      const r = resolvePath(new URL(url).pathname);
      expect(
        r.kind === "file" && !isSpaShell(r.path),
        `${url} was classified as a pre-rendered static page, but it resolves as ` +
          `${describeResolution(r)}. Only a real file that is not the SPA shell may ` +
          `skip the route check.`,
      ).toBe(true);
    }
    expect(
      dead,
      `${dead.length} sitemap URL(s) do not correspond to any route in App.tsx. ` +
        `Every one of them still returns HTTP 200 — the SPA shell — so no status ` +
        `check will ever find them. Google indexes an empty page:\n${dead.join("\n")}`,
    ).toEqual([]);

    // ⚠ AND THE HOST. A <loc> on the apex costs every crawler a redirect hop,
    // and a sitemap whose URLs are on a different host from the sitemap file is
    // cross-submission, which Google discards unless both hosts are verified.
    for (const a of locs) {
      expect(
        new URL(a.url).hostname,
        `sitemap <loc> ${a.url} is not on the served host — the apex 308s to www`,
      ).toBe(CANONICAL_HOST);
    }
  });

  it("★ the canonical names a real route on the host the site actually serves", () => {
    const canonical = advertisedFromIndexHtml().find((a) => a.origin.includes("canonical"));
    expect(canonical, "index.html has no <link rel=canonical>").toBeDefined();
    const c = canonical as Advertised;

    // Host: the apex redirects, so an apex canonical names a URL that 30x-es.
    expect(
      new URL(c.url).hostname,
      `canonical is ${c.url}; the apex 308s to ${CANONICAL_HOST}, so this names a ` +
        `URL that redirects. A canonical is a directive — it must name the ` +
        `destination, not the doorway.`,
    ).toBe(CANONICAL_HOST);

    // Path: whether the canonical redirects (the retired base does) IS derivable from
    // the repo — assert it from the model rather than pinning
    // a string, so a routing change moves the verdict with it.
    const r = resolvePath(c.path);
    expect(
      r.kind,
      `canonical path "${c.path}" resolves as: ${describeResolution(r)}. A canonical ` +
        `must name its final destination; this one redirects.`,
    ).not.toBe("redirect");
    expect(isReachable(r), `canonical does not resolve: ${describeResolution(r)}`).toBe(true);

    // And it must be a real route, not the SPA shell standing in for one.
    const v = resolveAgainstRouteTable(c.path);
    expect(v.ok, `canonical ${c.url} does not map to a route: ${v.reason}`).toBe(true);
  });

  it("robots.txt's Sitemap: line is host-consistent with the <loc> entries", () => {
    const sitemapLines = advertisedFromRobots();
    expect(sitemapLines.length, "robots.txt advertises no Sitemap:").toBeGreaterThan(0);
    const locs = advertisedFromSitemap();
    expect(locs.length, "sitemap.xml yielded no <loc>").toBeGreaterThan(0);

    const bare = (h: string) => h.toLowerCase().replace(/^www\./, "");
    const sitemapHost = new URL(sitemapLines[0].url).hostname;
    const locHosts = [...new Set(locs.map((a) => new URL(a.url).hostname))];

    // ★ NAME THE HOSTS ON EVERY RUN, GREEN INCLUDED. Google treats apex and www as
    // DIFFERENT hosts, and a sitemap fetched at one host listing URLs on another is
    // a cross-submission it discards unless both are Search-Console-verified. Both
    // sides are on www as of CRAWL-1; printing them keeps a regression visible.
    // eslint-disable-next-line no-console
    console.log(
      `SITEMAP_HOST_CONSISTENCY: robots_sitemap_host=${sitemapHost} ` +
        `loc_hosts=${JSON.stringify(locHosts)} ` +
        `exact_match=${locHosts.every((h) => h === sitemapHost)} ` +
        `registrable_match=${locHosts.every((h) => bare(h) === bare(sitemapHost))}`,
    );

    for (const h of locHosts) {
      expect(
        h,
        `sitemap <loc> host "${h}" and robots.txt Sitemap: host "${sitemapHost}" are ` +
          `different hosts. Google will not accept a sitemap that indexes a host ` +
          `it was not served from, and apex/www are different hosts to it.`,
      ).toBe(sitemapHost);
    }
  });
});

describe("crawl control — the sitemap's freshness signal and the IndexNow key file", () => {
  // The IndexNow protocol identifies the key by the FILENAME and verifies it by
  // the CONTENTS: the file must be named <key>.txt and contain exactly <key>.
  // Deriving the expectation from the filename is the whole point — a hardcoded
  // key compared against itself would pass while the file on disk disagreed.
  const KEY_FILE = /^[0-9a-f]{32}\.txt$/;

  it("★ the IndexNow key file exists, and its contents are exactly its filename stem", () => {
    const keys = readdirSync(PUBLIC_ROOT).filter((f) => KEY_FILE.test(f));
    expect(
      keys.length,
      `expected exactly one IndexNow key file (<32-hex>.txt) in public/, found ` +
        `${keys.length}. Bing verifies ownership by fetching this file.`,
    ).toBe(1);

    const name = keys[0];
    const stem = name.replace(/\.txt$/, "");
    const body = readFileSync(join(PUBLIC_ROOT, name), "utf8");
    expect(
      body,
      `IndexNow key file "${name}" must contain exactly its own stem and nothing ` +
        `else — no newline, no BOM, no trailing whitespace. Bing compares the two ` +
        `byte-for-byte and rejects the key otherwise. Got ${JSON.stringify(body)}.`,
    ).toBe(stem);
  });

  it("★★ the IndexNow key file RESOLVES AT THE ROOT — where IndexNow fetches it", () => {
    // THE DEFECT THIS FILE EXISTS FOR, one more time. Before ROOT-URL-1 Vite's base was
    // the retired prefix, so a file dropped in public/ was 404 at the root and needed a
    // rewrite. Since ROOT-URL-1 public/ ships AT the root, so it resolves as a file.
    // IndexNow fetches the key from the ROOT by protocol and never looks anywhere else.
    const keys = readdirSync(PUBLIC_ROOT).filter((f) => KEY_FILE.test(f));
    expect(keys.length, "no IndexNow key file — the check below would be vacuous").toBe(1);

    const r = resolvePath(`/${keys[0]}`);
    expect(
      r.kind === "file" && r.path,
      `/${keys[0]} does not resolve to the key FILE at the site root (the shell would ` +
        `answer 200 with HTML and Bing would reject the key). ` +
        `Resolution: ${describeResolution(r)}`,
    ).toBe(`/${keys[0]}`);
  });

  it("★ every sitemap <loc> carries a <lastmod>, and no <changefreq> or <priority>", () => {
    const xml = readFileSync(join(PUBLIC_ROOT, "sitemap.xml"), "utf8");

    const locCount = [...xml.matchAll(/<loc>/gi)].length;
    expect(locCount, "sitemap.xml yielded no <loc> — these checks would be vacuous")
      .toBeGreaterThan(0);

    const lastmods = [...xml.matchAll(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/gi)].map((m) => m[1]);
    expect(
      lastmods.length,
      `${locCount} <loc> but ${lastmods.length} <lastmod>. Google reads <lastmod> ` +
        `and ignores <changefreq>/<priority>; a sitemap without it gives the ` +
        `crawler no reason to revisit.`,
    ).toBe(locCount);

    // ★ "THE FUTURE" IS JUDGED IN IST, THE DAY THE GENERATOR STAMPS (generateSitemap.ts
    // todayIst). Comparing an IST date against UTC midnight called every page captured
    // between 00:00 and 05:30 IST "in the future" — measured on ROOT-URL-1's capture
    // (stamped 2026-10-04 IST at 2026-10-03T19:44Z), a false red for 5.5 hours a day.
    const todayIstDate = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
    for (const d of lastmods) {
      expect(d, `<lastmod> "${d}" is not a W3C date (YYYY-MM-DD)`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(
        d <= todayIstDate,
        `<lastmod> "${d}" is in the future — a fabricated freshness signal is worse ` +
          `than none, and Google discounts the whole sitemap for it.`,
      ).toBe(true);
    }

    expect(
      /<changefreq>/i.test(xml),
      "sitemap.xml still declares <changefreq>; Google ignores it — drop it.",
    ).toBe(false);
    expect(
      /<priority>/i.test(xml),
      "sitemap.xml still declares <priority>; Google ignores it — drop it.",
    ).toBe(false);
  });
});
describe("asset 404 — a missing chunk must fail as a missing chunk, not impersonate a page", () => {
  /**
   * ★★★ WHY THIS GUARD EXISTS.
   * Until ASSET-404-1 the ONLY rewrite matching `/app/assets/...` was the SPA
   * catch-all, so a request for a hashed chunk that no longer shipped was answered
   * with `/app/index.html` — HTTP 200, `content-type: text/html`, where JavaScript
   * was expected. Measured live on www.lazytopper.com 2026-09-17 AND re-measured
   * 2026-09-18: `/app/assets/DoesNotExist-XXXX.js` -> `200 text/html; charset=utf-8`.
   * The browser's module loader rejects that on the MIME check and throws
   * `Failed to fetch dynamically imported module`, which Googlebot rendered as the
   * error boundary and Search Console filed as a Soft 404. It cost this project a
   * day of diagnosis pointing at the wrong cause.
   *
   * ⚠ WHAT THIS DOES NOT BUY, AND MUST NEVER BE CLAIMED TO BUY. It does not stop
   * chunks from going missing. That is DEPLOY SKEW — a client holding an old
   * index.html requests chunks a newer deployment no longer has. Its actual fix is
   * Vercel Skew Protection, a PAID feature unavailable on the current plan. This
   * rule changes only how the failure is REPORTED: honestly, as a 404.
   *
   * ★★ THE RULE IS PATH-SCOPED, NOT EXTENSION-SCOPED, AND THAT IS LOAD-BEARING.
   * `/app/assets/` holds more than JS and CSS. `notes/assets/**` figure images are
   * globbed as URLs by `noteSpecRegistry.ts` and emitted there with hashed names
   * too. A rule written as an extension match on `.js` would have left every
   * missing FIGURE still returning an HTML document — silently, on exactly the
   * notes and chapter pages the SEO arc just spent a week making crawlable.
   * Scoping to the path prefix covers chunks, stylesheets and images with one rule.
   *
   * ★★★ THE OBVIOUS CONSTRUCTION IS A SILENT NO-OP, AND IT WAS MEASURED, NOT
   * REASONED. The first attempt at this fix was a SELF-rewrite,
   * `/app/assets/:path(.*)` -> `/app/assets/:path`, on the premise that a rewrite
   * to a destination with no file yields a 404. It deployed green, every static
   * guard passed — and the Vercel preview for that exact commit still returned
   * `200 text/html` for a missing asset. The premise was wrong.
   *
   * Vercel does NOT stop at the first matching rewrite when the destination has no
   * file. It rewrites the path and CONTINUES through the remaining rules, so the
   * self-rewrite handed `/app/assets/X.js` straight back to the SPA catch-all
   * below it. Both halves of the real mechanism were then measured on live
   * deployments:
   *   - continue-on-miss: proven by that no-op preview itself;
   *   - no rule matches => genuine 404: `/definitely-not-a-real-path` returns
   *     `404 text/plain` on production AND preview.
   *
   * So the destination must be a path that matches NO rewrite and is NOT a served
   * file. `/__asset-not-found__` is exactly that, and the test below asserts BOTH
   * of those properties rather than asserting the literal string — a future rule
   * that accidentally claimed the sentinel would otherwise re-break this silently.
   *
   * ⚠ A NOTE ON WHAT WAS DELIBERATELY NOT DONE. The alternative fix is a negative
   * lookahead narrowing the catch-all to `/app/:path((?!assets/).*)`. It was
   * rejected: the catch-all is the single most load-bearing rule in this config and
   * has already broken every deep link once (SLASH-1). A malformed lookahead there
   * 404s the entire app, where this rule's blast radius stops at `/app/assets/`.
   *
   * ⚠ WHAT THIS FILE CANNOT PROVE, AND WHERE IT IS PROVEN INSTEAD. `servedFiles()`
   * reads `index.html` and `public/` only — it has NO knowledge of Vite's hashed
   * build output. So this guard can prove the CONFIG's shape and ORDER, and it
   * cannot prove that a real chunk still serves. That half is proven on the Vercel
   * preview by fetching a real hashed chunk and the missing one IN THE SAME RUN
   * (§5.1/§5.2) — which is also what rules out a rewrite loop, since a loop would
   * take the real chunk down with it.
   */

  // ROOT-URL-1: TWO asset rules now. The root `/assets/` rule is the live one; the
  // retired-base rule keeps OLD tabs (an index.html from before the move asks for chunks
  // under the old base) on the 404 -> chunk-recovery path instead of a redirect.
  const ASSETS_RULE_SOURCES = ["/assets/:path(.*)", `${RETIRED_BASE}/assets/:path(.*)`];
  const isAssetsRule = (source: string) => ASSETS_RULE_SOURCES.includes(source);

  it("★★★ each assets rule's destination DEAD-ENDS — matched by no rule, served by no file", () => {
    const { rewrites } = readVercelConfig();
    for (const source of ASSETS_RULE_SOURCES) {
      const rule = rewrites.find((w) => w.source === source);
      expect(
        rule,
        `the ${source} rewrite is gone — a missing chunk is falling through to ` +
          `the SPA shell again and will return 200 text/html`,
      ).toBeDefined();

      const dest = (rule as Rule).destination;

      // ★ THE MECHANISM, ASSERTED — NOT THE STRING. Vercel continues through the
      // rule list when a rewrite destination has no file, so the ONLY thing that
      // produces a 404 is a destination that (a) is not a served file and (b) is
      // claimed by no other rewrite. Assert both. A self-rewrite satisfies neither
      // and silently hands the path back to the catch-all — which is exactly how the
      // first attempt at this fix shipped green and changed nothing. ROOT-URL-1: the
      // catch-all now lives at the ROOT, so (b) is only true because its lookahead
      // excludes the sentinel — this assertion is what holds that exclusion in place.
      expect(
        servedFiles().has(dest),
        `the assets rule's destination "${dest}" IS a served file, so a missing ` +
          `asset would resolve to it with 200 instead of 404`,
      ).toBe(false);

      const claimedBy = rewrites.filter((w) => matchSource(w.source, dest) !== null);
      expect(
        claimedBy.map((w) => `${w.source} -> ${w.destination}`),
        `the assets rule's destination "${dest}" is claimed by another rewrite, so ` +
          `Vercel will follow it onward instead of 404ing. The dead-end is gone.`,
      ).toEqual([]);

      // ★ And most dangerously of all: never the SPA shell.
      expect(dest, `the assets rule points at the SPA shell — this IS the original defect`).not.toBe(
        `${SERVED_PREFIX}/index.html`,
      );
      expect(dest, "the assets rule points at the SPA fallback shell").not.toBe(SPA_SHELL_SERVED);
    }
  });

  it("★★ the assets rules are ordered BEFORE the SPA catch-all", () => {
    // Vercel processes rewrites in array order, first match wins. Placed AFTER the
    // catch-all a rule would be dead code that still reads as a fix.
    const { rewrites } = readVercelConfig();
    const catchAllIdx = rewrites.findIndex((w) => w.destination === SPA_SHELL_SERVED);
    expect(catchAllIdx, "the SPA catch-all is missing").toBeGreaterThanOrEqual(0);
    for (const source of ASSETS_RULE_SOURCES) {
      const assetsIdx = rewrites.findIndex((w) => w.source === source);
      expect(assetsIdx, `the ${source} rule is missing`).toBeGreaterThanOrEqual(0);
      expect(
        assetsIdx,
        `the ${source} rule sits at index ${assetsIdx}, at or after the catch-all at ` +
          `${catchAllIdx}. The catch-all would claim every asset path first and this ` +
          `rule would never fire.`,
      ).toBeLessThan(catchAllIdx);
    }
  });

  it("★★★ an asset path is claimed by an assets rule — and the CONTROL, a page path, is still claimed by the catch-all", () => {
    // ★ THIS IS THE LOAD-BEARING ASSERTION. The two halves must BOTH hold: without
    // the control, a rule that matched EVERYTHING would satisfy the first loop and
    // look like a fix while having broken every SPA deep link.
    const { rewrites } = readVercelConfig();
    const firstMatch = (probe: string) =>
      rewrites.find((w) => matchSource(w.source, probe) !== null);

    for (const probe of [
      "/assets/DoesNotExist-XXXX.js",
      "/assets/index-Bsujrqdi.js",
      "/assets/some-figure-a1b2c3d4.webp",
      "/assets/index-CpxjRxM6.css",
      `${RETIRED_BASE}/assets/DoesNotExist-XXXX.js`,
      `${RETIRED_BASE}/assets/index-CpxjRxM6.css`,
    ]) {
      const m = firstMatch(probe);
      expect(m, `no rewrite matches ${probe}`).toBeDefined();
      expect(
        isAssetsRule((m as Rule).source),
        `${probe} is claimed by "${(m as Rule).source}" -> ` +
          `"${(m as Rule).destination}" instead of an assets rule. If that is the ` +
          `SPA catch-all, a missing asset is serving HTML again.`,
      ).toBe(true);
    }

    // ★ CONTROL — ordinary SPA routes, including the trailing-slash forms SLASH-1
    // fixed, must STILL reach the catch-all and render the shell.
    for (const probe of ["/pricing", "/pricing/", "/notes/trigonometry", "/topic-hub/trigonometry"]) {
      const m = firstMatch(probe);
      expect(m, `no rewrite matches CONTROL ${probe}`).toBeDefined();
      expect(
        (m as Rule).destination,
        `CONTROL ${probe} is no longer claimed by the SPA catch-all — an assets ` +
          `rule has widened and is swallowing page routes`,
      ).toBe(SPA_SHELL_SERVED);
      const r = resolvePath(probe);
      expect(r.kind === "file" && r.path, `CONTROL ${probe} no longer serves the shell`).toBe(
        SPA_SHELL_SERVED,
      );
    }
  });

  it("★★ the assets rules shadow NONE of the protected paths", () => {
    // The API proxies are claimed by rules ABOVE the assets rules; the four crawler
    // files and the IndexNow key are real FILES at the root (ROOT-URL-1), which beat
    // every rewrite. The IndexNow key in particular is live and verified: breaking it
    // silently disables Bing submission, with no error anywhere to notice.
    const { rewrites } = readVercelConfig();
    const apiRule = rewrites.find((w) => matchSource(w.source, "/api/health") !== null);
    expect(apiRule?.destination).toBe(
      "https://lazytopper-production-production.up.railway.app/api/:path*",
    );
    const files = ["/robots.txt", "/sitemap.xml", "/llms.txt", "/favicon.svg", "/a6c1861da61f4d36898e5e27a71c36d6.txt"];
    for (const probe of files) {
      const r = resolvePath(probe);
      expect(r.kind === "file" && r.path, `${probe} must be served as its own file`).toBe(probe);
    }

    // ★ CONTROL — the assets patterns genuinely do NOT match any of them, which is
    // why ordering alone is not what saves them.
    for (const probe of ["/api/health", ...files]) {
      for (const source of ASSETS_RULE_SOURCES) {
        expect(
          matchSource(source, probe),
          `the assets pattern ${source} matches ${probe} — it is far too broad`,
        ).toBeNull();
      }
    }
  });
});

/* ------------------------------------------------------------------------- *
 * ★ LIMITS — WHAT THIS GUARD CANNOT CATCH
 *
 * This is a STATIC model. It reads the repo and reasons about it. It never opens
 * a socket. That is deliberate — a test that fetches production cannot run on a
 * PR before deploy, and would be flaky when it did — but it means all of the
 * following are outside its reach:
 *
 * 1. IT CANNOT PROVE VERCEL BEHAVES THE WAY IT MODELS. `matchSource` and
 *    `resolvePath` are this file's reading of Vercel's documented order
 *    (redirects -> filesystem -> rewrites, first match wins). If Vercel changes
 *    that order, or interprets a pattern differently, the guard stays green while
 *    production breaks. ONLY A DEPLOYED FETCH PROVES ROUTING.
 *
 * 2. IT CANNOT SEE DASHBOARD-LEVEL ROUTING. Vercel project-level routing rules,
 *    domain redirects and firewall rules are configured outside the repo and run
 *    BEFORE `vercel.json`. The apex-to-www 308 on this very domain is one of
 *    them and is invisible here.
 *
 * 3. IT READS `public/`, NOT `dist/`. It asserts what SHOULD ship. If the build
 *    fails to copy `public/` into the output, every assertion here still passes.
 *
 * 4. IT CANNOT TELL WHETHER THE PROXY TARGET IS UP. `/api/*` resolving to a
 *    Railway URL is checked as a rewrite, never as a reachable backend.
 *
 * 5. IT MODELS VITE'S `base` REWRITING RATHER THAN OBSERVING IT. Root-relative
 *    attributes in `index.html` are rewritten through `base` at build time and are
 *    deliberately NOT collected here, only absolute `https://` URLs are. If Vite
 *    stopped applying `base`, this guard would not notice.
 *
 * 6. IT CHECKS PATHS, AND NOW ALSO PINS ONE HOST — BUT THE PIN IS AN OBSERVATION.
 *    ★ NARROWED BY META-3. `CANONICAL_HOST` pins the canonical and every <loc> to
 *    `www.lazytopper.com`, so a canonical naming a 308-ing host is now RED. But
 *    that host is a MEASURED CONSTANT, not a derived one — the apex-to-www rule
 *    lives in the Vercel dashboard (§2), so if the CDN's canonical host ever
 *    changes, this file will keep asserting the old one and go red for the wrong
 *    reason. It is a pinned observation with its curl output written beside it.
 *
 * 7. IT CANNOT JUDGE SEMANTICS. A canonical pointing at the wrong-but-existing
 *    page, or a sitemap listing a real page nobody should index, resolves fine
 *    and passes. ⚠ In particular NOTHING HERE CHECKS GATING: a real route wrapped
 *    in `RequirePremium` would satisfy every assertion in this file while showing
 *    a crawler a paywall. (`/highly-probable/:grade/:subject` is NOT such a route:
 *    it is public — App.tsx mounts it with no premium wrapper — and from SEO-3 its
 *    two Class 10 pages are advertised.) Which routes belong in a sitemap remains
 *    the owner's ruling, not a guard's.
 *
 * 8. ★★ CLOSED BY META-3 — THE SPA CATCH-ALL NO LONGER HIDES A DEAD ROUTE.
 *    This entry previously read: `/app/:path* -> /app/index.html` means a typo'd
 *    or retired route resolves to the shell and passes, verified by a mutation
 *    that pointed a <loc> at `/app/this-route-does-not-exist` and left this file
 *    GREEN. Section 2b closes it by resolving each advertised path against
 *    `src/App.tsx`'s `<Route>` table with React Router's own `matchPath`, with
 *    the `"*"` catch-all excluded — the identical trap one layer up, and the
 *    control test asserts that catch-all really does match nonsense so the
 *    exclusion cannot become decoration.
 *
 *    ⚠ WHAT THE ROUTE CHECK STILL CANNOT DO:
 *      a. It is a STATIC PARSE of `<Route path="...">` string literals. A route
 *         built from a variable, spread, or generated in a loop is invisible to
 *         it — such a route would read as DEAD and go red, which is the safe
 *         direction, but it is still a false positive someone must then debug.
 *      b. It proves a route is REGISTERED, not that it RENDERS. A route whose
 *         lazy chunk throws, or which redirects onward, or which renders an
 *         honest empty state, passes here and serves a crawler nothing.
 *      c. It reads App.tsx ONLY. A nested `<Routes>` declared inside a page
 *         component is not in this table.
 *      d. `matchPath` is the matcher, but the RANKING is React Router's and is
 *         not modelled: this asks "does any route match", not "which route wins".
 *         Two routes declaring the same path (App.tsx currently declares
 *         `/topic-hub` twice) are indistinguishable here.
 *
 * 9. (RESOLVED BY CRAWL-1 — NOT A LIMIT ANY MORE.) The `Sitemap:` host is now
 *    pinned EXACTLY — robots.txt and every <loc> are on www, the check asserts
 *    strict host equality, and the registrable-domain fallback is GONE (`bare()`
 *    survives only in the diagnostic line). [FU-ROBOTS-SITEMAP-WWW-HOST] CLOSED.
 * ------------------------------------------------------------------------- */

/**
 * ★★ OR-A1-1 — THE vercel.json PINS (SEO-FRESH-1), moved to the root by ROOT-URL-1. The
 * catch-all's destination is `/__shell.html`, and that file gets `X-Robots-Tag: noindex`
 * (it is a duplicate of the root's head and must never be indexed under its own URL). The
 * ASSET-404 rules stay BEFORE the catch-all, and the catch-all comes AFTER the two API
 * proxies, so it can never swallow the backend.
 */
describe("vercel.json — the SPA fallback is the clean shell (OR-A1-1)", () => {
  const raw = JSON.parse(readFileSync(VERCEL_JSON, "utf8")) as {
    rewrites: Rule[];
    headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
  };
  // SOFT404-1: the root catch-all is GONE. The shell rules are generated from the router
  // (soft404Routes.guard.test.ts pins them to App.tsx); here they are located by DESTINATION.
  const shellRules = raw.rewrites.filter((w) => w.destination === "/__shell.html");

  it("every rewrite to the shell is a router-derived rule — there is no catch-all — and nothing rewrites to index.html", () => {
    expect(shellRules.length, "no rewrite reaches /__shell.html").toBeGreaterThan(0);
    // The old catch-all matched every path. A rule that matches an arbitrary unknown path is it.
    for (const unknown of ["/this-does-not-exist-xyz", "/llms-full.txt", "/cbse/class-99", "/zz/yy/xx/ww"]) {
      expect(
        shellRules.filter((w) => matchSource(w.source, unknown)),
        `${unknown} must not reach the shell`,
      ).toEqual([]);
    }
    expect(raw.rewrites.filter((w) => w.destination === "/index.html")).toEqual([]);
    // The shell rules are the LAST rewrites: anything after them would be dead code.
    expect(raw.rewrites.slice(raw.rewrites.length - shellRules.length)).toEqual(shellRules);
  });

  it("the ASSET-404 rules and BOTH API proxies precede the shell rules", () => {
    const catchAllIdx = raw.rewrites.findIndex((w) => w.destination === "/__shell.html");
    for (const source of ["/api/:path*", "/shared-api/:path*", "/assets/:path(.*)", `${RETIRED_BASE}/assets/:path(.*)`]) {
      const idx = raw.rewrites.findIndex((w) => w.source === source);
      expect(idx, source).toBeGreaterThanOrEqual(0);
      expect(idx, `${source} must come before the shell rules`).toBeLessThan(catchAllIdx);
    }
    for (const source of ["/assets/:path(.*)", `${RETIRED_BASE}/assets/:path(.*)`]) {
      expect(raw.rewrites.find((w) => w.source === source)?.destination).toBe("/__asset-not-found__");
    }
  });

  it("/__shell.html is served with X-Robots-Tag: noindex; /assets/* is immutable", () => {
    const entry = (raw.headers ?? []).find((h) => h.source === "/__shell.html");
    expect(entry, "no headers entry for /__shell.html").toBeDefined();
    expect(
      (entry as { headers: Array<{ key: string; value: string }> }).headers,
    ).toContainEqual({ key: "X-Robots-Tag", value: "noindex" });
    const assets = (raw.headers ?? []).find((h) => h.source === "/assets/:path(.*)");
    expect(assets?.headers).toContainEqual({ key: "Cache-Control", value: "public, max-age=31536000, immutable" });
    // No header rule still names the retired base: it would match nothing that is served.
    expect((raw.headers ?? []).filter((h) => h.source.startsWith(`${RETIRED_BASE}/`))).toEqual([]);
  });

  it("CONTROL — / itself is the prerendered root file, and a deep link is the shell", () => {
    const root = resolvePath("/");
    expect(root.kind === "file" && root.path).toBe("/index.html");
    for (const probe of ["/login", "/me", "/tutor/10/Maths", "/notes/does-not-exist"]) {
      const r = resolvePath(probe);
      expect(r.kind === "file" && r.path, `${probe} must fall back to the clean shell`).toBe(SPA_SHELL_SERVED);
    }
  });
});

describe("STAGING-API-ORIGIN-1 — only the preview-only staging proxies are left out of the model", () => {
  const STAGING_HAS = [
    { type: "host", value: { suf: ".vercel.app" } },
    { type: "cookie", key: "lt_api_staging", value: { eq: "1" } },
  ];

  it("the two vercel.json staging rules are exactly the rules left out", () => {
    const raw = JSON.parse(readFileSync(VERCEL_JSON, "utf8")) as { rewrites: Array<Rule & { has?: unknown }> };
    const dropped = raw.rewrites.filter((w) => isPreviewOnlyStagingRule(w)).map((w) => w.source);
    expect(dropped).toEqual(["/api/:path*", "/shared-api/:path*"]);
    expect(readVercelConfig().rewrites.length).toBe(raw.rewrites.length - 2);
  });

  it("★ a conditional rule keyed on host www is NOT ignored", () => {
    expect(isPreviewOnlyStagingRule({ has: [{ type: "host", value: "www.lazytopper.com" }] })).toBe(false);
    expect(isPreviewOnlyStagingRule({ has: [{ type: "host", value: { eq: "www.lazytopper.com" } }, STAGING_HAS[1]] })).toBe(false);
    expect(isPreviewOnlyStagingRule({ missing: [{ type: "host", value: "www.lazytopper.com" }] })).toBe(false);
  });

  it("either gate alone, or the pair plus a `missing`, is NOT ignored", () => {
    expect(isPreviewOnlyStagingRule({ has: [STAGING_HAS[0]] })).toBe(false);
    expect(isPreviewOnlyStagingRule({ has: [STAGING_HAS[1]] })).toBe(false);
    expect(isPreviewOnlyStagingRule({ has: STAGING_HAS, missing: [{ type: "query", key: "x" }] })).toBe(false);
    expect(isPreviewOnlyStagingRule({})).toBe(false);
    expect(isPreviewOnlyStagingRule({ has: STAGING_HAS })).toBe(true);
  });
});
