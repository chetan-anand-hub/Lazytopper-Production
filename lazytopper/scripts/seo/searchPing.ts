/**
 * TELL SEARCH ENGINES WHAT CHANGED, AFTER EVERY PRODUCTION DEPLOY (SEO-FRESH-1, F4 + F5).
 *
 *   tsx scripts/seo/searchPing.ts --sha=<deployed sha> --wait   (step 1 of .github/workflows/search-ping.yml)
 *   tsx scripts/seo/searchPing.ts --sha=<deployed sha>          (step 2 — runs only if step 1 said live)
 *   tsx scripts/seo/searchPing.ts --sha=<sha> --dry-run         (print, send nothing)
 *
 * ★ WAIT FOR THE RELEASE TO BE LIVE (SEARCHPING-2, S2). Vercel Rolling Releases moves traffic
 * 10% → 50% → 100% over ~15 minutes AFTER the deployment is "ready" — the moment the
 * `deployment_status` event fires. Pinging then sends crawlers to pages most of them still
 * get the old release of. So `--wait` polls `https://www.lazytopper.com/version.json`
 * (written by `writeVersion.ts` in every build; cache-busted) until FIVE CONSECUTIVE reads
 * return this commit, for at most 30 minutes:
 *   · 5 in a row → `live=true`; the ping step runs.
 *   · www serves a DIFFERENT commit that DESCENDS from this one → `live=false`, clean exit:
 *     a newer release superseded this one, and that release's run will ping.
 *   · 30 minutes without 5 in a row → the job FAILS, visibly, and nothing is pinged.
 *
 * ★ "BEFORE" IS THE LAST RELEASE ANYONE PINGED (S3), not the commit's parent. The sitemap is
 * diffed against the head commit of the newest `search-ping` run that concluded success AND
 * whose ping step actually ran (a superseded run succeeds without pinging, so it must not
 * count) AND that this release descends from. A superseded deploy's pages are therefore
 * announced when the next release lands. Only when no such run exists does the diff fall
 * back to the parent.
 *
 * ★ WHAT "CHANGED" MEANS IS DECIDED BY THE SITEMAP, NOT BY THIS SCRIPT. `gen:sitemap`
 * restamps a URL's `<lastmod>` only when that page's committed prerendered body changed
 * (F1). So the set of URLs worth announcing is exactly the set whose `<lastmod>` moved —
 * or that appeared — between the last pinged release and the deployed commit. Diffing the sitemap
 * reuses that one honest decision instead of inventing a second one here.
 *
 * ★ INDEXNOW (Bing, Yandex, Seznam, Naver …). One POST of the changed URLs to
 * `https://api.indexnow.org/indexnow` with the site's key and the URL of the key file
 * (`public/<key>.txt`, served at the root by a `vercel.json` rewrite). No changed URLs →
 * NO request at all. Any status other than 200/202 FAILS the run, visibly.
 *
 * ★ GOOGLE (F5). Google does not take IndexNow. If the `GSC_SERVICE_ACCOUNT` secret is
 * configured, the sitemap is resubmitted through the Search Console API
 * (`sitemaps.submit`); if it is absent, the run logs a notice and succeeds. ⛔ No other
 * Google call — in particular NOT the Indexing API, which Google permits only for job
 * postings and livestream pages.
 */

import { execFileSync } from "node:child_process";
import { createSign } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// CI-SPEED-1 — the deploy-inert skip. ONE copy of the rule: the decision lives in the .mjs, and it
// classifies with vercel_ignore_build.mjs's own verdictForFiles; the file list uses its git args.
import { listChangedPaths } from "../ops/vercel_ignore_build.mjs";
import { SKIP_LINE, decideInertSkip } from "../ops/searchping_inert_skip.mjs";
import { C12_CHEM_SEO_HEADS, C12_CHEM_SEO_OVERRIDES, C12_PHYS_SEO_HEADS, C12_SEO_ORIGIN, C12_SEO_PATHS, c12SeoOn, c12SeoUrl, withC12Sitemap } from "../../src/classes/class12/class12Seo";

const LAZYTOPPER_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/** The committed sitemap, as a repo-relative path for `git show`. */
export const SITEMAP_REPO_PATH = "lazytopper/public/sitemap.xml";

/** The site's IndexNow key. Its proof file is `public/<key>.txt`, containing the key. */
export const INDEXNOW_KEY = "a6c1861da61f4d36898e5e27a71c36d6";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
/** The sitemap URL Google is asked to re-read (served from the build root). */
export const SITEMAP_PUBLIC_URL = "https://www.lazytopper.com/sitemap.xml";

/** The release marker `writeVersion.ts` publishes in every build (S1). */
export const VERSION_URL = "https://www.lazytopper.com/version.json";
/** S2 — consecutive reads of this commit that make the release count as live. */
export const REQUIRED_CONSECUTIVE_READS = 5;
/** S2 — how long to wait for them before failing, visibly. */
export const ROLLOUT_TIMEOUT_MS = 30 * 60 * 1000;
/** S2 — pause between reads. */
export const READ_INTERVAL_MS = 15 * 1000;
/**
 * The workflow step that sends the ping. A past run counts as "pinged" (S3) only if THIS
 * step concluded success in it — the guard test holds the workflow to this exact name.
 */
export const PING_STEP_NAME = "Ping IndexNow (and Search Console when configured)";

/** `<loc>` → `<lastmod>` for every `<url>` in a sitemap. */
export function parseSitemap(xml: string): Map<string, string> {
  const entries = new Map<string, string>();
  for (const block of xml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
    const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(block)?.[1];
    const lastmod = /<lastmod>\s*([^<\s]+)\s*<\/lastmod>/.exec(block)?.[1] ?? "";
    if (loc) entries.set(loc, lastmod);
  }
  return entries;
}

/**
 * The URLs worth announcing: present in `after` and either absent from `before` or
 * carrying a different `<lastmod>`. Removed URLs are NOT announced (IndexNow is told
 * about pages that exist). Order follows `after`, so the request is deterministic.
 */
export function changedUrls(beforeXml: string | null, afterXml: string): string[] {
  const before = beforeXml === null ? new Map<string, string>() : parseSitemap(beforeXml);
  const changed: string[] = [];
  for (const [loc, lastmod] of parseSitemap(afterXml)) {
    if (before.get(loc) !== lastmod) changed.push(loc);
  }
  return changed;
}

// ── FU-C12-INDEXING-SUBMIT: the Class 12 URLs live only in the BUILT sitemap ─────────
//
// writeStaticHeads adds the Class 12 pages to the built sitemap.xml when VITE_TS_C12_ENABLED=1 and leaves the committed
// public/sitemap.xml Class 10 only (so every Class 10 guard is unchanged). This script diffs the COMMITTED sitemap, so it never saw
// them. Both sides of the diff therefore get the Class 12 entries added the way the build adds them, read from the class12Seo.ts
// of the commit in question; the usual honest-date rule then decides what is announced (new URL, or a moved <lastmod>).

/** Present in this file only from the release that announces Class 12; an older "before" never pinged Class 12 (see c12PingBefore). */
export const C12_PING_MARKER = "FU-C12-INDEXING-SUBMIT";

/** CHEM-SEO-1: present in a class12Seo.ts SOURCE only from the commit that made Chemistry (043) indexable (#2168). */
const C12_CHEM_SRC_MARKER = "C12_CHEM_SEO_HEADS";
/** PHYS-LAUNCH-1: present in a class12Seo.ts SOURCE only from the commit that made Physics (042) indexable. */
const C12_PHYS_SRC_MARKER = "C12_PHYS_SEO_HEADS";

/** `path -> lastmod` for the entries keyed `"<path>":` inside `block` (an entry's own object only: its lastmod comes before the next key). */
function lastmodsInBlock(block: string, paths: readonly string[], series?: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const path of paths) {
    const key = block.indexOf(`"${path}":`);
    if (key === -1) continue;
    const rest = block.slice(key + path.length + 3);
    if (/^\s*seriesHead\(/.test(rest)) {
      if (series) out.set(path, series);
      continue;
    }
    const next = rest.search(/\n  "\/class-12[^"]*":/);
    const own = next === -1 ? rest : rest.slice(0, next);
    const lastmod = /lastmod:\s*"(\d{4}-\d{2}-\d{2})"/.exec(own)?.[1];
    if (lastmod) out.set(path, lastmod);
  }
  return out;
}

/**
 * `path -> lastmod` for the Class 12 pages in a class12Seo.ts SOURCE (an older commit's file cannot be imported).
 * CHEM-SEO-1: with `chem`, the Chemistry pages and the Chemistry overrides of /class-12 and /class-12/pricing are read from their own
 * blocks (a source without them, i.e. before #2168, yields the Maths dates only, so every Chemistry URL counts as new).
 */
export function c12LastmodsFromSource(src: string, chem = false, phys = false): Map<string, string> {
  const series = /function seriesHead[\s\S]*?lastmod:\s*"(\d{4}-\d{2}-\d{2})"/.exec(src)?.[1];
  const mathsEnd = src.indexOf(C12_CHEM_SRC_MARKER);
  const out = lastmodsInBlock(mathsEnd === -1 ? src : src.slice(0, mathsEnd), C12_SEO_PATHS, series);
  // PHYS-LAUNCH-1: the Chemistry blocks end where the Physics block begins (a source before it has no Physics block).
  const physAt = src.indexOf(C12_PHYS_SRC_MARKER, mathsEnd === -1 ? 0 : mathsEnd);
  if (chem && mathsEnd !== -1) {
    const chemSrc = src.slice(mathsEnd, physAt === -1 ? undefined : physAt);
    const overridesAt = chemSrc.indexOf("C12_CHEM_SEO_OVERRIDES");
    // C12_CHEM_SEO_HEADS is declared first, then C12_CHEM_SEO_OVERRIDES (the order the test pins).
    const headsBlock = overridesAt === -1 ? chemSrc : chemSrc.slice(0, overridesAt);
    const overridesBlock = overridesAt === -1 ? "" : chemSrc.slice(overridesAt);
    for (const [path, lastmod] of lastmodsInBlock(overridesBlock, Object.keys(C12_CHEM_SEO_OVERRIDES))) out.set(path, lastmod);
    for (const [path, lastmod] of lastmodsInBlock(headsBlock, Object.keys(C12_CHEM_SEO_HEADS))) out.set(path, lastmod);
  }
  if (phys && physAt !== -1) {
    const physSrc = src.slice(physAt);
    const overridesAt = physSrc.indexOf("function c12PhysSeoOverrides");
    const headsBlock = overridesAt === -1 ? physSrc : physSrc.slice(0, overridesAt);
    const overridesBlock = overridesAt === -1 ? "" : physSrc.slice(overridesAt);
    for (const [path, lastmod] of lastmodsInBlock(overridesBlock, ["/class-12", "/class-12/pricing"])) out.set(path, lastmod);
    for (const [path, lastmod] of lastmodsInBlock(headsBlock, Object.keys(C12_PHYS_SEO_HEADS))) out.set(path, lastmod);
  }
  return out;
}

/** Append Class 12 `<url>` entries (just before `</urlset>`), skipping a URL the sitemap already lists. */
export function sitemapWithC12(xml: string, lastmods: ReadonlyMap<string, string>): string {
  const entries = [...lastmods]
    .filter(([path]) => !xml.includes(`<loc>${c12SeoUrl(path)}</loc>`))
    .map(([path, lastmod]) => `  <url>\n    <loc>${c12SeoUrl(path)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
  if (entries.length === 0) return xml;
  if ((xml.match(/<\/urlset>/g)?.length ?? 0) !== 1) throw new Error("searchPing: sitemap has no single </urlset>");
  return xml.replace("</urlset>", `${entries.join("\n")}\n</urlset>`);
}

/**
 * The "after" sitemap: the committed one, plus the Class 12 pages exactly as the build adds them when Class 12 sales are on.
 * Flag off: unchanged (the Class 12 pages are not in the built sitemap either).
 */
export function c12PingAfter(committedXml: string, flag: unknown, chemFlag?: unknown, physFlag?: unknown): string {
  if (!c12SeoOn(flag) || committedXml.includes(`${C12_SEO_ORIGIN}/class-12`)) return committedXml;
  // CHEM-SEO-1: the Chemistry (043) pages join only with VITE_C12_CHEM=1 as well (flag off: byte-identical to before).
  // PHYS-LAUNCH-1: likewise the Physics (042) pages with VITE_C12_PHYS=1.
  return withC12Sitemap(committedXml, c12SeoOn(chemFlag), c12SeoOn(physFlag));
}

/**
 * The "before" sitemap with the Class 12 pages the PREVIOUS ping already knew about: the dates in that commit's class12Seo.ts.
 * No class12Seo.ts at that commit, or a searchPing.ts without C12_PING_MARKER (a release that never announced Class 12), means
 * Class 12 was never announced, so every Class 12 URL counts as new. Flag off: unchanged.
 */
export function c12PingBefore(
  beforeXml: string | null,
  flag: unknown,
  beforeSeoSrc: string | null,
  beforePingSrc: string | null,
  chemFlag?: unknown,
  physFlag?: unknown,
): string | null {
  if (beforeXml === null || !c12SeoOn(flag)) return beforeXml;
  if (beforeSeoSrc === null || beforePingSrc === null || !beforePingSrc.includes(C12_PING_MARKER)) return beforeXml;
  return sitemapWithC12(beforeXml, c12LastmodsFromSource(beforeSeoSrc, c12SeoOn(chemFlag), c12SeoOn(physFlag)));
}

export interface IndexNowBody {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

/**
 * The IndexNow request body. Every URL must share ONE host — IndexNow rejects a
 * submission that mixes hosts, and a mixed list here would mean the sitemap advertises
 * a foreign URL, which is a defect to surface rather than to split around.
 */
export function indexNowBody(urls: readonly string[], key: string = INDEXNOW_KEY): IndexNowBody {
  if (urls.length === 0) throw new Error("searchPing: indexNowBody called with no URLs");
  const hosts = new Set(urls.map((url) => new URL(url).host));
  if (hosts.size !== 1) {
    throw new Error(`searchPing: changed URLs span ${hosts.size} hosts (${[...hosts].join(", ")})`);
  }
  const [host] = hosts;
  return {
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList: [...urls],
  };
}

/** IndexNow answers 200 (OK) or 202 (Accepted, key validation pending). Nothing else is success. */
export function indexNowAccepted(status: number): boolean {
  return status === 200 || status === 202;
}

// ── S2: wait for the rollout ──────────────────────────────────────────────────────

export type RolloutOutcome =
  | { outcome: "live"; reads: number }
  | { outcome: "superseded"; servedSha: string; reads: number };

export interface RolloutDeps {
  /** One cache-busted read of the served marker: its SHA, or null (missing, not JSON, error). */
  readServedSha: () => Promise<string | null>;
  /** True when `served` is a DIFFERENT commit that descends from the one being waited for. */
  isDescendant: (served: string) => boolean;
  sleep: (ms: number) => Promise<void>;
  now: () => number;
  log: (line: string) => void;
}

export interface RolloutOptions {
  required?: number;
  timeoutMs?: number;
  intervalMs?: number;
}

function sameCommit(served: string, sha: string): boolean {
  return served.toLowerCase().startsWith(sha.toLowerCase());
}

/**
 * Poll www until `required` CONSECUTIVE reads serve `sha` (→ live), or www serves a
 * descendant of it (→ superseded, a clean exit). Any other read — the old release, a
 * missing or unreadable marker — resets the streak. Throws once `timeoutMs` has passed.
 */
export async function waitForRollout(
  sha: string,
  deps: RolloutDeps,
  {
    required = REQUIRED_CONSECUTIVE_READS,
    timeoutMs = ROLLOUT_TIMEOUT_MS,
    intervalMs = READ_INTERVAL_MS,
  }: RolloutOptions = {},
): Promise<RolloutOutcome> {
  const started = deps.now();
  let streak = 0;
  for (let reads = 1; ; reads += 1) {
    const served = await deps.readServedSha();
    const matches = served !== null && sameCommit(served, sha);
    streak = matches ? streak + 1 : 0;
    deps.log(
      `SEARCH_PING: rollout read ${reads} — www serves sha=${served ?? "(none)"} ` +
        `want=${sha} streak=${streak}/${required}`,
    );
    if (streak >= required) return { outcome: "live", reads };
    if (served !== null && !matches && deps.isDescendant(served)) {
      return { outcome: "superseded", servedSha: served, reads };
    }
    if (deps.now() - started >= timeoutMs) {
      throw new Error(
        `searchPing: release ${sha} did not reach www — ${required} consecutive reads of ` +
          `${VERSION_URL} not seen within ${Math.round(timeoutMs / 60000)} minutes ` +
          `(${reads} reads). Nothing was pinged.`,
      );
    }
    await deps.sleep(intervalMs);
  }
}

async function readServedSha(): Promise<string | null> {
  try {
    const response = await fetch(`${VERSION_URL}?t=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache", Pragma: "no-cache" },
    });
    if (!response.ok) return null;
    const sha = (JSON.parse(await response.text()) as { sha?: unknown }).sha;
    return typeof sha === "string" && /^[0-9a-f]{40}$/i.test(sha) ? sha.toLowerCase() : null;
  } catch {
    return null;
  }
}

// ── S3: diff from the last successful ping ────────────────────────────────────────

export interface PingRun {
  id: number;
  headSha: string;
}

export interface BeforeDeps {
  /** Successful `search-ping` runs, newest first. */
  successfulRuns: () => PingRun[];
  /** Whether the run's ping step (PING_STEP_NAME) concluded success. */
  pinged: (run: PingRun) => boolean;
  /** Whether `candidate` is `sha` itself or one of its ancestors. */
  isAncestorOrSelf: (candidate: string) => boolean;
}

export type BeforeRef =
  | { ref: string; source: "last-ping"; runId: number }
  | { ref: string; source: "parent" };

/**
 * The commit whose sitemap is "before": the head of the newest successful run that actually
 * pinged and that this release descends from; the parent only if there is none.
 */
export function resolveBefore(sha: string, deps: BeforeDeps): BeforeRef {
  for (const run of deps.successfulRuns()) {
    if (!deps.isAncestorOrSelf(run.headSha)) continue;
    if (!deps.pinged(run)) continue;
    return { ref: run.headSha, source: "last-ping", runId: run.id };
  }
  return { ref: `${sha}^`, source: "parent" };
}

function gh(args: string[]): string {
  const repo = process.env.GITHUB_REPOSITORY;
  return execFileSync("gh", repo ? [...args, "--repo", repo] : args, {
    cwd: LAZYTOPPER_ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

/**
 * The commit a past run PINGED. SEARCHPING-2b: the workflow's `run-name` is
 * `search-ping <sha>`, because a `workflow_dispatch` run's headSha is the dispatched ref's
 * HEAD, not its `sha` input. Runs from before that title existed (plain "search-ping") were
 * all deployment_status runs, whose headSha IS the deployed commit — so that is the fallback.
 */
export function pingRunSha(row: { headSha: string; displayTitle?: string }): string {
  return /^search-ping ([0-9a-f]{7,40})$/i.exec((row.displayTitle ?? "").trim())?.[1] ?? row.headSha;
}

function successfulPingRuns(): PingRun[] {
  const rows = JSON.parse(
    gh([
      "run", "list", "--workflow", "search-ping", "--status", "success",
      "--limit", "30", "--json", "databaseId,headSha,displayTitle",
    ]),
  ) as Array<{ databaseId: number; headSha: string; displayTitle?: string }>;
  return rows.map((row) => ({ id: row.databaseId, headSha: pingRunSha(row) }));
}

function runPinged(run: PingRun): boolean {
  const view = JSON.parse(gh(["run", "view", String(run.id), "--json", "jobs"])) as {
    jobs?: Array<{ steps?: Array<{ name?: string; conclusion?: string }> }>;
  };
  return (view.jobs ?? []).some((job) =>
    (job.steps ?? []).some((step) => step.name === PING_STEP_NAME && step.conclusion === "success"),
  );
}

function git(args: string[]): boolean {
  try {
    execFileSync("git", args, { cwd: LAZYTOPPER_ROOT, stdio: ["ignore", "ignore", "ignore"] });
    return true;
  } catch {
    return false;
  }
}

/** Make sure a commit is present locally — a newer release may postdate the checkout. */
function haveCommit(sha: string): boolean {
  const present = (): boolean => git(["cat-file", "-e", `${sha}^{commit}`]);
  return present() || (git(["fetch", "--quiet", "origin", sha]) && present());
}

function isAncestor(ancestor: string, descendant: string): boolean {
  return haveCommit(ancestor) && haveCommit(descendant) && git(["merge-base", "--is-ancestor", ancestor, descendant]);
}

function gitShow(sha: string, path: string): string | null {
  try {
    return execFileSync("git", ["show", `${sha}:${path}`], {
      cwd: LAZYTOPPER_ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    return null;
  }
}

function base64url(input: string | Buffer): string {
  return Buffer.from(input).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

interface ServiceAccount {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

/** Service-account JWT → OAuth access token, scope `webmasters` (Search Console). */
async function googleAccessToken(account: ServiceAccount): Promise<string> {
  const tokenUri = account.token_uri ?? "https://oauth2.googleapis.com/token";
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/webmasters",
      aud: tokenUri,
      iat: now,
      exp: now + 600,
    }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const assertion = `${header}.${claims}.${base64url(signer.sign(account.private_key))}`;
  const response = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }).toString(),
  });
  if (!response.ok) {
    throw new Error(`searchPing: Google token exchange failed — HTTP ${response.status} ${await response.text()}`);
  }
  const token = ((await response.json()) as { access_token?: string }).access_token;
  if (!token) throw new Error("searchPing: Google token response carried no access_token");
  return token;
}

/** The Search Console `sitemaps.submit` endpoint for a property + sitemap. */
export function gscSubmitUrl(siteUrl: string, feedpath: string = SITEMAP_PUBLIC_URL): string {
  return (
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}` +
    `/sitemaps/${encodeURIComponent(feedpath)}`
  );
}

function arg(name: string): string | undefined {
  return process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
}

async function main(): Promise<void> {
  const sha = arg("sha") ?? process.env.DEPLOY_SHA;
  if (!sha || !/^[0-9a-f]{7,40}$/i.test(sha)) {
    throw new Error(`searchPing: --sha=<deployed commit> is required (got "${sha ?? ""}")`);
  }
  const dryRun = process.argv.includes("--dry-run");

  // ── CI-SPEED-1: was this push deliberately NOT deployed? (workflow step before the wait) ──
  // Decided by what www ACTUALLY serves. Skip only when the live commit is an ancestor and every
  // file since it is deploy-inert by vercel_ignore_build.mjs's classifier; every other outcome —
  // including a crash — writes skipped=false and the unchanged wait runs. Never pings.
  if (process.argv.includes("--inert-skip-check")) {
    // eslint-disable-next-line no-console
    const log = (line: string): void => console.log(line);
    let result: { skip: boolean; path: string; reason: string; live?: string | null; range?: string; files?: string[] };
    try {
      result = await decideInertSkip(sha, {
        readLiveSha: readServedSha,
        isAncestor: (ancestor: string, descendant: string) => isAncestor(ancestor, descendant),
        changedFiles: (from: string, to: string) => listChangedPaths(from, to, { cwd: LAZYTOPPER_ROOT }),
        sleep: (ms: number) => new Promise<void>((done) => setTimeout(done, ms)),
        log,
      });
    } catch (err) {
      result = { skip: false, path: "wait", reason: `skip check threw — waiting (${String(err)})` };
    }
    if (result.skip) {
      log(`SEARCH_PING: ${SKIP_LINE}`);
      log(`SEARCH_PING: live=${result.live} range=${result.range} (${result.reason})`);
      for (const file of result.files ?? []) log(`SEARCH_PING:   ${file}`);
    }
    log(
      `SEARCH_PING_PATH: ${result.skip ? "skip (deploy-inert, no wait, no ping)" : `wait (${result.path}: ${result.reason})`}`,
    );
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `skipped=${result.skip}
`);
    return;
  }

  // ── S2: the wait (workflow step 1) ────────────────────────────────────────────
  if (process.argv.includes("--wait")) {
    const result = await waitForRollout(sha, {
      readServedSha,
      isDescendant: (served) => !sameCommit(served, sha) && isAncestor(sha, served),
      sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
      now: () => Date.now(),
      // eslint-disable-next-line no-console
      log: (line) => console.log(line),
    });
    const live = result.outcome === "live";
    // eslint-disable-next-line no-console
    console.log(
      result.outcome === "live"
        ? `SEARCH_PING: release ${sha} is live on www — ${REQUIRED_CONSECUTIVE_READS} consecutive ` +
            `reads (${result.reads} in all). The ping step runs.`
        : `SEARCH_PING: www already serves ${result.servedSha}, which descends from ${sha} — ` +
            `superseded; that release's run will ping. No ping from this run.`,
    );
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `live=${live}\n`);
    return;
  }

  const keyFile = resolve(LAZYTOPPER_ROOT, "public", `${INDEXNOW_KEY}.txt`);
  if (!existsSync(keyFile) || readFileSync(keyFile, "utf8").trim() !== INDEXNOW_KEY) {
    throw new Error(`searchPing: the IndexNow key file public/${INDEXNOW_KEY}.txt is missing or wrong`);
  }

  const c12Flag = process.env.VITE_TS_C12_ENABLED;
  const c12ChemFlag = process.env.VITE_C12_CHEM;
  const c12PhysFlag = process.env.VITE_C12_PHYS;
  const committedAfter = gitShow(sha, SITEMAP_REPO_PATH);
  if (committedAfter === null) throw new Error(`searchPing: ${SITEMAP_REPO_PATH} does not exist at ${sha}`);
  const after = c12PingAfter(committedAfter, c12Flag, c12ChemFlag, c12PhysFlag);
  // ── S3: "before" = the last release that was pinged ─────────────────────────────
  const beforeRef = resolveBefore(sha, {
    successfulRuns: successfulPingRuns,
    pinged: runPinged,
    isAncestorOrSelf: (candidate) => sameCommit(candidate, sha) || isAncestor(candidate, sha),
  });
  const before = c12PingBefore(
    gitShow(beforeRef.ref, SITEMAP_REPO_PATH),
    c12Flag,
    gitShow(beforeRef.ref, "lazytopper/src/classes/class12/class12Seo.ts"),
    gitShow(beforeRef.ref, "lazytopper/scripts/seo/searchPing.ts"),
    c12ChemFlag,
    c12PhysFlag,
  );
  const urls = changedUrls(before, after);

  // eslint-disable-next-line no-console
  console.log(
    `SEARCH_PING: sha=${sha} before=${beforeRef.ref} (` +
      (beforeRef.source === "last-ping"
        ? `last successful ping, run ${beforeRef.runId}`
        : "no pinged ancestor — parent fallback") +
      `) sitemap_urls=${parseSitemap(after).size} ` +
      `changed=${urls.length}${before === null ? " (no sitemap at before)" : ""}`,
  );
  for (const url of urls) {
    // eslint-disable-next-line no-console
    console.log(`  ${url}`);
  }

  // ── IndexNow ─────────────────────────────────────────────────────────────────
  if (urls.length === 0) {
    // eslint-disable-next-line no-console
    console.log("SEARCH_PING: IndexNow — no new or restamped URLs, no request sent.");
  } else if (dryRun) {
    // eslint-disable-next-line no-console
    console.log(`SEARCH_PING: IndexNow — DRY RUN, body: ${JSON.stringify(indexNowBody(urls))}`);
  } else {
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(indexNowBody(urls)),
    });
    const text = await response.text();
    // eslint-disable-next-line no-console
    console.log(`SEARCH_PING: IndexNow — POST ${INDEXNOW_ENDPOINT} → HTTP ${response.status} ${text}`);
    if (!indexNowAccepted(response.status)) {
      throw new Error(`searchPing: IndexNow refused the submission — HTTP ${response.status}`);
    }
  }

  // ── Google Search Console (F5) ─────────────────────────────────────────────────
  const rawAccount = process.env.GSC_SERVICE_ACCOUNT ?? "";
  if (rawAccount.trim() === "") {
    // eslint-disable-next-line no-console
    console.log(
      "::notice::SEARCH_PING: GSC_SERVICE_ACCOUNT is not configured — Search Console " +
        "sitemap resubmission skipped.",
    );
    return;
  }
  const siteUrl = (process.env.GSC_SITE_URL ?? "").trim() || "https://www.lazytopper.com/";
  const endpoint = gscSubmitUrl(siteUrl);
  if (dryRun) {
    // eslint-disable-next-line no-console
    console.log(`SEARCH_PING: Search Console — DRY RUN, would PUT ${endpoint}`);
    return;
  }
  const token = await googleAccessToken(JSON.parse(rawAccount) as ServiceAccount);
  const response = await fetch(endpoint, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });
  // eslint-disable-next-line no-console
  console.log(`SEARCH_PING: Search Console — PUT sitemaps.submit(${siteUrl}) → HTTP ${response.status}`);
  if (!response.ok) {
    throw new Error(`searchPing: Search Console sitemaps.submit failed — HTTP ${response.status} ${await response.text()}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exitCode = 1;
  });
}
