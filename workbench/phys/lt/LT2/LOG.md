# LOG - lane LT2 (MCM, MAM, EMI, ACC)
Builders: /home/claude/phys-work/lt2/*.py (lib.py + per-section modules); rows written to rows.json by running the last module of each stage.
- Stage 1 (MCM 52 + MAM 31 = 83 rows): candidate-mode originality + key-balance guard tests pass (0 flagged); trunk 27ddc31, NCERT/Exemplar reference fixture built locally from /home/claude/phys-src/rows-ncert (659 entries).
- Dropped while drafting (my own quota trim, not refusals): MAM unit-of-M MCQ, MAM closed-surface-flux recall MCQ.
- Rewritten while drafting: MCM crossed-wires MCQ (geometry made unambiguous), MCM B3 three-quarter-arc stem wording, MAM E2 field values shown in mT (5 s.f.).
- Stage 2 (EMI 31 + ACC 36; total 150 rows): candidate-mode originality + key-balance guards pass; rowsToTs.mjs dry run on the 150 rows (tmp output) clean, 5 SVG figures bound; bank guards (checkC12PRows, authoredRowErrors, keyReferenceErrors) pass on the generated bank.
- Rewritten after reading official rows (set-up overlap, not guard flags): ACC bulb+capacitor dc/ac row (overlapped NCERT eg 7.3) -> RC phase-angle row; ACC transmission rows (overlap with Exemplar 7 LA power-station) -> power-factor line-loss row, village voltage-drop case, distribution-chain LA; MAM iron-rod solenoid (B 3.77 T unphysical) -> mu_r 800, I 0.5 A; MAM U-tube distractors tightened; EMI search-coil and MCM crossed-wire options de-duplicated.
- CBQ labels flipped to false after honest re-read (standard application): MAM Curie-law scaling MCQ, MAM solenoid-polarity MCQ, MAM equatorial-field-direction MCQ, ACC Xc-scaling MCQ, ACC dc-equivalence MCQ.
- Difficulty: "Hard" kept only on 5-mark rows (rule: Hard only beyond the usual board pattern).
- Open for the resume lane: blind second solve of every row and a >=10% examiner read are NOT done in this run; MCM, MAM, EMI, ACC quotas are only partly filled (150 of 535 rows at the 2,200 target).
