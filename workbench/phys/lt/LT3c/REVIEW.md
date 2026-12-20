# PHYS-LT-3c review (EMW 050-081, ROP 164-207, WOP 089-111): examiner read + blind solve, 20 Dec 2026

Backup: rows.json.pre_review (99 rows). Result: 87 rows (12 dropped). Ids, sections and marks of kept rows are unchanged.
Fix script: /home/claude/lt3c-review/tools/fix.py. Re-run it from the backup to reproduce rows.json.
I blind-solved all 99 rows from a questions-only file (/home/claude/lt3c-review/q.txt), with the numbers in Python. The sign-convention ROP rows came first. I then read every row in full.
Comparison set: every ch 8-10 bank row (NCERT, Exemplar, PYQ, SQP, APQ, CFPQ), the 137 NCERT/Exemplar fixture entries for ch 8-10, and all of LT3 and LT3b. The dump is in /home/claude/lt3c-review/bank.txt.
Standard (brief): the same set-up with new numbers is a copy, against official rows and against LT3/LT3b. A row that only shares a generic experiment, or that has a different unknown, is kept and noted.

## Blind-solve disagreements (8 rows, all resolved)
- EMW-053: "violet light of frequency 4.5 × 10¹⁴ Hz" is 667 nm, which is red. The stem now says red light. The key (B, 5.0 × 10⁶) is unchanged.
- EMW-065: the ratio 2.25/5.88 × 10⁻⁶ is 3.8 × 10⁵. The row said "4 × 10⁵"; corrected.
- EMW-074: the ratio was 3.8 × 10¹¹, not "4 × 10¹¹". The row was rewritten anyway (see copies).
- EMW-073: a 5.6 × 10⁶ V m⁻¹ rise in an air gap exceeds the breakdown strength of air (about 3 × 10⁶ V m⁻¹). The row was rewritten (see copies).
- EMW-079: (b) the field is decreasing. In (d) the step called the current a "charging current", but C falls with V fixed, so charge flows back into the battery. The stem now fixes the instant ("when they are 2.0 mm apart").
- EMW-051: the answer was right, but the working used the RC exponential e⁻¹ at t = RC, which is outside the 2026-27 syllabus. The row was rewritten so that I_d = I_c needs no exponential.
- ROP-192: the stored |u| = 0.61 cm should be 0.615 cm (0.60 × 41/40). The row was dropped as a copy.
- ROP-185: the answer was right but written in Python format ("45.00 cm", "31.50 cm", "13.50 cm"). Now 45 cm, 31.5 cm and 13.5 cm.
- All the other keys and final answers agreed. That includes the sign-convention rows 164, 165, 168, 169, 170, 173, 180, 181, 182, 185, 194, 197, 199, 204 and 206, and the original ROP-206 answer (+10 cm, m = −2.0, 3.0 cm).

## ROP-193 and ROP-194 against the PYQs (checked first, as asked)
- ROP-193 (binoculars 12 × 60, light collected against a 5.0 mm pupil, exit-beam diameter): no PYQ, SQP or APQ match. It is, however, the same set-up and the same two asks as LT3b ROP-138 (an objective against a 5.0 mm pupil: how much more light; the exit-beam diameter and whether it enters the pupil). **DROPPED.** Its replacement ideas were also taken: two telescopes compared is LT3b ROP-153, and a reflector is LT3 ROP-066.
- ROP-194 (moving the eyepiece from normal adjustment to a final image 40 cm away): no match. SQP 2026-27-32B and NCERT ex 27/28 ask for M or the separation, not the eyepiece shift. Kept. CBQ relabelled false.

## Copies, rewritten (new set-up and new ask)
- EMW-055 (u_E to intensity) is the reverse of LT3b EMW-029 (intensity to u_E). Rewritten as an MCQ on which property of an EM wave in vacuum is false (key C). This also removes an intensity row.
- EMW-057 (choose B from E = E₀ sin(kx − ωt)ŷ) is the same as LT3 EMW-004. Rewritten: εᵣ of a plastic from f and λ (key B).
- EMW-064 (sunlight 0.50 μm, interior radiates 10 μm, glass greenhouse/car) is the same set-up and data as LT3b EMW-035. Rewritten: no sunburn behind window glass (UV absorbed; visible and near-IR transmitted).
- EMW-067 (b) (oven photon energy and how the oven heats) is LT3 EMW-015's ask. (b) now gives the speed of microwaves measured from the chocolate and the 2.45 GHz label: 2.99 × 10⁸ m s⁻¹.
- EMW-069 (instantaneous E = 60 ŷ, find B and its direction) is NCERT Example 8.1 with the axes changed. Rewritten: displacement current and dE/dt at one instant of RC charging, using the loop rule with no exponential (2.0 mA; 5.0 × 10⁷ V m⁻¹ s⁻¹).
- EMW-071 (two 2.0 mW sources, photons per second) is NCERT Ex 11.3 (a 2.0 mW laser, photons per second), which belongs to Dual Nature, not ch 8. Rewritten: a table of f and λ with one wrong entry (the 400 nm entry should be 250 nm), plus naming the regions.
- EMW-073 (steady charging current, dE/dt) is LT3 EMW-016's ask, and it gave an unphysical field. Rewritten: displacement current density compared with the current density in the lead (99 A m⁻² against 6.4 × 10⁵ A m⁻²).
- EMW-074 (photon energy of MRI vs CT, which one ionises) is LT3b EMW-039's template. Rewritten: the MRI wavelength in air and in tissue (εᵣ ≈ 64) compared with body size (4.7 m; 0.59 m).
- EMW-081 (five plug-ins of t = d/c, no Section E load) overlapped EMW-068. Rewritten as a 5-mark ground-penetrating-radar row: v and λ in sand, the pipe depth, the echo time in wet sand, and why f stays the same.
- ROP-164 (torch bulb displaced from the focus) is LT3b ROP-140's set-up and ask. Rewritten: f found from one candle reading, then the candle moved to the focus (key C). Its data were adjusted twice after guard flags (see Guards).
- ROP-165: the spoon now has R = 8.0 cm, so it no longer shares R = 6.0 cm with the LT3 ROP-067 dentist mirror. The key is still C (v = −6.0 cm, m = −0.5).
- ROP-174 (the Sun's image size fθ from a concave mirror) is a rescaled LT3b ROP-154 solar cooker, and the fθ "objective image" shape is ruled out. Rewritten: a convex mirror with a virtual object (converging beam): v = −72 cm, key A.
- ROP-180 (a parallel beam inside the rod focused through a convex end into air) is LT3b ROP-112. Rewritten: a coin under a concave glass face seen from above (key A, 3.0 cm).
- ROP-183 (binary-star image separation = fθ by the objective) is the NCERT 9.14 objective-image shape, which the owner has ruled out. Rewritten as a recall MCQ: the final image in normal adjustment is inverted and at infinity (key B).
- ROP-190 (slide 3.0 cm tall: find the screen distance and image height) is LT3 ROP-072. Rewritten: the slide position and m for a 4.0 m screen, then the lens shift when the screen is moved to 2.0 m (0.43 cm).
- ROP-201 (a 50 mm camera refocused between two posts) duplicated ROP-182 in this batch. Rewritten: the closest focus of a phone camera from its 0.20 mm focusing travel (84 mm; a 5.0 mm letter gives a 0.25 mm image).
- ROP-202 (iii) (the Sun's image size fθ, the same shape as ROP-154) was removed. The case is now f/target, lamp image, lamp magnification, and the lamp moved to 1.8 m (3.6 m).
- ROP-203 (iii) (the fish's apparent distance to the bird above) is LT3 ROP-007. The case is now from the heron's side: apparent depth, apparent distance from its eye, the 0.30 m shortfall of its strike, and the light time.
- ROP-204 (object at the centre of a hemispherical drop) is the physics of APQ 2023-24 S2-07 and LT3b ROP-157(a). Rewritten: a water drop used as a magnifier (f = 18 mm, 56 D, u = 16.8 mm, M = 14.9).
- WOP-089 (inverse-square intensity from a spherical wavefront) is LT3b EMW-038's set-up, and it was an intensity row. Rewritten: rays are perpendicular to wavefronts (key C).
- WOP-090 (delay (n − 1)t/c through a lens) is LT3 WOP-025(b). Rewritten: the plane wavefront through a thin prism is tilted towards the base (key A). This does not copy the concave-mirror wavefront, which is PYQ 2023-55-4-1-11.

## Dropped (copies with no clean, non-duplicating rewrite in a saturated area)
- EMW-080. Its (e) is PYQ 2024-55-1-1-26(b)(ii) verbatim (X-ray astronomy from satellites, radio on the ground). The rest is LT3b EMW-039's three-radiation photon-energy template, and it shared 1420 MHz with EMW-065.
- ROP-186: the faulty reading in an i/r table is LT3 ROP-038 (the same set-up, ask and angles).
- ROP-188: diamond critical angle in air against water and loss of sparkle is APQ 2022-23-22.
- ROP-192: objective f with linear magnification ×, an eyepiece and a final image at infinity, asking for the specimen distance and M, is LT3b ROP-119.
- ROP-193: see above.
- ROP-195: a convex lens of given power with the page inside f, asking for image position and m, is LT3b ROP-147 and ROP-115.
- ROP-206: two separated lenses (convex, then concave), finding the final image and height, is PYQ 2023-55-4-1-32A(ii). The lens-plus-mirror alternative is LT3 ROP-079, and the displacement-method alternative is Exemplar 9 sa-25.
- WOP-091: wavefront spacing λ/n in glass is LT3 WOP-003's relation (distance advanced in water).
- WOP-093: angular fringe separation λ/d is LT3b WOP-050.
- WOP-096: single slit immersed in water is LT3b WOP-054 (and LT3 WOP-012, PYQ 2023-55-4-1-06 for the double slit).
- WOP-103: the span of ten fringe widths, giving β and λ, is LT3b WOP-069.
- WOP-110: in-step antennas with a detector round a circle (first minimum, other maxima) is LT3b WOP-076 and WOP-085.

## Kept, noted (variant or different unknown)
- ROP-176 (slab thickness from the shift): the reverse unknown of NCERT ex 9.16.
- ROP-185 (rod along the axis, exact end images): not Exemplar sa-22's short-object general result (rule 6 does not apply, since L is not ≪ u).
- ROP-197 (u/v readings giving f, then prediction): a generic experiment; different data and second ask from LT3b ROP-122.
- ROP-198 (n sin θ through layers, TIR at the top): close to LT3b ROP-127 (a different medium pair). Flagged for the coordinator.
- ROP-200: not PYQ 2025-55-5-1-33B(ii), which is symbolic power.
- ROP-182 and ROP-201 (camera family, now different unknowns).
- EMW-061 (now the batch's only intensity row).
- EMW-075 (part (a) shares LT3b EMW-041's peak I_d = ωQ₀; part (b) is new).
- EMW-077 and EMW-078 (photon-energy cases).
- WOP-104 and WOP-111(b) (fringe counting, as in LT3b WOP-078(iv)).
- WOP-105 and WOP-109 (the same ripple-tank gap template in this batch).

## Syllabus and owner rulings
- EM intensity and energy density: before the review, EMW-055 (u_E to I) and EMW-061 (I) used them, plus WOP-089 (inverse-square intensity). After the review only EMW-061 does (a 2-mark row). None of the 5-mark rows uses them.
- Removed: the RC exponential (EMW-051) and the "LC circuit" in EMW-075's stem (LC oscillations are not in the rationalised ch 7; the stem is now an ac source).
- None of these remain: radiation pressure, ionosphere, angular dispersion, polarisation, resolving power, cut lens, NCERT 9.14 tower or objective-image shape (ROP-183, ROP-174 and ROP-202(iii) removed), intensity at a path difference, the 500/600 nm coincidence.
- FOLLOW-UP: photon energy and photon counts (E = hf) carry EMW-063, EMW-065, EMW-077(iii, iv) and EMW-078. NCERT ch 8 has one exercise on this. The owner could rule on how much ch 11 content EMW rows may lean on.

## Step marking and format
- Every rewritten numerical row has the ½-mark formula step. Mark sums, MCQ keys (answer, option, finalAnswer, "Correct option") and step minimums were re-checked for all 87 rows.
- 3-mark rows have no more than two lettered tasks.
- There is no ASCII minus anywhere. The only Python-format numbers were in ROP-185, now fixed.
- Lane-wide note: several kept 1-mark-step numericals (e.g. EMW-060, ROP-187, ROP-191) put the formula inside a ½ + ½ pair, not a separate ½ step. They were accepted as they are.
- LT3c has no figures; no stem refers to one.

## CBQ (strict rubric)
- Before: 71/99 (71.7%; the writer claimed 72%). After: 39/87 (44.8%); sections B–E 30/48.
- Relabelled false (standard numericals or recall): EMW-060, 061, 065, 072, 075; ROP-175, 185, 191, 194, 199, 200; WOP-092, 095, 104, 107.
- Rewrites set their own labels:
  - True: EMW-064, 067, 069, 071, 074, 081; ROP-201, 202, 203, 204.
  - False: EMW-051, 055, 057, 073; ROP-164, 165, 174, 180, 183, 190; WOP-089, 090.
- **The lane is below the 55% target.** It needs new competency rows, not relabelling. The combined LT3 + LT3b + LT3c figure is (73 + 89 + 39)/387 = 51.9%.

## Guards
- Fresh trunk copy at /home/claude/lt-trunk-LT3c-rev, the current tip dcb0044 (#2208: keyBalance candidate mode with the built-in reference derived from the bank, so no fixture rebuild or temporary *.authored.ts was needed).
- The LT3, LT3b and LT3c rows ran together in candidate mode through /home/claude/lt3c-review/guard.sh, with authoredOriginality and authoredKeyBalance.
- Before the fixes: 24/24 passed (the copies above were found by hand, not by the guard).
- Round 1 after the fixes had 5 flags:
  - ROP-164 against NCERT 9 eg-3, PYQ 2025-55-7-1-18B and CFPQ2-162 (data-1, lens numbers 10/15/30 cm).
  - ROP-174 against NCERT 9 ex-10 (data, 20/30 cm).
  - LT3b ROP-095 against ROP-164.
  - All were cleared with new data (ROP-164: 24/40/15 cm; ROP-174: f 36 cm, virtual object 24 cm).
- Round 2 had 1 flag: ROP-164 at 21/42/14 cm was a data-scaled copy of LT3b ROP-095 (18/27/54 cm). It was cleared with 24/40/15 cm.
- Final: 24/24 passed (authoredOriginality 18, authoredKeyBalance 6).
- MCQ keys in LT3c: EMW A1 B3 C2 D1; ROP A5 B4 C5 D3; WOP A2 B1 C2 D1.
