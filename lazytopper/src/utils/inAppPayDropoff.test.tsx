/**
 * PAY-DROPOFF-1 - copy-first on Android Instagram / Facebook (signed out): the Buy tap opens the guard sheet (no automatic Chrome hop,
 * no order), which leads with "Copy payment link" and keeps the link on screen; "Open in Chrome" is the hop as a tap; "Try paying here"
 * runs today's flow; the hand-off arrival event says which browser a hand-off link opened in. iOS / YouTube / Chrome / signed-in and both kill switches: as before.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("firebase/auth", () => ({ getAdditionalUserInfo: vi.fn() }));
vi.mock("../services/activityClient", () => ({ recordActivity: vi.fn() }));
const auth = vi.hoisted(() => ({ user: null as null | { uid: string } }));
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: auth.user, loading: false }) }));
const packs = vi.hoisted(() => ({ buyPack: vi.fn() }));
vi.mock("../services/packs", async (orig) => {
  const actual = await orig<typeof import("../services/packs")>();
  return { ...actual, isPacksClientEnabled: () => true, fetchMyPacks: vi.fn(async () => ({ packs: [], licensee: { name: "A", email: "a@b.in" }, boardPassCredit: null })), buyPack: packs.buyPack, checkPackOrder: vi.fn() };
});
vi.mock("../lib/packs/packContent", () => ({ loadChapter: async () => undefined, countChapterQuestions: () => 100, countCbqPackQuestions: () => 50 }));
vi.mock("../services/checkoutWhoFlag", async (orig) => ({ ...(await orig<typeof import("../services/checkoutWhoFlag")>()), isCheckoutWhoClientEnabled: () => true }));
vi.mock("../services/checkout", async (orig) => ({ ...(await orig<typeof import("../services/checkout")>()), isPaymentsClientEnabled: () => true, authHeaders: async () => ({ Authorization: "Bearer t" }) }));
const onboarding = vi.hoisted(() => vi.fn());
const hit = vi.hoisted(() => vi.fn());
vi.mock("../analytics/analytics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../analytics/analytics")>()),
  trackOnboardingEvent: onboarding,
  sendAnalyticsHit: hit,
}));

import PacksShop from "../components/packs/PacksShop";
import { resetInAppPayChoiceShown } from "../components/payRescue/InAppPayChoice";
import { parentBesidePayOn } from "../components/payRescue/ParentBesidePay";
import { guardParentItem } from "../components/payRescue/inAppGuardParentItem";
import { INAPP_GUARD_META_COPIED } from "../components/payRescue/InAppPayGuardHost";
import { inAppCopyFirstActive, inAppHopState, inAppPayFirstActive, reportInAppHopArrival, resetInAppPayFirst } from "./inAppPayFirst";
import { inAppPayGuardNeeded, resetInAppGuard } from "./inAppPayGuard";

const UA = {
  igAndroid: "Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 Instagram 310.0.0.37.109 Android",
  fbAndroid: "Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/450.0.0.38.108;]",
  fbIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0.0.38.108;]",
  ytAndroid: "Mozilla/5.0 (Linux; Android 13; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 com.google.android.youtube/19.0",
  chrome: "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
};
const setUa = (ua: string) => Object.defineProperty(navigator, "userAgent", { value: ua, configurable: true });

const realLocation = window.location;
let loc: { href: string; pathname: string; search: string; origin: string };
function fakeLocation(path: string) {
  const u = new URL(`https://www.lazytopper.com${path}`);
  loc = { href: u.toString(), pathname: u.pathname, search: u.search, origin: u.origin };
  Object.defineProperty(window, "location", { value: loc, configurable: true, writable: true });
  return u.toString();
}

beforeEach(() => {
  onboarding.mockReset();
  hit.mockReset();
  packs.buyPack.mockReset();
  packs.buyPack.mockResolvedValue({ status: "dismissed" });
  auth.user = null;
  resetInAppPayChoiceShown();
  resetInAppPayFirst();
  resetInAppGuard();
  vi.stubEnv("VITE_PAYMENTS_ENABLED", "true");
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.useRealTimers();
  Object.defineProperty(window, "location", { value: realLocation, configurable: true, writable: true });
});

const events = (name: string) => onboarding.mock.calls.filter((c) => c[0] === name);
const checkoutHits = () => hit.mock.calls.filter((c) => (c[1] as { name?: string } | undefined)?.name === "pack_checkout");

function shop(path = "/test-series?utm_source=facebook") {
  const start = fakeLocation(path);
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <PacksShop embedded hideMyPacks skipView inPlace returnPath="/test-series">
        {(api) => <div>{api.buyButton?.("test_series", { label: "Get the Test Series", className: "b", testId: "ts-buy", noteClass: "n" })}</div>}
      </PacksShop>
    </MemoryRouter>,
  );
  return { start, view };
}

describe("PAY-DROPOFF-1 · decision", () => {
  it.each([
    ["Android Instagram", UA.igAndroid, true],
    ["Android Facebook", UA.fbAndroid, true],
    ["iPhone Facebook", UA.fbIos, false],
    ["YouTube webview", UA.ytAndroid, false],
    ["normal Chrome", UA.chrome, false],
  ])("%s -> copy-first %s; the automatic hop is never armed under copy-first", (_n, ua, want) => {
    setUa(ua);
    expect(inAppCopyFirstActive()).toBe(want);
    if (want) {
      expect(inAppPayFirstActive(false)).toBe(false);
      expect(inAppPayGuardNeeded(false)).toBe(true);
    }
  });

  it("kill switch VITE_INAPP_COPY_FIRST_DISABLED=1 -> the automatic hop is back (today exactly)", () => {
    setUa(UA.fbAndroid);
    vi.stubEnv("VITE_INAPP_COPY_FIRST_DISABLED", "1");
    expect(inAppCopyFirstActive()).toBe(false);
    expect(inAppPayFirstActive(false)).toBe(true);
  });

  it("the guard switched off (VITE_INAPP_GAP_DISABLED=1) keeps the automatic hop: never neither", () => {
    setUa(UA.fbAndroid);
    vi.stubEnv("VITE_INAPP_GAP_DISABLED", "1");
    expect(inAppCopyFirstActive()).toBe(false);
    expect(inAppPayFirstActive(false)).toBe(true);
  });
});

describe("PAY-DROPOFF-1 · Android Facebook / Instagram, signed out, Test Series Buy", () => {
  it("no hop, no order: the copy-first sheet, named for the app, steps first, actions in order", () => {
    setUa(UA.fbAndroid);
    const { start } = shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    expect(loc.href).toBe(start); // never navigated
    expect(events("inapp_pay_first_hop")).toHaveLength(0);
    expect(packs.buyPack).not.toHaveBeenCalled();
    expect(checkoutHits()).toHaveLength(0);
    const sheet = screen.getByTestId("inapp-pay-guard");
    expect(sheet.getAttribute("data-variant")).toBe("copy-first");
    expect(sheet.textContent).toContain("Facebook's browser can't open UPI apps");
    expect(Array.from(screen.getByTestId("inapp-pay-guard-steps").querySelectorAll("li")).map((l) => l.textContent)).toEqual(["Tap Copy payment link", "Open Chrome", "Paste it in the address bar and pay there"]);
    expect(screen.getByTestId("inapp-pay-guard-copy").className).toContain("--primary");
    const order = Array.from(sheet.querySelectorAll("[data-testid^='inapp-pay-guard-']")).map((e) => e.getAttribute("data-testid"));
    expect(order.filter((t) => ["inapp-pay-guard-copy", "inapp-pay-guard-chrome", "inapp-pay-guard-here", "inapp-pay-guard-close"].includes(t!))).toEqual([
      "inapp-pay-guard-copy",
      "inapp-pay-guard-chrome",
      "inapp-pay-guard-here",
      "inapp-pay-guard-close",
    ]);
    expect(screen.getByTestId("inapp-pay-guard-here").textContent).toBe("Try paying here");
    expect(events("inapp_pay_guard_shown")[0][1]).toEqual({ app: "facebook", platform: "android", surface: "test_series" });
  });

  it("Instagram gets its own name in the title", () => {
    setUa(UA.igAndroid);
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    expect(screen.getByTestId("inapp-pay-guard").textContent).toContain("Instagram's browser can't open UPI apps");
  });

  it("Copy payment link: copies the ?buy=test_series&via=inapp link, says what to do next, and leaves the link on screen", async () => {
    setUa(UA.fbAndroid);
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    expect(screen.queryByTestId("inapp-pay-guard-link")).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByTestId("inapp-pay-guard-copy"));
    });
    const copied = String((writeText.mock.calls as unknown[][])[0][0]);
    expect(copied).toMatch(/^https:\/\/www\.lazytopper\.com\/test-series\?/);
    expect(copied).toContain("buy=test_series");
    expect(copied).toContain("via=inapp");
    expect(screen.getByTestId("inapp-pay-guard-notice").textContent).toBe(INAPP_GUARD_META_COPIED);
    expect((screen.getByTestId("inapp-pay-guard-link") as HTMLInputElement).value).toBe(copied);
    expect(events("inapp_pay_guard_copy")).toHaveLength(1);
    expect(packs.buyPack).not.toHaveBeenCalled();
  });

  it("a clipboard that refuses still shows the link to select (never a dead end)", async () => {
    setUa(UA.fbAndroid);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn(async () => Promise.reject(new Error("denied"))) }, configurable: true });
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    await act(async () => {
      fireEvent.click(screen.getByTestId("inapp-pay-guard-copy"));
    });
    expect((screen.getByTestId("inapp-pay-guard-link") as HTMLInputElement).value).toContain("buy=test_series");
  });

  it("Open in Chrome is the Chrome intent for this item (a tap, not automatic) and is measured", () => {
    setUa(UA.fbAndroid);
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    const a = screen.getByTestId("inapp-pay-guard-chrome") as HTMLAnchorElement;
    expect(a.getAttribute("href")).toMatch(/^intent:\/\/www\.lazytopper\.com\/test-series\?.*buy=test_series.*#Intent;scheme=https;package=com\.android\.chrome;/);
    a.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(a);
    expect(events("inapp_pay_open_external")[0][1]).toEqual({ app: "facebook", platform: "android", surface: "test_series" });
  });

  it("Try paying here: today's flow continues (the checkout event), recorded as bypass, and the sheet does not come back", () => {
    setUa(UA.fbAndroid);
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    fireEvent.click(screen.getByTestId("inapp-pay-guard-here"));
    expect(events("inapp_pay_guard_payhere")).toHaveLength(1);
    expect(screen.queryByTestId("inapp-pay-guard")).toBeNull();
    expect(checkoutHits()).toHaveLength(1);
    expect(inAppHopState()).toBe("bypass");
  });

  it("the parent hand-off (pay from another phone) sits in the sheet when its switches are on", async () => {
    setUa(UA.fbAndroid);
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    if (parentBesidePayOn()) {
      await waitFor(() => expect(screen.getByTestId("inapp-guard-parent-btn")).toBeTruthy());
      expect(screen.getByTestId("inapp-guard-parent-btn").textContent).toBe("Forward link to parents");
    } else {
      expect(screen.queryByTestId("inapp-guard-parent-btn")).toBeNull();
    }
    expect(guardParentItem({ kind: "pack", sku: "test_series" })).toEqual({ kind: "pack", sku: "test_series", label: "Test Series Pack" });
    expect(guardParentItem({ kind: "pass" })).toEqual({ kind: "pass", sku: "till_boards", label: "Board Pass" });
    expect(guardParentItem(undefined)).toBeNull();
  });
});

describe("PAY-DROPOFF-1 · where a hand-off link actually opened (measurement only)", () => {
  it("a via=inapp arrival in real Chrome reports chrome_android once, and the arrival itself is unchanged (no sheet)", async () => {
    setUa(UA.chrome);
    shop("/test-series?buy=test_series&via=inapp");
    await act(async () => {});
    expect(screen.queryByTestId("inapp-pay-guard")).toBeNull();
    expect(events("inapp_hop_arrived")).toEqual([["inapp_hop_arrived", { ua: "chrome_android", surface: "test_series" }]]);
    reportInAppHopArrival("test_series");
    expect(events("inapp_hop_arrived")).toHaveLength(1);
  });

  it("the same link that fell back inside Facebook says so (inapp_facebook)", async () => {
    setUa(UA.fbAndroid);
    shop("/test-series?buy=test_series&via=inapp");
    await act(async () => {});
    expect(events("inapp_hop_arrived")[0][1]).toEqual({ ua: "inapp_facebook", surface: "test_series" });
  });

  it("no marker -> no arrival event", () => {
    setUa(UA.chrome);
    shop("/test-series");
    expect(events("inapp_hop_arrived")).toHaveLength(0);
  });
});

describe("PAY-DROPOFF-1 · everything else unchanged", () => {
  it("iPhone Facebook keeps the original guard (title, 'Pay here anyway')", () => {
    setUa(UA.fbIos);
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    const sheet = screen.getByTestId("inapp-pay-guard");
    expect(sheet.getAttribute("data-variant")).toBeNull();
    expect(sheet.textContent).toContain("Pay in your phone's browser");
    expect(screen.getByTestId("inapp-pay-guard-here").textContent).toBe("Pay here anyway");
  });

  it("normal Chrome: Buy goes straight on, no sheet", () => {
    setUa(UA.chrome);
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    expect(screen.queryByTestId("inapp-pay-guard")).toBeNull();
    expect(checkoutHits()).toHaveLength(1);
  });

  it("signed in (Android Facebook): no sheet, no hop", () => {
    setUa(UA.fbAndroid);
    auth.user = { uid: "u1" };
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    expect(screen.queryByTestId("inapp-pay-guard")).toBeNull();
    expect(events("inapp_pay_first_hop")).toHaveLength(0);
  });

  it("kill switch VITE_INAPP_COPY_FIRST_DISABLED=1: the Buy tap hops to Chrome automatically, as before", () => {
    setUa(UA.fbAndroid);
    vi.stubEnv("VITE_INAPP_COPY_FIRST_DISABLED", "1");
    shop();
    fireEvent.click(screen.getByTestId("ts-buy"));
    expect(events("inapp_pay_first_hop")).toHaveLength(1);
    expect(loc.href.startsWith("intent://")).toBe(true);
    expect(screen.queryByTestId("inapp-pay-guard")).toBeNull();
  });
});
