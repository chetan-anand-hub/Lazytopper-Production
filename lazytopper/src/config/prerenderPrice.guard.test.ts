// PRERENDER-PRICE-GUARD-1 (owner ruling 29 Oct 2026): prerendered snapshots keep their prices, and
// CI fails when a saved price differs from the live price setting, so a price change forces a
// re-capture instead of relying on memory. See [FU-PRERENDER-FORPARENTS-PRICE-AFTER-30NOV].
//
// HOW IT CANNOT GO VACUOUS: the scan pins each product to the markup that renders it (read from
// ForParentsPage.tsx / PacksPage.tsx), and the test asserts the scan FOUND
// the known occurrences. A markup change that makes an extractor match nothing fails the "found"
// test; it does not pass silently. Any rupee token in a priced page that no extractor claimed
// also fails.
//
// CLOCK: the expected Board Pass price depends on the date. The real-snapshot test uses the real
// "now" and is skipped under a shifted test clock (LT_TEST_CLOCK, the CI 2030 / IST-midnight jobs),
// where a stale snapshot is expected. The mutation test pins its own clock and always runs.
import { describe, it, expect, afterEach, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { parentPriceModel } from "../pages/ForParentsPage";
import { predictCbseExamDate } from "../services/cbseExamDate";
import { PACK_PRICE_INR, packBaseInr, packGstBreakdown, type PackSku } from "../services/packs";
import { boardPassFoundingPriceLine, boardPassGstBreakdown, boardPassGstExclusive, displayPlusGst, GST_EXCLUSIVE_FROM_MS, payDisplay, buyDisplay } from "./pricing";
import { RECHECK_PRICE_LABEL } from "../lib/checksPolicy/checksPolicy";

const ROOT = resolve(__dirname, "../../prerendered");

export type Found = { file: string; product: string; shown: string; expected: string };

const PACK_BY_LABEL: Record<string, PackSku> = {
  "Maths CBQ Pack": "pack_cbq",
  "Science CBQ Pack": "pack_cbq",
  "Chapter Pack": "pack_chapter",
  "Mock Pack": "pack_mock",
  "Subject Pack": "pack_subject",
  "Maths + Science Bundle": "pack_bundle",
  // TS-PACK-1: the Test Series Pack row on /packs.
  "Test Series Pack": "test_series",
};
const LABELS = Object.keys(PACK_BY_LABEL).map((l) => l.replace(/[+]/g, "\\+")).join("|");
// GST-EXCL-1: a price TAG may carry " + GST" (from 7 Nov 2026); the captured group is the WHOLE shown figure, so a snapshot
// that drops or adds the suffix is a mismatch exactly like a changed number.
const AMT = "₹([\\d,]+(?: \\+ GST)?)";
// SEO-SELL-3: a Buy button names the tag AND the total: "₹199 + GST (₹235 total)" (the whole shown figure is captured).
const AMTB = "₹([\\d,]+(?: \\+ GST \\(₹[\\d,]+ total\\))?)";

function listHtml(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...listHtml(p));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out.sort();
}

/** Pure: scan one snapshot. Returns what it found and any rupee token no extractor claimed. */
export function scanSnapshot(file: string, html: string, now: Date, boardIso: string) {
  const model = parentPriceModel(now, boardIso);
  const found: Found[] = [];
  const claimed = new Set<number>();
  const take = (re: RegExp, product: (m: RegExpExecArray) => string, expected: (m: RegExpExecArray) => string | null) => {
    for (const m of html.matchAll(new RegExp(re.source, "g"))) {
      // SEO-SELL-3: the shown figure may hold two rupee tokens ("₹199 + GST (₹235 total)"): the whole figure is checked, so claim both.
      for (let i = m[0].indexOf("₹"); i !== -1; i = m[0].indexOf("₹", i + 1)) claimed.add(m.index! + i);
      const exp = expected(m as RegExpExecArray);
      found.push({ file, product: product(m as RegExpExecArray), shown: `₹${m[m.length - 1]}`, expected: exp ?? "(unquotable)" });
    }
  };
  // GST-EXCL-1 (owner scope, 4 Nov 18:23 IST): a TAG is "₹49 + GST" from the cut-off; a Buy/Pay BUTTON names the amount CHARGED.
  const packExp = (label: string) => displayPlusGst(packBaseInr(PACK_BY_LABEL[label], now), now);
  const packPay = (label: string) => buyDisplay(packBaseInr(PACK_BY_LABEL[label], now), now);
  // /for-parents Board Pass (ForParentsPage: <span class="lt-fp__price-amt">). PRICE-FIXED-1: there is no Month pass line.
  // PARENTS-V2-1: the hero price card (`fp-price-amt`), the two Pay buttons (hero + second), the founding-price line and the CBQ price.
  take(new RegExp(`data-testid="fp-price-amt">${AMT}`), () => "Board Pass", () => model?.boardPassDisplay ?? null);
  // PARENTS-PAY-1: the two "Pay for my child · ₹N" buttons (hero + price section) carry the Board Pass price (boardPassPriceDisplay, read after mount).
  take(new RegExp(`data-testid="fp-pay-(?:hero|second)"[^>]*>Pay for my child · ${AMT}<`), () => "Board Pass (Pay button)", () => model?.boardPassPayDisplay ?? null);
  // PARENTS-V2-1: the founding-price line "Founding price ends 30 Nov · ₹1,917 + GST, then ₹2,499 + GST": both figures claimed, the whole line
  // compared with the live config line (it is gone from 1 Dec, so a stale snapshot fails until re-captured).
  for (const m of html.matchAll(/data-testid="fp-price-deadline">([^<]*)</g)) {
    const line = m[1];
    const start = m.index! + m[0].indexOf(line);
    for (const t of line.matchAll(/₹/g)) claimed.add(start + t.index!);
    found.push({ file, product: "Board Pass (founding line)", shown: line, expected: boardPassFoundingPriceLine(now) ?? "" });
  }
  take(new RegExp(`data-testid="fp-cbq-price">${AMT}<`), () => "Maths CBQ Pack (for-parents link)", () => packExp("Maths CBQ Pack"));
  // (retired from /for-parents by PARENTS-V2-1; the component is deleted, an old snapshot that still carries this markup is still scanned) packs (formerly ParentPacksSection): name span, then the price span in the same <li>.
  for (const li of html.matchAll(/<li class="lt-fpk__item">([\s\S]*?)<\/li>/g)) {
    const name = /class="lt-fpk__name">([^<]+)/.exec(li[1])?.[1]?.trim() ?? "";
    const p = new RegExp(`data-testid="fp-packs-price">${AMT}<`).exec(li[1]);
    if (!p) continue;
    claimed.add(li.index! + li[0].indexOf(p[0]) + p[0].indexOf("₹"));
    found.push({ file, product: name, shown: `₹${p[1]}`, expected: PACK_BY_LABEL[name] ? packExp(name) : "(unknown pack label)" });
  }
  // /for-parents hero link ("PDF question banks · from ₹49" = the cheapest pack, the Chapter Pack) and the band (PARENTS-PACKS-2/3).
  take(new RegExp(`PDF question banks · from ${AMT}`), () => "Chapter Pack (hero 'from' price)", () => packExp("Chapter Pack"));
  take(new RegExp(`<li>(${LABELS})(?:<span class="lt-fpk-band__new">NEW</span>)?<span class="lt-fpk-band__price" data-testid="fp-band-price">${AMT}`), (m) => m[1], (m) => packExp(m[1]));
  // /packs (PacksPage): tiles, CBQ cards, CBQ buttons, CBQ sentence + footer.
  take(new RegExp(`class="lt-packs__tname">(${LABELS})</span><span class="lt-packs__tprice">${AMT}`), (m) => m[1], (m) => packExp(m[1]));
  // PACKS-TIDY-1: the Bundle card (h2 name + price) and the collapsed smaller-pack rows (summary name + price).
  take(new RegExp(`class="lt-pt__name">(${LABELS})</h2><p class="lt-pt__price">${AMT}`), (m) => m[1], (m) => packExp(m[1]));
  take(new RegExp(`class="lt-pt__sname">(${LABELS})</span><span class="lt-pt__sprice">${AMT}`), (m) => m[1], (m) => packExp(m[1]));
  take(new RegExp(`class="lt-cbq__name">(${LABELS})</h3><p class="lt-cbq__price">${AMT}`), (m) => m[1], (m) => packExp(m[1]));
  take(new RegExp(`(?:>|\\. |^)(${LABELS}) · ${AMT}<`), (m) => m[1], (m) => packExp(m[1]));
  // SELL-FIX-1: the GST total beside a SEO landing page's price tag ("(₹117 total)"), a separate span after the tag; checked against the
  // total the pack helper (buyDisplay) quotes for that pack.
  take(
    new RegExp(`>(${LABELS}) · ₹[\\d,]+(?: \\+ GST)?</span><span class="lt-seol__price-total"> \\(₹([\\d,]+) total\\)<`),
    (m) => `${m[1]} (GST total)`,
    (m) => `₹${/\(₹([\d,]+) total\)/.exec(packPay(m[1]))?.[1] ?? "?"}`,
  );
  take(new RegExp(`(${LABELS}) ${AMT}(?: ·|\\.)`), (m) => m[1], (m) => packExp(m[1]));
  // BYTE-CBQ-1: the one-tap "Buy Maths CBQ · ₹199" buttons (hub hero + every CBQ chapter page) and the hub hero's price line.
  take(new RegExp(`Buy (Maths|Science) CBQ · ${AMTB}<`), (m) => `${m[1]} CBQ Pack (one-tap button)`, (m) => packPay(`${m[1]} CBQ Pack`));
  take(new RegExp(`CBQ Pack ${AMT} per subject`), () => "CBQ Pack (hub hero price line)", () => packExp("Maths CBQ Pack"));
  take(new RegExp(`One-time ${AMT} per pack`), () => "CBQ Pack (one-time line)", () => packExp("Maths CBQ Pack"));
  // PACKS-TIDY-2: /packs as "Question Bank + Mocks" (captured with packs dark): the Bundle's price, each row's summary price, the
  // neutral buttons that hold each Buy's place ("Maths + Science Bundle · …", "Maths Subject Pack · …", "Choose a Maths chapter · …"),
  // the GST breakup under each (its pack read from the twin box around it), the CBQ link card and the CBQ FAQ line.
  if (/(^|\/)packs\.html$/.test(file)) {
    take(new RegExp(`class="lt-pk-bundle__amt">${AMT}`), () => "Maths + Science Bundle", () => packExp("Maths + Science Bundle"));
    take(new RegExp(`class="lt-pk-row__name">(${LABELS})</span><span class="lt-pk-row__price">${AMT}`), (m) => m[1], (m) => packExp(m[1]));
    // Review N1: the static neutral buttons name the TOTAL charged, as the app's Buy does ("Bundle · ₹353", a row's "₹235").
    const neutralSku: Record<string, string> = { bundle: "Maths + Science Bundle", subject: "Subject Pack", mock: "Mock Pack", "test-series": "Test Series Pack" };
    take(new RegExp(`data-testid="pk-buy-(bundle|subject|mock|test-series)-neutral">(?:Bundle · |Test Series · )?${AMTB}<`), (m) => `${neutralSku[m[1]]} (neutral button)`, (m) => packPay(neutralSku[m[1]]));
    // v1.2: the accessible names that carry a price (a compact button's "<Pack> · <price>", the CBQ link's full line).
    take(new RegExp(`aria-label="(${LABELS}) · ${AMT}"`), (m) => `${m[1]} (accessible name)`, (m) => packExp(m[1]));
    take(new RegExp(`aria-label="CBQ Packs · [^"·]*· ${AMT}\\.`), () => "CBQ Pack (packs link name)", () => packExp("Maths CBQ Pack"));
    // v1.2 L3 / review N2: the one-line CBQ link ("CBQ PACKS" tag, then the price).
    take(new RegExp(`class="lt-pk-lrow__t">${AMT} per subject<`), () => "CBQ Pack (packs link card)", () => packExp("Maths CBQ Pack"));
    take(new RegExp(`their own page, ${AMT} per subject`), () => "CBQ Pack (packs FAQ)", () => packExp("Maths CBQ Pack"));
    const twinSku: Record<string, PackSku> = { bundle: "pack_bundle", subject: "pack_subject", mock: "pack_mock", chapter: "pack_chapter", "test-series": "test_series", test_series: "test_series" };
    // The Bundle's breakup sits under its Buy (twin box); a row's (v1.2 L2) inside the opened row, marked with its sku.
    // TS-PACK-1: the Test Series twin box ("pk-buy-test-series") and its row breakup ("tile-gst-test_series") too.
    for (const m of html.matchAll(/(?:data-lt-twin="pk-buy-(bundle|test-series)"[^>]*>(?:(?!data-lt-twin)[\s\S])*?<span class="lt-ptb__gst">|data-testid="tile-gst-(?:pack_(\w+)|(test_series))">)(₹[\d,]+ \+ ₹[\d,]+ GST \(18%\) = ₹[\d,]+)</g)) {
      const key = m[1] ?? m[2] ?? m[3];
      const line = m[4];
      const sku = twinSku[key];
      const start = m.index! + m[0].lastIndexOf(line);
      for (const t of line.matchAll(/₹/g)) claimed.add(start + t.index!);
      found.push({ file, product: `${sku ?? key} (GST breakup)`, shown: line, expected: (sku && packGstBreakdown(sku, now)) || "(unknown pack)" });
    }
  }
  // C12-LAUNCH-FLAGS-1: the CHECKS-POLICY-1 re-check price ("₹29 + GST (₹34 total)"), in the post-cutoff checks wording the selling
  // pages carry once VITE_CHECKS_POLICY_CUTOFF_MS is in the capture build (/board-pass and /test-series FAQ, /packs, /sample-paper).
  // Both figures claimed; the whole label compared with the live RECHECK_PRICE_LABEL. Only on the pages this guard already scans as
  // priced (claiming on /pricing or /test-series would make them "priced" here, and they are deliberately not scanned).
  if (/(^|\/)(board-pass|packs|sample-paper-class-10)\.html$/.test(file)) {
    take(
      /(?:re-check it for |re-check a full paper for |after fixing your answers, it's )₹([\d,]+ \+ GST \(₹[\d,]+ total\))/,
      () => "Re-check (CHECKS-POLICY-1)",
      () => RECHECK_PRICE_LABEL,
    );
  }
  // PRICING-PAGES-1: the two dedicated sales pages (only there: /pricing carries the same Pay markup and is not a scanned page).
  if (/(^|\/)(board-pass|cbq-packs)\.html$/.test(file)) {
    take(/>Pay ₹([\d,]+) once · valid till 28 Feb 2027</, () => "Board Pass (Pay button)", () => model?.boardPassPayDisplay ?? null);
    take(new RegExp(`class="lt-cbq__name"[^>]*>(${LABELS})</h2><p class="lt-cbq__price[^"]*">${AMT}`), (m) => m[1], (m) => packExp(m[1]));
    take(new RegExp(`>${AMT} per subject →<`), () => "CBQ Pack (sales link)", () => packExp("Maths CBQ Pack"));
    take(new RegExp(`>Bundle ${AMT} →<`), () => "Maths + Science Bundle (sales link)", () => packExp("Maths + Science Bundle"));
    take(new RegExp(`>from ${AMT} →<`), () => "Chapter Pack (sales 'from' link)", () => packExp("Chapter Pack"));
    // The GST breakups ("₹199 + ₹36 GST (18%) = ₹235"): a pack's under its Buy, the Board Pass's under its Pay. All three figures claimed.
    for (const m of html.matchAll(/(?:data-testid="tile-gst-(pack_\w+)">)?(₹[\d,]+ \+ ₹[\d,]+ GST \(18%\) = ₹[\d,]+)/g)) {
      const line = m[2];
      const start = m.index! + m[0].indexOf(line);
      for (const t of line.matchAll(/₹/g)) claimed.add(start + t.index!);
      const expected = m[1] ? packGstBreakdown(m[1] as PackSku, now) : boardPassGstBreakdown(now);
      found.push({ file, product: m[1] ? `${m[1]} (GST breakup)` : "Board Pass (GST breakup)", shown: line, expected: expected ?? "(unquotable)" });
    }
  }

  // Unclaimed rupee tokens in a page that carries priced markup: fail rather than ignore.
  // The per-day line is a different, daily-moving figure and is deliberately not guarded.
  const unclaimed: string[] = [];
  if (found.length > 0) {
    for (const m of html.matchAll(/₹[\d,]+/g)) {
      if (claimed.has(m.index!)) continue;
      if (/≈\s*$/.test(html.slice(Math.max(0, m.index! - 3), m.index!))) continue;
      unclaimed.push(`${file}: unclaimed rupee token ${m[0]} near "${html.slice(Math.max(0, m.index! - 60), m.index!).replace(/<[^>]*>/g, " ").trim()}"`);
    }
  }
  return { found, unclaimed };
}

export function mismatchMessages(found: Found[]): string[] {
  return found
    .filter((f) => f.shown !== f.expected)
    .map((f) => `${f.file}: snapshot shows ${f.shown} for ${f.product}, live price is ${f.expected} — re-capture the prerender (capture job artifact flow)`);
}

function scanAll(now: Date, boardIso: string) {
  const found: Found[] = [];
  const unclaimed: string[] = [];
  for (const abs of listHtml(ROOT)) {
    const rel = relative(ROOT, abs).replace(/\\/g, "/");
    const r = scanSnapshot(rel, readFileSync(abs, "utf8"), now, boardIso);
    found.push(...r.found);
    unclaimed.push(...r.unclaimed);
  }
  return { found, unclaimed };
}

const SHIFTED = Boolean(process.env.LT_TEST_CLOCK);
afterEach(() => vi.useRealTimers());

describe("PRERENDER-PRICE-GUARD-1 — saved snapshot prices match the live price setting", () => {
  const now = new Date();
  const scan = scanAll(now, predictCbseExamDate("10"));

  it("TS-PRICE-2: no Test Series price is frozen in /packs or /pricing (a snapshot would claim 999 after 1 Dec)", () => {
    for (const dir of ["", "__desktop/"]) {
      const packs = readFileSync(join(ROOT, `${dir}packs.html`), "utf8");
      const pricing = readFileSync(join(ROOT, `${dir}pricing.html`), "utf8");
      const around = (html: string, marker: string, span = 400) => [...html.matchAll(new RegExp(marker, "g"))].map((m) => html.slice(m.index!, m.index! + span));
      for (const chunk of around(packs, 'class="lt-pk-row__name">Test Series Pack</span>', 260)) expect(chunk.split("</summary>")[0]).not.toMatch(/₹/);
      for (const chunk of around(packs, 'data-testid="tile-gst-test_series"', 200)) expect(chunk.split("</p>")[0]).not.toMatch(/₹/);
      for (const chunk of around(packs, 'data-testid="pk-buy-test-series-neutral"', 300)) expect(chunk.split("</div>")[0]).not.toMatch(/₹/);
      for (const chunk of around(pricing, 'data-testid="hub-tab-ts"', 300)) expect(chunk.split("</button>")[0]).not.toMatch(/₹/);
      for (const chunk of around(pricing, 'data-testid="hub-ts-price"', 300)) expect(chunk.split("</p>")[0]).not.toMatch(/₹/);
      for (const html of [packs, pricing]) expect(html).not.toMatch(/₹999(?![\d,])|₹1,499|₹1,179|₹1,769/);
      expect(packs).not.toContain("founding price till");
      expect(pricing).not.toContain("founding price till");
    }
  });

  it("the scan finds the known occurrences in both variants (cannot pass vacuously)", () => {
    for (const dir of ["", "__desktop/"]) {
      const of = (f: string) => scan.found.filter((x) => x.file === `${dir}${f}`);
      const fp = of("for-parents.html").map((x) => x.product);
      expect(fp).toContain("Board Pass");
      expect(fp).toContain("Board Pass (Pay button)");
      expect(fp).not.toContain("Month pass");
      // PARENTS-V2-1: the price card, the founding line, both Pay buttons and the CBQ link price.
      for (const l of ["Board Pass (founding line)", "Maths CBQ Pack (for-parents link)"]) expect(fp).toContain(l);
      expect(fp.filter((x) => x === "Board Pass (Pay button)").length).toBe(2);
      expect(of("for-parents.html").length).toBeGreaterThanOrEqual(5);
      const pk = of("packs.html").map((x) => x.product);
      // PACKS-TIDY-2: the CBQ card left /packs (a link card + an FAQ line name its price); each Buy's place is a neutral button + GST line.
      for (const l of ["Chapter Pack", "Mock Pack", "Subject Pack", "Maths + Science Bundle", "CBQ Pack (packs link card)", "pack_bundle (GST breakup)", "pack_chapter (GST breakup)"]) expect(pk).toContain(l);
      // TS-PRICE-2: the Test Series figures are CLOCK-DERIVED (999 -> 1,499 at 00:00 IST 1 Dec), so they are written after mount in a
      // `data-lt-clock` node and STRIPPED from the capture: none of them may appear in the snapshot (see the test below).
      for (const l of ["Test Series Pack", "Test Series Pack (neutral button)", "test_series (GST breakup)"]) expect(pk).not.toContain(l);
      expect(of("packs.html").length).toBeGreaterThanOrEqual(7);
    }
    // PRICING-PAGES-1: both sales pages are scanned in both variants (the Pay / Buy, the card price, the links, the GST breakups).
    for (const dir of ["", "__desktop/"]) {
      const bp = scan.found.filter((x) => x.file === `${dir}board-pass.html`).map((x) => x.product);
      expect(bp).toEqual(expect.arrayContaining(["Board Pass (Pay button)", "Board Pass (GST breakup)", "CBQ Pack (sales link)", "Maths + Science Bundle (sales link)"]));
      const cq = scan.found.filter((x) => x.file === `${dir}cbq-packs.html`).map((x) => x.product);
      // PRICING-PAGES-2 R4: the static page carries the shop's neutral "Maths CBQ Pack · <price>" button (captured with packs dark),
      // claimed as "Maths CBQ Pack"; the app's Buy + GST breakup are not in the snapshot.
      expect(cq).toEqual(expect.arrayContaining(["Maths CBQ Pack", "CBQ Pack (one-time line)", "Chapter Pack (sales 'from' link)"]));
      expect(cq.filter((x) => x === "Maths CBQ Pack").length).toBeGreaterThanOrEqual(2);
    }
    expect(scan.found.length).toBeGreaterThanOrEqual(26); // PACKS-TIDY-1: 34 -> 28; PARENTS-V2-1: for-parents 7 -> 5 per variant
  });

  it("C12-LAUNCH-FLAGS-1: the re-check price in the checks wording is found and checked on /board-pass and /packs (both variants)", () => {
    for (const f of ["board-pass.html", "__desktop/board-pass.html", "packs.html", "__desktop/packs.html"]) {
      expect(scan.found.filter((x) => x.file === f && x.product === "Re-check (CHECKS-POLICY-1)").length).toBeGreaterThanOrEqual(1);
    }
  });

  it("no rupee amount on a priced page is left unchecked", () => {
    expect(scan.unclaimed).toEqual([]);
  });

  // [FU-NIGHTLY-SKIPPED-1] Never skipped: the nightly refuses ANY skipped test, and `it.skipIf(SHIFTED)` made
  // every shifted-clock leg report 1 skipped. Under a shifted clock the date-driven prices (Board Pass, Month
  // pass) legitimately differ from the snapshot (that is what the 2026-11-18 MUTATION PROOF below pins), but
  // pack and bundle prices do not move with the clock, so those are still asserted exactly. At the real clock
  // (every PR run) the assertion is the full, unchanged one.
  // GST-EXCL-1: pack prices now move ONCE with the clock (the 7 Nov 2026 GST cut-off). Under a shifted clock they are still
  // asserted EXACTLY, against the live price on the same side of that cut-off as the snapshot was captured (a snapshot that
  // carries any "+ GST" tag was captured after it). At the real clock the full, unchanged assertion runs.
  it("every saved price equals the live price as of the clock", () => {
    if (!SHIFTED) {
      expect(mismatchMessages(scan.found)).toEqual([]);
      return;
    }
    const capturedAfterCut = scan.found.some((f) => f.shown.endsWith(" + GST"));
    const side = capturedAfterCut === boardPassGstExclusive(now) ? now : new Date(capturedAfterCut ? GST_EXCLUSIVE_FROM_MS : GST_EXCLUSIVE_FROM_MS - 1);
    const sided = scanAll(side, predictCbseExamDate("10"));
    expect(mismatchMessages(sided.found).filter((m) => /Pack|Bundle/.test(m))).toEqual([]);
  });

  it("MUTATION PROOF: a stale Board Pass price in a snapshot is caught (PRICE-FIXED-1: the live price no longer moves with the date)", () => {
    const stale = `<p><strong data-testid="fp-price-amt">₹2,396</strong></p>`;
    const pinned = new Date("2026-11-18T10:00:00+05:30");
    const r = scanSnapshot("for-parents.html", stale, pinned, predictCbseExamDate("10"));
    expect(mismatchMessages(r.found)).toEqual([
      "for-parents.html: snapshot shows ₹2,396 for Board Pass, live price is ₹1,917 + GST — re-capture the prerender (capture job artifact flow)",
    ]);
    // ...and the live price steps to "+ GST" at the GST cut-off (GST-EXCL-1); PRICE-HOLD-1: it does NOT step at 1 Dec.
    expect(parentPriceModel(new Date("2026-11-06T23:59:59+05:30"), "2027-02-17")?.boardPassDisplay).toBe("₹1,917");
    expect(parentPriceModel(new Date("2026-11-30T23:59:59+05:30"), "2027-02-17")?.boardPassDisplay).toBe("₹1,917 + GST");
    expect(parentPriceModel(new Date("2026-12-01T00:00:00+05:30"), "2027-02-17")?.boardPassDisplay).toBe("₹1,917 + GST");
    expect(parentPriceModel(new Date("2026-12-01T00:00:00+05:30"), "2027-02-17")?.boardPassPayDisplay).toBe("₹2,262");
  });

  it("MUTATION PROOF (PACKS-TIDY-2): a stale /packs row price, neutral button or GST breakup is caught", () => {
    const after = new Date(GST_EXCLUSIVE_FROM_MS + 1);
    const html =
      `<span class="lt-pk-row__name">Mock Pack</span><span class="lt-pk-row__price">₹98 + GST</span>` +
      `<p class="lt-pk-row__gst" data-testid="tile-gst-pack_mock">₹98 + ₹18 GST (18%) = ₹116</p>` +
      `<div data-lt-twin="pk-buy-mock"><button data-testid="pk-buy-mock-neutral">₹116</button></div>`;
    const r = scanSnapshot("packs.html", html, after, predictCbseExamDate("10"));
    expect(r.unclaimed).toEqual([]);
    expect(mismatchMessages(r.found)).toHaveLength(3);
    // the /packs-only extractors (row price, GST breakup, compact neutral button) read nothing on another page
    expect(scanSnapshot("pricing.html", html, after, predictCbseExamDate("10")).found).toHaveLength(0);
  });

  it("MUTATION PROOF: a changed pack price is caught", () => {
    const html = `<li class="lt-fpk__item"><span class="lt-fpk__name">Mock Pack</span><span class="lt-fpk__price" data-testid="fp-packs-price">₹${PACK_PRICE_INR.pack_mock + 1}</span></li>`;
    const pre = new Date(GST_EXCLUSIVE_FROM_MS - 1);
    const r = scanSnapshot("x.html", html, pre, predictCbseExamDate("10"));
    expect(mismatchMessages(r.found)).toEqual([
      `x.html: snapshot shows ₹${PACK_PRICE_INR.pack_mock + 1} for Mock Pack, live price is ₹${PACK_PRICE_INR.pack_mock} — re-capture the prerender (capture job artifact flow)`,
    ]);
  });

  it("MUTATION PROOF: a changed band price and a changed hero 'from' price are caught", () => {
    const html = `<a>PDF question banks · from ₹${PACK_PRICE_INR.pack_chapter + 1}</a><li>Mock Pack<span class="lt-fpk-band__price" data-testid="fp-band-price">₹${PACK_PRICE_INR.pack_mock + 1}</span></li>`;
    const r = scanSnapshot("x.html", html, new Date(GST_EXCLUSIVE_FROM_MS - 1), predictCbseExamDate("10"));
    expect(r.unclaimed).toEqual([]);
    expect(mismatchMessages(r.found)).toHaveLength(2);
  });

  it("GST-EXCL-1 MUTATION PROOF: after the cut-off a tag WITHOUT \"+ GST\" and a Pay button showing the BASE are both caught; the right ones pass", () => {
    const after = new Date(GST_EXCLUSIVE_FROM_MS + 3_600_000);
    const board = predictCbseExamDate("10");
    const stale =
      `<li class="lt-fpk__item"><span class="lt-fpk__name">Mock Pack</span><span class="lt-fpk__price" data-testid="fp-packs-price">₹${PACK_PRICE_INR.pack_mock}</span></li>` +
      `<button data-testid="fp-pay-hero">Pay for my child · ₹1,917</button>` +
      `<a>Buy Maths CBQ · ₹${PACK_PRICE_INR.pack_cbq}</a>`;
    const bad = scanSnapshot("x.html", stale, after, board);
    expect(bad.unclaimed).toEqual([]);
    expect(mismatchMessages(bad.found).sort()).toEqual([
      `x.html: snapshot shows ₹${PACK_PRICE_INR.pack_mock} for Mock Pack, live price is ₹${PACK_PRICE_INR.pack_mock} + GST — re-capture the prerender (capture job artifact flow)`,
      "x.html: snapshot shows ₹1,917 for Board Pass (Pay button), live price is ₹2,262 — re-capture the prerender (capture job artifact flow)",
      `x.html: snapshot shows ₹${PACK_PRICE_INR.pack_cbq} for Maths CBQ Pack (one-tap button), live price is ${buyDisplay(PACK_PRICE_INR.pack_cbq, after)} — re-capture the prerender (capture job artifact flow)`,
    ].sort());
    const fresh =
      `<li class="lt-fpk__item"><span class="lt-fpk__name">Mock Pack</span><span class="lt-fpk__price" data-testid="fp-packs-price">₹${PACK_PRICE_INR.pack_mock} + GST</span></li>` +
      `<button data-testid="fp-pay-hero">Pay for my child · ₹2,262</button>` +
      `<a>Buy Maths CBQ · ${buyDisplay(PACK_PRICE_INR.pack_cbq, after)}</a>`;
    const good = scanSnapshot("x.html", fresh, after, board);
    expect(good.unclaimed).toEqual([]);
    expect(mismatchMessages(good.found)).toEqual([]);
    expect(good.found).toHaveLength(3);
  });

  it("no saved snapshot carries a month-pass line (the month price is hidden: PRICE-FIXED-1)", () => {
    expect(scan.found.filter((f) => f.product === "Month pass")).toEqual([]);
  });
});
