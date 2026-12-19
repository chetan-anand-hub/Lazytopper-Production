#!/usr/bin/env node
/**
 * OPT-IN live figure check for the Class 12 Chemistry pipeline (CHEM-INFRA-1). Not part of the default vitest run (CI has no
 * RDKit / PyMuPDF). Run after `pip install rdkit pymupdf pillow --break-system-packages`:
 *
 *   pnpm --filter lazytopper run test:c12chem:figures
 *
 * 1. Runs rowsToTs.mjs on fixtures/rows.fixture.json WITH rendering into a temp folder.
 * 2. The RDKit phenol SVG must be byte-identical to fixtures/phenol.rdkit.svg (the file the default vitest run checks), and
 *    rendering twice must give the same bytes (deterministic).
 * 3. A page crop from a one-page PDF made on the fly must be a non-empty WebP.
 * Exit 1 with the reason on any failure.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { run } from "./rowsToTs.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), "c12chem-check-"));
const fail = (m) => { process.stderr.write(`test:c12chem:figures FAIL: ${m}\n`); rmSync(tmp, { recursive: true, force: true }); process.exit(1); };
try {
  const py = process.env.PYTHON ?? "python3";
  if (spawnSync(py, ["-c", "import rdkit, pymupdf, PIL"]).status !== 0) fail("needs Python rdkit, pymupdf and pillow");
  const fixture = join(HERE, "fixtures/rows.fixture.json");
  const pub = join(tmp, "pub");
  run([fixture, "--out", join(tmp, "bank"), "--public", pub]);
  const svgPath = join(pub, "figures/c12-chem/C12C-LT-ALC-001.svg");
  const first = readFileSync(svgPath, "utf8");
  if (first !== readFileSync(join(HERE, "fixtures/phenol.rdkit.svg"), "utf8"))
    fail("live RDKit render differs from fixtures/phenol.rdkit.svg (RDKit version change?): re-render the fixture and review it");
  run([fixture, "--out", join(tmp, "bank"), "--public", pub]);
  if (readFileSync(svgPath, "utf8") !== first) fail("RDKit render is not deterministic");

  const pdf = join(tmp, "src", "one.pdf");
  const mk = spawnSync(py, ["-I", "-c", `import pymupdf,os,sys; os.makedirs(os.path.dirname(sys.argv[1]),exist_ok=True); d=pymupdf.open(); p=d.new_page(); p.insert_text((72,100),"Vapour pressure graph"); p.draw_line((72,120),(300,300)); d.save(sys.argv[1])`, pdf]);
  if (mk.status !== 0) fail(`could not make the test PDF: ${mk.stderr}`);
  const rows = JSON.parse(readFileSync(fixture, "utf8"));
  const crop = { ...rows[0], id: "C12C-LT-SOL-009", duplicateOf: null, figure: { kind: "page-crop", file: "one.pdf", page: 1, bbox: [60, 80, 320, 320], caption: "crop" } };
  const cropJson = join(tmp, "crop.json");
  writeFileSync(cropJson, JSON.stringify([crop]));
  run([cropJson, "--out", join(tmp, "bank2"), "--public", join(tmp, "pub2"), "--src-root", join(tmp, "src")]);
  const webp = readFileSync(join(tmp, "pub2/figures/c12-chem/C12C-LT-SOL-009.webp"));
  if (webp.length < 100 || webp.subarray(8, 12).toString("latin1") !== "WEBP") fail("page crop is not a non-empty WebP");
  process.stdout.write("test:c12chem:figures PASS (RDKit structure byte-identical to the committed fixture and deterministic; page crop WebP ok)\n");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
