import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { HOME_TILE_CSS } from "./class12Styles";

const norm = (s: string) => s.replace(/\r\n/g, "\n");

describe("C12 parity · the Class 12 home tiles are the Class 10 Start-here tiles", () => {
  const home = norm(readFileSync(resolve(__dirname, "../../pages/desktop/DesktopHome.tsx"), "utf8"));
  const mine = norm(readFileSync(resolve(__dirname, "class12Styles.ts"), "utf8"));
  const grab = (src: string, marker: string) => {
    const start = src.indexOf(marker) + marker.length;
    return src.slice(start, src.indexOf("\n`;", start));
  };

  it("HOME_TILE_CSS source is byte-identical to DesktopHome's HOME_CSS source", () => {
    const c10 = grab(home, "const HOME_CSS = `");
    expect(c10.length).toBeGreaterThan(1500);
    expect(grab(mine, "export const HOME_TILE_CSS = `")).toBe(c10);
  });

  it("the two tokens it interpolates carry DesktopHome's values", () => {
    for (const line of ['const CARD_BG = "hsl(0, 0%, 100%)";', "const FONT_DISPLAY = \"'Fraunces', Georgia, serif\";"]) {
      expect(home).toContain(line);
      expect(mine).toContain(line);
    }
    expect(HOME_TILE_CSS).toContain(".lt-home-card");
  });
});
