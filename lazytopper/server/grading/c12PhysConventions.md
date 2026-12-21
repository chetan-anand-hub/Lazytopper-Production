# Class 12 Physics grading conventions — evidence (PHYS-GRADER-1, 20 Dec 2026)

The prompt text is `CLASS12_PHYS_RULES` in `server/grading/rules.cjs`. `prompt.cjs` renders it only for a Class 12 Physics paper,
meaning one whose questions carry `examClass: 12` and `examSubject: 'physics'`. `routes/checkSolution.cjs` sets both flags
server-side from the Test Series admission, whose subject comes from the manifest family through
`testSeriesChecks.examSubjectOfPaper` (the family `c12-phys`, `C12_PHYS_FAMILY`); the client cannot set them. The product lane
registers `c12-phys` in `FAMILIES` with its SKU; until then no paper is stamped Physics. A Class 12 Maths paper keeps
`CLASS12_MATHS_RULES` and a Chemistry paper `CLASS12_CHEM_RULES`, byte for byte; a Class 10 request never contains any of them.

On a Physics question the question block also carries the row's `solutionFigureSpec` (the text spec of the model answer's figure,
the counterpart of the structure text a Chemistry row keeps in its steps; capped at 900 characters, above the bank's longest spec of 840) as "Reference diagram (model answer)", so the model
can compare a drawn figure with it (P8).

The marking schemes were read with pymupdf (text layer). "p." is the PDF page number.

| Key | Official CBSE document (staged copy) |
|---|---|
| **P23a** | `MS_2023_55-1.pdf`: Marking Scheme, Senior School Certificate Examination 2023, Physics 042, Q.P. 55/1 sets |
| **P23b** | `MS_2023_55-2.pdf`: Marking Scheme, Senior School Certificate Examination 2023, Physics 042, Q.P. 55/2 sets |
| **P23c** | `MS_2023_55-3-1_only.pdf`: Marking Scheme, Senior School Certificate Examination 2023, Physics 042, Q.P. 55/3/1 |
| **P23d** | `MS_2023_55-4.pdf`: Marking Scheme, Senior School Certificate Examination 2023, Physics 042, Q.P. 55/4 sets |
| **P24a** | `MS_2024_55-1-1_only.pdf`: Marking Scheme, Senior School Certificate Examination 2024, Physics 042, Q.P. 55/1/1 |
| **P24b** | `MS_2024_55-2.pdf`: Marking Scheme, Senior School Certificate Examination 2024, Physics 042, Q.P. 55/2 sets |
| **P24c** | `MS_2024_55-3.pdf`: Marking Scheme, Senior School Certificate Examination 2024, Physics 042, Q.P. 55/3 sets |
| **P25e** | `MS_2025_55-5.pdf`: Marking Scheme, Senior School Certificate Examination 2025, Physics 042, Q.P. 55/5 sets |
| **P25f** | `MS_2025_55-6.pdf`: Marking Scheme, Senior School Certificate Examination 2025, Physics 042, Q.P. 55/6 sets |
| **P25g** | `MS_2025_55-7.pdf`: Marking Scheme, Senior School Certificate Examination 2025, Physics 042, Q.P. 55/7 sets |
| **A24** | `C12_Physics_APQ_2023-24_Set1_MS.pdf`: CBSE Additional Practice Questions marking scheme, Physics 042, Class XII 2023-24, Set 1 |
| **A24b** | `C12_Physics_APQ_2023-24_Set2_MS.pdf`: CBSE Additional Practice Questions marking scheme, Physics 042, Class XII 2023-24, Set 2 |
| **Q27** | `MS_SQP_2026-27.pdf`: CBSE Sample Question Paper Marking Scheme, Physics 042, Class XII 2026-27 |
| **S27** | `SQP_2026-27.pdf`: CBSE Sample Question Paper, Physics 042, Class XII 2026-27 (General Instructions) |

| # | Convention (prompt) | Source: what the scheme shows |
|---|---|---|
| P1 | The student's own correct expression earns the marks; a correct alternative method earns full credit | P24a p.1 General Instruction 4: "The students can have their own expression and if the expression is correct, the due marks should be awarded accordingly." P23d p.8: "Give full credit if done by any other method." P25g p.4: "Award full credit if correctly concluded by any other method." P24b p.4: "Award full credit of this part for all other alternative correct methods". |
| P2 | The correct formula / relation is its own point and is earned even when the rest is wrong; a wrong formula earns nothing | A24 p.7: "(1 mark for correct formula. 0.5 marks for substitution. 0.5 mark for the calculation. 1 mark for the correct answer)". P24b p.12 and p.45: "(Award ½ mark for writing the formula only.)"; P24b p.30: "(Award ½ marks for writing the formula only.)" P25g p.9: "(Note: Please award ½ mark of this part if a child writes the expression only)". A24 p.2: "Lens maker's formula (0.5 marks)". |
| P3 | A wrong value carried correctly earns the later steps (penalised once) | P24a p.2 General Instruction 10: "No marks to be deducted for the cumulative effect of an error. It should be penalized only once." (The same instruction is printed in every 2023-2025 scheme above.) |
| P4 | The final numerical answer carries its unit; a missing or wrong unit loses ½ once (UNITS, CLAUDE.md §13); every correct form of the unit is accepted; an S.I. unit asked for is its own point | A24 p.7: "(1 mark for the correct answer with the unit. Accept any correct unit.)" P23d p.13: "S.I. Unit: (ohm)-1-m-1 or S-m-1". P23d p.12: "(i) Definition & S.I. Unit 1+½". **The ½ figure is the CLAUDE.md §13 doctrine and the UNITS rule of the rulebook**: no Physics scheme read prints a "deduct ½ for unit" note as the Chemistry schemes do. |
| P5 | No calculators: a value that agrees with the key after rounding, or comes from the given rounded constants, is equal; significant figures / decimal places are never a fault unless the question asks for them | S27 p.1 General Instruction 6: "Use of calculators is not allowed." S27 p.1 General Instruction 7 lists rounded constants (c = 3 × 10⁸ m/s, e = 1.6 × 10⁻¹⁹ C, h = 6.63 × 10⁻³⁴ J s). Q27 p.6: "B= Δm × 931.5 = 0.13251 × 931.5 ≈ 123.4 MeV", "≈ 7.71 MeV". Q27 p.9: "≈5 eV". No scheme read marks significant figures. **Not deducting for significant figures is our reading of these keys** (they print rounded values with "≈" and never a significant-figure mark). |
| P6 | Ray optics is worked in the Cartesian sign convention; conventions mixed in one solution are a wrong set-up ("conceptual"); the nature of the image is its own point where asked | P23b p.13 Q33(a)(ii): "m = +3 , f = -12 cm , u = ?" with the mirror formula, "u = - 8 cm". P23a p.20: "R= - 6 cm, u = - 3cm", "v = - 2.4 cm from the left surface inside the sphere". P23b p.20: "u= - 60 cm , R = -20 cm", "v = -36 cm". A24 p.4: "For the concave mirror, u = -5 cm". P25f p.4: "v = -22.5 cm", "Image is virtual and erect." P25e p.25: "Nature of image is virtual ½". No scheme read states another sign convention; every worked optics numerical uses the Cartesian one. **Coordinator ruling (20 Dec 2026), from P1** ("Give full credit if done by any other method."): another convention (e.g. real-is-positive) applied CONSISTENTLY that reaches the right magnitude AND the right nature/position earns full credit; mixing conventions in one solution, or a sign that gives the wrong nature/position, is the error ("conceptual"). |
| P7 | A ray diagram is its own point, marked on the construction rays, the image and the labels; missing arrows lose ½; the direction of propagation of light, where the figure needs it, is its own ½; Diagram and Labels steps are marked separately (CLAUDE.md §13) | P23d p.13: "(i) Labelled ray diagram 1 ½". P24b p.15: "(i) Drawing labeled ray diagram 1". A24b p.6: "Labelled Ray Diagram: 1.5 M". P25f p.5: "Note: Please deduct ½ mark for not showing arrows with the rays." P25f p.14: "Note: Deduct ½ mark for not showing arrows with the rays." P25f p.9: "Note: Please deduct ½ mark of this diagram if not showing arrows with the rays." P25e p.16: "(deduct ½ mark for not showing arrow for ray diagram)". P25g p.15: "(Note: Deduct ½ mark, for not showing arrows with the rays)". P23d p.13: "Note: Deduct ½ mark, if the direction of propagation of light is not marked." P23b p.14: "(Note deduct ½ mark if a student does not show the direction of propagation of the light.)" P23b p.14: "Give full credit for ray diagram if a candidate draws ray diagram for final image at the near point." The Physics bank rows store the figure and its labels as separate steps, "[N mark] Diagram: …" and "[N mark] Labels: …" (src/data/questionBanks/class12/physics/AUTHORING_RULES.md), per CLAUDE.md §13 ("accuracy and labels are separately marked"). |
| P8 | A drawn figure is compared with the reference diagram for the features the scheme marks, never for size or neatness; a different but physically correct figure earns its marks | **Our convention**, from P7 and P1 ("any other method") and the rulebook's DIAGRAMS D4 (figures are schematic). The reference diagram is the row's `solutionFigureSpec` (src/data/questionBanks/class12/physics/chapters.ts, `C12PRow`). |
| P9 | A circuit diagram is its own point: standard symbols, connected so it works; any correct circuit for the purpose earns it; a wrong connection is "conceptual" and loses the circuit point ONLY - a derivation correct for the RIGHT circuit keeps its marks (PHYS-GRADER-2: one live run in two zeroed a correct Wheatstone derivation) | P23a p.6: "Circuit diagram for forward and reverse biased p-n junction diode ½ + ½". P24c p.3: "Circuit diagram of Wheatstone bridge ½". P24c p.8: "[any one circuit diagram]". P23b p.33: "Give full credit for the circuit diagram if a candidate draws circuit diagram of bridge rectifier." P23d p.16: "(i) Circuit diagram 1". **Non-standard symbol = "presentation" is our reading of the §13 ruler** (format only); no scheme prints a symbol note. |
| P10 | A graph is its own point, earned by the right shape with the plotted quantities on its axes; values on it are not required | P23a p.9: "Graph 1". P23c p.6: "Graph of binding energy per nucleon as a function of mass number A 1", "Note: No deduction of marks if values of elements are not shown in the graph." P23d p.7: "Note: Full marks to be awarded even if values are not marked." P23c p.12: "(ii) Graph between potential energy & separation 1". P25g p.10: "(Note: Please award ½ mark, even if a student draws the following graph instead of determining the value of work function)". **Axes naming the quantities is our convention** (a graph whose axes are not named does not show what varies); the schemes print graphs with named axes but no axis note. |
| P11 | A vector or direction asked for is its own share; magnitude and direction found separately earn full credit; a wrong direction is "conceptual" | P23a p.14: "Deduct ½ mark if the expression of electric field is not in vector form." P23a p.4: "Note: Deduct ½ mark if a student does not mention the direction of acceleration." P25e p.12: "NOTE: Award full credit of this part if a student finds magnitude and direction separately." P23a p.13: "iii) Finding magnitude and direction of electric field 2". A24 p.7: "Direction of electric field - along the horizontal north-south line. (0.5 marks)". |
| P12 | Definitions, laws and explanations: the physics in the NCERT term; any other relevant correct answer earns the point | P23a p.6: "Note: Give full credit if a student writes any other relevant correct answer." P23c p.5: "Note: If any other relevant explanation given, give full credit." P23d p.12: "(i) Definition & S.I. Unit 1+½". The exact-term ½ is the rulebook's PRESENTATION terminology rule (CLAUDE.md §13). |
| P13 | PHYSICAL SENSE: re-derive every numerical step and check dimensional consistency; a physically impossible final answer does not earn the final-answer step (ECF keeps the method marks before it; the type is the cause); a statement must be true physics as written ("current is consumed in a resistor" is wrong); correct physics in everyday words is never a physical-sense or "conceptual" fault (a missing NCERT term still costs its ½ under the terminology rule), nor a valid alternative method or rounding | **Our convention** (owner instruction 20 Dec 2026: the Physics grader checks that the solution makes sense as physics, as for Maths and Chemistry). It extends the rulebook's READING FIDELITY ("A step may be marked "correct" ONLY after you have RE-DERIVED it yourself", rules.cjs `READING_FIDELITY_PROMPT`) and GRADER-SCIFACT-1's Science fact check (#1981, rules.cjs `SCIENCE_FACT_CHECK_PROMPT`, rendered at the Class 12 level on a Physics paper) to physical plausibility. The final-answer step is the scheme's own answer point (P2: "1 mark for the correct answer"); an impossible value cannot be "the correct answer". ECF per P3. |

## The Class 12 set-up ruling

The closing paragraph of the block is the 12 Dec 2026 Class 12 owner ruling (a wrong set-up loses the forming step and the steps
that depend on it), in physics words. `postprocess.cjs` already enforces it for every `examClass 12` question, so the Physics prompt
states it rather than contradicting the server. It agrees with P2 (a correct formula written before the error keeps its mark) and
with P6 (sign conventions MIXED in one solution are a wrong set-up; another convention used consistently is not).

PHYS-GRADER-2 (21 Dec 2026): on a Physics or Chemistry paper a last step that is a separate WORDED point (a direction, a second
reason), ticked in full by the model and with no sign of dependence, is not zeroed for a wrong final value elsewhere in the answer
(`c12WordedOwnPoint`, postprocess.cjs). Class 12 Maths is unchanged.

## Server rule: significant figures (P5)

On a Class 12 Physics question whose text does not ask for significant figures or decimal places, a loss whose SOLE fault is
significant figures / decimal places is given back (up to ½), unless the final answer's key comparison is a mismatch or the
answer was judged wrong (then the value is wrong, not merely written to another precision). `postprocess.cjs` (`physSigFigs`), kill switch
`GRADER_C12_PHYS_RULES_DISABLED=1`. Class 10, Class 12 Maths and Chemistry never reach it.

## Not covered (open)

- Internal choice "attempted both, keep the higher" (General Instruction 9: "If a student has attempted an extra question, answer
  of the question deserving more marks should be retained") needs a server rule, as for Chemistry.
- The single-question Answer Checker path has no trusted Class 12 subject signal, so it never renders the block (as Chemistry).
