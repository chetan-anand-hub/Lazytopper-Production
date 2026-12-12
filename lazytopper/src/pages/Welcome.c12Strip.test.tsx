import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import Welcome from "./Welcome";

/** C12-ANNOUNCE-1 (owner rulings 13 Dec 2026, 02:07-02:15): the landing's Class 12 Maths Test Series strip. */
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function renderWelcome() {
  return render(
    <MemoryRouter>
      <Welcome />
    </MemoryRouter>,
  );
}

describe("C12-ANNOUNCE-1 · the landing's Class 12 strip", () => {
  it("sales on: one full-width link to /class-12/pricing, exactly the owner's words, above the hero h1, no price", () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    const { container } = renderWelcome();
    const strip = screen.getByTestId("landing-c12-strip");
    expect(strip.tagName).toBe("A");
    expect(strip.getAttribute("href")).toBe("/class-12/pricing");
    expect(strip.querySelector("span")?.textContent?.replace(/\s+/g, " ").trim()).toBe(
      "New · Class 12 Maths Test Series — Standard (041) & Applied (241)",
    );
    expect(strip.lastElementChild?.textContent).toBe("→");
    expect(strip.textContent).not.toMatch(/₹|GST/);
    const h1 = container.querySelector(".lt-landing-hero h1")!;
    expect(strip.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // the Class 12 chip stays
    expect(screen.getByTestId("landing-class12-chip").getAttribute("href")).toBe("/class-12");
  });

  it("sales off (the default): no strip", () => {
    vi.stubEnv("VITE_TS_C12_ENABLED", "");
    renderWelcome();
    expect(screen.queryByTestId("landing-c12-strip")).toBeNull();
  });

  it("entry-chunk diet: Welcome imports only the import-free flag module from Class 12 code, and nothing new from pricing", () => {
    const src = readFileSync(resolve(__dirname, "Welcome.tsx"), "utf8");
    const imports = src.split("\n").filter((l) => /^import /.test(l));
    expect(imports.filter((l) => /testSeriesC12|classes\/class12/.test(l))).toEqual([
      'import { c12TestSeriesEnabled } from "../lib/testSeriesC12/c12Flag";',
    ]);
    const flag = readFileSync(resolve(__dirname, "../lib/testSeriesC12/c12Flag.ts"), "utf8");
    expect(flag).not.toMatch(/^import /m);
  });
});
