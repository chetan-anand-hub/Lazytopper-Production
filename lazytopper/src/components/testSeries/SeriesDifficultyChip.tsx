/**
 * TS-DIFF-2 (owner, 9 Dec 2026: "Test Series papers everywhere") - the paper's relative "Easier / Standard / Harder" label as one chip
 * in the setup screen's facts row (Chapter Test / Full Mock), on a PINNED Test Series paper only.
 *
 * The caller passes the series key of the paper actually on screen (`TS-CT-M01-3` / `TS-FM-S7`), or null - a fresh draw, a focus set,
 * a paper the pin kill switch replaced with a seeded draw - and then nothing renders: a label describes one pinned paper, never a draw.
 * The labels (paperDifficulty.json) load lazily after mount; until then, under VITE_TS_DIFFICULTY_DISABLED, or on a failed load,
 * nothing renders (no reserved box: the chip joins the end of a wrapping row, so nothing above or below it moves).
 */
import { useEffect, useState } from "react";
import { DIFFICULTY_EXPLAINER, loadPaperDifficulty, tsDifficultyDisabled, type PaperDifficultyLabel } from "../../lib/testSeries/paperDifficulty";
import "./seriesDifficultyChip.css";

export default function SeriesDifficultyChip({ paperKey }: { paperKey: string | null }) {
  const [label, setLabel] = useState<PaperDifficultyLabel | null>(null);
  useEffect(() => {
    setLabel(null);
    if (!paperKey || tsDifficultyDisabled()) return undefined;
    let live = true;
    void loadPaperDifficulty().then((m) => {
      if (live) setLabel(m?.[paperKey]?.label ?? null);
    });
    return () => {
      live = false;
    };
  }, [paperKey]);
  if (!label) return null;
  return (
    <span
      className={`lt-ct__chip lt-ts-setup-diff lt-ts-setup-diff--${label.toLowerCase()}`}
      title={DIFFICULTY_EXPLAINER}
      aria-label={`Difficulty: ${label}. ${DIFFICULTY_EXPLAINER}`}
      data-testid="series-diff-chip"
      data-label={label}
    >
      <b>{label}</b> paper
    </span>
  );
}
