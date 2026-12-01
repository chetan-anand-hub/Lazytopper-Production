/**
 * TRACK-1B - what GA4's `pack_download` counts. GA4 showed 1,552 of them from 11 users in 28 days; the question was "a loop?".
 * There is none: the client sends ONE `pack_download` per FILE that the BROWSER built (`onDownload`, the last line of a file's
 * build()), and nothing for a file the server delivered (the server writes its own first-party entry) or for merely listing a pack's
 * files. A Maths + Science Bundle is 28 groups of several files each, so ~140 per tester over a month is a few bundle runs, not a
 * runaway. These tests pin that contract so a real loop (a count per chunk, per poll, per listing) would fail here.
 */
import { describe, expect, it, vi } from "vitest";
import { buildPackFiles, type BuildContext } from "./buildPackFiles";
import type { OwnedPack } from "../../services/packs";

const pack: OwnedPack = { packId: "pack_chapter:real-numbers", sku: "pack_chapter", target: "real-numbers", pricePaidInr: 49, paidAt: 1, orderId: "order_Abc123Def456Gh" };

function setup() {
  const exportPdf = vi.fn(async () => "");
  const onDownload = vi.fn();
  const ctx: BuildContext = { licensee: { name: "Asha Rao", email: "asha@example.in" }, owned: [pack], nowIso: () => "2026-12-01T00:00:00.000Z", exportPdf, onDownload };
  return { exportPdf, onDownload, ctx };
}

describe("pack_download is one event per file the browser built", () => {
  it("listing a pack's files (opening My packs / the receipt card) sends nothing", async () => {
    const { ctx, onDownload } = setup();
    const files = await buildPackFiles({ packId: pack.packId, sku: "pack_chapter", target: "real-numbers" }, ctx);
    expect(files.length).toBeGreaterThan(1);
    expect(onDownload).not.toHaveBeenCalled();
  });

  it("one file built = one event, with the pack's sku; N files built = N events (per file, never per chunk or per set)", async () => {
    const { ctx, onDownload, exportPdf } = setup();
    const files = await buildPackFiles({ packId: pack.packId, sku: "pack_chapter", target: "real-numbers" }, ctx);
    await files[0].build();
    expect(exportPdf).toHaveBeenCalledTimes(1);
    expect(onDownload).toHaveBeenCalledTimes(1);
    expect(onDownload).toHaveBeenLastCalledWith("pack_chapter");
    await files[1].build();
    await files[2].build();
    expect(onDownload).toHaveBeenCalledTimes(3);
  });

  it("a build that fails sends nothing", async () => {
    const { ctx, onDownload, exportPdf } = setup();
    exportPdf.mockRejectedValueOnce(new Error("boom"));
    const files = await buildPackFiles({ packId: pack.packId, sku: "pack_chapter", target: "real-numbers" }, ctx);
    await expect(files[0].build()).rejects.toThrow("boom");
    expect(onDownload).not.toHaveBeenCalled();
  });
});
