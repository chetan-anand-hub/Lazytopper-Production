/**
 * C12-PAYFIRST-1 - the pure pieces of the Class 12 pay-first flow: names / paths for the shared screens, the guest order body, the
 * parent link, the switches. Each Class 10 SKU must answer exactly as before.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { C12_PAY_VALID_TILL, c12PayName, c12PayPath, c12PayShortName, isC12PaySku } from "./c12PayNames";
import { C12_PRODUCT_INFO, C12_SERIES_BASE_INR, C12_SERIES_VALID_TILL, c12SeriesPath } from "./c12Products";
import { c12PayFirstMode, c12ResumePath, readC12BuyParam } from "./c12Checkout";
import { claimedItemName, createGuestOrder } from "../../services/guestPay";
import { createSelfOrder } from "../../services/checkoutWho";
import { parentForwardUrl } from "../../components/payRescue/parentForward";
import { guardParentItem } from "../../components/payRescue/inAppGuardParentItem";
import { C12_GUEST_BASE_INR } from "../../components/guestPay/GuestPaySheet";

const CLASS10_SKUS = ["pack_chapter", "pack_mock", "pack_subject", "pack_bundle", "pack_cbq", "test_series", "till_boards", "month"] as const;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("c12PayNames mirrors c12Products (import-free copy)", () => {
  it("names, paths, validity and price match the catalogue for both products", () => {
    for (const product of ["standard", "applied"] as const) {
      const info = C12_PRODUCT_INFO[product];
      expect(isC12PaySku(info.sku)).toBe(true);
      expect(c12PayShortName(info.sku)).toBe(info.shortLabel);
      expect(c12PayName(info.sku)).toBe(`Class 12 Maths Test Series · ${info.shortLabel}`);
      expect(c12PayPath(info.sku)).toBe(c12SeriesPath(product));
    }
    expect(C12_PAY_VALID_TILL).toBe(C12_SERIES_VALID_TILL);
    expect(C12_GUEST_BASE_INR).toBe(C12_SERIES_BASE_INR);
  });
  it("every Class 10 SKU is null / false", () => {
    for (const sku of CLASS10_SKUS) {
      expect(isC12PaySku(sku)).toBe(false);
      expect(c12PayName(sku)).toBeNull();
      expect(c12PayPath(sku)).toBeNull();
    }
  });
});

describe("claim names", () => {
  it("a Class 12 claim names its product (never 'PDF pack')", () => {
    expect(claimedItemName("pack", "test_series_c12_std", "all")).toBe("Class 12 Maths Test Series · Standard (041)");
    expect(claimedItemName("pack", "test_series_c12_app", "all")).toBe("Class 12 Maths Test Series · Applied (241)");
  });
  it("Class 10 names byte-identical", () => {
    expect(claimedItemName("pass", "till_boards", null)).toBe("Board Pass");
    expect(claimedItemName("pack", "pack_chapter", "polynomials")).toBe("Chapter Pack");
    expect(claimedItemName("pack", "pack_mock", "science")).toBe("Mock Pack · Science");
    expect(claimedItemName("pack", "pack_subject", "maths")).toBe("Subject Pack · Maths");
    expect(claimedItemName("pack", "pack_cbq", "maths")).toBe("Maths CBQ Pack");
    expect(claimedItemName("pack", "pack_bundle", "all")).toBe("Maths + Science Bundle");
    expect(claimedItemName("pack", "test_series", "all")).toBe("Test Series Pack");
    expect(claimedItemName("pack", "something_else", null)).toBe("PDF pack");
  });
});

describe("guest order bodies carry the Class 12 SKU (the server prices it)", () => {
  function captureFetch() {
    const bodies: Array<Record<string, unknown>> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        bodies.push(JSON.parse(String(init.body)));
        return new Response(JSON.stringify({ ok: true, orderId: "order_C12", keyId: "k", amountPaise: 176882 }), { status: 200 });
      }),
    );
    return bodies;
  }
  it("pay-first (self) order: sku test_series_c12_std, self: true, no target, no amount", async () => {
    const bodies = captureFetch();
    await createSelfOrder({ kind: "pack", sku: "test_series_c12_std", label: "x", description: "x" });
    expect(bodies[0].sku).toBe("test_series_c12_std");
    expect(bodies[0].self).toBe(true);
    expect(bodies[0]).not.toHaveProperty("target");
    expect(bodies[0]).not.toHaveProperty("amountPaise");
  });
  it("pay-by-phone order: sku test_series_c12_app + the phone", async () => {
    const bodies = captureFetch();
    await createGuestOrder({ kind: "pack", sku: "test_series_c12_app", label: "x", description: "x" }, "+919876543210");
    expect(bodies[0].sku).toBe("test_series_c12_app");
    expect(bodies[0].phone).toBe("+919876543210");
  });
});

describe("the parent's forwarded link / the in-app guard's parent item", () => {
  it("Class 12: ITS page with ?buy=<sku> (never Class 10's /pricing or /test-series)", () => {
    const url = parentForwardUrl({ kind: "pack", sku: "test_series_c12_std", label: "x" }, "https://www.lazytopper.com");
    const u = new URL(url);
    expect(u.pathname).toBe("/class-12/maths/standard/test-series");
    expect(u.searchParams.get("buy")).toBe("test_series_c12_std");
    expect(u.searchParams.get("utm_source")).toBe("parent_forward");
    expect(new URL(parentForwardUrl({ kind: "pack", sku: "test_series_c12_app", label: "x" }, "https://x.in")).pathname).toBe("/class-12/maths/applied/test-series");
  });
  it("Class 10 unchanged", () => {
    expect(parentForwardUrl({ kind: "pack", sku: "test_series", label: "Test Series" }, "https://www.lazytopper.com")).toBe(
      "https://www.lazytopper.com/test-series?utm_source=parent_forward&utm_medium=whatsapp&utm_campaign=pay_rescue",
    );
    const p = new URL(parentForwardUrl({ kind: "pack", sku: "pack_cbq", target: "maths", label: "x" }, "https://www.lazytopper.com"));
    expect(p.pathname).toBe("/pricing");
    expect(p.searchParams.get("buy")).toBe("pack_cbq");
    expect(p.searchParams.get("t")).toBe("maths");
  });
  it("guard parent item names the Class 12 product; Class 10 unchanged", () => {
    expect(guardParentItem({ kind: "pack", sku: "test_series_c12_app" })).toEqual({ kind: "pack", sku: "test_series_c12_app", label: "Class 12 Maths Test Series · Applied (241)" });
    expect(guardParentItem({ kind: "pack", sku: "test_series" })).toEqual({ kind: "pack", sku: "test_series", label: "Test Series Pack" });
  });
});

describe("switches (Class 10's, read the same way) and the ?buy= arrival", () => {
  it("packs + checkout-who -> 'who'; packs + pay-by-phone -> 'phone'; anything else -> null (the sign-in redirect)", () => {
    expect(c12PayFirstMode()).toBeNull();
    vi.stubEnv("VITE_PACKS_ENABLED", "1");
    expect(c12PayFirstMode()).toBeNull();
    vi.stubEnv("VITE_PAYMENTS_ENABLED", "1");
    vi.stubEnv("VITE_GUEST_PAY_ENABLED", "1");
    expect(c12PayFirstMode()).toBe("phone");
    vi.stubEnv("VITE_CHECKOUT_WHO_ENABLED", "1");
    expect(c12PayFirstMode()).toBe("who");
    vi.stubEnv("VITE_C12_PAYFIRST_DISABLED", "1");
    expect(c12PayFirstMode()).toBeNull();
    vi.stubEnv("VITE_C12_PAYFIRST_DISABLED", "");
    vi.stubEnv("VITE_PACKS_ENABLED", "");
    expect(c12PayFirstMode()).toBeNull();
  });
  it("?buy= matches THIS product only, once", () => {
    expect(readC12BuyParam("?buy=test_series_c12_std", "standard")).toBe(true);
    expect(readC12BuyParam("?buy=test_series_c12_std", "applied")).toBe(false);
    expect(readC12BuyParam("?buy=test_series", "standard")).toBe(false);
    expect(readC12BuyParam("?buy=test_series_c12_std&buy=test_series_c12_std", "standard")).toBe(false);
    expect(c12ResumePath("applied", "/class-12/pricing")).toBe("/class-12/pricing?buy=test_series_c12_app");
  });
});
