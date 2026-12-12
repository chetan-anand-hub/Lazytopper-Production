// Browser side of scripts/samples/generatePackSamples.ts: exposes window.__genSample(id) -> saves <id>.pdf through the paid pipeline,
// and (SAMPLE-MINI-1) window.__genMini(id) -> saves the mini sample's pieces, window.__miniClosing(id) -> the last page's facts.
import { PACK_SAMPLES, sampleMeta, samplePackName } from "../../src/lib/packs/packSamples";
import { buildPackSample } from "../../src/lib/packs/packSampleBuild";
import { PACK_MINI_SAMPLES, miniSampleBonusLine, miniSampleHeadline } from "../../src/lib/packs/packMiniSamples";
import { buildMiniSample, miniPartPaper } from "../../src/lib/packs/packMiniSampleBuild";
import { packSummaryRows } from "../../src/lib/packs/packManifest";
import { PACK_PRICE_INR, packPriceLabel } from "../../src/services/packs";

export interface MiniClosing {
  headline: string;
  packName: string;
  price: string;
  rows: Array<{ label: string; value: string }>;
  bonus: string | null;
  subjectWord: string;
  buyPath: string;
  meta: string;
}

declare global {
  interface Window {
    __genSample?: (id: string) => Promise<string>;
    __sampleIds?: string[];
    __genMini?: (id: string, nowIso: string) => Promise<string[]>;
    __miniIds?: string[];
    __miniClosing?: (id: string) => MiniClosing;
    __miniHasCover?: (id: string) => Promise<boolean>;
  }
}

window.__sampleIds = PACK_SAMPLES.map((s) => s.id);
window.__genSample = async (id: string) => {
  const spec = PACK_SAMPLES.find((s) => s.id === id);
  if (!spec) throw new Error(`unknown sample ${id}`);
  return buildPackSample(spec);
};

const miniSpec = (id: string) => {
  const spec = PACK_MINI_SAMPLES.find((s) => s.id === id);
  if (!spec) throw new Error(`unknown mini sample ${id}`);
  return spec;
};
window.__miniIds = PACK_MINI_SAMPLES.map((s) => s.id);
window.__genMini = async (id: string, nowIso: string) => buildMiniSample(miniSpec(id), nowIso);
// WM-FREE-1: does the first questions piece start with the pack's own cover (buildMiniSample: part 0's file has a cover)? That page
// carries no watermark of its own, so the generator stamps it.
window.__miniHasCover = async (id: string) => {
  const spec = miniSpec(id);
  return Boolean((await miniPartPaper(spec, spec.parts[0])).file.source.cover);
};
window.__miniClosing = (id: string) => {
  const spec = miniSpec(id);
  const target = spec.target === "all" ? undefined : spec.target;
  return {
    headline: miniSampleHeadline(spec),
    packName: samplePackName(spec.sku, spec.target),
    price: packPriceLabel(spec.sku),
    rows: packSummaryRows(spec.sku, target).map((r) => ({ label: r.label, value: r.value })),
    bonus: miniSampleBonusLine(spec.sku),
    subjectWord: spec.target === "all" ? "Maths and Science" : spec.target === "science" ? "Science" : "Maths",
    buyPath: spec.sku === "pack_cbq" ? "/cbq-packs" : "/packs",
    meta: sampleMeta(spec.sku, spec.target, PACK_PRICE_INR[spec.sku]),
  };
};
