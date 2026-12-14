import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
vi.mock("../question/MathText", () => ({ MathText: ({ text }: { text: string }) => <span>{text}</span> }));
import TutorDrawing, { DRAWING_FAILED_COPY } from "./TutorDrawing";

describe("TutorDrawing (TUTOR-VISUAL-1 V6)", () => {
  it("draws an SVG with the computed facts", () => {
    render(<TutorDrawing spec={{ kind: "graph", fns: [{ type: "linear", m: 2, c: -4 }] }} />);
    expect(screen.getByTestId("tutor-drawing").querySelector("svg")).toBeTruthy();
    expect(screen.getByText(/cuts the x-axis at x = 2/)).toBeTruthy();
  });
  it("an unbuildable spec shows nothing drawn and says so", () => {
    render(<TutorDrawing spec={{ kind: "graph", fns: [] }} />);
    expect(screen.getByTestId("tutor-drawing-failed").textContent).toBe(DRAWING_FAILED_COPY);
  });
});
