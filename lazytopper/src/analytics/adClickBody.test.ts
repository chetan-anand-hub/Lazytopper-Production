/**
 * CLICKID-1 review N1 - `adClickBody()` must never hold up Pay: no stored click -> `{}` at once WITHOUT loading the lazy
 * module; a stalled module (chunk fetch that never answers) -> `{}` after AD_CLICK_WAIT_MS.
 * MUTATIONS: drop the absent-key fast path -> "loads nothing" red; drop the race -> "stalled" red (times out).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const loaded = vi.hoisted(() => ({ count: 0 }));
// A chunk fetch that never settles: the module factory itself never resolves.
vi.mock("./adClick", () => {
  loaded.count += 1;
  return new Promise(() => {});
});

import { AD_CLICK_KEY, AD_CLICK_WAIT_MS, adClickBody } from "./visitSource";

beforeEach(() => {
  window.localStorage.clear();
  loaded.count = 0;
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("CLICKID-1 · adClickBody", () => {
  it("no stored click -> {} at once, and the lazy module is never loaded", async () => {
    await expect(adClickBody()).resolves.toEqual({});
    expect(loaded.count).toBe(0);
  });
  it("unreadable storage -> {} at once, nothing loaded", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    await expect(adClickBody()).resolves.toEqual({});
    expect(loaded.count).toBe(0);
  });
  it("a stored click but a stalled module -> {} after AD_CLICK_WAIT_MS (Pay never hangs)", async () => {
    vi.useFakeTimers();
    window.localStorage.setItem(AD_CLICK_KEY, JSON.stringify({ gclid: "Cj0KCQiA-stalled_ID_1", at: 1, exp: Date.now() + 60_000 }));
    let settled: unknown = "pending";
    void adClickBody().then((v) => {
      settled = v;
    });
    await vi.advanceTimersByTimeAsync(AD_CLICK_WAIT_MS - 1);
    expect(settled).toBe("pending");
    await vi.advanceTimersByTimeAsync(1);
    expect(settled).toEqual({});
  });
});
