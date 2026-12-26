/**
 * BIO-PRODUCT-1 (26 Dec 2026) - the Class 12 Biology (044) product as the shared code sees it: the paper's subject is "Biology" end to end
 * (grade request, records, analysis - never "Science", never "Physics"), its sections are named as printed on the 044 paper (D case study,
 * E long answer), and the product mirrors the server SKU.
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
import { C12_PRODUCT_INFO, c12BioEnabled, c12ProductEnabled, c12ProductOfRoute, c12SeriesPath } from "./c12Products";
import { c12PayName, c12PayPath, isC12PaySku } from "./c12PayNames";
import { c12RowSection, ineligibleReason } from "./c12Eligibility";

const SERVER = (await import("../../../server/services/packProducts.cjs")) as unknown as { C12_SERIES: Record<string, { family: string; label: string }> };

afterEach(() => vi.unstubAllEnvs());

describe("BIO-PRODUCT-1 · the Biology product", () => {
  it("mirrors the server SKU / family / label, at its own page", () => {
    const info = C12_PRODUCT_INFO.biology;
    expect([info.sku, info.packId, info.family, info.code, info.subjectLabel]).toEqual(["test_series_c12_bio", "test_series_c12_bio:all", "c12-bio", "044", "Biology"]);
    expect(SERVER.C12_SERIES[info.sku].family).toBe(info.family);
    expect(c12PayName(info.sku)).toBe(SERVER.C12_SERIES[info.sku].label);
    expect(isC12PaySku(info.sku)).toBe(true);
    expect(c12SeriesPath("biology")).toBe("/class-12/biology/test-series");
    expect(c12PayPath(info.sku)).toBe(c12SeriesPath("biology"));
    expect(c12ProductOfRoute("biology")).toBe("biology");
    expect(c12IsScienceProduct("biology") && c12IsScienceProduct("chemistry") && !c12IsScienceProduct("standard")).toBe(true);
  });

  it("is dark by default: VITE_C12_BIO=1 AND VITE_TS_C12_ENABLED=1 are both needed (Chemistry's flag never opens it)", () => {
    expect(c12BioEnabled()).toBe(false);
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    vi.stubEnv("VITE_C12_CHEM", "1");
    vi.stubEnv("VITE_C12_PHYS", "1");
    expect(c12ProductEnabled("biology")).toBe(false);
    vi.stubEnv("VITE_C12_BIO", "true");
    expect(c12ProductEnabled("biology")).toBe(false);
    vi.stubEnv("VITE_C12_BIO", "1");
    expect(c12ProductEnabled("biology")).toBe(true);
    vi.stubEnv("VITE_TS_C12_ENABLED", "");
    expect(c12ProductEnabled("biology")).toBe(false);
  });

  it("a Biology paper's ids and codes are Class 12 Biology everywhere they are parsed", () => {
    expect(c12PaperKeyOfWorksheetId("fm-c12b-01--abc")).toBe("TS12B-FM-01");
    expect(c12PaperKeyOfWorksheetId("ct-c12b-30--abc")).toBe("TS12B-CT-30");
    expect(c12ProductOfWorksheetId("fm-c12b-01--abc")).toBe("biology");
    expect(recordsNamespaceOf("FM-C12B-01-S1")).toBe("c12");
    expect(c12StoredPaperRefOf({ id: "FM-C12B-02-S1", worksheetId: "fm-c12b-02--x" } as never)).toEqual({ product: "biology", kind: "mock", n: 2 });
    expect(subjectFromLabel("Biology")).toBe("biology");
    expect(subjectFromLabel("Chemistry")).toBe("chemistry");
  });

  it("the grade request names the paper's subject \"Biology\" and files the row under its printed letter", () => {
    const q = { id: "C12B-X-1", topicKey: "c12-bio-evolution", section: "E", marks: 4, format: "Case-Based", questionText: "case", answer: "x" } as unknown as CanonicalQuestion;
    const out = c12PaperQuestion("biology", q, "D", 1);
    expect(out.subject).toBe("Biology");
    expect(out.bankSection).toBe("D");
    expect(c12RowSection(q, "biology")).toBe("D");
    const longInE = { ...q, section: "D", marks: 5, format: "Case-Based" } as unknown as CanonicalQuestion;
    expect(ineligibleReason(longInE, "biology"), "a 5-mark case study has no slot (printed E is long answers)").toBe("shape");
  });

  it("section names: a Biology paper reads D = Case study, E = Long when its rows do not settle it (as Chemistry)", () => {
    expect(isC12ScienceSubject("Biology") && isC12ScienceSubject("biology") && isC12ScienceSubject("Chemistry")).toBe(true);
    expect(isC12ScienceSubject("Maths") || isC12ScienceSubject("Science")).toBe(false);
    expect([sectionNameOf("D", [], "Biology"), sectionNameOf("E", [], "Biology")]).toEqual(["Case study", "Long"]);
    expect([sectionNameOf("D", [], "Maths"), sectionNameOf("E", [], "Maths")]).toEqual(["Long", "Case study"]);
  });
});
