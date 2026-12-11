import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import Welcome from "./Welcome";

/** C12 S2 (owner approval 11 Dec 2026: "Welcome.tsx: the Class 12 chip/link only"). */
afterEach(() => cleanup());

describe("C12 S2 · the landing's Class 12 chip", () => {
  it("is a link to /class-12; Class 10 stays selected and Class 11 stays a disabled 'soon' chip", () => {
    const { container } = render(
      <MemoryRouter>
        <Welcome />
      </MemoryRouter>,
    );
    const chip = screen.getByTestId("landing-class12-chip");
    expect(chip.tagName).toBe("A");
    expect(chip.getAttribute("href")).toBe("/class-12");
    expect(chip.textContent?.trim()).toBe("Class 12");
    const tabs = [...container.querySelectorAll(".lt-landing-cls [role=tab]")];
    expect(tabs.map((t) => [t.tagName, t.textContent?.trim(), t.getAttribute("aria-selected"), t.hasAttribute("disabled")])).toEqual([
      ["BUTTON", "Class 10", "true", false],
      ["BUTTON", "Class 11 · soon", "false", true],
      ["A", "Class 12", "false", false],
    ]);
  });
});
