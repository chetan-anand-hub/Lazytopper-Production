/**
 * stampRelease - WM-FREE-1 (owner ruling 12 Dec 2026: every free file carries the LazyTopper watermark). The free resources (MCQ banks,
 * the kit) come from a GitHub RELEASE whose manifest.json pins each file's sha256 and size. This step:
 *   1. verifies the release AS DOWNLOADED against manifest.json (the same verifyAssets the publish uses: nothing unverified is stamped);
 *   2. stamps every PDF with scripts/lib/stampFreeWatermark.ts (a file already marked is kept byte for byte);
 *   3. returns the stamped files with a manifest whose bytes + sha256 describe the STAMPED files (pages must not change).
 * The stamp is deterministic (no clock, fixed names), so build and upload, and any re-run, produce the same bytes and the same
 * content-addressed storage paths. Used by buildFreeResources.ts and uploadFreeResources.ts before planFreeRelease.
 */
import { sha256Hex, verifyAssets, type ReleaseManifest } from "./freeManifest";
import { loadForStamp, stampPdfBytes } from "../lib/stampFreeWatermark";

export async function stampRelease(release: { manifest: ReleaseManifest; assets: Map<string, Uint8Array> }): Promise<{
  manifest: ReleaseManifest;
  assets: Map<string, Uint8Array>;
  stamped: number;
}> {
  verifyAssets(release.manifest, release.assets);
  const assets = new Map(release.assets);
  let stamped = 0;
  const resources = [];
  for (const r of release.manifest.resources) {
    const before = release.assets.get(r.file) as Uint8Array;
    const after = await stampPdfBytes(before);
    if (after !== before) {
      const was = (await loadForStamp(before)).getPageCount();
      const pages = (await loadForStamp(after)).getPageCount();
      if (pages !== was) throw new Error(`${r.id}: stamping changed the page count (${was} -> ${pages})`);
      stamped += 1;
    }
    assets.set(r.file, after);
    resources.push({ ...r, bytes: after.length, sha256: sha256Hex(after) });
  }
  return { manifest: { version: 1, resources }, assets, stamped };
}
