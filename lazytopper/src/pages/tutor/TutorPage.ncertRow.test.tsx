// TUTOR-VISUAL-1 V1 review #2 - the tools row at 390px.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { TutorTurn } from "../../ai/tutorClient";
import { setMatchMediaMatches } from "../../test/setup";

const H = vi.hoisted(() => ({ messages: [] as TutorTurn[], send: vi.fn() }));

vi.mock("./useTutorSession", () => ({
  useTutorSession: () => ({
    opener: { text: "Opener text", forks: [] },
    messages: H.messages,
    status: "idle",
    error: null,
    started: H.messages.length > 0,
    canRoundTrip: true,
    pending: null,
    returnFollow: null,
    send: H.send,
    retry: () => {},
    openCheckImproveOverlay: () => {},
    checkImproveOverlayOpen: false,
    closeCheckImprove: () => {},
    openQuickPracticeOverlay: () => {},
    quickPracticeOverlayOpen: false,
    closeQuickPractice: () => {},
    quickPracticeHref: "",
    recheckPending: () => {},
    dismissPending: () => {},
  }),
}));
// The price tag reads the clock (GST-EXCL-1); this file is about the composer, so pin it and leave the CI clock manifest alone.
vi.mock("../../lib/packs/packEntry", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/packs/packEntry")>()),
  chapterPackPriceTag: () => "\u20b949",
}));
vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
import TutorPage from "./TutorPage";

const mount = () =>
  render(
    <MemoryRouter initialEntries={["/tutor/10/maths/trigonometry"]}>
      <Routes>
        <Route path="/tutor/:grade/:subject/:topicKey" element={<TutorPage />} />
      </Routes>
    </MemoryRouter>,
  );

afterEach(() => cleanup());

// TUTOR-VISUAL-1 V1 (review #2) - at 390px no tool label is cut: the row wraps, and under 480px the two round
// trips fill the first line while the NCERT links (two for Trigonometry) take their own line. jsdom has no
// layout engine, so the test pins the DOM (both links INSIDE the wrapping tools row) and the CSS that lays it out.
describe("tutor tools row at 390px", () => {
  it("Trigonometry shows NCERT Ch 8 and Ch 9 in the tools row, which wraps; under 480px each control gets half a line", () => {
    const { container } = mount();
    const row = screen.getByRole("group", { name: "Your work" });
    expect(screen.getByTestId("tutor-tool-ncert-jemh108").textContent).toBe("NCERT Ch 8");
    expect(screen.getByTestId("tutor-tool-ncert-jemh109").textContent).toBe("NCERT Ch 9");
    expect(row.contains(screen.getByTestId("tutor-tool-ncert-jemh109"))).toBe(true);
    const css = [...container.querySelectorAll("style")].map((s) => s.textContent).join("\n");
    expect(css).toMatch(/\.lt-tutor__tools \{ flex-wrap: wrap; \}/);
    const narrow = css.slice(css.indexOf("@media (max-width: 480px)"));
    expect(narrow).toMatch(/\.lt-tutor__tool \{ flex: 1 1 calc\(50% - 4px\); \}/);
    expect(narrow).toMatch(/\.lt-tutor__tool--ncert \{ flex: 1 1 calc\(50% - 4px\); \}/);
  });
});
