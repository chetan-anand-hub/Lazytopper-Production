// ADMIN-SET-CLASS-1 — the per-row "Set class" control: shows where the student came from, needs a reason, sends ONE
// request on confirm with the checkbox OFF by default, and never lets a click inside reach the clickable table row.
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import SetClassControl from "./SetClassControl";
import { cleanSetClassReason, setClassConfirmLine, sourceEvidence, trialNote, SET_CLASS_API } from "./adminSetClassModel";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const SOURCE = { utm_source: "google", utm_medium: "cpc", utm_campaign: "c12_std_search", landing: "/class-12/maths", gclid: true };

function okResponse(body: unknown) {
  return Promise.resolve({ ok: true, status: 200, json: async () => body });
}

describe("SetClassControl", () => {
  it("confirm flow: source shown, reason required, ONE request with correctSignupClass false by default, then refresh", async () => {
    const fetchMock = vi.fn((..._args: unknown[]) =>
      okResponse({ ok: true, uid: "u1", changed: true, fromClass: null, toClass: "12", signupClassSet: false }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const onChanged = vi.fn();
    const rowClick = vi.fn();
    render(
      <div onClick={rowClick}>
        <SetClassControl uid="u1" studentLabel="ri•••@gmail.com (uid u1)" currentClass={null} signupClassSaved={false} source={SOURCE} getToken={async () => "tok"} onChanged={onChanged} />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Set class" }));
    expect(rowClick).not.toHaveBeenCalled();
    const src = screen.getByTestId("sa-setclass-source").textContent || "";
    expect(src).toContain("/class-12/maths");
    expect(src).toContain("c12_std_search");
    expect(screen.getByTestId("sa-setclass-confirm").textContent).toContain("from no class saved (treated as Class 10) to Class 12");
    expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
    const confirm = screen.getByRole("button", { name: "Confirm" });
    expect((confirm as HTMLButtonElement).disabled).toBe(true); // no reason yet
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "  C12 ad before #2177  " } });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    await waitFor(() => expect(screen.getByTestId("sa-setclass-done").textContent).toContain("is now Class 12"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(SET_CLASS_API);
    expect(JSON.parse(String(init.body))).toEqual({ uid: "u1", studentClass: "12", reason: "C12 ad before #2177", correctSignupClass: false });
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
    expect(onChanged).toHaveBeenCalledTimes(1);
    expect(rowClick).not.toHaveBeenCalled();
  });

  it("ticking the sign-up box sends correctSignupClass true and warns the trial never comes back", async () => {
    const fetchMock = vi.fn((..._args: unknown[]) =>
      okResponse({ ok: true, uid: "u1", changed: true, fromClass: null, toClass: "12", signupClassSet: true }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<SetClassControl uid="u1" studentLabel="x (uid u1)" currentClass={null} signupClassSaved={false} source={SOURCE} getToken={async () => "tok"} onChanged={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Set class" }));
    fireEvent.click(screen.getByRole("checkbox"));
    expect(screen.getByTestId("sa-setclass-trial").textContent).toContain("within a minute and can never come back");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "owner approved" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(JSON.parse(String(init.body)).correctSignupClass).toBe(true);
  });

  it("an admin-set record with no sign-up class keeps the checkbox enabled", () => {
    vi.stubGlobal("fetch", vi.fn());
    render(<SetClassControl uid="u3" studentLabel="z" currentClass="12" signupClassSaved={false} source={null} getToken={async () => "tok"} onChanged={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Set class" }));
    expect((screen.getByRole("checkbox") as HTMLInputElement).disabled).toBe(false);
  });

  it("a record that already has a sign-up class cannot correct it; a server refusal is shown, no refresh", async () => {
    const fetchMock = vi.fn((..._args: unknown[]) => Promise.resolve({ ok: false, status: 409, json: async () => ({ ok: false, error: "refused" }) }));
    vi.stubGlobal("fetch", fetchMock);
    const onChanged = vi.fn();
    render(<SetClassControl uid="u2" studentLabel="y (uid u2)" currentClass="10" signupClassSaved source={null} getToken={async () => "tok"} onChanged={onChanged} />);
    fireEvent.click(screen.getByRole("button", { name: "Set class" }));
    expect((screen.getByRole("checkbox") as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByTestId("sa-setclass-source").textContent).toContain("No sign-up source recorded");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "wrong class" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("refused"));
    expect(onChanged).not.toHaveBeenCalled();
  });

  it("Cancel closes the dialog without sending anything", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<SetClassControl uid="u1" studentLabel="x" currentClass={null} signupClassSaved={false} source={SOURCE} getToken={async () => "tok"} onChanged={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Set class" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByTestId("sa-setclass-dialog")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("adminSetClassModel", () => {
  it("reason: collapsed, 3-200 chars", () => {
    expect(cleanSetClassReason("  a  b  ")).toBe("a b");
    expect(cleanSetClassReason("ab")).toBeNull();
    expect(cleanSetClassReason("x".repeat(201))).toBeNull();
  });
  it("confirm line and trial note", () => {
    expect(setClassConfirmLine("s", "12", "10", false)).toBe("Set s from Class 12 to Class 10? The sign-up class is left as it is.");
    expect(trialNote("12", false)).toContain("paused");
    expect(trialNote("10", false)).toContain("does not start a trial");
  });
  it("sourceEvidence lists landing, campaign and keyword", () => {
    expect(sourceEvidence({ landing: "/class-12", utm_campaign: "c12_app", utm_term: "class 12 maths" })).toEqual([
      "Landed on: /class-12",
      "Campaign: c12_app",
      "Keyword: class 12 maths",
    ]);
  });
});
