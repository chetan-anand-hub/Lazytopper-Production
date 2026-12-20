# LT4b review (DUA, ATM, NUC, SEM): examiner read, blind solve and copy check, 20 Dec 2026

Reviewer: independent; did not write the batch. 150 rows: DUA-030..059, ATM-023..047, NUC-045..083, SEM-056..111; 12 figures.
Backups: `rows.json.pre_review`, original figures in `/home/claude/lt4b-review/figs.pre_review/`. Every change is made by
`/home/claude/lt4b-review/fix.py` (rows) then `half.py --apply` (½-mark formula steps) and `figs.py` (figures), all run from the backup.

## Set-up and guards
- Trunk re-derived: `origin/base/approved-thru-437` = `8909714cb88415285368d88c48431ae6acd6e9fd` (#2207). Fresh copy from the tarball at that SHA:
  `/home/claude/lt-trunk-LT4b-rev` (node_modules copied from lt-trunk-LT4-rev).
- Reference fixture: `node lazytopper/scripts/c12phys/authored.mjs reference /home/claude/phys-src/rows-ncert --out <ncertExemplarReference.ts>`
  gave **659 entries**, the same as the LT4 review's fixture.
- PR #2208 (key-balance candidate mode) is **open, not merged**. So authoredKeyBalance was run on temporary `*.authored.ts` files built
  from LT4 + LT4b (`/home/claude/lt4b-review/guard.sh`, after `lt4-review/guard.sh`). The temporary files are deleted after each run.
- Before fixes: **19/19 pass** (`g0.log`). After fixes: **19/19 pass** (`g_final.log`). That is authoredOriginality 15, including CANDIDATE MODE over
  LT4 + LT4b, and authoredKeyBalance 4. One intermediate run failed. A first NUC-052 replacement was flagged `~ LT4 NUC-013 [data]`; it was
  replaced again. MCQ keys, LT4 + LT4b per file: DUA 16 (max 5, limit 6), ATM 11 (max 4, limit 4), NUC 21 (max 6, limit 8),
  SEM 29 (max 9, limit 12). Step marks sum to the row's marks on all 150 rows.

## Blind solve (questions-only file `questions_only.json`, numerics in python)
Disagreements: 4, of which 1 is a wrong answer.
- **NUC-058: wrong answer.** The stored answer was 2.5 × 10¹⁵ J and 9.5 days. The correct value is 7.69 × 10²⁵ × 3.2 × 10⁻¹¹ J = **2.5 × 10¹⁸ J**,
  which is 8.2 × 10⁸ s = **9.5 × 10³ days (about 26 years)**. Fixed.
- DUA-034: options (A) and (B) were both "4.5 V". The key (D, 2.0 V) was right. (B) is now 2.5 V.
- ATM-034: a 1.0 eV photon lay only 0.03 eV from the 3 → 5 gap (0.97 eV), and E₅ was not given, so the "no" answer was not safe. The photon is
  now 0.80 eV and E₅ is given.
- SEM-079: finalAnswer gave the ratio as "1 × 10⁵"; it is 1.4 × 10⁵.
All other keys and final answers matched.

## Syllabus (class12PhysicsBanned.ts + NCERT 2026-27 text + EXCLUDED_ROWS.md)
- Every subtopic is an IN label, and no banned sub-topic appears.
- **Nuclear reactor rows were out of syllabus.** NUC-052 (k = 1.02), NUC-075 (k, control rods), NUC-076 (moderator ξ, collisions) and NUC-080 (chain
  reaction k = 2, critical mass) used reactor physics. That topic is deleted for 2026-27: the bank's EXCLUDED_ROWS.md excludes APQ-2022-23-24B for
  "reproduction factor K and moderators", and the 2026-27 NCERT text has no multiplication factor, moderator or control rod. All 4 were replaced.
- **Quantitative Rutherford scattering was out of syllabus.** ATM-047 gave the full formula Z²t/(K² sin⁴(θ/2)). ATM-039 (iii)/(iv) used the Z² and
  1/K² laws without stating them. ATM-029 gave "∝ Z²". NCERT has no scattering formula, so the ruling already in force on capacitor ripple was
  applied: a formula NCERT treats only qualitatively is out, even when the stem gives it. All three were rewritten.
- ⁹Be(α,n)¹²C Q-value (NUC-063): **in.** A Q-value from atomic masses is NCERT Ex 13.5. Only the words "from a radioactive source" were removed.
- SEM-109 (mobility): **in, kept.** Mobility and drift velocity are Unit II content (NCERT §3.5.1), and the stem defines v = μE. Note that
  4 of its 5 parts are Current Electricity in a semiconductor setting. SEM-088/090/105 use σ = e(nₑμₑ + nₕμₕ), stated in the stem. Kept.
- LED as a light source (DUA-057, and the "infrared diode" of DUA-049): **in.** The source is used only for its wavelength, with no device physics.
  The wording was changed to "narrow-band lamps" and "infrared source", so these rows cannot be read as optoelectronic-device items.
- D–T 17.6 MeV given as data (NUC-077, NUC-079(e), NUC-083): **in.** Fusion is IN and the value is never asked for. Note that PYQ-2025-55-6-1-28
  asks for the D–T Q from masses, so no row may ask for it.
- Rulings in force: there is no quantitative capacitor ripple (SEM-065/102 mention ripple only qualitatively), no closest-approach row, and no logic
  gates, decay or half-life.
- NUC-047: its subtopic "Nuclear force" did not fit a radius item. It is now "Composition and size of the nucleus".

## Copies found by hand (the guard flagged none of them), all replaced or changed
Against the official rows: DUA-031 (APQ-2022-23-29B(a)); DUA-059 (PYQ-2024-55-3-1-20: 500 nm and pupil 0.4 cm²); SEM-056
(COMPTT-2025-55-S-1-16); SEM-070 (PYQ-2023-55-4-1-18); SEM-076 (Exemplar 14 VSA-19); SEM-089(ii) and SEM-104(c) (Exemplar 14 SA-24);
SEM-106 (APQ-2023-24-S2-22(a) and CFPQ1-213, with one constant changed).
Against the deleted old NCERT exercise "100 W sodium lamp, 589 nm": DUA-052. The data was changed.
Against LT4: SEM-064 (LT4 SEM-054), SEM-084 (LT4 SEM-049/054), SEM-108 (LT4 SEM-038: 220 → 250 Ω only).
Within the batch: SEM-063 (SEM-072). Two first-try replacements repeated LT4 rows (SEM-003, ATM-001) and were redone.

## Figures (all 12 read against their stems)
- dua4b-d05 (DUA-053): the curves ran past the axis (x up to 559 in a 420-wide box), and the labels "1" and "3" were printed on top of each other.
  The curves are now clipped and the labels separated.
- dua4b-c02 (DUA-044): there was no frequency axis at K = 0, so Q sat on no axis, and the extension below zero was drawn solid. The K = 0 axis is
  now drawn, the extension is dashed, and the stray dashed vertical is gone.
- atm4b-d06 (ATM-044): the paths contradicted the text. "Small-angle" B was deflected more than "large-angle" C, and C started at D's impact
  parameter. The figure was redrawn from integrated Coulomb-repulsion trajectories: A 8°, B 24°, C 108°, D back.
- sem4b-d06 (SEM-094): the top wire and the right-hand bus shorted the battery. The figure was rewired and a + mark added.
- The other 8 (atm4b-d02, nuc4b-d05, sem4b-c11, c12, d04, d07, d13, e05) match their text.

## Step marking (§13) and 3-mark load
- ½-mark formula step: **no B/C/E row had one.** After the changes, 23 rows were split automatically and 3 by hand (DUA-058, NUC-054, SEM-088).
  Every rewritten row has one. **41 B/C/E rows still have none.** Many are theory rows; the numerical ones mix formula and working in one step.
  This is lane-wide, as in LT2 and LT3.
- **32 of 34 C rows still have three parts (a)(b)(c).** AUTHORING_RULES says a 3-mark row has no more than two tasks. Only SEM-076/084
  (rewritten) have two. The rows were not restructured; this needs a coordinator decision, as in LT3.

## CBQ (strict rubric)
Writer's figure: 118/150 (79%). **After review: 96/150 (64.0%)**, above the 55% floor. Per chapter: DUA 22/30, ATM 14/25, NUC 24/39, SEM 36/56.
22 rows were relabelled true → false (recall or standard numerical): DUA-031, 035, 037, 039, 040, 046; ATM-023, 024, 026, 027, 035, 037;
NUC-047, 051, 054, 060, 061, 063; SEM-060, 066, 078, 082. Net changes from replacements: SEM-064 is now false and SEM-108 is now true.

## Change log
| Row | Change and reason |
|---|---|
| DUA-034 | options A and B were both "4.5 V"; (B) is now 2.5 V |
| DUA-031 | A-R re-dressed APQ-2022-23-29B(a) (isolated plate stops emitting); new A-R on stopping potential vs electrode distance |
| DUA-052 | kept the old NCERT exercise set-up (100 W sodium lamp, 589 nm, uniform); power and efficiency changed, all options rebuilt |
| DUA-059 | shared 500 nm and pupil 0.4 cm² with PYQ-2024-55-3-1-20; now 560 nm and 3.0 × 10⁻⁵ m² |
| DUA-035 | CBQ true → false: standard numerical / standard concept |
| DUA-037 | CBQ true → false: standard numerical / standard concept |
| DUA-039 | CBQ true → false: standard numerical / standard concept |
| DUA-040 | CBQ true → false: standard numerical / standard concept |
| DUA-046 | CBQ true → false: standard numerical / standard concept |
| ATM-029 | gave the Rutherford Z² law in the stem: NCERT has no quantitative scattering formula (same ruling as capacitor ripple); now a data reading of the back-scattered fraction |
| ATM-039 | (iii)/(iv) used the Z² and 1/K² scattering laws, which NCERT does not give and the stem did not state; replaced by qualitative parts (keys unchanged C, B) |
| ATM-034 | 1.0 eV lay only 0.03 eV from the 3 → 5 gap (0.97 eV) and E₅ was not given; photon now 0.80 eV, E₅ given |
| ATM-047 | stated the full Rutherford formula Z²t/(K² sin⁴(θ/2)): not in NCERT (quantitative scattering is out, as with capacitor ripple). A first replacement (count-vs-angle table) repeated LT4 ATM-001; now a Bohr-model data LA |
| ATM-023 | CBQ true → false: recall / standard Bohr-model numerical |
| ATM-024 | CBQ true → false: recall / standard Bohr-model numerical |
| ATM-026 | CBQ true → false: recall / standard Bohr-model numerical |
| ATM-027 | CBQ true → false: recall / standard Bohr-model numerical |
| ATM-035 | CBQ true → false: recall / standard Bohr-model numerical |
| ATM-037 | CBQ true → false: recall / standard Bohr-model numerical |
| NUC-058 | WRONG ANSWER: energy printed as 2.5 × 10¹⁵ J and 9.5 days; 7.69 × 10²⁵ × 3.2 × 10⁻¹¹ J = 2.5 × 10¹⁸ J, i.e. 9.5 × 10³ days (blind solve) |
| NUC-047 | subtopic was "Nuclear force" for a nuclear-radius item; CBQ true → false (standard) |
| NUC-052 | multiplication factor k of a reactor: nuclear reactor (k, moderators) is deleted for 2026-27 (EXCLUDED_ROWS.md, APQ-2022-23-24B); replaced |
| NUC-063 | "α-particles from a radioactive source" removed (radioactivity is banned; the reaction Q-value itself is in the syllabus, NCERT Ex 13.5); CBQ true → false |
| NUC-075 | reactor multiplication factor and control rods: deleted for 2026-27 (nuclear reactor); replaced by a fission energy case from BE/A data (keys A C B D kept) |
| NUC-076 | neutron moderation (ξ, collisions in H/C moderators): deleted with the nuclear reactor for 2026-27; replaced by a fusion case from BE/A data (keys C D B A kept) |
| NUC-080 | chain reaction with k = 2 and critical mass: reactor/chain-reaction physics is deleted for 2026-27; replaced by an isotope (composition) LA |
| NUC-051 | CBQ true → false: recall / standard numerical |
| NUC-054 | CBQ true → false: recall / standard numerical |
| NUC-060 | CBQ true → false: recall / standard numerical |
| NUC-061 | CBQ true → false: recall / standard numerical |
| SEM-056 | A-R re-dressed COMPTT-2025-55-S-1-16 (conductivity of pure Ge rises with temperature; same Reason) and duplicated SEM-075; replaced (a first replacement on diamond transparency repeated LT4 SEM-003 and was dropped) |
| SEM-063 | own duplicate of SEM-072 (reverse current doubling every 10 K, same set-up new numbers); replaced |
| SEM-064 | same set-up as LT4 SEM-054 (series diode on a sine supply, fraction of the cycle conducted ≈ 0.47); replaced |
| SEM-070 | asked the n-type neutrality of PYQ-2023-55-4-1-18 (A-R) again, and repeated SEM-060; replaced by a minority-carrier numerical |
| SEM-076 | same question as Exemplar 14 VSA-19 (can the barrier be measured by connecting a voltmeter?); replaced by a junction carrier-concentration item |
| SEM-084 | same set-up as LT4 SEM-049/SEM-054 (centre-tap peak = V√2 − 0.7, conduction fraction, pulses); replaced by a fault-reading item |
| SEM-089 | (ii) "which crystals absorb 700 nm" was Exemplar 14 SA-24 (which photodiodes detect 600 nm) with new data; now the excess energy in Ge (key C kept) |
| SEM-104 | "detector" wording (photodiode is banned) removed; (c) was the Exemplar 14 SA-24 ask; now asks for the largest gap that absorbs 1550 nm |
| SEM-106 | 0.65 V across 0.50 μm repeated APQ-2023-24-S2-22(a) (0.6 V, 5 × 10⁻⁷ m) and CFPQ1-213 (500 nm) with one constant changed; data now 0.72 V and 0.30 μm |
| SEM-108 | same set-up as LT4 SEM-038 (Si 0.70 V + Ge 0.30 V diodes in series with a 220 Ω resistor and 6.0 V battery; here 250 Ω, one constant changed); replaced by a piece-wise linear diode model |
| DUA-057 | "LED" wording → "lamp" (the source is used only for its wavelength; avoids reading as optoelectronic devices, banned); stem now says the 2.0 mW falls on the cathode, which the solution assumed |
| DUA-049 | "infrared diode" → "infrared source" (same reason) |
| SEM-079 | finalAnswer ratio "1 × 10⁵" → 1.4 × 10⁵ (8.8 × 10²¹/6.5 × 10¹⁶) |
| SEM-060 | CBQ true → false: recall / standard numerical |
| SEM-066 | CBQ true → false: recall / standard numerical |
| SEM-078 | CBQ true → false: recall / standard numerical |
| SEM-082 | CBQ true → false: recall / standard numerical |

## Dropped: none (every defective row was replaced in place, with its id, section and marks kept)

## Notes for the coordinator (no change made)
- Repeated families: there are 4 conduction-angle rows in LT4 + LT4b (SEM-073 kept), centre-tap peak rows (SEM-095/096/102/103 kept) and oscilloscope
  frequency rows (SEM-074/086/095). Each one has its own data, but together they over-weight one idea.
- SEM-094 (3 parallel diode branches) is in the same family as LT4 SEM-039 (2 branches, 12 V). It was kept as a different configuration.
- NUC-054 (volume per nucleon from R₀) is close in its ask to LT4 NUC-027, which gets it from density.
- DUA-040 (0.040 eV neutrons for crystal study) and DUA-056 (four metals, 330 nm) echo deleted old-NCERT exercises (thermal neutrons; He-Cd
  330 nm with Na/K/Mo/Ni). Neither is in the current NCERT or the bank, so both were kept.
- Bank observation: EXEMP-13-mcq1-7 (moderators) is committed in nuclei.exemplar.ts, yet EXCLUDED_ROWS.md rules reactor moderators out.
- PR #2208 is still open. Until it merges, key balance needs guard.sh's temporary-file method.
