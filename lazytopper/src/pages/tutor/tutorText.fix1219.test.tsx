// TUTOR-FIX-1219 — three tutor-bubble render defects seen live on 19 Dec 2026:
//   (2) `a *weaker* acid` showed its asterisks;
//   ([FU-TUTOR-INSIDEMATH-LINEBREAK]) a `\\[2pt]` line break counted as an open display formula, so later bullets
//       and bold stayed raw;
//   (3) a sentence put inside a displayed formula ran off the bubble as one unbreakable KaTeX line.
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import "../../components/question/katexEager";
import { TutorText, insideMath, splitItalic, tidyBullets, unwrapProseMath } from "./TutorText";

describe("single-asterisk emphasis", () => {
  it("splits *x* as italic and drops the stars", () => {
    expect(splitItalic("Acetic acid is a *weaker* acid.")).toEqual([
      { text: "Acetic acid is a ", italic: false },
      { text: "weaker", italic: true },
      { text: " acid.", italic: false },
    ]);
  });
  it("never a product, a lone star, a bullet or a star inside maths", () => {
    expect(splitItalic("2*3*4 = 24")).toEqual([{ text: "2*3*4 = 24", italic: false }]);
    expect(splitItalic("a * b * c")).toEqual([{ text: "a * b * c", italic: false }]);
    expect(splitItalic("one * star")).toEqual([{ text: "one * star", italic: false }]);
    expect(splitItalic("(2)*(3)*(4)")).toEqual([{ text: "(2)*(3)*(4)", italic: false }]);
    expect(splitItalic("5*(x)*2")).toEqual([{ text: "5*(x)*2", italic: false }]);
    const m = "Take \\(a *b* c\\) now";
    expect(splitItalic(m)).toEqual([{ text: m, italic: false }]);
  });
  it("renders <em> in the bubble, with bold and bullets still right", () => {
    const { container } = render(<TutorText text={"**Key idea**\n* HCl is a *strong* acid\n* Acetic acid is a *weaker* acid"} />);
    expect(container.querySelector("strong")?.textContent).toBe("Key idea");
    expect([...container.querySelectorAll("em")].map((e) => e.textContent)).toEqual(["strong", "weaker"]);
    expect(container.textContent).not.toContain("*");
    expect(container.textContent).toContain("\u2022 HCl is a strong acid");
  });
});

describe("[FU-TUTOR-INSIDEMATH-LINEBREAK] a LaTeX line break is not a delimiter", () => {
  it("insideMath ignores \\\\[2pt] once the formula has closed", () => {
    const t = "\\[ a = 1 \\\\[2pt] b = 2 \\] then\n* next";
    expect(insideMath(t, t.indexOf("* next"))).toBe(false);
    expect(insideMath(t, t.indexOf("b = 2"))).toBe(true);
  });
  it("bullets and bold after such a formula render, not raw", () => {
    const t = "\\[ x = 2 \\\\[2pt] y = 3 \\]\n* **Check:** put the values back";
    expect(tidyBullets(t)).toContain("\u2022 **Check:**");
    const { container } = render(<TutorText text={t} />);
    expect(container.querySelector("strong")?.textContent).toBe("Check:");
    expect(container.textContent).not.toMatch(/\*\*|^\* /m);
  });
});

describe("a sentence inside a formula is shown as wrapping text", () => {
  const live =
    "\\[\\text{Let AB be the tower of height } 50 \\text{ m, and C be the point on the ground at a distance } x \\text{ from the foot B.}\\]";
  it("rewrites prose-in-maths as text, keeping the real maths inline", () => {
    expect(unwrapProseMath(live)).toBe(
      "Let AB be the tower of height \\(50\\) m, and C be the point on the ground at a distance \\(x\\) from the foot B.",
    );
  });
  it("leaves real formulas and short labels exactly as written", () => {
    for (const t of [
      "\\[\\text{LHS} = \\frac{1+\\sin\\theta}{\\cos\\theta}\\]",
      "\\(h = 50\\,\\text{m}\\)",
      "\\[\\tan 30^\\circ = \\frac{50}{x}\\]",
      "no maths here",
      // review of #2167: \text{} inside \frac / \sqrt arguments, units with powers, and "=" chains stay maths
      String.raw`\[\tan 30^\circ = \frac{\text{height of the tower}}{\text{distance from the foot}}\]`,
      String.raw`\[\text{Molarity} = \frac{\text{moles of solute}}{\text{volume of solution in L}}\]`,
      String.raw`\[M = \frac{0.5 \text{ mol}}{0.25 \text{ L}} = 2 \text{ mol L}^{-1}\]`,
      String.raw`\[\text{Area of shaded region} = \text{area of circle} - \text{area of square} = 154 - 98 = 56 \text{ cm}^2\]`,
      String.raw`\[\begin{aligned} \text{LHS} &= \sin^2\theta + \cos^2\theta \\ &= 1 = \text{RHS} \end{aligned}\]`,
      String.raw`\[\sqrt{\text{sum of the squares of the two sides}}\]`,
    ]) {
      expect(unwrapProseMath(t)).toBe(t);
    }
  });
  it("in the bubble the sentence is plain text, not one KaTeX display block", () => {
    const { container } = render(<TutorText text={live} />);
    expect(container.querySelector(".katex-display")).toBeNull();
    expect(container.textContent).toContain("Let AB be the tower of height");
    expect(container.textContent).toContain("from the foot B.");
  });
});
