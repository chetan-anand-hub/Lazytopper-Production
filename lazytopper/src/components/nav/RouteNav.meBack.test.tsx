/** ME-PROGRESS-4 - the ONE back rule on the page-level row: a page opened from Progress shows a single "← Progress" to the section left. */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import RouteNav from "./RouteNav";

afterEach(() => cleanup());

const ME = "source=me&returnTo=%2Fme%23me-easy-marks";

describe("RouteNav from Progress", () => {
  it.each([
    ["Quick Practice", `/practice/10/Maths?${ME}`],
    ["Worksheets", `/practice/worksheets?${ME}`],
    ["Topic Hub", `/topic-hub/real-numbers?${ME}`],
  ])("%s: ONE back, '← Progress', to /me at the section, no Home, no '/practice-hub' Back", async (_n, url) => {
    render(
      <MemoryRouter initialEntries={[url]}>
        <RouteNav />
      </MemoryRouter>,
    );
    const back = await screen.findByTestId("route-nav-back");
    expect(back.textContent).toContain("Progress");
    expect(back.getAttribute("href")).toBe("/me#me-easy-marks");
    expect(screen.getAllByTestId("route-nav-back")).toHaveLength(1);
    expect(screen.queryByTestId("route-nav-home")).toBeNull();
    expect(document.body.innerHTML).not.toContain("/practice-hub");
  });

  it("without source=me the page keeps its own parent back", async () => {
    render(
      <MemoryRouter initialEntries={["/packs?returnTo=%2Fme"]}>
        <RouteNav />
      </MemoryRouter>,
    );
    expect((await screen.findByTestId("route-nav-back")).getAttribute("href")).toBe("/pricing");
  });
});
