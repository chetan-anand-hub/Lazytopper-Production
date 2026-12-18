import { describe, it, expect, beforeEach } from "vitest";
import {
  REDIRECT_OPT_IN_KEY,
  SIGNIN_INTENT_KEY,
  SIGNIN_INTENT_TTL_MS,
  authDomainIsThisHost,
  chooseGoogleFlow,
  isAndroidInstalledApp,
  clearSigninIntent,
  hasRedirectOptIn,
  hasSigninIntent,
  noteRedirectOptIn,
  readSigninIntent,
  resolveGoogleSigninMode,
  saveSigninIntent,
  type SigninIntentInput,
} from "./signinIntent";

const BASE: SigninIntentInput = {
  target: "/practice-hub",
  explicitTarget: "/practice-hub",
  from: null,
  startTrial: true,
  guestPayClaim: true,
  guestPayExisting: true,
};

beforeEach(() => sessionStorage.clear());

describe("GOOGLE-REDIRECT-1 · the build flag", () => {
  it.each([
    [undefined, "popup"],
    ["", "popup"],
    ["POPUP", "popup"],
    ["nonsense", "popup"],
    [42, "popup"],
    ["redirect-test", "redirect-test"],
    [" Redirect ", "redirect"],
  ])("%j -> %s", (raw, mode) => {
    expect(resolveGoogleSigninMode(raw)).toBe(mode);
  });
});

describe("GOOGLE-REDIRECT-1 · which flow", () => {
  it("popup mode is always the popup", () => {
    expect(chooseGoogleFlow({ mode: "popup", optedIn: true, inApp: false, sameHost: true })).toBe("popup");
  });
  it("redirect-test redirects only an opted-in tab", () => {
    expect(chooseGoogleFlow({ mode: "redirect-test", optedIn: false, inApp: false, sameHost: true })).toBe("popup");
    expect(chooseGoogleFlow({ mode: "redirect-test", optedIn: true, inApp: false, sameHost: true })).toBe("redirect");
  });
  it("redirect mode redirects everyone except in-app browsers", () => {
    expect(chooseGoogleFlow({ mode: "redirect", optedIn: false, inApp: false, sameHost: true })).toBe("redirect");
    expect(chooseGoogleFlow({ mode: "redirect", optedIn: false, inApp: true, sameHost: true })).toBe("popup");
    expect(chooseGoogleFlow({ mode: "redirect-test", optedIn: true, inApp: true, sameHost: true })).toBe("popup");
  });
  it("review of #1505: never redirects when the authDomain is another host (storage partitioning)", () => {
    expect(chooseGoogleFlow({ mode: "redirect", optedIn: true, inApp: false, sameHost: false })).toBe("popup");
    expect(chooseGoogleFlow({ mode: "redirect-test", optedIn: true, inApp: false, sameHost: false })).toBe("popup");
  });
  it("GOOGLE-PWA-POPUP-1: the installed app on Android never redirects (Google's return lands in another tab)", () => {
    expect(chooseGoogleFlow({ mode: "redirect", optedIn: false, inApp: false, sameHost: true, installedApp: true })).toBe("popup");
    expect(chooseGoogleFlow({ mode: "redirect-test", optedIn: true, inApp: false, sameHost: true, installedApp: true })).toBe("popup");
    // a normal Chrome tab is unchanged
    expect(chooseGoogleFlow({ mode: "redirect", optedIn: false, inApp: false, sameHost: true, installedApp: false })).toBe("redirect");
  });
  it("isAndroidInstalledApp: Android AND an installed display mode; iPhone and normal tabs are not", () => {
    const android = "Mozilla/5.0 (Linux; Android 14; RMX3741) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
    const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
    expect(isAndroidInstalledApp(android, true)).toBe(true);
    expect(isAndroidInstalledApp(android, false)).toBe(false);
    expect(isAndroidInstalledApp(iphone, true)).toBe(false);
    expect(isAndroidInstalledApp(undefined, true)).toBe(false);
  });
  it("authDomainIsThisHost: exact host, case-insensitive; empty never matches", () => {
    expect(authDomainIsThisHost("www.lazytopper.com", "www.lazytopper.com")).toBe(true);
    expect(authDomainIsThisHost("WWW.LazyTopper.com", "www.lazytopper.com")).toBe(true);
    expect(authDomainIsThisHost("lazzyy-topper.firebaseapp.com", "www.lazytopper.com")).toBe(false);
    expect(authDomainIsThisHost("lazytopper.com", "www.lazytopper.com")).toBe(false);
    expect(authDomainIsThisHost("", "")).toBe(false);
    expect(authDomainIsThisHost(undefined, "www.lazytopper.com")).toBe(false);
  });
  it("?gsignin=redirect opts the tab in (sessionStorage); ?gsignin=popup opts it out; other searches change nothing", () => {
    noteRedirectOptIn("?redirect=%2Fme");
    expect(hasRedirectOptIn()).toBe(false);
    noteRedirectOptIn("?gsignin=redirect&redirect=%2Fme");
    expect(sessionStorage.getItem(REDIRECT_OPT_IN_KEY)).toBe("1");
    expect(hasRedirectOptIn()).toBe(true);
    noteRedirectOptIn("");
    expect(hasRedirectOptIn()).toBe(true);
    noteRedirectOptIn("?gsignin=popup");
    expect(hasRedirectOptIn()).toBe(false);
  });
});

describe("GOOGLE-REDIRECT-1 · the sign-in intent", () => {
  it("round-trips the allowed fields under one key, with no phone number", () => {
    const withPhone = { ...BASE, guestPayPhone: "9714568948", phone: "+919714568948" } as unknown as SigninIntentInput;
    expect(saveSigninIntent(withPhone, 1_000)).toBe(true);
    const raw = sessionStorage.getItem(SIGNIN_INTENT_KEY) ?? "";
    expect(raw).not.toMatch(/9714568948/);
    expect(Object.keys(JSON.parse(raw)).sort()).toEqual(
      ["at", "explicitTarget", "from", "guestPayClaim", "guestPayExisting", "method", "startTrial", "target", "v"].sort(),
    );
    expect(readSigninIntent(1_000 + 60_000)).toEqual({
      v: 1,
      method: "google",
      target: "/practice-hub",
      explicitTarget: "/practice-hub",
      from: null,
      startTrial: true,
      guestPayClaim: true,
      guestPayExisting: true,
      at: 1_000,
    });
    expect(sessionStorage.length).toBe(1);
  });

  it("safe redirects always: an external target or from is never stored or returned", () => {
    saveSigninIntent({ ...BASE, target: "https://evil.example/x", explicitTarget: "//evil.example", from: "javascript:alert(1)" }, 5);
    const back = readSigninIntent(6)!;
    expect(back.target).toBe("/");
    expect(back.explicitTarget).toBe("/");
    expect(back.from).toBeNull();
    // A tampered record is sanitised on the way back too.
    sessionStorage.setItem(SIGNIN_INTENT_KEY, JSON.stringify({ ...back, target: "https://evil.example" }));
    expect(readSigninIntent(7)!.target).toBe("/");
  });

  it("expires after 30 minutes — and reading NEVER deletes (AuthContext decides on the raw record)", () => {
    expect(SIGNIN_INTENT_TTL_MS).toBe(30 * 60 * 1000);
    saveSigninIntent(BASE, 0);
    expect(readSigninIntent(SIGNIN_INTENT_TTL_MS)).not.toBeNull();
    expect(readSigninIntent(SIGNIN_INTENT_TTL_MS + 1)).toBeNull();
    expect(hasSigninIntent()).toBe(true);
  });

  it("garbage is ignored, not deleted by a read", () => {
    sessionStorage.setItem(SIGNIN_INTENT_KEY, "{not json");
    expect(readSigninIntent()).toBeNull();
    expect(hasSigninIntent()).toBe(true);
  });

  it("clears after use", () => {
    saveSigninIntent(BASE);
    expect(hasSigninIntent()).toBe(true);
    clearSigninIntent();
    expect(hasSigninIntent()).toBe(false);
    expect(readSigninIntent()).toBeNull();
  });
});
