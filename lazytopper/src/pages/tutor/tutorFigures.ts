// src/pages/tutor/tutorFigures.ts
// TUTOR-FIX-2 T4.1 — the figure keys the client actually OFFERS the model.
//
// The server validates the model's `[[figure:key]]` against exactly the set the client sent
// (server/routes/tutor.cjs), and the prompt then licenses "the diagram beside us". So the client
// must send only keys the panel can RENDER: `resolveConceptVisual` returns a visual whose body is
// not the honest "gap" ("no diagram yet"). That makes "server-valid" == "the student sees a
// diagram" — the model can never point at an empty panel.

import {
  catalogueFiguresForTopic,
  resolveConceptVisual,
  type CatalogueFigureOption,
} from "./conceptVisualCatalogue";
import { figureCuesFor, figureHasInlineImage, figureTitlesFor } from "./tutorFigureAssets";

/** A figure option on the wire: `hasImage` = the reply will render the figure INLINE (TUTOR-INLINE-FIG-1),
 *  so the server words that reply "Here's the NCERT diagram" rather than pointing at a panel. */
export type TutorFigureWireOption = CatalogueFigureOption & {
  hasImage: boolean;
  /** TUTOR-AUTO-FIG-1 - words that name this figure (server-side concept matching only; never shown to the model). */
  cues?: string[];
};

/** TUTOR-AUTO-FIG-1 - cue words for concepts with NO NCERT figure file (their figure is the NCERT page or a notes image), so the
 *  server can still tell that "how much heat does a heater make?" is Joule's heating. Matcher-only, never prompt text. */
const PAGE_CUES: Readonly<Record<string, readonly string[]>> = {
  // a figure concept whose figure is a notes image (no NCERT file, so no cues of its own)
  respiration: ["breathing", "breathe", "breath", "lungs", "alveoli", "respire"],
  "area-of-a-sector": ["sector"],
  "tangent-perp-radius-at-point-of-contact": ["perpendicular", "radius", "contact"],
  "distance-formula": ["distance"],
  "section-formula-internal-division": ["section", "divides", "division", "internally"],
  "basic-proportionality-theorem-bpt": ["proportionality", "thales", "parallel"],
  "pythagorean-identities": ["identity", "identities", "pythagorean"],
  "ratios-at-standard-angles": ["degree", "degrees", "standard", "table"],
  "reactions-of-ethanol-and-ethanoic-acid": ["ethanol", "ethanoic", "alcohol", "esterification", "dehydration"],
  "electrical-power": ["power", "watt", "kilowatt"],
  "joules-heating": ["heat", "heater", "heating", "joule"],
  "lens-power-dioptre": ["dioptre", "diopter"],
  "scattering-of-light": ["scattering", "tyndall", "blue", "danger"],
  "lens-formula-and-magnification": ["magnification", "focal"],
  "mirror-formula-and-magnification": ["mirror", "magnification", "focal"],
};

export function renderableFiguresForTopic(args: {
  subject: "maths" | "science" | "";
  topicKey: string;
}): TutorFigureWireOption[] {
  return catalogueFiguresForTopic(args)
    .filter((f) => {
      const visual = resolveConceptVisual({ subject: args.subject, topicKey: args.topicKey, conceptKey: f.key });
      return !!visual && visual.body.kind !== "gap";
    })
    .map((f) => {
      // The figure titles ride in the label so the model (and the server's ask-fit check) can tell that
      // "stomata" / "nephron" / "rainbow" is a diagram this concept really has.
      const titles = figureTitlesFor(f.key);
      const cues = [...new Set([...figureCuesFor(f.key), ...(PAGE_CUES[f.key] ?? [])])];
      return {
        ...f,
        label: titles.length ? `${f.label} \u2014 diagrams: ${titles.join("; ")}` : f.label,
        hasImage: figureHasInlineImage({ subject: args.subject, topicKey: args.topicKey, conceptKey: f.key }),
        ...(cues.length ? { cues } : {}),
      };
    });
}
