// TUTOR-FIX-1219 — what the tutor prompt SAYS for four live defects of 19 Dec 2026:
//   (6) "You lost 7 marks: 0.5 concept gap, 2.5 careless, 2.5 exam technique" (= 5.5): the split the model gets is now
//       one line whose parts are summed in code, with the not-attempted part named;
//   (3) prose inside a displayed formula; (5) invented mark splits; (8) a practice promise with no button;
//   (4) "here is the diagram" with nothing drawn.
import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { buildTutorSystemPrompt } = require("../../../server/prompts/tutorSystemPrompt.cjs");

const build = (chapter: Record<string, unknown>, subject = "maths") =>
  buildTutorSystemPrompt({
    topicLabel: "Trigonometry",
    subject,
    brief: { hasData: true, windowLabel: "last 30 days", chapter: { name: "Trigonometry", ...chapter } },
  }) as string;

describe("(6) the whole split adds up, in the data", () => {
  it("live case: 7 lost = 0.5 + 2.5 + 2.5 + 1.5 unrecorded — every part, and the total, in one line", () => {
    const p = build({ marksLost: 7, byGroup: { knowledge: 0.5, careless: 2.5, examTechnique: 2.5, unrecorded: 1.5 }, topGroup: "careless" });
    expect(p).toContain(
      "- The WHOLE split, every part (together exactly 7 marks): knowledge gap 0.5, careless slips 2.5, exam technique 2.5, no mistake type recorded 1.5. " +
        "When you tell the student how their marks split, name EVERY part of this line, so the parts add up to the total you say — never only some of them.",
    );
  });
  it("not-attempted marks are named (never called blank: revealed answers share the bucket), and the total says how much was attempted", () => {
    const p = build({ marksLost: 7, byGroup: { knowledge: 0.5, careless: 2.5, examTechnique: 2.5, notAttempted: 3 } });
    expect(p).toContain("(together exactly 8.5 marks lost in this chapter in all (7 on questions attempted, 1.5 not attempted))");
    expect(p).toContain(", not attempted 3.");
    expect(p).not.toContain("left blank");
  });
  it("an all-unrecorded chapter gets no split line (its own do-not-attribute line stands)", () => {
    const p = build({ marksLost: 4, byGroup: { unrecorded: 4 } });
    expect(p).not.toContain("The WHOLE split");
    expect(p).toContain("NOT recorded for any of the 4 marks");
  });
});

describe("prompt lines (owner-approved 19 Dec)", () => {
  const p = build({}, "science");
  it("(3) sentences never inside maths delimiters", () => {
    expect(p).toContain("- Sentences are never put inside maths delimiters: words stay in the open prose and only the maths goes inside");
  });
  it("(5) no invented mark value or split; chemistry equation marking per CBSE", () => {
    expect(p).toContain("- Never state how many marks a question carries or how its marks split");
    expect(p).toContain("unless those marks come from the question given to you in this chat (its own marks and marking steps).");
    expect(p).toContain("the balanced equation earns ½ mark and the state symbols / conditions earn ½ mark.");
  });
  it("(8) any mention of practice carries the practice tag", () => {
    expect(p).toContain("- ★ A reply that mentions practice questions or a practice set in ANY way");
    expect(p).toContain("Never mention practice without the tag.");
  });
  it("(4) 'show the diagram' is a draw ask, and no diagram is claimed without the spec", () => {
    const m = buildTutorSystemPrompt({ topicLabel: "Some Applications of Trigonometry", subject: "maths", drawKinds: ["heights"] }) as string;
    expect(m).toContain('show a graph / figure / diagram of something below ("show the diagram" too)');
    expect(m).toContain('Never write "here is the diagram" (or that a drawing is shown) unless THIS reply contains the spec.');
    // owner ruling 19 Dec 08:38: figures wherever the concept needs one, asked or not
    expect(m).toContain("★ Do the same WITHOUT being asked when the explanation is about something a figure makes clear");
  });
});
