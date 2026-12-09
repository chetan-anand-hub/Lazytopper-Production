// SUBJECT-SCOPE-1 — the ONE config: the client mirror equals server/grading/subjectScope.cjs, and the
// student copy both sides build from it is the same string.
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { OUT_OF_SCOPE_COPY, SCOPE_SUBJECTS_PHRASE } from "../lib/mistakeDisplay";
import { CLASS_PHRASE, OUT_OF_SCOPE_ROW_COPY, SUBJECT_SCOPE, SUBJECTS_PHRASE, cleanOtherName, outOfScopeMessage } from "./subjectScope";

const require = createRequire(import.meta.url);
const server = require("../../server/grading/subjectScope.cjs") as {
  scopeConfigForParity: () => unknown;
  SUBJECTS_PHRASE: string;
  CLASS_PHRASE: string;
  OUT_OF_SCOPE_ROW_COPY: string;
  outOfScopeMessage: (s: string | null) => string;
  cleanOtherName: (s: string | null) => string | null;
};

describe("SUBJECT-SCOPE-1 config parity", () => {
  it("client and server name the same board, classes and subjects", () => {
    expect(JSON.parse(JSON.stringify(SUBJECT_SCOPE))).toEqual(server.scopeConfigForParity());
  });
  it("today's scope (owner, 9 Dec 2026): CBSE Class 10 Maths and Science — no subject added in this lane", () => {
    expect(SUBJECT_SCOPE).toEqual({ board: "CBSE", classLevels: [10], subjects: ["Maths", "Science"] });
    expect(SUBJECTS_PHRASE).toBe("Maths and Science");
    expect(CLASS_PHRASE).toBe("Class 10");
  });
  it("the phrases, the row copy and the single-question message are identical on both sides", () => {
    expect(SUBJECTS_PHRASE).toBe(server.SUBJECTS_PHRASE);
    expect(CLASS_PHRASE).toBe(server.CLASS_PHRASE);
    expect(OUT_OF_SCOPE_ROW_COPY).toBe(server.OUT_OF_SCOPE_ROW_COPY);
    for (const s of ["History", "English", "Economics", "Political Science", null, "", "<subject>", "Other stuff that is far too long to be a subject name at all"]) {
      expect(outOfScopeMessage(s)).toBe(server.outOfScopeMessage(s));
      expect(cleanOtherName(s)).toBe(server.cleanOtherName(s));
    }
  });
  it("lib/mistakeDisplay's mirror (it has no runtime imports) equals the config", () => {
    expect(SCOPE_SUBJECTS_PHRASE).toBe(SUBJECTS_PHRASE);
    expect(OUT_OF_SCOPE_COPY).toBe(OUT_OF_SCOPE_ROW_COPY);
  });
  it("the owner's message, verbatim", () => {
    expect(outOfScopeMessage("History")).toBe("LazyTopper checks Class 10 Maths and Science answers for now — this looks like a History question.");
    expect(outOfScopeMessage("English")).toBe("LazyTopper checks Class 10 Maths and Science answers for now — this looks like an English question.");
    expect(outOfScopeMessage("History", 3)).toBe("LazyTopper checks Class 10 Maths and Science answers for now — these look like History questions.");
    expect(outOfScopeMessage(null, 2)).toBe("LazyTopper checks Class 10 Maths and Science answers for now — these questions look like they are from other subjects.");
    expect(OUT_OF_SCOPE_ROW_COPY).toBe("Not checked — outside Maths and Science");
  });
});
