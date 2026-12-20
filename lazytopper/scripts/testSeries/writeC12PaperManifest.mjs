#!/usr/bin/env node
// C12-TS-PAPERS-1 — (re)build the Class 12 Maths Test Series papers: server/data/testSeriesPapersC12.json and
// src/lib/testSeriesC12/c12PaperIds.json. A deterministic build (seed = paper key) from the Class 12 banks. C12-CHEM-SAFEGUARD-1:
// a PUBLISHED paper (already in the committed manifest) is kept exactly as committed (c12Manifest.c12WritePlan); only
// LT_ALLOW_RESHUFFLE (=1 every paper, or a comma list of paper keys) re-draws one, and the replaced version is retired to
// server/data/testSeriesPapersC12History.json first. It runs the guard test in write mode (the banks and the solve-time index
// load under vitest), exactly like the Class 10 generator (writePaperManifest.mjs). Class 10 files are never written (the write test asserts their bytes are unchanged).
// Cross-platform: `pnpm --filter lazytopper run gen:c12-test-series-manifest`.
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const r = spawnSync("pnpm", ["exec", "vitest", "run", "--maxWorkers=1", "src/lib/testSeriesC12/c12Papers.guard.test.ts"], {
  cwd: ROOT,
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, LT_WRITE_C12_TEST_SERIES_MANIFEST: "1" },
});
process.exit(r.status ?? 1);
