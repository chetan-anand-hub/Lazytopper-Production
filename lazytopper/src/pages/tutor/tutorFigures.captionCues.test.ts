// TUTOR-FIX-1219b (live 19 Dec): "why does one test tube collect double the gas" found no figure, though NCERT Fig 1.6
// (electrolysis of water) is the chapter's catalogued figure. Each figure's own caption words now ride as matcher cues.
import { describe, expect, it } from "vitest";
import { captionCues, renderableFiguresForTopic } from "./tutorFigures";

describe("caption cues", () => {
  it("the electrolysis figure's caption words reach the wire cues of its concept", () => {
    const opts = renderableFiguresForTopic({ subject: "science", topicKey: "chemical-reactions-and-equations" });
    const types = opts.find((o) => o.key === "types-of-reactions");
    // separate from `cues`, so the server holds caption matches to the strong bar
    expect(types?.captionCues).toEqual(expect.arrayContaining(["electrolysis", "water"]));
    expect(types?.cues ?? []).not.toContain("electrolysis");
    // the caption text itself never goes on the wire
    expect(opts.every((o) => !("captionText" in o))).toBe(true);
  });
  it("only content words: no NCERT / fig / stop words, no numbers or symbols", () => {
    expect(captionCues("NCERT Fig 1.6 — electrolysis of water, NCERT's worked decomposition example (H₂:O₂ = 2:1).")).toEqual([
      "electrolysis",
      "water",
      "decomposition",
    ]);
    expect(captionCues(undefined)).toEqual([]);
    // review of #2169: filler never becomes a cue
    expect(captionCues("It needs the whole half of the exact chapter itself, rising toward the inset view.")).toEqual([]);
  });
});
