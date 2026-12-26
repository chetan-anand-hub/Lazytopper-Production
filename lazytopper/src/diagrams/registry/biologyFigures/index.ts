/** BIO-SOLUTION-FIGURES-1 - every Class 12 Biology reference drawing by key. Generator code, reached only from kit/authoredFigures.ts. */
import { Fig, type Draw } from "./bio";
import { BIOTECH } from "./biotech";
import { GENETICS } from "./genetics";
import { GRAPHS } from "./graphs";
import { HEALTH } from "./health";
import { HUMAN } from "./human";
import { MEDICINE } from "./medicine";
import { MOLECULAR } from "./molecular";
import { PLANTS } from "./plants";
import { PROCESSES } from "./processes";
import { REPRO } from "./repro";
import { REPRO_HUMAN } from "./reproHuman";

const ALL: Record<string, Draw> = { ...PLANTS, ...HUMAN, ...MEDICINE, ...MOLECULAR, ...GENETICS, ...GRAPHS, ...BIOTECH, ...HEALTH, ...REPRO, ...REPRO_HUMAN, ...PROCESSES };
export const BIOLOGY_DRAWING_KEYS: readonly string[] = Object.keys(ALL);

export function drawBiology(key: string, title: string, desc: string): Fig {
  const d = ALL[key];
  if (!d) throw new Error(`no Biology drawing "${key}"`);
  return d((h, w) => new Fig(h, title, desc, w));
}
