# Class 12 Biology grading conventions: evidence (BIO-GRADER-1, 26 Dec 2026)

The prompt text is `CLASS12_BIO_RULES` in `server/grading/rules.cjs`. `prompt.cjs` renders it only for a Class 12 Biology paper: one whose
questions carry `examClass: 12` and `examSubject: 'biology'`. `routes/checkSolution.cjs` sets both server-side from the Test Series
admission (family `c12-bio`, `testSeriesChecks.examSubjectOfPaper`); the client cannot set them. Maths, Chemistry and Physics papers keep
their own blocks byte for byte, and a Class 10 request never contains any of them.

All thirty Biology marking schemes in the staged folder have a text layer. Every one was searched for its marking notes (mark, award, deduct,
accept, any, label, unit, spelling, polarity), and the pages cited below were read. "p." is the PDF page. Figures in the schemes are
images, so what a figure shows is taken only from the marks and notes printed beside it.

| Key | Official CBSE marking scheme, Biology 044, Class XII |
|---|---|
| **B23-1, B23-3, B23-5** | Board 2023, 57/1/1, 57/3/1, 57/5/1 |
| **B24-1 … B24-5** | Board 2024, 57/1/1 … 57/5/1 |
| **B24-S** | Supplementary 2024, 57/S/1 |
| **B25-1, -2, -4, -5, -6, -7** | Board 2025, 57/1/1, 57/2/1, 57/4/1, 57/5/1, 57/6/1, 57/7/1 |
| **B25-S** | Supplementary 2025, 57/S/1 |
| **B26-1 … B26-5** | Board 2026, 57/1/1 … 57/5/1 |
| **B26-S** | Supplementary 2026, 57/7/1 |
| **S23 … S27** | Sample paper schemes 2022-23 … 2026-27 |
| **A23, A24a, A24b** | Additional Practice Questions schemes 2022-23; 2023-24 Set 1; Set 2 |

G.I. = the General Instructions printed at the front of every board scheme (B25-1 p.1-2).

| # | Convention | Source: what the scheme shows |
|---|---|---|
| B1 | Own expression; alternatives; other examples | G.I. 4, B25-1 p.1: the scheme "carries only suggested value points"; "The students can have their own expression and if the expression is correct, the due marks should be awarded accordingly." B25-1 Q24 p.6: "any other relevant example". A23 p.2: "Accept any other valid answer". |
| B2 | Independent value points, mostly ½; a wrong one costs only itself; follow the printed share | "½ x4" B25-1 Q18 p.4; "½ ×6" B23-5 Q24 p.5. "If any two genotypes are correct then award 1 mark" B23-3 Q29 p.7, "Award 1 mark if any two are correct" B23-3 Q30 p.7, B24-S Q19 p.4 (the block shortens it: "If any two … are correct then award 1 mark"). G.I. 13, B25-1 p.2 lists as an examiner's error: "Half or a part of answer marked correct and the rest as wrong, but no marks awarded." |
| B3 | "Any N" is a cap; with more points than asked, only the first N written are marked | Caps: "(Any two uses)" B25-1 Q17 p.4; "(Any four features)" B24-3 p.5; "(Any two)" B23-1 Q24 p.5. **Which points count when a student writes more is printed in no scheme. FIRST N is OUR CONVENTION, the same as Chemistry K2** (coordinator, 26 Dec 2026; the owner may change it). Labels on one drawing have no order, so the right ones count up to the cap (**our convention**). Contradictory statements earning nothing is **our convention**, from the Science fact check. |
| B4 | Where the point is a name, the name; essential words; spelling not marked | Names: "Nucleosome" ½ B25-1 Q25 p.7; "Corpus luteum" ½ B25-1 Q29 p.8. "No marks to be awarded if stop codon is not mentioned" A23 Q32 p.7; "Do not award marks if the level is not mentioned." A24a Q23 p.3. **Spelling:** no scheme read has any note on spelling, for or against. Not marking it is the rulebook's MEDIUM rule; a word that is a different term is the rulebook's Science fact check. |
| B5 | Name and function are two shares; a function counts only for its own structure | "Half mark each if only name of process Emasculation and Bagging is mentioned" B23-5 Q25 p.5 (block: "Half mark each if only name of process … is mentioned"). "Luteinising hormone /LH , helps in ovulation" ½+½ B25-1 Q29 p.8. "Marks to be given to two correct labeling with their respective correct function only" B24-4 Q22 p.5. "any correct four labellings with their respective function" B24-5 Q32 p.12. "½ mark for name of byproduct and ½ mark for its use" B26-3 Q27 p.7. "Award one mark for any one organism with its correct contribution" B26-1 Q33 p.11. |
| B6 | Labels ½ each up to the cap; the drawing its own share only where printed; an absent diagram loses its points once | Labels only: "½ mark for any 6 correct labelling" B26-4 Q31 p.11; "Any four parts labelling" B23-5 Q31 p.8; "Award ½ marks for each correct labelling" B26-2 Q24 p.6; "Any four correctly labelled parts" B25-2 Q31 p.9. Drawing and labels: "Diagram= ½, Any correct labelling =½×5" B26-3 Q26 p.7; "1 mark for correct diagram and 1 mark each for correct labelling" B24-3 Q22 p.6; "Award 1 mark for diagram of inverted pyramid of biomass, and 1 mark for correct trophic level" B25-4 Q21 p.5; "½ mark for correct pyramid, ½ mark for correct trophic level, ½ mark for correct representation of energy levels" B25-2 Q21 p.5; graph: "1/2 mark each for both axis and 1 mark for correct graph" B25-6 Q33 p.10. No scheme deducts anything beyond the diagram's own points (G.I. 10), so the rulebook's second D2 deduction is dropped here. **No scheme says what labels without any drawing earn.** |
| B7 | A diagram, flow chart, table or cross earns what sentences earn; stages of a process | "Marks to be allotted if the key words are depicted in the diagram in lieu of explanation" B25-5 Q31 p.8 (also p.9); "Marks to be allotted if the key points are depicted in the form of the diagram" B25-4 Q32 p.10; "Correct diagram with labelling or correct explanation with diagram to be considered" B25-2 Q25 p.6; "Marks to be awarded if the above points are represented in the form of a table or cross" B24-3 Q32 p.11; "Award marks if the answer is presented as a flowchart or diagram" A24a p.4. Stages: "Award ½ mark for representing each process" B26-S Q19 p.4; "1 Mark for correct sequence" B25-6 Q17 p.4. |
| B8 | The bank row's figure spec is a check list, not a template | **Our convention**, as Physics P8; from B1 and the rulebook's D4. |
| B9 | Crosses: parents, gametes, F1, F2 / Punnett, ratio are separate; other symbols; equal forms | Parents ½, gametes ½, F1 ½, selfing ½, F2 gametes and square 2: B23-1 Q31 p.8 ("Male and Female gametes along with Punnett square are to be awarded two marks"). Gametes ½ + ½, phenotypic ratio ½ + ½: B23-3 Q32 p.9. "½ mark for the correct cross and ½ mark for the correct ratio" B25-1 Q33 p.11; "one mark each for correct phenotype and genotype" B24-2 Q32 p.9; "Any three self cross shown and explained with genotypic and phenotypic ratio" B24-1 Q32 p.11; "Award 1 mark to each cross" B26-S Q23 p.5. "accept other symbols used for the same" B23-3 Q29 p.7. "6:6:2:2 OR 3:3:1:1" S27 Q24 p.4; "1/16 or 6.25 %" S26 Q24 p.4. One slip charged once: G.I. 10. **Wrong inheritance pattern = "conceptual"** is the CLAUDE.md §13 ruler. |
| B10 | Differences: one point per corresponding pair | "any two corresponding differences" B24-2 Q18 p.4; "Any two corresponding points" B24-4 Q20 p.4; "Any two corresponding differentiation points" B24-3 Q33 p.13; "1 mark for any one correct difference" B25-1 Q25 p.7. "compare and contrast include both similarities and differences" B25-1 Q28 p.8. **One-sided = nothing** is our reading of "corresponding". |
| B11 | Claim and reason are separate shares unless the scheme ties them | "No" ½, reason ½ B26-3 Q25 p.7; "Yes, there is no need of inoculum as …" ½+½ B26-3 Q27 p.7. Tied: "No marks are to be awarded if the reason is not mentioned" A23 Q32 p.7. **No scheme says what a reason earns beside a wrong claim: our convention.** |
| B12 | Polarity | "1 mark for polarity and 1 mark for correct sequence" B24-3 Q29 p.10; "No marks will be awarded if polarity is not correctly shown" B24-5 Q26 p.8; "Award marks for continuous and discontinuous synthesis only when polarity is correct." B25-S Q24 p.6. |
| B13 | Numericals: relation, each value, answer; one slip charged once; equal forms | Hardy-Weinberg, 1 mark per value: S25 Q29 p.8 (q = 0.63; p = 0.37; 2pq = 0.47; p² = 0.14), ½ per step A23 Q25 p.3. "GPP - R = NPP [0.5 marks]", "R = 2000 g C/m²/year [0.5 marks]" A24a Q21 p.3. Population density ½+½ B25-1 Q30 p.8. G.I. 10, B25-1 p.2, in every board scheme read: "No marks to be deducted for the cumulative effect of an error. It should be penalized only once." Percent = decimal: "2×0.4×0.6=0.48=48%" B26-3 p.4. The relation as its own ½: "GPP - R = NPP [0.5 marks]" A24a Q21 p.3. **Losing it only when neither written nor applied is OUR CONVENTION** (owner, 26 Dec 2026: ½ marks as in Physics P2 and Chemistry K6). |
| B14 | A missing or wrong unit: ½ once per question; a pure number owes none | **OUR CONVENTION: the shared UNITS rule of every subject** (CLAUDE.md §13, Physics P4, Chemistry K7; owner, 26 Dec 2026). The 044 schemes print units with their values (A24a p.3; "85367 KJm-2y-1" S24 Q21 p.2; "10J" B25-2 Q21 p.5) but neither pay, deduct for nor waive them. |

State symbols, ray arrows and balancing: no 044 scheme read pays or deducts for them; state symbols are never charged on a Biology paper.

## The Class 12 set-up ruling (12 Dec 2026)

A wrong set-up loses the forming step and the steps that depend on it. Every value point of a Biology answer is separate (B2), so on a
Biology paper the ruling reaches only a numerical worked from a wrong relation. OWNER TO CONFIRM this limit.

## Server rules (`c12Bio.cjs`, called from `postprocess.cjs` only under `R.isC12Bio`)

The Class 12 checks were keyed on `examClass 12` alone, so they reached Biology whatever the prompt said. On a Biology question:

- **Wrong relation:** a later line loses its marks only if it rests on the wrong relation: it reads its symbol or a value the question does not give, or
  puts numbers into it for the same quantity ("R = GPP + NPP", then "4000 + 2000 = 6000" or "Respiration = …"). Position, comments and the verdict on
  the final answer are not evidence, and a value the key gives for the SAME quantity is kept.
- **Error carried forward, miscopy at ½:** the same test the other way: "p = 0.47" (slip), then "2pq = 0.59", earns its mark. Where the line can be checked
  against the student's own values it must agree, and a comment that names the line's own fault ("p² is p × p, not 2p") stops it.
- **Units (B14):** the shared unit ruling and its comment. Biology adds only which numbers owe a unit (the key value has one, READ FROM THE KEY, or the question asks) and
  that a lost scheme point for the unit is the one charge. "Transcription unit" is not a unit.
- **Relation not written (B13):** its point is given back if a right substitution applies it, or if the scheme pays no such point; else it is
  lost as "presentation" when the rest of the part is right.
- **Exam-technique cap (1 mark):** only the unit, the medium and a lay term count. One-sided differences, polarity, a misplaced stage and labels
  are value points and are never paid back.
- **Printed caps:** a cap that is not certain does nothing. A reply worth no more than the question is never touched. Beyond that, a part, the "Labels:"
  steps or a lone "any N" are held to their printed marks only if every other point of the key is already matched in full: parts only when the key is one plain
  run with nothing nested; a label only when the step's description starts with "Label"; "any N" without parts only when no other point of the key has
  its size. Tested: a perfect reply to every row of the bank, grouped six ways, keeps full marks.
  *Not enforced:* "any N" beside other points of the same part or of the same size, and nested parts. The question total still caps them, and B3 tells the marker.
- **First N (B3)** rests on the prompt alone: the reply does not say in what order the points were written. The live set tests it three times.
- **Final value:** compared only when the key is one number.
- **Medium:** a "culture medium" is not the language of the answer.
- **Mistake type:** a point left out is not "working not shown", and a loss does not take the type of an earlier one.

Unchanged: the objective rule (0 or full on the option alone), the 1-mark rule, departures, Hinglish −½, the comment/tick checks.

## Surfaces (CLAUDE.md §4a)

| Surface | Reached? | Call site |
|---|---|---|
| Chapter Test | **Yes** | `chapterTestGradeService.ts` → `/api/grade-worksheet` → `handleGradeWorksheet` (admission stamps the questions) → `core.gradeSet` |
| Full Mock | **Yes** | `fullMockGradeService.ts` → the same route and stamp |
| Answer Checker, single | No | `handleCheckSolution` never stamps Class 12 (pinned in `c12BioProduct.test.cjs`) |
| Answer Checker, multi-question | No | `/api/grade-worksheet` without a Test Series admission: no stamp |
| Worksheet | No | as above |
| Quick Practice | No | as above |

The last four have no trusted Class 12 signal for any subject. Both paths share one prompt builder, so the block would follow the stamp there.

## Rollback

`GRADER_C12_BIO_RULES_DISABLED=1` (or `GRADER_C12_RULES_DISABLED=1`) at process start: no block, the shared sentences, no Biology branch.

## Not covered (open)

- Internal choice "attempted both, keep the higher" (G.I. 9; G.I. 17 of 2026) needs a server rule, as for Chemistry and Physics.
- Live set prepared, NOT RUN: `scripts/grading/c12Eval.biology.typed.json` (20 answers).
