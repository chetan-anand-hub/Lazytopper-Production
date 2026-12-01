// PDF-FEEDBACK-1/2 - the marker colours of the real-browser PDF harness: 48 colours, far apart even after JPEG, none near black
// (the rules) or white (the page).
export const MARKER_BAR = 24;
export function markerColour(i) {
  const lv = [40, 100, 160, 220];
  return [lv[i % 4], lv[Math.floor(i / 4) % 4], i < 16 ? 60 : i < 32 ? 200 : 130];
}
