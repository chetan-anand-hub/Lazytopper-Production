/**
 * TS-TILE-OPEN-1 (owner, 20 Dec 2026): in the tiles layout a leaf tile OPENS its test (a real link to the same href the Start link
 * uses), a one-paper chapter / one-set theme row opens it too, and a multi-paper row still only selects.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import TestSeriesPaperPicker from "./TestSeriesPaperPicker";
import { seriesChapterTests, seriesFullMocks, seriesMockRounds } from "../../lib/testSeries/testSeries";
import { focusSetCount, focusSets } from "../../lib/testSeries/focusSets";

afterEach(() => {
  cleanup();
  window.sessionStorage.clear();
});

function mount(chapters = seriesChapterTests(), withFocus = false) {
  render(
    <MemoryRouter>
      <TestSeriesPaperPicker
        layout="tiles"
        chapters={chapters}
        mocks={seriesFullMocks()}
        rounds={seriesMockRounds()}
        progress={null}
        mocksPerSubject={25}
        {...(withFocus ? { focusSets: focusSets(), focusProgress: null, focusCount: focusSetCount() } : {})}
      />
    </MemoryRouter>,
  );
}

describe("TS-TILE-OPEN-1 tiles open the test", () => {
  it("a Class 10 full-length tile is a link to fullMockSeriesHref, and Start is unchanged", () => {
    mount();
    fireEvent.click(screen.getByTestId("ts-pick-type-full"));
    const m = seriesFullMocks().find((x) => x.subject === "Maths" && x.n === 2)!;
    const tile = screen.getByTestId("ts-pick-mock-2");
    expect(tile.tagName).toBe("A");
    expect(tile.getAttribute("href")).toBe(m.href);
    expect(tile.getAttribute("aria-label")).toContain("opens the test");
    expect(screen.getByTestId("ts-start").getAttribute("href")).toBe(seriesFullMocks().find((x) => x.subject === "Maths" && x.n === 1)!.href);
  });

  it("clicking a tile writes the remembered pick with the TILE's own value", () => {
    mount();
    fireEvent.click(screen.getByTestId("ts-pick-type-full"));
    fireEvent.click(screen.getByTestId("ts-pick-mock-3"));
    const stored = Object.values(window.sessionStorage).join("");
    expect(stored).toContain('"fullN":3');
    expect(stored).toContain('"back":true');
  });

  it("a multi-paper chapter row still selects (button); its paper tiles are links", () => {
    mount();
    const g = seriesChapterTests().filter((c) => c.subject === "Maths" && c.paper === 1)[1];
    const row = screen.getByTestId(`ts-pick-chapter-${g.baseCode}`);
    expect(row.tagName).toBe("BUTTON");
    fireEvent.click(row);
    expect(row.getAttribute("aria-pressed")).toBe("true");
    const p2 = seriesChapterTests().find((c) => c.topicKey === g.topicKey && c.paper === 2)!;
    expect(screen.getByTestId("ts-pick-paper-2").getAttribute("href")).toBe(p2.href);
  });

  it("a one-paper chapter row is a link that opens its only paper", () => {
    const chapters = seriesChapterTests().filter((c) => c.subject === "Maths" && c.paper === 1);
    mount(chapters);
    const c = chapters[1];
    const row = screen.getByTestId(`ts-pick-chapter-${c.baseCode}`);
    expect(row.tagName).toBe("A");
    expect(row.getAttribute("href")).toBe(c.href);
  });

  it("focus set tiles are links to the set's URL", () => {
    mount(seriesChapterTests(), true);
    fireEvent.click(screen.getByTestId("ts-pick-type-focus"));
    const tile = screen.getByTestId("ts-pick-focus-set-3");
    expect(tile.tagName).toBe("A");
    expect(tile.getAttribute("href")).toBe("/full-mock/10/Maths?focus=FS-M-LA-3");
  });
});
