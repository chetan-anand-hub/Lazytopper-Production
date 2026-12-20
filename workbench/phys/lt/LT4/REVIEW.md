# LT4 review (DUA, ATM, NUC, SEM): examiner read and blind solve, 20 Dec 2026

Reviewer: independent; did not write the batch. Backup: `rows.json.pre_review`; original figures: `/home/claude/lt4-review/figs.pre_review/`.
Trunk: re-derived `origin/base/approved-thru-437` = `8909714cb88415285368d88c48431ae6acd6e9fd` (PHYS-NCERT-EXEMP-1, #2207). Guards were run in a fresh copy
of that tip: `/home/claude/lt-trunk-LT4-rev`. The writer's copy (`lt-trunk-LT4`) was older than #2207, so it had none of the 1,488-row bank's NCERT /
Exemplar rows.

## Method
- Blind solve: `/home/claude/lt4-review/questions_only.json` (answers, steps, reasons stripped). Every row solved from that file, numerics in python, then compared.
- Examiner read: all 150 rows (physics, data, ambiguity, step marks, syllabus, CBQ label, figure against text, MCQ distractors).
- Copy search by hand: every row ranked against all official rows (bank of 1,488 at trunk + `phys-src/rows-ncert` + the pending `phys-src/off/A-F` PYQ
  ingest), with the top matches read side by side (`/home/claude/lt4-review/sim.py`, `show2.py`).
- Syllabus: every row checked against `class12PhysicsBanned.ts` and the IN lists in `class12Physics.ts`. No logic gates, transistor, Zener, LED,
  photodiode, solar cell, radioactivity, decay or half-life, or Davisson-Germer. Every `subtopic` is an IN label. The γ in NUC-022 / NUC-043 is a
  photon, not decay.

## Guards
- Reference fixture: `node lazytopper/scripts/c12phys/authored.mjs reference /home/claude/phys-src/rows-ncert --out <fixture>` gave **659 entries**
  (DUA 13+27, ATM 13+28, NUC 14+26, SEM 10+39). **Tool bug:** without `--out`, the CLI drops its first input path. The filter
  `i !== o && i !== o + 1` with `o = -1` removes index 0. The result is a silent 0-entry fixture, which is why the writer saw it "empty".
- authoredKeyBalance has no candidate mode (it globs committed `*.authored.ts`). The review wrote temporary `<chapter>.authored.ts` files from the
  candidate rows (`mkauthored.mjs`), ran the test and then deleted them (`guard.sh`).
- Before fixes: 18/19. CANDIDATE MODE flagged `C12P-LT-SEM-022 ~ C12P-EXEMP-14-mcq1-4 [data-1]`.
- After fixes: **19/19 pass** (authoredOriginality 15/15 incl. candidate mode with the 659-entry fixture; authoredKeyBalance 4/4 over the four files).
  MCQ keys per file: DUA 10 (max 3), ATM 7, NUC 14 (max 4), SEM 19 (max 5). Every limit is met. Step marks sum to the row's marks on all 150.

## Blind-solve disagreements: 2
- DUA-025 (ii): the question asked for "the longest wavelength of the mercury spectrum that can eject electrons", with options 578 nm (a mercury line,
  given in part iv) and 620 nm (the threshold). Two keys could be defended. **Fixed:** now "longest wavelength of light"; option B changed to 590 nm. Key D (620 nm).
- SEM-048 (iv): options (A) and (C) were both "43 mA", so two options were correct. **Fixed:** (C) is now 57 mA.
All other stored keys and final answers matched the blind solve. Both disagreements were wording or option defects, not key errors.

## Copies found by hand (the guard did not flag them): all rewritten, new situation and data
| Row | Official it copied | Change |
|---|---|---|
| NUC-006 | PYQ-2024-55-2-1-20: BE of ¹²C, same masses 12.000000 / 1.007825 / 1.008665 | ⁴⁰Ca (39.962591 u), new options, key C (342 MeV) |
| NUC-029 | APQ-2023-24-S1-22: p + ⁷Li → 2α from masses | ⁶Li + n → ⁴He + ³H (tritium breeding), with momentum sharing of KE; 4.78 MeV, 2.05/2.73 MeV, 0.073% |
| NUC-030 | SQP-2026-27-24: BE/A of ¹⁶O from 15.9949 u (part a) | ²⁰Ne + ⁴He → ²⁴Mg; BE/A 8.03/8.26 MeV, Q 9.3 MeV |
| NUC-016 | NCERT text reaction ²³⁵U + n → ¹⁴⁰Xe + ⁹⁴Sr + 2n | products ¹³⁷Te + ⁹⁷Zr (key still D, x = 2) |
| NUC-017 | NCERT text 4¹H → ⁴He (26.7 MeV); also repeated NUC-043(e) / NUC-040(iii) | ²H + ³He → ⁴He + ¹H, 18.4 MeV (key A) |
| ATM-013 | NCERT Example 12.2: α closest approach to gold (energy only changed) | copper (Z 29) and aluminium at 4.0 MeV: 20.9 / 9.4 fm, 10.4 MeV |
| ATM-015 | Exemplar 12 SA-21: current of the H ground-state electron (part a) | He⁺ ground state, field at nucleus ≈ 1.0 × 10² T, ×8 vs H, ÷32 at n = 2 |
| ATM-019 (i) | PYQ-2023-55-1-3-22: line from −1.51 → −3.40 eV | transition 4 → 2 (2.55 eV, 486 nm), key D kept |
| SEM-005 | CFPQ1-199: Ge, nᵢ 2.4 × 10¹³ cm⁻³, donor-doped, find holes (one value changed, units rescaled) | acceptor-doped Ge, nᵢ 2.0 × 10¹⁹, find electrons (5 × 10¹⁵), key A |
| SEM-009 | PYQ-2024-55-3-1-21 / NCERT Ex 14.2: Si 5 × 10²⁸, nᵢ 1.5 × 10¹⁶, boron ratio (one change) | inverse unknown: boron density from measured nₑ (5.0 × 10²⁰), key B |
| SEM-015 | NCERT Example 14.4(b): reverse resistance at −10 V (current only changed) | 0.50 μA at 3 V and 12 V, static R = 2.4 × 10⁷ Ω, key D |
| SEM-040 | NCERT Example 14.4(a): 0.70/0.80 V readings with ΔI = 10 mA → 10 Ω | readings 0.75 V/5.5 mA and 0.85 V/22 mA (on the drawn curve): 6.1 Ω, 18.7 mW |
| SEM-045 | NCERT Ex 14.2 / PYQ-2026-55-5-1-21: Si + As density, find nₑ, nₕ (one change) | hole density measured, find nₑ and the doping fraction (6 × 10⁻⁷); keys unchanged |
| SEM-022 | guard data-1 vs EXEMP-14-mcq1-4 (220 V) | mains 230 V; peak output 7.4 V; options rebuilt, key D |

## Own-row duplicates (owner ruling 11 Dec: no exact / rescaled duplicates): rewritten
- SEM-032 had the same data and asks as case SEM-044 (Si/Ge/diamond, E_g/kT, λ_max). It now uses InSb / GaAs / SiC, with a new part (c) on 700 nm transmission.
- SEM-049 (i)(ii) repeated SEM-041 (a)(b) exactly (12 V rms → 17.0 → 16.3 V). It is now a 9-0-9 V secondary: 12.7 V, 12.0 V, ripple 0.55 V. Keys unchanged.
- SEM-046 was SEM-027 with only the layer thickness rescaled (0.40 → 0.80 μm at 0.60 V). It is now 0.75 μm (8.0 × 10⁵ V m⁻¹), key D.

## Other fixes
- NUC-022: a step printed "1.32e-06 nm". Now "1.32 × 10⁻⁶ nm".
- SEM-028: finalAnswer ratio "8 × 10⁷" disagreed with its step (7.5 × 10⁷). Corrected.
- SEM-054 (e): "below 2%" could not be met by the 1000 μF answer (exactly 2%). Now "no more than 2%".
- Figures: `sem-e53.svg` was broken (forward curve drawn off the canvas, reverse axis past −30 V). It was redrawn from the row's spec on new scales,
  with the 0.70 V/4 mA and 0.75 V/12 mA readings marked. `sem-a16.svg`: line P ran above the 30 mA axis; it now stops at 0.9 V/30 mA and the labels
  were moved. `sem-c39.svg`: the branch wires had gaps; they are closed and D₁/D₂ labels added. The other 5 figures match their text.

## NUC-023 vs COMPTT-2023-55-C-2-08: not a copy, kept
COMPTT: energy to remove ONE neutron from ¹⁷O, given BE/A of ¹⁶O (7.97) and ¹⁷O (7.75), a 1-mark MCQ. NUC-023: energy to split ⁷Li into ⁴He + ³H,
given three BE/A values (5.61, 7.07, 2.83), a 2-mark VSA. The nuclides, the fragments (two composite nuclei, not one nucleon) and every value differ.
Only the method (total BE from BE/A, then a difference) is shared, which the owner rule allows. The same holds against PYQ-2020-55-5-1-24 and
CFPQ1-185 (same method, other nuclei). The CBQ label was changed to false: this is a standard BE-data numerical.
Note: the COMPTT row sits in `phys-src/off/C` (pending ingest), not in the trunk bank, so no guard could see it.

## CBQ labels (strict rubric): 102 → 89 of 150 (68.0% → 59.3%; lane floor 55%)
14 relabelled true → false (recall or standard numerical): DUA-004, DUA-011, ATM-014, ATM-017, NUC-001, NUC-003, NUC-007, NUC-009, NUC-010,
NUC-021, NUC-023, NUC-035, SEM-020, SEM-038. NUC-029 stays true after its rewrite (reactor-blanket context).
Per chapter after: DUA 20/29, ATM 11/22, NUC 23/44, SEM 35/55.

## Dropped: none

## Notes for the coordinator (no change made)
- SEM-031/042/049/054/055 use a capacitor-filter ripple formula (ΔV ≈ V_peak T/RC) that NCERT treats only qualitatively. It is given in each stem,
  so the rows are answerable, but they sit at the edge of "Diode as a rectifier". SEM-037 (depletion width split by doping) is similar.
- ATM-018 (α on silver at 7.0 MeV) shares the NCERT Example 12.2 template with two values changed (target and energy). Within the rules, but the same family.
- `authored.mjs reference` without `--out` silently writes a 0-entry fixture. This should be fixed on trunk.

## LT4-FIX (20 Dec 2026): coordinator rulings, 6 rows replaced (ids kept; backup `rows.json.pre_fix`)
Rectifier filtering is qualitative only, so the capacitor-ripple formula (ΔV ≈ V_peak T/RC) is gone from every row. ATM-018 left the Rutherford/NCERT Eg 12.2 family.
| Row | Section/marks | New content |
|---|---|---|
| SEM-031 | B 2 | Centre-tapped 5.0 V rms per half, 0.70 V drops: capacitor charge level 6.4 V; ripple 100 Hz; smaller capacitor gives more ripple (qualitative). CBQ false (standard working). |
| SEM-042 | C 3 | Oscilloscope trace (5 ms/div, 2 V/div): 100 Hz output so 50 Hz mains; 6.2 V peak; 4.9 V rms per half. CBQ true (data reading). |
| SEM-049 | D 4 | 240 V mains supply case, 7.5 V rms per half: 10.6 V; 9.9 V; only D1 conducts; capacitor keeps 100 Hz but small dips. Keys B A C D. |
| SEM-054 | E 5 | Half-wave, 8.0 V peak, 250 Ω: 7.3 V, 29.2 mA, turn-on angle 5.0°, conducts 0.47 of the cycle (9.4 ms); full-wave 100 Hz, 18.9 ms per 20 ms. |
| SEM-055 | E 5 | Table of measured ripple against R and C (trials 1-4, consistent with exact exponential discharge): peak 7.8 V, 16.6 mA, 100 Hz, ripple falls with C and depends on RC, conduction in bursts and the cost of a very large C. |
| ATM-018 | D 4 | Electron-impact on hydrogen at 10.5 V then 12.2 V (subtopic Bohr model): n = 2; 121.6 nm; 3 lines; 1 visible. Keys B D A C. |
All six solved again from the stem alone; numerics in python (7.07 - 0.70 = 6.37; 6.2 and (6.9)/√2 = 4.88; 10.61 and 9.91; 7.3, 29.2 mA, asin 0.0875 = 5.02°, 170/360 × 20 = 9.44 ms; 7.785 and 16.56 mA, ripple table from 7.785(1 - e^(-0.01/RC)) = 1.49, 0.34, 0.16, 1.49 V; 10.2 eV, 12.09 eV, 1240/10.2 = 121.6 nm, 656 nm). Neither a copy of an NCERT / Exemplar / PYQ row nor a repeat of an own row (SEM-041 / 043 / 050 / 030 data differ).
CBQ: 89 → 88 of 150 (58.7%); only SEM-031 relabelled false. Guards (`guard.sh`, 659-entry fixture): 19/19 pass (authoredOriginality 15 incl. candidate mode, authoredKeyBalance 4).
