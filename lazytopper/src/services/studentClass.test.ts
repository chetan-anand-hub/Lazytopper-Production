/**
 * C12-SIGNUP-FLOW-1 — the client half: the sign-up's class, the post-auth target, the device copy, the server calls,
 * and "no trial for a Class 12 sign-up" (owner ruling 19 Dec 2026 12:13).
 *
 * Mutations this file turns RED:
 *   M1  drop the `signupClass === "12"` gate in newAccountTrial          -> "a Class 12 sign-up starts NO trial"
 *   M2  postAuthTargetFor rewrites a specific page for Class 12          -> "a specific page is kept"
 *   M3  postAuthTargetFor touches a Class 10 student                     -> "Class 10 is unchanged"
 *   M4  signupClassFromContext ignores ?redirect=/class-12               -> "redirect into /class-12"
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

import {
  signupClassFromContext,
  postAuthTargetFor,
  class12HomeFor,
  class12SubjectOf,
  isGeneralTarget,
  readCachedClass,
  readDeviceClass,
  cacheClass,
  currentSignupClass,
  currentLoginFraming,
  loginFramingClass,
  DEVICE_CLASS_KEY,
} from "./studentClass";
import {
  recordSignupClass,
  switchStudentClass,
  lookupStudentClass,
  recordPostSignupLanding,
  resetStudentClassLookupsForTests,
  STUDENT_CLASS_ENDPOINT,
  SIGNUP_LANDING_ENDPOINT,
} from "./studentClassNet";

const sub = vi.hoisted(() => ({ activateTrial: vi.fn(), loadSubscription: vi.fn() }));
vi.mock("./subscriptionService", () => ({
  activateTrial: (uid: string) => sub.activateTrial(uid),
  loadSubscription: (uid: string) => sub.loadSubscription(uid),
}));

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  resetStudentClassLookupsForTests();
  sub.activateTrial.mockReset();
  sub.loadSubscription.mockReset();
  sub.loadSubscription.mockReturnValue({ tier: "free", trialStartDate: null });
  sub.activateTrial.mockReturnValue({ tier: "trial", trialStartDate: "2026-12-19T06:00:00.000Z" });
});

describe("signupClassFromContext — ONLY the sign-up's own entry decides the class", () => {
  it("on a /class-12 page -> 12", () => {
    expect(signupClassFromContext({ pathname: "/class-12/chemistry/test-series" })).toBe("12");
  });
  it("redirect into /class-12 (the explicit C12 login framing) -> 12; a Google-redirect intent too", () => {
    expect(signupClassFromContext({ pathname: "/login", redirect: "/class-12/maths/standard/test-series" })).toBe("12");
    expect(signupClassFromContext({ pathname: "/login", intentTarget: "/class-12/chemistry" })).toBe("12");
  });
  it("everything else -> 10 (every Class 10 sign-up unchanged)", () => {
    expect(signupClassFromContext({ pathname: "/login" })).toBe("10");
    expect(signupClassFromContext({ pathname: "/login", redirect: "/" })).toBe("10");
    expect(signupClassFromContext({ pathname: "/check-improve" })).toBe("10");
    expect(signupClassFromContext({ pathname: "/class-120" })).toBe("10");
  });
  it("★ SHARED DEVICE: plain /login on a device whose last student was Class 12 saves Class 10 (framing may say 12)", () => {
    cacheClass("older-sibling", "12");
    window.sessionStorage.setItem("lazytopper.guideIntent", JSON.stringify({ landing: "/class-12/maths" }));
    window.history.replaceState(null, "", "/login");
    expect(currentSignupClass()).toBe("10");
    expect(currentLoginFraming()).toBe("12");
    window.history.replaceState(null, "", "/");
  });
  it("login framing: a specific Class 10 target keeps Class 10 copy even on a Class 12 device", () => {
    expect(loginFramingClass({ pathname: "/login", redirect: "/practice/10/Maths", deviceClass: "12" })).toBe("10");
    expect(loginFramingClass({ pathname: "/login", deviceClass: "12" })).toBe("12");
    expect(loginFramingClass({ pathname: "/login", deviceClass: null })).toBe("10");
  });
  it("currentSignupClass reads the live page's ?redirect=; an external redirect is ignored", () => {
    window.history.replaceState(null, "", "/login?redirect=%2Fclass-12%2Fchemistry");
    expect(currentSignupClass()).toBe("12");
    window.history.replaceState(null, "", "/login?redirect=https%3A%2F%2Fevil.example%2Fclass-12");
    expect(currentSignupClass()).toBe("10");
    window.history.replaceState(null, "", "/");
  });
});

describe("postAuthTargetFor — where a signed-in student goes", () => {
  it("Class 10 is unchanged, whatever the target", () => {
    for (const t of ["/", "/browse", "/pricing", "/me", "/practice/10/Maths"]) expect(postAuthTargetFor(t, "10", "/class-12/chemistry")).toBe(t);
    expect(postAuthTargetFor("/", null)).toBe("/");
  });
  it("Class 12: a general target becomes the subject they came from, else the /class-12 picker", () => {
    expect(postAuthTargetFor("/", "12", "/", "/class-12/chemistry/test-series")).toBe("/class-12/chemistry");
    expect(postAuthTargetFor("/pricing", "12", "/class-12/pricing")).toBe("/class-12");
    expect(postAuthTargetFor("/browse", "12")).toBe("/class-12");
    expect(postAuthTargetFor("/me", "12", "/class-12/maths/standard/exam-trends")).toBe("/class-12/maths");
  });
  it("Class 12: a specific page is kept (a Class 12 paper they came from, or anything they asked for)", () => {
    expect(postAuthTargetFor("/class-12/chemistry/test-series", "12")).toBe("/class-12/chemistry/test-series");
    expect(postAuthTargetFor("/class-12/pricing", "12")).toBe("/class-12/pricing");
  });
  it("parity: the subject slugs match the class registry's Class 12 subjects", async () => {
    const { CLASS_SUBJECTS } = await import("../classes/registry");
    const slugs = CLASS_SUBJECTS.filter((e) => e.classLevel === "12").map((e) => e.slug).sort();
    expect(slugs).toEqual(["biology", "chemistry", "maths", "physics"]);
    for (const s of slugs) expect(class12SubjectOf(`/class-12/${s}`)).toBe(s);
  });
  it("helpers: subject of a path, general targets", () => {
    expect(class12SubjectOf("/class-12/biology?x=1")).toBe("biology");
    expect(class12SubjectOf("/class-12/pricing")).toBeNull();
    expect(class12SubjectOf("/practice/10/Maths")).toBeNull();
    expect(class12HomeFor(null, "/x", "/class-12/physics/notes")).toBe("/class-12/physics");
    expect(isGeneralTarget("/?utm_source=x")).toBe(true);
    expect(isGeneralTarget("/class-12")).toBe(false);
  });
});

describe("device copy — a routing hint keyed to the uid, never an entitlement", () => {
  it("cached per uid; another uid on the same device reads null, the device class is the last one", () => {
    cacheClass("u1", "12");
    expect(readCachedClass("u1")).toBe("12");
    expect(readCachedClass("u2")).toBeNull();
    expect(readDeviceClass()).toBe("12");
    const raw = window.localStorage.getItem(DEVICE_CLASS_KEY) || "";
    expect(raw).not.toMatch(/trial|premium|tier/i);
  });
  it("junk in storage reads as nothing", () => {
    window.localStorage.setItem(DEVICE_CLASS_KEY, "{bad");
    expect(readDeviceClass()).toBeNull();
    window.localStorage.setItem(DEVICE_CLASS_KEY, JSON.stringify({ u: "u1", c: "11" }));
    expect(readCachedClass("u1")).toBeNull();
  });
});

describe("server calls", () => {
  it("recordSignupClass: caches at once, POSTs {studentClass, mode:'signup'} with the Bearer token; one retry on 5xx", async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    let n = 0;
    const fetchImpl = async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      n += 1;
      return { status: n === 1 ? 503 : 204 };
    };
    await recordSignupClass("u1", "12", async () => "tok", fetchImpl, 0);
    expect(readCachedClass("u1")).toBe("12");
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toBe(STUDENT_CLASS_ENDPOINT);
    expect(JSON.parse(String(calls[0].init.body))).toEqual({ studentClass: "12", mode: "signup" });
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
  });
  it("recordSignupClass: a 409 is final (no retry)", async () => {
    const fetchImpl = vi.fn(async () => ({ status: 409 }));
    await recordSignupClass("u1", "10", async () => "tok", fetchImpl, 0);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it("switchStudentClass: mode 'switch', and the cache follows only a 204", async () => {
    cacheClass("u1", "10");
    expect(await switchStudentClass("u1", "12", async () => "tok", async () => ({ status: 500 }))).toBe(false);
    expect(readCachedClass("u1")).toBe("10");
    expect(await switchStudentClass("u1", "12", async () => "tok", async () => ({ status: 204 }))).toBe(true);
    expect(readCachedClass("u1")).toBe("12");
  });
  it("lookupStudentClass: server class cached; no record -> 10; a failure leaves the cache alone; once per uid", async () => {
    const fetchImpl = vi.fn(async () => ({ status: 200, json: async () => ({ ok: true, studentClass: "12" }) }));
    expect(await lookupStudentClass("u1", async () => "tok", fetchImpl)).toBe("12");
    expect(await lookupStudentClass("u1", async () => "tok", fetchImpl)).toBe("12");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(await lookupStudentClass("u2", async () => "tok", async () => ({ status: 200, json: async () => ({ ok: true, studentClass: null }) }))).toBe("10");
    cacheClass("u3", "12");
    expect(await lookupStudentClass("u3", async () => "tok", async () => ({ status: 500 }))).toBeNull();
    expect(readCachedClass("u3")).toBe("12");
  });
  it("★ the background lookup never caches 10 over a sign-up still posting 12 (waits for the write; no record keeps the sign-up class)", async () => {
    let release: () => void = () => undefined;
    const order: string[] = [];
    const fetchImpl = vi.fn(async (_url: string, init: RequestInit) => {
      if (init.method === "POST") {
        order.push("post-start");
        await new Promise<void>((r) => (release = r));
        order.push("post-end");
        return { status: 204 };
      }
      order.push("get");
      return { status: 200, json: async () => ({ ok: true, studentClass: null }) };
    });
    const write = recordSignupClass("new12", "12", async () => "tok", fetchImpl, 0);
    const look = lookupStudentClass("new12", async () => "tok", fetchImpl);
    await Promise.resolve();
    expect(order).toEqual(["post-start"]);
    release();
    await write;
    expect(await look).toBe("12");
    expect(order).toEqual(["post-start", "post-end", "get"]);
    expect(readCachedClass("new12")).toBe("12");
  });
  it("recordPostSignupLanding: a path only (query dropped); a 404 (source not yet written) is retried once", async () => {
    const bodies: unknown[] = [];
    let n = 0;
    const fetchImpl = async (url: string, init: RequestInit) => {
      expect(url).toBe(SIGNUP_LANDING_ENDPOINT);
      bodies.push(JSON.parse(String(init.body)));
      n += 1;
      return { status: n === 1 ? 404 : 204 };
    };
    await recordPostSignupLanding("/class-12/chemistry?utm_source=x#y", async () => "tok", fetchImpl, 0);
    expect(bodies).toEqual([{ path: "/class-12/chemistry" }, { path: "/class-12/chemistry" }]);
  });
});

describe("no trial for a Class 12 sign-up (owner ruling 19 Dec 2026 12:13)", () => {
  it("a Class 12 sign-up starts NO trial (activateTrial never called); a Class 10 one still does", async () => {
    vi.resetModules();
    const m = await import("./newAccountTrial");
    expect(m.startTrialForNewAccount("c12-user", "12")).toBe(false);
    expect(sub.activateTrial).not.toHaveBeenCalled();
    expect(m.startTrialForNewAccount("c10-user", "10")).toBe(true);
    expect(m.startTrialForNewAccount("c10-default")).toBe(true);
    expect(sub.activateTrial).toHaveBeenCalledTimes(2);
  });
});

describe("useClass12Home — never delays \"/\" (coordinator ruling on #2177)", () => {
  it("a device that never saw this student renders today's home at once (null on the FIRST render, no pending state)", async () => {
    const { renderHook } = await import("@testing-library/react");
    const { useClass12Home } = await import("./studentClass");
    const { result } = renderHook(() => useClass12Home("never-seen"));
    expect(result.current).toBeNull();
  });
  it("a cached Class 12 student is sent to the Class 12 home on the first render; Class 10 and signed-out are not", async () => {
    const { renderHook } = await import("@testing-library/react");
    const { useClass12Home } = await import("./studentClass");
    cacheClass("c12", "12");
    expect(renderHook(() => useClass12Home("c12")).result.current).toBe("/class-12");
    cacheClass("c10", "10");
    expect(renderHook(() => useClass12Home("c10")).result.current).toBeNull();
    expect(renderHook(() => useClass12Home(null)).result.current).toBeNull();
  });
});
