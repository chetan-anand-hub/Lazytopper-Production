/**
 * C12-TS-RUNNER-1 (C12 matrices in the PDF) - html2canvas cannot draw KaTeX's stacked layouts: a matrix / determinant comes out with
 * its tall bracket cut to its lower half and its rows out of line (KaTeX's vlist tables + the delimiter's inline SVG), on the raster
 * path and on the text path (whose maths islands are cut from the same html2canvas capture). The browser itself lays them out
 * perfectly, so each such formula is drawn BY THE BROWSER into an image first (an SVG <foreignObject> holding the formula's own
 * markup with the KaTeX stylesheet and fonts inlined, drawn onto a canvas), and the live formula in the offscreen export host is
 * swapped for that PNG <img> at the exact size and baseline it was laid out at. html2canvas places an <img> correctly.
 *
 * Opt-in per export (`mathImages`): only Class 12 papers ask for it, so every Class 10 PDF is byte-for-byte as before. A formula that
 * cannot be converted (no canvas, a tainted canvas, a font that will not load) is left live - the PDF is never blocked.
 */

/** The formulas html2canvas gets wrong: arrays / matrices / determinants and anything with a tall SVG delimiter. */
export const KATEX_PRINT_IMAGE_SELECTOR = ".katex";
const NEEDS_IMAGE = ".mtable, .delimsizing.mult, svg";

/** Raster scale of a formula image (sharp at A4 print size). */
export const KATEX_IMAGE_SCALE = 3;

let cssPromise: Promise<string> | null = null;

function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });
}

/** The KaTeX rules of the page's own stylesheets, with every KaTeX font inlined as a data: URL (an SVG image loads nothing). */
export function katexInlineCss(doc: Document = document): Promise<string> {
  if (cssPromise) return cssPromise;
  cssPromise = (async () => {
    const parts: string[] = [];
    const fontJobs: Array<Promise<void>> = [];
    for (const sheet of Array.from(doc.styleSheets)) {
      let rules: CSSRuleList | null = null;
      try {
        rules = sheet.cssRules;
      } catch {
        continue; // cross-origin sheet: not ours
      }
      for (const rule of Array.from(rules ?? [])) {
        const text = rule.cssText;
        if (rule.constructor.name === "CSSFontFaceRule" || text.startsWith("@font-face")) {
          if (!/KaTeX_/.test(text)) continue;
          const m = /url\(["']?([^"')]+\.woff2)["']?\)/.exec(text);
          if (!m) continue;
          const base = sheet.href || doc.baseURI;
          const url = new URL(m[1], base).href;
          const idx = parts.length;
          parts.push("");
          fontJobs.push(
            fetch(url)
              .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
              .then(blobToDataUrl)
              .then((data) => {
                parts[idx] = text.replace(/src:[^;]+;/, `src: url("${data}") format("woff2");`);
              })
              .catch(() => undefined),
          );
        } else if (/\.katex/.test(text)) {
          parts.push(text);
        }
      }
    }
    await Promise.all(fontJobs);
    return parts.filter(Boolean).join("\n");
  })();
  return cssPromise;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** One formula drawn by the browser into a PNG data URL, or null. */
async function formulaPng(el: HTMLElement, css: string, w: number, h: number): Promise<string | null> {
  const parent = el.parentElement;
  const ps = parent ? getComputedStyle(parent) : getComputedStyle(el);
  const wrap = document.createElement("div");
  wrap.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
  wrap.className = parent?.classList.contains("katex-display") ? "katex-display" : "";
  wrap.style.cssText = `margin:0;padding:0;font-size:${ps.fontSize};color:${ps.color};line-height:0;white-space:nowrap;text-align:${ps.textAlign};width:${w}px;height:${h}px;`;
  const clone = el.cloneNode(true) as HTMLElement;
  clone.style.margin = "0";
  clone.style.verticalAlign = "top";
  wrap.appendChild(clone);
  const xhtml = new XMLSerializer().serializeToString(wrap);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<foreignObject x="0" y="0" width="${w}" height="${h}"><style xmlns="http://www.w3.org/1999/xhtml">${css.replace(/</g, "\\3c ")}</style>${xhtml}</foreignObject></svg>`;
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  if (!img) return null;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(w * KATEX_IMAGE_SCALE));
  canvas.height = Math.max(1, Math.ceil(h * KATEX_IMAGE_SCALE));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(KATEX_IMAGE_SCALE, KATEX_IMAGE_SCALE);
  ctx.drawImage(img, 0, 0, w, h);
  try {
    return canvas.toDataURL("image/png"); // throws on a tainted canvas (a browser that taints foreignObject): the formula stays live
  } catch {
    return null;
  }
}

/** Swap every stacked KaTeX formula in `host` for an image the browser drew of it. Returns how many were swapped. */
export async function katexToPrintImages(host: HTMLElement): Promise<number> {
  const targets = Array.from(host.querySelectorAll<HTMLElement>(KATEX_PRINT_IMAGE_SELECTOR)).filter(
    (el) => el.querySelector(NEEDS_IMAGE) !== null && !el.parentElement?.closest(".katex"),
  );
  if (targets.length === 0) return 0;
  let css = "";
  try {
    css = await katexInlineCss(host.ownerDocument);
  } catch {
    return 0;
  }
  if (!css) return 0;
  // An inline .katex's own box is only its font's line (a matrix's rows hang outside it): as an inline-block its box holds the whole
  // formula and its baseline is unchanged, so that box is what is measured and drawn (export host only).
  for (const el of targets) if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
  // Measure everything before changing anything (a swap must not move the next formula's measurements).
  const plans = targets.map((el) => {
    const r = el.getBoundingClientRect();
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:0;margin:0;padding:0;border:0;";
    el.parentNode?.insertBefore(probe, el);
    const baseline = probe.getBoundingClientRect().bottom;
    probe.remove();
    return { el, w: Math.ceil(r.width), h: Math.ceil(r.height), drop: r.bottom - baseline, block: getComputedStyle(el).display === "block" };
  });
  let n = 0;
  for (const p of plans) {
    if (!(p.w > 0 && p.h > 0)) continue;
    const png = await formulaPng(p.el, css, p.w, p.h);
    if (!png) continue;
    const img = new Image();
    img.className = "lt-katex-img";
    img.alt = p.el.querySelector("annotation")?.textContent ?? "";
    img.width = p.w;
    img.height = p.h;
    img.style.width = `${p.w}px`;
    img.style.height = `${p.h}px`;
    img.style.verticalAlign = p.block ? "top" : `${-Math.round(p.drop * 100) / 100}px`;
    if (p.block) img.style.display = "block";
    const ready = new Promise<void>((resolve) => {
      img.addEventListener("load", () => resolve(), { once: true });
      img.addEventListener("error", () => resolve(), { once: true });
    });
    img.src = png;
    await ready;
    if (img.naturalWidth > 0) {
      p.el.replaceWith(img);
      n += 1;
    }
  }
  return n;
}
