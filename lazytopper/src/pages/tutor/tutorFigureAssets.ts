// src/pages/tutor/tutorFigureAssets.ts
// TUTOR-INLINE-FIG-1 — the figure IMAGE a tutor reply shows INLINE in its bubble.
//
// Owner bug: "Show me the diagram of the heart" -> the reply said "the diagram beside us" but the side panel
// was closed (always, on reload; on a phone there is no room), so the student never saw a diagram although the
// repo has the real NCERT figure. The bubble now carries the image itself.
//
// Lives in src/pages/tutor (NOT src/data — CLAUDE.md §4 forbids it) and is imported only by the lazy tutor
// chunk. Maps a catalogue conceptKey -> the NCERT figure files in public/figures/solutions/ncert-science/**.
// A concept with no NCERT file here falls back to the catalogue's own image body (notes / bank figure);
// a concept with neither shows NO image (the honest NCERT-page wording stays — never a claimed diagram).
// NCERT figures only: nothing here is AI-drawn.

import { resolveConceptVisual } from "./conceptVisualCatalogue";
import { studentCaption } from "./tutorCaption";

export interface NcertFigureAsset {
  /** File under public/figures/solutions/ncert-science/. */
  file: string;
  /** Printed NCERT figure number, e.g. "5.10". */
  fig: string;
  title: string;
  /** Lower-case words in the student's ask that pick THIS figure over the concept's default. */
  words: readonly string[];
  /** The default figure for the concept when the ask names none of the figures. */
  primary?: boolean;
}

const A = (file: string, fig: string, title: string, words: string[], primary = false): NcertFigureAsset => ({
  file, fig, title, words, ...(primary ? { primary } : {}),
});

/** conceptKey (catalogue) -> NCERT figure files. Every file in solutions/ncert-science/** appears exactly once. */
export const NCERT_FIGURE_ASSETS: Readonly<Record<string, readonly NcertFigureAsset[]>> = {
  // life-processes
  "nutrition-in-humans": [A("life-processes/ncert-fig-5-6-alimentary-canal.webp", "5.6", "Human alimentary canal", ["alimentary", "canal", "digestive", "digestion", "stomach", "intestine"], true)],
  "transportation-heart-and-double-circulation": [
    A("life-processes/ncert-fig-5-10-human-heart.webp", "5.10", "Human heart", ["heart", "chamber", "atrium", "ventricle"], true),
    A("life-processes/ncert-fig-5-11-double-circulation.webp", "5.11", "Double circulation", ["double", "circulation", "circulatory"]),
  ],
  "excretion-nephron": [
    A("life-processes/ncert-fig-5-14-nephron.webp", "5.14", "Structure of a nephron", ["nephron", "kidney", "filtration", "urine"], true),
    A("life-processes/ncert-fig-5-13-excretory-system.webp", "5.13", "Human excretory system", ["excretory", "excretion", "system", "ureter", "bladder"]),
  ],
  "transport-in-plants-xylem-phloem": [
    A("life-processes/ncert-fig-5-3a-open-stomatal-pore.webp", "5.3(a)", "Open stomatal pore", ["stomata", "stoma", "stomatal", "guard", "pore", "transpiration"]),
    A("life-processes/ncert-fig-5-4-koh-experiment.webp", "5.4", "Experiment: CO₂ is needed for photosynthesis (KOH)", ["koh", "experiment", "photosynthesis", "carbon"]),
  ],
  // control-and-coordination
  "reflex-arc": [A("control-and-coordination/ncert-fig-6-2-reflex-arc.webp", "6.2", "Reflex arc", ["reflex", "arc"], true)],
  "structure-of-a-neuron": [
    A("control-and-coordination/ncert-fig-6-1a-neuron.webp", "6.1(a)", "Structure of a neuron", ["neuron", "axon", "dendrite"], true),
    A("control-and-coordination/ncert-fig-6-3-human-brain.webp", "6.3", "Human brain", ["brain", "cerebrum", "cerebellum", "medulla"]),
  ],
  "tropisms-in-plants": [A("control-and-coordination/ncert-fig-6-6-geotropism.webp", "6.6", "Geotropism", ["geotropism", "gravity", "tropism", "tropisms"], true)],
  // heredity
  "sex-determination": [A("heredity/ncert-fig-8-6-sex-determination.webp", "8.6", "Sex determination in humans", ["sex", "determination", "chromosome"], true)],
  // how-do-organisms-reproduce
  "asexual-reproduction-modes": [A("how-do-organisms-reproduce/ncert-fig-7-4-budding-hydra.webp", "7.4", "Budding in Hydra", ["hydra", "budding", "bud"])],
  "sexual-reproduction-in-a-flower": [A("how-do-organisms-reproduce/ncert-fig-7-7-flower-ls.webp", "7.7", "Flower: longitudinal section", ["flower", "section", "pistil", "stamen", "ovary"], true)],
  "human-reproductive-system": [A("how-do-organisms-reproduce/ncert-fig-7-11-female-reproductive-system.webp", "7.11", "Human female reproductive system", ["female", "ovary", "uterus", "oviduct"])],
  // human-eye-and-colourful-world
  "power-of-accommodation": [A("human-eye-and-colourful-world/ncert-fig-10-1-human-eye.webp", "10.1", "Human eye", ["eye", "retina", "lens", "cornea", "iris", "pupil"], true)],
  "defects-of-vision-and-correction": [
    A("human-eye-and-colourful-world/ncert-fig-10-2-myopia.webp", "10.2", "Myopia and its correction", ["myopia", "short", "concave"], true),
    A("human-eye-and-colourful-world/ncert-fig-10-3-hypermetropia.webp", "10.3", "Hypermetropia and its correction", ["hypermetropia", "hyperopia", "long", "convex"]),
  ],
  "prism-refraction-and-dispersion": [
    A("human-eye-and-colourful-world/ncert-fig-10-4-prism-refraction.webp", "10.4", "Refraction of light through a prism", ["prism", "refraction"], true),
    A("human-eye-and-colourful-world/ncert-fig-10-5-dispersion.webp", "10.5", "Dispersion of white light by a prism", ["dispersion", "spectrum", "vibgyor"]),
    A("human-eye-and-colourful-world/ncert-fig-10-6-recombination.webp", "10.6", "Recombination of the spectrum", ["recombination", "recombine"]),
    A("human-eye-and-colourful-world/ncert-fig-10-8-rainbow.webp", "10.8", "Formation of a rainbow", ["rainbow"]),
  ],
  // light
  "ray-diagrams-mirror-and-lens": [A("light-reflection-and-refraction/ncert-fig-9-10-glass-slab.webp", "9.10", "Refraction through a rectangular glass slab", ["slab", "glass", "rectangular", "lateral"])],
  // electricity
  "ohms-law": [
    A("electricity/ncert-fig-11-3-v-i-graph.webp", "11.3", "V–I graph for a resistor", ["graph", "v-i", "vi", "plot"], true),
    A("electricity/ncert-table-11-1-battery.webp", "Table 11.1", "Circuit symbol: battery / cell", ["battery", "cell", "symbol"]),
    A("electricity/ncert-table-11-1-rheostat.webp", "Table 11.1", "Circuit symbol: rheostat", ["rheostat", "variable"]),
  ],
  // magnetic-effects
  "right-hand-thumb-rule": [A("magnetic-effects-of-electric-current/ncert-fig-12-8-circular-loop-field.webp", "12.8", "Field lines of a current-carrying circular loop", ["loop", "circular", "coil"])],
  "solenoid-as-a-bar-magnet": [
    A("magnetic-effects-of-electric-current/ncert-fig-12-10-solenoid-field.webp", "12.10", "Field lines of a current-carrying solenoid", ["solenoid"], true),
    A("magnetic-effects-of-electric-current/ncert-fig-12-4-bar-magnet-field-lines.webp", "12.4", "Field lines of a bar magnet", ["bar", "magnet", "magnetic"]),
  ],
  "force-on-a-conductor-flemings-left-hand-rule": [A("magnetic-effects-of-electric-current/ncert-fig-12-15-domestic-circuit.webp", "12.15", "Domestic electric circuit", ["domestic", "household", "fuse", "earth", "circuit"])],
  // carbon
  "tetravalency-and-catenation": [
    A("carbon-and-its-compounds/ncert-fig-4-9-cyclohexane.webp", "4.9", "Cyclohexane (ring of carbon)", ["cyclohexane", "ring", "cyclic"]),
    A("carbon-and-its-compounds/ncert-fig-4-10-benzene.webp", "4.10", "Benzene", ["benzene"]),
  ],
  "homologous-series": [A("carbon-and-its-compounds/ncert-fig-4-11-ester-formation.webp", "4.11", "Formation of an ester", ["ester", "esterification"])],
  "soaps-vs-detergents": [A("carbon-and-its-compounds/ncert-fig-4-12-micelle.webp", "4.12", "Micelle formation", ["micelle", "soap", "detergent"], true)],
  // metals-and-non-metals
  "extraction-of-metals": [A("metals-and-non-metals/ncert-fig-3-12-electrolytic-refining.webp", "3.12", "Electrolytic refining of copper", ["refining", "electrolytic", "electrolysis", "copper"])],
  "ionic-bond-and-properties": [A("metals-and-non-metals/ncert-fig-3-5-sodium-chloride.webp", "3.5", "Formation of sodium chloride", ["sodium", "chloride", "nacl", "ionic"], true)],
};

const BASE = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
const ncertSrc = (file: string): string => `${BASE}/figures/solutions/ncert-science/${file}`;

/** The figure titles of a concept, for the option label the model reads ("... - diagrams: Human heart; ..."). */
export function figureTitlesFor(conceptKey: string): string[] {
  return (NCERT_FIGURE_ASSETS[conceptKey] ?? []).map((a) => a.title);
}

const wordsOf = (text: string): Set<string> =>
  new Set(String(text || "").toLowerCase().replace(/[^a-z0-9-]+/g, " ").split(" ").filter(Boolean));

function pickAsset(conceptKey: string, ask: string): NcertFigureAsset | null {
  const list = NCERT_FIGURE_ASSETS[conceptKey];
  if (!list || list.length === 0) return null;
  const w = wordsOf(ask);
  const hit = list.find((a) => a.words.some((x) => w.has(x)));
  return hit ?? list.find((a) => a.primary) ?? null;
}

export interface InlineFigure {
  src: string;
  alt: string;
  caption: string;
  source: "ncert" | "notes" | "bank";
}

/** The image to show inline for a tutor reply's `figure` key, or null when there is none (honest fallback). */
export function inlineFigureFor(args: {
  subject: "maths" | "science" | "";
  topicKey: string;
  conceptKey: string;
  /** The student's message that this reply answers (picks "double circulation" over "heart"). */
  ask?: string;
}): InlineFigure | null {
  const visual = resolveConceptVisual({ subject: args.subject, topicKey: args.topicKey, conceptKey: args.conceptKey });
  if (!visual) return null;
  // Ask-matched or primary NCERT file; else the catalogue's own image; else any NCERT file the concept has.
  const asset = pickAsset(args.conceptKey, args.ask ?? "") ?? (visual.body.kind === "image" ? null : (NCERT_FIGURE_ASSETS[args.conceptKey]?.[0] ?? null));
  if (asset) {
    const caption = `NCERT Fig ${asset.fig} · ${asset.title}`;
    return { src: ncertSrc(asset.file), alt: asset.title, caption, source: "ncert" };
  }
  if (visual.body.kind === "image") {
    const caption = studentCaption(visual.body.caption, visual.conceptLabel);
    return { src: visual.body.url, alt: caption, caption, source: visual.body.source };
  }
  return null;
}

/** True when a reply carrying this figure key will show an image (drives the server's "Here's the diagram" wording). */
export function figureHasInlineImage(args: { subject: "maths" | "science" | ""; topicKey: string; conceptKey: string }): boolean {
  return inlineFigureFor(args) !== null;
}
