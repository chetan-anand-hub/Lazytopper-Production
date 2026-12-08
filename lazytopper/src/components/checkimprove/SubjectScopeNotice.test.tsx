// SUBJECT-SCOPE-1 — the Answer Checker's notice for questions from another subject.
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import SubjectScopeNotice, { scopeSplit } from "./SubjectScopeNotice";

afterEach(cleanup);
const q = (n: number, out?: boolean, otherSubject?: string) => ({ questionNumber: n, ...(out ? { outOfScope: true } : {}), ...(otherSubject ? { otherSubject } : {}) });

describe("scopeSplit", () => {
  it("all out → grade nothing; mixed → not all; none / empty → nothing out", () => {
    expect(scopeSplit([q(1, true, "History")]).allOutOfScope).toBe(true);
    expect(scopeSplit([q(1), q(2, true)]).allOutOfScope).toBe(false);
    expect(scopeSplit([q(1), q(2, true)]).outOfScope.map((x) => x.questionNumber)).toEqual([2]);
    expect(scopeSplit([q(1)])).toEqual({ outOfScope: [], allOutOfScope: false });
    expect(scopeSplit([])).toEqual({ outOfScope: [], allOutOfScope: false });
    expect(scopeSplit(null)).toEqual({ outOfScope: [], allOutOfScope: false });
  });
});

describe("SubjectScopeNotice", () => {
  it("one History question → the owner's message (a status), nothing else claimed", () => {
    render(<SubjectScopeNotice questions={[q(1, true, "History")]} />);
    const n = screen.getByTestId("ci-out-of-scope");
    expect(n.getAttribute("role")).toBe("status");
    expect(n.textContent).toBe("LazyTopper checks Class 10 Maths and Science answers for now — this looks like a History question.Nothing was marked.");
  });
  it("a whole paper of one other subject names it; of mixed other subjects names none", () => {
    render(<SubjectScopeNotice questions={[q(1, true, "Geography"), q(2, true, "Geography")]} />);
    expect(screen.getByTestId("ci-out-of-scope").textContent).toContain("these look like Geography questions.");
    cleanup();
    render(<SubjectScopeNotice questions={[q(1, true, "Geography"), q(2, true, "English")]} />);
    expect(screen.getByTestId("ci-out-of-scope").textContent).toContain("these questions look like they are from other subjects.");
  });
  it("a mixed paper lists its other-subject questions; an in-scope read renders nothing", () => {
    render(<SubjectScopeNotice questions={[q(1), q(2, true, "History"), q(3), q(4, true)]} />);
    expect(screen.getByTestId("ci-out-of-scope-rows").textContent).toBe("Q2, Q4: Not checked — outside Maths and Science. Only the Maths and Science answers will be marked.");
    expect(screen.queryByTestId("ci-out-of-scope")).toBeNull();
    cleanup();
    const { container } = render(<SubjectScopeNotice questions={[q(1), q(2)]} />);
    expect(container.innerHTML).toBe("");
  });
  it("CLAUDE.md §7: class-based styling, no inline style; long names wrap (360 px)", () => {
    const { container } = render(<SubjectScopeNotice questions={[q(1, true, "History")]} />);
    expect(container.querySelector("[style]")).toBeNull();
    expect(container.querySelector("style")?.textContent).toContain("overflow-wrap:anywhere");
  });
});
