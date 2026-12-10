// @vitest-environment node
import { describe, expect, it } from "vitest";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { class12MathsBank } from "../questionBanks/class12/maths";
import { CLASS12_MATHS_FIGURE_VISUALS, getClass12FiguresForQuestion } from "./class12MathsFigureVisuals";

const PUBLIC = path.resolve(__dirname, "..", "..", "..", "public");
const manifest = JSON.parse(fs.readFileSync(path.join(PUBLIC, "figures/c12-maths/crop-manifest.json"), "utf8")) as {
  entries: { rowId: string; file: string; sourcePdf: string; page: number; renderDpi: number; cropBox: number[]; sha256: string }[];
};

describe("Class 12 Maths figures", () => {
  it("every requiresDiagram row has a bound figure", () => {
    const missing = class12MathsBank.filter((q) => q.requiresDiagram && getClass12FiguresForQuestion(q.id).length === 0).map((q) => q.id);
    expect(missing).toEqual([]);
  });
  it("every bound figure names an existing Class 12 row (case-study images may be bound without requiresDiagram)", () => {
    const rows = new Map(class12MathsBank.map((q) => [q.id, q]));
    for (const f of CLASS12_MATHS_FIGURE_VISUALS) {
      const q = rows.get(f.questionId as string);
      expect(q, String(f.questionId)).toBeDefined();
    }
  });
  it("every asset exists and its sha256 matches the crop manifest (and manifest == bindings)", () => {
    expect(manifest.entries.map((e) => e.rowId).sort()).toEqual(CLASS12_MATHS_FIGURE_VISUALS.map((f) => f.questionId as string).sort());
    for (const f of CLASS12_MATHS_FIGURE_VISUALS) {
      const e = manifest.entries.find((x) => x.rowId === f.questionId && x.file === f.filePath)!;
      expect(e, `${f.questionId} ${f.filePath}`).toBeDefined();
      const abs = path.join(PUBLIC, f.filePath);
      expect(fs.existsSync(abs), f.filePath).toBe(true);
      expect(crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex"), f.filePath).toBe(e.sha256);
      expect(e.sourcePdf.length).toBeGreaterThan(0);
      expect(e.cropBox).toHaveLength(4);
    }
  });
  it("control: an unknown id resolves to nothing", () => {
    expect(getClass12FiguresForQuestion("C12M-NOPE")).toEqual([]);
    expect(getClass12FiguresForQuestion(undefined)).toEqual([]);
  });
});
