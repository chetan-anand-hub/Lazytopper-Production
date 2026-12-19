/**
 * TS-DIFF-2 (owner, 9 Dec 2026: "Test Series papers everywhere") — the relative Easier / Standard / Harder labels and the
 * "All / Easier / Standard / Harder" filter on every way into the Test Series, in a REAL browser at 360x740 and 1280x800,
 * against the production build:
 *   - the Practice hub's Test Series chooser (the way a Board Pass student reaches it): chapter tiles + filter, full-length tiles + filter
 *   - /test-series: the chapter Paper list carries its labels and has its own filter
 * Each check also asserts the dialog / page does not overflow sideways (a label must never push a tile out of its row) and that every
 * label fits inside its tile. Labels come from the committed paperDifficulty.json (a lazy chunk fetched after the dialog opens).
 */
import { expect, test } from "./support/fixtures";

const LABELS = ["Easier", "Standard", "Harder"];

test.describe("TS-DIFF-2 difficulty labels", () => {
  test("Practice hub chooser: chapter + full-length tiles labelled, both filters work, nothing overflows", async ({ page, pageErrors }) => {
    await page.goto("/practice-hub");
    await page.waitForLoadState("networkidle");
    // The hub is prerendered: a tap that lands before hydration does nothing, as on a slow phone - tap again until it opens.
    const dialog = page.getByTestId("ts-chooser");
    await expect(async () => {
      if (!(await dialog.isVisible())) await page.locator("main").getByRole("button", { name: /^Test Series/ }).first().click();
      await expect(dialog).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });

    // Chapter tab (default): the filter, five labelled paper tiles, the explainer.
    await expect(page.getByTestId("ts-ch-diff-filter")).toBeVisible();
    const paperTiles = page.getByTestId("ts-papers").getByRole("button");
    await expect(paperTiles).toHaveCount(5);
    const chapterLabels = await page.getByTestId("ts-papers").getByTestId("ts-tile-diff").allTextContents();
    expect(chapterLabels).toHaveLength(5);
    for (const l of chapterLabels) expect(LABELS).toContain(l);
    await expect(page.getByTestId("ts-diff-note")).toBeVisible();

    // Filter to the first paper's own label: only matching tiles remain, each carrying that label.
    const first = chapterLabels[0];
    await page.getByTestId(`ts-ch-diff-${first}`).click();
    const shown = await page.getByTestId("ts-papers").getByTestId("ts-tile-diff").allTextContents();
    expect(shown.length).toBe(chapterLabels.filter((l) => l === first).length);
    expect(new Set(shown)).toEqual(new Set([first]));
    await page.getByTestId("ts-ch-diff-all").click();
    await expect(paperTiles).toHaveCount(5);

    // Full-length tab: every tile labelled; the filter narrows to one label.
    await page.getByTestId("ts-tab-full").click();
    await expect(page.getByTestId("ts-full-diff-filter")).toBeVisible();
    const fullLabels = await page.getByTestId("ts-fulls").getByTestId("ts-tile-diff").allTextContents();
    expect(fullLabels.length).toBe(25);
    await page.getByTestId("ts-full-diff-Harder").click();
    const harder = await page.getByTestId("ts-fulls").getByTestId("ts-tile-diff").allTextContents();
    expect(harder.length).toBe(fullLabels.filter((l) => l === "Harder").length);
    expect(new Set(harder)).toEqual(new Set(["Harder"]));
    await page.getByTestId("ts-full-diff-all").click();

    // Layout: no sideways overflow anywhere; every label's box sits inside its tile; "Standard" is not truncated.
    const geo = await page.evaluate(() => {
      const bad: string[] = [];
      for (const d of Array.from(document.querySelectorAll<HTMLElement>("[data-testid='ts-tile-diff']"))) {
        const tile = d.closest("button")!.getBoundingClientRect();
        const r = d.getBoundingClientRect();
        if (r.left < tile.left - 0.5 || r.right > tile.right + 0.5) bad.push(`${d.textContent} spills its tile`);
        if (d.scrollWidth > d.clientWidth + 1) bad.push(`${d.textContent} is truncated`);
      }
      const pop = document.querySelector<HTMLElement>(".lt-tsc-pop")!;
      return { bad, docOver: document.scrollingElement!.scrollWidth - window.innerWidth, popOver: pop.scrollWidth - pop.clientWidth };
    });
    expect(geo.bad).toEqual([]);
    expect(geo.docOver).toBeLessThanOrEqual(0);
    expect(geo.popOver).toBeLessThanOrEqual(0);
    expect(pageErrors.errors).toEqual([]);
  });

  test("/test-series picker: chapter papers carry labels and have the difficulty filter", async ({ page, pageErrors }) => {
    await page.goto("/test-series");
    await page.waitForLoadState("networkidle");
    // /test-series is prerendered: its static copy of the picker is shown until the live one mounts. Act on the live one only.
    const filter = page.getByTestId("ts-pick-ch-diff-filter");
    await expect(filter).toHaveCount(1, { timeout: 15_000 });
    await filter.scrollIntoViewIfNeeded();
    await expect(filter).toBeVisible();
    // C12-PICKER-PARITY-1: /test-series uses the chooser's paper tiles (number, state line, difficulty badge), not a select.
    const tiles = page.locator("[data-testid^='ts-pick-paper-']");
    await expect(tiles).toHaveCount(5);
    const labels = await tiles.locator(".lt-tsc-tile__d").allTextContents();
    expect(labels).toHaveLength(5);
    for (const l of labels) expect(l).toMatch(/^(Easier|Standard|Harder)$/);
    const label = labels[0];
    await page.getByTestId(`ts-pick-ch-diff-${label}`).click();
    await expect(tiles).toHaveCount(labels.filter((l) => l === label).length);
    for (const l of await tiles.locator(".lt-tsc-tile__d").allTextContents()) expect(l).toBe(label);
    const over = await page.evaluate(() => document.scrollingElement!.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
    expect(pageErrors.errors).toEqual([]);
  });
});
