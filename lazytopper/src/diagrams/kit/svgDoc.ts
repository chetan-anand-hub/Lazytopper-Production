/**
 * SOLUTION-DIAGRAMS-1 — the diagram kit's core: a tiny, DETERMINISTIC SVG writer.
 *
 * Kit-authored reference diagrams are committed as .svg files under public/figures/solutions/ and are REGENERATED
 * byte-for-byte by solutionFigureAssets.guard.test.ts, so the same input must always give the same bytes: no random ids, no
 * dates, numbers printed with a fixed precision. Styling is the LazyTopper visual grammar for a figure on a white card
 * (deep navy ink, green accent for the answer — the shaded region, the image), readable in the light PDF too.
 *
 * Pure string building — no DOM, no React — so the generator runs in node and the files need no runtime code.
 */

/** Visual grammar for figures (white card; navy ink; green accent). */
export const KIT_COLOURS = {
  ink: "#15233a",
  muted: "#64748b",
  axis: "#334155",
  accent: "#1f9d55",
  accentFill: "#1f9d55",
  paper: "#ffffff",
} as const;

export const KIT_FONT = "Inter, 'Segoe UI', Arial, sans-serif";

export type Pt = { x: number; y: number };

/** A number for an SVG attribute: at most 2 decimals, no trailing zeros, never "-0". */
export function n(v: number): string {
  const r = Math.round(v * 100) / 100;
  const s = (Object.is(r, -0) ? 0 : r).toFixed(2).replace(/\.?0+$/, "");
  return s === "-0" ? "0" : s;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export interface StrokeOpts {
  colour?: string;
  width?: number;
  dash?: boolean;
  /** "end": arrowhead at the end point; "mid": a direction chevron at the midpoint. */
  arrow?: "end" | "mid";
}

export interface TextOpts {
  size?: number;
  anchor?: "start" | "middle" | "end";
  colour?: string;
  bold?: boolean;
  italic?: boolean;
  /** A white outline behind the letters, so a label stays readable where it crosses a line. */
  halo?: boolean;
}

/** An SVG document built in drawing order. `toString()` is the file's exact bytes. */
export class SvgDoc {
  private readonly parts: string[] = [];
  readonly w: number;
  readonly h: number;
  private readonly title: string;
  private readonly desc: string;
  constructor(w: number, h: number, title: string, desc: string) {
    this.w = w;
    this.h = h;
    this.title = title;
    this.desc = desc;
  }

  line(a: Pt, b: Pt, o: StrokeOpts = {}): this {
    const c = o.colour ?? KIT_COLOURS.ink;
    this.parts.push(
      `<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="${c}" stroke-width="${n(o.width ?? 1.6)}"${o.dash ? ' stroke-dasharray="5 4"' : ""} stroke-linecap="round"/>`,
    );
    if (o.arrow === "end") this.arrowHead(a, b, c);
    if (o.arrow === "mid") this.arrowHead(a, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, c);
    return this;
  }

  /** A filled triangle at `tip`, pointing along from -> tip. */
  arrowHead(from: Pt, tip: Pt, colour: string = KIT_COLOURS.ink, size = 7): this {
    const dx = tip.x - from.x;
    const dy = tip.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const bx = tip.x - ux * size;
    const by = tip.y - uy * size;
    const px = -uy * size * 0.45;
    const py = ux * size * 0.45;
    this.parts.push(`<polygon points="${n(tip.x)},${n(tip.y)} ${n(bx + px)},${n(by + py)} ${n(bx - px)},${n(by - py)}" fill="${colour}"/>`);
    return this;
  }

  polyline(pts: readonly Pt[], o: StrokeOpts = {}): this {
    this.parts.push(
      `<polyline points="${pts.map((p) => `${n(p.x)},${n(p.y)}`).join(" ")}" fill="none" stroke="${o.colour ?? KIT_COLOURS.ink}" stroke-width="${n(o.width ?? 1.6)}"${o.dash ? ' stroke-dasharray="5 4"' : ""} stroke-linejoin="round"/>`,
    );
    return this;
  }

  /** A filled polygon (a shaded region). */
  polygon(pts: readonly Pt[], fill: string = KIT_COLOURS.accentFill, opacity = 0.18, edge?: string): this {
    this.parts.push(
      `<polygon points="${pts.map((p) => `${n(p.x)},${n(p.y)}`).join(" ")}" fill="${fill}" fill-opacity="${n(opacity)}"${edge ? ` stroke="${edge}" stroke-width="1.4"` : ' stroke="none"'}/>`,
    );
    return this;
  }

  circle(c: Pt, r: number, o: { fill?: string; stroke?: string; width?: number; dash?: boolean } = {}): this {
    this.parts.push(
      `<circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(r)}" fill="${o.fill ?? "none"}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${n(o.width ?? 1.6)}"` : ""}${o.dash ? ' stroke-dasharray="5 4"' : ""}/>`,
    );
    return this;
  }

  /** A path in SVG path syntax (the caller formats numbers with `n`). */
  path(d: string, o: StrokeOpts & { fill?: string } = {}): this {
    this.parts.push(
      `<path d="${d}" fill="${o.fill ?? "none"}" stroke="${o.colour ?? KIT_COLOURS.ink}" stroke-width="${n(o.width ?? 1.6)}"${o.dash ? ' stroke-dasharray="5 4"' : ""} stroke-linecap="round" stroke-linejoin="round"/>`,
    );
    return this;
  }

  text(at: Pt, s: string, o: TextOpts = {}): this {
    this.parts.push(
      `<text x="${n(at.x)}" y="${n(at.y)}" font-size="${n(o.size ?? 12)}" text-anchor="${o.anchor ?? "start"}" fill="${o.colour ?? KIT_COLOURS.ink}"${o.bold ? ' font-weight="700"' : ""}${o.italic ? ' font-style="italic"' : ""}${o.halo ? ` stroke="${KIT_COLOURS.paper}" stroke-width="3" stroke-linejoin="round" paint-order="stroke"` : ""}>${esc(s)}</text>`,
    );
    return this;
  }

  toString(): string {
    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" font-family="${esc(KIT_FONT)}">`,
      `<title>${esc(this.title)}</title>`,
      `<desc>${esc(this.desc)}</desc>`,
      `<rect width="${this.w}" height="${this.h}" fill="${KIT_COLOURS.paper}"/>`,
      ...this.parts,
      "</svg>",
      "",
    ].join("\n");
  }
}
