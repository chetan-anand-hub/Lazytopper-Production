// SESSIONS-PICKER-1 (owner ask, 9 Dec 2026: "the 'your sessions' button ... is barely visible, and
// its easy for students to miss. give it a color and 3d design so that students dont miss it").
//
// ONE style for every "My results" history control (SESSIONS-PICKER-2; was "Your sessions / Your
// worksheets / Your mocks / Your papers"):
//   Worksheet (WorksheetGenerator) · Quick Practice (QuickPracticeHistoryButton) · Full Mock
//   (FullMockPage, via fullMockStyles) · Answer Checker (DesktopCheckImprovePage) · the Practice
//   hub's "My results" picker button (DesktopPracticePage).
// Chapter Test (SESSIONS-PICKER-2): components/chaptertest/ChapterTestResultsPanel.tsx - its history rail moved into the panel.
//
// A green, raised key on the soft-white page (both gradient stops >= 4.5:1 against the white label -
// greenContrast.guard): a top-lit gradient, a darker bottom edge, and a press
// that sinks onto that edge. The count and the white "N awaiting" badge stay readable on the green;
// a 44 px minimum tap target; a navy focus ring; no movement under prefers-reduced-motion.
//
// ★ THE CANONICAL COPY - each host carries a VERBATIM copy instead of importing this file. PERF-3
// (measured 9 Dec 2026, production flags): imported by five route chunks, this module became its own
// shared chunk, and that chunk's NAME landed in the entry's preload map - entry gz 171,114 -> 171,160
// (+46 B of the 63 B left under the 171,177 budget) for a few hundred bytes of CSS. Copies cost the
// entry nothing. sessionsButtonStyle.test.tsx pins every host's copy to this string byte-for-byte, so
// a change here fails CI until every copy matches. Hosts inject it through their own <style> block,
// the pattern every one of these pages already uses; none of it reaches the entry chunk.

/** The class every history control carries. Child classes: __cnt, __await, __caret. */
export const SESSIONS_BTN = "lt-sesbtn";

export const SESSIONS_BTN_CSS = `
.lt-sesbtn {
  position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  min-height: 44px; padding: 10px 15px 10px 13px; margin: 0 0 4px;
  border: 1px solid hsl(156, 68%, 21%); border-radius: 13px;
  background: linear-gradient(180deg, hsl(152, 55%, 33%) 0%, hsl(155, 64%, 26%) 100%);
  color: #fff; font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 13.5px; font-weight: 700; line-height: 1.1; letter-spacing: 0.005em; white-space: nowrap;
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.18); cursor: pointer;
  -webkit-tap-highlight-color: transparent; user-select: none;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 4px 0 hsl(157, 70%, 18%),
    0 7px 14px rgba(14, 48, 34, 0.28);
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}
.lt-sesbtn::before {
  content: ""; flex: none; width: 16px; height: 16px; background: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 12a9 9 0 1 0 3-6.7L3 8'/%3E%3Cpath d='M3 3v5h5'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E") center / contain no-repeat;
}
.lt-sesbtn:hover {
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.3),
    0 5px 0 hsl(157, 70%, 18%),
    0 10px 18px rgba(14, 48, 34, 0.3);
}
.lt-sesbtn:active {
  transform: translateY(4px);
  box-shadow:
    inset 0 2px 3px rgba(0, 0, 0, 0.22),
    0 0 0 hsl(157, 70%, 18%),
    0 2px 4px rgba(14, 48, 34, 0.22);
}
.lt-sesbtn:focus { outline: none; }
.lt-sesbtn:focus-visible { outline: 3px solid hsl(222, 52%, 20%); outline-offset: 3px; }
.lt-sesbtn .lt-sesbtn__cnt { color: rgba(255, 255, 255, 0.9); font-weight: 600; }
.lt-sesbtn .lt-sesbtn__await {
  font-size: 11px; font-weight: 800; color: hsl(222, 58%, 26%); background: #fff;
  padding: 3px 7px; border-radius: 7px; text-shadow: none; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.18);
}
.lt-sesbtn .lt-sesbtn__caret { color: rgba(255, 255, 255, 0.9); font-size: 12px; }
@media (prefers-reduced-motion: reduce) {
  .lt-sesbtn { transition: none; }
  .lt-sesbtn:hover, .lt-sesbtn:active { transform: none; }
}
`;
