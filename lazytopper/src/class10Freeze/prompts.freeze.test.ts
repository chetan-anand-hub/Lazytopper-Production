/**
 * C10-FREEZE-1 · PART C — CLASS 10 AI PROMPTS.
 *
 * Every live server function that builds a model prompt containing "Class 10" (P12) is called with a
 * FIXED input and its exact output is pinned. The real CommonJS server modules are loaded with
 * createRequire (the pattern of src/components/parentReport/parentReportServerMirror.test.ts), so this
 * runs in the vitest suite that CI shards over every src/**\/*.test.ts. A new server/**\/*.test.cjs would
 * NOT run: server suites run only when named in a package.json `test:server:*` script, and
 * test:ci:docs-lane (a15) fails CI on any unwired one (P10).
 *
 * Pinned builders (builder · its production call site):
 *   grading      server/grading/prompt.cjs buildGradingContents · server/grading/core.cjs:358 (both grading paths)
 *   locate       server/grading/locate.cjs buildLocateContents  · server/grading/core.cjs:487
 *   tutor        server/prompts/tutorSystemPrompt.cjs buildTutorSystemPrompt · server/routes/tutor.cjs (handleTutorRequest)
 *   stepSolution server/routes/stepSolution.cjs generateModelSolution · stepSolution.cjs:739/867, adminSolutionCache.cjs:127
 *   detect       server/routes/checkSolution.cjs handleDetectQuestion (single read)   · route /api/detect-question
 *   detectTopics server/routes/checkSolution.cjs handleDetectTopics (purpose "topics") · same route
 *   warmPool     server/services/warmQuestionPool.cjs generateVariants (via runWarmPool) · scheduleWarmPool
 * The route-internal builders are driven through their exported factory with a stub model that records
 * the prompt it is sent (the harness of server/routes/checkSolution.test.cjs); fence nonces are fixed.
 *
 * FIXTURE: ./fixtures/prompts.json — { "<case>": <the exact model input> }. SERIALIZATION RECIPE: each
 * case value is the text the model receives: for a builder returning `contents`, the JSON of that
 * contents array (image parts replaced by the stub's marker); for a stubbed model call, the JSON of the
 * first call's `contents`; for the tutor, the returned system-prompt string. Re-derive by running this
 * file with C10_FREEZE_WRITE=1 (writes the fixture and skips the comparison) — only inside a
 * C10-FREEZE-UPDATE PR.
 *
 * FIXTURE UPDATE RULE: a fixture under src/class10Freeze/fixtures may change ONLY in a PR whose
 * title contains `C10-FREEZE-UPDATE` and whose body states the owner approved that Class 10 change.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import fixture from "./fixtures/prompts.json";

const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFn = (...a: any[]) => any;
const gradingPrompt = require("../../server/grading/prompt.cjs") as { buildGradingContents: AnyFn };
const locate = require("../../server/grading/locate.cjs") as { buildLocateContents: AnyFn };
const tutor = require("../../server/prompts/tutorSystemPrompt.cjs") as { buildTutorSystemPrompt: AnyFn };
const stepSolution = require("../../server/routes/stepSolution.cjs") as { generateModelSolution: AnyFn };
const checkSolution = require("../../server/routes/checkSolution.cjs") as { createCheckSolutionRoute: AnyFn };
const warm = require("../../server/services/warmQuestionPool.cjs") as { createWarmPoolRunner: AnyFn };

const RULE =
  "C10-FREEZE: live Class 10 behaviour no longer matches the committed fixture. A fixture under " +
  "src/class10Freeze/fixtures may change ONLY in a PR whose title contains C10-FREEZE-UPDATE and whose " +
  "body states the owner approved this Class 10 change.";

const WRITE = process.env.C10_FREEZE_WRITE === "1";
const NONCE = "c10freezenonce";
const IMAGE_PART = { inlineData: { mimeType: "stub", data: "stub" } };
const imagePart = () => IMAGE_PART;
// A fixed instant (ms) so the tutor's "today" never comes from the clock.
const FIXED_NOW_MS = 1796000000000;

const MATHS_Q = {
  qNumber: 1,
  questionText: "Find the HCF of 96 and 404 by the prime factorisation method. Hence, find their LCM.",
  marks: 3,
  topic: "real-numbers",
  topicLabel: "Real Numbers",
  textAnswer: "96 = 2^5 x 3, 404 = 2^2 x 101. HCF = 4. LCM = 96 x 404 / 4 = 9696.",
  solutionSteps: ["96 = 2^5 x 3 and 404 = 2^2 x 101", "HCF = 2^2 = 4", "LCM = (96 x 404) / 4 = 9696"],
  finalAnswer: "HCF 4, LCM 9696",
};
const SCIENCE_Q = {
  qNumber: 2,
  questionText: "Write the balanced chemical equation for the reaction of zinc with dilute sulphuric acid.",
  marks: 2,
  topic: "chemical-reactions-and-equations",
  topicLabel: "Chemical Reactions and Equations",
  textAnswer: "Zn + H2SO4 -> ZnSO4 + H2",
};
const MCQ_Q = {
  qNumber: 3,
  questionText: "The pH of a neutral solution at 25 C is (a) 0 (b) 7 (c) 14 (d) 1",
  marks: 1,
  objective: true,
  options: ["0", "7", "14", "1"],
  correctOption: "b",
  pickedOption: "b",
  section: "A",
};
const VOCAB = [
  { slug: "real-numbers", name: "Real Numbers", subject: "Maths" },
  { slug: "chemical-reactions-and-equations", name: "Chemical Reactions and Equations", subject: "Science" },
];

function lenientExtract(text: string) {
  try {
    const v = JSON.parse(text);
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

/** The checkSolution route with a recording stub model (server/routes/checkSolution.test.cjs harness). */
function routeHarness(reply: unknown) {
  const calls: { contents: unknown }[] = [];
  const route = checkSolution.createCheckSolutionRoute({
    sendJson: () => undefined,
    readJson: async (req: unknown) => req,
    callGemini: async (_model: string, contents: unknown) => {
      calls.push({ contents });
      return { text: JSON.stringify(reply), raw: {} };
    },
    GEMINI_MODEL: "c10-freeze-model",
    ACTIVE_PROVIDER: "test",
    isStubMode: () => false,
    extractJsonObjectFromText: lenientExtract,
    buildGeminiImagePart: imagePart,
    validateMentorImagePayload: () => ({ ok: true }),
    makeFenceNonce: () => NONCE,
    now: () => FIXED_NOW_MS,
  });
  return { route, calls };
}

async function buildLiveCases(): Promise<Record<string, string>> {
  const cases: Record<string, string> = {};
  const json = (v: unknown) => JSON.stringify(v);

  // grading — typed single question (Answer Checker single path shape)
  cases["grading.typed.maths.single"] = json(
    gradingPrompt.buildGradingContents({ questions: [MATHS_Q], subject: "Maths", nonce: NONCE, buildGeminiImagePart: imagePart }).contents,
  );
  // grading — typed multi-question set, Science (structured path shape)
  cases["grading.typed.science.set"] = json(
    gradingPrompt.buildGradingContents({ questions: [SCIENCE_Q, MCQ_Q], subject: "Science", nonce: NONCE, buildGeminiImagePart: imagePart }).contents,
  );
  // grading — one uploaded answer document (Chapter Test / Full Mock / multi-question upload shape)
  cases["grading.document.maths"] = json(
    gradingPrompt.buildGradingContents({
      questions: [{ ...MATHS_Q, textAnswer: "" }],
      subject: "Maths",
      document: { imageBase64: "c3R1Yg==", imageMimeType: "application/pdf" },
      nonce: NONCE,
      buildGeminiImagePart: imagePart,
    }).contents,
  );
  // grading — auto-detect head (subject unknown)
  cases["grading.typed.autoDetect"] = json(
    gradingPrompt.buildGradingContents({ questions: [MATHS_Q], subject: "", autoDetect: true, nonce: NONCE, buildGeminiImagePart: imagePart }).contents,
  );

  // locate
  cases["locate.pdf"] = json(
    locate.buildLocateContents({
      questions: [{ ...MATHS_Q, textAnswer: "" }, { ...SCIENCE_Q, textAnswer: "" }],
      document: { imageBase64: "c3R1Yg==", imageMimeType: "application/pdf" },
      nonce: NONCE,
      buildGeminiImagePart: imagePart,
    }),
  );

  // tutor — a chapter session, and the cold entry tutor.cjs builds with "Class 10 Maths and Science"
  cases["tutor.maths.chapter"] = tutor.buildTutorSystemPrompt({
    topicLabel: "Real Numbers",
    subject: "maths",
    concept: "HCF and LCM by prime factorisation",
    language: "English",
    nowMs: FIXED_NOW_MS,
  });
  // TUTOR-FIX-1219 — a chapter that can draw, with a graded brief: pins the DRAWINGS block and the whole-split line.
  cases["tutor.maths.drawSplit"] = tutor.buildTutorSystemPrompt({
    topicLabel: "Some Applications of Trigonometry",
    subject: "maths",
    language: "English",
    nowMs: FIXED_NOW_MS,
    drawKinds: ["heights"],
    brief: {
      hasData: true,
      windowLabel: "last 30 days",
      chapter: {
        name: "Some Applications of Trigonometry",
        marksLost: 7,
        byGroup: { knowledge: 0.5, careless: 2.5, examTechnique: 2.5, notAttempted: 1, unrecorded: 1.5 },
        topGroup: "careless",
      },
    },
  });
  cases["tutor.cold"] = tutor.buildTutorSystemPrompt({
    topicLabel: "Class 10 Maths and Science",
    subject: "",
    language: "English",
    nowMs: FIXED_NOW_MS,
  });

  // step solution (marking-scheme generation)
  for (const [name, fields] of [
    ["stepSolution.maths", { question: MATHS_Q.questionText, marks: 3, subject: "Maths", topic: "Real Numbers" }],
    ["stepSolution.science", { question: SCIENCE_Q.questionText, marks: 2, subject: "Science", topic: "Chemical Reactions and Equations" }],
    ["stepSolution.mcq", { question: MCQ_Q.questionText, marks: 1, subject: "Science", isObjective: true, existingAnswer: "(b) 7" }],
  ] as const) {
    const seen: unknown[] = [];
    await stepSolution
      .generateModelSolution(fields, {
        callGemini: async (_m: string, contents: unknown) => {
          seen.push(contents);
          return { text: "{}" };
        },
        GEMINI_MODEL: "c10-freeze-model",
        ACTIVE_PROVIDER: "test",
        extractJsonObjectFromText: lenientExtract,
      })
      .catch(() => null);
    cases[name] = json(seen[0]);
  }

  // detect question (single read, typed)
  {
    const h = routeHarness({ detectedMarks: 3, marksSource: "inferred", detectedSubject: "Maths", detectedTopic: "real-numbers", detectedObjective: false, questions: [] });
    await h.route.handleDetectQuestion({ question: MATHS_Q.questionText, topicVocabulary: VOCAB, acceptsV2: true }, {});
    cases["detect.question.typed"] = json(h.calls[0]?.contents);
  }
  // detect topics (purpose "topics")
  {
    const h = routeHarness({ topics: [] });
    await h.route.handleDetectQuestion(
      {
        purpose: "topics",
        topicVocabulary: VOCAB,
        questions: [
          { questionNumber: 1, questionText: MATHS_Q.questionText },
          { questionNumber: 2, questionText: SCIENCE_Q.questionText },
        ],
      },
      {},
    );
    cases["detect.topics"] = json(h.calls[0]?.contents);
  }

  // warm question pool (first generation call for one chapter)
  {
    const seen: unknown[] = [];
    const runner = warm.createWarmPoolRunner({
      callGemini: async (_m: string, contents: unknown) => {
        seen.push(contents);
        return { text: "[]" };
      },
      saveToPool: async () => undefined,
      GEMINI_MODEL: "c10-freeze-model",
      createPgPool: async () => ({
        query: async (sql: string) => (/SELECT COUNT/i.test(sql) ? { rows: [{ cnt: "0" }] } : { rows: [], rowCount: 0 }),
        on: () => undefined,
        end: async () => undefined,
      }),
      ensureSchema: async () => undefined,
    });
    await runner.runWarmPool({ delayMs: 0, topicKeys: { mathsTopicKeys: ["Real Numbers"], scienceTopicKeys: [] } });
    cases["warmPool.maths.first"] = json(seen[0]);
  }

  return cases;
}

let live: Record<string, string> = {};
beforeAll(async () => {
  live = await buildLiveCases();
  if (WRITE) {
    const out = {
      _recipe:
        "Each value is the exact model input for one fixed case (see src/class10Freeze/prompts.freeze.test.ts header). " +
        "Re-derive with C10_FREEZE_WRITE=1 pnpm --filter lazytopper exec vitest run src/class10Freeze/prompts.freeze.test.ts.",
      _updateRule:
        "May change ONLY in a PR whose title contains C10-FREEZE-UPDATE and whose body states the owner approved that Class 10 change.",
      cases: live,
    };
    writeFileSync(resolve(process.cwd(), "src/class10Freeze/fixtures/prompts.json"), JSON.stringify(out, null, 2) + "\n");
  }
}, 120000);

const pinned = (fixture as { cases: Record<string, string> }).cases;

describe("C10-FREEZE Part C · AI prompts", () => {
  it("the set of pinned prompt cases is exactly the live set", () => {
    if (WRITE) return;
    expect(Object.keys(live).sort(), `${RULE} [prompt case list]`).toEqual(Object.keys(pinned).sort());
  });

  for (const name of Object.keys(pinned)) {
    it(`prompt "${name}" is byte-identical to the fixture`, () => {
      if (WRITE) return;
      expect(typeof live[name], `case ${name} produced no prompt`).toBe("string");
      expect(live[name], `${RULE} [prompt ${name}]`).toBe(pinned[name]);
    });
  }

  it("non-vacuous: every pinned prompt is a real Class 10 prompt", () => {
    expect(Object.keys(pinned).length).toBeGreaterThanOrEqual(13);
    for (const [name, text] of Object.entries(pinned)) {
      expect(text.length, name).toBeGreaterThan(200);
      expect(text, name).toContain("Class 10");
    }
  });
});
