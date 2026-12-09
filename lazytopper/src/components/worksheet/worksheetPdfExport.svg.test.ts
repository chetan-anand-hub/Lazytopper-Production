import { describe, it, expect, afterEach } from "vitest";
import { svgsToImages, collectPrintAtoms } from "./worksheetPdfExport";

// jsdom has no layout and does not load images: both are stubbed so the DOM logic can be tested. The stub keeps a REAL
// HTMLImageElement (the code replaces an <svg> with it), only faking the load.
function stubImageLoad(ok: boolean) {
  const proto = HTMLImageElement.prototype;
  const saved = Object.getOwnPropertyDescriptor(proto, "src")!;
  Object.defineProperty(proto, "src", {
    configurable: true,
    get() {
      return this.getAttribute("src");
    },
    set(v: string) {
      this.setAttribute("src", v);
      Object.defineProperty(this, "naturalWidth", { value: ok ? 10 : 0, configurable: true });
      queueMicrotask(() => this.dispatchEvent(new Event(ok ? "load" : "error")));
    },
  });
  return () => Object.defineProperty(proto, "src", saved);
}
let restore: (() => void) | null = null;

function box(el: Element, top: number, bottom: number, w = 100) {
  (el as unknown as { getBoundingClientRect: () => DOMRect }).getBoundingClientRect = () =>
    ({ top, bottom, height: bottom - top, width: w, left: 0, right: w, x: 0, y: top }) as DOMRect;
}

afterEach(() => {
  restore?.();
  restore = null;
});

describe("svgsToImages: only the figures are swapped", () => {
  it("a figure <svg> becomes an <img>; a KaTeX <svg> inside the text is left alone", () => {
    restore = stubImageLoad(true);
    const host = document.createElement("div");
    host.innerHTML =
      '<div class="lt-pfig"><figure class="lt-pfig__fig"><svg viewBox="0 0 10 10" aria-label="fig"></svg></figure></div>' +
      '<div class="lt-wsp__qtext"><span class="katex"><svg class="katex-svg" viewBox="0 0 10 10"></svg></span></div>';
    host.querySelectorAll("svg").forEach((s) => box(s, 0, 50));
    return svgsToImages(host).then(() => {
      expect(host.querySelectorAll(".lt-pfig__fig svg")).toHaveLength(0);
      expect(host.querySelectorAll(".lt-pfig__fig img.lt-pfig__svgimg")).toHaveLength(1);
      expect(host.querySelectorAll(".lt-wsp__qtext svg")).toHaveLength(1); // CONTROL: KaTeX's own svg is untouched
    });
  });

  it("CONTROL: a figure with no layout (0 size) or an image that fails to load stays an <svg> (the PDF is still produced)", async () => {
    restore = stubImageLoad(false);
    const host = document.createElement("div");
    host.innerHTML = '<figure class="lt-pfig__fig"><svg viewBox="0 0 10 10"></svg></figure>';
    box(host.querySelector("svg")!, 0, 50);
    await svgsToImages(host);
    expect(host.querySelectorAll(".lt-pfig__fig svg")).toHaveLength(1);
    const flat = document.createElement("div");
    flat.innerHTML = '<figure class="lt-pfig__fig"><svg viewBox="0 0 10 10"></svg></figure>';
    box(flat.querySelector("svg")!, 0, 0, 0);
    restore = stubImageLoad(true);
    await svgsToImages(flat);
    expect(flat.querySelectorAll(".lt-pfig__fig svg")).toHaveLength(1);
  });
});

describe("collectPrintAtoms: where a page may not be cut", () => {
  it("measures lines and figures relative to the host, and glues a question to its figure and a heading to its first line", () => {
    const host = document.createElement("div");
    host.innerHTML =
      '<div class="lt-wsp__sechead">Section A</div>' +
      '<div class="lt-wsp__q"><div class="lt-wsp__qbody"><div class="lt-wsp__qtext">Q1 in the figure</div><div class="lt-pfig"><figure class="lt-pfig__fig"></figure></div></div></div>';
    box(host, 100, 700);
    box(host.querySelector(".lt-wsp__sechead")!, 110, 130);
    box(host.querySelector(".lt-wsp__qtext")!, 140, 160);
    box(host.querySelector(".lt-pfig__fig")!, 165, 300);
    const atoms = collectPrintAtoms(host);
    expect(atoms).toContainEqual({ top: 10, bottom: 30 }); // heading
    expect(atoms).toContainEqual({ top: 40, bottom: 60 }); // the question line
    expect(atoms).toContainEqual({ top: 65, bottom: 200 }); // the figure
    expect(atoms).toContainEqual({ top: 40, bottom: 200 }); // question + figure glued
    expect(atoms).toContainEqual({ top: 10, bottom: 60 }); // heading + first question line glued
  });

  it("CONTROL: a document with none of the print classes has no atoms (cut exactly as before)", () => {
    const host = document.createElement("div");
    host.innerHTML = '<div class="lt-other__qtext">some text</div>';
    box(host, 0, 500);
    expect(collectPrintAtoms(host)).toEqual([]);
  });

  // GRADED-SHEET-V2 — the graded sheets had NO text atoms, so a page cut could run through a line (the clipped words at the
  // foot of a long Full Mock sheet). Every line-sized unit of the shared design is now an atom, and a question header keeps
  // its first line with it.
  it("★ a graded sheet's units are atoms: question header (glued to its first line), option, step row, model line, note", () => {
    const host = document.createElement("div");
    host.innerHTML =
      '<div class="lt-gp__q" data-q="1"><div class="lt-gp__qhead">Question 1</div>' +
      '<div class="lt-gp__qbox"><div class="lt-gp__qtext">Q text</div><ol class="lt-gp__opts"><li class="lt-gp__opt">(a) x</li></ol></div>' +
      '<div class="lt-gp__steps"><div class="lt-gp__srow">Step 1</div></div>' +
      '<div class="lt-gp__model"><div class="lt-gp__blk">Model answer</div><div class="lt-gp__step">m</div><div class="lt-gp__final">Answer</div></div>' +
      '<div class="lt-gp__note">Teacher note</div></div>';
    box(host, 0, 900);
    box(host.querySelector(".lt-gp__qhead")!, 10, 30);
    box(host.querySelector(".lt-gp__qtext")!, 35, 60);
    box(host.querySelector(".lt-gp__opt")!, 62, 80);
    box(host.querySelector(".lt-gp__srow")!, 90, 150);
    box(host.querySelector(".lt-gp__blk")!, 160, 175);
    box(host.querySelector(".lt-gp__step")!, 176, 190);
    box(host.querySelector(".lt-gp__final")!, 191, 205);
    box(host.querySelector(".lt-gp__note")!, 210, 240);
    const atoms = collectPrintAtoms(host);
    for (const a of [[10, 30], [35, 60], [62, 80], [90, 150], [160, 175], [176, 190], [191, 205], [210, 240]]) {
      expect(atoms).toContainEqual({ top: a[0], bottom: a[1] });
    }
    expect(atoms).toContainEqual({ top: 10, bottom: 60 }); // the header never sits alone at a page foot
  });

  it("★ review (#2003): labels keep their first line, a pending header keeps its note, a shaded box never leaves a padding sliver", () => {
    const host = document.createElement("div");
    host.innerHTML =
      '<div class="lt-gp__sec"><div class="lt-gp__blk lt-gp__seclbl">Marks by section</div><table><thead><tr class="lt-gp__secrow"></tr></thead><tbody><tr class="lt-gp__secrow"></tr></tbody></table></div>' +
      '<div class="lt-gp__model"><div class="lt-gp__blk">Model answer</div><div class="lt-gp__step">s</div></div>' +
      '<div class="lt-gp__q lt-gp__q--pending"><div class="lt-gp__qhead">Q3</div><div class="lt-gp__qbox"><div class="lt-gp__qtext">t</div></div><div class="lt-gp__pendnote">n</div></div>';
    box(host, 0, 900);
    box(host.querySelector(".lt-gp__seclbl")!, 0, 10);
    box(host.querySelector("tbody .lt-gp__secrow")!, 30, 40);
    box(host.querySelector("thead .lt-gp__secrow")!, 12, 28);
    box(host.querySelector(".lt-gp__model")!, 100, 160);
    box(host.querySelector(".lt-gp__model .lt-gp__blk")!, 107, 120);
    box(host.querySelector(".lt-gp__model .lt-gp__step")!, 121, 150);
    box(host.querySelector(".lt-gp__qhead")!, 200, 220);
    box(host.querySelector(".lt-gp__qbox")!, 222, 260);
    box(host.querySelector(".lt-gp__qtext")!, 228, 254);
    box(host.querySelector(".lt-gp__pendnote")!, 262, 280);
    const atoms = collectPrintAtoms(host);
    expect(atoms).toContainEqual({ top: 0, bottom: 40 }); // "Marks by section" + its first row
    expect(atoms).toContainEqual({ top: 107, bottom: 150 }); // the model label + its first line
    expect(atoms).toContainEqual({ top: 100, bottom: 120 }); // the box's top padding + its first child
    expect(atoms).toContainEqual({ top: 121, bottom: 160 }); // its last line + its bottom padding
    expect(atoms).toContainEqual({ top: 200, bottom: 280 }); // a pending header + its note
  });
});
