/** PHYS-SOLUTION-FIGURES-1 - every Class 12 Physics reference drawing by key. Generator code, reached only from kit/authoredFigures.ts. */
import { Fig } from "./draw";
import { CIRCUITS } from "./circuits";
import { FIELDS } from "./fields";
import { GRAPHS } from "./graphs";
import { RAY, type Draw } from "./ray";

const ALL: Record<string, Draw> = { ...RAY, ...GRAPHS, ...CIRCUITS, ...FIELDS };
export const PHYSICS_DRAWING_KEYS: readonly string[] = Object.keys(ALL);

export function drawPhysics(key: string, title: string, desc: string): Fig {
  const d = ALL[key];
  if (!d) throw new Error(`no Physics drawing "${key}"`);
  return d((h, w) => new Fig(h, title, desc, w));
}
