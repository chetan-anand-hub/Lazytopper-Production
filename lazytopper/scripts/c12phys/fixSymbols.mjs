#!/usr/bin/env node
/**
 * PHYS-SYMBOLS-1: one-shot pass over the committed generated Class 12 Physics bank files. Applies symbols.mjs to every row's text
 * fields and rewrites each file in the generator's own format (header kept, JSON.stringify(rows, null, 2)). The generator now runs
 * the same function in normaliseRow, so a regeneration reproduces this result. Writes a CSV (id, field, before, after).
 *   node lazytopper/scripts/c12phys/fixSymbols.mjs [--bank <dir>] [--csv <file>] [--check]
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { MARKER } from "./rowsToTs.mjs";
import { fixRowSymbols, TEXT_FIELDS, LIST_FIELDS } from "./symbols.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const bank = resolve(arg("--bank", join(HERE, "../../src/data/questionBanks/class12/physics")));
const csvPath = arg("--csv", null);
const check = process.argv.includes("--check");
const q = (s) => `"${String(s).replaceAll('"', '""').replaceAll("\n", "\\n")}"`;
const csv = ["id,field,before,after"];
let changedRows = 0, changedFields = 0, bad = 0;
for (const f of readdirSync(bank).filter((x) => /^[a-z-]+\.(pyq|sqp|cbq|ncert|exemplar|authored)\.ts$/.test(x))) {
  const text = readFileSync(join(bank, f), "utf8");
  const m = /^([\s\S]*?: C12PRow\[\] = )([\s\S]*);\n?$/.exec(text);
  if (!text.startsWith(MARKER) || !m) { console.error("not a generated bank file:", f); bad++; continue; }
  const rows = JSON.parse(m[2]);
  if (`${m[1]}${JSON.stringify(rows, null, 2)};\n` !== text) { console.error("round-trip differs:", f); bad++; continue; }
  const out = rows.map((r) => {
    const n = fixRowSymbols(r);
    let hit = false;
    for (const k of [...TEXT_FIELDS, ...LIST_FIELDS]) {
      const a = Array.isArray(r[k]) ? r[k] : [r[k]], b = Array.isArray(n[k]) ? n[k] : [n[k]];
      a.forEach((x, i) => { if (x !== b[i]) { hit = true; changedFields++; csv.push([r.id, Array.isArray(r[k]) ? `${k}[${i}]` : k, q(x), q(b[i])].join(",")); } });
    }
    if (hit) changedRows++;
    return n;
  });
  if (!check) writeFileSync(join(bank, f), `${m[1]}${JSON.stringify(out, null, 2)};\n`);
}
if (csvPath) writeFileSync(csvPath, csv.join("\n") + "\n");
console.log(`rows changed ${changedRows}, fields changed ${changedFields}, errors ${bad}${check ? " (check only)" : ""}`);
process.exit(bad ? 1 : 0);
