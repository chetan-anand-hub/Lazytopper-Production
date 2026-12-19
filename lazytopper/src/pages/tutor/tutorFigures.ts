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
  /** TUTOR-FIX-1219b — the figure's own caption words; matched only at the strong bar (score >= 1.5, 2 words). */
  captionCues?: string[];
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

// TUTOR-FIX-1219b (live 19 Dec: "why does one test tube collect double the gas" found no figure although NCERT Fig 1.6,
// electrolysis of water, is the chapter's catalogued figure): the figure's OWN caption words (best + alternates) are cues
// too, not only the concept label. Content words only; the server applies its usual strength thresholds.
const CAPTION_STOP = new Set(
  (
    // a proper English stopword list (4+ letters, the length floor below)
    "about above after again against also although always among another anyone anything around because been before being " +
    "below between both cannot could does doing done down during each either else enough even ever every first from " +
    "further gets given gives giving goes going have having here hers herself himself however into itself just keep keeps " +
    "last least less like made make makes making many more most much must myself near need needs never next none nothing " +
    "often once only onto other others ours ourselves over own same seen shall should show shown shows since some " +
    "something such than that their theirs them themselves then there these they thing things this those though through " +
    "thus together under until upon used uses using very want well were what whatever when where whether which while " +
    "whole whom whose will with within without would your yours yourself " +
    // catalogue / caption filler
    "ncert fig figure figures diagram diagrams page pages chapter chapters row rows cites names matches match literally " +
    "worked example examples type types label labels labelled legend direction real exact exactly half itself classic " +
    "question questions math maths cbse board standard simple part parts case cases text book books line lines " +
    "toward towards rising demands inset covers explainer dynamic partial alternate schematic path view step-list " +
    "system-level sub-point ncert-exact panel panels image images photo shot"
  ).split(" "),
);

export function captionCues(text: string | undefined): string[] {
  const words = String(text || "").toLowerCase().replace(/[^a-z-]+/g, " ").split(" ");
  return [...new Set(words.filter((w) => /^[a-z][a-z-]{3,29}$/.test(w) && !CAPTION_STOP.has(w)))].slice(0, 30);
}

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
      // Review of #2169: caption words ride SEPARATELY, so the server can hold them to the strong-match bar.
      const capCues = captionCues(f.captionText);
      const { captionText: _caption, ...wire } = f;
      void _caption;
      return {
        ...wire,
        ...(capCues.length ? { captionCues: capCues } : {}),
        label: titles.length ? `${f.label} \u2014 diagrams: ${titles.join("; ")}` : f.label,
        hasImage: figureHasInlineImage({ subject: args.subject, topicKey: args.topicKey, conceptKey: f.key }),
        ...(cues.length ? { cues } : {}),
      };
    });
}
