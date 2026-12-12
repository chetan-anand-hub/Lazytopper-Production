/**
 * PAY-DROPOFF-1 (B) - "checkout_payment_failed never fires": is Razorpay's constructor the INSTRUMENTED one on every buy surface?
 *
 * Production 28 Nov - 12 Dec: Razorpay recorded 13 failed payments (11 "Payment Timed Out", 2 issuer errors), yet
 * `checkout_payment_failed` fired 0 times and the sheet-outcome record never said `failed` - while the SAME wrapper's other hooks
 * (checkout_open_ms 135, checkout_dismissed 54, opened / dismissed / returned_unpaid outcomes) all arrive. So the wrapper is live; what
 * is missing is the browser-side `payment.failed` itself: a UPI payment times out at Razorpay minutes after the buyer has left the
 * sheet (returned_unpaid / dismissed), and only the signed webhook hears it (payments.cjs `lastFailure`, now shown on the admin
 * unpaid-orders list). This guard pins the half that IS ours: every file that constructs Razorpay gets the constructor from
 * `loadCheckoutScript()` (which returns `instrumentRazorpay(ctor)`), and nothing reads `window.Razorpay` directly.
 */
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const SRC = resolve(__dirname, "..");

function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) sources(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

describe("PAY-DROPOFF-1 · every Razorpay sheet is built from the instrumented constructor", () => {
  const files = sources(SRC).map((p) => ({ p: p.slice(SRC.length + 1).replace(/\\/g, "/"), code: stripComments(readFileSync(p, "utf8")) }));

  it("the files that construct Razorpay are exactly the known buy flows (a new one must be checked here)", () => {
    const constructing = files.filter((f) => /new Razorpay\(/.test(f.code)).map((f) => f.p).sort();
    expect(constructing).toEqual([
      // CHECKS-POLICY-1: the Rs 29 + GST re-check (same pay-first pieces as the top-up; constructor from loadCheckoutScript()).
      "components/paperChecks/recheckBuy.ts",
      "components/topup/topupBuy.ts",
      // dev/class12: the Class 12 Test Series checkout (checked by the next test: it takes loadCheckoutScript()).
      "lib/testSeriesC12/c12Checkout.ts",
      "services/checkout.ts",
      "services/checkoutWho.ts",
      "services/guestPay.ts",
      "services/packs.ts",
      "services/parentPay.ts",
      "services/parentPayPack.ts",
    ]);
  });

  it("each of them takes its constructor from loadCheckoutScript() (instrumentRazorpay), never from window.Razorpay", () => {
    for (const f of files.filter((x) => /new Razorpay\(/.test(x.code))) {
      expect({ file: f.p, viaLoader: /loadScript:\s*\(\)\s*=>\s*loadCheckoutScript\(\)/.test(f.code) }).toEqual({ file: f.p, viaLoader: true });
      expect({ file: f.p, direct: /window\.Razorpay|globalThis\.Razorpay/.test(f.code) }).toEqual({ file: f.p, direct: false });
    }
  });

  it("loadCheckoutScript hands back instrumentRazorpay(ctor), and checkout.js is the only window.Razorpay reader", () => {
    const checkout = files.find((f) => f.p === "services/checkout.ts")!.code;
    expect(checkout).toMatch(/return t\.instrumentRazorpay\(ctor\);/);
    const readers = files.filter((f) => /\.Razorpay\b/.test(f.code) && /window|defaultView/.test(f.code) && /\?\.Razorpay|win\.Razorpay/.test(f.code)).map((f) => f.p);
    expect(readers).toEqual(["services/checkout.ts"]);
  });
});
