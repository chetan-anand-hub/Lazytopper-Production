import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import type { StudyReadModel } from "../../services/progressReadModel";
import type { ParentFullReport, ParentReport } from "./parentReportModel";

/**
 * PARENT-REPORT-LINK-1 - "Share full report with parents" also creates a private read-only link:
 * the WhatsApp text carries it, the image is unchanged, a link that was never shared is stopped,
 * the student can stop sharing from the sheet; and /r/:token renders the snapshot (or the
 * "no longer active" page) read-only, noindex, with no PII even if the response carries some.
 */
const { trackParentReportShown, trackParentReportShare, trackParentReportShared } = vi.hoisted(() => ({
  trackParentReportShown: vi.fn(),
  trackParentReportShare: vi.fn(),
  trackParentReportShared: vi.fn(),
}));
vi.mock("../../analytics/analytics", () => ({ trackParentReportShown, trackParentReportShare, trackParentReportShared }));
vi.mock("../../hooks/useSubscription", () => ({ useSubscription: () => ({ status: { tier: "free" } }) }));
vi.mock("../../services/firebaseClient", () => ({ authClient: { currentUser: { getIdToken: async () => "id-token" } } }));

import ParentReportModal from "./ParentReportModal";
import ParentFullReportPage from "../../pages/ParentFullReportPage";
import {
  ParentFullReportError,
  PARENT_FULL_REPORT_TOKEN_PATTERN,
  parentFullReportShareText,
  parentFullReportUrl,
  readParentFullReportView,
  viewParentFullReport,
} from "./parentFullReportLink";

const TOKEN = "A".repeat(20) + "b_-" + "9".repeat(20);
const RANGE = { start: Date.parse("2026-12-07T18:30:00Z"), end: Date.parse("2026-12-14T12:00:00Z") };
const model = {
  range: RANGE,
  subject: null,
  progress: { totals: null, subjectTotals: {}, subjects: [] },
  activity: { tests: { total: 0 } },
  mistakes: { entries: [], complete: true, wonBack: { count: 0, marks: 0 } },
} as unknown as StudyReadModel;

const FULL: ParentFullReport = {
  title: "Maths · this month",
  windowLabel: "this month",
  estimate: { low: 52, high: 60 },
  lastMock: 55,
  tests: [{ name: "Quadratic Equations chapter test", score: "14 / 20" }],
  fix: [{ concept: "Discriminant", chapter: "Quadratic Equations", marks: 4.5 }],
  easyMarks: { marks: 3, calculation: 2, silly: 1 },
  leftBlank: 2,
  coverage: { practised: 6, total: 15, strong: 2, needsWork: 3 },
  week: { questions: 40, tests: 2, days: 4, noStudyDays: 3, bars: [{ label: "M", questions: 10, tone: "active" }] },
};

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => {
  cleanup();
  trackParentReportShare.mockClear();
  Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true });
  Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function nativeShare() {
  const share = vi.fn(async () => {});
  Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true });
  Object.defineProperty(navigator, "share", { value: share, configurable: true });
  return share;
}

function renderModal(over: Partial<Parameters<typeof ParentReportModal>[0]> = {}) {
  const renderPng = vi.fn(async (r: ParentReport) => new Blob([r.state], { type: "image/png" }));
  render(
    <ParentReportModal
      uid="u1"
      displayName="Aarav Sharma"
      placement="me"
      onClose={vi.fn()}
      read={vi.fn(async () => model)}
      render={renderPng}
      full={FULL}
      {...over}
    />,
  );
  return { renderPng };
}

describe("link helpers", () => {
  it("the URL is <origin>/r/<token> and carries nothing else", () => {
    const url = parentFullReportUrl(TOKEN, "https://www.lazytopper.com", "/");
    expect(url).toBe(`https://www.lazytopper.com/r/${TOKEN}`);
    expect(new URL(url).search).toBe("");
    expect(PARENT_FULL_REPORT_TOKEN_PATTERN.test(TOKEN)).toBe(true);
  });
  it("the owner's text: '<Name|My> LazyTopper progress report — <Subject> · <window>: <link>'", () => {
    expect(parentFullReportShareText(null, "Maths · this month", "https://x/r/T")).toBe("My LazyTopper progress report — Maths · this month: https://x/r/T");
    expect(parentFullReportShareText("Aarav", "Maths · this month", "https://x/r/T")).toBe("Aarav's LazyTopper progress report — Maths · this month: https://x/r/T");
  });
});

describe("ParentReportModal - the full-report link", () => {
  it("creates a link for the full report, puts it in the text, keeps the image; no name unless ticked", async () => {
    const share = nativeShare();
    const createFullLink = vi.fn(async () => ({ token: TOKEN, id: "id1", expiresAt: "2027-01-13T00:00:00.000Z" }));
    const { renderPng } = renderModal({ createFullLink, listFullLinks: vi.fn(async () => []), revokeFullLink: vi.fn(async () => {}) });
    await screen.findByTestId("prm-preview");
    await waitFor(() => expect(screen.getByTestId("prm-full-link-note")).toBeTruthy());
    expect(createFullLink).toHaveBeenCalledTimes(1);
    expect(createFullLink).toHaveBeenCalledWith(FULL, null);
    await act(async () => {
      fireEvent.click(screen.getByTestId("prm-share"));
    });
    const payload = (share.mock.calls[0] as unknown as [{ files: File[]; text: string }])[0];
    expect(payload.files[0].type).toBe("image/png");
    expect(renderPng).toHaveBeenCalledTimes(1);
    expect(payload.text).toBe(`My LazyTopper progress report — Maths · this month: ${window.location.origin}/r/${TOKEN}`);
  });

  it("ticking the first-name box re-creates the link with the name, and stops the unshared first one", async () => {
    nativeShare();
    let n = 0;
    const createFullLink = vi.fn(async () => ({ token: TOKEN, id: `id${++n}`, expiresAt: "2027-01-13T00:00:00.000Z" }));
    const revokeFullLink = vi.fn(async () => {});
    renderModal({ createFullLink, listFullLinks: vi.fn(async () => []), revokeFullLink });
    await waitFor(() => expect(createFullLink).toHaveBeenCalledTimes(1));
    await screen.findByTestId("prm-show-name");
    await waitFor(() => expect(screen.getByTestId("prm-full-link-note")).toBeTruthy());
    await act(async () => {
      fireEvent.click(screen.getByTestId("prm-show-name"));
    });
    await waitFor(() => expect(createFullLink).toHaveBeenCalledTimes(2));
    expect(createFullLink).toHaveBeenLastCalledWith(FULL, "Aarav");
    await waitFor(() => expect(revokeFullLink).toHaveBeenCalledWith("id1"));
  });

  it("a link that was shared is NOT stopped on close; one that was never shared is", async () => {
    nativeShare();
    const revokeFullLink = vi.fn(async () => {});
    const createFullLink = vi.fn(async () => ({ token: TOKEN, id: "id1", expiresAt: "2027-01-13T00:00:00.000Z" }));
    renderModal({ createFullLink, listFullLinks: vi.fn(async () => []), revokeFullLink });
    await waitFor(() => expect(screen.getByTestId("prm-full-link-note")).toBeTruthy());
    await screen.findByTestId("prm-preview");
    await act(async () => {
      fireEvent.click(screen.getByTestId("prm-share"));
    });
    cleanup();
    expect(revokeFullLink).not.toHaveBeenCalled();

    const revoke2 = vi.fn(async () => {});
    renderModal({ createFullLink, listFullLinks: vi.fn(async () => []), revokeFullLink: revoke2 });
    await waitFor(() => expect(screen.getByTestId("prm-full-link-note")).toBeTruthy());
    cleanup();
    expect(revoke2).toHaveBeenCalledWith("id1");
  });

  it("a failed create: the message goes as before (no link in the text)", async () => {
    const share = nativeShare();
    const createFullLink = vi.fn(async () => {
      throw new ParentFullReportError("failed");
    });
    renderModal({ createFullLink, listFullLinks: vi.fn(async () => []), revokeFullLink: vi.fn(async () => {}) });
    await screen.findByTestId("prm-preview");
    await act(async () => {
      fireEvent.click(screen.getByTestId("prm-share"));
    });
    const payload = (share.mock.calls[0] as unknown as [{ text: string }])[0];
    expect(payload.text).not.toContain("/r/");
    expect(screen.queryByTestId("prm-full-link-note")).toBeNull();
  });

  it("lists active links and 'Stop sharing' revokes one", async () => {
    nativeShare();
    const items = [{ id: "a".repeat(64), title: "Maths · this month", createdAt: "2026-12-14T00:00:00.000Z", expiresAt: "2027-01-13T00:00:00.000Z" }];
    const revokeFullLink = vi.fn(async () => {});
    renderModal({
      createFullLink: vi.fn(async () => ({ token: TOKEN, id: "id1", expiresAt: "2027-01-13T00:00:00.000Z" })),
      listFullLinks: vi.fn(async () => items),
      revokeFullLink,
    });
    const stop = await screen.findByTestId("prm-stop");
    await act(async () => {
      fireEvent.click(stop);
    });
    expect(revokeFullLink).toHaveBeenCalledWith("a".repeat(64));
    await waitFor(() => expect(screen.queryByTestId("prm-links")).toBeNull());
  });

  it("no `full` (weekly card): no link is created", async () => {
    const createFullLink = vi.fn();
    renderModal({ full: null, createFullLink });
    await screen.findByTestId("prm-preview");
    expect(createFullLink).not.toHaveBeenCalled();
  });
});

function okResponse(json: Record<string, unknown>) {
  return { ok: true, status: 200, json: async () => ({ ok: true, ...json }) } as unknown as Response;
}
const notFound = () => ({ ok: false, status: 404, json: async () => ({ ok: false, error: "link_unavailable" }) }) as unknown as Response;

function renderPage(path = `/r/${TOKEN}`) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/r/:token" element={<ParentFullReportPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("/r/:token page", () => {
  it("renders the snapshot read-only: who shared it, valid-till, sections; PII in the response is never shown; noindex", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        okResponse({
          sharedBy: "Aarav",
          expiresAt: "2027-01-13T10:00:00.000Z",
          uid: "SECRETUID",
          email: "kid@example.com",
          report: { ...FULL, email: "kid@example.com", phone: "9876543210", answers: ["LEAKED"], uid: "SECRETUID" },
        }),
      ),
    );
    renderPage();
    await screen.findByTestId("pfr-page");
    expect(screen.getByTestId("pfr-meta").textContent).toMatch(/Shared by Aarav · valid till 13 Jan 2027/);
    expect(screen.getByTestId("pfr-stand").textContent).toMatch(/52–60/);
    expect(screen.getByTestId("pfr-tests").textContent).toMatch(/14 \/ 20/);
    expect(screen.getByTestId("pfr-fix").textContent).toMatch(/Discriminant/);
    expect(screen.getByTestId("pfr-week").textContent).toMatch(/40 questions/);
    const html = document.body.innerHTML;
    for (const bad of ["SECRETUID", "kid@example.com", "9876543210", "LEAKED"]) expect(html).not.toContain(bad);
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex,nofollow");
    expect(screen.getByText("What is LazyTopper?").getAttribute("href")).toBe("/for-parents");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("anonymous when no first name was shared", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okResponse({ sharedBy: "", expiresAt: "2027-01-13T10:00:00.000Z", report: FULL })));
    renderPage();
    await screen.findByTestId("pfr-page");
    expect(screen.getByTestId("pfr-meta").textContent).toMatch(/Shared by a LazyTopper student/);
  });

  it("an unknown / expired / revoked link shows 'This link is no longer active'", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => notFound()));
    renderPage();
    const box = await screen.findByTestId("pfr-inactive");
    expect(box.textContent).toMatch(/This link is no longer active/);
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex,nofollow");
  });

  it("a malformed token never calls the network and shows the inactive page", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    renderPage("/r/not-a-token");
    await screen.findByTestId("pfr-inactive");
    expect(f).not.toHaveBeenCalled();
  });

  it("a network failure shows a retry message, not 'no longer active'", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("offline");
    }));
    renderPage();
    const box = await screen.findByTestId("pfr-inactive");
    expect(box.textContent).toMatch(/couldn.t open/i);
  });
});

const SCIENCE: ParentFullReport = {
  ...FULL,
  title: "Science · this month",
  tests: [{ name: "Magnetic Effects of Electric Current chapter test", score: "11 / 20" }],
  fix: [
    { concept: "Right-hand thumb rule for a current-carrying conductor", chapter: "Magnetic Effects of Electric Current", marks: 3 },
    { concept: "Balancing chemical equations with state symbols", chapter: "Chemical Reactions and Equations", marks: 2.5 },
  ],
};

describe("/r/:token page - Maths and Science", () => {
  it.each([
    ["Maths", FULL],
    ["Science", SCIENCE],
  ])("renders the %s report with its subject, tests and chapter names", async (subject, rep) => {
    vi.stubGlobal("fetch", vi.fn(async () => okResponse({ sharedBy: "", expiresAt: "2027-01-13T10:00:00.000Z", report: rep })));
    renderPage();
    await screen.findByTestId("pfr-page");
    expect(screen.getByTestId("pfr-meta").textContent).toContain(`${subject} · this month`);
    expect(screen.getByTestId("pfr-stand").textContent).toContain(`Where ${subject} stands`);
    expect(screen.getByTestId("pfr-tests").textContent).toContain(rep.tests[0].name);
    for (const f of rep.fix) expect(screen.getByTestId("pfr-fix").textContent).toContain(f.chapter);
  });

  it("long chapter names are in wrapping elements (class carries overflow-wrap) so 390px stays clean", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okResponse({ sharedBy: "", expiresAt: "2027-01-13T10:00:00.000Z", report: SCIENCE })));
    renderPage();
    await screen.findByTestId("pfr-page");
    expect(document.querySelectorAll(".lt-pfr__chap").length).toBe(2);
    const css = (await import("node:fs")).readFileSync(`${process.cwd()}/src/pages/parentFullReportPage.css`, "utf8");
    expect(css).toMatch(/\.lt-pfr__chap\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(css).toMatch(/\.lt-pfr__row > span:first-child\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(css).toMatch(/\.lt-pfr__row b\s*\{[^}]*flex:\s*none/);
  });
});

describe("readParentFullReportView", () => {
  it("drops unknown keys and malformed rows; rejects a body with no week", () => {
    expect(readParentFullReportView({ report: { title: "Maths · this month" } })).toBeNull();
    const v = readParentFullReportView({ sharedBy: "kid99@x.com", expiresAt: "x", report: { ...FULL, extra: "x", tests: [{ name: "", score: "1" }, { name: "T", score: "1 / 2" }] } });
    expect(v?.sharedBy).toBe("");
    expect(v?.report.tests).toEqual([{ name: "T", score: "1 / 2" }]);
    expect(Object.keys(v?.report ?? {})).not.toContain("extra");
  });
  it("viewParentFullReport rejects a bad token without a request", async () => {
    await expect(viewParentFullReport("nope")).rejects.toMatchObject({ reason: "invalid" });
  });
});
