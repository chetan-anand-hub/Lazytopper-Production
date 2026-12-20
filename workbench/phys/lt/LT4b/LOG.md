# PHYS-LT-4b log

Rows: 150 (DUA 30, ATM 25, NUC 39, SEM 56). Ids DUA-030..059, ATM-023..047, NUC-045..083, SEM-056..111.
Sections: A 36, B 23, C 34, D 37 (CASE, four 1-mark parts), E 20. 12 rows carry an authored figureSvg (figs/).
CBQ: 118/150 (79%); B/C/E 60/77 (78%). Rows that are plain numericals are marked isCompetencyBased=false.

Setup: trunk copy lt-trunk-LT4b at 8909714. Reference fixture rebuilt with `authored.mjs reference ... --out` (explicit --out; 659 entries confirmed; the no-`--out` form dropped the first path and gave 628).
Guards: authoredOriginality (candidate mode, LT4 + LT4b together) and authoredKeyBalance (temp *.authored.ts from LT4 + LT4b, as in lt4-review/guard.sh): 19/19 pass; temp files removed.
Hand-checks: lt4b-work/sim.py (token/number similarity against bank, rows-ncert, LT4) and manual side-by-side of every top hit.

## Dropped / rewritten before final
- DUA C (proton/alpha same lambda): too close to Exemplar vsa-14 -> electron slowed by a retarding potential.
- DUA E (Vs-nu lines of two metals): too close to Exemplar la-27 -> LED light-meter row.
- ATM C (He+ n=4->2 vs H 2->1) duplicated LT4 ATM-014 -> Be3+ n=2 vs H n=1.
- ATM A1 and D6: replaced after the ruling (no closest-approach rows); D6 now asks about impact parameter and conservative force only.
- ATM D2 arrows were drawn upward -> fixed.
- DUA D3: "thin crystal film" removed (Davisson-Germer is banned).
- Guard flags fixed: SEM-073/074 (anti-parallel diodes vs PYQ 2023 and SQP 2025-26; centre-tap 6-0-6 vs LT4 SEM-030) -> threshold-fraction row and a pulse-rate row; NUC-064 (Zn-64 BE vs S-32 BE) -> neutron separation energy of He-4.
- Hand-check rewrites (guard did not flag): SEM D "Si//Ge in parallel" (copy of LT4 SEM-048) -> full-wave rectifier with one diode open; SEM D "Si I-V table with dynamic resistance" (copy of LT4 SEM-047) -> battery-sweep data table; NUC A-R "BE/A constant / short range" (the 2025 PYQ A-R with R flipped) -> R = R0 A^(1/3) comparison.
- Re-read defects fixed: duplicate distractors in DUA-052/055, ATM-041/043; raw "e+03"-style numbers in NUC/SEM text; DUA-054 slope digit; SEM-109 current precision; band-figure layout.
- Topics left out on purpose: capacitor ripple, closest approach, NCERT Eg 14.2/14.4 set-ups, 12C/16O BE, p+7Li, NCERT text reactions, radioactivity, Davisson-Germer, Zener/LED-as-device/photodiode/transistor/logic gates.

## Doubtful, for the reviewer
- D-T 17.6 MeV given as data in NUC-077, NUC-079(e), NUC-083 (not asked as a Q-value).
- 9Be(alpha,n)12C Q-value row (NUC) uses masses from the table; a neutron-source reaction, not in NCERT text as far as I checked.
- DUA LEDs appear only as a light source in a photocell (not the optoelectronic device); SEM-109 uses mobility (from the Current Electricity unit).
- SEM-067-ish "mains" rows: none; SEM-022 flag in LT4 (mains 230 V vs Exemplar 14 mcq1-4) was seen on the first sanity run and is already fixed in LT4.
- Same-chapter overlap with LT4 in method only (BE per nucleon numericals NUC-057/030; Rutherford scaling ATM-039/047); no shared set-up or data.
