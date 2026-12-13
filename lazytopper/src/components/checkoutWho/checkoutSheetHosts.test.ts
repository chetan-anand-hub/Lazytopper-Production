/**
 * PAY-ACCOUNT-1 item 6 - every Pay / Buy (the Board Pass and every pack) opens the SAME "Who will use it?" sheet, so the
 * pay-first account flow is one flow everywhere. A source-level guard: both hosts lazy-load the ONE CheckoutSheet module,
 * PassCheckout's Board Pass Pay opens it, and every PacksShop buy path (signed-out tap, signed-in tap, the one-tap entry
 * from a landing / sample link) sets the same `who` state that mounts it. A second sheet or a buy path that bypasses it
 * turns this red.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(join(SRC, rel), "utf8");
const SHEET_IMPORT = /lazy\(\(\) => import\("\.\.\/checkoutWho\/CheckoutSheet"\)\)/;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

describe("one sheet behind every Pay / Buy", () => {
  it("PassCheckout and PacksShop lazy-load the SAME CheckoutSheet module", () => {
    expect(read("components/pricing/PassCheckout.tsx")).toMatch(SHEET_IMPORT);
    expect(read("components/packs/PacksShop.tsx")).toMatch(SHEET_IMPORT);
    // PARENTS-PAY-1: the /for-parents host lazy-loads the same module too.
    // PARENTS-V2-1: the page itself lazy-loads it now (the old ParentBoardPassSheet wrapper is retired).
    expect(read("pages/ForParentsPage.tsx")).toMatch(/lazy\(\(\) => import\("\.\.\/components\/checkoutWho\/CheckoutSheet"\)\)/);
  });

  it("PassCheckout: a SIGNED-OUT Board Pass Pay opens the sheet; a signed-in one buys directly (CHECKOUT-SELF-1)", () => {
    const src = read("components/pricing/PassCheckout.tsx");
    // CHECKOUT-ONE-TAP-1: the same branch records whether a real tap (not a ?buy= resume) opened it, so the sheet pays at once.
    expect(src).toMatch(/if \(who && passType === "till_boards" && !opts\.fromWho && !signedIn\) \{\s*setWhoTap\(opts\.resumed !== true\);\s*setWhoOpen\(true\);\s*return;/);
    expect(src).toMatch(/\.\.\.\(!signedIn && whoTap \? \{ autoPaySelf: true \} : \{\}\)/);
    expect(src).toMatch(/\{who && whoOpen && \(/);
  });

  it("PacksShop: the signed-out tap, the signed-in tap and the one-tap entry all set the sheet's state", () => {
    const src = read("components/packs/PacksShop.tsx");
    // CHECKOUT-ONE-TAP-1: a real signed-out tap (not a resume, not /for-parents, not a chapter-less Chapter Pack) marks the sheet `tap`.
    expect(src).toMatch(/if \(whoEnabled\) \{\s*\/\/[^\n]*\n\s*setWho\(\{ sku, target, \.\.\.\(opts\.resumed !== true && !checkoutAudience && \(sku !== "pack_chapter" \|\| target\) \? \{ tap: true \} : \{\}\) \}\);\s*return;/);
    expect(src).toMatch(/\.\.\.\(!signedIn && who\.tap \? \{ autoPaySelf: true \} : \{\}\)/);
    // the ?buy= link arrival (line below) never auto-pays: it sets no `tap`.
    // CHECKOUT-SELF-1: the signed-in tap buys directly (only the /for-parents audience keeps the sheet first); the secondary link opens the sheet.
    expect(src).toMatch(/if \(whoEnabled && checkoutAudience && !opts\.fromWho\) \{\s*setWho\(/);
    expect(src).toMatch(/<SomeoneElseLink[^>]*onOpen=\{\(\) => setWho\(\{ sku, target \}\)\}/);
    expect(src).toMatch(/if \(whoEnabled\) setWho\(\{ sku: want\.sku, target: want\.target \}\);/);
    expect(src).toMatch(/<CheckoutSheet/);
  });

  it("no other module mounts a CheckoutSheet (one sheet, not two)", () => {
    const hosts = walk(SRC)
      .filter((f) => !f.includes(`${join("components", "checkoutWho")}`))
      .filter((f) => /<CheckoutSheet\b/.test(readFileSync(f, "utf8")))
      .map((f) => f.slice(SRC.length + 1).split("\\").join("/"))
      .sort();
    // PARENTS-PAY-1: /for-parents mounts the SAME sheet for the Board Pass (audience="parent"); still one sheet component, three hosts (PacksShop, PassCheckout, the page itself; the old ParentBoardPassSheet wrapper was deleted by [FU-PARENTS-V1-RETIRE]).
    // C12-PAYFIRST-1: the Class 12 Test Series' signed-out Buy mounts the SAME sheet with a Class 12 item (classes/class12/C12PayFirst).
    expect(hosts).toEqual(["classes/class12/C12PayFirst.tsx", "components/packs/PacksShop.tsx", "components/pricing/PassCheckout.tsx", "pages/ForParentsPage.tsx"]);
  });

  it("C12-PAYFIRST-1: the Class 12 host lazy-loads the SAME CheckoutSheet module and a real tap auto-pays (Class 10's one-tap)", () => {
    const src = read("classes/class12/C12PayFirst.tsx");
    expect(src).toMatch(/lazy\(\(\) => import\("\.\.\/\.\.\/components\/checkoutWho\/CheckoutSheet"\)\)/);
    expect(src).toMatch(/\.\.\.\(tap \? \{ autoPaySelf: true \} : \{\}\)/);
  });
});
