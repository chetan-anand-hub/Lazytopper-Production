# PHYS-LT-3d review (EMW 082-095, ROP 208-288, WOP 112-165): examiner read + blind solve, 20 Dec 2026

Backup: rows.json.pre_review (149 rows). Result: **93 rows (56 dropped, 1 rewritten)**. Kept rows keep their ids, sections and marks.
Fix script: /home/claude/lt3d-review/tools/fix.py, with the drop list and reasons in tools/drops.py. Re-run it from the backup to reproduce rows.json.
I blind-solved all 149 rows from a questions-only file (/home/claude/lt3d-review/q.txt), with the numbers in Python. The ROP sign-convention rows came first. I then read every row in full.
Comparison set: every ch 8-10 row in the bank at the current tip d4f4934 (#2209 added the official board rows: 3507 rows in all), the 659 NCERT/Exemplar reference entries, and all of LT3, LT3b and LT3c. The dump and nearest-neighbour tool are /home/claude/lt3d-review/bank.json and tools/nn.py.
Standard: the owner rule. The same set-up and the same ask with new numbers is a copy, against official rows and also against our own rows. The ROP chapter is crowded, so near-repeats were dropped rather than kept.

## The "38 first-run flags cleared by changing data" (red flag)
- The exact 38 cannot be recovered. LOG.md names only families ("~30 rows": prism trace, camera FOV, autocollimation, burning glass, liquid-lens E, telephoto, Cassegrain, WOP envelope/Fresnel, phased array, slit design E, "etc."). No first-run guard log exists anywhere in the workspace.
- So every row in those families was compared by hand with its nearest official and own-lane rows. So was every other row.
- Verdicts on the named families:
  - **Liquid lens E (ROP-268): copy.** It is NCERT Ex 9.31 / PYQ 2018-55-1-17 (lens on a liquid layer on a plane mirror; find n of the liquid). DROPPED.
  - **Cassegrain (ROP-269): copy.** It is NCERT Ex 9.29 (primary R, secondary, separation; where the final image forms). DROPPED.
  - **Telephoto (ROP-270)**, judged as asked. Parts (a)–(c) were the chain in PYQ 2024-55-4-1-30(iv)(b) and PYQ 2023-55-4-1-32A(ii): a parallel beam, a convex lens, then a second lens some distance away, find the final image. Only (d)–(e) were new. **REWRITTEN** as a design problem with a different unknown: given F = 45 cm, f₁ = 15 cm and f₂ = −6.0 cm, find m₂, u₂, the separation (11 cm), the image (12 cm behind L₂), and the 23 cm length against 45 cm. Blind-solved. CBQ true.
  - **Prism trace:** ROP-214 DROPPED as a near-repeat of LT3 ROP-063 and ROP-264. ROP-264 (the draw row) kept.
  - **Camera FOV (ROP-242):** kept. There is no official or own-row angle-of-view question.
  - **Autocollimation (ROP-254)** and **burning glass (ROP-258):** kept, no official match. Both were flagged again at the new tip, but only against unrelated microscope PYQs (the paper's "2·27", "0·8" read as 27 cm and 8 cm). That is a spurious match, so new data was legitimate: ROP-254 now 22.0/6.0/15 cm; ROP-258 now diameter 4.8 cm, paper at 40 cm (0.80 cm circle, area ratio 36).
  - **WOP envelope:** WOP-113, 134, 145 and 152 DROPPED. All are d/a = 5, nine fringes, 5th order missing; WOP-152 (a)–(c) is also PYQ 2019-55-3-1-26B(c)'s ask. WOP-114 (d/a = 3) and WOP-140 (figure reading) kept.
  - **Fresnel distance** (WOP-115, 129, 138, 149): DROPPED (see Syllabus).
  - **Phased array:** WOP-142 kept. WOP-147 DROPPED (its (iii)/(iv) is WOP-142, and its (ii) is LT3b WOP-076).
  - **Slit design E** (WOP-152): DROPPED (above).
- Rows the new tip (#2209) flagged in this lane: ROP-221 (data-sub) and ROP-288 (data-scaled) are real copies and were DROPPED. ROP-254, 258 and 275 were spurious matches and got new data (ROP-275: f = 14 cm, 4f = 56 cm).

## The four rows the writer kept as doubtful (judged)
- **Telephoto (ROP-270):** rewritten (above).
- **Fibre-bend MCQ (ROP-280): KEPT.** No official or own-row match. The geometry is right: sin φ = (R − a)/(R + a) ≥ 1/n gives R ≥ 5a = 0.50 mm. The stem gives the relation it needs. CBQ true.
- **Mica-shift VSA (WOP-160): DROPPED.** It is LT3b WOP-079: the same 8.0 μm film over one slit, the same ask (the number of fringes shifted and the direction). LT3b WOP-060 and WOP-051 cover the rest.
- **Hair-thickness SA (WOP-164): DROPPED.** Part (b) needs Babinet's principle (out of syllabus). The hair-as-slit numeric is a textbook set-up, and single-slit numerics are "qualitative only" in the 2026-27 limit.

## Blind-solve disagreements (all resolved)
- **WOP-152 (a):** stored "0.5 mm", but d = λD/β = 450 nm × 1.5 m/1.5 mm = 0.45 mm. Its (c), 0.09 mm, was computed from 0.45 mm. The row was dropped anyway.
- **Precision errors, now fixed:**
  - ROP-255 (iv): "about 4608" reflections, from 2-s.f. data. Now 4.6 × 10³.
  - ROP-257 (ii): 24.66 mm, now 24.7 mm.
  - ROP-276: "13.50 cm", now 13.5 cm.
- **Draw-row stems:** ROP-259, 260, 261, 262 and 266 put "B" at the object distance, but their solutionFigure specs and steps put the foot A on the axis and send the rays from the top B. The stems now say "with its foot A on the axis …".
- **Keys and final answers:** all others agreed. That includes the sign-convention rows: 225, 229, 230, 231, 239, 240, 243, 244, 251, 259–262, 265–267, 270 (original), 271, 272, 283 and 288.
  - ROP-265's original answer was v₁ = 30 cm, u₂ = +10 cm, final image 6 cm beyond L₂, 2.4 cm.
  - ROP-267(e) gives x = −6.7 cm: the mirror's image at x = −10 cm acts as a virtual object for the lens.

## Dropped (56): reasons in tools/drops.py
- **Copies of official rows (19):**
  - ROP-213 (PYQ 2022-55-5-1-12(v), only the angle changed)
  - ROP-217 (NCERT Ex 9.21 / PYQ 2026-55-2-2-19)
  - ROP-219 (NCERT Ex 9.6, the same data)
  - ROP-221, 223 (PYQ 2024-55-4-1-30(iv)(b))
  - ROP-232 (SQP 2026-27 Q14's Reason)
  - ROP-249 (PYQ 2024-55-1-1-33A(iii), the same data reversed)
  - ROP-265 (PYQ 2023-55-4-1-32A(ii))
  - ROP-267 (PYQ 2024-55-4-1-30(iv)(a))
  - ROP-268 (NCERT Ex 9.31)
  - ROP-269 (NCERT Ex 9.29)
  - ROP-288 (PYQ 2024-55-4-1-21A / CFPQ1-114)
  - WOP-122 (Exemplar 10 mcq1-4)
  - WOP-130 (PYQ 2025-55-4-1-15)
  - WOP-136 (CFPQ2-157)
  - WOP-152 (PYQ 2019-55-3-1-26B(c))
  - WOP-162 (PYQ 2025-55-4-3-18)
  - EMW-092 (NCERT Example 8.1)
  - EMW-094 (Exemplar 8 sa-24)
- **Copies or near-repeats of LT3, LT3b or LT3c rows:**
  - ROP-230 (LT3 ROP-013, rescaled)
  - ROP-233 (LT3c ROP-172)
  - ROP-236 (LT3 ROP-035)
  - ROP-253 (LT3b ROP-146)
  - ROP-256 (LT3b ROP-142)
  - ROP-286 (LT3 ROP-038, shares the readings)
  - WOP-119 (LT3 WOP-001)
  - WOP-121 (LT3b WOP-056)
  - WOP-124 (LT3 WOP-008)
  - WOP-146 (LT3 WOP-008 + LT3b WOP-076)
  - WOP-160 (LT3b WOP-079)
  - WOP-163 (LT3b WOP-072(b))
  - EMW-085 (LT3b EMW-027)
  - EMW-090 (LT3 EMW-018, the same 1 MHz and 3 × 10¹⁸ Hz entries)
  - EMW-093 (LT3 EMW-013, quarter-wave FM aerial)
- **In-batch near-repeats:**
  - ROP-214
  - ROP-252 (= ROP-255(iii))
  - ROP-271 (ROP-225's conjugate pair swapped)
  - WOP-113, 134, 145 (envelope)
  - WOP-116 (= WOP-144)
  - WOP-117 (= WOP-133)
  - WOP-120 (= LT3b WOP-074 / WOP-151)
  - WOP-127 (= WOP-112)
  - WOP-128 (= WOP-118)
  - WOP-147
  - EMW-087 (= EMW-089 / WOP-136's doorway)
- **Recall in AR form of an Exemplar item:** WOP-131 (Exemplar 10 vsa-12).
- **Coordinator copy-risk list:** ROP-247 (lens-as-prism). LOG.md said this family was dropped, but the row was still in rows.json.
- **Syllabus:** WOP-115, 129, 138, 149 (Fresnel distance), WOP-159 (Mach cone), WOP-164 (Babinet), EMW-088 (antenna length; Communication systems is banned).
- **Figures:** d-rop-prism-ray.svg left with ROP-249. d-rop-two-layers.svg was an orphan from a dropped family. Both were moved to /home/claude/lt3d-review/removed_figs/.

## Kept, noted
- ROP-237: the reverse unknown of PYQ 2026-COMPTT-55-7-2-24(b) (light entering the top of a glass cube). CBQ false.
- ROP-208: speed → critical angle; the reverse of the dropped ROP-213 shape.
- ROP-216: n → δ_m, the reverse of NCERT Ex 9.6, with new data.
- ROP-248: the CFPQ2-161 set-up (convex + concave, parallel beam out) with a different unknown (beam diameter).
- ROP-275: the 4f minimum (PYQ 2023-55-1-2-03 asks it as recall). Here it diagnoses a failed set-up. CBQ false.
- EMW-089: uses 2.45 GHz, as LT3c EMW-067 does, with a different ask.

## Rewrites for answer-key spread
- **AR keys:** every AR row in the batch was key A except EMW-085. The rewrites:
  - ROP-222 → B (R now true but not the explanation)
  - ROP-224 → C (R now false: "between F and C")
  - ROP-227 → D (both statements now false: the fish's 90° view; grazing ray undeviated)
  - WOP-132 → C (R now says a/λ)
- **MCQ keys spread by hand:** ch 10 had no A key, and ch 9 had D on 8 of 22. The options were swapped in WOP-112, WOP-161, ROP-212 and ROP-216 so that the key is A.
- The MCQ keys are now:
  - EMW: B1 C2 D1
  - ROP: A4 B6 C6 D6
  - WOP: A2 B3 C4 D3

## Step marking and format
- **Steps rewritten:**
  - WOP-137 had two steps saying the same thing; now four distinct ½ steps.
  - WOP-157 and ROP-276 had stub steps ("i_c", "Corrected"); now real steps.
  - WOP-151 (b) repeated itself ("1.43, about 1.43").
  - ROP-254 step 1 was a stub; now states the condition.
- **Checks on all 93 rows:** mark sums, MCQ/AR key consistency (answer, option, finalAnswer, "Correct option"), the ½-mark formula step in numericals, and no more than two tasks in a 3-mark row. No ASCII minus in any row.
- **Figures:** d-rop-vu-graph, d-wop-envelope and d-wop-fringe-strip had ASCII "-" tick labels; now "−". In d-emw-vt-ramp the "t (ms)" axis label sat outside the viewBox (x = 335 of 320); it was moved inside.
- **The 4 remaining figures were rendered and checked against their stems:**
  - EMW-083 V–t ramp: slopes 4 V/ms and −8 V/ms.
  - ROP-243 v–u curve: through (−30, 30), asymptote v = 15.
  - WOP-139: 15 bars at 2.4 mm spacing.
  - WOP-140: 2 mm fringes, envelope zero at ±10 mm, 5th order absent.
- **The 7 ray-diagram solutionFigure specs** (259, 260, 261, 262, 263, 264, 266) were checked. They list every ray, its arrow direction, the dashed extensions, and image positions and heights that match the computed values.

## Syllabus and owner rulings
- **No row has:** EM intensity or energy density, radiation pressure, ionosphere, angular dispersion, polarisation, resolving power, a cut lens, the NCERT 9.14 objective-image shape, intensity at a path difference, or the 500/600 nm coincidence. (WOP-150(d) is the centre intensity with one slit covered, 4I₀ → I₀, not intensity at a path difference.)
- **Fresnel distance** ("validity of ray optics", a²/λ): not in the 2026-27 "in" list for ch 10 in class12Physics.ts. No board, SQP or CBSE booklet row from 2018 to 2026 uses it. All four rows on it were dropped. The coordinator may restore them if the owner rules it in.
- **FOLLOW-UP, lane-wide:** class12Physics.ts limits ch 10 to "Single-slit diffraction, width of central maxima: qualitative treatment only". Kept LT3d rows still do single-slit numerics: WOP-126 (W against 1/a slope), WOP-114 and WOP-140 (envelope counts), and WOP-144 (λ/a estimates). So do LT3 WOP-032, LT3b WOP-061/072/081 and LT3c WOP-107. Board PYQs (2022-55-5-1-08B, 2025-55-1-1-18A) do the same. This needs an owner ruling, as the MCM solenoid limit got.
- **Sound and water-wave rows** (WOP-141, 148, 151, 156, 157, 158, 165) use ch 10 wave ideas on non-light waves. They were kept, as LT3 and LT3b do.

## CBQ (strict rubric)
- Before: 126/149 (84.6%), as the writer claimed. **After: 62/93 (66.7%)**; sections B–E 35/46.
- **Relabelled false (20):**
  - EMW-082, 095
  - ROP-210, 218, 222, 224, 227, 228, 235, 237, 244, 245, 263, 275, 281, 285
  - WOP-125, 132, 133, 155
- ROP-270 (rewrite) is true.
- **Honest lane share, LT3 + LT3b + LT3c + LT3d: (73 + 89 + 39 + 62)/(150 + 150 + 87 + 93) = 263/480 = 54.8%.** That is just under the 55% target. Nothing was relabelled to reach it.

## Guards
- Fresh trunk copy /home/claude/lt-trunk-LT3d-rev at d4f4934 (#2209 merged; #2208 below it).
- **LT3d alone** in candidate mode, authoredOriginality + authoredKeyBalance: **24/24 passed** (guard_lt3d_only.log).
- **LT3 + LT3b + LT3c + LT3d together** (guard.sh): **23/24.**
  - The failure is 22 flags, **none in LT3d** (flags_after.txt).
  - They all come from the official board rows #2209 added: LT3 ROP-013/048; LT3b ROP-113/116/137/140/157/159, WOP-050/059; LT3c ROP-164/165/169/185/189/199/205.
  - Some are cross-chapter "data" matches, e.g. LT3c ROP-169 against an electrostatics PYQ, which points to guard calibration against the new rows. Others may be real.
  - These belong to the LT3, LT3b and LT3c owners or the coordinator. I did not edit them.
- Before the fixes, the combined run had 27 flags: these 22 plus LT3d ROP-221, 254, 258, 275 and 288.

## Section mix after review
- EMW: A5 B1 D1. No C or E row is left; the only 5-mark EMW row, EMW-090, was a copy.
- ROP: A28 B13 C7 D3 E8.
- WOP: A14 B4 C4 D2 E3.
