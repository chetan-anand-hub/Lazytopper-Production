/**
 * TUTOR-VISUAL-1 V6 — renders the tutor's ACCURATE drawing (owner ruling 13 Dec: no AI pictures). The spec was
 * validated by the server against the chapter and the student's own numbers; the geometry is computed here,
 * deterministically (lib/tutorDraw/drawGeometry). If it cannot be built, nothing is drawn and the card says so.
 */
import { buildDrawing, VIEW_H, VIEW_W, type Prim } from "../../lib/tutorDraw/drawGeometry";
import { MathText } from "../question/MathText";
import "./tutorDrawing.css";

export const DRAWING_FAILED_COPY = "I couldn't draw this accurately, so it isn't shown.";

function El({ p }: { p: Prim }) {
  switch (p.t) {
    case "line":
      return <line x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} className={p.cls} />;
    case "path":
      return <path d={p.d} className={p.cls} />;
    case "circle":
      return <circle cx={p.cx} cy={p.cy} r={p.r} className={p.cls} />;
    case "rect":
      return <rect x={p.x} y={p.y} width={Math.max(0, p.w)} height={Math.max(0, p.h)} className={p.cls} />;
    case "text":
      return (
        <text x={p.x} y={p.y} textAnchor={p.anchor ?? "start"} className={p.cls}>
          {p.s}
        </text>
      );
  }
}

export default function TutorDrawing({ spec }: { spec: unknown }) {
  const d = buildDrawing(spec);
  if (!d) {
    return (
      <p className="lt-tdraw__fail" role="status" data-testid="tutor-drawing-failed">
        {DRAWING_FAILED_COPY}
      </p>
    );
  }
  return (
    <figure className="lt-tdraw" data-testid="tutor-drawing">
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label={d.title} className="lt-tdraw__svg">
        {d.prims.map((p, i) => (
          <El key={i} p={p} />
        ))}
      </svg>
      <figcaption className="lt-tdraw__cap">
        <strong>{d.title}</strong>
        {d.facts.map((f, i) => (
          <span key={i} className="lt-tdraw__fact">
            <MathText text={f} />
          </span>
        ))}
        <span className="lt-tdraw__note">Drawn exactly from your numbers.</span>
      </figcaption>
    </figure>
  );
}
