# LT4c review (DUA, ATM, NUC, SEM): examiner read, blind solve and copy check, 20 Dec 2026

Reviewer: independent; did not write the batch. 126 rows: DUA-060..087, ATM-048..059, NUC-084..119, SEM-112..161; no figures.
Backup: `rows.json.pre_review`. Every change is made by `/home/claude/lt4c-review/fix.py` run on the backup (log: `fixlog.json`). `LT4b/rows.json` was not touched (md5 bdc6d36c…, mtime 19:52).

## Set-up and guards
- Trunk re-derived: `origin/base/approved-thru-437` = `dcb00444126286028102191a548d7002e1892e17` (#2208 merged: key-balance candidate mode, NCERT/Exemplar reference built into the guard). Fresh copy from the tarball at that SHA: `/home/claude/lt-trunk-LT4c-rev` (node_modules copied from lt-trunk-LT4b-rev). No temporary `*.authored.ts` files are needed any more.
- Run: `C12P_AUTHORED_ROWS=<LT4>,<LT4b>,<LT4c> vitest run authoredOriginality.guard.test.ts authoredKeyBalance.guard.test.ts` (`/home/claude/lt4c-review/guard.sh`).
- **Before review: FAIL, 23/24** (`g0.log`). CANDIDATE MODE found 2 copies the writer's run (old trunk, external fixture) did not: `NUC-088 ~ LT4 NUC-035 [data]` and `SEM-127 ~ CFPQ1-196 [data-1]`. The LOG.md claim "19/19 pass" does not hold at the current tip.
- **After review: PASS, 24/24** (`g_final.log`): authoredOriginality 18 (incl. CANDIDATE MODE over LT4 + LT4b + LT4c), authoredKeyBalance 6 (incl. candidate mode). MCQ keys, LT4 + LT4b + LT4c per chapter: DUA 20 (max 7, limit 8), ATM 12 (max 4, limit 5), NUC 24 (max 7, limit 10), SEM 37 (max 11, limit 15). Step marks sum to the row's marks on all 60 rows; no ASCII minus.

## Blind solve (`questions_only.json`, numerics in `solve_da.py`, `solve_n.py`, `solve_s.py`)
Disagreements: 1. **SEM-161**: the key (B) 1.6 × 10⁵ is right, but the working gives nₑ(400 K) = 3.6 × 10¹⁴ m⁻³ and a ratio 1.6 × 10⁴ (correct: 3.6 × 10¹⁵ m⁻³, ratio 400² = 1.6 × 10⁵), and options (A) 400 and (C) 4.0 × 10² are the same number. Dropped (also a copy of LT4 SEM-008).
Every other key and final answer matched. Not numerical but defective: DUA-080(b) had no clear answer (fixed); DUA-061 option (D) "0.00 × 10⁻¹⁹" (row dropped). All rewritten parts were solved again before writing.

## Syllabus (rulings of LT4b/REVIEW.md §c, class12PhysicsBanned.ts, class12Physics.ts limits)
- OUT, dropped: ATM-051, ATM-053 (Rydberg formula / series limits; the chapter limit is "Hydrogen line spectra: qualitative treatment only"), ATM-055 (quantitative Rutherford law), ATM-058(e) (series limit; row dropped), NUC-092 (fuel enrichment), NUC-098 (moderation), NUC-103 (multiplication factor k), NUC-096 (UF₆ enrichment, Class 11 kinetic theory).
- OUT, replaced: ATM-048 (Rutherford 1/sin⁴(θ/2)) → qualitative MCQ on a hydrogen target.
- OUT part, fixed: NUC-111 (control rods, k) and NUC-119(e) (moderation and enrichment).
- IN, kept: Bohr energy-level transitions (ATM-057, ATM-059), Q-values (NUC-090, 094, 100, 109, 111, 114, 119), D–T 17.6 MeV as data only (NUC-110). No closest-approach row, no quantitative ripple (SEM-134/136 are qualitative), no LED/photodiode device physics.
- Mobility–conductivity (not in the NCERT chapter): kept only where the stem states σ (SEM-153, SEM-159 now state it); SEM-115, SEM-140, SEM-160 used σ without stating it and are dropped (they were also repeats).

## Copy and repeat check (hand-read against NCERT/Exemplar/official rows for ch 11–14 and LT4/LT4b)
The batch is heavily saturated: LT4 + LT4b already hold 47 ATM, 83 NUC and 111 SEM rows. Rows that are the same set-up with new numbers as an official, LT4 or LT4b row were treated as copies (owner rule 2/3); repeats of one idea within the batch were cut. Dropping was preferred to authoring new rows, except where an out-of-syllabus or copied row could be replaced by a clean idea (ATM-048, 050, 054). Rows dropped by chapter: DUA 12, ATM 7, NUC 18, SEM 29.
- **NCERT copies found:** NUC-097 is NCERT Ex 13.5(ii) (¹²C + ¹²C → ²⁰Ne + ⁴He with the NCERT masses); NUC-113(ii) is Ex 13.5(i) reversed with the same masses and (iv) is Ex 13.8.
- **Exemplar / board / SQP:** DUA-075 (Exemplar 11 SA-20), DUA-061 (PYQ-2025-55-6-1-11), DUA-072 (PYQ-2025-55-6-1-19), ATM-050 (SQP-2025-26-13 assertion), ATM-054 (APQ-2022-23-24A), NUC-089 (SQP-2026-27-24 shape), NUC-102 (PYQ-2025-55-5-1-20 / LT4 NUC-032), NUC-108(iv) (Exemplar 13 VSA-15), NUC-086 (Exemplar 13 VSA-20 + LT4 NUC-041).
- **NUC-090 vs LT4 NUC-007: kept.** Both are proton-induced Q-value MCQs from atomic masses, but the reaction and every number differ (¹⁹F(p,α)¹⁶O vs ¹¹B(p,2α)): a variant of the same method, not the same set-up. It is the third such MCQ (with LT4 NUC-017).
- **NUC-095 vs LT4 NUC-023: a variant, not a copy** (different nucleus, all data new), but NUC-095 was NUC-117(c) of this batch reversed with the same three values (also LT4 NUC-038's table). Rewritten to ²⁰Ne → ¹⁶O + ⁴He; NUC-117(c)(d) moved to ⁷Li + ¹H → 2 ⁴He.
- **SEM rectifier/diode family cut:** dropped SEM-120, 124, 125, 126, 127, 128, 132, 133, 141, 143, 149, 154, 155, 157, 158 (conduction angle, centre-tap peak/PIV, opposing batteries, back-to-back diodes, parallel branches, barrier under bias, field in the layer). Energy-gap optics family (112, 113, 114, 137, 150, 152) dropped: all repeat LT4 SEM-003/024 or LT4b SEM-057/089/104.
- Kept with a family note: SEM-156 (quantitative member of LT4 SEM-026's family; N_d changed), SEM-159 (design inverse of LT4b SEM-105), DUA-067 (K_max–1/λ intercept; LT4b DUA-044 uses K_max–ν), NUC-112(iii) (⁶Li → α + d, same method as LT4 NUC-023).

## Step marking and 3-mark load
- ½-mark formula step: every kept B/C/E numerical now has one (added to DUA-074, 077, 079, 083, 084, 085, 086, ATM-059, NUC-114, 116, 117, 119, SEM-156, 159). The 4 B rows without one (SEM-142, 146, 147, 148) are explanations, not numericals.
- 3-mark rows: all 11 kept C rows have two lettered tasks; DUA-074 and DUA-077 had a third ask folded in and were cut back.

## CBQ (strict rubric)
Writer: 85/126 (67.5%). The 60 kept rows carried 45/60 before relabelling. **After review: 35/60 (58.3%)**, above the 55% floor; B/C/E 20/30. Per chapter: DUA 12/16, ATM 4/5, NUC 12/18, SEM 7/21.
Relabelled true → false: DUA-085, NUC-091, 094, 100, SEM-119, 122, 129, 131, 136, 144, 148. ATM-054 went false → true with its replacement (new situation); ATM-048 and ATM-059 stay true, ATM-050 false.

## Change log (fixes and replacements)
| Row | Change and reason |
|---|---|
| DUA-060 | stem said 'a threshold wavelength λ₀ = 4λ/3 for light of wavelength λ' (the threshold is a property of the metal, not of the light); reworded |
| DUA-074 | (a) had two asks plus (b): 3-mark row cut to two tasks; ½-mark formula step added |
| DUA-077 | ½-mark formula step added; (b) asks made one task |
| DUA-079 | ½-mark formula step split out of (a) |
| DUA-080 | (b) asked whether the α-particles 'can be used to measure the size of the nucleus' and the answer said only that 'the wave nature must be considered': no clear answer; (b) now asks about resolving detail smaller than the nucleus and answers it; 'from a source' removed |
| DUA-083 | (b)(c) asked h and φ from two readings with ν = 5.5 and 7.5 × 10¹⁴ Hz and V₀ = 1.10 V at 7.5: the data and ask of LT4 DUA-019; new data (6.0/8.0 × 10¹⁴ Hz, 0.38/1.20 V) and new (b)(c)(e) on photon number vs current; ½-mark formula steps |
| DUA-084 | (b) a gas molecule at 300 K with 3kT/2 and (d) the 0.25 nm spacing were the set-up of LT4 DUA-016 (helium atoms at 300 K, 3kT/2, 0.25 nm grating); now a smoke particle and a 0.30 nm spacing; ½-mark formula step |
| DUA-085 | ½-mark formula step; CBQ true → false (standard numerical chain) |
| DUA-086 | ½-mark formula step split out of (a) |
| ATM-048 | OUT: used the quantitative Rutherford law 1/sin⁴(θ/2) (ruling in force); replaced by a qualitative MCQ on a light (hydrogen) target |
| ATM-050 | Assertion was that of SQP-2025-26-13 (total energy of the electron in hydrogen is negative); replaced by an A-R on emission by cold and excited hydrogen |
| ATM-054 | (KE/PE changes for a Bohr transition) same ask as APQ-2022-23-24A (factor by which KE and PE change between orbits) and APQ-2023-24-S2-12; replaced by a Coulomb-force / orbital-frequency vs photon-frequency SA |
| ATM-057 | (ii) was the He⁺ 2 → 1 line, 30.4 nm: data of LT4b ATM-042; He⁺ removed, (ii) now the Z² factor for C⁵⁺ |
| ATM-059 | (d)(e) (ionisation from n = 2 and a 12.0 eV photon from n = 1 and n = 2) repeated LT4 ATM-017 and LT4b ATM-034; replaced by an n = 3 case and a de Broglie / first-orbit explanation; ½-mark formula step |
| NUC-095 | (¹⁶O → ¹²C + ⁴He from 7.98, 7.68, 7.07 MeV) is NUC-117(c) of this batch reversed with the same data, and all three values are LT4 NUC-038's table; now ²⁰Ne → ¹⁶O + ⁴He. Judged against LT4 NUC-023 (⁷Li → ⁴He + ³H): the same method on a different nucleus, a variant, not a copy |
| NUC-105 | (a) the radius of ⁵⁶Fe with R₀ = 1.2 fm is LT4 NUC-036(i); nucleus changed to ⁴⁰Ca |
| NUC-108 | (iv) (photons leave in opposite directions because the total momentum is zero) is Exemplar 13 VSA-15 (pair annihilation: how is momentum conserved?); replaced by a timing question |
| NUC-111 | OUT part: stem cited control rods and (iv) asked how boron rods change the multiplication factor k (reactor physics, ruling in force); stem now a neutron detector, (iv) the α-particle's speed; subtopic Nuclear fission → Mass-energy relation and mass defect |
| NUC-114 | ½-mark formula step split out of (a) |
| NUC-116 | ½-mark formula step split out of (a) |
| NUC-117 | (c)(d) used ⁴He 7.07, ¹²C 7.68, ¹⁶O 7.98 and ²³⁸U 7.57, four of the six entries of LT4 NUC-038's table (with ¹²C + ⁴He → ¹⁶O, the reverse of NUC-095); now ⁷Li + ¹H → 2 ⁴He; ½-mark formula step |
| NUC-119 | OUT part: (e) asked why a reactor needs slowed neutrons and enriched fuel (moderation and enrichment, ruling in force); now the speed of the neutron of (d); ½-mark formula step |
| SEM-148 | subtopic 'Energy bands (qualitative)' did not fit hole motion → Intrinsic and extrinsic semiconductors; CBQ true → false (NCERT concept) |
| SEM-153 | σ = nₑeμₑ was used but not given: mobility–conductivity is not in the NCERT chapter, so the stem now states it (LT4b ruling: in only when stated) |
| SEM-159 | σ formula now stated in the stem; ½-mark formula step |
| SEM-156 | N_d = 1.0 × 10²¹ m⁻³ was the data of LT4 SEM-026 (the same n-type sample heated until it behaves as intrinsic); now 2.0 × 10²¹ m⁻³, all values recomputed; ½-mark formula step. Kept as the quantitative member of that family |
| NUC-091 | CBQ true → false: Standard energy release from binding energies per nucleon. |
| NUC-094 | CBQ true → false: Standard separation energy from atomic masses. |
| NUC-100 | CBQ true → false: Standard Q-value from masses, with its sign interpreted. |
| SEM-119 | CBQ true → false: Standard conversion of a dopant mass to a carrier density. |
| SEM-122 | CBQ true → false: Standard count of the charge of the uncovered ions. |
| SEM-129 | CBQ true → false: Standard series circuit with given diode resistances. |
| SEM-131 | CBQ true → false: Conceptual statement about dynamic resistance. |
| SEM-136 | CBQ true → false: Standard textbook comparison of half- and full-wave ripple. |
| SEM-144 | CBQ true → false: Standard estimate from nᵢ and the atom density. |

## Dropped (66): row and reason
| Row | Reason |
|---|---|
| DUA-061 | same ask as PYQ-2025-55-6-1-11 (momentum of a photon of given frequency), energy given instead: one change; option (D) '0.00 × 10⁻¹⁹' was not a plausible distractor |
| DUA-062 | A-R re-dresses LT4 DUA-013 (intense red light cannot eject electrons from zinc, feeble UV can); third zinc red-vs-UV row |
| DUA-063 | same set-up as LT4 DUA-006 (light energy / photon energy = photon count MCQ), new numbers; photon counting is also DUA-082 and PYQ-2025-55-6-1-19 |
| DUA-064 | same data as LT4b DUA-051 (V = 100 V gives λ = 0.123 nm with λ = 1.226/√V), asked backwards |
| DUA-066 | same ask as LT4 DUA-019 (work function from two points on the V₀–ν line), new numbers |
| DUA-069 | bare Einstein-equation template (photon energy and K_max → φ, λ₀): NCERT Ex 11.x / PYQ shape with new numbers, no new element |
| DUA-071 | Hallwachs observation (negative zinc plate discharged by UV, positive not, red light never) is NCERT text and repeats LT4 DUA-001 and LT4b DUA-048 (zinc plate on an electroscope) |
| DUA-072 | same set-up as PYQ-2025-55-6-1-19 (laser power → photons per second) with a current added; repeats LT4 DUA-020 |
| DUA-073 | same set-up as LT4b DUA-048 (zinc, 4.3 eV, mercury lines, glass absorbing below 320 nm) |
| DUA-075 | same set-up as Exemplar 11 SA-20 (K_max at one wavelength a multiple of K_max at another → φ): 600/400 nm ×2 became 350/250 nm ×3 |
| DUA-076 | (a) repeats the laser photon count (DUA-072, PYQ-2025-55-6-1-19) and (b) the radiation force of absorbed photons is LT4 DUA-026 (solar sail) |
| DUA-087 | photon-count → efficiency → photocurrent chain repeats DUA-082 in this batch and LT4b DUA-052 / LT4 DUA-020 |
| ATM-049 | same set-up as LT4 ATM-017 (photon of given wavelength on hydrogen in n = 2: absorbed or ionised?), only the wavelength changed (300 → 400 nm) |
| ATM-051 | OUT: Rydberg-formula series limits (ruling in force; Hydrogen line spectra are qualitative only, class12Physics.ts limit) |
| ATM-052 | same data as LT4b ATM-047 (angular momentum and speed v₁/3 = 7.30 × 10⁵ m s⁻¹ in the n = 3 orbit) |
| ATM-053 | OUT: Rydberg formula and series-limit computation (ruling in force) |
| ATM-055 | OUT: quantitative Rutherford law N ∝ 1/sin⁴(θ/2) (ruling in force); also the counts-vs-angle table of LT4 ATM-001 |
| ATM-056 | (b) is the one-electron-ion Z² scaling of LT4 ATM-014 (He⁺ line vs hydrogen line); its data (He⁺ 3 → 2 = 164 nm) is also the input of ATM-058 |
| ATM-058 | identify-the-ion-from-a-line repeats LT4b ATM-035 (ion from its ground-state energy), (d) repeats LT4 ATM-021 (rₙ, vₙ of a one-electron ion), (e) is a series-limit computation (OUT) |
| NUC-084 | same ask as LT4b NUC-054 (nucleons per cubic metre from R₀ = 1.2 fm) |
| NUC-085 | same idea as LT4b NUC-065(c) (why heavy stable nuclei have N > Z: Coulomb repulsion grows as Z²) |
| NUC-086 | mirror nuclei ³H/³He binding-energy difference from the proton repulsion is LT4 NUC-041(d)(e) and Exemplar 13 VSA-20(b) |
| NUC-088 | guard [data] hit: 200 MeV for 236 u is the data of LT4 NUC-035(c), asked again as a mass fraction |
| NUC-089 | same set-up as SQP-2026-27-24, LT4 NUC-006 and LT4b NUC-057 (binding energy per nucleon from an atomic mass), new nuclide only |
| NUC-092 | enrichment of reactor fuel: reactor physics is OUT (ruling in force); the arithmetic is a mass fraction only |
| NUC-093 | same set-up as LT4 NUC-021 (Coulomb energy of two protons in a nucleus and why it does not fly apart): 1.5 fm became 1.7 fm |
| NUC-096 | UF₆ isotope separation is reactor-fuel technology and Class 11 kinetic theory, not a 2026-27 Nuclei sub-topic |
| NUC-097 | COPY of NCERT Ex 13.5(ii): ¹²C + ¹²C → ²⁰Ne + ⁴He with the NCERT atomic masses; (b) Coulomb-barrier reason repeats LT4 NUC-025 |
| NUC-098 | OUT: moderation of fission neutrons in a reactor (ruling in force) |
| NUC-102 | same set-up as LT4 NUC-032 and PYQ-2025-55-5-1-20 (²³⁵U fission Q from atomic masses), (b) is LT4b NUC-069 / NCERT Ex 13.7 (energy from 1 kg) |
| NUC-103 | OUT: multiplication factor k, sub- and super-critical chains (ruling in force); also LT4 NUC-024 |
| NUC-104 | momentum split of the D–T products repeats NUC-111 in this batch and LT4 NUC-029 (fusion products with equal and opposite momenta) |
| NUC-106 | reactor power → fissions per second → ²³⁵U mass is LT4 NUC-010 and NUC-042 with new numbers |
| NUC-107 | same set-up as LT4 NUC-042 (thermal power → fissions per second → ²³⁵U used per day) and LT4b NUC-077 (fossil-fuel comparison) |
| NUC-113 | (ii) is NCERT Ex 13.5(i) reversed with the same masses (²H + ²H ⇄ ³H + ¹H, 4.03 MeV); (iv) is NCERT Ex 13.8 (D–D fusion rate for a power output) |
| NUC-115 | same set-up as LT4b NUC-081(d)(e) (²³⁵U fission fragments with equal and opposite momenta: kinetic-energy share and speed) |
| NUC-118 | D–T fusion-station fuel budget repeats LT4b NUC-083 (reactions per second, fuel mass), LT4b NUC-077/079 (coal comparison) and NUC-110 here |
| SEM-112 | same set-up as LT4 SEM-024 (energy gap → which white-light wavelengths pass and the colour seen): 2.4 eV became 1.9 eV |
| SEM-113 | same set-up as LT4b SEM-057 (gap → longest wavelength), asked as a frequency |
| SEM-114 | same idea as LT4 SEM-003 (visible photons 1.8–3.1 eV against three gaps: which crystals are transparent) |
| SEM-115 | conductivity σ = e(nₑμₑ + nₕμₕ) not given in the stem (not NCERT); the doped-to-pure ratio is also SEM-159(e) and LT4b SEM-105(d) |
| SEM-116 | same set-up as LT4 SEM-005 / LT4b SEM-059 (nₑnₕ = nᵢ² for a doped crystal), new numbers |
| SEM-120 | same set-up as LT4 SEM-036 (barrier under a forward and a reverse bias) |
| SEM-124 | same circuit as LT4b SEM-063 (5.0 V, 1.0 kΩ, silicon diode in series) with the diode reversed: one condition changed |
| SEM-125 | same topology as LT4b SEM-082 (series resistor + [diode branch ∥ resistor]) with new values |
| SEM-126 | same set-up as LT4 SEM-048 (two forward-biased diodes in parallel + series resistor across 5.0 V); diode/rectifier repeat |
| SEM-127 | guard [data-1] hit against CFPQ1-196; the reverse saturation idea is LT4 SEM-015 and SEM-028 |
| SEM-128 | same set-up as LT4b SEM-062 (diode loop with two opposing batteries) |
| SEM-132 | same set-up as LT4b SEM-083 (two diodes back to back in series with a resistor and battery), idealised |
| SEM-133 | full-wave pulse frequency repeats LT4b SEM-074, LT4 SEM-042/043 and LT4b SEM-064/065 |
| SEM-137 | diamond vs silicon transparency is LT4 SEM-003 (the LT4b reviewer already removed a diamond-transparency row for this reason) |
| SEM-138 | same data as LT4 SEM-007 and LT4b SEM-087 (donor level 0.045 eV, kT = 0.026 eV) |
| SEM-139 | same set-up as LT4b SEM-070 / LT4 SEM-025 (doped crystal: majority carriers and nₕ = nᵢ²/nₑ) |
| SEM-140 | same set-up as LT4b SEM-090 (boron-doped silicon bar: σ from hole mobility, then resistance) |
| SEM-141 | same ask as LT4 SEM-027/052 and LT4b SEM-106(c)(d) (energy and speed to climb the barrier) |
| SEM-143 | repeats SEM-136 in this batch (full-wave preferred: capacitor recharged twice as often) and LT4b SEM-103 |
| SEM-145 | same ask as LT4b SEM-088 (fraction of an intrinsic current carried by electrons from μₑ/μₕ), silicon instead of germanium |
| SEM-149 | same ask as LT4b SEM-106(b) (force on an electron in the depletion-layer field) |
| SEM-150 | same ask as LT4b SEM-104(c) and SEM-089 (which crystals absorb 1550 nm light), as rewritten by the LT4b review |
| SEM-152 | same as SEM-150 and LT4b SEM-104 (silicon transparent, germanium absorbing at 1550 nm) |
| SEM-154 | (i)(ii) are LT4 SEM-036 (barrier under bias), (iii) the average field V/d is LT4 SEM-011/046/052 and LT4b SEM-106(a) |
| SEM-155 | same set-up as LT4 SEM-039 (12 V across two parallel branches of ideal diode + resistor, which conducts); LT4b SEM-094 is already in this family |
| SEM-157 | battery charger conduction angle repeats LT4b SEM-085 (battery charged through a diode from an ac supply: angles and fraction of the cycle) and LT4 SEM-054 |
| SEM-158 | centre-tap peak / turns ratio / reverse voltage repeats LT4 SEM-022/049 and LT4b SEM-096/102 |
| SEM-160 | intrinsic σ of germanium (nᵢ 2.4 × 10¹⁹, μ 0.39/0.19) is LT4b SEM-105(a); σ formula not given in the stem |
| SEM-161 | WRONG WORKING and duplicate options: the step gives nₑ(400 K) = 3.6 × 10¹⁴ m⁻³ and a ratio 1.6 × 10⁴ while the key is 1.6 × 10⁵ (correct: 3.6 × 10¹⁵ m⁻³, ratio 400² = 1.6 × 10⁵); options (A) 400 and (C) 4.0 × 10² are the same number. Not repaired: same set-up as LT4 SEM-008 (doped silicon warmed, nᵢ rises, minority carriers) |

## Notes for the coordinator (no change made)
- Kept: 60 rows (DUA 16, ATM 5, NUC 18, SEM 21); sections A 21, B 8, C 11, D 9, E 11. Against the authored quotas (DUA 84, ATM 63, NUC 127, SEM 160) LT4 + LT4b + LT4c now hold DUA 75, ATM 52, NUC 101, SEM 132. New ATM and NUC rows need ideas not yet used: the families above are exhausted.
- The writer's guard run used the pre-#2208 trunk and an external 659-entry fixture. At dcb0044 the built-in reference catches 2 more copies; future lanes must run on the current tip.
- Bank observation (carried from LT4b): EXEMP-13-mcq1-7 (moderators) is in nuclei.exemplar.ts while EXCLUDED_ROWS.md rules reactor moderators out.
