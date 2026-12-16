import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import "../../components/question/katexEager";
import { TutorText, unnestMath } from "./TutorText";

afterEach(cleanup);

describe("TUTOR-MATH-NEST-1 - a formula wrapped twice still renders", () => {
  it.each([
    "Y is \\(\\[\\text{R}_X : \\text{R}_Y = 1 : 2\\]\\).", // the live reply
    "Y is \\[\\(R_X = 2\\)\\].",
    "Y is \\[$R_X = 2$\\].",
    "Y is $\\[R_X = 2\\]$.",
    "Y is $$\\[R_X = 2\\]$$.",
    "Y is $\\(R_X = 2\\)$.",
    "so \\[a \\(R_X\\) = 2\\] and \\(b = 3\\)",
  ])("%s", (text) => {
    const { container } = render(<TutorText text={text} />);
    expect(container.querySelectorAll(".katex").length).toBeGreaterThan(0);
    expect(container.querySelector(".katex-error")).toBeNull();
    expect(container.textContent).not.toMatch(/\\[([]|\$/);
  });

  it("leaves ordinary, separate and unbalanced text exactly as written", () => {
    for (const t of ["It costs $5 and $6", "\\(a\\) and \\[b\\]", "open \\(a and \\(b\\)", "\\(a\\]", "\\[x \\\\[2pt] y\\]", "I paid $5 for \\(x = 2\\)", "\\[x = 2 \\text{ since \\(x^2 > 0\\)}\\]", "$x$ \\(+\\) $y$"])
      expect(unnestMath(t)).toBe(t);
    const t0 = performance.now();
    unnestMath("\\( $ ".repeat(20000));
    expect(performance.now() - t0).toBeLessThan(500);
  });
});
