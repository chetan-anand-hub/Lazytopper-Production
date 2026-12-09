// TS-DIFF-2 - the setup-screen chip: the pinned series paper's label from the REAL JSON; nothing for null (fresh draw / focus set /
// unpinned paper), an unknown key, or under the kill switch.
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import SeriesDifficultyChip from "./SeriesDifficultyChip";
import { DIFFICULTY_EXPLAINER, type PaperDifficultyMap } from "../../lib/testSeries/paperDifficulty";
import difficultyJson from "../../lib/testSeries/paperDifficulty.json";

const MAP = difficultyJson as unknown as PaperDifficultyMap;
const settle = () => act(async () => {
  await new Promise((r) => setTimeout(r, 20));
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("TS-DIFF-2 SeriesDifficultyChip", () => {
  it.each(["TS-CT-M01", "TS-CT-M11-3", "TS-CT-S04-5", "TS-FM-M1", "TS-FM-S25"])("%s: shows the JSON label + the explainer", async (key) => {
    render(<SeriesDifficultyChip paperKey={key} />);
    const chip = await screen.findByTestId("series-diff-chip");
    expect(chip.getAttribute("data-label")).toBe(MAP[key].label);
    expect(chip.textContent).toBe(`${MAP[key].label} paper`);
    expect(chip.getAttribute("title")).toBe(DIFFICULTY_EXPLAINER);
  });

  it("null key, unknown key (a focus set), kill switch: nothing", async () => {
    render(<SeriesDifficultyChip paperKey={null} />);
    render(<SeriesDifficultyChip paperKey="TS-FS-M-LA-1" />);
    await settle();
    expect(screen.queryByTestId("series-diff-chip")).toBeNull();
    cleanup();
    vi.stubEnv("VITE_TS_DIFFICULTY_DISABLED", "1");
    render(<SeriesDifficultyChip paperKey="TS-FM-M1" />);
    await settle();
    expect(screen.queryByTestId("series-diff-chip")).toBeNull();
  });
});
