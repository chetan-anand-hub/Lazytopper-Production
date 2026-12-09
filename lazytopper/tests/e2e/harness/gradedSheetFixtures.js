// PDF-LIGHT-1 - the seven graded-sheet fixtures (synthetic, no student data), one per surface; copied from the GRADED-SHEET-V2
// sample tooling (#2003) so the size / width / last-page checks print the same sheets the owner reviewed.
const step = (n, o) => ({ stepNumber: n, description: "", studentWork: "", status: "correct", marksAwarded: 0, marksDeducted: 0, teacherAnnotation: "", mistakeType: null, correctedWorking: null, ...o });
const z = { conceptual: 0, calculation: 0, silly: 0, presentation: 0 };
const mlb = (o) => ({ conceptual: 0, calculation: 0, silly: 0, presentation: 0, unattempted: 0, untyped: 0, ...o });

const Q_STARCH = {
  questionText: "Meera kept a potted balsam plant in a dark cupboard for three days before testing its leaves for starch. Why should she NOT skip this step?",
  options: [
    "It removes the starch already stored in the leaves, so any starch found later must have been made during the experiment.",
    "It breaks down the chlorophyll in the leaves, so the colour given by iodine can be seen clearly.",
    "It makes the stomata open wider, so more carbon dioxide enters when the plant is moved into sunlight.",
    "It lets the plant absorb extra water, so photosynthesis is faster during the experiment.",
  ],
  answer: "It removes the starch already stored in the leaves, so any starch found later must have been made during the experiment.",
  solutionSteps: ["Destarching uses up the starch already in the leaf, so a positive iodine test later can only come from new photosynthesis."],
  finalAnswer: "(a)",
};
const Q_AR = {
  questionText: "Assertion (A): Fats are digested only in the small intestine.\nReason (R): Bile from the liver emulsifies fats in the small intestine so lipase can act on them.",
  options: [
    "Both A and R are true and R is the correct explanation of A.",
    "Both A and R are true but R is NOT the correct explanation of A.",
    "A is true but R is false.",
    "A is false but R is true.",
  ],
  answer: "Both A and R are true and R is the correct explanation of A.",
  solutionSteps: ["Fat digestion needs emulsification by bile and pancreatic lipase, both of which act in the small intestine."],
  finalAnswer: "(a)",
};
const Q_XYLEM = {
  questionText: "Name the tissue that transports (i) water and (ii) food in plants. State the direction of movement in each.",
  solutionSteps: ["(i) Xylem transports water and minerals, upward from roots to leaves.", "(ii) Phloem transports food (sucrose), in both directions (translocation)."],
  finalAnswer: "Xylem — water, upward; phloem — food, both directions",
};
const Q_NEPHRON = {
  questionText: "Describe how urine is formed in a nephron. Name the three main steps.",
  solutionSteps: [
    "Filtration: blood is filtered in the glomerulus into Bowman's capsule.",
    "Selective reabsorption: glucose, amino acids, salts and most water are reabsorbed in the tubule.",
    "Tubular secretion: urea and excess salts are added to the filtrate, which becomes urine.",
  ],
  finalAnswer: "Filtration → selective reabsorption → tubular secretion",
};
const Q_EXCH = {
  questionText: "Write the balanced chemical equation for photosynthesis and state two conditions it needs.",
  solutionSteps: ["6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O (in the presence of sunlight and chlorophyll)", "Conditions: sunlight, chlorophyll."],
  finalAnswer: "6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O; sunlight and chlorophyll",
};

const SOL_NEPHRON = { steps: [
  { description: "Filtration", working: "Blood is filtered in the glomerulus into Bowman's capsule.", marks: 1 },
  { description: "Selective reabsorption", working: "Glucose, amino acids, salts and most water are reabsorbed in the tubule.", marks: 1 },
  { description: "Tubular secretion", working: "Urea and excess salts are added to the filtrate, which becomes urine.", marks: 1 },
], totalMarks: 3 };
const SOL_XYLEM = { steps: [
  { description: "(i) Water", working: "Xylem — carries water and minerals upward from roots to leaves.", marks: 1 },
  { description: "(ii) Food", working: "Phloem — carries food (sucrose) in both directions (translocation).", marks: 1 },
], totalMarks: 2 };
const SOL_EXCH = { steps: [
  { description: "Equation", working: "6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O", marks: 1 },
  { description: "Conditions", working: "Sunlight and chlorophyll.", marks: 1 },
], totalMarks: 2 };

function wsQ(qNumber, section, marks, base, extra = {}) {
  return { qNumber, id: `ls-${qNumber}`, subject: "Science", topicKey: "life-processes", topicLabel: "Life Processes", section, marks, ...base, ...extra };
}

function totals(results) {
  const graded = results.filter((r) => !r.couldNotRead);
  return {
    totalQuestions: results.length,
    gradedCount: graded.length,
    pendingCount: results.length - graded.length,
    gradedMarksAwarded: graded.reduce((s, r) => s + (r.marksAwarded || 0), 0),
    gradedMarksTotal: graded.reduce((s, r) => s + r.totalMarks, 0),
    worksheetTotalMarks: results.reduce((s, r) => s + r.totalMarks, 0),
  };
}

/* ── Worksheet ── */
export function worksheetSheet() {
  const questions = [
    wsQ(1, "A", 1, Q_STARCH, { format: "MCQ", bankSection: "A" }),
    wsQ(2, "A", 1, Q_AR, { format: "Assertion-Reasoning", bankSection: "A" }),
    wsQ(3, "B", 2, Q_XYLEM, { format: "VSA", bankSection: "B" }),
    wsQ(4, "C", 3, Q_NEPHRON, { format: "Short", bankSection: "C" }),
    wsQ(5, "C", 3, Q_EXCH, { format: "Short", bankSection: "C" }),
  ];
  const results = [
    { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 1, objective: true, mistakeSummary: z, marksLostByType: mlb({}),
      annotatedSteps: [step(1, { description: "Option chosen", studentWork: "a", status: "correct", teacherAnnotation: "Right option." })],
      teacherNote: "Keeping the plant in the dark makes sure any starch found later was made during the experiment." },
    { qNumber: 2, couldNotRead: false, totalMarks: 1, marksAwarded: 0, objective: true, mistakeSummary: { ...z, conceptual: 1 }, marksLostByType: mlb({ conceptual: 1 }),
      annotatedSteps: [step(1, { description: "Option chosen", studentWork: "(b)", status: "incorrect", mistakeType: "conceptual", teacherAnnotation: "R does explain A: bile emulsifies fat so lipase can work.", correctedWorking: "(a) Both A and R are true and R is the correct explanation of A." })],
      teacherNote: "Read whether the Reason explains the Assertion, not only whether both are true." },
    { qNumber: 3, couldNotRead: false, totalMarks: 2, marksAwarded: 1, mistakeSummary: { ...z, conceptual: 1 }, marksLostByType: mlb({ conceptual: 1 }),
      annotatedSteps: [
        step(1, { description: "Water transport", studentWork: "Xylem carries water upward from roots", status: "correct", marksAwarded: 1, marksAvailable: 1, teacherAnnotation: "Correct tissue and direction." }),
        step(2, { description: "Food transport", studentWork: "Xylem also carries food down to roots", status: "incorrect", marksAwarded: 0, marksDeducted: 1, marksAvailable: 1, mistakeType: "conceptual", teacherAnnotation: "Food is carried by phloem, not xylem.", correctedWorking: "Phloem carries food (sucrose) in both directions." }),
      ],
      teacherNote: "Xylem = water up; phloem = food both ways. Learn the pair together." },
    { qNumber: 4, couldNotRead: false, totalMarks: 3, marksAwarded: 1.5, mistakeSummary: { ...z, conceptual: 1, presentation: 1 }, marksLostByType: mlb({ conceptual: 1, presentation: 0.5 }),
      annotatedSteps: [
        step(1, { description: "Filtration", studentWork: "Blood is filtered in glomerulus into Bowman's capsule", status: "correct", marksAwarded: 1, marksAvailable: 1, teacherAnnotation: "Correct." }),
        step(2, { description: "Selective reabsorption", studentWork: "Urea is reabsorbed back into blood", status: "incorrect", marksAwarded: 0, marksDeducted: 1, marksAvailable: 1, mistakeType: "conceptual", teacherAnnotation: "Useful substances are reabsorbed; urea is not.", correctedWorking: "Glucose, amino acids, salts and most water are reabsorbed." }),
        step(3, { description: "Tubular secretion", studentWork: "waste added", status: "partial", marksAwarded: 0.5, marksDeducted: 0.5, marksAvailable: 1, mistakeType: "presentation", teacherAnnotation: "Name the step and the substances.", correctedWorking: "Tubular secretion: urea and excess salts are added to the filtrate." }),
      ],
      teacherNote: "Filtration vs reabsorption is the usual mix-up — reabsorption takes back what the body needs." },
    { qNumber: 5, couldNotRead: false, totalMarks: 3, marksAwarded: 0, mistakeSummary: z, marksLostByType: mlb({ unattempted: 3 }),
      annotatedSteps: [step(1, { description: "Equation", status: "unattempted", marksAvailable: 2 }), step(2, { description: "Conditions", status: "unattempted", marksAvailable: 1 })] },
    { qNumber: 6, couldNotRead: true, totalMarks: 1, note: "The photo of this page was too blurred to read." },
  ];
  questions.push(wsQ(6, "A", 1, Q_STARCH, { format: "MCQ", bankSection: "A" }));
  const ws = { worksheetId: "ws-sample-1", createdAt: "2026-12-08T07:52:00Z", title: "Life Processes — Board exam mix", subject: "Science", grade: "10", sectionFilter: "All", totalMarks: 11, questions, code: "WS-S-LIFE-03", name: "Life Processes — Board exam mix" };
  const response = { ok: true, results, ...totals(results) };
  return { ws, response, name: ws.name, code: ws.code, coaching: "You scored 3.5 of 7 on the work we could read. Most marks went on concept mix-ups — revise xylem vs phloem and the three steps of urine formation.", kindLabel: "Worksheet", gradedAt: "2026-12-08T07:52:00Z" };
}

/* ── Chapter Test (objective rows scored locally; written rows graded) ── */
export function chapterTestSheet() {
  const questions = [
    wsQ(1, "A", 1, Q_STARCH, { format: "MCQ", bankSection: "A" }),
    wsQ(2, "A", 1, Q_AR, { format: "Assertion-Reasoning", bankSection: "A" }),
    wsQ(3, "B", 2, Q_XYLEM, { format: "VSA", bankSection: "B" }),
    wsQ(4, "C", 3, Q_NEPHRON, { format: "Short", bankSection: "C" }),
  ];
  const results = [
    { qNumber: 1, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: 1, annotatedSteps: [], mistakeSummary: z, teacherNote: "", marksLostByType: mlb({}), section: "A", sectionBasis: "bank", format: "MCQ" },
    { qNumber: 2, couldNotRead: false, ok: true, totalMarks: 1, marksAwarded: 0, annotatedSteps: [], mistakeSummary: z, teacherNote: "", marksLostByType: mlb({ untyped: 1 }), pickedOption: Q_AR.options[2], section: "A", sectionBasis: "bank", format: "Assertion-Reasoning" },
    worksheetSheet().response.results[2],
    worksheetSheet().response.results[3],
  ].map((r, i) => (i >= 2 ? { ...r, section: i === 2 ? "B" : "C", sectionBasis: "bank" } : r));
  const ws = { worksheetId: "ct-sample-1", createdAt: "2026-12-08T09:10:00Z", title: "Life Processes · Chapter Test", subject: "Science", grade: "10", sectionFilter: "All", totalMarks: 7, questions };
  const response = { ok: true, results, ...totals(results) };
  return { ws, response, name: "Life Processes · Chapter Test", code: "CT-S-LIFE-02", coaching: "You scored 3.5 of 7. One wrong Assertion-Reason pick and two concept mix-ups cost most marks.", kindLabel: "Chapter Test", gradedAt: "2026-12-08T09:10:00Z" };
}

/* ── Full Mock (long: ~24 questions, to prove page cuts never run through a line) ── */
export function fullMockSheet() {
  const base = [Q_STARCH, Q_AR, Q_XYLEM, Q_NEPHRON, Q_EXCH];
  const questions = [];
  const results = [];
  for (let i = 1; i <= 24; i += 1) {
    const kind = i <= 8 ? (i % 2 ? 0 : 1) : 2 + (i % 3);
    const b = base[kind];
    const marks = kind < 2 ? 1 : kind === 2 ? 2 : 3;
    const section = kind < 2 ? "A" : kind === 2 ? "B" : "C";
    questions.push(wsQ(i, section, marks, b, { format: kind === 0 ? "MCQ" : kind === 1 ? "Assertion-Reasoning" : "Short", bankSection: section }));
    if (i === 5 || i === 12) {
      results.push({ qNumber: i, couldNotRead: false, totalMarks: marks, marksAwarded: 0, annotatedSteps: [], mistakeSummary: z, teacherNote: "", marksLostByType: mlb({ unattempted: marks }), notFoundOnPages: true });
      continue;
    }
    if (kind < 2) {
      const right = i % 3 !== 0;
      results.push({ qNumber: i, couldNotRead: false, totalMarks: 1, marksAwarded: right ? 1 : 0, annotatedSteps: [], mistakeSummary: z, teacherNote: "", marksLostByType: mlb(right ? {} : { untyped: 1 }), ...(right ? {} : { pickedOption: b.options[1] }) });
    } else {
      const lost = i % 2 ? 1 : 0;
      const steps = b.solutionSteps.map((t, k) =>
        step(k + 1, {
          description: t.split(":")[0].slice(0, 40),
          studentWork: k === 0 && lost ? "The student wrote a partly correct line here, with the main idea but the wrong tissue named for the second part of the answer." : t,
          status: k === 0 && lost ? "incorrect" : "correct",
          marksAwarded: k === 0 && lost ? 0 : marks / b.solutionSteps.length,
          marksDeducted: k === 0 && lost ? marks / b.solutionSteps.length : 0,
          marksAvailable: marks / b.solutionSteps.length,
          mistakeType: k === 0 && lost ? "conceptual" : null,
          teacherAnnotation: k === 0 && lost ? "This names the wrong process; re-read the step in the model answer." : "Correct.",
          correctedWorking: k === 0 && lost ? t : null,
        }),
      );
      const awarded = steps.reduce((s, x) => s + x.marksAwarded, 0);
      results.push({ qNumber: i, couldNotRead: false, totalMarks: marks, marksAwarded: Math.round(awarded * 100) / 100, annotatedSteps: steps, mistakeSummary: { ...z, conceptual: lost }, marksLostByType: mlb({ conceptual: Math.round((marks - awarded) * 100) / 100 }), teacherNote: lost ? "Go back to the model answer for this step and write it out once from memory." : "Well answered." });
    }
  }
  const total = questions.reduce((s, q) => s + q.marks, 0);
  const ws = { worksheetId: "fm-sample-1", createdAt: "2026-12-08T10:00:00Z", title: "Science · Full Mock 3", subject: "Science", grade: "10", sectionFilter: "All", totalMarks: total, questions };
  const response = { ok: true, results, ...totals(results) };
  return { ws, response, name: "Science · Full Mock 3", code: "FM-S-03", coaching: "Most marks went on concept mix-ups in Section C — practise the chapters that cost you marks.", kindLabel: "Full Mock", gradedAt: "2026-12-08T10:00:00Z" };
}

/* ── Quick Practice (picks stored beside the results) ── */
export function quickPracticeInput() {
  const questions = [
    { id: "ls-1", marks: 1, section: "A", topicKey: "life-processes", topicLabel: "Life Processes", ...Q_STARCH },
    { id: "ls-2", marks: 1, section: "A", topicKey: "life-processes", topicLabel: "Life Processes", ...Q_AR },
    { id: "ls-3", marks: 2, section: "B", topicKey: "life-processes", topicLabel: "Life Processes", ...Q_XYLEM },
  ];
  const results = [
    { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, annotatedSteps: [], mistakeSummary: z, teacherNote: "", marksLostByType: mlb({ untyped: 1 }), pickedOption: Q_STARCH.options[2], format: "MCQ" },
    { qNumber: 2, couldNotRead: false, totalMarks: 1, marksAwarded: 1, annotatedSteps: [], mistakeSummary: z, teacherNote: "", marksLostByType: mlb({}), pickedOption: Q_AR.options[0], format: "Assertion-Reasoning" },
    worksheetSheet().response.results[2],
  ];
  return { questions, response: { ok: true, results, ...totals(results) }, name: "Life Processes · Quick Practice", code: "QP-S-LIFE-07", subject: "Science", createdAt: "2026-12-08T11:30:00Z" };
}

/* ── Answer Checker / Important Questions — through the REAL builders (re-review): the server's CheckSolutionResponse →
   singleCheckToWorksheetResponse / buildIqCheckRecord → storedCheckImprovePrintProps. Nothing is injected into the sheet. ── */
function csr(o) {
  return { ok: true, percentage: Math.round((o.marksAwarded / o.totalMarks) * 100), mistakeSummary: z, teacherNote: "", annotatedSteps: [], ...o };
}
export function acSingleCsr() {
  const g = worksheetSheet().response.results[3];
  return { text: Q_NEPHRON.questionText, csr: csr({ totalMarks: 3, marksAwarded: 1.5, annotatedSteps: g.annotatedSteps, mistakeSummary: g.mistakeSummary, teacherNote: g.teacherNote, marksLostByType: g.marksLostByType, modelSolution: SOL_NEPHRON }) };
}
export function acMultiResponse() {
  const r = worksheetSheet().response.results;
  const results = [
    { qNumber: 1, couldNotRead: false, totalMarks: 1, marksAwarded: 0, objective: true, annotatedSteps: r[1].annotatedSteps, mistakeSummary: r[1].mistakeSummary, teacherNote: r[1].teacherNote, marksLostByType: r[1].marksLostByType },
    { qNumber: 2, couldNotRead: false, totalMarks: 2, marksAwarded: 1, annotatedSteps: r[2].annotatedSteps, mistakeSummary: r[2].mistakeSummary, teacherNote: r[2].teacherNote, marksLostByType: r[2].marksLostByType, modelSolution: SOL_XYLEM },
    { qNumber: 3, couldNotRead: false, totalMarks: 2, marksAwarded: 0, mistakeSummary: z, marksLostByType: mlb({ unattempted: 2 }), teacherNote: "",
      annotatedSteps: [step(1, { description: "Equation", status: "unattempted", marksAvailable: 1 }), step(2, { description: "Conditions", status: "unattempted", marksAvailable: 1 })], modelSolution: SOL_EXCH },
    { qNumber: 4, couldNotRead: true, totalMarks: 3, note: "The photo of this page was too blurred to read." },
  ];
  const texts = [`${Q_AR.questionText}\n(a) ${Q_AR.options[0]}\n(b) ${Q_AR.options[1]}\n(c) ${Q_AR.options[2]}\n(d) ${Q_AR.options[3]}`, Q_XYLEM.questionText, Q_EXCH.questionText, Q_NEPHRON.questionText];
  return { response: { ok: true, results, ...totals(results) }, texts };
}
export function iqCsr() {
  const g = worksheetSheet().response.results[2];
  return { text: Q_XYLEM.questionText, csr: csr({ totalMarks: 2, marksAwarded: 1, annotatedSteps: g.annotatedSteps, mistakeSummary: g.mistakeSummary, teacherNote: g.teacherNote, marksLostByType: g.marksLostByType, modelSolution: SOL_XYLEM }) };
}
