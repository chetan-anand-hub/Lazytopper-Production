/** PARENT-BESIDE-PAY-1 (tiles) - the signed-out "Forward link to parents" under a tile / CBQ card Buy, opt-in per page. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

vi.mock("../../services/checkoutWho", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/checkoutWho")>();
  return { ...actual, isSelfAttachClientEnabled: () => true };
});

import PackTileBuy, { PackCbqBuy } from "./PackTileBuy";
import type { PacksShopApi } from "./PacksShop";

function api(over: Partial<PacksShopApi> = {}): PacksShopApi {
  return {
    buyEnabled: true,
    blockedBy: () => false,
    signedOut: true,
    rescueShowing: () => false,
    ownsPack: () => false,
    buyNow: vi.fn(),
    chooseChapter: vi.fn(),
    openCbq: vi.fn(),
    openPack: vi.fn(),
    parentAsk: () => null,
    ...over,
  } as unknown as PacksShopApi;
}

afterEach(() => cleanup());

describe("tile parent beside Buy", () => {
  it("CBQ card, opted in, signed out: one button for that subject", () => {
    render(<PackCbqBuy subject="maths" api={api()} testPrefix="t" parentBeside />);
    expect(screen.getByTestId("tile-parent-beside-pack_cbq-maths-btn").textContent).toBe("Forward link to parents");
  });

  it("not opted in (the /pricing strip): nothing", () => {
    render(<PackCbqBuy subject="maths" api={api()} testPrefix="t" />);
    expect(screen.queryByTestId("tile-parent-beside-pack_cbq-maths")).toBeNull();
  });

  it("signed in, owned, another payment open, or the rescue showing: nothing", () => {
    for (const over of [{ signedOut: false }, { ownsPack: () => true }, { blockedBy: () => true }, { rescueShowing: () => true }]) {
      cleanup();
      render(<PackCbqBuy subject="science" api={api(over)} testPrefix="t" parentBeside />);
      expect(screen.queryByTestId("tile-parent-beside-pack_cbq-science")).toBeNull();
    }
  });

  it("bundle tile opted in: one button, no target", () => {
    render(<PackTileBuy sku="pack_bundle" api={api()} parentBeside />);
    expect(screen.getByTestId("tile-parent-beside-pack_bundle-btn")).toBeTruthy();
  });

  it("a two-subject pair tile (no subject chosen): none - the pop-up offers it per subject", () => {
    render(<PackTileBuy sku="pack_subject" api={api()} parentBeside />);
    expect(document.querySelector('[data-testid^="tile-parent-beside-"]')).toBeNull();
  });
});
