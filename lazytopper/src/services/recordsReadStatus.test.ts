/**
 * TS-VERSION-1 - the Test Series pages serve a paper's ORIGINAL version unless the student's record history was read from the server:
 * a probe answer (true / false) = readable; null (error, offline cache, no Firestore) or a throw = NOT readable; signed out = readable
 * (local records are the whole history).
 */
import { describe, expect, it } from "vitest";
import { cloudHistoryReadable } from "./recordsReadStatus";

describe("TS-VERSION-1 cloudHistoryReadable", () => {
  it("a server answer (has records / has none) is readable", async () => {
    expect(await cloudHistoryReadable("u1", async () => true)).toBe(true);
    expect(await cloudHistoryReadable("u1", async () => false)).toBe(true);
  });
  it("could-not-tell (null) or a throwing probe is NOT readable -> the page serves version 1", async () => {
    expect(await cloudHistoryReadable("u1", async () => null)).toBe(false);
    expect(await cloudHistoryReadable("u1", async () => { throw new Error("unavailable"); })).toBe(false);
  });
  it("signed out, the local records are the whole history (no probe is made)", async () => {
    let asked = false;
    const probe = async () => { asked = true; return null; };
    expect(await cloudHistoryReadable(null, probe)).toBe(true);
    expect(await cloudHistoryReadable("anonymous", probe)).toBe(true);
    expect(asked).toBe(false);
  });
});
