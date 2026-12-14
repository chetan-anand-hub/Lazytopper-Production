// A Progress row is a CHAPTER. Without a named weakest concept the tutor opens on the chapter, never on "Circles (Circles)".
import { describe, expect, it } from "vitest";
import type { TutorBrief } from "../../ai/tutorClient";
import { tutorPathForConcept } from "../../components/meProgress/fixModel";
import { composeProgressChapterOpener } from "./progressArrival";

const ctx = { source: "me", returnTo: "/me" } as const;
const brief = (chapter: TutorBrief["chapter"]) => ({ hasData: true, topic: {}, mistakes: {}, windowLabel: "last 30 days", chapter }) as TutorBrief;

describe("Progress -> tutor path", () => {
  it("a chapter row with no named concept sends scope=chapter and NO concept (Maths + Science)", () => {
    for (const [paper, slug] of [["Maths", "circles"], ["Science", "life-processes"]] as const) {
      const href = tutorPathForConcept(paper, { slug, label: "Chapter", concepts: [] }, ctx) ?? "";
      const q = new URLSearchParams(href.split("?")[1]);
      expect(q.get("concept")).toBeNull();
      expect(q.get("scope")).toBe("chapter");
      expect(q.get("source")).toBe("me");
      expect(href).toContain(`/tutor/10/${paper}/${slug}`);
    }
  });
  it("a chapter row with a real weakest concept passes that concept, not the chapter name", () => {
    const href = tutorPathForConcept("Maths", { slug: "circles", label: "Circles", concepts: ["Tangent from an external point"] }, ctx) ?? "";
    const q = new URLSearchParams(href.split("?")[1]);
    expect(q.get("concept")).toBe("Tangent from an external point");
    expect(q.get("scope")).toBeNull();
  });
});

describe("chapter opener from the brief", () => {
  it("names the chapter once, the open concept-gap marks and the last mistake - numbers from the brief", () => {
    const o = composeProgressChapterOpener(
      brief({ marksLost: 5, byGroup: { knowledge: 2 }, recent: [{ id: "Q25", marksLost: 2, surface: "full-mock", date: ["2026", "12", "10"].join("-") }] }),
      "Circles",
    );
    expect(o.text).toBe("You opened Circles from Progress. You have 2 marks open as a concept gap here; your last mistake was Full Mock Q25 (10 Dec). Want to go through it?");
    expect(o.text).not.toContain("Circles (Circles)");
  });
  it("Science chapter, no concept gap left", () => {
    const o = composeProgressChapterOpener(brief({ marksLost: 3, byGroup: { knowledge: 0, careless: 3 } }), "Life Processes");
    expect(o.text).toContain("None of the marks lost here are a concept gap");
    expect(o.text).not.toContain("last mistake");
  });
  it("honest fallback only when the brief lacks the chapter", () => {
    expect(composeProgressChapterOpener(null, "Circles").text).toContain("can't see your record for this chapter");
    expect(composeProgressChapterOpener(brief(undefined), "Circles").text).toContain("can't see your record for this chapter");
  });
});
