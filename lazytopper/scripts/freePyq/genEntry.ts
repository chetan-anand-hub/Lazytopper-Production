// Browser side of scripts/freePyq/generateFreePyq.ts (FREE-PYQ-1). window.__mountFreePyq(slug, part, nowIso) renders the chapter's
// cover ("cover") or its questions + worked solutions ("body") into the page with the paid PDF's own components, so Chrome can
// print it as TEXT (small, sharp, searchable) instead of the paid pipeline's page images.
import { createElement, Fragment } from "react";
import { createRoot, type Root } from "react-dom/client";
import { freePyqChapters, freePyqHref } from "../../src/lib/packs/freePyq";
import { freePyqCover, freePyqWorksheet } from "../../src/lib/packs/freePyqBuild";
import { WorksheetPrintDoc } from "../../src/components/worksheet/WorksheetPrintDoc";
import { PrintCover } from "../../src/components/worksheet/PrintCover";
import { loadKatex } from "../../src/components/question/MathText";

declare global {
  interface Window {
    __freePyqSlugs?: string[];
    __freePyqHref?: (slug: string) => string;
    __freePyqTitle?: (slug: string) => Promise<string>;
    __mountFreePyq?: (slug: string, part: "cover" | "body", nowIso: string) => Promise<void>;
  }
}

let root: Root | null = null;

async function settle(host: HTMLElement): Promise<void> {
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const imgs = Array.from(host.querySelectorAll("img"));
  await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
  if (document.fonts) await document.fonts.ready;
  await new Promise((r) => setTimeout(r, 300));
}

window.__freePyqSlugs = freePyqChapters().map((c) => c.slug);
window.__freePyqHref = (slug: string) => freePyqHref(slug);
window.__freePyqTitle = async (slug: string) => (await freePyqWorksheet(slug, new Date().toISOString())).title;
window.__mountFreePyq = async (slug, part, nowIso) => {
  await loadKatex();
  const ws = await freePyqWorksheet(slug, nowIso);
  const host = document.getElementById("doc") as HTMLElement;
  root?.unmount();
  root = createRoot(host);
  if (part === "cover") {
    root.render(createElement(PrintCover, freePyqCover(ws)));
  } else {
    const fig = (await import("../../src/diagrams/printSolutionFigure")).renderPrintSolutionFigure;
    root.render(
      createElement(
        Fragment,
        null,
        createElement(WorksheetPrintDoc, { ws, kind: "questions" }), // WM-FREE-1: the light watermark is on (owner, 12 Dec 2026)
        createElement("div", { className: "free-pyq-break" }),
        createElement(WorksheetPrintDoc, { ws, kind: "answers", renderSolutionFigure: fig }),
      ),
    );
  }
  await settle(host);
};
