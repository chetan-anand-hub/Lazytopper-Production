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
import { figureHasInlineImage, figureTitlesFor } from "./tutorFigureAssets";

/** A figure option on the wire: `hasImage` = the reply will render the figure INLINE (TUTOR-INLINE-FIG-1),
 *  so the server words that reply "Here's the NCERT diagram" rather than pointing at a panel. */
export type TutorFigureWireOption = CatalogueFigureOption & { hasImage: boolean };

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
      return {
        ...f,
        label: titles.length ? `${f.label} \u2014 diagrams: ${titles.join("; ")}` : f.label,
        hasImage: figureHasInlineImage({ subject: args.subject, topicKey: args.topicKey, conceptKey: f.key }),
      };
    });
}
