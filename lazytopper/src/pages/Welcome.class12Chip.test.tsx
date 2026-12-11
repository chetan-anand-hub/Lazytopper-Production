import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import Welcome from "./Welcome";

/** C12 S2 (owner approval 11 Dec 2026: "Welcome.tsx: the Class 12 chip/link only"). */
afterEach(() => cleanup());

describe("C12 S2 · the landing's Class 12 chip", () => {
  it("is a plain link to /class-12; Class 10 stays the selected tab and Class 11 a disabled 'soon' tab", () => {
    const { container } = render(
      <MemoryRouter>
        <Welcome />
      </MemoryRouter>,
    );
    const chip = screen.getByTestId("landing-class12-chip");
    expect(chip.tagName).toBe("A");
    expect(chip.getAttribute("href")).toBe("/class-12");
    expect(chip.textContent?.trim()).toBe("Class 12");
    // Plain navigation, not a tab: no role / aria-selected, and an accessible name that says where it goes.
    expect(chip.hasAttribute("role")).toBe(false);
    expect(chip.hasAttribute("aria-selected")).toBe(false);
    expect(chip.getAttribute("aria-label")).toBe("Class 12 (opens Class 12 section)");
    // The link sits OUTSIDE the tablist (a tablist holds tabs only); the two Class 10 / 11 tabs keep their semantics.
    expect(chip.closest("[role=tablist]")).toBeNull();
    const tablist = container.querySelector(".lt-landing-cls [role=tablist]")!;
    expect(tablist.getAttribute("aria-label")).toBe("Class");
    expect([...tablist.children].every((c) => c.getAttribute("role") === "tab")).toBe(true);
    const tabs = [...container.querySelectorAll(".lt-landing-cls [role=tab]")];
    expect(tabs.map((t) => [t.tagName, t.textContent?.trim(), t.getAttribute("aria-selected"), t.hasAttribute("disabled")])).toEqual([
      ["BUTTON", "Class 10", "true", false],
      ["BUTTON", "Class 11 · soon", "false", true],
    ]);
  });
});
