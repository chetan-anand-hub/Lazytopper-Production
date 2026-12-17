import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import "../../components/question/katexEager";
import { TutorText, tidyFormulaBreaks } from "./TutorText";

/** TUTOR-FORMULA-BREAKS-1 (owner, 17 Dec 2026): no empty line after a displayed formula in a tutor reply. */
describe("tidyFormulaBreaks", () => {
  it("drops the newlines that touch a displayed formula, one or many, and between two formulas", () => {
    expect(tidyFormulaBreaks("Formula:\n\\[S_n\\]\nSubstituting:\n\n\\[360\\]\n\n\\[90\\]\n")).toBe(
      "Formula:\\[S_n\\]Substituting:\\[360\\]\\[90\\]",
    );
  });
  it("leaves paragraphs, lists, inline maths and unpaired delimiters exactly as written", () => {
    for (const t of ["One.\n\nTwo.", "\u2022 a\n\u2022 b", "So \\(x\\)\n\nNext", "open \\[ x\n\nnever closed", "x \\]\n\ny", "a\\\\[2pt]\n\nb"]) {
      expect(tidyFormulaBreaks(t)).toBe(t);
    }
  });
  it("a LaTeX line break with spacing inside a formula is not taken for a delimiter", () => {
    const f = "\\[\\begin{aligned}a&=1\\\\[2pt]\nb&=2\\end{aligned}\\]";
    expect(tidyFormulaBreaks(`x\n${f}\ny`)).toBe(`x${f}y`);
  });
  it("a bullet right after a formula still shows as a bullet, and no text piece starts with a newline", () => {
    const { container } = render(<TutorText text={"Given:\n\\[a = 8\\]\n* First term\n**Step 2:** go"} />);
    expect(container.querySelectorAll(".katex-display")).toHaveLength(1);
    expect(container.textContent).toContain("\u2022 First term\nStep 2:");
    const after = container.querySelector(".katex-display")!.parentElement!.nextSibling!;
    expect(after.textContent!.startsWith("\n")).toBe(false);
  });
});
