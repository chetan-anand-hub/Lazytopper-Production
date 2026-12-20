# PHYS-LT-3b review (EMW 026-049, ROP 084-163, WOP 043-088): examiner read + blind solve, 20 Dec 2026

Backup: rows.json.pre_review. All 150 rows were blind-solved from a questions-only file (/home/claude/lt3b-review/q.txt), with numbers checked in Python, and then read in full.
Every row was read against the committed ch 8-10 bank rows (NCERT, Exemplar, PYQ, SQP and CBSE booklet; dump in /home/claude/lt3b-review/bank.txt) and the 137 NCERT/Exemplar reference rows, and also against LT3.
No row was dropped. Ids, sections and marks are unchanged. 63 rows changed. The fix script is /home/claude/lt3b-review/tools/fix.py; re-run it from the backup to reproduce.

Standard used for copies: AUTHORING_RULES.md. A row is a copy of an official row when it has the same set-up and the same ask (rule 1), even with new numbers. Against our own rows (LT3 and in-batch), a genuine variant is allowed under the "Similar practice" owner ruling; only an exact or rescaled duplicate is a copy.

## Blind-solve disagreements (7 rows, all fixed)
- EMW-044 (i): 3.0e8/0.12 is 2.5 × 10⁹ Hz. The row stored "2 × 10⁹ Hz", and its step said "2 × 10⁹ Hz = 2.5 GHz".
- EMW-047: the intensity was out by 100 (600 W/π(1.5 mm)² = 8.5 × 10⁷ W m⁻², not 8.5 × 10⁵). So E₀, B₀ and u were also wrong (now 2.5 × 10⁵ V/m, 8.4 × 10⁻⁴ T, 0.28 J/m³), and (e) is 1.8 × 10⁴ J (it was "2 × 10⁴").
- EMW-048 (e): the field rose at 2 × 10¹² V m⁻¹ s⁻¹ for 1 ms, which ends at 2 × 10⁹ V/m (unphysical). The time is now 1.0 μs and the answer 0.56 μC.
- ROP-105: physics error. Going from a near-point image to an infinity image means moving the eyepiece AWAY from the objective, not towards it (ROP-162(e) in the same batch says the opposite). The stem is fixed; the key (D) is unchanged.
- WOP-081: the data implied λ = 300 nm (UV) for "monochromatic light" on a screen. The row now gives λ = 600 nm and asks for the slit width (0.20 mm). The SVG caption ("slit 0.10 mm") was edited to match. The asks also changed (see copies).
- WOP-085 (e): "total number of maxima on the circle" is 20 for the full circle; the key of 11 holds only for a half-circle. The stem now says half-circle.
- ROP-100: the key was right, but the lab set included a +4.0 D lens that alone gives f = 25 cm. The set is now +5, +3, +2, −3 D and B stays the unique answer.
- Python-format numbers ("7.2e-03", "4.0e+05", "1.38e-03") were fixed in ROP-137, WOP-062 and WOP-086. ROP-120, 139 and 152 were rewritten.
Sign-convention rows (ROP-093/094/112/128/129/144/157, mirror graph 084, mirror table 122) were solved first. All agreed with the stored answers except the rewritten rows above.

## Copies of official rows, rewritten (different set-up or different ask)
- ROP-094 (object at the centre of a glass sphere = APQ 2023-24 S2-07) → focus inside a rod gives R (MCQ, key A).
- ROP-096 (half lens, dimmer image = NCERT Ex 9.1 with a lens) → glass lens in a liquid of equal n (key C).
- ROP-101 (lens cut perpendicular to its axis = official CBQ "power of one part" + PYQ 2026 Q9, and the LT3 ROP-017 data shape; this was a guard-driven rewrite) → two powers inferred from two combinations (key C).
- ROP-113 (f of a lens in a liquid = PYQ 2024-55-2-1-19) → the liquid's index from the observed diverging f.
- ROP-116 (lens needed for a target power = CFPQ2-162; a guard-driven rewrite) → combination plus image. A second data-1 flag against CFPQ2-162 was cleared with 15 cm / 40 cm lenses.
- ROP-120 (Saturn's rings: objective image size and final angle = NCERT Ex 9.14; Saturn also appears in ROP-152) → choose the eyepiece for a required angular separation.
- ROP-121 (M and length from f_o, f_e = NCERT Ex 9.13) → does the lens pair reach M = 30, and what eyepiece is needed.
- ROP-129 (off-centre bubble viewed from both ends = CFPQ1-114) → fish behind a curved aquarium front. Data was changed after a guard flag against NCERT Ex 9.10.
- ROP-130(a) (n from R and f = NCERT Ex 9.7(ii)) → f from n, then the liquid's index. Data was changed (R = 18 cm) after a guard flag against NCERT Ex 9.16.
- ROP-135 (D_m in air and in water = NCERT Ex 9.6) → prism with normal emergence: n and δ.
- ROP-139 (mast: intermediate image and final angle = NCERT Ex 9.14 shape) → telescope used the wrong way round.
- ROP-152 (eyepiece set + planet image = NCERT Ex 9.14 / LT3 ROP-033) → solar projection onto a card.
- ROP-153 (iv) (Moon image by the objective = NCERT 9.14(b)) → final angle (26° in both telescopes).
- ROP-154 (candle at four positions in a concave mirror = NCERT Ex 9.3) → solar cooker: image, size, power, concentration, intensity.
- ROP-158 (diver's lens f and image in water = SQP 2026-27 Q14 / PYQ) → lens-maker, before and after grinding one face flat.
- ROP-159 (concave lens at four distances; "what happens as it moves away" = NCERT Ex 9.9) → concave lens with a virtual object (converging beam).
- ROP-103 (AR: same assertion as LT3 ROP-029, ray parallel to the base at minimum deviation) → thin-prism δ ≈ (n−1)A AR (key A).
- EMW-026 (peak I_d = ωCV₀ = NCERT Ex 8.2) → I_d from B at the plate edge (key D).
- EMW-041 (i)/(ii) (conduction current = displacement current, NCERT Ex 8.2) → (i) peak charge, (ii) peak I_d.
- EMW-046 (iv) (why water heats = Exemplar 8 vsa-15) → energy not absorbed (4.2 × 10⁴ J).
- WOP-047, WOP-070, WOP-087 (intensity of equal coherent waves at a given path/phase = PYQ "λ/3", NCERT Ex 10.5) → time delay to phase (key D); fringe width from a moving sensor; ripple-tank interference (sub-topic now "Interference, coherent sources…").
- WOP-054 (width ratio for λ changed = CBSE booklet "blue → green 1.5λ") → minima under water (key B).
- WOP-071 (a) (width for a new λ) → angular width through a slit held at the eye; white-light edges.
- WOP-072 (slit width doubled = CBSE booklet) → slit width from the band width.
- WOP-080 (500/600 nm coincidence = PYQ 2-wavelength, the same pair) → quality check of slit separation.
- WOP-081 (central/secondary width ratio, slit halved = CFPQ1-137) → slit width, screen moved, new λ.
- WOP-084 (I₀/4I₀ at 60°/120° was a rescaled duplicate of WOP-067) → gas refractometer (fringe count gives n of air).
- WOP-064: 589 nm (NCERT Ex 10.? data) changed to 633 nm.

## The 10 guard-flagged rewrites in LOG.md
- ROP-101: still a copy (official cut-lens items + LT3 ROP-017) → rewritten (above).
- ROP-116: still a copy (CFPQ2-162) → rewritten (above).
- ROP-120: still a copy in shape (NCERT 9.14), and it duplicated ROP-152's Saturn → rewritten (above).
- ROP-130: (a) was NCERT Ex 9.7(ii) → rewritten (above).
- ROP-095 (lens; the object moves and the image moves): OK as a variant of LT3 ROP-003 (a mirror). No official numeric match.
- ROP-146 (lens + glass block): OK, no official match.
- WOP-060 (sheet thickness from the shift): OK, it is the reverse unknown of WOP-079.
- WOP-075 (mirror delay): OK.
- WOP-085: OK as a variant of WOP-076 (other numbers); (e) wording fixed.
- WOP-088: OK, a variant of WOP-061/071.

## Syllabus
- class12PhysicsBanned.ts has no radiation-pressure or angular-dispersion entries. It bans "Communication systems". No row has radiation pressure or momentum, ionosphere/sky-wave, communication, angular or mean dispersion, polarisation or resolving power.
- FOLLOW-UP (not fixed): intensity and energy density of EM waves are not in the rationalised NCERT ch 8 text; they appear only in one exercise. Rows that use them: EMW-029, 033, 036, 038, 043, 045, 047 and 049, plus ROP-154(e). They are kept on the same basis as LT3 (the CBSE CBQ booklet uses intensity). The owner should rule on this; 8 of 24 EMW rows rest on it.

## Step marking
- The ½-mark formula step is present in every numerical row. WOP-061 had a combined 1-mark formula step and now has ½ + 1 + ½. EMW-035 and WOP-058 are qualitative or counting rows.
- No 3-mark row has more than two tasks.
- The mark sums and the MCQ/AR key consistency (answer, finalAnswer, "Correct option") were re-checked for all 150 rows.

## CBQ (strict rubric)
- Before: 116/150 (77%). After: 89/150 (59.3%); sections B–E 73/108.
- 24 standard numericals were relabelled false: ROP-087/093/095/099/109/110/112/114/124/125/132/133, EMW-028/032/033/034/036/049, WOP-055/056/057/059/066/086.
- The rewrites set their own labels (true: ROP-101/113/120/121/129/139/152/154/159, WOP-047/070/071/080/084/087; false: ROP-094/096/103/116/130/135/158, EMW-026/047, WOP-054/072).
- All Section D (case) rows stay true, as in LT3.

## Kept on the "different unknown / own-row variant" standard (noted)
ROP-099 (f from the Sun's image; LT3 ROP-034 variant), ROP-117 (spot shift; reverse of LT3 ROP-064), ROP-147 (reverse of LT3 ROP-021), ROP-157 (a/b: object at the centre of curvature, as in APQ S2-07; (c)–(e) are new), EMW-042 (iii) (B inside the plates, NCERT Ex 8.1 shape), ROP-087 (the reverse unknown of CFPQ1-119).

## Guards
- Fresh trunk copy /home/claude/lt-trunk-LT3b-rev at 8909714 (current tip). Fixture rebuilt with an explicit `--out`: 659 entries.
- LT3 + LT3b were run together in candidate mode; keyBalance used temporary *.authored.ts files (/home/claude/lt3b-review/guard.sh).
- Round 1 after fixes: 3 flags (ROP-116 ~ CFPQ2-162 data-1; ROP-129 ~ NCERT 9 ex-10 data; ROP-130 ~ NCERT 9 ex-16 data-1). All were cleared with new data.
- Final: authoredOriginality + authoredKeyBalance, 19/19 passed. MCQ keys (LT3b): A6 B9 C8 D8.
