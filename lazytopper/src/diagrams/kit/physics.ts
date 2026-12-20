/**
 * SOLUTION-DIAGRAMS-1 — kit module "physics": the CBSE symbols a Physics reference diagram is built from, drawn into an
 * SvgDoc at EXACT view coordinates the author computes from the row's own data (lens formula, circuit topology, field
 * geometry). Small on purpose; add a symbol here (with a test) rather than drawing one ad hoc in a figure.
 *
 *   optics    principalAxis · thinLens · mirror · ray (solid real / dashed virtual, direction chevrons) · objectArrow
 *   circuits  wire · cell (battery = cells in series) · resistor (CBSE zig-zag) · meter (A / V / G) · key (plug key) · bulb
 *   fields    fieldLine (straight, arrowed) · fieldCircle (concentric lines round a wire, arrowed) · dot / cross (out / in of page)
 *
 * Conventions: light travels left -> right; y grows DOWN (SVG view units); every label is plain text via `label`.
 */
import { KIT_COLOURS, SvgDoc, n, type Pt } from "./svgDoc";

const INK = KIT_COLOURS.ink;
const ACCENT = KIT_COLOURS.accent;

// ───────────────────────── optics ─────────────────────────

export function principalAxis(d: SvgDoc, y: number, x0: number, x1: number): void {
  d.line({ x: x0, y }, { x: x1, y }, { colour: KIT_COLOURS.axis, width: 1, dash: true });
}

/** A thin-lens symbol centred at `at`: a vertical line, arrowheads outward (convex) or inward (concave). */
export function thinLens(d: SvgDoc, at: Pt, half: number, kind: "convex" | "concave"): void {
  const top = { x: at.x, y: at.y - half };
  const bot = { x: at.x, y: at.y + half };
  d.line(top, bot, { width: 2 });
  if (kind === "convex") {
    d.arrowHead(at, top, INK, 9);
    d.arrowHead(at, bot, INK, 9);
  } else {
    d.arrowHead({ x: at.x, y: at.y - half - 9 }, top, INK, 9);
    d.arrowHead({ x: at.x, y: at.y + half + 9 }, bot, INK, 9);
  }
}

/** A spherical-mirror symbol at the pole `at`: a shallow arc (reflecting face to the LEFT), hatched behind. */
export function mirror(d: SvgDoc, at: Pt, half: number, kind: "concave" | "convex"): void {
  const sag = kind === "concave" ? -6 : 6;
  d.path(`M ${n(at.x + sag)} ${n(at.y - half)} Q ${n(at.x - sag)} ${n(at.y)} ${n(at.x + sag)} ${n(at.y + half)}`, { width: 2 });
  // The arc is a quadratic Bezier with y linear in t, so its x at a given y is exact: x(t) = P.x + sag − 4t(1 − t)·sag.
  for (let y = at.y - half + 6; y <= at.y + half - 2; y += 10) {
    const t = (y - (at.y - half)) / (2 * half);
    const x = at.x + sag - 4 * t * (1 - t) * sag;
    d.line({ x: x + 1, y }, { x: x + 7, y: y - 6 }, { colour: KIT_COLOURS.muted, width: 1 });
  }
}

/** A light ray through `pts` (2+ points): solid with a direction chevron on each segment, or dashed (virtual) without. */
export function ray(d: SvgDoc, pts: readonly Pt[], virtual = false): void {
  for (let i = 0; i + 1 < pts.length; i++) {
    d.line(pts[i], pts[i + 1], { colour: virtual ? KIT_COLOURS.muted : INK, width: 1.4, dash: virtual, arrow: virtual ? undefined : "mid" });
  }
}

/** An object / image arrow standing on the axis at `baseX` up to `tipY`; the image arrow is the green accent. */
export function objectArrow(d: SvgDoc, baseX: number, axisY: number, tipY: number, label: string, kind: "object" | "real-image" | "virtual-image" = "object"): void {
  const colour = kind === "object" ? INK : ACCENT;
  d.line({ x: baseX, y: axisY }, { x: baseX, y: tipY }, { colour, width: 2.2, dash: kind === "virtual-image", arrow: "end" });
  d.text({ x: baseX, y: tipY < axisY ? tipY - 6 : tipY + 14 }, label, { size: 11, anchor: "middle", bold: true, colour });
}

/** A point label on the axis (F, 2F, C, P, O ...): a tick and the letter below it. */
export function axisMark(d: SvgDoc, x: number, axisY: number, label: string): void {
  d.line({ x, y: axisY - 3 }, { x, y: axisY + 3 }, { colour: KIT_COLOURS.axis, width: 1 });
  d.text({ x, y: axisY + 15 }, label, { size: 11, anchor: "middle", italic: true });
}

// ───────────────────────── circuits ─────────────────────────

export function wire(d: SvgDoc, pts: readonly Pt[]): void {
  d.polyline(pts, { width: 1.6 });
}

/** One cell on a horizontal wire at `at`: long thin plate (+) then short thick plate (−), with the gap the wire stops at. */
export function cell(d: SvgDoc, at: Pt, plus: "left" | "right" = "left"): void {
  const xl = at.x - 4;
  const xr = at.x + 4;
  const longX = plus === "left" ? xl : xr;
  const shortX = plus === "left" ? xr : xl;
  d.line({ x: longX, y: at.y - 12 }, { x: longX, y: at.y + 12 }, { width: 1.6 });
  d.line({ x: shortX, y: at.y - 6 }, { x: shortX, y: at.y + 6 }, { width: 3.4 });
}

/** The CBSE resistor symbol between a and b (horizontal or vertical): a six-peak zig-zag. */
export function resistor(d: SvgDoc, a: Pt, b: Pt, label?: string): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const pts: Pt[] = [a];
  const peaks = 6;
  for (let i = 0; i < peaks; i++) {
    const t = (i + 0.5) / peaks;
    const s = i % 2 === 0 ? 6 : -6;
    pts.push({ x: a.x + dx * t + px * s, y: a.y + dy * t + py * s });
  }
  pts.push(b);
  d.polyline(pts, { width: 1.6 });
  if (label) d.text({ x: (a.x + b.x) / 2 + px * 16, y: (a.y + b.y) / 2 + py * 16 + 4 }, label, { size: 11, anchor: "middle" });
}

/** An ammeter / voltmeter / galvanometer: a circle with its letter. The wire ends at the circle. */
export function meter(d: SvgDoc, at: Pt, letter: "A" | "V" | "G", r = 11): void {
  d.circle(at, r, { fill: KIT_COLOURS.paper, stroke: INK, width: 1.6 });
  d.text({ x: at.x, y: at.y + 4.5 }, letter, { size: 12, anchor: "middle", bold: true });
}

/** A plug key on a horizontal wire at `at`: two studs and, when closed, the plug (•) between them; labelled K. */
export function key(d: SvgDoc, at: Pt, closed: boolean): void {
  d.circle({ x: at.x - 6, y: at.y }, 2.5, { fill: INK });
  d.circle({ x: at.x + 6, y: at.y }, 2.5, { fill: INK });
  if (closed) d.text({ x: at.x, y: at.y + 4 }, "•", { size: 14, anchor: "middle" });
  d.text({ x: at.x, y: at.y - 9 }, "K", { size: 11, anchor: "middle", italic: true });
}

/** A bulb: a circle with a cross. */
export function bulb(d: SvgDoc, at: Pt, r = 10): void {
  d.circle(at, r, { fill: KIT_COLOURS.paper, stroke: INK, width: 1.6 });
  const k = r * 0.7;
  d.line({ x: at.x - k, y: at.y - k }, { x: at.x + k, y: at.y + k }, { width: 1.4 });
  d.line({ x: at.x - k, y: at.y + k }, { x: at.x + k, y: at.y - k }, { width: 1.4 });
}

// ───────────────────────── fields ─────────────────────────

/** A straight field line from a to b with a direction arrow at its midpoint (green accent). */
export function fieldLine(d: SvgDoc, a: Pt, b: Pt): void {
  d.line(a, b, { colour: ACCENT, width: 1.4, arrow: "mid" });
}

/** A circular field line of radius r round `c` (a wire seen end-on), with two arrows showing the sense. */
export function fieldCircle(d: SvgDoc, c: Pt, r: number, sense: "cw" | "ccw"): void {
  d.circle(c, r, { stroke: ACCENT, width: 1.4 });
  // On screen (y down) a clockwise sense moves RIGHT at the top of the circle.
  const top = { x: c.x, y: c.y - r };
  const bot = { x: c.x, y: c.y + r };
  const s = sense === "cw" ? 1 : -1;
  d.arrowHead({ x: top.x - 6 * s, y: top.y }, top, ACCENT);
  d.arrowHead({ x: bot.x + 6 * s, y: bot.y }, bot, ACCENT);
}

/** A current / field OUT of the page (dot in a circle) or INTO it (cross in a circle). */
export function endOn(d: SvgDoc, at: Pt, dir: "out" | "in", r = 6): void {
  d.circle(at, r, { stroke: INK, width: 1.4, fill: KIT_COLOURS.paper });
  if (dir === "out") d.circle(at, 1.8, { fill: INK });
  else {
    const k = r * 0.6;
    d.line({ x: at.x - k, y: at.y - k }, { x: at.x + k, y: at.y + k }, { width: 1.3 });
    d.line({ x: at.x - k, y: at.y + k }, { x: at.x + k, y: at.y - k }, { width: 1.3 });
  }
}
