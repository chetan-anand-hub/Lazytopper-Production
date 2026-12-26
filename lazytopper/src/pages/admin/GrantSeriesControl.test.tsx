// ADMIN-GRANT-SERIES-1 - the control: pick -> one confirmation line (series + masked account) -> one request, never a price.
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import GrantSeriesControl from "./GrantSeriesControl";
import { GRANT_SERIES_OPTIONS } from "./adminGrantSeriesModel";

const LABEL = "ri•••@gmail.com (uid u1)";
const ok = (extra: Record<string, unknown> = {}) => ({
  ok: true,
  status: 200,
  json: async () => ({ ok: true, replayed: false, alreadyOwned: false, grant: { sku: "test_series_c12_phys", validUntil: "31 March 2027" }, ...extra }),
});
function open(fetchMock: ReturnType<typeof vi.fn>, sku = "test_series_c12_phys") {
  vi.stubGlobal("fetch", fetchMock);
  render(<GrantSeriesControl uid="u1" maskedLabel={LABEL} getToken={async () => "tok"} />);
  fireEvent.change(screen.getByLabelText("Series"), { target: { value: sku } });
  fireEvent.click(screen.getByRole("button", { name: "Give free" }));
}
const bodyOf = (m: ReturnType<typeof vi.fn>, i: number) => JSON.parse((m.mock.calls[i][1] as RequestInit).body as string) as Record<string, string>;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("GrantSeriesControl", () => {
  it("nothing is sent before Confirm; the line names the series and the masked account; a double-click sends ONE request with no price", async () => {
    const fetchMock = vi.fn(async (..._a: unknown[]) => ok());
    open(fetchMock);
    const line = screen.getByTestId("sa-grant-series-confirm").textContent || "";
    expect(line).toContain("Class 12 Physics Test Series (042)");
    expect(line).toContain(LABEL);
    expect(fetchMock).not.toHaveBeenCalled();
    const confirm = screen.getByRole("button", { name: "Confirm" });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    const done = await screen.findByTestId("sa-grant-series-done");
    expect(done.textContent).toContain("until 31 March 2027");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/admin/grant-series");
    const body = bodyOf(fetchMock, 0);
    expect(Object.keys(body).sort()).toEqual(["requestId", "sku", "uid"]);
    expect(body.sku).toBe("test_series_c12_phys");
  });

  it("Enter twice on Give free never grants: Confirm is a new button and does not inherit the focus", () => {
    const fetchMock = vi.fn(async () => ok());
    vi.stubGlobal("fetch", fetchMock);
    render(<GrantSeriesControl uid="u1" maskedLabel={LABEL} getToken={async () => "tok"} />);
    fireEvent.change(screen.getByLabelText("Series"), { target: { value: "test_series_c12_phys" } });
    const give = screen.getByRole("button", { name: "Give free" });
    give.focus();
    fireEvent.click(give);
    const confirm = screen.getByRole("button", { name: "Confirm" });
    expect(confirm).not.toBe(give);
    expect(document.activeElement).not.toBe(confirm);
    (document.activeElement as HTMLElement).click();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("no series chosen: Give free is disabled", () => {
    render(<GrantSeriesControl uid="u1" maskedLabel={LABEL} getToken={async () => "tok"} />);
    expect((screen.getByRole("button", { name: "Give free" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("already owned says so, and never claims it was given", async () => {
    open(vi.fn(async () => ok({ alreadyOwned: true })));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    const done = await screen.findByTestId("sa-grant-series-done");
    expect(done.textContent).toMatch(/already has .*Nothing was changed/);
  });

  it("a network failure offers a retry with the SAME request id; a refusal does not", async () => {
    const fetchMock = vi.fn(async (..._a: unknown[]): Promise<unknown> => ok()).mockRejectedValueOnce(new Error("net"));
    open(fetchMock);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    fireEvent.click(await screen.findByRole("button", { name: "Retry (same request)" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(bodyOf(fetchMock, 1).requestId).toBe(bodyOf(fetchMock, 0).requestId);
    cleanup();
    open(vi.fn(async () => ({ ok: false, status: 404, json: async () => ({ ok: false, error: "No such account" }) })));
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect((await screen.findByRole("alert")).textContent).toContain("No such account");
    expect(screen.queryByRole("button", { name: /Retry/ })).toBeNull();
  });

  it("offers exactly the server's allow-list", () => {
    const src = readFileSync(path.resolve(__dirname, "../../../server/services/adminGrantSeries.cjs"), "utf8");
    const list = /GRANTABLE_SERIES_SKUS = Object\.freeze\(\[([^\]]+)\]/.exec(src)![1].match(/[a-z0-9_]+/g);
    expect(GRANT_SERIES_OPTIONS.map((o) => o.sku)).toEqual(list);
  });

  it("BIO-PRODUCT-1: Biology is offered only on a build with both Class 12 flags", () => {
    const skus = () => {
      render(<GrantSeriesControl uid="u1" maskedLabel={LABEL} getToken={async () => "tok"} />);
      const out = [...screen.getByLabelText("Series").querySelectorAll("option")].map((o) => o.value).filter(Boolean);
      cleanup();
      return out;
    };
    const before = GRANT_SERIES_OPTIONS.map((o) => o.sku);
    expect(skus()).toEqual(before);
    vi.stubEnv("VITE_C12_BIO", "1");
    expect(skus()).toEqual(before);
    vi.stubEnv("VITE_TS_C12_ENABLED", "1");
    expect(skus()).toEqual([...before, "test_series_c12_bio"]);
  });

  it("the student detail always passes the MASKED name (even after Reveal)", () => {
    const src = readFileSync(path.resolve(__dirname, "StudentDetailPanel.tsx"), "utf8");
    expect(src).toMatch(/<GrantSeriesControl[^>]*maskedLabel=\{`\$\{studentName\(state\.data\.student, false\)\}/);
  });
});
