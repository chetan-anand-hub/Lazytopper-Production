/**
 * PHYS-PRODUCT-1 (owner ruling 20 Dec 2026) - the Class 12 Physics (042) product as the shared code sees it: the paper's subject is
 * "Physics" end to end (grade request, records, analysis - never "Science", never "Maths"), its sections are named as printed on the 042
 * paper (D case study, E long answer, as Chemistry), and the product mirrors the server SKU.
 */
import { describe, expect, it, vi, afterEach } from "vitest";
import type { CanonicalQuestion } from "../../data/predictionTypes";
import { subjectFromLabel } from "../paperSubject";
import { isC12ScienceSubject, sectionNameOf } from "../../components/results/sectionTypeLens";
import { c12ProductOfWorksheetId } from "../../components/testAnalysis/c12AnalysisModel";
import { c12StoredPaperRefOf } from "../../services/storedPaperGradedSheet";
import { recordsNamespaceOf } from "./c12RecordsNs";
import { c12PaperKeyOfWorksheetId } from "./c12Access";
import { c12IsScienceProduct } from "./c12Catalogue";
import { c12PaperQuestion } from "./c12Paper";
import { C12_PRODUCT_INFO, c12PhysEnabled, c12ProductEnabled, c12ProductOfRoute, c12SeriesPath } from "./c12Products";
import { c12PayName, c12PayPath, isC12PaySku } from "./c12PayNames";
import { c12RowSection, ineligibleReason } from "./c12Eligibility";

const SERVER = (await import("../../../server/services/packProducts.cjs")) as unknown as { C12_SERIES: Record<string, { family: string; label: string }> };

afterEach(() => vi.unstubAllEnvs());

describe("PHYS-PRODUCT-1 · the Physics product", () => {
  it("mirrors the server SKU / family / label, at its own page", () => {
    const info = C12_PRODUCT_INFO.physics;
    expect([info.sku, info.packId, info.family, info.code, info.subjectLabel]).toEqual(["test_series_c12_phys", "test_series_c12_phys:all", "c12-phys", "042", "Physics"]);
    expect(SERVER.C12_SERIES[info.sku].family).toBe(info.family);
    expect(c12PayName(info.sku)).toBe(SERVER.C12_SERIES[info.sku].label);
    expect(isC12PaySku(info.sku)).toBe(true);
    expect(c12SeriesPath("physics")).toBe("/class-12/physics/test-series");
    expect(c12PayPath(info.sku)).toBe(c12SeriesPath("physics"));
    expect(c12ProductOfRoute("physics")).toBe("physics");
    expect(c12IsScienceProduct("physics") && c12IsScienceProduct("chemistry") && !c12IsScienceProduct("standard")).toBe(true);
  });

  it("is dark by default: VITE_C12_PHYS=1 AND VITE_TS_C12_ENABLED=1 are both needed (Chemistry's flag never opens it)", () => {
    expect(c12PhysEnabled()).toBe(false);
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    expect(c12ProductEnabled("physics")).toBe(false);
    vi.stubEnv("VITE_C12_PHYS", "true");
    expect(c12ProductEnabled("physics")).toBe(false);
    vi.stubEnv("VITE_C12_PHYS", "1");
    expect(c12ProductEnabled("physics")).toBe(true);
    vi.stubEnv("VITE_TS_C12_ENABLED", "");
    expect(c12ProductEnabled("physics")).toBe(false);
  });

  it("a Physics paper's ids and codes are Class 12 Physics everywhere they are parsed", () => {
    expect(c12PaperKeyOfWorksheetId("fm-c12p-01--abc")).toBe("TS12P-FM-01");
    expect(c12PaperKeyOfWorksheetId("ct-c12p-30--abc")).toBe("TS12P-CT-30");
    expect(c12ProductOfWorksheetId("fm-c12p-01--abc")).toBe("physics");
    expect(recordsNamespaceOf("FM-C12P-01-S1")).toBe("c12");
    expect(c12StoredPaperRefOf({ id: "FM-C12P-02-S1", worksheetId: "fm-c12p-02--x" } as never)).toEqual({ product: "physics", kind: "mock", n: 2 });
    expect(subjectFromLabel("Physics")).toBe("physics");
    expect(subjectFromLabel("Chemistry")).toBe("chemistry");
  });

  it("the grade request names the paper's subject \"Physics\" (PHYS-GRADER-1's note) and files the row under its printed letter", () => {
    const q = { id: "C12P-X-1", topicKey: "c12-phys-current-electricity", section: "E", marks: 4, format: "Case-Based", questionText: "case", answer: "x" } as unknown as CanonicalQuestion;
    const out = c12PaperQuestion("physics", q, "D", 1);
    expect(out.subject).toBe("Physics");
    expect(out.bankSection).toBe("D");
    expect(c12RowSection(q, "physics")).toBe("D");
    const longInE = { ...q, section: "D", marks: 5, format: "Case-Based" } as unknown as CanonicalQuestion;
    expect(ineligibleReason(longInE, "physics"), "a 5-mark case study has no slot (printed E is long answers)").toBe("shape");
  });

  it("section names: a Physics paper reads D = Case study, E = Long when its rows do not settle it (as Chemistry)", () => {
    expect(isC12ScienceSubject("Physics") && isC12ScienceSubject("physics") && isC12ScienceSubject("Chemistry")).toBe(true);
    expect(isC12ScienceSubject("Maths") || isC12ScienceSubject("Science")).toBe(false);
    expect([sectionNameOf("D", [], "Physics"), sectionNameOf("E", [], "Physics")]).toEqual(["Case study", "Long"]);
    expect([sectionNameOf("D", [], "Maths"), sectionNameOf("E", [], "Maths")]).toEqual(["Long", "Case study"]);
  });
});
