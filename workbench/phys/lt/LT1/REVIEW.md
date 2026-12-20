# PHYS-LT review: LT1 (ECF 45, EPC 50, CUR 55 = 150 rows), 20 Dec 2026

Reviewer: independent (did not write the batch). Backups: `rows.json.pre_review`; original figures in
`/home/claude/lt1-review/figs.pre_review/`. Trunk copy: `/home/claude/lt-trunk-LT1` (read-only, not committed).

## Method
- Blind solve: every row stripped of answers and steps (`/home/claude/lt1-review/questions.txt`), solved alone, then compared
  with the stored key and finalAnswer.
- Examiner read of all 150 rows, with every step of all 32 D (4-mark case) and E (5-mark) rows re-worked line by line.
- Originality: the writer ran the guard with an EMPTY NCERT/Exemplar fixture. Rebuilt it from `/home/claude/phys-src/rows-ncert`
  (659 entries; ECF 32 NCERT + 31 Exemplar, EPC 21 + 32, CUR 16 + 31) and re-ran candidate mode. Then a by-hand word-overlap
  scan of every row against all NCERT, Exemplar and official rows of its chapter, reading each close pair.
- Tool note: `authored.mjs reference <folder>` with no `--out` drops its FIRST input path (the `--out` index is -1, so
  `i !== o + 1` removes index 0) and writes an empty fixture. Pass `--out` explicitly. This may be why the writer's fixture was empty.

## Blind-solve disagreements (4, all fixed)
- ECF-008: the key (C) is right, but its stated reason was wrong physics. Straight parallel lines of uneven spacing obey Gauss's
  law (div E = 0); the real violation is that the work round a closed loop is not zero. Option C, the step and finalAnswer
  rewritten.
- ECF-030: 1.1 × 10⁵ N C⁻¹ came from rounding q to 1.3 × 10⁻⁷ C first. Correct: 1.27 × 10⁻⁷ C, so 1.15 × 10⁵ N C⁻¹.
- CUR-049 (iii): the step had 45 × 25 = 1120 Ω. It is 1125 Ω; the stated 0.2044 A was already correct for 1125 Ω.
- ECF-029 (a): the step had F = 2.2 × 10⁻⁵ N, which gives a = 4.4 m s⁻². Correct: F = 2.25 × 10⁻⁵ N, so a = 4.5 m s⁻².

All 63 MCQ and AR keys matched my blind solve.

## Rewritten for originality (6; each a different situation, not new numbers)
| Row | Overlap | Replacement |
|---|---|---|
| ECF-025 | GUARD with fixture: data-1 + data-scaled vs C12P-NCERT-1-ex-20 (1.5 × 10³ N/C at 0.20 m) | the axial distance at which a short dipole's field equals its equatorial field at P; compare the directions |
| ECF-012 | by hand: NCERT Ex 1.10 (p = 4 × 10⁻⁹ C m, 30°), only E changed and the ask inverted | the two angles (0° to 180°) where the torque is half its maximum |
| EPC-017 | by hand: NCERT Ex 2.6 (three capacitors in series, pd across one) | the 2 μF capacitor in the series string shorts; how the pd on each 4 μF changes (CBQ now true) |
| EPC-023 | by hand: NCERT Eg 2.2 / Ex 2.1 (zero-potential point between two opposite charges) | the potential at an off-axis point P, and the work to move a charge from P to the mid-point |
| EPC-029 | by hand: NCERT Ex 1.8 (±3 charges, field at the mid-point) | ±4.0 nC, a point on the perpendicular bisector: V = 0 but E = 173 N C⁻¹ parallel to the axis |
| EPC-049 | by hand: NCERT Eg 12.2 (closest approach of an α particle to gold; 7.7 → 5.0 MeV is one constant) | two protons released together: momentum and energy sharing, and the case with one held fixed |

ECF-022 was also rewritten. It was ECF-005 with the density constant doubled and an extra ask: a rescaled duplicate of our own
row. It now uses a density that falls linearly to zero, with the charge on the left half equal to ¾ of the total.

## Other fixes
- Figures: `cur-c7.svg` had a stray right-hand wire that short-circuited R₂ ∥ R₃ (it contradicted the text). The wire is removed
  and R₃ moved for spacing. In `cur-c10.svg` the ε₁ label overlapped the cell; it is moved. The other 3 SVGs match their text.
- ECF-042 (d): the step said both fields point the same way for all x < 0.50 m. That is false for x < 0. The step now shows that
  no zero exists for x < 0, because the sheet's field is larger than the point charge's there.
- EPC-038: (c) is now "average power delivered to the patient", which the key's 320 J needs.
- CUR-051: a 0.25 W rating contradicted the student's own 5 V reading (0.5 W). The rating is now 1.0 W, so (e) is 7.1 V.
- CUR-050: the stem now says "negligible internal resistance" (needed for P = εI).
- CUR-053 (e): "exceeds its emf" was ambiguous; it now says "exceeds the 1.5 V emf of the second cell".
- Wording and rounding cleaned: ECF-043 (d), EPC-041 (i), EPC-043 (i)/(iii).
- Difficulty Hard → Medium on standard rows: ECF-009, ECF-018, EPC-011, CUR-027.

## CBQ labels: 98 → 97 (64.7%)
- ECF-022 true → false (routine integration; the same skill as ECF-005, which is false).
- CUR-027 true → false (a standard series-power numerical).
- EPC-017 false → true (the rewrite asks the student to predict the effect of a fault).
- Per chapter: ECF 26/45 = 57.8%, EPC 32/50 = 64%, CUR 39/55 = 70.9% (each at least 55%).

## Checks
- Step marks sum to each row's marks on all 150 rows. Sections are A 63, B 22, C 33, D 18, E 14.
- MCQ/AR keys: A 15, B 16, C 15, D 17.
- Candidate mode (authoredOriginality + authoredKeyBalance) with the 659-entry NCERT/Exemplar fixture: 19/19 pass
  (`/home/claude/lt1-review/g1.log`). Before the fixes: 18/19, with 1 flag (ECF-025).
- Rows dropped: 0.

Verdict: PASS-WITH-FIXES.
