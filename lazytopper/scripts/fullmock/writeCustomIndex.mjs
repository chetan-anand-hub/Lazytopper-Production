#!/usr/bin/env node
// FM-CUSTOM-1 — regenerate src/lib/fullmock/customIndex.generated.json (the written rows a "Choose chapters" paper may carry; the
// server checks a Test Series owner's custom paper against it). The rows come from the app's own Full Mock pool, which loads under
// vitest, so this runs the guard test in write mode. Cross-platform: `pnpm --filter lazytopper run gen:fm-custom-index`.
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const r = spawnSync("pnpm", ["exec", "vitest", "run", "src/lib/fullmock/customIndex.guard.test.ts"], {
  cwd: ROOT,
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, LT_WRITE_FM_CUSTOM_INDEX: "1" },
});
process.exit(r.status ?? 1);
